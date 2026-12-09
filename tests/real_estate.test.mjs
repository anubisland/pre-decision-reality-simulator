// The four reference cases agreed with the product owner (2026-12-09).
// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRealEstate, STATUS } from '../src/skills/real_estate/verdict.js';
import { mortgagePayment, effectiveAnnualRate } from '../src/skills/real_estate/calculators.js';

const ids = (list) => list.map((x) => x.id);

test('Case 1 — Egypt off-plan, deposit demanded today before the contract → STOP', () => {
  const r = evaluateRealEstate({
    subtype: 'offplan', financing: 'installments', price: 3_000_000, down_payment: 300_000,
    installment_monthly: 14_000, installment_years: 8, annual_payment: 0, handover_payment: 0, handover_years: 3,
    net_income_monthly: 40_000, income_stability: 'stable', other_debt_monthly: 0, monthly_expenses: 15_000,
    liquid_savings: 600_000, currency_match: 'yes', payment_to: 'company', deposit_before_docs: 'yes',
    permit_verified: 'told', deadline_pressure: 'today',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('R2_deposit_before_docs'));
  assert.ok(Math.abs(r.metrics.dti - 0.35) < 0.001);
});

test('Case 2 — Riyadh ready villa, 28% DTI, reviewed papers, 8 months reserve → GO (at most light conditions)', () => {
  const r = evaluateRealEstate({
    subtype: 'ready', financing: 'mortgage', price: 1_500_000, down_payment: 300_000,
    mortgage_rate: 5.5, mortgage_years: 25, net_income_monthly: 26_000, income_stability: 'stable',
    other_debt_monthly: 0, monthly_expenses: 9_000, liquid_savings: 530_000, currency_match: 'yes',
    title_status: 'registered', seller_is_owner: 'yes', payment_to: 'owner', deposit_before_docs: 'no',
    lawyer_review: 'done', gross_area: 400, net_area: 360, horizon_years: 15, deadline_pressure: 'none',
    days_considering: 30, alternatives_viewed: 6, emotional_driver: 'need',
  }, 'SA');
  assert.ok(r.metrics.dti > 0.27 && r.metrics.dti < 0.29, `dti ${r.metrics.dti}`);
  assert.ok(r.metrics.runwayMonths >= 6, `runway ${r.metrics.runwayMonths}`);
  assert.equal(r.redLines.length, 0);
  assert.ok([STATUS.GO, STATUS.GO_WITH_CONDITIONS].includes(r.status), r.status);
});

test('Case 3 — Dubai rent, unregistered lease, 4 cheques upfront → GO WITH CONDITIONS', () => {
  const r = evaluateRealEstate({
    subtype: 'rent', rent_monthly: 8_000, rent_upfront: 30_000, net_income_monthly: 35_000,
    income_stability: 'stable', other_debt_monthly: 0, monthly_expenses: 12_000, liquid_savings: 150_000,
    currency_match: 'yes', landlord_verified: 'yes', payment_to: 'owner', deposit_before_docs: 'no',
    lease_registered: 'no', deadline_pressure: 'none', days_considering: 10, alternatives_viewed: 4,
    emotional_driver: 'need',
  }, 'AE');
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS);
  assert.deepEqual(ids(r.yellowFlags), ['Y_lease_unregistered']);
});

const egpInDubai = {
  subtype: 'offplan', financing: 'installments', price: 1_200_000, down_payment: 120_000,
  installment_monthly: 12_860, installment_years: 7, annual_payment: 0, handover_payment: 0, handover_years: 3,
  cash_price_offer: 1_050_000, income_stability: 'stable', other_debt_monthly: 0,
  currency_match: 'no', seller_is_owner: 'yes', payment_to: 'escrow', deposit_before_docs: 'no', permit_verified: 'yes',
  delay_penalty: 'yes', developer_delivered: 10, deadline_pressure: 'none',
  days_considering: 20, alternatives_viewed: 5, emotional_driver: 'need',
};

test('Case 4a — EGP income buying in Dubai: fine today, fails a devaluation stress → conditions', () => {
  const r = evaluateRealEstate({ ...egpInDubai, net_income_monthly: 30_000, monthly_expenses: 6_000, liquid_savings: 400_000 }, 'AE');
  assert.equal(r.redLines.length, 0);
  assert.ok(ids(r.yellowFlags).includes('Y_fx_stress'));
  assert.ok([STATUS.GO_WITH_CONDITIONS, STATUS.STOP_FOR_NOW].includes(r.status), r.status);
});

