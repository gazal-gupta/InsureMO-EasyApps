# INSURE360 — distribution platform prototype (NxSure demo tenant)

Clickable prototype of the INSURE360 blueprint as a **standalone** platform (not linked to InsureMO): Motor (retail, fleet), Health (retail, GMS), retail Travel, Commercial Property and Universal Cover. INSURE360 holds the rating configuration, policy register, receipt ledger and a derived journal.

- **Open `insure360.html`** in a browser. There is no build step and no server. `partner-360.html` redirects to it.
- **View as** (top bar) switches between 11 roles. Every switch is written to the audit trail.
- **Ctrl K** opens search. Results are limited to your role and scope.
- **AI assist** opens 7 assistants with cited answers and guardrails. Every answer is logged.
- **Controls test** runs 30 controls live: the blueprint's 16 acceptance scenarios plus 14 for the standalone platform.
- **Configuration Admin** changes rates, rules, hierarchy levels, permissions and users; every change is versioned or audited.
- **Reset demo data** is on the Blueprint & architecture page. Data is kept in this browser (localStorage key `insure360-v6`)
- **Guided tour:** click “Tour” in the top bar. Five storylines switch role and screen for you and say what to click. Use this for client demos..
- **Tenant theme:** INSURE360 (default) or NxSure. Switch it as Configuration Admin under KPI, SLA & branding.

## Demo path (35 minutes)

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
8. **Compliance: controls.** Open Controls test (30/30), then AI oversight and Audit trail with correlation IDs.
9. **Configuration Admin: change a rate.** In the Configuration studio, change the insurer OD discount, look at the impact on the reference quotes, and submit with a reason. Switch to India Head and approve it in Approvals (the author cannot approve). A new motor quote uses the new version; saved versions keep theirs. Roll back from the Versions tab.
10. **Configuration Admin: change the hierarchy.** Under Agent hierarchy setup, add a Cluster level, create “Pune Metro” under West, and move the Pune branch under it. Under Users, roles & permissions, change a permission or add a user.
11. **Finance: receipts.** In the Receipt ledger, record a cheque (cash above the limit is refused), then mark it dishonoured: the policy becomes void and its commission is reversed.
12. **Finance: reconciliation.** Auto-match the bank statement, confirm the suggested lines, create a receipt from an unknown credit, and book bank charges until the statement agrees. Then check the trial balance and the month-close list on the Finance dashboard.
13. **Agent: fleet and portfolio.** In Motor fleet, add a vehicle, set vehicles older than 7 years to liability only, edit the 3-year claims experience and download the schedule. Open My motor book (or Motor portfolio as Regional Head).

14. **Claims.** As Agent, intimate a claim from Claims or Policy 360 (a future loss date or an unpaid policy is refused). As Operations, tick the documents, assess and approve within the executive limit; open CL-26-7815 to see that a larger claim needs the Claims Manager. As Finance, release the payment. As Operations, close the claim. The journal shows the reserve and the payment.
15. **Reports and renewals.** As Finance, open Reports and download the journal export (blocked if a GL code is missing). As India Head, a personal-data report needs export approval. As Agent, open Policies → Renewal notices and send the due notices.

16. **Pro-rata servicing.** On a policy, request an endorsement and change the effective date: the premium follows the days remaining. Cancel with “Free-look” after the window (refused) and with “Vehicle sold” (refund after retention). A paid claim removes the refund.

17. **Offers and campaigns.** As Finance, open Offers & campaigns and click New offer: 30% on travel is refused by the guardrail; 12% is accepted and submitted. As India Head, approve it in Approvals (the author cannot). As Agent, open a Travel quote and pick “New Year Travel Fest” in the premium card: the discount is its own line and commission falls. A liability-only motor quote gets no offer; “Year-End Motor Renewals” appears only on renewal quotes. As Finance, pause an offer and open Performance. Then open a Motor fleet renewal quote and a Group health quote: the seeded “Fleet Renewal Loyalty” (own damage only) and “SME Group Cover Welcome” (net premium) show as available; raise the claims figures in the fleet experience table until the claims ratio passes 70% and the offer is withdrawn with the reason shown.

