// Deterministic calculators for the medical skill (research.md §3): money only, never clinical risk.
// Missing or negative numbers yield null; the verdict treats those inputs as missing.

import { BANDS } from './constants.js';

const num = (v) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) || Number(v) < 0 ? null : Number(v));

export function computeMetrics(a) {
  const cost = num(a.total_cost);
  const covered = num(a.insurance_covers) ?? 0;
  const income = num(a.monthly_income);
  const weeks = num(a.recovery_weeks);
  const savings = num(a.liquid_savings);

  const lostIncome = income !== null && weeks !== null ? (income * weeks) / BANDS.weeksPerMonth : null;
  const outOfPocket = cost !== null && lostIncome !== null ? Math.max(cost - covered, 0) + lostIncome : null;

  return {
    lostIncome,
    outOfPocket,
    oopShareIncome: outOfPocket !== null && income > 0 ? outOfPocket / (income * 12) : null,
    oopShareSavings: outOfPocket !== null && savings > 0 ? outOfPocket / savings : outOfPocket > 0 ? Infinity : null,
    deadlineDays: num(a.deadline_days),
    coolingOffDays: num(a.cooling_off_days),
  };
}
