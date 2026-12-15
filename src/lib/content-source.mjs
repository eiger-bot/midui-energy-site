/**
 * @param {string | undefined} slug
 * @param {string} fileStem
 */
export function contentSlug(slug, fileStem) {
  return slug || fileStem;
}

/** Validate an editorial date without accepting normalized dates such as February 31.
 * @param {unknown} value
 * @returns {value is string}
 */
export function isContentDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

/** @param {string} value */
function stripQuotes(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

/** @param {string} raw */
export function parseFrontmatter(raw) {
  /** @type {Record<string, string>} */
  const data = {};
  /** @type {Record<string, string[]>} */
  const lists = {};
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data, lists, body: raw };

  let activeListKey = null;
  for (const line of match[1].split(/\r?\n/)) {
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && activeListKey) {
      lists[activeListKey].push(stripQuotes(listMatch[1]));
      continue;
    }
    const idx = line.indexOf(':');
    if (idx === -1) {
      activeListKey = null;
      continue;
    }
    const key = line.slice(0, idx).trim();
    const rawVal = line.slice(idx + 1).trim();
    if (rawVal === '') {
      activeListKey = key;
      lists[key] = [];
    } else {
      activeListKey = null;
      data[key] = stripQuotes(rawVal);
    }
  }
  return { data, lists, body: match[2].trim() };
}
