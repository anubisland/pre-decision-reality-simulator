// Ordered by stakes and frequency: money & assets first, then career, then health & life.
export const CATEGORIES = [
  {
    id: 'real_estate',
    icon: 'Home',
    pastelClass: 'pastel-slate',
    badgeBg: 'bg-sky-100 text-sky-800 border-sky-200',
    iconBg: 'bg-sky-200/70 text-sky-800',
    title: { ar: 'العقارات والسكن', en: 'Real Estate & Housing' },
    subtitle: {
      ar: 'شراء، إيجار، وحدات تحت الإنشاء أو محلات تجارية',
      en: 'Buying, renting, off-plan units, or commercial spaces',
    },
    storyPrompt: {
      ar: 'احكِ تفاصيل العقار أو الصفقة (المكان، السعر، المقدم والأقساط، المطور أو المالك، وما الذي يقلقك في العرض)...',
      en: 'Describe the property deal (location, price, installments, developer/seller, and what concerns you)...',
    },
    dataPrompt: {
      ar: 'بيانات إضافية اختيارية: المساحة، تاريخ التسليم، بنود من العقد، أو وعود قالها المندوب...',
      en: 'Optional extra details: area, delivery date, contract clauses, or broker promises...',
    },
    sampleScenario: {
      ar: 'أفكر في شراء شقة تحت الإنشاء بالتقسيط على 8 سنوات بمقدم 10% من مطور عقاري عرض عليّ خصماً فورياً لو حجزت اليوم.',
      en: 'Considering buying an off-plan apartment on an 8-year installment plan with 10% down after the developer offered an instant discount if I book today.',
    },
    questions: [
      {
        id: 're_docs',
        question: {
          ar: 'هل راجع محامٍ مستقل أوراق الملكية والتراخيص والقرار الوزاري؟',
          en: 'Has an independent lawyer verified ownership deeds, permits, and zoning?',
        },
        options: [
          { label: { ar: 'نعم، تم الفحص القانوني بالكامل', en: 'Yes, fully verified independently' }, riskDelta: -12 },
          { label: { ar: 'شاهدت صوراً فقط من البائع/المطور', en: 'Only saw copies shown by the seller/developer' }, riskDelta: 10 },
          { label: { ar: 'لا، سأراجعها بعد دفع العربون', en: 'No, planning to check after paying a deposit' }, riskDelta: 22 },
        ],
      },
      {
        id: 're_buffer',
        question: {
          ar: 'هل لديك احتياطي مالي (15%–25%) للتشطيب والضرائب ووديعة الصيانة؟',
          en: 'Do you have a 15%–25% cash buffer for closing fees, finishing, and maintenance?',
        },
        options: [
          { label: { ar: 'نعم، الاحتياطي جاهز بالكامل', en: 'Yes, buffer is set aside' }, riskDelta: -8 },
          { label: { ar: 'لدي احتياطي محدود (أقل من 10%)', en: 'Limited buffer (under 10%)' }, riskDelta: 8 },
          { label: { ar: 'لا، كل السيولة ستذهب للمقدم/السعر', en: 'No, all liquidity goes into the purchase' }, riskDelta: 18 },
        ],
      },
      {
        id: 're_inspect',
        question: {
          ar: 'هل عاينت الوحدة أو المشروع على أرض الواقع في أوقات مختلفة؟',
          en: 'Have you physically inspected the unit/site at different times of day?',
        },
        options: [
          { label: { ar: 'نعم، مع مهندس فحص أو زيارة متكررة', en: 'Yes, with an inspector or multiple visits' }, riskDelta: -10 },
          { label: { ar: 'زيارة سريعة واحدة فقط', en: 'Only one quick visit' }, riskDelta: 6 },
          { label: { ar: 'على الماكيت / الصور فقط (تحت الإنشاء)', en: 'Brochure / floorplan only (off-plan)' }, riskDelta: 15 },
        ],
      },
      {
        id: 're_urgency',
        question: {
          ar: 'هل يضغط الطرف الآخر عليك للتوقيع أو دفع عربون خلال 24–48 ساعة؟',
          en: 'Is the other party pressuring you to sign or pay a deposit within 24–48 hours?',
        },
        options: [
          { label: { ar: 'لا، يمنحني وقتاً كافياً للمراجعة', en: 'No, they allow ample time to review' }, riskDelta: -5 },
          { label: { ar: 'يلمّح بزيادة السعر قريباً', en: 'Hinting at an upcoming price hike' }, riskDelta: 8 },
          { label: { ar: 'نعم، ضغط شديد وعرض "اليوم فقط"', en: 'Yes, strong "today-only" urgency' }, riskDelta: 16 },
        ],
      },
    ],
  },
  {
    id: 'contracts',
    icon: 'FileText',
    pastelClass: 'pastel-lavender',
    badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    iconBg: 'bg-indigo-200/70 text-indigo-800',
    title: { ar: 'العقود والالتزامات المالية', en: 'Contracts & Financial Commitments' },
    subtitle: {
      ar: 'قروض بنكية، كفالات، شيكات ضمان، واتفاقيات قانونية',
      en: 'Bank loans, personal guarantees, promissory notes, legal terms',
    },
    storyPrompt: {
      ar: 'اشرح العقد أو القرض أو الكفالة بالتفصيل (المبلغ، المدة، الفائدة، الضمانات المطلوبة، والطرف الآخر)...',
      en: 'Explain the contract, loan, or guarantee (amount, term, rate, collateral, and counterparty)...',
    },
    dataPrompt: {
      ar: 'بيانات إضافية اختيارية: انسخ هنا أي بنود مقلقة من العقد أو تفاصيل الأقساط والشرط الجزائي...',
      en: 'Optional extra details: paste any concerning contract clauses, payment schedule, or penalty terms...',
    },
    sampleScenario: {
      ar: 'أوشك على التوقيع كضامن لقرض تجاري لقريب، كما طُلب مني توقيع شيكات ضمان على بياض كإجراء روتيني.',
      en: 'About to co-sign a commercial loan as a personal guarantor, and was asked to sign undated security checks as a "routine formality".',
    },
    questions: [
      {
        id: 'con_penalties',
        question: {
          ar: 'هل قرأت كل بنود الشرط الجزائي، الفائدة المركبة، والفسخ المبكر؟',
          en: 'Have you read every penalty, compound interest, and early termination clause?',
        },
        options: [
          { label: { ar: 'نعم، وراجعتها مع مستشار قانوني/مالي', en: 'Yes, reviewed with legal/financial counsel' }, riskDelta: -14 },
          { label: { ar: 'قرأت الملخص والصفحة الأولى فقط', en: 'Only read the summary / first page' }, riskDelta: 14 },
          { label: { ar: 'لا، قيل لي إنها بنود نمطية روتينية', en: 'No, was told it is just standard boilerplate' }, riskDelta: 22 },
        ],
      },
      {
        id: 'con_blank',
        question: {
          ar: 'هل يتضمن الالتزام كفالة شخصية أو توقيع إيصالات/شيكات بدون سقف محدد؟',
          en: 'Does it involve a personal guarantee or blank/uncapped security instruments?',
        },
        options: [
          { label: { ar: 'لا، المسؤولية محدودة وواضحة تماماً', en: 'No, liability is strictly capped' }, riskDelta: -10 },
          { label: { ar: 'كفالة محددة بمبلغ ومدة معينة', en: 'Capped guarantee with fixed duration' }, riskDelta: 10 },
          { label: { ar: 'نعم، كفالة مطلقة أو شيكات/إيصالات على بياض', en: 'Yes, uncapped guarantee or blank checks' }, riskDelta: 28 },
        ],
      },
      {
        id: 'con_stress',
        question: {
          ar: 'هل تستطيع سداد الالتزام لو انخفض دخلك بنسبة 30% أو ارتفعت الفائدة؟',
          en: 'Can you still service this obligation if income drops 30% or rates rise?',
        },
        options: [
          { label: { ar: 'نعم، القسط أقل من 25% من دخلي الصافي', en: 'Yes, payments are under 25% of net income' }, riskDelta: -8 },
          { label: { ar: 'سيكون صعباً لكنه ممكن بتقشف شديد', en: 'Tight, would require major cutbacks' }, riskDelta: 12 },
          { label: { ar: 'لا، أي تعثر بسيط سيؤدي لأزمة قانونية', en: 'No, any dip would trigger default' }, riskDelta: 20 },
        ],
      },
    ],
  },
  {
    id: 'vehicles',
    icon: 'Car',
    pastelClass: 'pastel-sky',
    badgeBg: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    iconBg: 'bg-cyan-200/70 text-cyan-800',
    title: { ar: 'المركبات والمعدات', en: 'Vehicles & Equipment' },
    subtitle: {
      ar: 'شراء سيارات جديدة أو مستعملة، أو معدات ثقيلة',
      en: 'Buying new/used cars, fleets, or heavy machinery',
    },
    storyPrompt: {
      ar: 'صف السيارة أو المعدة بالتفصيل (النوع، الموديل، السنة، العداد، السعر، وما لاحظته أو قاله البائع)...',
      en: 'Describe the vehicle/equipment (make, model, year, mileage, price, and what the seller claimed)...',
    },
    dataPrompt: {
      ar: 'بيانات إضافية اختيارية: نتائج فحص، ملاحظات ميكانيكي، أو مقارنة مع سعر السوق...',
      en: 'Optional extra details: inspection notes, service history, or market price comparison...',
    },
    sampleScenario: {
      ar: 'أريد شراء سيارة مستعملة موديل 2021 بسعر أقل من السوق بـ 12%، البائع يقول إنها فابريكا بالكامل لكنه يفضل إتمام البيع سريعاً.',
      en: 'Looking at a 2021 used SUV priced 12% below market; seller claims zero accidents but wants a quick cash closing.',
    },
    questions: [
      {
        id: 'veh_inspect',
        question: {
          ar: 'هل تم فحص السيارة/المعدة في مركز مستقل (كمبيوتر، شاسيه، دهان)؟',
          en: 'Has it passed an independent diagnostic, chassis, and paint inspection?',
        },
        options: [
          { label: { ar: 'نعم، في مركز محايد اخترته بنفسي', en: 'Yes, at an independent shop I chose' }, riskDelta: -14 },
          { label: { ar: 'فحص في مركز رشّحه البائع', en: 'Inspected at a shop chosen by the seller' }, riskDelta: 12 },
          { label: { ar: 'لم تُفحص بعد — فحص نظري فقط', en: 'Not yet — visual check only' }, riskDelta: 20 },
        ],
      },
      {
        id: 'veh_history',
        question: {
          ar: 'هل تحققت من سجل الصيانة الرسمي وعدد الملاك وتاريخ الحوادث؟',
          en: 'Have you verified service records, VIN history, and prior ownership?',
        },
        options: [
          { label: { ar: 'نعم، سجل التوكيل وتقرير VIN كاملان', en: 'Yes, full dealer logs & VIN report' }, riskDelta: -10 },
          { label: { ar: 'توجد بعض الفواتير المتفرقة فقط', en: 'Only partial/scattered receipts' }, riskDelta: 7 },
          { label: { ar: 'لا يوجد سجل موثق', en: 'No documented service history' }, riskDelta: 16 },
        ],
      },
      {
        id: 'veh_cost',
        question: {
          ar: 'هل حسبت تكلفة التأمين السنوي وقطع الغيار والاستهلاك لمدة 3 سنوات؟',
          en: 'Have you calculated 3-year insurance, spare parts, and depreciation costs?',
        },
        options: [
          { label: { ar: 'نعم، ضمن ميزانيتي الشهرية بأمان', en: 'Yes, comfortably within budget' }, riskDelta: -6 },
          { label: { ar: 'حسبت سعر الشراء فقط', en: 'Only budgeted the purchase price' }, riskDelta: 12 },
          { label: { ar: 'سأقترض معظم المبلغ بأقساط مرتفعة', en: 'Financing most of it with tight payments' }, riskDelta: 18 },
        ],
      },
    ],
  },
  {
    id: 'business',
    icon: 'TrendingUp',
    pastelClass: 'pastel-amber',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
    iconBg: 'bg-amber-200/70 text-amber-800',
    title: { ar: 'المشاريع والاستثمار', en: 'Business & Investments' },
    subtitle: {
      ar: 'بدء مشروع، شراكة تجارية، فرنشايز أو استثمار رأس مال',
      en: 'Starting a business, partnerships, franchises, or capital deals',
    },
    storyPrompt: {
      ar: 'صف المشروع أو الاستثمار بالتفصيل (فكرة المشروع، رأس المال، الشركاء ونسبهم، ومن سيتولى الإدارة)...',
      en: 'Describe the venture or investment (business model, capital, partners, and who runs operations)...',
    },
    dataPrompt: {
      ar: 'بيانات إضافية اختيارية: أرقام دراسة الجدوى، الإيجار والرواتب المتوقعة، أو شروط الشراكة المقترحة...',
      en: 'Optional extra details: projected revenue/costs, equity split, or proposed terms...',
    },
    sampleScenario: {
      ar: 'عرض عليّ صديق الدخول شريكاً بنسبة 40% في مطعم جديد برأس مال كبير، على أن يتولى هو الإدارة التشغيلية بالكامل بدون عقد شراكة مفصل حتى الآن.',
      en: 'A friend invited me to invest as a 40% silent partner in a new restaurant while they run daily operations, without a formal shareholder agreement yet.',
    },
    questions: [
      {
        id: 'biz_exit',
        question: {
          ar: 'هل يوجد عقد شراكة مكتوب يحدد آلية التخارج وفض النزاعات وتوزيع الخسائر؟',
          en: 'Is there a formal legal agreement defining exit rules, disputes, and loss-sharing?',
        },
        options: [
          { label: { ar: 'نعم، صاغه محامي شركات متخصص', en: 'Yes, drafted by a corporate lawyer' }, riskDelta: -14 },
          { label: { ar: 'اتفاق مبدئي بسيط بدون بنود تخارج', en: 'Basic MOU without exit/dispute clauses' }, riskDelta: 14 },
          { label: { ar: 'لا، نعتمد على الثقة والصداقة', en: 'No, relying on trust and friendship' }, riskDelta: 25 },
        ],
      },
      {
        id: 'biz_validation',
        question: {
          ar: 'هل تم اختبار الطلب الحقيقي بعملاء دافعين (MVP) أم مجرد توقعات ورقية؟',
          en: 'Has real customer demand been validated with paying clients, or just spreadsheets?',
        },
        options: [
          { label: { ar: 'نعم، توجد مبيعات فعلية وتدفقات نقدية مثبتة', en: 'Yes, verified revenue & cash flow' }, riskDelta: -10 },
          { label: { ar: 'أبحاث سوق واستبيانات فقط', en: 'Surveys and market estimates only' }, riskDelta: 8 },
          { label: { ar: 'توقعات متفائلة بدون اختبار حقيقي', en: 'Optimistic projections without testing' }, riskDelta: 18 },
        ],
      },
      {
        id: 'biz_capital',
        question: {
          ar: 'لو خسر المشروع كامل رأس المال، هل ستتأثر معيشة أسرتك الأساسية؟',
          en: 'If this venture lost 100% of its capital, would your family’s core living be endangered?',
        },
        options: [
          { label: { ar: 'لا، هذا فائض قابل للمخاطرة المدروسة', en: 'No, it is risk-tolerant surplus capital' }, riskDelta: -8 },
          { label: { ar: 'سيؤثر بشكل متوسط على مدخراتي', en: 'Moderate hit to savings' }, riskDelta: 10 },
          { label: { ar: 'نعم، هو كل مدخراتي أو مبني على قرض', en: 'Yes, life savings or borrowed money' }, riskDelta: 22 },
        ],
      },
    ],
  },
  {
    id: 'career',
    icon: 'Briefcase',
    pastelClass: 'pastel-mint',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    iconBg: 'bg-emerald-200/70 text-emerald-800',
    title: { ar: 'المسار المهني والوظائف', en: 'Career & Job Offers' },
    subtitle: {
      ar: 'قبول عرض عمل، استقالة، أو انتقال وظيفي لبلد آخر',
      en: 'Accepting a job offer, resigning, or relocating for work',
    },
    storyPrompt: {
      ar: 'احكِ تفاصيل العرض أو القرار المهني (وضعك الحالي، العرض الجديد، الراتب والمزايا، وسبب ترددك)...',
      en: 'Describe your career move (current role, new offer, pay/benefits, and what makes you hesitate)...',
    },
    dataPrompt: {
      ar: 'بيانات إضافية اختيارية: بنود من خطاب العرض، فترة التجربة، أو التزاماتك العائلية والمالية...',
      en: 'Optional extra details: offer letter clauses, probation terms, or family/financial constraints...',
    },
    sampleScenario: {
      ar: 'حصلت على عرض عمل براتب أعلى بنسبة 30% في شركة ناشئة، لكن الراتب الأساسي منخفض ومعظم الزيادة في صورة عمولات وأسهم غير واضحة.',
      en: 'Received a startup offer with 30% higher headline pay, but low base salary and most upside tied to vague bonuses and unvested equity.',
    },
    questions: [
      {
        id: 'car_written',
        question: {
          ar: 'هل كل بنود الراتب والعمولات والبدلات وفترة التجربة مكتوبة بوضوح في العقد؟',
          en: 'Are base salary, bonuses, probation, and benefits explicitly written in the contract?',
        },
        options: [
          { label: { ar: 'نعم، كل شيء موثق وبأرقام واضحة', en: 'Yes, everything is clearly documented' }, riskDelta: -12 },
          { label: { ar: 'بعض المزايا "وعود شفهية" بعد التجربة', en: 'Some perks are verbal promises post-probation' }, riskDelta: 14 },
          { label: { ar: 'لم أستلم مسودة العقد النهائي بعد', en: 'Haven’t received the actual contract draft' }, riskDelta: 20 },
        ],
      },
      {
        id: 'car_turnover',
        question: {
          ar: 'هل بحثت عن معدل دوران الموظفين وسبب شغور هذا المنصب؟',
          en: 'Have you researched team turnover and why this role is open?',
        },
        options: [
          { label: { ar: 'نعم، منصب جديد للتوسع وسمعة الإدارة ممتازة', en: 'Yes, growth role with strong leadership reviews' }, riskDelta: -8 },
          { label: { ar: 'لا أعرف سبب رحيل الشخص السابق', en: 'Don’t know why the previous person left' }, riskDelta: 10 },
          { label: { ar: 'توجد شكاوى متكررة عن بيئة العمل/تأخر الرواتب', en: 'Multiple warnings about culture or late pay' }, riskDelta: 22 },
        ],
      },
      {
        id: 'car_safety',
        question: {
          ar: 'هل لديك صندوق طوارئ يكفي 4–6 أشهر لو لم تنجح فترة التجربة؟',
          en: 'Do you have 4–6 months of emergency savings if probation doesn’t work out?',
        },
        options: [
          { label: { ar: 'نعم، لدي أمان مالي كافٍ', en: 'Yes, solid financial runway' }, riskDelta: -8 },
          { label: { ar: 'يكفي شهراً إلى شهرين فقط', en: 'Only 1–2 months of runway' }, riskDelta: 10 },
          { label: { ar: 'لا، أعتمد كلياً على راتب الشهر الأول', en: 'No, relying completely on the first paycheck' }, riskDelta: 16 },
        ],
      },
    ],
  },
  {
    id: 'education',
    icon: 'GraduationCap',
    pastelClass: 'pastel-lavender',
    badgeBg: 'bg-violet-100 text-violet-800 border-violet-200',
    iconBg: 'bg-violet-200/70 text-violet-800',
    title: { ar: 'التعليم والمدارس والجامعات', en: 'Education, Schools & Universities' },
    subtitle: {
      ar: 'اختيار تخصص جامعي، مدرسة دولية، أو الدراسة بالخارج',
      en: 'Choosing a major, private school, degree, or study abroad',
    },
    storyPrompt: {
      ar: 'احكِ تفاصيل القرار التعليمي (اسم الجامعة/المدرسة أو التخصص، التكلفة، البلد، وهدفك بعد التخرج)...',
      en: 'Describe the educational choice (school/university, major, tuition, country, and career goal)...',
    },
    dataPrompt: {
      ar: 'بيانات إضافية اختيارية: شروط المنحة، الخيارات البديلة التي تقارن بينها، أو ميزانيتك السنوية...',
      en: 'Optional extra details: scholarship terms, competing offers, or annual budget...',
    },
    sampleScenario: {
      ar: 'أفكر في التقديم لبرنامج ماجستير دولي خاص بتكلفة مرتفعة مع وعود بفرص توظيف سريعة بعد التخرج.',
      en: 'Considering enrolling in a high-tuition private master’s program abroad with promises of fast post-graduation placement.',
    },
    questions: [
      {
        id: 'edu_accred',
        question: {
          ar: 'هل تحققت من اعتماد الشهادة رسمياً لدى وزارة التعليم والنقابات المهنية؟',
          en: 'Is the degree officially accredited and recognized by regulators/employers?',
        },
        options: [
          { label: { ar: 'نعم، تحقق رسمي موثق', en: 'Yes, officially verified' }, riskDelta: -12 },
          { label: { ar: 'اعتمدت على كلام مكتب القبول فقط', en: 'Only relied on admissions office claims' }, riskDelta: 14 },
          { label: { ar: 'البرنامج جديد ولم يتخرج منه دفعات بعد', en: 'New program with no graduating cohorts yet' }, riskDelta: 18 },
        ],
      },
      {
        id: 'edu_alumni',
        question: {
          ar: 'هل تواصلت مع خريجين حقيقيين (عبر LinkedIn مثلاً) لمعرفة واقع التوظيف؟',
          en: 'Have you spoken with independent alumni about real job outcomes?',
        },
        options: [
          { label: { ar: 'نعم، تواصلت مع 3 خريجين على الأقل', en: 'Yes, spoke with 3+ independent alumni' }, riskDelta: -10 },
          { label: { ar: 'قرأت تقييمات عامة على الإنترنت فقط', en: 'Only read general online reviews' }, riskDelta: 7 },
          { label: { ar: 'لا، لم أتحدث مع أي خريج', en: 'No, haven’t contacted any alumni' }, riskDelta: 14 },
        ],
      },
      {
        id: 'edu_tuition',
        question: {
          ar: 'هل حسبت الزيادات السنوية للمصروفات وتكاليف المعيشة والكتب؟',
          en: 'Have you factored in annual tuition hikes, living costs, and hidden fees?',
        },
        options: [
          { label: { ar: 'نعم، ومؤمّنة بالكامل بدون ديون خانقة', en: 'Yes, fully funded without heavy debt' }, riskDelta: -8 },
          { label: { ar: 'حسبت السنة الأولى فقط', en: 'Only budgeted for Year 1' }, riskDelta: 12 },
          { label: { ar: 'أعتمد على قرض كبير أو عمل جزئي غير مضمون', en: 'Relying on heavy debt or unguaranteed work' }, riskDelta: 20 },
        ],
      },
    ],
  },
  {
    id: 'medical',
    icon: 'HeartPulse',
    pastelClass: 'pastel-coral',
    badgeBg: 'bg-rose-100 text-rose-800 border-rose-200',
    iconBg: 'bg-rose-200/70 text-rose-800',
    hasMedicalDisclaimer: true,
    title: { ar: 'الصحة والعمليات الجراحية', en: 'Medical & Surgeries' },
    subtitle: {
      ar: 'عمليات اختيارية، اختيار مستشفى أو طبيب، وعلاجات طويلة',
      en: 'Elective surgeries, choosing hospitals/doctors, long-term care',
    },
    storyPrompt: {
      ar: 'احكِ حالتك الصحية بالتفصيل أولاً: ما الشكوى والأعراض الحالية؟ هل أجريت عمليات أو علاجات سابقة؟ ما العملية أو الإجراء الذي يقترحه الأطباء؟ وما الذي يقلقك؟',
      en: 'Tell us your medical situation first: symptoms, prior surgeries/treatments, what procedure is proposed, and your main worries...',
    },
    dataPrompt: {
      ar: 'بيانات طبية إضافية (اختيارية ومهمة): العمر، أمراض مزمنة (سكر/ضغط)، نتائج أشعة أو تحاليل (مثل OCT أو تقرير الطبيب)، حالة العين/العضو الآخر...',
      en: 'Optional medical data: age, chronic conditions, scan/lab report text, doctor notes, current medications...',
    },
    sampleScenario: {
      ar: 'أجريت عملية مياه بيضاء في عيني اليمنى منذ 3 أشهر وما زالت الرؤية ضعيفة، وأخبرني الأطباء بوجود مشكلة في القرنية ويقترحون زرع قرنية، وأنا متخوف بسبب كبر السن وفشل العملية الأولى.',
      en: 'Had cataract surgery in my right eye 3 months ago with persistent blurry vision; doctors noted corneal edema and suggested a corneal transplant, and I am worried due to my age and prior outcome.',
    },
    questions: [
      {
        id: 'med_root',
        question: {
          ar: 'هل تم عمل فحوصات وأشعة شاملة تؤكد السبب الدقيق للمشكلة وتستبعد وجود أسباب أخرى؟',
          en: 'Have thorough diagnostic scans confirmed the exact root cause and ruled out other factors?',
        },
        options: [
          { label: { ar: 'نعم، الفحوصات والأشعة كاملة وواضحة', en: 'Yes, full diagnostic scans are clear' }, riskDelta: -12 },
          { label: { ar: 'فحص عيادة سريع بدون أشعة متخصصة', en: 'Basic clinic exam without specialized scans' }, riskDelta: 14 },
          { label: { ar: 'غير متأكد من نتيجة الفحوصات', en: 'Unsure about test findings' }, riskDelta: 18 },
        ],
      },
      {
        id: 'med_second',
        question: {
          ar: 'هل حصلت على رأي استشاري ثانٍ مستقل في نفس التخصص الدقيق؟',
          en: 'Have you obtained an independent second opinion from a sub-specialist?',
        },
        options: [
          { label: { ar: 'نعم، استشاريان مستقلان اتفقا على الخطة', en: 'Yes, two independent specialists agreed' }, riskDelta: -15 },
          { label: { ar: 'طبيب واحد فقط أو نفس المركز', en: 'Only one doctor or same clinic' }, riskDelta: 14 },
          { label: { ar: 'لم أستشر متخصصاً دقيقاً بعد', en: 'Haven’t seen a sub-specialist yet' }, riskDelta: 22 },
        ],
      },
      {
        id: 'med_urgency',
        question: {
          ar: 'هل الحالة طارئة لا تحتمل التأجيل، أم يمكن التريث ومناقشة البدائل الأقل تدخلاً؟',
          en: 'Is this medically urgent, or is there time to explore less-invasive options?',
        },
        options: [
          { label: { ar: 'لدي وقت كافٍ للمقارنة والبدائل', en: 'Have time to compare & explore options' }, riskDelta: -6 },
          { label: { ar: 'الطبيب يوصي بالإجراء خلال أسابيع', en: 'Recommended within weeks' }, riskDelta: 8 },
          { label: { ar: 'يوجد ضغط للاستعجال دون شرح كافٍ', en: 'Pressured to rush without clear explanation' }, riskDelta: 18 },
        ],
      },
    ],
  },
  {
    id: 'life_moves',
    icon: 'Compass',
    pastelClass: 'pastel-mint',
    badgeBg: 'bg-teal-100 text-teal-800 border-teal-200',
    iconBg: 'bg-teal-200/70 text-teal-800',
    title: { ar: 'القرارات الحياتية الكبرى', en: 'Major Life Moves' },
    subtitle: {
      ar: 'الهجرة، الانتقال لبلد جديد، التزامات عائلية طويلة المدى',
      en: 'Immigration, relocating abroad, long-term life commitments',
    },
    storyPrompt: {
      ar: 'احكِ تفاصيل القرار الحياتي الكبير (الانتقال أو الالتزام، وضع الأسرة، الخطة المالية، وأكبر مخاوفك)...',
      en: 'Describe the major life move (destination/commitment, family context, finances, and top worries)...',
    },
    dataPrompt: {
      ar: 'بيانات إضافية اختيارية: المدخرات المتاحة، فرص العمل/الإقامة، أو التزامات قائمة يصعب تركها...',
      en: 'Optional extra details: available runway, visa/work status, or existing commitments...',
    },
    sampleScenario: {
      ar: 'أفكر في بيع ممتلكاتي والانتقال مع أسرتي إلى بلد جديد خلال 3 أشهر بناءً على وعد بفرصة عمل غير موثقة بعد.',
      en: 'Considering liquidating assets and relocating my family abroad in 3 months based on an informal job lead.',
    },
    questions: [
      {
        id: 'life_reversible',
        question: {
          ar: 'هل يمكن التراجع عن هذا القرار خلال 6–12 شهراً دون خسارة مدمرة؟',
          en: 'Is this decision reversible within 6–12 months without catastrophic loss?',
        },
        options: [
          { label: { ar: 'نعم، لدي خطة عودة واضحة (خطة ب)', en: 'Yes, clear Plan B and exit path' }, riskDelta: -12 },
          { label: { ar: 'التراجع ممكن لكنه مكلف مادياً ونفسياً', en: 'Reversible, but costly' }, riskDelta: 10 },
          { label: { ar: 'قرار شبه نهائي (بيع أصول / قطع روابط)', en: 'Nearly irreversible (selling core assets)' }, riskDelta: 20 },
        ],
      },
      {
        id: 'life_runway',
        question: {
          ar: 'هل لديك سيولة تغطي 9–12 شهراً من المعيشة الحقيقية في الوجهة الجديدة؟',
          en: 'Do you have 9–12 months of realistic living expenses saved for the destination?',
        },
        options: [
          { label: { ar: 'نعم، ومحسبوبة بأسعار الواقع لا التقديرات القديمة', en: 'Yes, based on current real-world costs' }, riskDelta: -10 },
          { label: { ar: 'تكفي 3–5 أشهر فقط', en: 'Only 3–5 months covered' }, riskDelta: 12 },
          { label: { ar: 'أقل من 3 أشهر — سأدبر أمري هناك', en: 'Under 3 months — will figure it out there' }, riskDelta: 22 },
        ],
      },
      {
        id: 'life_stakeholders',
        question: {
          ar: 'هل ناقشت التفاصيل الصعبة مع شريك حياتك/أسرتك بوضوح تام؟',
          en: 'Have you aligned openly with your partner/family on the hardest trade-offs?',
        },
        options: [
          { label: { ar: 'نعم، توافق كامل على التحديات والتوقعات', en: 'Yes, full alignment on trade-offs' }, riskDelta: -8 },
          { label: { ar: 'اتفاق عام بدون مناقشة التفاصيل اليومية', en: 'Broad agreement, details not discussed' }, riskDelta: 8 },
          { label: { ar: 'يوجد تردد أو رفض صامت من أحد الأطراف', en: 'Hesitation or unspoken resistance' }, riskDelta: 18 },
        ],
      },
    ],
  },
];

export function getCategoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}
