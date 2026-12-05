/* INSURE360 — masters, seeded demo data and rating engines (tenant: NxSure General Insurance, demo).
   All rates are ILLUSTRATIVE for the demo. INSURE360 holds these as configuration (see rating.js and the Configuration studio)
   (product configuration and rating APIs); the portal never owns rating logic. */
'use strict';
(function (G) {
  /* ---------- deterministic random ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const R = rng(20261202);
  const pick = a => a[Math.floor(R() * a.length)];
  const between = (a, b) => a + Math.floor(R() * (b - a + 1));
  const TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  /* ---------- products ---------- */
  const PRODUCTS = [
    { id: 'MOT', name: 'Motor – Private car', line: 'Motor retail', icon: 'car', color: 'var(--c1)', blurb: 'Comprehensive, liability only or stand-alone OD, with add-ons' },
    { id: 'FLT', name: 'Motor – Fleet', line: 'Motor fleet', icon: 'truck', color: 'var(--c5)', blurb: 'Cars, goods carriers and two-wheelers on one fleet schedule' },
    { id: 'HLT', name: 'Health – Individual & family', line: 'Health retail', icon: 'heart', color: 'var(--c3)', blurb: 'Floater or individual, Core, Plus and Senior Care packages' },
    { id: 'GMS', name: 'Group Mediclaim (GMS)', line: 'Health group', icon: 'users', color: 'var(--c4)', blurb: 'Employer-employee cover with census, grades and CD account' },
    { id: 'TRV', name: 'Travel – Retail', line: 'Travel', icon: 'plane', color: 'var(--c2)', blurb: 'Single trip or annual multi-trip, Schengen compliant plans' },
    { id: 'PRP', name: 'Commercial – Property', line: 'Commercial property', icon: 'building', color: 'var(--c6)', blurb: 'Fire and allied perils, business interruption, location schedule' },
    { id: 'UNI', name: 'Universal Cover – SME package', line: 'Commercial package', icon: 'briefcase', color: 'var(--c7)', blurb: 'One policy, sections you choose: fire, burglary, money, glass, equipment, liability, fidelity' }
  ];
  const LOBS = [{ id: 'MOTOR', name: 'Motor', prods: ['MOT', 'FLT'] }, { id: 'HEALTH', name: 'Health', prods: ['HLT', 'GMS'] }, { id: 'TRAVEL', name: 'Travel', prods: ['TRV'] }, { id: 'COMM', name: 'Commercial', prods: ['PRP', 'UNI'] }];

  /* commission rate card (board-approved commission policy within the EoM limit, IRDAI EoM including Commission Regulations 2024; illustrative) */
  const RATECARD = [
    { prod: 'MOT', part: 'Own damage (OD)', rate: 15, renewal: 15 },
    { prod: 'MOT', part: 'Third party (TP)', rate: 2.5, renewal: 2.5 },
    { prod: 'FLT', part: 'Own damage (OD)', rate: 10, renewal: 10 },
    { prod: 'FLT', part: 'Third party (TP)', rate: 2.5, renewal: 2.5 },
    { prod: 'HLT', part: 'Premium', rate: 15, renewal: 12.5 },
    { prod: 'GMS', part: 'Premium', rate: 7.5, renewal: 7.5 },
    { prod: 'TRV', part: 'Premium', rate: 15, renewal: 15 },
    { prod: 'PRP', part: 'Premium', rate: 12.5, renewal: 12.5 },
    { prod: 'UNI', part: 'Premium', rate: 15, renewal: 15 }
  ];

  /* ---------- organisation ---------- */
  const REGIONS = [
    { id: 'N', name: 'North', head: 'Harpreet Kaur', branches: ['Delhi', 'Chandigarh', 'Lucknow'] },
    { id: 'W', name: 'West', head: 'Anjali Mehta', branches: ['Mumbai', 'Pune', 'Ahmedabad'] },
    { id: 'S', name: 'South', head: 'Ramesh Iyer', branches: ['Bengaluru', 'Chennai', 'Hyderabad'] },
    { id: 'E', name: 'East', head: 'Subhash Das', branches: ['Kolkata', 'Bhubaneswar', 'Guwahati'] }
  ];
  const SM_NAMES = { Delhi: 'Amit Khanna', Chandigarh: 'Gurpreet Sandhu', Lucknow: 'Saurabh Mishra', Mumbai: 'Neha Kulkarni', Pune: 'Rahul Verma', Ahmedabad: 'Hardik Patel', Bengaluru: 'Kavya Rao', Chennai: 'Arun Subramanian', Hyderabad: 'Sravani Reddy', Kolkata: 'Debashish Sen', Bhubaneswar: 'Pradeep Mohanty', Guwahati: 'Rituparna Bora' };
  const FIRST = ['Aarav', 'Ishita', 'Rohan', 'Sneha', 'Kunal', 'Pooja', 'Vivek', 'Ananya', 'Manish', 'Divya', 'Siddharth', 'Meera', 'Nikhil', 'Tanvi', 'Arjun', 'Riya', 'Karthik', 'Swati', 'Deepak', 'Lakshmi', 'Imran', 'Farah', 'Joseph', 'Nandini', 'Harish', 'Shruti', 'Varun', 'Aditi', 'Mohit', 'Bhavna', 'Sanjay', 'Kiran'];
  const LAST = ['Sharma', 'Patil', 'Iyer', 'Gupta', 'Nair', 'Reddy', 'Das', 'Joshi', 'Khan', 'Menon', 'Singh', 'Bose', 'Desai', 'Pillai', 'Chopra', 'Mehta', 'Rao', 'Banerjee', 'Kulkarni', 'Agarwal'];
  const PEOPLE = {
    nh: { id: 'U-NH-01', name: 'Vikram Singh', title: 'India Head – Agency Sales', scope: 'India' },
    rh: { id: 'U-RH-W', name: 'Anjali Mehta', title: 'Regional Head – West', scope: 'W' },
    sm: { id: 'U-SM-PUN', name: 'Rahul Verma', title: 'Sales Manager – Pune', scope: 'Pune' },
    agent: { id: 'AG-W-PUN-0412', name: 'Priya Nair', title: 'Agent – Pune', scope: 'AG-W-PUN-0412' },
    ops: { id: 'U-OPS-01', name: 'Sunita Rao', title: 'Distribution & Policy Operations', scope: 'India' },
    lob: { id: 'U-LOB-HLT', name: 'Meenal Joshi', title: 'LOB Head – Health', scope: 'Health' },
    uw: { id: 'U-UW-07', name: 'Sanjay Rao', title: 'Underwriter – Referral Desk', scope: 'Referral queues' },
    fin: { id: 'U-FIN-02', name: 'Arjun Gupta', title: 'Finance & Commission Ops', scope: 'India' },
    cmp: { id: 'U-CMP-01', name: 'Farida Khan', title: 'Compliance & Audit', scope: 'India (read only)' },
    clm: { id: 'U-CLM-01', name: 'Deepa Krishnan', title: 'Claims Manager – Motor & Health', scope: 'India · claims' },
    admin: { id: 'U-ADM-01', name: 'Nikhil Shah', title: 'Product & Configuration Admin', scope: 'Configuration' }
  };

  const AGENTS = [];
  const MONTH_TARGET_BASE = 450000;
  REGIONS.forEach(rg => rg.branches.forEach(br => {
    const n = between(7, 11);
    for (let i = 0; i < n; i++) {
      const isPriya = br === 'Pune' && i === 0;
      const name = isPriya ? 'Priya Nair' : pick(FIRST) + ' ' + pick(LAST);
      const type = isPriya ? 'Individual agent' : pick(['Individual agent', 'Individual agent', 'Individual agent', 'POSP', 'POSP', 'MISP (dealer)']);
      const target = Math.round((MONTH_TARGET_BASE * (0.6 + R() * 0.9)) / 10000) * 10000;
      const ach = isPriya ? 0.78 : (0.35 + R() * 0.95);
      const mtd = Math.round(target * ach / 100) * 100;
      const mix = { MOT: 0.4 + R() * 0.25, FLT: type === 'MISP (dealer)' ? 0 : R() * 0.12, HLT: 0.15 + R() * 0.2, GMS: type === 'POSP' ? 0 : R() * 0.15, TRV: R() * 0.06, PRP: type === 'Individual agent' ? R() * 0.06 : 0, UNI: type === 'Individual agent' ? R() * 0.05 : 0 };
      const s = Object.values(mix).reduce((a, b) => a + b, 0); Object.keys(mix).forEach(k => mix[k] = mix[k] / s);
      const licExp = addDays(TODAY, between(-10, 900));
      const code = isPriya ? 'AG-W-PUN-0412' : `AG-${rg.id}-${br.slice(0, 3).toUpperCase()}-${String(between(100, 999)).padStart(4, '0')}`;
      AGENTS.push({
        id: code, name, type, region: rg.id, branch: br, sm: SM_NAMES[br], joined: iso(addDays(TODAY, -between(60, 2400))), licenceNo: 'IRDAI/' + between(1000000, 9999999), licenceExpiry: iso(licExp),
        target, mtd, ytd: Math.round(mtd * (6.5 + R() * 2.5)), lastYtd: Math.round(mtd * (6 + R() * 2.5)), policies: Math.max(1, Math.round(mtd / between(11000, 19000))), quotes: 0,
        conversion: isPriya ? 42 : between(22, 61), retention: isPriya ? 86 : between(68, 94), persistency: between(78, 96), active: R() > 0.12 || isPriya, avgTatMins: between(14, 95), mix,
        training: type === 'POSP' ? 15 : 25, trainingDone: between(10, 25),
        products: type === 'POSP' ? ['MOT', 'HLT', 'TRV'] : type === 'MISP (dealer)' ? ['MOT'] : ['MOT', 'FLT', 'HLT', 'GMS', 'TRV', 'PRP', 'UNI'],
        channel: type === 'MISP (dealer)' ? 'Motor dealer (MISP)' : type === 'POSP' ? 'POSP' : 'Individual agency', status: licExp < TODAY ? 'Expired' : 'Active'
      });
    }
  }));
  AGENTS.forEach(a => { a.quotes = Math.round(a.policies * 100 / a.conversion); a.trainingDone = Math.min(a.training, a.trainingDone); });
  AGENTS.filter(a => a.status === 'Active' && a.id !== 'AG-W-PUN-0412').slice(5, 7).forEach(a => { a.status = 'Suspended'; a.active = false; a.hold = 'Compliance hold: KYC re-verification pending'; });

  /* 12-month GWP trend by region (₹) */
  const MONTHS = []; for (let i = 11; i >= 0; i--) { const d = new Date(TODAY.getFullYear(), TODAY.getMonth() - i, 1); MONTHS.push(d.toLocaleString('en-IN', { month: 'short' }) + ' ' + String(d.getFullYear()).slice(2)); }
  const TREND = {}; REGIONS.forEach(rg => {
    const base = AGENTS.filter(a => a.region === rg.id).reduce((s, a) => s + a.target, 0) * 0.82;
    TREND[rg.id] = MONTHS.map((m, i) => Math.round(base * (0.78 + i * 0.022 + (R() - 0.5) * 0.12) / 1000) * 1000);
    TREND[rg.id][11] = AGENTS.filter(a => a.region === rg.id).reduce((s, a) => s + a.mtd, 0);
  });

  /* ---------- customers, policies, quotes for the agent persona ---------- */
  const CUSTOMERS = ['Rohit Sharma', 'Anita Kulkarni', 'Vikram Desai', 'Sameer Joshi', 'Kavita Menon', 'Farhan Shaikh', 'Neeta Patil', 'Ashwin Rao', 'Leela Iyer', 'Gautam Bhosale', 'Shalini Gupta', 'Pranav Deshmukh', 'Rekha Pillai', 'Tushar Agarwal', 'Meghna Bose', 'Acme Logistics Pvt Ltd', 'Sahyadri Textiles Ltd', 'Nimbus Softech Pvt Ltd'];
  const POLICIES = [];
  for (let i = 0; i < 26; i++) {
    const prod = i < 11 ? 'MOT' : i < 13 ? 'FLT' : i < 20 ? 'HLT' : i < 22 ? 'GMS' : 'TRV';
    const cust = prod === 'FLT' ? (i === 11 ? 'Acme Logistics Pvt Ltd' : 'Sahyadri Textiles Ltd') : prod === 'GMS' ? (i === 20 ? 'Nimbus Softech Pvt Ltd' : 'Sahyadri Textiles Ltd') : CUSTOMERS[i % 15];
    const prem = prod === 'MOT' ? between(4500, 26000) : prod === 'FLT' ? between(180000, 620000) : prod === 'HLT' ? between(14000, 62000) : prod === 'GMS' ? between(900000, 2400000) : between(900, 6500);
    const start = addDays(TODAY, -between(5, 360));
    const end = prod === 'TRV' ? addDays(start, between(6, 30)) : addDays(start, 364);
    const payStatus = i % 9 === 4 ? 'Pending' : i % 13 === 7 ? 'Cheque in clearing' : 'Received';
    POLICIES.push({ no: `PP-${prod === 'MOT' ? '1001' : prod === 'FLT' ? '1101' : prod === 'HLT' ? '2001' : prod === 'GMS' ? '2101' : '3001'}-26-${String(200 + i).padStart(8, '0')}-00`, prod, customer: cust, premium: prem, start: iso(start), end: iso(end), payStatus, mode: pick(['UPI', 'Card', 'Net banking', 'Float', 'Cheque']), ncb: prod === 'MOT' ? pick([0, 20, 25, 35, 45, 50]) : null, instalments: prod === 'GMS' ? 'Quarterly' : 'Single', agent: 'AG-W-PUN-0412' });
  }
  // make several renewals due soon
  [0, 3, 6, 9, 14, 17].forEach((k, j) => { const p = POLICIES[k]; const end = addDays(TODAY, [3, 6, 9, 14, 21, 28][j]); p.end = iso(end); p.start = iso(addDays(end, -364)); });

  const QUOTES = [];
  const qProd = ['MOT', 'MOT', 'HLT', 'TRV', 'FLT', 'MOT', 'HLT', 'GMS', 'MOT', 'TRV'];
  qProd.forEach((prod, i) => {
    const nv = between(1, 3); const base = prod === 'MOT' ? between(6000, 24000) : prod === 'FLT' ? between(200000, 500000) : prod === 'HLT' ? between(16000, 48000) : prod === 'GMS' ? between(800000, 1900000) : between(1200, 5200);
    const versions = []; for (let v = 1; v <= nv; v++) versions.push({ v, premium: Math.round(base * (1 + (v - 1) * (R() - 0.4) * 0.18)), at: Date.now() - (nv - v + 1) * 3600e3 * between(2, 30), note: v === 1 ? 'First quote' : pick(['Added zero depreciation', 'Raised sum insured', 'Changed deductible', 'Added parent', 'Removed add-on', 'Changed plan']) });
    QUOTES.push({ id: `QT-26-${String(4100 + i).padStart(6, '0')}`, prod, customer: CUSTOMERS[(i * 3) % 15], status: pick(['Draft', 'Shared', 'Shared', 'Accepted', 'Expired']), created: iso(addDays(TODAY, -between(0, 20))), validTill: iso(addDays(TODAY, between(-3, 15))), versions, agent: 'AG-W-PUN-0412', inputs: null });
  });

  /* ---------- onboarding applications ---------- */
  const STAGES = ['Prospect', 'Application draft', 'Submitted', 'Validation pending', 'Compliance review', 'Manager review', 'Appointment pending', 'Active'];
  const STAGE_OWNER = ['sm', 'agent', 'ops', 'ops', 'cmp', 'sm', 'ops', 'ops'];
  const ONBOARD = [];
  for (let i = 0; i < 22; i++) {
    const rg = pick(REGIONS); const br = pick(rg.branches); const st = i < 2 ? 0 : i < 4 ? 1 : i < 6 ? 2 : i < 9 ? 3 : i < 12 ? 4 : i < 14 ? 5 : i < 17 ? 6 : 7;
    const started = addDays(TODAY, -between(2, 26));
    ONBOARD.push({ id: `APP-26-${String(700 + i).padStart(5, '0')}`, name: pick(FIRST) + ' ' + pick(LAST), type: pick(['Individual agent', 'POSP', 'POSP', 'MISP (dealer)']), region: rg.id, branch: br, recruiter: SM_NAMES[br], stage: st, started: iso(started), stageSince: iso(addDays(started, between(0, 6))), mobile: '9' + between(100000000, 999999999),
      docs: { pan: true, aadhaar: R() > 0.15, education: R() > 0.25, photo: true, bank: R() > 0.2, noc: R() > 0.5 }, trainingHours: st >= 4 ? between(st > 4 ? 15 : 3, 15) : 0, exam: st >= 6 ? between(62, 91) : null, history: [] });
  }
  ONBOARD[0].name = 'Karan Malhotra'; ONBOARD[0].branch = 'Pune'; ONBOARD[0].region = 'W'; ONBOARD[0].recruiter = 'Rahul Verma';
  ONBOARD[4].name = 'Sneha Patil'; ONBOARD[4].branch = 'Pune'; ONBOARD[4].region = 'W'; ONBOARD[4].recruiter = 'Rahul Verma'; ONBOARD[4].docs.education = false;
  ONBOARD.forEach(o => { if (o.stage >= 4) Object.keys(o.docs).forEach(k => o.docs[k] = true); });

  /* ---------- TAT / SLA definitions (internal SLAs, illustrative) ---------- */
  const TAT = [
    { id: 'Q2I', name: 'Quote to issue (retail, no referral)', sla: 0.5, unit: 'h', owner: 'Agent', avg: 0.42, within: 91 },
    { id: 'UWM', name: 'Underwriting referral decision – motor', sla: 4, unit: 'h', owner: 'Underwriter', avg: 3.1, within: 84 },
    { id: 'UWG', name: 'Underwriting decision – GMS quote', sla: 48, unit: 'h', owner: 'Underwriter', avg: 39, within: 78 },
    { id: 'MED', name: 'Health proposal decision with medicals', sla: 168, unit: 'h', owner: 'Underwriter', avg: 121, within: 88 },
    { id: 'PAY', name: 'Payment link to receipt', sla: 24, unit: 'h', owner: 'Agent', avg: 9.5, within: 93 },
    { id: 'END', name: 'Endorsement processing', sla: 48, unit: 'h', owner: 'Operations', avg: 31, within: 86 },
    { id: 'ONB', name: 'Agent onboarding: application to agent code', sla: 360, unit: 'h', owner: 'Channel Ops', avg: 298, within: 74 },
    { id: 'COM', name: 'Commission payout after month close', sla: 240, unit: 'h', owner: 'Finance', avg: 182, within: 96 }
  ];
  const TAT_BY_REGION = {}; REGIONS.forEach(rg => { TAT_BY_REGION[rg.id] = TAT.map(t => Math.max(55, Math.min(99, t.within + between(-12, 8)))); });

  /* ---------- KPI definitions per role (targets editable in KPI & TAT setup) ---------- */
  const KPIS = {
    agent: [
      { k: 'GWP vs target (MTD)', target: 100, unit: '%', weight: 35 }, { k: 'Quote-to-issue conversion', target: 40, unit: '%', weight: 15 },
      { k: 'Renewal retention', target: 85, unit: '%', weight: 20 }, { k: '13th-month persistency (health)', target: 88, unit: '%', weight: 15 }, { k: 'Average quote-to-issue time', target: 30, unit: 'min', weight: 15, lowerBetter: true }
    ],
    sm: [
      { k: 'Team GWP vs target', target: 100, unit: '%', weight: 35 }, { k: 'Active agents (≥1 policy in month)', target: 80, unit: '%', weight: 20 },
      { k: 'New agents activated within 30 days', target: 70, unit: '%', weight: 15 }, { k: 'Team renewal retention', target: 85, unit: '%', weight: 15 }, { k: 'Referral TAT compliance', target: 90, unit: '%', weight: 15 }
    ],
    rh: [
      { k: 'Region GWP vs target', target: 100, unit: '%', weight: 30 }, { k: 'GWP growth year on year', target: 18, unit: '%', weight: 20 },
      { k: 'Health share of GWP', target: 35, unit: '%', weight: 15 }, { k: 'Onboarding TAT compliance', target: 85, unit: '%', weight: 15 }, { k: 'GWP per active agent (₹ lakh)', target: 4, unit: '', weight: 20 }
    ],
    nh: [
      { k: 'National GWP vs plan', target: 100, unit: '%', weight: 30 }, { k: 'GWP growth year on year', target: 18, unit: '%', weight: 20 },
      { k: 'Commission as % of GWP (EoM)', target: 12, unit: '%', weight: 15, lowerBetter: true }, { k: 'Licence compliance (no lapsed)', target: 100, unit: '%', weight: 15 }, { k: 'Overall SLA compliance', target: 90, unit: '%', weight: 20 }
    ]
  };

  /* ---------- incentive contests ---------- */
  const CONTESTS = [
    { id: 'CN-26-12', name: 'Winter Motor Sprint', period: 'December', rule: '25 motor policies in the month', metric: 'motorPolicies', goal: 25, reward: '₹10,000 + certificate', eligible: 'Individual agents, POSP' },
    { id: 'CN-26-Q3', name: 'Health First', period: 'Oct–Dec quarter', rule: '₹5 lakh health retail GWP in the quarter', metric: 'healthGwp', goal: 500000, reward: '₹15,000 + Goa convention', eligible: 'Individual agents' },
    { id: 'CN-26-GMS', name: 'GMS Pioneer', period: 'Financial year', rule: 'First GMS case of ₹10 lakh premium or more', metric: 'gmsCase', goal: 1, reward: '₹25,000', eligible: 'Individual agents' }
  ];

  /* ---------- seed audit trail ---------- */
  const AUDIT = [];
  const who = ['Priya Nair (Agent)', 'Rahul Verma (Sales Manager)', 'Sunita Rao (Channel Ops)', 'System · Policy register', 'System · Receipt ledger', 'Anjali Mehta (Regional Head)', 'Underwriter · Sanjay Rao'];
  const acts = [['Quote', 'Created quote QT-26-004103 version 1 (Motor)'], ['Quote', 'Saved version 2 of QT-26-004100: added zero depreciation'], ['Policy', 'Issued policy PP-1001-26-00000205-00'], ['Payment', 'Payment link sent for ₹18,420'], ['Payment', 'Receipt RCPT-26-00004588 posted'], ['Onboarding', 'APP-26-00705 moved to Training'], ['Onboarding', 'APP-26-00712 licence issued; agent code created'], ['Hierarchy', 'Agent AG-W-MUM-0311 reassigned to Neha Kulkarni'], ['Commission', 'December rate card approved'], ['Approval', 'Discount deviation 5% approved for QT-26-004107'], ['Login', 'Signed in from mobile app'], ['Config', 'SLA for motor referral changed from 6 h to 4 h']];
  for (let i = 0; i < 46; i++) { const a = pick(acts); AUDIT.push({ t: Date.now() - between(5, 60 * 24 * 9) * 60000, who: pick(who), module: a[0], what: a[1], ip: `10.${between(1, 9)}.${between(1, 250)}.${between(2, 250)}`, channel: pick(['Web', 'Mobile PWA', 'API']) }); }
  AUDIT.sort((a, b) => b.t - a.t);

  /* ---------- approvals queue ---------- */
  const APPROVALS = [
    { id: 'APR-881', type: 'Discount deviation', ref: 'QT-26-004107', agent: 'Priya Nair', detail: 'OD discount 5% above grid for a 3-year-old Hyundai Creta; customer has 50% NCB and no claims', amount: 18420, level: 'Sales Manager', age: 2.5 },
    { id: 'APR-882', type: 'Hierarchy change', ref: 'AG-W-MUM-0311', agent: 'Neha Kulkarni (requester)', detail: 'Move agent from Mumbai to Pune from 1 January; book and earned commission stay with the agent', amount: 0, level: 'Regional Head', age: 20 },
    { id: 'APR-883', type: 'Campaign budget', ref: 'CN-27-Q4', agent: 'Channel Ops (requester)', detail: 'Fleet Champions contest budget ₹6 lakh for the January–March quarter', amount: 600000, level: 'India Head', age: 6 },
    { id: 'APR-884', type: 'Manager recommendation', ref: 'APP-26-00712', agent: 'Karan Malhotra (applicant)', detail: 'Confirm business need, territory Pune East and product proposal (motor, health) for a new agent', amount: 0, level: 'Sales Manager', age: 1 }
  ];

  /* ======================================================================
     RATING ENGINES (illustrative). Each returns lines[], net, gst, total, commission.
     ====================================================================== */
  const CAR_MASTER = {
    'Maruti Suzuki': { Swift: [['VXI 1.2 Petrol', 1197, 'Petrol', 735000], ['ZXI+ 1.2 Petrol', 1197, 'Petrol', 865000]], Brezza: [['ZXI 1.5 Petrol', 1462, 'Petrol', 1145000]] },
    'Hyundai': { Creta: [['1.5 SX Petrol', 1497, 'Petrol', 1580000], ['1.5 SX(O) Diesel', 1493, 'Diesel', 1890000]], i20: [['Asta 1.2 Petrol', 1197, 'Petrol', 945000]] },
    'Tata': { Nexon: [['Creative 1.2 Petrol', 1199, 'Petrol', 1050000], ['EV Empowered', 0, 'Electric', 1690000]] },
    'Mahindra': { XUV700: [['AX7 2.2 Diesel', 2184, 'Diesel', 2390000]] },
    'Toyota': { 'Innova Hycross': [['VX 2.0 Hybrid', 1987, 'Petrol', 2620000]] }
  };
  const ZONE_A = ['Mumbai', 'Delhi', 'Kolkata', 'Chennai', 'Bengaluru', 'Hyderabad', 'Ahmedabad', 'Pune'];
  function depreciation(age) { return age < 0.5 ? 5 : age < 1 ? 15 : age < 2 ? 20 : age < 3 ? 30 : age < 4 ? 40 : 50; }
  function odRate(zoneA, cc, age, fuel) {
    const band = fuel === 'Electric' ? 1 : cc <= 1000 ? 0 : cc <= 1500 ? 1 : 2; const ag = age < 5 ? 0 : age < 10 ? 1 : 2;
    const A = [[3.127, 3.283, 3.440], [3.283, 3.447, 3.612], [3.362, 3.529, 3.698]], B = [[3.039, 3.191, 3.343], [3.191, 3.351, 3.510], [3.267, 3.430, 3.594]];
    return (zoneA ? A : B)[ag][band];
  }
  function tpCar(cc, fuel) { if (fuel === 'Electric') return 2560; return cc <= 1000 ? 2094 : cc <= 1500 ? 3416 : 7897; }
  const NEXT_NCB = { 0: 20, 20: 25, 25: 35, 35: 45, 45: 50, 50: 50 };
  const OD_DISCOUNT = 55; // insurer detariffed discount on basic OD, %
  function rateMotor(q) {
    const age = Math.max(0, TODAY.getFullYear() - (+q.regYear) + (TODAY.getMonth() / 12) - 0.5);
    const dep = depreciation(age); const zoneA = ZONE_A.includes(q.city);
    const idv = Math.round(q.exShowroom * (1 - dep / 100) * (1 + (+q.idvAdj || 0) / 100) / 100) * 100;
    const ncb = q.newVehicle ? 0 : (q.claimLastYear ? 0 : NEXT_NCB[+q.prevNcb] ?? 0);
    const L = []; let od = 0, tp = 0;
    if (q.cover !== 'TP') {
      const rate = odRate(zoneA, +q.cc, age, q.fuel); const basic = idv * rate / 100; const disc = basic * OD_DISCOUNT / 100;
      const vol = +q.volDed === 2500 ? Math.min((basic - disc) * 0.2, 750) : +q.volDed === 5000 ? Math.min((basic - disc) * 0.25, 1500) : 0;
      const afterVol = basic - disc - vol; const ncbAmt = afterVol * ncb / 100;
      L.push(['Basic OD (' + rate.toFixed(3) + '% of IDV, zone ' + (zoneA ? 'A' : 'B') + ')', basic], ['Insurer OD discount ' + OD_DISCOUNT + '%', -disc]);
      if (vol) L.push(['Voluntary deductible ₹' + (+q.volDed).toLocaleString('en-IN'), -vol]);
      if (ncbAmt) L.push(['No claim bonus ' + ncb + '%', -ncbAmt]);
      od = afterVol - ncbAmt;
      const A = q.addons || {}; const add = [];
      if (A.zd && age <= 5) add.push(['Zero depreciation', idv * 0.0030]);
      if (A.ep) add.push(['Engine protect', idv * 0.0010]);
      if (A.rti && age <= 3) add.push(['Return to invoice', idv * 0.0012]);
      if (A.cons) add.push(['Consumables', 399]); if (A.rsa) add.push(['Roadside assistance', 199]); if (A.key) add.push(['Key replacement', 299]);
      add.forEach(a => { L.push(['Add-on · ' + a[0], a[1]]); od += a[1]; });
    }
    if (q.cover !== 'SAOD') {
      const base = tpCar(+q.cc, q.fuel); L.push(['Third-party liability (IRDAI slab)', base]); tp += base;
      if (q.cpa) { L.push(['Compulsory PA owner-driver (₹15 lakh)', 443]); tp += 443; }
      if (q.paPass) { const p = (+q.seats || 5) * 50; L.push(['PA unnamed passengers ₹1 lakh each', p]); tp += p; }
    }
    const net = od + tp; const gst = net * 0.18;
    const comm = od * 0.15 + tp * 0.025;
    return { lines: L, idv, dep, ncb, age, od, tp, net, gstLabel: 'GST 18%', gst, total: Math.round(net + gst), commission: comm, notes: [age > 5 && q.addons && q.addons.zd ? 'Zero depreciation is not offered for cars older than 5 years.' : null, age > 3 && q.addons && q.addons.rti ? 'Return to invoice is offered only up to 3 years.' : null, q.claimLastYear ? 'NCB reset to 0% because of a claim in the previous year.' : null].filter(Boolean) };
  }

  const FLEET_SAMPLE = [
    ['MH12QR1101', 'PC', 'Maruti Suzuki Ertiga', 1462, 2023, 980000], ['MH12QR1102', 'PC', 'Maruti Suzuki Ertiga', 1462, 2023, 980000], ['MH12QR1103', 'PC', 'Toyota Innova Crysta', 2393, 2022, 1820000],
    ['MH14GT2201', 'GCV', 'Tata Ace Gold (1.5 t)', 1500, 2021, 520000], ['MH14GT2202', 'GCV', 'Tata Ace Gold (1.5 t)', 1500, 2021, 520000], ['MH14GT2203', 'GCV', 'Ashok Leyland Dost (2.8 t)', 2800, 2022, 760000],
    ['MH14GT2204', 'GCV', 'Eicher Pro 2049 (5 t)', 5000, 2020, 1350000], ['MH14GT2205', 'GCV', 'Tata 1109g (11 t)', 11000, 2019, 1900000], ['MH12TW3301', 'TW', 'Honda Shine 125', 124, 2024, 82000],
    ['MH12TW3302', 'TW', 'Honda Shine 125', 124, 2024, 82000], ['MH12TW3303', 'TW', 'TVS Apache 160', 159, 2023, 118000], ['MH12TW3304', 'TW', 'Bajaj Pulsar 150', 149, 2022, 96000]
  ];
  function rateFleet(q) {
    const rows = q.vehicles.map(v => {
      const [reg, cls, model, cap, yr, price] = v; const age = Math.max(0, TODAY.getFullYear() - yr); const idv = Math.round(price * (1 - depreciation(age) / 100) / 100) * 100;
      let rate, tp;
      if (cls === 'PC') { rate = odRate(true, cap, age, 'Petrol'); tp = tpCar(cap, 'Petrol'); }
      else if (cls === 'GCV') { rate = 1.751; tp = cap <= 7500 ? 16049 : cap <= 12000 ? 27186 : 44242; }
      else { rate = 1.708; tp = cap <= 75 ? 538 : cap <= 150 ? 714 : cap <= 350 ? 1366 : 2804; }
      const od = idv * rate / 100 * (1 - OD_DISCOUNT / 100);
      return { reg, cls, model, cap, yr, idv, od, tp };
    });
    const n = rows.length; const fleetDisc = n >= 50 ? 10 : n >= 25 ? 7.5 : n >= 10 ? 5 : 0;
    const lr = +q.lossRatio; const exp = lr < 40 ? -10 : lr <= 70 ? 0 : 15;
    const odSum = rows.reduce((s, r) => s + r.od, 0), tpSum = rows.reduce((s, r) => s + r.tp, 0);
    const fd = odSum * fleetDisc / 100; const ex = (odSum - fd) * exp / 100;
    const addOn = q.zd ? rows.filter(r => r.cls !== 'TW').reduce((s, r) => s + r.idv * 0.002, 0) : 0;
    const od = odSum - fd + ex + addOn; const net = od + tpSum; const gst = net * 0.18;
    const L = [['Own damage, ' + n + ' vehicles', odSum], ['Fleet discount ' + fleetDisc + '% (' + n + ' vehicles)', -fd]];
    if (ex) L.push(['Claims experience ' + (exp > 0 ? 'loading +' : 'discount ') + exp + '% (loss ratio ' + lr + '%)', ex]);
    if (addOn) L.push(['Add-on · zero depreciation (cars and goods carriers)', addOn]);
    L.push(['Third-party liability (IRDAI slabs)', tpSum]);
    return { rows, lines: L, od, tp: tpSum, net, gstLabel: 'GST 18%', gst, total: Math.round(net + gst), commission: od * 0.10 + tpSum * 0.025, notes: n < 10 ? ['Fleet discount starts at 10 vehicles.'] : [] };
  }

  const HEALTH_BASE = [[0, 17, 3500], [18, 35, 6000], [36, 45, 8500], [46, 55, 13000], [56, 60, 18000], [61, 65, 26000], [66, 70, 34000], [71, 120, 45000]];
  const SI_F = { 300000: 0.78, 500000: 1, 1000000: 1.38, 1500000: 1.62, 2500000: 1.95, 5000000: 2.4, 10000000: 2.9 };
  const ZONE_F = { 'Zone 1 (metro)': 1, 'Zone 2': 0.9, 'Zone 3': 0.82 };
  function healthMemberPremium(age, si, zone, plan) { const b = HEALTH_BASE.find(r => age >= r[0] && age <= r[1])[2]; return b * SI_F[si] * ZONE_F[zone] * (plan === 'Plus' ? 1.18 : plan === 'Senior Care' ? 1.1 : 1); }
  function rateHealth(q) {
    const ms = q.members.filter(m => m.age !== '' && +m.age >= 0); const L = []; const notes = [];
    const maxAge = Math.max(...ms.map(m => +m.age), 0);
    if (q.plan === 'Senior Care' && maxAge < 56) notes.push('Senior Care needs at least one member aged 56 or above.');
    const per = ms.map(m => ({ ...m, p: healthMemberPremium(+m.age, +q.si, q.zone, q.plan) }));
    let base = per.reduce((s, m) => s + m.p, 0);
    per.forEach(m => L.push([m.rel + ' (' + m.age + ')', m.p]));
    if (q.floater && ms.length > 1) { const d = ms.length === 2 ? 15 : ms.length === 3 ? 25 : 30; L.push(['Family floater discount ' + d + '%', -base * d / 100]); base -= base * d / 100; }
    const seniors = ms.filter(m => +m.age >= 61).length;
    if (seniors && q.plan === 'Core' && !q.copayWaiver) { L.push(['20% co-pay for members aged 61+ (premium credit)', -base * 0.08]); base -= base * 0.08; notes.push('Core applies a 20% co-pay to members aged 61 and above.'); }
    if (seniors && q.copayWaiver) { L.push(['Co-pay waiver for senior members', base * 0.12]); base += base * 0.12; }
    const A = q.addons || {};
    if (A.room) { L.push(['Add-on · room rent waiver', base * 0.05]); base += base * 0.05; }
    if (A.restore) { L.push(['Add-on · 100% restoration', base * 0.06]); base += base * 0.06; }
    if (A.maternity) { const ok = ms.some(m => (m.rel === 'Self' || m.rel === 'Spouse') && +m.age <= 45); if (ok) { L.push(['Add-on · maternity (₹50,000)', 7500]); base += 7500; } else notes.push('Maternity needs a proposer or spouse aged 45 or below.'); }
    if (A.opd) { L.push(['Add-on · OPD cover (₹10,000)', 4000]); base += 4000; }
    if (A.ci) { const adults = ms.filter(m => +m.age >= 18).length; L.push(['Add-on · critical illness ₹10 lakh (' + adults + ' adults)', 2400 * adults]); base += 2400 * adults; }
    const ten = +q.tenure; let net = base * ten; if (ten > 1) { const d = ten === 2 ? 5 : 10; L.push([ten + '-year term, ' + d + '% long-term discount', -net * d / 100]); net -= net * d / 100; }
    else net = base;
    if (maxAge > 65) notes.push('Members above 65 need a pre-policy medical check (illustrative rule).');
    return { lines: L, net, gstLabel: 'GST (individual health is exempt)', gst: 0, total: Math.round(net), commission: net * 0.15, notes, perYear: Math.round(net / ten) };
  }

  const GMS_BASE = { 200000: 3200, 300000: 4300, 500000: 6100, 1000000: 9200 };
  const LIVES = { 'E': 1, 'E+S+2C': 2.6, 'E+S+2C+P': 3.8 };
  function rateGms(q) {
    const emp = q.grades.reduce((s, g) => s + (+g.count || 0), 0); const L = []; const notes = [];
    const ageLoad = 1 + Math.max(0, (+q.avgAge - 30)) * 0.02; const ind = { IT: 0.95, BFSI: 1, Manufacturing: 1.1, Pharma: 1.05, Retail: 1.05 }[q.industry] || 1;
    const famNoP = q.family === 'E+S+2C+P' ? 2.6 : LIVES[q.family];
    let lives = 0, base = 0;
    q.grades.forEach(g => { const l = (+g.count || 0) * famNoP; lives += l; const p = l * GMS_BASE[+g.si] * ageLoad * ind; base += p; L.push(['Grade ' + g.grade + ': ' + g.count + ' employees × ' + famNoP + ' lives, SI ₹' + (+g.si / 100000) + ' lakh', p]); });
    if (q.family === 'E+S+2C+P') { const pl = emp * 1.2; lives += pl; const pp = pl * 6100 * 2.4; base += pp; L.push(['Parents: ' + Math.round(pl) + ' lives (illustrative 1.2 per employee)', pp]); }
    const loads = []; if (q.maternity) loads.push(['Maternity ₹50,000, 9-month wait waived', 8]); if (q.ped) loads.push(['Pre-existing diseases covered from day 1', 10]); if (q.waiting) loads.push(['30-day and specific waiting periods waived', 6]); if (q.roomCap === 'No cap') loads.push(['No room-rent cap', 7]);
    const benefit = loads.reduce((s, x) => s + x[1], 0); loads.forEach(x => L.push(['Benefit · ' + x[0] + ' (+' + x[1] + '%)', base * x[1] / 100])); base *= 1 + benefit / 100;
    const expF = Math.min(1.25, Math.max(0.85, (+q.claimsRatio || 80) / 80)); if (expF !== 1) { L.push(['Claims experience factor ×' + expF.toFixed(2) + ' (last year ' + q.claimsRatio + '%)', base * (expF - 1)]); base *= expF; }
    if (q.parentsCopay && q.family === 'E+S+2C+P') { L.push(['20% co-pay on parents (credit)', -base * 0.04]); base *= 0.96; }
    if (+q.buffer) { L.push(['Corporate buffer ₹' + (+q.buffer / 100000) + ' lakh (3% charge)', q.buffer * 0.03]); base += q.buffer * 0.03; }
    const net = base; const gst = net * 0.18;
    if (emp < 7) notes.push('Group health needs at least 7 employees (illustrative rule).');
    if (+q.claimsRatio > 90) notes.push('Claims ratio above 90%: referred to the group underwriter.');
    return { lines: L, lives: Math.round(lives), employees: emp, perLife: net / Math.max(1, lives), net, gstLabel: 'GST 18% (group)', gst, total: Math.round(net + gst), commission: net * 0.075, cd: Math.round(net * 0.1 / 1000) * 1000, notes };
  }

  const TRV_REG = { 'Asia (excl. Japan)': 1, 'Schengen': 1.25, 'Worldwide excl. USA/Canada': 1.5, 'Worldwide incl. USA/Canada': 2.1 };
  const TRV_DAYS = [[1, 7, 420], [8, 15, 690], [16, 30, 1080], [31, 60, 1750], [61, 90, 2400], [91, 180, 3900]];
  const TRV_SI = { 50000: 1, 100000: 1.25, 250000: 1.6, 500000: 2 };
  function trvAge(a) { return a < 18 ? 0.8 : a <= 40 ? 1 : a <= 60 ? 1.4 : a <= 70 ? 2.2 : 3.4; }
  function rateTravel(q) {
    const days = q.multi ? 365 : Math.max(1, Math.round((new Date(q.end) - new Date(q.start)) / 86400000) + 1); const L = []; const notes = [];
    const band = q.multi ? 2400 * 2.2 : (TRV_DAYS.find(b => days >= b[0] && days <= b[1]) || TRV_DAYS[5])[2];
    if (!q.multi && days > 180) notes.push('Single trips are covered up to 180 days.');
    const pf = q.plan === 'Gold' ? 1.15 : q.plan === 'Platinum' ? 1.35 : 1;
    let net = 0; q.travellers.filter(t => t.age !== '').forEach((t, i) => { const p = band * TRV_REG[q.region] * trvAge(+t.age) * TRV_SI[+q.si] * pf; net += p; L.push(['Traveller ' + (i + 1) + ' (age ' + t.age + ')', p]); if (+t.age > 70) notes.push('Traveller aged ' + t.age + ': medical declaration and referral needed.'); });
    if (q.region === 'Schengen') notes.push(+q.si >= 50000 ? 'Meets the Schengen visa minimum of €30,000 medical cover.' : 'Below the Schengen visa minimum.');
    const gst = net * 0.18;
    return { lines: L, days, net, gstLabel: 'GST 18%', gst, total: Math.round(net + gst), commission: net * 0.15, notes };
  }

  G.NX = { R, pick, between, LOBS, STAGE_OWNER, TODAY, iso, addDays, rng, PRODUCTS, RATECARD, REGIONS, SM_NAMES, PEOPLE, AGENTS, MONTHS, TREND, POLICIES, QUOTES, CUSTOMERS, STAGES, ONBOARD, TAT, TAT_BY_REGION, KPIS, CONTESTS, AUDIT, APPROVALS,
    CAR_MASTER, ZONE_A, FLEET_SAMPLE, SI_F, ZONE_F, TRV_REG, TRV_SI, depreciation, rateMotor, rateFleet, rateHealth, rateGms, rateTravel, NEXT_NCB, OD_DISCOUNT };
})(window);
