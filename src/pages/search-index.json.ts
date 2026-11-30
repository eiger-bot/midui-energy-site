import type { APIRoute } from 'astro';
import { getAllBlogPosts, getAllCases, getAllProducts } from '@/lib/content';

export const GET: APIRoute = () => {
  const items = [
    ...getAllProducts().map((p) => ({
      type: 'Product',
      title: p.model,
      summary: `${p.categoryLabel} — ${p.shortTagline}${p.variants?.rows?.length ? ' · Models: ' + p.variants.rows.map((r) => r[0]).join(', ') : ''}`,
      url: `/products/${p.slug}/`,
    })),
    ...getAllCases().map((c) => ({
      type: 'Case',
      title: c.title,
      summary: `${c.location} — ${c.summary}`,
      url: `/cases/#${c.slug}`,
    })),
    ...getAllBlogPosts().map((b) => ({
      type: 'Guide',
      title: b.title,
      summary: b.excerpt,
      url: `/insights/${b.slug}/`,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
