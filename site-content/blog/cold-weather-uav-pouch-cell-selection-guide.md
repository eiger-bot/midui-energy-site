---
title: "Cold-Weather UAV Pouch Cell Selection for Industrial Drones"
seoTitle: "Cold-Weather UAV Pouch Cell Selection Guide | MIDUI ENERGY"
slug: "cold-weather-uav-pouch-cell-selection-guide"
date: "2026-12-11"
updatedDate: "2026-12-15"
category: "UAV & Extreme Cold"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-05-uav-pouch-cell.jpg"
imageAlt: "Lithium pouch cells mounted in a frosted sub-zero thermal chamber with Kelvin DCIR test clamps"
excerpt: "Select a cold-weather UAV pouch cell using loaded voltage, measured DC resistance, thermal limits, and flight profiles for low-temperature industrial missions."
takeaways:
  - "MD-UAV35.5 is a 35.5 Ah, 126.7 Wh pouch cell in the ≥320 Wh/kg gravimetric class. Request measured energy and mass for the finished pack."
  - "The cell lists at least 70% discharge capacity retention at -40°C. Verify the test current, cutoff, and loaded Wh before assigning a flight reserve."
  - "At a hypothetical 60 A pulse, 4 mΩ of measured DC resistance produces 0.24 V of sag per series group. Catalog ACR uses a different measurement."
  - "MD-LFP100 lists 3C continuous and 10C pulse discharge. The 48 V, 165 F MD-SC48165 lists a 1,990 A one-second peak and weighs up to 15 kg."
---

Choose a cold-weather UAV pouch cell that keeps the propulsion bus above its minimum voltage during a cold, low-charge landing or climb. Verify that margin with measured direct-current internal resistance (DCIR) and a representative flight profile. The MD-UAV35.5 catalog lists ≥70% discharge capacity retention at −40°C. Ask for the reference temperature, soak time, current, cutoff voltage, and test report before applying that figure to a mission.

## Shortlist by mission, mass, and measured limits

Start with the [MD-UAV35.5 35.5 Ah industrial UAV pouch cell](/products/cell-35-5ah-md-uav35-5/) when battery mass limits survey time or payload capacity. For a ground support system or heavy mobile equipment, the [MD-LFP100 100 Ah high-rate prismatic cell](/products/cell-100ah-md-lfp100/) offers a different current and packaging profile. The [MD-SC48165 48 V supercapacitor module](/products/supercapacitor-48v-165f/) is a candidate for second-scale buffering on ground equipment. Its installed mass and falling terminal voltage make it a separate integration decision.

| Published parameter | MD-UAV35.5 | MD-LFP100 | MD-SC48165 |
| --- | --- | --- | --- |
| Format | Lithium pouch cell | Prismatic LiFePO4 cell | EDLC supercapacitor module |
| Nominal voltage and storage | 3.57 V, 35.5 Ah, 126.7 Wh | 3.2 V, 100 Ah, 320 Wh | 48 V DC, 165 F |
| Cell or module mass | 400 ± 10 g | 1,940 ± 100 g | Up to 15 kg |
| Published resistance metric | ACR ≤1 mΩ at 1 kHz | ACR ≤0.3 mΩ | DC ESR ≤6 mΩ for the module |
| Published current capability | 2C charge, 3C discharge | 2C charge, 3C continuous discharge, 10C pulse | 1,990 A one-second peak |
| Cold specification | ≥70% discharge capacity retention at -40°C | -30°C to +60°C discharge | -40°C to +65°C operation, altitude ≤4,000 m |
| Catalog cycle count | 1,000 | 4,000 | 1,000,000 |

The catalog entries describe three different storage devices and test metrics. Treat each published rate as a starting point for a supplier data request, then compare usable energy at the same duty cycle. Request the temperature, cutoff voltage, pulse duration, and cycle test endpoint behind each relevant figure. For the supercapacitor, specify the converter's usable voltage window and recovery time between pulses.

### Turn a battery mass target into a pack energy budget

