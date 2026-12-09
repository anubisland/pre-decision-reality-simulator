# Career & Jobs card (المسار المهني والوظائف): research for the redesign

Status: research input for the redesign, not legal, tax or financial advice. Researched 2026-12-09.
Legend: **[V]** checked against a cited source in this session (search result snippet from the cited
page or from two agreeing secondary sources). **[U]** unverified, secondary-only, rule of thumb, or a URL
given from domain knowledge and not opened this session; show in the UI as "estimate / verify".
Same implementation rule as contracts, real estate, vehicles and business: every number or legal
reference is a configurable constant in `src/skills/career/constants.js` with `source` and `verified`.

Current state (read 2026-12-09): `src/data/categories.js` (id `career`, sample scenario: startup offer
with +30% headline pay, low base, most upside in vague bonus and unvested equity) uses generic MCQs
(`car_written`, ...) that add `riskDelta`. `simulationTemplates.js` has a static career template and
`simulatorEngine.js` a few jurisdiction notes. Nothing computes total compensation, runway after
resigning, gratuity forfeited, or equity value, and nothing can force a STOP (e.g. "pay us a visa fee").

**Hand-offs (do not duplicate).**
- **Business card** (`src/skills/business`): quitting to start a business / buy a franchise / become a
  partner. This card only computes the *resignation* side (runway, gratuity forfeited, notice) and then
  links to Business prefilled with `emergency_fund_after` and `household_income_depends`.
- **Life moves card** (`life_moves`): relocating abroad (housing, schooling, family visas, cost-of-living,
  tax residency, moving costs). This card keeps only the job/contract side: sponsor, contract
  registration, salary vs total package, gratuity, recruiter fees, passport. Pass `country_to`,
  `package_monthly`, `relocation_allowance` across.
- **Contracts card** (`src/skills/contracts`): the money side of a **training bond** (سند تدريب / شرط
  رد مصاريف التدريب) and a **non-compete penalty clause** was researched there. This card asks
  `bond_amount`, `noncompete_months`, `noncompete_penalty` and only tests them against means (R6); the
  clause-by-clause enforceability review goes to Contracts.

---

## 1. Decision sub-types (branch first: `career_subtype`)

| Sub-type | Arabic | Main risks |
|---|---|---|
| Accept a new job offer (same country) | قبول عرض عمل جديد في نفس البلد | Gross-vs-total comparison wrong (lost allowances, insurance, bonus), probation = easy dismissal, gratuity/vesting reset, unstable employer, verbal promises. |
| Resign without another job | الاستقالة بدون عرض بديل | Runway shorter than real search time, notice period obligations, gratuity forfeited by resigning (SA Art. 85 tiers), loss of health insurance, visa cancelled (Gulf). |
| Switch career field / retrain | تغيير المجال / إعادة التأهيل | Training cost + lost income never recovered, entry-level salary below current, credential not recognised by employers, "bootcamp guarantees". |
| Accept a job abroad (contract side) | قبول وظيفة بالخارج (جانب العقد) | Offer letter ≠ registered contract (Qiwa/MOHRE), recruiter fees, passport confiscation, kafala/sponsor dependency, basic salary set low to shrink gratuity, contract in unreadable language. Relocation costs → life_moves. |
| Negotiate salary / promotion | التفاوض على راتب / ترقية | Anchoring on current salary, ultimatum without alternative, promotion with title but no pay, more hours for the same total. |
| Go freelance / remote for foreign clients | العمل الحر / عن بعد لعملاء أجانب | Income volatility, no social insurance/health cover, client non-payment, platform fees, tax/registration at home, misclassification. |
| Accept a startup offer with equity | قبول عرض شركة ناشئة مقابل أسهم | Equity valued at investor price, vesting cliff, strike price + tax on exercise, dilution, preference stack, most startups return nothing to common holders [U]. |
| Accept demotion / pay cut / redundancy package | قبول تخفيض / راتب أقل / حزمة إنهاء خدمة | Signing a waiver for less than statutory entitlements, pressure deadlines, losing gratuity/redundancy rights, pre-signed resignation (void in EG 2025 law). |

