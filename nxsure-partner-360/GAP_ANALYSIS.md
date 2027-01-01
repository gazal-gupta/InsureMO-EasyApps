# INSURE360: gap analysis against leading agent and distribution portals

Date: 2026-12-31. Scope: prototype v6 (offers for motor, fleet, health, group health, travel).

## How to read this

- **Sources are vendor pages and app-store listings** (list at the end). They describe what vendors say they offer, not how well it works. Confidence tags: [certain] = stated on a source page and found or not found in our code; [likely] = strong inference; [guessing] = my judgement.
- **I read search excerpts, not full pages.** Treat a feature as "seen in" a platform, not as fully specified there.
- **Two kinds of portal were compared, and they are not the same thing:**
  - *Partner apps run by brokers* (PBPartners, TurtlemintPro). They sell many insurers' products. Their strength is the agent's daily experience.
  - *Carrier-side distribution platforms* (Duck Creek, Vertafore, Majesco, AgentLocus, Flying Fish One, INT, Decerto). They serve one insurer. Their strength is control: onboarding, licences, hierarchy and commission.
- INSURE360 is a carrier-side platform for one insurer. So the carrier-side list is the benchmark for **control**, and the partner apps are the benchmark for **agent experience**. Multi-insurer quote comparison is not a gap for us. Do not copy it.

## What the leading portals offer

| Area | PBPartners | TurtlemintPro | Carrier-side platforms |
|---|---|---|---|
| Onboarding | Mobile OTP sign-up, 15 hours training, exam, then sell | App onboarding, no paperwork, certification in days | Digital forms, e-sign, background check, licence check, just-in-time appointment |
| Selling | Quotes from 51+ insurers, end-to-end journeys | Quotes from 45+ insurers, paperless issue | Quote, bind, endorse, renew in one portal; mobile |
| Leads and renewals | Capture leads, follow-up, renewal list | Lead tracking, renewal reminders, share lead forms | Lead routing, task management, call reports, prospects before onboarding |
| Money | Dashboard of premium and commission, on-demand payout, payout breakdown | Payout twice a month, earnings view | Commission by hierarchy, adjustments, statements, clawback, incentives, contingent and profit-share plans |
| Growth | Training academy, loyalty tiers, rewards | Academy with 560+ courses, flyers, personalised website | Leaderboards and badges, performance and persistency by channel |
| Support | Endorsement tickets, dedicated support partner | In-app claim raising and tracking, relationship manager | Agency self-service: change requests, inquiries |
| Reach | App in several languages, small-town focus | Several Indian languages | Mobile-first, with 40 to 60 percent of access from phones |
| Intelligence | Life illustrations | Marketing material by WhatsApp | Embedded AI assistant, dashboards |

## Where INSURE360 already matches or leads

These were confirmed in the code. [certain]

- 10-plus roles with dashboards from agent to India Head; hierarchy setup with configurable levels; KPI register with target, weight and RAG; persistency and retention per agent.
- Authority-to-solicit check (licence valid, training complete, product authorised) before a quote. This matches the "is this producer allowed to sell" check at the carrier-side platforms.
- Maker-checker on configuration, rating, commission payout, offers and claims; audit trail; immutable quote versions.
- Commission ledger with clawback on cancellation, and commission reduced by an offer discount.
- Quote, proposal, payment state machine, idempotent issuance, endorsement and cancellation with refund.
- Receipt ledger, bank and gateway reconciliation, derived journal, GST and TDS.
- Claims register, offers and campaigns, renewal notices, report centre, seven AI assistants with guardrails, guided tour.

The platforms above sell governance and AI as differentiators. We already have more of both than most of the pages describe. [likely]

## Gaps

Priority is my judgement for a pilot with a real insurer: **A** = a pilot will be questioned without it; **B** = clear value, build after A; **C** = later or only if the client asks.

