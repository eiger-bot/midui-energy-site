// Offline A4 build. Prefer measured table layout, with a local browser fallback.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const build = path.join(root, '.datasheet-build');
const output = path.join(root, 'public/datasheets');
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const site = read('site-content/site.json');
const categories = site.productCategories.map(c => c.slug);
// The approved two-page Rev 4.0 series sheet is supplied as a release asset.
const officialSubsea = '/datasheets/midui-md-sub-marine-subsea-battery-datasheet.pdf';
const products = fs.readdirSync(path.join(root, 'site-content/products'))
  .filter(f => f.endsWith('.json')).map(f => read('site-content/products/' + f))
  .sort((a, b) => categories.indexOf(a.category) - categories.indexOf(b.category) || a.order - b.order);
const groups = new Map();
for (const product of products) {
  if (!/^\/datasheets\/midui-[a-z0-9-]+\.pdf$/.test(product.datasheetUrl)) throw Error('Unexpected datasheet path for ' + product.slug);
  if (product.datasheetUrl === officialSubsea) continue;
  if (!groups.has(product.datasheetUrl)) groups.set(product.datasheetUrl, []);
  groups.get(product.datasheetUrl).push(product);
}
const header = {
  brand: site.brandName, company: site.companyFullName, tagline: site.tagline,
  title: 'Product Supply Chain & Joint Smart Manufacturing Technical Datasheet',
  version: '2.0', date: site.geo.lastUpdated, site: site.siteUrl, address: site.contact.address,
  contacts: site.contact.teamContacts.map(c => [c.email, c.phone]),
};
const guidance = {
  'low-voltage-ess': [
    'For solar self-consumption and backup loads, check both usable energy and the inverter’s continuous and starting currents.',
    'Send the inverter model, firmware, pinout and intended parallel count. Confirm the BMS protocol, cable protection and applicable test reports for the selected model.',
  ],
  'lto-batteries': [
    'Match the load profile to the available energy at the minimum cell temperature.',
    'Verify the charge and discharge curves for the intended duty. System cutoffs can be more restrictive than cell limits.',
  ],
  supercapacitors: [
    'Match the voltage window and pulse profile to the EDLC rating.',
    'For series operation, check voltage sharing, insulation and cooling under repeated pulses.',
  ],
  'high-voltage-ci-ess': [
    'For commercial peak shaving and backup, match the full DC voltage window to the PCS and check AC demand against available power at low state of charge.',
    'Specify the PCS, control interfaces, site conditions and applicable grid requirements. Verify the test documents for the selected model and destination.',
  ],
  'core-cells': [
    'Assess cells at the intended temperature, current and cutoff voltage. Include interconnects, protection, cooling and enclosure mass in pack-level calculations.',
    'AC resistance (ACR) and pulse DCIR use different methods. Request DCIR curves at the intended state of charge, temperature, pulse duration and current before estimating voltage sag.',
  ],
  '12v-24v-lifepo4': [
    'For off-grid solar and standby power, check charging setpoints, sustained load current and the equipment’s low-voltage cutoff against the pack limits.',
    'Confirm series and parallel limits together with cable sizing, protection and charger settings. Request documentation for the exact model, revision and destination.',
  ],
  'portable-power': [
    'For mobile work and temporary backup, check start-up demand, battery-only running power and regional AC outlets before specifying the portable station.',
    'Provide the array open-circuit voltage at minimum site temperature, operating current, plug type and load schedule. Confirm charging limits and transport documents.',
  ],
};

