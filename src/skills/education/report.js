// Education report content (metric lines, questions to ask, condition titles) and the
// second-opinion prompt. Layouts are shared: shared/simulation.js and shared/prompt.js.

import { bi, buildSimulation } from '../shared/simulation.js';
import { buildPromptText } from '../shared/prompt.js';
import { visibleQuestions } from './questions.js';
import { getRecognitionBodies } from './constants.js';

const pct = (x) => `${Math.round(x * 100)}%`;
const money = (x) => Math.round(x).toLocaleString();

const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط في الاعتماد والقبول', 'Accreditation & admission condition'),
  behaviour: bi('شرط سلوكي', 'Behavioural condition'),
};

const INTERROGATION = [
  { q: bi('ما جهة الاعتماد، وأين أتحقق منها في القائمة الرسمية؟', 'Who accredits you, and where do I check it on the official list?'),
    g: bi('اسم جهة رسمية أجده بنفسي', 'An official body I can find myself'),
    r: bi('جهة لم أسمع بها أو "معترف بنا دولياً"', 'A body I cannot find, or "internationally recognised"') },
  { q: bi('ما نسبة خريجي البرنامج الذين وجدوا عملاً خلال سنة، ومتوسط رواتبهم؟', 'What share of graduates find work within a year, and what do they earn?'),
    g: bi('أرقام موثقة من مصدر رسمي', 'Documented figures from an official source'),
    r: bi('"كل خريجينا يعملون"', '"All our graduates get jobs"') },
  { q: bi('ما سياسة استرداد الرسوم إن لم أحصل على التأشيرة أو انسحبت؟', 'What is the refund policy if my visa is refused or I withdraw?'),
    g: bi('سياسة مكتوبة واضحة', 'A clear written policy'),
    r: bi('"المبلغ غير مسترد في كل الأحوال"', '"Non-refundable in all cases"') },
  { q: bi('هل تعتمد النقابة أو الجهة المهنية هذا البرنامج لمزاولة المهنة؟', 'Does the professional body accept this programme for a licence to practise?'),
    g: bi('نعم، وأراه على موقع الجهة المهنية', 'Yes, and I can see it on the body\'s site'),
    r: bi('"ستعادل الشهادة لاحقاً"', '"You can get it recognised later"') },
  { q: bi('كم زادت المصاريف في آخر 3 سنوات، وما السقف الرسمي للزيادة؟', 'How much have fees risen over 3 years, and what is the official cap?'),
    g: bi('أرقام واضحة ضمن المسموح', 'Clear figures within the allowed cap'),
    r: bi('لا إجابة واضحة', 'No clear answer') },
];

export function metricLines(m) {
  const lines = [];
  if (m.totalCost !== undefined) {
    lines.push(bi(`التكلفة المباشرة: ${money(m.directCost)}، والتكلفة الكاملة مع الدخل الضائع: ${money(m.totalCost)}`, `Direct cost: ${money(m.directCost)}; full cost incl. income forgone: ${money(m.totalCost)}`));
    if (m.haircut > 0) lines.push(bi(`خفّضنا الراتب المتوقع ${pct(m.haircut)} لأنه ليس من بيانات رسمية`, `We trimmed the expected salary by ${pct(m.haircut)} as it is not official data`));
    if (m.paybackYears !== null) lines.push(bi(`تسترد التكلفة في ${Number.isFinite(m.paybackYears) ? m.paybackYears.toFixed(1) + ' سنة' : 'لا، بهذه الأرقام'}`, `Payback in ${Number.isFinite(m.paybackYears) ? m.paybackYears.toFixed(1) + ' years' : 'never, at these figures'}`));
    if (m.costToSalary !== null) lines.push(bi(`التكلفة الكاملة = ${m.costToSalary.toFixed(1)} سنة من الراتب المتوقع`, `Full cost = ${m.costToSalary.toFixed(1)} years of the expected salary`));
    if (m.debtToSalary !== null && m.debtToSalary > 0) lines.push(bi(`القرض = ${m.debtToSalary.toFixed(1)} ضعف الراتب السنوي المتوقع`, `Debt = ${m.debtToSalary.toFixed(1)}× the expected yearly salary`));
  }
  if (m.schoolShare !== undefined && m.schoolShare !== null) {
    lines.push(bi(`مصاريف المدرسة ${pct(m.schoolShare)} من دخل الأسرة`, `School costs are ${pct(m.schoolShare)} of household income`));
    if (m.bufferMonths !== null) lines.push(bi(`احتياطي الأسرة يكفي ${m.bufferMonths.toFixed(1)} شهر`, `Family reserves last ${m.bufferMonths.toFixed(1)} months`));
    if (m.remainingFees !== null) lines.push(bi(`مجموع المصاريف حتى التخرج مع الزيادات: حوالي ${money(m.remainingFees)}`, `Total fees until graduation with increases: about ${money(m.remainingFees)}`));
  }
  return lines;
}

