---
title: "800V Series String Sizing for 48V 165F Ultracapacitor Banks"
seoTitle: "48V 165F Ultracapacitor 800V String Sizing | MIDUI ENERGY"
slug: "48v-165f-supercapacitor-800v-series-string-sizing-guide"
date: "2026-12-24"
updatedDate: "2027-01-02"
category: "Supercapacitors"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-14-800v-supercapacitor-string.jpg"
imageAlt: "Engineer probing an open steel cabinet of 48V 165F ultracapacitor modules wired in an 800V DC series string beside a bidirectional converter and oscilloscope"
excerpt: "Size a 48 V 165 F ultracapacitor string against the 800 V ceiling, then calculate pulse sag, voltage sharing and DC-DC converter headroom under load."
relatedProductSlugs:
  - "supercapacitor-48v-165f"
  - "supercapacitor-3v-cells"
  - "supercapacitor-16v-500f"
  - "supercapacitor-89v-51f"
  - "supercapacitor-160v-5-8f"
  - "supercapacitor-170v-12-5f"
takeaways:
  - "Fifteen MD-SC48165 modules total 720 V nominal and 769.5 V at the sum of their individual surge ratings, below the 800 V series ceiling."
  - "Sixteen modules total 768 V nominal but reach 820.8 V at the summed surge ratings, exceeding the 800 V ceiling."
  - "Fifteen nominal 165 F modules give 11.0 F in series and up to 90 mΩ summed module ESR."
  - "An assumed 400 A, one-second discharge from 720 V produces 36.0 V ESR drop at the catalog ceiling and about 36.36 V of capacitive droop."
---

An 800 V series string of 48 V 165 F ultracapacitor modules must meet the voltage limit both across the bank and at each module. For a supercapacitor bank built from electric double-layer capacitors (EDLCs), check pulse sag, recharge and converter limits alongside the module count.

## Compare the MD-SC48165 module and two candidate strings

| Parameter | [MD-SC48165 module](/products/supercapacitor-48v-165f/) | 15 in series, calculated | 16 in series, calculated |
| --- | --- | --- | --- |
| Voltage at nominal rating | 48 V DC | 720 V DC | 768 V DC |
| Sum at module surge rating | 51.3 V DC | 769.5 V DC | 820.8 V DC |
| Rating against 800 V series ceiling | Up to 800 V DC system voltage | 30.5 V below ceiling at summed surge | 20.8 V above ceiling at summed surge |
| Capacitance | 165 F, 0% to +10% | 11.0 F at nominal capacitance | 10.31 F at nominal capacitance |
| DC ESR | ≤6 mΩ | ≤90 mΩ from modules | ≤96 mΩ from modules |

The MD-SC48165 uses a 1P18S arrangement of 2.7 V, 3,000 F cells. The module lists 100 A / 163 A continuous current figures and a 1,990 A one-second peak. Confirm the thermal conditions for each continuous figure. The catalog also lists maximum power density of 6,400 W/kg, NTC temperature sensing, overvoltage protection (OVP) and 500 mA passive balancing.

The IP65 enclosure measures 418 × 194 × 180 mm and weighs ≤15 kg. The listed operating range is −40°C to +65°C at altitude ≤4,000 m, with project-specific current and cooling checks still required. Fifteen modules therefore contribute up to 225 kg before the frame, conductors and converter.

## Set the voltage ceiling and account for unequal sharing

### Screen the module count at the surge bound

For this illustrative screen, allow each module to reach its listed 51.3 V surge rating simultaneously. Dividing 800 V by 51.3 V gives 15.59, so 15 modules pass this sum check and 16 exceed the system ceiling under that assumption. Establish a lower normal charge setpoint, accounting for converter overshoot, regeneration and the highest individual module voltage. Treat the surge rating as a limit case and confirm its applicable duration with the supplier.

### Check the low-capacitance module first

During an assumed charge from zero, with equal series charge and no leakage or balancing in the calculation, the voltage across each module is Q/C. At a hypothetical 720 V string voltage, one 165 F module in series with fourteen at 181.5 F would see about 52.45 V. The other modules would each see about 47.68 V. This illustrative split shows how a bank below 800 V can exceed an individual surge rating. Monitor individual voltages and verify how the charger, converter and protective devices respond to an overvoltage.

