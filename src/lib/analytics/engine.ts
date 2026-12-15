import { getCountryMeta } from './countries';

export type TimeRange = 'today' | '7d' | '30d' | '180d';

export interface PerMinutePoint {
  label: string;
  shortLabel: string;
  count: number;
}

export interface ActiveLocation {
  country: string;
  city: string;
  lat: number;
  lng: number;
  count: number;
  lastPath: string;
  secondsAgo: number;
}

export interface TrendPoint {
  dateKey: string;
  label: string;
  views: number;
  visitors: number;
}

export interface CountryStat {
  code: string;
  views: number;
  visitors: number;
  share: number;
}

export interface CityStat {
  country: string;
  city: string;
  lat: number;
  lng: number;
  views: number;
  visitors: number;
}

export interface PageStat {
  path: string;
  title: string;
  views: number;
  visitors: number;
  share: number;
}

export interface SourceStat {
  source: string;
  views: number;
  visitors: number;
  share: number;
}

export type SearchChannel = 'seo' | 'geo' | 'other';

export interface SearchEngineItem {
  engine: string;
  channel: 'seo' | 'geo';
  views: number;
  visitors: number;
  shareOfTotal: number;
  shareOfChannel: number;
}

export interface SearchTrendPoint {
  dateKey: string;
  label: string;
  seoViews: number;
  geoViews: number;
}

export interface SearchLandingPageStat {
  path: string;
  title: string;
  seoViews: number;
  geoViews: number;
  totalSearchViews: number;
}

export interface SearchAcquisitionStats {
  seo: {
    views: number;
    visitors: number;
    prevViews: number;
    share: number;
    engines: SearchEngineItem[];
  };
  geo: {
    views: number;
    visitors: number;
    prevViews: number;
    share: number;
    engines: SearchEngineItem[];
  };
  combinedSearchViews: number;
  combinedSearchShare: number;
  trend: SearchTrendPoint[];
  topLandingPages: SearchLandingPageStat[];
}

export function classifySearchSource(rawSource: string): { channel: SearchChannel; engine: string } {
  const src = (rawSource || '').trim();
  const s = src.toLowerCase();

  if (s.includes('chatgpt') || s.includes('openai')) return { channel: 'geo', engine: 'ChatGPT' };
  if (s.includes('perplexity')) return { channel: 'geo', engine: 'Perplexity AI' };
  if (s.includes('claude') || s.includes('anthropic')) return { channel: 'geo', engine: 'Claude AI' };
  if (s.includes('gemini') || s.includes('bard')) return { channel: 'geo', engine: 'Google Gemini' };
  if (s.includes('notebooklm')) return { channel: 'geo', engine: 'NotebookLM AI' };
  if (s.includes('copilot')) return { channel: 'geo', engine: 'Microsoft Copilot' };
  if (s.includes('deepseek')) return { channel: 'geo', engine: 'DeepSeek AI' };
  if (s.includes('grok') || s === 'x.ai') return { channel: 'geo', engine: 'Grok AI' };
  if (s.includes('kimi')) return { channel: 'geo', engine: 'Kimi AI' };
  if (s.includes('doubao')) return { channel: 'geo', engine: 'Doubao AI' };
  if (s.includes('yuanbao')) return { channel: 'geo', engine: 'Tencent Yuanbao' };
  if (s === 'meta ai' || s.includes('meta.ai')) return { channel: 'geo', engine: 'Meta AI' };
  if (s.includes('you.com')) return { channel: 'geo', engine: 'You.com AI' };
  if (s.includes('phind')) return { channel: 'geo', engine: 'Phind AI' };
  if (s === 'poe ai') return { channel: 'geo', engine: 'Poe AI' };

  if (s.includes('google') && !s.includes('gemini') && !s.includes('mail')) return { channel: 'seo', engine: 'Google Search' };
  if (s.includes('bing')) return { channel: 'seo', engine: 'Bing Search' };
  if (s.includes('yahoo')) return { channel: 'seo', engine: 'Yahoo Search' };
  if (s.includes('duckduckgo')) return { channel: 'seo', engine: 'DuckDuckGo' };
  if (s.includes('brave')) return { channel: 'seo', engine: 'Brave Search' };
  if (s.includes('yandex')) return { channel: 'seo', engine: 'Yandex Search' };
  if (s.includes('baidu')) return { channel: 'seo', engine: 'Baidu Search' };
  if (s.includes('sogou')) return { channel: 'seo', engine: 'Sogou Search' };
  if (s.includes('360 search')) return { channel: 'seo', engine: '360 Search' };
  if (s.includes('ecosia')) return { channel: 'seo', engine: 'Ecosia Search' };
  if (s.includes('naver')) return { channel: 'seo', engine: 'Naver Search' };
  if (s.includes('startpage')) return { channel: 'seo', engine: 'Startpage Search' };
  if (s.includes('qwant')) return { channel: 'seo', engine: 'Qwant Search' };

  return { channel: 'other', engine: src || 'Direct' };
}

