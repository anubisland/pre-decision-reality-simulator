// Red lines (hard STOP) and yellow flags for contracts & financial commitments.
// Each rule reads the answers and the computed metrics; see research.md §4.

import { BANDS } from './constants.js';

const pct = (x) => `${Math.round(x * 100)}%`;
const bi = (ar, en) => ({ ar, en });
const has = (v) => v !== undefined && v !== '';

export const RED_LINES = [
  {
    id: 'C1_blank_fields',
    test: (a) => a.blank_fields === 'yes',
    title: bi('ورقة فيها خانة فارغة', 'A document with a blank field'),
    unlock: bi('املأ كل خانة (المبلغ، التاريخ، الاسم) قبل التوقيع، أو لا توقّع.', 'Fill every field (amount, date, name) before signing, or do not sign.'),
  },
  {
    id: 'C2_trust_receipt',
    test: (a) => a.collateral === 'trust_receipt',
    title: bi('إيصال أمانة مقابل دين', 'A trust receipt for a debt'),
    unlock: bi('إيصال الأمانة قد يحوّل الدين إلى تهمة "خيانة أمانة". اطلب بديلاً: عقد تقسيط مدني مع سند لأمر بمبلغ وتاريخ محددين، واستشر محامياً.', 'A trust receipt can turn a debt into a criminal breach-of-trust charge. Ask for a civil instalment contract with a dated promissory note instead, and consult a lawyer.'),
  },
  {
    id: 'C3_unlicensed_or_fee',
    test: (a) => a.lender_licensed === 'no' || a.upfront_payment_requested === 'yes',
    title: bi('جهة غير مرخصة أو تطلب مالاً قبل صرف القرض', 'Unlicensed lender, or money asked before the loan is paid'),
    unlock: bi('طلب رسوم قبل الصرف أشهر طرق النصب. تعامل فقط مع جهة تجدها بنفسك على السجل الرسمي.', 'A fee before payout is the classic loan scam. Deal only with a lender you find yourself on the official register.'),
  },
  {
    id: 'C4_guarantee_beyond_means',
    test: (a, m) => a.guarantee_scope === 'unlimited' || (m.exposure !== null && m.coverable !== null && m.exposure > m.coverable),
    title: bi('ضمان أكبر مما تستطيع دفعه بنفسك', 'A guarantee larger than you could pay yourself'),
    detail: (m) => (Number.isFinite(m.exposure)
      ? bi(`لو توقف المقترض قد تُطالَب بحوالي ${Math.round(m.exposure).toLocaleString()}، وأقصى ما تستطيع تدبيره خلال سنة حوالي ${Math.round(m.coverable).toLocaleString()}.`, `If the borrower stops you may owe about ${Math.round(m.exposure).toLocaleString()}; the most you could raise in a year is about ${Math.round(m.coverable).toLocaleString()}.`)
      : bi('الضمان مفتوح بلا سقف: قد تُطالَب بكل ديون المقترض الحالية والمستقبلية.', 'The guarantee is open-ended: you could owe all present and future debts of the borrower.')),
    unlock: bi('حدّد مبلغ الضمان ومدته كتابةً بما تستطيع دفعه فعلاً، أو اعتذر.', 'Cap the amount and period in writing at what you could actually pay, or decline.'),
  },
  {
    id: 'C5_debt_spiral',
    test: (a, m) => a.purpose === 'repay_debt' && m.dtiBefore !== null && m.dtiBefore > m.dtiCap.value,
    title: bi('قرض جديد لسداد ديون تتجاوز طاقتك أصلاً', 'A new loan to pay debts already beyond your means'),
    unlock: bi('تحدث مع جهة الدين الحالية لإعادة الجدولة بدل الاقتراض من جديد.', 'Ask your current lender to restructure instead of borrowing again.'),
  },
  {
    id: 'C6_dti_over_cap',
    test: (a, m) => m.dti !== null && m.dti > m.dtiCap.value,
    title: bi('الأقساط فوق الحد المسموح', 'Payments above the permitted cap'),
    detail: (m) => bi(`أقساطك بعد هذا الالتزام ${Number.isFinite(m.dti) ? pct(m.dti) : '∞'} من دخلك، والحد ${pct(m.dtiCap.value)}.`, `Your payments after this would be ${Number.isFinite(m.dti) ? pct(m.dti) : '∞'} of income; the cap is ${pct(m.dtiCap.value)}.`),
    unlock: bi('قلّل المبلغ أو أطل المدة أو أجّل القرار.', 'Borrow less, extend the term, or postpone.'),
  },
  {
    id: 'C7_no_copy',
    test: (a) => a.copy_received === 'no',
    title: bi('لن تحصل على نسخة مما توقّعه', 'You will not get a copy of what you sign'),
    unlock: bi('لا توقّع قبل أن تستلم نسخة موقّعة من الطرفين.', 'Do not sign before you receive a copy signed by both sides.'),
  },
  {
    id: 'C8_uncovered_cheque',
    test: (a) => a.cheque_covered === 'no',
    title: bi('شيك قد لا يكون له رصيد في تاريخه', 'A cheque that may bounce on its date'),
    unlock: bi('الشيك المرتجع قد يعرّضك لعقوبة في بعض الدول. استبدله بسند لأمر أو اكتب مبلغاً تستطيع تغطيته.', 'A bounced cheque can carry penalties in some countries. Use a promissory note, or an amount you can cover.'),
  },
  {
    id: 'C9_unreadable',
    test: (a) => a.language_understood === 'no',
    title: bi('عقد بلغة لا تفهمها', 'A contract in a language you cannot read'),
    unlock: bi('اطلب ترجمة موثوقة قبل التوقيع.', 'Get a trusted translation before signing.'),
  },
  {
    id: 'C10_lending_essentials',
    test: (a, m) => a.subtype === 'lend' && (a.can_afford_to_lose === 'no' || (m.runwayMonths !== null && m.runwayMonths < BANDS.runwayRed)),
    title: bi('تُقرض مالاً تحتاجه لمعيشتك', 'Lending money you need to live on'),
    unlock: bi('أقرض مبلغاً أصغر، أو قدّم هدية تقدر عليها دون انتظار ردها.', 'Lend a smaller sum, or give a gift you can afford never to see again.'),
  },
];

