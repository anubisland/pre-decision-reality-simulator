// Medical report content (metric lines, questions for the doctor, readiness wording) and the
// second-opinion prompt. Every verdict is about readiness to decide, never about the treatment.

import { bi, buildSimulation } from '../shared/simulation.js';
import { buildPromptText } from '../shared/prompt.js';
import { STATUS } from '../shared/verdictCore.js';
import { visibleQuestions } from './questions.js';
import { getRegisters } from './constants.js';

const pct = (x) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '∞');
const money = (x) => Math.round(x).toLocaleString();

const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط في الترخيص', 'Licensing condition'),
  behaviour: bi('شرط قبل القرار', 'Before deciding'),
};

// Questions for the doctor (not for a seller): green = a good sign, red = ask again or seek another view.
const INTERROGATION = [
  { q: bi('ما البدائل المتاحة، وماذا يحدث لو انتظرت أو لم أفعل شيئاً؟', 'What are the alternatives, and what happens if I wait or do nothing?'),
    g: bi('شرح واضح لكل خيار', 'A clear explanation of each option'),
    r: bi('"لا يوجد خيار آخر" دون شرح', '"There is no other option" without explanation') },
  { q: bi('ما المخاطر والمضاعفات الأكثر شيوعاً، وما الأخطر؟', 'What are the most common and the most serious risks?'),
    g: bi('إجابة صريحة بأرقام أو أمثلة', 'A frank answer with figures or examples'),
    r: bi('"لا توجد مخاطر"', '"There are no risks"') },
  { q: bi('ما مدة التعافي، ومتى أعود لعملي؟', 'How long is recovery, and when can I return to work?'),
    g: bi('مدة واقعية وخطة متابعة', 'A realistic time and a follow-up plan'),
    r: bi('إجابة غامضة', 'A vague answer') },
  { q: bi('هل يمكنني أخذ رأي ثانٍ، وهل ترسلون لي التقارير؟', 'Can I get a second opinion, and will you send me the reports?'),
    g: bi('نعم، وهذه نسخة ملفك', 'Yes, here is your file'),
    r: bi('انزعاج أو رفض', 'Irritation or refusal') },
  { q: bi('ما التكلفة الكاملة مكتوبة، وما الذي قد يزيدها؟', 'What is the full cost in writing, and what could raise it?'),
    g: bi('تقدير مكتوب مفصّل', 'A detailed written estimate'),
    r: bi('"سنعرف بعد العملية"', '"We will know after the operation"') },
];

const READINESS = {
  [STATUS.GO]: { label: bi('مستعد لاتخاذ القرار', 'Ready to decide'), verdict: bi('لديك ما تحتاجه لتقرر مع طبيبك، حسب ما أدخلته. القرار الطبي نفسه يبقى بينك وبين طبيبك.', 'You have what you need to decide with your doctor, based on your answers. The medical decision itself stays between you and your doctor.') },
  [STATUS.GO_WITH_CONDITIONS]: { label: bi('مستعد بشروط', 'Ready, with conditions'), verdict: bi('أنت قريب من الاستعداد؛ أكمل البنود بالأسفل قبل أن تقرر.', 'You are close to ready; complete the items below before deciding.') },
  [STATUS.STOP_FOR_NOW]: { label: bi('لست مستعداً بعد', 'Not ready yet'), verdict: bi('لست مستعداً للقرار بعد؛ ينقصك ما بالأسفل، وكله قابل للإصلاح.', 'Not ready to decide yet; you are missing what is below, and all of it can be fixed.') },
  [STATUS.STOP]: { label: bi('توقف', 'Stop'), verdict: bi('توقف: يوجد ما يهدد سلامتك أو مالك (بالأسفل). هذا تقييم للاستعداد وليس رأياً طبياً.', 'Stop: something below threatens your safety or money. This is a readiness check, not medical advice.') },
  [STATUS.INCOMPLETE]: { label: bi('معلومات ناقصة', 'Missing information'), verdict: bi('نحتاج معلومات أكثر قبل تقييم استعدادك.', 'We need more information before assessing your readiness.') },
};
const EMERGENCY = { label: bi('طوارئ: اتصل بالإسعاف الآن', 'Emergency: call an ambulance now'), verdict: bi('هذه علامة طوارئ. اتصل بالإسعاف الآن. لا تعتمد على هذا البرنامج في الحالات الطارئة.', 'This is an emergency sign. Call an ambulance now. Do not rely on this app in an emergency.') };

const wording = (status, answers) => (answers?.emergency && answers.emergency !== 'none' ? EMERGENCY : READINESS[status]);

