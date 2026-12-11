// Prompt bridge: prompt content, reply parsing, and the "AI never upgrades a STOP" rule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRealEstate } from '../src/skills/real_estate/verdict.js';
import { toSimulation } from '../src/skills/real_estate/report.js';
import { buildRealEstatePrompt } from '../src/skills/real_estate/prompt.js';
import { readSecondOpinion, mergeSecondOpinion, AiReplyError } from '../src/skills/shared/aiResponse.js';

const answers = {
  subtype: 'offplan', financing: 'installments', price: 3_000_000, down_payment: 300_000,
  installment_monthly: 14_000, installment_years: 8, annual_payment: 0, handover_payment: 0,
  net_income_monthly: 40_000, income_stability: 'stable', monthly_expenses: 15_000, liquid_savings: 600_000,
  seller_is_owner: 'yes', payment_to: 'company', deposit_before_docs: 'yes', permit_verified: 'told',
};
const evaluation = evaluateRealEstate(answers, 'EG');
const caseId = 'RE-TEST1';
const sim = toSimulation(evaluation, { caseId, scenario: '', jurisdictionId: 'EG', jurisdictionNote: null });

const reply = (obj) => `Sure! Here it is:\n\`\`\`json\n${JSON.stringify(obj)}\n\`\`\`\nHope this helps {not json}`;

test('prompt carries case id, computed numbers, verdict and red lines', () => {
  const p = buildRealEstatePrompt({ caseId, answers, evaluation, jurisdiction: { id: 'EG', ar: 'مصر', en: 'Egypt' }, scenario: 'x', lang: 'ar' });
  assert.match(p, /RE-TEST1/);
  assert.match(p, /35%/);
  assert.match(p, /توقف/);
  assert.match(p, /عربون مطلوب قبل رؤية الأوراق/);
});

test('reply wrapped in chatter and braces inside strings parses', () => {
  const op = readSecondOpinion(reply({ caseId, agreesWithVerdict: false, challenge: 'a {brace} inside', extraRisks: [{ title: 't', detail: 'd' }] }), caseId);
  assert.equal(op.challenge, 'a {brace} inside');
  assert.equal(op.extraRisks.length, 1);
});

test('distinct error codes', () => {
  const code = (fn) => { try { fn(); } catch (e) { return e instanceof AiReplyError ? e.code : 'OTHER'; } return 'NONE'; };
  assert.equal(code(() => readSecondOpinion('', caseId)), 'EMPTY_INPUT');
  assert.equal(code(() => readSecondOpinion('no json here', caseId)), 'NO_JSON_FOUND');
  assert.equal(code(() => readSecondOpinion('{"caseId": oops}', caseId)), 'INVALID_JSON');
  assert.equal(code(() => readSecondOpinion(reply({ caseId: 'RE-OTHER', challenge: 'x' }), caseId)), 'CASE_MISMATCH');
  assert.equal(code(() => readSecondOpinion(reply({ caseId }), caseId)), 'NOTHING_USABLE');
});

test('non-string fields are dropped, not shown as [object Object]', () => {
  const op = readSecondOpinion(reply({ caseId, extraRisks: [{ title: { nested: 1 }, detail: 'd' }, { title: 'ok', detail: 'd' }] }), caseId);
  assert.deepEqual(op.extraRisks.map((r) => r.title), ['ok']);
});

test('AI saying "low risk" cannot upgrade a STOP', () => {
  const op = readSecondOpinion(reply({ caseId, agreesWithVerdict: false, challenge: 'looks fine to me', riskScore: 10 }), caseId);
  const merged = mergeSecondOpinion(sim, op);
  assert.equal(merged.riskScore, sim.riskScore);
  assert.deepEqual(merged.verdict, sim.verdict);
  assert.equal(merged.skillReport.status, 'stop');
  assert.equal(merged.skillReport.aiOpinion.agreesWithVerdict, false);
});

test('Reviewer finding — "false" as a string or a missing field is not shown as agreement', () => {
  for (const v of ['false', 'no', null, undefined]) {
    const op = readSecondOpinion(reply({ caseId, agreesWithVerdict: v, challenge: 'price 40% above market' }), caseId);
    assert.equal(op.agreesWithVerdict, null, String(v));
  }
});

test('readSecondOpinion & mergeSecondOpinion handle plain string arrays without blank items', () => {
  const op = readSecondOpinion(
    reply({
      caseId,
      agreesWithVerdict: true,
      challenge: 'Verify developer escrow status.',
      extraRisks: [
        'Hidden delay penalty: contract caps developer delay fee at 1%.',
        'Unregistered land title risk',
      ],
      questionsToAsk: [
        'Can I inspect the original ministerial decree?',
        'Is the handover date guaranteed in writing?',
      ],
      alternatives: [
        'Resale ready unit: avoids construction delay altogether.',
        'Rent and invest for 12 months',
      ],
    }),
    caseId
  );

  assert.equal(op.extraRisks.length, 2);
  assert.equal(op.extraRisks[0].title, 'Hidden delay penalty');
  assert.match(op.extraRisks[0].detail, /caps developer delay fee/);
  assert.equal(op.extraRisks[1].title, 'Unregistered land title risk');
  assert.equal(op.extraRisks[1].detail, '');

  assert.equal(op.questionsToAsk.length, 2);
  assert.equal(op.questionsToAsk[0].question, 'Can I inspect the original ministerial decree?');

  assert.equal(op.alternatives.length, 2);
  assert.equal(op.alternatives[0].title, 'Resale ready unit');
  assert.match(op.alternatives[0].detail, /avoids construction delay/);
  assert.equal(op.alternatives[1].title, 'Rent and invest for 12 months');

  const merged = mergeSecondOpinion(sim, op);
  assert.equal(merged.engineMode, 'skill_ai');
  assert.ok(merged.blackHoles.every((b) => b.title.ar.length > 0 && b.title.en.length > 0));
  assert.ok(merged.interrogation.every((q) => q.question.ar.length > 0));
  assert.ok(merged.alternatives.every((a) => a.title.ar.length > 0));
});

test('readSecondOpinion handles alternate key names (name/description, green_flag/red_flag, option/action)', () => {
  const op = readSecondOpinion(
    reply({
      caseId,
      agreesWithVerdict: false,
      challenge: 'Check tax arrears first.',
      extraRisks: [{ name: 'Unpaid Tax Lien', description: 'Transfers to buyer.', consequence: 'High cost' }],
      questionsToAsk: [{ q: 'Is tax clearance issued?', green_flag: 'Official receipt', red_flag: 'Verbal promise' }],
      alternatives: [{ option: 'Escrow Holdback', action: 'Hold 10% until clearance.' }],
    }),
    caseId
  );

  assert.equal(op.extraRisks[0].title, 'Unpaid Tax Lien');
  assert.equal(op.extraRisks[0].detail, 'Transfers to buyer.');
  assert.equal(op.extraRisks[0].impact, 'High cost');
  assert.equal(op.questionsToAsk[0].question, 'Is tax clearance issued?');
  assert.equal(op.questionsToAsk[0].greenFlag, 'Official receipt');
  assert.equal(op.questionsToAsk[0].redFlag, 'Verbal promise');
  assert.equal(op.alternatives[0].title, 'Escrow Holdback');
  assert.equal(op.alternatives[0].detail, 'Hold 10% until clearance.');
});
