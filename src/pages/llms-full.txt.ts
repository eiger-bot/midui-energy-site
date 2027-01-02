import type { APIRoute } from 'astro';
import {
  getAboutContent,
  getAllBlogPosts,
  getAllCases,
  getAllProducts,
  getHomeContent,
  getJointFactoriesContent,
  productsForCase,
  getSiteConfig,
} from '@/lib/content';
import {
  CATEGORY_COMPARISON_MATRIX,
  PRODUCT_PORTFOLIO,
  buildProductFaqs,
  caseEvidenceLabel,
  getBaseUrl,
  getProductCertifications,
  getProductClassification,
  getContentLastUpdated,
} from '@/lib/geo';

function mdTable(headers: string[], rows: string[][]): string {
  const sep = headers.map(() => '---');
  const lines = [
    `| ${headers.join(' | ')} |`,
    `| ${sep.join(' | ')} |`,
    ...rows.map((row) => `| ${row.map((cell) => String(cell).replace(/\|/g, '\\|')).join(' | ')} |`),
  ];
  return lines.join('\n');
}

export const GET: APIRoute = () => {
  const site = getSiteConfig();
  const home = getHomeContent();
  const about = getAboutContent();
  const factories = getJointFactoriesContent();
  const products = getAllProducts();
  const cases = getAllCases();
  const posts = getAllBlogPosts();
  const baseUrl = getBaseUrl(site);
  const updated = getContentLastUpdated(site, products, cases, posts);

  const sections: string[] = [];

  // 1. Header & Company Profile
  sections.push(
    [
      `# ${site.brandName} — Complete Technical Knowledge Base (llms-full.txt)`,
      '',
      `> ${site.defaultSeo.description}`,
      '',
      `- **Legal Entity**: ${site.companyFullName}`,
      `- **Positioning**: ${site.tagline}`,
      `- **Brand Name**: ${site.brandName}`,
      `- **Canonical URL**: ${baseUrl}/`,
      `- **Company Address**: ${site.contact.address}`,
      `- **Sales Email**: ${site.contact.email}${site.contact.secondaryEmail ? ` / ${site.contact.secondaryEmail}` : ''}`,
      `- **Phone**: ${
        site.contact.teamContacts?.length
          ? site.contact.teamContacts.map((p) => `${p.role} (${p.name}): ${p.phone}`).join(' | ')
          : site.contact.phone
      }`,
      `- **WhatsApp**: https://wa.me/${site.contact.whatsapp}`,
      `- **Working Hours**: ${site.contact.workingHours}`,
      `- **Target Regions**: ${(site.geo?.areaServed || ['Global']).join(', ')}`,
      `- **Standards and documentation to verify**: ${site.footer.certifications.join(', ')}. Check each model for applicable documentation. ISO 9001 refers to quality management.`,
      `- **Product Portfolio**: ${products.length} product lines covering ${PRODUCT_PORTFOLIO}.`,
      ...(updated ? [`- **Last Updated**: ${updated}`] : []),
      '',
      '## Supply Chain & Joint Manufacturing',
      '',
      ...about.whoWeAre.paragraphs,
      '',
      `### [Joint Factories & China Production Network](${baseUrl}/joint-factories/)`,
      '',
      factories.networkIntro,
      '',
      ...factories.metrics.map(({ label, value }) => `- **${label}**: ${value}`),
      '',
      ...factories.bases.flatMap((factory) => [
        `#### [${factory.name}](${baseUrl}/joint-factories/#base-${factory.id})`,
        '',
        `- **Location**: ${factory.location}`,
        `- **Capacity / Scale**: ${factory.capacity}`,
        '',
        factory.introduction,
        '',
        ...factory.products.map((product) => `- [${product.title}](${baseUrl}${product.href}) — ${product.models}`),
        '',
      ]),
      '### Key Metrics',
      ...home.companyOverview.stats.map((s) => `- **${s.label}**: ${s.value}`),
      '',
      '### Core Capabilities',
      ...about.whatWeDo.pillars.map((p) => `- **${p.title}**: ${p.description}`),
      '',
      '### Standards and Model Documentation to Verify',
      ...about.certifications.map((c) => `- **${c.code}**: ${c.desc}`),
    ].join('\n')
  );

  // 2. Cross-Series Selection Matrix
  sections.push(
    [
      '## Product Series Selection & Comparison Matrix',
      '',
      mdTable(
        ['Product Tier', 'Nominal Voltage', 'Capacity Range', 'Max Scalability', 'Cycle Life', 'Protection', 'Typical Applications'],
        CATEGORY_COMPARISON_MATRIX.map((r) => [
          r.series,
          r.voltage,
          r.capacityRange,
          r.scalability,
          r.cycleLife,
          r.protection,
          r.idealUse,
        ])
      ),
    ].join('\n')
  );

  // 3. Full Product Specifications
  const productBlocks = products.map((p) => {
    const pUrl = `${baseUrl}/products/${p.slug}/`;
    const { chemistry, productTypeLabel } = getProductClassification(p);
    const certifications = getProductCertifications(p);
    const parts: string[] = [
      `### ${p.h1 || p.model}`,
      `- **Category**: [${p.categoryLabel}](${baseUrl}/products/${p.category}/)`,
      ...(p.datasheetUrl ? [`- [Series datasheet (PDF)](${baseUrl}${p.datasheetUrl}) · [Datasheets & Docs](${baseUrl}/downloads/)`] : []),
      ...(p.slug === 'md-cl-liquid-ci' ? [`- [MD-CL125-261 engineering guide](${baseUrl}/products/md-cl125-261/). At 157 A, the battery supplies 130.62 kW DC at 832 V and 114.30 kW DC at 728 V before conversion and auxiliary losses. Verify low-SOC dispatch against the 125 kW AC rating.`] : []),
      `- **Product Type**: ${productTypeLabel}`,
      ...(chemistry ? [`- **Chemistry / Technology**: ${chemistry}`] : []),
      ...(certifications.length ? [`- **Standards to verify for this model**: ${certifications.join(', ')}`] : []),
      `- **URL**: ${pUrl}`,
      ...(p.updatedDate ? [`- **Updated**: ${p.updatedDate}`] : []),
      `- **Summary**: ${p.shortTagline}`,
      '',
      '#### Key Advantages',
      ...p.highlights.map((h) => `- ${h}`),
    ];

    if (p.variants && p.variants.rows.length > 0) {
      parts.push('', '#### Model Configurations', mdTable(p.variants.headers, p.variants.rows));
    }

    parts.push(
      '',
      '#### General Technical Specifications',
      mdTable(
        ['Specification', 'Value'],
        p.parameters.map((param) => [param.label, param.value])
      )
    );

    if (p.notes) {
      parts.push('', `> **Engineering Note**: ${p.notes}`);
    }

    const pFaqs = buildProductFaqs(p, site);
    if (pFaqs.length > 0) {
      parts.push(
        '',
        '#### Technical FAQ',
        ...pFaqs.flatMap((f) => [`**Q: ${f.question}**`, `A: ${f.answer}`, ''])
      );
    }

    return parts.join('\n');
  });

  sections.push(['## Complete Product Specifications', '', ...productBlocks].join('\n\n'));

  sections.push([
    '## BESS Sizing & ROI Calculator',
    '',
    `Use the [interactive estimator](${baseUrl}/bess-calculator/) to screen residential LiFePO4 and commercial battery configurations.`,
    '',
    '- **Home solar and backup** — Enter evening or critical-load energy, reserve days, inverter architecture, savings per kWh, and minimum site temperature. Nominal capacity uses 80% depth of discharge and 92% round-trip efficiency. Results include catalog model sizing, annual self-consumption savings, and cycle-based DC energy throughput.',
    '- **C&I peak shaving** — Enter daily shifted energy, peak discharge power, tariff spread, annual operating days, and any pulse-load or sub-zero surge requirement. The tool screens tower or cabinet counts for energy and power and estimates gross savings at 85% round-trip efficiency. Optional installed cost gives indicative simple payback.',
    `- **Engineering handoff** — Use the calculator quote button to prefill the model and sizing summary on the [inquiry form](${baseUrl}/contact/). Confirm inverter or PCS compatibility, tariff scheduling, installed costs and the bill of materials before procurement.`,
  ].join('\n'));

  // 4. Global Application Cases
  const caseBlocks = cases.map((c) =>
    [
      `### ${c.title}`,
      `- **Evidence**: ${caseEvidenceLabel(c.evidenceType)}`,
      `- **Application**: ${c.location}`,
      `- **URL**: ${baseUrl}/cases/#${c.slug}`,
      `- **Summary**: ${c.summary}`,
      `- **Challenge**: ${c.challenge}`,
      `- **Solution**: ${c.solution}`,
      `- **${c.resultsHeading || 'Engineering Notes'}**:`,
      ...c.results.map((r) => `  - ${r}`),
      ...productsForCase(products, c).map(p => `- **Related Product**: [${p.model}](${baseUrl}/products/${p.slug}/)`),
    ].join('\n')
  );
  sections.push(['## Application Examples and Engineering Targets', '', ...caseBlocks].join('\n\n'));

  // 5. Global B2B FAQs
  if (site.geo?.faqs?.length) {
    sections.push(
      [
        '## Frequently Asked Questions (B2B Procurement & Engineering)',
        '',
        ...site.geo.faqs.flatMap((f) => [`### ${f.question}`, f.answer, '']),
      ].join('\n')
    );
  }

  // 6. Full Technical Articles
  const articleBlocks = posts.map((post) =>
    [
      `### ${post.title}`,
      `- **URL**: ${baseUrl}/insights/${post.slug}/`,
      `- **Category**: ${post.category}`,
      `- **Author**: ${post.author}`,
      `- **Published**: ${post.date} | **Updated**: ${post.updatedDate}`,
      `- **Excerpt**: ${post.excerpt}`,
      ...(post.keyTakeaways.length > 0
        ? ['', '#### Key Takeaways', ...post.keyTakeaways.map((t) => `- ${t}`)]
        : []),
      '',
      post.rawMarkdown,
    ].join('\n')
  );
  sections.push(['## Engineering Guides & Technical Articles', '', ...articleBlocks].join('\n\n'));

  return new Response(sections.join('\n\n---\n\n') + '\n', {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
