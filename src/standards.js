// LDK Sports Court Standards & Physics Constants Database
// Technical References: FIBA 2024 / DIN 18032-2 / EN 14904 / ASTM F2170 / UNE-EN 12150-1

export const COURT_DIMENSIONS = {
  basketball: {
    name: "FIBA Standard Basketball Court",
    playLengthM: 28.00,
    playWidthM: 15.00,
    playAreaM2: 420.00,
    runoffBufferM: 2.05,
    totalLengthM: 32.10,
    totalWidthM: 19.10,
    totalAreaM2: 613.11,
    standardCode: "FIBA Official Basketball Rules 2024 Level 1"
  },
  padel: {
    name: "FIP Standard Padel Court",
    playLengthM: 20.00,
    playWidthM: 10.00,
    playAreaM2: 200.00,
    runoffBufferM: 0.30,
    totalLengthM: 20.60,
    totalWidthM: 10.60,
    totalAreaM2: 218.36,
    standardCode: "FIP International Padel Federation Normative"
  },
  badminton: {
    name: "BWF Standard Badminton Court",
    playLengthM: 13.40,
    playWidthM: 6.10,
    playAreaM2: 81.74,
    runoffBufferM: 1.50,
    totalLengthM: 17.40,
    totalWidthM: 9.10,
    totalAreaM2: 158.34,
    standardCode: "BWF Statutes Section 4.1"
  },
  volleyball: {
    name: "FIVB Standard Volleyball Court",
    playLengthM: 18.00,
    playWidthM: 9.00,
    playAreaM2: 162.00,
    runoffBufferM: 3.00,
    totalLengthM: 24.00,
    totalWidthM: 15.00,
    totalAreaM2: 360.00,
    standardCode: "FIVB Official Volleyball Rules"
  }
};

export const WOOD_SPECIES = {
  acer_saccharum: {
    commonName: "North American Hard Maple",
    jankaHardnessLbf: 1450,
    jankaHardnessN: 6450,
    airDryDensityGCm3: 0.71,
    radialShrinkagePct: 4.8,
    tangentialShrinkagePct: 9.9,
    tangentialShrinkagePerPctMC: 0.28,
    moeGpa: 12.6,
    morMpa: 109,
    fibaApproved: true
  },
  quercus_robur: {
    commonName: "European Oak",
    jankaHardnessLbf: 1120,
    jankaHardnessN: 4980,
    airDryDensityGCm3: 0.68,
    radialShrinkagePct: 4.0,
    tangentialShrinkagePct: 8.8,
    tangentialShrinkagePerPctMC: 0.25,
    moeGpa: 11.5,
    morMpa: 97,
    fibaApproved: true
  },
  fagus_sylvatica: {
    commonName: "European Beech",
    jankaHardnessLbf: 1300,
    jankaHardnessN: 5780,
    airDryDensityGCm3: 0.69,
    radialShrinkagePct: 5.8,
    tangentialShrinkagePct: 11.8,
    tangentialShrinkagePerPctMC: 0.33,
    moeGpa: 14.3,
    morMpa: 110,
    fibaApproved: true
  },
  polypropylene: {
    commonName: "Impact Copolymer Polypropylene (Interlocking)",
    jankaHardnessLbf: null,
    airDryDensityGCm3: 0.92,
    thermalExpansionPerDegC: 0.00012,
    moeGpa: 1.35,
    morMpa: 32,
    fibaApproved: true
  }
};

export const DIN_EN_THRESHOLDS = {
  forceReduction: {
    A4_min: 55.0,
    A4_max: 75.0,
    A3_min: 40.0,
    A3_max: 54.9,
    unit: "%"
  },
  verticalDeformation: {
    A4_min: 2.3,
    A4_max: 5.0,
    A3_min: 1.8,
    A3_max: 3.5,
    unit: "mm"
  },
  ballRebound: {
    min: 90.0,
    target: 93.0,
    unit: "%"
  },
  surfaceFriction: {
    min: 80,
    max: 110,
    unit: "PTV (Pendulum Test Value)"
  },
  moistureLimit: {
    adhesiveRHMax: 75.0,
    floatingSleeperRHMax: 85.0,
    unit: "% RH"
  }
};
