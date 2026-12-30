# Supporting baseline content for the NxSure requirement template.
# Generic Indian general insurance practice. Amounts and limits are illustrative only.
# Each block uses one line per row and "|" between columns.

# Product catalogue: line | product | variant / form | business types | tenure | key covers | key add-ons / options | channels | notes
PRODUCTS = r"""
Motor|Private car|Package (OD + TP) annual|New, Renewal, Rollover|1 year|Own damage (IDV), third-party liability, CPA owner-driver|Zero depreciation, engine protect, return to invoice, consumables, RSA, key, NCB protect, tyre, PA passengers|All|
Motor|Private car|Bundled (1 year OD + 3 years TP)|New|1 + 3 years|OD, TP, CPA|As package|All|New cars only
Motor|Private car|Long-term package|New, Renewal|2 or 3 years|OD, TP, CPA|As package|All|
Motor|Private car|Standalone own damage|Renewal, Rollover|1 to 3 years|OD only|As package|All|Needs active TP policy
Motor|Private car|Liability only (TP)|New, Renewal, Rollover|1 or 3 years|TP, CPA, PA passengers|Legal liability covers|All|
Motor|Two-wheeler|Package annual and long-term|New, Renewal, Rollover|1 to 5 years|OD, TP, CPA|Zero depreciation, RSA, return to invoice|All|
Motor|Two-wheeler|Bundled (1 year OD + 5 years TP)|New|1 + 5 years|OD, TP, CPA|As package|All|New vehicles only
Motor|Two-wheeler|Standalone own damage|Renewal, Rollover|1 to 3 years|OD only|As package|All|
Motor|Two-wheeler|Liability only (TP)|New, Renewal, Rollover|1 to 5 years|TP, CPA|-|All|
Motor|Goods carrying vehicle|Package and liability only|New, Renewal, Rollover|1 year|OD, TP by GVW, CPA, legal liability to driver and cleaner|IMT covers, trailers|Agency, broker, dealer|
Motor|Passenger carrying vehicle|Package and liability only|New, Renewal, Rollover|1 year|OD, TP by seating, passenger liability, CPA|IMT covers|Agency, broker, dealer|Includes taxis, buses, three-wheelers
Motor|Miscellaneous and special vehicles|Package and liability only|New, Renewal, Rollover|1 year|OD, TP|IMT covers|Agency, broker|Tractors, construction vehicles
Motor|Standalone CPA owner-driver|Annual or long-term|New, Renewal|1 to 5 years|Personal accident for owner-driver|-|All|
Health|Retail health indemnity|Individual and floater, several plans|New, Renewal, Portability|1 to 3 years|Hospitalisation, day care, pre and post hospitalisation, ambulance, AYUSH, modern treatment|Maternity, OPD, critical illness, PA, co-pay, deductible, room upgrade, worldwide, cumulative bonus, restore|All|Instalment options
Health|Group medical (employer-employee)|Floater or individual sum insured|New, Renewal|1 year|Hospitalisation and family definition options|Maternity, parents, corporate buffer, OPD, top-up|Broker, direct, agency|TPA-serviced
Health|Group medical (non-employer)|Affinity and association groups|New, Renewal|1 year|As above|As above|Broker, bank|
Property|Bharat Griha Raksha|Dwelling standard product|New, Renewal|1 to 10 years|Building and contents|Jewellery, valuables|All|Standard product
Property|Bharat Sookshma Udyam Suraksha|Micro enterprise standard product|New, Renewal|1 year|Fire and allied perils up to the band|Burglary, others|All|Standard product, SI band set by regulator
Property|Bharat Laghu Udyam Suraksha|Small enterprise standard product|New, Renewal|1 year|Fire and allied perils within the band|Burglary, others|All|Standard product
Property|Standard fire and special perils|Single, multi-location, floater, declaration, floater-declaration|New, Renewal|1 year (longer by referral)|FLEXA perils|STFI, RSMD, earthquake, terrorism, add-on clauses|Broker, direct, agency|Above standard product bands
Property|Burglary|Standalone or with fire|New, Renewal|1 year|Burglary and housebreaking|First loss, full value|All|
Commercial|Universal Cover (package or industrial all risks)|Underwriter-quoted|New, Renewal|1 year|Material damage, business interruption sections|Sub-limits, clauses|Broker, direct|Often facultative-backed
Common|Co-insurance|Leader and follower|All|All|Applies across lines|-|-|Shared module
Common|Reinsurance|Obligatory, treaty, facultative|All|All|Applies across lines|-|-|Shared module
Motor|Motor fleet|Fleet package or liability only|New, Renewal|1 year|OD and TP per vehicle, CPA where applicable|Fleet discount, IMT covers|Broker, direct|One policy with vehicle schedule
Travel|Overseas travel - single trip|Individual and family|New|Trip duration|Medical, evacuation, repatriation, PA, trip cancellation, baggage, passport, flight delay, liability|Plan options by sum insured and geography|Online, aggregator, travel agent|
Travel|Overseas travel - annual multi-trip|Individual and family|New, Renewal|1 year (max days per trip)|As single trip|As single trip|Online, aggregator, corporate|
Health|Group medical - co-insurance follower|Follower share of leader's group policy|New, Renewal|1 year|Leader's covers|-|Leader insurer|Policy-level accounting from leader or TPA statements
Commercial|Commercial co-insurance - follower|Follower share of leader's property or commercial policy|New, Renewal|As leader|Leader's covers|-|Leader insurer|Follower accounting and settlement
"""

