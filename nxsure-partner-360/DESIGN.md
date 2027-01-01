# INSURE360 — solution design (prototype v3, standalone)

INSURE360 is a multi-line insurance distribution and agent management platform for India: Motor (retail and fleet), Health (retail and GMS), retail Travel, Commercial Property and Universal Cover (SME package). NxSure General is the demo tenant. The prototype is `insure360.html`. It merges three sources:

- the INSURE360 product blueprint (modules A–L, AI strategy, controls and roadmap);
- the INSURE360 clickable prototype (information architecture and visual design);
- the NxSure Partner 360 build (working journeys, rating engines, role dashboards).

From v3 the platform is **standalone**: it is not linked to InsureMO and is the system of record for rating configuration, policies, receipts and the journal.

**Confidence tags:** [certain] = stated in a regulation or source we hold; [likely] = strong inference, confirm with the client; [guessing] = placeholder for a workshop.

---

## 1. Where this design departs from the blueprint, and why

| Topic | Blueprint | This design | Reason |
|---|---|---|---|
| Back-end language | NestJS (TypeScript) modular monolith | **Java (Spring Boot) modular monolith**, same module boundaries and patterns | Most Indian insurer IT teams run Java [likely]. The insurer must support the platform after go-live; a TypeScript back end adds a skill the run team may not have. The blueprint's other patterns (outbox, idempotency, adapters, workflow engine) are kept unchanged. |
| Architecture shape | Modular monolith first | **Adopted** (my earlier draft proposed microservices) | Fewer moving parts until scale or release cadence proves a split. This is the better call. |
| Core systems | Vendor-neutral PAS, rating, UW | **Standalone (v3): INSURE360 is the system of record** for rating configuration, the policy register, the receipt ledger and a claims register (intimation and status). The journal is exported to the insurer’s general ledger. | The client asked for a portal that is not linked to InsureMO. That reverses the blueprint’s first principle (“not a second PAS”), so pricing ownership, accounting controls and regulatory reporting move into this platform and must be governed here (see section 1a). |
| Collections ledger | Portal reconciliation module | **Receipt ledger in INSURE360**: receipt numbering, allocation, cheque realisation and dishonour, refunds, agent float, bank and gateway reconciliation, derived journal and trial balance | Without a core billing system, the platform must hold receivables and prove them against the bank every day. |
| Technology versions | Next.js 16.x, React 19.3, NestJS 12, PostgreSQL 18 | Versions pinned at solution design | [guessing] I cannot verify these version claims; pin them against the insurer's support matrix. |
| “Universal Cover” | Package product | Modelled as an SME package with seven sections | [guessing] This is not a standard Indian product name. Confirm with the insurer what it maps to in their catalogue. |

---

## 1a. Standalone operation: what changes and the risks

