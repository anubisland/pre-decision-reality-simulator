// Business report content (metric lines, questions to ask, condition titles) and the
// second-opinion prompt. Layouts are shared: shared/simulation.js and shared/prompt.js.

import { bi, buildSimulation } from '../shared/simulation.js';
import { buildPromptText } from '../shared/prompt.js';
import { visibleQuestions } from './questions.js';
import { getRegulators } from './constants.js';

const pct = (x) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '∞');
const money = (x) => Math.round(x).toLocaleString();

const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط في الأوراق', 'Paperwork condition'),
  property: bi('شرط في السعر', 'Price condition'),
  behaviour: bi('شرط سلوكي', 'Behavioural condition'),
};

const INTERROGATION = [
  { q: bi('ما رقم ترخيصك لدى الهيئة الرقابية؟ سأتحقق منه بنفسي.', 'What is your regulator licence number? I will check it myself.'),
    g: bi('رقم واضح يظهر على السجل الرسمي', 'A clear number that shows on the official register'),
    r: bi('"لا نحتاج ترخيصاً" أو "ثق بي"', '"We don\'t need a licence" or "trust me"') },
  { q: bi('من أين يأتي الربح بالضبط؟ وماذا يحدث في شهر خاسر؟', 'Where exactly does the profit come from, and what happens in a losing month?'),
    g: bi('شرح واضح لنشاط حقيقي يمكن أن يخسر', 'A clear real activity that can lose money'),
    r: bi('"الربح ثابت كل شهر مهما حدث"', '"The profit is fixed every month no matter what"') },
  { q: bi('أرني الحسابات المراجَعة لآخر سنتين وكشوف البنك.', 'Show me audited accounts for two years and the bank statements.'),
    g: bi('مستندات كاملة يراجعها محاسبي', 'Full documents my accountant can review'),
    r: bi('"الأرقام في دماغي" أو أرقام مكتوبة باليد', '"The numbers are in my head" or handwritten figures') },
  { q: bi('كيف أخرج وأسترد حصتي إن أردت أو اختلفنا؟', 'How do I exit and get my share back if I want to or we disagree?'),
    g: bi('بند مكتوب بطريقة التقييم والمدة', 'A written clause with valuation method and timing'),
    r: bi('"لن نختلف أبداً"', '"We will never disagree"') },
  { q: bi('من يوقّع على الحساب البنكي؟', 'Who signs on the bank account?'),
    g: bi('توقيعان أو اطلاع كامل لكل شريك', 'Two signatures, or full access for every partner'),
    r: bi('شخص واحد ولا يطلع أحد غيره', 'One person, and no one else sees it') },
];

export function metricLines(m) {
  const lines = [];
  if (m.exposure !== null) lines.push(bi(`تضع ${pct(m.exposure)} من مدخراتك`, `You put in ${pct(m.exposure)} of your savings`));
  if (m.plan) {
    const be = m.plan.breakEvenMonth;
    lines.push(bi(`يغطي المشروع تكاليفه ${be ? `في الشهر ${be}` : 'لا، بهذه الأرقام'} حسب خطتك`, `The plan covers its costs ${be ? `in month ${be}` : 'never, at these figures'}`));
    const s = m.stressed;
    lines.push(bi(
      `لو جاءت الإيرادات أقل ${pct(m.stressPct)}: يغطي تكاليفه ${s.breakEvenMonth ? `في الشهر ${s.breakEvenMonth}` : 'أبداً'}، والمال يكفي ${Number.isFinite(s.runwayMonths) ? `${s.runwayMonths} شهر` : 'دون نفاد'}`,
      `With ${pct(m.stressPct)} less revenue: covers costs ${s.breakEvenMonth ? `in month ${s.breakEvenMonth}` : 'never'}; cash lasts ${Number.isFinite(s.runwayMonths) ? `${s.runwayMonths} months` : 'throughout'}`
    ));
    if (m.annualReturn !== null) lines.push(bi(`العائد السنوي المتوقع بعد الاستقرار: ${pct(m.annualReturn)} (العائد الآمن حوالي ${pct(m.riskFree.value)} تقديري)`, `Expected yearly return once steady: ${pct(m.annualReturn)} (safe rate about ${pct(m.riskFree.value)}, estimate)`));
    if (m.paybackMonths !== null) lines.push(bi(`تسترد المبلغ في حوالي ${Math.ceil(m.paybackMonths)} شهر`, `Payback in about ${Math.ceil(m.paybackMonths)} months`));
  }
  if (m.promisedAnnual !== null) lines.push(bi(`الوعد الشهري يساوي ${pct(m.promisedAnnual)} سنوياً، أي ${m.promisedRatio.toFixed(1)} ضعف العائد الآمن`, `The monthly promise is ${pct(m.promisedAnnual)} a year, ${m.promisedRatio.toFixed(1)}× the safe rate`));
  if (m.multiple !== null) lines.push(bi(`السعر = ${m.multiple.toFixed(1)} ضعف الأرباح السنوية`, `Price = ${m.multiple.toFixed(1)}× annual earnings`));
  if (m.steadyProfit !== undefined && m.steadyProfit !== null && m.plan) lines.push(bi(`الربح الشهري بعد الاستقرار: ${money(m.steadyProfit)}`, `Monthly profit once steady: ${money(m.steadyProfit)}`));
  // Survival context applies to running a business, not to screening an investment offer.
  if (m.plan) lines.push(bi('للمقارنة: في أمريكا يغلق حوالي 1 من كل 5 مشاريع جديدة في سنته الأولى (مكتب إحصاءات العمل).', 'For context: in the US about 1 in 5 new businesses close in their first year (BLS).'));
  return lines;
}

