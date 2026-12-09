// Turns a real-estate evaluation into the simulation object the dashboard,
// archive and compare views already understand, plus a `skillReport` block.

import { STATUS } from './verdict.js';

const bi = (ar, en) => ({ ar, en });
const pct = (x) => `${Math.round(x * 100)}%`;
const months = (x) => x.toFixed(1);

const VERDICTS = {
  [STATUS.STOP]: bi(
    'توقف: يوجد خط أحمر لا تعوّضه أي ميزة أخرى. لا تدفع ولا توقّع حتى يُحل كل بند بالأسفل.',
    'STOP: a red line is triggered that no other strength can offset. Do not pay or sign until each item below is resolved.'
  ),
  [STATUS.STOP_FOR_NOW]: bi(
    'توقف مؤقتاً: لا يوجد خط أحمر، لكن الإشارات التحذيرية كثيرة. عالج الشروط أولاً ثم أعد التقييم.',
    'STOP FOR NOW: no red line, but too many warning signs. Clear the conditions first, then re-run the check.'
  ),
  [STATUS.INCOMPLETE]: bi(
    'لا يمكن الحكم بعد: معلومات أساسية ناقصة. "لا أعرف" في الأوراق القانونية تُعتبر معلومة ناقصة وليست إجابة مطمئنة.',
    'CANNOT JUDGE YET: key information is missing. "I don\'t know" on legal papers counts as missing, not as reassuring.'
  ),
  [STATUS.GO_WITH_CONDITIONS]: bi(
    'امضِ بشروط: الصفقة ممكنة، بشرط إتمام كل شرط بالأسفل قبل التوقيع.',
    'GO WITH CONDITIONS: the deal can work, provided every condition below is met before signing.'
  ),
  [STATUS.GO]: bi(
    'امضِ: الأرقام والأوراق سليمة حسب ما أدخلته. راجع العقد النهائي مع محاميك قبل التوقيع.',
    'GO: the numbers and papers look sound based on your inputs. Have your lawyer check the final contract before signing.'
  ),
};

const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط قانوني', 'Legal condition'),
  property: bi('شرط خاص بالعقار', 'Property condition'),
  behaviour: bi('شرط سلوكي', 'Behavioural condition'),
};

const INTERROGATION = [
  { q: bi('باسم من الحساب الذي سأحوّل إليه؟', 'Whose name is on the receiving account?'),
    g: bi('حساب ضمان المشروع أو المالك المسجّل', 'Project escrow or the registered owner'),
    r: bi('حساب شخصي لوسيط أو "حوّل لي وأنا أسلّم"', "A broker's personal account, or \"send it to me and I'll pass it on\"") },
  { q: bi('هل أستطيع أخذ العقد لمحاميّ قبل أي دفع؟', 'Can I take the contract to my lawyer before paying anything?'),
    g: bi('طبعاً، خذ وقتك', 'Of course, take your time'),
    r: bi('العرض ينتهي اليوم / ادفع جدية حجز أولاً', 'The offer ends today / pay a reservation fee first') },
  { q: bi('ما المساحة الصافية المكتوبة في العقد؟', 'What net area is written in the contract?'),
    g: bi('رقم صافٍ محدد مع نسبة سماح صغيرة', 'A specific net figure with a small tolerance'),
    r: bi('المساحة إجمالية فقط', 'Only a gross figure') },
  { q: bi('ما كل الدفعات وتواريخها حتى الاستلام، بما فيها الصيانة والجراج؟', 'List every payment and date until handover, incl. maintenance and parking.'),
    g: bi('جدول مكتوب كامل', 'A full written schedule'),
    r: bi('"سنخبرك لاحقاً"', '"We\'ll tell you later"') },
  { q: bi('ما الغرامة على البائع أو المطور إن تأخر التسليم؟', 'What is the penalty on the seller/developer for late delivery?'),
    g: bi('نسبة شهرية مكتوبة', 'A written monthly percentage'),
    r: bi('لا يوجد / "لن نتأخر"', 'None / "we won\'t be late"') },
];

