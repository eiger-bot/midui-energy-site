import type { ProductItem } from './content';
import { requiredParam as spec } from './geo.ts';

export { spec };
export const readNumber = (value: string | undefined, pattern: RegExp) => {
  const number = value?.match(pattern)?.[1];
  if (number === undefined) throw new Error(`Cannot read ${pattern} from ${value}`);
  return Number(number.replaceAll(',', ''));
};

function getVariants(product: ProductItem, kind: 'unit' | 'tower' | 'cabinet') {
  const { slug } = product;
  const variants = product.variants;
  if (!variants?.rows.length) throw new Error(`Missing calculator variants for ${slug}`);
  const parallel = spec(product, /^Scalability$/);
  const maxParallel = readNumber(parallel, /Max\.\s*(\d+)/i);
  const cycleLife = spec(product, /^Cycle Life$/);
  const protection = spec(product, /^Ingress Protection$/);
  const temperature = spec(product, /^Operating Temperature$/);
  const chargeMin = readNumber(temperature, /Charge: (-?\d+)/);
  const dischargeMin = readNumber(temperature, /Discharge: (-?\d+)/);
  const stackedLv = slug === 'air-5220-s-series';
  const energyColumn = variants.headers.findIndex((label) => /^(?:Battery Energy|Energy(?: \(kWh\))?)$/.test(label));
  const energyPattern = /([\d.]+) kWh/;
  const baseEnergy = readNumber(variants.rows[0][energyColumn], energyPattern);

  return variants.rows.map((row, index) => {
    const column = (header: RegExp) => row[variants.headers.findIndex((label) => header.test(label))];
    const energy = readNumber(row[energyColumn], energyPattern);
    // Rack modules list a pair of model-specific kW values in variant order.
    const powerSpec = slug === 'lite-4900-5220-3u'
      ? spec(product, /^Discharge Power \(/).split('/')[index]
      : column(/^(?:DC Reference Power|Rated Discharge Power|Charge \/ Discharge) \((?:A \/ )?kW\)$/)
      ?? spec(product, /^(Charge \/ Discharge Power|Rated Discharge Power|Discharge Current & Power)$/);
    // The smallest CIES cabinet has a lower nominal rating than its voltage × current reference.
    const power = slug === 'cies-128k-241k' && energy === baseEnergy
      ? readNumber(spec(product, /^Nominal DC Discharge Power$/), /^([\d.]+)/)
      : readNumber(powerSpec, /([\d.]+)\s*kW(?!.*kW)/);
    return {
      model: row[0],
      href: row[0] === 'CIES-241K' ? '/products/cies-241k/' : `/products/${slug}/`,
      kind,
      energy,
      power,
      voltage: column(/^Nominal (?:Voltage|Vdc)$/) ?? spec(product, /^Nominal Voltage$/),
      operatingVoltage: column(/^Operating Vdc$/),
      protection,
      temperature,
      chargeMin,
      dischargeMin,
      cycleLife,
      cycles: readNumber(cycleLife, /([\d,]+) Cycles/),
      maxCount: stackedLv
        ? Math.floor(maxParallel / Math.round(energy / baseEnergy))
        : maxParallel,
      parallelBox: parallel.includes('Level 3 Parallel Box') && 'Level 3 Parallel Box',
    };
  });
}

export function buildSizingCatalog(products: ProductItem[]) {
  const getProduct = (slug: string) => {
    const product = products.find((item) => item.slug === slug);
    if (!product) throw new Error(`Missing calculator product ${slug}`);
    return product;
  };
  const variants = (slug: string, kind: 'unit' | 'tower' | 'cabinet') => getVariants(getProduct(slug), kind);
  return {
    lv: [
      ...variants('lite-4900-5220-3u', 'unit'),
      ...variants('lite-5220-air-5220', 'unit'),
      ...variants('lite-10k5-air-11k7', 'unit'),
      ...variants('lite-14k3-air-16k', 'unit'),
      ...variants('air-5220-s-series', 'tower'),
      ...variants('air-28k6-air-32k1', 'cabinet'),
    ],
    hv: variants('air-5220-h-series', 'tower'),
    ci: variants('cies-128k-241k', 'cabinet'),
    supercapModel: getProduct('supercapacitor-48v-165f').model,
    dod: 0.8,
    homeEfficiency: 0.92,
    ciEfficiency: 0.85,
  };
}

export type Catalog = ReturnType<typeof buildSizingCatalog>;
export type Variant = Catalog['lv'][number];
export type SizingInput =
  | { mode: 'home'; architecture: 'lv' | 'hv'; load: number; reserve: number; temperature?: number }
  | { mode: 'ci'; daily: number; peak: number; hybrid?: boolean };

export const benchmarks: SizingInput[] = [
  { mode: 'home', architecture: 'lv', load: 3.5, reserve: 1 },
  { mode: 'home', architecture: 'lv', load: 12, reserve: 1 },
  { mode: 'home', architecture: 'hv', load: 16, reserve: 2 },
  { mode: 'ci', daily: 150, peak: 75 },
  { mode: 'ci', daily: 160, peak: 100 },
  { mode: 'ci', daily: 500, peak: 250 },
];

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
export const formatTarget = (kWh: number) => number.format(Math.ceil(kWh * 100) / 100);

function match(variants: Variant[], needEnergy: number, needPower = 0, energyLimit = Infinity) {
  return variants.map((variant) => {
    const count = Math.max(Math.ceil(needEnergy / variant.energy), Math.ceil(needPower / variant.power));
    return { variant, count, energy: variant.energy * count, power: variant.power * count };
  }).filter(({ variant, count, energy }) => count <= variant.maxCount && energy <= energyLimit)
    .sort((a, b) => a.count - b.count || a.energy - b.energy)[0];
}

// Prefer fewer parallel units, then less unused nameplate energy. Both the static
// benchmarks and the interactive results use this same catalog and ranking.
export function sizeSystem(catalog: Catalog, input: SizingInput) {
  const { dod, homeEfficiency, ciEfficiency } = catalog;
  if (input.mode === 'home') {
    const need = input.load * input.reserve / (dod * homeEfficiency);
    const fit = match(catalog[input.architecture], need);
    if (!fit) throw new Error('Home load exceeds the supported calculator range');
    return { need, ...fit, limited: false };
  }
  const need = input.daily / (dod * ciEfficiency);
  const dcPower = input.peak / Math.sqrt(ciEfficiency);
  const fit = (need < 100 ? match(catalog.hv, need, dcPower, 100) : undefined)
    ?? match(catalog.ci, need, dcPower);
  if (fit) return { need, ...fit, limited: false };

  const variant = catalog.ci.reduce((largest, item) => item.energy > largest.energy ? item : largest);
  const count = variant.maxCount;
  return { need, variant, count, energy: count * variant.energy, power: count * variant.power, limited: true };
}

// Only engineering requirements belong in the URL. Keep tariff and project cost inputs local.
export function quoteHref(input: SizingInput, selection: ReturnType<typeof sizeSystem>) {
  const { variant, need, count, energy, limited } = selection;
  const summary = [
    input.mode === 'home'
      ? `Home solar ESS (${input.architecture.toUpperCase()}) · ${input.load} kWh/day · ${input.reserve} ${input.reserve === 1 ? 'day' : 'days'} of backup`
      : `C&I peak shaving · ${input.daily} kWh/day · ${input.peak} kW AC peak`,
    `Nominal target ${formatTarget(need)} kWh`,
    `${count} × ${variant.model} · ${number.format(energy)} kWh installed`,
    input.mode === 'home' && input.temperature !== undefined && `Minimum ambient ${input.temperature} °C`,
    count > 1 && variant.parallelBox && `Requires ${variant.parallelBox}`,
    input.mode === 'ci' && input.hybrid && 'Review short surge support.',
    input.mode === 'ci' && 'Confirm PCS sizing and AC output over the operating voltage range.',
    limited && 'This bank cannot meet the full target. Please size additional banks.',
  ].filter(Boolean).join('\n');
  return `/contact/?${new URLSearchParams({ product: variant.model, summary })}`;
}
