/* RentWyse click-through demo — caretaker mobile-first task flows (Peter Kamau) */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const V = (RW.views = RW.views || {});
  const PROPS = ['kilimani', 'ruiru'];
  function S() { return RW.store.state; }
  function F() { return RW.uiState.flow; }
  function myRequests() { return S().requests.filter(function (r) { return PROPS.indexOf(r.propertyId) !== -1; }); }
  function openReqs() {
    return myRequests().filter(function (r) { return ['Resolved', 'Closed', 'Rejected'].indexOf(r.status) === -1; }).sort(function (a, b) {
      const pr = { Critical: 0, High: 1, Medium: 2, Low: 3 };
      const st = { 'Awaiting approval': -1, 'In progress': 0, Assigned: 1, Submitted: 2 };
      return ((st[a.status] === undefined ? 3 : st[a.status]) - (st[b.status] === undefined ? 3 : st[b.status])) || (pr[a.priority] - pr[b.priority]);
    });
  }
  function dueAccounts() {
    return S().meterAccounts.filter(function (a) {
      return !S().meterReadings.some(function (r) { return r.accountId === a.id; });
    });
  }
  function myAlerts() {
    return S().alerts.filter(function (a) {
      if (PROPS.indexOf(a.propertyId) === -1) return false;
      if (a.type === 'noise' || a.type === 'air') return ['active', 'acknowledged', 'escalated'].indexOf(a.status) !== -1;
      return ['open', 'acknowledged', 'escalated'].indexOf(a.status) !== -1;
    });
  }
  function queueSync(label) {
    const sy = S().caretakerSync;
    if (!sy.online) {
      sy.pending.push({ id: 'SYN-' + (sy.pending.length + 1), label: label, at: RW.store.nowIso() });
      sy.lastMessage = 'Saved on device — waiting for connection';
      return true;
    }
    sy.lastSync = RW.store.nowIso(); sy.lastMessage = 'Synced automatically';
    return false;
  }
  function meterFor(accountId) { return S().meterAccounts.find(function (a) { return a.id === accountId; }); }

  function ensureMeterFlow() {
    const f = F();
    if (!f.meter) f.meter = { step: 0, accountId: 'MTR-B206-W', current: '', photo: false, error: null, result: null };
    return f.meter;
  }
  function unitOptionsFor(propertyId) {
    return S().meterAccounts.filter(function (a) { return a.propertyId === propertyId; });
  }

  /* ====================================================================== */
  /* CARETAKER HOME                                                         */
  /* ====================================================================== */
  V['caretaker-home'] = function () {
    const sy = S().caretakerSync;
    const due = dueAccounts();
    const reqs = openReqs();
    const notices = S().caretakerNotices.filter(function (n) { return n.status === 'To post'; });
    const alerts = myAlerts();
    const activeSensorAlerts = alerts.filter(function (a) { return a.status === 'active'; }).length;
    const syncChip = sy.online ? ui.chip('synced', 'Online · synced') : ui.chip('pending', 'Offline · saved on device');
    return ui.pageHead({ eyebrow: 'Caretaker · Peter Kamau', title: 'Today’s tasks', sub: 'Monday 2 March 2026 · Kilimani Heights &amp; Ruiru Gardens. Everything still works offline; changes sync when you are back online.', actions: '<button type="button" class="btn primary" data-action="go" data-screen="meter">' + RW.icon('gauge', 15) + 'Take meter reading</button>' }) +
      (sy.online ? '' : '<div class="alert-banner warn"><span class="alert-ic">' + RW.icon('offline', 18) + '</span><div class="alert-body"><strong>You are working offline</strong><p>Readings, repair updates and alert acknowledgements are saved on this device and will sync when you reconnect.</p></div><div class="alert-actions"><button type="button" class="btn sm" data-action="go" data-screen="caretaker-sync">Open sync status</button></div></div>') +
      '<div class="caretaker-top">' +
      '<div class="card card-pad"><div class="flex items-center justify-between gap12 wrap"><div class="flex items-center gap12"><span class="role-ic">' + RW.icon('key', 19) + '</span><div><span class="label" style="margin:0">Assigned properties</span><b style="font-family:var(--display);font-size:17px;color:var(--forest)">Kilimani Heights · Ruiru Gardens</b><span class="small muted" style="display:block">66 units · 2 properties · caretaker Peter Kamau</span></div></div><div class="right">' + syncChip + '<div class="tiny muted" style="margin-top:4px">' + (sy.pending.length ? sy.pending.length + ' change' + (sy.pending.length === 1 ? '' : 's') + ' waiting to sync' : 'Last sync ' + fmt.time(sy.lastSync) + ' · all changes saved') + '</div></div></div></div></div>' +
      '<div class="ct-kpis">' +
      '<button type="button" class="ct-kpi" data-action="go" data-screen="meter"><span class="ct-kpi-ic gold">' + RW.icon('gauge', 20) + '</span><b>' + due.length + '</b><span>Meter readings due today</span><small>' + due.map(function (a) { const u = RW.calc.unit(a.unitId); return u ? u.label : ''; }).join(' · ') + '</small></button>' +
      '<button type="button" class="ct-kpi" data-action="go" data-screen="caretaker-repairs"><span class="ct-kpi-ic">' + RW.icon('wrench', 20) + '</span><b>' + reqs.length + '</b><span>Open repairs</span><small>' + reqs.filter(function (r) { return r.priority === 'High' || r.priority === 'Critical'; }).length + ' high priority · ' + reqs.filter(function (r) { return r.status === 'Awaiting approval'; }).length + ' awaiting approval</small></button>' +
      '<button type="button" class="ct-kpi" data-action="go" data-screen="caretaker-home"><span class="ct-kpi-ic">' + RW.icon('send', 20) + '</span><b>' + notices.length + '</b><span>Notices to post</span><small>Noticeboards at Kilimani &amp; Ruiru</small></button>' +
      '<button type="button" class="ct-kpi ' + (activeSensorAlerts ? 'alert' : '') + '" data-action="go" data-screen="sensors"><span class="ct-kpi-ic red">' + RW.icon('bell', 20) + '</span><b>' + alerts.length + '</b><span>Sensor &amp; leak alerts</span><small>' + activeSensorAlerts + ' new sensor alert' + (activeSensorAlerts === 1 ? '' : 's') + ' to acknowledge</small></button>' +
      '</div>' +
      '<div class="grid sidebar"><div class="stack">' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Meter readings due today</h3><p class="sub">Manual readings work even when a sensor is unavailable</p></div><span class="badge-soft">' + due.length + ' due</span></div>' +
      (due.length ? '<div class="list">' + due.map(function (a) {
        const u = RW.calc.unit(a.unitId);
        return '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon(a.meterType === 'water' ? 'drop' : 'zap', 16) + '</span><div><b>' + e(u ? u.label : a.unitId) + ' · ' + (a.meterType === 'water' ? 'Water' : 'Electricity') + ' meter</b><p>' + e(RW.calc.property(a.propertyId).name) + ' · meter ' + e(a.meterNo) + ' · previous ' + a.previous + ' ' + e(a.unitLabel) + ' · expected +' + a.expectedMin + ' to +' + a.expectedMax + '</p></div></div><button type="button" class="btn sm primary" data-action="meter-start" data-id="' + a.id + '">Read meter ' + RW.icon('right', 13) + '</button></div>';
      }).join('') + '</div>' : '<div class="badge-soft">' + RW.icon('check', 13) + 'All meter readings submitted for this cycle</div>') + '</div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Open repairs</h3><p class="sub">' + reqs.length + ' open across your two properties</p></div><button type="button" class="btn sm" data-action="go" data-screen="caretaker-repairs">View queue ' + RW.icon('right', 13) + '</button></div>' +
      (reqs.length ? '<div class="list">' + reqs.slice(0, 4).map(function (r) {
        const u = RW.calc.unit(r.unitId);
        const open = r.status !== 'Resolved' && r.status !== 'Closed' && r.status !== 'Rejected';
        return '<div class="list-item"><div class="list-main"><span class="list-ic ' + (open ? 'gold' : '') + '">' + RW.icon(r.category === 'Water' ? 'drop' : r.category === 'Electricity' ? 'zap' : 'wrench', 15) + '</span><div><b>' + e(r.title) + '</b><p>' + e(u ? u.label : '') + ' · ' + e(RW.calc.property(r.propertyId).name) + ' · ' + e(r.id) + ' · ' + e(r.status) + '</p></div></div><button type="button" class="btn xs primary" data-action="open-caretaker-task" data-id="' + r.id + '">Open</button></div>';
      }).join('') + '</div>' : ui.empty('check', 'No open repairs', 'New tenant requests appear here immediately.')) + '</div>' +
      '</div>' +
      '<div class="stack">' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Notices to post</h3></div><span class="chip chip-pending">' + notices.length + ' to post</span></div>' +
      (notices.length ? '<div class="list">' + notices.map(function (n) { return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('send', 14) + '</span><div><b>' + e(n.title) + '</b><p>' + e(n.audience) + ' · ' + e(n.body) + '</p></div></div><button type="button" class="btn xs primary" data-action="post-notice" data-id="' + n.id + '">Mark posted</button></div>'; }).join('') + '</div>' : '<div class="badge-soft">' + RW.icon('check', 13) + 'All notices posted</div>') + '</div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Sensor &amp; leak alerts</h3></div><button type="button" class="link-btn" data-action="go" data-screen="sensors">Open alerts</button></div>' +
      (alerts.length ? '<div class="list">' + alerts.slice(0, 3).map(function (a) {
        return '<div class="list-item"><div class="list-main"><span class="list-ic ' + (a.status === 'active' || a.status === 'open' ? 'red' : 'gold') + '">' + RW.icon(a.type === 'noise' ? 'volume' : a.type === 'air' ? 'wind' : 'drop', 15) + '</span><div><b>' + e(a.title) + '</b><p>' + e(a.location) + ' · ' + e(a.reading) + '</p></div></div><div class="list-side">' + ui.chip(a.status, a.status === 'active' ? 'New' : (a.status === 'escalated' ? 'Escalated' : fmt.title(a.status))) + '</div></div>';
      }).join('') + '</div>' : '<div class="badge-soft">' + RW.icon('check', 13) + 'No active alerts</div>') + '</div>' +
      '</div></div>';
  };

  /* ====================================================================== */
  /* METER READING FLOW                                                     */
  /* ====================================================================== */
  V.meter = function () {
    const f = ensureMeterFlow();
    const acct = meterFor(f.accountId) || S().meterAccounts[0];
    f.accountId = acct.id;
    const u = RW.calc.unit(acct.unitId);
    const prop = RW.calc.property(acct.propertyId);
    const steps = ['Select meter', 'Take reading', 'Submit & review'];
    const actions = f.step === 2 ? '' : '<button type="button" class="btn" data-action="meter-cancel">' + RW.icon('left', 15) + 'Back to tasks</button>';

    // Result
    if (f.step === 2 && f.result) {
      const r = f.result;
      const alert = r.alertId ? S().alerts.find(function (a) { return a.id === r.alertId; }) : null;
      return ui.pageHead({ eyebrow: 'Caretaker · Meter reading', title: 'Reading submitted', sub: prop.name + ' · Unit ' + e(u.label) + ' · ' + (acct.meterType === 'water' ? 'Water' : 'Electricity') + ' meter ' + e(acct.meterNo), actions: actions }) +
        ui.stepper(steps, 3) +
        (r.anomaly ? '<div class="alert-banner"><span class="alert-ic">' + RW.icon('alert', 20) + '</span><div class="alert-body"><strong>Possible leak or meter error — alert ' + e(r.alertId) + ' raised</strong><p>Reading increased by +' + r.change + ' ' + e(acct.unitLabel) + ' against an expected +' + acct.expectedMin + ' to +' + acct.expectedMax + '. The anomaly is now visible to the manager and on the estate leak-alert dashboard.</p></div><div class="alert-actions"><button type="button" class="btn sm primary" data-action="go" data-screen="sensors">View alert</button></div></div>'
          : '<div class="alert-banner info"><span class="alert-ic">' + RW.icon('check', 20) + '</span><div class="alert-body"><strong>Reading within the expected range</strong><p>No anomaly alert was raised. The utility charge preview has been updated for this unit.</p></div></div>') +
        '<div class="grid sidebar"><div class="stack"><div class="card card-pad"><div class="card-head"><div><h3>Reading summary</h3><p class="sub">' + e(prop.name) + ' · Unit ' + e(u.label) + ' · ' + fmt.date(S().meta.demoDate) + '</p></div><span class="chip chip-' + (r.anomaly ? 'alert' : 'synced') + '">' + (r.anomaly ? 'Anomaly' : 'Within range') + '</span></div>' +
        '<div class="reading-strip"><div><span class="label">Previous reading</span><b>' + acct.previous + '</b><small>' + e(acct.unitLabel) + '</small></div><div><span class="label">Current reading</span><b>' + r.current + '</b><small>' + e(acct.unitLabel) + '</small></div><div class="' + (r.anomaly ? 'bad' : 'good') + '"><span class="label">Change</span><b>' + (r.change >= 0 ? '+' : '') + r.change + '</b><small>Expected +' + acct.expectedMin + ' to +' + acct.expectedMax + '</small></div></div>' +
        '<div class="photo-ph filled" style="margin-top:12px">' + RW.icon('camera', 18) + '<strong>' + (r.photo ? 'Meter photo placeholder attached' : 'No photo attached') + '</strong><span>' + (r.photo ? 'meter_' + e(u.label) + '_' + acct.meterType + '.jpg · synthetic' : 'Reading recorded without a photo') + '</span></div>' +
        '<div class="split-note">' + RW.icon('info', 13) + ' Submitted by Peter Kamau at ' + fmt.dateTime(r.at) + ' · ' + (r.synced ? 'Synced automatically' : 'Saved on device — waiting to sync') + '</div></div>' +
        '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Utility charge preview</h3><p class="sub">' + (acct.meterType === 'water' ? 'Water' : 'Electricity') + ' recovery at KES ' + fmt.num(acct.tariff) + ' per ' + e((acct.meterType === 'water' ? 'unit' : 'kWh')) + '</p></div></div>' +
        '<div class="summary-rows"><div><span>Previous cycle baseline (' + acct.expectedMin + ' ' + e((acct.meterType === 'water' ? 'unit' : 'kWh')) + ')</span><span>' + fmt.kes(acct.expectedMin * acct.tariff) + '</span></div><div><span>Actual usage this cycle (' + Math.max(0, r.change) + ')</span><span>' + fmt.kes(Math.max(0, r.change) * acct.tariff) + '</span></div><div class="total"><span>New utility charge preview</span><span class="amount">' + fmt.kes(Math.max(0, r.change) * acct.tariff) + '</span></div></div>' +
        '<p class="card-note">' + (r.anomaly ? 'Charge is shown for review only. If the increase is a leak or meter error, the manager should adjust the charge before the next invoice run.' : 'The next invoice for this unit will use this preview.') + '</p></div>' +
        (alert ? alertMini(alert) : '') +
        '</div>' +
        '<div class="stack"><div class="card card-pad' + (r.anomaly ? ' gold-top' : '') + '"><div class="card-head"><div><h3 style="font-size:16px">' + (r.anomaly ? 'Leak / anomaly alert' : 'Why readings still matter') + '</h3></div></div>' +
        (alert ? '<dl class="kv left"><dt>Alert</dt><dd><span class="ref-code">' + e(alert.id) + '</span></dd><dt>Location</dt><dd>Unit ' + e(u.label) + ' · ' + e(acct.meterNo) + '</dd><dt>Reading</dt><dd>' + e(alert.reading) + '</dd><dt>Status</dt><dd>' + ui.chip(alert.status, alert.status === 'open' ? 'Open' : fmt.title(alert.status)) + '</dd><dt>Visible to</dt><dd>Manager workspace · estate leak-alert dashboard</dd></dl><div class="btn-row" style="margin-top:12px"><button type="button" class="btn sm" data-action="go" data-screen="sensors">Acknowledge or escalate ' + RW.icon('right', 13) + '</button></div>'
          : '<p class="small muted">Even when a sensor reports automatically, the manual reading gives the tenant and manager a verifiable number. If a sensor is offline or missing, this flow is the fallback of record.</p>') + '</div>' +
        '<div class="card card-pad"><div class="btn-row"><button type="button" class="btn primary block" data-action="meter-again">' + RW.icon('plus', 15) + 'Take another reading</button><button type="button" class="btn block" data-action="meter-cancel">Back to tasks</button></div></div></div></div>';
    }

    // Step 0 — select
    if (f.step === 0) {
      const propAccounts = unitOptionsFor(acct.propertyId);
      return ui.pageHead({ eyebrow: 'Caretaker · Meter reading', title: 'Take a meter reading', sub: 'Select the property, unit and meter. Manual readings work even when the sensor integration is unavailable.', actions: actions }) +
        ui.stepper(steps, 0) +
        '<div class="grid sidebar"><div class="card card-pad"><div class="card-head"><div><h3>1. Select the meter</h3><p class="sub">Readings due today are shown first</p></div><span class="badge-soft">' + dueAccounts().length + ' due today</span></div>' +
        '<div class="form-grid"><div class="field"><label for="meterProp">Property</label><select class="select" id="meterProp" data-change="meter-property">' + PROPS.map(function (id) { return '<option value="' + id + '"' + (acct.propertyId === id ? ' selected' : '') + '>' + e(RW.calc.property(id).name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="meterAccount">Unit &amp; meter</label><select class="select" id="meterAccount" data-change="meter-account">' + propAccounts.map(function (a) { const au = RW.calc.unit(a.unitId); return '<option value="' + a.id + '"' + (a.id === acct.id ? ' selected' : '') + '>' + e(au ? au.label : a.unitId) + ' — ' + (a.meterType === 'water' ? 'Water' : 'Electricity') + ' meter</option>'; }).join('') + '</select></div></div>' +
        '<div class="meter-preview-card"><div class="flex justify-between items-start gap12 wrap"><div><span class="tag">' + e(prop.name) + ' · Unit ' + e(u.label) + ' · ' + e(u.tenantName || '') + '</span><h3 style="font-size:21px;margin:4px 0 2px">' + (acct.meterType === 'water' ? 'Water' : 'Electricity') + ' meter ' + e(acct.meterNo) + '</h3><p class="small muted" style="margin:0">Billing period: ' + e(acct.period) + ' · tariff KES ' + fmt.num(acct.tariff) + ' per ' + e((acct.meterType === 'water' ? 'unit' : 'kWh')) + '</p></div><span class="role-ic">' + RW.icon(acct.meterType === 'water' ? 'drop' : 'zap', 20) + '</span></div>' +
        '<div class="reading-strip" style="margin-top:14px"><div><span class="label">Previous reading</span><b>' + acct.previous + '</b><small>' + e(acct.unitLabel) + '</small></div><div><span class="label">Expected range</span><b>+' + acct.expectedMin + ' to +' + acct.expectedMax + '</b><small>normal monthly change</small></div><div><span class="label">Expected current</span><b>' + (acct.previous + acct.expectedMin) + '–' + (acct.previous + acct.expectedMax) + '</b><small>anything higher is unusual</small></div></div></div>' +
        '<div class="btn-row" style="margin-top:18px"><button type="button" class="btn primary" data-action="meter-to-reading">Continue to reading ' + RW.icon('right', 15) + '</button><button type="button" class="btn" data-action="meter-cancel">Cancel</button></div></div>' +
        '<div class="stack"><div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Reading checklist</h3></div></div><ul class="check-list"><li>' + RW.icon('check', 15) + '<span>Confirm you are at the right unit and meter number.</span></li><li>' + RW.icon('check', 15) + '<span>Enter the full reading shown on the meter, not just the change.</span></li><li>' + RW.icon('check', 15) + '<span>Attach a meter photo placeholder where possible.</span></li><li>' + RW.icon('check', 15) + '<span>If the increase is unusual, submit anyway — RentWyse raises a <strong>Possible leak or meter error</strong> alert for review.</span></li></ul></div>' +
        '<div class="card card-pad soft"><div class="card-head"><div><h3 style="font-size:16px">Sensor unavailable?</h3></div></div><p class="small muted" style="margin:0">This flow never depends on a live sensor. The previous reading, expected range and tariff come from the unit record, and the reading is saved locally first when you are offline.</p></div></div></div>';
    }

    // Step 1 — enter reading
    const usageWord = (acct.meterType === 'water' ? 'unit' : 'kWh');
    return ui.pageHead({ eyebrow: 'Caretaker · Meter reading', title: 'Enter the meter reading', sub: prop.name + ' · Unit ' + e(u.label) + ' · ' + (acct.meterType === 'water' ? 'Water' : 'Electricity') + ' meter ' + e(acct.meterNo), actions: actions }) +
      ui.stepper(steps, 1) +
      '<div class="grid sidebar"><div class="card card-pad">' +
      (f.error ? '<div class="form-error" role="alert">' + e(f.error) + '</div>' : '') +
      '<div class="card-head"><div><h3>2. Read the meter and enter the current value</h3><p class="sub">Previous reading: <strong>' + acct.previous + ' ' + e(acct.unitLabel) + '</strong> · expected current ' + (acct.previous + acct.expectedMin) + '–' + (acct.previous + acct.expectedMax) + '</p></div><span class="role-ic">' + RW.icon(acct.meterType === 'water' ? 'drop' : 'zap', 19) + '</span></div>' +
      '<div class="field" style="max-width:340px"><label for="meterCurrent">Current reading (' + e(acct.unitLabel) + ')</label><input class="input" id="meterCurrent" type="number" inputmode="decimal" step="1" placeholder="e.g. ' + (acct.meterType === 'water' ? acct.previous + 12 : acct.previous + 110) + '" value="' + e(f.current) + '" data-meter-current="' + acct.id + '"><span class="hint">Enter the number shown on the meter. Demo: try a normal value or use the anomaly shortcut below.</span></div>' +
      '<div class="btn-row" style="margin-top:10px"><button type="button" class="btn sm" data-action="meter-quick" data-kind="normal">Use normal example (+' + Math.round((acct.expectedMin + acct.expectedMax) / 2) + ')</button><button type="button" class="btn sm danger" data-action="meter-quick" data-kind="anomaly">Use anomaly example (+' + (acct.expectedMax + (acct.meterType === 'water' ? 30 : 95)) + ')</button></div>' +
      '<div id="meterLive" style="margin-top:16px">' + meterLiveHtml(acct, null, false) + '</div>' +
      '<div class="field" style="margin-top:14px"><span class="field-label">3. Meter photo</span><button type="button" class="photo-ph' + (f.photo ? ' filled' : '') + '" style="width:100%;cursor:pointer;min-height:84px" data-action="meter-photo">' + RW.icon(f.photo ? 'check' : 'camera', 20) + '<strong>' + (f.photo ? 'Meter photo placeholder attached' : 'Add meter photo placeholder') + '</strong><span>' + (f.photo ? 'meter_' + e(u.label) + '_' + acct.meterType + '.jpg · synthetic' : 'Tap to attach a synthetic meter photo') + '</span></button></div>' +
      '<div class="btn-row" style="margin-top:18px"><button type="button" class="btn primary" data-action="meter-submit" data-busy="meterSubmit">' + RW.icon('send', 15) + 'Submit reading</button><button type="button" class="btn" data-action="meter-back-select">Back</button></div></div>' +
      '<div class="stack"><div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:16px">Expected range</h3></div></div><div class="reading-strip"><div><span class="label">Previous</span><b>' + acct.previous + '</b><small>' + e(acct.unitLabel) + '</small></div><div><span class="label">Normal change</span><b>+' + acct.expectedMin + ' to +' + acct.expectedMax + '</b><small>' + e(usageWord) + '</small></div><div><span class="label">Expected current</span><b>' + (acct.previous + acct.expectedMin) + '–' + (acct.previous + acct.expectedMax) + '</b><small>' + e(acct.unitLabel) + '</small></div></div>' +
      '<p class="card-note">An unusually large increase (or a lower reading than last month) shows <strong>Possible leak or meter error</strong> before you submit. Submitting still records the reading and raises an alert for the manager — you never need to guess or change the number.</p></div>' +
      '<div class="card card-pad soft"><div class="card-head"><div><h3 style="font-size:16px">What happens on submit</h3></div></div><div class="timeline"><div class="tl-item done"><span class="tl-dot"></span><div><b>Reading stored on the unit</b><span>Previous, current, change, photo and reader</span></div></div><div class="tl-item current"><span class="tl-dot"></span><div><b>Anomaly check</b><span>Compared with the expected range for this meter</span></div></div><div class="tl-item"><span class="tl-dot"></span><div><b>Utility charge preview updated</b><span>Tariff × actual usage</span></div></div><div class="tl-item"><span class="tl-dot"></span><div><b>Leak alert raised if unusual</b><span>Visible to manager and estate dashboard</span></div></div></div></div></div></div>';
  };

  function meterLiveHtml(acct, raw, hasValue) {
    const n = raw === null || raw === undefined || raw === '' ? NaN : Number(raw);
    const valid = isFinite(n);
    const change = valid ? n - acct.previous : null;
    const unusual = valid && (change > acct.expectedMax || change < 0);
    const charge = valid ? Math.max(0, change) * acct.tariff : 0;
    return '<div class="meter-live' + (unusual ? ' unusual' : valid ? ' normal' : '') + '" id="meterLiveBox"><div class="reading-strip"><div><span class="label">Change</span><b id="meterChangeOut">' + (valid ? (change >= 0 ? '+' : '') + change : '—') + '</b><small>from ' + acct.previous + '</small></div><div><span class="label">Expected range</span><b>+' + acct.expectedMin + ' to +' + acct.expectedMax + '</b><small>' + (valid ? (unusual ? 'Outside range' : 'Within range') : 'awaiting reading') + '</small></div><div><span class="label">Charge preview</span><b id="meterChargeOut">' + (valid ? fmt.kes(charge) : '—') + '</b><small>at KES ' + fmt.num(acct.tariff) + '/' + e((acct.meterType === 'water' ? 'unit' : 'kWh')) + '</small></div></div>' +
      '<div id="meterWarningOut" style="margin-top:10px">' + (unusual ? '<div class="inline-warning">' + RW.icon('alert', 16) + '<span><strong>Possible leak or meter error.</strong> Change of ' + (change >= 0 ? '+' : '') + change + ' is outside the expected +' + acct.expectedMin + ' to +' + acct.expectedMax + '. Submit the reading as it is — an alert will be raised for review.</span></div>' : valid ? '<div class="inline-ok">' + RW.icon('check', 15) + '<span>Reading is within the expected range. No leak alert will be raised.</span></div>' : '<div class="inline-neutral">' + RW.icon('info', 15) + '<span>Enter a reading to see the change and whether an alert would be raised.</span></div>') + '</div></div>';
  }
  function alertMini(a) {
    return '<div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:16px">' + e(a.title) + '</h3><p class="sub">' + e(a.location) + ' · ' + e(a.reading) + '</p></div>' + ui.chip(a.status, a.status === 'open' ? 'Open' : fmt.title(a.status)) + '</div><div class="btn-row"><button type="button" class="btn sm" data-action="go" data-screen="sensors">Open in alerts</button></div></div>';
  }
  RW.caretaker = { meterLiveHtml: meterLiveHtml, queueSync: queueSync, openReqs: openReqs, dueAccounts: dueAccounts };

  /* ====================================================================== */
  /* CARETAKER REPAIRS                                                      */
  /* ====================================================================== */
  function ensureRepairDraft(taskId) {
    const f = F();
    const r = RW.calc.request(taskId);
    if (!r) return null;
    if (!f.repairDraft || f.repairDraft.taskId !== taskId) {
      f.repairDraft = { taskId: taskId, assignee: r.contractor || r.assignedTo || 'Peter Kamau (Caretaker)', estimate: r.costEstimate || '', before: !!(r.photos && r.photos.before), after: !!(r.photos && r.photos.after), note: '', error: null };
    }
    return f.repairDraft;
  }
  V['caretaker-repairs'] = function () {
    const selected = F().caretakerTask;
    const r = selected ? RW.calc.request(selected) : null;
    if (!r) {
      const reqs = openReqs();
      const done = myRequests().filter(function (x) { return ['Resolved', 'Closed', 'Rejected'].indexOf(x.status) !== -1; }).slice(0, 4);
      return ui.pageHead({ eyebrow: 'Caretaker · Repairs', title: 'Repair task queue', sub: 'Accept assignments, appoint a contractor or internal staff, capture estimates and evidence, and request owner or committee approval above KES 25,000.', actions: '<button type="button" class="btn" data-action="go" data-screen="caretaker-home">' + RW.icon('left', 15) + 'Today’s tasks</button>' }) +
        '<div class="ct-kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))">' +
        '<div class="ct-kpi static"><span class="ct-kpi-ic">' + RW.icon('wrench', 20) + '</span><b>' + reqs.length + '</b><span>Open tasks</span><small>' + reqs.filter(function (x) { return x.status === 'Submitted'; }).length + ' awaiting acceptance</small></div>' +
        '<div class="ct-kpi static"><span class="ct-kpi-ic gold">' + RW.icon('clock', 20) + '</span><b>' + reqs.filter(function (x) { return x.status === 'In progress' || x.status === 'Assigned'; }).length + '</b><span>Assigned or in progress</span><small>' + reqs.filter(function (x) { return x.status === 'Awaiting approval'; }).length + ' waiting for approval</small></div>' +
        '<div class="ct-kpi static"><span class="ct-kpi-ic red">' + RW.icon('shield', 20) + '</span><b>' + reqs.filter(function (x) { return x.priority === 'High' || x.priority === 'Critical'; }).length + '</b><span>High priority</span><small>Review these first</small></div></div>' +
        '<div class="card"><div class="card-head card-pad" style="padding-bottom:8px"><div><h3>Open repair tasks</h3><p class="sub">Kilimani Heights &amp; Ruiru Gardens · newest tenant requests appear here</p></div></div><div class="list card-pad" style="padding-top:4px">' +
        (reqs.length ? reqs.map(function (x) {
          const u = RW.calc.unit(x.unitId);
          return '<div class="list-item"><div class="list-main"><span class="list-ic ' + (x.priority === 'High' || x.priority === 'Critical' ? 'red' : 'gold') + '">' + RW.icon(x.category === 'Water' ? 'drop' : x.category === 'Electricity' ? 'zap' : 'wrench', 16) + '</span><div><b>' + e(x.title) + ' <span class="ref-code">' + e(x.id) + '</span></b><p>' + e(u ? u.label : '') + ' · ' + e(RW.calc.property(x.propertyId).name) + (u && u.tenantName ? ' · ' + e(u.tenantName) : '') + ' · ' + e(x.category) + ' · ' + fmt.date(x.createdAt) + '</p><p>' + e(x.description) + '</p></div></div><div class="list-side"><div class="btn-row">' + ui.chip(x.priority, x.priority) + ui.chip(x.status) + '</div><small>' + (x.costEstimate ? 'Estimate ' + fmt.kes(x.costEstimate) : 'No estimate yet') + '</small><button type="button" class="btn sm primary" data-action="open-caretaker-task" data-id="' + x.id + '">Open task ' + RW.icon('right', 13) + '</button></div></div>';
        }).join('') : ui.empty('check', 'No open tasks', 'New tenant requests appear here immediately.')) + '</div></div>' +
        (done.length ? '<div class="card card-pad" style="margin-top:18px"><div class="card-head"><div><h3 style="font-size:17px">Recently closed</h3></div></div><div class="list">' + done.map(function (x) { return '<div class="list-item"><div class="list-main"><div><b>' + e(x.title) + ' <span class="ref-code">' + e(x.id) + '</span></b><p>' + fmt.kes(x.costActual || x.costEstimate || 0) + ' · ' + e(x.assignedTo || '') + ' · ' + e(x.id === 'REQ-2026-1042' ? 'Tenant rating pending' : 'Closed') + '</p></div></div><div class="list-side">' + ui.chip(x.status === 'Rejected' ? 'rejected' : 'resolved') + '</div></div>'; }).join('') + '</div></div>' : '');
    }

    const d = ensureRepairDraft(selected);
    const u = RW.calc.unit(r.unitId);
    const prop = RW.calc.property(r.propertyId);
    const overLimit = Number(d.estimate) > S().meta.approvalThreshold;
    const awaiting = r.status === 'Awaiting approval' || r.ownerApproval === 'pending';
    const approved = r.ownerApproval === 'approved' || r.ownerApproval === 'not_required';
    const resolved = r.status === 'Resolved' || r.status === 'Closed';
    const rejected = r.status === 'Rejected' || r.ownerApproval === 'rejected';
    const people = ['Peter Kamau (Caretaker)', 'Francis Mwangi (Plumber)', 'BrightFix Electrical', 'Safari Electrical', 'GreenScape Ltd', 'AquaClean Ltd'];
    const activeStep = resolved ? 5 : rejected ? 4 : awaiting ? 3 : r.status === 'In progress' ? 2 : r.status === 'Assigned' ? 1 : 0;
    let statusActions = '';
    if (!resolved && !rejected) {
      if (r.status === 'Submitted') statusActions += '<button type="button" class="btn primary" data-action="ct-accept">' + RW.icon('check', 15) + 'Accept assignment</button>';
      if (r.status === 'Assigned') statusActions += '<button type="button" class="btn primary" data-action="ct-start">' + RW.icon('play', 15) + 'Start work</button>';
      if (r.status === 'In progress') statusActions += '<button type="button" class="btn primary" data-action="ct-complete">' + RW.icon('check', 15) + 'Mark completed</button>';
      if (!awaiting) statusActions += '<button type="button" class="btn ' + (overLimit ? 'gold' : '') + '" data-action="ct-request-approval">' + RW.icon('shield', 15) + 'Request owner approval</button>';
      statusActions += '<button type="button" class="btn" data-action="ct-save">' + RW.icon('edit', 15) + 'Save update</button>';
    }
    const footActions = '<button type="button" class="btn" data-action="ct-back">' + RW.icon('left', 15) + 'Back to queue</button>';

    return ui.pageHead({ eyebrow: 'Caretaker · Repair task', title: r.title, sub: e(prop.name) + ' · Unit ' + e(u ? u.label : '—') + (u && u.tenantName ? ' · ' + e(u.tenantName) : '') + ' · ' + e(r.id), actions: footActions }) +
      '<div class="card card-pad" style="margin-bottom:16px"><div class="flex justify-between items-start gap12 wrap"><div><div class="btn-row">' + ui.chip(r.priority, r.priority) + ui.chip(r.status) + (r.ownerApproval === 'pending' ? ui.chip('review', 'Owner approval pending') : r.ownerApproval === 'approved' ? ui.chip('approved', 'Owner approved') : r.ownerApproval === 'rejected' ? ui.chip('rejected', 'Owner rejected') : '') + '</div><p class="small" style="margin:10px 0 0;color:#3f4a42;max-width:75ch">' + e(r.description) + '</p></div><div class="right small muted">Reported ' + fmt.dateTime(r.createdAt) + '<br>Access: ' + e(r.access || '—') + '</div></div></div>' +
      '<div class="grid sidebar"><div class="stack"><div class="card card-pad">' +
      (d.error ? '<div class="form-error" role="alert">' + e(d.error) + '</div>' : '') +
      (!resolved && !rejected ? '<div class="card-head"><div><h3>Update the task</h3><p class="sub">Accept, assign, estimate, evidence, complete. Above KES 25,000 needs owner/committee approval before work proceeds.</p></div></div>' +
      '<div class="form-grid"><div class="field"><label for="ctAssignee">Contractor or internal staff</label><select class="select" id="ctAssignee" data-bind="repairDraft.assignee">' + people.map(function (p) { return '<option' + (d.assignee === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="ctEstimate">Cost estimate (KES)</label><div class="input-group"><span class="prefix">KES</span><input class="input" id="ctEstimate" type="number" min="0" step="100" inputmode="numeric" value="' + e(d.estimate) + '" data-bind="repairDraft.estimate" placeholder="e.g. 8500"></div><span class="hint" id="ctLimitHint">' + (overLimit ? 'Above KES 25,000 — owner approval required.' : 'Within the KES 25,000 limit — no owner approval needed.') + '</span></div>' +
      '<div class="field full"><label for="ctNote">Add a note or update</label><textarea class="textarea" id="ctNote" rows="3" placeholder="e.g. Visited the unit; part ordered and visit booked for Tuesday 8am." data-bind="repairDraft.note">' + e(d.note) + '</textarea><span class="hint">Saved as a comment visible to the tenant and manager when you save.</span></div></div>' +
      '<div class="grid two" style="gap:12px;margin-top:14px"><button type="button" class="photo-ph' + (d.before ? ' filled' : '') + '" style="cursor:pointer" data-action="ct-photo" data-kind="before">' + RW.icon(d.before ? 'check' : 'camera', 19) + '<strong>Before photo</strong><span>' + (d.before ? 'Placeholder attached' : 'Tap to attach before placeholder') + '</span></button><button type="button" class="photo-ph' + (d.after ? ' filled' : '') + '" style="cursor:pointer" data-action="ct-photo" data-kind="after">' + RW.icon(d.after ? 'check' : 'camera', 19) + '<strong>After photo</strong><span>' + (d.after ? 'Placeholder attached' : 'Tap to attach after placeholder') + '</span></button></div>' +
      '<div class="split-note">Workflow: ' + (r.status === 'Submitted' ? 'accept the assignment first.' : awaiting ? 'waiting for owner/committee approval — you can still add notes or evidence.' : r.status === 'Assigned' ? 'start work when you are on site.' : 'complete the work once the after photo is attached.') + (overLimit ? ' Estimate is above the KES 25,000 approval threshold.' : '') + '</div>'
        : '<div class="callout ' + (rejected ? 'danger' : 'success') + '" style="margin-top:0">' + RW.icon(rejected ? 'x' : 'check', 18) + '<div><strong>' + (rejected ? 'Owner rejected this cost.' : 'Task completed and closed.') + '</strong> ' + (rejected ? 'No work should proceed. The tenant and manager can see the decision.' : 'Final cost ' + fmt.kes(r.costActual || r.costEstimate || 0) + ' · tenant notified · tenant rating ' + (r.rating ? r.rating + '/5' : 'pending') + '.') + '</div></div>') +
      '<div class="btn-row" style="margin-top:16px">' + statusActions + '</div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Request history</h3></div><span class="ref-code">' + e(r.id) + '</span></div><div class="timeline">' + r.timeline.map(function (t, i) { return '<div class="tl-item ' + (i === r.timeline.length - 1 ? 'current' : 'done') + '"><span class="tl-dot"></span><div><b>' + e(t.label) + '</b><span>' + e(t.note || '') + ' · ' + e(t.actor) + '</span><time>' + fmt.dateTime(t.at) + '</time></div></div>'; }).join('') + '</div>' +
      (r.comments && r.comments.length ? '<div class="split-note"><strong>Comments</strong>' + r.comments.map(function (c) { return '<div style="margin-top:7px"><strong style="color:var(--ink)">' + e(c.author) + '</strong> <span class="muted">· ' + e(c.role) + ' · ' + fmt.dateTime(c.at) + '</span><br>' + e(c.text) + '</div>'; }).join('') + '</div>' : '') + '</div></div>' +
      '<div class="stack"><div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:16px">Approval status</h3></div>' + (r.ownerApproval === 'pending' ? ui.chip('review', 'Pending') : r.ownerApproval === 'approved' ? ui.chip('approved', 'Approved') : r.ownerApproval === 'rejected' ? ui.chip('rejected', 'Rejected') : ui.chip('neutral', 'Not required')) + '</div><dl class="kv left"><dt>Threshold</dt><dd>' + fmt.kes(S().meta.approvalThreshold) + '</dd><dt>Current estimate</dt><dd>' + (d.estimate !== '' && isFinite(Number(d.estimate)) ? fmt.kes(Number(d.estimate)) : 'Not captured') + '</dd><dt>Approver</dt><dd>' + (r.propertyId === 'westlands' ? 'Brian Otieno (owner/operator)' : 'Property owner') + '</dd><dt>Status</dt><dd>' + e(r.status) + '</dd>' + (r.costActual ? '<dt>Actual cost</dt><dd>' + fmt.kes(r.costActual) + '</dd>' : '') + '</dl><p class="card-note">Owner decision is made in the landlord, owned-property or estate committee role. You see the decision here.</p></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Tenant updates</h3></div></div><p class="small muted" style="margin:0">Every saved note and status change appears on the tenant’s request timeline. When you mark the task completed, the tenant is notified (simulated) and can rate the resolution.</p></div></div></div>';
  };

  /* ====================================================================== */
  /* SENSORS & INCIDENTS                                                    */
  /* ====================================================================== */
  V.sensors = function () {
    const sensors = S().sensors;
    const alerts = myAlerts();
    const now = RW.uiState.flow.sensorUpdatedAt || '09:10';
    return ui.pageHead({ eyebrow: 'Caretaker · Alerts & sensors', title: 'Sensor &amp; incident alerts', sub: 'Kilimani Heights · synthetic noise and air-quality sensors, plus leak alerts from manual meter readings.', actions: '<button type="button" class="btn" data-action="refresh-sensors" data-busy="sensorRefresh">' + RW.icon('refresh', 15) + 'Refresh sensor readings</button>' }) +
      '<div class="alert-banner info"><span class="alert-ic">' + RW.icon('wifi', 18) + '</span><div class="alert-body"><strong>Readings are synthetic and refreshed locally</strong><p>Last updated ' + e(now) + ' · sensor gateway simulated (mockSensors.read). Manual meter readings never depend on this feed.</p></div></div>' +
      '<div class="sensor-grid">' + sensors.map(function (s) {
        const pct = Math.min(100, Math.round(s.value / (s.threshold * 1.6) * 100));
        const alert = s.status === 'alert';
        return '<div class="card card-pad sensor-card' + (alert ? ' alert' : '') + '"><div class="flex justify-between items-start gap8"><span class="list-ic ' + (alert ? 'red' : '') + '">' + RW.icon(s.type === 'noise' ? 'volume' : s.type === 'air' ? 'wind' : s.type === 'level' ? 'drop' : 'gauge', 17) + '</span>' + ui.chip(alert ? 'alert' : 'normal', alert ? 'Alert' : 'Normal') + '</div><span class="tag" style="margin-top:10px">' + e(s.thresholdLabel) + '</span><div class="sensor-val">' + s.value + ' <small>' + e(s.unit) + '</small></div><div class="sensor-name">' + e(s.name) + '</div><div class="sensor-gauge"><span style="width:' + pct + '%;background:' + (alert ? '#b8583f' : 'var(--green)') + '"></span><i style="left:' + Math.min(100, Math.round(s.threshold / (s.threshold * 1.6) * 100)) + '%"></i></div><div class="flex justify-between tiny muted"><span>0</span><span>threshold ' + s.threshold + ' ' + e(s.unit) + '</span></div></div>';
      }).join('') + '</div>' +
      '<div class="section-title-row" style="margin-top:28px"><div><h2 style="font-size:21px">Alerts needing action</h2><p class="card-sub">Acknowledge first, then create an incident or noise complaint with a note and escalate to the manager.</p></div><span class="chip chip-' + (alerts.some(function (a) { return a.status === 'active' || a.status === 'open'; }) ? 'alert' : 'synced') + '">' + alerts.filter(function (a) { return a.status === 'active' || a.status === 'open'; }).length + ' new</span></div>' +
      (alerts.length ? '<div class="stack">' + alerts.map(function (a) {
        const escalated = a.status === 'escalated';
        const acknowledged = a.status === 'acknowledged';
        return '<div class="card card-pad alert-card' + (a.status === 'active' || a.status === 'open' ? ' alert' : escalated ? ' escalated' : '') + '"><div class="alert-card-head"><div class="list-main"><span class="list-ic ' + (a.status === 'active' || a.status === 'open' ? 'red' : 'red') + '">' + RW.icon(a.type === 'noise' ? 'volume' : a.type === 'air' ? 'wind' : 'drop', 18) + '</span><div><span class="tag">' + e(a.id) + ' · ' + e(a.location) + ' · since ' + fmt.dateTime(a.since) + '</span><h3 style="font-size:20px;margin:3px 0 2px">' + e(a.title) + '</h3><p class="small muted" style="margin:0">' + e(a.reading) + ' · threshold ' + e(a.threshold) + '</p></div></div><div class="btn-row">' + ui.chip(a.status === 'active' || a.status === 'open' ? 'alert' : escalated ? 'escalated' : 'acknowledged', a.status === 'active' || a.status === 'open' ? 'New alert' : fmt.title(a.status)) + '</div></div>' +
          (a.note ? '<div class="callout info" style="margin:12px 0 0">' + RW.icon('message', 17) + '<div><strong>Note:</strong> ' + e(a.note) + '</div></div>' : '') +
          (a.incident ? '<div class="incident-box"><div class="flex justify-between items-start gap12 wrap"><div><span class="label">Incident created &amp; escalated</span><b>' + e(a.incident.title) + '</b><span class="small muted" style="display:block">' + e(a.incident.ref) + ' · raised by ' + e(a.incident.raisedBy) + ' · escalated to ' + e(a.incident.escalatedTo) + ' · ' + fmt.dateTime(a.incident.createdAt) + '</span></div>' + ui.chip('escalated', 'With manager') + '</div><p class="small" style="margin:8px 0 0;color:#4a3c21">' + e(a.incident.note) + '</p></div>' : '') +
          '<div class="timeline" style="margin-top:14px">' + a.timeline.slice().reverse().map(function (t, i) { return '<div class="tl-item ' + (i === 0 ? 'current' : 'done') + '"><span class="tl-dot"></span><div><b>' + e(t.label) + '</b><span>' + e(t.note || '') + ' · ' + e(t.actor) + '</span><time>' + fmt.dateTime(t.at) + '</time></div></div>'; }).join('') + '</div>' +
          '<div class="btn-row" style="margin-top:14px">' +
          (a.status === 'active' || a.status === 'open' ? '<button type="button" class="btn primary" data-action="ack-alert" data-id="' + e(a.id) + '" data-busy="ack-' + e(a.id) + '">' + RW.icon('check', 15) + 'Acknowledge alert</button>' : '') +
          (!escalated ? '<button type="button" class="btn ' + (a.status === 'acknowledged' ? 'primary' : '') + '" data-action="open-escalate-alert" data-id="' + e(a.id) + '">' + RW.icon('send', 15) + (a.status === 'acknowledged' ? 'Create incident &amp; escalate' : 'Create incident / escalate') + '</button>' : '<span class="badge-soft">' + RW.icon('check', 13) + 'Acknowledged and escalated to Ruth Njeri</span>') +
          '</div></div>';
      }).join('') + '</div>' : ui.card ? '' : '<div class="card card-pad">' + ui.empty('check', 'No alerts open', 'Sensor readings are normal and no meter anomalies are open.') + '</div>');
  };

  function escalateModalHtml() {
    const f = F().escalateAlert;
    if (!f) return '';
    const a = S().alerts.find(function (x) { return x.id === f.id; });
    if (!a) return ui.empty('alert', 'Alert not found', '');
    const isNoise = a.type === 'noise';
    return '<div class="summary-rows" style="margin-bottom:14px"><div><span>Alert</span><span><strong>' + e(a.title) + '</strong> · ' + e(a.id) + '</span></div><div><span>Location</span><span>' + e(a.location) + '</span></div><div><span>Reading</span><span>' + e(a.reading) + '</span></div><div><span>Escalating to</span><span><strong>Ruth Njeri</strong> · Property manager</span></div><div><span>Incident type</span><span>' + (isNoise ? 'Noise complaint / incident' : a.type === 'air' ? 'Air-quality incident' : 'Leak / meter incident') + '</span></div></div>' +
      '<div class="field"><label for="escalateNote">' + (isNoise ? 'Noise complaint note' : 'Incident note') + '</label><textarea class="textarea" id="escalateNote" rows="4" maxlength="500" placeholder="' + (isNoise ? 'e.g. Loud music from Block B courtyard after 22:00. Security visited; group dispersed at 23:05.' : 'e.g. PM2.5 spike traced to burning refuse near Block C service road. Cleaner instructed; monitoring continues.') + '" data-bind="escalateAlert.note">' + e(f.note || '') + '</textarea><span class="hint">Required. What did you observe, and what immediate action was taken?</span></div>' +
      '<div id="escalateError" class="form-error" style="display:none;margin:12px 0 0"></div>' +
      '<div class="callout info" style="margin-bottom:0">' + RW.icon('info', 17) + '<div>Creating the incident will acknowledge the alert if it is still new, store the note, and escalate it to the manager. Nothing is sent to external recipients.</div></div>';
  }
  RW.caretaker.escalateModalHtml = escalateModalHtml;

  /* ====================================================================== */
  /* SYNC & OFFLINE                                                         */
  /* ====================================================================== */
  V['caretaker-sync'] = function () {
    const sy = S().caretakerSync;
    return ui.pageHead({ eyebrow: 'Caretaker · Sync & offline', title: 'Sync &amp; offline', sub: 'Field work continues without a connection. Changes are stored on the device and synchronised in order when you are back online.', actions: '<button type="button" class="btn primary" data-action="sync-now" data-busy="syncNow">' + RW.icon('refresh', 15) + 'Sync now</button>' }) +
      '<div class="grid sidebar"><div class="stack"><div class="card card-pad' + (sy.online ? '' : ' gold-top') + '"><div class="flex justify-between items-start gap12 wrap"><div><span class="eyebrow dark" style="margin-bottom:5px">Connection status</span><h2 style="font-size:26px;margin-bottom:4px">' + (sy.online ? 'Online and in sync' : 'Working offline') + '</h2><p class="small muted" style="margin:0">' + (sy.online ? 'Last sync ' + fmt.dateTime(sy.lastSync) + ' · ' + sy.lastMessage : 'Changes are saved on this device. ' + sy.pending.length + ' item' + (sy.pending.length === 1 ? '' : 's') + ' waiting to sync.') + '</p></div>' + (sy.online ? ui.chip('synced', 'Online') : ui.chip('pending', 'Offline')) + '</div>' +
        '<div class="switch-row"><div><b>Simulate offline mode</b><span>Turn this on to see how meter readings, repairs and alerts are queued on the device.</span></div><label class="switch"><input type="checkbox" id="offlineToggle" data-change="toggle-offline" ' + (sy.online ? '' : 'checked') + ' aria-label="Simulate offline mode"><span class="switch-track"></span></label></div>' +
        '<div class="btn-row" style="margin-top:16px"><button type="button" class="btn primary" data-action="sync-now" data-busy="syncNow">' + RW.icon('refresh', 15) + 'Sync now</button><button type="button" class="btn" data-action="go" data-screen="meter">Take a reading</button></div></div>' +
        '<div class="card card-pad"><div class="card-head"><div><h3>Pending changes</h3><p class="sub">' + sy.pending.length + ' item' + (sy.pending.length === 1 ? '' : 's') + ' on this device</p></div>' + (sy.pending.length ? ui.chip('pending', 'Queued') : ui.chip('synced', 'Nothing waiting')) + '</div>' +
        (sy.pending.length ? '<div class="list">' + sy.pending.map(function (p, i) { return '<div class="list-item"><div class="list-main"><span class="list-ic gold">' + RW.icon('clock', 15) + '</span><div><b>' + e(p.label) + '</b><p>Queued on device · ' + fmt.dateTime(p.at) + '</p></div></div><div class="list-side"><span class="chip chip-pending nodot">Waiting #' + (i + 1) + '</span></div></div>'; }).join('') + '</div>' : ui.empty('check', 'Everything is synced', 'There are no changes waiting on this device.')) + '</div></div>' +
        '<div class="stack"><div class="card card-pad soft"><div class="card-head"><div><h3 style="font-size:16px">What works offline</h3></div></div><ul class="check-list"><li>' + RW.icon('check', 15) + '<span>Manual meter readings, with photo placeholders</span></li><li>' + RW.icon('check', 15) + '<span>Repair status updates, notes and estimates</span></li><li>' + RW.icon('check', 15) + '<span>Sensor alert acknowledgements and incident notes</span></li><li>' + RW.icon('check', 15) + '<span>Noticeboard post confirmations</span></li></ul></div>' +
        '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Sync order</h3></div></div><p class="small muted">Changes sync oldest first so the manager sees the same sequence you recorded: reading → anomaly alert → acknowledgement → incident note. A conflict would be flagged for review rather than overwritten silently.</p><div class="btn-row"><button type="button" class="btn sm" data-action="go" data-screen="caretaker-home">Back to today’s tasks</button></div></div></div></div>';
  };
})();
