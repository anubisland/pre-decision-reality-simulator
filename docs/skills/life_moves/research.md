# Major Life Moves card (القرارات الحياتية الكبرى): research for the redesign

Status: research input for the redesign. Not legal, immigration, tax or financial advice. Researched 2026-12-09.
Legend: **[V]** checked this session against the cited source (a search snippet from the cited page, or two
secondary sources that agree). **[U]** unverified, secondary-only, a rule of thumb, or a URL given from domain
knowledge and not opened this session. Show [U] in the UI as "estimate / verify".
Implementation rule (same as the other cards): every number or legal reference is a configurable constant in
`src/skills/life_moves/constants.js` with `source`, `verified` and `asOf`. Immigration thresholds change
every year, often in January or July, so each one needs an `asOf` date and a link to the official page.

Current state (read 2026-12-09): `src/data/categories.js` (id `life_moves`, sample scenario: selling assets
and moving the family abroad in 3 months on an undocumented job lead) has three generic MCQs:
`life_reversible`, `life_runway` and `life_stakeholders`, each adding a `riskDelta`. `simulationTemplates.js`
has a static template and `simulatorEngine.js` has a few jurisdiction notes. Nothing computes runway at the
destination or compares settlement funds with an official minimum. Nothing can force a STOP either, for example
on a "guaranteed visa for a fee".

**Hand-offs (do not duplicate).**
- **Career card**: the job and contract side of working abroad (offer vs registered contract, Qiwa/MOHRE,
  recruiter fees, passport confiscation, gratuity). This card receives `country_to`, `package_monthly` and
  `relocation_allowance`, and handles family, housing, schooling, healthcare, dependants' status and the cost of
  living.
- **Education card**: the academic side of studying abroad and **credential recognition / equivalency**
  (معادلة الشهادات). This card asks only "is your credential recognised for your job there?" and links out.
- **Real-estate card**: buying a home, whether at the destination or as the marital home. This card asks only
  about the housing cost and whether a home is being *sold* (irreversibility).
- **Contracts card**: loans and instalments taken for a wedding, written marriage terms, and the qaimah
  (قائمة المنقولات) as a document. This card computes only the debt share against income.
- **Business card**: moving in order to open a business or obtain an investor visa.

Tone rule: the card judges **money, paperwork and reversibility**, never the person, the partner, the religion
or the choice itself. Divorce and custody outputs always end with "consult a family lawyer". The card never says
whether to marry, divorce or have a child.

---

## 1. Decision sub-types (branch first: `subtype`)

| Sub-type | Arabic | Main risks |
|---|---|---|
| `emigrate` permanent (skilled / family reunion) | الهجرة الدائمة (كفاءات / لمّ شمل) | Funds below the official minimum, unlicensed consultant, "guaranteed PR", credential not recognised, long job search, selling the home before the visa. |
| `relocate_job` move abroad for a job (life side) | الانتقال لبلد آخر من أجل عمل | Dependants without legal status, salary below the family-sponsorship minimum, school fees, health-cover gaps, cost of living eating the raise. |
| `return_home` return migration | العودة للوطن | Income drop, children switching school and language, lost end-of-service or pension rights abroad. Reversible only at high cost once the residence visa is gone. |
| `move_city` another city, same country | الانتقال لمدينة أخرى في نفس البلد | Rent gap, paying for two homes during the transition, spouse's job, school transfer. Lowest legal risk. |
| `marriage` financial and practical readiness | الزواج (الجاهزية المالية والعملية) | Wedding, mahr and furnishing (shabka, qaimah, gihaz) financed by debt; no housing; combined budget not discussed; visa or sponsorship if the spouse lives abroad. |
| `divorce` separation: financial and legal preparation | الطلاق / الانفصال (التحضير المالي والقانوني) | Signing a settlement without a lawyer, no own income, documents not secured, housing for the custodial parent, nafaqa unclear, risk of a child being taken abroad. |
| `child` having a child | إنجاب طفل | Leave shorter than assumed, childcare cost as a share of income, maternity waiting period in insurance, temporary loss of one income. |
| `elder_care` caring for an elderly parent | رعاية والد/ة مسنّ | Care cost vs income, the caregiver's lost earnings, home adaptation, care-home fees, cost-sharing between siblings, a visa for the parent if abroad. |

