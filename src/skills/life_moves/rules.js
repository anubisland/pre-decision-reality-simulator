// Red lines and yellow flags for major life decisions (research.md §4).
// Scams and illegal steps are hard red lines (STOP); fixable gaps use severity 'hold' (STOP FOR NOW).

import { BANDS } from './constants.js';

const pct = (x) => `${Math.round(x * 100)}%`;
const bi = (ar, en) => ({ ar, en });
const money = (x) => Math.round(x).toLocaleString();

export const RED_LINES = [
  {
    id: 'L1_visa_guarantee',
    test: (a) => a.consultant === 'guarantee',
    title: bi('مستشار يضمن التأشيرة أو الإقامة مقابل رسوم', 'A consultant guaranteeing a visa or residency for a fee'),
    unlock: bi('لا أحد يضمن قرار السفارة أو دائرة الهجرة. تعامل فقط مع مستشار مرخّص تجده بنفسك على السجل الرسمي، أو قدّم بنفسك عبر الموقع الحكومي.', 'No one can guarantee an embassy or immigration decision. Use only a licensed consultant you find on the official register, or apply yourself on the government site.'),
  },
  {
    id: 'L2_visitor_to_work',
    test: (a) => a.visa_status === 'visitor',
    title: bi('العمل بتأشيرة زيارة', 'Working on a visit visa'),
    unlock: bi('العمل بتأشيرة زيارة مخالف وقد ينتهي بالترحيل والمنع من الدخول. انتظر تأشيرة العمل.', 'Working on a visit visa is illegal and can end in deportation and a ban. Wait for a work visa.'),
  },
  {
    id: 'L3_dependants_status', severity: 'hold',
    test: (a, m) => a.dependants === 'no_route' || m.uaeSponsorShortfall,
    title: bi('أفراد الأسرة بلا وضع قانوني مضمون', 'Family members without a secure legal status'),
    detail: (m) => (m.uaeSponsorShortfall
      ? bi(`كفالة الأسرة في الإمارات تحتاج راتباً لا يقل عن ${money(m.uaeMinimum)} درهم.`, `Sponsoring family in the UAE needs a salary of at least AED ${money(m.uaeMinimum)}.`)
      : bi('لا يوجد مسار قانوني واضح لإقامة المرافقين.', 'There is no clear legal route for your dependants.')),
    unlock: bi('أمّن مسار إقامة المرافقين قبل انتقالهم: راتب أعلى، سكن من صاحب العمل، أو تأجيل لحاقهم.', 'Secure their residence route before they move: a higher salary, employer housing, or a later move for them.'),
  },
  {
    id: 'L4_below_official_funds', severity: 'hold',
    test: (a, m) => m.canadaMinimum !== null && m.savingsCad !== null && m.savingsCad < m.canadaMinimum,
    title: bi('مدخرات أقل من الحد الرسمي المطلوب', 'Savings below the official minimum'),
    detail: (m) => bi(`كندا تطلب إثبات ${money(m.canadaMinimum)} دولار كندي على الأقل لحجم أسرتك (تقدير لبعض الأحجام).`, `Canada requires proof of at least CAD ${money(m.canadaMinimum)} for your family size (estimate for some sizes).`),
    unlock: bi('ادّخر حتى الحد الرسمي على الأقل قبل التقديم.', 'Save at least the official minimum before applying.'),
  },
  {
    id: 'L5_runway_no_job', severity: 'hold',
    test: (a, m) => a.income_status !== 'signed' && m.runwayMonths !== null && m.runwayMonths < BANDS.runwayRedMonths,
    title: bi('مدخرات أقل من 3 أشهر بلا عمل مضمون', 'Under 3 months of savings with no secured job'),
    detail: (m) => bi(`مدخراتك تكفي ${m.runwayMonths.toFixed(1)} شهر من المعيشة في المكان الجديد.`, `Your savings last ${m.runwayMonths.toFixed(1)} months at the destination.`),
    unlock: bi('ابحث عن عمل وأنت في مكانك الحالي، أو ادّخر 6 أشهر على الأقل.', 'Look for work before moving, or save at least 6 months.'),
  },
  {
    id: 'L6_signing_without_lawyer', severity: 'hold',
    test: (a) => a.about_to_sign === 'yes' && a.lawyer_consulted === 'no',
    title: bi('توقيع اتفاق انفصال أو حضانة بلا محامٍ', 'Signing a separation or custody agreement without a lawyer'),
    unlock: bi('لا توقّع أي تنازل أو تسوية قبل استشارة محامي أحوال شخصية. ما يُوقَّع الآن قد يصعب تغييره.', 'Do not sign any waiver or settlement before seeing a family lawyer. What you sign now can be hard to change.'),
  },
  {
    id: 'L7_irreversible_before_visa', severity: 'hold',
    test: (a) => a.sold_before_visa === 'yes',
    title: bi('خطوة لا رجوع فيها قبل صدور التأشيرة', 'An irreversible step before the visa is granted'),
    unlock: bi('لا تبع بيتك ولا تستقل قبل أن تصدر التأشيرة فعلاً.', 'Do not sell your home or resign before the visa is actually granted.'),
  },
  {
    id: 'L8_wedding_debt', severity: 'hold',
    test: (a, m) => (m.paymentShare !== null && m.paymentShare > BANDS.weddingDebtPaymentShare)
      || (m.debtMonths !== null && m.debtMonths > BANDS.weddingDebtIncomeMonths),
    title: bi('ديون الزواج أكبر من طاقة الأسرة', 'Wedding debt beyond what the household can carry'),
    detail: (m) => bi(
      `الأقساط ${m.paymentShare !== null ? pct(m.paymentShare) : '؟'} من الدخل، والدين يساوي ${m.debtMonths !== null ? m.debtMonths.toFixed(1) : '؟'} شهر من الدخل.`,
      `Payments are ${m.paymentShare !== null ? pct(m.paymentShare) : '?'} of income; the debt equals ${m.debtMonths !== null ? m.debtMonths.toFixed(1) : '?'} months of income.`
    ),
    unlock: bi('قلّلا تكاليف الحفل والتجهيز، أو أجّلا جزءاً منها حتى تنخفض الأقساط تحت 40% من الدخل.', 'Trim the ceremony and furnishing, or defer part of it, until payments fall under 40% of income.'),
  },
];

