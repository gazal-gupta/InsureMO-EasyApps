# NxSure Partner 360 — solution design

Agent portal for Motor (retail and fleet), Health (retail and group / GMS) and retail Travel, built on InsureMO Easy Apps.
The mockup (`partner-360.html`) is a clickable front end with illustrative data. This document is the design behind it.

**Confidence tags:** [certain] = stated in a regulation or source we hold; [likely] = strong inference, confirm with NxSure compliance; [guessing] = placeholder for workshop.

---

## 1. Design principles

1. **The portal does not own insurance logic.** Product rules, rating, underwriting rules, policy, billing and claims stay in InsureMO Easy Apps (Easy PA, BCP, Easy Claim). The portal owns distribution: people, hierarchy, sales workflow, commission, incentives, KPIs, TAT and audit. This avoids two rating engines that disagree.
2. **The hierarchy drives everything.** Data visibility, dashboards, approvals, targets and escalations all read the same versioned hierarchy tree.
3. **Every action is an event.** Quote saved, stage moved, approval given, rate changed: each one writes an audit record and a TAT/KPI event. Dashboards are built from these events, not from manual reports.
4. **AI drafts, people decide.** The assistant explains, summarises and drafts. It never binds cover, approves a deviation, changes commission or sends a message without a person.
5. **Mobile first for agents, desktop first for managers and operations.**

---

## 2. Modules (6 groups, 20 modules)

| Group | Module | What it does | System of record |
|---|---|---|---|
| Distribution | Agent onboarding | Lead → application and KYC → background check → training → exam → licence and agent code → activation | Portal |
| | Hierarchy management | India → Region → Branch (Sales Manager) → Agent / POSP / MISP; versioned reassignment with an effective date | Portal |
| | Licence and compliance | Licence expiry, training hours, automatic block on quoting when the licence lapses | Portal |
| Sales | Quote and premium | Motor retail, motor fleet (vehicle schedule upload), health retail (individual and floater), GMS (census upload), travel | Easy PA rating |
| | Quotation versions | Every save is a version; compare versions; convert any version to a proposal | Portal (version) + Easy PA (quote) |
| | Proposal and issuance | KYC (CKYC / Aadhaar OTP / DigiLocker), declarations, payment, policy issuance, documents | Easy PA |
| Servicing | Policies and renewals | Renewal due lists, NCB at risk, lapsed win-back | Easy PA |
| | Premium tracking | Unpaid premiums, GMS instalments and CD balance, cheque realisation | BCP |
| | Payments | UPI / card / net-banking links, agent float, receipts | BCP + payment gateway |
| Money | Commission | Rate card by product and component, monthly statement, TDS, GST reverse charge, clawback | Portal (calculation) + finance system (payout) |
| | Incentives and contests | Rule-based contests on reconciled policy and premium data | Portal |
| Management | Dashboards | Agent, Sales Manager, Regional Head, India Head; drill-down by hierarchy | Portal analytics |
| | KPI scorecards | Weighted KPIs and targets per role with RAG status | Portal |
| | TAT and SLA monitor | SLA per process, alert at 80% of SLA, escalation on breach | Portal |
| | Approvals | Delegation-of-authority matrix for discounts, referrals, commission overrides | Portal (workflow) + Easy PA (UW decision) |
| Platform | Audit trail | Write-once log of every create, change, approval, sign-in and AI question | Portal |
| | Users and roles | RBAC + hierarchy scope, SSO for staff, OTP + device binding for agents | Identity provider |
| | KPI and TAT setup | Targets, weights, SLAs as configuration, with maker-checker | Portal |
| | Notifications | WhatsApp, SMS, email, in-app; consent-checked | Portal |
| | Saathi AI | Assistant for agents, managers and operations | AI gateway |

---

## 3. Roles and access

| Role | Main screens | Data scope |
|---|---|---|
| Agent / POSP / MISP | Home, new quote, quotes and versions, policies and renewals, payments, commission, licence and profile | Own customers and policies only |
| Sales Manager (branch) | Team dashboard, my agents, approvals, quotes, onboarding, TAT, KPI, commission | Own branch |
| Regional Head | Region dashboard, branches and agents, approvals, KPI, TAT, onboarding, commission | Own region |
| India Head | India dashboard, regions, KPI, TAT, commission and EoM, licence compliance, audit | All |
| Channel Operations | Onboarding, hierarchy, licence compliance, commission rate card, contests, KPI and TAT setup, users and roles, audit | All, no sales actions |
| Auditor (read only) | Audit trail, team views | All, read only |

