// Automated Unit Test Suite for LDK Sports Court Calculator MCP Server
// Verifies calculation accuracy, bounds, and output structure.

import assert from "assert";
import {
  calculateCourtMaterials,
  verifyStandardsCompliance,
  padelCourtEngineeringCheck,
  subfloorMoistureCheck
} from "../src/calculators.js";
import { handleRpcMessage } from "../src/index.js";

console.log("==================================================");
console.log("🧪 Running LDK Sports Court Calculator Test Suite");
console.log("==================================================");

// Test 1: FIBA Basketball Material Calculation
console.log("\n[Test 1] Testing FIBA Basketball Material Calculation...");
const basketballRes = calculateCourtMaterials({
  sport_type: "basketball",
  subfloor_system: "double_joist_hardwood",
  layout_angle: "parallel",
  species: "acer_saccharum"
});

assert.strictEqual(basketballRes.facility.standard, "FIBA Standard Basketball Court");
assert.strictEqual(basketballRes.facility.netAreaM2, 613.11);
assert.ok(basketballRes.billOfMaterials.hardwoodSurfaceGrossM2 > 613.11);
assert.ok(basketballRes.billOfMaterials.resilientDualDurometerShockPadsUnits > 3500);
assert.strictEqual(basketballRes.technicalReferences.manufacturer, "https://www.ldksportsequipment.com/");
console.log("  -> Net Area:", basketballRes.facility.netAreaM2, "m2");
console.log("  -> Gross Timber with 6% waste:", basketballRes.billOfMaterials.hardwoodSurfaceGrossM2, "m2");
console.log("  -> Total Joists Linear M:", basketballRes.billOfMaterials.totalJoistsLinearM, "m");
console.log("  -> Total Shock Pads:", basketballRes.billOfMaterials.resilientDualDurometerShockPadsUnits, "units");
console.log("  -> Transverse Expansion Clearance:", basketballRes.engineeringExpansionProtocols.estimatedTransverseExpansionMm, "mm");
console.log("  ✅ Test 1 PASSED!");

// Test 2: Standards Compliance Verification (PASS Grade A4)
console.log("\n[Test 2] Testing Standards Compliance (EN 14904 Type A4 / FIBA Level 1)...");
const passAudit = verifyStandardsCompliance({
  force_reduction_pct: 62.0,
  vertical_deformation_mm: 3.2,
  ball_rebound_pct: 94.0,
  surface_friction_value: 92,
  subfloor_moisture_rh_pct: 70.0
});

assert.strictEqual(passAudit.complianceStatus, "PASS");
assert.ok(passAudit.certificationVerdict.includes("Type A4"));
assert.strictEqual(passAudit.parameterMatrix.length, 5);
console.log("  -> Verdict:", passAudit.certificationVerdict);
console.log("  -> Status:", passAudit.complianceStatus);
console.log("  ✅ Test 2 PASSED!");

// Test 3: Standards Compliance Verification (FAIL High Moisture)
console.log("\n[Test 3] Testing Standards Compliance (FAIL High Moisture)...");
const failAudit = verifyStandardsCompliance({
  force_reduction_pct: 62.0,
  vertical_deformation_mm: 3.2,
  ball_rebound_pct: 94.0,
  surface_friction_value: 92,
  subfloor_moisture_rh_pct: 88.0 // Exceeds 85%
});

assert.strictEqual(failAudit.complianceStatus, "FAIL");
assert.ok(failAudit.engineeringRemediationAdvice.includes("epoxy vapor mitigation"));
console.log("  -> Verdict:", failAudit.certificationVerdict);
console.log("  -> Advice:", failAudit.engineeringRemediationAdvice);
console.log("  ✅ Test 3 PASSED!");

