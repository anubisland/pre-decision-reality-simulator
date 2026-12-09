// Intake questions for the real-estate skill.
// `when(answers, jurisdictionId)` hides questions that do not apply to this path.
// `blocking: true` means the verdict waits for this answer (see rules.js).
// "unknown" answers to legal questions are treated as missing, not as neutral.

import { isBuy, isRent } from './calculators.js';

const opt = (value, ar, en) => ({ value, label: { ar, en } });
const q = (id, group, type, ar, en, extra = {}) => ({ id, group, type, question: { ar, en }, ...extra });

const offplan = (a) => a.subtype === 'offplan';
const financed = (a) => isBuy(a) && a.financing && a.financing !== 'cash';
const YES_UNKNOWN_NO = [opt('yes', 'نعم', 'Yes'), opt('unknown', 'لا أعرف', "I don't know"), opt('no', 'لا', 'No')];

export const GROUPS = {
  basics: { ar: 'نوع القرار', en: 'Decision type' },
  money: { ar: 'الأرقام المالية', en: 'Your numbers' },
  legal: { ar: 'الأوراق والطرف الآخر', en: 'Papers & counterparty' },
  property: { ar: 'العقار نفسه', en: 'The property' },
  timing: { ar: 'التوقيت والضغط', en: 'Timing & pressure' },
};

