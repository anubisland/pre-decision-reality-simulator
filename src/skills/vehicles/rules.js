// Red lines (hard STOP) and yellow flags for vehicles & equipment (research.md §4).

import { BANDS } from './constants.js';

const pct = (x) => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '∞');
const bi = (ar, en) => ({ ar, en });
const has = (v) => v !== undefined && v !== '';

export const RED_LINES = [
  {
    id: 'V1_not_owner',
    test: (a) => ['poa_unverified', 'not_owner'].includes(a.ownership),
    title: bi('البائع ليس المالك أو توكيله غير موثّق', 'Seller is not the owner, or the POA is unverified'),
    unlock: bi('اشترِ من المالك المسجّل، أو تحقق من التوكيل في الجهة التي أصدرته وانقل الملكية في المرور في نفس اليوم.', 'Buy from the registered owner, or verify the POA at the office that issued it and transfer at the registry the same day.'),
  },
  {
    id: 'V2_lien',
    test: (a) => a.lien === 'lien',
    title: bi('على السيارة قرض أو رهن أو حظر بيع', 'The car carries a loan, lien or sale ban'),
    unlock: bi('اطلب خطاب مخالصة من الجهة المُقرضة، وتأكد من رفع الرهن رسمياً قبل أي دفع.', "Get the lender's clearance letter and see the lien removed officially before paying."),
  },
  {
    id: 'V3_inspection_refused',
    test: (a) => a.inspection === 'refused',
    title: bi('البائع يرفض الفحص المستقل', 'The seller refuses an independent inspection'),
    unlock: bi('اجعل البيع مشروطاً بالفحص، أو ابحث عن سيارة أخرى.', 'Make the sale conditional on inspection, or walk away.'),
  },
  {
    id: 'V4_vin_mismatch',
    test: (a) => a.vin_match === 'no',
    title: bi('رقم الشاسيه لا يطابق الأوراق', 'The chassis number does not match the papers'),
    unlock: bi('لا يوجد حل آمن: قد تكون سيارة مسروقة أو مُلفّقة. أبلغ إدارة المرور.', 'No safe fix: the car may be stolen or cloned. Report it to the traffic authority.'),
  },
  {
    id: 'V5_hidden_damage',
    test: (a) => a.damage === 'major_hidden',
    title: bi('غرق أو ضرر في الهيكل مخفي', 'Hidden flood or chassis damage'),
    unlock: bi('البائع أخفى عيباً جوهرياً: ابحث عن سيارة أخرى.', 'The seller hid a major defect: look for another car.'),
  },
  {
    id: 'V6_deposit_first',
    test: (a) => a.deposit_before_inspection === 'yes',
    title: bi('عربون قبل الفحص ومراجعة الأوراق', 'A deposit before inspection and paperwork'),
    unlock: bi('لا تدفع شيئاً قبل الفحص والتحقق من الأوراق.', 'Pay nothing before the inspection and the document check.'),
  },
  {
    id: 'V7_payment_channel',
    test: (a) => ['personal', 'cash_no_receipt'].includes(a.payment_to),
    title: bi('الدفع لشخص آخر أو كاش بلا إيصال', 'Payment to someone else, or cash with no receipt'),
    unlock: bi('ادفع عند نقل الملكية أو بشيك مصرفي باسم المالك المسجّل.', 'Pay at the ownership transfer, or by bank cheque to the registered owner.'),
  },
  {
    id: 'V8_unaffordable',
    // Selling frees money, so affordability applies only to buying or leasing.
    test: (a, m) => a.subtype !== 'sell' && ((m.carShare !== null && m.carShare > BANDS.carShareRed)
      || (m.dti !== null && m.dti > m.dtiCap.value)
      || m.cashShortfall > 0
      || (m.runwayMonths !== null && m.runwayMonths < BANDS.runwayRedMonths)),
    title: bi('السيارة أكبر من طاقتك المالية', 'The car is beyond what you can afford'),
    detail: (m) => bi(
      `تكاليف السيارة ${pct(m.carShare)} من دخلك، وكل أقساطك ${pct(m.dti)}، واحتياطيك بعد الدفع ${m.runwayMonths !== null ? m.runwayMonths.toFixed(1) : '؟'} شهر.`,
      `Car costs are ${pct(m.carShare)} of income, all payments ${pct(m.dti)}, and reserves after paying ${m.runwayMonths !== null ? m.runwayMonths.toFixed(1) : '?'} months.`
    ),
    unlock: bi('اختر سيارة أرخص، أو زد المقدم، أو انتظر حتى يكون لديك احتياطي 3 أشهر على الأقل.', 'Choose a cheaper car, raise the down payment, or wait until you hold at least 3 months of reserves.'),
  },
  {
    id: 'V9_customs',
    test: (a) => a.customs_status === 'temporary',
    title: bi('سيارة مستوردة غير مُفرج عنها نهائياً', 'An imported car without final customs clearance'),
    unlock: bi('اطلب أوراق الإفراج الجمركي النهائي وتحقق منها في الجمارك والمرور قبل الدفع.', 'Get final customs release papers and verify them with customs and the registry before paying.'),
  },
  {
    id: 'V11_equipment_loss',
    test: (a, m) => m.equipmentNet !== null && m.equipmentNet <= 0,
    title: bi('المعدة خاسرة حتى بالشغل المتوقع', 'The equipment loses money even as planned'),
    unlock: bi('راجع الأسعار والتكاليف، أو استأجر معدة بدل الشراء حتى يثبت الدخل.', 'Revisit prices and costs, or rent equipment instead until the revenue is proven.'),
  },
  {
    id: 'V10_handover_first',
    test: (a) => a.handover_before_transfer === 'yes',
    title: bi('تسليم سيارتك قبل نقل الملكية واستلام المبلغ', 'Handing over your car before transfer and payment'),
    unlock: bi('سلّم السيارة فقط عند نقل الملكية رسمياً، مقابل مبلغ وصل حسابك فعلاً.', 'Hand over only at the official transfer, against money that has cleared in your account.'),
  },
];

