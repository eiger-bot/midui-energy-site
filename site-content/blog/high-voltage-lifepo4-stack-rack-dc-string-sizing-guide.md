---
title: "High-Voltage LiFePO4 Stack and Rack DC String Sizing Guide"
seoTitle: "153V–512V HV LiFePO4 Stack & Rack Sizing Guide | MIDUI ENERGY"
slug: "high-voltage-lifepo4-stack-rack-dc-string-sizing-guide"
date: "2026-12-24"
updatedDate: "2027-01-02"
category: "HV & C&I BESS"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-15-hv-rack-pcs-sizing.jpg"
imageAlt: "Field engineer inspecting an 8-module high-voltage LiFePO4 rack battery and top BDU control box cabled to a commercial PCS cabinet"
excerpt: "Size a high-voltage LiFePO₄ stack or rack by checking the PCS DC voltage window, power at low charge, cable voltage drop, enclosure clearance and floor loading."
relatedProductSlugs:
  - "md-hs-hv-stack"
  - "md-hr-hv-rack"
takeaways:
  - "MD-HS towers use 3, 4, 6, 8 or 10 series modules for 153.6–512.0 V nominal and 15–50 kWh usable."
  - "MD-HR30, MD-HR40 and MD-HR50 operate at 240–350 V, 320–467 V and 400–584 V respectively."
  - "At 100 A and the bottom of their windows, the three MD-HR racks provide 24.00, 32.00 and 40.00 kW DC before losses."
  - "The 470 kg MD-HS50 has a 0.24 m² footprint, equivalent to about 19.2 kPa if the full base distributes the load evenly."
---

Size a high-voltage LiFePO4 string against the power conversion system (PCS) at both ends of the DC voltage window. At the low end, battery current limits can reduce dispatch power. At the high end, check the PCS operating range and absolute DC input rating.

## Compare MD-HS stacks and MD-HR racks

| Model | Series modules or packs | Nominal DC | Nominal / usable energy | DC window or nominal DC power | Cabinet or tower dimensions |
| --- | ---: | ---: | --- | --- | --- |
| [MD-HS15](/products/md-hs-hv-stack/) | 3 | 153.6 V | 15.36 / 15 kWh | 7.68 / 15.36 kW | 600 × 400 × 790 mm, 155 kg |
| MD-HS20 | 4 | 204.8 V | 20.48 / 20 kWh | 10.24 / 20.48 kW | 600 × 400 × 950 mm, 200 kg |
| MD-HS30 | 6 | 307.2 V | 30.72 / 30 kWh | 15.36 / 30.72 kW | 600 × 400 × 1,270 mm, 290 kg |
| MD-HS40 | 8 | 409.6 V | 40.96 / 40 kWh | 20.48 / 40.96 kW | 600 × 400 × 1,590 mm, 380 kg |
| MD-HS50 | 10 | 512.0 V | 51.20 / 50 kWh | 25.60 / 51.20 kW | 600 × 400 mm footprint, 470 kg |
| [MD-HR30](/products/md-hr-hv-rack/) | 6 | 307.2 V | 30.72 kWh nominal | 240–350 V | 760 × 700 × 1,550 mm |
| MD-HR40 | 8 | 409.6 V | 40.96 kWh nominal | 320–467 V | 760 × 700 × 1,870 mm |
| MD-HR50 | 10 | 512.0 V | 51.20 kWh nominal | 400–584 V | 760 × 700 × 2,190 mm |

MD-HS indoor towers are 100 Ah LFP with 50 A charge and 100 A discharge ratings. Power pairs in the table are charge and discharge at nominal DC voltage. The 1.5C peak rating applies for 10 seconds, subject to the applicable operating conditions. The catalog lists a single-stack configuration, so consult engineering on any multi-string proposal.

Each MD-HR uses 51.2 V, 100 Ah packs in series, each built as 16S1P and measuring 530 × 445 × 160 mm. The assembled 19-inch rack is IP54, lists CAN communications, noise below 40 dB and altitude below 3,000 m, and forms one string per rack. Recommended charge current is 50 A, with maximum charge and discharge both listed at 100 A.

## Check low-SOC power and the full PCS voltage envelope

### Calculate power at the lowest loaded DC voltage

For illustration, assume the BMS allows the full 100 A at the respective lower operating limits, with negligible DC distribution drop. Multiply terminal voltage by current to obtain battery-side DC power. Series packs increase string voltage while the 100 Ah capacity and string current stay at the single-pack values.