export const QUESTIONS = [
  // ── Basics ──
  q('subtype', 'basics', 'choice', 'ما نوع قرارك العقاري؟', 'What kind of property decision is it?', {
    blocking: true,
    options: [
      opt('ready', 'شراء وحدة جاهزة', 'Buy a ready unit'),
      opt('offplan', 'شراء وحدة تحت الإنشاء', 'Buy off-plan'),
      opt('rent', 'إيجار سكني', 'Rent a home'),
      opt('commercial', 'محل أو مكتب تجاري', 'Shop or office'),
      opt('land', 'شراء أرض', 'Buy land'),
      opt('buy_vs_rent', 'محتار بين الشراء والإيجار', 'Unsure: buy or rent'),
    ],
  }),
  q('deal', 'basics', 'choice', 'شراء أم إيجار للمكان التجاري؟', 'Buying or renting the commercial space?', {
    blocking: true,
    when: (a) => a.subtype === 'commercial',
    options: [opt('buy', 'شراء', 'Buy'), opt('rent', 'إيجار', 'Rent')],
  }),
  q('financing', 'basics', 'choice', 'كيف ستدفع؟', 'How will you pay?', {
    blocking: true,
    when: (a) => isBuy(a),
    options: [
      opt('cash', 'كاش بالكامل', 'Full cash'),
      opt('mortgage', 'تمويل عقاري من بنك', 'Bank mortgage'),
      opt('installments', 'تقسيط من المطور أو البائع', 'Developer / seller installments'),
    ],
  }),

  // ── Money ──
  q('price', 'money', 'number', 'السعر الإجمالي للعقار', 'Total price', { blocking: true, positive: true, when: (a) => isBuy(a) }),
  q('down_payment', 'money', 'number', 'المقدم', 'Down payment', { blocking: true, notAbove: 'price', when: financed }),
  q('installment_monthly', 'money', 'number', 'القسط الشهري', 'Monthly installment', {
    blocking: true, when: (a) => isBuy(a) && a.financing === 'installments',
  }),
  q('installment_years', 'money', 'number', 'مدة التقسيط بالسنوات', 'Installment period (years)', {
    blocking: true, when: (a) => isBuy(a) && a.financing === 'installments',
  }),
  q('annual_payment', 'money', 'number', 'دفعة سنوية إضافية إن وجدت (اكتب 0 إن لم توجد)', 'Extra yearly payment, if any (0 if none)', {
    blocking: true, when: (a) => isBuy(a) && a.financing === 'installments',
  }),
  q('handover_payment', 'money', 'number', 'دفعة الاستلام إن وجدت (اكتب 0 إن لم توجد)', 'Payment due at handover (0 if none)', {
    blocking: true, when: offplan,
  }),
  q('handover_years', 'money', 'number', 'بعد كم سنة موعد الاستلام؟', 'Handover in how many years?', { blocking: true, when: offplan }),
  q('cash_price_offer', 'money', 'number', 'كم السعر لو دفعت كاش؟ (اسأل البائع)', 'Price if paid in cash? (ask the seller)', {
    when: (a) => isBuy(a) && a.financing === 'installments',
  }),
  q('mortgage_rate', 'money', 'number', 'نسبة فائدة التمويل السنوية %', 'Mortgage annual rate %', {
    blocking: true, when: (a) => isBuy(a) && a.financing === 'mortgage',
  }),
  q('mortgage_years', 'money', 'number', 'مدة التمويل بالسنوات', 'Mortgage term (years)', {
    blocking: true, when: (a) => isBuy(a) && a.financing === 'mortgage',
  }),
  q('rent_monthly', 'money', 'number', 'الإيجار الشهري', 'Monthly rent', { blocking: true, positive: true, when: isRent }),
  q('rent_upfront', 'money', 'number', 'المطلوب دفعه مقدماً (تأمين + إيجار مقدم + عمولة)', 'Due upfront (deposit + advance rent + fee)', {
    when: isRent,
  }),
  q('rent_current', 'money', 'number', 'كم تدفع إيجاراً الآن أو إيجار عقار مشابه؟', 'Current rent, or rent of a similar home', {
    blocking: true, when: (a) => a.subtype === 'buy_vs_rent',
  }),
  q('net_income_monthly', 'money', 'number', 'صافي دخل الأسرة الشهري', 'Household net monthly income', { blocking: true, positive: true }),
  q('income_stability', 'money', 'choice', 'ما طبيعة دخلك؟', 'What kind of income is it?', {
    blocking: true,
    options: [
      opt('stable', 'راتب ثابت ومستقر', 'Stable salary'),
      opt('variable', 'متغير / عمل حر / تحويلات', 'Variable / freelance / remittances'),
    ],
  }),
  q('other_debt_monthly', 'money', 'number', 'أقساط أخرى شهرية (سيارة، قرض، بطاقات)', 'Other monthly debt payments'),
  q('monthly_expenses', 'money', 'number', 'مصاريف المعيشة الشهرية بدون السكن', 'Monthly living costs excluding housing', { blocking: true }),
  q('liquid_savings', 'money', 'number', 'مدخراتك السائلة الآن قبل الصفقة', 'Your cash savings now, before the deal', { blocking: true }),
  q('currency_match', 'money', 'choice', 'هل دخلك بنفس عملة السعر أو الأقساط؟', 'Is your income in the same currency as the price?', {
    options: [opt('yes', 'نعم', 'Yes'), opt('no', 'لا، عملة مختلفة', 'No, a different currency')],
  }),

  // ── Legal & counterparty ──
  q('title_status', 'legal', 'choice', 'ما وضع ملكية البائع؟', "What is the seller's title status?", {
    blocking: true,
    when: (a) => isBuy(a) && !offplan(a) && a.subtype !== 'buy_vs_rent',
    options: [
      opt('registered', 'مسجّل رسمياً (شهر عقاري / صك / سند ملكية)', 'Officially registered title deed'),
      opt('primary_chain', 'عقود ابتدائية متسلسلة', 'Chain of primary contracts'),
      opt('signature_only', 'صحة توقيع فقط', 'Signature validation only'),
      opt('poa', 'توكيل', 'Power of attorney'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('seller_is_owner', 'legal', 'choice', 'هل من يوقّع معك هو المالك المسجّل أو يحمل توكيلاً خاصاً سارياً؟', 'Is the signer the registered owner or holder of a valid specific POA?', {
    blocking: true, when: (a) => isBuy(a) && a.subtype !== 'buy_vs_rent', options: YES_UNKNOWN_NO,
  }),
  q('landlord_verified', 'legal', 'choice', 'هل رأيت ما يثبت ملكية المؤجر وهويته؟', "Have you seen proof of the landlord's ownership and ID?", {
    blocking: true, when: isRent, options: YES_UNKNOWN_NO,
  }),
  q('payment_to', 'legal', 'choice', 'إلى أين ستذهب أموالك؟', 'Where does your money go?', {
    blocking: true,
    when: (a) => a.subtype !== 'buy_vs_rent',
    options: [
      opt('escrow', 'حساب ضمان المشروع', 'Project escrow account'),
      opt('company', 'حساب شركة باسمها', 'Company account in its name'),
      opt('owner', 'حساب المالك نفسه', "The owner's own account"),
      opt('personal', 'حساب شخصي لوسيط أو شخص آخر', 'Personal account of a broker / third person'),
      opt('cash_no_receipt', 'نقداً بدون إيصال رسمي', 'Cash without an official receipt'),
    ],
  }),
  q('deposit_before_docs', 'legal', 'choice', 'هل طُلب منك عربون أو جدية حجز قبل رؤية الأوراق والعقد؟', 'Were you asked for a deposit before seeing the papers and contract?', {
    blocking: true,
    when: (a) => a.subtype !== 'buy_vs_rent',
    options: [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')],
  }),
  q('lawyer_review', 'legal', 'choice', 'هل راجع محامٍ مستقل (ليس محامي البائع) الأوراق والعقد؟', 'Has an independent lawyer (not the seller\'s) reviewed the papers?', {
    when: (a) => isBuy(a) && a.subtype !== 'buy_vs_rent',
    options: [
      opt('done', 'نعم، تمت المراجعة', 'Yes, done'),
      opt('planned', 'ليس بعد، لكن سأفعل قبل الدفع', 'Not yet, will do before paying'),
      opt('counterparty', 'محامي البائع أو المطور فقط', "Only the seller's / developer's lawyer"),
      opt('refused', 'البائع رفض إعطائي العقد للمراجعة', 'The seller refused to share the contract'),
    ],
  }),
  q('permit_verified', 'legal', 'choice', 'هل تحققت بنفسك من ترخيص المشروع على البوابة الرسمية؟', 'Did you verify the project license on the official portal yourself?', {
    blocking: true,
    when: (a) => offplan(a) || a.subtype === 'land',
    options: [
      opt('yes', 'نعم، بنفسي', 'Yes, myself'),
      opt('told', 'البائع أخبرني فقط', 'Only the seller told me'),
      opt('no', 'لا يوجد ترخيص', 'There is no license'),
    ],
  }),
  q('unit_in_dispute', 'legal', 'choice', 'هل على العقار نزاع، أو ورثة لم يتم تقسيمه بينهم، أو هي أرض زراعية؟', 'Is the property in dispute, undivided inheritance, or agricultural land?', {
    when: (a) => ['ready', 'land'].includes(a.subtype), options: YES_UNKNOWN_NO,
  }),
  q('zoning_matches_use', 'legal', 'choice', 'هل الترخيص يسمح بالنشاط الذي تريده؟', 'Does the zoning / license allow your intended use?', {
    blocking: true, when: (a) => a.subtype === 'commercial', options: YES_UNKNOWN_NO,
  }),
  q('lease_registered', 'legal', 'choice', 'هل سيُسجَّل العقد على منصة إيجار / إيجاري؟', 'Will the lease be registered on Ejar / Ejari?', {
    when: (a, j) => isRent(a) && (j === 'SA' || j === 'AE'),
    options: [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')],
  }),

  // ── Property ──
  q('gross_area', 'property', 'number', 'المساحة الإجمالية في العقد (م²)', 'Gross area in the contract (m²)', {
    when: (a) => isBuy(a) && a.subtype !== 'land' && a.subtype !== 'buy_vs_rent',
  }),
  q('net_area', 'property', 'number', 'المساحة الصافية الفعلية (م²)', 'Actual net usable area (m²)', {
    when: (a) => isBuy(a) && a.subtype !== 'land' && a.subtype !== 'buy_vs_rent',
  }),
  q('delay_penalty', 'property', 'choice', 'هل في العقد غرامة مكتوبة على المطور إن تأخر التسليم؟', 'Is there a written penalty if delivery is late?', {
    when: offplan, options: [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')],
  }),
  q('developer_delivered', 'property', 'number', 'كم مشروعاً سلّمه المطور في موعده؟', 'How many projects has the developer delivered on time?', {
    when: offplan,
  }),
  q('horizon_years', 'property', 'number', 'كم سنة تنوي البقاء أو الاحتفاظ بالعقار؟', 'How many years will you stay or hold it?', {
    when: (a) => isBuy(a),
  }),

  // ── Timing & pressure ──
  q('deadline_pressure', 'timing', 'choice', 'هل يضغط عليك الطرف الآخر للقرار بسرعة؟', 'Is the other side pressing you to decide fast?', {
    when: (a) => a.subtype !== 'buy_vs_rent',
    options: [
      opt('none', 'لا، الوقت كافٍ', 'No, enough time'),
      opt('hint', 'يلمّح بزيادة السعر قريباً', 'Hints at a price rise'),
      opt('today', 'نعم، عرض "اليوم فقط"', 'Yes, "today only"'),
    ],
  }),
  q('days_considering', 'timing', 'number', 'منذ كم يوم تفكر في هذا العقار تحديداً؟', 'How many days have you considered this property?', {
    when: (a) => a.subtype !== 'buy_vs_rent',
  }),
  q('alternatives_viewed', 'timing', 'number', 'كم عقاراً مشابهاً عاينت للمقارنة؟', 'How many similar properties have you viewed?', {
    when: (a) => a.subtype !== 'buy_vs_rent',
  }),
  q('emotional_driver', 'timing', 'choice', 'ما الدافع الأقوى للقرار؟', 'What drives the decision most?', {
    options: [
      opt('need', 'حاجة حقيقية مدروسة', 'A real, considered need'),
      opt('love', 'أعجبني جداً', 'I fell in love with it'),
      opt('fomo', 'الكل يشتري / الأسعار سترتفع', 'Everyone is buying / prices will rise'),
    ],
  }),
];

export function visibleQuestions(answers, jurisdictionId) {
  return QUESTIONS.filter((x) => !x.when || x.when(answers, jurisdictionId));
}
