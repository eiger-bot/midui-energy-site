// Read-only release check. Run after npm run build. The baseline also simulates a shallow checkout.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';
import sharp from 'sharp';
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
const imageMeta = JSON.parse(read('src/data/image-meta.json'));
let responsiveChecks = 0;
async function checkWebp(image, widths) {
  const { variants } = imageMeta[image] ?? {};
  assert.ok(variants?.length, 'Missing image metadata ' + image);
  for (const width of widths) {
    const variant = variants.find(v => v.width === width);
    assert.ok(variant, image + ' missing ' + width + 'w');
    const data = bytes('dist' + variant.src);
    assert.ok(bytes('public' + variant.src).equals(data), variant.src);
    const metadata = await sharp(data).metadata();
    assert.equal(metadata.format, 'webp');
    assert.equal(metadata.width, width, variant.src);
    responsiveChecks++;
  }
}
for (const p of products.filter(p => ['lto-batteries', 'supercapacitors'].includes(p.category))) {
  await checkWebp(p.image, [480, 800, 1200]);
}
const factoryImages = list('public/images/factory').filter(path => /\.jpe?g$/i.test(path));
assert.ok(factoryImages.length >= 17, 'Incomplete production photo archive');
for (const path of factoryImages) {
  const src = path.slice('public'.length);
  const width = Math.min(imageMeta[src]?.width, 1600);
  await checkWebp(src, [...[480, 800, 1200].filter(w => w < width), width]);
}
const files = list('dist');
const paths = new Set(files.map(path => path.slice(4)));
// Keep restricted identifiers out of source, public assets and diagnostic messages.
const factoryIdentifiers = [
  /\u67a3\u5e84|\u4e1c\u839e/,
  /\x5a\x61\x6f\x7a\x68\x75\x61\x6e\x67|\x44\x6f\x6e\x67\x67\x75\x61\x6e/i,
  /\u666e\u5170|\u666e\u84dd|\u8d5b\u7f8e|\u5357\u5f00/i,
  /\u9648\u6c38\u80dc|\u89e3\u654f\u96e8|\u5317\u95f8\u53e3|\u54b8\u6c34\u6cbd/i,
  /\x50\x75\x6c\x61\x6e|\x70\x6c\x61\x6e[\s-]*\x6e\x61\x6e\x6f|\x53\x61\x69\x6d\x65\x69/i,
  /\x50\x4c\x4d\x43|\x50\x4c\x55\x43|\x50\x4c\x2d(?:AAD|AES|PMS|ABD)/i,
  /\x36\x30\x31\x30\x30\x43\x57\x4c\x41|\x36\x30\x31\x36\x35\x43\x53\x54\x42|\x36\x30\x31\x33\x38\x58\x57\x4c\x42/i,
  /\u8fea\u675c|\u8fea\u5ea6|\u957f\u4e45|\u957f\u5b89\u9547/i,
  /\u6c99\u5934|\u4e1c\u5927\u5317\u8857|\u6ec1\u5dde|\u5149\u4eab\u798f|\u6c47\u9f0e/i,
  /\x44\x69\x64\x75|\x44\x69\x70\x6f\x77\x65\x72|\x43\x68\x61\x6e\x67\x6a\x69\x75/i,
  /\x43\x68\x75\x7a\x68\x6f\x75|\x36\x30\x33\x35\x36\x39|\x47\x75\x61\x6e\x67\x78\x69\x61\x6e\x67\x66\x75|\x42\x6c\x75\x65\x73\x65\x61/i,
  /\x44\x44\x42\x47\x53\x47|\x44\x44\x54\x53\x53\x47|\x44\x44\x41\x42\x53\x53\x47|\x44\x5a\x30\x36\x30|\x44\x5a\x31\x32\x35/i,
  /\u65ed\u5c0a|\u6c49\u82af|\u5cc4\u57ce|\u79d1\u8fbe\u897f\u8def/i,
  /\x58\x75\x7a\x75\x6e|\x48\x75\x69\x73\x6f\x6e|\x48\x61\x6e\x78\x69\x6e|\x59\x69\x63\x68\x65\x6e\x67/i,
  /\x48\x53\x2d(?:LW|LS|HS|P-|12F|C(?:50|75|100|125))|\x50\x43\x2d(?:5|10|30|40|50)KWH/i,
];
const prohibited = [
  ...factoryIdentifiers,
  /中国石化|南瑞继保|漠河|鄂木斯克|\b(?:Sinopec|Mohe|Omsk|NARI[- ]?Relays?)\b/i,
  /verdant/i,
  /\b(?:lite|lar|cies|pps)\b|\bAIR[\s-]*\d|IP66|IEC\s*62040|Level\s*3\s*Parallel\s*Box|63\s*(?:units?\s+)?(?:in\s+)?parallel/i,
  /\b(?:102|205)\s*Ah\b|\b(?:1,?002\.24|241|62\.64|32\.1|15\.66|5\.22)\s*kWh\b|3\.856\s*MWh|16\s+(?:stacks|cabinets)\s+in\s+parallel/i,
  /(?:short[- ]circuit.{0,60}\b(?:350|540|1,?000|2,?000)\s*A\b|\b(?:350|540|1,?000|2,?000)\s*A\b.{0,60}short[- ]circuit)/i,
  ...(process.env.EXTRA_PROHIBITED_REGEX ? [new RegExp(process.env.EXTRA_PROHIBITED_REGEX, 'i')] : []),
];
function checkPublicText(value, path, patterns = prohibited) {
  const normal = value.normalize('NFKC').replace(/[\u2010\u2011\u2012\u2013\u2014]/g, '-')
    .replaceAll('midui-hv-and-cies-ci-bess-datasheet.pdf', '');
  for (const pattern of patterns) {
    const hit = pattern.exec(normal);
    assert.ok(!hit, path + ' · prohibited content at ' + hit?.index);
  }
}
const sourceText = /(?:\.(?:astro|css|html|[cm]?[jt]sx?|json|mdx?|py|svg|txt|xml|sql|ya?ml|bat|toml(?:\.example)?)|\/_(?:headers|redirects))$/i;
const rootDocs = readdirSync(file(''), { withFileTypes: true })
  .filter(entry => entry.isFile() && sourceText.test(entry.name))
  .map(entry => entry.name);
