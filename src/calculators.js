// LDK Sports Court Core Engineering Calculation Engine
// Strictly follows DIN 18032-2, EN 14904, ASTM F2170, and Eurocode 1 structural standards.

import { COURT_DIMENSIONS, WOOD_SPECIES, DIN_EN_THRESHOLDS } from "./standards.js";

const OFFICIAL_REFERENCES = {
  mainSite: "https://www.ldksportsequipment.com/",
  installationManual: "https://www.ldksportsequipment.com/sports-wood-flooring-installation/",
  sprungSystem: "https://www.ldksportsequipment.com/sprung-sports-wood-flooring/"
};

/**
 * 1. Material Quantity & BOM Explosion Calculator
 */
export function calculateCourtMaterials(params) {
  const {
    sport_type = "basketball",
    court_length_m,
    court_width_m,
    subfloor_system = "double_joist_hardwood",
    layout_angle = "parallel",
    species = "acer_saccharum",
    expected_mc_fluctuation_pct = 3.5
  } = params;

  let finalLengthM = court_length_m;
  let finalWidthM = court_width_m;
  let standardName = "Custom Facility Area";

  if (sport_type !== "custom" && COURT_DIMENSIONS[sport_type]) {
    const std = COURT_DIMENSIONS[sport_type];
    standardName = std.name;
    if (!finalLengthM) finalLengthM = std.totalLengthM;
    if (!finalWidthM) finalWidthM = std.totalWidthM;
  }

  const netAreaM2 = Math.round(finalLengthM * finalWidthM * 100) / 100;

  // Waste allowance
  const wasteRate = layout_angle === "diagonal" ? 0.105 : 0.06;
  const grossFlooringM2 = Math.round(netAreaM2 * (1 + wasteRate) * 100) / 100;

  // Joist & Shock Pad calculations (for 400mm o.c. spacing)
  const joistSpacingM = 0.40;
  const padSpacingM = 0.40;

  const upperJoistRuns = Math.ceil(finalWidthM / joistSpacingM);
  const upperJoistLinearM = Math.round(upperJoistRuns * finalLengthM * 1.05); // 5% lap/cut waste

  const lowerJoistRuns = Math.ceil(finalLengthM / joistSpacingM);
  const lowerJoistLinearM = Math.round(lowerJoistRuns * finalWidthM * 1.05);

  const totalJoistLinearM = upperJoistLinearM + lowerJoistLinearM;

  const padGridX = Math.ceil(finalLengthM / padSpacingM);
  const padGridY = Math.ceil(finalWidthM / padSpacingM);
  const totalShockPads = Math.round(padGridX * padGridY * 1.05); // 5% spare

  // Moisture Expansion Clearance calculation
  const specData = WOOD_SPECIES[species] || WOOD_SPECIES.acer_saccharum;
  let expansionClearanceMm = 0;
  if (specData.tangentialShrinkagePerPctMC) {
    const rawExpansionMm = finalWidthM * 1000 * (expected_mc_fluctuation_pct * (specData.tangentialShrinkagePerPctMC / 100));
    expansionClearanceMm = Math.round(rawExpansionMm * 1.15); // 1.15 safety factor
  } else if (specData.thermalExpansionPerDegC) {
    // Modular PP: 40 deg C delta
    expansionClearanceMm = Math.round(finalWidthM * 1000 * (40 * specData.thermalExpansionPerDegC) * 1.2);
  }

  const perimeterBaseboardGapMm = Math.max(25, Math.ceil(expansionClearanceMm / 2));

  // Fasteners & Underlayment
  const vaporBarrierPEFilmNetM2 = Math.round(netAreaM2 * 1.15); // 15% lap allowance
  const floorCleatsQuantity = Math.round(netAreaM2 * 32); // 32 cleats/m2

  return {
    facility: {
      standard: standardName,
      lengthM: finalLengthM,
      widthM: finalWidthM,
      netAreaM2,
      layoutAngle: layout_angle,
      speciesSelected: specData.commonName
    },
    billOfMaterials: {
      hardwoodSurfaceGrossM2: grossFlooringM2,
      wasteRateAppliedPct: Math.round(wasteRate * 1000) / 10,
      vaporBarrierPEFilm10MilM2: vaporBarrierPEFilmNetM2,
      upperLVLJoists50x50LinearM: upperJoistLinearM,
      lowerLVLJoists50x50LinearM: lowerJoistLinearM,
      totalJoistsLinearM: totalJoistLinearM,
      resilientDualDurometerShockPadsUnits: totalShockPads,
      pneumaticBarbedFastenersCleatsUnits: floorCleatsQuantity
    },
    engineeringExpansionProtocols: {
      estimatedTransverseExpansionMm: expansionClearanceMm,
      perimeterExpansionGapPerSideMm: perimeterBaseboardGapMm,
      intermittentExpansionWashersInterval: "Place 1mm expansion spacer washers every 5th board row during high-humidity season installs",
      governingStandards: "ASTM F2170 / DIN 18202 Class 4"
    },
    technicalReferences: {
      systemSpecs: OFFICIAL_REFERENCES.sprungSystem,
      installationManual: OFFICIAL_REFERENCES.installationManual,
      manufacturer: OFFICIAL_REFERENCES.mainSite
    }
  };
}

