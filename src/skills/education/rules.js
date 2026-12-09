// Red lines (hard STOP) and yellow flags for education (research.md §4).

import { BANDS } from './constants.js';

const pct = (x) => `${Math.round(x * 100)}%`;

/** Half the income or more, or 30%+ with under 3 months of reserves. */
const schoolUnaffordable = (m) => m.schoolShare !== null && (m.schoolShare >= BANDS.schoolShareHardRed
  || (m.schoolShare >= BANDS.schoolShareRed && m.bufferMonths !== null && m.bufferMonths < BANDS.bufferRedMonths));
const bi = (ar, en) => ({ ar, en });

export const RED_LINES = [
  {
    id: 'E1_unrecognised',
    test: (a) => a.accreditation === 'not_listed',
    title: bi('جهة أو شهادة غير معتمدة أو غير معترف بها', 'An unaccredited or unrecognised institution or degree'),
    unlock: bi('اختر جهة موجودة في القائمة الرسمية لبلد عملك. احذر "مصانع الشهادات" وجهات الاعتماد الوهمية.', 'Choose an institution on the official list where you will work. Beware degree mills and fake accreditors.'),
  },
  {
    id: 'E2_guaranteed_admission',
    test: (a) => a.agent === 'guarantees',
    title: bi('وسيط يضمن القبول أو التأشيرة مقابل رسوم', 'An agent guaranteeing admission or a visa for a fee'),
    unlock: bi('لا أحد يضمن قبولاً أو تأشيرة غير الجامعة والسفارة. قدّم مباشرة عبر موقع الجامعة الرسمي.', 'Only the university and embassy decide. Apply directly through the official university site.'),
  },
  {
    id: 'E3_deposit_before_admission',
    test: (a) => a.deposit_before_admission === 'yes',
    title: bi('دفعة كبيرة غير مستردة قبل قبول رسمي', 'A large non-refundable payment before formal admission'),
    unlock: bi('ادفع فقط بعد خطاب قبول رسمي تتحقق منه مع الجامعة مباشرة، واقرأ سياسة الاسترداد.', 'Pay only after a formal admission letter you confirm with the university, and read the refund policy.'),
  },
  {
    id: 'E4_debt_too_high',
    test: (a, m) => m.debtToSalary !== null && m.debtToSalary > BANDS.debtToSalaryRed,
    title: bi('قرض دراسة أكبر بكثير من الراتب المتوقع', 'Student debt far above the expected salary'),
    detail: (m) => bi(`القرض يساوي ${m.debtToSalary.toFixed(1)} ضعف الراتب السنوي المتوقع.`, `The debt is ${m.debtToSalary.toFixed(1)}× the expected yearly salary.`),
    unlock: bi('ابحث عن منحة أو برنامج أرخص، أو ادرس جزئياً مع العمل. وافحص القرض في كارت العقود.', 'Look for a scholarship or a cheaper programme, or study part-time while working. Check the loan in the contracts card.'),
  },
  {
    id: 'E5_school_unaffordable',
    test: (a, m) => schoolUnaffordable(m),
    title: bi('مصاريف المدرسة تفوق طاقة الأسرة', 'School fees beyond what the family can sustain'),
    detail: (m) => bi(`المصاريف ${pct(m.schoolShare)} من الدخل، والاحتياطي يكفي ${m.bufferMonths !== null ? m.bufferMonths.toFixed(1) : '؟'} شهر.`, `Fees are ${pct(m.schoolShare)} of income; reserves last ${m.bufferMonths !== null ? m.bufferMonths.toFixed(1) : '?'} months.`),
    unlock: bi('قارن بمدارس أقل تكلفة بنفس المنهج، أو ابنِ احتياطي 3 أشهر قبل الالتزام لسنوات.', 'Compare cheaper schools with the same curriculum, or build 3 months of reserves before committing for years.'),
  },
  {
    id: 'E6_profession_not_accredited',
    test: (a) => a.professional_accreditation === 'no',
    title: bi('مهنة تحتاج ترخيصاً ببرنامج لا تعتمده الجهة المهنية', 'A licensed profession through a programme the professional body does not accredit'),
    unlock: bi('بدون اعتماد النقابة أو الجهة المهنية قد لا تستطيع مزاولة المهنة. اختر برنامجاً معتمداً.', 'Without the professional body\'s accreditation you may not be allowed to practise. Choose an accredited programme.'),
  },
];

