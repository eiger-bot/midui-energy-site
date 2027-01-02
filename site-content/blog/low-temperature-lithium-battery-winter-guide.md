---
title: "How to Select Lithium Batteries for Winter and −40°C Discharge"
seoTitle: "Winter Lithium Battery Selection and Cold Charging | MIDUI ENERGY"
slug: "low-temperature-lithium-battery-winter-guide"
date: "2026-07-14"
updatedDate: "2027-01-02"
category: "Cold Climate"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-12-winter-low-temp-battery.jpg"
imageAlt: "Thermally insulated outdoor battery storage cabinet operating in a snow-covered alpine microgrid"
excerpt: "Check cold discharge, charging limits, heater energy and low-voltage cutoffs for winter solar storage, mobile power and industrial UAV batteries."
relatedProductSlugs:
  - "md-wb-ip65-wall"
  - "md-hs-hv-stack"
  - "md-ca-air-ci"
  - "cell-100ah-md-lfp100"
  - "cell-35-5ah-md-uav35-5"
  - "lto-cell-24v-20ah"
  - "lto-cell-24v-40ah"
  - "lto-cell-23v-24ah"
  - "lto-pack-48v-telecom-rack"
  - "lto-bess-cold-cabinet"
takeaways:
  - "MD-WB wall batteries offer optional heating. An indoor MD-HS tower at a remote site needs a separate shelter and a tested cold-start plan."
  - "MD-UAV35.5 lists ≥70% discharge capacity retention at −40°C. Confirm the current, soak, cutoff and reference test before using that figure."
  - "A 300 W heater running for 45 minutes draws 0.225 kWh. Include warm-up time, conversion losses and a reserve in the winter energy budget."
---

A solar battery can carry a cabin through a freezing night and still be too cold to accept the first morning charge. That gap matters when the sun reaches the panels for only a few hours. For winter power, establish how much energy the battery can deliver after a cold soak, when it can safely recharge and what will warm it if the grid is unavailable.

Start with the minimum **cell temperature** expected during each part of the day. Ambient temperature helps size the enclosure. A sensor close to a heater can read several degrees above a cell near an exposed wall. Ask where the battery management system (BMS) measures temperature and which measurement controls charging.

## Compare the published temperature limits

| Product and application | Published cold limit | Evidence to request |
| --- | --- | --- |
| [MD-WB home storage](/products/md-wb-ip65-wall/) | Charge 0–55°C, discharge −20°C to +60°C | Optional heater supply, controls and charging recovery settings |
| [MD-CA outdoor cabinet](/products/md-ca-air-ci/) | Charge 0–55°C, discharge −25°C to +55°C | Low-temperature interlocks, auxiliary demand and derating above 45°C |
| [MD-LFP100 prismatic cell](/products/cell-100ah-md-lfp100/) | Discharge −30°C to +60°C | Permitted charging map and cold pulse duration |
| [MD-UAV35.5 pouch cell](/products/cell-35-5ah-md-uav35-5/) | ≥70% discharge capacity retention at −40°C | Reference capacity, cold-soak time, load and cutoff voltage |
| [MD-LTO −50°C lithium titanate series](/products/lto-batteries/) | Ø60 mm cells charge directly at −40°C without preheating and discharge down to −50°C. The MD-LTO48-80 48V telecom rack charges and discharges down to −40°C. | For the MD-LTOC-100E cabinet, verify both limits separately. The −30°C charge and −40°C discharge limits are references for the 24, 54 and 56 kWh builds. |

If a winter site has no reliable power for preheating and must accept a charge below freezing, compare lithium titanate (LTO) options. Ask how much current the complete system can accept at the coldest cell temperature during the available charging window.

The MD-LFP100 and MD-UAV35.5 figures apply to individual cells. A cold-rated cell still needs compatible electronics, connectors, sensors and mechanical support. Likewise, the IP65 enclosure on an MD-WB wall battery describes ingress protection. It gives no assurance that the cells will stay warm overnight.

## Why charging and discharging need separate limits

Cold cells can show a larger voltage drop under load. A compressor start or a brief climb can bring the weakest cell group to its cutoff even when the battery still contains charge. Compare voltage traces at the expected starting temperature and near the lowest permitted state of charge. Record the length of each pulse and the recovery interval.

