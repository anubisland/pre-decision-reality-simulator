# Vehicles & Equipment card (المركبات والمعدات): research for the redesign

Status: research input for the redesign, not legal, mechanical or financial advice. Researched 2026-12-09.
Legend: **[V]** checked against a cited source in this session. **[U]** unverified, a commercial or
secondary source, conflicting sources, or a rule of thumb; show in the UI as "estimate / verify". Same
implementation rule as contracts and real estate: every number or legal reference is a configurable
constant with `source` and `verified` fields.

Current state (read 2026-12-09): `src/data/categories.js` (id `vehicles`) has generic MCQs
(`veh_inspect`, `veh_history`, ...) adding `riskDelta`; `simulationTemplates.js` has a static vehicles
template; `simulatorEngine.js` holds a few jurisdiction notes. Nothing computes TCO, affordability or
price-vs-market, and nothing can force a STOP (e.g. seller is not the owner).

**Hand-off with the contracts card.** Financing (APR vs flat rate, DTI, balloon, salary assignment,
early repayment) stays in `src/skills/contracts` (subtype `car_loan`). This card:
- asks only `financed` (yes/no), `monthly_payment`, `loan_term_months`, `down_payment`, `apr_or_flat_rate`;
- imports the contracts calculators (flat→APR conversion, total interest, DTI) to put the **financing
  cost** line into TCO and the payment into the affordability ratio; it does not re-judge the loan;
- shows a "check the loan itself in Contracts" link whenever `financed = yes`, prefilled with amount,
  term, rate. Loan red lines (blank fields, unlicensed lender, DTI breach) are raised there, not here,
  except that the **total car cost** affordability red line (R8) lives here because it includes
  fuel, insurance and maintenance.

---

## 1. Decision sub-types (branch first: `veh_subtype`)

| Sub-type | Arabic | Main risks |
|---|---|---|
| Buy new from agent/dealer | شراء سيارة جديدة (زيرو) من الوكيل/معرض | First-year depreciation ~20% [U]; "overprice" (أوفر برايس) in EG/Gulf for scarce models; forced add-ons (protection film, extended warranty, insurance); delivery delays after full payment; anchoring on monthly payment. |
| Buy used from dealer/showroom | مستعمل من معرض | Hidden accident/flood history, odometer rollback, showroom acting for unknown owner (consignment), "as is" with no warranty, dealer-financing markup. |
| Buy used from individual | مستعمل من فرد | Seller not the registered owner, POA chain (EG), unpaid fines/loan, cloned car, no consumer-law protection (UK CRA does not cover private sales [V]), pressure for cash fast. |
| Import a car | استيراد سيارة | Customs status not cleared, wrong engine-band duty, age limits, conformity (GSO/SASO in Gulf), shipping damage, fraud by "import agents", resale difficulty, no local warranty. |
| Long-term lease / rent | تأجير طويل الأجل / ليسنج | Mileage caps and excess-km charges, wear-and-tear charges at return, early-termination penalties, you never own it, insurance gaps. |
| Sell or trade-in | بيع / استبدال | Buyer drives without ownership transfer (fines/accidents remain yours: EG/UAE), payment fraud (fake transfer, bounced cheque), low trade-in hidden inside new-car discount. |
| Commercial vehicle / heavy equipment | مركبة تجارية / معدات ثقيلة | Utilisation lower than planned, operator cost, licensing per activity, spare parts availability, resale illiquidity, hours-meter tampering, financing via personal guarantee. |
| EV vs fuel (ICE/hybrid) | كهربائية أم بنزين | Home charging availability, grid/tariff, battery health on used EVs, faster depreciation (AAA/iSeeCars: EVs ~59% over 5 yrs [U]), service network thin in EG/parts of Gulf. |

Cross-cutting inputs: `country`, `currency`, `price`, `financed`, `usage_km_year`, `holding_years`.

---

## 2. Intake questions

Format: `id` question (type) why. **when**. Flags: `blocking` (unknown = missing), `positive`, `notAbove`.

