# Partner portal to Easy PA field mapping

This check confirms that every field the partner enters or confirms in the portal has a home on the Easy PA Motor screens. It uses the Easy PA screens shared in the Motor Underwriting document and the Address Information screen shared separately.

Values returned by regulatory and external sources (VAHAN, IIB, CKYC) are excluded as inputs. Where such a value is stored on an Easy PA field, the Source column says so.

**Source key:** Partner = typed or chosen by the partner · VAHAN / CKYC / IIB = prefilled from that record, which the partner confirms · Derived = calculated by the portal · Product = fixed by product 1005 · Channel = from the partner's sales channel setup.

**Status key:** Mapped = same field on a shared Easy PA screen · Label differs = same data, different label · Gap = no field on the shared Easy PA screens; needs a decision.

## 1. Portal fields to Easy PA

### Step 1 · Vehicle search, and Step 2 · Registration details
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| BH series | Vehicle Details › BH Series | Partner | Mapped |
| Registration number (4 boxes) | Vehicle Details › Registration Number (4 boxes) | Partner | Mapped |
| Vehicle purchase date | Vehicle Details › Vehicle Purchase Date | VAHAN | Mapped |
| Date of first registration | Vehicle Details › Date of First Registration | VAHAN | Mapped |
| Vehicle age | Vehicle Details › Vehicle Age | Derived | Mapped |
| Registration authority (RTO) | Vehicle Details › Registration Authority (RTO) | VAHAN | Mapped |
| RTO zone / rating zone | Vehicle Details › RTO Zone / Rating Zone | VAHAN | Mapped |

### Step 2 · Vehicle
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| Make, Model, Variant | Vehicle Details › Make, Model, Variant | VAHAN | Mapped |
| Fuel type | Vehicle Details › Fuel Type | VAHAN | Mapped |
| Cubic capacity (cc) | Vehicle Details › Cubic Capacity (CC)/ KW | VAHAN | Mapped |
| Seating capacity | Vehicle Details › Seating Capacity | VAHAN | Mapped |
| Vehicle colour | Vehicle Details › Vehicle Color | VAHAN | Mapped |
| Body type | Vehicle Details › Vehicle Body Type | VAHAN | Mapped |
| Vehicle category | Vehicle Details › Vehicle Category | VAHAN | Mapped |
| Vehicle usage | Vehicle Details › Vehicle Usage | Product (Private/Own use) | Mapped |
| Manufacture year | Vehicle Details › Manufacture Year (sent as 01/01/year) | VAHAN | Mapped |
| Odometer reading | Vehicle Details › Odometer Reading | Partner | Mapped |
| CNG/LPG kit applicable | Vehicle Details › CNG/LPG Kit Applicable; drives Coverage › IMT.25 | Partner | Mapped |
| Is PUC certificate valid | Vehicle Details › Is PUC Certificate Valid | Partner | Mapped |
| Vintage car | Coverage Details › Vintage Car | Partner | Mapped |
| Chassis number | Vehicle Details › Chassis Number | VAHAN (locked) | Mapped |
| Engine number | Vehicle Details › Engine Number/Motor No | VAHAN (locked) | Mapped |
| Vehicle class | Vehicle Details › Vehicle Category | VAHAN (locked) | Label differs: VAHAN "Motor Car (LMV)" is stored as "Private Car" |

### Step 2 · Owner details and address
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| Owner name | Customer Information › Customer Name | VAHAN | Mapped |
| Address line 1, 2, 3, Landmark | Address Information › Address Line 1, 2, 3, Landmark | VAHAN | Mapped |
| Pincode, Area, City, District, State | Address Information › Pincode, Area, City, District, State | VAHAN; pincode fills the rest | Mapped |
| Date of birth, Driving licence, Mobile, Email | Customer record (Customer Information › Add / edit) | CKYC | Gap: the customer detail screen was not in the shared screenshots. Confirm field names |
| Is the proposer the registered owner? Proposer name, relationship | None | Partner | Gap: no field. Propose a customer role "Proposer" or a referral remark |

### Step 2 · Finance details
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| Is financed | Finance Information › Is Financed | VAHAN | Mapped |
| Financier name | Finance Information › Financier Name | VAHAN | Mapped |
| Agreement type | Finance Information › Agreement Type | Partner | Mapped |
| Financier branch location | Finance Information › Financier Branch Location | Partner | Mapped |

### Step 2 · Previous policy and claims
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| Previous insurer, policy period, claim history | None on the shared screens | IIB / Partner | Gap: the Product Memo has a Previous Policy group, but its screen was not shared. Needed for rule BR-MTR-028 |

### Step 3 · Compare vehicle details
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| Keep my value / Use VAHAN value | The chosen value is written to the Vehicle Details field | Partner | Mapped |
| Reason, remarks, declaration | None | Partner | Gap: needs an underwriting referral remarks field or task comment in Easy PA |
| Proof upload (RC, RTO letter, invoice, photos) | Documents › RC Copy Upload | Partner | Partly mapped: only the RC has a folder. Propose a folder "Proof for changed values" |

