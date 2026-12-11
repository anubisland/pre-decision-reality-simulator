// Builds the "second opinion" prompt for an external AI chat (ChatGPT, Gemini…).
// The app has already computed the numbers and the verdict; the AI is asked only
// for what fixed rules cannot do, and must echo the case id so a stale or
// mismatched reply can be rejected (see shared/aiResponse.js).
// Each skill supplies its intro and task list; the case layout and schema are shared.

const STATUS_LABEL = {
  stop: { ar: 'توقف', en: 'STOP' },
  stop_for_now: { ar: 'توقف مؤقتاً', en: 'STOP FOR NOW' },
  incomplete: { ar: 'لا يمكن الحكم بعد', en: 'CANNOT JUDGE YET' },
  go_with_conditions: { ar: 'امضِ بشروط', en: 'GO WITH CONDITIONS' },
  go: { ar: 'امضِ', en: 'GO' },
};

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

function answerLines(questions, answers, lang) {
  return questions
    .filter((q) => answers[q.id] !== undefined && answers[q.id] !== '')
    .map((q) => {
      const raw = answers[q.id];
      const label = q.options?.find((o) => o.value === raw)?.label[lang] ?? raw;
      return `- ${q.question[lang]}: ${label}`;
    })
    .join('\n');
}

const bullets = (items, pick, lang) => items.map((x) => `- ${pick(x)[lang]}`).join('\n') || '-';

/**
 * @param skill { visibleQuestions, metricLines, intro: {ar,en}, tasks: (portals) => {ar,en}, portals: string[], wording? }
 */
export function buildPromptText(skill, { caseId, answers, evaluation, jurisdiction, scenario, extraData, attachedFileNames = [], lang }) {
  const ar = lang === 'ar';
  const questions = skill.visibleQuestions(answers, jurisdiction.id);
  const portals = skill.portals.join('، ') || '-';
  const extraBlock = extraData?.trim()
    ? `\n${ar ? 'بيانات وتقارير إضافية أرفقها المستخدم' : 'Additional data / reports pasted by user'}:\n"${extraData.trim()}"\n`
    : '';
  const hasAttachments = Array.isArray(attachedFileNames) && attachedFileNames.length > 0;
  const attachmentsBlock = hasAttachments
    ? `\n${ar
        ? `صور ومستندات مرفقة سيرفعها المستخدم في هذه المحادثة (${attachedFileNames.length}): ${attachedFileNames.join('، ')}\n(مهم: اقرأ محتوى الصور/المستندات المرفقة بدقة وادمجها في تحليلك.)`
        : `Photos / documents the user will attach in this chat (${attachedFileNames.length}): ${attachedFileNames.join(', ')}\n(Important: read all attached images/PDFs carefully and incorporate them into your analysis.)`
      }\n`
    : '';

  return `${skill.intro[lang]}

${ar ? 'رقم الحالة' : 'Case id'}: ${caseId}
${ar ? 'الدولة' : 'Country'}: ${jurisdiction[lang]}
${ar ? 'وصف المستخدم لحالته بالتفصيل' : "User's detailed description"}: "${scenario || '-'}"${extraBlock}${attachmentsBlock}

${ar ? 'إجابات المستخدم' : 'User answers'}:
${answerLines(questions, answers, lang)}

${ar ? 'نتائج الحاسبات' : 'Calculator results'}:
${bullets(skill.metricLines(evaluation.metrics), (l) => l, lang)}

${ar ? 'حكم البرنامج' : "App's verdict"}: ${(skill.wording?.(evaluation.status, evaluation.answers)?.label ?? STATUS_LABEL[evaluation.status])[lang]}
${ar ? 'الخطوط الحمراء' : 'Red lines'}:
${bullets(evaluation.redLines, (r) => r.title, lang)}
${ar ? 'الشروط' : 'Conditions'}:
${bullets(evaluation.yellowFlags, (f) => f.condition, lang)}
${ar ? 'معلومات ناقصة' : 'Missing information'}:
${bullets(evaluation.missing, (q) => q.question, lang)}

${skill.tasks(portals)[lang]}

${ar ? 'أعد الرد بصيغة JSON صالحة فقط بهذه البنية، بدون أي نص خارجها:' : 'Reply with valid JSON only, in this exact shape, with no text outside it:'}
\`\`\`json
${SCHEMA}
\`\`\``;
}
