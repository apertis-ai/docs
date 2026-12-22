import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { lazyBodyImages } from '../src/lib/body-images.ts';

const images = path.resolve(import.meta.dirname, '../src/content/public/assets/images');
const src = `/assets/images/${fs.readdirSync(images).find((f) => f.startsWith('chatbox_0-'))}`;

test('body images load lazily and carry their real size', async () => {
  const out = await lazyBodyImages(`<p><img src="${src}" alt="image"></p><p><img src="${src}" alt=""></p>`);
  const tag = `<img loading="lazy" decoding="async" width="2740" height="1596" src="${src}"`;
  assert.equal(out, `<p>${tag} alt="image"></p><p>${tag} alt=""></p>`);
});

test('other images are left alone and a missing file fails the build', async () => {
  const other = '<img src="/img/logo.svg" alt="Logo"><img src="https://example.com/a.png" alt="">';
  assert.equal(await lazyBodyImages(other), other);
  await assert.rejects(lazyBodyImages('<img src="/assets/images/missing.png" alt="">'), /ENOENT/);
});
