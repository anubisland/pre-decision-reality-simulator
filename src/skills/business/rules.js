// Red lines (hard STOP) and yellow flags for business & investment (research.md §4).

import { BANDS } from './constants.js';

const pct = (x) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '∞');
const bi = (ar, en) => ({ ar, en });
const has = (v) => v !== undefined && v !== '';

/** Stressed cash runs out before the business covers its costs (or it never does). */
const runsOutFirst = (m) => m.stressed && (m.stressed.breakEvenMonth === null || m.stressed.runwayMonths < m.stressed.breakEvenMonth);

export const RED_LINES = [
  {
    id: 'B1_guaranteed_return',
    // Any guarantee of profit or capital from a private offer is itself the warning sign,
    // whatever the rate (and is not valid in a sharia mudarabah).
    test: (a) => a.return_guaranteed === 'yes',
    title: bi('ربح أو رأس مال "مضمون"', 'A "guaranteed" profit or capital'),
    detail: (m) => (m.promisedAnnual !== null
      ? bi(
        `الوعد يساوي حوالي ${pct(m.promisedAnnual)} سنوياً، بينما العائد الآمن حوالي ${pct(m.riskFree.value)}. الاستثمار الحقيقي لا يضمن الربح؛ وفي المضاربة الشرعية لا يُضمن الربح أصلاً.`,
        `The promise is about ${pct(m.promisedAnnual)} a year, against a safe ${pct(m.riskFree.value)}. Real investments do not guarantee profit; in a sharia mudarabah profit cannot be guaranteed at all.`
      )
      : bi('الاستثمار الحقيقي لا يضمن الربح؛ وفي المضاربة الشرعية لا يُضمن الربح أصلاً.', 'Real investments do not guarantee profit; in a sharia mudarabah profit cannot be guaranteed at all.')),
    unlock: bi('هذه علامة نصب كلاسيكية (مخطط بونزي). لا تدفع.', 'This is a classic scam sign (Ponzi scheme). Do not pay.'),
  },
  {
    id: 'B2_unlicensed',
    test: (a) => a.licensed === 'no',
    title: bi('جهة غير مرخّصة أو في قائمة تحذيرات', 'Unlicensed, or on a regulator warning list'),
    unlock: bi('لا تستثمر إلا مع جهة تجدها بنفسك على سجل الهيئة الرقابية.', 'Invest only with a firm you find yourself on the regulator\'s register.'),
  },
  {
    id: 'B3_payment_channel',
    test: (a) => a.subtype === 'invest_offer' && ['personal', 'cash', 'crypto'].includes(a.payment_method),
    title: bi('الدفع نقداً أو بعملات رقمية أو لحساب شخصي', 'Paying in cash, crypto or to a personal account'),
    unlock: bi('الاستثمار الحقيقي يُدفع بتحويل بنكي لحساب شركة مرخصة باسمها.', "Real investments are paid by bank transfer to a licensed company's own account."),
  },
  {
    id: 'B4_no_agreement',
    test: (a, m) => a.written_agreement === 'no' && m.exposure !== null && m.exposure > BANDS.materialStake,
    title: bi('شراكة بمبلغ كبير بلا عقد مكتوب', 'A sizeable partnership with no written agreement'),
    unlock: bi('اكتبا عقداً يحدد الحصص والأدوار وتوزيع الأرباح وطريقة الخروج، ووثّقاه، قبل دفع أي مبلغ.', 'Write and register an agreement on shares, roles, profit split and exit before paying anything.'),
  },
  {
    id: 'B5_partner_controls_money',
    test: (a) => a.bank_control === 'partner_hidden',
    title: bi('الشريك يتحكم في المال وحده دون أن ترى الحسابات', 'Your partner controls the money and you see no accounts'),
    unlock: bi('اشترط توقيعاً مشتركاً أو اطلاعاً دائماً على كشوف الحساب.', 'Require joint signatures or permanent access to the statements.'),
  },
  {
    id: 'B6_pyramid_or_secrecy',
    test: (a) => a.referral_rewards === 'yes' || a.secrecy === 'yes',
    title: bi('ربح مقابل جلب مستثمرين، أو سرية وضغط', 'Pay for recruiting investors, or secrecy and pressure'),
    unlock: bi('هذه علامات المخطط الهرمي: الأرباح تأتي من أموال المنضمين الجدد. لا تدفع.', 'These mark a pyramid scheme: "profits" come from newcomers\' money. Do not pay.'),
  },
  {
    id: 'B7_money_you_need',
    test: (a, m) => a.emergency_left === 'no'
      || (m.exposure !== null && m.exposure > BANDS.exposureRed)
      || (a.subtype === 'invest_offer' && m.borrowed > 0),
    title: bi('تخاطر بمال تحتاجه أو بمال مقترض', 'Risking money you need, or borrowed money'),
    detail: (m) => bi(`تضع ${pct(m.exposure)} من مدخراتك.`, `You are putting in ${pct(m.exposure)} of your savings.`),
    unlock: bi('أبقِ احتياطي 3 أشهر على الأقل، ولا تستثمر مالاً مقترضاً في فرصة عالية المخاطر.', 'Keep at least 3 months of reserves, and never invest borrowed money in a high-risk offer.'),
  },
  {
    id: 'B8_unlimited_guarantee',
    test: (a) => a.personal_guarantee === 'unlimited',
    title: bi('ضمان شخصي بلا سقف لديون المشروع', 'An unlimited personal guarantee for the business'),
    unlock: bi('حدّد الضمان بمبلغ ومدة، وافحصه في كارت العقود والالتزامات المالية.', 'Cap it in amount and time, and check it in the contracts card.'),
  },
  {
    id: 'B9_unverified_purchase',
    test: (a) => a.accounts_verified === 'none' || a.tax_clearance === 'no' || a.debts_checked === 'no',
    title: bi('شراء مشروع دون التحقق من حساباته أو ضرائبه أو ديونه', 'Buying a business without verified accounts, taxes or debts'),
    unlock: bi('اطلب حسابات مراجَعة وشهادة ضريبية وفحصاً للديون، واجعل جزءاً من الثمن محجوزاً لضمان ما يظهر لاحقاً.', 'Get audited accounts, a tax certificate and a debt check, and hold back part of the price against what surfaces later.'),
  },
  {
    id: 'B10_runs_out_of_cash',
    test: (a, m) => runsOutFirst(m),
    title: bi('رأس المال ينفد قبل أن يغطي المشروع تكاليفه', 'The cash runs out before the business covers its costs'),
    detail: (m) => bi(
      `لو جاءت الإيرادات أقل ${pct(m.stressPct)} يكفي المال ${Number.isFinite(m.stressed.runwayMonths) ? m.stressed.runwayMonths : '—'} شهر، والمشروع يحتاج ${m.stressed.breakEvenMonth ?? 'أكثر من 10 سنوات'} ليغطي تكاليفه.`,
      `With revenue ${pct(m.stressPct)} lower, the cash lasts ${Number.isFinite(m.stressed.runwayMonths) ? m.stressed.runwayMonths : '—'} months and it needs ${m.stressed.breakEvenMonth ?? 'over 10 years'} to cover its costs.`
    ),
    unlock: bi('زِد رأس المال العامل، أو قلّل التكاليف الثابتة، أو أثبت الطلب أولاً بتجربة صغيرة.', 'Add working capital, cut fixed costs, or prove demand first with a small pilot.'),
  },
];

