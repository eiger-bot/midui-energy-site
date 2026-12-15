import type { APIRoute } from 'astro';
import { getSiteConfig } from '@/lib/content';
import { getBaseUrl } from '@/lib/geo';

export const GET: APIRoute = () => {
  const site = getSiteConfig();
  const baseUrl = getBaseUrl(site);

  const aiCrawlers = [
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'Claude-User',
    'PerplexityBot',
    'Perplexity-User',
    'Google-Extended',
    'Googlebot',
    'Bingbot',
    'Applebot',
    'Applebot-Extended',
    'Amazonbot',
    'CCBot',
    'Meta-ExternalAgent',
  ];

  const crawlerBlocks = ['*', ...aiCrawlers]
    .map((bot) => `User-agent: ${bot}\nAllow: /\nDisallow: /api/`)
    .join('\n\n');

  const body = `# Robots & AI Search Crawler Policy for ${site.brandName}
# LLM-Friendly Documentation: ${baseUrl}/llms.txt
# Full Technical Knowledge Base: ${baseUrl}/llms-full.txt
# Structured JSON Catalog: ${baseUrl}/catalog.json

# /admin/ remains crawlable so crawlers can read its X-Robots-Tag and HTML noindex, nofollow directives.
# /api/ endpoints are excluded from crawling for every user agent.

${crawlerBlocks}

Sitemap: ${baseUrl}/sitemap-index.xml
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
