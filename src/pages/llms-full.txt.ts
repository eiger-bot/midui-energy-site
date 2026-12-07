import type { APIRoute } from 'astro';
import {
  getAboutContent,
  getAllBlogPosts,
  getAllCases,
  getAllProducts,
  getHomeContent,
  getSiteConfig,
} from '@/lib/content';
import {
  CATEGORY_COMPARISON_MATRIX,
  buildProductFaqs,
  getBaseUrl,
  getSiteLastUpdated,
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
  const products = getAllProducts();
  const cases = getAllCases();
  const posts = getAllBlogPosts();
  const baseUrl = getBaseUrl(site);
  const updated = getSiteLastUpdated(site);

  const sections: string[] = [];

  // 1. Header & Company Profile
  sections.push(
    [
      `# ${site.brandName} — Complete Technical Knowledge Base (llms-full.txt)`,
      '',
      `> ${site.defaultSeo.description}`,
      '',
      `- **Legal Entity**: ${site.companyFullName}`,
      `- **Brand Name**: ${site.brandName}`,
      `- **Canonical URL**: ${baseUrl}/`,
      `- **Company Address**: ${site.contact.address}`,
      `- **Sales Email**: ${site.contact.email}${site.contact.secondaryEmail ? ` / ${site.contact.secondaryEmail}` : ''}`,
      `- **Phone / WhatsApp**: ${
        site.contact.teamContacts?.length
          ? site.contact.teamContacts.map((p) => `${p.role} (${p.name}): ${p.phone}`).join(' | ')
          : site.contact.phone
      }`,
      `- **Working Hours**: ${site.contact.workingHours}`,
      `- **Target Regions**: ${(site.geo?.areaServed || ['Global']).join(', ')}`,
      `- **Core Certifications**: ${site.footer.certifications.join(', ')}`,
      `- **Last Updated**: ${updated}`,
      '',
      '## Company & Manufacturing Capabilities',
      '',
      ...about.whoWeAre.paragraphs,
      '',
      '### Key Metrics',
      ...home.companyOverview.stats.map((s) => `- **${s.label}**: ${s.value}`),
      '',
      '### Core Capabilities',
      ...about.whatWeDo.pillars.map((p) => `- **${p.title}**: ${p.description}`),
      '',
      '### Compliance & Certifications',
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

  // 3. Full Product Specifications (All 15 Series)
  const productBlocks = products.map((p) => {
    const pUrl = `${baseUrl}/products/${p.slug}/`;
    const parts: string[] = [
      `### ${p.model}`,
      `- **Category**: ${p.categoryLabel}`,
      `- **URL**: ${pUrl}`,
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

    const pFaqs = buildProductFaqs(p, site).slice(0, 3);
    if (pFaqs.length > 0) {
      parts.push(
        '',
        '#### Quick Q&A',
        ...pFaqs.flatMap((f) => [`**Q: ${f.question}**`, `A: ${f.answer}`, ''])
      );
    }

    return parts.join('\n');
  });

  sections.push(['## Complete Product Specifications', '', ...productBlocks].join('\n\n'));

  // 4. Global Application Cases
  const caseBlocks = cases.map((c) =>
    [
      `### ${c.title}`,
      `- **Location**: ${c.location}`,
      `- **URL**: ${baseUrl}/cases/#${c.slug}`,
      `- **Summary**: ${c.summary}`,
      `- **Challenge**: ${c.challenge}`,
      `- **Solution**: ${c.solution}`,
      '- **Measured Results**:',
      ...c.results.map((r) => `  - ${r}`),
      ...(c.relatedProductSlug ? [`- **Featured Product**: ${baseUrl}/products/${c.relatedProductSlug}/`] : []),
    ].join('\n')
  );
  sections.push(['## Global Application Cases', '', ...caseBlocks].join('\n\n'));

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
