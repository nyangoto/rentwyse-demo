/* RentWyse click-through demo — shared application screens, drawers and generic components */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const V = (RW.views = RW.views || {});
  const D = (RW.drawers = RW.drawers || {});

  function S() { return RW.store.state; }
  function ctx() { return RW.uiState.ctx || {}; }
  function persona() { return P()[ctx().persona] || P().manager; }
  function P() { return RW.personas; }
  function scopedProps() {
    const p = persona();
    const all = RW.calc.propsFor(p.id);
    const pid = ctx().propId;
    if (pid && all.some(function (x) { return x.id === pid; })) return all.filter(function (x) { return x.id === pid; });
    return all;
  }
  function scopedPropIds() { return scopedProps().map(function (p) { return p.id; }); }
  function allPropIds() { return RW.calc.propsFor(persona().id).map(function (p) { return p.id; }); }
  function propName(id) { const p = RW.calc.property(id); return p ? p.name : '—'; }
  function unitText(unitId) { const u = RW.calc.unit(unitId); return u ? u.label + ' · ' + propName(u.propertyId) : '—'; }
  function personLabel(p) { return p.name + (p.org ? ' · ' + p.org : ''); }
  function ownerIdFor(personaId, propId) {
    const p = RW.calc.property(propId);
    if (p && (p.ownerId === 'david' || p.ownerId === 'grace' || p.ownerId === 'samuel')) return p.ownerId;
    if (personaId === 'landlord') return 'david';
    return null;
  }

  /* ====================================================================== */
  /* PROPERTIES                                                             */
  /* ====================================================================== */
  function propertyCard(p) {
    const units = S().units.filter(function (u) { return u.propertyId === p.id; });
    const occ = units.filter(function (u) { return u.status === 'occupied'; }).length;
    const occPct = p.unitsTotal ? Math.round(occ / p.unitsTotal * 100) : 0;
    const roll = units.filter(function (u) { return u.status === 'occupied'; }).reduce(function (s, u) { return s + u.rent; }, 0);
    const arrears = units.reduce(function (s, u) { return s + (u.arrears || 0); }, 0);
    const open = RW.calc.openRequests([p.id]).length;
    const active = ctx().propId === p.id;
    return '<div class="card card-pad" style="' + (active ? 'border-color:#c9b57e;box-shadow:0 0 0 2px rgba(201,168,76,.18)' : '') + '">' +
      '<div class="card-head" style="margin-bottom:8px"><div><span class="tag">' + e(p.location) + '</span><h3 style="margin-top:4px">' + e(p.name) + '</h3><p class="sub">' + e(p.typeLabel) + '</p></div>' + (p.model === 'owned' ? ui.chip('owned', 'Owned') : (p.model === 'estate' ? ui.chip('review', 'Sold-home estate') : ui.chip('client', 'Client-owned'))) + '</div>' +
      '<div class="small muted" style="margin-bottom:10px">' + RW.icon('user', 13) + ' Owner: <strong style="color:var(--ink)">' + e(p.ownerName) + '</strong></div>' +
      '<div class="metric-inline" style="margin-bottom:12px"><div><b>' + p.unitsTotal + '</b><span>' + (p.model === 'estate' ? 'sold homes' : 'units') + '</span></div><div><b>' + occ + ' / ' + p.unitsTotal + '</b><span>occupied</span></div><div><b>' + fmt.kesShort(roll) + '</b><span>monthly rent roll</span></div><div><b>' + (arrears ? fmt.kesShort(arrears) : 'KES 0') + '</b><span>arrears</span></div></div>' +
      '<div class="flex items-center gap8" style="margin-bottom:6px"><div class="progress thin" style="flex:1"><span style="width:' + occPct + '%"></span></div><span class="small strong" style="color:var(--forest)">' + occPct + '%</span></div>' +
      '<div class="small muted" style="margin-bottom:14px">' + (p.unitsTotal - occ) + ' vacant · ' + open + ' open repair' + (open === 1 ? '' : 's') + '</div>' +
      '<div class="btn-row"><button type="button" class="btn primary sm" data-action="open-property" data-id="' + p.id + '">Open property ' + RW.icon('right', 14) + '</button><button type="button" class="btn sm" data-action="open-units-for" data-id="' + p.id + '">Units</button></div></div>';
  }

  V.properties = function () {
    const p = persona();
    const props = RW.calc.propsFor(p.id);
    const title = p.id === 'landlord' ? 'Your properties' : p.id === 'owned' ? 'Your building' : p.id === 'caretaker' ? 'Assigned properties' : p.id === 'accountant' ? 'Client properties' : 'Properties';
    const sub = p.id === 'owned' ? 'Westlands Court is owned and operated by the same organisation. There is no external owner layer.' : p.id === 'manager' ? 'Five client-owned rental properties. Select a property to see units, occupancy, arrears, lease expiries and owner-ready records.' : 'Occupancy, rent roll, arrears and open repairs by property.';
    let cards;
    if (p.id === 'manager' && !ctx().propId) {
      cards = props.map(propertyCard).join('');
    } else {
      cards = (ctx().propId && props.some(function (x) { return x.id === ctx().propId; }) ? props.filter(function (x) { return x.id === ctx().propId; }) : props).map(propertyCard).join('');
    }
    return ui.pageHead({ eyebrow: p.label, title: title, sub: sub, actions: '<a class="btn" href="#/app/' + p.id + '/units">All units ' + RW.icon('right', 14) + '</a>' }) +
      '<div class="grid three">' + cards + '</div>' +
      '<p class="card-note">' + (p.id === 'manager' ? 'Portfolio totals: 88 client rental units · 81 occupied · 7 vacant. The estate at Mwangaza Court is operated in the estate committee demo.' : p.id === 'owned' ? 'Owned portfolio: owner, manager and approver are the same organisation.' : '') + '</p>';
  };

  V.property = function () {
    const p = persona();
    const all = RW.calc.propsFor(p.id);
    const pid = ctx().propId && all.some(function (x) { return x.id === ctx().propId; }) ? ctx().propId : (all[0] && all[0].id);
    const prop = RW.calc.property(pid);
    if (!prop) return ui.empty('building', 'No property in context', 'Select another role to view a property.');
    const units = S().units.filter(function (u) { return u.propertyId === pid; });
    const occ = units.filter(function (u) { return u.status === 'occupied'; });
    const vac = units.filter(function (u) { return u.status === 'vacant'; });
    const roll = occ.reduce(function (s, u) { return s + u.rent; }, 0);
    const arrears = units.reduce(function (s, u) { return s + (u.arrears || 0); }, 0);
    const open = RW.calc.openRequests([pid]);
    const pending = open.filter(function (r) { return r.ownerApproval === 'pending'; });
    const invoices = S().invoices.filter(function (i) { return i.propertyId === pid && i.status !== 'draft'; });
    const paid = invoices.filter(function (i) { return RW.calc.invoiceStatus(i) === 'paid'; }).length;
    const occPct = units.length ? Math.round(occ.length / units.length * 100) : 0;
    const actions = (p.id === 'owned' ? '<a class="btn" href="#/app/owned/owned-report">' + RW.icon('receipt', 15) + 'Operating report</a>' : '') +
      (p.id === 'manager' || p.id === 'landlord' ? '<button type="button" class="btn" data-action="open-owner-statement" data-owner="' + prop.ownerId + '">' + RW.icon('receipt', 15) + 'Preview owner statement</button>' : '') +
      '<a class="btn" href="#/app/' + p.id + '/properties">' + RW.icon('left', 15) + 'All properties</a>';
    const rows = units.map(function (u) {
      return '<tr class="clickable" data-action="open-unit" data-id="' + u.id + '" tabindex="0"><td><span class="cell-main">' + e(u.label) + '</span><span class="cell-sub">' + e(u.type) + '</span></td>' +
        '<td>' + (u.tenantName ? '<span class="cell-main">' + e(u.tenantName) + '</span><span class="cell-sub">' + e(u.tenantPhone || '') + '</span>' : '<span class="muted">Vacant</span>') + '</td>' +
        '<td class="num">' + fmt.kes(u.rent) + '</td><td>' + (u.status === 'vacant' ? ui.chip('vacant', 'Vacant · ' + u.vacantDays + ' days') : (u.arrears ? ui.chip('overdue', 'Arrears ' + fmt.kesShort(u.arrears)) : ui.chip('paid', 'Current'))) + '</td>' +
        '<td class="nowrap">' + (u.leaseEnd ? fmt.date(u.leaseEnd) + (u.renewalDue ? ' <span class="badge-gold" style="font-size:10px;padding:1px 6px">Renewal</span>' : '') : '—') + '</td></tr>';
    }).join('');
    return ui.pageHead({ eyebrow: e(prop.location), title: e(prop.name), sub: e(prop.typeLabel) + ' · Owner: ' + e(prop.ownerName) + ' · Manager: ' + e(prop.manager), actions: actions }) +
      (p.id === 'owned' ? '<div class="ctx-banner dark-ctx">' + RW.icon('briefcase', 16) + '<span><b>Owned portfolio:</b> owner, manager and approver are the same organisation.</span></div>' : '') +
      '<div class="kpi-grid">' +
      ui.kpi({ label: 'Units', value: String(units.length), sub: occ.length + ' occupied · ' + vac.length + ' vacant', icon: 'building' }) +
      ui.kpi({ label: 'Occupancy', value: occPct + '%', sub: vac.length ? vac.length + ' vacant unit' + (vac.length === 1 ? '' : 's') : 'Fully occupied', icon: 'users', tone: 'dark' }) +
      ui.kpi({ label: 'Monthly rent roll', value: fmt.kesShort(roll), sub: 'Occupied units, before utilities', icon: 'coins' }) +
      ui.kpi({ label: 'Arrears', value: fmt.kesShort(arrears), sub: arrears ? 'Across ' + units.filter(function (u) { return u.arrears > 0; }).length + ' tenant accounts' : 'No arrears on this property', icon: 'alert', tone: arrears ? 'alert' : '' }) +
      ui.kpi({ label: 'Open repairs', value: String(open.length), sub: pending.length ? pending.length + ' awaiting approval' : 'None awaiting approval', icon: 'wrench' }) +
      '</div>' +
      '<div class="grid wide-left"><div class="card"><div class="card-head card-pad" style="padding-bottom:0"><div><h3>Units &amp; occupancy</h3><p class="sub">Select a unit to open the full unit record: tenant, lease, ledger, repairs, documents and meter readings.</p></div><span class="badge-soft">' + RW.icon('eye', 13) + 'Click any unit</span></div>' +
      '<div class="table-wrap flush" style="margin-top:8px;border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Unit</th><th>Tenant</th><th class="num">Rent</th><th>Status</th><th>Lease end</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="stack"><div class="card card-pad"><div class="card-head"><div><h3>Occupancy &amp; vacancy</h3><p class="sub">' + occ.length + ' of ' + units.length + ' units let</p></div></div>' +
      '<div class="donut-wrap"><div class="donut" style="background:conic-gradient(var(--forest) 0 ' + occPct + '%, #e8e5d9 ' + occPct + '% 100%)"><div class="donut-center"><b>' + occPct + '%</b><span>occupied</span></div></div>' +
      '<div style="flex:1;min-width:170px"><div class="small muted" style="margin-bottom:8px">' + (vac.length ? 'Vacant units are costing:' : 'No vacant units.') + '</div>' + (vac.length ? vac.map(function (u) { return '<div class="flex justify-between gap8 small" style="padding:4px 0;border-bottom:1px dashed var(--line)"><span><strong>' + e(u.label) + '</strong> · ' + e(u.type) + '</span><span class="nowrap">' + fmt.kes(u.rent) + ' · ' + u.vacantDays + 'd</span></div>'; }).join('') + '<div class="flex justify-between gap8 small strong" style="padding-top:8px;color:var(--forest)"><span>Monthly vacancy cost</span><span>' + fmt.kes(vac.reduce(function (s, u) { return s + u.rent; }, 0)) + '</span></div>' : '<div class="badge-soft">' + RW.icon('check', 13) + '100% occupied</div>') + '</div></div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Recent invoices</h3><p class="sub">' + invoices.length + ' issued · ' + paid + ' paid in full</p></div></div>' +
      (invoices.length ? '<div class="list">' + invoices.slice(-5).reverse().map(function (inv) {
        return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('file', 15) + '</span><div><b>' + e(inv.id) + '</b><p>' + e(inv.tenantName) + ' · due ' + fmt.date(inv.dueDate) + '</p></div></div><div class="list-side"><b>' + fmt.kes(inv.total) + '</b>' + ui.chip(RW.calc.invoiceStatus(inv)) + '</div></div>';
      }).join('') + '</div>' : ui.empty('file', 'No invoices yet', 'Invoices generated from lease terms appear here.')) + '</div>' +
      (pending.length ? '<div class="card card-pad gold-top"><div class="card-head"><div><h3>Owner approvals pending</h3><p class="sub">Above the KES 25,000 threshold</p></div></div>' + pending.map(function (r) {
        return '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon('wrench', 15) + '</span><div><b>' + e(r.title) + '</b><p>' + e(unitText(r.unitId)) + ' · ' + e(r.contractor || '') + '</p></div></div><div class="list-side"><b>' + fmt.kes(r.costEstimate) + '</b><button type="button" class="link-btn" data-action="open-request" data-id="' + r.id + '">Review</button></div></div>';
      }).join('') + '</div>' : '') +
      '</div></div>';
  };

  /* ====================================================================== */
  /* UNITS & TENANTS                                                        */
  /* ====================================================================== */
  V.units = function () {
    const p = persona();
    let props = scopedProps();
    if (!props.length) props = RW.calc.propsFor(p.id);
    const ids = props.map(function (x) { return x.id; });
    const units = S().units.filter(function (u) { return ids.indexOf(u.propertyId) !== -1; });
    const occ = units.filter(function (u) { return u.status === 'occupied'; }).length;
    const actions = '<button type="button" class="btn" data-action="export-units">' + RW.icon('download', 15) + 'Export CSV</button>' + (p.id === 'manager' || p.id === 'owned' ? '<button type="button" class="btn primary" data-action="new-maintenance">' + RW.icon('plus', 15) + 'New maintenance request</button>' : '');
    return ui.pageHead({ eyebrow: p.label, title: 'Units & tenants', sub: units.length + ' units across ' + props.length + ' propert' + (props.length === 1 ? 'y' : 'ies') + ' · ' + occ + ' occupied. Select a unit to open its full record.', actions: actions }) +
      '<div class="card card-pad" style="padding-bottom:14px"><div class="toolbar" style="margin-bottom:12px"><div class="search-box">' + RW.icon('search', 15) + '<input class="input" type="search" placeholder="Search unit, tenant or phone…" data-table-filter="unitsTable" aria-label="Search units"></div>' +
      '<select class="select filter-select" data-table-filter="unitsTable" data-filter-key="status" aria-label="Filter by status"><option value="">All statuses</option><option value="occupied">Occupied</option><option value="vacant">Vacant</option><option value="arrears">In arrears</option><option value="renewal">Renewal due</option></select>' +
      '<span class="spacer"></span><span class="small muted">Showing ' + units.length + ' units</span></div>' +
      '<div class="table-wrap" style="border-radius:10px"><table class="tbl" id="unitsTable"><thead><tr><th>Unit</th><th>Property</th><th>Tenant</th><th class="num">Rent</th><th>Status</th><th>Arrears</th><th>Lease end</th></tr></thead><tbody>' +
      units.map(function (u) {
        const statusKey = u.status === 'vacant' ? 'vacant' : (u.arrears > 0 ? 'arrears occupied' : (u.renewalDue ? 'renewal occupied' : 'occupied'));
        return '<tr class="clickable" data-action="open-unit" data-id="' + u.id + '" data-status="' + statusKey + '" data-search="' + e((u.label + ' ' + u.tenantName + ' ' + (u.tenantPhone || '') + ' ' + propName(u.propertyId)).toLowerCase()) + '" tabindex="0">' +
          '<td><span class="cell-main">' + e(u.label) + '</span><span class="cell-sub">' + e(u.type) + ' · ' + e(u.id) + '</span></td><td>' + e(propName(u.propertyId)) + '</td>' +
          '<td>' + (u.tenantName ? '<span class="cell-main">' + e(u.tenantName) + '</span><span class="cell-sub">' + e(u.tenantPhone || '') + (u.tenantType === 'Corporate' ? ' · Corporate' : '') + '</span>' : '<span class="muted">Vacant</span>') + '</td>' +
          '<td class="num">' + fmt.kes(u.rent) + '</td><td>' + (u.status === 'vacant' ? ui.chip('unmatched', 'Vacant · ' + u.vacantDays + 'd') : (u.arrears ? ui.chip('overdue', 'Arrears') : ui.chip('paid', 'Current'))) + '</td>' +
          '<td class="num">' + (u.arrears ? fmt.kes(u.arrears) : '—') + '</td><td class="nowrap">' + (u.leaseEnd ? fmt.date(u.leaseEnd) : '—') + (u.renewalDue ? ' <span class="badge-gold" style="font-size:10px;padding:1px 6px">Renewal</span>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  };

  /* ====================================================================== */
  /* INVOICES                                                               */
  /* ====================================================================== */
  V.invoices = function () {
    const p = persona();
    const props = scopedProps();
    const ids = props.map(function (x) { return x.id; });
    const all = S().invoices.filter(function (i) { return ids.indexOf(i.propertyId) !== -1; });
    const counts = { all: all.length, draft: 0, pending: 0, overdue: 0, paid: 0, partial: 0 };
    all.forEach(function (i) { const st = RW.calc.invoiceStatus(i); counts[st] = (counts[st] || 0) + 1; });
    const tab = (RW.uiState.tabs && RW.uiState.tabs.invoices) || 'all';
    const shown = tab === 'all' ? all : all.filter(function (i) { return RW.calc.invoiceStatus(i) === tab; });
    shown.sort(function (a, b) { const rank = { draft: 0, overdue: 1, pending: 2, partial: 3, paid: 4 }; return (rank[RW.calc.invoiceStatus(a)] - rank[RW.calc.invoiceStatus(b)]) || (a.dueDate < b.dueDate ? 1 : -1) || (a.id < b.id ? 1 : -1); });
    const drafts = counts.draft;
    const actions = (drafts ? '<button type="button" class="btn primary" data-action="open-rentrun">' + RW.icon('play', 15) + 'Issue ' + drafts + ' draft invoice' + (drafts === 1 ? '' : 's') + '</button>' : '') +
      '<button type="button" class="btn ' + (drafts ? '' : 'primary') + '" data-action="open-rentrun">' + RW.icon('plus', 15) + 'Create rent run</button>' +
      '<button type="button" class="btn" data-action="export-invoices">' + RW.icon('download', 15) + 'Export CSV</button>';
    const tabs = [['all', 'All'], ['draft', 'Drafts'], ['pending', 'Pending'], ['partial', 'Partially paid'], ['overdue', 'Overdue'], ['paid', 'Paid']].map(function (t) {
      return '<button type="button" class="tab' + (tab === t[0] ? ' active' : '') + '" data-action="set-tab" data-group="invoices" data-tab="' + t[0] + '">' + t[1] + ' <span class="count">' + (counts[t[0]] || 0) + '</span></button>';
    }).join('');
    const rows = shown.map(function (inv) {
      const st = RW.calc.invoiceStatus(inv);
      const bal = RW.calc.invoiceBalance(inv);
      return '<tr class="clickable" data-action="open-invoice" data-id="' + inv.id + '" data-status="' + st + '" data-search="' + e((inv.id + ' ' + inv.tenantName + ' ' + unitText(inv.unitId) + ' ' + inv.period).toLowerCase()) + '" tabindex="0">' +
        '<td><span class="cell-main mono" style="font-size:12px">' + e(inv.id) + '</span><span class="cell-sub">' + e(inv.period) + (inv.reminderSent ? ' · reminder sent' : '') + '</span></td>' +
        '<td><span class="cell-main">' + e(unitText(inv.unitId).split(' · ')[0]) + '</span><span class="cell-sub">' + e(inv.tenantName) + '</span></td>' +
        '<td>' + e(propName(inv.propertyId)) + '</td><td class="nowrap">' + fmt.date(inv.dueDate) + '</td><td class="num">' + fmt.kes(inv.total) + '</td><td class="num">' + (bal ? fmt.kes(bal) : (inv.credit ? '<span class="muted">Credit ' + fmt.kes(inv.credit) + '</span>' : '—')) + '</td><td>' + ui.chip(st) + '</td></tr>';
    }).join('');
    const draftNote = drafts ? '<div class="callout info" style="margin-top:0">' + RW.icon('info', 18) + '<div><strong>' + drafts + ' invoice' + (drafts === 1 ? ' is' : 's are') + ' still in draft.</strong> They were generated from lease terms in the March rent run and will not be sent or included in collection totals until issued.</div></div>' : '';
    return ui.pageHead({ eyebrow: p.label, title: 'Invoices &amp; receipts', sub: 'Lease-based invoices for ' + props.length + ' propert' + (props.length === 1 ? 'y' : 'ies') + '. Click any invoice to open its detail, penalty terms and linked payment.', actions: actions }) +
      draftNote +
      '<div class="kpi-grid">' +
      ui.kpi({ label: 'Billed this period', value: fmt.kesShort(all.filter(function (i) { return i.status !== 'draft'; }).reduce(function (s, i) { return s + i.total; }, 0)), sub: counts.all - counts.draft + ' issued invoices', icon: 'file' }) +
      ui.kpi({ label: 'Collected', value: fmt.kesShort(all.reduce(function (s, i) { return s + Math.min(i.paid, i.total); }, 0)), sub: counts.paid + ' paid in full', icon: 'wallet', tone: 'dark' }) +
      ui.kpi({ label: 'Outstanding', value: fmt.kesShort(all.reduce(function (s, i) { return s + (i.status === 'draft' ? 0 : RW.calc.invoiceBalance(i)); }, 0)), sub: counts.overdue + ' overdue · ' + counts.pending + ' pending', icon: 'clock', tone: counts.overdue ? 'alert' : '' }) +
      ui.kpi({ label: 'Drafts awaiting issue', value: String(counts.draft), sub: counts.draft ? 'Ready in the rent run' : 'Rent run complete', icon: 'edit', tone: counts.draft ? 'gold' : '' }) +
      '</div>' +
      '<div class="card"><div class="card-pad" style="padding-bottom:0"><div class="tabs" role="tablist" aria-label="Invoice filters">' + tabs + '</div>' +
      '<div class="toolbar"><div class="search-box">' + RW.icon('search', 15) + '<input class="input" type="search" placeholder="Search invoice, tenant or unit…" data-table-filter="invoiceTable" aria-label="Search invoices"></div><span class="small muted">' + shown.length + ' shown</span></div></div>' +
      '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl" id="invoiceTable"><thead><tr><th>Invoice</th><th>Unit / tenant</th><th>Property</th><th>Due</th><th class="num">Total</th><th class="num">Balance</th><th>Status</th></tr></thead><tbody>' + (rows || '<tr><td colspan="7">' + ui.empty('file', 'No invoices in this view', 'Try another tab or clear the search.') + '</td></tr>') + '</tbody></table></div></div>' +
      '<p class="card-note">Reminders are simulated. Issuing a draft does not send a message; it makes the invoice part of the ledger and eligible for reminders.</p>';
  };

  /* ====================================================================== */
  /* PAYMENTS & RECONCILIATION SUMMARY                                      */
  /* ====================================================================== */
  V.payments = function () {
    const p = persona();
    const props = scopedProps();
    const ids = props.map(function (x) { return x.id; });
    const rec = RW.calc.reconStats();
    const pays = S().payments.filter(function (x) { return ids.indexOf(x.propertyId) !== -1; }).slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    const shown = (RW.uiState.paymentsAll ? pays : pays.slice(0, 18));
    const collected = pays.reduce(function (s, x) { return s + x.amount; }, 0);
    const proposed = rec.proposed;
    const actions = '<a class="btn" href="#/app/' + p.id + (p.id === 'accountant' ? '/upload' : '/payments') + '">' + RW.icon('upload', 15) + 'Upload statement</a>' +
      (p.id !== 'accountant' ? '<button type="button" class="btn" data-action="open-accountant-recon">' + RW.icon('scale', 15) + 'Open accountant workspace</button>' : '');
    const queue = rec.openManual.map(function (q) {
      return '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon(q.method === 'Bank transfer' ? 'wallet' : 'card', 15) + '</span><div><b>' + fmt.kes(q.amount) + ' · ' + e(q.payer) + '</b><p><span class="ref-code">' + e(q.ref) + '</span> ' + e(q.reason) + ' · ' + fmt.dateTime(q.date) + '</p></div></div><div class="list-side"><span class="chip chip-unmatched">Unmatched</span><button type="button" class="btn sm primary" data-action="open-match" data-id="' + q.id + '">Find match</button></div></div>';
    }).join('');
    const proposedHtml = proposed.map(function (a) {
      return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('sparkle', 15) + '</span><div><b>' + fmt.kes(a.amount) + ' · ' + e(a.payer) + ' → ' + e(a.invoiceId) + '</b><p><span class="ref-code">' + e(a.ref) + '</span> ' + e(unitText(a.unitId)) + ' · ' + a.confidence + '% confidence</p></div></div><div class="list-side"><span class="chip chip-review">Proposed</span><button type="button" class="btn sm primary" data-action="accept-auto" data-id="' + a.id + '">Accept match</button></div></div>';
    }).join('');
    const rows = shown.map(function (x) {
      const inv = RW.calc.invoice(x.invoiceId);
      return '<tr class="clickable" data-action="open-receipt" data-id="' + x.id + '" tabindex="0"><td><span class="cell-main mono" style="font-size:12px">' + e(x.receiptNo) + '</span><span class="cell-sub">' + fmt.date(x.date) + '</span></td><td><span class="cell-main">' + e(x.payer) + '</span><span class="cell-sub"><span class="ref-code">' + e(x.ref) + '</span></span></td>' +
        '<td>' + e(unitText(x.unitId).split(' · ')[0]) + '<span class="cell-sub">' + e(inv ? inv.id : '—') + '</span></td><td>' + e(x.method) + '</td><td class="num"><strong>' + fmt.kes(x.amount) + '</strong></td><td>' + ui.chip('paid', 'Matched') + '</td></tr>';
    }).join('');
    return ui.pageHead({ eyebrow: p.label, title: p.id === 'accountant' ? 'Payments &amp; receipts' : 'Payments &amp; reconciliation', sub: 'Every receipt is issued from a reconciled payment. Unmatched items stay visible until a person accepts or overrides a match.', actions: actions }) +
      '<div class="kpi-grid">' +
      ui.kpi({ label: 'Unmatched payments', value: String(rec.openManual.length), sub: proposed.length + ' automatic match' + (proposed.length === 1 ? '' : 'es') + ' ready to accept', icon: 'alert', tone: rec.openManual.length ? 'alert' : '' }) +
      ui.kpi({ label: 'Reconciled payments in view', value: fmt.num(pays.length), sub: 'Receipts issued across this scope', icon: 'receipt' }) +
      ui.kpi({ label: 'Value in view', value: fmt.kesShort(collected), sub: 'Matched payments and receipts', icon: 'wallet', tone: 'dark' }) +
      ui.kpi({ label: 'Reconciliation progress', value: rec.progress + '%', sub: rec.totalOpen ? rec.totalOpen + ' item' + (rec.totalOpen === 1 ? '' : 's') + ' still to resolve' : 'Queue clear', icon: 'scale' }) +
      '</div>' +
      (rec.openManual.length || proposed.length ? '<div class="grid sidebar"><div class="card card-pad"><div class="card-head"><div><h3>Needs manual match</h3><p class="sub">' + rec.openManual.length + ' item' + (rec.openManual.length === 1 ? '' : 's') + ' waiting for a person</p></div><span class="chip chip-unmatched">Manual queue</span></div><div class="list">' + (queue || ui.empty('check', 'Manual queue is clear', 'Every payment in this scope has been matched or excluded.')) + '</div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Matched automatically</h3><p class="sub">Confident proposals with reasons</p></div><span class="chip chip-synced">' + proposed.length + ' proposed</span></div><div class="list">' + (proposedHtml || ui.empty('check', 'No proposals waiting', 'Accepted matches are recorded in the audit trail and the payments list.')) + '</div><p class="card-note">Accepting creates the payment, issues a receipt and updates the invoice and owner ledger in one step.</p></div></div>' : '') +
      '<div class="card" style="margin-top:18px"><div class="card-head card-pad" style="padding-bottom:6px"><div><h3>Recent payments &amp; receipts</h3><p class="sub">' + pays.length + ' reconciled payments in this scope' + (pays.length > 18 && !RW.uiState.paymentsAll ? ' · showing latest 18' : '') + '</p></div>' + (pays.length > 18 ? '<button type="button" class="btn sm" data-action="toggle-payments-all">' + (RW.uiState.paymentsAll ? 'Show latest 18' : 'Show all ' + pays.length) + '</button>' : '') + '</div>' +
      '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Receipt</th><th>Payer &amp; reference</th><th>Unit / invoice</th><th>Method</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>' + (rows || '<tr><td colspan="6">' + ui.empty('wallet', 'No payments yet', 'Matched payments and simulated M-Pesa receipts will appear here.') + '</td></tr>') + '</tbody></table></div></div>';
  };

  /* ====================================================================== */
  /* MAINTENANCE                                                            */
  /* ====================================================================== */
  V.maintenance = function () {
    const p = persona();
    const props = scopedProps();
    const ids = props.map(function (x) { return x.id; });
    const reqs = S().requests.filter(function (r) { return ids.indexOf(r.propertyId) !== -1; });
    const pending = reqs.filter(function (r) { return r.ownerApproval === 'pending' && r.status !== 'Rejected'; });
    const open = reqs.filter(function (r) { return ['Resolved', 'Closed', 'Rejected'].indexOf(r.status) === -1; });
    const high = open.filter(function (r) { return r.priority === 'High' || r.priority === 'Critical'; });
    const filter = (RW.uiState.tabs && RW.uiState.tabs.maint) || 'open';
    const shown = filter === 'all' ? reqs : filter === 'approvals' ? pending : filter === 'resolved' ? reqs.filter(function (r) { return ['Resolved', 'Closed'].indexOf(r.status) !== -1; }) : open;
    const canCreate = p.id === 'manager' || p.id === 'owned';
    const actions = (canCreate ? '<button type="button" class="btn primary" data-action="new-maintenance">' + RW.icon('plus', 15) + 'New request</button>' : '');
    const exempt = p.id === 'landlord' ? ' You approve costs above KES 25,000 for your properties.' : p.id === 'owned' ? ' You are both operator and approver above KES 25,000.' : ' Costs above KES 25,000 are routed to the property owner for approval.';
    const rows = shown.slice().sort(function (a, b) { const rank = { Critical: 0, High: 1, Medium: 2, Low: 3 }; return (a.status === 'Awaiting approval' ? -1 : 0) - (b.status === 'Awaiting approval' ? -1 : 0) || rank[a.priority] - rank[b.priority]; }).map(function (r) {
      const u = RW.calc.unit(r.unitId);
      return '<tr class="clickable" data-action="open-request" data-id="' + r.id + '" tabindex="0"><td><span class="cell-main mono" style="font-size:12px">' + e(r.id) + '</span><span class="cell-sub">' + fmt.date(r.createdAt) + ' · ' + e(r.category) + '</span></td>' +
        '<td><span class="cell-main">' + e(r.title) + '</span><span class="cell-sub">' + e(unitText(r.unitId)) + (u && u.tenantName ? ' · ' + e(u.tenantName) : '') + '</span></td>' +
        '<td><span class="chip chip-' + (r.priority === 'Critical' || r.priority === 'High' ? 'overdue' : r.priority === 'Medium' ? 'pending' : 'neutral') + ' nodot">' + e(r.priority) + '</span></td>' +
        '<td>' + ui.chip(r.status) + '</td><td class="num">' + (r.costEstimate ? fmt.kes(r.costEstimate) : '—') + '</td>' +
        '<td>' + (r.ownerApproval === 'pending' && r.status !== 'Rejected' ? ui.chip('review', 'Needs approval') : r.ownerApproval === 'approved' ? ui.chip('approved', 'Approved') : r.ownerApproval === 'rejected' ? ui.chip('rejected', 'Rejected') : '<span class="muted small">Not required</span>') + '</td>' +
        '<td class="nowrap">' + (r.status === 'Awaiting approval' && r.ownerApproval === 'pending' && ((p.id === 'landlord' && r.ownerId === 'david') || (p.id === 'owned' && r.ownerId === 'brian')) ?
          '<button type="button" class="btn xs primary" data-action="repair-decision" data-id="' + r.id + '" data-decision="approved">Approve</button> <button type="button" class="btn xs danger" data-action="repair-decision" data-id="' + r.id + '" data-decision="rejected">Reject</button>' : '<span class="small muted">' + e(r.assignedTo || 'Unassigned') + '</span>') + '</td></tr>';
    }).join('');
    const tabs = [['open', 'Open', open.length], ['approvals', 'Awaiting approval', pending.length], ['resolved', 'Resolved', reqs.length - open.length], ['all', 'All', reqs.length]].map(function (t) {
      return '<button type="button" class="tab' + (filter === t[0] ? ' active' : '') + '" data-action="set-tab" data-group="maint" data-tab="' + t[0] + '">' + t[1] + ' <span class="count">' + t[2] + '</span></button>';
    }).join('');
    return ui.pageHead({ eyebrow: p.label, title: 'Maintenance' + (p.id === 'landlord' ? ' &amp; approvals' : ''), sub: 'Tenant request → triage → assignment → estimate → approval if over threshold → completion evidence → tenant rating.' + exempt, actions: actions }) +
      '<div class="kpi-grid">' +
      ui.kpi({ label: 'Open requests', value: String(open.length), sub: open.filter(function (r) { return r.status === 'In progress'; }).length + ' in progress · ' + open.filter(function (r) { return r.status === 'Submitted' || r.status === 'Assigned'; }).length + ' awaiting work', icon: 'wrench' }) +
      ui.kpi({ label: 'High / critical', value: String(high.length), sub: 'Need attention first', icon: 'alert', tone: high.length ? 'alert' : '' }) +
      ui.kpi({ label: 'Awaiting approval', value: String(pending.length), sub: 'Above KES 25,000', icon: 'shield', tone: pending.length ? 'gold' : 'dark' }) +
      ui.kpi({ label: 'Estimated open cost', value: fmt.kesShort(open.reduce(function (s, r) { return s + (r.costEstimate || 0); }, 0)), sub: 'Before approvals and actuals', icon: 'coins' }) +
      '</div>' +
      '<div class="card"><div class="card-pad" style="padding-bottom:0"><div class="tabs">' + tabs + '</div></div><div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Request</th><th>Issue</th><th>Priority</th><th>Status</th><th class="num">Estimate</th><th>Owner approval</th><th>Action</th></tr></thead><tbody>' + (rows || '<tr><td colspan="7">' + ui.empty('wrench', 'Nothing in this view', 'Switch tabs to see all maintenance activity.') + '</td></tr>') + '</tbody></table></div></div>';
  };

  /* ====================================================================== */
  /* OWNER STATEMENTS                                                       */
  /* ====================================================================== */
  function statementKeysForScope() {
    const p = persona();
    const ids = scopedProps().map(function (x) { return x.id; });
    const owners = [];
    ids.forEach(function (id) { const pr = RW.calc.property(id); if (pr && owners.indexOf(pr.ownerId) === -1 && pr.ownerId !== 'brian' && pr.ownerId !== 'estate') owners.push(pr.ownerId); });
    if (p.id === 'landlord') return ['david:2026-02'];
    return Object.keys(S().ownerStatements).filter(function (k) { return owners.indexOf(S().ownerStatements[k].ownerId) !== -1; });
  }
  function currentStatement() {
    const keys = statementKeysForScope();
    let owner = (RW.uiState.flow && RW.uiState.flow.statementOwner) || (keys[0] ? S().ownerStatements[keys[0]].ownerId : 'grace');
    if (!keys.some(function (k) { return k.indexOf(owner + ':') === 0; })) owner = keys[0] ? S().ownerStatements[keys[0]].ownerId : 'grace';
    const key = owner + ':2026-02';
    return { owner: owner, periodKey: '2026-02', key: key, statement: S().ownerStatements[key], keys: keys };
  }
  function stmtCalc(st) {
    const expenses = st.expenses.reduce(function (s, x) { return s + x.amount; }, 0);
    const net = st.rentReceived + expenses;
    const closing = st.openingBalance + net;
    return { expenses: expenses, net: net, closing: closing };
  }
  V.statements = function () {
    const p = persona();
    const cur = currentStatement();
    const st = cur.statement;
    if (!st) return ui.pageHead({ title: 'Owner statements' }) + ui.empty('receipt', 'No statements in this scope', 'Select another owner or property.');
    const c = stmtCalc(st);
    const review = S().statementReviews[cur.key] || (st.reviewed ? { reviewed: true, by: 'Grace Atieno', at: '2026-03-01T17:30:00' } : null);
    const ownerOptions = cur.keys.map(function (k) { const x = S().ownerStatements[k]; return '<option value="' + x.ownerId + '"' + (x.ownerId === cur.owner ? ' selected' : '') + '>' + e(x.ownerName) + ' — ' + e(x.propertyName) + '</option>'; }).join('');
    const sourceRows = [
      '<tr><td><span class="cell-main">Rent collected</span><span class="cell-sub">Tenant receipts reconciled to unit ledgers</span></td><td class="num">' + fmt.kes(st.rentReceived) + '</td><td class="right"><button type="button" class="link-btn" data-action="open-statement-line" data-owner="' + st.ownerId + '" data-index="collections">View source</button></td></tr>'
    ].concat(st.expenses.map(function (x, i) {
      return '<tr><td><span class="cell-main">' + e(x.label) + '</span><span class="cell-sub">' + e(x.note) + ' · <span class="ref-code">' + e(x.ref) + '</span></span></td><td class="num" style="color:var(--rust)">' + fmt.kes(x.amount) + '</td><td class="right"><button type="button" class="link-btn" data-action="open-statement-line" data-owner="' + st.ownerId + '" data-index="' + i + '">View source</button></td></tr>';
    })).join('');
    const actions = '<button type="button" class="btn" data-action="export-statement" data-format="pdf" data-owner="' + st.ownerId + '">' + RW.icon('download', 15) + 'Export PDF</button><button type="button" class="btn" data-action="export-statement" data-format="csv" data-owner="' + st.ownerId + '">' + RW.icon('download', 15) + 'Export CSV</button>' +
      (review ? '<span class="badge-soft">' + RW.icon('check', 13) + 'Reviewed ' + fmt.date(review.at) + ' · ' + e(review.by) + '</span>' : '<button type="button" class="btn primary" data-action="review-statement" data-owner="' + st.ownerId + '">' + RW.icon('check', 15) + 'Mark as reviewed</button>');
    return ui.pageHead({ eyebrow: p.label, title: 'Owner statements', sub: 'Owner-ready statements built from the reconciled ledger. Open any line to its source invoice, payment, repair or fee record.', actions: actions }) +
      '<div class="grid sidebar-left"><div class="stack"><div class="card card-pad"><div class="eyebrow dark">Statement builder</div><div class="field"><label for="stmtOwner">Owner</label><select class="select" id="stmtOwner" data-change="statement-owner">' + ownerOptions + '</select></div>' +
      '<div class="field" style="margin-top:12px"><label for="stmtPeriod">Statement period</label><select class="select" id="stmtPeriod"><option>February 2026 (closed)</option></select></div>' +
      '<div style="margin-top:14px"><span class="field-label">Status</span>' + (review ? ui.chip('reviewed', 'Reviewed') : ui.chip('notreviewed', 'Awaiting review')) + '</div>' +
      '<p class="card-note">' + RW.icon('shield', 13) + ' Marking a statement reviewed records who reviewed it and when. It does not initiate a payment; RentWyse does not hold owner funds.</p></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Statement audit</h3></div></div><div class="timeline">' +
      '<div class="tl-item done"><span class="tl-dot"></span><div><b>Ledger closed for ' + e(st.period) + '</b><span>Reconciled payments, approved costs and management fee</span><time>' + fmt.dateTime('2026-03-01T18:00:00') + '</time></div></div>' +
      (review ? '<div class="tl-item done"><span class="tl-dot"></span><div><b>Statement reviewed</b><span>' + e(review.by) + ' · audit event recorded</span><time>' + fmt.dateTime(review.at) + '</time></div></div>' : '<div class="tl-item current"><span class="tl-dot"></span><div><b>Awaiting review</b><span>A named reviewer should check the lines before release</span><time>Next step</time></div></div>') +
      '</div></div></div>' +
      '<div class="card card-pad"><div class="flex justify-between items-center wrap gap12" style="padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:16px"><div>' + RW.public.brand('#/', 'dark sm') + '<h2 style="font-size:26px;margin:14px 0 2px">Owner statement</h2><p class="muted small" style="margin:0">' + e(st.propertyName) + ' · ' + e(st.period) + '</p></div><div class="right"><span class="ref-code">OST-2026-02-' + e(st.ownerId.slice(0, 2).toUpperCase()) + '</span><p class="small muted" style="margin:6px 0 0">Prepared for <strong style="color:var(--ink)">' + e(st.ownerName) + '</strong><br>Prepared by ' + e(S().meta.org) + '</p></div></div>' +
      '<div class="kpi-grid" style="margin-bottom:16px">' + ui.kpi({ label: 'Rent received', value: fmt.kesShort(st.rentReceived), sub: st.sourceCount + ' tenant receipts', tone: 'dark' }) + ui.kpi({ label: 'Costs & management fee', value: '−' + fmt.kesShort(Math.abs(c.expenses)), sub: st.expenses.length + ' statement lines', tone: 'alert' }) + ui.kpi({ label: 'Net payable to owner', value: fmt.kes(c.net), sub: 'Before any opening balance', tone: 'gold' }) + '</div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Line item</th><th class="num">Amount</th><th class="right">Source</th></tr></thead><tbody>' + sourceRows +
      '<tr class="subtotal-row"><td>Net for the period</td><td class="num">' + fmt.kes(c.net) + '</td><td></td></tr>' +
      '<tr class="total-row"><td>Closing owner balance (opening ' + fmt.kes(st.openingBalance) + ' + net)</td><td class="num">' + fmt.kes(c.closing) + '</td><td></td></tr></tbody></table></div>' +
      '<div class="flex justify-between wrap gap12" style="margin-top:12px"><span class="small muted">' + RW.icon('info', 13) + ' Arrears carried forward: <strong>' + fmt.kes(st.arrears) + '</strong> — shown for information, not deducted from this statement.</span><span class="small muted">Synthetic statement · demo data</span></div>' +
      (review ? '<div class="callout success" style="margin-bottom:0">' + RW.icon('check', 18) + '<div><strong>Reviewed and recorded.</strong> ' + e(review.by) + ' marked this statement reviewed on ' + fmt.dateTime(review.at) + '. The audit trail has been updated.</div></div>' : '') +
      '</div></div>';
  };

  /* ------------------------------ owned monthly report ------------------------------ */
  function ownedReportModel() {
    const roll = RW.calc.occupiedRoll(['westlands']);
    const collected = Math.round(roll * 0.958 / 100) * 100;
    const vacantCost = RW.calc.vacantRoll(['westlands']);
    const costs = [
      { label: 'Staff & security', amount: 320000 }, { label: 'Cleaning & waste', amount: 148000 }, { label: 'Lift & pumps', amount: 165000 },
      { label: 'Water & utilities', amount: 212000 }, { label: 'Repairs & maintenance', amount: 184000 }, { label: 'Insurance & licences', amount: 76000 }
    ];
    const totalCosts = costs.reduce(function (s, x) { return s + x.amount; }, 0);
    return { roll: roll, collected: collected, vacantCost: vacantCost, costs: costs, totalCosts: totalCosts, noi: collected - totalCosts, arrears: 284500, occupancy: 58, units: 62 };
  }
  function ownedReportLines(m) {
    return [
      { text: 'INTERNAL MONTHLY OPERATING REPORT', bold: true, size: 16, gap: 22 }, { text: 'Westlands Court · February 2026 · Owned portfolio', bold: true, gap: 6 },
      { text: 'Owner, manager and approver are the same organisation. No external owner settlement layer.', gap: 20 },
      { text: 'Occupancy: ' + m.occupancy + ' of ' + m.units + ' units (' + Math.round(m.occupancy / m.units * 100) + '%)', gap: 16 },
      { text: 'Occupied monthly rent roll: KES ' + fmt.num(m.roll), gap: 16 }, { text: 'Rent collected in February: KES ' + fmt.num(m.collected), gap: 16 },
      { text: 'Arrears over 30 days: KES ' + fmt.num(m.arrears), gap: 16 }, { text: 'Cost of vacant units this month: KES ' + fmt.num(m.vacantCost), gap: 22 },
      { text: 'OPERATING COSTS', bold: true, gap: 16 }
    ].concat(m.costs.map(function (c) { return { text: c.label + ': KES ' + fmt.num(c.amount), gap: 15 }; })).concat([
      { text: 'Total operating costs: KES ' + fmt.num(m.totalCosts), bold: true, gap: 16 }, { text: 'Net operating income (collected less operating costs): KES ' + fmt.num(m.noi), bold: true, gap: 22 },
      { text: 'Prepared by Brian Otieno · Demo data · Not an owner statement', gap: 14 }
    ]);
  }
  V['owned-report'] = function () {
    const m = ownedReportModel();
    const review = S().ownedReportReview;
    const maxCost = Math.max.apply(null, m.costs.map(function (c) { return c.amount; }));
    const actions = '<button type="button" class="btn" data-action="export-owned-report" data-format="pdf">' + RW.icon('download', 15) + 'Export PDF</button><button type="button" class="btn" data-action="export-owned-report" data-format="csv">' + RW.icon('download', 15) + 'Export CSV</button>' +
      (review ? '<span class="badge-soft">' + RW.icon('check', 13) + 'Reviewed ' + fmt.date(review.at) + '</span>' : '<button type="button" class="btn primary" data-action="review-owned-report">' + RW.icon('check', 15) + 'Mark as reviewed</button>');
    return ui.pageHead({ eyebrow: 'Owned portfolio', title: 'Internal monthly operating report', sub: 'February 2026 · Westlands Court. This replaces the external owner statement: the organisation owns, manages and approves, so the report is an internal management account.', actions: actions }) +
      '<div class="ctx-banner dark-ctx">' + RW.icon('briefcase', 16) + '<span><b>Owned portfolio:</b> owner, manager and approver are the same organisation. No owner statement is produced.</span></div>' +
      '<div class="kpi-grid">' +
      ui.kpi({ label: 'Rent collected', value: fmt.kesShort(m.collected), sub: 'February 2026 · 95.8% of occupied roll', icon: 'wallet', tone: 'dark' }) +
      ui.kpi({ label: 'Operating costs', value: fmt.kesShort(m.totalCosts), sub: 'Six cost categories', icon: 'coins', tone: 'alert' }) +
      ui.kpi({ label: 'Net operating income', value: fmt.kesShort(m.noi), sub: 'Collected less operating costs', icon: 'trend', tone: 'gold' }) +
      ui.kpi({ label: 'Occupancy', value: m.occupancy + ' / ' + m.units, sub: '4 vacant · ' + fmt.kesShort(m.vacantCost) + '/month vacancy cost', icon: 'building' }) +
      '</div>' +
      '<div class="grid sidebar"><div class="card"><div class="card-head card-pad" style="padding-bottom:8px"><div><h3>Operating cost breakdown</h3><p class="sub">Building-level costs for February 2026 (synthetic)</p></div><span class="badge-soft">No external management fee</span></div><div class="card-pad" style="padding-top:0"><div class="hbars">' +
      m.costs.map(function (c) { return '<div class="hbar-row"><span class="hbar-name">' + e(c.label) + '</span><div class="hbar-track"><div class="hbar-fill' + (c.amount === maxCost ? ' gold' : '') + '" style="width:' + Math.round(c.amount / maxCost * 100) + '%"></div></div><span class="hbar-val">' + fmt.kesShort(c.amount) + '</span></div>'; }).join('') +
      '</div><div class="split-note">Total operating costs ' + fmt.kes(m.totalCosts) + ' · NOI margin ' + Math.round(m.noi / m.collected * 100) + '%</div></div>' +
      '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Internal report line</th><th class="num">February 2026</th></tr></thead><tbody>' +
      '<tr><td>Gross occupied rent roll</td><td class="num">' + fmt.kes(m.roll) + '</td></tr><tr><td>Rent collected (including prior balances)</td><td class="num">' + fmt.kes(m.collected) + '</td></tr><tr><td>Cost of vacant units (not a cash cost)</td><td class="num">' + fmt.kes(m.vacantCost) + '</td></tr>' +
      m.costs.map(function (c) { return '<tr><td>' + e(c.label) + '</td><td class="num">−' + fmt.kes(c.amount) + '</td></tr>'; }).join('') +
      '<tr class="total-row"><td>Net operating income</td><td class="num">' + fmt.kes(m.noi) + '</td></tr></tbody></table></div></div>' +
      '<div class="stack"><div class="card card-pad"><div class="card-head"><div><h3>Management commentary</h3><p class="sub">Internal note by Brian Otieno</p></div></div><p class="small" style="color:#3f4a42">Occupancy held at 93.5% with two new lets in February. The main cost pressure is the lift controller fault at W-22, estimated at KES 185,000 and awaiting owner approval in this same workspace. Water consumption at two units sits above the expected range and is under investigation.</p><p class="small muted">Arrears over 30 days: <strong>' + fmt.kes(m.arrears) + '</strong>. No external owner settlement is required.</p></div>' +
      '<div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:16px">Owned model checklist</h3></div></div><ul class="check-list">' +
      ['Direct property performance', 'Building-level operating costs', 'Unit occupancy and re-letting', 'Rent collection and arrears', 'Maintenance budgets and approvals', 'Net yield and cash-flow forecast', 'Tenant communication and notice workflows'].map(function (x) { return '<li>' + RW.icon('check', 15) + '<span>' + x + '</span></li>'; }).join('') + '</ul></div></div></div>';
  };

  /* ====================================================================== */
  /* REPORTS (manager)                                                      */
  /* ====================================================================== */
  V.reports = function () {
    const p = persona();
    const props = scopedProps();
    const ids = props.map(function (x) { return x.id; });
    const units = S().units.filter(function (u) { return ids.indexOf(u.propertyId) !== -1; });
    const occ = units.filter(function (u) { return u.status === 'occupied'; }).length;
    const roll = RW.calc.occupiedRoll(ids);
    const vac = RW.calc.vacantRoll(ids);
    const reqs = S().requests.filter(function (r) { return ids.indexOf(r.propertyId) !== -1; });
    const maintSpend = reqs.reduce(function (s, r) { return s + (r.costActual || 0); }, 0);
    const maxRoll = Math.max.apply(null, props.map(function (x) { return RW.calc.occupiedRoll([x.id]); })) || 1;
    const months = [['Oct', 86.8], ['Nov', 88.9], ['Dec', 90.4], ['Jan', 91.6], ['Feb', 92.8]];
    const statements = Object.keys(S().ownerStatements).map(function (k) { return Object.assign({ key: k }, S().ownerStatements[k]); });
    const statusOf = function (s) { return S().statementReviews[s.key] || s.reviewed; };
    const reviewed = statements.filter(statusOf).length;
    const collectionsSeries = [84.2, 86.9, 88.1, 90.2, 91.7, 92.8];
    return ui.pageHead({ eyebrow: 'Property manager · Reports & analytics', title: 'Reports &amp; analytics', sub: 'Decision views for the client portfolio' + (ctx().propId ? ' · ' + propName(ctx().propId) : ' · all client properties') + '. Every figure is computed from the same reconciled ledger.', actions: '<button type="button" class="btn" data-action="export-report-pdf">' + RW.icon('download', 15) + 'Export snapshot PDF</button>' }) +
      '<div class="kpi-grid">' +
      ui.kpi({ label: 'Occupancy', value: Math.round(occ / units.length * 100) + '%', sub: occ + ' of ' + units.length + ' units occupied', icon: 'building', tone: 'dark' }) +
      ui.kpi({ label: 'Occupied rent roll', value: fmt.kesShort(roll), sub: 'Monthly, before utilities', icon: 'coins' }) +
      ui.kpi({ label: 'Vacancy cost', value: fmt.kesShort(vac), sub: (units.length - occ) + ' vacant units this month', icon: 'alert', tone: vac ? 'alert' : '' }) +
      ui.kpi({ label: 'Reported maintenance spend', value: fmt.kesShort(maintSpend), sub: 'Completed work with actual cost', icon: 'wrench' }) +
      ui.kpi({ label: 'Owner statements reviewed', value: reviewed + ' / ' + statements.length, sub: 'February 2026 statements', icon: 'receipt', tone: 'gold' }) +
      '</div>' +
      '<div class="grid sidebar"><div class="card card-pad"><div class="card-head"><div><h3>Collections rate by month</h3><p class="sub">Collected against amount due for the period</p></div><span class="chip chip-synced">Trend improving</span></div>' +
      '<div class="bar-chart">' + months.map(function (m, i) { return '<div class="bar-col"><span class="bar-val">' + m[1].toFixed(1) + '%</span><div class="bar' + (i === months.length - 1 ? ' gold' : '') + '" style="height:' + Math.round((m[1] - 70) * 3.4) + 'px"></div><span class="bar-label">' + m[0] + ' 2026</span></div>'; }).join('') + '</div><p class="card-note">Illustrative synthetic series. Collection rate is collected ÷ amount due, not gross rent.</p></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Occupancy by property</h3><p class="sub">Let units as a share of total</p></div></div><div class="hbars">' +
      props.map(function (x) {
        const us = S().units.filter(function (u) { return u.propertyId === x.id; });
        const o = us.filter(function (u) { return u.status === 'occupied'; }).length;
        const pct = Math.round(o / us.length * 100);
        return '<div class="hbar-row"><span class="hbar-name">' + e(x.short) + '</span><div class="hbar-track"><div class="hbar-fill" style="width:' + pct + '%"></div></div><span class="hbar-val">' + o + '/' + us.length + ' <small>' + pct + '%</small></span></div>';
      }).join('') + '</div><div class="split-note">Vacancy cost across scope: ' + fmt.kes(vac) + '/month. Properties with longer vacancy periods are flagged on each property record.</div></div></div>' +
      '<div class="grid two" style="margin-top:18px"><div class="card card-pad"><div class="card-head"><div><h3>Rent roll by property</h3><p class="sub">Occupied monthly rent, before utilities</p></div></div><div class="bar-chart" style="height:170px">' +
      props.map(function (x, i) { const r = RW.calc.occupiedRoll([x.id]); return '<div class="bar-col"><span class="bar-val">' + fmt.kesShort(r) + '</span><div class="bar' + (i % 2 ? ' gold' : '') + '" style="height:' + Math.max(12, Math.round(r / maxRoll * 118)) + 'px"></div><span class="bar-label">' + e(x.short.split(' ')[0]) + '</span></div>'; }).join('') + '</div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Operating signals</h3><p class="sub">What needs a manager’s attention</p></div></div><div class="list">' +
      '<div class="list-item"><div class="list-main"><span class="list-ic red">' + RW.icon('alert', 15) + '</span><div><b>' + RW.calc.openRequests(ids).length + ' open maintenance requests</b><p>' + RW.calc.openRequests(ids).filter(function (r) { return r.ownerApproval === 'pending'; }).length + ' awaiting owner approval · ' + RW.calc.openRequests(ids).filter(function (r) { return r.priority === 'High' || r.priority === 'Critical'; }).length + ' high or critical</p></div></div></div>' +
      '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon('wallet', 15) + '</span><div><b>' + RW.calc.reconStats().openManual.length + ' unmatched payments</b><p>Manual queue progress: ' + RW.calc.reconStats().progress + '%</p></div></div></div>' +
      '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('file', 15) + '</span><div><b>' + S().invoices.filter(function (i) { return ids.indexOf(i.propertyId) !== -1 && i.status === 'draft'; }).length + ' draft invoices awaiting issue</b><p>Created by the March rent run from lease terms</p></div></div></div>' +
      '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon('receipt', 15) + '</span><div><b>' + (statements.length - reviewed) + ' owner statements awaiting review</b><p>Open Owner statements to check lines and mark reviewed</p></div></div></div>' +
      '</div></div></div>';
  };

  /* ====================================================================== */
  /* INTEGRATIONS HUB / AUDIT / SETTINGS                                    */
  /* ====================================================================== */
  V.integrations = function () {
    const z = S().integrations.zoho, et = S().integrations.etims;
    const queued = et.items.filter(function (i) { return i.status === 'queued'; }).length;
    const ready = z.readyInvoices.length + z.readyPayments.length;
    const cards = [
      ['plug', 'Zoho Books', 'Demo connected', 'Chart-of-accounts mapping, invoices and receipts ready to sync, failed queue with retry.', 'zoho', ready + ' records ready · ' + z.failed.length + ' failed'],
      ['file', 'eTIMS', 'Demo connected', 'Invoice statuses from draft to accepted, placeholder references, payload view and retry. Not connected to KRA.', 'etims', queued + ' queued · ' + et.items.filter(function (i) { return i.status === 'failed'; }).length + ' failed'],
      ['card', 'M-Pesa / Paybill', 'Simulated', 'STK-style pending state, simulated confirmation and receipt. No real payment is requested or received.', null, 'STK prompt pending in tenant flow'],
      ['wallet', 'Bank feeds & statements', 'Demo connected', 'Feed matching plus CSV/PDF statement upload, column mapping, validation and manual fallback.', pId() === 'accountant' ? 'upload' : null, 'Sample statement with 1 duplicate + 1 malformed row'],
      ['wifi', 'Sensors & meters', 'Synthetic', 'Noise, air-quality, tank-level and temperature readings plus manual meter reading fallback.', null, '2 active sensor alerts at Kilimani Heights']
    ];
    function pId() { return persona().id; }
    return ui.pageHead({ eyebrow: persona().label, title: 'Integrations', sub: 'Where the real integration boundary will sit. Every connector in this demo is simulated and clearly labelled.' }) +
      '<div class="callout warn" style="margin-top:0">' + RW.icon('shield', 18) + '<div><strong>Demo connected ≠ live connected.</strong> No external provider is contacted. Mock adapters return pending, success, validation, provider and retryable error states so the product boundary is visible.</div></div>' +
      '<div class="grid three">' + cards.map(function (c) {
        const clickable = !!c[4];
        return '<div class="card card-pad"' + (clickable ? ' style="display:flex;flex-direction:column"' : '') + '><div class="card-head" style="margin-bottom:8px"><span class="list-ic' + (c[2] === 'Demo connected' ? '' : ' gold') + '">' + RW.icon(c[0], 17) + '</span>' + ui.chip(c[2] === 'Demo connected' ? 'synced' : 'pending', c[2]) + '</div><h3 style="margin-bottom:4px">' + c[1] + '</h3><p class="small muted" style="margin-bottom:10px">' + c[3] + '</p><div class="split-note" style="margin-top:auto"><strong>' + c[5] + '</strong></div>' + (clickable ? '<div class="btn-row" style="margin-top:12px"><a class="btn sm primary" href="#/app/' + persona().id + '/' + c[4] + '">Open ' + c[1].split(' ')[0] + ' ' + RW.icon('right', 14) + '</a></div>' : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="card card-pad" style="margin-top:18px"><div class="card-head"><div><h3>Adapter contract</h3><p class="sub">Same conceptual boundary a production integration would expose to the product</p></div><span class="badge-soft">' + RW.icon('code', 13) + 'Try from the browser console</span></div><pre class="code-block">' + e('mockMpesa.prompt({ phone, amount, invoiceId })   // -> pending | success | validation_error | provider_error | retryable_error\nmockMpesa.confirm({ transactionId })\nmockBank.importStatement(file)                    // -> validated rows, duplicates, malformed rows\nmockZohoBooks.sync({ records })\nmockEtims.submit({ invoice })\nmockSensors.read({ propertyId, sensorId })') + '</pre></div>';
  };

  V.audit = function () {
    const p = persona();
    const filter = (RW.uiState.tabs && RW.uiState.tabs.audit) || 'all';
    const tags = [['all', 'All'], ['money', 'Money'], ['maintenance', 'Maintenance'], ['notices', 'Notices & leases'], ['integration', 'Integrations'], ['access', 'Approvals & access'], ['onboarding', 'Onboarding'], ['general', 'General']];
    const events = S().audit.filter(function (a) { return filter === 'all' || a.tag === filter; });
    const counts = {}; tags.forEach(function (t) { counts[t[0]] = t[0] === 'all' ? S().audit.length : S().audit.filter(function (a) { return a.tag === t[0]; }).length; });
    return ui.pageHead({ eyebrow: p.label, title: 'Audit trail', sub: 'Every important action becomes a visible event: who did what, when, to which record and why. Newest first.', actions: '<button type="button" class="btn" data-action="export-audit">' + RW.icon('download', 15) + 'Export CSV</button>' }) +
      '<div class="callout info" style="margin-top:0">' + RW.icon('shield', 18) + '<div><strong>Append-only by design.</strong> In production these events would be tamper-evident. Manual reconciliation changes must record who changed what and why; this demo captures the same fields in <code>localStorage</code>.</div></div>' +
      '<div class="card"><div class="card-pad" style="padding-bottom:0"><div class="tabs">' + tags.map(function (t) { return '<button type="button" class="tab' + (filter === t[0] ? ' active' : '') + '" data-action="set-tab" data-group="audit" data-tab="' + t[0] + '">' + t[1] + ' <span class="count">' + counts[t[0]] + '</span></button>'; }).join('') + '</div>' +
      '<div class="toolbar"><div class="search-box">' + RW.icon('search', 15) + '<input class="input" type="search" placeholder="Search actor, action, entity or detail…" data-table-filter="auditTable" aria-label="Search audit trail"></div><span class="small muted">' + events.length + ' events</span></div></div>' +
      '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl" id="auditTable"><thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Detail</th><th>Entity</th></tr></thead><tbody>' +
      events.map(function (a, i) {
        return '<tr data-search="' + e((a.actor + ' ' + a.role + ' ' + a.action + ' ' + a.detail + ' ' + a.entity + ' ' + a.tag).toLowerCase()) + '"><td class="nowrap"><span class="cell-main mono" style="font-size:11.5px">' + fmt.dateTime(a.ts) + '</span><span class="cell-sub">' + e(a.id) + '</span></td>' +
          '<td><span class="cell-main">' + e(a.actor) + '</span><span class="cell-sub">' + e(a.role) + '</span></td><td><span class="cell-main">' + e(a.action) + '</span><span class="cell-sub">' + ui.chip(a.tag === 'money' ? 'paid' : a.tag === 'maintenance' ? 'pending' : a.tag === 'integration' ? 'synced' : a.tag === 'onboarding' ? 'review' : 'neutral', a.tag) + '</span></td>' +
          '<td style="max-width:420px">' + e(a.detail) + '</td><td><span class="ref-code">' + e(a.entity) + '</span></td></tr>';
      }).join('') + '</tbody></table>' + (events.length ? '' : ui.empty('shield', 'No events match', 'Try another tag or clear the search.')) + '</div></div>';
  };

  V.settings = function () {
    const p = persona();
    const caps = [
      ['View own invoice, lease & receipts', 'tenant'], ['View portfolio collection, arrears, yield & risk', 'landlord'], ['Issue invoices, reminders, notices & owner statements', 'manager'],
      ['Reconcile payments & upload statements', 'manager,accountant'], ['Approve maintenance cost above threshold', 'landlord,owned'], ['Record meter readings & sensor incidents', 'caretaker'],
      ['Manage estate budget, funds & committee approvals', 'estate'], ['View aggregated private market insight', 'market']
    ];
    const roles = [['tenant', 'Tenant'], ['landlord', 'Landlord'], ['manager', 'Manager'], ['owned', 'Owned'], ['caretaker', 'Caretaker'], ['accountant', 'Accountant'], ['estate', 'Estate'], ['market', 'Market']];
    return ui.pageHead({ eyebrow: p.label, title: 'Settings &amp; audit trail', sub: 'Workspace, access model and demo controls. All data is synthetic and stored only in this browser.' }) +
      '<div class="grid sidebar"><div class="stack"><div class="card card-pad"><div class="card-head"><div><h3>Organisation</h3><p class="sub">Synthetic organisation used throughout the demo</p></div><span class="chip chip-synced">Demo data</span></div>' +
      '<dl class="kv left"><dt>Organisation</dt><dd>' + e(S().meta.org) + '</dd><dt>Signed-in persona</dt><dd>' + e(p.label) + ' · ' + e(p.name) + '</dd><dt>Portfolio</dt><dd>128 client rental units · 62 owned units · 96 sold homes</dd><dt>Demo date</dt><dd>2 March 2026</dd><dt>Demo period</dt><dd>' + e(S().meta.period) + ' · statements: ' + e(S().meta.statementPeriod) + '</dd><dt>Data storage</dt><dd>' + (RW.store.storageOk ? 'Browser localStorage · this device only' : 'Session memory only · localStorage unavailable') + '</dd><dt>Network calls</dt><dd>None · all integrations simulated locally</dd></dl></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Roles &amp; access model</h3><p class="sub">Hidden or disabled screens in navigation are a convenience — production authorisation must be enforced server-side.</p></div></div>' +
      '<div class="table-wrap"><table class="tbl compact"><thead><tr><th>Capability</th>' + roles.map(function (r) { return '<th class="center">' + r[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      caps.map(function (c) { return '<tr><td>' + c[0] + '</td>' + roles.map(function (r) { const ok = c[1].split(',').indexOf(r[0]) !== -1; return '<td class="center">' + (ok ? '<span style="color:var(--green)">' + RW.icon('check', 15) + '</span>' : '<span class="muted">—</span>') + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="card-note">Platform market view is never rendered inside a customer-facing role. Tenant data is scoped to the tenant’s own unit. In production, every query would enforce tenant, owner and role scope on the server.</p></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Production-readiness notes</h3><p class="sub">What changes before this is a live product</p></div></div><ul class="check-list">' +
      ['Access must be tenant-scoped and role-scoped on the server.', 'Payment records and audit events must be tamper-evident.', 'Manual reconciliation changes must record who changed what and why.', 'Documents require retention, deletion, access and consent rules.', 'Market analytics require a documented data-governance and aggregation policy under the Kenya Data Protection Act.', 'The platform should not imply that it holds landlord or estate funds unless the actual payment and regulatory model supports that role.'].map(function (x) { return '<li>' + RW.icon('shield', 15) + '<span>' + x + '</span></li>'; }).join('') + '</ul></div></div>' +
      '<div class="stack"><div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:17px">Demo controls</h3><p class="sub">State persists in this browser until reset</p></div></div><div class="btn-row"><button type="button" class="btn danger" data-action="ask-reset-demo">' + RW.icon('refresh', 15) + 'Reset demo</button><button type="button" class="btn" data-action="export-demo-state">' + RW.icon('download', 15) + 'Download state JSON</button></div><p class="card-note">Reset restores the seeded portfolio, invoices, payments, queues, documents, leases and audit trail. Nothing outside this browser is affected.</p></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Recent audit events</h3><p class="sub">Latest ' + Math.min(5, S().audit.length) + ' of ' + S().audit.length + '</p></div></div><div class="timeline">' +
      S().audit.slice(0, 5).map(function (a) { return '<div class="tl-item done"><span class="tl-dot"></span><div><b>' + e(a.action) + '</b><span>' + e(a.actor) + ' · ' + e(a.detail) + '</span><time>' + fmt.dateTime(a.ts) + '</time></div></div>'; }).join('') + '</div>' + (p.id !== 'accountant' ? '<div class="btn-row" style="margin-top:14px"><a class="btn sm" href="#/app/' + p.id + '/audit">Open full audit trail ' + RW.icon('right', 14) + '</a></div>' : '') + '</div></div></div>';
  };

  /* ====================================================================== */
  /* DRAWERS                                                                */
  /* ====================================================================== */
  D.unit = function (id) {
    const u = RW.calc.unit(id);
    if (!u) return { title: 'Unit not found', body: ui.empty('building', 'Unit not found', '') };
    const p = persona();
    const prop = RW.calc.property(u.propertyId);
    const invs = S().invoices.filter(function (i) { return i.unitId === id && i.status !== 'draft'; }).slice().reverse();
    const pays = S().payments.filter(function (x) { return x.unitId === id; }).slice().reverse();
    const reqs = S().requests.filter(function (r) { return r.unitId === id; });
    const readings = S().meterReadings.filter(function (r) { return r.unitId === id; });
    const docs = S().documents.filter(function (d) { return d.unitId === id; });
    const balance = invs.reduce(function (s, i) { return s + RW.calc.invoiceBalance(i); }, 0);
    const canApprove = (p.id === 'landlord' && u.propertyId && prop.ownerId === 'david' && prop.ownerId === u_owner(u, prop)) || p.id === 'owned';
    function u_owner(u, prop) { return prop.ownerId; }
    const pending = reqs.filter(function (r) { return r.ownerApproval === 'pending' && r.status === 'Awaiting approval'; });
    let html = '<div class="flex justify-between items-start wrap gap12" style="margin-bottom:16px"><div><span class="tag">' + e(prop.name) + ' · ' + e(u.type) + '</span><h3 style="font-size:24px;margin:4px 0 2px">Unit ' + e(u.label) + '</h3><p class="small muted" style="margin:0">' + e(prop.location) + ' · ' + e(prop.ownerName) + '</p></div>' + (u.status === 'vacant' ? ui.chip('unmatched', 'Vacant · ' + u.vacantDays + ' days') : ui.chip('paid', 'Occupied')) + '</div>' +
      '<div class="kpi-mini-grid" style="margin-bottom:16px"><div class="kpi-mini"><b>' + fmt.kes(u.rent) + '</b><span>Monthly rent</span></div><div class="kpi-mini"><b>' + (balance ? fmt.kes(balance) : 'KES 0') + '</b><span>Invoice balance</span></div><div class="kpi-mini"><b>' + (u.leaseEnd ? fmt.date(u.leaseEnd) : '—') + '</b><span>Lease end</span></div></div>' +
      '<div class="card card-pad" style="margin-bottom:14px"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Tenant &amp; lease</h3></div></div>' +
      (u.tenantName ? '<dl class="kv left"><dt>Tenant</dt><dd>' + e(u.tenantName) + (u.tenantType === 'Corporate' ? ' · Corporate' : '') + '</dd><dt>Phone (synthetic)</dt><dd>' + e(u.tenantPhone || '—') + '</dd><dt>Lease term</dt><dd>' + (u.leaseStart ? fmt.date(u.leaseStart) : '—') + ' → ' + (u.leaseEnd ? fmt.date(u.leaseEnd) : '—') + '</dd><dt>Deposit held</dt><dd>' + fmt.kes(u.deposit || 0) + '</dd><dt>Arrears</dt><dd>' + (u.arrears ? fmt.kes(u.arrears) : 'None') + '</dd><dt>Utilities (current)</dt><dd>' + fmt.kes(u.utilities || 0) + '</dd></dl>' : '<p class="small muted" style="margin:0">Unit is vacant. Asking rent ' + fmt.kes(u.rent) + ', vacant for ' + u.vacantDays + ' days. Estimated vacancy cost to date ' + fmt.kes(Math.round(u.rent / 30) * u.vacantDays) + '.</p>') +
      '</div>';
    if (pending.length) {
      html += '<div class="card card-pad gold-top" style="margin-bottom:14px"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Maintenance awaiting approval</h3><p class="sub">Above the KES 25,000 threshold</p></div></div>' + pending.map(function (r) {
        return '<div class="list-item" style="border-bottom:0;padding:4px 0"><div class="list-main"><span class="list-ic gold">' + RW.icon('wrench', 15) + '</span><div><b>' + e(r.title) + '</b><p>' + e(r.contractor || '') + ' · estimate ' + fmt.kes(r.costEstimate) + '</p></div></div><div class="list-side">' + (canApprove ? '<div class="btn-row"><button type="button" class="btn xs primary" data-action="repair-decision" data-id="' + r.id + '" data-decision="approved">Approve</button><button type="button" class="btn xs danger" data-action="repair-decision" data-id="' + r.id + '" data-decision="rejected">Reject</button></div>' : '<button type="button" class="btn xs" data-action="open-request" data-id="' + r.id + '">Review</button>') + '</div></div>';
      }).join('') + '</div>';
    }
    html += '<div class="card card-pad" style="margin-bottom:14px"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Invoices</h3></div><span class="small muted">' + invs.length + ' issued</span></div>' +
      (invs.length ? '<div class="table-wrap"><table class="tbl compact"><thead><tr><th>Invoice</th><th>Due</th><th class="num">Total</th><th>Status</th></tr></thead><tbody>' + invs.slice(0, 6).map(function (i) { return '<tr class="clickable" data-action="open-invoice" data-id="' + i.id + '"><td class="mono" style="font-size:11.5px">' + e(i.id) + '</td><td>' + fmt.date(i.dueDate) + '</td><td class="num">' + fmt.kes(i.total) + '</td><td>' + ui.chip(RW.calc.invoiceStatus(i)) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="small muted" style="margin:0">No invoices issued yet.</p>') + '</div>';
    html += '<div class="card card-pad" style="margin-bottom:14px"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Payments</h3></div><span class="small muted">' + pays.length + ' received</span></div>' +
      (pays.length ? '<div class="list">' + pays.slice(0, 5).map(function (x) { return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('receipt', 15) + '</span><div><b>' + fmt.kes(x.amount) + ' · ' + e(x.receiptNo) + '</b><p>' + fmt.date(x.date) + ' · ' + e(x.method) + ' · <span class="ref-code">' + e(x.ref) + '</span></p></div></div><button type="button" class="link-btn" data-action="open-receipt" data-id="' + x.id + '">Receipt</button></div>'; }).join('') + '</div>' : '<p class="small muted" style="margin:0">No payments recorded for this unit yet.</p>') + '</div>';
    html += '<div class="grid two" style="gap:14px"><div class="card card-pad"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Repairs</h3></div></div>' + (reqs.length ? '<div class="list">' + reqs.map(function (r) { return '<div class="list-item"><div class="list-main"><div><b>' + e(r.title) + '</b><p>' + e(r.id) + ' · ' + fmt.kes(r.costEstimate || 0) + '</p></div></div><div class="list-side">' + ui.chip(r.status) + '</div></div>'; }).join('') + '</div>' : '<p class="small muted" style="margin:0">No repairs logged for this unit.</p>') + '</div>' +
      '<div class="card card-pad"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Meter readings</h3></div></div>' + (readings.length ? '<div class="list">' + readings.slice().reverse().map(function (r) { return '<div class="list-item"><div class="list-main"><div><b>' + e(r.meterType === 'water' ? 'Water' : 'Electricity') + ' · ' + r.current + ' ' + e(r.unitLabel) + '</b><p>' + fmt.date(r.date) + ' · ' + e(r.reader) + '</p></div></div><div class="list-side">' + (r.anomaly ? ui.chip('alert', 'Anomaly') : ui.chip('paid', 'Normal')) + '</div></div>'; }).join('') + '</div>' : '<p class="small muted" style="margin:0">No manual readings submitted this cycle. Previous water reading available in the caretaker meter flow.</p>') + '</div></div>';
    if (docs.length) html += '<div class="card card-pad" style="margin-top:14px"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Documents</h3></div></div><div class="list">' + docs.map(function (d) { return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('file', 15) + '</span><div><b>' + e(d.name) + '</b><p>' + e(d.type) + ' · ' + fmt.date(d.uploadedAt) + ' · ' + e(d.size || '') + '</p></div></div>' + ui.chip(d.status === 'signed' || d.status === 'received' ? 'synced' : 'pending', fmt.title(d.status)) + '</div>'; }).join('') + '</div></div>';
    const footer = '<button type="button" class="btn" data-action="close-drawer">Close</button>' + (p.id === 'manager' && (u.propertyId === 'kilimani' || u.propertyId === 'ruiru') ? '<button type="button" class="btn primary" data-action="close-drawer-go" data-screen="statements">Owner statements ' + RW.icon('right', 14) + '</button>' : '') + ((p.id === 'owned') ? '<a class="btn primary" href="#/app/owned/owned-report" data-action="close-drawer">Internal operating report</a>' : '');
    return { title: 'Unit ' + u.label, subtitle: prop.name, body: html, footer: footer, size: 'lg' };
  };

  D.invoice = function (id) {
    const inv = RW.calc.invoice(id);
    if (!inv) return { title: 'Invoice', body: ui.empty('file', 'Invoice not found', '') };
    const p = persona();
    const st = RW.calc.invoiceStatus(inv);
    const bal = RW.calc.invoiceBalance(inv);
    const linked = S().payments.filter(function (x) { return x.invoiceId === inv.id; });
    const u = RW.calc.unit(inv.unitId);
    const canManage = p.id === 'manager' || p.id === 'owned';
    let html = '<div class="flex justify-between items-start wrap gap12" style="margin-bottom:14px"><div><span class="tag">' + e(inv.period) + ' · ' + e(propName(inv.propertyId)) + '</span><p class="small muted" style="margin:4px 0 0">' + e(inv.tenantName) + ' · Unit ' + e(u ? u.label : '—') + '</p></div>' + ui.chip(st) + '</div>' +
      '<div class="card card-pad" style="margin-bottom:14px"><div class="card-head" style="margin-bottom:10px"><div><h3 style="font-size:15px">Invoice lines</h3></div><span class="ref-code">' + e(inv.id) + '</span></div>' +
      '<div class="table-wrap"><table class="tbl compact"><thead><tr><th>Description</th><th class="num">Amount</th></tr></thead><tbody>' + inv.lines.map(function (l) { return '<tr><td>' + e(l.desc) + '</td><td class="num">' + fmt.kes(l.amount) + '</td></tr>'; }).join('') +
      '<tr class="total-row"><td>Total</td><td class="num">' + fmt.kes(inv.total) + '</td></tr><tr><td>Paid to date</td><td class="num">' + fmt.kes(inv.paid) + '</td></tr><tr class="subtotal-row"><td>' + (inv.credit ? 'Credit balance' : 'Balance due') + '</td><td class="num">' + fmt.kes(inv.credit || bal) + '</td></tr></tbody></table></div>' +
      '<dl class="kv left" style="margin-top:14px"><dt>Issued</dt><dd>' + (inv.issueDate ? fmt.date(inv.issueDate) : 'Not issued yet') + '</dd><dt>Due date</dt><dd>' + fmt.date(inv.dueDate) + '</dd><dt>Property</dt><dd>' + e(propName(inv.propertyId)) + '</dd>' + (inv.paidDate ? '<dt>Paid</dt><dd>' + fmt.date(inv.paidDate) + '</dd>' : '') + '<dt>Reminder</dt><dd>' + (inv.reminderSent ? 'Sent · ' + fmt.date('2026-03-02') : 'Not sent') + '</dd></dl>' + (inv.notes ? '<p class="card-note">' + e(inv.notes) + '</p>' : '') + '</div>';
    if (inv.penalty) {
      const pen = inv.penalty;
      html += '<div class="card card-pad gold-top" style="margin-bottom:14px"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Late-payment penalty</h3><p class="sub">Defined in the signed lease · pending manager review</p></div>' + ui.chip('review', pen.status) + '</div>' +
        '<dl class="kv left"><dt>Due date</dt><dd>' + fmt.date(inv.dueDate) + '</dd><dt>Grace period</dt><dd>' + pen.graceDays + ' days</dd><dt>Penalty type</dt><dd>' + e(pen.type) + '</dd><dt>Penalty rate</dt><dd>' + pen.rate + '% of outstanding rent</dd><dt>Frequency</dt><dd>' + e(pen.frequency) + '</dd><dt>Maximum penalty</dt><dd>' + fmt.kes(pen.max) + '</dd><dt>Source clause</dt><dd>' + e(pen.source) + '</dd><dt>Accrued (computed ' + fmt.date(pen.computedOn) + ')</dt><dd>' + fmt.kes(pen.accrued) + '</dd></dl>' +
        '<div class="callout warn" style="margin-bottom:0">' + RW.icon('info', 17) + '<div><strong>Not posted to the ledger.</strong> ' + fmt.kes(pen.accrued) + ' is shown as <em>Pending posting</em> until a manager reviews it. Any charge must follow the signed lease and applicable law.</div></div>' +
        (canManage ? '<div class="btn-row" style="margin-top:12px"><button type="button" class="btn sm primary" data-action="post-penalty" data-id="' + inv.id + '">Review &amp; post penalty</button><button type="button" class="btn sm" data-action="waive-penalty" data-id="' + inv.id + '">Waive</button></div>' : '') + '</div>';
    }
    if (linked.length) {
      html += '<div class="card card-pad" style="margin-bottom:14px"><div class="card-head" style="margin-bottom:8px"><div><h3 style="font-size:15px">Linked payments</h3></div></div><div class="list">' + linked.map(function (x) { return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('receipt', 15) + '</span><div><b>' + fmt.kes(x.amount) + ' · ' + e(x.receiptNo) + '</b><p>' + fmt.date(x.date) + ' · ' + e(x.method) + ' · <span class="ref-code">' + e(x.ref) + '</span>' + (x.simulated ? ' · Simulated M-Pesa payment' : '') + '</p></div></div><button type="button" class="link-btn" data-action="open-receipt" data-id="' + x.id + '">View receipt</button></div>'; }).join('') + '</div></div>';
    }
    let footer = '<button type="button" class="btn" data-action="close-drawer">Close</button>';
    if (canManage && st === 'draft') footer += '<button type="button" class="btn primary" data-action="issue-invoice" data-id="' + inv.id + '">' + RW.icon('send', 15) + 'Issue invoice</button>';
    else if (st === 'pending' || st === 'overdue' || st === 'partial') {
      if (canManage) footer += '<button type="button" class="btn" data-action="send-reminder" data-id="' + inv.id + '">' + RW.icon('bell', 15) + 'Send reminder</button>';
      if (p.id === 'manager' || p.id === 'owned' || p.id === 'accountant') footer += '<a class="btn primary" href="#/app/' + p.id + '/payments" data-action="close-drawer">Payments &amp; reconciliation</a>';
    } else if (inv.paidDate) footer += '<span class="badge-soft">' + RW.icon('check', 13) + 'Paid in full · ' + fmt.date(inv.paidDate) + '</span>';
    return { title: 'Invoice ' + inv.id, subtitle: inv.tenantName + ' · ' + unitText(inv.unitId), body: html, footer: footer, size: 'lg' };
  };

  function amountWords(n) {
    // Small helper for receipt wording; handles values used in the demo.
    n = Math.round(Number(n) || 0);
    const ones = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    function under1000(x) {
      let s = '';
      if (x >= 100) { s += ones[Math.floor(x / 100)] + ' hundred'; x %= 100; if (x) s += ' and '; }
      if (x >= 20) { s += tens[Math.floor(x / 10)]; if (x % 10) s += '-' + ones[x % 10]; }
      else if (x > 0) s += ones[x];
      return s;
    }
    if (n === 0) return 'Zero shillings only';
    const parts = [];
    const th = Math.floor(n / 1000), rem = n % 1000;
    if (th) parts.push((th >= 1000 ? under1000(Math.floor(th / 1000)) + ' million ' : '') + (th % 1000 ? under1000(th % 1000) : '') + ' thousand');
    if (rem) parts.push(under1000(rem));
    const words = parts.join(' ').replace(/\s+/g, ' ').trim();
    return words.charAt(0).toUpperCase() + words.slice(1) + ' shillings only';
  }
  D.receipt = function (id) {
    const pay = RW.calc.payment(id) || RW.calc.paymentByReceipt(id);
    if (!pay) return { title: 'Receipt', body: ui.empty('receipt', 'Receipt not found', '') };
    const inv = RW.calc.invoice(pay.invoiceId);
    const p = persona();
    const amtWords = amountWords(pay.amount);
    const simulated = pay.simulated || pay.method === 'M-Pesa' && /STK|SIM/i.test(pay.ref);
    const html = '<div class="card card-pad" style="position:relative;overflow:hidden;margin-bottom:14px">' +
      '<div style="position:absolute;inset:0 0 auto 0;height:4px;background:linear-gradient(90deg,var(--gold) 0 28%,var(--forest) 28%)"></div>' +
      '<div class="flex justify-between items-start gap12 wrap" style="margin-bottom:16px"><div>' + RW.public.brand('#/', 'dark sm') + '<h3 style="font-size:23px;margin:12px 0 2px">Official receipt</h3><p class="small muted" style="margin:0">' + e(S().meta.org) + ' · Synthetic demo record</p></div><div class="right"><span class="ref-code">' + e(pay.receiptNo) + '</span><p class="small muted" style="margin:6px 0 0">Date: <strong style="color:var(--ink)">' + fmt.date(pay.date) + '</strong></p></div></div>' +
      '<div style="background:var(--soft);border:1px solid #cfe0d4;border-radius:12px;padding:16px 18px;margin-bottom:16px"><div class="label">Received with thanks from</div><div style="font:700 21px var(--display);color:var(--forest)">' + e(pay.payer) + '</div><div class="small muted" style="margin-top:2px">' + (pay.phone ? 'Phone ' + e(pay.phone) + ' · ' : '') + e(unitText(pay.unitId)) + '</div>' +
      '<div style="font:700 34px/1.1 var(--display);color:var(--forest);letter-spacing:-.03em;margin:14px 0 3px">' + fmt.kes(pay.amount) + '</div><div class="small" style="color:#3c5745">' + e(amtWords) + '</div></div>' +
      '<dl class="kv left"><dt>Being payment for</dt><dd>Rent &amp; utilities — ' + e(inv ? inv.period : 'Rent') + (inv ? ' (' + e(inv.id) + ')' : '') + '</dd><dt>Payment method</dt><dd>' + e(pay.method) + (simulated ? ' · Simulated payment' : '') + '</dd><dt>Reference</dt><dd><span class="ref-code">' + e(pay.ref) + '</span></dd><dt>Reconciled by</dt><dd>' + e(pay.reconciledBy) + (pay.reconciledAt ? ' · ' + fmt.dateTime(pay.reconciledAt) : '') + '</dd>' + (inv ? '<dt>Invoice balance now</dt><dd>' + (RW.calc.invoiceBalance(inv) ? fmt.kes(RW.calc.invoiceBalance(inv)) : (inv.credit ? 'Credit ' + fmt.kes(inv.credit) : 'KES 0')) + '</dd>' : '') + (pay.note ? '<dt>Note</dt><dd>' + e(pay.note) + '</dd>' : '') + '</dl>' +
      '<div class="split-note">' + RW.icon('shield', 13) + ' This receipt is generated from a simulated or seeded demo payment. No real money moved.' + '</div></div>';
    let footer = '<button type="button" class="btn" data-action="close-drawer">Close</button><button type="button" class="btn" data-action="share-receipt" data-id="' + pay.id + '">' + RW.icon('share', 15) + 'Share receipt</button><button type="button" class="btn primary" data-action="download-receipt" data-id="' + pay.id + '">' + RW.icon('download', 15) + 'Download receipt</button>';
    if (p.id === 'tenant') footer += '<a class="btn soft" href="#/app/tenant/statement" data-action="close-drawer">View statement</a>';
    return { title: 'Receipt ' + pay.receiptNo, subtitle: 'Receipt issued from a reconciled payment · synthetic demo record.', body: html, footer: footer, size: 'lg' };
  };

  D.request = function (id) {
    const r = RW.calc.request(id);
    if (!r) return { title: 'Request', body: ui.empty('wrench', 'Request not found', '') };
    const p = persona();
    const u = RW.calc.unit(r.unitId);
    const canApprove = r.ownerApproval === 'pending' && r.status === 'Awaiting approval' && ((p.id === 'landlord' && r.ownerId === 'david') || (p.id === 'owned' && r.ownerId === 'brian'));
    const rank = ['Submitted', 'Assigned', 'In progress', 'Approved', 'Resolved'];
    const steps = [['Submitted', 'Submitted'], ['Assigned', 'Assigned'], ['In progress', 'In progress'], ['Approval if over threshold', 'Awaiting approval'], ['Resolved & closed', 'Resolved']];
    const curRank = r.status === 'Resolved' || r.status === 'Closed' ? 4 : r.status === 'Awaiting approval' ? 3 : ['Submitted', 'Assigned', 'In progress'].indexOf(r.status);
    let html = '<div class="flex justify-between items-start gap12 wrap" style="margin-bottom:14px"><div><span class="tag">' + e(r.category) + ' · ' + e(propName(r.propertyId)) + ' · Unit ' + e(u ? u.label : '—') + '</span><p class="small muted" style="margin:4px 0 0">Reported by ' + e(r.requestedBy) + ' · ' + fmt.dateTime(r.createdAt) + '</p></div><div class="btn-row">' + ui.chip(r.priority, r.priority) + ui.chip(r.status) + '</div></div>' +
      '<div class="card card-pad" style="margin-bottom:14px"><h3 style="font-size:20px;margin-bottom:5px">' + e(r.title) + '</h3><p class="small" style="color:#3f4a42;margin-bottom:10px">' + e(r.description) + '</p><dl class="kv left"><dt>Assigned to</dt><dd>' + e(r.assignedTo || 'Unassigned') + '</dd><dt>Contractor / staff</dt><dd>' + e(r.contractor || 'Not appointed') + '</dd><dt>Access</dt><dd>' + e(r.access || '—') + '</dd><dt>Cost estimate</dt><dd>' + (r.costEstimate ? fmt.kes(r.costEstimate) : '—') + '</dd><dt>Actual cost</dt><dd>' + (r.costActual ? fmt.kes(r.costActual) : 'Not finalised') + '</dd><dt>Owner approval</dt><dd>' + (r.ownerApproval === 'pending' ? 'Pending — above KES 25,000' : fmt.title(r.ownerApproval === 'not_required' ? 'Not required' : r.ownerApproval)) + '</dd></dl></div>' +
      '<div class="card card-pad" style="margin-bottom:14px"><h3 style="font-size:15px;margin-bottom:10px">Status timeline</h3><div class="timeline">' +
      steps.map(function (s, i) {
        const done = i < curRank || (i === 4 && curRank === 4);
        const current = i === curRank && curRank !== 4;
        return '<div class="tl-item ' + (done ? 'done' : current ? 'current' : '') + '"><span class="tl-dot"></span><div><b>' + s[0] + '</b><span>' + (done ? 'Completed' : current ? 'Current stage' : 'Not yet') + '</span></div></div>';
      }).join('') + '</div>' +
      (r.timeline.length ? '<div class="split-note"><strong>Recorded events</strong>' + r.timeline.slice().reverse().map(function (t) { return '<div style="margin-top:6px"><strong style="color:var(--ink)">' + e(t.label) + '</strong> — ' + e(t.note || '') + '<br><span class="muted">' + fmt.dateTime(t.at) + ' · ' + e(t.actor) + '</span></div>'; }).join('') + '</div>' : '') + '</div>' +
      (r.comments && r.comments.length ? '<div class="card card-pad" style="margin-bottom:14px"><h3 style="font-size:15px;margin-bottom:8px">Comments</h3><div class="list">' + r.comments.map(function (c) { return '<div class="list-item"><div class="list-main"><div><b>' + e(c.author) + ' <span class="muted" style="font-weight:400">· ' + e(c.role) + '</span></b><p>' + e(c.text) + '</p><p class="tiny">' + fmt.dateTime(c.at) + '</p></div></div></div>'; }).join('') + '</div></div>' : '') +
      '<div class="grid two" style="gap:12px"><div class="photo-ph' + (r.photos && r.photos.before ? ' filled' : '') + '">' + RW.icon('camera', 20) + '<strong>Before photo</strong><span>' + (r.photos && r.photos.before ? 'Placeholder attached · synthetic' : 'No before photo') + '</span></div><div class="photo-ph' + (r.photos && r.photos.after ? ' filled' : '') + '">' + RW.icon('camera', 20) + '<strong>After photo</strong><span>' + (r.photos && r.photos.after ? 'Placeholder attached · synthetic' : 'No after photo yet') + '</span></div></div>';
    let footer = '<button type="button" class="btn" data-action="close-drawer">Close</button>';
    if (canApprove) footer += '<button type="button" class="btn danger" data-action="repair-decision" data-id="' + r.id + '" data-decision="rejected">Reject cost</button><button type="button" class="btn primary" data-action="repair-decision" data-id="' + r.id + '" data-decision="approved">' + RW.icon('check', 15) + 'Approve ' + fmt.kes(r.costEstimate) + '</button>';
    return { title: 'Request ' + r.id, subtitle: r.title, body: html, footer: footer, size: 'lg' };
  };
})();
