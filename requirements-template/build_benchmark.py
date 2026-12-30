"""Build file 12 of the NxSure pack: market benchmark for Release 1 and 2 products.

Usage: python3 -I build_benchmark.py [output folder]   (default: NxSure_Requirement_Pack)
Content: content_benchmark.py. Then recalculate with the xlsx skill's recalc.py.
"""
import os
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import content_benchmark as B  # noqa: E402

OUTDIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "NxSure_Requirement_Pack")
FNAME = "NxSure_12_Market_Benchmark.xlsx"
FONT, TEAL, ORANGE, INPUT = "Arial", "0E5C63", "B7651A", "FFF2CC"
thin = Side(style="thin", color="BFBFBF")
BORDER = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical="top")
INPUTS = {"NxSure decision", "NxSure owner"}


def rows(block):
    return [[c.strip() for c in ln.split("|")] for ln in block.strip("\n").splitlines() if ln.strip()]


def sheet(wb, name, title, sub, headers, data, widths):
    ws = wb.create_sheet(name)
    ws["A1"], ws["A2"] = title, sub
    ws["A1"].font = Font(name=FONT, size=16, bold=True, color=TEAL)
    ws["A2"].font = Font(name=FONT, size=10, italic=True, color="595959")
    for j, h in enumerate(headers, 1):
        c = ws.cell(row=4, column=j, value=h)
        c.font = Font(name=FONT, size=10, bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor=ORANGE if h in INPUTS else TEAL)
        c.alignment, c.border = WRAP, BORDER
    for i, row in enumerate(data, 5):
        for j, h in enumerate(headers, 1):
            c = ws.cell(row=i, column=j, value=(row[j - 1] if j <= len(row) else None) or None)
            c.font, c.alignment, c.border = Font(name=FONT, size=10), WRAP, BORDER
            if h in INPUTS:
                c.fill = PatternFill("solid", fgColor=INPUT)
    for j, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(j)].width = w
    ws.freeze_panes = "C5"
    ws.auto_filter.ref = f"A4:{get_column_letter(len(headers))}{4 + len(data)}"
    ws.sheet_properties.tabColor = TEAL
    return ws


wb = Workbook()
wb.remove(wb.active)
bench = [[f"MB-{i:02d}"] + r[:6] for i, r in enumerate(rows(B.BENCHMARK), 1)]
sheet(wb, "Benchmark", "Market benchmark - NxSure products and weaker lines",
      "What leading Indian insurers offer today (public pages, wordings, IRDAI circulars; researched 30 Dec 2026).",
      ["Ref", "Line", "Topic", "Market practice", "Examples in the market", "What it means for NxSure", "Confidence",
       "Source", "NxSure decision", "NxSure owner"], bench, [8, 18, 20, 60, 30, 50, 10, 40, 30, 16])
ideas = [[f"PI-{i:02d}"] + r[:5] for i, r in enumerate(rows(B.IDEAS), 1)]
sheet(wb, "Product ideas", "Product ideas for NxSure", "Ideas from the benchmark, with the system need and scope position.",
      ["Ref", "Idea", "Line", "Why it can work", "System need", "Scope", "NxSure decision", "NxSure owner"],
      ideas, [8, 50, 10, 50, 36, 26, 30, 16])
corr = [[f"PC-{i:02d}"] + r[:4] for i, r in enumerate(rows(B.CORRECTIONS), 1)]
sheet(wb, "Pack corrections", "Corrections made to the pack from this research",
      "Already applied to file 01. Listed so reviewers can see what changed and why.",
      ["Ref", "Item", "Before", "After", "Where"], corr, [8, 26, 46, 56, 40])

rd = wb.create_sheet("Read me", 0)
rd.sheet_view.showGridLines = False
rd.column_dimensions["A"].width, rd.column_dimensions["B"].width = 26, 110
rd["A1"] = "NxSure - market benchmark (Release 1 and 2 products)"
rd["A1"].font = Font(name=FONT, size=16, bold=True, color=TEAL)
c = rd["A3"]
c.value, c.hyperlink = "Back to 00 Read me and workshop plan", "NxSure_00_Readme_and_Workshop_Plan.xlsx"
c.font = Font(name=FONT, size=10, color="0563C1", underline="single")
for r, (k, v) in enumerate([
        ("Scope", "Round B (30 Dec 2026): private car, two-wheeler, CV TP, retail health and overseas travel, the Release 1 "
                  "and 2 products. Round A: personal accident, motor fleet, engineering, marine, liability and travel depth, "
                  "with exclusions and claims timelines. Round C: home (BGR), shopkeeper package, group medical, cyber, "
                  "surety and employees' compensation, with two corrections to file 11."),
        ("How to use", "Use 'Benchmark' in workshops W2, W3 and W6 to agree product design choices; record them in "
                       "'NxSure decision'. 'Product ideas' lists options with their scope position. 'Pack corrections' "
                       "shows facts this research changed in file 01."),
        ("Sources", "Public insurer pages and policy wordings, comparison sites, news reports of IRDAI circulars. "
                    "Comparison-site figures are indicative and tagged [guessing]; confirm every value against the "
                    "current IRDAI circular or the insurer's filed wording before use."),
        ("Rows", f"Benchmark {len(bench)}, product ideas {len(ideas)}, pack corrections {len(corr)}.")], 5):
    rd.cell(row=r, column=1, value=k).font = Font(name=FONT, size=10, bold=True, color=TEAL)
    x = rd.cell(row=r, column=2, value=v)
    x.font, x.alignment = Font(name=FONT, size=10), WRAP
    rd.row_dimensions[r].height = 15 * (len(v) // 100 + 1)
rd.sheet_properties.tabColor = ORANGE
wb.active = 0
wb.save(os.path.join(OUTDIR, FNAME))
print("saved", FNAME, len(bench), len(ideas), len(corr))
