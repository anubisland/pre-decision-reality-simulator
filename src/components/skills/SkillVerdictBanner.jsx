import React from 'react';
import { Wand2, Bot, CheckCircle2, AlertTriangle } from 'lucide-react';
import { SKILL_TEXT, STATUS_STYLE } from '../../skills/uiText';

/** Shown at the top of the dashboard for skill-based cards: the verdict word and the AI second opinion. */
export default function SkillVerdictBanner({ lang, report, onAskSecondOpinion }) {
  const s = SKILL_TEXT[lang];
  const ai = report.aiOpinion;

  return (
    <section className="space-y-3">
      <div className={`flex flex-col gap-3 rounded-3xl border-2 p-5 sm:flex-row sm:items-center sm:justify-between ${STATUS_STYLE[report.status]}`}>
        <div>
          <p className="text-2xl font-extrabold sm:text-3xl">{report.statusLabel?.[lang] ?? s.status[report.status]}</p>
          <p className="mt-1 text-xs font-semibold opacity-80">#{report.caseId}</p>
        </div>
      </div>

      {/* The free second opinion: its own card with the three steps, so it is not missed */}
      {!ai && onAskSecondOpinion && (
        <div className="no-print pastel-lavender flex flex-col gap-4 rounded-3xl border-2 border-violet-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-base font-extrabold text-violet-950">
              <Bot className="h-5 w-5 text-violet-700" /> {s.secondOpinionTitle}
            </p>
            <ol className="mt-2 list-decimal space-y-0.5 ps-5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {s.secondOpinionSteps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>
          <button
            type="button"
            onClick={onAskSecondOpinion}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0d2b57] to-[#1a4b8c] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
          >
            <Wand2 className="h-4 w-4 text-amber-300" />
            {s.askSecondOpinion}
          </button>
        </div>
      )}

      {ai && (
        <div className="pastel-lavender rounded-3xl border p-5 text-sm text-slate-800">
          <p className="mb-2 inline-flex items-center gap-1.5 font-extrabold text-violet-900">
            <Bot className="h-4 w-4" /> {s.aiOpinionTitle}
          </p>
          <p className="flex items-start gap-1.5 font-semibold">
            {ai.agreesWithVerdict === true ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            )}
            <span>
              {ai.agreesWithVerdict === true ? s.aiAgrees : ai.agreesWithVerdict === false ? s.aiDisagrees : s.aiUnclear}
            </span>
          </p>
          {ai.challenge && <p className="mt-2 leading-relaxed" dir="auto">{ai.challenge}</p>}
          {ai.contractReview && (
            <div className="mt-3">
              <p className="font-bold">{s.aiContract}</p>
              <p className="leading-relaxed" dir="auto">{ai.contractReview}</p>
            </div>
          )}
          {ai.rulesToReverify.length > 0 && (
            <div className="mt-3">
              <p className="font-bold">{s.aiReverify}</p>
              <ul className="list-disc ps-5" dir="auto">
                {ai.rulesToReverify.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
