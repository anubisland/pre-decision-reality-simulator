// Red lines (hard STOP) and yellow flags for career & jobs (research.md §4).

import { BANDS } from './constants.js';

const bi = (ar, en) => ({ ar, en });
const money = (x) => Math.round(x).toLocaleString();

/** Leaving a salary (to resign or go freelance) with too little to live on meanwhile. */
const leavesSalary = (a) => ['resign', 'freelance'].includes(a.subtype);
const resignTooThin = (a, m) => leavesSalary(a) && m.runwayMonths !== null
  && (m.runwayMonths < BANDS.runwayRedMonths || (m.dependants > 0 && m.runwayMonths < m.searchMonths));

export const RED_LINES = [
  {
    id: 'J1_resign_without_runway',
    test: resignTooThin,
    title: bi('ترك الراتب بلا احتياطي كافٍ', 'Leaving a salary with too little runway'),
    detail: (m) => bi(
      `مدخراتك تكفي ${m.runwayMonths.toFixed(1)} شهر، والبحث عن عمل يستغرق عادة حوالي ${m.searchMonths} أشهر.`,
      `Your savings last ${m.runwayMonths.toFixed(1)} months; a job search usually takes about ${m.searchMonths}.`
    ),
    unlock: bi('ابحث عن عمل وأنت ما زلت في وظيفتك، أو ابنِ احتياطياً يغطي مدة البحث على الأقل.', 'Search while still employed, or build reserves covering at least the expected search.'),
  },
  {
    id: 'J2_verbal_abroad',
    test: (a) => a.subtype === 'abroad' && ['verbal', 'email'].includes(a.offer_form),
    title: bi('سفر للعمل بعرض غير موقّع', 'Moving abroad on an unsigned offer'),
    unlock: bi('لا تستقل ولا تسافر قبل عقد موقّع ومسجل رسمياً في بلد العمل.', 'Do not resign or travel before a signed contract registered in the destination country.'),
  },
  {
    id: 'J3_fees',
    test: (a) => a.fees_requested === 'yes',
    title: bi('يطلبون منك مالاً مقابل الوظيفة', 'You are asked to pay to get the job'),
    unlock: bi('صاحب العمل هو من يدفع رسوم التوظيف والتأشيرة، وأخذها من العامل ممنوع في معظم الدول (اتفاقية منظمة العمل الدولية 181). غالباً نصب.', 'Employers pay recruitment and visa costs; charging workers is banned in most countries (ILO C181). It is usually a scam.'),
  },
  {
    id: 'J4_passport',
    test: (a) => a.passport_kept === 'yes',
    title: bi('حجز جواز السفر', 'Passport retention'),
    unlock: bi('حجز الجواز مخالف للقانون في السعودية والإمارات. لا تقبل هذا الشرط.', 'Keeping your passport is illegal in Saudi Arabia and the UAE. Do not accept it.'),
  },
  {
    id: 'J5_rights_waived',
    test: (a, m) => a.pre_signed_resignation === 'yes' || (m.packageRatio !== null && m.packageRatio < 1),
    title: bi('تتنازل عن حقوقك القانونية', 'Signing away your legal rights'),
    detail: (m) => (m.packageRatio !== null && m.packageRatio < 1
      ? bi(`الحزمة أقل من الحد الأدنى القانوني التقريبي (${money(m.statutoryFloor)}).`, `The package is below the approximate legal minimum (${money(m.statutoryFloor)}).`)
      : bi('الاستقالة الموقّعة مسبقاً باطلة في قانون العمل المصري الجديد، وهي علامة سوء نية في أي مكان.', 'A pre-signed resignation is void under Egypt\'s new labour law and a bad-faith sign anywhere.')),
    unlock: bi('اطلب حقوقك القانونية كاملة مكتوبة، واستشر محامي عمل قبل التوقيع.', 'Ask for your full legal entitlements in writing and see an employment lawyer before signing.'),
  },
  {
    id: 'J6_bond',
    test: (a, m) => (m.bondMonths !== null && m.bondMonths > BANDS.bondIncomeMonths) || m.bondOverSavings,
    title: bi('غرامة خروج أكبر من طاقتك', 'An exit penalty beyond your means'),
    unlock: bi('فاوض لتخفيضها أو جعلها تتناقص مع الوقت، وافحصها في كارت العقود.', 'Negotiate it down or make it taper over time; check it in the contracts card.'),
  },
  {
    id: 'J7_salary_delays',
    test: (a, m) => a.salary_delays === 'yes' && (m.dependants > 0 || (m.runwayMonths !== null && m.runwayMonths < BANDS.runwayRedMonths)),
    title: bi('صاحب عمل يؤخر الرواتب وأنت لا تحتمل التأخير', 'An employer that pays late, and you cannot absorb it'),
    unlock: bi('اطلب ضماناً لانتظام الراتب، أو ابنِ احتياطياً 3 أشهر قبل الانتقال.', 'Get assurance of regular pay, or build 3 months of reserves before moving.'),
  },
  {
    id: 'J8_unregistered_contract',
    test: (a) => a.contract_registered === 'no',
    title: bi('عقد غير مسجل رسمياً في بلد العمل', 'A contract not registered in the destination country'),
    unlock: bi('اطلب تسجيل العقد على المنصة الرسمية (مثل قوى أو وزارة الموارد البشرية) قبل السفر أو دفع أي شيء.', 'Have it registered on the official platform (e.g. Qiwa, MOHRE) before travelling or paying anything.'),
  },
  {
    id: 'J9_unreadable',
    test: (a) => a.language_understood === 'no',
    title: bi('عقد بلغة لا تفهمها', 'A contract in a language you cannot read'),
    unlock: bi('اطلب ترجمة موثوقة قبل التوقيع.', 'Get a trusted translation before signing.'),
  },
  {
    id: 'J10_visa_seller',
    test: (a) => a.visa_third_party === 'yes',
    title: bi('تأشيرة من غير صاحب العمل الفعلي', 'A visa from someone other than your employer'),
    unlock: bi('العمل لدى غير الكفيل مخالف وقد ينتهي بالترحيل. لا تشترِ تأشيرة.', 'Working for someone other than your sponsor is illegal and can end in deportation. Do not buy a visa.'),
  },
];

