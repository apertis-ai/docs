import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { LINES, chooseExamples, fillModelExamples, readModelExamples } from '../converter/model-examples.mjs';

const BASE = [
  'claude-opus-5', 'claude-sonnet-5', 'claude-haiku-4.5', 'gpt-6', 'gpt-5.4-mini', 'gemini-3.1-pro-preview',
  'gemini-3.8-flash', 'glm-5.2', 'kimi-k3', 'minimax-m3', 'deepseek-v4-pro', 'grok-4.7', 'qwen3.7-plus',
];
const plan = (ids: string[], removed: string[] = []) =>
  Object.fromEntries(ids.map((id) => [`Name of ${id}`, { model_id: id, ...(removed.includes(id) ? { removal_date: '2027-01-07' } : {}) }]));
const plans = (ids: string[], removed: string[] = []) => ({ lite: plan(ids, removed), pro: plan(ids), plus: plan(ids), max: plan(ids) });
const pick = (role: string, inPlans: string[], catalog: string[] = [], removed: string[] = []) =>
  chooseExamples(plans([...BASE.filter((id) => !matches(role, id)), ...inPlans], removed), [...BASE.filter((id) => !matches(role, id)), ...catalog])[role];
const matches = (role: string, id: string) => LINES.find((l) => l.role === role)!.pattern.test(id);

test('the lines are the thirteen roles in order', () => {
  assert.deepEqual(LINES.map((l) => l.role), [
    'claude-opus', 'claude-sonnet', 'claude-haiku', 'gpt', 'gpt-mini', 'gemini-pro', 'gemini-flash',
    'glm', 'kimi', 'minimax', 'deepseek', 'grok', 'qwen-plus',
  ]);
});

test('each line makes its written name from the id', () => {
  const out = chooseExamples(plans(BASE), []);
  assert.deepEqual(Object.values(out).map((e) => (e as { name: string }).name), [
    'Claude Opus 5', 'Claude Sonnet 5', 'Claude Haiku 4.5', 'GPT-6', 'GPT-5.4 Mini', 'Gemini 3.1 Pro Preview',
    'Gemini 3.8 Flash', 'GLM 5.2', 'Kimi K3', 'MiniMax M3', 'DeepSeek V4 Pro', 'Grok 4.7', 'Qwen3.7 Plus',
  ]);
});

test('versions compare as numbers, a missing minor is 0', () => {
  assert.deepEqual(pick('gpt', ['gpt-9', 'gpt-10']), { id: 'gpt-10', name: 'GPT-10' });
  assert.equal(pick('claude-sonnet', ['claude-sonnet-5', 'claude-sonnet-5.5', 'claude-sonnet-4-6']).id, 'claude-sonnet-5.5');
  assert.equal(pick('gpt', ['gpt-5.5', 'gpt-6']).id, 'gpt-6');
});

test('grok-4.20 is an older model than grok-4.7', () => {
  assert.equal(pick('grok', ['grok-4.20', 'grok-4.7'], ['grok-4.20']).id, 'grok-4.7');
});

test('the dot wins over the dash, a release over its preview, -sol over the plain id', () => {
  for (const ids of [['claude-haiku-4-5', 'claude-haiku-4.5'], ['claude-haiku-4.5', 'claude-haiku-4-5']]) {
    assert.equal(pick('claude-haiku', ids).id, 'claude-haiku-4.5');
  }
  assert.equal(pick('claude-haiku', ['claude-haiku-4-5', 'claude-haiku-4-5-20251001']).id, 'claude-haiku-4-5');
  assert.equal(pick('gemini-pro', ['gemini-3.1-pro-preview', 'gemini-3.1-pro']).name, 'Gemini 3.1 Pro');
  assert.deepEqual(pick('gpt', ['gpt-6', 'gpt-6-sol']), { id: 'gpt-6-sol', name: 'GPT-6 Sol' });
});

test('a model that only three plans hold loses to one that all four hold', () => {
  const all = plans(BASE);
  for (const tier of ['lite', 'pro', 'plus'] as const) Object.assign(all[tier], plan(['glm-6']));
  assert.equal(chooseExamples(all, ['glm-6']).glm.id, 'glm-5.2');
});

test('a model with a removal date in one plan is not chosen from the plans', () => {
  assert.equal(pick('kimi', ['kimi-k3', 'kimi-k4'], ['kimi-k4'], ['kimi-k4']).id, 'kimi-k3');
});