Cross-cutting inputs: `country` (job country), `home_country`, `currency`, `career_subtype`.

---

## 2. Intake questions

Format: `id` question (type) why. **when**. Flags as in `verdictCore`: `blocking` (unknown = missing),
`positive`, `notAbove`, `max`. Categories: financial / legal / property / behaviour (no property here
except company equipment/housing, so `property` is mostly unused; housing allowance is financial).

### 2.1 Current package (الوضع الحالي) — financial, **all except freelance-from-zero**
- `cur_base_monthly` basic salary (number, `positive`, blocking). Needed separately: Gulf gratuity is on basic.
- `cur_allowances_monthly` housing + transport + other fixed allowances (number).
- `cur_bonus_annual` typical annual bonus / 13th-14th month / profit share (number).
- `cur_bonus_certainty` contractual / historically paid every year / discretionary / never paid (choice → 1.0 / 0.8 / 0.4 / 0).
- `cur_health_insurance` employer pays for self / self+family / none (choice) + `cur_insurance_value_annual` optional.
- `cur_pension_employer_pct` employer pension / social-insurance share % (number; defaults by country [U]).
- `cur_years_service` (number, blocking for resignation/redundancy) → gratuity / redundancy calc.
- `cur_contract_type` unlimited / fixed-term (with end date) (choice).
- `cur_notice_days` notice you must give (number; default by country).
- `cur_unvested` unvested bonus/shares/deferred cash you lose by leaving (number).

### 2.2 Offer (العرض) — financial + legal, **offer / abroad / startup / demotion**
- `off_base_monthly`, `off_allowances_monthly`, `off_bonus_annual`, `off_bonus_certainty` (same as above).
- `off_health_insurance`, `off_pension_employer_pct`, `off_relocation_once` (one-off sign-on/relocation).
- `offer_form` signed written contract / written offer letter / email only / verbal only (choice, blocking).
- `off_contract_type` unlimited / fixed-term N months / project / freelance contract (choice).
- `probation_days` (number, `max` per country: SA 180, UAE 180 [U], EG see §5, DE 6 months).
- `off_notice_days` (number).
- `noncompete_months`, `noncompete_scope` (same sector / named competitors / worldwide), `noncompete_penalty` (number).
- `bond_amount` training/visa/relocation repayment if you leave early, `bond_months` (number).
- `contract_language` I read it fully / translated by someone I trust / cannot read it (choice) → R9.
- `commute_minutes_daily`, `commute_cost_monthly`, `remote_days_week` for both current and offer.
- `growth_signals` (multi): title upgrade / bigger scope / training budget / known promotion path / none.

### 2.3 Employer legitimacy (الجهة) — legal + behaviour
- `employer_verified` (multi): registered company found in official registry / office visited or video
  interview with identifiable staff / known brand / only a WhatsApp/Telegram contact / recruiter only.
- `employer_salary_delays` history of late salaries reported by staff/news (yes / unsure / no). yes → R7.
- `employer_layoffs_12m` recent layoffs or hiring freeze (yes / unsure / no) → yellow.
- `startup_runway_months` (startup) months of cash the company says it has (number; unknown → yellow).
- `asked_to_pay` were you asked to pay anything: visa, recruitment, training, equipment, "deposit" (yes/no, blocking) → R3.
- `recruiter_fee_amount` (number).
- `passport_retention` employer/agency says it will keep your passport (yes/no) → R4.

### 2.4 Abroad / sponsor (الكفالة والتأشيرة) — legal, **abroad**
- `visa_sponsor` the employer itself / an agency / a third party "visa seller" / freelance-visa / don't know (choice, blocking). Third-party/"free visa" → R10 (working for someone other than sponsor is illegal in KSA/UAE [U]).
- `contract_registered` registered on Qiwa (SA) / MOHRE contract (AE) / will be after arrival / don't know (choice). → R8 if "don't know/after arrival" and money already paid.
- `salary_via_wps` salary paid through bank/WPS (AE) / Mudad (SA) [U] / cash (choice). Cash → yellow.
- `dependants_visa_by_employer` (yes/no) → life_moves.

