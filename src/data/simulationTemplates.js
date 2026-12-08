export const SIMULATION_TEMPLATES = {
  real_estate: {
    baseRisk: 54,
    verdicts: {
      low: {
        ar: 'الصفقة تبدو متوازنة مبدئياً بفضل خطوات التحقق التي قمت بها، لكن العقار يظل التزاماً طويل المدى. لا توقّع قبل تضمين شروط غرامات التأخير ومطابقة المساحة الصافية في العقد.',
        en: 'The deal looks relatively balanced thanks to your due diligence, yet real estate remains a long-term commitment. Do not sign until delay penalties and net-area tolerances are written into the contract.',
      },
      medium: {
        ar: 'الصفقة تحتوي على مناطق رمادية قد ترفع التكلفة الفعلية بنسبة 18%–30% بعد التوقيع. خُذ مهلة 72 ساعة لمراجعة أوراق الملكية ومطابقة بنود الصيانة والتسليم مع محامٍ مستقل.',
        en: 'This deal contains grey zones that could raise your real cost by 18%–30% post-signing. Take 72 hours for an independent lawyer to verify title deeds, maintenance fees, and delivery clauses.',
      },
      high: {
        ar: 'تحذير قوي: الجمع بين ضعف التحقق القانوني والضغط للاستعجال يرفع احتمال الخسارة أو التعثر بشدة. أوقف دفع أي عربون الآن حتى تستلم مسودة العقد كاملة وتفحصها بعيداً عن ضغط المبيعات.',
        en: 'Strong warning: combining unverified legal documents with time pressure sharply raises the risk of loss or delays. Pause any deposit until you review the full draft contract away from sales pressure.',
      },
    },
    blackHoles: [
      {
        title: { ar: 'فخ "المساحة الإجمالية" مقابل الصافية', en: 'Gross Area vs. Net Usable Area Trap' },
        detail: {
          ar: 'قد تدفع ثمن 160م² بينما المساحة الصافية الفعلية لا تتجاوز 115م² بسبب نسب التحميل الخفية في العقود.',
          en: 'You may pay for 160 sqm while net livable space is closer to 115 sqm due to inflated loading ratios.',
        },
        impact: { ar: 'خسارة 20%–30% من القيمة الفعلية', en: '20%–30% hidden value loss' },
      },
      {
        title: { ar: 'مصاريف ما بعد الشراء غير المعلنة', en: 'Unannounced Post-Closing & Service Costs' },
        detail: {
          ar: 'وديعة الصيانة (5%–10%)، ضريبة التصرفات، التنازل، الجراج، والنادي قد تضيف 15%–25% فوق السعر المعلن.',
          en: 'Maintenance deposits (5%–10%), transfer taxes, parking, and HOA/club fees often add 15%–25% above headline price.',
        },
        impact: { ar: 'عجز سيولة مفاجئ عند الاستلام', en: 'Sudden cash crunch at handover' },
      },
      {
        title: { ar: 'تأخير التسليم بدون تعويض حقيقي', en: 'Delivery Delays with One-Sided Penalties' },
        detail: {
          ar: 'معظم عقود التطوير تفرض غرامات فورية عليك عند تأخير قسط، لكنها تمنح المطور فترة سماح 12–24 شهراً بلا تعويض.',
          en: 'Many developer contracts penalize buyers immediately for late payments while granting themselves 12–24 months grace.',
        },
        impact: { ar: 'تجميد رأس المال لسنوات إضافية', en: 'Capital locked for extra years' },
      },
      {
        title: { ar: 'عيوب التسجيل القانوني أو مخالفات البناء', en: 'Title Defects or Permit Violations' },
        detail: {
          ar: 'شراء وحدة بعقد ابتدائي فقط أو على أرض عليها نزاع/مخالفة أدوار يمنعك لاحقاً من إعادة البيع أو التمويل العقاري.',
          en: 'Buying without clean registered title or proper municipal permits blocks future resale and mortgage eligibility.',
        },
        impact: { ar: 'أصل غير قابل للبيع أو التسجيل', en: 'Illiquid or unregistrable asset' },
      },
      {
        title: { ar: 'صدمة جودة التشطيب أو المرافق والضوضاء', en: 'Hidden Structural, Utility, or Noise Issues' },
        detail: {
          ar: 'تسريبات السباكة، ضعف العزل، نقص المياه/الكهرباء، أو ضوضاء الشارع ليلاً لا تظهر في زيارة نهارية سريعة.',
          en: 'Plumbing leaks, poor insulation, weak utilities, or nighttime noise rarely appear during a quick daytime tour.',
        },
        impact: { ar: 'إصلاحات مكلفة وتدني جودة الحياة', en: 'Costly repairs & lower livability' },
      },
    ],
    interrogation: [
      {
        question: {
          ar: 'هل يمكنني أخذ نسخة كاملة من العقد النهائي الآن لمراجعتها مع محاميّ لمدة 48 ساعة قبل دفع أي مبلغ؟',
          en: 'Can I take a full copy of the final contract today for my lawyer to review for 48 hours before paying anything?',
        },
        greenFlag: {
          ar: 'يرسل المسودة فوراً عبر البريد/واتساب ويرحب بملاحظات المحامي.',
          en: 'Immediately emails the draft and welcomes legal review.',
        },
        redFlag: {
          ar: 'يقول: "العقد موحد ولا يخرج قبل دفع العربون" أو "السعر سيزيد غداً".',
          en: 'Says "contracts cannot leave before deposit" or "the price jumps tomorrow."',
        },
      },
      {
        question: {
          ar: 'ما هي المساحة الصافية الفعلية من الداخل للداخل، وما التعويض المكتوب لو نقصت عن المتفق عليه؟',
          en: 'What is the exact net internal area, and what written refund applies if handover is smaller?',
        },
        greenFlag: {
          ar: 'يذكر المساحة الصافية والحد الأقصى للتفاوت (3%–5%) مع تعويض نسبي مكتوب.',
          en: 'States net area clearly with a 3%–5% tolerance and written pro-rata refund.',
        },
        redFlag: {
          ar: 'يتهرب بـ "دي مساحات تقريبية ومعروفة في السوق" ويرفض كتابتها.',
          en: 'Dodges with "those are standard market approximations" and refuses to write it.',
        },
      },
      {
        question: {
          ar: 'ما هو إجمالي كل المبالغ الإضافية حتى استلام المفتاح (صيانة، مرافق، ضرائب، جراج) في ورقة واحدة؟',
          en: 'Can you list every single extra fee until key handover (maintenance, utilities, tax, parking) on one sheet?',
        },
        greenFlag: {
          ar: 'يقدم جدولاً مكتوباً شاملاً لكل الرسوم ومواعيد استحقاقها بدقة.',
          en: 'Provides an itemized written fee schedule with exact due dates.',
        },
        redFlag: {
          ar: 'يقول: "نتفاهم وقت الاستلام" أو "حاجة بسيطة مش مستاهلة".',
          en: 'Says "we’ll figure it out at handover" or "it’s minor, don’t worry."',
        },
      },
      {
        question: {
          ar: 'إذا تأخر التسليم عن الموعد المحدد، ما هي غرامة التأخير الشهرية المستحقة لي كمشترٍ؟',
          en: 'If handover is delayed past the target date, what monthly penalty do you pay me?',
        },
        greenFlag: {
          ar: 'يوجد بند واضح بغرامة تأخير شهرية مكافئة للقيمة الإيجارية أو حق الفسخ واسترداد كامل المبلغ.',
          en: 'Clear monthly delay penalty matching market rent or penalty-free cancellation right.',
        },
        redFlag: {
          ar: 'يرفض أي غرامة على البائع مع إبقاء غرامات صارمة عليك.',
          en: 'Refuses seller penalties while enforcing strict penalties on you.',
        },
      },
      {
        question: {
          ar: 'هل يمكنني رؤية آخر مشروع سُلّم بالفعل والتحدث مع سكانه الحاليين؟',
          en: 'Can I inspect your most recently delivered project and speak with current residents?',
        },
        greenFlag: {
          ar: 'يرحب ويعطيك عنوان مشاريع سابقة قائمة بالفعل.',
          en: 'Welcomes it and shares addresses of completed projects.',
        },
        redFlag: {
          ar: 'يتحجج بأنها "شركة جديدة بخبرة قديمة" أو يرفض ربطك بسابق الأعمال.',
          en: 'Deflects with vague claims and avoids showing delivered track record.',
        },
      },
    ],
    alternatives: [
      {
        title: { ar: 'عربون مسترد مشروط بالفحص القانوني', en: 'Refundable Deposit Subject to Legal Due Diligence' },
        detail: {
          ar: 'لا تدفع عربوناً غير مسترد أبداً؛ اكتب إيصالاً صريحاً: "يُرد المبلغ بالكامل خلال 5 أيام إذا لم يوافق محامي المشتري على الأوراق".',
          en: 'Never pay a non-refundable booking fee; stipulate in writing that it is 100% refundable if legal checks fail.',
        },
      },
      {
        title: { ar: 'بند التوازن في الغرامات (المعاملة بالمثل)', en: 'Reciprocal Delay Penalty Clause' },
        detail: {
          ar: 'اربط آخر دفعة (10%–15%) بالاستلام الفعلي وتوصيل المرافق، واشترط غرامة تأخير متبادلة.',
          en: 'Tie the final 10%–15% payment to physical handover with working utilities, plus mutual delay penalties.',
        },
      },
      {
        title: { ar: 'مقارنة الإيجار المؤقت لمدة سنة قبل الشراء', en: 'Test-Rent in the Same Neighborhood First' },
        detail: {
          ar: 'إذا كانت المنطقة جديدة عليك، استأجر فيها 6–12 شهراً قبل ربط مدخراتك في التزام يمتد لسنوات.',
          en: 'If the neighborhood is unfamiliar, rent for 6–12 months before locking capital into a multi-year purchase.',
        },
      },
    ],
  },

  vehicles: {
    baseRisk: 50,
    verdicts: {
      low: {
        ar: 'المؤشرات الأولية مطمئنة بفضل الفحص المستقل وتوفر السجلات. تأكد فقط من إتمام نقل الملكية الرسمي وسلامة المخالفات والرهون قبل تسليم كامل المبلغ.',
        en: 'Initial signals are encouraging thanks to independent checks and records. Confirm clean title transfer and zero liens before releasing final payment.',
      },
      medium: {
        ar: 'الصفقة تبدو مغرية سعرياً لكنها تفتقر لبعض الإثباتات الحاسمة. خطأ واحد في فحص الشاسيه أو الفتيس قد يكلّفك 20%–35% من قيمة المركبة خلال أول سنة.',
        en: 'The price looks attractive but key verifications are missing. One missed transmission or frame defect can cost 20%–35% of the vehicle’s value in year one.',
      },
      high: {
        ar: 'خطر مرتفع جداً لوجود عيوب مخفية أو تلاعب في العداد/الحوادث. لا تدفع أي مبلغ قبل فحص شامل في مركز تختاره أنت بنفسك ومطابقة أرقام الشاسيه والموتور.',
        en: 'High risk of concealed accident damage or odometer rollback. Do not pay anything until a shop YOU choose runs a full diagnostic and VIN/chassis check.',
      },
    },
    blackHoles: [
      {
        title: { ar: 'التلاعب في عداد الكيلومترات والحوادث المخفية', en: 'Odometer Rollback & Concealed Frame Damage' },
        detail: {
          ar: 'طلاء احترافي أو تعديل العداد إلكترونياً يخفي حوادث جسيمة تؤثر على الأمان وتفقد المركبة نصف قيمتها عند إعادة البيع.',
          en: 'Cosmetic resprays and rolled-back odometers hide structural accidents that cut resale value in half.',
        },
        impact: { ar: 'خسارة فورية 25%–40% من القيمة', en: '25%–40% instant value loss' },
      },
      {
        title: { ar: 'أعطال ناقل الحركة (الفتيس) أو المحرك بعد الشراء بأيام', en: 'Delayed Transmission or Engine Failure' },
        detail: {
          ar: 'بعض البائعين يستخدمون إضافات زيت مؤقتة لإخفاء أصوات المحرك أو تقطيع الفتيس أثناء تجربة القيادة القصيرة.',
          en: 'Temporary oil additives or cleared OBD codes can mask transmission slip during a short test drive.',
        },
        impact: { ar: 'فاتورة إصلاح ضخمة غير متوقعة', en: 'Severe unexpected repair bill' },
      },
      {
        title: { ar: 'رهون بنكية أو مخالفات أو قضايا على الرخصة', en: 'Undisclosed Liens, Fines, or Salvage Title' },
        detail: {
          ar: 'الشراء بتوكيل دون فحص سجل المرور قد يعرضك لحجز المركبة بسبب حظر بيع بنكي أو نزاع قضائي على المالك السابق.',
          en: 'Buying without a clean lien/title check can expose you to repossession or blocked registration.',
        },
        impact: { ar: 'مخاطر قانونية ومصادرة محتملة', en: 'Legal disputes or registration block' },
      },
      {
        title: { ar: 'فخ ندرة قطع الغيار وارتفاع التأمين السنوي', en: 'Scarce Spare Parts & Steep Insurance Costs' },
        detail: {
          ar: 'سيارة بسعر شراء مغرٍ قد تكون مصيدة بسبب أسعار قطع غيار فلكية أو صعوبة إعادة بيعها لاحقاً.',
          en: 'A discounted purchase price often hides expensive specialty parts and poor resale liquidity.',
        },
        impact: { ar: 'نزيف مالي شهري مستمر', en: 'Ongoing monthly cost drain' },
      },
      {
        title: { ar: 'عيوب الصيانة المؤجلة (إطارات، فرامل، بطارية، سيور)', en: 'Deferred Maintenance Bundle' },
        detail: {
          ar: 'قد تحتاج فور الشراء لتغيير طقم إطارات وفرامل وزيوت وسيور بتكلفة غير محسوبة في الميزانية.',
          en: 'Immediate replacement of tires, brakes, belts, and fluids can add 8%–15% on week one.',
        },
        impact: { ar: 'زيادة فورية 10% على تكلفة الشراء', en: 'Immediate +10% ownership cost' },
      },
    ],
    interrogation: [
      {
        question: {
          ar: 'هل توافق على فحص المركبة اليوم في مركز فحص مستقل أختاره أنا على حسابي؟',
          en: 'Are you comfortable letting me inspect the vehicle today at an independent shop of my choice?',
        },
        greenFlag: {
          ar: 'يوافق فوراً بلا تردد ويسلّمك رقم الشاسيه (VIN) مقدماً.',
          en: 'Agrees immediately and shares the VIN upfront.',
        },
        redFlag: {
          ar: 'يرفض بحجة "مافيش وقت" أو يصر على مركز معين يعرفه هو.',
          en: 'Refuses citing "no time" or insists on his own mechanic.',
        },
      },
      {
        question: {
          ar: 'لماذا تبيع المركبة الآن، وهل أنت المالك المسجل باسمك مباشرة في الرخصة؟',
          en: 'Why are you selling now, and is your own name directly on the registration title?',
        },
        greenFlag: {
          ar: 'سبب منطقي واسمه مطابق للرخصة والهوية الشخصية.',
          en: 'Clear reason and seller’s ID matches the legal title.',
        },
        redFlag: {
          ar: 'يتحدث عن "توكيل مفتوح من صديق" أو يغير قصته عند السؤال.',
          en: 'Relying on third-party power of attorney or inconsistent story.',
        },
      },
      {
        question: {
          ar: 'هل تم مسح أكواد الأعطال (OBD) مؤخراً أو تغيير بطارية قبل عرضها للبيع؟',
          en: 'Have diagnostic fault codes been cleared recently or the battery disconnected?',
        },
        greenFlag: {
          ar: 'يجيب بوضوح ويسمح بقراءة سجل جاهزية الكمبيوتر (Readiness Monitors).',
          en: 'Answers transparently and allows full OBD readiness scan.',
        },
        redFlag: {
          ar: 'يتوتر أو يرفض توصيل جهاز فحص الكمبيوتر.',
          en: 'Gets defensive or refuses an OBD scan.',
        },
      },
      {
        question: {
          ar: 'ما هي آخر 3 صيانات كبيرة تمت، وأين فواتيرها؟',
          en: 'What were the last 3 major services performed, and do you have receipts?',
        },
        greenFlag: {
          ar: 'يعرض فواتير أو سجل التوكيل بالتواريخ والكيلومترات المتسلسلة.',
          en: 'Shows dated receipts with consistent mileage progression.',
        },
        redFlag: {
          ar: 'يقول "كل حاجة اتعملت عند ميكانيكي صاحبي بدون فواتير".',
          en: 'Says "my buddy serviced everything, no receipts."',
        },
      },
      {
        question: {
          ar: 'هل تقبل كتابة بند في عقد البيع يقر بخلو المركبة من الحوادث الجسيمة والرهون حتى تاريخ البيع؟',
          en: 'Will you sign a bill-of-sale clause warranting no undisclosed liens or salvage history?',
        },
        greenFlag: {
          ar: 'يوافق على كتابة إقرار رسمي صريح في العقد.',
          en: 'Willingly signs a clear written warranty of title.',
        },
        redFlag: {
          ar: 'يرفض تماماً ويقول "البيع كما هو بدون أي مسؤولية".',
          en: 'Flatly refuses even basic title/lien warranties.',
        },
      },
    ],
    alternatives: [
      {
        title: { ar: 'تخصيص 10% من الميزانية لصندوق صيانة السنة الأولى', en: 'Reserve 10% of Budget for Year-One Repairs' },
        detail: {
          ar: 'اشترِ فئة أقل قليلاً بسعر يترك لك 10% سيولة للصيانة الفورية بدل استنزاف كامل مدخراتك في يوم الشراء.',
          en: 'Buy slightly under max budget so 10% remains liquid for immediate maintenance and surprises.',
        },
      },
      {
        title: { ar: 'تجربة قيادة على محرك بارد وطريق سريع', en: 'Cold-Start & Highway Test Drive' },
        detail: {
          ar: 'اطلب تشغيل المحرك وهو بارد تماماً (ليس دافئاً قبل وصولك) واختبره على سرعة عالية لاكتشاف الاهتزازات والحرارة.',
          en: 'Insist on starting the engine completely cold and testing at highway speed for vibrations or overheating.',
        },
      },
      {
        title: { ar: 'الدفع الإلكتروني الموثق عند نقل الملكية فقط', en: 'Escrow or Bank Transfer Only at Title Transfer' },
        detail: {
          ar: 'تجنب الدفع النقدي الكامل قبل التأكد من شهادة البيانات ونقل الملكية الرسمي باسمك.',
          en: 'Complete bank transfer only alongside verified title transfer at the registry/DMV.',
        },
      },
    ],
  },

  medical: {
    baseRisk: 58,
    verdicts: {
      low: {
        ar: 'الخطوات التي اتبعتها (رأي طبي ثانٍ ووضوح التكلفة والمستشفى) تقلل المخاطر الإجرائية بشكل كبير. استمر في توثيق خطة ما بعد العملية والمتابعة.',
        en: 'Your diligence (second opinion, clear quote, accredited facility) lowers procedural risk substantially. Confirm your written post-op recovery plan before scheduling.',
      },
      medium: {
        ar: 'توجد فجوات مهمة في وضوح التكاليف أو بدائل العلاج غير الجراحية. لا تستعجل تحديد موعد العملية قبل الحصول على رأي استشاري ثانٍ مستقل وفاتورة تفصيلية.',
        en: 'Important gaps remain around total billing or non-surgical alternatives. Pause scheduling until you secure an independent second opinion and itemized quote.',
      },
      high: {
        ar: 'تنبيه حرج: الإقدام على إجراء طبي بدون رأي ثانٍ مستقل أو دون التأكد من تجهيزات الطوارئ يرفع المخاطرة بلا داعٍ. خُذ وقتك الكامل للتأكد من الطبيب والمستشفى والبدائل.',
        en: 'Critical caution: proceeding without an independent second opinion or verified emergency readiness creates avoidable risk. Slow down and verify credentials and alternatives.',
      },
    },
    blackHoles: [
      {
        title: { ar: 'فواتير المضاعفات والإقامة الإضافية غير المشمولة', en: 'Surprise Billing for Complications or Extra Days' },
        detail: {
          ar: 'العرض المبدئي غالباً يغطي العملية فقط، بينما ليلة إضافية بالعناية المركزة أو أدوية خاصة قد تضاعف الفاتورة.',
          en: 'Initial quotes often exclude extra ICU nights, specialist consults, or complication management.',
        },
        impact: { ar: 'تضاعف التكلفة المالية فجأة', en: '2x–3x unexpected medical bill' },
      },
      {
        title: { ar: 'فترة نقاهة أطول بكثير من الوعود التسويقية', en: 'Underestimated Recovery & Downtime' },
        detail: {
          ar: 'العودة للعمل والحياة الطبيعية قد تستغرق أسابيع أو شهوراً مع جلسات علاج طبيعي غير محسوبة.',
          en: 'True return to work and mobility may take weeks longer plus unbudgeted physical therapy.',
        },
        impact: { ar: 'تعطل عن العمل وضغط نفسي ومادي', en: 'Lost income & prolonged downtime' },
      },
      {
        title: { ar: 'تضارب المصالح في التوصية بالجراحة فوراً', en: 'Over-Treatment / Financial Incentive Bias' },
        detail: {
          ar: 'بعض المراكز التجارية تفضّل الحل الجراحي السريع رغم وجود بدائل تحفظية أو دوائية فعّالة وأقل خطورة.',
          en: 'Commercial clinics may push elective surgery when conservative therapy could work safely.',
        },
        impact: { ar: 'إجراء غير ضروري لا يمكن التراجع عنه', en: 'Irreversible unnecessary procedure' },
      },
      {
        title: { ar: 'ضعف تجهيزات الطوارئ في العيادات الصغيرة', en: 'Inadequate Emergency Infrastructure' },
        detail: {
          ar: 'إجراء عملية تحت تخدير كلي في مركز يفتقر لوحدة عناية مركزة أو بنك دم يعرّض المريض لمخاطر النقل الطارئ.',
          en: 'Undergoing general anesthesia in a clinic without ICU/blood bank adds dangerous transfer delays.',
        },
        impact: { ar: 'خطر صحي جسيم في حالات الطوارئ', en: 'Severe emergency safety risk' },
      },
      {
        title: { ar: 'غياب متابعة الطبيب نفسه بعد العملية', en: 'Disappearing Post-Op Follow-Up' },
        detail: {
          ar: 'في بعض المراكز يجري الطبيب الشهير العملية ثم يترك المتابعة لمساعدين غير مطلعين على تفاصيل حالتك.',
          en: 'Senior surgeons sometimes hand off all post-op care to junior staff unfamiliar with your case.',
        },
        impact: { ar: 'تأخر اكتشاف المضاعفات المبكرة', en: 'Delayed detection of complications' },
      },
    ],
    interrogation: [
      {
        question: {
          ar: 'ما هي البدائل غير الجراحية لحالتي، وماذا سيحدث لو أجّلت هذا الإجراء 3 أشهر؟',
          en: 'What non-surgical alternatives exist, and what happens if I wait 3 months?',
        },
        greenFlag: {
          ar: 'يشرح البدائل بموضوعية ويوضح هل التأجيل آمن أم لا بالأدلة الطبية.',
          en: 'Objectively explains conservative options and whether waiting is clinically safe.',
        },
        redFlag: {
          ar: 'يخوّفك أو يضغط لحجز غرفة العمليات "هذا الأسبوع قبل انتهاء العرض".',
          en: 'Uses fear tactics or promotional urgency to book immediately.',
        },
      },
      {
        question: {
          ar: 'كم عملية مماثلة تماماً أجريتها شخصياً خلال آخر 12 شهراً، وما نسبة المضاعفات؟',
          en: 'How many of this exact procedure have you personally performed in the last 12 months, and what is your complication rate?',
        },
        greenFlag: {
          ar: 'يجيب بأرقام واقعية واضحة ويشرح كيف يتعامل مع المضاعفات إن حدثت.',
          en: 'Gives transparent volume figures and explains complication protocols calmly.',
        },
        redFlag: {
          ar: 'يدّعي أن "نسبة النجاح 100% ولا توجد أي مضاعفات أبداً".',
          en: 'Claims "100% success rate with zero possible complications."',
        },
      },
      {
        question: {
          ar: 'هل ستجري أنت العملية بنفسك من البداية للنهاية ومن هو طبيب التخدير؟',
          en: 'Will you personally perform the entire procedure, and who is the anesthesiologist?',
        },
        greenFlag: {
          ar: 'يؤكد دوره الكامل ويسمح لك بمقابلة طبيب التخدير قبل الإجراء.',
          en: 'Confirms direct role and arranges a pre-op anesthesia consult.',
        },
        redFlag: {
          ar: 'يجيب بإجابات غامضة مثل "فريقي كله ممتاز".',
          en: 'Gives vague answers like "my whole team handles it."',
        },
      },
      {
        question: {
          ar: 'هل يمكنني الحصول على عرض سعر مكتوب يشمل المستشفى، التخدير، المستلزمات، وزيارات المتابعة؟',
          en: 'Can I receive a written itemized quote covering facility, anesthesia, implants, and follow-ups?',
        },
        greenFlag: {
          ar: 'يقدم عرضاً مكتوباً واضحاً ويحدد ما هو مشمول وما هو خارج الباقة.',
          en: 'Provides a written itemized breakdown clearly noting exclusions.',
        },
        redFlag: {
          ar: 'يرفض الكتابة أو يقول "حسب ما نحتاجه داخل الغرفة".',
          en: 'Refuses written estimates or leaves major items open-ended.',
        },
      },
      {
        question: {
          ar: 'ما خطة الطوارئ لو حدثت مضاعفات ليلاً بعد خروجي للمنزل، ومن أتصل به؟',
          en: 'What is the 24/7 emergency protocol if complications happen after discharge, and who do I call?',
        },
        greenFlag: {
          ar: 'يعطيك رقم طوارئ مباشر، علامات إنذار واضحة، وخطة دخول مستشفى معتمد.',
          en: 'Provides direct emergency contact, clear red-flag symptoms, and hospital admission plan.',
        },
        redFlag: {
          ar: 'يقول "توجه لأي طوارئ قريبة منك".',
          en: 'Says "just go to whatever ER is nearest to you."',
        },
      },
    ],
    alternatives: [
      {
        title: { ar: 'رأي طبي ثانٍ من استشاري في مؤسسة مختلفة تماماً', en: 'Independent Second Opinion at a Different Institution' },
        detail: {
          ar: 'اعرض فحوصاتك على استشاري آخر غير مرتبط بنفس المستشفى أو الشبكة دون إخباره مسبقاً بتوصية الأول.',
          en: 'Present your scans to an unaffiliated specialist without anchoring them to the first doctor’s plan.',
        },
      },
      {
        title: { ar: 'استشارة مسبقة مع شركة التأمين الطبي كتابياً', en: 'Written Pre-Authorization from Insurance' },
        detail: {
          ar: 'احصل على موافقة كتابية مسبقة بأكواد الإجراء الطبي لتجنب رفض التغطية بعد الخروج من المستشفى.',
          en: 'Obtain written pre-authorization with exact procedure codes before admission.',
        },
      },
      {
        title: { ar: 'اختبار البديل التحفظي لمدة محددة أولاً', en: 'Trial Conservative Therapy First (If Safe)' },
        detail: {
          ar: 'في الإجراءات غير الطارئة، اسأل عن تجربة العلاج الطبيعي أو الدوائي لمدة 6–8 أسابيع قبل القرار الجراحي.',
          en: 'For elective issues, ask whether 6–8 weeks of conservative care can be safely tried first.',
        },
      },
    ],
  },

  education: {
    baseRisk: 48,
    verdicts: {
      low: {
        ar: 'اختيارك مدروس ومبني على اعتماد رسمي ورأي خريجين فعليين. تأكد فقط من شروط المنح والزيادات السنوية في المصروفات قبل السداد.',
        en: 'Your choice is well-grounded in verified accreditation and alumni feedback. Double-check scholarship renewal rules and annual tuition caps before paying.',
      },
      medium: {
        ar: 'التعليم استثمار طويل الأمد، وغياب التحقق من واقع التوظيف أو التكاليف الإجمالية قد يحوّل الحلم إلى عبء مالي. تواصل مع 3 خريجين مستقلين قبل دفع أي رسوم تسجيل.',
        en: 'Education is a multi-year investment; unverified job outcomes or rising tuition can turn it into debt stress. Speak with 3 independent alumni before paying enrollment fees.',
      },
      high: {
        ar: 'خطر مرتفع لاختيار برنامج غير معتمد بقوة أو مموّل بديون تفوق العائد المتوقع. أوقف دفع رسوم الحجز غير المستردة حتى تتحقق من الاعتماد الرسمي ومعدلات التوظيف الحقيقية.',
        en: 'High risk of enrolling in a weakly accredited or debt-heavy program with poor ROI. Hold off on non-refundable deposits until accreditation and real placement data are verified.',
      },
    },
    blackHoles: [
      {
        title: { ar: 'شهادة غير معادلة أو غير معترف بها في سوق العمل', en: 'Unrecognized Accreditation or Licensing Gap' },
        detail: {
          ar: 'بعض البرامج الدولية أو الخاصة تحمل أسماء براقة لكنها غير معتمدة لدى النقابات أو الوزارات المحلية.',
          en: 'Flashy international titles sometimes fail local ministry recognition or professional licensing boards.',
        },
        impact: { ar: 'ضياع سنوات ومصروفات بلا عائد وظيفي', en: 'Years & tuition lost with weak credentials' },
      },
      {
        title: { ar: 'زيادات سنوية غير متوقعة في المصروفات ورسوم خفية', en: 'Uncapped Annual Tuition Hikes & Hidden Fees' },
        detail: {
          ar: 'رسوم المعامل، الكتب، الامتحانات، الباص، أو زيادة سنوية 10%–20% قد تضغط الميزانية في السنة الثانية والثالثة.',
          en: 'Lab fees, exam fees, books, and 10%–20% annual hikes can make Year 2–3 unaffordable.',
        },
        impact: { ar: 'تعثر مالي في منتصف الدراسة', en: 'Mid-program financial strain' },
      },
      {
        title: { ar: 'أرقام توظيف مبالغ فيها من مكاتب القبول', en: 'Inflated Placement Stats from Admissions' },
        detail: {
          ar: 'نسبة "95% توظيف" قد تشمل وظائف مؤقتة غير مرتبطة بالتخصص أو تدريبات غير مدفوعة.',
          en: '"95% placement" stats often include unrelated temporary roles or unpaid internships.',
        },
        impact: { ar: 'صدمة سوق العمل بعد التخرج', en: 'Post-graduation employment shock' },
      },
      {
        title: { ar: 'سياسات استرداد مجحفة عند الانسحاب أو التحويل', en: 'Harsh Refund & Credit-Transfer Traps' },
        detail: {
          ar: 'إذا اكتشفت أن الجودة ضعيفة بعد أول فصل، قد تخسر كامل الرسوم السنوية ولا تقبل الجامعات الأخرى معادلة الساعات.',
          en: 'If quality disappoints after term one, tuition may be non-refundable and credits non-transferable.',
        },
        impact: { ar: 'خسارة مالية وأكاديمية مزدوجة', en: 'Lost tuition and non-transferable credits' },
      },
      {
        title: { ar: 'ضعف جودة التدريس الفعلي مقارنة بالدعاية', en: 'Marketing Brochure vs. Actual Faculty Quality' },
        detail: {
          ar: 'الإعلانات تعرض أساتذة بارزين قد لا يدرّسون فعلياً إلا محاضرة واحدة، بينما يعتمد الفصل على محاضرين مبتدئين.',
          en: 'Star faculty featured in ads may barely teach, leaving core courses to overloaded adjuncts.',
        },
        impact: { ar: 'تأهيل مهني أضعف من المتوقع', en: 'Weaker skill outcomes than advertised' },
      },
    ],
    interrogation: [
      {
        question: {
          ar: 'ما رقم قرار الاعتماد الرسمي للبرنامج وأين يمكنني التحقق منه على موقع الوزارة/الهيئة؟',
          en: 'What is the exact accreditation registry number, and where can I verify it on the regulator’s official site?',
        },
        greenFlag: {
          ar: 'يعطيك رابط الجهة الرسمية ورقم الاعتماد فوراً.',
          en: 'Shares the official government registry link and ID immediately.',
        },
        redFlag: {
          ar: 'يقول "الاعتماد تحت الإجراء" أو "شهادتنا دولية لا تحتاج اعتماداً محلياً".',
          en: 'Says "accreditation is pending" or "international degrees don’t need local recognition."',
        },
      },
      {
        question: {
          ar: 'هل يمكنكم ربطي بـ 3 خريجين من آخر دفعتين لمعرفة تجربتهم ورواتبهم المبدئية؟',
          en: 'Can you connect me with 3 graduates from the last two cohorts to discuss real job outcomes?',
        },
        greenFlag: {
          ar: 'يرحب ويوفر بيانات خريجين حقيقيين أو ينشر تقريراً شفافاً للتوظيف.',
          en: 'Happily connects alumni or publishes audited career outcome reports.',
        },
        redFlag: {
          ar: 'يتعلل بالخصوصية ويرفض تقديم أي أرقام موثقة للتوظيف.',
          en: 'Cites privacy to avoid sharing any verified placement metrics.',
        },
      },
      {
        question: {
          ar: 'ما هي التكلفة الإجمالية حتى التخرج شاملة الزيادة السنوية المتوقعة ورسوم التخرج والكتب؟',
          en: 'What is the total all-in cost to graduate including annual increases, labs, and graduation fees?',
        },
        greenFlag: {
          ar: 'يوضح سقف الزيادة السنوية وكل الرسوم الإضافية في وثيقة مكتوبة.',
          en: 'Discloses annual increase caps and all ancillary fees in writing.',
        },
        redFlag: {
          ar: 'يركز فقط على "قسط الترم الأول" ويتجاهل باقي الرسوم.',
          en: 'Only quotes term-one tuition and dodges multi-year totals.',
        },
      },
      {
        question: {
          ar: 'ما شروط الحفاظ على المنحة/الخصم، وهل يُسحب إذا انخفض المعدل التراكمي؟',
          en: 'What exact GPA or conditions are required to keep the scholarship in Years 2–4?',
        },
        greenFlag: {
          ar: 'شروط واقعية ومكتوبة بوضوح في خطاب القبول.',
          en: 'Clear, realistic renewal terms written in the offer letter.',
        },
        redFlag: {
          ar: 'خصم للسنة الأولى فقط دون تنبيه واضح، أو شروط تعجيزية.',
          en: 'Year-one teaser discount or unrealistic GPA traps.',
        },
      },
      {
        question: {
          ar: 'ما سياسة استرداد المصروفات لو انسحبت خلال أول أسبوعين من الدراسة؟',
          en: 'What is the written tuition refund policy if I withdraw during the first two weeks?',
        },
        greenFlag: {
          ar: 'جدول استرداد واضح وعادل منشور رسمياً.',
          en: 'Published, fair pro-rata refund schedule.',
        },
        redFlag: {
          ar: 'لا يوجد استرداد لأي مبلغ بعد الدفع.',
          en: 'Strict zero-refund policy from day one.',
        },
      },
    ],
    alternatives: [
      {
        title: { ar: 'قاعدة الـ 3 خريجين على LinkedIn', en: 'The 3-Alumni LinkedIn Reality Check' },
        detail: {
          ar: 'ابحث بنفسك عن خريجي المؤسسة على LinkedIn واسألهم: "لو عاد بك الزمن هل كنت ستختار نفس المكان؟"',
          en: 'Message 3 independent alumni on LinkedIn and ask: "Knowing what you know now, would you enroll again?"',
        },
      },
      {
        title: { ar: 'تجربة مسار قصير أو دبلومة معتمدة قبل الالتزام بسنوات', en: 'Pilot with a Short Course or Modular Track' },
        detail: {
          ar: 'اختبر شغفك وسوق العمل بدورة متخصصة لمدة 3 أشهر قبل استثمار مبلغ ضخم في درجة طويلة.',
          en: 'Validate career fit with a 3-month certificate before committing to a multi-year degree.',
        },
      },
      {
        title: { ar: 'مقارنة العائد إلى الدين (ROI Cap)', en: 'Apply a Debt-to-First-Year-Salary Cap' },
        detail: {
          ar: 'تجنب أن تتجاوز ديونك التعليمية إجمالي دخلك المتوقع في أول سنة بعد التخرج.',
          en: 'Keep total education debt below your realistic expected first-year post-graduation salary.',
        },
      },
    ],
  },

  career: {
    baseRisk: 49,
    verdicts: {
      low: {
        ar: 'العرض الوظيفي متماسك وموثق بوضوح مع شبكة أمان مالية جيدة. راجع فقط بنود عدم المنافسة وفترة الإشعار قبل تقديم استقالتك الحالية.',
        en: 'The job offer is well-documented and backed by a healthy financial runway. Double-check non-compete and notice-period clauses before resigning.',
      },
      medium: {
        ar: 'العرض يحتوي على وعود غير موثقة أو غموض حول بيئة العمل قد يسبب إحباطاً بعد 90 يوماً. اطلب توثيق الراتب ومؤشرات الأداء (KPIs) كتابياً قبل ترك عملك الحالي.',
        en: 'This offer carries undocumented promises or unclear team dynamics that could sour within 90 days. Get compensation and KPIs in writing before leaving your current role.',
      },
      high: {
        ar: 'تحذير مهم: الانتقال على وعود شفهية مع ضعف الأمان المالي أو مؤشرات بيئة عمل سامة يعرض استقرارك المهني للخطر. لا تقدم استقالتك قبل استلام عقد نهائي موقّع وواضح.',
        en: 'Major caution: jumping on verbal promises with thin savings or culture red flags puts your stability at risk. Never resign until a clear, signed contract is in hand.',
      },
    },
    blackHoles: [
      {
        title: { ar: 'فخ "الراتب المتغير والوعود بعد فترة التجربة"', en: 'Verbal Post-Probation Raise & Phantom Bonus Trap' },
        detail: {
          ar: 'الوعود الشفهية برفع الراتب بعد 3 أشهر أو عمولات "حسب الأداء" غالباً لا تُنفّذ عند تغيّر المدير أو الميزانية.',
          en: 'Verbal raises after 90 days or discretionary bonuses frequently vanish when budgets tighten.',
        },
        impact: { ar: 'دخل فعلي أقل 20%–35% من المتوقع', en: '20%–35% lower real take-home pay' },
      },
      {
        title: { ar: 'الإنهاء المفاجئ في فترة التجربة بعد ترك وظيفة مستقرة', en: 'Probation Termination After Resigning' },
        detail: {
          ar: 'ترك وظيفة مستقرة ثم اكتشاف أن الدور الوظيفي غير محدد أو أن الشركة تمر بأزمة سيولة قد يتركك بلا دخل فجأة.',
          en: 'Leaving a stable role for a cash-strapped team can end in abrupt probation termination.',
        },
        impact: { ar: 'انقطاع الدخل وفجوة في السيرة الذاتية', en: 'Sudden income loss & career disruption' },
      },
      {
        title: { ar: 'بنود عدم المنافسة والشرط الجزائي الخانقة', en: 'Restrictive Non-Compete & Training Clawbacks' },
        detail: {
          ar: 'بعض العقود تمنعك من العمل في نفس القطاع لمدة سنتين أو تلزمك برد مبالغ تدريب ضخمة لو استقلت.',
          en: 'Overbroad non-competes or training repayment clauses can trap you in a bad workplace.',
        },
        impact: { ar: 'تقييد حريتك المهنية مستقبلاً', en: 'Restricted future career mobility' },
      },
      {
        title: { ar: 'التكاليف الخفية للانتقال (الضرائب، المواصلات، التأمين)', en: 'Hidden Net-Pay Erosion (Tax, Commute, Benefits)' },
        detail: {
          ar: 'زيادة 20% في الراتب الإجمالي قد تختفي بالكامل بسبب شريحة ضريبية أعلى أو غياب التأمين العائلي أو ساعات مواصلات يومية.',
          en: 'A 20% gross raise can evaporate due to higher taxes, weaker health coverage, or long commutes.',
        },
        impact: { ar: 'انخفاض صافي الدخل وجودة الحياة', en: 'Flat net income & burnout' },
      },
      {
        title: { ar: 'بيئة عمل سامة أو دور "إطفاء حرائق" مستمر', en: 'Toxic Culture or Revolving-Door Role' },
        detail: {
          ar: 'منصب غادره 3 أشخاص خلال سنتين يعني غالباً مشكلة هيكلية في الإدارة أو توقعات مستحيلة.',
          en: 'A role vacated by 3 people in 2 years usually signals broken management or impossible targets.',
        },
        impact: { ar: 'احتراق وظيفي خلال 6 أشهر', en: 'Burnout within 6 months' },
      },
    ],
    interrogation: [
      {
        question: {
          ar: 'لماذا هذا المنصب شاغر الآن، وما الذي نجح فيه أو تعثر فيه الشخص السابق؟',
          en: 'Why is this role open right now, and what did the previous person succeed or struggle with?',
        },
        greenFlag: {
          ar: 'إجابة صريحة (توسع الفريق، ترقية السابق، أو تحديات واقعية واضحة).',
          en: 'Candid answer (growth, internal promotion, or realistic challenges).',
        },
        redFlag: {
          ar: 'انتقاد حاد للموظف السابق أو تهرب من الإجابة.',
          en: 'Blaming the former employee harshly or dodging the question.',
        },
      },
      {
        question: {
          ar: 'ما هي الأهداف المحددة التي لو حققتها في أول 90 يوماً سأعتبر ناجحاً تماماً؟',
          en: 'What specific measurable outcomes in my first 90 days would define complete success?',
        },
        greenFlag: {
          ar: 'يذكر 3 أهداف واضحة وقابلة للقياس ومرتبطة بموارد متاحة.',
          en: 'Gives 3 clear, measurable milestones backed by real resources.',
        },
        redFlag: {
          ar: 'إجابة ضبابية مثل "عايزين حد يشيل الشغل كله ويفاجئنا".',
          en: 'Vague answer like "just jump in and fix everything."',
        },
      },
      {
        question: {
          ar: 'هل يمكن كتابة تفاصيل العمولة، التأمين، والزيادة الموعودة بعد التجربة داخل خطاب العرض؟',
          en: 'Can we document the bonus formula, benefits, and post-probation review terms in the offer letter?',
        },
        greenFlag: {
          ar: 'يوافق على توثيق المعادلة والشروط بوضوح.',
          en: 'Agrees to write down exact formulas and review dates.',
        },
        redFlag: {
          ar: 'يقول: "لا نكتب هذه الأمور لكن كلمتنا ثقة".',
          en: 'Says "we don’t put that in writing, just trust us."',
        },
      },
      {
        question: {
          ar: 'ما وضع التدفقات النقدية للشركة ومعدل استمرار الموظفين خلال آخر سنة؟',
          en: 'How is the company’s financial runway and team retention over the past 12 months?',
        },
        greenFlag: {
          ar: 'شفافية مريحة حول الربحية أو التمويل واستقرار الفريق.',
          en: 'Comfortable transparency on runway, profitability, and retention.',
        },
        redFlag: {
          ar: 'انزعاج من السؤال أو عبارات إنشائية دون أي أرقام.',
          en: 'Defensive tone or hype without substance.',
        },
      },
      {
        question: {
          ar: 'هل يمكنني إجراء مكالمة سريعة (15 دقيقة) مع أحد أعضاء الفريق الذي سأعمل معه يومياً؟',
          en: 'Could I have a quick 15-minute chat with a peer on the team I’d work with daily?',
        },
        greenFlag: {
          ar: 'يرتب المكالمة بترحاب كامل.',
          en: 'Gladly arranges a peer coffee chat.',
        },
        redFlag: {
          ar: 'يرفض تماماً بحجة السرية أو ضيق الوقت.',
          en: 'Refuses citing secrecy or urgency.',
        },
      },
    ],
    alternatives: [
      {
        title: { ar: 'حساب "صافي الراتب الحقيقي" لا الرقم الإجمالي', en: 'Calculate True Net-Pay & Hourly Value' },
        detail: {
          ar: 'قارن صافي الدخل بعد الضرائب والمواصلات والتأمين مقسوماً على ساعات العمل الفعلية قبل الموافقة.',
          en: 'Compare net pay after tax, commute, and benefits divided by actual expected working hours.',
        },
      },
      {
        title: { ar: 'تعديل بند عدم المنافسة وموعد الاستقالة', en: 'Sign Final Contract Before Resigning' },
        detail: {
          ar: 'لا تقدّم استقالتك أبداً بناءً على عرض شفهي أو إيميل مبدئي؛ انتظر العقد النهائي الموقّع من الطرفين.',
          en: 'Never give notice based on a verbal offer; wait for a countersigned final contract.',
        },
      },
      {
        title: { ar: 'مفاوضة راتب أساسي أعلى بدل وعود متغيرة', en: 'Trade Vague Bonuses for Guaranteed Base Pay' },
        detail: {
          ar: 'حوّل جزءاً من المكافآت غير المضمونة إلى زيادة ثابتة في الراتب الأساسي أو مكافأة توقيع فورية.',
          en: 'Convert uncertain bonuses into guaranteed base salary or a sign-on bonus.',
        },
      },
    ],
  },

  business: {
    baseRisk: 62,
    verdicts: {
      low: {
        ar: 'المشروع مبني على طلب حقيقي وعقد شراكة محكم ورأس مال مدروس. حافظ على الرقابة المالية الدورية وربط الصرف بمؤشرات أداء واضحة.',
        en: 'The venture is backed by real demand, a legal shareholder agreement, and risk-tolerant capital. Keep tight monthly financial controls and milestone-based funding.',
      },
      medium: {
        ar: 'المشروع يحمل فرصاً حقيقية لكنه يعاني من ثغرات تعاقدية أو افتراضات سوقية غير مختبرة. اختبر الفكرة بميزانية مصغرة وأبرم عقد شراكة واضحاً قبل ضخ كامل رأس المال.',
        en: 'The opportunity has merit but suffers from legal gaps or untested assumptions. Run a lean pilot and sign a binding shareholder agreement before deploying full capital.',
      },
      high: {
        ar: 'تحذير أحمر: ضخ أموال أساسية في مشروع غير مختبر أو شراكة قائمة على الثقة الشفهية هو أسرع طريق لخسارة المال والعلاقات. أوقف التحويل المالي وأعد هيكلة الاتفاق على مراحل.',
        en: 'Red alert: putting core savings into an unvalidated venture or handshake partnership is the fastest way to lose both money and relationships. Halt transfers and restructure into milestones.',
      },
    },
    blackHoles: [
      {
        title: { ar: 'نزاع الشركاء وغياب بند التخارج (الطلاق التجاري)', en: 'Partner Deadlock with No Exit Clause' },
        detail: {
          ar: 'عند أول خلاف أو ضغط مالي، غياب عقد يحدد كيف يشتري شريك حصة الآخر يشل المشروع تماماً.',
          en: 'At the first disagreement, lacking a buy-sell or shotgun clause freezes the entire business.',
        },
        impact: { ar: 'انهيار المشروع وخسارة الصداقة والمال', en: 'Deadlocked venture & lost capital' },
      },
      {
        title: { ar: 'نفاد السيولة التشغيلية في أول 6 أشهر (وادي الموت)', en: 'Working Capital Crunch in Months 1–6' },
        detail: {
          ar: 'معظم رواد الأعمال ينفقون 80% من رأس المال على التجهيز والديكور وينسون أن الإيجار والرواتب تستمر حتى قبل تحقيق الأرباح.',
          en: 'Founders often spend 80% on setup/decor and run out of cash before breakeven arrives.',
        },
        impact: { ar: 'إغلاق مبكر رغم نجاح الفكرة', en: 'Premature shutdown before breakeven' },
      },
      {
        title: { ar: 'ضعف الرقابة المالية وخلط أموال الشريك بالمشروع', en: 'Opaque Accounting & Commingled Funds' },
        detail: {
          ar: 'غياب حساب بنكي مستقل وتقارير شهرية مدققة يؤدي إلى تسرب الأرباح وتراكم الديون الخفية.',
          en: 'Without a dedicated bank account and audited monthly P&L, cash leaks and hidden debts pile up.',
        },
        impact: { ar: 'خسائر غير مفسّرة وفقدان الثقة', en: 'Unexplained losses & broken trust' },
      },
      {
        title: { ar: 'تكاليف التراخيص والضرائب والتأمينات غير المحسوبة', en: 'Underestimated Licensing, Tax & Compliance Costs' },
        detail: {
          ar: 'التراخيص التجارية، ضريبة القيمة المضافة، التأمينات، ورسوم التشغيل قد تلتهم كامل هامش الربح المتوقع.',
          en: 'Permits, VAT, payroll taxes, and compliance fines can erase projected thin margins.',
        },
        impact: { ar: 'مبيعات جيدة لكن أرباح صفرية', en: 'Revenue without actual profit' },
      },
      {
        title: { ar: 'تقدير مبالغ فيه للمبيعات وتجاهل تكلفة جذب العميل', en: 'Over-Optimistic Revenue & High Acquisition Cost' },
        detail: {
          ar: 'دراسات الجدوى الورقية تفترض إقبالاً فورياً بينما تكلفة الإعلانات والتسويق في الواقع قد تتجاوز ربح الطلب الواحد.',
          en: 'Spreadsheet forecasts assume instant demand while real ad/CAC costs can exceed order margins.',
        },
        impact: { ar: 'نزيف شهري مستمر في التسويق', en: 'Unsustainable customer acquisition burn' },
      },
    ],
    interrogation: [
      {
        question: {
          ar: 'كم ساهم كل شريك نقدياً من ماله الخاص، وما الذي سيحدث لو احتجنا ضخ سيولة إضافية بعد 4 أشهر؟',
          en: 'How much personal cash is each partner putting in, and what happens if we need more cash in 4 months?',
        },
        greenFlag: {
          ar: 'تحديد واضح لنسب المساهمة وآلية تخفيف الحصص (Dilution) أو القرض المسجل.',
          en: 'Clear skin-in-the-game and written rules for follow-on funding or dilution.',
        },
        redFlag: {
          ar: 'شريك يضع "الفكرة فقط" ويرفض أي التزام مالي أو مساءلة.',
          en: 'Partner contributes "only the idea" and resists accountability.',
        },
      },
      {
        question: {
          ar: 'إذا قرر أحدنا الانسحاب بعد سنة، كيف نقيّم الحصة وبأي طريقة يتم السداد؟',
          en: 'If one of us wants out after a year, how is the stake valued and paid out?',
        },
        greenFlag: {
          ar: 'يوافق على معادلة تقييم واضحة (مثل مضاعف صافي الربح أو مثمّن محايد) وفترة سداد مقسطة.',
          en: 'Agrees to an objective valuation formula and structured buyout terms.',
        },
        redFlag: {
          ar: 'يقول "إحنا إخوات ما تتكلمش في الخلافات من دلوقتي".',
          en: 'Says "we’re friends, don’t bring negative energy about exits."',
        },
      },
      {
        question: {
          ar: 'من له حق التوقيع البنكي، وهل سنعتمد نظام التوقيع المشترك للمبالغ فوق حد معين؟',
          en: 'Who controls the bank account, and will we require dual signatures above a set threshold?',
        },
        greenFlag: {
          ar: 'يرحب بالتوقيع المشترك والشفافية البنكية والتقارير الشهرية.',
          en: 'Welcomes dual approval, shared bank visibility, and monthly P&L.',
        },
        redFlag: {
          ar: 'يصر على الانفراد بالحسابات بحجة "سرعة التشغيل".',
          en: 'Insists on sole financial control citing "operational speed."',
        },
      },
      {
        question: {
          ar: 'ما هو أسوأ سيناريو للمبيعات (نصف المتوقع)، وكم شهراً يصمد المشروع فيه؟',
          en: 'At 50% of projected sales, how many months can the business survive before running dry?',
        },
        greenFlag: {
          ar: 'يعرف نقطة التعادل بدقة ولديه خطة خفض مصاريف واضحة.',
          en: 'Knows exact breakeven numbers and has a cost-cutting contingency.',
        },
        redFlag: {
          ar: 'لا يعرف نقطة التعادل ويعتمد على "السوق هيمشي لوحده".',
          en: 'Doesn’t know breakeven and relies on blind optimism.',
        },
      },
      {
        question: {
          ar: 'هل يمكننا اختبار الفكرة بـ 15% فقط من رأس المال كمرحلة تجريبية (Pilot) لمدة 60 يوماً؟',
          en: 'Can we test this with just 15% of the capital as a 60-day pilot first?',
        },
        greenFlag: {
          ar: 'يتحمس لتقليل المخاطرة وإثبات الطلب بأرقام حقيقية أولاً.',
          en: 'Embraces de-risking with real customer validation first.',
        },
        redFlag: {
          ar: 'يرفض أي اختبار ويصر على ضخ كامل رأس المال دفعة واحدة فوراً.',
          en: 'Rejects piloting and pushes for 100% upfront deployment.',
        },
      },
    ],
    alternatives: [
      {
        title: { ar: 'التمويل المرحلي المرتبط بالأهداف (Tranches)', en: 'Milestone-Based Capital Release' },
        detail: {
          ar: 'لا تضخ 100% من رأس المال دفعة واحدة؛ قسّمه إلى 3 دفعات مشروطة بتحقيق مبيعات أو تراخيص فعلية.',
          en: 'Split investment into 3 tranches unlocked only when agreed revenue or operational milestones are hit.',
        },
      },
      {
        title: { ar: 'استحقاق الحصص التدريجي (Vesting)', en: '4-Year Vesting with 1-Year Cliff' },
        detail: {
          ar: 'لشريك الإدارة بالمجهود، اربط امتلاك حصته بالاستمرار الفعلي في العمل لمدة 3–4 سنوات حتى لا يتركك بعد أشهر.',
          en: 'For sweat-equity partners, tie ownership to 3–4 year vesting so they cannot walk away early with equity.',
        },
      },
      {
        title: { ar: 'صندوق احتياطي تشغيلي لا يُمس (6 أشهر)', en: 'Ring-Fenced 6-Month Operating Reserve' },
        detail: {
          ar: 'احجز مصاريف تشغيل 6 أشهر كاملة في حساب منفصل قبل إنفاق مليم على الديكور أو الكماليات.',
          en: 'Lock 6 months of fixed expenses in reserve before spending on decor or non-essentials.',
        },
      },
    ],
  },

  contracts: {
    baseRisk: 60,
    verdicts: {
      low: {
        ar: 'الالتزام المالي محدود السقف ومراجع قانونياً ضمن قدرتك الآمنة على السداد. احتفظ بنسخة موقّعة ومختومة من كل الصفحات وجدول السداد.',
        en: 'This obligation has capped liability, legal review, and fits safely within your cash flow. Retain signed copies of all pages and amortization schedules.',
      },
      medium: {
        ar: 'توجد بنود مالية أو جزائية قد تتضاعف بشكل مفاجئ عند أي تأخير بسيط. لا توقّع قبل حساب التكلفة الفعلية السنوية (APR) وتوضيح شروط الفسخ المبكر.',
        en: 'Penalty or interest clauses could compound sharply on any minor delay. Do not sign until you verify true effective APR and early-exit costs.',
      },
      high: {
        ar: 'إنذار خطير جداً: توقيع كفالة مطلقة أو شيكات/إيصالات على بياض أو قرض يفوق طاقتك يضع حريتك وأصولك في خطر مباشر. أوقف التوقيع فوراً واستشر محامياً مستقلاً.',
        en: 'Severe red alert: signing uncapped personal guarantees, blank security checks, or over-leveraged debt directly endangers your assets and legal standing. Stop immediately and consult counsel.',
      },
    },
    blackHoles: [
      {
        title: { ar: 'مصيدة الكفالة الشخصية والشيكات على بياض', en: 'Personal Guarantee & Blank Check Liability' },
        detail: {
          ar: 'التوقيع كضامن يعني أن الدائن قد يرجع على راتبك وممتلكاتك مباشرة قبل حتى ملاحقة المدين الأصلي، أما الشيكات على بياض فخطر جنائي مباشر.',
          en: 'Co-signing puts your own wages and assets on the hook immediately; blank security checks carry severe legal risk.',
        },
        impact: { ar: 'مساءلة قانونية ومصادرة أصول شخصية', en: 'Personal asset seizure & legal exposure' },
      },
      {
        title: { ar: 'الفائدة التراكمية والفرق بين المعلنة والفعلية (APR)', en: 'Flat Rate Illusion vs. True Effective APR' },
        detail: {
          ar: 'فائدة "ثابتة 14%" تعادل في الواقع فائدة متناقصة تتجاوز 25% سنوياً بالإضافة إلى المصاريف الإدارية والتأمين الإجباري.',
          en: 'A "14% flat rate" often equals 25%+ true APR once compounding, origination, and mandatory insurance are included.',
        },
        impact: { ar: 'دفع ضعف المبلغ المقترض تقريباً', en: 'Paying nearly 2x the borrowed principal' },
      },
      {
        title: { ar: 'غرامة السداد المعجل والتجديد التلقائي الصامت', en: 'Prepayment Penalties & Silent Auto-Renewal' },
        detail: {
          ar: 'بعض العقود تفرض غرامة 5%–10% لو أردت السداد مبكراً، أو تتجدد تلقائياً لسنة كاملة لو لم ترسل إخطار إلغاء قبل 60 يوماً.',
          en: 'Contracts often charge 5%–10% to pay off early or auto-lock you for another year without 60-day notice.',
        },
        impact: { ar: 'احتجاز مالي وتكاليف فسخ باهظة', en: 'Locked-in fees & costly exit' },
      },
      {
        title: { ar: 'بند "تعديل الشروط والأسعار منفرداً"', en: 'Unilateral Rate & Term Modification Clause' },
        detail: {
          ar: 'بند صغير في الصفحة الأخيرة يمنح البنك أو المزوّد حق رفع الفائدة أو الرسوم دون موافقتك.',
          en: 'Fine print granting the lender/vendor unilateral power to hike rates or fees without consent.',
        },
        impact: { ar: 'قفزات غير متوقعة في القسط الشهري', en: 'Unpredictable monthly payment spikes' },
      },
      {
        title: { ar: 'فخ الاختصاص القضائي البعيد أو التحكيم المكلف', en: 'Unfavorable Jurisdiction or Costly Arbitration' },
        detail: {
          ar: 'بند يحيل أي نزاع لمحكمة في مدينة/دولة أخرى أو تحكيم تجاري مكلف يجعلك عاجزاً عن المطالبة بحقك.',
          en: 'Dispute clauses forcing distant courts or expensive arbitration make defending your rights impractical.',
        },
        impact: { ar: 'صعوبة استرداد الحقوق قانونياً', en: 'Practical inability to enforce rights' },
      },
    ],
    interrogation: [
      {
        question: {
          ar: 'ما هو إجمالي المبلغ الذي سأدفعه من أول يوم لآخر يوم شاملاً الفوائد والمصاريف الإدارية والتأمين؟',
          en: 'What is the exact total dollar amount I will repay from Day 1 to final payoff, including all fees and insurance?',
        },
        greenFlag: {
          ar: 'يعطيك جدول سداد كاملاً ومجموعاً نهائياً واضحاً ومكتوباً.',
          en: 'Provides a full amortization table with the exact grand total.',
        },
        redFlag: {
          ar: 'يكتفي بذكر "القسط الشهري البسيط" ويتجنب المجموع الإجمالي.',
          en: 'Focuses only on "low monthly payments" and dodges total cost.',
        },
      },
      {
        question: {
          ar: 'ما هي الغرامة الدقيقة إذا أردت سداد المبلغ أو فسخ العقد مبكراً بعد 6 أشهر؟',
          en: 'What is the exact fee or penalty if I pay off or terminate early after 6 months?',
        },
        greenFlag: {
          ar: 'نسبة منخفضة محددة بوضوح في العقد أو صفر غرامة.',
          en: 'Low, capped percentage clearly written—or zero penalty.',
        },
        redFlag: {
          ar: 'يفرض دفع كامل فوائد السنوات المتبقية أو يرفض الفسخ.',
          en: 'Charges all remaining years of interest or bars early exit.',
        },
      },
      {
        question: {
          ar: 'هل يمكن حذف بند الكفالة المطلقة وتحديد سقف المسؤولية بالمبلغ الأساسي فقط؟',
          en: 'Can we cap personal liability strictly to the principal amount and remove open-ended guarantees?',
        },
        greenFlag: {
          ar: 'يقبل وضع سقف واضح ومحدد للمسؤولية والمدة.',
          en: 'Accepts a clear financial cap and expiry date.',
        },
        redFlag: {
          ar: 'يصر على توقيع مستندات بدون تاريخ أو بدون مبلغ محدد.',
          en: 'Insists on undated or uncapped security instruments.',
        },
      },
      {
        question: {
          ar: 'ماذا يحدث بالضبط لو تأخرت 10 أيام عن قسط واحد لظرف طارئ؟',
          en: 'What exactly happens if a single payment is 10 days late due to an emergency?',
        },
        greenFlag: {
          ar: 'فترة سماح واضحة وغرامة محدودة غير مركبة.',
          en: 'Clear grace period and modest, non-compounding late fee.',
        },
        redFlag: {
          ar: 'بند "حلول كامل الأقساط فوراً" أو غرامات يومية مضاعفة.',
          en: 'Immediate full-loan acceleration clause or punitive daily fees.',
        },
      },
      {
        question: {
          ar: 'هل أستلم نسخة أصلية موقّعة من كل صفحات العقد في نفس لحظة التوقيع؟',
          en: 'Will I receive a countersigned copy of every single page at the moment of signing?',
        },
        greenFlag: {
          ar: 'نعم، نسختان متطابقتان موقّعتان ومختومتان فوراً.',
          en: 'Yes, identical countersigned copies exchanged immediately.',
        },
        redFlag: {
          ar: 'يقول "وقّع الآن وسنرسل لك النسخة لاحقاً بعد اعتماد الإدارة".',
          en: 'Says "sign now and we’ll mail your copy later after approval."',
        },
      },
    ],
    alternatives: [
      {
        title: { ar: 'قاعدة عدم التوقيع على بياض أبداً', en: 'Zero-Blank-Instruments Rule' },
        detail: {
          ar: 'لا توقّع شيكاً أو إيصال أمانة على بياض تحت أي ظرف؛ استخدم خطاب ضمان بنكي أو عقداً مسجلاً بسقف محدد.',
          en: 'Never sign blank checks or undated notes; use capped bank guarantees or formal escrow.',
        },
      },
      {
        title: { ar: 'اختبار الضغط المالي (Stress Test)', en: 'Run a -30% Income Stress Test' },
        detail: {
          ar: 'لا تقبل التزاماً يتجاوز إجمالي أقساطك الشهرية بسببه 30% من صافي دخلك الثابت.',
          en: 'Keep total monthly debt obligations below 30% of your reliable net income.',
        },
      },
      {
        title: { ar: 'مراجعة محامٍ لمدة ساعة توفر سنوات من الندم', en: 'One-Hour Independent Legal Review' },
        detail: {
          ar: 'تكلفة مراجعة عقد لمدة ساعة واحدة لا تساوي 1% من تكلفة نزاع قضائي أو شرط جزائي خفي.',
          en: 'A one-hour legal review costs a fraction of a single hidden penalty or lawsuit.',
        },
      },
    ],
  },

  life_moves: {
    baseRisk: 52,
    verdicts: {
      low: {
        ar: 'خطتك للانتقال ناضجة ومدعومة بخطة بديلة وسيولة مريحة وتوافق أسري. ركّز الآن على تقليل الاحتكاك الإداري وتأمين الإقامة والتأمين الصحي من اليوم الأول.',
        en: 'Your move is well-prepared with a Plan B, solid runway, and family alignment. Focus on locking in legal residency and healthcare from Day 1.',
      },
      medium: {
        ar: 'القرار ملهم لكنه يحمل تكاليف معيشية أو عاطفية غير محسوبة بالكامل. اختبر الوجهة أو المرحلة الجديدة بخطوة تجريبية قبل حرق كل جسور العودة.',
        en: 'This move has strong upside but carries unpriced living and emotional costs. Run a reversible trial phase before burning bridges back home.',
      },
      high: {
        ar: 'تحذير مهم: بيع أصولك أو قطع التزاماتك قبل تأمين دخل موثق وسيولة كافية لـ 9–12 شهراً يعرّضك لضغط شديد. أجّل الخطوات غير القابلة للتراجع وحوّل القرار إلى مرحلتين.',
        en: 'Important warning: liquidating assets without confirmed income and 9–12 months of runway creates severe stress. Delay irreversible steps and split the move into two phases.',
      },
    },
    blackHoles: [
      {
        title: { ar: 'صدمة تكاليف التأسيس في أول 90 يوماً', en: 'First 90-Day Setup Cash Shock' },
        detail: {
          ar: 'تأمين السكن (3–6 أشهر مقدماً)، معادلة الشهادات، التأمين الصحي، والمواصلات تستهلك ضعف الميزانية الشهرية المتوقعة.',
          en: 'Rental deposits, credential equivalency, health insurance, and setup costs often double early monthly budgets.',
        },
        impact: { ar: 'تآكل سريع للسيولة قبل الاستقرار', en: 'Rapid savings depletion before settling' },
      },
      {
        title: { ar: 'فجوة معادلة الشهادات والخبرة المحلية', en: 'Credential & Local-Experience Gap' },
        detail: {
          ar: 'كثير من المنتقلين يكتشفون أن الحصول على عمل بمستوى خبرتهم يستغرق 6–14 شهراً بسبب متطلبات التراخيص المحلية.',
          en: 'Landing a role matching prior seniority often takes 6–14 months due to local licensing hurdles.',
        },
        impact: { ar: 'اضطرار للعمل بأجر أقل أو بطالة مؤقتة', en: 'Underemployment or extended job search' },
      },
      {
        title: { ar: 'حرق الجسور ببيع الأصول مبكراً', en: 'Prematurely Selling Home-Country Assets' },
        detail: {
          ar: 'بيع شقتك أو تصفيه عملك قبل التأكد من نجاح الاستقرار الجديد يجعل العودة مكلفة جداً لو تغيرت الظروف.',
          en: 'Selling your home or closing your base before stabilizing abroad makes reversing course painfully expensive.',
        },
        impact: { ar: 'فقدان خط الرجعة الآمن', en: 'Loss of a safe fallback option' },
      },
      {
        title: { ar: 'الضغط النفسي والعزلة على الشريك والأبناء', en: 'Hidden Emotional & Family Strain' },
        detail: {
          ar: 'فقدان شبكة الدعم العائلي وتغير مدارس الأبناء ووضع عمل الشريك يخلق توتراً لا يظهر في حسابات المال.',
          en: 'Losing family support, shifting kids’ schools, and partner career disruption create heavy non-financial strain.',
        },
        impact: { ar: 'توتر أسري قد يفشل التجربة', en: 'Family stress threatening the move' },
      },
      {
        title: { ar: 'مفاجآت الإقامة والضرائب المزدوجة والتأمين', en: 'Visa Renewals, Tax Residency & Healthcare Gaps' },
        detail: {
          ar: 'تغير شروط التأشيرة أو الالتزامات الضريبية أو غياب التغطية الطبية في الأشهر الأولى قد يسبب أزمات قانونية ومالية.',
          en: 'Visa renewal rules, cross-border tax obligations, or coverage waiting periods can trigger sudden crises.',
        },
        impact: { ar: 'عقبات قانونية ومصاريف طارئة', en: 'Legal hurdles & uninsured emergencies' },
      },
    ],
    interrogation: [
      {
        question: {
          ar: 'اسأل شخصاً انتقل لنفس الوجهة قبل سنتين: ما أكبر 3 تكاليف أو صدمات لم يحذرك منها أحد؟',
          en: 'Ask someone who made this exact move 2 years ago: what were the 3 biggest shocks nobody warned you about?',
        },
        greenFlag: {
          ar: 'يعطيك أرقاماً واقعية للإنفاق الشهري وتحديات الإقامة والعمل.',
          en: 'Gives concrete real-world monthly numbers and honest trade-offs.',
        },
        redFlag: {
          ar: 'تعتمد فقط على فيديوهات سوشيال ميديا ترويجية أو مكاتب هجرة.',
          en: 'Relying solely on glossy social media videos or paid agencies.',
        },
      },
      {
        question: {
          ar: 'لجهة العمل أو الكفيل: هل تتحملون رسمياً تكاليف الإقامة والتأمين الصحي العائلي وتذاكر الانتقال كتابياً؟',
          en: 'To the sponsor/employer: are visa fees, family health insurance, and relocation costs guaranteed in writing?',
        },
        greenFlag: {
          ar: 'كل البنود مكتوبة بوضوح في العقد الرسمي.',
          en: 'Every relocation and family benefit is explicitly written in the contract.',
        },
        redFlag: {
          ar: 'وعود شفهية بـ "تعال الأول وبعدين نظبّط الإقامة".',
          en: 'Verbal assurances like "arrive first and we’ll sort the visa later."',
        },
      },
      {
        question: {
          ar: 'لشريك حياتك: ما هو الشيء الذي يقلقك أكثر في هذا القرار وما الشرط الذي يجعلك تطمئن؟',
          en: 'To your partner: what worries you most about this move, and what boundary would make you feel safe?',
        },
        greenFlag: {
          ar: 'حوار صريح وتحديد نقطة تقييم مشتركة بعد 6 أو 12 شهراً.',
          en: 'Open conversation with an agreed 6- or 12-month review checkpoint.',
        },
        redFlag: {
          ar: 'موافقة مجاملة على مضض دون نقاش المخاوف الحقيقية.',
          en: 'Reluctant compliance without addressing real fears.',
        },
      },
      {
        question: {
          ar: 'ما هي التكلفة الحقيقية للتأمين الصحي والمدارس والسكن بالأسعار الحالية اليوم (وليس قبل سنتين)؟',
          en: 'What do housing, healthcare, and schooling actually cost TODAY (not in 2-year-old blog posts)?',
        },
        greenFlag: {
          ar: 'تحقق مباشر من مواقع الإيجار والمدارس الحالية مع هامش +20%.',
          en: 'Verified live listings with a +20% inflation buffer.',
        },
        redFlag: {
          ar: 'تقديرات قديمة أو افتراض أن الأسعار قريبة من بلدك الحالي.',
          en: 'Outdated estimates or guessing from home-country prices.',
        },
      },
      {
        question: {
          ar: 'إذا لم تنجح الخطة بعد 12 شهراً، كيف نعود بكرامة وأقل خسارة ممكنة؟',
          en: 'If this does not work out after 12 months, how do we return safely with minimal damage?',
        },
        greenFlag: {
          ar: 'خطة ب واضحة وأصول رئيسية لم يتم بيعها بعد.',
          en: 'Clear Plan B with core home assets preserved.',
        },
        redFlag: {
          ar: 'لا توجد خطة بديلة — رهان "الكل أو لا شيء".',
          en: 'No fallback plan — an all-or-nothing gamble.',
        },
      },
    ],
    alternatives: [
      {
        title: { ar: 'قاعدة "الباب المفتوح" لمدة 12 شهراً', en: 'The 12-Month Reversible Trial Rule' },
        detail: {
          ar: 'أجّر منزلك بدلاً من بيعه، واطلب إجازة بدون راتب إن أمكن، واتفق مع أسرتك على تقييم القرار بعد سنة كاملة.',
          en: 'Rent out your home instead of selling, take a sabbatical if possible, and schedule a formal 12-month family review.',
        },
      },
      {
        title: { ar: 'الانتقال على مرحلتين (الاستكشاف ثم الاستقرار)', en: 'Two-Phase Relocation (Scout First)' },
        detail: {
          ar: 'سافر لمدة 3–4 أسابيع أولاً لمعاينة الأحياء والمدارس والأسعار على الطبيعة قبل نقل الأسرة بالكامل.',
          en: 'Spend 3–4 weeks scouting neighborhoods, schools, and real costs before moving the whole household.',
        },
      },
      {
        title: { ar: 'صندوق العودة الطارئة (Untouchable Return Fund)', en: 'Untouchable Return-Home Reserve' },
        detail: {
          ar: 'احتفظ بمبلغ منفصل يكفي تذاكر العودة و3 أشهر معيشة لا يُمس مهما حدث؛ وجوده يمنحك قوة نفسية هائلة.',
          en: 'Keep a separate untouched fund for return flights plus 3 months living; it eliminates desperation.',
        },
      },
    ],
  },
};