test('a line the plans do not hold takes the highest version of the catalog', () => {
  assert.equal(pick('gemini-flash', [], ['gemini-3-flash', 'gemini-3.8-flash']).id, 'gemini-3.8-flash');
});

test('a line with no id in either list is an error that names the role', () => {
  assert.throws(() => pick('minimax', [], []), /minimax/);
});

const examples = { 'claude-sonnet': { id: 'claude-sonnet-9', name: 'Claude Sonnet 9' }, gpt: { id: 'gpt-9', name: 'GPT-9' } };
const fill = (text: string) => fillModelExamples(text, examples, 'docs/x.md');

test('markers become the id and the name, and nothing else changes', () => {
  const text = 'Use {{name:claude-sonnet}}.\r\n\n```python\nmodel="apertis/{{model:gpt}}:web"\n# {{model:gpt}} style={{a: 1}}\n```\n<img style={{ width: 2 }} />\n';
  assert.equal(fill(text), 'Use Claude Sonnet 9.\r\n\n```python\nmodel="apertis/gpt-9:web"\n# gpt-9 style={{a: 1}}\n```\n<img style={{ width: 2 }} />\n');
});

test('a wrong marker is an error that names the file, the line and the marker', () => {
  const bad: [string, RegExp][] = [
    ['a\n{{model:nope}}', /^docs\/x\.md:2: .*\{\{model:nope\}\}/],
    ['{{name:toString}}', /docs\/x\.md:1: .*\{\{name:toString\}\}/],
    ['{{model}}', /docs\/x\.md:1: .*\{\{model\}\}/],
    ['{{ model:gpt }}', /docs\/x\.md:1: .*\{\{ model:gpt \}\}/],
    ['{{Model:gpt}}', /docs\/x\.md:1: /],
    ['{{models:gpt}}', /docs\/x\.md:1: /],
    ['{{model:gpt', /docs\/x\.md:1: /],
    ['---\ntitle: {{name:gpt}}\n---\n', /docs\/x\.md:2: .*front matter/],
    ['# About {{name:gpt}}', /docs\/x\.md:1: .*heading/],
    ['a\n\n### {{name:gpt}}', /docs\/x\.md:3: .*heading/],
    ['> ## {{name:gpt}}', /docs\/x\.md:1: .*heading/],
    ['```\ncode\n```\n## {{name:gpt}}', /docs\/x\.md:4: .*heading/],
    ['[a](https://apertis.ai/models/{{model:gpt}})', /docs\/x\.md:1: .*link target/],
    ['[a]: /models/{{model:gpt}}', /docs\/x\.md:1: .*link target/],
    ['<a href="/models/{{model:gpt}}">a</a>', /docs\/x\.md:1: .*link target/],
  ];
  for (const [text, message] of bad) assert.throws(() => fill(text), (e: Error) => message.test(e.message), JSON.stringify(text));
});

test('a marker in link text, in a code span or in a fenced URL is filled', () => {
  assert.equal(fill('[{{name:gpt}}](/models) `x[0]({{model:gpt}})`'), '[GPT-9](/models) `x[0](gpt-9)`');
  assert.equal(fill('```bash\ncurl https://x.test/v1/models/{{model:gpt}}\n```'), '```bash\ncurl https://x.test/v1/models/gpt-9\n```');
});

const written = (content: unknown) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'model-examples-'));
  fs.mkdirSync(path.join(root, 'docs'));
  fs.writeFileSync(path.join(root, 'docs/model-examples.json'), JSON.stringify(content));
  return root;
};

test('the file is read only when its roles, ids and names fit the lines', () => {
  const good = chooseExamples(plans(BASE), []);
  assert.deepEqual(readModelExamples(written(good)), good);
  const { gpt: _gpt, ...missing } = good;
  assert.throws(() => readModelExamples(written(missing)), /roles/);
  assert.throws(() => readModelExamples(written({ ...good, extra: good.gpt })), /roles/);
  assert.throws(() => readModelExamples(written({ ...good, gpt: { id: 'gpt-6\n# x', name: 'GPT-6' } })), /gpt/);
  assert.throws(() => readModelExamples(written({ ...good, gpt: { id: 'gpt-6', name: '<script>' } })), /gpt/);
});

