import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://api.apertis.ai/api';
const FILE = 'docs/model-examples.json';
const PAID_PLANS = ['lite', 'pro', 'plus', 'max'];

const version = (major, minor) => (minor === undefined ? major : `${major}.${minor}`);
const claude = (family) => ({
  role: `claude-${family.toLowerCase()}`,
  pattern: new RegExp(`^claude-${family.toLowerCase()}-(\\d+)(?:[.-](\\d{1,2}))?$`),
  name: (m) => `Claude ${family} ${version(m[1], m[2])}`,
  preference: (m) => (/-\d+-\d+$/.test(m[0]) ? 0 : 1),
});
const line = (role, pattern, name, preference = () => 0) => ({ role, pattern, name, preference });
const gemini = (family) =>
  line(
    `gemini-${family.toLowerCase()}`,
    new RegExp(`^gemini-(\\d+)(?:\\.(\\d+))?-${family.toLowerCase()}(-preview)?$`),
    (m) => `Gemini ${version(m[1], m[2])} ${family}${m[3] ? ' Preview' : ''}`,
    (m) => (m[3] ? 0 : 1),
  );

export const LINES = [
  claude('Opus'),
  claude('Sonnet'),
  claude('Haiku'),
  line('gpt', /^gpt-(\d+)(?:\.(\d+))?(-sol)?$/, (m) => `GPT-${version(m[1], m[2])}${m[3] ? ' Sol' : ''}`, (m) => (m[3] ? 1 : 0)),
  line('gpt-mini', /^gpt-(\d+)(?:\.(\d+))?-mini$/, (m) => `GPT-${version(m[1], m[2])} Mini`),
  gemini('Pro'),
  gemini('Flash'),
  line('glm', /^glm-(\d+)(?:\.(\d+))?$/, (m) => `GLM ${version(m[1], m[2])}`),
  line('kimi', /^kimi-k(\d+)(?:\.(\d+))?$/, (m) => `Kimi K${version(m[1], m[2])}`),
  line('minimax', /^minimax-m(\d+)(?:\.(\d+))?$/, (m) => `MiniMax M${version(m[1], m[2])}`),
  line('deepseek', /^deepseek-v(\d+)(?:\.(\d+))?-pro$/, (m) => `DeepSeek V${version(m[1], m[2])} Pro`),
  line('grok', /^grok-(\d+)(?:\.(\d))?$/, (m) => `Grok ${version(m[1], m[2])}`),
  line('qwen-plus', /^qwen(\d+)(?:\.(\d+))?-plus$/, (m) => `Qwen${version(m[1], m[2])} Plus`),
];

function newest({ pattern, name, preference }, ids) {
  let best = null;
  for (const id of ids) {
    const m = pattern.exec(id);
    if (!m) continue;
    const rank = [Number(m[1]), Number(m[2] ?? 0), preference(m)];
    const ahead = !best || (rank.map((v, i) => v - best.rank[i]).find((d) => d !== 0) ?? 0) > 0;
    if (ahead) best = { rank, id, name: name(m) };
  }
  return best && { id: best.id, name: best.name };
}

export function chooseExamples(plans, catalog) {
  const held = PAID_PLANS.map((tier) => Object.values(plans[tier]));
  const leaving = new Set(held.flat().filter((model) => model.removal_date).map((model) => model.model_id));
  const sets = held.map((models) => new Set(models.map((model) => model.model_id)));
  const stable = [...sets[0]].filter((id) => sets.every((set) => set.has(id)) && !leaving.has(id));
  return Object.fromEntries(
    LINES.map((l) => {
      const found = newest(l, stable) ?? newest(l, catalog);
      if (!found) throw new Error(`model examples: neither the plans nor the catalog hold a model for the role ${l.role}`);
      return [l.role, found];
    }),
  );
}

