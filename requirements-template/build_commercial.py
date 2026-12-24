"""Build file 11 of the NxSure pack: India commercial lines market reference.

Usage: python3 -I build_commercial.py [output folder]   (default: NxSure_Requirement_Pack)
Content: content_commercial.py. Then recalculate with the xlsx skill's recalc.py.
"""
import os
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import content_commercial as K  # noqa: E402

OUTDIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "NxSure_Requirement_Pack")
os.makedirs(OUTDIR, exist_ok=True)
FNAME = "NxSure_11_Commercial_Lines_Market_Reference.xlsx"
F00, F01 = "NxSure_00_Readme_and_Workshop_Plan.xlsx", "NxSure_01_Requirements_Baseline.xlsx"

FONT, TEAL, ORANGE, INPUT, TEAL_SOFT = "Arial", "0E5C63", "B7651A", "FFF2CC", "DCEFEE"
thin = Side(style="thin", color="BFBFBF")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
F_BODY, F_BOLD = Font(name=FONT, size=10), Font(name=FONT, size=10, bold=True)
F_HEAD = Font(name=FONT, size=10, bold=True, color="FFFFFF")
WRAP = Alignment(wrap_text=True, vertical="top")
CENTER = Alignment(horizontal="center", vertical="top", wrap_text=True)
LISTS = {"Response": ["Accept", "Accept with change", "Not needed", "New (added by NxSure)"],
         "Status": ["Open", "In review", "Agreed", "Signed off"],
         "Release": ["Release 1", "Release 2", "Change request", "Later", "Not applicable"]}
LIST_COL = {k: get_column_letter(i + 1) for i, k in enumerate(LISTS)}
RESP = ["NxSure response", "NxSure change or comment", "NxSure owner", "Status"]

wb = Workbook()
wb.remove(wb.active)


def rows(block):
    return [[c.strip() for c in ln.split("|")] for ln in block.strip("\n").splitlines() if ln.strip()]


def title(ws, text, sub):
    ws["A1"], ws["A2"] = text, sub
    ws["A1"].font = Font(name=FONT, size=16, bold=True, color=TEAL)
    ws["A2"].font = Font(name=FONT, size=10, italic=True, color="595959")
    return 4


def table(ws, headers, data, widths, start=4, inputs=(), lists=None, freeze="C5"):
    for j, h in enumerate(headers, 1):
        c = ws.cell(row=start, column=j, value=h)
        c.font, c.alignment, c.border = F_HEAD, CENTER, BORDER
        c.fill = PatternFill("solid", fgColor=ORANGE if h in inputs else TEAL)
    r = start + 1
    for row in data:
        for j, h in enumerate(headers, 1):
            v = row[j - 1] if j - 1 < len(row) else ""
            c = ws.cell(row=r, column=j, value=v or None)
            c.font, c.alignment, c.border = F_BODY, WRAP, BORDER
            if h in inputs:
                c.fill = PatternFill("solid", fgColor=INPUT)
        r += 1
    last = r - 1
    for j, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(j)].width = w
    ws.row_dimensions[start].height = 36
    ws.freeze_panes = freeze
    ws.auto_filter.ref = f"A{start}:{get_column_letter(len(headers))}{last}"
    for h, lname in (lists or {}).items():
        L = get_column_letter(headers.index(h) + 1)
        col = LIST_COL[lname]
        v = DataValidation(type="list", formula1=f"=Lists!${col}$2:${col}${len(LISTS[lname]) + 1}", allow_blank=True)
        ws.add_data_validation(v)
        v.add(f"{L}{start + 1}:{L}{last + 50}")
    ws.sheet_view.zoomScale = 90
    return last


def scope(line, product):
    if line == "Property" or product.startswith(("SFSP", "BSUS", "BLUS", "Industrial")):
        return "Follower co-insurance in SI scope (Release 1); direct writing by change request", "Change request"
    return "Not in fixed-fee SI scope: direct writing by change request", "Change request"


STD = {"NxSure response": "Response", "Status": "Status"}

# ---------------------------------------------------------------- Products
ws = wb.create_sheet("Products")
st = title(ws, "Commercial lines - product catalogue (India market)",
           "What the Indian market offers, with covers, premium basis, deductibles and regulation. Indicative premiums "
           "are illustrative ranges for scoping only.")
PH = ["Ref", "Line", "Product", "Who buys", "Core cover", "Key add-ons and extensions", "Key exclusions",
      "Sum insured or limit basis", "Premium basis", "Main rating factors", "Indicative premium (illustrative)",
      "Deductible or excess", "Policy period", "Regulation or standard wording", "Confidence",
      "NxSure scope (per response v3)", "Release"] + RESP
