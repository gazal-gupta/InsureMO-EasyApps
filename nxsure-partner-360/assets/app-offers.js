/* INSURE360 — campaigns and offers for motor, health and travel.
   Offers are configuration owned by pricing: authored by Finance or the Configuration Admin, approved by the India Head,
   limited by guardrails in the Configuration studio. An agent can only pick an eligible live offer at quote time; the
   discount is its own premium line, flows into commission, and is counted against the offer budget. */
'use strict';

const OFR = {
  PRODS: ['MOT', 'HLT', 'TRV'], CHANNELS: ['Individual agency', 'POSP', 'Motor dealer (MISP)'],
  used: (st, o) => (o.carried ? o.carried.disc : 0) + sum(st.policies.filter(p => p.offer && p.offer.id === o.id), p => p.offer.disc),
  state(o, st, today = N.TODAY) {
    if (o.status !== 'Approved') return o.status; const t = N.iso(today);
    if (t < o.from) return 'Scheduled'; if (t > o.to) return 'Ended';
    return OFR.used(st, o) >= o.budget ? 'Budget used' : 'Live';
  },
  check(cfg, o) {
    const e = []; const G = cfg.offers;
    if (!(o.name || '').trim()) e.push('Name is required');
    if (!o.prods.length) e.push('Choose at least one product');
    o.prods.forEach(p => { if (!OFR.PRODS.includes(p)) e.push(`${p} is not eligible for offers (fleet and group are priced by negotiation)`); else if (o.pct > G.maxPct[p]) e.push(`${prodOf(p).name}: ${o.pct}% is above the ${G.maxPct[p]}% guardrail`); });
    if (!(o.pct > 0)) e.push('Discount % must be more than zero');
    if (!(o.cap > 0)) e.push('Cap per policy must be more than zero');
    if (!o.from || !o.to || o.to < o.from) e.push('End date must be on or after the start date');
    else if (Math.round((new Date(o.to) - new Date(o.from)) / 864e5) + 1 > G.maxDays) e.push(`Offer window is longer than ${G.maxDays} days`);
    if (!(o.budget > 0)) e.push('Budget must be more than zero');
    if (!o.channels.length) e.push('Choose at least one channel');
    return e;
  },
  /* the discount for a quote result: motor on own damage only, health and travel on net premium */
  preview(cfg, res, prod, o) { const base = prod === 'MOT' ? res.od : res.net; if (!(base > 0)) return { base: 0, disc: 0 }; return { base, disc: Math.min(Math.round(base * o.pct / 100), o.cap) }; },
  eligible(st, o, ctx) {
    if (!o) return { ok: false, why: 'Offer not found' };
    const s = OFR.state(o, st); if (s !== 'Live') return { ok: false, why: `Offer is ${s.toLowerCase()}` };
    if (!o.prods.includes(ctx.prod)) return { ok: false, why: 'Not valid for this product' };
    if (!o.channels.includes(ctx.channel)) return { ok: false, why: `Not for the ${ctx.channel} channel` };
    if (o.regions !== 'ALL' && !o.regions.includes(ctx.region)) return { ok: false, why: 'Not valid in this region' };
    if (o.biz !== 'both' && o.biz !== (ctx.biz || 'new')) return { ok: false, why: o.biz === 'renewal' ? 'Renewals only' : 'New business only' };
    if (!(ctx.base > 0)) return { ok: false, why: ctx.prod === 'MOT' ? 'No own-damage premium to discount (third-party premium is never discounted)' : 'No premium to discount' };
    if (ctx.base < (o.minPrem || 0)) return { ok: false, why: `Premium is below the minimum ${inr(o.minPrem)}` };
    if (OFR.used(st, o) + (ctx.disc || 0) > o.budget) return { ok: false, why: 'Offer budget would be exceeded' };
    return { ok: true };
  },
  apply(cfg, res, prod, o) {
    const { base, disc } = OFR.preview(cfg, res, prod, o); const net = res.net - disc; const gst = res.net ? res.gst * (net / res.net) : 0;
    const commission = prod === 'MOT' ? (res.od - disc) * 0.15 + res.tp * 0.025 : res.commission * (net / res.net);
    const out = { ...res, lines: res.lines.concat([[`Offer · ${o.name} (${o.pct}%${disc >= o.cap ? ', capped' : ''})`, -disc]]), net, gst, total: Math.round(net + gst), commission };
    if (res.perYear) out.perYear = Math.round(res.perYear * (net / res.net));
    out.offer = { id: o.id, name: o.name, pct: o.pct, disc, base, commissionLost: Math.round(res.commission - commission), totalBefore: res.total };
    return out;
  },
  approve(st, id, by) { const o = (st.offers || []).find(x => x.id === id); if (!o || o.status !== 'Pending approval') return { ok: false, why: 'Nothing is waiting for approval' }; if (o.maker === by) return { ok: false, why: 'The author of an offer cannot approve it' }; o.status = 'Approved'; o.checker = by; return { ok: true }; },
  perf(st, o) { const P = st.policies.filter(p => p.offer && p.offer.id === o.id); const c = o.carried || { n: 0, prem: 0, disc: 0 }; const disc = sum(P, p => p.offer.disc) + c.disc; const prem = sum(P, 'premium') + c.prem; return { n: P.length + c.n, prem, disc, gross: prem + disc, lost: sum(P, p => Math.round(p.offer.disc / 1.18 * N.rateOf(p.prod) / 100)) + Math.round(c.disc / 1.18 * N.rateOf(o.prods[0]) / 100) }; }
};