# Journeys: journey | channel | step | actor | system / screen | data and rules | integration | output | SLA / target
JOURNEYS = r"""
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Log in through single sign-on|Agent or broker user|Portal login|Licence valid; certified for motor||Session started|
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Select product, business type and tenure|Agent|Product selection|Only allowed products for the channel||Draft quote|
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Enter registration number and fetch vehicle data|Agent|Vehicle details|Manual entry flagged when service fails|Vehicle registry|Make, model, variant, RTO, dates pre-filled|< 5 seconds
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Enter previous policy and claim details; verify NCB|Agent|Previous insurance|Break-in rules; NCB check|Industry database (IIB)|NCB confirmed or withdrawn|
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Choose IDV, covers and add-ons; calculate premium|Agent|Quote|Add-on eligibility by vehicle age; negative lists|Rating engine|Premium breakdown|< 3 seconds
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Share quote with customer|Agent|Quote|Quote validity set|SMS, email, WhatsApp|Quote link|
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Capture proposer, nominee, financier details|Agent or customer|Proposal|Mandatory fields; CPA exemption reason||Proposal|
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Verify KYC|Customer|KYC|KYC gate; de-duplication|CKYC, PAN, e-KYC|KYC verified|
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Raise pre-inspection if break-in|System|Pre-inspection|Inspection trigger rules|Inspection agency or app|Inspection result|Within agreed hours
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Show customer information sheet; take consent and payment|Customer|Payment|CIS acknowledged; cash before cover|Payment gateway or float|Receipt|
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Issue policy and send documents|System|Issuance|Numbering; document rules|Document service; SMS and email|Schedule, wording, tax invoice|Within minutes
J01 Motor private car - quote to policy (intermediary portal)|Intermediary portal|Post accounting, reinsurance cession and statutory uploads|System|Batch|Accounting events; obligatory cession|ERP, IIB|GL entries; upload file|Daily
J02 Retail health - buy online (customer portal)|Customer portal|Enter members, ages, city and sum insured|Customer|Quick quote|Entry age; construct limits|Rating engine|Indicative premium|< 3 seconds
J02 Retail health - buy online (customer portal)|Customer portal|Select plan and optional covers|Customer|Plan selection|Sum insured gates for covers||Premium breakdown|
J02 Retail health - buy online (customer portal)|Customer portal|Declare health, lifestyle and pre-existing diseases|Customer|Proposal|ICD mapping; knock-out and referral rules||Proposal with rule results|
J02 Retail health - buy online (customer portal)|Customer portal|Verify KYC and take consent|Customer|KYC|KYC gate; DPDP consent|CKYC, e-KYC|KYC verified|
J02 Retail health - buy online (customer portal)|Customer portal|Pay premium (single or instalment with mandate)|Customer|Payment|Cash before cover|Payment gateway, NACH|Receipt|
J02 Retail health - buy online (customer portal)|Customer portal|Auto-issue if no referral; else route to underwriting (J03)|System|Issuance|Rule outcome decides path||Policy or referral|
J02 Retail health - buy online (customer portal)|Customer portal|Send documents and tax certificate; set up e-card|System|Issuance|Document rules|Document service, TPA|Policy kit, e-card|Within minutes
J03 Retail health - underwriting referral and counter offer|Back office|Pick referred proposal from queue|Underwriter|UW workbench|Authority level by sum insured and age||Task assigned|Within SLA
J03 Retail health - underwriting referral and counter offer|Back office|Order medical tests or tele-underwriting|Underwriter|UW workbench|Test grid by age and sum insured|Medical vendor|Test results|As agreed with vendor
J03 Retail health - underwriting referral and counter offer|Back office|Decide: accept, load, exclude, counter offer, decline|Underwriter|UW decision|Reason codes; authority||Decision|
J03 Retail health - underwriting referral and counter offer|Customer portal|Customer accepts or rejects counter offer|Customer|Consent|Validity period||Consent record|
J03 Retail health - underwriting referral and counter offer|Back office|Issue policy or refund premium|System|Issuance or refund|Refund if declined or expired|Bank|Policy or refund|
J04 Property - quote to policy for a commercial risk|Broker or underwriter|Capture insured, locations, occupancy and sums insured by head|Underwriter|Property quote|Standard product band check; validations||Draft quote|
J04 Property - quote to policy for a commercial risk|Back office|Request risk inspection above threshold|Underwriter|Inspection request|Inspection threshold|Surveyor|Inspection report|
J04 Property - quote to policy for a commercial risk|Back office|Rate per mille with add-ons and discounts|Underwriter|Rating|Discount caps; minimum premium|Rating engine|Premium|
J04 Property - quote to policy for a commercial risk|Back office|Check accumulation and treaty capacity; arrange facultative|Underwriter, RI desk|RI capacity|Retention; capacity rules|Reinsurance module|Facultative placement|
J04 Property - quote to policy for a commercial risk|Back office|Set co-insurance shares if any|Underwriter|Co-insurance|Shares total 100%||Co-insurance set-up|
J04 Property - quote to policy for a commercial risk|Back office|Approve quote within authority; send to broker|Approver|Approval|Authority matrix|Email|Approved quote|
J04 Property - quote to policy for a commercial risk|Back office|Receive premium and issue|Operations|Issuance|Cash before cover|Billing|Policy schedule|
J05 Endorsement - financial and non-financial|Customer or intermediary portal|Request change and upload documents|Customer or agent|Endorsement request|Allowed types by product||Request|
J05 Endorsement - financial and non-financial|Back office|Validate, check claims and compute premium effect|Operations|Endorsement|Claim check; pro-rata or short-period|Rating engine|Extra or refund premium|
J05 Endorsement - financial and non-financial|Back office|Approve within authority|Approver|Approval|Authority matrix||Approved|Within SLA
J05 Endorsement - financial and non-financial|Customer portal|Collect extra premium or process refund|Customer, Finance|Billing|Cash before cover|Payment gateway, bank|Receipt or refund|
J05 Endorsement - financial and non-financial|Back office|Issue endorsement schedule and update downstream|System|Issuance|Reinsurance and accounting update|ERP, TPA (group)|Endorsement schedule|
J06 Renewal|System|Select policies due and generate renewal quotes|System|Renewal batch|Rates, NCB, bonus, age band|Rating engine|Renewal notices|Configured days before expiry
J06 Renewal|Customer or intermediary portal|Customer reviews and pays|Customer|Renewal|Changes may trigger underwriting|Payment gateway, NACH|Receipt|
J06 Renewal|System|Issue renewal policy|System|Issuance|Continuity carried forward||Renewal schedule|
J06 Renewal|System|Lapse after grace; send lapse letter|System|Batch|Grace period rules|SMS, email|Lapse notice|
J07 Cancellation and refund|Customer portal or branch|Request cancellation with reason and proof|Customer|Cancellation request|TP proof rules; free-look||Request|
J07 Cancellation and refund|Back office|Check claims; compute refund|Operations|Cancellation|Refund matrix by reason||Refund amount|
J07 Cancellation and refund|Back office|Approve and pay refund; reverse commission, tax and cession|Finance|Refund|Authority; source account|Bank, ERP|Refund, credit note|Within regulatory time
J08 Motor own-damage claim - cashless at a network garage|App, call centre or garage|Report claim (FNOL)|Customer or garage|FNOL|Coverage check||Claim number|Immediate
J08 Motor own-damage claim - cashless at a network garage|Back office|Set default reserve; appoint surveyor|System, claims handler|Claim registration|Surveyor panel by pincode; licence check|Surveyor portal|Surveyor assigned|Within hours
J08 Motor own-damage claim - cashless at a network garage|Garage portal|Upload estimate and photos|Garage|Estimate|Document checklist||Estimate|
J08 Motor own-damage claim - cashless at a network garage|Surveyor portal|Survey and assess loss|Surveyor|Assessment|Depreciation; deductibles; add-ons||Survey report|
J08 Motor own-damage claim - cashless at a network garage|Back office|Approve assessment; check fraud score|Claims handler|Approval|Authority matrix; fraud indicators|Fraud engine|Approval|
J08 Motor own-damage claim - cashless at a network garage|Back office|Issue delivery order; pay garage; collect salvage|Claims, Finance|Settlement|Penny-drop; TDS rules|Bank, ERP|Payment; recovery record|Within regulatory time
J08 Motor own-damage claim - cashless at a network garage|System|Update IIB, reinsurance recovery and MIS|System|Batch|Recovery ratios|IIB, ERP|Uploads|Daily
J09 Health claim - cashless through a TPA|Hospital|Send pre-authorisation request|Hospital, TPA|Pre-auth|Policy and member check; waiting periods|TPA, health claims exchange|Pre-auth decision|Regulatory time limit
J09 Health claim - cashless through a TPA|Hospital|Request enhancement if needed|Hospital, TPA|Pre-auth|Sub-limits||Enhancement decision|
J09 Health claim - cashless through a TPA|Hospital|Send discharge request; TPA approves final bill|Hospital, TPA|Discharge|Regulatory discharge time limit|TPA|Final approval|Regulatory time limit
J09 Health claim - cashless through a TPA|Back office|Fund TPA or pay hospital; update core claim|Finance|Payment|Reconciliation|TPA, bank, ERP|Payment|
J10 Motor third-party claim - court case|Court notice|Register TP claim from court notice|Claims handler|TP claim|Policy check; TP cover||Claim number|
J10 Motor third-party claim - court case|Back office|Appoint advocate and investigator|Claims handler|Litigation|Panel rules||Assignments|
J10 Motor third-party claim - court case|Back office|Track hearings; update reserve|Claims handler|Hearing diary|Reserve revision approval||Diary entries|
J10 Motor third-party claim - court case|Back office|Pay award with interest or file appeal|Claims, Legal|Settlement|Authority; deposit rules|Bank|Payment|Within court deadline
J11 Collections and receipting|Any|Customer pays by link, UPI, cheque, float or NACH|Customer, agent|Billing|Payment mode rules|Gateway, bank|Receipt|
J11 Collections and receipting|Back office|Reconcile settlements and bank statements|Finance|Reconciliation|Auto-match rules|Bank|Matched and exception list|Daily
J11 Collections and receipting|Back office|Handle cheque bounce and suspense|Finance|Exceptions|Bounce actions; suspense ageing||Actions|
J12 Reinsurance - cession and recovery|System|Cede premium at issuance and endorsement|System|Cession|Obligatory, treaty, facultative order|Reinsurance module|Cession records|
J12 Reinsurance - cession and recovery|System|Recover claims in policy ratios|System|Recovery|Cash call limits|Reinsurance module|Recovery records|
J12 Reinsurance - cession and recovery|Back office|Prepare statements and settle with reinsurers|RI accounts|Statement|GST, reverse charge|Billing, ERP|Statement; settlement|Quarterly
J13 Intermediary onboarding and commission payout|Partner portal or back office|Submit onboarding details and documents|Intermediary|Onboarding|Licence, PAN, bank verification|PAN, penny-drop|Intermediary code|
J13 Intermediary onboarding and commission payout|Back office|Approve and map to hierarchy and commission plan|Channel ops|Approval|Maker-checker||Active intermediary|
J13 Intermediary onboarding and commission payout|System|Accrue commission on receipt; pay monthly with tax|Finance|Payout|Commission caps; TDS; GST|Bank, ERP|Payout and statement|Monthly
"""

