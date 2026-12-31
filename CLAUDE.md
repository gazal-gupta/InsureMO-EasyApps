# Project memory: InsureMO Easy Apps learning suite

## What this repo is
Learning material for the InsureMO Easy Apps modules for business analysts, testers and developers: one offline guide per module, and one combined Easy Apps guide that joins them.

| Main module | Folder | Engine | Shared page |
|---|---|---|---|
| Policy (Easy PA) | `easypa-learning-guide/` | `easypa-learning-guide/engine/` | https://claude.ai/artifact/6knf7mwoDjGiwThXqNok9q |
| Billing (BCP) | `bcp-learning-guide/` | `.claude/skills/insuremo-learning-guide/engine/` (v2) | https://claude.ai/artifact/FWXe2xvipxCwKW1SiVvujR |
| Claims (Easy Claim) | `claims-learning-guide/` | `claims-learning-guide/index.html` + `build_standalone.py` | https://claude.ai/artifact/CM4Zi8GHUscx1H6NuPd2KM |
| Reinsurance (XRI) | `reinsurance-learning-guide/` | `reinsurance-learning-guide/src/` (v2 template) | https://claude.ai/artifact/Q3LqqcJvLVLntmFCZATymY |
| **Easy Apps (all four)** | `easyapps-learning-guide/` | `easyapps-learning-guide/src/` + `build/` | https://claude.ai/artifact/D4YUYkPsfJHucPw8yUpiW7 |

- `nxsure-agent-portal/`: separate from the learning guides. A clickable PWA prototype for the NxSure client demo (Case 4: partner-entered vehicle data conflicts with VAHAN), plus `motor-endorsement.html` (mid-term change with an open claim). No Easy PA back office screens: the user shows the real Easy PA in another browser, and the pages are to be linked to the real Easy Apps APIs; until then underwriter decisions are recorded from Presenter notes (mock mode). New business flow must not be changed unless asked. Plain `motor-new-business.html` + `manifest.webmanifest` + `sw.js`, no build step; README has the demo script and the assumptions. Palette: green and amber from the NxSure Motor Underwriting screens. Not published as an artifact: it carries the client's name, so the user decides where it is hosted.
- `nxsure-partner-360/`: **INSURE360** distribution platform prototype (NxSure as demo tenant), merging the user's INSURE360 blueprint and clickable prototype with the earlier Partner 360 build. **Standalone since v3 (user decision 2026-12-03): not linked to InsureMO**; INSURE360 owns rating configuration, policy register, receipt ledger, claims register and a derived journal. Open `insure360.html` (`partner-360.html` redirects). 10 roles, 7 products, immutable quote versions (record config version), referral desk, payment state machine, idempotent issuance, commission ledger with maker-checker, CRM with consent, work queue with SLA clock, KPI register, 7 AI assistants with guardrails. v3 adds: Configuration studio (versioned rating/rules, impact preview, publish with reason, rollback; engines read `N.CFG` in `assets/rating.js`), agent hierarchy setup (configurable levels and units in `S.org`), editable permissions and users, finance dashboard with journal/trial balance/GST-TDS/month close, receipt ledger (allocation, cheque dishonour voids policy), bank and gateway reconciliation, fleet schedule tools, motor portfolio. v4 adds: claims (Claims Manager role, registration checks, authority, Finance payment, reserves in journal, NCB reset), configuration maker-checker (India Head approves), report centre with GL mapping, renewal notices. v5 adds: guided tour (`assets/app-tour.js`), pro-rata endorsements and cancellation refunds from configuration (`D.endorsePremium`, `D.cancelRefund`), refund now reaches the journal. v6 adds: offers and campaigns for motor, fleet, health, group health and travel (`assets/app-offers.js`; guardrails in Configuration studio; India Head approves; motor and fleet on own damage only; fleet and group health only on cases with no underwriting referral, user decision 2026-12-31), and a fix for checkboxes inside pop-ups (backdrop handler no longer cancels clicks). Controls test runs 30 checks. localStorage key `insure360-v6`. User asked (2026-12-08) not to create a zip until they ask, at the end with all changes. Online demo copy (single file from `build_online.py`, neutral names) is published at https://claude.ai/artifact/1B9sULWRPgqK1SCpU5y9j5 and is private until the user shares it; republish after changes with the same file path. Never publish the client-named version. User asked (2026-12-05) to work only on the prototype and its design for now. Do not put AI model identifiers in repo files. Not published as an artifact (client name).
- `.claude/skills/insuremo-learning-guide/`: the product-manager skill for the whole suite. SKILL.md has the rebuild command for every guide; `references/` has the data model, feature spec (definition of done), lessons learned, publishing rules and the combined-guide architecture (`easyapps-hub.md`).
- Every shared page is private to the owner until shared from its Share menu. The Easy Apps page is currently set to "Anyone with the link".

