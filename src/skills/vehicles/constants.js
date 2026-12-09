// Bands for the vehicles skill. Debt caps are reused from the contracts card (consumer credit),
// so both cards judge a car loan the same way. Research: docs/skills/vehicles/research.md

export { getCountry as getCreditCountry } from '../contracts/constants.js';

export const BANDS = {
  // Running costs + car payment as a share of take-home pay (20/4/10 and 10-15% guidance, US-derived, unverified)
  carShareYellow: 0.15,
  carShareRed: 0.25,
  runwayRedMonths: 3, // savings left after paying, in months of all costs
  overpricePct: 0.1, // price above market estimate
  tooCheapPct: -0.15, // suspiciously below market
  minDownPct: 0.2, // 20/4/10: 20% down
  maxLoanMonths: 48, // 20/4/10: at most 4 years
  leaseExcessPct: 0.15, // driving more than the lease allowance
  equipmentStress: 0.3, // utilisation drop tested for business equipment
  minAlternatives: 3,
};

// Depreciation: ~20% in year 1, then ~15% a year (KBB / Experian ranges, unverified).
export const DEPRECIATION = { firstYear: 0.2, laterYears: 0.15 };

// Maintenance as a share of the price per year, by age (rule of thumb, configurable).
export const MAINTENANCE_BY_AGE = [
  { maxAge: 3, rate: 0.015 },
  { maxAge: 7, rate: 0.03 },
  { maxAge: Infinity, rate: 0.05 },
];

export const DEFAULT_HOLDING_YEARS = 5;
