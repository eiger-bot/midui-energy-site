import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const HOST = 'www.midui-energy.com';
const KEY = 'd9e4a7c2b1f84e30a5c9d2f7e1b4a6c8';
const KEY_LOCATION = 'https://www.midui-energy.com/d9e4a7c2b1f84e30a5c9d2f7e1b4a6c8.txt';
const LOCAL_SITEMAP = new URL('../dist/sitemap-0.xml', import.meta.url);
const ONLINE_SITEMAP = `https://${HOST}/sitemap-0.xml`;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX_URLS_PER_REQUEST = 10_000;

const XML_ENTITIES = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  quot: '"',
};

function decodeXmlEntities(value) {
  return value.replace(/&(amp|apos|gt|lt|quot|#\d+|#x[\da-fA-F]+);/g, (_, entity) => {
    if (!entity.startsWith('#')) return XML_ENTITIES[entity];
    return String.fromCodePoint(entity.startsWith('#x')
      ? Number.parseInt(entity.slice(2), 16)
      : Number.parseInt(entity.slice(1), 10));
  });
}

async function loadSitemap(sitemapUrl, dryRun) {
  if (!sitemapUrl) {
    try {
      return await readFile(LOCAL_SITEMAP, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  if (dryRun) {
    throw new Error('--dry-run requires the local dist/sitemap-0.xml and does not fetch a remote sitemap.');
  }

  const url = new URL(sitemapUrl || ONLINE_SITEMAP);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('The sitemap URL must use HTTP or HTTPS.');
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) {
    throw new Error(`Could not fetch sitemap ${url.href}: HTTP ${response.status}`);
  }
  return response.text();
}

function getSitemapUrls(xml) {
  if (!/<urlset(?:\s|>)/.test(xml)) {
    throw new Error('Expected a sitemap URL set (such as sitemap-0.xml).');
  }

  const urls = new Set();
  for (const [, cdata, text] of xml.matchAll(/<loc\s*>\s*(?:<!\[CDATA\[([\s\S]*?)\]\]>|([^<]*?))\s*<\/loc\s*>/g)) {
    const url = new URL((cdata ?? decodeXmlEntities(text)).trim());
    if ((url.protocol !== 'https:' && url.protocol !== 'http:') ||
        url.host !== HOST || url.username || url.password) {
      throw new Error(`Sitemap URL must use HTTP or HTTPS and belong to ${HOST}: ${url.href}`);
    }
    urls.add(url.href);
  }

  if (urls.size === 0) throw new Error('No <loc> URLs found in the sitemap.');
  return [...urls];
}

async function main() {
  const { values, positionals } = parseArgs({
    options: { 'dry-run': { type: 'boolean' } },
    allowPositionals: true,
  });
  if (positionals.length > 1) {
    throw new Error('Usage: node scripts/submit-indexnow.mjs [--dry-run] [sitemap-url]');
  }

  const dryRun = values['dry-run'];
  const urls = getSitemapUrls(await loadSitemap(positionals[0], dryRun));
  if (dryRun) console.log(`IndexNow dry run: ${urls.length} URL(s)`);

  for (let offset = 0; offset < urls.length; offset += MAX_URLS_PER_REQUEST) {
    const urlList = urls.slice(offset, offset + MAX_URLS_PER_REQUEST);
    const payload = { host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList };

    if (dryRun) {
      console.log(JSON.stringify(payload, null, 2));
      continue;
    }

    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    });
    console.log(`IndexNow: HTTP ${response.status} for ${urlList.length} submitted URL(s)`);
    if (!response.ok) throw new Error(`IndexNow submission failed: HTTP ${response.status}`);
  }
}

main().catch((error) => {
  console.error(`IndexNow: ${error.message}`);
  process.exitCode = 1;
});
