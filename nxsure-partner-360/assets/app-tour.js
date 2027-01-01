/* INSURE360 — guided demo tour. Five storylines. Each step switches the role and the screen and says what to
   look at and what to click, so a presenter never has to remember the route. Servicing controls are here too. */
'use strict';
const TOURS = [
  { id: 'sell', name: 'Sell and issue a motor policy', mins: 6, who: 'Agent, Underwriter, Finance', steps: [
    { role: 'agent', to: 'home', t: 'The agent’s day', s: 'Overview shows premium against target, renewals due, open tasks and suggested next actions. Product tiles are greyed out when the agent’s licence, status or appointment does not allow them.' },
    { role: 'agent', to: 'q-MOT', t: 'Quote with live premium', s: 'Change the IDV adjustment or add-ons: the premium card updates from the configured rating tables. Click “Save as v1”, then “Select v1 & start proposal”. Set the IDV adjustment to 15% to trigger an underwriting referral.' },
    { role: 'agent', to: 'quotes', t: 'Versions never change', s: 'Every save is a frozen version with its input hash, rule version and configuration version. Open a quote to compare versions side by side.' },
    { role: 'uw', to: 'referrals', t: 'Referral within authority', s: 'The underwriter sees why the case was referred and the evidence. Property at ₹140 Cr is above authority and can only be escalated. Accept REF-26-0313 with a loading and a rationale: a new version with the loaded premium is created.' },
    { role: 'agent', to: 'policies', t: 'Policy and renewal book', s: 'After payment and issuance, the policy appears here with its commission line and receipt. Open any policy for the 360° view: endorsement, cancellation, documents, claims.' },
    { role: 'fin', to: 'receipts', t: 'Receipt in the ledger', s: 'The provider-confirmed payment became a receipt and was allocated to the policy. Cash above the limit is refused; a dishonoured cheque voids the policy.' }
  ] },
  { id: 'money', name: 'Collect, reconcile and close', mins: 6, who: 'Finance, India Head', steps: [
    { role: 'fin', to: 'finance', t: 'Finance dashboard', s: 'Premium written, collected, receivable, GST and TDS come from the journal. The month-close list shows what is still open.' },
    { role: 'fin', to: 'receipts', t: 'Receipt ledger', s: 'Record a receipt, allocate it to a policy, realise or dishonour a cheque, refund unallocated money. Try “Record receipt” with Cash and ₹75,000.' },
    { role: 'fin', to: 'recon', t: 'Bank reconciliation', s: 'Click “Auto-match exact items”, confirm suggested lines, create a receipt from an unknown bank credit and book bank charges. The statement must agree before month close.' },
    { role: 'fin', to: 'ledger', t: 'Commission ledger and payout', s: 'Each commission line shows its rule version and calculation. The person who prepared the payout batch cannot approve it.' },
    { role: 'fin', to: 'reports', t: 'Reports and GL export', s: 'Nine standard reports with CSV download. The journal export is blocked while any account has no GL code.' },
    { role: 'nh', to: 'finance', t: 'India Head view', s: 'The India Head sees the same finance figures, read only, with commission as a percentage of premium against the board policy.' }
  ] },
  { id: 'govern', name: 'Configure and govern', mins: 7, who: 'Admin, India Head, Regional Head, Compliance', steps: [
    { role: 'admin', to: 'studio', t: 'Configuration studio', s: 'Change the insurer OD discount or any rate. The impact table shows the effect on reference quotes. Enter a reason and submit: it does not go live yet.' },
    { role: 'nh', to: 'approvals', t: 'Second approver', s: 'The India Head approves the configuration version. The author cannot approve it. After approval, new quotes use the new rates; saved quote versions keep the old ones.' },
    { role: 'admin', to: 'hierarchy', t: 'Agent hierarchy setup', s: 'Add a level (Cluster), create a unit, move a branch under it. Levels, managers and approval authority are configuration.' },
    { role: 'admin', to: 'roles', t: 'Users and permissions', s: 'Tick or clear a permission, add a user, change a role. Every change is audited.' },
    { role: 'rh', to: 'approvals', t: 'Hierarchy changes need approval', s: 'Moving an agent between branches waits for the Regional Head. Past policies and commission keep their snapshot.' },
    { role: 'cmp', to: 'controls', t: 'Controls test', s: 'The blueprint’s 16 acceptance scenarios plus the platform’s own controls run live against the same logic as the demo.' },
    { role: 'cmp', to: 'audit', t: 'Audit trail', s: 'Every step above is here with who, when, before and after values and a correlation ID.' }
  ] },
  { id: 'claims', name: 'Claim and service a policy', mins: 6, who: 'Agent, Operations, Claims Manager, Finance', steps: [
    { role: 'agent', to: 'claims', t: 'Intimate a claim', s: 'Click “Intimate claim”. A future loss date or an unpaid policy is refused; late notices and early claims are flagged, not blocked.' },
    { role: 'ops', to: 'claims', t: 'Documents, survey and assessment', s: 'Open a claim, tick received documents, assign a surveyor and save the assessment. The reserve moves to the payable amount.' },
    { role: 'clm', to: 'claims', t: 'Authority', s: 'CL-26-7815 is above the executive limit, so only the Claims Manager can approve it.' },
    { role: 'fin', to: 'claims', t: 'Payment', s: 'Finance releases payment and cannot exceed the approved amount. Reserve and payment post to the journal.' },
    { role: 'agent', to: 'policies', t: 'Endorsement and cancellation', s: 'Open a policy, choose “Request endorsement” and change the effective date: the premium is pro-rata by days remaining. “Cancellation” returns unexpired premium; a paid claim removes the refund.' },
    { role: 'ops', to: 'service', t: 'Servicing queue', s: 'Operations completes the endorsement. Additional premium is collected first; return premium goes to Finance as a pending refund.' }
  ] },
  { id: 'manage', name: 'Management view', mins: 5, who: 'Branch, Region, LOB, India', steps: [
    { role: 'sm', to: 'dash', t: 'Branch manager', s: 'Team production, productive agents, funnel and management attention. Click the ⓘ on any KPI to open its definition.' },
    { role: 'rh', to: 'dash', t: 'Regional Head', s: 'Same cockpit one level up: branches against target, leaderboard and pending work.' },
    { role: 'lob', to: 'dash', t: 'LOB Head', s: 'Health portfolio across regions. The LOB Head cannot see member-level health details.' },
    { role: 'nh', to: 'dash', t: 'India Head cockpit', s: 'National production, capacity, risk and control. Open Risk & control for licensing and reconciliation exceptions.' },
    { role: 'nh', to: 'portfolio', t: 'Motor portfolio', s: 'Segments, vehicle age, NCB, cover, makes, loss ratio, fleet accounts and the 90-day renewal pipeline.' },
    { role: 'nh', to: 'kpireg', t: 'KPI register', s: 'Every number links to one definition: owner, formula, source, refresh and drill-down permission.' }
  ] }
];
const tourOf = () => S.tour && TOURS.find(t => t.id === S.tour.id);
function tourGo() {
  const T = tourOf(); if (!T) return; const st = T.steps[S.tour.i];
  if (S.role !== st.role) { const from = S.role; S.role = st.role; S.asst = null; log('Access', `Guided tour: perspective ${roleName(from)} → ${roleName(S.role)}`); }
  S.modal = null; const same = (location.hash || '').replace(/^#/, '') === st.to; location.hash = st.to; if (same) render();
}
ACT.tourmenu = () => openModal(`<h3>Guided demo tour</h3><p class="muted small" style="margin:0">Pick a storyline. The tour switches role and screen for you; step through with Next.</p><div class="grid" style="gap:10px">${TOURS.map(t => `<button class="ptile" data-act="tourstart" data-id="${t.id}" style="grid-template-columns:1fr"><b>${esc(t.name)}</b><span>${t.steps.length} steps · about ${t.mins} minutes · ${esc(t.who)}</span></button>`).join('')}</div><div class="row"><span class="spacer"></span><button class="btn quiet" data-act="close">Close</button></div>`);
ACT.tourstart = t => { S.tour = { id: t.dataset.id, i: 0 }; log('Tour', `Guided tour “${tourOf().name}” started`); S.modal = null; tourGo(); };
ACT.tournext = () => { const T = tourOf(); if (S.tour.i < T.steps.length - 1) { S.tour.i++; tourGo(); } else ACT.tourend(); };
ACT.tourprev = () => { if (S.tour.i > 0) { S.tour.i--; tourGo(); } };
ACT.tourend = () => { S.tour = null; render(); };

const _renderTour = render;
render = function () {
  _renderTour(); document.body.classList.toggle('touring', !!S.tour);
  const T = tourOf(); if (!T) return; const st = T.steps[S.tour.i]; const last = S.tour.i === T.steps.length - 1;
  const el = document.createElement('div'); el.className = 'tour'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Guided tour');
  el.innerHTML = `<div class="tour-top"><span class="chip brand">${esc(T.name)}</span><span class="small muted">Step ${S.tour.i + 1} of ${T.steps.length} · viewing as <b style="color:var(--ink)">${esc(roleName(st.role))}</b></span><span class="spacer"></span><button class="btn sm quiet" data-act="tourend">End tour</button></div><div class="tour-dots">${T.steps.map((_, i) => `<i class="${i < S.tour.i ? 'done' : i === S.tour.i ? 'cur' : ''}"></i>`).join('')}</div><b>${esc(st.t)}</b><p>${esc(st.s)}</p><div class="row"><button class="btn sm quiet" data-act="tourprev" ${S.tour.i ? '' : 'disabled'}>Back</button><span class="spacer"></span><button class="btn sm primary" data-act="tournext">${last ? 'Finish' : 'Next'}</button></div>`;
  document.getElementById('app').appendChild(el);
};
/* header button */
const _shellTour = shell;
shell = function (c) { return _shellTour(c).replace('<button class="aibtn"', `<button class="btn quiet" data-act="tourmenu" style="white-space:nowrap">${I.flow} Tour</button><button class="aibtn"`); };

/* ---------------- controls for servicing ---------------- */
CTL.push(
  ['Endorsement and cancellation premiums are pro-rata by days and follow the rules', 'policies', () => { const cfg = clone(S.cfg); const p = { premium: 36500, start: '2026-01-01', end: '2026-12-31' }; const half = D.endorsePremium(cfg, p, 'add', '2026-07-02'); const full = D.endorsePremium(cfg, p, 'add', '2026-01-01'); const out = D.endorsePremium(cfg, p, 'add', '2027-02-01'); const fl = D.cancelRefund(cfg, p, 'Free-look cancellation', '2026-03-01', false); const cl = D.cancelRefund(cfg, p, 'Vehicle sold', '2026-03-01', true); const sp = D.cancelRefund(cfg, p, 'Vehicle sold', '2026-07-02', false); return [half.days === 183 && full.amount === Math.round(36500 * cfg.service.addPct / 100) && half.amount < full.amount && !out.ok && !fl.ok && cl.refund === 0 && sp.refund > 0 && sp.refund < Math.round(36500 * 0.5), `Add at mid-year: ${half.days}/${half.total} days = ${inr(half.amount)} against full-year ${inr(full.amount)}; effective date outside the period refused; free-look after ${fl.used} days refused; refund after a claim ${inr(cl.refund)}; mid-year cancellation refunds ${inr(sp.refund)} after ${cfg.service.retainPct}% retention.`]; }],
  ['Endorsement premium and cancellation refunds reach the journal and it still balances', 'finance', () => { const st = clone(S); const p = st.policies.find(x => x.payStatus === 'Received' && x.prod === 'MOT' && !x.status); const r0 = FIN.tb(FIN.journal(st)); p.endorsements = [{ id: 'END-T1', what: 'Add vehicle', premium: 5900, at: Date.now() }, { id: 'END-T2', what: 'Remove vehicle', premium: -2360, at: Date.now() }]; const q = st.policies.find(x => x !== p && x.payStatus === 'Received' && !x.status); q.status = 'Cancelled'; q.refund = 4000; const r1 = FIN.tb(FIN.journal(st)); const gwpMove = -(r1.bal(ACC.gwp) - r0.bal(ACC.gwp)); return [Math.abs(r1.dr - r1.cr) < 1 && Math.abs(gwpMove - (5000 - 2000 - 4000 / 1.18)) < 1 && r1.bal(ACC.refund) < r0.bal(ACC.refund), `Journal still balances at ${inr(r1.dr)}; GWP moved ${inr(gwpMove)} net of the return endorsement and cancellation; refund payable up by ${inr(r0.bal(ACC.refund) - r1.bal(ACC.refund))}.`]; }]
);
