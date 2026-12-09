# Contracts, Loans & Guarantees card (العقود والقروض والضمانات): research for the redesign

Status: research input for the redesign, not legal or financial advice. Researched 2026-12-09.
Legend: **[V]** means checked against a cited source in this session. **[U]** means unverified, a
conflicting source, an article number not re-read in the primary text, or an industry rule of thumb; it
must be shown in the UI as an "estimate" / "verify". Rule for implementation (same as real estate): every
number or legal reference is a configurable constant with `source` and `verified` fields.

Current state (read 2026-12-09): `src/data/categories.js` (id `contracts`) has generic MCQs adding
`riskDelta`; `simulationTemplates.js` has a static contracts template; `simulatorEngine.js`
`JURISDICTION_INSIGHTS.contracts` holds one note (EG: blank trust receipts/cheques carry criminal
liability). Nothing is computed (no APR, no DTI, no guarantor exposure), and nothing can force a STOP.

---

## 1. Decision sub-types (branch first: `ct_subtype`)

| Sub-type | Arabic | Main risks |
|---|---|---|
| Personal / consumer loan | قرض شخصي / استهلاكي | Flat rate shown instead of APR (true cost ~1.8-1.9x the flat rate); admin + insurance fees; DTI breach; early-repayment penalty; acceleration on one missed payment; salary-assignment (تحويل راتب) lock-in. |
| BNPL / installment purchase | تقسيط / اشتري الآن وادفع لاحقاً | "0%" hidden in inflated cash price or fees; stacking several plans; late fees; impulse purchase; in EG often requires إيصالات أمانة or cheques from the shop. |
| Car loan (finance side) | تمويل سيارة | Flat-rate quote, mandatory comprehensive insurance cost, balloon/residual payment, depreciation > loan balance (negative equity), repossession, salary assignment. |
| Credit card / overdraft | بطاقة ائتمان / سحب على المكشوف | Minimum-payment trap, 2-4%/month revolving rates in EG/Gulf [U], cash-advance fees, compounding. |
| Borrowing from / lending to family or friends | الاقتراض أو الإقراض للأهل والأصدقاء | No written terms, relationship damage, lender cannot afford the loss, social pressure; in EG/Gulf often "secured" by a trust receipt or cheque, creating criminal exposure for a family member. |
| Guarantor / co-signer | كفيل / ضامن | You owe the full debt + interest + penalties + costs if the borrower stops; often "joint and several" (متضامن) so creditor can sue you first; credit file impact; no control over borrower. |
| Security instruments | إيصال أمانة / شيك ضمان / سند لأمر / كمبيالة | Turns a civil debt into potential criminal liability (EG; SA for cheques; UAE only in listed bad-faith cases since 2022); blank amount/date can be filled later; instrument survives repayment if not returned. |
| General service / supply / lease / business contract | عقد خدمة / توريد / إيجار / شراكة | Auto-renewal, unilateral price change, termination penalties, unlimited liability, personal guarantee hidden inside a company contract, foreign jurisdiction/arbitration cost, blank annexes. |
| Non-compete / training bond / employment contract | عدم منافسة / سند تدريب | **Partly in scope**: only the money side (repayment bond, penalty amount vs salary, duration). Enforceability of non-competes is an employment-law question, out of scope; route to "consult a lawyer" (a dedicated Work card is better). |

Cross-cutting branch inputs: `country` (EG, SA, AE, US, UK, DE, FR, ES, IT, NL, EU, GENERAL), `role`
(borrower / lender / guarantor / signer), `counterparty_type` (bank / licensed finance co / BNPL app /
shop / individual / employer / unknown), `amount`, `currency`.

---

## 2. Intake questions

Format: `id` question (type) why, **when**.

