import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Loader2,
  Wand2,
} from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { JURISDICTIONS, UI_TEXT } from '../data/translations';

export default function ContextScanner({
  lang,
  categoryId,
  jurisdictionId,
  scenario,
  isSimulating,
  onBack,
  onComplete,
  onOpenPromptBridge,
}) {
  const t = UI_TEXT[lang];
  const category = getCategoryById(categoryId);
  const jurisdiction = JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];
  const [answers, setAnswers] = useState({});
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = category.questions.length;
  const progressPct = Math.round((answeredCount / totalQuestions) * 100);

  const handleSelectOption = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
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
    <div className="animate-fade-up mx-auto max-w-3xl">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <BackIcon className="h-4 w-4" />
        {t.backToHub}
      </button>

      {/* Summary Banner */}
      <div className={`mb-6 rounded-3xl border p-6 shadow-xs ${category.pastelClass}`}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-800 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-sky-600" />
              {t.scannerBadge}
            </span>
            <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
              {category.title[lang]}
            </span>
            <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
              {jurisdiction.flag} {jurisdiction[lang]}
            </span>
          </div>
          <img
            src={`./icons/cat-${category.id}.png`}
            alt={category.title[lang]}
            className="hidden h-16 w-16 shrink-0 rounded-2xl border border-white/80 bg-white/75 p-1.5 object-contain shadow-xs sm:block"
          />
        </div>

        <h2 className="mb-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">
          {t.scannerTitle}
        </h2>
        <p className="text-sm text-slate-700">{t.scannerSubtitle}</p>

        {scenario && (
          <div className="mt-4 rounded-2xl border border-slate-900/10 bg-white/80 p-3.5 text-sm text-slate-800">
            “{scenario}”
          </div>
        )}

        {/* Progress bar */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>
              {answeredCount} {t.of} {totalQuestions}
            </span>
            <span>{progressPct}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/80">
            <div
              className="h-full rounded-full bg-sky-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Medical disclaimer if applicable */}
      {category.hasMedicalDisclaimer && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">{t.medicalDisclaimerTitle}</p>
            <p className="mt-0.5 leading-relaxed text-rose-800">{t.medicalDisclaimerBody}</p>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {category.questions.map((q, idx) => {
          const selected = answers[q.id];
          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="mb-3.5 flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-xs font-extrabold text-sky-800">
                  {idx + 1}
                </span>
                <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
                  {q.question[lang]}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {q.options.map((opt, optIdx) => {
                  const isChosen = selected === opt;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt)}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-3.5 text-start text-xs font-semibold transition sm:text-sm ${
                        isChosen
                          ? 'border-sky-500 bg-sky-50 text-sky-950 ring-1 ring-sky-400'
                          : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-sky-300 hover:bg-white'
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

      {/* Actions */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => onComplete([])}
          className="text-xs font-semibold text-slate-500 underline-offset-4 hover:text-slate-800 hover:underline sm:text-sm"
        >
          {t.skipScanner}
        </button>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-800 shadow-2xs transition hover:bg-slate-50 sm:text-sm"
          >
            <Sparkles className="h-4 w-4 text-sky-600" />
            {t.runQuickLocal}
          </button>

          <button
            type="button"
            onClick={handleOpenBridge}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0d2b57] to-[#1a4b8c] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 sm:text-sm"
          >
            <Wand2 className="h-4 w-4 text-amber-300" />
            {t.runDeepAiBridge}
          </button>
        </div>
      </div>
    </div>
  );
}