## How to work on it
- Change a module guide's engine or data, rebuild it with the command in SKILL.md, run its QA, then rebuild the combined guide (it embeds every module guide). Never edit a generated HTML file by hand.
- Combined guide: `fetch_modules.sh` → `harvest.js` → `build.py --artifact-dir` → `qa.js` (must print ALL PASSED) → commit → republish the light page with its four `m/<key>.html` files to the same URL.
- Before committing a module guide, copy the built HTML alone into an empty folder and run its QA script.
- The BCP engine writes `engine/g_shots.js`; it is generated and ignored by git.

## Decisions made
- Single HTML file per guide with images embedded, so a download works offline (user requirement).
- Shared pages heavier than about 3 MB are published light (page plus separate files): a 6 MB embedded page failed for a Claims viewer. The combined guide's shared page is 0.6 MB and loads each module guide on demand; its offline file is 12 MB with screenshots in WebP.
- Module levels: Start → 0 Insurance business basics → 1 Foundations → 2 Lifecycles → 3 Scenarios → 4 Screens → 5 Cross-module → 6 Fees/GL → 7 Config → 8 Toolkits → Reference (gaps, coverage, glossary) → Assess (tracker, checkpoints, final assessment).
- Combined guide hierarchy: Main module > Sub module (business area) > Capability (source scenario or flow) > Feature (screens and flow), plus a System menu view of the real menus. Module guides run unchanged in iframes and talk to the hub by postMessage, so it works in the artifact sandbox.
- Swimlanes run top to bottom; every diagram has a full-screen view; status-model arrows are numbered in process order; two-way arrows curve on opposite sides.
- The role lens hides less relevant sections and opens role-specific blocks. One role picker in the combined guide drives all four guides.
- Added insurance knowledge is labelled "Domain context"; market rules carry a confidence tag; example amounts are illustrative.
- All guides live on one branch (merged from their build branches and from `main` on 2026-11-10). Each engine rebuilds its guide byte for byte.
- One Claims guide: the published build (`index.html` + `build_standalone.py`) is master. The second build that was on `main` (PR #3) was ported into it and its files removed; it remains in git history.
- `main` was created from an empty initial commit and merged into the first feature branch (force-push was blocked).

## Open items
- **Claims shared page not yet republished.** The published Claims guide now includes the content ported from the second Claims build (10 real-world scenarios, the standard process in one view, plain-words task cards and more). The combined Easy Apps link carries it. To update the Claims link itself: `python3 -I claims-learning-guide/build_light.py claims-learning-guide <scratch>/claims-light.html`, read the live page in full (the publisher requires it; it is 337 KB, so do it in a fresh turn), then publish to its URL.
- **Interfaces to confirm with the InsureMO platform team** before requirements or tests are locked: Claims to XRI (no specification in either source), Easy PA to XRI (only the Easy PA guide has fields), XRI to GL (direct or through BCP not stated), RI fee codes in BCP.
- **Source gaps:** 72 across the four guides (15 high), listed on the combined guide's Source gaps page. BCP examples: fee codes 700009 vs 403000, sign of 401100, arithmetic errors in the offset examples.
- **PRs:** https://github.com/gazal-gupta/InsureMO-EasyApps/pull/6 (this branch: combined guide, suite merge, skill). It includes the work of drafts #1 (Claims), #4 (XRI, BCP v2) and #5 (Easy PA), which can be closed once #6 merges into its base `claude/loving-rubin-hv650g`; #2 then carries everything to `main`. The user should switch the GitHub default branch to `main`.
- **Backlog:** one engine for all modules (start from XRI v2, port Easy PA numbered status models and Claims lifecycle features); Sales Channel guide (the missing value-chain stage); combined progress in the hub; move the 5.6 MB BCP and 6.8 MB Easy PA shared pages to the light pattern if anyone reports a load failure.

## Working with the user (Gazal)
- Act as a senior insurance consultant and advisor, not an assistant. Challenge assumptions first, and give a recommendation rather than a list of options.
- Tag claims [certain], [likely] or [guessing].
- Simple, professional English for business leaders. No idioms, no filler, no praise.
- The user is building AI, insurance domain and consulting skills (functional and technical): explain the why, with real insurance examples.
- Hold a position when challenged unless given new information.