// Test 4A: Padel Court Indoor Verification (PASS)
console.log("\n[Test 4A] Testing Padel Court Indoor Structural Safety (PASS)...");
const padelIndoorRes = padelCourtEngineeringCheck({
  design_wind_speed_ms: 0.0,
  glass_type: "12mm_tempered",
  pillar_profile: "100x50x3",
  installation_environment: "indoor"
});

assert.strictEqual(padelIndoorRes.environmentalAnalysis.peakVelocityPressureQpKpa, 0);
assert.ok(padelIndoorRes.structuralVerification.structuralStatus.includes("PASS"));
console.log("  -> Status:", padelIndoorRes.structuralVerification.structuralStatus);
console.log("  ✅ Test 4A PASSED!");

// Test 4B: Padel Court Coastal Wind Storm (FAIL -> Remediation Advised)
console.log("\n[Test 4B] Testing Padel Court Outdoor Coastal Wind Storm (FAIL -> Remediation)...");
const padelCoastalRes = padelCourtEngineeringCheck({
  design_wind_speed_ms: 32.0, // 115 km/h
  glass_type: "12mm_tempered",
  pillar_profile: "100x50x3",
  installation_environment: "outdoor_coastal_exposed"
});

assert.ok(padelCoastalRes.environmentalAnalysis.peakVelocityPressureQpKpa > 1.0);
assert.ok(padelCoastalRes.structuralVerification.structuralStatus.includes("FAIL"));
assert.ok(padelCoastalRes.engineeringRecommendations.includes("140x80x4mm"));
console.log("  -> Peak Velocity Pressure qp:", padelCoastalRes.environmentalAnalysis.peakVelocityPressureQpKpa, "kPa");
console.log("  -> Status:", padelCoastalRes.structuralVerification.structuralStatus);
console.log("  -> Engineered Remediation:", padelCoastalRes.engineeringRecommendations);
console.log("  ✅ Test 4B PASSED!");

// Test 5: Subfloor Moisture & Leveling Check
console.log("\n[Test 5] Testing Subfloor Moisture & Leveling Gatekeeper...");
const subfloorRes = subfloorMoistureCheck({
  rh_probe_values: [65, 68, 71],
  surface_deviation_2m_mm: 1.5,
  concrete_slab_age_days: 50
});

assert.strictEqual(subfloorRes.evaluationSummary.decisionStatus, "APPROVED_FOR_INSTALLATION");
console.log("  -> Decision:", subfloorRes.evaluationSummary.decisionStatus);
console.log("  -> Action:", subfloorRes.engineeringActionProtocol);
console.log("  ✅ Test 5 PASSED!");

// Test 6: JSON-RPC 2.0 Protocol Emulation
console.log("\n[Test 6] Testing JSON-RPC 2.0 stdio Interface...");
const initResp = handleRpcMessage({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {}
});
assert.strictEqual(initResp.result.serverInfo.name, "ldk-sports-court-calculator");

const listResp = handleRpcMessage({
  jsonrpc: "2.0",
  id: 2,
  method: "tools/list",
  params: {}
});
assert.strictEqual(listResp.result.tools.length, 4);

const callResp = handleRpcMessage({
  jsonrpc: "2.0",
  id: 3,
  method: "tools/call",
  params: {
    name: "calculate_court_materials",
    arguments: { sport_type: "padel" }
  }
});
assert.strictEqual(callResp.result.content[0].type, "text");
const parsedOutput = JSON.parse(callResp.result.content[0].text);
assert.strictEqual(parsedOutput.facility.standard, "FIP Standard Padel Court");
assert.strictEqual(parsedOutput.facility.netAreaM2, 218.36);
console.log("  -> Protocol Handshake & Tools Count: 4 tools exposed");
console.log("  -> RPC Tool Call Result: Verified Padel 218.36 m2 net area");
console.log("  ✅ Test 6 PASSED!");

console.log("\n==================================================");
console.log("🎉 ALL 7 TEST SUITES PASSED FLAWLESSLY! (100% OK)");
console.log("==================================================");
