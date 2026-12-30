"""Extract the full requirement baseline from the Indian Insurance Playbook and anonymise it.

Usage: python3 -I extract_baseline.py <playbook index.html> <out baseline_items.json>

The playbook is client-confidential. This script keeps requirement content but removes or replaces:
client and brand names, vendor and bank-partner names, other insurers' names, people, e-mails, phone
numbers, non-government URLs, source file names and paths. Rate and factor values from rating
documents are masked ([x]); rating parameters (factors, bands, dimensions) are kept.
Only the anonymised output is used by build_template.py.
"""
import json
import re
import sys

SRC, OUT = sys.argv[1], sys.argv[2]


def const(html, name):
    m = re.search(r"^const " + name + r" = (.*?);?\s*$", html, re.M)
    return json.loads(m.group(1))


html = open(SRC, encoding="utf-8").read()
RM = const(html, "RM")
HT = const(html, "HT")

# ---------------------------------------------------------------- scrubbing rules (order matters)
REPL = [
    (r"(?i)pro\s?tec\s+classic\s+suraksha", "Group Mediclaim product"),
    (r"(?i)pro\s?tec\s+health", "Retail Health product"),
    (r"(?i)pro\s?tec\s+general\s+insurance\s+(?:co(?:mpany)?\.?\s+)?(?:ltd|limited)\.?", "the insurer"),
    (r"(?i)pro\s?tec\s+customer\s+id", "Customer ID"),
    (r"(?i)pro\s?tec\s+product\s+code", "Insurer product code"),
    (r"(?i)pro\s?tec\s+employee", "Insurer employee"),
    (r"(?i)(?<![a-z])pro\s?tec(?:'s)?(?![a-z])", "the insurer"),
    # brand-like cover names of the source retail health product
    (r"(?i)smart\s+no[- ]limit", "Unlimited sum insured option"),
    (r"(?i)smart\s+steps", "Premium-return benefit"),
    (r"(?i)smart\s+network(?:\s+cover)?", "Preferred-provider network option"),
    (r"(?i)smart\s+family(?:\s+benefit)?", "Family benefit option"),
    (r"(?i)port\s+now", "Portability option"),
    (r"(?i)travel\s?smart\s?hold", "Travel hold option"),
    (r"(?i)travel\s?smart", "Travel add-on"),
    (r"(?i)premium\s+lock", "Premium lock option"),
    (r"(?i)flexi\s+pay", "Flexible payment option"),
    # vendors and service providers
    (r"(?i)\bhyper\s?verge\b", "KYC vendor"),
    (r"(?i)\bzoop(?:\.one)?\b", "vehicle data provider"),
    (r"(?i)\badrilla\b", "vehicle data provider"),
    (r"(?i)\b(?:razorpay|payu|billdesk|ccavenue|cashfree|juspay|easebuzz)\b", "payment gateway"),
    (r"(?i)\b(?:gupshup|kaleyra|karix|netcore)\b", "SMS provider"),
    (r"(?i)\bsendgrid\b", "email provider"),
    (r"(?i)\bdeloitte\b", "consultant"),
    (r"(?i)\bsalesforce\b", "CRM"),
    (r"(?i)\bsap\s*/\s*oracle\b", "ERP"),
    (r"(?i)\b(?:sap|oracle)\b(?=\s*(?:gl|erp|fi|financ|ledger|\)|—|-))", "ERP"),
    (r"(?i)microsoft\s+entra(?:\s+id)?|\bentra\s+id\b|\bazure\s+ad\b|\bentra\b", "identity provider"),
    (r"(?i)\bheritage\s+health\b", "[TPA]"),
    # other insurers and bank partners
    (r"(?i)\b(?:icici\s+lombard|hdfc\s+ergo|bajaj\s+(?:allianz|general)|tata\s+aig|new\s+india\s+assurance|united\s+india|"
     r"oriental\s+insurance|national\s+insurance|sbi\s+general|reliance\s+general|iffco[- ]tokio|future\s+generali|"
     r"royal\s+sundaram|cholamandalam(?:\s+ms)?|liberty\s+general|go\s+digit|kotak\s+general|zuno|universal\s+sompo|"
     r"magma\s+hdi|shriram\s+general|star\s+health|niva\s+bupa|care\s+health|manipalcigna)(?:\s+(?:gic|general|insurance))*(?:\s+(?:co\.?|company|ltd\.?|limited))*",
     "[insurer]"),
    (r"\b(?:AXIS|Axis|HDFC|ICICI|Kotak|IndusInd|IDFC|Yes Bank|Federal Bank)\b(?:\s+Bank)?", "[bank partner]"),
    # people
    (r"\b(?:Dr\.? )?(?:Anita|Kadambari|Bhaskar)(?: Sir| Ma'?am)?\b", "[name]"),
    # vendor names embedded in field or key names
    (r"(?i)mihpayid", "pg_payment_id"),
    (r"(?i)payu", "pg"),
    (r"(?i)zoop", "VehicleData"),
    (r"(?i)hyper\s?verge", "KYCVendor"),
    (r"(?i)\bfigma(?:\s+make)?\b", "design tool"),
    # contacts, links, identifiers
    (r"[\w.+-]+@[\w-]+\.[\w.]+", "[email]"),
    (r"https?://(?![\w.-]*\.gov\.in)[^\s)\"'<>|·]+", "[link removed]"),
    (r"\bwww\.[^\s)\"'<>|·]+", "[link removed]"),
    (r"\b(?:\+91[- ]?)?[6-9]\d{9}\b", "[phone]"),
    (r"\bSV-\d{4}-[A-Z]{2}-\d+\b", "SV-[licence no.]"),
    (r"\bIRDA[N]?\d{3}[A-Z]{2}\d{4}V\d{2}\d{6}\b", "[UIN]"),
    # source file names and paths
    (r"(?:[A-Za-z0-9_.-]+\\)+[^\\·|\n]*?\.(?:docx|xlsx|xls|pdf|csv|pptx)\b", "[source document]"),
    (r"\b[\w&()+ -]{1,80}\.(?:docx|xlsx|xls|pdf|csv|pptx)\b", "[source document]"),
]
REPL = [(re.compile(p), r) for p, r in REPL]
NUM_RATE = re.compile(r"(?<![\w.])-?\d*\.\d+%?|(?<![\w.])\d+(?:\.\d+)?\s?%")