const SKILL = {
  categoryId: 'education',
  idPrefix: 'ed',
  categoryTitles: CATEGORY_TITLE,
  interrogation: INTERROGATION,
  metricLines,
  finalStep: bi('احتفظ بخطاب القبول وسياسة الاسترداد وإثبات الاعتماد قبل أي دفع.', 'Keep the admission letter, refund policy and proof of accreditation before paying anything.'),
};

export const toSimulation = (evaluation, ctx) => buildSimulation(evaluation, SKILL, ctx);

const intro = {
  ar: 'أنت مراجع ثانٍ لقرار تعليمي (جامعة، دراسات عليا، دراسة في الخارج، أو مدرسة للأبناء). برنامج "محاكي ما قبل القرار" حسب الأرقام وأصدر حكماً بقواعد ثابتة. مهمتك ليست إعادة الحساب، بل اكتشاف ما فات القواعد.',
  en: 'You are a second reviewer of an education decision (university, postgraduate, study abroad, or a school for children). The "Pre-Decision Simulator" app has already computed the numbers and issued a rule-based verdict. Your job is not to recompute, but to find what the rules missed.',
};

const tasks = (portals) => ({
  ar: `المطلوب (مع التركيز أولاً وقبل كل شيء على جوهر القرار التعليمي وقصة المستخدم والبيانات/المرفقات التي قدمها):
1. ركّز على جودة البرنامج واعتماده وملاءمته لهدف المستخدم الفعلي (ولا تضيع التحليل في أسئلة مالية إذا كان مغطى بمنحة أو غير قلق بشأن الرسوم). ناقش حكمنا: أقوى حجة ضده، وأي أرقام تبدو غير منطقية.
2. إن ذكر المستخدم اسم الجامعة أو المدرسة: هل هي معتمدة ومعروفة؟ وهل لها سمعة "مصنع شهادات"؟ واذكر أين يتحقق بنفسه (${portals}).
3. مستقبل هذا التخصص في سوق العمل في هذه الدولة، ومتوسط الرواتب (مع ذكر أن معلوماتك قد تكون قديمة).
4. إن لصق المستخدم خطاب القبول أو سياسة الاسترداد أو أرفق مستندات فراجعها بدقة.
5. بدائل عملية أقوى أو أقل مخاطرة (2 إلى 3): منح، جامعة حكومية، دراسة جزئية، برنامج معتمد أرخص.
6. أسئلة حادة يطرحها على الجامعة أو المدرسة أو الخريجين (5 أسئلة).
قيود: لا تخترع اعتمادات أو أرقاماً، وقل "يحتاج تحقق" عند الشك. اكتب بالعربية.`,
  en: `Tasks (focus FIRST and foremost on the user's actual educational goal, story, and any pasted/attached documents):
1. Focus first on programme quality, accreditation, and fit for the user's real goal (do not derail into generic tuition questions if funded by a scholarship or not a concern). Challenge our verdict: the strongest argument against it, and any figures that look implausible.
2. If the user named the university or school: is it accredited and reputable, or known as a degree mill? Name where to check (${portals}).
3. The job outlook and typical pay for this field in this country (say your data may be dated).
4. If the user pasted an admission letter, refund policy, or attached documents, review them closely.
5. Practical stronger or lower-risk alternatives (2 to 3): scholarships, a public university, part-time study, a cheaper accredited programme.
6. Sharp questions to ask the university, school, or alumni (5).
Constraints: do not invent accreditations or figures; say "needs verification" when unsure. Answer in English.`,
});

export const buildEducationPrompt = (ctx) => buildPromptText(
  { visibleQuestions, metricLines, intro, tasks, portals: getRecognitionBodies(ctx.jurisdiction.id) },
  ctx
);
