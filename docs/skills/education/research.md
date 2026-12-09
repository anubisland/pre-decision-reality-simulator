# Education card (التعليم والمدارس والجامعات): research for the redesign

Status: research input for the redesign, not legal, financial or admissions advice. Researched 2026-12-09.
Legend: **[V]** checked against a cited source in this session (search-result snippet from the cited
page or two agreeing secondary sources). **[U]** unverified, secondary-only, rule of thumb, or a URL from
domain knowledge not opened this session; show in the UI as "estimate / verify".
Same implementation rule as the other skills: every number or legal reference is a configurable constant
in `src/skills/education/constants.js` with `source` and `verified`.

Current state: `src/data/categories.js` (id `education`, title "Education, Schools & Universities") uses
generic MCQs adding `riskDelta`; `simulationTemplates.js` has a static template and `simulatorEngine.js`
a few notes. Nothing computes cost of attendance, payback, debt vs income or school-fee share, and nothing
can force a STOP for an unrecognised degree or a "guaranteed admission" agent.

**Hand-offs (do not duplicate).**
- **Contracts card**: the student *loan* itself (APR, schedule, guarantor, default). This card only asks
  `loan_amount_total` and `loan_monthly_payment` and tests them against expected income (R4).
- **Career card**: "retrain to change career" already has a payback calculator. If the user's goal is a
  career switch via bootcamp/diploma, link to Career prefilled with `training_cost`, `months_out_of_work`.
  This card keeps the *institution* side (accreditation, refund, completion, recognition).
- **Life moves card**: visa, housing abroad, cost of living, family relocation. Study abroad here keeps
  admission, accreditation, tuition, recognition at home. Pass `country_to`, `living_cost_annual`.

---

## 1. Decision sub-types (branch first: `edu_subtype`)

