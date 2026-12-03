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

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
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

type SearchChannel = 'seo' | 'geo' | 'other';

function classifySearchChannel(rawSource: string, rawReferrer = ''): { channel: SearchChannel; engine: string } {
  const src = (rawSource || '').trim();
  const s = src.toLowerCase();
  const ref = (rawReferrer || '').trim().toLowerCase();

  // GEO: Generative AI Search Engines
  if (s.includes('chatgpt') || s.includes('openai') || ref.includes('chatgpt.') || ref.includes('openai.')) {
    return { channel: 'geo', engine: 'ChatGPT' };
  }
  if (s.includes('perplexity') || ref.includes('perplexity.')) {
    return { channel: 'geo', engine: 'Perplexity AI' };
  }
  if (s.includes('claude') || s.includes('anthropic') || ref.includes('claude.') || ref.includes('anthropic.')) {
    return { channel: 'geo', engine: 'Claude AI' };
  }
  if (
    s.includes('gemini') ||
    s.includes('bard') ||
    ref.includes('gemini.google.') ||
    ref.includes('bard.google.') ||
    ref.includes('aistudio.google.')
  ) {
    return { channel: 'geo', engine: 'Google Gemini' };
  }
  if (s.includes('notebooklm') || ref.includes('notebooklm.google.')) {
    return { channel: 'geo', engine: 'NotebookLM AI' };
  }
  if (s.includes('copilot') || ref.includes('copilot.microsoft.') || ref.includes('copilot.cloud.microsoft')) {
    return { channel: 'geo', engine: 'Microsoft Copilot' };
  }
  if (s.includes('deepseek') || ref.includes('deepseek.')) {
    return { channel: 'geo', engine: 'DeepSeek AI' };
  }
  if (s.includes('grok') || ref.includes('grok.com') || ref.includes('x.ai')) {
    return { channel: 'geo', engine: 'Grok AI' };
  }
  if (s.includes('kimi') || ref.includes('kimi.moonshot.') || ref.includes('kimi.ai') || ref.includes('kimi.com')) {
    return { channel: 'geo', engine: 'Kimi AI' };
  }
  if (s.includes('doubao') || ref.includes('doubao.')) {
    return { channel: 'geo', engine: 'Doubao AI' };
  }
  if (s.includes('yuanbao') || ref.includes('yuanbao.tencent.')) {
    return { channel: 'geo', engine: 'Tencent Yuanbao' };
  }
  if (s === 'meta ai' || ref.includes('meta.ai')) {
    return { channel: 'geo', engine: 'Meta AI' };
  }
  if (s.includes('you.com') || ref.includes('you.com')) {
    return { channel: 'geo', engine: 'You.com AI' };
  }
  if (s.includes('phind') || ref.includes('phind.com')) {
    return { channel: 'geo', engine: 'Phind AI' };
  }
  if (s === 'poe ai' || ref.includes('poe.com')) {
    return { channel: 'geo', engine: 'Poe AI' };
  }

  // SEO: Traditional Organic Search Engines
  if (
    (s.includes('google') && !s.includes('gemini') && !s.includes('mail')) ||
    (ref.includes('google.') && !ref.includes('mail.google.') && !ref.includes('gemini.google.'))
  ) {
    return { channel: 'seo', engine: 'Google Search' };
  }
  if (s.includes('bing') || ref.includes('bing.')) {
    return { channel: 'seo', engine: 'Bing Search' };
  }
  if (s.includes('yahoo') || ref.includes('yahoo.')) {
    return { channel: 'seo', engine: 'Yahoo Search' };
  }
  if (s.includes('duckduckgo') || ref.includes('duckduckgo.')) {
    return { channel: 'seo', engine: 'DuckDuckGo' };
  }
  if (s.includes('brave') || ref.includes('search.brave.')) {
    return { channel: 'seo', engine: 'Brave Search' };
  }
  if (s.includes('yandex') || ref.includes('yandex.') || ref.includes('ya.ru')) {
    return { channel: 'seo', engine: 'Yandex Search' };
  }
  if (s.includes('baidu') || ref.includes('baidu.')) {
    return { channel: 'seo', engine: 'Baidu Search' };
  }
  if (s.includes('sogou') || ref.includes('sogou.')) {
    return { channel: 'seo', engine: 'Sogou Search' };
  }
  if (s.includes('360 search') || ref.includes('so.com')) {
    return { channel: 'seo', engine: '360 Search' };
  }
  if (s.includes('ecosia') || ref.includes('ecosia.')) {
    return { channel: 'seo', engine: 'Ecosia Search' };
  }
  if (s.includes('naver') || ref.includes('naver.')) {
    return { channel: 'seo', engine: 'Naver Search' };
  }
  if (s.includes('startpage') || ref.includes('startpage.')) {
    return { channel: 'seo', engine: 'Startpage Search' };
  }
  if (s.includes('qwant') || ref.includes('qwant.')) {
    return { channel: 'seo', engine: 'Qwant Search' };
  }

  return { channel: 'other', engine: src || 'Direct' };
}

