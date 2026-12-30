# Commercial lines market reference for India (NxSure pack, file 11).
# Generic Indian market practice. Product, rate and limit details differ by insurer (products are filed under
# IRDAI "use and file"). Confidence tags: [certain] confirmed in a regulation or standard wording;
# [likely] common market practice confirmed in several insurers' documents; [guessing] indicative only.
# Indicative premiums are illustrative ranges for scoping, never quotes.

# Product catalogue: line | product | who buys | core cover | key add-ons and extensions | key exclusions |
# sum insured or limit basis | premium basis | main rating factors | indicative premium (illustrative) |
# deductible or excess | policy period | regulation or standard wording | confidence
PRODUCTS = r"""
Property|Bharat Griha Raksha (dwelling)|Home owners and tenants; often bundled with home loans|Building and general contents against fire and allied perils, natural catastrophe, terrorism (standard cover)|Jewellery and valuables, curios, personal accident, public liability (insurer add-ons)|War, nuclear, wilful act, pollution unless from insured peril, wear and tear|Building at reinstatement (cost of construction); contents automatic up to a set share of building sum insured or declared value|Per mille on sum insured|Construction, location, term; flat rate tables common|About 0.1 to 0.3 per mille a year [guessing]|Nil for standard cover [likely]|1 to 10 years (long-term allowed)|IRDAI standard product (mandatory from 1 Apr 2021); IRDAI Master Circular on General Insurance Business 2024|[likely]
Property|Bharat Sookshma Udyam Suraksha (BSUS)|Micro enterprises with total insurable value at all locations up to Rs 5 crore|Fire and allied perils, natural catastrophe, terrorism for building, plant and machinery, furniture, stocks; in-built covers (additions 15%, money Rs 50,000, documents Rs 50,000, data Rs 5 lakh, personal effects, start-up costs Rs 1 lakh, professional fees 5% of claim, debris 2% of claim, municipal regulations)|Burglary and theft, business interruption, plate glass, electronic equipment, money in transit (insurer add-ons)|War, nuclear, wilful act, pollution, bullion and precious stones unless declared, consequential loss unless add-on|Reinstatement value (market value for stocks); underinsurance waived up to 15%|Per mille on sum insured|Occupancy, construction, location, sum insured band|About 0.3 to 1.0 per mille [guessing]|Fixed amount per claim, e.g. Rs 5,000 (insurer-specific) [likely]|1 year|IRDAI standard product; standard wording|[likely]
Property|Bharat Laghu Udyam Suraksha (BLUS)|Small enterprises with total insurable value above Rs 5 crore up to Rs 50 crore|As BSUS with the same in-built covers; additions up to 15% of item sum insured|As BSUS|As BSUS|Reinstatement value (market value for stocks); underinsurance waived up to 15%|Per mille on sum insured|Occupancy, construction, location, fire protection, claims history|About 0.3 to 1.2 per mille [guessing]|5% of each claim, minimum Rs 10,000; terrorism excess per its clause [certain]|1 year|IRDAI standard product; standard wording|[certain]
Property|Standard Fire and Special Perils (SFSP)|Businesses above the standard product bands (above Rs 50 crore) and any risk not eligible for BSUS or BLUS|Named perils: fire, lightning, explosion or implosion, aircraft damage, riot, strike and malicious damage, storm, cyclone, typhoon, tempest, hurricane, tornado, flood and inundation (STFI), impact damage, subsidence and landslide, bursting of tanks and pipes, missile testing, leakage from sprinklers, bush fire|Earthquake (fire and shock), terrorism, spontaneous combustion, forest fire, architects' fees, removal of debris, omission to insure additions, start-up expenses, escalation, loss of rent, alternative accommodation, temporary removal of stock, deterioration of stock in cold storage, local authority clause|War, nuclear, wilful act, theft (unless burglary add-on), electrical breakdown of the machine itself, consequential loss, pollution not from an insured peril|Reinstatement or market value; declared value per item and location; floater and declaration variants|Per mille on sum insured; separate rate for STFI, earthquake and terrorism|Occupancy (risk code), construction, fire protection, earthquake zone, location and cluster, claims experience, sum insured|Fire 0.2 to 2.0 per mille by occupancy; STFI and earthquake added by zone [guessing]|Tiered by sum insured per location, e.g. above Rs 10 crore to Rs 100 crore: 5% of claim, minimum Rs 25,000; higher minimums for larger and industrial risks [likely]|1 year (longer by agreement)|De-tariffed wording; IRDAI Master Circular 2024 (use and file)|[likely]
Property|Fire floater and declaration policies|Businesses with stock that moves between locations or varies through the year|SFSP cover on stock across listed locations (floater) or on monthly declared values (declaration)|As SFSP|As SFSP|Floater: one sum insured over listed locations; declaration: maximum value with monthly declarations and year-end adjustment|Per mille; floater loading on the highest location rate|As SFSP; floater loading; declaration adjustment|As SFSP plus floater loading [guessing]|As SFSP|1 year|De-tariffed wording; insurer filed product|[likely]
Property|Industrial All Risks (IAR)|Large manufacturing and infrastructure risks, usually above a high sum insured threshold|All risks of physical loss or damage (wider than named perils), machinery breakdown and business interruption in one policy|Terrorism, extra expenses, contingent business interruption, transit|War, nuclear, wear and tear, gradual deterioration, faulty design (often limited), cyber|Reinstatement value for material damage; gross profit for business interruption|Rate on total sum insured; often led with reinsurer support|Industry, protection, loss history, PML, business interruption period, natural catastrophe exposure|Risk-rated; usually reinsurer-led [guessing]|Separate deductibles for material damage, machinery breakdown (amount) and business interruption (days) [likely]|1 year|Insurer filed product (use and file)|[likely]
Property|Business interruption (Fire loss of profit, FLOP)|Businesses that would lose profit after a fire or allied peril|Loss of gross profit, increased cost of working and standing charges after an insured fire loss|Customers' and suppliers' extension, public utilities, auditors' fees|Loss not caused by an insured material damage loss; first days as time excess|Gross profit (or gross revenue) for the indemnity period (for example 3 to 24 months)|Rate linked to the fire rate of the premises|Indemnity period, fire rate, extensions|Linked to fire rate, loaded by indemnity period [guessing]|Time excess, e.g. 7 or 14 days [likely]|1 year|De-tariffed wording; insurer filed product|[likely]
Property|Burglary and housebreaking|Shops, offices, warehouses, factories|Theft after forcible and violent entry, damage to premises, stocks and contents|Riot and strike extension, theft by employees (limited), first-loss basis|Theft without forcible entry, employee dishonesty, shoplifting, stock shortages found at stock-taking|Full value or first-loss sum insured|Per mille on sum insured|Occupancy, location, security (guards, alarms, safes), stock value|About 0.5 to 2 per mille [guessing]|Per claim amount set by insurer [likely]|1 year|Insurer filed product|[likely]
Property|Money insurance|Businesses that carry or hold cash|Money in transit between bank and premises, in safe or strong room, at counters|Disbursement of wages, cash with employees|Shortages from error, money in unattended vehicles, losses not reported promptly|Annual carrying (transit) plus limit per transit and in safe|Per mille on annual carrying plus rate on safe limit|Annual carrying, limit per transit, distance, security|Low per mille on annual carrying [guessing]|Per claim amount set by insurer [likely]|1 year|Insurer filed product|[likely]
Property|Fidelity guarantee|Employers handling money and goods|Loss from fraud or dishonesty of named employees or positions|Blanket cover for all employees|Losses found after the discovery period, losses from unnamed persons (named policy)|Guarantee amount per employee or blanket limit|Percentage of guarantee amount|Number of employees, position, internal controls|Small percentage of guarantee [guessing]|Per claim amount set by insurer [likely]|1 year|Insurer filed product|[likely]
Property|Plate glass and neon sign|Shops and commercial premises|Accidental breakage of fixed glass; damage to neon or glow signs|Frames and fittings, temporary boarding|Breakage during fixing or removal, scratching|Replacement value|Rate on sum insured|Glass type, location|Rate on sum insured [guessing]|Per claim amount [likely]|1 year|Insurer filed product|[likely]
Package|Shopkeeper's or office package|Small shops and offices|Sections: fire and allied perils, burglary, money, plate glass, electronic equipment, public liability, personal accident, fidelity (insured picks sections)|Section-wise options|Section-wise exclusions|Sum insured per section|Sum of section premiums, often with a package discount|Section factors as for standalone products|Section premiums less package discount [guessing]|Section-wise excess|1 year|Insurer filed product; property section must respect standard product rules where applicable|[likely]
Package|MSME or SME package|Small and medium enterprises|Property (standard product), business interruption, burglary, money, liability and employee covers in one schedule|Cyber, product liability, marine inland transit|Section-wise|Section-wise|Sum of sections|Section factors|Section premiums [guessing]|Section-wise|1 year|Insurer filed product|[likely]
Engineering|Contractor's All Risks (CAR)|Contractors and project owners for civil works|Section I material damage to contract works from any accidental cause during construction; Section II third-party liability at site|Maintenance period cover, contractor's plant, surrounding property, escalation, express freight, owner's surrounding property, debris removal|Faulty design, wear and tear, penalties and delay, mechanical breakdown of plant, war and nuclear; TPL usually not during extended maintenance|Completed contract value (project sum insured); TPL limit|Rate on contract value for the construction period|Type of works, project duration, natural catastrophe exposure (Act of God perils), soil, contractor's experience|About 0.1% to 0.5% of contract value for the period [guessing]|Higher deductible for Act of God perils; separate deductible for other losses and for TPL property damage [likely]|Construction period plus maintenance period|De-notified tariff wording; insurer filed product|[likely]
Engineering|Erection All Risks (EAR)|Project owners and contractors erecting plant and machinery|Material damage during erection, storage and testing; third-party liability|Testing and commissioning, maintenance, escalation, owner's surrounding property|Faulty design (limited), wear and tear, loss during testing beyond the agreed period, war and nuclear|Full erected value of plant and machinery|Rate on erected value for the erection period|Plant type, testing period, location, natural catastrophe, contractor|Risk-rated on erected value [guessing]|Separate deductibles for Act of God, testing and other losses [likely]|Erection period plus testing and maintenance|De-notified tariff wording; insurer filed product|[likely]
Engineering|Advance loss of profit (ALOP or delay in start-up)|Project owners with financed projects|Loss of gross profit from delay in project start caused by a loss insured under CAR or EAR|Debt service extension|Delay not caused by an insured material loss|Expected gross profit or debt service for the indemnity period|Rate linked to CAR or EAR rate|Indemnity period, project critical path|Linked to CAR or EAR [guessing]|Time excess in days [likely]|Project period|Insurer filed product, usually reinsurer-supported|[likely]
Engineering|Contractor's plant and machinery (CPM)|Contractors owning cranes, earth movers and site equipment|Accidental damage to plant on site, including during use|Third-party liability extension, transit between sites|Mechanical or electrical breakdown, wear and tear, loss while on road (covered under motor)|New replacement value of each machine|Rate on sum insured|Machine type, age, use|Rate on replacement value [guessing]|Per claim percentage and minimum amount [likely]|1 year|Insurer filed product|[likely]
Engineering|Machinery breakdown (MB)|Factories, power plants, hotels, hospitals|Sudden and unforeseen physical damage to machinery from mechanical or electrical breakdown|Express freight, airfreight, owner's surrounding property, escalation|Wear and tear, gradual deterioration, loss covered under fire, consumables|New replacement value per machine or schedule|Rate per machine type on sum insured|Machine class, age, maintenance contract, load|Rate per machine class [guessing]|Per claim minimum amount, often by machine value [likely]|1 year|De-notified tariff wording; insurer filed product|[likely]
Engineering|Machinery loss of profit (MLOP)|Businesses dependent on key machines|Loss of gross profit after an insured machinery breakdown|Increased cost of working|Loss not caused by an insured MB loss|Gross profit for the indemnity period|Rate linked to MB rate|Indemnity period, critical machines|Linked to MB [guessing]|Time excess in days [likely]|1 year|Insurer filed product|[likely]
Engineering|Boiler and pressure plant|Factories with boilers and pressure vessels|Explosion or collapse of boilers and pressure plant, damage to own and surrounding property, third-party liability|Surrounding property, liability|Wear and tear, gradual deterioration, failure to meet statutory inspection|Replacement value of boiler and plant|Rate per unit or on sum insured|Boiler type, pressure, inspection status|Rate per unit [guessing]|Per claim amount [likely]|1 year|Insurer filed product; statutory boiler inspection applies|[likely]
Engineering|Electronic equipment insurance (EEI)|Offices, hospitals, IT and media firms|All risks to computers, medical and electronic equipment; data media and increased cost of working sections|Portable equipment away from premises, data restoration|Wear and tear, failures covered by maintenance contract, virus losses (unless added)|New replacement value per item|Rate on sum insured|Equipment type, maintenance contract, portability|Rate on replacement value [guessing]|Per claim percentage and minimum amount [likely]|1 year|Insurer filed product|[likely]
Engineering|Deterioration of stock (cold storage)|Cold storages, food and pharma businesses|Spoilage of refrigerated stock after breakdown of the refrigeration plant|Power failure extension|Spoilage not caused by plant breakdown, wrong temperature setting|Value of stock in cold storage|Rate on sum insured|Plant age, stock type, standby arrangements|Rate on stock value [guessing]|Per claim amount [likely]|1 year|Insurer filed product|[likely]
Marine|Marine cargo (import and export)|Importers, exporters, traders|Loss or damage to goods in transit by sea, air, rail or road under Institute Cargo Clauses A (all risks), B or C (named perils), with war and strike clauses|War and SRCC clauses, inland transit at origin or destination, theft, pilferage and non-delivery, rejection, delay (limited)|Wilful misconduct, ordinary leakage and wear, insufficient packing, inherent vice, delay, insolvency of carrier (where aware), nuclear|Invoice value plus freight and usually 10% (CIF plus 10%)|Rate on sum insured per transit, or on annual turnover under an open or sales-turnover policy|Commodity, packing, voyage, conveyance, ICC A, B or C, claims ratio|About 0.05% to 0.5% of sum insured per transit [guessing]|Excess per claim, often a percentage of sum insured or a fixed amount by commodity [likely]|Per transit, or 1 year for open policies|Institute Cargo Clauses (2009 and 1982); Marine Insurance Act 1963|[likely]
Marine|Inland transit (rail, road, air)|Manufacturers and traders moving goods within India|Goods in transit within India under Inland Transit Clauses A (all risks) or B (basic perils)|Theft and non-delivery, SRCC, loading and unloading, storage in transit|Wilful misconduct, inherent vice, insufficient packing, delay|Invoice value of goods|Rate on sum insured per transit or on annual turnover|Commodity, conveyance, distance, packing, ITC A or B|Low per mille per transit [guessing]|Excess per claim [likely]|Per transit or 1 year|Inland Transit Clauses; Marine Insurance Act 1963|[likely]
Marine|Open cover and sales turnover policy (STOP)|Regular shippers|Automatic cover for all transits within agreed limits; declarations or certificates per shipment; sales turnover policy covers all dispatches against annual turnover|As cargo|As cargo|Estimated annual turnover; limit per conveyance and per location|Deposit premium on estimated turnover; adjusted at year end on actual|Turnover, commodity mix, transit mix, claims ratio|Rate on turnover [guessing]|As cargo [likely]|1 year|Marine Insurance Act 1963|[likely]
Marine|Marine hull and machinery|Ship owners and operators, fishing vessel owners|Physical loss or damage to the vessel and machinery; collision liability (usually three-fourths)|War and strikes, increased value, loss of hire, protection and indemnity (usually through P&I clubs)|Wear and tear, unseaworthiness known to the owner, wilful misconduct|Agreed value of the vessel|Rate on agreed value|Vessel type, age, classification, trading area, claims history|Risk-rated on agreed value [guessing]|Deductible per claim, often fixed amount by vessel size [likely]|1 year or voyage|Institute Time Clauses (Hulls); Marine Insurance Act 1963|[likely]
Liability|Public liability under the Public Liability Insurance Act 1991 (statutory)|Owners handling hazardous substances listed under the Act|No-fault immediate relief to third parties affected by an accident while handling hazardous substances|None (statutory limits)|Liability above statutory relief, own employees (covered under employee compensation)|Limit of indemnity per accident and per year as per the Act and Rules; linked to paid-up capital|Premium on limit; the insured also pays an equal amount to the Environment Relief Fund|Paid-up capital, limit, hazardous substance quantity, turnover|Statutory; plus equal Environment Relief Fund contribution [certain]|Nil (no-fault relief)|1 year|Public Liability Insurance Act 1991 and Rules (as amended); limits raised in recent amendments - confirm current values|[certain]
Liability|Public liability (industrial and non-industrial)|Factories, hotels, malls, hospitals, schools, offices|Legal liability for third-party bodily injury and property damage on or from the premises, with defence costs|Act of God, pollution (sudden and accidental), food and beverage liability|Contractual liability, own employees, products (separate cover), professional errors, gradual pollution|Limit of indemnity any one accident (AOA) and any one year (AOY), often at 1:1 to 1:4|Premium on limit, by activity and turnover|Occupancy, turnover, limit, AOA to AOY ratio, claims history|Small percentage of the limit [guessing]|Per claim excess for property damage [likely]|1 year|Insurer filed product|[likely]
Liability|Product liability|Manufacturers, importers, distributors|Legal liability for injury or damage caused by products sold|Worldwide jurisdiction, recall (separate), vendor's endorsement|Recall costs, product guarantee, deliberate defects, contractual liability|Limit AOA and AOY; territory and jurisdiction|Premium on turnover by product and territory|Product risk, turnover, export share (USA and Canada loaded), claims-made or occurrence|Rate on turnover, loaded for exports [guessing]|Per claim excess [likely]|1 year; usually claims-made with a retroactive date|Insurer filed product|[likely]
Liability|Commercial general liability (CGL)|Mid and large corporates, MNC subsidiaries|Premises, operations and products liability in one policy, with defence costs|Contractual liability (limited), non-owned auto, medical payments|Professional liability, pollution (gradual), employees, cyber|Limit AOA and AOY|Premium on turnover or limit|Industry, turnover, limits, territory|Risk-rated [guessing]|Per claim excess [likely]|1 year; occurrence or claims-made|Insurer filed product|[likely]
Liability|Professional indemnity (PI) or errors and omissions|Doctors, hospitals, lawyers, architects, IT firms, consultants|Legal liability for negligence in professional services, defence costs|Loss of documents, libel and slander, extended reporting period|Fraud or dishonesty, fines and penalties, contractual guarantees, bodily injury (for non-medical PI)|Limit AOA and AOY|Premium on limit, by profession and turnover|Profession, turnover, limit, claims history, retroactive date|Small percentage of limit [guessing]|Per claim excess [likely]|1 year; claims-made with retroactive date|Insurer filed product; medical PI common for clinical establishments|[likely]
Liability|Directors' and officers' liability (D&O)|Listed and private companies, start-ups with investors|Personal liability of directors and officers for wrongful acts (Side A), company reimbursement (Side B), entity securities claims (Side C); defence costs|Investigation costs, outside directorships, run-off cover, pollution defence|Fraud and dishonesty (on final adjudication), bodily injury and property damage, prior and pending litigation, fines that cannot be insured by law|Aggregate limit for the policy period|Premium on limit|Company size, listing status, financials, industry, sector regulatory exposure, claims history|Risk-rated on limit [guessing]|Retention for Side B and C; usually nil for Side A [likely]|1 year; claims-made|Insurer filed product; Companies Act 2013 section 197 allows the company to pay premium|[likely]
Liability|Cyber insurance (commercial)|Companies holding personal data or relying on IT|First party: incident response, forensic, data restoration, business interruption, ransomware (where offered), regulatory defence; third party: privacy and network security liability|Social engineering fraud, media liability, dependent business interruption|Prior known incidents, infrastructure failure, war and state-sponsored attacks, fines not insurable by law, betterment|Aggregate limit with sub-limits per cover|Premium on limit|Revenue, data volume, sector, security controls, claims history|Risk-rated on limit [guessing]|Retention (amount) and waiting period for business interruption [likely]|1 year; claims-made|IRDAI working group guidance on cyber insurance product structure; DPDP Act 2023 drives demand|[likely]
Liability|Employees' compensation (workmen's compensation)|Employers of workers covered by the Employees' Compensation Act|Employer's statutory liability for death or injury of workers from accident or occupational disease in the course of employment; medical expenses (optional)|Medical expenses, occupational diseases, contractors' workers|Injury from intoxication or wilful disobedience, war|Estimated annual wages by category of worker|Rate on wages by occupation; adjusted at year end on actual wages|Occupation class, number of workers, wages, location|Rate on wages, higher for hazardous work [guessing]|Nil (statutory compensation)|1 year|Code on Social Security 2020, which repeals the Employees' Compensation Act 1923 with saving provisions - confirm commencement|[likely]
Liability|Carriers' legal liability|Transporters and logistics firms|Legal liability of the carrier for loss or damage to goods carried|Loading and unloading|Contractual liability above law, delay, wilful misconduct|Limit per consignment and per year|Premium on turnover or limit|Goods carried, routes, turnover|Rate on turnover [guessing]|Per claim excess [likely]|1 year|Carriage by Road Act 2007; insurer filed product|[likely]
Financial lines|Trade credit insurance|Sellers selling on credit, banks and factoring companies|Non-payment by approved buyers due to insolvency or protracted default (commercial risk); political risk for overseas buyers|Pre-shipment risk, political risk|Disputed debts, buyers without an approved limit, reverse factoring, financial guarantees|Credit limit per buyer; maximum indemnity limit per policy|Rate on insured turnover|Buyer quality, industry, credit period, loss history|Fraction of insured turnover [guessing]|Insured's share of loss (for example 10% to 20%) and first-loss deductible [likely]|1 year|IRDAI (Trade Credit Insurance) Guidelines 2021 (as amended)|[certain]
Financial lines|Surety insurance (bonds)|Infrastructure contractors working for government and private employers|Bid bond, performance bond, advance payment bond, retention money bond, customs bond, court bond; insurer pays the beneficiary on valid invocation and recovers from the contractor|Indemnity from contractor and promoters, collateral|Bonds not linked to a specific project, financial guarantees outside the guidelines|Bond amount per contract (30% contract-value cap removed in 2023)|Premium on bond amount by bond type and tenure|Contractor's financial strength, project, bond type, tenure, collateral|Percentage of bond amount a year [guessing]|Not applicable; recovery from contractor|Bond term|IRDAI (Surety Insurance Contracts) Guidelines 2022 as amended in 2023; surety premium capped at 10% of GWP up to Rs 500 crore (lifted for monoline insurers); solvency 1.5 times the control level (cut from 1.875 in 2023) - confirm current text|[certain]
Employee benefits|Group personal accident|Employers, associations|Death and disablement from accidents for members; weekly benefit for temporary disablement|Medical expenses, education benefit, repatriation|Self-injury, intoxication, war, hazardous sports unless covered|Sum insured per member (fixed or multiple of salary)|Rate per mille on sum insured by occupation class|Occupation class, group size, benefits chosen|Low per mille on sum insured [guessing]|Nil for death; waiting days for weekly benefit [likely]|1 year|Insurer filed product|[likely]
Employee benefits|Individual personal accident|Individuals, often sold with motor, health or bank accounts|Accidental death 100% of sum insured; permanent total disablement 100%; permanent partial disablement by table; temporary total disablement weekly benefit (1% of sum insured a week, capped, up to 104 weeks)|Education benefit, accident hospitalisation, carriage of mortal remains, cumulative bonus|Self-injury, intoxication, criminal acts, war, hazardous sports unless covered|Sum insured, often capped at 120 times monthly income|Per mille on sum insured by occupation group and benefit table|Occupation risk group, benefit table, age, family construct|Low per mille on sum insured [guessing]|Nil for death; waiting weeks for weekly benefit [likely]|1 year|Insurer filed product|[certain]
"""

