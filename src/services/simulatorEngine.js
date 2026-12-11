import { SIMULATION_TEMPLATES } from '../data/simulationTemplates.js';
import { getCategoryById } from '../data/categories.js';
import { JURISDICTIONS } from '../data/translations.js';
import { WEST_JURISDICTION_INSIGHTS } from '../data/jurisdictionNotesWest.js';

const AI_PROVIDER = import.meta.env?.VITE_AI_PROVIDER || 'gemini';
const AI_PROXY_URL = import.meta.env?.VITE_AI_PROXY_URL || '';

export function isLiveAiConfigured() {
  // Only a server-side proxy: any VITE_ variable is bundled into the public page, so no key may live here.
  return Boolean(AI_PROXY_URL);
}

const JURISDICTION_INSIGHTS = {
  EG: {
    real_estate: {
      ar: 'ملاحظة قانونية (مصر): "صحة التوقيع" لا تثبت الملكية؛ تحقق من التسجيل بالشهر العقاري، تسلسل الملكية، وضريبة التصرفات العقارية (2.5%).',
      en: 'Egypt Legal Note: "Sehhat Tawqee" only verifies signatures, not title—verify Shahr Aqari registration, chain of title, and the 2.5% transfer tax.',
    },
    contracts: {
      ar: 'ملاحظة قانونية (مصر): إيصالات الأمانة والشيكات على بياض تحمل مسؤولية جنائية فورية في القانون المصري—لا توقعها أبداً بدون مبلغ وتاريخ محددين.',
      en: 'Egypt Legal Note: Blank trust receipts and security checks carry immediate criminal liability under Egyptian law—never sign blank instruments.',
    },
    default: {
      ar: 'سياق السوق (مصر): احتسب تقلبات سعر الصرف والتضخم ضمن التزاماتك الممتدة لأكثر من 12 شهراً.',
      en: 'Egypt Context: Factor FX volatility and inflation into any commitment lasting over 12 months.',
    },
  },
  SA: {
    real_estate: {
      ar: 'ملاحظة تنظيمية (السعودية): تحقق من توثيق العقود عبر منصة "إيجار"، ترخيص "وافي" للبيع على الخارطة، وضريبة التصرفات العقارية (5%).',
      en: 'Saudi Regulatory Note: Verify Ejar registration for rentals, Wafi licensing for off-plan units, and the 5% RETT.',
    },
    career: {
      ar: 'ملاحظة تنظيمية (السعودية): تأكد من توثيق عقد العمل كاملاً عبر منصة "قوى" ومراجعة بنود مكافأة نهاية الخدمة وفترة التجربة.',
      en: 'Saudi Regulatory Note: Ensure the full employment contract is documented on Qiwa, including end-of-service benefits and probation rules.',
    },
    default: {
      ar: 'سياق السوق (السعودية): التزم بالمنصات الرسمية الموثقة (إيجار، قوى، ناجز، ضوابط البنك المركزي ساما).',
      en: 'Saudi Context: Rely on official platforms (Ejar, Qiwa, Najiz, and SAMA lending guidelines).',
    },
  },
  AE: {
    real_estate: {
      ar: 'ملاحظة تنظيمية (الإمارات): أضف رسوم دائرة الأراضي (4% DLD)، عمولة الوسيط (2%)، ورسوم الخدمات السنوية المرتفعة (Service Charges) وتوثيق إيجاري/توثيق.',
      en: 'UAE Regulatory Note: Factor in 4% DLD transfer fee, 2% brokerage, annual RERA service charges, and Ejari/Tawtheeq registration.',
    },
    default: {
      ar: 'سياق السوق (الإمارات): تحقق من شروط الإقامة، رسوم الإلغاء المبكر، والاختصاص القضائي قبل التوقيع.',
      en: 'UAE Context: Verify visa linkage, early-exit fees, and court jurisdiction before committing.',
    },
  },
  US: {
    medical: {
      ar: 'ملاحظة (الولايات المتحدة): تأكد كتابياً أن الجرّاح، طبيب التخدير، والمستشفى جميعهم داخل شبكتك التأمينية (In-Network) لتجنب الفواتير المفاجئة.',
      en: 'USA Note: Confirm in writing that surgeon, anesthesiologist, AND facility are all In-Network to prevent surprise balance billing.',
    },
    real_estate: {
      ar: 'ملاحظة (الولايات المتحدة): راجع رسوم HOA، ضرائب العقار المحلية، تأمين الملكية (Title Insurance)، وتكاليف الإغلاق (2%–5%).',
      en: 'USA Note: Review HOA covenants, local property taxes, title insurance, and 2%–5% closing costs.',
    },
    default: {
      ar: 'سياق السوق (الولايات المتحدة): انتبه لشروط التوظيف At-Will، بنود التحكيم الإجباري، وضرائب الولاية.',
      en: 'USA Context: Watch for at-will employment clauses, mandatory arbitration, and state-level tax differences.',
    },
  },
  UK: {
    real_estate: {
      ar: 'ملاحظة (المملكة المتحدة): افحص مدة عقد Leasehold ورسوم Ground Rent و Service Charge وضريبة Stamp Duty وفحص RICS Level 3.',
      en: 'UK Note: Scrutinize Leasehold remaining years, ground rent/service charges, Stamp Duty (SDLT), and get a RICS Level 3 survey.',
    },
    default: {
      ar: 'سياق السوق (المملكة المتحدة): استفد من فترات التراجع القانونية (Cooling-off) وتحقق من تسجيل الجهات لدى FCA أو الجهات الرقابية.',
      en: 'UK Context: Verify FCA or statutory registration and check statutory cooling-off rights.',
    },
  },
  ...WEST_JURISDICTION_INSIGHTS,
  GENERAL: {
    default: {
      ar: 'سياق دولي عام: طبّق قاعدة "كل وعد شفهي غير مكتوب يُعامل كأنه غير موجود" واحتفظ بمسودة مراجعة قانونية.',
      en: 'Global Context: Treat any unwritten verbal promise as non-existent and always request a reviewable draft.',
    },
  },
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, Math.round(val)));
}

