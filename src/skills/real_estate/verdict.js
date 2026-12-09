// Combines answers, calculators and rules into one verdict (research.md §7).
// Order: red lines win; then missing blocking inputs; then yellow flags.

import { computeMetrics } from './calculators.js';
import { visibleQuestions } from './questions.js';
import { RED_LINES, YELLOW_FLAGS } from './rules.js';

export const STATUS = {
  STOP: 'stop',
  STOP_FOR_NOW: 'stop_for_now',
  INCOMPLETE: 'incomplete',
  GO_WITH_CONDITIONS: 'go_with_conditions',
  GO: 'go',
};

const FLAG_WEIGHT = { financial: 12, legal: 10, property: 6, behaviour: 4 };

const isEmpty = (v) => v === undefined || v === null || v === '';

/** A number answer that cannot be right: negative, not a number, zero where it must be positive,
 *  or a down payment above the price. Such answers count as missing rather than silently passing. */
function isInvalidNumber(q, answers) {
  if (q.type !== 'number' || isEmpty(answers[q.id])) return false;
  const v = Number(answers[q.id]);
  if (Number.isNaN(v) || v < 0 || (q.positive && v === 0)) return true;
  return q.id === 'down_payment' && Number(answers.price) > 0 && v > Number(answers.price);
}

/** Blocking questions that are unanswered or "unknown", plus any invalid number. */
export function missingInputs(answers, jurisdictionId) {
  return visibleQuestions(answers, jurisdictionId).filter(
    (q) => (q.blocking && (isEmpty(answers[q.id]) || answers[q.id] === 'unknown')) || isInvalidNumber(q, answers)
  );
}

function scoreFrom(status, redLines, yellowFlags) {
  if (status === STATUS.STOP) return Math.min(85 + redLines.length * 3, 98);
  if (status === STATUS.INCOMPLETE) return 50;
  const raw = 20 + yellowFlags.reduce((s, f) => s + FLAG_WEIGHT[f.category], 0);
  const score = Math.min(raw, 80);
  return status === STATUS.STOP_FOR_NOW ? Math.max(score, 72) : score;
}

/** Drops answers to questions hidden on this path (e.g. left over after switching rent → buy). */
export function pruneHidden(answers, jurisdictionId) {
  const visible = new Set(visibleQuestions(answers, jurisdictionId).map((q) => q.id));
  return Object.fromEntries(Object.entries(answers).filter(([id]) => visible.has(id)));
}

export function evaluateRealEstate(rawAnswers, jurisdictionId) {
  const answers = pruneHidden(rawAnswers, jurisdictionId);
  const metrics = computeMetrics(answers, jurisdictionId);
  const redLines = RED_LINES.filter((r) => r.test(answers, metrics));
  const yellowFlags = YELLOW_FLAGS.filter((f) => f.test(answers, metrics));
  const missing = missingInputs(answers, jurisdictionId);
  const financialFlags = yellowFlags.filter((f) => f.category === 'financial').length;

  let status;
  if (redLines.length > 0) status = STATUS.STOP;
  else if (missing.length > 0) status = STATUS.INCOMPLETE;
  else if (yellowFlags.length >= 4 || financialFlags >= 2) status = STATUS.STOP_FOR_NOW;
  else if (yellowFlags.length > 0) status = STATUS.GO_WITH_CONDITIONS;
  else status = STATUS.GO;

  return {
    status,
    riskScore: scoreFrom(status, redLines, yellowFlags),
    redLines,
    yellowFlags,
    missing,
    metrics,
  };
}