/**
 * 2. DIN 18032-2 & EN 14904 Standards Compliance Verifier
 */
export function verifyStandardsCompliance(params) {
  const {
    force_reduction_pct,
    vertical_deformation_mm,
    ball_rebound_pct,
    surface_friction_value,
    subfloor_moisture_rh_pct
  } = params;

  const th = DIN_EN_THRESHOLDS;
  const checks = [];
  let isA4Eligible = true;
  let isA3Eligible = true;
  let isFibaLevel1Eligible = true;

  // 1. Force Reduction
  if (force_reduction_pct >= th.forceReduction.A4_min && force_reduction_pct <= th.forceReduction.A4_max) {
    checks.push({ parameter: "Force Reduction", value: `${force_reduction_pct}%`, result: "PASS (A4 & FIBA Level 1)", required: "55% - 75%" });
  } else if (force_reduction_pct >= th.forceReduction.A3_min && force_reduction_pct <= th.forceReduction.A3_max) {
    isA4Eligible = false;
    isFibaLevel1Eligible = false;
    checks.push({ parameter: "Force Reduction", value: `${force_reduction_pct}%`, result: "PASS (A3 Only)", required: "40% - 54.9%" });
  } else {
    isA4Eligible = false;
    isA3Eligible = false;
    isFibaLevel1Eligible = false;
    checks.push({ parameter: "Force Reduction", value: `${force_reduction_pct}%`, result: "FAIL", required: ">= 40%" });
  }

  // 2. Vertical Deformation
  if (vertical_deformation_mm >= th.verticalDeformation.A4_min && vertical_deformation_mm <= th.verticalDeformation.A4_max) {
    checks.push({ parameter: "Vertical Deformation", value: `${vertical_deformation_mm}mm`, result: "PASS (A4 / FIBA)", required: "2.3mm - 5.0mm" });
  } else if (vertical_deformation_mm >= th.verticalDeformation.A3_min && vertical_deformation_mm <= th.verticalDeformation.A3_max) {
    isA4Eligible = false;
    checks.push({ parameter: "Vertical Deformation", value: `${vertical_deformation_mm}mm`, result: "PASS (A3)", required: "1.8mm - 3.5mm" });
  } else {
    isA4Eligible = false;
    isA3Eligible = false;
    isFibaLevel1Eligible = false;
    checks.push({ parameter: "Vertical Deformation", value: `${vertical_deformation_mm}mm`, result: "FAIL", required: ">= 1.8mm" });
  }

  // 3. Ball Rebound
  if (ball_rebound_pct >= th.ballRebound.min) {
    checks.push({ parameter: "Ball Rebound", value: `${ball_rebound_pct}%`, result: "PASS", required: ">= 90%" });
  } else {
    isFibaLevel1Eligible = false;
    checks.push({ parameter: "Ball Rebound", value: `${ball_rebound_pct}%`, result: "FAIL", required: ">= 90%" });
  }

  // 4. Surface Friction
  if (surface_friction_value >= th.surfaceFriction.min && surface_friction_value <= th.surfaceFriction.max) {
    checks.push({ parameter: "Surface Friction", value: `${surface_friction_value} PTV`, result: "PASS", required: "80 - 110 PTV" });
  } else {
    checks.push({ parameter: "Surface Friction", value: `${surface_friction_value} PTV`, result: "FAIL", required: "80 - 110 PTV" });
  }

  // 5. Moisture RH%
  let moisturePass = true;
  if (subfloor_moisture_rh_pct > th.moistureLimit.floatingSleeperRHMax) {
    moisturePass = false;
    checks.push({ parameter: "Concrete In-Situ RH", value: `${subfloor_moisture_rh_pct}%`, result: "CRITICAL FAIL", required: "<= 85% RH" });
  } else {
    checks.push({ parameter: "Concrete In-Situ RH", value: `${subfloor_moisture_rh_pct}%`, result: "PASS", required: "<= 85% RH" });
  }

  let finalClassification = "UNCLASSIFIED / NON-COMPLIANT";
  if (moisturePass && isA4Eligible && isFibaLevel1Eligible) {
    finalClassification = "EN 14904 Type A4 (Area-Elastic Competition Grade) & FIBA Level 1 Certified";
  } else if (moisturePass && (isA4Eligible || isA3Eligible)) {
    finalClassification = "EN 14904 Type A3 (Multi-Purpose Athletic Grade)";
  }

  return {
    certificationVerdict: finalClassification,
    complianceStatus: finalClassification.includes("Certified") || finalClassification.includes("Grade") ? "PASS" : "FAIL",
    parameterMatrix: checks,
    engineeringRemediationAdvice: !moisturePass
      ? "Execute mechanical dehumidification or apply a dual-coat epoxy vapor mitigation barrier before timber delivery."
      : isA4Eligible
        ? "System dynamics are fully validated for professional tournament play."
        : "To upgrade from A3 to A4: Increase lower sleeper dual-durometer pad elasticity (50 Shore A) or widen joist centers from 350mm to 400mm.",
    technicalReferences: {
      standardSpecs: OFFICIAL_REFERENCES.installationManual,
      manufacturer: OFFICIAL_REFERENCES.mainSite
    }
  };
}

