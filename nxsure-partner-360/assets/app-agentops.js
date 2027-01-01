/* Agent operations: book transfer and renewal ownership, payout requests, help desk, lead routing.
   Standalone prototype. Rules and numbers are illustrative and are set in the Configuration studio (S.cfg.book, payout, help, leads). */
const HR = 3600e3, DAY = 86400e3;
const dOff = n => N.iso(N.addDays(N.TODAY, n));
const agentOf = id => S.agents.find(a => a.id === id);
const agentName = id => (agentOf(id) || { name: id || '—' }).name;
const GAZ = () => N.PEOPLE.agent.id;
const snapOf = a => ({ branch: a.branch, sm: a.sm, region: a.region });
const isOpenPol = p => !/Cancelled|Void/.test(p.status || '') && daysTo(p.end) >= 0;

/* ======================= 1. BOOK TRANSFER AND RENEWAL OWNERSHIP ======================= */
const BK = {
  REASONS: { exit: 'Agent exit or termination', customer: 'Customer chose another agent', cover: 'Temporary cover (leave)' },
  movable(st, fromId) { const busy = new Set([].concat(...(st.xfers || []).filter(x => x.status === 'Pending approval').map(x => x.policies))); return st.policies.filter(p => p.agent === fromId && isOpenPol(p) && !busy.has(p.no)); },
  /* returns a list of problems; empty means the request can be submitted */
  check(st, r) {
    const e = []; const from = st.agents.find(a => a.id === r.from), to = st.agents.find(a => a.id === r.to);
    if (!from || !to) return ['Choose both agents']; if (from.id === to.id) return ['The new agent must be a different person'];
    if (!BK.REASONS[r.reason]) e.push('Choose a reason'); if (!r.policies || !r.policies.length) e.push('Choose at least one policy');
    const ok = new Set(BK.movable(st, from.id).map(p => p.no)); (r.policies || []).forEach(no => { if (!ok.has(no)) e.push(`${no} cannot be moved (not in force, not this agent’s, or already in a request)`); });
    [...new Set((r.policies || []).map(no => (st.policies.find(p => p.no === no) || {}).prod))].filter(Boolean).forEach(prod => { const c = D.canQuote(to, prod); if (!c.ok) e.push(`${to.name} cannot take ${prodOf(prod).name}: ${c.why[0]}`); });
    if (r.reason === 'customer' && !(r.consent || '').trim()) e.push('A customer request needs the customer’s consent reference (for example the email or form number)');
    if (r.eff < N.iso(N.TODAY)) e.push('The effective date cannot be in the past'); return e;
  },
  level(st, cfg, r) { const from = st.agents.find(a => a.id === r.from), to = st.agents.find(a => a.id === r.to); return from.region !== to.region || r.policies.length > cfg.book.rhLimit ? 'India Head' : 'Regional Head'; },
  /* share of the next renewal commission that the new agent earns */
  share(x, endIso) {
    const rule = x.rule; if (x.reason === 'cover') return { newPct: 0, why: 'temporary cover: commission stays with the original agent' };
    if (x.reason === 'customer') { const days = Math.round((new Date(endIso) - new Date(x.approved)) / DAY); if (days < rule.cutoffDays) return { newPct: 0, why: `approved ${days} day${days === 1 ? '' : 's'} before renewal; the rule needs ${rule.cutoffDays}` }; }
    return { newPct: rule.newPct, why: x.reason === 'exit' ? 'agent exit rule' : 'customer request approved in time' };
  },
  preview(cfg, reason, endIso) { return BK.share({ reason, approved: Date.now(), rule: { newPct: cfg.book.splitNew[reason], cutoffDays: cfg.book.cutoffDays } }, endIso); },
  apply(st, x, by) {
    x.status = 'Applied'; x.approved = Date.now(); x.approvedBy = by; x.rule = { newPct: st.cfg.book.splitNew[x.reason], cutoffDays: st.cfg.book.cutoffDays };
    x.policies.forEach(no => { const p = st.policies.find(q => q.no === no); p.xfer = { id: x.id, from: x.from, to: x.to, reason: x.reason, approved: x.approved, rule: x.rule }; p.agent = x.to; });
    st.custs.forEach(c => { if (c.agent === x.from) { const mine = st.policies.filter(p => p.customer === c.name && (p.agent === x.to || p.agent === x.from)); if (mine.length && mine.every(p => p.agent === x.to)) c.agent = x.to; } });
    let leads = 0; if (x.reason === 'exit') st.leads.filter(l => l.agent === x.from && !['Won', 'Lost'].includes(l.stage)).forEach(l => { l.agent = x.to; l.routed = { rule: x.id, at: Date.now(), why: 'Agent exit' }; leads++; });
    return { leads };
  },
  /* after a renewal is issued: split the new commission line between the new and the former agent */
  onRenewal(st, pol, oldNo) {
    const old = st.policies.find(p => p.no === oldNo); if (!old || !old.xfer || old.customer !== pol.customer) return null;
    const x = old.xfer, sh = BK.share(x, old.end), line = st.comm.find(c => c.policy === pol.no && c.amount > 0), origin = st.agents.find(a => a.id === x.from); if (!line || !origin) return null;
    const note = `Renewal of ${oldNo} after transfer ${x.id}: ${sh.why}`;
    if (sh.newPct >= 100) line.note = note;
    else if (sh.newPct <= 0) { Object.assign(line, { agent: origin.id, agentName: origin.name, snapshot: snapOf(origin), note }); }
    else { const keepA = Math.round(line.amount * sh.newPct / 100), keepB = Math.round(line.basis * sh.newPct / 100); st.comm.unshift({ ...line, id: line.id + '-S', agent: origin.id, agentName: origin.name, basis: line.basis - keepB, amount: line.amount - keepA, snapshot: snapOf(origin), links: [line.id], note: `${100 - sh.newPct}% share. ${note}` }); line.basis = keepB; line.amount = keepA; line.links = (line.links || []).concat(line.id + '-S'); line.note = `${sh.newPct}% share. ${note}`; }
    return { x, sh, origin: origin.name, line };
  }
};

/* ======================= 2. PAYOUT REQUESTS ======================= */
const PAY = {
  split(st, id) { const L = st.comm.filter(c => c.agent === id); return { pay: L.filter(c => c.state === 'Payable' && !c.req), claw: L.filter(c => c.state === 'Clawed back' && !c.req && !c.recovered), held: L.filter(c => c.state === 'Withheld'), pipe: L.filter(c => ['Earned', 'Accrued', 'Approved'].includes(c.state)), asked: L.filter(c => c.req && c.state === 'Payable') }; },
  balance(st, id) { const x = PAY.split(st, id); const gross = sum(x.pay, 'amount') + sum(x.claw, 'amount'); const tds = gross > 0 ? Math.round(gross * st.cfg.tax.tds / 100) : 0; return { ...x, gross, tds, net: gross - tds }; },
  nextDate(cfg, from = N.TODAY) { const p = cfg.payout; for (let i = p.cutoffDays; i < 70; i++) { const d = N.addDays(from, i), dm = d.getDate(); if (dm === +p.day1 || dm === +p.day2) return N.iso(d); } return null; },
  request(st, id) { const b = PAY.balance(st, id); const p = st.cfg.payout;
    if (st.payreq.some(r => r.agent === id && ['Requested', 'Prepared'].includes(r.status))) return { ok: false, why: 'You already have a payout request in progress' };
    if (!b.pay.length) return { ok: false, why: 'No commission is payable yet. Lines become payable after month close and approval' };
    if (b.gross < p.minAmount) return { ok: false, why: `The payable balance after clawbacks is ${inr(Math.max(0, b.gross))}. The smallest payout is ${inr(p.minAmount)}` };
    const r = { id: 'PR-26-' + String(st.payreq.length + 1).padStart(4, '0'), agent: id, lines: b.pay.concat(b.claw).map(c => c.id), gross: b.gross, tds: b.tds, net: b.net, requested: Date.now(), payDate: PAY.nextDate(st.cfg), status: 'Requested', hist: [[Date.now(), 'Requested by the agent']] };
    b.pay.concat(b.claw).forEach(c => c.req = r.id); st.payreq.unshift(r); return { ok: true, r }; },
  linesOf(st, r) { return st.comm.filter(c => r.lines.includes(c.id)); },
  prepare(st, r, maker) { if (r.status !== 'Requested') return { ok: false, why: 'Only a new request can be prepared' }; const bad = PAY.linesOf(st, r).filter(c => c.amount > 0 && c.state !== 'Payable'); if (bad.length) return { ok: false, why: `${bad[0].id} is now ${bad[0].state}; it cannot be paid` }; r.status = 'Prepared'; r.maker = maker; r.hist.push([Date.now(), `Prepared by ${maker}`]); return { ok: true }; },
  approve(st, r, checker) { if (r.status !== 'Prepared') return { ok: false, why: 'Prepare the request first' }; if (!checker || checker === r.maker) return { ok: false, why: 'Maker-checker: a different person must approve' };
    PAY.linesOf(st, r).forEach(c => { if (c.amount > 0) c.state = 'Paid'; else c.recovered = r.id; }); r.status = 'Paid'; r.checker = checker; r.paidOn = Date.now(); r.hist.push([Date.now(), `Approved by ${checker}; payment instruction sent to the bank`]); return { ok: true }; },
  release(st, r) { PAY.linesOf(st, r).forEach(c => { delete c.req; }); },
  reject(st, r, why, by) { if (!['Requested', 'Prepared'].includes(r.status)) return { ok: false, why: 'This request is already closed' }; if (!(why || '').trim()) return { ok: false, why: 'A reason is required' }; PAY.release(st, r); r.status = 'Rejected'; r.reason = why; r.hist.push([Date.now(), `Rejected by ${by}: ${why}`]); return { ok: true }; },
  cancel(st, r) { if (r.status !== 'Requested') return { ok: false, why: 'Only a new request can be cancelled' }; PAY.release(st, r); r.status = 'Cancelled'; r.hist.push([Date.now(), 'Cancelled by the agent']); return { ok: true }; }
};

/* ======================= 3. HELP DESK ======================= */
const HD = {
  QUEUE: { Commission: 'fin', Payout: 'fin', Policy: 'ops', Quote: 'ops', Onboarding: 'ops', Technical: 'admin' },
  waited(t, now = Date.now()) { return (t.waitMs || 0) + (t.status === 'Waiting on agent' && t.waitSince ? now - t.waitSince : 0); },
  slaH(cfg, t) { return cfg.help.sla[t.cat]; },
  due(cfg, t, now = Date.now()) { return t.created + HD.slaH(cfg, t) * HR + HD.waited(t, now); },
  state(cfg, t, now = Date.now()) {
    if (['Resolved', 'Closed'].includes(t.status)) return t.resolvedAt <= t.created + HD.slaH(cfg, t) * HR + (t.waitMs || 0) ? 'Met' : 'Missed';
    const left = HD.due(cfg, t, now) - now; if (left < 0) return 'Breached'; return left <= HD.slaH(cfg, t) * HR * cfg.help.riskPct / 100 ? 'At risk' : 'Within time';
  },
  visible(st, role, t) {
    if (role === 'agent') return t.agent === GAZ(); if (['nh', 'cmp'].includes(role)) return true;
    if (['sm', 'rh'].includes(role)) return scopeAgents(role).some(a => a.id === t.agent); return HD.QUEUE[t.cat] === role;
  },
  create(st, f) { const e = []; if (!st.cfg.help.sla[f.cat]) e.push('Choose a topic'); if (!(f.subject || '').trim()) e.push('Add a short subject'); if (!(f.text || '').trim()) e.push('Describe the problem'); if (e.length) return { ok: false, why: e[0] };
    const t = { id: 'TK-26-' + String(st.tickets.length + 101).padStart(4, '0'), agent: f.agent, cat: f.cat, subject: f.subject.trim(), ref: (f.ref || '').trim(), created: Date.now(), status: 'New', queue: HD.QUEUE[f.cat], owner: null, waitMs: 0, msgs: [{ by: f.by, role: 'agent', t: Date.now(), text: f.text.trim() }], reopened: 0 }; st.tickets.unshift(t); return { ok: true, t }; }
};

