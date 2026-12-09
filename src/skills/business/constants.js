// Bands and country figures for the business & investment skill.
// Every figure carries `verified` and `source`. Research: docs/skills/business/research.md

export const BANDS = {
  revenueStress: 0.3, // revenue 30% below plan (convention, not a statistic)
  estimateOnlyStress: 0.5, // 50% when revenue is only the owner's own estimate
  thinBuffer: 1.5, // stressed runway under 1.5× the months to break even
  horizonMonths: 120, // simulation limit
  defaultRampMonths: 6,
  exposureYellow: 0.5, // of liquid net worth
  exposureRed: 0.8,
  materialStake: 0.1, // partnership stake above 10% of net worth needs a written agreement
  promisedRatioYellow: 2, // an unguaranteed promise above 2× the risk-free rate is a warning
  multipleYellow: 4, // price over 4× annual owner earnings
  minFranchiseesContacted: 3,
};

const rate = (value, source) => ({ value, verified: false, source });

// A guaranteed deposit or T-bill: what a business must beat, before any premium for risk and labour.
export const RISK_FREE = {
  EG: rate(0.25, 'Egypt T-bills around 25% in 2025'),
  SA: rate(0.05, 'SAMA policy rate about 4.5-5%'),
  AE: rate(0.045, 'CBUAE base rate about 4-5%'),
  US: rate(0.04, '3-month T-bill about 4%'),
  UK: rate(0.04, 'Bank Rate, not re-checked'),
  EU: rate(0.02, 'ECB deposit rate about 2%'),
};
for (const id of ['DE', 'FR', 'ES', 'IT', 'NL']) RISK_FREE[id] = RISK_FREE.EU;

export const getRiskFree = (jurisdictionId) => RISK_FREE[jurisdictionId] || rate(0.04, 'Generic estimate');

// Where to check an investment offer's licence and warning lists (names only; links unverified).
export const REGULATORS = {
  EG: ['الهيئة العامة للرقابة المالية (FRA) وقائمتها السلبية'],
  SA: ['هيئة السوق المالية (CMA)', 'البنك المركزي السعودي (ساما)'],
  AE: ['هيئة الأوراق المالية والسلع (SCA)', 'سلطة دبي للخدمات المالية (DFSA)', 'سوق أبوظبي العالمي (FSRA)'],
  US: ['هيئة الأوراق المالية (SEC)', 'FINRA BrokerCheck'],
  UK: ['هيئة السلوك المالي (FCA) وقائمة التحذيرات'],
  EU: ['الهيئة الرقابية الوطنية', 'الهيئة الأوروبية للأوراق المالية (ESMA)'],
  GENERAL: ['أداة IOSCO I-SCAN للتحذيرات الدولية'],
};
for (const id of ['DE', 'FR', 'ES', 'IT', 'NL']) REGULATORS[id] = REGULATORS.EU;

export const getRegulators = (jurisdictionId) => [...(REGULATORS[jurisdictionId] || []), ...REGULATORS.GENERAL];
