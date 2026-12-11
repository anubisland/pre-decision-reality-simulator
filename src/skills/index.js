// Registry of decision skills, one per card. A card with a skill uses the
// structured intake + rule-based verdict; other cards keep the classic scanner.
// To add a card: create src/skills/<card_id>/ with questions, calculators, rules,
// verdict and report, then add one entry below.

import * as realEstateQ from './real_estate/questions.js';
import { evaluateRealEstate } from './real_estate/verdict.js';
import { toSimulation as realEstateSimulation } from './real_estate/report.js';
import { buildRealEstatePrompt } from './real_estate/prompt.js';
import * as contractsQ from './contracts/questions.js';
import { evaluateContracts } from './contracts/verdict.js';
import { toSimulation as contractsSimulation, buildContractsPrompt } from './contracts/report.js';
import * as vehiclesQ from './vehicles/questions.js';
import { evaluateVehicles } from './vehicles/verdict.js';
import { toSimulation as vehiclesSimulation, buildVehiclesPrompt } from './vehicles/report.js';
import * as businessQ from './business/questions.js';
import { evaluateBusiness } from './business/verdict.js';
import { toSimulation as businessSimulation, buildBusinessPrompt } from './business/report.js';
import * as careerQ from './career/questions.js';
import { evaluateCareer } from './career/verdict.js';
import { toSimulation as careerSimulation, buildCareerPrompt } from './career/report.js';
import * as educationQ from './education/questions.js';
import { evaluateEducation } from './education/verdict.js';
import { toSimulation as educationSimulation, buildEducationPrompt } from './education/report.js';
import * as lifeMovesQ from './life_moves/questions.js';
import { evaluateLifeMoves } from './life_moves/verdict.js';
import { toSimulation as lifeMovesSimulation, buildLifeMovesPrompt } from './life_moves/report.js';
import * as medicalQ from './medical/questions.js';
import { evaluateMedical } from './medical/verdict.js';
import { toSimulation as medicalSimulation, buildMedicalPrompt } from './medical/report.js';
import { readSecondOpinion, mergeSecondOpinion } from './shared/aiResponse.js';

const SKILLS = {
  real_estate: {
    casePrefix: 'RE',
    title: { ar: 'فحص القرار العقاري', en: 'Property decision check' },
    groups: realEstateQ.GROUPS,
    visibleQuestions: realEstateQ.visibleQuestions,
    evaluate: evaluateRealEstate,
    toSimulation: realEstateSimulation,
    buildPrompt: buildRealEstatePrompt,
  },
  contracts: {
    casePrefix: 'CT',
    title: { ar: 'فحص الالتزام المالي', en: 'Financial commitment check' },
    groups: contractsQ.GROUPS,
    visibleQuestions: contractsQ.visibleQuestions,
    evaluate: evaluateContracts,
    toSimulation: contractsSimulation,
    buildPrompt: buildContractsPrompt,
  },
  vehicles: {
    casePrefix: 'VE',
    title: { ar: 'فحص قرار المركبة', en: 'Vehicle decision check' },
    groups: vehiclesQ.GROUPS,
    visibleQuestions: vehiclesQ.visibleQuestions,
    evaluate: evaluateVehicles,
    toSimulation: vehiclesSimulation,
    buildPrompt: buildVehiclesPrompt,
  },
  business: {
    casePrefix: 'BZ',
    title: { ar: 'فحص قرار المشروع أو الاستثمار', en: 'Business or investment check' },
    groups: businessQ.GROUPS,
    visibleQuestions: businessQ.visibleQuestions,
    evaluate: evaluateBusiness,
    toSimulation: businessSimulation,
    buildPrompt: buildBusinessPrompt,
  },
  career: {
    casePrefix: 'CR',
    title: { ar: 'فحص القرار المهني', en: 'Career decision check' },
    groups: careerQ.GROUPS,
    visibleQuestions: careerQ.visibleQuestions,
    evaluate: evaluateCareer,
    toSimulation: careerSimulation,
    buildPrompt: buildCareerPrompt,
  },
  education: {
    casePrefix: 'ED',
    title: { ar: 'فحص القرار التعليمي', en: 'Education decision check' },
    groups: educationQ.GROUPS,
    visibleQuestions: educationQ.visibleQuestions,
    evaluate: evaluateEducation,
    toSimulation: educationSimulation,
    buildPrompt: buildEducationPrompt,
  },
  life_moves: {
    casePrefix: 'LM',
    title: { ar: 'فحص الاستعداد للقرار الحياتي', en: 'Life decision readiness check' },
    groups: lifeMovesQ.GROUPS,
    visibleQuestions: lifeMovesQ.visibleQuestions,
    evaluate: evaluateLifeMoves,
    toSimulation: lifeMovesSimulation,
    buildPrompt: buildLifeMovesPrompt,
  },
  medical: {
    casePrefix: 'MD',
    title: { ar: 'فحص الاستعداد للقرار الصحي', en: 'Health decision readiness check' },
    groups: medicalQ.GROUPS,
    visibleQuestions: medicalQ.visibleQuestions,
    evaluate: evaluateMedical,
    toSimulation: medicalSimulation,
    buildPrompt: buildMedicalPrompt,
  },
};

export const hasSkill = (categoryId) => Boolean(SKILLS[categoryId]);
export const getSkill = (categoryId) => SKILLS[categoryId];

const newCaseId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

/** Runs the skill and returns a dashboard-ready simulation; answers, extraData and attachedFileNames are kept for the bridge. */
export function runSkill(categoryId, answers, { scenario, extraData = '', attachedFileNames = [], jurisdictionId, jurisdictionNote }) {
  const skill = SKILLS[categoryId];
  const evaluation = skill.evaluate(answers, jurisdictionId);
  const caseId = newCaseId(skill.casePrefix);
  const sim = skill.toSimulation(evaluation, { caseId, scenario, jurisdictionId, jurisdictionNote });
  return {
    ...sim,
    extraData,
    attachedFileNames: Array.isArray(attachedFileNames) ? attachedFileNames.filter(Boolean) : [],
    skillReport: { ...sim.skillReport, answers },
  };
}

/** Rebuilds the prompt from a saved simulation, so it also works from the archive. */
export function buildSkillPrompt(simulation, jurisdiction, lang, { extraData = '', attachedFileNames = [] } = {}) {
  const skill = SKILLS[simulation.categoryId];
  const { answers, caseId } = simulation.skillReport;
  const evaluation = skill.evaluate(answers, simulation.jurisdictionId);
  const resolvedExtra = simulation.extraData || extraData || '';
  const resolvedAttachments =
    Array.isArray(simulation.attachedFileNames) && simulation.attachedFileNames.length > 0
      ? simulation.attachedFileNames
      : Array.isArray(attachedFileNames)
      ? attachedFileNames
      : [];
  return skill.buildPrompt({
    caseId,
    answers,
    evaluation,
    jurisdiction,
    scenario: simulation.scenario,
    extraData: resolvedExtra,
    attachedFileNames: resolvedAttachments,
    lang,
  });
}

/** Throws AiReplyError with a code on a bad reply. */
export function importSkillReply(simulation, rawText) {
  const opinion = readSecondOpinion(rawText, simulation.skillReport.caseId);
  return mergeSecondOpinion(simulation, opinion);
}