/* ======================= 4. LEAD ROUTING ======================= */
const LR = {
  open(st, id) { return st.leads.filter(l => l.agent === id && !['Won', 'Lost'].includes(l.stage)).length; },
  branchOf(st, city) { return N.REGIONS.flatMap(r => r.branches).find(b => b.toLowerCase() === (city || '').toLowerCase()) || null; },
  /* an agent can take a lead only with a valid licence, finished training, product authority and room under the open-lead limit */
  eligible(st, a, prod) { const c = D.canQuote(a, prod); if (!c.ok) return { ok: false, why: c.why[0] }; if (LR.open(st, a.id) >= st.cfg.leads.maxOpen) return { ok: false, why: `${a.name} has ${st.cfg.leads.maxOpen} open leads` }; return { ok: true }; },
  pick(st, list, prod) { const ok = list.filter(a => LR.eligible(st, a, prod).ok); if (!ok.length) return null; return ok.sort((a, b) => LR.open(st, a.id) - LR.open(st, b.id) || (a.id < b.id ? -1 : 1))[0]; },
  match(r, l) { return (r.prod === '*' || r.prod === l.prod) && (r.source === '*' || r.source === l.source) && (r.city === '*' || r.city.toLowerCase() === (l.city || '').toLowerCase()); },
  /* first matching rule wins; returns the agent (or null for the pool) and a plain reason */
  route(st, l, skip) {
    const rules = st.cfg.leads.rules, ids = Object.keys(rules).sort(); const rid = ids.find(k => LR.match(rules[k], l)); if (!rid) return { agent: null, rule: '—', why: 'No routing rule matches; sent to the pool' };
    const r = rules[rid], br = LR.branchOf(st, l.city); const pool = why => ({ agent: null, rule: rid, why });
    if (r.to === 'pool') return pool(`${rid}: ${r.name}`);
    let list = [];
    if (r.to === 'referrer') { const a = st.agents.find(x => x.id === l.referrer); if (!a) return pool(`${rid}: no referring agent named; sent to the pool`); list = [a]; }
    else if (r.to === 'branch') { if (!br) return pool(`${rid}: no branch for ${l.city || 'this city'}; sent to the pool`); list = st.agents.filter(a => a.branch === br); }
    else if (r.to.startsWith('type:')) { if (!br) return pool(`${rid}: no branch for ${l.city || 'this city'}; sent to the pool`); list = st.agents.filter(a => a.branch === br && a.type === r.to.slice(5)); }
    else return pool(`${rid}: unknown target “${r.to}”; sent to the pool`);
    if (skip) list = list.filter(a => a.id !== skip);
    const a = LR.pick(st, list, l.prod); if (!a) return pool(`${rid}: no eligible agent (${list.length ? LR.eligible(st, list[0], l.prod).why : 'none in scope'}); sent to the pool`);
    return { agent: a.id, rule: rid, why: `${rid}: ${r.name}` };
  },
  capture(st, f) {
    const e = []; if (!(f.name || '').trim()) e.push('Name is required'); if (!/^\d{10}$/.test((f.mobile || '').replace(/\D/g, ''))) e.push('Enter a 10-digit mobile number'); if (!f.consent) e.push('The customer must agree to be contacted (purpose: quotation)'); if (e.length) return { ok: false, why: e[0] };
    const dup = st.leads.find(l => l.mobile && l.mobile === f.mobile.replace(/\D/g, '')); if (dup) return { ok: false, why: `This mobile number is already lead ${dup.id}` };
    const l = { id: 'LD-26-' + (5300 + st.leads.length), name: f.name.trim(), mobile: f.mobile.replace(/\D/g, ''), city: f.city, prod: f.prod, source: f.source, referrer: f.referrer || '', stage: 'New', score: 35, why: [['New enquiry via ' + f.source, 35]], created: N.iso(N.TODAY), createdAt: Date.now(), consent: true, next: 'Call within ' + st.cfg.leads.firstContactMins + ' minutes', followUp: N.iso(N.TODAY) };
    const r = LR.route(st, l); l.agent = r.agent; l.routed = { rule: r.rule, why: r.why, at: Date.now() }; if (r.agent) l.firstContactDue = Date.now() + st.cfg.leads.firstContactMins * 60e3; st.leads.unshift(l); return { ok: true, l, r };
  },
  overdue(st) { const h = st.cfg.leads.reassignHours; return st.leads.filter(l => l.agent && l.stage === 'New' && (Date.now() - (l.createdAt || new Date(l.created).getTime())) > h * HR); },
  reassign(st) { let moved = 0, pooled = 0; LR.overdue(st).forEach(l => { const r = LR.route(st, l, l.agent); const from = l.agent; l.agent = r.agent; l.createdAt = Date.now(); l.routed = { rule: r.rule, why: `Reassigned from ${agentName(from)}: ${r.why}`, at: Date.now() }; r.agent ? moved++ : pooled++; }); return { moved, pooled }; }
};

/* ======================= seed data (once per browser state) ======================= */
function AOPS() {
  if (S.xfers) return;
  const pune = S.agents.filter(a => a.branch === 'Pune' && a.id !== GAZ() && a.status === 'Active'); const P = i => N.POLICIES[i].no;
  const A = pune[0], B = pune[1] || pune[0], C = pune.find(a => D.canQuote(a, S.policies.find(p => p.no === P(15)).prod).ok) || pune[2] || pune[0]; // the waiting transfer goes to an agent who is eligible, so the demo approval works
  const sol = (id, line) => { const c = S.comm.find(x => x.policy === P(id) && x.amount > 0); const o = agentOf(line); if (c && o) Object.assign(c, { agent: o.id, agentName: o.name, snapshot: snapOf(o) }); };
  const rule = reason => ({ newPct: S.cfg.book.splitNew[reason], cutoffDays: S.cfg.book.cutoffDays });
  S.xfers = [
    { id: 'BK-26-003', from: GAZ(), to: C.id, reason: 'customer', policies: [P(15)], eff: dOff(2), consent: 'Customer email of ' + fmtD(dOff(-3)), by: 'Rahul Verma', created: Date.now() - 6 * HR, status: 'Pending approval', level: 'Regional Head' },
    { id: 'BK-26-002', from: B.id, to: GAZ(), reason: 'customer', policies: [P(0)], eff: dOff(-1), consent: 'Customer form CF-8812', by: 'Rahul Verma', created: Date.now() - 2 * DAY, status: 'Applied', level: 'Regional Head', approved: Date.now() - DAY, approvedBy: 'Anjali Mehta', rule: rule('customer') },
    { id: 'BK-26-001', from: A.id, to: GAZ(), reason: 'customer', policies: [P(6)], eff: dOff(-20), consent: 'Customer form CF-8610', by: 'Rahul Verma', created: Date.now() - 22 * DAY, status: 'Applied', level: 'Regional Head', approved: Date.now() - 20 * DAY, approvedBy: 'Anjali Mehta', rule: rule('customer') }
  ];
  [[6, A], [0, B]].forEach(([i, o]) => { const x = S.xfers.find(q => q.policies[0] === P(i)); const p = S.policies.find(q => q.no === P(i)); p.xfer = { id: x.id, from: x.from, to: x.to, reason: x.reason, approved: x.approved, rule: x.rule }; sol(i, o.id); });
  S.approvals.unshift({ id: 'APR-891', type: 'Book transfer', ref: 'BK-26-003', agent: 'Book transfer', requester: 'Rahul Verma', detail: `Move ${P(15)} (${S.policies.find(p => p.no === P(15)).customer}) from Gazal Gupta to ${C.name}. Reason: customer chose another agent; consent on file.`, amount: S.policies.find(p => p.no === P(15)).premium, level: 'Regional Head', age: 6, payload: { xfer: 'BK-26-003' } });
  S.comm.filter(c => c.agent === GAZ() && c.state === 'Approved').forEach(c => { c.state = 'Payable'; }); /* month close has run for the earlier period */
  S.comm.filter(c => c.agent === GAZ() && c.state === 'Clawed back').forEach(c => { c.recovered = 'PR-26-0000'; }); /* the earlier payout already netted the one seeded clawback; the unit control tests netting */
  S.audit.unshift({ t: Date.now() - 6 * HR, who: 'Rahul Verma (Sales Manager)', module: 'Book transfer', what: 'BK-26-003 requested: 1 policy Gazal Gupta → ' + C.name + ' (customer chose another agent); waiting for the Regional Head', ip: '10.4.18.31', channel: 'Web', cid: 'c-bk003' });
  S.payreq = [{ id: 'PR-26-0000', agent: GAZ(), lines: [], gross: 18400, tds: 368, net: 18032, requested: Date.now() - 30 * DAY, payDate: dOff(-15), status: 'Paid', maker: 'Arjun Gupta', checker: 'Leena D’Souza', paidOn: Date.now() - 15 * DAY, hist: [[Date.now() - 30 * DAY, 'Requested by the agent'], [Date.now() - 29 * DAY, 'Prepared by Arjun Gupta'], [Date.now() - 15 * DAY, 'Approved by Leena D’Souza; payment instruction sent to the bank']] }];
  const ids = pune.map(a => a.id), ag = i => ids[i % ids.length]; const tk = (n, agent, cat, subject, text, ageH, status, extra = {}) => ({ id: 'TK-26-' + String(n).padStart(4, '0'), agent, cat, subject, ref: extra.ref || '', created: Date.now() - ageH * HR, status, queue: HD.QUEUE[cat], owner: extra.owner || null, waitMs: 0, reopened: 0, msgs: [{ by: agentName(agent), role: 'agent', t: Date.now() - ageH * HR, text }].concat(extra.msgs || []), ...extra.f });
  S.tickets = [
    tk(88, GAZ(), 'Commission', 'Rate on own damage looks low for CL-26-60105', 'The line was calculated at the blended rate. My agreement says 15% on own damage.', 70, 'In progress', { owner: 'Arjun Gupta', ref: S.comm[5] ? S.comm[5].id : '', msgs: [{ by: 'Arjun Gupta', role: 'fin', t: Date.now() - 60 * HR, text: 'Looking at the rule version used on this line.' }] }),
    tk(92, GAZ(), 'Payout', 'When will the November payout reach my bank?', 'The statement shows the lines as payable.', 20, 'New'),
    tk(95, ag(0), 'Policy', 'Endorsement to add a driver is stuck', 'The customer paid the additional premium on Friday.', 30, 'Waiting on agent', { owner: 'Sunita Rao', f: { waitSince: Date.now() - 10 * HR }, msgs: [{ by: 'Sunita Rao', role: 'ops', t: Date.now() - 12 * HR, text: 'Please upload the driver’s licence copy.' }] }),
    tk(79, ag(1), 'Technical', 'Quote page does not load on my phone', 'The page stays blank on mobile data.', 12, 'New'),
    tk(71, GAZ(), 'Onboarding', 'Training certificate not showing in my profile', 'I finished the 25 hours last week.', 96, 'Resolved', { owner: 'Sunita Rao', f: { resolvedAt: Date.now() - 80 * HR, csat: 5 }, msgs: [{ by: 'Sunita Rao', role: 'ops', t: Date.now() - 80 * HR, text: 'Updated. The certificate now shows under Licence & authority.' }] })
  ];
  S.leads.forEach((l, i) => { l.city = 'Pune'; l.mobile = ''; l.followUp = dOff([-2, 0, 1, 3, -1][i % 5]); l.createdAt = new Date(l.created).getTime(); l.routed = { rule: 'Seed', why: 'Existing lead', at: l.createdAt }; });
  [['Mrs. Nalini Rao', 'Nagpur', 'HLT', 'Bulk upload'], ['Shiv Auto Spares', 'Pune', 'PRP', 'Bulk upload'], ['Dhruv Menon', 'Nagpur', 'MOT', 'Web lead']].forEach(([name, city, prod, source], i) => S.leads.push({ id: 'LD-26-' + (5290 + i), name, city, prod, source, referrer: '', stage: 'New', score: 35, why: [['New enquiry via ' + source, 35]], agent: null, created: dOff(-1), createdAt: Date.now() - 20 * HR, mobile: '', consent: true, next: 'Assign an agent', followUp: dOff(0), routed: { rule: source === 'Bulk upload' ? 'R4' : '—', why: source === 'Bulk upload' ? 'R4: Bulk uploads wait in the pool for the manager' : 'No branch for ' + city + '; sent to the pool', at: Date.now() - 20 * HR } }));
}
const _renderAO = render; render = function () { AOPS(); return _renderAO(); };

