// Intake questions for the vehicles & equipment skill.
// `when(answers)` hides questions that do not apply to this path; `blocking: true` means the
// verdict waits for the answer; "unknown" on a blocking question counts as missing.
// Car loans themselves are examined by the contracts card; here only the payment is used.

const opt = (value, ar, en) => ({ value, label: { ar, en } });
const q = (id, group, type, ar, en, extra = {}) => ({ id, group, type, question: { ar, en }, ...extra });

const YES_NO = [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')];
const is = (...types) => (a) => types.includes(a.subtype);

export const isBuy = is('new', 'used_dealer', 'used_private', 'import', 'equipment');
const usedEquipment = (a) => a.subtype === 'equipment' && a.equipment_condition === 'used';
// Anything second-hand gets the condition, ownership, lien and payment checks.
export const isUsed = (a) => is('used_dealer', 'used_private', 'import')(a) || usedEquipment(a);
const personal = (a) => a.subtype !== 'sell' && a.subtype !== 'equipment'; // personal-budget questions
const financed = (a) => isBuy(a) && a.payment_method === 'financed';

export const GROUPS = {
  basics: { ar: 'نوع القرار', en: 'Decision type' },
  money: { ar: 'الأرقام المالية', en: 'Your numbers' },
  condition: { ar: 'حالة المركبة', en: 'Vehicle condition' },
  legal: { ar: 'الأوراق والبائع', en: 'Papers & seller' },
  timing: { ar: 'التوقيت والضغط', en: 'Timing & pressure' },
};

export const QUESTIONS = [
  // ── Basics ──
  q('subtype', 'basics', 'choice', 'ما نوع قرارك؟', 'What is your decision?', {
    blocking: true,
    options: [
      opt('new', 'شراء سيارة جديدة', 'Buy a new car'),
      opt('used_dealer', 'شراء سيارة مستعملة من معرض', 'Buy a used car from a dealer'),
      opt('used_private', 'شراء سيارة مستعملة من شخص', 'Buy a used car from a private seller'),
      opt('import', 'استيراد سيارة', 'Import a car'),
      opt('lease', 'إيجار طويل المدة', 'Long-term lease'),
      opt('sell', 'بيع سيارتي', 'Sell my car'),
      opt('equipment', 'مركبة أو معدات للعمل', 'A vehicle or equipment for business'),
    ],
  }),
  q('equipment_condition', 'basics', 'choice', 'هل المعدة جديدة أم مستعملة؟', 'Is the equipment new or used?', {
    blocking: true, when: is('equipment'),
    options: [opt('new', 'جديدة', 'New'), opt('used', 'مستعملة', 'Used')],
  }),
  q('payment_method', 'basics', 'choice', 'كيف ستدفع؟', 'How will you pay?', {
    blocking: true, when: isBuy,
    options: [opt('cash', 'كاش', 'Cash'), opt('financed', 'تقسيط أو قرض', 'Instalments or a loan')],
  }),

  // ── Money ──
  q('price', 'money', 'number', 'السعر المطلوب', 'The price', { blocking: true, positive: true, when: (a) => a.subtype !== 'lease' }),
  q('market_price', 'money', 'number', 'سعر سيارات مشابهة في السوق (نفس الموديل والسنة والكيلومترات تقريباً)', 'Market price of similar cars (same model, year, mileage)', {
    blocking: true, positive: true, when: (a) => isUsed(a) || a.subtype === 'sell',
  }),
  q('car_age_years', 'money', 'number', 'عمر المركبة بالسنوات', 'Age of the vehicle (years)', { blocking: true, when: isUsed }),
  q('down_payment', 'money', 'number', 'المقدم', 'Down payment', { blocking: true, notAbove: 'price', when: financed }),
  q('monthly_payment', 'money', 'number', 'القسط الشهري', 'Monthly payment', { blocking: true, positive: true, when: financed }),
  q('loan_months', 'money', 'number', 'مدة القسط بالأشهر', 'Loan term (months)', { blocking: true, positive: true, when: financed }),
  q('lease_monthly', 'money', 'number', 'الإيجار الشهري', 'Monthly lease payment', { blocking: true, positive: true, when: is('lease') }),
  q('lease_km_allowance', 'money', 'number', 'الكيلومترات المسموحة سنوياً في العقد', 'Kilometres allowed per year in the lease', { when: is('lease') }),
  q('usage_km_year', 'money', 'number', 'كم كيلومتراً تقود في السنة تقريباً؟', 'Roughly how many km do you drive a year?', { when: is('lease') }),
  q('fuel_monthly', 'money', 'number', 'تكلفة الوقود أو الشحن شهرياً (اختياري)', 'Monthly fuel or charging cost (optional)', {
    when: (a) => (isBuy(a) && a.subtype !== 'equipment') || a.subtype === 'lease',
  }),
  q('insurance_annual', 'money', 'number', 'التأمين السنوي (اكتب 0 إن لم يوجد)', 'Annual insurance (0 if none)', {
    when: (a) => isBuy(a) || a.subtype === 'lease',
  }),
  q('revenue_monthly', 'money', 'number', 'الدخل الشهري المتوقع من المعدة', 'Expected monthly revenue from the equipment', {
    blocking: true, when: is('equipment'),
  }),
  q('operating_costs_monthly', 'money', 'number', 'تكاليف التشغيل الشهرية (سائق، صيانة، وقود)', 'Monthly operating costs (operator, maintenance, fuel)', {
    blocking: true, when: is('equipment'),
  }),
  q('signed_contracts', 'money', 'choice', 'هل لديك عقود موقّعة مع عملاء لتشغيلها؟', 'Do you have signed client contracts for it?', {
    when: is('equipment'), options: YES_NO,
  }),
  // Personal budget: not for selling, and not for business equipment (judged on its own cash flow).
  q('net_income_monthly', 'money', 'number', 'صافي دخلك الشهري', 'Your net monthly income', { blocking: true, positive: true, when: personal }),
  q('existing_debt_monthly', 'money', 'number', 'أقساطك الحالية الشهرية (اكتب 0 إن لم توجد)', 'Current monthly debt payments (0 if none)', { when: personal }),
  q('monthly_expenses', 'money', 'number', 'مصاريف المعيشة الشهرية', 'Monthly living costs', { blocking: true, when: personal }),
  q('liquid_savings', 'money', 'number', 'السيولة المتاحة الآن (شخصية أو للنشاط)', 'Cash available now (personal or business)', { blocking: true, when: (a) => a.subtype !== 'sell' }),

  // ── Condition (used and imported cars) ──
  q('inspection', 'condition', 'choice', 'هل فُحصت السيارة فحصاً مستقلاً تختاره أنت؟', 'Has the car had an independent inspection of your choice?', {
    blocking: true, when: isUsed,
    options: [
      opt('independent', 'نعم، فحص مستقل اخترته', 'Yes, an independent one I chose'),
      opt('planned', 'ليس بعد، سأفحصها قبل الدفع', 'Not yet, before paying'),
      opt('seller_centre', 'فقط في مركز اختاره البائع', 'Only at a centre the seller chose'),
      opt('refused', 'البائع يرفض الفحص', 'The seller refuses an inspection'),
    ],
  }),
  q('vin_match', 'condition', 'choice', 'هل رقم الشاسيه على السيارة يطابق الأوراق؟', 'Does the chassis number (VIN) on the car match the papers?', {
    blocking: true, when: isUsed,
    options: [opt('yes', 'نعم، تحققت', 'Yes, checked'), opt('no', 'لا يطابق', 'It does not match'), opt('unknown', 'لم أتحقق', 'Not checked')],
  }),
  q('damage', 'condition', 'choice', 'ماذا كشف الفحص عن الحوادث؟', 'What did checks show about damage?', {
    blocking: true, when: (a) => isUsed(a) && !['planned', 'refused'].includes(a.inspection),
    options: [
      opt('none', 'لا حوادث', 'No accidents'),
      opt('minor_disclosed', 'حادث بسيط أخبرني به البائع', 'A minor accident the seller disclosed'),
      opt('major_hidden', 'غرق أو ضرر في الهيكل لم يُذكر', 'Undisclosed flood or chassis damage'),
      opt('unknown', 'لا أعرف بعد', "Don't know yet"),
    ],
  }),
  q('service_history', 'condition', 'choice', 'هل يوجد سجل صيانة؟', 'Is there a service history?', {
    when: isUsed,
    options: [opt('full', 'كامل', 'Full'), opt('partial', 'ناقص', 'Partial'), opt('none', 'لا يوجد', 'None')],
  }),
  q('odometer_doubt', 'condition', 'choice', 'هل تشك في قراءة العداد (لا تتناسب مع حالة السيارة أو السجلات)؟', 'Do you doubt the odometer (does it fit the wear and records)?', {
    when: isUsed, options: [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')],
  }),

  // ── Legal & seller ──
  q('ownership', 'legal', 'choice', 'من يبيع لك السيارة؟', 'Who is selling you the car?', {
    blocking: true, when: isUsed,
    options: [
      opt('owner', 'المالك المسجّل نفسه (أو المعرض باسمه)', 'The registered owner (or dealer in its name)'),
      opt('poa_verified', 'بتوكيل رسمي تحققت منه في جهة إصداره', 'Under a power of attorney I verified at the issuing office'),
      opt('poa_unverified', 'بتوكيل لم أتحقق منه', 'Under a power of attorney I have not verified'),
      opt('not_owner', 'شخص ليس المالك ولا معه توكيل', 'Someone who is not the owner and has no POA'),
    ],
  }),
  q('lien', 'legal', 'choice', 'هل على السيارة قرض أو رهن أو حظر بيع؟', 'Is there a loan, lien or sale ban on the car?', {
    blocking: true, when: isUsed,
    options: [opt('clear', 'لا، تحققت رسمياً', 'No, checked officially'), opt('lien', 'نعم', 'Yes'), opt('unknown', 'لم أتحقق', 'Not checked')],
  }),
  q('customs_status', 'legal', 'choice', 'ما الوضع الجمركي للسيارة؟', "What is the car's customs status?", {
    blocking: true, when: is('import'),
    options: [
      opt('cleared', 'مُفرج عنها نهائياً بأوراق رسمية', 'Fully cleared with official papers'),
      opt('temporary', 'إفراج مؤقت أو غير مكتمل', 'Temporary or incomplete clearance'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('deposit_before_inspection', 'legal', 'choice', 'هل طُلب منك عربون قبل الفحص ومراجعة الأوراق؟', 'Were you asked for a deposit before inspection and paperwork?', {
    blocking: true, when: isUsed, options: [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')],
  }),
  q('payment_to', 'legal', 'choice', 'كيف ستدفع ثمن السيارة؟', 'How will you pay for the car?', {
    blocking: true, when: isUsed,
    options: [
      opt('registry', 'عند نقل الملكية في المرور أو بشيك مصرفي للمالك', 'At the registry transfer, or a bank cheque to the owner'),
      opt('owner_account', 'تحويل لحساب المالك المسجّل', "Transfer to the registered owner's account"),
      opt('personal', 'لحساب شخص آخر', "To another person's account"),
      opt('cash_no_receipt', 'كاش بدون إيصال ونقل ملكية في نفس اليوم', 'Cash with no receipt or same-day transfer'),
    ],
  }),
  q('handover_before_transfer', 'legal', 'choice', 'هل ستسلّم السيارة قبل نقل الملكية واستلام المبلغ كاملاً في حسابك؟', 'Will you hand over the car before transfer and cleared full payment?', {
    blocking: true, when: is('sell'), options: [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')],
  }),
  q('warranty', 'legal', 'choice', 'هل يوجد ضمان مكتوب من البائع؟', 'Is there a written warranty from the seller?', {
    when: is('new', 'used_dealer'), options: YES_NO,
  }),

  // ── Timing ──
  q('pressure', 'timing', 'choice', 'هل يضغط عليك البائع؟', 'Is the seller pressing you?', {
    options: [opt('none', 'لا', 'No'), opt('today', 'نعم، "السعر اليوم فقط"', 'Yes, "today\'s price only"')],
  }),
  q('alternatives_viewed', 'timing', 'number', 'كم سيارة مشابهة عاينت للمقارنة؟', 'How many similar cars have you viewed?', {
    when: (a) => a.subtype !== 'sell',
  }),
];

export function visibleQuestions(answers) {
  return QUESTIONS.filter((x) => !x.when || x.when(answers));
}
