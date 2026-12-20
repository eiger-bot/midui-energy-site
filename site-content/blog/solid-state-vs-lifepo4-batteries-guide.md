---
title: "Comparing Solid-State and LiFePO4 Batteries for Industrial Projects"
seoTitle: "Solid-State vs. LiFePO4 for Industrial Batteries | MIDUI ENERGY"
slug: "solid-state-vs-lifepo4-batteries-guide"
date: "2026-08-25"
updatedDate: "2026-12-20"
category: "Battery Tech"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-11-solid-state-vs-lfp.jpg"
imageAlt: "Industrial drone pouch-cell module held in a compression fixture inside a stainless steel environmental chamber, with four-wire Kelvin resistance test clips on the cell tabs and thermocouple leads secured to the cell surface with Kapton tape."
excerpt: "Compare solid-state proposals and LiFePO4 designs using measured pack energy, voltage under load, cycle conditions, integration costs and safety evidence."
relatedProductSlugs:
  - "md-cl-liquid-ci"
  - "cell-100ah-md-lfp100"
  - "cell-314ah-md-lfp314"
  - "cell-35-5ah-md-uav35-5"
takeaways:
  - "Solid-state describes the electrolyte architecture. LiFePO4 identifies a cathode chemistry. Request both details for each proposed cell."
  - "The MD-UAV35.5 catalog describes a lithium pouch cell in the ≥320 Wh/kg class. Its electrolyte and exact chemistry remain unspecified."
  - "Compare installed mass, energy delivered under load and the useful life required by the project. Keep cell, module and cabinet results separate."
---

A supplier offers a lightweight solid-state battery for a survey aircraft. Another offers a lithium iron phosphate (LiFePO4 or LFP) pack with a long cycle rating. Which proposal deserves a prototype order? The first useful comparison is the energy each finished pack delivers within the aircraft's mass and voltage limits. A stationary storage buyer will usually ask a different question about energy delivered over years of service.

## Clarify what the technology labels describe

