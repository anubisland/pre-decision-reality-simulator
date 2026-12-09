// Deterministic calculators for the vehicles skill (research.md §3). Pure functions.
// Missing or negative numbers yield null; the verdict treats those inputs as missing.

import { BANDS, DEPRECIATION, MAINTENANCE_BY_AGE, DEFAULT_HOLDING_YEARS, getCreditCountry } from './constants.js';
import { isBuy } from './questions.js';

const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) < 0 ? null : Number(v));

const ratio = (part, whole) => {
  if (part === null || whole === null) return null;
  if (whole > 0) return part / whole;
  return part > 0 ? Infinity : 0;
};

/** Value after `years` more years, for a car that is `ageNow` years old today. */
export function resaleValue(price, ageNow, years) {
  let value = price;
  for (let y = 0; y < years; y++) {
    value *= 1 - (ageNow + y === 0 ? DEPRECIATION.firstYear : DEPRECIATION.laterYears);
  }
  return value;
}

const maintenanceRate = (age) => MAINTENANCE_BY_AGE.find((b) => age <= b.maxAge).rate;

function monthlyPayment(a) {
  if (a.subtype === 'lease') return num(a.lease_monthly);
  if (!isBuy(a)) return 0;
  return a.payment_method === 'financed' ? num(a.monthly_payment) : 0;
}

/** Cash leaving your savings now: the full price, or the down payment. */
function cashNow(a) {
  if (!isBuy(a)) return 0;
  return a.payment_method === 'financed' ? num(a.down_payment) : num(a.price);
}

export function computeMetrics(a, jurisdictionId) {
  const credit = getCreditCountry(jurisdictionId);
  const income = num(a.net_income_monthly);
  const existing = num(a.existing_debt_monthly) ?? 0;
  const expenses = num(a.monthly_expenses);
  const savings = num(a.liquid_savings);
  const price = num(a.price);
  const age = num(a.car_age_years) ?? 0;
  const payment = monthlyPayment(a);
  const equipment = a.subtype === 'equipment';

  // Running costs (fuel, insurance, maintenance); depreciation is shown separately.
  const fuel = num(a.fuel_monthly);
  const insurance = num(a.insurance_annual);
  const maintenance = isBuy(a) && price !== null ? (price * maintenanceRate(age)) / 12 : 0;
  const running = fuel !== null && insurance !== null ? fuel + insurance / 12 + maintenance : null;
  const depreciationMonthly = isBuy(a) && price !== null
    ? (price - resaleValue(price, age, DEFAULT_HOLDING_YEARS)) / (DEFAULT_HOLDING_YEARS * 12)
    : null;

  // Personal affordability; business equipment is judged on its own cash flow instead.
  const carMonthly = running !== null && payment !== null ? running + payment : null;
  const carShare = equipment ? null : ratio(carMonthly, income);
  const dti = equipment || payment === null ? null : ratio(existing + payment, income);

  const spentNow = cashNow(a);
  const savingsAfter = savings !== null && spentNow !== null ? savings - spentNow : null;
  const burn = !equipment && expenses !== null && carMonthly !== null ? expenses + existing + carMonthly : null;

  const market = num(a.market_price);
  const revenue = num(a.revenue_monthly);
  const opCosts = num(a.operating_costs_monthly);
  const equipmentNet = equipment && revenue !== null && opCosts !== null ? revenue - opCosts - (payment ?? 0) : null;

  const usage = num(a.usage_km_year);
  const allowance = num(a.lease_km_allowance);

  return {
    income,
    payment,
    running,
    depreciationMonthly,
    carMonthly,
    carShare,
    dti,
    dtiCap: credit.dtiCap,
    downPct: a.payment_method === 'financed' && price > 0 ? (num(a.down_payment) ?? 0) / price : null,
    loanMonths: a.payment_method === 'financed' ? num(a.loan_months) : null,
    runwayMonths: savingsAfter !== null && burn > 0 ? Math.max(savingsAfter, 0) / burn : null,
    cashShortfall: savingsAfter !== null ? Math.max(-savingsAfter, 0) : null,
    priceGap: price !== null && market > 0 ? (price - market) / market : null,
    equipmentNet,
    equipmentNetStressed: equipmentNet !== null ? revenue * (1 - BANDS.equipmentStress) - opCosts - (payment ?? 0) : null,
    leaseExcess: usage !== null && allowance > 0 ? (usage - allowance) / allowance : null,
  };
}
