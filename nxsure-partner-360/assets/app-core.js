/* NxSure Partner 360 — application core: state, helpers, charts, shell, router, AI assistant. */
'use strict';
const N = window.NX;
const APP = { screens: {}, ai: {} };
const KEY = 'nxsure-partner360-v1';

/* ---------------- state ---------------- */
function freshState() {
  return { role: 'agent', aiOpen: false, chat: [], quotes: JSON.parse(JSON.stringify(N.QUOTES)), policies: JSON.parse(JSON.stringify(N.POLICIES)), onboard: JSON.parse(JSON.stringify(N.ONBOARD)),
    audit: N.AUDIT.slice(), approvals: JSON.parse(JSON.stringify(N.APPROVALS)), agents: JSON.parse(JSON.stringify(N.AGENTS)), ratecard: JSON.parse(JSON.stringify(N.RATECARD)), contests: JSON.parse(JSON.stringify(N.CONTESTS)),
    kpis: JSON.parse(JSON.stringify(N.KPIS)), tat: JSON.parse(JSON.stringify(N.TAT)), draft: {}, seq: 4200, polSeq: 300, notifications: [], filters: {}, ui: {} };
}
let S = freshState();
try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); if (o && o.role) S = Object.assign(freshState(), o); } } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------------- helpers ---------------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n, dp = 0) => (n < 0 ? '−' : '') + '₹' + Math.abs(Number(n || 0)).toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const lakh = n => { const a = Math.abs(n); return (n < 0 ? '−' : '') + (a >= 1e7 ? '₹' + (a / 1e7).toFixed(2) + ' Cr' : a >= 1e5 ? '₹' + (a / 1e5).toFixed(1) + ' L' : inr(a)); };
const pct = (n, dp = 0) => (Number(n) || 0).toFixed(dp) + '%';
const pad = n => String(n).padStart(2, '0');
const fmtD = s => { if (!s) return '—'; const [y, m, d] = String(s).slice(0, 10).split('-'); return `${d}/${m}/${y}`; };
const fmtT = t => { const d = new Date(t); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const daysTo = s => Math.round((new Date(s) - N.TODAY) / 86400000);
const prodOf = id => N.PRODUCTS.find(p => p.id === id);
const regionOf = id => N.REGIONS.find(r => r.id === id);
const me = () => N.PEOPLE[S.role];
function log(module, what) { S.audit.unshift({ t: Date.now(), who: `${me().name} (${roleName(S.role)})`, module, what, ip: '10.4.18.' + (20 + S.audit.length % 200), channel: 'Web' }); }
function notify(text) { S.notifications.unshift({ t: Date.now(), text, unread: true }); }
function roleName(r) { return { agent: 'Agent', sm: 'Sales Manager', rh: 'Regional Head', nh: 'India Head', ops: 'Channel Ops' }[r]; }
function rag(v, target, lowerBetter) { const ok = lowerBetter ? v <= target : v >= target; const near = lowerBetter ? v <= target * 1.2 : v >= target * 0.85; return ok ? 'ok' : near ? 'warn' : 'bad'; }

/* scope helpers: which agents a role sees */
function scopeAgents(role = S.role) {
  if (role === 'agent') return S.agents.filter(a => a.id === N.PEOPLE.agent.id);
  if (role === 'sm') return S.agents.filter(a => a.branch === 'Pune');
  if (role === 'rh') return S.agents.filter(a => a.region === 'W');
  return S.agents;
}
const sum = (arr, f) => arr.reduce((s, x) => s + (typeof f === 'function' ? f(x) : x[f]), 0);

/* ---------------- icons ---------------- */
const IC = (p, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  home: IC('<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>'),
  plus: IC('<path d="M12 5v14M5 12h14"/>'), file: IC('<path d="M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z"/><path d="M14 3v5h5"/>'),
  shield: IC('<path d="M12 3l8 3v6c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5V6z"/>'), card: IC('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>'),
  coins: IC('<circle cx="9" cy="9" r="5"/><path d="M14.5 5.5A5 5 0 1118.5 14"/><path d="M9 7v4M7 9h4"/>'), user: IC('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  chart: IC('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'), users: IC('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 1.5 6 4"/>'),
  check: IC('<path d="M20 6L9 17l-5-5"/>'), clock: IC('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), flow: IC('<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M6 9v6a2 2 0 002 2h7"/>'),
  tree: IC('<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-3h14v3"/>'),
  gear: IC('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
  log: IC('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'), lock: IC('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'),
  trophy: IC('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0z"/><path d="M17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"/>'), id: IC('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.8-1.5 2-2 3-2s2.2.5 3 2M14 10h4M14 13h3"/>'),
  car: IC('<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3" y="15" width="18" height="4" rx="1.5"/>', 22), truck: IC('<path d="M2 6h11v10H2zM13 10h5l3 3v3h-8"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>', 22),
  heart: IC('<path d="M20.8 5.6a5 5 0 00-7.1 0L12 7.3l-1.7-1.7a5 5 0 00-7.1 7.1l8.8 8.8 8.8-8.8a5 5 0 000-7.1z"/>', 22), plane: IC('<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/>', 22),
  usersL: IC('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.8-5 7-5s6 1.5 7 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 1.5 6 4"/>', 22),
  bell: IC('<path d="M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 004 0"/>'), search: IC('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', 16),
  spark: IC('<path d="M12 3l1.8 4.7L18 9.5l-4.2 1.8L12 16l-1.8-4.7L6 9.5l4.2-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'), info: IC('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>'),
  layers: IC('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>')
};
const PIC = { car: I.car, truck: I.truck, heart: I.heart, users: I.usersL, plane: I.plane };

/* ---------------- charts (inline SVG, theme tokens) ---------------- */
const CH = {
  bars(data, o = {}) {
    const w = o.w || 560, h = o.h || 220, pl = 52, pb = 26, pt = 14, max = Math.max(...data.map(d => d.v), o.target || 0, 1) * 1.1; const bw = (w - pl - 10) / data.length;
    const ticks = [0, 0.5, 1].map(f => max * f);
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.label || 'Bar chart')}">${ticks.map(t => { const y = h - pb - (t / max) * (h - pb - pt); return `<line class="axis" x1="${pl}" x2="${w - 6}" y1="${y}" y2="${y}"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end">${o.fmt ? o.fmt(t) : Math.round(t)}</text>`; }).join('')}
      ${data.map((d, i) => { const bh = (d.v / max) * (h - pb - pt); const x = pl + i * bw + bw * 0.18; return `<rect x="${x}" y="${h - pb - bh}" width="${bw * 0.64}" height="${Math.max(bh, 1)}" rx="3" fill="${d.c || 'var(--c1)'}"><title>${esc(d.l)}: ${o.fmt ? o.fmt(d.v) : d.v}</title></rect><text x="${x + bw * 0.32}" y="${h - 8}" text-anchor="middle">${esc(d.l)}</text>`; }).join('')}
      ${o.target ? `<line x1="${pl}" x2="${w - 6}" y1="${h - pb - (o.target / max) * (h - pb - pt)}" y2="${h - pb - (o.target / max) * (h - pb - pt)}" stroke="var(--amber)" stroke-dasharray="5 4" stroke-width="2"/>` : ''}</svg>`;
  },
  lines(series, labels, o = {}) {
    const w = o.w || 620, h = o.h || 230, pl = 56, pb = 26, pt = 12; const all = series.flatMap(s => s.v); const max = Math.max(...all, 1) * 1.08, min = 0;
    const X = i => pl + i * (w - pl - 14) / (labels.length - 1), Y = v => h - pb - (v - min) / (max - min) * (h - pb - pt);
    const ticks = [0, 0.5, 1].map(f => max * f);
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.label || 'Trend')}">${ticks.map(t => `<line class="axis" x1="${pl}" x2="${w - 6}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${pl - 6}" y="${Y(t) + 4}" text-anchor="end">${o.fmt ? o.fmt(t) : Math.round(t)}</text>`).join('')}
      ${labels.map((l, i) => i % (o.every || 2) === 0 || i === labels.length - 1 ? `<text x="${X(i)}" y="${h - 8}" text-anchor="middle">${esc(l)}</text>` : '').join('')}
      ${series.map(s => `<polyline fill="none" stroke="${s.c}" stroke-width="2.4" points="${s.v.map((v, i) => X(i) + ',' + Y(v)).join(' ')}"/><circle cx="${X(s.v.length - 1)}" cy="${Y(s.v[s.v.length - 1])}" r="4" fill="${s.c}"/>`).join('')}</svg>`;
  },
  donut(parts, o = {}) {
    const total = parts.reduce((s, p) => s + p.v, 0) || 1; let a = -Math.PI / 2; const r = 62, cx = 80, cy = 80;
    const segs = parts.map(p => { const da = p.v / total * Math.PI * 2; const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a); a += da; const x2 = cx + r * Math.cos(a), y2 = cy + r * Math.sin(a); return `<path d="M${x1} ${y1} A${r} ${r} 0 ${da > Math.PI ? 1 : 0} 1 ${x2} ${y2}" stroke="${p.c}" stroke-width="22" fill="none"><title>${esc(p.l)} ${(p.v / total * 100).toFixed(1)}%</title></path>`; }).join('');
    return `<div class="row" style="gap:18px;align-items:center;flex-wrap:nowrap"><svg class="chart" viewBox="0 0 160 160" style="max-width:150px" role="img" aria-label="${esc(o.label || 'Mix')}">${segs}<text x="80" y="76" text-anchor="middle" style="font-size:12px">${esc(o.center1 || '')}</text><text x="80" y="94" text-anchor="middle" style="font-size:14px;font-weight:700;fill:var(--ink)">${esc(o.center2 || '')}</text></svg>
      <div class="legend" style="flex-direction:column;gap:6px">${parts.map(p => `<span><i style="background:${p.c}"></i>${esc(p.l)} · <b style="color:var(--ink)">${(p.v / total * 100).toFixed(0)}%</b></span>`).join('')}</div></div>`;
  },
  progress(v, t, cls = '') { const p = Math.min(100, t ? v / t * 100 : 0); return `<div class="bar ${cls || (p >= 100 ? '' : p >= 75 ? 'amber' : 'bad')}" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`; }
};
const PCOL = { MOT: 'var(--c1)', FLT: 'var(--c5)', HLT: 'var(--c3)', GMS: 'var(--c4)', TRV: 'var(--c2)' };

function dur(v, unit) { if (unit !== 'h') return v + ' ' + unit; if (v < 1) return Math.round(v * 60) + ' min'; if (v >= 48) return (Math.round(v / 24 * 10) / 10) + ' days'; return v + ' h'; }
function kpiTile(lab, val, foot, extra = '') { return `<div class="card kpi"><span class="lab">${esc(lab)}</span><span class="val">${val}</span><div class="foot">${foot || ''}</div>${extra}</div>`; }

/* ---------------- navigation per role ---------------- */
const NAV = {
  agent: [['Work', [['home', 'Home', 'home'], ['quote', 'New quote', 'plus'], ['quotes', 'Quotes & versions', 'file'], ['policies', 'Policies & renewals', 'shield'], ['payments', 'Payments', 'card']]], ['Earnings', [['commission', 'Commission & incentives', 'coins'], ['profile', 'My licence & profile', 'id']]]],
  sm: [['Team', [['dash', 'Team dashboard', 'chart'], ['team', 'Agents', 'users'], ['approvals', 'Approvals', 'check'], ['quotes', 'Team quotes', 'file']]], ['Grow', [['onboarding', 'Agent onboarding', 'flow'], ['tat', 'TAT monitor', 'clock'], ['kpi', 'KPI scorecards', 'trophy'], ['commission', 'Team commission', 'coins']]]],
  rh: [['Region', [['dash', 'Region dashboard', 'chart'], ['team', 'Branches & agents', 'users'], ['approvals', 'Approvals', 'check']]], ['Performance', [['kpi', 'KPI scorecards', 'trophy'], ['tat', 'TAT monitor', 'clock'], ['onboarding', 'Agent onboarding', 'flow'], ['commission', 'Commission', 'coins']]]],
  nh: [['India', [['dash', 'India dashboard', 'chart'], ['team', 'Regions & branches', 'users'], ['kpi', 'KPI scorecards', 'trophy'], ['tat', 'TAT & SLA', 'clock']]], ['Control', [['commission', 'Commission & EoM', 'coins'], ['compliance', 'Licence compliance', 'lock'], ['audit', 'Audit trail', 'log']]]],
  ops: [['Distribution', [['onboarding', 'Agent onboarding', 'flow'], ['hierarchy', 'Hierarchy', 'tree'], ['compliance', 'Licence compliance', 'lock']]], ['Rewards', [['commsetup', 'Commission rate card', 'coins'], ['contests', 'Incentive contests', 'trophy']]], ['Platform', [['config', 'KPI & TAT setup', 'gear'], ['roles', 'Users & roles', 'users'], ['audit', 'Audit trail', 'log']]]]
};
const HOME = { agent: 'home', sm: 'dash', rh: 'dash', nh: 'dash', ops: 'onboarding' };

/* ---------------- router ---------------- */
function route() { const h = (location.hash || '').replace(/^#/, ''); const [path, ...rest] = h.split('-'); return { path: path || HOME[S.role], arg: rest.join('-') }; }
function go(path) { location.hash = path; }

function shell(content) {
  const r = route(); const unread = S.notifications.filter(n => n.unread).length;
  const nav = NAV[S.role].map(([g, items]) => `<div class="navgroup">${g}</div>${items.map(([p, l, ic]) => `<a href="#${p}" ${r.path === p || (p === 'quote' && r.path === 'q') ? 'aria-current="page"' : ''}>${I[ic]}<span>${l}</span>${p === 'approvals' && S.approvals.filter(a => !a.done).length ? `<span class="badge">${S.approvals.filter(a => !a.done).length}</span>` : ''}</a>`).join('')}`).join('');
  const mob = NAV[S.role].flatMap(g => g[1]).slice(0, 5).map(([p, l, ic]) => `<a href="#${p}" ${r.path === p ? 'aria-current="page"' : ''}>${I[ic]}<span>${l.split(' ')[0]}</span></a>`).join('');
  const p = me();
  return `<div class="shell ${S.aiOpen ? 'ai-open' : ''}">
  <nav class="nav" aria-label="Main">
    <div class="logo"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#0E7A55"/><path d="M16 6l8 2.5v6.5c0 5-3.5 8.6-8 10.5-4.5-1.9-8-5.5-8-10.5V8.5z" fill="#fff"/><circle cx="16" cy="14.5" r="2.2" fill="#D99A00"/></svg><span>NxSure<small>Partner 360</small></span></div>
    ${nav}
    <div class="navgroup">Solution</div><a href="#about" ${r.path === 'about' ? 'aria-current="page"' : ''}>${I.layers}<span>Modules & architecture</span></a>
  </nav>
  <div class="main">
    <header class="top">
      <a class="mlogo" href="#${HOME[S.role]}" aria-label="NxSure Partner 360 home"><svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#0E7A55"/><path d="M16 6l8 2.5v6.5c0 5-3.5 8.6-8 10.5-4.5-1.9-8-5.5-8-10.5V8.5z" fill="#fff"/><circle cx="16" cy="14.5" r="2.2" fill="#D99A00"/></svg></a>
      <div class="search">${I.search}<input class="inp" id="gsearch" placeholder="Search policy, quote, customer or agent" aria-label="Search"></div>
      <div class="right">
        <div class="rolepick"><label for="rolesel">View as</label><select id="rolesel" data-act="role">${['agent', 'sm', 'rh', 'nh', 'ops'].map(k => `<option value="${k}" ${S.role === k ? 'selected' : ''}>${roleName(k)}</option>`).join('')}</select></div>
        <button class="iconbtn" data-act="notif" aria-label="Notifications${unread ? ', ' + unread + ' unread' : ''}">${I.bell}${unread ? `<span class="badge">${unread}</span>` : ''}</button>
        <button class="aibtn" data-act="ai">${I.spark}<span>Saathi AI</span></button>
        <div class="me"><b>${p.name.split(' ').map(x => x[0]).join('')}</b><span><strong>${esc(p.name)}</strong>${esc(p.title)}</span></div>
      </div>
    </header>
    <main class="content" id="content">${content}</main>
    <nav class="mobnav" aria-label="Main">${mob}</nav>
  </div>
  ${S.aiOpen ? APP.ai.panel() : ''}
  </div>`;
}

function render() {
  const r = route(); const fn = APP.screens[r.path] || APP.screens[HOME[S.role]];
  let html; try { html = fn(r.arg); } catch (e) { console.error(e); html = `<div class="box bad">This screen could not load: ${esc(e.message)}</div>`; }
  APP.title = (html.match(/<h1>(.*?)<\/h1>/) || [])[1];
  document.getElementById('app').innerHTML = shell(html) + modalHtml();
  save();
  const m = document.querySelector('.ai .msgs'); if (m) m.scrollTop = m.scrollHeight;
}
window.addEventListener('hashchange', () => { S.modal = null; render(); window.scrollTo({ top: 0 }); });

/* ---------------- modal + toast ---------------- */
function modalHtml() { if (!S.modal) return ''; return `<div class="scrim" data-act="scrim"><div class="modal" role="dialog" aria-modal="true">${S.modal}</div></div>`; }
function openModal(html) { S.modal = html; render(); }
function closeModal() { S.modal = null; render(); }
let toastT; function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 3200); }

/* ---------------- events ---------------- */
const ACT = {};
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || t.tagName === 'SELECT' || (t.tagName === 'INPUT' && t.type !== 'button')) return;
  const f = ACT[t.dataset.act]; if (f) { e.preventDefault(); f(t, e); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.act === 'role') { S.role = t.value; S.modal = null; location.hash = HOME[S.role]; render(); toast('Viewing as ' + roleName(S.role) + ': ' + me().name); } else if (t.dataset.chg && ACT[t.dataset.chg]) ACT[t.dataset.chg](t, e); });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.inp && ACT[t.dataset.inp]) ACT[t.dataset.inp](t, e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.modal) closeModal(); if (e.key === 'Enter' && e.target.id === 'gsearch') ACT.search(e.target); });
ACT.scrim = (t, e) => { if (e.target === t) closeModal(); };
ACT.close = () => closeModal();
ACT.go = t => go(t.dataset.to);
ACT.ai = () => { S.aiOpen = !S.aiOpen; if (S.aiOpen && !S.chat.length) APP.ai.greet(); render(); };
ACT.notif = () => {
  S.notifications.forEach(n => n.unread = false);
  openModal(`<h3>Notifications</h3>${S.notifications.length ? `<div class="tl">${S.notifications.slice(0, 12).map(n => `<div><time>${fmtT(n.t)}</time><span>${esc(n.text)}</span></div>`).join('')}</div>` : '<p class="muted">No notifications yet. Issued policies, approvals and onboarding moves appear here.</p>'}<div class="row"><span class="spacer"></span><button class="btn primary" data-act="close">Close</button></div>`);
};
ACT.search = t => {
  const q = (t.value || '').trim().toLowerCase(); if (!q) return;
  const hits = [...S.policies.filter(p => (p.no + ' ' + p.customer).toLowerCase().includes(q)).map(p => ['Policy', p.no, p.customer, 'policies']), ...S.quotes.filter(x => (x.id + ' ' + x.customer).toLowerCase().includes(q)).map(x => ['Quote', x.id, x.customer, 'qv-' + x.id]), ...S.agents.filter(a => (a.id + ' ' + a.name).toLowerCase().includes(q)).slice(0, 8).map(a => ['Agent', a.id, a.name + ' · ' + a.branch, 'team'])];
  openModal(`<h3>Search: “${esc(t.value)}”</h3>${hits.length ? `<table class="t"><tbody>${hits.slice(0, 20).map(h => `<tr class="click" data-act="go" data-to="${h[3]}"><td><span class="chip">${h[0]}</span></td><td><b>${esc(h[1])}</b></td><td>${esc(h[2])}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No match. Try a policy number, quote number, customer or agent name.</p>'}<div class="row"><span class="spacer"></span><button class="btn quiet" data-act="close">Close</button></div>`);
};
ACT.reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} S = freshState(); location.hash = 'home'; render(); toast('Demo data reset.'); };

