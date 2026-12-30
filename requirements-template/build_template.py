"""Build the NxSure end-to-end requirement baseline workbook (Excel).

Usage: python3 -I build_template.py [output.xlsx]
Inputs (all anonymised):
  content_requirements.py, content_other.py  curated baseline (layer 1)
  baseline_items.json                         full detailed baseline (layer 2), made by extract_baseline.py
  coverage_counts.json                        aggregate counts from the source programme
NxSure scope and release columns follow the ITC Infotech scope response v3 sent to NxSure.
"""
import json
import os
import re
import sys

from openpyxl import Workbook
from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
from openpyxl.comments import Comment
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import content_other as C  # noqa: E402
import content_requirements as R  # noqa: E402

OUTDIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "NxSure_Requirement_Pack")
os.makedirs(OUTDIR, exist_ok=True)
F00, F01 = "NxSure_00_Readme_and_Workshop_Plan.xlsx", "NxSure_01_Requirements_Baseline.xlsx"

CLIENT = "NxSure"
FONT = "Arial"
TEAL = "0E5C63"
TEAL_SOFT = "DCEFEE"
ORANGE = "B7651A"
BL_TAB = "5B7083"
INPUT = "FFF2CC"
thin = Side(style="thin", color="BFBFBF")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
F_BODY = Font(name=FONT, size=10)
F_BOLD = Font(name=FONT, size=10, bold=True)
F_HEAD = Font(name=FONT, size=10, bold=True, color="FFFFFF")
F_TITLE = Font(name=FONT, size=16, bold=True, color=TEAL)
F_SUB = Font(name=FONT, size=11, bold=True, color=TEAL)
F_EX = Font(name=FONT, size=10, italic=True, color="7F7F7F")
WRAP = Alignment(wrap_text=True, vertical="top")
CENTER = Alignment(horizontal="center", vertical="top", wrap_text=True)
FILL_IN = PatternFill("solid", fgColor=INPUT)

RESPONSES = ["Accept", "Accept with change", "Not needed", "New (added by NxSure)"]
PRIORITY = ["Must", "Should", "Could", "Won't"]
RELEASE = ["Release 1", "Release 2", "Change request", "Later", "Not applicable"]
FIT = ["Standard", "Configure", "Build", "Gap", "To assess"]
STATUS = ["Open", "In review", "Agreed", "Signed off"]
SCOPEV = ["To confirm", "Release 1", "Release 2", "Change request", "Not applicable"]
YESNO = ["Yes", "No"]
LISTS = {"Response": RESPONSES, "Priority": PRIORITY, "Release": RELEASE, "Platform fit": FIT,
         "Status": STATUS, "Scope": SCOPEV, "Yes / No": YESNO}
LIST_COL = {k: get_column_letter(i + 1) for i, k in enumerate(LISTS)}
RESP_COLS = ["NxSure response", "NxSure change or comment", "NxSure owner", "Status"]
STD_LISTS = {"NxSure response": "Response", "Status": "Status"}

wb0 = Workbook()
wb0.remove(wb0.active)
wb = Workbook()  # file 01
wb.remove(wb.active)


def clean(v):
    return ILLEGAL_CHARACTERS_RE.sub("", v) if isinstance(v, str) else v


def rows(block):
    return [[c.strip() for c in ln.split("|")] for ln in block.strip("\n").splitlines() if ln.strip()]


def dv(ws, listname, rng):
    col = LIST_COL[listname]
    n = len(LISTS[listname]) + 1
    v = DataValidation(type="list", formula1=f"=Lists!${col}$2:${col}${n}", allow_blank=True)
    v.error, v.errorTitle = "Pick a value from the list.", "Invalid value"
    ws.add_data_validation(v)
    v.add(rng)


def table(ws, headers, data, widths, start_row=1, inputs=(), lists=None, freeze="B2", example=None, spare=200):
    r0 = start_row
    for j, h in enumerate(headers, 1):
        c = ws.cell(row=r0, column=j, value=h)
        c.font, c.alignment, c.border = F_HEAD, CENTER, BORDER
        c.fill = PatternFill("solid", fgColor=ORANGE if h in inputs else TEAL)
    r = r0 + 1
    for i, row in enumerate(([example] if example else []) + data):
        for j, h in enumerate(headers, 1):
            val = row[j - 1] if j - 1 < len(row) else ""
            c = ws.cell(row=r, column=j, value=clean(val) if val != "" else None)
            if isinstance(c.value, str) and c.value.startswith("="):
                c.data_type = "s"  # source text that starts with '=' is content, not a formula
            c.font = F_EX if (example and i == 0) else F_BODY
            c.alignment, c.border = WRAP, BORDER
            if h in inputs:
                c.fill = FILL_IN
        r += 1
    last = r - 1
    for j, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(j)].width = w
    ws.row_dimensions[r0].height = 32
    if freeze:
        ws.freeze_panes = ws.cell(row=r0 + 1, column=ws[freeze].column)
    ws.auto_filter.ref = f"A{r0}:{get_column_letter(len(headers))}{max(last, r0 + 1)}"
    for h, lname in (lists or {}).items():
        j = headers.index(h) + 1
        L = get_column_letter(j)
        dv(ws, lname, f"{L}{r0 + 1}:{L}{last + spare}")
        for rr in range(last + 1, last + spare + 1):
            ws.cell(row=rr, column=j).fill = FILL_IN
    ws.sheet_view.zoomScale = 90
    return last


def title(ws, text, sub=None):
    ws["A1"] = text
    ws["A1"].font = F_TITLE
    if sub:
        ws["A2"] = sub
        ws["A2"].font = Font(name=FONT, size=10, italic=True, color="595959")
    return 4


def head_row(ws, r, headers):
    for j, h in enumerate(headers, 1):
        c = ws.cell(row=r, column=j, value=h)
        c.font, c.fill, c.alignment, c.border = F_HEAD, PatternFill("solid", fgColor=TEAL), CENTER, BORDER


# ---------------------------------------------------------------- NxSure scope (per scope response v3)
SCOPE_BY_APPLIES = {
    "All": ("Common module - in SI scope", "Release 1"),
    "Motor": ("In SI scope: 4W TP/OD/package R1, 2W R2, CV TP R1", "Release 1"),
    "Motor fleet": ("Not in fixed fee - change request (fleet excluded in response)", "Change request"),
    "Health": ("In SI scope: one retail design, up to 3 SI levels", "Release 1"),
    "Group medical": ("Follower accounting in SI scope; lead-carrier GMC by change request", "Release 1"),
    "Property": ("Follower co-insurance only; direct writing by change request", "Release 1"),
    "Universal Cover": ("Follower co-insurance only; direct writing by change request", "Release 1"),
    "Travel": ("In SI scope: single and multi-trip, up to 3 plans", "Release 2"),
}


def scope_for(applies):
    first = applies.split(",")[0].strip()
    if first.startswith("Health") and "Group medical" in applies and len(applies.split(",")) == 2:
        first = "Health"
    return SCOPE_BY_APPLIES.get(first, SCOPE_BY_APPLIES["All"])


