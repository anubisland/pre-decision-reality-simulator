import React, { useState } from 'react';
import {
  AlertTriangle,
  HelpCircle,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Bookmark,
  BookmarkCheck,
  RotateCcw,
  MessageSquareText,
  Share2,
  LayoutDashboard,
  ShieldAlert,
  Sparkles,
  Scale,
  Wand2,
} from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { JURISDICTIONS, UI_TEXT } from '../data/translations';
import NegotiationCopilot from './NegotiationCopilot';
import ShareableRiskCard from './ShareableRiskCard';
import SkillVerdictBanner from './skills/SkillVerdictBanner';
import { SKILL_TEXT } from '../skills/uiText';

function getRiskMeta(score, t) {
  if (score < 38) {
    return {
      label: t.riskLow,
      color: '#10b981',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };
  }
  if (score < 62) {
    return {
      label: t.riskMedium,
      color: '#f59e0b',
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
    };
  }
  if (score < 80) {
    return {
      label: t.riskHigh,
      color: '#f97316',
      badge: 'bg-orange-100 text-orange-900 border-orange-200',
    };
  }
  return {
    label: t.riskCritical,
    color: '#ef4444',
    badge: 'bg-rose-100 text-rose-900 border-rose-200',
  };
}

function RiskGauge({ score, color }) {
  const radius = 64;
  const circumference = Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg viewBox="0 0 160 95" className="w-44 sm:w-48">
        <path
          d="M 16 80 A 64 64 0 0 1 144 80"
          fill="none"
          stroke="#dbe6f2"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M 16 80 A 64 64 0 0 1 144 80"
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.7s ease-out, stroke 0.4s ease' }}
        />
      </svg>
      <div className="-mt-10 text-center">
        <span className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
          {clamped}%
        </span>
      </div>
    </div>
  );
}