# Coverage detail for key products: product | cover | type (base, in-built, add-on, section) | limit or basis | note
COVERAGE = r"""
BSUS and BLUS|Fire, lightning, explosion or implosion|Base|Sum insured|[certain]
BSUS and BLUS|Storm, cyclone, flood, inundation (STFI)|Base|Sum insured|Natural catastrophe is part of the standard cover [certain]
BSUS and BLUS|Earthquake, subsidence, landslide, rockslide|Base|Sum insured|[certain]
BSUS and BLUS|Bush or forest fire|Base|Sum insured|[certain]
BSUS and BLUS|Riot, strike, malicious damage|Base|Sum insured|[certain]
BSUS and BLUS|Terrorism|Base|Sum insured; excess as per terrorism clause|[certain]
BSUS and BLUS|Impact damage, missile testing, bursting of tanks and pipes, leakage from sprinklers|Base|Sum insured|[certain]
BSUS and BLUS|Additions, alterations, extensions|In-built|Up to 15% of item sum insured (not stocks)|[certain]
BSUS and BLUS|Money in premises|In-built|Up to Rs 50,000|Shown in insurer prospectus [likely]
BSUS and BLUS|Documents, manuscripts, business books|In-built|Up to Rs 50,000|[likely]
BSUS and BLUS|Computer programs, information and data|In-built|Up to Rs 5 lakh|[likely]
BSUS and BLUS|Personal effects of employees and visitors|In-built|Rs 15,000 per person, up to 20 persons|[likely]
BSUS and BLUS|Start-up expenses|In-built|Up to Rs 1 lakh|[likely]
BSUS and BLUS|Professional fees|In-built|Up to 5% of claim|[likely]
BSUS and BLUS|Removal of debris|In-built|Up to 2% of claim|[likely]
BSUS and BLUS|Costs from municipal regulations|In-built|Additional reconstruction cost|[likely]
BSUS and BLUS|Underinsurance waiver|Condition|Up to 15% underinsurance waived|[certain]
BSUS and BLUS|Burglary and theft, business interruption, plate glass, electronic equipment, money in transit|Add-on|As filed by insurer|[likely]
SFSP|Fire, lightning, explosion or implosion, aircraft damage|Base|Sum insured|[likely]
SFSP|Riot, strike, malicious damage (RSMD)|Base|Sum insured|[likely]
SFSP|Storm, cyclone, typhoon, tempest, hurricane, tornado, flood, inundation (STFI)|Base (can be deleted for some risks)|Sum insured|[likely]
SFSP|Impact damage, subsidence and landslide, bursting of tanks and pipes, missile testing, leakage from sprinklers, bush fire|Base|Sum insured|[likely]
SFSP|Earthquake (fire and shock)|Add-on|Sum insured; rated by earthquake zone|[likely]
SFSP|Terrorism|Add-on|Sum insured; rated as per terrorism pool|Indian Market Terrorism Risk Insurance Pool, administered by GIC Re [certain]
SFSP|Architects' and surveyors' fees|Add-on|Percentage of claim|[likely]
SFSP|Removal of debris|Add-on|Percentage of claim|[likely]
SFSP|Spontaneous combustion|Add-on|Sum insured|[likely]
SFSP|Omission to insure additions and alterations|Add-on|Percentage of sum insured|[likely]
SFSP|Escalation|Add-on|Percentage of sum insured|[likely]
SFSP|Loss of rent and rent for alternative accommodation|Add-on|Months of rent|[likely]
SFSP|Temporary removal of stock|Add-on|Percentage of stock sum insured|[likely]
SFSP|Deterioration of stock in cold storage (from insured peril)|Add-on|Stock sum insured|[likely]
Marine cargo|ICC A - all risks of loss or damage (subject to exclusions)|Clause|Sum insured per transit|[certain]
Marine cargo|ICC B - fire, explosion, stranding, sinking, collision, earthquake, lightning, washing overboard, entry of water, total loss of package in loading|Clause|Sum insured|[certain]
Marine cargo|ICC C - fire, explosion, stranding, sinking, collision, jettison, general average sacrifice|Clause|Sum insured|[certain]
Marine cargo|General average and salvage charges|All clauses|As adjusted under contract of carriage|[certain]
Marine cargo|War and strikes, riots and civil commotion (SRCC)|Add-on clauses|Sum insured|[certain]
Marine cargo|Theft, pilferage and non-delivery|Add-on (under B and C)|Sum insured|[likely]
CAR and EAR|Material damage to contract works|Section I|Contract value|[likely]
CAR and EAR|Third-party liability at site|Section II|Limit of indemnity|[likely]
CAR and EAR|Contractor's plant and machinery|Extension|Replacement value|[likely]
CAR and EAR|Maintenance period (visits or extended)|Extension|As per contract|[likely]
CAR and EAR|Removal of debris, express freight, escalation, owner's surrounding property|Extension|Sub-limits|[likely]
D&O|Side A - directors' personal loss not indemnified by company|Insuring clause|Aggregate limit|[likely]
D&O|Side B - company reimbursement of directors|Insuring clause|Aggregate limit; retention|[likely]
D&O|Side C - entity cover (securities claims)|Insuring clause|Aggregate limit; retention|[likely]
Cyber|Incident response, forensic, notification, data restoration|First party|Sub-limits|[likely]
Cyber|Business interruption from a network event|First party|Sub-limit; waiting period|[likely]
Cyber|Privacy and network security liability|Third party|Limit|[likely]
Cyber|Regulatory defence (and fines where insurable)|Third party|Sub-limit|[likely]
"""

