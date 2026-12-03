import type {
  AboutContent,
  BlogPost,
  CaseItem,
  FaqItem,
  ProductItem,
  SiteConfig,
} from './content';

export interface ProductQuickFact {
  label: string;
  value: string;
}

export interface CategoryComparisonRow {
  series: string;
  categorySlug: string;
  voltage: string;
  capacityRange: string;
  scalability: string;
  cycleLife: string;
  protection: string;
  idealUse: string;
}

export const CATEGORY_COMPARISON_MATRIX: CategoryComparisonRow[] = [
  {
    series: '12V / 24V LiFePO₄ Series',
    categorySlug: '12v-24v-lifepo4',
    voltage: '12.8 V / 25.6 V',
    capacityRange: '1.28 – 8.03 kWh',
    scalability: 'Series / Parallel (up to 4P / 15P)',
    cycleLife: '6,000 – 8,000 Cycles',
    protection: 'IP20 – IP54',
    idealUse: 'Lead-acid replacement, RV/marine, telecom & small off-grid solar',
  },
  {
    series: '48V / 51.2V Home ESS',
    categorySlug: 'low-voltage-ess',
    voltage: '51.2 Vdc',
    capacityRange: '4.9 – 32.1 kWh',
    scalability: 'Up to 15 – 63 Units Parallel',
    cycleLife: '6,000 – 8,000 Cycles',
    protection: 'IP20 – IP66 (Stackable)',
    idealUse: 'Residential solar self-consumption, 3U racks & whole-home backup',
  },
  {
    series: 'High-Voltage Stackable ESS (AIR 5220 H)',
    categorySlug: 'high-voltage-ci-ess',
    voltage: '102.4 – 614.4 Vdc',
    capacityRange: '10.44 – 62.64 kWh / stack',
    scalability: 'Up to 16 Stacks (1,002.24 kWh)',
    cycleLife: '6,000 Cycles',
    protection: 'IP65 Outdoor/Indoor',
    idealUse: 'Three-phase HV inverters, villas, farms & small commercial sites',
  },
  {
    series: 'C&I BESS Cabinets (CIES 128K–241K)',
    categorySlug: 'high-voltage-ci-ess',
    voltage: '409.6 – 768 Vdc',
    capacityRange: '128 – 241 kWh / cabinet',
    scalability: 'Up to 16 Cabinets (3.85 MWh)',
    cycleLife: '8,000 Cycles (314 Ah cells)',
    protection: 'IP54 Outdoor Cabinet',
    idealUse: 'Factories, industrial parks, peak shaving & microgrid EPCs',
  },
  {
    series: 'Portable Power Station (PPS 5000)',
    categorySlug: 'portable-power',
    voltage: '220 Vac (50 Hz) / 120–450 Vdc MPPT',
    capacityRange: '4.9 kWh (5 kW AC Output)',
    scalability: 'All-in-One Mobile Unit (EU/UK/AU)',
    cycleLife: '3,000 Cycles',
    protection: 'Rugged Portable Case',
    idealUse: 'Emergency rescue, mobile job sites & off-grid solar generation',
  },
  {
    series: 'Grade-A Prismatic Core Cells (100Ah / 314Ah)',
    categorySlug: 'core-cells',
    voltage: '3.2 Vdc Nominal',
    capacityRange: '320 Wh – 1,004.8 Wh / cell',
    scalability: 'OEM Pack & Utility BESS Integration',
    cycleLife: '4,000 – 8,000+ Cycles',
    protection: 'Aluminum Prismatic (≤5,000 m alt)',
    idealUse: 'High-rate 3C/10C pulse packs, utility BESS & custom OEM modules',
  },
  {
    series: 'Supercapacitor Module (48V 165F)',
    categorySlug: 'supercapacitors',
    voltage: '48 Vdc (Surge 51.3 V)',
    capacityRange: '165 F · 1s Peak 1,990 A',
    scalability: 'Series String up to 800 Vdc',
    cycleLife: '1,000,000 Cycles (10–15 Yrs)',
    protection: 'IP65 · −40~+65°C',
    idealUse: 'Grid frequency regulation, wind pitch control, rail & heavy-duty peak power',
  },
  {
    series: 'Marine & Deep-Sea Subsea Packs',
    categorySlug: 'marine-subsea',
    voltage: '14.4 V – 297.66 Vdc (12–520 V custom)',
    capacityRange: '1.35 – 55.37 kWh / pack',
    scalability: 'Pressure-Hull & Conformal OEM Systems',
    cycleLife: 'Deep-Sea / High-Density Engineered',
    protection: 'Stainless Pressure-Tolerant / Conformal',
    idealUse: 'AUV/ROV/UUV propulsion, deep-sea exploration & offshore subsea sensors',
  },
];