### 2.5 Personal resilience (الأمان الشخصي) — financial + behaviour
- `emergency_fund_months` liquid savings ÷ essential monthly spend (number, `positive`, blocking for resign/freelance/startup).
- `essential_spend_monthly` (number) — used to convert savings to months.
- `dependants` number of people relying on your income (number).
- `partner_income` household has another stable income (yes/no).
- `debt_monthly` loan instalments (number). If offer-net − debt < essentials → R1 variant.
- `reason_to_leave` (multi): pay / manager or toxicity / growth / health / layoff risk / relocation / boredom.
  Health or abuse → the card softens "stay" advice and never frames staying as the only safe option.
- `search_started_weeks` how long already searching, `interviews_active` (number).

### 2.6 Equity (الأسهم) — financial, **startup**
- `equity_type` options (ISO/NSO/ESOP) / RSU / phantom / "promised %" without document (choice). Promise only → yellow strong.
- `equity_shares`, `strike_price`, `last_round_price_per_share` (or `equity_pct` + `last_valuation`).
- `vesting_years` (default 4), `cliff_months` (default 12) [U], `exercise_window_days` after leaving (default 90 [U]).
- `company_stage` pre-seed/seed / Series A-B / later / profitable private / listed (choice → haircut table §3.7).

### 2.7 Freelance — financial, **freelance**
- `freelance_expected_monthly`, `freelance_months_of_signed_work`, `client_count`, `platform_fee_pct`,
  `self_pay_insurance_monthly`, `payment_terms_days`. One client > 70% of income → yellow (dependency + misclassification).

---

## 3. Calculators (all in `calculators.js`, pure functions, constants injected)

### 3.1 Monthly total compensation (المقابل الشهري الإجمالي)
```
TC_monthly = base + allowances
           + bonus_annual × certainty / 12
           + insurance_value_annual / 12          (default by country & family size if unknown) [U]
           + base × employer_pension_pct          (only if it is a real employee benefit)
           + gratuity_accrual_monthly             (§3.8, Gulf/EG; 0 where not applicable)
           + relocation_once / 24                 (amortised over 2 years, offer only)
           − commute_cost_monthly                 (§3.3)
```
Also return `cash_monthly = base + allowances` so the UI can show "cash now vs package value".
Bonus certainty factors: contractual 1.0 / always paid 0.8 / discretionary 0.4 / never paid 0 [U, design choice].

### 3.2 Net raise % (نسبة الزيادة الحقيقية)
```
raise_pct_headline = (off_base − cur_base) / cur_base
raise_pct_real     = (TC_off − TC_cur) / TC_cur
```
Flag Y1 when headline ≥ 10% but real < 0 ("anchoring on gross"). Show both side by side. When the
offer is in another country, compare only after life_moves cost-of-living ratio is applied (hand-off).

### 3.3 Commute cost (تكلفة التنقل)
```
commute_cost_monthly = transport_cost + (commute_minutes_daily/60 × work_days_month × hour_value × 0.5)
hour_value = cash_monthly / (work_days_month × 8)
```
Time is valued at 50% of hourly pay [U, design choice, shown as editable]. `work_days_month` default 22.

### 3.4 Emergency runway after resigning (مدة الصمود بعد الاستقالة)
```
inflows  = savings_liquid + final_settlement (unpaid salary + leave encashment + gratuity_owed §3.8)
           + unemployment_benefit_monthly × benefit_months (country table, 0 for expats in Gulf [U])
outflows = essential_spend_monthly + health_insurance_selfpay + debt_monthly
runway_months = inflows / outflows
search_months_expected = benchmark(country, seniority) × 1.5 if field switch
gap = runway_months − search_months_expected
```
Red line R1 when resigning with no offer and `runway_months < RUNWAY_MIN` (default 3) or `gap < 0`
with dependants. Yellow when gap < 3 months.

