// Bands and country portals for the education skill. Research: docs/skills/education/research.md
// None of the bands is an official standard; they are product design choices, labelled as such.

export const BANDS = {
  debtToSalaryYellow: 1, // total student debt above the expected first-year salary (secondary guidance)
  debtToSalaryRed: 2,
  paybackYellowYears: 5,
  costToSalaryYellow: 5, // full cost above 5 years of the trusted salary (students with no current income)
  schoolShareYellow: 0.2, // school fees as a share of household income
  schoolShareRed: 0.3, // ...red only together with a thin buffer
  schoolShareHardRed: 0.5, // half the income or more is red whatever the savings
  bufferRedMonths: 3,
  feeIncreaseYellow: 0.08, // yearly fee increases above 8%
};

// The salary a student expects is trimmed by how trustworthy its source is.
export const SALARY_HAIRCUT = { official: 0, school_claims: 0.15, estimate: 0.3 };

// Where to check that an institution and a degree are recognised (names only; see research for links).
export const RECOGNITION = {
  EG: ['وزارة التعليم العالي (قائمة الجامعات المعتمدة وغير المعتمدة)', 'المجلس الأعلى للجامعات – معادلة الشهادات (equ.scu.eg)'],
  SA: ['وزارة التعليم – الجامعات الموصى بها', 'الهيئة السعودية للتخصصات الصحية (للمهن الصحية)'],
  AE: ['وزارة التعليم العالي – معادلة الشهادات', 'هيئة المعرفة والتنمية البشرية KHDA (مدارس دبي)'],
  US: ['قاعدة بيانات الاعتماد CHEA / وزارة التعليم الأمريكية', 'College Scorecard (رواتب الخريجين)'],
  UK: ['سجل مكتب الطلاب OfS', 'Discover Uni (رواتب الخريجين)'],
  EU: ['مراكز ENIC-NARIC الرسمية (احذر المراكز المزيفة)'],
};
for (const id of ['DE', 'FR', 'ES', 'IT', 'NL']) RECOGNITION[id] = RECOGNITION.EU;

export const getRecognitionBodies = (j) => RECOGNITION[j] || ['وزارة التعليم في بلدك', 'الجهة المهنية للمهنة إن كانت منظمة'];