def scrub(t, mask_rates=False):
    if not t:
        return ""
    t = str(t)
    for p, r in REPL:
        t = p.sub(r, t)
    if mask_rates:
        t = NUM_RATE.sub("[x]", t)
    t = re.sub(r"(the insurer\s*){2,}", "the insurer ", t)
    return t.strip()


# ---------------------------------------------------------------- classification
docs = {d["k"]: d for d in RM["docs"]}
TYPES, PROCS = RM["types"], RM["procs"]

MODULE = {
    "Claims": "Claims", "Reinsurance": "Reinsurance", "Accounting": "Finance", "Stamp duty": "Finance",
    "Collections & billing": "Billing (BCP)", "Payouts": "Billing (BCP)", "Co-insurance": "Billing (BCP)",
    "Commission": "Sales channel", "Distribution": "Sales channel", "Customer & KYC": "Customer",
    "Integrations": "Common platform", "Non-functional": "Common platform", "Organisation & access": "Common platform",
    "Reports & MIS": "Common platform", "Documents & communications": "Common platform",
}
LOB = {
    ("Motor", "Private Car"): "Motor - private car", ("Motor", "Two-Wheeler"): "Motor - two-wheeler",
    ("Motor", "GCV"): "Motor - goods vehicle", ("Motor", "PCV"): "Motor - passenger vehicle",
    ("Motor", "All motor"): "Motor - all segments",
    ("Retail Health", None): "Retail health", ("GMC", None): "Group medical (GMC)",
    ("SFSP / Property", None): "Property", ("Universal Cover", None): "Universal Cover",
    ("Co-insurance", None): "Co-insurance", ("Reinsurance", None): "Reinsurance", ("Finance", None): "Finance",
    ("Customer & KYC", None): "Customer & KYC", ("Distribution", None): "Distribution",
    ("Integrations", None): "Integrations", ("Common platform", None): "Common platform",
    ("Claims (common)", None): "Claims - all lines",
}
SCOPE = {  # per the ITC Infotech scope response v3 sent to NxSure
    "Motor - private car": ("In SI scope (4W TP, OD, package)", "Release 1"),
    "Motor - all segments": ("In SI scope (4W R1, 2W R2; CV TP only)", "Release 1 / 2"),
    "Motor - two-wheeler": ("In SI scope (2W TP, OD, package)", "Release 2"),
    "Motor - goods vehicle": ("CV TP in SI scope; CV OD, package and fleet by change request", "Release 1"),
    "Motor - passenger vehicle": ("CV TP in SI scope; CV OD, package and fleet by change request", "Release 1"),
    "Retail health": ("In SI scope (one design, up to 3 SI levels; extra variants by change request)", "Release 1"),
    "Group medical (GMC)": ("Follower accounting in SI scope; lead-carrier GMC by change request", "Release 1"),
    "Property": ("Follower co-insurance only; direct writing by change request", "Release 1"),
    "Universal Cover": ("Follower co-insurance only; direct writing by change request", "Release 1"),
    "Co-insurance": ("Follower in SI scope; leader functions by change request", "Release 1"),
}
COMMON = ("Common module - in SI scope", "Release 1")


