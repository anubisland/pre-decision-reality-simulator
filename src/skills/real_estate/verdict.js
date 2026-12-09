// Real-estate verdict: the shared mechanism (shared/verdictCore.js) wired to this
// card's questions, calculators and rules (research.md §7).

import { computeMetrics } from './calculators.js';
import { visibleQuestions } from './questions.js';
import { RED_LINES, YELLOW_FLAGS } from './rules.js';
import { makeEvaluator, missingInputs as coreMissing, pruneHidden as corePrune } from '../shared/verdictCore.js';

export { STATUS } from '../shared/verdictCore.js';

export const missingInputs = (answers, j) => coreMissing(visibleQuestions(answers, j), answers);
export const pruneHidden = (answers, j) => corePrune(answers, visibleQuestions(answers, j));

export const evaluateRealEstate = makeEvaluator({
  visibleQuestions,
  computeMetrics,
  redLines: RED_LINES,
  yellowFlags: YELLOW_FLAGS,
});