Access rule = **role permission** (RBAC, what you may do) **AND hierarchy scope** (ABAC, which records you may see). The scope filter is applied in the API gateway / BFF on every call, not in the screen.

Regulatory constraints on roles:
- POSP may sell only simple products such as motor and simple health covers; the portal restricts products by agent type. [certain] (IRDAI POSP guidelines)
- An agent with a lapsed licence cannot quote or issue. [certain]
- Commission is paid only to the licensed intermediary who sourced the policy. [certain]

---

## 4. Hierarchy model

```
India Head
 └── Region (N, W, S, E) — Regional Head
      └── Branch — Sales Manager
           └── Agent | POSP | MISP (dealer)
```

- Stored as a tree with **effective-from / effective-to** dates on every link (slowly changing dimension type 2). Past reports show the hierarchy as it was on the date of the policy.
- Reassignment: policies and renewal rights stay with the agent; targets and dashboards move from the effective date; open approvals re-route to the new manager.
- Targets cascade top-down (India → Region → Branch → Agent) and roll up bottom-up for achievement.
- Optional extra levels (zone, cluster, team leader) are configuration, not code.

---

## 5. Key processes and their system calls

**Quote to policy (retail)**
1. Agent enters customer and risk details. Motor: VAHAN fetch for vehicle data.
2. Portal calls Easy PA **calculate premium**. The premium card shows each component.
3. Save = new quote version (portal stores the inputs; Easy PA stores the quote).
4. Deviation above the agent's authority (for example OD discount above grid) → approval workflow.
5. Proposal: CKYC search, else PAN + Aadhaar OTP or DigiLocker; declarations; consent.
6. Payment link (UPI, card) → BCP receipt.
7. Easy PA **issue policy** → policy number, schedule PDF → WhatsApp and email to the customer.
8. Commission accrues on premium received.

**Fleet:** vehicle schedule upload (Excel), validated row by row, rated per vehicle with a fleet discount and experience loading; one policy with a vehicle schedule.
**GMS:** census upload (employee, spouse, children, parents), grade-wise sum insured, benefit loadings (maternity, pre-existing disease waiver, room rent), claims experience; quotes with a claims ratio above the threshold go to underwriting. CD (cash deposit) account for mid-term additions.
**Travel:** trip dates, destinations, traveller ages; Schengen requires minimum €30,000 medical cover. [certain]

---

## 6. Commission and incentives

- Rate card per product and component (motor OD, motor TP, health new business, health renewal, GMS, travel), new business and renewal rates.
- Total commission must stay inside the **board-approved commission policy** and the insurer's **expenses of management (EoM)** limit; the per-product caps of earlier regulations were replaced. [certain] (IRDAI Payment of Commission Regulations 2023, effective 1 April 2023)
- TDS on insurance commission under Section 194D. Rate 2% for individual agents. [likely] (confirm the current rate with finance; it changed in 2024)
- GST on commission paid by insurance agents is paid by the insurer under reverse charge. [certain]
- Clawback on cancellation and free-look refunds.
- Contests run on the same reconciled data, so a contest payout never contradicts the commission statement.
- Changes to rates: maker (Channel Ops) → checker (Distribution Finance) → effective the 1st of next month; versioned.

---

## 7. KPIs per role (defaults, all configurable)

| Role | KPI | Target | Weight |
|---|---|---|---|
| Agent | GWP vs target (MTD) | 100% | 35% |
| | Quote-to-issue conversion | 40% | 15% |
| | Renewal retention | 85% | 20% |
| | 13th-month persistency (health) | 88% | 15% |
| | Average quote-to-issue time | 30 min (lower is better) | 15% |
| Sales Manager | Branch GWP vs target, active-agent ratio, new agents activated, renewal retention, SLA compliance | see KPI setup | |
| Regional Head | Region GWP vs target, growth vs last year, health share of GWP, onboarding SLA, GWP per active agent | see KPI setup | |
| India Head | GWP vs plan, growth, loss ratio by channel, commission as % of GWP vs EoM, agent productivity | see KPI setup | |

Score = sum of (actual / target, capped at 120%) × weight. Lower-is-better KPIs use target / actual. RAG: green at or above target, amber within 15% of target, red below.

---

## 8. TAT / SLA definitions (defaults)