/* ======================================================================
   AI ASSISTANT — "Saathi AI" (demo: deterministic answers from portal data).
   Production: Claude Opus 5.5 via a server-side AI gateway with tools that read
   the same APIs; the assistant drafts and explains, people decide.
   ====================================================================== */
APP.ai.suggestions = () => {
  const r = route().path;
  const byRole = {
    agent: ['Who should I call today?', 'Explain this premium', 'Suggest add-ons for this customer', 'Draft a WhatsApp message for the latest quote', 'How far am I from the Winter Motor Sprint?'],
    sm: ['Which agents are at risk of missing target?', 'Summarise my team this month', 'Which approvals are close to SLA breach?', 'Who should I coach this week?'],
    rh: ['Summarise West region this month', 'Which branch needs attention?', 'Where are onboarding TATs slipping?', 'Compare health share across branches'],
    nh: ['Give me the India summary for this month', 'Which region is behind plan?', 'Is commission within EoM limits?', 'Where are SLAs failing?'],
    ops: ['Check documents for the oldest onboarding application', 'Which licences expire in 30 days?', 'What changed in configuration this week?', 'Which onboarding cases breach the 15-day TAT?']
  }[S.role];
  if (r === 'q' && S.role === 'agent') return ['Explain this premium', 'Suggest add-ons for this customer', 'Draft a WhatsApp message for this quote', 'What documents do I need?'];
  return byRole;
};
APP.ai.greet = () => { S.chat.push({ who: 'bot', html: `Namaste ${esc(me().name.split(' ')[0])}. I can explain premiums, suggest covers, draft customer messages, and summarise performance for your ${S.role === 'agent' ? 'book' : 'team'}. I answer from portal data; you make the decisions.` }); };
APP.ai.panel = () => `<aside class="ai" aria-label="Saathi AI assistant">
  <header>${I.spark}<span><b>Saathi AI</b><small>Context: ${esc(roleName(S.role))} · ${APP.title || 'this page'}</small></span><span class="spacer"></span><button class="iconbtn" data-act="ai" aria-label="Close assistant">✕</button></header>
  <div class="msgs" aria-live="polite">${S.chat.map(m => `<div class="msg ${m.who}">${m.who === 'me' ? esc(m.text) : m.html}</div>`).join('')}</div>
  <div class="sugg">${APP.ai.suggestions().map(s => `<button data-act="ask" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>
  <div class="guard">Demo answers are generated from portal data. In production: Claude via NxSure's AI gateway, PII masked, every answer logged in the audit trail.</div>
  <form data-act="none" onsubmit="event.preventDefault();ACT.ask({dataset:{q:document.getElementById('aiq').value}});"><input class="inp" id="aiq" placeholder="Ask about a quote, customer or KPI" autocomplete="off" aria-label="Ask Saathi AI"><button class="btn primary sm" type="submit">Ask</button></form>
