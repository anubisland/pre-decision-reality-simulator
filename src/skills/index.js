// Registry of decision skills, one per card. A card with a skill uses the
// structured intake + rule-based verdict; other cards keep the classic scanner.
// To add a card: create src/skills/<card_id>/ with the same five pieces.

import { visibleQuestions, GROUPS } from './real_estate/questions.js';
import { evaluateRealEstate } from './real_estate/verdict.js';
import { toSimulation } from './real_estate/report.js';
import { buildRealEstatePrompt } from './real_estate/prompt.js';
import { readSecondOpinion, mergeSecondOpinion } from './shared/aiResponse.js';

const SKILLS = {
  real_estate: {
    groups: GROUPS,
    visibleQuestions,
    evaluate: evaluateRealEstate,
    toSimulation,
    buildPrompt: buildRealEstatePrompt,
  },
};

export const hasSkill = (categoryId) => Boolean(SKILLS[categoryId]);
export const getSkill = (categoryId) => SKILLS[categoryId];

const newCaseId = () => `RE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

/** Runs the skill and returns a dashboard-ready simulation; answers are kept for the bridge. */
export function runSkill(categoryId, answers, { scenario, jurisdictionId, jurisdictionNote }) {
  const skill = SKILLS[categoryId];
  const evaluation = skill.evaluate(answers, jurisdictionId);
  const sim = skill.toSimulation(evaluation, { caseId: newCaseId(), scenario, jurisdictionId, jurisdictionNote });
  return { ...sim, skillReport: { ...sim.skillReport, answers } };
}

/** Rebuilds the prompt from a saved simulation, so it also works from the archive. */
export function buildSkillPrompt(simulation, jurisdiction, lang) {
  const skill = SKILLS[simulation.categoryId];
  const { answers, caseId } = simulation.skillReport;
  const evaluation = skill.evaluate(answers, simulation.jurisdictionId);
  return skill.buildPrompt({ caseId, answers, evaluation, jurisdiction, scenario: simulation.scenario, lang });
}

/** Throws AiReplyError with a code on a bad reply. */
export function importSkillReply(simulation, rawText) {
  const opinion = readSecondOpinion(rawText, simulation.skillReport.caseId);
  return mergeSecondOpinion(simulation, opinion);
}