| Area | What INSURE360 now owns | Control built into the prototype | Risk if ignored |
|---|---|---|---|
| Pricing | Motor OD rate tables, depreciation, NCB ladder, TP rates, add-on rates, fleet discount and experience bands, referral thresholds, underwriter authority | Configuration studio: draft, impact preview on reference quotes, publish with a reason, version history and rollback. Every quote version records the configuration version it used. | A rate typed wrongly reaches customers at once. The insurer’s pricing team must sign off each version [certain]. |
| Receipts | Receipt numbers, modes, cash limit, cheque realisation, dishonour, refunds, agent float | Receipt ledger; cash limit and accepted modes from configuration; dishonour voids the policy and reverses commission | Cover issued without money received (Section 64VB) [likely]; cash-handling breaches. |
| Accounting | Premium written, GST output, commission expense, TDS, GST under reverse charge, refunds, bank charges | Journal derived from source transactions; trial balance; month-close checklist that blocks close until bank reconciliation, allocations, cheques, settlements and payout are clear | Ledger drift between operations and finance; failed audit. |
| Reconciliation | Bank statement and payment gateway settlements | Matching by reference, amount and date with a confidence score; reconciliation statement that must explain every difference | Unexplained cash; fraud exposure. |
| Hierarchy | Levels, units, managers, approval authority by level | Agent hierarchy setup: add levels (for example Cluster, Team), add, rename, move and deactivate units; agent moves still need approval | Wrong data access and targets after a reorganisation. |
| Access | Permission bundles and users | Editable permission matrix and user list; admin cannot remove their own publish right | Privilege creep; one person both preparing and approving. |
| Claims | Registration, documents and survey, assessment, approval, payment, reserves, closure | Registration refused without premium received or outside the policy period; late and early claims flagged; executive limit from configuration, Claims Manager above it, Finance releases payment and cannot exceed the approved amount; reserve movements and payments post to the journal; a paid own-damage claim resets NCB at renewal | Claims paid without cover; reserves that do not reach the accounts. |
| Offers and campaigns | Customer discounts for motor, motor fleet, health, group health and travel | Offers are authored by Finance or the Configuration Admin inside guardrails (maximum % per product, longest window), approved by the India Head, and picked by the agent on a quote only when eligible (live, product, channel, region, new or renewal, minimum premium, budget). Motor and fleet discounts apply to own damage only; third-party premium is never discounted. Fleet and group health are negotiated lines, so they have lower limits (5% and 3% placeholders) and an offer applies only to a case within standard terms: a quote that needs an underwriting referral gets no offer and stays with the underwriter. The discount is its own premium line and version field, reduces commission, and counts against the offer budget; pausing an offer stops new use but keeps sold policies' discount | An agent giving ad hoc discounts; discounts outside filed rates; budget overrun; a campaign discount undercutting a negotiated fleet or group price (mitigated by lower limits, minimum premium and no offers on referred cases). Confirm with the actuarial team that health and travel discounts are within filed product rates [likely]. |
| Servicing | Endorsement and cancellation pricing | Endorsement premium is pro-rata by days remaining from the effective date, with rates from configuration; additional premium is collected before issuance, return premium goes to Finance as a pending refund; cancellation refunds unexpired premium less short-period retention, free-look has a day limit, and a paid claim removes the refund; both post to the journal | Wrong refunds and endorsements that never reach the accounts. Earlier prototype versions did not record the cancellation refund in the journal; fixed in v5. |
| Configuration approval | Who may make a published change live | The admin submits a version; the India Head (pricing sign-off delegate) approves; the author cannot approve; emergency rollback is immediate and sent for review afterwards | One person can change prices for every customer. |
| Reporting | Premium, receipt, commission, claims, GST, TDS, journal, business by line and channel, agent productivity | Report centre with CSV export; personal-data reports only for roles with the sensitive-export right, others request approval; journal export blocked while any account lacks a GL code | Data leakage; a journal the general ledger cannot load. |
| Regulatory reporting | IRDAI returns, GST and TDS filings | GST and TDS summaries; returns themselves out of prototype scope | Late or wrong filings. Confirm the reporting source system. |


## 2. Modules and where they are in the prototype