### Step 4 · Coverage and premium
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| Motor policy type, New vehicle?, Type of cover opted, Policy term for TP | Motor Details › same four fields | Product | Mapped |
| Policy TP start and end date | Motor Details › Policy TP Start Date, Policy TP End Date | Derived from previous policy end date | Mapped |
| CPA term, CPA start and end date | Motor Details › CPA Term, CPA Start Date, CPA End Date | Product / Derived | Mapped |
| Liability to third parties, Basic TP premium, Net TP premium | Coverage Details › same fields | Derived | Mapped |
| Third party bodily injury | Coverage Details › Third Party Bodily Injury | Product | Mapped |
| Third party property damage, TPPD limit | Coverage Details › Third Party Property Damage, TPPD Limit | Partner | Mapped. Confirm that the Easy PA list has ₹6,000 as well as ₹7,50,000 |
| IMT.25 CNG/LPG kit (TP) | Coverage Details › IMT.25 CNG/LPG Kit | Derived | Mapped |
| PA cover for owner-driver, sum insured, CPA premium | Coverage Details › PA Cover for Owner Driver, PA Cover Sum Insured, CPA Premium (PACOD); CPA owner driver cover | Product / Derived | Mapped |
| PA for occupants: capital sum insured, number of persons | Coverage Details › same | Partner | Mapped |
| Additional PA for owner-driver: sum insured | Coverage Details › Additional PA Cover for Owner-Driver - SI | Partner | Mapped |
| Additional PA for named passengers: sum insured, number of persons | Coverage Details › same | Partner | Mapped |
| Nominee name, relationship, age, % share, mobile, email, address | Nominee Details › same columns; Total % Share = 100% | Partner | Mapped |
| Appointee name and relationship (nominee under 18) | Nominee Details › Appointee Name, Appointee Relationship | Partner | Mapped |
| Total premium breakup | Premium summary › Premium Before Tax, Stamp Duty Non Recoverable, IGST, CGST, SGST, Due Premium, Total Premium | Derived | Mapped |

### Step 5 · Quotation details
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| Previous policy copy, pre-inspection photos, signed proposal form | Documents › Previous Policy Copy Upload, Pre-inspection Photos Upload, Proposal Form Signed Copy | Partner | Mapped |
| Quote A or B choice | Proposal values sent to Easy PA | Partner | Mapped |
| Customer OTP consent (amount, time) | None | Customer | Gap: no consent field. Propose storing it as a document or proposal remark for audit |
| Proposal number | Policy Information › Proposal No | Easy PA | Mapped |

### Steps 6 and 7 · Underwriting, payment and issuance
| Portal field | Easy PA screen › field | Source | Status |
|---|---|---|---|
| Proposal status, policy status | Policy Information › Proposal Status, Policy Status | Easy PA | Mapped |
| Underwriter decision and comments | Underwriting task (simulated in this demo) | Underwriter | Gap: the Easy PA referral task screen was not shared |
| Payment mode and its details (Cash, Cheque, Card link, Float) | Payment Information (BSD section 12); posted to BCP by easybcp_prepaid | Partner | Gap: the Payment Information screen was not shared. Confirm field names |
| Policy number, receipt number | Policy Information › Policy No; BCP receipt | Easy PA / BCP | Mapped |

## 2. Easy PA fields not entered by the partner

These Easy PA fields stay off the portal screens. The integration fills them.

| Easy PA screen › field | How it is filled |
|---|---|
| Policy Information › Product, Business Product Code | Product: PCAR, 1005 Liability (TP) Only |
| Policy Information › Business Category, Channel Type, Organization | Channel: partner's channel setup |
| Policy Information › Business From | Derived: Rollover when a previous policy exists, New Business otherwise |
| Policy Information › Proposal Date, Effective Date, Expiry Date, Issue Date | Derived |
| Policy Information › Premium Currency, Exchange Rate | Product: INR, 1.00 |
| Policy Information › Alternate Policy No | Not used |
| Sales Channel Information › Sales Channel Code/Name, Parent Sales Channel, SP Code/Name | Channel: partner login |
| Sales Channel Information › Commission Rate | Channel setup. Commission is out of scope in BSD V0.1 |
| Customer Information › Customer Number, Customer Type | Easy PA creates the customer (IndiCustomer) |
| Vehicle Details › Owner Serial Number | VAHAN. Hidden in the portal, as the Motor Underwriting change list asked |
| Nominee Details › Beneficiary Name | Not captured. Optional on the Easy PA screen |

## 3. Decisions needed before a live build
1. Confirm the Easy PA screens for the customer details, previous policy, payment information and the underwriting task, then close the gaps above.
2. Choose where the mismatch reason, remarks, declaration and OTP consent are stored for audit. A proposal remarks field or a document type are the usual options.
3. Add a "Proof for changed values" document type.
4. Confirm the TPPD limit list values in Easy PA.
