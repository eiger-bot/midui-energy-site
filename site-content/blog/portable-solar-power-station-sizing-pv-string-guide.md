---
title: "Portable Solar Power Station Sizing and PV String Guide"
seoTitle: "Portable Solar Power Sizing and PV String Guide | MIDUI ENERGY"
slug: "portable-solar-power-station-sizing-pv-string-guide"
date: "2026-12-16"
updatedDate: "2027-01-02"
category: "Portable Power"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-02-portable-pv-sizing.jpg"
imageAlt: "Foldable monocrystalline solar panel arrays wired into a portable power station at an off-grid field site"
excerpt: "Size portable solar power stations from 500 to 3,500 W AC using tool startup loads, battery runtime, cold-weather PV string voltage and MPPT current limits."
relatedProductSlugs:
  - "md-p-compact"
  - "md-p-wheeled"
takeaways:
  - "MD-P5000 delivers up to 3,500 W continuous AC and accepts up to 2,100 W of solar input through its MPPT controller."
  - "At an assumed 80% discharge window and 90% conversion efficiency, a 5,120 Wh class battery delivers about 3.69 kWh AC before standby losses."
  - "Check cold open-circuit voltage, hot operating voltage, current and array wattage independently."
  - "Confirm socket type, earthing and motor starting requirements for the 220 V, 50 Hz output."
---

For a field crew, the largest tool start determines whether a portable station can begin the job. The energy used across a shift determines whether it can finish. Size the battery for the hours without reliable sunlight, then check how much energy the panels can replace.

## Compare battery storage, AC output and solar input

| Model | Battery energy | Continuous AC output | MPPT input | Weight |
| --- | --- | --- | --- | --- |
| [MD-P600](/products/md-p-compact/) | 384 Wh | 500 W | 300 W, above 18 V, 10 A, XT60 | 6.98 kg |
| MD-P1200 | 1,152 Wh | 1,000 W | 500 W, 20–80 V, 15 A, XT90 | 8.0 kg |
| [MD-P3000](/products/md-p-wheeled/) | 3,072 Wh | 2,500 W | 1,750 W, 36–90 V, 40 A, XT90 | 26.2 kg |
| MD-P5000 | 5,120 Wh class | 3,500 W | 2,100 W, 36–90 V, 40 A, XT90 or dual MC4 | 45.0 kg |

The model number identifies the station. Use the continuous AC output column to select tools. Solar input can replenish the battery during a shift, but the inverter still limits AC output. Confirm simultaneous charging and discharge conditions for the ordered configuration.

For the MD-P5000, use the published 5,120 Wh energy class for screening. The separate 25.6 V and 202 Ah figures give a different arithmetic product. Request measured usable watt-hours at your load before making a runtime commitment.

## Convert field loads into runtime

List steady watts, hours of use and the largest coincident demand. For a load that cycles, estimate energy from measured power over a representative shift. For field tools and pumps, log startup current and duration separately and check the inverter's overload curve. Include power factor or apparent power where relevant. Motors, compressors and cutting tools with acceptable running watts can still trip the output on startup.

For an illustrative MD-P5000 run, allow 80% of 5.12 kWh and assume 90% conversion efficiency. This leaves 5.12 × 0.80 × 0.90 = 3.6864 kWh AC before standby losses. Divide that by the average load in kilowatts.

| Constant AC load | Illustrative runtime |
| --- | --- |
| 500 W | 7.37 h |
| 1,000 W | 3.69 h |
| 2,000 W | 1.84 h |
| 3,500 W | 1.05 h, about 63 min |

Use these figures for initial sizing. Temperature, capacity fade, minimum state of charge and efficiency at the actual load can change the result. At 3.5 kW the load is at the published battery-only AC ceiling, so allow for inrush and confirm outlet-specific limits. Size for the period when the unit must carry the load without sunlight. Use the [battery sizing calculator](/bess-calculator/) to compare longer outages or multi-shift energy requirements with a fixed battery installation.

## Check cold open-circuit voltage and the MPPT range

Series modules add voltage. Parallel strings add current. Verify the connected array's nameplate power, the most adverse open-circuit voltage (Voc), the operating voltage at maximum power (Vmp) and the input current as separate constraints. PV strings can remain energized in daylight even when the station is off. Have a qualified installer confirm isolation and the approved PV connection sequence.

### Calculate string Voc at the lowest expected cell temperature

