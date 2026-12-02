/* INSURE360 — agent journeys (blueprint modules D, E, F): overview, quote workbench for seven products,
   immutable versions with compare and select, underwriting referral, proposal, payment state machine,
   issuance with idempotency, policies, collections, earnings, licence and authority. */
'use strict';

/* ---------------- agent overview ---------------- */
APP.screens.home = () => {
  if (S.role !== 'agent') return APP.screens.dash();
  const a = myAgent(); const due = S.policies.filter(p => daysTo(p.end) >= 0 && daysTo(p.end) <= 30).sort((x, y) => daysTo(x.end) - daysTo(y.end));
  const pend = S.policies.filter(p => p.payStatus !== 'Received'); const openQ = S.quotes.filter(q => ['Draft', 'Shared', 'Referred'].includes(q.status));
  const mine = S.comm.filter(c => c.agent === a.id); const accrued = sum(mine.filter(c => ['Earned', 'Accrued', 'Approved', 'Payable'].includes(c.state)), 'amount');
  const motorPol = Math.round(a.policies * a.mix.MOT); const tasks = myWork().filter(w => w.status !== 'Done');
  const leads = S.leads.filter(l => !['Won', 'Lost'].includes(l.stage)).sort((x, y) => y.score - x.score);
  return `<div class="phead"><div><span class="crumb">My sales dashboard · ${esc(a.branch)} branch</span><h1>Good ${new Date().getHours() < 12 ? 'morning' : 'day'}, ${esc(a.name.split(' ')[0])}</h1><p>${due.length} renewals due in 30 days, ${openQ.length} open quotes, ${pend.length} payments to follow up and ${tasks.length} tasks.</p></div>
    <div class="acts"><a class="btn quiet" href="#crm">Customers & leads</a><a class="btn primary" href="#quote">${I.plus} Create quote</a></div></div>
  <div class="grid g4">
    ${kpiTile('GWP this month', lakh(a.mtd), `${CH.progress(a.mtd, a.target)} <span>${pct(a.mtd / a.target * 100)} of ${lakh(a.target)} target</span>`, '', 'Gross written premium (GWP)')}
    ${kpiTile('Policies this month', a.policies, `<span>${a.quotes} quotes · conversion <b>${a.conversion}%</b></span>`, '', 'Quote-to-bind')}
    ${kpiTile('Commission not yet paid', inr(accrued), '<span>Earned, accrued, approved and payable lines</span>', '', 'Commission accuracy')}
    ${kpiTile('Renewal retention', pct(a.retention), `<span class="chip ${rag(a.retention, 85)}">${a.retention >= 85 ? 'On target' : 'Below 85% target'}</span>`, '', 'Renewal retention')}
  </div>
  <div class="grid g3">
    <div class="card span2"><h3>Renewals due <span class="sub">next 30 days</span></h3><div class="scroll"><table class="t"><thead><tr><th>Customer</th><th>Product</th><th>Renews</th><th class="r">Premium</th><th>NCB</th><th></th></tr></thead><tbody>
      ${due.slice(0, 6).map(p => `<tr><td><a class="link" href="#pol-${esc(p.no)}">${esc(p.customer)}</a><br><span class="muted small" style="white-space:nowrap">${esc(p.no)}</span></td><td>${esc(prodOf(p.prod).name)}</td><td><span class="chip ${daysTo(p.end) <= 7 ? 'bad' : 'warn'}">in ${daysTo(p.end)} days</span></td><td class="r">${inr(p.premium)}</td><td>${p.ncb != null ? p.ncb + '%' : '—'}</td><td><button class="btn sm ghost" data-act="renew" data-no="${esc(p.no)}">Renewal quote</button></td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><h3>${I.inbox} My tasks <span class="sub"><a class="link" href="#work">All</a></span></h3><div class="attn">${tasks.slice(0, 4).map(w => { const c = D.clock(w); return `<div class="it"><span class="ic ${c.rag}">${c.rag === 'bad' ? '!' : '•'}</span><span style="flex:1"><b>${esc(w.type)}</b><small>${esc(w.ref)} · ${c.left < 0 ? 'SLA breached' : dur(c.left, 'h') + ' left'}</small></span></div>`; }).join('') || '<p class="muted">No open tasks.</p>'}</div></div>
  </div>
  <div class="grid g3">
    <div class="card span2"><h3>Start a quote <span class="sub">checked against your licence and product authority</span></h3><div class="ptiles">${N.PRODUCTS.map(p => productTile(p)).join('')}</div></div>
    <div class="card"><h3>${I.spark} Suggested next actions</h3><div class="grid" style="gap:10px">
      <div class="box brand small">${due[0] ? `Call <b>${esc(due[0].customer)}</b>: ${esc(prodOf(due[0].prod).name)} renews in ${daysTo(due[0].end)} days${due[0].ncb ? `, ${due[0].ncb}% NCB at stake` : ''}.` : 'No urgent renewals.'}</div>
      <div class="box info small">Top lead: <b>${esc(leads[0].name)}</b> (score ${leads[0].score}). Why: ${esc(leads[0].why.map(w => w[0]).join('; ') || 'new enquiry')}.</div>
      <div class="box warn small">${pend.length} customers have not paid. Payment counts only when the provider confirms it.</div>
      <div><b class="small">Winter Motor Sprint</b><div class="muted small">${motorPol} of 25 motor policies · ₹10,000</div>${CH.progress(motorPol, 25)}</div></div></div>
  </div>`;
};
function productTile(p) {
  const g = S.role === 'agent' ? D.canQuote(myAgent(), p.id) : { ok: true, why: [] };
  return `<button class="ptile" data-act="go" data-to="q-${p.id}" ${g.ok ? '' : `disabled aria-disabled="true" title="${esc(g.why.join('; '))}" style="opacity:.55;cursor:not-allowed"`}><span class="ic">${PIC[p.icon]}</span><b>${esc(p.name)}</b><span>${esc(p.blurb)}</span>${g.ok ? '' : `<span class="chip bad">${esc(g.why[0])}</span>`}</button>`;
}
function commissionOf(p) { return p.premium / 1.18 * N.rateOf(p.prod) / 100; }

/* ---------------- quote workbench hub ---------------- */
APP.screens.quote = () => { const a = myAgent(); return `<div class="phead"><div><span class="crumb">Quote workbench</span><h1>Choose a product</h1><p>One quote journey, product-specific risk forms. Premium, referral and documents come from the product configuration; each save is an immutable version.</p></div></div>
  <div class="card"><h3>${I.shield} Authority check for ${esc(a.name)}</h3><div class="gate">${[['Status', a.status === 'Active'], ['Licence valid till ' + fmtD(a.licenceExpiry), daysTo(a.licenceExpiry) >= 0], ['Mandatory training ' + a.trainingDone + '/' + a.training + ' h', a.trainingDone >= Math.min(a.training, 15)], ['Products authorised: ' + a.products.length + ' of ' + N.PRODUCTS.length, a.products.length > 0]].map(([l, ok]) => `<span class="chip ${ok ? 'ok' : 'bad'}">${esc(l)}</span>`).join('')}</div><p class="hint">Quoting is blocked for inactive, suspended or expired agents and for products outside the agent’s appointment (for example, POSP: simple products only).</p></div>
  <div class="ptiles">${N.PRODUCTS.map(p => productTile(p)).join('')}</div>`; };

/* ---------------- quote builder ---------------- */
const DEF = {
  MOT: () => ({ cust: { name: 'Rohit Sharma', mobile: '98765 43210', email: 'rohit.sharma@example.com', pin: '411045' }, reg: 'MH12RK4521', make: 'Hyundai', model: 'Creta', variant: '1.5 SX Petrol', regYear: 2023, city: 'Pune', cover: 'COMP', prevNcb: 35, claimLastYear: false, idvAdj: 0, volDed: 0, addons: { zd: true, rsa: true }, cpa: true, paPass: false, seats: 5 }),
  FLT: () => ({ cust: { name: 'Acme Logistics Pvt Ltd', mobile: '98220 44110', email: 'fleet@acmelogistics.example', pin: '411019' }, gstin: '27AAACA1234F1Z5', vehicles: N.FLEET_SAMPLE.map(v => v.slice()), lossRatio: 55, zd: false }),
  HLT: () => ({ cust: { name: 'Aditi Kulkarni', mobile: '99234 11807', email: 'aditi.k@example.com', pin: '411038' }, members: [{ rel: 'Self', age: 34 }, { rel: 'Spouse', age: 36 }, { rel: 'Son', age: 6 }], si: 500000, zone: 'Zone 1 (metro)', plan: 'Core', floater: true, tenure: 1, copayWaiver: false, addons: { restore: true } }),
  GMS: () => ({ cust: { name: 'Nimbus Softech Pvt Ltd', mobile: '98810 66220', email: 'hr@nimbussoftech.example', pin: '411057' }, industry: 'IT', grades: [{ grade: 'A', si: 500000, count: 40 }, { grade: 'B', si: 300000, count: 120 }, { grade: 'C', si: 200000, count: 88 }], family: 'E+S+2C', avgAge: 33, maternity: true, ped: true, waiting: false, roomCap: '1%/2% of SI', parentsCopay: true, claimsRatio: 72, buffer: 1000000, instal: 'Quarterly', census: '' }),
  TRV: () => ({ cust: { name: 'Meera Iyer', mobile: '99870 12345', email: 'meera.iyer@example.com', pin: '400053' }, multi: false, start: N.iso(N.addDays(N.TODAY, 18)), end: N.iso(N.addDays(N.TODAY, 32)), region: 'Schengen', si: 50000, plan: 'Gold', travellers: [{ age: 38 }, { age: 35 }], purpose: 'Leisure' }),
  PRP: () => ({ cust: { name: 'Apex Components Pvt Ltd', mobile: '98230 77110', email: 'finance@apexcomponents.example', pin: '410501' }, gstin: '27AABCA9911K1Z2', locs: N.PRP_SAMPLE(), eq: true, terror: false, bi: true, gp: 150000000, months: 12, ded: 500000 }),
  UNI: () => ({ cust: { name: 'Shree Ganesh Traders', mobile: '98600 22145', email: 'sgt.pune@example.com', pin: '411002' }, occ: 'Shop / showroom', sec: N.UNI_SAMPLE() })
};
const ENGINE = { MOT: N.rateMotor, FLT: N.rateFleet, HLT: N.rateHealth, GMS: N.rateGms, TRV: N.rateTravel, PRP: N.rateProperty, UNI: N.rateUniversal };
function draft(prod) { if (!S.draft[prod]) S.draft[prod] = { inp: DEF[prod](), qid: null, reason: 'Customer request' }; return S.draft[prod]; }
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
ACT.qreason = t => { draft(t.dataset.p).reason = t.value; save(); };
function premCard(prod) {
  const r = calc(prod); const d = draft(prod); const q = d.qid && S.quotes.find(x => x.id === d.qid);
  const refer = N.referralReasons(prod, d.inp, r); const last = q && q.versions[q.versions.length - 1];
  const changed = q && last && last.hash && D.hash(d.inp) !== last.hash; const bind = q && q.selected ? D.bindable(q, d.inp) : null;
  return `<div class="card"><span class="muted small">${esc(prodOf(prod).name)} · indicative premium · ${esc(N.RULE_VER[prod])}</span><div class="bigamt">${inr(r.total)}</div><span class="muted small">${prod === 'HLT' && +d.inp.tenure > 1 ? d.inp.tenure + '-year term · ' + inr(r.perYear) + ' a year · ' : ''}${esc(r.gstLabel)}</span>
    <div class="lines" style="margin-top:12px">${r.lines.map(l => `<div><span>${esc(l[0])}</span><b>${inr(l[1])}</b></div>`).join('')}<div><span>Net premium</span><b>${inr(r.net)}</b></div><div><span>${esc(r.gstLabel)}</span><b>${inr(r.gst)}</b></div><div class="tot"><span>Total payable</span><b>${inr(r.total)}</b></div></div>
    ${r.notes && r.notes.length ? `<div class="box warn small" style="margin-top:10px">${r.notes.map(esc).join('<br>')}</div>` : ''}
    ${refer.length ? `<div class="box bad small" style="margin-top:10px"><b>Underwriting referral on save:</b><br>${refer.map(esc).join('<br>')}</div>` : '<div class="box ok small" style="margin-top:10px">Within standard terms: no referral needed.</div>'}
    <div class="lines small" style="margin-top:10px"><div><span class="muted">Your commission (est.)</span><b>${inr(r.commission)}</b></div>${prod === 'GMS' ? `<div><span class="muted">Lives · per life</span><b>${r.lives} · ${inr(r.perLife)}</b></div><div><span class="muted">Suggested CD deposit</span><b>${inr(r.cd)}</b></div>` : ''}${prod === 'MOT' ? `<div><span class="muted">IDV</span><b>${inr(r.idv)}</b></div><div><span class="muted">Depreciation · NCB</span><b>${r.dep}% · ${r.ncb}%</b></div>` : ''}${prod === 'PRP' ? `<div><span class="muted">Total sum insured</span><b>${lakh(r.si)}</b></div>` : ''}${prod === 'TRV' ? `<div><span class="muted">Trip length</span><b>${r.days} days</b></div>` : ''}</div></div>
  <div class="card"><h3>Quote versions <span class="sub">${q ? esc(q.id) : 'not saved yet'}</span></h3>
    ${q ? `<div class="versions">${q.versions.map(v => `<span class="chip ${v.v === q.selected ? 'brand' : ''}" title="${esc(v.note)}">v${v.v} · ${inr(v.premium)}${v.v === q.selected ? ' · selected' : ''}</span>`).join('')}</div>` : '<p class="muted small" style="margin:0">Save to create version 1. Versions never change after saving.</p>'}
    ${changed ? '<div class="box warn small" style="margin-top:8px">Risk facts changed since the last version. Save a new version before binding.</div>' : ''}
    ${bind && !bind.ok && !changed ? `<div class="box warn small" style="margin-top:8px">${esc(bind.why)}</div>` : ''}
    <div class="f" style="margin-top:10px"><label for="qreason-${prod}">Reason for this version</label><select class="inp" id="qreason-${prod}" data-chg="qreason" data-p="${prod}">${['Customer request', 'Risk details changed', 'Cover changed', 'Price negotiation', 'Correction'].map(x => `<option ${x === d.reason ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
    <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="saveq" data-p="${prod}">Save as ${q ? 'v' + (q.versions.length + 1) : 'v1'}</button><button class="btn primary" data-act="proposal" data-p="${prod}" ${q && !changed ? '' : 'disabled title="Save a version first"'}>Select v${q ? q.versions.length : 1} & start proposal</button></div>
    ${q ? `<a class="link small" href="#qv-${esc(q.id)}" style="margin-top:8px;display:inline-block">Compare versions</a>` : ''}</div>`;
}
function custBlock(prod) { const biz = ['FLT', 'GMS', 'PRP', 'UNI'].includes(prod); return `<div class="card"><h3>1 · Customer <span class="sub">consent captured for quoting and service</span></h3><div class="form">${fld(prod, 'cust.name', biz ? 'Insured business' : 'Customer name')}${fld(prod, 'cust.mobile', 'Mobile')}${fld(prod, 'cust.email', 'Email')}${fld(prod, 'cust.pin', 'Pincode')}</div></div>`; }
APP.screens.q = prod => {
  if (!prodOf(prod)) return APP.screens.quote();
  if (S.role !== 'agent') return `<div class="phead"><div><span class="crumb">Quote workbench</span><h1>Quotes are created by agents</h1></div></div><div class="box info">Switch “View as” to Agent to use the quote workbench. Your role sees quotes in read-only form.</div>`;
  const g = D.canQuote(myAgent(), prod);
  if (!g.ok) return `<div class="phead"><div><span class="crumb">Quote workbench</span><h1>Quoting blocked</h1></div></div><div class="box bad">${g.why.map(esc).join('<br>')}</div>`;
  const p = prodOf(prod); const d = draft(prod).inp; calc(prod);
  const steps = ['Customer', 'Risk capture', 'Cover', 'Rating & version', 'Referral', 'Proposal & KYC', 'Payment', 'Issuance'];
  return `<div class="phead"><div><span class="crumb"><a class="link" href="#quote">Quote workbench</a> / ${esc(p.line)}</span><h1>${esc(p.name)}</h1><p>${esc(p.blurb)}. Draft saved automatically on this device.</p></div><div class="acts"><button class="btn quiet sm" data-act="qreset" data-p="${prod}">Start over</button></div></div>
  <div class="flow">${steps.map((s, i) => `${i ? '<i>›</i>' : ''}<span class="${i < 3 ? 'done' : i === 3 ? 'cur' : ''}">${i + 1} ${s}</span>`).join('')}</div>
  <div class="qgrid"><div class="grid" style="gap:16px">${custBlock(prod)}${({ MOT: motorForm, FLT: fleetForm, HLT: healthForm, GMS: gmsForm, TRV: travelForm, PRP: propertyForm, UNI: universalForm })[prod](d)}</div><aside class="premcard" id="prem">${premCard(prod)}</aside></div>`;
};
ACT.qreset = t => { delete S.draft[t.dataset.p]; render(); };

function motorForm(d) {
  const makes = Object.keys(N.CAR_MASTER), models = Object.keys(N.CAR_MASTER[d.make] || {}), vars = ((N.CAR_MASTER[d.make] || {})[d.model] || []).map(v => v[0]);
  const yrs = []; for (let y = N.TODAY.getFullYear(); y >= N.TODAY.getFullYear() - 14; y--) yrs.push(y);
  return `<div class="card"><h3>2 · Vehicle <span class="sub"><button class="btn sm ghost" data-act="vahan">Fetch from VAHAN</button></span></h3><div class="form">
    ${fld('MOT', 'reg', 'Registration number')}${fld('MOT', 'make', 'Make', { opts: makes })}${fld('MOT', 'model', 'Model', { opts: models })}${fld('MOT', 'variant', 'Variant', { opts: vars, hint: `${d.cc || ''} cc · ${d.fuel || ''} · ex-showroom ${inr(d.exShowroom)}` })}
    ${fld('MOT', 'regYear', 'Year of registration', { opts: yrs, num: 1 })}${fld('MOT', 'city', 'RTO city', { opts: ['Pune', 'Mumbai', 'Delhi', 'Bengaluru', 'Nashik', 'Nagpur', 'Indore', 'Lucknow'], hint: N.ZONE_A.includes(d.city) ? 'Zone A' : 'Zone B' })}
    ${fld('MOT', 'prevNcb', 'NCB on previous policy', { opts: [[0, '0%'], [20, '20%'], [25, '25%'], [35, '35%'], [45, '45%'], [50, '50%']], num: 1 })}${fld('MOT', 'claimLastYear', 'Claim in the previous policy year', { check: 1 })}</div></div>
  <div class="card"><h3>3 · Cover</h3><div class="form">
    ${fld('MOT', 'cover', 'Cover type', { opts: [['COMP', 'Comprehensive (OD + TP)'], ['TP', 'Liability only (TP)'], ['SAOD', 'Stand-alone OD']] })}${d.cover !== 'TP' ? fld('MOT', 'idvAdj', 'IDV adjustment %', { type: 'number', num: 1, min: -20, max: 20, hint: 'Outside ±10% goes to an underwriter' }) + fld('MOT', 'volDed', 'Voluntary deductible', { opts: [[0, 'None'], [2500, '₹2,500'], [5000, '₹5,000']], num: 1 }) : ''}
    ${d.cover !== 'SAOD' ? fld('MOT', 'cpa', 'Compulsory PA owner-driver ₹15 lakh', { check: 1 }) + fld('MOT', 'paPass', 'PA for unnamed passengers ₹1 lakh', { check: 1 }) : ''}</div>
    ${d.cover !== 'TP' ? `<h3 style="margin-top:14px">Add-ons</h3><div class="form">${[['zd', 'Zero depreciation'], ['ep', 'Engine protect'], ['rti', 'Return to invoice'], ['cons', 'Consumables'], ['rsa', 'Roadside assistance'], ['key', 'Key replacement']].map(a => fld('MOT', 'addons.' + a[0], a[1], { check: 1 })).join('')}</div>` : ''}</div>`;
}
ACT.vahan = () => { const d = draft('MOT').inp; Object.assign(d, { reg: 'MH12RK4521', make: 'Hyundai', model: 'Creta', variant: '1.5 SX Petrol', regYear: 2023, city: 'Pune' }); log('Quote', 'VAHAN lookup for MH12RK4521 (mock provider): Hyundai Creta 1.5 SX Petrol, 2023; source and time stored with the version'); render(); toast('VAHAN record loaded.'); };

function fleetForm(d) {
  const r = calc('FLT'); const v = D.validateRows(d.vehicles);
  return `<div class="card"><h3>2 · Fleet schedule <span class="sub">${d.vehicles.length} vehicles · ${v.rej.length} rejected</span></h3>
    <div class="row" style="margin-bottom:10px"><button class="btn sm ghost" data-act="fleetload">Load sample fleet file</button><button class="btn sm quiet" data-act="fleetbad">Upload file with errors</button><span class="muted small">Each row is validated; rejected rows are listed, never dropped silently.</span></div>
    ${v.rej.length ? `<div class="box bad small">${v.rej.map(x => `Row ${x.row} ${esc(x.reg)}: ${esc(x.why.join(', '))}`).join('<br>')}</div>` : ''}
    <div class="scroll"><table class="t"><thead><tr><th>Registration</th><th>Class</th><th>Model</th><th>Year</th><th class="r">IDV</th><th class="r">OD</th><th class="r">TP</th><th></th></tr></thead><tbody>
    ${r.rows.map((x, i) => `<tr><td><b>${esc(x.reg)}</b></td><td><span class="chip">${{ PC: 'Private car', GCV: 'Goods carrier', TW: 'Two-wheeler' }[x.cls]}</span></td><td>${esc(x.model)}</td><td>${x.yr}</td><td class="r">${inr(x.idv)}</td><td class="r">${inr(x.od)}</td><td class="r">${inr(x.tp)}</td><td><button class="btn sm quiet" data-act="fleetdel" data-i="${i}" aria-label="Remove ${esc(x.reg)}">Remove</button></td></tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>3 · Fleet terms</h3><div class="form">${fld('FLT', 'gstin', 'Company GSTIN')}${fld('FLT', 'lossRatio', 'Claims ratio, last 3 years %', { type: 'number', num: 1, min: 0, max: 300, hint: 'Below 40%: −10% · above 70%: +15% and referral' })}${fld('FLT', 'zd', 'Zero depreciation for cars and goods carriers', { check: 1 })}</div></div>`;
}
ACT.fleetload = () => { draft('FLT').inp.vehicles = N.FLEET_SAMPLE.map(v => v.slice()); render(); toast('12 vehicles loaded and validated.'); };
ACT.fleetbad = () => { const d = draft('FLT').inp; d.vehicles = N.FLEET_SAMPLE.map(v => v.slice()).concat([['MH14GT22O9', 'GCV', 'Tata Ace Gold (1.5 t)', 1500, 2022, 520000], ['MH12QR1101', 'PC', 'Maruti Suzuki Ertiga', 1462, 2023, 980000]]); log('Quote', 'Fleet file uploaded: 14 rows, 2 rejected (format, duplicate); checksum stored'); render(); toast('14 rows read: 12 accepted, 2 rejected.'); };
ACT.fleetdel = t => { draft('FLT').inp.vehicles.splice(+t.dataset.i, 1); render(); };

function healthForm(d) {
  const plans = ['Core', 'Plus', 'Senior Care'].map(pl => { const x = JSON.parse(JSON.stringify(d)); x.plan = pl; return { pl, p: N.rateHealth(x).total }; });
  const maxAge = Math.max(...d.members.map(m => +m.age || 0)); const rec = maxAge >= 56 ? 'Senior Care' : d.members.length >= 3 ? 'Plus' : 'Core';
  const desc = { Core: 'Hospitalisation, day care, AYUSH; 20% co-pay for 61+', Plus: 'Core + no room-rent limit, OPD consults', 'Senior Care': 'For 56+: shorter waiting for chronic conditions' };
  calc('HLT');
  return `<div class="card"><h3>2 · Members <span class="sub">${d.members.length} insured · health details are captured securely and never inferred by AI</span></h3>
    <div class="grid" style="gap:8px">${d.members.map((m, i) => `<div class="row"><select class="inp" style="max-width:170px" data-chg="qset" data-p="HLT" data-k="members.${i}.rel" aria-label="Relationship">${['Self', 'Spouse', 'Son', 'Daughter', 'Father', 'Mother', 'Father-in-law', 'Mother-in-law'].map(r => `<option ${r === m.rel ? 'selected' : ''}>${r}</option>`).join('')}</select><input class="inp tab" style="max-width:110px" type="number" min="0" max="99" value="${esc(m.age)}" data-chg="qset" data-p="HLT" data-k="members.${i}.age" data-num="1" aria-label="Age"><span class="muted small">years</span>${i ? `<button class="btn sm quiet" data-act="hdel" data-i="${i}">Remove</button>` : ''}</div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="hadd" data-rel="Mother" data-age="62">Add mother (62)</button><button class="btn sm ghost" data-act="hadd" data-rel="Daughter" data-age="3">Add daughter (3)</button><button class="btn sm quiet" data-act="hadd" data-rel="Father" data-age="68">Add father (68)</button></div></div>
  <div class="card"><h3>3 · Cover and plan</h3><div class="form">${fld('HLT', 'si', 'Sum insured', { opts: Object.keys(N.SI_F).map(k => [k, '₹' + (k >= 1e7 ? '1 crore' : (k / 1e5) + ' lakh')]), num: 1 })}${fld('HLT', 'zone', 'City zone', { opts: Object.keys(N.ZONE_F) })}${fld('HLT', 'tenure', 'Policy term', { opts: [[1, '1 year'], [2, '2 years (5% off)'], [3, '3 years (10% off)']], num: 1 })}${fld('HLT', 'floater', 'Family floater', { check: 1 })}${fld('HLT', 'copayWaiver', 'Co-pay waiver for 61+', { check: 1 })}</div>
    <h3 style="margin-top:14px">Plans for this family <span class="sub">prices update as members change</span></h3>
    <div class="grid g3">${plans.map(x => `<button class="ptile ${d.plan === x.pl ? 'sel' : ''}" data-act="hplan" data-pl="${x.pl}"><b>${x.pl} ${x.pl === rec ? '<span class="chip ok">Fits profile</span>' : ''}</b><span>${desc[x.pl]}</span><b class="num">${inr(x.p)}</b></button>`).join('')}</div>
    <p class="hint">“Fits profile” is a rule (${maxAge >= 56 ? 'a member is 56 or older' : d.members.length >= 3 ? 'family of three or more' : 'single or couple'}), not advice; the customer chooses.</p>
    <h3 style="margin-top:8px">Add-ons</h3><div class="form">${[['room', 'Room rent waiver'], ['restore', '100% restoration'], ['maternity', 'Maternity ₹50,000'], ['opd', 'OPD ₹10,000'], ['ci', 'Critical illness ₹10 lakh']].map(a => fld('HLT', 'addons.' + a[0], a[1], { check: 1 })).join('')}</div></div>`;
}
ACT.hadd = t => { const d = draft('HLT').inp; if (d.members.length >= 8) return toast('A floater covers up to 8 members.'); d.members.push({ rel: t.dataset.rel, age: +t.dataset.age }); render(); };
ACT.hdel = t => { draft('HLT').inp.members.splice(+t.dataset.i, 1); render(); };
ACT.hplan = t => { draft('HLT').inp.plan = t.dataset.pl; render(); };

function gmsForm(d) {
  return `<div class="card"><h3>2 · Employer and census</h3><div class="form">${fld('GMS', 'industry', 'Industry', { opts: ['IT', 'BFSI', 'Manufacturing', 'Pharma', 'Retail'] })}${fld('GMS', 'avgAge', 'Average employee age', { type: 'number', num: 1, min: 18, max: 60 })}${fld('GMS', 'claimsRatio', 'Claims ratio last year %', { type: 'number', num: 1, min: 0, max: 300, hint: 'Above 90% goes to the group underwriter' })}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="census">Upload census (sample: 252 rows)</button>${d.census ? `<span class="chip ok">${esc(d.census)}</span>` : '<span class="muted small">Mandatory columns: employee ID, DOB, gender, relationship, grade, sum insured, joining date.</span>'}</div>
    <div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>Grade</th><th>Sum insured</th><th class="r">Employees</th></tr></thead><tbody>${d.grades.map((g, i) => `<tr><td><b>${g.grade}</b></td><td><select class="inp" data-chg="qset" data-p="GMS" data-k="grades.${i}.si" data-num="1" aria-label="Sum insured grade ${g.grade}">${[200000, 300000, 500000, 1000000].map(s => `<option value="${s}" ${+g.si === s ? 'selected' : ''}>₹${s / 1e5} lakh</option>`).join('')}</select></td><td class="r"><input class="inp tab" style="max-width:110px;text-align:right" type="number" min="0" value="${g.count}" data-chg="qset" data-p="GMS" data-k="grades.${i}.count" data-num="1" aria-label="Employees grade ${g.grade}"></td></tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>3 · Benefit design</h3><div class="form">${fld('GMS', 'family', 'Family definition', { opts: [['E', 'Employee only'], ['E+S+2C', 'Employee, spouse, 2 children'], ['E+S+2C+P', 'Plus parents']] })}${fld('GMS', 'roomCap', 'Room rent', { opts: ['1%/2% of SI', 'Single private room', 'No cap'] })}${fld('GMS', 'buffer', 'Corporate buffer', { opts: [[0, 'None'], [500000, '₹5 lakh'], [1000000, '₹10 lakh'], [2500000, '₹25 lakh']], num: 1 })}${fld('GMS', 'instal', 'Premium instalments', { opts: ['Annual', 'Half-yearly', 'Quarterly'] })}
    ${fld('GMS', 'maternity', 'Maternity ₹50,000, 9-month wait waived', { check: 1 })}${fld('GMS', 'ped', 'Pre-existing diseases from day 1', { check: 1 })}${fld('GMS', 'waiting', 'Waive 30-day and specific waiting', { check: 1 })}${d.family === 'E+S+2C+P' ? fld('GMS', 'parentsCopay', '20% co-pay on parents', { check: 1 }) : ''}</div>
    <p class="hint">Mid-term additions and deletions are charged or refunded pro rata from the CD (cash deposit) account; each endorsement uses a delta file.</p></div>`;
}
ACT.census = () => { const d = draft('GMS').inp; d.grades = [{ grade: 'A', si: 500000, count: 38 }, { grade: 'B', si: 300000, count: 124 }, { grade: 'C', si: 200000, count: 86 }]; d.avgAge = 33; d.census = 'census_nimbus.xlsx · 252 rows · 248 accepted · 4 rejected'; log('Quote', 'GMS census uploaded for Nimbus Softech: 252 rows, 248 accepted, 4 rejected (missing DOB); census version 1 stored'); render(); toast('Census: 248 rows accepted, 4 rejected with reasons.'); };

function travelForm(d) {
  return `<div class="card"><h3>2 · Trip</h3><div class="form">${fld('TRV', 'multi', 'Annual multi-trip (trips up to 45 days)', { check: 1 })}${d.multi ? '' : fld('TRV', 'start', 'Departure', { type: 'date' }) + fld('TRV', 'end', 'Return', { type: 'date' })}${fld('TRV', 'region', 'Destination region', { opts: Object.keys(N.TRV_REG) })}${fld('TRV', 'purpose', 'Purpose', { opts: ['Leisure', 'Business', 'Student'] })}</div></div>
  <div class="card"><h3>3 · Travellers and plan</h3><div class="grid" style="gap:8px">${d.travellers.map((t, i) => `<div class="row"><span class="muted small" style="min-width:80px">Traveller ${i + 1}</span><input class="inp tab" style="max-width:110px" type="number" min="0" max="99" value="${esc(t.age)}" data-chg="qset" data-p="TRV" data-k="travellers.${i}.age" data-num="1" aria-label="Age of traveller ${i + 1}"><span class="muted small">years</span>${i ? `<button class="btn sm quiet" data-act="tdel" data-i="${i}">Remove</button>` : ''}</div>`).join('')}</div>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="tadd">Add traveller</button></div>
    <div class="form" style="margin-top:12px">${fld('TRV', 'si', 'Medical sum insured', { opts: Object.keys(N.TRV_SI).map(k => [k, 'USD ' + (+k).toLocaleString('en-IN')]), num: 1 })}${fld('TRV', 'plan', 'Plan', { opts: [['Silver', 'Silver: medical, evacuation'], ['Gold', 'Gold: + baggage, trip delay'], ['Platinum', 'Platinum: + trip cancellation']] })}</div>
    <p class="hint">The certificate supports a visa application; it never guarantees a visa.</p></div>`;
}
ACT.tadd = () => { draft('TRV').inp.travellers.push({ age: 30 }); render(); };
ACT.tdel = t => { draft('TRV').inp.travellers.splice(+t.dataset.i, 1); render(); };

function propertyForm(d) {
  const r = calc('PRP');
  return `<div class="card"><h3>2 · Location schedule <span class="sub">${d.locs.length} locations · ${lakh(r.si)}</span></h3>
    <div class="scroll"><table class="t"><thead><tr><th>Location</th><th>Occupancy</th><th>Fire protection</th><th class="r">Building</th><th class="r">Plant & machinery</th><th class="r">Stock</th><th class="r">Furniture</th><th></th></tr></thead><tbody>
    ${d.locs.map((l, i) => `<tr><td><b>${esc(l.name)}</b><br><span class="muted small">${esc(l.city)}</span></td><td><select class="inp" style="min-width:160px" data-chg="qset" data-p="PRP" data-k="locs.${i}.occ" aria-label="Occupancy ${esc(l.name)}">${Object.keys(N.OCC).map(o => `<option ${o === l.occ ? 'selected' : ''}>${o}</option>`).join('')}</select></td><td><select class="inp" style="min-width:150px" data-chg="qset" data-p="PRP" data-k="locs.${i}.prot" aria-label="Protection ${esc(l.name)}">${Object.keys(N.PROT).map(o => `<option ${o === l.prot ? 'selected' : ''}>${o}</option>`).join('')}</select></td>${['building', 'pm', 'stock', 'ff'].map(k => `<td class="r" style="white-space:nowrap">${lakh(l[k])}</td>`).join('')}<td>${d.locs.length > 1 ? `<button class="btn sm quiet" data-act="locdel" data-i="${i}">Remove</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="locadd">Add location (Nashik godown, ₹6 Cr)</button><button class="btn sm quiet" data-act="locchem">Add chemical plant (₹62 Cr)</button><span class="muted small">Production: import the schedule; geocoding drives accumulation checks.</span></div></div>
  <div class="card"><h3>3 · Perils, extensions and deductible</h3><div class="form">${fld('PRP', 'eq', 'Earthquake', { check: 1 })}${fld('PRP', 'terror', 'Terrorism', { check: 1 })}${fld('PRP', 'bi', 'Business interruption', { check: 1 })}${d.bi ? fld('PRP', 'gp', 'Annual gross profit (₹)', { type: 'number', num: 1 }) + fld('PRP', 'months', 'Indemnity period', { opts: [[6, '6 months'], [12, '12 months'], [18, '18 months']], num: 1 }) : ''}${fld('PRP', 'ded', 'Deductible', { opts: [[100000, '₹1 lakh (standard)'], [500000, '₹5 lakh'], [1000000, '₹10 lakh']], num: 1 })}</div>
    <p class="hint">Fire and allied perils (STFI) are standard. A risk inspection is needed above ₹50 Cr; hazardous occupancies always go to an underwriter.</p></div>`;
}
ACT.locadd = () => { draft('PRP').inp.locs.push({ name: 'Nashik godown', city: 'Nashik', occ: 'Warehouse', prot: 'None', building: 20000000, pm: 0, stock: 40000000, ff: 0 }); render(); };
ACT.locchem = () => { draft('PRP').inp.locs.push({ name: 'Taloja unit', city: 'Navi Mumbai', occ: 'Chemical plant', prot: 'Hydrant', building: 220000000, pm: 300000000, stock: 100000000, ff: 0 }); render(); };
ACT.locdel = t => { draft('PRP').inp.locs.splice(+t.dataset.i, 1); render(); };

function universalForm(d) {
  const r = calc('UNI'); const s = d.sec;
  const row = (k, extra) => `<div class="card" style="box-shadow:none;padding:12px"><div class="row">${fld('UNI', 'sec.' + k + '.on', N.UNI_SEC[k][0], { check: 1 })}<span class="spacer"></span>${k === 'fire' ? '<span class="chip info">Mandatory</span>' : ''}</div>${s[k].on ? `<div class="form" style="margin-top:8px">${extra}</div>` : ''}</div>`;
  return `<div class="card"><h3>2 · Business</h3><div class="form">${fld('UNI', 'occ', 'Occupancy', { opts: ['Shop / showroom', 'Office', 'Warehouse'] })}</div></div>
  <div class="card"><h3>3 · Sections <span class="sub">${r.sections} selected · each section priced separately</span></h3><div class="grid" style="gap:10px">
    ${row('fire', fld('UNI', 'sec.fire.si', 'Building and contents sum insured (₹)', { type: 'number', num: 1 }))}
    ${row('burg', fld('UNI', 'sec.burg.si', 'Contents sum insured (₹)', { type: 'number', num: 1 }))}
    ${row('money', fld('UNI', 'sec.money.annual', 'Annual cash carried (₹)', { type: 'number', num: 1 }) + fld('UNI', 'sec.money.single', 'Single carry limit (₹)', { type: 'number', num: 1, hint: 'Above ₹10 lakh needs referral' }) + fld('UNI', 'sec.money.safe', 'Cash in safe (₹)', { type: 'number', num: 1 }))}
    ${row('glass', fld('UNI', 'sec.glass.si', 'Glass sum insured (₹)', { type: 'number', num: 1 }))}
    ${row('eei', fld('UNI', 'sec.eei.si', 'Equipment sum insured (₹)', { type: 'number', num: 1 }))}
    ${row('pl', fld('UNI', 'sec.pl.si', 'Liability limit (₹)', { type: 'number', num: 1 }))}
    ${row('fg', fld('UNI', 'sec.fg.count', 'Employees covered', { type: 'number', num: 1 }) + fld('UNI', 'sec.fg.limit', 'Limit per employee (₹)', { type: 'number', num: 1 }))}</div>
    <p class="hint">Three or more sections earn a 10% package discount. One consolidated schedule shows section-level and total premium.</p></div>`;
}

/* ---------------- save an immutable version ---------------- */
ACT.saveq = t => {
  const prod = t.dataset.p; const d = draft(prod); const r = calc(prod);
  let q = d.qid && S.quotes.find(x => x.id === d.qid);
  if (!q) { q = { id: 'QT-26-' + String(++S.seq).padStart(6, '0'), prod, customer: d.inp.cust.name, status: 'Draft', created: N.iso(N.TODAY), validTill: N.iso(N.addDays(N.TODAY, 15)), versions: [], agent: N.PEOPLE.agent.id, selected: null }; S.quotes.unshift(q); d.qid = q.id; }
  const v = D.makeVersion(q, d.inp, r, prod, d.reason, me().name); q.versions.push(v); q.customer = d.inp.cust.name; q.validTill = v.validTill;
  const c = log('Quote', `Saved ${q.id} v${v.v} (${prodOf(prod).name}) ${inr(r.total)} · reason: ${d.reason} · hash ${v.hash} · rule ${v.rule} · rating ${v.rating}`);
  if (v.uw === 'Referred') {
    q.status = 'Referred';
    const ref = { id: 'REF-26-' + String(320 + S.referrals.length).padStart(4, '0'), quote: q.id, v: v.v, prod, customer: q.customer, agent: myAgent().name, reasons: v.refer.slice(), premium: r.total, si: r.si || 0, created: Date.now(), slaH: prod === 'GMS' || prod === 'FLT' ? 48 : prod === 'PRP' ? 72 : 4, status: 'Open', evidence: [['Quote version ' + v.v + ' (' + v.hash + ')', true], ['Supporting documents', false]] };
    S.referrals.unshift(ref); S.work.unshift({ id: 'WI-26-' + String(7200 + S.work.length), type: 'UW referral', queue: 'uw', title: 'Referral decision', ref: ref.id, created: Date.now(), slaH: ref.slaH, paused: 0, status: 'Open', priority: 'High', assignee: 'Sanjay Rao', region: 'W', wait: { customer: 0, insurer: 0, third: 0 } });
    log('Underwriting', `Referral ${ref.id} raised for ${q.id} v${v.v}: ${ref.reasons.join('; ')}`, { cid: c }); notify(`Referral ${ref.id} sent to underwriting`);
  }
  render(); toast(`${q.id} saved as version ${v.v}${v.uw === 'Referred' ? ' and referred to underwriting' : ''}.`);
};

/* ---------------- select version → proposal → payment → issuance ---------------- */
function quoteOf(prod) { return S.quotes.find(x => x.id === draft(prod).qid); }
ACT.proposal = t => {
  const prod = t.dataset.p; const d = draft(prod); const q = quoteOf(prod); if (!q) return;
  if (q.selected !== q.versions.length) { q.selected = q.versions.length; log('Quote', `${q.id} v${q.selected} explicitly selected for proposal`); }
  const b = D.bindable(q, d.inp); if (!b.ok) { render(); return toast(b.why + '.'); }
  const v = q.versions.find(x => x.v === q.selected); const needsNominee = prod === 'MOT' ? d.inp.cpa : prod === 'HLT';
  openModal(`<h3>Proposal · ${esc(q.id)} v${v.v} · ${inr(v.premium)}</h3>
    <div class="flow"><span class="done">Selected version</span><i>›</i><span class="cur">Proposal & KYC</span><i>›</i><span>Payment</span><i>›</i><span>Issuance</span></div>
    <dl class="kv"><dt>Version hash</dt><dd>${esc(v.hash)}</dd><dt>Rule · rating · wording</dt><dd>${esc(v.rule)} · ${esc(v.rating)} · wording v${esc(v.wording)}</dd><dt>Valid till</dt><dd>${fmtD(v.validTill)}</dd><dt>Underwriting</dt><dd>${esc(q.uwDecision && q.uwDecision.v === v.v ? q.uwDecision.d + (q.uwDecision.load ? ' with ' + q.uwDecision.load + '% loading' : '') : v.uw)}</dd></dl>
    <div class="form"><div class="f"><label for="kyc">KYC method</label><select class="inp" id="kyc"><option>CKYC number</option><option>PAN + Aadhaar OTP</option><option>DigiLocker</option><option>Video KYC</option></select></div><div class="f"><label for="kycno">CKYC / PAN</label><input class="inp" id="kycno" value="${['FLT', 'GMS', 'PRP', 'UNI'].includes(prod) ? 'AAACA1234F' : 'ABCPS1234K'}"></div>
    ${needsNominee ? '<div class="f"><label for="nom">Nominee</label><input class="inp" id="nom" value="Sunita Sharma"></div>' : ''}</div>
    <label class="check"><input type="checkbox" id="decl" checked> Customer confirms the declarations and gives consent by OTP (evidence and time stamp stored).</label>
    <div class="box info small">Only masked KYC attributes and the provider reference are stored. ${prod === 'HLT' ? 'Health declarations are encrypted and visible only on a need-to-know basis.' : ''}</div>
    <div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn primary" data-act="paystep" data-p="${prod}">Verify KYC and create payment</button></div>`);
};
ACT.paystep = t => {
  const prod = t.dataset.p; const q = quoteOf(prod); const v = q.versions.find(x => x.v === q.selected);
  if (!S.pay[q.id] || S.pay[q.id].v !== v.v) { const pi = D.newIntent(q.id + ' v' + v.v, v.premium, 'UPI link'); S.pay[q.id] = { v: v.v, pi, kyc: true, key: 'ISS-' + q.id + '-v' + v.v, issue: null }; log('Payment', `Payment intent ${pi.id} created for ${q.id} v${v.v} (${inr(v.premium)}); KYC verified via CKYC (masked)`); }
  payConsole(prod);
};
function payConsole(prod, qid) {
  const q = qid ? S.quotes.find(x => x.id === qid) : quoteOf(prod); const P = S.pay[q.id]; const pi = P.pi; const v = q.versions.find(x => x.v === q.selected);
  const st = pi.state; const issued = S.issued[P.key];
  openModal(`<h3>Payment & issuance · ${inr(v.premium)}</h3>
    <div class="flow"><span class="done">Proposal & KYC</span><i>›</i><span class="${st === 'Success' ? 'done' : 'cur'}">Payment: ${esc(st)}</span><i>›</i><span class="${issued ? 'done' : P.issue ? 'alt' : st === 'Success' ? 'cur' : ''}">Issuance${P.issue && !issued ? ': ' + esc(P.issue) : ''}</span><i>›</i><span class="${issued ? 'done' : ''}">Policy</span></div>
    <dl class="kv"><dt>Payment intent</dt><dd>${esc(pi.id)} · ${esc(pi.method)} · ${inr(pi.amount)}</dd><dt>Issuance key</dt><dd>${esc(P.key)} (same key on every retry)</dd>${pi.receipt ? `<dt>Receipt</dt><dd>${esc(pi.receipt)}</dd>` : ''}${issued ? `<dt>Policy number</dt><dd>${esc(issued)}</dd>` : ''}</dl>
    ${st === 'Initiated' ? `<div class="grid g3">${[['UPI link', 'Sent by SMS and WhatsApp'], ['Card / net banking', 'Hosted page; card data never touches the portal'], ['Agent float', 'Debit FL-AG-0412'], ['Cheque', 'Issued after realisation'], ['NEFT (corporate)', 'Virtual account'], ['EMI on card', 'Above ₹10,000']].map((m, i) => `<label class="ptile" style="cursor:pointer"><span class="row"><input type="radio" name="pm" value="${esc(m[0])}" ${m[0] === pi.method ? 'checked' : ''}> <b>${esc(m[0])}</b></span><span>${esc(m[1])}</span></label>`).join('')}</div>` : ''}
    <div class="row">
      ${st === 'Initiated' ? `<button class="btn primary" data-act="pevent" data-p="${prod}" data-q="${esc(q.id)}" data-e="link">Send payment link</button>` : ''}
      ${st === 'Pending' ? `<button class="btn quiet" data-act="pevent" data-p="${prod}" data-q="${esc(q.id)}" data-e="browser">Customer returns: page says “success”</button><button class="btn primary" data-act="pevent" data-p="${prod}" data-q="${esc(q.id)}" data-e="webhook">Provider webhook: payment captured</button>` : ''}
      ${st === 'Success' ? `<button class="btn quiet" data-act="pevent" data-p="${prod}" data-q="${esc(q.id)}" data-e="dup">Replay the same webhook</button>` : ''}
      ${st === 'Success' && !issued ? `<button class="btn quiet" data-act="issue" data-p="${prod}" data-q="${esc(q.id)}" data-timeout="1">Request issuance (PAS times out)</button><button class="btn primary" data-act="issue" data-p="${prod}" data-q="${esc(q.id)}">${P.issue ? 'Retry issuance' : 'Request issuance'}</button>` : ''}
      <span class="spacer"></span>${issued ? `<a class="btn primary" href="#pol-${esc(issued)}" data-act="go" data-to="pol-${esc(issued)}">Open policy</a>` : '<button class="btn quiet" data-act="close">Close</button>'}</div>
    <div class="evlog" aria-label="Event log">${pi.events.concat(P.log || []).sort((a, b) => a.t - b.t).map(e => `<div><time>${hm(e.t)}</time><span>${esc(e.m)}</span></div>`).join('') || '<div><time>—</time><span>No events yet.</span></div>'}</div>
    <p class="hint">The browser return page is never proof of payment. Only a signed provider event moves the intent to Success; duplicates are ignored by idempotency key.</p>`);
}
ACT.pevent = t => {
  const prod = t.dataset.p; const q = S.quotes.find(x => x.id === t.dataset.q) || quoteOf(prod); const P = S.pay[q.id]; const pi = P.pi; const e = t.dataset.e;
  if (e === 'link') { const m = (document.querySelector('input[name="pm"]:checked') || {}).value; if (m) pi.method = m; D.applyEvent(pi, { type: 'link.sent' }); }
  if (e === 'browser') D.applyEvent(pi, { type: 'browser.return' });
  if (e === 'webhook') { D.applyEvent(pi, { type: 'webhook', signed: true, key: 'evt_' + pi.id, status: 'captured', amount: pi.amount }); if (pi.state === 'Success') { log('Payment', `Provider confirmed ${pi.id}; receipt ${pi.receipt} posted to BCP`); S.intents.unshift({ id: pi.id, ref: q.id, customer: q.customer, amount: pi.amount, method: pi.method, provider: 'Razorpay (demo)', providerRef: 'pay_' + D.hash(pi.id), state: 'Success', created: Date.now(), events: [] }); } }
  if (e === 'dup') { D.applyEvent(pi, { type: 'webhook', signed: true, key: 'evt_' + pi.id, status: 'captured', amount: pi.amount }); log('Payment', `Duplicate webhook for ${pi.id} ignored (idempotency)`); }
  payConsole(prod, q.id);
};
ACT.issue = t => {
  const prod = t.dataset.p; const d = draft(prod); const q = S.quotes.find(x => x.id === t.dataset.q) || quoteOf(prod); const P = S.pay[q.id]; const v = q.versions.find(x => x.v === q.selected);
  P.log = P.log || [];
  const r = D.requestIssue(S.issued, { key: P.key, q, pi: P.pi, kycOk: P.kyc });
  if (r.state === 'Blocked') { P.log.push({ t: Date.now(), m: 'Issuance blocked: ' + r.why }); return payConsole(prod, q.id); }
  if (r.replay) { P.log.push({ t: Date.now(), m: `Retry returned existing policy ${r.no}; no duplicate issued` }); return payConsole(prod, q.id); }
  if (t.dataset.timeout) { P.issue = 'Pending (PAS timeout)'; P.log.push({ t: Date.now(), m: `Issuance request ${P.key} sent; PAS did not answer in 30 s. Status unknown, safe to retry with the same key.` }); log('Policy', `Issuance timeout for ${q.id} v${v.v}; will retry with key ${P.key}`); S.work.unshift({ id: 'WI-26-' + String(7300 + S.work.length), type: 'Issuance failure', queue: 'ops', title: 'PAS issuance retry', ref: q.id, created: Date.now(), slaH: 2, paused: 0, status: 'Open', priority: 'High', assignee: 'Sunita Rao', region: 'W', wait: { customer: 0, insurer: 1, third: 0 } }); return payConsole(prod, q.id); }
  const code = { MOT: '1001', FLT: '1101', HLT: '2001', GMS: '2101', TRV: '3001', PRP: '4001', UNI: '4101' }[prod];
  const no = `PP-${code}-26-${String(++S.polSeq).padStart(8, '0')}-00`; const start = prod === 'TRV' ? d.inp.start : N.iso(N.addDays(N.TODAY, 1));
  const a = myAgent();
  const pol = { no, prod, customer: q.customer, premium: v.premium, start, end: prod === 'TRV' ? (d.inp.multi ? N.iso(N.addDays(new Date(start), 364)) : d.inp.end) : N.iso(N.addDays(N.addDays(N.TODAY, 1), 364 * (prod === 'HLT' ? +d.inp.tenure : 1))), payStatus: 'Received', mode: P.pi.method, ncb: prod === 'MOT' ? N.rateMotor(d.inp).ncb : null, instalments: prod === 'GMS' ? d.inp.instal : 'Single', agent: a.id, quote: q.id + ' v' + v.v, version: { hash: v.hash, rule: v.rule, rating: v.rating, wording: v.wording }, receipt: P.pi.receipt, payRef: P.pi.id, snapshot: { agent: a.id, branch: a.branch, sm: a.sm, region: a.region }, endorsements: [], issuedAt: Date.now() };
  S.issued[P.key] = no; S.policies.unshift(pol); q.status = 'Converted'; a.mtd += Math.round(v.premium / 1.18); a.policies += 1;
  const basis = Math.round(v.premium / 1.18); S.comm.unshift({ id: 'CL-26-' + String(60300 + S.comm.length), policy: no, agent: a.id, agentName: a.name, prod, basis, rate: N.rateOf(prod), amount: Math.round(basis * N.rateOf(prod) / 100), tds: 2, rule: N.COMM_VER[prod], period: N.iso(N.TODAY).slice(0, 7), state: 'Accrued', snapshot: { branch: a.branch, sm: a.sm, region: a.region }, links: [] });
  if (!S.custs.find(c => c.name === q.customer)) S.custs.unshift({ id: 'C-' + (31000 + S.custs.length), name: q.customer, type: ['FLT', 'GMS', 'PRP', 'UNI'].includes(prod) ? 'SME / corporate' : 'Individual', city: 'Pune', region: 'W', agent: a.id, mobile: '9•••••••' + String(d.inp.cust.mobile).slice(-3), pan: 'XXXXX' + String(D.hash(q.customer)).slice(0, 4) + 'X', ckyc: 'CKYC ••••' + String(D.hash(no)).slice(0, 4), since: N.iso(N.TODAY), consent: { service: true, marketing: false, whatsapp: true, partner: false } });
  P.issue = 'Issued'; P.log.push({ t: Date.now(), m: `PAS issued ${no}; documents (schedule, certificate, receipt, tax invoice) retrieved` });
  log('Policy', `Issued ${no} from ${q.id} v${v.v} (key ${P.key}); hierarchy snapshot ${a.branch}/${a.sm}; commission line accrued under ${N.COMM_VER[prod]}`); notify(`Policy ${no} issued for ${q.customer}`);
  delete S.draft[prod]; payConsole(prod, q.id); setTimeout(() => toast(`Policy ${no} issued.`), 30);
};

/* ---------------- quotes list & version compare ---------------- */
APP.screens.quotes = () => {
  const list = S.quotes; const st = S.ui.qst || 'All';
  const shown = list.filter(q => st === 'All' || q.status === st);
  return `<div class="phead"><div><span class="crumb">${S.role === 'agent' ? 'My work' : 'Read only'}</span><h1>Quotes & versions</h1><p>Every save is an immutable version with its inputs, rule version and rating reference. Compare versions, then select the one the customer accepts.</p></div>${S.role === 'agent' ? '<div class="acts"><a class="btn primary" href="#quote">Create quote</a></div>' : ''}</div>
  <div class="seg" role="group">${['All', 'Draft', 'Shared', 'Referred', 'Accepted', 'Converted', 'Expired'].map(s => `<button data-act="qfilter" data-s="${s}" aria-pressed="${st === s}">${s} (${s === 'All' ? list.length : list.filter(q => q.status === s).length})</button>`).join('')}</div>
  <div class="card"><div class="scroll"><table class="t"><thead><tr><th>Quote</th><th>Customer</th><th>Product</th><th>Versions</th><th class="r">Latest premium</th><th>Valid till</th><th>Status</th></tr></thead><tbody>
    ${shown.map(q => { const v = q.versions[q.versions.length - 1]; return `<tr class="click" data-act="go" data-to="qv-${esc(q.id)}"><td><b>${esc(q.id)}</b><br><span class="muted small">${fmtD(q.created)}</span></td><td>${esc(q.customer)}</td><td>${esc(prodOf(q.prod).name)}</td><td>${q.versions.map(x => `<span class="chip ${x.v === q.selected ? 'brand' : ''}">v${x.v}</span>`).join(' ')}</td><td class="r">${inr(v.premium)}</td><td>${daysTo(q.validTill) < 0 ? '<span class="chip bad">expired</span>' : fmtD(q.validTill)}</td><td><span class="chip ${{ Draft: '', Shared: 'info', Referred: 'warn', Accepted: 'ok', Converted: 'brand', Expired: 'bad' }[q.status]}">${q.status}</span></td></tr>`; }).join('')}</tbody></table></div></div>`;
};
ACT.qfilter = t => { S.ui.qst = t.dataset.s; render(); };
function flat(o, pre = '', out = {}) { if (o == null) return out; Object.entries(o).forEach(([k, v]) => { const key = pre ? pre + '.' + k : k; if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, key, out); else if (Array.isArray(v)) out[key] = v.length + ' items: ' + v.map(x => Array.isArray(x) ? x[0] : typeof x === 'object' ? Object.values(x).slice(0, 2).join(' ') : x).join(', ').slice(0, 80); else out[key] = v; }); return out; }
APP.screens.qv = id => {
  const q = S.quotes.find(x => x.id === id); if (!q) return '<div class="box bad">Quote not found.</div>';
  const vs = q.versions; const a = +(S.ui.cmpA || Math.max(1, vs.length - 1)), b = +(S.ui.cmpB || vs.length); const A = vs.find(v => v.v === a) || vs[0], B = vs.find(v => v.v === b) || vs[vs.length - 1];
  const fa = flat(A.inputs), fb = flat(B.inputs); const keys = [...new Set([...Object.keys(fa), ...Object.keys(fb)])];
  const la = Object.fromEntries((A.lines || []).map(l => [l[0], l[1]])), lb = Object.fromEntries((B.lines || []).map(l => [l[0], l[1]])); const lk = [...new Set([...Object.keys(la), ...Object.keys(lb)])];
  const ref = S.referrals.find(r => r.quote === q.id);
  return `<div class="phead"><div><span class="crumb"><a class="link" href="#quotes">Quotes</a> / ${esc(q.id)}</span><h1>${esc(q.customer)} · ${esc(prodOf(q.prod).name)}</h1><p>Created ${fmtD(q.created)} · valid till ${fmtD(q.validTill)} · status <b>${q.status}</b>${q.selected ? ' · selected v' + q.selected : ''}</p></div>
    ${S.role === 'agent' ? `<div class="acts"><button class="btn ghost" data-act="share" data-id="${esc(q.id)}">Share with customer</button></div>` : ''}</div>
  ${ref ? `<div class="box ${ref.status === 'Open' ? 'warn' : ref.decision === 'Declined' ? 'bad' : 'ok'}">Referral <b>${esc(ref.id)}</b>: ${esc(ref.status === 'Open' ? 'waiting for underwriter' : ref.decision + (ref.load ? ' with ' + ref.load + '% loading' : '') + ' · ' + (ref.rationale || ''))}</div>` : ''}
  <div class="card"><h3>Versions <span class="sub">immutable · ${vs.length} saved</span></h3><div class="scroll"><table class="t"><thead><tr><th>Version</th><th>Saved</th><th>By · reason</th><th>Hash · rule · rating</th><th>Underwriting</th><th class="r">Premium</th><th></th></tr></thead><tbody>${vs.map(v => `<tr><td><b>v${v.v}</b>${v.v === q.selected ? ' <span class="chip brand">selected</span>' : ''}${v.predecessor ? `<br><span class="muted small">from v${v.predecessor}</span>` : ''}</td><td>${fmtT(v.at)}</td><td>${esc(v.by || '—')}<br><span class="muted small">${esc(v.reason || v.note)}</span></td><td class="small">${esc(v.hash || '—')}<br><span class="muted">${esc(v.rule || 'legacy')} · ${esc(v.rating || '—')}</span></td><td>${v.uw ? `<span class="chip ${v.uw === 'Referred' && !(q.uwDecision && q.uwDecision.v >= v.v) ? 'warn' : 'ok'}">${esc(v.uw)}</span>${v.uw === 'Referred' && q.uwDecision ? `<br><span class="muted small">Decision: ${esc(q.uwDecision.d)}${q.uwDecision.load ? ' with ' + q.uwDecision.load + '% loading (v' + q.uwDecision.v + ')' : ''}</span>` : ''}` : '—'}</td><td class="r">${inr(v.premium)}</td><td>${S.role === 'agent' && v.inputs && q.status !== 'Converted' ? `<button class="btn sm ghost" data-act="usev" data-id="${esc(q.id)}" data-v="${v.v}">Use v${v.v}</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>
  ${vs.length > 1 ? `<div class="card"><h3>Compare side by side <span class="sub"><select class="inp" style="width:auto;min-height:0;padding:4px 8px" data-chg="cmpA" aria-label="First version">${vs.map(v => `<option value="${v.v}" ${v.v === A.v ? 'selected' : ''}>v${v.v}</option>`).join('')}</select> vs <select class="inp" style="width:auto;min-height:0;padding:4px 8px" data-chg="cmpB" aria-label="Second version">${vs.map(v => `<option value="${v.v}" ${v.v === B.v ? 'selected' : ''}>v${v.v}</option>`).join('')}</select></span></h3>
    ${A.inputs && B.inputs ? `<div class="scroll"><table class="t diff"><thead><tr><th>Risk input</th><th>v${A.v}</th><th>v${B.v}</th></tr></thead><tbody>${keys.filter(k => String(fa[k]) !== String(fb[k])).map(k => `<tr><td>${esc(k)}</td><td>${esc(fa[k])}</td><td class="chg">${esc(fb[k])}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Same inputs.</td></tr>'}</tbody></table></div>` : '<p class="muted small">Seeded versions have no stored inputs; compare premium only.</p>'}
    <div class="scroll" style="margin-top:10px"><table class="t diff"><thead><tr><th>Premium component</th><th class="r">v${A.v}</th><th class="r">v${B.v}</th></tr></thead><tbody>${lk.map(k => `<tr><td>${esc(k)}</td><td class="r">${la[k] != null ? inr(la[k]) : '—'}</td><td class="r ${la[k] !== lb[k] ? 'chg' : ''}">${lb[k] != null ? inr(lb[k]) : '—'}</td></tr>`).join('')}<tr class="total"><td>Total payable</td><td class="r">${inr(A.premium)}</td><td class="r">${inr(B.premium)}</td></tr></tbody></table></div></div>` : ''}`;
};
ACT.cmpA = t => { S.ui.cmpA = t.value; render(); };
ACT.cmpB = t => { S.ui.cmpB = t.value; render(); };
ACT.usev = t => { const q = S.quotes.find(x => x.id === t.dataset.id); const v = q.versions.find(x => x.v === +t.dataset.v); S.draft[q.prod] = { inp: JSON.parse(JSON.stringify(v.inputs)), qid: q.id, reason: 'Customer request' }; q.selected = v.v; log('Quote', `${q.id} v${v.v} explicitly selected; inputs restored for proposal`); go('q-' + q.prod); };
ACT.share = t => { const q = S.quotes.find(x => x.id === t.dataset.id); const c = S.custs.find(x => x.name === q.customer); const wa = !c || D.canSend(c, 'whatsapp'); if (q.status === 'Draft') q.status = 'Shared'; log('Quote', `Shared ${q.id} v${q.versions.length} with ${q.customer} by ${wa ? 'WhatsApp and email' : 'email only (no WhatsApp consent)'}; link expires in 15 days`); openModal(`<h3>Shared with ${esc(q.customer)}</h3><div class="box brand">“Your quote ${esc(q.id)} is ${inr(q.versions[q.versions.length - 1].premium)}. View and pay securely: insure360.example/q/${esc(q.id.slice(-6))} (valid 15 days).”</div><p class="muted small">Channel: ${wa ? 'WhatsApp and email' : 'email only; the customer has not consented to WhatsApp'}. The link expires and every download is logged.</p><div class="row"><span class="spacer"></span><button class="btn primary" data-act="close">Done</button></div>`); };
ACT.renew = t => { const p = S.policies.find(x => x.no === t.dataset.no); const d = draft(p.prod); d.inp.cust.name = p.customer; d.qid = null; if (p.prod === 'MOT' && p.ncb != null) d.inp.prevNcb = p.ncb; log('Quote', 'Renewal quote started for ' + p.no); go('q-' + p.prod); };

/* ---------------- policies & renewals ---------------- */
APP.screens.policies = () => {
  const tab = S.ui.ptab || 'due'; const P = S.policies;
  const sets = { due: P.filter(p => daysTo(p.end) >= 0 && daysTo(p.end) <= 30), force: P.filter(p => daysTo(p.end) >= 0 && p.status !== 'Cancelled'), pend: P.filter(p => p.payStatus !== 'Received'), lapsed: P.filter(p => daysTo(p.end) < 0 || p.status === 'Cancelled') };
  const rows = sets[tab].slice().sort((a, b) => tab === 'due' ? daysTo(a.end) - daysTo(b.end) : 0);
  return `<div class="phead"><div><span class="crumb">Servicing</span><h1>Policies & renewals</h1><p>Renewal workbench, unpaid premiums, instalments and lapsed policies. Open a policy for its 360° view, endorsements, cancellation and service requests.</p></div></div>
  <div class="grid g4">${kpiTile('In force', sets.force.length, inr(sum(sets.force, 'premium')) + ' premium')}${kpiTile('Renewals in 30 days', sets.due.length, inr(sum(sets.due, 'premium')) + ' to retain', '', 'Renewal retention')}${kpiTile('Payment pending', sets.pend.length, inr(sum(sets.pend, 'premium')), '', 'Premium collection rate')}${kpiTile('Lapsed / cancelled', sets.lapsed.length, 'Win-back list with reason codes')}</div>
  <div class="tabs" role="tablist">${[['due', 'Renewals due'], ['force', 'In force'], ['pend', 'Payment pending'], ['lapsed', 'Expired / cancelled']].map(x => `<button role="tab" aria-selected="${tab === x[0]}" data-act="ptab" data-t="${x[0]}">${x[1]} (${sets[x[0]].length})</button>`).join('')}</div>
  <div class="card"><div class="scroll"><table class="t"><thead><tr><th>Policy</th><th>Customer</th><th>Product</th><th>Period</th><th class="r">Premium</th><th>Payment</th><th></th></tr></thead><tbody>
  ${rows.map(p => `<tr><td><a class="link" href="#pol-${esc(p.no)}"><b>${esc(p.no)}</b></a>${p.quote ? `<br><span class="muted small">from ${esc(p.quote)}</span>` : ''}</td><td>${esc(p.customer)}</td><td>${esc(prodOf(p.prod).name)}</td><td>${fmtD(p.start)} – ${fmtD(p.end)}<br>${p.status === 'Cancelled' ? '<span class="chip bad">cancelled</span>' : daysTo(p.end) >= 0 && daysTo(p.end) <= 30 ? `<span class="chip ${daysTo(p.end) <= 7 ? 'bad' : 'warn'}">renews in ${daysTo(p.end)} d</span>` : daysTo(p.end) < 0 ? '<span class="chip bad">expired</span>' : ''}</td><td class="r">${inr(p.premium)}</td><td><span class="chip ${p.payStatus === 'Received' ? 'ok' : 'warn'}">${esc(p.payStatus)}</span><br><span class="muted small">${esc(p.mode)}</span></td>
    <td>${S.role === 'agent' ? (p.payStatus !== 'Received' ? `<button class="btn sm ghost" data-act="paylink" data-no="${esc(p.no)}">Send payment link</button>` : daysTo(p.end) <= 30 && p.status !== 'Cancelled' ? `<button class="btn sm ghost" data-act="renew" data-no="${esc(p.no)}">Renewal quote</button>` : '') : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Nothing here.</td></tr>'}</tbody></table></div></div>`;
};
ACT.ptab = t => { S.ui.ptab = t.dataset.t; render(); };
ACT.paylink = t => { log('Payment', 'Payment link resent for ' + t.dataset.no); toast('Payment link sent. The policy changes to paid only on provider confirmation.'); render(); };

/* ---------------- agent collections ---------------- */
APP.screens.payments = () => {
  const P = S.intents; const ok = P.filter(p => p.state === 'Success');
  const byMode = {}; ok.forEach(p => byMode[p.method] = (byMode[p.method] || 0) + p.amount);
  return `<div class="phead"><div><span class="crumb">Money</span><h1>Collections</h1><p>Payment intents for your customers. A payment counts only after the provider confirms it; browser messages are ignored.</p></div></div>
  <div class="grid g4">${kpiTile('Confirmed', inr(sum(ok, 'amount')), ok.length + ' payments', '', 'Premium collection rate')}${kpiTile('Pending', P.filter(p => p.state === 'Pending').length, inr(sum(P.filter(p => p.state === 'Pending'), 'amount')))}${kpiTile('Exceptions', S.recon.filter(r => r.status === 'Open').length, 'With Finance for reconciliation')}${kpiTile('Float balance', inr(62000), 'FL-AG-0412')}</div>
  <div class="grid g2"><div class="card"><h3>Confirmed by method</h3>${CH.donut(Object.entries(byMode).map(([k, v], i) => ({ l: k, v, c: ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'][i % 5] })), { center1: 'Collected', center2: lakh(sum(ok, 'amount')) })}</div>
    <div class="card"><h3>Payment states</h3><div class="flow">${N.PAY_STATES.map(s => `<span class="${['Success'].includes(s) ? 'done' : ['Failed', 'Reconciliation exception', 'Reversed'].includes(s) ? 'alt' : ''}">${esc(s)} · ${P.filter(p => p.state === s).length}</span>`).join('')}</div><p class="hint">Card numbers and CVV never enter INSURE360; the hosted payment page returns a token and a provider reference.</p></div></div>
  <div class="card"><h3>Payment intents</h3><div class="scroll"><table class="t"><thead><tr><th>Intent</th><th>Reference</th><th>Customer</th><th>Method</th><th class="r">Amount</th><th>State</th></tr></thead><tbody>${P.slice(0, 20).map(p => `<tr><td>${esc(p.id)}<br><span class="muted small">${esc(p.providerRef || '')}</span></td><td>${esc(p.ref)}</td><td>${esc(p.customer)}</td><td>${esc(p.method)}</td><td class="r">${inr(p.amount)}</td><td><span class="chip ${p.state === 'Success' ? 'ok' : p.state === 'Pending' ? 'warn' : 'bad'}">${esc(p.state)}</span></td></tr>`).join('')}</tbody></table></div></div>`;
};

/* ---------------- earnings / commission (role-aware) ---------------- */
APP.screens.commission = () => {
  if (S.role === 'agent') {
    const L = S.comm.filter(c => c.agent === N.PEOPLE.agent.id); const by = s => sum(L.filter(c => c.state === s), 'amount');
    return `<div class="phead"><div><span class="crumb">Earnings</span><h1>My earnings</h1><p>Commission line by line, with the rule version and calculation. Commission is earned on premium received and becomes payable after month close and finance approval.</p></div></div>
    <div class="grid g4">${kpiTile('Earned / accrued', inr(by('Earned') + by('Accrued')), 'not yet approved')}${kpiTile('Approved / payable', inr(by('Approved') + by('Payable')), 'next payout on the 10th')}${kpiTile('Paid this year', inr(by('Paid')), 'TDS 2% deducted at payout')}${kpiTile('Withheld / clawed back', inr(by('Withheld') + by('Clawed back')), 'see dispute and reversal lines')}</div>
    <div class="card"><h3>Commission statement</h3><div class="scroll"><table class="t"><thead><tr><th>Line</th><th>Policy</th><th>Product</th><th class="r">Basis</th><th class="r">Rate</th><th class="r">Amount</th><th>Rule</th><th>State</th><th></th></tr></thead><tbody>${L.map(c => `<tr><td>${esc(c.id)}${c.links.length ? `<br><span class="muted small">linked ${esc(c.links.join(', '))}</span>` : ''}</td><td>${esc(c.policy)}</td><td>${esc(prodOf(c.prod).name)}</td><td class="r">${inr(c.basis)}</td><td class="r">${c.rate}%</td><td class="r">${inr(c.amount)}</td><td class="small">${esc(c.rule)}</td><td><span class="chip ${commChip(c.state)}">${esc(c.state)}</span></td><td><button class="btn sm quiet" data-act="ctrace" data-id="${esc(c.id)}">Trace</button>${['Accrued', 'Approved', 'Payable'].includes(c.state) ? ` <button class="btn sm ghost" data-act="dispute" data-id="${esc(c.id)}">Dispute</button>` : ''}</td></tr>`).join('')}</tbody></table></div><p class="tbl-note">GST on commission is paid by the insurer under reverse charge. A manager receives a share only if the distribution agreement says so.</p></div>
    <div class="card"><h3>${I.trophy} Incentive campaigns</h3><div class="grid g3">${S.contests.map(c => `<div><b>${esc(c.name)}</b><div class="muted small">${esc(c.rule)} · ${esc(c.reward)}</div>${CH.progress(c.metric === 'motorPolicies' ? Math.round(myAgent().policies * myAgent().mix.MOT) : c.metric === 'healthGwp' ? 315000 : 0, c.goal)}<span class="hint">Cancelled or reversed business is excluded before payout.</span></div>`).join('')}</div></div>`;
  }
  const ag = scopeAgents(); const groupBy = S.role === 'nh' || S.role === 'fin' ? 'region' : S.role === 'rh' ? 'branch' : 'name';
  const g = {}; ag.forEach(a => { const k = groupBy === 'region' ? regionOf(a.region).name : a[groupBy]; g[k] = g[k] || { gwp: 0, comm: 0, n: 0 }; g[k].gwp += a.ytd; g[k].comm += a.ytd * (0.095 + a.mix.HLT * 0.06 + a.mix.TRV * 0.05); g[k].n++; });
  const tg = sum(Object.values(g), 'gwp'), tc = sum(Object.values(g), 'comm');
  return `<div class="phead"><div><span class="crumb">${S.role === 'nh' || S.role === 'fin' ? 'Control centre' : 'Team'}</span><h1>${S.role === 'nh' || S.role === 'fin' ? 'Commission & EoM' : 'Team commission & incentives'}</h1><p>Year to date. Commission follows the board-approved commission policy within the expenses-of-management (EoM) limit. No automatic manager override.</p></div></div>
  <div class="grid g4">${kpiTile('GWP year to date', lakh(tg), ag.length + ' agents', '', 'Gross written premium (GWP)')}${kpiTile('Commission year to date', lakh(tc), 'earned, payable and paid')}${kpiTile('Commission as % of GWP', pct(tc / tg * 100, 1), `<span class="chip ${tc / tg <= 0.12 ? 'ok' : 'warn'}">board policy ≤ 12% (illustrative)</span>`, '', 'Commission as % of GWP')}${kpiTile('Incentives paid', lakh(tg * 0.004), 'campaigns, reconciled')}</div>
  <div class="card"><h3>By ${groupBy === 'name' ? 'agent' : groupBy}</h3><div class="scroll"><table class="t"><thead><tr><th>${groupBy === 'name' ? 'Agent' : groupBy === 'branch' ? 'Branch' : 'Region'}</th><th class="r">GWP YTD</th><th class="r">Commission</th><th class="r">% of GWP</th></tr></thead><tbody>${Object.entries(g).sort((a, b) => b[1].gwp - a[1].gwp).map(([k, v]) => `<tr><td><b>${esc(k)}</b>${groupBy !== 'name' ? ` <span class="muted small">${v.n} agents</span>` : ''}</td><td class="r">${lakh(v.gwp)}</td><td class="r">${lakh(v.comm)}</td><td class="r">${pct(v.comm / v.gwp * 100, 1)}</td></tr>`).join('')}</tbody></table></div></div>`;
};
const commChip = s => ({ Paid: 'ok', Payable: 'info', Approved: 'info', Accrued: '', Earned: '', Withheld: 'warn', Reversed: 'bad', 'Clawed back': 'bad' })[s] || '';
ACT.ctrace = t => { const c = S.comm.find(x => x.id === t.dataset.id); const re = D.calcCommission(c); openModal(`<h3>Calculation trace · ${esc(c.id)}</h3><dl class="kv"><dt>Source transaction</dt><dd>${esc(c.policy)} (premium received)</dd><dt>Basis</dt><dd>${inr(c.basis)} premium excluding GST</dd><dt>Rule version</dt><dd>${esc(c.rule)} · ${esc(prodOf(c.prod).name)} · ${c.rate}%</dd><dt>Calculation</dt><dd>${inr(c.basis)} × ${c.rate}% = ${inr(re)} ${re === c.amount ? '<span class="chip ok">matches ledger</span>' : '<span class="chip bad">differs</span>'}</dd><dt>Hierarchy at transaction</dt><dd>${esc(c.snapshot.branch)} · ${esc(c.snapshot.sm)} · ${esc(regionOf(c.snapshot.region).name)}</dd><dt>State</dt><dd>${esc(c.state)}${c.note ? ' · ' + esc(c.note) : ''}</dd><dt>Tax at payout</dt><dd>TDS ${c.tds}% (Section 194D); GST under reverse charge</dd></dl><div class="row"><span class="spacer"></span><button class="btn primary" data-act="close">Close</button></div>`); };
ACT.dispute = t => { const c = S.comm.find(x => x.id === t.dataset.id); openModal(`<h3>Dispute ${esc(c.id)}</h3><div class="f"><label for="dreason">What is wrong?</label><textarea class="inp" id="dreason">Rate should be 15% on own damage, not the blended rate.</textarea></div><p class="hint">The line is withheld from payout until Finance resolves it. A correction is a new linked entry; the original line is never edited.</p><div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn primary" data-act="dispgo" data-id="${esc(c.id)}">Raise dispute</button></div>`); };
ACT.dispgo = t => { const c = S.comm.find(x => x.id === t.dataset.id); const r = field('dreason'); if (!r.trim()) return toast('Give a reason.'); c.state = 'Withheld'; c.note = 'Disputed: ' + r; S.work.unshift({ id: 'WI-26-' + String(7400 + S.work.length), type: 'Commission dispute', queue: 'fin', title: 'Resolve agent dispute', ref: c.id, created: Date.now(), slaH: 120, paused: 0, status: 'Open', priority: 'Normal', assignee: 'Arjun Gupta', region: 'W', wait: { customer: 0, insurer: 0, third: 0 } }); log('Commission', `Dispute raised on ${c.id}: ${r}`); closeModal(); toast('Dispute raised; line withheld until Finance resolves it.'); };

/* ---------------- licence, authority and profile ---------------- */
APP.screens.profile = () => {
  const a = myAgent(); const rg = regionOf(a.region);
  return `<div class="phead"><div><span class="crumb">My profile</span><h1>${esc(a.name)}</h1><p>${esc(a.type)} · ${esc(a.id)} · ${esc(a.channel)} · ${esc(a.branch)} branch</p></div></div>
  <div class="flow">${N.STAGES.map((s, i) => `${i ? '<i>›</i>' : ''}<span class="${i < 7 ? 'done' : a.status === 'Active' ? 'cur' : 'alt'}">${esc(s)}</span>`).join('')}</div>
  <div class="grid g3">
    <div class="card"><h3>${I.id} Licence and status</h3><dl class="kv"><dt>Status</dt><dd><span class="chip ${a.status === 'Active' ? 'ok' : 'bad'}">${esc(a.status)}</span></dd><dt>Licence</dt><dd>${esc(a.licenceNo)}</dd><dt>Valid till</dt><dd>${fmtD(a.licenceExpiry)}</dd><dt>Training</dt><dd>${a.trainingDone} of ${a.training} hours</dd></dl>${CH.progress(a.trainingDone, a.training)}</div>
    <div class="card"><h3>${I.shield} Product authority</h3>${N.PRODUCTS.map(p => { const ok = a.products.includes(p.id); return `<div class="row" style="justify-content:space-between;padding:4px 0"><span>${esc(p.name)}</span><span class="chip ${ok ? 'ok' : 'bad'}">${ok ? 'Authorised' : 'Not authorised'}</span></div>`; }).join('')}</div>
    <div class="card"><h3>${I.tree} Reporting line</h3><div class="tl"><div><time>India Head</time><span>${esc(N.PEOPLE.nh.name)}</span></div><div><time>Regional Head</time><span>${esc(rg.head)} · ${esc(rg.name)}</span></div><div><time>Branch manager</time><span>${esc(a.sm)} · ${esc(a.branch)}</span></div><div><time>Agent</time><span><b>${esc(a.name)}</b></span></div></div><p class="hint">Changes to your profile’s bank account need verification and a cooling-off period before payouts use it.</p></div>
  </div>`;
};