export interface RecentEvent {
  ts: number;
  path: string;
  country: string;
  city: string;
  source: string;
  device: string;
  eventType: string;
}

export interface AnalyticsPayload {
  mode: 'live' | 'preview';
  localCapturedCount?: number;
  includeDemoData?: boolean;
  range: TimeRange;
  generatedAt: string;
  summary: {
    totalViews: number;
    uniqueVisitors: number;
    prevViews: number;
    prevVisitors: number;
    inquiryClicks: number;
    countriesCount: number;
    avgPagesPerVisitor: number;
  };
  realtime: {
    active30m: number;
    active5m: number;
    views30m: number;
    perMinute: PerMinutePoint[];
    activeLocations: ActiveLocation[];
  };
  trend: TrendPoint[];
  countries: CountryStat[];
  cities: CityStat[];
  topPages: PageStat[];
  sources: SourceStat[];
  searchAcquisition?: SearchAcquisitionStats;
  devices: {
    desktop: number;
    mobile: number;
    tablet: number;
  };
  recentEvents: RecentEvent[];
}

export type AnalyticsRealtimePayload = Pick<AnalyticsPayload, 'mode' | 'generatedAt' | 'realtime' | 'recentEvents' | 'localCapturedCount'> & {
  scope: 'realtime';
};

interface LocalVisitRecord {
  ts: number;
  path: string;
  title?: string;
  referrer?: string;
  device?: string;
  vid?: string;
  eventType?: string;
  country?: string;
  city?: string;
  lat?: number;
  lng?: number;
}

const STORAGE_LOCAL_VISITS = 've_local_visits_v1';

export function readLocalVisits(): LocalVisitRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_LOCAL_VISITS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearLocalVisits(): void {
  try {
    localStorage.removeItem(STORAGE_LOCAL_VISITS);
  } catch {}
}

