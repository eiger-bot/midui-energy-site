import type { ProductItem } from '@/lib/content';
import { requiredParam } from '@/lib/geo';
import type { Hub } from './category-hubs';

interface PowerHub extends Hub {
  revision: string;
  compareLabel: string;
  download: string;
  metrics: [string, string, string][];
  architectureTitle: string;
  architecture: [string, string][];
  lineupTitle: string;
  filters: [string, string][];
  lineup: Record<string, [group: string, badge: string]>;
  integrationTitle: string;
  integration: [string, string, string][];
  applications: string;
  checklist: string;
  inquiry: string;
  request: string;
}

function ltoRow(p: ProductItem) {
  const model = p.model.split(' · ')[0];
  const value = (label: RegExp) => requiredParam(p, label);
  if (!p.variants) {
    return [[model, value(/^Nominal Voltage & Energy$/), value(/^Operating Voltage Range$/),
      value(/^Continuous/).split(' cont.')[0] + ' continuous · ' + value(/^Cycle Life/).split(' (')[0],
      value(/^Low-Temp Discharge/).split(' · ')[0] + ' at 1C']];
  }
  if (p.slug === 'lto-pack-48v-telecom-rack') {
    const [first, second] = p.variants.rows;
    return [[model, first[2] + ' · ' + first[5] + ' / ' + second[5], first[3],
      first[4] + ' / ' + second[4] + ' · RS485 / CAN', first[6]]];
  }
  return [[model, '24–100 kWh · 4 reference builds', 'Project-specific PCS',
    '60–150 kW · PQ, VF and SVG modes', '−30°C charge / −40°C discharge on specified builds']];
}

function supercapRow(p: ProductItem) {
  const model = p.model.split(' · ')[0];
  if (p.slug === 'supercapacitor-dry-electrodes') {
    return [[model, 'Dry electrode foil', '57–234 mm coated width', 'Up to 18,080 F/m² double-sided', '125–250 μm median thickness']];
  }
  if (p.slug === 'supercapacitor-3v-cells') {
    return [[model, 'Cylindrical EDLC', '3.0 V DC', '370–3,400 F', '41.5–153 A continuous at ΔT = 15°C']];
  }
  const starter = p.slug.endsWith('-starter');
  return [[model, starter ? 'Engine starter' : 'Industrial / grid',
    requiredParam(p, /^(Full Charge \/ Input Voltage|Nominal \/ Surge Voltage)$/),
    requiredParam(p, /^Rated Capacitance$/),
    starter ? requiredParam(p, /^Cold Cranking Current$/) + ' cranking · ' + requiredParam(p, /^Peak Current$/) + ' peak'
      : requiredParam(p, /^Continuous \/ 1s Peak Current$/)]];
}

