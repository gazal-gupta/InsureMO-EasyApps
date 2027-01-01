# Portal to Easy PA: screens and business rules

This document links each step of the two partner pages to:
- the **Easy PA screen and section** it creates or updates, and
- the **business rules** applied at that step, with the rule's source.

It covers `motor-new-business.html` (Case 4: conflicting vehicle information) and `motor-endorsement.html` (mid-term change with an open claim). Field-by-field detail for new business is in `FIELD-MAPPING.md`.

The underwriter works in the real Easy PA application. The pages will call the Easy Apps APIs. Until that link is live, underwriter outcomes are recorded from Presenter notes (mock mode).

**Rule source key**
- **PM-Rules:** Product Memo V1.5, Rules sheet (new business)
- **PM-Endo:** Product Memo V1.5, Endo Rules, Endo Type and Endo Calculation Step sheets
- **BSD:** Motor Private Car BSD V0.1, section 2.7
- **UW-CR:** Motor Underwriting change request (portal screens)
- **Law:** Insurance Act 1938, Motor Vehicles Act 1988, IRDAI motor tariff (IMT)
- **Proposed:** a new rule this demo recommends. It is not in the signed-off documents and needs NxSure's approval

**Rule type key:** Validation = must pass to continue · Referral = goes to an underwriter · Knockout = hard stop · Note = information shown, no block

---

## Part A. Motor new business (`motor-new-business.html`)

Product 1005, Motor Private Car, liability (TP) only, 1 year.

### A1. Step to Easy PA screen

| Portal step | What the partner does | Easy PA screen › section updated | Easy PA action (API to wire) |
|---|---|---|---|
| 1. Vehicle search | Enters the registration number (4 boxes, BH series) | None yet. External lookups only | VAHAN vehicle record; IIB claim and total-loss history |
| 2. Vehicle details | Confirms or changes the vehicle, owner, address, finance and previous policy details | Vehicle Details; Customer Information; Address Information; Finance Information; previous policy (screen not shared) | None until the proposal is created (data held in the portal) |
| 3. Compare vehicle details | Keeps or reverts each value that differs from VAHAN; reason, proof, declaration | Documents › RC Copy Upload (proof); referral remarks (gap, see A4) | Upload documents to the proposal |
| 4. Coverage & premium | Chooses TPPD limit and optional PA covers; enters the CPA nominee | Motor Details; Coverage Details; Nominee Details; Premium summary | Quote / calculate premium |
| 5. Quotation details | Chooses Quote A (VAHAN values) or Quote B (partner values); uploads documents; customer OTP consent | Policy Information › Proposal No, Proposal Status = Quotation; Documents (Previous Policy Copy, Pre-inspection Photos, Proposal Form Signed Copy) | Create proposal; returns the proposal number shown in the page title |
| 6. Underwriting approval | Sends to the underwriter, or withdraws and issues on VAHAN values | Policy Information › Proposal Status = UnderWriting; underwriting task (worklist) | Send to underwriting; read status and decision (Approve, Counter-offer, More information, Decline) |
| 7. Payment & issuance | Collects premium by Cash, Cheque, Credit Card link or Float | Payment Information; Policy Information › Policy No, Policy Status = Effective | Easy PA prepayment (`easypa_sendPrepayment`), BCP receipt (`easybcp_prepaid`), issue policy |

### A2. How a VAHAN mismatch is graded

| Tier | Fields | Outcome |
|---|---|---|
| 1. Cosmetic | Vehicle colour, purchase date, manufacture year, communication address | Partner confirms against the RC. No referral |
| 2. Affects premium or risk | Make, model, variant, fuel, cubic capacity, seating, first registration date, RTO, RTO zone, owner name, claim history (IIB) | Reason, proof and declaration needed. Referred to an underwriter (BR-MTR-029). Quote A on VAHAN values is always offered |
| 3. Identity | Vehicle class, chassis number, engine number | Locked in the portal. BR-MTR-001 stays a hard stop |

### A3. Business rules applied in new business

