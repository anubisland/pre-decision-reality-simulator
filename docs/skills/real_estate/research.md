# Real Estate & Housing card (العقارات والسكن): research for the redesign

Status: research input for the redesign, not legal or financial advice. Researched 2026-12-09.
Legend: **[V]** means checked against a cited source in this session. **[U]** means unverified, a
conflicting source, or industry rule of thumb; it must be shown in the UI as an "estimate".
Rule for implementation: every [U] number should be a configurable constant with a `source`/`verified`
field, not a hard-coded truth.

Current state (read 2026-12-09): `src/data/categories.js` L1-67 has 4 MCQs (`re_docs`, `re_buffer`,
`re_inspect`, `re_urgency`) that add `riskDelta` points. `simulatorEngine.js` `JURISDICTION_INSIGHTS`
has one static note per country (EG 2.5% tax / Sehhat Tawqee; SA Ejar/Wafi/5% RETT; AE 4% DLD + 2%
broker; US closing 2-5%; UK). Nothing is computed from real numbers, and nothing can force a STOP.

---

## 1. Decision sub-types (branch first: `re_subtype`)

| Sub-type | Arabic | What is different / main risk |
|---|---|---|
| Buy ready unit | شراء وحدة جاهزة | Title chain, liens, physical defects, true closing cost. Price is checkable against comparables. |
| Buy off-plan | شراء على الخريطة / تحت الإنشاء | Counterparty (developer) risk is dominant: delivery delay, spec changes, escrow, license, long installments (FX/inflation), and the gap between gross and net area. Title is a contract right, not ownership. |
| Rent residential | إيجار سكني | Affordability (rent/income), deposit safety, contract registration (Ejar/Ejari), renewal/escalation terms, landlord ownership proof. Lower stakes, mostly reversible. |
| Buy/rent commercial | محل / مكتب تجاري | Zoning/licensed activity (ترخيص النشاط), foot traffic, key money (خلو رجل, Egypt), lease term vs business plan, VAT on commercial rent in KSA/UAE [U], fit-out sunk cost. Judge against a business cash-flow, not salary. |
| Land | أرض | Zoning and building permits (ترخيص البناء), "hand-claim" (وضع يد) and agricultural-land encroachment in Egypt, access/utilities, no income, highest title risk, illiquid. |
| Buy vs rent | شراء أم إيجار | A comparison mode: runs the breakeven calculator (§3.4) and asks about time horizon and mobility. Not a transaction itself. |

Cross-cutting branch inputs: `country` (EG/SA/AE/US), `purpose` (own home / investment / business),
`financing` (cash / bank mortgage / developer installments), `seller_type` (developer / individual /
broker-only).

---

## 2. Intake questions

Format: `id` question (type) why it matters, **when** asked.

### 2.1 Financial (مالي)
- `price` total price (number, currency). The base of every calculator. **All buy types.**
- `down_payment` down payment / مقدم (number). Drives the loan size and the cash left. **Buy.**
- `financing` cash / mortgage / developer installments (choice). Selects the calculators. **Buy.**
- `installment_monthly`, `installment_years`, `balloon_payments` (number, number, list of {amount, month}). Off-plan plans often hide quarterly or annual "dofaa" (دفعات سنوية) and a payment at handover. **Off-plan / developer plan.**
- `cash_price_offer` the price if paid cash (number). Needed for the effective-rate calculator (§3.5). **Off-plan.**
- `mortgage_rate`, `mortgage_years`, `rate_type` (number, number, fixed/variable). **Mortgage.**
- `net_income_monthly` household net income (number). The denominator for DTI. **Always.**
- `income_stability` salaried government / private / self-employed / remittance or FX income (choice). Variable income should mean a stricter band. **Always.**
- `other_debt_monthly` existing obligations: car, personal loan, cards (number). DTI must be total, not housing only (SAMA defines it as total monthly credit obligations, see §3.1). **Always.**
- `liquid_savings` cash after the deal (number). Emergency runway (§3.3). **Always.**
- `monthly_expenses` essential living costs excluding housing (number). **Always.**
- `rent_current` current rent (number). Buy-vs-rent and "payment shock". **Buy, buy-vs-rent.**
- `expected_rent_income` (number). For investors: yield check. **Purpose = investment.**
- `currency_of_income` vs `currency_of_price` (choice). FX mismatch, e.g. EGP salary vs USD-priced unit. **Always.**

