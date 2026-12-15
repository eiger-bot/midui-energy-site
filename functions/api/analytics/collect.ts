interface Env {
  ANALYTICS_DB?: D1Database;
}

interface CfProperties {
  country?: string;
  region?: string;
  city?: string;
  latitude?: string;
  longitude?: string;
}

interface CollectPayload {
  eventType?: string;
  path?: string;
  title?: string;
  referrer?: string;
  source?: string;
  device?: string;
  vid?: string;
}

const BOT_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|headless|lighthouse|pingdom|uptimerobot|gtmetrix|curl|wget|python-requests/i;

const MAX_BODY_BYTES = 4096;

const ALLOWED_ORIGINS = new Set([
  'https://www.midui-energy.com',
  'https://midui-energy.com',
  'https://midui-energy-site.pages.dev',
]);

function isProjectPreviewHost(hostname: string): boolean {
  return hostname.endsWith('.midui-energy-site.pages.dev');
}

function isAllowedOrigin(origin: string | null, requestUrl: string): boolean {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;

  try {
    const parsed = new URL(origin);
    if (parsed.origin !== origin) return false;
    if (parsed.protocol === 'https:' && !parsed.port && isProjectPreviewHost(parsed.hostname)) {
      return true;
    }
    return (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') &&
      origin === new URL(requestUrl).origin;
  } catch {
    return false;
  }
}

function hasAllowedRequestOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');

  if (origin !== null && !isAllowedOrigin(origin, request.url)) return false;
  if (referer !== null) {
    try {
      if (!isAllowedOrigin(new URL(referer).origin, request.url)) return false;
    } catch {
      return false;
    }
  }
  if (origin !== null || referer !== null) return true;

  // Some clients strip both source headers from same-origin requests.
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return false;
  const host = request.headers.get('host')?.toLowerCase();
  if (!host || host !== new URL(request.url).host) return false;
  return (
    host === 'www.midui-energy.com' ||
    host === 'midui-energy.com' ||
    host === 'midui-energy-site.pages.dev' ||
    isProjectPreviewHost(host)
  );
}

function sanitizeText(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen) || fallback;
}

async function hashVisitor(raw: string): Promise<string> {
  const data = new TextEncoder().encode(raw);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 12; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  const origin = request.headers.get('origin');
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (isAllowedOrigin(origin, request.url) && origin) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return new Response(null, { status: 204, headers });
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  // Enforce strict same-site origin allowlist to prevent cross-site analytics flooding
  if (!hasAllowedRequestOrigin(request)) {
    return new Response(JSON.stringify({ ok: false, error: 'FORBIDDEN_ORIGIN' }), {
      status: 403,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  const contentLength = Number.parseInt(request.headers.get('content-length') || '0', 10);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return new Response(null, { status: 413 });
  }

  if (!env.ANALYTICS_DB) {
    return new Response(JSON.stringify({ ok: false, reason: 'ANALYTICS_DB binding missing' }), {
      status: 202,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT_PATTERN.test(ua)) {
    return new Response(null, { status: 204 });
  }

  let body: CollectPayload = {};
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return new Response(null, { status: 413 });
    }
    body = JSON.parse(rawText) as CollectPayload;
  } catch {
    return new Response(null, { status: 400 });
  }

  const path = sanitizeText(body.path, 240, '/');
  if (path.startsWith('/admin') || path.startsWith('/api')) {
    return new Response(null, { status: 204 });
  }

  const allowedEvents = new Set(['pageview', 'whatsapp_click', 'email_click', 'inquiry_submit_success', 'inquiry_submit_attempt', 'calculator_used', 'datasheet_download']);
  const event = body.eventType === 'inquiry_submit' ? 'inquiry_submit_success' : String(body.eventType);
  const eventType = allowedEvents.has(event) ? event : 'pageview';
  const title = sanitizeText(body.title, 160);
  const source = sanitizeText(body.source, 80, 'Direct');
  const referrer = sanitizeText(body.referrer, 300);
  const allowedDevices = new Set(['desktop', 'mobile', 'tablet']);
  const device = allowedDevices.has(String(body.device)) ? String(body.device) : 'desktop';

  const cf = ((request as Request & { cf?: CfProperties }).cf || {}) as CfProperties;
  const country = sanitizeText(cf.country, 8, 'XX').toUpperCase();
  const region = sanitizeText(cf.region, 80);
  const city = sanitizeText(cf.city, 80);
  const lat = cf.latitude ? Number.parseFloat(cf.latitude) : null;
  const lng = cf.longitude ? Number.parseFloat(cf.longitude) : null;

  const now = Date.now();
  const day = new Date(now).toISOString().slice(0, 10);
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  const vid = sanitizeText(body.vid, 64);
  const visitorHash = await hashVisitor(`${day}|${vid || ip}|${ua.slice(0, 80)}`);

  try {
    await env.ANALYTICS_DB.prepare(
      `INSERT INTO page_views
        (ts, day, event_type, path, title, source, referrer, device, visitor_hash, country, region, city, lat, lng)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        now,
        day,
        eventType,
        path,
        title,
        source,
        referrer,
        device,
        visitorHash,
        country,
        region,
        city,
        Number.isFinite(lat) ? lat : null,
        Number.isFinite(lng) ? lng : null
      )
      .run();
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(null, { status: 204 });
};
