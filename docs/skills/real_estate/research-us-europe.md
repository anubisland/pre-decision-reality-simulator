# Real estate constants — US & Europe research (2026-12-09)

[V] = confirmed in a primary/official source found in this pass. [U] = secondary source, conflicting, or from background knowledge not re-checked this pass.
All values are defaults for a user-editable simulator, not advice.

## 1. Suggested constants

| Country | dtiCap | buyerFeesPct (resale) | maintenanceDepositPct | altReturnRate | currency |
|---|---|---|---|---|---|
| US | 0.43 [U] (soft benchmark; see below) | 0.035 [U] | 0 | 0.04 [U] | USD |
| UK (England) | 0.35 [U] (LTI 4.5x, not DTI) | 0.03 [U] | 0 | 0.04 [U] | GBP |
| Germany | 0.35 [U] (no binding cap) | 0.10 [U] | 0 | 0.025 [U] | EUR |
| France | 0.35 [V] | 0.08 [U] | 0 | 0.025 [U] | EUR |
| Spain | 0.35 [U] (BdE guidance, no hard cap) | 0.10 [U] | 0 | 0.025 [U] | EUR |
| Italy | 0.33 [U] (bank practice) | 0.04 primary home / 0.11 other [U] | 0 | 0.03 [U] | EUR |
| Netherlands | 0.30 [U] (Nibud income tables, not DTI) | 0.03 [U] (0% starters ≤€555k) | 0 | 0.025 [U] | EUR |
| Europe (other) | 0.35 [U] | 0.07 [U] | 0 | 0.025 [U] | EUR |

## 2. Lending limits

| Country | Rule | Max LTV | Source |
|---|---|---|---|
| US | CFPB General QM no longer uses a 43% DTI cap (2020 rule moved to a price-based test). 43% is still a common underwriting benchmark; FHA/Fannie often allow up to ~45-50% [U] | 97% conventional, 96.5% FHA [U] | https://www.consumerfinance.gov/rules-policy/final-rules/qualified-mortgage-definition-under-truth-lending-act-regulation-z-general-qm-loan-definition/ [U] |
| UK | FPC: loans at LTI ≥4.5x limited to 15% of new lending (aggregate); 2025-26 changes moved the limit to an aggregate basis [V]. Affordability stress test recommendation withdrawn 2022 [U] | ~95% | https://www.bankofengland.co.uk/prudential-regulation/key-initiatives/high-loan-to-income-lending [V]; https://www.bankofengland.co.uk/prudential-regulation/publication/2026/october/high-loan-to-income-lending-policy-statement [V] |
| France | HCSF binding: effort rate ≤35% incl. insurance, max 25-year term, 20% of loans may deviate [V] | no cap; avg LTV 79.9% (2025) [V] | https://acpr.banque-france.fr/system/files/2026-07/202607_AS183_Financement_habitat_2025.pdf [V] |
| Germany | No binding DSTI/LTV limit in force (legal powers exist, WpHG/KWG §48u) [U] | 80-100% (banks) [U] | https://www.bundesbank.de [U] |
| Spain | No binding limit; Banco de España guidance ~30-35% effort; banks lend 80% LTV on main home [U] | 80% | https://www.bde.es [U] |
| Italy | No binding limit; banks use rata/reddito ≤ ~33% [U] | 80% (100% with Fondo Garanzia Prima Casa for under-36s) [U] | https://www.mef.gov.it [U] |
| Netherlands | Statutory LTV cap 100% of market value; LTI via Nibud tables set yearly in law [U] | 100% [U] | https://www.rijksoverheid.nl [U] |

## 3. Buyer purchase costs (resale home)

