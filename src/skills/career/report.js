// Career report content (metric lines, questions to ask, condition titles) and the
// second-opinion prompt. Layouts are shared: shared/simulation.js and shared/prompt.js.

import { bi, buildSimulation } from '../shared/simulation.js';
import { buildPromptText } from '../shared/prompt.js';
import { visibleQuestions } from './questions.js';

const pct = (x) => (Number.isFinite(x) ? `${x >= 0 ? '+' : ''}${Math.round(x * 100)}%` : '∞');
const money = (x) => Math.round(x).toLocaleString();

const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط في العقد', 'Contract condition'),
  behaviour: bi('شرط سلوكي', 'Behavioural condition'),
};

const INTERROGATION = [
  { q: bi('هل يمكنني الحصول على العرض كاملاً مكتوباً (الراتب، البدلات، المكافأة، التأمين، التجربة، الإخطار)؟', 'Can I have the full offer in writing (pay, allowances, bonus, insurance, probation, notice)?'),
    g: bi('خطاب عرض رسمي خلال أيام', 'A formal offer letter within days'),
    r: bi('"سنكتبه بعد أن تبدأ"', '"We\'ll write it up after you start"') },
  { q: bi('كيف تُحسب المكافأة، وكم صُرف منها فعلاً للموظفين العام الماضي؟', 'How is the bonus decided, and how much was actually paid last year?'),
    g: bi('معادلة مكتوبة وأرقام فعلية', 'A written formula and real figures'),
    r: bi('"حسب الأداء" بلا تفاصيل', '"Depends on performance" with no detail') },
  { q: bi('هل ستُسجَّل في التأمينات الاجتماعية من أول يوم؟', 'Will I be registered for social insurance from day one?'),
    g: bi('نعم، وسأرى التسجيل', 'Yes, and I will see the registration'),
    r: bi('"بعد فترة التجربة"', '"After probation"') },
  { q: bi('لماذا تركها الموظف السابق؟ وهل تأخرت الرواتب في السنة الأخيرة؟', 'Why did the last person leave, and were salaries late this past year?'),
    g: bi('إجابة واضحة', 'A clear answer'),
    r: bi('تهرّب من السؤال', 'Evasion') },
  { q: bi('ما شروط الخروج: مدة الإخطار، أي غرامة، وعدم المنافسة؟', 'What are the exit terms: notice, any penalty, non-compete?'),
    g: bi('شروط معتدلة مكتوبة', 'Moderate written terms'),
    r: bi('غرامة كبيرة أو عدم منافسة واسع', 'A large penalty or a broad non-compete') },
];

export function metricLines(m) {
  const lines = [];
  if (m.curPackage !== null && m.offPackage !== null) {
    lines.push(bi(`الدخل الشهري الكامل: الحالي ${money(m.curPackage)} مقابل المعروض ${money(m.offPackage)}`, `Full monthly package: current ${money(m.curPackage)} vs offered ${money(m.offPackage)}`));
    lines.push(bi(`الزيادة في الراتب الأساسي ${pct(m.headlineRaise)}، والزيادة الحقيقية في الدخل الكامل ${pct(m.realRaise)}`, `Base-pay raise ${pct(m.headlineRaise)}; real raise on the full package ${pct(m.realRaise)}`));
  }
  if (m.resignForfeit && m.resignForfeit.lost > 0) {
    lines.push(bi(`بالاستقالة الآن تخسر حوالي ${money(m.resignForfeit.lost)} من مكافأة نهاية الخدمة`, `Resigning now forfeits about ${money(m.resignForfeit.lost)} of end-of-service pay`));
    if (m.resignForfeit.monthsToNextTier !== null) lines.push(bi(`الشريحة الأعلى بعد ${m.resignForfeit.monthsToNextTier} شهر`, `The next tier is ${m.resignForfeit.monthsToNextTier} months away`));
  }
  if (m.runwayMonths !== null) lines.push(bi(`مدخراتك تكفي ${m.runwayMonths.toFixed(1)} شهر، والبحث عن عمل يستغرق عادة حوالي ${m.searchMonths} أشهر`, `Savings last ${m.runwayMonths.toFixed(1)} months; a job search usually takes about ${m.searchMonths}`));
  if (m.statutoryFloor !== null) lines.push(bi(`الحد الأدنى القانوني التقريبي: ${money(m.statutoryFloor)} (تقدير، دون الإخطار والإجازات)`, `Approximate legal minimum: ${money(m.statutoryFloor)} (estimate, excluding notice and leave)`));
  if (m.retrainBreakEvenMonths !== null) lines.push(bi(`تسترد تكلفة التأهيل خلال ${Number.isFinite(m.retrainBreakEvenMonths) ? Math.ceil(m.retrainBreakEvenMonths) + ' شهر' : 'أبداً بهذه الأرقام'}`, `Retraining pays back in ${Number.isFinite(m.retrainBreakEvenMonths) ? Math.ceil(m.retrainBreakEvenMonths) + ' months' : 'never, at these figures'}`));
  return lines;
}

