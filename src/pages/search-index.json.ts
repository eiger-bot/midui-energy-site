import type { APIRoute } from 'astro';
import { getAllBlogPosts, getAllCases, getAllProducts, getSiteConfig } from '@/lib/content';
import { categoryHubs, type HubSlug } from '@/data/category-hubs';

export const GET: APIRoute = () => {
  const { productCategories } = getSiteConfig();
  const categories = new Map(productCategories.map((category) => [category.slug, category.name]));
  const items = [
    ...getAllProducts().map((p) => ({
      type: 'Product',
      title: p.model,
      summary: `${p.categoryLabel} — ${p.shortTagline}${p.variants?.rows?.length ? ' · Models: ' + p.variants.rows.map((r) => r[0]).join(', ') : ''}`,
      keywords: [...new Set([
        p.slug, p.category, p.categoryLabel, categories.get(p.category), p.chemistry, p.productTypeLabel,
        ...(p.variants?.rows.flat() ?? []),
        ...p.parameters.flatMap(({ label, value }) => [label, value]),
      ].filter(Boolean))],
      url: `/products/${p.slug}/`,
    })),
    ...productCategories.map(({ slug, name, shortName, description }) => ({
      type: 'Category', title: categoryHubs[slug as HubSlug].title,
      summary: description, keywords: [slug, name, shortName, 'comparison', 'RFQ'],
      url: `/products/${slug}/`,
    })),
    {
      type: 'Engineering', title: 'CIES-241K · 241 kWh LiFePO4 Commercial BESS Cabinet',
      summary: 'Size a 768 Vdc cabinet against the 624–852 Vdc window and check DC limits, PCS integration and RFQ scope.',
      keywords: ['241 kWh', 'CIES-241K', 'CIES 241 kWh', '122.88 kW', '99.84 kW', 'commercial battery'],
      url: '/products/cies-241k/',
    },
    {
      type: 'Downloads', title: 'Datasheets & Docs',
      summary: 'Download six PDF datasheets and check BMS interfaces, listed standards and OEM / ODM scope.',
      keywords: ['datasheet', 'PDF', 'technical documentation', 'downloads', 'CAN', 'RS485', 'RS232'],
      url: '/downloads/',
    },
    ...getAllCases().map((c) => ({
      type: 'Case',
      title: c.title,
      summary: `${c.location} — ${c.summary}`,
      keywords: [c.slug, c.shortTitle, c.relatedProductSlug].filter(Boolean),
      url: `/cases/#${c.slug}`,
    })),
    ...getAllBlogPosts().map((b) => ({
      type: 'Guide',
      title: b.title,
      summary: b.excerpt,
      keywords: [b.slug, b.category, ...b.keyTakeaways],
      url: `/insights/${b.slug}/`,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
