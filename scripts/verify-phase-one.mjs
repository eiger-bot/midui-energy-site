// Run after npm run build. Only local source files and dist/ are read.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createSitemapSerializer } from '../astro.config.mjs';
import { searchItems } from '../src/lib/search.mjs';
import { isContentDate, parseFrontmatter } from '../src/lib/content-source.mjs';

const read = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const dist = (name) => read('dist/' + name);
const catalog = JSON.parse(dist('catalog.json'));
const home = JSON.parse(read('site-content/home.json'));
const { products, cases, insights, categories, comparisonMatrix } = catalog;
const base = new URL(catalog.organization.website).origin;
const order = ['low-voltage-ess', 'marine-subsea', 'supercapacitors', 'high-voltage-ci-ess', 'core-cells', '12v-24v-lifepo4', 'portable-power'];
assert.deepEqual([products.length, cases.length, insights.length], [30, 6, 16]);
assert.deepEqual(categories.map((c) => c.slug), order);
assert.deepEqual(home.featuredSection.cards.map((c) => c.link), order.map((slug) => '/products/' + slug + '/'));
assert.deepEqual(categories.map(c => c.url), order.map(slug => base + '/products/' + slug + '/'));
assert.deepEqual([...new Set(comparisonMatrix.map((r) => r.categorySlug))], order);
assert.deepEqual(products.map((p) => p.category), order.flatMap((slug) => products.filter((p) => p.category === slug).map((p) => p.category)));
assert.deepEqual(order.map(slug => products.filter(p => p.category === slug).length), [8, 8, 1, 4, 3, 4, 2]);
assert.equal(products.filter(p => p.slug.startsWith('md-')).length, 18);
assert.equal(products.filter(p => p.slug.startsWith('md-')).reduce((sum, p) => sum + p.variants.rows.length, 0), 55);
assert.deepEqual(catalog.organization.sameAs, []);
assert.ok(isContentDate(catalog.contentUpdatedAt) && catalog.schemaVersion);
const full = dist('llms-full.txt');
for (const index of [dist('llms.txt'), full]) {
  assert.ok(index.includes('**Last Updated**: ' + catalog.contentUpdatedAt));
  assert.ok(index.includes(catalog.organization.tagline));
}

const shallow = createSitemapSerializer(false);
const entries = [...dist('sitemap-0.xml').matchAll(/<url>([\s\S]*?)<\/url>/g)];
const pages = new Map();
let links = 0;
for (const [, entry] of entries) {
  const url = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const lastmod = entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  assert.ok(url && lastmod && Number.isFinite(Date.parse(lastmod)), entry);
  const { origin, pathname } = new URL(url);
  assert.equal(origin, base);
  assert.equal(pages.has(pathname), false, 'Duplicate URL ' + url);
  const simulated = shallow({ url }).lastmod;
  assert.ok(simulated && Number.isFinite(Date.parse(simulated)), 'Shallow clone missing ' + url);
  const html = dist(pathname.slice(1) + 'index.html');
  assert.ok(html.includes('<link rel="canonical" href="' + url + '"'), url);
  assert.doesNotMatch(html, /<meta name="keywords"/);
  assert.doesNotMatch(html, /\/products\/\?category=/i);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find((n) => n['@id'] === url + '#webpage');
  const main = graph.find((n) => n['@id'] === page.mainEntity?.['@id']);
  if (pathname !== '/privacy-policy/') {
    assert.ok(main, 'No main entity for ' + url);
    assert.equal(page.about['@id'], main['@id']);
  }
  pages.set(pathname, { url, html, main, lastmod, simulated });
}
assert.equal(pages.size, 63);
assert.equal(pages.get('/privacy-policy/').simulated.slice(0, 10), '2026-12-09');
for (const route of ['/', '/contact/', '/manufacturer/']) assert.equal(pages.get(route).main['@id'], base + '/#organization');
for (const route of ['/products/', '/cases/', '/insights/']) assert.equal(pages.get(route).main['@id'], base + route + '#itemlist');
assert.equal(pages.get('/bess-calculator/').main['@id'], base + '/bess-calculator/#webapp');
const additions = [...order.map((slug) => '/products/' + slug + '/'), '/products/md-cl125-261/', '/downloads/'];
for (const route of additions) {
  assert.ok(isContentDate(shallow({ url: base + route }).lastmod?.slice(0, 10)), route);
  assert.ok(pages.has(route), 'Missing phase-two route ' + route);
}

