/* INSURE360 standalone — configurable rating, referral rules and finance seed data.
   INSURE360 is the system of record: motor and fleet rates, referral thresholds, underwriting authority,
   tax rates and receipt rules are configuration owned by the Configuration Admin (Configuration studio).
   Engines read N.CFG, which the app syncs from the published configuration version. Values are ILLUSTRATIVE. */
'use strict';
(function (N) {
  const { R, pick, between, TODAY, iso, addDays } = N;
  const H = 3600e3, NOW = Date.now();

  /* ---------------- default configuration (version 1) ---------------- */
  N.CFG_DEFAULT = {
    motor: {
      odDiscount: 55,
      dep: [[0.5, 5], [1, 15], [2, 20], [3, 30], [4, 40], [99, 50]],
      odA: [[3.127, 3.283, 3.440], [3.283, 3.447, 3.612], [3.362, 3.529, 3.698]],
      odB: [[3.039, 3.191, 3.343], [3.191, 3.351, 3.510], [3.267, 3.430, 3.594]],
      tp: { le1000: 2094, le1500: 3416, gt1500: 7897, ev: 2560 },
      ncb: [0, 20, 25, 35, 45, 50],
      addon: { zd: 0.30, ep: 0.10, rti: 0.12, cons: 399, rsa: 199, key: 299, zdMaxAge: 5, rtiMaxAge: 3 },
      cpa: 443, paPassPerSeat: 50, idvBand: 10
    },
    fleet: { slabs: [[10, 5], [25, 7.5], [50, 10]], exp: [[40, -10], [70, 0], [999, 15]], gcvRate: 1.751, gcvTp: [[7500, 16049], [12000, 27186], [99999, 44242]], twRate: 1.708, twTp: [[75, 538], [150, 714], [350, 1366], [9999, 2804]], zdRate: 0.20, referVehicles: 50, referLR: 70 },
    refer: { motorIdv: 2500000, motorAge: 10, healthAge: 65, healthSi: 5000000, gmsCr: 90, gmsLives: 1500, trvAge: 70, prpSi: 1000000000, fg: 2500000, moneyCarry: 1000000 },
    uwAuth: { MOT: { basis: 'premium', limit: 500000 }, FLT: { basis: 'premium', limit: 2500000 }, HLT: { basis: 'premium', limit: 300000 }, GMS: { basis: 'premium', limit: 2500000 }, TRV: { basis: 'premium', limit: 100000 }, PRP: { basis: 'si', limit: 1000000000 }, UNI: { basis: 'premium', limit: 500000 } },
    tax: { gst: 18, healthExempt: true, tds: 2, gstOnCommissionRcm: 18 },
    receipt: { prefix: 'RCPT-26-', modes: { UPI: true, Card: true, 'Net banking': true, NEFT: true, Cheque: true, Cash: true, 'Agent float': true }, cashLimit: 50000, chequeDays: 3, floatMin: 10000, quoteValidity: 15, bank: 'HDFC Bank collection a/c ••4471' },
    docs: { MOT: 'RC copy; previous policy; KYC', FLT: 'Vehicle schedule; 3-year claims experience; GSTIN; KYC of company', HLT: 'KYC; health declaration', GMS: 'Census; claims MIS; employer KYC', TRV: 'Passport; trip dates', PRP: 'Location schedule; risk inspection above ₹50 Cr', UNI: 'Shop details; stock statement' },
    claims: { opsLimit: 200000, lateDays: 7, earlyDays: 30, reservePct: 100, surveyAbove: 50000 },
    renewal: { days: [30, 15, 7] },
    book: { splitNew: { exit: 100, customer: 100, cover: 0 }, cutoffDays: 7, rhLimit: 25 },
    payout: { day1: 10, day2: 25, cutoffDays: 2, minAmount: 1000 },
    help: { sla: { Commission: 48, Payout: 24, Policy: 24, Quote: 24, Onboarding: 48, Technical: 8 }, riskPct: 25, reopenDays: 7 },
    leads: { firstContactMins: 60, reassignHours: 48, maxOpen: 25, rules: {
      R1: { name: 'Customer referral stays with the referring agent', prod: '*', source: 'Customer referral', city: '*', to: 'referrer' },
      R2: { name: 'Dealer motor leads go to dealer (MISP) agents in the branch', prod: 'MOT', source: 'Dealer (MISP)', city: '*', to: 'type:MISP (dealer)' },
      R3: { name: 'Web leads go to the least-loaded agent in the branch', prod: '*', source: 'Web lead', city: '*', to: 'branch' },
      R4: { name: 'Bulk uploads wait in the pool for the manager', prod: '*', source: 'Bulk upload', city: '*', to: 'pool' },
      R5: { name: 'Everything else goes to the least-loaded agent in the branch', prod: '*', source: '*', city: '*', to: 'branch' } } },
    offers: { maxPct: { MOT: 15, FLT: 5, HLT: 5, GMS: 3, TRV: 20 }, maxDays: 90 },
    service: { retainPct: 10, freeLookDays: 15, addPct: 18, sumPct: 12, removePct: 15 },
    gl: { 'Bank – collection account': '110100', 'Cheques in hand': '110300', 'Premium deposit (unallocated)': '230100', 'Premium receivable': '120100', 'Gross written premium': '410100', 'GST output payable': '240100', 'Agent float deposits': '230200', 'Commission expense': '510100', 'Commission payable': '250100', 'TDS payable (194D)': '240300', 'GST input credit (RCM)': '130100', 'GST payable under RCM': '240200', 'Refund payable': '230300', 'Bank charges': '540100', 'Claims incurred': '520100', 'Outstanding claims reserve': '260100' },
    templates: { quote: 'Namaste {name}! Your {product} quote {quote} is {premium}, valid till {valid}. Pay securely: {link}', renewal: 'Dear {name}, your {product} policy {policy} renews on {date}. Renewal premium {premium}. Your NCB of {ncb} is protected if you renew on time.', receipt: 'Received {amount} by {mode} against {ref}. Receipt {receipt}. Thank you.' }
  };
  N.CFG = JSON.parse(JSON.stringify(N.CFG_DEFAULT));
  const C = () => N.CFG;

  /* ---------------- motor (private car) ---------------- */
  N.depreciation = age => (C().motor.dep.find(d => age < d[0]) || [0, 50])[1];
  function odRate(zoneA, cc, age, fuel) { const band = fuel === 'Electric' ? 1 : cc <= 1000 ? 0 : cc <= 1500 ? 1 : 2; const ag = age < 5 ? 0 : age < 10 ? 1 : 2; return (zoneA ? C().motor.odA : C().motor.odB)[ag][band]; }
  function tpCar(cc, fuel) { const t = C().motor.tp; if (fuel === 'Electric') return t.ev; return cc <= 1000 ? t.le1000 : cc <= 1500 ? t.le1500 : t.gt1500; }
  function nextNcb(prev) { const l = C().motor.ncb; const i = l.indexOf(+prev); return i < 0 ? 0 : l[Math.min(i + 1, l.length - 1)]; }
  N.rateMotor = function (q) {
    const M = C().motor; const age = Math.max(0, TODAY.getFullYear() - (+q.regYear) + (TODAY.getMonth() / 12) - 0.5);
    const dep = N.depreciation(age); const zoneA = N.ZONE_A.includes(q.city);
    const idv = Math.round(q.exShowroom * (1 - dep / 100) * (1 + (+q.idvAdj || 0) / 100) / 100) * 100;
    const ncb = q.newVehicle ? 0 : (q.claimLastYear ? 0 : nextNcb(q.prevNcb));
    const L = []; let od = 0, tp = 0;
    if (q.cover !== 'TP') {
      const rate = odRate(zoneA, +q.cc, age, q.fuel); const basic = idv * rate / 100; const disc = basic * M.odDiscount / 100;
      const vol = +q.volDed === 2500 ? Math.min((basic - disc) * 0.2, 750) : +q.volDed === 5000 ? Math.min((basic - disc) * 0.25, 1500) : 0;
      const after = basic - disc - vol; const ncbAmt = after * ncb / 100;
      L.push(['Basic OD (' + rate.toFixed(3) + '% of IDV, zone ' + (zoneA ? 'A' : 'B') + ')', basic], ['Insurer OD discount ' + M.odDiscount + '%', -disc]);
      if (vol) L.push(['Voluntary deductible ₹' + (+q.volDed).toLocaleString('en-IN'), -vol]);
      if (ncbAmt) L.push(['No claim bonus ' + ncb + '%', -ncbAmt]);
      od = after - ncbAmt;
      const A = q.addons || {}, AR = M.addon; const add = [];
      if (A.zd && age <= AR.zdMaxAge) add.push(['Zero depreciation', idv * AR.zd / 100]);
      if (A.ep) add.push(['Engine protect', idv * AR.ep / 100]);
      if (A.rti && age <= AR.rtiMaxAge) add.push(['Return to invoice', idv * AR.rti / 100]);
      if (A.cons) add.push(['Consumables', AR.cons]); if (A.rsa) add.push(['Roadside assistance', AR.rsa]); if (A.key) add.push(['Key replacement', AR.key]);
      add.forEach(a => { L.push(['Add-on · ' + a[0], a[1]]); od += a[1]; });
    }
    if (q.cover !== 'SAOD') {
      const base = tpCar(+q.cc, q.fuel); L.push(['Third-party liability (IRDAI-notified rate)', base]); tp += base;
      if (q.cpa) { L.push(['Compulsory PA owner-driver (₹15 lakh)', M.cpa]); tp += M.cpa; }
      if (q.paPass) { const p = (+q.seats || 5) * M.paPassPerSeat; L.push(['PA unnamed passengers ₹1 lakh each', p]); tp += p; }
    }
    const net = od + tp; const gst = net * C().tax.gst / 100;
    return { lines: L, idv, dep, ncb, age, od, tp, net, gstLabel: 'GST ' + C().tax.gst + '%', gst, total: Math.round(net + gst), commission: od * 0.15 + tp * 0.025,
      notes: [age > M.addon.zdMaxAge && q.addons && q.addons.zd ? `Zero depreciation is offered only up to ${M.addon.zdMaxAge} years.` : null, age > M.addon.rtiMaxAge && q.addons && q.addons.rti ? `Return to invoice is offered only up to ${M.addon.rtiMaxAge} years.` : null, q.claimLastYear ? 'NCB reset to 0% because of a claim in the previous year.' : null].filter(Boolean) };
  };

  /* ---------------- motor fleet: vehicle-level schedule, per-vehicle cover ---------------- */
  N.fleetRow = v => { const [reg, cls, model, cap, yr, price, cover] = v; const F = C().fleet; const age = Math.max(0, TODAY.getFullYear() - yr); const idv = Math.round(price * (1 - N.depreciation(age) / 100) / 100) * 100;
    let rate, tp;
    if (cls === 'PC') { rate = odRate(true, cap, age, 'Petrol'); tp = tpCar(cap, 'Petrol'); }
    else if (cls === 'GCV') { rate = F.gcvRate; tp = (F.gcvTp.find(b => cap <= b[0]) || F.gcvTp[F.gcvTp.length - 1])[1]; }
    else { rate = F.twRate; tp = (F.twTp.find(b => cap <= b[0]) || F.twTp[F.twTp.length - 1])[1]; }
    const tpOnly = cover === 'TP'; const od = tpOnly ? 0 : idv * rate / 100 * (1 - C().motor.odDiscount / 100);
    return { reg, cls, model, cap, yr, age, idv: tpOnly ? 0 : idv, od, tp, cover: tpOnly ? 'TP' : 'COMP' }; };
  N.rateFleet = function (q) {
    const F = C().fleet; const rows = q.vehicles.map(N.fleetRow); const n = rows.length;
    const slab = F.slabs.filter(s => n >= s[0]).pop(); const fleetDisc = slab ? slab[1] : 0;
    const lr = +q.lossRatio; const exp = (F.exp.find(b => lr < b[0]) || F.exp[F.exp.length - 1])[1];
    const odSum = rows.reduce((s, r) => s + r.od, 0), tpSum = rows.reduce((s, r) => s + r.tp, 0);
    const fd = odSum * fleetDisc / 100; const ex = (odSum - fd) * exp / 100;
    const addOn = q.zd ? rows.filter(r => r.cls !== 'TW' && r.cover === 'COMP').reduce((s, r) => s + r.idv * F.zdRate / 100, 0) : 0;
    const od = odSum - fd + ex + addOn; const net = od + tpSum; const gst = net * C().tax.gst / 100;
    const comp = rows.filter(r => r.cover === 'COMP').length;
    const L = [['Own damage, ' + comp + ' of ' + n + ' vehicles comprehensive', odSum], ['Fleet discount ' + fleetDisc + '% (' + n + ' vehicles)', -fd]];
    if (ex) L.push(['Claims experience ' + (exp > 0 ? 'loading +' : 'discount ') + exp + '% (loss ratio ' + lr + '%)', ex]);
    if (addOn) L.push(['Add-on · zero depreciation (cars and goods carriers)', addOn]);
    L.push(['Third-party liability, ' + n + ' vehicles (IRDAI-notified rates)', tpSum]);
    return { rows, lines: L, od, tp: tpSum, net, gstLabel: 'GST ' + C().tax.gst + '%', gst, total: Math.round(net + gst), commission: od * 0.10 + tpSum * 0.025, notes: n < F.slabs[0][0] ? [`Fleet discount starts at ${F.slabs[0][0]} vehicles.`] : [] };
  };

  /* ---------------- tax wrapper for other engines ---------------- */
  ['rateHealth', 'rateGms', 'rateTravel', 'rateProperty', 'rateUniversal'].forEach(k => { const f = N[k]; N[k] = q => { const r = f(q); if (k === 'rateHealth' && !C().tax.healthExempt) { r.gst = r.net * C().tax.gst / 100; r.gstLabel = 'GST ' + C().tax.gst + '%'; } else if (r.gst) { r.gst = r.net * C().tax.gst / 100; r.gstLabel = r.gstLabel.replace(/\d+%/, C().tax.gst + '%'); } r.total = Math.round(r.net + r.gst); return r; }; });

  /* ---------------- referral rules from configuration ---------------- */
  N.referralReasons = function (prod, inp, res) {
    const T = C().refer, r = [];
    if (prod === 'MOT') { if (res.idv > T.motorIdv) r.push(`IDV above ₹${(T.motorIdv / 1e5).toFixed(0)} lakh`); if (res.age > T.motorAge) r.push(`Vehicle older than ${T.motorAge} years`); if (Math.abs(+inp.idvAdj || 0) > C().motor.idvBand) r.push(`IDV adjustment outside ±${C().motor.idvBand}%`); }
    if (prod === 'FLT') { if (inp.vehicles.length >= C().fleet.referVehicles) r.push(`Fleet of ${C().fleet.referVehicles} or more vehicles`); if (+inp.lossRatio > C().fleet.referLR) r.push(`Claims ratio ${inp.lossRatio}% above ${C().fleet.referLR}%`); }
    if (prod === 'HLT') { const old = inp.members.filter(m => +m.age > T.healthAge); if (old.length) r.push(`Member aged ${old.map(m => m.age).join(', ')}: medical underwriting`); if (+inp.si >= T.healthSi) r.push(`Sum insured ₹${(T.healthSi / 1e5).toFixed(0)} lakh or more`); }
    if (prod === 'GMS') { if (+inp.claimsRatio > T.gmsCr) r.push(`Claims ratio ${inp.claimsRatio}% above ${T.gmsCr}%`); if (res.lives > T.gmsLives) r.push(`More than ${T.gmsLives.toLocaleString('en-IN')} lives`); }
    if (prod === 'TRV') { const old = inp.travellers.filter(t => +t.age > T.trvAge); if (old.length) r.push(`Traveller aged ${old.map(t => t.age).join(', ')}`); }
    if (prod === 'PRP') { (res.refer || []).filter(x => !/branch authority/.test(x)).forEach(x => r.push(x)); if (res.si > T.prpSi) r.push(`Total sum insured ₹${(res.si / 1e7).toFixed(0)} Cr is above ₹${(T.prpSi / 1e7).toFixed(0)} Cr`); }
    if (prod === 'UNI') r.push(...(res.refer || []));
    return r;
  };

  /* ---------------- motor portfolio (book of business, illustrative) ---------------- */
  const SEG = [['Private car', 0.55], ['Two-wheeler', 0.25], ['Goods carrier', 0.12], ['Taxi / PCV', 0.05], ['Misc. (tractor, special)', 0.03]];
  const MAKES = { 'Private car': ['Maruti Suzuki', 'Hyundai', 'Tata', 'Mahindra', 'Toyota', 'Kia', 'Honda'], 'Two-wheeler': ['Hero', 'Honda', 'TVS', 'Bajaj', 'Royal Enfield'], 'Goods carrier': ['Tata', 'Ashok Leyland', 'Eicher', 'Mahindra'], 'Taxi / PCV': ['Maruti Suzuki', 'Toyota', 'Hyundai'], 'Misc. (tractor, special)': ['Mahindra', 'Sonalika', 'John Deere'] };
  const segOf = () => { let x = R(); for (const [s, p] of SEG) { if (x < p) return s; x -= p; } return SEG[0][0]; };
  const BOOK = []; const fleets = ['Acme Logistics Pvt Ltd', 'Sahyadri Textiles Ltd', 'Deccan Freight Carriers', 'Konkan Cabs LLP', 'Vidarbha Agro Movers', 'Northline Couriers'];
  for (let i = 0; i < 480; i++) {
    const rg = pick(N.REGIONS); const br = pick(rg.branches); const seg = segOf(); const age = Math.min(15, Math.floor(R() * R() * 16)); const cover = age > 10 ? (R() > 0.4 ? 'Liability only' : 'Comprehensive') : seg === 'Two-wheeler' ? (R() > 0.55 ? 'Liability only' : 'Comprehensive') : R() > 0.88 ? 'Stand-alone OD' : 'Comprehensive';
    const base = { 'Private car': 14000, 'Two-wheeler': 1900, 'Goods carrier': 32000, 'Taxi / PCV': 21000, 'Misc. (tractor, special)': 9000 }[seg];
    const prem = Math.round(base * (0.55 + R() * 0.9) * (cover === 'Liability only' ? 0.35 : 1));
    const claims = R() < ({ 'Private car': 0.16, 'Two-wheeler': 0.06, 'Goods carrier': 0.28, 'Taxi / PCV': 0.3, 'Misc. (tractor, special)': 0.12 }[seg]) ? Math.round(prem * (0.8 + R() * 3.2)) : 0;
    const fleet = (seg === 'Goods carrier' || seg === 'Taxi / PCV') && R() > 0.45 ? fleets[i % fleets.length] : null;
    BOOK.push({ id: 'MB-' + (10000 + i), region: rg.id, branch: br, agent: br === 'Pune' && i % 3 === 0 ? 'AG-W-PUN-0412' : 'other', seg, make: pick(MAKES[seg]), age, cover, ncb: cover === 'Liability only' ? null : pick([0, 20, 25, 35, 45, 50]), zd: cover !== 'Liability only' && age <= 5 && R() > 0.35, premium: prem, claims, fleet, renew: iso(addDays(TODAY, between(-20, 345))) });
  }
  N.MOTOR_BOOK = BOOK;
  N.FLEET_ACCOUNTS = fleets.map((f, i) => { const v = BOOK.filter(b => b.fleet === f); return { name: f, vehicles: v.length * 4 + 6, premium: v.reduce((s, b) => s + b.premium, 0) * 4 + 120000, claims: v.reduce((s, b) => s + b.claims, 0) * 4, renew: iso(addDays(TODAY, [24, 61, 95, 140, 12, 210][i])), branch: ['Pune', 'Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Delhi'][i] }; });

  /* ---------------- receipts, bank statement, gateway settlement ---------------- */
  const RCPT = []; let seq = 4500;
  N.POLICIES.forEach((p, i) => {
    const mode = p.mode === 'Float' ? 'Agent float' : p.mode === 'Cheque' ? 'Cheque' : p.mode === 'Card' ? 'Card' : p.mode === 'UPI' ? 'UPI' : 'Net banking';
    const status = p.payStatus === 'Received' ? 'Realised' : p.payStatus === 'Cheque in clearing' ? 'Pending realisation' : null; if (!status) return;
    RCPT.push({ no: 'RCPT-26-' + String(++seq).padStart(8, '0'), at: new Date(p.start).getTime() - 86400e3, payer: p.customer, agent: 'AG-W-PUN-0412', mode, instr: mode === 'Cheque' ? 'CHQ ' + between(100000, 999999) + ' · SBI' : mode === 'Agent float' ? 'FL-AG-0412' : 'UTR' + between(1e9, 9e9), amount: p.premium, alloc: [{ to: p.no, amt: p.premium }], status, bank: 'HDFC Bank collection a/c ••4471', by: 'System' });
  });
  RCPT.push({ no: 'RCPT-26-' + String(++seq).padStart(8, '0'), at: NOW - 30 * H, payer: 'Acme Logistics Pvt Ltd', agent: 'AG-W-PUN-0412', mode: 'NEFT', instr: 'UTR4410298831', amount: 412000, alloc: [], status: 'Realised', bank: 'HDFC Bank collection a/c ••4471', by: 'Arjun Gupta', note: 'Fleet renewal advance; not yet allocated' });
  RCPT.push({ no: 'RCPT-26-' + String(++seq).padStart(8, '0'), at: NOW - 50 * H, payer: 'Gautam Bhosale', agent: 'AG-W-PUN-0412', mode: 'Cash', instr: 'Branch cash · Pune', amount: 18500, alloc: [], status: 'Realised', bank: 'HDFC Bank collection a/c ••4471', by: 'Sunita Rao', note: 'Health renewal; awaiting allocation' });
  N.RECEIPTS = RCPT;
  const BANK = [];
  RCPT.filter(r => r.status === 'Realised' && r.mode !== 'Agent float').forEach((r, i) => { if (i % 7 === 3) return; BANK.push({ id: 'BS-' + (7000 + i), date: r.at + (r.mode === 'Cheque' ? 3 : r.mode === 'Card' ? 1 : 0) * 86400e3, narr: (r.mode === 'Card' || r.mode === 'UPI' ? 'RAZORPAY SETTLEMENT ' : r.mode + ' ') + (r.instr || ''), ref: r.instr, amount: i % 11 === 5 ? r.amount - 200 : r.amount, type: 'Cr' }); });
  BANK.push({ id: 'BS-7901', date: NOW - 26 * H, narr: 'NEFT DEECAN FREIGHT CARRIERS FLEET PREM', ref: 'UTR4419920017', amount: 236400, type: 'Cr' });
  BANK.push({ id: 'BS-7902', date: NOW - 70 * H, narr: 'IMPS 9822XXXX10 PREMIUM', ref: 'IMPS6620019', amount: 9870, type: 'Cr' });
  BANK.push({ id: 'BS-7903', date: NOW - 10 * H, narr: 'BANK CHARGES COLLECTION A/C NOV', ref: 'CHG-1126', amount: 1180, type: 'Dr' });
  N.BANK = BANK;
  N.SETTLEMENTS = [0, 1, 2, 3, 4].map(i => { const gross = between(180000, 620000); const mdr = Math.round(gross * 0.018); const g = Math.round(mdr * 0.18); return { id: 'SETL-26-' + (3300 + i), date: iso(addDays(TODAY, -i - 1)), txns: between(14, 52), gross, mdr, gstOnMdr: g, net: gross - mdr - g, received: i === 2 ? gross - mdr - g - 2310 : gross - mdr - g }; });
})(window.NX);
