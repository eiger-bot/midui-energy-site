import type {
  BlogPost,
  CaseItem,
  FaqItem,
  ProductItem,
  SiteConfig,
} from './content';
import { getJointFactoriesContent } from './content';
import { isContentDate } from './content-source.mjs';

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
    series: '48V / 51.2V Home ESS',
    categorySlug: 'low-voltage-ess',
    voltage: '48 V / 51.2 Vdc',
    capacityRange: '4.8 – 30.72 kWh',
    scalability: 'Single unit to 32 modules by model',
    cycleLife: '6,000 cycles or more by model',
    protection: 'IP20 – IP65 by model, confirm enclosure',
    idealUse: 'Home solar, telecom racks and three-phase backup',
  },
  {
    series: 'MD-LTO Series · Ultra-Low-Temp LTO Batteries',
    categorySlug: 'lto-batteries',
    voltage: '2.3–2.4 V cells / 48 V racks / up to 150 kW BESS',
    capacityRange: '20–40 Ah cells · 1.92–100 kWh systems',
    scalability: '20S telecom strings to MWh polar banks',
    cycleLife: '15,000 – 30,000 cycles (cell ratings)',
    protection: 'Unheated −40°C charge / −50°C discharge (cells)',
    idealUse: 'Polar telecom base stations, alpine microgrids, EV charger grid boosters & hybrid AGC',
  },
  {
    series: 'MD-SC Series · Dry Electrodes, EDLC Cells & Modules',
    categorySlug: 'supercapacitors',
    voltage: '3.0 V cells & 12–170 Vdc modules',
    capacityRange: '5.8 – 3,400 F · Peak up to 3,829 A',
    scalability: 'Dry foils to balanced strings (MD-SC48165 ceiling 800 V DC)',
    cycleLife: '1,000,000+ cycles by model and duty',
    protection: 'IP20 – IP65 industrial modules · −40°C to +65°C',
    idealUse: 'Engine starting, grid frequency response, DVR ride-through, wind pitch and rail regeneration',
  },
  {
    series: 'MD-SUB Series · Deep-Sea & Subsea Packs',
    categorySlug: 'marine-subsea',
    voltage: '14.4 – 345.6 Vdc (12–520 V custom)',
    capacityRange: '1.35 – 55.37 kWh (74.27 kWh pair)',
    scalability: 'Single canister, dual-rail or 533mm split pair',
    cycleLife: 'Confirm for the mission profile',
    protection: 'SS wet pressure canister or dry-hull conformal pack',
    idealUse: 'Untethered AUV/UUVs, 324/533mm hulls, ocean gliders & seabed landers',
  },
  {
    series: 'MD-HS / MD-HR HV systems & MD-CA / MD-CL PV-BESS cabinets',
    categorySlug: 'high-voltage-ci-ess',
    voltage: '153.6–512 Vdc HV / 512–832 Vdc cabinets',
    capacityRange: '15.36–51.20 kWh HV / 105.47–261.25 kWh cabinets',
    scalability: 'One tower or rack per string · up to 4 air-cooled or 5 liquid-cooled cabinets with EMS approval',
    cycleLife: '6,000+ HV · 6,000–8,000 cabinet cycles by model',
    protection: 'Indoor tower (verify IP20), IP54 rack or outdoor IP54 cabinet',
    idealUse: 'High-voltage inverters, commercial DC storage and 50–125 kW AC peak shaving',
  },
  {
    series: '100Ah / 314Ah Prismatic & 35.5Ah UAV Pouch',
    categorySlug: 'core-cells',
    voltage: '3.2 V / 3.57 V',
    capacityRange: '126.7 – 1,004.8 Wh / cell',
    scalability: 'OEM Pack Integration',
    cycleLife: '1,000 / 4,000 / ≥8,000 cycles by cell',
    protection: 'Prismatic LFP (MD-LFP314 ≤5,000 m) & UAV pouch (≥320 Wh/kg class, −40°C discharge)',
    idealUse: 'High-rate 3C/10C pulse packs, utility BESS & industrial UAVs',
  },
  {
    series: '12V / 24V LiFePO₄ Series',
    categorySlug: '12v-24v-lifepo4',
    voltage: '12.8 V / 25.6 V',
    capacityRange: '102.4 Wh – 7.17 kWh',
    scalability: 'MD-D24 up to 2S2P, verify each BMS',
    cycleLife: '4,000 – 6,000+ where specified',
    protection: 'MD-LW24 IP50, MD-D24 IP65',
    idealUse: 'Vehicle auxiliary power, lead-acid replacement and remote loads',
  },
  {
    series: 'MD-P portable stations',
    categorySlug: 'portable-power',
    voltage: '220 Vac / 50 Hz',
    capacityRange: '384 – 5,120 Wh class',
    scalability: 'Individual hand-carried or wheeled unit',
    cycleLife: 'Request duty-specific data',
    protection: 'Confirm site exposure before use',
    idealUse: '500 – 3,500 W AC for lighting, tools and mobile backup',
  },
];