data = []
for i, p in enumerate(rows(K.PRODUCTS), 1):
    sc, rel = scope(p[0], p[1])
    data.append([f"CL-P{i:02d}"] + p[:14] + [sc, rel, "", "", "", ""])
last_p = table(ws, PH, data, [8, 12, 26, 26, 46, 40, 36, 30, 22, 30, 22, 30, 14, 34, 10, 30, 13, 18, 30, 16, 11],
               start=st, inputs={"Release"} | set(RESP), lists={"Release": "Release", **STD}, freeze="D5")

ws = wb.create_sheet("Coverage detail")
st = title(ws, "Coverage detail - key products",
           "Covers, in-built benefits and add-ons with their limits. Insurer-specific limits must be confirmed against the filed wording.")
table(ws, ["Ref", "Product", "Cover", "Type", "Limit or basis", "Note and confidence"] + RESP,
      [[f"CL-C{i:03d}"] + x[:5] + ["", "", "", ""] for i, x in enumerate(rows(K.COVERAGE), 1)],
      [9, 18, 52, 18, 32, 40, 18, 30, 16, 11], start=st, inputs=set(RESP), lists=STD)

ws = wb.create_sheet("Rating parameters")
st = title(ws, "Rating parameters - what the rating engine must hold",
           "Factors, bands and tables per product. No rates: NxSure actuarial supplies its filed rates.")
table(ws, ["Ref", "Product", "Factor", "Type", "Values or bands", "Note", "NxSure rate table owner"] + RESP,
      [[f"CL-R{i:03d}"] + x[:5] + ["", "", "", "", ""] for i, x in enumerate(rows(K.RATING), 1)],
      [9, 20, 30, 22, 50, 30, 20, 18, 30, 16, 11], start=st, inputs={"NxSure rate table owner"} | set(RESP), lists=STD)

ws = wb.create_sheet("Deductibles")
st = title(ws, "Deductibles and excess - market practice",
           "Typical structures. Amounts differ by insurer and risk; confirm with NxSure's filed products.")
table(ws, ["Ref", "Product", "Deductible or excess", "Basis", "Confidence", "NxSure value"] + RESP,
      [[f"CL-D{i:02d}"] + x[:4] + ["", "", "", "", ""] for i, x in enumerate(rows(K.DEDUCTIBLES), 1)],
      [8, 36, 50, 30, 12, 24, 18, 30, 16, 11], start=st, inputs={"NxSure value"} | set(RESP), lists=STD)

ws = wb.create_sheet("Business rules")
st = title(ws, "Underwriting and business rules - commercial lines",
           "Eligibility, referral and control rules that the system must enforce.")
table(ws, ["Rule ID", "Product", "Stage", "Rule", "Action", "Note"] + RESP,
      [[f"CL-BR{i:02d}"] + x[:5] + ["", "", "", ""] for i, x in enumerate(rows(K.RULES), 1)],
      [9, 20, 12, 60, 36, 30, 18, 30, 16, 11], start=st, inputs=set(RESP), lists=STD, freeze="D5")

ws = wb.create_sheet("System requirements")
st = title(ws, "System requirements specific to commercial lines",
           "What the platform must support beyond retail lines. Use as the basis of a change request sizing.")
table(ws, ["Req ID", "Area", "Requirement (the system shall...)", "Why it matters", "Suggested priority", "Platform fit"] + RESP,
      [[f"CL-REQ{i:02d}"] + x[:4] + ["", "", "", "", ""] for i, x in enumerate(rows(K.REQUIREMENTS), 1)],
      [10, 16, 62, 40, 11, 12, 18, 30, 16, 11], start=st, inputs={"Platform fit"} | set(RESP), lists=STD, freeze="D5")

ws = wb.create_sheet("Sources")
st = title(ws, "Sources and confidence", "Regulations, standard wordings and insurer documents used. Confirm current versions with NxSure Compliance.")
table(ws, ["Source", "Used for", "Confidence"], rows(K.SOURCES), [80, 50, 12], start=st, freeze="A5")

# ---------------------------------------------------------------- Read me
rd = wb.create_sheet("Read me", 0)
rd.sheet_view.showGridLines = False
rd.column_dimensions["A"].width = 30
rd.column_dimensions["B"].width = 110
title(rd, "NxSure - commercial lines market reference (India)",
      "Fire and property, engineering, marine, liability, financial lines and packages: covers, premium basis, "
      "rating parameters, deductibles, rules and system requirements.")