/* ======================= shared look ======================= */
I.swap = IC('<path d="M7 4L3 8l4 4"/><path d="M3 8h14"/><path d="M17 20l4-4-4-4"/><path d="M21 16H7"/>');
I.help = IC('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 5 .5c0 1.7-2.5 2-2.5 3.5"/><circle cx="12" cy="17" r=".6"/>');
I.payout = IC('<rect x="3" y="6" width="15" height="12" rx="2"/><path d="M3 10h15"/><path d="M18 12h3m0 0-2-2m2 2-2 2"/>');
I.route = IC('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/>');
const chipOf = s => ({ Applied: 'ok', Paid: 'ok', Resolved: 'ok', Closed: 'ok', Met: 'ok', 'Within time': 'ok', 'Pending approval': 'warn', Requested: 'warn', 'Waiting on agent': 'warn', 'At risk': 'warn', Prepared: 'info', New: 'info', 'In progress': 'info', Rejected: 'bad', Breached: 'bad', Missed: 'bad' })[s] || '';
const chipS = s => `<span class="chip ${chipOf(s)}">${esc(s)}</span>`;
const aoFld = (id, label, inner, wide) => `<div class="f ${wide ? 'wide' : ''}"><label for="${id}">${label}</label>${inner}</div>`;
const optList = (arr, sel) => arr.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`; }).join('');

/* ======================= book transfers ======================= */
const xferVisible = x => { if (['ops', 'cmp'].includes(S.role)) return true; const ids = new Set(scopeAgents().map(a => a.id)); return ids.has(x.from) || ids.has(x.to); };
APP.screens.transfers = arg => {
  if (arg) return xferDetail(arg);
  const L = S.xfers.filter(xferVisible); const applied = L.filter(x => x.status === 'Applied');
  const renews = S.policies.filter(p => p.xfer && daysTo(p.end) >= 0 && daysTo(p.end) <= 30).length;
  return `<div class="phead"><div><span class="crumb">Distribution</span><h1>Book transfers</h1><p>Moves policies, and the right to service and renew them, from one agent to another. Commission already earned stays with the selling agent. The next renewal follows the rules set in the Configuration studio.</p></div>${D.can(S.role, 'book.request') ? `<div class="acts"><button class="btn primary" data-act="xnew">${I.plus} New transfer</button></div>` : ''}</div>
  <div class="grid g4">${kpiTile('Waiting for approval', L.filter(x => x.status === 'Pending approval').length, 'Regional Head or India Head')}${kpiTile('Applied', applied.length, 'history is kept')}${kpiTile('Policies moved', sum(applied, x => x.policies.length), 'in force at transfer')}${kpiTile('Transferred renewals in 30 days', renews, 'commission split applies')}</div>
  <div class="card"><div class="scroll"><table class="t"><thead><tr><th>Transfer</th><th>From → to</th><th>Reason</th><th class="r">Policies</th><th class="r">Premium</th><th>Requested</th><th>Approver</th><th>Status</th></tr></thead><tbody>${L.map(x => `<tr class="click" tabindex="0" data-act="go" data-to="transfers-${esc(x.id)}"><td class="nw"><b>${esc(x.id)}</b></td><td>${esc(agentName(x.from))} → ${esc(agentName(x.to))}</td><td class="small">${esc(BK.REASONS[x.reason])}</td><td class="r">${x.policies.length}</td><td class="r">${inr(sum(x.policies, no => (S.policies.find(p => p.no === no) || { premium: 0 }).premium))}</td><td class="small">${esc(x.by)}<br><span class="muted">${fmtD(N.iso(new Date(x.created)))}</span></td><td class="small">${esc(x.level)}</td><td>${chipS(x.status)}</td></tr>`).join('') || '<tr><td colspan="8"><div class="empty"><b>No book transfers in your scope</b>Use “New transfer” when an agent leaves or a customer asks for another agent.</div></td></tr>'}</tbody></table></div></div>`;
};
function xferDetail(id) {
  const x = S.xfers.find(q => q.id === id); if (!x || !xferVisible(x)) return '<div class="box bad">This transfer is not in your scope.</div>';
  const pol = x.policies.map(no => S.policies.find(p => p.no === no)).filter(Boolean); const hist = S.audit.filter(a => a.what.includes(x.id)).slice(0, 8);
  const pend = x.status === 'Pending approval', apr = pend && S.approvals.find(a => a.payload && a.payload.xfer === x.id && !a.done);
  // Approve and Reject sit here so the approver decides with the terms in view; the same actions run as in the Approvals list.
  const stop = apr ? BK.check({ ...S, xfers: S.xfers.filter(q => q.id !== x.id) }, { from: x.from, to: x.to, reason: x.reason, policies: x.policies, consent: x.consent, eff: N.iso(N.TODAY) })[0] : '';
  const acts = apr && D.can(S.role, 'book.approve') ? `<div class="acts"><button class="btn primary" data-act="appr" data-id="${esc(apr.id)}" data-d="Approved" ${stop ? 'disabled' : ''}>Approve transfer</button><button class="btn danger" data-act="apprno" data-id="${esc(apr.id)}">Reject</button></div>` : '';
  return `<div class="phead"><div><span class="crumb"><a class="link" href="#transfers">Book transfers</a> / ${esc(x.id)}</span><h1>${esc(agentName(x.from))} → ${esc(agentName(x.to))}</h1><p>${esc(BK.REASONS[x.reason])} · requested by ${esc(x.by)} · ${chipS(x.status)}${pend ? ` needs the ${esc(x.level)}` : ''}</p></div>${acts}</div>
  ${stop && D.can(S.role, 'book.approve') ? `<div class="box bad small">This transfer cannot be approved now: ${esc(stop)}. Reject it and ask for a new request.</div>` : ''}
  <div class="grid g2"><div class="card"><h3>Terms</h3><dl class="kv"><dt>Effective</dt><dd>${fmtD(x.eff)}</dd><dt>Customer consent</dt><dd>${esc(x.consent || 'Not needed for this reason')}</dd><dt>Approved by</dt><dd>${esc(x.approvedBy || '—')}</dd><dt>New agent share</dt><dd>${x.rule ? x.rule.newPct + '% of the next renewal commission' : S.cfg.book.splitNew[x.reason] + '% (rule today)'}</dd><dt>Cut-off</dt><dd>${x.reason === 'customer' ? `Approved at least ${(x.rule || S.cfg.book).cutoffDays} days before renewal, or the renewal stays with ${esc(agentName(x.from))}` : 'Does not apply to this reason'}</dd></dl><p class="hint">The rule is saved with the approval, so a later configuration change does not alter this transfer.</p></div>
  <div class="card"><h3>History</h3>${hist.length ? `<div class="tl">${hist.map(h => `<div><time>${fmtT(h.t)}</time><span>${esc(h.what)}</span></div>`).join('')}</div>` : '<p class="muted small">No entries yet.</p>'}</div></div>
  <div class="card"><h3>Policies and the next renewal${pend ? ' (if approved today)' : ''}</h3><div class="scroll"><table class="t"><thead><tr><th>Policy</th><th>Customer</th><th>Renews</th><th class="r">Premium</th><th class="r">${esc(agentName(x.to))} share</th><th class="r">${esc(agentName(x.from))} share</th><th>Why</th></tr></thead><tbody>${pol.map(p => { const s = x.status === 'Applied' ? BK.share(x, p.end) : BK.preview(S.cfg, x.reason, p.end); return `<tr><td>${esc(p.no)}</td><td>${esc(p.customer)}</td><td>${fmtD(p.end)}</td><td class="r">${inr(p.premium)}</td><td class="r"><b>${s.newPct}%</b></td><td class="r">${100 - s.newPct}%</td><td class="small">${pend ? 'If approved today: ' : ''}${esc(s.why)}</td></tr>`; }).join('')}</tbody></table></div></div>`;
}
const xf = () => S.ui.xf || (S.ui.xf = { from: '', to: '', reason: 'customer', eff: dOff(1), consent: '', picks: [] });
function xmodal() {
  const f = xf(); const froms = scopeAgents().filter(a => BK.movable(S, a.id).length); const pol = f.from ? BK.movable(S, f.from) : []; const tos = S.agents.filter(a => a.id !== f.from && a.status === 'Active');
  const rule = `${S.cfg.book.splitNew[f.reason]}% of the next renewal commission goes to the new agent${f.reason === 'customer' ? `, if approved ${S.cfg.book.cutoffDays}+ days before renewal` : ''}`;
  return `<h3>New book transfer</h3><div class="form">${aoFld('xf-from', 'From agent', `<select class="inp" id="xf-from" data-chg="xfld" data-k="from"><option value="">Choose…</option>${optList(froms.map(a => [a.id, `${a.name} · ${a.branch} (${BK.movable(S, a.id).length} policies)`]), f.from)}</select>`)}
  ${aoFld('xf-to', 'To agent', `<select class="inp" id="xf-to" data-chg="xfld" data-k="to"><option value="">Choose…</option>${optList(tos.map(a => [a.id, `${a.name} · ${a.branch} · ${a.type}`]), f.to)}</select>`)}
  ${aoFld('xf-r', 'Reason', `<select class="inp" id="xf-r" data-chg="xfld" data-k="reason">${optList(Object.entries(BK.REASONS), f.reason)}</select>`)}
  ${aoFld('xf-e', 'Effective from', `<input class="inp" id="xf-e" type="date" value="${esc(f.eff)}" data-chg="xfld" data-k="eff">`)}
  ${f.reason === 'customer' ? aoFld('xf-c', 'Customer consent reference', `<input class="inp" id="xf-c" value="${esc(f.consent)}" placeholder="Email date or form number" data-chg="xfld" data-k="consent">`, true) : ''}</div>
  <div class="box info small">${esc(rule)}.</div>
  <div class="f wide" style="margin-top:8px"><span class="lab" style="font-size:12px;font-weight:600;color:var(--muted)">Policies to move ${pol.length ? `<button class="link" data-act="xall">select all</button>` : ''}</span><div class="scroll" style="max-height:170px">${pol.length ? pol.map(p => `<label class="check" style="display:flex;padding:3px 0"><input type="checkbox" data-chg="xpick" data-no="${esc(p.no)}" ${f.picks.includes(p.no) ? 'checked' : ''}> ${esc(p.no)} · ${esc(p.customer)} · renews ${fmtD(p.end)} · ${inr(p.premium)}</label>`).join('') : '<p class="muted small">Choose the from agent first.</p>'}</div></div>
  <div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn primary" data-act="xsub">Submit for approval</button></div>`;
}
ACT.xnew = () => { S.ui.xf = null; openModal(xmodal()); };
ACT.xfld = t => { const f = xf(); f[t.dataset.k] = t.value; if (t.dataset.k === 'from') f.picks = []; openModal(xmodal()); };
ACT.xpick = t => { const f = xf(); f.picks = t.checked ? f.picks.concat(t.dataset.no) : f.picks.filter(n => n !== t.dataset.no); openModal(xmodal()); };
ACT.xall = () => { const f = xf(); f.picks = BK.movable(S, f.from).map(p => p.no); openModal(xmodal()); };
ACT.xsub = () => {
  if (!D.can(S.role, 'book.request')) return toast('Your role cannot request a book transfer.'); const f = xf(); const r = { ...f, policies: f.picks }; const e = BK.check(S, r); if (e.length) return toast(e[0] + '.');
  const x = { id: 'BK-26-' + String(S.xfers.length + 1).padStart(3, '0'), from: f.from, to: f.to, reason: f.reason, policies: f.picks.slice(), eff: f.eff, consent: f.consent, by: me().name, created: Date.now(), status: 'Pending approval', level: BK.level(S, S.cfg, r) }; S.xfers.unshift(x);
  S.approvals.unshift({ id: 'APR-' + (900 + S.approvals.length), type: 'Book transfer', ref: x.id, agent: 'Book transfer', requester: me().name, detail: `Move ${x.policies.length} polic${x.policies.length === 1 ? 'y' : 'ies'} from ${agentName(x.from)} to ${agentName(x.to)}. Reason: ${BK.REASONS[x.reason].toLowerCase()}.${x.consent ? ' Consent: ' + x.consent + '.' : ''}`, amount: sum(x.policies, no => S.policies.find(p => p.no === no).premium), level: x.level, age: 0, payload: { xfer: x.id } });
  log('Book transfer', `${x.id} requested: ${x.policies.length} policies ${agentName(x.from)} → ${agentName(x.to)} (${BK.REASONS[x.reason]}); waiting for the ${x.level}`); notify(`Book transfer ${x.id} waiting for approval`); S.ui.xf = null; closeModal(); go('transfers-' + x.id); toast('Sent for approval. Nothing moves until it is approved.');
};
const _apprAO = ACT.appr; ACT.appr = t => {
  const a = S.approvals.find(x => x.id === t.dataset.id);
  if (a && a.payload && a.payload.xfer) {
    const x = S.xfers.find(q => q.id === a.payload.xfer); if (!D.can(S.role, 'book.approve')) return toast('Only a Regional Head or the India Head can approve a book transfer.');
    if (x.level === 'India Head' && S.role !== 'nh') return toast('This transfer needs the India Head.'); if (x.by === me().name) return toast('The requester cannot approve their own transfer.');
    const e = BK.check({ ...S, xfers: S.xfers.filter(q => q.id !== x.id) }, { from: x.from, to: x.to, reason: x.reason, policies: x.policies, consent: x.consent, eff: N.iso(N.TODAY) }); if (e.length) return toast(e[0] + '. Reject this request and raise a new one.');
    const r = BK.apply(S, x, me().name); a.done = 'Approved'; a.by = me().name; log('Book transfer', `${x.id} approved by ${me().name}: ${x.policies.length} policies moved ${agentName(x.from)} → ${agentName(x.to)}${r.leads ? '; ' + r.leads + ' open leads moved too' : ''}. Earned commission stays with ${agentName(x.from)}; next renewal share ${x.rule.newPct}% to the new agent`, { before: 'Pending approval', after: 'Applied' });
    notify(`Book transfer ${x.id} approved`); render(); return toast('Transfer approved and applied.');
  }
  _apprAO(t);
};
const _apprnoAO = ACT.apprnogo; ACT.apprnogo = t => { const a = S.approvals.find(x => x.id === t.dataset.id); _apprnoAO(t); if (a && a.payload && a.payload.xfer && a.done === 'Rejected') { const x = S.xfers.find(q => q.id === a.payload.xfer); x.status = 'Rejected'; x.note = a.reason; log('Book transfer', `${x.id} rejected: ${a.reason}`, { reason: a.reason }); render(); } };
/* renewal: remember which policy is being renewed, then split the new commission line */
const _renewAO = ACT.renew; ACT.renew = t => { _renewAO(t); const p = S.policies.find(x => x.no === t.dataset.no); if (p) draft(p.prod).renewOf = p.no; };
const _issueAO = ACT.issue; ACT.issue = t => {
  const prod = t.dataset.p; const ro = S.draft[prod] && S.draft[prod].renewOf; const top = S.policies[0]; _issueAO(t);
  if (ro && S.policies[0] !== top) { const r = BK.onRenewal(S, S.policies[0], ro); if (r) { S.policies[0].renewalOf = ro; log('Book transfer', `Renewal ${S.policies[0].no} of ${ro}: commission split under ${r.x.id}: new agent ${r.sh.newPct}%, ${r.origin} ${100 - r.sh.newPct}% (${r.sh.why})`); } }
};

