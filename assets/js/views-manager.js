/* RentWyse click-through demo — property manager workspace and notice workflow (Ruth Njeri) */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const V = (RW.views = RW.views || {});
  function S() { return RW.store.state; }
  function ctx() { return RW.uiState.ctx || {}; }

  function clientProps() {
    let props = RW.calc.propsFor('manager');
    if (ctx().propId && props.some(function (p) { return p.id === ctx().propId; })) props = props.filter(function (p) { return p.id === ctx().propId; });
    const owner = RW.uiState.flow.workspaceOwner;
    if (owner) props = props.filter(function (p) { return p.ownerId === owner; });
    return props;
  }
  function onboardingCardHtml() {
    if (!RW.onb) return '';
    const ob = S().onboarding; const pct = Rw_onbPct(ob); const live = !!(ob && ob.goLive && ob.goLive.live); const c = RW.onb.inviteCounts(ob); const r = RW.onb.readiness(ob);
    return '<div class="card card-pad gold-top"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">New client setup &amp; launch</span><h3 style="font-size:18px;margin-bottom:5px">' + e((ob && ob.org && ob.org.legalName) || 'Acacia Court Apartments') + '</h3><p class="sub">' + (live ? 'Live with ' + ob.units.length + ' units and ' + ob.tenants.length + ' tenancies.' : 'Import tenants, verify the payment route, invite users and go live.') + '</p></div>' + (live ? ui.chip('paid', 'Live') : ui.chip('review', pct + '% set up')) + '</div>' +
      (!live ? '<div class="progress gold" style="margin-bottom:8px"><span style="width:' + pct + '%"></span></div>' : '') +
      '<div class="metric-inline" style="margin-bottom:12px"><div><b>' + (ob ? ob.units.length : 0) + '</b><span>units</span></div><div><b>' + (ob ? ob.tenants.length : 0) + '</b><span>tenancies committed</span></div><div><b>' + (c.sent || 0) + '</b><span>invitations sent</span></div><div><b>' + r.done + '/' + r.total + '</b><span>go-live gates</span></div></div>' +
      '<div class="btn-row"><button type="button" class="btn sm primary" data-action="enter-role" data-role="onboarding">' + RW.icon('sparkle', 14) + (live ? 'Open setup &amp; launch' : 'Open setup &amp; launch') + ' ' + RW.icon('right', 13) + '</button><button type="button" class="btn sm" data-action="go-golive-demo">' + RW.icon('flag', 14) + 'Go-live checklist</button></div>' +
      '<p class="card-note">Separate synthetic client workspace — onboarding Acacia Court does not change Mwangaza’s seeded portfolio.</p></div>';
  }
  function Rw_onbPct(ob) { return RW.onb.setupPct(ob); }
  function collRate(ids) {
    const invs = S().invoices.filter(function (i) { return ids.indexOf(i.propertyId) !== -1 && i.status !== 'draft'; });
    const billed = invs.reduce(function (s, i) { return s + i.total; }, 0);
    const collected = invs.reduce(function (s, i) { return s + Math.min(i.paid, i.total); }, 0);
    return { billed: billed, collected: collected, rate: billed ? collected / billed * 100 : 0, count: invs.length };
  }

  /* ====================================================================== */
  /* MANAGER WORKSPACE                                                      */
  /* ====================================================================== */
  V.workspace = function () {
    const st = S();
    const props = clientProps();
    const ids = props.map(function (p) { return p.id; });
    const rec = RW.calc.reconStats();
    const drafts = S().invoices.filter(function (i) { return ids.indexOf(i.propertyId) !== -1 && i.status === 'draft'; });
    const openReqs = RW.calc.openRequests(ids);
    const approvals = openReqs.filter(function (r) { return r.ownerApproval === 'pending' && r.status === 'Awaiting approval'; });
    const cr = collRate(ids);
    const occ = S().units.filter(function (u) { return ids.indexOf(u.propertyId) !== -1 && u.status === 'occupied'; });
    const vac = S().units.filter(function (u) { return ids.indexOf(u.propertyId) !== -1 && u.status === 'vacant'; });
    const roll = S().units.filter(function (u) { return ids.indexOf(u.propertyId) !== -1; }).reduce(function (s, u) { return s + u.rent; }, 0);
    const owner = RW.uiState.flow.workspaceOwner || '';
    const owners = [{ id: '', name: 'All owners' }];
    RW.calc.propsFor('manager').forEach(function (p) { if (!owners.some(function (o) { return o.id === p.ownerId; })) owners.push({ id: p.ownerId, name: p.ownerName }); });
    const remindersDue = S().invoices.filter(function (i) { return ids.indexOf(i.propertyId) !== -1 && ['pending', 'overdue', 'partial'].indexOf(RW.calc.invoiceStatus(i)) !== -1 && !i.reminderSent; });
    const noticeCount = noticeCandidates().length;
    const high = openReqs.filter(function (r) { return r.priority === 'High' || r.priority === 'Critical'; }).length;
    const scopeName = ctx().propId && props.length === 1 ? props[0].name : (owner ? props.map(function (p) { return p.name; }).join(', ') : 'All client properties');
    const counts = { Critical: 0, High: 0, Medium: 0, Low: 0 }; openReqs.forEach(function (r) { counts[r.priority] = (counts[r.priority] || 0) + 1; });

    const actions = '<button type="button" class="btn primary" data-action="open-rentrun">' + RW.icon('play', 15) + 'Create rent run</button><button type="button" class="btn" data-action="new-maintenance">' + RW.icon('plus', 15) + 'New maintenance request</button>';

    const selectors = '<div class="card card-pad" style="padding:13px 16px;margin-bottom:18px"><div class="toolbar" style="margin:0"><span class="small strong" style="color:var(--forest)">' + RW.icon('filter', 15) + ' Workspace scope</span>' +
      '<label class="sr-only" for="wsOwner">Owner</label><select class="select filter-select" id="wsOwner" data-change="workspace-owner"><option value="">All owners</option>' + owners.filter(function (o) { return o.id; }).map(function (o) { return '<option value="' + o.id + '"' + (owner === o.id ? ' selected' : '') + '>' + e(o.name) + '</option>'; }).join('') + '</select>' +
      '<label class="sr-only" for="wsProperty">Property</label><select class="select filter-select" id="wsProperty" data-change="workspace-property"><option value="">All client properties</option>' + RW.calc.propsFor('manager').map(function (p) { return '<option value="' + p.id + '"' + (ctx().propId === p.id ? ' selected' : '') + '>' + e(p.name) + '</option>'; }).join('') + '</select>' +
      '<span class="spacer"></span><span class="small muted">' + props.length + ' propert' + (props.length === 1 ? 'y' : 'ies') + ' · ' + occ.length + ' let · ' + vac.length + ' vacant · ' + fmt.kesShort(roll) + ' rent roll</span></div></div>';

    const kpis = '<div class="kpi-grid six">' +
      ui.kpi({ label: 'Collections health', value: cr.rate.toFixed(1) + '%', sub: fmt.kes(cr.collected) + ' of ' + fmt.kes(cr.billed) + ' billed · due 5 Mar', icon: 'wallet', tone: 'dark', info: 'Collected ÷ billed across issued invoices in the selected scope. March invoices are due on 5 March, so this figure is expected to rise during the first week of the month.' }) +
      ui.kpi({ label: 'Unmatched payments', value: String(rec.openManual.length), sub: fmt.kes(rec.openManual.reduce(function (s, q) { return s + q.amount; }, 0)) + ' in manual queue', icon: 'alert', tone: rec.openManual.length ? 'alert' : '' }) +
      ui.kpi({ label: 'Open repairs', value: String(openReqs.length), sub: high + ' high / critical · ' + approvals.length + ' need owner approval', icon: 'wrench' }) +
      ui.kpi({ label: 'Invoices awaiting issue', value: String(drafts.length), sub: drafts.length ? fmt.kes(drafts.reduce(function (s, i) { return s + i.total; }, 0)) + ' in drafts' : 'March rent run issued', icon: 'file', tone: drafts.length ? 'gold' : '' }) +
      ui.kpi({ label: 'Owner approvals pending', value: String(approvals.length), sub: fmt.kes(approvals.reduce(function (s, r) { return s + r.costEstimate; }, 0)) + ' awaiting owners', icon: 'shield', tone: approvals.length ? 'gold' : '' }) +
      ui.kpi({ label: 'Notices & leases to review', value: String(noticeCount), sub: 'Arrears and expiring leases', icon: 'send' }) +
      '</div>';

    const runbook = [
      { key: 'rentrun', icon: 'play', title: 'Create a monthly rent run', sub: 'Generate lease-based invoices for occupied units and review drafts before issuing.', status: drafts.length ? drafts.length + ' drafts waiting' : 'March run issued', label: 'Open rent run', action: 'open-rentrun', primary: true },
      { key: 'issue', icon: 'file', title: 'Issue invoices in bulk', sub: 'Issue every draft invoice, notify tenants (simulated) and add it to the ledger.', status: drafts.length ? drafts.length + ' ready to issue' : 'Nothing waiting', label: 'Issue drafts', action: 'issue-all-drafts', disabled: !drafts.length, busy: 'issueDrafts' },
      { key: 'remind', icon: 'bell', title: 'Send automatic rent reminders', sub: 'Queue courtesy reminders to tenants with open invoices and no reminder sent yet.', status: remindersDue.length + ' recipients', label: 'Review reminders', action: 'open-reminders', disabled: !remindersDue.length },
      { key: 'match', icon: 'scale', title: 'Match payments', sub: 'Review the manual queue and accept confident automatic matches.', status: rec.openManual.length + ' unmatched', label: 'Open payments', action: 'go', screen: 'payments' },
      { key: 'receipts', icon: 'receipt', title: 'Generate receipts', sub: 'Every reconciled payment already has a numbered receipt. View or download recent receipts.', status: S().payments.length + ' receipts issued', label: 'View receipts', action: 'open-receipts-summary' },
      { key: 'statements', icon: 'coins', title: 'Prepare owner statements', sub: 'Check collected rent, costs, fees and arrears, then mark each statement reviewed.', status: Object.keys(S().ownerStatements).length + ' owners · Feb 2026', label: 'Owner statements', action: 'go', screen: 'statements' },
      { key: 'maint', icon: 'wrench', title: 'Submit maintenance for owner approval', sub: 'Create a request with an estimate. Above KES 25,000 it routes to the owner for approval.', status: approvals.length + ' pending', label: 'New request', action: 'new-maintenance' },
      { key: 'zoho', icon: 'plug', title: 'Export to Zoho Books', sub: 'Sync mapped invoices and receipts. Retry any failed records. Demo connected.', status: (S().integrations.zoho.readyInvoices.length + S().integrations.zoho.readyPayments.length) + ' ready', label: 'Open Zoho Books', action: 'go', screen: 'zoho' },
      { key: 'etims', icon: 'file', title: 'Queue or view eTIMS records', sub: 'Submit queued invoices, inspect payloads and retry failures. Demo connected — not KRA.', status: S().integrations.etims.items.filter(function (i) { return i.status === 'queued'; }).length + ' queued', label: 'Open eTIMS queue', action: 'go', screen: 'etims' }
    ];
    const runbookHtml = '<div class="card card-pad"><div class="card-head"><div><h3>Operating runbook</h3><p class="sub">What needs doing next — each action updates the ledger and the audit trail.</p></div><span class="badge-soft">' + RW.icon('grid', 13) + scopeName + '</span></div><div class="runbook-grid">' + runbook.map(function (r) {
      const attrs = (r.action === 'go' ? 'data-screen="' + r.screen + '"' : '') + (r.disabled ? ' disabled aria-disabled="true"' : '') + (r.busy ? ' data-busy="' + r.busy + '"' : '');
      const busy = r.busy && RW.uiState.busy === r.busy;
      const btnClass = 'btn sm ' + (r.primary ? 'primary' : '');
      return '<div class="runbook-item' + (r.disabled ? ' is-done' : '') + '"><div class="runbook-top"><span class="list-ic">' + RW.icon(r.icon, 16) + '</span><span class="chip chip-' + (r.disabled ? 'synced' : r.primary ? 'review' : 'neutral') + ' nodot">' + e(r.status) + '</span></div><b>' + e(r.title) + '</b><p>' + e(r.sub) + '</p><button type="button" class="' + btnClass + '" data-action="' + r.action + '" ' + attrs + '>' + (busy ? ui.spinner('Working…') : e(r.label) + ' ' + RW.icon('right', 13)) + '</button></div>';
    }).join('') + '</div></div>';

    const propHealth = '<div class="card card-pad"><div class="card-head"><div><h3>Portfolio health</h3><p class="sub">Collections and occupancy by property</p></div></div><div class="list">' + props.map(function (p) {
      const us = S().units.filter(function (u) { return u.propertyId === p.id; });
      const o = us.filter(function (u) { return u.status === 'occupied'; }).length;
      const c = collRate([p.id]);
      const reqs = RW.calc.openRequests([p.id]).length;
      return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('building', 15) + '</span><div style="flex:1"><b>' + e(p.name) + ' <span class="muted" style="font-weight:400">· ' + e(p.ownerName) + '</span></b><p>' + o + '/' + us.length + ' let · ' + reqs + ' open repairs</p><div class="progress thin" style="margin-top:5px;max-width:230px"><span style="width:' + c.rate.toFixed(0) + '%"></span></div></div></div><div class="list-side"><b>' + c.rate.toFixed(1) + '%</b><small>collected</small></div></div>';
    }).join('') + '</div><div class="split-note">Open repairs by priority: ' + ['Critical', 'High', 'Medium', 'Low'].map(function (k) { return '<strong>' + counts[k] + '</strong> ' + k.toLowerCase(); }).join(' · ') + '</div></div>';

    const queueCard = '<div class="card card-pad"><div class="card-head"><div><h3>Needs attention</h3><p class="sub">Unmatched payments and owner approvals</p></div><a class="btn xs" href="#/app/manager/payments">All payments</a></div>' +
      (rec.openManual.length ? '<div class="list">' + rec.openManual.slice(0, 3).map(function (q) {
        return '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon('wallet', 15) + '</span><div><b>' + fmt.kes(q.amount) + ' · ' + e(q.payer) + '</b><p>' + e(q.reason) + '</p></div></div><button type="button" class="btn xs primary" data-action="open-match" data-id="' + q.id + '">Match</button></div>';
      }).join('') + '</div>' : '<div class="badge-soft" style="margin-bottom:10px">' + RW.icon('check', 13) + 'No unmatched payments</div>') +
      (approvals.length ? '<div class="split-note"><strong>Owner approvals</strong></div><div class="list">' + approvals.slice(0, 4).map(function (r) {
        return '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon('wrench', 15) + '</span><div><b>' + e(r.title) + '</b><p>' + e(r.id) + ' · ' + fmt.kes(r.costEstimate) + ' · awaiting owner</p></div></div><button type="button" class="btn xs" data-action="open-request" data-id="' + r.id + '">Review</button></div>';
      }).join('') + '</div>' : '') + '</div>';

    return ui.pageHead({ eyebrow: 'Property manager · Mwangaza Property Services', title: 'Manager workspace', sub: 'Good morning, Ruth. Here is what needs doing across your client portfolio — with owner-ready records behind every action.', actions: actions }) +
      selectors + kpis +
      '<div class="grid sidebar"><div>' + runbookHtml + '</div><div class="stack">' + propHealth + queueCard + onboardingCardHtml() + '</div></div>';
  };

  /* ====================================================================== */
  /* NOTICE FLOW                                                            */
  /* ====================================================================== */
  function noticeCandidates() {
    const props = RW.calc.propsFor('manager');
    const ids = props.map(function (p) { return p.id; });
    const seen = {};
    const list = [];
    S().units.forEach(function (u) {
      if (ids.indexOf(u.propertyId) === -1 || u.status !== 'occupied') return;
      const expiring = u.leaseEnd && u.leaseEnd <= '2026-06-01';
      // Prefer the live overdue invoice balance (e.g. C-108) so paying an invoice updates this list.
      let overdue = 0;
      S().invoices.forEach(function (i) { if (i.unitId === u.id && RW.calc.invoiceStatus(i) === 'overdue') overdue += RW.calc.invoiceBalance(i); });
      let arrears = overdue > 0 ? overdue : (u.arrears || 0);
      if (u.id === 'kilimani-A-106') arrears = 0; // lease-expiry candidate only; no arrears expected
      if (arrears > 0 || expiring) {
        if (seen[u.id]) return; seen[u.id] = true;
        list.push({ unitId: u.id, name: u.tenantName, label: u.label, propertyId: u.propertyId, propertyName: RW.calc.property(u.propertyId).name, ownerId: u.propertyId === 'kilimani' || u.propertyId === 'ruiru' ? (u.propertyId === 'kilimani' ? 'grace' : 'samuel') : 'david', arrears: arrears, leaseEnd: u.leaseEnd, renewalDue: !!u.renewalDue, expiring: !!expiring, unit: u });
      }
    });
    list.sort(function (a, b) { return (b.arrears - a.arrears) || (a.label < b.label ? -1 : 1); });
    return list;
  }
  function addDays(iso, days) {
    const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + days);
    const p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  const NOTICE_TYPES = [
    ['Reminder', 'Courtesy rent reminder', 'send'], ['Demand for arrears', 'Formal demand for outstanding rent', 'file'],
    ['Notice to vacate', 'Landlord notice under the lease', 'logout'], ['Lease renewal', 'Renewal offer with updated terms', 'refresh']
  ];
  function buildNotice(c) {
    const u = c.unit;
    const first = (c.name || 'Tenant').split(' ')[0];
    const type = c.type;
    const lease = S().leases['l-amina'];
    const due = fmt.date('2026-03-05');
    const arrears = c.arrears;
    const currentRent = u.rent;
    const renewalRent = Math.round(currentRent * 1.05 / 50) * 50;
    const noticeDays = 60;
    const vacateBy = addDays(S().meta.demoDate, noticeDays);
    let subject = '', paragraphs = [], legalNote = '';
    if (type === 'Reminder') {
      subject = 'Rent reminder — Unit ' + c.label + ', ' + c.propertyName;
      paragraphs = [
        'Dear ' + first + ',',
        'This is a courtesy reminder that rent for ' + c.propertyName + ', Unit ' + c.label + ' is due on ' + due + '. Our records show ' + (arrears > 0 ? 'an outstanding balance of ' + fmt.kes(arrears) + ' as at ' + fmt.date(S().meta.demoDate) + '.' : 'no arrears on your account at ' + fmt.date(S().meta.demoDate) + '. Your next rent instalment is due on ' + due + '.'),
        'Please arrange payment by the due date, or by the end of any grace period stated in your lease. You can pay via M-Pesa using your unit reference. If you have already paid, kindly share your payment reference so that we can reconcile it.',
        'If you are experiencing difficulty paying, please contact the management office before the due date so that we can discuss the available options.',
        'Yours sincerely,<br><strong>Mwangaza Property Services</strong><br>For and on behalf of the landlord'
      ];
      legalNote = 'Courtesy reminder. No legal action is threatened or implied by this template.';
    } else if (type === 'Demand for arrears') {
      subject = 'Demand for outstanding rent — Unit ' + c.label + ', ' + c.propertyName;
      paragraphs = [
        'Dear ' + first + ',',
        'Our records show that as at ' + fmt.date(S().meta.demoDate) + ', the amount of ' + (arrears > 0 ? fmt.kes(arrears) : 'KES [amount to be confirmed]') + ' remains outstanding in respect of rent and associated charges for ' + c.propertyName + ', Unit ' + c.label + '.',
        'We require payment of the outstanding amount within seven (7) days of the date of this letter. Payment may be made via M-Pesa using your unit reference or by bank transfer to the account details on your lease.',
        'If payment is not received within that period, the landlord reserves the right to take the steps permitted by the lease and applicable law, including recovery of the debt and, where lawful, termination of the tenancy. Any late-payment charge must follow the signed lease and applicable law; nothing in this letter imposes a new charge.',
        'If you believe this balance is incorrect or you wish to propose a payment plan, please contact the management office in writing before the deadline above.',
        'Yours faithfully,<br><strong>Mwangaza Property Services</strong><br>For and on behalf of the landlord'
      ];
      legalNote = 'Template for review — not legal advice. The signed lease, rent statement and any statutory notice requirements must be checked before issue.';
    } else if (type === 'Notice to vacate') {
      subject = 'Notice to vacate — Unit ' + c.label + ', ' + c.propertyName;
      paragraphs = [
        'Dear ' + first + ',',
        'We write on behalf of the landlord in respect of your tenancy of ' + c.propertyName + ', Unit ' + c.label + '. Notice is hereby given that the landlord requires possession of the premises.',
        'In accordance with the notice period stated in your lease, you are required to vacate the premises on or before ' + fmt.date(vacateBy) + ', being ' + noticeDays + ' days from the date of this notice.',
        'You remain responsible for rent and other charges due under the lease up to the date you vacate, and for returning the premises in the condition required by the lease, fair wear and tear excepted. A joint inspection and handover will be arranged before the vacate date.',
        'This notice is given without prejudice to the landlord’s other rights under the lease and applicable law. Please direct any questions about the handover or deposit to the management office.',
        'Yours faithfully,<br><strong>Mwangaza Property Services</strong><br>For and on behalf of the landlord'
      ];
      legalNote = 'Template for review — not legal advice. Notice period assumed 60 days under clause 9 of the standard lease. Statutory and lease requirements must be verified before issue.';
    } else {
      subject = 'Lease renewal offer — Unit ' + c.label + ', ' + c.propertyName;
      paragraphs = [
        'Dear ' + first + ',',
        'We are pleased to offer a renewal of your tenancy for ' + c.propertyName + ', Unit ' + c.label + ' for a further period of twelve (12) months, from 1 May 2026 to 30 April 2027.',
        'The proposed rent for the renewal term is ' + fmt.kes(renewalRent) + ' per month (current rent ' + fmt.kes(currentRent) + '), payable in advance on or before the 5th day of each month. A grace period of 5 days applies. The late-payment charge, if any, follows the terms of the signed lease and applicable law.',
        'All other terms of your current lease remain unchanged unless expressly varied in the renewal. Please confirm whether you wish to accept this offer in writing by 31 March 2026 so that the renewal documents can be prepared for signature.',
        'Yours sincerely,<br><strong>Mwangaza Property Services</strong><br>For and on behalf of the landlord'
      ];
      legalNote = 'Renewal offer template for review. Proposed rent is illustrative and subject to the landlord’s approval.';
    }
    return { subject: subject, paragraphs: paragraphs, legalNote: legalNote, type: type, recipient: c.name, unit: c.label, property: c.propertyName, arrears: arrears, vacateBy: vacateBy, renewalRent: renewalRent };
  }
  function currentNotice() {
    const f = RW.uiState.flow;
    if (!f.notice) f.notice = { unitId: null, type: 'Reminder', delivery: null, error: null };
    const cands = noticeCandidates();
    if (f.notice.delivery) return { f: f.notice, candidates: cands, candidate: null, notice: null };
    let c = cands.find(function (x) { return x.unitId === f.notice.unitId; });
    if (!c) { c = cands[0]; f.notice.unitId = c ? c.unitId : null; }
    return { f: f.notice, candidates: cands, candidate: c, notice: c ? buildNotice({ unit: c.unit, type: f.notice.type, arrears: c.arrears, name: c.name, label: c.label, propertyName: c.propertyName }) : null };
  }
  function noticeModalHtml() {
    const cur = currentNotice();
    if (!cur.candidate) return ui.empty('send', 'Nothing to review', 'Select a tenant and notice type first.');
    const c = cur.candidate, n = cur.notice;
    return '<div class="callout warn" style="margin-top:0">' + RW.icon('alert', 18) + '<div><strong>Template for review — not legal advice.</strong> ' + e(n.legalNote) + '</div></div>' +
      '<div class="summary-rows"><div><span>Recipient</span><span><strong>' + e(n.recipient) + '</strong> · ' + e(n.unit) + ' · ' + e(n.property) + '</span></div><div><span>Notice type</span><span><strong>' + e(n.type) + '</strong></span></div><div><span>Subject</span><span>' + e(n.subject) + '</span></div><div><span>Delivery (simulated)</span><span>SMS + email queued · copy stored in tenant timeline</span></div><div><span>Reviewed and approved by</span><span><strong>Ruth Njeri</strong> · Property manager</span></div></div>' +
      '<label class="check-item" style="margin-top:14px;padding:11px 12px;border:1px solid var(--line);border-radius:9px;background:var(--paper)"><input type="checkbox" id="noticeConfirm"><span>I have reviewed this <strong>Template for review</strong> and confirm the tenant, unit, amounts, dates and lease terms are accurate. I understand this demo does not send a real notice.</span></label>' +
      '<div class="form-error" id="noticeModalError" style="display:none;margin:12px 0 0"></div>';
  }
  function sentNoticeHtml(log, extra) {
    return '<div class="card card-pad gold-top" style="margin-bottom:14px"><div class="flex justify-between items-start gap12 wrap"><div><span class="eyebrow dark" style="margin-bottom:4px">Simulated delivery</span><h3 style="font-size:21px;margin-bottom:3px">' + e(log.subject) + '</h3><p class="small muted" style="margin:0">To ' + e(log.tenantName) + ' · Unit ' + e(log.unitLabel) + ' · ' + e(log.propertyName) + '</p></div>' + ui.chip('synced', 'Simulated delivery queued') + '</div>' +
      '<div class="table-wrap" style="margin-top:14px"><table class="tbl compact"><tbody><tr><td>Notice reference</td><td class="num"><span class="ref-code">' + e(log.ref) + '</span></td></tr><tr><td>Notice type</td><td class="num">' + e(log.type) + '</td></tr><tr><td>Delivery channels</td><td class="num">SMS + email (simulated, queued)</td></tr><tr><td>Approved by</td><td class="num">Ruth Njeri · Property manager</td></tr><tr><td>Sent at</td><td class="num">' + fmt.dateTime(log.sentAt) + '</td></tr><tr><td>Stored copy</td><td class="num">Tenant timeline · ' + e(log.ref) + '</td></tr></tbody></table></div>' +
      '<div class="callout warn" style="margin-bottom:0">' + RW.icon('shield', 18) + '<div><strong>No real notice was sent.</strong> This is a simulated delivery of a <em>Template for review</em>. SMS and email were queued locally only; no recipient was contacted.</div></div>' + (extra || '') + '</div>';
  }
  RW.noticeHelper = { candidates: noticeCandidates, current: currentNotice, modalHtml: noticeModalHtml, sentHtml: sentNoticeHtml, buildNotice: buildNotice };

  V.notices = function () {
    const cur = currentNotice();
    const f = cur.f;
    const c = cur.candidate, n = cur.notice;
    const log = f.delivery ? S().noticeLog.find(function (x) { return x.id === f.delivery; }) : null;
    const recent = S().noticeLog.slice(0, 4);
    let builder;
    if (log) {
      builder = sentNoticeHtml(log) + '<div class="btn-row"><button type="button" class="btn primary" data-action="notice-new">' + RW.icon('plus', 15) + 'Start another notice</button><a class="btn" href="#/app/manager/payments">Go to payments</a></div>';
    } else if (!c) {
      builder = ui.empty('send', 'No tenants need a notice', 'Every tenant is current and no leases are expiring in the next 90 days.');
    } else {
      const arrearsMissing = f.type === 'Demand for arrears' && c.arrears <= 0;
      builder = '<div class="card card-pad"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:4px">Step 2 · Choose notice type</span><h3 style="font-size:20px;margin-bottom:4px">' + e(c.name) + ' · ' + e(c.label) + '</h3><p class="sub">' + e(c.propertyName) + ' · ' + (c.arrears > 0 ? 'Arrears ' + fmt.kes(c.arrears) : 'No arrears') + ' · lease ends ' + fmt.date(c.leaseEnd) + '</p></div>' + (c.renewalDue ? ui.chip('review', 'Renewal due') : '') + '</div>' +
        '<div class="notice-type-grid" role="radiogroup" aria-label="Notice type">' + NOTICE_TYPES.map(function (t) {
          return '<button type="button" role="radio" aria-checked="' + (f.type === t[0] ? 'true' : 'false') + '" class="notice-type' + (f.type === t[0] ? ' selected' : '') + '" data-action="notice-type" data-type="' + t[0] + '">' + RW.icon(t[2], 17) + '<b>' + t[0] + '</b><span>' + t[1] + '</span></button>';
        }).join('') + '</div>' +
        (f.error ? '<div class="form-error" style="margin-top:12px">' + e(f.error) + '</div>' : '') +
        (arrearsMissing ? '<div class="callout warn" style="margin-top:12px">' + RW.icon('info', 18) + '<div><strong>No arrears recorded for this tenant.</strong> A demand for arrears needs an outstanding balance. Select a tenant with arrears, or choose another notice type.</div></div>' : '') +
        '</div>' +
        '<div class="card letter-preview" style="margin-top:16px"><div class="letter-top"><div>' + RW.public.brand('#/', 'dark sm') + '<div class="small muted" style="margin-top:6px">Mwangaza Property Services · Synthetic demo notice</div></div><span class="chip chip-review">Template for review</span></div>' +
        '<div class="letter-meta"><div><span class="label">To</span><strong>' + e(n.recipient) + '</strong><br>Unit ' + e(n.unit) + ', ' + e(n.property) + '<br>Synthetic address · Nairobi, Kenya</div><div class="right"><span class="label">Date</span><strong>' + fmt.date(S().meta.demoDate) + '</strong><br><span class="ref-code">' + e(RW.store.nextRef('NTC')) + '</span></div></div>' +
        '<h3 class="letter-subject">' + e(n.subject) + '</h3>' + n.paragraphs.map(function (p, i) { return '<p class="' + (i === 0 ? 'letter-salutation' : i === n.paragraphs.length - 1 ? 'letter-sign' : '') + '">' + p + '</p>'; }).join('') +
        '<div class="letter-disclaimer">' + RW.icon('shield', 14) + ' <strong>' + (n.type === 'Reminder' ? 'Courtesy reminder.' : 'Template for review.') + '</strong> ' + e(n.legalNote) + ' Not legal advice. A human must review and approve before any send.</div></div>' +
        '<div class="btn-row" style="margin-top:16px"><button type="button" class="btn primary lg" data-action="open-notice-approve"' + (arrearsMissing ? ' disabled' : '') + '>' + RW.icon('check', 16) + 'Review and approve</button><button type="button" class="btn" data-action="notice-reset-type">Reset template</button><span class="small muted">' + RW.icon('lock', 13) + ' Step 3: a named reviewer approves before simulated sending</span></div>';
    }
    return ui.pageHead({ eyebrow: 'Property manager · Notices & leases', title: 'Notices &amp; leases', sub: 'Select a tenant with arrears or an expiring lease, merge their details into a template, then review and approve before a simulated send.', actions: '<a class="btn" href="#/app/manager/invoices">' + RW.icon('file', 15) + 'Invoices &amp; arrears</a>' }) +
      '<div class="callout warn" style="margin-top:0">' + RW.icon('shield', 18) + '<div><strong>Every demand letter, notice to vacate and renewal is a <em>Template for review</em>.</strong> This is not legal advice. A person must check the signed lease, amounts, dates and applicable law. The demo never sends a real notice.</div></div>' +
      '<div class="grid sidebar-left"><div class="card card-pad"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">Step 1 · Select tenant</span><h3 style="font-size:19px;margin-bottom:2px">Arrears &amp; expiring leases</h3><p class="sub">' + cur.candidates.length + ' tenant' + (cur.candidates.length === 1 ? '' : 's') + ' with arrears or a lease expiring within 90 days</p></div></div>' +
      (cur.candidates.length ? '<div class="recipient-list">' + cur.candidates.map(function (x) {
        return '<button type="button" class="recipient-item' + (c && c.unitId === x.unitId && !log ? ' selected' : '') + '" data-action="notice-pick" data-id="' + x.unitId + '"><span class="avatar sm sand">' + e(fmt.initials(x.name)) + '</span><span class="recipient-main"><b>' + e(x.name) + '</b><small>' + e(x.label) + ' · ' + e(x.propertyName) + '</small></span><span class="recipient-tags">' + (x.arrears > 0 ? '<span class="chip chip-overdue nodot">' + fmt.kesShort(x.arrears) + '</span>' : '') + (x.expiring ? '<span class="chip chip-pending nodot">Ends ' + fmt.shortDate(x.leaseEnd) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>' : ui.empty('check', 'Nothing to review', 'No tenant currently has arrears or a lease expiring soon.')) +
      '<p class="card-note">' + RW.icon('info', 13) + ' If a tenant settles their arrears in another role (for example Grace Mutua after statement reconciliation), they drop off this list automatically.</p></div>' +
      '<div class="stack">' + builder +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Recently approved notices</h3><p class="sub">Simulated deliveries stored in tenant timelines</p></div></div>' + (recent.length ? '<div class="list">' + recent.map(function (x) { return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('send', 14) + '</span><div><b>' + e(x.subject) + '</b><p>' + e(x.tenantName) + ' · ' + e(x.type) + ' · ' + fmt.dateTime(x.sentAt) + '</p></div></div><div class="list-side">' + ui.chip('synced', 'Simulated') + '</div></div>'; }).join('') + '</div>' : '<p class="small muted" style="margin:0">No notices approved in this session yet. Approve one above to see delivery status and the stored timeline copy.</p>') + '</div></div></div>';
  };
})();
