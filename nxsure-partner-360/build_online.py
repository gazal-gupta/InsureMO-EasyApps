#!/usr/bin/env python3
"""Build the online demo copy of INSURE360: one self-contained HTML page with neutral names.
Usage: python3 -I build_online.py <output.html>
The page keeps all behaviour. Real organisation names (client, banks, payment gateway, hospital) are replaced so a
shared link cannot be read as a real insurer's system. The zip version keeps the original names."""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent
html = (root / 'insure360.html').read_text()
scripts = re.findall(r'<script src="(assets/[^"]+)"></script>', html)
SHIM = """/* online viewer: downloads are blocked in the sandbox, so say so instead of failing silently */
(function () { const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute('download')) { setTimeout(() => { const t = document.getElementById('toast'); if (t) { t.textContent = 'Downloads are switched off in the online viewer. Use the zip version to export files.'; t.hidden = false; setTimeout(() => t.hidden = true, 4200); } }, 120); return; } return click.call(this); }; })();"""
R = [('Green and amber from the NxSure screens', 'Alternate theme: green and amber'), ('NxSure General Insurance', 'Demo General Insurance'), ('NxSure General', 'Demo General'), ('NxSure', 'Demo Insurer'), ('nxsure', 'demo'),
     ('HDFC Bank', 'Demo Bank'), ('Razorpay (demo)', 'Payment gateway (demo)'), ('RAZORPAY SETTLEMENT', 'GATEWAY SETTLEMENT'), (' · SBI', ' · Bank A'), (' · ICICI', ' · Bank B'), ('Ruby Hall Clinic', 'a network hospital')]
def neutral(t):
    for a, b in R: t = t.replace(a, b)
    return t
css = neutral((root / 'assets/styles.css').read_text())
parts = ['<title>INSURE360 Demo Platform</title>', '<style>', css, '</style>', '<div id="app" aria-live="polite"></div>', '<div id="toast" role="status" hidden></div>', '<script>' + SHIM + '</script>']
for s in scripts:
    js = neutral((root / s).read_text()); assert '</script' not in js, s
    parts.append('<script>\n' + js + '\n</script>')
parts.append('<script>render();</script>')
out = '\n'.join(parts); sys.argv.append('online.html')
pathlib.Path(sys.argv[1]).write_text(out)
bad = [w for w in ('nxsure', 'hdfc', 'razorpay', 'icici', 'ruby hall') if w in out.lower()]
print(f'{sys.argv[1]}: {len(out)/1024:.0f} KB, {len(scripts)} scripts' + (f' · LEFTOVER: {bad}' if bad else ' · no client or vendor names left'))