def workshop(proc, lob):
    motor = lob.startswith("Motor")
    if proc in ("Customer & KYC", "Distribution", "Organisation & access"):
        return "W1 Customer, KYC and distribution"
    if proc in ("Product & rating", "Quote, proposal & issuance", "Underwriting & rules", "Pre-inspection"):
        if motor:
            return "W2 Motor products, rating and journeys"
        if lob in ("Retail health",):
            return "W3 Health products, rating and underwriting"
        if lob in ("Group medical (GMC)",):
            return "W3 Group medical and travel"
        if lob in ("Property", "Universal Cover"):
            return "W3 Property and commercial"
        return "W2 Motor products, rating and journeys"
    if proc in ("Endorsements", "Renewal", "Cancellation & refunds"):
        return "W4 Servicing: endorsement, renewal, cancellation"
    if proc == "Claims":
        return "W4 Claims"
    if proc in ("Collections & billing", "Payouts", "Commission", "Co-insurance"):
        return "W5 Billing, collections, co-insurance and commission"
    if proc in ("Accounting", "Stamp duty", "Reinsurance"):
        return "W5 Accounting, tax and reinsurance"
    if proc == "Non-functional":
        return "W6 Non-functional and sign-off"
    return "W6 Integrations, portals, documents and reports"


def tab(typ, dtype):
    if typ == "Specification sheet":
        return {"Report spec": "BL Reports", "Business rules": "BL Business rules", "Rating": "BL Rating",
                "Master": "BL Masters", "ISD": "BL Integrations"}.get(dtype, "BL Product definition")
    return {
        "Product clause (IMT)": "BL Product definition", "Product clause / add-on": "BL Product definition",
        "Data attribute": "BL Data attributes", "Rating step": "BL Rating",
        "Business rule": "BL Business rules", "Fraud indicator": "BL Business rules",
        "Master / reference": "BL Masters", "Integration spec": "BL Integrations",
        "Report / MIS": "BL Reports", "Accounting event / rule": "BL Accounting",
        "Endorsement type": "BL Endorsement types",
    }.get(typ, "BL Functional")


TYPE_LABEL = {"Product clause (IMT)": "Product clause (motor IMT)", "Specification sheet": "Specification table",
              "Document section": "Process description"}

out, seen, skipped = [], set(), {"Open issue": 0, "duplicate": 0}
for it in RM["items"]:
    k, sid_id, ti, pi, title, text = it[:6]
    typ, proc = TYPES[ti], PROCS[pi]
    if typ == "Open issue":
        skipped["Open issue"] += 1
        continue
    d = docs[k]
    lob = LOB.get((d["lob"], d["prod"])) or LOB.get((d["lob"], None)) or d["lob"]
    rating_doc = d["type"] == "Rating" or typ == "Rating step"
    t_title = scrub(title, rating_doc)
    t_text = scrub(text, rating_doc)
    if re.fullmatch(r"#(?:REF!|N/A|VALUE!|DIV/0!|NAME\?|NULL!|NUM!)", t_title or ""):
        t_text = re.sub(r"^#(?:REF!|N/A|VALUE!|DIV/0!|NAME\?|NULL!|NUM!)\s*·\s*", "", t_text)
        t_title = t_text[:80]  # source spreadsheet carried an Excel error instead of a title
    # drop a leading copy of the title
    if t_title and t_text.startswith(t_title + " · "):
        t_text = t_text[len(t_title) + 3:]
    key = (typ, lob, t_title, t_text)
    if key in seen:
        skipped["duplicate"] += 1
        continue
    seen.add(key)
    scope, rel = SCOPE.get(lob, COMMON)
    out.append({
        "tab": tab(typ, d["type"]), "module": MODULE.get(proc, "Policy admin"), "lob": lob, "proc": proc,
        "type": TYPE_LABEL.get(typ, typ), "title": t_title, "text": t_text[:32000],
        "srctype": d["type"], "srcref": "S-" + d.get("sid", k), "scope": scope, "release": rel,
        "workshop": workshop(proc, lob), "rates_masked": rating_doc,
    })

# ---------------------------------------------------------------- rating parameters from the health rate workbook (no values)
BANKS = re.compile(r"^(?:AXIS|HDFC|ICICI|KOTAK|SBI|INDUSIND|IDFC|YES BANK|FEDERAL|RBL)\b", re.I)
params = []
bank_n = 0
for name, t in HT.items():
    if not isinstance(t, list) or not t or not isinstance(t[0], list):
        continue
    head = [str(h).strip() for h in t[0] if h is not None]
    rows = []
    bank_n = 0
    for r in t[1:]:
        if not isinstance(r, list) or not r or r[0] is None:
            continue
        v = str(r[0]).strip()
        if BANKS.match(v):
            bank_n += 1
            v = f"Bank partner {bank_n}"
        rows.append(scrub(v))
    label = scrub(name.replace("_", " "))
    value_kind = head[-1] if len(head) > 1 else head[0]
    params.append({"table": label, "row_dim": scrub(head[0]), "bands": ", ".join(dict.fromkeys(rows))[:2000],
                   "col_dim": ", ".join(scrub(h) for h in head[1:])[:1000], "value": scrub(value_kind)})

json.dump({"items": out, "rating_params": params, "skipped": skipped}, open(OUT, "w"), ensure_ascii=False, indent=0)
from collections import Counter  # noqa: E402
print(len(out), "items;", skipped, "; rating param tables:", len(params))
print(Counter(o["tab"] for o in out))