export function getBaseUrl(site: SiteConfig): string {
  return site.siteUrl.replace(/\/$/, '');
}

export function getContentLastUpdated(site: SiteConfig, products: ProductItem[], cases: CaseItem[], posts: BlogPost[]) {
  const dates = [
    site.geo?.lastUpdated,
    getJointFactoriesContent().updatedDate,
    ...products.map((product) => product.updatedDate),
    ...cases.map((item) => item.updatedDate),
    ...posts.map((post) => post.updatedDate || post.date),
  ];
  return dates.filter(isContentDate).sort().at(-1);
}

export function caseEvidenceLabel(type: CaseItem['evidenceType']): string {
  if (type === 'verified-deployment') return 'Verified Deployment';
  if (type === 'representative-application') return 'Representative Engineering Scheme';
  if (type === 'engineering-target') return 'Engineering Target';
  return 'Application Case';
}

export function findParamValue(product: ProductItem, patterns: RegExp[]): string | undefined {
  for (const param of product.parameters) {
    if (patterns.some((re) => re.test(param.label))) {
      return param.value;
    }
  }
  return undefined;
}

export function requiredParam(product: ProductItem, label: RegExp): string {
  const value = findParamValue(product, [label]);
  if (!value) throw new Error(`Missing ${label} for ${product.slug}`);
  return value;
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
  const facts: Array<[string, string | undefined]> = [];
  const cycleLife = param(/cycle life/i);
  const protection = param(/^ingress protection/i)?.match(/\bIP\d{2}\b/i)?.[0];
  const energy = param(/^battery energy$/i) ?? getVariantRange(product, /energy/i);

  switch (product.category) {
    case 'core-cells':
      facts.push(
        ['Voltage / Capacity', param(VOLTAGE_AND_ENERGY)],
        ['C-Rate', param(/^c-rate capability/i)],
        ['Power Rate', param(/^power rate/i)],
        ['Energy Density', param(/^energy density$/i)],
        ['Cold Discharge', param(/^extreme-cold performance/i)],
        ['Internal Resistance', param(/^internal resistance/i)],
        ['Cycle Life', cycleLife],
      );
      break;
    case 'lto-batteries':
      facts.push(
        ['Nominal Rating', param(/^Nominal Voltage & Energy$/)],
        ['Voltage Range', param(/^Operating Voltage Range$/) ?? getVariantRange(product, /^Operating Vdc$/)],
        ['Temperature', param(/^Operating Temperature$/)],
        ['Cell Cycle Life', cycleLife],
        ['Interface', param(/^Communication Interface$/)],
        ['Enclosure', protection],
      );
      break;
    case 'supercapacitors':
      if (product.slug === 'supercapacitor-dry-electrodes') {
        facts.push(
          ['Coated Width', param(/^Coated Width/)],
          ['Median Thickness', param(/^Median Thickness/)],
          ['Areal Capacitance', param(/^Reference Areal Capacitance/)],
          ['Environment', param(/^Environmental Window/)],
        );
      } else if (product.slug === 'supercapacitor-3v-cells') {
        facts.push(
          ['Rated Voltage', param(/^Rated Voltage/)],
          ['Rated Capacitance', param(/^Rated Capacitance/)],
          ['DC ESR', param(/^DC ESR/)],
          ['Cycle Life', cycleLife],
        );
      } else {
        const nominal = param(VOLTAGE_AND_SURGE);
        facts.push(
          ['Rated Capacitance', param(/^Rated Capacitance/)],
          [nominal ? 'Nominal / Surge Voltage' : 'Full Charge / Input Voltage', nominal ?? param(/^Full Charge \/ Input Voltage/)],
          ['Peak Current', param(/peak current/i)?.split('|').at(-1)?.trim()],
          ['Cold Cranking Current', param(/^Cold Cranking Current/)],
          ['Cycle Life', cycleLife],
        );
      }
      break;
    case 'marine-subsea':
      facts.push(
        ['Nominal Voltage', param(/^Nominal Voltage$/i)],
        ['Rated Energy', param(/^Rated Energy$/i)],
        ['Mass / Specific Energy', param(/^Mass & Specific Energy$/i)],
        ['Communication', param(/^Communication Interface$/i)],
      );
      break;
    case 'portable-power':
      facts.push(
        ['Battery Energy', energy?.replace(/ \([^)]*\)/g, '')],
        ['Continuous AC', getVariantRange(product, /^Output$/)],
        ['PV Input', getVariantRange(product, /^PV Input$/)?.replace(/ \([^)]*\)/g, '')],
        ['Warranty', param(/^Warranty$/)],
      );
      break;
    case '12v-24v-lifepo4':
      facts.push(
        ['Nominal Voltage', getVariantRange(product, /^Nominal Voltage$/)],
        ['Capacity', getVariantRange(product, /^Capacity$/)],
        ['Energy', energy],
        ['Protection', protection],
        ['Terminals', getVariantRange(product, /^Terminal$/)],
      );
      break;
    default: {
      const output = getVariantRange(product, /^Output$/)?.replace(/ \(.*?kVA max\)/g, '');
      const ac = output?.includes('AC');
      facts.push(
        ['Nominal Voltage', param(NOMINAL_VOLTAGE) ?? getVariantRange(product, /^nominal v/i)],
        ['Nominal Energy', energy],
        [ac ? 'Rated AC Output' : product.slug === 'md-hs-hv-stack' ? 'DC Charge / Discharge' : 'DC Ratings', output],
        ['Protection', param(/^ingress protection/i)],
      );
    }
  }
  return facts.flatMap(([label, value]) => value ? [{ label, value }] : []).slice(0, 4);
}

