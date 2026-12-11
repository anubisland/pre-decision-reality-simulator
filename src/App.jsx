import React, { useState, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  MapPin,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import Header from './components/Header';
import CategoryGrid from './components/CategoryGrid';
import ContextScanner from './components/ContextScanner';
import PromptBridge from './components/PromptBridge';
import RealityDashboard from './components/RealityDashboard';
import DecisionCompare from './components/DecisionCompare';
import { JURISDICTIONS, UI_TEXT } from './data/translations';
import { useVoiceInput } from './hooks/useVoiceInput';
import { runRealitySimulation, getJurisdictionNote } from './services/simulatorEngine';
import SkillIntake from './components/skills/SkillIntake';
import { hasSkill, runSkill } from './skills';

const ARCHIVE_STORAGE_KEY = 'anubisland_pdrs_archive_v1';

function inferCategoryFromText(text = '') {
  const s = text.toLowerCase();
  if (/شقة|عقار|بيت|إيجار|مطور|فيلا|أرض|apartment|house|rent|real estate|mortgage|property/.test(s))
    return 'real_estate';
  if (/سيارة|عربية|معدة|شاحنة|موتور|فتيس|car|vehicle|suv|truck|equipment/.test(s))
    return 'vehicles';
  if (/عملية|جراحة|طبيب|دكتور|مستشفى|علاج|surgery|doctor|hospital|medical|clinic/.test(s))
    return 'medical';
  if (/جامعة|مدرسة|ماجستير|تخصص|دراسة|منحة|university|school|college|degree|major|tuition/.test(s))
    return 'education';
  if (/وظيفة|راتب|عرض عمل|استقالة|شركة|job|salary|offer|resign|career|startup/.test(s))
    return 'career';
  if (/مشروع|شراكة|استثمار|مطعم|فرنشايز|رأس مال|business|partner|invest|franchise|venture/.test(s))
    return 'business';
  if (/قرض|بنك|كفالة|ضامن|شيك|عقد|loan|bank|guarantor|co-sign|contract|debt/.test(s))
    return 'contracts';
  if (/هجرة|سفر|انتقال|غربة|زواج|immigration|relocate|move abroad|emigrate/.test(s))
    return 'life_moves';
  return 'real_estate';
}

export default function App() {
  const [lang, setLang] = useState('ar');
  const [view, setView] = useState('hub'); // 'hub' | 'scanner' | 'bridge' | 'dashboard' | 'archive'
  const [jurisdictionId, setJurisdictionId] = useState('EG');
  const [scenario, setScenario] = useState('');
  const [extraData, setExtraData] = useState('');
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('real_estate');
  const [scannerAnswers, setScannerAnswers] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentSimulation, setCurrentSimulation] = useState(null);

  // Local archive state
  const [archive, setArchive] = useState(() => {
    try {
      const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // PWA install prompt state
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  const t = UI_TEXT[lang];
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  // Sync HTML dir & lang attributes dynamically
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Persist archive to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archive));
    } catch {
      // ignore storage quota errors
    }
  }, [archive]);

  // Listen for PWA installability events
  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (isStandalone) setIsInstalled(true);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const { isListening, isSupported, startListening } = useVoiceInput({
    lang,
    onTranscript: (spoken) => {
      setScenario((prev) => (prev ? `${prev} ${spoken}` : spoken));
    },
  });

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    const inferred = scenario.trim()
      ? inferCategoryFromText(scenario)
      : selectedCategoryId;
    setSelectedCategoryId(inferred);
    setExtraData('');
    setAttachedFiles([]);
    setScannerAnswers([]);
    setCurrentSimulation(null);
    setView('scanner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (catId) => {
    if (catId !== selectedCategoryId) {
      setScenario('');
    }
    setSelectedCategoryId(catId);
    setExtraData('');
    setAttachedFiles([]);
    setScannerAnswers([]);
    setCurrentSimulation(null);
    setView('scanner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseSample = (cat) => {
    setSelectedCategoryId(cat.id);
    setScenario(cat.sampleScenario[lang]);
    setExtraData('');
    setAttachedFiles([]);
    setScannerAnswers([]);
    setCurrentSimulation(null);
    setView('scanner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteScanner = async (answers) => {
    setScannerAnswers(answers || []);
    setIsSimulating(true);
    try {
      const result = await runRealitySimulation({
        scenario: scenario.trim(),
        categoryId: selectedCategoryId,
        jurisdictionId,
        scannerAnswers: answers || [],
        lang,
      });
      setCurrentSimulation(result);
      setView('dashboard');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSimulating(false);
    }
  };

  // Skill-based cards: structured intake → rule-based verdict, no network call.
  const handleCompleteSkill = (answers) => {
    const result = runSkill(selectedCategoryId, answers, {
      scenario: scenario.trim(),
      extraData: extraData.trim(),
      attachedFileNames: attachedFiles.map((f) => f.name),
      jurisdictionId,
      jurisdictionNote: getJurisdictionNote(jurisdictionId, selectedCategoryId),
    });
    setCurrentSimulation(result);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Direct jump from SkillIntake straight into the Smart Prompt Bridge with the user's full story & reports
  const handleDirectSkillPromptBridge = (answers) => {
    setCurrentSimulation(null);
    const formatted = Object.entries(answers || {})
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => ({ questionText: k, answerText: String(v) }));
    setScannerAnswers(formatted);
    setView('bridge');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPromptBridge = (answers) => {
    if (Array.isArray(answers)) {
      setScannerAnswers(answers);
    }
    setView('bridge');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImportedSimulation = (simulation) => {
    handleUpdateSimulation(simulation);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isCurrentSaved = Boolean(
    currentSimulation && archive.some((item) => item.id === currentSimulation.id)
  );

  const handleSaveCurrent = () => {
    if (!currentSimulation) return;
    setArchive((prev) => {
      const exists = prev.some((item) => item.id === currentSimulation.id);
      if (exists) {
        return prev.map((item) =>
          item.id === currentSimulation.id ? currentSimulation : item
        );
      }
      return [currentSimulation, ...prev];
    });
  };

  const handleUpdateSimulation = (updated) => {
    setCurrentSimulation(updated);
    setArchive((prev) => {
      const exists = prev.some((item) => item.id === updated.id);
      if (!exists) return prev;
      return prev.map((item) => (item.id === updated.id ? updated : item));
    });
  };

  const handleOpenArchived = (item) => {
    setCurrentSimulation(item);
    setSelectedCategoryId(item.categoryId);
    setJurisdictionId(item.jurisdictionId);
    setScenario(item.scenario || '');
    setExtraData(item.extraData || '');
    setAttachedFiles([]);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteArchived = (id) => {
    setArchive((prev) => prev.filter((item) => item.id !== id));
  };

  const handleNewDecision = () => {
    setScenario('');
    setExtraData('');
    setAttachedFiles([]);
    setCurrentSimulation(null);
    setView('hub');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // The bridge works on the open skill result only if it belongs to the selected card.
  const bridgeSkillSimulation =
    currentSimulation?.skillReport && currentSimulation.categoryId === selectedCategoryId
      ? currentSimulation
      : null;

  const activeJurisdiction =
    JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-800">
      <Header
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        activeView={view}
        onNavigate={(nextView) => {
          setView(nextView);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        archiveCount={archive.length}
        canInstall={Boolean(deferredPrompt)}
        isInstalled={isInstalled}
        onInstallApp={handleInstallApp}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-9">
        {/* VIEW 1: QUICK-START DECISION HUB */}
        {view === 'hub' && (
          <>
            <section className="hero-royal-blue animate-fade-up relative overflow-hidden rounded-3xl border p-6 shadow-sm sm:p-9">
              <div className="mx-auto max-w-3xl text-center">
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white/90 px-3.5 py-1 text-xs font-bold text-sky-800 shadow-2xs">
                  <ShieldCheck className="h-4 w-4 text-sky-600" />
                  <span>{t.heroBadge}</span>
                </div>

                <h1 className="text-lg font-extrabold leading-snug text-white sm:text-2xl">
                  {t.heroTitle}
                </h1>
                <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-sky-100 sm:text-sm">
                  {t.heroSubtitle}
                </p>
              </div>

              {/* Hero Form */}
              <form
                onSubmit={handleHeroSubmit}
                className="mx-auto mt-7 max-w-3xl rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm sm:p-4"
              >
                <textarea
                  rows={3}
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  placeholder={t.inputPlaceholder}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-100 sm:text-base"
                />

                {/* Soft-tinted controls under a divider, so the white writing area stands apart */}
                <div className="mt-3 flex flex-col gap-3 border-t border-sky-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Country / Jurisdiction Selector */}
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-100 px-3 py-2">
                      <MapPin className="h-4 w-4 shrink-0 text-sky-600" />
                      <label htmlFor="jurisdiction-select" className="sr-only">
                        {t.jurisdictionLabel}
                      </label>
                      <select
                        id="jurisdiction-select"
                        value={jurisdictionId}
                        onChange={(e) => setJurisdictionId(e.target.value)}
                        className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none sm:text-sm"
                      >
                        {JURISDICTIONS.map((j) => (
                          <option key={j.id} value={j.id}>
                            {j.flag} {j[lang]}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Voice-to-Text Microphone Button */}
                    {isSupported && (
                      <button
                        type="button"
                        onClick={startListening}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                          isListening
                            ? 'animate-pulse border-rose-300 bg-rose-50 text-rose-700'
                            : 'border-sky-300 bg-sky-100 text-sky-900 hover:border-sky-400 hover:bg-sky-200'
                        }`}
                      >
                        {isListening ? (
                          <MicOff className="h-4 w-4" />
                        ) : (
                          <Mic className="h-4 w-4 text-sky-600" />
                        )}
                        <span>{isListening ? t.voiceListening : t.voiceStart}</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-sky-800"
                  >
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    <span>{t.startSimulation}</span>
                    <ArrowIcon className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2.5 text-[11px] text-slate-500">
                  {activeJurisdiction.flag} {activeJurisdiction.localNote[lang]}
                </p>
              </form>
            </section>

            {/* 8 Interactive Category Cards */}
            <CategoryGrid
              lang={lang}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={handleSelectCategory}
              onUseSample={handleUseSample}
            />
          </>
        )}

        {/* VIEW 2: LISTEN-FIRST CONTEXT SCANNER */}
        {view === 'scanner' && hasSkill(selectedCategoryId) && (
          <SkillIntake
            key={selectedCategoryId}
            lang={lang}
            categoryId={selectedCategoryId}
            jurisdictionId={jurisdictionId}
            scenario={scenario}
            onScenarioChange={setScenario}
            extraData={extraData}
            onExtraDataChange={setExtraData}
            attachedFiles={attachedFiles}
            onAttachedFilesChange={setAttachedFiles}
            onBack={() => setView('hub')}
            onComplete={handleCompleteSkill}
            onDirectPromptBridge={handleDirectSkillPromptBridge}
          />
        )}

        {view === 'scanner' && !hasSkill(selectedCategoryId) && (
          <ContextScanner
            lang={lang}
            categoryId={selectedCategoryId}
            jurisdictionId={jurisdictionId}
            scenario={scenario}
            onScenarioChange={setScenario}
            extraData={extraData}
            onExtraDataChange={setExtraData}
            attachedFiles={attachedFiles}
            onAttachedFilesChange={setAttachedFiles}
            isSimulating={isSimulating}
            onBack={() => setView('hub')}
            onComplete={handleCompleteScanner}
            onOpenPromptBridge={handleOpenPromptBridge}
          />
        )}

        {/* VIEW 2B: SMART PROMPT BRIDGE (FREE EXTERNAL AI) */}
        {view === 'bridge' && (
          <PromptBridge
            lang={lang}
            categoryId={selectedCategoryId}
            jurisdictionId={jurisdictionId}
            scenario={scenario}
            extraData={extraData}
            attachedFiles={attachedFiles}
            scannerAnswers={scannerAnswers}
            skillSimulation={bridgeSkillSimulation}
            onBack={() => setView(bridgeSkillSimulation ? 'dashboard' : 'scanner')}
            onImportedSimulation={handleImportedSimulation}
          />
        )}

        {/* VIEW 3: REALITY DASHBOARD */}
        {view === 'dashboard' && currentSimulation && (
          <RealityDashboard
            lang={lang}
            simulation={currentSimulation}
            isSaved={isCurrentSaved}
            onSave={handleSaveCurrent}
            onNewDecision={handleNewDecision}
            onUpdateSimulation={handleUpdateSimulation}
            onOpenPromptBridge={() => handleOpenPromptBridge()}
          />
        )}

        {/* VIEW 4: ARCHIVE & SIDE-BY-SIDE COMPARE */}
        {view === 'archive' && (
          <DecisionCompare
            lang={lang}
            archive={archive}
            onOpenSimulation={handleOpenArchived}
            onDeleteSimulation={handleDeleteArchived}
          />
        )}
      </main>

      <footer className="no-print mt-12 px-0 sm:px-3">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 rounded-t-[24px] border-x-2 border-t-2 border-sky-300/90 bg-gradient-to-r from-[#d8ecfe] via-[#e2f1ff] to-[#d8ecfe] px-5 py-4 text-center text-xs font-medium text-black shadow-xs sm:flex-row sm:px-6 sm:text-start">
          <div className="flex items-center gap-2">
            <img
              src="./icons/favicon-32.png"
              alt={t.appName}
              className="h-6 w-6 rounded-md"
            />
            <span className="font-bold text-black">{t.byCompany}</span>
          </div>
          <p className="text-black">{t.footerRights}</p>
        </div>
      </footer>
    </div>
  );
}
