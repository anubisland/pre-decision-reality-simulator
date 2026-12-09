# Medical & Surgery card (القرارات الطبية والجراحية): research for the redesign

> **DESIGN CONSTRAINT: read before anything else.**
> This card **never** judges whether a treatment, surgery, medication or test is medically right. It never
> suggests starting, stopping, delaying or choosing a treatment, and it never estimates clinical risk, success
> rates or prognosis. It assesses only the patient's **decision readiness**: how complete the informed consent
> is, whether there is a second opinion, provider and facility licensing, total cost and insurance coverage,
> logistics and recovery support, patient rights, and scam signals. **Emergency symptoms route to emergency
> services before any other screen.** Every output ends with "discuss this with your treating doctor". The
> verdict wording is readiness-based (ready to decide / ready with conditions / not ready yet / stop for now /
> stop), reusing `verdictCore`.

Status: research input for the redesign. Not medical, legal, insurance or financial advice. Researched 2026-12-09.
Legend: **[V]** checked this session against the cited source (a search snippet from the cited page, or two
secondary sources that agree). **[U]** unverified, secondary-only, a rule of thumb, or a URL given from domain
knowledge and not opened this session. Show [U] in the UI as "estimate / verify".
Implementation rule (same as the other cards): every number, fee and legal reference is a configurable constant
in `src/skills/medical/constants.js` with `source`, `verified` and `asOf`.

Current state (read 2026-12-09): `src/data/categories.js` (id `medical`, `hasMedicalDisclaimer`) has generic
MCQs, including a second-opinion question, each adding a `riskDelta`. `simulationTemplates.js` has a static
template. `simulatorEngine.js` has a US note: confirm in writing that the surgeon, anaesthetist and facility are
all in-network. Nothing routes emergencies, computes out-of-pocket cost against savings, or can force a STOP on
an unlicensed clinic or a "guaranteed cure".

**Hand-offs (do not duplicate).**
- **Contracts card**: medical loans, instalment plans and financing agreements as contracts. This card computes
  only the debt share.
- **Life-moves card**: moving abroad for long-term care or for a family member's care (elder care). This card
  covers a single treatment episode abroad.
- **Career card**: sick-leave entitlement as an employment right. This card asks only for "paid days off
  available" and uses it in the lost-income calculation.

Tone rule: the card judges **information, paperwork, money and logistics**, never the diagnosis, the doctor's
recommendation or the patient's choice. Respecting a patient's informed decision to decline is itself a
documented right (GMC: the option "to take no action" must be discussed) [V].

---

## 0. Emergency screen (always first, before `subtype`)

One yes/no checklist, shown before anything else. Any "yes" shows **only** the emergency screen: the local
emergency number and "go now / call now". No questionnaire, no score, no verdict.

`emergency_now` (multi-check, never stored): chest pain or pressure; signs of stroke (face drooping, arm
weakness, speech difficulty: FAST); severe difficulty breathing; heavy bleeding that will not stop; loss of
consciousness or a seizure; a severe allergic reaction; thoughts of suicide or self-harm; serious injury or
poisoning; in pregnancy, heavy bleeding or severe pain.

Emergency numbers (constant `emergencyNumbers`): EG 123 (ambulance); SA 997 (ambulance) / 911 unified in
some regions; AE 998 (ambulance) / 999; US 911; UK 999 (111 for urgent non-emergency); EU 112 (DE, FR, ES,
IT, NL all answer 112) [U, domain knowledge, verify each]. Mental-health crisis lines per country belong in the
same constant [U].

Rationale: decision-support tools must not delay care. In the US there is no Good Faith Estimate during
emergency care (CMS: "You won't get an estimate during emergency care") [V], so cost questions are meaningless
there anyway.
Source: https://www.cms.gov/medical-bill-rights/know-your-rights/no-insurance

---

## 1. Decision sub-types (branch first: `subtype`)

