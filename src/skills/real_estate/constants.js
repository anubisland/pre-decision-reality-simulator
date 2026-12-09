// Country figures and safety bands for the real-estate skill.
// Every figure carries `verified` and `source` so the UI can label estimates.
// Full research and links: docs/skills/real_estate/research.md

export const DTI_BANDS = {
  // Personal-safety bands, stricter than the regulators' lending caps (heuristic).
  comfortable: 0.3,
  manageable: 0.4,
  // Variable, self-employed or FX income gets every band lowered by this much.
  unstableIncomePenalty: 0.1,
};

export const RUNWAY_MONTHS = { red: 3, green: 6 }; // heuristic, standard 3-6 months guidance

export const TIMING = { minDaysConsidering: 7, minAlternativesViewed: 3 }; // heuristic

export const AREA = { loadingYellow: 0.25 }; // Egypt market practice, unverified

export const FX_STRESS = [0.3, 0.5]; // devaluation sizes, by analogy to 2016 / 2024 EGP moves

export const COUNTRIES = {
  EG: {
    dtiCap: { value: 0.4, verified: true, source: 'CBE mortgage initiatives (Ahram, Banque Misr)' },
    buyerFeesPct: { value: 0.03, verified: false, source: 'Registration 0.5-3% + lawyer; 2.5% disposal tax is on the seller' },
    maintenanceDepositPct: { value: 0.08, verified: false, source: 'Compounds commonly charge 5-10% at handover' },
    altReturnRate: { value: 0.2, verified: false, source: 'Bank certificates 2023-25, user-editable' },
    officialPortals: ['الشهر العقاري', 'هيئة المجتمعات العمرانية الجديدة'],
  },
  SA: {
    dtiCap: { value: 0.55, verified: false, source: 'SAMA Responsible Lending: 55% general, 65% Sakani (summaries conflict)' },
    buyerFeesPct: { value: 0.075, verified: true, source: '5% RETT (ZATCA, 2025 law) + up to 2.5% brokerage' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'Not customary' },
    altReturnRate: { value: 0.05, verified: false, source: 'Deposit rates, user-editable' },
    officialPortals: ['إيجار', 'وافي (الهيئة العامة للعقار)', 'سكني', 'ناجز'],
  },
  AE: {
    dtiCap: { value: 0.5, verified: true, source: 'CBUAE debt burden ratio 50% (secondary sources)' },
    buyerFeesPct: { value: 0.07, verified: false, source: '4% DLD (verified, secondary) + 2% broker + trustee/admin' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'Annual service charges instead' },
    altReturnRate: { value: 0.045, verified: false, source: 'Deposit rates, user-editable' },
    officialPortals: ['دائرة الأراضي والأملاك (DLD)', 'Dubai REST', 'إيجاري', 'RERA'],
  },
  US: {
    dtiCap: { value: 0.43, verified: false, source: 'Common lender benchmark; CFPB General QM no longer a hard 43% cap' },
    buyerFeesPct: { value: 0.035, verified: false, source: 'Closing costs 2-5%' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'n/a; HOA dues and property tax are recurring' },
    altReturnRate: { value: 0.04, verified: false, source: 'Fed funds / Treasury, sources conflict for late 2026' },
    officialPortals: ['مكتب تسجيل المقاطعة (County Recorder)', 'مكتب حماية المستهلك المالي (CFPB)', 'وزارة الإسكان (HUD)'],
  },
  // Europe: see docs/skills/real_estate/research-us-europe.md
  UK: {
    dtiCap: { value: 0.35, verified: false, source: 'Stand-in; the real limit is loan-to-income 4.5x (Bank of England, verified)' },
    buyerFeesPct: { value: 0.03, verified: false, source: 'SDLT bands (first-time-buyer relief verified, gov.uk) + conveyancing' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'Leasehold service charge and ground rent are recurring' },
    altReturnRate: { value: 0.04, verified: false, source: 'Bank Rate, not re-checked' },
    officialPortals: ['السجل العقاري الملكي (HM Land Registry)', 'سجلات اسكتلندا (Registers of Scotland)', 'خطط حماية تأمين الإيجار'],
  },
  DE: {
    dtiCap: { value: 0.35, verified: false, source: 'No binding cap; lender practice' },
    buyerFeesPct: { value: 0.1, verified: false, source: 'Transfer tax 3.5-6.5% by state + notary/registry ~1.5-2% + broker up to ~3.57%' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'WEG reserve contributions are recurring' },
    altReturnRate: { value: 0.025, verified: false, source: 'ECB deposit rate (2.00% verified Dec 2025; later figures conflict)' },
    officialPortals: ['مكتب السجل العقاري (Grundbuchamt)', 'لجنة التقييم العقاري (BORIS)'],
  },
  FR: {
    dtiCap: { value: 0.35, verified: true, source: 'HCSF binding 35% effort rate, 25-year max term (ACPR 2026 report)' },
    buyerFeesPct: { value: 0.08, verified: false, source: 'Notary fees incl. ~5.8-6.3% transfer duties on resale' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'Copropriété charges and taxe foncière are recurring' },
    altReturnRate: { value: 0.025, verified: false, source: 'ECB deposit rate' },
    officialPortals: ['مصلحة الإشهار العقاري (Service de publicité foncière)', 'السجل المساحي (cadastre.gouv.fr)', 'قاعدة أسعار البيع (DVF)'],
  },
  ES: {
    dtiCap: { value: 0.35, verified: false, source: 'Lender practice (Banco de España guidance)' },
    buyerFeesPct: { value: 0.1, verified: false, source: 'ITP varies by region (verified that it varies), + notary/registry' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'Community fees and IBI are recurring' },
    altReturnRate: { value: 0.025, verified: false, source: 'ECB deposit rate' },
    officialPortals: ['سجل الملكية العقارية (Registro de la Propiedad – nota simple)', 'السجل المساحي (Catastro)'],
  },
  IT: {
    dtiCap: { value: 0.33, verified: false, source: 'Lender practice ~1/3 of income' },
    buyerFeesPct: { value: 0.04, verified: false, source: 'Primary home: 2% registration tax + notary + agency; ~11% for other homes' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'Condominium fees are recurring' },
    altReturnRate: { value: 0.03, verified: false, source: 'BTP / ECB rate' },
    officialPortals: ['وكالة الإيرادات – السجل المساحي (Agenzia delle Entrate – Catasto)', 'البلدية – المطابقة العمرانية (Comune)'],
  },
  NL: {
    dtiCap: { value: 0.3, verified: false, source: 'Nibud income tables (not re-checked)' },
    buyerFeesPct: { value: 0.03, verified: true, source: '2% transfer tax for owner-occupiers (Belastingdienst) + notary/valuation; ~1% for starters aged 18-34' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'VvE contributions and erfpacht canon are recurring' },
    altReturnRate: { value: 0.025, verified: false, source: 'ECB deposit rate' },
    officialPortals: ['السجل العقاري الهولندي (Kadaster)', 'لجنة الإيجارات (Huurcommissie)'],
  },
  EU: {
    dtiCap: { value: 0.35, verified: false, source: 'Generic European estimate' },
    buyerFeesPct: { value: 0.07, verified: false, source: 'Generic European estimate; ranges ~2% to over 10%' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'n/a' },
    altReturnRate: { value: 0.025, verified: false, source: 'ECB deposit rate' },
    officialPortals: ['بوابة السجلات العقارية للاتحاد الأوروبي (EU e-Justice)', 'الكاتب العدل المحلي'],
  },
};

// GENERAL (and any unlisted id) has no researched figures: use conservative generic values.
export const GENERIC_COUNTRY = {
  dtiCap: { value: 0.4, verified: false, source: 'Generic conservative cap' },
  buyerFeesPct: { value: 0.05, verified: false, source: 'Generic estimate' },
  maintenanceDepositPct: { value: 0, verified: false, source: 'n/a' },
  altReturnRate: { value: 0.05, verified: false, source: 'Generic estimate' },
  officialPortals: [],
};

export function getCountry(jurisdictionId) {
  return COUNTRIES[jurisdictionId] || GENERIC_COUNTRY;
}