export const YELLOW_FLAGS = [
  {
    id: 'Y_accreditation_told', category: 'legal',
    test: (a) => a.accreditation === 'told',
    condition: bi('تحقق من الاعتماد بنفسك على القائمة الرسمية، لا من موقع الجهة.', "Check accreditation yourself on the official list, not the institution's website."),
  },
  {
    id: 'Y_conditional_admission', category: 'legal',
    test: (a) => ['conditional', 'none_yet'].includes(a.admission),
    condition: bi('لا تدفع مبالغ كبيرة قبل أن يصبح القبول نهائياً.', 'Do not pay large sums before the admission is final.'),
  },
  {
    id: 'Y_payback_long', category: 'financial',
    test: (a, m) => m.paybackYears !== null && m.paybackYears > BANDS.paybackYellowYears,
    condition: bi('تسترد تكلفة الدراسة في أكثر من 5 سنوات: تأكد أنها اختيار مهني تؤمن به، وابحث عن منحة أو دراسة جزئية.', 'The cost takes over 5 years to recover: make sure it is a path you believe in, and look for funding or part-time study.'),
  },
  {
    id: 'Y_cost_to_salary', category: 'financial',
    test: (a, m) => m.costToSalary !== null && m.costToSalary !== undefined && m.costToSalary > BANDS.costToSalaryYellow,
    condition: bi('تكلفة الدراسة أكثر من 5 سنوات من الراتب المتوقع: قارن بجامعة حكومية أو منحة قبل الالتزام.', 'The study costs more than 5 years of the expected salary: compare with a public university or a scholarship first.'),
  },
  {
    id: 'Y_debt_over_salary', category: 'financial',
    test: (a, m) => m.debtToSalary !== null && m.debtToSalary > BANDS.debtToSalaryYellow && m.debtToSalary <= BANDS.debtToSalaryRed,
    condition: bi('القرض أكبر من راتب السنة الأولى المتوقع: قلّله قدر الإمكان.', 'The debt exceeds the expected first-year salary: keep it as low as you can.'),
  },
  {
    id: 'Y_school_share', category: 'financial',
    test: (a, m) => m.schoolShare !== null && m.schoolShare >= BANDS.schoolShareYellow && !schoolUnaffordable(m),
    condition: bi('المصاريف 20% أو أكثر من دخل الأسرة: احسب الزيادات السنوية حتى التخرج قبل الالتزام.', 'Fees are 20% or more of household income: price in yearly increases until graduation before committing.'),
  },
  {
    id: 'Y_fee_growth', category: 'financial',
    test: (a, m) => m.feeIncrease !== undefined && m.feeIncrease > BANDS.feeIncreaseYellow,
    condition: bi('الزيادات السنوية مرتفعة: اسأل المدرسة عن سقف الزيادة المسموح رسمياً.', 'Yearly increases are high: ask the school about the official cap on increases.'),
  },
  {
    id: 'Y_others_choice', category: 'behaviour',
    test: (a) => ['others', 'some'].includes(a.interest),
    condition: bi('المسار ليس اختيارك تماماً: جرّب المجال (دورة قصيرة، تدريب صيفي) قبل الالتزام لسنوات.', 'The path is not fully your choice: try the field (short course, internship) before committing for years.'),
  },
  {
    id: 'Y_credits_lost', category: 'behaviour',
    test: (a) => a.credits_transferable === 'none',
    condition: bi('لن تُحتسب موادك السابقة: احكم على التخصص الجديد بتكلفته القادمة فقط، لا بما دفعته سابقاً.', 'Past credits will not count: judge the new major on its future cost only, not on what you already paid.'),
  },
  {
    id: 'Y_pressure', category: 'behaviour',
    test: (a) => a.pressure === 'today',
    condition: bi('"المقاعد محدودة" أسلوب ضغط: خذ وقتك وتحقق.', '"Limited seats" is a pressure tactic: take your time and verify.'),
  },
];