### 2.1 Financial (مالي)
- `price` agreed/asking price (number, `positive`, blocking). **Always.**
- `market_price_estimate` median of 3+ comparable listings same model/year/km (number). §3.4. **Buy.**
- `net_income_monthly` take-home (number, `positive`, blocking). **Always except business.**
- `existing_debt_monthly` (number). Feeds the contracts DTI. **Always.**
- `liquid_savings` (number, blocking). Emergency buffer after down payment. **Always.**
- `down_payment` (number, `notAbove: price`). **Buy.**
- `financed` yes/no; if yes `monthly_payment`, `loan_term_months`, `rate_value`, `rate_type` → hand-off.
- `insurance_annual` quote, not guess (number). **Always.**
- `fuel_price` / `electricity_price` local unit price (number, default from constants per country [U]).
- `consumption` L/100 km or kWh/100 km (number, default by segment [U]).
- `maintenance_annual` (number, default % of price by age §3.1 [U]).
- `registration_annual` licence/road tax/inspection (number, default per country [U]).
- `parking_monthly` (number). **Always.**
- `extras_forced` mandatory add-ons or overprice paid on top (number). **New.**
- `trade_in_value` offered vs your own market estimate (numbers). **Sell/trade-in.**

### 2.2 Vehicle condition & history (حالة المركبة وتاريخها) — **all used / import / equipment**
- `year`, `mileage_km` (or `engine_hours` for equipment) (numbers, blocking).
- `independent_inspection` done at a centre I chose / seller's choice / not yet / seller refused (choice, blocking). "Refused" → R3.
- `inspection_result` clean / minor items / structural or chassis / airbag / flood signs / engine-gearbox (multi). **If inspected.**
- `accident_history` none per report / minor / major / unknown (choice).
- `flood_signs` none / suspected / confirmed (choice). Confirmed + undisclosed → R5.
- `odometer_consistent` service records, inspection history (MOT/Fahes), wear match the km (yes / doubts / no records).
- `service_records` full agency / partial / none (choice).
- `vin_checked` VIN/chassis on car = documents = history report (match / mismatch / signs of tampering / not checked) (blocking). Mismatch or tampering → R4.
- `history_report` source: Carfax/AutoCheck/NMVTIS (US), DVLA+HPI/Experian (UK), Absher/Muroor (SA), RTA/Tasjeel or dealer report (AE), traffic department "شهادة بيانات" (EG), Car-Pass (BE), none (choice).
- `paint_body` original / repainted panels / replaced panels (choice). EG market term "فابريكا" verified by paint meter [U].
- `ev_battery_soh` battery state-of-health % (number). **Used EV.**
- `recalls_open` checked official recall database (yes/no/open recall).

### 2.3 Legal & documents (قانوني ومستندات)
- `seller_is_registered_owner` yes / no, sells via POA / no, showroom for owner / unknown (blocking). Not owner without verifiable registered POA → R1.
- `poa_type` (EG) general registered at شهر عقاري with sale right / special for this car / unregistered paper / not seen; `poa_verified` checked with the notary office that it is valid and not revoked (yes/no).
- `liens_loans` car has bank loan/reservation (حظر بيع / رهن) / clear per official check / unknown (blocking). Unpaid lien → R2.
- `fines_cleared` traffic fines checked on official portal (yes/no/unknown).
- `transfer_plan` transfer at traffic/registry the same day as payment / later / "drive on POA" (choice). "Drive on POA" is a yellow flag (EG) and amber in AE.
- `customs_status` (import / imported used) cleared with paperwork seen / in transit / temporary admission (إفراج مؤقت/ سماح مؤقت) / unknown (blocking for import). Unknown or temporary → R9.
- `registration_valid` licence/Istimara/Mulkiya valid (yes/expired/no).
- `warranty` manufacturer remaining / dealer written / none (choice).

### 2.4 Seller and pressure (البائع والضغط)
- `deposit_before_inspection` asked for deposit before inspection/doc check (yes/no). yes + paid → R6.
- `payment_method` bank transfer to registered owner's account / certified cheque / escrow or at registry / cash / transfer to a third person's personal account (choice). Third-party personal account → R7.
- `urgency` "price today only", "another buyer coming" (yes/no).
- `price_below_market_pct` computed from §3.4. >20% below → flag + scam check.
- `seller_contact` met at registered address / only online, seller "abroad" / shipping-only (choice). Remote seller asking for payment before viewing → classic advance-payment scam.
- `test_drive` allowed incl. cold start / refused (choice).