# Business rules: LOB | stage | rule type | condition (IF) | action (THEN) | message | override authority
RULES = r"""
All|Quote|Validation|Policy start date is more than the allowed days in the past|Block|Back-dated start is not allowed.|Underwriter
All|Quote|Referral|Policy start date is more than the allowed days in the future|Refer|Future start date needs approval.|Underwriter
All|Proposal|Knock-out|Customer or intermediary is on the negative or sanction list|Block|This proposal cannot be accepted.|None
All|Issuance|Validation|KYC status is not Verified|Block issuance|Complete KYC to issue the policy.|Compliance (by exception)
All|Issuance|Validation|Premium is not fully received|Block issuance|Premium must be received before cover starts.|None (exceptions configured)
All|Quote|Validation|Intermediary licence expired or not certified for the line|Block|Intermediary is not authorised for this product.|None
All|Proposal|Warning|Customer de-duplication finds a likely match|Warn and show match|A similar customer already exists.|Operations
All|Endorsement|Referral|A claim is open or paid on the policy|Refer|A claim exists on this policy.|Underwriter
All|Quote|Referral|Discount above the user's authority|Refer|Discount needs approval.|As per authority matrix
Motor|Quote|Derivation|Vehicle age and ex-showroom price known|Derive IDV from depreciation schedule|-|-
Motor|Quote|Validation|IDV outside the allowed band|Block|IDV is outside the allowed range.|Underwriter
Motor|Quote|Knock-out|Zero depreciation selected and vehicle older than the configured age|Remove add-on|Add-on not available for this vehicle age.|None
Motor|Quote|Referral|RTO, make or model on referral list|Refer|This vehicle needs underwriter approval.|Underwriter
Motor|Quote|Validation|NCB claimed but industry database shows a claim in the previous policy|Withdraw NCB|NCB is not applicable.|Underwriter
Motor|Proposal|Validation|Individual owner and CPA not selected without exemption reason|Block|Select CPA or record the exemption reason.|None
Motor|Proposal|Validation|Nominee share total not equal to 100%|Block|Nominee shares must total 100%.|None
Motor|Quote|Derivation|Break in cover more than the allowed days|Set pre-inspection required; set NCB per rule|Vehicle inspection is required.|Underwriter (waiver)
Motor|Quote|Derivation|Vehicle class and cubic capacity or GVW known|Select TP slab rate|-|-
Motor|Cancellation|Validation|TP cancellation without sale or double insurance proof|Block|Proof is needed to cancel third-party cover.|None
Motor|Claim|Derivation|Assessed loss exceeds the total loss threshold of IDV|Mark as constructive total loss|-|Claims manager
Health|Quote|Validation|Member age below minimum or above maximum entry age|Block or refer by age|Member age is outside the allowed range.|Underwriter
Health|Proposal|Referral|Declared pre-existing disease on the referral list|Refer|Medical underwriting is required.|Underwriter
Health|Proposal|Knock-out|Declared condition on the decline list|Decline|We are unable to offer cover.|Chief underwriter
Health|Proposal|Derivation|Age and sum insured fall in the test grid|Set medical tests required|Medical tests are required.|Underwriter
Health|Proposal|Referral|BMI outside the allowed range|Refer|Underwriter review is required.|Underwriter
Health|Quote|Validation|Optional cover selected below its minimum sum insured|Remove cover|Cover not available for this sum insured.|None
Health|Renewal|Derivation|Policy renewed within grace period|Keep continuity benefits|-|-
Health|Claim|Validation|Claim date falls within a waiting period for the diagnosis|Reject or refer|Waiting period applies.|Claims manager
Group medical|Quote|Knock-out|Group size below the minimum|Block|Group size is below the minimum.|None
Group medical|Quote|Referral|Voluntary participation|Refer|Voluntary scheme needs underwriter approval.|Underwriter
Group medical|Endorsement|Validation|Member addition with insufficient deposit balance|Block|Top up the deposit account.|Finance
Group medical|Quote|Referral|Commission above the default percentage|Refer|Commission needs approval.|As per authority matrix
Property|Quote|Derivation|Total sum insured falls within a standard product band|Select the standard product|-|-
Property|Quote|Referral|Sum insured above inspection threshold|Request risk inspection|Risk inspection is required.|Underwriter
Property|Quote|Referral|Accumulation in cluster exceeds capacity|Refer to RI desk|Capacity check needed.|RI desk
Property|Quote|Validation|Commercial discount above cap|Block|Discount above the allowed limit.|Chief underwriter
Property|Quote|Derivation|Premium below minimum premium|Raise premium to minimum|-|-
Property|Proposal|Referral|Tenure other than 12 months|Refer|Non-annual tenure needs approval.|Underwriter
Universal Cover|Issuance|Validation|Facultative placement not confirmed for share above retention|Block|Facultative placement is pending.|None
All|Claim|Referral|Claim within the configured days of policy start|Refer to fraud check|Early claim review.|Investigation unit
All|Claim|Validation|Settlement amount above reserve|Block until reserve is revised|Revise reserve first.|Claims manager
All|Payment|Validation|Payee bank account not verified|Block|Verify the bank account.|Finance
All|Receipt|Validation|Cash amount above the legal limit|Block|Cash above the limit is not allowed.|None
All|Receipt|Validation|Cash above threshold without PAN|Block|PAN is required for this cash amount.|None
Motor fleet|Quote|Validation|Fleet has fewer vehicles than the minimum fleet size|Block fleet product|Use individual policies for this number of vehicles.|Underwriter
Motor fleet|Quote|Referral|Fleet discount above the user's authority|Refer|Fleet discount needs approval.|As per authority matrix
Travel|Quote|Validation|Trip start date is before the purchase date|Block|Cover must be bought before departure.|None
Travel|Quote|Validation|Trip length exceeds the plan maximum|Block|Trip length is above the plan limit.|None
Travel|Quote|Referral|Traveller age above the auto-acceptance age|Refer or require medical questionnaire|Medical questionnaire required.|Underwriter
Travel|Quote|Validation|Schengen geography selected and medical sum insured below the visa minimum|Block|Choose a higher sum insured for Schengen.|None
Travel|Endorsement|Validation|Extension requested after the policy has expired|Block|Extension must be requested before expiry.|Underwriter
Group medical|Follower set-up|Validation|Follower share and leader share do not total 100%|Block|Shares must total 100%.|None
"""

