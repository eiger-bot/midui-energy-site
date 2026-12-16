// Read-only release check. Run after npm run build. The baseline also simulates a shallow checkout.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parse } from 'parse5';
import { base, catalog, pages, sheets } from './verify-phase-one.mjs';

const file = name => new URL('../' + name, import.meta.url);
const bytes = name => readFileSync(file(name));
const read = name => bytes(name).toString('utf8');
function list(dir) {
  return readdirSync(file(dir), { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? list(dir + '/' + entry.name) : [dir + '/' + entry.name]);
}

const attr = (node, key) => node.attrs?.find(a => a.name === key)?.value;
const has = key => node => attr(node, key) !== undefined;
function all(node, test) {
  const match = typeof test === 'string' ? item => item.tagName === test : test;
  const hits = [];
  function visit(child) {
    if (child.tagName && match(child)) hits.push(child);
    child.childNodes?.forEach(visit);
  }
  visit(node);
  return hits;
}
function one(node, test, context) {
  const found = all(node, test);
  assert.equal(found.length, 1, context + ' · expected one ' + test);
  return found[0];
}
function content(node) {
  return node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(content).join('');
}
const text = node => content(node).replace(/\s+/g, ' ').trim();
const hrefs = node => all(node, 'a').map(a => attr(a, 'href')).filter(Boolean);
const section = (node, id) => one(node, el => attr(el, 'id') === id, id);
const productUrl = slug => '/products/' + slug + '/';
const pdfLinks = node => hrefs(node).filter(url => url.startsWith('/datasheets/'));
const products = catalog.products.map(p => JSON.parse(read('site-content/products/' + p.slug + '.json')));
const files = list('dist');
const paths = new Set(files.map(path => path.slice(4)));
const documents = new Map();
const titles = new Set(), descriptions = new Set();
let jsonLdBlocks = 0, anchorCount = 0, internal = 0, publicInternal = 0, fragments = 0, pdfAnchors = 0;
for (const path of files) {
  const data = bytes(path);
  // Include machine-readable feeds, bundled scripts, PDF metadata and asset files.
  assert.doesNotMatch(data.toString('latin1'), /verdant|[?&]category=/i, path);
  if (!path.endsWith('.html')) continue;
  const route = path.slice(4).replace(/index\.html$/, '');
  const dom = parse(data.toString('utf8'));
  const ids = new Set(all(dom, has('id')).map(node => attr(node, 'id')));
  documents.set(route, { dom, ids });
}
const publicPaths = [...documents.keys()].filter(p => p !== '/404.html' && !p.startsWith('/admin/'));
assert.equal(publicPaths.length, 51);
assert.deepEqual(new Set(publicPaths), new Set(pages.keys()), 'sitemap must match the actual HTML tree');
const mains = new Map(), graphs = new Map();
for (const [path, {dom}] of documents) {
  for (const href of hrefs(dom)) {
    anchorCount++;
    const dest = new URL(href, base + path);
    if (dest.origin !== base) continue;
    internal++;
    if (pages.has(path)) publicInternal++;
    assert.ok(!dest.searchParams.has('category'), href);
    const target = decodeURIComponent(dest.pathname);
    const page = documents.get(target);
    const context = path + ' → ' + href;
    assert.ok(page || paths.has(target), 'Missing file ' + context);
    if (target.endsWith('.pdf')) pdfAnchors++;
    if (dest.hash && page) {
      fragments++;
      assert.ok(page.ids.has(decodeURIComponent(dest.hash.slice(1))), 'Missing fragment ' + context);
    }
  }
  if (!pages.has(path)) continue;
  const main = one(dom, 'main', path);
  mains.set(path, main);
  assert.ok(text(one(dom, 'h1', path)), path);
  const title = text(one(dom, 'title', path));
  const description = attr(one(dom, el => el.tagName === 'meta' && attr(el, 'name') === 'description', path), 'content')?.trim();
  assert.ok(title && !titles.has(title), 'Missing or duplicate title ' + path);
  assert.ok(description && !descriptions.has(description), 'Missing or duplicate description ' + path);
  titles.add(title);
  descriptions.add(description);
  const scripts = all(dom, el => el.tagName === 'script' && attr(el, 'type') === 'application/ld+json');
  assert.ok(scripts.length, 'Missing JSON-LD ' + path);
  jsonLdBlocks += scripts.length;
  const graph = scripts.flatMap(script => {
    const parsed = JSON.parse(content(script));
    return parsed['@graph'] ?? parsed;
  });
  graphs.set(path, graph);
  const header = section(dom, 'site-header');
  const nav = hrefs(header);
  assert.ok(nav.filter(url => url === '/downloads/').length >= 3, path);
  const footer = hrefs(one(dom, 'footer', path));
  assert.ok(footer.includes('/downloads/'), path);
  for (const {slug} of catalog.categories) {
    assert.ok(nav.filter(href => href === productUrl(slug)).length >= 2 && footer.includes(productUrl(slug)), path + ' ' + slug);
  }
}
const hubFacts = [];
for (const {slug} of catalog.categories) {
  const path = productUrl(slug), main = mains.get(path);
  const members = products.filter(p => p.category === slug);
  const graph = graphs.get(path);
  const types = graph.map(node => node['@type']);
  for (const type of ['CollectionPage', 'BreadcrumbList', 'ItemList', 'FAQPage']) assert.ok(types.includes(type), path + ' ' + type);
  const list = graph.find(node => node['@type'] === 'ItemList');
  assert.equal(list.numberOfItems, members.length);
  assert.deepEqual(list.itemListElement.map(item => item.url), members.map(p => base + productUrl(p.slug)));
  const wordCount = text(one(main, has('data-overview'), path)).split(/\s+/).length;
  assert.ok(wordCount >= 40 && wordCount <= 70, path + ' · ' + wordCount + ' words');
  const table = one(main, has('data-engineering-table'), path);
  const rows = all(one(table, 'tbody', path), 'tr');
  assert.ok(rows.length >= 3, path);
  if (slug === 'low-voltage-ess') {
    const rack = rows.find(row => text(row).includes('lite 4900-3U'));
    assert.ok(rack && text(rack).includes('2.4 kW / 4.8 kW'));
    assert.ok(text(table).includes('5.12 kW calculated (100 A)'));
  }
  if (slug === 'core-cells') assert.ok(text(table).includes('≥320 Wh/kg') && text(table).includes('−40°C'));
  const cards = one(main, has('data-product-cards'), path);
  assert.deepEqual(hrefs(cards), members.map(p => productUrl(p.slug)));
  assert.ok(pdfLinks(main).includes(members[0].datasheetUrl), path);
  const faqs = all(main, 'details').length;
  assert.ok(faqs >= 3 && faqs <= 5, path);
  assert.equal(faqs, graph.find(node => node['@type'] === 'FAQPage').mainEntity.length);
  const resources = hrefs(one(main, has('data-engineering-resources'), path));
  for (const prefix of ['/cases/#', '/insights/', '/bess-calculator/']) assert.ok(resources.some(url => url.startsWith(prefix)), path + prefix);
  assert.ok(hrefs(mains.get('/products/')).filter(url => url === path).length >= 2, path);
  hubFacts.push({slug, wordCount, rows: rows.length, cards: members.length, faqs});
}

let recommendations = 0, configuredCrossCategory = 0, calculatorLinks = 0;
for (const p of products) {
  const path = productUrl(p.slug), main = mains.get(path);
  const models = hrefs(one(main, has('data-related-products'), path));
  assert.deepEqual(models, p.relatedProductSlugs.map(productUrl), 'Order or membership mismatch ' + path);
  recommendations += models.length;
  configuredCrossCategory += p.relatedProductSlugs.filter(slug => products.find(item => item.slug === slug).category !== p.category).length;
  assert.ok(hrefs(main).filter(href => href === productUrl(p.category)).length >= 2, 'Breadcrumb / badge ' + path);
  const resources = hrefs(one(main, has('data-engineering-resources'), path));
  const expected = [
    ...p.relatedArticleSlugs.map(slug => '/insights/' + slug + '/'),
    ...p.relatedCaseSlugs.map(slug => '/cases/#' + slug),
    ...(p.showCalculatorLink ? ['/bess-calculator/'] : []),
  ];
  assert.deepEqual(resources, expected, path);
  if (p.showCalculatorLink) calculatorLinks++;
  const download = one(main, el => el.tagName === 'a' && attr(el, 'href') === p.datasheetUrl, path);
  assert.ok(has('download')(download) && text(download).includes('Download Datasheet (PDF)'), path);
  for (const slug of p.relatedArticleSlugs) {
    const article = mains.get('/insights/' + slug + '/');
    const back = hrefs(one(article, has('data-related-systems'), slug));
    for (const url of [path, productUrl(p.category), p.datasheetUrl]) assert.ok(back.includes(url), slug + ' → ' + url);
  }
  for (const slug of p.relatedCaseSlugs) {
    const back = hrefs(section(mains.get('/cases/'), slug));
    assert.ok(back.includes(path) && back.includes(productUrl(p.category)), slug);
  }
}
const library = mains.get('/downloads/');
const pdfUrls = [...sheets.keys()];
assert.deepEqual(pdfLinks(library), pdfUrls);
assert.equal(all(library, has('data-datasheet')).length, 6);
assert.equal(all(one(section(library, 'interfaces'), 'tbody', 'interface matrix'), 'tr').length, products.length);
assert.ok(hrefs(mains.get('/manufacturer/')).includes('/downloads/'));
for (const {slug} of products) assert.ok(hrefs(library).includes(productUrl(slug)), slug);
let pdfBytes = 0, htmlSheets = 0;
for (const dir of ['public', 'dist']) {
  assert.deepEqual(list(dir + '/datasheets').map(f => f.slice(dir.length)).filter(f => f.endsWith('.pdf')).sort(), [...pdfUrls].sort());
}
for (const url of pdfUrls) {
  const pdf = bytes('public' + url);
  assert.ok(pdf.length > 10000 && pdf.subarray(0, 5).toString() === '%PDF-' && pdf.subarray(-64).includes('%%EOF'), url);
  assert.ok(bytes('dist' + url).equals(pdf), 'Published PDF differs ' + url);
  pdfBytes += pdf.length;
  // Source sheets are ignored by Git, so a fresh checkout can still verify the public PDFs.
  const source = '.datasheet-build/' + url.split('/').at(-1).replace(/\.pdf$/, '.html');
  if (!existsSync(file(source))) continue;
  const html = read(source);
  assert.match(html, /@page\s*\{\s*size:\s*A4;\s*margin:\s*10mm 12mm;/);
  assert.doesNotMatch(html, /verdant|<img\b[^>]*src="(?!data:)/i);
  assert.equal(html.match(/src="data:image\/svg\+xml;base64,/g)?.length, sheets.get(url));
  assert.equal(html.match(/src="data:image\/png;base64,/g)?.length, sheets.get(url));
  htmlSheets++;
}
assert.ok(htmlSheets === 0 || htmlSheets === 6);
const cies = mains.get('/products/cies-241k/');
const series = pages.get('/products/cies-128k-241k/').main;
assert.equal(series.hasVariant.find(v => v.mpn === 'CIES-241K')['@id'], pages.get('/products/cies-241k/').main['@id']);
for (const value of ['241 kWh', '768 Vdc', '624–852 Vdc', '122.88 kW', '99.84 kW', '314 Ah', '8,000', 'IP54', 'CAN', '2,140 kg', '3.856 MWh', 'Level 3 Parallel Box']) {
  assert.ok(text(cies).includes(value), value);
}
const ciesLinks = hrefs(cies);
for (const url of ['/products/cies-128k-241k/', '/bess-calculator/', '/insights/ci-bess-peak-shaving-sizing-roi-guide/']) assert.ok(ciesLinks.includes(url), url);
const request = new URL(ciesLinks.find(url => url.startsWith('/contact/?')), base);
assert.equal(request.searchParams.get('product'), 'CIES-241K');
assert.match(request.searchParams.get('summary'), /PCS/);
for (const slug of ['high-voltage-ci-ess', 'cies-128k-241k']) assert.ok(hrefs(mains.get(productUrl(slug))).includes('/products/cies-241k/'));
const benchmarks = section(mains.get('/bess-calculator/'), 'benchmarks');
const examples = all(one(benchmarks, 'tbody', 'benchmarks'), 'tr').map(text);
assert.equal(examples.length, 6);
assert.equal(examples.filter(row => row.startsWith('Home')).length, 3);
assert.equal(examples.filter(row => row.startsWith('C&I')).length, 3);
assert.ok(examples[0].includes('lite 4900-3U'));
for (const term of ['92%', '85%', 'one-way', 'PCS']) assert.ok(text(benchmarks).includes(term), term);

console.table(hubFacts);
console.log({
  html: documents.size, publicHtml: publicPaths.length, validLastmod: pages.size, jsonLdBlocks,
  singleH1: mains.size, uniqueTitles: titles.size, uniqueDescriptions: descriptions.size,
  allAnchors: anchorCount, internalAnchors: internal, publicInternalAnchors: publicInternal, fragments, pdfAnchors,
  brokenLinks: 0, categoryQueryLinks: 0, legacyBrandHits: 0, scannedFiles: files.length,
  productResourcePages: products.length, productPdfPages: products.length, recommendations,
  configuredCrossCategory, recommendationMismatches: 0, calculatorLinks,
  benchmarkRows: examples.length, sourceHtmlSheets: htmlSheets, publicPdfs: pdfUrls.length, distPdfs: pdfUrls.length, pdfBytes,
});
