---
title: "51.2V Home LiFePO4 Battery Sizing Guide from 5 to 30 kWh"
seoTitle: "51.2V Home Battery Sizing from 5 to 30 kWh | MIDUI ENERGY"
slug: "51-2v-home-lifepo4-battery-sizing-guide"
date: "2026-12-11"
updatedDate: "2026-12-11"
category: "Home ESS"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-03-home-51v-sizing.jpg"
imageAlt: "Modular 5-layer stackable 51.2V home battery tower installed in a modern residential utility room"
excerpt: "Size a 51.2 V LiFePO4 home battery from 5 to 30 kWh using load, runtime, inverter current, depth of discharge, and indoor or outdoor mounting options."
takeaways:
  - "A 5.22 kWh pack delivers about 3.84 kWh AC in an example using an 80% usable window and 92% discharge efficiency, before separate standby loads."
  - "The 3U LITE 4900 is 48 V and 4.9 kWh. The 3U LITE 5220 is 51.2 V and 5.2 kWh. Check the exact model's battery voltage window."
  - "The 51.2 V IP66 AIR 5220 S runs from 5.22 to 26.10 kWh per stack and supports up to 15 modules in parallel for 78.3 kWh."
  - "AIR 28K6 and AIR 32K1 offer 28.6 and 32.1 kWh in an IP20 floor cabinet rated at 200 A discharge. Verify the actual AC output with the inverter."
---

Size a 51.2 V LiFePO4 home battery by dividing required AC load energy by the usable depth of discharge and discharge efficiency. Then check whether the battery and inverter can supply the largest simultaneous load. A 5.22 kWh pack yields about 3.84 kWh AC at an 80% usable window and 92% efficiency.

## Convert household loads into battery capacity

Start with the circuits you intend to back up, including refrigeration, lighting, communications, pumps, and any heating or cooling loads on the backup panel. Use measured consumption where practical, and log watts and run time for cycling appliances over the expected outage period. Check motor starting demand separately from steady power, and account for inverter standby demand.

For daily solar shifting, use evening and overnight imports as the starting load and estimate how much surplus PV can recharge the battery each season. For outage backup, specify how long the system must run without usable solar, as well as the state of charge you are willing to hold in reserve. If backup and tariff savings use the same battery, agree on how much capacity stays reserved.

### Calculate useful AC energy at the load

Multiply nominal battery energy by the planned usable state-of-charge window, the assumed retained capacity fraction, and the battery-to-AC efficiency. Use equivalent boundaries throughout. If the quote already supplies warranted usable energy at the design age, establish which factors it includes. Inverter standby power and active heating can be counted separately when they sit outside the efficiency assumption.

