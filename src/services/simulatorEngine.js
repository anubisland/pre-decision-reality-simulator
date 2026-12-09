import { SIMULATION_TEMPLATES } from '../data/simulationTemplates';
import { getCategoryById } from '../data/categories';
import { JURISDICTIONS } from '../data/translations';
import { WEST_JURISDICTION_INSIGHTS } from '../data/jurisdictionNotesWest';

const AI_PROVIDER = import.meta.env.VITE_AI_PROVIDER || 'gemini';
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const AI_PROXY_URL = import.meta.env.VITE_AI_PROXY_URL || '';

export function isLiveAiConfigured() {
  return Boolean(AI_PROXY_URL || GEMINI_API_KEY);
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
 * Optional live LLM integration via Gemini REST API or custom secure proxy.
 * Falls back transparently to the built-in bilingual simulation engine if no key/proxy is set or on network error.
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

  if (GEMINI_API_KEY) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
      GEMINI_API_KEY
    )}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
      }),
    });
    if (!res.ok) throw new Error('Gemini API request failed');
    const payload = await res.json();
    const raw = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) throw new Error('Empty Gemini response');
    return JSON.parse(raw);
  }

  return null;
}

/**
 * Primary simulation entry point.
 * Produces bilingual-ready structured simulation output (works offline out-of-the-box and upgrades automatically when API key/proxy is configured).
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
export function buildExternalAiPrompt({
  scenario,
  categoryId,
  jurisdictionId = 'EG',
  scannerAnswers = [],
  lang = 'ar',
}) {
  const category = getCategoryById(categoryId);
  const jurisdiction = JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];
  const scenarioText = scenario?.trim() || category.sampleScenario[lang];

  const formattedAnswers =
    scannerAnswers.length > 0
      ? scannerAnswers
          .map((a, idx) => {
            const qText = a.questionText || `#${idx + 1}`;
            const aText = a.label?.[lang] || a.answerText || '';
            return `- ${qText}: ${aText}`;
          })
          .join('\n')
      : lang === 'ar'
      ? '- لم يتم إدخال إجابات تشخيصية إضافية'
      : '- No extra diagnostic answers provided';

  if (lang === 'ar') {
    return `تصرّف بصفتك «محاكي ما قبل القرار» (مستشار متخصص في كشف المخاطر الخفية، النقاط العمياء، وأسئلة الاستجواب قبل التوقيع أو الدفع أو الالتزام).

بيانات الحالة:
- المجال: ${category.title.ar}
- الدولة / النطاق القانوني: ${jurisdiction.ar}
- وصف القرار أو المشكلة بالتفصيل:
"${scenarioText}"

- إجابات الفحص السريع:
${formattedAnswers}

المطلوب بدقة:
1. حلّل هذه الحالة تحديداً (وليس كلاماً عاماً) مع مراعاة قوانين وظروف السوق في (${jurisdiction.ar}).
2. لا تُصدر أمراً قاطعاً بـ "افعل/لا تفعل" في المسائل الطبية أو القانونية، بل قدّم حكماً تنفيذياً متوازناً يوضح ما يجب التحقق منه قبل القرار.
3. أعد النتيجة **بصيغة JSON صالحة فقط** بدون أي نص خارج كود JSON، وبنفس البنية التالية بالضبط وباللغة العربية الواضحة:

\`\`\`json
{
  "riskScore": 65,
  "verdict": "حكم تنفيذي موجز من جملتين يلخص مستوى المخاطرة وأهم خطوة فورية قبل الالتزام.",
  "blackHoles": [
    {
      "title": "عنوان الثقب الأسود أو المخاطرة الخفية الأولى الخاصة بهذه الحالة",
      "detail": "شرح واقعي محدد لما قد يحدث أو التكلفة/المضاعفة الخفية.",
      "impact": "الأثر المتوقع بإيجاز"
    }
  ],
  "interrogation": [
    {
      "question": "سؤال استجواب حاد ومباشر يطرحه المستخدم على الطرف الآخر (الطبيب/البائع/الشريك/المطور)",
      "greenFlag": "الإجابة المطمئنة التي تدل على الشفافية والأمان",
      "redFlag": "الإجابة التي تعني التوقف فوراً والحذر"
    }
  ],
  "alternatives": [
    {
      "title": "عنوان البديل الذكي أو بند الأمان الأول",
      "detail": "خطوة عملية واقعية لتقليل المخاطرة قبل الالتزام."
    }
  ]
}
\`\`\`

ملاحظة هامة: يجب أن تحتوي مصفوفة blackHoles على 5 عناصر بالضبط، و interrogation على 5 أسئلة بالضبط، و alternatives على 3 بدائل بالضبط، و riskScore رقم صحيح بين 5 و 98.`;
  }

  return `Act as the "Pre-Decision Reality Simulator" — an expert risk analyst specializing in uncovering hidden blind spots, real-world failure modes, and sharp interrogation questions BEFORE someone signs, pays, or commits.

Case Details:
- Category: ${category.title.en}
- Country / Jurisdiction: ${jurisdiction.en}
- User's Decision / Situation:
"${scenarioText}"

- Rapid Context Scanner Answers:
${formattedAnswers}

Instructions:
1. Tailor EVERY point specifically to this exact scenario and ${jurisdiction.en} laws, fees, and norms (avoid generic filler).
2. For medical or legal matters, do not give a rigid "do it / don't do it" command—provide a sharp, balanced executive verdict on what must be verified before committing.
3. Return **ONLY valid JSON** matching this exact schema (no extra commentary outside the JSON block):

\`\`\`json
{
  "riskScore": 65,
  "verdict": "A concise 2-sentence executive verdict summarizing the real risk and the #1 immediate safeguard.",
  "blackHoles": [
    {
      "title": "Specific hidden risk or worst-case scenario #1",
      "detail": "Concrete real-world explanation of what goes wrong or what hidden cost appears.",
      "impact": "Short impact summary"
    }
  ],
  "interrogation": [
    {
      "question": "Sharp, unexpected question the user must ask the other party verbatim",
      "greenFlag": "Reassuring answer showing transparency and safety",
      "redFlag": "Walk-away / pause answer signaling hidden danger"
    }
  ],
  "alternatives": [
    {
      "title": "Practical safety clause or smart alternative #1",
      "detail": "Actionable step to de-risk the decision before committing."
    }
  ]
}
\`\`\`

Important: Include exactly 5 items in blackHoles, exactly 5 items in interrogation, exactly 3 items in alternatives, and an integer riskScore from 5 to 98.`;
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
    blackHoles: parsed.blackHoles.slice(0, 6).map((b) => ({
      title: toBi(b.title),
      detail: toBi(b.detail),
      impact: b.impact ? toBi(b.impact) : null,
    })),
    interrogation: parsed.interrogation.slice(0, 6).map((q) => ({
      question: toBi(q.question),
      greenFlag: toBi(q.greenFlag),
      redFlag: toBi(q.redFlag),
    })),
    alternatives:
      Array.isArray(parsed.alternatives) && parsed.alternatives.length > 0
        ? parsed.alternatives.slice(0, 5).map((a) => ({
            title: toBi(a.title),
            detail: toBi(a.detail),
          }))
        : template.alternatives,
    copilotAnalysis: null,
  };
}
