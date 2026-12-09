// Deterministic calculators for the real-estate skill. Pure functions, no UI.
// Inputs are the intake answers (see questions.js); missing numbers yield null.

import { getCountry, FX_STRESS } from './constants.js';

// Money and durations are never negative; a negative or non-numeric entry counts as missing.
const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) < 0 ? null : Number(v));

// Commercial deals branch on `deal` (buy / rent); every other sub-type is fixed.
export const isRent = (a) => a.subtype === 'rent' || (a.subtype === 'commercial' && a.deal === 'rent');
export const isBuy = (a) => Boolean(a.subtype) && !isRent(a);

export function mortgagePayment(loan, annualRate, years) {
  if (!(years > 0)) return null;
  if (!(loan > 0)) return 0; // down payment covers the price: nothing borrowed
  const n = years * 12;
  const r = annualRate / 12;
  if (r === 0) return loan / n;
  return (loan * r) / (1 - (1 + r) ** -n);
}

/** Monthly housing cost the deal adds (installment, mortgage or rent). */
export function housingPayment(a) {
  if (isRent(a)) return num(a.rent_monthly);
  const price = num(a.price);
  const down = num(a.down_payment) ?? 0;
  if (a.financing === 'cash') return 0;
  if (a.financing === 'mortgage') {
    const rate = num(a.mortgage_rate);
    if (price === null || rate === null) return null;
    return mortgagePayment(price - down, rate / 100, num(a.mortgage_years));
  }
  if (a.financing === 'installments') {
    const inst = num(a.installment_monthly);
    if (inst === null) return null;
    return inst + (num(a.annual_payment) ?? 0) / 12;
  }
  return null;
}

/** Cash due now: down payment (or full price) plus buyer fees, or rent deposit. */
export function upfrontCash(a, country) {
  if (isRent(a)) return num(a.rent_upfront) ?? 0;
  const price = num(a.price);
  if (price === null) return null;
  const base = a.financing === 'cash' ? price : num(a.down_payment) ?? 0;
  return base + price * country.buyerFeesPct.value;
}

/** Payments due later in one lump: handover payment plus Egypt-style maintenance deposit. */
export function futureLumpSum(a, country) {
  if (isRent(a) || a.subtype !== 'offplan') return 0;
  const price = num(a.price) ?? 0;
  return (num(a.handover_payment) ?? 0) + price * country.maintenanceDepositPct.value;
}

/** Monthly IRR by bisection, annualised. Returns null if the plan is not solvable. */
export function effectiveAnnualRate(a) {
  const cashPrice = num(a.cash_price_offer);
  const inst = num(a.installment_monthly);
  const years = num(a.installment_years);
  if (a.financing !== 'installments' || cashPrice === null || inst === null || !(years > 0)) return null;

  const flows = [];
  const months = years * 12;
  const handoverMonth = Math.round((num(a.handover_years) ?? years) * 12);
  for (let t = 1; t <= months; t++) {
    let p = inst;
    if (t % 12 === 0) p += num(a.annual_payment) ?? 0;
    flows.push([t, p]);
  }
  flows.push([handoverMonth, num(a.handover_payment) ?? 0]);

  const financed = cashPrice - (num(a.down_payment) ?? 0);
  const pv = (i) => flows.reduce((s, [t, p]) => s + p / (1 + i) ** t, 0);
  const total = flows.reduce((s, [, p]) => s + p, 0);
  if (!(financed > 0) || total <= financed) return 0; // no premium paid: 0% real cost

  let lo = 0;
  let hi = 0.1;
  for (let k = 0; k < 100; k++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > financed) lo = mid;
    else hi = mid;
  }
  return (1 + lo) ** 12 - 1;
}

export function areaLoading(a) {
  const gross = num(a.gross_area);
  const net = num(a.net_area);
  if (!(gross > 0) || !(net > 0) || net > gross) return null;
  const price = num(a.price);
  return { loading: (gross - net) / gross, pricePerNetM2: price ? price / net : null };
}

export function priceToRent(a) {
  const price = num(a.price);
  const rent = num(a.rent_current);
  if (!(price > 0) || !(rent > 0)) return null;
  return { ratio: price / (rent * 12), grossYield: (rent * 12) / price };
}

/** Runs every calculator and returns one metrics object for the rules and the prompt. */
export function computeMetrics(a, jurisdictionId) {
  const country = getCountry(jurisdictionId);
  const income = num(a.net_income_monthly);
  const otherDebt = num(a.other_debt_monthly) ?? 0;
  const expenses = num(a.monthly_expenses);
  const savings = num(a.liquid_savings);
  const payment = housingPayment(a);
  const upfront = upfrontCash(a, country);

  // Zero income with any obligation is an infinite burden, so the cap red line still fires.
  const owed = payment !== null ? payment + otherDebt : null;
  const dti = owed === null || income === null ? null : income > 0 ? owed / income : owed > 0 ? Infinity : 0;
  const fxMismatch = a.currency_match === 'no';
  const dtiStress = fxMismatch && dti !== null
    ? FX_STRESS.map((d) => ({ devaluation: d, dti: (payment / (1 - d) + otherDebt) / income }))
    : [];

  const savingsAfter = savings !== null && upfront !== null ? savings - upfront : null;
  const burn = payment !== null && expenses !== null ? payment + otherDebt + expenses : null;
  const runwayMonths = savingsAfter !== null && burn > 0 ? Math.max(savingsAfter, 0) / burn : null;

  const lump = futureLumpSum(a, country);
  // Without a handover date we cannot judge the later payment: leave it null (asked as missing).
  const handoverYears = num(a.handover_years);
  const monthsToLump = Math.round((handoverYears ?? 0) * 12);
  const monthlySurplus = income !== null && burn !== null ? income - burn : null;
  const lumpCovered = lump > 0 && handoverYears !== null && savingsAfter !== null && monthlySurplus !== null
    ? Math.max(savingsAfter, 0) + Math.max(monthlySurplus, 0) * monthsToLump >= lump
    : null;

  return {
    isBuy: isBuy(a),
    isRent: isRent(a),
    payment,
    dti,
    dtiCap: country.dtiCap,
    dtiStress,
    upfront,
    cashShortfall: savings !== null && upfront !== null ? Math.max(upfront - savings, 0) : null,
    runwayMonths,
    futureLump: lump,
    lumpCovered,
    effectiveRate: effectiveAnnualRate(a),
    area: areaLoading(a),
    priceToRent: priceToRent(a),
    feesPct: country.buyerFeesPct,
    altReturnRate: country.altReturnRate,
  };
}
