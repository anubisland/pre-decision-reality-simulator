// Deterministic calculators for the business & investment skill (research.md §3). Pure functions.
// Missing or negative numbers yield null; the verdict treats those inputs as missing.

import { BANDS, getRiskFree } from './constants.js';
import { hasPlan } from './questions.js';

const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) < 0 ? null : Number(v));

/** Revenue in month m: rises linearly to `target` over `ramp` months, scaled by `factor`. */
const revenueAt = (m, target, ramp, factor) => target * Math.min(1, m / ramp) * factor;

/**
 * Simulates the first years of a plan.
 * Returns { breakEvenMonth, runwayMonths }: the first month the business covers its fixed costs
 * (null if never within the horizon) and the months the cash lasts (Infinity if it never runs out).
 */
export function simulatePlan({ cash, fixed, margin, target, ramp, factor }) {
  let breakEvenMonth = null;
  let runwayMonths = Infinity;
  let burnt = 0;
  for (let m = 1; m <= BANDS.horizonMonths; m++) {
    const contribution = revenueAt(m, target, ramp, factor) * margin;
    if (breakEvenMonth === null && contribution >= fixed) breakEvenMonth = m;
    burnt += Math.max(fixed - contribution, 0);
    if (runwayMonths === Infinity && burnt > cash) runwayMonths = m - 1;
  }
  return { breakEvenMonth, runwayMonths };
}

/** A monthly rate compounded over a year: 10% a month ≈ 214% a year. */
export const annualise = (monthlyRate) => (1 + monthlyRate) ** 12 - 1;

function planMetrics(a) {
  const amount = num(a.amount_invested);
  const startup = num(a.startup_costs);
  const fixed = num(a.fixed_costs_monthly);
  const variablePct = num(a.variable_cost_pct);
  const target = num(a.expected_revenue_monthly);
  if ([amount, startup, fixed, variablePct, target].includes(null) || variablePct >= 100) return null;

  const margin = 1 - variablePct / 100;
  const ramp = a.subtype === 'buy_existing' ? 1 : num(a.ramp_months) || BANDS.defaultRampMonths;
  const stress = a.revenue_evidence === 'estimate' ? BANDS.estimateOnlyStress : BANDS.revenueStress;
  const base = { cash: amount - startup, fixed, margin, target, ramp };
  const steadyProfit = target * margin - fixed;

  return {
    plan: simulatePlan({ ...base, factor: 1 }),
    stressed: simulatePlan({ ...base, factor: 1 - stress }),
    stressPct: stress,
    steadyProfit,
    annualReturn: amount > 0 ? (steadyProfit * 12) / amount : null,
    paybackMonths: steadyProfit > 0 ? amount / steadyProfit : null,
  };
}

export function computeMetrics(a, jurisdictionId) {
  const riskFree = getRiskFree(jurisdictionId);
  const amount = num(a.amount_invested);
  const netWorth = num(a.net_worth_liquid);
  const borrowed = num(a.borrowed_amount);
  const monthlyPromise = num(a.promised_monthly_pct);
  const earnings = num(a.seller_earnings_annual);
  const promisedAnnual = monthlyPromise !== null && monthlyPromise > 0 ? annualise(monthlyPromise / 100) : null;

  return {
    riskFree,
    exposure: amount !== null && netWorth > 0 ? amount / netWorth : null,
    borrowed,
    ...(hasPlan(a) ? planMetrics(a) : {}),
    promisedAnnual,
    promisedRatio: promisedAnnual !== null ? promisedAnnual / riskFree.value : null,
    multiple: a.subtype === 'buy_existing' && amount !== null && earnings > 0 ? amount / earnings : null,
  };
}