export const powerHubs: Record<'lto-batteries' | 'supercapacitors', PowerHub> = {
  'lto-batteries': {
    title: 'Ultra-Low-Temperature LTO Cells & Battery Systems',
    featured: 'lto-cell-24v-40ah',
    revision: 'DS-MD-LTO-SERIES-EN · Rev 2.0 · 2027-01',
    overview: 'Compare three Ø60 mm lithium titanate cells, 48 V telecom racks and 24–100 kWh storage systems for cold sites. The cells accept charge at −40°C without preheating and discharge down to −50°C. For a polar base station or alpine microgrid, check the rack or cabinet temperature limits against the site load profile.',
    compareLabel: 'Compare 5 LTO lines',
    download: 'Download LTO Datasheet (PDF)',
    metrics: [
      ['Cold Charge / Discharge', '−40°C / −50°C', '≥80% 1C efficiency at −40°C on 2.4 V cells'],
      ['Fast Charge & Pulse Rate', '6-Min 10C–12C', 'Up to 20C–30C peak discharge by cell'],
      ['Spinel Cycle Longevity', '15,000 – 30,000', '>20-year service life class at cell level'],
      ['Cell-to-BESS Portfolio', '48 Wh – 100 kWh+', 'Ø60 cells, 48V racks & 3S cabinets'],
    ],
    comparison: '01 Complete LTO Cell & Cold-Climate System Specification Matrix',
    columns: ['Model', 'Nominal rating', 'Operating window', 'Discharge & duty', 'Cold performance'],
    rows: ltoRow,
    note: 'Cell cycle ratings use 80% retention at room temperature. At −40°C and 1C, the 2.3 V cell delivers at least 45% discharge efficiency. Choose a 2.4 V cell for the higher cold-efficiency rating.',
    architectureTitle: '02 Core Spinel LTO Ultra-Low-Temperature Engineering Architecture',
    architecture: [
      ['Zero-Strain Spinel Anode', 'The spinel anode is designed to avoid lithium plating during charging at −40°C. Set the current limit from the cell temperature and state of charge before specifying unheated operation.'],
      ['Gas-Suppressed Full-Tab Ø60 Cells', 'The 40 Ah and 24 Ah cells have AC resistance ≤0.3 mΩ at 1 kHz. A 10C rate corresponds to six minutes of ideal charge time. Allow for taper, temperature and charger limits.'],
      ['>97% Material Reutilization & 3S Integration', 'The cell design targets over 97% material recovery. For hybrid storage, coordinate the BMS, PCS and EMS so LTO handles repeated ramps, LFP carries sustained loads and supercapacitors absorb brief peaks.'],
    ],
    lineupTitle: '03 MD-LTO Complete 5-Line Product Lineup',
    filters: [['all', 'All 5 Lines'], ['cells', 'Ø60 Full-Tab LTO Cells'], ['systems', '−40°C Telecom Racks & Cold BESS']],
    lineup: {
      'lto-cell-24v-20ah': ['cells', '48 Wh · 8C continuous'],
      'lto-cell-24v-40ah': ['cells', '96 Wh · 25,000 cycles'],
      'lto-cell-23v-24ah': ['cells', '30,000 cycles'],
      'lto-pack-48v-telecom-rack': ['systems', '48 V · 20S'],
      'lto-bess-cold-cabinet': ['systems', '24–100 kWh'],
    },
    integrationTitle: '04 Cold-Climate & High-Safety Reference Deployment Architectures',
    integration: [
      ['−40°C polar 5G telecom off-grid base stations', '48 V rack banks up to 2 MWh', 'Match the rectifier to the 30–58 V string window. Check autonomy under winter loads, parallel branch protection and the BMS cutoffs.'],
      ['High-altitude gas-station and border PV-wind microgrids', '60 kW / 24 kWh to 150 kW / 56 kWh', 'Compare renewable generation gaps with peak demand. Review altitude derating, black start, islanding and minimum charging temperature.'],
      ['Petrochemical and EV fast-charger grid capacity boosters', '100 kWh outdoor LTO cabinet', 'Size the buffer from the feeder limit and charger load trace. Confirm the site hazard classification and enclosure requirements separately.'],
      ['Thermal plant hybrid AGC frequency regulation', '9 MW / 18 MWh LTO + 3 MW / 6 min EDLC', 'Route fast regulation pulses to the supercapacitor bank and sustained energy to LTO. Set reserve margins from the dispatch signal and recharge interval.'],
    ],
    applications: 'For remote telecom and monitoring stations, specify autonomy through the coldest overnight interval. For a microgrid or charger site, provide the power trace and the available feeder capacity.',
    standard: 'Request the UN38.3 test summary and MSDS for the selected battery configuration and shipping route. Verify the manufacturing site and scope on ISO 9001 and ISO 14001 management-system certificates.',
    checklist: 'Cold-Climate LTO Project RFQ Checklist',
    rfq: [
      'Lowest charge and discharge temperatures, cold-soak duration and altitude',
      'Nominal bus, rectifier limits, peak current, pulse duration and daily cycles',
      'Usable energy, backup hours, site layout and available cabinet space',
      'BMS protocol, PCS operating modes, destination and required documents',
    ],
    inquiry: 'MD-LTO Series Cold-Climate Battery Systems',
    request: 'Send your winter load profile and voltage limits for a cell, rack or microgrid configuration review.',
    faqs: [
      { question: 'Does the −50°C rating apply to a complete storage cabinet?', answer: '−50°C is the cell discharge limit. The telecom racks target −40°C for charge and discharge. The 24, 54 and 56 kWh reference builds charge down to −30°C and discharge down to −40°C. Confirm the 100 kWh cabinet separately.' },
      { question: 'Which cell fits a 48 V telecom string?', answer: 'Twenty 2.4 V cells in series give 48 V nominal. The 40 Ah cell yields 1.92 kWh in 20S1P or 3.84 kWh in 20S2P. Check the rectifier and load limits before using the full 30–58 V window.' },
      { question: 'How should I compare cycle life with cold discharge performance?', answer: 'The 2.3 V cell has the highest room-temperature cycle rating at 30,000 cycles. At −40°C the 2.4 V cells retain more discharge efficiency at 1C. Review the actual duty cycle and cold-soak test before selecting a cell.' },
    ],
    guides: ['low-temperature-lithium-battery-winter-guide', 'supercapacitor-vs-lifepo4-hybrid-bess-guide', 'lithium-bess-export-compliance-un38-3-msds-guide'],
    cases: ['alpine-offgrid-storage'],
    tool: 'Estimate the site energy requirement, then check cold derating, BMS limits and recovery time for the proposed LTO build.',
  },
  supercapacitors: {
    title: 'Dry-Electrode Supercapacitors & Pulse Modules',
    featured: 'supercapacitor-48v-165f',
    revision: 'DS-MD-SC-SERIES-EN · Rev 3.0 · 2027-01',
    overview: 'Compare dry electrode foils, 3.0 V electric double-layer capacitor cells, 12 V and 24 V engine starters and industrial modules from 16 V to 170 V. Select a line for cold cranking, grid support or voltage-sag protection by matching the pulse duration, current and recharge interval to your DC bus.',
    compareLabel: 'Compare 9 supercapacitor lines',
    download: 'Download Supercap PDF',
    metrics: [
      ['Voltage Span', '3.0 V – 170 V DC', 'Series strings up to 800 V DC on MD-SC48165'],
      ['Capacitance Range', '5.8 F – 3,400 F', 'Plus 18,080 F/m² dry foils'],
      ['Pulse Current Rating', '214 – 3,829 A', '1s peak by model · −40°C cold cranking'],
      ['EDLC Cycle Life', '≥ 1,000,000 Cycles', '−40°C ~ +65°C module operating window'],
    ],
    comparison: '01 Complete 9-Line Supercapacitor & Dry-Electrode Specification Matrix',
    columns: ['Model', 'Product type', 'Voltage or width', 'Capacitance', 'Current or thickness'],
    rows: supercapRow,
    note: 'Cold-cranking, one-second peak and continuous current ratings use different test conditions. For a voltage drop from 48 V to 24 V, a 165 F module releases 39.6 Wh before resistive and converter losses.',
    architectureTitle: '02 Solvent-Free Dry-Electrode & High-Rate EDLC Architecture',
    architecture: [
      ['Solvent-Free Dry-Electrode Process', 'Dry coating avoids solvent VOC emissions and keeps moisture low. The reference process reports a 35% power density gain over its wet-process baseline. Confirm the comparison conditions for the selected foil.'],
      ['Native 3.0 V Cells & String Balancing', 'Match capacitance, DC resistance and leakage across the string. Choose active or passive balancing for the duty cycle. The 48 V module uses 500 mA passive balancing with temperature and overvoltage monitoring.'],
      ['Metal-Clad IP20–IP65 Modules', 'Use the 12 V or 24 V starter for −40°C cranking. For DVR and grid pulses, select the enclosure, thermal path and protection for the installation. IP ratings vary by industrial module.'],
    ],
    lineupTitle: '03 MD-SC Complete 9-Line Product Lineup',
    filters: [['all', 'All 9 Lines'], ['components', 'Dry Electrodes & 3.0V Cells'], ['starters', '12V & 24V Engine Starters'], ['modules', '16V – 170V Industrial & Grid Modules']],
    lineup: {
      'supercapacitor-dry-electrodes': ['components', '4 foil grades'],
      'supercapacitor-3v-cells': ['components', '370–3,400 F'],
      'supercapacitor-12v-1360f-starter': ['starters', '2,130 A cranking'],
      'supercapacitor-24v-340f-starter': ['starters', '1,230 A cranking'],
      'supercapacitor-16v-500f': ['modules', 'IP65 · 500 F'],
      'supercapacitor-48v-165f': ['modules', 'IP65 · 165 F'],
      'supercapacitor-89v-51f': ['modules', 'IP20 · 51.56 F'],
      'supercapacitor-160v-5-8f': ['modules', 'IP30 · 5.8 F'],
      'supercapacitor-170v-12-5f': ['modules', 'IP20 · 12.5 F'],
    },
    integrationTitle: '04 Grid-Forming, Power-Quality & Hybrid Pulse Application Schemes',
    integration: [
      ['Grid-forming SVG & 50 MVar static synchronous condenser (SSC)', '3.0 V / 1,650 F cell strings', 'Check the converter DC-link range and the active power transient separately from the reactive power rating. Specify cell monitoring and voltage balancing.'],
      ['6.3 kV industrial off-grid frequency and voltage stabilization', '6.5 MW / 3 s pulse bank', 'A three-second rectangular pulse at rated power requires 5.42 kWh before losses. Check the converter current at the lowest operating voltage and the recharge time between events.'],
      ['Dynamic voltage restorer (DVR) & UPS sag ride-through', '3,000–3,400 F cells or 160–170 V DC-link modules', 'Use the measured sag depth and duration to choose the converter window. Check residual load voltage, peak current and recovery after repeated sags.'],
      ['Thermal plant hybrid AGC frequency regulation', '9 MW / 18 MWh LTO + 3 MW / 6 min supercapacitor', 'Separate the fast pulse component from the sustained AGC demand. Coordinate converter limits and energy recovery with the LTO bank.'],
    ],
    applications: 'For starters, specify engine size, minimum cranking voltage and the cold-start test. For a power-quality system, supply a measured voltage-sag or regeneration trace and the converter limits.',
    standard: 'Check the applicable UN38.3, MSDS, RoHS and REACH documentation for the exact part and destination. Review the manufacturing site and scope of IATF 16949 and ISO 9001 quality systems separately from product compliance.',
    checklist: 'Pulse-Power & Hybrid EDLC RFQ Checklist',
    rfq: [
      'DC bus range, minimum usable voltage, peak current and permissible sag',
      'Pulse shape, duration, repetition rate and recharge interval',
      'Ambient temperature, cooling method, enclosure and installation space',
      'Series layout, balancing, branch protection and converter limits',
    ],
    inquiry: 'MD-SC Series Supercapacitors',
    request: 'Send your bus voltage and pulse trace for an EDLC string, engine starter or hybrid storage review.',
    faqs: [
      { question: 'How much energy does a 165 F module store at 48 V?', answer: 'The ideal stored energy is 52.8 Wh at 48 V. A converter that stops at 24 V leaves 13.2 Wh in the module. Allow for resistance and conversion losses.' },
      { question: 'Can a one-second rating be used for a five-second pulse?', answer: 'Request the permitted current curve at the starting voltage and temperature for the full five seconds. Check repetition rate and recovery before selecting a module count.' },
      { question: 'Can I connect MD-SC48165 modules in series?', answer: '800 V DC is the maximum system series voltage for this model. For 800 V+ buses, review the bidirectional DC-DC stage, operating window, surge headroom, precharge and monitoring. Keep the capacitor string within its own voltage rating.' },
      { question: 'What distinguishes a dry foil rating from a cell rating?', answer: 'Foil capacitance is measured per square metre of coated area. A finished cell has a capacitance in farads and a voltage limit. Use the cell test data when sizing a string.' },
    ],
    guides: ['supercapacitor-vs-lifepo4-hybrid-bess-guide', 'ci-bess-peak-shaving-sizing-roi-guide', '48v-165f-supercapacitor-800v-series-string-sizing-guide'],
    cases: ['commercial-industrial-ess'],
    tool: 'Estimate the sustained battery portion of a hybrid BESS here. Use the hybrid guide for EDLC pulse energy and converter current.',
  },
};
