import type { APIRoute } from 'astro';
import {
  getAboutContent,
  getAllBlogPosts,
  getAllCases,
  getAllProducts,
  getJointFactoriesContent,
  getSiteConfig,
} from '@/lib/content';
import { PRODUCT_PORTFOLIO, caseEvidenceLabel, getBaseUrl, getContentLastUpdated } from '@/lib/geo';

export const GET: APIRoute = () => {
  const site = getSiteConfig();
  const about = getAboutContent();
  const factories = getJointFactoriesContent();
  const products = getAllProducts();
  const cases = getAllCases();
  const posts = getAllBlogPosts();
  const baseUrl = getBaseUrl(site);
  const updated = getContentLastUpdated(site, products, cases, posts);

  const lines: string[] = [
    `# ${site.brandName} (${site.companyFullName})`,
    '',
    `> ${site.defaultSeo.description}`,
    '',
    `- **Website**: ${baseUrl}/`,
    `- **Positioning**: ${site.tagline}`,
    `- **Company Address**: ${site.contact.address}`,
    `- **Sales Email**: ${site.contact.email}${site.contact.secondaryEmail ? ` / ${site.contact.secondaryEmail}` : ''}`,
    `- **Phone**: ${
      site.contact.teamContacts?.length
        ? site.contact.teamContacts.map((p) => `${p.role} (${p.name}): ${p.phone}`).join(' | ')
        : site.contact.phone
    }`,
    `- **WhatsApp**: https://wa.me/${site.contact.whatsapp}`,
    `- **Standards and documentation to verify**: ${site.footer.certifications.join(', ')}. Check each model for applicable documentation. ISO 9001 refers to quality management.`,
    `- **Product Portfolio**: ${products.length} product lines covering ${PRODUCT_PORTFOLIO}.`,
    ...(updated ? [`- **Last Updated**: ${updated}`] : []),
    '',
    '## Core Pages',
    '',
    `- [Datasheets & Docs](${baseUrl}/downloads/): Public PDF specifications, communication interfaces and model documentation.`,
    `- [MD-CL125-261 engineering guide](${baseUrl}/products/md-cl125-261/): 125 kW AC / 261.25 kWh liquid-cooled cabinet, low-SOC DC power and 250 kW PV input limits.`,
    `- [Home](${baseUrl}/): Overview of the ${site.brandName} energy storage portfolio, joint manufacturing partnerships and B2B FAQs.`,
    `- [All Battery & Energy Storage Products](${baseUrl}/products/): Complete catalog of ${products.length} product lines across ${site.productCategories.length} categories with a comparison matrix.`,
    `- [BESS Sizing & ROI Calculator](${baseUrl}/bess-calculator/): Estimate home battery capacity, C&I peak-shaving configurations, tariff savings, and indicative payback using MIDUI product specifications.`,
    `- [Supply Chain & Joint Manufacturing](${baseUrl}/manufacturer/): ${about.seoDescription}`,
    `- [Joint Factories & China Production Network](${baseUrl}/joint-factories/): ${factories.seoDescription}`,
    `- [Global Application Cases](${baseUrl}/cases/): ${cases.length} engineering examples and design targets for residential, subsea, commercial, remote, mobile and UAV applications.`,
    `- [Industry Insights & Engineering Guides](${baseUrl}/insights/): Technical guides on commercial BESS procurement, solid-state vs. LiFePO4 chemistry, and -40°C cold-climate batteries.`,
    `- [Contact & Request a Quote](${baseUrl}/contact/): Model datasheets, project quotations, sample requests and OEM/ODM inquiries.`,
    '',
    '## Product Categories',
    '',
    ...site.productCategories.map(
      (cat) => `- [${cat.name}](${baseUrl}/products/${cat.slug}/): ${cat.description}`
    ),
    '',
    `## All Product Lines (${products.length})`,
    '',
    ...products.map((p) => {
      const models =
        p.variants && p.variants.rows.length > 1
          ? ` Models: ${p.variants.rows.map((r) => r[0]).join(', ')}.`
          : '';
      return `- [${p.h1 || p.model}](${baseUrl}/products/${p.slug}/): [${p.categoryLabel}] ${p.shortTagline}${models}`;
    }),
    '',
    '## Global Application Cases',
    '',
    ...cases.map((c) => `- [${c.title}](${baseUrl}/cases/#${c.slug}): ${caseEvidenceLabel(c.evidenceType)} · ${c.location}. ${c.summary}`),
    '',
    '## Technical Guides & Insights',
    '',
    ...posts.map((post) => `- [${post.title}](${baseUrl}/insights/${post.slug}/): (Updated ${post.updatedDate || post.date}) ${post.excerpt}`),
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