# Authority matrix rows: transaction | measure | L1 | L2 | L3 | L4 | L5   (illustrative bands - replace)
AUTHORITY = r"""
Underwriting acceptance - motor|Sum insured (IDV)|Up to 10 lakh|Up to 25 lakh|Up to 1 crore|Up to 5 crore|Above 5 crore
Underwriting acceptance - retail health|Sum insured per member|Up to 10 lakh|Up to 25 lakh|Up to 1 crore|Up to 3 crore|Above 3 crore
Underwriting acceptance - group medical|Annual premium|Up to 10 lakh|Up to 50 lakh|Up to 2 crore|Up to 10 crore|Above 10 crore
Underwriting acceptance - property|Total sum insured|Up to 5 crore|Up to 50 crore|Up to 250 crore|Up to 1,000 crore|Above 1,000 crore
Discount or loading|Percent of premium|Up to 5%|Up to 15%|Up to 30%|Up to 50%|Above 50%
Commission above default|Percent points|-|Up to 2|Up to 5|Up to cap|-
Endorsement refund|Refund amount|Up to 25,000|Up to 1 lakh|Up to 5 lakh|Up to 25 lakh|Above 25 lakh
Cancellation refund|Refund amount|Up to 25,000|Up to 1 lakh|Up to 5 lakh|Up to 25 lakh|Above 25 lakh
Claim reserve change|Reserve amount|Up to 1 lakh|Up to 5 lakh|Up to 25 lakh|Up to 1 crore|Above 1 crore
Claim settlement - motor OD|Settlement amount|Up to 1 lakh|Up to 5 lakh|Up to 25 lakh|Up to 1 crore|Above 1 crore
Claim settlement - motor TP|Settlement amount|Up to 5 lakh|Up to 25 lakh|Up to 1 crore|Up to 5 crore|Above 5 crore
Claim settlement - health|Settlement amount|Up to 1 lakh|Up to 5 lakh|Up to 25 lakh|Up to 1 crore|Above 1 crore
Claim settlement - property|Settlement amount|Up to 5 lakh|Up to 25 lakh|Up to 1 crore|Up to 10 crore|Above 10 crore
Claim repudiation|Claimed amount|-|Up to 5 lakh|Up to 25 lakh|Up to 1 crore|Above 1 crore
Ex-gratia|Amount|-|-|Up to 1 lakh|Up to 10 lakh|Above 10 lakh
Write-off (premium or receivable)|Amount|-|Up to 10,000|Up to 1 lakh|Up to 10 lakh|Above 10 lakh
Pre-inspection waiver|Count or case|-|Per rule|Any|-|-
"""

# Masters: master | purpose | key fields | owner | source | refresh | used by
MASTERS = r"""
Office and branch|Office hierarchy and codes|Office code, level, parent, address, GST state, status|Operations|Insurer|On change|All modules
State, district and GST state code|Place of supply and addresses|State, GST code, district|Finance|Government lists|Yearly|Customer, billing, tax
Pincode|Address validation, rural/urban, zone and risk|Pincode, city, district, state, rural/urban, zone, EQ zone, restricted flag|Operations|India Post plus insurer|Quarterly|All modules
Country and currency|Foreign addresses and currency|Country, currency, rate|Finance|Standard lists|Monthly|Travel, RI, billing
Holiday calendar|SLA and clearing|Date, state, type|Operations|Insurer|Yearly|Workflow, billing
Bank and IFSC|Payments and mandates|IFSC, bank, branch|Finance|RBI list|Monthly|Billing, claims
Product, plan and cover|Product structure|Codes, UIN, versions, covers|Product team|Insurer|On change|Policy, claims, RI
Clauses and wordings|Policy wording|Clause code, text, version|Product, Legal|Insurer|On change|Policy documents
Rate tables|Premium rating|Table, factor, rate, effective dates|Actuarial|Insurer|On change|Rating
Short-period scale|Refund and mid-term changes|Period band, percentage|Actuarial|Insurer|On change|Endorsement, cancellation
Tax rates|GST and exemptions|Tax type, rate, product, dates|Finance|Government notifications|On change|Billing, accounting
Stamp duty rates|Stamp duty by state|State, instrument, rate or amount|Finance|State stamp acts|On change|Billing
Intermediaries|Channel partners|Code, type, licence, PAN, GST, bank, hierarchy|Channel ops|Insurer|Daily|Policy, commission
Commission plans|Commission rates|Plan, product, channel, rate, dates|Channel finance|Insurer|On change|Commission
Users and roles|Access|User, role, office, limits|IT security|Insurer|Daily|All modules
Authority limits|Delegation|Role, transaction, limit|Risk, Operations|Insurer|On change|Workflow
Occupation|Health and PA rating and underwriting|Occupation, class|Underwriting|Insurer|Yearly|Health, PA
Relationship|Members and nominees|Relationship, gender rule|Product|Insurer|Rarely|Health, policy
Reason codes|Decisions and cancellations|Type, code, description|Operations|Insurer|On change|All modules
Make, model and variant|Vehicle rating|Make, model, variant, cc, seats, fuel, body, partner code mapping|Motor product|Industry data plus insurer|Monthly|Motor policy, claims
Ex-showroom price|IDV|Variant, city or state, price, dates|Motor product|Manufacturer data|Monthly|Motor rating
RTO|Vehicle location, zone and referral|RTO code, city, state, zone, cluster, referral flag|Motor product|Government plus insurer|Quarterly|Motor policy
Vehicle class and permit|TP slabs|Class, permit, GVW and seat bands|Motor product|Notification|On change|Motor rating
IDV depreciation schedule|IDV|Age band, percentage|Motor product|Market practice|Rarely|Motor rating
Parts depreciation|Motor claims|Material, vehicle age, percentage|Claims|Policy wording|Rarely|Motor claims
Financiers|Hypothecation|Financier name, branch, code|Operations|Insurer|Monthly|Motor policy
Garages|Cashless network|Garage, address, pincode, GST, bank, agreement, rates|Claims|Insurer|Monthly|Motor claims
Surveyors and loss assessors|Claims survey|Name, licence and expiry, category, pincodes, fees|Claims|Insurer, IRDAI|Monthly|Claims
Advocates and investigators|Litigation and investigation|Name, jurisdiction, fees|Legal, Claims|Insurer|Monthly|Claims
Courts|Third-party claims|Court, type, location|Legal|Insurer|Rarely|Motor claims
Salvage buyers|Salvage disposal|Buyer, KYC, bank|Claims|Insurer|Monthly|Claims
ICD codes|Diseases and procedures|ICD code, description, PED list flags|Medical underwriting|WHO ICD plus insurer|Yearly|Health underwriting, claims
Medical test grid|Underwriting tests|Age band, sum insured band, tests|Medical underwriting|Insurer|Yearly|Health underwriting
Hospitals and network|Cashless and tariffs|Hospital, ROHINI ID, address, network flag, packages|Health claims|Insurer, registry|Monthly|Health claims
TPA|Group and retail servicing|TPA, licence, fees, contacts|Health ops|Insurer|Yearly|Health policy, claims
Health zones|Zone-based pricing|City or pincode, zone|Actuarial|Insurer|Yearly|Health rating
Occupancy (property)|Property rating|Occupancy code, description, rate per mille, category|Property product|Market tariff guide plus insurer|Yearly|Property rating
Earthquake zone|Earthquake rating and accumulation|Pincode or district, zone|Property product|Government seismic map|Rarely|Property rating, RI
Cluster and accumulation zone|Catastrophe control|Cluster, location, capacity|RI|Insurer|Yearly|Property UW, RI
Co-insurers|Co-insurance|Insurer, code, GST, bank|RI, Finance|Insurer|Yearly|Co-insurance
Reinsurers and brokers|Reinsurance|Reinsurer, rating, country, GST flag, broker|RI|Insurer|Yearly|RI
Treaties|Reinsurance programme|Treaty, year, line, type, retention, limits, shares|RI|Insurer|Yearly|RI
GL accounts and mapping|Accounting|Event, product, GL account, cost centre|Finance|Insurer|On change|Accounting
Document types|Document checklists|Type, mandatory rules by stage|Operations|Insurer|On change|Policy, claims
Communication templates|Customer messages|Event, channel, language, template|Marketing, Operations|Insurer|On change|All modules
Negative and watch lists|Risk control|List type, value, action|Underwriting, Fraud|Insurer|Daily|Policy, claims
Travel geography and country list|Travel rating and certificates|Country, geography group, Schengen flag, sanctions flag|Travel product|Insurer|Yearly|Travel policy, claims
Exchange rates|Foreign currency sum insured and claims|Currency, rate, date|Finance|Bank or RBI reference rate|Daily|Travel claims, RI
Overseas assistance providers|Cashless and assistance abroad|Provider, contacts, fees, service list|Travel ops|Insurer|Yearly|Travel claims
Dealers and MISPs|Motor dealer channel|MISP, dealer, OEM, location, float account, commission plan|Channel ops|Insurer|Daily|Motor policy, billing
Co-insurance leaders|Follower business|Leader insurer, file format, settlement terms|Co-insurance desk|Insurer|Yearly|Co-insurance
"""