### 2.5 Personal fit (الملاءمة)
- `usage_km_year` (number, blocking). Drives TCO per km, EV break-even, lease mileage cap.
- `holding_years` planned ownership (number, default 5).
- `parking` home private / street / paid (choice); `home_charging` yes/no (**EV**).
- `need_vs_want` replacing broken car / extra car / upgrade / status (choice). Behaviour flag only.
- `family_size`, `driving_pattern` city / highway / mixed (choice).

### 2.6 Business equipment (معدات للنشاط) — **commercial / heavy only**
- `revenue_per_hour_or_trip`, `utilisation_hours_month`, `operator_cost_month`, `fuel_per_hour`,
  `maintenance_per_hour`, `expected_resale_pct` (numbers). Payback §3.7.
- `contracts_secured` signed work contracts covering ≥ N months of payment (yes/partial/no).
- `activity_licence` vehicle/equipment licensed for this activity (yes/no/unknown).

Branching summary: `veh_subtype` picks blocks; `financed` opens hand-off fields; `fuel_type = EV` opens
EV fields; `country` swaps portal names and defaults; import shows customs block only.

---

## 3. Calculators

### 3.1 Total cost of ownership (TCO) — `calcTco`
Monthly:
```
dep_m       = (price + extras_forced − resale_value(holding_years)) / (holding_years × 12)
energy_m    = usage_km_year/12 × consumption/100 × unit_price
insurance_m = insurance_annual / 12
maint_m     = maintenance_annual / 12          (default: price × maintRate(age) / 12)
reg_m       = registration_annual / 12
finance_m   = total_interest_and_fees / loan_term_months   (from contracts calculator, 0 if cash)
opportunity = down_payment × savings_rate / 12  (optional, show separately)
TCO_m       = dep_m + energy_m + insurance_m + maint_m + reg_m + parking_monthly + finance_m
TCO_per_km  = TCO_m × 12 / usage_km_year
```
Show the breakdown; depreciation is usually the largest line on a new car. AAA's annual "Your Driving
Costs" uses the same component split (depreciation, fuel, insurance, maintenance, licence/registration,
finance) [U] https://newsroom.aaa.com/tag/your-driving-costs/
Default `maintRate` (of purchase price per year) by age: 0-3 yrs 1.5%, 4-7 yrs 3%, 8+ yrs 5% [U, design
rule of thumb, make configurable].

### 3.2 Depreciation curve — `resaleValue(price, ageNow, years, profile)`
Declining-balance with a heavier first year:
```
year 1: ×(1 − d1), each later year: ×(1 − dn)
default d1 = 0.20, dn = 0.15  → ~55-60% lost after 5 years
```
Sources: ~20% first year, ~55-60% in 5 years (KBB) [U, KBB states both 55% and 60%]
https://www.kbb.com/car-depreciation/ ; iSeeCars average 49.1% over 5 years via Experian [U]
https://www.experian.com/blogs/ask-experian/how-much-do-cars-depreciate-per-year/ ; up to 60% by year 5
(Credit Karma) [U] https://www.creditkarma.com/auto/i/how-car-depreciation-affects-value
Profiles: `standard`, `ev` (d1 0.25 [U]), `high_retention` (popular Japanese makes in Gulf/EG, dn 0.10
[U]), `high_inflation_EG` (nominal EGP prices of used cars rose with devaluation 2022-2024, so model in
USD-equivalent or show "real" value [U]). For a used car start the curve at its current age.

### 3.3 Affordability — `carCostShareOfIncome`
```
share_all = (TCO_m excluding depreciation + monthly_payment) / net_income_monthly
```
Bands (configurable):
- ≤ 10% of gross (≈ 12-15% of take-home) green: 20/4/10 rule = 20% down, ≤ 4-year loan, total
  transport costs ≤ 10% of gross monthly income [U, consistent across Chase/LendingTree]
  https://www.chase.com/personal/auto/education/buying/what-is-the-20-4-10-rule-for-car-buying ;
  https://www.lendingtree.com/auto/20-4-10-rule/