export const YELLOW_FLAGS = [
  {
    id: 'Y_lower_surplus', category: 'financial',
    test: (a, m) => m.surplusNow !== null && m.surplusAfter !== null && m.surplusAfter < m.surplusNow,
    condition: bi('سيقل ما يتبقى لك شهرياً بعد الانتقال: تأكد أن المكسب (وظيفة، أسرة، تعليم) يستحق ذلك.', 'Your monthly surplus will shrink after the move: make sure the gain (job, family, schooling) is worth it.'),
  },
  {
    id: 'Y_thin_runway', category: 'financial',
    test: (a, m) => m.runwayMonths !== null && m.runwayMonths >= BANDS.runwayRedMonths && m.runwayMonths < BANDS.runwayYellowMonths && a.income_status !== 'signed',
    condition: bi('مدخراتك تكفي أقل من 6 أشهر: ابدأ البحث عن عمل قبل الانتقال.', 'Your savings cover under 6 months: start the job search before moving.'),
  },
  {
    id: 'Y_job_not_signed', category: 'financial',
    test: (a) => a.income_status === 'interviews',
    condition: bi('المقابلات ليست عقداً: لا تنتقل قبل عرض مكتوب.', 'Interviews are not a contract: do not move before a written offer.'),
  },
  {
    id: 'Y_visa_pending', category: 'legal',
    test: (a) => a.visa_status === 'in_process' || a.dependants === 'pending',
    condition: bi('التأشيرة أو أوراق المرافقين قيد المعالجة: لا تلتزم بشيء لا رجوع فيه قبل صدورها.', 'The visa or dependants\' papers are in process: commit to nothing irreversible until they are granted.'),
  },
  {
    id: 'Y_schooling', category: 'property',
    test: (a) => a.schooling_checked === 'no',
    condition: bi('رتّب مدارس الأطفال ولغتهم قبل الانتقال.', "Arrange the children's schooling and language before moving."),
  },
  {
    id: 'Y_family', category: 'behaviour',
    test: (a) => ['some', 'no'].includes(a.family_agreement),
    condition: bi('الأسرة ليست متفقة تماماً: الحوار قبل القرار أرخص من الخلاف بعده.', 'The family is not fully aligned: talking now costs less than conflict later.'),
  },
  {
    id: 'Y_wedding_cost', category: 'financial',
    test: (a, m) => m.weddingMonths !== null && m.weddingMonths > BANDS.weddingCostYellowMonths,
    condition: bi('تكلفة الزواج أكثر من 6 أشهر من دخل الأسرة: فكّرا فيما يمكن تبسيطه.', 'The marriage costs more than 6 months of household income: consider what can be simpler.'),
  },
  {
    id: 'Y_housing', category: 'property',
    test: (a) => a.housing_settled === 'no',
    condition: bi('احسما مكان السكن وتكلفته قبل الزواج.', 'Settle where you will live and its cost before the marriage.'),
  },
  {
    id: 'Y_lawyer_first', category: 'legal',
    test: (a) => a.lawyer_consulted === 'no' && a.about_to_sign !== 'yes',
    condition: bi('استشر محامي أحوال شخصية قبل أي خطوة: الحضانة والنفقة والسكن لها قواعد تختلف بين الدول.', 'See a family lawyer before any step: custody, maintenance and housing rules differ by country.'),
  },
  {
    id: 'Y_documents', category: 'legal',
    test: (a) => a.documents_secured === 'no',
    condition: bi('احتفظ بنسخ آمنة من الأوراق المهمة قبل أي خطوة.', 'Keep safe copies of key documents before any step.'),
  },
  {
    id: 'Y_independence', category: 'financial',
    test: (a, m) => m.independenceMonths !== undefined && m.independenceMonths !== null && m.independenceMonths < BANDS.independenceMonths,
    condition: bi('لن تستطيع تغطية معيشتك وحدك طويلاً: اسأل المحامي عن النفقة، ورتّب مصدر دخل.', 'You cannot cover your living costs alone for long: ask the lawyer about maintenance, and plan an income.'),
  },
  {
    id: 'Y_childcare', category: 'financial',
    test: (a, m) => m.childcareShare !== undefined && m.childcareShare !== null && m.childcareShare > BANDS.childcareShare,
    condition: bi('تكلفة رعاية الطفل أكثر من 20% من الدخل: خطط للميزانية وابحث عن دعم الأسرة أو الإجازات.', 'Childcare is over 20% of income: plan the budget and look at family support or leave.'),
  },
  {
    id: 'Y_leave', category: 'legal',
    test: (a) => a.leave_known === 'no',
    condition: bi('اعرف حقك في الإجازة وراتبها من قانون العمل في بلدك.', 'Find out your leave rights and pay under your labour law.'),
  },
  {
    id: 'Y_care', category: 'financial',
    test: (a, m) => m.careShare !== undefined && m.careShare !== null && m.careShare > BANDS.careShare,
    condition: bi('تكلفة الرعاية أكثر من 30% من الدخل: وزّعوها بين الإخوة أو ابحثوا عن بدائل مدعومة.', 'Care costs over 30% of income: share them among siblings or look for subsidised options.'),
  },
];
