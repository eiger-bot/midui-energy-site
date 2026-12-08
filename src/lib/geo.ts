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
    capacityRange: '1.28 – 8.0 kWh',
    scalability: 'Series / Parallel (up to 2S4P)',
    cycleLife: '6,000 – 8,000 Cycles',
    protection: 'IP20 – IP54',
    idealUse: 'Lead-acid replacement, RV/marine, telecom & small off-grid solar',
  },
  {
    series: '48V / 51.2V Home ESS',
    categorySlug: 'low-voltage-ess',
    voltage: '48 V / 51.2 Vdc',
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
    series: '100Ah / 314Ah Prismatic & 35.5Ah UAV Pouch',
    categorySlug: 'core-cells',
    voltage: '3.2 V / 3.57 V',
    capacityRange: '126.7 – 1,004.8 Wh / cell',
    scalability: 'OEM Pack Integration',
    cycleLife: '1,000 – 8,000+ Cycles',
    protection: 'Prismatic LFP (MD-LFP314 ≤5,000 m) & ≥320 Wh/kg UAV Pouch (−40°C Discharge)',
    idealUse: 'High-rate 3C/10C pulse packs, utility BESS & industrial UAVs',
  },
  {
    series: 'MD-SC48165 · 48V 165F Supercapacitor',
    categorySlug: 'supercapacitors',
    voltage: '48 Vdc (Surge 51.3 V)',
    capacityRange: '165 F · 1s Peak 1,990 A',
    scalability: 'Series String up to 800 Vdc',
    cycleLife: '1,000,000 Cycles (10–15 Yrs)',
    protection: 'IP65 · −40~+65°C',
    idealUse: 'Grid frequency regulation, wind pitch control, rail & heavy-duty peak power',
  },
  {
    series: 'MD-SUB Series · Marine & Deep-Sea Packs',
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

const NOMINAL_VOLTAGE = /^nominal voltage$|^voltage$/i;
const VOLTAGE_AND_ENERGY = /^nominal voltage \/ (?:capacity|energy)$/i;
const VOLTAGE_AND_SURGE = /^nominal \/ surge voltage$/i;

function getVariantRange(product: ProductItem, headerPattern: RegExp): string | undefined {
  if (!product.variants) return undefined;

  const { headers, rows } = product.variants;
  const index = headers.findIndex((header) => headerPattern.test(header));
  if (index === -1) return undefined;

  const values = [...new Set(rows.map((row) => row[index]).filter(Boolean))];
  return values.length > 1 ? `${values[0]} – ${values[values.length - 1]}` : values[0];
}

export function extractProductQuickFacts(product: ProductItem): ProductQuickFact[] {
  const param = (...patterns: RegExp[]) => findParamValue(product, patterns);
  const voltageAndEnergy = param(VOLTAGE_AND_ENERGY);
  const cycleLife = param(/cycle life/i);
  const protection = param(/^ingress protection/i);
  const facts: Array<[string, string | undefined]> = [
    ['Voltage / Energy', voltageAndEnergy],
    ['Nominal / Surge Voltage', param(VOLTAGE_AND_SURGE)],
    ['Nominal Voltage', voltageAndEnergy ? undefined : (param(NOMINAL_VOLTAGE) ?? getVariantRange(product, /^nominal v/i))],
    ['AC Output', param(/^rated ac output$/i)],
    ['Energy Capacity', voltageAndEnergy ? undefined : (param(/^battery energy$/i) ?? getVariantRange(product, /energy/i))],
    ['Energy Density', param(/^energy density$/i)],
    ['Rated Capacitance', param(/^rated capacitance$/i)],
    ['Extreme-Cold Performance', param(/^extreme-cold performance$/i)],
    ['Cycle Life', cycleLife?.match(/(?:≥\s*)?[\d,]+\s*Cycles/i)?.[0] ?? cycleLife],
    ['Protection', protection?.match(/\bIP\d{2}\b/i)?.[0] ?? protection],
    ['Charge / Discharge Rate', param(/^c-rate capability$/i)],
    ['Power Rate', param(/^power rate$/i)],
    ['Operating Altitude', param(/^operating altitude$/i)],
    ['Cell Configuration', param(/^cell configuration$/i)],
    ['Communication', param(/^communication/i)],
    ['Dimensions', param(/^dimensions/i)],
    ['Compliance', param(/^compliance/i)],
  ];

  return facts.flatMap(([label, value]) => value ? [{ label, value }] : []).slice(0, 4);
}

function getProductTechnology(product: ProductItem): string {
  if (product.category === 'supercapacitors') return 'Electrostatic Double-Layer Supercapacitor (EDLC)';
  if (product.category === 'core-cells' && findParamValue(product, [/^cell model$/i]) === 'MD-UAV35.5') {
    return 'High-Energy-Density Lithium Pouch Cell (≥320 Wh/kg)';
  }
  if (product.category === 'marine-subsea') return 'Marine-Grade Lithium Battery Pack';
  return 'LiFePO4 (Lithium Iron Phosphate)';
}

export function buildProductFaqs(product: ProductItem, site: SiteConfig): FaqItem[] {
  if (product.faqs && product.faqs.length > 0) {
    return product.faqs;
  }

  const faqs: FaqItem[] = [];
  const cycleLife = findParamValue(product, [/cycle life/i]);
  const scalability = findParamValue(product, [/scalability/i]);
  const communication = findParamValue(product, [/communication/i]);
  const temp = findParamValue(product, [/^operating temperature/i]);
  const coldPerformance = findParamValue(product, [/^extreme-cold performance$/i]);
  const ip = findParamValue(product, [/^ingress protection/i])?.match(/\bIP\d{2}\b/i)?.[0];
  const compliance = findParamValue(product, [/compliance/i]);

  // Q1: Core specs & models
  const modelList =
    product.variants && product.variants.rows.length > 1
      ? `Available configurations include ${product.variants.rows.map((r) => r[0]).join(', ')}.`
      : '';
  faqs.push({
    question: `What are the core specifications of the ${product.model}?`,
    answer: `${product.model} from ${site.brandName} uses ${getProductTechnology(product)} technology. ${product.shortTagline} ${modelList}`.trim(),
  });

  // Q2: Cycle life & operating temperature
  if (cycleLife || temp || coldPerformance) {
    faqs.push({
      question: `How is ${product.model} rated for ${[
        cycleLife && 'cycle life',
        temp && 'operating temperature',
        coldPerformance && 'cold-weather discharge',
      ].filter(Boolean).join(' and ')}?`,
      answer: `${cycleLife ? `The ${product.model} is rated for ${cycleLife}. ` : ''}${temp ? `Operating temperature is ${temp}. ` : ''}${coldPerformance ? `Cold-weather discharge rating is ${coldPerformance}. ` : ''}${ip ? `The enclosure is rated ${ip}.` : ''}`.trim(),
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
      question: `What does the catalog list for ${[
        communication && 'communication interfaces',
        compliance && 'compliance documentation',
      ].filter(Boolean).join(' and ')} on ${product.model}?`,
      answer: `${communication ? `The communication specification lists ${communication}. ` : ''}${compliance ? `The product documentation lists ${compliance.split(' / ')[0]}.` : ''}`.trim(),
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
  const material = getProductTechnology(product);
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
    material,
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
      material,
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
    primaryNode.mpn = findParamValue(product, [/^(?:cell )?model$/i]) ?? product.model;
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
    name: `${site.brandName} Battery & Energy Storage Product Catalog`,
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