**Solid-state** describes a cell that uses a solid electrolyte to carry ions between electrodes. **LiFePO4** identifies the material in the positive electrode. A proposal needs to identify the electrolyte, positive electrode and negative electrode separately. The [US Department of Energy overview of battery technologies](https://www.energy.gov/cmei/ammto/breaking-it-down-next-generation-batteries) explains the role of these components.

Ask a supplier using the term “semi-solid” to describe the actual cell construction, the presence of liquid or gel and the conditions used for qualification. Request a production part number, drawing revision, sample availability and the test report for that revision. A prototype result can help select a design for evaluation. Production acceptance needs repeatable measurements from the configuration that will ship.

Shape is another independent variable. Pouch, cylindrical and prismatic describe packaging. A high energy density or a thin pouch alone cannot establish electrolyte composition. The [MD-UAV35.5](/products/cell-35-5ah-md-uav35-5/) is listed as a high-energy lithium pouch cell. Its public specification leaves the exact chemistry and electrolyte open, so it cannot serve as evidence of a solid-state product.

## Choose a reference for the job

| Project | Catalog reference or proposed option | First comparison to request |
| --- | --- | --- |
| Lightweight inspection aircraft | MD-UAV35.5, 35.5 Ah and 126.7 Wh per cell | Usable pack Wh/kg at the required temperature and final pulse load |
| High-current mobile equipment | [MD-LFP100](/products/cell-100ah-md-lfp100/), 3.2 V and 100 Ah | Continuous current, pulse duration, voltage sag and recovery time |
| Stationary energy storage | [MD-LFP314](/products/cell-314ah-md-lfp314/), 3.2 V and 314 Ah | Delivered energy over the contracted duty cycle and retention threshold |
| Proposed solid-state alternative | Exact model and production revision supplied by bidder | Same load trace, packaging boundary and acceptance thresholds as the reference |

The MD-LFP100 lists 3C continuous and 10C pulse discharge. At 100 Ah those rates correspond to 300 A and 1,000 A respectively. The pulse figure needs a permitted duration, repetition interval, temperature and starting charge. Verify the current limits of the complete pack and connectors before crediting a cell rating in a system comparison.

## Work out what the aircraft can carry

Start with a payload and battery mass limit, then include the enclosure, wiring, electronics, restraints and thermal hardware. Where a design needs controlled compression, ask for the mass of the structure that supplies it. Establish the lowest bus voltage accepted by the controller during the final maneuver and measure energy down to that limit.

For example, twelve MD-UAV35.5 cells at 126.7 Wh each total 1,520.4 Wh nominal. At the midpoint of the 400 ± 10 g cell mass range, the cells weigh 4.8 kg. Add an illustrative 1.2 kg for pack hardware and the complete assembly reaches 6.0 kg. Its nominal specific energy is about **253 Wh/kg** before any allowance for temperature, voltage cutoff or reserve.

The cell's ≥320 Wh/kg gravimetric class requires separate verification. Dividing nominal energy by 0.400 kg gives approximately 316.8 Wh/kg. Request the measured mass and discharged energy of the same sample with the test conditions recorded. Apply the same calculation to the competing design. For winter operation, compare [cold discharge and pulse voltage data](/insights/cold-weather-uav-pouch-cell-selection-guide/) for both assemblies.

For an aircraft with a fixed six-kilogram battery allowance, a heavier enclosure can erase a cell-level advantage. Have the flight team review the load trace, reserve and mounting constraints before assigning an endurance target. Confirm performance with a representative airframe under the applicable operating procedures.

## Compare lifetime delivery for stationary storage

The MD-LFP314 stores 3.2 V × 314 Ah = 1,004.8 Wh nominal per cell. Its catalog lists at least 8,000 cycles. For comparison, request the depth of discharge, power rate, temperature, rest periods and remaining capacity at the end of the test. Define when the project will need replacement or augmentation. A system may fall below the required backup duration well before a laboratory test ends.

Consider a hypothetical site that needs 150 kWh AC per event on 250 days each year for ten years. That schedule requires **375,000 kWh at the meter**. At an illustrative installed cost of $120,000, the initial capital contribution is $0.32 per delivered kWh if the system meets every event. Include charging energy, financing, service, downtime, replacements and residual value for a full cost comparison.

Check that each quote can actually deliver the schedule. The [MD-CL liquid-cooled cabinets](/products/md-cl-liquid-ci/) list AC ratings of 100 and 125 kW. Obtain the converter's AC limits, usable charge window and auxiliary consumption. Confirm how the design will maintain delivery as capacity declines. Ask for the same figures from any alternative supplier.

When comparing offers, include the downtime needed to replace a module. Ask whether a replacement can operate alongside older modules, which firmware revisions remain compatible and how long a matching part will be available. If the supplier requires replacement of an entire string, include that cost and the lost operating days. A small difference in initial cell price can be outweighed by one lengthy service interruption.

## Verify safety and production evidence

A change in electrolyte can change failure behavior. Request the hazard assessment for the assembled product, including electrical faults, mechanical damage, heating and any gas release. Identify the applicable standards with the project engineer and local authority.

- Review [IEC 62619](https://webstore.iec.ch/en/publication/64073) evidence for industrial lithium cells and batteries within its scope. Confirm which application-specific requirements also apply.
- For stationary BESS projects that call for [UL 9540A](https://www.ul.com/services/ul-9540a-test-method), check the test level, configuration and report for thermal runaway fire propagation. Confirm any separate installation approvals.
- For transport, match the [UN38.3 test summary](https://unece.org/transport/dangerous-goods/rev8-files) to the cell or battery type being shipped. Ask the shipper to review design changes and the intended route.

## Decide what earns a prototype order

Give both bidders the same acceptance sheet. Specify maximum installed mass, minimum delivered energy, peak current duration, minimum bus voltage, charging conditions, cycle endpoint and traceability requirements. Agree on sample quantities, test ownership and consequences of a revision change. Mark any missing result as an open qualification item.

MIDUI ENERGY is an energy storage product supply chain service provider and joint smart manufacturing partner. [Send the project requirements and proposed cell revisions](/contact/) for a review of available specifications, sample scope and the evidence needed before selecting a design.