Cross-cutting inputs: `country_from` (current jurisdiction), `country_to` (destination, may equal
`country_from`), `currency`, `household_size`, and `dependants` (spouse, children and parents who are moving).

---

## 2. Intake questions

Format: `id` question (type) why. **when**. Flags as in `verdictCore`: `blocking` (unknown = missing),
`positive`, `notAbove`, `max`. Categories: financial / legal / property / behaviour.

### 2.1 Basics (all)
- `subtype` (choice, blocking).
- `country_to` (choice: EG, SA, AE, US, UK, DE, FR, ES, IT, NL, other EU, **CA**, other). Canada is a
  destination option only, not a full jurisdiction. **when** abroad sub-types.
- `household_size` people moving, including you (number, `positive`, blocking for abroad and emigrate).
- `decision_deadline_weeks` (number), used by the urgency check (behaviour).

### 2.2 Legal status (الوضع القانوني): legal. **when** emigrate, relocate_job, return_home with foreign-status dependants, marriage with a foreign spouse, elder_care abroad
- `status_self` visa granted / applied and in process / employer says it will apply / visit or tourist visa /
  no visa yet / citizen of the destination (choice, blocking). Feeds R2 and R7.
- `status_path` skilled points (Express Entry etc.) / employer-sponsored work permit / family reunion / study /
  investor or golden visa / lottery (DV) / asylum (route to a lawyer) (choice).
- `path_to_residency` yes, with known years / no, temporary only / don't know (choice). Yellow if not yes.
- `status_dependants` all on the same application / will apply after I arrive / no route for some (for example
  parents, or children over the age limit) / don't know (choice, blocking when `household_size` > 1). Feeds R3.
- `sponsor_salary_meets_min` computed: `income_to_monthly` vs constant `familySponsorMin[country_to]`.

### 2.3 Money at the destination (المال في الوجهة): financial
- `savings_liquid` cash you can reach after the move (number, blocking).
- `settlement_funds_required` prefilled from constants by `country_to` and `household_size` (CA). Elsewhere the
  user enters it if the destination requires proof of funds (number).
- `income_from_monthly` current net household income (number, blocking).
- `income_to_monthly` expected net household income at the destination (number; blocking unless no job yet).
- `income_to_certainty` signed contract / written offer / interviews only / none yet (choice, blocking). Feeds R5.
- `cost_from_monthly`, `cost_to_monthly` household monthly spending now and at the destination (numbers,
  blocking). Hint text: rent, school, health, transport, food. A third-party index may prefill (§3.1), but the
  user's own figure is primary.
- `move_cost_once` flights, deposits, shipping, visa fees, IHS, translations, first furniture (number).
- `relocation_allowance` paid by the employer (number, from the Career card).
- `debt_monthly` existing instalments that continue after the move (number).
- `search_months_expected` how long you expect to look for work (number), compared with the constant
  `search_months_realistic`.

### 2.4 Reversibility (إمكانية التراجع): property + financial
- `selling_home` yes, before the visa / yes, after the visa / renting it out / no home (choice). Feeds R7.
- `resigning_before_visa` (yes/no). Feeds R7.
- `can_return_job` unpaid leave / employer would rehire / no (choice). Yes answers are `positive`.
- `undo_cost` estimate of moving back: flights, lease break, school re-entry, lost deposits (number). Feeds §3.7.