# ---------------------------------------------------------------- Requirements (layer 1)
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
    sc, rel = scope_for(applies)
    if prio == "Won't":
        rel = "Not applicable"
    req_rows.append([f"{pre}-{counters[pre]:03d}", mod, area, sub, typ, applies, stmt, why, acc, prio, rel, ref, sc,
                     "", "", "", "", "", ""])
REQ_HEAD = ["Req ID", "Module", "Process area", "Sub-area", "Requirement type", "Applies to",
            "Requirement (the system shall...)", "Why it matters", "Acceptance criterion", "Suggested priority",
            "Release", "Reference (confirm current version)", "NxSure scope (per response v3)",
            "NxSure response", "NxSure change or comment", "NxSure owner", "Status", "Platform fit", "Open question"]
REQ_INPUTS = {"Release", "NxSure response", "NxSure change or comment", "NxSure owner", "Status", "Platform fit",
              "Open question"}
example = ["EX-001", "Policy admin", "Example (delete before sign-off)", "Quote validity", "Business rule", "Motor",
           "Set quote validity per product; re-rate an expired quote with current rates.",
           "Prevents selling on old rates.", "An expired quote cannot be converted without re-rating.", "Must",
           "Release 1", "", "In SI scope", "Accept with change",
           "Validity 15 days for motor, 30 days for health.", "Head of Motor Product", "Agreed", "Configure", ""]

# ---------------------------------------------------------------- Read me
ws = wb0.create_sheet("Read me")
ws.sheet_view.showGridLines = False
ws.column_dimensions["A"].width = 48
ws.column_dimensions["B"].width = 115
ws["A1"] = f"{CLIENT} - requirement baseline for the requirement workshops"
ws["A1"].font = F_TITLE
ws["A2"] = ("Indian general insurance baseline | Motor (incl. fleet), retail health, group medical, travel, property and "
            "commercial | Policy, claims, billing, co-insurance, reinsurance, accounting/GL and common modules")