### 3.5 Job-search duration benchmarks (مدة البحث المتوقعة)
| Market | Benchmark | Source |
|---|---|---|
| US | Median unemployment duration ~11 weeks (SA), Feb 2026: 11.1; Dec 2025: 11.4 | [V] https://fred.stlouisfed.org/series/UEMPMED (BLS CPS) |
| US | 12.8 weeks (NSA) March 2026 vs 10.9 a year earlier | [V] https://www.bls.gov/web/empsit/cpseea35.htm |
| US | 1.8 million unemployed 27+ weeks, July 2026 (long tail is real) | [V] https://www.bls.gov/opub/ted/2026/1-8-million-people-had-been-unemployed-27-weeks-or-longer-in-july-2026.htm |
| UK / EU / DE / FR | Eurostat long-term unemployment share; default 4–6 months [U] | https://ec.europa.eu/eurostat (lfsa_ugad) [U] |
| EG / SA / AE / GENERAL | No reliable official median found; default 6 months, senior roles 9 [U] | design default |
Use median as "half of people take longer": the card shows median × 2 as "a bad but common case".

### 3.6 Retraining break-even (نقطة التعادل لتغيير المجال)
```
investment = training_cost + lost_income_during_training (cur_TC × months_unpaid)
             + income_dip (max(0, cur_TC − entry_TC_new_field) × months_to_reach_parity)
uplift_monthly = expected_TC_new_field_after_3y − cur_TC_projected_3y
break_even_months = investment / uplift_monthly   (∞ if uplift ≤ 0)
```
Yellow if > 36 months; R-level never (it is a values choice) unless investment is borrowed and > 12 months
of income → hand-off to Contracts for the loan. Placement-rate claims from bootcamps are [U] by default.

### 3.7 Equity expected value with honest haircut (القيمة المتوقعة للأسهم)
```
paper_value = shares × max(0, price_per_share_last_round − strike)
vested_by_leave_date = shares × min(1, months_stayed/ (vesting_years×12)) if months_stayed ≥ cliff else 0
EV = vested_expected × (price − strike) × P(liquidity) × (1 − dilution) × pref_haircut
annual_EV = EV / vesting_years
```
Default haircuts [U, design defaults, show as editable]: P(liquidity) pre-seed/seed 0.10, A-B 0.20,
later 0.35, profitable private 0.40, listed 0.9 (vol. haircut); dilution 0.25 per remaining round
estimate; pref_haircut 0.7 for common. Rule: **TC comparison uses cash + 0 × equity by default**,
with equity EV shown separately ("upside, not salary"). Also warn about exercise cost
(`shares × strike`) and tax on exercise, which can require cash within `exercise_window_days`.