| # | Gap | Seen in | Why it matters | In INSURE360 today | Priority |
|---|---|---|---|---|---|
| 1 | **Book transfer and renewal ownership.** Rules for who earns renewal commission when a customer moves to another agent, an agent leaves, or a branch is merged. | Carrier platforms (book rolls, hierarchy changes, mergers); a PBPartners user review complains that renewal commission stays with the old agent when a new agent does the work | Agents leave and customers change agents. Without a rule, commission disputes start in the first renewal season. | Hierarchy moves exist. No book transfer, no renewal-ownership rule. | **A**, built in v7 |
| 2 | **Agent payout request and statement.** Agent sees earned, held and payable commission, requests payout inside the payout calendar, downloads a statement. | PBPartners on-demand payout and payout breakdown; TurtlemintPro payouts twice a month; carrier platforms' commission statements | Commission transparency is the first reason agents stay or leave. | Finance maker-checker payout exists. No agent-side request, calendar or statement. | **A**, built in v7 |
| 3 | **Agent helpdesk and commission query.** A ticket with status and SLA for payout, commission, policy and endorsement queries. | PBPartners endorsement tickets and support partner; carrier platforms' self-service requests | Without it, queries go to branch managers by phone and are not measured. | Work queue and service requests exist for customers. No agent-to-insurer ticket. | **A**, built in v7 |
| 4 | **Lead routing and capture.** Capture from forms and links, assign by territory and product, follow-up reminders, source and conversion tracking. | PBPartners, TurtlemintPro, Decerto lead management for a 40,000-agent insurer | Leads decide sales volume. A distribution platform that cannot route leads is a policy desk, not a sales tool. | Leads and CRM with consent exist. Routing is only mentioned in the agent profile text. | **A**, built in v7 |
| 5 | **Regulatory channel readiness.** Design the integration points for Bima Sugam (unified marketplace), Bima Vahak (new women-led channel) and insurance repository or e-insurance account deposit. | Indian regulatory sources: Bima Sugam phased launch from late 2025, motor, health and term products expected around November 2026; platform build guides name repository integration | A new insurer platform that ignores the national marketplace will be asked about it in the first client workshop. | None. | **A** (design only), written in DESIGN.md 10a |
| 6 | **Agent training academy.** Course catalogue, progress, exam, certificate; blocks selling until the 15-hour POSP training and exam are done. | PBPartners training; TurtlemintPro academy with 560+ courses; INT learning hub with certification | IRDAI requires a point-of-sales person to complete 15 hours of training and pass an exam before selling, run by the insurer or intermediary. [likely] | Training hours and exam score are stored. No course delivery. | **B** |
| 7 | **Electronic signature.** Agent contract signing and customer proposal consent by Aadhaar eSign or OTP. | Carrier platforms (e-signature in onboarding); INT onboarding | A signed proposal and a signed agency contract are the first documents an auditor asks for. | KYC options exist in the proposal. No e-sign step. | **B** |
| 8 | **Gamification and recognition.** Leaderboard, badges, tiers, streaks. | PBPartners loyalty tiers; INT case study: 32 percent more monthly logins and 41 percent more lead-to-policy conversion after leaderboards and badges [vendor claim, not verified] | Agents are paid by results and compare with peers. Recognition costs little. | Incentive campaigns only. | **B** |
| 9 | **Auto-renewal mandate.** UPI AutoPay or e-NACH consent at issue, with a reminder before the debit. | Not on the vendor pages; my addition for Indian renewals [likely] | Motor and health renewals lapse mostly through missed payment, not through choice. | No mandate or recurring payment. | **B** |
| 10 | **Marketing kit.** Product flyers and quote pages the agent can share with their name and code, personalised web page, WhatsApp share. | TurtlemintPro free flyers and personalised website; PBPartners | It helps small-town agents who have no marketing material. | AI drafts a WhatsApp message. No flyers, no personal page. | **B** |
| 11 | **Local languages.** Hindi and at least two regional languages in the agent app and customer messages. | TurtlemintPro app in several Indian languages; PBPartners small-town focus | A channel built for towns outside the top 30 cities will not work in English only. [likely] | English only. | **B** |
| 12 | **Installable mobile app.** Home-screen install, offline view of today's tasks, push notifications. | Carrier platforms (40 to 60 percent of access from phones); both partner apps | A portal that works only online loses a day in poor coverage. | Responsive at phone width. Not installable, no offline. (The earlier NxSure demo pages are installable.) | **B** |
| 13 | **Commission models beyond a flat rate.** Rates graded by policy year, contingent commission and profit sharing, per-agent exceptions. | Vertafore (contingent commission, bonus programs); AgentLocus (policy-year graded schedules) | Insurers pay more for renewals and for good loss ratios. | Configurable rates and offers. No policy-year grading or profit share found. | **B** |
| 14 | **Agent recruitment pipeline.** Prospect list, referral by an existing agent, applicant status before onboarding. | Duck Creek (prospects before onboarding); UNIT (candidate profiles) | It is the top of the agent funnel and feeds onboarding. | Onboarding starts at the application. A few invite references only. | **C** |
| 15 | **Commission what-if.** Agent enters a case and sees projected commission, including offer effect. | Decerto (projected payout when a policy binds) | It helps agents choose what to sell. | Commission is shown on the quote. No simulator. | **C** |
| 16 | **Partner API and sandbox.** APIs for banks, web aggregators and larger partners to quote and issue. | TurtlemintPro (OneAPI, DigitalCore); carrier platforms (ecosystem connectivity) | Moves the platform from a portal to a channel platform. | Not in scope. | **C** |
| 17 | **Customer self-service portal.** Customer sees policy, pays, renews, raises a claim. | Both partner apps (customer side) | Reduces agent workload at renewals. | Payment links only. | **C** (separate product) |

