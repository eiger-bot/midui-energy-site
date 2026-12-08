import type {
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

export function getSiteLastUpdated(site: SiteConfig): string | undefined {
  return site.geo?.lastUpdated;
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

const BATTERY_TYPES: Record<string, string> = {
  '12v-24v-lifepo4': 'LiFePO4 battery pack',
  'low-voltage-ess': 'residential energy storage system',
  'high-voltage-ci-ess': 'battery energy storage system',
  'portable-power': 'portable power station',
};

export const PRODUCT_PORTFOLIO = 'LiFePO₄ batteries and BESS, portable power stations, prismatic LiFePO₄ and UAV pouch cells, a 48V 165F EDLC supercapacitor module, and marine/subsea lithium battery packs';

export function getProductClassification(product: ProductItem) {
  const batteryType = BATTERY_TYPES[product.category];
  return {
    productTypeLabel: product.productTypeLabel || batteryType || product.categoryLabel,
    chemistry: product.chemistry
      || findParamValue(product, [/^(?:cell )?chemistry$/i, /^cell chemistry & cycle life$/i])?.split(';')[0].trim()
      || (batteryType ? 'LiFePO₄ (Lithium Iron Phosphate)' : undefined),
  };
}

const STANDARD_NAMES = new Map([
  'CE', 'RoHS', 'REACH', 'UN38.3', 'IEC 62619', 'IEC 61000', 'IEC 62040', 'UL 9540A',
].map((name) => [name.toUpperCase(), name]));

export function getProductCertifications(product: ProductItem): string[] {
  const declared = product.certifications?.filter((entry) => typeof entry === 'string') ?? [];
  const entries = declared.length ? declared : product.parameters
    .filter(({ label }) => /^compliance(?: & supply)?$/i.test(label))
    .flatMap(({ value }) => value.split(/[,;\/·]/u));

  const standards = entries.flatMap((entry) => {
    const trimmed = entry.trim();
    const key = trimmed.replace(/^UN\s*38\.3$/i, 'UN38.3').toUpperCase();
    const name = STANDARD_NAMES.get(key) ?? (declared.length ? trimmed : undefined);
    return name ? [name] : [];
  });
  return [...new Set(standards)];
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
  const certifications = getProductCertifications(product);
  const { chemistry, productTypeLabel } = getProductClassification(product);

  // Q1: Core specs & models
  const modelList =
    product.variants && product.variants.rows.length > 1
      ? `Available configurations include ${product.variants.rows.map((r) => r[0]).join(', ')}.`
      : '';
  faqs.push({
    question: `What are the core specifications of the ${product.model}?`,
    answer: `${product.model} from ${site.brandName} is a ${productTypeLabel}${chemistry ? ` (${chemistry})` : ''}. ${product.shortTagline} ${modelList}`.trim(),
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
  if (communication || compliance || certifications.length) {
    const listedCompliance = compliance?.split(' / ')[0] || certifications.join(', ');
    faqs.push({
      question: `What does the catalog list for ${[
        communication && 'communication interfaces',
        listedCompliance && 'compliance documentation',
      ].filter(Boolean).join(' and ')} on ${product.model}?`,
      answer: `${communication ? `The communication specification lists ${communication}. ` : ''}${listedCompliance ? `The product documentation lists ${listedCompliance}.` : ''}`.trim(),
    });
  }

  // Q5: B2B OEM / Datasheet
  faqs.push({
    question: `Does ${site.brandName} provide datasheets and OEM/ODM customization for ${product.model}?`,
    answer: `Contact ${site.companyFullName} for the model datasheet, any available compliance documentation, a factory FOB quotation, and OEM/ODM options for your project.`,
  });

  return faqs;
}

// ============================================================================
// Schema.org Knowledge Graph Builders (Unified @id Entity Linking)
// ============================================================================

export function buildOrganizationNode(site: SiteConfig): Record<string, unknown> {
  const baseUrl = getBaseUrl(site);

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
      streetAddress: site.contact.streetAddress || site.contact.address,
      addressLocality: 'Tianjin',
      addressRegion: 'Tianjin',
      addressCountry: 'CN',
    },
    ...(site.geo?.knowsAbout?.length ? { knowsAbout: site.geo.knowsAbout } : {}),
    ...(site.geo?.areaServed?.length ? { areaServed: site.geo.areaServed } : {}),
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
  const { chemistry, productTypeLabel } = getProductClassification(product);
  const hasCertification = (product.certifications ?? []).flatMap((entry) => {
    if (!entry || typeof entry !== 'object') return [];
    const name = typeof entry.name === 'string' && entry.name.trim();
    const issuer = typeof entry.issuedBy === 'string' && entry.issuedBy.trim();
    if (!name || !issuer) return [];
    const identification = typeof entry.identification === 'string' && entry.identification.trim();
    return [{
      '@type': 'Certification',
      name,
      issuedBy: { '@type': 'Organization', name: issuer },
      ...(identification ? { certificationIdentification: identification } : {}),
    }];
  });
  const additionalProperty = product.parameters.map((param) => ({
    '@type': 'PropertyValue',
    name: param.label,
    value: param.value,
  }));
  const complianceStandards = getProductCertifications(product);
  if (complianceStandards.length) {
    additionalProperty.push({
      '@type': 'PropertyValue',
      name: 'Compliance Standards',
      value: complianceStandards.join(', '),
    });
  }

  const hasMultipleVariants = Boolean(product.variants && product.variants.rows.length > 1);
  const primaryNode: Record<string, unknown> = {
    '@type': hasMultipleVariants ? 'ProductGroup' : 'Product',
    '@id': `${pageUrl}#product`,
    name: product.model,
    description: product.seoDescription,
    url: pageUrl,
    image: imageUrl,
    category: productTypeLabel,
    material: chemistry,
    brand: {
      '@type': 'Brand',
      name: site.brandName,
    },
    manufacturer: {
      '@id': `${baseUrl}/#organization`,
    },
    additionalProperty,
    ...(hasCertification.length ? { hasCertification } : {}),
  };

  if (hasMultipleVariants && product.variants) {
    const headers = product.variants.headers;
    primaryNode.productGroupID = product.slug;
    // Current variants differ by electrical and engineering specs, not retail attributes.
    primaryNode.hasVariant = product.variants.rows.map((row) => ({
      '@type': 'Product',
      name: row[0],
      sku: row[0].replace(/\s+/g, '-').toUpperCase(),
      mpn: row[0],
      image: imageUrl,
      material: chemistry,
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
  const [authorName, jobTitle] = post.author.split(/,\s*/, 2);
  const author = jobTitle
    ? {
        '@type': 'Person',
        name: authorName,
        jobTitle,
        worksFor: { '@id': `${baseUrl}/#organization` },
        url: `${baseUrl}/manufacturer/#engineering-team`,
      }
    : { '@type': 'Organization', name: authorName, url: `${baseUrl}/manufacturer/` };
  return {
    '@type': ['Article', 'TechArticle'],
    '@id': `${pageUrl}#article`,
    headline: post.title,
    description: post.excerpt,
    image: { '@type': 'ImageObject', url: `${baseUrl}${post.image}`, caption: post.imageAlt },
    datePublished: post.date,
    dateModified: post.updatedDate || post.date,
    inLanguage: 'en',
    articleSection: post.category,
    mainEntityOfPage: {
      '@id': `${pageUrl}#webpage`,
    },
    author,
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
