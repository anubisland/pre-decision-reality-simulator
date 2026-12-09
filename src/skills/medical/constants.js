// Bands, emergency numbers and registers for the medical skill. Research: docs/skills/medical/research.md
// This card never judges a treatment; it only checks the patient's readiness to decide.

export const BANDS = {
  secondOpinionDays: 14, // time allows a second opinion when the decision can wait this long
  cosmeticCoolingOffDays: 14, // GMC cosmetic guidance (recommended minimum; sources differ)
  oopIncomeYellow: 0.1, // out-of-pocket above 10% of yearly income (WHO SDG 3.8.2 lower threshold)
  oopSavingsYellow: 0.4, // ...or above 40% of savings (proxy for WHO "capacity to pay")
  weeksPerMonth: 4.33,
};

// Widely known emergency numbers. Egypt and Saudi Arabia must be re-confirmed before launch.
export const EMERGENCY_ALERT = {
  ar: 'هذه علامة طوارئ. اتصل بالإسعاف الآن ولا تكمل هذه الأسئلة: مصر 123 — السعودية 997 أو 911 — الإمارات 998 — أمريكا 911 — بريطانيا 999 — أوروبا 112، أو رقم الطوارئ المحلي في بلدك.',
  en: 'This is an emergency sign. Call an ambulance now and stop here: Egypt 123 — Saudi Arabia 997 or 911 — UAE 998 — USA 911 — UK 999 — Europe 112, or your local emergency number.',
};

// Where to check a doctor's or facility's licence (names; links in research).
export const REGISTERS = {
  EG: ['نقابة الأطباء المصرية', 'وزارة الصحة والسكان'],
  SA: ['الهيئة السعودية للتخصصات الصحية – ممارس بلس', 'وزارة الصحة'],
  AE: ['هيئة الصحة بدبي – شريان', 'دائرة الصحة أبوظبي', 'وزارة الصحة ووقاية المجتمع'],
  US: ['المجلس الطبي في ولايتك', 'FSMB DocInfo'],
  UK: ['سجل المجلس الطبي العام GMC', 'تقييمات CQC للمنشآت'],
  EU: ['السجل الطبي الوطني في بلدك', 'نقطة الاتصال الوطنية للرعاية عبر الحدود'],
};
for (const id of ['DE', 'FR', 'ES', 'IT', 'NL']) REGISTERS[id] = REGISTERS.EU;
export const getRegisters = (j) => REGISTERS[j] || ['الجهة الرسمية لترخيص الأطباء في بلدك'];
