# Business & Investment card (الأعمال والاستثمار): research for the redesign

Status: research input for the redesign, not legal, investment or tax advice. Researched 2026-12-09.
Legend: **[V]** checked against a cited source in this session. **[U]** unverified, secondary source,
rule of thumb, or a URL given from domain knowledge but not opened this session; show in the UI as
"estimate / verify". Same implementation rule as contracts, real estate and vehicles: every number or
legal reference is a configurable constant with `source` and `verified` fields.

Current state (read 2026-12-09): `src/data/categories.js` (id `business`, sample scenario: 40% partner in
a restaurant, friend runs operations, no detailed partnership contract) uses generic MCQs adding
`riskDelta`; `simulationTemplates.js` has a static business template; `simulatorEngine.js` has a few
jurisdiction notes. Nothing computes break-even, runway, promised-return plausibility or exposure, and
nothing can force a STOP (e.g. unlicensed "guaranteed 10% monthly" scheme).

**Hand-offs (do not duplicate).**
- **Contracts card** (`src/skills/contracts`): business loans, personal guarantees (كفالة شخصية),
  leases signed for the shop, supplier contracts. This card asks `borrowed_amount`, `loan_monthly`,
  `personal_guarantee` (yes/no) and links to Contracts prefilled. The guarantee red line (R8) fires here
  as "exposure" but the legal analysis of the guarantee happens there. Reuse
  `src/skills/contracts/constants.js` consumer-credit caps / rate defaults only for the cost-of-debt line.
- **Vehicles card** (`src/skills/vehicles`): any vehicle or equipment purchase inside the business plan.
  Equipment payback already exists there (§3.7 of vehicles research); this card takes its result as an
  input cost line, it does not recompute it.
- **Real estate card**: buying (not leasing) the premises.

---

## 1. Decision sub-types (branch first: `biz_subtype`)

| Sub-type | Arabic | Main risks |
|---|---|---|
| Start a new small business (shop, restaurant, online) | بدء مشروع جديد | Revenue overestimated, ramp-up slower than planned, fit-out overruns, rent locked for years, licensing delays, runway ends before break-even. Restaurants/retail have thin margins [U]. |
| Buy an existing business | شراء مشروع قائم | Inflated/unaudited accounts, hidden debts and tax arrears, lease not transferable, staff end-of-service liabilities, owner-dependent customers who leave with the seller, "goodwill" paid for nothing. |
| Buy a franchise | شراء امتياز تجاري (فرانشايز) | High upfront fee + royalties, territory not protected, franchisor supply mark-ups, weak brand locally, fake or unregistered franchisor, no disclosure document. |
| Enter a partnership / take a partner | الدخول في شراكة / إدخال شريك | No written agreement, unclear roles, one partner controls the bank account, no exit/buy-out or deadlock clause, unlimited personal liability in a simple partnership (شركة تضامن). |
| Invest money in someone else's business (silent partner, مضاربة, family) | تمويل مشروع شخص آخر (شريك موصٍ / مضاربة / عائلي) | No visibility of accounts, no say in decisions, money treated as a "loan" or a "gift" depending on outcome, family pressure prevents enforcement, no exit. |
| Invest in an "investment opportunity" offered by a person/company | فرصة استثمارية يعرضها شخص/شركة | Ponzi / pyramid, unlicensed forex/crypto "account manager", guaranteed fixed monthly returns, withdrawal blocked later, money sent to a personal account or wallet. Highest scam risk; can force STOP. |
| Expand an existing business | توسعة مشروع قائم | Second branch cannibalises the first, management stretched, expansion funded by short-term debt, the original unit's numbers used as proof without adjusting for location. |

Cross-cutting inputs: `country`, `currency`, `amount_invested`, `own_or_borrowed`.

---

## 2. Intake questions

Format: `id` question (type) why. **when**. Flags: `blocking` (unknown = missing), `positive`, `notAbove`.
Categories as in `verdictCore`: financial / legal / property / behaviour.

