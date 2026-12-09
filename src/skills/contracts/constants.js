// Country figures for the contracts & financial-commitments skill. Consumer-credit caps
// are separate from the housing caps in real_estate/constants.js.
// Every figure carries `verified` and `source`. Research: docs/skills/contracts/research.md

export const BANDS = {
  paymentShareYellow: 0.3, // single new payment above 30% of income (design choice)
  variableIncomePenalty: 0.1, // variable income lowers the payment-share band (as in real estate)
  runwayRed: 1, // months, for money lent away (design choice)
  runwayYellow: 3,
  upfrontFeesYellow: 0.03, // of the amount
  minDaysConsidering: 3,
  legalCostsPct: 0.07, // added to a guarantor's worst case (5-10% heuristic)
};

const cap = (value, verified, source) => ({ value, verified, source });
const DESIGN = 'No binding consumer cap; app design threshold';

export const COUNTRIES = {
  EG: {
    dtiCap: cap(0.5, true, 'CBE consumer instalments ≤ 50% of income (Dec 2019, secondary source)'),
    aprHigh: cap(0.35, false, 'App threshold, about 1.5x recent CBE policy rate'),
    registers: ['البنك المركزي المصري (CBE)', 'الهيئة العامة للرقابة المالية (FRA)'],
  },
  SA: {
    dtiCap: cap(0.45, true, 'SAMA: credit obligations excl. real-estate finance ≤ 45% of income'),
    aprHigh: cap(0.2, false, 'App threshold'),
    registers: ['البنك المركزي السعودي (ساما)', 'سمة (SIMAH)'],
  },
  AE: {
    dtiCap: cap(0.5, false, 'CBUAE debt-burden ratio 50% (2011 regulation)'),
    aprHigh: cap(0.2, false, 'App threshold'),
    registers: ['مصرف الإمارات المركزي (CBUAE)', 'الاتحاد للمعلومات الائتمانية (AECB)'],
  },
  US: {
    dtiCap: cap(0.4, false, DESIGN),
    aprHigh: cap(0.25, false, 'App threshold; 36% is the Military Lending Act ceiling'),
    registers: ['سجل المقرضين الأمريكي (NMLS)', 'مكتب حماية المستهلك المالي (CFPB)'],
  },
  UK: {
    dtiCap: cap(0.4, false, `${DESIGN}; FCA requires a sustainable-affordability check`),
    aprHigh: cap(0.25, false, 'App threshold'),
    registers: ['سجل هيئة السلوك المالي (FCA Register)', 'خدمة أمين المظالم المالية (FOS)'],
  },
};

// EU members share the Consumer Credit Directive (14-day withdrawal, creditworthiness check).
const EU_DEFAULT = {
  dtiCap: cap(0.4, false, `${DESIGN}; EU CCD2 creditworthiness assessment applies from 20 Nov 2026`),
  aprHigh: cap(0.15, false, 'App threshold; several states set usury ceilings'),
  registers: ['الجهة الرقابية المالية الوطنية', 'بوابة الاتحاد الأوروبي للمستهلك'],
};
for (const id of ['DE', 'FR', 'ES', 'IT', 'NL', 'EU']) COUNTRIES[id] = EU_DEFAULT;

export const GENERIC_COUNTRY = {
  dtiCap: cap(0.4, false, DESIGN),
  aprHigh: cap(0.2, false, 'App threshold'),
  registers: [],
};

export const getCountry = (jurisdictionId) => COUNTRIES[jurisdictionId] || GENERIC_COUNTRY;