# Rating parameters for configuration: product | factor | type | values or bands | note
RATING = r"""
SFSP|Occupancy (risk code)|Base rate table|Occupancy list with per mille rate per occupancy|Largest driver of fire premium
SFSP|Construction class|Loading or discount|Class 1 (non-combustible) to class 4|
SFSP|Fire protection|Discount|Sprinklers, hydrants, extinguishers, fire brigade distance|
SFSP|STFI|Separate rate|Per mille by occupancy group and location|Can be deleted for some risks
SFSP|Earthquake zone|Separate rate|Zone I to V (or IV to V high), per mille by zone and occupancy group|
SFSP|Terrorism|Separate rate|Per mille by risk type (industrial, non-industrial, residential) and sum insured band|As per terrorism pool rates
SFSP|Sum insured band|Deductible and referral|Up to 10 crore, 10 to 100 crore, 100 to 1,500 crore, above 1,500 crore per location|Drives excess and underwriting authority
SFSP|Policy period|Short-period or long-term factor|Short-period scale; long-term only where filed|
SFSP|Claims experience|Loading or discount|Loss ratio over 3 to 5 years|Within authority
BSUS and BLUS|Occupancy and location|Base rate table|Simplified rate table|Standard product
BSUS and BLUS|Total insurable value|Product selection|Up to 5 crore = BSUS; above 5 to 50 crore = BLUS; above 50 crore = SFSP|Applies across all locations [certain]
Business interruption|Indemnity period|Loading|3 to 24 months|Longer period, higher rate
Business interruption|Fire rate of premises|Base|Linked to SFSP rate|
Burglary|Occupancy and stock type|Base rate|Rate table by trade|
Burglary|Security|Discount|Guards, alarms, CCTV, safes|
Marine cargo|Commodity|Base rate|Commodity groups (general, fragile, hazardous, perishable)|
Marine cargo|Clause|Factor|ICC A, B or C; ITC A or B|A highest
Marine cargo|Voyage and conveyance|Factor|Sea, air, rail, road; route; containerised or not|
Marine cargo|Packing|Factor|Standard or special|
Marine cargo|Sum insured basis|Rule|CIF plus 10% (or as agreed)|
Marine open and STOP|Annual turnover|Base|Estimated annual sales or purchases|Deposit premium, adjusted at year end
CAR and EAR|Type of works|Base rate|Buildings, roads, bridges, tunnels, dams, pipelines, plants|
CAR and EAR|Project duration|Factor|Construction months; maintenance months|
CAR and EAR|Act of God exposure|Loading and deductible|Flood, earthquake, cyclone zones|
Machinery breakdown|Machine class|Base rate|Rate per class (for example motors, turbines, compressors, presses)|
Machinery breakdown|Maintenance contract|Discount|Yes or no|
Public liability|Occupancy or activity|Base|Industrial or non-industrial; activity class|
Public liability|Limit and AOA to AOY ratio|Factor|1:1 to 1:4|
Public liability|Turnover|Base|Annual turnover|
Product liability|Territory and jurisdiction|Loading|India only, worldwide excluding USA and Canada, worldwide|USA and Canada heavily loaded
D&O|Company profile|Base|Listed or unlisted; market capitalisation or turnover; sector|
D&O|Limit|Base|Aggregate limit options|
Cyber|Revenue and data volume|Base|Turnover band; records held|
Cyber|Security controls|Loading or discount|MFA, backups, endpoint detection, incident plan|Often from a questionnaire
Employees' compensation|Occupation class|Base rate|Rate on wages by class|
Employees' compensation|Wages and headcount|Base|Estimated annual wages|Adjusted at year end
Trade credit|Buyer portfolio|Base|Buyer credit ratings, country, industry|
Trade credit|Insured's share|Factor|For example 10% to 20% retained|
Surety|Bond type and tenure|Base|Bid, performance, advance payment, retention, customs, court; months|
Surety|Contractor strength|Factor|Financials, track record, collateral|
Group personal accident|Occupation class|Base rate|Class I to III|
"""

