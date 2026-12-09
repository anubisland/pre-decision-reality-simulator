// Red lines (hard STOP) and yellow flags (proceed with conditions) for real estate.
// Each rule reads the answers and the computed metrics; see research.md §4.

import { DTI_BANDS, RUNWAY_MONTHS, TIMING, AREA } from './constants.js';

const pct = (x) => `${Math.round(x * 100)}%`;
const bi = (ar, en) => ({ ar, en });

/** Each red line: test(a, m) → true when triggered. `unlock` says what would clear it. */
export const RED_LINES = [
  {
    id: 'R1_payment_channel',
    test: (a) => ['personal', 'cash_no_receipt'].includes(a.payment_to),
    title: bi('الدفع لحساب شخصي أو نقداً بلا إيصال', 'Payment to a personal account or cash without receipt'),
    unlock: bi('ادفع فقط لحساب ضمان المشروع أو حساب المالك المسجّل، بإيصال رسمي.', "Pay only into the project escrow or the registered owner's account, with an official receipt."),
  },
  {
    id: 'R2_deposit_before_docs',
    test: (a) => a.deposit_before_docs === 'yes',
    title: bi('عربون مطلوب قبل رؤية الأوراق والعقد', 'Deposit demanded before seeing papers and contract'),
    unlock: bi('لا تدفع أي مبلغ حتى تستلم مسودة العقد وأوراق الملكية وتراجعها.', 'Pay nothing until you receive and review the draft contract and title papers.'),
  },
  {
    id: 'R3_not_owner',
    test: (a) => a.seller_is_owner === 'no' || a.landlord_verified === 'no',
    title: bi('من يتعامل معك ليس المالك', 'The counterparty is not the owner'),
    unlock: bi('اطلب سند الملكية أو توكيلاً خاصاً سارياً وتحقق منه في جهة إصداره.', 'Get the title deed or a valid specific POA and verify it at the issuing office.'),
  },
  {
    id: 'R4_no_license',
    test: (a) => a.permit_verified === 'no',
    title: bi('مشروع أو أرض بلا ترخيص', 'Project or plot without a license'),
    unlock: bi('لا تتعامل إلا بعد ظهور الترخيص على البوابة الرسمية.', 'Only proceed once the license appears on the official portal.'),
  },
  {
    id: 'R5_dti_over_cap',
    test: (a, m) => m.dti !== null && m.dti > m.dtiCap.value,
    title: bi('الأقساط فوق الحد الذي تسمح به البنوك', 'Payments exceed the bank lending cap'),
    detail: (m) => bi(`أقساطك ${pct(m.dti)} من دخلك، والحد الأقصى ${pct(m.dtiCap.value)}.`, `Your payments are ${pct(m.dti)} of income; the cap is ${pct(m.dtiCap.value)}.`),
    unlock: bi('قلّل السعر أو أطل المدة أو زِد المقدم حتى تنزل النسبة تحت الحد.', 'Lower the price, extend the term or raise the down payment until the ratio is under the cap.'),
  },
  {
    id: 'R6_cash_shortfall',
    test: (a, m) => m.cashShortfall > 0 || m.lumpCovered === false,
    title: bi('لا تكفي السيولة للمطلوب الآن أو لدفعة قادمة', 'Not enough cash for what is due now or later'),
    unlock: bi('وفّر الفرق قبل التوقيع، أو تفاوض على توزيع الدفعة الكبيرة.', 'Secure the gap before signing, or negotiate to spread the large payment.'),
  },
  {
    id: 'R7_thin_runway',
    test: (a, m) => a.income_stability === 'variable' && m.runwayMonths !== null && m.runwayMonths < RUNWAY_MONTHS.red,
    title: bi('احتياطي أقل من 3 أشهر مع دخل غير ثابت', 'Under 3 months of reserves with unstable income'),
    unlock: bi('ابنِ احتياطياً يغطي 6 أشهر على الأقل قبل الالتزام.', 'Build reserves for at least 6 months before committing.'),
  },
  {
    id: 'R8_disputed',
    test: (a) => a.unit_in_dispute === 'yes',
    title: bi('نزاع أو ورثة لم يتم تقسيمه بينهم أو أرض زراعية', 'Dispute, undivided inheritance or agricultural land'),
    unlock: bi('انتظر حكماً نهائياً أو قسمة مسجلة، وخذ رأي محامٍ.', 'Wait for a final ruling or registered partition; consult a lawyer.'),
  },
  {
    id: 'R9_refused_review',
    test: (a) => a.lawyer_review === 'refused',
    title: bi('رفض إعطاء العقد لمراجعة مستقلة', 'Refusal to allow independent review'),
    unlock: bi('الرفض نفسه علامة خداع قوية؛ ابحث عن عرض آخر.', 'The refusal itself is a strong deception signal; look elsewhere.'),
  },
  {
    id: 'R10_zoning',
    test: (a) => a.zoning_matches_use === 'no',
    title: bi('النشاط غير مسموح في هذا المكان', 'Your activity is not permitted here'),
    unlock: bi('اختر مكاناً يسمح ترخيصه بنشاطك.', 'Choose a place whose license allows your activity.'),
  },
];

