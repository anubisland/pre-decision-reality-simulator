// Intake questions for the contracts & financial-commitments skill.
// `when(answers, jurisdictionId)` hides questions that do not apply to this path.
// `blocking: true` means the verdict waits for this answer (see shared/verdictCore.js).
// "unknown" answers to blocking questions are treated as missing, not as neutral.

const opt = (value, ar, en) => ({ value, label: { ar, en } });
const q = (id, group, type, ar, en, extra = {}) => ({ id, group, type, question: { ar, en }, ...extra });

const YES_NO = [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')];
const NO_YES_UNKNOWN = [opt('no', 'لا', 'No'), opt('unknown', 'لا أعرف', "I don't know"), opt('yes', 'نعم', 'Yes')];

const is = (...types) => (a) => types.includes(a.subtype);
export const isCredit = is('loan', 'card', 'bnpl'); // you borrow
const signsInstrument = is('loan', 'bnpl', 'guarantor', 'service');

export const GROUPS = {
  basics: { ar: 'نوع الالتزام', en: 'Type of commitment' },
  money: { ar: 'الأرقام المالية', en: 'Your numbers' },
  terms: { ar: 'شروط العقد والأوراق', en: 'Contract terms & papers' },
  counterparty: { ar: 'الطرف الآخر', en: 'The other party' },
  timing: { ar: 'التوقيت والضغط', en: 'Timing & pressure' },
};

export const QUESTIONS = [
  // ── Basics ──
  q('subtype', 'basics', 'choice', 'ما نوع الالتزام الذي ستدخل فيه؟', 'What are you about to commit to?', {
    blocking: true,
    options: [
      opt('loan', 'قرض (شخصي، سيارة، من شركة تمويل)', 'A loan (personal, car, finance company)'),
      opt('card', 'بطاقة ائتمان أو سحب على المكشوف', 'Credit card or overdraft'),
      opt('bnpl', 'شراء بالتقسيط / اشترِ الآن وادفع لاحقاً', 'Instalment purchase / buy now pay later'),
      opt('guarantor', 'أن أكون ضامناً (كفيلاً) لشخص آخر', 'Being a guarantor for someone else'),
      opt('lend', 'إقراض مال لقريب أو صديق', 'Lending money to family or a friend'),
      opt('service', 'توقيع عقد خدمة أو توريد أو شراكة', 'Signing a service, supply or partnership contract'),
    ],
  }),

  // ── Money ──
  q('amount', 'money', 'number', 'المبلغ (أصل القرض، أو قيمة الضمان، أو المبلغ المُقرض، أو قيمة العقد)', 'The amount (loan principal, guaranteed sum, money lent, or contract value)', {
    blocking: true, positive: true, when: (a) => a.subtype !== 'bnpl',
  }),
  q('cash_price', 'money', 'number', 'سعر السلعة لو دفعت كاش', 'The cash price of the item', { blocking: true, positive: true, when: is('bnpl') }),
  q('new_payment_monthly', 'money', 'number', 'القسط الشهري المطلوب منك', 'Your monthly payment', { blocking: true, positive: true, when: isCredit }),
  q('term_months', 'money', 'number', 'عدد الأشهر', 'Number of months', { blocking: true, positive: true, when: is('loan', 'bnpl') }),
  q('rate_type', 'money', 'choice', 'كيف عرضوا عليك الفائدة؟', 'How was the interest presented to you?', {
    blocking: true,
    when: is('loan'),
    options: [
      opt('flat', 'نسبة ثابتة (Flat) على أصل المبلغ', 'A flat rate on the original amount'),
      opt('reducing', 'نسبة سنوية متناقصة / APR', 'An APR / reducing-balance rate'),
      opt('zero', '"بدون فوائد"', '"Zero interest"'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('rate_value', 'money', 'number', 'نسبة الفائدة المعلنة % سنوياً', 'The quoted annual rate %', {
    blocking: true, when: (a) => a.subtype === 'loan' && ['flat', 'reducing'].includes(a.rate_type),
  }),
  q('upfront_fees', 'money', 'number', 'رسوم مقدمة (إدارية، ملف، تأمين) — اكتب 0 إن لم توجد', 'Upfront fees (admin, file, insurance), 0 if none', {
    blocking: true, when: is('loan', 'bnpl'),
  }),
  q('purpose', 'money', 'choice', 'لماذا تحتاج هذا المال؟', 'What is the money for?', {
    when: is('loan', 'card'),
    options: [
      opt('need', 'حاجة ضرورية (علاج، تعليم، سكن)', 'An essential need (health, education, housing)'),
      opt('asset', 'شراء أصل (سيارة، أجهزة)', 'Buying an asset (car, appliances)'),
      opt('consumption', 'استهلاك (سفر، مناسبة، هاتف)', 'Consumption (travel, event, phone)'),
      opt('repay_debt', 'سداد دين آخر', 'Repaying another debt'),
      opt('business', 'مشروع أو استثمار', 'A business or investment'),
    ],
  }),
  q('borrower_payment_monthly', 'money', 'number', 'قسط المقترض الشهري الذي تضمنه', "The borrower's monthly payment you guarantee", {
    blocking: true, positive: true, when: is('guarantor'),
  }),
  q('guarantee_months', 'money', 'number', 'كم شهراً متبقياً على القرض المضمون؟', 'Months remaining on the guaranteed loan', {
    blocking: true, positive: true, when: is('guarantor'),
  }),
  q('net_income_monthly', 'money', 'number', 'صافي دخلك الشهري', 'Your net monthly income', { blocking: true, positive: true }),
  q('income_stability', 'money', 'choice', 'ما طبيعة دخلك؟', 'What kind of income is it?', {
    blocking: true,
    options: [opt('stable', 'راتب ثابت ومستقر', 'Stable salary'), opt('variable', 'متغير / عمل حر', 'Variable / freelance')],
  }),
  q('existing_debt_monthly', 'money', 'number', 'أقساطك الحالية الشهرية كلها (اكتب 0 إن لم توجد)', 'All your current monthly debt payments (0 if none)', {
    when: (a) => a.subtype !== 'service',
  }),
  q('monthly_expenses', 'money', 'number', 'مصاريف المعيشة الشهرية', 'Monthly living costs', { blocking: true }),
  q('liquid_savings', 'money', 'number', 'مدخراتك السائلة الآن', 'Your cash savings now', { blocking: true }),

  // ── Terms & papers ──
  q('blank_fields', 'terms', 'choice', 'هل في أي ورقة ستوقّعها خانة فارغة (مبلغ، تاريخ، اسم، صفحة)؟', 'Is any field blank in what you will sign (amount, date, name, page)?', {
    blocking: true, when: (a) => a.subtype !== 'lend' || a.written_terms === 'yes', options: NO_YES_UNKNOWN,
  }),
  q('collateral', 'terms', 'choice', 'ما الضمان الذي ستقدمه أو توقّعه؟', 'What security will you give or sign?', {
    blocking: true, // drives the trust-receipt and cheque red lines
    when: signsInstrument,
    options: [
      opt('none', 'لا شيء', 'None'),
      opt('salary', 'تحويل راتب', 'Salary assignment'),
      opt('promissory', 'سند لأمر / كمبيالة بمبلغ وتاريخ', 'Promissory note with amount and date'),
      opt('cheque', 'شيك ضمان', 'Security cheque'),
      opt('trust_receipt', 'إيصال أمانة', 'Trust receipt (إيصال أمانة)'),
      opt('asset', 'رهن أصل (سيارة، ذهب، عقار)', 'Pledge of an asset (car, gold, property)'),
    ],
  }),
  q('cheque_covered', 'terms', 'choice', 'هل ستغطي قيمة الشيك في حسابك بتاريخه بالتأكيد؟', 'Will the cheque surely be covered on its date?', {
    blocking: true, when: (a) => a.collateral === 'cheque', options: YES_NO,
  }),
  q('copy_received', 'terms', 'choice', 'هل ستحصل على نسخة موقّعة من كل ما توقّعه؟', 'Will you get a signed copy of everything you sign?', {
    blocking: true, when: (a) => a.subtype !== 'lend', options: YES_NO,
  }),
  q('language_understood', 'terms', 'choice', 'هل العقد بلغة تقرؤها وتفهمها جيداً؟', 'Is the contract in a language you read well?', {
    blocking: true, when: (a) => a.subtype !== 'lend', options: [...YES_NO, opt('unknown', 'لم أقرأه بعد', "I haven't read it yet")],
  }),
  q('early_repayment', 'terms', 'choice', 'هل يمكنك السداد المبكر؟', 'Can you repay early?', {
    when: is('loan'),
    options: [
      opt('allowed', 'نعم بدون غرامة', 'Yes, no penalty'),
      opt('penalty', 'نعم مع غرامة', 'Yes, with a penalty'),
      opt('not_allowed', 'غير مسموح', 'Not allowed'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('acceleration', 'terms', 'choice', 'متى يصبح القرض كله مستحقاً فوراً إن تأخرت؟', 'When does the whole loan fall due if you are late?', {
    when: is('loan', 'guarantor'),
    options: [
      opt('none', 'لا يوجد هذا الشرط', 'No such clause'),
      opt('after_2plus', 'بعد قسطين أو أكثر', 'After 2 or more missed payments'),
      opt('after_1', 'بعد قسط واحد', 'After a single missed payment'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('guarantee_scope', 'terms', 'choice', 'ما حدود الضمان المكتوب؟', 'What limits does the written guarantee have?', {
    blocking: true,
    when: is('guarantor'),
    options: [
      opt('limited', 'مبلغ ومدة محددان', 'A fixed amount and period'),
      opt('unlimited', 'مفتوح (كل الديون الحالية والمستقبلية)', 'Open-ended (all present and future debts)'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('guarantee_joint', 'terms', 'choice', 'هل الضمان "تضامني" (يمكن مطالبتك قبل المقترض)؟', 'Is it a joint guarantee (you can be pursued before the borrower)?', {
    when: is('guarantor'), options: NO_YES_UNKNOWN,
  }),
  q('written_terms', 'terms', 'choice', 'هل ستكتبان اتفاقاً بالمبلغ وموعد السداد؟', 'Will you write down the amount and repayment date?', {
    when: is('lend'), options: YES_NO,
  }),
  q('can_afford_to_lose', 'terms', 'choice', 'لو لم يرجع هذا المال أبداً، هل تتأثر حياتك؟', 'If this money never came back, would your life change?', {
    blocking: true,
    when: is('lend', 'guarantor'),
    options: [opt('yes', 'لا تتأثر', 'No'), opt('hard', 'ستصعب علي', 'It would be hard'), opt('no', 'نعم، سأتضرر كثيراً', 'Yes, badly')],
  }),
  q('auto_renewal', 'terms', 'choice', 'هل يتجدد العقد تلقائياً؟', 'Does the contract renew automatically?', { when: is('service'), options: YES_NO }),
  q('liability_cap', 'terms', 'choice', 'هل مسؤوليتك في العقد محددة بسقف؟', 'Is your liability capped?', {
    when: is('service'),
    options: [opt('capped', 'نعم محددة', 'Yes, capped'), opt('unlimited', 'مفتوحة', 'Unlimited'), opt('unknown', 'لا أعرف', "I don't know")],
  }),
  q('personal_guarantee_inside', 'terms', 'choice', 'هل يجعلك العقد ضامناً شخصياً لالتزامات شركتك؟', 'Does it make you personally liable for your company?', {
    when: is('service'), options: NO_YES_UNKNOWN,
  }),
  q('jurisdiction', 'terms', 'choice', 'أين تُحل النزاعات؟', 'Where are disputes settled?', {
    when: is('service'),
    options: [opt('local', 'محاكم بلدي', 'My local courts'), opt('foreign', 'محاكم أو تحكيم في الخارج', 'Foreign courts or arbitration'), opt('unknown', 'لا أعرف', "I don't know")],
  }),

  // ── Counterparty ──
  q('lender_licensed', 'counterparty', 'choice', 'هل تحققت بنفسك أن الجهة مرخّصة على السجل الرسمي؟', 'Did you check the lender yourself on the official register?', {
    blocking: true,
    when: isCredit,
    options: [
      opt('yes', 'نعم، بنفسي', 'Yes, myself'),
      opt('told', 'قالوا لي إنها مرخصة', 'They told me so'),
      opt('no', 'غير مرخصة', 'It is not licensed'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('upfront_payment_requested', 'counterparty', 'choice', 'هل طلبوا منك دفع أي مبلغ قبل صرف القرض؟', 'Were you asked to pay anything before receiving the loan?', {
    blocking: true, when: is('loan'), options: [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')],
  }),
  q('borrower_track_record', 'counterparty', 'choice', 'كيف سجل المقترض في السداد؟', "What is the borrower's repayment record?", {
    when: is('guarantor', 'lend'),
    options: [
      opt('good', 'سدد ديوناً سابقة في موعدها', 'Repaid past debts on time'),
      opt('none', 'لم يقترض من قبل', 'Never borrowed before'),
      opt('bad', 'تعثر من قبل', 'Has defaulted before'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),

  // ── Timing ──
  q('pressure', 'timing', 'choice', 'هل يضغط عليك أحد للتوقيع بسرعة؟', 'Is anyone pressing you to sign quickly?', {
    options: [
      opt('none', 'لا', 'No'),
      opt('deadline', 'نعم، "العرض ينتهي اليوم"', 'Yes, "the offer ends today"'),
      opt('relative', 'نعم، قريب أو صديق يلحّ', 'Yes, a relative or friend insists'),
    ],
  }),
  q('days_considering', 'timing', 'number', 'منذ كم يوم تفكر في هذا الالتزام؟', 'How many days have you been considering this?'),
];

export function visibleQuestions(answers) {
  return QUESTIONS.filter((x) => !x.when || x.when(answers));
}