| Sub-type | Arabic | Main readiness risks |
|---|---|---|
| `elective_surgery` | جراحة اختيارية (غير طارئة) | Consent elements missing (alternatives, waiting, recovery time), no second opinion, surgeon or facility not verified, anaesthesia and facility fees outside the quote, no one at home for recovery, lost income underestimated. |
| `major_treatment` long non-urgent course (e.g. chemotherapy, dialysis plan, biologics, long physiotherapy) | علاج طويل غير طارئ | Total course cost unknown (quotes per session only), coverage caps or annual limits, pre-authorisation per cycle, transport and caregiver time, work absence over months. |
| `cosmetic` | إجراء تجميلي | Not covered by insurance, unrealistic expectations, no cooling-off period, operator not a registered specialist, package deals, revision costs, social-media advertising. |
| `abroad` treatment abroad (medical tourism) | العلاج في الخارج (السياحة العلاجية) | Broker fees and upfront payment, licence not verifiable from home, no follow-up at home, complications abroad not covered, travel/clot risk timing, language and consent form in a foreign language. |
| `choose_provider` choosing a hospital or doctor | اختيار مستشفى أو طبيب | Choosing on ads or testimonials, not checking the register, facility not accredited, out-of-network (US), private vs public waiting-time trade-off (UK). |
| `long_term_med_device` new long-term medication or device | دواء أو جهاز طويل الأمد | Monthly cost for years, coverage tier / formulary, product not approved by the national regulator, buying online from unlicensed sellers, maintenance and replacement costs of a device. |
| `fertility` IVF / fertility treatment | علاج الخصوبة / أطفال الأنابيب | Multiple cycles priced as one, success claims marketed as guarantees, medication cost outside the package, clinic licence, legal limits on gametes/embryos that differ by country, emotional and financial sunk-cost pressure. |
| `diagnostic_package` costly test or check-up package | باقة فحوصات / تحاليل مكلفة | Tests not ordered by a doctor, "full-body scan" upsells, no plan for who will interpret results, follow-up tests triggered by incidental findings, direct-to-consumer labs. |

Cross-cutting inputs: `country` (where treatment happens), `country_home` (where the patient lives and will
recover; may differ for `abroad`), `currency`, `insured` (yes / no / partial), `household_income_monthly`,
`savings_liquid`.

---

## 2. Intake questions

Format: `id` question (type) why. **when**. Flags as in `verdictCore`: `blocking` (unknown = missing),
`positive`, `notAbove`, `max`, `integer`. Categories: financial / legal / property / behaviour. (For this card,
"legal" holds licensing and patient-rights items, and "behaviour" holds consent and pressure items.)

### 2.1 Basics (all)
- `subtype` (choice, blocking).
- `country`, `country_home` (choice: EG, SA, AE, US, UK, DE, FR, ES, IT, NL, other EU, other).
- `decision_deadline_days` when you were told you must decide (number, `integer`). Used by the urgency check.
- `who_recommended` my treating doctor / a second doctor / a clinic advert or social media / a broker or
  agent / friends or family (choice). Ads and brokers raise the scam checks.

### 2.2 Informed consent (الموافقة المستنيرة): behaviour. **when** all except `diagnostic_package` (reduced set)
Each is yes / partly / no. Standards: GMC *Decision making and consent* (2020) requires discussing the potential
benefits, risks of harm, uncertainties and likelihood of success "for each option, including the option to take
no action", and doctors "must not put pressure on a patient" [V]. WHO, AMA (Code of Medical Ethics Opinion 2.1.1)
and NHS consent guidance list the same core elements: diagnosis, nature and purpose, benefits, risks,
alternatives including no treatment, and the right to refuse [U, not opened this session].
Sources: https://www.gmc-uk.org/professional-standards/professional-standards-for-doctors/decision-making-and-consent/the-dialogue-leading-to-a-decision ;
https://code-medical-ethics.ama-assn.org/ethics-opinions/informed-consent [U] ;
https://www.nhs.uk/tests-and-treatments/consent-to-treatment/ [U]
- `consent_diagnosis` the diagnosis or reason was explained in words I understand (blocking).
- `consent_benefits` what the treatment is expected to achieve for me (blocking).
- `consent_risks` the main risks and side effects, including common and serious ones (blocking).
- `consent_alternatives` other options, **including waiting or doing nothing** (blocking).
- `consent_recovery` recovery time, limits on work, driving and lifting, follow-up visits (blocking).
- `consent_language` the consent form is in a language I read well (blocking for `abroad`).
- `consent_questions_answered` I could ask questions and got answers, with time to think (blocking).
- `consent_written_copy` I have, or will get, a written copy of what I am signing.
Readiness only: the card never evaluates the content of the answers, only whether the patient received them.