export function getBaseUrl(site: SiteConfig): string {
  return site.siteUrl.replace(/\/$/, '');
}

export function getSiteLastUpdated(site: SiteConfig): string {
  return site.geo?.lastUpdated || new Date().toISOString().slice(0, 10);
}

export function findParamValue(product: ProductItem, patterns: RegExp[]): string | undefined {
  for (const param of product.parameters) {
    if (patterns.some((re) => re.test(param.label))) {
      return param.value;
    }
  }
  return undefined;
}

export function extractProductQuickFacts(product: ProductItem): ProductQuickFact[] {
  const facts: ProductQuickFact[] = [];

  // 1. Voltage
  let voltage = findParamValue(product, [/nominal voltage/i, /^voltage$/i]);
  if (!voltage && product.variants) {
    const vIdx = product.variants.headers.findIndex((h) => /nominal\s*v|voltage/i.test(h));
    if (vIdx !== -1 && product.variants.rows.length > 0) {
      const vals = product.variants.rows.map((r) => r[vIdx]).filter(Boolean);
      const unique = Array.from(new Set(vals));
      voltage = unique.length > 1 ? `${unique[0]} – ${unique[unique.length - 1]}` : unique[0];
    }
  }
  if (!voltage) {
    const pv = findParamValue(product, [/rated ac output/i]);
    if (pv) voltage = pv;
  }
  if (voltage) facts.push({ label: 'Voltage / Output', value: voltage });

  // 2. Energy Range
  let energy: string | undefined;
  if (product.variants) {
    const eIdx = product.variants.headers.findIndex((h) => /energy|kwh/i.test(h));
    if (eIdx !== -1 && product.variants.rows.length > 0) {
      const vals = product.variants.rows.map((r) => r[eIdx]).filter(Boolean);
      const unique = Array.from(new Set(vals));
      energy = unique.length > 1 ? `${unique[0]} – ${unique[unique.length - 1]}` : unique[0];
    }
  }
  if (energy) facts.push({ label: 'Energy Capacity', value: energy });

  // 3. Cycle Life
  const cycleLife = findParamValue(product, [/cycle life/i]);
  if (cycleLife) {
    const shortCycle = cycleLife.match(/[\d,]+\s*Cycles/i)?.[0] || cycleLife;
    facts.push({ label: 'Cycle Life', value: shortCycle });
  }

  // 4. Protection Rating
  const ip = findParamValue(product, [/ingress protection/i, /\bip\b/i]);
  if (ip) facts.push({ label: 'Protection', value: ip });

  // 5. Compliance
  const compliance = findParamValue(product, [/compliance/i, /certif/i]);
  if (compliance) facts.push({ label: 'Certifications', value: compliance });

  return facts.slice(0, 4);
}