function detectScenarioRiskModifiers(scenarioText = '') {
  const text = scenarioText.toLowerCase();
  let delta = 0;
  const triggers = [];

  const urgentPatterns = [
    'اليوم فقط',
    'فوراً',
    'سريعاً',
    'بسرعة',
    'قبل غداً',
    'today only',
    'urgent',
    'right now',
    'expires tonight',
    'quick cash',
  ];
  if (urgentPatterns.some((p) => text.includes(p))) {
    delta += 10;
    triggers.push({
      ar: 'رصدنا ضغطاً زمنياً مفتعلاً في وصف قرارك ("عرض اليوم فقط" أو استعجال).',
      en: 'Detected artificial time pressure in your scenario ("today only" or rushed closing).',
    });
  }

  const verbalPatterns = [
    'شفهي',
    'بدون عقد',
    'على بياض',
    'صديق',
    'قريب',
    'ثقة',
    'verbal',
    'without contract',
    'blank check',
    'handshake',
    'informal',
  ];
  if (verbalPatterns.some((p) => text.includes(p))) {
    delta += 12;
    triggers.push({
      ar: 'رصدنا اعتماداً على الثقة الشفهية أو غياب توثيق تعاقدي محكم.',
      en: 'Detected reliance on verbal trust or missing formal documentation.',
    });
  }

  const debtPatterns = [
    'قرض',
    'تقسيط',
    'كفالة',
    'ضامن',
    'مدخراتي',
    'loan',
    'co-sign',
    'guarantor',
    'installment',
    'life savings',
  ];
  if (debtPatterns.some((p) => text.includes(p))) {
    delta += 7;
    triggers.push({
      ar: 'يتضمن القرار التزاماً مالياً طويل المدى أو مخاطرة برأس مال أساسي.',
      en: 'Decision involves multi-year financial leverage or core capital exposure.',
    });
  }

  return { delta, triggers };
}

export function getJurisdictionNote(jurisdictionId, categoryId) {
  const j = JURISDICTION_INSIGHTS[jurisdictionId] || JURISDICTION_INSIGHTS.GENERAL;
  return j[categoryId] || j.default;
}

/**
 * Optional live LLM integration through a server-side proxy only (keys stay on the server).
 * Falls back transparently to the built-in bilingual simulation engine if no proxy is set or on network error.
 */
async function callLiveAiSimulation({ scenario, categoryId, jurisdictionId, scannerAnswers, lang }) {
  const category = getCategoryById(categoryId);
  const jurisdiction = JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];

  const prompt = `You are the "Pre-Decision Reality Simulator" risk engine.
Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "riskScore": number (0-100),
  "verdict": "2-sentence executive verdict in ${lang === 'ar' ? 'Arabic' : 'English'}",
  "blackHoles": [{"title": "...", "detail": "...", "impact": "..."}] (exactly 5 items),
  "interrogation": [{"question": "...", "greenFlag": "...", "redFlag": "..."}] (exactly 5 items),
  "alternatives": [{"title": "...", "detail": "..."}] (exactly 3 items)
}
User decision scenario: "${scenario}"
Category: ${category.title.en}
Jurisdiction: ${jurisdiction.en}
Clarifying answers: ${JSON.stringify(scannerAnswers)}
Language: ${lang === 'ar' ? 'Arabic (Natural Modern Standard Arabic)' : 'English'}.`;

  if (AI_PROXY_URL) {
    const res = await fetch(AI_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: AI_PROVIDER, prompt }),
    });
    if (!res.ok) throw new Error('Proxy AI request failed');
    const data = await res.json();
    return typeof data.result === 'string' ? JSON.parse(data.result) : data.result || data;
  }

  return null;
}

