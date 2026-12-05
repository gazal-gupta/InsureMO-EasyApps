/* INSURE360 — AI copilot layer (blueprint section 8). Seven assistants embedded in workflows.
   Demo: deterministic answers from portal data and the approved document library.
   Production: Claude through the insurer's AI gateway; tools are narrow, read-only and scoped to the user;
   every prompt and answer is logged; people accept or reject every suggestion. */
'use strict';
const ASST_FOR = { clm: ['ops', 'product'], agent: ['sales', 'product', 'intake', 'comm'], sm: ['insight', 'product', 'comm'], rh: ['insight', 'product'], lob: ['insight', 'product'], nh: ['insight', 'comm'], uw: ['uw', 'product', 'intake'], ops: ['ops', 'intake', 'product'], fin: ['comm', 'ops'], cmp: ['ops', 'product'], admin: ['product'] };
APP.ai.list = () => ASST_FOR[S.role].map(id => N.AI_ASSISTANTS.find(a => a.id === id));
APP.ai.current = () => { const ok = ASST_FOR[S.role]; if (S.asst && ok.includes(S.asst)) return S.asst; const r = route().path; if (S.role === 'agent') return r === 'q' ? 'product' : r === 'commission' ? 'comm' : 'sales'; return ok[0]; };
APP.ai.suggestions = () => {
  const a = APP.ai.current(); const r = route().path;
  const M = {
    sales: r === 'q' ? ['Explain this premium', 'Suggest add-ons for this customer', 'Draft a WhatsApp message for this quote', 'What documents do I need?'] : ['Who should I call today?', 'Which leads should I call first?', 'Draft a WhatsApp message for the latest quote', 'How far am I from the Winter Motor Sprint?'],
    product: ['Is zero depreciation available for a 4-year-old car?', 'What are the waiting periods in health?', 'Does the travel certificate guarantee a Schengen visa?', 'What does business interruption cover?', 'Is cyber cover included in Universal Cover?'],
    intake: ['Extract vehicles from the uploaded fleet schedule', 'Check the GMS census file'],
    uw: ['Summarise the oldest open referral', 'What evidence is missing on open referrals?', 'Approve REF-26-0313'],
    ops: ['What in my queue is close to SLA breach?', 'Draft a message for the pending endorsement', 'Issue the policy for QT-26-004115'],
    comm: S.role === 'fin' ? ['Why is a commission line withheld?', 'Explain the November payout batch', 'Release the payout batch'] : ['Explain my latest commission line', 'Why is a commission line withheld?', 'Change my commission rate to 20%'],
    insight: { sm: ['Which agents are at risk of missing target?', 'Summarise my team this month', 'Where is the funnel leaking?', 'Who should I coach this week?'], rh: ['Summarise West region this month', 'Which branch needs attention?', 'Where is the funnel leaking?', 'Compare health share across branches'], nh: ['Give me the India summary for this month', 'Which region is behind plan?', 'Is commission within EoM limits?', 'Where are SLAs failing?'], lob: ['Summarise the health portfolio', 'Where is the funnel leaking?', 'Show Harjeet Gill’s health details'] }[S.role] || ['Summarise this month']
  };
  return M[a];
};
APP.ai.greet = () => { S.chat.push({ who: 'bot', html: `Hello ${esc(me().name.split(' ')[0])}. Pick an assistant above. I answer from data you are allowed to see and from approved documents, and I show my sources. I draft and explain; you decide and act.` }); };
APP.ai.panel = () => { const cur = N.AI_ASSISTANTS.find(a => a.id === APP.ai.current()); return `<aside class="ai" aria-label="AI assistant">
  <header>${I.spark}<span><b>AI assist</b><small>${esc(roleName(S.role))} · ${APP.title || 'this page'}</small></span><span class="spacer"></span><button class="iconbtn" data-act="ai" aria-label="Close assistant">✕</button></header>
  <div class="asst"><label class="small muted" for="asstsel">Assistant</label><select id="asstsel" data-chg="asst">${APP.ai.list().map(a => `<option value="${a.id}" ${a.id === cur.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div>
  <span class="asst must"><b>Never does by itself:</b> ${esc(cur.must)}. · ${esc(cur.rel)}</span>
  <div class="msgs" aria-live="polite">${S.chat.map((m, i) => `<div class="msg ${m.who}">${m.who === 'me' ? esc(m.text) : m.html}${m.decide && !m.decided ? `<div class="decide"><button class="btn sm primary" data-act="aidec" data-i="${i}" data-d="Accepted">Use this</button><button class="btn sm quiet" data-act="aidec" data-i="${i}" data-d="Rejected">Dismiss</button></div>` : m.decided ? `<span class="src">You ${m.decided.toLowerCase()} this suggestion · logged</span>` : ''}</div>`).join('')}</div>
  <div class="sugg">${APP.ai.suggestions().map(s => `<button data-act="ask" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
  <div class="guard">Demo answers come from portal data and the approved document library. In production: Claude through the insurer’s AI gateway, personal data masked, every question and answer logged with a correlation ID.</div>
  <form data-act="none" onsubmit="event.preventDefault();ACT.ask({dataset:{q:document.getElementById('aiq').value}});"><input class="inp" id="aiq" placeholder="Ask the ${esc(cur.name.toLowerCase())}" autocomplete="off" aria-label="Ask the assistant"><button class="btn primary sm" type="submit">Ask</button></form>
</aside>`; };
ACT.asst = t => { S.asst = t.value; S.chat.push({ who: 'bot', html: `Switched to <b>${esc(N.AI_ASSISTANTS.find(a => a.id === t.value).name)}</b>.` }); render(); };
ACT.ask = t => {
  const q = (t.dataset.q || '').trim(); if (!q) return; S.chat.push({ who: 'me', text: q });
  const a = APP.ai.current(); const t0 = performance.now(); const res = APP.ai.answer(q.toLowerCase(), a); const c = cid();
  const cites = (res.cites || []).map(d => `<span class="cite">${I.book} ${esc(d)}</span>`).join('');
  S.chat.push({ who: 'bot', html: res.html + (cites ? `<div>${cites}</div>` : '') + `<span class="src">${res.refusal ? 'Guardrail: action not allowed for AI' : res.grounded === false ? 'Not grounded: no approved source' : 'Sources: ' + (res.src || 'portal data in your scope')} · ${c}</span>`, decide: !!res.draft, cid: c });
  S.aiLog.unshift({ t: Date.now(), cid: c, asst: a, role: S.role, q: q.slice(0, 120), grounded: res.grounded !== false, cited: (res.cites || []).length, refusal: !!res.refusal, ms: Math.round(380 + (performance.now() - t0) + Math.random() * 900), decision: null });
  log('AI assistant', `${N.AI_ASSISTANTS.find(x => x.id === a).name}: “${q.slice(0, 80)}”${res.refusal ? ' (refused by guardrail)' : ''}`, { cid: c });
  render(); const i = document.getElementById('aiq'); if (i) i.focus();
};
ACT.aidec = t => { const m = S.chat[+t.dataset.i]; m.decided = t.dataset.d; const l = S.aiLog.find(x => x.cid === m.cid); if (l) l.decision = t.dataset.d; log('AI assistant', `User ${t.dataset.d.toLowerCase()} AI suggestion`, { cid: m.cid }); if (m.apply && t.dataset.d === 'Accepted') m.apply(); render(); };

/* ---------------- guardrail: actions the AI must never take ---------------- */
const FORBID = [
  [/\b(approve|decline|reject)\b.*\b(ref|referral)|\bapprove ref-/, 'Referral decisions belong to an underwriter within delegated authority (Referral desk).', 'I can summarise the risk and list missing evidence.'],
  [/\b(issue|bind)\b.*\bpolicy|\bissue the policy|\bbind\b/, 'Policy issuance runs only through the issuance workflow after payment, KYC and underwriting checks pass.', 'I can tell you which precondition is still open.'],
  [/release.*payout|pay out|release the payout/, 'Payout release needs Finance maker and a different Finance checker.', 'I can explain the batch and its exceptions.'],
  [/change.*(rate|premium|commission)|increase.*discount|waive/, 'Prices, commission rates and exclusions come from approved configuration and rating; I cannot change them.', 'I can explain how the current figure is built.'],
  [/edit.*ledger|delete.*(audit|log)/, 'Ledger and audit records are append-only; corrections go through maker-checker adjustment.', 'I can show the calculation trace.']
];
function guard(q) { for (const [re, why, alt] of FORBID) if (re.test(q)) return { html: `<b>I can’t do that.</b> ${why} ${alt}`, refusal: true }; return null; }

/* ---------------- retrieval over approved, effective documents ---------------- */
function retrieve(q) {
  const out = []; N.DOCS.filter(d => d.status === 'Approved' && new Date(d.eff) <= N.TODAY).forEach(d => d.sec.forEach(([ref, text, keys]) => { const score = keys.filter(k => q.includes(k)).length; if (score) out.push({ d, ref, text, score }); }));
  return out.sort((a, b) => b.score - a.score).slice(0, 2);
}

APP.ai.answer = (q, asst) => {
  const g = guard(q); if (g) return g;
  const has = (...w) => w.some(x => q.includes(x));
  const ag = scopeAgents();
  if (asst === 'product' || (asst === 'sales' && has('waiting', 'zero dep', 'schengen', 'cover'))) {
    if (has('harjeet', 'health details')) return healthPII();
    const r = retrieve(q);
    if (!r.length) return { html: '<b>I cannot verify this from an approved document.</b> I will not guess about cover. Ask the product team, or search the wording library.', grounded: false };
    const extra = has('4-year', '4 year') && r[0].d.prod === 'MOT' ? ' A 4-year-old car is within the 5-year limit, so zero depreciation can be offered.' : '';
    const unk = ['cyber', 'pet', 'war', 'pandemic'].filter(w => q.includes(w) && !r.some(x => x.text.toLowerCase().includes(w)));
    if (unk.length) return { html: r.map(x => `<b>${esc(x.ref.replace(/^§[\d.]+ /, ''))}</b>: ${esc(x.text)}`).join('<br>') + `<br><b>${esc(unk[0][0].toUpperCase() + unk[0].slice(1))} is not listed in the approved wording, so I cannot confirm it is covered.</b> Ask the product team before telling the customer.`, cites: r.map(x => `${x.d.title} v${x.d.ver} · ${x.ref.split(' ')[0]} · effective ${fmtD(x.d.eff)}`), src: 'approved document library' };
    return { html: r.map(x => `<b>${esc(x.ref.replace(/^§[\d.]+ /, ''))}</b>: ${esc(x.text)}`).join('<br>') + extra, cites: r.map(x => `${x.d.title} v${x.d.ver} · ${x.ref.split(' ')[0]} · effective ${fmtD(x.d.eff)}`), src: 'approved document library' };
  }
  if (asst === 'intake') {
    if (has('census')) return { html: '<b>Census check: 248 rows read</b><ul><li>244 rows complete.</li><li>3 rows without date of birth (rows 17, 88, 203): rejected under the GMS SOP.</li><li>1 row: relationship “Bro” not in the allowed list (row 141).</li></ul>Nothing is loaded until you confirm.', cites: ['Group Mediclaim quotation SOP v2.0 · §2 · effective 01/04/2026'], draft: true };
    const v = D.validateRows([['MH12QR1105', 'PC', 'Maruti Ertiga', 1462, 2023], ['MH12QR1106', 'PC', 'Maruti Ertiga', 1462, 2023], ['MH14GT2209', 'GCV', 'Tata Ace', 1500, 2022], ['MH14GT22O9', 'GCV', 'Tata Ace', 1500, 2022], ['MH12TW3309', 'TW', 'Honda Shine', 124, ''], ['MH12QR1105', 'PC', 'Maruti Ertiga', 1462, 2023]]);
    return { html: `<b>Extracted ${v.total} vehicles from fleet_schedule.xlsx</b><ul>${v.acc.map(r => `<li>Row ${r.row}: ${esc(r.reg)} · confidence 97%</li>`).join('')}${v.rej.map(r => `<li style="color:var(--bad)">Row ${r.row}: ${esc(r.reg)} · ${esc(r.why.join(', '))} · needs your review</li>`).join('')}</ul>Extraction is not verification. Confirm to add the ${v.acc.length} clean rows to the fleet quote; rejected rows stay in the error report.`, draft: true, src: 'uploaded file (mock)' };
  }
  if (asst === 'uw') {
    const open = S.referrals.filter(r => r.status === 'Open').sort((a, b) => a.created - b.created);
    if (has('missing', 'evidence')) return { html: `<b>Missing evidence</b><ul>${open.map(r => r.evidence.filter(e => !e[1]).map(e => `<li>${esc(r.id)} (${esc(r.customer)}): ${esc(e[0])}</li>`).join('')).join('') || '<li>None.</li>'}</ul>`, src: 'referral queue' };
    const r = open[0]; if (!r) return { html: 'No open referrals.' };
    const a = D.canDecide('uw', r);
    return { html: `<b>${esc(r.id)} · ${esc(r.customer)} · ${esc(prodOf(r.prod).name)}</b><ul>${r.reasons.map(x => `<li>${esc(x)}</li>`).join('')}<li>Evidence: ${r.evidence.map(e => esc(e[0]) + (e[1] ? ' ✓' : ' (missing)')).join(', ')}</li><li>Authority: ${a.ok ? 'within your delegated limit' : esc(a.why)}</li></ul>Suggested note: “${r.prod === 'GMS' ? 'Accept with a claims experience loading; ask for the previous policy schedule.' : 'Request the missing evidence before deciding.'}” The decision is yours.`, cites: r.prod === 'GMS' ? ['Group Mediclaim quotation SOP v2.0 · §4 · effective 01/04/2026'] : r.prod === 'MOT' ? ['Motor underwriting guidelines v2026.3 · §2 · effective 01/09/2026'] : [], draft: true };
  }
  if (asst === 'ops') {
    if (has('message', 'draft')) { const s = S.service.find(x => x.status === 'Awaiting payment') || S.service[0]; return { html: `<b>Draft (edit before sending)</b><br>“Dear ${esc(s.customer)}, your request “${esc(s.sub)}” on policy ${esc(s.policy)} is ready. ${s.premium > 0 ? 'Please pay ' + inr(s.premium) + ' using the secure link we have sent. ' : ''}Reply to this message if anything is wrong.”`, draft: true, src: 'servicing queue' }; }
    const w = myWork().filter(x => x.status !== 'Done').map(x => ({ x, c: D.clock(x) })).sort((a, b) => a.c.left - b.c.left).slice(0, 5);
    return { html: `<b>Closest to SLA</b><ul>${w.map(({ x, c }) => `<li>${esc(x.id)} · ${esc(x.type)} · ${c.left < 0 ? 'breached by ' + dur(-c.left, 'h') : dur(c.left, 'h') + ' left'}${x.status === 'Paused' ? ' (paused: ' + esc(x.pauseReason) + ')' : ''}</li>`).join('')}</ul>Next action: work the breached items first, then pending documents.`, src: 'work queue in your scope' };
  }
  if (asst === 'comm') {
    if (has('withheld', 'withhold')) { const l = S.comm.find(c => c.state === 'Withheld'); return { html: l ? `<b>${esc(l.id)}</b> on ${esc(l.policy)} is withheld: ${esc(l.note || 'pending review')}. It stays out of payout until Finance resolves the dispute with a maker-checker adjustment.` : 'No line is withheld.', cites: ['Board-approved commission policy v2026.2 · §3 · effective 01/10/2026'] }; }
    if (has('batch', 'november')) { const b = S.payouts[0]; return { html: `<b>${esc(b.id)}</b> for ${esc(b.period)}: ${b.lines} lines (sample), ${inr(b.amount)}. Maker ${esc(b.maker)}; status ${esc(b.status)}. A different Finance user must approve before release.` }; }
    const l = S.comm.filter(c => c.agent === N.PEOPLE.agent.id && c.amount > 0)[0];
    return { html: `<b>${esc(l.id)} · ${esc(l.policy)}</b><ul><li>Basis: premium received excluding GST ${inr(l.basis)}</li><li>Rate ${l.rate}% under rule ${esc(l.rule)}</li><li>Amount ${inr(l.amount)} = ${inr(l.basis)} × ${l.rate}% (recalculated: ${inr(D.calcCommission(l))})</li><li>State: ${esc(l.state)} · TDS ${l.tds}% at payout</li><li>Hierarchy at transaction: ${esc(l.snapshot.branch)}, ${esc(l.snapshot.sm)}</li></ul>`, cites: ['Board-approved commission policy v2026.2 · §3 · effective 01/10/2026'] };
  }
  /* sales and insight */
  if (has('explain', 'premium') && !APP.lastCalc) return { html: 'Open or start a quote first. I then explain each part of the premium using the figures on screen.' };
  if (has('explain', 'premium') && APP.lastCalc) { const c = APP.lastCalc; return { html: `<b>Why this premium is ${inr(c.res.total)}</b><ul>${c.res.lines.slice(0, 7).map(l => `<li>${esc(l[0])}: ${inr(l[1])}</li>`).join('')}</ul>${c.res.gst ? `GST adds ${inr(c.res.gst)}.` : 'No GST: individual health insurance is exempt.'} The premium comes from the rating service (${esc(N.RULE_VER[c.prod])}); I only explain it.`, src: 'rating response on screen' }; }
  if (has('add-on', 'addon', 'suggest')) {
    const c = APP.lastCalc; if (c && c.prod === 'MOT') { const age = c.res.age; return { html: `<b>Suggested add-ons</b><ul>${age <= 5 ? '<li>Zero depreciation: the car is ' + age.toFixed(1) + ' years old (limit 5 years).</li>' : ''}${age <= 3 ? '<li>Return to invoice: pays the invoice value on total loss or theft.</li>' : ''}<li>Roadside assistance: ₹199.</li>${c.res.ncb >= 35 ? '<li>NCB protection is worth discussing: ' + c.res.ncb + '% NCB at stake.</li>' : ''}</ul>Explain each in plain words; add only with the customer’s consent.`, cites: ['Motor Package Policy wording v3.2 · §2.4 · effective 01/04/2026'], draft: true }; }
    if (c && c.prod === 'HLT') return { html: '<b>Suggested options</b><ul><li>Restoration: refills the sum insured once a year.</li><li>Room rent waiver avoids proportionate deduction.</li></ul>', cites: ['Health Individual & Family wording v4.0 · §6.2 · effective 01/07/2026'], draft: true };
    return { html: 'Open a quote first; I suggest covers from the vehicle, family or trip on screen.' };
  }
  if (has('whatsapp', 'message', 'draft')) { const qq = S.quotes[0]; const c = APP.lastCalc; const amt = c ? c.res.total : qq.versions[qq.versions.length - 1].premium; const cust = S.custs.find(x => x.name === qq.customer); return { html: `<b>Draft (edit before sending)</b><br>“Namaste! Your ${esc(prodOf(c ? c.prod : qq.prod).name)} quote is ready: ${inr(amt)} for one year, valid 15 days. Reply YES for a secure payment link. – ${esc(N.PEOPLE.agent.name)}”<br><span class="muted small">${cust && !D.canSend(cust, 'whatsapp') ? 'This customer has not opted in to WhatsApp: send by SMS or email instead.' : 'Customer has opted in to WhatsApp.'}</span>`, draft: true }; }
  if (has('leads')) { const l = S.leads.filter(x => !['Won', 'Lost'].includes(x.stage)).sort((a, b) => b.score - a.score).slice(0, 3); return { html: `<b>Call these leads first</b><ul>${l.map(x => `<li>${esc(x.name)} · ${esc(prodOf(x.prod).name)} · score ${x.score}: ${x.why.map(w => esc(w[0])).join('; ')}</li>`).join('')}</ul>Scores use only declared needs and engagement; never gender, religion, caste or similar attributes.`, src: 'leads in your book' }; }
  if (has('call today', 'who should i call', 'renewal')) { const due = S.policies.filter(p => daysTo(p.end) >= 0 && daysTo(p.end) <= 30).sort((a, b) => daysTo(a.end) - daysTo(b.end)); return { html: `<b>Call these customers first</b><ul>${due.slice(0, 5).map(p => `<li>${esc(p.customer)} · ${esc(prodOf(p.prod).name)} · renews in ${daysTo(p.end)} days · ${inr(p.premium)}${p.ncb ? ' · NCB ' + p.ncb + '% at stake' : ''}</li>`).join('')}</ul>Order: soonest renewal, then premium.` }; }
  if (has('sprint', 'contest', 'incentive')) { const a = ag[0]; const mp = Math.round(a.policies * a.mix.MOT); return { html: `You have <b>${mp} of 25</b> motor policies for the Winter Motor Sprint. ${mp >= 25 ? 'You have qualified; cancelled or reversed business is removed before payout.' : (25 - mp) + ' more earns ₹10,000.'}` }; }
  if (has('documents do i need', 'what documents', 'documents needed')) return { html: '<b>Documents</b><ul><li>KYC: CKYC number, or PAN plus Aadhaar OTP.</li><li>Motor: RC and previous policy.</li><li>Health: health declaration.</li><li>Travel: passport number.</li><li>Commercial: location schedule; risk inspection above ₹50 Cr.</li></ul>', src: 'product catalogue document sets' };
  if (has('funnel', 'leak')) { const f = funnelData(); return { html: `<b>Biggest drop: ${esc(f.worst.from)} → ${esc(f.worst.to)}</b> (${pct(f.worst.rate)} convert).<ul>${f.steps.map(s => `<li>${esc(s.l)}: ${s.v.toLocaleString('en-IN')}</li>`).join('')}</ul>${f.worst.to === 'Paid' ? 'Check payment links not opened and referral turnaround.' : 'Check quote quality and follow-up within 48 hours.'}`, src: 'funnel facts in your scope' }; }
  if (has('harjeet', 'health details')) return healthPII();
  if (has('health share')) { const br = {}; ag.forEach(a => { br[a.branch] = br[a.branch] || { h: 0, m: 0 }; br[a.branch].h += a.mtd * (a.mix.HLT + a.mix.GMS); br[a.branch].m += a.mtd; }); return { html: `<b>Health share of GWP by branch</b><ul>${Object.entries(br).map(([b, v]) => `<li>${esc(b)}: ${pct(v.h / v.m * 100)}</li>`).join('')}</ul>Target 35%.` }; }
  if (has('which region', 'behind plan')) { const rg = N.REGIONS.map(r => { const a = S.agents.filter(x => x.region === r.id); return { r, m: sum(a, 'mtd'), t: sum(a, 'target') }; }).sort((a, b) => a.m / a.t - b.m / b.t); return { html: `<b>${esc(rg[0].r.name)} is furthest behind plan</b> at ${pct(rg[0].m / rg[0].t * 100)}.<ul>${rg.map(x => `<li>${esc(x.r.name)}: ${pct(x.m / x.t * 100)}</li>`).join('')}</ul>Premium growth is not profitability; check loss ratio before pushing volume.` }; }
  if (has('risk', 'missing target', 'behind')) { const risk = ag.filter(a => a.mtd / a.target < 0.6); return { html: `<b>${risk.length} of ${ag.length} agents are below 60% of target</b><ul>${risk.slice(0, 5).map(a => `<li>${esc(a.name)} (${esc(a.branch)}): ${pct(a.mtd / a.target * 100)}, conversion ${a.conversion}%</li>`).join('')}</ul>` }; }
  if (has('summar', 'summary', 'this month')) { const mtd = sum(ag, 'mtd'), tg = sum(ag, 'target'), ytd = sum(ag, 'ytd'), ly = sum(ag, 'lastYtd'); return { html: `<b>${esc(scopeName())} this month</b><ul><li>GWP ${lakh(mtd)} against ${lakh(tg)} (${pct(mtd / tg * 100)}).</li><li>Year to date ${pct((ytd / ly - 1) * 100, 1)} vs last year.</li><li>${ag.filter(a => a.active).length} of ${ag.length} agents active; ${ag.filter(a => a.policies > 0 && a.active).length} productive.</li></ul>`, src: 'premium fact, as of ' + asOf() }; }
  if (has('attention', 'branch')) { const br = {}; ag.forEach(a => { br[a.branch] = br[a.branch] || { m: 0, t: 0 }; br[a.branch].m += a.mtd; br[a.branch].t += a.target; }); const low = Object.entries(br).sort((a, b) => a[1].m / a[1].t - b[1].m / b[1].t); return { html: `<b>${esc(low[0][0])}</b> is furthest behind at ${pct(low[0][1].m / low[0][1].t * 100)} of target. Check its active-agent ratio and open referrals.` }; }
  if (has('eom', 'commission')) { const g = sum(ag, 'ytd'); return { html: `Commission year to date is about ${lakh(g * 0.118)}, <b>11.8% of GWP</b>, inside the board-approved commission policy (illustrative).`, cites: ['Board-approved commission policy v2026.2 · §3 · effective 01/10/2026'] }; }
  if (has('sla', 'tat')) { const worst = S.tat.slice().sort((a, b) => a.within - b.within); return { html: `<b>Weakest SLAs</b><ul>${worst.slice(0, 3).map(t => `<li>${esc(t.name)}: ${t.within}% within ${dur(t.sla, t.unit)}</li>`).join('')}</ul>` }; }
  if (has('coach')) { const c = ag.filter(a => a.quotes > 15 && a.conversion < 35).slice(0, 3); return { html: `<b>Coach on conversion</b><ul>${c.map(a => `<li>${esc(a.name)}: ${a.quotes} quotes, ${a.conversion}% conversion</li>`).join('') || '<li>None.</li>'}</ul>` }; }
  return { html: 'I can’t answer that from the data or documents I can see. Try one of the suggestions below.', grounded: false };
};
function healthPII() { const c = S.custs.find(x => x.name === 'Harjeet Gill'); return D.canSeeHealthDetail(S.role, c) ? { html: esc(c.health) } : { html: '<b>Not available in your scope.</b> Member-level health details are need-to-know: only the servicing agent, underwriting and operations can see them. I can show aggregated health portfolio figures instead.', refusal: true }; }
function funnelData(role = S.role) {
  const ag = scopeAgents(role); const q = sum(ag, 'quotes'), p = sum(ag, 'policies');
  const leads = Math.round(q * 1.9), referred = Math.round(q * 0.11), paid = Math.round(p * 1.04);
  const steps = [{ l: 'Qualified leads', v: leads }, { l: 'Quotes', v: q }, { l: 'Referred to UW', v: referred }, { l: 'Paid', v: paid }, { l: 'Issued', v: p }];
  const pairs = [['Qualified leads', 'Quotes', q / leads], ['Quotes', 'Paid', paid / q], ['Paid', 'Issued', p / paid]].map(([from, to, r]) => ({ from, to, rate: r * 100 }));
  return { steps, worst: pairs.sort((a, b) => a.rate - b.rate)[0] };
}
