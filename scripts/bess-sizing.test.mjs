import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllProducts } from '../src/lib/content.ts';
import { benchmarks, buildSizingCatalog, formatTarget, quoteHref, sizeSystem } from '../src/lib/bess-sizing.ts';

const catalog = buildSizingCatalog(getAllProducts());

test('3U modules keep their own discharge power and parallel limit', () => {
  const racks = catalog.lv.filter(({ href }) => href === '/products/lite-4900-5220-3u/');
  assert.deepEqual(racks.map(({ model, energy, power, maxCount }) => [model, energy, power, maxCount]), [
    ['lite 4900-3U', 4.9, 4.8, 15],
    ['lite 5220-3U', 5.2, 5.12, 15],
  ]);
});

test('three residential and three commercial benchmarks match the published catalog', () => {
  const results = benchmarks.map((input) => {
    const { need, variant, count, energy, power, limited } = sizeSystem(catalog, input);
    assert.equal(limited, false);
    assert.ok(energy >= need && count <= variant.maxCount);
    if (input.mode === 'ci') assert.ok(power * Math.sqrt(0.85) >= input.peak);
    return [input.mode, formatTarget(need), count, variant.model, energy];
  });
  assert.deepEqual(results, [
    ['home', '4.76', 1, 'lite 4900-3U', 4.9],
    ['home', '16.31', 1, 'AIR 5220-S4', 20.88],
    ['home', '43.48', 1, 'AIR 5220-H10', 52.2],
    ['ci', '220.59', 1, 'CIES-225K', 225],
    ['ci', '235.3', 1, 'CIES-241K', 241],
    ['ci', '735.3', 4, 'CIES-192K', 768],
  ]);
});

test('energy and power changes select new hardware and refresh the inquiry URL', () => {
  const cases = [
    { mode: 'home', architecture: 'lv', load: 3.5, reserve: 1, temperature: -24 },
    { mode: 'home', architecture: 'hv', load: 60, reserve: 3 },
    { mode: 'ci', daily: 150, peak: 75 },
    { mode: 'ci', daily: 150, peak: 125, hybrid: true },
    { mode: 'ci', daily: 160, peak: 100 },
  ];
  const links = cases.map((input) => {
    const selected = sizeSystem(catalog, input);
    const href = quoteHref(input, selected);
    const { pathname, searchParams } = new URL(href, 'https://example.invalid');
    assert.equal(pathname, '/contact/');
    assert.deepEqual([...searchParams.keys()], ['product', 'summary']);
    assert.equal(searchParams.get('product'), selected.variant.model);
    const summary = searchParams.get('summary');
    assert.ok(summary.includes(`${selected.count} × ${selected.variant.model}`));
    assert.ok(summary.includes(`${input.daily ?? input.load} kWh/day`));
    assert.ok(summary.includes(`${Number(selected.energy.toFixed(2))} kWh installed`));
    if (input.temperature) assert.ok(summary.includes('-24 °C'));
    if (input.mode === 'ci') assert.ok(summary.includes(`${input.peak} kW AC`) && summary.includes('C&I'));
    if (input.hybrid) assert.ok(summary.includes('short surge'));
    return href;
  });
  assert.equal(new Set(links).size, cases.length);
  assert.equal(sizeSystem(catalog, cases[2]).count, 1);
  assert.equal(sizeSystem(catalog, cases[3]).count, 2);
  assert.equal(sizeSystem(catalog, cases[4]).variant.href, '/products/cies-241k/');
});

test('C&I uses the 64 kW cabinet limit and flags dispatch beyond one bank', () => {
  assert.equal(catalog.ci.find(({ model }) => model === 'CIES-128K').power, 64);
  assert.notEqual(sizeSystem(catalog, { mode: 'ci', daily: 80, peak: 60 }).variant.model, 'CIES-128K');
  const input = { mode: 'ci', daily: 3500, peak: 1500 };
  const selection = sizeSystem(catalog, input);
  assert.equal(selection.limited, true);
  assert.equal(selection.count, 16);
  assert.equal(selection.energy, 3856);
  const summary = new URL(quoteHref(input, selection), 'https://example.invalid').searchParams.get('summary');
  assert.match(summary, /Level 3 Parallel Box/);
  assert.match(summary, /additional banks/);
});