### Not a gap

- **Multi-insurer comparison.** PBPartners and TurtlemintPro compare 45 to 51 insurers because they are brokers. NxSure sells its own products. Do not build it.
- **US licence systems (NIPR, state appointments).** Not relevant in India. The equivalent here is the IRDAI licence and the insurer's code, which the authority-to-solicit check already covers.

## Recommendation

1. **Build the next release around gaps 1 to 4.** All four are about agent trust and money, which is where agents and insurers have disputes. They also need no outside integration, so they can be demonstrated fully in the prototype.
2. **Handle gap 5 in the design document, not in code.** Add a section that names the Bima Sugam, Bima Vahak and repository integration points and which module owns each. The rules are still being rolled out, so a build now would be guesswork. [likely]
3. **Pick two of gaps 6 to 12 for the client workshop,** based on the client's channel. A town-based POSP channel needs 6, 11 and 12. A salaried agency force needs 8 and 13.
4. **Do not try to cover all 17.** A client pilot is judged on whether commission is right, controls work and agents come back, not on feature count.

## Sources

- PBPartners app listings: https://apps.apple.com/in/app/pbpartners/id1622463975 and https://play.google.com/store/apps/details?hl=en_IN&id=com.pbpartners.consumer ; POSP page https://pbpartners.policybazaar.com
- TurtlemintPro: https://play.google.com/store/apps/details?hl=en&id=in.mintpro ; sign-up page https://app.turtlemintpro.com/signup ; investor presentation Q4 FY26 on cdn.turtlemint.com
- Duck Creek Distribution Management: https://duckcreek.com/product/distribution-management
- Vertafore Distribution Management Suite: https://vertafore.com/products/dms
- Majesco Distribution Management: https://majesco.com/distribution-management
- AgentLocus: https://agentlocus.com/platform ; Flying Fish One: https://flyingfishone.com/Domains/Insurance_Agent_Broker_Portals.html ; INT Agent Portal case: https://intglobal.com/wp-content/uploads/2025/07/Agent-Portal.pdf ; UNIT: https://unit.com.vn/agency-portal
- Decerto agent portal guides: https://decerto.com/us/post/insurance-agent-portal-guide
- Indian regulation and channel notes: https://sarvada.ai/market-trends/posp-channel-explained-distribution-mix-india-2026 ; https://monocept.com/insights/blog-post/bima-sugam-explained-irdai-insurance-marketplace ; https://legal500.com/intelligence/india/insurance/bima-vahak-latest-distribution-channel-in-the-insurance-sector ; https://engineerbabu.com/blog/insurance-distribution-platform-development
