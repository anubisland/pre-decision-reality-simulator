// The five reference cases for the contracts card, agreed with the product owner (2026-12-09).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateContracts, STATUS } from '../src/skills/contracts/verdict.js';
import { aprFromFlat, impliedApr } from '../src/skills/contracts/calculators.js';

const ids = (list) => list.map((x) => x.id);
const cleanPapers = { blank_fields: 'no', copy_received: 'yes', language_understood: 'yes' };
const household = { income_stability: 'stable', existing_debt_monthly: 0, monthly_expenses: 8_000 };

// Checked independently with a Newton solver: 20.31% nominal APR (22.3% effective).
test('Calculator — 12% flat over 60 months is about 20.3% APR', () => {
  const apr = aprFromFlat(0.12, 60);
  assert.ok(apr > 0.2025 && apr < 0.2035, `apr ${apr}`);
  assert.equal(impliedApr(1000, 100, 10), 0); // repaying exactly what you got costs nothing
});

test('Case 1 — Egypt personal loan, 12% flat, 25% of income, licensed bank → GO WITH CONDITIONS', () => {
  const r = evaluateContracts({
    ...cleanPapers, ...household, subtype: 'loan', amount: 200_000, new_payment_monthly: 5_333, term_months: 60,
    rate_type: 'flat', rate_value: 12, upfront_fees: 0, purpose: 'asset', net_income_monthly: 21_333,
    liquid_savings: 60_000, collateral: 'none', early_repayment: 'allowed', acceleration: 'after_2plus',
    lender_licensed: 'yes', upfront_payment_requested: 'no', pressure: 'none', days_considering: 10,
  }, 'EG');
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS, JSON.stringify(ids(r.yellowFlags)));
  assert.ok(ids(r.yellowFlags).includes('Y_flat_rate'));
  assert.ok(r.metrics.apr > 0.2025 && r.metrics.apr < 0.2035, `apr ${r.metrics.apr}`);
});

test('Case 2 — guaranteeing a brother for 500k with 80k savings → STOP', () => {
  const r = evaluateContracts({
    ...cleanPapers, subtype: 'guarantor', amount: 500_000, borrower_payment_monthly: 10_000, guarantee_months: 60,
    net_income_monthly: 15_000, income_stability: 'stable', existing_debt_monthly: 2_000, monthly_expenses: 8_000,
    liquid_savings: 80_000, guarantee_scope: 'limited', can_afford_to_lose: 'no',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('C4_guarantee_beyond_means'));
});

test('Case 3 — fridge on instalments with a trust receipt → STOP', () => {
  const r = evaluateContracts({
    ...cleanPapers, ...household, subtype: 'bnpl', cash_price: 20_000, new_payment_monthly: 2_000, term_months: 12,
    net_income_monthly: 15_000, liquid_savings: 30_000, collateral: 'trust_receipt', lender_licensed: 'yes',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  assert.deepEqual(ids(r.redLines), ['C2_trust_receipt']);
});

test('Case 4 — online "fast loan" asking a file fee before payout → STOP', () => {
  const r = evaluateContracts({
    ...cleanPapers, ...household, subtype: 'loan', amount: 30_000, new_payment_monthly: 1_500, term_months: 24,
    rate_type: 'unknown', net_income_monthly: 12_000, liquid_savings: 10_000, lender_licensed: 'told',
    upfront_payment_requested: 'yes',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('C3_unlicensed_or_fee'));
});

const saudiCard = {
  ...cleanPapers, subtype: 'card', amount: 20_000, net_income_monthly: 20_000, income_stability: 'stable',
  existing_debt_monthly: 8_000, monthly_expenses: 6_000, liquid_savings: 60_000, lender_licensed: 'yes',
  purpose: 'consumption', pressure: 'none',
};

test('Case 5a — Saudi card pushing payments to 47.5% of income (cap 45%) → STOP', () => {
  const r = evaluateContracts({ ...saudiCard, new_payment_monthly: 1_500 }, 'SA');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('C6_dti_over_cap'));
});

test('Case 5b — same card with a smaller payment stays under the cap → not STOP', () => {
  const r = evaluateContracts({ ...saudiCard, new_payment_monthly: 500 }, 'SA');
  assert.equal(r.redLines.length, 0);
  assert.ok([STATUS.GO_WITH_CONDITIONS, STATUS.STOP_FOR_NOW].includes(r.status), r.status);
});

test('Zero income, blank legal answers and leftovers never produce GO', () => {
  const r = evaluateContracts({ ...cleanPapers, ...household, subtype: 'lend', amount: 5_000, net_income_monthly: 0,
    liquid_savings: 100_000, can_afford_to_lose: 'yes', written_terms: 'yes', guarantee_scope: 'unlimited' }, 'EG');
  assert.equal(r.status, STATUS.INCOMPLETE); // zero income is invalid; the guarantor answer is a leftover
  assert.ok(r.missing.some((q) => q.id === 'net_income_monthly'));
});

test('Reviewer finding — security and contract language must be answered before a verdict', () => {
  const r = evaluateContracts({
    blank_fields: 'no', copy_received: 'yes', ...household, subtype: 'loan', amount: 50_000, new_payment_monthly: 2_000,
    term_months: 30, rate_type: 'reducing', rate_value: 10, upfront_fees: 0, net_income_monthly: 20_000, liquid_savings: 60_000,
    lender_licensed: 'yes', upfront_payment_requested: 'no',
  }, 'EG');
  assert.equal(r.status, STATUS.INCOMPLETE);
  assert.deepEqual(r.missing.map((q) => q.id).sort(), ['collateral', 'language_understood']);
});

const guarantorBase = {
  ...cleanPapers, ...household, subtype: 'guarantor', net_income_monthly: 20_000, existing_debt_monthly: 0,
  liquid_savings: 100_000, guarantee_scope: 'limited', guarantee_joint: 'no', can_afford_to_lose: 'yes',
  borrower_track_record: 'good', acceleration: 'none', collateral: 'none',
};

test('Reviewer finding — a 2M guaranteed sum counts even when the payment looks small', () => {
  const r = evaluateContracts({ ...guarantorBase, amount: 2_000_000, borrower_payment_monthly: 1_000, guarantee_months: 12 }, 'EG');
  assert.ok(ids(r.redLines).includes('C4_guarantee_beyond_means'));
});

test('Reviewer finding — a zero guaranteed payment and blank fees are not accepted', () => {
  const g = evaluateContracts({ ...guarantorBase, amount: 10_000, borrower_payment_monthly: 0, guarantee_months: 12 }, 'EG');
  assert.ok(g.missing.some((q) => q.id === 'borrower_payment_monthly'));
  const l = evaluateContracts({ ...cleanPapers, ...household, subtype: 'loan', amount: 100_000, new_payment_monthly: 3_500,
    term_months: 36, rate_type: 'zero', net_income_monthly: 20_000, liquid_savings: 100_000, collateral: 'none',
    lender_licensed: 'yes', upfront_payment_requested: 'no' }, 'EG');
  assert.ok(l.missing.some((q) => q.id === 'upfront_fees'));
});

test('Reviewer finding — guarantor pushed over the cap if the borrower stops gets a condition', () => {
  const r = evaluateContracts({ ...guarantorBase, amount: 50_000, borrower_payment_monthly: 11_000, guarantee_months: 5 }, 'EG');
  assert.ok(ids(r.yellowFlags).includes('Y_borrower_stops'));
});
