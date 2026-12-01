# NxSure Partner Portal (demo prototype)

A clickable progressive web app (PWA) for the NxSure demo. It shows a partner (agent) quoting and issuing a **private car liability-only policy (product 1005)**, to be linked to the real **InsureMO Easy Apps** application through its APIs. The underwriter works in the real Easy PA, shown in a separate browser; this prototype has no back office screens. It answers NxSure's **Case 4: conflicting information during a motor policy purchase**.

Everything external is simulated in the browser: VAHAN, IIB, CKYC, Easy PA, BCP, SMS and the payment gateway. Amounts are illustrative. The basic third-party premium follows the IRDAI 1-year private car slabs.

## Run it

The PWA features (install, offline) need the files served over HTTP or HTTPS.

```bash
cd nxsure-agent-portal
```

```bash
python3 -m http.server 8080
```

Open http://localhost:8080/motor-new-business.html (new business) or http://localhost:8080/motor-endorsement.html (endorsement). To install it on a phone or tablet, host the folder on any HTTPS static host (for example GitHub Pages) and use **Install app** in the header.

Opening `motor-new-business.html` directly from disk also works, without install or offline support.

## Demo controls (dark bar at the top)

| Control | What it does |
|---|---|
| Desktop / Tablet / Phone | Shows the PWA in a device frame. The layout reflows like it would on the device |
| Simulate offline | Shows how the PWA keeps the quote on the device and pauses Easy PA actions |
| Record underwriter decision (in Presenter notes) | Mock mode only, until the Easy PA API link is live: records the outcome the underwriter gave in the real Easy PA (Approve, Counter-offer, More information, Decline) |
| Jump to Case 4 referral | Loads the Case 4 proposal already referred to the underwriter. Use this when time is short |
| Presenter notes | The click-by-click script, the specimen numbers and the assumptions to state |
| Reset demo | Clears the saved state |

Specimen registration numbers: **MH 12 RK 4521** (Hyundai Creta, the conflict story) and **MH 14 LM 9421** (Maruti Swift, clean path). Customer OTP: **4821**.

## How Case 4 is handled

Each difference from VAHAN is graded by field, so the response matches the risk:

| Tier | Fields | Outcome |
|---|---|---|
| 1 · Cosmetic | Colour, purchase date, address | Partner confirms against the RC. No referral |
| 2 · Affects premium or risk | Cubic capacity, fuel, variant, make, model, seating, RTO, zone, first registration date, owner name, claim history (IIB) | Partner keeps the value with a reason, proof and a declaration. The case is referred to an Easy PA underwriter |
| 3 · Identity | Vehicle class, chassis number, engine number | Locked. Hard stop, as in signed-off rule BR-MTR-001 |

The customer is never stuck. Quotation details shows two quotes: **Quote B** on the partner's values (needs underwriter approval) and **Quote A** on VAHAN values (can be issued now).

Underwriter outcomes in Easy PA, all four working end to end:

1. **Approve on partner values**: the policy is issued at the partner's premium, with an underwriting remark on the policy.
2. **Approve on VAHAN values (counter-offer)**: the premium changes and the customer accepts the new amount by OTP before payment.
3. **Request more information**: the partner uploads the requested document and the case returns to the underwriter.
4. **Decline**: the partner offers the VAHAN-value quote or closes the proposal.

Payment happens only after the underwriter's decision and the customer's consent. No risk is assumed before the premium is received (Section 64VB, Insurance Act 1938). Payment modes are Cash, Cheque, Credit Card (payment link; card numbers are never typed in the portal) and Float.

## Decisions and assumptions to confirm with NxSure

- **BR-MTR-029 VehicleDataMismatchReferral is a proposed new rule.** The signed-off Product Memo V1.5 and BSD only have BR-MTR-001, which is a hard stop on a vehicle class mismatch. Tier 2 needs this rule added to the rule engine and the Rule Guideline Table.
- **Underwriter authority and target time** (Branch Level 1, up to ₹25,000 premium; 4 working hours) are examples.
- **Rates other than basic TP** (CPA ₹443, PA at ₹0.50 per ₹1,000, TPPD restriction discount ₹100, stamp duty ₹0.50) are illustrative.
- **Easy PA referral and decision APIs** are not specified in the BSD (gap EASYPA067 covers VAHAN only). A live build needs the Easy PA underwriting task API, the decision callback to the portal, and the VAHAN, IIB and CKYC specifications.

## Source requirements

- Motor Underwriting change list: 4-box registration number with BH series rules, renamed buttons, owner details, previous policy and claims, comparison with proof upload, coverage and PA sections, premium breakup, extra document types, payment modes, proposal number shown in the title once Easy PA creates it.
- Motor Private Car BSD V0.1 and Product Memo V1.5: product 1005, field list, validation and referral rules, VAHAN and IIB integrations.

## Easy PA field mapping

`FIELD-MAPPING.md` maps every portal field to the shared Easy PA Motor screens: Policy Information, Sales Channel, Customer, Address Information, Finance Information, Motor Details, Vehicle Details, Coverage Details, Nominee Details, Premium and Documents. It also lists the gaps that need a decision.

## Second scenario: mid-term policy change (`motor-endorsement.html`)

A separate page for the scenario "a customer asks to change an active motor policy that has an open claim". It does not change the new business flow; it only links to it.

- **Policies:** `PP-1005-26-00000130-00` / `MH12KT3307` (Hyundai Creta, open claim: TP property + PA) and `PP-1005-26-00000135-00` / `MH14LM9421` (Maruti Swift, no claim). Customer OTP 4821.
- **Steps:** Policy and open claim → Request a change (Endorsement Type and Sub Type decide the fields; current and new values side by side) → Premium and referral → Customer consent → Underwriting decision → Endorsement outcome → Undo or reinstate (optional).
- **Effective date:** not before today (no backdating; Section 64VB) and not after policy end. Corrections of a recording error apply from policy start. The open claim is always settled on the policy as it stood on the date of loss (version 00).
- **Premium:** Product Memo endorsement steps: full-term difference × remaining days ÷ 365, plus 18% GST; collect or refund.
- **IDV:** product 1005 has no own-damage cover, so IDV and accessory requests show "not applicable" and route to a standalone OD policy (product 1004).
- **Underwriting:** done in the real Easy PA (Approve / Requote / Escalate / Decline). Until the API link is live, record the outcome from Presenter notes › Record underwriter decision (mock mode).
- **Assumptions:** BR-MTR-Endt-064 OpenClaimEndorsementReferral is a proposed rule (today the portal refers every change on a claimed policy). PA rates, the ₹50 transfer fee and the refund SLA are illustrative.

## Files

| File | Purpose |
|---|---|
| `motor-new-business.html` | Motor new business (Case 4): HTML, CSS and JavaScript, no build step |
| `FIELD-MAPPING.md` | Portal field to Easy PA screen mapping, with gaps |
| `EASYPA-SCREEN-AND-RULE-MAPPING.md` | Each portal step (new business and endorsement) linked to its Easy PA screen and the business rules applied, with rule sources and gaps |
| `motor-endorsement.html` | Mid-term policy change (endorsement) demo with open claim; separate from new business |
| `manifest.webmanifest` | PWA name, colours and icons |
| `sw.js` | Service worker: caches the app shell so it opens offline |
| `icons/` | App icons (192, 512 and maskable 512) |