| Rule | Type | Step | Trigger | Outcome in the portal | Source |
|---|---|---|---|---|---|
| Registration number format (4 boxes) | Validation | 1 | Non-BH: 2 letters, 2 digits, up to 3 characters, 4 digits. BH: 2-digit year, BH, 4 digits, 1–2 characters. "NEW" in box 1 means a new car | Error under the boxes; search blocked | UW-CR |
| BR-MTR-001 VehicleClassVAHANMatch | Knockout | 2 | Vehicle class differs from VAHAN | Field is locked, so it cannot differ; shown as "Passed" on the referral | PM-Rules, BSD |
| TotalLossFlagValidation | Knockout | 1 | IIB shows the vehicle as a total loss | Shown in the IIB check (specimen vehicles are clear) | BSD |
| BR-MTR-029 VehicleDataMismatchReferral | Referral | 3, 6 | Any tier-2 value kept different from VAHAN | Referral; underwriter decides Approve, Counter-offer, More information or Decline | Proposed |
| BR-MTR-022 MultipleClaimsLast5YearsReferral | Referral | 2, 6 | Claim history "2 or more claims" | Added to the referral | PM-Rules |
| Proof and declaration for kept rating values | Validation | 3 | Tier-2 value kept | Reason, at least one proof and the declaration are mandatory | Proposed (supports BR-MTR-029) |
| Cosmetic value confirmed against RC | Validation | 3 | Tier-1 value kept | "Checked against the RC" tick is mandatory | Proposed |
| Is PUC certificate valid | Validation | 2 | Not ticked | Cannot continue | Easy PA mandatory field |
| Manufacture year not after first registration | Validation | 2 | Year later than first registration | Cannot continue | Easy PA mandatory field |
| Finance details when financed | Validation | 2 | Is financed = Yes | Financier name, agreement type and branch are mandatory | Easy PA mandatory fields |
| Proposer is the registered owner | Note | 2 | Answer "No" | Warning: policy must be in the registered owner's name; proposer captured | Law (MV Act) |
| TP premium slab by cubic capacity | Rating | 4 | Up to 1000 cc ₹2,094; 1000–1500 cc ₹3,416; above 1500 cc ₹7,897 | Basic TP premium | Law (IRDAI TP tariff) |
| IMT.25 CNG/LPG kit | Rating | 4 | Fuel CNG or kit applicable = Yes | ₹60 TP added | PM-Rules, Law (IMT) |
| TPPD restricted to ₹6,000 | Rating | 4 | TPPD limit ₹6,000 | ₹100 discount (illustrative) | Law (IMT) |
| PAUnnamedPsgrSI100KPvtCar | Validation | 4 | PA for occupants sum insured above ₹1,00,000 | Not offered in the list | PM-Rules, BSD |
| PA headcount within seating | Validation | 4 | Persons above seating (occupants) or seating − 1 (named) | Cannot continue | PM-Rules, BSD |
| CPA nominee and appointee | Validation | 4 | Nominee missing; nominee under 18 without appointee | Cannot continue | PM-Endo BR-MTR-Endt-023 (same principle) |
| GST place of supply | Rating | 4 | Customer state = Maharashtra (issuing office) | CGST 9% + SGST 9%, otherwise IGST 18% | Law (GST) |
| Customer consent before proposal | Validation | 5 | No OTP consent for the selected quote amount | Proposal cannot be created; re-consent when the amount changes | Proposed |
| Quote hold | Note | 5, 6 | Proposal created | Held 72 hours | UW-CR (existing portal) |
| Underwriter assignment | Note | 6 | Referral created | Assigned to the branch underwriter (Level 1); escalation to zonal or central happens in Easy PA | BSD (3-level UW hierarchy: Branch, Zonal, Central) |
| Premium before risk | Validation | 7 | Payment not recorded | Policy is not issued | Law (Section 64VB) |
| Cheque realisation | Note | 7 | Pay mode Cheque | Issued subject to realisation | Law |

### A4. New business gaps (no Easy PA field on the shared screens)
- Mismatch reason, remarks and partner declaration.
- Customer OTP consent (amount and time).
- Proof types other than the RC (RTO letter, invoice, plate photos): propose a "Proof for changed values" document type.
- Previous policy and claims screen, customer detail screen and the underwriting task screen were not shared. Confirm their field names.

---

## Part B. Motor endorsement (`motor-endorsement.html`)

Endorsement on an issued product 1005 policy. Endorsement number = policy number + `-001`.

### B1. Step to Easy PA screen