The listed 500 mA passive balancing is a module feature. Ask where the shunt acts and verify whether the string needs module-level supervision or equalization. For example, bleeding a 50 mV offset from an assumed 3,000 F cell at a constant 0.5 A takes 3,000 F × 0.05 V ÷ 0.5 A = 300 seconds. Real recovery depends on shunt thresholds, duty cycle and temperature, so use the measured balancing curve to set the recharge interval.

## Calculate pulse sag, converter margin and heating

### Separate ESR drop from capacitive droop

Assume 15 modules deliver a constant 400 A for one second from 720 V, at 165 F and 6 mΩ per module. For N matched modules, equivalent capacitance is 165/N F and the sum of module ESR is at most N × 6 mΩ at the stated catalog bound. Add actual interconnect and protection resistance for a complete installation estimate.

| Quantity | Illustrative calculation | Result |
| --- | --- | ---: |
| Instantaneous ESR drop | 400 A × 0.090 Ω | 36.0 V |
| Droop over one second | 400 A × 1 s ÷ 11.0 F | 36.36 V |
| Loaded terminal voltage at pulse end | 720 V − 36.0 V − 36.36 V | 647.64 V |
| Heat generated in summed module ESR | (400 A)² × 0.090 Ω × 1 s | 14.4 kJ |

If a bidirectional DC-DC converter requires at least an assumed 650 V at its capacitor port, this example misses the limit before cable drop. Check capacitor-port current over the full window, especially for a regulated load that draws more current as voltage falls. The same current passes through every module in a series string. The 1,990 A one-second figure sets a module pulse limit under its specified conditions, and voltage sag or temperature may impose a lower design current.

For wind pitch ride-through, verify actuator startup current and energy available at the lowest starting voltage after standby. For a production line dynamic voltage restorer (DVR), size to the sag duration and repetition rate. For crane regenerative braking, check high-side headroom when the bank is already charged, the converter's ability to absorb the peak and the alternate braking path if the bank is unavailable.

Verify per-module sensing isolation, DC disconnect ratings, stored-energy discharge and enclosure cooling for the installed string. The [U.S. DOE supercapacitor assessment](https://www.energy.gov/sites/default/files/2023-07/Technology%20Strategy%20Assessment%20-%20Supercapacitors.pdf) discusses applications that benefit from brief, high-power bursts. Use the [supercapacitor product hub](/products/supercapacitors/) and [hybrid BESS guide](/insights/supercapacitor-vs-lifepo4-hybrid-bess-guide/) to compare bank architectures. The [BESS calculator](/bess-calculator/) can screen sustained battery energy for a hybrid system. Size EDLC pulses with the converter window and load trace.

## Procurement and RFQ engineering checklist

- Send pulse current, duration, repetition rate, standby time and regenerative current, with normal and worst-case traces.
- Specify module count, maximum per-module voltage, string charge target, converter voltage window and bidirectional current ceilings.
- Request ESR and capacitance versus temperature and aging, the conditions behind both continuous current figures and the allowable pulse repetition.
- Define module voltage monitoring, charge cutoff, passive balancing behavior, isolation checks and the stored-energy discharge verification.
- Agree on acceptance tests for voltage spread, maximum temperature rise and surge response, and request applicable reports for the exact order model and revision.

## Frequently Asked Questions

### Can 16 modules be selected because 768 V is below 800 V?

At summed surge voltage they reach 820.8 V. For a design that permits those surge voltages, 16 exceeds the system ceiling.

### Does a series string carry more current than one module?

Every series module carries the same current. Set the string limit using the module, converter and interconnect constraints.

### Is 500 mA balancing enough to equalize a complete string?

Request the balancing schematic and recovery data. Module balancing addresses internal cell voltages, and the string still needs a defined strategy for unequal module voltage.

### What limits pulse energy before the capacitors are empty?

The converter's minimum loaded input voltage and current limit set the usable endpoint. Include ESR drop, cable losses and the load waveform in that calculation.

MIDUI ENERGY supplies energy storage components and coordinates string reviews as a supply chain service provider and joint smart manufacturing partner. Send the pulse trace and DC port limits to [MIDUI ENERGY's engineering team](/contact/).
