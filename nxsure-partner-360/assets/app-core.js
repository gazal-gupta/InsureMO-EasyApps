/* INSURE360 — application core: state, helpers, charts, shell (navigation per persona, context bar,
   command palette), router, events. Business logic lives in domain.js; AI in app-ai.js. */
'use strict';
const N = window.NX;
const APP = { screens: {}, ai: {} };
const KEY = 'insure360-v7';
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------------- state ---------------- */
function freshState() {
  return { role: 'agent', brand: 'insure360', aiOpen: false, chat: [], asst: null, quotes: clone(N.QUOTES), policies: clone(N.POLICIES).map(p => ({ ...p, snapshot: { agent: 'AG-W-PUN-0412', branch: 'Pune', sm: 'Rahul Verma', region: 'W' }, endorsements: [] })), onboard: clone(N.ONBOARD),
    audit: N.AUDIT.map((a, i) => ({ ...a, cid: 'c-' + (1000 + i).toString(36) })), approvals: clone(N.APPROVALS), agents: clone(N.AGENTS), ratecard: clone(N.RATECARD).map(r => ({ ...r, ver: '2026.2' })), rcPending: [], contests: clone(N.CONTESTS), kpis: clone(N.KPIS), tat: clone(N.TAT),
    custs: clone(N.CUSTS), leads: clone(N.LEADS), referrals: clone(N.REFERRALS), intents: clone(N.PAYINTENTS), recon: clone(N.RECON_EX), comm: clone(N.COMM), payouts: clone(N.PAYOUTS), catalogue: clone(N.CATALOGUE), work: clone(N.WORK), service: clone(N.SERVICE),
    dsr: clone(N.DSR), access: clone(N.ACCESS_REV), exports: clone(N.EXPORTS), flags: clone(N.FLAGS), delegations: clone(N.DELEGATIONS), consentLog: [], aiLog: [], issued: {}, hierReq: [],
    draft: {}, pay: {}, seq: 4200, polSeq: 300, notifications: [], ui: {}, period: 'MTD',
    cfg: clone(N.CFG_DEFAULT), cfgDraft: null, cfgVer: 1, cfgHist: [{ ver: 1, at: Date.now() - 40 * 86400e3, by: 'Nikhil Shah (Configuration Admin)', reason: 'Initial configuration for go-live', diff: [], snap: clone(N.CFG_DEFAULT) }],
    receipts: clone(N.RECEIPTS), rcptSeq: 4600, bank: clone(N.BANK), bankMatch: {}, bankBooked: {}, settlements: clone(N.SETTLEMENTS), perms: clone(D.PERMS), org: seedOrg(), users: seedUsers(), floats: { 'AG-W-PUN-0412': { balance: 62000, txns: [{ t: Date.now() - 4 * 86400e3, what: 'Top-up · NEFT UTR 4402219', amt: 50000 }, { t: Date.now() - 6 * 86400e3, what: 'Debit · PP-3001-26-00000223-00', amt: -3780 }] } } };
}
function seedOrg() {
  const levels = [{ id: 'india', name: 'India', order: 0, approves: 'Campaign budgets, payout policy', target: true, fixed: true }, { id: 'region', name: 'Region', order: 10, approves: 'Hierarchy changes, discounts up to 10%', target: true, fixed: true }, { id: 'branch', name: 'Branch', order: 30, approves: 'Discounts up to 5%, manager recommendation', target: true, fixed: true }, { id: 'agent', name: 'Agent / POSP / MISP', order: 100, approves: '—', target: true, fixed: true }];
  const nodes = [{ id: 'IN', level: 'india', name: 'India', parent: null, manager: N.PEOPLE.nh.name, active: true }];
  N.REGIONS.forEach(r => { nodes.push({ id: 'R-' + r.id, level: 'region', name: r.name, parent: 'IN', manager: r.head, active: true, rid: r.id }); r.branches.forEach(b => nodes.push({ id: 'B-' + b, level: 'branch', name: b, parent: 'R-' + r.id, manager: N.SM_NAMES[b], active: true })); });
  return { levels, nodes };
}
function seedUsers() { const u = Object.entries(N.PEOPLE).map(([r, p]) => ({ id: p.id, name: p.name, role: r, scope: p.scope, status: 'Active', mfa: r === 'agent' ? 'OTP + device' : 'SSO + authenticator', last: Date.now() - Math.round(Math.random() * 40) * 3600e3 })); u.push({ id: 'U-FIN-03', name: 'Leena D’Souza', role: 'fin', scope: 'India (checker)', status: 'Active', mfa: 'SSO + authenticator', last: Date.now() - 5 * 3600e3 }, { id: 'U-RH-N', name: 'Harpreet Kaur', role: 'rh', scope: 'North', status: 'Active', mfa: 'SSO + authenticator', last: Date.now() - 20 * 3600e3 }, { id: 'U-OPS-04', name: 'Imran Shaikh', role: 'ops', scope: 'West', status: 'Inactive', mfa: 'SSO + authenticator', last: Date.now() - 900 * 3600e3 }); return u; }
function sync() { N.CFG = S.cfg; N.CFG_VER = S.cfgVer; N.UW_AUTH = S.cfg.uwAuth; Object.keys(S.perms).forEach(k => D.PERMS[k] = S.perms[k]); }
const orgNode = id => S.org.nodes.find(n => n.id === id);
const levelOf = id => S.org.levels.find(l => l.id === id);
function regionNodeOf(id) { let n = orgNode(id); while (n && n.level !== 'region') n = orgNode(n.parent); return n; }
function branchNodes() { return S.org.nodes.filter(n => n.active && n.level !== 'india' && n.level !== 'region' && levelOf(n.level).order >= 30 && regionNodeOf(n.id) && regionNodeOf(n.id).rid); }
const smOf = b => (orgNode('B-' + b) || {}).manager || N.SM_NAMES[b] || '—';
let S;
try { S = freshState(); } catch (e) { console.error(e); }
try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); if (o && o.role && D.ROLES[o.role]) S = Object.assign(freshState(), o); } } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------------- helpers ---------------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n, dp = 0) => (n < 0 ? '−' : '') + '₹' + Math.abs(Number(n || 0)).toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const lakh = n => { const a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e7 ? '₹' + (a / 1e7).toFixed(2) + ' Cr' : a >= 1e5 ? '₹' + (a / 1e5).toFixed(1) + ' L' : inr(a)); };
const pct = (n, dp = 0) => (Number(n) || 0).toFixed(dp) + '%';
const pad = n => String(n).padStart(2, '0');
const fmtD = s => { if (!s) return '—'; const [y, m, d] = String(s).slice(0, 10).split('-'); return `${d}/${m}/${y}`; };
const fmtT = t => { const d = new Date(t); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const hm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
const daysTo = s => Math.round((new Date(s) - N.TODAY) / 86400000);
const prodOf = id => N.PRODUCTS.find(p => p.id === id);
const regionOf = id => N.REGIONS.find(r => r.id === id);
const me = () => N.PEOPLE[S.role];
const myAgent = () => S.agents.find(a => a.id === N.PEOPLE.agent.id);
const roleName = r => D.ROLES[r];
const cid = () => 'c-' + Math.random().toString(36).slice(2, 8);
function log(module, what, x = {}) { const e = { t: Date.now(), who: `${me().name} (${roleName(S.role)})`, module, what, ip: '10.4.18.' + (20 + S.audit.length % 200), channel: 'Web', cid: x.cid || cid(), ...x }; S.audit.unshift(e); return e.cid; }
function notify(text) { S.notifications.unshift({ t: Date.now(), text, unread: true }); }
function rag(v, target, lowerBetter) { const ok = lowerBetter ? v <= target : v >= target; const near = lowerBetter ? v <= target * 1.2 : v >= target * 0.85; return ok ? 'ok' : near ? 'warn' : 'bad'; }
function scopeAgents(role = S.role) {
  if (role === 'agent') return S.agents.filter(a => a.id === N.PEOPLE.agent.id);
  if (role === 'sm') return S.agents.filter(a => a.branch === 'Pune');
  if (role === 'rh') return S.agents.filter(a => a.region === 'W');
  return S.agents;
}
const scopeName = (role = S.role) => ({ agent: 'Own book · Pune branch', sm: 'Pune branch', rh: 'West region', lob: 'Health line · India', nh: 'India', uw: 'Assigned referral queues', ops: 'India · work queues', fin: 'Finance scope · India', cmp: 'India · read only, PII restricted', clm: 'India · claims', admin: 'Configuration (no business data)' })[role];
const sum = (arr, f) => arr.reduce((s, x) => s + (typeof f === 'function' ? f(x) : x[f]), 0);

/* ---------------- icons ---------------- */
const IC = (p, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  home: IC('<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>'), grid: IC('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
  plus: IC('<path d="M12 5v14M5 12h14"/>'), file: IC('<path d="M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z"/><path d="M14 3v5h5"/>'),
  shield: IC('<path d="M12 3l8 3v6c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5V6z"/>'), card: IC('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>'),
  coins: IC('<circle cx="9" cy="9" r="5"/><path d="M14.5 5.5A5 5 0 1118.5 14"/><path d="M9 7v4M7 9h4"/>'), user: IC('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  chart: IC('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), users: IC('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 1.5 6 4"/>'),
  check: IC('<path d="M20 6L9 17l-5-5"/>'), clock: IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), flow: IC('<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M6 9v6a2 2 0 002 2h7"/>'),
  tree: IC('<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/>'),
  gear: IC('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
  log: IC('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'), lock: IC('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'),
  trophy: IC('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>'), id: IC('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.8-1.5 2-2 3-2s2.2.5 3 2M14 10h4M14 13h3"/>'),
  car: IC('<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3" y="15" width="18" height="4" rx="1.5"/>', 22), truck: IC('<path d="M2 6h11v10H2zM13 10h5l3 3v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>', 22),
  heart: IC('<path d="M20.8 5.6a5 5 0 00-7.1 0L12 7.3l-1.7-1.7a5 5 0 00-7.1 7.1l8.8 8.8 8.8-8.8a5 5 0 000-7.1z"/>', 22), plane: IC('<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>', 22),
  usersL: IC('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 1.5 6 4"/>', 22),
  building: IC('<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 21v-4h6v4M8 7h2M14 7h2M8 11h2M14 11h2"/>', 22), briefcase: IC('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 13h18"/>', 22),
  bell: IC('<path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 004 0"/>'), search: IC('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', 16),
  spark: IC('<path d="M12 3l1.8 4.7L18 9.5l-4.2 1.8L12 16l-1.8-4.7L6 9.5l4.2-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'), info: IC('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>', 15),
  receipt: IC('<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>'), heart18: IC('<path d="M20.8 5.6a5 5 0 00-7.1 0L12 7.3l-1.7-1.7a5 5 0 00-7.1 7.1l8.8 8.8 8.8-8.8a5 5 0 000-7.1z"/>'), car18: IC('<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3" y="15" width="18" height="4" rx="1.5"/>'),
  layers: IC('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'), inbox: IC('<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5h13L22 12v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6z"/>'),
  scale: IC('<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>'), bank: IC('<path d="M3 10h18L12 4zM5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>'),
  book: IC('<path d="M4 4h10a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M4 16a4 4 0 014-4h10"/>'), eye: IC('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  test: IC('<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/>'), contact: IC('<circle cx="10" cy="8" r="4"/><path d="M3 21c1-4 4-6 7-6s6 2 7 6M19 8v6M16 11h6"/>'), wrench: IC('<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/>')
};
const PIC = { car: I.car, truck: I.truck, heart: I.heart, users: I.usersL, plane: I.plane, building: I.building, briefcase: I.briefcase };

/* ---------------- charts (inline SVG, theme tokens) ---------------- */
const CH = {
  bars(data, o = {}) {
    const w = o.w || 560, h = o.h || 220, pl = 52, pb = 26, pt = 14, max = Math.max(...data.map(d => d.v), o.target || 0, 1) * 1.1; const bw = (w - pl - 10) / Math.max(1, data.length);
    const ticks = [0, 0.5, 1].map(f => max * f);
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.label || 'Bar chart')}">${ticks.map(t => { const y = h - pb - (t / max) * (h - pb - pt); return `<line class="axis" x1="${pl}" x2="${w - 6}" y1="${y}" y2="${y}"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end">${o.fmt ? o.fmt(t) : Math.round(t)}</text>`; }).join('')}
      ${data.map((d, i) => { const bh = (Math.max(0, d.v) / max) * (h - pb - pt); const x = pl + i * bw + bw * 0.18; return `<rect x="${x}" y="${h - pb - bh}" width="${bw * 0.64}" height="${Math.max(bh, 1)}" rx="4" fill="${d.c || 'var(--c1)'}"><title>${esc(d.l)}: ${o.fmt ? o.fmt(d.v) : d.v}</title></rect><text x="${x + bw * 0.32}" y="${h - 8}" text-anchor="middle">${esc(d.l)}</text>`; }).join('')}
      ${o.target ? `<line x1="${pl}" x2="${w - 6}" y1="${h - pb - (o.target / max) * (h - pb - pt)}" y2="${h - pb - (o.target / max) * (h - pb - pt)}" stroke="var(--amber)" stroke-dasharray="5 4" stroke-width="2"/>` : ''}</svg>`;
  },
  lines(series, labels, o = {}) {
    const w = o.w || 620, h = o.h || 230, pl = 56, pb = 26, pt = 12; const all = series.flatMap(s => s.v); const max = Math.max(...all, 1) * 1.08;
    const X = i => pl + i * (w - pl - 14) / (labels.length - 1), Y = v => h - pb - v / max * (h - pb - pt);
    const ticks = [0, 0.5, 1].map(f => max * f); const s0 = series[0];
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.label || 'Trend')}"><defs><linearGradient id="ar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c1)" stop-opacity=".18"/><stop offset="1" stop-color="var(--c1)" stop-opacity="0"/></linearGradient></defs>${ticks.map(t => `<line class="axis" x1="${pl}" x2="${w - 6}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${pl - 6}" y="${Y(t) + 4}" text-anchor="end">${o.fmt ? o.fmt(t) : Math.round(t)}</text>`).join('')}
      ${labels.map((l, i) => i % (o.every || 2) === 0 || i === labels.length - 1 ? `<text x="${X(i)}" y="${h - 8}" text-anchor="middle">${esc(l)}</text>` : '').join('')}
      ${o.area && s0 ? `<polygon fill="url(#ar)" points="${X(0)},${Y(0)} ${s0.v.map((v, i) => X(i) + ',' + Y(v)).join(' ')} ${X(s0.v.length - 1)},${Y(0)}"/>` : ''}
      ${series.map(s => `<polyline fill="none" stroke="${s.c}" stroke-width="${s.dash ? 2 : 2.6}" ${s.dash ? 'stroke-dasharray="5 5"' : ''} stroke-linecap="round" stroke-linejoin="round" points="${s.v.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/>${s.dash ? '' : `<circle cx="${X(s.v.length - 1)}" cy="${Y(s.v[s.v.length - 1])}" r="4" fill="${s.c}"/>`}`).join('')}</svg>`;
  },
  donut(parts, o = {}) {
    const total = parts.reduce((s, p) => s + p.v, 0) || 1; let a = -Math.PI / 2; const r = 62, cx = 80, cy = 80;
    const segs = parts.filter(p => p.v > 0).map(p => { const da = Math.min(p.v / total * Math.PI * 2, Math.PI * 2 - 0.0001); const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a); a += da; const x2 = cx + r * Math.cos(a), y2 = cy + r * Math.sin(a); return `<path d="M${x1} ${y1} A${r} ${r} 0 ${da > Math.PI ? 1 : 0} 1 ${x2} ${y2}" stroke="${p.c}" stroke-width="22" fill="none"><title>${esc(p.l)} ${(p.v / total * 100).toFixed(1)}%</title></path>`; }).join('');
    return `<div class="row" style="gap:18px;align-items:center;flex-wrap:nowrap"><svg class="chart" viewBox="0 0 160 160" style="max-width:150px" role="img" aria-label="${esc(o.label || 'Mix')}">${segs}<text x="80" y="76" text-anchor="middle" style="font-size:12px">${esc(o.center1 || '')}</text><text x="80" y="94" text-anchor="middle" style="font-size:14px;font-weight:700;fill:var(--ink)">${esc(o.center2 || '')}</text></svg>
      <div class="legend" style="flex-direction:column;gap:6px">${parts.map(p => `<span><i style="background:${p.c}"></i>${esc(p.l)} · <b style="color:var(--ink)">${(p.v / total * 100).toFixed(0)}%</b></span>`).join('')}</div></div>`;
  },
  progress(v, t, cls = '') { const p = Math.max(0, Math.min(100, t ? v / t * 100 : 0)); return `<div class="bar ${cls || (p >= 100 ? '' : p >= 75 ? 'amber' : 'bad')}" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`; }
};
const PCOL = { MOT: 'var(--c1)', FLT: 'var(--c5)', HLT: 'var(--c2)', GMS: 'var(--c3)', TRV: 'var(--c4)', PRP: 'var(--c6)', UNI: 'var(--c7)' };

function dur(v, unit) { if (unit !== 'h') return v + ' ' + unit; if (v < 1) return Math.round(v * 60) + ' min'; if (v >= 48) return (Math.round(v / 24 * 10) / 10) + ' days'; return (Math.round(v * 10) / 10) + ' h'; }
function kpiTile(lab, val, foot, extra = '', kref) { return `<div class="card kpi"><span class="lab">${esc(lab)}${kref ? `<button class="ki" data-act="kdef" data-k="${esc(kref)}" aria-label="Definition of ${esc(kref)}" title="KPI definition">${I.info}</button>` : ''}</span><span class="val">${val}</span><div class="foot">${foot || ''}</div>${extra}</div>`; }
const asOf = () => { const d = new Date(); d.setMinutes(Math.floor(d.getMinutes() / 15) * 15); return `${pad(d.getHours())}:${pad(d.getMinutes())} IST`; };

/* ---------------- navigation per persona (blueprint 2.2) ---------------- */
const SOL = ['Solution', [['about', 'Blueprint & architecture', 'layers'], ['controls', 'Controls test', 'test']]];
const NAV = {
  agent: [['Workspace', [['home', 'Overview', 'grid'], ['quote', 'Quote workbench', 'plus'], ['quotes', 'Quotes & versions', 'file'], ['crm', 'Customers & leads', 'contact'], ['policies', 'Policies & renewals', 'shield'], ['portfolio', 'My motor book', 'car18'], ['claims', 'Claims', 'heart18'], ['work', 'My tasks', 'inbox']]], ['Money', [['payments', 'Collections', 'card'], ['receipts', 'Receipts & float', 'receipt'], ['commission', 'My earnings', 'coins']]], ['Me', [['profile', 'Licence & authority', 'id']]], SOL],
  sm: [['Workspace', [['dash', 'Team overview', 'grid'], ['team', 'My agents', 'users'], ['quotes', 'Team quotes', 'file'], ['crm', 'Team customers', 'contact'], ['work', 'Team tasks & SLA', 'inbox'], ['approvals', 'Approvals', 'check']]], ['Distribution', [['portfolio', 'Motor portfolio', 'car18'], ['onboarding', 'Agent onboarding', 'flow'], ['kpi', 'Performance', 'trophy'], ['commission', 'Commission & incentives', 'coins']]], SOL],
  rh: [['Workspace', [['dash', 'Regional overview', 'grid'], ['team', 'Branches & agents', 'users'], ['approvals', 'Approvals', 'check'], ['work', 'Pending work & SLA', 'inbox']]], ['Distribution', [['portfolio', 'Motor portfolio', 'car18'], ['hierarchy', 'Hierarchy & territory', 'tree'], ['onboarding', 'Agent onboarding', 'flow'], ['kpi', 'Performance cockpit', 'trophy'], ['tat', 'TAT & SLA', 'clock'], ['commission', 'Commission', 'coins']]], SOL],
  lob: [['Portfolio', [['dash', 'Health portfolio', 'grid'], ['kpi', 'Performance', 'trophy'], ['tat', 'TAT & SLA', 'clock']]], ['Product', [['referrals', 'Referral queue (view)', 'scale'], ['catalogue', 'Product catalogue', 'book']]], SOL],
  nh: [['Cockpit', [['dash', 'India cockpit', 'grid'], ['team', 'Regions & branches', 'users'], ['kpi', 'Performance', 'trophy'], ['tat', 'TAT & SLA', 'clock'], ['approvals', 'Approvals', 'check'], ['portfolio', 'Motor portfolio', 'car18']]], ['Control centre', [['finance', 'Finance overview', 'bank'], ['commission', 'Commission & EoM', 'coins'], ['compliance', 'Risk & control', 'lock'], ['audit', 'Audit trail', 'log'], ['reports', 'Reports', 'file'], ['kpireg', 'KPI register', 'book']]], SOL],
  uw: [['Workspace', [['referrals', 'Referral desk', 'scale'], ['work', 'My queue', 'inbox'], ['quotes', 'Quotes (read only)', 'file'], ['portfolio', 'Motor portfolio', 'car18']]], ['Reference', [['catalogue', 'Products & rules', 'book']]], SOL],
  ops: [['Work', [['work', 'Work queue', 'inbox'], ['onboarding', 'Agent onboarding', 'flow'], ['team', 'Agents', 'users'], ['hierarchy', 'Hierarchy & territory', 'tree'], ['service', 'Servicing requests', 'wrench'], ['policies', 'Policy book', 'shield'], ['claims', 'Claims register', 'heart18'], ['receipts', 'Receipt ledger', 'receipt']]], ['Control', [['compliance', 'Licence & eligibility', 'lock']]], SOL],
  fin: [['Finance', [['finance', 'Finance dashboard', 'grid'], ['receipts', 'Receipt ledger', 'receipt'], ['recon', 'Reconciliation', 'bank'], ['ledger', 'Commission ledger & payout', 'coins'], ['work', 'Finance queue', 'inbox']]], ['Control', [['contests', 'Incentive campaigns', 'trophy'], ['commission', 'Commission & EoM', 'chart'], ['reports', 'Reports', 'file'], ['kpireg', 'KPI register', 'book']]], SOL],
  clm: [['Claims', [['claims', 'Claims register', 'heart18'], ['work', 'Claims queue', 'inbox'], ['portfolio', 'Motor portfolio', 'car18']]], ['Control', [['reports', 'Reports', 'file'], ['policies', 'Policy book', 'shield']]], SOL],
  cmp: [['Control', [['compliance', 'Risk & control', 'lock'], ['onboarding', 'Compliance review', 'flow'], ['audit', 'Audit trail', 'log'], ['privacy', 'Consent & privacy', 'eye'], ['aiops', 'AI oversight', 'spark'], ['reports', 'Reports', 'file']]], SOL],
  admin: [['Configure', [['studio', 'Configuration studio', 'gear'], ['hierarchy', 'Agent hierarchy setup', 'tree'], ['roles', 'Users, roles & permissions', 'users'], ['catalogue', 'Product catalogue', 'book'], ['rules', 'Commission & authority', 'scale'], ['config', 'KPI, SLA & branding', 'chart'], ['reports', 'Reports', 'file'], ['kpireg', 'KPI register', 'log']]], SOL]
};
const HOME = { agent: 'home', sm: 'dash', rh: 'dash', lob: 'dash', nh: 'dash', uw: 'referrals', ops: 'work', fin: 'finance', cmp: 'compliance', clm: 'claims', admin: 'studio' };
function navCount(p) {
  if (p === 'approvals') return S.approvals.filter(a => !a.done && approvalVisible(a)).length;
  if (p === 'referrals') return S.referrals.filter(r => r.status === 'Open').length;
  if (p === 'work') return myWork().filter(w => w.status !== 'Done').length;
  if (p === 'claims') return S.role === 'clm' || S.role === 'ops' ? (S.claims || []).filter(c => !['Paid', 'Closed', 'Rejected', 'Withdrawn'].includes(c.status)).length : 0;
  if (p === 'recon') return S.recon.filter(r => r.status === 'Open').length;
  if (p === 'receipts') return S.receipts.filter(r => r.status !== 'Dishonoured' && r.status !== 'Refunded' && r.amount - sum(r.alloc, 'amt') > 0).length;
  if (p === 'studio') return S.cfgDraft ? cfgDiff(S.cfg, S.cfgDraft).length : 0;
  if (p === 'quote') return 0;
  return 0;
}
function approvalVisible(a) { return S.role === 'nh' || (S.role === 'rh' && a.level !== 'India Head') || (S.role === 'sm' && a.level === 'Sales Manager'); }
function myWork(role = S.role) { const q = { agent: ['agent'], sm: ['sm', 'agent'], rh: ['sm', 'agent', 'ops'], uw: ['uw'], ops: ['ops'], fin: ['fin'], cmp: ['cmp'], clm: ['clm'] }[role] || []; return S.work.filter(w => q.includes(w.queue) && (role !== 'agent' || w.assignee === 'Gazal Gupta') && (role !== 'rh' || w.region === 'W')); }

/* ---------------- router ---------------- */
function route() { const h = (location.hash || '').replace(/^#/, ''); const [path, ...rest] = h.split('-'); return { path: path || HOME[S.role], arg: rest.join('-') }; }
function go(path) { location.hash = path; }

function shell(content) {
  const r = route(); const unread = S.notifications.filter(n => n.unread).length; const p = me();
  const cur = x => r.path === x || (x === 'quote' && r.path === 'q') || (x === 'quotes' && r.path === 'qv') || (x === 'crm' && r.path === 'cust') || (x === 'policies' && r.path === 'pol');
  const nav = NAV[S.role].map(([g, items]) => `<div class="navgroup">${g}</div>${items.map(([pp, l, ic]) => { const c = navCount(pp); return `<a href="#${pp}" ${cur(pp) ? 'aria-current="page"' : ''}>${I[ic]}<span>${l}</span>${c ? `<span class="count">${c}</span>` : ''}</a>`; }).join('')}`).join('');
  const mob = NAV[S.role].flatMap(g => g[1]).slice(0, 5).map(([pp, l, ic]) => `<a href="#${pp}" ${cur(pp) ? 'aria-current="page"' : ''}>${I[ic]}<span>${l.split(' ')[0]}</span></a>`).join('');
  const ini = p.name.split(' ').map(x => x[0]).join('');
  return `<div class="shell ${S.aiOpen ? 'ai-open' : ''}">
  <nav class="nav" aria-label="Main">
    <div class="logo"><span class="mark">I</span><span>INSURE360<small>Distribution platform</small></span></div>
    ${nav}
    <div class="who"><span class="av">${ini}</span><span>${esc(p.name)}<small>${esc(p.title)}</small></span></div>
  </nav>
  <div class="main">
    <header class="top">
      <a class="mlogo" href="#${HOME[S.role]}" aria-label="INSURE360 home"><span class="mark" style="width:30px;height:30px;font-size:14px">I</span></a>
      <span class="small muted" style="white-space:nowrap" id="crumbbar">INSURE360 / <b style="color:var(--ink)">${APP.title || ''}</b></span>
      <div class="search">${I.search}<input class="inp" id="gsearch" placeholder="Search customer, quote, policy, agent…" aria-label="Search" data-act="palette" readonly><span class="kbd">Ctrl K</span></div>
      <div class="right">
        <div class="rolepick" title="Demo perspective. In production, view-as is privileged, time-limited and logged."><label for="rolesel">View as</label><select id="rolesel" data-act="role">${Object.keys(D.ROLES).map(k => `<option value="${k}" ${S.role === k ? 'selected' : ''}>${roleName(k)}</option>`).join('')}</select></div>
        <button class="iconbtn" data-act="notif" aria-label="Notifications${unread ? ', ' + unread + ' unread' : ''}">${I.bell}${unread ? `<span class="badge">${unread}</span>` : ''}</button>
        <button class="aibtn" data-act="ai">${I.spark}<span>AI assist</span></button>
        <div class="me"><b>${ini}</b><span><strong>${esc(p.name)}</strong>${esc(p.title)}</span></div>
      </div>
    </header>
    <div class="ctx" role="region" aria-label="Context"><span>Scope: <b>${esc(scopeName())}</b></span><span>Period <select data-chg="period" aria-label="Period">${['MTD', 'QTD', 'YTD'].map(x => `<option ${S.period === x ? 'selected' : ''}>${x}</option>`).join('')}</select></span><span>Data as of <b>${asOf()}</b><span class="ctx-long"> · premium reconciled to the receipt ledger</span></span><span class="demo"><span class="chip warn">Demo data</span><span>Tenant: NxSure General (illustrative)</span></span></div>
    <main class="content" id="content">${content}</main>
    <nav class="mobnav" aria-label="Main">${mob}</nav>
  </div>
  ${S.aiOpen ? APP.ai.panel() : ''}
  </div>`;
}

function render() {
  sync(); const r = route(); const fn = APP.screens[r.path] || APP.screens[HOME[S.role]];
  let html; try { html = fn(r.arg); } catch (e) { console.error(e); html = `<div class="box bad">This screen could not load: ${esc(e.message)}</div>`; }
  APP.title = (html.match(/<h1>(.*?)<\/h1>/) || [])[1];
  document.documentElement.dataset.brand = S.brand;
  document.getElementById('app').innerHTML = shell(html) + modalHtml();
  save();
  const m = document.querySelector('.ai .msgs'); if (m) m.scrollTop = m.scrollHeight;
  const pi = document.getElementById('palq'); if (pi) pi.focus();
}
window.addEventListener('hashchange', () => { S.modal = null; render(); window.scrollTo({ top: 0 }); });

/* ---------------- modal + toast ---------------- */
function modalHtml() { if (!S.modal) return ''; return `<div class="scrim" data-act="scrim"><div class="modal ${S.modalCls || ''}" role="dialog" aria-modal="true">${S.modal}</div></div>`; }
function openModal(html, cls = '') { S.modal = html; S.modalCls = cls; render(); }
function closeModal() { S.modal = null; render(); }
let toastT; function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 3400); }
const field = id => (document.getElementById(id) || {}).value;

/* ---------------- events ---------------- */
const ACT = {};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && t.type !== 'button' && !t.readOnly)) return;
  const f = ACT[t.dataset.act]; if (f) { if (t.dataset.act !== 'scrim') e.preventDefault(); f(t, e); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.act === 'role') { const from = S.role; S.role = t.value; S.modal = null; S.asst = null; log('Access', `Demo perspective switched from ${roleName(from)} to ${roleName(S.role)} (view-as is logged)`); location.hash = HOME[S.role]; render(); toast('Viewing as ' + roleName(S.role) + ': ' + me().name); }
  else if (t.dataset.chg && ACT[t.dataset.chg]) ACT[t.dataset.chg](t, e);
});
document.addEventListener('input', e => { const t = e.target; if (t.dataset.inp && ACT[t.dataset.inp]) ACT[t.dataset.inp](t, e); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.modal) closeModal();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ACT.palette(); }
  if (e.key === 'Enter' && e.target.id === 'palq') { const a = document.querySelector('.pres a'); if (a) { e.preventDefault(); a.click(); } }
});
document.addEventListener('submit', e => { const f = e.target; if (f.dataset && f.dataset.submit === 'ask') { e.preventDefault(); ACT.ask({ dataset: { q: (document.getElementById('aiq') || {}).value } }); } });
ACT.scrim = (t, e) => { if (e.target === t) closeModal(); };
ACT.close = () => closeModal();
ACT.go = t => { S.modal = null; go(t.dataset.to); };
ACT.period = t => { S.period = t.value; render(); };
ACT.ai = () => { S.aiOpen = !S.aiOpen; if (S.aiOpen && !S.chat.length) APP.ai.greet(); render(); };
ACT.notif = () => {
  S.notifications.forEach(n => n.unread = false);
  openModal(`<h3>Notifications</h3>${S.notifications.length ? `<div class="tl">${S.notifications.slice(0, 12).map(n => `<div><time>${fmtT(n.t)}</time><span>${esc(n.text)}</span></div>`).join('')}</div>` : '<p class="muted">No notifications yet. Issued policies, referral decisions and approvals appear here.</p>'}<div class="row"><span class="spacer"></span><button class="btn primary" data-act="close">Close</button></div>`);
};
ACT.reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} S = freshState(); location.hash = 'home'; render(); toast('Demo data reset.'); };
ACT.kdef = t => { const k = N.KPI_REG.find(x => x.k === t.dataset.k); if (!k) return; openModal(`<h3>${esc(k.k)}</h3><dl class="kv"><dt>Formula</dt><dd>${esc(k.f)}</dd><dt>Source</dt><dd>${esc(k.src)}</dd><dt>Refresh</dt><dd>${esc(k.refresh)} · as of ${asOf()}</dd><dt>Owner</dt><dd>${esc(k.owner)}</dd><dt>Target</dt><dd>${esc(k.target)}</dd><dt>Drill-down</dt><dd>${esc(k.drill)}</dd></dl><div class="row"><a class="link" href="#kpireg" data-act="go" data-to="kpireg">Open KPI register</a><span class="spacer"></span><button class="btn primary" data-act="close">Close</button></div>`); };

/* ---------------- command palette (entitlement-filtered search) ---------------- */
APP.screenList = () => NAV[S.role].flatMap(g => g[1]).map(([p, l]) => ['Screen', l, '', p]);
function paletteHits(q) {
  q = q.toLowerCase().trim(); const hits = [];
  hits.push(...APP.screenList().filter(h => !q || h[1].toLowerCase().includes(q)));
  if (q) {
    const pol = ['agent', 'ops', 'uw', 'fin', 'cmp'].includes(S.role) || ['sm', 'rh', 'nh', 'lob'].includes(S.role);
    if (S.role !== 'admin') {
      S.custs.filter(c => D.canSeeCustomer(S.role, c) && (c.name + c.id).toLowerCase().includes(q)).forEach(c => hits.push(['Customer', c.name, c.type + ' · ' + c.city, 'cust-' + c.id]));
      if (pol) S.policies.filter(p => (p.no + ' ' + p.customer).toLowerCase().includes(q)).forEach(p => hits.push(['Policy', p.no, p.customer, 'pol-' + p.no]));
      S.quotes.filter(x => (x.id + ' ' + x.customer).toLowerCase().includes(q)).forEach(x => hits.push(['Quote', x.id, x.customer, 'qv-' + x.id]));
      if (S.role !== 'agent') scopeAgents().filter(a => (a.id + ' ' + a.name).toLowerCase().includes(q)).slice(0, 8).forEach(a => hits.push(['Agent', a.name, a.id + ' · ' + a.branch, 'team']));
      myWork().filter(w => (w.id + w.type + w.ref).toLowerCase().includes(q)).slice(0, 6).forEach(w => hits.push(['Task', w.id, w.type + ' · ' + w.ref, 'work']));
    }
  }
  return hits.slice(0, 24);
}
function paletteRes(q) { const h = paletteHits(q); return h.length ? h.map(x => `<a href="#${esc(x[3])}" data-act="go" data-to="${esc(x[3])}"><span class="chip ${x[0] === 'Screen' ? '' : 'info'}">${x[0]}</span><b>${esc(x[1])}</b><span class="muted small">${esc(x[2])}</span></a>`).join('') : '<p class="muted small">No match in your scope. Results only include records you are allowed to see.</p>'; }
ACT.palette = () => { openModal(`<input class="inp" id="palq" placeholder="Search customers, quotes, policies, agents, tasks or screens" data-inp="palq" autocomplete="off" aria-label="Command palette search"><div class="pres" id="pres">${paletteRes('')}</div><p class="hint">Results respect your role and scope. Enter opens the first result.</p>`, 'palette'); };
ACT.palq = t => { document.getElementById('pres').innerHTML = paletteRes(t.value); };
