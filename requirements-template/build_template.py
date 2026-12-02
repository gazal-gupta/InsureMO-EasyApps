"""Build the NxSure end-to-end requirement template (Excel).

Usage: python3 build_template.py [output.xlsx]
Content lives in content_requirements.py and content_other.py.
Coverage counts (anonymised aggregates only) come from coverage_counts.json.
"""
import json
import os
import sys

from openpyxl import Workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import content_other as C  # noqa: E402
import content_requirements as R  # noqa: E402

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "NxSure_Requirement_Template.xlsx")

CLIENT = "NxSure"
FONT = "Arial"
TEAL = "0E5C63"
TEAL_SOFT = "DCEFEE"
INPUT = "FFF2CC"  # yellow: cells NxSure fills in
GREY = "F2F2F2"
thin = Side(style="thin", color="BFBFBF")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
F_BODY = Font(name=FONT, size=10)
F_HEAD = Font(name=FONT, size=10, bold=True, color="FFFFFF")
F_TITLE = Font(name=FONT, size=16, bold=True, color=TEAL)
F_SUB = Font(name=FONT, size=11, bold=True, color=TEAL)
F_EX = Font(name=FONT, size=10, italic=True, color="7F7F7F")
WRAP = Alignment(wrap_text=True, vertical="top")
CENTER = Alignment(horizontal="center", vertical="top", wrap_text=True)

RESPONSES = ["Accept", "Accept with change", "Not needed", "New (added by NxSure)"]
PRIORITY = ["Must", "Should", "Could", "Won't"]
RELEASE = ["MVP", "Phase 2", "Later", "Not applicable"]
FIT = ["Standard", "Configure", "Build", "Gap", "To assess"]
STATUS = ["Open", "In review", "Agreed", "Signed off"]
SCOPE = ["To confirm", "MVP", "Phase 2", "Later", "Not applicable"]
YESNO = ["Yes", "No"]
LISTS = {"Response": RESPONSES, "Priority": PRIORITY, "Release": RELEASE,
         "Platform fit": FIT, "Status": STATUS, "Scope": SCOPE, "Yes / No": YESNO}
LIST_COL = {k: get_column_letter(i + 1) for i, k in enumerate(LISTS)}

RESP_COLS = ["NxSure response", "NxSure change or comment", "NxSure owner", "Status"]

wb = Workbook()
wb.remove(wb.active)


def rows(block):
    return [[c.strip() for c in ln.split("|")] for ln in block.strip("\n").splitlines() if ln.strip()]


def dv(ws, listname, rng):
    col = LIST_COL[listname]
    n = len(LISTS[listname]) + 1
    v = DataValidation(type="list", formula1=f"=Lists!${col}$2:${col}${n}", allow_blank=True)
    v.error = "Pick a value from the list."
    v.errorTitle = "Invalid value"
    ws.add_data_validation(v)
    v.add(rng)


def table(ws, headers, data, widths, start_row=1, inputs=(), lists=None, freeze="B2", example=None):
    """Write a header row plus data. inputs = header names NxSure fills (yellow)."""
    r0 = start_row
    for j, h in enumerate(headers, 1):
        c = ws.cell(row=r0, column=j, value=h)
        c.font, c.alignment, c.border = F_HEAD, CENTER, BORDER
        c.fill = PatternFill("solid", fgColor=TEAL if h not in inputs else "B7651A")
    r = r0 + 1
    allrows = ([example] if example else []) + data
    for i, row in enumerate(allrows):
        for j, h in enumerate(headers, 1):
            val = row[j - 1] if j - 1 < len(row) else ""
            c = ws.cell(row=r, column=j, value=val if val != "" else None)
            c.font = F_EX if (example and i == 0) else F_BODY
            c.alignment, c.border = WRAP, BORDER
            if h in inputs:
                c.fill = PatternFill("solid", fgColor=INPUT)
        r += 1
    last = r - 1
    for j, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(j)].width = w
    ws.row_dimensions[r0].height = 32
    if freeze:
        ws.freeze_panes = ws.cell(row=r0 + 1, column=ws[freeze].column)
    ws.auto_filter.ref = f"A{r0}:{get_column_letter(len(headers))}{max(last, r0 + 1)}"
    # drop-downs over the data rows plus 200 spare rows for additions
    for h, lname in (lists or {}).items():
        j = headers.index(h) + 1
        L = get_column_letter(j)
        dv(ws, lname, f"{L}{r0 + 1}:{L}{last + 200}")
        for rr in range(last + 1, last + 201):
            ws.cell(row=rr, column=j).fill = PatternFill("solid", fgColor=INPUT)
    ws.sheet_view.zoomScale = 90
    return last


def title(ws, text, sub=None):
    ws["A1"] = text
    ws["A1"].font = F_TITLE
    if sub:
        ws["A2"] = sub
        ws["A2"].font = Font(name=FONT, size=10, italic=True, color="595959")
    return 4