| Portal step | What the partner does | Easy PA screen › section / tab | Easy PA action (API to wire) |
|---|---|---|---|
| 1. Policy and open claim | Searches by policy or registration number | Policy Information (read); Easy Claim claim record (read) | Read issued policy; read open claims for the policy |
| 2. Request a change | Chooses Endorsement Type, Endorsement Sub Type and effective date; enters new values; uploads proof | New Endorsement tab › Endorsement Information (Endorsement Number, Endorsement Type, Endorsement Sub Type, Endo Status = Quote, Endo Proposal Date, Endorsement Effective Date); the changed section (Customer, Address, Vehicle, Finance, Coverage, Nominee) | Create endorsement |
| 3. Premium and referral | Reviews the premium calculation, open-claim impact and rules; selects the reason category | Endorsement Content › Auto Content ("field: from X to Y"); Premium Adjustment tab (Before Vat Premium Delta, IGST/CGST/SGST Delta, Due Premium Delta, Transfer Fee and its GST, Endo Total Premium) | Calculate endorsement |
| 4. Customer consent | Customer accepts the change by OTP | Notes (proposed place for consent) | None (portal record) |
| 5. Underwriting decision | Sends to underwriting, waits, resubmits after a requote, or withdraws | Send to Underwriting (Reason Category: Customer Request, Doc Check, Other, Risk Review, Sum Insured); underwriter actions Approve, Requote, Escalate, Decline; Workflow History tab | Send to UW; read status and decision |
| 6. Endorsement outcome | Collects additional premium, or starts the refund; issues | Payment Information (Billing Type, Pay Mode, Installment Frequency); Endo Status = Issued; Historical Edition tab (new version) | Submit / issue endorsement; BCP receipt or refund |
| 7. Undo or reinstate (optional) | Reverses an endorsement issued in error | New endorsement `-002`; Historical Edition | Create and issue reversal endorsement |

### B2. Endorsement sub types: what they change and how they are handled

Effective date: **From chosen date** = not earlier than today, not after policy end. **From policy start** = correction of a recording error.

| Endorsement Type › Sub Type | Easy PA section changed | Proof | Effective date | Referred when a claim is open | Default reason category | Product Memo endorsement |
|---|---|---|---|---|---|---|
| Basic › Contact details update (mobile / email) | Customer Information | None | Chosen date | No | Customer Request | Non-financial |
| Basic › Address correction | Address Information | Optional | Chosen date | No (but see BR-MTR-Endt-051) | Customer Request | FR-ENDT-002 |
| Basic › Insured name correction | Customer Information | PAN or Aadhaar | Policy start | Yes | Doc Check | FR-ENDT-001 |
| Basic › Registration number update | Vehicle Details | RC | Policy start | Yes | Doc Check | FR-ENDT-005 |
| Basic › Engine number correction | Vehicle Details | RC and engine photo | Policy start | Yes | Doc Check | FR-ENDT-003 |
| Basic › Chassis number correction | Vehicle Details | RC and chassis photo | Policy start | Yes | Doc Check | FR-ENDT-004 |
| Basic › RTO / registration location correction | Vehicle Details | RC | Policy start | Yes | Doc Check | FR-ENDT-005 |
| Basic › GSTIN / PAN update | Customer Information | PAN card | Chosen date | No | Customer Request | Non-financial |
| Basic › Owner-driver DOB / gender correction | Customer Information | Driving licence | Policy start | Yes | Doc Check | Non-financial |
| Basic › Nominee details change (CPA) | Nominee Details | None | Chosen date | No | Customer Request | FR-ENDT-010 |
| Basic › Hypothecation addition | Finance Information | Loan agreement or RC | Chosen date | No | Doc Check | FR-ENDT-007 |
| Basic › Hypothecation deletion | Finance Information | Financier NOC and Form 35 | Chosen date | Yes | Doc Check | FR-ENDT-007 |
| Basic › Change of financier | Finance Information | New agreement and old NOC | Chosen date | Yes | Doc Check | FR-ENDT-007 |
| Basic › Transfer of ownership (vehicle sold) | Customer Information | RC in buyer's name, Form 29/30, sale letter | Chosen date | Yes | Doc Check | FR-ENDT-008 |
| Vehicle and Cover › Make / model / variant change | Vehicle Details | RC | Chosen date | Yes | Risk Review | FR-ENDT-006 / 013 |
| Vehicle and Cover › Fuel type change | Vehicle Details | RTO-endorsed RC | Chosen date | Yes | Risk Review | FR-ENDT-013 |
| Vehicle and Cover › CNG / LPG kit addition | Vehicle Details › CNG/LPG Kit Applicable; Coverage › IMT.25 | RTO-endorsed RC and kit invoice | Chosen date | Yes | Risk Review | FR-ENDT-018 |
| Vehicle and Cover › CNG / LPG kit removal | Vehicle Details; Coverage | RTO-endorsed RC | Chosen date | Yes | Risk Review | FR-ENDT-018 |
| Vehicle and Cover › PA cover change | Coverage Details (PA covers) | None | Chosen date | Yes | Sum Insured | FR-ENDT-014 |
| Vehicle and Cover › IDV increase / IDV decrease / Accessory addition | Not applicable on product 1005 | — | — | — | — | FR-ENDT-024 / 022 (OD only) |