- 15-20% of take-home: yellow (Y1). Common guidance "car payment ≤ 10-15% of take-home" [U]
  https://www.acorns.com/learn/borrowing/how-much-car-can-i-afford/
- > 25% of take-home, or payment pushes total DTI over the country cap from contracts constants, or
  `liquid_savings` after down payment < 3 months of expenses → R8 (red line).
Note: the rule is US-centric and criticised as unrealistic in 2026 [U]
https://www.clickorlando.com/news/local/2026/02/10/dollars-sense-why-the-idea-of-20410-is-broken —
present as a guideline band, not a law. Also check 20% down and ≤ 48 months as separate yellow flags.

### 3.4 Price vs market — `priceVsMarket`
```
gap_pct = (price − market_price_estimate) / market_price_estimate
```
- gap > +10%: overpaying (yellow, negotiate); EG "overprice" on new cars counted here.
- −10%..+10%: fair.
- < −15%: "too good" → yellow + scam/defect questions forced; < −25% with any legal unknown → STOP FOR NOW.
Adjust comparables for km: ±1% per 10,000 km difference from the comparable's km [U, heuristic].

### 3.5 EV vs ICE break-even — `evBreakEven`
```
annual_diff = (ICE energy + ICE maint) − (EV energy + EV maint) + (ICE tax − EV tax)
extra_capex = (EV price − incentives) − ICE price
breakeven_years = extra_capex / annual_diff       (∞ if annual_diff ≤ 0)
also compare resale at holding_years using profiles in §3.2
```
Show also: without home charging, use public fast-charging price (often 2-4× home) [U].
EV maintenance ≈ 30-40% lower than ICE [U] (configurable). If breakeven_years > holding_years → "EV
costs more over your horizon" (info, not a flag).

### 3.6 Lease vs buy — `leaseVsBuy` (horizon = lease term)
```
lease_total = upfront + monthly × term + expected_excess_km × rate_per_km + wear_charges_estimate
buy_total   = price + finance_cost − resale_value(term) + extra_maint_buy
```
Excess km: `max(0, usage_km_year × years − allowance)`. If usage exceeds allowance by > 15% → yellow.

### 3.7 Business equipment payback — `equipmentPayback`
```
monthly_net = revenue_per_unit × utilisation − operator − fuel − maint − insurance − finance_m
payback_months = (price − down-payment-funded-by-loan handled in finance_m) / monthly_net
ROI_year = (12 × monthly_net + resale_value_change) / price
```
Stress: utilisation −30%. If monthly_net ≤ 0 under stress → STOP FOR NOW; if payback > 60% of
expected useful life → yellow. Useful-life defaults by class [U].

### 3.8 Import landed cost (EG / Gulf) — `importLandedCost`
```
CIF = price + freight + insurance
duties = CIF × customs_rate(origin, engine_cc) ; dev_fee = CIF × devRate(engine_cc)
VAT = (CIF + duties + dev_fee + table_tax) × vat_rate ; landed = CIF + all + clearance + registration
```
EG: EU-origin cars customs-exempt under EU-Egypt agreement since 2019 but development fee, table tax
and 14% VAT apply (approx. totals 18% ≤1600cc, 34% 1600-1999cc, 52.5% ≥2000cc) [U, commercial guide]
https://www.yallamotor.com/news/2025-car-import-customs-duties-in-egypt-full-guide-tax-rates-and-cost-calculations-54641 ;
non-EU customs 40% ≤1600cc, 135% above [U, sources conflict: another cites 30%/100%]
https://www.wcshipping.com/blog/step-by-step-guide-how-to-import-cars-into-egypt-2025 ; EG customs
authority is the source of record https://www.customs.gov.eg [U]. GCC common customs tariff 5% on cars
+ VAT (SA 15%, AE 5%) [U] https://zatca.gov.sa . Import rates must be marked "verify with customs
broker/authority" in UI, always.

---

## 4. Red lines (STOP) vs yellow flags

