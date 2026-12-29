// Read-only release check. Run after npm run build. The baseline also simulates a shallow checkout.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
const officialSubsea = '/datasheets/midui-md-sub-marine-subsea-battery-datasheet.pdf';
const subseaModels = [
  'MD-SUB1493', 'MD-SUB5740', 'MD-SUB324-345D', 'MD-SUB324-58',
  'MD-SUB533-295S', 'MD-SUB533-346D', 'MD-SUB295', 'MD-SUB533-25C',
];
const products = catalog.products.map(p => JSON.parse(read('site-content/products/' + p.slug + '.json')));
const files = list('dist');
const paths = new Set(files.map(path => path.slice(4)));
// Inspect the markup and decoded text, including the machine-readable feeds.
const prohibited = [
  /verdant/i,
  /\b(?:lite|lar|cies|pps)\b|\bAIR[\s-]*\d|IP66|IEC\s*62040|Level\s*3\s*Parallel\s*Box|63\s*(?:units?\s+)?(?:in\s+)?parallel/i,
  /\b(?:102|205)\s*Ah\b|\b(?:1,?002\.24|241|62\.64|32\.1|15\.66|5\.22)\s*kWh\b|3\.856\s*MWh|16\s+(?:stacks|cabinets)\s+in\s+parallel/i,
  /(?:short[- ]circuit.{0,60}\b(?:350|540|1,?000|2,?000)\s*A\b|\b(?:350|540|1,?000|2,?000)\s*A\b.{0,60}short[- ]circuit)/i,
  ...(process.env.EXTRA_PROHIBITED_REGEX ? [new RegExp(process.env.EXTRA_PROHIBITED_REGEX, 'i')] : []),
];
function checkPublicText(value, path) {
  const normal = value.normalize('NFKC').replace(/[\u2010\u2011\u2012\u2013\u2014]/g, '-')
    .replaceAll('midui-hv-and-cies-ci-bess-datasheet.pdf', '');
  for (const pattern of prohibited) {
    const hit = pattern.exec(normal);
    assert.ok(!hit, path + ' · prohibited content ' + hit?.[0] + ' at ' + hit?.index);
  }
}
const headers = bytes('public/_headers');
assert.ok(bytes('dist/_headers').equals(headers), 'Published _headers differs from source');
const headerRules = headers.toString('utf8').trim().split(/\r?\n\s*\r?\n/);
const mirrorHosts = [
  'midui-energy-site.pages.dev',
  ':version.midui-energy-site.pages.dev',
  ':project.pages.dev',
  ':version.:project.pages.dev',
];
for (const host of mirrorHosts) {
  const route = 'https://' + host + '/*';
  assert.ok(headerRules.some(block => {
    const [pattern, ...fields] = block.split(/\r?\n/);
    return pattern === route && fields.some(field => /^\s+X-Robots-Tag:\s*noindex, nofollow, noarchive\s*$/i.test(field));
  }), 'Missing mirror indexing rule for ' + route);
}

