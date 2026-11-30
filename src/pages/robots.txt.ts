import type { APIRoute } from 'astro';
import { getSiteConfig } from '@/lib/content';

export const GET: APIRoute = () => {
  const site = getSiteConfig();
  const baseUrl = site.siteUrl.replace(/\/$/, '');
  const body = `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap-index.xml
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