export const YELLOW_FLAGS = [
  {
    id: 'Y_estimate_only', category: 'financial',
    test: (a) => a.revenue_evidence === 'estimate',
    condition: bi('الإيرادات تقديرك فقط: أثبتها بطلبات مسبقة أو تجربة بيع قبل الالتزام الكبير.', 'Revenue is only your estimate: prove it with pre-orders or a pilot before the big commitment.'),
  },
  {
    id: 'Y_thin_buffer', category: 'financial',
    test: (a, m) => !runsOutFirst(m) && m.stressed && Number.isFinite(m.stressed.runwayMonths)
      && m.stressed.runwayMonths < m.stressed.breakEvenMonth * BANDS.thinBuffer,
    condition: bi('هامش الأمان في رأس المال ضيق: جهّز مبلغاً إضافياً للطوارئ.', 'The cash buffer is thin: set aside extra working capital.'),
  },
  {
    id: 'Y_below_safe_return', category: 'financial',
    test: (a, m) => m.annualReturn !== null && m.annualReturn < m.riskFree.value,
    condition: bi('ربح المشروع المتوقع أقل من عائد آمن (ودائع أو أذون خزانة): هل يستحق المخاطرة وجهدك؟', 'The expected profit is below a safe deposit return: is it worth the risk and your work?'),
  },
  {
    id: 'Y_owner_salary', category: 'financial',
    test: (a) => a.owner_salary_included === 'no',
    condition: bi('أضف راتباً لنفسك في التكاليف، وإلا فالربح المحسوب وهمي.', 'Add a salary for yourself to the costs, or the profit is illusory.'),
  },
  {
    id: 'Y_exposure', category: 'financial',
    test: (a, m) => m.exposure !== null && m.exposure > BANDS.exposureYellow && m.exposure <= BANDS.exposureRed,
    condition: bi('تضع أكثر من نصف مدخراتك في مشروع واحد: فكّر في مبلغ أصغر أو شريك.', 'Over half your savings in one venture: consider less, or a partner.'),
  },
  {
    id: 'Y_borrowed', category: 'financial',
    test: (a, m) => a.subtype !== 'invest_offer' && m.borrowed > 0,
    condition: bi('جزء من المبلغ مقترض: افحص القرض في كارت العقود، وتأكد أن المشروع يسدد قسطه.', 'Part of it is borrowed: check the loan in the contracts card and that the business can pay it.'),
  },
  {
    id: 'Y_seller_figures', category: 'legal',
    test: (a) => a.accounts_verified === 'seller_only',
    condition: bi('أرقام البائع وحدها لا تكفي: اطلب مراجعة محاسب مستقل.', "The seller's figures alone are not enough: get an independent accountant's review."),
  },
  {
    id: 'Y_multiple', category: 'property',
    test: (a, m) => m.multiple !== null && m.multiple > BANDS.multipleYellow,
    condition: bi('السعر أكثر من 4 أضعاف الأرباح السنوية: المعتاد للمشاريع الصغيرة 2 إلى 3 أضعاف تقريباً.', 'The price is over 4× annual earnings; small businesses typically sell near 2-3×.'),
  },
  {
    id: 'Y_franchise', category: 'legal',
    test: (a) => a.disclosure_received === 'no'
      || (has(a.franchisees_contacted) && Number(a.franchisees_contacted) < BANDS.minFranchiseesContacted),
    condition: bi('اطلب وثيقة الإفصاح وتحدث مع 3 أصحاب فروع على الأقل قبل التوقيع.', 'Get the disclosure document and talk to at least 3 franchisees before signing.'),
  },
  {
    id: 'Y_small_no_agreement', category: 'legal',
    test: (a, m) => a.written_agreement === 'no' && !(m.exposure > BANDS.materialStake),
    condition: bi('حتى لو كان المبلغ صغيراً، اكتبا اتفاقاً بالحصص والأرباح وطريقة الخروج.', 'Even for a small stake, write down shares, profit split and exit.'),
  },
  {
    id: 'Y_partner_payment', category: 'legal',
    test: (a) => a.subtype === 'partnership' && ['personal', 'cash', 'crypto'].includes(a.payment_method),
    condition: bi('ادفع حصتك بتحويل بنكي لحساب المشروع، وليس نقداً أو لحساب شخصي، حتى تُثبت مساهمتك.', "Pay your share by bank transfer into the business's account, not cash or a personal account, so your contribution is on record."),
  },
  {
    id: 'Y_no_exit', category: 'legal',
    test: (a) => a.exit_clause === 'no',
    condition: bi('أضف للعقد طريقة الخروج وحل الخلافات.', 'Add exit and deadlock terms to the agreement.'),
  },
  {
    id: 'Y_partner_runs_account', category: 'legal',
    test: (a) => a.bank_control === 'partner_visible',
    condition: bi('الأفضل توقيع مشترك على الحساب، لا الاكتفاء بالاطلاع.', 'Joint signatures are better than view-only access.'),
  },
  {
    id: 'Y_capped_guarantee', category: 'legal',
    test: (a) => a.personal_guarantee === 'capped',
    condition: bi('راجع الضمان الشخصي في كارت العقود قبل التوقيع.', 'Check the personal guarantee in the contracts card before signing.'),
  },
  {
    id: 'Y_licence_told', category: 'legal',
    test: (a) => a.licensed === 'told',
    condition: bi('تحقق من الترخيص بنفسك على سجل الهيئة الرقابية وقائمة التحذيرات.', "Check the licence yourself on the regulator's register and warning list."),
  },
  {
    id: 'Y_high_promise', category: 'behaviour',
    test: (a, m) => a.return_guaranteed !== 'yes' && m.promisedRatio !== null && m.promisedRatio > BANDS.promisedRatioYellow,
    condition: bi('العائد الموعود أعلى بكثير من أي عائد آمن: كلما ارتفع الوعد ارتفع الخطر.', 'The promised return is far above any safe rate: the higher the promise, the higher the risk.'),
  },
  {
    id: 'Y_no_experience', category: 'behaviour',
    test: (a) => a.sector_experience === 'no',
    condition: bi('لا خبرة لك في المجال: اعمل فيه أو استشر صاحب مشروع مشابه قبل البدء.', 'No experience in the sector: work in it or consult an owner of a similar business first.'),
  },
  {
    id: 'Y_pressure', category: 'behaviour',
    test: (a) => ['deadline', 'family'].includes(a.pressure),
    condition: bi('لا تقرر تحت الضغط: الفرصة الحقيقية تحتمل أسبوعاً من الدراسة.', 'Do not decide under pressure: a real opportunity survives a week of study.'),
  },
];