| Blueprint module | Prototype screens | What works |
|---|---|---|
| A · Agent onboarding and lifecycle | Agent onboarding, Agents, Agent 360 | 8-stage status model (Prospect → … → Active). Each stage can be moved only by its owner role. A rejection needs a reason; resubmission keeps history. A duplicate check runs on creation. The agent code is created on appointment. |
| B · Hierarchy, territory, authority | Hierarchy & territory | Tree, 6 separate dimensions, maker-checker change requests, delegations with dates, bulk dry run with conflicts. Transactions keep their hierarchy snapshot. |
| C · Customers, leads, CRM | Customers & leads, Customer 360 | Masked identity, consent by purpose with a ledger, duplicate check and merge review, explainable lead score, linked claims view. |
| D · Product workbenches | Quote workbench, Product catalogue | 7 products with product-specific risk forms and illustrative rating. The catalogue is versioned, with channel availability and maker-checker approval. |
| D+ · Motor fleet and portfolio | Quote workbench → Motor fleet, Motor portfolio | Vehicle schedule with per-vehicle cover, add vehicle, bulk liability-only above an age, class summary, 3-year experience table driving the loss ratio, CSV download; portfolio by segment, age, NCB, cover, make, loss ratio, fleet accounts and renewal pipeline. |
| Offers and campaigns | Offers & campaigns, quote premium card, Offer guardrails tab | Offer register with states (draft, pending approval, scheduled, live, budget used, paused, ended), approval, eligibility reasons, discount line and commission effect on the quote, performance by offer. |
| Guided tour | Tour button in the top bar | Five storylines (sell, money, govern, claims and service, management) that switch role and screen at each step and say what to click. |
| Claims, reports, renewals | Claims register and claim page, Reports, Renewal notices | First notice to settlement with authority and reserves; 9 standard reports with CSV export and GL mapping; renewal notices at configured milestones by consent. |
| Configuration | Configuration studio, Agent hierarchy setup, Users, roles & permissions | Versioned rating, rule, claims-authority, renewal and GL-mapping configuration with impact preview, second-person approval and rollback; configurable hierarchy levels and units; editable permissions and users. |
| E · Quote, rating, versions | Quotes & versions, Referral desk | Immutable versions (hash, rule, rating reference, wording, reason, predecessor), side-by-side compare, explicit selection, revalidation when risk facts change. Referral rules run on every save. An underwriter's loading creates a new system version. |
| F · Proposal, payment, issuance | Proposal and Payment & issuance console | KYC (masked). A payment state machine where only a signed provider event is proof. Duplicate webhooks are ignored. A PAS timeout is retried with the same idempotency key. |
| G · Servicing, renewal | Policies & renewals, Policy 360, Servicing requests | Renewal workbench, pro-rata endorsements with effective date, cancellation with refund and commission clawback, grievances with SLA. |
| H · Collections, reconciliation | Receipt ledger, Reconciliation, Finance dashboard | Receipt register with allocation, cheque realisation and dishonour, refunds and agent float; bank reconciliation with a reconciliation statement; gateway settlements; exceptions; journal, trial balance, GST and TDS summaries; month close. |
| I · Commission, incentives | Commission ledger & payout, My earnings, Incentive campaigns, Rules & authority | 8 line states, calculation trace, dispute, linked reversal and correction, payout maker-checker, rate changes pending a checker, campaigns with budget approval. |
| J · Work, TAT, SLA | Work queue / My tasks, TAT & SLA | Unified inbox, pause with a reason, gross vs controllable time, waiting time by party, escalation. |
| K · Dashboards, KPI | Overview per role, Performance, KPI register | Cockpits for Agency Manager, Regional Head, LOB Head and India Head. Each has a funnel, a management attention list, capacity and risk panels, and a ⓘ link from each KPI to its register entry. |
| L · Audit, security, privacy | Audit trail, Users & roles, Consent & privacy, Risk & control | Append-only audit with before/after values, reason and correlation ID. RBAC plus data scope. Data subject requests, access reviews, export approvals, retention. |
| 8 · AI assistants | AI assist panel, AI oversight | 7 assistants with "never does by itself" rules, cited answers from approved documents only, refusal of forbidden actions, accept/dismiss decisions logged. |
| 12 · Acceptance scenarios | Controls test | All 16 scenarios run live against the same domain logic (`assets/domain.js`). |

---

## 3. Personas and access

There are ten demo perspectives: Agent, Agency / Branch Manager, Regional Head, LOB Head, India Head, Underwriter, Operations, Finance & Commission, Compliance & Audit, and Configuration Admin.

- **Access = permission bundle (RBAC) AND data scope (ABAC).** Scope comes from organisation, geography, channel, product and ownership. It is enforced in the API and query layer, not by hiding buttons. In the prototype, a Regional Head who opens a North-region customer by URL is refused and the attempt is logged.
- **Segregation of duties:**
  - A requester never approves their own request.
  - A configuration author is never its approver.
  - A payout maker is never its checker.
  - An underwriter decides only within delegated authority.
- **View-as** is privileged, time-limited and logged. In the prototype, every perspective switch writes an audit event.

---

## 4. Controls built into the journeys

| Control | How it works |
|---|---|
| Authority to solicit | Status Active, licence valid, mandatory training complete, product authorised for the channel (POSP: motor, health, travel; MISP: motor). Otherwise the product tile and quote are blocked with the reason. |
| Immutable versions | Every save creates a frozen version with an input hash. Binding needs an explicitly selected version whose hash matches the current facts and whose validity has not expired. |
| Referral | Rules per product (for example: motor IDV above ₹25 lakh; GMS claims ratio above 90%; property hazardous occupancy or SI above ₹100 Cr). An open referral blocks the proposal. |
| Underwriting authority | Delegated limits per product (premium or sum insured). Above the limit the case must be escalated to the Chief Underwriter. A decision needs a rationale. |
| Payment proof | Only a signed provider event moves an intent to Success. Browser return pages and duplicate events are logged and ignored. |
| Idempotent issuance | One issuance key per quote version. A retry after a PAS timeout returns the existing policy. |
| Commission | Each line stores its basis, rate, rule version and hierarchy snapshot, and can be recalculated. Corrections are linked reversal and correction lines approved by maker and checker. There is no automatic manager override. |
| Consent | Purpose-specific. Withdrawing marketing consent stops marketing at once; service messages continue. |

---

## 5. Data ownership (standalone)

