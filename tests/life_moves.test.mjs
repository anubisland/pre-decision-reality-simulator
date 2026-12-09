// The six reference cases for the major-life-decisions card, agreed with the product owner (2026-12-09),
// plus the two shared design changes it introduced: 'hold' red lines and readiness wording.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLifeMoves, STATUS } from '../src/skills/life_moves/verdict.js';
import { toSimulation } from '../src/skills/life_moves/report.js';
import { canadaMinimumFunds } from '../src/skills/life_moves/constants.js';

const ids = (list) => list.map((x) => x.id);
const ctx = { caseId: 'LM-TEST', scenario: '', jurisdictionId: 'EG', jurisdictionNote: null };
const abroadBase = {
  consultant: 'none', visa_status: 'granted', dependants: 'none', income_status: 'signed',
  destination_income: 20_000, destination_cost: 10_000, current_income: 15_000, current_cost: 9_000,
  liquid_savings: 80_000, family_agreement: 'all', schooling_checked: 'na',
};

test('Calculator — Canada proof of funds: 1 person 15,263, 6 people 36,280 (verified rows)', () => {
  assert.equal(canadaMinimumFunds(1), 15_263);
  assert.equal(canadaMinimumFunds(6), 36_280);
});

test('Case 1 — family of 4 to Canada with CAD 20,000 and an agent guaranteeing PR → STOP', () => {
  const r = evaluateLifeMoves({ ...abroadBase, subtype: 'emigrate', destination: 'canada', household_size: 4,
    consultant: 'guarantee', income_status: 'none', destination_income: 0, liquid_savings: 20_000, savings_cad: 20_000 }, 'EG');
  assert.equal(r.status, STATUS.STOP);
  for (const id of ['L1_visa_guarantee', 'L4_below_official_funds']) assert.ok(ids(r.redLines).includes(id), id);
});

test('Case 2 — UAE job at AED 3,500 without housing, spouse and 2 children to follow → STOP FOR NOW', () => {
  const r = evaluateLifeMoves({ ...abroadBase, subtype: 'relocate_job', destination: 'uae', dependants: 'pending',
    housing_provided: 'no', salary_aed: 3_500, destination_income: 3_500, destination_cost: 3_000 }, 'EG');
  assert.equal(r.status, STATUS.STOP_FOR_NOW);
  assert.ok(ids(r.redLines).includes('L3_dependants_status'));
});

test('Case 3 — selling the home before a UK visa is granted, 8 months of runway → STOP FOR NOW', () => {
  const r = evaluateLifeMoves({ ...abroadBase, subtype: 'relocate_job', destination: 'uk', visa_status: 'in_process',
    sold_before_visa: 'yes' }, 'EG');
  assert.equal(r.status, STATUS.STOP_FOR_NOW);
  assert.ok(ids(r.redLines).includes('L7_irreversible_before_visa'));
});

test('Case 4 — wedding of 10 months\' income, half borrowed, payments 45% → "not ready yet"', () => {
  const r = evaluateLifeMoves({ subtype: 'marriage', wedding_cost: 100_000, wedding_debt: 50_000, debt_payment_monthly: 4_500,
    household_income: 10_000, liquid_savings: 20_000, family_agreement: 'all', housing_settled: 'no' }, 'EG');
  assert.equal(r.status, STATUS.STOP_FOR_NOW);
  assert.ok(ids(r.redLines).includes('L8_wedding_debt'));
  const sim = toSimulation(r, ctx);
  assert.equal(sim.skillReport.statusLabel.ar, 'لست مستعداً بعد');
});

test('Case 5 — about to sign khula terms with no lawyer → "not ready yet", never "stop"', () => {
  const r = evaluateLifeMoves({ subtype: 'divorce', lawyer_consulted: 'no', about_to_sign: 'yes', documents_secured: 'no',
    own_income: 0, cost_after: 5_000, liquid_savings: 10_000 }, 'EG');
  assert.equal(r.status, STATUS.STOP_FOR_NOW);
  assert.ok(ids(r.redLines).includes('L6_signing_without_lawyer'));
  const sim = toSimulation(r, ctx);
  assert.equal(sim.skillReport.statusLabel.en, 'Not ready yet');
  assert.ok(!/STOP/.test(sim.verdict.en));
});

test('Case 6 — moving city with a signed job, savings fine, higher costs shrink the surplus → GO WITH CONDITIONS', () => {
  const r = evaluateLifeMoves({ subtype: 'move_city', income_status: 'signed', destination_income: 10_000, destination_cost: 8_000,
    current_income: 10_000, current_cost: 6_000, liquid_savings: 56_000, family_agreement: 'all', schooling_checked: 'yes' }, 'EG');
  assert.equal(r.status, STATUS.GO_WITH_CONDITIONS, JSON.stringify([ids(r.redLines), ids(r.yellowFlags), r.missing.map((q) => q.id)]));
  assert.deepEqual(ids(r.yellowFlags), ['Y_lower_surplus']);
});

test('Shared change — a hard red line still wins over a hold red line', () => {
  const r = evaluateLifeMoves({ ...abroadBase, subtype: 'relocate_job', destination: 'uk', visa_status: 'visitor',
    sold_before_visa: 'yes' }, 'EG');
  assert.equal(r.status, STATUS.STOP);
});

test('Shared change — moves keep the standard go / stop wording', () => {
  const r = evaluateLifeMoves({ ...abroadBase, subtype: 'relocate_job', destination: 'uk', visa_status: 'visitor' }, 'EG');
  assert.equal(toSimulation(r, ctx).skillReport.statusLabel, null);
});

test('Reviewer finding — a fixable red line on a move never says "no red line"', () => {
  const r = evaluateLifeMoves({ ...abroadBase, subtype: 'emigrate', destination: 'canada', household_size: 1, liquid_savings: 1_000, savings_cad: 1_000 }, 'EG');
  assert.equal(r.status, STATUS.STOP_FOR_NOW);
  assert.ok(!/no red line/.test(toSimulation(r, ctx).verdict.en));
});

test('Reviewer finding — the AI prompt uses readiness wording for personal decisions', async () => {
  const { buildLifeMovesPrompt } = await import('../src/skills/life_moves/report.js');
  const answers = { subtype: 'divorce', lawyer_consulted: 'no', about_to_sign: 'yes', documents_secured: 'yes', own_income: 0, cost_after: 5_000, liquid_savings: 50_000 };
  const evaluation = evaluateLifeMoves(answers, 'EG');
  const p = buildLifeMovesPrompt({ caseId: 'LM-X', answers, evaluation, jurisdiction: { id: 'EG', ar: 'مصر', en: 'Egypt' }, scenario: '', lang: 'en' });
  assert.match(p, /App's verdict: Not ready yet/);
});

test('Reviewer finding — a fractional household size is invalid, not a skipped check', () => {
  const r = evaluateLifeMoves({ ...abroadBase, subtype: 'emigrate', destination: 'canada', household_size: 2.5, savings_cad: 10_000 }, 'EG');
  assert.ok(r.missing.some((q) => q.id === 'household_size'));
  assert.notEqual(r.status, STATUS.GO);
});

test('Reviewer finding — Canada funds are checked in CAD, not in the home currency', () => {
  // 500,000 in a home currency is irrelevant; the CAD figure decides.
  const r = evaluateLifeMoves({ ...abroadBase, subtype: 'emigrate', destination: 'canada', household_size: 2,
    liquid_savings: 500_000, savings_cad: 14_000 }, 'EG');
  assert.ok(ids(r.redLines).includes('L4_below_official_funds'));
});
