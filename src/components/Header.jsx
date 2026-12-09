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
    <header className="no-print sticky top-0 z-40 px-0 sm:px-3">
      <div className="header-royal-navy mx-auto max-w-6xl rounded-b-[26px] border-x-2 border-[#d4a23a]/85 px-4 py-3 sm:rounded-b-[34px] sm:px-6 sm:py-3.5">
        <div className="flex flex-col items-center justify-between gap-3 md:flex-row md:gap-4">
          {/* Prominent Custom Header Logo Banner (Visual Centerpiece) */}
          <button
            type="button"
            onClick={() => onNavigate('hub')}
            className="group flex items-center gap-3 text-start focus:outline-none"
            aria-label={t.appName}
          >
            <img
              src="./icons/header-logo.png"
              alt={t.appName}
              className="h-16 w-auto max-w-[270px] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] transition-transform duration-200 group-hover:scale-[1.02] sm:h-20 sm:max-w-[330px] lg:h-[88px] lg:max-w-[370px]"
            />
          </button>

          {/* Compact, Proportionate Navigation & Controls */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <nav className="flex items-center gap-1 rounded-xl border border-amber-300/25 bg-white/10 p-1 backdrop-blur-xs">
              <button
                type="button"
                onClick={() => onNavigate('hub')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
                  activeView !== 'archive'
                    ? 'bg-gradient-to-b from-amber-300 to-amber-400 text-slate-950 shadow-xs'
                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>{t.navHome}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
                  activeView === 'archive'
                    ? 'bg-gradient-to-b from-amber-300 to-amber-400 text-slate-950 shadow-xs'
                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{t.navArchive}</span>
                {archiveCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-slate-950/30 px-1 text-[10px] font-bold">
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
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100 transition hover:bg-emerald-500/30 sm:text-xs"
                title={t.installApp}
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.installApp}</span>
              </button>
            )}

            {isInstalled && (
              <span className="hidden items-center gap-1 rounded-xl border border-emerald-300/35 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-200 lg:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t.installedBadge}
              </span>
            )}

            {/* App version: package.json version + commit, so each deploy is recognisable */}
            <span
              dir="ltr"
              title={`${t.versionLabel} ${__APP_VERSION__} · ${__APP_COMMIT__} · ${__APP_BUILT_AT__} UTC`}
              className="inline-flex items-center rounded-xl border border-amber-300/40 bg-white/10 px-2.5 py-1.5 font-mono text-[11px] font-bold text-amber-100 sm:text-xs"
            >
              v{__APP_VERSION__} · {__APP_COMMIT__}
            </span>

            {/* Instant Bilingual AR/EN Toggle */}
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-100 transition hover:bg-white/20 hover:text-white sm:px-3 sm:text-xs"
              aria-label="Toggle Language"
            >
              <Globe className="h-3.5 w-3.5 text-amber-300" />
              <span>{t.langSwitch}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
