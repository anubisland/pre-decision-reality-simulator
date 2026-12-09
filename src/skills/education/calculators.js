// Deterministic calculators for the education skill (research.md §3). Pure functions.
// Missing or negative numbers yield null; the verdict treats those inputs as missing.
// Sunk costs are never counted: a change of major is judged on future costs only.

import { SALARY_HAIRCUT } from './constants.js';
import { isDegree, isSchool } from './questions.js';

const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) < 0 ? null : Number(v));

/** Sum of fees over the remaining years with a yearly increase (first year at today's fee). */
export function projectedFees(feeNow, increase, years) {
  let total = 0;
  for (let y = 0; y < years; y++) total += feeNow * (1 + increase) ** y;
  return total;
}

function degreeMetrics(a) {
  const tuition = num(a.tuition_annual);
  const years = num(a.years);
  const living = num(a.living_annual) ?? 0;
  const forgone = num(a.current_salary_annual) ?? 0;
  const expected = num(a.expected_salary_annual);
  const loan = num(a.loan_amount);
  if (tuition === null || years === null || expected === null) return {};

  const haircut = SALARY_HAIRCUT[a.salary_source] ?? SALARY_HAIRCUT.estimate;
  const trustedSalary = expected * (1 - haircut);
  const directCost = (tuition + living) * years;
  const totalCost = directCost + forgone * years;
  // Payback only where there is an income to compare with (someone who already earns).
  const uplift = forgone > 0 ? trustedSalary - forgone : null;

  return {
    directCost,
    totalCost,
    trustedSalary,
    haircut,
    paybackYears: uplift === null ? null : uplift > 0 ? totalCost / uplift : Infinity,
    // For students with no income to compare, relate the full cost to the salary instead.
    costToSalary: uplift === null && trustedSalary > 0 ? totalCost / trustedSalary : null,
    debtToSalary: loan !== null && trustedSalary > 0 ? loan / trustedSalary : null,
  };
}

function schoolMetrics(a) {
  const fees = num(a.school_fees_annual);
  const income = num(a.household_income_annual);
  const expenses = num(a.monthly_expenses);
  const savings = num(a.liquid_savings);
  const increase = (num(a.fee_increase_pct) ?? 0) / 100;
  const yearsLeft = num(a.years_remaining);
  return {
    schoolShare: fees !== null && income > 0 ? fees / income : null,
    bufferMonths: savings !== null && expenses > 0 ? savings / expenses : null,
    feeIncrease: increase,
    remainingFees: fees !== null && yearsLeft > 0 ? projectedFees(fees, increase, yearsLeft) : null,
  };
}

export function computeMetrics(a) {
  if (isSchool(a)) return schoolMetrics(a);
  if (isDegree(a)) return degreeMetrics(a);
  return {};
}
