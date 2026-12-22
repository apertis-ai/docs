// Publication hygiene of the build output (openspec docs-routing-publication "No unintended public content").
//   npm run build && npm run test:dist
// ponytail: file allowlist = manifest HTML + 404 + assets referenced from that HTML; #7 extends it with .md/llms/sitemap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

import { manifest } from '../src/manifest/manifest.ts';
import { editUrl } from '../src/components/shell/edit-link.ts';
import { searchDocuments } from '../src/search/index-build.ts';
import { validateManifest } from '../src/contracts/validate-manifest.ts';
import type { InventoryRoute } from '../src/contracts/navigation.ts';
import { mainTextSha256 } from '../converter/convert.ts';
import { servedUrl } from '../src/contracts/page.ts';
import { analyticsScript } from '../src/lib/analytics.ts';
import { LEGACY_REDIRECTS, NOINDEX_PATHS, RETIRED_TARGET, llmsFiles, publicationFiles } from '../converter/integration.ts';
import { readArticles } from '../converter/articles.ts';
import { ARTICLE_TEMPLATE_PATH, bylineParts, categoryPath, CATEGORIES_PATH, isNativeArticle, LISTING_TEMPLATE_PATH, tagPath, TAGS_PATH } from '../src/contracts/articles.ts';
import { MANIFEST_SITE } from '../src/contracts/manifest.ts';
import { decodeEntities } from '../src/contracts/validate-manifest.ts';
import { pageKey, parseFull, parseIndex } from '../src/agent/llms.ts';
import { codeText, parseCurl } from '../src/components/try-it/curl.ts';
import { publishedFromSitemap, publishedPaths } from '../src/components/feedback/feedback.ts';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const files = fs.readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => path.relative(dist, path.join(e.parentPath, e.name)).split(path.sep).join('/'));
const read = (f: string) => fs.readFileSync(path.join(dist, f), 'utf8');

// Nimbus writes this stylesheet unconditionally (writeShikiStyleSheet); code blocks reference it from #7 on.
const FRAMEWORK_ASSETS = ['_nimbus/shiki.css'];
// Legacy static/ files keep their paths (publicDir) and are governed by their inventory rows.
const inventory = JSON.parse(fs.readFileSync(path.join(root, '../migration/nimbus/route-inventory.json'), 'utf8'));
const STATIC_ASSETS: string[] = inventory.routes
  .filter((r: { kind: string; disposition: string }) => r.kind === 'static-asset' && r.disposition === 'preserve')
  .map((r: { path: string }) => r.path.slice(1));

// #9 search index (Pagefind, fetched lazily by the assistant client so no HTML references it). Only the
// files the client loads are allowed; the index content is checked against the manifest below.
const SEARCH_BUNDLE = /^pagefind\/(pagefind\.js|pagefind-worker\.js|pagefind-entry\.json|pagefind\.en_[0-9a-f]+\.pf_meta|wasm\.en\.pagefind|index\/en_[0-9a-f]+\.pf_index|fragment\/en_[0-9a-f]+\.pf_fragment)$/;
const SEARCH_FILES = files.filter((f) => SEARCH_BUNDLE.test(f));
const searchText = (f: string) => zlib.gunzipSync(fs.readFileSync(path.join(dist, f))).toString('utf8');
const fragments = () => SEARCH_FILES.filter((f) => f.startsWith('pagefind/fragment/'))
  .map((f) => JSON.parse(searchText(f).replace(/^pagefind_dcd/, '')) as { url: string; word_count: number; meta: { title?: string } });

const INTERNAL_SECRET_NAMES = /CLOUDFLARE_API_TOKEN|SUPABASE_|TURNSTILE_SECRET|JINA_API_KEY/;
const ENV_FILE = /^(\.env|\.dev\.vars)(\..+)?$/;

