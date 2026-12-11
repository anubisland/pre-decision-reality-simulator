// Life-moves report content (metric lines, questions, condition titles, readiness wording)
// and the second-opinion prompt. Layouts are shared: shared/simulation.js and shared/prompt.js.

import { bi, buildSimulation } from '../shared/simulation.js';
import { buildPromptText } from '../shared/prompt.js';
import { STATUS } from '../shared/verdictCore.js';
import { visibleQuestions } from './questions.js';

const pct = (x) => `${Math.round(x * 100)}%`;
const months = (x) => (Number.isFinite(x) ? x.toFixed(1) : '∞');
const money = (x) => Math.round(x).toLocaleString();

const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط قانوني', 'Legal condition'),
  property: bi('شرط عملي', 'Practical condition'),
  behaviour: bi('شرط أسري', 'Family condition'),
};

const INTERROGATION = [
  { q: bi('ما رقم ترخيص المستشار، وأين أتحقق منه في السجل الرسمي؟', "What is the consultant's licence number, and where do I check it on the official register?"),
    g: bi('رقم أجده بنفسي على موقع حكومي', 'A number I find myself on a government site'),
    r: bi('"نحن نضمن لك التأشيرة"', '"We guarantee your visa"') },
  { q: bi('ما وضع إقامة أفراد أسرتي، ومتى يمكنهم اللحاق بي؟', 'What residence status will my family have, and when can they join me?'),
    g: bi('مسار مكتوب بشروط واضحة', 'A written route with clear conditions'),
    r: bi('"سنرتبها لاحقاً"', '"We will sort it out later"') },
  { q: bi('كم تكلف المعيشة فعلاً هناك (سكن، مدارس، تأمين صحي)؟', 'What does living there really cost (housing, schools, health cover)?'),
    g: bi('أرقام من أشخاص يعيشون هناك الآن', 'Figures from people living there now'),
    r: bi('تقدير عام من إعلان', 'A general estimate from an ad') },
  { q: bi('ماذا يحدث لحقوقي وحقوق الأبناء (الحضانة، النفقة، السكن) في هذا الاتفاق؟', "What happens to my and the children's rights (custody, maintenance, housing) under this agreement?"),
    g: bi('محامٍ يشرحها لي قبل التوقيع', 'A lawyer explains them before I sign'),
    r: bi('"وقّع الآن وسنتفاهم"', '"Sign now and we will sort it out"') },
  { q: bi('إن لم ينجح الأمر، كم يكلفني التراجع؟', 'If it does not work out, what does undoing it cost me?'),
    g: bi('خطة رجوع واضحة ومحسوبة', 'A clear, costed way back'),
    r: bi('لا خطة', 'No plan') },
];

// Personal decisions are worded as readiness, never as approval or refusal of the decision itself.
const READINESS = {
  [STATUS.GO]: { label: bi('مستعد', 'Ready'), verdict: bi('أنت مستعد مالياً وعملياً حسب ما أدخلته.', 'You look financially and practically ready, based on your answers.') },
  [STATUS.GO_WITH_CONDITIONS]: { label: bi('مستعد بشروط', 'Ready, with conditions'), verdict: bi('أنت قريب من الاستعداد؛ أكمل الشروط بالأسفل أولاً.', 'You are close to ready; complete the conditions below first.') },
  [STATUS.STOP_FOR_NOW]: { label: bi('لست مستعداً بعد', 'Not ready yet'), verdict: bi('لست مستعداً بعد؛ هذا ما ينقصك، وكله قابل للإصلاح.', 'Not ready yet; here is what is missing, and all of it can be fixed.') },
  [STATUS.STOP]: { label: bi('لست مستعداً بعد', 'Not ready yet'), verdict: bi('لست مستعداً بعد؛ عالج البنود بالأسفل قبل أي خطوة.', 'Not ready yet; deal with the items below before any step.') },
  [STATUS.INCOMPLETE]: { label: bi('معلومات ناقصة', 'Missing information'), verdict: bi('نحتاج معلومات أكثر قبل تقييم استعدادك.', 'We need more information before assessing your readiness.') },
};
const PERSONAL = ['marriage', 'divorce', 'child', 'elder_care'];
const wording = (status, answers) => (PERSONAL.includes(answers?.subtype) ? READINESS[status] : null);