### 3.8 Gratuity owed and forfeited (مكافأة نهاية الخدمة)
**Saudi Arabia** [V] — Art. 84 base: half a month's wage per year for the first 5 years, one month per year
after (https://hd-lawfirm.com.sa/en/blog/article-84-saudi-labor-law/ ; https://hrsd.gov.sa/en/knowledge-centre/articles/317).
Art. 85 on resignation: < 2 years nothing; 2–5 years one third; 5–10 years two thirds; ≥ 10 years full
(boundary wording at 5 vs 6 years differs between sources [U]). Worked example: wage 6,000, 3 years →
full 9,000, on resignation 3,000 (https://sabbar.com/en/blog/end-of-service-rules-in-saudi-arabia). Wage
for the award = last wage (incl. fixed allowances per Saudi practice [U]).
```
full_SA = wage × (0.5 × min(y,5) + 1 × max(0, y−5))
resign_SA = full_SA × (y<2 ? 0 : y<5 ? 1/3 : y<10 ? 2/3 : 1)
forfeited_by_resigning = full_SA − resign_SA
next_tier_in_months = months until y crosses 2 / 5 / 10   → "wait N months to gain X"
```
**UAE** — Decree-Law 33/2021 Art. 51; on last **basic** wage; eligibility after 1 continuous year; pay
within 14 days of contract end [V partially: https://gulfnews.com/uae/government/uae-end-of-service-gratuity-how-much-are-employees-entitled-to-and-when-must-it-be-paid-1.500719938 ; https://mohre.gov.ae/assets/download/c93e7702/federal-decree-law-no-33-of-2021-eng.aspx].
21 days' basic per year for first 5 years, 30 days per year after, total capped at 2 years' wage [U —
widely reported, not confirmed in a snippet this session; verify against Art. 51 text]. Unlike the old
law, no resignation reduction under the 2021 law [U]. Applies to non-nationals [V, CMS summary above].
```
daily_basic = basic × 12 / 365
full_AE = min(daily_basic × (21 × min(y,5) + 30 × max(0,y−5)), 24 × basic)   (y < 1 → 0)
```
**Egypt** — Law 14/2025 (in force 1 Sep 2025) [V https://www.ey.com/en_gl/technical/tax-alerts/egypt-enacts-new-labor-law-with-changes-affecting-employers-beginning-1-september-2025].
For fixed-term contracts renewed beyond 5 years: one month's salary per year worked on resignation or
termination [V, EY/Clyde snippets]. Indefinite contracts: social insurance (NOSI) covers end-of-service;
statutory employer gratuity generally not owed except on unlawful termination [U]. Show "check contract
and social insurance record" rather than a number for EG indefinite contracts.
**UK** — statutory redundancy (not gratuity): 0.5/1/1.5 week's pay per year by age band, max 20 years,
weekly cap £751 from 6 Apr 2026, max £22,530 (NI: £783 / £23,490), 2 years' service needed
[V https://www.legislation.gov.uk/uksi/2026/310/made/data.html ; https://www.cipp.org.uk/resources/news/statutory-redundancy-rates-announced-for-2026-27.html].
Age bands (0.5 under 22, 1 for 22–40, 1.5 for 41+) [U, standard, https://www.gov.uk/redundant-your-rights/redundancy-pay].
**US / DE / FR / others** — no statutory gratuity in the calc; severance is contractual or court-set → show 0 with note.

Gratuity accrual for §3.1: `gratuity_accrual_monthly = full(y+1) − full(y)` / 12, using the
*resignation* schedule in SA (so the forfeiture is honest).

### 3.9 Redundancy / package offer check (حزمة إنهاء الخدمة)
```
statutory_floor = gratuity_or_redundancy(§3.8, termination schedule) + notice_pay + accrued_leave
package_ratio = package_offered / statutory_floor
```
< 1 → R5 ("you would sign away legal minimums"); 1–1.3 → yellow (negotiate); ≥ 1.3 → fine.

---

## 4. Red lines (STOP / خط أحمر) vs yellow flags

Red lines force the verdict to at most "STOP / don't sign yet" regardless of score (same mechanism as
`verdictCore` `redLines`). Each has `id`, `category`, `trigger`, `source`.

| ID | Trigger | Category | Source |
|---|---|---|---|
| R1 | Resign with no written offer and `runway_months < 3` (or < search benchmark with dependants ≥ 1) | financial | §3.4, BLS [V] |
| R2 | Cross-border move on a verbal-only or WhatsApp-only offer (`offer_form` verbal/email-only AND `career_subtype=abroad`) | legal | Qiwa contract is the controlling contract [V BCLP https://www.bclplaw.com/en-US/events-insights-news/saudi-arabias-evolving-labor-landscape-a-consolidated-legal-update.html] |
| R3 | Candidate asked to pay recruitment/visa/training/"deposit" fees | legal | ILO C181 Art. 7(1) agencies "shall not charge directly or indirectly... any fees or costs to workers" [V https://training.itcilo.org/actrav_cdrom1/english/global/law/ilo181.htm]; KSA: employer bears recruitment, iqama, work-permit fees, SAR 10,000 fine for charging the worker [V https://hrsd.gov.sa/en/knowledge-centre/articles/64434 ; https://www.ilo.org/beirut/projects/fairway/WCMS_776522/lang--en/index.htm]; UAE: employer bears recruitment costs, may not collect them from worker [V CMS https://cms.law/en/are/legal-updates/UAE-legal-reforms-New-Labour-Law]; FTC "if someone asks you to pay to get a job, that's a scam" [V https://consumer.ftc.gov/articles/job-scams] |
| R4 | Employer/agency will keep the passport | legal | UAE prohibits withholding official documents incl. passports [V CMS above]; KSA prohibits passport confiscation, SAR 5,000 fine [V ILO Fairway above; legal basis cited variously: Implementing Regs Art. 6 / Cabinet Decision 166/2000 [U which]] |
| R5 | Redundancy/demotion package below statutory floor (§3.9 ratio < 1) or a **pre-signed resignation** demanded | legal | EG Law 14/2025 voids pre-signed resignations [V https://www.jurist.org/features/2025/08/29/explainer-what-egypts-new-labor-law-means-for-workers-and-employers/] |
| R6 | Training bond or non-compete penalty > 6 months of net household income or > liquid savings | financial | design threshold [U]; hand-off Contracts |
| R7 | Employer with known salary-delay history AND user has < 3 months runway or dependants | financial | design rule |
| R8 | Gulf job: contract not registered on Qiwa/MOHRE and money is being paid or flights booked | legal | Qiwa template contract required [V BCLP]; MOHRE contracts [U portal https://www.mohre.gov.ae] |
| R9 | Signing a contract in a language the user cannot read with no trusted translation | legal | general principle; UAE contracts in Arabic + another language [U] |
| R10 | Visa from a third party "visa seller" / working for a non-sponsor | legal | [U] KSA/UAE residency rules |

Yellow flags (each lowers score, none forces STOP): Y1 headline raise but real TC lower; Y2 probation at
country max with no notice protection; Y3 bonus discretionary but > 20% of TC; Y4 layoffs in last 12
months; Y5 startup runway < 12 months or unknown; Y6 equity "promised %" with no grant document; Y7
salary in cash / outside WPS; Y8 gratuity forfeited by resigning > 3 months' wage and next tier ≤ 6
months away ("wait"); Y9 commute +60 min/day; Y10 single freelance client > 70%; Y11 retraining break-
even > 36 months; Y12 offer lower than current TC without compensating benefit (growth, remote, health);
Y13 recruiter pressure "decide today"; Y14 notice period you cannot serve before the start date (breach risk).

---

## 5. Country specifics (constants by `country`)

### EG — Egypt
- Labour Law No. 14 of 2025 replaced Law 12/2003, in force 1 September 2025 [V EY above; https://www.clydeco.com/en/insights/2025/05/egypt-new-labour-law].
- Notice: 3 months for indefinite contracts (was 2/3 depending on service) [V EY/Andersen snippets; Payoneer conflicting, treat old].
- Resignation must be accepted/ratified; employer responds within 10 days; competent administrative
  authority ratifies [V snippet; authority name U]. Ministerial Decree 187/2025 on resignation validity [U content].
- Pre-signed resignations void [V Jurist]. Fixed-term renewed > 5 years → 1 month/year end-of-service [V].
- Probation: max 3 months under old law; new law value [U — verify].
- Social insurance: NOSI https://www.nosi.gov.eg [U]. Ministry of Labour https://www.manpower.gov.eg [U].

### SA — Saudi Arabia
- Labor Law amendments effective 19 Feb 2025: probation max 180 days (was 90+90); worker notice for
  indefinite contract 30 days, employer 60 days minimum [V https://www.bclplaw.com/... ; https://www.pinsentmasons.com/out-law/analysis/saudi-arabia-labor-law-amendments-fair-treatment-employment].
- Qiwa (https://qiwa.sa) contract documentation; template contract with "additional clauses"; the
  documented contract controls in disputes [V BCLP]. Older Qiwa practice capped probation at 90 days
  (2023) — check template is updated [V saudigazette snippet].
- Art. 84/85 gratuity §3.8 [V]. Payment within 1 week (employer ends) / 2 weeks (worker ends) [V Sabbar].
- Employer bears recruitment, iqama, work-permit and transfer fees (Art. 40) [V HRSD].
- GOSI social insurance https://www.gosi.gov.sa [U]; Musaned https://musaned.com.sa for domestic workers
  (separate regime; domestic workers not covered by the main Labor Law [U]) — the card shows a
  "domestic worker contract → Musaned" note only. Mudad payroll protection [U].
- HRSD portal https://hrsd.gov.sa [V].

### AE — United Arab Emirates
- Federal Decree-Law 33/2021 in force 2 Feb 2022, replaced Law 8/1980; amended by Decree-Law 9/2024
  (from 31 Aug 2024) [V https://www.paulhastings.com/insights/practice-area-articles/uae ; CMS].
- Gratuity Art. 51 §3.8; 14-day payment deadline [V Gulf News/MoHRE].
- Fixed-term contracts only under the 2021 law (unlimited abolished) [U — verify; widely reported].
- Probation max 6 months; notice during probation (14 days employer; 1 month if moving to another UAE
  employer) [U]. Notice 30–90 days [U].
- Passport withholding and recruitment fees on workers prohibited [V CMS].
- WPS: wages through the Wage Protection System [U https://www.mohre.gov.ae]. MOHRE portal and contract
  verification (MOHRE app) [U]. Unemployment insurance (ILOE) scheme mandatory since 2023 [U].

### US
- At-will employment default in every state except Montana [U — https://www.ncsl.org/labor-and-employment/at-will-employment-overview].
  Consequence: an offer can be rescinded and a job ended without notice; "notice" is courtesy.
- No statutory severance; WARN Act 60 days for mass layoffs [U https://www.dol.gov/agencies/eta/layoffs/warn].
- COBRA continuation for health insurance after leaving [U https://www.dol.gov/general/topic/health-plans/cobra].
- Search benchmark §3.5 [V]. Job scams: FTC reports job-scam losses > $220m in H1 2024, ~40% task scams [V https://ftc.gov/system/files/ftc_gov/pdf/task-scams-spotlight-2024.pdf].

### UK
- Statutory minimum notice from employer: 1 week after 1 month's service, then 1 week per full year up
  to 12 weeks; employee gives 1 week (ERA 1996 s.86) [U https://www.gov.uk/handing-in-your-notice ; https://www.legislation.gov.uk/ukpga/1996/18/section/86].
- Statutory redundancy 2026/27 figures §3.8 [V].

### DE / FR / EU
- DE §622 BGB: during agreed probation (max 6 months) notice 2 weeks; written form required, email/SMS
  notices invalid [V https://www.recordinglaw.com/germany/employment-law/notice-periods/ ; https://www.hopkins.law/expertise/kuendigungsfrist-in-der-probezeit].
  Base notice 4 weeks to the 15th/month end, rising with tenure for employer [U].
- FR: probation for CDI set by L1221-19 by category; must be in writing; renewal L1221-21 [V gtai snippet].
  Maxima 2 months workers/employees, 3 months supervisors/technicians, 4 months cadres, renewable once [U].
- EU Directive 2019/1152 (transparent working conditions): probation ≤ 6 months in general, written info
  on key terms within 7 days [U https://eur-lex.europa.eu/eli/dir/2019/1152/oj].
- ES / IT / NL: GENERAL defaults with "verify locally" note [U].

### GENERAL
Notice default 30 days; probation default 3 months; no gratuity; runway minimum 3 months (6 with dependants).

---

## 6. Scams, traps and biases

**Scams/traps.**
- Fake job offers and visa scams: offer after a chat-only "interview", gmail/WhatsApp recruiter, salary
  far above market, request for visa/medical/"processing" fee → R3. FTC: paying to get a job is a scam [V].
- "Pay for training / starter kit / certification" before starting [V FTC job-scams page].
- Task scams (pay to unlock tasks, crypto) [V FTC spotlight].
- Overpayment/fake-cheque scams: "buy equipment with this cheque and send back the rest" [U FTC].
- Free-visa / visa trading in the Gulf; "freelance visa" sold by non-employer [U].
- Contract substitution: signed offer at home, worse contract on arrival [U ILO fair recruitment
  https://webapps.ilo.org/infostories/en-GB/Stories/Labour-Relations/fair-recruitment].
- Low basic + high allowances to shrink gratuity and social insurance (legal but costly; §3.8 shows the effect).
- Resignation "on the spot" in exchange for a promised reference/package; pre-signed resignation (void in EG) [V].

**Biases (behaviour category).**
- Status quo bias: staying feels safe; the card shows the risk of staying (layoffs, stagnation) as a row too.
- Anchoring on gross / headline salary → §3.2 real raise first.
- Sunk cost of current job ("I've given 8 years") → show only forward-looking gratuity tiers instead.
- Loss aversion on gratuity: show "wait N months to gain X" only when N ≤ 6, otherwise it traps.
- Optimism on equity and on search duration → defaults use median × 2 and haircut equity.
- Urgency / exploding offers → Y13.
- Present bias in retraining (underestimating months of lost income).

---

## 7. Verdict model (consistent with `verdictCore`)

Same 4 outcomes as other cards: **GO** (امضِ) / **GO WITH CONDITIONS** (امضِ بشروط) / **WAIT / GATHER INFO**
(انتظر واستكمل) / **STOP** (توقف). Scoring:
1. Missing blocking answers → WAIT with the list (e.g. `offer_form`, `emergency_fund_months`, `asked_to_pay`).
2. Any red line R1–R10 → STOP (R1, R6, R7 phrased "not now" with the condition that would lift it: "get a
   written offer" / "build runway to N months"). R3, R4, R10 phrased as scam/illegal.
3. Score 0–100 from weighted categories: financial 45% (real raise, runway, gratuity forfeited, bond
   exposure), legal 35% (contract form, registration, probation, non-compete), behaviour 20% (biases,
   urgency, reason-to-leave). Each yellow subtracts 5–12.
4. ≥ 75 GO; 55–74 GO WITH CONDITIONS (list the 2–3 negotiable items: written offer, raise base not allowances,
   shorter probation, cut bond); 40–54 WAIT; < 40 STOP.
5. Positives (flag `positive`) can lift but never above "GO WITH CONDITIONS" if any `notAbove` cap fires
   (e.g. startup with unknown runway → notAbove CONDITIONS; abroad with contract not yet registered →
   notAbove CONDITIONS).
6. Output always shows: TC table current vs offer, real raise %, runway months, gratuity forfeited and
   next-tier wait, equity EV separately, and hand-off links (Business / Life moves / Contracts).

---

## 8. External-AI prompt (what to ask, user pastes into their own AI)

Template asks the AI to, given the user's country and the pasted text:
1. **Review the pasted contract or offer letter**: list compensation components (basic vs allowances),
   probation, notice, non-compete scope/duration/penalty, training bond, IP/moonlighting, relocation
   repayment, governing law and language; compare each against the country's statutory minimum (name
   the law and article, and say "unverified" if unsure); flag clauses that are unusual or illegal
   (fees charged to worker, passport retention, waiver of gratuity).
2. **Market salary sanity check**: give a range for the role/seniority/city with named sources
   (government wage surveys, salary sites) and say how confident it is; compare against the offer's
   TC, not just basic.
3. **Negotiation script**: 3 asks in priority order (from the card's conditions list), a polite
   counter-offer email in Arabic and English, BATNA statement, what to say if they refuse, and which
   items to get in writing before resigning.
4. **Legitimacy check**: how to verify the employer in the official registry (Qiwa/MOHRE/commercial
   register/Companies House/SEC) and the recruiter's licence.
5. Instruct the AI: do not invent law articles; mark uncertain items; never advise paying any fee.
The prompt pre-fills computed numbers (TC both sides, runway, gratuity) so the AI does not recompute them.

---

## 9. Constants to create (sketch)

`RUNWAY_MIN_MONTHS=3`, `RUNWAY_MIN_WITH_DEPENDANTS=6`, `BONUS_CERTAINTY={contractual:1,always:0.8,discretionary:0.4,never:0}`,
`COMMUTE_TIME_VALUE=0.5`, `SEARCH_MONTHS={US:3,UK:5,DE:5,FR:5,EG:6,SA:6,AE:6,GENERAL:6}` (US [V] others [U]),
`EQUITY_HAIRCUT` (§3.7 [U]), `GRATUITY_RULES` per country (§3.8), `PROBATION_MAX_DAYS={SA:180[V],AE:180[U],DE:183[V],FR:by category[U],EG:[U]}`,
`NOTICE_DEFAULT_DAYS={EG:90[V],SA_worker:30[V],SA_employer:60[V],DE_probation:14[V],UK_employee:7[U],US:0[U]}`,
`UK_REDUNDANCY={weekCap:751,max:22530,from:'2026-04-06'}` [V], `BOND_MAX_INCOME_MONTHS=6` [U design].