/* ---------------- seed ---------------- */
function OFF() {
  if (S.offers) return S.offers; const t = N.TODAY; const d = n => N.iso(N.addDays(t, n)); const ALL = OFR.CHANNELS;
  S.offers = [
    { id: 'OF-26-YEM', name: 'Year-End Motor Renewals', kind: 'Campaign', prods: ['MOT'], pct: 8, cap: 2500, from: d(-3), to: d(24), budget: 300000, channels: ALL, regions: 'ALL', biz: 'renewal', minPrem: 0, status: 'Approved', maker: 'Arjun Gupta', checker: 'Vikram Singh', carried: { n: 96, prem: 1650000, disc: 118000 } },
    { id: 'OF-26-NYT', name: 'New Year Travel Fest', kind: 'Festival', prods: ['TRV'], pct: 12, cap: 2500, from: d(-6), to: d(39), budget: 60000, channels: ['Individual agency', 'POSP'], regions: 'ALL', biz: 'both', minPrem: 0, status: 'Approved', maker: 'Nikhil Shah', checker: 'Vikram Singh', carried: { n: 88, prem: 205000, disc: 38000 } },
    { id: 'OF-26-FHF', name: 'Family Health Fest', kind: 'Festival', prods: ['HLT'], pct: 5, cap: 3000, from: d(-2), to: d(30), budget: 100000, channels: ['Individual agency', 'POSP'], regions: ['W', 'S'], biz: 'both', minPrem: 15000, status: 'Approved', maker: 'Arjun Gupta', checker: 'Vikram Singh', carried: { n: 22, prem: 660000, disc: 33000 } },
    { id: 'OF-26-DIW', name: 'Diwali Motor Care', kind: 'Festival', prods: ['MOT'], pct: 10, cap: 3000, from: d(-60), to: d(-30), budget: 250000, channels: ALL, regions: 'ALL', biz: 'both', minPrem: 0, status: 'Approved', maker: 'Nikhil Shah', checker: 'Vikram Singh', carried: { n: 140, prem: 2400000, disc: 205000 } },
    { id: 'OF-27-PON', name: 'Pongal Motor Care', kind: 'Festival', prods: ['MOT'], pct: 10, cap: 3000, from: d(35), to: d(50), budget: 250000, channels: ALL, regions: ['S'], biz: 'both', minPrem: 0, status: 'Pending approval', maker: 'Nikhil Shah' }
  ];
  const tag = (i, id) => { const p = S.policies[i]; const o = S.offers.find(x => x.id === id); if (p && !p.offer) p.offer = { id, name: o.name, pct: o.pct, disc: Math.round(p.premium * (o.pct * 0.6) / 100) }; };
  [0, 2].forEach(i => tag(i, 'OF-26-DIW')); tag(6, 'OF-26-YEM'); tag(14, 'OF-26-FHF'); tag(23, 'OF-26-NYT'); tag(24, 'OF-26-NYT');
  if (!S.approvals.some(a => a.payload && a.payload.offer === 'OF-27-PON')) S.approvals.unshift({ id: 'APR-890', type: 'Offer approval', ref: 'OF-27-PON', agent: 'Configuration Admin', requester: 'Nikhil Shah', detail: 'Pongal Motor Care: 10% on own damage, cap ₹3,000, South region, ₹2.5 lakh budget, 15 days from ' + fmtD(d(35)) + '. Within the 15% motor guardrail.', amount: 250000, level: 'India Head', age: 5, payload: { offer: 'OF-27-PON' } });
  return S.offers;
}
const _renderOff = render; render = function () { OFF(); return _renderOff(); };

/* ---------------- navigation and icon ---------------- */
I.tag = IC('<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>');
(function () { const add = (role, group, item, at) => { const g = NAV[role].find(x => x[0] === group); if (g) at == null ? g[1].push(item) : g[1].splice(at, 0, item); };
  const it = ['offers', 'Offers & campaigns', 'tag']; add('agent', 'Workspace', it, 3); add('sm', 'Workspace', it); add('rh', 'Workspace', it); add('nh', 'Control centre', it, 0); add('fin', 'Control', it, 0); add('admin', 'Configure', it, 3); })();