Charging introduces a different concern. In lithium-ion cells with graphite anodes, low temperature and high charging current can promote metallic lithium deposition on the anode. Cell design and charge conditions influence the risk. [NASA’s review of low-temperature battery behavior](https://ntrs.nasa.gov/api/citations/20250008583/downloads/20250008583.pdf#page=50) describes the underlying limits. Obtain a charge-current map for the actual cell and pack before setting the charger.

For a standard MD-WB or MD-CA installation, plan around the listed 0°C lower charging boundary. Ask the integrator how the BMS inhibits charging from solar, grid and any other source while cells are cold. Specify the recovery threshold and delay that prevent repeated starts near the boundary. A mobile system that accepts regenerative energy also needs an approved response when charging is unavailable.

## Estimate a winter night's energy demand

Consider a hypothetical off-grid monitoring site. Its instruments draw 400 W AC for ten hours. The proposed heater draws 300 W from the DC battery for 45 minutes before charging. Assume 92% inverter efficiency, an 80% usable charge window and an illustrative 85% cold energy factor. The last figure is a planning assumption to replace with a measured discharge curve.

| Calculation step | Result |
| --- | --- |
| Energy at the AC load | 0.4 kW × 10 h = 4.00 kWh |
| Battery energy for the load | 4.00 ÷ 0.92 ≈ 4.35 kWh |
| Heater energy on the DC side | 0.3 kW × 0.75 h = 0.225 kWh |
| Estimated nominal battery energy | (4.00 ÷ 0.92 + 0.225) ÷ (0.80 × 0.85) ≈ 6.72 kWh |

The estimate excludes aging, control electronics, further heating and a contingency reserve. If measured winter energy already covers the selected charge window, use that result directly to avoid deducting the same loss twice. The [home battery sizing guide](/insights/51-2v-home-lifepo4-battery-sizing-guide/) explains how to add a reserve and check inverter current.

Now check recharge time. Replacing 4.57 kWh in two usable hours requires about 2.29 kW on average at the battery before any further loads. If warm-up consumes the first 45 minutes of that window, 1.25 hours remain and the average rises to about 3.66 kW. Compare that requirement with the cold charge limit and available solar power throughout the day. An earlier warm-up can be valuable even when it uses the same amount of energy.

## Decide how to handle a cold start

A sheltered indoor battery room may keep a stationary installation within its normal operating range. Where that is impractical, request a separate design for insulation, controlled heating and condensation management. Specify where warm-up power comes from after a long outage and how much energy the system must protect for the next restart. Insulation slows cooling but cannot restore lost heat. For an [MD-HS high-voltage tower](/products/md-hs-hv-stack/), specify an indoor space or an insulated and heated equipment shelter. Test charging recovery above 0°C and verify an independent heater supply after a cold soak below the −20°C discharge limit.

For mobile equipment, document the period spent parked outdoors and the first load after startup. A custom heated or insulated enclosure needs its own cold-soak and recovery tests. The ambient temperature achieved in a project example cannot expand the standard catalog charging range. Agree on a fallback if a heater or sensor fails.

Review the starting charge after several cloudy days. A heater powered by the battery may be unable to run once the BMS reaches its discharge cutoff. Ask the installer to document the approved source of auxiliary power in that condition. Include an outage recovery demonstration in the handover plan, with the normal enclosure closed and the equipment starting at the agreed temperature.

### What does the −40°C pouch-cell figure mean?

The MD-UAV35.5 catalog describes discharge capacity retention in ampere-hours. The figure alone gives no flight-time guarantee. A lower voltage under load can reduce delivered watt-hours even if the cell supplies the expected ampere-hours. Request a warm reference test and a cold test with documented currents and voltage cutoffs. The [cold-weather UAV guide](/insights/cold-weather-uav-pouch-cell-selection-guide/) covers pulse resistance, pack mass and reserve measurements.

## Specify the acceptance test and documentation

1. Define the starting state of charge, soak duration and temperature stability required at the coldest cell.
2. Replay the intended loads, including startup surges. Log cell-group voltages, delivered watt-hours, heater draw and any BMS limits.
3. Verify charge inhibition and recovery under the approved procedure. Record time to first permitted charge and time to replenish the overnight load.
4. Repeat the sequence after a short turnaround and a prolonged outage. Agree on minimum delivered energy and a safe recovery plan.

For industrial lithium batteries, check [IEC 62619](https://webstore.iec.ch/en/publication/64073) safety evidence where applicable. For stationary projects requiring a fire propagation assessment, match the [UL 9540A](https://www.ul.com/services/ul-9540a-test-method) report to the proposed enclosure and installation. Verify the [UN38.3 transport test summary](https://www.phmsa.dot.gov/training/hazmat/new-un-requirement-test-summaries) for the shipping configuration. A separate winter performance test establishes usable energy and recovery time.

MIDUI ENERGY works as an energy storage product supply chain service provider and joint smart manufacturing partner. [Share the site temperature record, load trace and charging window](/contact/) to identify which requirements fit a standard product and which need a custom thermal design.
