// Intake questions for the business & investment skill.
// `when(answers)` hides questions that do not apply to this path; `blocking: true` means the
// verdict waits for the answer; "unknown" on a blocking question counts as missing.
// Business loans and personal guarantees are examined in detail by the contracts card,
// vehicles and equipment by the vehicles card, buying premises by the real-estate card.

const opt = (value, ar, en) => ({ value, label: { ar, en } });
const q = (id, group, type, ar, en, extra = {}) => ({ id, group, type, question: { ar, en }, ...extra });

const YES_NO = [opt('yes', 'نعم', 'Yes'), opt('no', 'لا', 'No')];
const NO_YES = [opt('no', 'لا', 'No'), opt('yes', 'نعم', 'Yes')];
const is = (...types) => (a) => types.includes(a.subtype);

export const hasPlan = is('start', 'buy_existing', 'franchise', 'expand');
const runsBusiness = is('start', 'buy_existing', 'franchise', 'expand', 'partnership');

export const GROUPS = {
  basics: { ar: 'نوع القرار', en: 'Decision type' },
  money: { ar: 'رأس المال وما تخاطر به', en: 'Capital & exposure' },
  plan: { ar: 'أرقام الخطة', en: 'Plan numbers' },
  legal: { ar: 'الأوراق والشركاء', en: 'Papers & partners' },
  offer: { ar: 'فحص العرض الاستثماري', en: 'Investment offer check' },
  timing: { ar: 'التوقيت والضغط', en: 'Timing & pressure' },
};