# Integrations: system | purpose | direction | pattern | trigger | modules
INTEGRATIONS = r"""
Identity provider (SSO)|Staff and partner login with MFA|Inbound|SAML or OIDC|Login|All
Vehicle registry|Vehicle and registration details|Outbound|Real-time API|Quote, claim|Motor policy, claims
Driving licence verification|Driver licence check at claim|Outbound|Real-time API|Claim|Motor claims
Insurance Information Bureau - lookup|Previous policy, NCB and claim history|Outbound|Real-time API|Quote, claim|Motor, health
Insurance Information Bureau - statutory upload|Policy and claim data submission|Outbound|Batch file or API|Daily or as required|Motor, health
CKYC registry|KYC search, download and upload|Outbound|API|Proposal|Customer
PAN verification|PAN validation|Outbound|API|Proposal, payout|Customer, distribution
Aadhaar e-KYC or KYC vendor|Identity verification|Outbound|API with callback|Proposal|Customer
DigiLocker|Document fetch|Outbound|API|Proposal, claim|Customer, claims
Payment gateway and UPI|Online collections|Both|API with webhook|Payment|Billing
NACH or e-mandate|Recurring debit|Both|API or file|Instalment, renewal|Billing
Bank (payouts and statements)|Refunds, claims, commission; statements|Both|API or SFTP file|Payment, daily|Billing, claims, commission
Penny-drop verification|Bank account validation|Outbound|API|Payee set-up|Billing, claims, distribution
ERP general ledger|Accounting entries and reverse feed|Outbound|Batch file or API|Daily|Accounting
GST e-invoicing portal|E-invoice reference|Outbound|API|Invoice|Tax
Pre-inspection agency or app|Vehicle inspection|Both|API with callback|Break-in|Motor policy
Medical and tele-underwriting vendors|Medical tests and results|Both|API|Health referral|Health underwriting
TPA|Members, cards, claims, payments|Both|API or file|Issuance, endorsement, claim|Health
Health claims exchange (NHCX)|Standard cashless and claim messages|Both|API|Claim|Health claims
Garage and surveyor portals|Estimates, reports, approvals|Both|Portal or API|Claim|Motor and property claims
Roadside assistance provider|RSA requests and service records|Both|API|RSA call|Motor claims
Fraud and analytics platform|Fraud scores and alerts|Both|API|Proposal, claim|Policy, claims
Document management system|Store and retrieve documents|Both|API|Any|All
Document generation and digital signature|Policy and letter generation|Outbound|API|Issuance, letters|All
SMS, email and WhatsApp gateways|Customer messages|Outbound|API|Events|All
CRM and call centre|Customer view and cases|Both|API|Service|Portals
Grievance system (Bima Bharosa)|Complaint sync|Both|API or upload|Complaint|Service
E-insurance account repositories|Digital policy holding|Outbound|API or file|Issuance|Policy
Partner, bank and aggregator APIs|Quote, proposal, issuance, payment|Inbound|API|Partner journey|Policy, billing
Industry insurance marketplace (Bima Sugam)|Distribution and servicing|Both|API|To confirm|Policy, claims
Reinsurance module or system|Cessions, recoveries, statements|Both|Internal API or batch|Issuance, claim|RI
Data warehouse|Reporting and regulatory data|Outbound|Batch|Daily|Reports
Sanctions screening|Watch-list screening|Outbound|API|Onboarding, payment|Customer, billing
Travel assistance provider|Policy feed and case notifications for cashless abroad|Both|API or file|Issuance, claim|Travel
Pre-policy health check and tele-medical providers|Book checks and receive results|Both|API|Health proposal|Health underwriting
ABHA (Ayushman Bharat Digital Mission)|Create or link health ID with consent|Both|API|Health proposal, claim|Health
Aggregator (for example Policybazaar)|Quote, proposal, payment, issuance, documents|Inbound|API|Partner journey|Motor, health, travel
OEM dealer platforms (up to two)|New-vehicle insurance at dealers|Inbound|API|Vehicle sale|Motor
Co-insurance leader file upload|Follower premium, member summary and claim shares|Inbound|File|Monthly or per statement|Co-insurance, group medical
Operational data store and regulatory data marts|Regulatory returns and business reports|Outbound|Batch|Daily|Reports
"""

