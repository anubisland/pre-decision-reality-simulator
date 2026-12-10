// Intake questions for the career & jobs skill.
// `when(answers, jurisdictionId)` hides questions that do not apply to this path;
// `blocking: true` means the verdict waits; "unknown" on a blocking question counts as missing.
// Quitting to start a business → business card; the move itself abroad → life-moves card;
// the money side of a training bond → contracts card.

const opt = (value, ar, en) => ({ value, label: { ar, en } });
const q = (id, group, type, ar, en, extra = {}) => ({ id, group, type, question: { ar, en }, ...extra });

const YES_NO = [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')];
const NO_YES = [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')];
const is = (...types) => (a) => types.includes(a.subtype);

export const hasOffer = is('offer', 'abroad', 'startup');
const employed = (a) => a.subtype !== 'freelance';
const gratuityCountry = (j) => ['SA', 'AE', 'UK'].includes(j);

export const GROUPS = {
  basics: { ar: 'نوع القرار', en: 'Decision type' },
  current: { ar: 'وضعك الحالي', en: 'Your current job' },
  offer: { ar: 'العرض الجديد', en: 'The new offer' },
  legal: { ar: 'العقد وصاحب العمل', en: 'Contract & employer' },
  personal: { ar: 'أمانك المالي', en: 'Your safety net' },
  timing: { ar: 'التوقيت والضغط', en: 'Timing & pressure' },
};

export const QUESTIONS = [
  q('subtype', 'basics', 'choice', 'ما نوع قرارك؟', 'What is your decision?', {
    blocking: true,
    options: [
      opt('offer', 'قبول عرض عمل أو تخفيض راتب في نفس البلد', 'Accept a job offer or a pay cut in the same country'),
      opt('resign', 'الاستقالة بدون عمل بديل', 'Resign without another job'),
      opt('switch', 'تغيير المجال أو إعادة التأهيل', 'Switch field or retrain'),
      opt('abroad', 'قبول عمل في بلد آخر', 'Accept a job abroad'),
      opt('startup', 'عرض من شركة ناشئة مع أسهم', 'A startup offer with equity'),
      // A pay cut in the same job is judged as an offer (the new pay vs the current one).
      opt('package', 'حزمة إنهاء خدمة معروضة علي', 'A redundancy package offered to me'),
      opt('freelance', 'العمل الحر لعملاء', 'Go freelance'),
    ],
  }),

  // ── Current job ──
  q('cur_base', 'current', 'number', 'راتبك الأساسي الشهري الحالي (اكتب 0 إن كنت بلا عمل حالياً)', 'Your current monthly base salary (0 if currently unemployed)', { blocking: true, when: employed }),
  q('cur_allowances', 'current', 'number', 'بدلاتك الشهرية الحالية (سكن، مواصلات) — 0 إن لم توجد', 'Current monthly allowances (housing, transport), 0 if none', { when: employed }),
  q('cur_bonus_annual', 'current', 'number', 'مكافأتك السنوية الحالية — 0 إن لم توجد', 'Current yearly bonus, 0 if none', { when: hasOffer }),
  q('years_service', 'current', 'number', 'سنوات خدمتك في عملك الحالي', 'Years of service in your current job', {
    blocking: true, when: (a, j) => ['resign', 'package', 'offer', 'abroad', 'startup'].includes(a.subtype) && gratuityCountry(j),
  }),
  q('age', 'current', 'number', 'عمرك', 'Your age', { blocking: true, positive: true, when: (a, j) => a.subtype === 'package' && j === 'UK' }),

  // ── Offer ──
  q('off_base', 'offer', 'number', 'الراتب الأساسي الشهري المعروض', 'Offered monthly base salary', { blocking: true, positive: true, when: hasOffer }),
  q('off_allowances', 'offer', 'number', 'البدلات الشهرية المعروضة — 0 إن لم توجد', 'Offered monthly allowances, 0 if none', { when: hasOffer }),
  q('off_bonus_annual', 'offer', 'number', 'المكافأة السنوية المعروضة — 0 إن لم توجد', 'Offered yearly bonus, 0 if none', { when: hasOffer }),
  q('bonus_certainty', 'offer', 'choice', 'هل المكافأة مضمونة؟', 'How certain is the bonus?', {
    when: (a) => hasOffer(a) && Number(a.off_bonus_annual) > 0,
    options: [
      opt('contractual', 'مكتوبة في العقد', 'Written in the contract'),
      opt('usually', 'تُصرف عادة', 'Usually paid'),
      opt('discretionary', 'حسب تقدير الشركة', 'At the company\'s discretion'),
    ],
  }),
  q('offer_form', 'offer', 'choice', 'ما شكل العرض؟', 'What form is the offer in?', {
    blocking: true, when: hasOffer,
    options: [
      opt('signed', 'عقد موقّع أو خطاب عرض رسمي', 'A signed contract or formal offer letter'),
      opt('email', 'رسالة بريد إلكتروني فقط', 'Only an email'),
      opt('verbal', 'شفهي أو على واتساب', 'Verbal or WhatsApp'),
    ],
  }),
  q('equity_documented', 'offer', 'choice', 'هل حصة الأسهم مكتوبة في وثيقة منح رسمية (عدد، سعر، مدة استحقاق)؟', 'Is the equity in a formal grant (number, strike, vesting)?', {
    when: is('startup'), options: YES_NO,
  }),
  q('startup_runway_months', 'offer', 'number', 'كم شهراً يكفي تمويل الشركة؟ (اسألهم)', "How many months of funding does the startup have? (ask them)", { when: is('startup') }),
  q('package_offered', 'offer', 'number', 'قيمة الحزمة المعروضة', 'The package offered', { blocking: true, positive: true, when: is('package') }),
  q('training_cost', 'offer', 'number', 'تكلفة التدريب أو الدراسة', 'Cost of the training or study', { blocking: true, when: is('switch') }),
  q('training_months_unpaid', 'offer', 'number', 'كم شهراً ستكون بلا دخل أثناء التدريب؟', 'Months without income during training', { blocking: true, when: is('switch') }),
  q('new_field_salary', 'offer', 'number', 'الراتب المتوقع في المجال الجديد بعد 3 سنوات', 'Expected salary in the new field after 3 years', { blocking: true, positive: true, when: is('switch') }),
  q('top_client_share', 'offer', 'number', 'كم % من دخلك سيأتي من أكبر عميل؟', 'What % of income will come from your largest client?', {
    blocking: true, max: 100, when: is('freelance'),
  }),

  // ── Contract & employer ──
  q('fees_requested', 'legal', 'choice', 'هل طُلب منك دفع أي مبلغ (رسوم توظيف، تأشيرة، تدريب، تأمين)؟', 'Were you asked to pay anything (recruitment, visa, training, deposit)?', {
    blocking: true, when: (a) => hasOffer(a) || a.subtype === 'switch', options: NO_YES,
  }),
  q('passport_kept', 'legal', 'choice', 'هل سيحتفظ صاحب العمل أو المكتب بجواز سفرك؟', 'Will the employer or agency keep your passport?', {
    blocking: true, when: is('abroad'), options: NO_YES,
  }),
  q('contract_registered', 'legal', 'choice', 'هل العقد مسجل على المنصة الرسمية لبلد العمل (مثل قوى أو وزارة الموارد البشرية)؟', "Is the contract registered on the destination's official platform (e.g. Qiwa, MOHRE)?", {
    blocking: true, when: is('abroad'),
    options: [...YES_NO, opt('not_applicable', 'بلد العمل ليس فيه منصة تسجيل عقود', 'The destination has no contract-registration platform'), opt('unknown', 'لا أعرف', "I don't know")],
  }),
  q('visa_third_party', 'legal', 'choice', 'هل التأشيرة من شخص أو جهة غير صاحب العمل الفعلي؟', 'Is the visa from someone other than your actual employer?', {
    blocking: true, when: is('abroad'), options: NO_YES,
  }),
  q('salary_delays', 'legal', 'choice', 'هل لصاحب العمل سجل في تأخير الرواتب؟', 'Does the employer have a history of late salaries?', {
    when: hasOffer, options: [...NO_YES, opt('unknown', 'لا أعرف', "I don't know")],
  }),
  q('pre_signed_resignation', 'legal', 'choice', 'هل يطلبون منك توقيع استقالة مسبقة أو التنازل عن حقوقك؟', 'Are you asked to sign an undated resignation or waive your rights?', {
    blocking: true, when: is('offer', 'abroad', 'startup', 'package'), options: NO_YES,
  }),
  q('language_understood', 'legal', 'choice', 'هل العقد بلغة تفهمها جيداً؟', 'Is the contract in a language you understand well?', {
    blocking: true, when: hasOffer, options: YES_NO,
  }),
  q('bond_penalty', 'legal', 'number', 'غرامة الخروج المبكر أو عدم المنافسة في العقد — 0 إن لم توجد', 'Early-exit or non-compete penalty in the contract, 0 if none', { blocking: true, when: hasOffer }),

  // ── Safety net ──
  q('essential_spend_monthly', 'personal', 'number', 'مصاريف معيشتك الأساسية شهرياً', 'Your essential monthly living costs', { blocking: true, positive: true }),
  q('debt_monthly', 'personal', 'number', 'أقساطك الشهرية — 0 إن لم توجد', 'Monthly debt payments, 0 if none'),
  q('liquid_savings', 'personal', 'number', 'مدخراتك السائلة الآن', 'Your cash savings now', { blocking: true }),
  q('dependants', 'personal', 'number', 'كم شخصاً تعول؟', 'How many people depend on you?', { blocking: true }),

  // ── Timing ──
  q('pressure', 'timing', 'choice', 'هل يضغطون عليك للقرار اليوم؟', 'Are you pressed to decide today?', {
    options: [opt('none', 'لا', 'No'), opt('today', 'نعم', 'Yes')],
  }),
];

export function visibleQuestions(answers, jurisdictionId) {
  return QUESTIONS.filter((x) => !x.when || x.when(answers, jurisdictionId));
}