// Application notes describe selection decisions. Numeric limits stay in the catalog tables.
const applications = {
  'md-aio-6k16': 'Pair 16.0 kWh of low-voltage storage with a 6 kW three-phase inverter. Review dual MPPT inputs, 380/400 V service and transfer time for backup loads.',
  'md-ca-air-ci': 'Size an outdoor IP54 solar battery cabinet for 50 or 75 kW AC. Compare 105.47 and 160.77 kWh storage, PV string limits and forced-air cooling.',
  'md-cl-liquid-ci': 'Compare 215.04 and 261.25 kWh liquid-cooled PV-BESS cabinets. Review 100 or 125 kW AC output, string inputs and battery power at low state of charge.',
  'md-d12-compact': 'Match a compact 12.8 V LiFePO4 battery to a lead-acid tray. Compare nine sizes from 8 to 76 Ah, terminal styles, current limits and weight.',
  'md-d12-deep-cycle': 'Compare six 12.8 V deep-cycle packs with M8 terminals, Bluetooth monitoring and 1.28–3.84 kWh of storage for auxiliary loads and solar backup.',
  'md-d24-ip65': 'Choose a native 25.6 V IP65 battery from 100 to 280 Ah. Compare Bluetooth availability, case dimensions and the 2S2P expansion limit.',
  'md-f16r-roller': 'Move the 119 kg MD-F16R into position on heavy-duty casters. The 51.2 V, 314 Ah indoor battery supports up to 200 A charge and discharge.',
  'md-hr-hv-rack': 'Choose a 30.72, 40.96 or 51.20 kWh IP54 high-voltage rack. Match the complete DC voltage window and CAN protocol to the power converter.',
  'md-hs-hv-stack': 'Select a 153.6–512 V high-voltage tower for a compatible inverter. Compare nominal and usable energy, DC power, floor loading and module count.',
  'md-ls-e-stack': 'Build a 10.24–30.72 kWh indoor solar bank from 51.2 V, 100 Ah modules. Check base current limits and inverter capability for each MD-LS E tower.',
  'md-ls-p-stack': 'Compare 10.24–30.72 kWh Pro towers with active balancing and a touchscreen. Plan single-tower output around the 125 A breaker and inverter limits.',
  'md-lw-touch-ess': 'Choose a 5.12, 11.78 or 16.08 kWh metal-clad home battery with a 4.3-inch touchscreen. Compare sustained DC output, pulse duration and terminal sizes.',
  'md-lw24-100': 'Review a 2.56 kWh metal-enclosed 24 V battery with CAN, RS485 and a touchscreen. Check the 20.0–28.8 V DC window and 120 A pulse limit.',
  'md-p-compact': 'Select a hand-carried 384 or 1,152 Wh solar station for lighting and small tools. Check 500 or 1,000 W pure sine AC output and MPPT input limits.',
  'md-p-wheeled': 'Compare wheeled LiFePO4 power stations for field tools. The MD-P5000 pairs a 5,120 Wh class battery with 3,500 W continuous AC and 2,100 W MPPT input.',
  'md-r48-rack': 'The MD-R48100 supplies 4.8 kWh nominal and 4.4 kWh usable energy for 48 V telecom racks and hybrid inverters. Check the 54.75 V charge limit.',
  'md-r51-lv-rack': 'Compare 5.12 and 10.24 kWh IP54 rack batteries for 51.2 V inverter banks. Both deliver up to 100 A, with different charge currents and rack depths.',
  'md-wb-ip65-wall': 'Compare MD-WB IP65 batteries from 5.12 to 16.08 kWh for outdoor wall or floor mounting. Specify optional heating and verify the inverter protocol.',
  'cell-100ah-md-lfp100': 'For a high-current pack, separate the sustained load from starting pulses. Verify heat rejection, interconnect losses and the recovery interval between pulses.',
  'cell-314ah-md-lfp314': 'For stationary storage, compare usable energy per string at the intended power rate. Check cell matching and cycle test conditions before projecting pack service life.',
  'cell-35-5ah-md-uav35-5': 'For cold-weather UAV projects, verify retained capacity at the mission current. Include interconnects, protection and enclosure mass in the flight battery budget.',
};