Use recorded bus power from a comparable airframe to build a mission profile. Integrate power over time for takeoff, climb, survey, return, and landing, with separate entries for payload electronics and heaters. Include a diversion or go-around reserve based on your operator's acceptance criteria. Log wind and payload during each test so you can reproduce the load case.

MD-UAV35.5 lists 126.7 Wh nominal at 3.57 V and 35.5 Ah with a cell mass of 400 ± 10 g. At the midpoint, 126.7 Wh ÷ 0.400 kg gives about 316.8 Wh/kg. The ≥320 Wh/kg gravimetric class needs a measured energy and mass pair from the same cell under stated conditions. The nominal values alone cannot guarantee that minimum across the mass tolerance.

Cell energy density excludes the enclosure, busbars, BMS, harness, insulation, and mechanical support. For example, twelve cells at the catalog's 126.7 Wh and nominal 400 g each give 1,520.4 Wh and 4.8 kg before pack hardware. Adding an illustrative 1.2 kg of hardware gives about 253 Wh/kg based on catalog nominal energy. Use measured cold pack energy and actual finished mass for the flight calculation.

Capacity retention in ampere-hours and energy retention in watt-hours differ because terminal voltage changes under load. The catalog's -40°C percentage describes discharge capacity retention. Ask for watt-hours integrated down to your minimum loaded voltage using your pulse profile. Record how much energy remains usable after the final high-current segment.

## Measure cold voltage sag before committing to series count

### Use a repeatable DCIR pulse

Estimate apparent DCIR as the change in terminal voltage divided by the change in current. Specify the elapsed time after the current step so suppliers report comparable measurements. Short observations emphasize fast voltage drop, while longer pulse readings include more polarization. Record cell temperature, state of charge, prior load, and rest time with the result.

For an illustrative 60 A current step and 4 mΩ of measured series-group DCIR, the resulting drop is 0.24 V per group. Twelve identical groups would drop 2.88 V before external conductor or switching losses. This calculation uses assumed resistance and current. Measure the production-intent assembly and repeat near the return reserve, where the weakest group may set the limit.

Start with a four-wire measurement at the cell or module and repeat at the propulsion bus to isolate harness, connector, busbar, fuse, and contactor drops. The MD-UAV35.5 specification gives ACR ≤1 mΩ at 1 kHz AC impedance. Pulse DCIR curves are available upon engineering request. Ask for curves at the relevant temperature and state of charge, then measure cold sag during the intended propulsion pulses.

### Check both ends of the operating window

Compare the highest permitted pack charging voltage with the controller and accessory input limits. At the other end, test that loaded voltage stays above the propulsion controller's minimum and the pack protection thresholds. Account for cell imbalance, sensing tolerance, and the added voltage drop during the final maneuver. Give the flight controller enough warning to start a controlled recovery before a hard pack cutoff.

A constant-power propulsion demand draws more current as voltage falls, which can deepen sag. Repeat step tests at low charge and with aged or representative high-resistance cells. Capture minimum group voltage and bus voltage on the same time base. A pack-average log can hide a single group approaching its low-voltage cutoff.

## Qualify thermal management at the actual operating altitude

High elevation affects aircraft power demand and thermal conditions. Use aircraft test data to determine current at the target density altitude, including payload, headwind, and climb requirements. Lower air density changes convective heat transfer, and a high-current sequence can warm the cell interior while exposed surfaces stay cold. Verify the temperature spread across the pack with the intended airflow and enclosure.

Compare a cold-soaked start with a preheated start. If a heater draws from the flight pack, include its energy and current in the mission budget. Place sensors where the design can identify cold cells before charging and hot cells after repeated sorties. Chamber tests should record actual cell temperatures and include ground turnaround, when airflow and enclosure temperatures can change quickly.

Use the supplier's permitted temperature and current map for charging. The listed 2C charging capability and -40°C discharge retention describe separate operating conditions. Cold charging can promote lithium plating in lithium-ion cells, depending on cell design and conditions. Set ground charger and pack interlocks around the approved charge window. [NASA low-temperature battery review](https://ntrs.nasa.gov/api/citations/20250008583/downloads/20250008583.pdf)

