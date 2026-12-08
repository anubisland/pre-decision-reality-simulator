import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
} from 'lucide-react';
import { UI_TEXT } from '../data/translations';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { analyzeNegotiationNotes } from '../services/simulatorEngine';

export default function NegotiationCopilot({ lang, simulation, onUpdateSimulation }) {
  const t = UI_TEXT[lang];
  const [notes, setNotes] = useState(simulation.copilotAnalysis?.notes || '');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const { isListening, isSupported, startListening } = useVoiceInput({
    lang,
    onTranscript: (spoken) => {
      setNotes((prev) => (prev ? `${prev} ${spoken}` : spoken));
    },
  });

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!notes.trim()) return;
    setIsAnalyzing(true);
    try {
      const baseScore = simulation.initialRiskScore ?? simulation.riskScore;
      const result = await analyzeNegotiationNotes({
        notes,
        currentRiskScore: baseScore,
        categoryId: simulation.categoryId,
      });
      onUpdateSimulation({
        ...simulation,
        riskScore: result.newRiskScore,
        copilotAnalysis: result,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analysis = simulation.copilotAnalysis;

  return (
    <div className="animate-fade-up space-y-6">
      <div className="pastel-lavender rounded-3xl border p-6 shadow-xs sm:p-7">
        <div className="mb-4">
          <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl">
            {t.copilotTitle}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {t.copilotSubtitle}
          </p>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="relative">
            <textarea
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.copilotPlaceholder}
              className="w-full rounded-2xl border border-violet-200 bg-white/95 p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-200"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {isSupported ? (
              <button
                type="button"
                onClick={startListening}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                  isListening
                    ? 'animate-pulse border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-violet-200 bg-white text-violet-800 hover:bg-violet-50'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                {isListening ? t.voiceListening : t.voiceStart}
              </button>
            ) : (
              <span className="text-xs text-slate-500">{t.voiceUnsupported}</span>
            )}

            <button
              type="submit"
              disabled={isAnalyzing || !notes.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 text-amber-300" />
              )}
              {t.analyzeAnswers}
            </button>
          </div>
        </form>
      </div>

      {/* Analysis Result */}
      {analysis && (
        <div className="animate-fade-up rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h4 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {t.copilotResultTitle}
              </h4>
              <p className="text-xs text-slate-500">
                {new Date(analysis.analyzedAt).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-center">
                <p className="text-[11px] font-semibold text-slate-500">{t.updatedRisk}</p>
                <p className="text-2xl font-black text-slate-900">{analysis.newRiskScore}%</p>
              </div>

              <div
                className={`flex items-center gap-1 rounded-2xl border px-3.5 py-2 text-sm font-extrabold ${
                  analysis.delta > 0
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : analysis.delta < 0
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                {analysis.delta > 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : analysis.delta < 0 ? (
                  <TrendingDown className="h-4 w-4" />
                ) : null}
                <span>
                  {analysis.delta > 0 ? `+${analysis.delta}%` : `${analysis.delta}%`}
                </span>
              </div>
            </div>
          </div>

          {/* Detected Tactics */}
          <div className="mb-5">
            <h5 className="mb-3 text-xs font-extrabold uppercase tracking-wide text-slate-500">
              {t.tacticsDetected}
            </h5>
            {analysis.tactics.length > 0 ? (
              <div className="space-y-2.5">
                {analysis.tactics.map((tac) => (
                  <div
                    key={tac.id}
                    className={`flex items-start gap-3 rounded-2xl border p-3.5 ${
                      tac.severity === 'red'
                        ? 'border-rose-200 bg-rose-50/70 text-rose-950'
                        : tac.severity === 'amber'
                        ? 'border-amber-200 bg-amber-50/70 text-amber-950'
                        : 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                    }`}
                  >
                    {tac.severity === 'red' ? (
                      <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    ) : tac.severity === 'amber' ? (
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    )}
                    <div>
                      <p className="text-sm font-bold">{tac.label[lang]}</p>
                      <p className="mt-0.5 text-xs leading-relaxed opacity-85">
                        {tac.explanation[lang]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
                {t.noTactics}
              </p>
            )}
          </div>

          {/* Immediate Advice */}
          <div className="pastel-mint rounded-2xl border p-4">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              {t.copilotAdvice}
            </div>
            <p className="text-sm font-semibold leading-relaxed text-emerald-950">
              {analysis.advice[lang]}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
