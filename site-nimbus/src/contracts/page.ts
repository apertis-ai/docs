// Page metadata and Ask Docs page context (openspec docs-shell-interfaces, docs-publication-manifest).

/** `<meta name>` values every published page carries; `markdown` only on agent-eligible pages. */
export const PAGE_META = {
  id: 'apertis-docs:id',
  build: 'apertis-docs:build',
  markdown: 'apertis-docs:markdown',
} as const;

/** Site suffix of a documentation page's `<title>`: `<manifest title> | Apertis Documentation`. */
export const TITLE_SUFFIX = ' | Apertis Documentation';
/** The blog (/blog/ and every native article) is the company's writing, not documentation: `<title> | Apertis`. */
export const BLOG_TITLE_SUFFIX = ' | Apertis';
/** The `<title>` suffix of the page served at `servedPath`; what follows ` | ` is also its og:site_name. */
export const titleSuffix = (servedPath: string): string => (servedPath.startsWith('/blog/') ? BLOG_TITLE_SUFFIX : TITLE_SUFFIX);

/** Pages whose `<title>` and og:title are written as one whole string instead of title plus suffix. */
const WHOLE_TITLES: Readonly<Record<string, string>> = {
  '/installation/claude-code/': 'Use Claude Code with Apertis: Setup and Open-Weight Models | Apertis Docs',
};
export const documentTitle = (servedPath: string, title: string): string => WHOLE_TITLES[servedPath] ?? title + titleSuffix(servedPath);

/** Ask Docs page context: `title` is the manifest title (the `<title>` without TITLE_SUFFIX), `href` from the current location. */
export interface PageContext {
  title: string;
  href: string;
}

type LocationParts = Pick<Location, 'pathname' | 'search' | 'hash'>;

/** Recompute on panel open and on every navigation while it is open. */
export function pageContext(title: string, loc: LocationParts = location): PageContext {
  return { title, href: loc.pathname + loc.search + loc.hash };
}

/**
 * The URL a page is indexed under: the served form. Pages are directory pages (`/api/sdks/cli/` is the
 * 200; `/api/sdks/cli` answers 308 to it), so canonical, og:url, JSON-LD url and sitemap `<loc>` all use
 * the trailing-slash form. The manifest keeps the legacy no-slash canonicalUrl (it must equal the inventory's
 * live observation); only the emitted URLs are normalised here.
 */
export function servedUrl(url: string): string {
  const u = new URL(url);
  if (!u.pathname.endsWith('/') && !/\.[A-Za-z0-9]+$/.test(u.pathname)) u.pathname += '/';
  return u.toString();
}

/** JSON for an inline `<script type="application/ld+json">`: `<` and line separators escaped, so no value can end the script. */
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

export interface SeoProps {
  /** Front-matter description only; absent -> no description tags. */
  description?: string | null;
  /** Real last-modified date (converter page-meta, from git). */
  updated?: string;
  /** Emit TechArticle (+ BreadcrumbList) JSON-LD: documentation pages only. */
  article?: boolean;
  /** Breadcrumb names from Home to the page; only the last has a URL of its own. */
  trail?: string[];
  /** A native article: BlogPosting JSON-LD with its byline, publication date and tags, and its social card when it has one. */
  post?: { author: string; published: string; image?: SocialImage; tags?: string[] };
  /** The blog index: a Blog JSON-LD block listing its articles, and a social card. */
  blog?: { posts: { headline: string; url: string; datePublished: string }[]; image?: SocialImage };
}

/** The Blog JSON-LD of the /blog/ index: every published article as a BlogPosting (headline, url, datePublished). */
export function blogLd(url: string, name: string, description: string | null, posts: { headline: string; url: string; datePublished: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name,
    url,
    mainEntityOfPage: url,
    ...(description ? { description } : {}),
    publisher: { '@type': 'Organization', name: 'Apertis', url: 'https://apertis.ai' },
    blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.headline, url: p.url, datePublished: p.datePublished })),
  };
}

/** A social card (src/assets/og/<slug>.png), as Astro's image import describes it. */
export interface SocialImage {
  src: string;
  width: number;
  height: number;
}

const APERTIS = { '@type': 'Organization', name: 'Apertis', url: 'https://apertis.ai' } as const;

/** schema.org author of an article byline: "Name, role" is a person at Apertis; a bare name is an organization. */
export function bylineAuthor(byline: string) {
  const [name, jobTitle] = byline.split(/,\s*/, 2);
  return jobTitle ? { '@type': 'Person', name, jobTitle, worksFor: APERTIS } : { '@type': 'Organization', name };
}