export function buildProductFaqs(product: ProductItem, site: SiteConfig): FaqItem[] {
  if (product.faqs && product.faqs.length > 0) {
    return product.faqs;
  }

  const faqs: FaqItem[] = [];
  const voltage = findParamValue(product, [/nominal voltage/i]);
  const cycleLife = findParamValue(product, [/cycle life/i]);
  const scalability = findParamValue(product, [/scalability/i]);
  const communication = findParamValue(product, [/communication/i]);
  const temp = findParamValue(product, [/operating temperature/i]);
  const ip = findParamValue(product, [/ingress protection/i]);
  const compliance = findParamValue(product, [/compliance/i]);

  // Q1: Core specs & models
  const modelList =
    product.variants && product.variants.rows.length > 1
      ? `Available configurations include ${product.variants.rows.map((r) => r[0]).join(', ')}.`
      : '';
  faqs.push({
    question: `What are the core specifications of the ${product.model}?`,
    answer: `${product.model} is a ${product.categoryLabel} LiFePO4 battery system by ${site.brandName}. ${product.shortTagline} ${voltage ? `Nominal voltage is ${voltage}. ` : ''}${modelList}`.trim(),
  });

  // Q2: Cycle life & operating temperature
  if (cycleLife || temp) {
    faqs.push({
      question: `What is the expected cycle life and operating temperature range of ${product.model}?`,
      answer: `${cycleLife ? `The ${product.model} is rated for ${cycleLife}. ` : ''}${temp ? `Its operating temperature window is ${temp}. ` : ''}${ip ? `The enclosure is rated ${ip}.` : ''}`.trim(),
    });
  }

  // Q3: Scalability / Parallel expansion
  if (scalability) {
    faqs.push({
      question: `Can the ${product.model} be expanded in parallel or series for larger capacity?`,
      answer: `Yes. According to factory specifications, the ${product.model} supports: ${scalability}.${product.notes ? ` ${product.notes}` : ''}`,
    });
  }

  // Q4: Communication & Certifications
  if (communication || compliance) {
    faqs.push({
      question: `What communication interfaces and international certifications does ${product.model} include?`,
      answer: `${communication ? `It supports ${communication} communication for seamless inverter and BMS monitoring. ` : ''}${compliance ? `Factory compliance includes ${compliance} for international project deployment and global transport.` : ''}`.trim(),
    });
  }

  // Q5: B2B OEM / Datasheet
  faqs.push({
    question: `Does ${site.brandName} provide datasheets and OEM/ODM customization for ${product.model}?`,
    answer: `Yes. ${site.companyFullName} supplies complete technical datasheets, certification reports, factory FOB quotations, and OEM/ODM options (including private-label branding and BMS protocol tailoring) for distributors and EPC contractors.`,
  });

  return faqs;
}

// ============================================================================
// Schema.org Knowledge Graph Builders (Unified @id Entity Linking)
// ============================================================================

export function buildOrganizationNode(site: SiteConfig, about?: AboutContent): Record<string, unknown> {
  const baseUrl = getBaseUrl(site);
  const certList = about?.certifications?.map((c) => `${c.code} (${c.desc})`) || site.footer.certifications;

  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: site.companyFullName,
    alternateName: site.brandName,
    url: `${baseUrl}/`,
    description: site.footer.aboutText,
    logo: {
      '@type': 'ImageObject',
      '@id': `${baseUrl}/#logo`,
      url: `${baseUrl}${site.logoDark}`,
    },
    email: site.contact.email,
    telephone: site.contact.phone,
    contactPoint:
      site.contact.teamContacts && site.contact.teamContacts.length > 0
        ? site.contact.teamContacts.map((p) => ({
            '@type': 'ContactPoint',
            name: `${p.role} (${p.name})`,
            telephone: p.phone,
            contactType: p.role === 'GSD' ? 'sales' : 'executive',
            email: p.email,
            availableLanguage: ['English', 'Chinese'],
            ...(site.geo?.areaServed?.length ? { areaServed: site.geo.areaServed } : {}),
          }))
        : [
            {
              '@type': 'ContactPoint',
              telephone: site.contact.phone,
              contactType: 'sales',
              email: site.contact.email,
              availableLanguage: ['English'],
              ...(site.geo?.areaServed?.length ? { areaServed: site.geo.areaServed } : {}),
            },
          ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.contact.address,
    },
    ...(site.geo?.knowsAbout?.length ? { knowsAbout: site.geo.knowsAbout } : {}),
    ...(site.geo?.areaServed?.length ? { areaServed: site.geo.areaServed } : {}),
    hasCredential: certList.map((cert) => ({
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'certification',
      name: cert,
    })),
  };

  if (site.geo?.sameAs && site.geo.sameAs.length > 0) {
    org.sameAs = site.geo.sameAs;
  }

  return org;
}

export function buildWebSiteNode(site: SiteConfig): Record<string, unknown> {
  const baseUrl = getBaseUrl(site);
  return {
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    url: `${baseUrl}/`,
    name: site.brandName,
    description: site.defaultSeo.description,
    inLanguage: 'en',
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
  };
}

