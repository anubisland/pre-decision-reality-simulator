import { STATUS } from './verdictCore.js';

/**
 * Synthesizes Opinion #1 (the app's deterministic Expert Tool verdict)
 * and Opinion #2 (the external AI Second Opinion) into one clear, unified
 * "Combined Verdict" (محصلة الرأيين) without ever allowing AI optimism
 * to erase a hard safety or legal red line.
 */
export function synthesizeOpinions(report) {
  const ai = report?.aiOpinion;
  if (!ai) return null;

  const status = report.status;
  const agrees = ai.agreesWithVerdict === true;
  const disagrees = ai.agreesWithVerdict === false;
  const extraRisksCount = Array.isArray(ai.extraRisks) ? ai.extraRisks.length : 0;
  const hasContractNotes = Boolean(ai.contractReview && ai.contractReview.trim());

  // 1. Hard STOP from Expert Tool
  if (status === STATUS.STOP) {
    if (agrees) {
      return {
        agreementType: 'aligned_stop',
        tone: 'rose',
        headline: {
          ar: 'محصلة الرأيين: تطابق كامل على التوقف الفوري',
          en: 'Combined Verdict: Both Opinions Agree — STOP Now',
        },
        summary: {
          ar: 'الأداة الخبيرة رصدت خطاً أحمر حاسماً، والرأي الثاني من الذكاء الاصطناعي أيّد نفس النتيجة. لا توقّع ولا تدفع ولا تلتزم قبل معالجة الخطوط الحمراء بالكامل.',
          en: 'The built-in Expert Tool detected a hard red line and the AI Second Opinion confirmed it. Do not sign, pay, or commit until every red line is resolved.',
        },
      };
    }
    return {
      agreementType: 'safety_override',
      tone: 'rose',
      headline: {
        ar: 'محصلة الرأيين: الأولوية للأمان — الخط الأحمر لا يُتجاوز',
        en: 'Combined Verdict: Safety First — Hard Red Line Holds',
      },
      summary: {
        ar: 'رغم أن الرأي الثاني طرح زاوية مختلفة أو اعتبر المخاطرة أقل، إلا أن الأداة الخبيرة رصدت خطاً أحمر موثّقاً في معطياتك. راجع اعتراض الرأي الثاني وتأكّد أولاً من إزالة الخط الأحمر قبل أي خطوة.',
        en: 'Although the AI Second Opinion offered a counter-angle, the Expert Tool flagged a hard red line in your inputs. Review the AI objection, but do not proceed until the red line is removed.',
      },
    };
  }

  // 2. STOP FOR NOW or INCOMPLETE
  if (status === STATUS.STOP_FOR_NOW || status === STATUS.INCOMPLETE) {
    return {
      agreementType: 'caution_hold',
      tone: 'amber',
      headline: {
        ar: agrees
          ? 'محصلة الرأيين: توقف مؤقتاً واستكمل النواقص أولاً'
          : 'محصلة الرأيين: تريّث — استكمل النواقص وراجع ملاحظات الرأي الثاني',
        en: agrees
          ? 'Combined Verdict: Pause & Close Gaps First'
          : 'Combined Verdict: Hold — Close Gaps & Review AI Notes',
      },
      summary: {
        ar: `الأداة الخبيرة وجدت بنوداً أو بيانات ناقصة يجب إغلاقها قبل الالتزام${
          extraRisksCount > 0 ? `، وأضاف الرأي الثاني ${extraRisksCount} مخاطر/نقاط إضافية تستحق الفحص` : ''
        }. أتمّ النواقص واطرح أسئلة الاستجواب المدمجة قبل القرار النهائي.`,
        en: `The Expert Tool found open gaps that must be closed before committing${
          extraRisksCount > 0 ? `, and the AI Second Opinion surfaced ${extraRisksCount} extra risk(s) to check` : ''
        }. Close the gaps and ask the merged interrogation questions before deciding.`,
      },
    };
  }

  // 3. GO or GO_WITH_CONDITIONS
  if (disagrees || extraRisksCount > 0 || hasContractNotes) {
    return {
      agreementType: 'ai_caution',
      tone: 'amber',
      headline: {
        ar: 'محصلة الرأيين: الأداة الخبيرة مطمئنة مبدئياً، لكن الرأي الثاني نبّه لمخاطر إضافية',
        en: 'Combined Verdict: Expert Tool Looks Solid, But AI Flagged Extra Risks',
      },
      summary: {
        ar: 'حساباتك وقواعد الأمان الأساسية في البرنامج مطمئنة، لكن الرأي الثاني رصد تفاصيل خاصة بقصتك أو مستنداتك تستدعي التحقق منها وتضمينها في شروطك قبل التوقيع النهائي.',
        en: 'Your baseline numbers and safety rules passed, yet the AI Second Opinion surfaced case-specific caveats. Verify those extra points and fold them into your conditions before committing.',
      },
    };
  }

  return {
    agreementType: 'aligned_go',
    tone: 'emerald',
    headline: {
      ar: 'محصلة الرأيين: توافق إيجابي بين الأداة الخبيرة والرأي الثاني',
      en: 'Combined Verdict: Positive Alignment Across Both Opinions',
    },
    summary: {
      ar: 'كل من الأداة الخبيرة داخل البرنامج والرأي الثاني من الذكاء الاصطناعي متوافقان على سلامة المضي قدماً مع الالتزام بالشروط والتوثيق الكتابي الموضح أدناه.',
      en: 'Both the built-in Expert Tool and the AI Second Opinion align positively—you can proceed while honoring the conditions and written documentation below.',
    },
  };
}
