-- Cloudflare D1 (SQLite) schema for self-hosted website analytics
-- Run in Cloudflare Dashboard -> D1 -> Console, or via:
-- wrangler d1 execute energy-site-analytics --remote --file=./db/analytics-schema.sql

CREATE TABLE IF NOT EXISTS page_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts INTEGER NOT NULL,
  day TEXT NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'pageview',
  path TEXT NOT NULL,
  title TEXT DEFAULT '',
  source TEXT NOT NULL DEFAULT 'Direct',
  referrer TEXT DEFAULT '',
  device TEXT NOT NULL DEFAULT 'desktop',
  visitor_hash TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'XX',
  region TEXT DEFAULT '',
  city TEXT DEFAULT '',
  lat REAL,
  lng REAL
);

CREATE INDEX IF NOT EXISTS idx_page_views_ts ON page_views(ts);
CREATE INDEX IF NOT EXISTS idx_page_views_day ON page_views(day);
CREATE INDEX IF NOT EXISTS idx_page_views_event_ts ON page_views(event_type, ts);
CREATE INDEX IF NOT EXISTS idx_page_views_country_ts ON page_views(country, ts);
CREATE INDEX IF NOT EXISTS idx_page_views_path_ts ON page_views(path, ts);