| Country | Transfer tax | Notary / registration | Broker (buyer) | Source |
|---|---|---|---|---|
| US | No federal; state/county transfer tax 0-~2% often seller-paid [U] | Closing costs 2-5% incl. title insurance, lender fees [U] | Buyer broker fee now negotiable post-2024 NAR settlement [U] | https://www.consumerfinance.gov/owning-a-home/ [U] |
| UK (England/NI) | SDLT 0% to £125k, 2% to £250k, 5% to £925k, 10%, 12%; FTB: 0% to £300k, 5% to £500k, no relief above £500k (from 1 Apr 2025). Scotland LBTT, Wales LTT differ [V] | Conveyancing + searches ~£1.5-3k [U] | Seller pays [U] | https://www.gov.uk/stamp-duty-land-tax/residential-property-rates [V]; https://www.gov.uk/hmrc-internal-manuals/stamp-duty-land-tax-manual/sdltm29805 [V] |
| Germany | Grunderwerbsteuer 3.5% (Bayern) to 6.5% (NRW, Brandenburg, Saarland, SH); typical ~5.5-6% [U, secondary tables disagree on some states] | Notar + Grundbuch ~1.5-2% [U] | Makler: split 50/50 since 2020, typically up to ~3.57% buyer share [U] | https://taxfoundation.org/de/data/all/eu-de/grunderwerbsteuersaetze-in-den-deutschen-bundeslaendern/ [U] |
| France | Frais de notaire on old property ~7-8% (DMTO up to 5.81%, many départements raised to 6.31% from 2025 except first-time buyers) [U] | included | usually in price (seller) [U] | https://www.service-public.gouv.fr [U] |
| Spain | ITP 6-10% typical, range ~4-13% by region; Madrid 6% (4% under-40 main home) [U] | Notario + Registro + gestoría ~1-2% [U] | usually seller [U] | https://administracion.gob.es/pag_Home/es/Tu-espacio-europeo/derechos-obligaciones/ciudadanos/residencia/compraventa-bienes-inmuebles/impuestos.html [V for regional variation]; https://www.idealista.com/en/news/legal-advice-in-spain/2026/07/28/819047-property-transfer-tax-in-spain-2026-rates-by-autonomous-community [U] |
| Italy | Private seller: imposta di registro 2% (prima casa) or 9% on cadastral value (prezzo-valore), + €50+€50 fixed [U] | Notaio ~1-2% [U] | Agenzia 2-4% + IVA, usually each side pays [U] | https://www.agenziaentrate.gov.it [U] |
| Netherlands | Overdrachtsbelasting 2% owner-occupied; 0% starters 18-34 up to €555k (2026), once; 8% non-occupier (2026) [V] | Notary + valuation + advice ~€3-6k; NHG fee 0.4% of loan (limit €470k 2026) [U] | Aankoopmakelaar optional [U] | https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/woning/overdrachtsbelasting/startersvrijstelling [V]; https://www.rijksoverheid.nl/onderwerpen/huis-kopen/vraag-en-antwoord/vrijstelling-overdrachtsbelasting [V] |

## 4. Recurring costs to flag

| Country | Items |
|---|---|
| US | Property tax ~0.3-2.2%/yr by state; HOA dues and special assessments; homeowners insurance (rising, esp. FL/CA) [U] |
| UK | Council tax; leasehold service charge + ground rent; buildings insurance [U] |
| Germany | Grundsteuer (reformed 2025); Hausgeld + Erhaltungsrücklage for flats (WEG) [U] |
| France | Taxe foncière; charges de copropriété; fonds de travaux (min 5% of budget) [U] |
| Spain | IBI; cuota de comunidad; derramas (special levies) [U] |
| Italy | IMU (exempt on primary home unless luxury); spese condominiali [U] |
| Netherlands | OZB, waterschapsbelasting; VvE service costs + reserve fund [U] |

## 5. Alternative return reference

| Ref | Value | Source |
|---|---|---|
| ECB deposit facility | 2.00% confirmed Dec 2025 [V]; FRED shows 2.50% late Nov 2026 [U, conflicting] | https://www.ecb.europa.eu/press/pr/date/2025/html/ecb.mp251218~58b0e415a6.en.html ; https://fred.stlouisfed.org/graph?id=ECBDFR |
| US fed funds | 3.75-4.00% after Oct 2026 meeting per secondary source [U]; Dec 2025 was 3.50-3.75% [V] — sources conflict | https://www.advisorperspectives.com/dshort/updates/2026/10/28/feds-interest-rate-decision-october-28-2026 ; https://federalreserve.gov/monetarypolicy/fomcminutes20251210.htm |
| BoE Bank Rate | ~3.75-4% [U] | https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate |

## 6. Official portals (title / registration / rental)