### Red lines (any one → STOP, show unlock step)
| id | Test | Unlock |
|---|---|---|
| R1 | Seller is not the registered owner and there is no POA verifiable at the official registry (EG شهر عقاري; AE/SA: no transfer on registry) | Buy only from owner, or verify POA at issuing office + transfer at traffic dept same day |
| R2 | Unpaid loan/lien/sale ban (حظر بيع / رهن) on the car, or unknown after asked | Lender's clearance letter and lien removed in registry before payment |
| R3 | Seller refuses independent inspection of buyer's choice | Walk away or make sale conditional on inspection |
| R4 | VIN/chassis mismatch between car, documents and report, or signs of tampering | No unlock; report to police/traffic |
| R5 | Flood or major structural (chassis) damage found and not disclosed / price not reflecting it | Walk away (undisclosed); disclosed + priced → becomes yellow Y-damage |
| R6 | Deposit paid or demanded before inspection and document check | Do not pay; if already paid, stop further payments |
| R7 | Payment to a personal account that is not the registered owner's, or cash with no receipt and no same-day transfer | Pay at registry/bank to owner, certified cheque, escrow |
| R8 | Total car cost beyond affordability (§3.3 red band) or emergency savings < 3 months after down payment | Cheaper car, bigger down payment, wait |
| R9 | Imported car with unknown / temporary / uncleared customs status | Customs release documents and registration check before payment |
| R10 | (sell) Handing over the car without ownership transfer or before cleared payment | Transfer at registry against cleared funds |

### Yellow flags (categories match `verdictCore` FLAG_WEIGHT)
Financial: price > market +10% (Y1); price < market −15% (Y2, also behaviour); car costs 15-25% of
take-home (Y3); down < 20% or loan > 48 months (Y4, from 20/4/10); negative equity at year 1 (loan
balance > resale) (Y5); lease excess km > 15% (Y6); equipment payback > 60% life (Y7); forced add-ons
or overprice > 5% of price (Y8).
Legal: buying via POA even if verified (EG "عربية بتوكيل") (Y9); fines not checked (Y10); no written
warranty from dealer (Y11); registration expired (Y12); transfer planned "later" (Y13); open recall (Y14).
Property (vehicle condition): inspection at seller-chosen centre (Y15); minor-to-moderate disclosed
accident (Y16); repainted/replaced panels (Y17); partial/no service records (Y18); odometer doubts (Y19);
used EV battery SoH < 80% (Y20) [U threshold]; no test drive (Y21).
Behaviour: urgency "today only" (Y22); seller remote/only online (Y23); status/upgrade purchase with
working car (Y24); decided before seeing alternatives (Y25).

---

## 5. Country specifics

### EG — Egypt
- **Transfer**: at the traffic unit (وحدة المرور) with both parties or registered POA; technical
  inspection by traffic engineer; data certificate (شهادة بيانات) shows fines and status [U]
  https://www.yallamotor.com/news/how-to-transfer-vehicle-ownership-in-egypt-a-complete-guide-53015 ;
  https://al-ain.com/article/transferring-car-ownership-in-egypt . Until transfer, the registered
  owner remains liable for fines/legal issues [U, same sources]. Online: traffic services via
  https://ppo.gov.eg (Egypt Digital) [U].
- **POA (توكيل بيع)**: issued at شهر عقاري notary offices; buyer must verify it is valid and not
  revoked; a general POA can be revoked or the car resold → buyer exposed [U]
  https://rern.gov.eg (Real Estate Publicity and Notarization) [U]. Market practice of driving for years
  on a POA is a known risk (Y9).
- **Inspection**: no national periodic inspection like MOT; buyer uses private inspection centres
  (فحص كمبيوتر/شاسيه/دهان) [U]; agency service history via dealer.
- **Insurance**: compulsory third-party (bodily injury) insurance with licence, Law 72/2007 [U]
  https://fra.gov.eg
- **Consumer protection**: Consumer Protection Law 181/2018, 14-day return for goods incl. defective
  products; car-specific duties on agents (spare parts, warranty) [U] https://cpa.gov.eg
- **Import**: see §3.8; used imports age limits (personal cars generally ≤ current year + 1 for
  commercial import; expat schemes differ) [U].

