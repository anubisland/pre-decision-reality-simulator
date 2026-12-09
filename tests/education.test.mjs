// The reference cases for the education card, agreed with the product owner (2026-12-09).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateEducation, STATUS } from '../src/skills/education/verdict.js';
import { projectedFees } from '../src/skills/education/calculators.js';

const ids = (list) => list.map((x) => x.id);
const cleanDegree = {
  accreditation: 'verified', regulated_profession: 'no', agent: 'none', deposit_before_admission: 'no',
  admission: 'unconditional', interest: 'strong', pressure: 'none', loan_amount: 0,
};

test('Calculator — fees of 10,000 rising 10% a year over 3 years total 33,100', () => {
  assert.ok(Math.abs(projectedFees(10_000, 0.1, 3) - 33_100) < 1e-6);
});

test('Case 1 — Egypt, online "US" bachelor\'s with an unrecognised accreditor → STOP', () => {
  const r = evaluateEducation({
    ...cleanDegree, subtype: 'online', accreditation: 'not_listed', tuition_annual: 3_000, years: 4,
    current_salary_annual: 0, expected_salary_annual: 120_000, salary_source: 'school_claims',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('E1_unrecognised'));
});

test('Case 2 — Saudi MBA abroad via an agent guaranteeing admission and visa for 15,000 SAR → STOP', () => {
  const r = evaluateEducation({
    ...cleanDegree, subtype: 'abroad', agent: 'guarantees', tuition_annual: 120_000, years: 1, living_annual: 60_000,
    current_salary_annual: 150_000, expected_salary_annual: 220_000, salary_source: 'estimate',
  }, 'SA');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('E2_guaranteed_admission'));
});

test('Case 3 — UAE family, school costs 30% of income, 1 month of reserves → STOP', () => {
  const r = evaluateEducation({
    subtype: 'school', school_fees_annual: 90_000, household_income_annual: 300_000, monthly_expenses: 20_000,
    liquid_savings: 20_000, fee_increase_pct: 3, years_remaining: 10, pressure: 'none',
  }, 'AE');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('E5_school_unaffordable'));
});

test('Case 4 — US accredited bachelor\'s, $30k debt, official median $55k, strong interest → GO', () => {
  const r = evaluateEducation({
    ...cleanDegree, subtype: 'university', tuition_annual: 12_000, years: 4, living_annual: 0,
    expected_salary_annual: 55_000, salary_source: 'official', loan_amount: 30_000,
  }, 'US');
  assert.equal(r.status, STATUS.GO, JSON.stringify([ids(r.redLines), ids(r.yellowFlags), r.missing.map((q) => q.id)]));
});

test('Case 5 — UK master\'s, £20k fees + £25k income forgone, own salary estimate, ~10-year payback → GO WITH CONDITIONS', () => {
  const r = evaluateEducation({
    ...cleanDegree, subtype: 'postgrad', tuition_annual: 20_000, years: 1, living_annual: 0,
    current_salary_annual: 25_000, expected_salary_annual: 42_200, salary_source: 'estimate',
  }, 'UK');
  // Trusted salary 42,200 × 0.7 = 29,540 → uplift 4,540 → 45,000 / 4,540 ≈ 9.9 years.
  assert.ok(r.metrics.paybackYears > 9.5 && r.metrics.paybackYears < 10.5, `payback ${r.metrics.paybackYears}`);
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS, JSON.stringify(ids(r.yellowFlags)));
  assert.ok(ids(r.yellowFlags).includes('Y_payback_long'));
});

test('Case 6 — Egypt pharmacy at a private university not on the ministry list → STOP', () => {
  const r = evaluateEducation({
    ...cleanDegree, subtype: 'university', accreditation: 'not_listed', regulated_profession: 'yes',
    professional_accreditation: 'no', tuition_annual: 150_000, years: 5, expected_salary_annual: 120_000,
    salary_source: 'estimate',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  for (const id of ['E1_unrecognised', 'E6_profession_not_accredited']) assert.ok(ids(r.redLines).includes(id), id);
});

test('A regulated profession with unknown professional accreditation cannot be judged yet', () => {
  const r = evaluateEducation({
    ...cleanDegree, subtype: 'university', regulated_profession: 'yes', professional_accreditation: 'unknown',
    tuition_annual: 10_000, years: 5, expected_salary_annual: 60_000, salary_source: 'official',
  }, 'EG');
  assert.equal(r.status, STATUS.INCOMPLETE);
});

test('Reviewer finding — school fees at or above half the income stop, whatever the savings', () => {
  const r = evaluateEducation({ subtype: 'school', school_fees_annual: 30_000, household_income_annual: 20_000,
    monthly_expenses: 1_000, liquid_savings: 4_000, pressure: 'none' }, 'EG');
  assert.ok(ids(r.redLines).includes('E5_school_unaffordable'));
});

test('Reviewer finding — an online course agent guaranteeing admission is a red line', () => {
  const r = evaluateEducation({ ...cleanDegree, subtype: 'online', agent: 'guarantees', tuition_annual: 3_000, years: 1,
    current_salary_annual: 0, expected_salary_annual: 40_000, salary_source: 'estimate' }, 'EG');
  assert.ok(ids(r.redLines).includes('E2_guaranteed_admission'));
});

test('Reviewer finding — free tuition (public university, full scholarship) can be judged', () => {
  const r = evaluateEducation({ ...cleanDegree, subtype: 'abroad', tuition_annual: 0, years: 2, living_annual: 12_000,
    current_salary_annual: 30_000, expected_salary_annual: 60_000, salary_source: 'official' }, 'DE');
  assert.notEqual(r.status, STATUS.INCOMPLETE, JSON.stringify(r.missing.map((q) => q.id)));
});

test('Reviewer finding — a degree costing ~17 years of salary gets a condition even with no loan', () => {
  const r = evaluateEducation({ ...cleanDegree, subtype: 'university', tuition_annual: 150_000, years: 5, living_annual: 50_000,
    expected_salary_annual: 60_000, salary_source: 'official' }, 'EG');
  assert.ok(ids(r.yellowFlags).includes('Y_cost_to_salary'));
  assert.notEqual(r.status, STATUS.GO);
});
