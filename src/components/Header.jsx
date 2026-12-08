import React from 'react';
import { Globe, Archive, Compass, Download, CheckCircle2 } from 'lucide-react';
import { UI_TEXT } from '../data/translations';

export default function Header({
  lang,
  onToggleLang,
  activeView,
  onNavigate,
  archiveCount,
  canInstall,
  isInstalled,
  onInstallApp,
}) {
  const t = UI_TEXT[lang];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Custom Header Logo Banner */}
        <button
          type="button"
          onClick={() => onNavigate('hub')}
          className="group flex items-center gap-2.5 text-start focus:outline-none"
          aria-label={t.appName}
        >
          <img
            src="./icons/header-logo-sm.png"
            alt={t.appName}
            className="h-11 w-auto max-w-[185px] object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-[1.02] sm:h-13 sm:max-w-[235px]"
          />
          <span className="hidden rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 lg:inline-flex">
            Anubisland
          </span>
        </button>

        {/* Navigation & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <nav className="flex items-center gap-1 rounded-xl bg-slate-100/90 p-1">
            <button
              type="button"
              onClick={() => onNavigate('hub')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                activeView !== 'archive'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="h-4 w-4 text-sky-600" />
              <span className="hidden sm:inline">{t.navHome}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('archive')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                activeView === 'archive'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Archive className="h-4 w-4 text-violet-600" />
              <span className="hidden sm:inline">{t.navArchive}</span>
              {archiveCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-100 px-1.5 text-[11px] font-bold text-violet-800">
                  {archiveCount}
                </span>
              )}
            </button>
          </nav>

          {/* PWA Install Button */}
          {canInstall && !isInstalled && (
            <button
              type="button"
              onClick={onInstallApp}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 sm:px-3 sm:text-sm"
              title={t.installApp}
            >
              <Download className="h-4 w-4" />
              <span className="hidden md:inline">{t.installApp}</span>
            </button>
          )}

          {isInstalled && (
            <span className="hidden items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 md:inline-flex">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.installedBadge}
            </span>
          )}

          {/* Instant Bilingual AR/EN Toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900 sm:px-3 sm:text-sm"
            aria-label="Toggle Language"
          >
            <Globe className="h-4 w-4 text-sky-600" />
            <span>{t.langSwitch}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
