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
    },
  });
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
  if (!token || token !== expectedPassword) {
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
          `SELECT ts, visitor_hash
           FROM page_views WHERE event_type = 'pageview' AND ts >= ?`
        )
        .bind(since)
        .all<{ ts: number; visitor_hash: string }>(),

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

    // Aggregate trend buckets
    const buckets = buildTimeBuckets(range, now);
    const bucketSets = buckets.map(() => ({ views: 0, visitors: new Set<string>() }));
    for (const row of trendRows.results || []) {
      for (let i = 0; i < buckets.length; i++) {
        if (row.ts >= buckets[i].start && row.ts < buckets[i].end) {
          bucketSets[i].views += 1;
          bucketSets[i].visitors.add(row.visitor_hash);
          break;
        }
      }
    }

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