export function metricLines(m) {
  const lines = [];
  if (m.outOfPocket !== undefined && m.outOfPocket !== null) {
    lines.push(bi(`ما ستتحمله: حوالي ${money(m.outOfPocket)} (من جيبك + دخل التوقف عن العمل ${money(m.lostIncome)})`, `Your share: about ${money(m.outOfPocket)} (out of pocket + lost income ${money(m.lostIncome)})`));
    if (m.oopShareIncome !== null) lines.push(bi(`= ${pct(m.oopShareIncome)} من دخلك السنوي`, `= ${pct(m.oopShareIncome)} of your yearly income`));
    if (m.oopShareSavings !== null) {
      lines.push(Number.isFinite(m.oopShareSavings)
        ? bi(`= ${pct(m.oopShareSavings)} من مدخراتك`, `= ${pct(m.oopShareSavings)} of your savings`)
        : bi('ولا توجد مدخرات تغطيه', 'and there are no savings to cover it'));
    }
  }
  lines.push(bi('هذا تقييم لاستعدادك للقرار، وليس رأياً طبياً.', 'This is a readiness check, not medical advice.'));
  return lines;
}

const SKILL = {
  categoryId: 'medical',
  idPrefix: 'md',
  categoryTitles: CATEGORY_TITLE,
  interrogation: INTERROGATION,
  metricLines,
  finalStep: bi('احتفظ بنسخ من التقارير والتقدير المكتوب وموافقة التأمين.', 'Keep copies of the reports, the written estimate and the insurer\'s approval.'),
  wording,
};

export const toSimulation = (evaluation, ctx) => buildSimulation(evaluation, SKILL, ctx);

const intro = {
  ar: 'أنت تساعد مريضاً على الاستعداد لقرار صحي. مهم جداً: لا تقدّم أي نصيحة طبية، ولا تشخيصاً، ولا تقديراً للمخاطر، ولا توصية بعلاج أو بإيقافه. القرار الطبي بين المريض وطبيبه. برنامج "محاكي ما قبل القرار" قيّم الاستعداد فقط (المعلومات، الترخيص، التكلفة، الدعم).',
  en: 'You are helping a patient prepare for a health decision. Critically: give no medical advice, no diagnosis, no risk estimate, and no recommendation to start or stop any treatment. The medical decision belongs to the patient and their doctor. The "Pre-Decision Simulator" app assessed readiness only (information, licensing, cost, support).',
};

const tasks = (portals) => ({
  ar: `المطلوب (مع التركيز أولاً وقبل كل شيء على جوهر الحالة الصحية التي رواها المريض وبياناته المرفقة):
1. صغ 5 إلى 8 أسئلة طبية دقيقة ومخصصة لحالة هذا المريض تحديداً (التشخيص الدقيق، السبب الجذري، أثر العملية السابقة أو العمر، البدائل الأحدث أو الأقل تدخلاً مثل الإجراءات الجزئية مقابل الكلية، ونسب التحسن الواقعية) ليطرحها على استشاري التخصص الدقيق.
2. إن أرفق المريض تقريراً طبياً أو نتائج فحوصات، اشرح مصطلحاته بلغة واضحة وبسيطة، وحدد النقاط المهمة التي يجب أن يناقشها مع طبيبه.
3. اذكر أهم المخاطر أو النقاط العمياء الخاصة بهذه الحالة تحديداً (دون إضاعة التحليل في المال والتأمين إذا كان المريض مغطى بالكامل بالتأمين).
4. اقترح 3 بدائل عملية آمنة قبل القرار (مثل أخذ رأي استشاري تخصص دقيق ثانٍ مستقل، طلب أشعة محددة لاستبعاد أسباب أخرى، أو مناقشة خيار الانتظار والمتابعة).
5. عند أي علامة طوارئ قل: اتصل بالإسعاف فوراً. قيود: القرار الطبي النهائي بين المريض وطبيبه. اكتب بالعربية.`,
  en: `Tasks (focus FIRST and foremost on the patient's actual condition, history, and pasted data):
1. Write 5–8 sharp, case-specific clinical questions tailored directly to this patient's condition, prior surgery/history, age, root-cause scans, and less-invasive/partial alternatives to ask a sub-specialist.
2. If the patient pasted a medical report or test results, explain its terms in plain language and highlight key points to review with their doctor.
3. Identify the top case-specific blind spots and recovery realities (do NOT waste analysis on cost/insurance if the patient is fully covered by insurance).
4. Suggest 3 practical safer next steps before deciding (e.g. independent sub-specialist second opinion, confirming root-cause diagnostics, or comparing surgery vs. watchful waiting).
5. At any emergency sign say: call emergency services now. Remember: the medical decision stays between patient and doctor. Answer in English.`,
});

export const buildMedicalPrompt = (ctx) => buildPromptText(
  { visibleQuestions, metricLines, intro, tasks, portals: getRegisters(ctx.jurisdiction.id), wording },
  ctx
);
