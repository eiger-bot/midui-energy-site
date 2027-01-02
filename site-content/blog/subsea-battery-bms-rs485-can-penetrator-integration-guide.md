---
title: "Subsea Battery BMS Telemetry and Penetrator Integration Guide"
seoTitle: "Subsea Battery BMS & Penetrator Wiring Guide | MIDUI ENERGY"
slug: "subsea-battery-bms-rs485-can-penetrator-integration-guide"
date: "2026-12-24"
updatedDate: "2027-01-02"
category: "Marine & Subsea"
author: "MIDUI Engineering Team"
image: "/images/insights/insight-16-subsea-bms-penetrator.jpg"
imageAlt: "Marine electronics engineer tightening a bulkhead penetrator on a stepped 316L stainless-steel subsea battery canister wired to an open SEM telemetry chassis"
excerpt: "Plan RS485 and CAN wiring for subsea batteries. Compare wet canisters, dry-hull dual-rail packs and 533 mm drive and hotel packs with pressure penetrators."
relatedProductSlugs:
  - "subsea-md-sub1493"
  - "subsea-md-sub5740"
  - "subsea-md-sub324-345d"
  - "subsea-md-sub324-58"
  - "subsea-md-sub533-295s"
  - "subsea-md-sub533-346d"
  - "subsea-md-sub295"
  - "subsea-md-sub533-25c"
takeaways:
  - "MD-SUB1493 uses a 14.4 V, 1.35 kWh pack in a sealed pressure hull with RS485 telemetry."
  - "MD-SUB5740 combines two 1.16 kWh modules for 2.32 kWh nominal total. Confirm the approved 57.6 V power and RS485 supervision topology."
  - "MD-SUB295 lists 297.66 V, 55.37 kWh and CAN plus RS485. Assign insulation monitoring and precharge ownership at the vehicle interface."
  - "For an assumed 72 W SEM load at 90% conversion efficiency, the input draws about 5.56 A at 14.4 V and 0.27 A at 297.66 V before cable loss."
---

Define the DC power path, data interface and pressure boundary between the battery and subsea electronics module (SEM) before assigning penetrator pins. A vehicle also needs a defined response when battery telemetry goes stale, insulation degrades or the propulsion bus opens.

## Compare the battery interfaces and mounting envelopes

| Model | Nominal voltage and energy | Cell layout | Catalog BMS interface | Integration envelope |
| --- | --- | --- | --- | --- |
| [MD-SUB1493](/products/subsea-md-sub1493/) | 14.4 V · 1.35 kWh | 4S19P | RS485 Smart BMS | Wet Hull · Self-pressure-bearing SS canister, Ø128 × 523 mm, 18.0 kg |
| [MD-SUB5740](/products/subsea-md-sub5740/) | 57.6 V · 1.16 kWh × 2 (2.32 kWh) | 16S6P × 2 | RS485 Smart BMS | Compact UUV · Lightweight conformal twin, 180 × 123 × 415 mm, 10.7 kg |
| [MD-SUB324-345D](/products/subsea-md-sub324-345d/) | 345.6 V + 28.8 V · 6.9 + 0.4 kWh (7.30 kWh) | 96S4P + 8S3P | RS485 Smart BMS | 324mm Dual · Integrated drive + control section, 235 × 205 × 505 mm, 38.0 kg |
| [MD-SUB324-58](/products/subsea-md-sub324-58/) | 58.08 V · 5.57 kWh | 16S19P × 2 | CAN Smart BMS | 324mm Class · Twin cylindrical parallel pack, Ø235 × 623 mm, 49.0 kg |
| [MD-SUB533-295S](/products/subsea-md-sub533-295s/) | 295.2 V · 7.10 kWh | 82S5P | CAN + RS485 Smart BMS | 533mm Class · High-density circular disc section, Ø455 × 210 mm, 36.3 kg |
| [MD-SUB533-346D](/products/subsea-md-sub533-346d/) | 345.6 V + 18.0 V · 12.44 + 0.96 kWh (13.40 kWh) | 96S12P + 5S16P | RS485 + CAN Smart BMS | 533mm Dual · Semi-cylindrical D-hull + top box, Ø490 × 530 mm, 77.5 kg |
| [MD-SUB295](/products/subsea-md-sub295/) | 297.66 V · 55.37 kWh | 82S3P | CAN + RS485 Smart BMS | 533mm Drive · Heavy-duty keel propulsion pack, 1,480 × 417 × 320 mm, 305.9 kg |
| [MD-SUB533-25C](/products/subsea-md-sub533-25c/) | 25.41 V · 18.90 kWh | 7S12P | CAN Smart BMS | 533mm Hotel · Companion control & sensor pack, 520 × 370 × 331 mm, 98.6 kg |

MD-SUB1493 suits instrumentation loads such as a seabed observatory, lander or low-power SEM. MD-SUB5740 distributes energy and mass across two conformal modules. MD-SUB295 serves a higher-voltage propulsion application, with the vehicle integrator defining the actual pressure boundary around the frame.

For integrated dual rails, MD-SUB324-345D separates 345.6 V propulsion from 28.8 V avionics, and MD-SUB533-346D uses an isolated 18.0 V control box. In the 74.27 kWh split system, MD-SUB533-25C powers hotel loads from a dedicated 25.41 V bus paired with MD-SUB295 propulsion. Confirm pinout, grounding and fault response for each rail or pack.

## Design the telemetry path through the pressure boundary

### Map power returns, data isolation and connector states

