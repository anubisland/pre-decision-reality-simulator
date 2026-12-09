// Life-moves verdict: the shared mechanism wired to this card's questions, calculators and rules.

import { computeMetrics } from './calculators.js';
import { visibleQuestions } from './questions.js';
import { RED_LINES, YELLOW_FLAGS } from './rules.js';
import { makeEvaluator } from '../shared/verdictCore.js';

export { STATUS } from '../shared/verdictCore.js';

export const evaluateLifeMoves = makeEvaluator({
  visibleQuestions,
  computeMetrics,
  redLines: RED_LINES,
  yellowFlags: YELLOW_FLAGS,
});