const SKILL = {
  categoryId: 'career',
  idPrefix: 'cr',
  categoryTitles: CATEGORY_TITLE,
  interrogation: INTERROGATION,
  metricLines,
  finalStep: bi('احصل على كل شيء مكتوباً قبل أن تستقيل من عملك الحالي.', 'Get everything in writing before you resign from your current job.'),
};

export const toSimulation = (evaluation, ctx) => buildSimulation(evaluation, SKILL, ctx);

const intro = {
  ar: 'أنت مراجع ثانٍ لقرار مهني (عرض عمل، استقالة، سفر للعمل، أو حزمة إنهاء خدمة). برنامج "محاكي ما قبل القرار" حسب الأرقام وأصدر حكماً بقواعد ثابتة. مهمتك ليست إعادة الحساب، بل اكتشاف ما فات القواعد.',
  en: 'You are a second reviewer of a career decision (job offer, resignation, job abroad, or redundancy package). The "Pre-Decision Simulator" app has already computed the numbers and issued a rule-based verdict. Your job is not to recompute, but to find what the rules missed.',
};

const tasks = () => ({
  ar: `المطلوب (مع التركيز أولاً وقبل كل شيء على جوهر القرار المهني وقصة المستخدم وعرض العمل/المرفقات):
1. ركّز على طبيعة الدور وبيئة العمل ومخاطر المسار المهني في قصة المستخدم أولاً (ولا تكرر أسئلة روتينية غير مرتبطة بقلقه الحقيقي). ناقش حكمنا: أقوى حجة ضده، وأي أرقام تبدو غير منطقية.
2. إن لصق المستخدم عقد العمل أو خطاب العرض أو أرفق مستندات فراجعها بدقة: التجربة، الإخطار، عدم المنافسة، الغرامات، المكافأة، الحقوق القانونية في هذه الدولة.
3. هل الراتب والمزايا المعروضة منطقية لهذه الوظيفة في هذه الدولة الآن؟ (اذكر أن معلوماتك قد تكون قديمة.)
4. نص تفاوض قصير ومهذب يستخدمه المستخدم لتحسين العرض أو تثبيت الوعود كتابياً.
5. علامات نصب توظيف أو فخاخ خفية في هذا العرض إن وجدت.
6. اذكر أي قانون عمل تعتقد أنه تغيّر.
قيود: لا تخترع قوانين أو أرقاماً، وقل "يحتاج تحقق من محامي عمل" عند الشك. اكتب بالعربية.`,
  en: `Tasks (focus FIRST and foremost on the user's actual career situation, story, and any pasted/attached offer or contract):
1. Focus first on the core role, work environment, and career-path risks in the user's story (avoid generic boilerplate unrelated to their real concern). Challenge our verdict: the strongest argument against it, and any figures that look implausible.
2. If the user pasted the contract, offer letter, or attached documents, review them closely: probation, notice, non-compete, penalties, bonus, statutory rights in this country.
3. Is the offered compensation plausible for this role in this country now? (Say your data may be dated.)
4. A short, polite negotiation script the user can use to improve the offer or get verbal promises in writing.
5. Any job-scam signs or hidden traps in this offer.
6. Name any labour law you believe has changed.
Constraints: do not invent laws or numbers; say "needs an employment lawyer to verify" when unsure. Answer in English.`,
});

export const buildCareerPrompt = (ctx) => buildPromptText({ visibleQuestions, metricLines, intro, tasks, portals: [] }, ctx);
