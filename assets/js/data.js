/* RentWyse click-through demo — deterministic synthetic seed data */
(function () {
  'use strict';

  const FIRST = ['Achieng', 'Brian', 'Cynthia', 'Daniel', 'Esther', 'Faith', 'George', 'Hannah', 'Isaac', 'Joy', 'Kevin', 'Linet', 'Michael', 'Nancy', 'Oscar', 'Purity', 'Samuel', 'Teresa', 'Victor', 'Winnie', 'Alex', 'Brenda', 'Collins', 'Diana', 'Eric', 'Florence', 'Gitau', 'Halima', 'Ian', 'Jane', 'Kariuki', 'Lydia', 'Moses', 'Njeri', 'Peter', 'Rose', 'Simon', 'Tabitha', 'Uwimana', 'Wesley'];
  const LAST = ['Wanjiku', 'Mwangi', 'Otieno', 'Kariuki', 'Njoroge', 'Atieno', 'Mutua', 'Kilonzo', 'Wambua', 'Achieng', 'Ochieng', 'Njeri', 'Mwenda', 'Odhiambo', 'Chebet', 'Kimani', 'Onyango', 'Wafula', 'Mutiso', 'Kiptoo', 'Nyambura', 'Maina', 'Omondi', 'Karanja', 'Muthoni', 'Barasa', 'Gichuki', 'Wairimu', 'Njoki', 'Musyoka'];

  function personName(idx) {
    const f = FIRST[(idx * 7 + 3) % FIRST.length];
    const l = LAST[(idx * 11 + 5) % LAST.length];
    return f + ' ' + l;
  }
  function synthPhone(idx) {
    return '0700 000 ' + String(101 + (idx % 880)).padStart(3, '0');
  }
  function tl(label, at, note, actor) {
    return { label: label, at: at, note: note || '', actor: actor || 'System' };
  }

  function build() {
    /* ------------------------------------------------------------------ */
    /* Properties                                                         */
    /* ------------------------------------------------------------------ */
    const properties = [
      { id: 'kilimani', name: 'Kilimani Heights', short: 'Kilimani Heights', model: 'client', ownerId: 'grace', ownerName: 'Grace Kimani', location: 'Kilimani, Nairobi', unitsTotal: 48, typeLabel: 'Mixed 1 & 2-bedroom apartments', vacant: 3, vacantCost: 163000, manager: 'Ruth Njeri', accent: '#1a3d2b' },
      { id: 'ruiru', name: 'Ruiru Gardens', short: 'Ruiru Gardens', model: 'client', ownerId: 'samuel', ownerName: 'Samuel Njoroge', location: 'Ruiru, Kiambu', unitsTotal: 18, typeLabel: 'One-bedroom apartments', vacant: 1, vacantCost: 41000, manager: 'Ruth Njeri', accent: '#2f6b47' },
      { id: 'riverside', name: 'Riverside Villas', short: 'Riverside Villas', model: 'client', ownerId: 'david', ownerName: 'David Mwangi', location: 'Riverside, Nairobi', unitsTotal: 9, typeLabel: 'Two-bedroom garden apartments', vacant: 1, vacantCost: 30000, manager: 'Ruth Njeri', accent: '#3d7a58' },
      { id: 'kileleshwa', name: 'Kileleshwa Suites', short: 'Kileleshwa Suites', model: 'client', ownerId: 'david', ownerName: 'David Mwangi', location: 'Kileleshwa, Nairobi', unitsTotal: 7, typeLabel: 'One & two-bedroom apartments', vacant: 1, vacantCost: 24000, manager: 'Ruth Njeri', accent: '#8a6d24' },
      { id: 'lavington', name: 'Lavington Mews', short: 'Lavington Mews', model: 'client', ownerId: 'david', ownerName: 'David Mwangi', location: 'Lavington, Nairobi', unitsTotal: 6, typeLabel: 'One-bedroom apartments', vacant: 1, vacantCost: 18000, manager: 'Ruth Njeri', accent: '#557a63' },
      { id: 'westlands', name: 'Westlands Court', short: 'Westlands Court', model: 'owned', ownerId: 'brian', ownerName: 'Westlands Court Ltd (Brian Otieno)', location: 'Westlands, Nairobi', unitsTotal: 62, typeLabel: 'Premium 1, 2 & 3-bedroom apartments', vacant: 4, vacantCost: 338000, manager: 'Brian Otieno', accent: '#0f2419' },
      { id: 'estate', name: 'Mwangaza Court Estate', short: 'Mwangaza Court', model: 'estate', ownerId: 'estate', ownerName: 'Mwangaza Court Estate (96 sold homes)', location: 'Kiambu Road, Kiambu', unitsTotal: 96, typeLabel: '96 sold homes · common property', vacant: 0, vacantCost: 0, manager: 'Estate committee', accent: '#c9a84c' }
    ];
    const propMap = {};
    properties.forEach(function (p) { propMap[p.id] = p; });

    /* ------------------------------------------------------------------ */
    /* Units                                                              */
    /* ------------------------------------------------------------------ */
    const units = [];
    let gi = 0;
    function defaultUtilities(propId, idx) {
      if (propId === 'kilimani') return 2600 + (idx % 4) * 200;
      if (propId === 'ruiru') return 1800 + (idx % 3) * 150;
      if (propId === 'westlands') return 4200 + (idx % 4) * 350;
      if (propId === 'riverside') return 2600 + (idx % 3) * 300;
      if (propId === 'kileleshwa') return 2800 + (idx % 3) * 250;
      return 2400 + (idx % 3) * 200;
    }
    function addUnit(propId, label, type, rent, opts) {
      opts = opts || {};
      const idx = gi++;
      const occupied = opts.occupied !== false;
      const unit = {
        id: propId + '-' + label,
        propertyId: propId,
        label: label,
        type: type,
        beds: type === '3BR' ? 3 : type === '2BR' ? 2 : 1,
        rent: rent,
        utilities: opts.utilities !== undefined ? opts.utilities : defaultUtilities(propId, idx),
        status: occupied ? 'occupied' : 'vacant',
        tenantName: occupied ? personName(idx) : null,
        tenantPhone: occupied ? synthPhone(idx) : null,
        tenantType: 'Individual',
        leaseStart: '2025-06-01',
        leaseEnd: '2026-08-31',
        deposit: rent,
        arrears: 0,
        vacantDays: occupied ? 0 : 0,
        risk: null,
        renewalDue: false,
        _idx: idx
      };
      units.push(unit);
      return unit;
    }
    function unit(id) {
      const u = units.find(function (x) { return x.id === id; });
      if (!u) throw new Error('Seed unit not found: ' + id);
      return u;
    }
    function patch(id, p) { Object.assign(unit(id), p); }
    function makeVacant(id, days) {
      Object.assign(unit(id), { status: 'vacant', tenantName: null, tenantPhone: null, tenantType: 'Individual', arrears: 0, vacantDays: days, leaseStart: null, leaseEnd: null, deposit: 0 });
    }

    // Kilimani Heights — 48 units
    for (let i = 0; i < 12; i++) addUnit('kilimani', 'A-' + (101 + i), '1BR', 44000 + (i % 5) * 1000);
    for (let i = 0; i < 18; i++) addUnit('kilimani', 'B-' + (201 + i), '2BR', 54000 + (i % 5) * 2000);
    for (let i = 0; i < 18; i++) addUnit('kilimani', 'C-' + (101 + i), '1BR', 46000 + (i % 3) * 1500);

    // Ruiru Gardens — 18 units
    for (let i = 0; i < 18; i++) addUnit('ruiru', 'R-' + String(i + 1).padStart(2, '0'), '1BR', 41000 + (i % 6) * 1000);

    // David Mwangi's three properties — 22 units
    const rivRents = [43000, 41000, 40000, 42000, 39000, 44000, 38000, 43000, 30000];
    for (let i = 0; i < 9; i++) addUnit('riverside', 'R-' + String(i + 1).padStart(2, '0'), '2BR', rivRents[i]);
    const kilRents = [46000, 45000, 48000, 24000, 59000, 47000, 45000];
    const kilTypes = ['2BR', '2BR', '2BR', '1BR', '2BR', '2BR', '2BR'];
    for (let i = 0; i < 7; i++) addUnit('kileleshwa', 'K-' + String(i + 1).padStart(2, '0'), kilTypes[i], kilRents[i]);
    const lavRents = [38000, 41000, 39000, 42000, 40000, 18000];
    for (let i = 0; i < 6; i++) addUnit('lavington', 'L-' + String(i + 1).padStart(2, '0'), '1BR', lavRents[i]);

    // Westlands Court — 62 owned units
    for (let i = 0; i < 12; i++) addUnit('westlands', 'W-' + String(i + 1).padStart(2, '0'), '1BR', 78000 + (i % 3) * 2000);
    for (let i = 12; i < 44; i++) addUnit('westlands', 'W-' + String(i + 1).padStart(2, '0'), '2BR', 102000 + (i % 5) * 2500);
    for (let i = 44; i < 62; i++) addUnit('westlands', 'W-' + String(i + 1).padStart(2, '0'), '3BR', 125000 + (i % 4) * 4000);

    // Vacancies
    makeVacant('kilimani-A-108', 19);
    makeVacant('kilimani-B-216', 41);
    makeVacant('kilimani-C-115', 12);
    makeVacant('ruiru-R-18', 27);
    makeVacant('riverside-R-09', 34);
    makeVacant('kileleshwa-K-04', 21);
    makeVacant('lavington-L-06', 18);
    makeVacant('westlands-W-08', 16);
    makeVacant('westlands-W-19', 29);
    makeVacant('westlands-W-37', 44);
    makeVacant('westlands-W-54', 23);

    // Named tenants and unit-level facts
    patch('kilimani-B-204', { tenantName: 'Amina Wanjiku', tenantPhone: '0712 345 678', rent: 55000, type: '2BR', beds: 2, utilities: 3200, leaseStart: '2025-05-01', leaseEnd: '2026-04-30', deposit: 55000, renewalDue: true });
    patch('kilimani-B-208', { tenantName: 'Mary Wanjiru', tenantPhone: '0722 000 133', rent: 62500, utilities: 0, type: '2BR', beds: 2, leaseStart: '2025-09-01', leaseEnd: '2026-08-31', deposit: 62500 });
    patch('kilimani-A-103', { tenantName: 'Peter Mwangi', tenantPhone: '0722 000 114', rent: 44800, utilities: 0 });
    patch('kilimani-B-209', { tenantName: 'James Wambua', tenantPhone: '0790 111 222', rent: 52000, utilities: 0, type: '2BR', beds: 2 });
    patch('kilimani-A-106', { tenantName: 'Sarah Mwangi', tenantPhone: '0733 000 889', rent: 47500, utilities: 0, leaseStart: '2025-05-01', leaseEnd: '2026-04-30', renewalDue: true });
    patch('kilimani-A-101', { tenantName: 'Grace Mutua', tenantPhone: '0700 000 201', rent: 46000, utilities: 0 });
    patch('kilimani-C-108', { tenantName: 'Kevin Ochieng', tenantPhone: '0700 000 108', rent: 48000, utilities: 2600, leaseEnd: '2026-09-30', arrears: 30600 });
    patch('kilimani-A-112', { tenantName: 'Faith Njoki', tenantPhone: '0722 000 128', rent: 48000, utilities: 0 });
    patch('kilimani-B-206', { tenantName: 'Lucy Atieno', tenantPhone: '0700 000 206', rent: 56000 });
    patch('kilimani-A-110', { tenantName: 'Mark Kiptoo', tenantPhone: '0700 000 110', rent: 45500 });
    patch('kilimani-C-104', { tenantName: 'Cynthia Mutheu', tenantPhone: '0700 000 204', rent: 47000, leaseStart: '2025-07-01', leaseEnd: '2026-06-30' });
    patch('ruiru-R-07', { tenantName: 'Naliaka Ventures Ltd', tenantType: 'Corporate', tenantPhone: '0700 000 307', rent: 43500, utilities: 0 });
    patch('ruiru-R-12', { tenantName: 'Mercy Wairimu', tenantPhone: '0700 000 312', rent: 46000, utilities: 2100 });
    patch('riverside-R-03', { tenantName: 'Cynthia Waithera', tenantPhone: '0700 000 403', risk: { level: 'Low', label: 'Watch', reasons: ['2 late payments in the last 6 months', 'Now current — balance cleared on 1 March'], arrears: 0 } });
    patch('riverside-R-04', { tenantName: 'Pauline Wanjiru', tenantPhone: '0700 000 404', leaseEnd: '2026-05-31' });
    patch('riverside-R-07', { tenantName: 'Daniel Kilonzo', tenantPhone: '0700 000 407', rent: 38000, arrears: 38500, risk: { level: 'Medium', label: 'Monitor', reasons: ['Partial payment received on 27 February', 'Late in 3 of the last 6 months'], arrears: 38500 } });
    patch('kileleshwa-K-03', { tenantName: 'Mercy Achieng', tenantPhone: '0700 000 503', rent: 48000, arrears: 32500, risk: { level: 'High', label: 'Act now', reasons: ['Paid late in 4 of the last 6 months', '2 broken payment promises', '31–60 days past due'], arrears: 32500 } });
    patch('kileleshwa-K-05', { tenantName: 'Hillside Designs Ltd', tenantType: 'Corporate', tenantPhone: '0700 000 505', rent: 59000, utilities: 0, leaseStart: '2025-08-01', leaseEnd: '2026-07-31' });
    patch('kileleshwa-K-06', { tenantName: 'Samuel Njoroge', tenantPhone: '0700 000 506', rent: 47000, arrears: 14000, leaseEnd: '2026-05-31', risk: { level: 'High', label: 'Act now', reasons: ['68 days past due', 'No active payment plan', 'No payment received in February'], arrears: 14000 } });
    patch('lavington-L-02', { tenantName: 'Beatrice Nyambura', tenantPhone: '0700 000 602', rent: 41000, arrears: 26400, risk: { level: 'Medium', label: 'Monitor', reasons: ['First late payment in 9 months', 'Notified management of a short-term hardship'], arrears: 26400 } });
    patch('westlands-W-12', { tenantName: 'Paul Onyango', tenantPhone: '0700 000 712' });
    patch('westlands-W-22', { tenantName: 'Njeri Kamau', tenantPhone: '0700 000 722' });
    patch('westlands-W-31', { tenantName: 'Achieng Odhiambo', tenantPhone: '0700 000 731' });

    const unitMap = {};
    units.forEach(function (u) { unitMap[u.id] = u; });

    /* ------------------------------------------------------------------ */
    /* Invoices + payments                                                */
    /* ------------------------------------------------------------------ */
    const invoices = [];
    const payments = [];
    function invoiceLines(rent, utilities, opts) {
      opts = opts || {};
      const lines = [{ desc: 'Rent — ' + (opts.type || 'unit'), amount: rent }];
      if (utilities > 0) {
        if (opts.splitUtilities) {
          lines.push({ desc: 'Water recovery', amount: opts.splitUtilities[0] });
          lines.push({ desc: 'Electricity recovery', amount: opts.splitUtilities[1] });
          lines.push({ desc: 'Common-area utilities', amount: opts.splitUtilities[2] });
        } else {
          lines.push({ desc: 'Utilities recovery (water & electricity)', amount: utilities });
        }
      }
      return lines;
    }
    function addInvoice(o) {
      const total = o.total !== undefined ? o.total : o.lines.reduce(function (s, l) { return s + l.amount; }, 0);
      const rec = Object.assign({
        id: '', unitId: '', propertyId: '', tenantName: '', period: 'March 2026', issueDate: '2026-02-25', dueDate: '2026-03-05',
        lines: [], total: total, paid: 0, credit: 0, status: 'pending', penalty: null, reminderSent: false, notes: '', paidDate: null, source: 'rent-run'
      }, o);
      rec.total = total;
      rec.propertyId = unitMap[rec.unitId].propertyId;
      rec.tenantName = o.tenantName || unitMap[rec.unitId].tenantName;
      invoices.push(rec);
      return rec;
    }
    function addPayment(o) {
      const p = Object.assign({ id: '', ref: '', receiptNo: '', date: '2026-03-01', payer: '', phone: '', unitId: '', propertyId: '', invoiceId: '', amount: 0, method: 'M-Pesa', status: 'matched', source: 'M-Pesa feed', reconciledBy: 'Auto-match', reconciledAt: '', note: '', simulated: false }, o);
      if (!p.propertyId && p.unitId) p.propertyId = unitMap[p.unitId].propertyId;
      payments.push(p);
      return p;
    }

    // Amina Wanjiku — B-204
    const linesAmina = invoiceLines(55000, 3200, { type: '2BR', splitUtilities: [1250, 1650, 300] });
    addInvoice({ id: 'INV-2026-0304', unitId: 'kilimani-B-204', lines: linesAmina, status: 'pending', notes: 'Rent and utility recoveries for March 2026.' });
    addInvoice({ id: 'INV-2026-0203', unitId: 'kilimani-B-204', period: 'February 2026', issueDate: '2026-01-25', dueDate: '2026-02-05', lines: linesAmina, paid: 58200, status: 'paid', paidDate: '2026-02-04' });
    addPayment({ id: 'p-feb-amina', ref: 'MPE-FEB-204', receiptNo: 'RCT-88412', date: '2026-02-04', payer: 'Amina Wanjiku', phone: '0712 345 678', unitId: 'kilimani-B-204', invoiceId: 'INV-2026-0203', amount: 58200, method: 'M-Pesa', reconciledBy: 'Auto-match', reconciledAt: '2026-02-04T10:12:00' });

    // C-108 Kevin Ochieng — overdue February invoice with lease penalty pending posting
    const linesC108 = invoiceLines(48000, 2600, { type: '2BR' });
    addInvoice({
      id: 'INV-2026-0207', unitId: 'kilimani-C-108', period: 'February 2026', issueDate: '2026-01-27', dueDate: '2026-02-05', lines: linesC108, paid: 20000, status: 'overdue',
      penalty: { type: 'Percentage of outstanding rent', rate: 5, frequency: 'Once per month after grace', max: 5000, graceDays: 5, source: 'Lease clause 4.2 — Late payment', accrued: 2400, status: 'Pending posting', computedOn: '2026-02-11' },
      notes: 'Partial payment received. Accrued penalty is pending manager review and has not been posted to the ledger.'
    });
    addInvoice({ id: 'INV-2026-0318', unitId: 'kilimani-C-108', lines: linesC108, status: 'pending' });
    addPayment({ id: 'p-c108-partial', ref: 'EQT-4471120', receiptNo: 'RCT-88401', date: '2026-02-10', payer: 'Kevin Ochieng', phone: '0700 000 108', unitId: 'kilimani-C-108', invoiceId: 'INV-2026-0207', amount: 20000, method: 'Bank transfer', source: 'Bank feed', reconciledBy: 'Auto-match', reconciledAt: '2026-02-10T14:05:00', note: 'Partial payment. Balance KES 30,600 remains before any penalty.' });

    // A-112 Faith Njoki — overpayment
    addInvoice({ id: 'INV-2026-0305', unitId: 'kilimani-A-112', lines: invoiceLines(48000, 0, { type: '1BR' }), paid: 50000, credit: 2000, status: 'paid', paidDate: '2026-03-01', notes: 'Payer remitted KES 50,000. Overpayment of KES 2,000 held as tenant credit.' });
    addPayment({ id: 'p-a112', ref: 'MPE-7QK4R0', receiptNo: 'RCT-88496', date: '2026-03-01', payer: 'Faith Njoki', phone: '0722 000 128', unitId: 'kilimani-A-112', invoiceId: 'INV-2026-0305', amount: 50000, method: 'M-Pesa', reconciledBy: 'Auto-match', reconciledAt: '2026-03-01T08:55:00', note: 'Overpayment KES 2,000 carried as tenant credit.' });

    // B-208 Mary Wanjiru — auto-matched and accepted
    addInvoice({ id: 'INV-2026-0306', unitId: 'kilimani-B-208', lines: invoiceLines(62500, 0, { type: '2BR' }), paid: 62500, status: 'paid', paidDate: '2026-03-01' });
    addPayment({ id: 'p-auto-b301', ref: 'MPE-7QK4R1', receiptNo: 'RCT-88501', date: '2026-03-01', payer: 'Mary Wanjiru', phone: '0722 000 133', unitId: 'kilimani-B-208', invoiceId: 'INV-2026-0306', amount: 62500, method: 'M-Pesa', reconciledBy: 'Auto-match (accepted)', reconciledAt: '2026-03-01T10:00:00' });

    // Invoices that are targets for automatic and manual matching
    addInvoice({ id: 'INV-2026-0310', unitId: 'kilimani-A-103', lines: invoiceLines(44800, 0, { type: '1BR' }), status: 'pending' });
    addInvoice({ id: 'INV-2026-0309', unitId: 'kilimani-B-209', lines: invoiceLines(52000, 0, { type: '2BR' }), status: 'pending' });
    addInvoice({ id: 'INV-2026-0312', unitId: 'kilimani-A-106', lines: invoiceLines(47500, 0, { type: '1BR' }), status: 'pending' });
    addInvoice({ id: 'INV-2026-0302', unitId: 'kilimani-A-101', lines: invoiceLines(46000, 0, { type: '1BR' }), status: 'pending' });
    addInvoice({ id: 'INV-2026-0311', unitId: 'ruiru-R-07', lines: invoiceLines(43500, 0, { type: '1BR' }), status: 'pending', notes: 'Corporate lease — utilities billed separately to the company account.' });
    addInvoice({ id: 'INV-2026-0315', unitId: 'kileleshwa-K-05', lines: invoiceLines(59000, 0, { type: '2BR' }), status: 'pending', notes: 'Corporate lease — utilities billed separately.' });

    // Draft invoices awaiting issue (rent run)
    function addDraft(id, unitId) {
      const u = unitMap[unitId];
      addInvoice({ id: id, unitId: unitId, issueDate: null, lines: invoiceLines(u.rent, u.utilities, { type: u.type }), status: 'draft', source: 'rent-run', notes: 'Draft generated from lease terms. Awaiting review and issue.' });
    }
    addDraft('INV-2026-0320', 'kilimani-C-104');
    addDraft('INV-2026-0321', 'ruiru-R-12');
    addDraft('INV-2026-0322', 'kileleshwa-K-02');
    addDraft('INV-2026-0323', 'riverside-R-05');

    const explicitUnits = new Set(['kilimani-B-204', 'kilimani-C-108', 'kilimani-A-112', 'kilimani-B-208', 'kilimani-A-103', 'kilimani-B-209', 'kilimani-A-106', 'kilimani-A-101', 'ruiru-R-07', 'kileleshwa-K-05', 'kilimani-C-104', 'ruiru-R-12', 'kileleshwa-K-02', 'riverside-R-05']);
    let invSeq = 4100;
    let paySeq = 0;
    units.forEach(function (u, idx) {
      if (u.status !== 'occupied' || explicitUnits.has(u.id)) return;
      const total = u.rent + u.utilities;
      const prop = propMap[u.propertyId];
      const owned = prop.model === 'owned';
      let status = 'paid';
      let paid = total;
      if (owned) {
        if (idx % 11 === 3) { status = 'pending'; paid = 0; }
        else if (idx % 17 === 5) { status = 'partial'; paid = Math.round(total * 0.55 / 100) * 100; }
      } else {
        if (idx % 8 === 2) { status = 'pending'; paid = 0; }
        else if (idx % 13 === 5) { status = 'partial'; paid = Math.round(total * 0.6 / 100) * 100; }
      }
      const invId = 'INV-2026-' + (invSeq++);
      const paidDate = status === 'paid' ? (idx % 3 === 0 ? '2026-02-27' : '2026-03-01') : (status === 'partial' ? '2026-03-01' : null);
      addInvoice({ id: invId, unitId: u.id, lines: invoiceLines(u.rent, u.utilities, { type: u.type }), paid: paid, status: status, paidDate: paidDate, reminderSent: status === 'pending' && idx % 16 === 2 });
      if (paid > 0) {
        const n = ++paySeq;
        const method = idx % 4 === 0 ? 'Bank transfer' : 'M-Pesa';
        addPayment({
          id: 'p-gen-' + n, ref: method === 'M-Pesa' ? 'MPE-G' + (1000 + n) : 'EQT-G' + (2000 + n), receiptNo: 'RCT-' + (88100 + n), date: paidDate || '2026-03-01',
          payer: u.tenantName, phone: u.tenantPhone || '', unitId: u.id, invoiceId: invId, amount: paid, method: method,
          source: method === 'M-Pesa' ? 'M-Pesa feed' : 'Bank feed', reconciledBy: 'Auto-match', reconciledAt: (paidDate || '2026-03-01') + 'T11:20:00',
          note: status === 'partial' ? 'Partial payment received; balance remains due.' : ''
        });
      }
    });

    const invoiceMap = {};
    invoices.forEach(function (i) { invoiceMap[i.id] = i; });

    /* ------------------------------------------------------------------ */
    /* Reconciliation queues                                              */
    /* ------------------------------------------------------------------ */
    const reconciliation = {
      autoMatches: [
        {
          id: 'AUTO-001', ref: 'EQT-4471201', method: 'M-Pesa', amount: 44800, payer: 'Peter Mwangi', phone: '0722 000 114', date: '2026-03-01T09:14:00',
          invoiceId: 'INV-2026-0310', unitId: 'kilimani-A-103', confidence: 99,
          reasons: ['Amount matches invoice balance exactly (KES 44,800)', 'Unit reference "A-103" matches the invoice unit', 'Payer phone ends 0114 — matches tenant record', 'Transaction date is within 2 days of the invoice issue date'],
          status: 'proposed'
        },
        {
          id: 'AUTO-002', ref: 'MPE-7QK4R1', method: 'M-Pesa', amount: 62500, payer: 'Mary Wanjiru', phone: '0722 000 133', date: '2026-03-01T08:42:00',
          invoiceId: 'INV-2026-0306', unitId: 'kilimani-B-208', confidence: 99,
          reasons: ['Amount matches invoice balance exactly (KES 62,500)', 'Unit reference "B-208" matches the invoice unit', 'Payer phone ends 0133 — matches tenant record', 'Transaction date is within 2 days of the invoice issue date'],
          status: 'accepted', paymentId: 'p-auto-b301', receiptNo: 'RCT-88501', acceptedAt: '2026-03-01T10:00:00', acceptedBy: 'Grace Atieno'
        }
      ],
      manualQueue: [
        { id: 'MAN-001', ref: 'MPE-8TZ9L4', method: 'M-Pesa', source: 'M-Pesa feed', amount: 52000, payer: 'J. Wambua', phone: '0790 111 222', date: '2026-03-01T10:06:00', narrative: 'RENT B-24', reason: 'Unit reference "B-24" not found in the portfolio', status: 'open', suggestionInvoiceId: 'INV-2026-0309', suggestionLabel: 'James Wambua · B-209 · KES 52,000' },
        { id: 'MAN-002', ref: 'MPE-8TZ9L5', method: 'M-Pesa', source: 'M-Pesa feed', amount: 47500, payer: 'S. Mwangi', phone: '0733 000 889', date: '2026-03-01T11:32:00', narrative: 'RENT', reason: 'No unit or invoice reference supplied', status: 'open', suggestionInvoiceId: 'INV-2026-0312', suggestionLabel: 'Sarah Mwangi · A-106 · KES 47,500' },
        { id: 'MAN-003', ref: 'EQT-4471880', method: 'Bank transfer', source: 'Bank feed', amount: 43500, payer: 'Naliaka Ventures Ltd', phone: '', date: '2026-02-28T15:10:00', narrative: 'RTGS RENT MARCH', reason: 'Payer name is similar to two tenant records; no invoice reference', status: 'open', suggestionInvoiceId: 'INV-2026-0311', suggestionLabel: 'Naliaka Ventures Ltd · R-07 · KES 43,500' }
      ],
      excluded: [
        { id: 'EXC-001', ref: 'MPE-7QK4R0-DUP', method: 'Statement upload', source: 'Statement upload · 27 Feb 2026', amount: 50000, payer: 'FAITH NJOKI', date: '2026-03-01T00:00:00', narrative: 'MPESA PAYBILL SETTLEMENT', status: 'duplicate', reason: 'Duplicate of M-Pesa receipt MPE-7QK4R0 (RCT-88496), already matched to INV-2026-0305' }
      ],
      statementUpload: null
    };

    /* ------------------------------------------------------------------ */
    /* Tenant lease, documents and notices                                */
    /* ------------------------------------------------------------------ */
    const leases = {
      'l-amina': {
        id: 'l-amina', unitId: 'kilimani-B-204', tenantName: 'Amina Wanjiku', title: 'Lease renewal 2026/27', period: '1 May 2026 – 30 Apr 2027',
        status: 'unsigned', currentRent: 55000, rent: 57750, dueDay: 5, graceDays: 5, penaltyType: 'Percentage of outstanding rent', penaltyRate: 5,
        penaltyFrequency: 'Once per month after the grace period', penaltyMax: 5000, noticeDays: 60, clause: 'Clause 4.2 — Late payment; Clause 9 — Notice',
        deposit: 57750, generatedAt: '2026-02-20', signedAt: null, signatureName: null, audit: [{ label: 'Lease renewal prepared', at: '2026-02-20T11:15:00', actor: 'Mwangaza Property Services' }, { label: 'Sent to tenant for signature', at: '2026-02-20T11:18:00', actor: 'Mwangaza Property Services' }]
      }
    };
    const documents = [
      { id: 'DOC-002', unitId: 'kilimani-B-204', name: 'Tenant consent & data notice.pdf', type: 'Consent', status: 'signed', uploadedAt: '2026-02-18', size: '96 KB', source: 'Mwangaza Property Services' },
      { id: 'DOC-003', unitId: 'kilimani-B-204', name: 'February rent receipt RCT-88412.pdf', type: 'Proof of payment', status: 'received', uploadedAt: '2026-02-04', size: '42 KB', source: 'Receipts ledger' }
    ];
    const documentRequests = [
      { id: 'DR-2026-014', unitId: 'kilimani-B-204', title: 'Updated proof of residence', description: 'A utility bill or tenancy confirmation dated within the last 3 months.', requestedBy: 'Mwangaza Property Services', dueDate: '2026-03-10', status: 'pending' }
    ];
    const tenantNotices = [
      { id: 'NOT-2026-07', title: 'Water shutdown — Block B', body: 'Water will be off on Thursday 5 March from 08:00 to 12:00 for tank cleaning. Please store enough water for the morning.', publishedAt: '2026-02-28', from: 'Mwangaza Property Services', tag: 'Planned maintenance' },
      { id: 'NOT-2026-06', title: 'March rent is now due', body: 'Your March invoice is available in the portal. Rent is due on 5 March 2026. M-Pesa payments are matched automatically using your unit reference.', publishedAt: '2026-02-25', from: 'Mwangaza Property Services', tag: 'Billing' }
    ];

    /* ------------------------------------------------------------------ */
    /* Maintenance and service requests                                   */
    /* ------------------------------------------------------------------ */
    const requests = [
      {
        id: 'REQ-2026-1042', propertyId: 'kilimani', unitId: 'kilimani-B-204', tenantName: 'Amina Wanjiku', category: 'Repair', title: 'Kitchen sink slow drain', description: 'Water drains very slowly from the kitchen sink and pools for a few minutes after use.', priority: 'Medium', status: 'Resolved', assignedTo: 'Francis Mwangi (Plumber)', contractor: 'Francis Mwangi (Plumber)', costEstimate: 2500, costActual: 2500, ownerApproval: 'not_required', ownerId: 'grace', requestedBy: 'Tenant', access: 'Morning, 8am–12pm', createdAt: '2026-02-16T09:10:00', updatedAt: '2026-02-18T15:05:00', resolvedAt: '2026-02-18T15:05:00',
        timeline: [tl('Submitted', '2026-02-16T09:10:00', 'Request received from tenant', 'Amina Wanjiku'), tl('Assigned', '2026-02-16T11:40:00', 'Assigned to Francis Mwangi (Plumber)', 'Ruth Njeri'), tl('In progress', '2026-02-18T10:05:00', 'On site — replacing the P-trap', 'Francis Mwangi'), tl('Resolved', '2026-02-18T15:05:00', 'Work completed and tested', 'Francis Mwangi')],
        comments: [{ author: 'Francis Mwangi', role: 'Contractor', at: '2026-02-18T15:10:00', text: 'Replaced the P-trap and cleared the trap. Tested with running water for 10 minutes.' }], photos: { before: true, after: true }, rating: 0, ratingComment: ''
      },
      {
        id: 'REQ-2026-1048', propertyId: 'kilimani', unitId: 'kilimani-B-204', tenantName: 'Amina Wanjiku', category: 'Water', title: 'Low water pressure in the morning', description: 'Between 6am and 8am the kitchen tap has very low pressure. Other taps are fine.', priority: 'Medium', status: 'In progress', assignedTo: 'Peter Kamau', contractor: 'Peter Kamau (Caretaker)', costEstimate: 8500, costActual: 0, ownerApproval: 'not_required', ownerId: 'grace', requestedBy: 'Tenant', access: 'Morning, 8am–12pm', createdAt: '2026-02-27T07:45:00', updatedAt: '2026-03-01T16:20:00', resolvedAt: null,
        timeline: [tl('Submitted', '2026-02-27T07:45:00', 'Request received from tenant', 'Amina Wanjiku'), tl('Assigned', '2026-02-27T09:15:00', 'Assigned to Peter Kamau', 'Ruth Njeri'), tl('In progress', '2026-03-01T16:20:00', 'Pressure-reducing cartridge replacement scheduled for 3 March', 'Peter Kamau')],
        comments: [{ author: 'Peter Kamau', role: 'Caretaker', at: '2026-03-01T16:22:00', text: 'Checked the main valve. The pressure-reducing cartridge needs replacing; part is available and the visit is booked for Tuesday morning.' }], photos: { before: true, after: false }, rating: 0, ratingComment: ''
      },
      {
        id: 'REQ-2026-1049', propertyId: 'kilimani', unitId: 'kilimani-A-110', tenantName: 'Mark Kiptoo', category: 'Electricity', title: 'Corridor light flickering', description: 'The corridor light outside A-110 flickers continuously at night.', priority: 'Low', status: 'Submitted', assignedTo: null, contractor: null, costEstimate: 0, costActual: 0, ownerApproval: 'not_required', ownerId: 'grace', requestedBy: 'Tenant', access: 'Any time', createdAt: '2026-03-01T19:05:00', updatedAt: '2026-03-01T19:05:00', resolvedAt: null,
        timeline: [tl('Submitted', '2026-03-01T19:05:00', 'Request received from tenant', 'Mark Kiptoo')], comments: [], photos: { before: false, after: false }, rating: 0, ratingComment: ''
      },
      {
        id: 'REQ-2026-1050', propertyId: 'ruiru', unitId: 'ruiru-R-04', tenantName: null, category: 'Repair', title: 'Blocked drain outside Block A', description: 'Surface water is pooling near the R-04 entrance after the weekend rain.', priority: 'High', status: 'Assigned', assignedTo: 'Peter Kamau', contractor: 'Peter Kamau (Caretaker)', costEstimate: 6000, costActual: 0, ownerApproval: 'not_required', ownerId: 'samuel', requestedBy: 'Caretaker', access: 'Any time', createdAt: '2026-03-01T08:30:00', updatedAt: '2026-03-01T09:00:00', resolvedAt: null,
        timeline: [tl('Submitted', '2026-03-01T08:30:00', 'Logged during morning inspection', 'Peter Kamau'), tl('Assigned', '2026-03-01T09:00:00', 'Assigned to Peter Kamau', 'Ruth Njeri')], comments: [], photos: { before: true, after: false }, rating: 0, ratingComment: ''
      },
      {
        id: 'REQ-2026-1055', propertyId: 'riverside', unitId: 'riverside-R-04', tenantName: 'Pauline Wanjiru', category: 'Repair', title: 'Geyser leaking — replacement recommended', description: 'The 80-litre geyser is leaking from the base. Plumber recommends full replacement; isolation valve closed.', priority: 'High', status: 'Awaiting approval', assignedTo: 'Ruth Njeri', contractor: 'BrightFix Electrical', costEstimate: 38000, costActual: 0, ownerApproval: 'pending', ownerId: 'david', requestedBy: 'Manager', access: 'Tenant available after 4pm', createdAt: '2026-02-28T14:20:00', updatedAt: '2026-02-28T16:05:00', resolvedAt: null,
        timeline: [tl('Submitted', '2026-02-28T14:20:00', 'Cost estimate captured from contractor quote BF-2291', 'Ruth Njeri'), tl('Submitted for owner approval', '2026-02-28T16:05:00', 'Above the KES 25,000 owner approval threshold', 'Ruth Njeri')], comments: [{ author: 'Ruth Njeri', role: 'Property manager', at: '2026-02-28T16:06:00', text: 'Replacement is more economical than a third repair. Tenant has hot water from the backup unit in the meantime.' }], photos: { before: true, after: false }, rating: 0, ratingComment: ''
      },
      {
        id: 'REQ-2026-1056', propertyId: 'kileleshwa', unitId: 'kileleshwa-K-01', tenantName: null, category: 'Repair', title: 'Repaint stairwell after water damage', description: 'Water ingress from the roof gutter stained the stairwell wall between floors 1 and 2. Gutter repair is complete; repainting outstanding.', priority: 'Medium', status: 'Awaiting approval', assignedTo: 'Ruth Njeri', contractor: 'PaintWorks Ltd', costEstimate: 54000, costActual: 0, ownerApproval: 'pending', ownerId: 'david', requestedBy: 'Manager', access: 'Common area — weekday access', createdAt: '2026-02-26T10:15:00', updatedAt: '2026-02-26T12:00:00', resolvedAt: null,
        timeline: [tl('Submitted', '2026-02-26T10:15:00', 'Quote PW-0418 attached', 'Ruth Njeri'), tl('Submitted for owner approval', '2026-02-26T12:00:00', 'Above the KES 25,000 owner approval threshold', 'Ruth Njeri')], comments: [], photos: { before: true, after: false }, rating: 0, ratingComment: ''
      },
      {
        id: 'REQ-2026-1058', propertyId: 'westlands', unitId: 'westlands-W-31', tenantName: 'Achieng Odhiambo', category: 'Repair', title: 'Bedroom socket replacement', description: 'Socket in the main bedroom is loose and warm to the touch. Circuit isolated.', priority: 'Medium', status: 'In progress', assignedTo: 'Joseph Kimani (Internal maintenance)', contractor: 'Internal maintenance', costEstimate: 7500, costActual: 0, ownerApproval: 'approved', ownerId: 'brian', requestedBy: 'Tenant', access: 'Evening after 5pm', createdAt: '2026-03-01T17:40:00', updatedAt: '2026-03-02T08:10:00', resolvedAt: null,
        timeline: [tl('Submitted', '2026-03-01T17:40:00', 'Request received from tenant', 'Achieng Odhiambo'), tl('Assigned', '2026-03-02T08:00:00', 'Assigned to Joseph Kimani (Internal maintenance)', 'Brian Otieno'), tl('In progress', '2026-03-02T08:10:00', 'Within the KES 25,000 internal approval limit — approved by Brian Otieno', 'Brian Otieno')], comments: [], photos: { before: true, after: false }, rating: 0, ratingComment: ''
      },
      {
        id: 'REQ-2026-1060', propertyId: 'westlands', unitId: 'westlands-W-22', tenantName: 'Njeri Kamau', category: 'Repair', title: 'Lift controller fault — replacement board', description: 'Lift 2 is intermittently stopping between floors 3 and 4. Kenlift Services recommends immediate controller board replacement; lift taken out of service.', priority: 'Critical', status: 'Awaiting approval', assignedTo: 'Brian Otieno', contractor: 'Kenlift Services', costEstimate: 185000, costActual: 0, ownerApproval: 'pending', ownerId: 'brian', requestedBy: 'Manager', access: 'Common area', createdAt: '2026-03-01T09:25:00', updatedAt: '2026-03-01T09:45:00', resolvedAt: null,
        timeline: [tl('Submitted', '2026-03-01T09:25:00', 'Emergency call-out by Kenlift Services', 'Brian Otieno'), tl('Submitted for owner approval', '2026-03-01T09:45:00', 'Above the KES 25,000 internal approval threshold', 'Brian Otieno')], comments: [{ author: 'Brian Otieno', role: 'Owned-property manager', at: '2026-03-01T09:46:00', text: 'Awaiting approval as owner before releasing the contractor. Lift 1 remains in service.' }], photos: { before: true, after: false }, rating: 0, ratingComment: ''
      },
      {
        id: 'REQ-2026-1061', propertyId: 'westlands', unitId: 'westlands-W-12', tenantName: 'Paul Onyango', category: 'Repair', title: 'Water heater replacement', description: 'Instant water heater has failed. Replacement unit is in stock with BrightFix Electrical.', priority: 'High', status: 'Awaiting approval', assignedTo: 'Brian Otieno', contractor: 'BrightFix Electrical', costEstimate: 42000, costActual: 0, ownerApproval: 'pending', ownerId: 'brian', requestedBy: 'Manager', access: 'Tenant available 9am–1pm', createdAt: '2026-03-01T13:10:00', updatedAt: '2026-03-01T13:30:00', resolvedAt: null,
        timeline: [tl('Submitted', '2026-03-01T13:10:00', 'Diagnosed by BrightFix Electrical', 'Brian Otieno'), tl('Submitted for owner approval', '2026-03-01T13:30:00', 'Above the KES 25,000 internal approval threshold', 'Brian Otieno')], comments: [], photos: { before: false, after: false }, rating: 0, ratingComment: ''
      }
    ];

    /* ------------------------------------------------------------------ */
    /* Meters, sensor alerts and caretaker notices                        */
    /* ------------------------------------------------------------------ */
    const meterAccounts = [
      { id: 'MTR-B206-W', propertyId: 'kilimani', unitId: 'kilimani-B-206', meterType: 'water', meterNo: 'WM-B206-041', previous: 248, expectedMin: 8, expectedMax: 18, unitLabel: 'units (m³ × 10)', tariff: 120, period: 'February 2026' },
      { id: 'MTR-A110-W', propertyId: 'kilimani', unitId: 'kilimani-A-110', meterType: 'water', meterNo: 'WM-A110-017', previous: 132, expectedMin: 5, expectedMax: 12, unitLabel: 'units (m³ × 10)', tariff: 120, period: 'February 2026' },
      { id: 'MTR-R04-E', propertyId: 'ruiru', unitId: 'ruiru-R-04', meterType: 'electricity', meterNo: 'EM-R04-882', previous: 1420, expectedMin: 80, expectedMax: 140, unitLabel: 'kWh', tariff: 28, period: 'February 2026' },
      { id: 'MTR-B204-W', propertyId: 'kilimani', unitId: 'kilimani-B-204', meterType: 'water', meterNo: 'WM-B204-032', previous: 412, expectedMin: 8, expectedMax: 18, unitLabel: 'units (m³ × 10)', tariff: 120, period: 'February 2026' }
    ];
    const meterReadings = [];
    const alerts = [
      { id: 'ALT-201', propertyId: 'kilimani', unitId: null, location: 'Block B courtyard', type: 'noise', title: 'Noise level above night threshold', reading: '78 dB', threshold: '55 dB (22:00–05:00)', status: 'active', sensorId: 'SEN-KIL-N01', since: '2026-03-01T22:40:00', note: '', incident: null, timeline: [tl('Sensor alert raised', '2026-03-01T22:40:00', 'Reading stayed above 55 dB for 12 minutes', 'Noise sensor SEN-KIL-N01')] },
      { id: 'ALT-202', propertyId: 'kilimani', unitId: null, location: 'Block C corridor', type: 'air', title: 'Air quality — PM2.5 elevated', reading: '86 µg/m³', threshold: '50 µg/m³ (24h guideline)', status: 'active', sensorId: 'SEN-KIL-A03', since: '2026-03-02T06:15:00', note: '', incident: null, timeline: [tl('Sensor alert raised', '2026-03-02T06:15:00', 'PM2.5 above threshold for 45 minutes', 'Air-quality sensor SEN-KIL-A03')] },
      { id: 'ALT-199', propertyId: 'estate', unitId: null, location: 'Estate pump house', type: 'leak', title: 'Water meter anomaly — estate supply', reading: '+112 units vs expected +38 to +54', threshold: 'Expected +38 to +54 units', status: 'open', sensorId: 'MTR-EST-01', since: '2026-03-01T18:05:00', note: 'Night-flow check scheduled for 3 March.', incident: null, timeline: [tl('Meter anomaly flagged', '2026-03-01T18:05:00', 'Increase is 2.1× the top of the expected range', 'Estate bulk meter')] },
      { id: 'ALT-198', propertyId: 'estate', unitId: null, location: 'House MC-058 meter', type: 'leak', title: 'Leak alert — MC-058', reading: '+29 units vs expected +5 to +11', threshold: 'Expected +5 to +11 units', status: 'open', sensorId: 'MTR-MC-058', since: '2026-02-28T07:20:00', note: '', incident: null, timeline: [tl('Meter anomaly flagged', '2026-02-28T07:20:00', 'Increase is 2.6× the top of the expected range', 'House meter MC-058')] }
    ];
    const sensors = [
      { id: 'SEN-KIL-N01', propertyId: 'kilimani', name: 'Noise — Block B courtyard', type: 'noise', value: 78, unit: 'dB', threshold: 55, thresholdLabel: '55 dB night limit', status: 'alert', updatedAt: '2026-03-02T09:10:00' },
      { id: 'SEN-KIL-A03', propertyId: 'kilimani', name: 'Air quality — Block C corridor', type: 'air', value: 86, unit: 'µg/m³', threshold: 50, thresholdLabel: '50 µg/m³ PM2.5 guideline', status: 'alert', updatedAt: '2026-03-02T09:10:00' },
      { id: 'SEN-KIL-W01', propertyId: 'kilimani', name: 'Water tank level — Block A', type: 'level', value: 72, unit: '%', threshold: 25, thresholdLabel: '25% low-level trigger', status: 'normal', updatedAt: '2026-03-02T09:10:00' },
      { id: 'SEN-KIL-P01', propertyId: 'kilimani', name: 'Pump room temperature', type: 'temp', value: 34, unit: '°C', threshold: 45, thresholdLabel: '45°C high-temperature trigger', status: 'normal', updatedAt: '2026-03-02T09:10:00' }
    ];
    const caretakerNotices = [
      { id: 'NTC-01', propertyId: 'kilimani', title: 'Water shutdown — Block B', body: 'Water off Thursday 5 March, 08:00–12:00 for tank cleaning.', audience: 'Block B noticeboard', status: 'To post' },
      { id: 'NTC-02', propertyId: 'ruiru', title: 'Rent due 5 March', body: 'Please pay March rent by 5 March and use your unit reference.', audience: 'Ruiru noticeboard', status: 'To post' }
    ];
    const caretakerSync = { online: true, lastSync: '2026-03-02T09:12:00', pending: [], lastMessage: 'All changes saved' };

    /* ------------------------------------------------------------------ */
    /* Owner statements (February 2026)                                   */
    /* ------------------------------------------------------------------ */
    const ownerStatements = {
      'grace:2026-02': { ownerId: 'grace', ownerName: 'Grace Kimani', propertyName: 'Kilimani Heights', period: 'February 2026', periodKey: '2026-02', rentReceived: 2485000, expenses: [{ label: 'Caretaker & security services', amount: -96000, sourceType: 'expense', ref: 'EXP-2026-0211', note: 'Caretaker, day guard and night guard — February 2026' }, { label: 'Repairs & maintenance', amount: -74500, sourceType: 'request', ref: 'REQ-2026-1042', note: 'Includes sink repair (REQ-2026-1042), pump service and common-area lighting' }, { label: 'Management fee (8% of rent collected)', amount: -198800, sourceType: 'fee', ref: 'FEE-2026-02-GK', note: '8% management fee on KES 2,485,000 collected. VAT is shown separately on the tax invoice.' }], arrears: 128400, openingBalance: 164200, net: 2115700, reviewed: false, sourceCount: 42 },
      'samuel:2026-02': { ownerId: 'samuel', ownerName: 'Samuel Njoroge', propertyName: 'Ruiru Gardens', period: 'February 2026', periodKey: '2026-02', rentReceived: 782000, expenses: [{ label: 'Repairs & maintenance', amount: -18500, sourceType: 'request', ref: 'REQ-2026-1038', note: 'Gate motor repair and external drain clearing' }, { label: 'Management fee (8% of rent collected)', amount: -62560, sourceType: 'fee', ref: 'FEE-2026-02-SN', note: '8% management fee on KES 782,000 collected. VAT is shown separately on the tax invoice.' }], arrears: 46800, openingBalance: 52300, net: 700940, reviewed: false, sourceCount: 16 },
      'david:2026-02': { ownerId: 'david', ownerName: 'David Mwangi', propertyName: 'Riverside Villas · Kileleshwa Suites · Lavington Mews', period: 'February 2026', periodKey: '2026-02', rentReceived: 844000, expenses: [{ label: 'Repairs & maintenance', amount: -41200, sourceType: 'request', ref: 'REQ-2026-1055', note: 'Includes geyser assessment (REQ-2026-1055, awaiting approval) and gutter repair' }, { label: 'Management fee (8% of rent collected)', amount: -67520, sourceType: 'fee', ref: 'FEE-2026-02-DM', note: '8% management fee on KES 844,000 collected. VAT is shown separately on the tax invoice.' }], arrears: 185400, openingBalance: 198700, net: 735280, reviewed: false, sourceCount: 19 }
    };

    /* ------------------------------------------------------------------ */
    /* Estate module                                                      */
    /* ------------------------------------------------------------------ */
    const estate = {
      name: 'Mwangaza Court Estate', houses: 96, collectionRate: 91.2, approvalLimit: 150000,
      budgetPeriod: 'FY March 2025 – February 2026',
      budget: [
        { id: 'B01', line: 'Security & guarding', budget: 1920000, actual: 1860000 },
        { id: 'B02', line: 'Cleaning & waste', budget: 840000, actual: 812400 },
        { id: 'B03', line: 'Landscaping & pest control', budget: 360000, actual: 342000 },
        { id: 'B04', line: 'Lift maintenance', budget: 720000, actual: 748000 },
        { id: 'B05', line: 'Generator & fuel', budget: 600000, actual: 574800 },
        { id: 'B06', line: 'Water pumping & utilities', budget: 1440000, actual: 1398000 },
        { id: 'B07', line: 'Common-area repairs', budget: 1200000, actual: 1142640 },
        { id: 'B08', line: 'Insurance', budget: 720000, actual: 708000 },
        { id: 'B09', line: 'Estate management fee', budget: 1680000, actual: 1680000 },
        { id: 'B10', line: 'Contingency', budget: 621600, actual: 434000 }
      ],
      funds: {
        service: {
          key: 'service', label: 'Service charge fund', balance: 1286400, target: null, monthlyIn: 984000, monthlyOut: 912000,
          note: 'Operating float for security, cleaning, lift, water pumping and common-area upkeep. Held in the estate collection account; RentWyse does not take custody of funds.',
          txns: [{ date: '2026-02-28', desc: 'Service-charge collections — February', amount: 892000, ref: 'COL-2026-02' }, { date: '2026-02-26', desc: 'Security services — February', amount: -155000, ref: 'EXP-2026-0210' }, { date: '2026-02-24', desc: 'Cleaning & waste — February', amount: -68400, ref: 'EXP-2026-0209' }, { date: '2026-02-20', desc: 'Estate management fee — February', amount: -140000, ref: 'EXP-2026-0208' }]
        },
        sinking: {
          key: 'sinking', label: 'Sinking fund', balance: 8420000, target: 12000000, monthlyIn: 240000, monthlyOut: 185000,
          note: 'Ring-fenced reserve for lifts, roofs, generators and structural works. Monthly draw assumed at KES 247,600 for cover calculations.',
          txns: [{ date: '2026-02-28', desc: 'Sinking-fund contributions — February (96 houses × KES 2,500)', amount: 240000, ref: 'SNK-2026-02' }, { date: '2026-02-18', desc: 'Lift quarterly service', amount: -112000, ref: 'EXP-2026-0204' }, { date: '2026-02-12', desc: 'Generator major-service reserve transfer', amount: -73000, ref: 'EXP-2026-0202' }, { date: '2026-02-28', desc: 'Interest allocated — February', amount: 18400, ref: 'INT-2026-02' }]
        },
        water: {
          key: 'water', label: 'Water fund', balance: 612800, target: null, monthlyIn: 384000, monthlyOut: 356500,
          note: 'Water billed to houses through sub-meter readings and recovered against the bulk utility bill.',
          txns: [{ date: '2026-02-28', desc: 'Water fund billings — February', amount: 384000, ref: 'WAT-2026-02' }, { date: '2026-02-22', desc: 'Nairobi Water bulk bill — February', amount: -298500, ref: 'EXP-2026-0207' }, { date: '2026-02-15', desc: 'Pump maintenance', amount: -58000, ref: 'EXP-2026-0203' }, { date: '2026-03-01', desc: 'Leak adjustment — pump house (pending investigation)', amount: 0, ref: 'ALT-199' }]
        }
      },
      approvals: [
        { id: 'APR-2026-016', title: 'Borehole pump replacement', lineItem: 'Water pumping & utilities', amount: 248000, contractor: 'AquaFlow Drilling Ltd', submittedBy: 'Estate manager', submittedAt: '2026-02-28', description: 'Backup borehole pump has failed. Replacement restores resilience during municipal supply interruptions.', status: 'pending', decision: null },
        { id: 'APR-2026-015', title: 'Perimeter wall repair — north boundary', lineItem: 'Common-area repairs', amount: 164500, contractor: 'Masonry Works Ltd', submittedBy: 'Estate manager', submittedAt: '2026-02-27', description: 'Repair of 18 metres of cracked boundary wall and replacement of two leaning pillars.', status: 'pending', decision: null },
        { id: 'APR-2026-014', title: 'Generator overhaul (250 kVA)', lineItem: 'Generator & fuel', amount: 186000, contractor: 'PowerGen Services', submittedBy: 'Estate manager', submittedAt: '2026-02-25', description: 'Top-end overhaul and coolant system flush after 5,000 running hours. Two quotes obtained.', status: 'pending', decision: null },
        { id: 'APR-2026-012', title: 'Lift service contract renewal (Q2–Q4 2026)', lineItem: 'Lift maintenance', amount: 312000, contractor: 'Kenlift Services', submittedBy: 'Estate manager', submittedAt: '2026-01-10', description: 'Annual lift maintenance contract covering two lifts and quarterly inspections.', status: 'approved', decision: { reviewer: 'Esther Wambui', role: 'Committee member', date: '2026-01-14', note: 'Approved. Two comparable quotes reviewed; contract to be signed by the chair.' } },
        { id: 'APR-2026-010', title: 'Landscaping redesign — central garden', lineItem: 'Landscaping & pest control', amount: 420000, contractor: 'GreenScape Ltd', submittedBy: 'Estate manager', submittedAt: '2025-12-18', description: 'Full redesign of the central garden with new paving and irrigation.', status: 'rejected', decision: { reviewer: 'Esther Wambui', role: 'Committee member', date: '2025-12-22', note: 'Deferred to the next financial year. Routine maintenance to continue within budget.' } }
      ],
      defects: [
        { id: 'DEF-2026-036', title: 'Storm drain blocked outside MC-072', location: 'Court road, near MC-072', category: 'Drainage', priority: 'High', status: 'Open', reportedAt: '2026-03-01', assignee: null },
        { id: 'DEF-2026-035', title: 'Block C streetlight out', location: 'Court road, Block C', category: 'Electrical', priority: 'Medium', status: 'Open', reportedAt: '2026-02-28', assignee: null },
        { id: 'DEF-2026-034', title: 'Gatehouse intercom crackling', location: 'Main gatehouse', category: 'Security', priority: 'Low', status: 'Scheduled', reportedAt: '2026-02-25', assignee: 'Safari Electrical' },
        { id: 'DEF-2026-032', title: 'Playground swing chain broken', location: 'Common garden playground', category: 'Safety', priority: 'High', status: 'In progress', reportedAt: '2026-02-24', assignee: 'Joseph Mutiso (Estate caretaker)' },
        { id: 'DEF-2026-031', title: 'Cracked paving near Block A', location: 'Block A walkway', category: 'Civil', priority: 'Low', status: 'Scheduled', reportedAt: '2026-02-20', assignee: 'Masonry Works Ltd' },
        { id: 'DEF-2026-030', title: 'Leaking outdoor tap at refuse bay', location: 'Refuse bay', category: 'Plumbing', priority: 'Medium', status: 'In progress', reportedAt: '2026-02-19', assignee: 'Joseph Mutiso (Estate caretaker)' },
        { id: 'DEF-2026-028', title: 'Cracked paving slabs at Block D', location: 'Block D parking', category: 'Civil', priority: 'Low', status: 'Resolved', reportedAt: '2026-02-08', assignee: 'Masonry Works Ltd' }
      ],
      jobs: [
        { id: 'JOB-2026-021', title: 'Generator service (250 kVA)', due: '2026-03-18', contractor: 'PowerGen Services', status: 'Scheduled' },
        { id: 'JOB-2026-022', title: 'Tank cleaning — Block A & B tanks', due: '2026-03-25', contractor: 'AquaClean Ltd', status: 'Scheduled' },
        { id: 'JOB-2026-023', title: 'Lift quarterly inspection', due: '2026-03-30', contractor: 'Kenlift Services', status: 'Scheduled' },
        { id: 'JOB-2026-024', title: 'Fire extinguisher audit', due: '2026-04-04', contractor: 'SafeGuard Kenya', status: 'Scheduled' }
      ],
      levies: [
        { id: 'LV-2026-01', purpose: 'One-time levy — perimeter wall repair', perHouse: 4500, raised: 432000, collected: 394200, due: '2026-02-15', issued: '2026-01-15', status: 'Active' }
      ],
      notices: [
        { id: 'EN-2026-04', title: 'Annual general meeting — 21 March 2026', audience: 'All 96 houses', sentAt: '2026-02-27', channel: 'SMS + email + notice board', status: 'Simulated delivery complete' },
        { id: 'EN-2026-03', title: 'Water rationing update — February', audience: 'All 96 houses', sentAt: '2026-02-11', channel: 'SMS + notice board', status: 'Simulated delivery complete' }
      ]
    };

    /* ------------------------------------------------------------------ */
    /* Integrations                                                       */
    /* ------------------------------------------------------------------ */
    const integrations = {
      zoho: {
        status: 'Demo connected', organisation: 'Mwangaza Property Services — Demo Books', lastSync: '2026-03-01 18:40',
        mapping: [
          { ledger: 'Rent income', zoho: '4100 — Rental Income', status: 'Mapped' },
          { ledger: 'Utilities recovery', zoho: '4200 — Utilities Recovered', status: 'Mapped' },
          { ledger: 'Service-charge income', zoho: '4300 — Service Charge Income', status: 'Mapped' },
          { ledger: 'Repairs & maintenance', zoho: '5200 — Repairs & Maintenance', status: 'Mapped' },
          { ledger: 'Management fee income', zoho: '6100 — Management Fees', status: 'Mapped' },
          { ledger: 'Tenant deposits (liability)', zoho: '2300 — Tenant Deposits', status: 'Mapped' }
        ],
        readyInvoices: [
          { invoiceId: 'INV-2026-0304', tenantName: 'Amina Wanjiku', unitId: 'kilimani-B-204', amount: 58200 },
          { invoiceId: 'INV-2026-0309', tenantName: 'James Wambua', unitId: 'kilimani-B-209', amount: 52000 },
          { invoiceId: 'INV-2026-0310', tenantName: 'Peter Mwangi', unitId: 'kilimani-A-103', amount: 44800 },
          { invoiceId: 'INV-2026-0311', tenantName: 'Naliaka Ventures Ltd', unitId: 'ruiru-R-07', amount: 43500 }
        ],
        readyPayments: [
          { receiptNo: 'RCT-88501', payer: 'Mary Wanjiru', ref: 'MPE-7QK4R1', amount: 62500, date: '2026-03-01' },
          { receiptNo: 'RCT-88496', payer: 'Faith Njoki', ref: 'MPE-7QK4R0', amount: 50000, date: '2026-03-01' }
        ],
        failed: [
          { id: 'ZOHO-FAIL-01', invoiceId: 'INV-2026-0299', tenantName: 'Grace Mutua', amount: 46000, error: 'Validation error: tax code missing on line 2 ("Utilities recovery").', attempts: 2, status: 'failed' }
        ],
        syncedLog: [
          { ref: 'INV-2026-0298', type: 'Invoice', amount: 48000, syncedAt: '2026-03-01 18:40' },
          { ref: 'RCT-88412', type: 'Payment', amount: 58200, syncedAt: '2026-03-01 18:40' },
          { ref: 'INV-2026-0207', type: 'Invoice', amount: 50600, syncedAt: '2026-02-28 17:15' }
        ]
      },
      etims: {
        status: 'Demo connected',
        items: [
          { id: 'ET-001', invoiceId: 'INV-2026-0306', tenantName: 'Mary Wanjiru', unitId: 'kilimani-B-208', amount: 62500, status: 'accepted', ref: 'DEMO-ETIMS-000481', updated: '2026-03-01 09:05', error: null },
          { id: 'ET-002', invoiceId: 'INV-2026-0203', tenantName: 'Amina Wanjiku', unitId: 'kilimani-B-204', amount: 58200, status: 'accepted', ref: 'DEMO-ETIMS-000476', updated: '2026-02-04 10:25', error: null },
          { id: 'ET-003', invoiceId: 'INV-2026-0302', tenantName: 'Grace Mutua', unitId: 'kilimani-A-101', amount: 46000, status: 'submitted', ref: '—', updated: '2026-03-01 17:50', error: null },
          { id: 'ET-004', invoiceId: 'INV-2026-0309', tenantName: 'James Wambua', unitId: 'kilimani-B-209', amount: 52000, status: 'queued', ref: '—', updated: '2026-03-01 17:42', error: null },
          { id: 'ET-005', invoiceId: 'INV-2026-0310', tenantName: 'Peter Mwangi', unitId: 'kilimani-A-103', amount: 44800, status: 'queued', ref: '—', updated: '2026-03-01 17:42', error: null },
          { id: 'ET-006', invoiceId: 'INV-2026-0298', tenantName: 'Faith Njoki', unitId: 'kilimani-A-112', amount: 48000, status: 'failed', ref: '—', updated: '2026-03-01 17:20', error: 'Simulated validation error: buyer PIN not registered for the demo taxpayer.' },
          { id: 'ET-007', invoiceId: 'INV-2026-0312', tenantName: 'Sarah Mwangi', unitId: 'kilimani-A-106', amount: 47500, status: 'draft', ref: '—', updated: '2026-03-01 17:10', error: null }
        ]
      }
    };

    /* ------------------------------------------------------------------ */
    /* Platform market insight (aggregated synthetic data)                */
    /* ------------------------------------------------------------------ */
    const market = {
      updated: 'February 2026', minCohort: 10, quarters: ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026'],
      neighbourhoods: [
        { name: 'Kilimani', cohort: 184, achieved: 52000, asking: 54500, days: 23, vacancy: 6.4, change: 3.2 },
        { name: 'Kileleshwa', cohort: 132, achieved: 49500, asking: 52000, days: 26, vacancy: 7.1, change: 2.4 },
        { name: 'Westlands', cohort: 96, achieved: 61000, asking: 64800, days: 31, vacancy: 8.8, change: 0.8 },
        { name: 'Lavington', cohort: 64, achieved: 57500, asking: 59600, days: 29, vacancy: 7.6, change: 1.9 },
        { name: 'Ruiru', cohort: 58, achieved: 38500, asking: 40500, days: 19, vacancy: 4.2, change: 4.6 },
        { name: 'Syokimau', cohort: 41, achieved: 34200, asking: 36500, days: 22, vacancy: 5.3, change: 3.8 },
        { name: 'Karen', cohort: 8, achieved: null, asking: null, days: null, vacancy: null, change: null, suppressed: true }
      ],
      rentBands: [
        { type: '1-bedroom', low: 34000, high: 62000, median: 47500, change: 3.1, cohort: 312 },
        { type: '2-bedroom', low: 52000, high: 95000, median: 68500, change: 2.3, cohort: 198 },
        { type: '3-bedroom', low: 85000, high: 145000, median: 112000, change: 1.4, cohort: 76 }
      ],
      trend: {
        achievedIndex: [100, 101.2, 102.0, 102.8, 103.4],
        askingIndex: [100, 101.0, 101.8, 102.1, 102.4],
        daysToLet: [28, 27, 26, 25, 24]
      }
    };

    /* ------------------------------------------------------------------ */
    /* Audit trail, notifications, quotes                                 */
    /* ------------------------------------------------------------------ */
    const audit = [
      { id: 'AUD-1042', ts: '2026-03-02T08:55:00', actor: 'Mwangaza Property Services', role: 'System', action: 'Rent reminders queued', detail: '5 tenants with invoices due 5 March 2026 — simulated delivery ready for review', entity: 'REM-2026-0302', tag: 'notices' },
      { id: 'AUD-1041', ts: '2026-03-01T18:40:00', actor: 'Zoho Books adapter', role: 'Integration', action: 'Sync completed', detail: '18 ledger records synced to Demo Books · Demo connected', entity: 'ZOHO-SYNC-0218', tag: 'integration' },
      { id: 'AUD-1040', ts: '2026-03-01T10:00:00', actor: 'Grace Atieno', role: 'Accountant', action: 'Automatic match accepted', detail: 'MPE-7QK4R1 · KES 62,500 → INV-2026-0306 (B-208, Mary Wanjiru) · 99% confidence', entity: 'RCT-88501', tag: 'money' },
      { id: 'AUD-1039', ts: '2026-03-01T09:20:00', actor: 'M-Pesa adapter', role: 'Integration', action: 'Payment received (simulated)', detail: 'EQT-4471201 · KES 44,800 · ref A-103 · proposed match to INV-2026-0310', entity: 'AUTO-001', tag: 'money' },
      { id: 'AUD-1038', ts: '2026-02-28T16:05:00', actor: 'Ruth Njeri', role: 'Property manager', action: 'Maintenance submitted for owner approval', detail: 'REQ-2026-1055 · Riverside R-04 · Geyser replacement · KES 38,000', entity: 'REQ-2026-1055', tag: 'maintenance' },
      { id: 'AUD-1037', ts: '2026-02-25T08:15:00', actor: 'Mwangaza Property Services', role: 'System', action: 'Invoices issued', detail: 'INV-2026-0304 · B-204 · KES 58,200 · due 5 March 2026', entity: 'INV-2026-0304', tag: 'money' },
      { id: 'AUD-1036', ts: '2026-02-20T11:18:00', actor: 'Mwangaza Property Services', role: 'System', action: 'Lease renewal sent for signature', detail: 'Lease renewal 2026/27 · B-204 · Amina Wanjiku · rent KES 57,750 from 1 May 2026', entity: 'l-amina', tag: 'notices' },
      { id: 'AUD-1035', ts: '2026-02-18T15:05:00', actor: 'Francis Mwangi', role: 'Contractor', action: 'Repair resolved', detail: 'REQ-2026-1042 · kitchen sink slow drain · actual cost KES 2,500', entity: 'REQ-2026-1042', tag: 'maintenance' },
      { id: 'AUD-1034', ts: '2026-02-12T09:40:00', actor: 'Esther Wambui', role: 'Committee member', action: 'Committee approval rejected', detail: 'APR-2026-010 · Landscaping redesign · KES 420,000 · deferred to next financial year', entity: 'APR-2026-010', tag: 'access' }
    ];

    const notifications = {
      manager: [
        { id: 'N1', title: '3 payments need a manual match', body: 'Two M-Pesa payments and one bank transfer could not be matched automatically.', at: '2 Mar, 09:10', icon: 'wallet', action: 'payments', unread: true },
        { id: 'N2', title: '2 maintenance requests await owner approval', body: 'Riverside R-04 geyser (KES 38,000) and Kileleshwa stairwell (KES 54,000).', at: '1 Mar, 16:20', icon: 'wrench', action: 'maintenance', unread: true },
        { id: 'N3', title: '4 invoices are still in draft', body: 'The March rent run has 4 draft invoices ready to review and issue.', at: '1 Mar, 08:05', icon: 'file', action: 'invoices', unread: false }
      ],
      tenant: [
        { id: 'TN1', title: 'Lease renewal ready to sign', body: 'Review the 2026/27 renewal terms and sign before 30 April 2026.', at: '20 Feb', icon: 'file', action: 'lease', unread: true },
        { id: 'TN2', title: 'Document requested: proof of residence', body: 'Upload a recent utility bill or tenancy confirmation by 10 March 2026.', at: '28 Feb', icon: 'upload', action: 'lease', unread: true },
        { id: 'TN3', title: 'Water shutdown — Block B', body: 'Thursday 5 March, 08:00–12:00 for tank cleaning.', at: '28 Feb', icon: 'drop', action: 'home', unread: false }
      ],
      default: [
        { id: 'DN1', title: 'Demo data refreshed', body: 'All figures are synthetic and stored in this browser only.', at: 'Just now', icon: 'info', action: 'home', unread: false }
      ]
    };

    /* ------------------------------------------------------------------ */
    /* New client onboarding workspace — Acacia Court Apartments           */
    /* Separate from the Mwangaza portfolio so the seeded analytics stay   */
    /* stable while a new client is set up.                                */
    /* ------------------------------------------------------------------ */
    const onboarding = {
      currentStep: 1,
      org: { legalName: 'Acacia Court Apartments', type: 'Client rentals', billingContact: 'Samuel Kariuki', billingEmail: 'accounts@acacia.example', phone: '0700 000 900', kraPin: 'P000000000A', vatRegistered: true, tenure: 'Annual', dataController: 'Acacia Court Apartments', saved: false, savedAt: null },
      properties: [],
      units: [],
      money: {
        saved: false,
        routes: {},
        rules: { dueDay: 5, graceDays: 5, penaltyRate: 5, penaltyCap: 5000, allocation: 'Rent → utilities → penalty', overpayment: 'Tenant credit', proration: 'Daily (30-day month)', approvalThreshold: 25000, managementFee: 0, remindersBefore: 3 }
      },
      people: [],
      import: { step: 0, fileName: null, isSample: false, mapping: null, raw: null, validatedAt: null, resolutions: {}, committed: false, batchId: null, committedAt: null, stats: null, undoAvailable: false },
      tenants: [],
      opening: { confirmed: false, cutoverDate: '2026-04-01', firstBillingDate: '2026-04-01', priorSystem: 'Spreadsheet', mode: 'opening_balances', ownerOpening: '0', shadowRun: true, notes: '', confirmedAt: null },
      invitations: { reviewed: false, holdTenantInvites: true, sent: {}, log: [], lastBatchAt: null },
      inbox: { messages: [] },
      goLive: { live: false, liveAt: null, testEmailSentAt: null, preview: null, signedOffBy: null, signedOffAt: null }
    };

    return {
      meta: { org: 'Mwangaza Property Services', demoDate: '2026-03-02', period: 'March 2026', statementPeriod: 'February 2026', vatRate: 0.16, approvalThreshold: 25000 },
      onboarding: onboarding,
      properties: properties,
      units: units,
      invoices: invoices,
      payments: payments,
      reconciliation: reconciliation,
      leases: leases,
      documents: documents,
      documentRequests: documentRequests,
      tenantNotices: tenantNotices,
      requests: requests,
      meterAccounts: meterAccounts,
      meterReadings: meterReadings,
      alerts: alerts,
      sensors: sensors,
      caretakerNotices: caretakerNotices,
      caretakerSync: caretakerSync,
      ownerStatements: ownerStatements,
      statementReviews: {},
      estate: estate,
      integrations: integrations,
      market: market,
      audit: audit,
      notifications: notifications,
      rentRun: { status: 'idle', period: 'March 2026', createdAt: null, invoiceIds: [] },
      reminders: { sentAt: null, count: 0, recipientInvoiceIds: [] },
      noticeLog: [],
      statementLog: [],
      leads: [],
      quoteRequests: [],
      seq: 5020,
      context: { propertyId: 'kilimani' }
    };
  }

  window.RW = window.RW || {};
  RW.buildSeed = build;
})();
