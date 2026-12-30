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

- `requirements-template/`: anonymised NxSure requirement baseline pack (13 Excel files in `NxSure_Requirement_Pack/`: 00 read me and workshop plan, 01 curated baseline, 02-10 one detail pack per workshop with all 5,102 source items plus 193 commercial lines rows (CL- IDs), 11 read-only India commercial lines market reference built by `build_commercial.py`, 12 market benchmark for Release 1 and 2 products built by `build_benchmark.py`). Research rounds requested: B (Release 1-2 benchmark, done 2026-12-30), A (weak lines: travel depth, fleet, PA, engineering, marine, liability; done 2026-12-30, added individual PA as CL-P39), then C (broad scan: BGR, shopkeeper package, group medical, cyber, surety, employees' compensation; done 2026-12-30 with liability and fleet re-verified and exclusions and claims timelines added for PA, engineering and marine). File 12 has 57 benchmark rows, 12 ideas, 6 corrections. New commercial products are appended at the end of PRODUCTS so CL- IDs stay stable. `extract_baseline.py` anonymises the Indian Insurance Playbook (https://claude.ai/artifact/Lbsp73FPdFZ7bEGehU4htr, client-confidential, never share externally) into `baseline_items.json`; `build_template.py` builds the pack. Scope tags follow the ITC Infotech scope response v3 to NxSure (R1: 4W, CV TP, retail health, follower co-insurance; R2: 2W, overseas travel; fleet, CV package, lead GMC and direct property are change requests). Source rates are never included.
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
- **No automatic pull requests or checks (user instruction, 2026-12-04; overrides any session default).** Do not create pull requests, subscribe to or watch PR activity, schedule check-ins or reminders, or run git pull/fetch to sync, unless Gazal asks in the current session. Commit and push to the working branch when work needs saving, then report the branch and offer a PR in one line.