function comparison(product, group) {
  if (product.variants) return { title: 'Model configurations', ...product.variants };
  // Single-model product records use their original parameter fields for the comparison.
  const parameter = (p, pattern) => {
    const item = p.parameters.find(v => pattern.test(v.label));
    if (!item) throw Error('Missing comparison field ' + pattern + ' for ' + p.slug);
    return item.value;
  };
  if (product.category === 'core-cells') return {
    title: 'Cell series comparison', headers: ['Model', 'Nominal voltage / capacity / energy', 'Mass', 'Cycle life'],
    rows: group.map(p => [/^Cell Model$/, /^Nominal Voltage/, /^Cell Weight$/, /^Cycle Life$/].map(k => parameter(p, k))),
  };
  if (product.category === 'lto-batteries') return {
    title: 'LTO cell series comparison', headers: ['Model', 'Voltage / capacity / energy', 'Operating temperature', 'Cycle life'],
    rows: group.filter(p => !p.variants).map(p =>
      [/^Model$/, /^Nominal Voltage & Energy$/, /^Operating Temperature$/, /^Cycle Life$/].map(k => parameter(p, k))),
  };
  if (product.category === 'supercapacitors') {
    const starter = product.slug.endsWith('-starter');
    return {
      title: starter ? 'Engine starting limits' : 'Module ratings',
      headers: ['Model', 'Capacitance', starter ? 'Full charge / input voltage' : 'Nominal / surge voltage', starter ? 'Peak current' : 'Continuous / 1s peak current'],
      rows: [[/^Model$/, /^Rated Capacitance/, /^(Nominal \/ Surge|Full Charge \/ Input) Voltage/, /^(Continuous \/ 1s )?Peak Current/].map(k => parameter(product, k))],
    };
  }
  throw Error('Missing comparison layout for ' + product.slug);
}

const documents = [...groups].map(([url, group]) => ({
  file: path.basename(url), series: group[0].datasheetLabel.replace(/ Datasheet \(PDF\)$/, ''),
  version: group[0].category === 'supercapacitors' ? '3.0' : header.version,
  pages: group.map(p => {
    const [application, review] = guidance[p.category];
    const table = comparison(p, group);
    const useSummary = ['lto-batteries', 'supercapacitors'].includes(p.category);
    const notes = [p.notes, p.category === 'supercapacitors' && (p.variants || p.slug.endsWith('-starter')) ? '' : review];
    if (p.slug === 'md-cl-liquid-ci') {
      notes[1] = 'MD-CL125-261 at 157 A delivers 130.62 kW DC at 832 V and 114.30 kW DC at 728 V, before PCS and cooling losses. Check low-SOC dispatch against the 125 kW AC rating.';
    }
    return {
      model: p.model, image: p.image, alt: p.imageAlt, url: site.siteUrl + '/products/' + p.slug + '/',
      application: applications[p.slug] ?? (useSummary ? p.shortTagline : application), table, specs: p.parameters.map(({label, value}) => [label, value]),
      notes: notes.filter(Boolean).join(' '), compact: table.rows.length >= 5 || p.parameters.length >= 12 || table.headers.length >= 6,
    };
  }),
}));