/**
 * Primary simulation entry point.
 * Produces bilingual-ready structured simulation output (works offline out-of-the-box and upgrades automatically when a server-side proxy is configured).
 */
export async function runRealitySimulation({
  scenario,
  categoryId,
  jurisdictionId = 'EG',
  scannerAnswers = [],
  lang = 'ar',
}) {
  // Brief natural pause so the Reality Scanner feels deliberate
  await new Promise((r) => setTimeout(r, 650));

  const template = SIMULATION_TEMPLATES[categoryId] || SIMULATION_TEMPLATES.real_estate;
  const jurisdictionNote = getJurisdictionNote(jurisdictionId, categoryId);

  // Attempt live AI if configured
  if (isLiveAiConfigured()) {
    try {
      const live = await callLiveAiSimulation({
        scenario,
        categoryId,
        jurisdictionId,
        scannerAnswers,
        lang,
      });
      if (live && typeof live.riskScore === 'number' && Array.isArray(live.blackHoles)) {
        return {
          id: `sim_${Date.now()}`,
          createdAt: new Date().toISOString(),
          engineMode: 'live',
          categoryId,
          jurisdictionId,
          scenario,
          riskScore: clamp(live.riskScore, 5, 98),
          initialRiskScore: clamp(live.riskScore, 5, 98),
          verdict: { ar: live.verdict, en: live.verdict },
          jurisdictionNote,
          detectedTriggers: [],
          blackHoles: live.blackHoles.map((b) => ({
            title: { ar: b.title, en: b.title },
            detail: { ar: b.detail, en: b.detail },
            impact: { ar: b.impact, en: b.impact },
          })),
          interrogation: live.interrogation.map((q) => ({
            question: { ar: q.question, en: q.question },
            greenFlag: { ar: q.greenFlag, en: q.greenFlag },
            redFlag: { ar: q.redFlag, en: q.redFlag },
          })),
          alternatives: live.alternatives.map((a) => ({
            title: { ar: a.title, en: a.title },
            detail: { ar: a.detail, en: a.detail },
          })),
          copilotAnalysis: null,
        };
      }
    } catch {
      // Fall back gracefully to built-in bilingual engine
    }
  }

  // Deterministic built-in bilingual reality engine
  const answersDelta = scannerAnswers.reduce((sum, ans) => sum + (ans?.riskDelta || 0), 0);
  const scenarioMods = detectScenarioRiskModifiers(scenario);
  const computedRisk = clamp(template.baseRisk + answersDelta + scenarioMods.delta, 12, 96);

  const verdictTier = computedRisk < 40 ? 'low' : computedRisk < 68 ? 'medium' : 'high';

  return {
    id: `sim_${Date.now()}`,
    createdAt: new Date().toISOString(),
    engineMode: 'local',
    categoryId,
    jurisdictionId,
    scenario,
    riskScore: computedRisk,
    initialRiskScore: computedRisk,
    verdict: template.verdicts[verdictTier],
    jurisdictionNote,
    detectedTriggers: scenarioMods.triggers,
    blackHoles: template.blackHoles,
    interrogation: template.interrogation,
    alternatives: template.alternatives,
    copilotAnalysis: null,
  };
}

/**
 * Post-Meeting Negotiation / Consultation Co-Pilot Analyzer.
 * Inspects the other party's actual replies for evasion, pressure tactics, refusal to document,
 * or positive transparency signals, and recalculates the Risk Score.
 */