### 2.1 Capital & exposure (رأس المال والتعرّض) — financial, **always**
- `amount_invested` total cash you put in (number, `positive`, blocking).
- `net_worth_liquid` savings + liquid investments you have in total (number, `positive`, blocking).
- `emergency_fund_after` months of living expenses left after investing (number). < 3 → yellow, 0 → R7.
- `borrowed_amount` part of `amount_invested` that is borrowed (number, `notAbove: amount_invested`).
  > 0 → hand-off to Contracts with `loan_monthly`.
- `personal_guarantee` you sign personally for business debt/lease (yes/no/asked). yes → R8 + hand-off.
- `can_afford_to_lose` if the whole amount is lost, can your household still pay essentials? (yes / partly / no).
- `household_income_depends` the business will be the only family income (yes/no).

### 2.2 Plan numbers (أرقام الخطة) — financial, **start / buy / franchise / expand**
- `startup_costs` one-off: fit-out, equipment, deposit, licences, initial stock, franchise fee (number, blocking).
- `fixed_costs_monthly` rent, salaries incl. own salary, utilities, subscriptions, loan instalment (number, blocking).
- `variable_cost_pct` cost of goods + payment fees + delivery commission as % of sales (number 0–100).
- `expected_revenue_monthly` at steady state (number, blocking).
- `ramp_months` months to reach steady-state revenue (number, default 6–12 [U]).
- `revenue_evidence` (multi): signed contracts / pre-orders or deposits / pilot sales for ≥1 month /
  comparable shop's real figures seen / market study only / my estimate only. "Estimate only" → yellow
  Y1 and the stress test is doubled.
- `rent_lock_years` lease commitment (number) → hand-off to Contracts for lease terms.
- `licences_status` all obtained / applied / not started / don't know which are needed (choice, blocking).
- `owner_salary_included` (yes/no). No → warn: break-even is overstated.

### 2.3 Experience (الخبرة) — behaviour
- `sector_experience_years` worked in this exact sector (number).
- `managed_before` managed P&L/staff before (yes/no).
- `full_time_commitment` you will run it yourself full time / part time / someone else runs it (choice).

### 2.4 Partnership terms (شروط الشراكة) — legal, **partnership / silent partner / family**
- `written_agreement` signed and notarised/registered / signed only / draft / verbal (choice, blocking).
  Verbal or draft with material capital → R4.
- `legal_form` LLC/ذات مسؤولية محدودة / simple partnership تضامن / limited partnership توصية /
  sole proprietorship in partner's name / nothing registered (choice, blocking).
  "Registered in partner's name only" → yellow or red (your capital has no legal title).
- `capital_contributions_documented` each partner's contribution in cash/in kind valued in writing (yes/no).
- `profit_split` and `loss_split` stated (yes/no). Note: in Sharia-based مضاربة losses fall on capital
  provider unless mudarib negligent; in musharakah losses follow capital ratio [U].
- `roles_defined` who manages, who signs, salary for working partner (yes/no).
- `bank_control` joint signatures / I have view access / partner alone, I see reports / partner alone, no
  visibility (choice). Last option → R5.
- `exit_clause` buy-out formula, right of first refusal, valuation method (yes/no).
- `deadlock_clause` mediation/arbitration, casting vote (yes/no).
- `non_compete` partner cannot run a competing business (yes/no).
- `relationship` friend / family / stranger introduced by someone (choice) — behaviour flag for §6.

### 2.5 Due diligence when buying (الفحص النافي للجهالة) — legal/property, **buy existing / franchise resale**
- `accounts_type` audited 2–3 years / bank statements match / seller's own sheets / none (choice, blocking).
  None or "own sheets" without bank match → R9.
- `tax_clearance` official certificate of no tax/social-insurance arrears (yes/no/unknown, blocking).
- `debts_checked` supplier debts, loans, liens, court cases checked in registry (yes/no).
- `lease_transfer` landlord consent in writing / lease ends < 2 yrs / unknown (choice) → Contracts.
- `staff_liabilities` accrued end-of-service, unpaid wages, insurance (amount known / unknown).
- `seller_earnings_annual` seller's discretionary earnings / owner earnings (number) → §3.7 multiple.
- `asking_price` (number, positive).
- `customer_concentration` top customer % of revenue (number). > 30% → yellow [U threshold].
- `seller_stays_transition` (months).