const redirects = read('public/_redirects');
assert.equal(read('dist/_redirects'), redirects);
const moved = redirects.trim().split(/\r?\n/).map(line => line.trim().split(/\s+/)).filter(([, to]) => to.startsWith('/products/md-'));
assert.equal(moved.length, 32);
assert.equal(new Set(moved.map(([from]) => from)).size, 32);
for (const [from, to, status] of moved) {
  assert.equal(status, '301');
  assert.ok(pages.has(to) && !pages.has(from), from + ' → ' + to);
  const counterpart = from.endsWith('/') ? from.slice(0, -1) : from + '/';
  assert.ok(moved.some(([other, dest]) => other === counterpart && to === dest));
}
const documents = new Map();
const titles = new Set(), descriptions = new Set();
let jsonLdBlocks = 0, anchorCount = 0, internal = 0, publicInternal = 0, fragments = 0, pdfAnchors = 0;
for (const path of files) {
  const data = bytes(path);
  // Include machine-readable feeds, bundled scripts, PDF metadata and asset files.
  assert.doesNotMatch(data.toString('latin1'), /verdant|[?&]category=/i, path);
  if (/\.(?:html|txt|json|js|xml)$/i.test(path)) checkPublicText(data.toString('utf8'), path);
  if (!path.endsWith('.html')) continue;
  const route = path.slice(4).replace(/index\.html$/, '');
  const dom = parse(data.toString('utf8'));
  checkPublicText(text(dom), path + ' decoded');
  const ids = new Set(all(dom, has('id')).map(node => attr(node, 'id')));
  documents.set(route, { dom, ids });
}
const publicPaths = [...documents.keys()].filter(p => p !== '/404.html' && !p.startsWith('/admin/'));
let feedReferences = 0, imageReferences = 0;
function checkDestination(link, source) {
  const dest = new URL(link, base);
  if (dest.origin !== base) return;
  const path = decodeURIComponent(dest.pathname);
  const page = documents.get(path);
  assert.ok(page || paths.has(path), source + ' → ' + link);
  if (dest.hash && page) assert.ok(page.ids.has(decodeURIComponent(dest.hash.slice(1))), source + ' → ' + link);
}
for (const feed of ['llms.txt', 'llms-full.txt']) {
  for (const [, link] of read('dist/' + feed).matchAll(/\]\(([^)\s]+)\)/g)) {
    checkDestination(link, feed);
    feedReferences++;
  }
}
for (const item of JSON.parse(read('dist/search-index.json'))) {
  checkDestination(item.url, 'search-index.json');
  feedReferences++;
}
for (const [path, { dom }] of documents) {
  for (const node of all(dom, has('srcset'))) {
    for (const candidate of attr(node, 'srcset').split(',')) {
      checkDestination(candidate.trim().split(/\s+/)[0], path);
      imageReferences++;
    }
  }
}
assert.equal(publicPaths.length, 63);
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
  const [minWords, maxWords] = slug === 'marine-subsea' ? [45, 65] : [40, 70];
  assert.ok(wordCount >= minWords && wordCount <= maxWords, path + ' · ' + wordCount + ' words');
  const table = one(main, has('data-engineering-table'), path);
  const rows = all(one(table, 'tbody', path), 'tr');
  assert.ok(rows.length >= 3, path);
  if (members.every(p => p.slug.startsWith('md-'))) {
    const variants = members.flatMap(p => p.variants.rows);
    assert.deepEqual(rows.map(row => text(one(row, 'th', path))), variants.map(row => row[0]), path);
  }
  if (slug === 'low-voltage-ess') {
    const rack = rows.find(row => text(row).includes('MD-R48100'));
    assert.ok(rack && text(rack).includes('4.8 kW DC'));
    assert.ok(text(table).includes('6.40 kW (125 A breaker)'));
  }
  if (slug === 'core-cells') assert.ok(text(table).includes('≥320 Wh/kg') && text(table).includes('−40°C'));
  if (slug === 'marine-subsea') {
    assert.deepEqual(rows.map(row => text(one(row, 'th', path))), subseaModels);
    assert.deepEqual(hrefs(table), members.map(p => productUrl(p.slug)));
    for (const id of ['compare', 'architecture', 'lineup', 'integration', 'platforms-rfq']) section(main, id);
    assert.equal(all(main, has('data-subsea-filter')).length, 4);
    assert.ok(hrefs(main).includes('/contact/?product=MD-SUB%20Series%20Subsea%20Battery%20Systems'));
  }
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
// Read compressed streams, embedded character maps and link annotations.
const bundled = join(homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe');
const python = existsSync(bundled) ? bundled : process.platform === 'win32' ? 'python' : 'python3';
const extraction = spawnSync(python, ['-B', fileURLToPath(file('scripts/read-datasheets.py')),
  ...pdfUrls.map(url => fileURLToPath(file('dist' + url)))], { encoding: 'utf8', windowsHide: true });
assert.equal(extraction.status, 0, 'PDF audit needs Python with pypdf. ' + (extraction.error ?? extraction.stderr));
const pdfDocs = JSON.parse(extraction.stdout);
let pdfBytes = 0, htmlSheets = 0, pdfPages = 0;
for (const dir of ['public', 'dist']) {
  assert.deepEqual(list(dir + '/datasheets').map(f => f.slice(dir.length)).filter(f => f.endsWith('.pdf')).sort(), [...pdfUrls].sort());
}
for (const url of pdfUrls) {
  const doc = pdfDocs[pdfUrls.indexOf(url)];
  const members = products.filter(p => p.datasheetUrl === url);
  const official = url === officialSubsea;
  assert.equal(doc.pages.length, official ? 2 : sheets.get(url), url);
  checkPublicText(doc.metadata, url);
  for (const [i, page] of doc.pages.entries()) {
    const member = members[i];
    assert.ok(page.images >= 2 && page.text.length > 500, url + ' page ' + (i + 1));
    const normalized = page.text.replace(/\s+/g, ' ');
    checkPublicText(normalized + ' ' + page.links.join(' '), url + ' page ' + (i + 1));
    if (!official) {
      assert.ok(page.links.includes(base + productUrl(member.slug)), member.slug);
      const compact = normalized.replace(/\s+/g, '');
      const values = [...member.parameters.map(p => p.value), ...(member.variants?.rows.flat() ?? [])];
      for (const value of values) assert.ok(compact.includes(value.replace(/\s+/g, '')), member.slug + ' → ' + value);
    }
    pdfPages++;
  }
  const pdf = bytes('public' + url);
  assert.ok(pdf.length > 10000 && pdf.subarray(0, 5).toString() === '%PDF-' && pdf.subarray(-64).includes('%%EOF'), url);
  assert.ok(bytes('dist' + url).equals(pdf), 'Published PDF differs ' + url);
  pdfBytes += pdf.length;
  if (official) {
    assert.equal(pdf.length, 562619, url);
    const combined = doc.pages.map(page => page.text).join(' ').replace(/\s+/g, ' ');
    for (const value of ['DS-MD-SUB-SERIES-EN', 'Rev 4.0 · 2026-12', '74.27 kWh', '217 Wh/kg', '520 V DC']) {
      assert.ok(combined.includes(value), url + ' → ' + value);
    }
    const matrixStart = doc.pages[0].text.split('Complete 8-Model Technical Specification Matrix')[1];
    assert.ok(matrixStart, url + ' · missing technical specification matrix');
    const matrixText = matrixStart.split('*Note on Mass & Geometry')[0];
    const matrixRows = matrixText.split(/\b(MD-SUB[\dA-Z-]+)\b/).slice(1);
    assert.deepEqual(matrixRows.filter((_, i) => i % 2 === 0), subseaModels);
    assert.equal(members.length, subseaModels.length);
    for (const [i, member] of members.entries()) {
      const parameters = new Map(member.parameters.map(({ label, value }) => [label, value]));
      assert.equal(parameters.get('Model'), subseaModels[i]);
      assert.ok(combined.includes(subseaModels[i]), url + ' → ' + subseaModels[i]);
      const values = [
        parameters.get('Nominal Voltage'), parameters.get('Rated Energy'), parameters.get('Cell Configuration'),
        parameters.get('Dimensions').replace(/ mm$/, ''), parameters.get('Communication Interface').replace(/ Smart BMS$/, ''),
        parameters.get('Mass & Specific Energy').replace(/ Wh\/kg.*\)/, ')'),
      ];
      const compact = matrixRows[i * 2 + 1].replace(/\s+/g, '');
      for (const value of values) assert.ok(compact.includes(value.replace(/\s+/g, '')), member.slug + ' → ' + value);
    }
  }
  // Source sheets are ignored by Git, so a fresh checkout can still verify the public PDFs.
  const source = '.datasheet-build/' + url.split('/').at(-1).replace(/\.pdf$/, '.html');
  if (!existsSync(file(source))) continue;
  const html = read(source);
  assert.match(html, /@page\s*\{\s*size:\s*A4;\s*margin:\s*10mm 12mm;/);
  assert.doesNotMatch(html, /verdant|<img\b[^>]*src="(?!data:)/i);
  // An existing offline preview of the old three-model sheet can be retained locally.
  const htmlModels = official ? 3 : sheets.get(url);
  assert.equal(html.match(/src="data:image\/svg\+xml;base64,/g)?.length, htmlModels);
  assert.equal(html.match(/src="data:image\/png;base64,/g)?.length, htmlModels);
  htmlSheets++;
}
assert.ok([0, 5, 6].includes(htmlSheets));
const flagship = mains.get('/products/md-cl125-261/');
const series = pages.get('/products/md-cl-liquid-ci/').main;
assert.equal(series.hasVariant.find(v => v.mpn === 'MD-CL125-261')['@id'], pages.get('/products/md-cl125-261/').main['@id']);
assert.equal(pages.get('/products/md-cl125-261/').main.isVariantOf['@id'], series['@id']);
for (const value of ['261.25 kWh', '832 Vdc', '728–936 Vdc', '157 A', '130.62 kW', '114.30 kW', '314 Ah', '8,000', 'IP54', 'MODBUS TCP', '2,800 kg', '250 kW', '125 kW AC', '10 MPPT', '1,045 kWh', '500 kW AC']) {
  assert.ok(text(flagship).includes(value), value);
}
const flagshipLinks = hrefs(flagship);
for (const url of ['/products/md-cl-liquid-ci/', '/bess-calculator/', '/insights/ci-bess-peak-shaving-sizing-roi-guide/']) assert.ok(flagshipLinks.includes(url), url);
const request = new URL(flagshipLinks.find(url => url.startsWith('/contact/?')), base);
assert.equal(request.searchParams.get('product'), 'MD-CL125-261');
assert.match(request.searchParams.get('summary'), /PCS/);
for (const slug of ['high-voltage-ci-ess', 'md-cl-liquid-ci']) assert.ok(hrefs(mains.get(productUrl(slug))).includes('/products/md-cl125-261/'));
const benchmarks = section(mains.get('/bess-calculator/'), 'benchmarks');
const examples = all(one(benchmarks, 'tbody', 'benchmarks'), 'tr').map(text);
assert.equal(examples.length, 6);
assert.equal(examples.filter(row => row.startsWith('Home')).length, 3);
assert.equal(examples.filter(row => row.startsWith('C&I')).length, 3);
assert.ok(examples[0].includes('MD-R48100'));
for (const term of ['92%', '85%', 'one-way', 'PCS']) assert.ok(text(benchmarks).includes(term), term);

console.table(hubFacts);
console.log({
  html: documents.size, publicHtml: publicPaths.length, validLastmod: pages.size, jsonLdBlocks,
  singleH1: mains.size, uniqueTitles: titles.size, uniqueDescriptions: descriptions.size,
  allAnchors: anchorCount, internalAnchors: internal, publicInternalAnchors: publicInternal, fragments, pdfAnchors,
  pdfPages, feedReferences, imageReferences, movedRoutes: moved.length / 2, prohibitedContentHits: 0, brokenLinks: 0, categoryQueryLinks: 0, legacyBrandHits: 0, scannedFiles: files.length,
  productResourcePages: products.length, productPdfPages: products.length, recommendations,
  configuredCrossCategory, recommendationMismatches: 0, calculatorLinks,
  benchmarkRows: examples.length, sourceHtmlSheets: htmlSheets, publicPdfs: pdfUrls.length, distPdfs: pdfUrls.length, pdfBytes,
});
