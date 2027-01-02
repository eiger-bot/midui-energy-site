---
title: "C&I BESS Peak Shaving Guide for Battery Sizing and ROI Analysis"
seoTitle: "C&I BESS Peak Shaving, Battery Sizing and ROI | MIDUI ENERGY"
slug: "ci-bess-peak-shaving-sizing-roi-guide"
date: "2026-12-11"
updatedDate: "2027-01-01"
category: "C&I BESS"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-04-ci-peak-shaving.jpg"
imageAlt: "Outdoor commercial battery storage cabinets and PCS skid outside a solar-equipped manufacturing plant"
excerpt: "Size a C&I battery for peak shaving with interval data, two-hour discharge checks, demand-charge savings, and a practical outdoor installation checklist."
relatedProductSlugs:
  - "md-ca-air-ci"
  - "md-cl-liquid-ci"
  - "md-hs-hv-stack"
  - "cell-314ah-md-lfp314"
  - "supercapacitor-48v-165f"
  - "supercapacitor-89v-51f"
  - "supercapacitor-170v-12-5f"
takeaways:
  - "MD-CA and MD-CL cabinets span 105.47–261.25 kWh and 50–125 kW AC. Check energy, low-charge power and cooling loads separately."
  - "A flat 75 kW shave for 2 hours requires 150 kWh at the AC meter. An 80% usable window and 94% discharge efficiency imply about 199.5 kWh nominal when new."
  - "At an illustrative demand rate of $15/kW per month, a verified 75 kW billing-demand reduction over 12 months is worth $13,500 per year before other cash flows."
  - "A four-cabinet MD-CL125-261 example totals 1,045 kWh and 500 kW AC nameplate. Confirm dispatch limits with the EMS and grid protection design."
---

Size a C&I BESS for peak shaving from interval meter data and the utility's demand rules. The highest power above the target sets the required AC kilowatts. The area above it between recharge opportunities sets kilowatt-hours. Model the entire billing year, including losses, charging limits, and the battery's capacity at the end of the design period.

## Turn interval bills into power and energy requirements

Collect at least 12 months of interval data at the billing meter and match the timestamps to utility billing periods. Confirm the interval length, time zone, holidays, seasonal rates, and whether charges depend on peak kW, kVA, or coincident demand. Check minimum billed demand and any ratchet that carries an earlier peak into later bills after storage reduces measured import.

