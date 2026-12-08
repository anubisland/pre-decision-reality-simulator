import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  ExternalLink,
  ClipboardPaste,
  Sparkles,
  AlertCircle,
  Wand2,
} from 'lucide-react';
import { UI_TEXT, JURISDICTIONS } from '../data/translations';
import { getCategoryById } from '../data/categories';
import {
  buildExternalAiPrompt,
  parseExternalAiResponse,
} from '../services/simulatorEngine';

const AI_PROVIDERS = [
  {
    name: 'ChatGPT',
    url: 'https://chatgpt.com/',
    bg: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  {
    name: 'Google Gemini',
    url: 'https://gemini.google.com/',
    bg: 'bg-sky-600 hover:bg-sky-700 text-white',
  },
  {
    name: 'Claude',
    url: 'https://claude.ai/',
    bg: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
];

export default function PromptBridge({
  lang,
  categoryId,
  jurisdictionId,
  scenario,
  scannerAnswers,
  onBack,
  onImportedSimulation,
}) {
  const t = UI_TEXT[lang];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const category = getCategoryById(categoryId);
  const jurisdiction =
    JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];

  const [copied, setCopied] = useState(false);
  const [rawResponse, setRawResponse] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const generatedPrompt = useMemo(
    () =>
      buildExternalAiPrompt({
        scenario,
        categoryId,
        jurisdictionId,
        scannerAnswers,
        lang,
      }),
    [scenario, categoryId, jurisdictionId, scannerAnswers, lang]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback selection copy
      const el = document.getElementById('smart-prompt-preview');
      if (el) {
        el.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    }
  };

  const handlePasteFromClipboard = async () => {
    setErrorMsg('');
    try {
      const text = await navigator.clipboard.readText();
      if (text) setRawResponse(text);
    } catch {
      // Browser may block programmatic paste without permission; user can Ctrl+V directly
    }
  };

  const handleImport = (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const simulation = parseExternalAiResponse({
        rawText: rawResponse,
        scenario,
        categoryId,
        jurisdictionId,
      });
      onImportedSimulation(simulation);
    } catch {
      setErrorMsg(t.bridgeParseError);
    }
  };

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <BackIcon className="h-4 w-4" />
        {t.bridgeBackToScanner}
      </button>

      {/* Header Banner */}
      <div className="pastel-lavender rounded-3xl border p-6 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-violet-900 shadow-2xs">
            <Wand2 className="h-3.5 w-3.5 text-violet-600" />
            {t.bridgeBadge}
          </span>
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
            {category.title[lang]}
          </span>
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
            {jurisdiction.flag} {jurisdiction[lang]}
          </span>
        </div>

        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {t.bridgeTitle}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
          {t.bridgeSubtitle}
        </p>
      </div>

      {/* STEP 1: Copy Generated Prompt & Launch AI */}
      <section className="pastel-slate rounded-3xl border p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-extrabold text-white">
            1
          </span>
          <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
            {t.bridgeStep1}
          </h3>
        </div>

        <textarea
          id="smart-prompt-preview"
          readOnly
          rows={7}
          value={generatedPrompt}
          className="w-full rounded-2xl border border-sky-200 bg-white/95 p-3.5 text-xs leading-relaxed text-slate-700 focus:outline-none"
        />

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleCopyPrompt}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold shadow-xs transition sm:text-sm ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-white hover:bg-sky-800'
            }`}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? t.bridgeCopied : t.bridgeCopyBtn}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">
              {t.bridgeOpenIn}
            </span>
            {AI_PROVIDERS.map((ai) => (
              <a
                key={ai.name}
                href={ai.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold shadow-2xs transition ${ai.bg}`}
              >
                <span>{ai.name}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* STEP 2: Paste AI Response Back */}
      <section className="pastel-mint rounded-3xl border p-5 shadow-xs sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white">
              2
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
              {t.bridgeStep2}
            </h3>
          </div>

          <button
            type="button"
            onClick={handlePasteFromClipboard}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            <span>{t.bridgePasteFromClip}</span>
          </button>
        </div>

        <form onSubmit={handleImport} className="space-y-4">
          <textarea
            rows={7}
            value={rawResponse}
            onChange={(e) => {
              setRawResponse(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={t.bridgePastePlaceholder}
            dir="auto"
            className="w-full rounded-2xl border border-emerald-200 bg-white/95 p-4 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200 sm:text-sm"
          />

          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!rawResponse.trim()}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>{t.bridgeBuildBtn}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
