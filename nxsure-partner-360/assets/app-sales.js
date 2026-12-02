/* NxSure Partner 360 — agent screens: home, quote builders (5 products), versions, proposal → payment → issue,
   policies & renewals, payments, commission & incentives, licence profile. */
'use strict';

/* ---------------- agent home ---------------- */
APP.screens.home = () => {
  if (S.role !== 'agent') return APP.screens.dash();
  const a = scopeAgents()[0]; const due = S.policies.filter(p => daysTo(p.end) >= 0 && daysTo(p.end) <= 30).sort((x, y) => daysTo(x.end) - daysTo(y.end));
  const pend = S.policies.filter(p => p.payStatus !== 'Received'); const openQ = S.quotes.filter(q => ['Draft', 'Shared'].includes(q.status));
  const comm = sum(S.policies.filter(p => new Date(p.start) >= new Date(N.TODAY.getFullYear(), N.TODAY.getMonth(), 1)), p => commissionOf(p)) + a.mtd * 0.02;
  const motorPol = Math.round(a.policies * a.mix.MOT * 1.4);
  return `<div class="phead"><div><span class="crumb">Agent workspace · ${esc(a.branch)} branch</span><h1>Good ${N.TODAY.getHours() < 12 ? 'morning' : 'day'}, ${esc(a.name.split(' ')[0])}</h1><p>${due.length} renewals due in 30 days, ${openQ.length} open quotes and ${pend.length} payments to follow up.</p></div>
    <div class="acts"><a class="btn primary" href="#quote">${I.plus} New quote</a><a class="btn ghost" href="#policies">Renewals due</a></div></div>
  <div class="grid g4">
    ${kpiTile('GWP this month', lakh(a.mtd), `${CH.progress(a.mtd, a.target)} <span>${pct(a.mtd / a.target * 100)} of ${lakh(a.target)} target</span>`)}
    ${kpiTile('Policies this month', a.policies, `<span>${a.quotes} quotes · conversion <b>${a.conversion}%</b></span>`)}
    ${kpiTile('Commission earned (est.)', inr(comm), '<span>Payout on 10th of next month, after 2% TDS</span>')}
    ${kpiTile('Renewal retention', pct(a.retention), `<span class="chip ${rag(a.retention, 85)}">${a.retention >= 85 ? 'On target' : 'Below 85% target'}</span>`)}
  </div>
  <div class="grid g3">
    <div class="card span2"><h3>Renewals due <span class="sub">next 30 days</span></h3><div class="scroll"><table class="t"><thead><tr><th>Customer</th><th>Product</th><th>Renews</th><th class="r">Premium</th><th>NCB</th><th></th></tr></thead><tbody>
      ${due.slice(0, 6).map(p => `<tr><td><b>${esc(p.customer)}</b><br><span class="muted small">${esc(p.no)}</span></td><td>${esc(prodOf(p.prod).name)}</td><td><span class="chip ${daysTo(p.end) <= 7 ? 'bad' : 'warn'}">in ${daysTo(p.end)} days</span></td><td class="r">${inr(p.premium)}</td><td>${p.ncb != null ? p.ncb + '%' : '—'}</td><td><button class="btn sm ghost" data-act="renew" data-no="${esc(p.no)}">Renewal quote</button></td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h3>${I.trophy} Incentives</h3><div class="grid" style="gap:14px">
      <div><b>Winter Motor Sprint</b><div class="muted small">${motorPol} of 25 motor policies · ₹10,000</div>${CH.progress(motorPol, 25)}</div>
      <div><b>Health First (quarter)</b><div class="muted small">${lakh(a.ytd * a.mix.HLT * 0.35)} of ₹5 L health GWP</div>${CH.progress(a.ytd * a.mix.HLT * 0.35, 500000)}</div>
      <div><b>GMS Pioneer</b><div class="muted small">First GMS case of ₹10 lakh or more · ₹25,000</div>${CH.progress(0, 1)}</div></div></div>
  </div>
  <div class="grid g2">
    <div class="card"><h3>Start a quote</h3><div class="ptiles">${N.PRODUCTS.map(p => productTile(p)).join('')}</div></div>
    <div class="card"><h3>${I.spark} Saathi AI suggests</h3><div class="grid" style="gap:10px">
      <div class="box brand">${due[0] ? `Call <b>${esc(due[0].customer)}</b> today: ${esc(prodOf(due[0].prod).name)} renews in ${daysTo(due[0].end)} days${due[0].ncb ? ` and ${due[0].ncb}% NCB is at stake` : ''}.` : 'No urgent renewals.'}</div>
      <div class="box info">${openQ.length} quotes are still open. ${openQ.filter(q => daysTo(q.validTill) <= 3).length} expire within 3 days; share or refresh them.</div>
      <div class="box warn">${pend.length} customers have not paid. Resend the payment link from Payments.</div>
      <button class="btn ghost" data-act="ai">Ask Saathi AI</button></div></div>
  </div>`;
};
function productTile(p) { return `<button class="ptile" data-act="go" data-to="q-${p.id}"><span class="ic" style="color:${p.color}">${PIC[p.icon]}</span><b>${esc(p.name)}</b><span>${esc(p.blurb)}</span></button>`; }
function commissionOf(p) { const r = { MOT: 0.09, FLT: 0.06, HLT: 0.15, GMS: 0.075, TRV: 0.15 }[p.prod]; return p.premium / 1.18 * r; }

/* ---------------- quote hub ---------------- */
APP.screens.quote = () => `<div class="phead"><div><span class="crumb">New quote</span><h1>Choose a product</h1><p>Every product prices live as you type. Save as many versions as the customer needs; any version can become a proposal.</p></div></div>
  <div class="ptiles">${N.PRODUCTS.map(p => productTile(p)).join('')}</div>
  <div class="card"><h3>${I.info} Rules that apply to every quote</h3><div class="grid g3 small">
    <div><b>Licence check</b><br><span class="muted">A lapsed licence or a product outside the agent’s authorisation (POSP: simple products only) blocks quoting.</span></div>
    <div><b>Quote validity</b><br><span class="muted">15 days. Each saved change becomes a new version; the proposal records the version used.</span></div>
    <div><b>Premium before cover</b><br><span class="muted">Cover starts only after payment is received (Section 64VB, Insurance Act 1938).</span></div></div></div>`;

/* ---------------- quote builder ---------------- */
const DEF = {
  MOT: () => ({ cust: { name: 'Rohit Sharma', mobile: '98765 43210', email: 'rohit.sharma@example.com', pin: '411045' }, reg: 'MH12RK4521', make: 'Hyundai', model: 'Creta', variant: '1.5 SX Petrol', regYear: 2023, city: 'Pune', cover: 'COMP', prevNcb: 35, claimLastYear: false, idvAdj: 0, volDed: 0, addons: { zd: true, rsa: true }, cpa: true, paPass: false, seats: 5 }),
  FLT: () => ({ cust: { name: 'Acme Logistics Pvt Ltd', mobile: '98220 44110', email: 'fleet@acmelogistics.example', pin: '411019' }, gstin: '27AAACA1234F1Z5', vehicles: N.FLEET_SAMPLE.map(v => v.slice()), lossRatio: 55, zd: false }),
  HLT: () => ({ cust: { name: 'Aditi Kulkarni', mobile: '99234 11807', email: 'aditi.k@example.com', pin: '411038' }, members: [{ rel: 'Self', age: 34 }, { rel: 'Spouse', age: 36 }, { rel: 'Son', age: 6 }], si: 500000, zone: 'Zone 1 (metro)', plan: 'Core', floater: true, tenure: 1, copayWaiver: false, addons: { restore: true } }),
  GMS: () => ({ cust: { name: 'Nimbus Softech Pvt Ltd', mobile: '98810 66220', email: 'hr@nimbussoftech.example', pin: '411057' }, industry: 'IT', grades: [{ grade: 'A', si: 500000, count: 40 }, { grade: 'B', si: 300000, count: 120 }, { grade: 'C', si: 200000, count: 88 }], family: 'E+S+2C', avgAge: 33, maternity: true, ped: true, waiting: false, roomCap: '1%/2% of SI', parentsCopay: true, claimsRatio: 72, buffer: 1000000, instal: 'Quarterly', census: '' }),
  TRV: () => ({ cust: { name: 'Meera Iyer', mobile: '99870 12345', email: 'meera.iyer@example.com', pin: '400053' }, multi: false, start: N.iso(N.addDays(N.TODAY, 18)), end: N.iso(N.addDays(N.TODAY, 32)), region: 'Schengen', si: 50000, plan: 'Gold', travellers: [{ age: 38 }, { age: 35 }], purpose: 'Leisure' })
};
const ENGINE = { MOT: N.rateMotor, FLT: N.rateFleet, HLT: N.rateHealth, GMS: N.rateGms, TRV: N.rateTravel };
function draft(prod) { if (!S.draft[prod]) S.draft[prod] = { inp: DEF[prod](), qid: null }; return S.draft[prod]; }
function calc(prod) { const d = draft(prod); const inp = d.inp; if (prod === 'MOT') { const m = ((N.CAR_MASTER[inp.make] || {})[inp.model] || []).find(x => x[0] === inp.variant) || []; inp.cc = m[1] ?? inp.cc; inp.fuel = m[2] ?? inp.fuel; inp.exShowroom = m[3] ?? inp.exShowroom; }
  const res = ENGINE[prod](inp); APP.lastCalc = { prod, res }; return res; }
const fld = (prod, path, label, o = {}) => {
  const d = draft(prod).inp; const v = path.split('.').reduce((a, k) => a == null ? a : a[k], d); const id = 'f-' + prod + '-' + path.replace(/\./g, '-');
  let ctl;
  if (o.opts) ctl = `<select class="inp" id="${id}" data-chg="qset" data-p="${prod}" data-k="${path}" ${o.num ? 'data-num="1"' : ''}>${o.opts.map(x => { const [val, lab] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`; }).join('')}</select>`;
  else if (o.check) return `<label class="check f" style="flex-direction:row;align-items:center"><input type="checkbox" id="${id}" data-chg="qset" data-p="${prod}" data-k="${path}" ${v ? 'checked' : ''}> ${esc(label)}</label>`;
  else ctl = `<input class="inp tab" id="${id}" type="${o.type || 'text'}" value="${esc(v)}" data-inp="qset" data-p="${prod}" data-k="${path}" ${o.num ? 'data-num="1"' : ''} ${o.min != null ? `min="${o.min}"` : ''} ${o.max != null ? `max="${o.max}"` : ''}>`;
  return `<div class="f ${o.wide ? 'wide' : ''}"><label for="${id}">${esc(label)}</label>${ctl}${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</div>`;
};
function setPath(obj, path, val) { const ks = path.split('.'); let o = obj; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = val; }
ACT.qset = t => {
  const prod = t.dataset.p; const d = draft(prod).inp; let v = t.type === 'checkbox' ? t.checked : t.value; if (t.dataset.num && v !== '') v = Number(v);
  setPath(d, t.dataset.k, v);
  if (prod === 'MOT' && t.dataset.k === 'make') { d.model = Object.keys(N.CAR_MASTER[v])[0]; d.variant = N.CAR_MASTER[v][d.model][0][0]; }
  if (prod === 'MOT' && t.dataset.k === 'model') d.variant = N.CAR_MASTER[d.make][v][0][0];
  if (t.tagName === 'INPUT' && t.type !== 'checkbox' && t.type !== 'date') { const el = document.getElementById('prem'); if (el) el.innerHTML = premCard(prod); save(); return; }
  render();
};
function premCard(prod) {
  const r = calc(prod); const d = draft(prod); const q = d.qid && S.quotes.find(x => x.id === d.qid);
  return `<div class="card"><span class="muted small">${esc(prodOf(prod).name)} · indicative premium</span><div class="bigamt">${inr(r.total)}</div><span class="muted small">${prod === 'HLT' && +d.inp.tenure > 1 ? d.inp.tenure + '-year term · ' + inr(r.perYear) + ' a year · ' : ''}${esc(r.gstLabel)}</span>
    <div class="lines" style="margin-top:12px">${r.lines.map(l => `<div><span>${esc(l[0])}</span><b>${inr(l[1])}</b></div>`).join('')}<div><span>Net premium</span><b>${inr(r.net)}</b></div><div><span>${esc(r.gstLabel)}</span><b>${inr(r.gst)}</b></div><div class="tot"><span>Total</span><b>${inr(r.total)}</b></div></div>
    ${r.notes && r.notes.length ? `<div class="box warn small" style="margin-top:10px">${r.notes.map(esc).join('<br>')}</div>` : ''}
    <div class="lines small" style="margin-top:10px"><div><span class="muted">Your commission (est.)</span><b>${inr(r.commission)}</b></div>${prod === 'GMS' ? `<div><span class="muted">Lives · per life</span><b>${r.lives} · ${inr(r.perLife)}</b></div><div><span class="muted">Suggested CD deposit</span><b>${inr(r.cd)}</b></div>` : ''}${prod === 'MOT' ? `<div><span class="muted">IDV · depreciation · NCB</span><b>${inr(r.idv)} · ${r.dep}% · ${r.ncb}%</b></div>` : ''}${prod === 'TRV' ? `<div><span class="muted">Trip length</span><b>${r.days} days</b></div>` : ''}</div></div>
  <div class="card"><h3>Quote versions <span class="sub">${q ? esc(q.id) : 'not saved yet'}</span></h3>
    ${q ? `<div class="versions">${q.versions.map(v => `<span class="chip ${v.v === q.versions.length ? 'brand' : ''}" title="${esc(v.note)}">v${v.v} · ${inr(v.premium)}</span>`).join('')}</div>` : '<p class="muted small" style="margin:0">Save to create version 1. Every later save adds a version you can compare.</p>'}
    <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="saveq" data-p="${prod}">Save as ${q ? 'v' + (q.versions.length + 1) : 'v1'}</button><button class="btn primary" data-act="proposal" data-p="${prod}" ${q ? '' : 'disabled title="Save a version first"'}>Proposal & pay</button></div>
    ${q ? `<a class="link small" href="#qv-${esc(q.id)}" style="margin-top:8px;display:inline-block">Compare versions</a>` : ''}</div>`;
}
function custBlock(prod) { return `<div class="card"><h3>1 · Customer</h3><div class="form">${fld(prod, 'cust.name', prod === 'FLT' || prod === 'GMS' ? 'Company name' : 'Customer name')}${fld(prod, 'cust.mobile', 'Mobile')}${fld(prod, 'cust.email', 'Email')}${fld(prod, 'cust.pin', 'Pincode')}</div></div>`; }
APP.screens.q = prod => {
  if (!prodOf(prod)) return APP.screens.quote();
  if (S.role !== 'agent') return `<div class="box info">Quotes are created by agents. Switch “View as” to Agent to try the quote builder.</div>`;
  const p = prodOf(prod); const d = draft(prod).inp; calc(prod);
  const steps = ['Customer', 'Risk details', 'Cover', 'Premium & version', 'Proposal & KYC', 'Payment', 'Policy issued'];
  return `<div class="phead"><div><span class="crumb"><a class="link" href="#quote">New quote</a> / ${esc(p.line)}</span><h1>${esc(p.name)}</h1><p>${esc(p.blurb)}.</p></div><div class="acts"><button class="btn quiet sm" data-act="qreset" data-p="${prod}">Start over</button></div></div>
  <div class="steps">${steps.map((s, i) => `<span class="${i < 3 ? 'done' : i === 3 ? 'cur' : ''}">${i + 1} ${s}</span>`).join('')}</div>
  <div class="qgrid"><div class="grid" style="gap:16px">${custBlock(prod)}${({ MOT: motorForm, FLT: fleetForm, HLT: healthForm, GMS: gmsForm, TRV: travelForm })[prod](d)}</div><aside class="premcard" id="prem">${premCard(prod)}</aside></div>`;
};
ACT.qreset = t => { delete S.draft[t.dataset.p]; render(); };

function motorForm(d) {
  const makes = Object.keys(N.CAR_MASTER), models = Object.keys(N.CAR_MASTER[d.make] || {}), vars = ((N.CAR_MASTER[d.make] || {})[d.model] || []).map(v => v[0]);
  const yrs = []; for (let y = N.TODAY.getFullYear(); y >= N.TODAY.getFullYear() - 12; y--) yrs.push(y);
  return `<div class="card"><h3>2 · Vehicle <span class="sub"><button class="btn sm ghost" data-act="vahan">Fetch from VAHAN</button></span></h3><div class="form">
    ${fld('MOT', 'reg', 'Registration number')}${fld('MOT', 'make', 'Make', { opts: makes })}${fld('MOT', 'model', 'Model', { opts: models })}${fld('MOT', 'variant', 'Variant', { opts: vars, hint: `${d.cc || ''} cc · ${d.fuel || ''} · ex-showroom ${inr(d.exShowroom)}` })}
    ${fld('MOT', 'regYear', 'Year of registration', { opts: yrs, num: 1 })}${fld('MOT', 'city', 'RTO city', { opts: ['Pune', 'Mumbai', 'Delhi', 'Bengaluru', 'Nashik', 'Nagpur', 'Indore', 'Lucknow'], hint: N.ZONE_A.includes(d.city) ? 'Zone A' : 'Zone B' })}
    ${fld('MOT', 'prevNcb', 'NCB on previous policy', { opts: [[0, '0%'], [20, '20%'], [25, '25%'], [35, '35%'], [45, '45%'], [50, '50%']], num: 1 })}${fld('MOT', 'claimLastYear', 'Claim in the previous policy year', { check: 1 })}</div></div>
  <div class="card"><h3>3 · Cover</h3><div class="form">
    ${fld('MOT', 'cover', 'Cover type', { opts: [['COMP', 'Comprehensive (OD + TP)'], ['TP', 'Liability only (TP)'], ['SAOD', 'Stand-alone OD']] })}${d.cover !== 'TP' ? fld('MOT', 'idvAdj', 'IDV adjustment %', { type: 'number', num: 1, min: -10, max: 10, hint: 'Allowed −10% to +10%; outside needs underwriter approval' }) + fld('MOT', 'volDed', 'Voluntary deductible', { opts: [[0, 'None'], [2500, '₹2,500'], [5000, '₹5,000']], num: 1 }) : ''}
    ${d.cover !== 'SAOD' ? fld('MOT', 'cpa', 'Compulsory PA owner-driver ₹15 lakh', { check: 1 }) + fld('MOT', 'paPass', 'PA for unnamed passengers ₹1 lakh', { check: 1 }) : ''}</div>
    ${d.cover !== 'TP' ? `<h3 style="margin-top:14px">Add-ons</h3><div class="form">${[['zd', 'Zero depreciation'], ['ep', 'Engine protect'], ['rti', 'Return to invoice'], ['cons', 'Consumables'], ['rsa', 'Roadside assistance'], ['key', 'Key replacement']].map(a => fld('MOT', 'addons.' + a[0], a[1], { check: 1 })).join('')}</div>` : ''}</div>`;
}
ACT.vahan = () => { const d = draft('MOT').inp; Object.assign(d, { reg: 'MH12RK4521', make: 'Hyundai', model: 'Creta', variant: '1.5 SX Petrol', regYear: 2023, city: 'Pune' }); log('Quote', 'VAHAN lookup for MH12RK4521 (mock): Hyundai Creta 1.5 SX Petrol, 2023'); render(); toast('VAHAN record loaded: Hyundai Creta 1.5 SX Petrol, 2023.'); };

function fleetForm(d) {
  const r = calc('FLT');
  return `<div class="card"><h3>2 · Fleet schedule <span class="sub">${d.vehicles.length} vehicles</span></h3>
    <div class="row" style="margin-bottom:10px"><button class="btn sm ghost" data-act="fleetload">Load sample fleet file (12 vehicles)</button><span class="muted small">Production: upload the fleet Excel; each row is validated against VAHAN.</span></div>
    <div class="scroll"><table class="t"><thead><tr><th>Registration</th><th>Class</th><th>Model</th><th>Year</th><th class="r">IDV</th><th class="r">OD</th><th class="r">TP</th><th></th></tr></thead><tbody>
    ${r.rows.map((v, i) => `<tr><td><b>${esc(v.reg)}</b></td><td><span class="chip">${{ PC: 'Private car', GCV: 'Goods carrier', TW: 'Two-wheeler' }[v.cls]}</span></td><td>${esc(v.model)}</td><td>${v.yr}</td><td class="r">${inr(v.idv)}</td><td class="r">${inr(v.od)}</td><td class="r">${inr(v.tp)}</td><td><button class="btn sm quiet" data-act="fleetdel" data-i="${i}" aria-label="Remove ${esc(v.reg)}">Remove</button></td></tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>3 · Fleet terms</h3><div class="form">${fld('FLT', 'gstin', 'Company GSTIN')}${fld('FLT', 'lossRatio', 'Claims ratio, last 3 years %', { type: 'number', num: 1, min: 0, max: 300, hint: 'Below 40%: −10% · above 70%: +15%' })}${fld('FLT', 'zd', 'Zero depreciation for cars and goods carriers', { check: 1 })}</div></div>`;
}
ACT.fleetload = () => { draft('FLT').inp.vehicles = N.FLEET_SAMPLE.map(v => v.slice()); render(); toast('12 vehicles loaded and validated.'); };
ACT.fleetdel = t => { draft('FLT').inp.vehicles.splice(+t.dataset.i, 1); render(); };

function healthForm(d) {
  const plans = ['Core', 'Plus', 'Senior Care'].map(pl => { const x = JSON.parse(JSON.stringify(d)); x.plan = pl; return { pl, p: N.rateHealth(x).total }; });
  const maxAge = Math.max(...d.members.map(m => +m.age || 0)); const rec = maxAge >= 56 ? 'Senior Care' : d.members.length >= 3 ? 'Plus' : 'Core';
  const desc = { Core: 'Hospitalisation, day care, AYUSH; 20% co-pay for 61+', Plus: 'Core + no room-rent limit, OPD consults, wellness rewards', 'Senior Care': 'For 56+: shorter waiting for chronic conditions, home care' };
  calc('HLT');
  return `<div class="card"><h3>2 · Members <span class="sub">${d.members.length} insured</span></h3>
    <div class="grid" style="gap:8px">${d.members.map((m, i) => `<div class="row"><select class="inp" style="max-width:170px" data-chg="qset" data-p="HLT" data-k="members.${i}.rel" aria-label="Relationship">${['Self', 'Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Father-in-law', 'Mother-in-law'].map(r => `<option ${r === m.rel ? 'selected' : ''}>${r}</option>`).join('')}</select><input class="inp tab" style="max-width:110px" type="number" min="0" max="99" value="${esc(m.age)}" data-chg="qset" data-p="HLT" data-k="members.${i}.age" data-num="1" aria-label="Age"><span class="muted small">years</span>${i ? `<button class="btn sm quiet" data-act="hdel" data-i="${i}">Remove</button>` : ''}</div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="hadd" data-rel="Mother" data-age="62">Add mother (62)</button><button class="btn sm ghost" data-act="hadd" data-rel="Daughter" data-age="3">Add daughter (3)</button><button class="btn sm quiet" data-act="hadd" data-rel="Father" data-age="66">Add father (66)</button></div></div>
  <div class="card"><h3>3 · Cover and package</h3><div class="form">${fld('HLT', 'si', 'Sum insured', { opts: Object.keys(N.SI_F).map(k => [k, '₹' + (k >= 1e7 ? '1 crore' : (k / 1e5) + ' lakh')]), num: 1 })}${fld('HLT', 'zone', 'City zone', { opts: Object.keys(N.ZONE_F) })}${fld('HLT', 'tenure', 'Policy term', { opts: [[1, '1 year'], [2, '2 years (5% off)'], [3, '3 years (10% off)']], num: 1 })}${fld('HLT', 'floater', 'Family floater', { check: 1 })}${fld('HLT', 'copayWaiver', 'Co-pay waiver for 61+', { check: 1 })}</div>
    <h3 style="margin-top:14px">Packages for this family <span class="sub">prices update as members change</span></h3>
    <div class="grid g3">${plans.map(x => `<button class="ptile" data-act="hplan" data-pl="${x.pl}" style="${d.plan === x.pl ? 'border-color:var(--brand);box-shadow:0 0 0 3px var(--brand-soft)' : ''}"><b>${x.pl} ${x.pl === rec ? '<span class="chip ok">Recommended</span>' : ''}</b><span>${desc[x.pl]}</span><b class="num">${inr(x.p)}</b></button>`).join('')}</div>
    <p class="hint">Recommended by rule: ${maxAge >= 56 ? 'a member is 56 or older' : d.members.length >= 3 ? 'family of three or more' : 'single or couple'}.</p>
    <h3 style="margin-top:8px">Add-ons</h3><div class="form">${[['room', 'Room rent waiver'], ['restore', '100% restoration'], ['maternity', 'Maternity ₹50,000'], ['opd', 'OPD ₹10,000'], ['ci', 'Critical illness ₹10 lakh']].map(a => fld('HLT', 'addons.' + a[0], a[1], { check: 1 })).join('')}</div></div>`;
}
ACT.hadd = t => { const d = draft('HLT').inp; if (d.members.length >= 8) return toast('A floater covers up to 8 members.'); d.members.push({ rel: t.dataset.rel, age: +t.dataset.age }); render(); };
ACT.hdel = t => { draft('HLT').inp.members.splice(+t.dataset.i, 1); render(); };
ACT.hplan = t => { draft('HLT').inp.plan = t.dataset.pl; render(); };

function gmsForm(d) {
  return `<div class="card"><h3>2 · Employer and census</h3><div class="form">${fld('GMS', 'industry', 'Industry', { opts: ['IT', 'BFSI', 'Manufacturing', 'Pharma', 'Retail'] })}${fld('GMS', 'avgAge', 'Average employee age', { type: 'number', num: 1, min: 18, max: 60 })}${fld('GMS', 'claimsRatio', 'Claims ratio last year %', { type: 'number', num: 1, min: 0, max: 300, hint: 'Above 90% goes to the group underwriter' })}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="census">Upload census (sample: 248 employees)</button>${d.census ? `<span class="chip ok">${esc(d.census)}</span>` : '<span class="muted small">Columns: employee ID, grade, DOB, gender, dependants.</span>'}</div>
    <div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>Grade</th><th>Sum insured</th><th class="r">Employees</th></tr></thead><tbody>${d.grades.map((g, i) => `<tr><td><b>${g.grade}</b></td><td><select class="inp" data-chg="qset" data-p="GMS" data-k="grades.${i}.si" data-num="1" aria-label="Sum insured grade ${g.grade}">${[200000, 300000, 500000, 1000000].map(s => `<option value="${s}" ${+g.si === s ? 'selected' : ''}>₹${s / 1e5} lakh</option>`).join('')}</select></td><td class="r"><input class="inp tab" style="max-width:110px;text-align:right" type="number" min="0" value="${g.count}" data-chg="qset" data-p="GMS" data-k="grades.${i}.count" data-num="1" aria-label="Employees grade ${g.grade}"></td></tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>3 · Benefits</h3><div class="form">${fld('GMS', 'family', 'Family definition', { opts: [['E', 'Employee only'], ['E+S+2C', 'Employee, spouse, 2 children'], ['E+S+2C+P', 'Plus parents']] })}${fld('GMS', 'roomCap', 'Room rent', { opts: ['1%/2% of SI', 'Single private room', 'No cap'] })}${fld('GMS', 'buffer', 'Corporate buffer', { opts: [[0, 'None'], [500000, '₹5 lakh'], [1000000, '₹10 lakh'], [2500000, '₹25 lakh']], num: 1 })}${fld('GMS', 'instal', 'Premium instalments', { opts: ['Annual', 'Half-yearly', 'Quarterly'] })}
    ${fld('GMS', 'maternity', 'Maternity ₹50,000, 9-month wait waived', { check: 1 })}${fld('GMS', 'ped', 'Pre-existing diseases from day 1', { check: 1 })}${fld('GMS', 'waiting', 'Waive 30-day and specific waiting', { check: 1 })}${d.family === 'E+S+2C+P' ? fld('GMS', 'parentsCopay', '20% co-pay on parents', { check: 1 }) : ''}</div>
    <p class="hint">Mid-term additions and deletions are charged or refunded pro rata from the CD (cash deposit) account.</p></div>`;
}
ACT.census = () => { const d = draft('GMS').inp; d.grades = [{ grade: 'A', si: 500000, count: 38 }, { grade: 'B', si: 300000, count: 124 }, { grade: 'C', si: 200000, count: 86 }]; d.avgAge = 33; d.census = 'census_nimbus.xlsx · 248 employees · 0 errors'; log('Quote', 'GMS census uploaded for Nimbus Softech: 248 employees validated'); render(); toast('Census validated: 248 employees, 0 errors.'); };

function travelForm(d) {
  return `<div class="card"><h3>2 · Trip</h3><div class="form">${fld('TRV', 'multi', 'Annual multi-trip (trips up to 45 days)', { check: 1 })}${d.multi ? '' : fld('TRV', 'start', 'Departure', { type: 'date' }) + fld('TRV', 'end', 'Return', { type: 'date' })}${fld('TRV', 'region', 'Destination region', { opts: Object.keys(N.TRV_REG) })}${fld('TRV', 'purpose', 'Purpose', { opts: ['Leisure', 'Business', 'Student'] })}</div></div>
  <div class="card"><h3>3 · Travellers and plan</h3><div class="grid" style="gap:8px">${d.travellers.map((t, i) => `<div class="row"><span class="muted small" style="min-width:80px">Traveller ${i + 1}</span><input class="inp tab" style="max-width:110px" type="number" min="0" max="99" value="${esc(t.age)}" data-chg="qset" data-p="TRV" data-k="travellers.${i}.age" data-num="1" aria-label="Age of traveller ${i + 1}"><span class="muted small">years</span>${i ? `<button class="btn sm quiet" data-act="tdel" data-i="${i}">Remove</button>` : ''}</div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="tadd">Add traveller</button></div>
    <div class="form" style="margin-top:12px">${fld('TRV', 'si', 'Medical sum insured', { opts: Object.keys(N.TRV_SI).map(k => [k, 'USD ' + (+k).toLocaleString('en-IN')]), num: 1 })}${fld('TRV', 'plan', 'Plan', { opts: [['Silver', 'Silver: medical, evacuation'], ['Gold', 'Gold: + baggage, trip delay'], ['Platinum', 'Platinum: + trip cancellation, home burglary']] })}</div></div>`;
}
ACT.tadd = () => { draft('TRV').inp.travellers.push({ age: 30 }); render(); };
ACT.tdel = t => { draft('TRV').inp.travellers.splice(+t.dataset.i, 1); render(); };

/* save version */
ACT.saveq = t => {
  const prod = t.dataset.p; const d = draft(prod); const r = calc(prod);
  if (r.notes && r.notes.some(n => /cannot|needs at least 7|Single trips are covered/.test(n))) { /* allowed; warnings shown */ }
  let q = d.qid && S.quotes.find(x => x.id === d.qid);
  if (!q) { q = { id: 'QT-26-' + String(++S.seq).padStart(6, '0'), prod, customer: d.inp.cust.name, status: 'Draft', created: N.iso(N.TODAY), validTill: N.iso(N.addDays(N.TODAY, 15)), versions: [], agent: N.PEOPLE.agent.id }; S.quotes.unshift(q); d.qid = q.id; }
  const prev = q.versions[q.versions.length - 1];
  q.versions.push({ v: q.versions.length + 1, premium: r.total, at: Date.now(), note: prev ? (r.total > prev.premium ? 'Premium up ' + inr(r.total - prev.premium) : r.total < prev.premium ? 'Premium down ' + inr(prev.premium - r.total) : 'Terms changed, same premium') : 'First quote', inputs: JSON.parse(JSON.stringify(d.inp)), lines: r.lines });
  q.customer = d.inp.cust.name; log('Quote', `Saved ${q.id} version ${q.versions.length} (${prodOf(prod).name}) at ${inr(r.total)}`);
  render(); toast(`${q.id} saved as version ${q.versions.length}.`);
};

/* proposal → payment → issue */
ACT.proposal = t => {
  const prod = t.dataset.p; const d = draft(prod); const q = S.quotes.find(x => x.id === d.qid); const v = q.versions[q.versions.length - 1];
  const needsNominee = prod === 'MOT' ? d.inp.cpa : prod === 'HLT';
  openModal(`<h3>Proposal for ${esc(q.id)} v${v.v} · ${inr(v.premium)}</h3>
    <div class="steps"><span class="done">Premium & version</span><span class="cur">Proposal & KYC</span><span>Payment</span><span>Policy issued</span></div>
    <div class="form"><div class="f"><label for="kyc">KYC method</label><select class="inp" id="kyc"><option>CKYC number</option><option>PAN + Aadhaar OTP</option><option>DigiLocker</option><option>Video KYC</option></select></div><div class="f"><label for="kycno">CKYC / PAN</label><input class="inp" id="kycno" value="${prod === 'FLT' || prod === 'GMS' ? 'AAACA1234F' : 'ABCPS1234K'}"></div>
    ${needsNominee ? '<div class="f"><label for="nom">Nominee</label><input class="inp" id="nom" value="Sunita Sharma"></div><div class="f"><label for="nomrel">Relationship</label><select class="inp" id="nomrel"><option>Spouse</option><option>Father</option><option>Mother</option><option>Son</option><option>Daughter</option></select></div>' : ''}</div>
    <label class="check"><input type="checkbox" id="decl" checked> Customer confirms the proposal details and ${prod === 'HLT' ? 'health declarations' : prod === 'MOT' ? 'vehicle details' : 'information'} are true (consent by OTP).</label>
    <div class="box info small">CKYC is mandatory for all general insurance policies. ${prod === 'HLT' ? 'Members above 45 with ₹10 lakh or more may need medical tests (illustrative).' : ''}</div>
    <div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn primary" data-act="paystep" data-p="${prod}">Verify KYC and continue</button></div>`);
};
ACT.paystep = t => {
  const prod = t.dataset.p; const q = S.quotes.find(x => x.id === draft(prod).qid); const v = q.versions[q.versions.length - 1];
  openModal(`<h3>Payment · ${inr(v.premium)}</h3><div class="steps"><span class="done">Premium & version</span><span class="done">Proposal & KYC</span><span class="cur">Payment</span><span>Policy issued</span></div>
    <div class="box ok small">KYC verified (CKYC record found). Proposal ${esc(q.id.replace('QT', 'PQ'))} created in Easy PA.</div>
    <div class="grid g3">${[['UPI link', 'Customer pays by UPI on the link sent by SMS and WhatsApp'], ['Card / net banking link', 'Secure gateway; card numbers never enter the portal'], ['Agent float', 'Debit your float account FL-AG-0412 (balance ₹62,000)'], ['Cheque', 'Policy issued subject to realisation'], ['NEFT (corporate)', prod === 'GMS' || prod === 'FLT' ? 'Virtual account for the company' : 'For corporate customers'], ['EMI on card', 'For premiums above ₹10,000']].map((m, i) => `<label class="ptile" style="cursor:pointer"><span class="row"><input type="radio" name="pm" value="${esc(m[0])}" ${i === 0 ? 'checked' : ''}> <b>${esc(m[0])}</b></span><span>${esc(m[1])}</span></label>`).join('')}</div>
    <div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn primary" data-act="issue" data-p="${prod}">Simulate payment received and issue</button></div>`);
};
ACT.issue = t => {
  const prod = t.dataset.p; const d = draft(prod); const q = S.quotes.find(x => x.id === d.qid); const v = q.versions[q.versions.length - 1];
  const mode = (document.querySelector('input[name="pm"]:checked') || {}).value || 'UPI link';
  const code = { MOT: '1001', FLT: '1101', HLT: '2001', GMS: '2101', TRV: '3001' }[prod];
  const no = `PP-${code}-26-${String(++S.polSeq).padStart(8, '0')}-00`; const start = prod === 'TRV' ? d.inp.start : N.iso(N.addDays(N.TODAY, 1));
  const pol = { no, prod, customer: q.customer, premium: v.premium, start, end: prod === 'TRV' ? (d.inp.multi ? N.iso(N.addDays(new Date(start), 364)) : d.inp.end) : N.iso(N.addDays(N.addDays(N.TODAY, 1), 364 * (prod === 'HLT' ? +d.inp.tenure : 1))), payStatus: mode === 'Cheque' ? 'Cheque in clearing' : 'Received', mode, ncb: prod === 'MOT' ? N.rateMotor(d.inp).ncb : null, instalments: prod === 'GMS' ? d.inp.instal : 'Single', agent: N.PEOPLE.agent.id, quote: q.id + ' v' + v.v };
  S.policies.unshift(pol); q.status = 'Converted'; const a = S.agents.find(x => x.id === N.PEOPLE.agent.id); a.mtd += Math.round(v.premium / 1.18); a.policies += 1;
  log('Payment', `${mode}: ${inr(v.premium)} received for ${q.id} v${v.v}`); log('Policy', `Issued ${no} from ${q.id} v${v.v}`); notify(`Policy ${no} issued for ${q.customer}`);
  delete S.draft[prod];
  openModal(`<h3>${I.check} Policy issued</h3><div class="steps"><span class="done">Premium & version</span><span class="done">Proposal & KYC</span><span class="done">Payment</span><span class="done">Policy issued</span></div>
    <div class="grid g2"><div><span class="muted small">Policy number</span><div style="font-size:18px;font-weight:700">${esc(no)}</div></div><div><span class="muted small">Premium paid</span><div style="font-size:18px;font-weight:700">${inr(v.premium)} · ${esc(mode)}</div></div><div><span class="muted small">Customer</span><div><b>${esc(q.customer)}</b></div></div><div><span class="muted small">Period</span><div>${fmtD(pol.start)} to ${fmtD(pol.end)}</div></div></div>
    <div class="box ok small">Policy schedule${prod === 'MOT' || prod === 'FLT' ? ', certificate of insurance' : ''} and receipt sent by email and WhatsApp. Commission ${inr(commissionOf(pol))} added to this month’s statement.</div>
    <div class="row"><a class="btn quiet" href="#policies" data-act="close">View policies</a><span class="spacer"></span><a class="btn primary" href="#quote" data-act="close">New quote</a></div>`);
  setTimeout(() => toast(`Policy ${no} issued.`), 50);
};

/* ---------------- quotes list & versions ---------------- */
APP.screens.quotes = () => {
  const list = S.role === 'agent' ? S.quotes : S.quotes; const st = S.ui.qst || 'All';
  const shown = list.filter(q => st === 'All' || q.status === st);
  return `<div class="phead"><div><span class="crumb">${S.role === 'agent' ? 'My work' : 'Team'}</span><h1>Quotes & versions</h1><p>Every save is a version. Compare versions with the customer, then convert the one they accept.</p></div>${S.role === 'agent' ? '<div class="acts"><a class="btn primary" href="#quote">New quote</a></div>' : ''}</div>
  <div class="seg" role="group">${['All', 'Draft', 'Shared', 'Accepted', 'Converted', 'Expired'].map(s => `<button data-act="qfilter" data-s="${s}" aria-pressed="${st === s}">${s} (${s === 'All' ? list.length : list.filter(q => q.status === s).length})</button>`).join('')}</div>
  <div class="card"><div class="scroll"><table class="t"><thead><tr><th>Quote</th><th>Customer</th><th>Product</th><th>Versions</th><th class="r">Latest premium</th><th>Valid till</th><th>Status</th></tr></thead><tbody>
    ${shown.map(q => { const v = q.versions[q.versions.length - 1]; return `<tr class="click" data-act="go" data-to="qv-${esc(q.id)}"><td><b>${esc(q.id)}</b><br><span class="muted small">${fmtD(q.created)}</span></td><td>${esc(q.customer)}</td><td>${esc(prodOf(q.prod).name)}</td><td>${q.versions.map(x => `<span class="chip">v${x.v}</span>`).join(' ')}</td><td class="r">${inr(v.premium)}</td><td>${daysTo(q.validTill) < 0 ? '<span class="chip bad">expired</span>' : fmtD(q.validTill)}</td><td><span class="chip ${{ Draft: '', Shared: 'info', Accepted: 'ok', Converted: 'brand', Expired: 'bad' }[q.status]}">${q.status}</span></td></tr>`; }).join('')}</tbody></table></div></div>`;
};
ACT.qfilter = t => { S.ui.qst = t.dataset.s; render(); };
APP.screens.qv = id => {
  const q = S.quotes.find(x => x.id === id); if (!q) return '<div class="box bad">Quote not found.</div>';
  const vs = q.versions; const last = vs[vs.length - 1];
  return `<div class="phead"><div><span class="crumb"><a class="link" href="#quotes">Quotes</a> / ${esc(q.id)}</span><h1>${esc(q.customer)} · ${esc(prodOf(q.prod).name)}</h1><p>Created ${fmtD(q.created)} · valid till ${fmtD(q.validTill)} · status <b>${q.status}</b></p></div>
    ${S.role === 'agent' ? `<div class="acts"><button class="btn ghost" data-act="share" data-id="${esc(q.id)}">Share with customer</button>${last.inputs ? `<button class="btn primary" data-act="reopen" data-id="${esc(q.id)}">Open latest version</button>` : ''}</div>` : ''}</div>
  <div class="card"><h3>Version history <span class="sub">${vs.length} versions</span></h3>${CH.bars(vs.map(v => ({ l: 'v' + v.v, v: v.premium, c: v.v === vs.length ? 'var(--c1)' : 'var(--c6)' })), { h: 180, fmt: n => lakh(n), label: 'Premium by version' })}
    <div class="scroll"><table class="t"><thead><tr><th>Version</th><th>Saved</th><th>What changed</th><th class="r">Premium</th><th class="r">Change</th></tr></thead><tbody>${vs.map((v, i) => `<tr><td><b>v${v.v}</b>${i === vs.length - 1 ? ' <span class="chip brand">latest</span>' : ''}</td><td>${fmtT(v.at)}</td><td>${esc(v.note)}</td><td class="r">${inr(v.premium)}</td><td class="r">${i ? (v.premium - vs[i - 1].premium >= 0 ? '+' : '') + inr(v.premium - vs[i - 1].premium) : '—'}</td></tr>`).join('')}</tbody></table></div></div>
  ${last.lines ? `<div class="card"><h3>Latest premium breakup</h3><div class="lines">${last.lines.map(l => `<div><span>${esc(l[0])}</span><b>${inr(l[1])}</b></div>`).join('')}</div></div>` : ''}`;
};
ACT.share = t => { const q = S.quotes.find(x => x.id === t.dataset.id); q.status = q.status === 'Draft' ? 'Shared' : q.status; log('Quote', `Shared ${q.id} v${q.versions.length} with ${q.customer} by WhatsApp and email`); openModal(`<h3>Shared with ${esc(q.customer)}</h3><div class="box brand">“Namaste! Your NxSure ${esc(prodOf(q.prod).name)} quote ${esc(q.id)} is ${inr(q.versions[q.versions.length - 1].premium)}. View and pay securely: nxsure.example/q/${esc(q.id.slice(-6))} (valid 15 days).”</div><p class="muted small">Sent only to customers who opted in to WhatsApp. The link shows the quote PDF and a pay button.</p><div class="row"><span class="spacer"></span><button class="btn primary" data-act="close">Done</button></div>`); };
ACT.reopen = t => { const q = S.quotes.find(x => x.id === t.dataset.id); const v = q.versions[q.versions.length - 1]; S.draft[q.prod] = { inp: JSON.parse(JSON.stringify(v.inputs)), qid: q.id }; go('q-' + q.prod); };
ACT.renew = t => { const p = S.policies.find(x => x.no === t.dataset.no); const d = draft(p.prod); d.inp.cust.name = p.customer; d.qid = null; if (p.prod === 'MOT' && p.ncb != null) d.inp.prevNcb = p.ncb; log('Quote', 'Renewal quote started for ' + p.no); go('q-' + p.prod); };

/* ---------------- policies & premium tracking ---------------- */
APP.screens.policies = () => {
  const tab = S.ui.ptab || 'due'; const P = S.policies;
  const sets = { due: P.filter(p => daysTo(p.end) >= 0 && daysTo(p.end) <= 30), force: P.filter(p => daysTo(p.end) >= 0), pend: P.filter(p => p.payStatus !== 'Received'), lapsed: P.filter(p => daysTo(p.end) < 0) };
  const rows = sets[tab].slice().sort((a, b) => tab === 'due' ? daysTo(a.end) - daysTo(b.end) : 0);
  return `<div class="phead"><div><span class="crumb">Servicing</span><h1>Policies & renewals</h1><p>Premium tracking for your book: renewals, unpaid premiums, instalments and lapsed policies.</p></div></div>
  <div class="grid g4">${kpiTile('In force', sets.force.length, inr(sum(sets.force, 'premium')) + ' premium')}${kpiTile('Renewals in 30 days', sets.due.length, inr(sum(sets.due, 'premium')) + ' to retain')}${kpiTile('Payment pending', sets.pend.length, inr(sum(sets.pend, 'premium')))}${kpiTile('Lapsed / expired', sets.lapsed.length, 'Win-back list')}</div>
  <div class="tabs" role="tablist">${[['due', 'Renewals due'], ['force', 'In force'], ['pend', 'Payment pending'], ['lapsed', 'Expired']].map(x => `<button role="tab" aria-selected="${tab === x[0]}" data-act="ptab" data-t="${x[0]}">${x[1]} (${sets[x[0]].length})</button>`).join('')}</div>
  <div class="card"><div class="scroll"><table class="t"><thead><tr><th>Policy</th><th>Customer</th><th>Product</th><th>Period</th><th class="r">Premium</th><th>Payment</th><th>Instalments</th><th></th></tr></thead><tbody>
  ${rows.map(p => `<tr><td><b>${esc(p.no)}</b>${p.quote ? `<br><span class="muted small">from ${esc(p.quote)}</span>` : ''}</td><td>${esc(p.customer)}</td><td>${esc(prodOf(p.prod).name)}</td><td>${fmtD(p.start)} – ${fmtD(p.end)}<br>${daysTo(p.end) >= 0 && daysTo(p.end) <= 30 ? `<span class="chip ${daysTo(p.end) <= 7 ? 'bad' : 'warn'}">renews in ${daysTo(p.end)} d</span>` : daysTo(p.end) < 0 ? '<span class="chip bad">expired</span>' : ''}</td><td class="r">${inr(p.premium)}</td><td><span class="chip ${p.payStatus === 'Received' ? 'ok' : 'warn'}">${esc(p.payStatus)}</span><br><span class="muted small">${esc(p.mode)}</span></td><td>${esc(p.instalments)}</td>
    <td>${S.role === 'agent' ? (p.payStatus !== 'Received' ? `<button class="btn sm ghost" data-act="paylink" data-no="${esc(p.no)}">Send payment link</button>` : daysTo(p.end) <= 30 ? `<button class="btn sm ghost" data-act="renew" data-no="${esc(p.no)}">Renewal quote</button>` : '') : ''}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">Nothing here.</td></tr>'}</tbody></table></div></div>`;
};
ACT.ptab = t => { S.ui.ptab = t.dataset.t; render(); };
ACT.paylink = t => { log('Payment', 'Payment link resent for ' + t.dataset.no); toast('Payment link sent by SMS and WhatsApp.'); render(); };

/* ---------------- payments ---------------- */
APP.screens.payments = () => {
  const P = S.policies; const rec = P.filter(p => p.payStatus === 'Received');
  const byMode = {}; rec.forEach(p => byMode[p.mode] = (byMode[p.mode] || 0) + p.premium);
  return `<div class="phead"><div><span class="crumb">Money</span><h1>Payments</h1><p>Collections, pending links, cheques in clearing and your float account.</p></div></div>
  <div class="grid g4">${kpiTile('Collected', inr(sum(rec, 'premium')), rec.length + ' receipts')}${kpiTile('Pending links', P.filter(p => p.payStatus === 'Pending').length, inr(sum(P.filter(p => p.payStatus === 'Pending'), 'premium')))}${kpiTile('Cheques in clearing', P.filter(p => p.payStatus === 'Cheque in clearing').length, 'Cover subject to realisation')}${kpiTile('Float balance', inr(62000), 'FL-AG-0412 · top up by NEFT')}</div>
  <div class="grid g2"><div class="card"><h3>Collections by mode</h3>${CH.donut(Object.entries(byMode).map(([k, v], i) => ({ l: k, v, c: ['var(--c1)', 'var(--c3)', 'var(--c2)', 'var(--c4)', 'var(--c5)'][i % 5] })), { center1: 'Collected', center2: lakh(sum(rec, 'premium')) })}</div>
    <div class="card"><h3>Float ledger</h3><table class="t"><thead><tr><th>Date</th><th>Entry</th><th class="r">Amount</th></tr></thead><tbody><tr><td>${fmtD(N.iso(N.addDays(N.TODAY, -1)))}</td><td>Debit · PP-1001-26-00000214-00</td><td class="r">−₹14,220</td></tr><tr><td>${fmtD(N.iso(N.addDays(N.TODAY, -4)))}</td><td>Top-up · NEFT UTR 4402219</td><td class="r">+₹50,000</td></tr><tr><td>${fmtD(N.iso(N.addDays(N.TODAY, -6)))}</td><td>Debit · PP-3001-26-00000223-00</td><td class="r">−₹3,780</td></tr></tbody></table></div></div>
  <div class="card"><h3>Receipts</h3><div class="scroll"><table class="t"><thead><tr><th>Receipt</th><th>Policy</th><th>Customer</th><th>Mode</th><th class="r">Amount</th><th>Status</th></tr></thead><tbody>${P.slice(0, 14).map((p, i) => `<tr><td>RCPT-26-${String(4500 + i).padStart(8, '0')}</td><td>${esc(p.no)}</td><td>${esc(p.customer)}</td><td>${esc(p.mode)}</td><td class="r">${inr(p.premium)}</td><td><span class="chip ${p.payStatus === 'Received' ? 'ok' : 'warn'}">${esc(p.payStatus)}</span></td></tr>`).join('')}</tbody></table></div></div>`;
};

/* ---------------- commission & incentives (role-aware) ---------------- */
APP.screens.commission = () => {
  if (S.role === 'agent') {
    const lines = S.policies.filter(p => p.payStatus === 'Received').slice(0, 14).map(p => ({ p, net: p.premium / 1.18, c: commissionOf(p) }));
    const gross = sum(lines, 'c'); const tds = gross * 0.02;
    return `<div class="phead"><div><span class="crumb">Earnings</span><h1>Commission & incentives</h1><p>Statement for ${N.TODAY.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}. Commission is on premium received, net of GST; payout on the 10th of next month.</p></div></div>
    <div class="grid g4">${kpiTile('Gross commission', inr(gross), lines.length + ' policies')}${kpiTile('TDS (Section 194D, 2%)', inr(tds), 'Form 16A every quarter')}${kpiTile('Net payable', inr(gross - tds), 'To HDFC Bank ••••4412')}${kpiTile('Incentives earned', inr(10000), 'Autumn Health Drive · paid')}</div>
    <div class="grid g3"><div class="card span2"><h3>Statement</h3><div class="scroll"><table class="t"><thead><tr><th>Policy</th><th>Product</th><th class="r">Net premium</th><th class="r">Rate</th><th class="r">Commission</th></tr></thead><tbody>${lines.map(l => `<tr><td>${esc(l.p.no)}</td><td>${esc(prodOf(l.p.prod).name)}</td><td class="r">${inr(l.net)}</td><td class="r">${pct(l.c / l.net * 100, 1)}</td><td class="r">${inr(l.c)}</td></tr>`).join('')}<tr class="total"><td colspan="4">Total</td><td class="r">${inr(gross)}</td></tr></tbody></table></div><p class="hint">Motor rates are blended: 15% on OD and 2.5% on TP. GST on commission is paid by NxSure under reverse charge.</p></div>
      <div class="card"><h3>${I.trophy} Contests</h3>${S.contests.map(c => `<div style="margin-bottom:12px"><b>${esc(c.name)}</b><div class="muted small">${esc(c.rule)} · ${esc(c.reward)}</div>${CH.progress(c.metric === 'motorPolicies' ? 17 : c.metric === 'healthGwp' ? 315000 : 0, c.goal)}</div>`).join('')}</div></div>
    <div class="card"><h3>Rate card <span class="sub">board-approved commission policy (illustrative)</span></h3><div class="scroll"><table class="t"><thead><tr><th>Product</th><th>Component</th><th class="r">New business</th><th class="r">Renewal</th></tr></thead><tbody>${S.ratecard.map(r => `<tr><td>${esc(prodOf(r.prod).name)}</td><td>${esc(r.part)}</td><td class="r">${r.rate}%</td><td class="r">${r.renewal}%</td></tr>`).join('')}</tbody></table></div></div>`;
  }
  const ag = scopeAgents(); const groupBy = S.role === 'nh' ? 'region' : S.role === 'rh' ? 'branch' : 'name';
  const g = {}; ag.forEach(a => { const k = groupBy === 'region' ? regionOf(a.region).name : a[groupBy]; g[k] = g[k] || { gwp: 0, comm: 0, n: 0 }; g[k].gwp += a.ytd; g[k].comm += a.ytd * (0.095 + a.mix.HLT * 0.06 + a.mix.TRV * 0.05); g[k].n++; });
  const tg = sum(Object.values(g), 'gwp'), tc = sum(Object.values(g), 'comm');
  return `<div class="phead"><div><span class="crumb">${S.role === 'nh' ? 'Control' : 'Team'}</span><h1>${S.role === 'nh' ? 'Commission & EoM' : 'Team commission'}</h1><p>Year to date. Commission must stay within the board-approved policy and the expenses-of-management (EoM) limit under the IRDAI Payment of Commission Regulations, 2023.</p></div></div>
  <div class="grid g4">${kpiTile('GWP year to date', lakh(tg), ag.length + ' agents')}${kpiTile('Commission year to date', lakh(tc), 'paid and accrued')}${kpiTile('Commission as % of GWP', pct(tc / tg * 100, 1), `<span class="chip ${tc / tg <= 0.12 ? 'ok' : 'warn'}">target ≤ 12%</span>`)}${kpiTile('Incentives paid', lakh(tg * 0.004), 'contests and rewards')}</div>
  <div class="card"><h3>By ${groupBy === 'name' ? 'agent' : groupBy}</h3><div class="scroll"><table class="t"><thead><tr><th>${groupBy === 'name' ? 'Agent' : groupBy === 'branch' ? 'Branch' : 'Region'}</th><th class="r">GWP YTD</th><th class="r">Commission</th><th class="r">% of GWP</th></tr></thead><tbody>${Object.entries(g).sort((a, b) => b[1].gwp - a[1].gwp).map(([k, v]) => `<tr><td><b>${esc(k)}</b>${groupBy !== 'name' ? ` <span class="muted small">${v.n} agents</span>` : ''}</td><td class="r">${lakh(v.gwp)}</td><td class="r">${lakh(v.comm)}</td><td class="r">${pct(v.comm / v.gwp * 100, 1)}</td></tr>`).join('')}</tbody></table></div></div>`;
};

/* ---------------- licence & profile ---------------- */
APP.screens.profile = () => {
  const a = scopeAgents()[0]; const rg = regionOf(a.region);
  return `<div class="phead"><div><span class="crumb">My profile</span><h1>${esc(a.name)}</h1><p>${esc(a.type)} · ${esc(a.id)} · ${esc(a.branch)} branch</p></div></div>
  <div class="grid g3">
    <div class="card"><h3>${I.id} Licence</h3><div class="lines"><div><span>Licence number</span><b>${esc(a.licenceNo)}</b></div><div><span>Valid till</span><b>${fmtD(a.licenceExpiry)}</b></div><div><span>Status</span><b><span class="chip ${daysTo(a.licenceExpiry) > 60 ? 'ok' : 'warn'}">${daysTo(a.licenceExpiry) > 0 ? 'Active' : 'Lapsed'}</span></b></div><div><span>Training</span><b>${a.trainingDone} of ${a.training} hours</b></div></div>${CH.progress(a.trainingDone, a.training)}</div>
    <div class="card"><h3>${I.shield} Products authorised</h3>${N.PRODUCTS.map(p => { const ok = a.type !== 'POSP' || ['MOT', 'HLT', 'TRV'].includes(p.id); return `<div class="row" style="justify-content:space-between;padding:4px 0"><span>${esc(p.name)}</span><span class="chip ${ok ? 'ok' : 'bad'}">${ok ? 'Allowed' : 'Not for POSP'}</span></div>`; }).join('')}</div>
    <div class="card"><h3>${I.tree} Reporting line</h3><div class="tl"><div><time>India Head</time><span>${esc(N.PEOPLE.nh.name)}</span></div><div><time>Regional Head</time><span>${esc(rg.head)} · ${esc(rg.name)}</span></div><div><time>Sales Manager</time><span>${esc(a.sm)} · ${esc(a.branch)}</span></div><div><time>Agent</time><span><b>${esc(a.name)}</b></span></div></div></div>
  </div>
  <div class="card"><h3>KYC and payout details</h3><div class="grid g4 small"><div><span class="muted">PAN</span><br><b>ABXPN4412K</b></div><div><span class="muted">Bank</span><br><b>HDFC Bank ••••4412</b></div><div><span class="muted">GST registration</span><br><b>Not registered (RCM applies)</b></div><div><span class="muted">Joined</span><br><b>${fmtD(a.joined)}</b></div></div></div>`;
};
