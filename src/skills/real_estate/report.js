// Real-estate report content: metric lines, interrogation questions and condition
// titles. The simulation object itself is built by shared/simulation.js.

import { bi, buildSimulation } from '../shared/simulation.js';

const pct = (x) => `${Math.round(x * 100)}%`;
const months = (x) => x.toFixed(1);


const CATEGORY_TITLE = {
  financial: bi('شرط مالي', 'Financial condition'),
  legal: bi('شرط قانوني', 'Legal condition'),
  property: bi('شرط خاص بالعقار', 'Property condition'),
  behaviour: bi('شرط سلوكي', 'Behavioural condition'),
};

const INTERROGATION = [
  { q: bi('باسم من الحساب الذي سأحوّل إليه؟', 'Whose name is on the receiving account?'),
    g: bi('حساب ضمان المشروع أو المالك المسجّل', 'Project escrow or the registered owner'),
    r: bi('حساب شخصي لوسيط أو "حوّل لي وأنا أسلّم"', "A broker's personal account, or \"send it to me and I'll pass it on\"") },
  { q: bi('هل أستطيع أخذ العقد لمحاميّ قبل أي دفع؟', 'Can I take the contract to my lawyer before paying anything?'),
    g: bi('طبعاً، خذ وقتك', 'Of course, take your time'),
    r: bi('العرض ينتهي اليوم / ادفع جدية حجز أولاً', 'The offer ends today / pay a reservation fee first') },
  { q: bi('ما المساحة الصافية المكتوبة في العقد؟', 'What net area is written in the contract?'),
    g: bi('رقم صافٍ محدد مع نسبة سماح صغيرة', 'A specific net figure with a small tolerance'),
    r: bi('المساحة إجمالية فقط', 'Only a gross figure') },
  { q: bi('ما كل الدفعات وتواريخها حتى الاستلام، بما فيها الصيانة والجراج؟', 'List every payment and date until handover, incl. maintenance and parking.'),
    g: bi('جدول مكتوب كامل', 'A full written schedule'),
    r: bi('"سنخبرك لاحقاً"', '"We\'ll tell you later"') },
  { q: bi('ما الغرامة على البائع أو المطور إن تأخر التسليم؟', 'What is the penalty on the seller/developer for late delivery?'),
    g: bi('نسبة شهرية مكتوبة', 'A written monthly percentage'),
    r: bi('لا يوجد / "لن نتأخر"', 'None / "we won\'t be late"') },
];

export function metricLines(m) {
  const lines = [];
  if (m.dti !== null) {
    // An unverified country cap is labelled as an estimate, never shown as settled fact.
    const est = m.dtiCap.verified ? bi('', '') : bi(' تقديري', ' estimate');
    lines.push(bi(`الأقساط من الدخل: ${Number.isFinite(m.dti) ? pct(m.dti) : 'لا يوجد دخل'} (الحد ${pct(m.dtiCap.value)}${est.ar})`, `Payments to income: ${Number.isFinite(m.dti) ? pct(m.dti) : 'no income'} (cap ${pct(m.dtiCap.value)}${est.en})`));
  }
  if (m.runwayMonths !== null) lines.push(bi(`الاحتياطي بعد الصفقة: ${months(m.runwayMonths)} شهر`, `Reserves after deal: ${months(m.runwayMonths)} months`));
  if (m.cashShortfall > 0) lines.push(bi(`عجز في السيولة المطلوبة الآن: ${Math.round(m.cashShortfall).toLocaleString()}`, `Cash shortfall now: ${Math.round(m.cashShortfall).toLocaleString()}`));
  if (m.effectiveRate !== null) lines.push(bi(`الفائدة المخفية في التقسيط: ${pct(m.effectiveRate)} سنوياً`, `Hidden installment rate: ${pct(m.effectiveRate)} a year`));
  if (m.area) lines.push(bi(`نسبة التحميل: ${pct(m.area.loading)}`, `Area loading: ${pct(m.area.loading)}`));
  m.dtiStress.forEach((s) => lines.push(bi(`لو انخفضت عملتك ${pct(s.devaluation)}: الأقساط ${pct(s.dti)} من دخلك`, `If your currency falls ${pct(s.devaluation)}: payments ${pct(s.dti)} of income`)));
  if (m.priceToRent) lines.push(bi(`السعر ÷ الإيجار السنوي: ${m.priceToRent.ratio.toFixed(1)} (أقل من 15 يميل للشراء، أكثر من 20 يميل للإيجار)`, `Price ÷ annual rent: ${m.priceToRent.ratio.toFixed(1)} (<15 favours buying, >20 favours renting)`));
  return lines;
}

const SKILL = {
  categoryId: 'real_estate',
  idPrefix: 're',
  categoryTitles: CATEGORY_TITLE,
  interrogation: INTERROGATION,
  metricLines,
  finalStep: bi('راجع العقد النهائي مع محامٍ مستقل قبل التوقيع.', 'Have an independent lawyer check the final contract before signing.'),
};

export const toSimulation = (evaluation, ctx) => buildSimulation(evaluation, SKILL, ctx);
