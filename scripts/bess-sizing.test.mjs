import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllProducts } from '../src/lib/content.ts';
import { benchmarks, buildSizingCatalog, formatTarget, quoteHref, sizeSystem } from '../src/lib/bess-sizing.ts';

const catalog = buildSizingCatalog(getAllProducts());

test('catalog covers all LV, HV and cabinet variants and retains both component references', () => {
  assert.deepEqual([catalog.lv.length, catalog.hv.length, catalog.ci.length], [20, 8, 4]);
  assert.match(catalog.supercapModel, /MD-SC48165/);
  assert.match(catalog.cellModel, /MD-LFP314/);
  const variants = [...catalog.lv, ...catalog.hv, ...catalog.ci];
  assert.equal(new Set(variants.map(v => v.model)).size, variants.length);
  for (const v of variants) {
    assert.ok(v.energy > 0 && v.power > 0 && v.maxCount > 0 && v.voltage);
    assert.equal(v.chargeMin, 0);
    assert.equal(v.dischargeMin, v.kind === 'cabinet' ? -25 : -20);
    assert.equal(v.cycles, v.model.startsWith('MD-CL') ? 8000 : 6000);
  }
});

test('rack, stack and all-in-one limits follow the selected model and module count', () => {
  const racks = catalog.lv.filter(({ href }) => href.endsWith('-rack/'));
  assert.deepEqual(racks.map(({ model, energy, power, maxCount }) => [model, energy, power, maxCount]), [
    ['MD-R48100', 4.8, 4.8, 32],
    ['MD-R51100', 5.12, 5.12, 15],
    ['MD-R51200', 10.24, 5.12, 15],
  ]);
  const stacks = catalog.lv.filter(v => v.kind === 'tower');
  assert.deepEqual(stacks.map(v => v.maxCount), [16, 8, 6, 5, 16, 10, 8, 6, 5]);
  assert.deepEqual(stacks.map(v => v.power), [5.12, 10.24, 10.24, 10.24, 6.14, 6.4, 6.4, 6.4, 6.4]);
  const aio = catalog.lv.find(v => v.model === 'MD-AIO-6K16');
  assert.deepEqual([aio.energy, aio.power, aio.powerType, aio.maxCount], [16, 6, 'AC', 1]);
  assert.ok(catalog.hv.every(v => v.maxCount === 1 && v.power === v.energy && v.powerType === 'DC'));
  assert.deepEqual(catalog.ci.map(v => [v.powerType, v.power, v.maxCount]), [
    ['AC', 50, 4], ['AC', 75, 4], ['AC', 100, 5], ['AC', 125, 5],
  ]);
});

test('three residential and three commercial benchmarks match the published catalog', () => {
  const results = benchmarks.map((input) => {
    const { need, variant, count, energy, power, limited } = sizeSystem(catalog, input);
    assert.equal(limited, false);
    assert.ok(energy >= need && count <= variant.maxCount);
    if (input.mode === 'ci') assert.ok(power >= input.peak && variant.powerType === 'AC');
    return [input.mode, formatTarget(need), count, variant.model, energy];
  });
  assert.deepEqual(results, [
    ['home', '4.76', 1, 'MD-R48100', 4.8],
    ['home', '16.31', 1, 'MD-LS20E', 20.48],
    ['home', '43.48', 1, 'MD-HS50', 51.2],
    ['ci', '220.59', 1, 'MD-CL125-261', 261.25],
    ['ci', '205.89', 1, 'MD-CL100-215', 215.04],
    ['ci', '735.3', 3, 'MD-CL125-261', 783.75],
  ]);
});

test('energy and power changes select new hardware and refresh the inquiry URL', () => {
  const cases = [
    { mode: 'home', architecture: 'lv', load: 3.5, reserve: 1, temperature: -24 },
    { mode: 'home', architecture: 'hv', load: 60, reserve: 3 },
    { mode: 'ci', daily: 150, peak: 75 },
    { mode: 'ci', daily: 150, peak: 126, hybrid: true },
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
    assert.ok(summary.includes(`${selected.energy.toLocaleString('en-US', { maximumFractionDigits: 2 })} kWh installed`));
    assert.equal(summary.includes('engineering quote'), selected.limited);
    if (input.temperature) assert.ok(summary.includes('-24 °C'));
    if (input.mode === 'ci') assert.ok(summary.includes(`${input.peak} kW AC`) && summary.includes('C&I'));
    if (input.hybrid) assert.ok(summary.includes('short surge'));
    return href;
  });
  assert.equal(new Set(links).size, cases.length);
  assert.equal(sizeSystem(catalog, cases[2]).count, 1);
  assert.equal(sizeSystem(catalog, cases[3]).count, 2);
  assert.equal(sizeSystem(catalog, cases[4]).variant.href, '/products/md-cl125-261/');
});

test('C&I checks standalone DC conversion once and uses integrated AC ratings directly', () => {
  const select = (daily, peak) => sizeSystem(catalog, { mode: 'ci', daily, peak });
  assert.equal(select(30, 47).variant.model, 'MD-HS50');
  assert.equal(select(30, 48).variant.model, 'MD-CA50-105');
  assert.equal(select(60, 50).count, 1);
  assert.equal(select(60, 51).variant.model, 'MD-CA75-161');
  assert.equal(select(150, 125).count, 1);
  assert.equal(select(150, 126).count, 2);
  assert.equal(select(710, 500).count, 4);
  assert.equal(select(888, 625).limited, false);
});

test('excess energy or power returns only the largest allowed bank and requests engineering', () => {
  for (const [input, count, energy] of [
    [{ mode: 'ci', daily: 889, peak: 100 }, 5, 1306.25],
    [{ mode: 'ci', daily: 100, peak: 626 }, 5, 1306.25],
    [{ mode: 'ci', daily: 3500, peak: 1500 }, 5, 1306.25],
    [{ mode: 'home', architecture: 'hv', load: 60, reserve: 3 }, 1, 51.2],
    [{ mode: 'home', architecture: 'lv', load: 100, reserve: 3 }, 16, 257.28],
  ]) {
    const selection = sizeSystem(catalog, input);
    assert.equal(selection.limited, true);
    assert.equal(selection.count, count);
    assert.equal(selection.count, selection.variant.maxCount);
    assert.equal(selection.energy, energy);
    const summary = new URL(quoteHref(input, selection), 'https://example.invalid').searchParams.get('summary');
    assert.match(summary, /engineering quote for additional banks/);
  }
});

test('all home slider settings respect the chosen architecture and its group limit', () => {
  for (const architecture of ['lv', 'hv']) {
    for (let load = 3; load <= 60; load += 0.5) {
      for (let reserve = 0.5; reserve <= 3; reserve += 0.5) {
        const selection = sizeSystem(catalog, { mode: 'home', architecture, load, reserve });
        const { variant, count, need, energy, limited } = selection;
        assert.ok(catalog[architecture].includes(variant));
        assert.ok(count >= 1 && count <= variant.maxCount);
        assert.equal(limited, energy < need);
      }
    }
  }
});
