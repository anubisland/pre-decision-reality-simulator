// Deterministic calculators for the career skill (research.md §3). Pure functions.
// Missing or negative numbers yield null; the verdict treats those inputs as missing.

import { BONUS_CERTAINTY, CURRENT_BONUS_CERTAINTY, UK_WEEKLY_CAP, getSearchMonths } from './constants.js';
import { hasOffer } from './questions.js';

const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) < 0 ? null : Number(v));

/** Monthly value of a package: cash plus the bonus weighted by how certain it is. */
export const monthlyPackage = (base, allowances, bonusAnnual, certainty) => base + (allowances ?? 0) + ((bonusAnnual ?? 0) * certainty) / 12;

/** Saudi end-of-service award (Labor Law Art. 84/85): full on termination, reduced on resignation. */
export function gratuitySA(wage, years, onResignation) {
  const full = wage * (0.5 * Math.min(years, 5) + Math.max(years - 5, 0));
  if (!onResignation) return full;
  const share = years < 2 ? 0 : years < 5 ? 1 / 3 : years < 10 ? 2 / 3 : 1;
  return full * share;
}

/** UAE gratuity (Decree-Law 33/2021 Art. 51, unverified details): 21 then 30 days' basic a year, capped at 2 years. */
export function gratuityAE(basic, years) {
  if (years < 1) return 0;
  const daily = (basic * 12) / 365;
  return Math.min(daily * (21 * Math.min(years, 5) + 30 * Math.max(years - 5, 0)), 24 * basic);
}

/** UK statutory redundancy: weeks by age band for each year worked (max 20), weekly pay capped. */
export function redundancyUK(weeklyPay, years, age) {
  if (years < 2) return 0;
  let weeks = 0;
  for (let i = 0; i < Math.min(Math.floor(years), 20); i++) {
    const ageThatYear = age - i - 1;
    weeks += ageThatYear >= 41 ? 1.5 : ageThatYear >= 22 ? 1 : 0.5;
  }
  return weeks * Math.min(weeklyPay, UK_WEEKLY_CAP);
}

/** The legal minimum a package must beat, where we model one (SA, AE, UK). */
function statutoryFloor(a, j, base, years) {
  if (base === null || years === null) return null;
  if (j === 'SA') return gratuitySA(base, years, false);
  if (j === 'AE') return gratuityAE(base, years);
  if (j === 'UK') return num(a.age) !== null ? redundancyUK((base * 12) / 52, years, num(a.age)) : null;
  return null;
}

/** Saudi gratuity lost by resigning now, and months to the next resignation tier. */
function forfeit(j, base, years) {
  if (j !== 'SA' || base === null || years === null) return null;
  const lost = gratuitySA(base, years, false) - gratuitySA(base, years, true);
  const nextTier = [2, 5, 10].find((t) => t > years);
  return { lost, monthsToNextTier: nextTier ? Math.ceil((nextTier - years) * 12) : null };
}

export function computeMetrics(a, j) {
  const curBase = num(a.cur_base);
  const years = num(a.years_service);
  const spend = num(a.essential_spend_monthly);
  const debt = num(a.debt_monthly) ?? 0;
  const savings = num(a.liquid_savings);
  const outflow = spend !== null ? spend + debt : null;

  const curPackage = curBase !== null
    ? monthlyPackage(curBase, num(a.cur_allowances), num(a.cur_bonus_annual), CURRENT_BONUS_CERTAINTY) : null;
  const offBase = num(a.off_base);
  const offBonus = num(a.off_bonus_annual) ?? 0;
  const certainty = BONUS_CERTAINTY[a.bonus_certainty] ?? BONUS_CERTAINTY.discretionary;
  const offPackage = hasOffer(a) && offBase !== null ? monthlyPackage(offBase, num(a.off_allowances), offBonus, certainty) : null;

  const resignForfeit = forfeit(j, curBase, years);
  const gratuityOnResign = j === 'SA' && curBase !== null && years !== null ? gratuitySA(curBase, years, true) : 0;
  const runwayMonths = savings !== null && outflow > 0
    ? (savings + (a.subtype === 'resign' ? gratuityOnResign : 0)) / outflow : null;

  const floor = a.subtype === 'package' ? statutoryFloor(a, j, curBase, years) : null;
  const packageOffered = num(a.package_offered);

  const trainingCost = num(a.training_cost);
  const unpaid = num(a.training_months_unpaid);
  const newSalary = num(a.new_field_salary);
  const retrainInvestment = trainingCost !== null && unpaid !== null && curBase !== null ? trainingCost + unpaid * curBase : null;
  const uplift = newSalary !== null && curBase !== null ? newSalary - curBase : null;

  return {
    curPackage,
    offPackage,
    headlineRaise: offBase !== null && curBase > 0 ? (offBase - curBase) / curBase : null,
    realRaise: offPackage !== null && curPackage > 0 ? (offPackage - curPackage) / curPackage : null,
    discretionaryBonusShare: offPackage > 0 && a.bonus_certainty === 'discretionary' ? offBonus / 12 / offPackage : null,
    runwayMonths,
    searchMonths: getSearchMonths(j),
    dependants: num(a.dependants) ?? 0,
    resignForfeit,
    gratuityOnResign,
    statutoryFloor: floor,
    packageRatio: floor > 0 && packageOffered !== null ? packageOffered / floor : null,
    bondMonths: num(a.bond_penalty) > 0 && offPackage > 0 ? num(a.bond_penalty) / offPackage : null,
    bondOverSavings: num(a.bond_penalty) > 0 && savings !== null ? num(a.bond_penalty) > savings : false,
    retrainBreakEvenMonths: retrainInvestment !== null && uplift !== null ? (uplift > 0 ? retrainInvestment / uplift : Infinity) : null,
    topClientShare: num(a.top_client_share) !== null ? num(a.top_client_share) / 100 : null,
    startupRunway: num(a.startup_runway_months),
  };
}