| Rack | DC power at nominal voltage and 100 A | DC power at lower limit and 100 A | Current for 30 kW DC at lower limit |
| --- | ---: | ---: | ---: |
| MD-HR30 | 30.72 kW at 307.2 V | 24.00 kW at 240 V | 125 A |
| MD-HR40 | 40.96 kW at 409.6 V | 32.00 kW at 320 V | 93.75 A |
| MD-HR50 | 51.20 kW at 512.0 V | 40.00 kW at 400 V | 75 A |

The assumed 30 kW DC target exceeds the MD-HR30 current ceiling at 240 V. If the requirement is 30 kW AC and the assumed PCS efficiency is 95%, the PCS needs 31.58 kW DC before auxiliaries. At 320 V that requires 98.7 A, leaving the MD-HR40 little margin for cable drop, auxiliaries or a cold battery.

Use the lower of the PCS current ceiling and the battery's allowed current at each state of charge and temperature. For example, an assumed total cable-loop drop of 4 V at 100 A removes 0.40 kW from PCS input and brings 240 V at the battery to 236 V at the PCS. Confirm whether the PCS can start and sustain load there. Request discharge power curves and set the dispatch limit using measured voltage under load.

### Verify the high side independently

The MD-HR50 reaches 584 V at the upper end of its published window. An illustrative PCS with a 550 V absolute input limit is unsuitable for that full window even though the rack's 512.0 V nominal rating appears to fit. Compare the PCS operating and absolute limits with maximum battery voltage, charger tolerance and design transients. For MD-HS, obtain the quoted tower's full operating window and BMS settings before applying the same checks. [IEC 62477-1 converter safety scope](https://webstore.iec.ch/en/publication/28936)

## Verify the tower footprint, service clearance and string controls

### Convert tower mass into a floor-loading estimate

With the illustrative assumption of uniform support, the MD-HS50 applies 470 kg × 9.81 m/s² over a 600 × 400 mm footprint. Its total weight is about 4.61 kN and the average pressure is about 19.2 kPa over 0.24 m². Obtain the actual foot or rail reactions, anchor loads and installation route for structural review, since bearing may be concentrated into smaller areas.

The catalog gives 1,590 mm for MD-HS40. For the ten-module MD-HS50, request a dimensioned drawing and check overhead space, cable exit, lift access and service clearance. For the rack, confirm CAN messages and alarm handling, the precharge sequence and protection coordination with the PCS. Use the [C&I peak-shaving guide](/insights/ci-bess-peak-shaving-sizing-roi-guide/) and [BESS calculator](/bess-calculator/) to size the energy shift, then compare equipment in the [high-voltage and C&I hub](/products/high-voltage-ci-ess/).

## Procurement and RFQ engineering checklist

- Send required AC power, duration, available state-of-charge range, reactive power and auxiliary loads.
- Provide PCS model, startup and operating DC windows, absolute maximum DC voltage, current ceiling, firmware and efficiency curve.
- Request battery voltage and current limits by temperature and state of charge, CAN definitions and the precharge and fault response sequence.
- Supply floor rating, base-contact geometry and service clearances. Request the MD-HS50 height drawing and engineering approval for any multi-string layout.
- Verify CE, IEC 62619 and UN38.3 catalog references with applicable reports and declarations for the exact order model and revision.

## Frequently Asked Questions

### Can MD-HR30 supply 30 kW DC at 240 V?

It would require 125 A. At the listed 100 A ceiling the battery-side value is 24.00 kW DC, assuming that current is available at the operating point.

### Can MD-HR50 use a PCS with a 550 V maximum?

The rack window extends to 584 V. Choose a PCS whose operating range and hardware limit accommodate that upper voltage with the required margin.

### Can a 1.5C tower peak be used to size sustained dispatch?

Use the 100 A discharge rating and request the operating envelope. The 1.5C tower rating is for a 10-second peak.

### Do two racks in parallel increase the DC voltage?

Approved parallel strings increase available current and energy at the same voltage. Multi-string BMS coordination, fault isolation and current sharing require a configuration review.

MIDUI ENERGY supplies energy storage equipment and coordinates integration as a supply chain service provider and joint smart manufacturing partner. Send the PCS limits, dispatch requirements and layout to [MIDUI ENERGY's engineering team](/contact/).