const SKILL = {
  categoryId: 'business',
  idPrefix: 'bz',
  categoryTitles: CATEGORY_TITLE,
  interrogation: INTERROGATION,
  metricLines,
  finalStep: bi('وثّق كل اتفاق كتابةً، واحتفظ بنسخ من كل الحسابات والعقود.', 'Put every agreement in writing and keep copies of all accounts and contracts.'),
};

export const toSimulation = (evaluation, ctx) => buildSimulation(evaluation, SKILL, ctx);

const intro = {
  ar: 'أنت مراجع ثانٍ لقرار مشروع أو استثمار. برنامج "محاكي ما قبل القرار" حسب الأرقام وأصدر حكماً بقواعد ثابتة. مهمتك ليست إعادة الحساب، بل اكتشاف ما فات القواعد.',
  en: 'You are a second reviewer of a business or investment decision. The "Pre-Decision Simulator" app has already computed the numbers and issued a rule-based verdict. Your job is not to recompute, but to find what the rules missed.',
};

const tasks = (portals) => ({
  ar: `المطلوب (مع التركيز أولاً وقبل كل شيء على جوهر المشروع أو الشراكة وقصة المستخدم والبيانات/المرفقات):
1. ركّز على نموذج العمل الفعلي، وهيكلة الشراكة أو الاستثمار، والمخاطر التشغيلية الحقيقية في قصة المستخدم. ناقش حكمنا: أقوى حجة ضده، وأي أرقام في الخطة تبدو متفائلة أو غير منطقية.
2. إن لصق المستخدم خطة عمل أو عقد شراكة أو أرفق مستندات فراجعها بدقة: الحصص، الأدوار، الأرباح، الخروج، حل الخلافات، التحكم في المال.
3. إن ذُكر اسم شركة استثمار: هل لها سمعة نصب معروفة؟ واذكر أين يتحقق المستخدم بنفسه (${portals}).
4. مخاطر إضافية خاصة بهذا النشاط وهذه الدولة (3 إلى 5).
5. أسئلة محددة وحادة يطرحها على الشريك أو البائع أو صاحب العرض (5 أسئلة).
6. بدائل أقل خطراً (2 إلى 3): البدء أصغر، تجربة بيع، شراكة بشروط أوضح.
قيود: لا تخترع أرقاماً أو قوانين، وقل "يحتاج تحقق" عند الشك. لا تقدّم نصيحة استثمارية شخصية. اكتب بالعربية.`,
  en: `Tasks (focus FIRST and foremost on the user's actual business/partnership story and any pasted/attached documents):
1. Focus first on the real business model, governance/partnership structure, and operational blind spots in the user's case. Challenge our verdict: the strongest argument against it, and any plan figures that look optimistic or implausible.
2. If the user pasted a business plan, partnership agreement, or attached documents, review them closely: shares, roles, profit split, exit, deadlock, control of money.
3. If an investment firm is named: does it have a known scam reputation? Name where the user can check it (${portals}).
4. Extra risks specific to this activity and country (3 to 5).
5. Sharp, specific questions to ask the partner, seller or promoter (5).
6. Lower-risk alternatives (2 to 3): start smaller, run a pilot, a partnership with clearer terms.
Constraints: do not invent numbers or laws; say "needs verification" when unsure. No personal investment advice. Answer in English.`,
});

export const buildBusinessPrompt = (ctx) => buildPromptText(
  { visibleQuestions, metricLines, intro, tasks, portals: getRegulators(ctx.jurisdiction.id) },
  ctx
);