# Underwriting and business rules: product | stage | rule | action | note
RULES = r"""
Property|Quote|Total insurable value at all locations decides the product: up to Rs 5 crore BSUS, above Rs 5 crore to Rs 50 crore BLUS, above Rs 50 crore SFSP|Select product automatically|Standard product eligibility [certain]
Property|Quote|Stock-only risk|Force market value basis|[likely]
Property|Quote|Sum insured per location above the inspection threshold|Request risk inspection|Threshold set by insurer
Property|Quote|Hazardous occupancy (for example chemicals, fireworks, cotton)|Refer to underwriter|
Property|Quote|PML or accumulation above treaty capacity|Refer to reinsurance desk for facultative|
Property|Claim|Sum insured below 85% of value (BSUS and BLUS)|Apply average beyond the 15% waiver|[certain]
Property|Issuance|Premium not received|Block risk start (cash before cover)|Insurance Act 1938 section 64VB [certain]
Business interruption|Quote|No material damage policy for the same premises|Block|BI needs an underlying MD cover
Marine cargo|Quote|Commodity on the restricted list (for example livestock, bullion, perishables without refrigeration)|Refer|
Marine cargo|Issuance|Certificate under open policy after sailing date|Refer or block|Prevents insuring known losses
Marine open|Renewal|Actual turnover differs from estimate|Adjust premium at year end|
CAR and EAR|Quote|Project period beyond the standard period|Refer|
CAR and EAR|Endorsement|Extension of construction period|Charge extra premium on time extension|
Liability (claims-made)|Quote|Retroactive date required|Capture retroactive date; continuity check on renewal|PI, D&O, cyber, product liability
Liability (claims-made)|Cancellation|Policy not renewed|Offer extended reporting period where filed|
PLI Act|Issuance|Statutory policy|Collect Environment Relief Fund contribution equal to premium and remit|[certain]
Employees' compensation|Renewal|Actual wages differ from estimate|Adjust premium on wage declaration|
Trade credit|Quote|Buyer without approved credit limit|No cover for that buyer|IRDAI guidelines [certain]
Trade credit|Quote|Reverse factoring or financial guarantee requested|Block|IRDAI guidelines [certain]
Surety|Quote|Board-approved surety underwriting policy not in place|Block product|IRDAI guidelines [certain]
Surety|Portfolio|Surety premium above 10% of GWP (or Rs 500 crore) for a non-monoline insurer|Block new bonds|IRDAI guidelines as amended [likely]
Surety|Claim|Invocation received|Pay within the bond terms and start recovery from contractor|
Co-insurance|Quote|Follower share and leader share do not total 100%|Block|Applies to all commercial lines
"""

