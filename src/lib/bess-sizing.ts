import type { ProductItem } from './content';
import { requiredParam as spec } from './geo.ts';

export { spec };
export const readNumber = (value: string | undefined, pattern: RegExp) => {
  const number = value?.match(pattern)?.[1];
  if (number === undefined) throw new Error(`Cannot read ${pattern} from ${value}`);
  return Number(number.replaceAll(',', ''));
};

function getVariants(product: ProductItem, kind: 'unit' | 'tower' | 'rack' | 'cabinet') {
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
  const stackedLv = kind === 'tower' && product.category === 'low-voltage-ess';
  const powerType = kind === 'cabinet' || slug === 'md-aio-6k16' ? 'AC' : 'DC';

  return variants.rows.map((row) => {
    const column = (header: string) => row[variants.headers.indexOf(header)];
    // LV stacks share a module limit. HV stacks instead have a per-string tower limit.
    const modules = stackedLv ? readNumber(column('Modules'), /^(\d+) Modules/i) : 1;
    const energy = readNumber(column('Energy'), /([\d.]+)\s*kWh/i);
    // In paired charge / discharge ratings, the last kW figure is discharge power.
    const power = readNumber(column('Output'), /([\d.]+)\s*kW(?!.*kW)/i);
    return {
      model: row[0],
      href: row[0] === 'MD-CL125-261' ? '/products/md-cl125-261/' : `/products/${slug}/`,
      kind,
      energy,
      power,
      powerType,
      voltage: column('Nominal Voltage') ?? spec(product, /^Nominal Voltage$/),
      operatingVoltage: column('Operating Vdc') ?? product.parameters.find(({ label }) => label === 'Operating Voltage')?.value,
      protection,
      temperature,
      chargeMin,
      dischargeMin,
      cycleLife,
      cycles: readNumber(cycleLife, /([\d,]+)\+?\s*Cycles/i),
      maxCount: Math.floor(maxParallel / modules),
      scalability: parallel,
    };
  });
}

export function buildSizingCatalog(products: ProductItem[]) {
  const getProduct = (slug: string) => {
    const product = products.find((item) => item.slug === slug);
    if (!product) throw new Error(`Missing calculator product ${slug}`);
    return product;
  };
  const variants = (slug: string, kind: Parameters<typeof getVariants>[1]) => getVariants(getProduct(slug), kind);
  return {
    lv: [
      ...variants('md-r48-rack', 'unit'),
      ...variants('md-r51-lv-rack', 'unit'),
      ...variants('md-lw-touch-ess', 'unit'),
      ...variants('md-wb-ip65-wall', 'unit'),
      ...variants('md-f16r-roller', 'unit'),
      ...variants('md-ls-e-stack', 'tower'),
      ...variants('md-ls-p-stack', 'tower'),
      ...variants('md-aio-6k16', 'unit'),
    ],
    hv: [...variants('md-hs-hv-stack', 'tower'), ...variants('md-hr-hv-rack', 'rack')],
    ci: [...variants('md-ca-air-ci', 'cabinet'), ...variants('md-cl-liquid-ci', 'cabinet')],
    supercapModel: getProduct('supercapacitor-48v-165f').model,
    cellModel: getProduct('cell-314ah-md-lfp314').model,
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
  { mode: 'ci', daily: 140, peak: 100 },
  { mode: 'ci', daily: 500, peak: 250 },
];

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
export const formatTarget = (kWh: number) => number.format(Math.ceil(kWh * 100) / 100);

function match(variants: Variant[], needEnergy: number, needPower = 0) {
  return variants.map((variant) => {
    const count = Math.max(Math.ceil(needEnergy / variant.energy), Math.ceil(needPower / variant.power));
    return { variant, count, energy: variant.energy * count, power: variant.power * count };
  }).filter(({ variant, count }) => count <= variant.maxCount)
    .sort((a, b) => a.count - b.count || a.energy - b.energy)[0];
}

function limitedBank(variants: Variant[], need: number) {
  const variant = variants.reduce((largest, item) =>
    item.energy * item.maxCount > largest.energy * largest.maxCount ? item : largest);
  const count = variant.maxCount;
  return { need, variant, count, energy: count * variant.energy, power: count * variant.power, limited: true };
}

// Prefer fewer parallel units, then less unused nameplate energy. Both the static
// benchmarks and the interactive results use this same catalog and ranking.
export function sizeSystem(catalog: Catalog, input: SizingInput) {
  const { dod, homeEfficiency, ciEfficiency } = catalog;
  if (input.mode === 'home') {
    const need = input.load * input.reserve / (dod * homeEfficiency);
    const fit = match(catalog[input.architecture], need);
    if (!fit) return limitedBank(catalog[input.architecture], need);
    return { need, ...fit, limited: false };
  }
  const need = input.daily / (dod * ciEfficiency);
  const dcPower = input.peak / Math.sqrt(ciEfficiency);
  // HV batteries need a separate PCS. Integrated cabinets already specify AC power.
  const fit = match(catalog.hv, need, dcPower) ?? match(catalog.ci, need, input.peak);
  if (fit) return { need, ...fit, limited: false };

  return limitedBank(catalog.ci, need);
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
    count > 1 && 'Confirm parallel protection, controls and bus limits with engineering.',
    input.mode === 'ci' && input.hybrid && 'Review short surge support.',
    input.mode === 'ci' && 'Confirm PCS sizing and AC output over the operating voltage range.',
    limited && 'This bank cannot meet the full target. Please provide an engineering quote for additional banks.',
  ].filter(Boolean).join('\n');
  return `/contact/?${new URLSearchParams({ product: variant.model, summary })}`;
}
