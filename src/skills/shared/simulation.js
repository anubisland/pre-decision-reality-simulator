// Turns any skill evaluation into the simulation object the dashboard, archive and
// compare views already understand, plus a `skillReport` block for the bridge.

import { STATUS } from './verdictCore.js';

export const bi = (ar, en) => ({ ar, en });

const VERDICTS = {
  [STATUS.STOP]: bi(
    'توقف: يوجد خط أحمر لا تعوّضه أي ميزة أخرى. لا تدفع ولا توقّع حتى يُحل كل بند بالأسفل.',
    'STOP: a red line is triggered that no other strength can offset. Do not pay or sign until each item below is resolved.'
  ),
  [STATUS.STOP_FOR_NOW]: bi(
    'توقف مؤقتاً: لا يوجد خط أحمر، لكن الإشارات التحذيرية كثيرة. عالج الشروط أولاً ثم أعد التقييم.',
    'STOP FOR NOW: no red line, but too many warning signs. Clear the conditions first, then re-run the check.'
  ),
  // A fixable ('hold') red line: stop for now, but nothing here is a scam or a dead end.
  HOLD: bi(
    'توقف مؤقتاً: هناك ما يجب إصلاحه أولاً (بالأسفل). كله قابل للإصلاح، فأعد التقييم بعدها.',
    'STOP FOR NOW: something must be fixed first (below). All of it can be fixed; re-run the check afterwards.'
  ),
  [STATUS.INCOMPLETE]: bi(
    'لا يمكن الحكم بعد: معلومات أساسية ناقصة. "لا أعرف" في الأمور القانونية تُعتبر معلومة ناقصة وليست إجابة مطمئنة.',
    'CANNOT JUDGE YET: key information is missing. "I don\'t know" on legal points counts as missing, not as reassuring.'
  ),
  [STATUS.GO_WITH_CONDITIONS]: bi(
    'امضِ بشروط: القرار ممكن، بشرط إتمام كل شرط بالأسفل قبل التوقيع.',
    'GO WITH CONDITIONS: this can work, provided every condition below is met before signing.'
  ),
  [STATUS.GO]: bi(
    'امضِ: الأرقام والشروط سليمة حسب ما أدخلته. راجع النص النهائي قبل التوقيع.',
    'GO: the numbers and terms look sound based on your inputs. Check the final text before signing.'
  ),
};

/**
 * @param evaluation   result of a skill's evaluate()
 * @param skill        { categoryId, idPrefix, categoryTitles, interrogation, metricLines, finalStep }
 * @param ctx          { caseId, scenario, jurisdictionId, jurisdictionNote }
 */
export function buildSimulation(evaluation, skill, { caseId, scenario, jurisdictionId, jurisdictionNote }) {
  const { status, riskScore, redLines, yellowFlags, missing, metrics } = evaluation;
  const lines = skill.metricLines(metrics);
  const flagTitle = (f) => skill.categoryTitles[f.category];
  const custom = skill.wording?.(status, evaluation.answers) ?? null;
  const baseVerdict = status === STATUS.STOP_FOR_NOW && redLines.length > 0 ? VERDICTS.HOLD : VERDICTS[status];
  const verdict = custom?.verdict ?? baseVerdict;
  // Readiness wording avoids "go" on conditions too.
  const conditionLabel = custom ? bi('مطلوب أولاً', 'Needed first') : bi('امضِ بشرط', 'Condition');

  const blackHoles = [
    ...redLines.map((r) => ({
      title: r.title,
      detail: r.detail ? r.detail(metrics) : r.unlock,
      impact: r.severity === 'hold' ? bi('توقف حتى تُصلح هذا', 'Stop until this is fixed') : bi('خط أحمر: توقف', 'Red line: stop'),
    })),
    ...missing.map((q) => ({ title: q.question, detail: bi('معلومة أساسية ناقصة أو غير صحيحة؛ صحّحها قبل القرار.', 'Key information missing or invalid; fix it before deciding.'), impact: bi('ناقص', 'Missing') })),
    ...yellowFlags.map((f) => ({ title: flagTitle(f), detail: f.condition, impact: conditionLabel })),
  ];

  // What to do next: unlock steps for red lines, otherwise the conditions to meet.
  const alternatives = redLines.length
    ? redLines.map((r) => ({ title: r.title, detail: r.unlock }))
    : yellowFlags.map((f) => ({ title: flagTitle(f), detail: f.condition }));
  if (!alternatives.length) alternatives.push({ title: bi('الخطوة الأخيرة', 'Final step'), detail: skill.finalStep });

  return {
    id: `sim_${skill.idPrefix}_${caseId}`,
    createdAt: new Date().toISOString(),
    engineMode: 'skill',
    categoryId: skill.categoryId,
    jurisdictionId,
    scenario: scenario || '',
    riskScore,
    initialRiskScore: riskScore,
    // A skill may word some decisions as readiness ("not ready yet") instead of go / stop.
    verdict,
    jurisdictionNote,
    detectedTriggers: lines,
    blackHoles: blackHoles.length ? blackHoles : [{ title: bi('لا توجد مخاطر مكتشفة من إجاباتك', 'No risks detected from your answers'), detail: verdict, impact: null }],
    interrogation: skill.interrogation.map(({ q, g, r }) => ({ question: q, greenFlag: g, redFlag: r })),
    alternatives,
    copilotAnalysis: null,
    skillReport: {
      caseId,
      status,
      redLineIds: redLines.map((r) => r.id),
      yellowFlagIds: yellowFlags.map((f) => f.id),
      missingIds: missing.map((q) => q.id),
      metricLines: lines,
      statusLabel: custom?.label ?? null,
      aiOpinion: null,
    },
  };
}
