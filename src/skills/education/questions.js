// Intake questions for the education skill.
// `when(answers)` hides questions that do not apply to this path; `blocking: true` means the
// verdict waits; "unknown" on a blocking question counts as missing.
// Student loans → contracts card; retraining payback → career card; visa and living abroad → life-moves card.

const opt = (value, ar, en) => ({ value, label: { ar, en } });
const q = (id, group, type, ar, en, extra = {}) => ({ id, group, type, question: { ar, en }, ...extra });

const YES_NO = [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')];
const NO_YES = [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')];
const is = (...types) => (a) => types.includes(a.subtype);

export const isSchool = is('school');
export const isDegree = (a) => Boolean(a.subtype) && !isSchool(a); // university, postgraduate, abroad, online, vocational, change of major
const hasCurrentIncome = is('postgrad', 'abroad', 'online', 'vocational');

export const GROUPS = {
  basics: { ar: 'نوع القرار', en: 'Decision type' },
  recognition: { ar: 'الاعتماد والاعتراف', en: 'Accreditation & recognition' },
  cost: { ar: 'التكلفة والعائد', en: 'Cost & return' },
  school: { ar: 'مصاريف المدرسة', en: 'School fees' },
  fit: { ar: 'المناسبة والضغط', en: 'Fit & pressure' },
};

export const QUESTIONS = [
  q('subtype', 'basics', 'choice', 'ما نوع قرارك التعليمي؟', 'What is your education decision?', {
    blocking: true,
    options: [
      opt('university', 'اختيار جامعة أو تخصص (بكالوريوس)', 'Choose a university or major (bachelor\'s)'),
      opt('postgrad', 'دراسات عليا (ماجستير، دكتوراه، MBA)', 'Postgraduate (master\'s, PhD, MBA)'),
      opt('abroad', 'الدراسة في الخارج', 'Study abroad'),
      opt('school', 'مدرسة خاصة أو حكومية للأبناء', 'A private or public school for my children'),
      opt('online', 'شهادة أونلاين أو دورة مكثفة', 'An online degree or bootcamp'),
      opt('vocational', 'تعليم أو تدريب مهني', 'Vocational or technical training'),
      opt('change_major', 'تغيير التخصص', 'Change major'),
    ],
  }),

  // ── Recognition ──
  q('accreditation', 'recognition', 'choice', 'هل الجهة التعليمية والشهادة معتمدة ومعترف بها في البلد الذي ستعمل فيه؟', 'Are the institution and the degree accredited and recognised where you will work?', {
    blocking: true, when: isDegree,
    options: [
      opt('verified', 'نعم، تحققت بنفسي من القائمة الرسمية', 'Yes, I checked the official list myself'),
      opt('told', 'الجهة نفسها قالت ذلك', 'The institution says so'),
      opt('not_listed', 'غير موجودة في القائمة الرسمية', 'It is not on the official list'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('regulated_profession', 'recognition', 'choice', 'هل هي مهنة تحتاج ترخيصاً (طب، صيدلة، هندسة، قانون، تمريض...)؟', 'Is it a licensed profession (medicine, pharmacy, engineering, law, nursing...)?', {
    blocking: true, when: isDegree, options: NO_YES,
  }),
  q('professional_accreditation', 'recognition', 'choice', 'هل تعتمد النقابة أو الجهة المهنية هذا البرنامج تحديداً؟', 'Does the professional body accredit this specific programme?', {
    blocking: true, when: (a) => isDegree(a) && a.regulated_profession === 'yes',
    options: [...YES_NO, opt('unknown', 'لا أعرف', "I don't know")],
  }),
  q('agent', 'recognition', 'choice', 'هل تتعامل مع مكتب أو وسيط للقبول؟', 'Are you using an admissions agent?', {
    blocking: true, when: is('university', 'postgrad', 'abroad', 'online', 'vocational'),
    options: [
      opt('none', 'لا', 'No'),
      opt('agent', 'نعم، بدون ضمانات', 'Yes, with no guarantees'),
      opt('guarantees', 'نعم، ويضمن القبول أو التأشيرة مقابل رسوم', 'Yes, and they guarantee admission or a visa for a fee'),
    ],
  }),
  q('deposit_before_admission', 'recognition', 'choice', 'هل طُلب منك مبلغ كبير غير قابل للاسترداد قبل أن تستلم قبولاً رسمياً؟', 'Are you asked for a large non-refundable payment before a formal admission letter?', {
    blocking: true, when: (a) => isDegree(a) && a.subtype !== 'change_major', options: NO_YES,
  }),
  q('admission', 'recognition', 'choice', 'ما وضع قبولك؟', 'What is your admission status?', {
    when: is('university', 'postgrad', 'abroad'),
    options: [
      opt('unconditional', 'قبول نهائي', 'Unconditional offer'),
      opt('conditional', 'قبول مشروط', 'Conditional offer'),
      opt('none_yet', 'لم أُقبل بعد', 'Not admitted yet'),
    ],
  }),

  // ── Cost & return ──
  // 0 is valid: free public universities and full scholarships still carry living costs and income forgone.
  q('tuition_annual', 'cost', 'number', 'المصاريف الدراسية السنوية (0 إن كانت مجانية أو بمنحة كاملة)', 'Yearly tuition (0 if free or fully funded)', { blocking: true, when: isDegree }),
  q('years', 'cost', 'number', 'كم سنة دراسة متبقية؟', 'Years of study remaining', { blocking: true, positive: true, when: isDegree }),
  q('living_annual', 'cost', 'number', 'تكاليف المعيشة والسكن والكتب سنوياً (0 إن كانت لا تتغير)', 'Yearly living, housing and books (0 if unchanged)', { when: isDegree }),
  q('current_salary_annual', 'cost', 'number', 'دخلك السنوي الحالي الذي ستتركه أو يقل أثناء الدراسة (0 إن لم يوجد)', 'The yearly income you give up while studying (0 if none)', {
    blocking: true, when: hasCurrentIncome,
  }),
  q('expected_salary_annual', 'cost', 'number', 'الراتب السنوي المتوقع بعد التخرج', 'Expected yearly salary after graduating', { blocking: true, positive: true, when: isDegree }),
  q('salary_source', 'cost', 'choice', 'من أين جاء هذا الرقم؟', 'Where does that figure come from?', {
    blocking: true, when: isDegree,
    options: [
      opt('official', 'بيانات رسمية لرواتب خريجي البرنامج', 'Official graduate earnings data'),
      opt('school_claims', 'من الجامعة أو المعهد نفسه', 'From the institution itself'),
      opt('estimate', 'تقديري الشخصي', 'My own estimate'),
    ],
  }),
  q('loan_amount', 'cost', 'number', 'مجموع القروض التي ستأخذها للدراسة (0 إن لم توجد)', 'Total student loans you will take (0 if none)', { blocking: true, when: isDegree }),

  // ── School fees ──
  q('school_fees_annual', 'school', 'number', 'مجموع مصاريف المدرسة السنوية لكل الأبناء (شاملة النقل والزي والكتب)', 'Total yearly school costs for all children (incl. transport, uniform, books)', {
    blocking: true, positive: true, when: isSchool,
  }),
  q('household_income_annual', 'school', 'number', 'صافي دخل الأسرة السنوي', 'Household net yearly income', { blocking: true, positive: true, when: isSchool }),
  q('fee_increase_pct', 'school', 'number', 'متوسط زيادة المصاريف سنوياً %', 'Average yearly fee increase %', { max: 100, when: isSchool }),
  q('years_remaining', 'school', 'number', 'كم سنة متبقية حتى يتخرج آخر الأبناء؟', 'Years until the youngest child finishes', { when: isSchool }),
  q('monthly_expenses', 'school', 'number', 'مصاريف الأسرة الشهرية', 'Household monthly expenses', { blocking: true, positive: true, when: isSchool }),
  q('liquid_savings', 'school', 'number', 'مدخرات الأسرة السائلة', 'Household cash savings', { blocking: true, when: isSchool }),

  // ── Fit & pressure ──
  q('interest', 'fit', 'choice', 'من اختار هذا المسار؟', 'Whose choice is this path?', {
    when: is('university', 'postgrad', 'abroad', 'change_major'),
    options: [
      opt('strong', 'أنا، وعندي اهتمام حقيقي', 'Mine, with real interest'),
      opt('some', 'أنا، لكن لست متأكداً', 'Mine, but I am unsure'),
      opt('others', 'الأهل أو الأصدقاء أكثر مني', 'Mostly my family or friends'),
    ],
  }),
  q('credits_transferable', 'fit', 'choice', 'هل تُحتسب موادك السابقة في التخصص الجديد؟', 'Do your past credits count toward the new major?', {
    when: is('change_major'),
    options: [opt('all', 'كلها تقريباً', 'Nearly all'), opt('partial', 'بعضها', 'Some'), opt('none', 'لا شيء', 'None')],
  }),
  q('pressure', 'fit', 'choice', 'هل يضغطون عليك للدفع أو التسجيل سريعاً؟', 'Are you pressed to pay or enrol quickly?', {
    options: [opt('none', 'لا', 'No'), opt('today', 'نعم، "المقاعد محدودة"', 'Yes, "limited seats"')],
  }),
];

export function visibleQuestions(answers) {
  return QUESTIONS.filter((x) => !x.when || x.when(answers));
}
