/** @typedef {{ type: string, title: string, summary: string, url: string, keywords?: string[] }} SearchItem */

/** @param {string} value */
function compact(value) {
  // NFKC folds subscript digits (LiFePO₄) and full-width input.
  return value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

/**
 * Keep fields separate so neighboring parameter values cannot form a false model number.
 * @param {SearchItem[]} items
 * @param {string} query
 */
export function searchItems(items, query) {
  const phrase = compact(query);
  if (!phrase) return [];
  // Keep quantities together even in a multi-word query like "MD-CL 261 kWh".
  const terms = query.normalize('NFKC')
    .replace(/(\d)\s+(?=(?:[km]?wh?|v(?:dc|ac)?|ah?|f|hz|kg|mm)\b)/gi, '$1')
    .split(/\s+/).map(compact).filter(Boolean);

  return items.map((item) => {
    const title = compact(item.title);
    const fields = [title, compact(item.summary), compact(item.type), ...(item.keywords ?? []).map(compact)];
    // Prefer a dedicated engineering page for an exact variant or capacity alias.
    const exactVariant = item.type === 'Engineering' && item.keywords?.some(key => compact(key) === phrase);
    const rank = exactVariant ? 5 : title.includes(phrase) ? 4
      : fields.some((field) => field.includes(phrase)) ? 3
      : fields.some((field) => terms.every((term) => field.includes(term))) ? 2
      : terms.every((term) => fields.some((field) => field.includes(term))) ? 1 : 0;
    const priority = item.type === 'Product' || item.type === 'Engineering';
    return { item, rank: rank && priority ? rank + 4 : rank };
  }).filter(({ rank }) => rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ item }) => item);
}