# Documents & communications: document | trigger | channel | recipient | regulatory | lines
DOCUMENTS = r"""
Quote summary|Quote saved or shared|Email, WhatsApp, SMS link|Customer, intermediary|No|All
Customer information sheet|Before payment|Portal, PDF|Customer|Yes|All
Proposal form copy|Proposal submitted|Email|Customer|Yes|All
Payment receipt|Payment received|Email, SMS|Payer|No|All
Tax invoice|Issuance, endorsement|Email, PDF|Customer|Yes (GST)|All
Policy schedule|Issuance|Email, portal, WhatsApp|Customer, intermediary|Yes|All
Policy wording and clauses|Issuance|Email, portal|Customer|Yes|All
Certificate of insurance (motor)|Issuance|Email, portal|Customer|Yes (Motor Vehicles Act)|Motor
Health e-card|Issuance, member addition|App, email|Member|No|Health, group medical
Welcome letter or kit|Issuance|Email|Customer|No|All
Counter offer letter|Underwriting decision|Email, portal|Customer|Yes|Health
Decline letter|Underwriting decline|Email|Customer|Yes|All
Medical test appointment|Tests required|SMS, email|Customer|No|Health
Pre-inspection link and result|Break-in|SMS|Customer|No|Motor
Endorsement schedule|Endorsement approved|Email, portal|Customer|Yes|All
Credit note|Refund|Email|Customer|Yes (GST)|All
Renewal notice|Configured days before expiry|SMS, email, WhatsApp|Customer, intermediary|Yes|All
Lapse notice|Grace period ended|SMS, email|Customer|No|All
Cancellation letter|Cancellation processed|Email|Customer|Yes|All
Cheque dishonour letter|Cheque bounced|Email, post|Customer|No|All
Tax-benefit premium certificate|Yearly or on request|Portal, email|Customer|Yes (income tax)|Health
Claim acknowledgement|FNOL|SMS, email|Claimant|Yes|All
Document deficiency and reminder letters|Pending documents|SMS, email|Claimant|Yes|All
Surveyor appointment intimation|Surveyor assigned|SMS|Claimant, surveyor|No|Motor, property
Cashless approval or denial|Pre-auth decision|Email to hospital, SMS|Hospital, member|Yes|Health
Settlement letter and payment advice|Claim paid|Email, SMS|Claimant|Yes|All
Repudiation letter|Claim rejected|Email, post|Claimant|Yes (grievance details)|All
Commission statement|Monthly|Portal|Intermediary|No|All
Co-insurance and reinsurance statements|Monthly or quarterly|Email|Co-insurer, reinsurer|No|All
Grievance acknowledgement and closure|Complaint lifecycle|SMS, email|Complainant|Yes|All
Travel certificate of insurance (with visa wording)|Issuance|Email, portal|Traveller|Yes (embassy requirement)|Travel
Fleet schedule and vehicle certificates|Issuance, vehicle addition|Email, portal|Fleet owner|Yes (Motor Vehicles Act)|Motor fleet
Co-insurance follower acceptance and statements|Leader statement received|Email|Leader insurer|No|Co-insurance
"""

# Reports: report | purpose | users | frequency | regulatory
REPORTS = r"""
New business register|Policies issued by office, channel, product|Operations, sales|Daily|No
Premium summary (gross, net, OD/TP, add-on)|Premium by line and component|Finance, management|Daily, monthly|No
Pending proposals and referrals ageing|Work in progress control|Operations, underwriting|Daily|No
Renewals due and retention|Renewal pipeline and conversion|Sales, operations|Daily, monthly|No
Endorsement register|Endorsements and premium effect|Operations|Daily|No
Cancellation and refund register|Cancellations and refunds by reason|Operations, finance|Daily|No
Cheque dishonour and suspense ageing|Collection exceptions|Finance|Daily|No
Float and deposit balances|Partner balances|Finance, channel|Daily|No
Bank and gateway reconciliation|Unmatched receipts|Finance|Daily|No
Claims register (reported, outstanding, paid)|Claims position|Claims, management|Daily|No
Claims turnaround and breach|Regulatory timelines|Claims, compliance|Daily|Yes
Reserve movement|Reserve changes|Claims, actuarial|Monthly|No
Loss ratio by product, channel, region|Profitability|Management, actuarial|Monthly|No
Surveyor and garage performance|Service quality|Claims|Monthly|No
TPA performance and reconciliation|TPA control|Health claims|Monthly|No
Fraud and investigation MIS|Fraud outcomes|Investigation unit|Monthly|No
Commission and expense against limits|Regulatory cap monitoring|Finance, compliance|Monthly|Yes
Unearned premium reserve|Statutory reserve|Finance, actuarial|Monthly|Yes
Reinsurance cession and recovery|Reinsurance accounting|RI|Monthly, quarterly|No
Co-insurance position|Co-insurer balances|Finance|Monthly|No
Cash before cover compliance|Section 64VB exceptions|Compliance|Daily|Yes
IRDAI statutory returns and public disclosures|Regulatory filing|Compliance, finance|Quarterly, yearly|Yes
Rural and social sector obligations|Regulatory obligation tracking|Compliance|Quarterly|Yes
Motor TP obligation|Regulatory obligation tracking|Compliance|Quarterly|Yes
Grievance MIS|Complaints and turnaround|Service, compliance|Monthly|Yes
IIB upload status and errors|Statutory data quality|Operations|Daily|Yes
Intermediary licence expiry|Licence control|Channel ops|Weekly|No
Data quality exceptions|Missing or invalid data|Operations|Daily|No
"""

# Accounting events: event | debit | credit | timing | notes
ACCOUNTING = r"""
Premium receipt|Bank or gateway receivable|Premium deposit (unallocated)|On receipt|Before issuance
Policy issuance|Premium deposit|Gross written premium; GST payable; stamp duty|On issuance|By component and line
Commission accrual|Commission expense|Commission payable to intermediary|On premium receipt|Clawed back on refund
Commission payout|Commission payable|Bank; TDS payable; GST adjustments|On payout|Reverse charge where applicable
Endorsement extra premium|Premium deposit|Gross written premium; GST payable|On endorsement|
Endorsement or cancellation refund|Gross written premium; GST payable|Refund payable|On approval|Credit note issued
Refund payment|Refund payable|Bank|On payment|
Unearned premium reserve|Change in UPR (P&L)|UPR (balance sheet)|Month end|1/365 basis; net of RI
Obligatory and treaty cession|Reinsurance premium ceded|Due to reinsurers|On issuance and endorsement|With ceding commission entries
Facultative cession|Reinsurance premium ceded|Due to facultative reinsurers|On placement|
Co-insurance (leader)|Premium (100%)|Due to co-insurers (their shares); admin fee income|On issuance|GST on admin fee
Claim reserve (outstanding)|Claims incurred|Outstanding claims reserve|On registration and revision|
Claim payment|Outstanding claims reserve|Bank; TDS payable|On payment|
Reinsurance claim recovery|Due from reinsurers|Claims recovered|On claim payment|Same ratio as cession
Salvage and subrogation recovery|Bank or receivable|Claims recovered|On recovery|
Cheque dishonour|Premium deposit or receivable|Bank|On bounce|Bounce charges as income
Stamp duty purchase and use|Stamp duty account|Bank / stamp duty expense|On purchase and issuance|
Unclaimed amounts transfer|Unclaimed liability|Policyholder fund|As per regulation|
Co-insurance (follower)|Due from leader (premium share)|Gross written premium (follower share)|On leader statement|Claims shares as cash calls
MISP advance premium deposit|Bank|APD float liability|On deposit|Drawn down on issuance
"""

