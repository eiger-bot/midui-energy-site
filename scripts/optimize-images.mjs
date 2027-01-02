import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const rasterExtensions = new Set(['.jpg', '.jpeg', '.png']);
const sourceExtensions = new Set([...rasterExtensions, '.svg', '.webp']);
const wideImageFolders = new Set(['hero', 'banners']);
// Increment when dimensions or encoding settings change.
const cacheVersion = 1;

function* scanFiles(directory, excludedDirectory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory() && file !== excludedDirectory) {
      yield* scanFiles(file, excludedDirectory);
    } else if (entry.isFile()) {
      yield file;
    }
  }
}

function readIfPresent(file, encoding) {
  try {
    return readFileSync(file, encoding);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function readCache(cacheFile) {
  try {
    const cache = JSON.parse(readIfPresent(cacheFile, 'utf8') ?? 'null');
    if (cache?.version === cacheVersion && cache.sources) return cache.sources;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
  return {};
}

function writeAtomically(file, data) {
  const temporary = `${file}.${randomUUID()}.tmp`;
  mkdirSync(dirname(file), { recursive: true });
  try {
    writeFileSync(temporary, data);
    renameSync(temporary, file);
  } finally {
    rmSync(temporary, { force: true });
  }
}

function writeJsonIfChanged(file, value) {
  const json = `${JSON.stringify(value, null, 2)}\n`;
  if (readIfPresent(file, 'utf8') !== json) writeAtomically(file, json);
}

function outputPlan(imagePath, width) {
  const mainWidth = Math.min(width, 1600);
  const stem = imagePath.slice(0, -extname(imagePath).length);
  const targets = wideImageFolders.has(imagePath.split('/')[0]) ? [640, 1024, 1440] : [480, 800, 1200];
  // The new catalog photos are 1152px wide. Keep the native fallback and
  // supply the requested 1200w candidate only for these near-target originals.
  const catalog1200 = /^products\/(?:lto-|supercap-)/.test(imagePath) && width === 1152;
  return [
    ...targets.filter(target => target < mainWidth).map(target => ({
      width: target,
      file: `${stem}-${target}w.webp`,
    })),
    { width: mainWidth, file: `${stem}.webp` },
    ...(catalog1200 ? [{ width: 1200, file: `${stem}-1200w.webp`, enlarge: true }] : []),
  ];
}

export async function optimizeImages(root = projectRoot) {
  const imagesDir = join(root, 'public', 'images');
  const optimizedDir = join(imagesDir, 'optimized');
  const metadataFile = join(root, 'src', 'data', 'image-meta.json');
  const cacheFile = join(root, '.astro', 'image-optimizer-cache.json');
  const previous = readCache(cacheFile);
  const sources = {};
  const imageMeta = {};
  const expectedOutputs = new Map();
  const rasterImages = [];
  const relativePath = (base, file) => relative(base, file).split(sep).join('/');
  const outputKey = (file) => process.platform === 'win32' ? file.toLowerCase() : file;
  const existingOutputs = new Map();
  if (statSync(optimizedDir, { throwIfNoEntry: false })?.isDirectory()) {
    for (const file of scanFiles(optimizedDir)) {
      if (extname(file).toLowerCase() === '.webp') {
        existingOutputs.set(outputKey(relativePath(optimizedDir, file)), file);
      }
    }
  }

  let sharp;
  for (const file of [...scanFiles(imagesDir, optimizedDir)].sort()) {
    const extension = extname(file).toLowerCase();
    if (!sourceExtensions.has(extension)) continue;
    const imagePath = relativePath(imagesDir, file);
    const source = `/images/${imagePath}`;
    const { size, mtimeMs, ctimeMs } = statSync(file);
    const cached = previous[source];
    const unchanged = cached?.size === size && cached.mtimeMs === mtimeMs && cached.ctimeMs === ctimeMs;
    let dimensions = unchanged ? cached.dimensions : undefined;
    let input;

    if (dimensions === undefined) {
      sharp ??= (await import('sharp')).default;
      // Read changed raster files once so metadata and variants use the same bytes.
      input = rasterExtensions.has(extension) ? readFileSync(file) : file;
      const metadata = await sharp(input).metadata().catch(error => {
        if (extension !== '.svg') throw error;
        return null;
      });
      const { width, height } = metadata?.autoOrient ?? metadata ?? {};
      dimensions = width && height ? { width, height } : null;
    }

    sources[source] = { size, mtimeMs, ctimeMs, dimensions };
    if (!dimensions) continue;
    imageMeta[source] = { ...dimensions };
    if (!rasterExtensions.has(extension)) continue;

    const outputs = outputPlan(imagePath, dimensions.width);
    for (const output of outputs) {
      // Preflight every output name before encoding so colliding sources cannot overwrite assets.
      const key = output.file.toLowerCase();
      const owner = expectedOutputs.get(key);
      if (owner) throw new Error(`${owner.source} and ${source} both produce ${output.file}`);
      expectedOutputs.set(key, { source, file: output.file });
    }

    const webpPath = (output) => `/images/optimized/${output.file}`;
    imageMeta[source].webp = webpPath(outputs.find(output => output.width === Math.min(dimensions.width, 1600)));
    imageMeta[source].variants = outputs.map(output => ({ width: output.width, src: webpPath(output) }));
    const pending = outputs.filter(output => !unchanged || !existingOutputs.has(outputKey(output.file)));
    rasterImages.push({ file, input, pending, quality: extension === '.png' ? 82 : 80 });
  }

  let updated = 0;
  for (const { file, input, pending, quality } of rasterImages) {
    if (!pending.length) continue;
    sharp ??= (await import('sharp')).default;
    const pixels = input ?? readFileSync(file);
    for (const output of pending) {
      const destination = join(optimizedDir, output.file);
      const data = await sharp(pixels)
        .autoOrient()
        .resize({ width: output.width, withoutEnlargement: !output.enlarge })
        .webp({ quality, effort: 5 })
        .toBuffer();
      if (!readIfPresent(destination)?.equals(data)) writeAtomically(destination, data);
    }
    updated++;
  }

  const activeFiles = new Set([...expectedOutputs.values()].map(({ file }) => outputKey(file)));
  let removed = 0;
  for (const [key, file] of existingOutputs) {
    if (!activeFiles.has(key)) {
      rmSync(file, { force: true });
      removed++;
    }
  }

  writeJsonIfChanged(metadataFile, imageMeta);
  writeJsonIfChanged(cacheFile, { version: cacheVersion, sources });
  return { updated, skipped: rasterImages.length - updated, removed };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { updated, skipped, removed } = await optimizeImages();
  console.log(`Image optimization: ${updated} updated, ${skipped} unchanged, ${removed} stale WebP files removed.`);
}
