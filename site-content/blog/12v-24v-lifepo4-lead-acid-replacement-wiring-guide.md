---
title: "12V and 24V LiFePO4 Lead-Acid Replacement and 2S4P Wiring Guide"
seoTitle: "12V & 24V LiFePO4 Replacement and 2S4P Guide | MIDUI ENERGY"
slug: "12v-24v-lifepo4-lead-acid-replacement-wiring-guide"
date: "2026-12-16"
updatedDate: "2026-12-16"
category: "12V / 24V LiFePO4"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-01-12v-24v-wiring.jpg"
imageAlt: "Technician testing voltage across four drop-in LiFePO4 auxiliary batteries in an electrical battery bay"
excerpt: "Compare 12.8 V and 25.6 V LiFePO4 lead-acid replacements using usable energy, bulk and float settings, 2S4P wiring limits, and DC fault protection."
takeaways:
  - "For one 12.8 V pack, bulk and float are 14 V and 13.8 V. For one 25.6 V pack, they are 28 V and 27.6 V. Per-pack charge and discharge ratings are 50 A and 100 A or 100 A and 200 A, depending on the model."
  - "Use at most two packs in series and four matched strings in parallel, subject to approval for the exact same-model, same-batch topology. Four 8.0 kWh AIR 8030 packs in parallel give 32.0 kWh nominal at 25.6 V."
  - "IP54 LAR drop-ins suit secured mobile auxiliary bays. IP20 wall-mounted lite/AIR batteries suit dry indoor sites and list RS485. Approximate short-circuit current is 1,000 A per LAR pack and 2,000 A per wall-mounted pack."
  - "These six product lines list 0–55 °C charging and -20–55 °C discharging, with up to 95% RH and 2,000 m elevation. Cycle ratings use 80% DoD, 25 °C, 0.5C and 60% end-of-life capacity."
---

For a 12V or 24V LiFePO4 lead-acid replacement, match the DC bus, size from usable watt-hours, and check the charger profile and maximum load current. Choose a 12.8 V or 25.6 V IP54 LAR pack for a secured auxiliary battery bay, or a 25.6 V IP20 lite/AIR model for dry indoor wall mounting with RS485 monitoring.

## Compare the six 12V and 24V LiFePO4 product lines

The [12V / 24V LiFePO4 range](/products/12v-24v-lifepo4/) spans 1.28 to 8.0 kWh per pack. Values separated by a slash follow the model order in each row. Current ratings apply to one pack, and the dimensions are width × depth × height.

| Model or pair | Nominal voltage | Capacity | Nominal energy | Charge / discharge | IP | Dimensions | Mass |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [LAR 1280-12.8V](/products/lar-1280-12-8v/) | 12.8 V | 100 Ah | 1.28 kWh | 50 A / 100 A | IP54 | 260 × 170 × 213 mm | 10 kg |
| [LAR 2620-12.8V / LAR 2940-12.8V](/products/lar-2620-2940-12-8v/) | 12.8 V | 205 / 230 Ah | 2.62 / 2.94 kWh | 100 A / 200 A | IP54 | 502 × 186 × 241 mm | 19.6 kg |
| [LAR 2560-25.6V](/products/lar-2560-25-6v/) | 25.6 V | 100 Ah | 2.56 kWh | 50 A / 100 A | IP54 | 502 × 186 × 241 mm | 19.6 kg |
| [lite 2560-25.6V / AIR 2610-25.6V](/products/lite-2560-air-2610-25-6v/) | 25.6 V | 100 / 102 Ah | 2.56 / 2.61 kWh | 50 A / 100 A | IP20 | 330 × 155 × 420 mm | 26 kg |
| [lite 5240-25.6V / AIR 5888-25.6V](/products/lite-5240-air-5888-25-6v/) | 25.6 V | 205 / 230 Ah | 5.24 / 5.88 kWh | 100 A / 200 A | IP20 | 580 × 360 × 230 mm | 49 kg |
| [lite 7160-25.6V / AIR 8030-25.6V](/products/lite-7160-air-8030-25-6v/) | 25.6 V | 280 / 314 Ah | 7.16 / 8.0 kWh | 100 A / 200 A | IP20 | 580 × 430 × 230 mm | 62 kg |