/* ---------------- quote: apply an offer ---------------- */
const _calcOff = calc;
calc = function (prod) {
  const res = _calcOff(prod); const d = draft(prod); const oid = d.inp.offer; delete d.offerWhy;
  if (!oid || !OFR.PRODS.includes(prod)) return res;
  const o = OFF().find(x => x.id === oid); const a = myAgent(); const pv = o ? OFR.preview(S.cfg, res, prod, o) : { base: 0, disc: 0 };
  const el = OFR.eligible(S, o, { prod, channel: a.channel, region: a.region, biz: d.inp.bizType || 'new', base: pv.base, disc: pv.disc });
  if (!el.ok) { d.offerWhy = el.why; return res; }
  const r2 = OFR.apply(S.cfg, res, prod, o); APP.lastCalc = { prod, res: r2 }; return r2;
};
function offerCard(prod) {
  const d = draft(prod); const a = myAgent(); const keep = APP.lastCalc; const base = _calcOff(prod); APP.lastCalc = keep;
  const pv = o => OFR.preview(S.cfg, base, prod, o); const cand = OFF().filter(o => o.prods.includes(prod) && ['Live', 'Budget used', 'Scheduled'].includes(OFR.state(o, S)));
  const ev = cand.map(o => ({ o, el: OFR.eligible(S, o, { prod, channel: a.channel, region: a.region, biz: d.inp.bizType || 'new', base: pv(o).base, disc: pv(o).disc }), disc: pv(o).disc }));
  const ok = ev.filter(x => x.el.ok); const no = ev.filter(x => !x.el.ok); const cur = d.inp.offer && OFF().find(x => x.id === d.inp.offer);
  const res = calc(prod); const ap = res.offer;
  return `<div class="card"><h3>${I.tag} Offers & campaigns <span class="sub">${ok.length} available</span></h3>
    <div class="f"><label for="of-${prod}">Apply an offer</label><select class="inp" id="of-${prod}" data-chg="qoffer" data-p="${prod}"><option value="">No offer</option>${ok.map(x => `<option value="${x.o.id}" ${x.o.id === d.inp.offer ? 'selected' : ''}>${esc(x.o.name)} · ${x.o.pct}%</option>`).join('')}${cur && !ok.some(x => x.o.id === cur.id) ? `<option value="${cur.id}" selected>${esc(cur.name)} (not applicable)</option>` : ''}</select></div>
    ${ap ? `<div class="box ok small" style="margin-top:8px"><b>${esc(ap.name)}</b> applied: ${ap.pct}% = ${inr(ap.disc)} off the ${prod === 'MOT' ? 'own-damage' : 'net'} premium, ${inr(ap.totalBefore - res.total)} off the total. Your commission falls by ${inr(ap.commissionLost)}. Budget left after this: ${inr(Math.max(0, cur.budget - OFR.used(S, cur) - ap.disc))}.</div>` : ''}
    ${d.offerWhy ? `<div class="box bad small" style="margin-top:8px">The selected offer is not applied: ${esc(d.offerWhy)}. Remove it or change the quote. A proposal cannot start with an offer that does not apply.</div>` : ''}
    ${no.length ? `<details style="margin-top:8px"><summary class="small muted" style="cursor:pointer">${no.length} not available for this quote</summary>${no.map(x => `<div class="small" style="padding:3px 0"><b>${esc(x.o.name)}</b> <span class="muted">${esc(x.el.why)}</span></div>`).join('')}</details>` : ''}
    ${!cand.length ? '<p class="muted small" style="margin:8px 0 0">No live offer for this product today.</p>' : ''}
    <p class="hint" style="margin-top:8px">${prod === 'MOT' ? 'Applies to own damage only; third-party premium is never discounted.' : 'Applies to the net premium before GST.'} An agent cannot give a discount outside an approved offer.</p></div>`;
}
const _pcOff = premCard;
premCard = function (prod) { const html = _pcOff(prod); if (!OFR.PRODS.includes(prod)) return html; const card = offerCard(prod); const i = html.indexOf('<div class="card"><h3>Quote versions'); return i < 0 ? html + card : html.slice(0, i) + card + html.slice(i); };
ACT.qoffer = t => { draft(t.dataset.p).inp.offer = t.value || null; log('Quote', t.value ? `Offer ${t.value} selected on the ${prodOf(t.dataset.p).name} quote` : 'Offer removed from the quote'); render(); };
const _renewOff = ACT.renew; ACT.renew = t => { _renewOff(t); const p = S.policies.find(x => x.no === t.dataset.no); if (p) draft(p.prod).inp.bizType = 'renewal'; };
const _propOff = ACT.proposal; ACT.proposal = t => { const prod = t.dataset.p; const d = draft(prod); if (d.inp.offer) { calc(prod); if (d.offerWhy) { render(); return toast('Offer not applicable now: ' + d.offerWhy + '. Remove it and save a new version.'); } } _propOff(t); };