For example, an average 800 W load for ten hours uses 8 kWh AC. At an 80% usable window and 92% efficiency, a new battery requires about 10.87 kWh nominal before standby loads and other margins. Designing for the same load at 80% retained capacity raises that figure to about 13.59 kWh. Use the [home battery sizing calculator](/bess-calculator/) for initial capacity and autonomy screening. Ask for the supplier's warranted capacity and check the installation's actual operating limits. [NREL solar and storage sizing reference](https://www.nrel.gov/docs/fy24osti/90582.pdf)

| Household sizing class | Catalog example | Nominal energy | Illustrative usable AC energy when new |
| --- | --- | --- | --- |
| 5 kWh | LITE 5220 or AIR 5220 wall or floor pack | 5.22 kWh | 3.84 kWh |
| 10 kWh | AIR 5220-S2 outdoor stack | 10.44 kWh | 7.68 kWh |
| 15 kWh and above | AIR 5220-S3 outdoor stack | 15.66 kWh | 11.53 kWh |
| Around 30 kWh | AIR 28K6 or AIR 32K1 floor cabinet | 28.6 / 32.1 kWh | 21.05 / 23.63 kWh |

The right column assumes an 80% window and 92% discharge efficiency and excludes separate standby or heating demand. About 5 kWh can suit selected essential circuits, while 10 kWh can carry a longer evening cycle depending on load. A 15 kWh or larger bank is worth modeling for extended outages or additional circuits. Around 30 kWh may suit a high-energy home or a property with long outages, provided charging energy and backup inverter power are sufficient.

## Compare 3U rack, wall, stackable, and floor-standing batteries

| Published family | Nominal voltage and energy | Mounting and enclosure | Catalog parallel ceiling |
| --- | --- | --- | --- |
| LITE 4900 / 5220 3U | 48 V, 4.9 kWh / 51.2 V, 5.2 kWh | 3U rack, IP20 | 15 units |
| LITE 5220 / AIR 5220 | 51.2 V, 5.22 kWh each | Wall or floor, IP20 | 15 units |
| LITE 10K5 / AIR 11K7 | 51.2 V, 10.5 / 11.7 kWh | Wall or floor, IP20 | 63 units |
| LITE 14K3 / AIR 16K | 51.2 V, 14.3 / 16.0 kWh | Floor-standing with casters, IP20 | 63 units |
| AIR 5220 S | 51.2 V, 5.22–26.10 kWh per stack | Stackable, floor or wall mounting per approved configuration, IP66 | 15 modules, 78.3 kWh |
| AIR 28K6 / AIR 32K1 | 51.2 V, 28.6 / 32.1 kWh | Floor-standing with casters, IP20 | 63 units |

The [LITE 4900 and LITE 5220 3U rack batteries](/products/lite-4900-5220-3u/) fit an indoor cabinet with appropriate support and access. The two rack models have different nominal voltages and share a 500 mm catalog depth, before clearance for plugs and cable bends. Verify installation depth, thermal conditions, and the rack's total installed load before ordering.

The [LITE 5220 and AIR 5220 wall or floor batteries](/products/lite-5220-air-5220/) free floor area in a suitable wall layout. Check the substrate and fasteners for the 47.3 kg pack and confirm service clearance. The 93 kg LITE 10K5 and AIR 11K7 support either form of mounting. Verify whether the wall and handling plan can carry the larger unit before specifying its bracket.

The [AIR 5220 S IP66 modular stack](/products/air-5220-s-series/) is an option where exposure rules out IP20 equipment. The S1 uses one 5.22 kWh module, and the S5 lists 26.10 kWh per stack. Confirm the installed sealing of cables and connectors, allowable outdoor location, and anchoring. The catalog specifies charging from 0°C to 55°C and discharging from -20°C to 55°C for this series. Follow the approved installation rules for freezing conditions and exposure.

The AIR 28K6 and AIR 32K1 floor cabinets consolidate capacity into one 240 kg unit, so verify the delivery route, floor loading, and maintenance access. The 120 kg LITE 14K3 and AIR 16K offer a smaller floor-standing format with casters for positioning. Follow the supplier's restraint and installation method for the selected product.

## Check inverter current before adding capacity

At 5 kW AC, 92% assumed conversion efficiency, and 48 V under load, the inverter draws about 113 A DC. A single wall-mounted LITE 5220 or AIR 5220 lists 100 A discharge. Compare continuous current and duration-specific surges at the lowest relevant voltage. Confirm the inverter's island-mode output and the system's ability to start simultaneous loads. Use the [solar inverter and LiFePO4 BMS integration guide](/insights/solar-inverter-lifepo4-bms-communication-guide/) to verify the battery interface and current limits.

On the charging side, a 30 kWh bank can need several hours of surplus solar to recover after a deep outage. Check the inverter, PV production, and battery charge limit over the actual charging window. In the AIR 5220 S range, S4 and S5 both list 200 A charge and discharge despite different energy capacities. This is a practical example of expanding runtime while the catalog current limit stays fixed.

### Use the approved parallel layout

For a 51.2 V parallel bank, voltage stays in the same nominal class and usable energy can increase as approved modules are added. The product's maximum parallel count is a hardware boundary. Inverter support, busbar and cable ratings, protective devices, aggregate BMS limits, site rules, and available fault current can require a smaller system.

Confirm whether the manufacturer allows an existing bank to accept new modules. Check model and firmware compatibility, permitted differences in age, and the required state of charge and voltage before joining units. Use the specified master address and harness. Measure branch currents at commissioning, then record the approved part numbers and wiring for the eventual expansion.

## Choose a daily reserve and verify backup after installation

An 80% depth of discharge means using 80 percentage points of the battery's state-of-charge range. Cycling from 90% to 10% is one example, subject to the supplier's approved settings. This range does not automatically reserve enough backup energy for a specific household. Size the backup reserve from the critical loads and the minimum outage duration you want to cover even after a full evening of tariff shifting.

For example, keeping 30 percentage points of a new 15.66 kWh battery for backup provides about 4.32 kWh AC at the same 92% efficiency assumption. At a measured average critical load of 600 W, that is approximately 7.2 hours before standby consumption. Set the reserve on the actual inverter and battery combination and verify which operating mode can draw it down.

Review the catalog cycle-life conditions when comparing quotes. The AIR 5220 S lists 6,000 cycles at 80% DoD, 25°C, 0.5C, and 60% end-of-life capacity. The AIR 28K6 and AIR 32K1 list 8,000 cycles at the same stated conditions. Ask for warranty terms, covered energy throughput, and usable capacity at the design age. Daily heating, long storage at high charge, and variable discharge rates can change service conditions.

During installer commissioning, confirm the backup circuits, startup of the largest approved load, and the inverter's behavior at reserve. Log battery charge, AC load, and cumulative AC energy across a controlled run. Compare the result with the sizing assumptions and record any loads the customer must switch off during an outage. Keep the final load list with the handover documents.

## Procurement and RFQ engineering checklist

- Supply a backup circuit list, measured load trace, desired outage hours, highest simultaneous load, and any motor starting loads.
- Provide the inverter SKU and firmware, battery port limits, available charging power, and preferred backup and solar priorities.
- State whether 5, 10, 15, or roughly 30 kWh refers to nominal battery energy or usable AC energy at the design age.
- Specify the mounting surface, clearances, delivery access, minimum temperature, weather exposure, site elevation, and expansion plans.
- Request the proposed configuration, allowable state-of-charge window, warranty terms, current limits, protective devices, and compatible parallel hardware.

## Frequently Asked Questions

### How long does a 5.22 kWh home battery last at 500 W?

At an 80% usable window and 92% discharge efficiency, it yields about 3.84 kWh AC or 7.7 hours at a constant 500 W. Standby power, temperature, and actual starting charge can change that result.

### Is a 10 kWh battery enough for 8 kWh of overnight consumption?

A 10.44 kWh AIR 5220-S2 yields about 7.68 kWh AC under the example assumptions. For 8 kWh plus losses outside that estimate, calculate the required nominal energy and reserve before choosing a size.

### Can an outdoor AIR 5220 S be charged below freezing?

The catalog lists 0–55°C charging and -20–55°C discharging. Follow the battery's permitted charging temperature and check any site heating plan separately from the IP66 ingress rating.

### Does 32.1 kWh mean a cabinet supplies 32.1 kW?

The AIR 32K1 has 32.1 kWh of nominal energy and a published discharge rating of 200 A or 10.24 kW. The inverter and live battery limits determine AC output and surge capability.

### Can I expand a 51.2 V stack to about 30 kWh?

One AIR 5220 S stack tops out at 26.10 kWh, and the series supports up to 78.3 kWh in an approved parallel layout. Six 5.22 kWh modules total 31.32 kWh nominal and require a supported multi-stack configuration.

Send your measured loads, inverter details, and mounting plan to [MIDUI ENERGY's home storage team](/contact/) for a model and configuration review.
