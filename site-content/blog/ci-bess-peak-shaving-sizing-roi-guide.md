---
title: "C&I BESS Peak Shaving Guide for Battery Sizing and ROI Analysis"
seoTitle: "C&I BESS Peak Shaving, Battery Sizing and ROI | MIDUI ENERGY"
slug: "ci-bess-peak-shaving-sizing-roi-guide"
date: "2026-12-11"
updatedDate: "2026-12-15"
category: "C&I BESS"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-04-ci-peak-shaving.jpg"
imageAlt: "Outdoor commercial battery storage cabinets and PCS skid outside a solar-equipped manufacturing plant"
excerpt: "Size a C&I battery for peak shaving with interval data, two-hour discharge checks, demand-charge savings, and a practical outdoor installation checklist."
takeaways:
  - "CIES cabinets list 128–241 kWh nominal and 64–122.88 kW nominal DC discharge. Up to 16 cabinets through the Level 3 Parallel Box yield about 3.85 MWh."
  - "A flat 75 kW shave for 2 hours requires 150 kWh at the AC meter. An 80% usable window and 94% discharge efficiency imply about 199.5 kWh nominal when new."
  - "At an illustrative demand rate of $15/kW per month, a verified 75 kW billing-demand reduction over 12 months is worth $13,500 per year before other cash flows."
  - "One IP54 CIES cabinet measures 1,260 × 1,160 × 2,325 mm and weighs 1,314–2,140 kg by variant. Include handling, clearances, and installation loads."
---

Size a C&I BESS for peak shaving from interval meter data and the utility's demand rules. The highest power above the target sets the required AC kilowatts. The area above it between recharge opportunities sets kilowatt-hours. Model the entire billing year, including losses, charging limits, and the battery's capacity at the end of the design period.

## Turn interval bills into power and energy requirements

Collect at least 12 months of interval data at the billing meter and match the timestamps to utility billing periods. Confirm the interval length, time zone, holidays, seasonal rates, and whether charges depend on peak kW, kVA, or coincident demand. Check minimum billed demand and any ratchet that carries an earlier peak into later bills after storage reduces measured import.

