import { readFileSync, writeFileSync } from 'node:fs'

const file = process.env.STATE_FILE
const state = JSON.parse(readFileSync(file, 'utf8'))
const save = () => writeFileSync(file, JSON.stringify(state))
const eq = (url, column) => url.searchParams.get(column)?.replace(/^eq\./, '')

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input instanceof Request ? input.url : String(input))
  const method = init.method ?? 'GET'
  const body = init.body ? JSON.parse(init.body) : undefined
  if (url.href === 'https://api.jina.ai/v1/embeddings') {
    if (state.jina === 'fail') return new Response('rate limited', { status: 429 })
    return Response.json({ data: body.input.map(() => ({ embedding: [0.1] })) })
  }
  if (url.pathname === '/rest/v1/documents') {
    if (method === 'GET') {
      if (!url.searchParams.has('file_path')) return Response.json(state.documents)
      const row = state.documents.find((d) => d.file_path === eq(url, 'file_path'))
      return row ? Response.json(row) : Response.json({ code: 'PGRST116', message: 'no rows' }, { status: 406 })
    }
    if (method === 'POST') {
      let row = state.documents.find((d) => d.file_path === body.file_path)
      if (row && url.searchParams.get('on_conflict') !== 'file_path') {
        return Response.json({ code: '23505', message: 'duplicate key value violates unique constraint "documents_file_path_key"' }, { status: 409 })
      }
      if (!row) state.documents.push(row = { id: state.documents.length + 1 })
      Object.assign(row, body)
      save()
      return Response.json(row, { status: 201 })
    }
    if (method === 'PATCH') {
      Object.assign(state.documents.find((d) => String(d.id) === eq(url, 'id')), body)
      save()
      return new Response(null, { status: 204 })
    }
  }
  if (url.pathname === '/rest/v1/documents' && method === 'DELETE') {
    const paths = url.searchParams.get('file_path').match(/^in\.\((.*)\)$/)[1].split(',')
    const gone = state.documents.filter((d) => paths.includes(d.file_path)).map((d) => d.id)
    state.documents = state.documents.filter((d) => !gone.includes(d.id))
    state.chunks = state.chunks.filter((c) => !gone.includes(c.document_id))
    save()
    return new Response(null, { status: 204 })
  }
  if (url.pathname === '/rest/v1/document_chunks') {
    if (method === 'DELETE') {
      state.chunks = state.chunks.filter((c) => String(c.document_id) !== eq(url, 'document_id'))
      save()
      return new Response(null, { status: 204 })
    }
    if (method === 'POST') {
      state.chunks.push(...body)
      save()
      return new Response(null, { status: 201 })
    }
  }
  throw new TypeError(`unexpected request ${method} ${url}`)
}