# Roles: role | main tasks | data scope
ROLES = r"""
Customer|Buy, renew, change, pay, claim, complain|Own policies
Intermediary user|Quote, propose, pay, issue within product list, renewals, commission view|Own business
Specified person or POSP|Sell allowed products under the parent intermediary|Own business
Branch operations user|Proposal entry, endorsements, receipting|Branch
Underwriter (levels 1 to 5)|Referrals, decisions, overrides within authority|Line and region
Product manager|Product configuration, rates, rules (maker)|Product
Product approver|Approve product and rate changes (checker)|Product
Claims handler|FNOL, documents, assessment, payment request|Assigned claims
Claims manager and head|Approvals, reserves, repudiation within authority|Region or line
Investigator|Fraud investigation tasks|Assigned cases
Finance user|Receipts, reconciliation, refunds, payouts|Office or company
Reinsurance user|Treaties, facultative, statements|Company
Compliance user|Regulatory reports, KYC exceptions|Company (read-mostly)
Channel operations|Intermediary onboarding, hierarchy, commission plans|Channel
Call centre agent|Customer view, case logging, service requests|All customers (masked data)
System administrator|Users, roles, masters (with maker-checker)|Company
Auditor|Read-only access with audit trail|Company
External: garage, surveyor, hospital, TPA, advocate|Tasks on assigned claims only|Assigned items
MISP or dealer user|Quote and issue new-vehicle policies within the dealer's float and product list|Own dealership
Co-insurance desk user|Record follower policies, shares and settlements|Company
"""

# Product configuration attribute dictionary (sample rows): product | level | field | data type | mandatory | values or master | validation | stages | prints | used in rating
ATTRIBUTES = r"""
All|Policy|Business type|List|Yes|New, Renewal, Rollover, Portability|Must match product rules|Quote|No|Yes
All|Policy|Policy start date|Date|Yes|-|Within back-date and future-date windows|Quote, endorsement|Yes|Yes
All|Policy|Tenure|List|Yes|Product tenure options|Allowed for product and business type|Quote|Yes|Yes
All|Policy|Office code|List|Yes|Office master|Active office|Quote|Yes|No
All|Policy|Intermediary code|List|Yes (if not direct)|Intermediary master|Licence valid|Quote|Yes|Yes (commission)
All|Party|Customer type|List|Yes|Individual, Corporate|-|Proposal|No|No
All|Party|PAN|Text 10|Conditional|-|PAN format and verification|Proposal|No|No
All|Party|Mobile number|Text 10|Yes|-|Indian mobile format; OTP|Proposal|No|No
All|Party|Pincode|Text 6|Yes|Pincode master|Exists in master|Proposal|Yes|Yes (zone)
All|Party|GSTIN|Text 15|Conditional|-|Format and state code|Proposal|Yes|No
Motor|Risk|Registration number|Text|Yes (except new)|-|State code and format|Quote|Yes|No
Motor|Risk|Make, model, variant|List|Yes|MMV master|Active variant|Quote|Yes|Yes
Motor|Risk|Registration date|Date|Yes|-|Not after today|Quote|Yes|Yes (vehicle age)
Motor|Risk|RTO|List|Yes|RTO master|Not on decline list|Quote|Yes|Yes (zone)
Motor|Risk|Engine and chassis number|Text|Yes|-|Length and pattern|Proposal|Yes|No
Motor|Risk|IDV|Amount|Yes (OD)|Derived|Within allowed band|Quote|Yes|Yes
Motor|Risk|Previous NCB|List|Conditional|0, 20, 25, 35, 45, 50|Verified with industry data|Quote|Yes|Yes
Motor|Risk|Fuel type|List|Yes|Petrol, Diesel, CNG/LPG, Electric, Hybrid|-|Quote|Yes|Yes
Motor|Risk|Financier and agreement type|List|No|Financier master; Hypothecation, Lease, Hire purchase|-|Proposal, endorsement|Yes|No
Motor|Cover|CPA exemption reason|List|Conditional|Reason codes|Mandatory if CPA not chosen for individual|Proposal|No|No
Health|Member|Relationship|List|Yes|Relationship master|Allowed for construct|Quote|Yes|Yes
Health|Member|Date of birth|Date|Yes|-|Entry age rules|Quote|Yes|Yes
Health|Member|Height and weight|Number|Yes|-|BMI range rules|Proposal|No|No
Health|Member|Pre-existing diseases|List (multi)|Conditional|ICD master|Referral and decline lists|Proposal|Yes (exclusions)|Yes (loading)
Health|Policy|Sum insured|List|Yes|Plan options|Cover gates|Quote|Yes|Yes
Health|Policy|Premium payment frequency|List|Yes|Single, annual, half-yearly, quarterly, monthly|Mandate needed for non-annual|Quote|Yes|Yes
Group medical|Policy|Family definition|List|Yes|Definition options|-|Quote|Yes|Yes
Group medical|Member|Employee ID|Text|Yes|-|Unique in group|Member upload|Yes (card)|No
Property|Location|Occupancy|List|Yes|Occupancy master|Not on decline list|Quote|Yes|Yes
Property|Location|Sum insured by head|Amount|Yes|Building, P&M, FFF, stock, others|Total within band|Quote|Yes|Yes
Property|Location|Construction class|List|Yes|Construction master|-|Quote|No|Yes
Property|Location|Earthquake zone|List|Derived|EQ zone master|-|Quote|No|Yes
Property|Policy|Basis of valuation|List|Yes|Reinstatement, Market value|Stock-only forces market value|Quote|Yes|No
Universal Cover|Section|Section sum insured and deductible|Amount|Yes|-|Within quote|Quote|Yes|Yes
"""

# Rating steps: product | step | factor or calculation | source table | note
RATING = r"""
Motor package|1|Determine vehicle age and IDV|Ex-showroom price; IDV depreciation schedule|Allow IDV variation band
Motor package|2|Base OD rate by zone, cubic capacity and vehicle age|OD rate table|Insurer-filed rates
Motor package|3|Base OD premium = IDV x OD rate|-|
Motor package|4|Add electrical, non-electrical accessories and CNG kit premium|Accessory rates|
Motor package|5|Apply loadings and discounts (anti-theft, voluntary deductible, association, own premises)|Discount tables and caps|Order and base configured
Motor package|6|Apply NCB on net OD premium|NCB slabs|Verified with industry data
Motor package|7|Add add-on premiums|Add-on rate tables by vehicle age|Eligibility rules
Motor package|8|Add TP premium by class and slab|Notified TP rate table|Long-term multiplier per notification
Motor package|9|Add CPA, PA passengers and legal liability covers|Cover rates|
Motor package|10|Compute GST and stamp duty; round|Tax and stamp tables|
Retail health|1|Determine member ages, zone and construct|Health zone master|
Retail health|2|Base premium per member or floater from age band and sum insured grid|Base rate grid|
Retail health|3|Add optional cover premiums|Optional cover rate tables|Sum insured gates
Retail health|4|Apply loadings (medical, frequency) and discounts (family, long-term, online, deductible, co-pay)|Loading and discount tables|Caps and order
Retail health|5|Apply tenure factor for multi-year|Tenure factor table|
Retail health|6|Compute tax (check exemption for individual policies) and round|Tax table|
Group medical|1|Determine member count, age profile and family definition|Member data|
Group medical|2|Base rate per person, per family or experience-based|Group rate tables or underwriter input|
Group medical|3|Add buffers, maternity, parents and other cover loadings|Loading tables|
Group medical|4|Apply discounts within authority and compute tax|Discount caps|
Property (fire)|1|Determine occupancy and sum insured by head and location|Occupancy master|
Property (fire)|2|Base premium = sum insured x rate per mille / 1000|Occupancy rate table|
Property (fire)|3|Add earthquake, STFI, RSMD and terrorism premiums separately|Add-on rate tables|Terrorism on its own basis
Property (fire)|4|Apply commercial discounts within caps|Discount caps|
Property (fire)|5|Apply short-period or long-term factor|Short-period scale|
Property (fire)|6|Apply minimum premium; compute tax and round|Minimum premium table|
Universal Cover|1|Enter section rates from the underwriter or reinsurer quote|Underwriter input|Manual rating within authority
Universal Cover|2|Compute section premiums and total; compute tax|-|
Motor fleet|1|Rate each vehicle as an individual motor risk (OD and TP)|Motor rating tables|
Motor fleet|2|Apply fleet discount by fleet size and claims experience|Fleet discount table and caps|Authority applies
Motor fleet|3|Sum vehicle premiums; compute tax and stamp duty|Tax tables|
Travel|1|Determine plan, geography, trip duration band and age band of each traveller|Travel rating masters|
Travel|2|Base premium from the plan rate table (geography x duration x age x sum insured)|Travel rate table|
Travel|3|Add optional cover premiums and family or group discounts|Add-on and discount tables|
Travel|4|Compute GST and round|Tax table|
"""

