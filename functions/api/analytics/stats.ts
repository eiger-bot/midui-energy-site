import type { AnalyticsPayload, AnalyticsRealtimePayload } from '../../../src/lib/analytics/engine';

interface Env {
  ANALYTICS_DB?: D1Database;
  ADMIN_PASSWORD?: string;
}

type TimeRange = 'today' | '7d' | '30d' | '180d';

const RANGE_MS: Record<TimeRange, number> = {
  today: 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
  '180d': 180 * 24 * 60 * 60 * 1000,
};

function jsonResponse(payload: unknown, status = 200, dbDuration?: number): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      ...(dbDuration === undefined ? {} : { 'Server-Timing': `db;dur=${dbDuration.toFixed(1)}` }),
    },
  });
}

async function verifyPasswordConstantTime(input: string, expected: string): Promise<boolean> {
  if (!input || !expected) return false;
  const enc = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(input)),
    crypto.subtle.digest('SHA-256', enc.encode(expected)),
  ]);
  const a = new Uint8Array(hashA);
  const b = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function getBearerToken(request: Request): string {
  const auth = request.headers.get('authorization') || '';
  if (auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function formatDateKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

type SearchChannel = 'seo' | 'geo';

interface SearchRule {
  engine: string;
  sources: string[];
  referrers: string[];
  exactSource?: boolean;
  excludedSources?: string[];
  excludedReferrers?: string[];
}

const GEO_RULES: SearchRule[] = [
  { engine: 'ChatGPT', sources: ['chatgpt', 'openai'], referrers: ['chatgpt.', 'openai.'] },
  { engine: 'Perplexity AI', sources: ['perplexity'], referrers: ['perplexity.'] },
  { engine: 'Claude AI', sources: ['claude', 'anthropic'], referrers: ['claude.', 'anthropic.'] },
  { engine: 'Google Gemini', sources: ['gemini', 'bard'], referrers: ['gemini.google.', 'bard.google.', 'aistudio.google.'] },
  { engine: 'NotebookLM AI', sources: ['notebooklm'], referrers: ['notebooklm.google.'] },
  { engine: 'Microsoft Copilot', sources: ['copilot'], referrers: ['copilot.microsoft.', 'copilot.cloud.microsoft'] },
  { engine: 'DeepSeek AI', sources: ['deepseek'], referrers: ['deepseek.'] },
  { engine: 'Grok AI', sources: ['grok'], referrers: ['grok.com', 'x.ai'] },
  { engine: 'Kimi AI', sources: ['kimi'], referrers: ['kimi.moonshot.', 'kimi.ai', 'kimi.com'] },
  { engine: 'Doubao AI', sources: ['doubao'], referrers: ['doubao.'] },
  { engine: 'Tencent Yuanbao', sources: ['yuanbao'], referrers: ['yuanbao.tencent.'] },
  { engine: 'Meta AI', sources: ['meta ai'], referrers: ['meta.ai'], exactSource: true },
  { engine: 'You.com AI', sources: ['you.com'], referrers: ['you.com'] },
  { engine: 'Phind AI', sources: ['phind'], referrers: ['phind.com'] },
  { engine: 'Poe AI', sources: ['poe ai'], referrers: ['poe.com'], exactSource: true },
];

const SEO_RULES: SearchRule[] = [
  {
    engine: 'Google Search',
    sources: ['google'],
    referrers: ['google.'],
    excludedSources: ['gemini', 'mail'],
    excludedReferrers: ['mail.google.', 'gemini.google.'],
  },
  { engine: 'Bing Search', sources: ['bing'], referrers: ['bing.'] },
  { engine: 'Yahoo Search', sources: ['yahoo'], referrers: ['yahoo.'] },
  { engine: 'DuckDuckGo', sources: ['duckduckgo'], referrers: ['duckduckgo.'] },
  { engine: 'Brave Search', sources: ['brave'], referrers: ['search.brave.'] },
  { engine: 'Yandex Search', sources: ['yandex'], referrers: ['yandex.', 'ya.ru'] },
  { engine: 'Baidu Search', sources: ['baidu'], referrers: ['baidu.'] },
  { engine: 'Sogou Search', sources: ['sogou'], referrers: ['sogou.'] },
  { engine: '360 Search', sources: ['360 search'], referrers: ['so.com'] },
  { engine: 'Ecosia Search', sources: ['ecosia'], referrers: ['ecosia.'] },
  { engine: 'Naver Search', sources: ['naver'], referrers: ['naver.'] },
  { engine: 'Startpage Search', sources: ['startpage'], referrers: ['startpage.'] },
  { engine: 'Qwant Search', sources: ['qwant'], referrers: ['qwant.'] },
];

const SEARCH_RULES = [...GEO_RULES, ...SEO_RULES];
const GEO_TOTAL = -1;
const SEO_TOTAL = -2;

function classifySearchChannel(source: unknown, referrer: unknown): SearchChannel | null {
  const s = String(source ?? '').trim().toLowerCase();
  const ref = String(referrer ?? '').trim().toLowerCase();
  const index = SEARCH_RULES.findIndex((rule) => {
    const sourceMatches = rule.sources.some((term) => rule.exactSource ? s === term : s.includes(term));
    return (sourceMatches && !rule.excludedSources?.some((term) => s.includes(term))) ||
      (rule.referrers.some((term) => ref.includes(term)) && !rule.excludedReferrers?.some((term) => ref.includes(term)));
  });
  if (index === -1) return null;
  return index < GEO_RULES.length ? 'geo' : 'seo';
}

// Use the same ordered rules inside SQLite so distinct counts span all aliases.
function searchEngineSql(): string {
  const match = (field: string, terms: string[], excluded: string[] = [], exact = false) => {
    const include = terms.map((term) => exact ? field + " = '" + term + "'" : "instr(" + field + ", '" + term + "') > 0");
    const exclude = excluded.map((term) => "instr(" + field + ", '" + term + "') = 0");
    return '(' + ['(' + include.join(' OR ') + ')', ...exclude].join(' AND ') + ')';
  };
  const cases = SEARCH_RULES.map((rule, index) => {
    const source = match('normalized_source', rule.sources, rule.excludedSources, rule.exactSource);
    const referrer = match('normalized_referrer', rule.referrers, rule.excludedReferrers);
    return 'WHEN ' + source + ' OR ' + referrer + ' THEN ' + index;
  });
  return 'CASE ' + cases.join(' ') + ' END';
}

const SEARCH_ENGINE_SQL = searchEngineSql();
const SEARCH_CANDIDATE = "(source != 'Direct' OR referrer != '')";

// SQLite lower() folds ASCII. Also fold the two non-ASCII characters that
// JavaScript lowercases to strings containing an ASCII letter.
function normalizeSearchSql(column: string): string {
  return "lower(trim(replace(replace(" + column +
    ", 'K', 'k'), 'İ', 'i̇'), char(9,10,11,12,13,32,160,5760,8192,8193,8194,8195,8196,8197," +
    "8198,8199,8200,8201,8202,8232,8233,8239,8287,12288,65279)))";
}

// A historical BLOB is returned as bytes by the binding. Its string form
// contains no search terms, so it must not be interpreted as UTF-8 text here.
const NORMALIZED_CHANNEL_FIELDS = (['source', 'referrer'] as const).map((column) =>
  `${normalizeSearchSql(`CASE WHEN typeof(${column}) != 'blob' THEN ${column} END`)} AS normalized_${column}`
).join(', ');

function periodStatsSql(byBucket: boolean): string {
  const bucketColumn = byBucket ? 'bidx, ' : '';
  const bucketValue = byBucket ? 'CAST((ts - ?) / ? AS INTEGER) AS bidx, ' : '';
  const bucketGroup = byBucket ? 'GROUP BY bidx' : '';
  const searchJoin = byBucket ? 'LEFT JOIN search_totals USING (bidx)' : 'CROSS JOIN search_totals';

  // Reuse one indexed page_views scan for PV/UV and search counts. Materialize
  // the distinct pairs and their classifications so each is evaluated once.
  return `
    WITH period_views AS MATERIALIZED (
      SELECT ${bucketValue}visitor_hash, source, referrer
      FROM page_views WHERE event_type = 'pageview' AND ts >= ? AND ts < ?
    ), totals AS (
      SELECT ${bucketColumn}COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
      FROM period_views ${bucketGroup}
    ), source_counts AS MATERIALIZED (
      SELECT ${bucketColumn}source, referrer, COUNT(*) AS views
      FROM period_views WHERE ${SEARCH_CANDIDATE}
      GROUP BY ${bucketColumn}source, referrer
    ), normalized AS MATERIALIZED (
      SELECT source, referrer, ${NORMALIZED_CHANNEL_FIELDS}
      FROM (SELECT DISTINCT source, referrer FROM source_counts)
    ), classified AS MATERIALIZED (
      SELECT source, referrer, ${SEARCH_ENGINE_SQL} AS engineId FROM normalized
    ), search_totals AS (
      SELECT ${byBucket ? 'c.bidx, ' : ''}
             SUM(CASE WHEN s.engineId >= ${GEO_RULES.length} THEN c.views END) AS seoViews,
             SUM(CASE WHEN s.engineId < ${GEO_RULES.length} THEN c.views END) AS geoViews
      FROM source_counts c
      JOIN classified s ON s.source IS c.source AND s.referrer IS c.referrer
      ${bucketGroup}
    )
    SELECT totals.*, COALESCE(search_totals.seoViews, 0) AS seoViews,
           COALESCE(search_totals.geoViews, 0) AS geoViews
    FROM totals ${searchJoin}
  `;
}

const D1_QUOTA_ERROR = /quota|daily.*limit|read.*limit|rows read|free tier/i;
const LIMIT_ERROR = /limit exceeded|exceeded.*limit/i;
const RATE_LIMIT_ERROR = /\brate[\s-]+limit\b/i;

function isD1QuotaError(message: string): boolean {
  return D1_QUOTA_ERROR.test(message) || (LIMIT_ERROR.test(message) && !RATE_LIMIT_ERROR.test(message));
}

type Visits = { views: number; visitors: number };
type SearchViews = { seoViews: number; geoViews: number };
type SearchSource = { source: string; referrer: string | null; views: number };
type Page = { path: string; title: string | null };
type Location = { country: string; city: string };
type Coordinates = { lat: number; lng: number };

interface StatsRows {
  summary: Visits & { inquiryClicks: number; countriesCount: number; desktopViews: number; mobileViews: number; tabletViews: number };
  previous: Visits & SearchViews;
  realtime: { views30m: number; active30m: number; active5m: number };
  realtimeEvents: { ts: number; country: string; city: string | null; lat: number | null; lng: number | null; path: string };
  trend: Visits & SearchViews & { bidx: number };
  searchTotals: Visits & { groupId: number };
  searchLandingPages: SearchSource & Page;
  countries: Visits & { code: string };
  cities: Visits & Location & Coordinates;
  pages: Visits & Page;
  sources: Visits & { source: string };
  recent: { ts: number; country: string; city: string | null; path: string; source: string; device: string; event_type: string };
}

type RealtimeRowKey = 'realtime' | 'realtimeEvents' | 'recent';

async function queryStats<Key extends keyof StatsRows>(db: D1Database, statements: Record<Key, D1PreparedStatement>) {
  const keys = Object.keys(statements) as Key[];
  const dbStart = performance.now();
  const results = await db.batch<unknown>(keys.map((key) => statements[key]));
  const dbDuration = performance.now() - dbStart;
  // D1 returns the heterogeneous results in statement order.
  const rows = Object.fromEntries(keys.map((key, index) => [key, results[index].results])) as {
    [K in Key]: StatsRows[K][];
  };
  return { rows, dbDuration };
}

function buildTimeBuckets(range: TimeRange, now: number): Array<{ key: string; label: string; start: number; end: number }> {
  const buckets: Array<{ key: string; label: string; start: number; end: number }> = [];

  if (range === 'today') {
    const endHour = new Date(now);
    endHour.setUTCMinutes(0, 0, 0);
    for (let i = 23; i >= 0; i--) {
      const start = endHour.getTime() - i * 3600_000;
      const d = new Date(start);
      const hh = String(d.getUTCHours()).padStart(2, '0');
      buckets.push({
        key: `${formatDateKey(start)}-${hh}`,
        label: `${hh}:00`,
        start,
        end: start + 3600_000,
      });
    }
    return buckets;
  }

  const dayMs = 24 * 60 * 60 * 1000;
  const todayStart = new Date(now);
  todayStart.setUTCHours(0, 0, 0, 0);
  const totalDays = range === '7d' ? 7 : range === '30d' ? 30 : 180;

  if (range === '180d') {
    // 26 weekly buckets for clear half-year overview
    const weeks = 26;
    const weekMs = 7 * dayMs;
    const endBoundary = todayStart.getTime() + dayMs;
    for (let i = weeks - 1; i >= 0; i--) {
      const start = endBoundary - (i + 1) * weekMs;
      const end = start + weekMs;
      const d = new Date(start);
      const label = `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
      buckets.push({
        key: formatDateKey(start),
        label,
        start,
        end,
      });
    }
    return buckets;
  }

  for (let i = totalDays - 1; i >= 0; i--) {
    const start = todayStart.getTime() - i * dayMs;
    const d = new Date(start);
    const label = `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
    buckets.push({
      key: formatDateKey(start),
      label,
      start,
      end: start + dayMs,
    });
  }
  return buckets;
}

function buildRealtimePayload(rows: { [K in RealtimeRowKey]: StatsRows[K][] }, now: number) {
  const [realtimeRow] = rows.realtime;
  // Build 30-minute per-minute histogram
  const perMinuteCounts = new Array<number>(30).fill(0);
  const activeLocMap = new Map<
    string,
    { country: string; city: string; lat: number; lng: number; count: number; lastPath: string; secondsAgo: number }
  >();

  for (const row of rows.realtimeEvents) {
    const minAgo = Math.floor((now - row.ts) / 60_000);
    if (minAgo >= 0 && minAgo < 30) {
      perMinuteCounts[29 - minAgo] += 1;
    }
    if (row.lat !== null && row.lng !== null) {
      const key = `${row.country}|${row.city || row.country}`;
      const existing = activeLocMap.get(key);
      const secondsAgo = Math.max(1, Math.floor((now - row.ts) / 1000));
      if (existing) {
        existing.count += 1;
        if (secondsAgo < existing.secondsAgo) {
          existing.secondsAgo = secondsAgo;
          existing.lastPath = row.path;
        }
      } else {
        activeLocMap.set(key, {
          country: row.country,
          city: row.city || row.country,
          lat: Number(row.lat),
          lng: Number(row.lng),
          count: 1,
          lastPath: row.path,
          secondsAgo,
        });
      }
    }
  }

  const perMinute = perMinuteCounts.map((count, idx) => {
    const minAgo = 30 - idx;
    return {
      label: `-${minAgo} 分钟`,
      shortLabel: minAgo === 30 || minAgo % 5 === 0 || minAgo === 1 ? `-${minAgo}分` : '',
      count,
    };
  });

  return {
    mode: 'live' as const,
    generatedAt: new Date(now).toISOString(),
    realtime: {
      active30m: Number(realtimeRow?.active30m || 0),
      active5m: Number(realtimeRow?.active5m || 0),
      views30m: Number(realtimeRow?.views30m || 0),
      perMinute,
      activeLocations: Array.from(activeLocMap.values()).slice(0, 20),
    },
    recentEvents: rows.recent.map((r) => ({
      ts: Number(r.ts),
      path: r.path,
      country: r.country,
      city: r.city || r.country,
      source: String(r.source ?? ''),
      device: r.device,
      eventType: r.event_type,
    })),
  };
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  if (!env.ANALYTICS_DB) {
    return jsonResponse(
      {
        error: 'DATABASE_NOT_CONFIGURED',
        message: 'Cloudflare D1 database binding (ANALYTICS_DB) is not configured yet.',
      },
      503
    );
  }

  const expectedPassword = (env.ADMIN_PASSWORD || '').trim();
  if (!expectedPassword) {
    return jsonResponse(
      {
        error: 'ADMIN_PASSWORD_NOT_SET',
        message: 'Please set ADMIN_PASSWORD in Cloudflare Pages Environment Variables.',
      },
      503
    );
  }

  const token = getBearerToken(request);
  const authorized = await verifyPasswordConstantTime(token, expectedPassword);
  if (!authorized) {
    // Anti-brute-force delay on invalid admin credentials
    await new Promise((resolve) => setTimeout(resolve, 800));
    return jsonResponse({ error: 'UNAUTHORIZED', message: 'Invalid admin password.' }, 401);
  }

  const url = new URL(request.url);
  const rawRange = url.searchParams.get('range') || '30d';
  const range: TimeRange =
    rawRange === 'today' || rawRange === '7d' || rawRange === '30d' || rawRange === '180d'
      ? rawRange
      : '30d';

  const now = Date.now();
  const thirtyMinAgo = now - 30 * 60 * 1000;
  const fiveMinAgo = now - 5 * 60 * 1000;

  try {
    const db = env.ANALYTICS_DB;
    const realtimeStatements = {
      realtime: db.prepare(`
        SELECT COUNT(*) AS views30m, COUNT(DISTINCT visitor_hash) AS active30m,
               COUNT(DISTINCT CASE WHEN ts >= ? THEN visitor_hash END) AS active5m
        FROM page_views WHERE event_type = 'pageview' AND ts >= ?
      `).bind(fiveMinAgo, thirtyMinAgo),
      realtimeEvents: db.prepare(`
        SELECT ts, country, city, lat, lng, path
        FROM page_views WHERE event_type = 'pageview' AND ts >= ? ORDER BY ts DESC LIMIT 400
      `).bind(thirtyMinAgo),
      recent: db.prepare(`
        SELECT ts, path, country, city, source, device, event_type
        FROM page_views ORDER BY ts DESC LIMIT 25
      `),
    } satisfies Record<RealtimeRowKey, D1PreparedStatement>;

    if (url.searchParams.get('scope') === 'realtime') {
      const { rows, dbDuration } = await queryStats(db, realtimeStatements);
      const payload: AnalyticsRealtimePayload = { scope: 'realtime', ...buildRealtimePayload(rows, now) };
      return jsonResponse(payload, 200, dbDuration);
    }

    const windowMs = RANGE_MS[range];
    const since = now - windowMs;
    const prevSince = since - windowMs;
    const buckets = buildTimeBuckets(range, now);
    const firstBucket = buckets[0];
    const bucketMs = firstBucket.end - firstBucket.start;
    const bucketEnd = buckets[buckets.length - 1].end;
    // Keep the original rolling window and clip it to the displayed buckets.
    const trendStart = Math.max(since, firstBucket.start);

    const statements = {
      ...realtimeStatements,
      summary: db.prepare(`
        WITH events AS (
          -- The old tracker sent inquiry_submit only on confirmed success.
          SELECT CASE WHEN event_type = 'inquiry_submit' THEN 'inquiry_submit_success' ELSE event_type END AS event_type,
                 visitor_hash, country, device
          FROM page_views WHERE ts >= ?
        )
        SELECT COUNT(CASE WHEN event_type = 'pageview' THEN 1 END) AS views,
               COUNT(DISTINCT CASE WHEN event_type = 'pageview' THEN visitor_hash END) AS visitors,
               COUNT(CASE WHEN event_type IN ('inquiry_submit_success', 'inquiry_submit_attempt', 'email_click', 'whatsapp_click') THEN 1 END) AS inquiryClicks,
               COUNT(DISTINCT CASE WHEN event_type = 'pageview' AND country != 'XX' THEN country END) AS countriesCount,
               COUNT(CASE WHEN event_type = 'pageview' AND device = 'desktop' THEN 1 END) AS desktopViews,
               COUNT(CASE WHEN event_type = 'pageview' AND device = 'mobile' THEN 1 END) AS mobileViews,
               COUNT(CASE WHEN event_type = 'pageview' AND device = 'tablet' THEN 1 END) AS tabletViews
        FROM events
      `).bind(since),
      previous: db.prepare(periodStatsSql(false)).bind(prevSince, since),
      trend: db.prepare(periodStatsSql(true)).bind(firstBucket.start, bucketMs, trendStart, bucketEnd),
      searchTotals: db.prepare(`
        WITH search_views AS MATERIALIZED (
          SELECT source, COALESCE(referrer, '') AS referrer, visitor_hash
          FROM page_views WHERE event_type = 'pageview' AND ts >= ? AND ${SEARCH_CANDIDATE}
        ), source_stats AS (
          SELECT source, referrer, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors,
                 ${normalizeSearchSql('source')} AS normalized_source,
                 ${normalizeSearchSql('referrer')} AS normalized_referrer
          FROM search_views GROUP BY source, referrer
        ), classified AS (
          SELECT source, referrer, views, visitors, ${SEARCH_ENGINE_SQL} AS engineId
          FROM source_stats
        ), search_groups AS MATERIALIZED (
          SELECT source, referrer, views, visitors,
                 CASE WHEN scope = 'engine' THEN engineId
                      WHEN engineId < ${GEO_RULES.length} THEN ${GEO_TOTAL} ELSE ${SEO_TOTAL} END AS groupId
          FROM classified CROSS JOIN (SELECT 'engine' AS scope UNION ALL SELECT 'channel')
          WHERE engineId IS NOT NULL
        ), totals AS MATERIALIZED (
          SELECT groupId, SUM(views) AS views,
                 CASE WHEN COUNT(*) = 1 THEN MAX(visitors) END AS visitors
          FROM search_groups GROUP BY groupId
        ), deduped_visitors AS (
          SELECT g.groupId, COUNT(DISTINCT v.visitor_hash) AS visitors
          FROM totals t JOIN search_groups g USING (groupId)
          JOIN search_views v USING (source, referrer)
          WHERE t.visitors IS NULL GROUP BY g.groupId
        )
        SELECT t.groupId, t.views, COALESCE(t.visitors, d.visitors, 0) AS visitors
        FROM totals t LEFT JOIN deduped_visitors d USING (groupId)
      `).bind(since),
      searchLandingPages: db.prepare(`
        SELECT path, MAX(title) AS title, source, referrer, COUNT(*) AS views
        FROM page_views WHERE event_type = 'pageview' AND ts >= ? AND ${SEARCH_CANDIDATE}
        GROUP BY path, source, referrer ORDER BY views DESC LIMIT 300
      `).bind(since),
      countries: db.prepare(`
        SELECT country AS code, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
        FROM page_views WHERE event_type = 'pageview' AND ts >= ?
        GROUP BY country ORDER BY views DESC LIMIT 30
      `).bind(since),
      cities: db.prepare(`
        SELECT country, COALESCE(NULLIF(city, ''), country) AS city, AVG(lat) AS lat, AVG(lng) AS lng,
               COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
        FROM page_views
        WHERE event_type = 'pageview' AND ts >= ? AND lat IS NOT NULL AND lng IS NOT NULL
        GROUP BY country, COALESCE(NULLIF(city, ''), country) ORDER BY views DESC LIMIT 45
      `).bind(since),
      pages: db.prepare(`
        SELECT path, MAX(title) AS title, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
        FROM page_views WHERE event_type = 'pageview' AND ts >= ?
        GROUP BY path ORDER BY views DESC LIMIT 12
      `).bind(since),
      sources: db.prepare(`
        SELECT source, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
        FROM page_views WHERE event_type = 'pageview' AND ts >= ?
        GROUP BY source ORDER BY views DESC LIMIT 10
      `).bind(since),
    } satisfies Record<keyof StatsRows, D1PreparedStatement>;

    const { rows, dbDuration } = await queryStats(db, statements);

    const [summaryRow] = rows.summary;
    const [prevRow] = rows.previous;
    const totalViews = Number(summaryRow?.views || 0);
    const uniqueVisitors = Number(summaryRow?.visitors || 0);

    const bucketStats = buckets.map(() => ({ views: 0, visitors: 0, seoViews: 0, geoViews: 0 }));
    for (const { bidx, ...counts } of rows.trend) {
      if (bidx >= 0 && bidx < buckets.length) {
        bucketStats[bidx] = counts;
      }
    }

    const searchLandingMap = new Map<string, { title: string; seoViews: number; geoViews: number }>();
    for (const row of rows.searchLandingPages) {
      const channel = classifySearchChannel(row.source, row.referrer);
      if (!channel) continue;
      const page = searchLandingMap.get(row.path) || { title: '', seoViews: 0, geoViews: 0 };
      if (!page.title && row.title) page.title = row.title;
      if (channel === 'seo') page.seoViews += row.views;
      else page.geoViews += row.views;
      searchLandingMap.set(row.path, page);
    }

    const searchTotals = new Map(rows.searchTotals.map((row) => [row.groupId, row]));
    const seoVisits = searchTotals.get(SEO_TOTAL) ?? { views: 0, visitors: 0 };
    const geoVisits = searchTotals.get(GEO_TOTAL) ?? { views: 0, visitors: 0 };
    const seoViews = seoVisits.views;
    const geoViews = geoVisits.views;
    const share = (views: number, total: number) => total > 0 ? Number(((views / total) * 100).toFixed(1)) : 0;

    function searchEngines(channel: SearchChannel, channelViews: number) {
      return rows.searchTotals
        .filter(({ groupId }) => channel === 'geo'
          ? groupId >= 0 && groupId < GEO_RULES.length
          : groupId >= GEO_RULES.length)
        .map(({ groupId, views, visitors }) => ({
          engine: SEARCH_RULES[groupId].engine,
          channel,
          views,
          visitors,
          shareOfTotal: share(views, totalViews),
          shareOfChannel: share(views, channelViews),
        }))
        .sort((a, b) => b.views - a.views);
    }

    const searchTopLandingPages = Array.from(searchLandingMap.entries())
      .map(([path, info]) => ({
        path,
        title: info.title || path,
        seoViews: info.seoViews,
        geoViews: info.geoViews,
        totalSearchViews: info.seoViews + info.geoViews,
      }))
      .sort((a, b) => b.totalSearchViews - a.totalSearchViews)
      .slice(0, 8);

    const combinedSearchViews = seoViews + geoViews;
    const searchAcquisition = {
      seo: {
        views: seoViews,
        visitors: seoVisits.visitors,
        prevViews: Number(prevRow?.seoViews || 0),
        share: share(seoViews, totalViews),
        engines: searchEngines('seo', seoViews),
      },
      geo: {
        views: geoViews,
        visitors: geoVisits.visitors,
        prevViews: Number(prevRow?.geoViews || 0),
        share: share(geoViews, totalViews),
        engines: searchEngines('geo', geoViews),
      },
      combinedSearchViews,
      combinedSearchShare: share(combinedSearchViews, totalViews),
      trend: buckets.map((b, i) => ({
        dateKey: b.key,
        label: b.label,
        seoViews: bucketStats[i].seoViews,
        geoViews: bucketStats[i].geoViews,
      })),
      topLandingPages: searchTopLandingPages,
    };

    const trend = buckets.map((b, i) => ({
      dateKey: b.key,
      label: b.label,
      views: bucketStats[i].views,
      visitors: bucketStats[i].visitors,
    }));

    const payload: AnalyticsPayload = {
      ...buildRealtimePayload(rows, now),
      range,
      summary: {
        totalViews,
        uniqueVisitors,
        prevViews: Number(prevRow?.views || 0),
        prevVisitors: Number(prevRow?.visitors || 0),
        inquiryClicks: Number(summaryRow?.inquiryClicks || 0),
        countriesCount: Number(summaryRow?.countriesCount || 0),
        avgPagesPerVisitor: uniqueVisitors > 0 ? Number((totalViews / uniqueVisitors).toFixed(2)) : 0,
      },
      trend,
      countries: rows.countries.map((r) => ({
        code: r.code,
        views: Number(r.views),
        visitors: Number(r.visitors),
        share: totalViews > 0 ? Number(((Number(r.views) / totalViews) * 100).toFixed(1)) : 0,
      })),
      cities: rows.cities.map((r) => ({
        country: r.country,
        city: r.city,
        lat: Number(r.lat),
        lng: Number(r.lng),
        views: Number(r.views),
        visitors: Number(r.visitors),
      })),
      topPages: rows.pages.map((r) => ({
        path: r.path,
        title: r.title || r.path,
        views: Number(r.views),
        visitors: Number(r.visitors),
        share: totalViews > 0 ? Number(((Number(r.views) / totalViews) * 100).toFixed(1)) : 0,
      })),
      sources: rows.sources.map((r) => ({
        source: String(r.source ?? ''),
        views: Number(r.views),
        visitors: Number(r.visitors),
        share: totalViews > 0 ? Number(((Number(r.views) / totalViews) * 100).toFixed(1)) : 0,
      })),
      searchAcquisition,
      devices: {
        desktop: Number(summaryRow?.desktopViews || 0),
        mobile: Number(summaryRow?.mobileViews || 0),
        tablet: Number(summaryRow?.tabletViews || 0),
      },
    };
    return jsonResponse(payload, 200, dbDuration);
  } catch (err) {
    console.error('[analytics/stats] query failed:', err);
    const message = String(err);
    if (isD1QuotaError(message) || (err instanceof Error && isD1QuotaError(String(err.cause)))) {
      return jsonResponse({ error: 'D1_QUOTA_EXCEEDED', message }, 429);
    }
    return jsonResponse({ error: 'QUERY_FAILED', message }, 500);
  }
};
