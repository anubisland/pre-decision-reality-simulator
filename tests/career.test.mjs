// The five reference cases for the career card, agreed with the product owner (2026-12-09).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateCareer, STATUS } from '../src/skills/career/verdict.js';
import { gratuitySA, redundancyUK } from '../src/skills/career/calculators.js';

const ids = (list) => list.map((x) => x.id);
const cleanOffer = {
  offer_form: 'signed', fees_requested: 'no', salary_delays: 'no', pre_signed_resignation: 'no',
  language_understood: 'yes', bond_penalty: 0, pressure: 'none',
};

test('Calculator — Saudi gratuity: wage 6,000 × 3 years = 9,000 full, 3,000 on resignation', () => {
  assert.equal(gratuitySA(6_000, 3, false), 9_000);
  assert.equal(gratuitySA(6_000, 3, true), 3_000);
});

test('Calculator — UK redundancy at 45 with 6 years: 8 weeks at the £751 cap', () => {
  // Years worked at ages 44, 43, 42, 41 count 1.5 weeks; at 40 and 39 count 1 week.
  assert.equal(redundancyUK(900, 6, 45), 8 * 751);
});

test('Case 1 — Saudi, 3 years, resign with no offer, 2 months of savings, 2 dependants → STOP', () => {
  const r = evaluateCareer({
    subtype: 'resign', cur_base: 6_000, years_service: 3, essential_spend_monthly: 5_000, debt_monthly: 0,
    liquid_savings: 7_000, dependants: 2,
  }, 'SA');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('J1_resign_without_runway'));
  assert.equal(r.metrics.resignForfeit.lost, 6_000);
});

test('Case 2 — UAE job via an agency asking a "visa fee", WhatsApp-only offer, unregistered contract → STOP', () => {
  const r = evaluateCareer({
    ...cleanOffer, subtype: 'abroad', cur_base: 12_000, off_base: 6_000, offer_form: 'verbal', fees_requested: 'yes',
    passport_kept: 'no', contract_registered: 'no', visa_third_party: 'no', essential_spend_monthly: 6_000,
    debt_monthly: 0, liquid_savings: 50_000, dependants: 1,
  }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  for (const id of ['J2_verbal_abroad', 'J3_fees', 'J8_unregistered_contract']) assert.ok(ids(r.redLines).includes(id), id);
});

test('Case 3 — startup: base −10%, big discretionary bonus, undocumented equity → at most GO WITH CONDITIONS', () => {
  const r = evaluateCareer({
    ...cleanOffer, subtype: 'startup', cur_base: 10_000, cur_bonus_annual: 0, off_base: 9_000, off_bonus_annual: 36_000,
    bonus_certainty: 'discretionary', equity_documented: 'no', essential_spend_monthly: 5_000, debt_monthly: 0,
    liquid_savings: 40_000, dependants: 0,
  }, 'US');
  assert.ok(r.metrics.headlineRaise < 0);
  assert.equal(r.redLines.length, 0);
  assert.ok([STATUS.GO_WITH_CONDITIONS, STATUS.STOP_FOR_NOW].includes(r.status), r.status);
  for (const id of ['Y_discretionary_bonus', 'Y_startup']) assert.ok(ids(r.yellowFlags).includes(id), id);
});

const ukPackage = {
  subtype: 'package', cur_base: (900 * 52) / 12, years_service: 6, age: 45, pre_signed_resignation: 'no',
  essential_spend_monthly: 2_000, debt_monthly: 0, liquid_savings: 20_000, dependants: 0,
};

test('Case 4a — UK package of £8,000 against a ~£6,008 minimum → GO WITH CONDITIONS (negotiate)', () => {
  const r = evaluateCareer({ ...ukPackage, package_offered: 8_000 }, 'UK');
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS, JSON.stringify(ids(r.yellowFlags)));
  assert.ok(ids(r.yellowFlags).includes('Y_package_negotiate'));
});

test('Case 4b — UK package of £5,000, below the legal minimum → STOP', () => {
  const r = evaluateCareer({ ...ukPackage, package_offered: 5_000 }, 'UK');
  assert.equal(r.status, STATUS.STOP);
  assert.ok(ids(r.redLines).includes('J5_rights_waived'));
});

test('Case 5 — same-country offer, +20% real, signed, reliable employer, 6 months of savings → GO', () => {
  const r = evaluateCareer({
    ...cleanOffer, subtype: 'offer', cur_base: 10_000, cur_allowances: 0, cur_bonus_annual: 0, off_base: 12_000,
    off_allowances: 0, off_bonus_annual: 0, essential_spend_monthly: 5_000, debt_monthly: 0, liquid_savings: 30_000, dependants: 1,
  }, 'EG');
  assert.ok(Math.abs(r.metrics.realRaise - 0.2) < 1e-9);
  assert.equal(r.status, STATUS.GO, JSON.stringify([ids(r.redLines), ids(r.yellowFlags), r.missing.map((q) => q.id)]));
});

test('Reviewer finding — a package where no legal floor is modelled is never a plain GO', () => {
  const r = evaluateCareer({ subtype: 'package', cur_base: 20_000, package_offered: 1_000, pre_signed_resignation: 'no',
    essential_spend_monthly: 5_000, debt_monthly: 0, liquid_savings: 100_000, dependants: 0 }, 'EG');
  assert.ok(ids(r.yellowFlags).includes('Y_floor_unchecked'));
  assert.notEqual(r.status, STATUS.GO);
});

test('Reviewer finding — a blank exit penalty must be answered (0 if none)', () => {
  const { bond_penalty, ...noPenalty } = cleanOffer;
  const r = evaluateCareer({ ...noPenalty, subtype: 'offer', cur_base: 10_000, off_base: 12_000,
    essential_spend_monthly: 5_000, debt_monthly: 0, liquid_savings: 1_000, dependants: 0 }, 'SA');
  assert.ok(r.missing.some((q) => q.id === 'bond_penalty'));
});

test('Reviewer finding — a signed UK job abroad with no registration platform can reach GO', () => {
  const r = evaluateCareer({ ...cleanOffer, subtype: 'abroad', cur_base: 3_000, off_base: 4_000, passport_kept: 'no',
    contract_registered: 'not_applicable', visa_third_party: 'no', essential_spend_monthly: 1_500, debt_monthly: 0,
    liquid_savings: 10_000, dependants: 0 }, 'UK');
  assert.equal(r.redLines.length, 0);
});

test('Reviewer finding — going freelance with no savings and dependants → STOP', () => {
  const r = evaluateCareer({ subtype: 'freelance', top_client_share: 50, essential_spend_monthly: 5_000, debt_monthly: 0,
    liquid_savings: 0, dependants: 3 }, 'EG');
  assert.ok(ids(r.redLines).includes('J1_resign_without_runway'));
});