ws["A2"].font = Font(name=FONT, size=10, italic=True, color="595959")
base = json.load(open(os.path.join(HERE, "baseline_items.json")))
items, rparams, skipped = base["items"], base["rating_params"], base["skipped"]
readme = [
    ("Purpose", f"Base document for the {CLIENT} requirement workshops. Every row is a baseline requirement from Indian "
                "general insurance practice. Business owners confirm, change or reject rows; workshops discuss only the "
                "changes, gaps and open decisions."),
    ("Two layers", "Layer 1 is file 01: a curated baseline of requirements, journeys, rules, rating steps, masters, "
                   "integrations, documents, reports, accounting events and roles, for leadership review. Layer 2 is files "
                   f"02 to 10: the full detailed baseline of {len(items):,} items, one pack per workshop, with tabs for product "
                   "definition, data attributes, rating, business rules, endorsement types, functional requirements, "
                   "masters, integrations, reports and accounting. Open the pack named in the Workshop plan."),
    ("Where the baseline comes from", "Distilled from a completed Indian general insurance implementation with a "
                "comparable portfolio. It is presented as an Indian general insurance baseline. The source insurer's "
                "name, brand names, people, vendors, bank partners, other insurers, contacts, links and file names are "
                "removed. Actual rate and factor values from rating workbooks are withheld and shown as [x]; the rating "
                "parameters (factors, bands, dimensions) are kept. The source project's open issues "
                f"({skipped.get('Open issue', 0)}) and exact duplicates ({skipped.get('duplicate', 0)}) are left out."),
    ("NxSure scope column", "Each row carries the scope position from our scope response (v3): Release 1, Release 2, "
                "follower-only, or change request. Items outside the fixed-fee scope (for example motor fleet, CV "
                "package, lead-carrier group medical, direct property) are kept so NxSure sees the full picture, but "
                "they need a change request before build."),
    ("How to fill it in", "Fill only the yellow cells (orange headers) using the drop-down lists. Add new rows at the "
                "bottom of any sheet and mark them 'New (added by NxSure)'. Do not delete baseline rows: mark them "
                "'Not needed' so the decision is recorded. The grey italic row at the top of Requirements is a "
                "completed example."),
    ("Response values", "Accept = keep as written.  Accept with change = keep, with the change in the comment column.  "
                "Not needed = out of scope (give the reason).  New = added by NxSure."),
    ("Platform fit", "Filled by the delivery team after review: Standard, Configure, Build, Gap, To assess."),
    ("Values and references", "Limits, amounts, timelines and authority bands are illustrative; replace them with "
                "NxSure's approved values. Regulatory references are a starting point; NxSure Compliance confirms the "
                "current version. In the detail packs, product details such as sum insured options, ages and waiting periods "
                "are examples of a market design, not NxSure's product."),
    ("Colour legend", "Teal header = baseline.  Orange header and yellow cells = NxSure input.  Grey italic = example. "
                      "Orange tabs = read me and summaries.  Teal tabs = curated sheets.  Grey tabs = detailed baseline."),
]
r = 4
for k, v in readme:
    ws.cell(row=r, column=1, value=k).font = Font(name=FONT, size=10, bold=True, color=TEAL)
    ws.cell(row=r, column=1).alignment = WRAP
    c = ws.cell(row=r, column=2, value=v)
    c.font, c.alignment = F_BODY, WRAP
    ws.row_dimensions[r].height = max(18, 14 * (len(v) // 110 + 1))
    r += 1
readme_sheets_row = r + 1

# ---------------------------------------------------------------- Requirements sheet
ws_req = wb.create_sheet("Requirements")
REQ_LAST = table(ws_req, REQ_HEAD, req_rows,
                 [10, 14, 22, 18, 14, 14, 55, 36, 36, 10, 12, 28, 30, 18, 32, 16, 12, 12, 24],
                 inputs=REQ_INPUTS, freeze="H2",
                 lists={"NxSure response": "Response", "Status": "Status", "Release": "Release",
                        "Platform fit": "Platform fit", "Suggested priority": "Priority"},
                 example=example)

# ---------------------------------------------------------------- Summary (layer 1 block)
ws = wb.create_sheet("Summary", 1)
ws.sheet_view.showGridLines = False
title(ws, "Summary - baseline and NxSure responses", "All figures are formulas and update as NxSure fills in the workbook.")
head_row(ws, 4, ["Module", "Process area", "Baseline rows", "Accept", "Accept with change", "Not needed",
                 "New (NxSure)", "Not yet answered", "% answered", "Must", "Gap (platform fit)"])
rq = lambda col: f"Requirements!${col}$2:${col}${REQ_LAST + 200}"  # noqa: E731
r = 5
for area, pre, mod in R.AREAS:
    vals = [mod, area,
            f'=COUNTIFS({rq("C")},B{r})-G{r}',
            f'=COUNTIFS({rq("C")},B{r},{rq("N")},"Accept")',
            f'=COUNTIFS({rq("C")},B{r},{rq("N")},"Accept with change")',
            f'=COUNTIFS({rq("C")},B{r},{rq("N")},"Not needed")',
            f'=COUNTIFS({rq("C")},B{r},{rq("N")},"New (added by NxSure)")',
            f"=C{r}-D{r}-E{r}-F{r}",
            f"=IF(C{r}=0,0,(D{r}+E{r}+F{r})/C{r})",
            f'=COUNTIFS({rq("C")},B{r},{rq("J")},"Must")',
            f'=COUNTIFS({rq("C")},B{r},{rq("R")},"Gap")']
    for j, v in enumerate(vals, 1):
        c = ws.cell(row=r, column=j, value=v)
        c.font, c.border, c.alignment = F_BODY, BORDER, (WRAP if j <= 2 else CENTER)
    ws.cell(row=r, column=9).number_format = "0%"
    r += 1
tot = r
ws.cell(row=tot, column=2, value="Total (layer 1)").font = F_BOLD
for j in range(3, 12):
    L = get_column_letter(j)
    c = ws.cell(row=tot, column=j,
                value=f"=SUM({L}5:{L}{tot - 1})" if j != 9 else f"=IF(C{tot}=0,0,(D{tot}+E{tot}+F{tot})/C{tot})")
    c.font, c.border, c.alignment, c.fill = F_BOLD, BORDER, CENTER, PatternFill("solid", fgColor=TEAL_SOFT)
ws.cell(row=tot, column=9).number_format = "0%"
ws.conditional_formatting.add(f"I5:I{tot}", CellIsRule(operator="greaterThanOrEqual", formula=["0.999"],
                                                       fill=PatternFill("solid", fgColor="C6EFCE")))
for j, w in enumerate([16, 36, 11, 10, 12, 10, 10, 11, 10, 10, 10], 1):
    ws.column_dimensions[get_column_letter(j)].width = w
ws.freeze_panes = "C5"
summary_next = tot + 2
SUMMARY_OTHERS = []

# ---------------------------------------------------------------- Coverage evidence
cov = json.load(open(os.path.join(HERE, "coverage_counts.json")))
ws = wb0.create_sheet("Coverage evidence")
ws.sheet_view.showGridLines = False
title(ws, "Coverage evidence - why this baseline is complete",
      "Counts from a completed Indian general insurance implementation with a comparable portfolio. No names, codes or rates.")
facts = [("Requirement items in the source programme", cov["nitems"]),
         ("Included in the detail packs (files 02 to 10)", len(items)),
         ("Source documents (BRD, BSD, ISD, product memos, rate files, masters, templates)", cov["ndocs"]),
         ("Test cases traced to requirements in the source programme", 1180),
         ("End-to-end process flows documented", 60),
         ("Rating parameter tables (structure only, rates withheld)", len(rparams))]
r = 4
for k, v in facts:
    ws.cell(row=r, column=1, value=k).font = F_BODY
    c = ws.cell(row=r, column=2, value=v)
    c.font, c.number_format = Font(name=FONT, size=10, bold=True, color=TEAL), "#,##0"
    r += 1
r += 1
ws.cell(row=r, column=1, value="Source requirement items by process area and line of business").font = F_SUB
r += 1
lob_order = ["Motor", "Retail Health", "GMC", "SFSP / Property", "Universal Cover", "Co-insurance", "Reinsurance",
             "Finance", "Customer & KYC", "Distribution", "Integrations", "Claims (common)", "Common platform"]
lob_label = {"GMC": "Group medical", "SFSP / Property": "Property", "Retail Health": "Retail health",
             "Claims (common)": "Claims common"}
proc_map = {
    "Customer & KYC": "CUS", "Distribution": "DIS, CHN", "Organisation & access": "ORG",
    "Product & rating": "PRD, RAT, MOT, FLT, RHI, GHI, TRV, PRP, UCV", "Quote, proposal & issuance": "NB",
    "Underwriting & rules": "UW, Business rules", "Pre-inspection": "PIN", "Endorsements": "END",
    "Renewal": "REN", "Cancellation & refunds": "CAN", "Claims": "CLM, CMO, CHE, CPR, CTR",
    "Collections & billing": "COL", "Payouts": "PAY, COM", "Commission": "COM", "Co-insurance": "COI",
    "Reinsurance": "RI", "Accounting": "ACC, Accounting", "Stamp duty": "TAX", "Documents & communications": "DOC",
    "Reports & MIS": "MIS, Reports", "Integrations": "INT, Integrations", "Non-functional": "NFR"}
heads = ["Source process area"] + [lob_label.get(x, x) for x in lob_order] + ["Total", "Layer 1 IDs (full detail in packs 02 to 10)"]
hr = r
head_row(ws, r, heads)
r += 1
first = r
for p in sorted(cov["m"], key=lambda p: -sum(cov["m"][p].values())):
    ws.cell(row=r, column=1, value=p)
    for j, x in enumerate(lob_order, 2):
        ws.cell(row=r, column=j, value=cov["m"][p].get(x) or None)
    tc = len(lob_order) + 2
    ws.cell(row=r, column=tc, value=f"=SUM(B{r}:{get_column_letter(tc - 1)}{r})")
    ws.cell(row=r, column=tc + 1, value=proc_map.get(p, ""))
    for j in range(1, tc + 2):
        c = ws.cell(row=r, column=j)
        c.font, c.border, c.number_format = F_BODY, BORDER, "#,##0"
        c.alignment = WRAP if j in (1, tc + 1) else CENTER
    r += 1
ws.cell(row=r, column=1, value="Total").font = F_BOLD
for j in range(2, len(lob_order) + 3):
    L = get_column_letter(j)
    c = ws.cell(row=r, column=j, value=f"=SUM({L}{first}:{L}{r - 1})")
    c.font, c.border, c.alignment, c.number_format = F_BOLD, BORDER, CENTER, "#,##0"
    c.fill = PatternFill("solid", fgColor=TEAL_SOFT)
ws.column_dimensions["A"].width = 56
for j in range(2, len(lob_order) + 3):
    ws.column_dimensions[get_column_letter(j)].width = 11
ws.column_dimensions[get_column_letter(len(lob_order) + 3)].width = 36
ws.row_dimensions[hr].height = 42
r += 2
note = ws.cell(row=r, column=1, value=(
    "Travel and motor fleet have no source items: the source programme did not cover them. Their baseline in layer 1 "
    "(TRV, CTR, FLT) is written from Indian market practice and needs closer review in the workshops."))
note.font, note.alignment = F_EX, WRAP
ws.merge_cells(start_row=r, start_column=1, end_row=r, end_column=10)
ws.row_dimensions[r].height = 32

# ---------------------------------------------------------------- Scope matrix
LINES = ["Motor - private car", "Motor - two-wheeler", "Motor - commercial vehicle TP", "Motor - CV package",
         "Motor - fleet", "Standalone CPA", "Retail health", "Group medical - follower", "Group medical - lead",
         "Overseas travel", "Property and commercial - follower", "Property - direct",
         "Engineering - direct", "Marine - direct", "Liability - direct", "Financial lines - direct",
         "Group PA - direct"]
COMMERCIAL_DIRECT = LINES[12:17]
LINE_DEFAULT = dict(zip(LINES, ["Release 1", "Release 2", "Release 1", "Change request", "Change request",
                                "To confirm", "Release 1", "Release 1", "Change request", "Release 2", "Release 1",
                                "Change request"] + ["Change request"] * len(COMMERCIAL_DIRECT)))
APPLY_MAP = {"Motor": LINES[0:4] + [LINES[5]], "Motor fleet": [LINES[4]], "Health": [LINES[6]],
             "Group medical": LINES[7:9], "Travel": [LINES[9]], "Property": LINES[10:12],
             "Universal Cover": LINES[10:12] + COMMERCIAL_DIRECT[:3], "All": LINES,
             "Health, other long-term": [LINES[6]]}
# commercial lines (file 11) also need these areas, beyond the areas whose requirements apply to all lines
COMMERCIAL_AREAS = {"Underwriting & referrals", "Claims - property and commercial", "Universal Cover and other commercial"}
area_lines = {}
for row in req_rows:
    s = area_lines.setdefault(row[2], set())
    for part in row[5].split(","):
        s.update(APPLY_MAP.get(part.strip(), []))
for area in COMMERCIAL_AREAS:
    area_lines.setdefault(area, set()).update(COMMERCIAL_DIRECT)
ws = wb0.create_sheet("Scope")
st = title(ws, "Scope - process areas by product line",
           "Pre-filled from our scope response v3 (Release 1, Release 2, change request). Commercial lines other than follower "
           "co-insurance are change requests (file 11 and pack 05). NxSure confirms or changes each cell.")
scope_rows = [[mod, area] + [(LINE_DEFAULT[x] if x in area_lines.get(area, set()) else "Not applicable") for x in LINES]
              + [""] for area, pre, mod in R.AREAS]
last = table(ws, ["Module", "Process area"] + LINES + ["NxSure comment"], scope_rows,
             [16, 32] + [12] * len(LINES) + [30], start_row=st, inputs=set(LINES) | {"NxSure comment"}, freeze="C5")
dv(ws, "Scope", f"C{st + 1}:{get_column_letter(2 + len(LINES))}{last}")
ws.row_dimensions[st].height = 48
rng_scope = f"C{st + 1}:{get_column_letter(2 + len(LINES))}{last}"
ws.conditional_formatting.add(rng_scope, CellIsRule(operator="equal", formula=['"Not applicable"'],
                                                    font=Font(name=FONT, color="A6A6A6")))
ws.conditional_formatting.add(rng_scope, CellIsRule(operator="equal", formula=['"Change request"'],
                                                    fill=PatternFill("solid", fgColor="F8CBAD")))

# ---------------------------------------------------------------- Products
PROD_SCOPE = [
    (r"Private car", ("In SI scope", "Release 1")), (r"Two-wheeler", ("In SI scope", "Release 2")),
    (r"Goods carrying|Passenger carrying", ("TP in SI scope; package by change request", "Release 1")),
    (r"Miscellaneous", ("TP for agreed classes in SI scope", "Release 1")),
    (r"Standalone CPA", ("To confirm", "To confirm")), (r"Motor fleet", ("Change request (excluded in response)", "Change request")),
    (r"Retail health", ("In SI scope: one design, up to 3 SI levels", "Release 1")),
    (r"co-insurance follower|Co-insurance - follower", ("Follower in SI scope", "Release 1")),
    (r"Group medical", ("Lead carrier by change request", "Change request")),
    (r"Overseas travel", ("In SI scope: up to 3 plans", "Release 2")),
    (r"Co-insurance|Reinsurance", ("Common module in SI scope", "Release 1")),
    (r".", ("Direct writing by change request", "Change request")),
]


def prod_scope(name):
    for pat, v in PROD_SCOPE:
        if re.search(pat, name):
            return v
    return ("To confirm", "To confirm")


ws = wb.create_sheet("Products")
pdata = []
for i, p in enumerate(rows(C.PRODUCTS), 1):
    sc, rel = prod_scope(p[1] + " " + p[2])
    pdata.append([f"P{i:02d}"] + (p + [""] * 9)[:9] + [sc, rel, "", "", ""])
# commercial lines from file 11; property standard products and burglary are already listed above
import commercial_items  # noqa: E402
for i, p in enumerate(commercial_items.rows(commercial_items.K.PRODUCTS), 1):
    if p[1].startswith(("Bharat", "Standard Fire", "Burglary")):
        continue
    sc, _ = commercial_items.scope(p[0], p[1])
    pdata.append([f"CL-P{i:02d}", f"Commercial - {p[0]}", p[1], "Direct writing", "New, Renewal", p[11], p[3], p[4], "",
                  f"Who buys: {p[2]}. Premium basis: {p[7]}. Deductible: {p[10]}. Detail in pack 05 and file 11.", sc, "Change request",
                  "", "", ""])
PH =["Ref", "Line", "Product", "Variant or form", "Business types", "Tenure", "Key covers", "Key add-ons or options",
      "Channels", "Notes", "NxSure scope (per response v3)", "Release", "NxSure product code and UIN",
      "NxSure response", "NxSure change or comment"]
table(ws, PH, pdata, [6, 11, 28, 30, 20, 14, 34, 36, 18, 24, 28, 14, 18, 18, 30],
      inputs={"Release", "NxSure product code and UIN", "NxSure response", "NxSure change or comment"},
      lists={"Release": "Release", "NxSure response": "Response"}, freeze="D2")
SUMMARY_OTHERS.append(("Products", "Product catalogue", "A", "N", 1))

# ---------------------------------------------------------------- Journeys
ws = wb.create_sheet("Journeys")
jdata, step = [], {}
for j in rows(C.JOURNEYS):
    step[j[0]] = step.get(j[0], 0) + 1
    jdata.append([j[0], j[1], step[j[0]]] + (j[2:9] + [""] * 7)[:7] + ["", "", "", ""])
JH = ["Journey", "Channel or portal", "Step", "Step description", "Actor", "System or screen",
      "Key data, rules and validations", "Integration called", "Output", "SLA or target (illustrative)"] + RESP_COLS
table(ws, JH, jdata, [34, 16, 6, 40, 18, 18, 36, 22, 22, 16, 18, 32, 16, 12], inputs=set(RESP_COLS),
      lists=STD_LISTS, freeze="D2")
SUMMARY_OTHERS.append(("Journeys", "End-to-end journey steps", "A", "K", 1))

# ---------------------------------------------------------------- Product config (sample)
ws = wb.create_sheet("Product config")
st = title(ws, "Product config - key fields (summary)",
           "Key fields only. Full attribute lists are in the 'Data attributes' and 'Product definition' tabs of packs 02 to 10.")
AH = ["Line", "Level", "Field", "Data type", "Mandatory", "Values or master", "Validation", "Stages shown",
      "Prints on schedule", "Used in rating"] + RESP_COLS
table(ws, AH, [a[:10] + ["", "", "", ""] for a in rows(C.ATTRIBUTES)],
      [12, 10, 26, 12, 14, 30, 34, 18, 12, 12, 18, 32, 16, 12], start_row=st, inputs=set(RESP_COLS),
      lists=STD_LISTS, freeze="D5")
SUMMARY_OTHERS.append(("Product config", "Key fields (summary)", "C", "K", st))

# ---------------------------------------------------------------- Rating
ws = wb.create_sheet("Rating")
st = title(ws, "Rating steps by product (summary)",
           "Order of calculation. Detailed steps are in the 'Rating' tabs of packs 03 to 05; health rating factors and bands are in pack 04.")
RH = ["Product", "Step", "Calculation", "Rate table or source", "Note", "Worked example (NxSure actuarial)"] + RESP_COLS
table(ws, RH, [x[:5] + ["", "", "", "", ""] for x in rows(C.RATING)], [18, 6, 60, 34, 30, 30, 18, 32, 16, 12],
      start_row=st, inputs={"Worked example (NxSure actuarial)"} | set(RESP_COLS), lists=STD_LISTS, freeze="C5")
SUMMARY_OTHERS.append(("Rating", "Rating steps (summary)", "C", "G", st))

# ---------------------------------------------------------------- Business rules
ws = wb.create_sheet("Business rules")
st = title(ws, "Business rules (summary)",
           "Knock-out = stop; Referral = send to underwriter; Warning = show and continue; Validation = data must be "
           "correct to save; Derivation = system sets a value. Full rule set: 'Business rules' tabs of packs 02 to 10.")
BH = ["Rule ID", "Line", "Stage", "Rule type", "Condition (IF)", "Action (THEN)", "Message to user",
      "Override authority"] + RESP_COLS
table(ws, BH, [[f"BR-{i:03d}"] + b[:7] + ["", "", "", ""] for i, b in enumerate(rows(C.RULES), 1)],
      [9, 13, 12, 13, 48, 30, 34, 20, 18, 32, 16, 12], start_row=st, inputs=set(RESP_COLS), lists=STD_LISTS,
      freeze="E5")
SUMMARY_OTHERS.append(("Business rules", "Business rules (summary)", "A", "I", st))

# ---------------------------------------------------------------- Authority matrix
ws = wb.create_sheet("Authority matrix")
st = title(ws, "Delegation of authority (illustrative bands - replace with NxSure's approved limits)",
           "Amounts in INR. L1 Officer, L2 Senior officer or branch head, L3 Regional head, L4 Head office (CUO, Claims "
           "head, CFO), L5 Committee or CEO. Our scope response assumes up to 4 underwriting authority levels.")
table(ws, ["Transaction", "Measure", "L1", "L2", "L3", "L4", "L5", "NxSure response", "NxSure change or comment"],
      rows(C.AUTHORITY), [36, 22, 16, 16, 16, 16, 18, 18, 34], start_row=st,
      inputs={"L1", "L2", "L3", "L4", "L5", "NxSure response", "NxSure change or comment"},
      lists={"NxSure response": "Response"}, freeze="C5")
SUMMARY_OTHERS.append(("Authority matrix", "Delegation of authority", "A", "H", st))

# ---------------------------------------------------------------- Masters
ws = wb.create_sheet("Masters")
table(ws, ["Ref", "Master", "Purpose", "Key fields", "Data owner", "Source", "Refresh", "Used by"] + RESP_COLS,
      [[f"M-{i:02d}"] + m[:7] + ["", "", "", ""] for i, m in enumerate(rows(C.MASTERS), 1)],
      [7, 26, 28, 44, 16, 20, 11, 20, 18, 32, 16, 12], inputs=set(RESP_COLS), lists=STD_LISTS, freeze="C2")
SUMMARY_OTHERS.append(("Masters", "Masters (summary)", "A", "I", 1))

# ---------------------------------------------------------------- Integrations
NAMED = r"Vehicle registry|Insurance Information Bureau|CKYC|Aadhaar e-KYC|Payment gateway|SMS|Bank|ERP|Pre-inspection|" \
        r"Garage and surveyor|TPA|Document management|Document generation|Travel assistance|Pre-policy|ABHA|" \
        r"Aggregator|OEM|Co-insurance leader|Operational data store|Industry insurance marketplace|Partner, bank|" \
        r"Reinsurance module"


def int_scope(name):
    if re.search(NAMED, name):
        return "Named in scope response - in SI fee"
    if "WhatsApp" in name:
        return "Change request"
    return "To confirm - not in the priced interface list"


ws = wb.create_sheet("Integrations")
st = title(ws, "Integration catalogue (summary)",
           "Interfaces not named in our scope response are marked 'To confirm': agree them in W6 before they become "
           "requirements. Detailed interface rules are in pack 10.")
idata = [[f"INT-{i:02d}"] + x[:6] + [int_scope(x[0]), "", "", "", "", ""] for i, x in enumerate(rows(C.INTEGRATIONS), 1)]
table(ws, ["Int ID", "System", "Purpose", "Direction", "Pattern", "Trigger", "Modules", "NxSure scope (per response v3)",
           "NxSure provider or system"] + RESP_COLS, idata, [8, 32, 34, 10, 18, 20, 20, 26, 22, 18, 32, 16, 12],
      start_row=st, inputs={"NxSure provider or system"} | set(RESP_COLS), lists=STD_LISTS, freeze="C5")
SUMMARY_OTHERS.append(("Integrations", "Integration catalogue", "A", "J", st))

# ---------------------------------------------------------------- Documents, Reports, Accounting, Roles
ws = wb.create_sheet("Documents")
st = title(ws, "Documents and communications (summary)",
           "Our scope response prices about 100 English templates plus SMS and email. WhatsApp and regional languages "
           "need a change request.")
table(ws, ["Ref", "Document or message", "Trigger", "Channel", "Recipient", "Regulatory content", "Lines"] + RESP_COLS,
      [[f"D-{i:02d}"] + x[:6] + ["", "", "", ""] for i, x in enumerate(rows(C.DOCUMENTS), 1)],
      [7, 34, 26, 24, 20, 18, 18, 18, 32, 16, 12], start_row=st, inputs=set(RESP_COLS), lists=STD_LISTS, freeze="C5")
SUMMARY_OTHERS.append(("Documents", "Documents and communications", "A", "H", st))

ws = wb.create_sheet("Reports")
st = title(ws, "Reports and MIS (summary)",
           "Our scope response includes 35 regulatory and 20 business reports, each to be named with format, source, "
           "reconciliation rule and owner. Full list from the source programme: 'Reports' tabs of packs 07 to 10.")
table(ws, ["Ref", "Report", "Purpose", "Users", "Frequency", "Regulatory"] + RESP_COLS,
      [[f"R-{i:02d}"] + x[:5] + ["", "", "", ""] for i, x in enumerate(rows(C.REPORTS), 1)],
      [7, 40, 32, 24, 16, 11, 18, 32, 16, 12], start_row=st, inputs=set(RESP_COLS), lists=STD_LISTS, freeze="C5")
SUMMARY_OTHERS.append(("Reports", "Reports (summary)", "A", "G", st))

ws = wb.create_sheet("Accounting")
st = title(ws, "Accounting events (summary)",
           "Simplified entries for scoping. Per our response, InsureMO produces daily GL and payment files; NxSure's "
           "ERP partner posts journals. Detailed rules: 'Accounting' tabs of packs 08 and 09.")
table(ws, ["Ref", "Accounting event", "Debit", "Credit", "Timing", "Notes", "NxSure GL account codes"] + RESP_COLS,
      [[f"AE-{i:02d}"] + x[:5] + ["", "", "", "", ""] for i, x in enumerate(rows(C.ACCOUNTING), 1)],
      [7, 30, 32, 40, 22, 24, 22, 18, 32, 16, 12], start_row=st, inputs={"NxSure GL account codes"} | set(RESP_COLS),
      lists=STD_LISTS, freeze="C5")
SUMMARY_OTHERS.append(("Accounting", "Accounting events (summary)", "A", "H", st))

ws = wb.create_sheet("Roles")
table(ws, ["Role", "Main tasks", "Data scope"] + RESP_COLS, [x[:3] + ["", "", "", ""] for x in rows(C.ROLES)],
      [36, 60, 26, 18, 32, 16, 12], inputs=set(RESP_COLS), lists=STD_LISTS, freeze="B2")
SUMMARY_OTHERS.append(("Roles", "User roles", "A", "D", 1))

# ---------------------------------------------------------------- Workshop packs (layer 2), one file per workshop group
PACKS = [
    ("NxSure_02_W1_Customer_KYC_Distribution.xlsx", "W1 Customer, KYC and distribution", ["W1 Customer, KYC and distribution"]),
    ("NxSure_03_W2_Motor.xlsx", "W2 Motor products, rating and journeys", ["W2 Motor products, rating and journeys"]),
    ("NxSure_04_W3_Health_GroupMedical_Travel.xlsx", "W3 Health, group medical and travel",
     ["W3 Health products, rating and underwriting", "W3 Group medical and travel"]),
    ("NxSure_05_W3_Property_Commercial.xlsx", "W3 Property and commercial", ["W3 Property and commercial"]),
    ("NxSure_06_W4_Servicing.xlsx", "W4 Servicing: endorsement, renewal, cancellation",
     ["W4 Servicing: endorsement, renewal, cancellation"]),
    ("NxSure_07_W4_Claims.xlsx", "W4 Claims", ["W4 Claims"]),
    ("NxSure_08_W5_Billing_CoInsurance_Commission.xlsx", "W5 Billing, collections, co-insurance and commission",
     ["W5 Billing, collections, co-insurance and commission"]),
    ("NxSure_09_W5_Accounting_Tax_Reinsurance.xlsx", "W5 Accounting, tax and reinsurance", ["W5 Accounting, tax and reinsurance"]),
    ("NxSure_10_W6_Integrations_Reports_NFR.xlsx", "W6 Integrations, documents, reports and non-functional",
     ["W6 Integrations, portals, documents and reports", "W6 Non-functional and sign-off"]),
]
CATS = [  # (source tab, pack tab, ID code, description)
    ("BL Product definition", "Product definition", "PD", "Product definition, clauses, add-ons and specification tables."),
    ("BL Data attributes", "Data attributes", "DA", "Field-level attributes: data type, mandatory, values, validation."),
    ("BL Rating", "Rating", "RT", "Rating steps and specification tables. Rate and factor values withheld ([x])."),
    ("BL Business rules", "Business rules", "BR", "Eligibility, knock-out, referral, validation, derivation, claims and fraud rules."),
    ("BL Endorsement types", "Endorsement types", "EN", "Endorsement catalogue: type, financial effect, documents, rules."),
    ("BL Functional", "Functional", "FR", "Functional requirements, user stories, process descriptions, statuses, NFRs."),
    ("BL Masters", "Masters", "MA", "Masters, reference data, document checklists, templates and lists."),
    ("BL Integrations", "Integrations", "IN", "Interface rules and specifications."),
    ("BL Reports", "Reports", "RP", "Reports, MIS and regulatory returns with layouts."),
    ("BL Accounting", "Accounting", "AC", "Accounting events and rules."),
]
BLH = ["Baseline ID", "Workshop", "Module", "Line of business", "Process area", "Requirement type", "Title",
       "Baseline content", "Source document type", "Source ref", "NxSure scope (per response v3)", "Release"] + \
      RESP_COLS + ["Platform fit"]
BL_INPUTS = {"Release", "Platform fit"} | set(RESP_COLS)
BL_W = [12, 26, 13, 18, 18, 18, 30, 90, 14, 9, 30, 12, 18, 30, 16, 11, 12]
BL_LISTS = {"NxSure response": "Response", "Status": "Status", "Release": "Release", "Platform fit": "Platform fit"}

# global IDs, stable across packs
for src, tabname, code, d in CATS:
    sel = sorted([i for i in items if i["tab"] == src], key=lambda i: (i["workshop"], i["lob"], i["proc"], i["type"]))
    for n, i in enumerate(sel, 1):
        i["id"] = f"GI-{code}-{n:04d}"

# commercial lines market reference rows (file 11) join the packs with their own stable CL- IDs
import commercial_items  # noqa: E402
items.extend(commercial_items.items())


def make_lists(book):
    ws = book.create_sheet("Lists")
    for j, (k, vals) in enumerate(LISTS.items(), 1):
        c = ws.cell(row=1, column=j, value=k)
        c.font, c.fill = F_HEAD, PatternFill("solid", fgColor=TEAL)
        for i, v in enumerate(vals, 2):
            ws.cell(row=i, column=j, value=v).font = F_BODY
        ws.column_dimensions[get_column_letter(j)].width = 24


def link(cell, target, text=None):
    cell.value = text or cell.value
    cell.hyperlink = target
    cell.font = Font(name=FONT, size=10, color="0563C1", underline="single")


pack_index = []  # (file, label, workshops, n items, tabs)
for fname, label, wsnames in PACKS:
    pk = Workbook()
    pk.remove(pk.active)
    rd = pk.create_sheet("Read me")
    rd.sheet_view.showGridLines = False
    rd.column_dimensions["A"].width = 30
    rd.column_dimensions["B"].width = 16
    rd.column_dimensions["C"].width = 14
    rd.column_dimensions["D"].width = 14
    rd.column_dimensions["E"].width = 70
    title(rd, f"{CLIENT} workshop pack - {label}",
          "Full detailed baseline for this workshop. Indian general insurance baseline; illustrative values; rates withheld.")
    link(rd.cell(row=3, column=1), F00, "Back to 00 Read me and workshop plan")
    rd.cell(row=3, column=3).value = None
    link(rd.cell(row=3, column=5), F01, "Curated requirements and summary sheets: file 01")
    head_row(rd, 5, ["Tab", "Items", "Answered", "% answered", "What it holds"])
    r = 6
    tabs_made, total = [], 0
    for src, tabname, code, d in CATS:
        sel = [i for i in items if i["tab"] == src and i["workshop"] in wsnames]
        if not sel:
            continue
        sel.sort(key=lambda i: i["id"])
        ws = pk.create_sheet(tabname)
        st = title(ws, f"{tabname} - {label} ({len(sel):,} items)", d + " Use the filters to focus the discussion.")
        data = [[i["id"], i["workshop"], i["module"], i["lob"], i["proc"], i["type"], i["title"], i["text"],
                 i["srctype"], i["srcref"], i["scope"], i["release"], "", "", "", "", ""] for i in sel]
        last = table(ws, BLH, data, BL_W, start_row=st, inputs=BL_INPUTS, lists=BL_LISTS, freeze="H5", spare=50)
        ws.sheet_properties.tabColor = BL_TAB
        q = f"'{tabname}'!"
        vals = [tabname, f"=COUNTA({q}$A${st + 1}:$A${last + 50})", f"=COUNTA({q}$M${st + 1}:$M${last + 50})",
                f"=IF(B{r}=0,0,C{r}/B{r})", d]
        for j, v in enumerate(vals, 1):
            c = rd.cell(row=r, column=j, value=v)
            c.font, c.border, c.alignment = F_BODY, BORDER, (WRAP if j in (1, 5) else CENTER)
        rd.cell(row=r, column=4).number_format = "0%"
        link(rd.cell(row=r, column=1), f"#'{tabname}'!A1")
        tabs_made.append(tabname)
        total += len(sel)
        r += 1
    if fname.startswith("NxSure_04"):
        ws = pk.create_sheet("Rating parameters")
        st = title(ws, f"Rating parameters - retail health rating structure ({len(rparams)} tables)",
                   "Factors, bands and dimensions from a market retail health rating workbook. Values withheld: NxSure "
                   "actuarial supplies its own rates.")
        rp = [[f"GI-RP-{n:03d}", "W3 Health products, rating and underwriting", p["table"], p["row_dim"], p["bands"],
               p["col_dim"], p["value"], "Withheld - NxSure actuarial to supply", "", "", "", ""]
              for n, p in enumerate(rparams, 1)]
        last = table(ws, ["Baseline ID", "Workshop", "Rating table", "Row dimension", "Bands or values (rows)",
                          "Column dimension", "Value type", "Rates"] + RESP_COLS, rp,
                     [12, 26, 26, 22, 50, 40, 16, 22, 18, 30, 16, 11], start_row=st, inputs=set(RESP_COLS),
                     lists=STD_LISTS, freeze="D5", spare=50)
        ws.sheet_properties.tabColor = BL_TAB
        vals = ["Rating parameters", f"=COUNTA('Rating parameters'!$A${st + 1}:$A${last + 50})",
                f"=COUNTA('Rating parameters'!$I${st + 1}:$I${last + 50})", f"=IF(B{r}=0,0,C{r}/B{r})",
                "Retail health rating factors and bands (structure only)."]
        for j, v in enumerate(vals, 1):
            c = rd.cell(row=r, column=j, value=v)
            c.font, c.border, c.alignment = F_BODY, BORDER, (WRAP if j in (1, 5) else CENTER)
        rd.cell(row=r, column=4).number_format = "0%"
        link(rd.cell(row=r, column=1), "#'Rating parameters'!A1")
        tabs_made.append("Rating parameters")
        total += len(rparams)
        r += 1
    rd.cell(row=r, column=1, value="Total").font = F_BOLD
    for j, L in ((2, "B"), (3, "C")):
        c = rd.cell(row=r, column=j, value=f"=SUM({L}6:{L}{r - 1})")
        c.font, c.border, c.alignment, c.fill = F_BOLD, BORDER, CENTER, PatternFill("solid", fgColor=TEAL_SOFT)
    c = rd.cell(row=r, column=4, value=f"=IF(B{r}=0,0,C{r}/B{r})")
    c.font, c.number_format, c.alignment = F_BOLD, "0%", CENTER
    r += 2
    for k, v in [("How to use", "Fill the yellow columns: NxSure response, change or comment, owner, status. Add new "
                                "rows at the bottom of a tab and mark them 'New (added by NxSure)'."),
                 ("Scope column", "Shows our scope response v3 position for the item's line of business. Items marked "
                                  "change request are shown for completeness and need approval before build."),
                 ("Baseline IDs", "IDs (GI-xx-nnnn) are unique across all packs, so a decision can be traced back.")]:
        rd.cell(row=r, column=1, value=k).font = Font(name=FONT, size=10, bold=True, color=TEAL)
        c = rd.cell(row=r, column=2, value=v)
        c.font, c.alignment = F_BODY, WRAP
        rd.merge_cells(start_row=r, start_column=2, end_row=r, end_column=5)
        rd.row_dimensions[r].height = 30
        r += 1
    rd.sheet_properties.tabColor = ORANGE
    make_lists(pk)
    pk.active = 0
    pk.save(os.path.join(OUTDIR, fname))
    pack_index.append((fname, label, wsnames, total, tabs_made))

# ---------------------------------------------------------------- File 01: Lists, Read me, Summary block for other sheets
make_lists(wb)
ws = wb["Summary"]
r = summary_next
ws.cell(row=r, column=1, value="Other sheets in this file").font = F_SUB
r += 1
head_row(ws, r, ["Sheet", "What it holds", "Baseline rows", "Answered by NxSure"])
r += 1
for item in SUMMARY_OTHERS:
    sheet, desc, keycol, respcol, hdr = item[:5]
    q, a, b = f"'{sheet}'!", hdr + 1, hdr + 400
    for j, v in enumerate([sheet, desc, f"=COUNTA({q}${keycol}${a}:${keycol}${b})",
                           f"=COUNTA({q}${respcol}${a}:${respcol}${b})"], 1):
        c = ws.cell(row=r, column=j, value=v)
        c.font, c.border, c.alignment = F_BODY, BORDER, (CENTER if j > 2 else WRAP)
    r += 1
r += 1
link(ws.cell(row=r, column=1), F00, "Back to 00 Read me and workshop plan (detail packs 02 to 10)")

rd1 = wb.create_sheet("Read me", 0)
rd1.sheet_view.showGridLines = False
rd1.column_dimensions["A"].width = 26
rd1.column_dimensions["B"].width = 100
title(rd1, f"{CLIENT} - requirements baseline (curated)",
      f"{len(req_rows)} requirements in {len(R.AREAS)} process areas, plus journeys, rules, rating, masters, integrations, "
      "documents, reports, accounting and roles. Detail packs 02 to 10 hold the full baseline.")
link(rd1.cell(row=3, column=1), F00, "Back to 00 Read me and workshop plan")
r = 5
for name in ["Summary", "Products", "Journeys", "Requirements", "Product config", "Rating", "Business rules",
             "Authority matrix", "Masters", "Integrations", "Documents", "Reports", "Accounting", "Roles"]:
    link(rd1.cell(row=r, column=1), f"#'{name}'!A1", name)
    rd1.cell(row=r, column=2, value={
        "Summary": "Live progress of NxSure responses (formulas).",
        "Products": "Product catalogue with NxSure scope and release.",
        "Journeys": "13 end-to-end journeys across portals, back office and partners.",
        "Requirements": "Curated requirement register with NxSure scope column.",
        "Product config": "Key fields (summary).", "Rating": "Rating steps by product (summary).",
        "Business rules": "Key business rules (summary).", "Authority matrix": "Delegation of authority (illustrative).",
        "Masters": "Masters and reference data (summary).", "Integrations": "Integration catalogue with scope position.",
        "Documents": "Documents and messages (summary).", "Reports": "Reports and MIS (summary).",
        "Accounting": "Accounting events (summary).", "Roles": "User roles."}[name]).font = F_BODY
    r += 1
r += 1
for k, v in readme[4:]:
    rd1.cell(row=r, column=1, value=k).font = Font(name=FONT, size=10, bold=True, color=TEAL)
    c = rd1.cell(row=r, column=2, value=v)
    c.font, c.alignment = F_BODY, WRAP
    rd1.row_dimensions[r].height = max(18, 14 * (len(v) // 95 + 1))
    r += 1
for name in wb.sheetnames:
    wb[name].sheet_properties.tabColor = ORANGE if name in ("Read me", "Summary") else TEAL
wb["Requirements"]["N1"].comment = Comment("Pick: Accept, Accept with change, Not needed, New (added by NxSure).", "Template")
wb.active = 0
wb.save(os.path.join(OUTDIR, F01))

# ---------------------------------------------------------------- File 00: workshop plan, decisions, file index
WS_FILE = {}
for fname, label, wsnames, n, tabs in pack_index:
    for w in wsnames:
        WS_FILE[w] = fname
WS_FILE.setdefault("W1 Kick-off, scope and product catalogue", F01)
WS_FILE.setdefault("W2 Channels and partner integrations", F01)
ws = wb0.create_sheet("Workshop plan")
st = title(ws, "Six-week workshop plan (illustrative)",
           "Our response plans process, product, rules, integration and channel workshops in Months 1-2. Click 'Detail "
           "pack' to open the file for a session. Keep all files in one folder so the links work.")
wrows = []
for x in rows(C.WORKSHOPS):
    wrows.append([x[0], x[1], WS_FILE.get(x[1], F01), x[2], x[3], x[4], "", "", ""])
last = table(ws, ["Week", "Workshop", "Detail pack", "Sheets covered", "Attendees", "Pre-read requested from NxSure",
                  "Date", "NxSure attendees", "Status"], wrows, [9, 40, 40, 50, 30, 44, 12, 26, 12], start_row=st,
             inputs={"Date", "NxSure attendees", "Status"}, lists={"Status": "Status"}, freeze="C5")
for rr in range(st + 1, last + 1):
    c = ws.cell(row=rr, column=3)
    link(c, c.value)
    ws.cell(row=rr, column=7).number_format = "dd-mmm-yyyy"

ws = wb0.create_sheet("Decisions")
table(ws, ["Ref", "Area", "Decision needed", "Why it matters", "Suggested owner", "NxSure owner", "Due date",
           "Decision taken", "Status", "Date decided"],
      [[f"DEC-{i:02d}"] + x[:4] + ["", "", "", "", ""] for i, x in enumerate(rows(C.DECISIONS), 1)],
      [9, 14, 52, 40, 22, 18, 12, 36, 12, 12],
      inputs={"NxSure owner", "Due date", "Decision taken", "Status", "Date decided"}, lists={"Status": "Status"},
      freeze="C2")
for rr in range(2, ws.max_row + 1):
    ws.cell(row=rr, column=7).number_format = ws.cell(row=rr, column=10).number_format = "dd-mmm-yyyy"

make_lists(wb0)
ws = wb0["Read me"]
r = readme_sheets_row
ws.cell(row=r, column=1, value="Files in this pack (keep them in one folder)").font = F_SUB
r += 1
for j, h in enumerate(["File", "What it holds"], 1):
    c = ws.cell(row=r, column=j, value=h)
    c.font, c.fill, c.border = F_HEAD, PatternFill("solid", fgColor=TEAL), BORDER
r += 1
files = [(F00, "This file: read me, workshop plan, scope matrix, decisions, coverage evidence."),
         (F01, f"Curated baseline: {len(req_rows)} requirements, products, 13 journeys, rules, rating, authority matrix, "
               "masters, integrations, documents, reports, accounting, roles, live summary.")]
files += [(f, f"Detail pack for {label}: {n:,} items in tabs {', '.join(t)}.") for f, label, w, n, t in pack_index]
files.append(("NxSure_11_Commercial_Lines_Market_Reference.xlsx",
              "Commercial lines market reference (India): products, covers, premium basis, rating parameters, "
              "deductibles, rules and system requirements. Built by build_commercial.py. Direct writing is a change request."))
files.append(("NxSure_12_Market_Benchmark.xlsx",
              "Market benchmark for Release 1 and 2 products (motor, retail health, overseas travel): what leading "
              "insurers offer, product ideas and the corrections applied to file 01. Built by build_benchmark.py."))
for f, d in files:
    c = ws.cell(row=r, column=1, value=f)
    if f != F00:
        link(c, f)
    else:
        c.font = F_BODY
    ws.cell(row=r, column=1).alignment = WRAP
    c2 = ws.cell(row=r, column=2, value=d)
    c2.font, c2.alignment = F_BODY, WRAP
    ws.row_dimensions[r].height = 30
    r += 1
r += 1
ws.cell(row=r, column=1, value="Sheets in this file").font = F_SUB
r += 1
for name, d in [("Workshop plan", "Sessions, attendees, pre-reads and the detail pack to open."),
                ("Scope", "Process areas by product line, pre-filled from our scope response v3."),
                ("Decisions", "Early decisions to settle first."),
                ("Coverage evidence", "Why the baseline is complete: source counts by process area and line of business.")]:
    link(ws.cell(row=r, column=1), f"#'{name}'!A1", name)
    ws.cell(row=r, column=2, value=d).font = F_BODY
    r += 1
r += 1
ws.cell(row=r, column=1, value="Document control").font = F_SUB
for k in ["Prepared by", "Prepared for", "Version", "Date issued", "NxSure sign-off (name, role, date)"]:
    r += 1
    ws.cell(row=r, column=1, value=k).font = F_BODY
    c = ws.cell(row=r, column=2, value={"Prepared for": CLIENT, "Version": "0.2 (workshop baseline)"}.get(k))
    c.font, c.border, c.fill = F_BODY, BORDER, FILL_IN
wb0._sheets = [wb0[n] for n in ["Read me", "Workshop plan", "Scope", "Decisions", "Coverage evidence", "Lists"]]
for name in wb0.sheetnames:
    wb0[name].sheet_properties.tabColor = ORANGE if name in ("Read me", "Workshop plan") else TEAL
wb0.active = 0
wb0.save(os.path.join(OUTDIR, F00))
print("saved", len(pack_index) + 2, "files to", OUTDIR, "| layer 1:", len(req_rows), "requirements | layer 2:",
      len(items), "items +", len(rparams), "rating tables")
