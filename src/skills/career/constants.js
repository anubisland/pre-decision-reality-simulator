// Bands and country rules for the career skill. Research: docs/skills/career/research.md

export const BANDS = {
  runwayRedMonths: 3, // resigning with no offer
  bufferMonths: 3, // extra margin over the expected job search
  bonusShareYellow: 0.2, // discretionary bonus above 20% of the package
  forfeitWageMultiple: 3, // gratuity lost by resigning now, in months of wage
  nextTierMonths: 6, // ...when the next gratuity tier is this close
  packageNegotiate: 1.5, // package under 1.5× the legal minimum: negotiate (design choice)
  bondIncomeMonths: 6, // a bond or non-compete penalty above 6 months of income
  retrainBreakEvenMonths: 36,
  clientConcentration: 0.7, // one freelance client above 70% of income
  startupRunwayMonths: 12,
};

// Bonus certainty: contractual 1.0 / usually paid 0.8 / discretionary 0.4 (design choice).
export const BONUS_CERTAINTY = { contractual: 1, usually: 0.8, discretionary: 0.4 };
export const CURRENT_BONUS_CERTAINTY = 0.8; // a bonus you already receive is "usually paid"

// Typical job search, in months (US median ~11 weeks per BLS/FRED, verified; others are defaults).
export const SEARCH_MONTHS = { US: 3, UK: 5, DE: 5, FR: 5, ES: 6, IT: 6, NL: 4, EU: 5 };
export const getSearchMonths = (j) => SEARCH_MONTHS[j] ?? 6;

// UK statutory redundancy weekly pay cap from 6 April 2026 (verified: SI 2026/310).
export const UK_WEEKLY_CAP = 751;