INSURE360 holds all business records: users, organisation units and levels, agents, customers and consent, quotes and versions, the policy register, endorsements, the claims register (intimation and status), payment intents, the receipt ledger, bank statements and matches, commission ledger and payouts, configuration versions, KPI register, audit events and AI logs.

The general ledger stays with the insurer’s finance system. INSURE360 exports the derived journal daily, mapped to the insurer’s chart of accounts. Every external response (KYC, vehicle registry, payment provider, bank) stores the provider, reference, timestamp and correlation ID. Bulk files keep their file name, checksum, mapping version and rejected rows.


## 6. KPI and SLA governance

- Each KPI on a dashboard opens its register entry: formula, source, refresh, owner, target and drill-down permission. Twelve entries are seeded, including GWP, active vs productive agents, lead-to-quote, quote-to-bind, collection rate, renewal retention, TATs, first-time-right, commission accuracy and commission as a percentage of GWP.
- SLA clocks have start, pause (with a reason), resume and stop. Gross time and controllable time are reported separately. Waiting time is split by customer, insurer and third party.
- Premium growth is not shown as profitability. Loss ratio appears only from reconciled claims data.

---

## 7. AI design

- **Seven assistants, embedded in workflows:**
  - Agent sales copilot
  - Quote intake (extraction)
  - Product & coverage (cited)
  - Underwriting referral
  - Operations
  - Commission
  - Manager / CXO insight
- **Model:** Claude through the insurer's AI gateway. Use the strongest current model by default. Move bulk extraction to a smaller model only after an evaluation shows equal quality. Pin model versions in the gateway configuration, not in application code.
- **Tools:** narrow, read-only and scoped to the user. Write actions are never exposed to the model.
- **Retrieval:** only approved documents that are effective today. A retired wording version is never cited. If no source supports the answer, the assistant says it cannot verify.
- **Guardrails:** the AI never approves or declines a referral, issues or binds a policy, changes a price, rate or commission, edits a ledger, or releases a payout. It explains the human route instead.
- **Human in the loop:** accept or dismiss is recorded for each suggestion. Every prompt and answer carries a correlation ID shared with the business audit trail.
- **Evaluation:** groundedness, citation correctness, extraction precision and recall, refusal accuracy, override rate, latency and cost per successful task.
- **Release order:** 1 product knowledge and extraction; 2 next actions and summaries; 3 management insight; later, bounded agents that prepare transactions for approval.

---

## 8. Technology

| Layer | Choice |
|---|---|
| Web | Next.js + React + TypeScript; accessible design system with tokens per tenant (INSURE360 and NxSure themes shown); mobile-first agent journeys |
| API gateway / BFF | OIDC, RBAC + scope enforcement, request validation, correlation IDs, rate limits |
| Domain platform | Java (Spring Boot) modular monolith: Identity & organisation, Agency, Customer & CRM, Distribution transactions, Money & commission, Work management, Governance |
| Workflow | Temporal (or equivalent) for onboarding, referral, payment, issuance and commission close |
| Events | Transactional outbox + managed queue; Kafka when scale justifies it |
| Data | PostgreSQL; Redis (cache, locks); S3-compatible object store with KMS and malware scanning; read models for dashboards; warehouse for national reporting |
| Identity | Enterprise SSO (OIDC/SAML) + MFA for staff; OTP, device binding and optional passkey for agents; step-up for sensitive actions |
| Observability | OpenTelemetry traces from UI to provider |
| Hosting | Containers in an India region approved by the insurer |

Non-functional targets come from the blueprint and are to be validated in discovery: 99.9% availability for the core agent journey; p95 under 2 seconds for standard reads; WCAG 2.2 AA for key journeys.

---

## 9. External integrations (standalone)

| Need | Integration |
|---|---|
| Customer identity | CKYC, PAN and Aadhaar OTP, DigiLocker through approved providers |
| Vehicle data | VAHAN through an approved provider |
| Payments | Payment aggregator (UPI, cards, net banking) with signed webhooks and daily settlement files |
| Bank | Collection account statement (daily file or API) for reconciliation |
| Accounting | Daily journal export to the insurer’s general ledger |
| Messaging | WhatsApp Business, SMS, email with approved templates |
| Reinsurance and regulatory returns | To be decided: in this platform or in the insurer’s existing systems |

If the insurer later adopts InsureMO or another core system, the rating, policy and receipt modules become adapters and the configuration studio becomes read-only for those areas.


## 10. Regulatory references (to confirm with Compliance)