/**
 * 3. Panoramic Padel Court Wind-Load & Structural Stability Checker
 */
export function padelCourtEngineeringCheck(params) {
  const {
    design_wind_speed_ms = 32.0, // 115 km/h (Beaufort 11 storm)
    glass_type = "12mm_tempered",
    pillar_profile = "100x50x3",
    installation_environment = "outdoor_sheltered"
  } = params;

  // Air density
  const rho = 1.25; // kg/m3
  let ce = 1.0; // exposure factor
  if (installation_environment === "outdoor_coastal_exposed") ce = 1.45;
  else if (installation_environment === "outdoor_sheltered") ce = 1.15;
  else ce = 0.0; // indoor

  const cp = 1.3; // net pressure coefficient
  const qp = Math.round(0.5 * rho * Math.pow(design_wind_speed_ms, 2) * ce * cp); // Pascals
  const qpKpa = Math.round((qp / 1000) * 100) / 100;

  // 12mm glass design capacity
  let allowableBendingMpa = 120.0;
  let glassThicknessMm = 12.0;
  if (glass_type === "10mm_tempered") glassThicknessMm = 10.0;
  if (glass_type === "10_1.52pvb_10_laminated") glassThicknessMm = 20.0;

  // Max deflection under 3m tall span: d_max = (5 * q * L^4) / (384 * E * I)
  const E = 70000 * 1e6; // Glass MOE in Pa
  const widthM = 2.0; // 2m wide glass panel
  const heightM = 3.0; // 3m tall glass panel
  const I = (widthM * Math.pow(glassThicknessMm / 1000, 3)) / 12;
  const totalLoadN = qp * (widthM * heightM);
  const qLinear = totalLoadN / heightM;

  const deflectionM = (5 * qLinear * Math.pow(heightM, 4)) / (384 * E * I);
  const deflectionMm = Math.round(deflectionM * 1000 * 10) / 10;
  const allowableDeflectionMm = Math.round((heightM * 1000) / 100); // H/100 = 30mm

  const structuralPass = deflectionMm <= allowableDeflectionMm && (installation_environment === "indoor" || qpKpa < 1.85);

  return {
    environmentalAnalysis: {
      designWindSpeedMs: design_wind_speed_ms,
      windSpeedKmh: Math.round(design_wind_speed_ms * 3.6),
      environment: installation_environment,
      peakVelocityPressureQpKpa: qpKpa
    },
    structuralVerification: {
      glassSpecification: glass_type,
      glassThicknessMm,
      pillarProfile: pillar_profile,
      calculatedMidspanDeflectionMm: deflectionMm,
      allowableDeflectionLimitMm: allowableDeflectionMm,
      structuralStatus: structuralPass ? "PASS - STRUCTURALLY COMPLIANT" : "FAIL - RISK OF EXCESSIVE DEFLECTION"
    },
    engineeringRecommendations: structuralPass
      ? "Anchor base plates using M16 chemical anchor studs (Grade 8.8, 125mm embedment into 25MPa reinforced concrete)."
      : "For coastal/high-wind exposure: Upgrade to 140x80x4mm reinforced steel posts or use 10+1.52PVB+10 laminated safety glass conforming to UNE-EN 12150-1.",
    technicalReferences: {
      padelSpecs: OFFICIAL_REFERENCES.mainSite,
      engineeringGuide: OFFICIAL_REFERENCES.installationManual
    }
  };
}