export const YELLOW_FLAGS = [
  {
    id: 'Y_flat_rate', category: 'financial',
    test: (a, m) => m.aprFromFlat !== null,
    condition: bi('الفائدة "الثابتة" المعلنة أقل من الحقيقية بكثير: اطلب النسبة السنوية الفعلية (APR) كتابةً وقارن بها العروض.', 'The quoted "flat" rate understates the real cost: ask for the APR in writing and compare offers on it.'),
  },
  {
    id: 'Y_apr_high', category: 'financial',
    test: (a, m) => m.apr !== null && m.apr > m.aprHigh.value,
    condition: bi('التكلفة الحقيقية للتمويل مرتفعة: ابحث عن جهة أرخص أو مبلغ أقل.', 'The real cost of credit is high: look for a cheaper lender or a smaller amount.'),
  },
  {
    id: 'Y_payment_share', category: 'financial',
    test: (a, m) => {
      if (m.paymentShare === null || m.dti > m.dtiCap.value) return false;
      const band = BANDS.paymentShareYellow - (a.income_stability === 'variable' ? BANDS.variableIncomePenalty : 0);
      return m.paymentShare > band;
    },
    condition: bi('هذا القسط كبير مقارنة بدخلك (خاصة إن كان دخلك متغيراً): تأكد أن لديك احتياطياً قبل الالتزام.', 'This payment is large for your income (especially if it varies): make sure you hold a reserve first.'),
  },
  {
    id: 'Y_borrower_stops', category: 'financial',
    test: (a, m) => m.dtiIfBorrowerStops !== null && m.dtiIfBorrowerStops > m.dtiCap.value,
    condition: bi('لو توقف المقترض ستتجاوز أقساطك الحد المسموح من دخلك: قلّل الضمان أو اربطه بضمان آخر.', 'If the borrower stops, your payments would exceed the permitted share of income: reduce the guarantee or add another guarantor.'),
  },
  {
    id: 'Y_runway', category: 'financial',
    test: (a, m) => m.runwayMonths !== null && m.runwayMonths < BANDS.runwayYellow && !(a.subtype === 'lend' && m.runwayMonths < BANDS.runwayRed),
    condition: bi('احتياطيك أقل من 3 أشهر من المصاريف والأقساط: ابنِه أولاً.', 'Your reserve covers under 3 months of costs and payments: build it first.'),
  },
  {
    id: 'Y_guarantee_over_savings', category: 'financial',
    test: (a, m) => m.exposure !== null && Number.isFinite(m.exposure) && m.savings !== null && m.exposure > m.savings && !(m.exposure > m.coverable),
    condition: bi('مبلغ الضمان أكبر من مدخراتك: اطلب ضماناً بمبلغ أقل أو لمدة أقصر.', 'The guarantee exceeds your savings: ask for a smaller or shorter guarantee.'),
  },
  {
    id: 'Y_repay_debt', category: 'financial',
    test: (a, m) => a.purpose === 'repay_debt' && !(m.dtiBefore > m.dtiCap.value),
    condition: bi('قرض لسداد دين: تأكد أن الجديد أرخص فعلاً من القديم، وأغلق القديم فور الصرف.', 'Borrowing to repay a debt: make sure the new one is really cheaper, and close the old one at once.'),
  },
  {
    id: 'Y_fees', category: 'financial',
    test: (a, m) => m.feesPct !== null && m.feesPct > BANDS.upfrontFeesYellow,
    condition: bi('الرسوم المقدمة أكثر من 3% من المبلغ: تفاوض عليها.', 'Upfront fees exceed 3% of the amount: negotiate them down.'),
  },
  {
    id: 'Y_license_told', category: 'legal',
    test: (a) => a.lender_licensed === 'told',
    condition: bi('تحقق من الترخيص بنفسك على السجل الرسمي.', 'Check the licence yourself on the official register.'),
  },
  {
    id: 'Y_early_repayment', category: 'legal',
    test: (a) => ['penalty', 'not_allowed', 'unknown'].includes(a.early_repayment),
    condition: bi('اطلب حق السداد المبكر بغرامة محدودة ومكتوبة.', 'Ask for the right to repay early with a small, written fee.'),
  },
  {
    id: 'Y_acceleration', category: 'legal',
    test: (a) => ['after_1', 'unknown'].includes(a.acceleration),
    condition: bi('تأخير قسط واحد يجعل القرض كله مستحقاً: اطلب مهلة قسطين على الأقل.', 'One late payment makes the whole loan due: ask for at least two missed payments first.'),
  },
  {
    id: 'Y_salary_or_cheque', category: 'legal',
    test: (a) => ['salary', 'cheque'].includes(a.collateral),
    condition: bi('الضمان (تحويل راتب أو شيك) يقيّدك: اكتب متى وكيف يُعاد إليك بعد السداد.', 'The security (salary assignment or cheque) binds you: write down when and how it is returned after payoff.'),
  },
  {
    id: 'Y_joint_guarantee', category: 'legal',
    test: (a) => ['yes', 'unknown'].includes(a.guarantee_joint),
    condition: bi('الضمان التضامني يسمح بمطالبتك قبل المقترض: اطلب ضماناً عادياً يُطالَب فيه المقترض أولاً.', 'A joint guarantee lets them pursue you first: ask for a simple guarantee where the borrower is pursued first.'),
  },
  {
    id: 'Y_no_written_terms', category: 'legal',
    test: (a) => a.written_terms === 'no',
    condition: bi('اكتبا ورقة بسيطة بالمبلغ وموعد السداد يوقّعها الطرفان.', 'Write a simple note of the amount and repayment date, signed by both.'),
  },
  {
    id: 'Y_service_terms', category: 'legal',
    test: (a) => a.auto_renewal === 'yes' || ['unlimited', 'unknown'].includes(a.liability_cap)
      || ['yes', 'unknown'].includes(a.personal_guarantee_inside) || ['foreign', 'unknown'].includes(a.jurisdiction),
    condition: bi('راجع مع محامٍ: التجديد التلقائي، سقف المسؤولية، الضمان الشخصي، ومكان حل النزاع.', 'Review with a lawyer: auto-renewal, liability cap, personal guarantee and dispute venue.'),
  },
  {
    id: 'Y_borrower_record', category: 'behaviour',
    test: (a) => ['bad', 'unknown'].includes(a.borrower_track_record),
    condition: bi('سجل المقترض غير مطمئن: لا تلتزم إلا بما تقبل خسارته.', "The borrower's record is not reassuring: commit only what you accept losing."),
  },
  {
    id: 'Y_pressure', category: 'behaviour',
    test: (a) => ['deadline', 'relative'].includes(a.pressure)
      || (has(a.days_considering) && Number(a.days_considering) < BANDS.minDaysConsidering),
    condition: bi('خذ 3 أيام على الأقل؛ الالتزام الجيد ينتظر، والضغط العائلي ليس سبباً للتوقيع.', 'Take at least 3 days; a good deal waits, and family pressure is not a reason to sign.'),
  },
  {
    id: 'Y_hard_to_lose', category: 'behaviour',
    test: (a) => a.can_afford_to_lose === 'hard',
    condition: bi('خسارة هذا المبلغ ستصعب عليك: قلّله إلى ما تحتمل خسارته.', 'Losing this would hurt: reduce it to what you could bear to lose.'),
  },
  {
    id: 'Y_consumption', category: 'behaviour',
    test: (a) => a.purpose === 'consumption',
    condition: bi('تقترض لاستهلاك: هل يمكن الادخار له بضعة أشهر بدل دفع الفائدة؟', 'Borrowing to consume: could you save for it for a few months instead of paying interest?'),
  },
];
