import type { FaqItem, ProductItem } from '@/lib/content';
import { findParamValue, getProductCertifications, requiredParam } from '@/lib/geo';

interface Hub {
  title: string;
  featured: string;
  overview: string;
  comparison: string;
  columns: string[];
  rows: (product: ProductItem) => string[][];
  note: string;
  standard: string;
  rfq: string[];
  faqs: FaqItem[];
  guides: string[];
  cases: string[];
  tool: string;
}

function variants(product: ProductItem) {
  if (!product.variants?.rows.length) throw new Error('Missing model data for ' + product.slug);
  return product.variants.rows;
}

function homePower(p: ProductItem, row: string[], index: number) {
  const param = (pattern: RegExp) => requiredParam(p, pattern);
  switch (p.slug) {
    case 'lite-4900-5220-3u':
      return [param(/^Charge Power/), param(/^Discharge Power/)].map(pair => pair.split(' / ')[index]).join(' / ');
    case 'air-5220-s-series':
      return row[3].split(' / ')[1] + ' each way';
    case 'lite-10k5-air-11k7': {
      const charge = param(/^Charge \/ Discharge Current/).split(' / ')[0];
      const reference = (parseFloat(row[1]) * parseFloat(charge) / 1000).toFixed(2);
      return reference + ' kW calculated (' + charge + ') / ' + param(/^Rated Discharge Power/);
    }
    case 'air-28k6-air-32k1':
      return [param(/^Charge Current/), param(/^Discharge Current/)].map(pair => pair.split(' / ')[1]).join(' / ');
    default:
      return param(/^Charge \/ Discharge Power/);
  }
}