For a 24 V auxiliary circuit, one LAR 2560 provides a native 25.6 V bus in one enclosure. Measure the equipment's full DC input window, including its behavior during charging and at low battery voltage. A 12.8 V model fits only equipment designed for that voltage class.

## Compare usable energy before removing the lead-acid bank

Use nominal voltage × amp-hours × planned depth of discharge (DoD) to estimate available DC watt-hours. As an illustrative retrofit, two 12 V, 100 Ah lead-acid batteries in parallel provide 2.40 kWh nominal, or 1.20 kWh at 50% DoD. At 80% DoD, matching that usable energy requires 1.50 kWh nominal, or about 117 Ah at 12.8 V before any reserve. A 1.28 kWh LAR 1280 gives about 1.02 kWh at the same 80% window. The 2.62 kWh LAR 2620 gives about 2.10 kWh.

The 50% and 80% windows are sizing assumptions. Lead-acid capacity depends on discharge rate, temperature and condition. Lithium delivery also varies with current, temperature and the BMS cutoff. Log a representative duty cycle, including compressor or pump starts. For AC loads, include inverter conversion losses and standby energy at the same metering boundary. The [battery sizing calculator](/bess-calculator/) can help with this initial energy estimate.

If the retired lead-acid units each weigh an illustrative 28 kg and measure 330 × 173 × 220 mm, their combined mass is 56 kg and two side by side occupy 660 × 173 mm before spacing. One LAR 2620 weighs 19.6 kg and occupies 502 × 186 mm in its listed orientation. That saves 36.4 kg in the example but adds 13 mm of depth and 21 mm of height. Verify terminal clearance, cable bend radius, hold-down geometry and service access against the actual bay.

### Check bulk, float and low-voltage settings

| Published setting per pack | 12.8 V LAR | 25.6 V LAR or lite/AIR |
| --- | --- | --- |
| Bulk | 14 V | 28 V |
| Float | 13.8 V | 27.6 V |
| Low voltage | 12.8 V | 25.6 V |
| Cut-off voltage | 11.6 V | 23.2 V |

Disable lead-acid equalization and desulfation on every charging source. Inventory shore chargers, PV controllers, inverter-chargers and alternator feeds. Check that their combined charging current stays within the battery's limit. For a vehicle or boat, have the installer verify alternator loading and the DC-to-DC charger settings. Confirm absorption time and temperature compensation settings for the selected pack. Coordinate the load's low-voltage response with the BMS, including voltage sag and restart hysteresis, so normal operation avoids repeated protective shutdowns.

## Design 2S4P wiring and DC protection as a bank

In 2S4P, each series string has two packs and four identical strings share the bus in parallel. Series adds voltage while leaving string amp-hours unchanged. Parallel adds amp-hours at the string voltage. The catalog ceilings are two packs in series and four in parallel. Use only matched packs from the same model and production batch, with compatible BMS revisions, and obtain approval for the exact combined topology. Confirm the allowed voltage and state-of-charge difference before connecting packs.

Four AIR 8030-25.6V packs in 4P stay at 25.6 V and add to 1,256 Ah. Using the published 8.0 kWh per pack gives 32.0 kWh nominal. Four parallel strings of two LAR 1280 packs would total 25.6 V, 400 Ah and 10.24 kWh using published nominal values, subject to approval for that configuration. Establish the continuous and transient current limits for the complete bank and its behavior if one string opens.

