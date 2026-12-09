// Red lines and yellow flags for the medical card (research.md §4). None judges a treatment:
// hard lines are emergencies, unlicensed providers and scam signals; 'hold' lines are gaps in
// the patient's information, cost certainty or support that can be closed before deciding.

import { BANDS } from './constants.js';
import { MAJOR } from './questions.js';

const bi = (ar, en) => ({ ar, en });

const CONSENT = ['explained_diagnosis', 'explained_risks', 'explained_alternatives', 'explained_recovery', 'explained_tests_reason'];

export const RED_LINES = [
  {
    id: 'M0_emergency',
    test: (a) => Boolean(a.emergency) && a.emergency !== 'none',
    title: bi('حالة طارئة: اتصل بالإسعاف الآن', 'Emergency: call an ambulance now'),
    unlock: bi('هذا ليس وقت التقييم. اتصل برقم الطوارئ فوراً.', 'This is not the time for a check. Call emergency services now.'),
  },
  {
    id: 'M1_unlicensed',
    test: (a) => a.licence === 'unlicensed',
    title: bi('طبيب أو منشأة غير مرخّصة', 'An unlicensed doctor or facility'),
    unlock: bi('اختر طبيباً ومنشأة تجدهم بنفسك في السجل الرسمي.', 'Choose a doctor and facility you find yourself on the official register.'),
  },
  {
    id: 'M2_guaranteed',
    test: (a) => a.guaranteed === 'yes',
    title: bi('وعد بنتيجة "مضمونة"', 'A "guaranteed" result'),
    unlock: bi('لا يوجد علاج حقيقي بنتيجة مضمونة. هذا الوعد علامة تضليل؛ اطلب رأياً من طبيب آخر.', 'No real treatment guarantees a result. The promise is a warning sign; seek another doctor\'s view.'),
  },
  {
    id: 'M3_unapproved',
    test: (a) => a.unapproved === 'yes',
    title: bi('علاج غير معتمد من الجهات الرقابية', 'A treatment not approved by regulators'),
    unlock: bi('العلاجات غير المعتمدة (مثل الخلايا الجذعية خارج التجارب الرسمية) سبّبت أضراراً موثقة. ناقش البدائل المعتمدة مع طبيبك.', 'Unapproved treatments (such as stem cells outside official trials) have caused documented harm. Discuss approved options with your doctor.'),
  },
  {
    id: 'M4_stop_current',
    test: (a) => a.stop_current === 'yes',
    title: bi('نصيحة بإيقاف علاجك الحالي من غير طبيبك', 'Advice to stop your current treatment from someone other than your doctor'),
    unlock: bi('لا توقف أي علاج إلا بعد الحديث مع طبيبك المعالج.', 'Do not stop any treatment before speaking to your treating doctor.'),
  },
  {
    id: 'M5_payment_channel',
    test: (a) => ['broker_full', 'personal_or_crypto'].includes(a.payment),
    title: bi('دفع كامل مقدماً لوسيط، أو لحساب شخصي، أو بعملات رقمية', 'Full upfront payment to a broker, a personal account, or in crypto'),
    unlock: bi('ادفع للمستشفى نفسه بفاتورة رسمية، ويُفضّل على دفعات.', 'Pay the hospital itself against an official invoice, preferably in stages.'),
  },
  {
    id: 'H1_consent_incomplete', severity: 'hold',
    test: (a) => CONSENT.some((k) => a[k] === 'no'),
    title: bi('ينقصك شرح مهم من الطبيب', 'You are missing key information from the doctor'),
    unlock: bi('اطلب موعداً لتسأل عن: التشخيص، المخاطر، البدائل (ومنها الانتظار)، ومدة التعافي. من حقك أن تفهم قبل أن توافق.', 'Ask for time to cover: the diagnosis, the risks, the alternatives (including waiting), and recovery. You have the right to understand before you consent.'),
  },
  {
    id: 'H2_consent_language', severity: 'hold',
    test: (a) => a.consent_language === 'no',
    title: bi('نموذج الموافقة بلغة لا تفهمها', 'A consent form in a language you do not understand'),
    unlock: bi('اطلب النموذج بلغتك أو مترجماً طبياً قبل التوقيع.', 'Ask for the form in your language, or a medical interpreter, before signing.'),
  },
  {
    id: 'H3_no_second_opinion', severity: 'hold',
    test: (a, m) => MAJOR.includes(a.subtype) && a.second_opinion === 'not_yet' && m.deadlineDays !== null && m.deadlineDays >= BANDS.secondOpinionDays,
    title: bi('لا رأي ثانٍ مع أن الوقت يسمح', 'No second opinion although there is time'),
    unlock: bi('من حقك طلب رأي طبي ثانٍ، والوقت المتاح يسمح بذلك.', 'You have the right to a second opinion, and there is time for one.'),
  },
  {
    id: 'H4_no_estimate', severity: 'hold',
    test: (a) => a.written_estimate === 'no',
    title: bi('لا يوجد تقدير مكتوب للتكلفة', 'No written cost estimate'),
    unlock: bi('اطلب تقديراً مكتوباً يشمل الطبيب والتخدير والمستشفى والفحوص والمتابعة.', 'Ask for a written estimate covering the doctor, anaesthesia, hospital, tests and follow-up.'),
  },
  {
    id: 'H5_preauth_missing', severity: 'hold',
    test: (a) => a.preauth === 'missing',
    title: bi('موافقة التأمين المسبقة لم تصدر', 'Insurance pre-authorisation not yet obtained'),
    unlock: bi('احصل على موافقة التأمين كتابةً قبل الموعد، وإلا قد تتحمل التكلفة كاملة.', 'Get the insurer\'s approval in writing before the date, or you may pay in full.'),
  },
  {
    id: 'H6_no_followup_home', severity: 'hold',
    test: (a) => a.followup_home === 'no',
    title: bi('لا يوجد طبيب يتابعك بعد العودة', 'No doctor to follow you up after you return'),
    unlock: bi('رتّب طبيباً في بلدك يوافق على متابعتك قبل السفر.', 'Arrange a doctor at home who agrees to follow you up before you travel.'),
  },
  {
    id: 'H7_no_home_support', severity: 'hold',
    test: (a) => a.home_support === 'no',
    title: bi('لا أحد يساعدك أثناء التعافي', 'No one to help you during recovery'),
    unlock: bi('رتّب مساعدة في البيت (أسرة، صديق، أو ممرض) قبل الموعد.', 'Arrange help at home (family, a friend, or a carer) before the date.'),
  },
  {
    id: 'H8_cosmetic_cooling_off', severity: 'hold',
    test: (a, m) => a.subtype === 'cosmetic' && m.coolingOffDays !== null && m.coolingOffDays < BANDS.cosmeticCoolingOffDays,
    title: bi('وقت تفكير قصير قبل إجراء تجميلي', 'Too little time to reflect before a cosmetic procedure'),
    unlock: bi('خذ أسبوعين على الأقل بين الاستشارة والإجراء.', 'Allow at least two weeks between the consultation and the procedure.'),
  },
  {
    id: 'H9_licence_unchecked', severity: 'hold',
    test: (a) => a.licence === 'not_checked',
    title: bi('لم تتحقق من الترخيص بعد', 'Licence not checked yet'),
    unlock: bi('ابحث عن اسم الطبيب والمنشأة في السجل الرسمي؛ يستغرق ذلك دقائق.', 'Look up the doctor and facility on the official register; it takes minutes.'),
  },
];