export async function analyzeNegotiationNotes({ notes, currentRiskScore, categoryId }) {
  await new Promise((r) => setTimeout(r, 450));
  const text = (notes || '').toLowerCase();

  const patterns = [
    {
      id: 'urgency_pressure',
      delta: +14,
      severity: 'red',
      keywords: [
        'اليوم فقط',
        'غداً سيزيد',
        'سيزيد السعر',
        'آخر فرصة',
        'عميل آخر',
        'عربون اليوم',
        'today only',
        'price goes up',
        'tomorrow',
        'another buyer',
        'last chance',
        'sign now',
      ],
      label: {
        ar: 'ضغط زمني مفتعل (تكتيك الندرة المصطنعة)',
        en: 'Artificial Urgency / Scarcity Pressure Tactic',
      },
      explanation: {
        ar: 'محاولة دفعك للدفع أو التوقيع قبل المراجعة هي أقوى مؤشر لوجود عيوب لا يريدونك أن تكتشفها.',
        en: 'Pushing you to pay or sign before reviewing is the strongest signal of hidden flaws.',
      },
    },
    {
      id: 'refuse_writing',
      delta: +16,
      severity: 'red',
      keywords: [
        'رفض',
        'لا يمكن تعديل',
        'عقد موحد',
        'ثقة',
        'لا نكتب',
        'شفهي',
        'بعد العربون',
        'refused',
        'cannot edit',
        'standard contract',
        'trust us',
        'verbal',
        'no draft',
        'not in writing',
      ],
      label: {
        ar: 'رفض التوثيق الكتابي أو تسليم مسودة العقد',
        en: 'Refusal to Document Promises or Share Draft',
      },
      explanation: {
        ar: 'الوعود الشفهية لا قيمة لها أمام المحكمة؛ رفض مشاركة مسودة للمراجعة علامة توقف فوري.',
        en: 'Verbal assurances hold zero legal weight; refusing a reviewable draft is a walk-away red flag.',
      },
    },
    {
      id: 'evasion',
      delta: +10,
      severity: 'amber',
      keywords: [
        'تهرب',
        'غيّر الموضوع',
        'نتفاهم لاحقاً',
        'حاجة بسيطة',
        'لا تقلق',
        'تقريبي',
        'dodged',
        'later',
        'don’t worry',
        'approximately',
        'vague',
        'we will see',
      ],
      label: {
        ar: 'إجابات ضبابية وتهرب من الأرقام الدقيقة',
        en: 'Evasive Answers & Dodging Exact Numbers',
      },
      explanation: {
        ar: 'عبارات مثل "نتفاهم وقت الاستلام" أو "حاجة بسيطة" تتحول غالباً إلى فواتير مرتفعة لاحقاً.',
        en: 'Phrases like "we’ll figure it out later" almost always turn into surprise bills.',
      },
    },
    {
      id: 'transparency',
      delta: -12,
      severity: 'green',
      keywords: [
        'أرسل العقد',
        'وافق على المحامي',
        'فواتير',
        'فحص مستقل',
        'مكتوب',
        'سجل رسمي',
        'sent the draft',
        'welcomed lawyer',
        'independent inspection',
        'in writing',
        'itemized',
        'receipts',
      ],
      label: {
        ar: 'شفافية عالية وترحيب بالمراجعة المستقلة',
        en: 'High Transparency & Openness to Independent Verification',
      },
      explanation: {
        ar: 'الطرف الواثق من سلامة عرضه يرحب دائماً بالتوثيق والفحص المستقل، وهو مؤشر إيجابي قوي.',
        en: 'A trustworthy counterparty welcomes written terms and independent checks—a strong positive signal.',
      },
    },
  ];

  const matched = patterns.filter((p) => p.keywords.some((kw) => text.includes(kw)));
  const totalDelta = matched.reduce((acc, item) => acc + item.delta, 0);
  const newRiskScore = clamp(currentRiskScore + totalDelta, 8, 98);

  let advice;
  if (totalDelta >= 15) {
    advice = {
      ar: 'توقّف فوراً ولا تدفع أي مبلغ اليوم. أرسل رسالة مهذبة: "لن أتمكن من التوقيع أو الدفع قبل استلام المسودة كاملة ومراجعتها لمدة 48 ساعة، وإن انتهى العرض فلا بأس".',
      en: 'Pause immediately and pay nothing today. Reply calmly: "I cannot sign or deposit without a full written draft and 48 hours to review—if the offer expires, I am comfortable walking away."',
    };
  } else if (totalDelta > 0) {
    advice = {
      ar: 'لا تنتقل للخطوة التالية قبل تحويل كل نقطة غامضة إلى بند مكتوب وموقّع عبر البريد الإلكتروني أو العقد، خصوصاً التكاليف الإضافية وشروط الإلغاء.',
      en: 'Do not proceed until every vague point is confirmed in writing via email or contract—especially hidden fees and exit clauses.',
    };
  } else if (totalDelta < 0) {
    advice = {
      ar: 'مؤشرات مشجعة! استكمل الفحص المستقل (القانوني/الفني/الطبي) وتأكد أن كل ما اتفقتم عليه مكتوب حرفياً في النسخة النهائية قبل التوقيع.',
      en: 'Encouraging signals! Complete your independent check and verify that every agreed detail appears verbatim in the final signed document.',
    };
  } else {
    advice = {
      ar: 'إجابات محايدة حتى الآن. أرسل ملخصاً مكتوباً لما دار في اللقاء للطرف الآخر واطلب منه تأكيده كتابياً ("كما اتفقنا اليوم: 1... 2... 3...") لاختبار مدى جديته.',
      en: 'Neutral signals so far. Send a written recap of the meeting asking them to confirm ("As agreed today: 1... 2... 3...") to test their commitment.',
    };
  }

  return {
    analyzedAt: new Date().toISOString(),
    notes,
    categoryId,
    delta: totalDelta,
    newRiskScore,
    tactics: matched.map((m) => ({
      id: m.id,
      severity: m.severity,
      label: m.label,
      explanation: m.explanation,
    })),
    advice,
  };
}

