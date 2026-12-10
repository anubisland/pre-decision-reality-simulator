// The six reference cases for the medical card, agreed with the product owner (2026-12-09).
// The card checks readiness to decide; it never judges a treatment.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateMedical, STATUS } from '../src/skills/medical/verdict.js';
import { toSimulation } from '../src/skills/medical/report.js';
import { visibleQuestions } from '../src/skills/medical/questions.js';

const ids = (list) => list.map((x) => x.id);
const ctx = { caseId: 'MD-TEST', scenario: '', jurisdictionId: 'UK', jurisdictionNote: null };
const ready = {
  emergency: 'none', explained_diagnosis: 'yes', explained_risks: 'yes', explained_alternatives: 'yes',
  explained_recovery: 'yes', consent_language: 'yes', licence: 'verified', guaranteed: 'no', stop_current: 'no',
  unapproved: 'no', payment: 'insurer_or_facility', cost_concern: 'self_or_partial', written_estimate: 'yes',
  total_cost: 2_000, insurance_covers: 0, monthly_income: 3_000, recovery_weeks: 2, liquid_savings: 20_000, home_support: 'yes',
};

test('Case 1 — chest pain → emergency only: every other question hidden, emergency label', () => {
  const answers = { emergency: 'chest' };
  assert.deepEqual(visibleQuestions(answers, 'EG').map((q) => q.id), ['emergency']);
  const r = evaluateMedical(answers, 'EG');
  assert.equal(r.status, STATUS.STOP);
  assert.equal(toSimulation(r, ctx).skillReport.statusLabel.ar, 'طوارئ: اتصل بالإسعاف الآن');
});

test('Case 2 — UK knee surgery, GMC checked, consent complete, second opinion agrees → READY TO DECIDE', () => {
  const r = evaluateMedical({ ...ready, subtype: 'surgery', second_opinion: 'agrees' }, 'UK');
  assert.equal(r.status, STATUS.GO, JSON.stringify([ids(r.redLines), ids(r.yellowFlags), r.missing.map((q) => q.id)]));
  assert.equal(toSimulation(r, ctx).skillReport.statusLabel.en, 'Ready to decide');
});

test('Case 3 — US surgery, all complete but anaesthetist network unknown → READY WITH CONDITIONS', () => {
  const r = evaluateMedical({ ...ready, subtype: 'surgery', second_opinion: 'agrees', total_cost: 30_000, insurance_covers: 28_000,
    preauth: 'obtained', in_network: 'some_unknown', monthly_income: 8_000, liquid_savings: 40_000 }, 'US');
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS, JSON.stringify(ids(r.yellowFlags)));
  assert.ok(ids(r.yellowFlags).includes('Y_network'));
});

test('Case 4 — cosmetic package abroad via a broker paid in full, foreign-language consent, no follow-up → STOP', () => {
  const r = evaluateMedical({ ...ready, subtype: 'abroad', second_opinion: 'not_yet', deadline_days: 60, unapproved: 'no',
    payment: 'broker_full', consent_language: 'no', followup_home: 'no' }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  for (const id of ['M5_payment_channel', 'H2_consent_language', 'H6_no_followup_home']) assert.ok(ids(r.redLines).includes(id), id);
});

test('Case 5 — stem-cell "cure" for diabetes with a guaranteed result → STOP', () => {
  const r = evaluateMedical({ ...ready, subtype: 'long_treatment', second_opinion: 'agrees', guaranteed: 'yes', unapproved: 'yes', home_support: 'yes' }, 'AE');
  assert.equal(r.status, STATUS.STOP);
  for (const id of ['M2_guaranteed', 'M3_unapproved']) assert.ok(ids(r.redLines).includes(id), id);
});

test('Case 6 — Saudi IVF, pre-authorisation missing, no second opinion, 30 days → NOT READY YET', () => {
  const r = evaluateMedical({ ...ready, subtype: 'ivf', second_opinion: 'not_yet', deadline_days: 30, total_cost: 40_000,
    insurance_covers: 30_000, preauth: 'missing', monthly_income: 20_000, liquid_savings: 60_000 }, 'SA');
  assert.equal(r.status, STATUS.STOP_FOR_NOW);
  for (const id of ['H5_preauth_missing', 'H3_no_second_opinion']) assert.ok(ids(r.redLines).includes(id), id);
  assert.equal(toSimulation(r, ctx).skillReport.statusLabel.en, 'Not ready yet');
});

test('Readiness text never recommends or rejects a treatment', () => {
  const r = evaluateMedical({ ...ready, subtype: 'surgery', second_opinion: 'agrees' }, 'UK');
  assert.ok(!/(should have|should not have|recommend)/i.test(toSimulation(r, ctx).verdict.en));
});

test('Reviewer finding — an unapproved add-on is caught on every subtype (e.g. IVF)', () => {
  const r = evaluateMedical({ ...ready, subtype: 'ivf', second_opinion: 'agrees', unapproved: 'yes' }, 'SA');
  assert.ok(ids(r.redLines).includes('M3_unapproved'));
});

test('Reviewer finding — cosmetic procedures expect a second opinion when time allows', () => {
  const r = evaluateMedical({ ...ready, subtype: 'cosmetic', second_opinion: 'not_yet', deadline_days: 30, cooling_off_days: 30 }, 'UK');
  assert.ok(ids(r.redLines).includes('H3_no_second_opinion'));
});

test('Reviewer finding — choosing a doctor is not blocked by questions about a treatment not yet chosen', () => {
  const { explained_diagnosis, explained_risks, explained_alternatives, explained_recovery, ...base } = ready;
  const r = evaluateMedical({ ...base, subtype: 'provider', explained_diagnosis: 'no', explained_recovery: 'no' }, 'UK');
  assert.ok(!ids(r.redLines).includes('H1_consent_incomplete'));
  assert.equal(r.status, STATUS.GO, JSON.stringify([ids(r.redLines), r.missing.map((q) => q.id)]));
});

test('Reviewer finding — a test package asks why the tests are needed', () => {
  const r = evaluateMedical({ ...ready, subtype: 'tests', explained_tests_reason: 'no' }, 'UK');
  assert.ok(ids(r.redLines).includes('H1_consent_incomplete'));
});

test('Fully insured US patient is not asked for salary, savings, or out-of-pocket cost', () => {
  const answers = {
    emergency: 'none', subtype: 'surgery', explained_diagnosis: 'yes', explained_risks: 'yes',
    explained_alternatives: 'yes', explained_recovery: 'yes', consent_language: 'yes',
    second_opinion: 'agrees', licence: 'verified', guaranteed: 'no', unapproved: 'no',
    stop_current: 'no', payment: 'insurer_or_facility', cost_concern: 'covered_full',
    preauth: 'obtained', in_network: 'all', home_support: 'yes',
  };
  const visIds = visibleQuestions(answers, 'US').map((q) => q.id);
  assert.ok(!visIds.includes('monthly_income'));
  assert.ok(!visIds.includes('liquid_savings'));
  assert.ok(!visIds.includes('total_cost'));
  assert.equal(evaluateMedical(answers, 'US').status, STATUS.GO);
});
