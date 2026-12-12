import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Scale,
  ShieldAlert,
  Mic,
  MicOff,
  Wand2,
  MessageSquarePlus,
  Paperclip,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getCategoryById } from '../../data/categories';
import { JURISDICTIONS, UI_TEXT } from '../../data/translations';
import { getSkill } from '../../skills';
import { SKILL_TEXT } from '../../skills/uiText';
import { useVoiceInput } from '../../hooks/useVoiceInput';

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

export default function SkillIntake({
  lang,
  categoryId,
  jurisdictionId,
  scenario,
  onScenarioChange,
  extraData,
  onExtraDataChange,
  attachedFiles = [],
  onAttachedFilesChange,
  onBack,
  onComplete,
  onDirectPromptBridge,
}) {
  const t = UI_TEXT[lang];
  const s = SKILL_TEXT[lang];
  const skill = getSkill(categoryId);
  const category = getCategoryById(categoryId);
  const jurisdiction =
    JURISDICTIONS.find((j) => j.id === jurisdictionId) || JURISDICTIONS[0];
  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;
  const NextStepIcon = lang === 'ar' ? ChevronLeft : ChevronRight;
  const PrevStepIcon = lang === 'ar' ? ChevronRight : ChevronLeft;

  const [answers, setAnswers] = useState({});
  const [stepIdx, setStepIdx] = useState(0);
  const fileInputRef = useRef(null);

  const { isListening, isSupported, startListening } = useVoiceInput({
    lang,
    onTranscript: (spoken) => {
      if (onScenarioChange) {
        onScenarioChange(scenario ? `${scenario} ${spoken}` : spoken);
      }
    },
  });

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newMedia = [];
    for (const file of files) {
      const isText =
        file.type.startsWith('text/') || /\.(txt|md|csv)$/i.test(file.name);
      if (isText && onExtraDataChange) {
        const reader = new FileReader();
        reader.onload = () => {
          const content = typeof reader.result === 'string' ? reader.result : '';
          if (content.trim()) {
            onExtraDataChange((prev) =>
              prev ? `${prev}\n\n--- ${file.name} ---\n${content}` : content
            );
          }
        };
        reader.readAsText(file);
      } else {
        const isImage = file.type.startsWith('image/');
        newMedia.push({
          id: `${file.name}_${file.size}_${Date.now()}_${Math.random()}`,
          name: file.name,
          isImage,
          previewUrl: isImage ? URL.createObjectURL(file) : null,
        });
      }
    }

    if (newMedia.length > 0 && onAttachedFilesChange) {
      onAttachedFilesChange([...attachedFiles, ...newMedia]);
    }
    e.target.value = '';
  };

  const handleRemoveFile = (id) => {
    if (!onAttachedFilesChange) return;
    onAttachedFilesChange(attachedFiles.filter((f) => f.id !== id));
  };

  const visible = useMemo(
    () => skill.visibleQuestions(answers, jurisdictionId),
    [skill, answers, jurisdictionId]
  );

  // Organize active groups into focused Wizard Steps:
  // Step 0 always combines Story/Files + the initial gating groups (emergency + basics)
  const wizardSteps = useMemo(() => {
    const entries = Object.entries(skill.groups);
    const introGroupIds = new Set(['emergency', 'basics']);
    const introQs = visible.filter((q) => introGroupIds.has(q.group));
    const steps = [
      {
        id: 'intro',
        title: {
          ar: 'احكِ حالتك وحدّد نوع القرار',
          en: 'Describe your case & decision type',
        },
        questions: introQs,
        isIntro: true,
      },
    ];

    for (const [groupId, groupTitle] of entries) {
      if (introGroupIds.has(groupId)) continue;
      const qs = visible.filter((q) => q.group === groupId);
      if (qs.length > 0) {
        steps.push({
          id: groupId,
          title: groupTitle,
          questions: qs,
          isIntro: false,
        });
      }
    }
    return steps;
  }, [skill.groups, visible]);

  useEffect(() => {
    if (stepIdx >= wizardSteps.length) {
      setStepIdx(Math.max(0, wizardSteps.length - 1));
    }
  }, [stepIdx, wizardSteps.length]);

  const currentStep = wizardSteps[stepIdx] || wizardSteps[0];
  const isFirstStep = stepIdx === 0;
  const isLastStep = stepIdx >= wizardSteps.length - 1;

  const missingEssential = visible.filter(
    (q) => q.blocking && (answers[q.id] === undefined || answers[q.id] === '')
  ).length;

  const setAnswer = (id, value) => setAnswers((prev) => ({ ...prev, [id]: value }));

  const hasEmergencyAlert = visible.some(
    (q) => q.options?.find((o) => o.value === answers[q.id])?.alert
  );

  const canAdvanceFromStep0 = Boolean(answers.subtype) && !hasEmergencyAlert;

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

      {/* Expert Consultation Header + Progress Stepper */}
      <div className={`mb-5 rounded-3xl border p-5 shadow-xs sm:p-6 ${category.pastelClass}`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-800 shadow-2xs">
                <Scale className="h-3.5 w-3.5 text-sky-600" />
                {lang === 'ar' ? 'الأداة الخبيرة (الرأي الأول)' : 'Built-In Expert Tool (Opinion #1)'}
              </span>
              <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
                {category.title[lang]}
              </span>
              <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-slate-700">
                {jurisdiction.flag} {jurisdiction[lang]}
              </span>
            </div>
            <h2 className="mb-1 text-lg font-extrabold text-slate-900 sm:text-2xl">
              {skill.title[lang]}
            </h2>
            <p className="text-xs text-slate-700 sm:text-sm">
              {lang === 'ar'
                ? 'أجب خطوة بخطوة ليُصدر لك البرنامج رأيه الخبير أولاً، ثم يمكنك طلب رأي ثانٍ من الذكاء الاصطناعي للمقارنة والخروج بمحصلة الرأيين.'
                : 'Step through the expert consultation to get Opinion #1 first, then optionally add an AI Second Opinion for a combined verdict.'}
            </p>
          </div>
          <img
            src={`./icons/cat-${category.id}.png`}
            alt={category.title[lang]}
            className="hidden h-16 w-16 shrink-0 rounded-2xl border border-white/80 bg-white/80 p-1.5 object-contain shadow-xs sm:block"
          />
        </div>

        {/* Stepper Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
            <span>
              {lang === 'ar'
                ? `الخطوة ${stepIdx + 1} من ${wizardSteps.length}: ${currentStep.title.ar}`
                : `Step ${stepIdx + 1} of ${wizardSteps.length}: ${currentStep.title.en}`}
            </span>
            <span>{Math.round(((stepIdx + 1) / Math.max(1, wizardSteps.length)) * 100)}%</span>
          </div>
          <div className="flex gap-1.5">
            {wizardSteps.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                disabled={idx > 0 && !canAdvanceFromStep0}
                onClick={() => setStepIdx(idx)}
                className={`h-2 flex-1 rounded-full transition-all ${
                  idx <= stepIdx
                    ? 'bg-sky-600'
                    : 'bg-white/75 hover:bg-white disabled:cursor-not-allowed'
                }`}
                aria-label={st.title[lang]}
              />
            ))}
          </div>
        </div>
      </div>

      {category.hasMedicalDisclaimer && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">{t.medicalDisclaimerTitle}</p>
            <p className="mt-0.5 leading-relaxed text-rose-800">{t.medicalDisclaimerBody}</p>
          </div>
        </div>
      )}

      {/* STEP 0: LISTEN FIRST (Story + Voice + Attachments) */}
      {currentStep.isIntro && (
        <section className="mb-5 rounded-3xl border border-sky-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="skill-story-input"
              className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900 sm:text-base"
            >
              <MessageSquarePlus className="h-4 w-4 text-sky-600" />
              {t.caseStoryLabel}
            </label>
            {isSupported && (
              <button
                type="button"
                onClick={startListening}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  isListening
                    ? 'animate-pulse border-rose-300 bg-rose-50 text-rose-700'
                    : 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
                }`}
              >
                {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                <span>{isListening ? t.voiceListening : t.voiceStart}</span>
              </button>
            )}
          </div>

          <textarea
            id="skill-story-input"
            rows={4}
            value={scenario || ''}
            onChange={(e) => onScenarioChange?.(e.target.value)}
            placeholder={category.storyPrompt?.[lang] || t.inputPlaceholder}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100"
          />

          {/* Extra Data / Reports / Photos / PDF */}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="skill-extra-data"
                className="text-xs font-extrabold text-slate-800 sm:text-sm"
              >
                {t.extraDataLabel}
              </label>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,.pdf,.txt,.md,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900 transition hover:bg-sky-100"
                >
                  <Paperclip className="h-3.5 w-3.5 text-sky-600" />
                  <span>
                    {lang === 'ar'
                      ? 'إرفاق صور (أشعة / تقارير / مستندات) أو PDF'
                      : 'Attach Photos (Scans / Reports / Docs) or PDF'}
                  </span>
                </button>
              </div>
            </div>

            {attachedFiles.length > 0 && (
              <div className="mb-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-3">
                <div className="flex flex-wrap gap-2">
                  {attachedFiles.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs"
                    >
                      {f.isImage && f.previewUrl ? (
                        <img
                          src={f.previewUrl}
                          alt={f.name}
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                      ) : (
                        <FileText className="h-5 w-5 text-amber-600" />
                      )}
                      <span className="max-w-[140px] truncate">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(f.id)}
                        className="rounded-full p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Remove"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-[11px] font-medium text-amber-900">
                  {lang === 'ar'
                    ? 'ستُحفظ مرفقاتك لتمريرها أيضاً عند طلب الرأي الثاني من الذكاء الاصطناعي.'
                    : 'Your attachments are kept ready if you also request an AI Second Opinion.'}
                </p>
              </div>
            )}

            <textarea
              id="skill-extra-data"
              rows={2}
              value={extraData || ''}
              onChange={(e) => onExtraDataChange?.(e.target.value)}
              placeholder={category.dataPrompt?.[lang] || ''}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-100 sm:text-sm"
            />
          </div>
        </section>
      )}

      {/* CURRENT WIZARD STEP QUESTIONS */}
      <section className="space-y-3.5">
        {!currentStep.isIntro && (
          <h3 className="text-base font-extrabold text-slate-900">
            {currentStep.title[lang]}
          </h3>
        )}

        {currentStep.questions.map((q) => (
          <div
            key={q.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
          >
            <p className="mb-3 text-sm font-bold leading-snug text-slate-900">
              {q.question[lang]}{' '}
              {q.blocking && <span className="text-rose-600">{s.required}</span>}
            </p>
            {q.type === 'choice' ? (
              <>
                <ChoiceInput
                  q={q}
                  value={answers[q.id]}
                  lang={lang}
                  onChange={(v) => setAnswer(q.id, v)}
                />
                {q.options.find((o) => o.value === answers[q.id])?.alert && (
                  <div
                    role="alert"
                    className="mt-3 rounded-2xl border-2 border-rose-400 bg-rose-50 p-4 text-sm font-bold leading-relaxed text-rose-900"
                  >
                    {q.options.find((o) => o.value === answers[q.id]).alert[lang]}
                  </div>
                )}
              </>
            ) : (
              <NumberInput
                value={answers[q.id]}
                placeholder={s.numberPlaceholder}
                onChange={(v) => setAnswer(q.id, v)}
              />
            )}
          </div>
        ))}
      </section>

      {/* Wizard Navigation Bar */}
      <div className="sticky bottom-3 mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-md backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {!isFirstStep && (
            <button
              type="button"
              onClick={() => {
                setStepIdx((i) => Math.max(0, i - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 sm:text-sm"
            >
              <PrevStepIcon className="h-4 w-4" />
              <span>{lang === 'ar' ? 'السابق' : 'Back'}</span>
            </button>
          )}
          <span
            className={`text-xs font-bold ${
              missingEssential ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {missingEssential ? s.missingCount(missingEssential) : s.allEssentialDone}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {!isLastStep && !hasEmergencyAlert ? (
            <button
              type="button"
              disabled={isFirstStep && !canAdvanceFromStep0}
              onClick={() => {
                setStepIdx((i) => Math.min(wizardSteps.length - 1, i + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-sky-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <span>{lang === 'ar' ? 'الخطوة التالية' : 'Next Step'}</span>
              <NextStepIcon className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete(answers)}
              disabled={!answers.subtype && !hasEmergencyAlert}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <Scale className="h-4 w-4 text-amber-300" />
              <span>
                {lang === 'ar'
                  ? 'احصل على رأي الأداة الخبيرة (الرأي الأول)'
                  : 'Get Expert Tool Verdict (Opinion #1)'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Subtle Secondary Shortcut (Never overshadows the Expert Tool) */}
      {onDirectPromptBridge && (scenario?.trim() || extraData?.trim() || attachedFiles.length > 0) && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => onDirectPromptBridge(answers)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 underline-offset-4 transition hover:text-sky-800 hover:underline"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>
              {lang === 'ar'
                ? 'أو تخطَّ الخطوات وانتقل مباشرة لجسر الذكاء الاصطناعي الخارجي'
                : 'Or skip the wizard and go straight to the external AI bridge'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