| Sub-type | Arabic | Main risks |
|---|---|---|
| Choose university / major (undergraduate) | اختيار جامعة / تخصص (بكالوريوس) | Unaccredited private institution, major with weak job market, prestige over fit, total cost underestimated (fees rise yearly), parental pressure. |
| Postgraduate (master's / PhD / MBA) | دراسات عليا (ماجستير / دكتوراه / MBA) | Low salary uplift vs cost + lost income, unrecognised online/franchise degree, PhD funding gaps, MBA prestige premium not realised. |
| Study abroad (education side) | الدراسة بالخارج (الجانب التعليمي) | Degree not recognised/equated at home, conditional offer not met, agent fees and fake "guaranteed admission/visa", non-refundable deposits, branch/franchise not on home list. |
| Private vs public school for a child (K-12) | مدرسة خاصة أم حكومية للطفل | Fees beyond sustainable share of income, yearly increases compounding over 10+ years, hidden costs (bus, books, uniforms, activities), curriculum not recognised for target university, multiple children. |
| Online degree / certificate / bootcamp | شهادة أونلاين / شهادة مهنية / معسكر تدريبي | Degree mill, accreditation mill, "job guarantee" marketing, non-recognition of distance learning (SA lists distance separately), low completion rates. |
| Vocational / technical training | تدريب مهني / تقني | Unlicensed provider, credential not accepted by employers or licensing body, cheap but no placement. |
| Change major or drop out | تغيير التخصص أو ترك الدراسة | Sunk-cost bias in both directions, credits not transferable, loan repayment starts, scholarship clawback, visa status (→ life_moves). |

Cross-cutting inputs: `country_study`, `home_country` (where the degree must be recognised / where the
user will work), `currency`, `edu_subtype`, `student_age`.

---

## 2. Intake questions

Format: `id` question (type) why. **when**. Flags as in `verdictCore`: `blocking`, `positive`,
`notAbove`, `max`. Categories: financial / legal / property / behaviour (`property` mostly unused; use
`legal` for accreditation/recognition, `behaviour` for fit/pressure).

### 2.1 Cost (التكلفة) — financial, **all**
- `tuition_annual` (number, `positive`, blocking).
- `program_years` remaining years (number, `positive`, blocking). K-12: years until graduation.
- `fees_annual` registration, exams, lab, insurance, technology fees (number).
- `living_annual` housing + food + transport if not at home (number; abroad → prefill from life_moves).
- `books_materials_annual` (number; default 3-5% of tuition [U]).
- `fee_increase_pct` historic yearly tuition increase (number; default by country, see §5). K-12 and private universities.
- `forgone_income_annual` income the student gives up while studying (number; 0 for a child/school-leaver). Postgrad/MBA/bootcamp: blocking.
- `deposit_amount`, `deposit_refundable` (yes / partly / no / don't know) → R3.
- `agent_fee` paid or requested by a consultant/agent (number) + `agent_guarantee` "guarantees admission / visa / scholarship" (yes/no) → R2.

### 2.2 Funding (التمويل) — financial
- `savings_for_edu` (number).
- `family_support_annual` (number) + `family_support_certainty` committed / likely / hoped (choice → 1.0/0.7/0.3 [U]).
- `scholarship_annual` + `scholarship_type` full / partial / conditional on GPA / one-year only (choice). Conditional → yellow.
- `loan_amount_total` total borrowing by graduation (number) → Contracts card for terms.
- `loan_monthly_payment` expected repayment (number).
- `funding_gap` computed = total cost − (savings + certainty-weighted support + scholarship + loan). >0 → R5/yellow.

### 2.3 Accreditation & recognition (الاعتماد والمعادلة) — legal, **all except K-12 public**
- `inst_recognised_country` institution licensed/accredited in the country of study (yes, checked official registry / claimed by institution only / no / don't know) — blocking.
  Registries: EG MOHESR list; SA MOE recommended universities; AE CAA licensed institutions; US CHEA/USDE database; UK OfS register; EU national ENIC-NARIC.
- `home_recognition` degree recognised / equatable in `home_country` (on home list / equivalency confirmed in writing / not checked / known not recognised) — blocking if `home_country ≠ country_study`.
- `study_mode` on-campus / online / blended / franchise or branch campus (choice). Online/franchise + home EG/SA → must check separately (SA keeps distance-education lists apart [V]).
- `regulated_profession` medicine, dentistry, pharmacy, nursing, engineering, law, architecture, teaching, accounting (choice / none).
- `prof_body_accredited` program accredited by the professional body (yes, checked / don't know / no) — blocking when `regulated_profession ≠ none`. Examples: EG medical syndicate/SCU, SA SCFHS, US ABET/LCME/ABA, UK GMC/ARB/SRA [U].
- `accreditor_name` free text → AI prompt checks it is a recognised accreditor (not an accreditation mill).

### 2.4 Outcomes (العائد المتوقع) — financial + behaviour, **university / postgrad / online / vocational**
- `expected_salary_after` first-year salary after graduating (number) + `salary_source` official data (Scorecard/LEO) / university survey / own estimate (choice → haircut 0 / 15% / 30% [U]).
- `salary_without` salary the user would earn without this program (number; school-leaver default = local entry wage).
- `employment_rate_pct` graduates employed within 6-15 months (number; unknown → yellow).
- `completion_rate_pct` (number; bootcamp/online especially).

### 2.5 Student fit (ملاءمة الطالب) — behaviour
- `interest_level` own choice and strong interest / acceptable / chosen by family/peers (choice) → yellow if pressure.
- `grades_fit` grades meet or exceed typical admitted profile / borderline / below (choice).
- `offer_status` unconditional / conditional (conditions met likely / unsure) / not yet applied (choice). Paying before verified offer → R3.
- `refund_policy_read` I read the written refund & withdrawal policy (yes/no).
- `tried_field` internship, summer course, or job shadow in the field (yes/no).
- Change/drop-out: `credits_transferable` (yes/partly/no), `scholarship_clawback` (number), `reason_change` (multi: poor fit / grades / money / health / better option).

### 2.6 School (K-12) specifics — financial + behaviour, **k12**
- `household_income_annual` (number, `positive`, blocking).
- `children_in_private` number of children (now and expected) (number).
- `school_total_annual` tuition + bus + books + uniform + activities + exam fees (number) — or computed from parts.
- `fee_history_pct` average increase last 3-5 years (number; Dubai: tied to KHDA rating and ECI [V]).
- `school_rating` official inspection rating (KHDA / ADEK / Ofsted / none) (choice).
- `curriculum` national / IGCSE-British / American / IB / other (choice) + `curriculum_recognised_target` accepted for target university country (yes / partly / don't know). EG/SA/AE need equivalency of foreign school certificates [V AE].
- `class_size` (number), `commute_minutes` (number).
- `emergency_fund_months` (number, `positive`) — buffer after fees.

---

## 3. Calculators (pure functions in `calculators.js`, constants injected)

### 3.1 Total cost of attendance (TCA)
```
for y in 0..years-1: tuition_y = tuition_annual × (1 + fee_increase_pct)^y
TCA_direct = Σ tuition_y + years × (fees_annual + living_annual + books_annual) + agent_fee
TCA_economic = TCA_direct + years × forgone_income_annual × (1 − tax_rate)
```
Show both. Living abroad cost from life_moves if available.

### 3.2 Payback period / ROI
```
salary_after_adj = expected_salary_after × (1 − haircut[salary_source]) × (employment_rate or 0.8 default [U])
uplift_annual = salary_after_adj − salary_without
payback_years = TCA_economic / uplift_annual      (uplift ≤ 0 → "no financial payback")
ROI_10y = (uplift_annual × 10 − TCA_economic) / TCA_economic   (undiscounted; optional 5% discount [U])
```
Data: US College Scorecard field-of-study median earnings [V] https://collegescorecard.ed.gov/data/ ;
UK LEO (DfE) [V] https://explore-education-statistics.service.gov.uk/find-statistics/graduate-labour-market-outcomes-leo .
Thresholds [U, product choice]: payback ≤ 5 y green, 5-10 y yellow, > 10 y or none red-ish (not a red line alone).
Non-financial reasons (passion, PhD research) → soften wording; never block on payback alone.

### 3.3 Debt-to-expected-income
```
debt_ratio = loan_amount_total / expected_salary_after (after haircut)
payment_share = loan_monthly_payment × 12 / expected_salary_after
```
Guideline: total student debt ≤ expected first-year salary (Kantrowitz rule, widely cited) [V secondary]
https://www.cnbc.com/2023/03/24/follow-this-rule-of-thumb-to-avoid-taking-on-too-much-student-debt.html ;
payments ≤ 10% of gross income [V secondary] https://www.savingforcollege.com/article/how-much-student-loan-debt-is-too-much .
Rule: ratio ≤ 1 ok; 1-2 yellow; > 2 → R4 red line [U threshold, product choice].

### 3.4 School fees as % of household income (K-12)
```
fee_share = Σ_children school_total_annual / household_income_annual
```
No official standard exists. Benchmarks: income-based tuition programs charge ~10-15% of AGI; one
affordability analysis used 6%; state averages 6-13% of median income [V secondary]
https://www.privateschoolreview.com/blog/sliding-scale-income-based-tuition-guide-2026 ,
https://www.yahoo.com/lifestyle/extraordinary-cost-private-school-state-173100908.html .
Proposed constants [U]: ≤ 10% green, 10-20% yellow, 20-30% yellow strong, > 30% with < 3 months buffer → R5.

### 3.5 Fee-inflation projection (remaining school years)
```
for y in 0..years_left-1: fee_y = school_total_annual × (1 + fee_history_pct)^y
cumulative = Σ fee_y ; also project fee_share_y assuming income growth g (default 3% [U])
flag year where fee_share_y crosses 20% / 30%
```
Dubai cap context: increases tied to KHDA rating and Education Cost Index (ECI 2.6% for 2024-25) [V]
https://web.khda.gov.ae/en/About-Us/News/2024/Education-Cost-Index-set-at-2-6-per-cent-for-2024 .
EG private schools: increases regulated by Ministry of Education decrees but often 10-20%+ with inflation [U].

### 3.6 Opportunity cost of not working
```
opp_cost = years × forgone_income_annual × (1 − tax_rate) + lost_pension_contrib [U]
```
Displayed separately so the user sees an MBA's real price. Part-time / employer-sponsored → reduces it.

### 3.7 Funding gap
`gap = TCA_direct − (savings + Σ support×certainty + scholarships + loan)`; gap > 0 with no plan → yellow; gap > 20% of TCA → yellow strong [U].

---

## 4. Red lines vs yellow flags

### Red lines (any one → STOP verdict, as in `verdictCore` blocking)
- **R1 Unaccredited / unrecognised / degree mill.** `inst_recognised_country = no`, or accreditor is not
  recognised (CHEA/USDE, national ministry), or degree purchasable / "life experience" credits. CHEA
  warning signs [V] https://www.chea.org/important-questions-about-degree-mills .
- **R2 Agent guarantees admission / visa / scholarship** and asks for payment. No legitimate agent can
  guarantee a university's or embassy's decision [U, consensus].
- **R3 Large non-refundable deposit before verified admission** (`deposit_refundable = no` and
  `offer_status ≠ unconditional/conditional verified`, deposit > 10% of year-1 tuition [U]).
- **R4 Debt far above expected earnings**: debt_ratio > 2 (after haircut) or payment_share > 20% [U].
- **R5 K-12 fees unsustainable**: fee_share > 30% [U] and `emergency_fund_months < 3`, or funding gap with no source.
- **R6 Regulated profession without professional-body accreditation**: `regulated_profession ≠ none` and
  `prof_body_accredited = no`. Same if `home_recognition = known not recognised` and the user needs to practise at home.

### Yellow flags
- Recognition "not checked" / "don't know" (blocking → missing, verdict cannot be green).
- Online / franchise / branch campus where home country lists these separately (SA, EG).
- Conditional scholarship or one-year-only funding; family support only "hoped".
- Payback 5-10 y or no salary data (own estimate); employment rate unknown.
- Chosen by family/peers; never tried the field; borderline grades.
- Fee increases > 8%/y [U]; school without official rating; curriculum recognition for target country unknown.
- Agent fee paid at all (even without guarantee); refund policy not read.
- Drop-out with scholarship clawback or non-transferable credits.

---

## 5. Country specifics

### EG — Egypt
- **MOHESR** publishes the list of accredited institutions (public, private, national, technological,
  foreign branches) before admissions, plus a blacklist of bogus entities [V]
  https://al-fanarmedia.org/2026/07/egypt-releases-list-of-accredited-higher-education-institutions/ ,
  https://mohesr.gov.eg/en/all-news/higher-education-ministry-announces-blacklist-of-bogus-entities .
- **Supreme Council of Universities (المجلس الأعلى للجامعات)**: equivalency (معادلة) for degrees from
  institutions outside Law 49/1972 and foreign degrees; online portal equ.scu.eg, recognised-institutions
  lookup univeq.scu.eg [V secondary] https://enterpriseam.com/egypt/en/news/story/f04b79ef-ceed-43c5-bda1-8b5a8d627c33 .
  Foreign certificates need MOFA authentication [V secondary] https://www.asu.edu.eg/1166/page .
- Private universities regulated by Supreme Council of Private Universities; NAQAAE accredits programs [V secondary] (Al-Fanar above).
- Counts conflict (Ahram: 28 public, 38 private, 32 national) [U] https://english.ahram.org.eg/News/578296.aspx .
- Medicine/pharmacy/engineering practice requires syndicate registration, which requires SCU equivalency [U].

### SA — Saudi Arabia
- MOE e-service "Inquiry about recommended universities" (separate lists for in-person and distance) [V]
  https://moe.gov.sa/en/services/unified-services-guide/univinquiry ;
  equivalency rules https://moe.gov.sa/en/reference-and-support/equivalency-and-accreditation/educational-certificates-equivalency [V].
- MOE warns qualifications from entities merely claiming foreign-university ties may not be recognised [V] (same pages).
- Scholarships: Custodian of the Two Holy Mosques Scholarship Program (restricted to listed universities/majors) [U].
- Health professions: SCFHS classification/registration required [U] https://www.scfhs.org.sa .
- Saudi Education & Training Evaluation Commission (ETEC) accredits national programs [U].

### AE — UAE
- **MoHESR/MOE "University Certificates Recognition"** replaced the equivalency system; recognition based
  on issuing institution's ranking (top 200 → validity check only) [V]
  https://u.ae/en/information-and-services/education/higher-education/recognition-system-for-university-certificates .
- **CAA** licenses UAE HEIs and accredits programmes; unlicensed program in UAE → not recognised federally [V secondary]
  https://www.hw.ac.uk/dubai/study/apply/uae-mohesr-institutional-license . Free-zone (KHDA-permitted) branches may not be federally recognised [U].
- School certificates: MOE Grade-12 equivalency guide for private schools [V]
  https://moe.gov.ae/en/guides/Pages/guide-to-academic-certificate-equivalency-for-private-schools2024-2025.aspx .
- **KHDA** (Dubai) inspection ratings; fee increases tied to rating and ECI, require approval [V]
  https://gulfnews.com/living-in-uae/education/uae-when-can-private-schools-increase-fees-everything-about-school-fees-framework-1.1704292787597 .
  Abu Dhabi: ADEK [U].

### US
- Check accreditation in CHEA (8,200+ institutions) or USDE DAPIP; an accreditor in either is recognised [V]
  https://www.chea.org/important-questions-about-degree-mills ; DAPIP https://ope.ed.gov/dapip/ [U].
- **College Scorecard**: cost, debt, median earnings by field of study [V] https://collegescorecard.ed.gov/data/ .
- **FAFSA** gates federal aid; federal loans have fixed rates and income-driven options, private loans
  generally do not [U] https://studentaid.gov . Loan mechanics → Contracts card.
- FTC consumer guidance on diploma mills [U] https://consumer.ftc.gov .

### UK
- **OfS Register**: categories Approved and Approved (fee cap); only fee-cap providers charge regulated fee [V]
  https://www.officeforstudents.org.uk/publications/regulatory-framework-for-higher-education-in-england/part-iii-regulation-of-individual-providers/the-register/ .
- Fee cap set by Secretary of State; 2026-27 limits in OfS "Fee information for new entrants" [V doc exists, value U]
  https://www.officeforstudents.org.uk/publications/fee-information-for-new-entrants/ . England home cap ~£9,535 (2025-26) [U].
- Recognised bodies list (gov.uk "Check if a university is officially recognised") [U] https://www.gov.uk/check-university-award-degree .
- Discover Uni + LEO earnings [V] https://www.officeforstudents.org.uk/data-and-analysis/graduate-earnings-data-on-discover-uni/ .

### EU (DE, FR, ES, IT, NL)
- **Lisbon Recognition Convention** (57 parties); each must run a national recognition centre (ENIC-NARIC) [V]
  https://www.coe.int/en/web/higher-education-and-research/enic-naric . CoE warns of fake "ENIC-NARIC" centres [V] (same).
- Bologna: ECTS, 3-cycle (bachelor/master/doctorate) [U] https://ehea.info .
- Low/no public tuition in DE (most Länder) and low regulated fees in FR/IT/ES; NL higher for non-EU [U].
- Germany: anabin database for recognition of foreign degrees [U] https://anabin.kmk.org .

### GENERAL — degree-mill warnings
UNESCO IIEP ETICO on degree & accreditation mills [V] https://etico.iiep.unesco.org/en/degree-mills-and-accreditation-mills :
degree for fee, no attendance, life-experience credit, unknown accreditor with similar-sounding name, very fast degrees.

---

## 6. Scams, traps & biases

| Trap | Signal | Card action |
|---|---|---|
| Degree mill | buy a degree, credits for experience, weeks to graduate | R1 |
| Accreditation mill | accreditor not on CHEA/USDE/ministry list, name mimics real body | R1 |
| Fake ENIC-NARIC / fake equivalency service | private site promising "official equivalency" for a fee | yellow strong; point to official portal |
| "Guaranteed admission / visa" agent | guarantee + upfront fee | R2 |
| Deposit before offer | "reserve your seat" payment, no offer letter | R3 |
| Franchise / unaccredited branch | brand of known foreign university, local entity not on home list | yellow / R1 if known not recognised |
| Bootcamp "job guarantee" | fine print excludes most graduates | yellow; ask placement report |
| Prestige bias | rank chosen over fit/cost | behaviour note |
| Sunk cost of wrong major | "I already did 2 years" | in change/drop subtype show forward-looking costs only |
| Peer / parental pressure | `interest_level = family/peers` | yellow, reflection prompt |
| Optimism on salary | own estimate | haircut 30% |
| K-12 lifestyle creep | school chosen for status, many children | fee projection + share chart |

---

## 7. Verdict model (consistent with `verdictCore`)

- Any red line R1-R6 true → **STOP** (`لا تقدم الآن`), list reasons; offer the safe step (verify, reduce debt, alternative school).
- Any `blocking` question unknown → **INCOMPLETE / verify first**; cannot be green. Blocking: tuition, years,
  `inst_recognised_country`, `home_recognition` (cross-border), `prof_body_accredited` (regulated), household income (K-12), forgone income (postgrad/MBA).
- Score: financial (TCA vs funding, debt ratio, fee share, payback), legal (recognition, refund, accreditation),
  behaviour (fit, pressure, tried field). Yellow flags add weights; ≥ threshold → **CAUTION**; else **GO**.
- `notAbove`: fee_share (0.10 green / 0.20 yellow), debt_ratio (1.0), payment_share (0.10).
  `max`: deposit as % of tuition, agent_fee.
- `when(answers, jurisdictionId)` drives country notes (§5) and which registry link to show.
- Wording: never "you will fail"; say "the numbers / recognition do not support this yet".

---

## 8. External-AI prompt (what it should ask)

1. "Check whether [institution] and its [program] in [country] are accredited / licensed by [registry]
   and recognised for equivalency in [home_country]; give official URLs, and say if it is a branch/franchise/online."
2. "Is [accreditor_name] recognised by CHEA/USDE or the national ministry, or is it an accreditation mill?"
3. "Compare programs A and B: total cost, duration, accreditation, graduate employment & median earnings (cite Scorecard/LEO/university survey)."
4. "Career outlook for [major] in [home_country]: entry salary range, demand, licensing steps."
5. "Review this offer letter / refund policy: conditions, deposit refundability, deadlines, withdrawal fees."
6. "Review this school fee schedule and history: hidden fees, increase pattern, inspection rating."
7. "Is this agent/consultant licensed or listed by the university? Any red flags in their contract?"
Prompt must carry the computed TCA, payback, debt ratio, fee share, and flagged red lines; ask for sources and dates.

---

## 9. Reference test cases

| # | Scenario | Expected |
|---|---|---|
| T1 | EG student, online "US" bachelor's, accreditor not on CHEA, wants to work in EG | STOP (R1) |
| T2 | SA graduate, MBA abroad, agent guarantees admission + visa for 15,000 SAR upfront | STOP (R2) |
| T3 | AE family, income 300k AED, 2 children, school total 90k AED (30%), buffer 1 month | STOP (R5) |
| T4 | US undergrad, CHEA-accredited, debt $30k, Scorecard median $55k, interest strong | GO |
| T5 | UK master's, OfS-registered, £20k + £25k forgone, own salary estimate, uplift £5k → payback ~10 y | CAUTION |
| T6 | EG pharmacy at private university not on MOHESR list | STOP (R1/R6) |
| T7 | Change major after 2 years, credits partly transferable, strong reason | CAUTION / GO with forward-looking costs |

---

## 10. Unverified facts to confirm before shipping
- UK 2026-27 fee cap figure; gov.uk recognised-bodies URL.
- Debt-ratio > 2, payment > 20%, fee-share 10/20/30% thresholds (product choices).
- Salary haircuts 0/15/30%, default employment 0.8, books 3-5%.
- EG private-school fee regulation; EG syndicate requirements; EG university counts.
- SA scholarship program rules, SCFHS, ETEC; AE free-zone branch recognition; ADEK.
- US DAPIP URL, FAFSA/federal vs private loan details; FTC page.
- EU tuition levels; anabin; Bologna details.