### 2.1 Financial (مالي)
- `amount` principal or contract value (number). **Always.**
- `net_income_monthly` (number). DTI denominator. **Borrower, guarantor, lender-to-family.**
- `income_stability` government / private salaried / self-employed / irregular (choice). Stricter band for irregular. **Always.**
- `existing_debt_monthly` all current instalments incl. cards' minimums, BNPL, car, mortgage (number). **Always.**
- `existing_guarantees` total amounts already guaranteed for others (number). Contingent debt. **Guarantor, borrower.**
- `monthly_expenses` essential living costs (number). **Always.**
- `liquid_savings` (number). Runway and "can I pay the guarantee". **Always.**
- `new_payment_monthly` instalment offered (number). **Loan, BNPL, car, card plan.**
- `term_months` (number). **Credit types.**
- `rate_value` + `rate_type` flat / reducing-balance (APR) / "0%" / unknown (number + choice). The flat-vs-APR question is the core deception check. **Credit types.**
- `upfront_fees` admin, processing, insurance, valuation (number or %). **Credit types.**
- `cash_price` vs `installment_total` (numbers). Hidden cost in "0%". **BNPL, installment purchase, car.**
- `balloon_payment` final/residual payment (number). **Car, business, some BNPL.**
- `purpose` need (medical, education, rent) / asset (car, home goods) / consumption (travel, wedding, phone) / repay another debt / invest/business / lend onward (choice). **Always.** "Repay another debt" and "lend onward" are spiral signals.
- `alternatives_checked` savings, cheaper lender, delay, smaller amount (multi-select). **Always.**

### 2.2 Contract terms (شروط العقد)
- `contract_seen_in_full` read full text before signing incl. annexes (yes/partial/no). **Always.**
- `blank_fields` any blank amount, date, name or page (yes/no/unknown). **Always; red line if yes.**
- `copy_received` will you keep a signed copy (yes/no). **Always.**
- `early_repayment` allowed / penalty % / not allowed / unknown (choice + number). **Credit.**
- `acceleration_clause` whole balance due after N missed payments (none/after 1/after 2-3/unknown). **Credit, guarantee.**
- `late_fee` fixed or % (number). **Credit.**
- `collateral` none / salary assignment / car lien / property / cheques / trust receipts / promissory notes / gold (multi). **Credit, family loan.**
- `variable_rate` (yes/no). **Credit.**
- `jurisdiction` local courts / foreign courts / arbitration / unknown (choice). **Service, business.**
- `auto_renewal` + `notice_days` (yes/no + number). **Service, lease, subscription.**
- `termination_penalty` (number or months). **Service, lease, employment bond.**
- `liability_cap` capped / unlimited / unknown. **Business, service.**
- `personal_guarantee_inside` a company contract also makes you personally liable (yes/no/unknown). **Business.**
- `guarantee_type` (guarantor only) simple / joint-and-several (متضامن) / unknown; `guarantee_amount` limited / unlimited (choice + number); `guarantee_duration` (months / open-ended). **Guarantor.**
- `instrument_details` (instrument only) amount filled, date filled, beneficiary named, reason written ("ضمان" vs "أمانة"), will be returned on payoff in writing (multi-yes/no). **Security instruments.**
- `language_understood` contract in a language you read fully (yes/no). **Always.**

### 2.3 Counterparty (الطرف الآخر)
- `lender_licensed` checked on the official register (yes/told so/no/unknown) with register name shown per country (§5). **Credit.**
- `upfront_payment_requested` lender asked for a fee before disbursement (yes/no). **Credit; advance-fee scam signal.**
- `contact_channel` branch/app store app/social media/WhatsApp/unsolicited call (choice). **Credit.**
- `borrower_track_record` (guarantor/lender) has repaid before / never borrowed / has defaulted / unknown. **Guarantor, family lending.**
- `relationship` close family / friend / colleague / acquaintance / employer. **Guarantor, family.**

### 2.4 Personal / behaviour (شخصي)
- `pressure` deadline today, "offer expires", relative insisting, employer insisting (multi). **Always.**
- `days_considering` (number). **Always.**
- `can_afford_to_lose` (lender/guarantor) if this money never returns, is life unchanged? (yes/hard/no). **Lend, guarantee.**
- `spouse_aware` household knows (yes/no). Optional. **Guarantor, large loans.**

Branching: `ct_subtype` selects sections; `role=guarantor` swaps the DTI calculator for exposure (§3.5);
`collateral` containing cheques/trust receipts pulls in §2.2 `instrument_details` and the country criminal
note; "unknown" on any blocking legal input counts as missing (§7).

---

## 3. Calculators