for (const { url, html } of pages.values()) {
  // Keep script src attributes, but ignore markup inside client-side templates.
  const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/g, '$1</script>');
  for (const [, link] of markup.matchAll(/<(?:a|link|img|script)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const to = new URL(link.replace(/&(?:amp|#38|#x26);/gi, '&'), url);
    if (to.origin !== base) continue;
    links++;
    const target = pages.get(to.pathname);
    assert.ok(!to.searchParams.has('category'), link);
    if (to.pathname.endsWith('/')) assert.ok(target, url + ' → ' + link);
    else assert.ok(existsSync(new URL('../dist' + to.pathname, import.meta.url)), url + ' → ' + link);
    if (to.hash && target) assert.ok(target.html.includes('id="' + decodeURIComponent(to.hash.slice(1)) + '"'), url + ' → ' + link);
  }
}

const titleOf = (html) => html.match(/<title>([^<]+)<\/title>/)[1].replaceAll('&amp;', '&').replaceAll('&#39;', "'");
function checkDetail(item, fragment, date) {
  const { html, main, lastmod, simulated } = pages.get(new URL(item.url).pathname);
  assert.equal(main['@id'], item.url + '#' + fragment);
  assert.equal(main.mainEntityOfPage['@id'], item.url + '#webpage');
  assert.equal(lastmod.slice(0, 10), date);
  assert.equal(simulated.slice(0, 10), date);
  const title = titleOf(html);
  assert.match(title, / \| MIDUI ENERGY$/);
  assert.ok(title.length >= 52 && title.length <= 66, title);
  return { html, main };
}
for (const post of insights) {
  const { lists, body, data } = parseFrontmatter(read('site-content/blog/' + post.slug + '.md'));
  if (lists.relatedProductSlugs || post.relatedProductSlugs.some(s => s.startsWith('md-'))) {
    assert.deepEqual(lists.relatedProductSlugs?.sort(), [...post.relatedProductSlugs].sort(), post.slug);
    // Preserved specialty links can live in the rendered related-systems section.
    for (const slug of lists.relatedProductSlugs.filter(s => s.startsWith('md-'))) {
      assert.ok(body.includes('/products/' + slug + '/'), post.slug + ' → ' + slug);
    }
    assert.ok(isContentDate(data.updatedDate) && data.updatedDate >= '2026-12-20', post.slug);
  }
  const { html } = checkDetail(post, 'article', post.dateModified);
  for (const slug of post.relatedProductSlugs) assert.ok(html.includes('href="/products/' + slug + '/"'), post.url);
}
for (const item of cases) {
  assert.ok(item.evidenceType && item.resultsHeading && isContentDate(item.updatedDate), item.slug);
  const card = pages.get('/cases/').html.split('id="' + item.slug + '"')[1].split('</article>')[0];
  for (const slug of item.relatedProductSlugs) assert.ok(card.includes('href="/products/' + slug + '/"'), item.url);
}
let variants = 0, faqs = 0, guides = 0, applications = 0;
const sheets = new Map();
for (const p of products) {
  const source = JSON.parse(read('site-content/products/' + p.slug + '.json'));
  if (p.slug.startsWith('md-')) {
    assert.equal(source.updatedDate, '2026-12-20');
    assert.ok(source.model.startsWith('MD-') && source.image.startsWith('/images/products/md-'));
    assert.ok(source.variants.rows.every(row => row.length === source.variants.headers.length && row[0].startsWith('MD-')));
    assert.equal(new Set(source.relatedArticleSlugs).size, source.relatedArticleSlugs.length);
    assert.deepEqual(source.relatedCaseSlugs.slice().sort(), cases.filter(c => c.relatedProductSlugs.includes(p.slug)).map(c => c.slug).sort());
  }
  const { html, main } = checkDetail(p, 'product', source.updatedDate);
  assert.ok(['Product', 'ProductGroup'].includes(main['@type']));
  for (const node of [main, ...(main.hasVariant ?? [])]) {
    assert.equal(node.manufacturer, undefined, p.slug);
    assert.equal(node.hasCertification, undefined, p.slug);
    assert.deepEqual(node.brand, { '@type': 'Brand', name: 'MIDUI ENERGY' });
  }
  variants += main.hasVariant?.length ?? 0;
  assert.equal((html.match(/fetchpriority="high"/g) ?? []).length, 1, p.slug);
  assert.equal(p.quickFacts.length, 4, p.slug);
  assert.equal(new Set(p.relatedProductSlugs).size, 3);
  assert.equal(p.relatedProductSlugs.length, 3);
  assert.ok(p.relatedArticleSlugs.length >= 1 && p.relatedArticleSlugs.length <= 3);
  assert.equal(p.showCalculatorLink, !['supercapacitors','core-cells','marine-subsea'].includes(p.category));
  const body = html.split('<main')[1].split('</main>')[0];
  assert.equal(body.includes('href="/bess-calculator/"'), p.showCalculatorLink);
  for (const slug of p.relatedProductSlugs) {
    assert.notEqual(slug, p.slug);
    assert.ok(body.includes('href="/products/' + slug + '/"'), p.slug + ' → ' + slug);
    if (['supercapacitors', 'marine-subsea'].includes(p.category)) assert.ok(!slug.startsWith('lar-'));
  }
  for (const slug of p.relatedArticleSlugs) {
    assert.ok(body.includes('href="/insights/' + slug + '/"') && insights.find((i) => i.slug === slug)?.relatedProductSlugs.includes(p.slug));
    guides++;
  }
  for (const slug of p.relatedCaseSlugs) {
    assert.ok(body.includes('href="/cases/#' + slug + '"') && cases.find((i) => i.slug === slug)?.relatedProductSlugs.includes(p.slug));
    applications++;
  }
  assert.ok(source.datasheetLabel && /^\/datasheets\/midui-[\w-]+\.pdf$/.test(source.datasheetUrl));
  assert.equal(p.datasheetUrl, base + source.datasheetUrl);
  assert.ok(body.includes('href="' + source.datasheetUrl + '"') && body.includes('href="/downloads/"'), p.slug);
  sheets.set(source.datasheetUrl, (sheets.get(source.datasheetUrl) ?? 0) + 1);
  for (const { question, answer } of p.faqs) {
    assert.ok(full.includes('**Q: ' + question + '**\nA: ' + answer), question);
    faqs++;
  }
}
assert.deepEqual([...sheets.values()].sort(), [1, 3, 4, 6, 8, 8]);
assert.ok(products.find((p) => p.slug === 'md-cl-liquid-ci').quickFacts.some((f) => f.value === '100 kW AC – 125 kW AC'));
const search = JSON.parse(dist('search-index.json'));
assert.equal(search.length, products.length + cases.length + insights.length + additions.length);
for (const route of additions) assert.ok(search.some(item => item.url === route), route);
assert.ok(search.every((item) => item.keywords?.length));
const expected = {
  'md-cl125-261': ['261kwh', '261 kWh', '261.25 kWh', 'MD-CL125-261', 'MD-CL 261 kWh'],
  'supercapacitor-48v-165f': ['165F', '165 F', '48V supercapacitor'],
  'cell-35-5ah-md-uav35-5': ['MD-UAV35.5', 'uav355'],
  'md-ls-p-stack': ['MD-LS15P', 'MD-LS30P'],
  'md-r51-lv-rack': ['MD-R51100'],
  'md-p-wheeled': ['MD-P5000'],
  'md-d12-compact': ['MD-D12-08'],
  'md-ca-air-ci': ['MD-CA75-161'],
};
for (const [slug, queries] of Object.entries(expected)) {
  for (const query of queries) assert.equal(searchItems(search, query)[0]?.url, '/products/' + slug + '/', query);
}
assert.deepEqual(searchItems(search, 'LiFePO₄'), searchItems(search, 'LiFePO4'));
const subseaUrls = products.filter(p => p.category === 'marine-subsea').map(p => new URL(p.url).pathname);
assert.deepEqual(new Set(searchItems(search, 'MD-SUB').filter(r => r.type === 'Product').map(r => r.url)), new Set(subseaUrls));
assert.match(dist('robots.txt'), /^User-agent: Applebot$/m);
for (const file of ['_headers', '_routes.json']) assert.equal(dist(file), read('public/' + file));
export { pages, base, catalog, additions, sheets };
console.log({ publicPages: pages.size, shallowDates: entries.length, newRoutes: additions.length, internalReferences: links,
  products: products.length, groupedVariants: variants,
  newConfigurations: products.filter(p => p.slug.startsWith('md-')).reduce((sum, p) => sum + p.variants.rows.length, 0),
  articles: insights.length, cases: cases.length, faqs, guides, applications,
  productLinks: products.length * 3, pdfGroups: sheets.size, searchItems: search.length,
  searchChecks: Object.values(expected).flat().length + 2, contentUpdatedAt: catalog.contentUpdatedAt });