/* ---------------- offers screen ---------------- */
const stChip = s => ({ Live: 'ok', Scheduled: 'info', Ended: '', 'Budget used': 'warn', Paused: 'warn', 'Pending approval': 'warn', Draft: '', Rejected: 'bad' })[s] || '';
APP.screens.offers = () => {
  const tab = S.ui.otab || 'list'; const author = D.can(S.role, 'offer.author'); const pauser = D.can(S.role, 'offer.pause'); const isAgent = S.role === 'agent';
  const all = OFF(); const list = all.filter(o => author || S.role === 'nh' || ['Approved', 'Paused'].includes(o.status)).map(o => ({ o, s: OFR.state(o, S), u: OFR.used(S, o), p: OFR.perf(S, o) }));
  const live = list.filter(x => x.s === 'Live'); const tot = { disc: sum(list, x => x.p.disc), n: sum(list, x => x.p.n), prem: sum(list, x => x.p.prem) };
  const a = isAgent ? myAgent() : null;
  const list2 = `<div class="card"><div class="scroll"><table class="t"><thead><tr><th>Offer</th><th>Products</th><th>Window</th><th class="r">Discount</th><th>Applies to</th><th style="min-width:150px">Budget used</th><th>Status</th><th></th></tr></thead><tbody>${list.map(({ o, s, u }) => { const el = isAgent && s === 'Live' ? (o.channels.includes(a.channel) && (o.regions === 'ALL' || o.regions.includes(a.region))) : null; return `<tr><td><b>${esc(o.name)}</b><br><span class="muted small">${esc(o.id)} · ${esc(o.kind)}${o.maker ? ' · by ' + esc(o.maker) : ''}${o.note ? ' · ' + esc(o.note) : ''}</span></td><td class="small">${o.prods.map(p => esc(prodOf(p).line)).join(', ')}<br><span class="muted">${o.prods.includes('MOT') ? 'own damage only' : 'net premium'}</span></td><td class="small">${fmtD(o.from)} – ${fmtD(o.to)}${s === 'Live' ? `<br><span class="muted">${daysTo(o.to)} days left</span>` : ''}</td><td class="r">${o.pct}%<br><span class="muted small">cap ${inr(o.cap)}</span></td><td class="small">${esc(o.biz === 'both' ? 'New and renewal' : o.biz === 'new' ? 'New business' : 'Renewals')}<br><span class="muted">${o.regions === 'ALL' ? 'All regions' : o.regions.map(r => esc(regionOf(r).name)).join(', ')} · ${o.channels.length === 3 ? 'all channels' : o.channels.map(c => esc(c.split(' ')[0])).join(', ')}${o.minPrem ? ' · min ' + inr(o.minPrem) : ''}</span></td><td>${CH.progress(u, o.budget, u / o.budget > 0.9 ? 'bad' : u / o.budget > 0.7 ? 'amber' : 'x')}<span class="small muted">${inr(u)} of ${inr(o.budget)}</span></td><td><span class="chip ${stChip(s)}">${esc(s)}</span>${el === false ? '<br><span class="muted small">not for your channel or region</span>' : ''}</td>
    <td><div class="row" style="flex-wrap:nowrap">${isAgent && s === 'Live' && el ? `<a class="btn sm ghost" href="#quote">Use on a quote</a>` : ''}${author && o.status === 'Draft' ? `<button class="btn sm primary" data-act="ofsub" data-id="${o.id}">Submit for approval</button><button class="btn sm quiet" data-act="ofdel" data-id="${o.id}">Delete</button>` : ''}${pauser && o.status === 'Approved' && ['Live', 'Scheduled', 'Budget used'].includes(s) ? `<button class="btn sm quiet" data-act="ofpause" data-id="${o.id}">Pause</button>` : ''}${pauser && o.status === 'Paused' ? `<button class="btn sm ghost" data-act="ofresume" data-id="${o.id}">Resume</button>` : ''}${author && ['Ended', 'Rejected'].includes(s) ? `<button class="btn sm quiet" data-act="ofcopy" data-id="${o.id}">Copy</button>` : ''}${o.status === 'Pending approval' && S.role === 'nh' ? '<a class="btn sm primary" href="#approvals">Review</a>' : ''}</div></td></tr>`; }).join('')}</tbody></table></div><p class="tbl-note">Guardrails (configuration v${S.cfgVer}): motor up to ${S.cfg.offers.maxPct.MOT}% of own damage, health ${S.cfg.offers.maxPct.HLT}%, travel ${S.cfg.offers.maxPct.TRV}%, window up to ${S.cfg.offers.maxDays} days. Third-party motor premium is never discounted. Fleet and group are not eligible.</p></div>`;
  const perf = `<div class="card"><h3>Offer performance <span class="sub">discount given against budget</span></h3><div class="scroll"><table class="t"><thead><tr><th>Offer</th><th class="r">Policies</th><th class="r">Premium sold</th><th class="r">Discount given</th><th class="r">Discount %</th><th class="r">Commission reduced</th><th class="r">Budget used</th></tr></thead><tbody>${list.filter(x => x.o.status === 'Approved' || x.p.n).map(({ o, p, u }) => `<tr><td><b>${esc(o.name)}</b><br><span class="muted small">${esc(o.id)}</span></td><td class="r">${p.n}</td><td class="r">${inr(p.prem)}</td><td class="r">${inr(p.disc)}</td><td class="r">${p.gross ? pct(p.disc / p.gross * 100, 1) : '—'}</td><td class="r">${inr(p.lost)}</td><td class="r"><span class="chip ${u / o.budget > 0.9 ? 'bad' : u / o.budget > 0.7 ? 'warn' : 'ok'}">${pct(u / o.budget * 100)}</span></td></tr>`).join('')}<tr class="total"><td>Total</td><td class="r">${tot.n}</td><td class="r">${inr(tot.prem)}</td><td class="r">${inr(tot.disc)}</td><td class="r">${tot.prem + tot.disc ? pct(tot.disc / (tot.prem + tot.disc) * 100, 1) : '—'}</td><td class="r">${inr(sum(list, x => x.p.lost))}</td><td></td></tr></tbody></table></div><p class="tbl-note">Discount is already out of written premium and commission. Policies keep the offer they were sold with, even if the offer is later paused.</p></div>`;
  return `<div class="phead"><div><span class="crumb">${S.role === 'admin' || S.role === 'fin' ? 'Pricing' : isAgent ? 'Sales' : 'Control'}</span><h1>Offers & campaigns</h1><p>Festival and campaign discounts for motor, health and travel. Authors create offers inside guardrails, the India Head approves them, and agents pick an eligible live offer on a quote. Nobody can give a discount outside an approved offer.</p></div>${author ? `<div class="acts"><button class="btn primary" data-act="ofnew">${I.plus} New offer</button></div>` : ''}</div>
  <div class="grid g4">${kpiTile('Live offers', live.length, `${list.filter(x => x.s === 'Scheduled').length} scheduled · ${list.filter(x => x.s === 'Pending approval').length} waiting for approval`)}${kpiTile('Policies sold with an offer', tot.n, inr(tot.prem) + ' premium')}${kpiTile('Discount given', inr(tot.disc), tot.prem + tot.disc ? pct(tot.disc / (tot.prem + tot.disc) * 100, 1) + ' of gross premium' : '', '', 'Discount given (offers)')}${kpiTile('Budget used (live)', live.length ? pct(sum(live, x => x.u) / sum(live, x => x.o.budget) * 100) : '—', live.length ? inr(sum(live, x => x.u)) + ' of ' + inr(sum(live, x => x.o.budget)) : 'no live offer')}</div>
  ${isAgent ? list2 : `<div class="tabs" role="tablist">${[['list', 'Offers'], ['perf', 'Performance']].map(x => `<button role="tab" aria-selected="${tab === x[0]}" data-act="otab" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>${tab === 'perf' ? perf : list2}`}`;
};
ACT.otab = t => { S.ui.otab = t.dataset.t; render(); };
function offerFromForm() {
  const g = id => document.getElementById(id); const chk = id => g(id) && g(id).checked; const reg = g('of-reg').value;
  return { name: g('of-name').value.trim(), kind: g('of-kind').value, prods: OFR.PRODS.filter(p => chk('of-p-' + p)), pct: +g('of-pct').value, cap: +g('of-cap').value, from: g('of-from').value, to: g('of-to').value, budget: +g('of-budget').value, channels: OFR.CHANNELS.filter((c, i) => chk('of-c-' + i)), regions: reg === 'ALL' ? 'ALL' : [reg], biz: g('of-biz').value, minPrem: +g('of-min').value || 0 };
}
ACT.ofnew = () => { const d = n => N.iso(N.addDays(N.TODAY, n)); const G = S.cfg.offers; openModal(`<h3>New offer</h3><div class="form"><div class="f wide"><label for="of-name">Name</label><input class="inp" id="of-name" value="Republic Day Motor Care"></div><div class="f"><label for="of-kind">Type</label><select class="inp" id="of-kind"><option>Festival</option><option>Campaign</option></select></div><div class="f"><label for="of-biz">Applies to</label><select class="inp" id="of-biz"><option value="both">New and renewal</option><option value="new">New business only</option><option value="renewal">Renewals only</option></select></div>
    <div class="f wide"><span class="lab" style="font-size:12px;font-weight:600;color:var(--muted)">Products</span><div class="gate">${OFR.PRODS.map(p => `<label class="check"><input type="checkbox" id="of-p-${p}" ${p === 'MOT' ? 'checked' : ''}> ${esc(prodOf(p).name)}</label>`).join('')}</div></div>
    <div class="f"><label for="of-pct">Discount %</label><input class="inp" id="of-pct" type="number" step="0.5" value="8"></div><div class="f"><label for="of-cap">Cap per policy ₹</label><input class="inp" id="of-cap" type="number" value="2000"></div><div class="f"><label for="of-from">From</label><input class="inp" id="of-from" type="date" value="${d(14)}"></div><div class="f"><label for="of-to">To</label><input class="inp" id="of-to" type="date" value="${d(40)}"></div><div class="f"><label for="of-budget">Budget ₹ (total discount)</label><input class="inp" id="of-budget" type="number" value="200000"></div><div class="f"><label for="of-min">Minimum premium ₹ (optional)</label><input class="inp" id="of-min" type="number" value="0"></div>
    <div class="f"><label for="of-reg">Region</label><select class="inp" id="of-reg"><option value="ALL">All regions</option>${N.REGIONS.map(r => `<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></div><div class="f"><span class="lab" style="font-size:12px;font-weight:600;color:var(--muted)">Channels</span><div class="gate">${OFR.CHANNELS.map((c, i) => `<label class="check"><input type="checkbox" id="of-c-${i}" checked> ${esc(c)}</label>`).join('')}</div></div></div>
    <div class="box info small">Guardrails: motor up to ${G.maxPct.MOT}% of own damage, health ${G.maxPct.HLT}%, travel ${G.maxPct.TRV}%, window up to ${G.maxDays} days. Motor third-party premium is never discounted. Health and travel discounts must stay within the product’s filed rates [likely]. Fleet and group are not eligible.</div>
    <div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn ghost" data-act="ofsave" data-submit="0">Save draft</button><button class="btn primary" data-act="ofsave" data-submit="1">Save and submit for approval</button></div>`); };
ACT.ofsave = t => {
  const o = offerFromForm(); const errs = OFR.check(S.cfg, o); if (errs.length) return toast(errs[0] + (errs.length > 1 ? ` (and ${errs.length - 1} more)` : '') + '.');
  o.id = 'OF-26-' + D.hash(o.name + Date.now()).slice(0, 3).toUpperCase(); o.status = 'Draft'; o.maker = me().name; OFF().unshift(o); log('Offer', `Offer ${o.id} “${o.name}” drafted: ${o.pct}% on ${o.prods.map(p => prodOf(p).line).join(', ')}, cap ${inr(o.cap)}, budget ${inr(o.budget)}`);
  S.modal = null; if (t.dataset.submit === '1') submitOffer(o); else { render(); toast('Draft saved.'); }
};
function submitOffer(o) { o.status = 'Pending approval'; S.approvals.unshift({ id: 'APR-' + (900 + S.approvals.length), type: 'Offer approval', ref: o.id, agent: 'Pricing', requester: me().name, detail: `${o.name}: ${o.pct}% on ${o.prods.map(p => prodOf(p).line).join(', ')}, cap ${inr(o.cap)}, budget ${inr(o.budget)}, ${fmtD(o.from)} to ${fmtD(o.to)}. Within guardrails.`, amount: o.budget, level: 'India Head', age: 0, payload: { offer: o.id } }); log('Offer', `${o.id} submitted for India Head approval`); notify(`Offer ${o.name} waiting for approval`); render(); toast('Submitted. It goes live only after the India Head approves it.'); }
ACT.ofsub = t => { const o = OFF().find(x => x.id === t.dataset.id); const e = OFR.check(S.cfg, o); if (e.length) return toast(e[0] + '. Guardrails may have changed since you saved it.'); submitOffer(o); };
ACT.ofdel = t => { S.offers = OFF().filter(x => x.id !== t.dataset.id); log('Offer', `Draft ${t.dataset.id} deleted`); render(); };
ACT.ofpause = t => { const o = OFF().find(x => x.id === t.dataset.id); o.status = 'Paused'; log('Offer', `${o.id} paused by ${me().name}; policies already sold keep their discount`, { before: 'Approved', after: 'Paused' }); render(); toast('Offer paused. New quotes can no longer use it.'); };
ACT.ofresume = t => { const o = OFF().find(x => x.id === t.dataset.id); o.status = 'Approved'; log('Offer', `${o.id} resumed by ${me().name}`, { before: 'Paused', after: 'Approved' }); render(); };
ACT.ofcopy = t => { const o = OFF().find(x => x.id === t.dataset.id); const n = clone(o); n.id = 'OF-26-' + D.hash(o.name + Date.now()).slice(0, 3).toUpperCase(); n.name = o.name + ' (copy)'; n.status = 'Draft'; n.maker = me().name; delete n.checker; n.from = N.iso(N.addDays(N.TODAY, 14)); n.to = N.iso(N.addDays(N.TODAY, 40)); OFF().unshift(n); log('Offer', `${n.id} copied from ${o.id} as a draft`); render(); toast('Copied as a draft with new dates.'); };

/* approvals: offers need a second person */
const _apprO = ACT.appr; ACT.appr = t => { const a = S.approvals.find(x => x.id === t.dataset.id); if (a && a.payload && a.payload.offer) { if (!D.can(S.role, 'offer.approve')) return toast('Only the India Head can approve offers.'); const r = OFR.approve(S, a.payload.offer, me().name); if (!r.ok) return toast(r.why + '.'); a.done = 'Approved'; a.by = me().name; const o = OFF().find(x => x.id === a.payload.offer); log('Offer', `${o.id} “${o.name}” approved by ${me().name}; ${OFR.state(o, S).toLowerCase()} from ${fmtD(o.from)}`, { before: 'Pending approval', after: 'Approved' }); notify(`Offer ${o.name} approved`); render(); return toast(`${o.name} approved.`); } _apprO(t); };
const _apprnoO = ACT.apprnogo; ACT.apprnogo = t => { const a = S.approvals.find(x => x.id === t.dataset.id); _apprnoO(t); if (a && a.payload && a.payload.offer && a.done === 'Rejected') { const o = OFF().find(x => x.id === a.payload.offer); o.status = 'Draft'; o.note = 'Rejected: ' + a.reason; log('Offer', `${o.id} rejected: ${a.reason}; returned to draft`, { reason: a.reason }); render(); } };

/* reports, KPI, tour, AI, controls */
REPORTS.push({ id: 'offer', name: 'Offer performance', grp: 'Management', personal: false, rows: () => [['Offer', 'Type', 'Products', 'Policies', 'Premium sold', 'Discount given', 'Budget', 'Budget used %']].concat(OFF().map(o => { const p = OFR.perf(S, o); return [o.id + ' ' + o.name, o.kind, o.prods.join('+'), p.n, p.prem, p.disc, o.budget, Math.round(p.disc / o.budget * 100)]; })) });
N.KPI_REG.push({ k: 'Discount given (offers)', f: 'Discount on policies sold under approved offers ÷ gross premium before discount; policies with a paused or ended offer still count', owner: 'Head of Pricing', src: 'Policy register (offer reference on each policy)', refresh: 'Every 15 minutes', target: 'Within offer budgets', drill: 'Finance, India Head' });
TOURS.push({ id: 'offers', name: 'Campaigns and festival offers', mins: 6, who: 'Finance, India Head, Agent', steps: [
  { role: 'fin', to: 'offers', t: 'Create an offer', s: 'Click “New offer”. Try 20% on Motor: the guardrail refuses it. Choose Travel, 12%, a window and a budget, then “Save and submit for approval”.' },
  { role: 'nh', to: 'approvals', t: 'Second approval', s: 'The offer waits for the India Head. The author cannot approve it. Approve “Pongal Motor Care” to see it become Scheduled.' },
  { role: 'agent', to: 'q-TRV', t: 'Pick the offer on a quote', s: 'In the premium card choose “New Year Travel Fest”. The discount is its own line, with the commission effect and the budget left. Offers that do not fit are listed with the reason.' },
  { role: 'agent', to: 'q-MOT', t: 'Motor: own damage only', s: 'Offers on motor apply to own damage, never to third-party premium. Set the cover type to “Liability only (TP)”: no offer is available.' },
  { role: 'agent', to: 'offers', t: 'Offers I can use', s: 'Live offers for the agent’s channel and region. Renewal-only offers appear on renewal quotes from Policies & renewals.' },
  { role: 'fin', to: 'offers', t: 'Performance', s: 'Open the Performance tab: policies sold, discount given, commission reduced and budget used per offer. Pause an offer: new quotes stop using it, policies already sold keep their discount.' }
] });
(function () { const _sg = APP.ai.suggestions; APP.ai.suggestions = () => { const a = _sg(); return APP.ai.current() === 'sales' ? a.concat(['Which offers can I use on this quote?']) : a; };
  const _an = APP.ai.answer; APP.ai.answer = (q, asst) => { const g = guard(q); if (g) return g;
    if (['sales', 'insight'].includes(asst)) {
      if (/\b(give|grant|apply|add|extra|special|manual|more)\b.{0,30}discount/.test(q) && !/offer/.test(q)) return { html: '<b>I can’t do that.</b> Discounts come only from approved offers and cannot be added by hand or by AI. I can show which offers fit this quote.', refusal: true };
      if (/offer|festival|campaign|promo|discount/.test(q)) {
        const live = OFF().filter(o => OFR.state(o, S) === 'Live'); const c = APP.lastCalc;
        if (S.role === 'agent') { const a = myAgent(); const rows = live.map(o => ({ o, el: OFR.eligible(S, o, { prod: c ? c.prod : o.prods[0], channel: a.channel, region: a.region, biz: 'new', base: 1, disc: 0 }) })); return { html: `<b>Live offers</b><ul>${live.map(o => `<li>${esc(o.name)}: ${o.pct}% on ${o.prods.map(p => prodOf(p).line).join(', ')}${o.prods.includes('MOT') ? ' (own damage only)' : ''}, cap ${inr(o.cap)}, until ${fmtD(o.to)}${o.biz === 'renewal' ? ', renewals only' : ''}</li>`).join('') || '<li>None today.</li>'}</ul>${c && c.res.offer ? 'This quote already uses ' + esc(c.res.offer.name) + '.' : 'Pick one in the premium card of the quote; it only shows offers that fit.'}`, src: 'approved offers' }; }
        return { html: `<b>${live.length} live offers</b>: discount given ${inr(sum(OFF(), o => OFR.perf(S, o).disc))} so far; ${OFF().filter(o => o.status === 'Pending approval').length} waiting for approval.`, src: 'offer register' };
      } }
    return _an(q, asst); }; })();
CTL.push(
  ['An offer cannot exceed the guardrails, and motor third-party premium is never discounted', 'offers', () => { const cfg = clone(S.cfg); const o = { name: 'T', prods: ['MOT', 'HLT'], pct: 12, cap: 3000, from: N.iso(N.TODAY), to: N.iso(N.addDays(N.TODAY, 30)), budget: 100000, channels: ['Individual agency'] }; const e1 = OFR.check(cfg, o); o.prods = ['MOT']; o.pct = 10; const e2 = OFR.check(cfg, o); o.to = N.iso(N.addDays(N.TODAY, 200)); const e3 = OFR.check(cfg, o); o.to = N.iso(N.addDays(N.TODAY, 30)); const e4 = OFR.check(cfg, { ...o, prods: ['FLT'] }); const full = N.rateMotor(motorInp()); const tp = N.rateMotor(motorInp({ cover: 'TP' })); const r = OFR.apply(cfg, full, 'MOT', { ...o, id: 'T', cap: 99999 }); const live = { ...o, id: 'T', status: 'Approved', from: N.iso(N.addDays(N.TODAY, -1)), regions: 'ALL', biz: 'both', minPrem: 0 }; const el = OFR.eligible(clone(S), live, { prod: 'MOT', channel: 'Individual agency', region: 'W', biz: 'new', base: tp.od, disc: 0 }); return [e1.length > 0 && !e2.length && e3.some(x => /window/.test(x)) && e4.length > 0 && r.tp === full.tp && r.offer.disc === Math.round(full.od * 0.1) && !el.ok, `Health at 12% refused (${e1[0]}); window over ${cfg.offers.maxDays} days refused; fleet refused; motor 10% takes ${inr(r.offer.disc)} off own damage ${inr(full.od)} and leaves third-party ${inr(r.tp)} unchanged; a liability-only quote gets no offer.`]; }],
  ['An offer applies only inside its window, channel, region, business type and budget', 'offers', () => { const st = clone(S); const base = { id: 'T', name: 'T', prods: ['MOT'], pct: 10, cap: 3000, from: N.iso(N.addDays(N.TODAY, -5)), to: N.iso(N.addDays(N.TODAY, 5)), budget: 10000, channels: ['Individual agency'], regions: ['W'], biz: 'renewal', minPrem: 5000, status: 'Approved' }; st.offers = [base]; const c = { prod: 'MOT', channel: 'Individual agency', region: 'W', biz: 'renewal', base: 10000, disc: 1000 }; const ok = OFR.eligible(st, base, c).ok; const bad = [{ ...c, channel: 'POSP' }, { ...c, region: 'N' }, { ...c, biz: 'new' }, { ...c, base: 3000 }, { ...c, disc: 11000 }].map(x => OFR.eligible(st, base, x)); const late = OFR.eligible(st, { ...base, to: N.iso(N.addDays(N.TODAY, -1)) }, c); const paused = OFR.eligible(st, { ...base, status: 'Paused' }, c); return [ok && bad.every(x => !x.ok) && !late.ok && !paused.ok, `Valid case accepted. Refused: wrong channel (${bad[0].why}), region, business type, low premium, over budget; ended (${late.why}); paused (${paused.why}).`]; }],
  ['An offer needs a second approver; its discount reaches the premium, commission and budget', 'offers', () => { const st = clone(S); const o = { id: 'T2', name: 'T2', prods: ['HLT'], pct: 5, cap: 3000, from: N.iso(N.addDays(N.TODAY, -1)), to: N.iso(N.addDays(N.TODAY, 20)), budget: 5000, channels: ['Individual agency'], regions: 'ALL', biz: 'both', minPrem: 0, status: 'Pending approval', maker: 'Arjun Gupta' }; st.offers = [o]; const a = OFR.approve(st, 'T2', 'Arjun Gupta'); const b = OFR.approve(st, 'T2', 'Vikram Singh'); const res = N.rateHealth(DEF.HLT()); const r = OFR.apply(st.cfg, res, 'HLT', o); st.policies.unshift({ no: 'PP-T', prod: 'HLT', premium: r.total, start: o.from, end: o.to, offer: { id: 'T2', name: 'T2', pct: 5, disc: 5000 }, snapshot: {}, endorsements: [] }); return [!a.ok && b.ok && OFR.state(o, st) === 'Budget used' && r.total < res.total && r.commission < res.commission && r.lines.some(l => /^Offer ·/.test(l[0])), `Author approving: refused (${a.why}). India Head: approved. Premium ${inr(res.total)} → ${inr(r.total)}; commission ${inr(res.commission)} → ${inr(r.commission)}; offer line shown; after ₹5,000 of discount the budget is used and the offer stops.`]; }]
);