test('the committed file is readable', () => {
  assert.equal(Object.keys(readModelExamples(path.resolve(import.meta.dirname, '../..'))).length, LINES.length);
});

const repoRoot = path.resolve(import.meta.dirname, '../..');
const pages = (...roots: string[]) =>
  roots.flatMap((root) =>
    fs
      .readdirSync(path.join(repoRoot, root), { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.mdx?$/.test(f))
      .map((f) => `${root}/${f}`)
      .sort(),
  );
const linesOf = (file: string) => fs.readFileSync(path.join(repoRoot, file), 'utf8').split(/\r?\n/);

test('no generated page holds a model marker', () => {
  const left = pages('site-nimbus/src/content/docs', 'site-nimbus/src/content/public').filter((file) =>
    /\{\{(model|name)/.test(linesOf(file).join('\n')),
  );
  assert.deepEqual(left, []);
});

const FAMILY = [
  'claude[- ](?:(?:opus|sonnet|haiku|fable)[- ]?)?\\d',
  '(?:opus|sonnet|haiku|fable) \\d',
  'gpt[- ]?\\d',
  '(?:gemini|glm|grok)[- ]\\d',
  'kimi[- ]k\\d',
  'minimax[- ]m\\d',
  'deepseek[- ]v\\d',
  'qwen[- ]?\\d',
].join('|');
const REST = '(?:[\\w-]|\\.(?=\\w)|:(?=web))*(?: (?:flash|pro|mini|nano|sol|lite|preview|codex|plus|max|image|audio|tts)\\b)*';
const HAND_WRITTEN = new RegExp(`(?<![A-Za-z])(?:${FAMILY})${REST}`, 'gi');
const OUT_OF_SCOPE = /[- ](?:image|transcribe|tts|audio|embedding)/i;
const handWritten = (text: string) => [...text.matchAll(HAND_WRITTEN)].filter((m) => !OUT_OF_SCOPE.test(m[0]));

test('the hand-written version pattern finds ids and names, and leaves other models alone', () => {
  const found = (text: string) => handWritten(text).map((m) => m[0]);
  for (const text of [
    'claude-opus-4-8', 'gpt-5.5', 'gemini-3-flash-preview', 'glm-5.1', 'kimi-k2.6', 'minimax-m2.5', 'deepseek-v3.2', 'grok-4.3',
    'qwen3.7-plus', 'claude-sonnet-4-6-thinking', 'gpt-5.4:web', 'Claude Sonnet 4.6', 'GPT-5.5', 'GPT-5.4 mini', 'Gemini 3.5 Flash',
    'Opus 4.8', 'GLM 5.1', 'claude-3-5-sonnet-20241022',
  ]) assert.deepEqual(found(`use ${text}.`), [text]);
  assert.deepEqual(found('apertis/gpt-5.5'), ['gpt-5.5']);
  assert.deepEqual(found('gpt-image-1 gemini-3-pro-image-preview gpt-4o-mini-tts gpt-4o-transcribe gemini-embedding-001 {{model:gpt}}'), []);
});

test('no page names a model version by hand, except the keep list, and every keep entry is used', () => {
  const keep = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'model-examples.keep.json'), 'utf8')) as
    { file: string; text: string; reason: string }[];
  const used = new Set<number>();
  const hits: string[] = [];
  for (const file of pages('docs', 'docs-api')) {
    linesOf(file).forEach((line, index) => {
      keep.forEach((entry, i) => {
        if (entry.file === file && OUT_OF_SCOPE.test(entry.text) && handWritten(entry.text).length === 0 && line.includes(entry.text)) used.add(i);
      });
      for (const m of handWritten(line)) {
        const covering = keep.flatMap((entry, i) => {
          if (entry.file !== file) return [];
          for (let at = line.indexOf(entry.text); at >= 0; at = line.indexOf(entry.text, at + 1)) {
            if (m.index >= at && m.index + m[0].length <= at + entry.text.length) return [i];
          }
          return [];
        });
        covering.forEach((i) => used.add(i));
        if (covering.length === 0) hits.push(`${file}:${index + 1}: ${m[0]}`);
      }
    });
  }
  assert.deepEqual(hits, []);
  assert.deepEqual(keep.filter((entry, i) => !used.has(i) || !entry.reason), []);
});