Pick a candidate import cap for each charge window and calculate the positive difference between net site import and that cap at every interval. The largest difference is the minimum AC discharge power for that scenario. Multiply each difference by the interval length in hours and add it until the next available recharge. Include behind-the-meter solar in the net load once and check meter data for gaps. [NREL battery dispatch documentation](https://sam.nrel.gov/images/web_page_files/sam-help-2024-12-12.pdf)

### Model the whole dispatch sequence

Verify that the EMS can recharge before the next peak at the approved maximum import or from available PV surplus. If charging sets a new billing peak, the demand-charge benefit can disappear. Reserve headroom for forecast error, check back-to-back events, and verify whether the utility allows grid charging or export.

Check short equipment starts separately because a seconds-long spike can matter to local equipment and protection even when the utility averages over a longer interval. Use the tariff interval to model the bill and higher-resolution data to check inverter overload, ramp limits, and reliability. For second-scale pulses, see the [hybrid BESS guide to supercapacitors and LiFePO4](/insights/supercapacitor-vs-lifepo4-hybrid-bess-guide/).

## Compare DC cabinet ratings with the actual PCS output

| Published option | Nominal DC voltage | Nominal energy | Nominal DC discharge | Enclosure |
| --- | --- | --- | --- | --- |
| CIES-128K | 409.6 V | 128 kWh | 64 kW | IP54 |
| CIES-192K | 614.4 V | 192 kWh | 98.30 kW | IP54 |
| CIES-241K | 768.0 V | 241 kWh | 122.88 kW | IP54 |
| AIR 5220-H12 | 614.4 V | 62.64 kWh | 49.15 kW | IP65 |

For the 128K, multiplying 409.6 V by 160 A gives 65.54 kW after rounding. Use the specified 64 kW nominal DC rating for initial sizing. The voltage-current calculation alone cannot establish a continuous rating. Confirm the power curve and duration on the quoted configuration.

The [CIES 128K–241K commercial BESS cabinet](/products/cies-128k-241k/) lists 120 A charge and 160 A discharge and supports up to 16 cabinets with a Level 3 Parallel Box. Sixteen nominal 241 kWh cabinets give 3,856 kWh by multiplication of the rounded catalog values, or approximately 3.85 MWh as described in the site catalog. Check the approved system topology and the aggregate PCS, bus, and transformer capacities for that configuration.

The [AIR 5220 H modular high-voltage range](/products/air-5220-h-series/) spans 10.44–62.64 kWh per stack, with a published parallel maximum of 1,002.24 kWh using the Level 3 Parallel Box. It provides another way to meet smaller increments of capacity. The [MD-LFP314 utility cell](/products/cell-314ah-md-lfp314/) is specified at 3.2 V, 314 Ah, and 1,004.8 Wh. Its cell-level power and altitude ratings do not set cabinet or PCS limits. Specify the ratings at the delivered system boundary.

### Treat two hours as a dispatch target

A nominal energy-to-power ratio of about two hours is a useful starting point. CIES-241K has 241 kWh nominal and 122.88 kW nominal DC discharge, giving a nominal ratio of about 1.96 hours. Net AC delivery depends on the usable state-of-charge window, DC voltage under load, PCS efficiency, and auxiliaries. For a two-hour acceptance test, specify the AC meter point, starting charge, ambient conditions, and minimum end voltage.

Suppose a 75 kW AC reduction must last two hours, requiring 150 kWh AC at the meter. At an assumed 80% usable battery window and 94% discharge-path efficiency, the beginning-of-life nominal requirement is about 199.5 kWh before auxiliary loads. To sustain the same delivery with 80% retained battery capacity, the estimate rises to approximately 249.3 kWh commissioned capacity. Apply those illustrative factors once and replace them with warranted project values.

Check power as a separate constraint. At the CIES-241K minimum listed operating voltage of 624 V, 160 A corresponds to about 99.8 kW DC before conversion. Obtain the continuous current, PCS power curve, and site derating across the permitted window. Add a reserve if backup or a second peak can compete for the same stored energy.

## Estimate annual savings and simple payback

Calculate demand savings each month from the modeled change in billed demand and the applicable rate. Model energy charges from net imports, charging price, delivered discharge, and losses. When charging from PV, account for any export revenue forgone. Include recurring maintenance, auxiliary consumption, insurance, and other project costs consistently. Revenue streams that need the same available kW or kWh must share a single dispatch model.

| Illustrative annual model | Input or result |
| --- | --- |
| Demand savings | 75 kW × $15/kW per month × 12 months = $13,500 |
| Discharged energy | 150 kWh AC × 240 events = 36,000 kWh |
| Charging cost at 88% AC round-trip efficiency | 36,000 ÷ 0.88 × $0.10/kWh ≈ $4,091 |
| Avoided energy charges | 36,000 × $0.20/kWh = $7,200 |
| Net cash savings after $2,500/year of recurring cost | About $14,109/year |
| Simple payback with $110,000 installed cost | About 7.8 years |

The example uses hypothetical rates and costs. Its demand savings assume the strategy delivers all twelve monthly reductions. Recalculate with fewer months at the target, lower future capacity, and a scheduled augmentation or replacement. Use the [C&I BESS sizing and payback calculator](/bess-calculator/) to screen capacity and gross tariff arbitrage. Calculate demand charges and recurring costs separately from the tool's estimate. For investment approval, compare discounted cash flows under multiple tariff and load scenarios, including actual interconnection and installation quotes.

### Check which assumption controls the result

Run the tariff model at several import caps with the same battery and charger limits. A lower cap can require longer events and more recharging between them, so compare annual savings against added capacity and the number of months that achieve the cap. Use that comparison to identify a peak reduction the proposed battery can repeat throughout the billing year.

In the illustrative case, hitting the full demand reduction in nine months instead of twelve cuts annual demand savings by $3,375. If the other example cash flows stay constant, net savings fall to about $10,734 and simple payback rises to about 10.2 years. Change the dispatch model as well when missed peaks also alter energy shifted. Review tariffs at contract renewal and check whether demand rates change at specific times of day.

## Lay out the cabinet and balance of system

A CIES cabinet is 1,260 mm wide, 1,160 mm deep, and 2,325 mm high, or about 1.46 m² of cabinet footprint. That area excludes clearances, cable bends, lifting access, service paths, and the PCS, transformer, switchgear, and parallel assembly. Verify slab loads with the actual anchoring and load distribution. Confirm delivery route, access for replacement, drainage, and environmental exposure.

IP54 describes the cabinet's ingress rating. Verify site requirements for flood elevation, dust, corrosive exposure, and local equipment separation. The catalog lists 0–55°C charging, -20–55°C discharging, and up to 2,000 m altitude. Ask for actual derating curves and the permitted conditions for the installed enclosure and PCS.

### Define site acceptance at the billing meter

Confirm how the EMS measures import and aligns dispatch against the tariff interval. Check time synchronization, signal polarity, and behavior if metering or communications drop out. Demonstrate the target discharge and controlled recharge at the agreed metering point and log any changes to site loads during testing. Compare recorded power and energy with the meter data used for billing.

Write down dispatch priorities when backup service is in scope, because a scheduled shave can consume energy that the outage reserve needs later. Specify the protected minimum state of charge, export limits, and which party can update them. Include a test for the maximum allowed charging import so an EMS correction cannot create the next billing peak.

## Procurement and RFQ engineering checklist

- Supply interval meter and PV data, utility bills, full tariff, anticipated load growth, and required peak targets.
- State the target AC kW, usable AC kWh and event duration, recharge windows, backup reserve, and end-of-life delivery requirement.
- Provide the single-line diagram, PCS window, protection study inputs, site elevation, ambient conditions, layout, and access constraints.
- Specify the external or integrated power conversion system (PCS). Confirm its AC rating, auxiliary demand and efficiency curve along with thermal management, fire protection, parallel hardware, warranties, and acceptance tests.
- Ask for an itemized installed price and a tariff replay showing monthly demand, dispatch, curtailment, and the assumed usable capacity.

## Frequently Asked Questions

### How much battery energy is required to shave 75 kW for two hours?

The meter must see 150 kWh of discharge over the event. At an 80% usable window and 94% discharge efficiency, that corresponds to about 199.5 kWh nominal at beginning of life before auxiliaries.

### Can one CIES-241K deliver 122.88 kW AC for two hours?

The catalog lists 122.88 kW nominal DC discharge and 241 kWh nominal energy. Two hours at 122.88 kW would require 245.76 kWh AC. Set the promised AC output from the actual voltage curve, operating window, and losses.

### How many CIES cabinets can run in parallel?

The catalog lists up to 16 cabinets with the Level 3 Parallel Box, reaching roughly 3.85 MWh with the largest variant. Confirm cabinet compatibility, aggregate current, PCS rating, and protection for the specific layout.

### Is IP54 sufficient for every outdoor C&I site?

IP54 is the published cabinet ingress rating. Check the site's exposure, drainage, service clearances, and environmental requirements before approving the layout.

### How should I quantify the benefit from lower billing demand?

Replay the actual tariff against interval data and validate savings at the utility meter. At $15/kW per month, a verified 75 kW reduction saves $1,125 in a month before other charges and costs.

Share the interval data, tariff, and single-line diagram with [MIDUI ENERGY's commercial storage engineering team](/contact/) to scope the AC sizing study.
