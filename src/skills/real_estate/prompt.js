// Builds the "second opinion" prompt for an external AI chat (ChatGPT, Gemini…).
// The app has already computed the numbers and the verdict; the AI is asked only
// for what fixed rules cannot do, and must echo the case id so a stale or
// mismatched reply can be rejected (see skills/shared/aiResponse.js).

import { visibleQuestions } from './questions.js';
import { getCountry } from './constants.js';
import { metricLines } from './report.js';

const STATUS_LABEL = {
  stop: { ar: 'توقف', en: 'STOP' },
  stop_for_now: { ar: 'توقف مؤقتاً', en: 'STOP FOR NOW' },
  incomplete: { ar: 'لا يمكن الحكم بعد', en: 'CANNOT JUDGE YET' },
  go_with_conditions: { ar: 'امضِ بشروط', en: 'GO WITH CONDITIONS' },
  go: { ar: 'امضِ', en: 'GO' },
};

function answerLines(answers, jurisdictionId, lang) {
  return visibleQuestions(answers, jurisdictionId)
    .filter((q) => answers[q.id] !== undefined && answers[q.id] !== '')
    .map((q) => {
      const raw = answers[q.id];
      const label = q.options?.find((o) => o.value === raw)?.label[lang] ?? raw;
      return `- ${q.question[lang]}: ${label}`;
    })
    .join('\n');
}

const SCHEMA = `{
  "caseId": "<copy the case id exactly>",
  "agreesWithVerdict": true,
  "challenge": "<the strongest argument against our verdict, or assumptions in the inputs that look wrong>",
  "extraRisks": [{ "title": "...", "detail": "...", "impact": "..." }],
  "questionsToAsk": [{ "question": "...", "greenFlag": "...", "redFlag": "..." }],
  "alternatives": [{ "title": "...", "detail": "..." }],
  "contractReview": "<findings on pasted contract clauses, or empty string>",
  "rulesToReverify": ["<any fee, cap or law in our data you believe has changed>"]
}`;

export function buildRealEstatePrompt({ caseId, answers, evaluation, jurisdiction, scenario, lang }) {
  const country = getCountry(jurisdiction.id);
  const ar = lang === 'ar';
  const status = STATUS_LABEL[evaluation.status][lang];
  const metrics = metricLines(evaluation.metrics).map((l) => `- ${l[lang]}`).join('\n') || '-';
  const reds = evaluation.redLines.map((r) => `- ${r.title[lang]}`).join('\n') || '-';
  const flags = evaluation.yellowFlags.map((f) => `- ${f.condition[lang]}`).join('\n') || '-';
  const missing = evaluation.missing.map((q) => `- ${q.question[lang]}`).join('\n') || '-';
  const portals = country.officialPortals.join('، ') || '-';

  const intro = ar
    ? `أنت مراجع ثانٍ لقرار عقاري. برنامج "محاكي ما قبل القرار" حسب الأرقام وأصدر حكماً بقواعد ثابتة. مهمتك ليست إعادة الحساب، بل اكتشاف ما فات القواعد.`
    : `You are a second reviewer of a real-estate decision. The "Pre-Decision Simulator" app has already computed the numbers and issued a rule-based verdict. Your job is not to recompute, but to find what the rules missed.`;

  const tasks = ar
    ? `المطلوب:
1. ناقش حكمنا: أقوى حجة ضده، وأي مدخلات تبدو غير منطقية.
2. مخاطر إضافية خاصة بهذه الحالة وهذه الدولة لم تذكرها القواعد (3 إلى 5).
3. أسئلة محددة يطرحها المستخدم على البائع أو المطور أو المحامي (5 أسئلة).
4. بدائل عملية (2 إلى 3): إيجار واستثمار، وحدة أصغر، إعادة بيع بدل تحت الإنشاء، تمويل مختلف.
5. إن لصق المستخدم بنوداً من العقد أسفل هذه الرسالة فراجعها: غرامات التأخير، الفسخ من طرف واحد، مصادرة المدفوع، المساحة الإجمالية، تعديل السعر.
6. اذكر أي رسم أو حد أو قانون تعتقد أنه تغيّر.
قيود: لا تخترع قوانين أو أرقاماً، وقل "يحتاج تحقق" عند الشك. لا تقدّم نصيحة استثمارية. اذكر الجهات الرسمية بالاسم (${portals}). اكتب بالعربية.`
    : `Tasks:
1. Challenge our verdict: the strongest argument against it, and any inputs that look implausible.
2. Extra risks specific to this case and country that the rules did not raise (3 to 5).
3. Specific questions the user should ask the seller, developer or lawyer (5).
4. Practical alternatives (2 to 3): rent and invest, smaller unit, resale instead of off-plan, different financing.
5. If the user pasted contract clauses below this message, review them: delay penalties, one-sided termination, forfeiture of payments, gross-only area, price revision.
6. Name any fee, cap or law you believe has changed.
Constraints: do not invent laws or numbers; say "needs verification" when unsure. No investment advice. Name official bodies (${portals}). Answer in English.`;

  return `${intro}

${ar ? 'رقم الحالة' : 'Case id'}: ${caseId}
${ar ? 'الدولة' : 'Country'}: ${jurisdiction[lang]}
${ar ? 'وصف المستخدم' : "User's description"}: "${scenario || '-'}"

${ar ? 'إجابات المستخدم' : 'User answers'}:
${answerLines(answers, jurisdiction.id, lang)}

${ar ? 'نتائج الحاسبات' : 'Calculator results'}:
${metrics}

${ar ? 'حكم البرنامج' : "App's verdict"}: ${status}
${ar ? 'الخطوط الحمراء' : 'Red lines'}:
${reds}
${ar ? 'الشروط' : 'Conditions'}:
${flags}
${ar ? 'معلومات ناقصة' : 'Missing information'}:
${missing}

${tasks}

${ar ? 'أعد الرد بصيغة JSON صالحة فقط بهذه البنية، بدون أي نص خارجها:' : 'Reply with valid JSON only, in this exact shape, with no text outside it:'}
\`\`\`json
${SCHEMA}
\`\`\``;
}