test('Case 4b — same deal, income too low already today → STOP', () => {
  const r = evaluateRealEstate({ ...egpInDubai, net_income_monthly: 22_000, monthly_expenses: 5_000, liquid_savings: 400_000 }, 'AE');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('R5_dti_over_cap'));
});

test('Unknown legal answer counts as missing → cannot judge yet', () => {
  const r = evaluateRealEstate({
    subtype: 'ready', financing: 'cash', price: 1_000_000, net_income_monthly: 30_000,
    income_stability: 'stable', monthly_expenses: 10_000, liquid_savings: 2_000_000,
    title_status: 'unknown', seller_is_owner: 'yes', payment_to: 'owner', deposit_before_docs: 'no',
  }, 'EG');
  assert.equal(r.status, STATUS.INCOMPLETE);
  assert.ok(r.missing.some((q) => q.id === 'title_status'));
});

test('Calculators — mortgage formula and hidden installment rate', () => {
  assert.ok(Math.abs(mortgagePayment(100_000, 0.06, 30) - 599.55) < 0.01);
  // Cash 1.05m vs 120k down + 12.86k × 84: premium of ~150k → a small positive rate.
  const rate = effectiveAnnualRate({ ...egpInDubai });
  assert.ok(rate > 0.02 && rate < 0.08, `rate ${rate}`);
});

test('Leftover answers from another path are ignored', () => {
  const r = evaluateRealEstate({
    subtype: 'ready', financing: 'cash', price: 1_000_000, net_income_monthly: 30_000,
    income_stability: 'stable', monthly_expenses: 10_000, liquid_savings: 2_000_000,
    title_status: 'registered', seller_is_owner: 'yes', payment_to: 'owner', deposit_before_docs: 'no',
    lease_registered: 'no', landlord_verified: 'no', // left over from the rent path
  }, 'AE');
  assert.equal(r.redLines.length, 0);
  assert.ok(!r.yellowFlags.some((f) => f.id === 'Y_lease_unregistered'));
});

const cleanRent = {
  subtype: 'rent', rent_monthly: 5000, income_stability: 'stable', monthly_expenses: 0,
  liquid_savings: 100000, landlord_verified: 'yes', payment_to: 'escrow', deposit_before_docs: 'no',
};

test('Reviewer finding — zero or negative income never yields GO', () => {
  for (const income of [0, -1]) {
    const r = evaluateRealEstate({ ...cleanRent, net_income_monthly: income }, 'EG');
    assert.notEqual(r.status, STATUS.GO, `income ${income}`);
  }
});

test('Reviewer finding — down payment above price is invalid, equal to price means no loan', () => {
  const base = { subtype: 'ready', financing: 'mortgage', price: 1_000_000, mortgage_rate: 20, mortgage_years: 20,
    net_income_monthly: 10_000, income_stability: 'stable', other_debt_monthly: 9_000, monthly_expenses: 500,
    liquid_savings: 5_000_000, title_status: 'registered', seller_is_owner: 'yes', payment_to: 'owner', deposit_before_docs: 'no' };
  const typo = evaluateRealEstate({ ...base, down_payment: 2_000_000 }, 'EG');
  assert.ok(typo.missing.some((q) => q.id === 'down_payment'));
  assert.notEqual(typo.status, STATUS.GO);
  const full = evaluateRealEstate({ ...base, down_payment: 1_000_000 }, 'EG');
  assert.ok(full.redLines.some((x) => x.id === 'R5_dti_over_cap'), 'other debt alone is 90% of income');
});

test('Reviewer finding — blank handover date asks for it instead of forcing STOP', () => {
  const r = evaluateRealEstate({ subtype: 'offplan', financing: 'cash', price: 1_000_000, handover_payment: 200_000,
    net_income_monthly: 30_000, income_stability: 'stable', monthly_expenses: 10_000, liquid_savings: 1_030_000,
    seller_is_owner: 'yes', payment_to: 'escrow', deposit_before_docs: 'no', permit_verified: 'yes' }, 'EG');
  assert.equal(r.status, STATUS.INCOMPLETE);
  assert.ok(r.missing.some((q) => q.id === 'handover_years'));
});
