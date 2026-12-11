import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Scale,
  ShieldAlert,
  Mic,
  MicOff,
  Wand2,
  MessageSquarePlus,
  ChevronDown,
  ChevronUp,
  Paperclip,
  FileText,
  X,
} from 'lucide-react';
import { getCategoryById } from '../../data/categories';
import { JURISDICTIONS, UI_TEXT } from '../../data/translations';
import { getSkill } from '../../skills';
import { SKILL_TEXT } from '../../skills/uiText';
import { useVoiceInput } from '../../hooks/useVoiceInput';

function ChoiceInput({ q, value, lang, onChange }) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {q.options.map((opt) => {
        const isChosen = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-start text-xs font-semibold transition sm:text-sm ${
              isChosen
                ? 'border-sky-500 bg-sky-50 text-sky-950 ring-1 ring-sky-400'
                : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-sky-300 hover:bg-white'
            }`}
          >
            <span>{opt.label[lang]}</span>
            {isChosen && <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600" />}
          </button>
        );
      })}
    </div>
  );
}

function NumberInput({ value, placeholder, onChange }) {
  return (
    <input
      type="number"
      inputMode="decimal"
      min="0"
      dir="ltr"
      value={value ?? ''}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-sm text-slate-900 focus:border-sky-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 sm:max-w-xs"
    />
  );
}

export default function SkillIntake({
  lang,
  categoryId,
  jurisdictionId,
  scenario,
  onScenarioChange,
  extraData,
  onExtraDataChange,
  attachedFiles = [],
  onAttachedFilesChange,
  onBack,
  onComplete,
  onDirectPromptBridge,
}) {
  const t = UI_TEXT[lang];
  const s = SKILL_TEXT[lang];
  const skill = getSkill(categoryId);
  const category = getCategoryById(categoryId);
  const jurisdiction =
    JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const [answers, setAnswers] = useState({});
  const [showChecklist, setShowChecklist] = useState(false);
  const fileInputRef = useRef(null);

  const { isListening, isSupported, startListening } = useVoiceInput({
    lang,
    onTranscript: (spoken) => {
      if (onScenarioChange) {
        onScenarioChange(scenario ? `${scenario} ${spoken}` : spoken);
      }
    },
  });

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newMedia = [];
    for (const file of files) {
      const isText =
        file.type.startsWith('text/') || /\.(txt|md|csv)$/i.test(file.name);
      if (isText && onExtraDataChange) {
        const reader = new FileReader();
        reader.onload = () => {
          const content = typeof reader.result === 'string' ? reader.result : '';
          if (content.trim()) {
            onExtraDataChange((prev) =>
              prev ? `${prev}\n\n--- ${file.name} ---\n${content}` : content
            );
          }
        };
        reader.readAsText(file);
      } else {
        const isImage = file.type.startsWith('image/');
        newMedia.push({
          id: `${file.name}_${file.size}_${Date.now()}_${Math.random()}`,
          name: file.name,
          isImage,
          previewUrl: isImage ? URL.createObjectURL(file) : null,
        });
      }
    }

    if (newMedia.length > 0 && onAttachedFilesChange) {
      onAttachedFilesChange([...attachedFiles, ...newMedia]);
    }
    e.target.value = '';
  };

  const handleRemoveFile = (id) => {
    if (!onAttachedFilesChange) return;
    onAttachedFilesChange(attachedFiles.filter((f) => f.id !== id));
  };

  const visible = useMemo(
    () => skill.visibleQuestions(answers, jurisdictionId),
    [skill, answers, jurisdictionId]
  );
  const missingEssential = visible.filter(
    (q) => q.blocking && (answers[q.id] === undefined || answers[q.id] === '')
  ).length;
  const setAnswer = (id, value) => setAnswers((prev) => ({ ...prev, [id]: value }));

  return (
    <div className="animate-fade-up mx-auto max-w-3xl">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <BackIcon className="h-4 w-4" />
        {t.backToHub}
      </button>

      {/* Header Banner */}
      <div className={`mb-6 rounded-3xl border p-6 shadow-xs ${category.pastelClass}`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-800 shadow-2xs">
                <MessageSquarePlus className="h-3.5 w-3.5 text-sky-600" />
                {t.scannerBadge}
              </span>
              <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
                {category.title[lang]}
              </span>
              <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
                {jurisdiction.flag} {jurisdiction[lang]}
              </span>
            </div>
            <h2 className="mb-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {skill.title[lang]}
            </h2>
            <p className="text-sm text-slate-700">{t.scannerSubtitle}</p>
          </div>
          <img
            src={`./icons/cat-${category.id}.png`}
            alt={category.title[lang]}
            className="hidden h-16 w-16 shrink-0 rounded-2xl border border-white/80 bg-white/80 p-1.5 object-contain shadow-xs sm:block"
          />
        </div>
      </div>

      {category.hasMedicalDisclaimer && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">{t.medicalDisclaimerTitle}</p>
            <p className="mt-0.5 leading-relaxed text-rose-800">{t.medicalDisclaimerBody}</p>
          </div>
        </div>
      )}

      {/* LISTEN FIRST: Always let the user explain their exact case & attach reports first */}
      <section className="mb-6 rounded-3xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="skill-story-input"
            className="text-sm font-extrabold text-slate-900 sm:text-base"
          >
            {t.caseStoryLabel}
          </label>
          {isSupported && (
            <button
              type="button"
              onClick={startListening}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                isListening
                  ? 'animate-pulse border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
              }`}
            >
              {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              <span>{isListening ? t.voiceListening : t.voiceStart}</span>
            </button>
          )}
        </div>

        <textarea
          id="skill-story-input"
          rows={4}
          value={scenario || ''}
          onChange={(e) => onScenarioChange?.(e.target.value)}
          placeholder={category.storyPrompt?.[lang] || t.inputPlaceholder}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100"
        />

        {/* Extra Data / Reports / .txt Upload */}
        <div className="mt-4 border-t border-slate-100 pt-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="skill-extra-data"
              className="text-xs font-extrabold text-slate-800 sm:text-sm"
            >
              {t.extraDataLabel}
            </label>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.txt,.md,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 transition hover:bg-sky-100"
              >
                <Paperclip className="h-3.5 w-3.5 text-sky-600" />
                <span>
                  {lang === 'ar'
                    ? 'إرفاق صور (أشعة / تقارير / مستندات) أو PDF'
                    : 'Attach Photos (Scans / Reports / Docs) or PDF'}
                </span>
              </button>
            </div>
          </div>

          {attachedFiles.length > 0 && (
            <div className="mb-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="flex flex-wrap gap-2">
                {attachedFiles.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs"
                  >
                    {f.isImage && f.previewUrl ? (
                      <img
                        src={f.previewUrl}
                        alt={f.name}
                        className="h-8 w-8 rounded-lg object-cover"
                      />
                    ) : (
                      <FileText className="h-5 w-5 text-amber-600" />
                    )}
                    <span className="max-w-[140px] truncate">{f.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(f.id)}
                      className="rounded-full p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Remove"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[11px] font-medium text-amber-900">
                {lang === 'ar'
                  ? 'تم تسجيل مرفقاتك في البرومبت تلقائياً — وعند فتح ChatGPT أو Gemini ارفع هذه الصور هناك عبر أيقونة المشبك 📎 ليقرأها الذكاء الاصطناعي بدقة مع قصتك.'
                  : 'Your attachments are noted in the prompt — once ChatGPT or Gemini opens, upload these same images/PDFs via the 📎 icon so the AI reads them directly.'}
              </p>
            </div>
          )}

          <textarea
            id="skill-extra-data"
            rows={3}
            value={extraData || ''}
            onChange={(e) => onExtraDataChange?.(e.target.value)}
            placeholder={category.dataPrompt?.[lang] || ''}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 sm:text-sm"
          />
        </div>

        {/* Immediate Specialist AI Action right under the story box */}
        {onDirectPromptBridge && (
          <div className="mt-5 flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-sky-200/80 bg-sky-50/70 p-4 sm:flex-row sm:items-center">
            <p className="text-xs font-semibold text-sky-950">
              {lang === 'ar'
                ? 'هل كتبت حالتك؟ ابدأ الحوار فوراً مع خبير متخصص مخصص لمجالك دون تعبئة قوائم طويلة:'
                : 'Done describing your case? Start a tailored specialist consultation right away:'}
            </p>
            <button
              type="button"
              onClick={() => onDirectPromptBridge(answers)}
              disabled={!scenario?.trim() && !extraData?.trim() && attachedFiles.length === 0 && !answers.subtype}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0d2b57] to-[#1a4b8c] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <Wand2 className="h-4 w-4 text-amber-300" />
              {t.runDeepAiBridge}
            </button>
          </div>
        )}
      </section>

      {/* Collapsible Structured Readiness Checklist (Optional) */}
      <div className="mb-6 rounded-3xl border border-slate-200 bg-white/95 p-5 shadow-2xs">
        <button
          type="button"
          onClick={() => setShowChecklist((prev) => !prev)}
          className="flex w-full items-center justify-between gap-3 text-start"
        >
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
              {lang === 'ar'
                ? 'أو استخدم قائمة الفحص والحاسبات السريعة (اختياري)'
                : 'Or use the structured readiness & calculator checklist (optional)'}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {lang === 'ar'
                ? 'فحص سريع بالقواعد والحاسبات المدمجة داخل البرنامج بدون ذكاء اصطناعي خارجي.'
                : 'Instant built-in rule and calculator check without an external AI.'}
            </p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            {showChecklist ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        </button>

        {showChecklist && (
          <div className="mt-5 space-y-6 border-t border-slate-100 pt-5">
            {Object.entries(skill.groups).map(([groupId, groupTitle]) => {
              const qs = visible.filter((q) => q.group === groupId);
              if (!qs.length) return null;
              return (
                <section key={groupId} className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-800">{groupTitle[lang]}</h3>
                  {qs.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4 shadow-2xs"
                    >
                      <p className="mb-3 text-sm font-bold leading-snug text-slate-900">
                        {q.question[lang]}{' '}
                        {q.blocking && <span className="text-rose-600">{s.required}</span>}
                      </p>
                      {q.type === 'choice' ? (
                        <>
                          <ChoiceInput
                            q={q}
                            value={answers[q.id]}
                            lang={lang}
                            onChange={(v) => setAnswer(q.id, v)}
                          />
                          {q.options.find((o) => o.value === answers[q.id])?.alert && (
                            <div
                              role="alert"
                              className="mt-3 rounded-2xl border-2 border-rose-400 bg-rose-50 p-4 text-sm font-bold leading-relaxed text-rose-900"
                            >
                              {q.options.find((o) => o.value === answers[q.id]).alert[lang]}
                            </div>
                          )}
                        </>
                      ) : (
                        <NumberInput
                          value={answers[q.id]}
                          placeholder={s.numberPlaceholder}
                          onChange={(v) => setAnswer(q.id, v)}
                        />
                      )}
                    </div>
                  ))}
                </section>
              );
            })}

            <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center">
              <span
                className={`text-xs font-bold ${
                  missingEssential ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {missingEssential ? s.missingCount(missingEssential) : s.allEssentialDone}
              </span>

              <button
                type="button"
                onClick={() => onComplete(answers)}
                disabled={!answers.subtype}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
              >
                <Scale className="h-4 w-4 text-amber-300" />
                {s.showVerdict}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
