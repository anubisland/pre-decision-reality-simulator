import React, { useState } from 'react';
import {
  Scale,
  Trash2,
  ExternalLink,
  CheckSquare,
  Square,
  Trophy,
  Archive,
} from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { JURISDICTIONS, UI_TEXT } from '../data/translations';

export default function DecisionCompare({
  lang,
  archive,
  onOpenSimulation,
  onDeleteSimulation,
}) {
  const t = UI_TEXT[lang];
  const [selectedIds, setSelectedIds] = useState([]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const optionA = archive.find((item) => item.id === selectedIds[0]);
  const optionB = archive.find((item) => item.id === selectedIds[1]);

  if (archive.length === 0) {
    return (
      <div className="animate-fade-up mx-auto my-12 max-w-xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
          <Archive className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900">{t.archiveEmpty}</h2>
        <p className="mt-1.5 text-sm text-slate-600">{t.archiveEmptySub}</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            {t.archiveTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{t.archiveSubtitle}</p>
        </div>

        {selectedIds.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            {t.clearSelection} ({selectedIds.length}/2)
          </button>
        )}
      </div>

      {/* Side-by-Side Comparison Panel */}
      {optionA && optionB && (
        <section className="pastel-slate rounded-3xl border p-5 shadow-xs sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Scale className="h-5 w-5 text-sky-700" />
            <h3 className="text-base font-extrabold text-slate-900 sm:text-lg">
              {t.optionA} vs. {t.optionB}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { label: t.optionA, item: optionA, other: optionB },
              { label: t.optionB, item: optionB, other: optionA },
            ].map(({ label, item, other }) => {
              const cat = getCategoryById(item.categoryId);
              const jur =
                JURISDICTIONS.find((j) => j.id === item.jurisdictionId) || JURISDICTIONS[0];
              const isSafer = item.riskScore < other.riskScore;
              const isTie = item.riskScore === other.riskScore;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border bg-white p-5 shadow-2xs ${
                    isSafer ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-slate-200'
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      {label}
                    </span>
                    {isSafer && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <Trophy className="h-3 w-3" />
                        {t.winnerBadge}
                      </span>
                    )}
                    {isTie && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        {t.tieBadge}
                      </span>
                    )}
                  </div>

                  <p className="mb-1 text-xs font-bold text-sky-800">
                    {cat.title[lang]} • {jur.flag} {jur[lang]}
                  </p>
                  <p className="mb-4 line-clamp-2 text-sm font-bold text-slate-900">
                    {item.scenario || cat.title[lang]}
                  </p>

                  {/* Risk Bar */}
                  <div className="mb-4">
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-600">{t.compareMetricRisk}</span>
                      <span className="text-slate-900">{item.riskScore}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${item.riskScore}%`,
                          backgroundColor:
                            item.riskScore < 40
                              ? '#10b981'
                              : item.riskScore < 68
                              ? '#f59e0b'
                              : '#ef4444',
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="rounded-xl bg-rose-50/70 p-2.5">
                      <span className="font-bold text-rose-800">{t.compareMetricTopRisk}: </span>
                      <span className="text-slate-700">{item.blackHoles?.[0]?.title[lang]}</span>
                    </div>
                    <div className="rounded-xl bg-emerald-50/70 p-2.5">
                      <span className="font-bold text-emerald-800">
                        {t.compareMetricSmartMove}:{' '}
                      </span>
                      <span className="text-slate-700">{item.alternatives?.[0]?.title[lang]}</span>
                    </div>
                    <div className="rounded-xl bg-violet-50/70 p-2.5">
                      <span className="font-bold text-violet-800">
                        {t.compareMetricCopilot}:{' '}
                      </span>
                      <span className="text-slate-700">
                        {item.copilotAnalysis
                          ? `${item.copilotAnalysis.delta >= 0 ? '+' : ''}${
                              item.copilotAnalysis.delta
                            }%`
                          : t.notAnalyzedYet}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Saved Archive Grid */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
        <p className="mb-3 text-xs font-bold text-slate-500">
          {t.compareSelectPrompt} ({selectedIds.length}/2)
        </p>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {archive.map((item) => {
            const cat = getCategoryById(item.categoryId);
            const jur =
              JURISDICTIONS.find((j) => j.id === item.jurisdictionId) || JURISDICTIONS[0];
            const isSelected = selectedIds.includes(item.id);

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isSelected
                    ? 'border-sky-400 bg-sky-50/50 ring-1 ring-sky-300'
                    : 'border-slate-200 bg-slate-50/40 hover:bg-white'
                }`}
              >
                <div>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className="inline-flex items-center gap-2 text-start"
                    >
                      {isSelected ? (
                        <CheckSquare className="h-5 w-5 shrink-0 text-sky-600" />
                      ) : (
                        <Square className="h-5 w-5 shrink-0 text-slate-400" />
                      )}
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${cat.badgeBg}`}
                      >
                        {cat.title[lang]}
                      </span>
                    </button>

                    <span className="rounded-xl bg-slate-900 px-2.5 py-1 text-xs font-black text-white">
                      {item.riskScore}%
                    </span>
                  </div>

                  <p className="mb-1.5 line-clamp-2 text-sm font-bold text-slate-900">
                    {item.scenario || cat.sampleScenario[lang]}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {jur.flag} {jur[lang]} •{' '}
                    {new Date(item.createdAt).toLocaleDateString(
                      lang === 'ar' ? 'ar-EG' : 'en-US'
                    )}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenSimulation(item)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-900"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {t.openDecision}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIds((prev) => prev.filter((id) => id !== item.id));
                      onDeleteSimulation(item.id);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.deleteDecision}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
