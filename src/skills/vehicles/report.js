// Vehicles report content (metric lines, questions to ask, condition titles) and the
// second-opinion prompt. Layouts are shared: shared/simulation.js and shared/prompt.js.

import { bi, buildSimulation } from '../shared/simulation.js';
import { buildPromptText } from '../shared/prompt.js';
import { visibleQuestions } from './questions.js';

const pct = (x) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '∞');
const money = (x) => Math.round(x).toLocaleString();

const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط في الأوراق', 'Paperwork condition'),
  property: bi('شرط خاص بالمركبة', 'Vehicle condition'),
  behaviour: bi('شرط سلوكي', 'Behavioural condition'),
};

const INTERROGATION = [
  { q: bi('هل أستطيع فحص السيارة في مركز أختاره أنا قبل الدفع؟', 'Can I have the car inspected at a centre of my choice before paying?'),
    g: bi('طبعاً، حدد الموعد', 'Of course, book it'),
    r: bi('"فحصناها، لا داعي" أو رفض', '"We already checked it" or a refusal') },
  { q: bi('هل السيارة باسمك؟ أرني الرخصة وبطاقتك.', 'Is the car in your name? Show me the registration and your ID.'),
    g: bi('الاسم مطابق والأوراق أصلية', 'Names match and papers are originals'),
    r: bi('"باسم أخي / معي توكيل" دون إثبات', '"It\'s in my brother\'s name / I have a POA" without proof') },
  { q: bi('هل تعرضت لحادث أو غرق؟ هل يمكنني رؤية سجل الصيانة؟', 'Any accident or flood? Can I see the service records?'),
    g: bi('إجابة واضحة مع فواتير', 'A clear answer with invoices'),
    r: bi('"ولا خدش" بلا أي سجل', '"Not a scratch" with no records at all') },
  { q: bi('هل عليها أقساط أو مخالفات أو رهن؟', 'Any loan, fines or lien on it?'),
    g: bi('شهادة رسمية حديثة بعدم وجودها', 'A recent official certificate showing none'),
    r: bi('"سأسددها بعد البيع"', '"I\'ll clear it after the sale"') },
  { q: bi('أين ومتى ننقل الملكية؟', 'Where and when do we transfer ownership?'),
    g: bi('في المرور، في يوم الدفع نفسه', 'At the registry, on the day of payment'),
    r: bi('"لاحقاً، خذها الآن"', '"Later, take it now"') },
];

export function metricLines(m) {
  const lines = [];
  if (m.carShare !== null) lines.push(bi(`تكاليف السيارة الشهرية (تشغيل + قسط): ${pct(m.carShare)} من دخلك`, `Monthly car costs (running + payment): ${pct(m.carShare)} of income`));
  if (m.running !== null) lines.push(bi(`تكاليف التشغيل: حوالي ${money(m.running)} شهرياً (وقود، تأمين، صيانة)`, `Running costs: about ${money(m.running)} a month (fuel, insurance, maintenance)`));
  if (m.depreciationMonthly !== null) lines.push(bi(`تفقد السيارة من قيمتها حوالي ${money(m.depreciationMonthly)} شهرياً على 5 سنوات (تقدير)`, `The car loses about ${money(m.depreciationMonthly)} a month in value over 5 years (estimate)`));
  if (m.dti !== null && m.payment > 0) {
    const est = m.dtiCap.verified ? bi('', '') : bi(' تقديري', ' estimate');
    lines.push(bi(`كل أقساطك من الدخل: ${pct(m.dti)} (الحد ${pct(m.dtiCap.value)}${est.ar})`, `All your payments to income: ${pct(m.dti)} (cap ${pct(m.dtiCap.value)}${est.en})`));
  }
  if (m.priceGap !== null) lines.push(bi(`السعر مقارنة بالسوق: ${m.priceGap >= 0 ? '+' : ''}${pct(m.priceGap)}`, `Price vs market: ${m.priceGap >= 0 ? '+' : ''}${pct(m.priceGap)}`));
  if (m.runwayMonths !== null) lines.push(bi(`احتياطيك بعد الدفع يكفي ${m.runwayMonths.toFixed(1)} شهر`, `Reserves after paying last ${m.runwayMonths.toFixed(1)} months`));
  if (m.equipmentNet !== null) lines.push(bi(`صافي المعدة شهرياً: ${money(m.equipmentNet)}، ولو قل الشغل 30%: ${money(m.equipmentNetStressed)}`, `Equipment net a month: ${money(m.equipmentNet)}; with 30% less work: ${money(m.equipmentNetStressed)}`));
  if (m.leaseExcess !== null && m.leaseExcess > 0) lines.push(bi(`تقود أكثر من المسموح بـ ${pct(m.leaseExcess)}`, `You drive ${pct(m.leaseExcess)} over the allowance`));
  return lines;
}