export function metricLines(m) {
  const lines = [];
  if (m.runwayMonths !== undefined && m.runwayMonths !== null) lines.push(bi(`مدخراتك تكفي ${months(m.runwayMonths)} شهر في المكان الجديد (بدون دخل غير مضمون)`, `Savings last ${months(m.runwayMonths)} months at the destination (excluding unsecured income)`));
  if (m.surplusNow !== undefined && m.surplusNow !== null && m.surplusAfter !== null) lines.push(bi(`ما يتبقى شهرياً: الآن ${money(m.surplusNow)}، وبعد الانتقال ${money(m.surplusAfter)}`, `Monthly surplus: now ${money(m.surplusNow)}, after the move ${money(m.surplusAfter)}`));
  if (m.canadaMinimum) lines.push(bi(`الحد الرسمي لإثبات المدخرات في كندا لحجم أسرتك: ${money(m.canadaMinimum)} دولار كندي`, `Canada's official proof of funds for your family size: CAD ${money(m.canadaMinimum)}`));
  if (m.weddingMonths !== undefined && m.weddingMonths !== null) lines.push(bi(`تكلفة الزواج = ${m.weddingMonths.toFixed(1)} شهر من دخل الأسرة`, `The marriage costs ${m.weddingMonths.toFixed(1)} months of household income`));
  if (m.paymentShare !== undefined && m.paymentShare !== null) lines.push(bi(`الأقساط بعد الزواج ${pct(m.paymentShare)} من الدخل`, `Payments after the marriage are ${pct(m.paymentShare)} of income`));
  if (m.independenceMonths !== undefined && m.independenceMonths !== null) lines.push(bi(`تستطيع تغطية معيشتك وحدك ${months(m.independenceMonths)} شهر`, `You can cover your costs alone for ${months(m.independenceMonths)} months`));
  if (m.childcareShare !== undefined && m.childcareShare !== null) lines.push(bi(`تكلفة الطفل ${pct(m.childcareShare)} من الدخل`, `Child costs are ${pct(m.childcareShare)} of income`));
  if (m.careShare !== undefined && m.careShare !== null) lines.push(bi(`تكلفة الرعاية ${pct(m.careShare)} من الدخل`, `Care costs are ${pct(m.careShare)} of income`));
  return lines;
}

const SKILL = {
  categoryId: 'life_moves',
  idPrefix: 'lm',
  categoryTitles: CATEGORY_TITLE,
  interrogation: INTERROGATION,
  metricLines,
  finalStep: bi('احتفظ بخطة رجوع واضحة ونسخ من كل الأوراق.', 'Keep a clear way back and copies of every document.'),
  wording,
};

export const toSimulation = (evaluation, ctx) => buildSimulation(evaluation, SKILL, ctx);

const intro = {
  ar: 'أنت مراجع ثانٍ لقرار حياتي كبير (هجرة، انتقال، زواج، انفصال، إنجاب، أو رعاية والد). برنامج "محاكي ما قبل القرار" حسب الأرقام وقيّم الاستعداد بقواعد ثابتة. مهمتك ليست إعادة الحساب، بل اكتشاف ما فات القواعد. لا تحكم على الأشخاص ولا تقدّم أحكاماً أخلاقية أو دينية.',
  en: 'You are a second reviewer of a major life decision (emigration, relocation, marriage, separation, a child, or caring for a parent). The "Pre-Decision Simulator" app has computed the numbers and assessed readiness with fixed rules. Your job is not to recompute, but to find what the rules missed. Do not judge people or give moral or religious verdicts.',
};

const tasks = () => ({
  ar: `المطلوب (مع التركيز أولاً وقبل كل شيء على جوهر القرار الحياتي وقصة المستخدم ووضع أسرته والبيانات/المرفقات):
1. ركّز على الواقع العملي والأسري والقانوني في قصة المستخدم أولاً (ولا تضيع التحليل في أسئلة مالية روتينية إذا لم يكن المال هو مصدر القلق الرئيسي). ناقش التقييم: أقوى حجة ضده، وأي أرقام تبدو غير منطقية.
2. للهجرة والانتقال: شروط الإقامة الرسمية الحالية لهذه الدولة (للمستخدم ومرافقيه)، وتكاليف المعيشة الواقعية، مع ذكر أن معلوماتك قد تكون قديمة.
3. للانفصال أو الالتزامات الأسرية: الأسئلة الجوهرية التي يجب طرحها على المحامي أو المختص (الحضانة، النفقة، السكن، الأوراق) دون أي نصيحة قانونية نهائية.
4. إن لصق المستخدم عقداً أو اتفاقاً أو أرفق مستندات فلخّص بنودها المهمة بلغة بسيطة.
5. خطوات عملية مرتبة زمنياً وخطة رجوع آمنة (5 خطوات).
6. اذكر أي قاعدة أو رسم تعتقد أنه تغيّر.
قيود: لا تخترع قوانين أو أرقاماً، وقل "يحتاج تحقق من مصدر رسمي أو محامٍ" عند الشك. اكتب بالعربية.`,
  en: `Tasks (focus FIRST and foremost on the user's actual life move, family context, story, and any pasted/attached documents):
1. Focus first on the practical, family, and legal reality of the user's specific situation (do not derail into generic finance questions if money is not the core concern). Challenge the assessment: the strongest argument against it, and any figures that look implausible.
2. For emigration or relocation: the current official residence rules for this country (for the user and dependants) and realistic living costs; say your data may be dated.
3. For a separation or family commitment: the essential questions to ask a lawyer or specialist (custody, maintenance, housing, documents), without final legal advice.
4. If the user pasted a contract, agreement, or attached documents, summarise their key terms simply.
5. Practical steps in time order including a safe fallback plan (5).
6. Name any rule or fee you believe has changed.
Constraints: do not invent laws or figures; say "needs an official source or lawyer to verify" when unsure. Answer in English.`,
});

export const buildLifeMovesPrompt = (ctx) => buildPromptText({ visibleQuestions, metricLines, intro, tasks, portals: [], wording }, ctx);
