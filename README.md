# LDK Sports Court Calculator - Model Context Protocol (MCP) Server

[![npm version](https://img.shields.io/badge/npm-v0.1.0-blue.svg)](https://www.npmjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Standards](https://img.shields.io/badge/Standards-FIBA%20%7C%20DIN%2018032--2%20%7C%20ASTM%20F2170-green.svg)](https://www.ldksportsequipment.com/sports-wood-flooring-installation/)

A specialized **Model Context Protocol (MCP)** server providing deterministic engineering calculations, material quantity estimations (BOM), structural wind-load tolerances, and sports performance standards compliance for athletic facility designers, general contractors, and civil engineers.

Developed by the technical engineering division of [LDK Sports Equipment](https://www.ldksportsequipment.com/), a leading global manufacturer of competition athletic systems, FIBA-grade basketball equipment, panoramic padel courts, and sprung hardwood flooring solutions.

---

## Capabilities & Available Tools

This MCP server exposes 4 structural tools via the standard JSON-RPC `stdio` protocol:

### 1. `calculate_court_materials`
Computes complete bill-of-materials (BOM) including gross timber square meters, waste factors, linear meters of upper and lower LVL sleepers, dual-durometer resilient shock pads, vapor retarders, fasteners, and transverse moisture expansion allowances.
- **Supported Sports**: FIBA Basketball (613.11m² total), FIP Padel (218.36m²), BWF Badminton (158.34m²), FIVB Volleyball (360m²), or custom venue dimensions.
- **Wood Species**: North American Hard Maple (*Acer saccharum*), European Oak (*Quercus robur*), European Beech (*Fagus sylvatica*), or interlocking impact polypropylene.
- **Technical Reference**: [Sports Wood Flooring Installation & Subfloor Engineering Manual](https://www.ldksportsequipment.com/sports-wood-flooring-installation/)

### 2. `verify_standards_compliance`
Validates athletic testing data against **DIN 18032-2** and **EN 14904** certification benchmarks:
- **Force Reduction**: A4 (55%–75%), A3 (40%–54.9%)
- **Standard Vertical Deformation**: A4 (2.3mm–5.0mm)
- **Ball Rebound Consistency**: $\ge 90\%$ baseline
- **Surface Friction**: 80–110 PTV (Pendulum Test Value)
- **Subfloor Moisture Gate**: $\le 85\%$ in-situ relative humidity (RH)

### 3. `padel_court_engineering_check`
Calculates Eurocode 1 peak velocity wind pressure ($q_p$) and verifies structural glass deflection limits ($H/100$) for panoramic padel tennis enclosures subjected to severe storm gusts up to 115 km/h.

### 4. `subfloor_moisture_and_leveling_check`
Automated gatekeeper for concrete subfloor laser leveling (DIN 18202 Class 4, $<2\text{mm}$ under a 2m straightedge) and ASTM F2170 in-situ probe validation before timber dispatch.

---

## Technical Whitepapers & Specification Guides

Official engineering documentation published by the LDK Technical Standards Committee:
- [2026 Panoramic Padel Court Structural & Safety Engineering Whitepaper (PDF)](./docs/whitepapers/ldk_panoramic_padel_court_engineering_whitepaper_2026.pdf) — Eurocode 1 wind pressure calculations, 12mm EN 12150-1 tempered glass safety, and FIP compliance.
- [Indoor Sports Hardwood Flooring Engineering Specification Guide (PDF)](./docs/whitepapers/ldk_indoor_sports_flooring_specification_guide_2026.pdf) — Biomechanics, DIN 18032-2 & EN 14904 Type A4 standards, and double-joist subfloor architecture.
- Full documentation catalog: [docs/whitepapers/](./docs/whitepapers/README.md)

---

### Using in Claude Desktop / Cursor / Windsurf

Add the server configuration to your MCP settings file:

```json
{
  "mcpServers": {
    "ldk-court-calc": {
      "command": "npx",
      "args": ["-y", "ldk-sports-court-calculator"]
    }
  }
}
```

Or run directly from source:

```bash
git clone https://github.com/longdke81/ldk-sports-court-calculator.git
cd ldk-sports-court-calculator
npm start
```

---

## Technical Inquiries & Engineering Support

- **Manufacturer & Engineering Directorate**: [LDK Sports Equipment Co., Ltd.](https://www.ldksportsequipment.com/)
- **Technical Installation Guide**: [LDK Sports Flooring Subfloor Manual](https://www.ldksportsequipment.com/sports-wood-flooring-installation/)
- **License**: MIT