# Deductibles and limits: product | deductible or excess | basis | confidence
DEDUCTIBLES = r"""
BLUS|5% of each claim, minimum Rs 10,000|Per claim; terrorism as per clause|[certain]
BSUS|Fixed amount per claim (for example Rs 5,000)|Per claim; insurer-specific|[likely]
Bharat Griha Raksha|Nil for standard cover|Standard product|[likely]
SFSP up to Rs 10 crore per location|Fixed amount per claim|Per location; insurer-specific|[likely]
SFSP above Rs 10 crore to Rs 100 crore per location|5% of claim, minimum Rs 25,000|Per loss, per location|[likely]
SFSP above Rs 100 crore per location (industrial)|5% of claim with a higher minimum (for example Rs 1 lakh) and a maximum|Per loss, per location|[likely]
SFSP earthquake and STFI|Percentage of sum insured or claim, by zone|Per event|[likely]
Business interruption|Time excess, for example 7 or 14 days|Per loss|[likely]
CAR and EAR|Higher deductible for Act of God perils; standard deductible for other losses; TPL property damage deductible|Per claim|[likely]
Machinery breakdown|Per claim minimum, by machine value|Per claim|[likely]
Marine cargo|Percentage of sum insured or fixed amount by commodity|Per claim|[likely]
Public liability|Excess for property damage claims|Per claim|[likely]
D&O|Nil for Side A; retention for Side B and C|Per claim|[likely]
Cyber|Retention amount; waiting period for business interruption (hours)|Per claim|[likely]
Trade credit|Insured's retained share, for example 10% to 20%; aggregate first loss|Per policy year|[likely]
Employees' compensation|Nil (statutory compensation)|-|[likely]
PLI Act|Nil (no-fault relief)|-|[certain]
"""