/** Values (>= 8 chars) from every `.env*` / `.dev.vars*` file in `dirs`, except `*.example`. */
function envValues(dirs: string[]): string[] {
  return dirs.flatMap((dir) => fs.readdirSync(dir)
    .filter((name) => ENV_FILE.test(name) && !name.endsWith('.example') && fs.statSync(path.join(dir, name)).isFile())
    .flatMap((name) => [...fs.readFileSync(path.join(dir, name), 'utf8')
      .matchAll(/^[ \t]*(?:export[ \t]+)?[A-Za-z_][A-Za-z0-9_]*[ \t]*=[ \t]*(.*?)[ \t]*$/gm)]
      .map((m) => m[1].replace(/^(["'])(.*)\1$/, '$2'))
      .filter((v) => v.length >= 8)));
}

test('every output file derives from a publishable manifest entry or is referenced by one', () => {
  const pages = manifest.documents.filter((d) => d.eligibility.publish).map((d) => `${d.servedPath.slice(1)}index.html`);
  // #13: published inventory rows of kind `generated` with an HTML route (/search).
  const generated = inventory.routes.filter((r: InventoryRoute) => r.kind === 'generated' && r.eligibility.publish && r.live?.canonical)
    .map((r: InventoryRoute) => `${r.path.slice(1)}/index.html`);
  // The /blog/ index (openspec docs-routing-publication "Native articles", operator review 2026-10-03): served
  // with or without articles, never a manifest document; so are /models/ and /changelog/ (openspec
  // docs-live-catalog), whose live data and feed are Pages Functions, not files.
  // The live article templates (functions/blog/[[path]].ts) are emitted like the index; checked on their own below.
  const html = [...pages, ...generated, 'blog/index.html', ...listings, ...templates, 'models/index.html', 'changelog/index.html', '404.html'];
  // Astro islands reference their component and renderer chunks from <astro-island> attributes.
  const referenced = html.flatMap((f) => [...read(f).matchAll(/(?:href|src|component-url|renderer-url|before-hydration-url)="\/([^"#?]+)"/g)].map((m) => m[1]));
  // A native article's social card is named by its absolute URL (og:image, twitter:image and the JSON-LD image).
  for (const f of html) for (const m of read(f).matchAll(/<meta property="og:image" content="https:\/\/docs\.apertis\.ai\/(_astro\/[\w.-]+\.png)"/g)) referenced.push(m[1]);
  // A live article's is named in the article template's card list (data-live-cards), which the edge reads.
  for (const m of read(`${ARTICLE_TEMPLATE_PATH.slice(1)}index.html`).matchAll(/"src":"https:\/\/docs\.apertis\.ai\/(_astro\/[\w.-]+\.png)"/g)) referenced.push(m[1]);
  // Try it's inline trigger loads its panel bundle by URL (a plain script, `src:` + the root-absolute path).
  for (const f of html) for (const m of read(f).matchAll(/\bsrc:`\/(_astro\/try-it-panel-[\w-]+\.js)`/g)) referenced.push(m[1]);
  // Chunks a referenced script imports (static or dynamic, relative to its own directory) are referenced too,
  // and so is every root-absolute url() in a referenced stylesheet (the display font is not preloaded).
  for (let i = 0; i < referenced.length; i++) {
    if (!files.includes(referenced[i])) continue;
    if (referenced[i].endsWith('.css')) {
      for (const m of read(referenced[i]).matchAll(/url\(\s*["']?\/([^"')#?]+)/g)) if (!referenced.includes(m[1])) referenced.push(m[1]);
      continue;
    }
    if (!referenced[i].endsWith('.js')) continue;
    const dir = path.posix.dirname(referenced[i]);
    for (const m of read(referenced[i]).matchAll(/(?:from|import\()\s*["'`](\.\.?\/[^"'`]+)["'`]/g)) {
      const dep = path.posix.join(dir, m[1]);
      if (!referenced.includes(dep)) referenced.push(dep);
    }
  }
  // #7: clean Markdown artifacts at their manifest paths (agent-eligible entries only).
  const markdown = manifest.documents.flatMap((d) => (d.eligibility.agent && d.markdown ? [d.markdown.path.slice(1)] : []));
  // #13: root files derived from the manifest and inventory; their content is checked below.
  // docs-agent-access adds /llms.txt and /llms-full.txt (from the publish+agent entries), checked below too.
  const derived = ['sitemap.xml', 'robots.txt', '_redirects', 'llms.txt', 'llms-full.txt', ...(manifest.documents.some(isNativeArticle) ? ['blog/index.md'] : [])];
  const allowed = new Set([...html, ...referenced, ...markdown, ...derived, ...FRAMEWORK_ASSETS, ...STATIC_ASSETS, ...SEARCH_FILES]);
  for (const f of STATIC_ASSETS) assert.ok(files.includes(f), `missing static asset ${f}`);
  assert.deepEqual(files.filter((f) => !allowed.has(f)), []);
  for (const f of html) assert.ok(files.includes(f), `missing ${f}`);
});

test('no source maps, raw MDX, planning material or manifest internals', () => {
  assert.deepEqual(files.filter((f) => /\.(map|mdx)$/.test(f)), []);
  const leaks = /sourceMappingURL|openspec|migration\/nimbus|scripts\/nimbus|functions\/api|"sourcePath"|"manifestVersion"|"contentSha256"/;
  assert.deepEqual(files.filter((f) => leaks.test(read(f))), []);
});

test('env value scanning covers every .env*/.dev.vars* file, quotes and export prefixes', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nimbus-env-'));
  fs.writeFileSync(path.join(dir, '.env.local'), 'export TOKEN_A="aaaaaaaa11"\n# comment\nSHORT=abc\n');
  fs.writeFileSync(path.join(dir, '.dev.vars.preview'), "KEY_B='bbbbbbbb22'\nKEY_C = cccccccc33\n");
  fs.writeFileSync(path.join(dir, '.dev.vars.example'), 'KEY_D=dddddddd44\n');
  fs.writeFileSync(path.join(dir, 'env.txt'), 'KEY_E=eeeeeeee55\n');
  assert.deepEqual(envValues([dir]).sort(), ['aaaaaaaa11', 'bbbbbbbb22', 'cccccccc33']);
});

test('no environment secret values or internal secret names appear in the output', () => {
  const values = envValues([root, path.dirname(root)]);
  // Public docs legitimately name APERTIS_API_KEY; only internal backend names are blocked by name.
  const leaked = files.filter((f) => {
    const body = read(f);
    return values.some((v) => body.includes(v)) || INTERNAL_SECRET_NAMES.test(body);
  });
  // Report file names only, never the values.
  assert.deepEqual(leaked, []);
});

test('the search index holds exactly the publish+search-eligible manifest entries, with content', () => {
  const eligible = manifest.documents.filter((d) => d.eligibility.publish && d.eligibility.search);
  const indexed = fragments();
  assert.deepEqual(indexed.map((f) => f.url).sort(), eligible.map((d) => d.servedPath).sort());
  for (const f of indexed) assert.ok(f.word_count > 0 && f.meta.title, `${f.url} indexed without content or title`);
  for (const f of ['pagefind/pagefind.js', 'pagefind/pagefind-entry.json', 'pagefind/wasm.en.pagefind']) assert.ok(files.includes(f), `missing ${f}`);
});

test('decompressed search index carries no internals, secret names or env values', () => {
  const values = envValues([root, path.dirname(root)]);
  const leaks = /sourceMappingURL|openspec|migration\/nimbus|scripts\/nimbus|functions\/api|"sourcePath"|"manifestVersion"|"contentSha256"/;
  const compressed = SEARCH_FILES.filter((f) => /\.pf_(fragment|index|meta)$/.test(f));
  assert.ok(compressed.length > 0);
  assert.deepEqual(compressed.filter((f) => {
    const body = searchText(f);
    return leaks.test(body) || INTERNAL_SECRET_NAMES.test(body) || values.some((v) => body.includes(v));
  }), []);
});

test('no simulated or canned Ask Docs answer path ships (baseline defect 6)', () => {
  const scripts = [
    ...files.filter((f) => f.endsWith('.js') && !f.startsWith('pagefind/')).map(read),
    ...files.filter((f) => f.endsWith('.html')).flatMap((f) => [...read(f).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1])),
  ];
  assert.ok(scripts.some((s) => s.includes('apertis-docs:open')), 'the assistant client is not in the output');
  const canned = /Local preview response|isLocalPreview|location\.hostname|["'](localhost|127\.0\.0\.1|::1)["']/;
  // The GA4 bootstrap (src/lib/analytics.ts) reads the host to skip localhost and preview hosts; it is not an Ask Docs path.
  assert.deepEqual(scripts.filter((s) => s !== analyticsScript() && canned.test(s)).map((s) => s.match(canned)![0]), []);
  // The shipped client carries the real Turnstile sitekey, never Cloudflare's test keys (a preview build's choice).
  assert.ok(scripts.some((s) => s.includes('0x4AAAAAACS2SzpYBFytHb_E')), 'the real Turnstile sitekey is not in the output');
  assert.deepEqual(scripts.filter((s) => /[`"'][123]x0{20}AA[`"']/.test(s)).length, 0, 'a Turnstile test sitekey ships');
});

// ---- #7 conversion and publication manifest (run after `npm run build`) ----
const routes: InventoryRoute[] = inventory.routes;
const article = (html: string) => html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? '';
// Native articles (src/articles) have no inventory row and no legacy observation: they are checked on their own below.
const native = manifest.documents.filter(isNativeArticle);
// The listing pages the published articles make (src/pages/blog): the tags index, a page per tag, the categories index, a page per category and a page per
// author. Not manifest documents, like the /blog/ index.
const publishedArticles = readArticles(root).filter((a) => !a.draft);
const listings = [...new Set(publishedArticles.flatMap((a) => [...(a.tags.length ? [TAGS_PATH] : []), ...a.tags.map(tagPath), CATEGORIES_PATH, categoryPath(a.category), bylineParts(a.author).path]))].map((p) => `${p.slice(1)}index.html`);
const templates = [ARTICLE_TEMPLATE_PATH, LISTING_TEMPLATE_PATH].map((p) => `${p.slice(1)}index.html`);
const converted = manifest.documents.filter((d) => !d.id.startsWith('page:') && !isNativeArticle(d));
// Post-cutover content edits, recorded against the frozen legacy link sets (migration/nimbus/content-changes.json).
type ContentChange = { commit: string; decision: string; links: { added?: string[]; removed?: string[] }; headings?: { removed?: string[] } };
const contentChanges: Record<string, ContentChange> = JSON.parse(fs.readFileSync(path.join(root, '../migration/nimbus/content-changes.json'), 'utf8')).documents;
const expectedLinks = (id: string, legacy: string[]) => {
  const c = contentChanges[id]?.links;
  return [...legacy.filter((h) => !c?.removed?.includes(h)), ...(c?.added ?? [])];
};

test('m2: the generated manifest validates against dist and is never published', () => {
  assert.deepEqual(validateManifest(manifest, { inventory: routes, outDir: dist }), []);
  assert.equal(manifest.documents.length - native.length, 92);
  // Content, not file names: Astro may name a CSS chunk after src/manifest/manifest.ts.
  const keys = ['manifestVersion', 'sourceSha', 'sourcePath', 'servedPath', 'canonicalUrl', 'contentSha256'].map((k) => `"${k}"`);
  const values = manifest.documents.flatMap((d) => [d.contentSha256, JSON.stringify(d.sourcePath)]);
  assert.deepEqual(files.filter((f) => { const body = read(f); return [...keys, ...values].some((v) => body.includes(v)); }), []);
});

test('m2: entries without Markdown hash their built <main> text, and no page embeds that hash', () => {
  for (const d of manifest.documents.filter((x) => x.markdown === null)) {
    assert.equal(d.contentSha256, mainTextSha256(read(`${d.servedPath.slice(1)}index.html`)), d.id);
    assert.deepEqual(files.filter((f) => read(f).includes(d.contentSha256)), [], d.id);
  }
});

test('m2: nothing is emitted at the reserved /api/ask', () => {
  assert.deepEqual(files.filter((f) => /^api\/ask(\/|\.|$)/.test(f)), []);
});

test('m2: every converted page keeps its inventory heading ids, and every fragment link target exists', () => {
  const ids = new Map(manifest.documents.map((d) => [d.id, new Set([...read(`${d.servedPath.slice(1)}index.html`).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))]));
  const byPath = new Map(routes.filter((r) => r.documentId).map((r) => [r.path, r.documentId]));
  for (const d of converted) {
    const row = routes.find((r) => r.documentId === d.id)!;
    const removed = contentChanges[d.id]?.headings?.removed ?? [];
    assert.deepEqual(row.live!.headingIds.filter((id) => !removed.includes(id) && !ids.get(d.id)!.has(id)), [], d.id);
    for (const [, target, frag] of article(read(`${d.servedPath.slice(1)}index.html`)).matchAll(/<a[^>]+href="([^"#]*)#([^"]+)"/g)) {
      const id = target ? byPath.get(target.replace(/(.)\/$/, '$1')) : d.id;
      if (id && ids.has(id)) assert.ok(ids.get(id)!.has(frag), `${d.id} links to ${target}#${frag}`);
    }
  }
});

test('m2: article links are root-absolute and equal the legacy internal link set', () => {
  for (const d of converted) {
    const row = routes.find((r) => r.documentId === d.id)!;
    const hrefs = [...new Set([...article(read(`${d.servedPath.slice(1)}index.html`)).matchAll(/<a[^>]+href="([^"#][^"]*)"/g)].map((m) => m[1]))];
    assert.deepEqual(hrefs.filter((h) => !/^(\/|[a-z][a-z0-9+.-]*:)/i.test(h)), [], `${d.id}: relative hrefs`);
    // Legacy extras: the breadcrumb home link, the GitHub edit link and Cloudflare's mailto obfuscation.
    const legacy = expectedLinks(d.id, row.live!.links).filter((h) => h.startsWith('/') && h !== '/' && !h.startsWith('/cdn-cgi/'));
    assert.deepEqual(hrefs.filter((h) => h.startsWith('/')).sort(), [...new Set(legacy)].sort(), d.id);
  }
});

test('docs-reader-shell-extras: every converted page carries one Edit-this-page target, set from the client only', () => {
  for (const d of converted) {
    const html = article(read(`${d.servedPath.slice(1)}index.html`));
    assert.deepEqual([...html.matchAll(/data-edit="([^"]+)"/g)].map((m) => m[1]), [editUrl(d.sourcePath)], d.id);
    // The View link follows the same rule (comment in DocLayout.astro): no built page ever has a static
    // href to GitHub's editor, so the article's own link set (checked above) never grows from this.
    assert.doesNotMatch(html, /<a[^>]+href="https:\/\/github\.com\/apertis-ai\/docs\/edit\//, d.id);
  }
  // An article is not a docs page a reader corrects: its header is a byline, with no Edit link.
  for (const d of native) assert.doesNotMatch(read(`${d.servedPath.slice(1)}index.html`), /data-edit=/, d.id);
});

test('m2: images resolve in dist, and no Docusaurus/MDX syntax survives into HTML or Markdown', () => {
  for (const d of converted) {
    const html = read(`${d.servedPath.slice(1)}index.html`);
    for (const [, src] of article(html).matchAll(/<img[^>]+src="\/([^"]+)"/g)) assert.ok(files.includes(src), `${d.id}: ${src}`);
    for (const [tag] of article(html).replace(/<h1\b[\s\S]*?<\/h1>/g, '').matchAll(/<img\b[^>]*src="\/assets\/images\/[^>]*>/g)) {
      assert.match(tag, /loading="lazy"/, `${d.id}: ${tag}`);
      assert.match(tag, /width="[1-9]\d*" height="[1-9]\d*"/, `${d.id}: ${tag}`);
    }
    const md = read(d.markdown!.path.slice(1));
    const prose = md.replace(/^(?:> )?[ \t]*(`{3,}|~{3,})[\s\S]*?^(?:> )?[ \t]*\1[ \t]*$/gm, '').replace(/`[^`\n]+`/g, '');
    // Directives and JSX outside code (code may legitimately show `{{ ... }}` templates, as on continue).
    assert.doesNotMatch(article(html).replace(/<pre\b[\s\S]*?<\/pre>/g, '').replace(/<code>[^<]*<\/code>/g, '') + prose, /^:::|<Tabs|<TabItem|\{\{/m, d.id);
    assert.doesNotMatch(prose, /^(import|export)\s|<[A-Za-z]/m, d.id);
    for (const [, src] of md.matchAll(/!\[[^\]]*\]\(\/([^)\s]+)\)/g)) assert.ok(files.includes(src), `${d.id}.md: ${src}`);
    const targets = [...prose.matchAll(/\]\(([^)\s]*)/g)].map((m) => m[1]);
    assert.deepEqual(targets.filter((t) => !/^(\/|#|[a-z][a-z0-9+.-]*:)/i.test(t)), [], `${d.id}.md: relative links`);
  }
});

test('m2: HTML and clean Markdown carry the same code blocks for every converted page', () => {
  const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  for (const d of converted) {
    const html = article(read(`${d.servedPath.slice(1)}index.html`));
    const htmlCode = [...html.matchAll(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/g)]
      .map((m) => decode(m[1].replace(/<\/span><span class="line">/g, '\n').replace(/<[^>]+>/g, '')).trimEnd());
    const mdCode = [...read(d.markdown!.path.slice(1)).matchAll(/^((?:> )?)([ \t]*)(`{3,}|~{3,})[^\n]*\n([\s\S]*?)\n\1[ \t]*\3[ \t]*$/gm)]
      .map((m) => m[4].split('\n').map((l) => l.slice(m[1].length).slice(m[2].length)).join('\n').trimEnd());
    assert.deepEqual(htmlCode, mdCode, d.id);
  }
});

// ---- #9 assistant mount and search-index content ----
const publishedHtml = () => manifest.documents.filter((d) => d.eligibility.publish).map((d) => `${d.servedPath.slice(1)}index.html`);

test('code tab groups: the tab script ships only on pages with a group, before it, and every group is complete', () => {
  const SAMPLE_PAGES = ['/api/text-generation/chat-completions/', '/api/text-generation/responses/', '/api/embeddings/embeddings-api/', '/api/text-generation/messages/', '/api/utilities/models/'];
  const withTabs: string[] = [];
  for (const f of publishedHtml()) {
    const html = read(f);
    const first = html.indexOf('<div class="code-tabs">');
    if (first < 0) {
      assert.doesNotMatch(html, /__apertisCodeTabs|class="code-tabs/, `${f}: tab code without a group`);
      continue;
    }
    withTabs.push(`/${f.replace(/index\.html$/, '')}`);
    const defined = html.indexOf('window.__apertisCodeTabs =');
    assert.ok(defined >= 0 && defined < first && html.indexOf('window.__apertisCodeTabs =', defined + 1) < 0, `${f}: tab script defined once, before the first group`);
    const groups = html.slice(first).split('<div class="code-tabs">').slice(1);
    for (const g of groups) {
      const tabs = [...g.matchAll(/<button type="button" role="tab" class="code-tabs__tab" id="([^"]+)" aria-controls="([^"]+)"[^>]*>([^<]*)<\/button>/g)];
      const panels = [...g.matchAll(/<div class="code-tabs__panel" id="([^"]+)" data-tab="([^"]+)">\s*<p class="code-tabs__label" data-pagefind-ignore>([^<]*)<\/p>\s*(?:<figure[^>]*>)?<pre class="astro-code/g)];
      assert.ok(tabs.length >= 2, `${f}: a group has ${tabs.length} tabs`);
      assert.deepEqual(panels.map((p) => [p[1], p[2], p[3]]), tabs.map((t) => [t[2], t[3], t[3]]), `${f}: tabs and panels match`);
      assert.match(g, /<\/div>\s*<script>__apertisCodeTabs\(document\.currentScript\.parentNode\)<\/script>\s*<\/div>/, `${f}: group init`);
    }
  }
  assert.deepEqual(SAMPLE_PAGES.filter((p) => !withTabs.includes(p)), [], 'SDK sample pages without a tab group');
});

test('m4: every published page mounts the assistant dialog exactly once', () => {
  for (const f of publishedHtml()) assert.equal(read(f).match(/\bid="apertis-assistant"/g)?.length ?? 0, 1, f);
});

// Shell chrome (#8) must stay out of the index. Skipped until a shell renders <nav>/<aside> outside <article>.
const outsideArticle = (html: string) => html.replace(/<article[\s\S]*?<\/article>/g, '').replace(/<dialog id="apertis-assistant"[\s\S]*?<\/dialog>/, '');
const hasShell = publishedHtml().some((f) => /<(nav|aside)\b/.test(outsideArticle(read(f))));
test('m4: search fragments carry no shell chrome (navbar/sidebar labels) beyond what the article says', { skip: hasShell ? false : 'no shell <nav>/<aside> outside <article> yet (#8)' }, () => {
  const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const count = (hay: string, needle: string) => hay.split(needle).length - 1;
  const byUrl = new Map(fragments().map((f) => [f.url, (f as unknown as { content: string }).content]));
  for (const d of searchDocuments(manifest.documents)) {
    const html = read(`${d.servedPath.slice(1)}index.html`);
    const article = text(html.match(/<article[\s\S]*?<\/article>/)?.[0] ?? '');
    // Every link label of the page chrome (navbar, sidebar, footer, TOC), wherever the shell puts it.
    const labels = [...new Set([...outsideArticle(html).matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)]
      .map((a) => text(a[1]).replace(/\s+/g, ' ').trim())
      .filter((l) => l.length > 2))];
    const content = byUrl.get(d.servedPath) ?? '';
    // Compare without whitespace: inline tags (e.g. <code> in a heading) become spaces in `text()` but not in Pagefind content.
    const squash = (s: string) => s.replace(/\s+/g, '');
    const extra = labels.filter((l) => count(squash(content), squash(l)) > count(squash(article), squash(l)));
    assert.deepEqual(extra, [], `${d.servedPath}: shell labels in the index`);
  }
});

// ---- #13 full corpus: sitemap, retired routes, publication channels ----
const retired = routes.filter((r) => (r.disposition as string) === 'retired');

test('m8: sitemap.xml lists exactly the canonical URLs of the published HTML routes', () => {
  const locs = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  // Served (trailing-slash) form: the URL that answers 200, and the one each page's <link rel=canonical> carries.
  const expected = [
    ...manifest.documents.filter((d) => d.eligibility.publish).map((d) => servedUrl(d.canonicalUrl)),
    // /search/ is published but noindex (NOINDEX_PATHS), so it is not listed.
    ...routes.filter((r) => r.kind === 'generated' && r.eligibility.publish && r.live?.canonical && !NOINDEX_PATHS.includes(r.path)).map((r) => servedUrl(r.live!.canonical!)),
    // The /blog/ index is not a manifest document: it is listed once an article is published.
    ...(native.length ? ['https://docs.apertis.ai/blog/'] : []),
  ].sort();
  assert.deepEqual(locs, expected);
  assert.equal(locs.length, 93 + native.length);
  assert.ok(!locs.includes('https://docs.apertis.ai/search/'), '/search/ is noindex and not in the sitemap');
  assert.equal(read('sitemap.xml'), publicationFiles(manifest, routes, dist)['sitemap.xml']);
});

test('m8: retired routes are in no publication channel and every path they had answers 404', () => {
  assert.equal(retired.length, 23);
  for (const r of retired) {
    assert.equal(r.eligibility.publish || r.eligibility.search || r.eligibility.agent || r.eligibility.rag, false, r.path);
    assert.equal((r as InventoryRoute & { decision?: string }).decision, 'https://github.com/apertis-ai/docs/issues/4#issuecomment-5881882328', r.path);
    assert.equal(manifest.documents.some((d) => d.id === r.documentId), false, `${r.path} in the manifest`);
  }
  const rel = (p: string) => p.slice(1);
  // Nothing in dist serves a retired path, except what _redirects rewrites to RETIRED_TARGET (the 404 page).
  const rules = read('_redirects').split('\n').filter((l) => l && !l.startsWith('#') && l.endsWith(' 200')).map((l) => l.split(' '));
  const rewritten = new Set(rules.map(([from]) => from));
  for (const [, to, status] of rules) assert.deepEqual([to, status], [RETIRED_TARGET, '200']);
  assert.equal(files.some((f) => f === rel(RETIRED_TARGET) || f.startsWith(`${rel(RETIRED_TARGET)}/`)), false);
  // The /blog/ index supersedes the retired legacy /blog row, and only it (docs-routing-publication "Native
  // articles"): blog/index.html is its one file; every other retired /blog/** path stays unserved.
  // A native article's own files are under /blog/ too; its slug can never name a retired path (converter/articles.ts).
  // So are the native listing pages: the tags index supersedes the retired /blog/tags row, and a tag or author page
  // sits under /blog/tags or /blog/authors without ever naming a retired path itself (converter/articles.ts).
  // The live article templates too: their names start with `_`, which no retired path has.
  const index = (r: InventoryRoute, f: string) => (r.path === '/blog' && (f === 'blog/index.html' || f === 'blog/index.md' || listings.includes(f) || templates.includes(f) || native.some((d) => f.startsWith(d.servedPath.slice(1)))))
    || (['/blog/tags', '/blog/authors'].includes(r.path) && listings.includes(f));
  for (const r of retired) {
    const servedBy = [`${rel(r.path)}.html`, `${rel(r.path)}/index.html`, rel(r.path)].filter((f) => files.includes(f) && !index(r, f));
    if (servedBy.length) for (const from of [r.path, `${r.path}/`, `${r.path}.html`]) assert.ok(rewritten.has(from), `${from} is served by ${servedBy} and not rewritten`);
    assert.equal(files.some((f) => (f.startsWith(`${rel(r.path)}/`) && !index(r, f)) || f === `${rel(r.path)}.md`), false, `${r.path} emitted`);
  }
  assert.deepEqual([...rewritten].sort(), ['/404', '/404.html', '/404/']);
  const text = [read('sitemap.xml'), ...fragments().map((f) => f.url)].join('\n');
  for (const r of retired) assert.equal(text.includes(`https://docs.apertis.ai${r.path}<`) || fragments().some((f) => f.url.replace(/\/$/, '') === r.path), false, r.path);
  // docs-agent-access supersedes "no llms* outputs": they exist, and no retired path is in them.
  const agentKeys = new Set(parseIndex(read('llms.txt')).map((e) => pageKey(e.markdownUrl)));
  // The /blog/ index supersedes the retired legacy /blog row (above), so its own Markdown twin is the one listed path.
  for (const r of retired.filter((x) => x.path !== '/blog')) assert.equal(agentKeys.has(r.path), false, `${r.path} in llms.txt`);
});

test('every recorded post-cutover content change matches its built page', () => {
  for (const [id, c] of Object.entries(contentChanges)) {
    const d = converted.find((x) => x.id === id);
    assert.ok(d, `${id}: not a converted page`);
    assert.match(c.commit, /^[0-9a-f]{7,40}$/, `${id}: commit`);
    assert.ok(c.decision, `${id}: decision`);
    const hrefs = new Set([...article(read(`${d.servedPath.slice(1)}index.html`)).matchAll(/<a[^>]+href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')));
    for (const h of c.links.added ?? []) assert.ok(hrefs.has(h), `${id}: added link ${h} is not on the page`);
    for (const h of c.links.removed ?? []) assert.ok(!hrefs.has(h), `${id}: removed link ${h} is still on the page`);
    const ids = new Set([...read(`${d.servedPath.slice(1)}index.html`).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    const legacyIds = routes.find((r) => r.documentId === id)!.live!.headingIds;
    for (const h of c.headings?.removed ?? []) {
      assert.ok(legacyIds.includes(h), `${id}: removed heading #${h} is not a legacy heading id`);
      assert.ok(!ids.has(h), `${id}: removed heading #${h} is still on the page`);
    }
  }
});

test('/api/ Choosing an API format compares and links the three formats', () => {
  // docs-reader-features, "Choosing an API format": WHEN the reader opens /api/#choosing-an-api-format,
  // THEN a table compares the three formats and links the chat-completions, responses and messages pages.
  const body = article(read('api/index.html'));
  assert.ok(/<h2[^>]+id="choosing-an-api-format"/.test(body), 'missing heading id');
  const table = body.match(/<table>[\s\S]*?<\/table>/)?.[0];
  assert.ok(table, 'missing comparison table');
  const headers = [...table!.matchAll(/<th>([^<]*)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(headers, ['', 'Chat Completions', 'Responses', 'Messages']);
  // Site convention (matched by every other converted page's internal links): no trailing slash,
  // even though the spec scenario text writes one.
  const hrefs = new Set([...body.matchAll(/<a[^>]+href="([^"]+)"/g)].map((m) => m[1]));
  for (const h of ['/api/text-generation/chat-completions', '/api/text-generation/responses', '/api/text-generation/messages']) {
    assert.ok(hrefs.has(h), `missing link ${h}`);
  }
});

test('m8: every converted page keeps the legacy external links and images (content parity)', () => {
  const amp = (s: string) => s.replace(/&amp;/g, '&');
  // Legacy /assets/images/<name>-<32 hex>.<ext> and the candidate /assets/images/<name>-<16 hex>.<ext> are one image.
  const image = (src: string) => src.replace(/^\/assets\/images\/(.+)-[0-9a-f]{16,32}(\.[a-z]+)$/, '/assets/images/$1$2');
  let links = 0, images = 0;
  for (const d of converted) {
    const row = routes.find((r) => r.documentId === d.id)!;
    const body = article(read(`${d.servedPath.slice(1)}index.html`));
    const hrefs = new Set([...body.matchAll(/<a[^>]+href="([^"]+)"/g)].map((m) => amp(m[1])));
    // Legacy extras outside the body: the "Edit this page" GitHub link and Cloudflare's email obfuscation.
    const external = expectedLinks(d.id, row.live!.links).filter((h) => !h.startsWith('/') && !h.startsWith('https://github.com/apertis-ai/docs/tree/main/'));
    assert.deepEqual(external.filter((h) => !hrefs.has(h)), [], `${d.id}: external links lost`);
    const srcs = new Set([...body.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => image(amp(m[1]))));
    assert.deepEqual(row.live!.images.map(image).filter((s) => !srcs.has(s)), [], `${d.id}: images lost`);
    links += external.length;
    images += row.live!.images.length;
  }
  assert.equal(converted.length, 91);
  assert.ok(links > 100 && images > 40, `${links} links, ${images} images compared`);
});

test('m8: every internal link in every converted page resolves to a built file (never a retired or missing route)', () => {
  const builtFile = (p: string) => [p, `${p.replace(/\/$/, '')}/index.html`, `${p.replace(/\/$/, '')}.html`]
    .some((f) => files.includes(f.replace(/^\//, '')));
  let n = 0;
  for (const d of converted) {
    const hrefs = [...article(read(`${d.servedPath.slice(1)}index.html`)).matchAll(/<a[^>]+href="(\/[^"#?]*)/g)].map((m) => m[1]);
    n += hrefs.length;
    assert.deepEqual(hrefs.filter((h) => !builtFile(h)), [], `${d.id}: unresolved internal links`);
  }
  assert.ok(n > 100, `${n} internal links checked`);
});

// ---- docs-agent-access: /llms.txt and /llms-full.txt ----
const agentDocs = manifest.documents.filter((d) => d.eligibility.publish && d.eligibility.agent);
const mdUrl = (d: (typeof manifest.documents)[number]) => `${MANIFEST_SITE}${d.markdown!.path}`;

test('llms.txt lists exactly the publish+agent Markdown artifacts, in sidebar sections, each with a description', () => {
  const body = read('llms.txt');
  const entries = parseIndex(body);
  assert.equal(body.split('\n').filter((l) => l.startsWith('- ')).length, entries.length, 'an entry line does not parse');
  // The /blog/ index's own Markdown twin is listed too, once an article is published.
  assert.deepEqual(entries.map((e) => e.markdownUrl).sort(), [...agentDocs.map(mdUrl), ...(native.length ? [`${MANIFEST_SITE}/blog/index.md`] : [])].sort());
  assert.equal(entries.length, 92 + native.length);
  assert.equal(new Set(entries.map((e) => e.markdownUrl)).size, entries.length);
  for (const e of entries) assert.match(e.description, /\S/, e.markdownUrl);
  // page:index (publish, not agent) and every draft article are absent; retired rows are checked with m8 above.
  assert.equal(entries.some((e) => pageKey(e.markdownUrl) === '/'), false);
  for (const a of readArticles(root).filter((x) => x.draft)) assert.equal(entries.some((e) => e.markdownUrl.includes(`/blog/${a.slug}`)), false, a.slug);
  assert.deepEqual([...new Set(entries.map((e) => e.section))], ['Getting Started', 'Account & Access', 'Integrations', 'Configuration', 'Help & Security',
    'Resources', 'API Reference', 'Text Generation', 'Search', 'Vision & Images', 'Audio & Video', 'Embeddings & Rerank', 'SDKs & Libraries', 'Utilities', 'Other', 'Blog']);
  assert.equal(body, llmsFiles(manifest, routes, dist)['llms.txt']);
});

test('an llms.txt description is the page header description wherever the page shows one', () => {
  const byUrl = new Map(parseIndex(read('llms.txt')).map((e) => [e.markdownUrl, e.description]));
  let n = 0;
  for (const d of agentDocs) {
    const header = /<p class="doc-header__desc"[^>]*>([\s\S]*?)<\/p>/.exec(read(`${d.servedPath.slice(1)}index.html`))?.[1];
    if (header === undefined) continue;
    assert.equal(byUrl.get(mdUrl(d)), decodeEntities(header.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim(), d.id);
    n++;
  }
  assert.ok(n > 50, `${n} header descriptions compared`);
});

test('llms-full.txt holds the bytes of every llms.txt artifact, in the same order, each under its Source line', () => {
  const blog = { canonicalUrl: `${MANIFEST_SITE}/blog/`, id: 'page:blog', markdown: { path: '/blog/index.md' } };
  const byMd = new Map<string, { canonicalUrl: string; id: string; markdown: { path: string } | null }>([...agentDocs.map((d) => [mdUrl(d), d] as const), [`${MANIFEST_SITE}/blog/index.md`, blog]]);
  const order = parseIndex(read('llms.txt')).map((e) => byMd.get(e.markdownUrl)!);
  const full = parseFull(read('llms-full.txt'));
  assert.deepEqual(full.map((f) => f.url), order.map((d) => d.canonicalUrl));
  for (const [i, f] of full.entries()) assert.ok(Buffer.from(f.markdown).equals(fs.readFileSync(path.join(dist, order[i].markdown!.path))), order[i].id);
  assert.equal(read('llms-full.txt'), llmsFiles(manifest, routes, dist)['llms-full.txt']);
});

// ---- docs-reader-features: Try it (openspec docs-api-reference-ux "Try it") ----
test('try it: exactly the cURL samples to api.apertis.ai/v1 carry data-try-it', () => {
  let marked = 0;
  for (const f of publishedHtml()) {
    for (const m of article(read(f)).matchAll(/<pre\b([^>]*)>([\s\S]*?)<\/pre>/g)) {
      const eligible = !('reason' in parseCurl(codeText(m[2])));
      assert.equal(/\sdata-try-it\b/.test(m[1]), eligible, `${f}: ${codeText(m[2]).slice(0, 80)}`);
      if (eligible) marked++;
    }
  }
  assert.ok(marked >= 30, `${marked} blocks marked`);
});

test('try it: only pages with a marked sample load its script or styles, and none loads the panel up front', () => {
  let pages = 0;
  for (const f of publishedHtml()) {
    const html = read(f);
    // The trigger is inlined; the panel is only named in it as a URL, never a <script src> or <link>.
    const triggers = html.match(/pre\[data-try-it\]/g) ?? [];
    const marked = /<pre\b[^>]*\sdata-try-it\b/.test(article(html));
    assert.equal(triggers.length, marked ? 1 : 0, f);
    assert.equal(/try-it-panel/.test(html), marked, f);
    assert.doesNotMatch(html, /(?:src|href)="[^"]*try-it-panel|\.try-it[\w-]*\s*\{/, f);
    if (marked) pages++;
  }
  assert.ok(pages >= 15, `${pages} pages with Try it`);
});

test('feedback: the published paths read from the built sitemap are the publish-eligible manifest entries plus /blog/', () => {
  // functions/_nimbus/feedback.ts validates `path` against this set at runtime. The sitemap also lists the
  // /blog/ index, which is published but not a manifest document. /search/ is noindex and not listed.
  const docs = publishedPaths(manifest.documents);
  const sitemap = publishedFromSitemap(read('sitemap.xml'));
  assert.deepEqual([...docs].filter((p) => !sitemap.has(p)), []);
  assert.deepEqual([...sitemap].filter((p) => !docs.has(p)), ['/blog/']);
});

test('seo: every sitemap <loc> is the page it names (200, same canonical, og:url), with metadata and parseable JSON-LD', () => {
  const entries = [...read('sitemap.xml').matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)];
  assert.equal(entries.length, 93 + native.length);
  let described = 0;
  let posts = 0;
  let articles = 0;
  for (const [, loc, lastmod] of entries) {
    const file = path.join(dist, new URL(loc).pathname, 'index.html');
    assert.ok(fs.existsSync(file), `${loc} is served as a directory page`);
    const html = fs.readFileSync(file, 'utf8');
    assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], loc, `${loc} canonical`);
    assert.equal(html.match(/<meta property="og:url" content="([^"]+)"/)?.[1], loc, `${loc} og:url`);
    assert.ok(html.includes('name="twitter:card"') && html.includes('property="og:title"') && html.includes('property="og:type"'), loc);
    // A converted page's date is its last commit (date and time); an article's is its front matter date.
    if (lastmod) assert.match(lastmod, /^\d{4}-\d{2}-\d{2}(T|$)/, loc);
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    // Every listed page says what it is (front matter, else the header's 50-160 character lead) and has a social card
    // (its own, else the default 1200x630): apertis-ai/stima-api#12167.
    assert.ok(desc && desc.length >= 50, `${loc} has no meta description`);
    described++;
    assert.ok(html.includes('property="og:description"'), loc);
    const ogImage = html.match(/<meta property="og:image" content="(https:\/\/docs\.apertis\.ai\/[^"]+)"/)?.[1];
    assert.ok(ogImage && files.includes(new URL(ogImage).pathname.slice(1)), `${loc} og:image is not a file in dist`);
    assert.ok(html.includes('<meta property="og:image:width" content="1200">') && html.includes('<meta property="og:image:height" content="630">'), `${loc} og:image size`);
    assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'), `${loc} twitter:card`);
    assert.equal(html.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1], ogImage, `${loc} twitter:image`);
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    for (const b of blocks) assert.equal(b['@context'], 'https://schema.org');
    const tech = blocks.find((b) => b['@type'] === 'TechArticle');
    if (tech) {
      articles++;
      assert.equal(tech.url, loc);
      assert.deepEqual(tech.publisher, { '@type': 'Organization', name: 'Apertis', url: 'https://apertis.ai' });
      assert.equal(tech.dateModified === undefined, false, `${loc} dateModified`);
    }
    const post = blocks.find((b) => b['@type'] === 'BlogPosting');
    if (post) {
      posts++;
      assert.equal(post.url, loc);
      assert.match(post.datePublished, /^\d{4}-\d{2}-\d{2}$/, loc);
      assert.ok(post.author?.name, `${loc} author`);
      // A post is the company's writing: its <title> and og:site_name say Apertis, not Apertis Documentation.
      assert.equal(html.match(/<title>([^<]*)<\/title>/)?.[1], `${post.headline} | Apertis`, loc);
      assert.ok(html.includes('<meta property="og:site_name" content="Apertis">'), `${loc} og:site_name`);
      assert.ok(read('blog/index.html').includes('<title>Blog | Apertis</title>'), '/blog/ title');
      assert.ok(read('index.html').includes('<meta property="og:site_name" content="Apertis Documentation">'), 'the homepage og:site_name');
      // The /blog/ index says what each article is about, in the article's own description; the homepage list stays one line.
      assert.ok(desc && read('blog/index.html').includes(`<span class="article-row__desc">${desc}</span>`), `${loc} description is not on /blog/`);
      assert.ok(!read('index.html').includes('article-row__desc'), 'the homepage list carries descriptions');
      // The social card: one file in dist, named by og:image, twitter:image and the JSON-LD image alike.
      const card = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      if (card) assert.ok(files.includes(new URL(card).pathname.slice(1)), `${loc} og:image is not a file in dist`);
      assert.equal(html.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1], card, loc);
      assert.equal(post.image, card, loc);
      assert.ok(html.includes(`<meta name="twitter:card" content="${card ? 'summary_large_image' : 'summary'}">`), loc);
    }
    const crumbs = blocks.find((b) => b['@type'] === 'BreadcrumbList');
    // Google rejects a crumb without `item` anywhere but last; every crumb here has one.
    if (crumbs) for (const c of crumbs.itemListElement) assert.ok(c.item, `${loc} crumb ${c.name} has no item`);
  }
  assert.ok(described > 0 && articles > 0);
  assert.equal(posts, native.length);
  assert.match(read('robots.txt'), /^Sitemap: https:\/\/docs\.apertis\.ai\/sitemap\.xml$/m);
  assert.match(read('robots.txt'), /^Allow: \/$/m);
});

test('the live article templates: noindex, in no sitemap, search index or llms file, with every element the edge rewrites', () => {
  // functions/blog/[[path]].ts renders live articles into these and answers 404 for the templates themselves; it
  // removes the robots tag only from what it renders. The selectors below are the ones it rewrites.
  const text = [read('sitemap.xml'), read('llms.txt'), read('llms-full.txt'), ...fragments().map((f) => f.url)].join('\n');
  for (const p of [ARTICLE_TEMPLATE_PATH, LISTING_TEMPLATE_PATH]) {
    const html = read(`${p.slice(1)}index.html`);
    assert.equal(html.match(/<meta name="robots" content="noindex">/g)?.length, 1, p);
    assert.ok(!text.includes(p), `${p} is published`);
    for (const tag of ['<title>', '<link rel="canonical"', '<meta name="description"', '<meta property="og:url"', '<meta property="og:title"', '<meta property="og:description"', '<meta name="twitter:title"', '<meta name="twitter:description"', '<meta name="apertis-docs:id"']) {
      assert.equal(html.split(tag).length - 1, 1, `${p}: ${tag}`);
    }
    // The site's default card, once: the edge drops it when an article has a card of its own (functions/blog/[[path]].ts).
    assert.equal(html.split('<meta property="og:image" ').length - 1, 1, `${p}: og:image`);
    assert.ok(!html.includes('page-feedback'), p);
  }
  const article = read(`${ARTICLE_TEMPLATE_PATH.slice(1)}index.html`);
  for (const re of [/<meta name="author" content="Author">/, /<meta property="article:published_time"/, /<meta property="article:tag" content="tag">/,
    /<script type="application\/ld\+json">[^<]*"@type":"BlogPosting"/, /<p class="doc-header__tag"[^>]*><a href="[^"]+">Category<\/a><\/p>/, /<header class="doc-header"><p[^>]*>.*?<\/p><h1 id="article">Article<\/h1><p class="doc-header__desc">Description<\/p>/,
    /<dd class="byline-author"><a href="\/blog\/authors\/author\/"><span class="avatar" data-author="author" data-author-field="avatar"[^>]*>AU<\/span><span data-author="author" data-author-field="name">Author<\/span><\/a><\/dd>/,
    /<dl class="doc-meta doc-meta--byline"><div><dt>Author<\/dt>.*?<\/div><div><dt>Published<\/dt><dd><time datetime="2000-01-01">[^<]+<\/time><\/dd><\/div><div><dt>Reading time<\/dt><dd>1 min<\/dd><\/div><\/dl>/,
    /<ul class="tag-list"[^>]*><li><a class="tag" href="\/blog\/tags\/tag\/">#tag<\/a><\/li><\/ul>/, /<hr class="doc-header__rule"><p data-live-body>Body<\/p><script type="application\/json" data-live-cards>[^<]*<\/script><\/article>/]) {
    assert.match(article, re);
  }
  // The page actions ("Copy page") and the Markdown meta, both of which the edge points at the live article's own path.
  assert.equal(article.split(`<meta name="apertis-docs:markdown" content="${ARTICLE_TEMPLATE_PATH}index.md">`).length - 1, 1);
  assert.equal(article.match(/<astro-island[^>]*component-url="[^"]*PageActions[^"]*"[^>]*>/g)?.length, 1);
  assert.match(article, new RegExp(`<astro-island[^>]*component-url="[^"]*PageActions[^"]*"[^>]*props="\\{&quot;markdownPath&quot;:\\[0,&quot;${ARTICLE_TEMPLATE_PATH}index\\.md&quot;\\]\\}"`));
  // "On this page": the placeholder entry the edge replaces with the live body's headings, in the mobile disclosure
  // (inside the TocMobile island, which the edge removes with the aside when the body has none) and the aside.
  assert.equal(article.split('<ul class="toc"><li><a href="#heading">Heading</a></li></ul>').length - 1, 2);
  assert.match(article, /<astro-island[^>]*component-url="[^"]*TocMobile[^"]*"[^>]*>.*?<ul class="toc">/);
  assert.match(article, /<aside class="doc-page__toc" aria-label="On this page"><p class="doc-page__toc-title">On this page<\/p><ul class="toc">/);
  // The social cards, by slug, for the edge to give a live article its own: every src/assets/og/<slug>.png, emitted, 1200x630.
  const cards = JSON.parse(article.match(/<script type="application\/json" data-live-cards>([^<]*)<\/script>/)![1]) as Record<string, { src: string; width: number; height: number }>;
  const committed = fs.readdirSync(path.join(import.meta.dirname, '../src/assets/og')).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)).sort();
  assert.deepEqual(Object.keys(cards).sort(), committed);
  for (const [slug, c] of Object.entries(cards)) {
    assert.match(c.src, /^https:\/\/docs\.apertis\.ai\/_astro\/[\w.-]+\.png$/, slug);
    assert.ok(files.includes(c.src.slice('https://docs.apertis.ai/'.length)), `${slug}: ${c.src} is not emitted`);
    assert.deepEqual([c.width, c.height], [1200, 630], slug);
  }
  const listing = read(`${LISTING_TEMPLATE_PATH.slice(1)}index.html`);
  assert.match(listing, /<p class="blog-index__crumb"><a href="\/blog\/">Blog<\/a> \/ <a href="\/blog\/categories\/">Categories<\/a><\/p><h1>Category<\/h1><p>0 articles<\/p><\/div><div class="blog-index__list"><ol class="article-list"><\/ol>/);
});

test('the /blog/ index: a 140 to 160 character description, Blog JSON-LD of every article, a served social card and a Markdown twin', () => {
  const html = read('blog/index.html');
  const desc = /<meta name="description" content="([^"]*)"/.exec(html)![1];
  assert.ok(desc.length >= 140 && desc.length <= 160, `${desc.length} characters`);
  const blog = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((b) => b['@type'] === 'Blog');
  assert.deepEqual(blog.blogPost.map((p: { url: string }) => p.url).sort(), native.map((d) => servedUrl(d.canonicalUrl)).sort());
  for (const p of blog.blogPost) assert.match(p.datePublished, /^\d{4}-\d{2}-\d{2}$/);
  const card = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];
  assert.ok(card && files.includes(new URL(card).pathname.slice(1)), 'og:image is a file in dist');
  assert.equal(/<meta name="twitter:image" content="([^"]+)"/.exec(html)?.[1], card);
  const md = read('blog/index.md');
  assert.ok(md.startsWith('# Apertis blog\n'));
  for (const d of native) assert.ok(md.includes(`](${servedUrl(d.canonicalUrl)}): `), d.id);
});

test('legacy paths: each answers 301 to a published page, with and without the trailing slash (apertis-ai/stima-api#12167)', () => {
  const rules = read('_redirects').split('\n').filter((l) => l && !l.startsWith('#') && l.endsWith(' 301')).map((l) => l.split(' '));
  assert.equal(rules.length, LEGACY_REDIRECTS.length * 2);
  const published = new Set(manifest.documents.filter((d) => d.eligibility.publish).map((d) => servedUrl(d.canonicalUrl).replace('https://docs.apertis.ai', '')));
  for (const [from, to] of LEGACY_REDIRECTS) {
    for (const f of [from, `${from}/`]) assert.deepEqual(rules.find(([x]) => x === f)?.slice(1), [to, '301'], `${f}`);
    assert.ok(published.has(to), `${from} -> ${to} is not a published page`);
    assert.ok(files.includes(`${to.slice(1)}index.html`), `${to} is not in dist`);
    for (const f of [`${from.slice(1)}.html`, `${from.slice(1)}/index.html`, from.slice(1)]) assert.ok(!files.includes(f), `${f} is served and would shadow its redirect`);
  }
  for (const [from] of [['/api/audio/transcriptions'], ['/api/audio/speech'], ['/api/embeddings'], ['/api/images/generations'], ['/installation'], ['/api/rerank'], ['/api/video'], ['/docs/billing/balance-alerts-and-webhooks']]) {
    assert.ok(LEGACY_REDIRECTS.some(([f]) => f === from), `${from} is redirected`);
  }
});

test('analytics: every page asks /_nimbus/region before it loads anything, then GA4 async for both apertis.ai IDs with the cross-domain linker', () => {
  const pages = fs.readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
  assert.ok(pages.length > 90);
  for (const f of pages) {
    const html = read(f);
    for (const id of ['G-MSN3C1QEC5', 'G-NCSCEBNZMP']) assert.ok(html.includes(id), `${f} lacks ${id}`);
    const gate = html.indexOf("fetch('/_nimbus/region'");
    const config = html.indexOf("gtag('config'");
    const load = html.indexOf("s.src='https://www.googletagmanager.com/gtag/js?id=G-MSN3C1QEC5'");
    assert.ok(gate > 0 && gate < config && config < load, `${f} loads GA before the region check`);
    assert.ok(html.includes("d.analytics!==true)return;"), `${f} region gate`);
    assert.ok(html.includes("ad_personalization:'denied'") && html.includes('allow_google_signals:false') && html.includes('allow_ad_personalization_signals:false'), f);
    assert.ok(html.includes('linker:{domains:["apertis.ai","docs.apertis.ai"]}'), `${f} linker`);
  }
});

test('/search/ is noindex and not in the sitemap; the home page and a doc page carry a description and the default card', () => {
  assert.match(read('search/index.html'), /<meta name="robots" content="noindex">/);
  assert.ok(!read('sitemap.xml').includes('<loc>https://docs.apertis.ai/search/</loc>'));
  assert.ok(!/<meta name="robots"/.test(read('getting-started/quick-start/index.html')));
  assert.match(read('index.html'), /<meta name="description" content="Apertis docs: guides, API reference and integration setup for calling leading AI models through one OpenAI-compatible API key\.">/);
});
