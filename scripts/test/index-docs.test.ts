import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const SCRIPT = fileURLToPath(new URL('../index-docs.ts', import.meta.url))
const SERVICES = new URL('./index-docs-services.mjs', import.meta.url).href
const PAGE = '# Quick start\n\nOpen the dashboard.\n\n## Create a key\n\nNew text.\n'
const HASH = createHash('sha256').update(PAGE).digest('hex')

type Doc = { id: number; file_path: string; title: string; url_path: string; content_hash: string | null }
type State = { documents: Doc[]; chunks: { document_id: number; content: string }[]; jina: 'ok' | 'fail' }

function run(state: State, pages = ['docs/quick-start.md'], text = PAGE) {
  const cwd = mkdtempSync(path.join(tmpdir(), 'index-docs-'))
  for (const page of pages) {
    mkdirSync(path.join(cwd, path.dirname(page)), { recursive: true })
    writeFileSync(path.join(cwd, page), text)
  }
  const file = path.join(cwd, 'state.json')
  writeFileSync(file, JSON.stringify(state))
  const child = spawnSync(process.execPath, ['--import', SERVICES, SCRIPT], {
    cwd,
    encoding: 'utf8',
    env: { PATH: process.env.PATH, SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_KEY: 'service-key', JINA_API_KEY: 'jina-key', STATE_FILE: file },
  })
  return { code: child.status, log: child.stdout + child.stderr, state: JSON.parse(readFileSync(file, 'utf8')) as State }
}

const indexed = (jina: State['jina']): State => ({
  documents: [{ id: 7, file_path: 'docs/quick-start.md', title: 'Quick start', url_path: '/quick-start', content_hash: 'old' }],
  chunks: [{ document_id: 7, content: 'Old text.' }],
  jina,
})

test('a page that changed after its first indexing gets its new text', () => {
  const { code, log, state } = run(indexed('ok'))
  assert.equal(code, 0, log)
  assert.deepEqual(state.documents.map((d) => [d.id, d.content_hash]), [[7, HASH]], log)
  assert.deepEqual(state.chunks.map((c) => c.content), ['Quick start\n\n# Quick start\n\nOpen the dashboard.', 'Quick start > Create a key\n\nNew text.'])
})

test('a new page gets indexed', () => {
  const { code, log, state } = run({ documents: [], chunks: [], jina: 'ok' })
  assert.equal(code, 0, log)
  assert.deepEqual(state.documents.map((d) => [d.file_path, d.content_hash]), [['docs/quick-start.md', HASH]], log)
  assert.equal(state.chunks.length, 2)
})

test('a page that could not be indexed fails the run, keeps its old text and is tried again', () => {
  const failed = run(indexed('fail'))
  assert.equal(failed.code, 1, failed.log)
  assert.deepEqual(failed.state.chunks.map((c) => c.content), ['Old text.'])
  const retried = run({ ...failed.state, jina: 'ok' })
  assert.equal(retried.code, 0, retried.log)
  assert.equal(retried.state.chunks.length, 2)
})

test('a page renamed to .mdx is indexed under the same address and its old row goes away', () => {
  const { code, log, state } = run(indexed('ok'), ['docs/quick-start.mdx'])
  assert.equal(code, 0, log)
  assert.deepEqual(state.documents.map((d) => [d.file_path, d.url_path, d.content_hash]), [['docs/quick-start.mdx', '/quick-start', HASH]], log)
  assert.equal(state.chunks.some((c) => c.content === 'Old text.'), false)
})

test('a run that finds no page, or fails on one, removes nothing', () => {
  const empty = run(indexed('ok'), [])
  assert.equal(empty.code, 1, empty.log)
  assert.deepEqual(empty.state, indexed('ok'))
  const failed = run(indexed('fail'), ['docs/quick-start.mdx'])
  assert.equal(failed.code, 1, failed.log)
  assert.deepEqual(failed.state.chunks.map((c) => c.content), ['Old text.'])
})

const EXAMPLES = JSON.parse(readFileSync(new URL('../../docs/model-examples.json', import.meta.url), 'utf8'))

test('a model marker is filled before the page is hashed and indexed', () => {
  const { code, log, state } = run({ documents: [], chunks: [], jina: 'ok' }, ['docs/quick-start.md'], '# Quick start\n\nUse {{model:gpt}}.\n')
  assert.equal(code, 0, log)
  const filled = `# Quick start\n\nUse ${EXAMPLES.gpt.id}.\n`
  assert.deepEqual(state.documents.map((d) => d.content_hash), [createHash('sha256').update(filled).digest('hex')], log)
  assert.deepEqual(state.chunks.map((c) => c.content), [`Quick start\n\n# Quick start\n\nUse ${EXAMPLES.gpt.id}.`])
})

test('an unknown model role stops the indexing and names the file and the line', () => {
  const { code, log, state } = run({ documents: [], chunks: [], jina: 'ok' }, ['docs/quick-start.md'], '# Quick start\n\nUse {{model:nope}}.\n')
  assert.notEqual(code, 0, log)
  assert.match(log, /docs\/quick-start\.md:3: unknown model role: \{\{model:nope\}\}/)
  assert.deepEqual(state.chunks, [])
})
