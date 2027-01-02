// Run after npm run build. Only local source files and dist/ are read.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parseFragment } from 'parse5';
import { createSitemapSerializer } from '../astro.config.mjs';
import { searchItems } from '../src/lib/search.mjs';
import { isContentDate, parseFrontmatter } from '../src/lib/content-source.mjs';

const read = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const dist = (name) => read('dist/' + name);
const catalog = JSON.parse(dist('catalog.json'));
const home = JSON.parse(read('site-content/home.json'));
const factories = JSON.parse(read('site-content/joint-factories.json'));
const factoriesPath = '/joint-factories/';
const { products, cases, insights, categories, comparisonMatrix } = catalog;
const base = new URL(catalog.organization.website).origin;
const order = ['low-voltage-ess', 'lto-batteries', 'supercapacitors', 'marine-subsea', 'high-voltage-ci-ess', 'core-cells', '12v-24v-lifepo4', 'portable-power'];
assert.deepEqual([products.length, cases.length, insights.length], [43, 6, 16]);
assert.deepEqual(categories.map((c) => c.slug), order);
assert.deepEqual(home.featuredSection.cards.map((c) => c.link), order.map((slug) => '/products/' + slug + '/'));
assert.deepEqual(categories.map(c => c.url), order.map(slug => base + '/products/' + slug + '/'));
assert.deepEqual(comparisonMatrix.map((r) => r.categorySlug), order);
assert.deepEqual(products.map((p) => p.category), order.flatMap((slug) => products.filter((p) => p.category === slug).map((p) => p.category)));
assert.deepEqual(order.map(slug => products.filter(p => p.category === slug).length), [8, 5, 9, 8, 4, 3, 4, 2]);
assert.equal(home.heroSlides.length, 4);
assert.equal(home.heroSlides[0].ctaLink, '/products/');
assert.equal(home.heroSlides[0].secondaryCtaLink, factoriesPath);
assert.ok(home.heroSlides.some(slide => slide.ctaLink === '/products/lto-batteries/' && slide.secondaryCtaLink === '/products/supercapacitors/'));
for (const [category, firstOrder, count] of [['lto-batteries', 31, 5], ['supercapacitors', 40, 9]]) {
  const members = products.filter(p => p.category === category);
  assert.deepEqual(members.map(p => JSON.parse(read('site-content/products/' + p.slug + '.json')).order),
    Array.from({length: count}, (_, i) => firstOrder + i));
  const isLto = category === 'lto-batteries';
  assert.ok(members.every(p => p.slug.startsWith(isLto ? 'lto-' : 'supercapacitor-')
    && isContentDate(p.updatedDate) && (isLto ? p.updatedDate === '2027-01-01' : p.updatedDate >= '2027-01-01')));
}
assert.equal(products.filter(p => p.slug.startsWith('md-')).length, 18);
assert.equal(products.filter(p => p.slug.startsWith('md-')).reduce((sum, p) => sum + p.variants.rows.length, 0), 55);
assert.deepEqual(catalog.organization.sameAs, []);
assert.ok(isContentDate(catalog.contentUpdatedAt) && catalog.schemaVersion);
assert.ok(isContentDate(factories.updatedDate) && catalog.contentUpdatedAt >= factories.updatedDate);
const full = dist('llms-full.txt');
const brief = dist('llms.txt');
assert.ok(brief.includes('[Joint Factories & China Production Network](' + base + factoriesPath + ')'));
const network = full.split('## Supply Chain & Joint Manufacturing\n')[1]?.split('\n## ')[0];
assert.ok(network, 'Missing manufacturing section');
assert.doesNotMatch(network, /\b4\s*GWh\b/i);
const overview = network.split('### [Joint Factories & China Production Network](' + base + factoriesPath + ')')[1]?.split('\n#### ')[0];
assert.ok(overview?.includes(factories.networkIntro), 'Missing factory network overview');
for (const {value, label} of factories.metrics) {
  assert.ok(overview.includes('- **' + label + '**: ' + value), 'Missing factory metric: ' + label);
}
for (const factory of factories.bases) {
  for (const value of [factory.name, factory.location, factory.capacity, factory.introduction]) {
    assert.ok(network.includes(value), 'Manufacturing summary for ' + factory.id);
  }
  for (const {title, href, models} of factory.products) {
    assert.ok(network.includes('[' + title + '](' + base + href + ')') && network.includes(models), factory.id + ' ' + href);
  }
}
for (const index of [brief, full]) {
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
assert.equal(pages.size, 78);
assert.equal(pages.get('/privacy-policy/').simulated.slice(0, 10), '2026-12-09');
for (const route of ['/', '/contact/', '/manufacturer/', factoriesPath]) assert.equal(pages.get(route).main['@id'], base + '/#organization');
for (const route of ['/products/', '/cases/', '/insights/']) assert.equal(pages.get(route).main['@id'], base + route + '#itemlist');
assert.equal(pages.get('/bess-calculator/').main['@id'], base + '/bess-calculator/#webapp');
const additions = [...order.map((slug) => '/products/' + slug + '/'), '/products/md-cl125-261/', '/downloads/', factoriesPath];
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

const textOf = node => node.nodeName === '#text' ? node.value : node.childNodes.map(textOf).join('');
const titleOf = html => textOf(parseFragment(html.match(/<title>[^<]+<\/title>/)[0])).trim();
function headingOf(html) {
  const headings = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/g)];
  assert.equal(headings.length, 1, titleOf(html));
  return textOf(parseFragment(headings[0][0])).trim();
}
assert.equal(headingOf(pages.get('/').html), home.heroSlides[0].title);
for (const { url, html } of pages.values()) {
  const title = titleOf(html);
  const tag = html.match(/<meta name="description"[^>]*>/)?.[0];
  assert.ok(tag, 'Missing description ' + url);
  const description = parseFragment(tag).childNodes[0].attrs.find(a => a.name === 'content')?.value.trim();
  assert.ok(title.length >= 52 && title.length <= 66, url + ' title length ' + title.length);
  assert.ok(description && description.length >= 145 && description.length <= 160, url + ' description length ' + description?.length);
}
const factoryPage = pages.get(factoriesPath);
const factoryTitle = titleOf(factoryPage.html);
assert.match(factoryTitle, / \| MIDUI ENERGY$/);
const siteUpdated = JSON.parse(read('site-content/site.json')).geo.lastUpdated;
assert.equal(factoryPage.simulated.slice(0, 10), [factories.updatedDate, siteUpdated].sort().at(-1));
assert.ok(factoryPage.lastmod.slice(0, 10) >= factories.updatedDate);
function checkDetail(item, fragment, date) {
  const { html, main, lastmod, simulated } = pages.get(new URL(item.url).pathname);
  assert.equal(main['@id'], item.url + '#' + fragment);
  assert.equal(main.mainEntityOfPage['@id'], item.url + '#webpage');
  assert.equal(lastmod.slice(0, 10), date);
  assert.equal(simulated.slice(0, 10), date);
  const title = titleOf(html);
  assert.match(title, / \| MIDUI ENERGY$/);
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
const productSlugs = new Set(products.map(p => p.slug));
const descriptiveHeadings = new Set();
const modelCodes = value => value.match(/\bMD-[A-Z0-9]+(?:[.-][A-Z0-9]+)*/g) ?? [];
for (const p of products) {
  const source = JSON.parse(read('site-content/products/' + p.slug + '.json'));
  if (p.slug.startsWith('md-')) {
    assert.ok(isContentDate(source.updatedDate) && source.updatedDate >= '2026-12-20', p.slug);
    assert.ok(source.model.startsWith('MD-') && source.image.startsWith('/images/products/md-'));
    assert.ok(source.variants.rows.every(row => row.length === source.variants.headers.length && row[0].startsWith('MD-')));
    assert.equal(new Set(source.relatedArticleSlugs).size, source.relatedArticleSlugs.length);
    assert.deepEqual(source.relatedCaseSlugs.slice().sort(), cases.filter(c => c.relatedProductSlugs.includes(p.slug)).map(c => c.slug).sort());
  }
  const { html, main } = checkDetail(p, 'product', source.updatedDate);
  assert.equal(p.updatedDate, source.updatedDate, p.slug);
  const heading = headingOf(html);
  assert.equal(heading, source.h1 || source.model, p.slug);
  assert.equal(p.model, source.model, p.slug);
  assert.ok(brief.includes('[' + heading + '](' + p.url + ')') && full.includes('### ' + heading + '\n'), p.slug + ' GEO heading');
  if (/^(md|cell|subsea)-/.test(p.slug)) {
    const models = modelCodes(source.model);
    assert.ok(source.h1 && models.length, 'Missing descriptive heading or model for ' + p.slug);
    assert.deepEqual(modelCodes(heading), models, p.slug + ' H1 model mismatch');
    const categoryWord = p.category === 'core-cells' ? /\bcell\b/i
      : p.category === 'portable-power' ? /\bpower stations?\b/i
      : /\b(?:batter(?:y|ies)|PV-BESS cabinets?)\b/i;
    assert.match(heading, categoryWord, p.slug + ' H1 category missing');
    if (p.category === 'marine-subsea') assert.match(heading, /\b(?:subsea|AUVs?|ROVs?|UUVs?)\b/i, p.slug);
    const description = heading.split(' – ')[0];
    assert.ok(!descriptiveHeadings.has(description), 'Duplicate product heading: ' + description);
    descriptiveHeadings.add(description);
  }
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
  assert.equal(p.showCalculatorLink, !['lto-batteries','supercapacitors','core-cells','marine-subsea'].includes(p.category));
  const body = html.split('<main')[1].split('</main>')[0];
  assert.equal(body.includes('href="/bess-calculator/"'), p.showCalculatorLink);
  for (const slug of p.relatedProductSlugs) {
    assert.notEqual(slug, p.slug);
    assert.ok(body.includes('href="/products/' + slug + '/"'), p.slug + ' → ' + slug);
    assert.ok(productSlugs.has(slug), p.slug + ' → unknown product ' + slug);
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
assert.deepEqual([...sheets.values()].sort(), [3, 4, 5, 6, 8, 8, 9]);
assert.equal(sheets.get('/datasheets/midui-md-lto-ultra-low-temp-battery-datasheet.pdf'), 5);
assert.equal(sheets.get('/datasheets/midui-md-sc-supercapacitor-series-datasheet.pdf'), 9);
const rating = (slug, label) => products.find(p => p.slug === slug).parameters.find(p => label.test(p.label)).value;
assert.ok(rating('lto-cell-23v-24ah', /^Nominal Voltage & Energy/).includes((2.3 * 24).toFixed(1) + ' Wh'));
for (const [slug, voltage, capacitance] of [['supercapacitor-89v-51f', 89.6, 51.56], ['supercapacitor-170v-12-5f', 170, 12.5]]) {
  const wh = (capacitance * voltage ** 2 / 7200).toFixed(2);
  assert.ok(rating(slug, /Stored Energy/).startsWith(wh + ' Wh'), slug + ' stored energy');
}
assert.ok(products.find((p) => p.slug === 'md-cl-liquid-ci').quickFacts.some((f) => f.value === '100 kW AC – 125 kW AC'));
const search = JSON.parse(dist('search-index.json'));
assert.equal(search.length, products.length + cases.length + insights.length + additions.length);
for (const route of additions) assert.ok(search.some(item => item.url === route), route);
assert.ok(search.every((item) => item.keywords?.length));
const factoryQueries = ['joint factories', 'Tianjin', 'Guangdong', 'Shandong', 'Anhui', 'Henan', '23.12 GWh', 'manufacturing base'];
for (const query of factoryQueries) assert.equal(searchItems(search, query)[0]?.url, factoriesPath, query);
const factoryEntry = search.find(item => item.url === factoriesPath);
assert.doesNotMatch(JSON.stringify(factoryEntry), /\b4\s*GWh\b/i);
const factoryKeywords = factoryEntry.keywords;
for (const term of ['5 joint production bases', ...factories.mapNodes.map(node => node.mapLabel),
  ...factories.metrics.flatMap(({value, label}) => [value, label])]) {
  assert.ok(factoryKeywords.includes(term), 'Missing factory keyword: ' + term);
}
const expected = {
  'lto-cell-24v-20ah': ['MD-LTO24-20'],
  'lto-cell-24v-40ah': ['MD-LTO24-40', '−50°C LTO'],
  'lto-cell-23v-24ah': ['MD-LTO23-24'],
  'lto-pack-48v-telecom-rack': ['MD-LTO48-80'],
  'lto-bess-cold-cabinet': ['MD-LTOC-100E'],
  'supercapacitor-dry-electrodes': ['MD-SCE-AB125'],
  'supercapacitor-3v-cells': ['3400F supercapacitor', 'MD-SC3R0-1650'],
  'supercapacitor-12v-1360f-starter': ['MD-SCS12-1360'],
  'supercapacitor-24v-340f-starter': ['MD-SCS24-340'],
  'supercapacitor-16v-500f': ['MD-SC16500'],
  'supercapacitor-89v-51f': ['MD-SC9052'],
  'supercapacitor-160v-5-8f': ['MD-SC160-5R8'],
  'supercapacitor-170v-12-5f': ['MD-SC170-12R5'],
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
  products: products.length, descriptiveHeadings: descriptiveHeadings.size, groupedVariants: variants,
  newConfigurations: products.filter(p => p.slug.startsWith('md-')).reduce((sum, p) => sum + p.variants.rows.length, 0),
  articles: insights.length, cases: cases.length, faqs, guides, applications,
  productLinks: products.length * 3, pdfGroups: sheets.size, searchItems: search.length,
  searchChecks: Object.values(expected).flat().length + factoryQueries.length + 2, contentUpdatedAt: catalog.contentUpdatedAt });
