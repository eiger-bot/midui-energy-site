import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contentSlug, isContentDate, parseFrontmatter } from './src/lib/content-source.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const siteConfig = JSON.parse(fs.readFileSync(path.join(root, 'site-content/site.json'), 'utf-8'));

function contentFiles(directory, extension) {
  return fs.readdirSync(path.join(root, directory))
    .filter((file) => file.endsWith(extension))
    .map((file) => `${directory}/${file}`);
}

const products = contentFiles('site-content/products', '.json');
const posts = contentFiles('site-content/blog', '.md');
const cases = contentFiles('site-content/cases', '.json');
const contentSources = new Map();
const metadata = new Map([['site-content/site.json', siteConfig]]);

function addContentRoute(prefix, source, declaredSlug) {
  const slug = contentSlug(declaredSlug, path.basename(source, path.extname(source)));
  // Match Astro's dynamic route normalization before URL parsing.
  const segment = slug.normalize().replaceAll('#', '%23').replaceAll('?', '%3F');
  const route = routePath(new URL(`/${prefix}/${segment}/`, siteConfig.siteUrl || 'https://example.com'));
  contentSources.set(route, [source]);
}

for (const source of products) {
  const product = JSON.parse(fs.readFileSync(path.join(root, source), 'utf-8'));
  metadata.set(source, product);
  addContentRoute('products', source, product.slug);
}
for (const source of posts) {
  const { data } = parseFrontmatter(fs.readFileSync(path.join(root, source), 'utf-8'));
  metadata.set(source, data);
  addContentRoute('insights', source, data.slug);
}

const pageSources = new Map([
  ['/', ['src/pages/index.astro', 'site-content/site.json', 'site-content/home.json', 'site-content/joint-factories.json', ...cases, ...posts]],
  ['/manufacturer', ['src/pages/manufacturer/index.astro', 'site-content/about.json', 'site-content/home.json', 'site-content/joint-factories.json']],
  ['/joint-factories', ['src/pages/joint-factories/index.astro', 'site-content/joint-factories.json', 'site-content/site.json']],
  ['/products', ['src/pages/products/index.astro', 'site-content/site.json', ...products]],
  ['/bess-calculator', ['src/pages/bess-calculator/index.astro', 'site-content/site.json', ...products]],
  ['/cases', ['src/pages/cases/index.astro', ...cases]],
  ['/insights', ['src/pages/insights/index.astro', ...posts]],
  ['/contact', ['src/pages/contact/index.astro', 'site-content/site.json']],
  ['/privacy-policy', ['src/pages/privacy-policy/index.astro']],
  ['/downloads', ['src/pages/downloads/index.astro', 'scripts/generate-datasheets.mjs', 'site-content/site.json', ...products]],
  ['/products/md-cl125-261', ['src/pages/products/md-cl125-261/index.astro', 'site-content/products/md-cl-liquid-ci.json']],
]);
for (const { slug } of siteConfig.productCategories) {
  pageSources.set(`/products/${slug}`, [
    `src/pages/products/${slug}/index.astro`, 'src/components/CategoryHubPage.astro', 'src/data/category-hubs.ts',
    'site-content/site.json',
    ...products.filter((source) => metadata.get(source).category === slug),
  ]);
}

// Last recorded edit for a template with no separate content file (git-file-dates.json).
const pageBaselines = new Map([['/privacy-policy', '2026-12-09']]);

function git(...args) {
  return spawnSync('git', args, { cwd: root, encoding: 'utf-8', windowsHide: true });
}

const history = git('rev-parse', '--is-shallow-repository');
const hasFullHistory = history.status === 0 && history.stdout.trim() === 'false';

function routePath(url) {
  return new URL(url).pathname.replace(/\/+$/, '') || '/';
}

export function createSitemapSerializer(useGitHistory) {
  const sourceDates = new Map();

  function sourceLastModified(source) {
    if (sourceDates.has(source)) return sourceDates.get(source);
    if (!metadata.has(source) && source.endsWith('.json')) {
      metadata.set(source, JSON.parse(fs.readFileSync(path.join(root, source), 'utf-8')));
    }
    const data = metadata.get(source);
    const declared = [data?.updatedDate, data?.geo?.lastUpdated, data?.date].find(isContentDate);
    // A checkout's mtime is unrelated to the last meaningful content edit.
    let timestamp = declared ? Date.parse(declared) : undefined;
    if (!declared && useGitHistory) {
      timestamp = Date.parse(git('log', '-1', '--format=%cI', '--', source).stdout?.trim());
    }
    sourceDates.set(source, timestamp);
    return timestamp;
  }

  return function serialize(item) {
    const route = routePath(item.url);
    const sources = contentSources.get(route) ?? pageSources.get(route) ?? [];
    const dated = sources.map(sourceLastModified).filter(Number.isFinite);
    const latest = dated.length ? Math.max(...dated) : Date.parse(pageBaselines.get(route));
    return Number.isFinite(latest) ? { ...item, lastmod: new Date(latest).toISOString() } : item;
  };
}

export default defineConfig({
  site: siteConfig.siteUrl || 'https://example.com',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !/^\/(?:admin(?:\/|$)|404(?:\.html)?(?:\/|$))/.test(routePath(page)),
      serialize: createSitemapSerializer(hasFullHistory),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
