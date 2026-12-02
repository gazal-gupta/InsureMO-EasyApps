# INSURE360 — distribution platform prototype (NxSure demo tenant)

Clickable prototype of the INSURE360 blueprint on InsureMO Easy Apps: Motor (retail, fleet), Health (retail, GMS), retail Travel, Commercial Property and Universal Cover.

- **Open `insure360.html`** in a browser. There is no build step and no server. `partner-360.html` redirects to it.
- **View as** (top bar) switches between 10 roles. Every switch is written to the audit trail.
- **Ctrl K** opens search. Results are limited to your role and scope.
- **AI assist** opens 7 assistants with cited answers and guardrails. Every answer is logged.
- **Controls test** runs the blueprint's 16 acceptance scenarios live.
- **Reset demo data** is on the Blueprint & architecture page. Data is kept in this browser (localStorage key `insure360-v2`).
- **Tenant theme:** INSURE360 (default) or NxSure. Switch it as Configuration Admin under KPI, SLA & branding.

## Demo path (15 minutes)

1. **Agent: create a quote.** Open Overview, then Quote workbench, then Motor. Save v1, then click "Select v1 & start proposal" and verify KYC.
2. **Agent: take payment.** In the payment console:
   - Click "Send payment link".
   - Click "Customer returns: page says success". The state stays Pending.
   - Click "Provider webhook: payment captured".
   - Click "Replay the same webhook". It is ignored as a duplicate.
3. **Agent: issue the policy.** Click "Request issuance (PAS times out)", then "Retry issuance". One policy is issued, followed by a commission line.
4. **Agent: create a referral.** Set the motor IDV adjustment to 15% and save. The referral blocks the proposal.
5. **Underwriter: decide.** On the Referral desk, accept with 10% loading and a rationale. A loaded v2 is created. Back as Agent, the proposal now uses v2.
6. **Operations, then Regional Head: hierarchy change.** Operations requests a move under Hierarchy. The Regional Head approves it under Approvals. Past policies keep their Pune snapshot.
7. **Finance: maker-checker.** In the commission ledger, the payout batch cannot be approved by its maker. In reconciliation, propose a match and then approve it as checker.
8. **Compliance: controls.** Open Controls test (16/16), then AI oversight and Audit trail with correlation IDs.

## Files

| File | Content |
|---|---|
| `assets/data.js`, `assets/data-ext.js` | Seed data, retail and commercial rating engines (illustrative), catalogue, KPI register, documents |
| `assets/domain.js` | Domain services: authority, scope, versions, payment state machine, issuance, commission, consent, SLA clock |
| `assets/app-core.js` | Shell, navigation per persona, context bar, command palette, charts |
| `assets/app-ai.js` | AI assistants, retrieval with citations, guardrails, decision logging |
| `assets/app-sales.js` | Agent journeys, quote workbench, versions, proposal, payment, issuance, earnings |
| `assets/app-mgmt.js` | Cockpits, agents, approvals, onboarding, hierarchy, campaigns, configuration, roles, audit, risk, TAT, KPI |
| `assets/app-ops.js` | Work queue, referral desk, reconciliation, commission ledger, CRM, Policy 360, servicing |
| `assets/app-gov.js` | Catalogue, rules, KPI register, privacy, AI oversight, controls test, blueprint coverage |
| `DESIGN.md` | Solution design and where it departs from the blueprint |

All premiums, rates, limits and regulatory values are illustrative and must be confirmed with the insurer's underwriting, finance and compliance teams.