# System requirements specific to commercial lines: area | requirement | why it matters | priority
REQUIREMENTS = r"""
Product set-up|Support many locations per policy with a sum insured per location and per item (building, plant and machinery, stocks, furniture, others).|Commercial risks are multi-location.|Must
Product set-up|Select the standard fire product automatically from total insurable value and lock the standard wording.|Regulatory product eligibility.|Must
Product set-up|Support floater and declaration policies with monthly declarations and year-end premium adjustment.|Stock values vary through the year.|Must
Product set-up|Support adjustable premiums: deposit premium on estimates (turnover, wages, carrying) and adjustment on actual declarations.|Marine open, STOP, employees' compensation, liability and money policies work this way.|Must
Product set-up|Support claims-made policies with retroactive date, continuity date and extended reporting period.|PI, D&O, cyber and product liability are claims-made.|Must
Product set-up|Support limit of indemnity any one accident and any one year, with sub-limits per cover.|Liability products are limit-based.|Must
Product set-up|Support time excess in days for business interruption and advance loss of profit.|BI deductibles are time-based.|Must
Product set-up|Support project policies (CAR, EAR, ALOP) with construction, testing and maintenance periods and period extensions.|Engineering covers follow the project.|Must
Product set-up|Support item schedules for machinery, electronic equipment and plant with value per item.|MB, EEI and CPM are rated per item.|Must
Product set-up|Support marine open covers with certificates per shipment, limits per conveyance and per location, and voyage details.|Shippers need certificates for each shipment.|Must
Product set-up|Support surety bonds: bond types, beneficiary, invocation, payment and recovery from the contractor.|Surety is a growing line for infrastructure.|Should
Product set-up|Support trade credit: buyer list with credit limits, overdue reporting, claim on protracted default.|Cover applies only to approved buyers.|Should
Rating|Configure per mille rating with separate rates for base perils, STFI, earthquake and terrorism.|Fire premium is the sum of these components.|Must
Rating|Allow underwriter-entered rates within authority for non-standard and reinsurer-led risks.|Large commercial risks are not table-rated.|Must
Underwriting|Capture risk inspection, PML, fire protection and accumulation data; refer above treaty capacity.|Catastrophe and capacity control.|Must
Underwriting|Capture questionnaires for cyber, D&O and PI and use the answers in rating and referral.|Rating depends on the proposal answers.|Should
Reinsurance|Cede by location and peril, support facultative placement before issuance and catastrophe accumulation reporting.|Commercial lines rely heavily on reinsurance.|Must
Co-insurance|Support leader and follower roles with shares, admin fee and statements; follower capture from the leader's documents.|Large risks are co-insured.|Must
Regulatory|Collect and remit the Environment Relief Fund contribution for PLI Act policies.|Statutory requirement.|Must
Regulatory|Report surety and trade credit data in the formats required by IRDAI guidelines.|Regulatory reporting.|Should
Claims|Support surveyor appointment by claim value, preliminary and final survey, interim payments and average (underinsurance).|Property and engineering claims are survey-led.|Must
Claims|Support business interruption claim computation (gross profit, indemnity period, increased cost of working).|BI claims need accounting inputs.|Should
Claims|Support liability claims with litigation tracking, defence costs within or outside limits and limit erosion.|Liability limits erode with each claim.|Must
Documents|Generate schedules with location-wise and section-wise details, clauses, warranties and certificates (marine).|Commercial schedules are long and specific.|Must
"""