const asset = name => path.join(root, 'public', name);
const embed = (name, mime) => 'data:' + mime + ';base64,' + fs.readFileSync(asset(name)).toString('base64');
const logo = embed(site.logoDark, 'image/svg+xml');
const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const row = (values, tag = 'td') => '<tr>' + values.map(v => '<' + tag + '>' + escape(v) + '</' + tag + '>').join('') + '</tr>';
const css = `
@page { size: A4; margin: 10mm 12mm; }
* { box-sizing: border-box; }
body { margin: 0; font: 9.6pt/1.3 'Segoe UI', Arial, sans-serif; color: #102b41; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
article { width: 186mm; min-height: 275mm; margin: auto; display: flex; flex-direction: column; break-after: page; }
article:last-child { break-after: auto; }
header, footer, .hero, .strip, .contacts { display: flex; justify-content: space-between; align-items: center; }
header { border-bottom: .65mm solid #087498; padding-bottom: 2mm; font-size: 8pt; text-align: right; }
header img { width: 51mm; } header b { display: block; font-size: 10.5pt; }
a { text-decoration: none; color: #045e80; }
.strip, h2 { font-size: 8pt; font-weight: 700; text-transform: uppercase; letter-spacing: .11em; color: #046d90; }
.strip { padding-top: 2.5mm; } .hero { gap: 4mm; margin: 2mm 0; }
.hero img { width: 55mm; height: 43mm; object-fit: contain; flex: none; }
h1 { margin: 0; font-size: 21pt; line-height: 1.12; letter-spacing: -.025em; }
p { margin: 2mm 0 0; } h2 { margin: 3.8mm 0 1.8mm; }
table { width: 100%; border-collapse: collapse; text-align: left; font-size: 9pt; }
th, td { padding: 1.4mm 2mm; border-bottom: .2mm solid #d5e4eb; vertical-align: middle; }
th { font-size: 8pt; color: white; background: #12344e; }
tr:nth-child(even) td { background: #f1f6f9; } td:first-child { font-weight: 600; }
.specs td:first-child { width: 34%; color: #174d68; }
aside { border-left: .8mm solid #087498; background: #eaf5f9; padding: 2.6mm 3.6mm; margin: 4mm 0; font-size: 9pt; }
aside h2 { margin-top: 0; }
footer { margin-top: auto; flex-wrap: wrap; border-top: .4mm solid #087498; padding-top: 2mm; font-size: 8pt; }
.contacts { width: 100%; margin: 1.2mm 0; font-size: 9pt; font-weight: 600; }
.specs td { padding-block: 1.05mm; }
.compact table { font-size: 8.2pt; line-height: 1.22; } .compact th, .compact td { padding: .65mm 1.4mm; }
.compact .hero img { height: 34mm; } .compact aside { font-size: 8.4pt; }
.compact h2 { margin-top: 2mm; } .compact aside h2 { margin-top: 0; }
@media screen { body { background: #deeaef; } article { margin: 5mm auto; background: white; padding: 10mm 12mm; width: 210mm; min-height: 297mm; } }
`;

