// The five reference cases for the business & investment card, agreed with the product owner (2026-12-09).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateBusiness, STATUS } from '../src/skills/business/verdict.js';
import { annualise, simulatePlan } from '../src/skills/business/calculators.js';

const ids = (list) => list.map((x) => x.id);
const safeMoney = { borrowed_amount: 0, emergency_left: 'yes', pressure: 'none' };

test('Calculator — 10% a month compounds to about 214% a year', () => {
  const r = annualise(0.1);
  assert.ok(r > 2.13 && r < 2.15, `annual ${r}`);
});

test('Calculator — break-even and runway simulation', () => {
  const r = simulatePlan({ cash: 100_000, fixed: 10_000, margin: 0.5, target: 30_000, ramp: 3, factor: 1 });
  assert.equal(r.breakEvenMonth, 2); // 20k × 0.5 = 10k covers the fixed costs in month 2
  assert.equal(r.runwayMonths, Infinity);
});

test('Case 1 — WhatsApp "forex manager", 8% a month guaranteed, crypto to a wallet, unlicensed (EG) → STOP', () => {
  const r = evaluateBusiness({
    ...safeMoney, subtype: 'invest_offer', amount_invested: 100_000, net_worth_liquid: 300_000,
    promised_monthly_pct: 8, return_guaranteed: 'yes', licensed: 'no', payment_method: 'crypto',
    referral_rewards: 'no', secrecy: 'no',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  for (const id of ['B1_guaranteed_return', 'B2_unlicensed', 'B3_payment_channel']) assert.ok(ids(r.redLines).includes(id), id);
});

test('Case 2 — 40% partner in a restaurant, no written agreement, partner alone controls the bank account → STOP', () => {
  const r = evaluateBusiness({
    ...safeMoney, subtype: 'partnership', amount_invested: 200_000, net_worth_liquid: 500_000,
    written_agreement: 'no', bank_control: 'partner_hidden', payment_method: 'company_bank',
    sector_experience: 'no', personal_guarantee: 'no',
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  for (const id of ['B4_no_agreement', 'B5_partner_controls_money']) assert.ok(ids(r.redLines).includes(id), id);
});

test('Case 3 — café on own estimate: cash runs out (~6 months) before break-even (month 11) → STOP', () => {
  const r = evaluateBusiness({
    ...safeMoney, subtype: 'start', amount_invested: 370_000, net_worth_liquid: 1_000_000, startup_costs: 200_000,
    fixed_costs_monthly: 40_000, variable_cost_pct: 40, expected_revenue_monthly: 150_000, ramp_months: 12,
    revenue_evidence: 'estimate', owner_salary_included: 'yes', sector_experience: 'yes', personal_guarantee: 'no',
  }, 'EG');
  assert.equal(r.metrics.stressed.breakEvenMonth, 11);
  assert.ok(r.metrics.stressed.runwayMonths < 11, `runway ${r.metrics.stressed.runwayMonths}`);
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('B10_runs_out_of_cash'));
  assert.ok(ids(r.yellowFlags).includes('Y_estimate_only'));
});

test('Case 4 — buying a shop at 2.5× audited earnings, papers clean, 25% of net worth → GO WITH CONDITIONS', () => {
  const r = evaluateBusiness({
    ...safeMoney, subtype: 'buy_existing', amount_invested: 500_000, net_worth_liquid: 2_000_000, startup_costs: 500_000,
    fixed_costs_monthly: 30_000, variable_cost_pct: 50, expected_revenue_monthly: 100_000, revenue_evidence: 'history',
    owner_salary_included: 'yes', sector_experience: 'no', seller_earnings_annual: 200_000,
    accounts_verified: 'audited', tax_clearance: 'yes', debts_checked: 'yes', personal_guarantee: 'no',
  }, 'EG');
  assert.equal(r.metrics.multiple, 2.5);
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS, JSON.stringify([ids(r.redLines), ids(r.yellowFlags), r.missing.map((q) => q.id)]));
});

test('Case 5 — US franchise, disclosure received, no franchisees contacted, 60% of net worth → GO WITH CONDITIONS', () => {
  const r = evaluateBusiness({
    ...safeMoney, subtype: 'franchise', amount_invested: 300_000, net_worth_liquid: 500_000, startup_costs: 200_000,
    fixed_costs_monthly: 20_000, variable_cost_pct: 40, expected_revenue_monthly: 50_000, ramp_months: 6,
    revenue_evidence: 'pilot', owner_salary_included: 'yes', sector_experience: 'yes',
    disclosure_received: 'yes', franchisees_contacted: 0, personal_guarantee: 'no',
  }, 'US');
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS, JSON.stringify(ids(r.yellowFlags)));
  for (const id of ['Y_exposure', 'Y_franchise']) assert.ok(ids(r.yellowFlags).includes(id), id);
});

test('A variable-cost share of 100% or more is invalid, not a crash', () => {
  const r = evaluateBusiness({ ...safeMoney, subtype: 'start', amount_invested: 100, net_worth_liquid: 1_000, startup_costs: 50,
    fixed_costs_monthly: 10, variable_cost_pct: 120, expected_revenue_monthly: 50, revenue_evidence: 'signed' }, 'EG');
  assert.ok(r.missing.some((q) => q.id === 'variable_cost_pct'));
  assert.notEqual(r.status, STATUS.GO);
});

const smallPartnership = {
  ...safeMoney, subtype: 'partnership', amount_invested: 50_000, net_worth_liquid: 600_000, written_agreement: 'yes',
  exit_clause: 'yes', bank_control: 'joint', payment_method: 'company_bank', sector_experience: 'yes', personal_guarantee: 'no',
};

test('Reviewer finding — a small partnership stake with no written agreement still gets a condition', () => {
  const r = evaluateBusiness({ ...smallPartnership, written_agreement: 'no' }, 'EG');
  assert.ok(ids(r.yellowFlags).includes('Y_small_no_agreement'));
  assert.notEqual(r.status, STATUS.GO);
});

test('Reviewer finding — paying a partner in cash is not ignored', () => {
  const r = evaluateBusiness({ ...smallPartnership, payment_method: 'cash' }, 'EG');
  assert.ok(ids(r.yellowFlags).includes('Y_partner_payment'));
});

test('Reviewer finding — "guaranteed" is a red line even at 0% or a moderate promise', () => {
  for (const promised_monthly_pct of [0, 3]) {
    const r = evaluateBusiness({ ...safeMoney, subtype: 'invest_offer', amount_invested: 10_000, net_worth_liquid: 200_000,
      promised_monthly_pct, return_guaranteed: 'yes', licensed: 'verified', payment_method: 'company_bank',
      referral_rewards: 'no', secrecy: 'no' }, 'EG');
    assert.ok(ids(r.redLines).includes('B1_guaranteed_return'), String(promised_monthly_pct));
  }
});

test('Reviewer finding — a whitespace-only number counts as missing', () => {
  const r = evaluateBusiness({ ...safeMoney, borrowed_amount: ' ', subtype: 'invest_offer', amount_invested: 10_000,
    net_worth_liquid: 200_000, promised_monthly_pct: 1, return_guaranteed: 'no', licensed: 'verified',
    payment_method: 'company_bank', referral_rewards: 'no', secrecy: 'no' }, 'EG');
  assert.ok(r.missing.some((q) => q.id === 'borrowed_amount'));
});