function buildTimeBuckets(range: TimeRange, now: number): Array<{ key: string; label: string; start: number; end: number }> {
  const buckets: Array<{ key: string; label: string; start: number; end: number }> = [];

  if (range === 'today') {
    const endHour = new Date(now);
    endHour.setMinutes(0, 0, 0);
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
  const windowMs = RANGE_MS[range];
  const since = now - windowMs;
  const prevSince = since - windowMs;
  const thirtyMinAgo = now - 30 * 60 * 1000;
  const fiveMinAgo = now - 5 * 60 * 1000;

  try {
    const db = env.ANALYTICS_DB;

    const [
      summaryRow,
      prevRow,
      inquiriesRow,
      countriesCountRow,
      rt30Row,
      rt5Row,
      rtRows,
      trendRows,
      prevSourceRows,
      countryRows,
      cityRows,
      pageRows,
      sourceRows,
      deviceRows,
      recentRows,
    ] = await Promise.all([
      db
        .prepare(
          `SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?`
        )
        .bind(since)
        .first<{ views: number; visitors: number }>(),

      db
        .prepare(
          `SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
           FROM page_views WHERE event_type = 'pageview' AND ts >= ? AND ts < ?`
        )
        .bind(prevSince, since)
        .first<{ views: number; visitors: number }>(),

      db
        .prepare(
          `SELECT COUNT(*) AS clicks
           FROM page_views WHERE event_type != 'pageview' AND ts >= ?`
        )
        .bind(since)
        .first<{ clicks: number }>(),

      db
        .prepare(
          `SELECT COUNT(DISTINCT country) AS cnt
           FROM page_views WHERE event_type = 'pageview' AND ts >= ? AND country != 'XX'`
        )
        .bind(since)
        .first<{ cnt: number }>(),

      db
        .prepare(
          `SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?`
        )
        .bind(thirtyMinAgo)
        .first<{ views: number; visitors: number }>(),

      db
        .prepare(
          `SELECT COUNT(DISTINCT visitor_hash) AS visitors
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?`
        )
        .bind(fiveMinAgo)
        .first<{ visitors: number }>(),

      db
        .prepare(
          `SELECT ts, country, city, lat, lng, path, visitor_hash
           FROM page_views WHERE event_type = 'pageview' AND ts >= ? ORDER BY ts DESC LIMIT 400`
        )
        .bind(thirtyMinAgo)
        .all<{
          ts: number;
          country: string;
          city: string;
          lat: number | null;
          lng: number | null;
          path: string;
          visitor_hash: string;
        }>(),

      db
        .prepare(
          `SELECT ts, visitor_hash, source, referrer, path, title
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?`
        )
        .bind(since)
        .all<{
          ts: number;
          visitor_hash: string;
          source: string;
          referrer: string;
          path: string;
          title: string;
        }>(),

      db
        .prepare(
          `SELECT source, referrer, COUNT(*) AS views
           FROM page_views WHERE event_type = 'pageview' AND ts >= ? AND ts < ?
           GROUP BY source, referrer`
        )
        .bind(prevSince, since)
        .all<{ source: string; referrer: string; views: number }>(),

      db
        .prepare(
          `SELECT country AS code, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?
           GROUP BY country ORDER BY views DESC LIMIT 30`
        )
        .bind(since)
        .all<{ code: string; views: number; visitors: number }>(),

      db
        .prepare(
          `SELECT country, COALESCE(NULLIF(city, ''), country) AS city,
                  AVG(lat) AS lat, AVG(lng) AS lng,
                  COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
           FROM page_views
           WHERE event_type = 'pageview' AND ts >= ? AND lat IS NOT NULL AND lng IS NOT NULL
           GROUP BY country, COALESCE(NULLIF(city, ''), country)
           ORDER BY views DESC LIMIT 45`
        )
        .bind(since)
        .all<{
          country: string;
          city: string;
          lat: number;
          lng: number;
          views: number;
          visitors: number;
        }>(),

      db
        .prepare(
          `SELECT path, MAX(title) AS title, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?
           GROUP BY path ORDER BY views DESC LIMIT 12`
        )
        .bind(since)
        .all<{ path: string; title: string; views: number; visitors: number }>(),

      db
        .prepare(
          `SELECT source, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS visitors
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?
           GROUP BY source ORDER BY views DESC LIMIT 10`
        )
        .bind(since)
        .all<{ source: string; views: number; visitors: number }>(),

      db
        .prepare(
          `SELECT device, COUNT(*) AS views
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?
           GROUP BY device`
        )
        .bind(since)
        .all<{ device: string; views: number }>(),

      db
        .prepare(
          `SELECT ts, path, country, city, source, device, event_type
           FROM page_views ORDER BY ts DESC LIMIT 25`
        )
        .all<{
          ts: number;
          path: string;
          country: string;
          city: string;
          source: string;
          device: string;
          event_type: string;
        }>(),
    ]);

    const totalViews = Number(summaryRow?.views || 0);
    const uniqueVisitors = Number(summaryRow?.visitors || 0);

    // Build 30-minute per-minute histogram
    const perMinuteCounts = new Array<number>(30).fill(0);
    const activeLocMap = new Map<
      string,
      { country: string; city: string; lat: number; lng: number; count: number; lastPath: string; secondsAgo: number }
    >();

    for (const row of rtRows.results || []) {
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

    // Aggregate trend buckets + SEO & GEO Search Acquisition
    const buckets = buildTimeBuckets(range, now);
    const bucketSets = buckets.map(() => ({
      views: 0,
      visitors: new Set<string>(),
      seoViews: 0,
      geoViews: 0,
    }));

    let seoViews = 0;
    const seoVisitorSet = new Set<string>();
    let geoViews = 0;
    const geoVisitorSet = new Set<string>();
    const seoEngineMap = new Map<string, { views: number; visitors: Set<string> }>();
    const geoEngineMap = new Map<string, { views: number; visitors: Set<string> }>();
    const searchLandingMap = new Map<string, { title: string; seoViews: number; geoViews: number }>();

    for (const row of trendRows.results || []) {
      const { channel, engine } = classifySearchChannel(row.source, row.referrer);

      for (let i = 0; i < buckets.length; i++) {
        if (row.ts >= buckets[i].start && row.ts < buckets[i].end) {
          bucketSets[i].views += 1;
          bucketSets[i].visitors.add(row.visitor_hash);
          if (channel === 'seo') bucketSets[i].seoViews += 1;
          if (channel === 'geo') bucketSets[i].geoViews += 1;
          break;
        }
      }

      if (channel === 'seo') {
        seoViews += 1;
        seoVisitorSet.add(row.visitor_hash);
        const existing = seoEngineMap.get(engine) || { views: 0, visitors: new Set<string>() };
        existing.views += 1;
        existing.visitors.add(row.visitor_hash);
        seoEngineMap.set(engine, existing);
      } else if (channel === 'geo') {
        geoViews += 1;
        geoVisitorSet.add(row.visitor_hash);
        const existing = geoEngineMap.get(engine) || { views: 0, visitors: new Set<string>() };
        existing.views += 1;
        existing.visitors.add(row.visitor_hash);
        geoEngineMap.set(engine, existing);
      }

      if (channel === 'seo' || channel === 'geo') {
        const lp = searchLandingMap.get(row.path) || {
          title: row.title || row.path,
          seoViews: 0,
          geoViews: 0,
        };
        if (channel === 'seo') lp.seoViews += 1;
        else lp.geoViews += 1;
        if (!lp.title && row.title) lp.title = row.title;
        searchLandingMap.set(row.path, lp);
      }
    }

    let prevSeoViews = 0;
    let prevGeoViews = 0;
    for (const row of prevSourceRows.results || []) {
      const { channel } = classifySearchChannel(row.source, row.referrer);
      const count = Number(row.views || 0);
      if (channel === 'seo') prevSeoViews += count;
      else if (channel === 'geo') prevGeoViews += count;
    }

    const seoEngines = Array.from(seoEngineMap.entries())
      .map(([engine, info]) => ({
        engine,
        channel: 'seo' as const,
        views: info.views,
        visitors: info.visitors.size,
        shareOfTotal: totalViews > 0 ? Number(((info.views / totalViews) * 100).toFixed(1)) : 0,
        shareOfChannel: seoViews > 0 ? Number(((info.views / seoViews) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.views - a.views);

    const geoEngines = Array.from(geoEngineMap.entries())
      .map(([engine, info]) => ({
        engine,
        channel: 'geo' as const,
        views: info.views,
        visitors: info.visitors.size,
        shareOfTotal: totalViews > 0 ? Number(((info.views / totalViews) * 100).toFixed(1)) : 0,
        shareOfChannel: geoViews > 0 ? Number(((info.views / geoViews) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.views - a.views);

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
        visitors: seoVisitorSet.size,
        prevViews: prevSeoViews,
        share: totalViews > 0 ? Number(((seoViews / totalViews) * 100).toFixed(1)) : 0,
        engines: seoEngines,
      },
      geo: {
        views: geoViews,
        visitors: geoVisitorSet.size,
        prevViews: prevGeoViews,
        share: totalViews > 0 ? Number(((geoViews / totalViews) * 100).toFixed(1)) : 0,
        engines: geoEngines,
      },
      combinedSearchViews,
      combinedSearchShare: totalViews > 0 ? Number(((combinedSearchViews / totalViews) * 100).toFixed(1)) : 0,
      trend: buckets.map((b, i) => ({
        dateKey: b.key,
        label: b.label,
        seoViews: bucketSets[i].seoViews,
        geoViews: bucketSets[i].geoViews,
      })),
      topLandingPages: searchTopLandingPages,
    };

    const trend = buckets.map((b, i) => ({
      dateKey: b.key,
      label: b.label,
      views: bucketSets[i].views,
      visitors: bucketSets[i].visitors.size,
    }));

    const devices = { desktop: 0, mobile: 0, tablet: 0 };
    for (const d of deviceRows.results || []) {
      if (d.device === 'desktop' || d.device === 'mobile' || d.device === 'tablet') {
        devices[d.device] = Number(d.views || 0);
      }
    }

    return jsonResponse({
      mode: 'live',
      range,
      generatedAt: new Date(now).toISOString(),
      summary: {
        totalViews,
        uniqueVisitors,
        prevViews: Number(prevRow?.views || 0),
        prevVisitors: Number(prevRow?.visitors || 0),
        inquiryClicks: Number(inquiriesRow?.clicks || 0),
        countriesCount: Number(countriesCountRow?.cnt || 0),
        avgPagesPerVisitor: uniqueVisitors > 0 ? Number((totalViews / uniqueVisitors).toFixed(2)) : 0,
      },
      realtime: {
        active30m: Number(rt30Row?.visitors || 0),
        active5m: Number(rt5Row?.visitors || 0),
        views30m: Number(rt30Row?.views || 0),
        perMinute,
        activeLocations: Array.from(activeLocMap.values()).slice(0, 20),
      },
      trend,
      countries: (countryRows.results || []).map((r) => ({
        code: r.code,
        views: Number(r.views),
        visitors: Number(r.visitors),
        share: totalViews > 0 ? Number(((Number(r.views) / totalViews) * 100).toFixed(1)) : 0,
      })),
      cities: (cityRows.results || []).map((r) => ({
        country: r.country,
        city: r.city,
        lat: Number(r.lat),
        lng: Number(r.lng),
        views: Number(r.views),
        visitors: Number(r.visitors),
      })),
      topPages: (pageRows.results || []).map((r) => ({
        path: r.path,
        title: r.title || r.path,
        views: Number(r.views),
        visitors: Number(r.visitors),
        share: totalViews > 0 ? Number(((Number(r.views) / totalViews) * 100).toFixed(1)) : 0,
      })),
      sources: (sourceRows.results || []).map((r) => ({
        source: r.source,
        views: Number(r.views),
        visitors: Number(r.visitors),
        share: totalViews > 0 ? Number(((Number(r.views) / totalViews) * 100).toFixed(1)) : 0,
      })),
      searchAcquisition,
      devices,
      recentEvents: (recentRows.results || []).map((r) => ({
        ts: Number(r.ts),
        path: r.path,
        country: r.country,
        city: r.city || r.country,
        source: r.source,
        device: r.device,
        eventType: r.event_type,
      })),
    });
  } catch (err) {
    return jsonResponse({ error: 'QUERY_FAILED', message: String(err) }, 500);
  }
};