### 2.3 Second opinion (الرأي الثاني): behaviour
- `second_opinion` obtained and agrees / obtained and differs / planned / not obtained / not needed (choice).
  Hold for `elective_surgery`, `major_treatment` and `fertility` when "not obtained" and the deadline allows.
  "Differs" is not a red flag; it is a prompt to bring both opinions back to the treating doctor.
- `second_opinion_independent` from a doctor not working at the same clinic or paid by the same broker (yes/no).
- Right to one: GMC guidance says doctors should respect a patient's request for a second opinion [U]; NHS: no
  legal right, but a GP/consultant will rarely refuse a referral [U]; SA MOH Patient's Bill of Rights lists the
  right to a second opinion [U, page found but contents not rendered]. Sources:
  https://www.nhs.uk/nhs-services/hospitals/going-into-hospital/getting-a-second-opinion/ [U] ;
  https://www.moh.gov.sa/en/e-participation/pages/patients-bill-rights.aspx [U]

### 2.4 Licensing and accreditation (الترخيص والاعتماد): legal
- `provider_licence_checked` I looked the doctor up on the official register myself (yes / someone told me /
  no) (blocking). Register by `country` in section 5.
- `provider_specialty_matches` the register lists the specialty for this procedure (yes / no / don't know).
  Mainly for `cosmetic` (who may perform surgery vs injectables).
- `facility_licensed` the facility is licensed by the health authority (yes / no / don't know) (blocking).
- `facility_accredited` JCI or national accreditation (yes / no / don't know). Yellow only; many good public
  hospitals have national but not JCI accreditation. JCI search: https://www.jointcommission.org/ (accredited
  organisation finder) [U].
- `anaesthetist_named` a qualified anaesthetist is named for the procedure (yes / no / n/a).

### 2.5 Cost and coverage (التكلفة والتغطية): financial
- `cost_estimate_written` a written itemised estimate (blocking). Components: `cost_procedure`,
  `cost_anaesthesia`, `cost_facility`, `cost_tests`, `cost_medication`, `cost_followup`, `cost_devices`
  (numbers, each `positive` or blank = unknown).
- `insurance_covers` fully / partly (with % or cap) / no / don't know (blocking when `insured`).
- `preauth_required` / `preauth_obtained` (yes / no / don't know). Hold when required and not obtained.
- `oop_expected` computed or entered: deductible + co-pay + excluded items.
- **US only**: `in_network_surgeon`, `in_network_anaesthetist`, `in_network_facility` (each yes / no / don't
  know). `gfe_received` Good Faith Estimate (uninsured / self-pay). No Surprises Act: an uninsured or self-pay
  patient can dispute a bill that is **at least $400 more** than the GFE, within 120 days of the bill, and the
  GFE is per provider, so ask each provider and the facility [V]. The NSA bans most surprise out-of-network
  bills for emergency care and for certain non-emergency services at in-network facilities (e.g.
  anaesthesia, radiology) [V]. Sources: https://www.cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/dispute-bill ;
  https://cms.gov/files/document/nosurpriseactfactsheet-final508.pdf
- `payment_method` savings / insurance / loan or instalments / family / crowdfunding / broker collects.

### 2.6 Recovery and logistics (التعافي واللوجستيات): financial + behaviour
- `recovery_weeks` as told by the doctor (number, `positive`, blocking for surgery).
- `paid_days_off` sick leave days available (number, `integer`).
- `income_lost_monthly` income that stops during recovery (number).
- `home_support` someone available at home for the first days (yes / partly / no). Hold for surgery if no.
- `transport_back` how you get home and to follow-up visits (arranged / not yet).
- `caregiver_cost` paid help (number).

### 2.7 Treatment abroad (العلاج في الخارج): legal + financial. **when** `abroad`
- `broker_used` / `broker_fee` / `broker_paid_upfront` (choice + number).
- `followup_at_home` a doctor at home has agreed to manage follow-up and complications (blocking).
- `complication_cover` who pays if there is a complication: clinic / travel-medical insurance / me (choice).
  BAAPS warns costs "could escalate very quickly" and are unlikely to be covered by regular insurance [V].
- `stay_after_days` how long you will stay before flying (number). BAPRAS notes clot (DVT/PE) risk with
  travel after surgery; the card asks only whether the stay matches what the surgeon advised [V].
- `records_transfer` you will receive operation notes, implant details and discharge summary in a language
  your home doctor reads (yes / no).
- `eu_prior_authorisation` (**when** EU resident treated in another EU state): asked your insurer / NCP whether
  prior authorisation is needed for reimbursement (Directive 2011/24/EU, Arts 8-9) [V].
Sources: https://www.bapras.org.uk/public/patient-information/cosmetic-surgery/cosmetic-surgery-abroad ;
https://baaps.org.uk/_userfiles/pages/files/baaps_cosmetic_tourism_guidelines_sept_23.pdf

### 2.8 Cosmetic (التجميل): behaviour. **when** `cosmetic`
- `expectations_discussed` realistic outcome, photos of typical (not best) results, revision rate explained.
- `cooling_off_days` days between consultation and procedure (number). UK professional standard: at least 2
  weeks between consultation and surgery (BAPRAS Code of Practice; BAAPS describes GMC guidance as a minimum two
  weeks; NHS "normally 2 weeks") [V, but sources differ on whether GMC makes it mandatory].
- `consulted_operator` you met the person who will operate, not only a sales coordinator (yes / no).
- `promo_deadline` discount expires / package deal / "free" add-ons (yes / no). Scam/pressure signal.
Sources: https://www.bapras.org.uk/docs/default-source/default-document-library/code-of-practice-2019_final23044e4e3089691f904aff000097ae92.pdf ;
https://baaps.org.uk/about/news/1412/baaps_statement_on_gmcs_cooling_off_guidelines ;
https://www.nhs.uk/conditions/cosmetic-treatments/cosmetic-surgery-abroad/

### 2.9 Scam signals (إشارات الاحتيال): behaviour + legal (all)
Each yes/no: `guaranteed_result` ("100% cure", "guaranteed pregnancy"); `cures_many_conditions` one therapy for
many unrelated diseases; `unapproved_product` stem-cell/exosome/"regenerative" therapy not approved by FDA/EMA
or the national regulator; `pressure_now` "only today", "slots closing"; `upfront_to_broker` full payment to an
agent before any consultation; `testimonials_only` evidence is only testimonials or influencer videos;
`stop_current_treatment` told to stop treatment from your doctor; `no_address_or_licence` clinic won't give a
licence number or address; `pay_crypto_or_personal_account`.
FDA: clinics market unapproved stem-cell products for Lyme disease, diabetes, Parkinson's; Pew counted 716 US
clinics offering unapproved stem-cell interventions; reported harms include serious infections and death [V].
Sources: https://www.fda.gov/vaccines-blood-biologics/consumers-biologics/important-patient-and-consumer-information-about-regenerative-medicine-therapies ;
https://www.fda.gov/news-events/press-announcements/fda-puts-company-notice-marketing-unapproved-stem-cell-products-treating-serious-conditions ;
https://www.pewtrusts.org/-/media/assets/2021/05/harms-linked-to-unapproved-stem-cell-interventions-highlight-need-for-greater-fda-enforcement.pdf ;
EMA warning on unregulated cell therapies: https://www.ema.europa.eu/en/news/ema-warns-against-using-unproven-cell-based-therapies [U]

---

## 3. Calculators (pure functions, constants injected)

### 3.1 Total out-of-pocket (التكلفة الإجمالية من جيبك)
```
gross = procedure + anaesthesia + facility + tests + medication + followup + devices
      + travel + accommodation + broker_fee + caregiver_cost
covered = insured ? min(gross_medical × coverage_pct, coverage_cap) : 0   // medical items only
oop_medical = gross_medical − covered            (≥ deductible if insured)
lost_income = see 3.3
total_oop = oop_medical + non_medical + lost_income
unknownItems = count of blank components → shown as "estimate incomplete"
```
Missing components are never filled with defaults; the card shows "X of 7 cost items unknown". If ≥ 3 of the
core four (procedure, anaesthesia, facility, follow-up) are unknown → `cost_estimate_written` treated as no.

### 3.2 Share of savings and income; catastrophic expenditure flag
```
share_savings = total_oop / savings_liquid
share_annual  = oop_medical / (household_income_monthly × 12)
```
WHO-linked thresholds [V]: SDG 3.8.2 counts health spending above **10% or 25%** of total household
expenditure or income; the WHO/Europe capacity-to-pay measure flags out-of-pocket payments **≥ 40%** of
capacity to pay (spending minus subsistence food, housing and utilities). WHO notes SDG 3.8.2 was revised in
2025, so the constants need an `asOf` and re-check [V for the flag, U for the new wording].
Sources: https://www.who.int/data/gho/indicator-metadata-registry/imr-details/6101 ;
https://www.who.int/data/gho/data/themes/topics/financial-protection-archived ;
https://pmc.ncbi.nlm.nih.gov/articles/PMC10408045
Card use (a readiness signal, not a judgement): share_annual > 10% → yellow "major expense"; > 25% → "plan the
financing before deciding"; savings left after payment < 3 months of expenses → yellow. If the user supplies
monthly essential spending, compute capacity_to_pay = income − essentials and flag ≥ 40% [U thresholds for
the 3-month buffer are a rule of thumb].

### 3.3 Recovery × lost income
```
unpaid_weeks = max(0, recovery_weeks − paid_days_off/5)
lost_income = unpaid_weeks × income_lost_monthly / 4.33 + caregiver_cost
```

### 3.4 Home vs abroad comparison
```
abroad_total = abroad_quote + flights(2 people) + stay × nightly + broker_fee
             + home_followup_cost + contingency (complication_cover == 'me' ? constant % : 0)
home_total = home_oop (3.1)
saving = home_total − abroad_total
```
Show "saving disappears if one extra trip is needed" = flights + 1 week stay. Contingency % is a [U] constant;
the card shows it as "if something goes wrong, who pays?", not as a risk estimate.

### 3.5 Course cost (major_treatment, long_term_med_device, fertility)
`course_total = per_unit × units (cycles / months / sessions)`, shown per year. Fertility: ask for the price of
the expected number of cycles **and** medication separately; never compute a success probability.

---

## 4. Red lines (STOP / خط أحمر) vs hold (STOP FOR NOW / توقف مؤقتاً) vs yellow flags

**Hard (severity default, STOP)** — fixable only by changing provider or abandoning the offer:
- R1 any emergency symptom → emergency screen only (not a verdict; overrides everything).
- R2 provider not on the official register, or register shows suspended/struck-off (`provider_licence_checked`
  = checked and not found).
- R3 facility not licensed.
- R4 `guaranteed_result` or `cures_many_conditions`.
- R5 `unapproved_product` offered as treatment outside a registered clinical trial.
- R6 `stop_current_treatment` advice from the seller of an alternative therapy.
- R7 `upfront_to_broker` full payment before a consultation with the treating doctor, or payment to a personal
  account / crypto.
**Hold (severity 'hold', STOP FOR NOW)** — fixable by the patient; lifts when answered:
- H1 any of `consent_diagnosis/benefits/risks/alternatives/recovery` = no.
- H2 consent form in a language the patient does not read (abroad).
- H3 no second opinion for `elective_surgery`, `major_treatment`, `fertility` when `decision_deadline_days` ≥ 14.
- H4 no written cost estimate (or ≥ 3 core items unknown).
- H5 pre-authorisation required and not obtained.
- H6 `abroad` and no follow-up doctor at home.
- H7 surgery and no home support for the first days.
- H8 `cosmetic` and cooling-off < 14 days [constant].
- H9 licence not checked yet (unknown, not "not found").
**Yellow** — ready with conditions: US any in-network = no/don't know; no JCI/national accreditation;
share_annual > 10%; second opinion differs; who_recommended = ad/broker; testimonials_only; pressure_now
(becomes a hold if combined with any hold); broker fee > constant % of quote; financed by loan; no written
copy of consent; deadline < 7 days for a non-emergency (urgency bias).

---

## 5. Country specifics (constants by `country`)

| Country | Doctor register | Facility / regulator | Patient rights | Insurance basics |
|---|---|---|---|---|
| EG | Egyptian Medical Syndicate membership check (https://www.ems.org.eg/) [U]; MOHP licence | MOHP licensing (https://www.mohp.gov.eg/) [U]; GAHAR accreditation (https://gahar.gov.eg/) [U] | No single MOH "charter" found; Law 2/2018 (Universal Health Insurance) sets compulsory coverage rolled out by governorate [V]; Amnesty notes no anti-discrimination guarantee [V] | UHI phased; many pay out of pocket → catastrophic-share calculator matters most |
| SA | SCFHS Mumaris Plus registration-validity check by ID/Iqama/passport/file no. [V] | MOH licensing; CBAHI accreditation (https://portal.cbahi.gov.sa/) [U] | MOH Patient's Bill of Rights page [V exists, contents U] | CCHI (now Insurance Authority) Essential Benefit Package, 3 tiers, no policy may offer less [V]; beneficiary-rights regulation: equal service regardless of insurance level [V] |
| AE | Dubai: DHA Sheryan / Dubai Medical Registry (public search by name) [V]; Abu Dhabi: DOH (https://www.doh.gov.ae/) [U]; other emirates: MOHAP (https://mohap.gov.ae/) [U] | same authorities license facilities [V Dubai] | DHA patient rights and responsibilities charter [U] | Dubai mandatory health insurance for residents (employer-paid for employees), Abu Dhabi likewise [U] |
| US | State medical board + FSMB DocInfo (https://www.docinfo.org/) [U] | State licensing; Joint Commission Quality Check [U]; CMS Care Compare (https://www.medicare.gov/care-compare/) [U] | No Surprises Act rights; GFE and $400 dispute [V] | ACA plans, networks, deductibles; pre-authorisation common |
| UK | GMC register (search by GMC number or name) [V]; specialist register for surgeons | CQC ratings, England (https://www.cqc.org.uk/) [V regulator, U search]; HIS/HIW/RQIA in Scotland/Wales/NI [U] | NHS Constitution (incl. 18-week referral-to-treatment right in England) [U] | NHS free at point of use; private self-pay or PMI; choice of provider in England [U] |
| EU | National registers: DE Landesärztekammer; FR Ordre des médecins annuaire (https://www.conseil-national.medecin.fr/annuaire) [U]; ES/IT colegios/ordini; NL BIG-register (https://www.bigregister.nl/) [U] | national | Directive 2011/24/EU: right to cross-border care; NCP in each state must inform patients [V] | Reimbursed up to home-tariff; prior authorisation may be required for hospital/specialist care (Arts 8-9) [V] |

Sources (V): https://scfhs.org.sa/en/node/2033 ; https://dha.gov.ae/en/dubai-health-licensing-system-shreyan ;
https://gulfnews.com/living-in-uae/health/3-ways-to-check-if-your-doctor-or-clinic-is-licensed-in-dubai-1.1654009126611 ;
https://www.gmc-uk.org/doctors/lrmp-help/searching ; https://www.ia.gov.sa/Documents/HealthInsuranceAndCirculars/en/Policy_Tiers%20Benefit%20Package%20for%20Private%20Health%20Insurance%20Beneficiaries.pdf ;
https://qanoniah.com/en/File/ZJM9NP3rDxoBdY47BeRpQqYj2-Health-Insurance-Beneficiaries-Rights ;
https://eg.andersen.com/wp-content/uploads/2026/07/Law-No.-2-of-2018.pdf ;
https://www.amnesty.org/en/latest/news/2024/07/egypt-new-law-threatens-to-reduce-access-to-healthcare-for-millions/ ;
https://eur-lex.europa.eu/EN/legal-content/summary/healthcare-in-other-eu-countries-patients-rights.html ;
https://www.legislation.gov.uk/eudr/2011/24/article/6

Existing note to keep: US in-network for surgeon, anaesthetist AND facility (simulatorEngine.js). Under the NSA,
out-of-network anaesthetists at an in-network facility generally cannot balance-bill, but the note stays as
"confirm in writing" [V for the protection].

---

## 6. Scams, traps and biases

| Trap | Signal the card asks about | Card response |
|---|---|---|
| Miracle cures / unproven stem-cell, exosome, "detox" | `guaranteed_result`, `cures_many_conditions`, `unapproved_product` | STOP + link to FDA/EMA warnings |
| Medical-tourism broker | `upfront_to_broker`, broker picks surgeon, no direct contact | STOP if full upfront; yellow for fee |
| Unlicensed clinic / beauty salon doing injectables or surgery | licence not found | STOP |
| Testimonials and influencers | `testimonials_only` | yellow: "testimonials show best cases" |
| Authority bias ("famous professor", "international hospital") | `who_recommended` | prompt to check register anyway |
| Fear-driven urgency ("decide today") | `decision_deadline_days`, `pressure_now` | ask the treating doctor whether waiting a week changes anything; never answer it |
| Sunk cost (fertility cycles, long courses, deposit paid) | deposit paid, cycles done | neutral reminder that past spending is not a reason |
| Bundled "free" extras / diagnostic upsell | `promo_deadline`, package not ordered by a doctor | yellow |
| Fake pharmacies for long-term meds | bought online without prescription | yellow, link to national regulator's verified-pharmacy list [U] |

---

## 7. Verdict model (consistent with `verdictCore` / life_moves)

Order: emergency screen → hard red lines → holds → missing blocking answers → yellow count.
- **STOP / توقف** — any hard red line. Text: "Do not proceed with this offer. This is about the offer, not your
  treatment: talk to your own doctor."
- **STOP FOR NOW / توقف مؤقتاً** — any hold. Lists the specific missing items as a to-do list.
- **NOT READY YET / غير جاهز بعد** — blocking answers unknown (missing information).
- **READY WITH CONDITIONS / جاهز بشروط** — only yellows; conditions listed.
- **READY TO DECIDE / جاهز لاتخاذ القرار** — none of the above. Never "go ahead": the wording is "you have the
  information you need to make this decision with your doctor".
Every verdict carries the fixed disclaimer (`hasMedicalDisclaimer`) and "discuss with your treating doctor".
No score is displayed as a medical risk; any internal score is labelled "readiness".

---

## 8. External-AI prompt (the user pastes it into their own AI)

Fixed preamble (Arabic and English): "You are helping me prepare for a medical decision. **Do not give medical
advice, do not diagnose, do not say whether I should have or refuse any treatment, and do not estimate my
risk or chance of success.** If anything I describe sounds like an emergency, tell me only to call emergency
services now. Help me only with:"
1. Writing a list of questions to ask my doctor about benefits, risks, alternatives including waiting, recovery,
   and costs (based on my answers' gaps from H1).
2. Explaining a pasted report or test result in plain language: defining terms only, then "questions to ask
   your doctor about this report". No interpretation of what it means for me.
3. Comparing two or more written cost estimates line by line: what is included, excluded, per-session vs
   total, and what to ask each provider.
4. Showing me how to check a doctor's or clinic's licence on the official register for {country} (names the
   register from section 5) — not checking it for me from memory.
5. Listing documents to bring back home after treatment abroad.
6. Flagging scam phrases in an advert or message I paste (guarantees, pressure, upfront payment).
End: "Remind me at the end to confirm everything with my treating doctor."

---

## 9. Constants to create (sketch)
`emergencyNumbers`, `registers[country]`, `facilityRegulators[country]`, `chePublicThresholds {sdg10:0.10,
sdg25:0.25, ctp:0.40}`, `cosmeticCoolingOffDays: 14`, `secondOpinionMinDeadlineDays: 14`,
`brokerFeeYellowPct` [U], `abroadContingencyPct` [U], `nsaDisputeThresholdUSD: 400`, `nsaDisputeWindowDays: 120`
— each with `source`, `verified`, `asOf`.