## Online copy

`python3 -I build_online.py out.html` builds one self-contained page with neutral names (no client, bank, gateway or hospital names). Downloads are switched off in the online viewer and the page says so. The online link is private until shared from the page's Share menu. The zip keeps the original NxSure names.

## Files

| File | Content |
|---|---|
| `assets/data.js`, `assets/data-ext.js` | Seed data, retail and commercial rating engines (illustrative), catalogue, KPI register, documents |
| `assets/rating.js` | Configurable motor and fleet rating, referral rules, tax wrapper, motor portfolio, receipts and bank seed data |
| `assets/app-admin.js` | Configuration studio, agent hierarchy setup, users, roles and permissions |
| `assets/app-fin.js` | Finance dashboard, journal and trial balance, receipt ledger, reconciliation, motor portfolio, standalone controls |
| `assets/app-claims.js` | Claims register and claim life cycle, renewal notices, report centre, configuration maker-checker, claims controls |
| `assets/app-tour.js` | Guided demo tour (five storylines) and servicing controls |
| `assets/app-offers.js` | Offers and campaigns: register, approval, eligibility, quote integration, performance, controls |
| `assets/domain.js` | Domain services: authority, scope, versions, payment state machine, issuance, commission, consent, SLA clock |
| `assets/app-core.js` | Shell, navigation per persona, context bar, command palette, charts |
| `assets/app-ai.js` | AI assistants, retrieval with citations, guardrails, decision logging |
| `assets/app-sales.js` | Agent journeys, quote workbench, versions, proposal, payment, issuance, earnings |
| `assets/app-mgmt.js` | Cockpits, agents, approvals, onboarding, hierarchy, campaigns, configuration, roles, audit, risk, TAT, KPI |
| `assets/app-ops.js` | Work queue, referral desk, reconciliation, commission ledger, CRM, Policy 360, servicing |
| `assets/app-gov.js` | Catalogue, rules, KPI register, privacy, AI oversight, controls test, blueprint coverage |
| `DESIGN.md` | Solution design and where it departs from the blueprint |

18. **Book transfer.** As the Branch Manager open Book transfers: BK-26-003 is waiting. Click New transfer to see the rules (a customer request needs a consent reference; the new agent must be licensed, trained and authorised for each product). As the Regional Head open the transfer and click Approve transfer on the page (the requester cannot; above the policy limit or across regions it needs the India Head). If the new agent is no longer eligible, the page shows why and disables Approve. The table shows each agent's share of the next renewal commission, marked "if approved today" until approval. Earned commission stays with the selling agent.
19. **Payout request.** As the Agent open My payouts: payable commission, clawback, TDS and the next payout day. Click Request payout: the panel becomes a request card with the amount and three steps, and a Cancel request button until Finance prepares it. You can also download the statement as CSV. As Finance open Payout requests and click the row to see the working and the commission lines. Click Prepare, then approve as the second person. The lines become Paid. Reject is on the detail page and needs a written reason.
20. **Help desk.** As the Agent raise a Commission ticket. As Finance open it, write a reply and use Ask the agent for information (the response clock stops), then Resolve with a written note. Reply is the main action. Operations cannot answer a Commission ticket. TK-26-0088 shows a breached response time and links to the Commission ledger.
21. **Lead routing.** As the Branch Manager open Lead desk and capture a lead: a Pune web lead goes to the least-loaded eligible agent (rule R3); Nagpur has no branch and waits in the pool for you to assign. The referral field appears only for the source Customer referral. As the Agent each lead has one main button and a Follow up menu. In the Configuration studio the tabs Book transfer rules, Payout calendar, Help desk SLA and Lead routing hold every number.

All premiums, rates, limits and regulatory values are illustrative and must be confirmed with the insurer's underwriting, finance and compliance teams.
