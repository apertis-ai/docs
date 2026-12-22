import fs from 'node:fs';
import path from 'node:path';
import { imageMetadata } from 'astro/assets/utils';

const PUBLIC = path.resolve('src/content/public');

export async function lazyBodyImages(html: string, root = PUBLIC): Promise<string> {
  const sources = new Set([...html.matchAll(/<img src="(\/assets\/images\/[^"]+)"/g)].map((m) => m[1]));
  const tags = new Map<string, string>();
  for (const src of sources) {
    const { width, height } = await imageMetadata(fs.readFileSync(path.join(root, src)), src);
    tags.set(src, `<img loading="lazy" decoding="async" width="${width}" height="${height}" src="${src}"`);
  }
  return html.replace(/<img src="(\/assets\/images\/[^"]+)"/g, (_, src: string) => tags.get(src)!);
}
