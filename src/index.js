#!/usr/bin/env node
// LDK Sports Court Engineering Calculator - Model Context Protocol (MCP) Server
// Communication Protocol: JSON-RPC 2.0 over standard I/O (stdio)

import readline from "readline";
import {
  calculateCourtMaterials,
  verifyStandardsCompliance,
  padelCourtEngineeringCheck,
  subfloorMoistureCheck
} from "./calculators.js";

const SERVER_INFO = {
  name: "ldk-sports-court-calculator",
  version: "0.1.0"
};

const TOOLS = [
  {
    name: "calculate_court_materials",
    description: "Calculate accurate bill of materials (gross timber square meters, LVL joists, resilient shock pads, fasteners, and moisture expansion clearance) for indoor/outdoor athletic facilities according to FIBA and DIN standards.",
    inputSchema: {
      type: "object",
      properties: {
        sport_type: {
          type: "string",
          enum: ["basketball", "padel", "badminton", "volleyball", "custom"],
          description: "Athletic court standard specification. Defaults to 'basketball'."
        },
        court_length_m: {
          type: "number",
          description: "Facility length in meters (leave empty to use governing international standard length)."
        },
        court_width_m: {
          type: "number",
          description: "Facility width in meters (leave empty to use governing international standard width)."
        },
        subfloor_system: {
          type: "string",
          enum: ["double_joist_hardwood", "single_joist_hardwood", "modular_polypropylene_interlocking"],
          description: "Understructure construction system. Defaults to 'double_joist_hardwood'."
        },
        layout_angle: {
          type: "string",
          enum: ["parallel", "diagonal"],
          description: "Plank orientation. 'parallel' (6% waste) or 'diagonal' (10.5% waste)."
        },
        species: {
          type: "string",
          enum: ["acer_saccharum", "quercus_robur", "fagus_sylvatica", "polypropylene"],
          description: "Timber or polymer surface material. Defaults to 'acer_saccharum' (Hard Maple)."
        },
        expected_mc_fluctuation_pct: {
          type: "number",
          description: "Annual seasonal moisture content delta (default 3.5%). Used for expansion gap calculations."
        }
      }
    }
  },
  {
    name: "verify_standards_compliance",
    description: "Verify athletic performance test results against DIN 18032-2 and EN 14904 (Force Reduction, Vertical Deformation, Ball Rebound, and Surface Friction).",
    inputSchema: {
      type: "object",
      properties: {
        force_reduction_pct: {
          type: "number",
          description: "Shock absorption / Force reduction percentage (e.g., 62.5)."
        },
        vertical_deformation_mm: {
          type: "number",
          description: "Standard vertical deformation in millimeters (e.g., 3.2)."
        },
        ball_rebound_pct: {
          type: "number",
          description: "Ball bounce height ratio compared to concrete baseline (e.g., 94.0)."
        },
        surface_friction_value: {
          type: "number",
          description: "Surface friction coefficient in Pendulum Test Value (e.g., 90)."
        },
        subfloor_moisture_rh_pct: {
          type: "number",
          description: "Concrete slab in-situ relative humidity percentage (e.g., 72.0)."
        }
      },
      required: ["force_reduction_pct", "vertical_deformation_mm", "ball_rebound_pct", "surface_friction_value", "subfloor_moisture_rh_pct"]
    }
  },
  {
    name: "padel_court_engineering_check",
    description: "Structural wind-load and tempered safety glass deflection verification for panoramic and classic padel tennis courts (conforming to UNE-EN 12150-1 and Eurocode 1).",
    inputSchema: {
      type: "object",
      properties: {
        design_wind_speed_ms: {
          type: "number",
          description: "Design 3-second gust wind speed in m/s (default 32.0 m/s = 115 km/h)."
        },
        glass_type: {
          type: "string",
          enum: ["12mm_tempered", "10mm_tempered", "10_1.52pvb_10_laminated"],
          description: "Glass enclosure engineering specification. Defaults to '12mm_tempered'."
        },
        pillar_profile: {
          type: "string",
          enum: ["100x50x3", "120x60x3", "140x80x4"],
          description: "Structural steel column dimensions in mm."
        },
        installation_environment: {
          type: "string",
          enum: ["indoor", "outdoor_sheltered", "outdoor_coastal_exposed"],
          description: "Topographic wind exposure condition."
        }
      }
    }
  },
  {
    name: "subfloor_moisture_and_leveling_check",
    description: "Gatekeeper validation for subfloor laser leveling (DIN 18202 Class 4) and ASTM F2170 relative humidity compliance before sports timber installation.",
    inputSchema: {
      type: "object",
      properties: {
        rh_probe_values: {
          type: "array",
          items: { type: "number" },
          description: "In-situ relative humidity probe measurements across the slab (e.g., [68, 72, 74])."
        },
        surface_deviation_2m_mm: {
          type: "number",
          description: "Maximum gap measured under a 2-meter straightedge in millimeters."
        },
        concrete_slab_age_days: {
          type: "integer",
          description: "Curing duration of the concrete foundation in days."
        }
      },
      required: ["rh_probe_values", "surface_deviation_2m_mm"]
    }
  }
];

// Handles JSON-RPC 2.0 messages from stdio
export function handleRpcMessage(message) {
  const { id, method, params } = message;

  switch (method) {
    case "initialize":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: {
            tools: {}
          },
          serverInfo: SERVER_INFO
        }
      };

    case "notifications/initialized":
      return null;

    case "tools/list":
      return {
        jsonrpc: "2.0",
        id,
        result: {
          tools: TOOLS
        }
      };

    case "tools/call": {
      const toolName = params?.name;
      const args = params?.arguments || {};
      let calculationResult;

      try {
        switch (toolName) {
          case "calculate_court_materials":
            calculationResult = calculateCourtMaterials(args);
            break;
          case "verify_standards_compliance":
            calculationResult = verifyStandardsCompliance(args);
            break;
          case "padel_court_engineering_check":
            calculationResult = padelCourtEngineeringCheck(args);
            break;
          case "subfloor_moisture_and_leveling_check":
            calculationResult = subfloorMoistureCheck(args);
            break;
          default:
            return {
              jsonrpc: "2.0",
              id,
              error: {
                code: -32601,
                message: `Tool not found: ${toolName}`
              }
            };
        }

        return {
          jsonrpc: "2.0",
          id,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify(calculationResult, null, 2)
              }
            ]
          }
        };
      } catch (err) {
        return {
          jsonrpc: "2.0",
          id,
          error: {
            code: -32000,
            message: `Execution error in ${toolName}: ${err.message}`
          }
        };
      }
    }

    default:
      return {
        jsonrpc: "2.0",
        id,
        error: {
          code: -32601,
          message: `Method not supported: ${method}`
        }
      };
  }
}

// Stdio Stream Listener
export function startServer() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
  });

  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const msg = JSON.parse(trimmed);
      const response = handleRpcMessage(msg);
      if (response) {
        process.stdout.write(JSON.stringify(response) + "\n");
      }
    } catch (e) {
      process.stdout.write(JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" }
      }) + "\n");
    }
  });
}
