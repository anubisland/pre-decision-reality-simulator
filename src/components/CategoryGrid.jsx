import React from 'react';
import { Sparkles, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { UI_TEXT } from '../data/translations';
import { hasSkill } from '../skills';
import { SKILL_TEXT } from '../skills/uiText';

export default function CategoryGrid({ lang, selectedCategoryId, onSelectCategory, onUseSample }) {
  const t = UI_TEXT[lang];
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="animate-fade-up mt-10">
      <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            {t.categoriesHeading}
          </h2>
          <p className="text-sm text-slate-600">{t.categoriesSubheading}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;

          return (
            <div
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCategory(cat.id);
                }
              }}
              className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
                cat.pastelClass
              } ${
                isSelected
                  ? 'ring-2 ring-sky-500 ring-offset-2'
                  : 'border-slate-200/80'
              }`}
            >
              <div>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="flex h-[74px] w-[74px] items-center justify-center rounded-2xl border border-white/80 bg-white/75 p-1.5 shadow-sm backdrop-blur-xs transition-transform duration-200 group-hover:scale-105">
                    <img
                      src={`./icons/cat-${cat.id}.png`}
                      alt={cat.title[lang]}
                      loading="lazy"
                      className="h-full w-full object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.14)]"
                    />
                  </div>
                  <ArrowIcon className="mt-1 h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-slate-800 rtl:group-hover:-translate-x-0.5" />
                </div>

                {/* Cards rebuilt as a skill get the "smart check" badge */}
                {hasSkill(cat.id) && (
                  <span
                    title={SKILL_TEXT[lang].smartBadgeHint}
                    className="mb-2 inline-flex items-center gap-1 rounded-full border border-[#d4a23a]/70 bg-[#0d2b57] px-2.5 py-0.5 text-[11px] font-bold text-amber-200 shadow-2xs"
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {SKILL_TEXT[lang].smartBadge}
                  </span>
                )}

                <h3 className="mb-1.5 text-base font-bold text-slate-900">
                  {cat.title[lang]}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  {cat.subtitle[lang]}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-900/5 pt-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUseSample(cat);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs transition hover:bg-white hover:text-sky-800"
                >
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  {t.trySample}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