### B3. Business rules applied in the endorsement

| Rule | Type | Sub type | Trigger | Outcome in the portal | Source |
|---|---|---|---|---|---|
| No backdating | Validation | All except corrections | Effective date before today or after policy end | Date picker blocks it | Law (Section 64VB) |
| Correction from policy start | Note | Name, registration, engine, chassis, RTO, DOB | Correction of a recording error | Effective date locked to policy start; claims team notified if a claim is open | PM-Endo (FR-ENDT-001 to 005) |
| Open claim settled on the version at date of loss | Note | All | Open claim | Claim stays on version 00; claim-impact card shown | Proposed (Indian market practice) |
| BR-MTR-Endt-064 OpenClaimEndorsementReferral | Referral | Sub types marked "Referred when a claim is open" in B2 | Open claim on the policy | Referral; other sub types pass | Proposed |
| BR-MTR-Endt-004 NameCorrectionMustDiffer | Validation | Name correction | Complete name change | Blocked; use Transfer of ownership | PM-Endo |
| BR-MTR-Endt-005 NameCorrectionAlphabeticOnly | Validation | Name correction | Non-alphabetic characters | Blocked | PM-Endo |
| BR-MTR-Endt-014 RegNoRTOUnchanged | Validation | Registration number update | State or RTO part changed | Blocked | PM-Endo |
| BR-MTR-Endt-062 RegNoUpdateUWReferral | Referral | Registration number update | Always | Referral | PM-Endo |
| BR-MTR-Endt-009 EngineNumberInstantUpdate | Validation | Engine number correction | Always | Passed; policy copy updated on issue | PM-Endo |
| BR-MTR-Endt-010 EngineNumberNoDuplicate | Validation | Engine number correction | Engine number on another active policy | Blocked (specimen passes) | PM-Endo |
| BR-MTR-Endt-012 ChassisNumberOEMLength | Validation | Chassis number correction | VIN not 17 characters | Blocked | PM-Endo |
| BR-MTR-Endt-013 ChassisNumberNoDuplicate | Validation | Chassis number correction | VIN on another active policy | Blocked (specimen passes) | PM-Endo |
| BR-MTR-Endt-017 MakeModelCCChangeReroute | Note | Make / model / variant | Cubic capacity moves to another TP slab | Treated as a premium-bearing endorsement | PM-Endo |
| BR-MTR-Endt-018 MakeModelMasterExists | Validation | Make / model / variant | Model not in master | Blocked (list only offers master values) | PM-Endo |
| BR-MTR-Endt-053 FuelTypeEVConversionUW | Referral | Fuel type change | New fuel Electric | Referral | PM-Endo |
| CNGKitMinSIValidation | Validation | CNG / LPG kit addition | Kit value below ₹1,000 | Blocked | BSD |
| BR-MTR-Endt-055 CNGLPGKitTPRetentionUW | Referral | CNG / LPG kit addition | Always | Referral | PM-Endo |
| KitRecordedOnPolicy | Validation | CNG / LPG kit removal | No kit on the policy | Blocked | Proposed (portal check) |
| BR-MTR-Endt-023 NomineeMinorAppointee | Validation | Nominee change | Nominee under 18 without appointee | Blocked | PM-Endo |
| BR-MTR-Endt-030 CPAOwnerDriverNomineeTotal100 | Validation | Nominee change | Share not 100% | Blocked (single nominee at 100%) | PM-Endo |
| BR-MTR-Endt-019 HypothecationRemovalLoanClosure | Referral | Hypothecation deletion | Always | Referral for loan-closure check | PM-Endo |
| BR-MTR-Endt-020 OwnershipTransferNoRatingChange | Validation | Transfer of ownership | Always | Passed; no rating change | PM-Endo |
| BR-MTR-Endt-052 OwnershipTransferFeeUW | Referral | Transfer of ownership | Always | Referral; ₹50 transfer fee + GST (illustrative) | PM-Endo |
| TP transfers with the vehicle; CPA does not | Note | Transfer of ownership | Always | Shown to the partner; open claim stays with the seller | Law (MV Act section 157) |
| BR-MTR-Endt-008 AddressUpdateMandatoryFields | Validation | Address correction | Address line, pincode or state blank | Blocked | PM-Endo |
| BR-MTR-Endt-051 AddressUpdatePincodeReferral | Referral | Address correction | New state outside the preferred list (Maharashtra in the demo) | Referral | PM-Endo |
| BR-MTR-Endt-007 AddressUpdateReprintDocs | Validation | Address correction | Always | Schedule and certificate reprinted | PM-Endo |
| BR-MTR-Endt-032 PACoverHeadcountLimit | Validation | PA cover change | Persons above seating limit | Blocked | PM-Endo |
| PAUnnamedPsgrSI100KPvtCar | Validation | PA cover change | Occupant sum insured above ₹1,00,000 | Blocked | PM-Rules, BSD |
| IDV / accessory not applicable on 1005 | Knockout | IDV increase, IDV decrease, accessory addition | Product has no own-damage cover | Explained; routed to a standalone OD policy (product 1004) | PM-Endo (FR-ENDT-022, 024 are OD endorsements) |
| BR-MTR-Endt-039 IDVRevisionDecreaseBeforeClaim | Note | IDV decrease | Comprehensive policy with an open claim | Shown as information only on 1005 | PM-Endo |
| Customer consent | Validation | All | No OTP consent for the current amount and effective date | Cannot send to underwriter or issue; re-consent after a requote | Proposed |
| Premium before endorsed risk | Validation | Premium-bearing changes | Additional premium not collected | Endorsement not issued | Law (Section 64VB) |