Pick a candidate import cap for each charge window and calculate the positive difference between net site import and that cap at every interval. The largest difference is the minimum AC discharge power for that scenario. Multiply each difference by the interval length in hours and add it until the next available recharge. Include behind-the-meter solar in the net load once and check meter data for gaps. [NREL battery dispatch documentation](https://sam.nrel.gov/images/web_page_files/sam-help-2024-12-12.pdf)

### Model the whole dispatch sequence

Verify that the EMS can recharge before the next peak at the approved maximum import or from available PV surplus. If charging sets a new billing peak, the demand-charge benefit can disappear. Reserve headroom for forecast error, check back-to-back events, and verify whether the utility allows grid charging or export.

Check short equipment starts separately because a seconds-long spike can matter to local equipment and protection even when the utility averages over a longer interval. Use the tariff interval to model the bill and higher-resolution data to check inverter overload, ramp limits, and reliability. For second-scale pulses, see the [hybrid BESS guide to supercapacitors and LiFePO4](/insights/supercapacitor-vs-lifepo4-hybrid-bess-guide/).

## Compare cabinet energy and AC output

| Cabinet | Nominal DC voltage | Nominal energy | Rated AC output | Enclosure |
| --- | --- | --- | --- | --- |
| [MD-CA50-105](/products/md-ca-air-ci/) | 512 V | 105.47 kWh | 50 kW | IP54 |
| MD-CA75-161 | 512 V | 160.77 kWh | 75 kW | IP54 |
| [MD-CL100-215](/products/md-cl-liquid-ci/) | 768 V | 215.04 kWh | 100 kW | IP54 |
| [MD-CL125-261](/products/md-cl125-261/) | 832 V | 261.25 kWh | 125 kW | IP54 |

Air-cooled MD-CA systems support up to four cabinets in a reviewed parallel layout. The limit for liquid-cooled MD-CL systems is five. Verify EMS coordination, grid protection, transformer capacity and export controls before combining cabinets.

For example, four MD-CL125-261 units give 1,045 kWh nominal energy and 500 kW combined AC nameplate power. At an assumed 80% discharge window, the bank has 836 kWh available before losses. Even an ideal converter would run short of the 1,000 kWh needed for two full hours at 500 kW.

For a smaller load, consider the [MD-HS tower](/products/md-hs-hv-stack/) with 15.36–51.20 kWh nominal per stack. Specify a compatible converter and obtain engineering approval for multiple stacks. The [MD-LFP314 utility cell](/products/cell-314ah-md-lfp314/) is specified at 3.2 V, 314 Ah, and 1,004.8 Wh. Its cell-level power and altitude ratings do not set cabinet or PCS limits. Specify the ratings at the delivered system boundary.

### Treat two hours as a dispatch target

Dividing 261.25 kWh by 125 kW gives 2.09 hours for the MD-CL125-261. This ratio uses the entire nominal battery energy. Net AC delivery depends on the usable state-of-charge window, DC voltage under load, PCS efficiency, and auxiliaries. For a two-hour acceptance test, specify the AC meter point, starting charge, ambient conditions, and minimum end voltage.

Suppose a 75 kW AC reduction must last two hours, requiring 150 kWh AC at the meter. At an assumed 80% usable battery window and 94% discharge-path efficiency, the beginning-of-life nominal requirement is about 199.5 kWh before auxiliary loads. To sustain the same delivery with 80% retained battery capacity, the estimate rises to approximately 249.3 kWh commissioned capacity. Apply those illustrative factors once and replace them with warranted project values.

At 832 V and 157 A, the MD-CL125-261 battery supplies about 130.62 kW DC. At 728 V the same current gives 114.30 kW DC, already below the 125 kW AC rating before PCS losses and liquid cooling. Assess a battery-only evening peak separately from daytime operation with up to 250 kW of PV input. Request the actual dispatch curve.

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

The MD-CL125-261 measures 1,200 × 1,400 × 2,200 mm and weighs up to 2,800 kg. Its 1.68 m² footprint excludes working clearance, lifting access, cable bends and adjacent switchgear. Verify slab loads, anchoring and drainage. Plan the route for a replacement cabinet before installing the first one.

IP54 describes ingress protection. Check flood elevation, corrosive exposure and equipment spacing. Plan for charging at 0–55°C and discharge at −25–55°C, subject to thermal controls. Request derating curves above 45°C and above 2,000 m altitude. The listed altitude limit is 4,000 m.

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

### Can one MD-CL125-261 deliver 125 kW AC for two hours?

Two hours at 125 kW requires 250 kWh AC. An 80% window provides only 209 kWh DC before losses. Check the minimum voltage and the power available without solar generation.

### How many cabinets can run in parallel?

Screen up to four MD-CA cabinets or five MD-CL cabinets. Have the engineering team confirm the proposed EMS, grid protection and approved topology for each site.

### Is IP54 sufficient for every outdoor C&I site?

IP54 is the published cabinet ingress rating. Check the site's exposure, drainage, service clearances, and environmental requirements before approving the layout.

### How should I quantify the benefit from lower billing demand?

Replay the actual tariff against interval data and validate savings at the utility meter. At $15/kW per month, a verified 75 kW reduction saves $1,125 in a month before other charges and costs.

Share the interval data, tariff, and single-line diagram with [MIDUI ENERGY's commercial storage engineering team](/contact/) to scope the AC sizing study.