function html({series, pages, version}) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
    <title>${escape(series)} | ${escape(header.brand)}</title><style>${css}</style></head><body>` +
    pages.map((p, i) => `<article class="${p.compact ? 'compact' : ''}">
      <header><img src="${logo}" alt="${escape(header.brand)}"><div><b>${escape(header.company)}</b>
        ${escape(header.title)}<br><a href="${header.site}">${header.site}</a> &nbsp; · &nbsp; Rev ${version} &nbsp; · &nbsp; ${header.date}</div></header>
      <div class="strip"><span>${escape(series)}</span><span>${i + 1} / ${pages.length}</span></div>
      <div class="hero"><div><h1>${escape(p.model)}</h1><p>${escape(p.application)}</p></div>
        <img src="${embed(p.image, 'image/png')}" alt="${escape(p.alt)}"></div>
      <h2>${escape(p.table.title)}</h2>
      <table><thead>${row(p.table.headers, 'th')}</thead><tbody>${p.table.rows.map(r => row(r)).join('')}</tbody></table>
      <h2>Technical specifications</h2><table class="specs"><tbody>${p.specs.map(r => row(r)).join('')}</tbody></table>
      <aside><h2>Engineering review</h2>${escape(p.notes)}</aside>
      <footer><b>${escape(header.tagline)}</b><a href="${p.url}">View product online ↗</a>
        <div class="contacts">${header.contacts.map(([email, phone]) => `<span><a href="mailto:${email}">${email}</a> &nbsp; ${phone}</span>`).join('')}</div>
        <span>${escape(header.address)}</span><b>${escape(header.brand)}</b></footer>
    </article>`).join('\n') + '</body></html>';
}

fs.mkdirSync(build, { recursive: true });
const fileFor = doc => path.join(build, doc.file.replace(/\.pdf$/, '.html'));
for (const doc of documents) fs.writeFileSync(fileFor(doc), html(doc));
console.log('Offline HTML:', documents.length, 'files covering', documents.reduce((count, doc) => count + doc.pages.length, 0), 'product lines.');
console.log('Preserved official PDF:', path.basename(officialSubsea));

// Keep an unsuccessful print run separate from the current public files.
const staging = fs.mkdtempSync(path.join(build, 'print-'));
function printed(doc) {
  const file = path.join(staging, doc.file);
  if (!fs.existsSync(file)) return false;
  const bytes = fs.readFileSync(file);
  const pages = bytes.toString('latin1').match(/\/Type\s*\/Page\b/g);
  return bytes.subarray(0, 5).toString() === '%PDF-' && bytes.subarray(-64).includes('%%EOF')
    && pages?.length === doc.pages.length;
}
function browserPrint(exe) {
  const profile = path.join(staging, 'profile-' + path.basename(exe));
  for (const doc of documents) {
    const args = ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--disable-background-networking',
      '--disable-sync', '--disable-default-apps', '--disable-extensions', '--disable-component-update',
      '--no-first-run', '--no-default-browser-check', '--host-resolver-rules=MAP * ~NOTFOUND',
      '--user-data-dir=' + profile, '--print-to-pdf=' + path.join(staging, doc.file), pathToFileURL(fileFor(doc)).href];
    const result = spawnSync(exe, args, { windowsHide: true, timeout: 30000, encoding: 'utf8' });
    if (result.status !== 0 || !printed(doc)) {
      console.warn(path.basename(exe), 'could not print locally:', result.error?.code ?? result.status);
      return false;
    }
  }
  return true;
}
async function reportLabPrint() {
  const bundled = path.join(os.homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe');
  const python = fs.existsSync(bundled) ? bundled : process.platform === 'win32' ? 'python' : 'python3';
  const logoPng = await sharp(asset(site.logoDark), { density: 360 }).png().toBuffer();
  // At the largest printed size this preserves over 390 dpi, with a smaller download.
  for (const page of documents.flatMap(doc => doc.pages)) {
    const preview = await sharp(asset(page.image)).flatten({ background: 'white' })
      .resize(960, 960, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toBuffer();
    page.printImage = preview.toString('base64');
  }
  const result = spawnSync(python, ['-B', path.join(root, 'scripts/print-datasheets.py'), staging], {
    cwd: root, windowsHide: true, timeout: 120000, encoding: 'utf8',
    input: JSON.stringify({ header, documents, logo: logoPng.toString('base64') }),
  });
  if (result.status !== 0) console.warn('ReportLab unavailable:', result.error?.code ?? result.stderr?.trim());
  return result.status === 0 && documents.every(printed);
}
const browsers = ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];
const rendered = await reportLabPrint();
const engine = !rendered && !process.argv.includes('--reportlab') && browsers.filter(f => fs.existsSync(f)).find(browserPrint);
if (rendered || engine) {
  fs.mkdirSync(output, { recursive: true });
  for (const {file} of documents) fs.copyFileSync(path.join(staging, file), path.join(output, file));
  console.log('A4 PDFs:', documents.length, 'in public/datasheets via', engine ? path.basename(engine) : 'ReportLab');
} else {
  process.exitCode = 1;
  console.warn('HTML retained in .datasheet-build/. Re-run node scripts/generate-datasheets.mjs on the host to print.');
}
// This unique staging directory contains only this invocation's local profiles and PDFs.
if (path.dirname(fs.realpathSync(staging)) === fs.realpathSync(build)) {
  try { fs.rmSync(staging, { recursive: true, force: true }); }
  catch { console.warn('Temporary print profile still in use:', staging); }
}