# Decisions to settle early: area | decision | why it matters | owner
DECISIONS = r"""
Programme|Freeze scope and release plan: which products and modules go live first|All design and testing depend on scope|Sponsor
Product|Publish one product code registry with UIN, variants and tenure matrix|Avoids code clashes across modules|Product, Actuarial, IT
Product|Freeze product memo versions before detailed design|Late memo changes cause rework|Product
Product|Confirm rate files and actuarial sign-off before configuration|Rating defects are the biggest test failure|Appointed Actuary
Product|Agree document templates against filed wordings|Wrong wording is a regulatory breach|Legal, Compliance
Policy|Freeze numbering formats for all document types|Affects GL, IIB, reporting and partners|Operations, Finance
Policy|Agree the rule register with one ID per rule and clear rule types|Duplicate rules cause conflicting outcomes|Underwriting
Policy|Sign the delegation of authority with real limits|Workflow cannot be configured without it|Risk, CUO, Claims head
Policy|Agree refund matrix by cancellation reason|Refund disputes and audit findings|Operations, Finance
Customer|Choose KYC operating model and vendors|Issuance is gated on KYC|Compliance
Customer|Fix de-duplication keys for customers and proposals|Duplicate data harms KYC and fraud control|Operations
Distribution|Agree intermediary data model, hierarchy and upload template|Commission and MIS depend on it|Channel
Distribution|Agree commission structure, caps and approval|Regulatory limits on commission|Finance, Channel
Billing|Agree payment ownership between portal and core|Avoids double payment and reconciliation gaps|IT, Finance
Billing|Agree cash controls and section 64VB exceptions|Regulatory requirement|Finance, Compliance
Billing|Agree float matching rule and minimum balance|Partner issuance depends on it|Finance
Finance|Agree the boundary between core and ERP (GL, bank reconciliation, TDS, GST)|Avoids duplicate or missing functions|Finance, IT
Finance|Agree GL mapping for every accounting event|Books must be complete from day one|Finance
Finance|Confirm tax treatment by product (including individual health exemption)|Tax errors are costly to fix|Tax
Finance|Agree stamp duty process by state|State compliance|Finance
Reinsurance|Load the treaty programme and reinsurer master before go-live|Cessions start on the first policy|RI desk
Reinsurance|Agree interim process for gaps such as catastrophe excess of loss|Avoids unrecorded recoveries|RI desk
Claims|Decide claim status model and customer-facing statuses|Drives workflow, MIS and communication|Claims head
Claims|Approve default reserves per claim type|Affects financial results|Appointed Actuary
Claims|Write the total loss policy note (thresholds and formulas)|High-value decisions|Claims head
Claims|Decide TPA model (API or batch) and scope|Health servicing depends on it|Health ops
Integrations|Publish one integration register with IDs, owners and versions|Single source for scope and testing|IT
Integrations|Sign API contracts and commercials with external parties early|Long lead times|IT, Procurement
Data|Confirm migration scope, history depth and reconciliation sign-off|Migration is a top go-live risk|Operations, Finance
Compliance|Replace generic NFRs with Indian requirements (DPDP, IRDAI cyber, localisation, retention)|Regulatory compliance|CISO, Compliance
Testing|Build the UAT pack with actuarial worked examples and negative tests|Proves rating and rules|Actuarial, QA
Testing|Turn every business rule into at least one test case|Fast and complete test design|QA
Scope|Confirm which baseline items fall outside the fixed-fee scope (motor fleet, CV package, lead-carrier GMC, direct property) and whether to raise change requests|Keeps the workshops inside the agreed commercial scope|Sponsor, delivery lead
Channels|Confirm aggregator, Bima Sugam and OEM specifications and sandbox dates|Release 1 channel dates depend on them|Digital, channel
Travel|Confirm travel plan design (up to three plans), geographies and assistance provider|Release 2 travel build depends on it|Travel product
"""

# Workshop plan: week | workshop | sheets covered | attendees | pre-read requested from NxSure
WORKSHOPS = r"""
Week 1|W1 Kick-off, scope and product catalogue|Read me, Scope, Products, Decisions|Sponsor, product heads, IT, Finance|Product list, UINs, release priorities
Week 1|W1 Customer, KYC and distribution|Requirements (CUS, DIS, ORG), BL tabs filtered on W1|Compliance, channel, operations|KYC policy, intermediary structure, commission policy
Week 2|W2 Motor products, rating and journeys|Requirements (MOT, FLT, RAT, NB, UW, PIN), Rating, Business rules, BL tabs filtered on W2|Motor product, actuarial, underwriting|Product memos, rate files, UW guidelines, IMT and add-on list
Week 2|W2 Channels and partner integrations|Requirements (CHN, POR), Integrations|Digital, channel, IT|Aggregator, Bima Sugam and OEM specifications; MISP list
Week 3|W3 Health products, rating and underwriting|Requirements (RHI, UW), Rating, BL Rating parameters, BL tabs filtered on W3|Health product, actuarial, medical UW|Product memo, rate grids, medical grid, ABHA and tele-medical providers
Week 3|W3 Group medical and travel|Requirements (GHI, TRV, CTR), BL tabs filtered on W3|Health product, travel product, co-insurance desk|Leader statements, travel plan design, assistance provider
Week 3|W3 Property and commercial|Requirements (PRP, UCV, COI), BL tabs filtered on W3, file 11 commercial lines reference|Commercial UW, co-insurance desk|Follower mandate, leader file formats
Week 4|W4 Servicing: endorsement, renewal, cancellation|Journeys (J05 to J07), Requirements (END, REN, CAN), BL Endorsement types|Operations, product|Endorsement catalogue, refund policy
Week 4|W4 Claims|Journeys (J08 to J10), Requirements (CLM, CMO, CHE, CPR, CTR), Authority matrix, BL tabs filtered on W4|Claims heads, TPA lead|Claims manuals, DoA, reserve policy, surveyor panel
Week 5|W5 Billing, collections, co-insurance and commission|Journeys (J11, J13), Requirements (COL, PAY, COI, COM), BL tabs filtered on W5|Finance, channel|Payment modes, bank set-up, commission rules
Week 5|W5 Accounting, tax and reinsurance|Accounting, Requirements (ACC, TAX, RI), BL Accounting|Finance, tax, RI desk|Chart of accounts, treaty programme
Week 6|W6 Integrations, portals, documents and reports|Integrations, Documents, Reports, Requirements (INT, DOC, MIS), BL Integrations and Reports|IT, digital, compliance|System landscape, document inventory, report list
Week 6|W6 Non-functional and sign-off|Requirements (NFR, MIG, FRD), Roles, Decisions|CISO, IT, operations|Security policy, volumes, master data files
"""
