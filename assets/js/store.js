/* RentWyse click-through demo — state store, formatting and calculations */
(function () {
  'use strict';
  const KEY = 'rentwyse-clickthrough-v1';
  const DEMO_BASE = '2026-03-02T09:10:00';
  let state = null;
  let storageOk = true;

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.meta || !parsed.properties) return null;
      // Migration for browsers that saved demo state before onboarding existed.
      if (!parsed.onboarding || !parsed.onboarding.org) {
        parsed.onboarding = RW.buildSeed().onboarding;
        try { window.localStorage.setItem(KEY, JSON.stringify(parsed)); } catch (e2) {}
      }
      return parsed;
    } catch (e) { storageOk = false; return null; }
  }
  function persist() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { storageOk = false; }
  }
  function init() {
    state = load() || RW.buildSeed();
    persist();
  }

  /* ----------------------------- formatting ----------------------------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmt = {
    num: function (n, digits) {
      const v = Number(n) || 0;
      return v.toLocaleString('en-US', { minimumFractionDigits: digits || 0, maximumFractionDigits: digits === undefined ? 0 : digits });
    },
    kes: function (n, digits) {
      const v = Number(n) || 0;
      return (v < 0 ? '−' : '') + 'KES ' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: digits || 0, maximumFractionDigits: digits || 0 });
    },
    kesShort: function (v) {
      v = Number(v) || 0;
      const sign = v < 0 ? '−' : '';
      v = Math.abs(v);
      if (v >= 1000000) return sign + 'KES ' + (v / 1000000).toFixed(2).replace(/\.00$/, '') + 'M';
      if (v >= 1000) return sign + 'KES ' + (v / 1000).toFixed(v >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'K';
      return sign + 'KES ' + v;
    },
    pct: function (n, digits) { return (Number(n) || 0).toFixed(digits === undefined ? 1 : digits) + '%'; },
    date: function (iso) {
      if (!iso) return '—';
      const p = String(iso).slice(0, 10).split('-');
      if (p.length !== 3) return String(iso);
      return Number(p[2]) + ' ' + MONTHS[Number(p[1]) - 1] + ' ' + p[0];
    },
    shortDate: function (iso) {
      if (!iso) return '—';
      const p = String(iso).slice(0, 10).split('-');
      if (p.length !== 3) return String(iso);
      return Number(p[2]) + ' ' + MONTHS[Number(p[1]) - 1];
    },
    time: function (iso) { return iso && String(iso).length >= 16 ? String(iso).slice(11, 16) : ''; },
    dateTime: function (iso) {
      if (!iso) return '—';
      const d = fmt.date(iso); const t = fmt.time(iso);
      return t ? d + ', ' + t : d;
    },
    initials: function (name) {
      if (!name) return 'RW';
      const parts = String(name).trim().split(/\s+/).filter(Boolean);
      return ((parts[0] || '')[0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
    },
    esc: function (s) {
      return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; });
    },
    title: function (s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); },
    fileSize: function (bytes) {
      if (!bytes) return '—';
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1048576) return Math.round(bytes / 1024) + ' KB';
      return (bytes / 1048576).toFixed(1) + ' MB';
    }
  };

  /* ----------------------------- store core ----------------------------- */
  const store = {
    get state() { return state; },
    get storageOk() { return storageOk; },
    save: persist,
    reset: function () { state = RW.buildSeed(); persist(); return state; },
    nowIso: function () {
      const t = Date.parse(DEMO_BASE) + Math.max(0, (state.seq - 5020)) * 36000;
      const d = new Date(t);
      const p = function (n) { return String(n).padStart(2, '0'); };
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    },
    today: function () { return state.meta.demoDate; },
    nextSeq: function () { state.seq += 1; return state.seq; },
    nextRef: function (prefix) { return prefix + '-' + (state.seq + 1); },
    nextReceipt: function () { state.seq += 1; return 'RCT-' + (88500 + (state.seq - 5000)); },
    auditId: function () { state.seq += 1; return 'AUD-' + (1042 + (state.seq - 5020)); },
    log: function (o) {
      const ev = {
        id: store.auditId(), ts: store.nowIso(), actor: o.actor || 'Demo user', role: o.role || 'Demo', action: o.action || 'Action recorded',
        detail: o.detail || '', entity: o.entity || '—', tag: o.tag || 'general'
      };
      state.audit.unshift(ev);
      if (state.audit.length > 240) state.audit.length = 240;
      return ev;
    }
  };

  /* ----------------------------- calculations ---------------------------- */
  const calc = {
    propsFor: function (persona, st) {
      st = st || state;
      const all = st.properties;
      if (persona === 'tenant') return all.filter(function (p) { return p.id === 'kilimani'; });
      if (persona === 'landlord') return all.filter(function (p) { return p.ownerId === 'david'; });
      if (persona === 'manager' || persona === 'accountant') return all.filter(function (p) { return p.model === 'client'; });
      if (persona === 'owned') return all.filter(function (p) { return p.id === 'westlands'; });
      if (persona === 'caretaker') return all.filter(function (p) { return p.id === 'kilimani' || p.id === 'ruiru'; });
      if (persona === 'estate') return all.filter(function (p) { return p.id === 'estate'; });
      return [];
    },
    property: function (id) { return state.properties.find(function (p) { return p.id === id; }); },
    unit: function (id) { return state.units.find(function (u) { return u.id === id; }); },
    invoice: function (id) { return state.invoices.find(function (i) { return i.id === id; }); },
    payment: function (id) { return state.payments.find(function (p) { return p.id === id; }); },
    paymentByReceipt: function (receiptNo) { return state.payments.find(function (p) { return p.receiptNo === receiptNo; }); },
    request: function (id) { return state.requests.find(function (r) { return r.id === id; }); },
    invoiceBalance: function (inv) { return Math.max(0, inv.total - inv.paid); },
    invoiceStatus: function (inv) {
      if (inv.status === 'draft') return 'draft';
      if (inv.paid >= inv.total) return 'paid';
      if (inv.dueDate < state.meta.demoDate) return 'overdue';
      if (inv.paid > 0) return 'partial';
      return 'pending';
    },
    unitsForProps: function (propIds, occupiedOnly) {
      return state.units.filter(function (u) { return propIds.indexOf(u.propertyId) !== -1 && (!occupiedOnly || u.status === 'occupied'); });
    },
    occupiedRoll: function (propIds) {
      return calc.unitsForProps(propIds, true).reduce(function (s, u) { return s + u.rent; }, 0);
    },
    vacantRoll: function (propIds) {
      return state.units.filter(function (u) { return propIds.indexOf(u.propertyId) !== -1 && u.status === 'vacant'; }).reduce(function (s, u) { return s + u.rent; }, 0);
    },
    vacatedUnitsFor: function (propIds) {
      return state.units.filter(function (u) { return propIds.indexOf(u.propertyId) !== -1 && u.status === 'vacant'; });
    },
    openRequests: function (propIds) {
      return state.requests.filter(function (r) { return propIds.indexOf(r.propertyId) !== -1 && ['Resolved', 'Closed', 'Rejected'].indexOf(r.status) === -1; });
    },
    reconStats: function (st) {
      st = st || state;
      const rec = st.reconciliation;
      const openManual = rec.manualQueue.filter(function (q) { return q.status === 'open'; });
      const proposed = rec.autoMatches.filter(function (a) { return a.status === 'proposed'; });
      const accepted = rec.autoMatches.filter(function (a) { return a.status === 'accepted'; });
      const tracked = ['MAN-001', 'MAN-002', 'MAN-003', 'MAN-004', 'MAN-005'];
      let resolved = 0;
      if (rec.autoMatches.some(function (a) { return a.id === 'AUTO-001' && a.status === 'accepted'; })) resolved += 1;
      rec.manualQueue.forEach(function (q) { if ((tracked.indexOf(q.id) !== -1 || q.statementRow) && q.status === 'matched') resolved += 1; });
      const progress = Math.min(100, Math.round(72 + 28 * (resolved / 6)));
      return { openManual: openManual, proposed: proposed, accepted: accepted, resolved: resolved, progress: progress, excluded: rec.excluded, totalOpen: openManual.length + proposed.length };
    },
    /**
     * Cash-flow forecast for David Mwangi's 3 properties.
     * Deterministic illustrative model based on occupied rent roll, expected collection and seeded cost ratios.
     */
    landlordForecast: function (st) {
      st = st || state;
      const months = [
        { m: 'March 2026', collection: 0.93, nonRentIncome: 24000, expenses: 118000, vacancyCost: 72000 },
        { m: 'April 2026', collection: 0.94, nonRentIncome: 18000, expenses: 146000, vacancyCost: 72000 },
        { m: 'May 2026', collection: 0.95, nonRentIncome: 18000, expenses: 102000, vacancyCost: 0 }
      ];
      return months.map(function (x) {
        const gross = 820000 + x.nonRentIncome;
        const collected = Math.round((820000 * x.collection + x.nonRentIncome) / 100) * 100;
        const net = collected - x.expenses - x.vacancyCost;
        return Object.assign({}, x, { gross: gross, expectedIn: collected, net: net });
      });
    },
    /**
     * Rent-increase impact model. Illustrative only — uses demo rent roll and simple elasticities.
     */
    rentIncreaseModel: function (increasePct, reletDays, vacancyAssumption, noticeMonths) {
      const occupiedUnits = 19;
      const monthlyRoll = 820000;
      const annualRoll = monthlyRoll * 12;
      const avgMonthly = monthlyRoll / occupiedUnits;
      const notice = Math.max(1, Math.min(4, Number(noticeMonths) || 1));
      // More notice time (effective month further out) modestly reduces estimated turnover risk.
      const risk = Math.max(5, Math.min(75, 8 + Math.max(0, increasePct - 4) * 1.7 + reletDays * 0.2 + vacancyAssumption * 0.35 - (notice - 1) * 2.2));
      const grossChange = annualRoll * (increasePct / 100);
      const retainedUplift = grossChange * (1 - risk / 100);
      const transitionCost = occupiedUnits * (risk / 100) * ((avgMonthly / 30) * reletDays + avgMonthly * 0.4);
      const netAnnual = retainedUplift - transitionCost;
      const newAvgRent = Math.round(avgMonthly * (1 + increasePct / 100) / 100) * 100;
      return {
        increasePct: increasePct, reletDays: reletDays, vacancyAssumption: vacancyAssumption,
        annualRoll: annualRoll, grossChange: grossChange, turnoverRisk: risk, retainedUplift: retainedUplift,
        turnoverUnits: occupiedUnits * risk / 100, transitionCost: transitionCost, netAnnual: netAnnual,
        newAvgRent: newAvgRent, vacancySensitivity: Math.abs(netAnnual) * 0.012
      };
    },
    estateBudgetTotals: function (st) {
      st = st || state;
      const b = st.estate.budget;
      const budget = b.reduce(function (s, x) { return s + x.budget; }, 0);
      const actual = b.reduce(function (s, x) { return s + x.actual; }, 0);
      return { budget: budget, actual: actual, variance: budget - actual, variancePct: (budget - actual) / budget * 100, perHouseMonth: actual / st.estate.houses / 12 };
    },
    estatePendingApprovals: function (st) { st = st || state; return st.estate.approvals.filter(function (a) { return a.status === 'pending'; }); },
    openLeakAlerts: function (st) { st = st || state; return st.alerts.filter(function (a) { return a.type === 'leak' && ['open', 'acknowledged', 'escalated'].indexOf(a.status) !== -1; }); }
  };

  /* ----------------------------- ledger mutations ------------------------ */
  store.allocatePayment = function (o) {
    const inv = calc.invoice(o.invoiceId);
    if (!inv) throw new Error('Invoice not found');
    const u = calc.unit(inv.unitId);
    const amount = Math.round(Number(o.amount));
    const receiptNo = o.receiptNo || store.nextReceipt();
    const pay = {
      id: o.id || ('p-' + store.nextSeq()),
      ref: o.ref || ('SIM-' + store.nextSeq()),
      receiptNo: receiptNo,
      date: o.date || state.meta.demoDate,
      payer: o.payer || inv.tenantName,
      phone: o.phone || (u ? u.tenantPhone : '') || '',
      unitId: inv.unitId, propertyId: inv.propertyId, invoiceId: inv.id, amount: amount,
      method: o.method || 'M-Pesa', status: 'matched', source: o.source || 'Simulated M-Pesa', reconciledBy: o.reconciledBy || 'Auto-match',
      reconciledAt: store.nowIso(), note: o.note || '', simulated: !!o.simulated
    };
    state.payments.push(pay);
    inv.paid += amount;
    inv.credit = Math.max(0, inv.paid - inv.total);
    if (inv.paid >= inv.total) { inv.paidDate = state.meta.demoDate; inv.status = 'paid'; }
    else { inv.status = inv.dueDate < state.meta.demoDate ? 'overdue' : 'partial'; }
    if (inv.reminderSent && inv.paid >= inv.total) inv.reminderSent = false;
    // Put the new receipt into the Zoho "ready to sync" queue (demo integration boundary)
    const z = state.integrations.zoho;
    if (z && inv.propertyId !== 'estate' && !z.readyPayments.some(function (p) { return p.receiptNo === receiptNo; })) {
      z.readyPayments.unshift({ receiptNo: receiptNo, payer: pay.payer, ref: pay.ref, amount: amount, date: pay.date });
    }
    return pay;
  };

  init();

  window.RW = window.RW || {};
  RW.fmt = fmt;
  RW.store = store;
  RW.calc = calc;
})();