/* ======================= payouts ======================= */
const PYSTEPS = ['Requested', 'Prepared', 'Paid'], PYLABEL = { Requested: 'Requested', Prepared: 'Prepared by Finance', Paid: 'Approved and paid' };
function reqCard(r) {
  const at = PYSTEPS.indexOf(r.status);
  return `<h3>Your payout request</h3><div class="amount-big">${inr(r.net)}</div><p class="muted small">${esc(r.id)} · ${r.lines.length} line${r.lines.length === 1 ? '' : 's'} · gross ${inr(r.gross)}, TDS ${inr(r.tds)} · payout day ${r.payDate ? fmtD(r.payDate) : '—'}</p>
  <div class="steps" style="margin:12px 0">${PYSTEPS.map((k, i) => `<span class="${i < at ? 'done' : i === at ? 'cur' : ''}">${i + 1}. ${PYLABEL[k]}</span>`).join('')}</div>
  <div class="row">${r.status === 'Requested' ? `<button class="btn" data-act="pycancel" data-id="${esc(r.id)}">Cancel request</button><span class="muted small">You can cancel until Finance prepares it.</span>` : '<span class="muted small">Finance has prepared it. It can no longer be cancelled; a second person approves next.</span>'}</div>`;
}
APP.screens.payouts = () => {
  const id = GAZ(); const b = PAY.balance(S, id); const mine = S.payreq.filter(r => r.agent === id); const next = PAY.nextDate(S.cfg); const open = mine.find(r => ['Requested', 'Prepared'].includes(r.status)); const p = S.cfg.payout; const can = b.pay.length && b.gross >= p.minAmount; const lines = n => `${n} line${n === 1 ? '' : 's'}`;
  return `<div class="phead"><div><span class="crumb">Money</span><h1>My payouts</h1><p>Commission becomes payable after month close and approval. You can request the payable balance; Finance prepares it and a second person approves it. Payout days: the ${p.day1}th and ${p.day2}th of each month.</p></div><div class="acts"><button class="btn ghost" data-act="pystmt">Download statement (CSV)</button></div></div>
  <div class="grid g4">${kpiTile('Payable now', inr(sum(b.pay, 'amount')), lines(b.pay.length))}${kpiTile('Clawback to recover', inr(Math.abs(sum(b.claw, 'amount'))), 'netted from the next payout')}${kpiTile('Held (disputes)', inr(sum(b.held, 'amount')), lines(b.held.length))}${kpiTile('Coming up', inr(sum(b.pipe, 'amount')), 'earned, accrued or approved')}</div>
  <div class="grid g2"><div class="card">${open ? reqCard(open) : `<h3>Request a payout</h3><dl class="kv"><dt>Payable commission</dt><dd>${inr(sum(b.pay, 'amount'))}</dd><dt>Less clawback</dt><dd>${inr(Math.abs(sum(b.claw, 'amount')))}</dd><dt>Gross</dt><dd class="num"><b>${inr(b.gross)}</b></dd><dt>TDS ${S.cfg.tax.tds}% (Section 194D)</dt><dd>${inr(b.tds)}</dd><dt>You receive</dt><dd class="amount-big">${inr(Math.max(0, b.net))}</dd><dt>Payout day</dt><dd>${next ? fmtD(next) : '—'} <span class="muted small">(requests need ${p.cutoffDays} days before the payout day)</span></dd></dl>
    <div class="row" style="margin-top:10px"><button class="btn primary" data-act="pyreq" ${can ? '' : 'disabled'}>Request payout of ${inr(Math.max(0, b.net))}</button><button class="btn quiet" data-act="hdnew" data-cat="Payout">Question about a payout?</button></div>${can ? '' : `<p class="hint" style="color:var(--bad,#B42318)">${b.pay.length ? `Payable commission after clawbacks is ${inr(Math.max(0, b.gross))}; the smallest payout is ${inr(p.minAmount)}. The clawback is netted from your next commission.` : 'Nothing is payable yet. Lines become payable after month close and approval.'}</p>`}`}<p class="hint">Smallest payout ${inr(p.minAmount)}. GST on commission is paid by the insurer under reverse charge.</p></div>
  <div class="card"><h3>My requests</h3><table class="t"><thead><tr><th>Request</th><th class="r">Net</th><th>Payout day</th><th>Status</th></tr></thead><tbody>${mine.map(r => `<tr><td><b>${esc(r.id)}</b><br><span class="muted small">${fmtD(N.iso(new Date(r.requested)))}${r.lines.length ? ' · ' + lines(r.lines.length) : ' · earlier cycle'}</span></td><td class="r">${inr(r.net)}</td><td>${r.payDate ? fmtD(r.payDate) : '—'}</td><td>${chipS(r.status)}${r.reason ? `<br><span class="muted small">${esc(r.reason)}</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No requests yet.</td></tr>'}</tbody></table></div></div>`;
};
ACT.pyreq = () => { if (!D.can(S.role, 'payout.request')) return toast('Only an agent can request a payout.'); const r = PAY.request(S, GAZ()); if (!r.ok) return toast(r.why + '.'); log('Payout', `${r.r.id} requested: gross ${inr(r.r.gross)}, TDS ${inr(r.r.tds)}, net ${inr(r.r.net)}, ${r.r.lines.length} lines, payout day ${fmtD(r.r.payDate)}`); notify(`Payout request ${r.r.id} raised by ${me().name}`); render(); toast('Payout requested. Finance will prepare it.'); };
ACT.pycancel = t => { const r = PAY.cancel(S, S.payreq.find(x => x.id === t.dataset.id)); if (!r.ok) return toast(r.why + '.'); log('Payout', `${t.dataset.id} cancelled by the agent; lines released`); render(); toast('Request cancelled.'); };
ACT.pystmt = () => { const rows = [['Line', 'Policy', 'Product', 'Basis', 'Rate %', 'Amount', 'TDS %', 'State', 'Payout request']].concat(S.comm.filter(c => c.agent === GAZ()).map(c => [c.id, c.policy, prodOf(c.prod).name, c.basis, c.rate, c.amount, S.cfg.tax.tds, c.state, c.req || ''])); csvDownload('Commission statement ' + GAZ(), rows, false); log('Export', 'Agent downloaded own commission statement'); };
const pyActs = (r, can) => !can ? '' : (r.status === 'Requested' ? `<button class="btn primary" data-act="pyprep" data-id="${esc(r.id)}">Prepare</button>` : '') + (r.status === 'Prepared' ? (r.maker === me().name ? '<span class="chip warn">You prepared it: a second person must approve</span> ' : '') + `<button class="btn primary" data-act="pyapp" data-id="${esc(r.id)}">Approve as checker</button>` : '');
function pyDetail(id) {
  const r = S.payreq.find(x => x.id === id); if (!r) return '<div class="box bad">This payout request does not exist.</div>'; const can = D.can(S.role, 'payout.prepare'), L = PAY.linesOf(S, r), open = ['Requested', 'Prepared'].includes(r.status);
  const rej = can && open ? `<span class="spacer"></span><button class="btn danger" data-act="pyrej" data-id="${esc(r.id)}">Reject request</button>` : '';
  return `<div class="phead"><div><span class="crumb"><a class="link" href="#payreq">Payout requests</a> / ${esc(r.id)}</span><h1>${esc(agentName(r.agent))}: ${inr(r.net)}</h1><p>${chipS(r.status)} · payout day ${r.payDate ? fmtD(r.payDate) : '—'} · maker ${esc(r.maker || 'not yet')} · checker ${esc(r.checker || 'not yet')}</p></div></div>
  <div class="grid g2"><div class="card"><h3>Working</h3><dl class="kv"><dt>Gross</dt><dd>${inr(r.gross)}</dd><dt>TDS ${S.cfg.tax.tds}% (Section 194D)</dt><dd>${inr(r.tds)}</dd><dt>Net to the agent</dt><dd class="amount-big">${inr(r.net)}</dd></dl>
    ${open && can ? `<div class="row" style="margin-top:12px">${pyActs(r, can)}${rej}</div><p class="hint">Rejecting needs a written reason and gives the lines back to the agent. Demo: the checker step approves as Leena D’Souza.</p>` : ''}</div>
  <div class="card"><h3>History</h3><div class="tl">${(r.hist || []).map(h => `<div><time>${fmtT(h[0])}</time><span>${esc(h[1])}</span></div>`).join('') || '<p class="muted small">No entries yet.</p>'}</div></div></div>
  <div class="card"><h3>Commission lines in this request</h3>${L.length ? `<div class="scroll"><table class="t"><thead><tr><th>Line</th><th>Policy</th><th>Product</th><th>Basis</th><th class="r">Rate</th><th class="r">Amount</th><th>State</th></tr></thead><tbody>${L.map(c => `<tr><td class="nw"><b>${esc(c.id)}</b></td><td class="nw">${esc(c.policy)}</td><td>${esc(prodOf(c.prod).name)}</td><td>${esc(c.basis)}</td><td class="r">${c.rate}%</td><td class="r ${c.amount < 0 ? 'neg' : ''}">${inr(c.amount)}</td><td>${chipS(c.state)}${c.amount < 0 ? ' <span class="muted small">clawback netted</span>' : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted small">An earlier cycle: the lines are not kept in this demo.</p>'}</div>`;
}
APP.screens.payreq = arg => {
  if (arg) return pyDetail(arg);
  const L = S.payreq.filter(r => r.lines.length || r.status !== 'Paid' || true); const can = D.can(S.role, 'payout.prepare');
  return `<div class="phead"><div><span class="crumb">${S.role === 'fin' ? 'Finance' : 'Control centre'}</span><h1>Payout requests</h1><p>Agent requests are prepared by one person and approved by a different person. Approval marks the commission lines paid, which the journal picks up.</p></div></div>
  <div class="grid g4">${kpiTile('New', L.filter(r => r.status === 'Requested').length, 'to prepare')}${kpiTile('Prepared', L.filter(r => r.status === 'Prepared').length, 'waiting for a second person')}${kpiTile('Net waiting', inr(sum(L.filter(r => ['Requested', 'Prepared'].includes(r.status)), 'net')), 'after TDS')}${kpiTile('Paid', L.filter(r => r.status === 'Paid').length, 'requests paid so far')}</div>
  <div class="card"><div class="scroll"><table class="t"><thead><tr><th>Request</th><th>Agent</th><th class="r">Gross</th><th class="r">TDS</th><th class="r">Net</th><th>Payout day</th><th>Maker / checker</th><th>Status</th><th></th></tr></thead><tbody>${L.map(r => `<tr class="click" tabindex="0" data-act="go" data-to="payreq-${esc(r.id)}"><td class="nw"><b>${esc(r.id)}</b><br><span class="muted small">${r.lines.length ? r.lines.length + ' lines' : 'earlier cycle'}</span></td><td class="nw">${esc(agentName(r.agent))}</td><td class="r">${inr(r.gross)}</td><td class="r">${inr(r.tds)}</td><td class="r">${inr(r.net)}</td><td>${r.payDate ? fmtD(r.payDate) : '—'}</td><td class="small">${esc(r.maker || '—')} / ${esc(r.checker || '—')}</td><td>${chipS(r.status)}</td><td class="nw">${pyActs(r, can).replace('class="btn primary"', 'class="btn sm primary"')}</td></tr>`).join('')}</tbody></table></div></div>`;
};
ACT.pyprep = t => { const r = S.payreq.find(x => x.id === t.dataset.id); const x = PAY.prepare(S, r, me().name); if (!x.ok) return toast(x.why + '.'); log('Payout', `${r.id} prepared by ${me().name}: net ${inr(r.net)} for ${agentName(r.agent)}`, { before: 'Requested', after: 'Prepared' }); render(); toast('Prepared. A second person must approve it.'); };
ACT.pyapp = t => { const r = S.payreq.find(x => x.id === t.dataset.id); const x = PAY.approve(S, r, 'Leena D’Souza'); if (!x.ok) return toast(x.why + '.'); log('Payout', `${r.id} approved by Leena D’Souza (maker ${r.maker}); ${r.lines.length} lines marked paid; net ${inr(r.net)} sent to ${agentName(r.agent)}`, { before: 'Prepared', after: 'Paid' }); notify(`Payout ${r.id} paid`); render(); toast('Approved by a different person. Lines marked paid.'); };
ACT.pyrej = t => openModal(`<h3>Reject ${esc(t.dataset.id)}</h3><div class="f"><label for="pyrj">Reason (required)</label><textarea class="inp" id="pyrj"></textarea></div><div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn danger" data-act="pyrejgo" data-id="${esc(t.dataset.id)}">Reject</button></div>`);
ACT.pyrejgo = t => { const r = S.payreq.find(x => x.id === t.dataset.id); const x = PAY.reject(S, r, field('pyrj'), me().name); if (!x.ok) return toast(x.why + '.'); log('Payout', `${r.id} rejected: ${r.reason}; lines released to the agent`, { reason: r.reason }); closeModal(); toast('Rejected. The agent can request again.'); };

/* ======================= help desk ======================= */
const TKCAT = Object.keys(HD.QUEUE);
const slaChip = t => { const s = HD.state(S.cfg, t); return `<span class="chip ${chipOf(s)}">${esc(s)}</span>`; };
const leftTxt = t => { if (['Resolved', 'Closed'].includes(t.status)) return 'closed'; const m = HD.due(S.cfg, t) - Date.now(); const h = Math.abs(m) / HR; const x = h >= 24 ? Math.round(h / 24) + ' d' : h >= 1 ? Math.round(h) + ' h' : Math.round(h * 60) + ' min'; return m < 0 ? x + ' late' : x + ' left'; };
APP.screens.helpdesk = arg => {
  if (arg) return tkDetail(arg);
  const L = S.tickets.filter(t => HD.visible(S, S.role, t)); const open = L.filter(t => !['Resolved', 'Closed'].includes(t.status)); const done = L.filter(t => ['Resolved', 'Closed'].includes(t.status));
  const st = L.map(t => HD.state(S.cfg, t)); const met = st.filter(x => x === 'Met').length, missed = st.filter(x => x === 'Missed').length;
  return `<div class="phead"><div><span class="crumb">${S.role === 'agent' ? 'Me' : 'Service'}</span><h1>${S.role === 'agent' ? 'Help desk' : 'Agent help desk'}</h1><p>${S.role === 'agent' ? 'Ask about commission, payouts, policies, quotes, onboarding or the system. Each topic has a response time and goes to the right team.' : 'Agent questions by topic. The clock stops while a ticket waits on the agent.'}</p></div>${D.can(S.role, 'ticket.raise') ? `<div class="acts"><button class="btn primary" data-act="hdnew">${I.plus} New ticket</button></div>` : ''}</div>
  <div class="grid g4">${kpiTile('Open', open.length, 'not yet resolved')}${kpiTile('At risk', st.filter(x => x === 'At risk').length, `under ${S.cfg.help.riskPct}% of time left`)}${kpiTile('Breached', st.filter(x => x === 'Breached').length, 'past the response time')}${kpiTile('Resolved in time', met + missed ? pct(met / (met + missed) * 100) : '—', `${met} of ${met + missed} closed`)}</div>
  <div class="card"><h3>Open tickets</h3><div class="scroll"><table class="t"><thead><tr><th>Ticket</th>${S.role === 'agent' ? '' : '<th>Agent</th>'}<th>Topic</th><th>Subject</th><th>Owner</th><th>Status</th><th>Time</th></tr></thead><tbody>${open.map(t => `<tr class="click" tabindex="0" data-act="go" data-to="helpdesk-${esc(t.id)}"><td class="nw"><b>${esc(t.id)}</b></td>${S.role === 'agent' ? '' : `<td class="small nw">${esc(agentName(t.agent))}</td>`}<td>${esc(t.cat)}</td><td style="max-width:300px">${esc(t.subject)}</td><td class="small">${esc(t.owner || 'Not picked up')}${t.owner ? '' : `<br><span class="muted">${esc(roleName(t.queue))}</span>`}</td><td>${chipS(t.status)}</td><td>${slaChip(t)}<br><span class="muted small">${leftTxt(t)}</span></td></tr>`).join('') || '<tr><td colspan="7"><div class="empty"><b>No open tickets</b>New questions from agents appear here with their response time.</div></td></tr>'}</tbody></table></div></div>
  ${done.length ? `<div class="card"><h3>Resolved</h3><table class="t"><tbody>${done.map(t => `<tr class="click" tabindex="0" data-act="go" data-to="helpdesk-${esc(t.id)}"><td><b>${esc(t.id)}</b></td><td>${esc(t.cat)}</td><td>${esc(t.subject)}</td><td>${chipS(t.status)}</td><td>${slaChip(t)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
};
function tkDetail(id) {
  const t = S.tickets.find(x => x.id === id); if (!t || !HD.visible(S, S.role, t)) return '<div class="box bad">This ticket is not in your scope.</div>';
  const mine = S.role === 'agent', staff = HD.QUEUE[t.cat] === S.role && D.can(S.role, 'ticket.resolve'), isOpen = !['Resolved', 'Closed'].includes(t.status);
  const canReopen = mine && t.status === 'Resolved' && Date.now() - t.resolvedAt <= S.cfg.help.reopenDays * DAY;
  return `<div class="phead"><div><span class="crumb"><a class="link" href="#helpdesk">Help desk</a> / ${esc(t.id)}</span><h1>${esc(t.subject)}</h1><p>${esc(t.cat)} · ${esc(agentName(t.agent))} · ${chipS(t.status)} ${slaChip(t)} <span class="muted small">${leftTxt(t)}; response time ${HD.slaH(S.cfg, t)} hours</span></p></div></div>
  <div class="grid g2"><div class="card"><h3>Conversation</h3><div class="msg-list">${t.msgs.map(m => `<div class="msg ${m.role === 'agent' ? 'agent' : ''}"><div class="meta"><b>${esc(m.by)}</b><span>${m.role === 'agent' ? 'Agent' : esc(roleName(m.role))} · ${fmtT(m.t)}</span></div>${esc(m.text)}</div>`).join('')}</div>
    ${isOpen && (mine || staff) ? `<div class="compose"><div class="f wide"><label for="hd-msg">${mine ? 'Add a message' : 'Reply'}</label><textarea class="inp" id="hd-msg"></textarea></div><div class="row">${mine ? `<button class="btn primary" data-act="hdreply" data-id="${esc(t.id)}">Send</button>` : `<button class="btn primary" data-act="hdreply" data-id="${esc(t.id)}">Reply</button><button class="btn quiet" data-act="hdask" data-id="${esc(t.id)}">Ask the agent for information</button><span class="spacer"></span><button class="btn" data-act="hdresolve" data-id="${esc(t.id)}">Resolve</button>`}</div>${mine ? '' : '<p class="hint">Ask the agent for information stops the response clock until they answer. Resolve needs a written note.</p>'}</div>` : ''}
    ${canReopen ? `<div class="row" style="margin-top:8px"><button class="btn quiet" data-act="hdreopen" data-id="${esc(t.id)}">Not solved: reopen</button><button class="btn primary" data-act="hdclose" data-id="${esc(t.id)}">Confirm it is solved</button></div>` : ''}</div>
  <div class="card"><h3>Details</h3><dl class="kv"><dt>Raised</dt><dd>${fmtT(t.created)}</dd><dt>Team</dt><dd>${esc(roleName(t.queue))}</dd><dt>Owner</dt><dd>${esc(t.owner || 'Not yet picked up')}</dd><dt>Reference</dt><dd>${esc(t.ref || '—')}</dd><dt>Time stopped</dt><dd>${Math.round(HD.waited(t) / HR * 10) / 10} hours waiting on the agent</dd><dt>Reopened</dt><dd>${t.reopened ? t.reopened + (t.reopened === 1 ? ' time' : ' times') : 'Not reopened'}</dd></dl>${S.role !== 'agent' && t.ref && /^CL-/.test(t.ref) ? `<p class="hint">Commission line ${esc(t.ref)}. ${S.role === 'fin' ? '<a class="link" href="#ledger">Open the Commission ledger</a> to trace it or adjust it with maker-checker.' : 'Finance traces it in the Commission ledger.'}</p>` : ''}</div></div>`;
}
ACT.hdnew = t => openModal(`<h3>New help desk ticket</h3><div class="form">${aoFld('hd-cat', 'Topic', `<select class="inp" id="hd-cat">${optList(TKCAT.map(c => [c, `${c} · answer in ${S.cfg.help.sla[c]} h`]), (t && t.dataset && t.dataset.cat) || 'Commission')}</select>`)}${aoFld('hd-ref', 'Reference (optional)', '<input class="inp" id="hd-ref" placeholder="Policy, commission line or payout number">')}${aoFld('hd-sub', 'Subject', '<input class="inp" id="hd-sub">', true)}${aoFld('hd-txt', 'What happened', '<textarea class="inp" id="hd-txt"></textarea>', true)}</div><div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn primary" data-act="hdgo">Send</button></div>`);
ACT.hdgo = () => { if (!D.can(S.role, 'ticket.raise')) return toast('Only an agent can raise a ticket.'); const r = HD.create(S, { agent: GAZ(), by: me().name, cat: field('hd-cat'), ref: field('hd-ref'), subject: field('hd-sub'), text: field('hd-txt') }); if (!r.ok) return toast(r.why + '.'); log('Help desk', `${r.t.id} raised: ${r.t.cat}, ${r.t.subject}; goes to ${roleName(r.t.queue)}, answer due in ${S.cfg.help.sla[r.t.cat]} hours`); notify(`New ${r.t.cat.toLowerCase()} ticket ${r.t.id}`); closeModal(); go('helpdesk-' + r.t.id); toast('Ticket raised.'); };
const tkOf = t => S.tickets.find(x => x.id === t.dataset.id);
const tkMsg = (tk, text) => { tk.msgs.push({ by: me().name, role: S.role === 'agent' ? 'agent' : S.role, t: Date.now(), text }); };
ACT.hdreply = t => {
  const tk = tkOf(t), text = (field('hd-msg') || '').trim(); if (!text) return toast('Write a message first.'); const agent = S.role === 'agent';
  if (!agent && !(HD.QUEUE[tk.cat] === S.role && D.can(S.role, 'ticket.resolve'))) return toast('This topic belongs to ' + roleName(tk.queue) + '.');
  tkMsg(tk, text); if (agent) { if (tk.status === 'Waiting on agent') { tk.waitMs += Date.now() - tk.waitSince; tk.waitSince = 0; tk.status = 'In progress'; } } else { tk.owner = tk.owner || me().name; if (tk.status === 'New') tk.status = 'In progress'; tk.firstReply = tk.firstReply || Date.now(); }
  log('Help desk', `${tk.id} reply by ${agent ? 'the agent' : me().name}`); render();
};
ACT.hdask = t => { const tk = tkOf(t), text = (field('hd-msg') || '').trim(); if (!text) return toast('Write what you need from the agent.'); if (HD.QUEUE[tk.cat] !== S.role) return toast('This topic belongs to ' + roleName(tk.queue) + '.'); tkMsg(tk, text); tk.owner = tk.owner || me().name; if (tk.status !== 'Waiting on agent') { tk.status = 'Waiting on agent'; tk.waitSince = Date.now(); } log('Help desk', `${tk.id} waiting on the agent: the response clock stops`, { before: 'In progress', after: 'Waiting on agent' }); notify(`${tk.id}: ${me().name} needs information from you`); render(); toast('Clock stopped until the agent answers.'); };
ACT.hdresolve = t => { const tk = tkOf(t), text = (field('hd-msg') || '').trim(); if (HD.QUEUE[tk.cat] !== S.role || !D.can(S.role, 'ticket.resolve')) return toast('This topic belongs to ' + roleName(tk.queue) + '.'); if (!text) return toast('Write the resolution first.'); if (tk.status === 'Waiting on agent') { tk.waitMs += Date.now() - tk.waitSince; tk.waitSince = 0; } tkMsg(tk, text); tk.owner = tk.owner || me().name; tk.status = 'Resolved'; tk.resolvedAt = Date.now(); log('Help desk', `${tk.id} resolved by ${me().name}; response time ${HD.state(S.cfg, tk)}`, { before: 'In progress', after: 'Resolved' }); notify(`${tk.id} resolved`); render(); toast('Resolved. The agent can reopen it for ' + S.cfg.help.reopenDays + ' days.'); };
ACT.hdreopen = t => { const tk = tkOf(t); if (Date.now() - tk.resolvedAt > S.cfg.help.reopenDays * DAY) return toast('The reopen period is over. Raise a new ticket.'); tk.status = 'In progress'; tk.reopened++; delete tk.resolvedAt; log('Help desk', `${tk.id} reopened by the agent`, { before: 'Resolved', after: 'In progress' }); render(); };
ACT.hdclose = t => { const tk = tkOf(t); tk.status = 'Closed'; log('Help desk', `${tk.id} confirmed solved by the agent`); render(); toast('Thank you. Ticket closed.'); };

/* ======================= lead desk ======================= */
const SRC = ['Branch campaign', 'Web lead', 'Customer referral', 'Bulk upload', 'Dealer (MISP)', 'Renewal book'];
const leadVisible = l => S.role === 'agent' ? l.agent === GAZ() : !l.agent || scopeAgents().some(a => a.id === l.agent) || ['nh', 'ops', 'admin'].includes(S.role);
const fuChip = l => { if (['Won', 'Lost'].includes(l.stage)) return ''; const d = daysTo(l.followUp); return d < 0 ? `<span class="chip bad">${-d} d overdue</span>` : d === 0 ? '<span class="chip warn">today</span>' : `<span class="muted small">${fmtD(l.followUp)}</span>`; };
APP.screens.leaddesk = () => {
  const L = S.leads.filter(leadVisible), pool = L.filter(l => !l.agent && !['Won', 'Lost'].includes(l.stage)), act = L.filter(l => l.agent && !['Won', 'Lost'].includes(l.stage)); const mgr = D.can(S.role, 'lead.route');
  const routeWhy = l => (l.routed || {}).rule === 'Seed' ? '' : esc((l.routed || {}).why || ''), showRoute = act.some(l => routeWhy(l)); // the Routing column shows only when a lead has a routing reason
  const late1 = act.filter(l => l.stage === 'New' && l.firstContactDue && l.firstContactDue < Date.now()).length, fu = act.filter(l => daysTo(l.followUp) <= 0).length;
  const by = {}; L.forEach(l => { const b = by[l.source] = by[l.source] || { n: 0, c: 0, q: 0, w: 0 }; b.n++; if (l.stage !== 'New') b.c++; if (['Quoted', 'Won'].includes(l.stage)) b.q++; if (l.stage === 'Won') b.w++; });
  return `<div class="phead"><div><span class="crumb">${S.role === 'agent' ? 'Workspace' : 'Distribution'}</span><h1>Lead desk</h1><p>New enquiries are routed by the rules in the Configuration studio: first match wins, only eligible agents receive a lead, and anything else waits in the pool for the manager.</p></div><div class="acts">${D.can(S.role, 'lead.capture') ? `<button class="btn primary" data-act="lnew">${I.plus} Capture a lead</button>` : ''}${mgr ? `<button class="btn ghost" data-act="lreroute">Reassign untouched leads</button>` : ''}</div></div>
  <div class="grid g4">${kpiTile('Waiting in the pool', pool.length, 'no agent yet')}${kpiTile('First contact late', late1, `due within ${S.cfg.leads.firstContactMins} minutes`)}${kpiTile('Follow-ups due', fu, 'today or overdue')}${kpiTile('Open leads', act.length, S.role === 'agent' ? 'with me' : 'all agents in scope')}</div>
  ${mgr && pool.length ? `<div class="card"><h3>Pool: assign an agent</h3><table class="t"><thead><tr><th>Lead</th><th>Product</th><th>Source</th><th>City</th><th>Why it is here</th><th>Assign to</th></tr></thead><tbody>${pool.map(l => { const cand = scopeAgents().filter(a => LR.eligible(S, a, l.prod).ok); return `<tr><td class="nw"><b>${esc(l.name)}</b><br><span class="muted small">${esc(l.id)}</span></td><td>${esc(prodOf(l.prod).name)}</td><td>${esc(l.source)}</td><td>${esc(l.city || '—')}</td><td class="small">${esc((l.routed || {}).why || '')}</td><td><div class="inline"><select class="inp" id="la-${esc(l.id)}" aria-label="Assign ${esc(l.name)} to"><option value="">Choose…</option>${optList(cand.map(a => [a.id, `${a.name} · ${a.branch} · ${LR.open(S, a.id)} open`]), '')}</select><button class="btn sm primary" data-act="lassign" data-id="${esc(l.id)}">Assign</button></div></td></tr>`; }).join('')}</tbody></table></div>` : ''}
  <div class="card"><h3>${S.role === 'agent' ? 'My leads' : 'Leads in my scope'}</h3><div class="scroll"><table class="t"><thead><tr><th>Lead</th><th>Product</th><th>Source</th>${S.role === 'agent' ? '' : '<th>Agent</th>'}<th>Stage</th><th>Follow-up</th>${showRoute ? '<th>Routing</th>' : ''}<th></th></tr></thead><tbody>${act.map(l => `<tr><td class="nw"><b>${esc(l.name)}</b><br><span class="muted small">${esc(l.id)} · score ${l.score}</span></td><td>${esc(prodOf(l.prod).name)}</td><td class="small">${esc(l.source)}</td>${S.role === 'agent' ? '' : `<td class="small nw">${esc(agentName(l.agent))}</td>`}<td>${chipS(l.stage)}</td><td>${fuChip(l)}</td>${showRoute ? `<td class="small" style="max-width:220px">${routeWhy(l)}</td>` : ''}<td class="nw">${S.role === 'agent' ? `${l.stage === 'New' ? `<button class="btn sm primary" data-act="lcontact" data-id="${esc(l.id)}">Mark contacted</button> ` : ''}<select class="inp sm" data-chg="lfum" data-id="${esc(l.id)}" aria-label="Set follow-up for ${esc(l.name)}"><option value="">Follow up…</option><option value="1">Tomorrow</option><option value="3">In 3 days</option><option value="7">Next week</option></select>` : ''}</td></tr>`).join('') || '<tr><td colspan="8"><div class="empty"><b>No open leads</b>Captured enquiries are routed here by the rules.</div></td></tr>'}</tbody></table></div></div>
  <div class="card"><h3>Conversion by source</h3><table class="t"><thead><tr><th>Source</th><th class="r">Leads</th><th class="r">Contacted</th><th class="r">Quoted or won</th><th class="r">Won</th><th class="r">Conversion</th></tr></thead><tbody>${Object.entries(by).map(([k, b]) => `<tr><td>${esc(k)}</td><td class="r">${b.n}</td><td class="r">${pct(b.c / b.n * 100)}</td><td class="r">${b.q}</td><td class="r">${b.w}</td><td class="r"><b>${pct(b.w / b.n * 100)}</b></td></tr>`).join('')}</tbody></table></div>`;
};
const lmodal = () => `<h3>Capture a lead</h3><p class="small muted">Simulates the web form, dealer link or branch entry. In production this is a public form with a captcha.</p><div class="form">${aoFld('l-name', 'Name', '<input class="inp" id="l-name">')}${aoFld('l-mob', 'Mobile (10 digits)', '<input class="inp" id="l-mob" inputmode="numeric">')}${aoFld('l-city', 'City', `<select class="inp" id="l-city">${optList(N.REGIONS.flatMap(r => r.branches).concat(['Nagpur', 'Other']), 'Pune')}</select>`)}${aoFld('l-prod', 'Product', `<select class="inp" id="l-prod">${optList(N.PRODUCTS.map(p => [p.id, p.name]), 'MOT')}</select>`)}${aoFld('l-src', 'Source', `<select class="inp" id="l-src" data-chg="lsrc">${optList(SRC, 'Web lead')}</select>`)}<div id="l-refw" style="display:none">${aoFld('l-ref', 'Referred by (agent code)', `<input class="inp" id="l-ref" value="${S.role === 'agent' ? GAZ() : ''}">`)}</div></div><label class="check" style="display:flex"><input type="checkbox" id="l-con"> The customer agreed to be contacted about a quotation</label><div class="row"><button class="btn quiet" data-act="close">Cancel</button><span class="spacer"></span><button class="btn primary" data-act="lcap">Capture and route</button></div>`;
ACT.lsrc = t => { document.getElementById('l-refw').style.display = t.value === 'Customer referral' ? '' : 'none'; }; // only the referral rule (R1) reads the referrer
ACT.newlead = () => { if (!D.can(S.role, 'lead.capture')) return toast('Your role cannot capture leads.'); openModal(lmodal()); };
ACT.lnew = ACT.newlead;
ACT.lcap = () => { const r = LR.capture(S, { name: field('l-name'), mobile: field('l-mob') || '', city: field('l-city'), prod: field('l-prod'), source: field('l-src'), referrer: field('l-ref'), consent: document.getElementById('l-con').checked }); if (!r.ok) return toast(r.why + '.'); log('Lead', `${r.l.id} captured (${r.l.source}, ${r.l.city}); ${r.r.agent ? 'routed to ' + agentName(r.r.agent) : 'sent to the pool'}. ${r.r.why}`); notify(`Lead ${r.l.id}: ${r.r.agent ? agentName(r.r.agent) : 'pool'}`); closeModal(); toast(r.r.agent ? `Routed to ${agentName(r.r.agent)} (${r.r.why})` : 'In the pool: ' + r.r.why); };
ACT.lassign = t => { if (!D.can(S.role, 'lead.route')) return toast('Your role cannot assign leads.'); const l = S.leads.find(x => x.id === t.dataset.id), id = field('la-' + l.id), a = agentOf(id); if (!a) return toast('Choose an agent.'); const e = LR.eligible(S, a, l.prod); if (!e.ok) return toast(e.why + '.'); l.agent = a.id; l.routed = { rule: 'Manual', why: `Assigned by ${me().name}`, at: Date.now() }; l.firstContactDue = Date.now() + S.cfg.leads.firstContactMins * 60e3; log('Lead', `${l.id} assigned to ${a.name} by ${me().name}`); render(); toast('Assigned.'); };
ACT.lreroute = () => { if (!D.can(S.role, 'lead.route')) return toast('Your role cannot reassign leads.'); const r = LR.reassign(S); log('Lead', `Untouched-lead check: ${r.moved} reassigned, ${r.pooled} sent to the pool`); render(); toast(`${r.moved} reassigned, ${r.pooled} to the pool.`); };
ACT.lcontact = t => { const l = S.leads.find(x => x.id === t.dataset.id); l.stage = 'Contacted'; l.contactedAt = Date.now(); l.followUp = dOff(2); log('Lead', `${l.id} contacted${l.firstContactDue && Date.now() > l.firstContactDue ? ' (first contact was late)' : ''}`); render(); };
ACT.lfum = t => { if (t.value) { t.dataset.d = t.value; ACT.lfu(t); } };
ACT.lfu = t => { const l = S.leads.find(x => x.id === t.dataset.id); l.followUp = dOff(+t.dataset.d); render(); toast('Follow-up set for ' + fmtD(l.followUp) + '.'); };

/* ======================= wiring: navigation, reports, KPIs, tour, assistant ======================= */
(function () { const add = (role, group, item, at) => { const g = NAV[role].find(x => x[0] === group); if (g) at == null ? g[1].push(item) : g[1].splice(at, 0, item); };
  const LD = ['leaddesk', 'Lead desk', 'route'], HDK = ['helpdesk', 'Agent help desk', 'help'], XF = ['transfers', 'Book transfers', 'swap'];
  add('agent', 'Workspace', LD, 4); add('agent', 'Money', ['payouts', 'My payouts', 'payout']); add('agent', 'Me', ['helpdesk', 'Help desk', 'help'], 0); add('agent', 'Me', ['transfers', 'Book transfers', 'swap']);
  ['sm', 'rh'].forEach(r => { add(r, 'Workspace', LD); add(r, 'Workspace', HDK); add(r, 'Distribution', XF); });
  add('nh', 'Control centre', LD); add('nh', 'Control centre', HDK); add('nh', 'Control centre', XF);
  add('ops', 'Work', LD); add('ops', 'Work', HDK); add('ops', 'Work', XF); add('fin', 'Finance', ['payreq', 'Payout requests', 'payout'], 4); add('fin', 'Finance', HDK); add('admin', 'Configure', HDK); add('cmp', 'Control', XF); add('cmp', 'Control', HDK); })();
REPORTS.push(
  { id: 'xfer', name: 'Book transfers', grp: 'Distribution', personal: false, rows: () => [['Transfer', 'From', 'To', 'Reason', 'Policies', 'Requested by', 'Approver level', 'Approved by', 'New agent share %', 'Status']].concat(S.xfers.map(x => [x.id, agentName(x.from), agentName(x.to), BK.REASONS[x.reason], x.policies.length, x.by, x.level, x.approvedBy || '', x.rule ? x.rule.newPct : '', x.status])) },
  { id: 'payreq', name: 'Payout requests', grp: 'Finance', personal: true, rows: () => [['Request', 'Agent', 'Gross', 'TDS', 'Net', 'Payout day', 'Maker', 'Checker', 'Status']].concat(S.payreq.map(r => [r.id, agentName(r.agent), r.gross, r.tds, r.net, r.payDate || '', r.maker || '', r.checker || '', r.status])) },
  { id: 'tickets', name: 'Help desk tickets', grp: 'Management', personal: false, rows: () => [['Ticket', 'Agent', 'Topic', 'Subject', 'Created', 'Status', 'Response time', 'Reopened']].concat(S.tickets.map(t => [t.id, agentName(t.agent), t.cat, t.subject, N.iso(new Date(t.created)), t.status, HD.state(S.cfg, t), t.reopened])) },
  { id: 'leadsrc', name: 'Lead source conversion', grp: 'Management', personal: false, rows: () => { const by = {}; S.leads.forEach(l => { const b = by[l.source] = by[l.source] || [0, 0, 0]; b[0]++; if (l.stage !== 'New') b[1]++; if (l.stage === 'Won') b[2]++; }); return [['Source', 'Leads', 'Contacted', 'Won', 'Conversion %']].concat(Object.entries(by).map(([k, b]) => [k, b[0], b[1], b[2], Math.round(b[2] / b[0] * 100)])); } });
N.KPI_REG.push(
  { k: 'Help desk answered in time', f: 'Tickets resolved within the topic response time (clock stops while waiting on the agent) ÷ tickets resolved', owner: 'Head of Operations', src: 'Help desk register', refresh: 'Every 15 minutes', target: '90% or more', drill: 'Operations, Finance' },
  { k: 'Lead first contact in time', f: 'Leads contacted within the first-contact time ÷ leads routed to an agent', owner: 'Head of Distribution', src: 'Lead desk', refresh: 'Every 15 minutes', target: '85% or more', drill: 'Branch, agent' },
  { k: 'Payout request to payment', f: 'Days from an agent’s payout request to the checker’s approval', owner: 'Head of Finance', src: 'Payout requests', refresh: 'Daily', target: 'Within the next payout day', drill: 'Finance' });
TOURS.push({ id: 'agentops', name: 'Agent operations: books, payouts, help and leads', mins: 8, who: 'Agent, Branch Manager, Regional Head, Finance, Operations', steps: [
  { role: 'sm', to: 'transfers', t: 'Book transfer request', s: 'Click “New transfer”. Choose an agent, a reason and policies. A customer request needs the customer’s consent reference. The new agent must be authorised for the products. BK-26-003 is already waiting.' },
  { role: 'rh', to: 'approvals', t: 'Approval', s: 'The Regional Head approves; above the policy limit or across regions it needs the India Head. The requester cannot approve. Open the transfer to see who earns the next renewal commission.' },
  { role: 'agent', to: 'payouts', t: 'Request a payout', s: 'Payable commission less clawbacks, TDS and the next payout day are shown. Click “Request payout”. Download the statement as CSV.' },
  { role: 'fin', to: 'payreq', t: 'Prepare and approve', s: 'Finance prepares the request; a different person approves it. Approval marks the commission lines paid and they reach the journal.' },
  { role: 'agent', to: 'helpdesk', t: 'Raise a ticket', s: 'Choose a topic, for example Commission. The ticket goes to Finance with a response time. Open TK-26-0088 to see an answered query.' },
  { role: 'fin', to: 'helpdesk', t: 'Answer within the time', s: 'Use “Ask the agent for information”: the clock stops until the agent replies. Resolve it with a note.' },
  { role: 'sm', to: 'leaddesk', t: 'Lead routing', s: 'Click “Capture a lead”. A Web lead in Pune goes to the least-loaded eligible agent; a lead for Nagpur has no branch and waits in the pool for you to assign.' },
  { role: 'admin', to: 'studio', t: 'Rules are configuration', s: 'Open the Book transfer rules, Payout calendar, Help desk SLA and Lead routing tabs. Changes go to the India Head for approval.' }
] });
(function () { const _sg = APP.ai.suggestions; APP.ai.suggestions = () => { const a = _sg(); return S.role === 'agent' && APP.ai.current() === 'comm' ? a.concat(['When is my next payout?', 'Which of my policies were transferred?']) : a; };
  const _an = APP.ai.answer; APP.ai.answer = (q, asst) => {
    if (/\b(approve|release|pay out|move|transfer|reassign)\b.{0,40}\b(payout|book|policies|policy|leads?)\b/.test(q) && /\b(do it|for me|now|please)\b|^(approve|release|move|transfer|reassign)/.test(q)) return { html: '<b>I can’t do that.</b> Payouts and book transfers need a second person, and leads are assigned by the routing rules or a manager. I can explain the status and the rule.', refusal: true };
    if (S.role === 'agent' && /payout|paid|bank|when.*(money|commission)/.test(q)) { const b = PAY.balance(S, GAZ()), nx = PAY.nextDate(S.cfg); return { html: `<b>Payable now: ${inr(b.gross)}</b> (net ${inr(b.net)} after TDS ${S.cfg.tax.tds}%). Next payout day for a request made today: <b>${nx ? fmtD(nx) : '—'}</b>. ${b.pay.length ? 'Open My payouts to request it.' : 'Nothing is payable yet: lines become payable after month close and approval.'}`, src: 'commission ledger, payout calendar' }; }
    if (S.role === 'agent' && /transfer|moved/.test(q)) { const m = S.policies.filter(p => p.xfer && p.agent === GAZ()); return { html: m.length ? `<b>${m.length} of my policies came by transfer</b>: ${m.map(p => `${esc(p.no)} (from ${esc(agentName(p.xfer.from))}, ${esc(p.xfer.id)})`).join('; ')}. Commission already earned stayed with the selling agent; the next renewal follows the transfer rule.` : 'No policy in my book came by transfer.', src: 'book transfers' }; }
    return _an(q, asst); }; })();

/* ======================= controls ======================= */
CTL.push(
  ['A book transfer needs a different, authorised agent, consent for customer requests, and only policies in force; earned commission stays, the renewal share follows the rule', 'book', () => {
    const st = clone(S), to = st.agents.find(a => a.branch === 'Pune' && a.id !== GAZ() && a.status === 'Active'), pol = BK.movable(st, GAZ()); const mk = o => ({ from: GAZ(), to: to.id, reason: 'customer', policies: [pol[0].no], eff: N.iso(N.TODAY), consent: 'CF-1', ...o });
    const same = BK.check(st, mk({ to: GAZ() })), noConsent = BK.check(st, mk({ consent: '' })), ok = BK.check(st, mk({})), exp = clone(to); exp.licenceExpiry = '2020-01-01'; st.agents[st.agents.indexOf(st.agents.find(a => a.id === to.id))] = exp; const lic = BK.check(st, mk({}));
    const x = { id: 'T', from: GAZ(), to: to.id, reason: 'customer', approved: Date.now(), rule: { newPct: 100, cutoffDays: 7 } }; const soon = BK.share(x, N.iso(new Date(Date.now() + 3 * DAY))), early = BK.share(x, N.iso(new Date(Date.now() + 20 * DAY))), cover = BK.share({ ...x, reason: 'cover' }, N.iso(new Date(Date.now() + 20 * DAY)));
    const s2 = clone(S), p = s2.policies.find(q => q.agent === GAZ() && s2.comm.some(c => c.policy === q.no)), line = s2.comm.find(c => c.policy === p.no), before = line.agent; const tgt = s2.agents.find(a => a.branch === 'Pune' && a.id !== GAZ()); BK.apply(s2, { id: 'T2', from: GAZ(), to: tgt.id, reason: 'exit', policies: [p.no], status: 'x' }, 'test');
    const keep = s2.comm.find(c => c.id === line.id).agent === before && s2.policies.find(q => q.no === p.no).agent === tgt.id;
    const s3 = clone(S); const pn = s3.policies.find(q => q.agent === GAZ()); pn.xfer = { id: 'T3', from: GAZ(), to: tgt.id, reason: 'exit', approved: Date.now(), rule: { newPct: 60, cutoffDays: 7 } }; const nn = { no: 'RN-T', customer: pn.customer }; const lt = { id: 'CL-T', policy: 'RN-T', agent: tgt.id, agentName: tgt.name, prod: pn.prod, basis: 10000, amount: 1000, rate: 10, state: 'Accrued', snapshot: {}, links: [] }; s3.comm.unshift(lt); const rs = BK.onRenewal(s3, nn, pn.no); const parts = s3.comm.filter(c => c.policy === 'RN-T'); const tot = sum(parts, 'amount');
    return [same.length > 0 && noConsent.some(e => /consent/i.test(e)) && ok.length === 0 && lic.some(e => /cannot take/.test(e)) && soon.newPct === 0 && early.newPct === 100 && cover.newPct === 0 && keep && rs && parts.length === 2 && tot === 1000 && parts.find(c => c.agent === tgt.id).amount === 600, `Same agent, missing consent and an unauthorised agent are refused; a transfer approved 3 days before renewal gives the new agent ${soon.newPct}%, 20 days gives ${early.newPct}%, temporary cover ${cover.newPct}%; earned commission stays with the selling agent; a 60/40 renewal split adds up to ${inr(tot)}`];
  }],
  ['A payout request nets clawbacks, applies the minimum and TDS, allows one open request, needs a different approver, and releases the lines if rejected', 'payout', () => {
    const st = clone(S); st.cfg.payout.minAmount = 1000; const id = 'AG-T', mk = (n, state, amt) => ({ id: 'CL-' + n, agent: id, state, amount: amt, basis: amt * 10, policy: 'P' + n }); st.comm = [mk(1, 'Payable', 5000), mk(2, 'Payable', 3000), mk(3, 'Clawed back', -1500), mk(4, 'Withheld', 900), mk(5, 'Accrued', 700)]; st.payreq = [];
    const b = PAY.balance(st, id), r1 = PAY.request(st, id), r2 = PAY.request(st, id); const rq = r1.r; const same = PAY.approve(st, rq, 'x'); const pr = PAY.prepare(st, rq, 'Maker'); const self = PAY.approve(st, rq, 'Maker'); const ok = PAY.approve(st, rq, 'Checker');
    const s2 = clone(st); s2.payreq = []; s2.comm.forEach(c => { delete c.req; if (c.id === 'CL-1' || c.id === 'CL-2') c.state = 'Payable'; }); const q2 = PAY.request(s2, id).r; const rej = PAY.reject(s2, q2, 'wrong bank', 'Fin'); const freed = !s2.comm.some(c => c.req);
    const s3 = clone(st); s3.comm = [mk(1, 'Payable', 400)]; s3.payreq = []; const small = PAY.request(s3, id);
    return [b.gross === 6500 && b.tds === Math.round(6500 * st.cfg.tax.tds / 100) && r1.ok && !r2.ok && !same.ok && pr.ok && !self.ok && ok.ok && st.comm.filter(c => c.state === 'Paid').length === 2 && b.held.length === 1 && rej.ok && freed && !small.ok, `Payable ${inr(b.gross)} after a ${inr(1500)} clawback, TDS ${inr(b.tds)}; a second open request and a below-minimum request are refused; the maker cannot approve; approval marks 2 lines paid; a rejected request releases its lines`];
  }],
  ['A help desk ticket stops its clock while it waits on the agent, and is At risk, Breached, Met or Missed against the topic response time', 'help', () => {
    const cfg = clone(S.cfg), now = Date.now(), mk = o => ({ cat: 'Commission', created: now, status: 'In progress', waitMs: 0, ...o }), h = cfg.help.sla.Commission;
    const fresh = HD.state(cfg, mk({}), now), risk = HD.state(cfg, mk({ created: now - (h * 0.8) * HR }), now), late = HD.state(cfg, mk({ created: now - (h + 1) * HR }), now);
    const paused = HD.state(cfg, mk({ created: now - (h + 10) * HR, status: 'Waiting on agent', waitSince: now - 30 * HR }), now), met = HD.state(cfg, mk({ status: 'Resolved', resolvedAt: now + (h - 1) * HR }), now), missed = HD.state(cfg, mk({ status: 'Resolved', resolvedAt: now + (h + 5) * HR }), now);
    const t = HD.create(clone(S), { agent: GAZ(), by: 'x', cat: 'Payout', subject: 'a', text: 'b' }), bad = HD.create(clone(S), { agent: GAZ(), by: 'x', cat: 'Nope', subject: 'a', text: 'b' });
    return [fresh === 'Within time' && risk === 'At risk' && late === 'Breached' && paused === 'Within time' && met === 'Met' && missed === 'Missed' && t.ok && t.t.queue === 'fin' && !bad.ok, `Commission answer due in ${h} hours: new = ${fresh}, 80% used = ${risk}, ${h + 1} hours old = ${late}; ${h + 10} hours old but 30 hours waiting on the agent = ${paused}; resolved in time = ${met}, after = ${missed}; a Payout ticket goes to Finance`];
  }],
  ['Lead routing: first rule wins, only licensed trained agents under the open-lead limit receive a lead, otherwise the pool; duplicates and missing consent are refused', 'leads', () => {
    const st = clone(S); AOPSLeadsReset(st); const mk = o => ({ name: 'Test Lead', mobile: '9' + String(Math.floor(Math.random() * 1e9)).padStart(9, '0'), city: 'Pune', prod: 'MOT', source: 'Web lead', referrer: '', consent: true, ...o });
    const a = LR.capture(st, mk({})); const pool = LR.capture(st, mk({ city: 'Nagpur' })); const bulk = LR.capture(st, mk({ source: 'Bulk upload' })); const noCon = LR.capture(st, mk({ consent: false })); const dup = LR.capture(st, mk({ mobile: a.l.mobile }));
    const pune = st.agents.filter(x => x.branch === 'Pune'); pune.forEach(x => { x.licenceExpiry = '2020-01-01'; }); const none = LR.capture(st, mk({}));
    const s2 = clone(S); AOPSLeadsReset(s2); s2.cfg.leads.maxOpen = 0; const full = LR.capture(s2, mk({}));
    return [a.ok && a.r.agent && agentOf2(st, a.r.agent).branch === 'Pune' && a.r.rule === 'R3' && pool.ok && !pool.r.agent && bulk.r.rule === 'R4' && !bulk.r.agent && !noCon.ok && !dup.ok && none.ok && !none.r.agent && /no eligible/.test(none.r.why) && !full.r.agent, `A Pune web lead goes to ${a.r.agent ? agentOf2(st, a.r.agent).name : 'nobody'} by rule ${a.r.rule}; Nagpur (no branch) and bulk uploads wait in the pool; with every licence expired or a limit of 0 open leads the lead waits with the reason; missing consent and a repeated mobile number are refused`];
  }]
);
const agentOf2 = (st, id) => st.agents.find(a => a.id === id);
/* test helper: start from a clean routing state so existing demo leads do not change the load count */
function AOPSLeadsReset(st) { st.leads = []; }

/* the monthly batch must not pay lines an agent has already requested */
const _pbAO = ACT.pbcheck; ACT.pbcheck = t => { const held = S.comm.filter(c => c.req && c.state === 'Payable'); held.forEach(c => { c.state = 'Reserved'; }); try { _pbAO(t); } finally { held.forEach(c => { c.state = 'Payable'; }); } }; // shortcut: restores the state even if the batch step throws

/* keyboard: rows that open a record work with Enter and Space */
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr.click[tabindex]')) { e.preventDefault(); e.target.click(); } });