export const YELLOW_FLAGS = [
  {
    id: 'Y_lower_package', category: 'financial',
    test: (a, m) => m.realRaise !== null && m.realRaise < 0,
    condition: bi('العرض أقل من دخلك الحالي الكامل (مع البدلات والمكافأة المؤكدة): تأكد أن هناك مقابلاً حقيقياً (تطور، استقرار، عمل عن بُعد).', 'The offer is below your current full package: make sure something real compensates (growth, stability, remote work).'),
  },
  {
    id: 'Y_discretionary_bonus', category: 'financial',
    test: (a, m) => m.discretionaryBonusShare !== null && m.discretionaryBonusShare > BANDS.bonusShareYellow,
    condition: bi('جزء كبير من العرض مكافأة غير مضمونة: اطلب جزءاً منها في الراتب الأساسي.', 'A large part is a discretionary bonus: ask to move some of it into base pay.'),
  },
  {
    id: 'Y_gratuity_wait', category: 'financial',
    test: (a, m) => ['resign', 'offer', 'abroad', 'startup'].includes(a.subtype) && m.resignForfeit
      && m.resignForfeit.monthsToNextTier !== null && m.resignForfeit.monthsToNextTier <= BANDS.nextTierMonths && m.resignForfeit.lost > 0,
    condition: bi('ستصل لشريحة أعلى في مكافأة نهاية الخدمة خلال أشهر قليلة: فكّر في تأجيل الاستقالة أو التفاوض على تعويضها.', 'You reach a higher gratuity tier within a few months: consider resigning later or asking the new employer to compensate.'),
  },
  {
    id: 'Y_thin_search_buffer', category: 'financial',
    test: (a, m) => leavesSalary(a) && !resignTooThin(a, m) && m.runwayMonths !== null && m.runwayMonths < m.searchMonths + BANDS.bufferMonths,
    condition: bi('احتياطيك يغطي البحث بالكاد: ابدأ البحث قبل الاستقالة.', 'Your reserves barely cover the search: start looking before you resign.'),
  },
  {
    id: 'Y_startup', category: 'financial',
    test: (a, m) => a.subtype === 'startup' && (a.equity_documented !== 'yes' || m.startupRunway === null || m.startupRunway < BANDS.startupRunwayMonths),
    condition: bi('الأسهم بلا وثيقة أو تمويل الشركة قصير: لا تعتمد على الأسهم واحسب العرض بالراتب فقط.', 'Undocumented equity or short company runway: value the offer on cash pay only.'),
  },
  {
    id: 'Y_retrain_long', category: 'financial',
    test: (a, m) => m.retrainBreakEvenMonths !== null && m.retrainBreakEvenMonths > BANDS.retrainBreakEvenMonths,
    condition: bi('تحتاج أكثر من 3 سنوات لتسترد تكلفة التأهيل: تأكد أنه اختيار مهني وليس مالياً فقط، وجرّب المجال قبل الالتزام.', 'Recovering the retraining cost takes over 3 years: make sure it is a career choice, and try the field first.'),
  },
  {
    id: 'Y_client_concentration', category: 'financial',
    test: (a, m) => m.topClientShare !== null && m.topClientShare > BANDS.clientConcentration,
    condition: bi('عميل واحد يمثل معظم دخلك: نوّع العملاء قبل ترك الوظيفة.', 'One client is most of your income: diversify before leaving your job.'),
  },
  {
    id: 'Y_package_negotiate', category: 'legal',
    test: (a, m) => m.packageRatio !== null && m.packageRatio >= 1 && m.packageRatio < BANDS.packageNegotiate,
    condition: bi('الحزمة قريبة من الحد الأدنى القانوني: فاوض على مهلة الإخطار والإجازات المستحقة ومزايا إضافية.', 'The package is close to the legal minimum: negotiate notice pay, accrued leave and extras.'),
  },
  {
    // We model the legal minimum only for SA, AE and UK; elsewhere say so instead of passing silently.
    id: 'Y_floor_unchecked', category: 'legal',
    test: (a, m) => a.subtype === 'package' && m.statutoryFloor === null,
    condition: bi('لا نستطيع حساب الحد الأدنى القانوني لحزمة إنهاء الخدمة في بلدك بعد: راجعها مع محامي عمل أو مكتب العمل قبل التوقيع.', 'We cannot yet compute the legal minimum package in your country: check it with an employment lawyer or labour office before signing.'),
  },
  {
    id: 'Y_email_offer', category: 'legal',
    test: (a) => a.subtype !== 'abroad' && ['verbal', 'email'].includes(a.offer_form),
    condition: bi('لا تستقل من عملك الحالي قبل عقد أو خطاب عرض موقّع.', 'Do not resign before a signed contract or offer letter.'),
  },
  {
    id: 'Y_delays_tolerable', category: 'legal',
    test: (a, m) => a.salary_delays === 'yes' && !(m.dependants > 0 || (m.runwayMonths !== null && m.runwayMonths < BANDS.runwayRedMonths)),
    condition: bi('صاحب العمل معروف بتأخير الرواتب: اسأل موظفين حاليين قبل القبول.', 'The employer pays late: ask current staff before accepting.'),
  },
  {
    id: 'Y_pressure', category: 'behaviour',
    test: (a) => a.pressure === 'today',
    condition: bi('العرض الجاد يمنحك أياماً للتفكير: اطلب مهلة.', 'A serious offer gives you days to decide: ask for time.'),
  },
];
