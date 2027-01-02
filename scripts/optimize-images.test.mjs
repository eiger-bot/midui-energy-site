import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { optimizeImages } from './optimize-images.mjs';

test('preserves the native catalog image and emits a measured 1200w candidate', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'energy-catalog-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dir = join(root, 'public/images/products');
  await mkdir(dir, { recursive: true });
  await sharp({ create: { width: 1152, height: 864, channels: 3, background: 'white' } })
    .png().toFile(join(dir, 'lto-test.png'));
  await optimizeImages(root);
  const item = JSON.parse(await readFile(join(root, 'src/data/image-meta.json'), 'utf8'))['/images/products/lto-test.png'];
  assert.equal(item.webp, '/images/optimized/products/lto-test.webp');
  assert.deepEqual(item.variants.map(v => v.width), [480, 800, 1152, 1200]);
  for (const {src, width} of item.variants) {
    assert.equal((await sharp(await readFile(join(root, 'public', src))).metadata()).width, width);
  }
});

test('optimizes EXIF-oriented images, skips unchanged outputs and removes stale variants', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'energy-image-optimizer-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const images = join(root, 'public', 'images');
  const sourceFile = join(images, 'portrait.jpg');
  const mainWebp = join(images, 'optimized', 'portrait.webp');
  const variant = join(images, 'optimized', 'portrait-480w.webp');
  const metaFile = join(root, 'src', 'data', 'image-meta.json');
  const readMeta = async () => JSON.parse(await readFile(metaFile, 'utf8'));

  await mkdir(images, { recursive: true });
  await sharp({ create: { width: 900, height: 600, channels: 3, background: 'red' } })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toFile(sourceFile);
  assert.equal((await sharp(await readFile(sourceFile)).metadata()).orientation, 6);
  assert.deepEqual(await optimizeImages(root), { updated: 1, skipped: 0, removed: 0 });
  assert.deepEqual((await readMeta())['/images/portrait.jpg'], {
    width: 600,
    height: 900,
    webp: '/images/optimized/portrait.webp',
    variants: [
      { width: 480, src: '/images/optimized/portrait-480w.webp' },
      { width: 600, src: '/images/optimized/portrait.webp' },
    ],
  });
  const { width, height } = await sharp(await readFile(mainWebp)).metadata();
  assert.deepEqual({ width, height }, { width: 600, height: 900 });

  const originalWebp = await readFile(mainWebp);
  const metadataMtime = (await stat(metaFile)).mtimeMs;
  const webpMtime = (await stat(mainWebp)).mtimeMs;
  assert.deepEqual(await optimizeImages(root), { updated: 0, skipped: 1, removed: 0 });
  assert.equal((await stat(metaFile)).mtimeMs, metadataMtime);
  assert.equal((await stat(mainWebp)).mtimeMs, webpMtime);

  await rm(variant);
  assert.deepEqual(await optimizeImages(root), { updated: 1, skipped: 0, removed: 0 });
  assert.equal((await sharp(await readFile(variant)).metadata()).width, 480);

  await sharp({ create: { width: 400, height: 200, channels: 3, background: 'blue' } })
    .jpeg()
    .toFile(sourceFile);
  assert.deepEqual(await optimizeImages(root), { updated: 1, skipped: 0, removed: 1 });
  assert.equal((await readMeta())['/images/portrait.jpg'].width, 400);
  assert.notDeepEqual(await readFile(mainWebp), originalWebp);
  await assert.rejects(stat(variant), { code: 'ENOENT' });

  await rm(sourceFile);
  assert.deepEqual(await optimizeImages(root), { updated: 0, skipped: 0, removed: 1 });
  assert.deepEqual(await readMeta(), {});
  await assert.rejects(stat(mainWebp), { code: 'ENOENT' });
});
