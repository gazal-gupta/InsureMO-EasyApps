/* INSURE360 — domain services. Pure functions that mirror the back-end modules in the blueprint:
   identity & authority, data scope, quote versioning, payment state machine, issuance, commission,
   maker-checker, consent. Screens and the live controls test both call these, so the test checks
   the same logic the demo runs. */
'use strict';
const D = (function (N) {
  /* ---------- roles and permission bundles (RBAC); scope is applied separately (ABAC) ---------- */
  const ROLES = {
    agent: 'Agent', sm: 'Agency / Branch Manager', rh: 'Regional Head', lob: 'LOB Head', nh: 'India Head', uw: 'Underwriter', ops: 'Operations', fin: 'Finance & Commission', cmp: 'Compliance & Audit', clm: 'Claims Manager', admin: 'Configuration Admin'
  };
  const PERMS = {
    'quote.create': ['agent'], 'offer.author': ['admin', 'fin'], 'offer.approve': ['nh'], 'offer.pause': ['admin', 'fin', 'nh'], 'claim.register': ['agent', 'ops', 'clm'], 'claim.assess': ['ops', 'clm'], 'claim.approve': ['clm'], 'claim.pay': ['fin'], 'config.approve': ['nh'], 'quote.view.team': ['sm', 'rh', 'lob', 'nh', 'uw'], 'onboard.recommend': ['sm', 'rh'], 'onboard.validate': ['ops'], 'onboard.compliance': ['cmp'], 'onboard.appoint': ['ops'],
    'book.request': ['sm', 'rh', 'ops'], 'book.approve': ['rh', 'nh'], 'payout.request': ['agent'], 'payout.prepare': ['fin'], 'ticket.raise': ['agent'], 'ticket.resolve': ['fin', 'ops', 'admin'], 'lead.route': ['sm', 'rh', 'ops'], 'lead.capture': ['agent', 'sm', 'ops'], 'hierarchy.request': ['sm', 'rh', 'ops'], 'hierarchy.approve': ['rh', 'nh'], 'uw.decide': ['uw'], 'payment.reconcile': ['fin'], 'commission.rule.author': ['fin', 'admin'], 'commission.rule.approve': ['fin'],
    'payout.make': ['fin'], 'payout.check': ['fin'], 'pii.view.own': ['agent', 'ops', 'uw'], 'export.sensitive': ['fin', 'cmp'], 'config.product': ['admin'], 'audit.view': ['cmp', 'nh', 'admin'], 'approve.deviation': ['sm', 'rh', 'nh']
  };
  const can = (role, perm) => (PERMS[perm] || []).includes(role);

  /* ---------- authority to solicit: licence, status, product authorisation, training ---------- */
  function canQuote(agent, prod, today = N.TODAY) {
    const why = [];
    if (!agent) return { ok: false, why: ['No agent profile'] };
    if (agent.status !== 'Active') why.push(`Agent status is ${agent.status}`);
    if (new Date(agent.licenceExpiry) < today) why.push('Licence expired on ' + agent.licenceExpiry);
    if (!agent.products.includes(prod)) why.push(`${agent.type} is not authorised for ${N.PRODUCTS.find(p => p.id === prod).name}`);
    if (agent.trainingDone < Math.min(agent.training, 15)) why.push('Mandatory training not complete');
    return { ok: !why.length, why };
  }

  /* ---------- data scope: which records a role may see (enforced on every API call) ---------- */
  const SCOPE = { agent: c => c.agent === N.PEOPLE.agent.id, sm: c => c.region === 'W' && (c.branch || 'Pune') === 'Pune', rh: c => c.region === 'W', lob: () => true, nh: () => true, uw: () => true, ops: () => true, fin: () => true, cmp: () => true, clm: () => true, admin: () => false };
  function canSeeCustomer(role, cust) { return !!(SCOPE[role] && SCOPE[role](cust)); }
  function canSeeHealthDetail(role, cust) { return canSeeCustomer(role, cust) && ['agent', 'uw', 'ops'].includes(role); }

  /* ---------- quote versions: immutable, hashed, linked to rule and rating versions ---------- */
  function hash(o) { const s = JSON.stringify(o); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ('00000000' + (h >>> 0).toString(16)).slice(-8); }
  function makeVersion(q, inp, res, prod, reason, user) {
    const prev = q.versions[q.versions.length - 1]; const refer = N.referralReasons(prod, inp, res);
    const v = { v: q.versions.length + 1, premium: res.total, at: Date.now(), by: user, reason, note: prev ? (res.total > prev.premium ? 'Premium up ' + Math.round(res.total - prev.premium) : res.total < prev.premium ? 'Premium down ' + Math.round(prev.premium - res.total) : 'Terms changed, same premium') : 'First quote',
      inputs: JSON.parse(JSON.stringify(inp)), lines: res.lines.map(l => [l[0], Math.round(l[1])]), net: Math.round(res.net), gst: Math.round(res.gst), offer: res.offer ? { id: res.offer.id, name: res.offer.name, pct: res.offer.pct, disc: res.offer.disc } : null, hash: hash(inp), rule: N.RULE_VER[prod] + ' · cfg v' + (N.CFG_VER || 1), cfgVer: N.CFG_VER || 1, rating: 'RT-' + hash([prod, res.total]).toUpperCase(),
      wording: (N.DOCS.find(d => d.prod === prod && d.status === 'Approved') || {}).ver || '—', validTill: N.iso(N.addDays(N.TODAY, (N.CFG && N.CFG.receipt.quoteValidity) || 15)), predecessor: prev ? prev.v : null, uw: refer.length ? 'Referred' : 'Not required', refer };
    return deepFreeze(v);
  }
  function deepFreeze(o) { Object.values(o).forEach(x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) deepFreeze(x); }); return Object.freeze(o); }
  function isStale(q, currentInputs) { const sel = q.versions.find(v => v.v === q.selected); if (!sel) return { stale: true, why: 'No version selected' }; if (hash(currentInputs) !== sel.hash) return { stale: true, why: `Risk facts changed after v${sel.v}; save and select a new version` }; if (new Date(sel.validTill) < N.TODAY) return { stale: true, why: `v${sel.v} expired on ${sel.validTill}` }; return { stale: false }; }
  function bindable(q, currentInputs) { const s = isStale(q, currentInputs); if (s.stale) return { ok: false, why: s.why }; const sel = q.versions.find(v => v.v === q.selected); const uw = q.uwDecision && q.uwDecision.v === sel.v ? q.uwDecision.d : sel.uw; if (uw === 'Referred') return { ok: false, why: 'Underwriting referral is open' }; if (uw === 'Declined') return { ok: false, why: 'Declined by underwriting' }; return { ok: true }; }

  /* ---------- payment state machine: only a signed provider event proves payment ---------- */
  function newIntent(ref, amount, method) { return { id: 'PI-26-' + String(90000 + Math.floor(Math.random() * 9999)), ref, amount, method, state: 'Initiated', events: [], seen: [], receipt: null, created: Date.now() }; }
  function applyEvent(pi, ev) {
    const log = m => pi.events.push({ t: Date.now(), m });
    if (ev.type === 'link.sent') { if (pi.state === 'Initiated') pi.state = 'Pending'; log('Payment link sent; state Pending'); return pi; }
    if (ev.type === 'browser.return') { log('Browser returned with status “success”. Not proof of payment; waiting for provider confirmation.'); return pi; }
    if (ev.type === 'webhook') {
      if (!ev.signed) { log('Webhook rejected: signature check failed'); return pi; }
      if (pi.seen.includes(ev.key)) { log(`Duplicate webhook ${ev.key} ignored (idempotency key already processed)`); return pi; }
      pi.seen.push(ev.key);
      if (ev.status === 'captured') { if (ev.amount !== pi.amount) { pi.state = 'Reconciliation exception'; log(`Amount ${ev.amount} differs from ${pi.amount}; sent to reconciliation`); return pi; } pi.state = 'Success'; pi.receipt = 'RCPT-26-' + String(5000 + Math.floor(Math.random() * 9999)).padStart(8, '0'); log('Provider confirmed payment; receipt ' + pi.receipt + ' posted to the receipt ledger'); }
      if (ev.status === 'failed') { pi.state = 'Failed'; log('Provider reported failure'); }
      return pi;
    }
    return pi;
  }

  /* ---------- issuance: preconditions + idempotency key so a retry never issues twice ---------- */
  function requestIssue(store, { key, q, pi, kycOk }) {
    const sel = q.versions.find(v => v.v === q.selected);
    if (!pi || pi.state !== 'Success') return { state: 'Blocked', why: 'Payment not confirmed by provider' };
    if (!kycOk) return { state: 'Blocked', why: 'KYC not verified' };
    const b = bindable(q, sel.inputs); if (!b.ok) return { state: 'Blocked', why: b.why };
    if (store[key]) return { state: 'Issued', no: store[key], replay: true };
    return { state: 'Accepted', key };
  }

  /* ---------- commission: reproducible from source transaction + rule version ---------- */
  function calcCommission(line) { return Math.round(line.basis * line.rate / 100); }
  function adjust(ledger, lineId, amount, reason, maker, checker) {
    if (!checker || checker === maker) return { ok: false, why: 'Maker-checker: a second, different person must approve the adjustment' };
    if (!reason) return { ok: false, why: 'A reason is required' };
    const orig = ledger.find(l => l.id === lineId); if (!orig) return { ok: false, why: 'Line not found' };
    const rev = { ...orig, id: orig.id + '-R', amount: -orig.amount, basis: -orig.basis, state: 'Reversed', links: [orig.id], note: 'Reversal: ' + reason, maker, checker };
    const cor = { ...orig, id: orig.id + '-C', amount, state: 'Approved', links: [orig.id, rev.id], note: 'Correction: ' + reason, maker, checker };
    return { ok: true, add: [rev, cor] };
  }

  /* ---------- underwriting authority ---------- */
  function canDecide(role, ref) { if (role !== 'uw') return { ok: false, why: 'Only an underwriter can decide a referral' }; const a = N.UW_AUTH[ref.prod]; const val = a.basis === 'si' ? ref.si : ref.premium; return val <= a.limit ? { ok: true } : { ok: false, why: `Above your authority (${a.basis === 'si' ? 'sum insured' : 'premium'} limit ₹${(a.limit / 1e5).toLocaleString('en-IN')} lakh); refer to the Chief Underwriter` }; }

  /* ---------- consent: purpose-specific; service messages never depend on marketing consent ---------- */
  function canSend(cust, purpose) { if (purpose === 'service') return true; return !!(cust.consent && cust.consent[purpose]); }

  /* ---------- bulk upload validation (fleet / census): accepted and rejected rows, nothing lost ---------- */
  function validateRows(rows) {
    const seen = new Set(); const acc = [], rej = [];
    rows.forEach((r, i) => { const why = []; if (!/^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}$/.test(r[0] || '')) why.push('Registration format'); if (seen.has(r[0])) why.push('Duplicate registration'); if (!(+r[4] > 1990)) why.push('Year missing'); seen.add(r[0]); (why.length ? rej : acc).push({ row: i + 1, reg: r[0], why }); });
    return { acc, rej, total: rows.length };
  }

  /* ---------- SLA clock: gross vs controllable time ---------- */
  function clock(w, now = Date.now()) {
    const paused = (w.paused || 0) + (w.status === 'Paused' && w.pausedAt ? now - w.pausedAt : 0);
    const gross = (now - w.created) / 3600e3; const ctrl = gross - paused / 3600e3; const left = w.slaH - ctrl;
    return { gross, ctrl, left, pct: ctrl / w.slaH * 100, rag: left < 0 ? 'bad' : ctrl / w.slaH >= 0.8 ? 'warn' : 'ok' };
  }

  /* ---------- servicing: pro-rata premium for endorsements, short-period refund for cancellation ---------- */
  const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
  function proRata(p, effective) { const total = Math.max(1, dayDiff(p.start, p.end) + 1); const rem = Math.max(0, Math.min(total, dayDiff(effective, p.end) + 1)); return { total, rem, factor: rem / total }; }
  function endorsePremium(cfg, p, kind, effective) {
    const pct = { addr: 0, add: cfg.service.addPct, sum: cfg.service.sumPct, rem: -cfg.service.removePct }[kind]; const annual = Math.round(p.premium * pct / 100);
    if (new Date(effective) < new Date(p.start) || new Date(effective) > new Date(p.end)) return { ok: false, why: `Effective date must be inside the policy period ${p.start} to ${p.end}` };
    const f = proRata(p, effective); return { ok: true, annual, days: f.rem, total: f.total, amount: Math.round(annual * f.factor) };
  }
  function cancelRefund(cfg, p, reason, today, claimed) {
    const total = Math.max(1, dayDiff(p.start, p.end) + 1); const used = Math.max(0, Math.min(total, dayDiff(p.start, today) + 1 - (new Date(today) < new Date(p.start) ? 1 : 0)));
    if (claimed) return { ok: true, refund: 0, used, total, why: 'A claim was made in this policy period, so no premium is returned' };
    const unexpired = p.premium * (1 - used / total);
    if (reason === 'Free-look cancellation') { if (used > cfg.service.freeLookDays) return { ok: false, why: `Free-look period of ${cfg.service.freeLookDays} days has passed (${used} days used)`, used, total }; return { ok: true, refund: Math.round(unexpired), used, total, why: 'Free-look: premium for the days on cover is retained, the rest is returned' }; }
    return { ok: true, refund: Math.max(0, Math.round(unexpired * (1 - cfg.service.retainPct / 100))), used, total, why: `Unexpired premium less ${cfg.service.retainPct}% short-period retention` };
  }
  return { proRata, endorsePremium, cancelRefund, ROLES, PERMS, can, canQuote, canSeeCustomer, canSeeHealthDetail, hash, makeVersion, isStale, bindable, newIntent, applyEvent, requestIssue, calcCommission, adjust, canDecide, canSend, validateRows, clock };
})(window.NX);