const MARKER_START = /\{\{\s*(?:model|name)/gi;
const MARKER = /\{\{(model|name):([a-z][a-z-]*)\}\}/y;
const FENCE = /^\s*(?:>\s*)*(`{3,}|~{3,})(.*)$/;
const HEADING = /^\s*(?:>\s*)*#{1,6}\s/;
const LINK_TARGETS = [
  /\]\([^)]*/g,
  /^\s*\[[^\]]+\]:\s.*/g,
  /\b(?:href|src|to)=[{"'`]+[^"'`>]*/g,
  /https?:\/\/[^\s)>"'\]]*(?:\{\{[^}]*\}\}[^\s)>"'\]]*)*/g,
];

function inLinkTarget(text, at) {
  const masked = text.replace(/(`+)(.+?)\1/g, (m) => ' '.repeat(m.length));
  return LINK_TARGETS.some((target) => [...masked.matchAll(target)].some((m) => at > m.index && at < m.index + m[0].length));
}

export function fillModelExamples(text, examples, file) {
  const lines = text.split('\n');
  const frontEnd = /^---\r?$/.test(lines[0]) ? lines.findIndex((l, i) => i > 0 && /^---\r?$/.test(l)) : -1;
  let fence = null;
  return lines
    .map((source, index) => {
      const mark = FENCE.exec(source);
      const inFence = fence !== null;
      if (mark && !fence) fence = mark[1];
      else if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2].trim()) fence = null;
      let out = '';
      let done = 0;
      for (const start of source.matchAll(MARKER_START)) {
        MARKER.lastIndex = start.index;
        const m = MARKER.exec(source);
        const fail = (what) => {
          const close = source.indexOf('}}', start.index);
          const marker = source.slice(start.index, close < 0 ? undefined : close + 2).trimEnd();
          throw new Error(`${file}:${index + 1}: ${what}: ${marker}`);
        };
        if (!m) fail('not a model marker');
        if (!Object.hasOwn(examples, m[2])) fail('unknown model role');
        if (index <= frontEnd) fail('model marker in the front matter');
        if (!inFence && !mark && HEADING.test(source)) fail('model marker in a heading');
        if (!inFence && !mark && inLinkTarget(source, start.index)) fail('model marker in a link target');
        out += source.slice(done, start.index) + examples[m[2]][m[1] === 'model' ? 'id' : 'name'];
        done = start.index + m[0].length;
      }
      return out + source.slice(done);
    })
    .join('\n');
}

export function readModelExamples(repoRoot) {
  const data = JSON.parse(fs.readFileSync(path.join(repoRoot, FILE), 'utf8'));
  const roles = LINES.map((l) => l.role);
  if (Object.keys(data).sort().join() !== [...roles].sort().join()) {
    throw new Error(`${FILE}: the roles must be exactly ${roles.join(', ')}`);
  }
  for (const { role, pattern, name } of LINES) {
    const { id, name: written } = data[role];
    const m = typeof id === 'string' ? pattern.exec(id) : null;
    if (!m || written !== name(m)) throw new Error(`${FILE}: ${role}: the id or the name does not fit the line`);
  }
  return data;
}

async function getData(route) {
  const response = await fetch(`${API}/${route}`, { headers: { 'User-Agent': 'apertis-docs-model-examples' } });
  if (response.status !== 200) throw new Error(`GET ${API}/${route}: status ${response.status}`);
  return (await response.json()).data;
}

async function writeModelExamples() {
  const [plans, models] = await Promise.all([getData('subscription/models'), getData('models')]);
  if (!Array.isArray(models) || models.length === 0) throw new Error('model examples: the catalog is empty');
  if (!PAID_PLANS.every((tier) => Object.keys(plans?.[tier] ?? {}).length > 0)) {
    throw new Error(`model examples: the plan list does not hold the four paid plans ${PAID_PLANS.join(', ')}`);
  }
  const next = chooseExamples(plans, models.map((model) => model.id));
  const target = fileURLToPath(new URL(`../../${FILE}`, import.meta.url));
  const before = fs.existsSync(target) ? JSON.parse(fs.readFileSync(target, 'utf8')) : {};
  const changed = LINES.filter(({ role }) => before[role]?.id !== next[role].id || before[role]?.name !== next[role].name);
  if (changed.length === 0) return console.log('no change');
  fs.writeFileSync(target, `${JSON.stringify(next, null, 2)}\n`);
  for (const { role } of changed) console.log(`${role}: ${before[role]?.id ?? '(none)'} -> ${next[role].id}`);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeModelExamples().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
