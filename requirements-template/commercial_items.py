"""Turn the commercial lines market reference (content_commercial.py) into detail-pack items.

Each commercial row becomes one item in exactly one workshop pack, with a stable CL- ID that matches file 11.
Used by build_template.py (packs) and build_commercial.py (file 11).
"""
import content_commercial as K

W3 = "W3 Property and commercial"
W4 = "W4 Claims"
W5B = "W5 Billing, collections, co-insurance and commission"
W5A = "W5 Accounting, tax and reinsurance"
W6 = "W6 Integrations, portals, documents and reports"
SRC = "Market reference (file 11)"


def rows(block):
    return [[c.strip() for c in ln.split("|")] for ln in block.strip("\n").splitlines() if ln.strip()]


def scope(line, product=""):
    if line in ("Property", "Co-insurance") or product.startswith(("SFSP", "BSUS", "BLUS", "Industrial", "Co-insurance")):
        return "Follower co-insurance in SI scope (Release 1); direct writing by change request", "Change request"
    return "Not in fixed-fee SI scope: direct writing by change request", "Change request"


PRODUCT_LINE = {r[1]: r[0] for r in rows(K.PRODUCTS)}


def line_of(product):
    if product in PRODUCT_LINE:
        return PRODUCT_LINE[product]
    p = product.lower()
    for key, line in (("bsus", "Property"), ("blus", "Property"), ("sfsp", "Property"), ("griha", "Property"),
                      ("property", "Property"), ("business interruption", "Property"), ("burglary", "Property"),
                      ("marine", "Marine"), ("car", "Engineering"), ("ear", "Engineering"), ("machinery", "Engineering"),
                      ("d&o", "Liability"), ("cyber", "Liability"), ("liability", "Liability"), ("pli", "Liability"),
                      ("employees", "Liability"), ("trade credit", "Financial lines"), ("surety", "Financial lines"),
                      ("personal accident", "Employee benefits"), ("co-insurance", "Co-insurance")):
        if key in p:
            return line
    return "Commercial"


def item(cid, tab, workshop, module, line, proc, typ, title, text, product=""):
    sc, rel = scope(line, product)
    return {"id": cid, "tab": tab, "workshop": workshop, "module": module, "lob": f"Commercial - {line}",
            "proc": proc, "type": typ, "title": title, "text": text, "srctype": SRC, "srcref": cid,
            "scope": sc, "release": rel}


def items():
    out = []
    labels = ["Who buys", "Core cover", "Key add-ons and extensions", "Key exclusions", "Sum insured or limit basis",
              "Premium basis", "Main rating factors", "Indicative premium (illustrative)", "Deductible or excess",
              "Policy period", "Regulation or standard wording", "Confidence"]
    for i, p in enumerate(rows(K.PRODUCTS), 1):
        text = "\n".join(f"{lab}: {v}" for lab, v in zip(labels, p[2:14]))
        out.append(item(f"CL-P{i:02d}", "BL Product definition", W3, "Policy admin", p[0], "Product & rating",
                        "Product definition", p[1], text, p[1]))
    for i, c in enumerate(rows(K.COVERAGE), 1):
        out.append(item(f"CL-C{i:03d}", "BL Product definition", W3, "Policy admin", line_of(c[0]), "Product & rating",
                        "Cover", f"{c[0]}: {c[1]}", f"Type: {c[2]}\nLimit or basis: {c[3]}\nNote: {c[4]}", c[0]))
    for i, x in enumerate(rows(K.RATING), 1):
        out.append(item(f"CL-R{i:03d}", "BL Rating", W3, "Policy admin", line_of(x[0]), "Product & rating",
                        "Rating parameter", f"{x[0]}: {x[1]}", f"Type: {x[2]}\nValues or bands: {x[3]}\nNote: {x[4]}", x[0]))
    for i, d in enumerate(rows(K.DEDUCTIBLES), 1):
        out.append(item(f"CL-D{i:02d}", "BL Product definition", W3, "Policy admin", line_of(d[0]), "Product & rating",
                        "Deductible", f"{d[0]} - deductible", f"Deductible or excess: {d[1]}\nBasis: {d[2]}\nConfidence: {d[3]}", d[0]))
    for i, b in enumerate(rows(K.RULES), 1):
        claim = b[1] == "Claim"
        out.append(item(f"CL-BR{i:02d}", "BL Business rules", W4 if claim else W3, "Claims" if claim else "Policy admin",
                        line_of(b[0]), "Claims" if claim else "Underwriting & rules", "Business rule",
                        f"{b[0]} - {b[1]}", f"Rule: {b[2]}\nAction: {b[3]}\nNote: {b[4]}", b[0]))
    area_map = {"Product set-up": (W3, "Policy admin", "Product & rating"), "Rating": (W3, "Policy admin", "Product & rating"),
                "Underwriting": (W3, "Policy admin", "Underwriting & rules"), "Reinsurance": (W5A, "Reinsurance", "Reinsurance"),
                "Co-insurance": (W5B, "Billing (BCP)", "Co-insurance"), "Claims": (W4, "Claims", "Claims"),
                "Documents": (W6, "Common platform", "Documents & communications")}
    for i, q in enumerate(rows(K.REQUIREMENTS), 1):
        area = q[0]
        if area == "Regulatory":
            ws, mod, proc = (W5B, "Billing (BCP)", "Collections & billing") if "Relief Fund" in q[1] else \
                (W6, "Common platform", "Reports & MIS")
        else:
            ws, mod, proc = area_map[area]
        line = "Co-insurance" if area == "Co-insurance" else "All commercial lines"
        out.append(item(f"CL-REQ{i:02d}", "BL Functional", ws, mod, line, proc, "Functional requirement",
                        q[1][:80], f"Requirement: {q[1]}\nWhy it matters: {q[2]}\nSuggested priority: {q[3]}"))
    return out