### 2.6 Franchise disclosure (الإفصاح في الامتياز) — legal, **franchise**
- `disclosure_document` received FDD/disclosure ≥ 14 days before signing (US) or equivalent (yes/no).
- `franchisor_registered` registered franchisor in country (SA franchise registry; yes/no/unknown).
- `franchise_fee`, `royalty_pct`, `marketing_fee_pct`, `total_initial_investment` (numbers).
- `spoke_to_franchisees` with ≥ 3 current and 1 former franchisee (yes/no).
- `territory_exclusive` (yes/no); `supply_obligation` must buy supplies from franchisor (yes/no).

### 2.7 Investment-offer screen (فحص العرض الاستثماري) — legal/behaviour, **investment opportunity**
- `offer_entity` company name (text) → external AI check against registries (§8).
- `licensed` found on regulator register with matching name/licence no. / claims licence, not found /
  licensed abroad only / don't know (choice, blocking). Not found → R2.
- `on_warning_list` appears on regulator warning/negative list or IOSCO I-SCAN (yes/no/not checked).
- `promised_return_pct` and `promised_period` monthly/annual (number + choice).
- `return_guaranteed` (yes/no). yes + high → R1.
- `what_generates_return` clearly explained real activity / trading/"bot"/arbitrage / "secret strategy" / referral fees (choice).
- `payment_method` bank transfer to company account at licensed broker / cash / crypto wallet /
  personal account of an individual (choice). Last three → R3.
- `withdrawal_terms` can withdraw anytime with written terms / lock-up / "fees to withdraw" / withdrawn before? (choice).
- `referral_reward` paid for bringing new investors (yes/no) → pyramid signal.
- `pressure_secrecy` "limited slots", "don't tell the bank", deadline (multi).
- `contact_channel` met via social media / WhatsApp/Telegram group / friend who already "earns" (choice).

### 2.8 Expansion (التوسعة) — **expand**
- `current_unit_profit_monthly` audited (number); `months_profitable` (number).
- `new_unit_cost`, `funding_source` own cash / short-term loan / supplier credit (choice).

Branching: `biz_subtype` picks blocks 2.2–2.8; 2.1 and 2.3 always; `borrowed_amount > 0` or
`personal_guarantee = yes` opens the Contracts hand-off; `country` swaps registry names and rates.

---

## 3. Calculators

### 3.1 Break-even — `calcBreakEven`
```
contribution_margin = 1 − variable_cost_pct/100
breakeven_revenue_m = fixed_costs_monthly / contribution_margin
breakeven_units_m   = fixed_costs_monthly / (price_per_unit − variable_cost_per_unit)   (optional)
gap_pct             = (breakeven_revenue_m − expected_revenue_monthly) / expected_revenue_monthly
```
Months to break-even with linear ramp (revenue grows from r0 to R over `ramp_months`):
first month m where revenue(m)·contribution_margin ≥ fixed_costs_monthly; if never → "does not break
even at plan figures" (red-text, Y3).

