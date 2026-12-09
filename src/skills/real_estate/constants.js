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
    dtiCap: { value: 0.43, verified: false, source: 'CFPB Qualified Mortgage historical 43%' },
    buyerFeesPct: { value: 0.035, verified: false, source: 'Closing costs 2-5%' },
    maintenanceDepositPct: { value: 0, verified: false, source: 'n/a' },
    altReturnRate: { value: 0.045, verified: false, source: 'Treasury yields, user-editable' },
    officialPortals: ['County recorder', 'CFPB'],
  },
};

// UK and GENERAL have no researched figures yet: use conservative generic values.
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