### B4. Endorsement premium calculation (Product Memo, Endo Calculation Step)

| Line | Calculation |
|---|---|
| 1–2 | Identify the change and its effective date |
| 3 | Remaining days = policy end date − effective date + 1 |
| 4–5 | Annual premium before tax, current and after the change (basic TP + IMT.25 + CPA + PA covers) |
| 6 | Full-term difference = line 5 − line 4 |
| 7 | Pro rata = full-term difference × remaining days ÷ 365 |
| 8 | GST 18% on line 7 (and on any transfer fee): CGST + SGST in Maharashtra, otherwise IGST |
| 9 | Positive: additional premium to collect. Negative: refund to the original payment source. Zero: issue without payment |

### B5. Endorsement gaps
- Customer OTP consent and partner remarks have no Easy PA field. Propose Notes or a document.
- Proof document types per sub type need matching Easy PA document folders.
- The preferred pincode list (BR-MTR-Endt-051), the transfer fee (BR-MTR-Endt-052) and the refund SLA are not defined in the source documents.
- BR-MTR-Endt-064 (open-claim referral) needs NxSure approval. Today's portal refers every change on a policy with a claim.

---

## Part C. Proposed rules needing NxSure approval

| Rule | Page | What it does | Why |
|---|---|---|---|
| BR-MTR-029 VehicleDataMismatchReferral | New business | Refers tier-2 mismatches with VAHAN instead of stopping the sale | BR-MTR-001 alone forces a hard stop; VAHAN records can lag the RC |
| BR-MTR-Endt-064 OpenClaimEndorsementReferral | Endorsement | Refers only changes that touch risk, identity or the claim payee when a claim is open | Avoids sending contact or nominee updates to underwriters |
| Customer OTP consent before proposal or endorsement | Both | Records the customer's acceptance of the amount | Audit evidence for disputes and IRDAI inspection |
| Open claim settled on the version at date of loss | Endorsement | Prevents a later change from altering an open claim | Protects against raising cover after a loss |
