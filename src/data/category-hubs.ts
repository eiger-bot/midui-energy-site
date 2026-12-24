import type { FaqItem, ProductItem } from '@/lib/content';
import { findParamValue, requiredParam } from '@/lib/geo';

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

function field(p: ProductItem, row: string[], name: string) {
  return row[p.variants!.headers.indexOf(name)];
}

export const categoryHubs = {
  'low-voltage-ess': {
    title: '48V & 51.2V Residential Battery Storage',
    featured: 'md-ls-p-stack',
    overview: 'Start with the inverter voltage and the loads that must run together. Compare eight MIDUI ENERGY lines from 4.8 to 30.72 kWh, including rack batteries, touchscreen units, IP65 wall systems, rolling batteries, modular stacks and a three-phase all-in-one. Check mounting space, charge temperature and firmware before ordering.',
    comparison: 'Compare energy, current and mounting requirements',
    columns: ['Model', 'Format / IP', 'Voltage', 'Capacity or modules', 'Energy', 'Current / output', 'Expansion', 'Interface'],
    rows: p => variants(p).map(row => {
      const value = (key: string) => field(p, row, key);
      return [row[0], requiredParam(p, /^Mounting/) + ' · ' + requiredParam(p, /^Ingress/),
        value('Nominal Voltage'), value('Capacity') ?? value('Modules'), value('Energy'), value('Output'),
        requiredParam(p, /^Scalability/), requiredParam(p, /^Communication/)];
    }),
    note: 'Current pairs show charge and discharge unless marked standard and maximum. DC power uses nominal voltage. The MD-AIO-6K16 rating is three-phase AC. Both MD-LS families count individual modules toward the 32-module limit.',
    standard: 'Check rack depth for MD-R51 modules and mounting loads for MD-WB wall units. The MD-F16R rolls into position indoors. For MD-LS Pro towers, a 125 A breaker limits planned output to 6.40 kW or less.',
    rfq: [
      'List simultaneous loads, motor starting currents and required hours of backup.',
      'Send the inverter model, firmware, DC range and communication pinout.',
      'Specify floor or wall loading, minimum cell temperature and planned module count.',
    ],
    faqs: [
      { question: 'Will a 48 V rack work on a 51.2 V inverter?', answer: 'Compare the MD-R48100 charge and cutoff settings of 54.75 V and 37.5 V against the inverter limits. Check the exact BMS protocol and firmware.' },
      { question: 'Does a larger Pro tower increase output?', answer: 'Moving from MD-LS15P to MD-LS30P doubles nominal energy to 30.72 kWh. Both use the same 125 A breaker and 6.40 kW planning limit.' },
      { question: 'Which option suits an exposed wall?', answer: 'Review the IP65 MD-WB range. Specify optional heating if cells could fall below the minimum charging temperature and check cable entry protection.' },
      { question: 'How many towers fit within 32 modules?', answer: 'Five six-module towers use 30 modules. A sixth would take the bank to 36. Obtain engineering approval for current sharing, protection and inverter communication.' },
    ],
    guides: ['51-2v-home-lifepo4-battery-sizing-guide', 'solar-inverter-lifepo4-bms-communication-guide', '48v-15s-vs-51-2v-16s-rack-lifepo4-battery-guide'],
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
    guides: ['subsea-auv-rov-pressure-tolerant-battery-guide', 'lithium-bess-export-compliance-un38-3-msds-guide', 'subsea-battery-bms-rs485-can-penetrator-integration-guide'],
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
    guides: ['supercapacitor-vs-lifepo4-hybrid-bess-guide', 'ci-bess-peak-shaving-sizing-roi-guide', '48v-165f-supercapacitor-800v-series-string-sizing-guide'],
    cases: ['commercial-industrial-ess'],
    tool: 'Estimate the sustained battery portion of a hybrid BESS here. Use the hybrid guide for EDLC pulse energy and converter current.',
  },
  'high-voltage-ci-ess': {
    title: 'High-Voltage & Commercial Battery Storage',
    featured: 'md-cl-liquid-ci',
    overview: 'Compare MD-HS towers and MD-HR racks for external high-voltage inverters with outdoor MD-CA and MD-CL cabinets that integrate solar inputs and AC conversion. Storage ranges from 15.36 to 261.25 kWh. Match the voltage window, low-charge power and cooling demand to the site load before setting a dispatch target.',
    comparison: 'Compare DC battery strings and integrated AC cabinets',
    columns: ['Model', 'Enclosure', 'Nominal DC', 'DC range or modules', 'Energy', 'Output', 'PV or usable energy', 'Controls'],
    rows: p => variants(p).map(row => {
      const value = (key: string) => field(p, row, key);
      return [row[0], requiredParam(p, /^Ingress/), value('Nominal Voltage'), value('Operating Vdc') ?? value('Modules'),
        value('Energy'), value('Output'), value('PV Input') ?? value('Usable') ?? 'External PCS', requiredParam(p, /^Communication/)];
    }),
    note: 'MD-HS power pairs show DC charge and discharge. MD-HR lists DC discharge at nominal voltage. Cabinet AC ratings depend on battery voltage, conversion losses and auxiliary loads. Verify the ten-module MD-HS50 height before planning clearances.',
    standard: 'Choose a 100 Ah tower or rack for an external inverter. For integrated PV, compare 50 and 75 kW air-cooled cabinets with 100 and 125 kW liquid-cooled cabinets. Both cabinet ranges use IP54 enclosures.',
    rfq: [
      'Supply interval loads, grid voltage, export limits and the required dispatch duration.',
      'Confirm the PCS efficiency curve, reactive power requirement and cooling consumption.',
      'Send PV string data, EMS protocol, site altitude and destination grid requirements.',
    ],
    faqs: [
      { question: 'Can one MD-CL125-261 sustain 125 kW AC at minimum battery voltage?', answer: 'At 728 V and 157 A the battery provides 114.30 kW DC before conversion and cooling losses. Request a dispatch curve at the required state of charge.' },
      { question: 'How many cabinets can operate together?', answer: 'Plan for up to four MD-CA or five MD-CL cabinets. Confirm EMS coordination, grid protection and site approval. Review multiple HV strings separately.' },
      { question: 'What does the 250 kW PV figure mean?', answer: 'It describes the solar input of MD-CL125-261. Check the ten MPPT channels and 20-string limit separately from the 125 kW AC rating.' },
    ],
    guides: ['ci-bess-peak-shaving-sizing-roi-guide', 'how-to-choose-commercial-bess-supplier', 'high-voltage-lifepo4-stack-rack-dc-string-sizing-guide'],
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
    title: '12V & 24V LiFePO₄ Replacement Batteries',
    featured: 'md-d12-deep-cycle',
    overview: 'Start with the existing tray, terminal type and charger settings. MD-D12 compact and deep-cycle batteries cover 8 to 300 Ah at 12.8 V. For a native 25.6 V bus, compare the MD-LW24-100 touchscreen pack with IP65 MD-D24 batteries. Check sustained current, cable routing and expansion limits for the chosen BMS.',
    comparison: 'Match the pack to the tray and electrical connections',
    columns: ['Model', 'Voltage', 'Capacity', 'Energy', 'Current / power', 'Dimensions', 'Mass', 'Terminal or monitoring'],
    rows: p => variants(p).map(row => [...row.slice(0, 7),
      field(p, row, 'Terminal') ?? field(p, row, 'Monitoring') ?? requiredParam(p, /^Terminals/)]),
    note: 'MD-D12 lists BMS current and a reference load at 12 V. The 25.6 V current pairs show charging and discharging limits. Verify the actual charger profile and cable protection.',
    standard: 'The compact 12.8 V range uses F1, F2, M5 or M6 terminals. Deep-cycle packs use M8 terminals. MD-LW24-100 provides a local display and CAN or RS485, while MD-D24 offers IP65 protection.',
    rfq: [
      'Send tray dimensions, terminal orientation, sustained current and startup surge.',
      'Identify the charger, alternator, charge settings and equipment cutoff.',
      'Confirm battery matching, branch protection and the complete bank layout.',
    ],
    faqs: [
      { question: 'Can I retain the existing charger?', answer: 'Check every charge stage against the selected battery. The MD-D12 cutoff is 14.4 V. Confirm lithium settings and disable incompatible equalization modes.' },
      { question: 'Which layouts support series connections?', answer: 'MD-D24 allows up to 2S2P. For deep-cycle MD-D12, request same-batch matching and BMS approval for layouts up to 4S4P. Check compact packs individually.' },
      { question: 'Which 24 V packs include Bluetooth?', answer: 'MD-D24-100 and MD-D24-200 include Bluetooth. MD-D24-280 has a standard BMS without Bluetooth.' },
    ],
    guides: ['12v-24v-lifepo4-lead-acid-replacement-wiring-guide', 'solar-inverter-lifepo4-bms-communication-guide', 'low-temperature-lithium-battery-winter-guide'],
    cases: ['electric-heavy-trucks'],
    tool: 'Use the home-storage estimator for an initial load budget. Check the 12 V or 24 V pack current and charger separately.',
  },
  'portable-power': {
    title: 'Portable Solar Power Stations for Field Work',
    featured: 'md-p-wheeled',
    overview: 'Choose between two hand-carried stations for lights and electronics and two wheeled units for site tools. The MD-P range spans 384 Wh to the 5,120 Wh class, with continuous AC output from 500 to 3,500 W. Match each solar input to the panel voltage, current and connector before planning a recharge.',
    comparison: 'Compare running loads, solar inputs and transport weight',
    columns: ['Model', 'Battery', 'Continuous AC', 'MPPT input', 'Net dimensions', 'Mass', 'Charger'],
    rows: p => variants(p).map((row, i) => [...row, requiredParam(p, /^Included AC Charger/).replace(' respectively', '').split(' and ')[i] ?? requiredParam(p, /^Included AC Charger/)]),
    note: 'Compare tool startup demand with the surge curve for the selected station. Solar input and stored watt-hours describe different constraints from continuous AC power.',
    standard: 'All four stations supply 220 V at 50 Hz, USB-C, USB, 12 V DC and wireless charging. The portable kit includes an AC charger and LED lighting. Confirm the outlet and cable set for your destination.',
    rfq: [
      'List running loads, starting surges and duty cycles for each tool.',
      'Provide cold open-circuit voltage, operating current and panel connectors.',
      'Specify outlet type, carrying constraints and destination transport documents.',
    ],
    faqs: [
      { question: 'How much AC power does MD-P5000 deliver?', answer: 'Continuous AC output is 3,500 W. The battery is in the 5,120 Wh class. Verify surge capability separately for motors.' },
      { question: 'How long could MD-P3000 run a 1 kW load?', answer: 'Dividing 3,072 Wh by 1,000 W gives about 3.07 hours before reserve, inverter losses and auxiliary demand.' },
      { question: 'Can both wheeled stations use the same array?', answer: 'Both list 36–90 V and 40 A MPPT inputs. Check the 1,750 W and 2,100 W limits respectively, plus cold string voltage and connectors.' },
    ],
    guides: ['portable-solar-power-station-sizing-pv-string-guide', 'low-temperature-lithium-battery-winter-guide', 'lithium-bess-export-compliance-un38-3-msds-guide'],
    cases: ['electric-heavy-trucks'],
    tool: 'Compare a stationary backup alternative in the calculator. Use the model table above to check MD-P running loads.',
  },
} satisfies Record<string, Hub>;

export type HubSlug = keyof typeof categoryHubs;
