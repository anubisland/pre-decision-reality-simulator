import React, { useState, useMemo } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Scale, ShieldAlert } from 'lucide-react';
import { getCategoryById } from '../../data/categories';
import { JURISDICTIONS, UI_TEXT } from '../../data/translations';
import { getSkill } from '../../skills';
import { SKILL_TEXT } from '../../skills/uiText';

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

export default function SkillIntake({ lang, categoryId, jurisdictionId, scenario, onBack, onComplete }) {
  const t = UI_TEXT[lang];
  const s = SKILL_TEXT[lang];
  const skill = getSkill(categoryId);
  const category = getCategoryById(categoryId);
  const jurisdiction = JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const [answers, setAnswers] = useState({});

  const visible = useMemo(() => skill.visibleQuestions(answers, jurisdictionId), [skill, answers, jurisdictionId]);
  const missingEssential = visible.filter((q) => q.blocking && (answers[q.id] === undefined || answers[q.id] === '')).length;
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

      <div className={`mb-6 rounded-3xl border p-6 shadow-xs ${category.pastelClass}`}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">{category.title[lang]}</span>
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
            {jurisdiction.flag} {jurisdiction[lang]}
          </span>
        </div>
        <h2 className="mb-1.5 text-xl font-extrabold text-slate-900 sm:text-2xl">{skill.title[lang]}</h2>
        <p className="text-sm text-slate-700">{s.intakeSub}</p>
        {scenario && (
          <div className="mt-4 rounded-2xl border border-slate-900/10 bg-white/80 p-3.5 text-sm text-slate-800">“{scenario}”</div>
        )}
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

      <div className="space-y-6">
        {Object.entries(skill.groups).map(([groupId, groupTitle]) => {
          const qs = visible.filter((q) => q.group === groupId);
          if (!qs.length) return null;
          return (
            <section key={groupId} className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-800">{groupTitle[lang]}</h3>
              {qs.map((q) => (
                <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <p className="mb-3 text-sm font-bold leading-snug text-slate-900">
                    {q.question[lang]} {q.blocking && <span className="text-rose-600">{s.required}</span>}
                  </p>
                  {q.type === 'choice' ? (
                    <>
                      <ChoiceInput q={q} value={answers[q.id]} lang={lang} onChange={(v) => setAnswer(q.id, v)} />
                      {/* An option may carry an urgent alert (e.g. go to emergency now), shown immediately */}
                      {q.options.find((o) => o.value === answers[q.id])?.alert && (
                        <div role="alert" className="mt-3 rounded-2xl border-2 border-rose-400 bg-rose-50 p-4 text-sm font-bold leading-relaxed text-rose-900">
                          {q.options.find((o) => o.value === answers[q.id]).alert[lang]}
                        </div>
                      )}
                    </>
                  ) : (
                    <NumberInput value={answers[q.id]} placeholder={s.numberPlaceholder} onChange={(v) => setAnswer(q.id, v)} />
                  )}
                </div>
              ))}
            </section>
          );
        })}
      </div>

      <div className="sticky bottom-3 mt-7 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-sm backdrop-blur sm:flex-row">
        <span className={`text-xs font-bold ${missingEssential ? 'text-amber-700' : 'text-emerald-700'}`}>
          {missingEssential ? s.missingCount(missingEssential) : s.allEssentialDone}
        </span>
        <button
          type="button"
          onClick={() => onComplete(answers)}
          disabled={!answers.subtype}
          className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Scale className="h-4 w-4 text-amber-300" />
          {s.showVerdict}
        </button>
      </div>
    </div>
  );
}