export const YELLOW_FLAGS = [
  {
    id: 'Y_licence_told', category: 'legal',
    test: (a) => a.licence === 'told',
    condition: bi('تحقق من الترخيص بنفسك في السجل الرسمي.', 'Check the licence yourself on the official register.'),
  },
  {
    id: 'Y_network', category: 'financial',
    test: (a) => ['some_unknown', 'no'].includes(a.in_network),
    condition: bi('تأكد كتابياً أن الجراح وطبيب التخدير والمستشفى داخل شبكتك لتجنب فواتير مفاجئة.', 'Confirm in writing that the surgeon, anaesthetist and facility are in-network to avoid surprise bills.'),
  },
  {
    id: 'Y_cost_burden', category: 'financial',
    test: (a, m) => (m.oopShareIncome !== null && m.oopShareIncome > BANDS.oopIncomeYellow)
      || (m.oopShareSavings !== null && m.oopShareSavings > BANDS.oopSavingsYellow),
    condition: bi('ما ستدفعه من جيبك كبير مقارنة بدخلك أو مدخراتك: اسأل عن الدفع على مراحل، أو التأمين، أو بدائل أقل تكلفة.', 'Your out-of-pocket share is large for your income or savings: ask about staged payment, coverage, or lower-cost options.'),
  },
  {
    id: 'Y_opinions_differ', category: 'behaviour',
    test: (a) => a.second_opinion === 'differs',
    condition: bi('الرأيان مختلفان: اطلب من الطبيبين شرح سبب الاختلاف، أو رأياً ثالثاً.', 'The two opinions differ: ask both doctors to explain why, or seek a third.'),
  },
];