export default function RealityDashboard({
  lang,
  simulation,
  isSaved,
  onSave,
  onNewDecision,
  onUpdateSimulation,
  onOpenPromptBridge,
}) {
  const t = UI_TEXT[lang];
  const [activeTab, setActiveTab] = useState('dashboard');
  const [checkedQuestions, setCheckedQuestions] = useState({});

  const category = getCategoryById(simulation.categoryId);
  const jurisdiction =
    JURISDICTIONS.find((j) => j.id === simulation.jurisdictionId) || JURISDICTIONS[0];
  const riskMeta = getRiskMeta(simulation.riskScore, t);

  const toggleQuestion = (idx) => {
    setCheckedQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Top Action Bar */}
      <div className="no-print flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${category.badgeBg}`}>
            {category.title[lang]}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
            {jurisdiction.flag} {t.jurisdictionBadge} {jurisdiction[lang]}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-800">
            <Sparkles className="h-3 w-3" />
            {simulation.engineMode === 'skill'
              ? SKILL_TEXT[lang].engineSkill
              : simulation.engineMode === 'skill_ai'
              ? SKILL_TEXT[lang].engineSkillAi
              : simulation.engineMode === 'live'
              ? t.engineModeLive
              : simulation.engineMode === 'external_ai'
              ? t.engineModeExternal
              : t.engineModeLocal}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {simulation.engineMode === 'local' && onOpenPromptBridge && (
            <button
              type="button"
              onClick={onOpenPromptBridge}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0d2b57] to-[#1a4b8c] px-3.5 py-2 text-xs font-bold text-white shadow-2xs transition hover:brightness-110"
            >
              <Wand2 className="h-3.5 w-3.5 text-amber-300" />
              <span>{t.upgradeToDeepAi}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSave}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
              isSaved
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50'
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4 text-emerald-600" />
            ) : (
              <Bookmark className="h-4 w-4 text-sky-600" />
            )}
            {isSaved ? t.savedInArchive : t.saveToArchive}
          </button>

          <button
            type="button"
            onClick={onNewDecision}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-sky-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.newDecision}
          </button>
        </div>
      </div>

      {/* Decision File Sub-Tabs */}
      <div className="no-print grid grid-cols-1 gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-2xs sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTab('dashboard')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
            activeTab === 'dashboard'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" />
          <span>{t.tabDashboard}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('copilot')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
            activeTab === 'copilot'
              ? 'bg-violet-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <MessageSquareText className="h-4 w-4 shrink-0" />
          <span>{t.tabCopilot}</span>
          {simulation.copilotAnalysis && (
            <span className="rounded-full bg-white/25 px-1.5 py-0.5 text-[10px]">✓</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('share')}
          className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition sm:px-4 sm:text-sm ${
            activeTab === 'share'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Share2 className="h-4 w-4 shrink-0" />
          <span>{t.tabShare}</span>
        </button>
      </div>

      {/* Medical Disclaimer when applicable */}
      {category.hasMedicalDisclaimer && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">{t.medicalDisclaimerTitle}</p>
            <p className="mt-0.5 leading-relaxed text-rose-800">{t.medicalDisclaimerBody}</p>
          </div>
        </div>
      )}

      {/* TAB 1: REALITY DASHBOARD (4 Distinct Pastel Cards) */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {simulation.skillReport && (
            <SkillVerdictBanner
              lang={lang}
              report={simulation.skillReport}
              onAskSecondOpinion={onOpenPromptBridge}
            />
          )}

          {/* CARD 1: Soft Slate/Blue — Risk Score & Reality Meter */}
          <section className="pastel-slate rounded-3xl border p-6 shadow-xs sm:p-7">
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              <div className="flex flex-col items-center md:col-span-4">
                <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-600">
                  {t.riskMeterTitle}
                </p>
                <RiskGauge score={simulation.riskScore} color={riskMeta.color} />
                <span
                  className={`mt-3 rounded-full border px-3.5 py-1 text-xs font-bold ${riskMeta.badge}`}
                >
                  {/* Readiness-worded skills (personal and medical decisions) replace the go/stop meter label */}
                  {simulation.skillReport?.statusLabel?.[lang] ?? riskMeta.label}
                </span>
              </div>

              <div className="space-y-3 md:col-span-8">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/80 px-2.5 py-1 text-xs font-bold text-sky-900">
                  <Scale className="h-3.5 w-3.5 text-sky-700" />
                  {t.executiveVerdict}
                </div>
                <p className="text-base font-bold leading-relaxed text-slate-900 sm:text-lg">
                  {simulation.verdict[lang]}
                </p>

                {simulation.jurisdictionNote && (
                  <div className="rounded-2xl border border-sky-200/80 bg-white/80 p-3.5 text-xs leading-relaxed text-slate-700">
                    <span className="font-bold text-sky-900">
                      {jurisdiction.flag} {jurisdiction[lang]}:{' '}
                    </span>
                    {simulation.jurisdictionNote[lang]}
                  </div>
                )}

                {simulation.detectedTriggers?.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {simulation.detectedTriggers.map((tr, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-1 text-xs font-semibold text-amber-900"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                        {tr[lang]}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* CARD 2: Warm Coral/Amber — The 5 Black Holes */}
          <section className="pastel-coral rounded-3xl border p-6 shadow-xs sm:p-7">
            <div className="mb-5 flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-200/70 text-rose-800">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  {t.blackHolesTitle}
                </h3>
                <p className="text-xs text-slate-600 sm:text-sm">{t.blackHolesSub}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {simulation.blackHoles.map((hole, idx) => {
                const detailText = hole.detail?.[lang]?.trim();
                const impactText = hole.impact?.[lang]?.trim();
                return (
                  <div
                    key={idx}
                    className="flex flex-col justify-between rounded-2xl border border-rose-200/70 bg-white/85 p-4 shadow-2xs"
                  >
                    <div>
                      <div className={`${detailText ? 'mb-2' : ''} flex items-start gap-2.5`}>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-extrabold text-rose-800">
                          {idx + 1}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{hole.title?.[lang]}</h4>
                      </div>
                      {detailText && (
                        <p className="text-xs leading-relaxed text-slate-600">
                          {detailText}
                        </p>
                      )}
                    </div>
                    {impactText && (
                      <div className="mt-3 pt-2.5 border-t border-rose-100">
                        <span className="inline-block rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-800">
                          {impactText}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* CARD 3: Soft Lavender — The Interrogation Checklist */}
          <section className="pastel-lavender rounded-3xl border p-6 shadow-xs sm:p-7">
            <div className="mb-5 flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-200/70 text-violet-800">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  {t.interrogationTitle}
                </h3>
                <p className="text-xs text-slate-600 sm:text-sm">{t.interrogationSub}</p>
              </div>
            </div>

            <div className="space-y-3.5">
              {simulation.interrogation.map((item, idx) => {
                const isChecked = Boolean(checkedQuestions[idx]);
                const greenText = item.greenFlag?.[lang]?.trim();
                const redText = item.redFlag?.[lang]?.trim();
                const hasGreen = Boolean(greenText && greenText !== '—');
                const hasRed = Boolean(redText && redText !== '—');
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border bg-white/90 p-4 shadow-2xs transition ${
                      isChecked ? 'border-emerald-300 bg-emerald-50/30' : 'border-violet-200/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleQuestion(idx)}
                      className={`${hasGreen || hasRed ? 'mb-3' : ''} flex w-full items-start gap-3 text-start`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-extrabold transition ${
                          isChecked
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-violet-300 bg-violet-100 text-violet-800'
                        }`}
                      >
                        {isChecked ? '✓' : idx + 1}
                      </span>
                      <span
                        className={`text-sm font-bold leading-snug sm:text-base ${
                          isChecked ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        “{item.question?.[lang]}”
                      </span>
                    </button>

                    {(hasGreen || hasRed) && (
                      <div className={`grid grid-cols-1 gap-2.5 ${hasGreen && hasRed ? 'sm:grid-cols-2' : ''}`}>
                        {hasGreen && (
                          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3">
                            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-800">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              {t.greenFlag}
                            </div>
                            <p className="text-xs leading-relaxed text-emerald-950">
                              {greenText}
                            </p>
                          </div>
                        )}

                        {hasRed && (
                          <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 p-3">
                            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-extrabold text-rose-800">
                              <XCircle className="h-3.5 w-3.5 text-rose-600" />
                              {t.redFlag}
                            </div>
                            <p className="text-xs leading-relaxed text-rose-950">
                              {redText}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* CARD 4: Soft Emerald/Mint — The Smart Alternative */}
          <section className="pastel-mint rounded-3xl border p-6 shadow-xs sm:p-7">
            <div className="mb-5 flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-200/70 text-emerald-800">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                  {t.alternativesTitle}
                </h3>
                <p className="text-xs text-slate-600 sm:text-sm">{t.alternativesSub}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
              {simulation.alternatives.map((alt, idx) => {
                const altDetail = alt.detail?.[lang]?.trim();
                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-emerald-200/80 bg-white/90 p-4 shadow-2xs"
                  >
                    <span className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-xs font-extrabold text-emerald-800">
                      {idx + 1}
                    </span>
                    <h4 className={`${altDetail ? 'mb-1.5' : ''} text-sm font-bold text-slate-900`}>
                      {alt.title?.[lang]}
                    </h4>
                    {altDetail && (
                      <p className="text-xs leading-relaxed text-slate-600">{altDetail}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <p className="text-center text-xs font-medium text-slate-500">
            {t.advisoryNote}
          </p>
        </div>
      )}

      {/* TAB 2: LIVE NEGOTIATION / CONSULTATION CO-PILOT */}
      {activeTab === 'copilot' && (
        <NegotiationCopilot
          lang={lang}
          simulation={simulation}
          onUpdateSimulation={onUpdateSimulation}
        />
      )}

      {/* TAB 3: PRIVACY-SAFE SHAREABLE RISK CARD */}
      {activeTab === 'share' && (
        <ShareableRiskCard lang={lang} simulation={simulation} />
      )}
    </div>
  );
}