### 2.2 Legal / title (قانوني / الملكية)
- `title_status` registered (مسجل بالشهر العقاري / صك / Title Deed) / primary contract only (عقد ابتدائي) / validity of signature only (صحة توقيع) / power of attorney (توكيل) / unknown (choice). The single strongest risk signal in Egypt. **Buy ready, land.**
- `chain_of_title_seen` full chain of prior contracts seen (yes/partial/no). **Buy ready, land (Egypt mainly).**
- `liens_checked` mortgage/lien/seizure certificate (شهادة سلبية / عدم ممانعة) checked (yes/no). **Buy.**
- `lawyer_review` an independent lawyer, not the developer's or broker's (yes/developer's lawyer/no). **Buy, commercial lease.**
- `contract_draft_read` the full contract was read before paying (yes/no). **Always.**
- `permit_verified` building permit / Wafi license / RERA project registration verified on the official portal (yes/told so/no). **Off-plan, land.**
- `zoning_matches_use` zoning matches intended use (yes/unknown/no). **Commercial, land.**
- `lease_registered` lease will be registered on Ejar / Ejari (yes/no). **Rent in SA/AE.**
- `seller_is_owner` the person signing is the registered owner or holds a valid, specific POA (yes/unknown/no). **Always.**
- `unit_in_dispute` known litigation, inheritance (ورثة) not partitioned, co-owners (yes/unknown/no). **Buy ready, land.**

### 2.3 Property / physical (العقار)
- `inspection` engineer inspection / several visits / one visit / brochure only (choice). **All except pure off-plan; for off-plan ask about site visit.**
- `gross_area`, `net_area` (number). Area loading (§3.6). **Buy, esp. off-plan Egypt.**
- `finishing_level` core-and-shell / semi-finished / fully finished (choice). Finishing can add a large % of cost [U]. **Buy.**
- `service_charge_annual` (number). Large recurring cost in UAE. **Buy (AE), any with HOA.**
- `maintenance_deposit` (number or %). Egypt compounds often charge a % at handover [U: commonly 5-10%]. **EG buy.**
- `utilities_connected` (yes/no). Water/power/gas meters often missing in new Egypt units [U]. **Buy, land.**
- `comparable_price_per_m2` (number) and `source` (choice). Overpayment check. **Buy.**

### 2.4 Developer / counterparty (المطور / الطرف الآخر)
- `developer_track_record` delivered projects on time, count (number) / unknown. **Off-plan.**
- `escrow_account` payments go to a project escrow account (yes/unknown/no). Mandatory in Dubai (Law 8 of 2007) and under Wafi in KSA. **Off-plan.**
- `payment_to` payee is developer escrow / developer company account / individual or broker personal account / cash (choice). **Always.**
- `delay_penalty_clause` a written penalty for late delivery (yes/no). **Off-plan.**
- `broker_licensed` broker holds RERA/REGA license (yes/unknown/no). **SA/AE.**
- `landlord_verified` landlord's ownership verified (yes/no). **Rent.**

### 2.5 Timing / pressure (التوقيت والضغط)
- `deadline_pressure` none / soft price-rise hint / "today only" (choice). Kept from current card.
- `deposit_before_docs` asked to pay a deposit (عربون / جدية حجز) before seeing documents (yes/no). **Always.**
- `days_considering` days since first seeing it (number). Under 7 days for a home purchase is a yellow flag [U, heuristic].
- `alternatives_viewed` number of comparable units seen (number). 0-1 is a yellow flag.

### 2.6 Personal fit / life plans (الملاءمة الشخصية)
- `horizon_years` how long you plan to stay or hold (number). Under ~5 years usually favours renting [U, heuristic]; drives breakeven.
- `job_mobility` likely relocation (low/medium/high). **Buy.**
- `household_change` marriage, children, elderly parents within the horizon (choice multi).
- `commute_minutes` (number). **Residential.**
- `age_at_last_installment` derived from age + term. Mortgage beyond retirement age is a flag; SAMA and banks cap term vs age [U on exact age].
- `emotional_driver` "I fell in love with it" / "everyone is buying" / "fear prices will rise" / rational need (choice). Bias detector (§6).

---

## 3. Calculators (deterministic, run in-app)

All results should be shown with the formula and the band that produced the label.

### 3.1 Payment-to-income (DTI, نسبة عبء الدين)
```
housing_payment = mortgage_or_installment_monthly (+ service_charge/12 for AE, + HOA for US)
DTI_total   = (housing_payment + other_debt_monthly) / net_income_monthly
DTI_housing = housing_payment / net_income_monthly
rent_ratio  = rent_monthly / net_income_monthly
```
Mortgage payment: `P = L * r / (1 - (1+r)^-n)`, with `r = annual_rate/12`, `n = years*12`.

Regulatory caps (what a bank may lend; NOT a "safe" level):
- **Egypt (CBE)**: installment at most 40% of income under CBE initiatives [V, Ahram, Banque Misr];
  a later FRA statement says 50% for mortgage-finance companies [V that it was reported; U whether in force]
  https://english.ahram.org.eg/NewsContent/50/1202/406200/AlAhram-Weekly/Economy/Central-Bank-of-Egypt-initiative-Towards-affordabl.aspx ,
  https://banquemisr.com/en/SMEs/Retail-Banking/Pages/The-Mortgage-Loan/Mid-income-citizens ,
  https://www.agbi.com/?p=160932 . CBE also raised the personal/auto DTI to 50% (Mubasher):
  https://english.mubasher.info/news/3575677/ . Developer installment plans are **not** covered by these caps.
- **Saudi (SAMA)**: total DTI caps in the Responsible Lending Principles: 33.33% of gross salary for
  salary-deducted credit (25% retirees); 55% total in general; 65% for MoH / REDF (Sakani) mortgage
  beneficiaries [V, partly: search summaries of the rulebook conflict on income bands; verify text]
  https://www.rulebook.sama.gov.sa/node/1971 ,
  https://www.sama.gov.sa/en-US/Laws/ConsumerProtectionRules/Responsible%20Lending%20Principles%20for%20Individual%20Customers.pdf
- **UAE (CBUAE)**: total debt burden ratio max 50% of gross income; LTV for a first home up to AED 5m
  commonly cited 80% (nationals) and 80% or 75% (expats, sources conflict), lower above AED 5m [V for 50% DBR
  by multiple secondary sources; U on current expat LTV] https://rulebook.centralbank.ae/node/2850 ,
  https://gulfnews.com/business/property/uae-central-bank-issues-mortgage-rules-1.1248536 ,
  https://www.expatfocus.com/united-arab-emirates/guide/united-arab-emirates-property-financing
- **US**: CFPB Qualified Mortgage historically 43% back-end DTI (now price-based); lender rule of thumb
  28% front-end / 36% back-end [U in this session; well-known, re-verify at
  https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/ ].

Suggested app bands (personal-safety bands, stricter than the caps; heuristic [U]):
| DTI_total | Label |
|---|---|
| ≤ 30% | Comfortable (مريح) |
| 30-40% | Manageable, needs buffer (مقبول بشروط) |
| 40% up to country cap | Stretched (مرهق) → yellow flag |
| > country cap (EG 40/50, SA 55/65, AE 50, US 43) | Red line (§4) |
For variable/self-employed/FX income: subtract 10 points from each band. Rent: ≤ 30% of net income is the
common guideline [U, heuristic].

### 3.2 True total cost (التكلفة الحقيقية)
```
total_cost = price
           + transfer_tax_or_fee + registration_fees + broker_fee + lawyer_fee
           + mortgage_fees (arrangement ~1% [U], valuation, insurance)
           + finishing_cost + maintenance_deposit + utility_connection
           + furnishing (optional)
cash_needed_upfront = down_payment + all fees due at signing
true_cost_over_term = total_cost + total_interest (or installment premium) + service_charges * years
```
Per-country defaults (configurable):
| Item | Egypt | Saudi | UAE (Dubai) | US |
|---|---|---|---|---|
| Transfer tax | 2.5% disposal tax on gross value, **legally on the seller** [V] https://english.ahram.org.eg/NewsContent/3/12/558663/Business/Economy/Real-estate-transaction-tax-in-Egypt-remains-at--t.aspx , https://taxsummaries.pwc.com/egypt/individual/other-taxes | 5% RETT on disposal value; applies to Saudi and non-Saudi buyers; RETT law in force 2025 [V] https://zatca.gov.sa/en/RulesRegulations/Taxes/Pages/RETTRegulation.aspx , https://saudigazette.com.sa/article/662810 ; who bears it is contractual (usually buyer in practice [U]); first-home exemption up to SAR 1m was historically available via Sakani [U] | DLD 4% of price (practice: buyer pays all 4% though law contemplates split [V conflicting]) https://www.propertyfinder.ae/blog/dld-fees-dubai/ ; off-plan Oqood also 4% via developer [V secondary] | Varies by state/county; closing costs 2-5% [U] |
| Registration | Shahr Aqari fees, sources range 0.5-3% [U, conflicting] https://www.expatfocus.com/egypt/guide/egypt-property-taxes | Notary/registry small [U] | Trustee/title deed fees + admin, a few thousand AED [U] | Recording fees [U] |
| Broker | ~1-2.5% [U] | up to 2.5% [U] | 2% + VAT customary [U] (current app note says 2%) | 5-6% typically seller-side historically [U] |
| Recurring | Maintenance deposit 5-10% at handover [U]; annual property tax under Law 196/2008 above an exemption threshold [U] | Low | Service charges per sq ft per year, can be material [U] | Property tax ~0.3-2.5%/yr, HOA, insurance [U] |
| VAT | n/a for resale homes [U] | Residential sale exempt from VAT, RETT instead [U] | Residential resale VAT exempt; first supply of new residential zero-rated [U] | n/a |

Output: `fees_pct_of_price` and `cash_shortfall = cash_needed_upfront - liquid_savings_before`.

### 3.3 Emergency runway (مدة الأمان)
```
monthly_burn_after = housing_payment + other_debt_monthly + monthly_expenses + service_charges/12
runway_months = liquid_savings_after_deal / monthly_burn_after
```
Bands [U, standard personal-finance guidance; 3-6 months is the usual US advice]:
< 3 months → red line if income is not stable, yellow if stable; 3-6 → yellow; ≥ 6 → green.
For off-plan with balloon payments, also check each balloon: `savings_at_month(m) ≥ balloon(m)` assuming
a savings rate the user enters; any shortfall → red line ("you cannot pay the handover payment").

### 3.4 Rent vs buy breakeven (شراء أم إيجار)
Yearly simulation for `y = 1..H`:
```
owner_cost(y) = interest_paid(y) + maintenance(≈1%/yr of value [U]) + service/property tax + insurance
                + opportunity_cost = (down_payment + upfront_fees) * r_alt
renter_cost(y) = rent * (1+g_rent)^(y-1)
owner_equity(H) = value*(1+g_price)^H - loan_balance(H) - selling_costs(≈2-5% [U])
net_owner(H) = Σ owner_cost + upfront_fees - (owner_equity(H) - down_payment)
net_renter(H) = Σ renter_cost - investment growth of (down_payment+fees) at r_alt
breakeven_year = first H where net_owner(H) ≤ net_renter(H)
```
Quick sanity ratio: price-to-annual-rent `P/R = price / (rent*12)`. Rule of thumb [U]: < 15 favours
buying, 15-20 neutral, > 20 favours renting (US-derived heuristic; in high-inflation EGP economies the
opportunity rate `r_alt` (bank certificates often 20%+ in 2023-25 [U]) dominates, so default `r_alt`
must be country-specific and user-editable). Gross rental yield `= rent*12/price`; flag investments
below the risk-free rate.

### 3.5 Off-plan installment vs cash discount: effective interest rate
Developer plans quote "0% interest" but the cash price is lower. Solve IRR:
```
cash_price = Σ_t payment_t / (1 + i)^t   (t in months, include down payment at t=0 and balloons)
effective_annual_rate = (1+i)^12 - 1
```
Implement with bisection on `i` in [0, 10%/month]. Compare to: local mortgage rate, bank deposit rate
(opportunity), and inflation. Interpretation: if effective rate < deposit rate, the installment plan is
cheap money (good, if the developer delivers); if > mortgage rate, the "discount" is a costly loan.
If `cash_price_offer` unknown → mark verdict incomplete for this calculator (ask the developer for it).

### 3.6 Gross vs net area loading (نسبة التحميل / المساحة الصافية)
```
loading_pct = (gross_area - net_area) / gross_area
real_price_per_net_m2 = price / net_area
```
Egypt sells on gross area incl. share of common areas; loading of ~15-25% is often described as typical,
> 30% suspicious [U, market practice, no official source found]. Use real_price_per_net_m2 for
comparisons.

### 3.7 Inflation / FX note for long installments
- Fixed EGP installments over 8-10 years lose real value if inflation is high: show
  `real_value_of_last_installment = installment / (1+π)^years`. This *favours* the buyer, but the risk
  shifts to the developer, who may delay or cut quality (a counterparty risk, not a free gain) [U, analysis].
- If price or installments are USD/indexed while income is local: stress test a 30% and 50% devaluation
  [U, stress sizes chosen by analogy to 2016 and 2024 EGP moves] and recompute DTI. DTI > cap under
  stress → yellow; DTI > cap now → red.
- Variable-rate mortgage (common in UAE after fixed period): stress +2 percentage points [U heuristic].

---

## 4. Red lines (hard STOP) vs yellow flags

Red lines override the score. Each shows the reason and the "what would unlock it" step.

| # | Red line (توقف) | Rationale |
|---|---|---|
| R1 | Payment goes to an individual's/broker's personal account or cash without receipt, for a developer unit | Classic fraud vector; escrow laws (Dubai Law 8/2007, Wafi) require project accounts [V Dubai: https://www.propertyfinder.ae/blog/dld-fees-dubai/ secondary] |
| R2 | Deposit/عربون demanded before seeing title documents and the contract | Money committed without knowing what is being bought |
| R3 | Seller is not the registered owner and no valid specific POA | Seller cannot transfer what they do not own |
| R4 | Off-plan in SA without a Wafi license, or in Dubai without a registered project/escrow, verified on the official portal | Both regimes make these mandatory [V partial: Wafi via secondary source only] |
| R5 | DTI_total above the country regulatory cap (§3.1) | If a bank may not lend this, the buyer should not borrow it from a developer |
| R6 | Upfront cash shortfall > 0 (cannot cover down payment + fees) or a future balloon cannot be met | Default leads to loss of paid amounts / penalties |
| R7 | Runway after deal < 3 months with unstable income | One shock = forced sale |
| R8 | Land/unit in known dispute, unpartitioned inheritance, or agricultural land without building permit (Egypt) | Demolition / unregistrable risk [U for exact legal status; consult lawyer] |
| R9 | Refusal to allow independent lawyer review or to give the contract in advance | Strong deception signal |
| R10 | Commercial use not permitted by zoning/license | Business cannot legally operate |

Yellow flags (proceed with conditions; each produces a concrete condition):
- Primary contract only (عقد ابتدائي) in Egypt, chain incomplete → condition: lawyer verifies chain + plan to register or file صحة ونفاذ (not صحة توقيع) [U legal detail].
- DTI 40% to cap; runway 3-6 months; variable or FX-mismatched income.
- Effective rate of installment plan > mortgage rate.
- Loading > 25%; price/net m² > 15% above comparables [U threshold].
- No delay-penalty clause; developer with < 2 delivered projects.
- "Today only" pressure; < 7 days considering; < 3 alternatives viewed.
- Horizon < breakeven year; high job mobility.
- Unregistered lease (Ejar/Ejari) in SA/AE → condition: register before paying.
- Unknown service charges / maintenance deposit.

---

## 5. Country specifics

### Egypt (مصر)
- **Registration**: Ownership transfers only via registration at the Real Estate Publicity Department
  (الشهر العقاري). Most resale units are held by a chain of primary contracts (عقود ابتدائية); "Sehhat
  Tawqee" (صحة توقيع) confirms only the signature, while a "Sehhat wa Nafaz" (صحة ونفاذ) judgment is the
  route toward enforceable transfer [U, legal practice; app note already states the first part].
  The 2020-21 amendments to the Real Estate Registration Law (Law 9 of 2022 amending Law 114/1946) tried
  to simplify registration [U, not verified this session].
- **Tax**: 2.5% disposal tax on the seller, gross value, reaffirmed Dec 2025 [V] (links §3.2). A July 2026
  income-tax amendment touching the disposal tax was reported but not read [U].
- **Off-plan / developers**: check the land allocation and ministerial decree (القرار الوزاري), building
  license, and whether the developer is on the New Urban Communities Authority list in new cities [U].
  There is no general mandatory escrow regime comparable to Dubai/Wafi [U, verify]; so counterparty risk
  is higher and the "developer guarantees" are contractual: delay penalties, bank guarantees, track record.
- **Mortgage**: CBE initiatives with subsidized rates (3%/8% historically for low/middle income) and a
  40% installment cap [V] https://www.ca-egypt.com/en/personal-banking/finance-your-needs/housing-finance-program-cbe-initiative/ .
- **Rent**: Old-rent law reform (Law 164 of 2025) phasing out old rent contracts was reported [U].

### Saudi Arabia (السعودية)
- **RETT 5%** on disposal value, law effective 2025, applies to Saudi and non-Saudi buyers [V] (links §3.2).
  Off-plan timing: due on/before notarization of the sale [V, PwC] https://www.pwc.com/m1/en/tax/documents/2025/saudi-arabia-rett-implementing-regulations-april-2025.pdf
- **Wafi (وافي)**: REGA program licensing off-plan sales with escrow [V secondary only]; verify on REGA
  portal. Red line R4.
- **Ejar (إيجار)**: mandatory electronic lease registration; unregistered leases are not enforceable
  documents [U on enforceability wording].
- **Sakani (سكني)**: MoMAH/REDF housing support; beneficiaries get the 65% DTI cap [V partial, SAMA].
  The "first home" RETT exemption up to SAR 1m [U, check current status after 2025 law].
- **Foreign ownership**: new non-Saudi ownership law (2025, effective 2026) [U].

### UAE (Dubai focus; other emirates differ)
- **DLD 4%** transfer fee + trustee and admin fees [V secondary]. **Oqood** registers off-plan contracts
  (developer collects the 4%) [V secondary].
- **Escrow**: Law No. 8 of 2007 requires project escrow accounts with approved banks [V secondary]
  https://www.engelvoelkers.com/ae/en/resources/property-transfer-in-dubai-understanding-the-legal-process
- **Ejari**: lease registration, fee about AED 155-220 depending on channel [V conflicting].
  Rent increases are capped by the RERA rental index (Decree 43 of 2013) [U].
- **RERA**: broker licensing, service-charge index; check developer/project on Dubai REST app [U].
- **Mortgage**: 50% DBR, LTV 80%/75% (verify), min 20-25% down + ~6-7% costs in cash [U for total].

### US (brief)
- Title search + title insurance, inspection contingency, appraisal contingency, earnest money held in
  escrow by a title/escrow company. DTI 36/43 guides [U]. Property tax and HOA are large recurring costs.
- Wire fraud (fake closing instructions emailed) is the top scam; FBI IC3 reports it annually [U in session].

---

## 6. Scams, traps and biases

| Trap | Detection question |
|---|---|
| Selling the same unit twice (Egypt primary contracts) | "Is the seller's contract registered or can you trace every prior contract to the original developer/registered owner?" |
| Fake POA / forged deed | "Have you verified the POA at the notary office that issued it?" |
| Unlicensed off-plan / no escrow | "What is the escrow account number and is the project on the official portal?" |
| Payment to personal account | "Whose name is on the receiving account?" (→ R1) |
| Fake landlord / rental deposit scam | "Have you seen the landlord's title and ID, and will the lease be registered?" |
| Inflated area (loading) | "What is the net area in the contract?" |
| "0% interest" installments | Compute §3.5 |
| Hidden balloons / handover payment | "List every payment and its date until handover." |
| Spec downgrade / delay without penalty | "Is there a written delivery date and penalty?" |
| Agricultural land / no permit (EG) | "Is there a building license for this exact plot?" |
| Wire/email fraud (US/UAE) | "Did you confirm payment instructions by phone to a known number?" |

Biases:
- **Urgency/scarcity** ("آخر وحدة", "السعر يزيد بكرة"): `deadline_pressure`, `days_considering`. Response: a
  real deal survives 72 hours.
- **Sunk cost** ("already paid the reservation"): ask "If you had paid nothing yet, would you still sign?"
- **FOMO / herd** ("everyone is buying in this compound"): `emotional_driver`; show breakeven and yield.
- **Anchoring** on the developer's "original price" or discount %: compare to price per net m² of comparables.
- **Optimism** about income growth and resale price: stress tests in §3.7.
- **Affect** ("fell in love"): require inspection and comparable viewing.
- **Authority/social proof** (celebrity ads, "big developer"): ask for delivered-projects evidence.

---

## 7. Verdict model

Three layers, evaluated in order:
1. **Completeness gate**: if any *blocking* input is missing, verdict = **"Cannot judge yet" (لا يمكن الحكم بعد)**
   with the list of what to obtain. Blocking inputs:
   - all buy: `price`, `net_income_monthly`, `liquid_savings`, `financing`, `title_status` (or `permit_verified` for off-plan), `payment_to`, `seller_is_owner`.
   - mortgage/installments: payment schedule (amount + dates incl. balloons).
   - off-plan: `escrow_account` / license status.
   - rent: `rent`, `net_income_monthly`, `landlord_verified`.
   "Unknown" answers to legal questions count as missing, not as neutral.
2. **Red lines**: any R1-R10 → **STOP (توقف)**, irrespective of score. Show each triggered rule and the unlock step.
3. **Score + conditions**: compute yellow flags. Weighting suggestion: financial (DTI, runway, shortfall)
   40%, legal/counterparty 35%, property/price 15%, behaviour/timing 10% [design choice].
   - 0 yellow flags and all calculators green → **GO (امضِ)**.
   - ≥1 yellow → **GO WITH CONDITIONS (امضِ بشروط)**: list each condition as a checkbox to be completed before signing.
   - ≥4 yellow flags or 2+ in financial category → downgrade to **STOP for now (توقف مؤقتاً)** [design choice].
Show the external-AI opinion as advisory only; it can never upgrade a STOP.

---

## 8. External AI prompt: what to ask it

Send structured data (sub-type, country, all inputs, all calculator outputs with formulas, triggered red
lines/yellow flags, and the in-app verdict). Ask the AI to do things it is better at than fixed rules:
1. **Check the contract text** if the user pastes clauses: find missing delay penalties, one-sided
   termination, forfeiture of paid amounts, vague specs, area defined as gross, unilateral price revision.
2. **Local market context**: is the price per net m² plausible for this city/compound now; known issues
   with this developer or area (asking it to state uncertainty and that it may be out of date).
3. **Current rules check**: flag any fee/cap in our data that it believes changed (we treat these as hints to re-verify, not truth).
4. **Scenario narrative**: explain the stress tests (devaluation, job loss, delay of 2 years) in plain Arabic.
5. **Questions to ask** the developer/landlord/lawyer: a tailored list of 10.
6. **Alternatives**: rent-and-invest, smaller unit, resale vs off-plan, different financing.
7. **Challenge our verdict**: argue the opposite case, and identify assumptions in our inputs that look wrong.
Constraints in the prompt: no investment advice framing, do not fabricate laws or numbers (say "verify"),
answer in the user's language, cite official portals by name (Shahr Aqari, REGA/Wafi, Ejar, DLD/Dubai REST, CBUAE, SAMA, CBE).

---

## Unverified / to re-check before shipping
- Current SAMA DTI bands (55% vs 65% income-band wording conflicts in summaries).
- CBUAE current expat LTV (75% vs 80%).
- Whether Egypt's 50% mortgage-finance cap (FRA) is in force; CBE 40% may be initiative-specific.
- Egypt registration fee %, maintenance deposit %, typical loading %, Law 9/2022 details, old-rent law.
- Saudi first-home RETT exemption status after the 2025 law; Ejar enforceability wording; Wafi details from an official REGA source.
- Dubai: who pays the 4% in law vs practice; Ejari fee; RERA rent cap decree.
- US 28/36 and QM 43% (not searched this session), closing cost ranges, property tax ranges.
- All "heuristic" bands (30% DTI comfort, P/R 15/20, 3-6 months runway, 7 days, devaluation 30/50%).
