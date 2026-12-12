import { test } from 'node:test';
import assert from 'node:assert/strict';
import { synthesizeOpinions } from '../src/skills/shared/verdictSynthesis.js';
import { STATUS } from '../src/skills/shared/verdictCore.js';

test('synthesizeOpinions returns null before AI second opinion is imported', () => {
  assert.equal(synthesizeOpinions({ status: STATUS.GO, aiOpinion: null }), null);
});

test('synthesizeOpinions: STOP + AI agrees -> aligned_stop (rose)', () => {
  const res = synthesizeOpinions({
    status: STATUS.STOP,
    aiOpinion: { agreesWithVerdict: true, extraRisks: [] },
  });
  assert.equal(res.agreementType, 'aligned_stop');
  assert.equal(res.tone, 'rose');
});

test('synthesizeOpinions: STOP + AI disagrees -> safety_override (hard red line never erased)', () => {
  const res = synthesizeOpinions({
    status: STATUS.STOP,
    aiOpinion: { agreesWithVerdict: false, challenge: 'Maybe okay', extraRisks: [] },
  });
  assert.equal(res.agreementType, 'safety_override');
  assert.equal(res.tone, 'rose');
});

test('synthesizeOpinions: GO + AI flags extra risks -> ai_caution (amber)', () => {
  const res = synthesizeOpinions({
    status: STATUS.GO,
    aiOpinion: { agreesWithVerdict: true, extraRisks: [{ title: 'Hidden clause' }] },
  });
  assert.equal(res.agreementType, 'ai_caution');
  assert.equal(res.tone, 'amber');
});

test('synthesizeOpinions: GO + AI agrees with no extra risks -> aligned_go (emerald)', () => {
  const res = synthesizeOpinions({
    status: STATUS.GO,
    aiOpinion: { agreesWithVerdict: true, extraRisks: [] },
  });
  assert.equal(res.agreementType, 'aligned_go');
  assert.equal(res.tone, 'emerald');
});
