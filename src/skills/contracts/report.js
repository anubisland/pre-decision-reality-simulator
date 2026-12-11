// Contracts report content (metric lines, questions to ask, condition titles) and the
// second-opinion prompt. Layouts are shared: shared/simulation.js and shared/prompt.js.

import { bi, buildSimulation } from '../shared/simulation.js';
import { buildPromptText } from '../shared/prompt.js';
import { visibleQuestions } from './questions.js';

const pct = (x) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '∞');
const money = (x) => Math.round(x).toLocaleString();

const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط في العقد', 'Contract condition'),
  behaviour: bi('شرط سلوكي', 'Behavioural condition'),
};

const INTERROGATION = [
  { q: bi('ما النسبة السنوية الفعلية (APR) شاملة كل الرسوم؟ أريدها مكتوبة.', 'What is the APR including all fees? I want it in writing.'),
    g: bi('رقم واحد واضح مكتوب في العقد', 'One clear figure written in the contract'),
    r: bi('"الفائدة 12% ثابتة فقط" أو رفض الكتابة', '"It is just 12% flat" or a refusal to write it') },
  { q: bi('هل أستطيع أخذ العقد إلى البيت ليومين قبل التوقيع؟', 'Can I take the contract home for two days before signing?'),
    g: bi('طبعاً', 'Of course'),
    r: bi('"العرض ينتهي اليوم"', '"The offer ends today"') },
  { q: bi('ماذا يحدث بالضبط لو تأخرت قسطاً واحداً؟', 'What exactly happens if I miss one payment?'),
    g: bi('غرامة محددة مكتوبة ومهلة', 'A written fixed fee and a grace period'),
    r: bi('"يصبح كل المبلغ مستحقاً"', '"The whole amount falls due"') },
  { q: bi('متى وكيف تُعاد إليّ الشيكات أو الأوراق الموقّعة بعد السداد؟', 'When and how are my signed cheques or papers returned after payoff?'),
    g: bi('بند مكتوب بالإعادة خلال مدة محددة', 'A written clause returning them within a set time'),
    r: bi('"نحتفظ بها عندنا"', '"We keep them on file"') },
  { q: bi('هل يمكنني السداد المبكر وكم الغرامة؟', 'Can I repay early, and at what fee?'),
    g: bi('نعم بغرامة صغيرة محددة', 'Yes, with a small set fee'),
    r: bi('غير مسموح أو غرامة كبيرة', 'Not allowed, or a large fee') },
];

export function metricLines(m) {
  const lines = [];
  if (m.aprFromFlat !== null) lines.push(bi(`الفائدة المعلنة ${pct(m.quotedFlat)} "ثابتة" = حوالي ${pct(m.aprFromFlat)} سنوياً فعلياً`, `The quoted ${pct(m.quotedFlat)} "flat" rate ≈ ${pct(m.aprFromFlat)} APR in reality`));
  if (m.apr !== null) lines.push(bi(`التكلفة الحقيقية للتمويل شاملة الرسوم: ${pct(m.apr)} سنوياً`, `Real cost of credit incl. fees: ${pct(m.apr)} a year`));
  if (m.totalCost !== null && m.totalCost > 0) lines.push(bi(`ستدفع فوق ما تحصل عليه: ${money(m.totalCost)}`, `You pay on top of what you get: ${money(m.totalCost)}`));
  if (m.dti !== null) {
    const est = m.dtiCap.verified ? bi('', '') : bi(' تقديري', ' estimate');
    lines.push(bi(`كل أقساطك من الدخل بعد الالتزام: ${pct(m.dti)} (الحد ${pct(m.dtiCap.value)}${est.ar})`, `All your payments to income after this: ${pct(m.dti)} (cap ${pct(m.dtiCap.value)}${est.en})`));
  }
  if (m.exposure !== null) lines.push(bi(`أسوأ ما قد تُطالَب به كضامن: ${Number.isFinite(m.exposure) ? money(m.exposure) : 'بلا سقف'}`, `Worst case you could owe as guarantor: ${Number.isFinite(m.exposure) ? money(m.exposure) : 'unlimited'}`));
  if (m.dtiIfBorrowerStops !== null) lines.push(bi(`لو توقف المقترض تصبح أقساطك ${pct(m.dtiIfBorrowerStops)} من دخلك`, `If the borrower stops, your payments become ${pct(m.dtiIfBorrowerStops)} of income`));
  if (m.runwayMonths !== null) lines.push(bi(`احتياطيك يكفي ${m.runwayMonths.toFixed(1)} شهر`, `Your reserve lasts ${m.runwayMonths.toFixed(1)} months`));
  return lines;
}