/**
 * Generates an engineered, copy-ready prompt for external AI tools (ChatGPT / Gemini / Claude)
 * tailored to the user's exact scenario, jurisdiction, and context scanner answers.
 */
const SPECIALIST_PERSONAS = {
  medical: {
    ar: 'استشاري طبي متخصص في التخصص الدقيق المرتبط بحالة المريض، متعاطف وهادئ ويهتم بفهم المرض وتاريخه أولاً قبل أي شيء',
    en: 'a senior medical sub-specialist in the exact field of the patient’s condition who listens deeply to clinical history first',
  },
  real_estate: {
    ar: 'محامي عقارات وخبير تقييم وتطوير عقاري متخصص في كشف عيوب الملكية والعقود',
    en: 'a senior real-estate attorney and property due-diligence specialist',
  },
  vehicles: {
    ar: 'مهندس وخبير فحص مركبات ومعدات متخصص في كشف العيوب الميكانيكية والحوادث المخفية',
    en: 'a master automotive & heavy-equipment inspection specialist',
  },
  education: {
    ar: 'مستشار أكاديمي ومهني متخصص في تقييم الجامعات والتخصصات وسوق العمل الحقيقي',
    en: 'a senior academic & career admissions strategist',
  },
  career: {
    ar: 'مستشار مسار مهني وخبير موارد بشرية وتفاوض على عروض العمل',
    en: 'an executive career & compensation negotiation advisor',
  },
  business: {
    ar: 'مستشار استثمار وتأسيس شركات متخصص في فحص جدوى المشاريع وعقود الشراكة',
    en: 'a venture due-diligence & corporate partnership advisor',
  },
  contracts: {
    ar: 'محامي عقود والتزامات مالية متخصص في كشف البنود المجحفة والضمانات الخطرة',
    en: 'a senior contracts & financial-obligations attorney',
  },
  life_moves: {
    ar: 'مستشار هجرة وانتقال دولي وتخطيط حياتي وأسري واقعي',
    en: 'a pragmatic international relocation & major life-transition strategist',
  },
};