Review pouch mounting with the mechanical team. Confirm the supplier's compression guidance, swelling allowance, and tab load limits before freezing the frame geometry. Test production-intent support and insulation under the vibration and moisture conditions of the civilian inspection mission. For enclosure and warm-up considerations across battery formats, see the [low-temperature lithium battery winter guide](/insights/low-temperature-lithium-battery-winter-guide/).

## Validate rate capability and service life together

The published 3C discharge figure corresponds to 106.5 A at 35.5 Ah. Ask how long the cell can hold each relevant current at your operating temperatures and state of charge. Run a sequence of representative missions with the actual recharge schedule. Include turnaround temperature, storage state of charge, and rest time between sorties in the validation plan.

Define end of useful life by two criteria, measured mission energy and minimum loaded voltage. A pack can still meet a capacity threshold while higher resistance makes the final landing pulse unacceptable. Record cell-group voltage spread and DCIR growth, then set retirement thresholds from the aircraft's reserve requirements. Check that a substitute cell lot can meet the same acceptance test.

### Convert the bench result into a release criterion

Characterize the sample pack with the same firmware, fuses, and harness that will ship. Record voltage, current, and temperature before takeoff, during the largest step, and during the final reserve maneuver. Keep raw traces with the recorded sample identifiers. Repeated tests should distinguish measurement uncertainty from genuine differences between production lots.

Specify which criteria the production line can verify without a full chamber cycle on every pack. For example, use an approved room-temperature impedance and cell matching screen, then audit cold behavior on sample packs by lot. Establish how a failed audit triggers containment and review. Keep the acceptance temperature tied to the cells, since two enclosures at the same chamber temperature can reach thermal equilibrium at different rates.

Record the minimum permissible pack voltage together with the duration of any allowable transient. Compare repeated pulses after different recovery intervals to see whether voltage recovers sufficiently between maneuvers. Agree with the airframe team on the required response if the measured margin falls below the release threshold.

## Procurement and RFQ engineering checklist

- Send the aircraft bus voltage window, controller undervoltage behavior, and a time-stamped power trace covering climb, cruise, return, and landing.
- State payload, target elevation, minimum cell temperature at launch, cold-soak duration, and expected turnaround conditions.
- Provide available pack mass and dimensions, mounting details, required telemetry, connector limits, and any heater power budget.
- Request loaded voltage and energy curves, DCIR across temperature and charge state, pulse duration limits, and the permitted charging map.
- Define cell matching, lot traceability, sample count, acceptance margins, and cycle or storage conditions. Request the exact cell transport documents for the proposed shipment.

## Frequently Asked Questions

### Can a -40°C UAV cell deliver its rated 3C discharge in flight?

MD-UAV35.5 lists 3C discharge and at least 70% capacity retention at -40°C as separate catalog entries. Request the cold test conditions and measure loaded voltage at the required current and state of charge before using both figures in a flight envelope.

### Is 320 Wh/kg a completed UAV battery specification?

The ≥320 Wh/kg figure describes a cell-level class. Confirm it with matched mass and energy measurements. Calculate installed energy density from the finished mass, including pack hardware, and the watt-hours available to the aircraft at its cutoff.

### What does 4 mΩ of measured DCIR mean for a 60 A pulse?

In the simplified pulse example, the current step causes 0.24 V of sag per series group. Compare a production-intent pack's measured terminal voltage with the controller's minimum during cold, low-charge operation.

### Can the 48 V supercapacitor replace an endurance battery?

The MD-SC48165 is rated at 165 F and its specified peak of 1,990 A lasts one second. Use its operating voltage window to calculate available pulse energy and size a separate source for sustained loads.

### When does a high-rate prismatic cell fit better?

The 100 Ah MD-LFP100 lists 3C continuous discharge and a discharge range down to -30°C. It is a candidate for ground support or heavier equipment with room for the prismatic assembly. Verify pulse timing, temperature limits, and mounting before comparing pack options.

Send your mission trace and voltage limits to [MIDUI ENERGY's cell applications team](/contact/) to request sample data and define the cold-pack qualification plan.
