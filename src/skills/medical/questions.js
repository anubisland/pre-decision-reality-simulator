// Intake questions for the medical skill. The emergency screen comes first: any symptom shows
// the emergency alert at once and hides every other question.
// The card never asks the patient to judge a treatment; it asks whether they have what they need to decide.

import { EMERGENCY_ALERT } from './constants.js';

const opt = (value, ar, en, extra = {}) => ({ value, label: { ar, en }, ...extra });
const q = (id, group, type, ar, en, extra = {}) => ({ id, group, type, question: { ar, en }, ...extra });

const YES_NO = [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')];
const NO_YES = [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')];

export const noEmergency = (a) => a.emergency === 'none';
const is = (...types) => (a) => noEmergency(a) && types.includes(a.subtype);
const decided = (a) => noEmergency(a) && Boolean(a.subtype);
// Treatment decisions get the full consent checklist; choosing a provider or a test package does not.
const treatment = (a) => decided(a) && !['provider', 'tests'].includes(a.subtype);
// Major elective care: a second opinion is expected when time allows. Shared with rules.js.
export const MAJOR = ['surgery', 'long_treatment', 'ivf', 'abroad', 'cosmetic'];

export const GROUPS = {
  emergency: { ar: 'أولاً: هل هي حالة طارئة؟', en: 'First: is this an emergency?' },
  basics: { ar: 'نوع القرار وتاريخ الحالة', en: 'Decision type & clinical context' },
  consent: { ar: 'فهم التشخيص والبدائل مع طبيبك', en: 'Understanding diagnosis & alternatives' },
  safety: { ar: 'الترخيص والأمان', en: 'Licence & safety' },
  money: { ar: 'التغطية التأمينية والتكلفة', en: 'Coverage & cost' },
  support: { ar: 'التعافي والمتابعة', en: 'Recovery & follow-up' },
};

const alert = { alert: EMERGENCY_ALERT };

export const QUESTIONS = [
  q('emergency', 'emergency', 'choice', 'هل يوجد الآن أي من هذه العلامات؟', 'Are any of these happening now?', {
    blocking: true,
    options: [
      opt('none', 'لا، القرار ليس طارئاً', 'No, this is not urgent'),
      opt('chest', 'ألم أو ضغط في الصدر', 'Chest pain or pressure', alert),
      opt('stroke', 'ضعف مفاجئ في الوجه أو الذراع أو صعوبة في الكلام', 'Sudden face or arm weakness, or trouble speaking', alert),
      opt('breathing', 'صعوبة شديدة في التنفس', 'Severe difficulty breathing', alert),
      opt('bleeding', 'نزيف شديد أو إصابة خطيرة', 'Heavy bleeding or a serious injury', alert),
      opt('other', 'أي عرض شديد ومفاجئ آخر', 'Any other severe, sudden symptom', alert),
    ],
  }),

  q('subtype', 'basics', 'choice', 'ما القرار الصحي الذي تستعد له؟', 'Which health decision are you preparing for?', {
    blocking: true, when: noEmergency,
    options: [
      opt('surgery', 'عملية جراحية غير طارئة', 'A non-urgent operation'),
      opt('long_treatment', 'علاج طويل (مثل علاج كيميائي أو جلسات)', 'A long course of treatment'),
      opt('cosmetic', 'إجراء تجميلي', 'A cosmetic procedure'),
      opt('abroad', 'العلاج في الخارج', 'Treatment abroad'),
      opt('provider', 'اختيار طبيب أو مستشفى', 'Choosing a doctor or hospital'),
      opt('medication', 'دواء أو جهاز طويل المدى', 'A long-term medication or device'),
      opt('ivf', 'علاج الخصوبة أو أطفال الأنابيب', 'Fertility treatment / IVF'),
      opt('tests', 'باقة فحوصات مكلفة', 'An expensive test package'),
    ],
  }),

  // ── Clinical context (understand the patient's history before checklists) ──
  q('prior_procedure', 'basics', 'choice', 'هل سبق إجراء عملية أو علاج لنفس المشكلة (مثلاً عملية سابقة لم تنجح)؟', 'Have you had a prior surgery or treatment for this same condition?', {
    when: treatment,
    options: [
      opt('yes_failed', 'نعم، ولم تحقق النتيجة المطلوبة', 'Yes, and it did not achieve the expected result'),
      opt('yes_partial', 'نعم، وتحسنت جزئياً فقط', 'Yes, with partial improvement'),
      opt('no', 'لا، هذه أول مرة', 'No, this is the first time'),
    ],
  }),
  q('age_group', 'basics', 'choice', 'الفئة العمرية للمريض', "Patient's age group", {
    when: treatment,
    options: [
      opt('under_40', 'أقل من 40 سنة', 'Under 40'),
      opt('40_64', '40 إلى 64 سنة', '40 to 64'),
      opt('65_plus', '65 سنة فأكثر', '65 or older'),
    ],
  }),
  q('chronic_conditions', 'basics', 'choice', 'هل توجد أمراض مزمنة قد تؤثر على التعافي (كالسكر أو الضغط أو المناعة)؟', 'Any chronic conditions affecting recovery (e.g. diabetes, blood pressure, autoimmune)?', {
    when: treatment,
    options: [
      opt('none', 'لا توجد أمراض مزمنة', 'None'),
      opt('controlled', 'نعم، لكنها منتظمة تحت المتابعة', 'Yes, well-controlled'),
      opt('uncontrolled', 'نعم، وغير منتظمة أو غير متأكد', 'Yes, uncontrolled or unsure'),
    ],
  }),

  // ── Informed consent ──
  q('explained_diagnosis', 'consent', 'choice', 'هل شرح لك الطبيب التشخيص وسبب العلاج بوضوح؟', 'Has the doctor clearly explained the diagnosis and why this treatment?', { blocking: true, when: treatment, options: YES_NO }),
  q('explained_risks', 'consent', 'choice', 'هل شرح لك المخاطر والمضاعفات المحتملة؟', 'Have the risks and possible complications been explained?', { blocking: true, when: treatment, options: YES_NO }),
  q('explained_alternatives', 'consent', 'choice', 'هل شرح لك البدائل، ومنها الانتظار أو عدم فعل شيء؟', 'Have the alternatives been explained, including waiting or doing nothing?', { blocking: true, when: treatment, options: YES_NO }),
  q('explained_recovery', 'consent', 'choice', 'هل تعرف مدة التعافي وما ستحتاجه خلالها؟', 'Do you know the recovery time and what you will need during it?', { blocking: true, when: treatment, options: YES_NO }),
  q('explained_tests_reason', 'consent', 'choice', 'هل شرح لك الطبيب سبب هذه الفحوص وما الذي سيتغير بنتائجها؟', 'Has a doctor explained why these tests are needed and what their results would change?', {
    blocking: true, when: is('tests'), options: YES_NO,
  }),
  q('consent_language', 'consent', 'choice', 'هل نموذج الموافقة بلغة تفهمها؟', 'Is the consent form in a language you understand?', { blocking: true, when: decided, options: YES_NO }),
  q('second_opinion', 'consent', 'choice', 'هل أخذت رأياً طبياً ثانياً؟', 'Have you had a second medical opinion?', {
    blocking: true, when: (a) => decided(a) && MAJOR.includes(a.subtype),
    options: [
      opt('agrees', 'نعم، ويتفق مع الأول', 'Yes, and it agrees'),
      opt('differs', 'نعم، ويختلف عن الأول', 'Yes, and it differs'),
      opt('not_yet', 'ليس بعد', 'Not yet'),
    ],
  }),
  q('deadline_days', 'consent', 'number', 'خلال كم يوماً يجب أن تقرر حسب الطبيب؟', 'Within how many days must you decide, per the doctor?', {
    blocking: true, when: (a) => decided(a) && MAJOR.includes(a.subtype) && a.second_opinion === 'not_yet',
  }),

  // ── Licence & safety ──
  q('licence', 'safety', 'choice', 'هل تحققت من ترخيص الطبيب والمنشأة في السجل الرسمي؟', 'Have you checked the doctor\'s and facility\'s licence on the official register?', {
    blocking: true, when: decided,
    options: [
      opt('verified', 'نعم، بنفسي', 'Yes, myself'),
      opt('told', 'قالوا لي إنهم مرخّصون', 'They told me they are'),
      opt('not_checked', 'لم أتحقق بعد', 'Not checked yet'),
      opt('unlicensed', 'غير مرخّصين', 'They are not licensed'),
    ],
  }),
  q('guaranteed', 'safety', 'choice', 'هل يعدونك بنتيجة "مضمونة" أو "شفاء نهائي"؟', 'Are you promised a "guaranteed" result or a "complete cure"?', { blocking: true, when: decided, options: NO_YES }),
  q('unapproved', 'safety', 'choice', 'هل العلاج غير معتمد من الجهات الرقابية (مثل خلايا جذعية خارج تجربة رسمية)؟', 'Is the treatment unapproved by regulators (e.g. stem cells outside an official trial)?', {
    blocking: true, when: decided,
    options: [...NO_YES, opt('unknown', 'لا أعرف', "I don't know")],
  }),
  q('stop_current', 'safety', 'choice', 'هل نُصحت بإيقاف علاجك الحالي من غير طبيبك المعالج؟', 'Has anyone other than your treating doctor told you to stop your current treatment?', {
    blocking: true, when: decided, options: NO_YES,
  }),
  q('payment', 'safety', 'choice', 'كيف ستدفع؟', 'How will you pay?', {
    blocking: true, when: decided,
    options: [
      opt('insurer_or_facility', 'عبر التأمين أو للمستشفى مباشرة بفاتورة', 'Through insurance, or invoiced by the hospital'),
      opt('broker_full', 'المبلغ كاملاً مقدماً لوسيط أو منسق علاج', 'The full amount upfront to a broker or coordinator'),
      opt('personal_or_crypto', 'لحساب شخصي أو بعملات رقمية', 'To a personal account or in crypto'),
    ],
  }),

  // ── Cost & insurance (only ask money details if the patient actually pays out-of-pocket) ──
  q('cost_concern', 'money', 'choice', 'هل التكلفة المالية جزء من قرارك، أم أن التأمين/التغطية الصحية تتحملها بالكامل؟', 'Is financial cost part of your decision, or is it fully covered by insurance/healthcare?', {
    blocking: true, when: decided,
    options: [
      opt('covered_full', 'التأمين أو التغطية الصحية تتحمل التكلفة بالكامل (لا قلق مالي)', 'Fully covered by insurance / healthcare (no cost concern)'),
      opt('self_or_partial', 'سأدفع جزءاً أو كامل التكلفة من جيبي', 'I will pay part or all out of pocket'),
    ],
  }),
  q('written_estimate', 'money', 'choice', 'هل لديك تقدير مكتوب للتكلفة الكاملة؟', 'Do you have a written estimate of the full cost?', { blocking: true, when: (a) => decided(a) && a.cost_concern === 'self_or_partial', options: YES_NO }),
  q('total_cost', 'money', 'number', 'التكلفة الكاملة المتوقعة (العلاج، التخدير، المستشفى، الفحوص، الأدوية، المتابعة)', 'Expected full cost (treatment, anaesthesia, hospital, tests, medicines, follow-up)', { blocking: true, when: (a) => decided(a) && a.cost_concern === 'self_or_partial' }),
  q('insurance_covers', 'money', 'number', 'كم يغطي التأمين منها؟ (0 إن لم يوجد)', 'How much of it does insurance cover? (0 if none)', { blocking: true, notAbove: 'total_cost', when: (a) => decided(a) && a.cost_concern === 'self_or_partial' }),
  q('preauth', 'money', 'choice', 'هل تحتاج موافقة مسبقة من التأمين؟', 'Does your insurer require pre-authorisation?', {
    blocking: true, when: (a) => decided(a) && (a.cost_concern === 'covered_full' || Number(a.insurance_covers) > 0),
    options: [
      opt('not_required', 'غير مطلوبة', 'Not required'),
      opt('obtained', 'مطلوبة وحصلت عليها', 'Required and obtained'),
      opt('missing', 'مطلوبة ولم أحصل عليها بعد', 'Required, not yet obtained'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('in_network', 'money', 'choice', 'هل الجراح وطبيب التخدير والمستشفى كلهم داخل شبكة تأمينك؟', 'Are the surgeon, anaesthetist and facility all in your insurance network?', {
    when: (a, j) => decided(a) && j === 'US' && (a.cost_concern === 'covered_full' || Number(a.insurance_covers) > 0),
    options: [opt('all', 'نعم، كلهم', 'Yes, all'), opt('some_unknown', 'بعضهم أو لا أعرف', 'Some, or not sure'), opt('no', 'لا', 'No')],
  }),
  q('monthly_income', 'money', 'number', 'دخلك الشهري', 'Your monthly income', { blocking: true, when: (a) => decided(a) && a.cost_concern === 'self_or_partial' }),
  q('recovery_weeks', 'money', 'number', 'كم أسبوعاً ستتوقف عن العمل؟ (0 إن لم تتوقف)', 'Weeks off work (0 if none)', { blocking: true, when: (a) => decided(a) && a.cost_concern === 'self_or_partial' }),
  q('liquid_savings', 'money', 'number', 'مدخراتك السائلة', 'Your cash savings', { blocking: true, when: (a) => decided(a) && a.cost_concern === 'self_or_partial' }),

  // ── Recovery & follow-up ──
  q('home_support', 'support', 'choice', 'هل يوجد من يساعدك في البيت أثناء التعافي؟', 'Will someone help you at home during recovery?', {
    blocking: true, when: is('surgery', 'abroad', 'cosmetic', 'long_treatment'), options: YES_NO,
  }),
  q('followup_home', 'support', 'choice', 'هل يوجد طبيب في بلدك سيتابع حالتك بعد العودة؟', 'Is there a doctor at home who will follow you up after you return?', {
    blocking: true, when: is('abroad'), options: YES_NO,
  }),
  q('cooling_off_days', 'support', 'number', 'كم يوماً بين الاستشارة وموعد الإجراء؟', 'Days between the consultation and the procedure date', { blocking: true, when: is('cosmetic') }),
];

export function visibleQuestions(answers, jurisdictionId) {
  return QUESTIONS.filter((x) => !x.when || x.when(answers, jurisdictionId));
}
