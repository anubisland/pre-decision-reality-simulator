// Deterministic calculators for the major-life-decisions skill (research.md §3). Pure functions.
// Missing or negative numbers yield null; the verdict treats those inputs as missing.
// The user's own budget is the primary source; no cost-of-living index is assumed.

import { canadaMinimumFunds, UAE_FAMILY_SALARY } from './constants.js';
import { isMove } from './questions.js';

const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) < 0 ? null : Number(v));
const share = (part, whole) => (part !== null && whole > 0 ? part / whole : null);

function moveMetrics(a) {
  const savings = num(a.liquid_savings);
  const destIncome = num(a.destination_income);
  const destCost = num(a.destination_cost);
  const curIncome = num(a.current_income);
  const curCost = num(a.current_cost);
  // With no signed job, count no income at the destination when measuring the runway.
  const securedIncome = a.income_status === 'signed' ? destIncome ?? 0 : 0;
  const monthlyGap = destCost !== null ? Math.max(destCost - securedIncome, 0) : null;

  const familySize = num(a.household_size);
  const hasDependants = ['legal', 'pending', 'no_route'].includes(a.dependants);
  const uaeMinimum = a.housing_provided === 'yes' ? UAE_FAMILY_SALARY.withHousing : UAE_FAMILY_SALARY.withoutHousing;

  return {
    runwayMonths: savings !== null && monthlyGap !== null ? (monthlyGap > 0 ? savings / monthlyGap : Infinity) : null,
    surplusNow: curIncome !== null && curCost !== null ? curIncome - curCost : null,
    surplusAfter: destIncome !== null && destCost !== null ? destIncome - destCost : null,
    canadaMinimum: a.destination === 'canada' ? canadaMinimumFunds(familySize) : null,
    savings,
    savingsCad: num(a.savings_cad),
    uaeSponsorShortfall: a.destination === 'uae' && hasDependants && num(a.salary_aed) !== null ? num(a.salary_aed) < uaeMinimum : false,
    uaeMinimum,
  };
}

function marriageMetrics(a) {
  const income = num(a.household_income);
  const cost = num(a.wedding_cost);
  const debt = num(a.wedding_debt);
  const payments = num(a.debt_payment_monthly);
  return {
    weddingMonths: share(cost, income),
    debtMonths: share(debt, income),
    paymentShare: share(payments, income),
  };
}

function divorceMetrics(a) {
  const own = num(a.own_income);
  const cost = num(a.cost_after);
  const savings = num(a.liquid_savings);
  const gap = own !== null && cost !== null ? Math.max(cost - own, 0) : null;
  return { independenceMonths: savings !== null && gap !== null ? (gap > 0 ? savings / gap : Infinity) : null };
}

export function computeMetrics(a) {
  if (isMove(a)) return moveMetrics(a);
  if (a.subtype === 'marriage') return marriageMetrics(a);
  if (a.subtype === 'divorce') return divorceMetrics(a);
  if (a.subtype === 'child') return { childcareShare: share(num(a.childcare_monthly), num(a.household_income)) };
  if (a.subtype === 'elder_care') return { careShare: share(num(a.care_monthly), num(a.household_income)) };
  return {};
}