/** Yellow flags: category drives the "too many financial flags" downgrade in verdict.js. */
export const YELLOW_FLAGS = [
  {
    id: 'Y_dti_stretched',
    category: 'financial',
    test: (a, m) => {
      if (m.dti === null || m.dti > m.dtiCap.value) return false;
      const penalty = a.income_stability === 'variable' ? DTI_BANDS.unstableIncomePenalty : 0;
      return m.dti > DTI_BANDS.manageable - penalty;
    },
    condition: bi('أقساطك مرهقة: جهّز احتياطياً لـ 6 أشهر قبل التوقيع.', 'Payments are stretched: hold 6 months of reserves before signing.'),
  },
  {
    id: 'Y_runway',
    category: 'financial',
    test: (a, m) => m.runwayMonths !== null && m.runwayMonths < RUNWAY_MONTHS.green && !(a.income_stability === 'variable' && m.runwayMonths < RUNWAY_MONTHS.red),
    condition: bi('احتياطيك بعد الصفقة أقل من 6 أشهر: ارفعه أولاً.', 'Reserves after the deal are under 6 months: raise them first.'),
  },
  {
    id: 'Y_fx_stress',
    category: 'financial',
    test: (a, m) => m.dtiStress.some((s) => s.dti > m.dtiCap.value),
    condition: bi('لو انخفضت عملة دخلك ستتجاوز الحد الآمن: ثبّت السعر بعملتك أو قصّر المدة.', 'A devaluation would push you over the cap: lock the price in your currency or shorten the term.'),
  },
  {
    id: 'Y_costly_installments',
    category: 'financial',
    test: (a, m) => m.effectiveRate !== null && m.effectiveRate > m.altReturnRate.value,
    condition: bi('التقسيط "بدون فوائد" فيه فائدة مخفية مرتفعة: قارن بالخصم النقدي والتمويل البنكي.', 'The "0%" plan hides a high rate: compare with the cash discount and a bank mortgage.'),
  },
  {
    id: 'Y_primary_contract',
    category: 'legal',
    test: (a) => ['primary_chain', 'signature_only', 'poa'].includes(a.title_status),
    condition: bi('الملكية غير مسجلة: محامٍ يتتبع سلسلة العقود حتى المالك الأصلي، وخطة للتسجيل أو دعوى صحة ونفاذ.', 'Title is unregistered: a lawyer traces the full chain, with a plan to register or obtain a validity-and-enforcement ruling.'),
  },
  {
    id: 'Y_permit_told',
    category: 'legal',
    test: (a) => a.permit_verified === 'told',
    condition: bi('تحقق من الترخيص بنفسك على البوابة الرسمية.', 'Verify the license yourself on the official portal.'),
  },
  {
    id: 'Y_lawyer',
    category: 'legal',
    test: (a) => ['planned', 'counterparty'].includes(a.lawyer_review),
    condition: bi('مراجعة محامٍ مستقل قبل أي دفع.', 'Independent lawyer review before any payment.'),
  },
  {
    id: 'Y_lease_unregistered',
    category: 'legal',
    test: (a) => a.lease_registered === 'no',
    condition: bi('سجّل العقد على المنصة الرسمية قبل دفع أي مبلغ.', 'Register the lease on the official platform before paying anything.'),
  },
  {
    id: 'Y_no_delay_penalty',
    category: 'property',
    test: (a) => a.delay_penalty === 'no',
    condition: bi('أضف بنداً مكتوباً لغرامة تأخير التسليم.', 'Add a written late-delivery penalty clause.'),
  },
  {
    id: 'Y_new_developer',
    category: 'property',
    test: (a) => a.developer_delivered !== undefined && a.developer_delivered !== '' && Number(a.developer_delivered) < 2,
    condition: bi('مطور بخبرة تسليم قليلة: اطلب ضماناً بنكياً أو اختر مرحلة شبه منتهية.', 'Developer has few deliveries: ask for a bank guarantee or pick a near-complete phase.'),
  },
  {
    id: 'Y_area_loading',
    category: 'property',
    test: (a, m) => m.area !== null && m.area.loading > AREA.loadingYellow,
    condition: bi('نسبة التحميل عالية: قارن السعر بالمتر الصافي، واكتب المساحة الصافية في العقد.', 'High area loading: compare price per net m² and write the net area into the contract.'),
  },
  {
    id: 'Y_pressure',
    category: 'behaviour',
    test: (a) => a.deadline_pressure === 'today',
    condition: bi('خذ 72 ساعة على الأقل؛ الصفقة الحقيقية تنتظر.', 'Take at least 72 hours; a real deal will wait.'),
  },
  {
    id: 'Y_rushed',
    category: 'behaviour',
    test: (a) => (a.days_considering !== undefined && a.days_considering !== '' && Number(a.days_considering) < TIMING.minDaysConsidering)
      || (a.alternatives_viewed !== undefined && a.alternatives_viewed !== '' && Number(a.alternatives_viewed) < TIMING.minAlternativesViewed),
    condition: bi('عاين 3 عقارات مشابهة على الأقل وفكّر أسبوعاً.', 'View at least 3 comparable properties and take a week.'),
  },
  {
    id: 'Y_emotional',
    category: 'behaviour',
    test: (a) => ['love', 'fomo'].includes(a.emotional_driver),
    condition: bi('اسأل نفسك: لو لم يكن أحد يشتري، هل كنت سأشتري بهذا السعر؟', 'Ask yourself: if nobody else were buying, would I still pay this price?'),
  },
];
