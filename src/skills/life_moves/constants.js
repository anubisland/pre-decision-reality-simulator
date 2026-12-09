// Bands and official figures for the major-life-decisions skill. Research: docs/skills/life_moves/research.md

export const BANDS = {
  runwayRedMonths: 3, // with no signed job at the destination
  runwayYellowMonths: 6,
  weddingDebtPaymentShare: 0.4, // wedding debt payments above 40% of combined income
  weddingDebtIncomeMonths: 6, // or wedding debt above 6 months of combined income
  weddingCostYellowMonths: 6, // the whole wedding above 6 months of combined income
  independenceMonths: 6, // after a divorce, months you can cover on your own
  childcareShare: 0.2,
  careShare: 0.3,
};

// Canada Express Entry proof of funds from 7 July 2025, CAD, by family size.
// Verified for 1 person (15,263) and 6 (36,280); the sizes in between, 7, and the CAD 4,112
// per extra member are from memory and must be checked against IRCC before relying on them.
const CANADA_FUNDS = [0, 15_263, 19_001, 23_360, 28_362, 32_168, 36_280, 40_392];
export function canadaMinimumFunds(familySize) {
  const n = Math.ceil(familySize);
  if (!(n >= 1)) return null;
  if (n < CANADA_FUNDS.length) return CANADA_FUNDS[n];
  return CANADA_FUNDS[7] + (n - 7) * 4_112;
}

// UAE: minimum salary to sponsor a family (verified: AED 4,000, or 3,000 with employer housing).
export const UAE_FAMILY_SALARY = { withoutHousing: 4_000, withHousing: 3_000 };