- Commission within the board-approved commission policy and the expenses-of-management limit (IRDAI Expenses of Management, including Commission, of Insurers Regulations, 2024). [likely]
- GST on agent commission paid by the insurer under reverse charge. [certain]
- TDS on insurance commission under Section 194D, 2% for individuals. [likely]
- Individual health insurance exempt from GST. [likely]
- Schengen travel needs at least €30,000 of medical cover. [certain]
- DPDP Act 2023 and DPDP Rules 2025 (phased commencement). [likely]

---

## 10a. Agent operations (added v7)

| Area | Rule in the prototype | Owner of the numbers |
|---|---|---|
| Book transfer and renewal ownership | Reasons: agent exit, customer chose another agent, temporary cover. Customer reason needs a consent reference. The new agent must hold a valid licence, finished training and authority for each product. Earned commission stays with the selling agent. The next renewal commission is split by reason: exit 100% to the new agent, customer request 100% if approved at least 7 days before renewal (otherwise the former agent keeps it), temporary cover 0%. Approval: Regional Head, or India Head across regions or above 25 policies. The rule in force is saved on the transfer. | Distribution head with Legal (distribution agreement) |
| Agent payout request | Agent sees payable, clawback, held and coming up. A request nets clawbacks, applies TDS, needs the minimum amount and one open request. Finance prepares; a different person approves. Approval marks the lines Paid. The monthly batch skips lines already requested. | Finance |
| Agent help desk | Six topics, each with a response time and a team (Commission and Payout to Finance, Policy, Quote and Onboarding to Operations, Technical to the Configuration Admin). The clock stops while the ticket waits on the agent. Only the owning team can reply or resolve. The agent can reopen for 7 days. | Operations |
| Lead routing | Rules run in order and the first match wins: referrer, branch (least-loaded eligible agent), agent type, or pool. Only agents with a valid licence, finished training, product authority and fewer than the open-lead limit are eligible. Capture needs consent and refuses a repeated mobile number. Untouched leads are reassigned after 48 hours. | Head of Distribution |

**How the screens serve each role (from the design review).** The approver decides on the page that shows the terms: Approve and Reject sit on the transfer page, and a blocker such as incomplete training is shown before the click. Shares on a pending transfer are labelled "if approved today". The agent sees the result of a payout request as a card with steps (Requested, Prepared by Finance, Approved and paid) and can cancel until Finance prepares it. Finance opens a payout request to see the working and the commission lines before preparing it; Reject is on that page, apart from Prepare. Reply is the main action on a ticket, and Resolve needs a written note. Lead rows carry one main action and a follow-up menu, and the routing reason shows only when there is one.

All numbers are configuration (Configuration studio tabs Book transfer rules, Payout calendar, Help desk SLA, Lead routing) and pass through the maker-checker on configuration. The shares and cut-off are placeholders [guessing] until the distribution agreement is read.

**Regulatory channel readiness (design only, not built).** Bima Sugam (national marketplace), Bima Vahak (women-led channel) and policy repository or e-insurance account deposit need integration points. Proposed owners: Bima Sugam publishes the product catalogue and receives quotes, issuance and servicing events through the integration layer; the policy register feeds the repository deposit after issuance; Bima Vahak is a channel type in the hierarchy with its own commission rule. The rules were still being rolled out when this was written [likely], so these stay design items.

## 11. Roadmap

| Phase | Scope |
|---|---|
| 0 Discovery | Process maps, KPI dictionary, pricing sign-off process, chart of accounts mapping, control matrix |
| 1 Foundation | Identity, hierarchy, onboarding, catalogue, tasks, audit, notifications |
| 2 Retail motor end to end | Versions, referral, payment, issuance, reconciliation |
| 3 Money and control | Commission ledger and payout, renewals, servicing, SLA, regional dashboards |
| 4 Product expansion | Fleet, GMS, health, travel, property, Universal Cover |
| 5 AI at scale | Evaluation, monitoring, cost controls |

---

## 12. Open questions for the client

1. Single-insurer portal or multi-insurer marketplace?
2. Who in the insurer signs off each published rating configuration, and how fast must changes go live?
3. Channels in scope and their appointment model (individual agents, POSP, corporate agents, brokers, MISP)?
4. What “Universal Cover” means in the current catalogue?
5. Commission splits allowed by distribution agreements; commission trigger (premium received or policy issued)?
6. Approved payment aggregators, banks and cash policy; chart of accounts for the journal export?
7. Claims: full claims handling in this platform, or a separate claims system or TPA?
8. Hosting region, disaster recovery targets and data residency?