### 3.1 Flat rate → effective APR (أهم حساب)
Flat: `interest = P × r_flat × years`; `payment = (P + interest) / n`.
Effective monthly rate `i` solves the annuity equation `payment = P·i / (1 − (1+i)^−n)` (Newton/bisection);
`APR = 12·i` (nominal), `EAR = (1+i)^12 − 1`. Include upfront fees by using `P_net = P − fees` as the
present value (true cost of what you actually receive).
Rule of thumb: APR ≈ `2n/(n+1) × flat` overestimates for long terms. **Corrected 2026-12-09:** 12% flat
over 60 months is exactly 20.31% nominal APR (22.3% effective annual), verified with an independent
Newton solver; the earlier "≈21.5%" figure was wrong. The app uses the exact annuity solver. Flat rates being quoted for personal and car loans in Egypt/Gulf is a well-known practice;
EU and UK law require the APR/APRC to be disclosed (CCD 2023/2225 [V]
https://eur-lex.europa.eu/eli/dir/2023/2225/oj ; UK CONC 3.5 representative APR [U]
https://www.handbook.fca.org.uk/handbook/CONC/). US TILA requires APR disclosure (Reg Z §1026.18 [U]
https://www.consumerfinance.gov/rules-policy/regulations/1026/18/).

### 3.2 Total cost of credit
`TCC = payment × n + balloon + upfront_fees + mandatory_insurance − P`; show `TCC / P` as % and in months
of salary (`TCC / net_income_monthly`). "0%" BNPL: `hidden = installment_total − cash_price`, then run §3.1
with `P = cash_price` to get the implied APR.

### 3.3 DTI after the new payment
`DTI_new = (existing_debt_monthly + new_payment_monthly) / net_income_monthly`.
Payment share: `new_payment_monthly / net_income_monthly`. Residual income:
`income − all debt − monthly_expenses` (must be > 0; < 10% of income = yellow [design choice]).

Consumer-credit caps (separate from housing caps in real estate `constants.js`):

| Country | Cap / rule | Tag | Source |
|---|---|---|---|
| EG | Consumer instalments (personal, card, car) ≤ 50% of monthly income (raised from 35% in Dec 2019); housing 40% | [V] secondary | https://www.dailynewsegypt.com/?p=717153 |
| SA | Monthly credit obligations excl. real-estate finance ≤ 45% of total monthly income; qualitative test obligations < disposable income; 55% in an amendment (housing-linked, scope unconfirmed) | [V] 45% / [U] 55% scope | https://rulebook.sama.gov.sa/en/node/1971 ; https://www.sama.gov.sa/en-US/Laws/ConsumerProtectionRules/Responsible%20Lending%20Principles%20for%20Individual%20Customers.pdf |
| AE | Debt burden ratio ≤ 50% of salary (CBUAE Regulations re Bank Loans 2011) ; personal loan ≤ 20x salary, max 48 months | [U] | https://rulebook.centralbank.ae/en/rulebook/regulations-re-bank-loans-and-other-services-offered-individuals |
| US | No federal consumer DTI cap; lenders use ~36% total; ability-to-repay rule is mortgage-only | [U] | https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/ |
| UK | No numeric cap; FCA CONC 5.2A creditworthiness: must be sustainable without undue difficulty | [U] | https://www.handbook.fca.org.uk/handbook/CONC/5/2A.html |
| EU | CCD2 Art. 18: creditworthiness assessment mandatory, credit only if result favourable (subject to national transposition, applies from 20 Nov 2026) | [V] date / [U] article no. | https://eur-lex.europa.eu/eli/dir/2023/2225/oj |
| GENERAL | 36% total, 15-20% non-housing consumer debt as comfort band | [U] heuristic | (rule of thumb) |

App rule: `dtiCap` per country for consumer credit; where no binding cap exists, use 40% as STOP-for-now
trigger and 30% as yellow [design choice, U].

### 3.4 Payment as % of income bands
< 15% green; 15-30% yellow; > country cap red [design choice].

### 3.5 Guarantor worst-case exposure
`exposure = outstanding_principal + remaining_interest + late_fees_est + legal_costs_est`
with `late_fees_est = late_fee × min(missed_months, acceleration_trigger)`, `legal_costs_est` = 5-10% of
principal [U heuristic]. If guarantee is unlimited (all present and future debts) → exposure = "unbounded",
which is a red line (R4). Compare: `coverable = liquid_savings + 12 × (income − expenses − own debt)`;
`exposure > liquid_savings` = yellow; `exposure > coverable` = red (R4).
Also show `guarantee_as_DTI`: `exposure_monthly / income` (if the borrower stops, the instalment becomes yours).

### 3.6 Payday / BNPL / short-loan effective APR
`APR = (fee / amount) × (365 / days) × 100`; `EAR = (1 + fee/amount)^(365/days) − 1`.
Example: 15 per 100 for 14 days → 391% APR. UK cap on high-cost short-term credit: 0.8%/day, total cost ≤
100% of amount, default fee ≤ £15 [V widely published; primary U]
https://www.fca.org.uk/firms/high-cost-short-term-credit-price-cap .

### 3.7 Late-fee impact
`late_cost_year = late_fee × expected_misses + extra_interest`; show as % of APR increase via §3.1 with fees.

### 3.8 Emergency runway
`runway_months = liquid_savings_after / (monthly_expenses + all_debt_payments_new)`; < 3 yellow, < 1 red
[heuristic U]. For family lending: `liquid_savings_after = liquid_savings − amount_lent`.

### 3.9 Debt-spiral indicator
True if `purpose = repay another debt` and the new loan's APR ≥ old one, or if this is the ≥2nd new credit
in 6 months, or if `existing_debt_monthly / income` already > cap.

---

## 4. Red lines (STOP) vs yellow flags

### 4.1 Red lines (توقف) — any one forces STOP
| ID | Rule | Unlock step |
|---|---|---|
| R1 | Signing any blank instrument or contract (blank amount, date, beneficiary, page) | Fill every field before signing, or do not sign |
| R2 | Signing إيصال أمانة / trust receipt for a loan or installment (EG): it converts a debt into a breach-of-trust (خيانة أمانة) exposure, Penal Code Art. 341 [U article confirmed from secondary knowledge; not re-read] | Replace with a civil contract + promissory note (سند لأمر) with amount/date, or a bank guarantee |
| R3 | Unlicensed lender / not on official register, or lender requests an upfront fee before disbursing | Use a register-listed lender (§5) |
| R4 | Guaranteeing an amount you could not pay yourself (`exposure > coverable`) or an unlimited/open-ended guarantee | Cap amount and duration in writing, or decline |
| R5 | New loan to repay another loan at equal/higher cost, or 2+ new credits in 6 months with DTI over cap (debt spiral, §3.9) | Debt advice / restructuring with the existing lender |
| R6 | DTI after payment > country consumer cap (§3.3) | Smaller amount / longer term / no deal |
| R7 | No signed copy will be given to you | Demand a copy before signing |
| R8 | Security cheque without amount/date, or a cheque you know cannot be covered on its date in EG/SA (criminal exposure) | Use a promissory note or cap; do not write uncovered cheques |
| R9 | Contract in a language you cannot read, with no trusted translation | Get it translated |
| R10 | Lending money you need for essentials (runway < 1 month after lending) | Lend smaller amount or give a gift you can afford |

### 4.2 Yellow flags (امضِ بشروط)
Flat rate quoted without APR; APR > 2x central-bank policy rate [design choice]; fees > 3% upfront [U];
early-repayment penalty or prohibition; acceleration after 1 missed payment; variable rate; salary
assignment; mandatory insurance bundled; auto-renewal with notice > 30 days; unlimited liability; foreign
jurisdiction/arbitration; personal guarantee in a company contract; joint-and-several guarantee (even if
capped); borrower with unknown track record; deadline pressure / < 3 days considering; payment 15-30% of
income; runway 1-3 months; family loan without written terms; instrument not to be returned in writing;
BNPL plans ≥ 2 active; purpose = consumption.
Financial category = DTI, runway, payment share, spiral-near, guarantor exposure > savings.

---

## 5. Country specifics

### EG — Egypt
- **Consumer DTI**: 50% consumer, 40% housing (CBE Dec 2019) [V secondary] https://www.dailynewsegypt.com/?p=717153 ; earlier 35% (2016) https://english.ahram.org.eg/News/180806.aspx
- **Interest cap**: Civil Code Art. 227 caps contractual interest at 7% for civil (non-bank) loans; banks exempt under banking law [U] https://manshurat.org/node/14674 . Practical: a family loan with "interest" above 7% may be unenforceable in that part.
- **Licensing**: banks → CBE list https://www.cbe.org.eg/en/banking-supervision/registered-banks [U URL]; consumer finance companies, microfinance, BNPL → FRA (Law 18 of 2020 Consumer Finance) [V law exists] https://eg.andersen.com/wp-content/uploads/2026/04/Law-No.-18-of-2020.pdf ; FRA raised consumer pre-financing limit to EGP 50,000 per client (June 2025) [V] https://fra.gov.eg/en/?p=16517249
- **Trust receipt (إيصال أمانة)**: Penal Code Art. 341 breach of trust, imprisonment; courts treat a signed receipt as evidence of entrustment even when it secured a debt [U]. Widely used by shops/installment sellers and family lenders.
- **Cheques**: Trade Law 17/1999 Arts. 534-535: issuing a cheque without sufficient funds is a crime (fine and/or imprisonment); reconciliation ends the case [U current penalties; 2023 amendment proposals reported] https://akhbarelyom.com/news/newdetails/4028521/1 ; court practice on underlying obligation https://www.mondaq.com/trials-appeals-compensation/1233932/
- **Guarantor**: Civil Code Arts. 772-801 (كفالة); simple guarantor can require the creditor to pursue the debtor first (تجريد), joint-and-several (كفيل متضامن) cannot [U] https://manshurat.org/node/14674
- **Cooling-off**: Consumer Protection Law 181/2018 gives 14-day return for goods; no general credit withdrawal right [U] https://eg.andersen.com/wp-content/uploads/2026/04/Law-No.11-of-2018.pdf (verify correct law number)
- **Collection**: I-Score credit bureau records defaults [U] https://www.i-score.com.eg

### SA — Saudi Arabia
- **DTI**: 45% non-housing (SAMA Responsible Lending) [V] https://rulebook.sama.gov.sa/en/node/1971
- **Interest/APR**: SAMA requires APR disclosure and caps early-settlement cost at ≤3 months' profit for consumer finance [U] https://www.sama.gov.sa/en-US/Laws/ConsumerProtectionRules/Finance_Companies_Consumer_Protection_Principles.pdf ; no usury cap (Islamic finance pricing).
- **Licensing**: SAMA licensed banks and finance companies list, BNPL licensed by SAMA [U] https://www.sama.gov.sa/en-US/LicenseEntities/Pages/default.aspx
- **Cheques**: Negotiable Instruments (Commercial Papers) Law Art. 118: issuing a cheque without funds is a crime, imprisonment up to 3 years and/or fine up to SAR 50,000 [U] https://laws.boe.gov.sa
- **Enforcement**: cheques and promissory notes are directly enforceable via Najiz enforcement courts (سند تنفيذي), leading to travel bans and service suspension (إيقاف خدمات) [U] https://najiz.sa
- **Guarantor**: SIMAH records guarantor obligations [U] https://www.simah.com
- **Cooling-off**: consumer finance contracts: 10-day withdrawal (finance companies principles) [U] same SAMA PDF.

### AE — UAE
- **DTI**: 50% of salary, personal loan ≤ 20x salary, ≤ 48 months (CBUAE) [U] https://rulebook.centralbank.ae/en/rulebook/regulations-re-bank-loans-and-other-services-offered-individuals
- **Bounced cheques**: from 2 Jan 2022, cheques bouncing for insufficient funds are decriminalised; crime only for listed bad-faith acts (closing account, stop-payment without legal reason, forgery, etc.), 6 months-2 years [V] https://www.centralbank.ae/media/nknfbci1/cheques-faq-commercial-transaction-law-en.pdf ; https://www.wam.ae/en/article/hszrdua7-new-amendments-cheque-provisions-take-effect-from . Bounced cheque is a direct executive instrument (civil execution, travel ban possible) [V]. Law now consolidated in Federal Decree-Law 50/2022 (Commercial Transactions), article renumbering [U] https://www.mondaq.com/financial-services/1843558/bounced-cheque-law-in-the-uae
- **Licensing**: CBUAE register of licensed financial institutions [U] https://www.centralbank.ae/en/licensed-financial-institutions
- **Fees**: CBUAE caps early settlement fee at 1% of outstanding (max AED 10,000) [U] same rulebook URL.
- **Collection**: AECB credit bureau; CBUAE Consumer Protection Standards restrict harassment [U] https://rulebook.centralbank.ae/en/rulebook/consumer-protection-standards

### US
- **Disclosure**: TILA/Reg Z APR and finance charge [U] https://www.consumerfinance.gov/rules-policy/regulations/1026/
- **Cooling-off**: no general right on consumer loans; 3-day rescission only for certain home-secured loans; FTC 3-day rule for door-to-door sales [U] https://www.consumer.ftc.gov/articles/buyers-remorse-ftcs-cooling-rule-may-help
- **Co-signer**: FTC Credit Practices Rule requires a "Notice to Cosigner" warning that you may have to pay the full amount plus late fees/collection costs [U] https://www.consumer.ftc.gov/articles/cosigning-loan-faqs
- **Usury**: state-level caps; Military Lending Act 36% MAPR for service members [U] https://www.consumerfinance.gov/consumer-tools/military-financial-lifecycle/
- **Licensing**: NMLS Consumer Access (state lenders) [U] https://www.nmlsconsumeraccess.org
- **Collection**: FDCPA / Reg F (e.g. 7 calls in 7 days presumption) [U] https://www.consumerfinance.gov/rules-policy/regulations/1006/

### UK
- **Withdrawal**: 14 days from agreement for regulated credit (CCA 1974 s.66A) [U] https://www.legislation.gov.uk/ukpga/1974/39/section/66A
- **Affordability**: FCA CONC 5.2A [U] https://www.handbook.fca.org.uk/handbook/CONC/5/2A.html
- **HCSTC cap**: 0.8%/day, £15 default, 100% total-cost cap [U] https://www.fca.org.uk/firms/high-cost-short-term-credit-price-cap
- **Register**: FCA Financial Services Register [U] https://register.fca.org.uk
- **BNPL**: deferred-payment credit regulation commencing 15 July 2026 [U] https://www.gov.uk/government/consultations/regulation-of-buy-now-pay-later-consultation-on-draft-legislation
- **Guarantor**: guarantees under regulated agreements must be in writing; s.75 joint liability for card purchases £100-£30,000 [U] https://www.legislation.gov.uk/ukpga/1974/39/section/75
- **Collection**: CONC 7 (forbearance, no harassment) [U].

### EU (and DE, FR, ES, IT, NL)
- **CCD2 (Directive 2023/2225)**: national measures apply from 20 Nov 2026; repeals 2008/48; 14-day withdrawal without reason; scope extended below €200 and includes many BNPL/interest-free deals; withdrawal right lapses 12 months + 14 days if information missing [V] https://eur-lex.europa.eu/eli/dir/2023/2225/oj ; https://cms.law/en/lux/legal-updates/adoption-of-a-new-directive-modernising-credit-for-consumers
- **Caps on cost**: CCD2 requires Member States to have measures against excessive rates (rate/APR/TCC caps) [U article]. National: FR taux d'usure (Banque de France, quarterly) [U] https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure ; IT tasso soglia (Bank of Italy, quarterly) [U]; DE §138 BGB "sittenwidrig" ~2x market rate (case law) [U]; NL max credit cost 14% (Besluit kredietvergoeding) [U]; ES no general cap, courts apply Usury Law 1908 [U].
- **Registers**: national competent authority (BaFin, ACPR/REGAFI, Banco de España, Banca d'Italia, AFM/DNB) [U].
- **Guarantor**: FR requires handwritten-equivalent mention and proportionality of personal guarantee (Code civil 2297-2300 after 2021 reform) [U].

### GENERAL
Show heuristics only, all [U]; push user to the national regulator.

---

## 6. Scams, traps and biases

| Trap | Detection question |
|---|---|
| Advance-fee loan scam ("pay insurance/processing first") | "Did anyone ask you to pay before receiving the loan?" (→ R3) |
| Fake lending app / social-media lender | "Is the lender on the official register, and did you reach it via its official site/branch?" |
| Loan-app data harvesting and harassment | "Does the app request contacts/photos access?" |
| Flat rate presented as "interest" | Run §3.1; "Is the rate on the full original amount for all years?" |
| "0% interest" installments | "What is the cash price today?" → §3.2 |
| Blank instruments "just a formality" | "Are amount, date and beneficiary written now?" (→ R1) |
| Trust receipt instead of contract (EG) | "Is the paper titled إيصال أمانة?" (→ R2) |
| Guarantee "only a signature, nothing will happen" | "Could you pay the full amount + 12 months interest tomorrow?" (→ R4) |
| Unlimited / all-debts guarantee | "Does the text say a fixed amount and end date?" |
| Security cheque never returned after payoff | "Is return of all cheques/receipts written in the contract?" |
| Debt consolidation that costs more | Compare APRs; spiral check §3.9 |
| Debt-relief / "clean your credit record" fees | "Is this a licensed entity, and what fee before results?" |
| Fake debt collector | "Has the original lender confirmed this debt in writing?" |

Biases:
- **Social obligation / reciprocity** (family guarantee, can't refuse a brother): ask "If he could not pay, would you pay without resentment?" Suggest a capped gift instead.
- **Urgency/pressure**: "offer ends today" → a real lender's offer survives 72 hours.
- **Present bias / payment-size framing**: show total cost and months of salary, not just instalment.
- **Anchoring on 0% or low flat rate**: always display APR beside it.
- **Optimism** about future income/bonus: stress test income −20% and +1 missed salary.
- **Mental accounting** with BNPL ("it's only 4 small payments"): sum all active plans.
- **Sunk cost / shame** in hiding existing debt: ask privately, no judgement wording.

---

## 7. Verdict model (consistent with real estate `verdict.js`)

1. **Completeness gate → CANNOT JUDGE YET (لا يمكن الحكم بعد)**. Blocking inputs:
   - credit (loan/BNPL/car/card): `amount`, `net_income_monthly`, `existing_debt_monthly`, `new_payment_monthly`, `term_months`, `rate_type` (unknown = missing), `lender_licensed`.
   - guarantor: `guarantee_amount`/limited, `guarantee_type`, `net_income_monthly`, `liquid_savings`, `borrower_track_record`.
   - instruments: `instrument_details` all fields.
   - family lending: `amount`, `liquid_savings`, `can_afford_to_lose`.
   - service/business: `contract_seen_in_full`, `blank_fields`, `termination_penalty`, `personal_guarantee_inside`.
2. **Red lines R1-R10 → STOP (توقف)** regardless of score; show unlock steps.
3. **Score + flags** (weights: financial 40%, legal/terms 35%, counterparty 15%, behaviour 10% [design choice]):
   - no flags → **GO (امضِ)**;
   - ≥1 yellow → **GO WITH CONDITIONS (امضِ بشروط)** with checklist;
   - ≥4 yellow or ≥2 financial flags → **STOP FOR NOW (توقف مؤقتاً)**.
   Risk score mapping identical to real estate (`STOP` 85+3/redline cap 98; STOP_FOR_NOW floor 72).
External AI is advisory; it can never upgrade a STOP.

---

## 8. External AI prompt: what to ask

Send sub-type, role, country, all inputs, calculator outputs (APR, TCC, DTI, exposure, runway) with formulas,
triggered rules and the in-app verdict. Ask it to:
1. **Review pasted clauses**: identify acceleration, cross-default, unilateral rate/fee change, early-repayment penalty, unlimited guarantee, joint-and-several wording, waiver of تجريد, blank fields, auto-renewal, arbitration seat, governing law, confession-of-debt or trust-receipt wording; quote the risky phrase and give a safer rewording.
2. **Recompute APR** from what the user pasted and say whether disclosed APR matches.
3. **Check the lender**: tell the user exactly which official register to search and what to look for (it must not claim to have checked).
4. **Current rules**: flag any cap or law in our data it believes changed (hint to re-verify).
5. **Plain-language consequence story**: "if you miss 3 payments, this happens", including criminal vs civil exposure in the country.
6. **Negotiation and question list** (10 items) for the lender/creditor/relative.
7. **Alternatives**: cheaper credit, savings plan, smaller amount, capped guarantee, gift instead of loan, written family loan template.
8. **Challenge our verdict** and point out inputs that look inconsistent.
Constraints: not legal/financial advice; do not invent article numbers or rates ("verify" instead); answer in the user's language; never tell the user to sign blank instruments; name official bodies (CBE, FRA, SAMA, CBUAE, CFPB, FCA, national EU regulators).

---

## Unverified / to re-check before shipping
- Egypt Penal Code Art. 341 wording/penalty; Trade Law 534 current penalties and whether 2023-24 amendments passed; Civil Code 227 (7%) and 772+ guarantor articles; correct consumer protection law number (181/2018).
- Saudi Commercial Papers Law Art. 118 penalty amounts; SAMA 10-day withdrawal and early-settlement cap; scope of the 55% amendment.
- UAE: CBUAE 50% DBR / 20x salary / 48 months, 1% early-settlement cap; new article numbers under Decree-Law 50/2022.
- US: FTC cosigner notice, MLA 36%, Reg F call limits, cooling-off scope.
- UK: CCA s.66A/s.75, HCSTC cap figures, BNPL regulation start date (15 July 2026).
- EU: CCD2 article numbers (creditworthiness, cost caps); national usury caps for DE/FR/ES/IT/NL.
- All heuristic bands (30/40% DTI fallback, 15% payment share, legal cost 5-10%, runway 1/3 months, fee 3%).
