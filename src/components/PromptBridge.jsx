import React, { useState, useMemo, useEffect } from 'react';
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
import { buildSkillPrompt, importSkillReply } from '../skills';
import { AiReplyError } from '../skills/shared/aiResponse';
import { SKILL_TEXT } from '../skills/uiText';

const PREFERRED_AI_KEY = 'anubisland_pdrs_preferred_ai';

const AI_PROVIDERS = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    tag: { ar: 'الأشهر والأسرع', en: 'Most Popular' },
    url: 'https://chatgpt.com/',
    dot: 'bg-emerald-500',
    activeRing: 'border-emerald-500 bg-emerald-50/90 text-emerald-950 ring-1 ring-emerald-400',
    btnBg: 'bg-emerald-600 hover:bg-emerald-700',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    tag: { ar: 'قوي جداً بالعربية', en: 'Great in Arabic' },
    url: 'https://gemini.google.com/',
    dot: 'bg-sky-500',
    activeRing: 'border-sky-500 bg-sky-50/90 text-sky-950 ring-1 ring-sky-400',
    btnBg: 'bg-sky-600 hover:bg-sky-700',
  },
  {
    id: 'claude',
    name: 'Claude',
    tag: { ar: 'تحليل عميق ودقيق', en: 'Deep Reasoning' },
    url: 'https://claude.ai/',
    dot: 'bg-amber-500',
    activeRing: 'border-amber-500 bg-amber-50/90 text-amber-950 ring-1 ring-amber-400',
    btnBg: 'bg-amber-600 hover:bg-amber-700',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    tag: { ar: 'مجاني وتفكير عميق', en: 'Free Deep Think' },
    url: 'https://chat.deepseek.com/',
    dot: 'bg-indigo-500',
    activeRing: 'border-indigo-500 bg-indigo-50/90 text-indigo-950 ring-1 ring-indigo-400',
    btnBg: 'bg-indigo-600 hover:bg-indigo-700',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    tag: { ar: 'بحث بالإنترنت والمصادر', en: 'Live Web Research' },
    url: 'https://www.perplexity.ai/',
    dot: 'bg-teal-500',
    activeRing: 'border-teal-500 bg-teal-50/90 text-teal-950 ring-1 ring-teal-400',
    btnBg: 'bg-teal-600 hover:bg-teal-700',
  },
  {
    id: 'copilot',
    name: 'Microsoft Copilot',
    tag: { ar: 'مدمج مع Bing', en: 'Web-Connected' },
    url: 'https://copilot.microsoft.com/',
    dot: 'bg-blue-600',
    activeRing: 'border-blue-500 bg-blue-50/90 text-blue-950 ring-1 ring-blue-400',
    btnBg: 'bg-blue-600 hover:bg-blue-700',
  },
];