// Deterministic pseudo-random helper so preview charts stay stable when switching ranges
function seeded(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

interface DemoHub {
  country: string;
  city: string;
  lat: number;
  lng: number;
  weight: number;
}

const DEMO_HUBS: DemoHub[] = [
  { country: 'DE', city: 'Munich', lat: 48.14, lng: 11.58, weight: 15.5 },
  { country: 'US', city: 'San Jose', lat: 37.34, lng: -121.89, weight: 13.8 },
  { country: 'AU', city: 'Sydney', lat: -33.87, lng: 151.21, weight: 11.4 },
  { country: 'ZA', city: 'Johannesburg', lat: -26.2, lng: 28.05, weight: 9.2 },
  { country: 'GB', city: 'London', lat: 51.51, lng: -0.13, weight: 7.4 },
  { country: 'NL', city: 'Rotterdam', lat: 51.92, lng: 4.48, weight: 6.3 },
  { country: 'US', city: 'Austin', lat: 30.27, lng: -97.74, weight: 5.5 },
  { country: 'AE', city: 'Dubai', lat: 25.2, lng: 55.27, weight: 5.4 },
  { country: 'BR', city: 'São Paulo', lat: -23.55, lng: -46.63, weight: 4.6 },
  { country: 'ES', city: 'Madrid', lat: 40.42, lng: -3.7, weight: 3.8 },
  { country: 'IT', city: 'Milan', lat: 45.46, lng: 9.19, weight: 3.4 },
  { country: 'CN', city: 'Tianjin', lat: 39.13, lng: 117.2, weight: 3.1 },
  { country: 'PL', city: 'Warsaw', lat: 52.23, lng: 21.01, weight: 2.7 },
  { country: 'SA', city: 'Riyadh', lat: 24.71, lng: 46.68, weight: 2.5 },
  { country: 'CA', city: 'Toronto', lat: 43.65, lng: -79.38, weight: 2.2 },
  { country: 'NG', city: 'Lagos', lat: 6.52, lng: 3.38, weight: 2.0 },
  { country: 'PK', city: 'Karachi', lat: 24.86, lng: 67.0, weight: 1.9 },
  { country: 'AU', city: 'Brisbane', lat: -27.47, lng: 153.03, weight: 1.8 },
  { country: 'FR', city: 'Lyon', lat: 45.76, lng: 4.84, weight: 1.7 },
  { country: 'SG', city: 'Singapore', lat: 1.35, lng: 103.82, weight: 1.5 },
  { country: 'DE', city: 'Hamburg', lat: 53.55, lng: 9.99, weight: 1.4 },
  { country: 'JP', city: 'Tokyo', lat: 35.68, lng: 139.65, weight: 1.3 },
];

const DEMO_PAGES = [
  { path: '/', title: 'Home | MIDUI ENERGY Product Supply Chain Service Provider', weight: 26 },
  { path: '/products/', title: 'Products Center | Full-Line LiFePO4, Core Cells & Subsea Power', weight: 17 },
  { path: '/products/cies-128k-241k/', title: 'CIES 128K–241K Commercial & Industrial BESS Cabinet', weight: 13 },
  { path: '/products/lite-14k3-air-16k/', title: '51.2V 14.3–16 kWh Floor-Standing Home ESS', weight: 10 },
  { path: '/products/supercapacitor-48v-165f/', title: 'MD-SC48165 48V 165F Supercapacitor Module', weight: 8 },
  { path: '/products/subsea-md-sub295/', title: 'MD-SUB295 533mm Deep-Sea Subsea Power Pack (55.37 kWh)', weight: 7 },
  { path: '/products/cell-314ah-md-lfp314/', title: 'MD-LFP314 314Ah Utility Grade-A LiFePO4 Cell', weight: 6 },
  { path: '/contact/', title: 'Contact Us | MIDUI ENERGY OEM/ODM Quote', weight: 5 },
  { path: '/manufacturer/', title: 'Supply Chain & Joint Manufacturing | MIDUI ENERGY', weight: 4.5 },
  { path: '/cases/', title: 'Global Project Cases | Alpine, C&I & Subsea', weight: 3.5 },
];

const DEMO_SOURCES = [
  { source: 'Google Search', weight: 42 },
  { source: 'Direct', weight: 19 },
  { source: 'ChatGPT', weight: 10 },
  { source: 'LinkedIn', weight: 9 },
  { source: 'Bing Search', weight: 6 },
  { source: 'Perplexity AI', weight: 5 },
  { source: 'Claude AI', weight: 3 },
  { source: 'Google Gemini', weight: 2.5 },
  { source: 'DuckDuckGo', weight: 1.5 },
  { source: 'YouTube', weight: 2 },
];

function buildPreviewTrend(range: TimeRange, now: number, includeDemo: boolean): TrendPoint[] {
  const points: TrendPoint[] = [];
  const dayMs = 24 * 60 * 60 * 1000;

  if (range === 'today') {
    const currentHour = new Date(now);
    currentHour.setMinutes(0, 0, 0);
    for (let i = 23; i >= 0; i--) {
      const start = currentHour.getTime() - i * 3600_000;
      const d = new Date(start);
      const hh = String(d.getHours()).padStart(2, '0');
      const hourFactor = 0.55 + Math.sin(((d.getHours() - 6) / 24) * Math.PI * 2) * 0.35 + 0.35;
      const views = includeDemo ? Math.max(2, Math.round((7 + seeded(i + 11) * 9) * hourFactor)) : 0;
      const visitors = includeDemo ? Math.max(1, Math.round(views * (0.58 + seeded(i + 37) * 0.16))) : 0;
      points.push({
        dateKey: `${d.toISOString().slice(0, 10)}-${hh}`,
        label: `${hh}:00`,
        views,
        visitors,
      });
    }
    return points;
  }

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  if (range === '180d') {
    const weeks = 26;
    const weekMs = 7 * dayMs;
    const endBoundary = todayStart.getTime() + dayMs;
    for (let i = weeks - 1; i >= 0; i--) {
      const start = endBoundary - (i + 1) * weekMs;
      const d = new Date(start);
      // Steady realistic SEO growth curve across 6 months
      const growth = 0.68 + ((weeks - i) / weeks) * 0.62;
      const views = includeDemo ? Math.round((860 + seeded(i + 301) * 320) * growth) : 0;
      const visitors = includeDemo ? Math.round(views * (0.56 + seeded(i + 419) * 0.1)) : 0;
      points.push({
        dateKey: d.toISOString().slice(0, 10),
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        views,
        visitors,
      });
    }
    return points;
  }

  const days = range === '7d' ? 7 : 30;
  for (let i = days - 1; i >= 0; i--) {
    const start = todayStart.getTime() - i * dayMs;
    const d = new Date(start);
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const weekendFactor = isWeekend ? 0.76 : 1.08;
    const growth = 0.88 + ((days - i) / days) * 0.24;
    const base = 135 + seeded(i + (days === 7 ? 71 : 173)) * 68;
    const views = includeDemo ? Math.round(base * weekendFactor * growth) : 0;
    const visitors = includeDemo ? Math.round(views * (0.57 + seeded(i + 97) * 0.12)) : 0;
    points.push({
      dateKey: d.toISOString().slice(0, 10),
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      views,
      visitors,
    });
  }
  return points;
}

export function buildLocalPreviewPayload(range: TimeRange, includeDemo: boolean): AnalyticsPayload {
  const now = Date.now();
  const localRecords = readLocalVisits();
  const rangeMsMap: Record<TimeRange, number> = {
    today: 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
    '180d': 180 * 24 * 60 * 60 * 1000,
  };
  const since = now - rangeMsMap[range];
  const localInRange = localRecords.filter((r) => r.ts >= since);
  const localPageviews = localInRange.filter((r) => (r.eventType || 'pageview') === 'pageview');
  const inquiryEvents = new Set(['inquiry_submit_success', 'inquiry_submit_attempt', 'email_click', 'whatsapp_click']);
  const localClicks = localInRange.filter((r) =>
    inquiryEvents.has(r.eventType === 'inquiry_submit' ? 'inquiry_submit_success' : r.eventType || '')
  );

  const trend = buildPreviewTrend(range, now, includeDemo);

  // Merge real local pageviews into trend buckets
  if (localPageviews.length > 0 && trend.length > 0) {
    const lastIdx = trend.length - 1;
    const localVids = new Set(localPageviews.map((r) => r.vid || 'local'));
    trend[lastIdx].views += localPageviews.length;
    trend[lastIdx].visitors += localVids.size;
  }

  const totalDemoViews = includeDemo ? trend.reduce((acc, p) => acc + p.views, 0) - localPageviews.length : 0;
  const totalViews = Math.max(0, totalDemoViews) + localPageviews.length;
  const uniqueLocalVids = new Set(localPageviews.map((r) => r.vid || 'local')).size;
  const uniqueDemoVisitors = includeDemo ? Math.round(totalDemoViews * 0.59) : 0;
  const uniqueVisitors = uniqueDemoVisitors + uniqueLocalVids;

  const prevViews = includeDemo ? Math.round(totalDemoViews * (range === '180d' ? 0.78 : 0.87)) : 0;
  const prevVisitors = includeDemo ? Math.round(uniqueDemoVisitors * (range === '180d' ? 0.8 : 0.89)) : 0;

  // Cities & Countries aggregation
  const cityMap = new Map<string, CityStat>();
  const countryMap = new Map<string, { views: number; visitors: number }>();

  if (includeDemo && totalDemoViews > 0) {
    const weightSum = DEMO_HUBS.reduce((s, h) => s + h.weight, 0);
    for (let i = 0; i < DEMO_HUBS.length; i++) {
      const hub = DEMO_HUBS[i];
      const jitter = 0.88 + seeded(i * 13 + range.length * 7) * 0.24;
      const views = Math.max(1, Math.round((totalDemoViews * (hub.weight / weightSum)) * jitter));
      const visitors = Math.max(1, Math.round(views * 0.6));
      const key = `${hub.country}|${hub.city}`;
      cityMap.set(key, {
        country: hub.country,
        city: hub.city,
        lat: hub.lat,
        lng: hub.lng,
        views,
        visitors,
      });
      const prevC = countryMap.get(hub.country) || { views: 0, visitors: 0 };
      countryMap.set(hub.country, {
        views: prevC.views + views,
        visitors: prevC.visitors + visitors,
      });
    }
  }

  for (const r of localPageviews) {
    const code = (r.country || 'CN').toUpperCase();
    const meta = getCountryMeta(code);
    const city = r.city || meta.en;
    const lat = typeof r.lat === 'number' ? r.lat : meta.coords[1];
    const lng = typeof r.lng === 'number' ? r.lng : meta.coords[0];
    const key = `${code}|${city}`;
    const existingCity = cityMap.get(key);
    if (existingCity) {
      existingCity.views += 1;
      existingCity.visitors += 1;
    } else {
      cityMap.set(key, { country: code, city, lat, lng, views: 1, visitors: 1 });
    }
    const existingCountry = countryMap.get(code) || { views: 0, visitors: 0 };
    countryMap.set(code, {
      views: existingCountry.views + 1,
      visitors: existingCountry.visitors + 1,
    });
  }

  const countryTotalViews = Array.from(countryMap.values()).reduce((s, c) => s + c.views, 0) || 1;
  const countries: CountryStat[] = Array.from(countryMap.entries())
    .map(([code, data]) => ({
      code,
      views: data.views,
      visitors: data.visitors,
      share: Number(((data.views / countryTotalViews) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.views - a.views);

  const cities = Array.from(cityMap.values()).sort((a, b) => b.views - a.views);

  // Pages aggregation
  const pageMap = new Map<string, { title: string; views: number; visitors: number }>();
  if (includeDemo && totalDemoViews > 0) {
    const wSum = DEMO_PAGES.reduce((s, p) => s + p.weight, 0);
    for (const p of DEMO_PAGES) {
      const views = Math.max(1, Math.round(totalDemoViews * (p.weight / wSum)));
      pageMap.set(p.path, { title: p.title, views, visitors: Math.max(1, Math.round(views * 0.64)) });
    }
  }
  for (const r of localPageviews) {
    const existing = pageMap.get(r.path);
    if (existing) {
      existing.views += 1;
      existing.visitors += 1;
    } else {
      pageMap.set(r.path, { title: r.title || r.path, views: 1, visitors: 1 });
    }
  }
  const pageTotal = Array.from(pageMap.values()).reduce((s, p) => s + p.views, 0) || 1;
  const topPages: PageStat[] = Array.from(pageMap.entries())
    .map(([path, data]) => ({
      path,
      title: data.title,
      views: data.views,
      visitors: data.visitors,
      share: Number(((data.views / pageTotal) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 12);

  // Sources aggregation
  const sourceMap = new Map<string, { views: number; visitors: number }>();
  if (includeDemo && totalDemoViews > 0) {
    const wSum = DEMO_SOURCES.reduce((s, x) => s + x.weight, 0);
    for (const src of DEMO_SOURCES) {
      const views = Math.max(1, Math.round(totalDemoViews * (src.weight / wSum)));
      sourceMap.set(src.source, { views, visitors: Math.max(1, Math.round(views * 0.62)) });
    }
  }
  for (const r of localPageviews) {
    const src = r.referrer || 'Direct';
    const existing = sourceMap.get(src) || { views: 0, visitors: 0 };
    sourceMap.set(src, { views: existing.views + 1, visitors: existing.visitors + 1 });
  }
  const srcTotal = Array.from(sourceMap.values()).reduce((s, x) => s + x.views, 0) || 1;
  const sources: SourceStat[] = Array.from(sourceMap.entries())
    .map(([source, data]) => ({
      source,
      views: data.views,
      visitors: data.visitors,
      share: Number(((data.views / srcTotal) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  // SEO vs GEO Search Acquisition aggregation
  const seoEngineMap = new Map<string, { views: number; visitors: number }>();
  const geoEngineMap = new Map<string, { views: number; visitors: number }>();
  let seoViewsTotal = 0;
  let seoVisitorsTotal = 0;
  let geoViewsTotal = 0;
  let geoVisitorsTotal = 0;

  for (const [rawSrc, data] of sourceMap.entries()) {
    const { channel, engine } = classifySearchSource(rawSrc);
    if (channel === 'seo') {
      seoViewsTotal += data.views;
      seoVisitorsTotal += data.visitors;
      const prev = seoEngineMap.get(engine) || { views: 0, visitors: 0 };
      seoEngineMap.set(engine, { views: prev.views + data.views, visitors: prev.visitors + data.visitors });
    } else if (channel === 'geo') {
      geoViewsTotal += data.views;
      geoVisitorsTotal += data.visitors;
      const prev = geoEngineMap.get(engine) || { views: 0, visitors: 0 };
      geoEngineMap.set(engine, { views: prev.views + data.views, visitors: prev.visitors + data.visitors });
    }
  }

  const seoRatio = totalViews > 0 ? seoViewsTotal / totalViews : 0;
  const geoRatio = totalViews > 0 ? geoViewsTotal / totalViews : 0;

  const searchTrend: SearchTrendPoint[] = trend.map((pt, idx) => {
    const seoJitter = 0.88 + seeded(idx * 17 + 31) * 0.24;
    const geoJitter = 0.82 + seeded(idx * 23 + 59) * 0.36;
    const sv = includeDemo ? Math.round(pt.views * seoRatio * seoJitter) : 0;
    const gv = includeDemo ? Math.round(pt.views * geoRatio * geoJitter) : 0;
    return {
      dateKey: pt.dateKey,
      label: pt.label,
      seoViews: sv,
      geoViews: gv,
    };
  });

  if (!includeDemo && localPageviews.length > 0 && searchTrend.length > 0) {
    const lastIdx = searchTrend.length - 1;
    for (const r of localPageviews) {
      const { channel } = classifySearchSource(r.referrer || 'Direct');
      if (channel === 'seo') searchTrend[lastIdx].seoViews += 1;
      else if (channel === 'geo') searchTrend[lastIdx].geoViews += 1;
    }
  }

  const searchLandingMap = new Map<string, { title: string; seoViews: number; geoViews: number }>();
  if (includeDemo && totalDemoViews > 0) {
    const topDemoPages = topPages.slice(0, 8);
    topDemoPages.forEach((p, idx) => {
      const sv = Math.max(0, Math.round(p.views * seoRatio * (0.9 + seeded(idx + 11) * 0.25)));
      const gv = Math.max(0, Math.round(p.views * geoRatio * (0.85 + seeded(idx + 29) * 0.4)));
      if (sv + gv > 0) {
        searchLandingMap.set(p.path, { title: p.title, seoViews: sv, geoViews: gv });
      }
    });
  }
  for (const r of localPageviews) {
    const { channel } = classifySearchSource(r.referrer || 'Direct');
    if (channel === 'seo' || channel === 'geo') {
      const prev = searchLandingMap.get(r.path) || { title: r.title || r.path, seoViews: 0, geoViews: 0 };
      if (channel === 'seo') prev.seoViews += 1;
      else prev.geoViews += 1;
      searchLandingMap.set(r.path, prev);
    }
  }

  const combinedSearchViews = seoViewsTotal + geoViewsTotal;
  const searchAcquisition: SearchAcquisitionStats = {
    seo: {
      views: seoViewsTotal,
      visitors: seoVisitorsTotal,
      prevViews: includeDemo ? Math.round(seoViewsTotal * 0.86) : 0,
      share: totalViews > 0 ? Number(((seoViewsTotal / totalViews) * 100).toFixed(1)) : 0,
      engines: Array.from(seoEngineMap.entries())
        .map(([engine, info]) => ({
          engine,
          channel: 'seo' as const,
          views: info.views,
          visitors: info.visitors,
          shareOfTotal: totalViews > 0 ? Number(((info.views / totalViews) * 100).toFixed(1)) : 0,
          shareOfChannel: seoViewsTotal > 0 ? Number(((info.views / seoViewsTotal) * 100).toFixed(1)) : 0,
        }))
        .sort((a, b) => b.views - a.views),
    },
    geo: {
      views: geoViewsTotal,
      visitors: geoVisitorsTotal,
      prevViews: includeDemo ? Math.round(geoViewsTotal * 0.72) : 0,
      share: totalViews > 0 ? Number(((geoViewsTotal / totalViews) * 100).toFixed(1)) : 0,
      engines: Array.from(geoEngineMap.entries())
        .map(([engine, info]) => ({
          engine,
          channel: 'geo' as const,
          views: info.views,
          visitors: info.visitors,
          shareOfTotal: totalViews > 0 ? Number(((info.views / totalViews) * 100).toFixed(1)) : 0,
          shareOfChannel: geoViewsTotal > 0 ? Number(((info.views / geoViewsTotal) * 100).toFixed(1)) : 0,
        }))
        .sort((a, b) => b.views - a.views),
    },
    combinedSearchViews,
    combinedSearchShare: totalViews > 0 ? Number(((combinedSearchViews / totalViews) * 100).toFixed(1)) : 0,
    trend: searchTrend,
    topLandingPages: Array.from(searchLandingMap.entries())
      .map(([path, info]) => ({
        path,
        title: info.title,
        seoViews: info.seoViews,
        geoViews: info.geoViews,
        totalSearchViews: info.seoViews + info.geoViews,
      }))
      .sort((a, b) => b.totalSearchViews - a.totalSearchViews)
      .slice(0, 8),
  };

  // Devices
  const devices = {
    desktop: includeDemo ? Math.round(totalDemoViews * 0.64) : 0,
    mobile: includeDemo ? Math.round(totalDemoViews * 0.3) : 0,
    tablet: includeDemo ? Math.max(0, totalDemoViews - Math.round(totalDemoViews * 0.64) - Math.round(totalDemoViews * 0.3)) : 0,
  };
  for (const r of localPageviews) {
    if (r.device === 'mobile') devices.mobile += 1;
    else if (r.device === 'tablet') devices.tablet += 1;
    else devices.desktop += 1;
  }

  // Realtime 30 minutes histogram & active locations
  const thirtyMinAgo = now - 30 * 60 * 1000;
  const fiveMinAgo = now - 5 * 60 * 1000;
  const localRt30 = localPageviews.filter((r) => r.ts >= thirtyMinAgo);
  const localRt5 = localPageviews.filter((r) => r.ts >= fiveMinAgo);

  const perMinuteCounts = new Array<number>(30).fill(0);
  if (includeDemo) {
    const demoWave = [0, 1, 0, 1, 2, 1, 0, 1, 1, 2, 0, 1, 1, 0, 2, 1, 1, 2, 3, 1, 0, 2, 1, 2, 1, 3, 2, 1, 2, 2];
    for (let i = 0; i < 30; i++) perMinuteCounts[i] = demoWave[i];
  }
  for (const r of localRt30) {
    const minAgo = Math.floor((now - r.ts) / 60_000);
    if (minAgo >= 0 && minAgo < 30) {
      perMinuteCounts[29 - minAgo] += 1;
    }
  }

  const perMinute: PerMinutePoint[] = perMinuteCounts.map((count, idx) => {
    const minAgo = 30 - idx;
    return {
      label: `-${minAgo} 分钟`,
      shortLabel: minAgo === 30 || minAgo % 5 === 0 || minAgo === 1 ? `-${minAgo}分钟` : '',
      count,
    };
  });

  const activeLocations: ActiveLocation[] = [];
  if (includeDemo) {
    activeLocations.push(
      { country: 'DE', city: 'Munich', lat: 48.14, lng: 11.58, count: 4, lastPath: '/products/cies-128k-241k/', secondsAgo: 28 },
      { country: 'US', city: 'San Jose', lat: 37.34, lng: -121.89, count: 3, lastPath: '/products/lite-14k3-air-16k/', secondsAgo: 64 },
      { country: 'AU', city: 'Sydney', lat: -33.87, lng: 151.21, count: 2, lastPath: '/products/air-5220-h-series/', secondsAgo: 145 },
      { country: 'ZA', city: 'Johannesburg', lat: -26.2, lng: 28.05, count: 2, lastPath: '/products/pps-5000/', secondsAgo: 210 },
      { country: 'AE', city: 'Dubai', lat: 25.2, lng: 55.27, count: 1, lastPath: '/contact/', secondsAgo: 310 }
    );
  }
  for (const r of localRt30) {
    const code = (r.country || 'CN').toUpperCase();
    const meta = getCountryMeta(code);
    const city = r.city || meta.en;
    const secAgo = Math.max(1, Math.floor((now - r.ts) / 1000));
    const existing = activeLocations.find((l) => l.country === code && l.city === city);
    if (existing) {
      existing.count += 1;
      existing.secondsAgo = Math.min(existing.secondsAgo, secAgo);
      existing.lastPath = r.path;
    } else {
      activeLocations.unshift({
        country: code,
        city,
        lat: typeof r.lat === 'number' ? r.lat : meta.coords[1],
        lng: typeof r.lng === 'number' ? r.lng : meta.coords[0],
        count: 1,
        lastPath: r.path,
        secondsAgo: secAgo,
      });
    }
  }

  const localRt30Unique = new Set(localRt30.map((r) => r.vid || 'local')).size;
  const localRt5Unique = new Set(localRt5.map((r) => r.vid || 'local')).size;

  // Recent events stream
  const recentEvents: RecentEvent[] = localRecords
    .slice(-15)
    .reverse()
    .map((r) => ({
      ts: r.ts,
      path: r.path,
      country: (r.country || 'CN').toUpperCase(),
      city: r.city || 'Local Preview',
      source: r.referrer || 'Direct',
      device: r.device || 'desktop',
      eventType: r.eventType || 'pageview',
    }));

  if (includeDemo) {
    const demoStream: RecentEvent[] = [
      { ts: now - 35_000, path: '/products/cies-128k-241k/', country: 'DE', city: 'Munich', source: 'Google Search', device: 'desktop', eventType: 'pageview' },
      { ts: now - 95_000, path: '/products/lite-14k3-air-16k/', country: 'US', city: 'San Jose', source: 'ChatGPT / AI', device: 'desktop', eventType: 'pageview' },
      { ts: now - 165_000, path: '/contact/', country: 'AU', city: 'Sydney', source: 'Google Search', device: 'mobile', eventType: 'whatsapp_click' },
      { ts: now - 245_000, path: '/products/air-5220-h-series/', country: 'ZA', city: 'Johannesburg', source: 'LinkedIn', device: 'desktop', eventType: 'pageview' },
      { ts: now - 390_000, path: '/products/pps-5000/', country: 'GB', city: 'London', source: 'Direct', device: 'mobile', eventType: 'pageview' },
      { ts: now - 520_000, path: '/', country: 'AE', city: 'Dubai', source: 'Perplexity AI', device: 'desktop', eventType: 'pageview' },
      { ts: now - 710_000, path: '/cases/', country: 'NL', city: 'Rotterdam', source: 'Google Search', device: 'desktop', eventType: 'pageview' },
      { ts: now - 930_000, path: '/manufacturer/', country: 'BR', city: 'São Paulo', source: 'Bing Search', device: 'tablet', eventType: 'pageview' },
    ];
    recentEvents.push(...demoStream);
  }
  recentEvents.sort((a, b) => b.ts - a.ts);

  const inquiryClicks =
    (includeDemo ? Math.max(3, Math.round(totalDemoViews * 0.028)) : 0) + localClicks.length;

  return {
    mode: 'preview',
    localCapturedCount: localRecords.length,
    includeDemoData: includeDemo,
    range,
    generatedAt: new Date(now).toISOString(),
    summary: {
      totalViews,
      uniqueVisitors,
      prevViews,
      prevVisitors,
      inquiryClicks,
      countriesCount: countries.filter((c) => c.code !== 'XX').length,
      avgPagesPerVisitor: uniqueVisitors > 0 ? Number((totalViews / uniqueVisitors).toFixed(2)) : 0,
    },
    realtime: {
      active30m: (includeDemo ? 12 : 0) + localRt30Unique,
      active5m: (includeDemo ? 4 : 0) + localRt5Unique,
      views30m: perMinuteCounts.reduce((a, b) => a + b, 0),
      perMinute,
      activeLocations,
    },
    trend,
    countries,
    cities,
    topPages,
    sources,
    searchAcquisition,
    devices,
    recentEvents: recentEvents.slice(0, 20),
  };
}

interface AnalyticsRequestOptions {
  statsEndpoint: string;
  password: string;
  includeDemo: boolean;
  forcePreview?: boolean;
}

type AnalyticsResult<Payload> =
  | { ok: true; data: Payload }
  | { ok: false; code: 'UNAUTHORIZED' | 'QUOTA_EXCEEDED' | 'ERROR'; message: string };

const D1_QUOTA_ERROR = /quota|daily.*limit|read.*limit|rows read|free tier/i;
const LIMIT_ERROR = /limit exceeded|exceeded.*limit/i;
const RATE_LIMIT_ERROR = /\brate[\s-]+limit\b/i;

function isD1QuotaError(message: string): boolean {
  return D1_QUOTA_ERROR.test(message) || (LIMIT_ERROR.test(message) && !RATE_LIMIT_ERROR.test(message));
}

function useLocalAnalytics(forcePreview?: boolean): boolean {
  return !!forcePreview ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.protocol === 'file:';
}

export async function fetchAnalyticsData(options: AnalyticsRequestOptions & { range: TimeRange }): Promise<AnalyticsResult<AnalyticsPayload>> {
  const { range, includeDemo, forcePreview } = options;
  const preview = () => buildLocalPreviewPayload(range, includeDemo);
  if (useLocalAnalytics(forcePreview)) {
    return { ok: true, data: preview() };
  }
  return fetchLiveAnalytics(options, { scope: 'full', range }, preview);
}

export async function fetchRealtimeAnalyticsData(options: AnalyticsRequestOptions): Promise<AnalyticsResult<AnalyticsRealtimePayload>> {
  if (useLocalAnalytics(options.forcePreview)) {
    const { mode, generatedAt, realtime, recentEvents, localCapturedCount } = buildLocalPreviewPayload('today', options.includeDemo);
    return { ok: true, data: { mode, scope: 'realtime', generatedAt, realtime, recentEvents, localCapturedCount } };
  }
  const result = await fetchLiveAnalytics<AnalyticsRealtimePayload>(options, { scope: 'realtime' });
  if (!result.ok) return result;
  const data = result.data;
  if (data?.scope !== 'realtime' || data.mode !== 'live' || typeof data.generatedAt !== 'string' ||
      !Array.isArray(data.realtime?.perMinute) || !Array.isArray(data.realtime.activeLocations) ||
      !Array.isArray(data.recentEvents)) {
    return { ok: false, code: 'ERROR', message: '统计接口返回的实时数据格式异常。' };
  }
  return result;
}

async function fetchLiveAnalytics<Payload>(
  { statsEndpoint, password }: AnalyticsRequestOptions,
  query: Record<string, string>,
  staticPreview?: () => Payload,
): Promise<AnalyticsResult<Payload>> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15_000);
  try {
    const url = new URL(statsEndpoint, window.location.href);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${password}`,
      },
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!res.ok) {
      let body: { error?: unknown; message?: unknown } | null = null;
      try {
        body = await res.json();
      } catch {
        // Static hosts and upstream errors can return HTML or an empty body.
      }
      const message = typeof body?.message === 'string' ? body.message.replace(/\s+/g, ' ').trim() : '';
      const error = typeof body?.error === 'string' ? body.error.replace(/\s+/g, ' ').trim() : '';
      if (error === 'D1_QUOTA_EXCEEDED' || isD1QuotaError(message)) {
        return {
          ok: false,
          code: 'QUOTA_EXCEEDED',
          message: 'Cloudflare D1 今日免费读取额度已用完（UTC 00:00 / 北京时间 08:00 自动重置），已暂停自动刷新。',
        };
      }
      if (res.status === 401) {
        return { ok: false, code: 'UNAUTHORIZED', message: '后台密码不正确，请重新输入。' };
      }
      const unconfigured = res.status === 503 &&
        (error === 'DATABASE_NOT_CONFIGURED' || error === 'ADMIN_PASSWORD_NOT_SET');
      if (staticPreview && (unconfigured || (res.status === 404 && !message && !error))) {
        return { ok: true, data: staticPreview() };
      }
      const detail = message || error;
      const shortDetail = detail.length > 120 ? `${detail.slice(0, 119)}…` : detail;
      const status = res.status === 429 ? 'HTTP 429，接口暂时限流' : `HTTP ${res.status}`;
      return { ok: false, code: 'ERROR', message: `统计接口异常（${status}${shortDetail ? `：${shortDetail}` : ''}）` };
    }

    const json = (await res.json()) as Payload;
    return { ok: true, data: json };
  } catch {
    return {
      ok: false,
      code: 'ERROR',
      message: controller.signal.aborted
        ? '请求超时（超过 15 秒），请检查网络后重试。'
        : '无法获取统计数据，请检查网络后重试。',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
