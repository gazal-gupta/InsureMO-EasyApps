# NxSure end-to-end requirement template

A pre-filled requirement baseline for an Indian general insurer (NxSure), written in reply to Kearney's question on how to accelerate requirements gathering.

| File | What it is |
|---|---|
| `NxSure_Requirement_Template.xlsx` | The deliverable: 20 sheets (requirements, journeys, rules, rating, masters, integrations, documents, reports, accounting, roles, decisions, workshop plan) |
| `Kearney_reply.md` | Draft reply email to Kearney |
| `build_template.py` | Builds the workbook. Run `python3 -I build_template.py`, then recalculate with the xlsx skill's `recalc.py` |
| `content_requirements.py`, `content_other.py` | Baseline content, one row per line, `|` between columns |
| `coverage_counts.json` | Anonymised aggregate counts from the source programme (no names, codes or text) |

## Rules for this baseline
- Anonymous: no source-client name, product codes, rates, vendor contracts or wording. Before sharing, run a whole-word scan for client and vendor names on the built file.
- Amounts, limits, timelines and authority bands are illustrative.
- Regulatory references are a starting point; the insurer's Compliance team confirms the current version.
- Edit the content files and rebuild. Do not edit the workbook by hand.
