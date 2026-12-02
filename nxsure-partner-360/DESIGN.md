# INSURE360 — solution design (prototype v2)

INSURE360 is a multi-line insurance distribution and agent management platform for India: Motor (retail and fleet), Health (retail and GMS), retail Travel, Commercial Property and Universal Cover (SME package). NxSure General is the demo tenant. The prototype is `insure360.html`. It merges three sources:

- the INSURE360 product blueprint (modules A–L, AI strategy, controls and roadmap);
- the INSURE360 clickable prototype (information architecture and visual design);
- the NxSure Partner 360 build (working journeys, rating engines, role dashboards).

**Confidence tags:** [certain] = stated in a regulation or source we hold; [likely] = strong inference, confirm with the client; [guessing] = placeholder for a workshop.

---

## 1. Where this design departs from the blueprint, and why

| Topic | Blueprint | This design | Reason |
|---|---|---|---|
| Back-end language | NestJS (TypeScript) modular monolith | **Java (Spring Boot) modular monolith**, same module boundaries and patterns | InsureMO Easy Apps and most Indian insurer IT teams run Java [likely]. The insurer must support the platform after go-live; a TypeScript back end adds a skill the run team may not have. The blueprint's other patterns (outbox, idempotency, adapters, workflow engine) are kept unchanged. |
| Architecture shape | Modular monolith first | **Adopted** (my earlier draft proposed microservices) | Fewer moving parts until scale or release cadence proves a split. This is the better call. |
| Core systems | Vendor-neutral PAS, rating, UW | **InsureMO Easy Apps named as the system of record**: Easy PA (product, rating, referral rules, policy), BCP (billing, receipts), Easy Claim (claims) | It removes ambiguity about which system decides price, policy number and receipt. |
| Collections ledger | Portal reconciliation module | **The portal shows intents and exceptions; BCP stays the receivables ledger** | It avoids a second receivables ledger that Finance must reconcile against BCP. |
| Technology versions | Next.js 16.x, React 19.3, NestJS 12, PostgreSQL 18 | Versions pinned at solution design | [guessing] I cannot verify these version claims; pin them against the insurer's support matrix. |
| “Universal Cover” | Package product | Modelled as an SME package with seven sections | [guessing] This is not a standard Indian product name. Confirm with the insurer what it maps to in their catalogue. |

---

## 2. Modules and where they are in the prototype

| Blueprint module | Prototype screens | What works |
|---|---|---|
| A · Agent onboarding and lifecycle | Agent onboarding, Agents, Agent 360 | 8-stage status model (Prospect → … → Active). Each stage can be moved only by its owner role. A rejection needs a reason; resubmission keeps history. A duplicate check runs on creation. The agent code is created on appointment. |
| B · Hierarchy, territory, authority | Hierarchy & territory | Tree, 6 separate dimensions, maker-checker change requests, delegations with dates, bulk dry run with conflicts. Transactions keep their hierarchy snapshot. |
| C · Customers, leads, CRM | Customers & leads, Customer 360 | Masked identity, consent by purpose with a ledger, duplicate check and merge review, explainable lead score, linked claims view. |
| D · Product workbenches | Quote workbench, Product catalogue | 7 products with product-specific risk forms and illustrative rating. The catalogue is versioned, with channel availability and maker-checker approval. |
| E · Quote, rating, versions | Quotes & versions, Referral desk | Immutable versions (hash, rule, rating reference, wording, reason, predecessor), side-by-side compare, explicit selection, revalidation when risk facts change. Referral rules run on every save. An underwriter's loading creates a new system version. |
| F · Proposal, payment, issuance | Proposal and Payment & issuance console | KYC (masked). A payment state machine where only a signed provider event is proof. Duplicate webhooks are ignored. A PAS timeout is retried with the same idempotency key. |
| G · Servicing, renewal | Policies & renewals, Policy 360, Servicing requests | Renewal workbench, endorsements with premium from Easy PA, cancellation with refund and commission clawback, grievances with SLA. |
| H · Collections, reconciliation | Collections & reconciliation, Collections (agent) | Intents and states, exception workbench with match confidence, maker-checker match, ageing by region. |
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

## 5. Data ownership

| Owned by INSURE360 | Owned by InsureMO Easy Apps |
|---|---|
| Users, roles, organisation nodes, effective-dated assignments, delegations | Product definitions, rating, underwriting rules |
| Agent profile, onboarding case, licence and training, product authority | Quote and proposal records in Easy PA, policy number, schedule, endorsements |
| Customer profile reference, consent ledger, leads | Receipts and receivables (BCP), collections ledger |
| Quote version envelope (inputs hash, rule and rating references, selection, validity) | Claims (Easy Claim) |
| Payment intents and exceptions (views), work items, SLA clocks | — |
| Commission rules, ledger, payouts, campaigns | — |
| KPI register, audit events, AI logs | — |

Every external response stores the provider, reference, timestamp and correlation ID. Bulk files keep their file name, checksum, mapping version and rejected rows.

---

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

## 9. Easy Apps integration (adapters)

| Portal step | Easy Apps service |
|---|---|
| Premium and referral rules | Easy PA rating and UW rules (version reference stored on each quote version) |
| Quote, proposal, issuance, endorsement, cancellation | Easy PA |
| Receipts, instalments, refunds | BCP |
| Claim status (read only) | Easy Claim |

API endpoints, authentication and field names are to be confirmed with the InsureMO team. The motor field mapping is in `../nxsure-agent-portal/FIELD-MAPPING.md`.

---

## 10. Regulatory references (to confirm with Compliance)

- Commission within the board-approved commission policy and the expenses-of-management limit (IRDAI Expenses of Management, including Commission, of Insurers Regulations, 2024). [likely]
- GST on agent commission paid by the insurer under reverse charge. [certain]
- TDS on insurance commission under Section 194D, 2% for individuals. [likely]
- Individual health insurance exempt from GST. [likely]
- Schengen travel needs at least €30,000 of medical cover. [certain]
- DPDP Act 2023 and DPDP Rules 2025 (phased commencement). [likely]

---

## 11. Roadmap

| Phase | Scope |
|---|---|
| 0 Discovery | Process maps, KPI dictionary, integration inventory, control matrix, Easy Apps API readiness |
| 1 Foundation | Identity, hierarchy, onboarding, catalogue, tasks, audit, notifications |
| 2 Retail motor end to end | Versions, referral, payment, issuance, reconciliation |
| 3 Money and control | Commission ledger and payout, renewals, servicing, SLA, regional dashboards |
| 4 Product expansion | Fleet, GMS, health, travel, property, Universal Cover |
| 5 AI at scale | Evaluation, monitoring, cost controls |

---

## 12. Open questions for the client

1. Single-insurer portal or multi-insurer marketplace?
2. Which Easy Apps APIs exist today for rating, referral, issuance, endorsement and cancellation?
3. Channels in scope and their appointment model (individual agents, POSP, corporate agents, brokers, MISP)?
4. What “Universal Cover” means in the current catalogue?
5. Commission splits allowed by distribution agreements; commission trigger (premium received or policy issued)?
6. Approved payment aggregators and UPI rails; who owns reconciliation, BCP or Finance?
7. Claims data source: Easy Claim or TPA?
8. Hosting region, disaster recovery targets and data residency?
