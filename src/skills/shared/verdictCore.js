// The verdict mechanism shared by every skill (research.md §7 of each card):
// red lines win; then missing or impossible inputs; then yellow flags.
// A red line with `severity: 'hold'` marks something fixable (a missing visa, no lawyer yet):
// it gives STOP FOR NOW instead of STOP. Scams and illegal steps stay hard red lines.
// A skill supplies its own questions, calculators and rules.

export const STATUS = {
  STOP: 'stop',
  STOP_FOR_NOW: 'stop_for_now',
  INCOMPLETE: 'incomplete',
  GO_WITH_CONDITIONS: 'go_with_conditions',
  GO: 'go',
};

const FLAG_WEIGHT = { financial: 12, legal: 10, property: 6, behaviour: 4 };

// Blank or whitespace-only counts as empty (Number(' ') would otherwise read as 0).
export const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

/** A number answer that cannot be right: negative, not a number, zero where it must be
 *  positive, not whole where it must be (`integer`), above a fixed `max`, or above another
 *  answer it must not exceed (`notAbove`).
 *  Counts as missing. */
function isInvalidNumber(q, answers) {
  if (q.type !== 'number' || isEmpty(answers[q.id])) return false;
  const v = Number(answers[q.id]);
  if (Number.isNaN(v) || v < 0 || (q.positive && v === 0) || (q.integer && !Number.isInteger(v)) || (q.max !== undefined && v > q.max)) return true;
  const limit = q.notAbove ? Number(answers[q.notAbove]) : NaN;
  return limit > 0 && v > limit;
}

/** Blocking questions that are unanswered or "unknown", plus any invalid number. */
export function missingInputs(visible, answers) {
  return visible.filter(
    (q) => (q.blocking && (isEmpty(answers[q.id]) || answers[q.id] === 'unknown')) || isInvalidNumber(q, answers)
  );
}

/** Drops answers to questions hidden on this path (e.g. left over after switching type). */
export function pruneHidden(answers, visible) {
  const ids = new Set(visible.map((q) => q.id));
  return Object.fromEntries(Object.entries(answers).filter(([id]) => ids.has(id)));
}

function scoreFrom(status, redLines, yellowFlags) {
  if (status === STATUS.STOP) return Math.min(85 + redLines.length * 3, 98);
  if (status === STATUS.INCOMPLETE) return 50;
  const raw = 20 + yellowFlags.reduce((s, f) => s + FLAG_WEIGHT[f.category], 0);
  const score = Math.min(raw, 80);
  return status === STATUS.STOP_FOR_NOW ? Math.max(score, 72) : score;
}

/**
 * Builds a skill's evaluate(answers, jurisdictionId) from its parts.
 * visibleQuestions(answers, j) → questions on this path; computeMetrics(answers, j) → metrics;
 * redLines / yellowFlags → [{ id, test(answers, metrics), ... }].
 */
export function makeEvaluator({ visibleQuestions, computeMetrics, redLines, yellowFlags }) {
  return function evaluate(rawAnswers, jurisdictionId) {
    const answers = pruneHidden(rawAnswers, visibleQuestions(rawAnswers, jurisdictionId));
    const metrics = computeMetrics(answers, jurisdictionId);
    const reds = redLines.filter((r) => r.test(answers, metrics));
    const hardReds = reds.filter((r) => r.severity !== 'hold');
    const flags = yellowFlags.filter((f) => f.test(answers, metrics));
    const missing = missingInputs(visibleQuestions(answers, jurisdictionId), answers);
    const financialFlags = flags.filter((f) => f.category === 'financial').length;

    let status;
    if (hardReds.length > 0) status = STATUS.STOP;
    else if (reds.length > 0) status = STATUS.STOP_FOR_NOW;
    else if (missing.length > 0) status = STATUS.INCOMPLETE;
    else if (flags.length >= 4 || financialFlags >= 2) status = STATUS.STOP_FOR_NOW;
    else if (flags.length > 0) status = STATUS.GO_WITH_CONDITIONS;
    else status = STATUS.GO;

    return { status, riskScore: scoreFrom(status, reds, flags), redLines: reds, yellowFlags: flags, missing, metrics, answers };
  };
}