export const YELLOW_FLAGS = [
  {
    id: 'Y_car_share', category: 'financial',
    test: (a, m) => m.carShare !== null && m.carShare > BANDS.carShareYellow && m.carShare <= BANDS.carShareRed,
    condition: bi('تكاليف السيارة بين 15% و25% من دخلك: اختر فئة أوفر أو زد المقدم.', 'Car costs are 15-25% of income: pick a cheaper model or raise the down payment.'),
  },
  {
    id: 'Y_loan_shape', category: 'financial',
    test: (a, m) => (m.downPct !== null && m.downPct < BANDS.minDownPct) || (m.loanMonths !== null && m.loanMonths > BANDS.maxLoanMonths),
    condition: bi('مقدم أقل من 20% أو قسط أطول من 4 سنوات: ستدين للمُقرض أكثر من قيمة السيارة لفترة. افحص القرض في كارت العقود.', 'Under 20% down or a loan over 4 years: you will owe more than the car is worth for a while. Check the loan in the contracts card.'),
  },
  {
    id: 'Y_lease_km', category: 'financial',
    test: (a, m) => m.leaseExcess !== null && m.leaseExcess > BANDS.leaseExcessPct,
    condition: bi('تقود أكثر من الكيلومترات المسموحة: احسب غرامة الزيادة أو اختر عقداً بكيلومترات أكثر.', 'You drive more than the allowance: price the excess-km charge or choose a higher allowance.'),
  },
  {
    id: 'Y_equipment_stress', category: 'financial',
    test: (a, m) => m.equipmentNetStressed !== null && m.equipmentNetStressed <= 0,
    condition: bi('لو قل الشغل 30% تصبح المعدة خاسرة: أمّن عقوداً أو ابدأ بالإيجار.', 'A 30% drop in work makes the equipment lose money: secure contracts or rent first.'),
  },
  {
    id: 'Y_no_contracts', category: 'financial',
    test: (a) => a.signed_contracts === 'no',
    condition: bi('لا توجد عقود موقّعة: الدخل المتوقع افتراض وليس حقيقة.', 'No signed contracts: the expected revenue is an assumption, not a fact.'),
  },
  {
    id: 'Y_overprice', category: 'property',
    test: (a, m) => a.subtype !== 'sell' && m.priceGap !== null && m.priceGap > BANDS.overpricePct,
    condition: bi('السعر أعلى من السوق بأكثر من 10%: فاوض أو قارن بسيارات أخرى.', 'The price is over 10% above market: negotiate or compare other cars.'),
  },
  {
    id: 'Y_too_cheap', category: 'behaviour',
    test: (a, m) => m.priceGap !== null && m.priceGap < BANDS.tooCheapPct,
    condition: bi('السعر أقل من السوق بكثير: إن كنت تشتري فاسأل لماذا (عيب مخفي، أوراق، نصب)، وإن كنت تبيع فراجع سعرك.', 'Far below market: if buying, ask why (hidden defect, papers, scam); if selling, recheck your price.'),
  },
  {
    id: 'Y_poa', category: 'legal',
    test: (a) => a.ownership === 'poa_verified',
    condition: bi('الشراء بتوكيل يمكن إلغاؤه: انقل الملكية في المرور في أقرب وقت.', 'A POA can be revoked: transfer ownership at the registry as soon as possible.'),
  },
  {
    id: 'Y_no_warranty', category: 'legal',
    test: (a) => a.warranty === 'no',
    condition: bi('اطلب ضماناً مكتوباً من البائع.', 'Ask the seller for a written warranty.'),
  },
  {
    id: 'Y_inspection', category: 'property',
    test: (a) => ['planned', 'seller_centre'].includes(a.inspection),
    condition: bi('افحص السيارة في مركز تختاره أنت قبل أي دفع.', 'Inspect the car at a centre you choose before paying anything.'),
  },
  {
    id: 'Y_history', category: 'property',
    test: (a) => a.damage === 'minor_disclosed' || ['partial', 'none'].includes(a.service_history) || a.odometer_doubt === 'yes',
    condition: bi('تاريخ السيارة غير مكتمل (حادث، صيانة ناقصة، أو شك في العداد): خفّض السعر أو اطلب تقرير سجل رسمي.', 'The history is incomplete (accident, missing service, or odometer doubt): lower the price or get an official history report.'),
  },
  {
    id: 'Y_pressure', category: 'behaviour',
    test: (a) => a.pressure === 'today'
      || (has(a.alternatives_viewed) && Number(a.alternatives_viewed) < BANDS.minAlternatives),
    condition: bi('عاين 3 سيارات مشابهة على الأقل، ولا تقبل "السعر اليوم فقط".', 'View at least 3 similar cars and ignore "today\'s price only".'),
  },
];