export default function PromptBridge({
  lang,
  categoryId,
  jurisdictionId,
  scenario,
  extraData,
  attachedFiles = [],
  scannerAnswers,
  skillSimulation, // set for skill-based cards: prompt and import come from the skill
  onBack,
  onImportedSimulation,
}) {
  const t = UI_TEXT[lang];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const category = getCategoryById(categoryId);
  const jurisdiction =
    JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];

  const [selectedAiId, setSelectedAiId] = useState(() => {
    try {
      return localStorage.getItem(PREFERRED_AI_KEY) || 'chatgpt';
    } catch {
      return 'chatgpt';
    }
  });
  const [copied, setCopied] = useState(false);
  const [promptMode, setPromptMode] = useState('interview'); // 'interview' | 'report'
  const [rawResponse, setRawResponse] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(PREFERRED_AI_KEY, selectedAiId);
    } catch {
      // ignore
    }
  }, [selectedAiId]);

  const selectedAi =
    AI_PROVIDERS.find((p) => p.id === selectedAiId) || AI_PROVIDERS[0];

  const effectiveAttachedNames = useMemo(() => {
    if (attachedFiles.length > 0) return attachedFiles.map((f) => f.name);
    if (Array.isArray(skillSimulation?.attachedFileNames) && skillSimulation.attachedFileNames.length > 0) {
      return skillSimulation.attachedFileNames;
    }
    return [];
  }, [attachedFiles, skillSimulation]);

  const generatedPrompt = useMemo(
    () =>
      skillSimulation
        ? buildSkillPrompt(skillSimulation, jurisdiction, lang, {
            extraData,
            attachedFileNames: effectiveAttachedNames,
          })
        : buildExternalAiPrompt({
            scenario,
            extraData,
            attachedFileNames: effectiveAttachedNames,
            categoryId,
            jurisdictionId,
            scannerAnswers,
            lang,
            mode: promptMode,
          }),
    [skillSimulation, jurisdiction, scenario, extraData, effectiveAttachedNames, categoryId, jurisdictionId, scannerAnswers, lang, promptMode]
  );

  const copyPromptText = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const el = document.getElementById('smart-prompt-preview');
      if (el) {
        el.select();
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    }
  };

  const handleCopyAndOpen = async () => {
    await copyPromptText();
    window.open(selectedAi.url, '_blank', 'noopener,noreferrer');
  };

  const handlePasteFromClipboard = async () => {
    setErrorMsg('');
    try {
      const text = await navigator.clipboard.readText();
      if (text) setRawResponse(text);
    } catch {
      // User can paste manually with Ctrl+V
    }
  };

  const handleImport = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (skillSimulation) {
      // Only reply problems get the user-facing hints; anything else is our bug, so log it.
      let merged;
      try {
        merged = importSkillReply(skillSimulation, rawResponse);
      } catch (err) {
        if (!(err instanceof AiReplyError)) console.error('Skill reply import failed', err);
        setErrorMsg(SKILL_TEXT[lang].errors[err instanceof AiReplyError ? err.code : 'INTERNAL']);
        return;
      }
      onImportedSimulation(merged);
      return;
    }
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

      {/* STEP 1: Choose Preferred AI + Copy & Launch */}
      <section className="pastel-slate rounded-3xl border p-5 shadow-xs sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-extrabold text-white">
            1
          </span>
          <h3 className="text-sm font-extrabold text-slate-900 sm:text-base">
            {t.bridgeStep1}
          </h3>
        </div>

        {/* Specialist Mode Switcher (Interview First vs. Direct Report) */}
        {!skillSimulation && (
          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPromptMode('interview')}
              className={`rounded-2xl border p-3 text-start transition ${
                promptMode === 'interview'
                  ? 'border-sky-500 bg-sky-50 text-sky-950 ring-1 ring-sky-400'
                  : 'border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
              }`}
            >
              <p className="text-xs font-extrabold sm:text-sm">
                {lang === 'ar'
                  ? '1. حوار مع خبير متخصص أولاً (موصى به)'
                  : '1. Specialist Interview First (Recommended)'}
              </p>
              <p className="mt-0.5 text-[11px] opacity-80">
                {lang === 'ar'
                  ? 'يقرأ قصتك ويسألك 4-5 أسئلة مخصصة لحالتك قبل التقرير'
                  : 'Reads your case and asks 4-5 tailored questions before the report'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPromptMode('report')}
              className={`rounded-2xl border p-3 text-start transition ${
                promptMode === 'report'
                  ? 'border-sky-500 bg-sky-50 text-sky-950 ring-1 ring-sky-400'
                  : 'border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
              }`}
            >
              <p className="text-xs font-extrabold sm:text-sm">
                {lang === 'ar' ? '2. تقرير لوحة الواقع الفوري (JSON)' : '2. Direct Reality Dashboard (JSON)'}
              </p>
              <p className="mt-0.5 text-[11px] opacity-80">
                {lang === 'ar'
                  ? 'يعطيك التقرير النهائي مباشرة للعرض في الكروت الملونة'
                  : 'Outputs the final structured JSON report right away'}
              </p>
            </button>
          </div>
        )}

        {/* AI Model Picker */}
        <p className="mb-2.5 text-xs font-bold text-slate-600">{t.bridgeChooseAi}</p>
        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {AI_PROVIDERS.map((ai) => {
            const isSelected = ai.id === selectedAiId;
            return (
              <button
                key={ai.id}
                type="button"
                onClick={() => setSelectedAiId(ai.id)}
                className={`flex flex-col items-start rounded-2xl border p-3 text-start transition ${
                  isSelected
                    ? ai.activeRing
                    : 'border-slate-200/90 bg-white/85 text-slate-700 hover:border-sky-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${ai.dot}`} />
                  <span className="text-xs font-extrabold sm:text-sm">{ai.name}</span>
                </div>
                <span className="mt-1 text-[11px] opacity-80">{ai.tag[lang]}</span>
              </button>
            );
          })}
        </div>

        {skillSimulation && (
          <p className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            {SKILL_TEXT[lang].privacy}
          </p>
        )}

        {/* Prompt Preview */}
        <textarea
          id="smart-prompt-preview"
          readOnly
          rows={6}
          value={generatedPrompt}
          className="w-full rounded-2xl border border-sky-200 bg-white/95 p-3.5 text-xs leading-relaxed text-slate-700 focus:outline-none"
        />

        {/* Reminder if user attached photos/PDFs */}
        {effectiveAttachedNames.length > 0 && (
          <div className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
            {lang === 'ar'
              ? `📎 تذكير مهم: لديك (${effectiveAttachedNames.length}) صور/ملفات مرفقة (${effectiveAttachedNames.join('، ')}). بعد فتح ${selectedAi.name} الصق البرومبت ثم ارفع نفس الصور عبر أيقونة المشبك 📎 ليقرأها الذكاء الاصطناعي.`
              : `📎 Reminder: You attached ${effectiveAttachedNames.length} file(s) (${effectiveAttachedNames.join(', ')}). Once ${selectedAi.name} opens, paste the prompt and upload those images/PDFs via the 📎 button.`}
          </div>
        )}

        {/* 1-Click Copy & Open Action */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleCopyAndOpen}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-xs font-bold text-white shadow-sm transition sm:text-sm ${selectedAi.btnBg}`}
          >
            <ExternalLink className="h-4 w-4" />
            <span>
              {t.bridgeCopyAndOpen} {selectedAi.name}
            </span>
          </button>

          <button
            type="button"
            onClick={copyPromptText}
            className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3.5 text-xs font-bold transition sm:text-sm ${
              copied
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? t.bridgeCopied : t.bridgeCopyBtn}</span>
          </button>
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
