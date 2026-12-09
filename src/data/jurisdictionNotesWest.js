// Country notes for the US and Europe, merged into JURISDICTION_INSIGHTS in
// simulatorEngine.js. Research and sources: docs/skills/real_estate/research-us-europe.md

export const WEST_JURISDICTION_INSIGHTS = {
  DE: {
    real_estate: {
      ar: 'ملاحظة (ألمانيا): لا شيء ملزم قبل التوثيق عند الكاتب العدل (Notar). افحص السجل العقاري (Grundbuch) بحثاً عن رهون (Grundschuld)، واحتياطي الصيانة في جمعية الملاك (WEG). الرسوم على المشتري قد تصل 10% (ضريبة نقل 3.5%–6.5% حسب الولاية + توثيق وتسجيل + عمولة).',
      en: 'Germany Note: nothing binds until notarised. Check the Grundbuch for a Grundschuld or other encumbrances and the owners\' association (WEG) reserve. Buyer costs can reach ~10% (3.5–6.5% transfer tax by state + notary/registry + broker share).',
    },
    default: {
      ar: 'سياق السوق (ألمانيا): العقود الكبيرة تحتاج توثيقاً رسمياً؛ راجع النص الكامل قبل موعد الكاتب العدل.',
      en: 'Germany Context: major contracts require notarisation; review the full text before the notary appointment.',
    },
  },
  FR: {
    real_estate: {
      ar: 'ملاحظة (فرنسا): بعد توقيع الوعد بالبيع (compromis) للمشتري حق الانسحاب خلال 10 أيام. أصرّ على شرط الحصول على القرض، وافحص تقييم الطاقة (DPE)؛ تقييم F/G يمنع التأجير تدريجياً. البنوك ملزمة بحد 35% للأقساط من الدخل.',
      en: 'France Note: after signing the compromis the buyer has a 10-day withdrawal right. Insist on a loan condition clause and check the DPE energy rating; F/G homes face rental bans. Banks must keep payments within 35% of income.',
    },
    default: {
      ar: 'سياق السوق (فرنسا): تحقق من فترات التراجع القانونية وشروط الإلغاء المكتوبة.',
      en: 'France Context: check statutory withdrawal periods and written cancellation terms.',
    },
  },
  ES: {
    real_estate: {
      ar: 'ملاحظة (إسبانيا): اطلب مستخرج سجل حديث (nota simple) من سجل الملكية، وشهادة بعدم وجود ديون للعمارة أو ضريبة عقارية (IBI) لأنها تنتقل للمشتري. تأكد أن العقار غير مشغول بشكل غير قانوني (okupas). ضريبة النقل تختلف حسب الإقليم.',
      en: 'Spain Note: get a fresh nota simple from the Property Registry and certificates of no community-fee or IBI debt, as these pass to the buyer. Confirm the property is not illegally occupied (okupas). Transfer tax varies by region.',
    },
    default: {
      ar: 'سياق السوق (إسبانيا): القواعد تختلف بين الأقاليم؛ تحقق من الإقليم المحدد.',
      en: 'Spain Context: rules differ by autonomous community; check the specific region.',
    },
  },
  IT: {
    real_estate: {
      ar: 'ملاحظة (إيطاليا): تحقق من المطابقة العمرانية والمساحية (conformità urbanistica e catastale) في البلدية، ومن الرهون عبر الوكالة الضريبية (visura ipotecaria)، ومن متأخرات العمارة للسنة الحالية والسابقة التي قد تنتقل إليك.',
      en: 'Italy Note: verify building and cadastral compliance with the Comune, check mortgages via a visura ipotecaria, and ask for condominium arrears for the current and prior year, which can pass to you.',
    },
    default: {
      ar: 'سياق السوق (إيطاليا): اطلب كل المستندات عبر الكاتب العدل (notaio) قبل أي دفعة.',
      en: 'Italy Context: obtain all documents through the notaio before any payment.',
    },
  },
  NL: {
    real_estate: {
      ar: 'ملاحظة (هولندا): لا تتنازل عن شرط التمويل في العرض. افحص هل الأرض بحق انتفاع (erfpacht) برسوم سنوية، وهل جمعية الملاك (VvE) نشطة ولديها احتياطي. ضريبة النقل 2% للسكن الشخصي، و0% للمشترين من 18 إلى 34 سنة حتى حد معين.',
      en: 'Netherlands Note: do not waive the financing condition. Check whether the land is erfpacht (ground lease with annual fees) and whether the VvE is active with a reserve. Transfer tax is 2% for owner-occupiers, 0% for buyers aged 18–34 up to a limit.',
    },
    default: {
      ar: 'سياق السوق (هولندا): راجع السجل العقاري (Kadaster) قبل أي التزام.',
      en: 'Netherlands Context: check the Kadaster before committing.',
    },
  },
  EU: {
    real_estate: {
      ar: 'ملاحظة (أوروبا): الرسوم والضرائب تختلف كثيراً بين الدول (من 2% إلى أكثر من 10%). الأرقام هنا تقديرية؛ تحقق من السجل العقاري الوطني عبر بوابة العدالة الأوروبية (e-Justice) ومن كاتب عدل محلي.',
      en: 'Europe Note: fees and taxes vary widely by country (from ~2% to over 10%). Figures here are estimates; verify via the national land register (EU e-Justice portal) and a local notary.',
    },
    default: {
      ar: 'سياق السوق (أوروبا): القوانين تختلف حسب الدولة؛ اعتمد على المصادر الرسمية للدولة المحددة.',
      en: 'Europe Context: laws differ by country; rely on official sources for the specific country.',
    },
  },
};
