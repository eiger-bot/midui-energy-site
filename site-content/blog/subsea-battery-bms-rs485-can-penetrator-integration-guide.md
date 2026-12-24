---
title: "Subsea Battery BMS Telemetry and Penetrator Integration Guide"
seoTitle: "Subsea Battery BMS & Penetrator Wiring Guide | MIDUI ENERGY"
slug: "subsea-battery-bms-rs485-can-penetrator-integration-guide"
date: "2026-12-24"
updatedDate: "2026-12-24"
category: "Marine & Subsea"
author: "MIDUI Engineering Team"
image: "/images/products/subsea-md-sub1493.png"
imageAlt: "MIDUI ENERGY MD-SUB1493 cylindrical stainless-steel subsea battery pressure housing"
excerpt: "Integrate 14.4 V, 57.6 V or 297.66 V subsea batteries with an electronics module, isolated RS485 or CAN, pressure penetrators and reserve power."
relatedProductSlugs:
  - "subsea-md-sub1493"
  - "subsea-md-sub5740"
  - "subsea-md-sub295"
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
| [MD-SUB1493](/products/subsea-md-sub1493/) | 14.4 V · 1.35 kWh | 4S19P | RS485 Smart BMS | Sealed stainless-steel pressure hull, Ø128 × 523 mm, 18 kg |
| [MD-SUB5740](/products/subsea-md-sub5740/) | 57.6 V · 1.16 kWh × 2, 2.32 kWh total | 16S6P × 2 | RS485 Smart BMS | Conformal pair, Ø180 × 123 × 415 mm, 10.7 kg total, ~217 Wh/kg |
| [MD-SUB295](/products/subsea-md-sub295/) | 297.66 V · 55.37 kWh | 82S3P | CAN + RS485 Smart BMS | Rigid frame for a 533 mm host hull, 1,480 × 417 × 320 mm, 305.9 kg, ~181 Wh/kg |

MD-SUB1493 suits instrumentation loads such as a seabed observatory, lander or low-power SEM. MD-SUB5740 distributes energy and mass across two conformal modules. MD-SUB295 serves a higher-voltage propulsion application, with the vehicle integrator defining the actual pressure boundary around the frame.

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

### Do all three models provide CAN telemetry?

MD-SUB295 lists CAN and RS485. MD-SUB1493 and MD-SUB5740 list RS485, so an SEM with a CAN-only interface needs an approved gateway or custom interface.

### Does RS485 determine the BMS register map?

RS485 specifies the electrical interface. Obtain the actual frame format, status definitions and command ownership for the quoted BMS revision.

### Is nominal battery voltage enough to select a penetrator?

Screen the penetrator against maximum working voltage, transient stress, pressure, contact current and insulation between circuits. Verify the complete installed assembly and separate the power and data interfaces as required.

### What proof pressure should I use for the battery and connectors?

Agree on proof pressure and dwell time for the specific assembly and mission. Request a record covering the quoted housing, penetrators, connectors and seals.

MIDUI ENERGY supplies subsea energy storage and coordinates interface reviews as a supply chain service provider and joint smart manufacturing partner. Send the interface drawing and mission load profile to [MIDUI ENERGY's engineering team](/contact/).
