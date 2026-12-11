import React, { useState, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Loader2,
  Wand2,
  Mic,
  MicOff,
  Paperclip,
  FileText,
  X,
  MessageSquarePlus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { JURISDICTIONS, UI_TEXT } from '../data/translations';
import { useVoiceInput } from '../hooks/useVoiceInput';

export default function ContextScanner({
  lang,
  categoryId,
  jurisdictionId,
  scenario,
  onScenarioChange,
  extraData,
  onExtraDataChange,
  attachedFiles = [],
  onAttachedFilesChange,
  isSimulating,
  onBack,
  onComplete,
  onOpenPromptBridge,
}) {
  const t = UI_TEXT[lang];
  const category = getCategoryById(categoryId);
  const jurisdiction =
    JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];
  const [answers, setAnswers] = useState({});
  const [showOptionalChecks, setShowOptionalChecks] = useState(false);
  const fileInputRef = useRef(null);
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const { isListening, isSupported, startListening } = useVoiceInput({
    lang,
    onTranscript: (spoken) => {
      onScenarioChange(scenario ? `${scenario} ${spoken}` : spoken);
    },
  });

  const handleSelectOption = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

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

  const collectOrderedAnswers = () =>
    category.questions
      .filter((q) => answers[q.id])
      .map((q) => ({
        ...answers[q.id],
        questionText: q.question[lang],
      }));

  const handleSubmit = () => {
    onComplete(collectOrderedAnswers());
  };

  const handleOpenBridge = () => {
    onOpenPromptBridge(collectOrderedAnswers());
  };

  if (isSimulating) {
    return (
      <div className="animate-fade-up mx-auto my-12 max-w-2xl rounded-3xl border border-sky-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
        <h2 className="mb-2 text-xl font-extrabold text-slate-900">
          {t.simulatingTitle}
        </h2>
        <p className="text-sm text-slate-600">{t.simulatingSub}</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <BackIcon className="h-4 w-4" />
        {t.backToHub}
      </button>

      {/* Top Category Banner */}
      <div className={`rounded-3xl border p-5 shadow-xs sm:p-6 ${category.pastelClass}`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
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

            <h2 className="text-lg font-extrabold text-slate-900 sm:text-2xl">
              {t.scannerTitle}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {t.scannerSubtitle}
            </p>
          </div>

          <img
            src={`./icons/cat-${category.id}.png`}
            alt={category.title[lang]}
            className="hidden h-16 w-16 shrink-0 rounded-2xl border border-white/80 bg-white/80 p-1.5 object-contain shadow-xs sm:block"
          />
        </div>
      </div>

      {/* Medical disclaimer if applicable */}
      {category.hasMedicalDisclaimer && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">{t.medicalDisclaimerTitle}</p>
            <p className="mt-0.5 leading-relaxed text-rose-800">
              {t.medicalDisclaimerBody}
            </p>
          </div>
        </div>
      )}

      {/* STEP 1: LISTEN FIRST — Full User Story & Voice Input */}
      <section className="rounded-3xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="case-story-input"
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
          id="case-story-input"
          rows={5}
          value={scenario}
          onChange={(e) => onScenarioChange(e.target.value)}
          placeholder={category.storyPrompt?.[lang] || t.inputPlaceholder}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100"
        />

        {/* STEP 2: Extra Data / Medical Reports / Contract Clauses / .txt Upload */}
        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="extra-data-input"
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
            id="extra-data-input"
            rows={3}
            value={extraData}
            onChange={(e) => onExtraDataChange(e.target.value)}
            placeholder={category.dataPrompt?.[lang] || ''}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 sm:text-sm"
          />
        </div>
      </section>

      {/* STEP 3: Optional Context Questions (Secondary & Collapsible) */}
      <section className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-2xs">
        <button
          type="button"
          onClick={() => setShowOptionalChecks((prev) => !prev)}
          className="flex w-full items-center justify-between gap-3 text-start"
        >
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
              {t.optionalChecksTitle}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">{t.optionalChecksSub}</p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            {showOptionalChecks ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </span>
        </button>

        {showOptionalChecks && (
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
            {category.questions.map((q, idx) => {
              const selected = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4"
                >
                  <div className="mb-3 flex items-start gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-xs font-extrabold text-sky-800">
                      {idx + 1}
                    </span>
                    <h4 className="text-xs font-bold leading-snug text-slate-900 sm:text-sm">
                      {q.question[lang]}
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selected === opt;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => handleSelectOption(q.id, opt)}
                          className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-start text-xs font-semibold transition ${
                            isChosen
                              ? 'border-sky-500 bg-sky-50 text-sky-950 ring-1 ring-sky-400'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300'
                          }`}
                        >
                          <span>{opt.label[lang]}</span>
                          {isChosen && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Primary Action Bar */}
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={handleSubmit}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-xs font-bold text-slate-800 shadow-2xs transition hover:bg-slate-50 sm:text-sm"
        >
          <Sparkles className="h-4 w-4 text-sky-600" />
          {t.runQuickLocal}
        </button>

        <button
          type="button"
          onClick={handleOpenBridge}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0d2b57] to-[#1a4b8c] px-6 py-3.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 sm:flex-initial sm:text-sm"
        >
          <Wand2 className="h-4 w-4 text-amber-300" />
          {t.runDeepAiBridge}
        </button>
      </div>
    </div>
  );
}