For screening, use **string Voc(T) = N × module Voc at STC × [1 + β × (T − 25 °C)]**, where N is the number of series modules, T is cell temperature in °C and β is the signed Voc coefficient per °C. Convert -0.28%/°C to -0.0028/°C. Check the site's lowest expected cell temperature and account for the module manufacturer's tolerances and any required design margin. [SMA PV generator voltage planning reference](https://files.sma.de/downloads/DC-PL-en-11.pdf#page=23)

| Example array, −0.28%/°C coefficient | String Voc at 25°C | String Voc at −15°C |
| --- | --- | --- |
| Two modules, each 38 V Voc | 76 V | 84.51 V |
| Two modules, each 42 V Voc | 84 V | 93.41 V |

The second string rises above the 90 V upper MPPT boundary in the cold. Do not connect it without a verified design. The first calculation also needs a separate check against the station’s absolute maximum open-circuit voltage. Obtain that limit for the exact input before connecting an array. The MD-P600 specification gives a lower threshold only.

### Check hot Vmp, startup and parallel current

For the wheeled stations, check whether the string stays within 36–90 V while tracking. With a hypothetical hot Vmp of 28 V per panel, a single module falls below the lower boundary. Two in series give 56 V. Check startup and restart thresholds as well as cold Vmp.

Parallel branches add current. Two 10 A strings draw 20 A at their operating point. If each has 11.5 A short-circuit current, the array reaches 23 A before allowances. Verify permitted array short-circuit current, protection and the way the 40 A tracking limit applies across the connectors. Four 450 W modules total 1,800 W, exceeding the MD-P3000 input rating even when current and voltage fit.

## Plan AC recharge, sockets and deployment

Both wheeled units include a 29.2 V, 20 A charger. Its DC output at those values is 584 W. Allow time for charge taper and any simultaneous loads. For a short depot stop, measure how much energy the battery actually recovers.

Confirm the outlet type, individual socket limits and compatibility with 220 V, 50 Hz power. Ask a qualified installer to verify earthing and the approved connection method before supplying fixed circuits.

The MD-P5000 measures 680 × 280 × 420 mm and weighs 45 kg. Plan the ramp, vehicle restraints and ventilation space. Keep the wheels clear of cables and allow access to the connectors.

Treat CE and UN38.3 as catalog references. Ask for the applicable declaration, supporting test documentation and UN38.3 test summary matched to the ordered model and revision. Confirm the packaging, labels, transport documentation and carrier acceptance for the exact sea or air route. The [lithium BESS export documentation guide](/insights/lithium-bess-export-compliance-un38-3-msds-guide/) lists the paperwork to request. [EU guidance on CE documentation](https://europa.eu/youreurope/business/product-rules-compliance/general-product-compliance/ce-marking/index_en.htm)

## Choose the architecture for the load and site

| Architecture | Best fit | Power and expansion | Installation check |
| --- | --- | --- | --- |
| [MD-P wheeled stations](/products/md-p-wheeled/) | Temporary AC tools and mobile backup | 2,500 or 3,500 W AC | Check startup current, access and PV limits. |
| [51.2 V fixed ESS](/products/low-voltage-ess/) | Permanent backup circuits | Size the inverter and battery bank together | Confirm fault protection, anchoring and transfer behavior. |
| [12.8 V deep-cycle](/products/md-d12-deep-cycle/) or [25.6 V IP65 batteries](/products/md-d24-ip65/) | Vehicle DC auxiliaries | Match bus voltage to the equipment | Verify charging sources and branch protection. |

For dedicated AC backup circuits, the [51.2 V home battery sizing guide](/insights/51-2v-home-lifepo4-battery-sizing-guide/) covers inverter selection and reserve. If the primary loads run on a low-voltage DC bus, use the [12V and 24V LiFePO4 wiring guide](/insights/12v-24v-lifepo4-lead-acid-replacement-wiring-guide/) to check replacement capacity and bank topology.

## Procurement and RFQ engineering checklist

- Send the measured load list, duty cycles, simultaneous watts, motor start current and required runtime without solar.
- Identify the outlet version, destination, available AC charging circuit and whether the system must recharge while operating loads.
- Provide PV module Voc, Vmp, Isc, Imp, temperature coefficients, string layout and the site's temperature design inputs.
- Confirm access, handling method, ventilation, exposure and storage or operating temperatures at the site.
- Request the exact model documentation, overload curve, battery-only acceptance test, measured charge times and applicable CE and UN38.3 evidence for the shipment.

## Frequently Asked Questions

### How much continuous AC power can the MD-P5000 supply?

Plan for up to 3,500 W AC. Obtain a separate surge rating and permitted duration for motor loads.

### How long can it run a 1 kW load on battery?

The example gives about 3.69 hours. Temperature, reserve settings, standby losses and battery age change the result.

### Is a 90 V panel string suitable for a wheeled station?

Identify whether the figure describes open-circuit or operating voltage. Account for cold voltage rise, tolerances and the separate absolute input limit. A nominal value at the edge of the tracking range leaves little margin.

### How long does a full charge take?

Dividing 5,120 Wh by 584 W gives about 8.8 hours at a hypothetical constant charger output. Request a measured charging curve to account for taper, starting charge, temperature and losses.

### Can I use several AC outlets at once?

Check the individual outlet ratings and combined inverter limit. Include simultaneous motor starts, then test the actual duty cycle before deployment.

Share your load trace, PV module datasheet and destination with [MIDUI ENERGY's engineering team](/contact/) to review the station and string configuration.
