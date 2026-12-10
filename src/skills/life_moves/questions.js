// Intake questions for the major-life-decisions skill.
// `when(answers)` hides questions that do not apply to this path; `blocking: true` means the
// verdict waits; "unknown" on a blocking question counts as missing.
// Neutral wording throughout: the card checks readiness, never the partner or the decision's morality.
// Job contract → career card; academic side → education; buying a home → real estate; wedding loans → contracts.

const opt = (value, ar, en) => ({ value, label: { ar, en } });
const q = (id, group, type, ar, en, extra = {}) => ({ id, group, type, question: { ar, en }, ...extra });

const YES_NO = [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')];
const NO_YES = [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')];
const is = (...types) => (a) => types.includes(a.subtype);

export const isMove = is('emigrate', 'relocate_job', 'return_home', 'move_city');
export const isAbroad = is('emigrate', 'relocate_job');

export const GROUPS = {
  basics: { ar: 'نوع القرار', en: 'Decision type' },
  status: { ar: 'الوضع القانوني', en: 'Legal status' },
  money: { ar: 'الأرقام المالية', en: 'Your numbers' },
  family: { ar: 'الأسرة والاستعداد', en: 'Family & readiness' },
};

export const QUESTIONS = [
  q('subtype', 'basics', 'choice', 'ما القرار الذي تستعد له؟', 'Which decision are you preparing for?', {
    blocking: true,
    options: [
      opt('emigrate', 'الهجرة الدائمة', 'Emigrating permanently'),
      opt('relocate_job', 'الانتقال لبلد آخر للعمل', 'Moving abroad for a job'),
      opt('return_home', 'العودة إلى الوطن', 'Returning home'),
      opt('move_city', 'الانتقال لمدينة أخرى', 'Moving to another city'),
      opt('marriage', 'الزواج (الاستعداد المالي والعملي)', 'Marriage (financial and practical readiness)'),
      opt('divorce', 'الطلاق أو الخلع (الاستعداد المالي والقانوني)', 'Divorce (financial and legal preparation)'),
      opt('child', 'إنجاب طفل', 'Having a child'),
      opt('elder_care', 'رعاية أحد الوالدين', 'Caring for an elderly parent'),
    ],
  }),

  // ── Legal status (moving abroad) ──
  q('destination', 'status', 'choice', 'إلى أين؟', 'Where to?', {
    blocking: true, when: isAbroad,
    options: [
      opt('canada', 'كندا', 'Canada'), opt('uae', 'الإمارات', 'UAE'), opt('saudi', 'السعودية', 'Saudi Arabia'),
      opt('uk', 'بريطانيا', 'UK'), opt('eu', 'دولة أوروبية', 'An EU country'), opt('us', 'أمريكا', 'USA'), opt('other', 'بلد آخر', 'Another country'),
    ],
  }),
  q('consultant', 'status', 'choice', 'هل تتعامل مع مستشار أو مكتب هجرة؟', 'Are you using an immigration consultant or agency?', {
    blocking: true, when: isAbroad,
    options: [
      opt('none', 'لا، أتقدم بنفسي', 'No, I apply myself'),
      opt('licensed', 'نعم، مرخّص وتحققت من سجله الرسمي', 'Yes, licensed and checked on the official register'),
      opt('guarantee', 'نعم، ويضمن التأشيرة أو الإقامة مقابل رسوم', 'Yes, and they guarantee the visa or residency for a fee'),
      opt('unknown', 'لا أعرف إن كان مرخّصاً', "I don't know if they are licensed"),
    ],
  }),
  q('visa_status', 'status', 'choice', 'ما وضع تأشيرتك؟', 'What is your visa status?', {
    blocking: true, when: isAbroad,
    options: [
      opt('granted', 'صدرت التأشيرة المناسبة للإقامة أو العمل', 'The right residence or work visa is granted'),
      opt('in_process', 'قيد المعالجة', 'In process'),
      opt('visitor', 'سأدخل بتأشيرة زيارة ثم أبحث عن عمل', 'I will enter on a visit visa and look for work'),
    ],
  }),
  q('dependants', 'status', 'choice', 'هل سيرافقك أفراد من أسرتك، وما وضعهم القانوني؟', 'Will family come with you, and what is their legal status?', {
    blocking: true, when: isAbroad,
    options: [
      opt('none', 'لا أحد', 'Nobody'),
      opt('legal', 'نعم، ولهم تأشيرات أو مسار قانوني واضح', 'Yes, with visas or a clear legal route'),
      opt('pending', 'نعم، والطلب قيد المعالجة', 'Yes, applications in process'),
      opt('no_route', 'نعم، بلا مسار قانوني واضح', 'Yes, with no clear legal route'),
    ],
  }),
  q('housing_provided', 'status', 'choice', 'هل يوفر صاحب العمل سكناً؟', 'Does the employer provide housing?', {
    when: (a) => a.destination === 'uae' && ['legal', 'pending', 'no_route'].includes(a.dependants), options: YES_NO,
  }),
  q('sold_before_visa', 'status', 'choice', 'هل بعت أو تنوي أن تبيع بيتك أو تستقيل قبل صدور التأشيرة؟', 'Have you sold, or do you plan to sell, your home or resign before the visa is granted?', {
    blocking: true, when: (a) => isAbroad(a) && a.visa_status !== 'granted', options: NO_YES,
  }),

  // ── Money ──
  q('household_size', 'money', 'number', 'عدد أفراد الأسرة المنتقلين (شاملاً أنت)', 'Family members moving (including you)', {
    blocking: true, positive: true, integer: true, when: (a) => a.destination === 'canada',
  }),
  // Official thresholds are in the destination's currency, so ask in that currency explicitly.
  q('savings_cad', 'money', 'number', 'مدخراتك محوّلة إلى الدولار الكندي (CAD)', 'Your savings converted to Canadian dollars (CAD)', {
    blocking: true, when: (a) => a.destination === 'canada',
  }),
  q('salary_aed', 'money', 'number', 'راتبك الشهري في الإمارات بالدرهم (AED)', 'Your monthly UAE salary in dirhams (AED)', {
    blocking: true, when: (a) => a.destination === 'uae' && ['legal', 'pending', 'no_route'].includes(a.dependants),
  }),
  q('income_status', 'money', 'choice', 'هل لديك عمل في المكان الجديد؟', 'Do you have work at the destination?', {
    blocking: true, when: isMove,
    options: [
      opt('signed', 'عقد موقّع', 'A signed contract'),
      opt('interviews', 'مقابلات فقط', 'Only interviews'),
      opt('none', 'لا شيء بعد', 'Nothing yet'),
    ],
  }),
  q('destination_income', 'money', 'number', 'الدخل الشهري المتوقع في المكان الجديد (0 إن لم يوجد)', 'Expected monthly income at the destination (0 if none)', { blocking: true, when: isMove }),
  q('destination_cost', 'money', 'number', 'تكاليف معيشة الأسرة الشهرية في المكان الجديد', 'Monthly family living costs at the destination', { blocking: true, positive: true, when: isMove }),
  q('current_income', 'money', 'number', 'دخلك الشهري الحالي', 'Your current monthly income', { blocking: true, when: isMove }),
  q('current_cost', 'money', 'number', 'تكاليف معيشتك الشهرية الحالية (0 إن كنت تسكن مع الأسرة)', 'Your current monthly living costs (0 if living with family)', { blocking: true, when: isMove }),
  q('wedding_cost', 'money', 'number', 'التكلفة الكاملة للزواج (مهر، شبكة، تجهيز، حفل)', 'Full cost of the marriage (mahr, jewellery, furnishing, ceremony)', {
    blocking: true, positive: true, when: is('marriage'),
  }),
  q('wedding_debt', 'money', 'number', 'كم منها بالدَّين أو الأقساط؟ (0 إن لم يوجد)', 'How much of it is borrowed? (0 if none)', {
    blocking: true, notAbove: 'wedding_cost', when: is('marriage'),
  }),
  q('debt_payment_monthly', 'money', 'number', 'كل الأقساط الشهرية بعد الزواج (0 إن لم توجد)', 'All monthly debt payments after the marriage (0 if none)', { blocking: true, when: is('marriage') }),
  q('household_income', 'money', 'number', 'دخل الأسرة الشهري (مجموع الزوجين إن وُجد)', 'Monthly household income (both partners if applicable)', {
    blocking: true, positive: true, when: is('marriage', 'child', 'elder_care'),
  }),
  q('own_income', 'money', 'number', 'دخلك الشخصي الشهري (0 إن لم يوجد)', 'Your own monthly income (0 if none)', { blocking: true, when: is('divorce') }),
  q('cost_after', 'money', 'number', 'تكاليف معيشتك الشهرية بعد الانفصال (مع الأبناء إن وُجدوا)', 'Your monthly living costs after separating (with children if any)', {
    blocking: true, positive: true, when: is('divorce'),
  }),
  q('childcare_monthly', 'money', 'number', 'تكلفة رعاية الطفل الشهرية المتوقعة (حضانة، مستلزمات)', 'Expected monthly childcare and baby costs', { blocking: true, when: is('child') }),
  q('care_monthly', 'money', 'number', 'تكلفة الرعاية الشهرية (ممرضة، دار رعاية، علاج)', 'Monthly care cost (carer, care home, treatment)', { blocking: true, when: is('elder_care') }),
  q('liquid_savings', 'money', 'number', 'مدخراتك السائلة الآن', 'Your cash savings now', { blocking: true }),

  // ── Family & readiness ──
  q('family_agreement', 'family', 'choice', 'هل الأسرة المعنية متفقة على هذا القرار؟', 'Is the family involved in agreement?', {
    when: (a) => a.subtype && !is('divorce')(a),
    options: [opt('all', 'نعم، الجميع', 'Yes, everyone'), opt('some', 'جزئياً', 'Partly'), opt('no', 'لا', 'No')],
  }),
  q('schooling_checked', 'family', 'choice', 'إن كان معك أطفال: هل رتّبت مدارسهم ولغتهم؟', 'If you have children: have you arranged their schooling and language?', {
    when: (a) => isMove(a) && a.dependants !== 'none', options: [opt('na', 'لا يوجد أطفال', 'No children'), ...YES_NO],
  }),
  q('housing_settled', 'family', 'choice', 'هل حُسم مكان السكن بعد الزواج؟', 'Is the housing after the marriage settled?', { when: is('marriage'), options: YES_NO }),
  q('lawyer_consulted', 'family', 'choice', 'هل استشرت محامي أحوال شخصية؟', 'Have you consulted a family lawyer?', { blocking: true, when: is('divorce'), options: YES_NO }),
  q('about_to_sign', 'family', 'choice', 'هل ستوقّع اتفاقاً (تسوية، حضانة، تنازل) قريباً؟', 'Are you about to sign an agreement (settlement, custody, waiver)?', {
    blocking: true, when: is('divorce'), options: NO_YES,
  }),
  q('documents_secured', 'family', 'choice', 'هل لديك نسخ من الأوراق المهمة (عقد الزواج، شهادات الميلاد، الملكية، الحسابات)؟', 'Do you hold copies of key documents (marriage contract, birth certificates, property, accounts)?', {
    when: is('divorce'), options: YES_NO,
  }),
  q('leave_known', 'family', 'choice', 'هل تعرف حقك في إجازة الوضع أو الأبوة وراتبها؟', 'Do you know your parental-leave rights and pay?', { when: is('child'), options: YES_NO }),
];

export function visibleQuestions(answers) {
  return QUESTIONS.filter((x) => !x.when || x.when(answers));
}