export function buildFaqSchema(faqs: FaqItem[], pageUrl: string): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildProductSchemas(product: ProductItem, site: SiteConfig): Array<Record<string, unknown>> {
  const baseUrl = getBaseUrl(site);
  const pageUrl = `${baseUrl}/products/${product.slug}/`;
  const imageUrl = `${baseUrl}${product.image}`;
  const additionalProperty = product.parameters.map((param) => ({
    '@type': 'PropertyValue',
    name: param.label,
    value: param.value,
  }));

  const hasMultipleVariants = Boolean(product.variants && product.variants.rows.length > 1);
  const primaryNode: Record<string, unknown> = {
    '@type': hasMultipleVariants ? 'ProductGroup' : 'Product',
    '@id': `${pageUrl}#product`,
    name: product.model,
    description: product.seoDescription,
    url: pageUrl,
    image: imageUrl,
    category: product.categoryLabel,
    material: 'LiFePO4 (Lithium Iron Phosphate)',
    brand: {
      '@type': 'Brand',
      name: site.brandName,
    },
    manufacturer: {
      '@id': `${baseUrl}/#organization`,
    },
    additionalProperty,
  };

  if (hasMultipleVariants && product.variants) {
    const headers = product.variants.headers;
    primaryNode.productGroupID = product.slug;
    primaryNode.variesBy = headers.slice(1);
    primaryNode.hasVariant = product.variants.rows.map((row) => ({
      '@type': 'Product',
      name: row[0],
      sku: row[0].replace(/\s+/g, '-').toUpperCase(),
      mpn: row[0],
      image: imageUrl,
      description: `${row[0]} (${product.categoryLabel}): ${headers
        .slice(1)
        .map((h, i) => `${h}: ${row[i + 1]}`)
        .join(', ')}`,
      brand: {
        '@type': 'Brand',
        name: site.brandName,
      },
      manufacturer: {
        '@id': `${baseUrl}/#organization`,
      },
      additionalProperty: headers.slice(1).map((h, i) => ({
        '@type': 'PropertyValue',
        name: h,
        value: row[i + 1],
      })),
    }));
  } else {
    primaryNode.sku = product.slug.toUpperCase();
    primaryNode.mpn = product.model;
  }

  const faqs = buildProductFaqs(product, site);
  return [primaryNode, buildFaqSchema(faqs, pageUrl)];
}

export function buildTechArticleSchema(post: BlogPost, site: SiteConfig): Record<string, unknown> {
  const baseUrl = getBaseUrl(site);
  const pageUrl = `${baseUrl}/insights/${post.slug}/`;
  return {
    '@type': 'TechArticle',
    '@id': `${pageUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    image: `${baseUrl}${post.image}`,
    datePublished: post.date,
    dateModified: post.updatedDate || post.date,
    inLanguage: 'en',
    articleSection: post.category,
    mainEntityOfPage: {
      '@id': `${pageUrl}#webpage`,
    },
    author: {
      '@type': 'Organization',
      name: post.author,
      url: `${baseUrl}/manufacturer/`,
    },
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['h1', '.geo-tldr', '.prose-article h2'],
    },
  };
}

export function buildProductCatalogSchema(products: ProductItem[], site: SiteConfig): Record<string, unknown> {
  const baseUrl = getBaseUrl(site);
  return {
    '@type': 'ItemList',
    '@id': `${baseUrl}/products/#itemlist`,
    name: `${site.brandName} LiFePO4 Battery & Energy Storage Product Catalog`,
    numberOfItems: products.length,
    itemListElement: products.map((p, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: p.model,
      description: p.shortTagline,
      url: `${baseUrl}/products/${p.slug}/`,
    })),
  };
}

export function buildCaseListSchema(cases: CaseItem[], site: SiteConfig): Record<string, unknown> {
  const baseUrl = getBaseUrl(site);
  return {
    '@type': 'ItemList',
    '@id': `${baseUrl}/cases/#itemlist`,
    name: `${site.brandName} Global Energy Storage Application Cases`,
    numberOfItems: cases.length,
    itemListElement: cases.map((c, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: c.title,
      description: `${c.location}: ${c.summary}`,
      url: `${baseUrl}/cases/#${c.slug}`,
    })),
  };
}
