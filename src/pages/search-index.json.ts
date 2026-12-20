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
      type: 'Engineering', title: 'MD-CL125-261 · 125 kW / 261.25 kWh Liquid-Cooled PV-BESS Cabinet',
      summary: 'Check the 728–936 Vdc battery window, low-SOC output at 157 A, liquid cooling and 250 kW PV input.',
      keywords: ['261 kWh', '261.25 kWh', 'MD-CL125-261', 'MD-CL 261 kWh', '125 kW AC', '130.62 kW', '114.30 kW', 'commercial battery'],
      url: '/products/md-cl125-261/',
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
