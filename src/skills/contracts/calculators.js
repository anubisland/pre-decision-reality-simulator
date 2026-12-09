// Deterministic calculators for the contracts skill (research.md §3). Pure functions.
// Missing or negative numbers yield null; the verdict treats those inputs as missing.

import { getCountry, BANDS } from './constants.js';
import { isCredit } from './questions.js';

const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) < 0 ? null : Number(v));

/** Nominal annual rate (12 × monthly IRR) at which `payment` × `n` repays `received` today. */
export function impliedApr(received, payment, n) {
  if (!(received > 0) || !(payment > 0) || !(n > 0)) return null;
  if (payment * n <= received) return 0; // nothing paid above what was received
  const pv = (i) => (payment * (1 - (1 + i) ** -n)) / i;
  let lo = 1e-9;
  let hi = 1; // 100% a month: far above any real loan
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > received) lo = mid;
    else hi = mid;
  }
  return 12 * lo;
}

/** The real APR behind a quoted flat rate: interest on the full amount for the whole term. */
export function aprFromFlat(flatRate, n) {
  if (!(flatRate > 0) || !(n > 0)) return null;
  const principal = 100;
  return impliedApr(principal, (principal * (1 + (flatRate * n) / 12)) / n, n);
}

const ratio = (owed, income) => {
  if (owed === null || income === null) return null;
  if (income > 0) return owed / income;
  return owed > 0 ? Infinity : 0; // no income with any obligation: infinite burden
};

/** Guarantor's worst case: the larger of the guaranteed sum and every remaining payment,
 *  plus legal costs; unbounded for an open-ended guarantee. */
function guarantorExposure(a) {
  if (a.subtype !== 'guarantor') return null;
  if (a.guarantee_scope === 'unlimited') return Infinity;
  const pay = num(a.borrower_payment_monthly);
  const months = num(a.guarantee_months);
  if (pay === null || months === null) return null;
  return Math.max(num(a.amount) ?? 0, pay * months) * (1 + BANDS.legalCostsPct);
}

export function computeMetrics(a, jurisdictionId) {
  const country = getCountry(jurisdictionId);
  const income = num(a.net_income_monthly);
  const existing = num(a.existing_debt_monthly) ?? 0;
  const expenses = num(a.monthly_expenses);
  const savings = num(a.liquid_savings);
  const credit = isCredit(a);
  const newPayment = credit ? num(a.new_payment_monthly) : 0;
  const n = num(a.term_months);
  // Blocking for loans and instalments, so null here only on paths that have no fees.
  const fees = num(a.upfront_fees) ?? 0;

  // What you actually receive: the cash price for instalments, the amount minus fees for loans.
  const principal = a.subtype === 'bnpl' ? num(a.cash_price) : num(a.amount);
  const received = principal !== null ? principal - fees : null;
  const apr = ['loan', 'bnpl'].includes(a.subtype) ? impliedApr(received, newPayment, n) : null;
  const quotedFlat = a.rate_type === 'flat' ? num(a.rate_value) : null;

  const exposure = guarantorExposure(a);
  const borrowerPayment = a.subtype === 'guarantor' ? num(a.borrower_payment_monthly) : null;
  const surplus = income !== null && expenses !== null ? income - expenses - existing - (newPayment ?? 0) : null;
  const coverable = savings !== null && surplus !== null ? savings + 12 * Math.max(surplus, 0) : null;

  const lent = a.subtype === 'lend' ? num(a.amount) : 0;
  const savingsAfter = savings !== null && lent !== null ? savings - lent : null;
  const burn = expenses !== null && newPayment !== null ? expenses + existing + newPayment : null;

  return {
    income,
    dtiBefore: ratio(existing, income),
    dti: credit && newPayment !== null ? ratio(existing + newPayment, income) : null,
    dtiIfBorrowerStops: borrowerPayment !== null ? ratio(existing + borrowerPayment, income) : null,
    dtiCap: country.dtiCap,
    aprHigh: country.aprHigh,
    paymentShare: credit && newPayment !== null ? ratio(newPayment, income) : null,
    apr,
    quotedFlat: quotedFlat !== null ? quotedFlat / 100 : null,
    aprFromFlat: quotedFlat !== null ? aprFromFlat(quotedFlat / 100, n) : null,
    totalCost: apr !== null && received !== null ? newPayment * n + fees - (principal ?? 0) : null,
    feesPct: principal > 0 ? fees / principal : null,
    exposure,
    coverable,
    savings,
    runwayMonths: savingsAfter !== null && burn > 0 ? Math.max(savingsAfter, 0) / burn : null,
    registers: country.registers,
  };
}