SOURCES = r"""
IRDAI Master Circular on General Insurance Business (Insurance Products Regulations 2024), ref IRDAI/NL/MSTCIR/MISC/90/06/2024|Product filing under use and file; de-notification of tariff wordings|[certain]
IRDAI standard products: Bharat Griha Raksha, Bharat Sookshma Udyam Suraksha, Bharat Laghu Udyam Suraksha (from 1 April 2021)|Standard fire products and eligibility bands|[certain]
Insurer prospectuses for BSUS and BLUS (public sector and private insurers)|In-built covers, excess, underinsurance waiver|[certain]
Insurer customer information sheets for Standard Fire and Special Perils|Tiered excess by sum insured per location|[likely]
IRDAI (Surety Insurance Contracts) Guidelines 2022 and 2023 amendment|Bond types, removal of 30% cap, premium cap, solvency|[certain]
IRDAI (Trade Credit Insurance) Guidelines 2021 and amendments|Eligible insureds, covers, exclusions|[certain]
Public Liability Insurance Act 1991 and Rules (as amended)|Statutory liability, Environment Relief Fund, limits|[certain]
Indian Market Terrorism Risk Insurance Pool (GIC Re)|Terrorism cover and pool rates|[certain]
Institute Cargo Clauses A, B, C (2009) and Marine Insurance Act 1963|Marine cargo cover|[certain]
IRDAI working group guidance on cyber insurance product structure|Cyber cover structure|[likely]
Employees' Compensation Act 1923; Code on Social Security 2020|Employer liability|[likely]
"""
