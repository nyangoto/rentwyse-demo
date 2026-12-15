/* RentWyse click-through demo — onboarding core helpers (Acacia Court new-client setup) */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const CODE = '482913';
  const FROM = 'Acacia Court Apartments via RentWyse (simulated)';
  const REPLY_TO = 'accounts@acacia.example';

  const SAMPLE_UNITS = [
    { label: 'A-01', type: '1BR', rent: 38000, serviceCharge: 2500 },
    { label: 'A-02', type: '1BR', rent: 39000, serviceCharge: 2500 },
    { label: 'A-03', type: '2BR', rent: 52000, serviceCharge: 3500 },
    { label: 'B-01', type: '1BR', rent: 40000, serviceCharge: 2500 },
    { label: 'B-02', type: '2BR', rent: 54000, serviceCharge: 3500 },
    { label: 'B-03', type: '2BR', rent: 55000, serviceCharge: 3500 }
  ];

  const ROLE_INFO = {
    owner: { label: 'Owner / landlord', icon: 'briefcase', short: 'Owner', can: ['View portfolio collection, arrears, vacancy and yield', 'Review and approve maintenance above the threshold', 'Open owner statements and export PDF or CSV'], cannot: ['Cannot change bank routes or reconcile payments'] },
    manager: { label: 'Property manager', icon: 'grid', short: 'Manager', can: ['Create rent runs, invoices and reminders', 'Prepare owner statements and maintenance requests', 'Manage tenants, notices and documents'], cannot: ['Cannot approve costs reserved to the owner or committee'] },
    caretaker: { label: 'Caretaker', icon: 'key', short: 'Caretaker', can: ['See assigned properties and open tasks', 'Record meter readings, repair updates and alerts', 'Work offline and sync later'], cannot: ['No rent, owner, statement or bank data'] },
    accountant: { label: 'Accountant', icon: 'scale', short: 'Accountant', can: ['Reconcile payments and upload statements', 'Export to Zoho Books and manage eTIMS queues', 'Review the audit trail and statements'], cannot: ['Cannot approve maintenance or change invited users'] }
  };

  const SUGGESTED_TEAM = [
    { name: 'Samuel Kariuki', email: 'samuel.kariuki@acacia.example', role: 'owner', scope: 'all' },
    { name: 'Rita Wambui', email: 'rita.wambui@acacia.example', role: 'manager', scope: 'all' },
    { name: 'Daniel Mutiso', email: 'daniel.mutiso@acacia.example', role: 'caretaker', scope: 'acacia' },
    { name: 'Peter Njoroge', email: 'peter.njoroge@acacia.example', role: 'accountant', scope: 'all' }
  ];

  const MAP_FIELDS = [
    ['property', 'Property'], ['houseNo', 'House / unit number'], ['tenantName', 'Tenant name'], ['email', 'Email address'],
    ['phone', 'Phone number'], ['rent', 'Monthly rent (KES)'], ['leaseStart', 'Lease start date'], ['leaseEnd', 'Lease end date']
  ];
  const MAP_EXTRA = ['Tenant type', 'Deposit (KES)', 'Due day', 'Opening arrears (KES)', 'Opening credit (KES)', 'Notes'];
  const DEFAULT_MAPPING = { property: 'Property', houseNo: 'House No', tenantName: 'Tenant Name', email: 'Email', phone: 'Phone', rent: 'Rent (KES)', leaseStart: 'Lease Start', leaseEnd: 'Lease End' };
  const SOURCE_COLUMNS = ['Property', 'House No', 'Tenant Name', 'Tenant Type', 'Email', 'Phone', 'Rent (KES)', 'Deposit (KES)', 'Lease Start', 'Lease End', 'Due Day', 'Opening Arrears (KES)', 'Opening Credit (KES)', 'Notes'];

  const SAMPLE_TENANT_ROWS = [
    { rowNo: 2, property: 'Acacia Court', houseNo: 'A-01', tenantName: 'Mercy Wanjiku', tenantType: 'Individual', email: 'mercy.wanjiku@tenant.example', phone: '0712 000 101', rent: '38000', deposit: '38000', leaseStart: '01/04/2026', leaseEnd: '31/03/2027', dueDay: '5', openingArrears: '0', openingCredit: '0', notes: '' },
    { rowNo: 3, property: 'Acacia Court', houseNo: 'A-02', tenantName: 'Brian Omondi', tenantType: 'Individual', email: 'brian.omondi@tenant.example', phone: '+254 722 000 102', rent: '39000', deposit: '39000', leaseStart: '01/04/2026', leaseEnd: '31/03/2027', dueDay: '5', openingArrears: '12000', openingCredit: '0', notes: 'Opening arrears agreed to be cleared by 30 April' },
    { rowNo: 4, property: 'Acacia Court', houseNo: 'A-03', tenantName: 'Omondi Family Trust', tenantType: 'Corporate', email: 'billing@omondifamily.example', phone: '0733 000 103', rent: '52000', deposit: '52000', leaseStart: '01/04/2026', leaseEnd: '31/03/2027', dueDay: '5', openingArrears: '0', openingCredit: '5000', notes: 'Corporate lease; credit brought forward' },
    { rowNo: 5, property: 'Acacia Court', houseNo: 'B-01', tenantName: 'Cynthia Achieng', tenantType: 'Individual', email: '', phone: '0712 000 101', rent: '40000', deposit: '40000', leaseStart: '01/04/2026', leaseEnd: '31/03/2027', dueDay: '5', openingArrears: '0', openingCredit: '0', notes: 'No email on file — assisted activation' },
    { rowNo: 6, property: 'Acacia Court', houseNo: 'B-02', tenantName: 'David Kiprop', tenantType: 'Individual', email: 'david.kiprop@tenant.example', phone: '0700 000 105', rent: '54000', deposit: '54000', leaseStart: '31/02/2026', leaseEnd: '31/03/2027', dueDay: '5', openingArrears: '0', openingCredit: '0', notes: 'Malformed lease start date in old export' },
    { rowNo: 7, property: 'Acacia Court', houseNo: 'B-03', tenantName: 'Esther Nyambura', tenantType: 'Individual', email: 'esther.nyambura@tenant.example', phone: '0700 000 106', rent: '55000', deposit: '55000', leaseStart: '01/04/2026', leaseEnd: '31/03/2027', dueDay: '5', openingArrears: '0', openingCredit: '0', notes: '' },
    { rowNo: 8, property: 'Acacia Court', houseNo: 'A-01', tenantName: 'Mercy Wanjiku', tenantType: 'Individual', email: 'mercy.wanjiku@tenant.example', phone: '0712 000 101', rent: '38000', deposit: '38000', leaseStart: '01/04/2026', leaseEnd: '31/03/2027', dueDay: '5', openingArrears: '0', openingCredit: '0', notes: 'Duplicate line from old export' },
    { rowNo: 9, property: 'Acacia Court', houseNo: 'C-09', tenantName: 'Unmatched Legacy Row', tenantType: 'Individual', email: 'legacy@tenant.example', phone: '0700 000 108', rent: '42000', deposit: '42000', leaseStart: '01/04/2026', leaseEnd: '31/03/2027', dueDay: '5', openingArrears: '0', openingCredit: '0', notes: 'Unit not in the property register' }
  ];

  function S() { return RW.store.state; }
  function OB() { return S().onboarding; }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function emailOk(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim()); }
  function normPhone(v) {
    let s = String(v || '').replace(/[^\d+]/g, '');
    if (s.indexOf('+254') === 0) s = '0' + s.slice(4);
    else if (s.indexOf('254') === 0) s = '0' + s.slice(3);
    return s;
  }
  function normUnit(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function parseAmount(v) {
    if (v === null || v === undefined || v === '') return 0;
    const n = Number(String(v).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) ? n : NaN;
  }
  function parseDMY(v) {
    const s = String(v || '').trim(); const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (!m) return null;
    const d = Number(m[1]), mo = Number(m[2]), y = Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    const dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
  }
  function initials(name) { return fmt.initials(name); }

  function ensureRoutes(ob) {
    ob = ob || OB();
    (ob.properties || []).forEach(function (p) {
      if (!ob.money.routes[p.id]) {
        const sample = p.id === 'acacia';
        ob.money.routes[p.id] = { method: 'M-Pesa Paybill', paybill: sample ? '522533' : '', accountRef: sample ? 'ACACIA' : '', accountOwner: ob.org.legalName || p.name, settlement: sample ? 'Equity Bank •••• 4471 (synthetic)' : '', status: 'unverified', verifiedAt: null, verifiedBy: null };
      }
    });
  }

  function ensureDraft(step) {
    const f = RW.uiState.flow; if (!f.onboarding) f.onboarding = { _step: null };
    const fo = f.onboarding; const ob = OB();
    if (fo._step !== step) {
      fo._step = step;
      if (step === 1) fo.orgDraft = clone(ob.org);
      if (step === 2) {
        fo.propertyDraft = { name: '', location: '', typeLabel: '', ownerName: ob.org.billingContact || '', ownerEmail: '' };
        const pid = ob.properties[0] ? ob.properties[0].id : '';
        fo.unitDraft = { propertyId: pid, label: '', type: '1BR', rent: '', serviceCharge: '', deposit: '' };
      }
      if (step === 3) { ensureRoutes(ob); fo.routeDrafts = clone(ob.money.routes); fo.rulesDraft = clone(ob.money.rules); }
      if (step === 4) fo.personDraft = { name: '', email: '', role: 'caretaker', scope: (ob.properties[0] ? ob.properties[0].id : 'all') };
      if (step === 6) fo.openingDraft = clone(ob.opening);
      if (step === 7) fo.signoffDraft = { name: ob.goLive.signedOffBy || ob.org.billingContact || '', confirm: !!ob.goLive.signedOffBy };
    }
    return fo;
  }
  function ensureInboxFlow() {
    const f = RW.uiState.flow; const ob = OB();
    if (!f.inbox) {
      const msgs = (ob.inbox.messages || []).slice().sort(function (a, b) { return a.sentAt < b.sentAt ? 1 : -1; });
      f.inbox = { selectedId: msgs[0] ? msgs[0].id : null, stage: 'message', error: null, autoSelected: true };
    }
    return f.inbox;
  }
  function ensureInviteFlow() { const f = RW.uiState.flow; if (!f.invites) f.invites = { error: null, testError: null }; return f.invites; }

  /* ----------------------------- step completion ----------------------------- */
  function orgDone(ob) { return !!(ob.org.saved && ob.org.legalName && ob.org.legalName.trim().length >= 2 && emailOk(ob.org.billingEmail)); }
  function propsDone(ob) { return (ob.properties || []).length > 0 && (ob.units || []).length > 0; }
  function moneyDone(ob) { ensureRoutes(ob); return !!(ob.money.saved && (ob.properties || []).length > 0 && ob.properties.every(function (p) { const r = ob.money.routes[p.id]; return r && r.status === 'demo_verified'; })); }
  function peopleDone(ob) { const ps = ob.people || []; return ps.some(function (p) { return p.role === 'owner'; }) && ps.some(function (p) { return p.role === 'caretaker'; }) && ps.length >= 2; }
  function importDone(ob) { return !!(ob.import && ob.import.committed && (ob.tenants || []).length > 0); }
  function openingDone(ob) { return !!(ob.opening && ob.opening.confirmed); }
  function steps(ob) {
    ob = ob || OB();
    return [
      { n: 1, key: 'org', title: 'Organisation & plan', short: 'Organisation', icon: 'briefcase', done: orgDone(ob), hint: 'Legal name, billing contact, KRA PIN, plan at go-live.' },
      { n: 2, key: 'properties', title: 'Properties & units', short: 'Properties', icon: 'building', done: propsDone(ob), hint: 'Load the synthetic register or add your own property and units.' },
      { n: 3, key: 'money', title: 'Money & rules', short: 'Money', icon: 'wallet', done: moneyDone(ob), hint: 'Payment route per property, rent rules and approval threshold.' },
      { n: 4, key: 'people', title: 'People & permissions', short: 'People', icon: 'users', done: peopleDone(ob), hint: 'Owner, manager, caretaker and accountant with scoped access.' },
      { n: 5, key: 'import', title: 'Import tenants', short: 'Tenants', icon: 'upload', done: importDone(ob), hint: 'Upload the Excel/CSV register, map columns, resolve issues and commit.' },
      { n: 6, key: 'opening', title: 'Opening position', short: 'Opening', icon: 'coins', done: openingDone(ob), hint: 'Cutover date, opening arrears, credits, deposits and shadow run.' },
      { n: 7, key: 'golive', title: 'Review & go live', short: 'Go live', icon: 'flag', done: !!(ob.goLive && ob.goLive.live), hint: 'Readiness checklist, test email, rent-run preview, sign-off and launch.' }
    ];
  }
  function setupPct(ob) { const s = steps(ob).slice(0, 6); return Math.round(s.filter(function (x) { return x.done; }).length / s.length * 100); }
  function nextStep(ob) { const s = steps(ob); for (let i = 0; i < 6; i++) { if (!s[i].done) return s[i].n; } return ob.goLive && ob.goLive.live ? 7 : 7; }
  function planFor(ob) { if (!ob.units || !ob.units.length) return null; return RW.public.planFor(ob.units.length); }
  function moneyTotals(ob) {
    const ts = ob.tenants || [];
    return {
      arrears: ts.reduce(function (s, t) { return s + (Number(t.openingArrears) || 0); }, 0),
      credits: ts.reduce(function (s, t) { return s + (Number(t.openingCredit) || 0); }, 0),
      deposits: ts.reduce(function (s, t) { return s + (Number(t.deposit) || 0); }, 0),
      rents: ts.reduce(function (s, t) { return s + (Number(t.rent) || 0); }, 0),
      service: ts.reduce(function (s, t) { return s + (Number(t.serviceCharge) || 0); }, 0)
    };
  }

  /* ----------------------------- import validation ----------------------------- */
  function validateImport(ob) {
    ob = ob || OB(); const imp = ob.import || {}; const raw = imp.raw || []; const res = imp.resolutions || {};
    const seen = {}; const flags = {};
    raw.forEach(function (r) {
      const key = normUnit(r.houseNo) + '|' + String(r.tenantName || '').trim().toLowerCase() + '|' + String(r.leaseStart || '').trim();
      if (seen[key]) { flags[r.rowNo] = { duplicate: true, of: seen[key] }; } else { seen[key] = r.rowNo; flags[r.rowNo] = {}; }
    });
    const phoneFirst = {};
    raw.forEach(function (r) {
      if (flags[r.rowNo].duplicate) return;
      const p = normPhone(r.phone); if (!p) return;
      if (!phoneFirst[p]) phoneFirst[p] = r.rowNo;
    });
    const rows = raw.map(function (r) {
      r = r || {}; const rowNo = r.rowNo; const fl = flags[rowNo] || {}; const rr = res[rowNo] || {};
      if (fl.duplicate) {
        return { rowNo: rowNo, data: r, propertyId: null, unitId: null, leaseStart: null, leaseEnd: null, included: false, status: 'duplicate', messages: [{ level: 'info', text: 'Duplicate of row ' + fl.of + ' — same unit, tenant and lease start. Skipped automatically.' }] };
      }
      if (rr.ignored) {
        return { rowNo: rowNo, data: r, propertyId: null, unitId: null, leaseStart: null, leaseEnd: null, included: false, status: 'ignored', messages: [{ level: 'info', text: 'Ignored by reviewer — will not be imported.' }] };
      }
      const messages = []; let error = false;
      const property = (ob.properties || []).find(function (p) { return p.name.trim().toLowerCase() === String(r.property || '').trim().toLowerCase(); });
      let unit = property ? (ob.units || []).find(function (u) { return u.propertyId === property.id && normUnit(u.label) === normUnit(r.houseNo); }) : null;
      if (!property) { messages.push({ level: 'error', code: 'property', text: 'Property “' + r.property + '” is not in the register.' }); error = true; }
      else if (!unit) { messages.push({ level: 'error', code: 'unit', text: 'Unit ' + r.houseNo + ' was not found at ' + property.name + '. Check the unit register or ignore the row.', action: 'ignore' }); error = true; }
      let leaseStart = parseDMY(r.leaseStart), dateFixed = false;
      const leaseEnd = parseDMY(r.leaseEnd);
      if (!leaseStart) {
        if (rr.leaseStart && (parseDMY(rr.leaseStart) || /^\d{4}-\d{2}-\d{2}$/.test(rr.leaseStart))) { leaseStart = parseDMY(rr.leaseStart) || rr.leaseStart; dateFixed = true; messages.push({ level: 'info', text: 'Lease start fixed to ' + fmt.date(leaseStart) + ' (was “' + r.leaseStart + '”).' }); }
        else { messages.push({ level: 'error', code: 'date', text: 'Lease start “' + (r.leaseStart || '') + '” is not a valid date.', action: 'fix_date', suggested: ob.opening.cutoverDate || '2026-04-01' }); error = true; }
      }
      if (!leaseEnd) { messages.push({ level: 'error', code: 'date', text: 'Lease end “' + (r.leaseEnd || '') + '” is not a valid date.' }); error = true; }
      else if (leaseStart && leaseEnd <= leaseStart) { messages.push({ level: 'error', code: 'date', text: 'Lease end must be after lease start.' }); error = true; }
      const email = String(r.email || '').trim(); let deferred = false;
      if (!email) {
        deferred = true; const ack = !!rr.noEmail;
        messages.push({ level: ack ? 'info' : 'warning', code: 'no_email', acknowledged: ack, action: ack ? null : 'ack_no_email', text: ack ? 'No email — invite deferred; an assisted activation letter will be prepared.' : 'No email address. Defer the invitation and prepare an assisted activation letter.' });
        if (!ack) error = true;
      } else if (!emailOk(email)) { messages.push({ level: 'error', code: 'email', text: 'Email “' + email + '” is not valid.' }); error = true; }
      const phone = normPhone(r.phone);
      if (!/^(07|01)\d{8}$/.test(phone)) { messages.push({ level: 'error', code: 'phone', text: 'Phone “' + (r.phone || '') + '” is not a valid Kenyan mobile number.' }); error = true; }
      else if (phoneFirst[phone] && phoneFirst[phone] !== rowNo) {
        const first = phoneFirst[phone]; const ack = !!rr.sharedPhone;
        messages.push({ level: ack ? 'info' : 'warning', code: 'shared_phone', acknowledged: ack, action: ack ? null : 'ack_shared_phone', text: ack ? 'Shared phone accepted — also used on row ' + first + '.' : 'Phone ' + fmt.esc(String(r.phone)) + ' is also used on row ' + first + ' (shared family phone).' });
        if (!ack) error = true;
      }
      const rent = parseAmount(r.rent), deposit = parseAmount(r.deposit), ar = parseAmount(r.openingArrears), cr = parseAmount(r.openingCredit);
      if (!isFinite(rent) || rent <= 0) { messages.push({ level: 'error', code: 'rent', text: 'Rent must be a number greater than zero.' }); error = true; }
      if (!isFinite(deposit) || deposit < 0) { messages.push({ level: 'error', code: 'deposit', text: 'Deposit must be a valid number.' }); error = true; }
      const hasWarning = messages.some(function (m) { return m.level === 'warning' || m.acknowledged; });
      const status = error ? 'error' : hasWarning ? 'warning' : 'valid';
      return {
        rowNo: rowNo, data: r, propertyId: property ? property.id : null, unitId: unit ? unit.id : null, unitLabel: unit ? unit.label : null, propertyName: property ? property.name : null,
        tenantName: r.tenantName, email: email, phone: phone, rawPhone: r.phone, leaseStart: leaseStart, leaseEnd: leaseEnd, dateFixed: dateFixed, rent: rent, deposit: deposit, openingArrears: ar || 0, openingCredit: cr || 0,
        tenantType: r.tenantType || 'Individual', dueDay: Number(r.dueDay) || (ob.money.rules.dueDay || 5), notes: r.notes || '', deferred: deferred,
        messages: messages, status: status, included: !error, hasWarning: hasWarning
      };
    });
    const counts = { valid: 0, warning: 0, error: 0, duplicate: 0, ignored: 0 };
    rows.forEach(function (r) { counts[r.status] += 1; });
    const included = rows.filter(function (r) { return r.included; });
    const blockers = rows.filter(function (r) { return r.status === 'error'; }).length;
    const acceptedWarnings = rows.reduce(function (s, r) { return s + r.messages.filter(function (m) { return m.acknowledged; }).length; }, 0);
    return { rows: rows, counts: counts, included: included, blockers: blockers, acceptedWarnings: acceptedWarnings, duplicates: counts.duplicate, ignored: counts.ignored, canCommit: blockers === 0 && included.length > 0, totals: { arrears: included.reduce(function (s, r) { return s + r.openingArrears; }, 0), credits: included.reduce(function (s, r) { return s + r.openingCredit; }, 0), deposits: included.reduce(function (s, r) { return s + r.deposit; }, 0), rents: included.reduce(function (s, r) { return s + (r.rent || 0); }, 0) } };
  }

  /* ----------------------------- invitations ----------------------------- */
  function scopeLabel(scope, ob) {
    if (!scope || scope === 'all') return 'All properties';
    const p = (ob.properties || []).find(function (x) { return x.id === scope; });
    return p ? p.name : 'Property removed';
  }
  function recipients(ob) {
    ob = ob || OB(); const out = [];
    (ob.people || []).forEach(function (p) {
      const info = ROLE_INFO[p.role] || { label: p.role, short: p.role };
      const key = 'person:' + p.id; const s = (ob.invitations.sent || {})[key];
      let status = s ? (s.activatedAt ? 'activated' : 'sent') : 'ready';
      out.push({ key: key, kind: 'person', id: p.id, name: p.name, email: p.email, roleKey: p.role, roleLabel: info.label, scopeLabel: scopeLabel(p.scope, ob), deferred: false, status: status, sent: s || null });
    });
    (ob.tenants || []).forEach(function (t) {
      const key = 'tenant:' + t.id; const s = (ob.invitations.sent || {})[key];
      let status;
      if (!t.email) status = 'deferred';
      else if (s) status = s.activatedAt ? 'activated' : 'sent';
      else if (ob.invitations.holdTenantInvites) status = 'held';
      else status = 'ready';
      out.push({ key: key, kind: 'tenant', id: t.id, name: t.name, email: t.email || '', roleKey: 'tenant', roleLabel: 'Tenant', scopeLabel: t.unitLabel + ' · ' + t.propertyName, deferred: !t.email, status: status, sent: s || null, tenant: t });
    });
    return out;
  }
  function findRecipient(key) { const r = recipients(OB()).find(function (x) { return x.key === key; }); if (r) return r; return null; }
  function inviteCounts(ob) {
    const rs = recipients(ob);
    return {
      total: rs.length,
      withEmail: rs.filter(function (r) { return !r.deferred; }).length,
      deferred: rs.filter(function (r) { return r.deferred; }).length,
      sent: rs.filter(function (r) { return r.status === 'sent' || r.status === 'activated'; }).length,
      activated: rs.filter(function (r) { return r.status === 'activated'; }).length,
      held: rs.filter(function (r) { return r.status === 'held'; }).length,
      ready: rs.filter(function (r) { return r.status === 'ready'; }).length,
      unsent: rs.filter(function (r) { return !r.deferred && !r.sent; }).length
    };
  }
  function sendCandidates(ob) { return recipients(ob).filter(function (r) { return r.status === 'ready'; }); }
  function sendLabel(ob) {
    const rs = recipients(ob); const cands = rs.filter(function (r) { return r.status === 'ready'; });
    if (!ob.invitations.reviewed) return 'Review the invitation list to enable sending';
    if (!rs.length) return 'Nothing to send yet';
    if (!cands.length) {
      const held = rs.filter(function (r) { return r.status === 'held'; }).length;
      if (held) return 'Staff invitations sent — ' + held + ' tenant invitation' + (held === 1 ? '' : 's') + ' held until go-live';
      if (rs.some(function (r) { return r.status === 'sent' || r.status === 'activated'; })) return 'All email invitations sent';
      return 'No email invitations pending';
    }
    const staff = cands.filter(function (r) { return r.kind === 'person'; }).length; const tenants = cands.filter(function (r) { return r.kind === 'tenant'; }).length;
    if (staff && tenants) return 'Send ' + staff + ' staff + ' + tenants + ' tenant invitations';
    if (staff) return 'Send ' + staff + ' staff invitation' + (staff === 1 ? '' : 's') + (ob.invitations.holdTenantInvites && rs.some(function (r) { return r.status === 'held'; }) ? ' — tenants held' : '');
    return 'Send ' + tenants + ' tenant invitation' + (tenants === 1 ? '' : 's');
  }
  function accessFor(roleKey) {
    if (roleKey === 'owner') return ['Portfolio collection, arrears, vacancy and yield', 'Approve maintenance above KES 25,000', 'Owner statements, forecasts and exports'];
    if (roleKey === 'manager') return ['Rent runs, invoices and reminders', 'Reconciliation, notices and owner statements', 'Maintenance, tenants and documents'];
    if (roleKey === 'caretaker') return ['Assigned property tasks and notices', 'Meter readings, repairs and sensor alerts', 'No rent, owner, statement or bank data'];
    if (roleKey === 'accountant') return ['Reconciliation and statement uploads', 'Zoho Books and eTIMS queues', 'Audit trail and clean accounting exports'];
    return ['Your invoice, receipts and running statement', 'Service requests and resolution updates', 'Lease summary and requested documents'];
  }
  function inviteContent(rec, ob) {
    const orgName = ob.org.legalName || 'Acacia Court Apartments';
    const first = String(rec.name || 'there').split(' ')[0];
    const ctx = { orgName: orgName, first: first, replyTo: ob.org.billingEmail || REPLY_TO };
    if (rec.kind === 'tenant') {
      const t = rec.tenant || {};
      if (rec.deferred) {
        return Object.assign(ctx, {
          subject: 'Assisted activation letter — Unit ' + t.unitLabel + ', ' + t.propertyName, title: 'Assisted activation letter', preheader: 'No email on file — manager or caretaker assisted activation.',
          intro: 'No email address is on file for ' + rec.name + ', so this invitation is prepared as an assisted activation letter for Unit ' + t.unitLabel + ', ' + t.propertyName + '.',
          bullets: ['Print or share this letter with the tenant', 'The manager or caretaker helps the tenant add a verified email address', 'The tenant then signs in with an email code or Google — no password is created'],
          note: 'No email was sent. No balance, ID number or other tenant data is included in this letter.', cta: null, deferred: true
        });
      }
      return Object.assign(ctx, {
        subject: 'Your tenant portal for ' + t.propertyName + ' · Unit ' + t.unitLabel,
        title: 'Hello ' + first + ', your tenant portal is ready',
        preheader: t.propertyName + ' · Unit ' + t.unitLabel + ' · activate with an email code or Google.',
        intro: orgName + ' has invited you to access your tenant portal for Unit ' + t.unitLabel + ', ' + t.propertyName + '.',
        bullets: ['View your rent invoice and receipts', 'Download your statement and lease summary', 'Request repairs and report issues', 'Upload documents requested by management'],
        note: 'You are receiving this because you are listed as the tenant for Unit ' + t.unitLabel + '. This email does not include your balance or personal documents. Login uses a six-digit email code or Google — no password is created or sent.', cta: 'Activate your tenant account'
      });
    }
    const pInfo = ROLE_INFO[rec.roleKey] || { label: rec.roleLabel };
    if (rec.roleKey === 'owner') return Object.assign(ctx, { subject: 'You’re set up to view ' + orgName + ' on RentWyse', title: 'Welcome, ' + first, preheader: 'Owner access for ' + rec.scopeLabel + '.', intro: orgName + ' has been set up on RentWyse. You have been added as ' + pInfo.label + ' for ' + rec.scopeLabel + '.', bullets: accessFor('owner'), note: 'You will only see your own portfolio, owner statements and approvals. Login uses a six-digit email code or Google — no password is created or sent.', cta: 'Activate your owner account' });
    if (rec.roleKey === 'manager') return Object.assign(ctx, { subject: 'You’ve been invited to manage ' + orgName + ' on RentWyse', title: 'Hello ' + first + ', your manager workspace is ready', preheader: 'Manage ' + rec.scopeLabel + ' with owner-ready records.', intro: 'You have been added as ' + pInfo.label + ' for ' + rec.scopeLabel + '.', bullets: accessFor('manager'), note: 'Login uses a six-digit email code or Google — no password is created or sent.', cta: 'Activate your manager account' });
    if (rec.roleKey === 'caretaker') return Object.assign(ctx, { subject: 'Your caretaker workspace for ' + rec.scopeLabel + ' is ready', title: 'Hello ' + first + ', here are your assigned properties', preheader: rec.scopeLabel + ' · tasks, meter readings and alerts.', intro: 'You have been added as ' + pInfo.label + ' for ' + rec.scopeLabel + '.', bullets: accessFor('caretaker'), note: 'This role never shows rent, owner, statement or bank data. Manual meter readings work offline. Login uses a six-digit email code or Google.', cta: 'Activate your caretaker account' });
    return Object.assign(ctx, { subject: 'Ledger access: ' + orgName + ' on RentWyse', title: 'Hello ' + first + ', ledger access is ready', preheader: 'Reconciliation, statements and clean exports for ' + rec.scopeLabel + '.', intro: 'You have been added as ' + pInfo.label + ' for ' + rec.scopeLabel + '.', bullets: accessFor('accountant'), note: 'You will see the reconciled ledger and audit trail. Login uses a six-digit email code or Google — no password is created or sent.', cta: 'Activate your accountant account' });
  }
  function emailHtml(rec, ob) {
    const c = inviteContent(rec, ob);
    return '<div class="email-card" role="document" aria-label="Invitation email preview">' +
      '<div class="email-meta"><div><span class="label">From</span>' + e(FROM) + '</div><div><span class="label">Reply-to</span>' + e(ob.org.billingEmail || REPLY_TO) + '</div><div><span class="label">To</span>' + (rec.email ? e(rec.email) : '<em>No email on file — assisted letter</em>') + '</div></div>' +
      '<div class="email-head"><div class="email-logo">' + RW.public.logoSvg() + '<div><b>{{ORG}}</b><span>Tenant &amp; property portal</span></div></div>'.replace('{{ORG}}', e(c.orgName)) + '<span class="pill dark">' + (rec.deferred ? 'Assisted activation' : 'Secure invitation') + '</span></div>' +
      '<div class="email-body"><div class="tag">' + e(c.subject) + '</div><h2>' + e(c.title) + '</h2><p class="email-pre">' + e(c.preheader) + '</p><p>' + e(c.intro) + '</p>' +
      '<ul class="email-list">' + c.bullets.map(function (b) { return '<li>' + RW.icon('check', 14) + '<span>' + e(b) + '</span></li>'; }).join('') + '</ul>' +
      (c.cta ? '<div class="email-cta-row"><span class="btn gold email-fake-btn">' + e(c.cta) + ' ' + RW.icon('right', 14) + '</span><span class="tiny muted">Single-use activation link (simulated)</span></div>' : '') +
      '<div class="email-note">' + RW.icon(c.deferred ? 'printer' : 'shield', 15) + '<span>' + e(c.note) + '</span></div>' +
      '<p class="email-sign">Regards,<br><strong>' + e(c.orgName) + '</strong><br><span class="muted">Invited via RentWyse · synthetic demo</span></p></div>' +
      '<div class="email-foot">' + RW.icon('lock', 13) + ' Login is by email confirmation code or Google. Never share your code. This is a simulated email — nothing was sent outside this browser.</div></div>';
  }
  function invitePreviewSpec(kind, id) {
    const ob = OB(); const key = kind + ':' + id; const rec = findRecipient(key);
    if (!rec) return { title: 'Invitation preview', body: ui.empty('mail', 'Recipient not found', 'The recipient may have been removed or the tenant register has not been committed yet.'), footer: '<button type="button" class="btn" data-action="close-modal">Close</button>' };
    const note = rec.deferred ? '<div class="callout warn" style="margin:12px 0 0">' + RW.icon('info', 17) + '<div><strong>No email on file.</strong> This letter is for assisted activation. Add an email on the Invitations screen to send a digital invitation.</div></div>' : (!rec.sent ? '<div class="callout info" style="margin:12px 0 0">' + RW.icon('info', 17) + '<div><strong>Preview only.</strong> Nothing has been sent. Once the invitation is released, the recipient receives this message in the simulated inbox.</div></div>' : '');
    return { eyebrow: 'Invitations · Email preview', title: 'Email preview — ' + rec.name, subtitle: 'From ' + FROM + ' · to ' + (rec.email || 'no email on file'), body: emailHtml(rec, ob) + note, footer: '<button type="button" class="btn" data-action="close-modal">Close</button>' + (rec.kind === 'tenant' && rec.deferred ? '<button type="button" class="btn primary" data-action="open-edit-invite-email" data-key="' + e(rec.key) + '">Add an email address</button>' : ''), size: 'lg' };
  }
  function logInvite(ob, event, detail) {
    ob.invitations.log = ob.invitations.log || [];
    ob.invitations.log.unshift({ at: RW.store.nowIso(), event: event, detail: detail });
    if (ob.invitations.log.length > 60) ob.invitations.log.length = 60;
  }

  /* ----------------------------- go-live readiness ----------------------------- */
  function readiness(ob) {
    ob = ob || OB();
    const routes = (ob.properties || []).map(function (p) { return ob.money.routes[p.id]; });
    const verified = routes.filter(function (r) { return r && r.status === 'demo_verified'; }).length;
    const v = importDone(ob) ? null : (ob.import.raw ? validateImport(ob) : null);
    const gates = [
      { key: 'org', title: 'Organisation & pricing saved', detail: orgDone(ob) ? ob.org.legalName + ' · ' + (planFor(ob) ? planFor(ob).units + ' units on the ' + planFor(ob).plan : 'plan confirmed at go-live') : 'Save the legal name, billing email and plan.', done: orgDone(ob), action: 'step', step: 1, btn: 'Open' },
      { key: 'props', title: 'Properties and units loaded', detail: propsDone(ob) ? (ob.properties.length + ' propert' + (ob.properties.length === 1 ? 'y' : 'ies') + ' · ' + ob.units.length + ' units · ' + fmt.kes(ob.units.reduce(function (s, u) { return s + u.rent; }, 0)) + ' monthly rent roll') : 'Load the synthetic register or add a property and units.', done: propsDone(ob), action: 'step', step: 2, btn: 'Open' },
      { key: 'money', title: 'Payment routes verified', detail: (ob.properties.length ? verified + ' of ' + ob.properties.length + ' route' + (ob.properties.length === 1 ? '' : 's') + ' verified · rules ' + (ob.money.saved ? 'saved' : 'not saved') : 'Add a property first, then verify its collection route.'), done: moneyDone(ob), action: 'step', step: 3, btn: 'Open' },
      { key: 'people', title: 'Team added with scoped access', detail: (ob.people.length ? ob.people.length + ' people · owner ' + (ob.people.some(function (p) { return p.role === 'owner'; }) ? 'added' : 'missing') + ' · caretaker ' + (ob.people.some(function (p) { return p.role === 'caretaker'; }) ? 'added' : 'missing') : 'Add at least an owner and a caretaker.'), done: peopleDone(ob), action: 'step', step: 4, btn: 'Open' },
      { key: 'import', title: 'Tenant register imported and issues resolved', detail: importDone(ob) ? (ob.tenants.length + ' tenancies committed · batch ' + ob.import.batchId + ' · ' + fmt.kes(ob.opening.arrears || moneyTotals(ob).arrears) + ' opening arrears') : (v ? (v.blockers + ' blocker' + (v.blockers === 1 ? '' : 's') + ' remaining · ' + v.included.length + ' row' + (v.included.length === 1 ? '' : 's') + ' ready') : 'Upload the tenant register, validate it and commit.'), done: importDone(ob), action: 'step', step: 5, btn: 'Open' },
      { key: 'opening', title: 'Opening position confirmed', detail: openingDone(ob) ? ('Cutover ' + fmt.date(ob.opening.cutoverDate) + ' · first billing ' + fmt.date(ob.opening.firstBillingDate) + ' · ' + (ob.opening.shadowRun ? 'shadow cycle on' : 'shadow cycle off')) : 'Confirm cutover date, opening arrears, credits and deposits.', done: openingDone(ob), action: 'step', step: 6, btn: 'Open' },
      { key: 'invites', title: 'Invitations reviewed and test email sent', detail: (ob.invitations.reviewed ? 'Invitation list reviewed' : 'Review recipients and email content') + ' · ' + (ob.goLive.testEmailSentAt ? 'test delivered ' + fmt.dateTime(ob.goLive.testEmailSentAt) : 'test email not sent'), done: !!(ob.invitations.reviewed && ob.goLive.testEmailSentAt), action: 'invites', btn: 'Review invitations' },
      { key: 'preview', title: 'First rent run previewed', detail: ob.goLive.preview ? (ob.goLive.preview.count + ' preview invoices · ' + fmt.kes(ob.goLive.preview.total) + ' · preview only, nothing issued') : 'Run a preview from the committed tenants and opening position.', done: !!ob.goLive.preview, action: 'preview', btn: ob.goLive.preview ? 'Refresh preview' : 'Run preview' },
      { key: 'signoff', title: 'Go-live sign-off recorded', detail: ob.goLive.signedOffAt ? ('Signed off by ' + ob.goLive.signedOffBy + ' · ' + fmt.dateTime(ob.goLive.signedOffAt)) : 'A named person confirms the data, routes and invitations are ready.', done: !!ob.goLive.signedOffAt, action: 'signoff', step: 7, btn: 'Open go-live' }
    ];
    return { gates: gates, done: gates.filter(function (g) { return g.done; }).length, total: gates.length, pct: Math.round(gates.filter(function (g) { return g.done; }).length / gates.length * 100), canGoLive: gates.every(function (g) { return g.done; }) };
  }
  function resetSignoff(ob, includePreview) {
    if (ob.goLive.live) return;
    ob.goLive.signedOffBy = null; ob.goLive.signedOffAt = null;
    if (includePreview) ob.goLive.preview = null;
    const f = RW.uiState.flow;
    if (f.onboarding) { f.onboarding.signoffDraft = null; f.onboarding._step = null; f.onboarding.signoffError = null; }
  }
  function goLiveMissing(ob) { return readiness(ob).gates.filter(function (g) { return !g.done; }); }

  RW.onb = {
    CODE: CODE, FROM: FROM, REPLY_TO: REPLY_TO, SAMPLE_UNITS: SAMPLE_UNITS, SUGGESTED_TEAM: SUGGESTED_TEAM, SAMPLE_TENANT_ROWS: SAMPLE_TENANT_ROWS, MAP_FIELDS: MAP_FIELDS, MAP_EXTRA: MAP_EXTRA, DEFAULT_MAPPING: DEFAULT_MAPPING, SOURCE_COLUMNS: SOURCE_COLUMNS, ROLE_INFO: ROLE_INFO,
    S: S, OB: OB, clone: clone, emailOk: emailOk, normPhone: normPhone, normUnit: normUnit, parseAmount: parseAmount, parseDMY: parseDMY, initials: initials,
    ensureRoutes: ensureRoutes, ensureDraft: ensureDraft, ensureInboxFlow: ensureInboxFlow, ensureInviteFlow: ensureInviteFlow,
    orgDone: orgDone, propsDone: propsDone, moneyDone: moneyDone, peopleDone: peopleDone, importDone: importDone, openingDone: openingDone,
    steps: steps, setupPct: setupPct, nextStep: nextStep, planFor: planFor, moneyTotals: moneyTotals,
    validateImport: validateImport, recipients: recipients, findRecipient: findRecipient, inviteCounts: inviteCounts, sendCandidates: sendCandidates, sendLabel: sendLabel, accessFor: accessFor,
    inviteContent: inviteContent, emailHtml: emailHtml, invitePreviewSpec: invitePreviewSpec, logInvite: logInvite,
    readiness: readiness, resetSignoff: resetSignoff, goLiveMissing: goLiveMissing, scopeLabel: scopeLabel
  };
})();