### SA — Saudi Arabia
- **Transfer**: online via Absher (seller initiates, buyer accepts, fees paid) and Muroor [U]
  https://www.absher.sa ; https://www.moi.gov.sa
- **Inspection**: MVPI periodic technical inspection (Fahas); online booking mandatory; private cars
  first at 3 years after licence then annually [U] https://mvpi.com.sa/en ;
  https://gulfnews.com/world/gulf/saudi/online-appointments-mandatory-for-periodic-technical-inspections-of-all-vehicles-in-saudi-arabia-1.98483343
- **Insurance**: compulsory motor insurance, verified electronically (Najm/IA) [U] https://www.ia.gov.sa
- **Consumer**: Ministry of Commerce, agency warranty obligations [U] https://mc.gov.sa
- **Import**: SASO conformity certificate required [U] https://saso.gov.sa ; customs 5% + 15% VAT [U].

### AE — UAE (Dubai example)
- **Transfer**: RTA vehicle ownership transfer (Mulkiya) via RTA app/centres; requires passing test
  for used cars, insurance in buyer's name, fines cleared [U] https://www.rta.ae
- **POA risk**: a POA does not change registry ownership; seller can revoke or resell [U]
  https://gulfnews.com/ask-gulf-news/ask-gulf-news-can-a-seller-resell-a-car-after-issuing-a-power-of-attorney-in-the-uae-1.500489934
- **Inspection**: RTA-approved centres (Tasjeel, Shamil) [U].
- **Insurance**: compulsory, minimum third-party [U].
- **Consumer**: Federal Law 15/2020 on consumer protection [U] https://moec.gov.ae

### US
- **History**: NMVTIS approved providers (title, brand, junk/salvage, odometer) [V]
  https://vehiclehistory.bja.ojp.gov/nmvtis_understandingvhr ; Carfax/AutoCheck commercial [U].
- **Odometer fraud**: NHTSA estimates >450,000 vehicles/yr sold with false readings, >$1bn/yr cost [V]
  https://www.nhtsa.gov/odometer-fraud
- **Dealer used cars**: FTC Used Car Rule Buyers Guide (warranty or "As Is"); no federal cooling-off;
  returns only if dealer offers in writing [V] https://consumer.ftc.gov/buying-used-car-dealer ;
  https://www.ftc.gov/business-guidance/resources/dealers-guide-used-car-rule
- **Lemon laws**: state laws, mainly new cars, typically repeated repair attempts within warranty
  window [U] https://www.ftc.gov/selected-industries/automobiles
- **Recalls**: https://www.nhtsa.gov/recalls [U]. Insurance: state minimum liability [U].

### UK
- **CRA 2015**: dealer sales only (not private/auction); 30-day short-term right to reject; then
  repair/replace, later rejection with usage deduction [V]
  https://www.which.co.uk/consumer-rights/advice/the-second-hand-car-i-bought-has-a-problem-what-are-my-rights