export const QUESTIONS = [
  q('subtype', 'basics', 'choice', 'ما نوع قرارك؟', 'What is your decision?', {
    blocking: true,
    options: [
      opt('start', 'بدء مشروع جديد', 'Start a new business'),
      opt('buy_existing', 'شراء مشروع قائم', 'Buy an existing business'),
      opt('franchise', 'شراء امتياز تجاري (فرنشايز)', 'Buy a franchise'),
      opt('partnership', 'شراكة أو استثمار في مشروع شخص أعرفه', 'A partnership, or investing in someone I know'),
      opt('invest_offer', '"فرصة استثمارية" يعرضها شخص أو شركة', 'An "investment opportunity" offered to me'),
      opt('expand', 'توسيع مشروعي القائم', 'Expand my existing business'),
    ],
  }),

  // ── Capital & exposure ──
  q('amount_invested', 'money', 'number', 'المبلغ الذي ستضعه (أو سعر الشراء)', 'The amount you will put in (or the purchase price)', { blocking: true, positive: true }),
  q('net_worth_liquid', 'money', 'number', 'كل مدخراتك واستثماراتك السائلة الآن (شاملة هذا المبلغ)', 'All your liquid savings and investments now (including this amount)', {
    blocking: true, positive: true,
  }),
  q('borrowed_amount', 'money', 'number', 'كم من هذا المبلغ مقترض؟ (اكتب 0 إن لم يوجد)', 'How much of it is borrowed? (0 if none)', {
    blocking: true, notAbove: 'amount_invested',
  }),
  q('emergency_left', 'money', 'choice', 'هل سيبقى معك ما يكفي معيشتك 3 أشهر على الأقل بعد هذا؟', 'Will you still have at least 3 months of living costs saved after this?', {
    blocking: true, options: YES_NO,
  }),

  // ── Plan numbers ──
  q('startup_costs', 'plan', 'number', 'تكاليف التأسيس من هذا المبلغ (تجهيز، رخص، معدات، بضاعة أولى)', 'Set-up costs out of that amount (fit-out, licences, equipment, first stock)', {
    notAbove: 'amount_invested', when: hasPlan,
  }),
  q('fixed_costs_monthly', 'plan', 'number', 'التكاليف الثابتة الشهرية (إيجار، رواتب، فواتير — 0 إن كان مشروعاً منزلياً/رقمياً)', 'Fixed monthly costs (rent, salaries, bills — 0 if lean/online)', {
    blocking: true, when: hasPlan,
  }),
  q('variable_cost_pct', 'plan', 'number', 'كم % من كل مبيعات يذهب لتكلفة البضاعة والعمولات؟', 'What % of each sale goes to goods and commissions?', {
    blocking: true, max: 99, when: hasPlan,
  }),
  q('expected_revenue_monthly', 'plan', 'number', 'الإيرادات الشهرية المتوقعة بعد الاستقرار', 'Expected monthly revenue once established', {
    blocking: true, positive: true, when: hasPlan,
  }),
  q('ramp_months', 'plan', 'number', 'بعد كم شهر تتوقع الوصول لهذه الإيرادات؟', 'How many months to reach that revenue?', {
    when: is('start', 'franchise', 'expand'),
  }),
  q('revenue_evidence', 'plan', 'choice', 'على ماذا تبني توقع الإيرادات؟', 'What is the revenue forecast based on?', {
    blocking: true, when: hasPlan,
    options: [
      opt('signed', 'عقود أو طلبات مسبقة من عملاء', 'Signed contracts or pre-orders'),
      opt('history', 'حسابات فعلية سابقة للمشروع', "The business's actual past accounts"),
      opt('pilot', 'تجربة بيع صغيرة', 'A small sales pilot'),
      opt('estimate', 'تقديري الشخصي فقط', 'Only my own estimate'),
    ],
  }),
  q('owner_salary_included', 'plan', 'choice', 'هل التكاليف تشمل راتباً لك؟', 'Do the costs include a salary for you?', { when: hasPlan, options: YES_NO }),
  q('sector_experience', 'plan', 'choice', 'هل عملت في هذا المجال من قبل؟', 'Have you worked in this sector before?', { when: runsBusiness, options: YES_NO }),
  q('seller_earnings_annual', 'plan', 'number', 'أرباح المشروع السنوية للمالك (من الحسابات)', "The business's annual owner earnings (from the accounts)", {
    blocking: true, positive: true, when: is('buy_existing'),
  }),

  // ── Papers & partners ──
  q('accounts_verified', 'legal', 'choice', 'هل تحققت من حسابات المشروع؟', "Have the business's accounts been verified?", {
    blocking: true, when: is('buy_existing'),
    options: [
      opt('audited', 'حسابات مراجَعة من محاسب مستقل', 'Audited by an independent accountant'),
      opt('seller_only', 'أرقام من البائع فقط', "Only the seller's figures"),
      opt('none', 'لا توجد حسابات', 'No accounts'),
    ],
  }),
  q('tax_clearance', 'legal', 'choice', 'هل حصلت على شهادة بعدم وجود ضرائب مستحقة؟', 'Do you have a tax clearance certificate?', {
    blocking: true, when: is('buy_existing'), options: [...YES_NO, opt('unknown', 'لا أعرف', "I don't know")],
  }),
  q('debts_checked', 'legal', 'choice', 'هل تحققت من ديون المشروع والتزاماته للموظفين والموردين؟', 'Have you checked its debts and obligations to staff and suppliers?', {
    blocking: true, when: is('buy_existing'), options: [...YES_NO, opt('unknown', 'لا أعرف', "I don't know")],
  }),
  q('disclosure_received', 'legal', 'choice', 'هل استلمت وثيقة إفصاح مكتوبة من صاحب الامتياز قبل التوقيع بوقت كافٍ؟', 'Did you receive a written disclosure document well before signing?', {
    when: is('franchise'), options: YES_NO,
  }),
  q('franchisees_contacted', 'legal', 'number', 'كم صاحب فرع حالي أو سابق تحدثت معه؟', 'How many current or former franchisees have you spoken to?', { when: is('franchise') }),
  q('written_agreement', 'legal', 'choice', 'هل يوجد عقد شراكة مكتوب (الحصص، الأدوار، الأرباح، الخروج)؟', 'Is there a written partnership agreement (shares, roles, profits, exit)?', {
    blocking: true, when: is('partnership'), options: YES_NO,
  }),
  q('bank_control', 'legal', 'choice', 'من يتحكم في حساب المشروع البنكي؟', "Who controls the business's bank account?", {
    blocking: true, when: is('partnership'),
    options: [
      opt('joint', 'توقيع مشترك', 'Joint signature'),
      opt('me', 'أنا', 'Me'),
      opt('partner_visible', 'الشريك وحده، وأرى الكشوف دائماً', 'The partner alone, and I always see statements'),
      opt('partner_hidden', 'الشريك وحده، ولا أرى الحسابات', 'The partner alone, and I see no accounts'),
    ],
  }),
  q('exit_clause', 'legal', 'choice', 'هل يحدد العقد كيف يخرج أحدكما وكيف تُحل الخلافات؟', 'Does it say how either of you exits and how deadlocks are solved?', {
    when: (a) => a.subtype === 'partnership' && a.written_agreement === 'yes', options: YES_NO,
  }),
  q('personal_guarantee', 'legal', 'choice', 'هل ستضمن ديون المشروع بشكل شخصي؟', "Will you personally guarantee the business's debts?", {
    when: runsBusiness,
    options: [
      opt('no', 'لا', 'No'),
      opt('capped', 'نعم، بمبلغ ومدة محددين', 'Yes, capped in amount and time'),
      opt('unlimited', 'نعم، بلا سقف', 'Yes, with no limit'),
    ],
  }),

  // ── Investment offer ──
  q('promised_monthly_pct', 'offer', 'number', 'كم % يعدونك به شهرياً؟ (اكتب 0 إن لم يحددوا)', 'What % a month are you promised? (0 if none)', {
    blocking: true, max: 100, when: is('invest_offer'),
  }),
  q('return_guaranteed', 'offer', 'choice', 'هل يقولون إن الربح "مضمون" أو أن رأس المال مضمون؟', 'Do they say the profit or the capital is "guaranteed"?', {
    blocking: true, when: is('invest_offer'), options: NO_YES,
  }),
  q('licensed', 'offer', 'choice', 'هل تحققت بنفسك أن الجهة مرخّصة لدى الهيئة الرقابية وليست في قائمة التحذيرات؟', 'Did you check yourself that they are licensed and not on a warning list?', {
    blocking: true, when: is('invest_offer'),
    options: [
      opt('verified', 'نعم، تحققت بنفسي', 'Yes, I checked myself'),
      opt('told', 'قالوا لي إنها مرخصة', 'They told me so'),
      opt('no', 'غير مرخصة أو في قائمة تحذيرات', 'Not licensed, or on a warning list'),
      opt('unknown', 'لا أعرف', "I don't know"),
    ],
  }),
  q('payment_method', 'offer', 'choice', 'كيف ستدفع المبلغ؟', 'How will you pay?', {
    blocking: true, when: is('invest_offer', 'partnership'),
    options: [
      opt('company_bank', 'تحويل بنكي لحساب شركة مرخصة أو المشروع', 'Bank transfer to a licensed company or the business'),
      opt('personal', 'لحساب شخصي لفرد', "To an individual's personal account"),
      opt('cash', 'نقداً', 'In cash'),
      opt('crypto', 'عملات رقمية', 'In crypto'),
    ],
  }),
  q('referral_rewards', 'offer', 'choice', 'هل تربح أكثر إذا جلبت مستثمرين آخرين؟', 'Do you earn more by bringing in other investors?', {
    blocking: true, when: is('invest_offer'), options: NO_YES,
  }),
  q('secrecy', 'offer', 'choice', 'هل طلبوا منك السرية أو القرار بسرعة "قبل أن تمتلئ الفرصة"؟', 'Were you asked to keep it secret or decide fast "before it fills up"?', {
    blocking: true, when: is('invest_offer'), options: NO_YES,
  }),

  // ── Timing ──
  q('pressure', 'timing', 'choice', 'هل يضغط عليك أحد للقرار؟', 'Is anyone pressing you to decide?', {
    options: [
      opt('none', 'لا', 'No'),
      opt('deadline', 'نعم، موعد نهائي قريب', 'Yes, a close deadline'),
      opt('family', 'نعم، أهل أو أصدقاء يلحّون', 'Yes, family or friends insist'),
    ],
  }),
];

export function visibleQuestions(answers) {
  return QUESTIONS.filter((x) => !x.when || x.when(answers));
}