Map DC supply, return, differential pairs, shield and any interlock on both sides of the penetrator. Assign the serial interface's isolated power supply and signal reference explicitly, and check where shields bond to the shell or hull. Specify connector pin current at the expected temperature and pressure, contact resistance, insulation between power and data circuits, and leakage to the shell.

A penetrator passes wiring across the pressure boundary. A wet-mate connector adds a separable underwater interface with its own ratings and permitted mate states. Specify whether the contacts must be de-energized and verify the approved mating sequence, unmated exposure limit and pressure record. Use dedicated twisted pairs for data and check signal integrity with propulsion and charging equipment switching.

### Set addressing, timeouts and the protocol owner

For RS485, agree on connector polarity, address, baud rate, frame definitions, byte order and scaling. For CAN, agree on bit rate, message identifiers, payload decoding and status timing. Terminate each physical segment to match its specified cable, with short stubs and an agreed bias and failsafe scheme where applicable. [Texas Instruments isolated RS485 design guidance](https://www.ti.com/document-viewer/lit/html/SSZT500/GUID-01F0FE11-3C17-49A5-9444-4BF74E5E0488)

For the MD-SUB5740 pair, verify whether a supervisory BMS reports for both modules or the SEM polls each module directly. Agree on unique addressing, per-module state and the action after one module goes offline. Confirm the approved power combiner, disconnects and current-sharing limits before drawing a common 57.6 V bus. Energy summed for the two modules establishes the nominal energy budget. The interconnection drawing establishes the electrical topology.

## Size isolated distribution and define degraded operation

### Estimate input current at the battery-side interface

Use an illustrative 72 W regulated SEM load and 90% isolated DC-DC efficiency, with negligible cable losses. The converter needs 80 W at its input. The table uses nominal pack voltage as an initial current estimate. Repeat at minimum loaded voltage and check startup demand, contact drop and converter temperature.

| Input case | Nominal voltage | Illustrative input current | Integration priority |
| --- | ---: | ---: | --- |
| MD-SUB1493 instrumentation bus | 14.4 V | 5.56 A | Check cable drop and pin heating |
| MD-SUB5740 conformal module bus | 57.6 V | 1.39 A | Verify module combiner and branch isolation |
| MD-SUB295 propulsion-side feed | 297.66 V | 0.27 A | Use a converter and isolation barrier rated for the actual HV window |

For example, an assumed 0.10 Ω round-trip path drops about 0.56 V at the nominal 5.56 A screen. A regulated converter tends to draw more current as its input falls, so verify margin to undervoltage shutdown at the end of the mission. Size mission reserve from the standby, active, ascent and recovery load traces.

### Allocate precharge, insulation monitoring and reserve power

For MD-SUB295, assign which controller commands the precharge and main contactors, which measures DC link voltage and which owns insulation monitoring device (IMD) alarms. An illustrative sequence checks insulation and interlocks, enables precharge, verifies the allowed voltage difference and then closes the main contactor. Set thresholds and timeouts with the pack and drive integrators, and test fault and contactor-feedback behavior before acceptance.

Put the acoustic beacon and emergency release controls on a separately protected reserve bus that remains available after the propulsion bus is isolated. Define the maximum age of the last valid BMS data and the timed response to a lost or invalid frame. Agree which faults permit reduced operation, which require propulsion shutdown and which trigger mission recovery. Verify those states with intentional loss of communications, one-module dropout where applicable and simulated isolation alarms.

Review enclosure selection in the [subsea pressure boundary guide](/insights/subsea-auv-rov-pressure-tolerant-battery-guide/) and pack layouts in the [marine and subsea hub](/products/marine-subsea/). Use the [BESS calculator](/bess-calculator/) for shore-side stationary storage. Size the vehicle against its mission profile, propulsion peaks and recovery reserve.

## Procurement and RFQ engineering checklist

- For the 12–520 V custom platform, specify loaded bus limits, duty and inrush traces, charge profile, reserve loads and recovery duration.
- State working pressure, proof pressure, dwell time, pressure cycles, temperature and whether pressures are gauge or absolute.
- Provide hull and connector drawings, penetrator pinout, wet-mate sequence and pressure test records for the exact feedthrough and connector assembly.
- Request the RS485 register map or CAN message definition, isolation and termination diagrams, module supervision and stale-data behavior.
- Agree on acceptance tests for precharge, IMD response, degraded power and telemetry at pressure. Request the applicable reports and declarations for the order configuration.

## Frequently Asked Questions

### Which MD-SUB models provide CAN telemetry?

MD-SUB324-58 and MD-SUB533-25C list CAN. MD-SUB533-295S, MD-SUB533-346D and MD-SUB295 list both CAN and RS485. MD-SUB1493, MD-SUB5740 and MD-SUB324-345D list RS485. For those three models, a CAN-only SEM needs an approved gateway or custom interface.

### Does RS485 determine the BMS register map?

RS485 specifies the electrical interface. Obtain the actual frame format, status definitions and command ownership for the quoted BMS revision.

### Is nominal battery voltage enough to select a penetrator?

Screen the penetrator against maximum working voltage, transient stress, pressure, contact current and insulation between circuits. Verify the complete installed assembly and separate the power and data interfaces as required.

### What proof pressure should I use for the battery and connectors?

Agree on proof pressure and dwell time for the specific assembly and mission. Request a record covering the quoted housing, penetrators, connectors and seals.

MIDUI ENERGY supplies subsea energy storage and coordinates interface reviews as a supply chain service provider and joint smart manufacturing partner. Send the interface drawing and mission load profile to [MIDUI ENERGY's engineering team](/contact/).