export function buildExternalAiPrompt({
  scenario,
  extraData = '',
  attachedFileNames = [],
  categoryId,
  jurisdictionId = 'EG',
  scannerAnswers = [],
  lang = 'ar',
  mode = 'interview', // 'interview' (specialist asks tailored questions first) | 'report' (direct JSON)
}) {
  const category = getCategoryById(categoryId);
  const jurisdiction = JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];
  const persona = SPECIALIST_PERSONAS[categoryId] || SPECIALIST_PERSONAS.real_estate;
  const scenarioText = scenario?.trim() || category.sampleScenario[lang];
  const extraText = extraData?.trim() || '';
  const hasAttachments = Array.isArray(attachedFileNames) && attachedFileNames.length > 0;
  const attachmentsLineAr = hasAttachments
    ? `\n- صور ومستندات سيرفقها المستخدم الآن في هذه المحادثة (${attachedFileNames.length}): ${attachedFileNames.join('، ')}\n  (مهم: اقرأ محتوى الصور/المستندات المرفقة بدقة وادمجها في تحليلك وأسئلتك.)\n`
    : '';
  const attachmentsLineEn = hasAttachments
    ? `\n- Photos / documents the user will attach in this chat (${attachedFileNames.length}): ${attachedFileNames.join(', ')}\n  (Important: read all attached images/PDFs carefully and incorporate them into your analysis.)\n`
    : '';

  const formattedAnswers =
    scannerAnswers.length > 0
      ? scannerAnswers
          .map((a, idx) => {
            const qText = a.questionText || `#${idx + 1}`;
            const aText = a.label?.[lang] || a.answerText || '';
            return `- ${qText}: ${aText}`;
          })
          .join('\n')
      : '';

  const jsonSchemaAr = `\`\`\`json
{
  "riskScore": 65,
  "verdict": "حكم تنفيذي موجز من جملتين يخص هذه الحالة تحديداً ويوضح أهم خطوة فورية قبل الالتزام.",
  "blackHoles": [
    {
      "title": "عنوان المخاطرة أو النقطة العمياء الأولى الخاصة بهذه الحالة تحديداً",
      "detail": "شرح واقعي دقيق مبني على تفاصيل قصة المستخدم وبياناته.",
      "impact": "الأثر المتوقع بإيجاز"
    }
  ],
  "interrogation": [
    {
      "question": "سؤال دقيق وحاد يطرحه المستخدم على الطبيب أو الطرف الآخر مبني على تفاصيل حالته",
      "greenFlag": "الإجابة المطمئنة التي تدل على التمكن والشفافية",
      "redFlag": "الإجابة التي تعني التوقف وطلب رأي ثانٍ فوراً"
    }
  ],
  "alternatives": [
    {
      "title": "عنوان البديل الذكي أو الخطوة الوقائية الأولى",
      "detail": "خطوة عملية واقعية تناسب هذه الحالة تحديداً قبل الالتزام."
    }
  ]
}
\`\`\``;

  const jsonSchemaEn = `\`\`\`json
{
  "riskScore": 65,
  "verdict": "A concise 2-sentence executive verdict tailored specifically to this case and its #1 safeguard.",
  "blackHoles": [
    {
      "title": "Case-specific hidden risk or blind spot #1",
      "detail": "Concrete explanation grounded directly in the user's story and data.",
      "impact": "Short impact summary"
    }
  ],
  "interrogation": [
    {
      "question": "Sharp, case-specific question the user must ask the doctor or counterparty verbatim",
      "greenFlag": "Reassuring answer showing real expertise and transparency",
      "redFlag": "Walk-away / second-opinion red flag answer"
    }
  ],
  "alternatives": [
    {
      "title": "Practical safer alternative or verification step #1",
      "detail": "Actionable step tailored to this exact case before committing."
    }
  ]
}
\`\`\``;

  if (mode === 'interview') {
    if (lang === 'ar') {
      return `تصرّف بصفتك **${persona.ar}**.

لقد جاءك مستخدم يطلب مساعدتك في قرار مهم ضمن مجال (${category.title.ar}) في (${jurisdiction.ar}).
اقرأ قصته وبياناته أولاً بعمق:

- قصة المستخدم ومشكلته بالتفصيل:
"${scenarioText}"
${extraText ? `\n- بيانات وملاحظات إضافية:\n"${extraText}"\n` : ''}${attachmentsLineAr}${formattedAnswers ? `\n- معلومات إضافية:\n${formattedAnswers}\n` : ''}
طريقة العمل المطلوبة منك (مهم جداً):
1. **لا تُلقِ عليه أسئلة استمبات عامة أو أسئلة عن المال والتأمين إلا إذا ذكرها هو كقلق أساسي.**
2. **المرحلة الأولى (الآن):** ابدأ بتلخيص فهمك السريع لحالته (وما في الصور/المستندات إن أرفقها) في سطرين، ثم اطرح عليه **4 إلى 5 أسئلة تخصصية ذكية ودقيقة مبنية مباشرة على تفاصيل حالته هذه فقط**. انتظر إجاباته ولا تصدر التقرير النهائي بعد.
3. **المرحلة الثانية (بعد أن يجيبك):** بناءً على إجاباته، أعد له التقرير النهائي **بصيغة JSON صالحة فقط بنفس المفاتيح التالية بالضبط** (5 عناصر في blackHoles، و5 في interrogation، و3 في alternatives) حتى ينسخها ويعرضها تطبيق «محاكي ما قبل القرار»:

${jsonSchemaAr}

4. في المسائل الطبية أو القانونية لا تصدر أمراً قاطعاً بـ "افعل/لا تفعل"، بل سلّح المستخدم بالفهم العميق والأسئلة الحاسمة للطبيب أو المختص. ابدأ الآن بالمرحلة الأولى باللغة العربية.`;
    }

    return `Act as **${persona.en}**.

A user is asking for your specialist help with a major decision in (${category.title.en}) in (${jurisdiction.en}).
Read their story and data deeply first:

- User's full story:
"${scenarioText}"
${extraText ? `\n- Additional notes:\n"${extraText}"\n` : ''}${attachmentsLineEn}${formattedAnswers ? `\n- Additional context:\n${formattedAnswers}\n` : ''}
How to proceed (very important):
1. **Do NOT ask generic boilerplate or irrelevant money/insurance questions** unless the user raised cost as a concern.
2. **Phase 1 (Right now):** Briefly confirm you understood their exact case (and any attached images/documents) in 2 lines, then ask **4–5 sharp, case-specific specialist questions tailored directly to THIS situation**. Wait for their answers before giving the final report.
3. **Phase 2 (After they answer):** Generate the final report as **valid JSON using these EXACT keys** (5 items in blackHoles, 5 in interrogation, 3 in alternatives) so the Pre-Decision Reality Simulator app displays every card cleanly:

${jsonSchemaEn}

4. For medical/legal cases, never command "do it / don't do it"—arm them with clarity, alternatives, and sharp specialist questions. Start Phase 1 now in English.`;
  }

  if (lang === 'ar') {
    return `تصرّف بصفتك **${persona.ar}** داخل نظام «محاكي ما قبل القرار».

بيانات الحالة الحقيقية كما رواها المستخدم:
- المجال: ${category.title.ar}
- الدولة / النظام: ${jurisdiction.ar}
- وصف الحالة والمشكلة بالتفصيل:
"${scenarioText}"
${extraText ? `\n- بيانات وتقارير إضافية أرفقها المستخدم:\n"${extraText}"\n` : ''}${attachmentsLineAr}${formattedAnswers ? `\n- إجابات إضافية:\n${formattedAnswers}\n` : ''}
قواعد صارمة للتحليل:
1. ركّز أولاً وقبل كل شيء على **جوهر الحالة أو المرض أو المشكلة نفسها** (التشخيص الدقيق، السبب الجذري، أثر العمر أو التجربة السابقة، البدائل الأحدث أو الأقل تدخلاً، ونسب النجاح والمضاعفات الواقعية).
2. **لا تضيع التحليل في أسئلة مالية أو تأمين أو تكلفة** ما لم يذكر المستخدم نفسه أن المال أو التكلفة جزء من قلقه.
3. راعِ ظروف ومعايير الدولة المحددة (${jurisdiction.ar}).
4. لا تُصدر أمراً قاطعاً بـ "افعل/لا تفعل" في المسائل الطبية أو القانونية، بل قدّم حكماً تنفيذياً متوازناً يوضح بدقة ما يجب فحصه والتحقق منه قبل القرار.
5. أعد النتيجة **بصيغة JSON صالحة فقط** بدون أي نص خارج كود JSON، وبنفس البنية التالية بالضبط وباللغة العربية الواضحة:

${jsonSchemaAr}

ملاحظة هامة: يجب أن تحتوي blackHoles على 5 عناصر، و interrogation على 5 أسئلة، و alternatives على 3 بدائل، و riskScore رقم صحيح بين 5 و 98.`;
  }

  return `Act as **${persona.en}** inside the "Pre-Decision Reality Simulator".

User's Actual Case:
- Category: ${category.title.en}
- Country / Jurisdiction: ${jurisdiction.en}
- User's Full Story / Situation:
"${scenarioText}"
${extraText ? `\n- Additional Data / Reports Provided:\n"${extraText}"\n` : ''}${attachmentsLineEn}${formattedAnswers ? `\n- Additional Context Answers:\n${formattedAnswers}\n` : ''}
Strict Rules:
1. Focus FIRST and foremost on the **core substance of the condition/problem itself** (root cause, diagnosis, impact of age or prior outcomes, modern/less-invasive alternatives, realistic success vs. complication probabilities).
2. **Do NOT waste points on irrelevant billing, insurance, or salary questions** unless the user specifically raised financial concerns.
3. Adapt to ${jurisdiction.en} standards and norms.
4. For medical/legal matters, never issue a rigid "do it / don't do it" command—give a sharp, balanced executive verdict on what must be verified first.
5. Return **ONLY valid JSON** matching this exact schema (no commentary outside the JSON block):

${jsonSchemaEn}

Important: Include exactly 5 items in blackHoles, 5 items in interrogation, 3 items in alternatives, and an integer riskScore from 5 to 98.`;
}

