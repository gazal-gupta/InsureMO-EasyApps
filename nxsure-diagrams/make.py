INK='#2d3142'; PAPER='#f5f5f5'; MUTED='#4f5d75'; ACC='#bf4520'
W,H=1120,568
s=[]
lanes=['Customer','Quote screen','Rules engine','Rating engine','Underwriting']
for i,n in enumerate(lanes):
    y=24+i*104
    s.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="rgba(45,49,66,0.14)" stroke-width="1"/>')
    s.append(f'<text x="8" y="{y+56}" fill="{MUTED}" font-size="10" font-family="\'Geist Mono\',monospace" letter-spacing="1.6">{n.upper()}</text>')
s.append(f'<line x1="0" y1="544" x2="{W}" y2="544" stroke="rgba(45,49,66,0.14)" stroke-width="1"/>')
def path(d,dash=False):
    s.append(f'<path d="{d}" fill="none" stroke="{MUTED}" stroke-width="1.2" {"stroke-dasharray=\"4,3\"" if dash else ""} marker-end="url(#a)"/>')
path('M248,104 L248,152')
path('M328,180 L432,180 Q440,180 440,188 L440,256')
path('M520,284 L552,284')
path('M632,312 L632,380 Q632,388 640,388 L744,388')
path('M824,416 L824,464')
path('M904,492 L1008,492 Q1016,492 1016,484 L1016,208')
path('M1016,152 L1016,104')
path('M936,76 L328,76',True)
def label(cx,cy,t):
    w=len(t)*6+10
    s.append(f'<rect x="{cx-w/2}" y="{cy-8}" width="{w}" height="12" fill="{PAPER}"/><text x="{cx}" y="{cy+1}" text-anchor="middle" fill="{MUTED}" font-size="8" font-family="\'Geist Mono\',monospace" letter-spacing="0.6">{t}</text>')
label(632,62,'CHANGE AGAIN')
def node(x,cy,name,sub,kind='step'):
    y=cy-28
    fill,stroke={'input':('rgba(79,93,117,0.10)','#7a8399'),'step':('#ffffff',INK),'focal':('rgba(191,69,32,0.08)',ACC),'out':('rgba(45,49,66,0.05)',MUTED)}[kind]
    s.append(f'<rect x="{x}" y="{y}" width="160" height="56" rx="6" fill="{PAPER}"/><rect x="{x}" y="{y}" width="160" height="56" rx="6" fill="{fill}" stroke="{stroke}" stroke-width="1"/>')
    s.append(f'<text x="{x+80}" y="{y+24}" text-anchor="middle" fill="{INK}" font-size="12" font-weight="600" font-family="\'Geist\',sans-serif">{name}</text>')
    s.append(f'<text x="{x+80}" y="{y+41}" text-anchor="middle" fill="{ACC if kind=="focal" else MUTED}" font-size="8.5" font-family="\'Geist Mono\',monospace">{sub}</text>')
node(168,76,'Change family details','AGE · MEMBERS · COVER','input')
node(168,180,'Request a new quote','ON EVERY CHANGE')
node(360,284,'Check eligibility','PARENTS: OWN POLICY')
node(552,284,'Recommend options','PLAN · PACKAGES · COVERS','focal')
node(744,388,'Calculate premium','FROM RATE TABLES')
node(744,492,'Pre-check the risk','PASS · MEDICAL · REFER')
node(936,180,'Show the new quote','PRICE · WHAT CHANGED','out')
node(936,76,'Review the options','ACCEPT OR ADJUST','input')
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>NxSure Quote Flow</title>
<meta name="claude:search" content="Swimlane diagram of a health insurance quote journey. It shows how a change in family details moves through eligibility, recommendation, premium calculation and underwriting to a new quote.">
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Geist:wght@400;600&family=Geist+Mono&display=swap" rel="stylesheet">
<style>body{{margin:0;background:{PAPER};color:{INK};font-family:Geist,system-ui,sans-serif;padding:32px 16px}}main{{max-width:1120px;margin:0 auto}}h1{{font-family:'Instrument Serif',serif;font-weight:400;font-size:32px;margin:0 0 4px}}p{{margin:0 0 24px;color:{MUTED};font-size:14px}}.d{{overflow-x:auto}}svg{{display:block;width:100%;min-width:900px;height:auto}}</style></head>
<body><main><h1>How a family change becomes a new quote</h1>
<p>Proposed design for discussion. The recommendation rules are our proposal and are not yet confirmed on InsureMO.</p>
<div class="d"><svg viewBox="0 0 {W} {H}" role="img" aria-labelledby="quote-flow-title quote-flow-desc">
<title id="quote-flow-title">How a family change becomes a new quote</title>
<desc id="quote-flow-desc">A customer change passes through eligibility, recommendation, premium calculation and underwriting pre-check, then returns as a new quote.</desc>
<defs><marker id="a" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{MUTED}"/></marker></defs>
{chr(10).join(s)}
</svg></div></main></body></html>'''
open('quote-flow.html','w').write(html)
