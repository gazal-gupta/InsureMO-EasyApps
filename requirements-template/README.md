# NxSure requirement baseline pack

Workshop baseline for NxSure's InsureMO implementation: an anonymised Indian general insurance requirement baseline, with each row tagged against our scope response v3 (Release 1, Release 2, follower-only or change request).

## The pack (`NxSure_Requirement_Pack/`, keep all files in one folder so links work)

| File | What it holds |
|---|---|
| `NxSure_00_Readme_and_Workshop_Plan.xlsx` | Start here: read me, links to every file, workshop plan (with the file to open per session), scope matrix, decisions, coverage evidence |
| `NxSure_01_Requirements_Baseline.xlsx` | Curated baseline: ~300 requirements in 38 areas, products, 13 journeys, rules, rating, authority matrix, masters, integrations, documents, reports, accounting, roles, live summary |
| `NxSure_02` to `NxSure_10` | One detail pack per workshop: 5,102 baseline items, 193 commercial lines rows (CL- IDs, mostly in pack 05) and 51 health rating-parameter tables, in tabs by type (product definition, data attributes, rating, rules, endorsement types, functional, masters, integrations, reports, accounting) |
| `NxSure_11_Commercial_Lines_Market_Reference.xlsx` | India commercial lines reference: 38 products (property, engineering, marine, liability, financial lines, packages) with covers, premium basis, rating parameters, deductibles, rules and system requirements. Read-only: NxSure answers its rows in the detail packs under the same CL- IDs. Direct writing is a change request under scope response v3. |
| `NxSure_12_Market_Benchmark.xlsx` | Market benchmark from public insurer pages, wordings and IRDAI circulars: rounds B (Release 1-2 products), A (PA, fleet, engineering, marine, liability, travel depth) and C (home, shopkeeper package, group medical, cyber, surety, employees' compensation): 57 benchmark rows, 12 product ideas, 6 corrections applied to files 01 and 11. Built by `build_benchmark.py` from `content_benchmark.py`. |

## How it is built

| File | Role |
|---|---|
| `extract_baseline.py` | Reads the client-confidential Indian Insurance Playbook (`index.html`), removes client, brand, vendor, bank-partner, other-insurer and people names, contacts, links and file names, masks rate and factor values from rating workbooks, and writes `baseline_items.json`. Run it only where the playbook is available. |
| `baseline_items.json` | Anonymised detailed baseline (the only extract committed). |
| `content_requirements.py`, `content_other.py` | Curated baseline content (one row per line, `|` between columns), including travel, motor fleet, group medical and channel rows. |
| `coverage_counts.json` | Aggregate counts from the source programme. |
| `content_commercial.py`, `commercial_items.py`, `build_commercial.py` | Commercial lines content; `commercial_items.py` maps each row to one workshop pack; `build_commercial.py` builds file 11 (run before `build_template.py`). |
| `build_template.py` | Builds files 00 to 10: `python3 -I build_template.py` then recalculate each file with the xlsx skill's `recalc.py`. |
| `Kearney_reply.md` | Draft reply to Kearney on accelerating requirements gathering. |

## Rules
- Anonymous: before sharing, run a whole-word scan of the built files for the source client, vendor, bank and people names (see `extract_baseline.py` for the list).
- Rates from the source programme are never included; rating parameters (factors, bands) are.
- Amounts, limits, timelines and authority bands are illustrative; regulatory references must be confirmed by the insurer's Compliance team.
- Scope tags follow our scope response v3; update `SCOPE` in `extract_baseline.py` and `SCOPE_BY_APPLIES` / `PROD_SCOPE` / `LINE_DEFAULT` in `build_template.py` if the commercial scope changes.
- Edit the content files and rebuild. Do not edit the workbooks by hand.