| Process | Start event | End event | SLA | Owner | Escalate to |
|---|---|---|---|---|---|
| Quote to issue (retail, no referral) | Quote created | Policy issued | 30 min | Agent | Sales Manager |
| Underwriting referral – motor | Referral raised | Decision | 4 h | Underwriter | Chief Underwriter |
| Underwriting decision – GMS | Census complete | Decision | 48 h | Underwriter | Chief Underwriter |
| Health proposal with medicals | Medical report received | Decision | 7 days | Underwriter | Chief Underwriter |
| Payment link to receipt | Link sent | Receipt in BCP | 24 h | Agent | Sales Manager |
| Endorsement | Request submitted | Endorsement issued | 48 h | Operations | Head of Operations |
| Agent onboarding | Application submitted | Agent code issued | 15 days | Channel Ops | Head of Operations |
| Commission payout | Month close | Payout credited | 10 days | Finance | Head of Finance |

Clock rules (to confirm in workshop): business hours vs calendar hours per process; clock pauses while waiting on the customer. [guessing]

---

## 9. Technology decision

| Layer | Choice | Why |
|---|---|---|
| Agent and manager front end | **React + TypeScript PWA** (Vite, TanStack Query, a shared design system) | One code base for Android, iOS and desktop; installable; offline drafts for agents in weak-network areas. No app-store release cycle. |
| API gateway / BFF | Spring Cloud Gateway + a BFF per channel | Central place for auth, hierarchy scope filter, rate limits and audit capture. |
| Portal services | **Java 21 + Spring Boot** microservices: onboarding, hierarchy, quote-version, commission, incentive, KPI/TAT, approval, notification, audit, AI gateway | InsureMO and most Indian insurer IT teams run Java; easy to staff and support. |
| Workflow | **Camunda 8** (or Temporal) | Onboarding stages, approvals and SLA timers are long-running workflows with escalations; a workflow engine gives TAT data for free. |
| Core insurance | **InsureMO Easy Apps**: Easy PA, BCP, Easy Claim through REST APIs | Products, rating, policy and billing already live there. |
| Operational data | PostgreSQL | Portal-owned data: agents, hierarchy, versions, rate cards, KPIs. |
| Cache / sessions | Redis | Rate tables, sessions, idempotency keys. |
| Events | **Kafka** | Audit, TAT and KPI events; decouples dashboards from transactions. |
| Analytics | ClickHouse (or the insurer's warehouse) + embedded charts | Fast drill-down on millions of events for four hierarchy levels. |
| Documents | S3-compatible object store, encrypted | KYC images, policy PDFs, upload files. |
| Identity | Keycloak (or the insurer's Azure AD) | SSO + MFA for staff; mobile OTP + device binding for agents. |
| Hosting | Kubernetes in an India cloud region | DPDP Act 2023 and IRDAI data-localisation expectations. |
| Integrations | VAHAN, CKYC, DigiLocker, payment gateway, WhatsApp Business API, SMS, email | Standard Indian distribution stack. |

Non-functional targets: 99.9% availability for the agent portal; quote response under 1.5 s at the 95th percentile; 25,000 agents and 2,000 concurrent users; OWASP ASVS level 2; VAPT before go-live.

---

## 10. AI design (Saathi AI)

**Use cases by role**

| Role | Use case | Data used |
|---|---|---|
| Agent | Explain a premium in plain words | Premium breakdown from Easy PA |
| | Suggest add-ons with the reason | Vehicle age, NCB, family profile, destination |
| | Draft a WhatsApp / email message | Quote, customer name (masked in logs) |
| | Renewal call list for today | Renewals due, NCB at stake, premium |
| | Contest progress | Contest rules, own policies |
| Sales Manager | At-risk agents, coaching list, team summary | Team KPIs |
| Regional Head / India Head | Region and branch summaries, plan gaps, commission vs EoM | Aggregated KPIs |
| Channel Ops | Onboarding document check (PAN–Aadhaar name match, photo match, missing items), licence expiry list, config change summary | Uploaded documents, audit |

**Architecture**

- All AI calls go through a server-side **AI gateway** service. The browser never holds an API key.
- Model: **Claude Opus 5.5** (`claude-opus-5-5`) with adaptive thinking for summaries, explanations and document checks. Measure cost and quality in the pilot; move only high-volume, simple tasks (for example bulk document field extraction) to Claude Haiku 5.5 if the evaluation shows equal quality.
- **Tools, not free text, for data.** The assistant calls read-only portal tools (get_premium_breakdown, list_renewals, team_kpis, onboarding_case) that already apply the user's hierarchy scope. It cannot see data the user cannot see.
- **PII masking** before the call: Aadhaar, PAN, mobile and email are replaced by tokens and restored in the answer.
- **Logging:** every prompt, tool call and answer is written to the audit trail with the user and the screen.
- **Guardrails:** no binding, approval, commission change or outbound message without a person clicking the button. Answers show their data source. Regulatory statements come from an approved knowledge base, not model memory.
- **Evaluation:** a test set of 200 real questions per role, graded before each prompt or model change.

---

## 11. Core data model (portal-owned)

| Entity | Key fields |
|---|---|
| Agent | agent_code, type (agent / POSP / MISP), licence_no, licence_expiry, PAN (masked), bank (tokenised), status, joined_on |
| HierarchyLink | child_id, parent_id, level, effective_from, effective_to |
| OnboardingCase | case_id, applicant, stage, stage_since, documents[], training_hours, exam_score, recruiter_id |
| Quote | quote_id, product, customer_ref, agent_code, status, easypa_quote_no |
| QuoteVersion | quote_id, version_no, inputs (JSON), premium_lines[], total, created_by, created_at |
| Approval | approval_id, type, reference, requested_by, level, decision, decided_by, decided_at |
| RateCard | product, component, nb_rate, renewal_rate, version, effective_from, maker, checker |
| CommissionLine | policy_no, agent_code, premium_received, rate, amount, tds, period, status |
| Contest | contest_id, rule, period, eligibility, reward |
| KpiDefinition | role, kpi, target, unit, weight, lower_is_better, version |
| SlaDefinition | process, start_event, end_event, sla, unit, owner, escalate_to |
| TatEvent | process, reference, start_at, end_at, paused_minutes, breached |
| AuditEvent | at, user, role, module, action, reference, before, after, ip, channel |

Policy, customer master, premium, receipt and claim data stay in InsureMO and are read through APIs or a replicated reporting store.

---

## 12. InsureMO Easy Apps integration

| Portal step | Easy Apps service | Direction |
|---|---|---|
| Premium calculation | Easy PA rating / calculate | Portal → Easy PA |
| Save quote, version | Easy PA quote create / update | Portal → Easy PA |
| Underwriting referral | Easy PA UW rules + referral task | Easy PA → Portal (status callback) |
| Proposal and issue | Easy PA proposal, issue policy | Portal → Easy PA |
| Endorsement | Easy PA endorsement | Portal → Easy PA |
| Payment and receipt | BCP receipt, collection | Gateway → BCP → Portal |
| Premium due, instalments, CD balance | BCP | BCP → Portal |
| Claim status for renewal and NCB | Easy Claim | Easy Claim → Portal |
| Policy documents | Easy PA document service | Easy PA → Portal |

API details (endpoints, authentication, field names) are to be confirmed with the InsureMO team; the existing field mapping for the motor demo is in `../nxsure-agent-portal/FIELD-MAPPING.md`.

---

## 13. Roadmap

| Phase | Scope | Duration (indicative) |
|---|---|---|
| 0. Discovery | Workshops on hierarchy, commission policy, KPIs and SLAs; Easy Apps API catalogue; data migration of agents | 4 weeks |
| 1. Sell (MVP) | Agent onboarding, hierarchy, motor retail and health retail quote-to-issue, payments, audit, agent and SM dashboards | 12 weeks |
| 2. Scale | Motor fleet, GMS, travel, quote versions and approvals, commission statements, RH and India dashboards, TAT monitor | 10 weeks |
| 3. Reward and optimise | Contests, KPI scorecards, Saathi AI (agent copilot first, then manager insights, then ops document checks), WhatsApp journeys | 8 weeks |

[guessing] Durations assume one squad of 8–10 people per phase and a working Easy Apps sandbox from week 1.

---

## 14. Open questions for NxSure

1. Commission policy: rates by product and channel, and the EoM headroom by line.
2. Hierarchy levels below Sales Manager (team leaders? clusters?).
3. Delegation-of-authority limits for discounts and GMS referrals.
4. Which KPIs are already reported to the board, so the portal uses the same definitions.
5. Clock rules for each SLA (business hours or calendar, pause rules).
6. Easy Apps API access: sandbox host, authentication method, rate limits.
7. Data residency and AI usage approval from the information security team.
