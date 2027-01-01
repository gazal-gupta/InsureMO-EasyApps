/* INSURE360 — blueprint data: commercial rating engines, CRM, referrals, payments, commission ledger,
   product catalogue, KPI register, approved knowledge documents, work items, privacy records.
   All values are ILLUSTRATIVE demo data. */
'use strict';
(function (N) {
  const { R, pick, between, TODAY, iso, addDays } = N;
  const H = 3600e3, NOW = Date.now();

  /* ---------- fix-ups on core seed ---------- */
  N.ONBOARD[0].stage = 5; N.APPROVALS[3].ref = N.ONBOARD[0].id;
  const priya = N.AGENTS.find(a => a.id === 'AG-W-PUN-0412'); Object.assign(priya, { licenceExpiry: iso(addDays(TODAY, 420)), status: 'Active', active: true, trainingDone: priya.training });
  const posp = N.AGENTS.find(a => a.type === 'POSP' && a.status === 'Active'); N.DEMO_POSP = posp && posp.id;

  /* ======================================================================
     COMMERCIAL RATING ENGINES (illustrative per-mille rates)
     ====================================================================== */
  const OCC = { 'Office': 0.35, 'Shop / showroom': 0.45, 'Warehouse': 0.6, 'Light engineering': 0.55, 'Textile mill': 1.2, 'Chemical plant': 1.6 };
  const HAZARD = ['Textile mill', 'Chemical plant'];
  const PROT = { 'None': 0, 'Hydrant': -5, 'Sprinklers': -10, 'Hydrant + sprinklers': -15 };
  const PRP_SAMPLE = () => [
    { name: 'Chakan plant', city: 'Pune', occ: 'Light engineering', prot: 'Hydrant', building: 180000000, pm: 320000000, stock: 90000000, ff: 10000000 },
    { name: 'Bhosari warehouse', city: 'Pune', occ: 'Warehouse', prot: 'Hydrant', building: 40000000, pm: 0, stock: 120000000, ff: 2000000 },
    { name: 'Andheri office', city: 'Mumbai', occ: 'Office', prot: 'Sprinklers', building: 0, pm: 0, stock: 0, ff: 15000000 }
  ];
  function rateProperty(q) {
    const L = [], notes = [], refer = [];
    let fire = 0, si = 0;
    q.locs.forEach(l => {
      const s = (+l.building || 0) + (+l.pm || 0) + (+l.stock || 0) + (+l.ff || 0); si += s;
      const rate = OCC[l.occ] * (1 + PROT[l.prot] / 100); const p = s * rate / 1000; fire += p;
      L.push([`${l.name} · ${l.occ} · ₹${(s / 1e7).toFixed(1)} Cr at ${rate.toFixed(3)}‰`, p]);
      if (HAZARD.includes(l.occ)) refer.push(`Hazardous occupancy at ${l.name} (${l.occ})`);
      if (l.prot === 'None' && s > 100000000) refer.push(`${l.name}: no fire protection with sum insured above ₹10 Cr`);
    });
    if (q.eq) { const p = si * 0.1 / 1000; L.push(['Earthquake (zone-based, 0.10‰)', p]); fire += p; }
    if (q.terror) { const p = si * 0.12 / 1000; L.push(['Terrorism cover (0.12‰, pool rate illustrative)', p]); fire += p; }
    if (q.bi) { const p = (+q.gp || 0) * 0.55 * (+q.months || 12) / 12 / 1000 * 1.2; L.push([`Business interruption · gross profit ₹${((+q.gp || 0) / 1e7).toFixed(1)} Cr · ${q.months}-month indemnity`, p]); fire += p; }
    const ded = +q.ded === 500000 ? -7.5 : +q.ded === 1000000 ? -12.5 : 0;
    if (ded) { L.push([`Higher deductible ₹${(+q.ded / 1e5).toFixed(0)} lakh (${ded}%)`, fire * ded / 100]); fire *= 1 + ded / 100; }
    const cities = {}; q.locs.forEach(l => cities[l.city] = (cities[l.city] || 0) + 1);
    Object.entries(cities).filter(([, n]) => n > 1).forEach(([c, n]) => notes.push(`Accumulation: ${n} locations in ${c}; check catastrophe aggregate before binding.`));
    if (si > 1000000000) refer.push(`Total sum insured ₹${(si / 1e7).toFixed(0)} Cr is above the ₹100 Cr branch authority`);
    if (q.bi && !(+q.gp)) notes.push('Business interruption needs a gross profit figure from audited accounts.');
    const net = fire, gst = net * 0.18;
    return { lines: L, si, net, gstLabel: 'GST 18%', gst, total: Math.round(net + gst), commission: net * 0.125, notes, refer };
  }
  const UNI_SEC = {
    fire: ['Fire and allied perils', 'si', 0.4 / 1000], burg: ['Burglary and housebreaking', 'si', 0.9 / 1000], money: ['Money in transit and in safe', 'money', 0], glass: ['Plate glass', 'si', 0.015],
    eei: ['Electronic equipment', 'si', 0.006], pl: ['Public liability', 'si', 0.0025], fg: ['Fidelity guarantee', 'fg', 0.012]
  };
  function rateUniversal(q) {
    const L = [], notes = [], refer = []; let net = 0, n = 0;
    Object.entries(UNI_SEC).forEach(([k, [label, kind, rate]]) => {
      const s = q.sec[k]; if (!s || !s.on) return; n++; let p = 0, txt = '';
      if (kind === 'si') { p = (+s.si || 0) * rate; txt = `${label} · ₹${((+s.si || 0) / 1e5).toFixed(1)} lakh`; }
      if (kind === 'money') { p = (+s.annual || 0) * 0.06 / 1000 + (+s.safe || 0) * 2 / 1000; txt = `${label} · annual carry ₹${((+s.annual || 0) / 1e7).toFixed(2)} Cr, safe ₹${((+s.safe || 0) / 1e5).toFixed(1)} lakh`; if (+s.single > 1000000) refer.push('Money: single carry above ₹10 lakh'); }
      if (kind === 'fg') { p = (+s.count || 0) * (+s.limit || 0) * rate; txt = `${label} · ${s.count} employees × ₹${((+s.limit || 0) / 1e5).toFixed(1)} lakh`; if ((+s.count || 0) * (+s.limit || 0) > 2500000) refer.push('Fidelity: total exposure above ₹25 lakh'); }
      p = Math.max(p, 250); net += p; L.push([txt, p]);
    });
    if (n >= 3) { L.push([`Package discount 10% (${n} sections)`, -net * 0.1]); net *= 0.9; }
    if (!n) notes.push('Select at least one section.');
    const gst = net * 0.18;
    return { lines: L, sections: n, net, gstLabel: 'GST 18%', gst, total: Math.round(net + gst), commission: net * 0.15, notes, refer };
  }
  const UNI_SAMPLE = () => ({ fire: { on: true, si: 5000000 }, burg: { on: true, si: 3000000 }, money: { on: true, annual: 12000000, single: 300000, safe: 200000 }, glass: { on: true, si: 200000 }, eei: { on: true, si: 800000 }, pl: { on: true, si: 2500000 }, fg: { on: false, count: 6, limit: 100000 } });

  /* ---------- referral rules for retail lines (evaluated on every saved version) ---------- */
  function referralReasons(prod, inp, res) {
    const r = [];
    if (prod === 'MOT') { if (res.idv > 2500000) r.push('IDV above ₹25 lakh'); if (res.age > 10) r.push('Vehicle older than 10 years'); if (Math.abs(+inp.idvAdj || 0) > 10) r.push('IDV adjustment outside ±10%'); }
    if (prod === 'FLT') { if (inp.vehicles.length >= 50) r.push('Fleet of 50 or more vehicles'); if (+inp.lossRatio > 70) r.push(`Claims ratio ${inp.lossRatio}% above 70%`); }
    if (prod === 'HLT') { const old = inp.members.filter(m => +m.age > 65); if (old.length) r.push(`Member aged ${old.map(m => m.age).join(', ')}: medical underwriting`); if (+inp.si >= 5000000) r.push('Sum insured ₹50 lakh or more'); }
    if (prod === 'GMS') { if (+inp.claimsRatio > 90) r.push(`Claims ratio ${inp.claimsRatio}% above 90%`); if (res.lives > 1500) r.push('More than 1,500 lives'); }
    if (prod === 'TRV') { const old = inp.travellers.filter(t => +t.age > 70); if (old.length) r.push(`Traveller aged ${old.map(t => t.age).join(', ')}`); }
    if (prod === 'PRP' || prod === 'UNI') r.push(...(res.refer || []));
    return r;
  }
  /* underwriter authority (illustrative delegated limits) */
  const UW_AUTH = { MOT: { basis: 'premium', limit: 500000 }, FLT: { basis: 'premium', limit: 2500000 }, HLT: { basis: 'premium', limit: 300000 }, GMS: { basis: 'premium', limit: 2500000 }, TRV: { basis: 'premium', limit: 100000 }, PRP: { basis: 'si', limit: 1000000000 }, UNI: { basis: 'premium', limit: 500000 } };
  const RULE_VER = { MOT: 'MOT-PC v3.2', FLT: 'MOT-FLT v2.1', HLT: 'HLT-IND v4.0', GMS: 'HLT-GMS v2.4', TRV: 'TRV-RET v1.8', PRP: 'COM-PRP v1.3', UNI: 'COM-UNI v1.1' };
  const COMM_VER = { MOT: 'CR-MOT-2026.2', FLT: 'CR-FLT-2026.1', HLT: 'CR-HLT-2026.2', GMS: 'CR-GMS-2026.1', TRV: 'CR-TRV-2026.1', PRP: 'CR-COM-2026.1', UNI: 'CR-COM-2026.1' };

  /* ======================================================================
     CUSTOMERS & LEADS
     ====================================================================== */
  const typeOf = n => /Logistics/.test(n) ? 'Fleet owner' : /Softech/.test(n) ? 'Employer group' : /Ltd|Pvt|Traders|Components/.test(n) ? 'SME / corporate' : pick(['Individual', 'Individual', 'Family']);
  const names = N.CUSTOMERS.concat(['Apex Components Pvt Ltd', 'Shree Ganesh Traders']);
  const CUSTS = names.map((n, i) => ({ id: 'C-' + String(30100 + i), name: n, type: typeOf(n), city: pick(['Pune', 'Pune', 'Pune', 'Mumbai', 'Nashik']), region: 'W', agent: 'AG-W-PUN-0412',
    mobile: '9' + between(10, 99) + '•••••' + between(100, 999), pan: 'XXXXX' + between(1000, 9999) + 'X', ckyc: 'CKYC ••••' + between(1000, 9999), since: iso(addDays(TODAY, -between(40, 1800))),
    consent: { service: true, marketing: R() > 0.4, whatsapp: R() > 0.2, partner: false }, dup: null }));
  CUSTS.push({ id: 'C-40001', name: 'Harjeet Gill', type: 'Family', city: 'Chandigarh', region: 'N', agent: 'AG-N-CHA-0221', mobile: '98•••••761', pan: 'XXXXX7781X', ckyc: 'CKYC ••••2231', since: iso(addDays(TODAY, -700)), consent: { service: true, marketing: true, whatsapp: true, partner: false }, dup: null, health: 'Declared: hypertension (insured member, age 58)' });
  CUSTS.push({ id: 'C-30199', name: 'Rohit Sharma', type: 'Individual', city: 'Pune', region: 'W', agent: 'AG-W-PUN-0412', mobile: '98•••••210', pan: 'XXXXX1234X', ckyc: 'CKYC ••••4471', since: iso(addDays(TODAY, -12)), consent: { service: true, marketing: false, whatsapp: true, partner: false }, dup: 'C-30100' });

  const LEAD_SRC = ['Renewal book', 'Branch campaign', 'Web lead', 'Customer referral', 'Bulk upload', 'Dealer (MISP)'];
  const LEADS = [];
  const leadNames = ['Sanjana Kapoor', 'Mahesh Kale', 'Rupali Shinde', 'Prakash Jadhav', 'Nirmala Hegde', 'Omkar Sawant', 'Zoya Merchant', 'Bhushan Pawar', 'Anil Traders', 'Kalpana Dairy Pvt Ltd', 'Vedant Kulkarni', 'Swara Joshi', 'Chetan More', 'Greenleaf Foods Pvt Ltd'];
  leadNames.forEach((n, i) => {
    const prod = /Pvt|Traders|Dairy/.test(n) ? pick(['UNI', 'PRP', 'GMS']) : pick(['MOT', 'MOT', 'HLT', 'HLT', 'TRV']);
    const why = []; let sc = 20;
    if (i % 3 === 0) { why.push(['Policy with another insurer renews in 21 days', 30]); }
    if (prod === 'MOT') why.push(['Owns two vehicles (declared)', 15]);
    if (prod === 'HLT') why.push(['Asked for a family floater quote', 20]);
    if (/Pvt|Traders|Dairy/.test(n)) why.push(['Business registered for GST, 3 years trading', 15]);
    if (i % 4 === 1) why.push(['Opened the campaign email twice', 10]);
    why.forEach(w => sc += w[1]);
    LEADS.push({ id: 'LD-26-' + String(5200 + i), name: n, prod, source: LEAD_SRC[i % LEAD_SRC.length], stage: ['New', 'Contacted', 'Qualified', 'Quoted', 'Won', 'Lost'][i % 6], score: Math.min(95, sc), why, agent: 'AG-W-PUN-0412', created: iso(addDays(TODAY, -between(0, 25))),
      next: ['Call to confirm vehicle details', 'Send floater comparison', 'Book a site visit for the shop', 'Share renewal quote', 'Ask for employee census'][i % 5] });
  });

  /* ======================================================================
     UNDERWRITING REFERRALS
     ====================================================================== */
  const REFERRALS = [
    { id: 'REF-26-0311', quote: 'QT-26-004109', prod: 'GMS', customer: 'Nimbus Softech Pvt Ltd', agent: 'Kunal Joshi', reasons: ['Claims ratio 92% above 90%', 'Maternity day-1 cover requested'], premium: 1640000, si: 0, created: NOW - 20 * H, slaH: 48, status: 'Open', evidence: [['Census (612 lives)', true], ['Claims MIS last 3 years (TPA)', true], ['Previous policy schedule', false]] },
    { id: 'REF-26-0312', quote: 'QT-26-004112', prod: 'TRV', customer: 'Leela Iyer', agent: 'Riya Desai', reasons: ['Traveller aged 74'], premium: 14900, si: 0, created: NOW - 1.2 * H, slaH: 4, status: 'Open', evidence: [['Medical declaration', true], ['Passport copy', true]] },
    { id: 'REF-26-0313', quote: 'QT-26-004115', prod: 'MOT', customer: 'Vikram Desai', agent: 'Gazal Gupta', reasons: ['IDV above ₹25 lakh'], premium: 98400, si: 0, created: NOW - 3.1 * H, slaH: 4, status: 'Open', evidence: [['Invoice copy', true], ['Pre-inspection photos', true]] },
    { id: 'REF-26-0314', quote: 'QT-26-004118', prod: 'FLT', customer: 'Sahyadri Textiles Ltd', agent: 'Sneha Patil', reasons: ['Fleet of 64 vehicles', 'Claims ratio 78% above 70%'], premium: 2140000, si: 0, created: NOW - 30 * H, slaH: 48, status: 'Open', evidence: [['Vehicle schedule (64 rows, 2 rejected)', true], ['Claims experience 3 years', true]] },
    { id: 'REF-26-0315', quote: 'QT-26-004120', prod: 'PRP', customer: 'Deccan Chemicals Pvt Ltd', agent: 'Harish Menon', reasons: ['Hazardous occupancy (Chemical plant)', 'Total sum insured ₹140 Cr is above the ₹100 Cr branch authority'], premium: 0, si: 1400000000, created: NOW - 9 * H, slaH: 72, status: 'Open', evidence: [['Risk inspection report', false], ['Fire NOC', true], ['Location schedule', true]] }
  ];
  REFERRALS[4].premium = Math.round(1400000000 * 1.6 / 1000 * 1.18);

  /* ======================================================================
     PAYMENTS, EXCEPTIONS
     ====================================================================== */
  const PAY_STATES = ['Initiated', 'Pending', 'Success', 'Failed', 'Reversed', 'Refunded', 'Partially refunded', 'Reconciliation exception'];
  const PAYINTENTS = N.POLICIES.slice(0, 18).map((p, i) => ({ id: 'PI-26-' + String(81000 + i), ref: p.no, customer: p.customer, amount: p.premium, method: p.mode === 'Cheque' ? 'Cheque' : pick(['UPI', 'Card', 'Net banking']), provider: 'Razorpay (demo)',
    providerRef: 'pay_' + Math.random().toString(36).slice(2, 12), state: p.payStatus === 'Received' ? 'Success' : p.payStatus === 'Pending' ? 'Pending' : 'Pending', created: NOW - between(2, 400) * H, events: [] }));
  const RECON_EX = [
    { id: 'EX-26-0901', kind: 'Amount mismatch', ref: 'PI-26-81004', detail: 'Bank credit ₹18,220 against expected ₹18,420 (₹200 short)', amount: 18220, match: { to: 'PP-1001-26-00000204-00', conf: 92 }, status: 'Open', age: 2 },
    { id: 'EX-26-0902', kind: 'Duplicate callback', ref: 'PI-26-81002', detail: 'Provider sent payment.captured twice; second event ignored by idempotency key', amount: 22260, match: null, status: 'Auto-resolved', age: 1 },
    { id: 'EX-26-0903', kind: 'Unknown transaction', ref: 'UTR 4410298831', detail: 'NEFT credit with no matching payment intent; narration “ACME FLEET RENEWAL”', amount: 412000, match: { to: 'PP-1101-26-00000211-00', conf: 78 }, status: 'Open', age: 4 },
    { id: 'EX-26-0904', kind: 'Timeout', ref: 'PI-26-81011', detail: 'Payment gateway timeout; customer debited, no webhook after 30 minutes', amount: 9870, match: { to: 'PP-2001-26-00000213-00', conf: 88 }, status: 'Open', age: 0.5 },
    { id: 'EX-26-0905', kind: 'Refund pending', ref: 'PP-3001-26-00000224-00', detail: 'Trip cancelled within free-look; refund ₹2,310 approved, not yet paid', amount: 2310, match: null, status: 'Open', age: 6 },
    { id: 'EX-26-0906', kind: 'Short payment', ref: 'PI-26-81015', detail: 'GMS quarterly instalment paid ₹4.1 lakh against ₹4.6 lakh due', amount: 410000, match: { to: 'PP-2101-26-00000220-00', conf: 96 }, status: 'Open', age: 9 }
  ];

  /* ======================================================================
     COMMISSION LEDGER (line level, with rule version and hierarchy snapshot)
     ====================================================================== */
  const COMM_STATES = ['Earned', 'Accrued', 'Approved', 'Payable', 'Paid', 'Withheld', 'Reversed', 'Clawed back'];
  const rateOf = prod => ({ MOT: 9, FLT: 6, HLT: 15, GMS: 7.5, TRV: 15, PRP: 12.5, UNI: 15 })[prod];
  const COMM = N.POLICIES.map((p, i) => {
    const basis = Math.round(p.premium / 1.18); const rate = rateOf(p.prod);
    const ageD = -Math.round((new Date(p.start) - TODAY) / 86400000);
    const state = p.payStatus !== 'Received' ? 'Earned' : ageD > 60 ? 'Paid' : ageD > 32 ? 'Payable' : ageD > 10 ? 'Approved' : 'Accrued';
    return { id: 'CL-26-' + String(60100 + i), policy: p.no, agent: 'AG-W-PUN-0412', agentName: 'Gazal Gupta', prod: p.prod, basis, rate, amount: Math.round(basis * rate / 100), tds: 2, rule: COMM_VER[p.prod], period: p.start.slice(0, 7), state, snapshot: { branch: 'Pune', sm: 'Rahul Verma', region: 'W' }, links: [] };
  });
  COMM[5].state = 'Withheld'; COMM[5].note = 'Disputed by agent: rate should be 15% on OD';
  const cl = COMM[8]; COMM.push({ ...cl, id: 'CL-26-60190', basis: -cl.basis, amount: -cl.amount, state: 'Clawed back', links: [cl.id], note: 'Policy cancelled within free-look' }); cl.links.push('CL-26-60190');
  const PAYOUTS = [
    { id: 'PB-26-11', period: '2026-11', lines: COMM.filter(c => c.state === 'Payable').length, amount: COMM.filter(c => c.state === 'Payable').reduce((s, c) => s + c.amount, 0) * 38, maker: 'Arjun Gupta', checker: null, status: 'Awaiting checker' },
    { id: 'PB-26-10', period: '2026-10', lines: 3120, amount: 24180000, maker: 'Arjun Gupta', checker: 'Leena D’Souza', status: 'Paid' }
  ];

  /* ======================================================================
     PRODUCT CATALOGUE (Line of business → product → plan → coverage)
     ====================================================================== */
  const CH = ['Individual agent', 'POSP', 'MISP (dealer)', 'Corporate agent', 'Broker'];
  const CATALOGUE = [
    { prod: 'MOT', lob: 'Motor', ver: '3.2', status: 'Active', eff: '2026-04-01', ch: [1, 1, 1, 1, 1], plans: ['Comprehensive', 'Liability only', 'Stand-alone OD'], cov: ['Own damage', 'Third-party liability', 'PA owner-driver', 'Zero depreciation', 'Engine protect', 'Return to invoice', 'Consumables', 'Roadside assistance', 'Key replacement'], docs: 'RC, previous policy, KYC', rating: 'INSURE360 rating MOT-PC', uw: 'RS-MOT-2026.3' },
    { prod: 'FLT', lob: 'Motor', ver: '2.1', status: 'Active', eff: '2026-04-01', ch: [1, 0, 0, 1, 1], plans: ['Fleet comprehensive', 'Fleet liability'], cov: ['Own damage', 'Third-party liability', 'Zero depreciation'], docs: 'Vehicle schedule, claims experience, GSTIN', rating: 'INSURE360 rating MOT-FLT', uw: 'RS-FLT-2026.1' },
    { prod: 'HLT', lob: 'Health', ver: '4.0', status: 'Active', eff: '2026-07-01', ch: [1, 1, 0, 1, 1], plans: ['Core', 'Plus', 'Senior Care'], cov: ['Hospitalisation', 'Day care', 'AYUSH', 'Pre/post hospitalisation', 'Restoration', 'Maternity', 'OPD', 'Critical illness'], docs: 'KYC, health declaration', rating: 'INSURE360 rating HLT-IND', uw: 'RS-HLT-2026.2' },
    { prod: 'HLT', lob: 'Health', ver: '4.1', status: 'Draft', eff: '2027-01-01', ch: [1, 1, 0, 1, 1], plans: ['Core', 'Plus', 'Senior Care'], cov: ['As 4.0 + modern treatments sub-limit removed'], docs: 'KYC, health declaration', rating: 'INSURE360 rating HLT-IND', uw: 'RS-HLT-2027.1' },
    { prod: 'GMS', lob: 'Health', ver: '2.4', status: 'Active', eff: '2026-04-01', ch: [1, 0, 0, 1, 1], plans: ['Standard GMS', 'Enhanced GMS'], cov: ['Hospitalisation', 'Maternity', 'Pre-existing day 1', 'Corporate buffer'], docs: 'Census, claims MIS, KYC of employer', rating: 'INSURE360 rating HLT-GMS', uw: 'RS-GMS-2026.1' },
    { prod: 'TRV', lob: 'Travel', ver: '1.8', status: 'Active', eff: '2026-01-01', ch: [1, 1, 0, 1, 1], plans: ['Silver', 'Gold', 'Platinum'], cov: ['Emergency medical', 'Evacuation', 'Repatriation', 'Baggage', 'Passport loss', 'Trip delay', 'Trip cancellation'], docs: 'Passport, trip dates', rating: 'INSURE360 rating TRV', uw: 'RS-TRV-2026.1' },
    { prod: 'PRP', lob: 'Commercial', ver: '1.3', status: 'Active', eff: '2026-04-01', ch: [1, 0, 0, 1, 1], plans: ['Fire & special perils', 'Property all risks', 'Property + BI'], cov: ['Fire and allied perils (STFI)', 'Earthquake', 'Terrorism', 'Business interruption', 'Debris removal'], docs: 'Location schedule, risk inspection (above ₹50 Cr)', rating: 'INSURE360 rating COM-PRP', uw: 'RS-PRP-2026.1' },
    { prod: 'UNI', lob: 'Commercial', ver: '1.1', status: 'Active', eff: '2026-04-01', ch: [1, 0, 0, 1, 1], plans: ['Standard package', 'Enhanced package'], cov: ['Fire', 'Burglary', 'Money', 'Plate glass', 'Electronic equipment', 'Public liability', 'Fidelity guarantee'], docs: 'Shop details, stock statement', rating: 'INSURE360 rating COM-UNI', uw: 'RS-UNI-2026.1' }
  ];
  const AUTH_MATRIX = [
    ['Motor OD discount above grid', 'Sales Manager up to 5%', 'Regional Head up to 10%', 'Underwriter above 10%'],
    ['Motor referral (IDV > ₹25 lakh, age > 10 years)', '—', '—', 'Underwriter, premium up to ₹5 lakh'],
    ['GMS referral (claims ratio > 90%)', '—', '—', 'Underwriter up to ₹25 lakh; Chief Underwriter above'],
    ['Property referral (hazardous or SI > ₹100 Cr)', '—', '—', 'Chief Underwriter; reinsurance check'],
    ['Health medical underwriting (age > 65)', '—', '—', 'Underwriter with medical report'],
    ['Hierarchy change affecting access or payout', 'Request', 'Approve (maker-checker)', 'Compliance review'],
    ['Commission rule change', '—', '—', 'Finance author, Finance checker'],
    ['Payout batch release', '—', '—', 'Finance maker, Finance checker (different person)']
  ];
  const FLAGS = [{ k: 'Commercial lines for agents', on: true, scope: 'West, South' }, { k: 'WhatsApp quote sharing', on: true, scope: 'All regions' }, { k: 'AI product knowledge assistant', on: true, scope: 'All regions' }, { k: 'AI management insight copilot', on: false, scope: 'Pilot: West region' }, { k: 'Video KYC', on: false, scope: 'Planned' }];

  /* ======================================================================
     KPI REGISTER (every dashboard number links here)
     ====================================================================== */
  const KPI_REG = [
    { k: 'Gross written premium (GWP)', f: 'Sum of written premium facts in period, excluding GST; endorsements included; cancellations deducted', owner: 'Head of Distribution Finance', src: 'Premium fact (policy register issue events, reconciled to the receipt ledger)', refresh: 'Every 15 minutes', target: 'Plan by node', drill: 'Own scope only' },
    { k: 'Active agents', f: 'Agents with status Active, valid licence and at least one product authorised on the date', owner: 'Head of Agency', src: 'Agent master + appointment register', refresh: 'Daily 06:00', target: '—', drill: 'Own scope only' },
    { k: 'Productive agents', f: 'Active agents with at least one issued policy in the period', owner: 'Head of Agency', src: 'Agent snapshot + premium fact', refresh: 'Daily 06:00', target: '60% of active', drill: 'Own scope only' },
    { k: 'Lead-to-quote', f: 'Quotes created ÷ qualified leads, same cohort, 30-day window', owner: 'Sales Excellence', src: 'Lead and quote events', refresh: 'Hourly', target: '45%', drill: 'Own scope only' },
    { k: 'Quote-to-bind', f: 'Issued policies ÷ eligible quotes (not expired, not declined), same cohort', owner: 'Sales Excellence', src: 'Quote version + policy events', refresh: 'Hourly', target: '40%', drill: 'Own scope only' },
    { k: 'Premium collection rate', f: 'Premium collected ÷ premium due in scope; refunds deducted', owner: 'Head of Collections', src: 'Receipt ledger + payment intents', refresh: 'Every 15 minutes', target: '97%', drill: 'Finance and own scope' },
    { k: 'Renewal retention', f: 'Renewed eligible policies ÷ policies due, 30-day grace', owner: 'Head of Retention', src: 'Renewal opportunities + policy events', refresh: 'Daily', target: '85%', drill: 'Own scope only' },
    { k: 'Submission-to-quote TAT', f: 'Quote time − complete submission time; gross and controllable reported separately', owner: 'Head of Operations', src: 'SLA clock events', refresh: 'Hourly', target: '30 minutes retail', drill: 'Own scope only' },
    { k: 'Payment-to-issue TAT', f: 'Policy issue time − confirmed payment time; PAS downtime excluded in controllable view only', owner: 'Head of Operations', src: 'Payment + issuance events', refresh: 'Hourly', target: '10 minutes', drill: 'Own scope only' },
    { k: 'First-time-right', f: 'Transactions completed without avoidable rework ÷ completed transactions', owner: 'Head of Operations', src: 'Work items with rework reason codes', refresh: 'Daily', target: '90%', drill: 'Own scope only' },
    { k: 'Commission accuracy', f: 'Correct commission lines ÷ total eligible lines, checked against rule version', owner: 'Head of Distribution Finance', src: 'Commission ledger vs finance source', refresh: 'Monthly close', target: '99.9%', drill: 'Finance only' },
    { k: 'Commission as % of GWP', f: 'Commission and rewards ÷ GWP, against board-approved policy and EoM limit', owner: 'CFO', src: 'Commission ledger + GL', refresh: 'Monthly close', target: 'Within board policy', drill: 'India Head, Finance' }
  ];

  /* ======================================================================
     APPROVED KNOWLEDGE DOCUMENTS (the only source the AI may cite)
     ====================================================================== */
  const DOCS = [
    { id: 'DOC-MOT-WRD', title: 'Motor Package Policy wording', ver: '3.2', eff: '2026-04-01', status: 'Approved', owner: 'Motor Product', prod: 'MOT', sec: [
      ['§2.4 Zero depreciation', 'The add-on pays parts without deducting depreciation for plastic, rubber, fibre and metal parts. Available for cars up to 5 years old. Two claims per policy year (illustrative).', ['zero dep', 'zero depreciation', 'depreciation']],
      ['§3.1 No claim bonus', 'NCB grows 20%, 25%, 35%, 45%, 50% for each claim-free year and resets to 0% after an own-damage claim. NCB belongs to the insured, not the vehicle.', ['ncb', 'no claim bonus', 'bonus']],
      ['§2.7 Return to invoice', 'Pays the gap between IDV and invoice value on total loss or theft. Cars up to 3 years old.', ['return to invoice', 'rti', 'invoice']],
      ['§4.2 Exclusions', 'Drunk driving, driving without a valid licence, consequential loss, wear and tear, mechanical breakdown (unless engine protect is bought).', ['exclusion', 'not covered', 'drunk']]] },
    { id: 'DOC-MOT-WRD-OLD', title: 'Motor Package Policy wording', ver: '3.1', eff: '2025-04-01', status: 'Retired', owner: 'Motor Product', prod: 'MOT', sec: [['§2.4 Zero depreciation', 'Available for cars up to 3 years old.', ['zero dep', 'zero depreciation']]] },
    { id: 'DOC-HLT-WRD', title: 'Health Individual & Family wording', ver: '4.0', eff: '2026-07-01', status: 'Approved', owner: 'Health Product', prod: 'HLT', sec: [
      ['§5.1 Waiting periods', 'Initial waiting 30 days (accidents covered from day 1). Specific diseases 24 months. Pre-existing diseases 36 months.', ['waiting', 'pre-existing', 'ped']],
      ['§5.4 Co-pay', 'Core plan: 20% co-pay for insured members aged 61 and above, unless the co-pay waiver is bought.', ['co-pay', 'copay', 'senior']],
      ['§6.2 Restoration', '100% restoration of the sum insured once a year after it is exhausted; not for the same illness in the same year.', ['restoration', 'restore', 'refill']],
      ['§4.8 Room rent', 'Single private room. Proportionate deduction applies above the eligible room category unless the room rent waiver is bought.', ['room rent', 'room']]] },
    { id: 'DOC-GMS-SOP', title: 'Group Mediclaim quotation SOP', ver: '2.0', eff: '2026-04-01', status: 'Approved', owner: 'Group Health Underwriting', prod: 'GMS', sec: [
      ['§2 Census fields', 'Mandatory: employee ID, date of birth, gender, relationship, grade, sum insured, date of joining. Rows without date of birth are rejected.', ['census', 'fields', 'columns']],
      ['§4 Referral', 'Refer to the group underwriter when the claims ratio exceeds 90% or lives exceed 1,500.', ['referral', 'claims ratio', 'refer']]] },
    { id: 'DOC-TRV-WRD', title: 'Travel Retail wording', ver: '1.8', eff: '2026-01-01', status: 'Approved', owner: 'Travel Product', prod: 'TRV', sec: [
      ['§1.3 Schengen', 'Gold and Platinum plans with USD 50,000 or more medical cover meet the Schengen minimum of €30,000. The certificate supports a visa application; it does not guarantee a visa.', ['schengen', 'visa', 'europe']],
      ['§3.2 Age limits', 'Travellers above 70 need a medical declaration; above 80 the plan is not offered.', ['age', 'senior', '70']]] },
    { id: 'DOC-PRP-WRD', title: 'Property (Fire & Special Perils) wording', ver: '1.3', eff: '2026-04-01', status: 'Approved', owner: 'Commercial Product', prod: 'PRP', sec: [
      ['§1 Perils', 'Fire, lightning, explosion, aircraft damage, riot, strike, malicious damage, storm, flood, inundation (STFI), impact, landslide, bush fire, missile testing, leakage from sprinklers.', ['peril', 'stfi', 'flood', 'fire']],
      ['§5 Business interruption', 'Pays loss of gross profit during the indemnity period after an insured property loss. Needs a material damage claim first.', ['business interruption', 'bi', 'loss of profit']]] },
    { id: 'DOC-UNI-WRD', title: 'Universal Cover (SME package) wording', ver: '1.1', eff: '2026-04-01', status: 'Approved', owner: 'Commercial Product', prod: 'UNI', sec: [
      ['§1 Sections', 'Fire, burglary, money, plate glass, electronic equipment, public liability and fidelity guarantee. Each section has its own sum insured, deductible and exclusions; fire is mandatory.', ['section', 'universal', 'package']]] },
    { id: 'DOC-COM-POL', title: 'Board-approved commission policy', ver: '2026.2', eff: '2026-10-01', status: 'Approved', owner: 'Distribution Finance', prod: '*', sec: [
      ['§3 Trigger', 'Commission is earned on premium received and policy issued; it becomes payable after month close and finance approval. Cancellation within free-look reverses commission in full.', ['commission', 'payable', 'earned', 'clawback']],
      ['§5 Splits', 'No automatic manager override. A split is paid only when the distribution agreement states it.', ['split', 'override', 'manager']]] },
    { id: 'DOC-UW-MOT', title: 'Motor underwriting guidelines', ver: '2026.3', eff: '2026-09-01', status: 'Approved', owner: 'Chief Underwriter', prod: 'MOT', sec: [
      ['§2 Referral triggers', 'IDV above ₹25 lakh; vehicle older than 10 years; IDV adjustment outside ±10%; break-in over 90 days needs inspection.', ['referral', 'idv', 'inspection', 'break-in']]] }
  ];
  const AI_ASSISTANTS = [
    { id: 'sales', name: 'Agent sales copilot', must: 'Promise cover, invent benefits, bind without consent or change premium', rel: 'Release 2' },
    { id: 'intake', name: 'Quote intake assistant', must: 'Treat extracted data as verified or submit without agent review', rel: 'Release 1' },
    { id: 'product', name: 'Product & coverage assistant', must: 'Make suitability claims without source or hide exclusions', rel: 'Release 1' },
    { id: 'uw', name: 'Underwriting referral assistant', must: 'Approve, decline, waive a rule or change authority', rel: 'Release 2' },
    { id: 'ops', name: 'Operations assistant', must: 'Close a case or issue a policy outside the workflow', rel: 'Release 2' },
    { id: 'comm', name: 'Commission assistant', must: 'Edit the ledger or release a payout', rel: 'Release 2' },
    { id: 'insight', name: 'Manager & CXO insight copilot', must: 'Invent figures or show data outside the user’s scope', rel: 'Release 3' }
  ];

  /* ======================================================================
     WORK ITEMS (unified inbox), SERVICE REQUESTS, PRIVACY
     ====================================================================== */
  const WTYPES = [
    ['Onboarding check', 'ops', 24, 'Validate documents for applicant'], ['UW referral', 'uw', 4, 'Referral decision'], ['Proposal validation', 'ops', 8, 'Check proposal and KYC'], ['Payment exception', 'fin', 24, 'Resolve payment mismatch'],
    ['Issuance failure', 'ops', 2, 'PAS issuance retry'], ['Endorsement', 'ops', 48, 'Process endorsement'], ['Renewal follow-up', 'agent', 72, 'Call customer for renewal'], ['Commission dispute', 'fin', 120, 'Resolve agent dispute'],
    ['Compliance hold', 'cmp', 48, 'Review compliance hold'], ['Missing documents', 'agent', 24, 'Collect pending documents'], ['Manager recommendation', 'sm', 24, 'Recommend applicant'], ['Grievance', 'ops', 336, 'Resolve customer grievance']
  ];
  const WORK = [];
  for (let i = 0; i < 30; i++) {
    const t = WTYPES[i % WTYPES.length]; const age = between(1, Math.max(2, Math.round(t[2] * 1.4)));
    WORK.push({ id: 'WI-26-' + String(7100 + i), type: t[0], queue: t[1], title: t[3], ref: t[0] === 'UW referral' ? REFERRALS[i % 5].id : t[0] === 'Onboarding check' ? N.ONBOARD[3 + i % 4].id : N.POLICIES[i % 26].no,
      created: NOW - age * H, slaH: t[2], paused: 0, pauseReason: null, pausedAt: null, status: R() > 0.85 ? 'Paused' : 'Open', priority: pick(['High', 'Normal', 'Normal', 'Low']), assignee: { ops: 'Sunita Rao', uw: 'Sanjay Rao', fin: 'Arjun Gupta', cmp: 'Farida Khan', agent: 'Gazal Gupta', sm: 'Rahul Verma' }[t[1]], region: i % 5 === 0 ? 'N' : 'W', wait: { customer: between(0, 3), insurer: between(0, 2), third: between(0, 1) } });
  }
  WORK.filter(w => w.status === 'Paused').forEach(w => { w.pauseReason = pick(['Awaiting customer', 'Third-party dependency', 'Awaiting documents']); w.pausedAt = NOW - H; });
  const SERVICE = [
    { id: 'SR-26-3301', kind: 'Endorsement', sub: 'Change of address', policy: N.POLICIES[1].no, customer: N.POLICIES[1].customer, premium: 0, status: 'Open', created: NOW - 20 * H, slaH: 48 },
    { id: 'SR-26-3302', kind: 'Endorsement', sub: 'Add member (newborn)', policy: N.POLICIES[14].no, customer: N.POLICIES[14].customer, premium: 3120, status: 'Awaiting payment', created: NOW - 30 * H, slaH: 48 },
    { id: 'SR-26-3303', kind: 'Grievance', sub: 'Delay in claim settlement (claim CL-26-7781)', policy: N.POLICIES[3].no, customer: N.POLICIES[3].customer, premium: 0, status: 'Open', created: NOW - 120 * H, slaH: 336 },
    { id: 'SR-26-3304', kind: 'Cancellation', sub: 'Vehicle sold; refund request', policy: N.POLICIES[7].no, customer: N.POLICIES[7].customer, premium: -6120, status: 'Open', created: NOW - 6 * H, slaH: 72 },
    { id: 'SR-26-3305', kind: 'Endorsement', sub: 'Add 3 vehicles to fleet schedule', policy: N.POLICIES[11].no, customer: N.POLICIES[11].customer, premium: 48210, status: 'Open', created: NOW - 50 * H, slaH: 48 }
  ];
  const CLAIMS = { [N.POLICIES[3].no]: { no: 'CL-26-7781', status: 'Survey done; settlement pending', amount: 38400 }, [N.POLICIES[16].no]: { no: 'CL-26-7802', status: 'Cashless approved', amount: 112000 } };
  const DELEGATIONS = [{ from: 'Rahul Verma (Sales Manager, Pune)', to: 'Neha Kulkarni (Sales Manager, Mumbai)', what: 'Approvals and team view for Pune', start: iso(addDays(TODAY, 10)), end: iso(addDays(TODAY, 20)), reason: 'Planned leave', status: 'Scheduled' }];
  const DSR = [{ id: 'DSR-26-041', type: 'Access (copy of my data)', who: 'Anita Kulkarni', due: iso(addDays(TODAY, 4)), status: 'In progress', note: '' }, { id: 'DSR-26-042', type: 'Erasure', who: 'Sameer Joshi', due: iso(addDays(TODAY, 18)), status: 'Restricted', note: 'Active policy and statutory retention: marketing data erased; policy records kept' }, { id: 'DSR-26-043', type: 'Correction', who: 'Leela Iyer', due: iso(addDays(TODAY, -1)), status: 'Closed', note: 'Date of birth corrected with evidence' }];
  const ACCESS_REV = [{ q: 'Q3 2026', scope: 'West region users', reviewer: 'Anjali Mehta', users: 64, revoked: 3, status: 'Closed' }, { q: 'Q4 2026', scope: 'Finance users with payout rights', reviewer: 'CFO office', users: 9, revoked: 0, status: 'Open' }, { q: 'Q4 2026', scope: 'Configuration admins', reviewer: 'CISO', users: 4, revoked: 1, status: 'Open' }];
  const EXPORTS = [{ id: 'EXP-26-118', who: 'Anjali Mehta', what: 'West region policy list with mobile numbers', rows: 4210, status: 'Pending approval' }, { id: 'EXP-26-117', who: 'Arjun Gupta', what: 'November commission ledger', rows: 3120, status: 'Approved · watermarked' }];

  Object.assign(N, { OCC, PROT, PRP_SAMPLE, rateProperty, UNI_SEC, UNI_SAMPLE, rateUniversal, referralReasons, UW_AUTH, RULE_VER, COMM_VER, CUSTS, LEADS, REFERRALS, PAY_STATES, PAYINTENTS, RECON_EX,
    COMM_STATES, COMM, PAYOUTS, rateOf, CATALOGUE, CHANNELS: CH, AUTH_MATRIX, FLAGS, KPI_REG, DOCS, AI_ASSISTANTS, WORK, SERVICE, CLAIMS, DELEGATIONS, DSR, ACCESS_REV, EXPORTS });
})(window.NX);