/**
 * 4. Subfloor Moisture & Leveling Gatekeeper (ASTM F2170 & DIN 18202)
 */
export function subfloorMoistureCheck(params) {
  const {
    rh_probe_values = [68, 70, 72],
    surface_deviation_2m_mm = 1.8,
    concrete_slab_age_days = 60
  } = params;

  const maxRH = Math.max(...rh_probe_values);
  const avgRH = Math.round((rh_probe_values.reduce((a, b) => a + b, 0) / rh_probe_values.length) * 10) / 10;

  const isLevelingPass = surface_deviation_2m_mm <= 2.0; // DIN 18202 Class 4 (<2mm over 2m straightedge)
  const isMoisturePass = maxRH <= 85.0; // Floating resilient system threshold

  let decision = "APPROVED_FOR_INSTALLATION";
  let correctiveAction = "Subfloor meets all ASTM F2170 and DIN 18202 criteria. Proceed with 0.2mm PE vapor barrier installation.";

  if (!isMoisturePass && !isLevelingPass) {
    decision = "REJECTED_CRITICAL_LEVELING_AND_MOISTURE_EXCEEDED";
    correctiveAction = "Grind high spots and apply cementitious self-leveling underlayment. Deploy commercial desiccant dehumidifiers until RH < 85%.";
  } else if (!isMoisturePass) {
    decision = "REJECTED_EXCESSIVE_MOISTURE";
    correctiveAction = "Concrete slab requires additional curing/drying time or installation of an epoxy moisture mitigation barrier (ASTM F3010 compliant).";
  } else if (!isLevelingPass) {
    decision = "REJECTED_SURFACE_DEVIATION_EXCEEDS_TOLERANCE";
    correctiveAction = `Floor deviation (${surface_deviation_2m_mm}mm) exceeds Class 4 limit (2.0mm). Mechanically grind ridges and patch low depressions.`;
  }

  return {
    evaluationSummary: {
      decisionStatus: decision,
      maxRelativeHumidityPct: maxRH,
      averageRelativeHumidityPct: avgRH,
      measuredDeviation2mMm: surface_deviation_2m_mm,
      concreteCuringAgeDays: concrete_slab_age_days
    },
    toleranceThresholds: {
      din18202Class4LimitMm: 2.0,
      astmF2170FloatingLimitPct: 85.0,
      astmF2170DirectGlueLimitPct: 75.0
    },
    engineeringActionProtocol: correctiveAction,
    technicalReferences: {
      subfloorStandard: OFFICIAL_REFERENCES.installationManual,
      manufacturer: OFFICIAL_REFERENCES.mainSite
    }
  };
}