### 3.2 Runway with 30% shortfall stress — `calcRunway`
```
cash_available  = amount_invested − startup_costs
burn(m)         = fixed_costs_monthly − revenue(m)·contribution_margin       (≥ 0)
runway_months   = first m where Σ burn(1..m) > cash_available
stress          = same with revenue(m) × 0.7 (× 0.5 if revenue_evidence = estimate only)
buffer_ratio    = runway_months_stress / months_to_breakeven_stress
```
buffer_ratio < 1 → R10 (runs out of cash before break-even, no buffer); 1–1.5 → yellow. 30% stress is a
convention, not a statistic [U]; SBA advises planning for start-up costs and working capital
(https://www.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs) [U].

### 3.3 Payback period — `calcPayback`
`payback_months = amount_invested / steady_monthly_profit` (after owner salary). > 60 months for a small
shop → yellow [U rule of thumb].

### 3.4 ROI / annualised return vs risk-free — `calcReturn`
```
annual_return = steady_monthly_profit × 12 / amount_invested
excess        = annual_return − risk_free[country]
```
`risk_free` constants (configurable, verify at build): EG T-bill ~25%+ in 2025 [U]; SA SAMA rate ~4.5–5% [U];
AE ~4–5% [U]; US 3-month T-bill ~4% [U] (https://fred.stlouisfed.org/series/DTB3); UK Bank Rate [U]
(https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate); EU ECB deposit rate [U].
Show: "a guaranteed deposit pays X; this business must beat X plus a premium for the risk and your labour".

### 3.5 Promised-return plausibility — `calcPromisedReturn` (investment offer)
```
annualised = (1 + monthly_pct/100)^12 − 1
ratio      = annualised / risk_free[country]
```
Rules: `return_guaranteed && ratio > 2` → R1; ratio > 3 without guarantee → Y8 strong warning; any fixed
"X% every month" regardless of markets → Y8. Show compounding: 10%/month = 214%/year; 5%/month = 80%/year.
SEC lists "guaranteed high returns with little or no risk" and "overly consistent returns" as Ponzi red
flags (https://www.investor.gov/protect-your-investments/fraud/types-fraud/ponzi-scheme) [V via domain
knowledge, page not opened: U].

### 3.6 Share of net worth at risk — `calcExposure`
```
exposure_pct = amount_invested / net_worth_liquid
borrowed_pct = borrowed_amount / amount_invested
```
Guidance: only money you can afford to lose for speculative offers (FCA ScamSmart / Investor.gov
general advice) [U]. Thresholds (configurable): exposure > 50% → yellow; > 80% or emergency fund 0 → R7;
borrowed > 0 for an "investment opportunity" → R7.

### 3.7 Valuation sanity (buying a business) — `calcMultiple`
`multiple = asking_price / seller_earnings_annual`. Typical main-street small businesses sell around
2–3× seller's discretionary earnings (BizBuySell Insight reports ~2.3–2.6×) [U]
(https://www.bizbuysell.com/insight-report/). > 4× → yellow; earnings unverified → multiple shown as
"not computable" + R9.

### 3.8 Franchise total investment — `calcFranchise`
`total = franchise_fee + fit-out + equipment + initial stock + working capital (≥ 3–6 months)`;
`ongoing = (royalty_pct + marketing_fee_pct) × revenue`. Compare with franchisor's FDD Item 7 range (US)
[U]. Royalty 4–8% typical [U]. Add ongoing % into `variable_cost_pct` before break-even.

### 3.9 Survival statistics — honest presentation
- US BLS: ~20% of new establishments close in the first year (2013 cohort fell 20.4 pp in year 1); 34.7%
  of establishments born in 2013 still operating in 2023 [V]
  (https://www.bls.gov/opub/ted/2024/34-7-percent-of-business-establishments-born-in-2013-were-still-operating-in-2023.htm).
  Tables: https://www.bls.gov/bdm/bdmage.htm [V exists].
- About half survive 5 years (BLS table, commonly cited) [U].
- Present as: "In the US, about 1 in 5 new businesses close within a year and about 1 in 3 is still open
  after 10 years. Closure is not always failure (some are sold or retired). Your numbers matter more
  than averages." Never claim "90% of businesses fail" (no source). No equivalent official series used
  for EG/SA/AE — say "no reliable local statistic".

---

## 4. Red lines (STOP) vs yellow flags

Red lines (`status: stop`, any one is enough):
- **R1** Guaranteed high fixed return (`return_guaranteed` and ratio > 2 or fixed monthly %).
- **R2** Investment offer not licensed / on a regulator warning list (§5 registries).
- **R3** Payment in cash, crypto, or to an individual's personal account for an "investment".
- **R4** No written partnership agreement while contributing material capital (> 10% of net worth or > configurable amount).
- **R5** Partner alone controls all money with no visibility for you.
- **R6** Pressure + secrecy, or returns depend on recruiting others (pyramid / referral rewards as main income).
- **R7** Borrowed money or emergency savings (emergency fund → 0, or exposure > 80%) put into a high-risk venture / investment offer.
- **R8** Signing a personal guarantee for business debts without capped amount → STOP here, detail in Contracts.
- **R9** Buying a business without verified accounts, tax clearance, and debt check.
- **R10** Runway (stressed) shorter than months to break-even, no buffer.

Yellow flags: Y1 revenue based only on own estimate; Y2 no sector experience + full-time reliance;
Y3 plan does not break even at stated figures; Y4 owner salary excluded; Y5 multiple > 4× or customer
concentration > 30%; Y6 franchise without disclosure document / spoken to franchisees; Y7 licences not
started; Y8 return 2–3× risk-free or "consistent" returns; Y9 lease lock > runway; Y10 no exit/deadlock
clause; Y11 family pressure / friend introduced offer; Y12 partner registered as sole owner.

---

## 5. Country specifics

| | Registration / licensing | Investment regulator + warning list | Notes |
|---|---|---|---|
| EG | GAFI / investment portal https://www.gafi.gov.eg [U]; commercial registry (السجل التجاري) [U] | FRA licensed list https://fra.gov.eg/registration ; Negative list http://services.fra.gov.eg/alerts [V via FRA notice 8 May 2026 https://fra.gov.eg/en/?p=22703125]; CBE for banks/forex [U] | Companies Law 159/1981 [U]; LLC liability limited to capital [U]; تضامن = unlimited joint liability [U]; forex trading via unlicensed brokers illegal [U]. |
| SA | Ministry of Commerce https://mc.gov.sa , Saudi Business Center [U]; Monsha'at (SMEs) https://www.monshaat.gov.sa [U]; MISA for foreign investors [U] | CMA https://cma.org.sa, warnings on unlicensed securities activity [U] | Companies Law 2022 [U]; Franchise Law 2019 requires disclosure document & registration at MC [U]. |
| AE | DED of each emirate (e.g. Dubai DET https://www.dubaidet.gov.ae) or free-zone authority [U] | SCA https://www.sca.gov.ae (onshore), DFSA https://www.dfsa.ae (DIFC, alerts register), FSRA/ADGM [U]; CBUAE | Commercial Companies Law (Fed. Decree-Law 32/2021) [U]. |
| US | Secretary of State per state; SBA https://www.sba.gov [U] | SEC/Investor.gov, FINRA BrokerCheck https://brokercheck.finra.org , CFTC (forex) [U] | FTC Franchise Rule 16 CFR 436: FDD ≥ 14 calendar days before signing/paying [U] (https://www.ftc.gov/legal-library/browse/rules/franchise-rule). General partnership = unlimited personal liability; LLC limited [U]. |
| UK | Companies House https://find-and-update.company-information.service.gov.uk [U] | FCA Register + Warning List https://www.fca.org.uk/scamsmart [U] | No statutory franchise disclosure; BFA voluntary code [U]. Partnership Act 1890 [U]. |
| EU (DE, FR, ES, IT, NL) | National registries (Handelsregister, Infogreffe/INPI, Registro Mercantil, Registro Imprese, KvK) via EU BRIS https://e-justice.europa.eu [U] | ESMA national-warnings list; BaFin, AMF (liste noire), CNMV, CONSOB, AFM [U] | France Loi Doubin: pre-contract disclosure 20 days [U]; Spain franchisor registry [U]; Italy Law 129/2004 [U]. |
| GENERAL | — | IOSCO I-SCAN https://www.iosco.org/i-scan/ [V exists] | Advise checking both licensed register and warning list; absence from a warning list ≠ licensed. |

Islamic finance: **مضاربة** — one side provides capital (رب المال), the other labour (المضارب); profit
split by agreed ratio, financial loss borne by capital provider unless mudarib's negligence/breach; a
guaranteed fixed return to the capital provider invalidates it (AAOIFI Sharia Standard 13) [U].
**مشاركة** — both contribute capital, profit by agreement, loss by capital ratio (AAOIFI SS 12) [U].
UI use: if user says "مضاربة with guaranteed monthly profit", show that this is not a valid mudarabah
under mainstream standards and is itself a red flag (R1).

---

## 6. Scams, traps & biases

| Pattern | Detection questions |
|---|---|
| Ponzi | Fixed high returns? Returns paid from new investors' money? Can you see audited accounts? Withdrawals delayed/"fees to withdraw"? |
| Pyramid / MLM-heavy | Is income mainly from recruiting? Joining fee? Product overpriced or token? (FTC MLM guidance [U] https://consumer.ftc.gov/articles/multi-level-marketing-businesses-pyramid-schemes) |
| Forex/crypto "account manager" | Contact via social media? Manager asks for remote access or wallet transfer? Broker licensed in your country? Profits visible only on their dashboard? |
| Fake franchise / brand | Franchisor registered? Trademark owned? Existing franchisees reachable? |
| Investment "مكاتب توظيف أموال" (EG) | Takes deposits from public with fixed monthly profit — illegal outside licensed entities [U]. |
| Business-sale fraud | Seller inflates sales for viewing period; refuses bank statements; hidden debts. |
| Overconfidence | "Compared with similar shops, why will yours earn more?" |
| Sunk cost | Expansion/new capital to "save" earlier money? |
| Family/friend pressure | Would you invest with a stranger on these terms? Can you enforce the agreement? |
| Survivorship bias | Are you judging from a few success stories? Know someone who closed? |
| FOMO / urgency | Deadline, "only today", secrecy. |

---

## 7. Verdict model (same as other cards, `makeEvaluator` in `src/skills/shared/verdictCore.js`)
- `missing` if any visible blocking question is unanswered/`unknown` or numerically invalid (`positive`,
  `notAbove`).
- `stop` if any R1–R10 fires; message names the red line + next action ("check FRA negative list",
  "get a written agreement before paying").
- `caution` if ≥ 1 yellow flag, or ≥ 3 yellow → stronger caution.
- `proceed` (ok with conditions) only if no red lines and ≤ 2 minor yellows; always attach the stress
  test result and "checks still to do" list.
- Metrics returned: breakeven_revenue_m, months_to_breakeven, runway_months(_stress), buffer_ratio,
  payback_months, annual_return vs risk_free, promised_annualised, exposure_pct, multiple.
- Category per finding: financial (R7, R10, Y3), legal (R2, R4, R8, R9), property (lease/premises), behaviour (R6, Y11).

---

## 8. External-AI prompt should ask
- Critique a pasted business plan: realism of revenue vs comparable businesses in that city, missing
  costs (licences, insurance, owner salary, VAT/zakat), ramp time.
- Review a pasted partnership/مضاربة agreement: roles, capital, profit/loss split, bank control,
  exit/buy-out, deadlock, non-compete, dispute forum; flag guaranteed returns in mudarabah.
- Check a company/person name against the country's regulator register and warning list (FRA negative
  list, CMA, SCA/DFSA/FSRA, SEC/FINRA BrokerCheck/CFTC, FCA Warning List, ESMA/national, IOSCO I-SCAN),
  and report "not found" separately from "found as warned".
- Market sanity: typical rent, margins, and sale multiples for that business type and city.
- Franchise: summarise FDD/disclosure, compare fees with peers, search franchisee complaints.
- Never ask the user to paste ID numbers, account numbers or passwords.

---

## 9. Sources opened/located this session
- BLS TED 2024: https://www.bls.gov/opub/ted/2024/34-7-percent-of-business-establishments-born-in-2013-were-still-operating-in-2023.htm [V]
- BLS survival tables: https://www.bls.gov/bdm/bdmage.htm [V exists]
- BLS MLR 2007 (Knaup & Piazza): https://www.bls.gov/opub/mlr/2007/09/art1full.pdf [V exists]
- FRA warning 8 May 2026 + negative list: https://fra.gov.eg/en/?p=22703125 [V]
- IOSCO I-SCAN: https://www.iosco.org/i-scan/ [V exists]
All other URLs and figures above are [U] and must be checked before shipping.
