import React from 'react';
import {
  Wand2,
  Bot,
  CheckCircle2,
  AlertTriangle,
  Scale,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { SKILL_TEXT, STATUS_STYLE } from '../../skills/uiText';
import { synthesizeOpinions } from '../../skills/shared/verdictSynthesis';

const SYNTHESIS_TONE = {
  rose: 'border-rose-300 bg-gradient-to-br from-rose-50 to-orange-50 text-rose-950',
  amber: 'border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50 text-amber-950',
  emerald: 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-950',
};

/**
 * Shown at the top of the dashboard for skill-based cards:
 * - Stage 1: Opinion #1 (Built-in Expert Tool) + invitation for Opinion #2 (External AI)
 * - Stage 2 (once AI reply imported): Side-by-side Opinion #1 + Opinion #2 + "Combined Verdict" (محصلة الرأيين)
 */
export default function SkillVerdictBanner({ lang, report, onAskSecondOpinion }) {
  const s = SKILL_TEXT[lang];
  const ai = report.aiOpinion;
  const synthesis = synthesizeOpinions(report);
  const opinion1Label = report.statusLabel?.[lang] ?? s.status[report.status];

  return (
    <section className="space-y-4">
      {/* COMBINED FINAL VERDICT (محصلة الرأيين) — shown prominently once BOTH opinions exist */}
      {synthesis && (
        <div
          className={`rounded-3xl border-2 p-5 shadow-sm sm:p-6 ${
            SYNTHESIS_TONE[synthesis.tone] || SYNTHESIS_TONE.amber
          }`}
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-extrabold text-slate-900 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {lang === 'ar'
                ? 'محصلة الرأيين (القرار النهائي الموحّد)'
                : 'Combined Verdict (Opinion #1 + Opinion #2)'}
            </span>
            <span className="text-xs font-bold opacity-75">#{report.caseId}</span>
          </div>
          <h2 className="text-lg font-extrabold leading-snug sm:text-2xl">
            {synthesis.headline[lang]}
          </h2>
          <p className="mt-2 text-xs leading-relaxed opacity-90 sm:text-sm">
            {synthesis.summary[lang]}
          </p>
        </div>
      )}

      {/* OPINION #1 vs OPINION #2 Grid */}
      <div className={`grid grid-cols-1 gap-4 ${ai ? 'md:grid-cols-2' : ''}`}>
        {/* OPINION #1: Built-in Expert Tool */}
        <div
          className={`rounded-3xl border-2 p-5 shadow-2xs ${STATUS_STYLE[report.status]}`}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-extrabold text-slate-900">
              <Scale className="h-3.5 w-3.5 text-sky-700" />
              {lang === 'ar'
                ? 'الرأي الأول — الأداة الخبيرة داخل البرنامج'
                : 'Opinion #1 — Built-In Expert Tool'}
            </span>
            {!ai && <span className="text-xs font-semibold opacity-75">#{report.caseId}</span>}
          </div>

          <p className="text-2xl font-extrabold sm:text-3xl">{opinion1Label}</p>

          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
            {report.redLines?.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-rose-800">
                <ShieldAlert className="h-3.5 w-3.5" />
                {lang === 'ar'
                  ? `${report.redLines.length} خطوط حمراء`
                  : `${report.redLines.length} red line(s)`}
              </span>
            )}
            {report.yellowFlags?.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5" />
                {lang === 'ar'
                  ? `${report.yellowFlags.length} شروط وتحذيرات`
                  : `${report.yellowFlags.length} condition(s)`}
              </span>
            )}
            {report.missing?.length > 0 && (
              <span className="rounded-lg bg-white/80 px-2.5 py-1 text-slate-700">
                {lang === 'ar'
                  ? `${report.missing.length} بيانات ناقصة`
                  : `${report.missing.length} missing item(s)`}
              </span>
            )}
          </div>
        </div>

        {/* OPINION #2: External AI Second Opinion (once imported) */}
        {ai && (
          <div className="pastel-lavender rounded-3xl border-2 border-violet-200 p-5 text-sm text-slate-800 shadow-2xs">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-900">
                <Bot className="h-3.5 w-3.5 text-violet-700" />
                {lang === 'ar'
                  ? 'الرأي الثاني — الذكاء الاصطناعي'
                  : 'Opinion #2 — AI Second Opinion'}
              </span>
            </div>

            <p className="flex items-start gap-1.5 font-bold text-slate-900">
              {ai.agreesWithVerdict === true ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              )}
              <span>
                {ai.agreesWithVerdict === true
                  ? s.aiAgrees
                  : ai.agreesWithVerdict === false
                  ? s.aiDisagrees
                  : s.aiUnclear}
              </span>
            </p>

            {ai.challenge && (
              <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm" dir="auto">
                {ai.challenge}
              </p>
            )}

            {ai.contractReview && (
              <div className="mt-3 rounded-xl bg-white/75 p-3 text-xs">
                <p className="font-bold text-violet-900">{s.aiContract}</p>
                <p className="mt-0.5 leading-relaxed text-slate-700" dir="auto">
                  {ai.contractReview}
                </p>
              </div>
            )}

            {ai.rulesToReverify?.length > 0 && (
              <div className="mt-3 text-xs">
                <p className="font-bold text-violet-900">{s.aiReverify}</p>
                <ul className="mt-1 list-disc space-y-0.5 ps-5 text-slate-700" dir="auto">
                  {ai.rulesToReverify.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Optional Second Opinion Callout (before AI opinion is imported) */}
      {!ai && onAskSecondOpinion && (
        <div className="no-print pastel-lavender flex flex-col gap-4 rounded-3xl border-2 border-violet-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-base font-extrabold text-violet-950">
              <Bot className="h-5 w-5 text-violet-700" />
              {lang === 'ar'
                ? 'هل تريد رأياً ثانياً من الذكاء الاصطناعي للمقارنة والخروج بمحصلة الرأيين؟'
                : 'Want an AI Second Opinion to compare and build a Combined Verdict?'}
            </p>
            <ol className="mt-2 list-decimal space-y-0.5 ps-5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {s.secondOpinionSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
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
    </section>
  );
}