### 2.5 Family (الأسرة): behaviour
- `family_alignment` all adults agree / spouse hesitant / spouse opposed / pressure from extended family
  (choice). Spouse opposed is a yellow, framed practically ("moves that one adult opposes are more likely to be
  reversed" [U]) and never as a judgement.
- `children_school_age` count (number); `school_plan` public with language support / international school with
  known fees / not checked (choice); `school_fees_annual` (number).
- `language_ready` working-language level of the earners: fluent / intermediate / beginner (choice).
- `elder_left_behind` someone at home depends on you (yes/no). Links to the elder_care branch.

### 2.6 Healthcare (الرعاية الصحية): financial
- `health_cover_to` public system from day 1 / public after a waiting period / employer insurance including
  family / employer insurance for self only / none (choice, blocking for abroad).
- `health_conditions_ongoing` someone needs ongoing treatment, or a pregnancy is expected (yes/no). Combined with
  a gap it becomes Y4; combined with `none` it is a heavy Y4.
- `health_surcharge` UK IHS, computed (§5).

### 2.7 Credentials and consultants (المؤهلات والوسطاء): legal + behaviour
- `credential_recognised` yes / in process / not checked / regulated profession, not recognised (choice).
  Hand-off to Education.
- `uses_consultant` none / licensed lawyer / licensed consultant verified on the official register / unlicensed
  or unknown "agent" (choice). Feeds R1.
- `consultant_fee` (number); `guarantee_promised` "guaranteed visa / PR / job" (yes/no). Feeds R1.
- `paid_for_lottery` paid someone to enter the DV lottery, or received a "you won" notice asking for money
  (yes/no). Feeds R1.

### 2.8 Marriage (الزواج): financial. **when** marriage
- `wedding_total` mahr + shabka + furnishing/gihaz + hall + honeymoon (number, blocking).
- `wedding_savings` cash available (number); `wedding_debt` amount borrowed or on instalments (number);
  `wedding_debt_monthly` (number).
- `combined_income_monthly` both partners after the marriage (number, blocking, `positive`).
- `housing_marriage` owned / rented and budgeted / with family / not decided (choice). Not decided is a yellow.
- `budget_discussed` joint budget and who pays what agreed / not discussed (choice).
- `spouse_abroad` the partner lives in another country (yes/no). Brings in the spouse-visa financial
  requirement (UK £29,000).

### 2.9 Divorce / separation (الطلاق): legal + financial. **when** divorce
- `lawyer_consulted` yes, a family lawyer / only friends or online / no (choice, blocking). Feeds R6.
- `settlement_signing_soon` asked to sign an agreement, waiver or khula terms soon (yes/no). Feeds R6.
- `documents_secured` (multi): marriage contract, children's birth certificates and passports, property deeds,
  bank statements, proof of salary, copy of the qaimah. Each missing item is a yellow.
- `own_income_monthly` (number); `own_savings` (number). Used for independence months.
- `custody_plan` agreed in writing / discussed / disputed / not yet (choice).
- `housing_after` own / with family / rental budgeted / unknown (choice).
- `children_count`; `child_travel_risk` worry that a child may be taken abroad (yes/no). Links to official
  child-abduction guidance and a lawyer, nothing more.

### 2.10 Having a child (الإنجاب): financial. **when** child
- `leave_paid_weeks`, `leave_unpaid_weeks` (numbers; prefilled from §5 constants, editable).
- `childcare_monthly` (number); `household_income_monthly` (number, blocking, `positive`).
- `maternity_covered` insurance covers maternity / waiting period not yet passed / not covered (choice).
- `income_drop_months` months one parent earns less (number).

### 2.11 Elder care (رعاية المسنين): financial. **when** elder_care
- `care_mode` parent moves in / move in with the parent / care home / home carer / sibling rota (choice).
- `care_cost_monthly` (number); `caregiver_income_loss_monthly` (number); `siblings_share_pct` (number, `max` 100).
- `home_adaptation_once` (number); `parent_income_monthly` pension (number).
- `parent_visa_needed` the parent must move countries (yes/no). Brings in the parent-sponsorship rules in §5.

---

## 3. Calculators (pure functions, constants injected)

### 3.1 Cost-of-living-adjusted income comparison
```
realFrom = income_from_monthly - cost_from_monthly        // monthly surplus now
realTo   = income_to_monthly   - cost_to_monthly          // monthly surplus there (same currency)
ppRatio  = (income_to_monthly / cost_to_monthly) / (income_from_monthly / cost_from_monthly)
```
A `ppRatio` below 1 means the move lowers purchasing power even if the headline salary rises. If the user gives
no destination cost, an optional index (Numbeo or similar: crowd-sourced, **[U]**, labelled "rough") may
prefill `cost_to = cost_from × indexTo / indexFrom`. The user's own budget is always primary. Yellow if
`realTo < realFrom` and money is the stated reason; heavier yellow if `realTo < 0`.

### 3.2 Runway at the destination (months)
```
burnTo  = cost_to_monthly + debt_monthly - (income_to_certain ? income_to_monthly : 0)
runway  = (savings_liquid - move_cost_once + relocation_allowance) / max(burnTo, 1)
```
`income_to_certain` is true only for a signed contract or a written offer. With no job, `burnTo = cost_to + debt`.
Thresholds: runway under 3 months with no job is **R5**; 3 to 6 months is a yellow; at least
`search_months_realistic + 3` is `positive`. Default `search_months_realistic` = 6 [U]: newcomers usually search
longer than locals (rule of thumb).

### 3.3 Settlement-funds gap
```
gap = settlement_funds_required(country_to, household_size) - savings_liquid_in_dest_currency
```
Canada Express Entry (FSW/FST without a valid job offer), table effective 7 Jul 2025 [V]:
1 person CAD 15,263; 2 → 19,001; 3 → 23,360; 4 → 28,362; 5 → 32,168; 6 → 36,280; 7 → about 40,392; each extra
person +4,112 [U for the 7+ figures].
Official page: https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/proof-funds.html
Figures cross-checked: https://www.cicnews.com/2025/07/canada-updates-minimum-fund-requirement-for-express-entry-programs-0757430.html
and https://www.y-axis.com/news/canada-makes-key-changes-to-express-entry-proof-of-funds-what-you-need-to-know .
The table is usually updated each year, so a 2026 table may exist [U]. Family size counts the applicant, the
spouse and dependent children even if they do not travel [V,
https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/atlantic-immigration/proof-funds.html].
Borrowed money does not count as settlement funds [U, from domain knowledge of the IRCC page].
`gap > 0` where funds are a legal requirement is **R4**, because the application will be refused.

### 3.4 Wedding cost in months of income, and debt share
```
weddingMonths = wedding_total / combined_income_monthly
debtShare     = wedding_debt / wedding_total
dti           = (debt_monthly_existing + wedding_debt_monthly) / combined_income_monthly
```
Yellow if `weddingMonths > 12`. **R8** if `dti > 0.40` or `wedding_debt > 6 × combined_income_monthly`.
These thresholds are product choices [U]. A 40% debt-to-income cap is common in consumer lending; the Central
Bank of Egypt cap is reported as 50% [U]. We use the stricter 40%.

### 3.5 Childcare share of income
```
childcareShare = childcare_monthly / household_income_monthly
leaveGap       = income_drop_months × lost income per month
monthsCovered  = savings_liquid / max(cost_monthly_with_child - income_during_leave, 1)
```
Yellow above 0.20, heavier above 0.35 [U]. The OECD publishes net childcare costs as a share of wages, and these
vary widely by country [U]: https://www.oecd.org/en/data/indicators/net-childcare-costs.html

### 3.6 Break-even on relocation
```
breakEvenMonths = (move_cost_once - relocation_allowance) / (realTo - realFrom)   // only if realTo > realFrom
```
If `realTo ≤ realFrom`, show "the move does not pay back financially; decide on other grounds". Yellow if the
break-even is longer than a fixed-term contract.

### 3.7 Reversibility cost (cost to undo the move)
```
undoCost   = return_flights + lease_break + lost_deposits + school_reentry + home_rebuy_spread
home_rebuy_spread = selling_home ? home_value × roundTripTransactionPct : 0   // 5–8% [U]
undoMonths = undoCost / income_from_monthly
```
Shown next to runway: "if this does not work out, going back costs N months of your current income".

### 3.8 Divorce independence months; elder-care share
```
independence = own_savings / max(cost_after_monthly - own_income_monthly - expected_nafaqa, 1)
careShare    = (care_cost_monthly × (1 - siblings_share_pct/100) + caregiver_income_loss_monthly)
               / household_income_monthly
```
`expected_nafaqa` is entered only from a lawyer's estimate and defaults to 0; the card never estimates nafaqa.
Yellow if `independence < 3`; yellow if `careShare > 0.30` [U].

---

## 4. Red lines (STOP / خط أحمر) vs yellow flags

| # | Red line | Trigger | Phrasing and source |
|---|---|---|---|
| R1 | Unlicensed consultant or a "guaranteed" result | `uses_consultant` = unlicensed with a fee, or `guarantee_promised`, or `paid_for_lottery` | Scam or illegal practice → STOP. Canada: only CICC-licensed RCICs, lawyers and notaries may charge; IRCC deals only with authorised representatives [V] https://www.canada.ca/en/immigration-refugees-citizenship/services/immigration-citizenship-representative.html , register https://college-ic.ca [U for exact URL]. UK: OISC-regulated advisers or solicitors [U] https://www.gov.uk/find-an-immigration-adviser . Australia: registered migration agents (OMARA / MARA register) [U] https://www.mara.gov.au . US DV entry is free and only at dvlottery.state.gov [V] https://travel.state.gov/dvfraud |
| R2 | Moving to work on a visitor or tourist visa | `status_self` = visit and the plan is to work | Illegal work: deportation and entry bans → STOP. "Get the work permit first." |
| R3 | Dependants with no legal route | `status_dependants` = no route, and they will move | STOP_FOR_NOW. Example: UAE/SA sponsor salary below minimum, or sons over the age limit [U]. |
| R4 | Savings below an official settlement minimum | `gap > 0` where funds are mandatory (CA Express Entry, others) | STOP_FOR_NOW: "the application will fail; build funds to X first." |
| R5 | Runway under 3 months with no signed job | §3.2 | STOP_FOR_NOW: "reach 3 months (better 6), or get a written offer." |
| R6 | Signing a divorce, custody or khula settlement without a lawyer | `settlement_signing_soon` and `lawyer_consulted` ≠ yes | STOP_FOR_NOW: "do not sign before a family lawyer reviews it." |
| R7 | Irreversible step before the visa is granted | `selling_home` = before visa, or `resigning_before_visa`, while `status_self` ≠ granted | STOP_FOR_NOW: "wait for the visa decision." |
| R8 | Wedding financed beyond means | `dti > 0.40` or wedding debt > 6 × combined monthly income | STOP_FOR_NOW: "not at this cost; reduce the scope or delay." |

Yellow flags, weighted per `FLAG_WEIGHT` (financial 12, legal 10, property 6, behaviour 4):
- Y1 `ppRatio < 1` or `realTo < realFrom` (financial). Y2 runway 3–6 months (financial).
- Y3 permit does not lead to residency, or unknown (legal).
- Y4 health-cover gap: waiting period, self-only insurance, or no cover with an ongoing condition or pregnancy (financial).
- Y5 credential not recognised or not checked for a regulated job (legal; hand-off to Education).
- Y6 schooling not checked or fees not budgeted (financial). Y7 earners at beginner language level (behaviour).
- Y8 spouse hesitant or opposed; extended-family pressure (behaviour). Y9 deadline under 4 weeks (behaviour).
- Y10 break-even longer than the contract (financial). Y11 `undoMonths > 6` (property).
- Y12 marriage: housing not decided, budget not discussed, `weddingMonths > 12` (financial / behaviour).
- Y13 divorce: documents missing, independence under 3 months, custody disputed, housing unknown (legal / financial).
- Y14 child: `childcareShare > 0.20`, maternity waiting period, leave entitlement unknown (financial).
- Y15 elder care: `careShare > 0.30`, no agreement among siblings, home not adapted (financial / behaviour).
- Y16 asylum or a complex case with no lawyer (legal).

`notAbove` caps (best possible result is GO_WITH_CONDITIONS): `status_self` = in process;
`income_to_certainty` = interviews only; divorce with `lawyer_consulted` ≠ yes even if nothing is being signed.

---

## 5. Country specifics (constants by `country_to` / `country_from`)

**EG (Egypt)**
- Emigration portfolio: the Ministry of Emigration and Egyptian Expatriates Affairs was merged into Foreign
  Affairs in the July 2024 cabinet [U]. Use only for consular and registration guidance.
- Family law for Muslims: Personal Status Laws 25/1920, 25/1929 and 100/1985, plus procedural Law 1/2000 (which
  includes khula) [V for Law 1/2000: https://eg.andersen.com/wp-content/uploads/2026/08/Law-No.-1-of-2000.pdf ].
  The mother has custody until the child is 15, after which the court lets the child choose (2005 amendment);
  the father remains guardian (wilaya) and owes maintenance [V, UK FCDO guide:
  https://www.gov.uk/government/publications/family-law-in-egypt/family-law-in-egypt ]. A new draft personal
  status law was finalised in January 2025; whether it has been enacted is unconfirmed [U]:
  https://www.egypttoday.com/Article/1/147400/Deep-dive-into-Egypt’s-controversial-amendments-to-Personal-Status-Law .
  Non-Muslim Egyptians follow their church's personal status rules [U]. The card shows all of this as context
  only and routes to a lawyer.
- Customs, as finance only: mahr (paid now and deferred), shabka, gihaz/furnishing, and the qaimah (a signed list
  of household items, treated in practice as a trust/debt document). The card records the amounts and never
  their fairness. Legal review of the qaimah goes to Contracts.
- Return migration: check social-insurance contributions at home and end-of-service pay abroad (Career card).

**SA (Saudi Arabia)**
- Dependant levy (رسوم المرافقين): SAR 400 per dependant per month (SAR 4,800 a year) since 1 Jul 2020,
  phased in from SAR 100 in 2017 [V, two agreeing sources:
  https://www.fragomen.com/insights/alerts/levy-dependent-family-members-implemented ,
  https://sabbar.com/en/blog/dependent-fee-saudi-arabia ]. It must be paid before iqama renewal or an
  exit/re-entry visa [V via https://arynews.tv/expats-must-pay-dependents-fees-iqama-renewal-re-entry-visa-saudi-arabia ].
  Some sources say the first 90 days after arrival are not charged [U]. Calculator: `levyAnnual = 4800 × dependants`,
  added to `cost_to`.
- Family visit visas and permanent family visas need a qualifying profession and salary. Reported minimum
  salaries vary (roughly SAR 4,000–10,000) [U]:
  https://www.legit.ng/world/1732008-saudi-arabia-lists-minimum-salary-requirement-sponsoring-family-visa-2026/ .
  Confirm on Absher or the MOFA visa platform https://visa.mofa.gov.sa [U].

**AE (United Arab Emirates)**
- Sponsoring a spouse and children: salary of AED 4,000 a month, or AED 3,000 plus accommodation [V]:
  https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/residence-visa-for-family-members .
  Parents: sources give AED 10,000 to 20,000 and differ by emirate [U]. Sons are usually sponsorable up to 25 and
  unmarried daughters without an age limit [U].
- Golden Visa (10 years): investors, specialised talents and high earners (for example a salary of AED 30,000 a
  month for skilled professionals) [U]:
  https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/golden-visa . Golden Visa holders
  can sponsor family without the salary test [U].
- Health insurance is mandatory for residents, including dependants, in Dubai and Abu Dhabi, with a nationwide
  employer scheme from 2025 [U].

**US**
- Visa routes: H-1B, L-1, O-1, F-1 (Education card), employment-based green cards, DV lottery. H-4 covers H-1B
  spouses and children under 21. H-4 spouses may work only with an EAD in limited cases (for example a pending
  or approved I-140) [U]:
  https://www.uscis.gov/working-in-the-united-states/temporary-workers/h-1b-specialty-occupations/employment-authorization-for-certain-h-4-dependent-spouses .
  A USD 100,000 fee on certain new H-1B petitions (September 2025 proclamation) [U] is a Career-card matter.
- DV lottery: entry is free and only through dvlottery.state.gov; no other organisation notifies winners [V]:
  https://travel.state.gov/dvfraud ; FTC guidance https://consumer.ftc.gov/media/79859 [V].
- Health insurance: no universal public cover. Budget for an employer plan with dependants, or an ACA
  marketplace plan, including premiums and deductible [U]: https://www.healthcare.gov .

**UK**
- Skilled Worker visa: general salary threshold £41,700 from 22 Jul 2025 [U]: https://www.gov.uk/skilled-worker-visa .
  Dependants are restricted on some routes (for example care workers) [U].
- Family (partner) visa minimum income: £29,000 a year since 11 Apr 2024. Planned increases are on hold after the
  MAC review of June 2025 [V]: https://www.gov.uk/uk-family-visa/proof-income-partner .
- Immigration Health Surcharge: £1,035 per person per year; £776 for students, under-18s and the Youth Mobility
  Scheme [V]: https://www.gov.uk/healthcare-immigration-application/how-much-pay . A part year of 6 months or less
  is charged at half [V via a university summary]. Calculator: `ihs = Σ_person rate × years`, paid up front,
  added to `move_cost_once`.
- Immigration advice must come from an OISC-regulated adviser or a solicitor [U]: https://www.gov.uk/find-an-immigration-adviser .

**Canada (CA; destination option only)**
- Express Entry proof of funds: table in §3.3 [V]. Not required for the Canadian Experience Class or with a valid
  job offer [U].
- Paid representatives must be CICC licensees (an RCIC number is R followed by six digits), lawyers or Quebec
  notaries; IRCC deals only with authorised representatives [V]:
  https://www.canada.ca/en/immigration-refugees-citizenship/services/immigration-citizenship-representative.html .
  "Ghost consultants" are a recognised problem [V]: https://amp.cbc.ca/lite/story/1.7485089 .
- Some provinces have a waiting period of up to 3 months for public health cover [U]. Feeds Y4.

**EU / DE / NL**
- EU Blue Card: Directive (EU) 2021/1883 [U] https://eur-lex.europa.eu/eli/dir/2021/1883/oj . Family
  reunification: Directive 2003/86/EC [U] https://eur-lex.europa.eu/eli/dir/2003/86/oj . Blue Card holders get
  faster family reunification without integration pre-conditions [U].
- DE: Blue Card standard threshold €48,300 a year in 2025, reduced threshold €43,759.80; 2026: €50,700 and about
  €45,934 [V via EY tax alerts and Make it in Germany]:
  https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card ,
  https://globaltaxnews.ey.com/news/2025-2249-germany-approves-new-salary-thresholds-for-eu-blue-card-and-distinct-professional-experience-applicants .
  The German A1 language requirement for spouses is waived for Blue Card holders [U]. Health insurance, statutory
  or private, is mandatory [U].
- NL: highly skilled migrant thresholds, gross per month excluding holiday pay. 2025: €5,688 (30 and over),
  €4,171 (under 30), €2,989 (reduced criterion). 2026: €5,942 / €4,357 / €3,122 [V]:
  https://ind.nl/en/news/fees-and-required-amounts-for-2025-known ,
  https://ind.nl/en/documents/01-2026/business-newsletter-18-december-2025.pdf . Family reunification has a
  sponsor income test [U]. Basic health insurance is mandatory within 4 months of registration [U].
- FR / ES / IT: generic EU rules plus "check the national portal" (France-Visas, the Spanish extranjeros portal,
  Portale Immigrazione) [U].

**Parental leave (child sub-type constants)** [all U; each needs an official URL before shipping]: EG 4 months
paid, up to 3 times (2025 Labour Law); SA 12 weeks paid (2025 amendment); AE 60 days (45 full pay, 15 half);
UK up to 52 weeks with Statutory Maternity Pay for 39; DE 14 weeks Mutterschutz plus Elterngeld; NL 16 weeks;
US no federal paid leave (FMLA: 12 weeks unpaid, eligible employees only).

---

## 6. Scams, traps and biases

Scams and traps:
- Fake DV-lottery sites and "you won" emails asking for a fee. The State Department says entry is free and that
  no third party notifies winners [V]: https://travel.state.gov/dvfraud .
- "Guaranteed PR / visa / job for a fee", LMIA or job offers sold by agents (Canada, Gulf) [U].
- Ghost consultants on WhatsApp, TikTok and Facebook who are not on the CICC, OISC or OMARA register. They file
  under the client's name to stay hidden [V]: CBC link above.
- Fake employer offer plus a "visa processing fee" (Career card red lines).
- Paying an agent for a "marriage visa"; a sham marriage for papers is a crime everywhere [U].
- Rental-deposit scams aimed at newcomers: paying before viewing [U].
- Pressure to sign a divorce waiver "to get it over with", giving up deferred mahr, nafaqa or custody terms.

Biases (behaviour flags, gently worded):
- **Optimism about the job search abroad**: people assume 1–2 months, newcomers usually take longer, and an
  unrecognised credential makes it worse [U].
- **Grass is greener**: comparing the real costs at home with the headline salary there (Y1 catches this).
- **Sunk cost**: "we already paid the consultant / sold the car, so we have to go".
- **Family pressure and social status**: extended family pushing for emigration or a lavish wedding. The card
  shows months of income neutrally.
- **Deadline pressure**: "the offer, lottery or visa window closes this week" (Y9).
- **Shame about returning**: delaying the return while savings drain. Show runway honestly.
- **Planning fallacy on the wedding budget**: totals usually overrun [U]. Suggest a 10–15% buffer [U].

---

## 7. Verdict model (consistent with `verdictCore`)

Same statuses as the other cards: STOP / STOP_FOR_NOW / INCOMPLETE / GO_WITH_CONDITIONS / GO.
1. Any red line wins. R1 and R2 give STOP (scam or illegal). R3–R8 give STOP_FOR_NOW, each with the condition
   that lifts it: "after the visa is granted", "after a lawyer reviews it", "once savings reach X".
2. Unanswered blocking questions or impossible numbers give INCOMPLETE, with the list.
3. Yellow flags are weighted by category (financial 12, legal 10, property 6, behaviour 4). Flags present give
   GO_WITH_CONDITIONS with the 2–3 most heavily weighted as conditions; none gives GO.
4. `notAbove` caps (§4) hold the result at GO_WITH_CONDITIONS whatever the positives.
5. Wording by sub-type: divorce always shows "consult a family lawyer"; its GO reads "your preparation looks
   complete", never "go ahead". Marriage, child and elder care read "financially ready / ready with conditions /
   not ready yet".
6. The output always shows runway at the destination, `ppRatio` and the monthly surplus now vs there, the
   settlement-funds gap (if any), the undo cost in months, the one-off move cost, and hand-off links (Career,
   Education, Real estate, Contracts).

---

## 8. External-AI prompt (the user pastes it into their own AI)

Ask the external AI to:
1. Confirm the **current** official requirement for this route and family size (settlement funds, sponsor
   salary, family-visa income, health surcharge), citing the government page and its date.
2. Check whether the named consultant or agency is on the official register (CICC, OISC, OMARA, the bar) and
   list red flags in their offer text (guarantees, upfront fees, urgency, payment to a personal account).
3. Build a realistic monthly budget for this household in the destination city (rent for N bedrooms, schooling,
   health insurance, transport, utilities), marking which items are estimates.
4. Estimate a realistic job-search time for this profession, and whether and how long credential recognition takes.
5. List each dependant's status, right to work or study, health cover and any waiting periods.
6. For a return home: what is lost abroad (end-of-service pay, pension, residence) and what is needed at home.
7. Marriage, child, elder care: list typical cost items in the user's city and statutory leave or benefits,
   without judging the decision.
8. Divorce: list the documents to gather and the questions to ask a family lawyer; give no legal conclusions.
9. Answer in Arabic first and mark every figure as verified (with URL) or an estimate.

---

## 9. Constants to create (sketch)
`settlementFunds.CA` (table §3.3, asOf 2025-07-07 [V]); `familySponsorMin` (AE 4,000 / 3,000 with housing [V];
SA [U]); `dependantLevy.SA` (400 a month [V]); `ihs.UK` (1,035 / 776 [V]); `familyIncome.UK` (29,000 [V]);
`blueCard.DE` (2025 and 2026 [V]); `hsm.NL` (2025 and 2026 [V]); `custodyAge.EG` (15 [V]); `parentalLeave` (§5 [U]);
`thresholds` (runwayStop 3, runwayGood 6, dti 0.40, weddingDebtMonths 6, weddingMonths 12, childcare 0.20,
care 0.30, searchMonths 6: product choices [U]); `registers` (CICC, IRCC representative page, OISC, OMARA, DV
official URLs).