const sourceDirs = ['src', 'scripts', 'site-content', 'public', 'functions', 'db', '.github'];
for (const path of [...rootDocs, ...sourceDirs.flatMap(list)]) {
  checkPublicText(path, 'Source path', factoryIdentifiers);
  if (sourceText.test(path)) {
    checkPublicText(read(path), path, path.startsWith('site-content/') ? prohibited : factoryIdentifiers);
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
assert.ok(redirects.trim().endsWith('/datasheets/midui-md-sc48165-48v-165f-supercapacitor-datasheet.pdf /datasheets/midui-md-sc-supercapacitor-series-datasheet.pdf 301'));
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
  checkPublicText(path, 'Published path', factoryIdentifiers);
  const data = bytes(path);
  // Include machine-readable feeds, bundled scripts, PDF metadata and asset files.
  assert.doesNotMatch(data.toString('latin1'), /verdant|[?&]category=/i, path);
  // Redirects intentionally contain historical slugs, but no partner identifiers.
  if (sourceText.test(path)) {
    checkPublicText(data.toString('utf8'), path, /\/_(?:headers|redirects)$/.test(path) ? factoryIdentifiers : prohibited);
  }
  if (!path.endsWith('.html')) continue;
  const route = path.slice(4).replace(/index\.html$/, '');
  const dom = parse(data.toString('utf8'));
  checkPublicText(text(dom), path + ' decoded');
  for (const el of all(dom, node => node.attrs?.length)) {
    for (const {value} of el.attrs) checkPublicText(value, path + ' attribute', factoryIdentifiers);
  }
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
assert.equal(publicPaths.length, 78);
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
  const title = text(one(one(dom, 'head', path), 'title', path));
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
  assert.ok(nav.filter(url => url === '/joint-factories/').length >= 2, path + ' · Joint Factories navigation');
  assert.ok(!hrefs(section(header, 'supply-menu')).includes('/joint-factories/'), path + ' · supply-menu must not link to /joint-factories/');
  assert.ok(hrefs(section(header, 'mobile-menu')).includes('/joint-factories/'), path + ' · mobile-menu');
  assert.ok(footer.includes('/joint-factories/'), path + ' · Joint Factories footer');
  for (const {slug} of catalog.categories) {
    assert.ok(nav.filter(href => href === productUrl(slug)).length >= 2 && footer.includes(productUrl(slug)), path + ' ' + slug);
  }
}
const factoryRoutes = ['/', '/joint-factories/'];
assert.equal(all(mains.get('/manufacturer/'), el => attr(el, 'id') === 'joint-factories').length, 0, '/manufacturer/ must not duplicate #joint-factories');
const workshopPhotos = all(section(mains.get('/manufacturer/'), 'workshop-gallery'), el => el.tagName === 'img' && attr(el, 'src')?.startsWith('/images/factory/'));
assert.equal(workshopPhotos.length, 4, '/manufacturer/ · workshop gallery photos');
assert.ok(workshopPhotos.every(img => attr(img, 'alt')?.trim()), '/manufacturer/ · workshop gallery alt text');
const glacier = section(mains.get('/'), 'midui-glacier');
assert.ok(text(glacier).includes('Brand Origin · Midui Glacier, Tibet'));
assert.equal(text(one(glacier, 'h3', 'Brand origin')), 'Inspired by the Midui Glacier in Tibet');
assert.ok(text(glacier).includes('The Midui Glacier gave our company its name. We supply a wide range of clean energy battery products and full supply chain services.'));
assert.doesNotMatch(text(glacier), /long-cycle LiFePO/i);
const factoryPoints = {
  tianjin: [555.5, 248.7], shandong: [570.6, 287.6], henan: [524.7, 327.8],
  anhui: [569.5, 352.2], guangdong: [534.4, 476.4],
};
const factoryProducts = {
  tianjin: ['lto-batteries', 'supercapacitors', 'md-cl125-261'],
  guangdong: ['low-voltage-ess', 'high-voltage-ci-ess', '12v-24v-lifepo4'],
  shandong: ['low-voltage-ess', 'high-voltage-ci-ess', '12v-24v-lifepo4', 'portable-power'],
};
const {bases, mapNodes, map: mapCopy, metrics, networkIntro, seoDescription} = JSON.parse(read('site-content/joint-factories.json'));
assert.deepEqual(bases.map(b => b.id), Object.keys(factoryProducts));
assert.deepEqual(mapNodes.map(node => node.id), Object.keys(factoryPoints));
assert.deepEqual(metrics, [
  { value: '5', label: 'Joint production bases' },
  { value: '70,000 m²', label: 'Tianjin plant area' },
  { value: '23.12 GWh', label: 'Total annual production capacity' },
]);
assert.equal(bases[1].capacity, '50,000+ m² Production Area · Automated MES PACK & BESS Integration Lines');
for (const term of [...mapNodes.map(node => node.mapLabel), '23.12 GWh']) {
  assert.ok(networkIntro.includes(term) && seoDescription.includes(term), 'Missing factory network detail: ' + term);
}
for (const route of factoryRoutes) {
  const detailed = route === '/joint-factories/';
  const block = section(mains.get(route), 'joint-factories');
  assert.equal(text(section(block, 'joint-factories-intro')), networkIntro, route + ' · network overview');
  assert.doesNotMatch(text(block), /\b4\s*GWh\b/i);
  if (detailed) {
    const scale = one(block, 'dl', route);
    assert.deepEqual(all(scale, 'dt').map(text), metrics.map(m => m.label), route + ' · metric labels');
    assert.deepEqual(all(scale, 'dd').map(text), metrics.map(m => m.value), route + ' · metric values');
  }
  const map = one(block, el => el.tagName === 'svg' && has('data-factory-map')(el), route);
  assert.equal(attr(map, 'viewBox'), '0 0 800 600', route);
  const inset = one(map, has('data-island-inset'), route);
  assert.equal(text(inset).replace(/\s/g, ''), 'SouthChinaSeaIslands', route + ' · missing map inset');
  for (const label of Object.values(mapCopy.legend)) assert.ok(text(block).includes(label), route + ' · missing legend');
  const nodes = all(map, has('data-map-node'));
  const arcs = all(map, el => el.tagName === 'path' && has('data-route-to')(el));
  assert.equal(nodes.length, 5, route);
  for (const {id, name, markerType, mapLabel, cardId} of mapNodes) {
    const context = route + ' · ' + id;
    const node = one(map, el => attr(el, 'data-map-node') === id, context);
    const linked = Object.hasOwn(factoryProducts, id);
    assert.equal(cardId, linked ? id : undefined, context);
    assert.equal(node.tagName, linked ? 'a' : 'g', context);
    assert.equal(attr(node, 'href'), linked ? '#base-' + id : undefined, context);
    if (!linked) {
      assert.equal(attr(node, 'role'), 'group', context);
      assert.equal(attr(node, 'tabindex'), '0', context);
      assert.equal(all(node, 'a').length, 0, context);
      assert.ok(!hrefs(block).includes('#base-' + id), context);
    }
    assert.equal(name, mapLabel + ' Joint Production Base', context);
    assert.equal(attr(node, 'aria-label'), name, context + ' · accessible name');
    assert.equal(mapLabel, id[0].toUpperCase() + id.slice(1), context);
    assert.equal(text(one(node, 'text', context)), mapLabel, context);
    assert.equal(markerType, id === 'tianjin' ? 'red-star' : 'blue-node', context);
    assert.equal(attr(node, 'data-marker-type'), markerType, context);
    const marker = one(node, el => attr(el, 'transform') === 'translate(' + factoryPoints[id].join(' ') + ')', context);
    const [shape, fill] = id === 'tianjin' ? ['path', '#ef4444'] : ['circle', '#38bdf8'];
    one(marker, el => el.tagName === shape && attr(el, 'fill')?.toLowerCase() === fill, context);
  }
  one(map, el => el.tagName === 'marker' && attr(el, 'id') === 'factory-arrow', route);
  assert.deepEqual(arcs.map(arc => attr(arc, 'data-route-to')).sort(), ['anhui', 'guangdong', 'henan', 'shandong'], route);
  for (const arc of arcs) {
    const d = attr(arc, 'd'), to = attr(arc, 'data-route-to');
    assert.match(d, /^M[\d.,\s]+[QC]/, route + ' · dispatch curve');
    const coordinates = d.match(/-?\d+(?:\.\d+)?/g).map(Number);
    assert.deepEqual(coordinates.slice(0, 2), factoryPoints.tianjin, route + ' · dispatch origin');
    assert.deepEqual(coordinates.slice(-2), factoryPoints[to], route + ' · dispatch to ' + to);
    assert.equal(attr(arc, 'marker-end'), 'url(#factory-arrow)', route + ' · dispatch arrow');
  }
  const cards = all(block, el => el.tagName === 'article' && has('data-factory-card')(el));
  assert.deepEqual(cards.map(card => attr(card, 'data-factory-card')), Object.keys(factoryProducts), route);
  for (const [i, {id, location, capacity}] of bases.entries()) {
    const card = cards[i], context = route + ' · ' + id;
    const {name, summary, introduction, images, products} = bases[i];
    const province = mapNodes.find(node => node.id === id).mapLabel;
    assert.equal(name, province + ' Joint Production Base', context);
    assert.equal(location, province + ', China', context);
    assert.equal(attr(card, 'id'), 'base-' + id, context);
    assert.ok(text(card).includes(location) && text(card).includes(capacity), context + ' · location and scale');
    assert.ok(text(card).includes(name) && text(card).includes(detailed ? introduction : summary), context + ' · introduction');
    if (detailed) for (const product of products) {
      assert.ok(product.models.includes('MD-') && text(card).includes(product.models), context + ' · model details');
    }
    const links = hrefs(card).filter(url => url.startsWith('/products/'));
    assert.deepEqual(new Set(links), new Set(factoryProducts[id].map(productUrl)), context);
    const photos = all(card, el => el.tagName === 'img' && attr(el, 'src')?.startsWith('/images/factory/'));
    assert.deepEqual(photos.map(img => attr(img, 'src')), images.slice(0, detailed ? 2 : 1).map(img => img.src), context + ' · production photos');
    assert.ok(photos.every(img => attr(img, 'alt')?.includes(province)), context + ' · production photo descriptions');
  }
  for (const target of route === '/joint-factories/' ? ['/contact/', '/downloads/'] : ['/joint-factories/']) {
    assert.ok(hrefs(block).includes(target), route + ' → ' + target);
  }
}
for (const [route, name] of [
  ['/', 'factory-03-prismatic-cell-stacking.jpg'],
  ['/manufacturer/', 'factory-08-robotic-conveyor-rail.jpg'],
  ['/insights/how-to-choose-commercial-bess-supplier/', 'factory-04-battery-module-fpc-assembly.jpg'],
  ['/insights/lithium-bess-export-compliance-un38-3-msds-guide/', 'factory-05-finished-packs-warehouse.jpg'],
]) {
  const image = one(mains.get(route), el => el.tagName === 'img' && attr(el, 'src') === '/images/factory/' + name, route);
  assert.ok(attr(image, 'alt')?.trim(), route + ' · missing production image description');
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
  const [minWords, maxWords] = ['marine-subsea', 'lto-batteries', 'supercapacitors'].includes(slug) ? [45, 65] : [40, 70];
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
  if (slug === 'lto-batteries' || slug === 'supercapacitors') {
    const lto = slug === 'lto-batteries';
    for (const id of ['compare', 'architecture', 'lineup', 'integration', 'platforms-rfq']) section(main, id);
    assert.ok(text(main).includes(lto ? 'DS-MD-LTO-SERIES-EN · Rev 2.0' : 'DS-MD-SC-SERIES-EN · Rev 3.0'));
    assert.deepEqual(hrefs(table), members.map(p => productUrl(p.slug)));
    assert.equal(rows.length, members.length);
    assert.equal(all(section(main, 'architecture'), 'article').length, 3);
    assert.equal(all(one(section(main, 'integration'), 'tbody', path), 'tr').length, 4);
    const filters = all(main, has('data-line-filter')).map(el => attr(el, 'data-line-filter'));
    const groups = all(cards, has('data-line-card')).map(el => attr(el, 'data-line-card'));
    assert.equal(filters[0], 'all');
    assert.deepEqual(filters.slice(1).map(group => groups.filter(g => g === group).length), lto ? [3, 2] : [2, 2, 5]);
    assert.ok(hrefs(section(main, 'platforms-rfq')).some(link => link.startsWith('/contact/?product=MD-')));
    assert.ok(pdfLinks(mains.get('/products/')).includes(members[0].datasheetUrl));
    assert.ok(hrefs(mains.get('/')).includes(path));
  }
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
assert.equal(all(library, has('data-datasheet')).length, 7);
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
    assert.equal(createHash('sha256').update(pdf).digest('hex'), 'badaa2f052f4ace69fbf6ea1e2762f74d23dfe5babdac065ba27ba45b5607800');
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
assert.ok([0, 6, 7].includes(htmlSheets));
assert.equal(pdfPages, 37);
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
  html: documents.size, publicHtml: publicPaths.length, validLastmod: pages.size, jsonLdBlocks, responsiveChecks,
  factoryMaps: factoryRoutes.length, factoryCards: factoryRoutes.length * bases.length, factoryImages: factoryImages.length,
  singleH1: mains.size, uniqueTitles: titles.size, uniqueDescriptions: descriptions.size,
  allAnchors: anchorCount, internalAnchors: internal, publicInternalAnchors: publicInternal, fragments, pdfAnchors,
  pdfPages, feedReferences, imageReferences, movedRoutes: moved.length / 2, prohibitedContentHits: 0, brokenLinks: 0, categoryQueryLinks: 0, legacyBrandHits: 0, scannedFiles: files.length,
  productResourcePages: products.length, productPdfPages: products.length, recommendations,
  configuredCrossCategory, recommendationMismatches: 0, calculatorLinks,
  benchmarkRows: examples.length, sourceHtmlSheets: htmlSheets, publicPdfs: pdfUrls.length, distPdfs: pdfUrls.length, pdfBytes,
});