const SKILL = {
  categoryId: 'vehicles',
  idPrefix: 've',
  categoryTitles: CATEGORY_TITLE,
  interrogation: INTERROGATION,
  metricLines,
  finalStep: bi('انقل الملكية في المرور في يوم الدفع نفسه، واحتفظ بكل الأوراق.', 'Transfer ownership at the registry on the day you pay, and keep every document.'),
};

export const toSimulation = (evaluation, ctx) => buildSimulation(evaluation, SKILL, ctx);

const intro = {
  ar: 'أنت مراجع ثانٍ لقرار يخص سيارة أو معدة. برنامج "محاكي ما قبل القرار" حسب الأرقام وأصدر حكماً بقواعد ثابتة. مهمتك ليست إعادة الحساب، بل اكتشاف ما فات القواعد.',
  en: 'You are a second reviewer of a vehicle or equipment decision. The "Pre-Decision Simulator" app has already computed the numbers and issued a rule-based verdict. Your job is not to recompute, but to find what the rules missed.',
};

const tasks = () => ({
  ar: `المطلوب (مع التركيز أولاً وقبل كل شيء على جوهر حالة المركبة أو المعدة وقصة المستخدم وتقارير الفحص المرفقة):
1. ابدأ بفحص صلب الحالة (الحالة الفنية، العيوب الشائعة للموديل، المخاطر الميكانيكية أو القانونية) ولا تضيع التحليل في أسئلة مالية عامة غير مرتبطة بقلق المستخدم. ناقش حكمنا: أقوى حجة ضده، وأي مدخلات تبدو غير منطقية.
2. إن ذكر المستخدم الموديل والسنة في الوصف: العيوب المعروفة لهذا الموديل، وتوفر قطع الغيار، وهل السعر معقول في هذه الدولة الآن (مع ذكر أن معلوماتك قد تكون قديمة).
3. إن لصق المستخدم تقرير فحص أو أرفق صوراً فاشرحها بلغة بسيطة: ما الخطير، وما يمكن إصلاحه وتكلفته التقريبية.
4. أسئلة محددة وحادة يطرحها على البائع أو مركز الفحص (5 أسئلة).
5. بدائل عملية (2 إلى 3): موديل أوفر أو أكثر اعتمادية، سنة مختلفة، إيجار، مواصلات.
6. اذكر أي رسم أو قانون تعتقد أنه تغيّر (جمارك، ترخيص، تأمين).
قيود: لا تخترع أرقاماً أو قوانين، وقل "يحتاج تحقق" عند الشك. اكتب بالعربية.`,
  en: `Tasks (focus FIRST and foremost on the actual vehicle/equipment condition, the user's story, and any attached inspection reports):
1. Focus first on the core technical/legal reality of this vehicle (mechanical defects, accident/lien risk) without derailing into irrelevant generic budget questions. Challenge our verdict: the strongest argument against it, and any inputs that look implausible.
2. If the user named the model and year: known defects of that model, parts availability, and whether the price is plausible in this country now (say your data may be dated).
3. If the user pasted an inspection report or attached photos, explain them simply: what is serious, what is fixable and roughly at what cost.
4. Sharp, specific questions to ask the seller or inspector (5).
5. Practical alternatives (2 to 3): a more reliable/cheaper model, another year, leasing, public transport.
6. Name any fee or law you believe has changed (customs, licensing, insurance).
Constraints: do not invent numbers or laws; say "needs verification" when unsure. Answer in English.`,
});

export const buildVehiclesPrompt = (ctx) => buildPromptText({ visibleQuestions, metricLines, intro, tasks, portals: [] }, ctx);