const BATTERY_TYPES: Record<string, string> = {
  'lto-batteries': 'lithium titanate ultra-low-temperature battery',
  '12v-24v-lifepo4': 'LiFePO4 battery pack',
  'low-voltage-ess': 'residential energy storage system',
  'high-voltage-ci-ess': 'battery energy storage system',
  'portable-power': 'portable power station',
};

export const PRODUCT_PORTFOLIO = 'residential ESS, LTO ultra-low-temperature batteries, dry-electrode supercapacitors from foils and cells to engine starters and industrial modules, marine and subsea batteries, high-voltage and C&I storage, prismatic LFP and UAV pouch cells, 12V/24V batteries and portable power';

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
  'CE', 'RoHS', 'REACH', 'UN38.3', 'IEC 62619', 'IEC 61000', 'UL 1973', 'UL 9540A',
].map((name) => [name.toUpperCase(), name]));

export function getProductCertifications(product: ProductItem): string[] {
  const declared = product.certifications?.filter((entry) => typeof entry === 'string') ?? [];
  const entries = declared.length ? declared : product.parameters
    .filter(({ label }) => /^compliance(?: & supply| references.*)?$/i.test(label))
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
  const cycleLife = findParamValue(product, [/cycle life/i])?.split(';').at(-1)?.trim();
  const scalability = findParamValue(product, [/scalability/i]);
  const communication = findParamValue(product, [/communication/i]);
  const temp = findParamValue(product, [/^operating temperature/i]);
  const coldPerformance = findParamValue(product, [/^extreme-cold performance$/i]);
  const ip = findParamValue(product, [/^ingress protection/i]);
  const compliance = findParamValue(product, [/compliance/i]);
  const certifications = getProductCertifications(product);
  // Q1: Core specs & models
  const modelList =
    product.variants && product.variants.rows.length > 1
      ? `Available configurations include ${product.variants.rows.map((r) => r[0]).join(', ')}.`
      : '';
  faqs.push({
    question: `What are the core specifications of the ${product.model}?`,
    answer: `${product.model} is supplied by ${site.brandName} through its engineering and joint smart manufacturing partnerships. ${product.shortTagline} ${modelList}`.trim(),
  });

  // Q2: Cycle life & operating temperature
  if (cycleLife || temp || coldPerformance) {
    faqs.push({
      question: `How is ${product.model} rated for ${[
        cycleLife && 'cycle life',
        temp && 'operating temperature',
        coldPerformance && 'cold-weather discharge',
      ].filter(Boolean).join(' and ')}?`,
      answer: `${cycleLife ? `The ${product.model} is rated for ${cycleLife}. ` : ''}${temp ? `Operating temperature is ${temp}. ` : ''}${coldPerformance ? `Cold-weather discharge rating is ${coldPerformance}. ` : ''}${ip ? `Enclosure specification: ${ip}.` : ''}`.trim(),
    });
  }

  // Q3: Scalability / Parallel expansion
  if (scalability) {
    faqs.push({
      question: `Can the ${product.model} be expanded in parallel or series for larger capacity?`,
      answer: `Expansion guidance for ${product.model}: ${scalability}.${product.notes ? ` ${product.notes}` : ''}`,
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
      answer: `${communication ? `The communication specification lists ${communication}. ` : ''}${listedCompliance ? `The catalog references ${listedCompliance}. Request the applicable reports and check model coverage before ordering.` : ''}`.trim(),
    });
  }

  // Q5: B2B OEM / Datasheet
  faqs.push({
    question: `Does ${site.brandName} provide datasheets and OEM/ODM customization for ${product.model}?`,
    answer: `Contact ${site.companyFullName} for the model datasheet, any available compliance documentation, a project quotation with agreed delivery terms, and OEM/ODM options for your project.`,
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
      name: 'Standards and documentation to verify',
      value: complianceStandards.join(', '),
    });
  }

  const hasMultipleVariants = Boolean(product.variants && product.variants.rows.length > 1);
  if (product.variants?.rows.length === 1) {
    const { headers, rows } = product.variants;
    headers.slice(1).forEach((name, i) => additionalProperty.push({
      '@type': 'PropertyValue', name, value: rows[0][i + 1],
    }));
  }
  const manufacturerName = product.manufacturerName?.trim();
  const manufacturer = manufacturerName
    ? { manufacturer: { '@type': 'Organization', name: manufacturerName } }
    : {};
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
    mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
    ...manufacturer,
    additionalProperty,
    ...(hasCertification.length ? { hasCertification } : {}),
  };

  if (hasMultipleVariants && product.variants) {
    const headers = product.variants.headers;
    primaryNode.productGroupID = product.slug;
    // Current variants differ by electrical and engineering specs, not retail attributes.
    primaryNode.hasVariant = product.variants.rows.map((row) => ({
      '@type': 'Product',
      ...(product.slug === 'md-cl-liquid-ci' && row[0] === 'MD-CL125-261' ? {
        '@id': `${baseUrl}/products/md-cl125-261/#product`,
        url: `${baseUrl}/products/md-cl125-261/`,
      } : {}),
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
      ...manufacturer,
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
      description: `${caseEvidenceLabel(c.evidenceType)} · ${c.location} — ${c.summary}`,
      url: `${baseUrl}/cases/#${c.slug}`,
    })),
  };
}
