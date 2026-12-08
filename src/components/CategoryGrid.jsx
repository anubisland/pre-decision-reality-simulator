import React from 'react';
import {
  Home,
  Car,
  HeartPulse,
  GraduationCap,
  Briefcase,
  TrendingUp,
  FileText,
  Compass,
  Sparkles,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { UI_TEXT } from '../data/translations';

const ICON_MAP = {
  Home,
  Car,
  HeartPulse,
  GraduationCap,
  Briefcase,
  TrendingUp,
  FileText,
  Compass,
};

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
          const IconComponent = ICON_MAP[cat.icon] || Compass;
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
              className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                cat.pastelClass
              } ${
                isSelected
                  ? 'ring-2 ring-sky-500 ring-offset-2'
                  : 'border-slate-200/80'
              }`}
            >
              <div>
                <div className="mb-3.5 flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${cat.iconBg} transition-transform duration-200 group-hover:scale-105`}
                  >
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <ArrowIcon className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-slate-700 rtl:group-hover:-translate-x-0.5" />
                </div>

                <h3 className="mb-1.5 text-base font-bold text-slate-900">
                  {cat.title[lang]}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  {cat.subtitle[lang]}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-900/5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUseSample(cat);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-white hover:text-sky-800"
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