export const categoryHubs = {
  'low-voltage-ess': {
    title: '48V & 51.2V Residential Battery Storage',
    featured: 'air-5220-s-series',
    overview: 'Choose a 48 V or 51.2 V LiFePO₄ home battery for solar self-consumption or backup. MIDUI ENERGY supplies 4.9–32.1 kWh rack, wall, stackable and floor systems. Our supply chain team works with joint smart manufacturing partners to confirm inverter firmware, mounting limits and the expansion plan before quotation.',
    comparison: 'Compare home batteries by installation and load',
    columns: ['Model', 'Mounting / IP', 'Voltage', 'Capacity / energy', 'Charge / discharge', 'Max. parallel', 'Interfaces', 'Listed references'],
    rows: p => variants(p).map((row, i) => {
      const stack = p.slug === 'air-5220-s-series';
      const format = stack ? 'Stack' : requiredParam(p, /^Mounting/).replace('Floor-Standing or Wall-Mounted', 'Floor or wall').replace('Floor-Standing (with Casters)', 'Floor on casters');
      return [
        row[0], format + ' · ' + requiredParam(p, /^Ingress/),
        stack ? requiredParam(p, /^Nominal Voltage/) : row[1],
        stack ? row[1] + ' / ' + row[2] : row[2] + ' / ' + row[3],
        homePower(p, row, i), requiredParam(p, /^Scalability/).split(' ')[1] + (stack ? ' modules' : ' units'),
        requiredParam(p, /^Communication/), getProductCertifications(p).join(', '),
      ];
    }),
    note: 'The S-series limit counts 5.22 kWh modules across the bank, up to 78.3 kWh. For lite 10K5 and AIR 11K7, 51.2 V × 100 A gives a 5.12 kW charging reference at nominal voltage. Confirm the charging power curve and model-specific reports with your RFQ.',
    standard: 'Use 3U modules for a 19-inch rack, the 138 mm deep lite or AIR 5220 for a wall, and the IP66 S series for a modular stack. The 28.6 and 32.1 kWh cabinets both discharge at 10.24 kW.',
    rfq: [
      'Send daily backup energy, simultaneous loads, starting surges and reserve time.',
      'Identify the inverter model, firmware, DC limits, CAN or RS485 profile and cable pinout.',
      'Confirm mounting loads, minimum temperature, parallel harnesses and future module matching.',
    ],
    faqs: [
      { question: 'Will a 48 V inverter accept a 51.2 V battery?', answer: 'Check its full DC window, charging limits and shutdown thresholds against the selected battery. Request a BMS communication test with the exact inverter firmware and cable.' },
      { question: 'Does moving from AIR 5220-S4 to S5 raise output power?', answer: 'Both list 10 kW charge and discharge. The fifth module increases nominal energy from 20.88 to 26.10 kWh, which can extend runtime at the same load.' },
      { question: 'Can I connect 15 complete S5 stacks in parallel?', answer: 'The catalog limit is 15 modules in total. Each S5 contains five modules. Confirm the bank layout, protection and approved parallel cabling before ordering.' },
      { question: 'What changes for a cold installation?', answer: 'The catalog charge range starts at 0°C. Provide the lowest expected cell temperature and ask for a heating and charge-inhibit review before sizing winter backup.' },
    ],
    guides: ['51-2v-home-lifepo4-battery-sizing-guide', 'solar-inverter-lifepo4-bms-communication-guide'],
    cases: ['residential-solar-backup'],
    tool: 'Estimate nominal capacity for evening loads or backup, then compare the suggested bank with the inverter limits.',
  },
  'marine-subsea': {
    title: 'Marine & Subsea Battery Packs',
    featured: 'subsea-md-sub295',
    overview: 'MIDUI ENERGY supplies MD-SUB battery packs from 14.4 to 297.66 V and 1.35 to 55.37 kWh for subsea instruments, survey vehicles and propulsion. Our supply chain engineers coordinate joint smart manufacturing reviews of pressure housings, conformal packs and rigid frames against your mission depth, hull envelope and telemetry requirements.',
    comparison: 'Select the pressure boundary and hull geometry',
    columns: ['Model', 'Structure / duty', 'Voltage / energy', 'Cell layout', 'BMS interface', 'Dimensions', 'Mass'],
    rows: p => [[
      requiredParam(p, /^Model/),
      p.slug === 'subsea-md-sub5740' ? 'Lightweight conformal pair · ~217 Wh/kg' : requiredParam(p, /^(Enclosure|Housing)/),
      requiredParam(p, /^Nominal Voltage/), requiredParam(p, /^Cell Configuration/), requiredParam(p, /^Communication/),
      requiredParam(p, /^Dimensions/), requiredParam(p, /^(Total )?Weight/),
    ]],
    note: 'MD-SUB5740 mass and energy cover both halves together. The 533 mm figure describes the target hull for MD-SUB295. Check the pack dimensions and clearance against the vehicle drawing.',
    standard: 'The MD-SUB1493 encloses instrumentation power in a stainless pressure hull. MD-SUB5740 distributes mass in two conformal sections. MD-SUB295 uses a rigid frame for propulsion duty.',
    rfq: [
      'Specify operating depth, proof pressure, dwell time, pressure cycles and the vehicle pressure boundary.',
      'Supply hull CAD, buoyancy target, connector drawing, wet-mate requirements and cable exits.',
      'Send the mission power trace, peak duration, reserve, telemetry messages and acceptance test plan.',
    ],
    faqs: [
      { question: 'What depth can the stainless housing withstand?', answer: 'The catalog gives no universal depth rating. Request the pressure test record for the exact housing, seals, feedthroughs, proof pressure and hold time.' },
      { question: 'How is the MD-SUB5740 figure of about 217 Wh/kg calculated?', answer: 'Divide 2,320 Wh by the 10.7 kg total mass of the pair. Include any additional pressure vessel, mounting hardware and external cables in the installed mass budget.' },
      { question: 'Can the pack voltage be tailored to the vehicle?', answer: 'The marine OEM platform covers 12–520 V DC for engineering review. Supply the motor drive and charger windows, isolation requirements and current limits at low state of charge.' },
    ],
    guides: ['subsea-auv-rov-pressure-tolerant-battery-guide', 'lithium-bess-export-compliance-un38-3-msds-guide'],
    cases: ['subsea-marine-exploration'],
    tool: 'Use the calculator for shore-side stationary storage only. Size subsea mission energy and pressure containment with the marine guide.',
  },
  supercapacitors: {
    title: '48V 165F Supercapacitor Modules',
    featured: 'supercapacitor-48v-165f',
    overview: 'The MD-SC48165 is a 48 V, 165 F electric double-layer capacitor for short power pulses and regenerative loads. MIDUI ENERGY coordinates supply chain services and joint smart manufacturing for individual modules and engineered series strings up to 800 V DC. Size the pulse window and power converter separately from sustained battery energy.',
    comparison: 'Compare a module, a series string and a hybrid system',
    columns: ['Configuration', 'Electrical basis', 'Power duty', 'Engineering check'],
    rows: p => [
      [requiredParam(p, /^Model/), requiredParam(p, /^Nominal \/ Surge/) + ' · ' + requiredParam(p, /^Rated Capacitance/), requiredParam(p, /^Continuous/), requiredParam(p, /^DC ESR/) + ' DC ESR. Verify temperature rise and recovery time.'],
      ['Series string', requiredParam(p, /^Max System Series/), 'The same current passes through every module. Equivalent capacitance for N matched units is 165/N F.', 'Review individual voltage limits, balancing, isolation and the complete converter window.'],
      ['Hybrid BESS (HESS)', 'EDLC bank with a bidirectional DC-DC converter and lithium battery', 'The EDLC buffers brief peaks or regeneration. The battery carries the sustained load.', 'Compare the pulse trace with the converter rating and reserve recharge time between events.'],
    ],
    note: 'At 165 F, the ideal energy released from 48 to 24 V is 165 × (48² − 24²) ÷ 7,200 = 39.6 Wh before losses. The C&I application below illustrates the sustained battery load only. It makes no claim of an installed EDLC bank.',
    standard: 'The IP65 module includes passive balancing, NTC temperature sensing and overvoltage protection. The 1,990 A peak rating applies for one second. Both continuous current figures require review of the thermal conditions.',
    rfq: [
      'Send peak power, pulse duration, repetition, regeneration and time for recharge.',
      'Define the DC bus range, converter current limit, cooling and allowable voltage sag.',
      'Confirm the series layout, branch protection, insulation and module monitoring with the integrator.',
    ],
    faqs: [
      { question: 'How much energy does one module store at 48 V?', answer: 'The ideal stored energy is 52.8 Wh at 48 V. A converter that stops at 24 V leaves 13.2 Wh in the module. Allow for resistance and conversion losses.' },
      { question: 'Can a one-second rating be used for a five-second pulse?', answer: 'Request the permitted current curve at the starting voltage and temperature for the full five seconds. Check repetition rate and recovery before selecting a module count.' },
      { question: 'Is an 800 V string ready to connect to a high-voltage bus?', answer: '800 V DC is the maximum system series voltage. Verify the operating window, surge headroom, precharge, monitoring and bidirectional DC-DC stage for the project.' },
    ],
    guides: ['supercapacitor-vs-lifepo4-hybrid-bess-guide', 'ci-bess-peak-shaving-sizing-roi-guide'],
    cases: ['commercial-industrial-ess'],
    tool: 'Estimate the sustained battery portion of a hybrid BESS here. Use the hybrid guide for EDLC pulse energy and converter current.',
  },
  'high-voltage-ci-ess': {
    title: 'High-Voltage & Commercial Battery Storage',
    featured: 'cies-128k-241k',
    overview: 'MIDUI ENERGY supplies AIR 5220 H high-voltage stacks from 10.44 to 62.64 kWh and outdoor CIES DC cabinets from 128 to 241 kWh. Our supply chain and joint smart manufacturing teams review the operating voltage window, power conversion system, site conditions and parallel equipment with commercial project engineers.',
    comparison: 'Match DC voltage and power to the PCS',
    columns: ['Model', 'Format', 'Nominal DC', 'Operating DC', 'Energy', 'DC power', 'Weight', 'BMS'],
    rows: p => variants(p).map(row => {
      const cabinet = p.slug === 'cies-128k-241k';
      return [row[0], (cabinet ? 'Outdoor cabinet · ' : 'HV stack · ') + requiredParam(p, /^Ingress/), row[1], row[2], row[3],
        row[4] + (cabinet ? ' reference discharge' : ' charge / discharge'), row.at(-1)!, requiredParam(p, /^Communication/)];
    }),
    note: 'The CIES catalog range begins at 64 kW DC. The reference column uses nominal voltage × 160 A, giving 65.54 kW for CIES-128K. Verify continuous ratings, derating and AC output for each configuration.',
    standard: 'AIR stacks use a 102 Ah platform. CIES cabinets use 314 Ah LFP cells. Each series allows up to 16 parallel units with a Level 3 Parallel Box. Compare the full voltage window before choosing a PCS.',
    rfq: [
      'Provide the interval load profile, target AC power, dispatch duration, grid voltage and export limits.',
      'Define external or integrated PCS scope, efficiency curve, auxiliary loads and EMS controls.',
      'Agree air or liquid cooling, fire detection and suppression, site clearances and destination approvals.',
    ],
    faqs: [
      { question: 'When should I compare a stack with a cabinet?', answer: 'Start with the PCS voltage window. A 62.64 kWh H12 stack operates at 499.2–681.6 V. A 128 kWh CIES cabinet operates at 332.8–454.4 V. Higher energy alone cannot establish compatibility.' },
      { question: 'Does a 125 kW PCS guarantee 125 kW AC from one CIES-241K?', answer: 'No. At 768 V and 160 A the cabinet supplies 122.88 kW DC. At 624 V the same current gives 99.84 kW before conversion losses, auxiliaries and derating.' },
      { question: 'What does a parallel bank require?', answer: 'Specify the Level 3 Parallel Box, matching cabinets or stacks, branch protection, current sharing and EMS coordination. Verify the PCS current envelope and the usable energy per dispatch.' },
    ],
    guides: ['ci-bess-peak-shaving-sizing-roi-guide', 'how-to-choose-commercial-bess-supplier'],
    cases: ['commercial-industrial-ess', 'alpine-offgrid-storage'],
    tool: 'Compare candidate stack or cabinet counts for a target energy shift and peak load. Confirm the final AC output with the PCS supplier.',
  },
  'core-cells': {
    title: 'LFP Prismatic & Cold-Weather UAV Cells',
    featured: 'cell-35-5ah-md-uav35-5',
    overview: 'MIDUI ENERGY supplies 3.2 V prismatic LiFePO₄ cells and a 3.57 V lithium pouch cell spanning 126.7–1,004.8 Wh per cell. Our supply chain team coordinates matched lots and joint smart manufacturing reviews for cold-weather UAV discharge, high-rate packs and long-cycle stationary storage. Select by duty, mass and test conditions.',
    comparison: 'Compare cell formats and discharge duty',
    columns: ['Cell', 'Format / use', 'Voltage / capacity / energy', 'Rate', 'AC resistance', 'Cycles', 'Mass'],
    rows: p => [[requiredParam(p, /^Cell Model/),
      findParamValue(p, [/^Extreme-Cold/]) ? 'UAV pouch · ' + requiredParam(p, /^Energy Density/) + ' · ' + requiredParam(p, /^Extreme-Cold/) : 'Prismatic LFP',
      requiredParam(p, /^Nominal Voltage/), requiredParam(p, /^(C-Rate|Power Rate)/), requiredParam(p, /^Internal Resistance/).split(';')[0],
      requiredParam(p, /^Cycle Life/), requiredParam(p, /^Cell Weight/)]],
    note: 'ACR uses an AC impedance measurement. Obtain pulse DCIR at the intended temperature, state of charge and duration to estimate load sag. Compare cycle claims only after matching depth of discharge and end-of-life criteria.',
    standard: 'MD-UAV35.5 targets low mass and cold discharge. MD-LFP100 provides 3C continuous and 10C pulse discharge under specified conditions. MD-LFP314 lists at least 8,000 cycles for storage duty.',
    rfq: [
      'Specify cell format, mass tolerance, lot matching, terminal or tab drawings and pack constraints.',
      'Request capacity, ACR and pulse DCIR data at matched temperatures and states of charge.',
      'Agree pulse duration, cold-soak sequence, charge limits and end-of-life acceptance tests.',
    ],
    faqs: [
      { question: 'Can MD-UAV35.5 charge at −40°C?', answer: 'The −40°C figure covers discharge capacity retention only. Request the charging map, cold-soak duration, discharge rate and cut-off voltage. Verify any heating requirement separately.' },
      { question: 'How should I check the ≥320 Wh/kg class?', answer: 'At 400 g nominal mass, 126.7 Wh gives about 316.8 Wh/kg. Use measured energy and mass from the same cell for acceptance, then add tabs, wiring, BMS and enclosure mass for the pack.' },
      { question: 'Can I size a 10C pulse from the MD-LFP100 ACR value?', answer: 'ACR alone cannot predict pulse voltage drop. Ask for the allowed pulse duration, rest interval and DCIR curve at the target state of charge and temperature.' },
    ],
    guides: ['cold-weather-uav-pouch-cell-selection-guide', 'low-temperature-lithium-battery-winter-guide', 'supercapacitor-vs-lifepo4-hybrid-bess-guide'],
    cases: ['industrial-uav-drones'],
    tool: 'Screen stationary BESS capacity only. Use cell test data and a mission energy budget for UAV pack design.',
  },
  '12v-24v-lifepo4': {
    title: '12V & 24V LiFePO₄ Batteries',
    featured: 'lar-2620-2940-12-8v',
    overview: 'Choose 12.8 V or 25.6 V LiFePO₄ packs from 1.28 to 8.0 kWh for vehicle auxiliaries, telecom backup or off-grid solar. MIDUI ENERGY provides supply chain services and joint smart manufacturing support for LAR drop-in and wall-mounted lite or AIR batteries, including charger, enclosure and wiring reviews.',
    comparison: 'Compare drop-in and wall-mounted packs',
    columns: ['Model', 'Installation', 'Voltage', 'Capacity', 'Energy', 'Charge / discharge', 'Bulk / float', 'Expansion'],
    rows: p => variants(p).map(([model, voltage, capacity, energy]) => [model,
      (findParamValue(p, [/^Mounting/]) ?? 'Drop-in') + ' · ' + requiredParam(p, /^Ingress/),
      voltage, capacity, energy, requiredParam(p, /^Charge \/ Discharge Current/), requiredParam(p, /^Bulk/), requiredParam(p, /^Scalability/)]),
    note: 'The listed limits apply to matching units. Check the charger profile, cable rating, protection and approved series or parallel layout before replacing a lead-acid bank.',
    standard: 'LAR packs have IP54 enclosures. Wall-mounted 25.6 V lite and AIR units list IP20 and RS485. Compare load current alongside stored energy when selecting the physical format.',
    rfq: [
      'Send the charger or alternator model, voltage settings, running current and starting surge.',
      'Check terminal position, tray or wall dimensions, ingress exposure and low-temperature charging.',
      'Confirm the bank layout, wiring and protection for identical models and firmware.',
    ],
    faqs: [
      { question: 'Can an existing lead-acid charger stay in service?', answer: 'Compare its bulk, float and equalization settings with the exact pack specification. Confirm that the charger can follow the required lithium profile and BMS limits.' },
      { question: 'What is the listed expansion limit?', answer: 'These series list up to two units in series and four in parallel. Request approval for the combined layout and verify matching requirements before joining packs.' },
      { question: 'Which models list a communication port?', answer: 'The 25.6 V wall-mounted lite and AIR series list RS485. Confirm the register map and firmware. Ask separately about telemetry for LAR packs.' },
    ],
    guides: ['12v-24v-lifepo4-lead-acid-replacement-wiring-guide', 'solar-inverter-lifepo4-bms-communication-guide', 'low-temperature-lithium-battery-winter-guide'],
    cases: ['electric-heavy-trucks'],
    tool: 'Use the home-storage estimator for an initial load budget. Check the 12 V or 24 V pack current and charger separately.',
  },
  'portable-power': {
    title: 'PPS 5000 Portable Solar Power',
    featured: 'pps-5000',
    overview: 'The PPS 5000 combines 4.9 kWh of LiFePO₄ storage with 220 V, 50 Hz AC outlets for field tools and mobile backup. MIDUI ENERGY coordinates supply chain services and joint smart manufacturing reviews for EU, UK and AU versions. Select loads against the available solar input and battery-only output.',
    comparison: 'Check the power limit at each connection',
    columns: ['PPS 5000 operating point', 'Catalog rating', 'Selection check'],
    rows: p => [
      ['Stored energy', variants(p)[0][1], 'Deduct reserve, conversion losses and auxiliary loads for runtime.'],
      ['AC output', requiredParam(p, /^Rated AC Output/), 'Use 4 kW for a battery-only load plan. Verify startup surge separately.'],
      ['Battery discharge', requiredParam(p, /^Maximum Battery Discharge/), 'This is a DC limit upstream of the inverter.'],
      ['Battery charging', variants(p)[0][2], 'Allow for taper and available input when estimating recharge time.'],
      ['Solar input', requiredParam(p, /^PV Solar/), 'Check cold open-circuit voltage and string current against the input limits.'],
      ['Grid charging', requiredParam(p, /^AC Grid/), 'Confirm the site supply, plug and branch protection.'],
      ['Regional outlets', requiredParam(p, /^AC Outlet/), 'Specify the outlet version and check local requirements.'],
    ],
    note: 'The 5.5 kW PV array limit describes the solar input. The 5 kW combined AC rating requires sufficient PV contribution. For battery-only use, plan around 4 kW AC.',
    standard: 'One 52.5 kg power station integrates storage and conversion. The EU, UK and AU outlet versions share the listed 220 V, 50 Hz output. Confirm the correct version on the order.',
    rfq: [
      'List steady loads, simultaneous startup surges, duty cycles and required overnight runtime.',
      'Provide PV string voltage at the coldest site temperature, current and connector details.',
      'Confirm outlet type, transport handling, cable kit, labeling and destination documentation.',
    ],
    faqs: [
      { question: 'Can the station supply a 5 kW AC load after dark?', answer: 'Battery-only AC output is 4 kW. The 5 kW rating requires combined PV and battery input. Check the starting surge of tools and motors separately.' },
      { question: 'How long could it supply a 1 kW load?', answer: 'Dividing 4.9 kWh by 1 kW gives a theoretical 4.9 hours. Actual runtime is lower once reserve, inverter losses and auxiliary consumption are included.' },
      { question: 'What solar string limits should I check?', answer: 'The MPPT window is 120–450 V DC. Check the 500 V DC maximum against cold open-circuit voltage and verify the 22 A current and 5.5 kW array limits.' },
    ],
    guides: ['portable-solar-power-station-sizing-pv-string-guide', 'low-temperature-lithium-battery-winter-guide', 'lithium-bess-export-compliance-un38-3-msds-guide'],
    cases: ['electric-heavy-trucks'],
    tool: 'Compare a stationary backup alternative in the calculator. Use the operating-point table above to check PPS 5000 loads.',
  },
} satisfies Record<string, Hub>;

export type HubSlug = keyof typeof categoryHubs;