const SKILL = {
  categoryId: 'contracts',
  idPrefix: 'ct',
  categoryTitles: CATEGORY_TITLE,
  interrogation: INTERROGATION,
  metricLines,
  finalStep: bi('اقرأ النص النهائي كاملاً، واحتفظ بنسخة موقّعة من كل ورقة.', 'Read the final text in full and keep a signed copy of every page.'),
};

export const toSimulation = (evaluation, ctx) => buildSimulation(evaluation, SKILL, ctx);

const intro = {
  ar: 'أنت مراجع ثانٍ لقرار التزام مالي (قرض، تقسيط، ضمان، أو عقد). برنامج "محاكي ما قبل القرار" حسب الأرقام وأصدر حكماً بقواعد ثابتة. مهمتك ليست إعادة الحساب، بل اكتشاف ما فات القواعد.',
  en: 'You are a second reviewer of a financial commitment (loan, instalments, guarantee or contract). The "Pre-Decision Simulator" app has already computed the numbers and issued a rule-based verdict. Your job is not to recompute, but to find what the rules missed.',
};

const tasks = (portals) => ({
  ar: `المطلوب (مع التركيز أولاً وقبل كل شيء على جوهر العقد أو الالتزام وقصة المستخدم والبنود/المرفقات):
1. ركّز على المخاطر القانونية والتعاقدية الفعلية في حالة المستخدم أولاً. ناقش حكمنا: أقوى حجة ضده، وأي مدخلات تبدو غير منطقية.
2. إن لصق المستخدم بنوداً من العقد أو أرفق صوراً/مستندات فراجعها بنداً بنداً، واقترح صياغة أكثر أماناً: الفائدة والرسوم، التعجيل بالاستحقاق، السداد المبكر، الضمانات والشيكات، التجديد التلقائي، الاختصاص القضائي.
3. مخاطر إضافية خاصة بهذه الحالة وهذه الدولة (3 إلى 5).
4. أسئلة محددة وحادة يطرحها المستخدم على المُقرض أو البائع أو الطرف الآخر (5 أسئلة).
5. بدائل عملية (2 إلى 3): مبلغ أقل، جهة أرخص، ادخار، ضمان محدود بدل مفتوح.
6. اذكر أي قانون أو حد تعتقد أنه تغيّر.
قيود: لا تخترع قوانين أو عقوبات أو أرقاماً، وقل "يحتاج تحقق من محامٍ" عند الشك. لا تقدّم نصيحة استثمارية. اذكر الجهات الرسمية بالاسم (${portals}). اكتب بالعربية.`,
  en: `Tasks (focus FIRST and foremost on the user's actual contract/commitment, story, and any pasted/attached clauses):
1. Focus first on the concrete legal and contractual traps in the user's actual case. Challenge our verdict: the strongest argument against it, and any inputs that look implausible.
2. If the user pasted contract clauses or attached documents, review them one by one and suggest safer wording: interest and fees, acceleration, early repayment, securities and cheques, auto-renewal, jurisdiction.
3. Extra risks specific to this case and country (3 to 5).
4. Sharp, specific questions the user should ask the lender, seller or counterparty (5).
5. Practical alternatives (2 to 3): a smaller amount, a cheaper lender, saving first, a capped instead of open guarantee.
6. Name any law or cap you believe has changed.
Constraints: do not invent laws, penalties or numbers; say "needs a lawyer to verify" when unsure. No investment advice. Name official bodies (${portals}). Answer in English.`,
});

export function buildContractsPrompt(ctx) {
  const portals = ctx.evaluation.metrics.registers;
  return buildPromptText({ visibleQuestions, metricLines, intro, tasks, portals }, ctx);
}