/**
 * Robustly extracts and validates JSON pasted back from ChatGPT, Gemini, or Claude
 * and converts it into a full RealityDashboard simulation object.
 */
export function parseExternalAiResponse({
  rawText,
  scenario,
  categoryId,
  jurisdictionId = 'EG',
}) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('EMPTY_INPUT');
  }

  // Strip markdown code fences if present
  let cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  // Extract outermost JSON object { ... }
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('NO_JSON_FOUND');
  }
  cleaned = cleaned.slice(firstBrace, lastBrace + 1);

  // Clean common trailing commas before } or ]
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('INVALID_JSON');
  }

  if (
    !parsed ||
    !Array.isArray(parsed.blackHoles) ||
    parsed.blackHoles.length === 0 ||
    !Array.isArray(parsed.interrogation) ||
    parsed.interrogation.length === 0
  ) {
    throw new Error('INCOMPLETE_SCHEMA');
  }

  const score = clamp(Number(parsed.riskScore) || 55, 5, 98);
  const verdictText = String(parsed.verdict || '').trim();
  const jurisdictionNote = getJurisdictionNote(jurisdictionId, categoryId);
  const template = SIMULATION_TEMPLATES[categoryId] || SIMULATION_TEMPLATES.real_estate;

  const toBi = (val) => {
    const str = String(val || '').trim();
    return { ar: str, en: str };
  };

  // Helper: normalize either a plain string ("Title: detail") or an object with arbitrary key aliases
  const splitStringPair = (str) => {
    const clean = String(str || '').trim();
    if (!clean) return { title: '', detail: '' };
    const sepMatch = clean.match(/^(.{4,90}?)[\s]*[:：—–-][\s]+(.+)$/);
    if (sepMatch) {
      return { title: sepMatch[1].trim(), detail: sepMatch[2].trim() };
    }
    return { title: clean, detail: '' };
  };

  const pickFirst = (obj, keys) => {
    for (const k of keys) {
      if (obj && typeof obj[k] === 'string' && obj[k].trim()) return obj[k].trim();
    }
    return '';
  };

  const normalizeBlackHole = (b) => {
    if (typeof b === 'string') {
      const { title, detail } = splitStringPair(b);
      if (!title) return null;
      return { title: toBi(title), detail: toBi(detail), impact: null };
    }
    if (!b || typeof b !== 'object') return null;
    const title = pickFirst(b, ['title', 'name', 'heading', 'scenario', 'risk', 'point', 'summary']);
    const detail = pickFirst(b, ['detail', 'description', 'explanation', 'details', 'body', 'text', 'reason']);
    const impact = pickFirst(b, ['impact', 'consequence', 'severity', 'effect', 'outcome']);
    if (!title && !detail) {
      const fallback = Object.values(b).find((v) => typeof v === 'string' && v.trim());
      if (!fallback) return null;
      const pair = splitStringPair(fallback);
      if (!pair.title) return null;
      return { title: toBi(pair.title), detail: toBi(pair.detail), impact: null };
    }
    return {
      title: toBi(title || detail),
      detail: toBi(title ? detail : ''),
      impact: impact ? toBi(impact) : null,
    };
  };

  const normalizeInterrogation = (q) => {
    if (typeof q === 'string') {
      const clean = q.trim();
      if (!clean) return null;
      return { question: toBi(clean), greenFlag: toBi('—'), redFlag: toBi('—') };
    }
    if (!q || typeof q !== 'object') return null;
    const question = pickFirst(q, ['question', 'q', 'ask', 'prompt', 'title', 'text']);
    const green = pickFirst(q, ['greenFlag', 'green_flag', 'green', 'good', 'reassuring', 'goodAnswer', 'safeAnswer']);
    const red = pickFirst(q, ['redFlag', 'red_flag', 'red', 'bad', 'warning', 'badAnswer', 'stopAnswer']);
    if (!question) return null;
    return {
      question: toBi(question),
      greenFlag: toBi(green || '—'),
      redFlag: toBi(red || '—'),
    };
  };

  const normalizeAlternative = (a) => {
    if (typeof a === 'string') {
      const { title, detail } = splitStringPair(a);
      if (!title) return null;
      return { title: toBi(title), detail: toBi(detail) };
    }
    if (!a || typeof a !== 'object') return null;
    const title = pickFirst(a, ['title', 'name', 'heading', 'option', 'alternative', 'clause', 'step']);
    const detail = pickFirst(a, ['detail', 'description', 'explanation', 'details', 'action', 'text', 'body']);
    if (!title && !detail) {
      const fallback = Object.values(a).find((v) => typeof v === 'string' && v.trim());
      if (!fallback) return null;
      const pair = splitStringPair(fallback);
      return { title: toBi(pair.title), detail: toBi(pair.detail) };
    }
    return {
      title: toBi(title || detail),
      detail: toBi(title ? detail : ''),
    };
  };

  const normalizedBlackHoles = parsed.blackHoles
    .slice(0, 6)
    .map(normalizeBlackHole)
    .filter(Boolean);
  const normalizedInterrogation = parsed.interrogation
    .slice(0, 6)
    .map(normalizeInterrogation)
    .filter(Boolean);
  const normalizedAlternatives = Array.isArray(parsed.alternatives)
    ? parsed.alternatives.slice(0, 5).map(normalizeAlternative).filter(Boolean)
    : [];

  return {
    id: `sim_ai_${Date.now()}`,
    createdAt: new Date().toISOString(),
    engineMode: 'external_ai',
    categoryId,
    jurisdictionId,
    scenario: scenario || '',
    riskScore: score,
    initialRiskScore: score,
    verdict: verdictText ? toBi(verdictText) : template.verdicts.medium,
    jurisdictionNote,
    detectedTriggers: [],
    blackHoles: normalizedBlackHoles.length > 0 ? normalizedBlackHoles : template.blackHoles,
    interrogation:
      normalizedInterrogation.length > 0 ? normalizedInterrogation : template.interrogation,
    alternatives:
      normalizedAlternatives.length > 0 ? normalizedAlternatives : template.alternatives,
    copilotAnalysis: null,
  };
}
