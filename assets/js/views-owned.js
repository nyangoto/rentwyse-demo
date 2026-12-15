/* RentWyse click-through demo — owned-property manager dashboard (Brian Otieno, Westlands Court) */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const V = (RW.views = RW.views || {});
  function S() { return RW.store.state; }

  const COSTS = [
    { label: 'Staff & security', amount: 320000 }, { label: 'Cleaning & waste', amount: 148000 }, { label: 'Lift & pumps', amount: 165000 },
    { label: 'Water & utilities', amount: 212000 }, { label: 'Repairs & maintenance', amount: 184000 }, { label: 'Insurance & licences', amount: 76000 }
  ];

  V['owned-home'] = function () {
    const units = S().units.filter(function (u) { return u.propertyId === 'westlands'; });
    const occ = units.filter(function (u) { return u.status === 'occupied'; });
    const vac = units.filter(function (u) { return u.status === 'vacant'; });
    const roll = occ.reduce(function (s, u) { return s + u.rent; }, 0);
    const vacCost = vac.reduce(function (s, u) { return s + u.rent; }, 0);
    const collected = Math.round(roll * 0.958 / 100) * 100;
    const totalCosts = COSTS.reduce(function (s, c) { return s + c.amount; }, 0);
    const noi = collected - totalCosts;
    const arrears = 284500;
    const occPct = occ.length / units.length * 100;
    const reqs = RW.calc.openRequests(['westlands']);
    const pending = reqs.filter(function (r) { return r.ownerApproval === 'pending' && r.status === 'Awaiting approval'; });
    const inProgress = reqs.filter(function (r) { return r.status === 'In progress' || r.status === 'Assigned'; });
    const maxCost = Math.max.apply(null, COSTS.map(function (c) { return c.amount; }));
    const notices = S().noticeLog.length;
    const forecast = [
      { m: 'March', expected: Math.round(roll * 0.955), costs: totalCosts - 18000 },
      { m: 'April', expected: Math.round(roll * 0.962), costs: totalCosts - 4000 },
      { m: 'May', expected: Math.round(roll * 0.968), costs: totalCosts + 22000 }
    ];
    const maxF = Math.max.apply(null, forecast.map(function (f) { return f.expected; }));
    const next = { 'westlands-W-08': 'Viewing booked · 4 Mar', 'westlands-W-19': 'Agent listing live', 'westlands-W-37': 'Painting in progress', 'westlands-W-54': 'Price review due' };

    const kpis = '<div class="kpi-grid six">' +
      ui.kpi({ label: 'Occupancy', value: occPct.toFixed(1) + '%', sub: occ.length + ' of ' + units.length + ' units let · 4 vacant', icon: 'building', tone: 'dark' }) +
      ui.kpi({ label: 'Collection rate', value: '95.8%', sub: fmt.kes(collected) + ' collected of ' + fmt.kes(roll) + ' occupied roll', icon: 'wallet', info: 'Collected against occupied rent roll for February 2026, including prior balances.' }) +
      ui.kpi({ label: 'Current arrears', value: fmt.kes(arrears), sub: '6 tenant accounts · 60+ bucket KES 96,200', icon: 'alert', tone: 'alert' }) +
      ui.kpi({ label: 'Vacant unit cost', value: fmt.kes(vacCost), sub: '<strong>this month</strong> · 4 units · 28 days avg vacant', icon: 'coins' }) +
      ui.kpi({ label: 'Net operating income', value: fmt.kesShort(noi), sub: 'February · after ' + fmt.kesShort(totalCosts) + ' operating costs', icon: 'trend', tone: 'gold' }) +
      ui.kpi({ label: 'Net yield', value: '8.4%', sub: 'Annualised NOI ÷ illustrative building value', icon: 'chart', info: 'Illustrative: annualised net operating income divided by the synthetic building value.' }) +
      '</div>';

    const perfRows = [
      ['Gross occupied rent roll', fmt.kes(roll), ''], ['Rent collected in February', fmt.kes(collected), ''], ['Cost of vacant units (forgone rent)', fmt.kes(vacCost), 'muted'], ['Operating costs', '−' + fmt.kes(totalCosts), 'neg'], ['Net operating income', fmt.kes(noi), 'total']
    ];
    const perfCard = '<div class="card card-pad"><div class="card-head"><div><h3>Direct property performance</h3><p class="sub">Westlands Court · February 2026 · owned building</p></div><button type="button" class="btn sm" data-action="go" data-screen="property">Building detail ' + RW.icon('right', 14) + '</button></div>' +
      '<div class="perf-strip"><div><span class="label">Monthly rent roll</span><b>' + fmt.kes(roll) + '</b><small>58 occupied units · premium 1, 2 &amp; 3-bed</small></div><div><span class="label">Operating costs / month</span><b>' + fmt.kes(totalCosts) + '</b><small>' + Math.round(totalCosts / collected * 100) + '% of rent collected</small></div><div><span class="label">NOI margin</span><b>' + Math.round(noi / collected * 100) + '%</b><small>Collected less operating costs</small></div></div>' +
      '<div class="table-wrap"><table class="tbl compact"><tbody>' + perfRows.map(function (r) { return '<tr' + (r[2] === 'total' ? ' class="total-row"' : '') + '><td' + (r[2] === 'total' ? '' : '') + '>' + r[0] + '</td><td class="num ' + (r[2] === 'neg' ? 'neg' : '') + '">' + r[1] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="card-note">' + RW.icon('info', 13) + ' Because the organisation owns the building, there is no external owner share, management fee deduction or owner statement. These are internal management accounts.</p></div>';

    const costCard = '<div class="card card-pad"><div class="card-head"><div><h3>Building-level operating costs</h3><p class="sub">Where the KES ' + fmt.num(totalCosts) + ' goes each month</p></div><span class="badge-gold">' + fmt.kesShort(totalCosts) + '/mo</span></div><div class="hbars">' + COSTS.map(function (c) {
      return '<div class="hbar-row"><span class="hbar-name">' + e(c.label) + '</span><div class="hbar-track"><div class="hbar-fill' + (c.amount === maxCost ? ' gold' : '') + '" style="width:' + Math.round(c.amount / maxCost * 100) + '%"></div></div><span class="hbar-val">' + fmt.kesShort(c.amount) + '<small>' + Math.round(c.amount / totalCosts * 100) + '%</small></span></div>';
    }).join('') + '</div></div>';

    const approvalsCard = '<div class="card card-pad gold-top"><div class="card-head"><div><h3>Maintenance budgets &amp; approvals</h3><p class="sub">You are the approver — threshold KES 25,000</p></div><span class="chip chip-review">' + pending.length + ' pending</span></div>' +
      (pending.length ? '<div class="list">' + pending.map(function (r) {
        const u = RW.calc.unit(r.unitId);
        return '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon('wrench', 15) + '</span><div><b>' + e(r.title) + '</b><p>' + e(u ? u.label : '') + ' · ' + e(r.contractor) + ' · estimate <strong style="color:var(--ink)">' + fmt.kes(r.costEstimate) + '</strong></p></div></div><div class="list-side"><div class="btn-row"><button type="button" class="btn xs primary" data-action="repair-decision" data-id="' + r.id + '" data-decision="approved">Approve</button><button type="button" class="btn xs danger" data-action="repair-decision" data-id="' + r.id + '" data-decision="rejected">Reject</button></div><button type="button" class="link-btn" data-action="open-request" data-id="' + r.id + '">Review request</button></div></div>';
      }).join('') + '</div>' : '<div class="badge-soft">' + RW.icon('check', 13) + 'No approvals waiting</div>') +
      '<div class="split-note"><strong>' + inProgress.length + ' job' + (inProgress.length === 1 ? '' : 's') + ' in progress</strong> within the KES 25,000 internal limit · maintenance budget KES 1.8M/year, 61% committed.</div></div>';

    const relettingCard = '<div class="card"><div class="card-head card-pad" style="padding-bottom:8px"><div><h3>Unit occupancy &amp; re-letting</h3><p class="sub">The four vacant units and the next action on each · estimated vacancy cost to date ' + fmt.kes(vac.reduce(function (s, u) { return s + Math.round(u.rent / 30) * u.vacantDays; }, 0)) + '</p></div><a class="btn sm" href="#/app/owned/property">All units ' + RW.icon('right', 14) + '</a></div>' +
      '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl compact"><thead><tr><th>Unit</th><th>Type</th><th class="num">Asking rent</th><th class="num">Days vacant</th><th>Re-letting next step</th></tr></thead><tbody>' +
      vac.slice().sort(function (a, b) { return b.vacantDays - a.vacantDays; }).map(function (u) {
        return '<tr class="clickable" data-action="open-unit" data-id="' + u.id + '" tabindex="0"><td><span class="cell-main">' + e(u.label) + '</span></td><td>' + e(u.type) + '</td><td class="num">' + fmt.kes(u.rent) + '</td><td class="num">' + u.vacantDays + '</td><td>' + e(next[u.id] || 'Listing live') + '</td></tr>';
      }).join('') + '<tr class="total-row"><td colspan="2">Vacancy summary</td><td class="num">' + fmt.kes(vacCost) + '/mo</td><td class="num">28 days avg</td><td>W-37 vacant longest (44 days)</td></tr></tbody></table></div></div>';

    const forecastCard = '<div class="card card-pad"><div class="card-head"><div><h3>Cash-flow forecast</h3><p class="sub">March – May 2026 · illustrative</p></div><span class="chip chip-review nodot">Illustrative forecast</span></div>' +
      '<div class="bar-chart" style="height:128px">' + forecast.map(function (f, i) {
        const net = f.expected - f.costs;
        return '<div class="bar-col"><span class="bar-val">' + fmt.kesShort(net) + '</span><div class="bar' + (i === 0 ? ' gold' : '') + '" style="height:' + Math.round(net / (maxF - totalCosts + 50000) * 80) + 'px"></div><span class="bar-label">' + f.m + ' net</span></div>';
      }).join('') + '</div>' +
      '<div class="table-wrap" style="margin-top:8px"><table class="tbl compact"><thead><tr><th>Month</th><th class="num">Expected in</th><th class="num">Costs</th><th class="num">Net</th></tr></thead><tbody>' + forecast.map(function (f) { return '<tr><td>' + f.m + ' 2026</td><td class="num">' + fmt.kes(f.expected) + '</td><td class="num" style="color:var(--rust)">−' + fmt.kes(f.costs) + '</td><td class="num"><strong>' + fmt.kes(f.expected - f.costs) + '</strong></td></tr>'; }).join('') + '</tbody></table></div><p class="card-note">Illustrative model using the occupied rent roll, 95–97% collection and current operating cost run-rate. Not a prediction.</p></div>';

    const reportCard = '<div class="card card-pad dark"><div class="card-head"><div><span class="eyebrow" style="color:#e1c879;margin-bottom:4px">Replaces the owner statement</span><h3 style="font-size:20px;margin-bottom:5px">Internal monthly operating report</h3><p class="sub">The owned model ends in an internal management account — not an external owner statement.</p></div><span class="role-ic" style="background:rgba(201,168,76,.16);border-color:rgba(201,168,76,.35);color:var(--gold-soft)">' + RW.icon('receipt', 19) + '</span></div><a class="btn gold" href="#/app/owned/owned-report">Open operating report ' + RW.icon('right', 14) + '</a></div>';

    const quickCard = '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Quick actions</h3></div></div><div class="btn-row"><button type="button" class="btn sm primary" data-action="new-maintenance">' + RW.icon('plus', 14) + 'New internal request</button><a class="btn sm" href="#/app/owned/notices">' + RW.icon('send', 14) + 'Tenant notice</a><a class="btn sm" href="#/app/owned/invoices">' + RW.icon('file', 14) + 'Invoices</a><a class="btn sm" href="#/app/owned/payments">' + RW.icon('wallet', 14) + 'Reconcile payments</a></div><p class="card-note">' + notices + ' notice' + (notices === 1 ? '' : 's') + ' approved in this session · ' + reqs.length + ' open maintenance requests · 58 active tenants.</p></div>';

    return ui.pageHead({ eyebrow: 'Owned-property manager · Brian Otieno', title: 'Owned portfolio dashboard', sub: 'Westlands Court · 62 premium apartments · one building, one owner, one operating team.', actions: '<a class="btn" href="#/app/owned/property">' + RW.icon('building', 15) + 'Building detail</a><a class="btn" href="#/app/owned/notices">' + RW.icon('send', 15) + 'Send notice</a><a class="btn primary" href="#/app/owned/owned-report">' + RW.icon('receipt', 15) + 'Internal operating report</a>' }) +
      '<div class="ctx-banner dark-ctx">' + RW.icon('briefcase', 16) + '<span><b>Owned portfolio:</b> owner, manager and approver are the same organisation. There is no external owner layer, owner approval hand-off or owner settlement statement.</span></div>' +
      kpis +
      '<div class="grid sidebar"><div class="stack">' + perfCard + relettingCard + forecastCard + costCard + '</div>' +
      '<div class="stack">' + approvalsCard + reportCard + quickCard + '</div></div>';
  };
})();