| Country | English | Arabic |
|---|---|---|
| US | County Recorder / Register of Deeds; CFPB; HUD | مكتب تسجيل المقاطعة؛ مكتب حماية المستهلك المالي (CFPB)؛ وزارة الإسكان (HUD) |
| UK | HM Land Registry; Registers of Scotland; Land & Property Services NI; Tenancy deposit schemes (DPS/MyDeposits/TDS) | السجل العقاري الملكي (HM Land Registry)؛ سجلات اسكتلندا؛ خطط حماية تأمين الإيجار |
| Germany | Grundbuchamt (Amtsgericht); Gutachterausschuss/BORIS (land values) | مكتب السجل العقاري (Grundbuchamt)؛ لجنة التقييم العقاري (BORIS) |
| France | Service de publicité foncière (SPF); cadastre.gouv.fr; DVF (sale prices) | مصلحة الإشهار العقاري؛ السجل المساحي (cadastre.gouv.fr)؛ قاعدة أسعار البيع DVF |
| Spain | Registro de la Propiedad (nota simple via registradores.org); Catastro (sedecatastro.gob.es) | سجل الملكية العقارية (نوتا سيمبلي)؛ السجل المساحي (Catastro) |
| Italy | Agenzia delle Entrate – Catasto & Conservatoria (visura); Comune (conformità urbanistica) | وكالة الإيرادات – السجل المساحي ومكتب الرهون (Visura)؛ البلدية (المطابقة العمرانية) |
| Netherlands | Kadaster; Huurcommissie | السجل العقاري الهولندي (Kadaster)؛ لجنة الإيجارات (Huurcommissie) |
| Europe (other) | National land registry / cadastre (EU e-Justice land registers portal) | السجل العقاري الوطني / بوابة السجلات العقارية للاتحاد الأوروبي |

## 7. Red flags

| Country | Red flags |
|---|---|
| US | Closing wire fraud (spoofed escrow email); skipping title insurance / title search (liens); waiving inspection or appraisal contingency; HOA special assessments; flood zone / insurance unavailability |
| UK | Leasehold: short lease (<80 yrs) and escalating ground rent; gazumping (offers not binding until exchange); cladding/EWS1 on flats; chain collapse |
| Germany | Grundschuld / Abteilung III & II encumbrances (Wegerecht, Nießbrauch) in Grundbuch; WEG Rücklage too low + pending Sonderumlage; no binding deal until notarised; Energieausweis/heating law (GEG) retrofit costs |
| France | Compromis: buyer 10-day withdrawal (rétractation) — not for seller; diagnostics (DPE G/F rental ban phases); copro debts/procédures; condition suspensive de prêt missing |
| Spain | Unpaid community / IBI debts follow the property; okupas (illegal occupation); always get a fresh nota simple (cargas, embargos); unlicensed builds (no cédula/licencia) |
| Italy | Conformità urbanistica/catastale mismatches (abusi edilizi) block sale; hidden ipoteche — check visura ipotecaria; condominium arrears (buyer liable for current + prior year) |
| Netherlands | Overbidding, "voorbehoud financiering" waived; erfpacht (ground lease) canon in Amsterdam etc.; inactive VvE without reserve fund |

## 8. Renters: deposits & registration

| Country | Deposit cap | Registration |
|---|---|---|
| US | State law; e.g. CA 1 month (AB 12, 2024) [U]; many states uncapped | None national |
| UK (England) | 5 weeks' rent (<£50k/yr) [U]; must be protected in approved scheme within 30 days [U] | Scheme protection; Renters' Rights Act 2025 reforms [U] |
| Germany | Max 3 months' net cold rent (BGB §551) [U] | Anmeldung (address registration) with Wohnungsgeberbestätigung |
| France | 1 month unfurnished / 2 months furnished (loi 1989) [U] | None; rent control zones (encadrement) |
| Spain | 1 month long-term housing (LAU art. 36) deposited with regional body [U] | Regional fianza deposit |
| Italy | Max 3 months (L. 392/1978) [U] | Contract registration with Agenzia Entrate within 30 days [U] |
| Netherlands | Max 2 months' basic rent (since 2023) [U] | Huurcommissie for disputes; points system (WWS) |