c = rd.cell(row=3, column=1, value="Back to 00 Read me and workshop plan")
c.hyperlink, c.font = F00, Font(name=FONT, size=10, color="0563C1", underline="single")
notes = [
    ("Scope position", "Our scope response v3 covers commercial lines only as co-insurance follower business in Release 1 "
                       "(commercial and group medical). Direct writing of these products is outside the fixed fee. Use this "
                       "file to agree NxSure's commercial ambition and to size a change request, not as Release 1 scope."),
    ("How to use", "Workshop W3 Property and commercial: confirm which products NxSure will write directly and when, then "
                   "review rating parameters, deductibles and rules for those products only. Mark the rest 'Not needed'."),
    ("Confidence tags", "[certain] = confirmed in a regulation, standard wording or several insurer documents. "
                        "[likely] = common market practice. [guessing] = indicative only. Every indicative premium is "
                        "[guessing]: products are de-tariffed and filed by each insurer under use and file."),
    ("Not included", "Crop and livestock (largely government schemes such as PMFBY), aviation and satellite, nuclear "
                     "pool risks. Add them as new rows if NxSure plans them."),
]
r = 5
for k, v in notes:
    rd.cell(row=r, column=1, value=k).font = Font(name=FONT, size=10, bold=True, color=TEAL)
    x = rd.cell(row=r, column=2, value=v)
    x.font, x.alignment = F_BODY, WRAP
    rd.row_dimensions[r].height = 15 * (len(v) // 100 + 1)
    r += 1
r += 1
for j, h in enumerate(["Tab", "Rows", "Answered", "What it holds"], 1):
    c = rd.cell(row=r, column=j, value=h)
    c.font, c.fill, c.border = F_HEAD, PatternFill("solid", fgColor=TEAL), BORDER
rd.column_dimensions["C"].width = 12
rd.column_dimensions["D"].width = 60
first = r + 1
for name, keycol, respcol, desc in [
        ("Products", "A", "R", "Product catalogue: covers, premium basis, rating factors, deductibles, regulation, scope."),
        ("Coverage detail", "A", "G", "Covers, in-built benefits and add-ons with limits."),
        ("Rating parameters", "A", "H", "Factors and bands the rating engine must hold."),
        ("Deductibles", "A", "G", "Deductible and excess structures."),
        ("Business rules", "A", "G", "Eligibility, referral and control rules."),
        ("System requirements", "A", "G", "Platform requirements specific to commercial lines.")]:
    r += 1
    q = f"'{name}'!"
    for j, v in enumerate([name, f"=COUNTA({q}${keycol}$5:${keycol}$300)", f"=COUNTA({q}${respcol}$5:${respcol}$300)", desc], 1):
        c = rd.cell(row=r, column=j, value=v)
        c.font, c.border, c.alignment = F_BODY, BORDER, (CENTER if j in (2, 3) else WRAP)
    c = rd.cell(row=r, column=1)
    c.hyperlink, c.font = f"#'{name}'!A1", Font(name=FONT, size=10, color="0563C1", underline="single")
r += 1
rd.cell(row=r, column=1, value="Total").font = F_BOLD
for j, L in ((2, "B"), (3, "C")):
    c = rd.cell(row=r, column=j, value=f"=SUM({L}{first}:{L}{r - 1})")
    c.font, c.border, c.alignment, c.fill = F_BOLD, BORDER, CENTER, PatternFill("solid", fgColor=TEAL_SOFT)

lst = wb.create_sheet("Lists")
for j, (k, vals) in enumerate(LISTS.items(), 1):
    c = lst.cell(row=1, column=j, value=k)
    c.font, c.fill = F_HEAD, PatternFill("solid", fgColor=TEAL)
    for i, v in enumerate(vals, 2):
        lst.cell(row=i, column=j, value=v).font = F_BODY
    lst.column_dimensions[get_column_letter(j)].width = 24
for name in wb.sheetnames:
    wb[name].sheet_properties.tabColor = ORANGE if name == "Read me" else TEAL
wb.active = 0
wb.save(os.path.join(OUTDIR, FNAME))
print("saved", FNAME, "| products:", len(rows(K.PRODUCTS)), "| coverage rows:", len(rows(K.COVERAGE)),
      "| rating params:", len(rows(K.RATING)), "| rules:", len(rows(K.RULES)), "| requirements:", len(rows(K.REQUIREMENTS)))