- **Checks**: DVLA vehicle enquiry + MOT history (free, https://www.gov.uk/check-mot-history) [U]; HPI/
  Experian for outstanding finance, stolen, write-off categories [U]. V5C logbook: seller must be the
  registered keeper at that address [U] https://www.gov.uk/vehicle-registration
- **MOT**: annual from 3rd year [U] https://www.gov.uk/getting-an-mot
- **Insurance**: compulsory third party (Road Traffic Act 1988) [U].

### EU (DE, FR, ES, IT, NL)
- **Inspection**: periodic roadworthiness under Directive 2014/45/EU (first ≤4 yrs, then ≤2 yrs) [U]
  https://eur-lex.europa.eu/eli/dir/2014/45/oj ; national: DE TÜV/DEKRA (HU), FR contrôle technique
  (<6 months old report required to sell a car >4 yrs) [U] https://www.service-public.fr ; ES ITV; IT
  revisione; NL APK; odometer: NL NAP check [U] https://www.rdw.nl
- **Consumer**: 2-year legal guarantee from dealers (Directive 2019/771; used goods can be reduced to
  1 yr by agreement), burden of proof on seller first 1 yr [U] https://eur-lex.europa.eu/eli/dir/2019/771/oj ;
  14-day withdrawal only for distance/online sales (Directive 2011/83) [U].
- **Insurance**: compulsory motor liability (Directive 2009/103) [U].
- **Transfer**: DE Zulassungsstelle; FR ANTS certificat de cession; ES DGT; IT PRA/ACI; NL RDW [U].

### GENERAL
Show heuristics only, all [U]; direct user to the national traffic/registry authority.

---

## 6. Scams, traps and biases

| Trap | Detection question |
|---|---|
| Odometer rollback | Do service/inspection records and wear (pedals, seat, steering) match the km? (NHTSA tip) |
| Curbstoning (unlicensed dealer posing as private seller) | Is the seller's name on the registration? Many cars listed by the same number? |
| Cloned car / stolen car with copied plates & VIN | VIN on chassis, windscreen, door = documents = report? (R4) |
| Flood car resold in another region | Musty smell, silt under carpets, rust on seat rails; history report brand (R5) |
| "Price today only / another buyer" | Real sellers wait 48 h for an inspection (Y22) |
| Deposit to "reserve" before viewing, seller "abroad", car "with shipping company" | Never pay before seeing car + papers (R6) |
| Payment to a relative/friend account | Pay owner only (R7) |
| Car sold on revocable POA, resold twice | Verify POA, transfer at registry (R1/Y9) |
| Fake escrow / fake bank-transfer screenshot (seller side) | Wait for cleared funds at your bank (R10) |
| Overprice and forced add-ons on new cars (EG/Gulf) | Itemised invoice; compare agent list price (Y8) |
| Trade-in lowballing hidden in "discount" | Price the trade-in separately (§3.4) |
| Monthly-payment framing | Show total cost and TCO, not just instalment |

Biases: **emotional attachment** after a test drive (cool-off: decide next day); **anchoring on the
monthly payment** (always show total price, term, TCO); **anchoring on asking price** (use market
median); **sunk cost** (already paid inspection/travel → still walk away); **status/upgrade** (Y24);
**optimism about maintenance** on old luxury cars (show maintRate by age); **scarcity** (overprice).

---

## 7. Verdict model (same as `verdictCore.js`)

1. **Red lines → STOP (توقف)**, score 85+.
2. **Completeness → CANNOT JUDGE YET (INCOMPLETE)**: blocking inputs per path:
   - all: `price`, `usage_km_year`, `net_income_monthly`, `liquid_savings`;
   - used/import: `year`, `mileage_km`, `independent_inspection`, `vin_checked`, `seller_is_registered_owner`, `liens_loans`;
   - import: `customs_status`; business: `utilisation_hours_month`, `revenue_per_hour_or_trip`;
   - financed: `monthly_payment` (`notAbove` price), `loan_term_months`.
   Invalid numbers (negative, zero price, down payment > price) count as missing.
3. **Yellow flags** with FLAG_WEIGHT (financial 12, legal 10, property 6, behaviour 4):
   none → **GO**; any → **GO WITH CONDITIONS** (checklist from flag unlocks);
   ≥2 financial or score ≥ threshold (same as other cards) → **STOP FOR NOW**.
4. Hand-off: if financed, show contracts-card verdict side by side; worst of the two wins in the summary
   [design choice].

---

## 8. External-AI prompt (what to ask)

Send: country, subtype, make/model/year/trim/engine/km, price, market estimate, inspection report text,
history report summary, TCO breakdown, flags raised. Ask the AI to:
1. List **model/year-specific known defects** and recalls (gearbox, turbo, CVT, timing chain, EV
   battery), and what to inspect for them; cite sources.
2. Give a **fair market price range** in that country for that km/condition, with listing sources and date.
3. **Read the inspection report**: separate safety-critical, expensive-soon, cosmetic; estimate repair
   costs; say whether the price should drop and by how much.
4. Expected **maintenance and parts availability** for that model locally; resale liquidity.
5. For EV: battery warranty terms and SoH meaning; charging availability where the user lives.
6. For import: current duty band and documents for that engine size/origin, flagged "verify with customs".
7. Do not override red lines; do not give loan advice (refer to contracts card).