</aside>`;
ACT.ask = t => {
  const q = (t.dataset.q || '').trim(); if (!q) return; S.chat.push({ who: 'me', text: q });
  const a = APP.ai.answer(q.toLowerCase()); S.chat.push({ who: 'bot', html: a + '<span class="src">Sources: portal data · ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + '</span>' });
  log('AI assistant', 'Asked Saathi AI: “' + q.slice(0, 80) + '”'); render(); const i = document.getElementById('aiq'); if (i) i.focus();
};
APP.ai.answer = q => {
  const ag = scopeAgents(); const team = S.role !== 'agent';
  const has = (...w) => w.some(x => q.includes(x));
  if (has('explain', 'premium') && !APP.lastCalc) return 'Open or start a quote first. I then explain each part of the premium: base rate, loadings, discounts, add-ons and tax, using the figures on screen.';
  if (has('explain', 'premium') && APP.lastCalc) { const c = APP.lastCalc; return `<b>Why this premium is ${inr(c.res.total)}</b><ul>${c.res.lines.slice(0, 7).map(l => `<li>${esc(l[0])}: ${inr(l[1])}</li>`).join('')}</ul>${c.res.gst ? `GST adds ${inr(c.res.gst)}.` : 'No GST: individual health insurance is exempt.'} ${c.res.notes && c.res.notes.length ? '<br>Note: ' + esc(c.res.notes[0]) : ''}`; }
  if (has('add-on', 'addon', 'suggest')) {
    const c = APP.lastCalc; if (c && c.prod === 'MOT') { const age = c.res.age; return `<b>Suggested add-ons</b><ul>${age <= 5 ? '<li>Zero depreciation: the car is ' + age.toFixed(1) + ' years old, so parts depreciation would cut a claim payout.</li>' : ''}${age <= 3 ? '<li>Return to invoice: pays the invoice value on total loss or theft.</li>' : ''}<li>Roadside assistance: ₹199, useful for highway travel.</li>${c.res.ncb >= 35 ? '<li>NCB protect is worth offering: the customer has ' + c.res.ncb + '% NCB to lose.</li>' : ''}</ul>Explain each in plain words; do not bundle without consent.`; }
    if (c && c.prod === 'HLT') return `<b>Suggested options</b><ul><li>Restoration benefit: refills the sum insured after a large claim, useful for a floater.</li><li>For parents above 60, compare Senior Care with Plus plus a co-pay waiver.</li><li>Room rent waiver avoids proportionate deductions in metro hospitals.</li></ul>`;
    return 'Open a quote first; I suggest covers from the vehicle, family or trip details on screen.';
  }
  if (has('whatsapp', 'message', 'draft')) { const qq = S.quotes[0]; const c = APP.lastCalc; const amt = c ? c.res.total : qq.versions[qq.versions.length - 1].premium; return `<b>Draft (edit before sending)</b><br>“Namaste! As discussed, your ${esc(prodOf(c ? c.prod : qq.prod).name)} quote from NxSure is ready: ${inr(amt)} for one year. The quote is valid for 15 days. Reply YES and I will send a secure payment link. – ${esc(N.PEOPLE.agent.name)}, NxSure agent”<br><span class="muted small">Sent only after the customer has opted in to WhatsApp messages.</span>`; }
  if (has('call today', 'who should i call', 'renewal')) { const due = S.policies.filter(p => daysTo(p.end) >= 0 && daysTo(p.end) <= 30).sort((a, b) => daysTo(a.end) - daysTo(b.end)); return `<b>Call these customers first</b><ul>${due.slice(0, 5).map(p => `<li>${esc(p.customer)} · ${esc(prodOf(p.prod).name)} · renews in ${daysTo(p.end)} days · ${inr(p.premium)}${p.ncb ? ' · NCB ' + p.ncb + '% at stake' : ''}</li>`).join('')}</ul>Order: soonest renewal first, then highest premium.`; }
  if (has('sprint', 'contest', 'incentive')) { const a = ag[0]; const mp = Math.round(a.policies * a.mix.MOT); return `You have <b>${mp} of 25</b> motor policies for the Winter Motor Sprint. ${mp >= 25 ? 'You have qualified for ₹10,000; every further policy still counts for the quarterly ranking.' : (25 - mp) + ' more earns ₹10,000.'} ${S.policies.filter(p => p.prod === 'MOT' && daysTo(p.end) <= 30 && daysTo(p.end) >= 0).length} motor renewals due this month would count.`; }
  if (has('documents do i need', 'what documents', 'documents needed')) return '<b>Documents for this quote</b><ul><li>Customer KYC: CKYC number, or PAN plus Aadhaar OTP.</li><li>Motor: RC copy and previous policy (for NCB).</li><li>Health: no medicals up to age 45 for ₹10 lakh (illustrative); declarations of pre-existing diseases.</li><li>Travel: passport number and trip dates.</li></ul>';
  if (has('oldest onboarding', 'check documents')) { const o = S.onboard.filter(x => x.stage === 1).sort((a, b) => a.started.localeCompare(b.started))[0]; if (o) { const miss = Object.entries(o.docs).filter(d => !d[1]).map(d => d[0]); return `<b>${esc(o.name)} (${esc(o.id)})</b><ul><li>PAN name matches Aadhaar eKYC: yes.</li><li>Photo: clear, matches ID.</li>${miss.length ? miss.map(m => `<li>Missing: ${esc({ aadhaar: 'Aadhaar eKYC', education: '10th pass certificate', bank: 'cancelled cheque', noc: 'NOC from previous insurer' }[m] || m)}</li>`).join('') : '<li>All documents present.</li>'}</ul>Recommendation: ${miss.length ? 'request the missing items; do not move to background check yet.' : 'move to background check.'}`; } }
  if (has('approval')) { const p = S.approvals.filter(a => !a.done).sort((a, b) => b.age - a.age); return p.length ? `<b>${p.length} approvals open.</b> Oldest: ${esc(p[0].type)} on ${esc(p[0].ref)}, waiting ${p[0].age} h.` : 'No approvals are waiting.'; }
  if (has('breach', '15-day', 'onboarding')) { const b = S.onboard.filter(o => o.stage < 6 && daysTo(o.started) < -15); return `<b>${b.length} onboarding cases are past 15 days</b><ul>${b.slice(0, 5).map(o => `<li>${esc(o.name)}: ${N.STAGES[o.stage]}, ${-daysTo(o.started)} days</li>`).join('')}</ul>`; }
  if (has('health share')) { const br = {}; ag.forEach(a => { br[a.branch] = br[a.branch] || { h: 0, m: 0 }; br[a.branch].h += a.mtd * (a.mix.HLT + a.mix.GMS); br[a.branch].m += a.mtd; }); return `<b>Health share of GWP by branch</b><ul>${Object.entries(br).map(([b, v]) => `<li>${esc(b)}: ${pct(v.h / v.m * 100)}</li>`).join('')}</ul>Target is 35%.`; }
  if (has('which region', 'behind plan')) { const rg = N.REGIONS.map(r => { const a = S.agents.filter(x => x.region === r.id); return { r, m: sum(a, 'mtd'), t: sum(a, 'target') }; }).sort((a, b) => a.m / a.t - b.m / b.t); return `<b>${esc(rg[0].r.name)} is furthest behind plan</b> at ${pct(rg[0].m / rg[0].t * 100)} of its monthly target (${lakh(rg[0].m)} of ${lakh(rg[0].t)}).<ul>${rg.map(x => `<li>${esc(x.r.name)} (${esc(x.r.head)}): ${pct(x.m / x.t * 100)}</li>`).join('')}</ul>Ask the Regional Head for the branch recovery plan and check pending GMS referrals, which move the number most.`; }
  if (has('risk', 'missing target', 'behind')) { const risk = ag.filter(a => a.mtd / a.target < 0.6).sort((a, b) => a.mtd / a.target - b.mtd / b.target); return `<b>${risk.length} of ${ag.length} agents are below 60% of target</b> with ${N.TODAY.getDate() <= 20 ? 'about ' + (30 - N.TODAY.getDate()) + ' days left' : 'the month nearly over'}.<ul>${risk.slice(0, 5).map(a => `<li>${esc(a.name)} (${esc(a.branch)}): ${pct(a.mtd / a.target * 100)} of ${lakh(a.target)}, conversion ${a.conversion}%</li>`).join('')}</ul>Focus: agents with low conversion need quote-quality coaching; those with few quotes need lead support.`; }
  if (has('summar', 'summary', 'this month')) { const mtd = sum(ag, 'mtd'), tg = sum(ag, 'target'), ytd = sum(ag, 'ytd'), ly = sum(ag, 'lastYtd'); const mix = {}; ag.forEach(a => Object.entries(a.mix).forEach(([k, v]) => mix[k] = (mix[k] || 0) + v * a.mtd)); const top = Object.entries(mix).sort((a, b) => b[1] - a[1])[0]; return `<b>${esc(S.role === 'nh' ? 'India' : S.role === 'rh' ? 'West region' : 'Pune team')} this month</b><ul><li>GWP ${lakh(mtd)} against ${lakh(tg)} target (${pct(mtd / tg * 100)}).</li><li>Year to date ${lakh(ytd)}, ${pct((ytd / ly - 1) * 100, 1)} vs last year.</li><li>Largest line: ${esc(prodOf(top[0]).line)} (${pct(top[1] / mtd * 100)}).</li><li>${ag.filter(a => a.active).length} of ${ag.length} agents active.</li></ul>`; }
  if (has('attention', 'branch')) { const br = {}; ag.forEach(a => { br[a.branch] = br[a.branch] || { m: 0, t: 0 }; br[a.branch].m += a.mtd; br[a.branch].t += a.target; }); const low = Object.entries(br).sort((a, b) => a[1].m / a[1].t - b[1].m / b[1].t); return `<b>${esc(low[0][0])}</b> is furthest behind at ${pct(low[0][1].m / low[0][1].t * 100)} of target, against ${pct(low[low.length - 1][1].m / low[low.length - 1][1].t * 100)} for ${esc(low[low.length - 1][0])}. Check its active-agent ratio and pending referrals.`; }
  if (has('eom', 'commission')) { const g = sum(ag, 'ytd'); const c = g * 0.118; return `Commission paid year to date is about ${lakh(c)}, <b>11.8% of GWP</b>. That sits inside the board-approved commission policy and the expenses-of-management limit (IRDAI Payment of Commission Regulations, 2023). Motor TP and GMS keep the blended rate down.`; }
  if (has('sla', 'tat')) { const worst = S.tat.slice().sort((a, b) => a.within - b.within); return `<b>Weakest SLAs</b><ul>${worst.slice(0, 3).map(t => `<li>${esc(t.name)}: ${t.within}% within ${dur(t.sla, t.unit)}</li>`).join('')}</ul>Agent onboarding is the main gap: most delay sits in training and the exam stage.`; }
  if (has('coach')) { const c = ag.filter(a => a.quotes > 15 && a.conversion < 35).slice(0, 3); return `<b>Coach on conversion</b><ul>${c.map(a => `<li>${esc(a.name)}: ${a.quotes} quotes, ${a.conversion}% conversion</li>`).join('') || '<li>No agent has many quotes with low conversion.</li>'}</ul>`; }
  if (has('licence', 'expire')) { const ex = S.agents.filter(a => daysTo(a.licenceExpiry) <= 30).sort((a, b) => daysTo(a.licenceExpiry) - daysTo(b.licenceExpiry)); return `<b>${ex.length} licences expire within 30 days</b> (or have lapsed).<ul>${ex.slice(0, 5).map(a => `<li>${esc(a.name)}, ${esc(a.branch)}: ${daysTo(a.licenceExpiry) < 0 ? 'lapsed ' + (-daysTo(a.licenceExpiry)) + ' days ago' : 'in ' + daysTo(a.licenceExpiry) + ' days'}</li>`).join('')}</ul>A lapsed licence blocks quoting automatically.`; }
  if (has('config', 'changed')) { const c = S.audit.filter(a => a.module === 'Config' || a.module === 'Commission' || a.module === 'Hierarchy').slice(0, 5); return `<b>Recent configuration changes</b><ul>${c.map(a => `<li>${fmtT(a.t)} · ${esc(a.what)} · ${esc(a.who)}</li>`).join('')}</ul>`; }
  return 'I can help with: premium explanations, add-on suggestions, customer messages, renewal call lists, team and region summaries, approvals, TATs, licence expiry and onboarding document checks. Try one of the suggestions below.';
};