STD_LISTS = {"NxSure response": "Response", "Status": "Status"}

# ---------------------------------------------------------------- Read me
ws = wb.create_sheet("Read me")
ws.sheet_view.showGridLines = False
ws.column_dimensions["A"].width = 28
ws.column_dimensions["B"].width = 110
ws["A1"] = f"{CLIENT} - end-to-end business and technical requirement template"
ws["A1"].font = F_TITLE
ws["A2"] = "Indian general insurance | Motor, health, property and commercial | Policy, claims, billing, reinsurance, accounting and common modules"
ws["A2"].font = Font(name=FONT, size=10, italic=True, color="595959")
readme = [
    ("Purpose", "Speed up requirement gathering. This workbook is pre-filled with a baseline of requirements, journeys, rules, masters, "
                "integrations, documents, reports and accounting events that a typical Indian general insurer needs. "
                f"{CLIENT} reviews and responds, instead of starting from a blank page."),
    ("Where the baseline comes from", "It is distilled from a completed Indian general insurance implementation with the same product portfolio "
                "(5,181 requirement items from 333 source documents and 1,180 test cases; see the Coverage evidence sheet). "
                "The source insurer's name, product codes, rates, vendor contracts and wording are NOT included. All text is rewritten as a generic baseline."),
    ("How it speeds things up", "1) Send the workbook as a pre-read.  2) Business owners mark each row Accept, Accept with change, Not needed, "
                "or add New rows.  3) Workshops discuss only changes, gaps and open decisions.  4) Signed-off rows become the "
                "requirement baseline and the test basis. In our experience this replaces open-ended discovery with confirmation "
                "and typically shortens the requirement phase by several weeks [estimate - depends on decision speed]."),
    ("How to fill it in", "Fill only the yellow cells (orange headers). Use the drop-down lists. Add new rows at the bottom of any sheet "
                "and mark them 'New (added by NxSure)'. Do not delete baseline rows; mark them 'Not needed' so the decision is recorded. "
                "The grey italic row at the top of the Requirements sheet is an example of a completed response."),
    ("Colour legend", "Teal header = baseline content (prepared by us).   Orange header and yellow cells = NxSure input.   "
                "Grey italic = example row."),
    ("Response values", "Accept = keep as written.  Accept with change = keep, with the change written in the comment column.  "
                "Not needed = out of scope (give the reason).  New = requirement added by NxSure."),
    ("Priority and release", "Priority is our suggested starting point (Must, Should, Could). NxSure can change it. "
                "Release says when it is needed: MVP, Phase 2, Later."),
    ("Platform fit", "Filled by the delivery team after review: Standard (works as delivered), Configure (set-up only), "
                "Build (development needed), Gap (not supported; needs a decision), To assess."),
    ("Regulatory references", "References (IRDAI regulations and master circulars, Insurance Act, Motor Vehicles Act, DPDP Act, GST, "
                "Income-tax Act) are a starting point. NxSure Compliance must confirm the current version and applicability before sign-off."),
    ("Illustrative values", "Limits, amounts, timelines and authority bands are examples only. Replace them with NxSure's approved values."),
]
sheets_desc = [
    ("Summary", "Live progress: baseline rows and NxSure responses by area (formulas)."),
    ("Coverage evidence", "Why the baseline is complete: anonymised counts from the source programme by process area and line of business."),
    ("Scope", "Which process areas apply to which product line, and in which release."),
    ("Products", "Product catalogue: every product and variant in scope."),
    ("Journeys", "13 end-to-end journeys across portals, back office and partners, step by step."),
    ("Requirements", "Master register of functional and technical requirements across 34 areas."),
    ("Product config", "Field-level attribute dictionary: data type, validation, lists, stage, print, rating use."),
    ("Rating", "Rating steps per product: factors, tables and order of calculation."),
    ("Business rules", "Knock-out, referral, warning, validation and derivation rules."),
    ("Authority matrix", "Delegation of authority by transaction and level (illustrative bands)."),
    ("Masters", "Reference data: purpose, fields, owner, source, refresh."),
    ("Integrations", "External and internal interfaces: purpose, direction, pattern, trigger."),
    ("Documents", "Customer, partner and regulatory documents and messages with triggers and channels."),
    ("Reports", "Operational, management and regulatory reports."),
    ("Accounting", "Accounting events with debit and credit for GL mapping."),
    ("Roles", "User roles, tasks and data scope."),
    ("Decisions", "Early decisions that unblock design. Settle these first."),
    ("Workshop plan", "Six-week confirmation plan with pre-reads requested from NxSure."),
    ("Lists", "Values for the drop-down lists."),
]
r = 4
for k, v in readme:
    ws.cell(row=r, column=1, value=k).font = Font(name=FONT, size=10, bold=True, color=TEAL)
    c = ws.cell(row=r, column=2, value=v)
    c.font, c.alignment = F_BODY, WRAP
    ws.cell(row=r, column=1).alignment = WRAP
    ws.row_dimensions[r].height = max(18, 15 * (len(v) // 105 + 1))
    r += 1
r += 1
ws.cell(row=r, column=1, value="Sheets in this workbook").font = F_SUB
r += 1
for k, v in sheets_desc:
    c = ws.cell(row=r, column=1, value=k)
    c.font = Font(name=FONT, size=10, color="0563C1", underline="single")
    c.hyperlink = f"#'{k}'!A1"
    ws.cell(row=r, column=2, value=v).font = F_BODY
    r += 1
r += 1
ws.cell(row=r, column=1, value="Document control").font = F_SUB
for k in ["Prepared by", "Prepared for", "Version", "Date issued", "NxSure sign-off (name, role, date)"]:
    r += 1
    ws.cell(row=r, column=1, value=k).font = F_BODY
    c = ws.cell(row=r, column=2, value={"Prepared for": CLIENT, "Version": "0.1 (baseline for review)"}.get(k))
    c.font, c.border = F_BODY, BORDER
    c.fill = PatternFill("solid", fgColor=INPUT)

# ---------------------------------------------------------------- Requirements (build early: Summary refers to it)
req_rows = []
area_info = {a: (p, m) for a, p, m in R.AREAS}
counters = {}
for ln in R.REQ.strip("\n").splitlines():
    if not ln.strip():
        continue
    parts = [p.strip() for p in ln.split("|")]
    area, sub, typ, applies, stmt, why, acc, prio, ref = (parts + [""] * 9)[:9]
    if area not in area_info:
        raise SystemExit(f"Unknown area: {area}")
    pre, mod = area_info[area]
    counters[pre] = counters.get(pre, 0) + 1
    req_rows.append([f"{pre}-{counters[pre]:03d}", mod, area, sub, typ, applies, stmt, why, acc, prio, "", ref, "", "", "", "", "", ""])

REQ_HEAD = ["Req ID", "Module", "Process area", "Sub-area", "Requirement type", "Applies to", "Requirement (the system shall...)",
            "Why it matters", "Acceptance criterion", "Suggested priority", "Release",
            "Reference (confirm current version)", "NxSure response", "NxSure change or comment", "NxSure owner", "Status",
            "Platform fit", "Open question"]
REQ_INPUTS = {"Release", "NxSure response", "NxSure change or comment", "NxSure owner", "Status", "Platform fit", "Open question"}
example = ["EX-001", "Policy admin", "Example (delete before sign-off)", "Quote validity", "Business rule", "Motor",
           "Set quote validity per product; re-rate an expired quote with current rates.", "Prevents selling on old rates.",
           "An expired quote cannot be converted without re-rating.", "Must", "MVP", "",
           "Accept with change", "Validity 15 days for motor, 30 days for health and property.", "Head of Motor Product", "Agreed",
           "Configure", ""]

ws_req = wb.create_sheet("Requirements")
REQ_LAST = table(ws_req, REQ_HEAD, req_rows,
                 [10, 14, 22, 18, 14, 14, 55, 38, 38, 10, 10, 30, 18, 34, 16, 12, 12, 26],
                 inputs=REQ_INPUTS, freeze="H2",
                 lists={"NxSure response": "Response", "Status": "Status", "Release": "Release", "Platform fit": "Platform fit",
                        "Suggested priority": "Priority"},
                 example=example)

# ---------------------------------------------------------------- Summary
ws = wb.create_sheet("Summary", 1)
ws.sheet_view.showGridLines = False
title(ws, "Summary - baseline and NxSure responses", "All figures are formulas and update as NxSure fills in the workbook.")
head = ["Module", "Process area", "Baseline rows", "Accept", "Accept with change", "Not needed", "New (NxSure)",
        "Not yet answered", "% answered", "Must", "Gap (platform fit)"]
for j, h in enumerate(head, 1):
    c = ws.cell(row=4, column=j, value=h)
    c.font, c.fill, c.alignment, c.border = F_HEAD, PatternFill("solid", fgColor=TEAL), CENTER, BORDER
RQ = "Requirements!"
rng = lambda col: f"{RQ}${col}$2:${col}${REQ_LAST + 200}"  # noqa: E731
r = 5
for area, pre, mod in R.AREAS:
    vals = [mod, area,
            f'=COUNTIFS({rng("C")},B{r})-G{r}',
            f'=COUNTIFS({rng("C")},B{r},{rng("M")},"Accept")',
            f'=COUNTIFS({rng("C")},B{r},{rng("M")},"Accept with change")',
            f'=COUNTIFS({rng("C")},B{r},{rng("M")},"Not needed")',
            f'=COUNTIFS({rng("C")},B{r},{rng("M")},"New (added by NxSure)")',
            f"=C{r}-D{r}-E{r}-F{r}",
            f"=IF(C{r}=0,0,(D{r}+E{r}+F{r})/C{r})",
            f'=COUNTIFS({rng("C")},B{r},{rng("J")},"Must")',
            f'=COUNTIFS({rng("C")},B{r},{rng("Q")},"Gap")']
    for j, v in enumerate(vals, 1):
        c = ws.cell(row=r, column=j, value=v)
        c.font, c.border = F_BODY, BORDER
        c.alignment = WRAP if j <= 2 else CENTER
    ws.cell(row=r, column=9).number_format = "0%"
    r += 1
tot = r
ws.cell(row=tot, column=2, value="Total").font = Font(name=FONT, size=10, bold=True)
for j in range(3, 12):
    L = get_column_letter(j)
    c = ws.cell(row=tot, column=j, value=f"=SUM({L}5:{L}{tot - 1})" if j != 9 else f"=IF(C{tot}=0,0,(D{tot}+E{tot}+F{tot})/C{tot})")
    c.font, c.border, c.alignment = Font(name=FONT, size=10, bold=True), BORDER, CENTER
    c.fill = PatternFill("solid", fgColor=TEAL_SOFT)
ws.cell(row=tot, column=9).number_format = "0%"
ws.conditional_formatting.add(f"I5:I{tot}", CellIsRule(operator="greaterThanOrEqual", formula=["0.999"],
                                                       fill=PatternFill("solid", fgColor="C6EFCE")))
for j, w in enumerate([16, 34, 11, 9, 12, 10, 10, 11, 10, 8, 10], 1):
    ws.column_dimensions[get_column_letter(j)].width = w
ws.freeze_panes = "C5"

r = tot + 2
ws.cell(row=r, column=1, value="Other baseline sheets").font = F_SUB
r += 1
for j, h in enumerate(["Sheet", "What it holds", "Baseline rows", "Answered by NxSure"], 1):
    c = ws.cell(row=r, column=j, value=h)
    c.font, c.fill, c.alignment, c.border = F_HEAD, PatternFill("solid", fgColor=TEAL), CENTER, BORDER
other_summary_row = r + 1
SUMMARY_OTHERS = []  # filled after the sheets exist: (sheet, desc, data first row, key col, response col)

# ---------------------------------------------------------------- Coverage evidence
cov = json.load(open(os.path.join(HERE, "coverage_counts.json")))
ws = wb.create_sheet("Coverage evidence", 2)
ws.sheet_view.showGridLines = False
title(ws, "Coverage evidence - why this baseline is complete",
      "Anonymised counts from a completed Indian general insurance implementation with the same portfolio. No client names, codes or text.")
facts = [("Requirement items analysed", cov["nitems"]), ("Source documents (BRD, BSD, ISD, rate files, memos, templates)", cov["ndocs"]),
         ("Test cases traced to requirements", 1180), ("End-to-end process flows documented", 60),
         ("Requirement types covered", len(cov["types"])), ("Process areas covered", len(cov["m"]))]
r = 4
for k, v in facts:
    ws.cell(row=r, column=1, value=k).font = F_BODY
    c = ws.cell(row=r, column=2, value=v)
    c.font, c.number_format = Font(name=FONT, size=10, bold=True, color=TEAL), "#,##0"
    r += 1
r += 1
ws.cell(row=r, column=1, value="Source requirement items by process area and line of business").font = F_SUB
r += 1
lob_order = ["Motor", "Retail Health", "GMC", "SFSP / Property", "Universal Cover", "Co-insurance", "Reinsurance", "Finance",
             "Customer & KYC", "Distribution", "Integrations", "Claims (common)", "Common platform"]
lob_label = {"GMC": "Group health", "SFSP / Property": "Property", "Retail Health": "Retail health", "Claims (common)": "Claims common"}
proc_map = {
    "Customer & KYC": "CUS", "Distribution": "DIS", "Organisation & access": "ORG", "Product & rating": "PRD, RAT, MOT, RHI, GHI, PRP, UCV",
    "Quote, proposal & issuance": "NB", "Underwriting & rules": "UW, Business rules", "Pre-inspection": "PIN", "Endorsements": "END",
    "Renewal": "REN", "Cancellation & refunds": "CAN", "Claims": "CLM, CMO, CHE, CPR", "Collections & billing": "COL",
    "Payouts": "PAY, COM", "Commission": "COM", "Co-insurance": "COI", "Reinsurance": "RI", "Accounting": "ACC, Accounting",
    "Stamp duty": "TAX", "Documents & communications": "DOC, Documents", "Reports & MIS": "MIS, Reports",
    "Integrations": "INT, Integrations", "Non-functional": "NFR"}
heads = ["Source process area"] + [lob_label.get(l, l) for l in lob_order] + ["Total", "Covered in this template by"]
hr = r
for j, h in enumerate(heads, 1):
    c = ws.cell(row=r, column=j, value=h)
    c.font, c.fill, c.alignment, c.border = F_HEAD, PatternFill("solid", fgColor=TEAL), CENTER, BORDER
r += 1
first = r
procs = sorted(cov["m"], key=lambda p: -sum(cov["m"][p].values()))
for p in procs:
    ws.cell(row=r, column=1, value=p)
    for j, l in enumerate(lob_order, 2):
        ws.cell(row=r, column=j, value=cov["m"][p].get(l) or None)
    tc = len(lob_order) + 2
    ws.cell(row=r, column=tc, value=f"=SUM(B{r}:{get_column_letter(tc - 1)}{r})")
    ws.cell(row=r, column=tc + 1, value=proc_map.get(p, ""))
    for j in range(1, tc + 2):
        c = ws.cell(row=r, column=j)
        c.font, c.border = F_BODY, BORDER
        c.alignment = WRAP if j in (1, tc + 1) else CENTER
        c.number_format = "#,##0"
    r += 1
ws.cell(row=r, column=1, value="Total").font = Font(name=FONT, size=10, bold=True)
for j in range(2, len(lob_order) + 3):
    L = get_column_letter(j)
    c = ws.cell(row=r, column=j, value=f"=SUM({L}{first}:{L}{r - 1})")
    c.font, c.border, c.alignment, c.number_format = Font(name=FONT, size=10, bold=True), BORDER, CENTER, "#,##0"
    c.fill = PatternFill("solid", fgColor=TEAL_SOFT)
ws.column_dimensions["A"].width = 52
for j in range(2, len(lob_order) + 3):
    ws.column_dimensions[get_column_letter(j)].width = 11
ws.column_dimensions[get_column_letter(len(lob_order) + 3)].width = 34
ws.row_dimensions[hr].height = 42
r += 2
ws.cell(row=r, column=1, value="Source items by requirement type").font = F_SUB
r += 1
for j, h in enumerate(["Requirement type", "Items"], 1):
    c = ws.cell(row=r, column=j, value=h)
    c.font, c.fill, c.border = F_HEAD, PatternFill("solid", fgColor=TEAL), BORDER
r += 1
for t, n in sorted(cov["types"].items(), key=lambda x: -x[1]):
    ws.cell(row=r, column=1, value=t).font = F_BODY
    c = ws.cell(row=r, column=2, value=n)
    c.font, c.number_format = F_BODY, "#,##0"
    r += 1
r += 1
ws.cell(row=r, column=1, value="Source documents by type").font = F_SUB
r += 1
for j, h in enumerate(["Document type", "Documents"], 1):
    c = ws.cell(row=r, column=j, value=h)
    c.font, c.fill, c.border = F_HEAD, PatternFill("solid", fgColor=TEAL), BORDER
r += 1
for t, n in sorted(cov["docs"].items(), key=lambda x: -x[1]):
    ws.cell(row=r, column=1, value=t).font = F_BODY
    ws.cell(row=r, column=2, value=n).font = F_BODY
    r += 1
r += 1
note = ws.cell(row=r, column=1, value=(
    "How to read this: the source programme captured requirements at a finer grain (for example each rate table row or "
    "document section). This template groups them into reviewable requirements, rules, masters and journeys, so every "
    "source area maps to at least one sheet or ID prefix shown in the last column above."))
note.font, note.alignment = F_EX, WRAP
ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=8)
ws.row_dimensions[r].height = 45

# ---------------------------------------------------------------- Scope matrix
LINES = ["Motor - private car", "Motor - two-wheeler", "Motor - commercial vehicles", "Motor - misc. vehicles",
         "Standalone CPA", "Retail health", "Group health", "Property - standard products", "Property - fire (SFSP)",
         "Burglary", "Universal Cover"]
APPLY_MAP = {
    "Motor": LINES[0:5], "Health": [LINES[5]], "Group health": [LINES[6]],
    "Property": LINES[7:10], "Universal Cover": [LINES[10]], "All": LINES,
    "Health, other long-term": [LINES[5], LINES[7]],
}
area_lines = {}
for row in req_rows:
    s = area_lines.setdefault(row[2], set())
    for part in row[5].split(","):
        part = part.strip()
        for key, val in APPLY_MAP.items():
            if part == key:
                s.update(val)
ws = wb.create_sheet("Scope")
st = title(ws, "Scope - process areas by product line",
           "Pre-set to 'To confirm' where the area applies to the line, 'Not applicable' otherwise. NxSure sets MVP, Phase 2 or Later.")
scope_rows = []
for area, pre, mod in R.AREAS:
    sl = area_lines.get(area, set())
    scope_rows.append([mod, area] + [("To confirm" if l in sl else "Not applicable") for l in LINES] + [""])
heads = ["Module", "Process area"] + LINES + ["NxSure comment"]
last = table(ws, heads, scope_rows, [16, 32] + [12] * len(LINES) + [30], start_row=st,
             inputs=set(LINES) | {"NxSure comment"}, freeze="C5")
dv(ws, "Scope", f"C{st + 1}:{get_column_letter(2 + len(LINES))}{last}")
ws.row_dimensions[st].height = 45
ws.conditional_formatting.add(f"C{st + 1}:{get_column_letter(2 + len(LINES))}{last}",
                              CellIsRule(operator="equal", formula=['"Not applicable"'], font=Font(name=FONT, color="A6A6A6")))

# ---------------------------------------------------------------- Products
ws = wb.create_sheet("Products")
prod = rows(C.PRODUCTS)
pdata = [[f"P{i:02d}"] + p[:9] + ["", "", "", "", ""] for i, p in enumerate(prod, 1)]
PH = ["Ref", "Line", "Product", "Variant or form", "Business types", "Tenure", "Key covers", "Key add-ons or options",
      "Channels", "Notes", "NxSure product code and UIN", "In scope?", "Release", "NxSure response", "NxSure change or comment"]
table(ws, PH, pdata, [6, 11, 26, 30, 20, 13, 34, 38, 16, 22, 18, 10, 10, 18, 30],
      inputs={"NxSure product code and UIN", "In scope?", "Release", "NxSure response", "NxSure change or comment"},
      lists={"In scope?": "Yes / No", "Release": "Release", "NxSure response": "Response"}, freeze="D2")
SUMMARY_OTHERS.append(("Products", "Product catalogue", "Products", "A", "N"))

# ---------------------------------------------------------------- Journeys
ws = wb.create_sheet("Journeys")
jr = rows(C.JOURNEYS)
jdata, step = [], {}
for j in jr:
    step[j[0]] = step.get(j[0], 0) + 1
    jdata.append([j[0], j[1], step[j[0]]] + j[2:9] + ["", "", "", ""])
JH = ["Journey", "Channel or portal", "Step", "Step description", "Actor", "System or screen", "Key data, rules and validations",
      "Integration called", "Output", "SLA or target (illustrative)"] + RESP_COLS
table(ws, JH, jdata, [34, 16, 6, 40, 18, 18, 36, 22, 22, 16, 18, 32, 16, 12], inputs=set(RESP_COLS), lists=STD_LISTS, freeze="D2")
SUMMARY_OTHERS.append(("Journeys", "End-to-end journey steps", "Journeys", "A", "K"))

# ---------------------------------------------------------------- Product config
ws = wb.create_sheet("Product config")
at = rows(C.ATTRIBUTES)
adata = [a[:10] + ["", "", "", ""] for a in at]
AH = ["Line", "Level", "Field", "Data type", "Mandatory", "Values or master", "Validation", "Stages shown", "Prints on schedule",
      "Used in rating"] + RESP_COLS
st = title(ws, 'Product config - field dictionary (sample)', "Sample fields only. The full attribute dictionary per product is produced from NxSure's product memos in the product workshop; add rows here.")
table(ws, AH, adata, [12, 10, 26, 12, 14, 30, 34, 18, 12, 12, 18, 32, 16, 12], start_row=st, inputs=set(RESP_COLS), lists=STD_LISTS, freeze="D5")
SUMMARY_OTHERS.append(("Product config", "Field dictionary (sample)", "Product config", "C", "K", st))

# ---------------------------------------------------------------- Rating
ws = wb.create_sheet("Rating")
rt = rows(C.RATING)
rdata = [x[:5] + ["", "", "", "", ""] for x in rt]
RH = ["Product", "Step", "Calculation", "Rate table or source", "Note", "Worked example (NxSure actuarial)"] + RESP_COLS
table(ws, RH, rdata, [18, 6, 60, 34, 30, 30, 18, 32, 16, 12], inputs={"Worked example (NxSure actuarial)"} | set(RESP_COLS),
      lists=STD_LISTS, freeze="C2")
SUMMARY_OTHERS.append(("Rating", "Rating steps", "Rating", "C", "G"))

# ---------------------------------------------------------------- Business rules
ws = wb.create_sheet("Business rules")
br = rows(C.RULES)
bdata = [[f"BR-{i:03d}"] + b[:7] + ["", "", "", ""] for i, b in enumerate(br, 1)]
BH = ["Rule ID", "Line", "Stage", "Rule type", "Condition (IF)", "Action (THEN)", "Message to user", "Override authority"] + RESP_COLS
st = title(ws, 'Business rules', 'Knock-out = stop; Referral = send to underwriter; Warning = show and continue; Validation = data must be correct to save; Derivation = system sets a value.')
table(ws, BH, bdata, [9, 13, 12, 13, 48, 30, 34, 20, 18, 32, 16, 12], start_row=st, inputs=set(RESP_COLS), lists=STD_LISTS, freeze="E5")
SUMMARY_OTHERS.append(("Business rules", "Business rules", "Business rules", "A", "I", st))

# ---------------------------------------------------------------- Authority matrix
ws = wb.create_sheet("Authority matrix")
am = rows(C.AUTHORITY)
st = title(ws, "Delegation of authority (illustrative bands - replace with NxSure's approved limits)",
           "Amounts in INR. Levels: L1 Officer, L2 Senior officer or branch head, L3 Regional head, L4 Head office (CUO, Claims head, CFO), L5 Committee or CEO.")
AMH = ["Transaction", "Measure", "L1", "L2", "L3", "L4", "L5", "NxSure response", "NxSure change or comment"]
table(ws, AMH, am, [36, 22, 16, 16, 16, 16, 18, 18, 34], start_row=st,
      inputs={"L1", "L2", "L3", "L4", "L5", "NxSure response", "NxSure change or comment"},
      lists={"NxSure response": "Response"}, freeze="C5")
SUMMARY_OTHERS.append(("Authority matrix", "Delegation of authority", "Authority matrix", "A", "H", st))

# ---------------------------------------------------------------- Masters
ws = wb.create_sheet("Masters")
ms = rows(C.MASTERS)
mdata = [[f"M-{i:02d}"] + m[:7] + ["", "", "", ""] for i, m in enumerate(ms, 1)]
MH = ["Ref", "Master", "Purpose", "Key fields", "Data owner", "Source", "Refresh", "Used by"] + RESP_COLS
table(ws, MH, mdata, [7, 26, 28, 44, 16, 20, 11, 20, 18, 32, 16, 12], inputs=set(RESP_COLS), lists=STD_LISTS, freeze="C2")
SUMMARY_OTHERS.append(("Masters", "Masters and reference data", "Masters", "A", "I"))

# ---------------------------------------------------------------- Integrations
ws = wb.create_sheet("Integrations")
it = rows(C.INTEGRATIONS)
idata = [[f"INT-{i:02d}"] + x[:6] + ["", "", "", "", ""] for i, x in enumerate(it, 1)]
IH = ["Int ID", "System", "Purpose", "Direction", "Pattern", "Trigger", "Modules", "NxSure provider or system"] + RESP_COLS
table(ws, IH, idata, [8, 32, 34, 10, 18, 20, 20, 22, 18, 32, 16, 12], inputs={"NxSure provider or system"} | set(RESP_COLS),
      lists=STD_LISTS, freeze="C2")
SUMMARY_OTHERS.append(("Integrations", "Integration catalogue", "Integrations", "A", "I"))

# ---------------------------------------------------------------- Documents
ws = wb.create_sheet("Documents")
dc = rows(C.DOCUMENTS)
ddata = [[f"D-{i:02d}"] + x[:6] + ["", "", "", ""] for i, x in enumerate(dc, 1)]
DH = ["Ref", "Document or message", "Trigger", "Channel", "Recipient", "Regulatory content", "Lines"] + RESP_COLS
table(ws, DH, ddata, [7, 34, 26, 24, 20, 18, 18, 18, 32, 16, 12], inputs=set(RESP_COLS), lists=STD_LISTS, freeze="C2")
SUMMARY_OTHERS.append(("Documents", "Documents and communications", "Documents", "A", "H"))

# ---------------------------------------------------------------- Reports
ws = wb.create_sheet("Reports")
rp = rows(C.REPORTS)
rpdata = [[f"R-{i:02d}"] + x[:5] + ["", "", "", ""] for i, x in enumerate(rp, 1)]
RPH = ["Ref", "Report", "Purpose", "Users", "Frequency", "Regulatory"] + RESP_COLS
st = title(ws, 'Reports and MIS', 'For each report kept, the report workshop adds filters, columns, data source and format. Confirm regulatory reports against current IRDAI requirements.')
table(ws, RPH, rpdata, [7, 40, 32, 24, 16, 11, 18, 32, 16, 12], start_row=st, inputs=set(RESP_COLS), lists=STD_LISTS, freeze="C5")
SUMMARY_OTHERS.append(("Reports", "Reports and MIS", "Reports", "A", "G", st))

# ---------------------------------------------------------------- Accounting
ws = wb.create_sheet("Accounting")
ac = rows(C.ACCOUNTING)
acdata = [[f"AE-{i:02d}"] + x[:5] + ["", "", "", "", ""] for i, x in enumerate(ac, 1)]
ACH = ["Ref", "Accounting event", "Debit", "Credit", "Timing", "Notes", "NxSure GL account codes"] + RESP_COLS
st = title(ws, 'Accounting events', 'Simplified entries for scoping. Finance confirms the chart of accounts, sub-ledgers and the boundary with the ERP (see Decisions sheet).')
table(ws, ACH, acdata, [7, 30, 32, 40, 22, 24, 22, 18, 32, 16, 12], start_row=st, inputs={"NxSure GL account codes"} | set(RESP_COLS),
      lists=STD_LISTS, freeze="C5")
SUMMARY_OTHERS.append(("Accounting", "Accounting events", "Accounting", "A", "H", st))

# ---------------------------------------------------------------- Roles
ws = wb.create_sheet("Roles")
ro = rows(C.ROLES)
rodata = [x[:3] + ["", "", "", ""] for x in ro]
ROH = ["Role", "Main tasks", "Data scope"] + RESP_COLS
table(ws, ROH, rodata, [36, 60, 26, 18, 32, 16, 12], inputs=set(RESP_COLS), lists=STD_LISTS, freeze="B2")
SUMMARY_OTHERS.append(("Roles", "User roles", "Roles", "A", "D"))

# ---------------------------------------------------------------- Decisions
ws = wb.create_sheet("Decisions")
de = rows(C.DECISIONS)
dedata = [[f"DEC-{i:02d}"] + x[:4] + ["", "", "", "", ""] for i, x in enumerate(de, 1)]
DEH = ["Ref", "Area", "Decision needed", "Why it matters", "Suggested owner", "NxSure owner", "Due date", "Decision taken",
       "Status", "Date decided"]
table(ws, DEH, dedata, [9, 14, 52, 40, 22, 18, 12, 36, 12, 12],
      inputs={"NxSure owner", "Due date", "Decision taken", "Status", "Date decided"}, lists={"Status": "Status"}, freeze="C2")
for rr in range(2, ws.max_row + 1):
    ws.cell(row=rr, column=7).number_format = "dd-mmm-yyyy"
    ws.cell(row=rr, column=10).number_format = "dd-mmm-yyyy"
SUMMARY_OTHERS.append(("Decisions", "Early decisions", "Decisions", "A", "I", 1, "Agreed"))

# ---------------------------------------------------------------- Workshop plan
ws = wb.create_sheet("Workshop plan")
wp = rows(C.WORKSHOPS)
st = title(ws, "Six-week confirmation plan (illustrative)",
           "Workshops confirm the baseline. NxSure sends the pre-reads one week before each session; sessions focus on changes and gaps.")
WPH = ["Week", "Workshop", "Sheets covered", "Attendees", "Pre-read requested from NxSure", "Date", "NxSure attendees", "Status"]
table(ws, WPH, [x[:5] + ["", "", ""] for x in wp], [9, 36, 44, 32, 44, 12, 26, 12], start_row=st,
      inputs={"Date", "NxSure attendees", "Status"}, lists={"Status": "Status"}, freeze="C5")
for rr in range(st + 1, ws.max_row + 1):
    ws.cell(row=rr, column=6).number_format = "dd-mmm-yyyy"

# ---------------------------------------------------------------- Lists
ws = wb.create_sheet("Lists")
for j, (k, vals) in enumerate(LISTS.items(), 1):
    c = ws.cell(row=1, column=j, value=k)
    c.font, c.fill = F_HEAD, PatternFill("solid", fgColor=TEAL)
    for i, v in enumerate(vals, 2):
        ws.cell(row=i, column=j, value=v).font = F_BODY
    ws.column_dimensions[get_column_letter(j)].width = 24

# ---------------------------------------------------------------- Summary: other sheets block
ws = wb["Summary"]
r = other_summary_row
for item in SUMMARY_OTHERS:
    sheet, desc, sname, keycol, respcol = item[:5]
    hdr = item[5] if len(item) > 5 else 1
    done = item[6] if len(item) > 6 else None
    q = f"'{sname}'!"
    a, b = hdr + 1, hdr + 400
    base = f"=COUNTA({q}${keycol}${a}:${keycol}${b})"
    ans = (f'=COUNTIF({q}${respcol}${a}:${respcol}${b},"{done}")+COUNTIF({q}${respcol}${a}:${respcol}${b},"Signed off")'
           if done else f"=COUNTA({q}${respcol}${a}:${respcol}${b})")
    for j, v in enumerate([sheet, desc, base, ans], 1):
        c = ws.cell(row=r, column=j, value=v)
        c.font, c.border = F_BODY, BORDER
        c.alignment = CENTER if j > 2 else WRAP
    r += 1
c = ws.cell(row=r + 1, column=1, value="For Decisions, 'answered' counts rows with status Agreed or Signed off.")
c.font = F_EX

# order sheets
order = ["Read me", "Summary", "Coverage evidence", "Scope", "Products", "Journeys", "Requirements", "Product config", "Rating",
         "Business rules", "Authority matrix", "Masters", "Integrations", "Documents", "Reports", "Accounting", "Roles",
         "Decisions", "Workshop plan", "Lists"]
wb._sheets = [wb[n] for n in order]
for name in order:
    wb[name].sheet_properties.tabColor = "B7651A" if name in ("Read me", "Summary", "Coverage evidence") else TEAL
wb["Requirements"]["M1"].comment = Comment("Pick: Accept, Accept with change, Not needed, New (added by NxSure).", "Template")
wb.active = 0
wb.save(OUT)
print("saved", OUT, "requirements:", len(req_rows), "areas:", len(R.AREAS))