Use equal-length branch leads of the same conductor size and termination type to common covered busbars. In an approved end-fed parallel layout, take the positive and negative feeds from diagonally opposite ends to balance path resistance. Keep series midpoints out of auxiliary load circuits. Record branch currents under charge and discharge at commissioning to check sharing. [Victron battery bank wiring reference](https://www.victronenergy.com/media/pg/The_Wiring_Unlimited_book/en/battery-bank-wiring.html)

The catalog lists approximately 1,000 A short-circuit current per LAR pack and approximately 2,000 A per wall-mounted lite/AIR pack. Have the installer assess prospective fault current at each protection point, including contributions from other strings. Select DC-rated branch and main protection for the maximum bank voltage, conductor ampacity, clearing time and interrupting capacity. A continuous ampere rating alone cannot establish that a fuse or breaker will clear a battery fault. Verify isolation and precharge requirements against the inverter and battery instructions. [Victron DC protection reference](https://www.victronenergy.com/media/pg/The_Wiring_Unlimited_book/en/dc-wiring.html)

At an illustrative 2 kW AC load and 90% inverter efficiency, nominal-voltage estimates are about 174 A at 12.8 V, 87 A at 25.6 V and 43 A at 51.2 V. Doubling voltage halves current and cuts resistive loss to one quarter at the same loop resistance. Compare cable drop and equipment ratings at the lowest working voltage. For frequent multi-kilowatt loads or long DC runs, review a 24 V or dedicated [51.2 V home battery architecture](/insights/51-2v-home-lifepo4-battery-sizing-guide/) before enlarging the 12 V bank.

## Match enclosure, controls and operating conditions

Use IP54 LAR drop-ins for suitable vehicle, RV or boat auxiliary installations. Secure the case for the expected motion and verify the exposure, terminal protection and mounting orientation. An IP54 rating covers limited dust and splash exposure. Select a mounting location that avoids immersion and assess marine corrosion and ventilation separately. Specify a separate starting solution unless the battery has been approved for that duty.

For dry indoor off-grid solar or communications backup, the IP20 25.6 V lite and AIR models use wall mounting. Check the wall substrate, bracket and anchors for the 26 kg, 49 kg or 62 kg pack, plus installation and service loads. The lite models use a voltmeter and the AIR models use a color touchscreen. Both list RS485. Use the [inverter and BMS communication guide](/insights/solar-inverter-lifepo4-bms-communication-guide/) to check pinout, addressing, register map, firmware and fallback behavior before relying on reported current limits.

All six lines list 0–55 °C charging and -20–55 °C discharging, up to 95% RH and up to 2,000 m elevation. Confirm condensation limits for the location. In winter, verify cell temperature and the charge inhibit before restoring power after cold storage. The [cold-weather battery guide](/insights/low-temperature-lithium-battery-winter-guide/) covers preheating and temperature conditioning. The lite 7160 and AIR 8030 list 8,000 cycles. The other five product lines list 6,000 cycles. Both figures use 80% DoD, 25 °C, 0.5C and 60% end-of-life capacity. Compare warranty terms and capacity at the required service age separately.

## Procurement and RFQ engineering checklist

- Send the existing bank's voltage, run-time measurements, DC and AC load profiles, surge durations and required backup reserve.
- List every charging source and its available bulk, float and equalization settings. Include alternator and DC-to-DC charger details where applicable.
- Supply the bay or wall drawing, maximum installed mass, terminal clearances, exposure, temperature, humidity and elevation.
- Request the approved same-model, same-batch series or parallel diagram, BMS limits, prospective fault-current inputs and RS485 register map where applicable.
- Request model- and revision-specific documents, warranty conditions and acceptance tests. Verify the catalog's CE and UN38.3 references against the applicable declaration and test evidence.

## Frequently Asked Questions

### Can a 100 Ah LiFePO4 pack replace a 200 Ah lead-acid bank?

Compare usable watt-hours first. At 50% DoD, a 12 V, 200 Ah bank gives 1.20 kWh. At 80% DoD, a 12.8 V, 100 Ah LAR 1280 gives about 1.02 kWh before losses.

### Can I retain the lead-acid charger?

Keep it only if it supports the quoted pack's bulk and float settings, current limit and low-temperature charge control. Disable equalization and desulfation and verify all other charging sources.

### Can two 12.8 V packs make one 25.6 V bank?

Yes, for an approved same-model, same-batch series pair. The nominal voltages add to 25.6 V and amp-hours stay at the single-pack value. Confirm the equipment's operating window and the wiring instructions.

### How much nominal energy do four AIR 8030 packs provide?

Four matched 8.0 kWh packs in parallel give 32.0 kWh nominal at 25.6 V. Confirm approved bank current, protection and the usable energy window for the proposed duty cycle.

### Can these packs charge when the cells are below 0 °C?

The catalog permits charging from 0 to 55 °C and discharging from -20 to 55 °C. Keep charging inhibited until the cells are within the approved temperature range.

Send the load trace, charger details and mounting drawing to [MIDUI ENERGY's engineering team](/contact/) for a model-specific retrofit and bank review.
