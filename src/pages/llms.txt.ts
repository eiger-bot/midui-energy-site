import type { APIRoute } from 'astro';
import {
  getAboutContent,
  getAllBlogPosts,
  getAllCases,
  getAllProducts,
  getSiteConfig,
} from '@/lib/content';
import { PRODUCT_PORTFOLIO, getBaseUrl, getSiteLastUpdated } from '@/lib/geo';

export const GET: APIRoute = () => {
  const site = getSiteConfig();
  const about = getAboutContent();
  const products = getAllProducts();
  const cases = getAllCases();
  const posts = getAllBlogPosts();
  const baseUrl = getBaseUrl(site);
  const updated = getSiteLastUpdated(site);

  const lines: string[] = [
    `# ${site.brandName} (${site.companyFullName})`,
    '',
    `> ${site.defaultSeo.description}`,
    '',
    `- **Website**: ${baseUrl}/`,
    `- **Positioning**: Energy Storage Product Supply Chain Service Provider (${site.companyFullName}, backed by Joint Smart Manufacturing Plant)`,
    `- **Company Address**: ${site.contact.address}`,
    `- **Sales Email**: ${site.contact.email}${site.contact.secondaryEmail ? ` / ${site.contact.secondaryEmail}` : ''}`,
    `- **Phone / WhatsApp**: ${
      site.contact.teamContacts?.length
        ? site.contact.teamContacts.map((p) => `${p.role} (${p.name}): ${p.phone}`).join(' | ')
        : site.contact.phone
    }`,
    `- **Standards & Compliance**: ${site.footer.certifications.join(', ')}. Check each model for applicable documentation. ISO 9001 refers to quality management.`,
    `- **Product Portfolio**: ${products.length} product lines covering ${PRODUCT_PORTFOLIO}.`,
    ...(updated ? [`- **Last Updated**: ${updated}`] : []),
    '',
    '## Core Pages',
    '',
    `- [Home](${baseUrl}/): Overview of the ${site.brandName} energy storage portfolio, manufacturing, and B2B FAQs.`,
    `- [All Battery & Energy Storage Products](${baseUrl}/products/): Complete catalog of ${products.length} product lines across ${site.productCategories.length} categories with a comparison matrix.`,
    `- [BESS Sizing & ROI Calculator](${baseUrl}/bess-calculator/): Estimate home battery capacity, C&I peak-shaving configurations, tariff savings, and indicative payback using MIDUI product specifications.`,
    `- [Manufacturer & Certifications](${baseUrl}/manufacturer/): ${about.seoDescription}`,
    `- [Global Application Cases](${baseUrl}/cases/): ${cases.length} representative B2B deployment profiles across C&I BESS, alpine off-grid storage, residential solar, UAVs, and EV fleets.`,
    `- [Industry Insights & Engineering Guides](${baseUrl}/insights/): Technical guides on commercial BESS procurement, solid-state vs. LiFePO4 chemistry, and -40°C cold-climate batteries.`,
    `- [Contact & Request a Quote](${baseUrl}/contact/): Direct factory datasheets, FOB pricing, sample orders, and OEM/ODM inquiries.`,
    '',
    '## Product Categories',
    '',
    ...site.productCategories.map(
      (cat) => `- [${cat.name}](${baseUrl}/products/?category=${cat.slug}): ${cat.description}`
    ),
    '',
    `## All Product Lines (${products.length})`,
    '',
    ...products.map((p) => {
      const models =
        p.variants && p.variants.rows.length > 1
          ? ` Models: ${p.variants.rows.map((r) => r[0]).join(', ')}.`
          : '';
      return `- [${p.model}](${baseUrl}/products/${p.slug}/): [${p.categoryLabel}] ${p.shortTagline}${models}`;
    }),
    '',
    '## Global Application Cases',
    '',
    ...cases.map((c) => `- [${c.title}](${baseUrl}/cases/#${c.slug}): (${c.location}) ${c.summary}`),
    '',
    '## Technical Guides & Insights',
    '',
    ...posts.map((post) => `- [${post.title}](${baseUrl}/insights/${post.slug}/): (${post.date}) ${post.excerpt}`),
    '',
    '## Machine-Readable Knowledge Endpoints',
    '',
    `- [Full Technical Knowledge Base (llms-full.txt)](${baseUrl}/llms-full.txt): Complete Markdown compilation of all ${products.length} product specification tables, model variants, comparison matrix, application cases, B2B FAQs, and full engineering guides.`,
    `- [Structured JSON Product Catalog (catalog.json)](${baseUrl}/catalog.json): Machine-readable JSON feed of company metadata, product specs, variants, cases, FAQs, and articles.`,
    `- [XML Sitemap](${baseUrl}/sitemap-index.xml): Complete canonical URL index for search engines.`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