export function metricLines(m) {
  const lines = [];
  if (m.dti !== null) {
    // An unverified country cap is labelled as an estimate, never shown as settled fact.
    const est = m.dtiCap.verified ? bi('', '') : bi(' تقديري', ' estimate');
    lines.push(bi(`الأقساط من الدخل: ${Number.isFinite(m.dti) ? pct(m.dti) : 'لا يوجد دخل'} (الحد ${pct(m.dtiCap.value)}${est.ar})`, `Payments to income: ${Number.isFinite(m.dti) ? pct(m.dti) : 'no income'} (cap ${pct(m.dtiCap.value)}${est.en})`));
  }
  if (m.runwayMonths !== null) lines.push(bi(`الاحتياطي بعد الصفقة: ${months(m.runwayMonths)} شهر`, `Reserves after deal: ${months(m.runwayMonths)} months`));
  if (m.cashShortfall > 0) lines.push(bi(`عجز في السيولة المطلوبة الآن: ${Math.round(m.cashShortfall).toLocaleString()}`, `Cash shortfall now: ${Math.round(m.cashShortfall).toLocaleString()}`));
  if (m.effectiveRate !== null) lines.push(bi(`الفائدة المخفية في التقسيط: ${pct(m.effectiveRate)} سنوياً`, `Hidden installment rate: ${pct(m.effectiveRate)} a year`));
  if (m.area) lines.push(bi(`نسبة التحميل: ${pct(m.area.loading)}`, `Area loading: ${pct(m.area.loading)}`));
  m.dtiStress.forEach((s) => lines.push(bi(`لو انخفضت عملتك ${pct(s.devaluation)}: الأقساط ${pct(s.dti)} من دخلك`, `If your currency falls ${pct(s.devaluation)}: payments ${pct(s.dti)} of income`)));
  if (m.priceToRent) lines.push(bi(`السعر ÷ الإيجار السنوي: ${m.priceToRent.ratio.toFixed(1)} (أقل من 15 يميل للشراء، أكثر من 20 يميل للإيجار)`, `Price ÷ annual rent: ${m.priceToRent.ratio.toFixed(1)} (<15 favours buying, >20 favours renting)`));
  return lines;
}

export function toSimulation(evaluation, { caseId, scenario, jurisdictionId, jurisdictionNote }) {
  const { status, riskScore, redLines, yellowFlags, missing, metrics } = evaluation;

  const blackHoles = [
    ...redLines.map((r) => ({ title: r.title, detail: r.detail ? r.detail(metrics) : r.unlock, impact: bi('خط أحمر: توقف', 'Red line: stop') })),
    ...missing.map((q) => ({ title: q.question, detail: bi('معلومة أساسية ناقصة؛ احصل عليها قبل القرار.', 'Key information missing; get it before deciding.'), impact: bi('ناقص', 'Missing') })),
    ...yellowFlags.map((f) => ({ title: CATEGORY_TITLE[f.category], detail: f.condition, impact: bi('امضِ بشرط', 'Condition') })),
  ];

  // What to do next: unlock steps for red lines, otherwise the conditions to meet.
  const alternatives = redLines.length
    ? redLines.map((r) => ({ title: r.title, detail: r.unlock }))
    : yellowFlags.map((f) => ({ title: CATEGORY_TITLE[f.category], detail: f.condition }));
  if (!alternatives.length) {
    alternatives.push({ title: bi('الخطوة الأخيرة', 'Final step'), detail: bi('راجع العقد النهائي مع محامٍ مستقل قبل التوقيع.', 'Have an independent lawyer check the final contract before signing.') });
  }

  return {
    id: `sim_re_${caseId}`,
    createdAt: new Date().toISOString(),
    engineMode: 'skill',
    categoryId: 'real_estate',
    jurisdictionId,
    scenario: scenario || '',
    riskScore,
    initialRiskScore: riskScore,
    verdict: VERDICTS[status],
    jurisdictionNote,
    detectedTriggers: metricLines(metrics),
    blackHoles: blackHoles.length ? blackHoles : [{ title: bi('لا توجد مخاطر مكتشفة من إجاباتك', 'No risks detected from your answers'), detail: VERDICTS[STATUS.GO], impact: null }],
    interrogation: INTERROGATION.map(({ q, g, r }) => ({ question: q, greenFlag: g, redFlag: r })),
    alternatives,
    copilotAnalysis: null,
    skillReport: {
      caseId,
      status,
      redLineIds: redLines.map((r) => r.id),
      yellowFlagIds: yellowFlags.map((f) => f.id),
      missingIds: missing.map((q) => q.id),
      metricLines: metricLines(metrics),
      aiOpinion: null,
    },
  };
}
