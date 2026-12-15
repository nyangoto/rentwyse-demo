/* RentWyse click-through demo — actions, form handling, simulated integration orchestration */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, store = RW.store, calc = RW.calc, P = RW.personas, V = RW.views, e = fmt.esc;
  function app() { return RW.app; }
  function st() { return store.state; }
  function us() { return RW.uiState; }
  function ctx() { return us().ctx; }
  function me() { return P[ctx().persona] || { name: 'Demo user', label: 'Demo', id: 'demo' }; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function busy(key) { us().busy = key; }
  function idle() { us().busy = null; }
  function setPath(path, value) {
    const parts = path.split('.'); let o = us().flow;
    for (let i = 0; i < parts.length - 1; i++) { if (!o[parts[i]]) o[parts[i]] = {}; o = o[parts[i]]; }
    o[parts[parts.length - 1]] = value;
  }
  function getVal(id) { const el = document.getElementById(id); return el ? el.value : ''; }
  function val(el) { return el ? String(el.value === undefined ? '' : el.value).trim() : ''; }
  function numVal(v) { return Number(String(v).replace(/[^0-9.\-]/g, '')); }
  function initials(name) { return fmt.initials(name); }
  function unitText(unitId) { const u = calc.unit(unitId); return u ? u.label + ' · ' + calc.property(u.propertyId).name : '—'; }
  function propOfUnit(unitId) { const u = calc.unit(unitId); return u ? calc.property(u.propertyId) : null; }
  function clientPropsIds() { return calc.propsFor('manager').map(function (p) { return p.id; }); }
  function scopedPropsFor(personaId) {
    const all = calc.propsFor(personaId); const pid = st().context.propertyId;
    if (pid && all.some(function (p) { return p.id === pid; })) return all.filter(function (p) { return p.id === pid; });
    return all;
  }
  function updatePricing() {
    const range = document.getElementById('unitRange'), number = document.getElementById('unitNumber');
    if (!range || !number) return;
    let units = parseInt(number.value, 10); if (!isFinite(units) || units < 1) units = 1; if (units > 500) units = 500;
    range.value = Math.min(200, units); number.value = units;
    const inc = !!(document.getElementById('vatToggle') && document.getElementById('vatToggle').checked);
    const res = document.getElementById('calcResult'); if (res) res.innerHTML = RW.public.pricingResultHtml(units, inc);
    const note = document.getElementById('transitionNote'); if (note) note.innerHTML = RW.public.transitionNoteHtml(units);
    const q = document.getElementById('q-units'); if (q) q.value = units;
    document.querySelectorAll('.unit-presets button').forEach(function (b) { b.classList.toggle('active', Number(b.dataset.units) === units); });
  }
  function updateSimulator() {
    const incEl = document.getElementById('simIncrease'), vacEl = document.getElementById('simVacancy'), relEl = document.getElementById('simRelet'), effEl = document.getElementById('simEffective');
    if (!incEl || !vacEl || !relEl) return;
    const inc = Number(incEl.value), vac = Number(vacEl.value), rel = Number(relEl.value), notice = effEl ? Number(effEl.value) : 1;
    const oi = document.getElementById('simIncreaseOut'), ov = document.getElementById('simVacancyOut'), orl = document.getElementById('simReletOut'), res = document.getElementById('simResults');
    if (oi) oi.textContent = inc + '%'; if (ov) ov.textContent = vac + '%'; if (orl) orl.textContent = rel + ' days';
    if (res && V._simResultsHtml) res.innerHTML = V._simResultsHtml(inc, vac, rel, notice);
  }
  function filterTable(tableId) {
    const table = document.getElementById(tableId); if (!table) return;
    const controls = Array.prototype.slice.call(document.querySelectorAll('[data-table-filter="' + tableId + '"]'));
    let q = '', status = '';
    controls.forEach(function (c) { if (c.tagName === 'SELECT') status = c.value; else q = c.value.trim().toLowerCase(); });
    table.querySelectorAll('tbody tr').forEach(function (tr) {
      const hay = (tr.dataset.search || tr.textContent || '').toLowerCase();
      const okQ = !q || hay.indexOf(q) !== -1;
      let okS = true;
      if (status && tr.dataset.status !== undefined) { const tokens = tr.dataset.status.split(' '); okS = tokens.indexOf(status) !== -1; }
      tr.classList.toggle('hidden-row', !(okQ && okS));
    });
  }

  /* ====================================================================== */
  /* ROUTING / SHELL ACTIONS                                                */
  /* ====================================================================== */
  const H = {};

  H['go'] = function (el) { const scr = el.dataset.screen; if (scr) app().go(ctx().persona, scr); };
  H['scroll-to'] = function (el) { app().scrollToId(el.dataset.target); };
  H['home-section'] = function (el) { const sec = el.dataset.section; if (us().current && us().current.type === 'public' && us().current.page === 'home') app().scrollToId(sec); else { RW._pendingScroll = sec; app().navigate('#/'); } };
  H['enter-role'] = function (el) { app().closeAllOverlays(); app().enterRole(el.dataset.role); };
  H['go-public'] = function () { app().navigate('#/'); };
  H['toggle-public-nav'] = function () { us().openMenu = us().openMenu === 'publicNav' ? null : 'publicNav'; app().render(); };
  H['close-public-nav'] = function (el) { us().openMenu = null; const href = el && el.getAttribute ? el.getAttribute('href') : null; if (href) { if (location.hash === href) app().handleRoute(); else location.hash = href; } else app().render(); };
  H['close-user-menu'] = function () { us().openMenu = null; us().openNotif = false; };
  H['toggle-role-menu'] = function () { us().openMenu = us().openMenu === 'role' ? null : 'role'; us().openNotif = false; app().render(); };
  H['toggle-user-menu'] = function () { us().openMenu = us().openMenu === 'user' ? null : 'user'; us().openNotif = false; app().render(); };
  H['toggle-notif'] = function () { us().openNotif = !us().openNotif; us().openMenu = null; app().render(); };
  H['read-all-notifs'] = function () {
    const p = me(); const key = p.id === 'tenant' ? 'tenant' : p.id === 'manager' ? 'manager' : 'default';
    (st().notifications[key] || []).forEach(function (n) { n.unread = false; }); store.save(); app().render(); ui.toast('All notifications marked as read.', 'info');
  };
  H['open-notif'] = function (el) {
    const key = me().id === 'tenant' ? 'tenant' : me().id === 'manager' ? 'manager' : 'default';
    const n = (st().notifications[key] || [])[Number(el.dataset.index)]; if (!n) return;
    n.unread = false; store.save(); us().openNotif = false;
    const target = n.action === 'home' ? P[me().id].landing : n.action;
    if (V[target]) app().go(ctx().persona, target); else app().render();
  };
  H['open-rail'] = function () { us().railOpen = true; app().render(); };
  H['close-rail'] = function () { us().railOpen = false; app().render(); };
  H['ask-reset-demo'] = function () { app().setModal({ type: 'reset-demo' }); };
  H['reset-demo-confirm'] = function () {
    store.reset();
    us().flow = {}; us().tabs = {}; us().drawer = null; us().modal = null; us().openMenu = null; us().openNotif = false; us().railOpen = false; us().busy = null; us().paymentsAll = false; us().marketTab = 'rents'; us().estateFundTab = 'service'; us().prefillCategory = null; us().ctx = { persona: null, screen: null, propId: null };
    app().closeAllOverlays();
    if (location.hash === '#/') app().handleRoute(); else location.hash = '#/';
    setTimeout(function () { ui.toast('Demo reset to the seeded synthetic portfolio.', 'success', 'Demo reset'); }, 120);
  };
  H['export-demo-state'] = function () {
    ui.downloadText('rentwyse-demo-state-2026-03-02.json', JSON.stringify(st(), null, 2));
  };
  H['close-drawer'] = function (el, ev) { app().closeDrawer(); };
  H['close-modal'] = function () { app().closeModal(); };
  H['close-drawer-go'] = function (el) { const scr = el.dataset.screen; us().drawer = null; app().go(ctx().persona, scr); };
  H['close-modal-go'] = function (el) { const scr = el.dataset.screen; us().modal = null; us().drawer = null; app().go(ctx().persona, scr); };
  H['open-accountant-recon'] = function () { app().closeAllOverlays(); app().enterRole('accountant'); };

  /* ====================================================================== */
  /* DRAWERS / SIMPLE MODALS                                                */
  /* ====================================================================== */
  H['open-invoice'] = function (el) { app().openDrawer('invoice', el.dataset.id); };
  H['open-receipt'] = function (el) { app().openDrawer('receipt', el.dataset.id); };
  H['open-request'] = function (el) { app().openDrawer('request', el.dataset.id); };
  H['open-unit'] = function (el) { app().openDrawer('unit', el.dataset.id); };
  H['open-request-from-modal'] = function (el) { us().modal = null; app().openDrawer('request', el.dataset.id); };
  H['open-property'] = function (el) { st().context.propertyId = el.dataset.id; store.save(); app().go(ctx().persona, 'property'); };
  H['open-units-for'] = function (el) { st().context.propertyId = el.dataset.id; store.save(); app().go(ctx().persona, 'units'); };
  H['open-owner-statement'] = function (el) { us().flow.statementOwner = el.dataset.owner; app().go(ctx().persona, 'statements'); };

  /* ====================================================================== */
  /* TABLES / TABS / PUBLIC                                                 */
  /* ====================================================================== */
  H['set-tab'] = function (el) {
    const group = el.dataset.group, tab = el.dataset.tab;
    if (group === 'estateService') { us().tabs[group] = tab; app().render(); return; }
    us().tabs[group] = tab; app().render();
  };
  H['walk-tab'] = function (el) { us().flow.walkTab = el.dataset.tab; app().render(); };
  H['estate-fund-tab'] = function (el) { us().estateFundTab = el.dataset.tab; app().render(); };
  H['market-tab'] = function (el) { us().marketTab = el.dataset.tab; app().render(); };
  H['toggle-payments-all'] = function () { us().paymentsAll = !us().paymentsAll; app().render(); };
  H['unit-preset'] = function (el) {
    const units = Number(el.dataset.units) || 1; const num = document.getElementById('unitNumber'), range = document.getElementById('unitRange');
    if (num) num.value = units; if (range) range.value = Math.min(200, units);
    updatePricing();
    if (el.closest && el.closest('.price-card')) app().scrollToId('calcResult');
  };
  H['reset-quote'] = function () { us().flow.quoteSubmitted = null; app().render(); setTimeout(function () { app().scrollToId('quote-form'); }, 40); };
  H['reset-walkthrough'] = function () { us().flow.walkthroughSubmitted = null; app().render(); };

  /* ====================================================================== */
  /* TENANT — SERVICE REQUESTS                                              */
  /* ====================================================================== */
  H['go-service'] = function (el) {
    us().flow.service = { category: el.dataset.category || '', description: '', access: 'Any time (8am–6pm)', photo: false, error: null };
    us().prefillCategory = null;
    app().closeAllOverlays();
    app().go('tenant', 'service-new');
  };
  H['service-cat'] = function (el) { const f = us().flow.service; f.category = el.dataset.cat; f.error = null; app().render(); };
  H['service-photo'] = function () { const f = us().flow.service; f.photo = !f.photo; app().render(); };
  H['service-submit'] = async function () {
    const f = us().flow.service; if (!f) return;
    const desc = (f.description || '').trim();
    if (!f.category) { f.error = 'Choose what the request is about before submitting.'; app().render(); ui.toast('Choose a request category.', 'error'); return; }
    if (desc.length < 10) { f.error = 'Please describe the issue in at least 10 characters so the team can triage it.'; app().render(); ui.toast('Add a little more detail.', 'error'); return; }
    busy('serviceSubmit'); f.error = null; app().render(); await sleep(750);
    const s = st(); const seq = store.nextSeq(); const id = 'REQ-2026-' + (1100 + (seq - 5000));
    const prio = { Noise: 'High', Security: 'High', Water: 'Medium', Electricity: 'Medium', Repair: 'Medium', Other: 'Low' }[f.category] || 'Medium';
    const now = store.nowIso();
    const req = {
      id: id, propertyId: 'kilimani', unitId: 'kilimani-B-204', tenantName: 'Amina Wanjiku', category: f.category, title: desc.split(/[.!?\n]/)[0].slice(0, 70), description: desc,
      priority: prio, status: 'Submitted', assignedTo: null, contractor: null, costEstimate: 0, costActual: 0, ownerApproval: 'not_required', ownerId: 'grace', requestedBy: 'Tenant', access: f.access || 'Any time (8am–6pm)',
      createdAt: now, updatedAt: now, resolvedAt: null, timeline: [{ label: 'Submitted', at: now, note: 'Request received from tenant', actor: 'Amina Wanjiku' }], comments: [], photos: { before: !!f.photo, after: false }, rating: 0, ratingComment: ''
    };
    s.requests.unshift(req);
    store.log({ actor: 'Amina Wanjiku', role: 'Tenant', action: 'Service request submitted', detail: req.id + ' · ' + req.category + ' · ' + unitText(req.unitId) + ' · ' + req.title, entity: req.id, tag: 'maintenance' });
    store.save();
    us().flow.service = null; us().flow.highlightRequest = id; idle();
    ui.toast('Your request was submitted and the caretaker can see it.', 'success', 'Request ' + id + ' submitted');
    app().go('tenant', 'requests');
  };
  H['add-request-comment'] = function (el) {
    const id = el.dataset.id; const r = calc.request(id); const input = document.getElementById('comment-' + id); const text = input ? input.value.trim() : '';
    if (!text) { ui.toast('Write a comment before adding it.', 'warn'); if (input) input.focus(); return; }
    const now = store.nowIso();
    r.comments.push({ author: 'Amina Wanjiku', role: 'Tenant', at: now, text: text });
    r.timeline.push({ label: 'Comment added', at: now, note: text.slice(0, 90), actor: 'Amina Wanjiku' });
    r.updatedAt = now;
    store.log({ actor: 'Amina Wanjiku', role: 'Tenant', action: 'Comment added to request', detail: r.id + ' · ' + text.slice(0, 120), entity: r.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast('Comment added to ' + r.id + '.', 'success');
  };
  H['rate-request'] = function (el) {
    const r = calc.request(el.dataset.id); const n = Number(el.dataset.rating) || 0;
    r.rating = n; r.ratingComment = 'Rated ' + n + '/5 by tenant';
    store.log({ actor: 'Amina Wanjiku', role: 'Tenant', action: 'Resolution rated', detail: r.id + ' · ' + r.title + ' · ' + n + '/5', entity: r.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast('Thanks — you rated this resolution ' + n + '/5.', 'success');
  };

  /* ====================================================================== */
  /* TENANT — PAYMENT FLOW                                                  */
  /* ====================================================================== */
  function payFlow() { const f = us().flow; if (!f.pay) f.pay = { step: 0, mode: 'full', custom: '', phone: '0712 345 678', prompt: null, error: null, success: null }; return f.pay; }
  H['pay-mode'] = function (el) { const f = payFlow(); f.mode = el.dataset.mode; f.error = null; app().render(); };
  H['pay-next'] = function () {
    const f = payFlow(); const inv = calc.invoice('INV-2026-0304'); const bal = calc.invoiceBalance(inv);
    let amount;
    if (f.mode === 'full') amount = bal; else amount = Math.round(Number(f.custom));
    if (!isFinite(amount) || amount <= 0) { f.error = 'Enter a valid partial amount greater than zero.'; f.step = 0; app().render(); return; }
    if (amount > 200000) { f.error = 'The simulated payment limit is KES 200,000 per transaction. Enter a lower amount.'; f.step = 0; app().render(); return; }
    if (amount > 200000 || bal <= 0) { f.error = bal <= 0 ? 'There is no balance outstanding on this invoice.' : 'Amount exceeds the simulated limit.'; app().render(); return; }
    f.amount = amount; f.step = 1; f.error = null; app().render();
  };
  H['pay-back'] = function () { const f = payFlow(); f.step = 0; f.error = null; f.prompt = null; app().render(); };
  H['pay-cancel'] = function () { const f = payFlow(); f.step = 0; f.error = null; f.prompt = null; f.amount = null; app().render(); ui.toast('Payment cancelled — no money moved.', 'info'); };
  H['pay-prompt'] = async function () {
    const f = payFlow(); const phone = String(f.phone || '').replace(/\s+/g, '').replace(/^\+254/, '0');
    f.phone = f.phone || '';
    if (!/^(07|01)\d{8}$/.test(phone)) { f.error = 'Enter a valid Safaricom number, for example 0712 345 678.'; f.step = 1; app().render(); ui.toast('Check the M-Pesa number and try again.', 'error'); return; }
    busy('payPrompt'); f.error = null; app().render();
    try {
      const res = await RW.mockMpesa.prompt({ phone: f.phone, amount: Number(f.amount), invoiceId: 'INV-2026-0304' });
      f.prompt = res; f.step = 2; f.error = null; idle(); app().render();
      ui.toast('Simulated STK prompt pending on ' + f.phone + '.', 'info', 'Prompt sent (simulated)');
    } catch (err) { f.step = 2; f.error = err.message || 'The prompt could not be delivered.'; idle(); app().render(); ui.toast(f.error, 'error', 'Simulated M-Pesa prompt failed'); }
  };
  async function confirmPay(outcome) {
    const f = payFlow(); if (!f.prompt) { f.step = 1; f.error = 'No active prompt. Request a new simulated prompt.'; app().render(); return; }
    busy('payConfirm'); app().render();
    try {
      const res = await RW.mockMpesa.confirm({ transactionId: f.prompt.transactionId }, { outcome: outcome });
      if (res.status !== 'success') { f.error = 'The simulated payment was not completed. Please retry.'; idle(); app().render(); return; }
      const amount = Number(f.amount);
      const pay = store.allocatePayment({ invoiceId: 'INV-2026-0304', amount: amount, payer: 'Amina Wanjiku', phone: f.phone, ref: res.mpesaReceipt || ('SIM' + res.transactionId), method: 'M-Pesa', source: 'Simulated M-Pesa', reconciledBy: 'Auto-match (simulated)', note: 'Simulated M-Pesa payment — no real money moved', simulated: true });
      const inv = calc.invoice('INV-2026-0304');
      store.log({ actor: 'M-Pesa adapter (simulated)', role: 'Integration', action: 'Payment received (simulated)', detail: res.mpesaReceipt + ' · KES ' + fmt.num(amount) + ' → INV-2026-0304 · B-204 · Simulated M-Pesa payment — no real money moved', entity: pay.receiptNo, tag: 'money' });
      store.log({ actor: 'RentWyse (simulated)', role: 'System', action: 'Receipt issued', detail: pay.receiptNo + ' · KES ' + fmt.num(amount) + ' · ' + inv.id + ' now ' + calc.invoiceStatus(inv) + (calc.invoiceBalance(inv) ? ' · balance KES ' + fmt.num(calc.invoiceBalance(inv)) : '') + ' · owner ledger & Zoho queue updated', entity: pay.receiptNo, tag: 'money' });
      store.save();
      f.success = { paymentId: pay.id, receiptNo: pay.receiptNo, amount: amount, txnId: f.prompt.transactionId };
      f.step = 3; f.error = null; idle(); app().render();
      ui.toast('Simulated M-Pesa payment recorded — receipt ' + pay.receiptNo + ' issued.', 'success', 'Payment complete (simulated)');
      setTimeout(function () { app().openDrawer('receipt', pay.id); }, 120);
    } catch (err) {
      f.error = (err && err.message) || 'The simulated payment failed. No money moved.'; idle(); app().render();
      ui.toast(f.error + ' No payment was recorded.', 'error', 'Simulated payment failed');
    }
  }
  H['pay-simulate'] = function () { return confirmPay('success'); };
  H['pay-fail'] = function () { return confirmPay('provider_error'); };

  function receiptPdfLines(pay) {
    const inv = calc.invoice(pay.invoiceId);
    return [
      { text: 'OFFICIAL RECEIPT (DEMO)', bold: true, size: 16, gap: 24 },
      { text: 'Receipt number: ' + pay.receiptNo, bold: true }, { text: 'Date: ' + fmt.date(pay.date) }, { text: 'Received from: ' + pay.payer + (pay.phone ? ' (' + pay.phone + ')' : '') },
      { text: 'Unit: ' + unitText(pay.unitId), gap: 18 },
      { text: 'Amount received: KES ' + fmt.num(pay.amount), bold: true, size: 13, gap: 20 },
      { text: 'Being payment for: Rent & utilities — ' + (inv ? inv.period + ' (' + inv.id + ')' : 'Rent') },
      { text: 'Payment method: ' + pay.method + (pay.simulated ? ' · Simulated payment' : '') }, { text: 'Reference: ' + pay.ref },
      { text: 'Reconciled by: ' + pay.reconciledBy + (pay.reconciledAt ? ' · ' + fmt.dateTime(pay.reconciledAt) : '') },
      { text: 'Invoice balance now: KES ' + fmt.num(inv ? calc.invoiceBalance(inv) : 0) + (inv && inv.credit ? ' (credit KES ' + fmt.num(inv.credit) + ')' : '') },
      { text: 'Issued by: Mwangaza Property Services (synthetic demo)', gap: 20 },
      { text: 'SIMULATED / DEMO RECORD. No real money moved. This receipt is generated from synthetic or simulated data.', bold: true, size: 9 }
    ];
  }
  H['download-receipt'] = function (el) {
    const pay = calc.payment(el.dataset.id) || calc.paymentByReceipt(el.dataset.id); if (!pay) return;
    ui.downloadPdf('receipt-' + pay.receiptNo + '.pdf', 'OFFICIAL RECEIPT (DEMO)', receiptPdfLines(pay));
  };
  H['share-receipt'] = async function (el) {
    const pay = calc.payment(el.dataset.id) || calc.paymentByReceipt(el.dataset.id); if (!pay) return;
    const inv = calc.invoice(pay.invoiceId);
    const text = 'RentWyse receipt ' + pay.receiptNo + ' — ' + fmt.kes(pay.amount) + ' received from ' + pay.payer + ' for ' + unitText(pay.unitId) + ' (' + (inv ? inv.id + ', ' + inv.period : 'rent') + ') on ' + fmt.date(pay.date) + '. ' + (pay.simulated ? 'Simulated M-Pesa payment. ' : 'Demo record. ') + 'Synthetic data — no real money moved.';
    const ok = await ui.copyText(text);
    ui.toast(ok ? 'Receipt summary copied — paste it into a message or email.' : 'Could not access the clipboard in this browser.', ok ? 'success' : 'warn', 'Share receipt');
  };

  /* ====================================================================== */
  /* TENANT — LEASE SIGNING & DOCUMENTS                                     */
  /* ====================================================================== */
  H['open-lease-sign'] = function () {
    us().flow.leaseSign = { step: 0, consent: false, name: 'Amina Wanjiku', error: null };
    app().setModal({ type: 'lease-sign' });
  };
  H['lease-sign-next'] = function () {
    const f = us().flow.leaseSign; const cb = document.getElementById('leaseConsent'); f.consent = !!(cb && cb.checked);
    if (!f.consent) { f.error = 'Please tick the consent box to continue to the signature step.'; app().renderOverlays(false); ui.toast('Consent is required before signing.', 'error'); return; }
    f.error = null; f.step = 1; app().renderOverlays(true);
  };
  H['lease-sign-back'] = function () { const f = us().flow.leaseSign; f.step = 0; f.error = null; app().renderOverlays(true); };
  H['lease-sign-submit'] = async function () {
    const f = us().flow.leaseSign; const nameEl = document.getElementById('leaseSignName'); if (nameEl) f.name = nameEl.value; const name = (f.name || '').trim();
    if (name.length < 3 || name.indexOf(' ') === -1) { f.error = 'Type your full name (first and last) as your signature.'; app().renderOverlays(false); return; }
    busy('leaseSign'); f.error = null; app().renderOverlays(false); await sleep(1100);
    const l = st().leases['l-amina']; const now = store.nowIso();
    l.status = 'signed'; l.signedAt = now; l.signatureName = name;
    l.audit = l.audit || []; l.audit.push({ label: 'Signed by tenant', at: now, actor: name + ' (typed e-signature placeholder)' }, { label: 'Signed copy stored', at: now, actor: 'RentWyse' });
    if (!st().documents.some(function (d) { return d.id === 'DOC-LEASE-AMINA'; })) {
      st().documents.push({ id: 'DOC-LEASE-AMINA', unitId: 'kilimani-B-204', name: 'Lease renewal 2026-27 — signed.pdf', type: 'Lease', category: 'lease', status: 'signed', uploadedAt: st().meta.demoDate, size: '261 KB', source: 'Tenant e-signature' });
    }
    store.log({ actor: name, role: 'Tenant', action: 'Lease signed (simulated e-signature)', detail: 'Lease renewal 2026/27 · B-204 · ' + name + ' · signed copy stored · rent KES 57,750 from 1 May 2026', entity: 'l-amina', tag: 'notices' });
    store.save(); f.step = 2; idle(); app().render(); ui.toast('Signed copy stored in your documents.', 'success', 'Lease renewal signed');
  };
  H['lease-sign-done'] = function () { us().modal = null; app().renderOverlays(true); };
  function leaseSummaryLines() {
    const l = st().leases['l-amina'];
    return [
      { text: 'LEASE RENEWAL SUMMARY (SYNTHETIC DEMO)', bold: true, size: 15, gap: 22 }, { text: 'Mwangaza Property Services · Kilimani Heights, Unit B-204', bold: true }, { text: 'Tenant: Amina Wanjiku · Period: ' + l.period, gap: 18 },
      { text: 'Rent: KES 57,750 per month (current KES 55,000)', gap: 16 }, { text: 'Due date: 5th day of each month · Grace period: 5 days', gap: 16 },
      { text: 'Penalty: 5% of outstanding rent, once per month after grace, maximum KES 5,000', gap: 16 }, { text: 'Notice period: 60 days · Source: ' + l.clause, gap: 16 }, { text: 'Deposit: KES 57,750', gap: 16 },
      { text: 'Status: ' + (l.status === 'signed' ? 'Signed by ' + l.signatureName + ' on ' + fmt.dateTime(l.signedAt) + ' (typed electronic signature placeholder)' : 'UNSIGNED — awaiting tenant signature'), gap: 22 },
      { text: 'This is a synthetic summary for demonstration only. It is not a complete lease, not legal advice and creates no legal obligation.', size: 9, bold: true }
    ];
  }
  H['download-lease-summary'] = function () { ui.downloadPdf('lease-renewal-summary-B204.pdf', 'LEASE RENEWAL SUMMARY (SYNTHETIC DEMO)', leaseSummaryLines()); };
  H['download-lease'] = function () {
    if (st().leases['l-amina'].status !== 'signed') { ui.toast('Sign the lease first to download the signed copy.', 'warn'); return; }
    ui.downloadPdf('lease-renewal-2026-27-B204-signed.pdf', 'SIGNED LEASE RENEWAL (SYNTHETIC DEMO)', leaseSummaryLines());
  };
  H['open-doc-upload'] = function (el) {
    us().flow.uploadDoc = { docType: el.dataset.type || 'National ID', fileName: null, fileSize: 0, isSample: false, error: null, done: false };
    app().setModal({ type: 'upload-doc' });
  };
  H['doc-sample-file'] = function () {
    const f = us().flow.uploadDoc; f.fileName = app().sampleDocName(f.docType || 'National ID'); f.fileSize = 184000; f.isSample = true; f.error = null; app().renderOverlays(false);
  };
  H['doc-upload-submit'] = async function () {
    const f = us().flow.uploadDoc;
    if (!f.fileName) { f.error = 'Choose a file or use a synthetic sample before uploading.'; app().renderOverlays(false); return; }
    busy('docUpload'); f.error = null; app().renderOverlays(false); await sleep(800);
    const s = st(); const now = store.nowIso(); const seq = store.nextSeq(); const id = 'DOC-' + seq;
    const name = f.fileName || app().sampleDocName(f.docType);
    const doc = { id: id, unitId: 'kilimani-B-204', name: name, type: f.docType || 'Other document', status: 'received', uploadedAt: s.meta.demoDate, size: fmt.fileSize(f.fileSize || 184000), source: f.isSample ? 'Uploaded by tenant · synthetic sample' : 'Uploaded by tenant' };
    s.documents.push(doc);
    if (doc.type === 'Proof of residence') {
      const req = s.documentRequests.find(function (r) { return r.id === 'DR-2026-014'; });
      if (req) { req.status = 'fulfilled'; req.fulfilledAt = now; req.documentId = id; }
    }
    // A newly uploaded proof of payment can satisfy the proof-of-payment checklist item generically.
    store.log({ actor: 'Amina Wanjiku', role: 'Tenant', action: 'Document uploaded', detail: doc.type + ' · ' + doc.name + ' · Unit B-204 · ' + (f.isSample ? 'synthetic sample' : 'device file metadata only') + (doc.type === 'Proof of residence' ? ' · fulfilled request DR-2026-014' : ''), entity: id, tag: 'notices' });
    store.save(); f.docId = id; f.done = true; f.error = null; idle(); app().render();
    ui.toast('Document stored on Unit B-204.', 'success', doc.type + ' uploaded');
  };
  H['close-doc-upload'] = function () { us().modal = null; us().flow.uploadDoc = null; app().renderOverlays(true); };
  H['view-doc'] = function (el) { app().setModal({ type: 'view-doc', id: el.dataset.id }); };
  H['download-doc'] = function (el) {
    const id = el.dataset.id; let doc = st().documents.find(function (d) { return d.id === id; });
    if (id === 'DOC-LEASE-AMINA' || id === 'DOC-LEASE-DRAFT') { ui.downloadPdf(id === 'DOC-LEASE-AMINA' ? 'lease-renewal-2026-27-B204-signed.pdf' : 'lease-renewal-2026-27-B204-draft.pdf', 'LEASE RENEWAL (SYNTHETIC DEMO)', leaseSummaryLines()); return; }
    const lines = [
      { text: 'DOCUMENT PLACEHOLDER — SYNTHETIC DEMO', bold: true, size: 15, gap: 22 }, { text: 'Document: ' + (doc ? doc.name : 'Document') }, { text: 'Type: ' + (doc ? doc.type : '—') },
      { text: 'Status: ' + (doc ? doc.status : '—') }, { text: 'Date: ' + (doc && doc.uploadedAt ? fmt.date(doc.uploadedAt) : '—') }, { text: 'Size: ' + (doc ? doc.size : '—') },
      { text: 'Unit: Kilimani Heights · B-204 · Amina Wanjiku', gap: 20 }, { text: 'This is a placeholder generated by the RentWyse click-through demo. No real ID, lease, proof of payment or personal document is stored in this artifact.', size: 9, bold: true }
    ];
    ui.downloadPdf('document-placeholder-' + (doc ? doc.type.toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'file') + '.pdf', 'DOCUMENT PLACEHOLDER', lines);
  };

  /* ====================================================================== */
  /* TENANT / REPORTS / GENERAL EXPORTS                                     */
  /* ====================================================================== */
  function tenantLedger() {
    const events = [];
    st().invoices.filter(function (i) { return i.unitId === 'kilimani-B-204' && i.status !== 'draft'; }).forEach(function (i) {
      events.push({ date: i.issueDate || i.dueDate, sort: (i.issueDate || i.dueDate) + 'T08:00:00', desc: 'Invoice ' + i.id + ' — ' + i.period + ' (rent & utilities)', ref: i.id, debit: i.total, credit: 0 });
    });
    st().payments.filter(function (p) { return p.unitId === 'kilimani-B-204'; }).forEach(function (p) {
      events.push({ date: p.date, sort: p.date + 'T' + (p.reconciledAt ? String(p.reconciledAt).slice(11, 19) || '12:00:00' : '12:00:00'), desc: 'Payment received — ' + p.method + (p.simulated ? ' (simulated)' : '') + ' · receipt ' + p.receiptNo, ref: p.receiptNo, debit: 0, credit: p.amount });
    });
    events.sort(function (a, b) { return a.sort < b.sort ? -1 : a.sort > b.sort ? 1 : 0; });
    let bal = 0; events.forEach(function (ev) { bal += ev.debit - ev.credit; ev.balance = bal; });
    return events;
  }
  H['export-tenant-statement'] = function (el) {
    const evs = tenantLedger(); const format = el.dataset.format;
    if (format === 'csv') {
      ui.downloadCsv('tenant-statement-B204-feb-mar-2026.csv', [['Date', 'Reference', 'Description', 'Debit (KES)', 'Credit (KES)', 'Balance (KES)']].concat(evs.map(function (x) { return [x.date, x.ref, x.desc, x.debit || '', x.credit || '', x.balance]; })));
    } else {
      const lines = [{ text: 'TENANT STATEMENT (SYNTHETIC DEMO)', bold: true, size: 15, gap: 20 }, { text: 'Amina Wanjiku · Kilimani Heights, Unit B-204 · as at 2 March 2026', bold: true, gap: 20 }]
        .concat(evs.map(function (x) { return { text: fmt.date(x.date) + '  ' + x.ref + '  ' + (x.debit ? 'Dr ' + fmt.num(x.debit) : 'Cr ' + fmt.num(x.credit)) + '  Balance KES ' + fmt.num(x.balance) + '  ' + x.desc.slice(0, 62), gap: 15 }; }))
        .concat([{ text: 'Closing balance: KES ' + fmt.num(evs.length ? evs[evs.length - 1].balance : 0), bold: true, gap: 20 }, { text: 'Synthetic demo statement. No real money moved.', size: 9, bold: true }]);
      ui.downloadPdf('tenant-statement-B204-feb-mar-2026.pdf', 'TENANT STATEMENT (SYNTHETIC DEMO)', lines);
    }
  };
  H['export-units'] = function () {
    const props = scopedPropsFor(ctx().persona).map(function (p) { return p.id; });
    const units = st().units.filter(function (u) { return props.indexOf(u.propertyId) !== -1; });
    const rows = [['Unit', 'Property', 'Type', 'Rent (KES)', 'Status', 'Tenant (synthetic)', 'Phone (synthetic)', 'Arrears (KES)', 'Lease end']].concat(units.map(function (u) { return [u.label, calc.property(u.propertyId).name, u.type, u.rent, u.status, u.tenantName || '', u.tenantPhone || '', u.arrears || 0, u.leaseEnd || '']; }));
    ui.downloadCsv('rentwyse-units-' + ctx().persona + '.csv', rows);
  };
  H['export-invoices'] = function () {
    const props = scopedPropsFor(ctx().persona).map(function (p) { return p.id; });
    const invs = st().invoices.filter(function (i) { return props.indexOf(i.propertyId) !== -1; });
    const rows = [['Invoice', 'Period', 'Property', 'Unit', 'Tenant (synthetic)', 'Issued', 'Due', 'Total (KES)', 'Paid (KES)', 'Balance (KES)', 'Status', 'Penalty pending (KES)']].concat(invs.map(function (i) { return [i.id, i.period, calc.property(i.propertyId).name, calc.unit(i.unitId).label, i.tenantName, i.issueDate || '', i.dueDate, i.total, i.paid, calc.invoiceBalance(i), calc.invoiceStatus(i), i.penalty && i.penalty.status === 'Pending posting' ? i.penalty.accrued : 0]; }));
    ui.downloadCsv('rentwyse-invoices-' + ctx().persona + '.csv', rows);
  };
  H['export-audit'] = function () {
    const rows = [['ID', 'Timestamp', 'Actor', 'Role', 'Action', 'Detail', 'Entity', 'Tag']].concat(st().audit.map(function (a) { return [a.id, a.ts, a.actor, a.role, a.action, a.detail, a.entity, a.tag]; }));
    ui.downloadCsv('rentwyse-audit-trail.csv', rows);
  };
  H['export-recon'] = function () {
    const rec = st().reconciliation;
    const rows = [['State', 'ID', 'Reference', 'Method', 'Source', 'Date', 'Payer', 'Phone', 'Amount (KES)', 'Narrative / reason', 'Proposed/matched invoice', 'Confidence']];
    rec.autoMatches.forEach(function (a) { rows.push(['Matched automatically', a.id, a.ref, a.method, 'Feed', a.date, a.payer, a.phone || '', a.amount, a.reasons.join('; '), a.invoiceId, a.confidence + '%', ]); });
    rec.manualQueue.forEach(function (q) { rows.push(['Needs manual match', q.id, q.ref, q.method, q.source, q.date, q.payer, q.phone || '', q.amount, (q.reason || '') + (q.narrative ? ' | ' + q.narrative : ''), q.matchedInvoiceId || q.suggestionInvoiceId || '', '']); });
    rec.excluded.forEach(function (x) { rows.push(['Excluded or duplicate', x.id, x.ref, x.method, x.source, x.date, x.payer, '', x.amount, x.reason, '', '']); });
    ui.downloadCsv('rentwyse-reconciliation-queue.csv', rows);
  };

  /* ====================================================================== */
  /* LANDLORD & OWNER STATEMENTS                                            */
  /* ====================================================================== */
  function statementFor(owner) { return st().ownerStatements[owner + ':2026-02']; }
  function stmtNet(s) { return s.rentReceived + s.expenses.reduce(function (a, x) { return a + x.amount; }, 0); }
  H['review-statement'] = function (el) {
    const owner = el.dataset.owner; const s = statementFor(owner); if (!s) return;
    const key = owner + ':2026-02'; const now = store.nowIso();
    s.reviewed = true; st().statementReviews[key] = { reviewed: true, by: me().name, at: now };
    store.log({ actor: me().name, role: me().label, action: 'Owner statement reviewed', detail: s.ownerName + ' · ' + s.propertyName + ' · ' + s.period + ' · net payable KES ' + fmt.num(stmtNet(s)) + ' · reviewer ' + me().name, entity: 'OST-2026-02-' + owner.slice(0, 2).toUpperCase(), tag: 'money' });
    store.save(); app().render(); ui.toast('Statement marked reviewed and the audit trail updated.', 'success', 'Owner statement reviewed');
  };
  H['open-statement-line'] = function (el) { app().setModal({ type: 'source-line', owner: el.dataset.owner, index: el.dataset.index }); };
  function statementPdfLines(s) {
    const net = stmtNet(s); const c = s.openingBalance + net;
    const lines = [
      { text: 'OWNER STATEMENT (SYNTHETIC DEMO)', bold: true, size: 15, gap: 22 }, { text: 'Mwangaza Property Services · Prepared for ' + s.ownerName, bold: true, gap: 5 }, { text: s.propertyName + ' · ' + s.period + ' · Statement OST-2026-02-' + s.ownerId.slice(0, 2).toUpperCase(), gap: 20 },
      { text: 'Rent collected: KES ' + fmt.num(s.rentReceived) + '  (' + s.sourceCount + ' tenant receipts)', gap: 16 }
    ].concat(s.expenses.map(function (x) { return { text: x.label + ': KES ' + fmt.num(x.amount) + '  [' + x.ref + ']', gap: 15 }; })).concat([
      { text: 'Net payable to owner: KES ' + fmt.num(net), bold: true, size: 12, gap: 16 }, { text: 'Opening owner balance: KES ' + fmt.num(s.openingBalance) + ' · Closing owner balance: KES ' + fmt.num(c), gap: 16 },
      { text: 'Arrears carried forward (for information, not deducted): KES ' + fmt.num(s.arrears), gap: 22 },
      { text: 'Synthetic statement. RentWyse does not hold owner funds. Management fee VAT is shown separately on the tax invoice.', size: 9, bold: true }
    ]);
    return lines;
  }
  H['export-statement'] = function (el) {
    const s = statementFor(el.dataset.owner); if (!s) return;
    const net = stmtNet(s); const ref = 'OST-2026-02-' + s.ownerId.slice(0, 2).toUpperCase();
    if (el.dataset.format === 'csv') {
      const rows = [['Owner statement', ref, s.ownerName, s.propertyName, s.period], ['Line item', 'Reference', 'Amount (KES)', 'Note'], ['Rent collected', 'Receipts ledger', s.rentReceived, s.sourceCount + ' tenant receipts']];
      s.expenses.forEach(function (x) { rows.push([x.label, x.ref, x.amount, x.note]); });
      rows.push(['Net payable to owner', '', net, ''], ['Opening owner balance', '', s.openingBalance, ''], ['Closing owner balance', '', s.openingBalance + net, ''], ['Arrears carried forward (not deducted)', '', s.arrears, '']);
      ui.downloadCsv('owner-statement-' + s.ownerId + '-2026-02.csv', rows);
    } else {
      ui.downloadPdf('owner-statement-' + s.ownerId + '-2026-02.pdf', 'OWNER STATEMENT (SYNTHETIC DEMO)', statementPdfLines(s));
    }
  };
  function ownedReportData() {
    const roll = calc.occupiedRoll(['westlands']); const collected = Math.round(roll * 0.958 / 100) * 100; const vacantCost = calc.vacantRoll(['westlands']);
    const costs = [{ label: 'Staff & security', amount: 320000 }, { label: 'Cleaning & waste', amount: 148000 }, { label: 'Lift & pumps', amount: 165000 }, { label: 'Water & utilities', amount: 212000 }, { label: 'Repairs & maintenance', amount: 184000 }, { label: 'Insurance & licences', amount: 76000 }];
    const totalCosts = costs.reduce(function (s, x) { return s + x.amount; }, 0);
    return { roll: roll, collected: collected, vacantCost: vacantCost, costs: costs, totalCosts: totalCosts, noi: collected - totalCosts, arrears: 284500, occupancy: 58, units: 62 };
  }
  H['review-owned-report'] = function () {
    const now = store.nowIso(); st().ownedReportReview = { by: me().name, at: now };
    store.log({ actor: me().name, role: me().label, action: 'Internal operating report reviewed', detail: 'Westlands Court · February 2026 · owned portfolio · no external owner statement produced', entity: 'OWN-REP-2026-02', tag: 'money' });
    store.save(); app().render(); ui.toast('Internal operating report marked reviewed.', 'success');
  };
  H['export-owned-report'] = function (el) {
    const m = ownedReportData();
    if (el.dataset.format === 'csv') {
      const rows = [['Westlands Court internal monthly operating report — February 2026 (synthetic demo)'], ['Line', 'Amount (KES)'], ['Occupied monthly rent roll', m.roll], ['Rent collected in February', m.collected], ['Cost of vacant units (forgone rent)', m.vacantCost], ['Arrears over 30 days', m.arrears]];
      m.costs.forEach(function (c) { rows.push([c.label, -c.amount]); });
      rows.push(['Total operating costs', -m.totalCosts], ['Net operating income', m.noi], ['Occupancy', '58 of 62 units (93.5%)']);
      ui.downloadCsv('westlands-internal-operating-report-2026-02.csv', rows);
    } else {
      const lines = [{ text: 'INTERNAL MONTHLY OPERATING REPORT (SYNTHETIC DEMO)', bold: true, size: 15, gap: 22 }, { text: 'Westlands Court · February 2026 · Owned portfolio', bold: true, gap: 5 }, { text: 'Owner, manager and approver are the same organisation. No external owner settlement layer.', gap: 20 },
        { text: 'Occupancy: 58 of 62 units (93.5%)', gap: 15 }, { text: 'Occupied monthly rent roll: KES ' + fmt.num(m.roll), gap: 15 }, { text: 'Rent collected in February: KES ' + fmt.num(m.collected), gap: 15 }, { text: 'Arrears over 30 days: KES ' + fmt.num(m.arrears), gap: 15 }, { text: 'Cost of vacant units this month: KES ' + fmt.num(m.vacantCost), gap: 20 }, { text: 'OPERATING COSTS', bold: true, gap: 15 }]
        .concat(m.costs.map(function (c) { return { text: c.label + ': KES ' + fmt.num(c.amount), gap: 15 }; }))
        .concat([{ text: 'Total operating costs: KES ' + fmt.num(m.totalCosts), bold: true, gap: 15 }, { text: 'Net operating income: KES ' + fmt.num(m.noi), bold: true, gap: 20 }, { text: 'Prepared by Brian Otieno · Synthetic demo data · Not an owner statement', size: 9, bold: true }]);
      ui.downloadPdf('westlands-internal-operating-report-2026-02.pdf', 'INTERNAL MONTHLY OPERATING REPORT', lines);
    }
  };
  H['export-report-pdf'] = function () {
    const props = scopedPropsFor(ctx().persona); const ids = props.map(function (p) { return p.id; });
    const units = st().units.filter(function (u) { return ids.indexOf(u.propertyId) !== -1; }); const occ = units.filter(function (u) { return u.status === 'occupied'; }).length;
    const roll = calc.occupiedRoll(ids); const vac = calc.vacantRoll(ids); const cr = calc.reconStats();
    const lines = [{ text: 'PORTFOLIO REPORT SNAPSHOT (SYNTHETIC DEMO)', bold: true, size: 15, gap: 22 }, { text: 'Mwangaza Property Services · ' + props.map(function (p) { return p.name; }).join(', '), bold: true, gap: 5 }, { text: 'Demo date: 2 March 2026 · Period: ' + st().meta.period, gap: 20 },
      { text: 'Occupancy: ' + occ + ' of ' + units.length + ' units (' + Math.round(occ / units.length * 100) + '%)', gap: 15 }, { text: 'Occupied rent roll: KES ' + fmt.num(roll) + ' per month', gap: 15 }, { text: 'Vacancy cost: KES ' + fmt.num(vac) + ' per month (' + (units.length - occ) + ' vacant units)', gap: 15 },
      { text: 'Open maintenance requests: ' + calc.openRequests(ids).length, gap: 15 }, { text: 'Unmatched payments in manual queue: ' + cr.openManual.length + ' · reconciliation progress ' + cr.progress + '%', gap: 15 },
      { text: 'Owner statements reviewed: ' + Object.keys(st().ownerStatements).filter(function (k) { return st().statementReviews[k] || st().ownerStatements[k].reviewed; }).length + ' of ' + Object.keys(st().ownerStatements).length, gap: 15 },
      { text: 'Collections by month (demo): Oct 88.2% · Nov 91.4% · Dec 92.8% · Jan 94.1% · Feb 94.6%', gap: 20 }, { text: 'Synthetic demo snapshot. Figures are deterministic and illustrative.', size: 9, bold: true }];
    ui.downloadPdf('rentwyse-portfolio-report-snapshot.pdf', 'PORTFOLIO REPORT SNAPSHOT', lines);
  };

  /* ====================================================================== */
  /* MANAGER — RENT RUN / REMINDERS / INVOICE ACTIONS                       */
  /* ====================================================================== */
  H['open-rentrun'] = function () { us().flow.rentrun = { step: 0 }; app().setModal({ type: 'rentrun' }); };
  H['rentrun-next'] = function () { us().flow.rentrun.step = 1; app().renderOverlays(true); };
  H['rentrun-back'] = function () { us().flow.rentrun.step = 0; app().renderOverlays(true); };
  async function issueDraftsFlow() {
    const drafts = (function () {
      let ids = clientPropsIds(); if (ctx().persona === 'manager' && st().context.propertyId) ids = [st().context.propertyId];
      return st().invoices.filter(function (i) { return i.status === 'draft' && ids.indexOf(i.propertyId) !== -1; });
    })();
    if (!drafts.length) { ui.toast('There are no draft invoices waiting to be issued.', 'info'); return; }
    busy('issueDrafts'); app().renderOverlays(false); await sleep(950);
    const now = store.nowIso(); const ids = []; let total = 0;
    drafts.forEach(function (inv) {
      inv.status = 'pending'; inv.issueDate = st().meta.demoDate; inv.issueDateActual = now; total += inv.total; ids.push(inv.id);
      // Put up to two newly issued invoices into the Zoho sync queue for a visible downstream effect.
      const z = st().integrations.zoho;
      if (z && ids.length <= 2 && !z.readyInvoices.some(function (x) { return x.invoiceId === inv.id; })) z.readyInvoices.push({ invoiceId: inv.id, tenantName: inv.tenantName, unitId: inv.unitId, amount: inv.total });
    });
    st().rentRun = { status: 'issued', period: 'March 2026', createdAt: now, invoiceIds: ids };
    store.log({ actor: 'Ruth Njeri', role: 'Property manager', action: 'Invoices issued in bulk', detail: ids.length + ' draft invoices issued for March 2026 · ' + ids.join(', ') + ' · total KES ' + fmt.num(total) + ' · simulated tenant notification', entity: ids[0] || 'RENT-RUN', tag: 'money' });
    store.save(); idle();
    us().flow.rentrun = { step: 2, count: ids.length, ids: ids, total: total };
    app().render(); ui.toast(ids.length + ' invoice' + (ids.length === 1 ? '' : 's') + ' issued and added to the ledger.', 'success', 'March rent run issued');
  }
  H['rentrun-issue'] = issueDraftsFlow;
  H['issue-all-drafts'] = function () {
    const f = us().flow; let ids = clientPropsIds(); if (ctx().persona === 'manager' && st().context.propertyId) ids = [st().context.propertyId];
    const drafts = st().invoices.filter(function (i) { return i.status === 'draft' && ids.indexOf(i.propertyId) !== -1; });
    if (!drafts.length) { ui.toast('No draft invoices are waiting. The rent run is already issued.', 'info'); return; }
    f.rentrun = { step: 1 }; app().setModal({ type: 'rentrun' });
  };
  function reminderRecipients() {
    let ids = clientPropsIds(); if (ctx().persona === 'manager' && st().context.propertyId) ids = [st().context.propertyId];
    return st().invoices.filter(function (i) { return ids.indexOf(i.propertyId) !== -1 && ['pending', 'overdue', 'partial'].indexOf(calc.invoiceStatus(i)) !== -1 && !i.reminderSent; });
  }
  H['open-reminders'] = function () {
    if (!reminderRecipients().length) { ui.toast('Every open invoice already has a reminder recorded.', 'info'); return; }
    us().flow.reminders = { step: 0 }; app().setModal({ type: 'reminders' });
  };
  H['reminders-send'] = async function () {
    const list = reminderRecipients(); if (!list.length) { app().closeModal(); return; }
    busy('remindersSend'); app().renderOverlays(false); await sleep(900);
    const now = store.nowIso(); list.forEach(function (i) { i.reminderSent = true; i.reminderSentAt = now; });
    st().reminders = { sentAt: now, count: list.length, recipientInvoiceIds: list.map(function (i) { return i.id; }) };
    store.log({ actor: 'Ruth Njeri', role: 'Property manager', action: 'Rent reminders queued (simulated)', detail: list.length + ' tenants · ' + list.map(function (i) { return i.id; }).join(', ') + ' · simulated SMS/email delivery only', entity: 'REM-2026-0302', tag: 'notices' });
    store.save(); idle(); us().flow.reminders = { step: 2, count: list.length }; app().render();
    ui.toast(list.length + ' reminder' + (list.length === 1 ? '' : 's') + ' queued (simulated) — no real messages sent.', 'success');
  };
  H['open-receipts-summary'] = function () { app().setModal({ type: 'receipts-summary' }); };
  H['issue-invoice'] = function (el) {
    const inv = calc.invoice(el.dataset.id); if (!inv || inv.status !== 'draft') return;
    inv.status = 'pending'; inv.issueDate = st().meta.demoDate;
    store.log({ actor: me().name, role: me().label, action: 'Invoice issued', detail: inv.id + ' · ' + unitText(inv.unitId) + ' · ' + inv.tenantName + ' · KES ' + fmt.num(inv.total) + ' · due ' + fmt.date(inv.dueDate), entity: inv.id, tag: 'money' });
    store.save(); app().render(); ui.toast(inv.id + ' issued and added to the ledger.', 'success');
  };
  H['send-reminder'] = function (el) {
    const inv = calc.invoice(el.dataset.id); if (!inv) return;
    inv.reminderSent = true; inv.reminderSentAt = store.nowIso();
    store.log({ actor: me().name, role: me().label, action: 'Rent reminder sent (simulated)', detail: inv.id + ' · ' + inv.tenantName + ' · ' + unitText(inv.unitId) + ' · balance KES ' + fmt.num(calc.invoiceBalance(inv)) + ' · simulated SMS/email only', entity: inv.id, tag: 'notices' });
    store.save(); app().render(); ui.toast('Reminder queued for ' + inv.tenantName + ' (simulated).', 'success');
  };
  H['post-penalty'] = function (el) {
    const inv = calc.invoice(el.dataset.id); if (!inv || !inv.penalty || inv.penalty.status !== 'Pending posting') return;
    const now = store.nowIso(); const pen = inv.penalty;
    inv.lines.push({ desc: 'Late-payment penalty — ' + pen.source, amount: pen.accrued }); inv.total += pen.accrued; pen.status = 'Posted'; pen.postedAt = now; pen.postedBy = me().name;
    store.log({ actor: me().name, role: me().label, action: 'Late-payment penalty posted', detail: inv.id + ' · ' + unitText(inv.unitId) + ' · KES ' + fmt.num(pen.accrued) + ' · ' + pen.source + ' · reviewed and posted by ' + me().name, entity: inv.id, tag: 'money' });
    store.save(); app().render(); ui.toast('Penalty of ' + fmt.kes(pen.accrued) + ' posted to ' + inv.id + '.', 'success');
  };
  H['waive-penalty'] = function (el) {
    const inv = calc.invoice(el.dataset.id); if (!inv || !inv.penalty || inv.penalty.status !== 'Pending posting') return;
    inv.penalty.status = 'Waived'; inv.penalty.waivedAt = store.nowIso(); inv.penalty.waivedBy = me().name;
    store.log({ actor: me().name, role: me().label, action: 'Late-payment penalty waived', detail: inv.id + ' · ' + unitText(inv.unitId) + ' · accrued KES ' + fmt.num(inv.penalty.accrued) + ' waived after manager review', entity: inv.id, tag: 'money' });
    store.save(); app().render(); ui.toast('Penalty waived — no charge was posted.', 'info');
  };

  /* ====================================================================== */
  /* MANAGER — MAINTENANCE NEW / OWNER APPROVALS                            */
  /* ====================================================================== */
  H['new-maintenance'] = function () {
    const p = me(); const props = p.id === 'owned' ? calc.propsFor('owned') : calc.propsFor('manager');
    const prop = props[0]; const u = st().units.find(function (x) { return x.propertyId === prop.id && x.status === 'occupied'; }) || st().units.find(function (x) { return x.propertyId === prop.id; });
    us().flow.maintenanceNew = { propertyId: prop.id, unitId: u ? u.id : '', title: '', category: 'Repair', priority: 'Medium', contractor: '', estimate: '', description: '', error: null };
    app().setModal({ type: 'maintenance-new' });
  };
  H['maint-new-submit'] = async function () {
    const f = us().flow.maintenanceNew; const unit = calc.unit(f.unitId); const prop = calc.property(f.propertyId);
    if (!unit || unit.propertyId !== f.propertyId) { f.error = 'Choose a unit for this request.'; app().renderOverlays(false); return; }
    if (!f.title || f.title.trim().length < 5) { f.error = 'Enter a short issue title (at least 5 characters).'; app().renderOverlays(false); return; }
    const estimate = f.estimate === '' || f.estimate === null || f.estimate === undefined ? 0 : Number(f.estimate);
    if (!isFinite(estimate) || estimate < 0) { f.error = 'Enter a valid cost estimate, or leave it blank if not known yet.'; app().renderOverlays(false); return; }
    busy('maintNew'); f.error = null; app().renderOverlays(false); await sleep(850);
    const now = store.nowIso(); const seq = store.nextSeq(); const id = 'REQ-2026-' + (1100 + (seq - 5000));
    const needsApproval = estimate > st().meta.approvalThreshold;
    const req = {
      id: id, propertyId: prop.id, unitId: unit.id, tenantName: unit.tenantName, category: f.category || 'Repair', title: f.title.trim(), description: (f.description || '').trim() || 'Scope to be confirmed on inspection.', priority: f.priority || 'Medium',
      status: needsApproval ? 'Awaiting approval' : 'Submitted', assignedTo: me().name, contractor: (f.contractor || '').trim() || null, costEstimate: estimate, costActual: 0, ownerApproval: needsApproval ? 'pending' : 'not_required', ownerId: prop.ownerId, requestedBy: me().id === 'owned' ? 'Manager' : 'Manager',
      access: unit.tenantName ? 'As arranged with tenant' : 'Common area / vacant unit', createdAt: now, updatedAt: now, resolvedAt: null,
      timeline: [{ label: 'Submitted', at: now, note: 'Maintenance request created' + (estimate ? ' · estimate KES ' + fmt.num(estimate) : '') + (f.contractor ? ' · ' + f.contractor : ''), actor: me().name }].concat(needsApproval ? [{ label: 'Submitted for owner approval', at: now, note: 'Above the KES ' + fmt.num(st().meta.approvalThreshold) + ' approval threshold', actor: me().name }] : []),
      comments: [], photos: { before: false, after: false }, rating: 0, ratingComment: ''
    };
    st().requests.unshift(req);
    store.log({ actor: me().name, role: me().label, action: needsApproval ? 'Maintenance submitted for owner approval' : 'Maintenance request logged', detail: req.id + ' · ' + unitText(unit.id) + ' · ' + req.title + (estimate ? ' · KES ' + fmt.num(estimate) : '') + (needsApproval ? ' · awaiting ' + prop.ownerName : ' · within threshold'), entity: req.id, tag: 'maintenance' });
    store.save(); us().flow.maintenanceNew = null; idle(); us().modal = null; app().go(ctx().persona, 'maintenance');
    ui.toast(needsApproval ? 'Request ' + req.id + ' submitted — owner approval required.' : 'Request ' + req.id + ' logged.', 'success');
  };
  H['repair-decision'] = function (el) {
    const r = calc.request(el.dataset.id); const decision = el.dataset.decision; if (!r) return;
    if (!((ctx().persona === 'landlord' && r.ownerId === 'david') || (ctx().persona === 'owned' && r.ownerId === 'brian'))) { ui.toast('Only the owner or owned-property approver can decide this cost.', 'warn'); return; }
    if (r.ownerApproval !== 'pending' || r.status !== 'Awaiting approval') { ui.toast('This request is no longer awaiting approval.', 'info'); return; }
    const now = store.nowIso(); const approved = decision === 'approved';
    r.ownerApproval = decision; r.status = approved ? 'In progress' : 'Rejected'; r.updatedAt = now;
    r.timeline.push({ label: approved ? 'Approved by owner' : 'Rejected by owner', at: now, note: approved ? 'Estimate of KES ' + fmt.num(r.costEstimate) + ' approved — work may proceed' : 'Estimate of KES ' + fmt.num(r.costEstimate) + ' rejected — no work to proceed', actor: me().name + ' · ' + me().label });
    store.log({ actor: me().name, role: me().label, action: approved ? 'Owner approved maintenance cost' : 'Owner rejected maintenance cost', detail: r.id + ' · ' + unitText(r.unitId) + ' · ' + r.title + ' · KES ' + fmt.num(r.costEstimate), entity: r.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast(approved ? 'Cost approved — ' + r.id + ' moved to In progress.' : 'Cost rejected — no work will proceed.', approved ? 'success' : 'info', 'Owner decision recorded');
  };

  /* ====================================================================== */
  /* MANAGER — NOTICE FLOW                                                  */
  /* ====================================================================== */
  H['notice-pick'] = function (el) { const n = us().flow.notice; n.unitId = el.dataset.id; n.delivery = null; n.error = null; app().render(); };
  H['notice-type'] = function (el) { const n = us().flow.notice; n.type = el.dataset.type; n.error = null; app().render(); };
  H['notice-reset-type'] = function () { const n = us().flow.notice; n.type = 'Reminder'; n.error = null; app().render(); };
  H['notice-new'] = function () { us().flow.notice = { unitId: null, type: 'Reminder', delivery: null, error: null }; app().render(); };
  H['open-notice-approve'] = function () { us().flow.notice.error = null; app().setModal({ type: 'notice-approve' }); };
  H['notice-approve-confirm'] = async function () {
    const cur = RW.noticeHelper.current(); const c = cur.candidate, n = cur.notice;
    if (!c || !n) { ui.toast('Select a tenant and notice type first.', 'error'); return; }
    if (cur.f.type === 'Demand for arrears' && c.arrears <= 0) { ui.toast('No arrears recorded — choose another notice type.', 'error'); return; }
    const cb = document.getElementById('noticeConfirm'); const errBox = document.getElementById('noticeModalError');
    if (!(cb && cb.checked)) { if (errBox) { errBox.textContent = 'Please confirm you have reviewed this Template for review before approving.'; errBox.style.display = 'block'; } return; }
    busy('noticeApprove'); app().renderOverlays(false); await sleep(1000);
    const now = store.nowIso(); const seq = store.nextSeq(); const ref = 'NTC-2026-' + String(seq - 5000).padStart(3, '0');
    const log = { id: ref, unitId: c.unitId, tenantName: c.name, unitLabel: c.label, propertyName: c.propertyName, type: n.type, subject: n.subject, body: n.paragraphs.join('\n\n').replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''), sentAt: now, approvedBy: 'Ruth Njeri', status: 'Simulated delivery — SMS + email queued', channel: 'SMS + email (simulated)' };
    st().noticeLog.unshift(log);
    if (c.unitId === 'kilimani-B-204') {
      st().tenantNotices.unshift({ id: ref, title: c.name + ' · ' + n.subject, body: n.paragraphs[1] + ' ' + (n.paragraphs[2] || ''), publishedAt: st().meta.demoDate, from: 'Mwangaza Property Services', tag: 'Template for review · ' + n.type, ref: ref });
    } else {
      const u = calc.unit(c.unitId); if (u) { u.notices = u.notices || []; u.notices.unshift(log); }
    }
    store.log({ actor: 'Ruth Njeri', role: 'Property manager', action: 'Notice approved and simulated send', detail: n.type + ' · ' + c.name + ' · ' + c.label + ' ' + c.propertyName + ' · Template for review approved by Ruth Njeri · simulated SMS + email only · copy stored in tenant timeline · ' + ref, entity: ref, tag: 'notices' });
    store.save(); us().flow.notice.delivery = ref; us().flow.notice.error = null; idle(); us().modal = null; app().render();
    ui.toast('Simulated delivery queued · copy stored in ' + c.name + '’s timeline.', 'success', 'Notice ' + ref + ' approved (simulated)');
  };

  /* ====================================================================== */
  /* ACCOUNTANT — RECONCILIATION MATCHING                                   */
  /* ====================================================================== */
  function initMatch(kind, itemId) { us().flow.match = { kind: kind, itemId: itemId, query: '', selectedInvoiceId: null, note: '', error: null }; }
  H['open-match'] = function (el) { initMatch('manual', el.dataset.id); app().setModal({ type: 'match' }); };
  H['override-auto'] = function (el) { initMatch('auto', el.dataset.id); app().setModal({ type: 'match' }); };
  H['select-match-invoice'] = function (el) { us().flow.match.selectedInvoiceId = el.dataset.id; us().flow.match.error = null; app().renderOverlays(false); };
  H['match-use-suggestion'] = function (el) {
    const f = us().flow.match; const inv = calc.invoice(el.dataset.id); if (!inv) return;
    f.selectedInvoiceId = inv.id; f.query = inv.tenantName; f.note = 'Payer name, narrative and amount match the tenant and invoice record.'; f.error = null; app().renderOverlays(false);
  };
  H['accept-auto'] = async function (el) {
    const a = st().reconciliation.autoMatches.find(function (x) { return x.id === el.dataset.id; }); if (!a || a.status !== 'proposed') return;
    const inv = calc.invoice(a.invoiceId); if (!inv || calc.invoiceBalance(inv) <= 0) { ui.toast('The proposed invoice is already settled. Use Override to choose another invoice.', 'warn'); return; }
    busy('accept-' + a.id); app().render(); await sleep(800);
    const pay = store.allocatePayment({ invoiceId: inv.id, amount: a.amount, payer: a.payer, phone: a.phone, ref: a.ref, method: a.method, source: 'M-Pesa feed', reconciledBy: 'Auto-match accepted', note: 'Accepted automatic match · ' + a.reasons[0], simulated: false });
    a.status = 'accepted'; a.paymentId = pay.id; a.receiptNo = pay.receiptNo; a.acceptedAt = store.nowIso(); a.acceptedBy = 'Grace Atieno';
    store.log({ actor: 'Grace Atieno', role: 'Accountant', action: 'Automatic match accepted', detail: a.ref + ' · KES ' + fmt.num(a.amount) + ' → ' + inv.id + ' (' + unitText(a.unitId) + ', ' + inv.tenantName + ') · ' + a.confidence + '% confidence · reasons: amount, unit reference, phone, date · receipt ' + pay.receiptNo, entity: pay.receiptNo, tag: 'money' });
    store.save(); idle(); app().render(); ui.toast('Receipt ' + pay.receiptNo + ' issued · ' + inv.id + ' updated.', 'success', 'Match accepted');
  };
  H['confirm-match'] = async function () {
    const f = us().flow.match; if (!f) return;
    if (!f.selectedInvoiceId) { f.error = 'Select an invoice from the search results.'; app().renderOverlays(false); return; }
    if ((f.note || '').trim().length < 4) { f.error = 'Record a short reason for this match — it is stored in the audit trail.'; app().renderOverlays(false); return; }
    const rec = st().reconciliation; let item = null;
    if (f.kind === 'auto') item = rec.autoMatches.find(function (a) { return a.id === f.itemId; }); else item = rec.manualQueue.find(function (q) { return q.id === f.itemId; });
    const inv = calc.invoice(f.selectedInvoiceId);
    if (!item || !inv) { f.error = 'This payment or invoice is no longer available.'; app().renderOverlays(false); return; }
    if (inv.status === 'draft' || calc.invoiceBalance(inv) <= 0) { f.error = 'That invoice no longer has an outstanding balance. Choose another open invoice.'; app().renderOverlays(false); return; }
    busy('confirmMatch'); f.error = null; app().renderOverlays(false); await sleep(900);
    const note = (f.note || '').trim(); const now = store.nowIso();
    const pay = store.allocatePayment({ invoiceId: inv.id, amount: item.amount, payer: item.payer || inv.tenantName, phone: item.phone || '', ref: item.ref, method: item.method, source: f.kind === 'auto' ? 'M-Pesa feed (override)' : item.source, reconciledBy: 'Manual match — Grace Atieno', note: 'Reason: ' + note, simulated: false });
    if (f.kind === 'auto') {
      item.status = 'accepted'; item.invoiceId = inv.id; item.unitId = inv.unitId; item.overridden = true; item.overrideReason = note; item.paymentId = pay.id; item.receiptNo = pay.receiptNo; item.acceptedAt = now; item.acceptedBy = 'Grace Atieno (override)';
      item.reasons = (item.reasons || []).concat(['Overridden manually by Grace Atieno: ' + note]);
    } else {
      item.status = 'matched'; item.matchedInvoiceId = inv.id; item.matchedReceiptNo = pay.receiptNo; item.matchedBy = 'Grace Atieno'; item.matchedAt = now; item.matchNote = note; item.paymentId = pay.id;
    }
    store.log({ actor: 'Grace Atieno', role: 'Accountant', action: f.kind === 'auto' ? 'Automatic match overridden' : 'Manual match confirmed', detail: item.ref + ' · KES ' + fmt.num(item.amount) + ' → ' + inv.id + ' (' + inv.tenantName + ' · ' + unitText(inv.unitId) + ') · who: Grace Atieno · what: matched payment and issued receipt ' + pay.receiptNo + ' · why: ' + note, entity: pay.receiptNo, tag: 'money' });
    store.save(); idle(); us().modal = null; us().flow.match = null; app().render();
    ui.toast('Matched to ' + inv.id + ' · receipt ' + pay.receiptNo + ' issued · audit event recorded.', 'success', 'Match confirmed');
  };

  /* ====================================================================== */
  /* ACCOUNTANT — STATEMENT UPLOAD                                          */
  /* ====================================================================== */
  function uploadFlow() { const f = us().flow; if (!f.upload) f.upload = { step: 0, fileName: null, isSample: false, reimport: false, mapping: { date: 'Transaction Date', reference: 'Reference', description: 'Narrative', debit: 'Money Out', credit: 'Money In', balance: 'Running Balance' }, result: null, error: null, imported: false }; return f.upload; }
  H['upload-sample'] = function (el) { const f = uploadFlow(); f.fileName = 'synthetic-bank-statement-feb-mar-2026.' + el.dataset.kind; f.isSample = true; f.error = null; app().render(); };
  H['upload-to-map'] = function () { const f = uploadFlow(); if (!f.fileName) { f.error = 'Choose a file or a sample statement first.'; app().render(); return; } f.step = 1; f.error = null; app().render(); };
  H['upload-another'] = function () { us().flow.upload = { step: 0, fileName: null, isSample: false, reimport: true, mapping: { date: 'Transaction Date', reference: 'Reference', description: 'Narrative', debit: 'Money Out', credit: 'Money In', balance: 'Running Balance' }, result: null, error: null, imported: false }; app().render(); };
  H['upload-back'] = function () { const f = uploadFlow(); f.step = Math.max(0, (f.step === 2 ? 1 : 0)); f.result = null; f.error = null; app().render(); };
  H['upload-validate'] = async function () {
    const f = uploadFlow(); const missing = ['date', 'reference', 'description', 'credit'].filter(function (k) { return !f.mapping[k]; });
    if (missing.length) { f.error = 'Map the required columns before validating: ' + missing.join(', ') + '.'; app().render(); ui.toast('Map all required columns first.', 'error'); return; }
    busy('uploadValidate'); f.step = 2; f.error = null; f.result = null; app().render();
    try {
      const res = await RW.mockBank.importStatement({ name: f.fileName, isSample: f.isSample });
      f.result = res.statement; f.error = null; idle(); app().render();
      ui.toast('Statement validated · 2 valid rows · 1 duplicate · 1 malformed row.', 'success', 'Validation complete');
    } catch (err) { f.result = null; f.error = (err && err.message) || 'The statement could not be validated.'; idle(); app().render(); ui.toast(f.error, 'error', 'Statement rejected'); }
  };
  H['upload-import'] = async function () {
    const f = uploadFlow(); const r = f.result; if (!r) return;
    busy('uploadImport'); app().render(); await sleep(950);
    const rec = st().reconciliation; const now = store.nowIso(); let valid = 0, duplicates = 0, malformed = 0;
    r.rows.forEach(function (row) {
      if (row.duplicate) {
        duplicates += 1; const n = store.nextSeq();
        rec.excluded.push({ id: 'EXC-' + n, ref: row.ref, method: 'Statement upload', source: 'Statement upload · ' + f.fileName, amount: Number(String(row.credit).replace(/,/g, '')) || 0, payer: row.narrative, date: row.date + 'T00:00:00', narrative: row.narrative, status: 'duplicate', reason: row.error || 'Duplicate of an existing matched payment' });
      } else if (row.malformed) {
        malformed += 1; const n = store.nextSeq();
        rec.excluded.push({ id: 'EXC-' + n, ref: row.ref, method: 'Statement upload', source: 'Statement upload · ' + f.fileName, amount: row.credit, payer: row.narrative, date: row.date + 'T00:00:00', narrative: row.narrative, status: 'malformed', reason: row.error || 'Malformed row — quarantined' });
      } else if (row.valid) {
        const inv = calc.invoice(row.targetInvoiceId);
        if (inv && calc.invoiceBalance(inv) > 0 && !rec.manualQueue.some(function (q) { return q.status === 'open' && q.ref === row.ref; })) {
          valid += 1; const n = store.nextSeq(); const u = calc.unit(inv.unitId);
          rec.manualQueue.push({
            id: 'MAN-' + n, ref: row.ref, method: 'Bank transfer', source: 'Statement upload · ' + f.fileName, amount: Number(String(row.credit).replace(/,/g, '')), payer: inv.tenantName, phone: '',
            date: row.date + 'T09:00:00', narrative: row.narrative, reason: 'Imported from uploaded statement · not yet matched', status: 'open', suggestionInvoiceId: inv.id, suggestionLabel: inv.tenantName + ' · ' + (u ? u.label : '') + ' · ' + fmt.kes(Number(String(row.credit).replace(/,/g, ''))), statementRow: true
          });
        } else {
          duplicates += 1; const n = store.nextSeq();
          rec.excluded.push({ id: 'EXC-' + n, ref: row.ref, method: 'Statement upload', source: 'Statement upload · ' + f.fileName, amount: Number(String(row.credit).replace(/,/g, '')) || 0, payer: inv ? inv.tenantName : row.narrative, date: row.date + 'T00:00:00', narrative: row.narrative, status: 'duplicate', reason: 'Invoice ' + (inv ? inv.id : '') + ' was already settled before this import — row excluded as a likely duplicate' });
        }
      }
    });
    rec.statementUpload = { fileName: f.fileName, importedAt: now, rows: r.rows.length, valid: valid, duplicates: duplicates, malformed: malformed };
    store.log({ actor: 'Grace Atieno', role: 'Accountant', action: 'Bank statement uploaded and validated', detail: f.fileName + ' · ' + r.rows.length + ' rows read · ' + valid + ' valid added to manual queue · ' + duplicates + ' duplicate excluded · ' + malformed + ' malformed quarantined · columns mapped: date=' + f.mapping.date + ', reference=' + f.mapping.reference + ', description=' + f.mapping.description + ', debit=' + f.mapping.debit + ', credit=' + f.mapping.credit + ', balance=' + f.mapping.balance, entity: 'STMT-2026-0302', tag: 'money' });
    store.save(); idle(); us().flow.upload = null;
    app().go('accountant', 'recon');
    ui.toast(valid + ' valid row' + (valid === 1 ? '' : 's') + ' added to the manual match queue' + (duplicates || malformed ? ' · ' + duplicates + ' duplicate, ' + malformed + ' malformed excluded' : '') + '.', 'success', 'Statement imported');
  };

  /* ====================================================================== */
  /* ACCOUNTANT — ZOHO BOOKS & eTIMS                                        */
  /* ====================================================================== */
  H['zoho-sync'] = async function () {
    const z = st().integrations.zoho; const records = z.readyInvoices.length + z.readyPayments.length; if (!records) { ui.toast('Nothing is waiting to sync.', 'info'); return; }
    busy('zohoSync'); app().render();
    try {
      const res = await RW.mockZohoBooks.sync({ records: new Array(records).fill(1) });
      const now = store.nowIso(); const stamp = 'Just now (' + fmt.dateTime(now) + ')';
      z.readyInvoices.forEach(function (x) { z.syncedLog.unshift({ ref: x.invoiceId, type: 'Invoice', amount: x.amount, syncedAt: stamp }); });
      z.readyPayments.forEach(function (x) { z.syncedLog.unshift({ ref: x.receiptNo, type: 'Payment', amount: x.amount, syncedAt: stamp }); });
      z.readyInvoices = []; z.readyPayments = []; z.lastSync = 'Just now'; z.lastSyncIso = now;
      store.log({ actor: 'Zoho Books adapter (simulated)', role: 'Integration', action: 'Zoho Books sync completed', detail: records + ' records synced to Demo Books · ' + (res.reference || 'ZOHO-DEMO') + ' · Demo connected', entity: res.reference || 'ZOHO-DEMO', tag: 'integration' });
      store.save(); idle(); app().render(); ui.toast(records + ' record' + (records === 1 ? '' : 's') + ' synced to Zoho Books (simulated).', 'success', 'Sync complete');
    } catch (err) { idle(); app().render(); ui.toast(err.message || 'Zoho sync failed (simulated).', 'error', 'Sync failed'); }
  };
  H['zoho-retry'] = async function (el) {
    const z = st().integrations.zoho; const item = z.failed.find(function (x) { return x.id === el.dataset.id; }); if (!item) return;
    busy('zohoRetry-' + item.id); app().render();
    try {
      await RW.mockZohoBooks.retry({ recordId: item.id });
      const now = store.nowIso(); item.attempts += 1;
      z.failed = z.failed.filter(function (x) { return x.id !== item.id; });
      z.syncedLog.unshift({ ref: item.invoiceId, type: 'Invoice', amount: item.amount, syncedAt: 'Just now (' + fmt.dateTime(now) + ')' });
      z.lastSync = 'Just now'; z.lastSyncIso = now;
      store.log({ actor: 'Zoho Books adapter (simulated)', role: 'Integration', action: 'Failed Zoho Books record synced on retry', detail: item.invoiceId + ' · ' + item.tenantName + ' · KES ' + fmt.num(item.amount) + ' · synced after ' + item.attempts + ' attempts · Demo connected', entity: item.invoiceId, tag: 'integration' });
      store.save(); idle(); app().render(); ui.toast(item.invoiceId + ' synced on retry.', 'success', 'Failed queue cleared for this record');
    } catch (err) { idle(); app().render(); ui.toast(err.message || 'Retry failed (simulated).', 'error'); }
  };
  async function submitEtimsItem(item) {
    try {
      const res = await RW.mockEtims.submit({ invoice: { invoiceId: item.invoiceId, amount: item.amount } });
      const now = store.nowIso(); item.status = 'accepted'; item.ref = res.reference; item.updated = fmt.dateTime(now); item.error = null;
      store.log({ actor: 'eTIMS adapter (simulated)', role: 'Integration', action: 'eTIMS invoice accepted (simulated)', detail: item.invoiceId + ' · ' + item.tenantName + ' · KES ' + fmt.num(item.amount) + ' · placeholder ref ' + item.ref + ' · not connected to KRA', entity: item.ref, tag: 'integration' });
      return true;
    } catch (err) {
      const now = store.nowIso(); item.status = 'failed'; item.updated = fmt.dateTime(now); item.error = 'Simulated provider error: ' + (err.message || 'eTIMS did not respond'); return false;
    }
  }
  H['etims-submit-queued'] = async function () {
    const items = st().integrations.etims.items.filter(function (i) { return i.status === 'queued'; }); if (!items.length) { ui.toast('No queued invoices to submit.', 'info'); return; }
    busy('etimsSubmit'); app().render(); let ok = 0;
    for (let k = 0; k < items.length; k++) { const done = await RW.mockEtims.submit({ invoice: { invoiceId: items[k].invoiceId, amount: items[k].amount } }).then(function (res) { const now = store.nowIso(); items[k].status = 'accepted'; items[k].ref = res.reference; items[k].updated = fmt.dateTime(now); items[k].error = null; store.log({ actor: 'eTIMS adapter (simulated)', role: 'Integration', action: 'eTIMS invoice accepted (simulated)', detail: items[k].invoiceId + ' · ' + items[k].tenantName + ' · KES ' + fmt.num(items[k].amount) + ' · placeholder ref ' + items[k].ref + ' · not connected to KRA', entity: items[k].ref, tag: 'integration' }); return true; }).catch(function (err) { items[k].status = 'failed'; items[k].error = 'Simulated provider error: ' + (err.message || 'eTIMS did not respond'); items[k].updated = fmt.dateTime(store.nowIso()); return false; }); if (done) ok += 1; }
    store.save(); idle(); app().render(); ui.toast(ok + ' invoice' + (ok === 1 ? '' : 's') + ' accepted by simulated eTIMS · placeholder references issued.', 'success', 'eTIMS queue processed');
  };
  H['etims-submit-one'] = async function (el) { const item = st().integrations.etims.items.find(function (x) { return x.id === el.dataset.id; }); if (!item) return; busy('etimsOne-' + item.id); app().render(); const ok = await submitEtimsItem(item); store.save(); idle(); app().render(); ui.toast(ok ? item.invoiceId + ' accepted (simulated) · ' + item.ref : item.invoiceId + ' failed — retry available.', ok ? 'success' : 'error'); };
  H['etims-retry-one'] = async function (el) { const item = st().integrations.etims.items.find(function (x) { return x.id === el.dataset.id; }); if (!item) return; busy('etimsOne-' + item.id); app().render(); const ok = await submitEtimsItem(item); store.save(); idle(); app().render(); ui.toast(ok ? item.invoiceId + ' accepted on retry (simulated) · ' + item.ref : item.invoiceId + ' failed again (simulated).', ok ? 'success' : 'error', ok ? 'eTIMS accepted' : 'eTIMS failed'); };
  H['etims-check-one'] = async function (el) {
    const item = st().integrations.etims.items.find(function (x) { return x.id === el.dataset.id; }); if (!item) return;
    busy('etimsOne-' + item.id); app().render(); await sleep(950);
    const now = store.nowIso(); item.status = 'accepted'; item.ref = 'DEMO-ETIMS-' + String(100000 + (store.nextSeq() * 37) % 899999).slice(0, 6); item.updated = fmt.dateTime(now); item.error = null;
    store.log({ actor: 'eTIMS adapter (simulated)', role: 'Integration', action: 'eTIMS status checked — accepted (simulated)', detail: item.invoiceId + ' · placeholder ref ' + item.ref + ' · not connected to KRA', entity: item.ref, tag: 'integration' });
    store.save(); idle(); app().render(); ui.toast(item.invoiceId + ' accepted (simulated) · ' + item.ref, 'success');
  };
  H['etims-queue-one'] = function (el) { const item = st().integrations.etims.items.find(function (x) { return x.id === el.dataset.id; }); if (!item) return; item.status = 'queued'; item.updated = fmt.dateTime(store.nowIso()); store.save(); app().render(); ui.toast(item.invoiceId + ' queued for eTIMS (simulated).', 'info'); };
  H['etims-queue-drafts'] = function () {
    const items = st().integrations.etims.items.filter(function (i) { return i.status === 'draft'; }); if (!items.length) return;
    items.forEach(function (i) { i.status = 'queued'; i.updated = fmt.dateTime(store.nowIso()); });
    store.log({ actor: 'Grace Atieno', role: 'Accountant', action: 'eTIMS drafts queued', detail: items.map(function (i) { return i.invoiceId; }).join(', ') + ' queued for simulated eTIMS submission', entity: items[0].invoiceId, tag: 'integration' });
    store.save(); app().render(); ui.toast(items.length + ' draft' + (items.length === 1 ? '' : 's') + ' queued.', 'success');
  };
  H['etims-payload'] = function (el) { app().setModal({ type: 'etims-payload', id: el.dataset.id }); };
  H['download-etims-payload'] = function (el) { const item = st().integrations.etims.items.find(function (x) { return x.id === el.dataset.id; }); if (!item) return; const txt = RW.accountant.etimsPayloadText(item); ui.downloadText('etims-placeholder-' + item.invoiceId + '.json', txt); };

  /* ====================================================================== */
  /* CARETAKER — METER READING                                              */
  /* ====================================================================== */
  function meterFor(accountId) { return st().meterAccounts.find(function (a) { return a.id === accountId; }); }
  function meterFlow() { const f = us().flow; if (!f.meter) f.meter = { step: 0, accountId: 'MTR-B206-W', current: '', photo: false, error: null, result: null }; return f.meter; }
  H['meter-start'] = function (el) { us().flow.meter = { step: 1, accountId: el.dataset.id || 'MTR-B206-W', current: '', photo: false, error: null, result: null }; app().go(ctx().persona, 'meter'); };
  H['meter-to-reading'] = function () { const f = meterFlow(); f.step = 1; f.error = null; app().render(); };
  H['meter-back-select'] = function () { const f = meterFlow(); f.step = 0; f.error = null; app().render(); };
  H['meter-cancel'] = function () { us().flow.meter = { step: 0, accountId: 'MTR-B206-W', current: '', photo: false, error: null, result: null }; app().go(ctx().persona, 'caretaker-home'); };
  H['meter-again'] = function () { us().flow.meter = { step: 0, accountId: 'MTR-B206-W', current: '', photo: false, error: null, result: null }; app().render(); };
  H['meter-photo'] = function () { const f = meterFlow(); f.photo = !f.photo; app().render(); };
  H['meter-quick'] = function (el) {
    const f = meterFlow(); const a = meterFor(f.accountId) || st().meterAccounts[0];
    if (el.dataset.kind === 'normal') f.current = String(a.previous + Math.round((a.expectedMin + a.expectedMax) / 2));
    else f.current = String(a.previous + a.expectedMax + (a.meterType === 'water' ? 30 : 95));
    f.error = null; app().render();
  };
  H['meter-submit'] = async function () {
    const f = meterFlow(); const a = meterFor(f.accountId) || st().meterAccounts[0]; const u = calc.unit(a.unitId); const prop = calc.property(a.propertyId);
    const cur = Number(f.current);
    if (f.current === '' || f.current === null || !isFinite(cur) || cur < 0) { f.error = 'Enter the current meter reading as a number before submitting.'; app().render(); ui.toast('Enter a valid meter reading.', 'error'); return; }
    busy('meterSubmit'); f.error = null; app().render(); await sleep(900);
    const now = store.nowIso(); const change = cur - a.previous; const anomaly = change > a.expectedMax || change < 0; const charge = Math.max(0, change) * a.tariff;
    const seq = store.nextSeq(); const readingId = 'RD-' + seq;
    const queued = RW.caretaker.queueSync('Meter reading · ' + (u ? u.label : a.unitId) + ' ' + a.meterType);
    const reading = { id: readingId, accountId: a.id, propertyId: a.propertyId, unitId: a.unitId, meterType: a.meterType, meterNo: a.meterNo, previous: a.previous, current: cur, change: change, expectedMin: a.expectedMin, expectedMax: a.expectedMax, anomaly: anomaly, date: st().meta.demoDate, at: now, reader: 'Peter Kamau', unitLabel: a.unitLabel, charge: charge, tariff: a.tariff, photo: !!f.photo, synced: !queued };
    st().meterReadings.push(reading);
    let alertId = null;
    if (anomaly) {
      alertId = 'ALT-' + (220 + (seq % 700));
      const title = a.meterType === 'water' ? 'Possible leak or meter error — Unit ' + (u ? u.label : a.unitId) : 'Electricity reading anomaly — Unit ' + (u ? u.label : a.unitId);
      const alert = {
        id: alertId, propertyId: a.propertyId, unitId: a.unitId, location: 'Unit ' + (u ? u.label : a.unitId) + ' · ' + (a.meterType === 'water' ? 'Water' : 'Electricity') + ' meter ' + a.meterNo, type: 'leak',
        title: title, reading: (change >= 0 ? '+' : '') + change + ' ' + a.unitLabel + ' vs expected +' + a.expectedMin + ' to +' + a.expectedMax, threshold: 'Expected +' + a.expectedMin + ' to +' + a.expectedMax + ' ' + a.unitLabel,
        status: 'open', sensorId: a.meterNo, since: now, note: '', incident: null,
        timeline: [{ label: 'Manual meter reading submitted', at: now, note: 'Previous ' + a.previous + ' → current ' + cur + ' (' + (change >= 0 ? '+' : '') + change + ')', actor: 'Peter Kamau' }, { label: 'Meter anomaly flagged', at: now, note: 'Possible leak or meter error', actor: 'RentWyse rules' }]
      };
      st().alerts.unshift(alert);
      store.log({ actor: 'Caretaker device', role: 'System', action: 'Meter anomaly flagged', detail: alert.id + ' · ' + title + ' · ' + alert.reading + ' · Unit ' + (u ? u.label : a.unitId) + ' · previous ' + a.previous + ', current ' + cur, entity: alert.id, tag: 'maintenance' });
    }
    store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Meter reading submitted', detail: readingId + ' · ' + prop.name + ' · Unit ' + (u ? u.label : '') + ' · ' + a.meterType + ' meter ' + a.meterNo + ' · previous ' + a.previous + ' → current ' + cur + ' (' + (change >= 0 ? '+' : '') + change + ') · ' + (anomaly ? 'anomaly: ' + alertId : 'within expected range') + ' · utility preview KES ' + fmt.num(charge) + ' · ' + (queued ? 'queued offline' : 'synced'), entity: readingId, tag: 'maintenance' });
    store.save();
    f.result = { readingId: readingId, alertId: alertId, current: cur, change: change, anomaly: anomaly, at: now, photo: !!f.photo, synced: !queued };
    f.step = 2; f.error = null; idle(); app().render();
    if (anomaly) ui.toast('Possible leak or meter error — alert ' + alertId + ' raised for review.', 'warn', 'Meter anomaly flagged');
    else ui.toast('Reading stored · utility charge preview updated.', 'success', 'Reading submitted');
  };

  /* ====================================================================== */
  /* CARETAKER — REPAIRS                                                    */
  /* ====================================================================== */
  function repairDraft() { const f = us().flow; const id = f.caretakerTask; const r = calc.request(id); if (!r) return null; if (!f.repairDraft || f.repairDraft.taskId !== id) f.repairDraft = { taskId: id, assignee: r.contractor || r.assignedTo || 'Peter Kamau (Caretaker)', estimate: r.costEstimate || '', before: !!(r.photos && r.photos.before), after: !!(r.photos && r.photos.after), note: '', error: null }; return f.repairDraft; }
  function applyDraftToRequest(r, d) {
    const est = d.estimate === '' || d.estimate === null || d.estimate === undefined ? 0 : Number(d.estimate);
    r.contractor = d.assignee || r.contractor; r.costEstimate = isFinite(est) && est >= 0 ? est : r.costEstimate; r.photos = { before: !!d.before, after: !!d.after };
  }
  H['open-caretaker-task'] = function (el) { us().flow.caretakerTask = el.dataset.id; us().flow.repairDraft = null; us()._keepTask = true; app().closeAllOverlays(); app().go(ctx().persona, 'caretaker-repairs'); };
  H['ct-back'] = function () { us().flow.caretakerTask = null; us().flow.repairDraft = null; app().render(); window.scrollTo(0, 0); };
  H['ct-photo'] = function (el) { const d = repairDraft(); if (!d) return; d[el.dataset.kind] = !d[el.dataset.kind]; app().render(); };
  H['ct-accept'] = function () {
    const r = calc.request(us().flow.caretakerTask); const d = repairDraft(); if (!r || !d) return;
    if (r.status !== 'Submitted') { ui.toast('This task has already been accepted.', 'info'); return; }
    const now = store.nowIso(); r.status = 'Assigned'; r.assignedTo = 'Peter Kamau'; applyDraftToRequest(r, d); r.updatedAt = now;
    r.timeline.push({ label: 'Assigned', at: now, note: 'Accepted by Peter Kamau · assigned to ' + (r.contractor || 'Peter Kamau (Caretaker)'), actor: 'Peter Kamau' });
    RW.caretaker.queueSync('Repair ' + r.id + ' accepted'); store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Repair assignment accepted', detail: r.id + ' · ' + r.title + ' · ' + unitText(r.unitId) + ' · assigned to ' + (r.contractor || 'Peter Kamau'), entity: r.id, tag: 'maintenance' });
    store.save(); d.error = null; app().render(); ui.toast('Assignment accepted — ' + r.id + ' is now Assigned.', 'success');
  };
  H['ct-save'] = function () {
    const r = calc.request(us().flow.caretakerTask); const d = repairDraft(); if (!r || !d) return;
    const est = d.estimate === '' ? 0 : Number(d.estimate);
    if (!d.assignee) { d.error = 'Choose a contractor or internal staff member first.'; app().render(); return; }
    if (!isFinite(est) || est < 0) { d.error = 'Enter a valid cost estimate (KES 0 or more).'; app().render(); return; }
    const now = store.nowIso(); applyDraftToRequest(r, d); if (r.status === 'Submitted') { r.assignedTo = 'Peter Kamau'; r.status = 'Assigned'; }
    if ((d.note || '').trim()) { const note = d.note.trim(); r.comments.push({ author: 'Peter Kamau', role: 'Caretaker', at: now, text: note }); r.timeline.push({ label: 'Update added', at: now, note: note.slice(0, 100), actor: 'Peter Kamau' }); d.note = ''; }
    r.updatedAt = now; d.error = null; RW.caretaker.queueSync('Repair update ' + r.id);
    store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Repair task updated', detail: r.id + ' · ' + r.title + ' · contractor ' + r.contractor + ' · estimate KES ' + fmt.num(r.costEstimate) + ' · status ' + r.status, entity: r.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast('Task update saved and visible to the manager and tenant.', 'success');
  };
  H['ct-start'] = function () {
    const r = calc.request(us().flow.caretakerTask); const d = repairDraft(); if (!r || !d) return;
    const est = d.estimate === '' ? 0 : Number(d.estimate);
    if (!d.assignee) { d.error = 'Choose a contractor or internal staff member first.'; app().render(); return; }
    if (!isFinite(est) || est < 0) { d.error = 'Enter a valid cost estimate (KES 0 or more).'; app().render(); return; }
    if (est > st().meta.approvalThreshold && r.ownerApproval !== 'approved') { d.error = 'Estimate of ' + fmt.kes(est) + ' is above the KES ' + fmt.num(st().meta.approvalThreshold) + ' threshold. Request and obtain owner/committee approval before starting work.'; app().render(); ui.toast('Owner approval is required before work starts.', 'error'); return; }
    const now = store.nowIso(); applyDraftToRequest(r, d); r.status = 'In progress'; r.updatedAt = now;
    r.timeline.push({ label: 'In progress', at: now, note: 'Work started by ' + r.contractor, actor: 'Peter Kamau' });
    d.error = null; RW.caretaker.queueSync('Repair ' + r.id + ' started'); store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Repair work started', detail: r.id + ' · ' + r.title + ' · ' + r.contractor + ' · estimate KES ' + fmt.num(est), entity: r.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast('Task moved to In progress. The tenant can see the update.', 'success');
  };
  H['ct-request-approval'] = function () {
    const r = calc.request(us().flow.caretakerTask); const d = repairDraft(); if (!r || !d) return;
    const est = d.estimate === '' ? 0 : Number(d.estimate);
    if (!isFinite(est) || est <= st().meta.approvalThreshold) { d.error = 'Estimate of ' + fmt.kes(isFinite(est) ? est : 0) + ' is within the KES ' + fmt.num(st().meta.approvalThreshold) + ' limit — owner approval is not required.'; app().render(); return; }
    if (r.ownerApproval === 'approved') { d.error = 'This cost has already been approved by the owner.'; app().render(); return; }
    const now = store.nowIso(); applyDraftToRequest(r, d); r.ownerApproval = 'pending'; r.status = 'Awaiting approval'; r.updatedAt = now;
    r.timeline.push({ label: 'Submitted for owner approval', at: now, note: 'Estimate KES ' + fmt.num(est) + ' from ' + r.contractor, actor: 'Peter Kamau' });
    d.error = null; RW.caretaker.queueSync('Approval requested ' + r.id);
    store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Maintenance submitted for owner approval', detail: r.id + ' · ' + unitText(r.unitId) + ' · ' + r.title + ' · KES ' + fmt.num(est) + ' · above KES ' + fmt.num(st().meta.approvalThreshold) + ' threshold', entity: r.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast('Requested owner approval for ' + fmt.kes(est) + '.', 'success', 'Approval requested');
  };
  H['ct-complete'] = function () {
    const r = calc.request(us().flow.caretakerTask); const d = repairDraft(); if (!r || !d) return;
    const est = d.estimate === '' ? 0 : Number(d.estimate);
    if (!d.assignee) { d.error = 'Choose a contractor or internal staff member first.'; app().render(); return; }
    if (!isFinite(est) || est < 0) { d.error = 'Enter a valid cost estimate before completing the task.'; app().render(); return; }
    if (est > st().meta.approvalThreshold && r.ownerApproval !== 'approved') { d.error = 'Estimate of ' + fmt.kes(est) + ' is above the KES ' + fmt.num(st().meta.approvalThreshold) + ' threshold. Owner/committee approval must be recorded before completion.'; app().render(); ui.toast('Approval is still required before completion.', 'error'); return; }
    if (!d.after) { d.error = 'Attach an after photo placeholder before marking the work completed.'; app().render(); ui.toast('After photo evidence is required to close the task.', 'error'); return; }
    const now = store.nowIso(); applyDraftToRequest(r, d); r.status = 'Resolved'; r.resolvedAt = now; r.updatedAt = now; r.costActual = est;
    if ((d.note || '').trim()) { r.comments.push({ author: 'Peter Kamau', role: 'Caretaker', at: now, text: d.note.trim() }); d.note = ''; }
    r.timeline.push({ label: 'Resolved', at: now, note: 'Work completed by ' + r.contractor + ' · after photo attached · final cost KES ' + fmt.num(est), actor: 'Peter Kamau' });
    d.error = null; RW.caretaker.queueSync('Repair ' + r.id + ' completed');
    store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Repair resolved', detail: r.id + ' · ' + r.title + ' · ' + unitText(r.unitId) + ' · final cost KES ' + fmt.num(est) + ' · tenant notified (simulated) and can rate the resolution', entity: r.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast('Task completed — tenant notified and can now rate the resolution.', 'success', 'Repair closed');
  };

  /* ====================================================================== */
  /* CARETAKER — SENSORS, ALERTS, NOTICES, SYNC                             */
  /* ====================================================================== */
  H['refresh-sensors'] = async function () {
    busy('sensorRefresh'); app().render();
    try {
      const reads = await Promise.all(st().sensors.map(function (s) { return RW.mockSensors.read({ propertyId: s.propertyId, sensorId: s.id }, { delay: 750 }).then(function (res) { return res.reading; }).catch(function () { return null; }); }));
      const now = store.nowIso(); reads.forEach(function (rd) { if (!rd) return; const s = st().sensors.find(function (x) { return x.id === rd.sensorId; }); if (s) { s.value = rd.value; s.status = rd.status; s.updatedAt = rd.readAt; } });
      us().flow.sensorUpdatedAt = fmt.time(now); store.log({ actor: 'Sensor gateway (simulated)', role: 'Integration', action: 'Sensor readings refreshed', detail: 'Kilimani Heights · noise, air quality, tank level and pump temperature read from synthetic sensors', entity: 'SEN-KIL', tag: 'maintenance' });
      store.save(); idle(); app().render(); ui.toast('Sensor readings refreshed locally (synthetic sensors).', 'success');
    } catch (err) { idle(); app().render(); ui.toast('Sensor gateway unavailable (simulated).', 'error'); }
  };
  H['ack-alert'] = async function (el) {
    const a = st().alerts.find(function (x) { return x.id === el.dataset.id; }); if (!a) return;
    if (a.status !== 'active' && a.status !== 'open') { ui.toast('This alert is already acknowledged.', 'info'); return; }
    busy('ack-' + a.id); app().render(); await sleep(650);
    const now = store.nowIso(); a.status = 'acknowledged'; a.timeline.push({ label: 'Alert acknowledged', at: now, note: 'Acknowledged by Peter Kamau · assessing incident and next action', actor: 'Peter Kamau' });
    RW.caretaker.queueSync('Alert acknowledged · ' + a.id);
    store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Sensor alert acknowledged', detail: a.id + ' · ' + a.title + ' · ' + a.location + ' · ' + a.reading, entity: a.id, tag: 'maintenance' });
    store.save(); idle(); app().render(); ui.toast(a.id + ' acknowledged. Create an incident to escalate with a note.', 'success');
  };
  H['open-escalate-alert'] = function (el) { us().flow.escalateAlert = { id: el.dataset.id, note: '', error: null }; app().setModal({ type: 'escalate-alert' }); };
  H['confirm-escalate-alert'] = async function () {
    const f = us().flow.escalateAlert; const a = st().alerts.find(function (x) { return x.id === f.id; }); const box = document.getElementById('escalateNote'); if (box) f.note = box.value;
    const note = (f.note || '').trim(); const errEl = document.getElementById('escalateError');
    if (note.length < 5) { f.error = 'Add a short incident note describing what you observed and what action was taken.'; if (errEl) { errEl.textContent = f.error; errEl.style.display = 'block'; } if (box) box.focus(); return; }
    if (!a) return;
    busy('escalateAlert'); app().renderOverlays(false); await sleep(950);
    const now = store.nowIso(); const seq = store.nextSeq(); const ref = 'INC-2026-' + String(1000 + (seq - 5000)).padStart(4, '0');
    if (a.status === 'active' || a.status === 'open') a.timeline.push({ label: 'Alert acknowledged', at: now, note: 'Acknowledged as part of incident escalation', actor: 'Peter Kamau' });
    a.status = 'escalated'; a.note = note;
    a.incident = { ref: ref, title: a.type === 'noise' ? 'Noise complaint — ' + a.location : a.type === 'air' ? 'Air-quality incident — ' + a.location : 'Leak / meter incident — ' + a.location, createdAt: now, raisedBy: 'Peter Kamau', escalatedTo: 'Ruth Njeri (Property manager)', note: note };
    a.timeline.push({ label: 'Incident created & escalated', at: now, note: note, actor: 'Peter Kamau → Ruth Njeri' });
    RW.caretaker.queueSync('Incident escalated · ' + ref);
    store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Incident created and escalated to manager', detail: ref + ' · ' + a.id + ' · ' + a.title + ' · ' + a.location + ' · escalated to Ruth Njeri (Property manager) · note: ' + note, entity: ref, tag: 'maintenance' });
    store.save(); idle(); us().modal = null; us().flow.escalateAlert = null; app().render(); ui.toast('Incident ' + ref + ' created and escalated to Ruth Njeri.', 'success', 'Incident escalated');
  };
  H['post-notice'] = function (el) {
    const n = st().caretakerNotices.find(function (x) { return x.id === el.dataset.id; }); if (!n || n.status === 'Posted') return;
    const now = store.nowIso(); n.status = 'Posted'; n.postedAt = now; RW.caretaker.queueSync('Notice posted · ' + n.title);
    store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: 'Notice posted on noticeboard', detail: n.title + ' · ' + n.audience + ' · ' + (RW.calc.property(n.propertyId) || {}).name, entity: n.id, tag: 'notices' });
    store.save(); app().render(); ui.toast('"' + n.title + '" marked as posted.', 'success');
  };
  H['sync-now'] = async function () {
    busy('syncNow'); app().render(); await sleep(950);
    const sy = st().caretakerSync; const count = sy.pending.length; sy.pending = []; sy.lastSync = store.nowIso(); sy.lastMessage = 'All changes synced';
    store.log({ actor: 'Caretaker device', role: 'System', action: 'Caretaker device synced', detail: count + ' queued change' + (count === 1 ? '' : 's') + ' synced · meter readings, repairs and alerts up to date', entity: 'SYNC-PK-0302', tag: 'integration' });
    store.save(); idle(); app().render(); ui.toast(count ? count + ' queued change' + (count === 1 ? '' : 's') + ' synced.' : 'Everything was already in sync.', 'success', 'Sync complete');
  };

  /* ====================================================================== */
  /* ESTATE — BUDGET, APPROVALS, SERVICE                                    */
  /* ====================================================================== */
  H['estate-save-budget'] = function () {
    const inputs = Array.prototype.slice.call(document.querySelectorAll('#estateBudgetTable .budget-input')); let invalid = false;
    inputs.forEach(function (inp) { const v = Number(inp.value); if (!isFinite(v) || v < 0) invalid = true; });
    if (invalid) { ui.toast('Budget figures must be zero or positive numbers.', 'error'); return; }
    const before = calc.estateBudgetTotals().budget; const changes = [];
    inputs.forEach(function (inp) { const b = st().estate.budget.find(function (x) { return x.id === inp.dataset.budgetLine; }); if (b) { const v = Math.round(Number(inp.value)); if (b.budget !== v) changes.push(b.line + ' ' + fmt.num(b.budget) + ' → ' + fmt.num(v)); b.budget = v; } });
    const after = calc.estateBudgetTotals();
    store.log({ actor: 'Esther Wambui', role: 'Estate committee', action: 'Annual budget updated', detail: changes.length ? changes.join('; ') + ' · new total KES ' + fmt.num(after.budget) + ' · variance KES ' + fmt.num(after.variance) + ' (' + after.variancePct.toFixed(1) + '% ' + (after.variance >= 0 ? 'under' : 'over') + ')' : 'Budget saved with no changes · total KES ' + fmt.num(after.budget), entity: 'BUD-2026', tag: 'access' });
    store.save(); app().render(); ui.toast(changes.length ? 'Budget updated · variance recalculated.' : 'Budget saved (no changes).', 'success');
  };
  function estateSpendFlow() { const f = us().flow; if (!f.estateSpend) f.estateSpend = { lineId: 'B01', amount: '', desc: '', error: null }; return f.estateSpend; }
  H['open-estate-spend'] = function (el) { us().flow.estateSpend = { lineId: el.dataset.line || 'B01', amount: '', desc: '', error: null }; app().setModal({ type: 'estate-spend' }); };
  H['estate-spend-save'] = async function () {
    const f = estateSpendFlow(); const b = st().estate.budget.find(function (x) { return x.id === f.lineId; }); const amount = Math.round(Number(f.amount)); const desc = (f.desc || '').trim();
    if (!b) { f.error = 'Choose a budget line.'; app().renderOverlays(false); return; }
    if (!isFinite(amount) || amount <= 0) { f.error = 'Enter an amount greater than zero.'; app().renderOverlays(false); return; }
    if (desc.length < 3) { f.error = 'Add a short description for the actual spending.'; app().renderOverlays(false); return; }
    busy('estateSpend'); app().renderOverlays(false); await sleep(800);
    const now = store.nowIso(); b.actual += amount; const fund = st().estate.funds.service; fund.balance = Math.max(0, fund.balance - amount); fund.txns.unshift({ date: st().meta.demoDate, desc: desc + ' — ' + b.line, amount: -amount, ref: 'EXP-2026-03' + String(store.nextSeq() % 100).padStart(2, '0') });
    store.log({ actor: 'Esther Wambui', role: 'Estate committee', action: 'Actual spending recorded', detail: b.line + ' · ' + desc + ' · KES ' + fmt.num(amount) + ' · actual YTD now KES ' + fmt.num(b.actual) + ' · service-charge fund reduced', entity: 'EXP-2026-0302', tag: 'access' });
    store.save(); idle(); us().modal = null; us().flow.estateSpend = null; app().render(); ui.toast(fmt.kes(amount) + ' recorded against ' + b.line + '.', 'success', 'Actual spending recorded');
  };
  function estateCostFlow() { const f = us().flow; if (!f.estateCost) f.estateCost = { lineItem: 'Generator & fuel', title: '', amount: '', contractor: '', description: '', error: null }; return f.estateCost; }
  H['estate-cost-example'] = function () { us().flow.estateCost = { lineItem: 'Generator & fuel', title: 'Generator overhaul (250 kVA)', amount: '186000', contractor: 'PowerGen Services', description: 'Top-end overhaul and coolant system flush after 5,000 running hours. Two comparable quotes obtained; deferral risks an unplanned outage during the AGM.', error: null }; app().render(); };
  H['estate-cost-submit'] = function () {
    const f = estateCostFlow(); const amount = Math.round(Number(f.amount)); const limit = st().estate.approvalLimit;
    if (!f.title || f.title.trim().length < 5) { f.error = 'Enter a short title for the cost.'; app().render(); return; }
    if (!isFinite(amount) || amount <= 0) { f.error = 'Enter a valid amount in KES.'; app().render(); return; }
    if (amount <= limit) { f.error = fmt.kes(amount) + ' is within the Estate Manager’s ' + fmt.kes(limit) + ' approval limit. Record it as actual spending instead, or enter an amount above ' + fmt.kes(limit) + ' to route it to the committee.'; app().render(); ui.toast('Costs at or below ' + fmt.kes(limit) + ' do not need committee approval.', 'warn'); return; }
    if (!f.contractor || f.contractor.trim().length < 2) { f.error = 'Enter the contractor or supplier.'; app().render(); return; }
    if (!f.description || f.description.trim().length < 10) { f.error = 'Add a scope and justification (at least 10 characters) so the committee can decide.'; app().render(); return; }
    const seq = store.nextSeq(); const eState = st().estate; const id = 'APR-2026-' + String(17 + eState.approvals.filter(function (a) { return a.id.indexOf('APR-2026-') === 0; }).length).padStart(3, '0');
    const approval = { id: id, title: f.title.trim(), lineItem: f.lineItem, amount: amount, contractor: f.contractor.trim(), submittedBy: 'Estate manager', submittedAt: st().meta.demoDate, description: f.description.trim(), status: 'pending', decision: null };
    eState.approvals.unshift(approval);
    store.log({ actor: 'Esther Wambui', role: 'Estate committee', action: 'Cost submitted for committee approval', detail: id + ' · ' + approval.title + ' · ' + approval.lineItem + ' · KES ' + fmt.num(amount) + ' · ' + approval.contractor + ' · above KES ' + fmt.num(limit) + ' limit', entity: id, tag: 'access' });
    store.save(); us().flow.estateCost = null; app().go('estate', 'estate-approvals'); ui.toast(id + ' submitted to the committee for KES ' + fmt.num(amount) + '.', 'success', 'Cost submitted for approval');
  };
  H['open-estate-decision'] = function (el) { us().flow.estateDecision = { id: el.dataset.id, decision: el.dataset.decision, note: '', error: null }; app().setModal({ type: 'estate-decision' }); };
  H['estate-decision-confirm'] = async function () {
    const f = us().flow.estateDecision; const a = st().estate.approvals.find(function (x) { return x.id === f.id; }); const noteEl = document.getElementById('ed-note'); if (noteEl) f.note = noteEl.value;
    const note = (f.note || '').trim(); const approve = f.decision === 'approved';
    if (!a) return;
    if (!approve && note.length < 4) { f.error = 'A rejection note is required so the manager and committee understand why.'; app().renderOverlays(false); return; }
    busy('estateDecision'); app().renderOverlays(false); await sleep(950);
    const now = store.nowIso(); const eState = st().estate;
    a.status = approve ? 'approved' : 'rejected';
    a.decision = { reviewer: 'Esther Wambui', role: 'Committee member', date: st().meta.demoDate, note: note || 'Approved as submitted. Two comparable quotes reviewed by the committee.' };
    if (approve) {
      const b = eState.budget.find(function (x) { return x.line === a.lineItem; }); if (b) b.actual += a.amount;
      const fund = eState.funds.service; fund.balance = Math.max(0, fund.balance - a.amount); fund.txns.unshift({ date: st().meta.demoDate, desc: 'Approved: ' + a.title, amount: -a.amount, ref: a.id });
    }
    store.log({ actor: 'Esther Wambui', role: 'Committee member', action: approve ? 'Committee approval approved' : 'Committee approval rejected', detail: a.id + ' · ' + a.title + ' · ' + a.lineItem + ' · KES ' + fmt.num(a.amount) + ' · reviewer Esther Wambui (Committee member) · ' + fmt.date(st().meta.demoDate) + ' · note: ' + a.decision.note + (approve ? ' · actual spending and service-charge fund updated' : ' · no ledger change'), entity: a.id, tag: 'access' });
    store.save(); idle(); us().modal = null; us().flow.estateDecision = null; app().render(); ui.toast(approve ? a.title + ' approved · ' + fmt.kes(a.amount) + ' added to actual spending.' : a.title + ' rejected · decision recorded.', approve ? 'success' : 'info', 'Committee decision recorded');
  };
  H['go-estate-service'] = function (el) { us().tabs.estateService = el.dataset.tab || 'defects'; if (el.dataset.focus) RW._pendingScroll = el.dataset.focus; app().go('estate', 'estate-service'); };
  H['go-estate-budget-focus'] = function () { RW._pendingScroll = 'submit-cost'; app().go('estate', 'estate-budget'); };
  function estateDefectFlow() { const f = us().flow; if (!f.estateDefect) f.estateDefect = { title: '', category: 'Drainage', location: '', priority: 'Medium', description: '', photo: false, error: null }; return f.estateDefect; }
  H['estate-defect-photo'] = function () { const f = estateDefectFlow(); f.photo = !f.photo; app().render(); };
  H['estate-defect-clear'] = function () { us().flow.estateDefect = null; app().render(); };
  H['estate-defect-submit'] = function () {
    const f = estateDefectFlow();
    if ((f.title || '').trim().length < 5) { f.error = 'Enter a short issue title (at least 5 characters).'; app().render(); return; }
    if ((f.location || '').trim().length < 3) { f.error = 'Enter where the issue is on the estate.'; app().render(); return; }
    if ((f.description || '').trim().length < 10) { f.error = 'Describe the issue in at least 10 characters.'; app().render(); return; }
    const now = store.nowIso(); const seq = store.nextSeq(); const eState = st().estate;
    const d = { id: 'DEF-2026-' + String(37 + eState.defects.length).padStart(3, '0'), title: f.title.trim(), location: f.location.trim(), category: f.category || 'Other', priority: f.priority || 'Medium', status: 'Open', reportedAt: st().meta.demoDate, assignee: null, photo: !!f.photo };
    eState.defects.unshift(d);
    store.log({ actor: 'Esther Wambui', role: 'Estate committee', action: 'Common-area issue logged', detail: d.id + ' · ' + d.title + ' · ' + d.location + ' · ' + d.category + ' · ' + d.priority + ' priority' + (d.photo ? ' · photo placeholder attached' : ''), entity: d.id, tag: 'maintenance' });
    store.save(); us().flow.estateDefect = null; app().render(); ui.toast(d.id + ' logged and added to the defects register.', 'success');
  };
  H['estate-assign-defect'] = function (el) {
    const d = st().estate.defects.find(function (x) { return x.id === el.dataset.id; }); const sel = document.getElementById('assign-' + el.dataset.id); const who = sel ? sel.value : '';
    if (!d) return;
    if (!who) { ui.toast('Choose a caretaker or contractor first.', 'warn'); if (sel) sel.focus(); return; }
    d.assignee = who; if (d.status === 'Open') d.status = 'Scheduled';
    store.log({ actor: 'Esther Wambui', role: 'Estate committee', action: 'Estate defect assigned', detail: d.id + ' · ' + d.title + ' → ' + who + ' · status ' + d.status, entity: d.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast(d.id + ' assigned to ' + who + '.', 'success');
  };
  H['estate-resolve-defect'] = function (el) {
    const d = st().estate.defects.find(function (x) { return x.id === el.dataset.id; }); if (!d) return;
    d.status = 'Resolved'; d.resolvedAt = store.nowIso();
    store.log({ actor: 'Esther Wambui', role: 'Estate committee', action: 'Estate defect resolved', detail: d.id + ' · ' + d.title + ' · ' + d.location + ' · assignee ' + (d.assignee || '—'), entity: d.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast(d.id + ' marked resolved.', 'success');
  };
  H['estate-job-complete'] = function (el) {
    const j = st().estate.jobs.find(function (x) { return x.id === el.dataset.id; }); if (!j || j.status === 'Completed') return;
    j.status = 'Completed'; j.completedAt = store.nowIso();
    store.log({ actor: 'Esther Wambui', role: 'Estate committee', action: 'Scheduled estate job completed', detail: j.id + ' · ' + j.title + ' · ' + j.contractor + ' · due ' + fmt.date(j.due), entity: j.id, tag: 'maintenance' });
    store.save(); app().render(); ui.toast(j.title + ' marked completed.', 'success');
  };
  function estateLevyFlow() { const f = us().flow; if (!f.estateLevy) f.estateLevy = { purpose: '', perHouse: '', due: '2026-03-31', error: null }; return f.estateLevy; }
  H['estate-levy-example'] = function () { us().flow.estateLevy = { purpose: 'One-time levy — borehole pump replacement', perHouse: '2500', due: '2026-03-31', error: null }; app().render(); };
  H['estate-levy-submit'] = function () {
    const f = estateLevyFlow(); const per = Math.round(Number(f.perHouse)); const houses = st().estate.houses;
    if ((f.purpose || '').trim().length < 5) { f.error = 'Enter the purpose of the levy.'; app().render(); return; }
    if (!isFinite(per) || per <= 0) { f.error = 'Enter an amount per house greater than zero.'; app().render(); return; }
    if (!f.due) { f.error = 'Choose a payment due date.'; app().render(); return; }
    const eState = st().estate; const id = 'LV-2026-0' + (eState.levies.length + 1); const raised = per * houses;
    eState.levies.unshift({ id: id, purpose: f.purpose.trim(), perHouse: per, raised: raised, collected: 0, due: f.due, issued: st().meta.demoDate, status: 'Active' });
    store.log({ actor: 'Esther Wambui', role: 'Estate committee', action: 'One-time levy issued', detail: id + ' · ' + f.purpose.trim() + ' · KES ' + fmt.num(per) + ' per house × ' + houses + ' houses = KES ' + fmt.num(raised) + ' raised · due ' + fmt.date(f.due), entity: id, tag: 'access' });
    store.save(); us().flow.estateLevy = null; app().render(); ui.toast(id + ' issued · ' + fmt.kes(raised) + ' raised across ' + houses + ' houses.', 'success', 'One-time levy issued');
  };
  function estateNoticeFlow() { const f = us().flow; if (!f.estateNotice) f.estateNotice = { template: 'Custom', title: '', message: '', error: null }; return f.estateNotice; }
  const ESTATE_NOTICE_PRESETS = {
    'AGM notice': { title: 'Annual general meeting — 21 March 2026', message: 'Dear Homeowner,\n\nThe annual general meeting of Mwangaza Court Estate will be held on Saturday 21 March 2026 at 10:00am at the estate pavilion.\n\nAgenda: service-charge collection, budget performance, sinking-fund position, pending capital works and election of two committee members.\n\nPlease carry your homeowner reference. A copy of the meeting report is available from the estate office.\n\nEstate committee' },
    'Water interruption': { title: 'Water interruption — Thursday 5 March', message: 'Dear Homeowner,\n\nWater supply will be interrupted on Thursday 5 March 2026 from 08:00 to 14:00 to allow tank cleaning and pump checks.\n\nPlease store enough water for the morning. The water fund will credit any verified supply loss after the exercise.\n\nEstate management' },
    'Levy notice': { title: 'One-time levy — borehole pump replacement', message: 'Dear Homeowner,\n\nThe committee has approved a one-time levy of KES 2,500 per house towards the borehole pump replacement. The levy is due by 31 March 2026 and can be paid using your house reference.\n\nA breakdown is available in the owner statement portal.\n\nEstate committee' },
    'Custom': { title: '', message: '' }
  };
  H['open-estate-notice'] = function () {
    const f = estateNoticeFlow();
    if ((f.title || '').trim().length < 5) { f.error = 'Add a notice title (at least 5 characters).'; app().render(); return; }
    if ((f.message || '').trim().length < 20) { f.error = 'Write a notice message of at least 20 characters.'; app().render(); return; }
    f.error = null; app().setModal({ type: 'estate-notice' });
  };
  H['estate-notice-clear'] = function () { us().flow.estateNotice = { template: 'Custom', title: '', message: '', error: null }; app().render(); };
  H['estate-notice-confirm'] = async function () {
    const f = estateNoticeFlow(); const cb = document.getElementById('estateNoticeConfirm'); const errEl = document.getElementById('estateNoticeError');
    if (!(cb && cb.checked)) { if (errEl) { errEl.textContent = 'Tick the confirmation box to approve this notice.'; errEl.style.display = 'block'; } return; }
    busy('estateNotice'); app().renderOverlays(false); await sleep(1000);
    const now = store.nowIso(); const eState = st().estate; const id = 'EN-2026-0' + (4 + eState.notices.filter(function (n) { return n.id.indexOf('EN-2026-') === 0; }).length + 1);
    const n = { id: id, title: f.title.trim(), audience: 'All 96 houses', sentAt: st().meta.demoDate, channel: 'SMS + email + notice board (simulated)', status: 'Simulated delivery complete', body: f.message.trim(), template: f.template };
    eState.notices.unshift(n);
    store.log({ actor: 'Esther Wambui', role: 'Committee member', action: 'Estate-wide notice approved (simulated delivery)', detail: id + ' · ' + n.title + ' · audience all 96 houses · channel SMS + email + notice board · Template for review approved by Esther Wambui · simulated only', entity: id, tag: 'notices' });
    store.save(); idle(); us().modal = null; us().flow.estateNotice = { template: 'Custom', title: '', message: '', error: null }; app().render(); ui.toast('Simulated delivery queued for all 96 houses.', 'success', 'Estate notice ' + id + ' approved');
  };
  H['open-estate-statement'] = function () { app().setModal({ type: 'estate-statement' }); };
  H['open-estate-meeting-report'] = function () { app().setModal({ type: 'estate-meeting' }); };
  H['download-estate-statement'] = function () {
    const lines = [{ text: 'HOUSE OWNER STATEMENT (SYNTHETIC DEMO)', bold: true, size: 15, gap: 22 }, { text: 'Mwangaza Court Estate · MC-014 · February 2026', bold: true, gap: 5 }, { text: 'Synthetic owner · Estate statement EST-2026-02-MC014', gap: 20 },
      { text: 'Monthly service charge: KES 6,800', gap: 15 }, { text: 'Water consumption (sub-meter): KES 2,450', gap: 15 }, { text: 'Sinking-fund contribution: KES 2,500', gap: 15 }, { text: 'One-time levy — perimeter wall repair: KES 4,500', gap: 15 },
      { text: 'Total charges for February: KES 16,250', bold: true, gap: 15 }, { text: 'Payments received (2): -KES 14,800', gap: 15 }, { text: 'Opening balance: KES 1,840', gap: 15 }, { text: 'Closing balance due: KES 3,290', bold: true, gap: 22 },
      { text: 'Estate funds are held in the estate collection account. RentWyse is a record, not a payment instruction. Synthetic demo statement.', size: 9, bold: true }];
    ui.downloadPdf('mwangaza-court-owner-statement-MC014-2026-02.pdf', 'HOUSE OWNER STATEMENT (SYNTHETIC DEMO)', lines);
  };
  H['download-estate-meeting'] = function () {
    const eState = st().estate; const t = calc.estateBudgetTotals(); const pending = calc.estatePendingApprovals();
    const lines = [{ text: 'ESTATE MANAGEMENT MEETING REPORT (SYNTHETIC DEMO)', bold: true, size: 15, gap: 22 }, { text: 'Mwangaza Court Estate · February 2026 · EMR-2026-02', bold: true, gap: 20 },
      { text: 'Service-charge collection rate: ' + eState.collectionRate.toFixed(1) + '% (target 95%)', gap: 15 }, { text: 'Annual budget: KES ' + fmt.num(t.budget) + ' · Actual YTD: KES ' + fmt.num(t.actual) + ' · Variance: KES ' + fmt.num(t.variance) + ' (' + Math.abs(t.variancePct).toFixed(1) + '% under)', gap: 15 },
      { text: 'Cost per house per month: KES ' + fmt.num(Math.round(t.perHouseMonth)), gap: 15 }, { text: 'Sinking-fund balance: KES ' + fmt.num(eState.funds.sinking.balance) + ' · ' + (eState.funds.sinking.balance / 247600).toFixed(1) + ' months cover · target KES ' + fmt.num(eState.funds.sinking.target), gap: 15 },
      { text: 'Service-charge fund: KES ' + fmt.num(eState.funds.service.balance) + ' · Water fund: KES ' + fmt.num(eState.funds.water.balance), gap: 15 },
      { text: 'Open defects & common repairs: ' + eState.defects.filter(function (d) { return d.status !== 'Resolved'; }).length + ' · scheduled jobs: ' + eState.jobs.length, gap: 15 },
      { text: 'Committee approvals pending: ' + pending.length + ' · value KES ' + fmt.num(pending.reduce(function (s, a) { return s + a.amount; }, 0)), gap: 15 }, { text: 'Leak alerts from meter readings: ' + calc.openLeakAlerts().length + ' open', gap: 20 },
      { text: 'MATTERS FOR THE COMMITTEE', bold: true, gap: 15 }, { text: '1. Approve or reject pending costs above KES 150,000.', gap: 15 }, { text: '2. Note the lift maintenance line running over budget.', gap: 15 }, { text: '3. Review water-meter anomalies before the next water-fund billing run.', gap: 15 }, { text: '4. Confirm the 21 March 2026 AGM notice and levy position.', gap: 15 }, { text: '5. Approve this report for circulation.', gap: 22 },
      { text: 'Synthetic draft report. A named committee reviewer should approve the final version before circulation.', size: 9, bold: true }];
    ui.downloadPdf('mwangaza-court-meeting-report-2026-02.pdf', 'ESTATE MANAGEMENT MEETING REPORT', lines);
  };
  H['export-estate-levies'] = function () {
    const rows = [['Levy', 'Purpose', 'Per house (KES)', 'Raised (KES)', 'Collected (KES)', 'Issued', 'Due', 'Status']].concat(st().estate.levies.map(function (l) { return [l.id, l.purpose, l.perHouse, l.raised, l.collected, l.issued, l.due, l.status]; }));
    ui.downloadCsv('mwangaza-court-levies.csv', rows);
  };

  /* ====================================================================== */
  /* FORMS — QUOTE & WALKTHROUGH                                            */
  /* ====================================================================== */
  function showFormError(form, msg) {
    form.querySelectorAll('.form-error').forEach(function (x) { x.remove(); });
    const div = document.createElement('div'); div.className = 'form-error'; div.setAttribute('role', 'alert'); div.textContent = msg;
    const grid = form.querySelector('.form-grid') || form.firstChild; form.insertBefore(div, grid);
    div.scrollIntoView({ behavior: RW.app.REDUCED ? 'auto' : 'smooth', block: 'center' });
  }
  function submitQuoteForm(form) {
    const fd = new FormData(form);
    const units = parseInt(fd.get('units'), 10), properties = parseInt(fd.get('properties'), 10);
    if (!isFinite(units) || units < 1) { showFormError(form, 'Enter the number of units (at least 1).'); return; }
    if (!isFinite(properties) || properties < 1) { showFormError(form, 'Enter the number of properties (at least 1).'); return; }
    busy('quote');
    const btn = form.querySelector('button[type="submit"]'); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Preparing demo quote request…</span>'; }
    const tenure = fd.get('tenure'), current = fd.get('current'), rentCollection = fd.get('rentCollection') === 'yes', estateMgmt = fd.get('estateManagement') === 'yes';
    const managerUsers = parseInt(fd.get('managerUsers'), 10) || 0, caretakerUsers = parseInt(fd.get('caretakerUsers'), 10) || 0;
    const integrations = fd.getAll('integrations');
    setTimeout(function () {
      const s = st(); const ref = 'RW-Q-2026-' + String(141 + s.quoteRequests.length).padStart(4, '0');
      const plan = RW.public.planFor(units);
      const summary = units + ' units across ' + properties + ' propert' + (properties === 1 ? 'y' : 'ies') + ' · ' + tenure + ' tenure · ' + plan.plan + ' · ' + (rentCollection ? 'rent collection included' : 'rent collection not included') + ' · ' + (estateMgmt ? 'estate service-charge management included' : 'estate management not included') + ' · ' + managerUsers + ' manager user' + (managerUsers === 1 ? '' : 's') + ', ' + caretakerUsers + ' caretaker user' + (caretakerUsers === 1 ? '' : 's') + ' · integrations: ' + (integrations.join(', ') || 'none selected') + ' · current setup: ' + current + (fd.get('notes') ? ' · notes: ' + String(fd.get('notes')).slice(0, 160) : '');
      s.quoteRequests.push({ ref: ref, units: units, properties: properties, tenure: tenure, summary: summary, at: store.nowIso() });
      store.log({ actor: 'Prospective customer', role: 'Public quote request', action: 'Negotiated quote request prepared (demo)', detail: ref + ' · ' + summary + (plan.negotiated ? ' · 51+ units: negotiated quote path (not automatic checkout)' : ''), entity: ref, tag: 'notices' });
      store.save(); idle(); us().flow.quoteSubmitted = { ref: ref, summary: summary }; app().render();
      setTimeout(function () { app().scrollToId('quote-form'); }, 50);
      ui.toast('Quote request ' + ref + ' prepared locally — nothing was sent.', 'success', 'Demo quote request saved');
    }, 950);
  }
  function submitWalkthroughForm(form) {
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim(), org = String(fd.get('organisation') || '').trim(), role = String(fd.get('role') || '').trim(), email = String(fd.get('email') || '').trim(), units = String(fd.get('units') || '').trim();
    const focus = fd.getAll('focus'), msg = String(fd.get('message') || '').trim();
    const issues = [];
    if (name.length < 2) issues.push('full name'); if (org.length < 2) issues.push('organisation'); if (!role) issues.push('role'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) issues.push('a valid work email');
    if (issues.length) { showFormError(form, 'Please check: ' + issues.join(', ') + '.'); return; }
    busy('walkthrough');
    const btn = form.querySelector('button[type="submit"]'); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Recording demo request…</span>'; }
    setTimeout(function () {
      const s = st(); const ref = 'RW-WT-2026-' + String(201 + s.leads.length).padStart(4, '0');
      const summary = role + ' · ' + org + ' · ' + units + ' · focus: ' + (focus.join(', ') || 'General walkthrough') + (msg ? ' · notes: ' + msg.slice(0, 140) : '');
      s.leads.push({ ref: ref, name: name, organisation: org, role: role, email: email, units: units, focus: focus, message: msg, at: store.nowIso() });
      store.log({ actor: name, role: 'Prospective customer', action: 'Walkthrough request recorded (demo)', detail: ref + ' · ' + summary + ' · simulated form, nothing sent', entity: ref, tag: 'notices' });
      store.save(); idle(); us().flow.walkthroughSubmitted = { ref: ref, name: name, summary: summary }; app().render();
      window.scrollTo(0, 0); ui.toast('Walkthrough request ' + ref + ' recorded locally — nothing was sent.', 'success', 'Demo request recorded');
    }, 1000);
  }

  /* ====================================================================== */
  /* NEW CLIENT ONBOARDING — Acacia Court                                   */
  /* ====================================================================== */
  const ONBOARD_ACTOR = 'Acacia Court setup';
  function OB() { return RW.onb.OB(); }
  function onbAudit(action, detail, entity, tag) { store.log({ actor: ONBOARD_ACTOR, role: 'Onboarding workspace', action: action, detail: detail, entity: entity || 'ONB-ACACIA', tag: tag || 'onboarding' }); }
  function onbGo(step) { OB().currentStep = step; store.save(); app().go('onboarding', 'setup'); }
  function saveOnbRouteDraft(pid) {
    const ob = OB(); const fo = RW.onb.ensureDraft(3); const d = (fo.routeDrafts || {})[pid]; const p = (ob.properties || []).find(function (x) { return x.id === pid; });
    if (!d || !p) return { ok: false, error: 'Property not found in the onboarding register.' };
    if (!d.paybill || String(d.paybill).trim().length < 4) return { ok: false, error: 'Enter the Paybill, Till or bank account number (at least 4 characters).' };
    if (!d.accountOwner || String(d.accountOwner).trim().length < 2) return { ok: false, error: 'Enter the name of the account owner.' };
    if (!d.settlement || String(d.settlement).trim().length < 3) return { ok: false, error: 'Enter the settlement destination label (e.g. Equity Bank •••• 4471 synthetic).' };
    const prev = ob.money.routes[pid] || {};
    const changed = prev.method !== d.method || prev.paybill !== d.paybill || prev.accountRef !== d.accountRef || prev.accountOwner !== d.accountOwner || prev.settlement !== d.settlement;
    const next = { method: d.method || 'M-Pesa Paybill', paybill: String(d.paybill).trim(), accountRef: String(d.accountRef || '').trim(), accountOwner: String(d.accountOwner).trim(), settlement: String(d.settlement).trim(), status: changed ? 'unverified' : (prev.status || 'unverified'), verifiedAt: changed ? null : (prev.verifiedAt || null), verifiedBy: changed ? null : (prev.verifiedBy || null) };
    ob.money.routes[pid] = next; fo.routeDrafts[pid] = RW.onb.clone(next);
    if (changed) { RW.onb.resetSignoff(ob, false); fo.moneyError = null; }
    return { ok: true, changed: changed, route: next, property: p };
  }

  H['onboarding-continue'] = function () {
    if (ctx().persona !== 'onboarding') { app().enterRole('onboarding'); return; }
    const ob = OB();
    if (ob.goLive.live) { app().go('onboarding', 'golive'); return; }
    const step = RW.onb.nextStep(ob); ob.currentStep = step; store.save(); app().go('onboarding', 'setup');
  };
  H['onboarding-step'] = function (el) { const n = Math.max(1, Math.min(7, Number(el.dataset.step) || 1)); OB().currentStep = n; store.save(); app().go('onboarding', 'setup'); };
  H['onboarding-step-next'] = function () {
    const ob = OB(); const cur = ob.currentStep || 1; const stp = RW.onb.steps(ob)[cur - 1];
    if (!stp || !stp.done) { ui.toast('Complete this step before continuing.', 'warn'); return; }
    if (cur >= 7) { app().go('onboarding', 'golive'); return; }
    onbGo(cur + 1);
  };

  H['onboarding-save-org'] = function () {
    const ob = OB(); const fo = RW.onb.ensureDraft(1); const d = fo.orgDraft || {};
    const errs = [];
    if (!d.legalName || d.legalName.trim().length < 2) errs.push('legal organisation name');
    if (!d.billingContact || d.billingContact.trim().length < 2) errs.push('billing contact');
    if (!RW.onb.emailOk(d.billingEmail)) errs.push('a valid billing email');
    if (!d.phone || String(d.phone).replace(/\D/g, '').length < 7) errs.push('contact phone');
    if (errs.length) { fo.orgError = 'Please check: ' + errs.join(', ') + '.'; app().render(); ui.toast('Some organisation details need attention.', 'error'); return; }
    const now = store.nowIso();
    Object.assign(ob.org, { legalName: d.legalName.trim(), type: d.type || 'Client rentals', billingContact: d.billingContact.trim(), billingEmail: d.billingEmail.trim(), phone: d.phone.trim(), kraPin: (d.kraPin || '').trim(), vatRegistered: !!d.vatRegistered, tenure: d.tenure || 'Annual', dataController: (d.dataController || d.legalName).trim(), saved: true, savedAt: now });
    // If the default route account owner still carries the old org name, keep it in sync.
    (ob.properties || []).forEach(function (p) { const r = ob.money.routes[p.id]; if (r && (!r.accountOwner || r.accountOwner === 'Acacia Court Apartments')) r.accountOwner = ob.org.legalName; });
    fo.orgDraft = RW.onb.clone(ob.org); fo.orgError = null; RW.onb.resetSignoff(ob, false);
    const plan = RW.onb.planFor(ob);
    onbAudit('Organisation profile saved', ob.org.legalName + ' · ' + ob.org.type + ' · billing ' + ob.org.billingEmail + ' · KRA PIN ' + (ob.org.kraPin || 'not supplied') + ' (synthetic) · VAT registered: ' + (ob.org.vatRegistered ? 'yes' : 'no') + ' · tenure ' + ob.org.tenure + (plan ? ' · plan preview ' + plan.plan + ' for ' + plan.units + ' units' : ' · plan confirmed when units are loaded'));
    ob.currentStep = 2; store.save(); app().go('onboarding', 'setup'); ui.toast('Organisation saved. Next: load the property register or add a property.', 'success');
  };

  H['onboarding-load-register'] = function () {
    const ob = OB(); if (ob.import.committed) { ui.toast('Undo the tenant import first before replacing the register.', 'warn'); return; }
    if (ob.properties.length) { ui.toast('A property already exists. Remove it first or add units manually.', 'info'); return; }
    ob.properties = [{ id: 'acacia', name: 'Acacia Court', location: 'Langata, Nairobi', typeLabel: '1 & 2-bedroom apartments', ownerName: ob.org.billingContact || 'Samuel Kariuki', ownerEmail: 'samuel.kariuki@acacia.example', managerName: 'Rita Wambui', managerEmail: 'rita.wambui@acacia.example' }];
    ob.units = RW.onb.SAMPLE_UNITS.map(function (u) { return { id: 'acacia-' + u.label, propertyId: 'acacia', label: u.label, type: u.type, rent: u.rent, serviceCharge: u.serviceCharge, deposit: u.rent, status: 'vacant', tenantName: null, email: null, phone: null, leaseStart: null, leaseEnd: null }; });
    RW.onb.ensureRoutes(ob); RW.onb.resetSignoff(ob, true);
    onbAudit('Synthetic property register loaded', 'Acacia Court · Langata, Nairobi · 6 units · rent roll KES 278,000/month · service charge KES 18,000/month · owner ' + ob.properties[0].ownerName, 'PROP-ACACIA');
    store.save(); app().render(); ui.toast('Acacia Court register loaded — 1 property and 6 units.', 'success');
  };
  H['onboarding-add-property'] = function () {
    const ob = OB(); const fo = RW.onb.ensureDraft(2); const d = fo.propertyDraft || {};
    if (ob.import.committed) { ui.toast('Undo the tenant import first.', 'warn'); return; }
    if (!d.name || d.name.trim().length < 2) { fo.stockError = 'Enter a property name (at least 2 characters).'; app().render(); return; }
    if ((ob.properties || []).some(function (p) { return p.name.trim().toLowerCase() === d.name.trim().toLowerCase(); })) { fo.stockError = 'A property with that name already exists.'; app().render(); return; }
    if (!d.location || d.location.trim().length < 2) { fo.stockError = 'Enter the property location.'; app().render(); return; }
    if (!d.ownerName || d.ownerName.trim().length < 2) { fo.stockError = 'Enter the owner name for this property.'; app().render(); return; }
    if (d.ownerEmail && !RW.onb.emailOk(d.ownerEmail)) { fo.stockError = 'The owner email is not valid. Leave it blank or correct it.'; app().render(); return; }
    const seq = store.nextSeq(); const slug = d.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'property';
    const id = 'onbp-' + seq + '-' + slug.slice(0, 22);
    ob.properties.push({ id: id, name: d.name.trim(), location: d.location.trim(), typeLabel: (d.typeLabel || 'Rental property').trim(), ownerName: d.ownerName.trim(), ownerEmail: (d.ownerEmail || '').trim(), managerName: '', managerEmail: '' });
    RW.onb.ensureRoutes(ob); RW.onb.resetSignoff(ob, true);
    onbAudit('Property added manually', id + ' · ' + d.name.trim() + ' · ' + d.location.trim() + ' · owner ' + d.ownerName.trim(), id);
    fo.propertyDraft = { name: '', location: '', typeLabel: '', ownerName: ob.org.billingContact || '', ownerEmail: '' }; fo.unitDraft.propertyId = id; fo.unitDraft.label = ''; fo.stockError = null;
    store.save(); app().render(); ui.toast(d.name.trim() + ' added. Now add its units.', 'success');
  };
  H['onboarding-add-unit'] = function () {
    const ob = OB(); const fo = RW.onb.ensureDraft(2); const d = fo.unitDraft || {};
    if (ob.import.committed) { ui.toast('Undo the tenant import first.', 'warn'); return; }
    const p = (ob.properties || []).find(function (x) { return x.id === d.propertyId; });
    if (!p) { fo.stockError = 'Add a property before adding units.'; app().render(); return; }
    if (!d.label || d.label.trim().length < 1) { fo.stockError = 'Enter a unit or house number.'; app().render(); return; }
    if ((ob.units || []).some(function (u) { return u.propertyId === p.id && RW.onb.normUnit(u.label) === RW.onb.normUnit(d.label); })) { fo.stockError = 'Unit ' + d.label.trim().toUpperCase() + ' already exists at ' + p.name + '.'; app().render(); return; }
    const rent = Math.round(Number(d.rent)); if (!isFinite(rent) || rent <= 0) { fo.stockError = 'Enter a monthly rent greater than zero.'; app().render(); return; }
    const sc = d.serviceCharge === '' || d.serviceCharge === null || d.serviceCharge === undefined ? 0 : Math.round(Number(d.serviceCharge)); if (!isFinite(sc) || sc < 0) { fo.stockError = 'Service charge must be zero or more.'; app().render(); return; }
    const depRaw = d.deposit === '' || d.deposit === null || d.deposit === undefined ? rent : Math.round(Number(d.deposit)); if (!isFinite(depRaw) || depRaw < 0) { fo.stockError = 'Deposit must be zero or more.'; app().render(); return; }
    const seq = store.nextSeq(); const label = d.label.trim().toUpperCase();
    const unit = { id: p.id + '-' + RW.onb.normUnit(label).toLowerCase(), propertyId: p.id, label: label, type: d.type || '1BR', rent: rent, serviceCharge: sc, deposit: depRaw, status: 'vacant', tenantName: null, email: null, phone: null, leaseStart: null, leaseEnd: null };
    if (ob.units.some(function (u) { return u.id === unit.id; })) unit.id = unit.id + '-' + seq;
    ob.units.push(unit); RW.onb.resetSignoff(ob, true);
    onbAudit('Unit added manually', unit.id + ' · ' + p.name + ' · ' + label + ' · ' + unit.type + ' · rent KES ' + fmt.num(rent) + ' · service charge KES ' + fmt.num(sc), unit.id);
    fo.unitDraft = { propertyId: p.id, label: '', type: d.type || '1BR', rent: '', serviceCharge: '', deposit: '' }; fo.stockError = null;
    store.save(); app().render(); ui.toast('Unit ' + label + ' added to ' + p.name + '.', 'success');
  };
  H['onboarding-remove-property'] = function (el) {
    const ob = OB(); if (ob.import.committed) { ui.toast('Undo the tenant import first.', 'warn'); return; }
    const p = ob.properties.find(function (x) { return x.id === el.dataset.id; }); if (!p) return;
    ob.properties = ob.properties.filter(function (x) { return x.id !== p.id; }); ob.units = ob.units.filter(function (u) { return u.propertyId !== p.id; }); delete ob.money.routes[p.id];
    const fo = RW.onb.ensureDraft(2); fo.stockError = null; if (fo.unitDraft) fo.unitDraft.propertyId = ob.properties[0] ? ob.properties[0].id : ''; fo.propertyDraft = fo.propertyDraft || {};
    RW.onb.resetSignoff(ob, true); onbAudit('Property removed during setup', p.id + ' · ' + p.name + ' and its units removed before go-live', p.id);
    store.save(); app().render(); ui.toast(p.name + ' removed.', 'info');
  };
  H['onboarding-remove-unit'] = function (el) {
    const ob = OB(); if (ob.import.committed) { ui.toast('Undo the tenant import first.', 'warn'); return; }
    const u = ob.units.find(function (x) { return x.id === el.dataset.id; }); if (!u) return;
    ob.units = ob.units.filter(function (x) { return x.id !== u.id; }); RW.onb.resetSignoff(ob, true);
    onbAudit('Unit removed during setup', u.id + ' · ' + u.label + ' removed before tenant import', u.id);
    store.save(); app().render(); ui.toast('Unit ' + u.label + ' removed.', 'info');
  };

  H['onboarding-save-route'] = function (el) {
    const pid = el.dataset.property; const res = saveOnbRouteDraft(pid);
    if (!res.ok) { const fo = RW.onb.ensureDraft(3); fo.moneyError = res.error; app().render(); ui.toast(res.error, 'error'); return; }
    store.save(); app().render(); ui.toast(res.changed ? 'Payment route saved — status reset to Unverified.' : 'Payment route saved (no changes).', res.changed ? 'info' : 'success');
  };
  H['onboarding-verify-route'] = async function (el) {
    const pid = el.dataset.property; const ob = OB(); const fo = RW.onb.ensureDraft(3);
    const saved = saveOnbRouteDraft(pid); if (!saved.ok) { fo.moneyError = saved.error; app().render(); ui.toast(saved.error, 'error'); return; }
    fo.moneyError = null; busy('verify-' + pid); app().render(); await sleep(1000);
    const now = store.nowIso(); const r = ob.money.routes[pid];
    r.status = 'demo_verified'; r.verifiedAt = now; r.verifiedBy = 'RentWyse verification (simulated) — bank/Safaricom ownership check';
    fo.routeDrafts = RW.onb.clone(ob.money.routes); RW.onb.resetSignoff(ob, false);
    onbAudit('Payment route verified (simulated)', saved.property.name + ' · ' + r.method + ' · ' + r.paybill + ' · ref prefix ' + (r.accountRef || '—') + ' · owner ' + r.accountOwner + ' · settlement ' + r.settlement + ' · read-only restriction lifted (demo)', pid);
    store.save(); idle(); app().render(); ui.toast(saved.property.name + ' route verified (demo). ' + (RW.onb.moneyDone(ob) ? (ob.money.saved ? 'Money & rules step complete.' : 'Now save the rent rules.') : 'Verify any remaining properties.'), 'success', 'Route verified');
  };
  H['onboarding-save-rules'] = function () {
    const ob = OB(); const fo = RW.onb.ensureDraft(3); const d = fo.rulesDraft || {};
    const dueDay = Number(d.dueDay), grace = Number(d.graceDays), rate = Number(d.penaltyRate), cap = Number(d.penaltyCap), threshold = Number(d.approvalThreshold), fee = Number(d.managementFee), rem = Number(d.remindersBefore);
    if (!isFinite(dueDay) || dueDay < 1 || dueDay > 28) { fo.moneyError = 'Rent due day must be between 1 and 28.'; app().render(); return; }
    if (!isFinite(grace) || grace < 0 || grace > 30) { fo.moneyError = 'Grace period must be between 0 and 30 days.'; app().render(); return; }
    if (!isFinite(rate) || rate < 0 || rate > 30) { fo.moneyError = 'Late penalty rate must be between 0% and 30%.'; app().render(); return; }
    if (!isFinite(cap) || cap < 0) { fo.moneyError = 'Penalty cap must be zero or more.'; app().render(); return; }
    if (!isFinite(threshold) || threshold < 0) { fo.moneyError = 'Approval threshold must be zero or more.'; app().render(); return; }
    if (!isFinite(fee) || fee < 0 || fee > 30) { fo.moneyError = 'Management fee must be between 0% and 30%.'; app().render(); return; }
    if (!isFinite(rem) || rem < 0 || rem > 30) { fo.moneyError = 'Reminder days must be between 0 and 30.'; app().render(); return; }
    ob.money.rules = { dueDay: dueDay, graceDays: grace, penaltyRate: rate, penaltyCap: cap, allocation: d.allocation || 'Rent → utilities → penalty', overpayment: d.overpayment || 'Tenant credit', proration: d.proration || 'Daily (30-day month)', approvalThreshold: threshold, managementFee: fee, remindersBefore: rem };
    ob.money.saved = true; fo.moneyError = null; fo.rulesDraft = RW.onb.clone(ob.money.rules); RW.onb.resetSignoff(ob, false);
    onbAudit('Rent and approval rules saved', 'Due day ' + dueDay + ' · grace ' + grace + ' days · penalty ' + rate + '% (cap KES ' + fmt.num(cap) + ') · allocation: ' + ob.money.rules.allocation + ' · overpayment: ' + ob.money.rules.overpayment + ' · proration: ' + ob.money.rules.proration + ' · approval threshold KES ' + fmt.num(threshold) + ' · management fee ' + fee + '% · reminders ' + rem + ' days before due date', 'RULES-ACACIA');
    store.save();
    if (RW.onb.moneyDone(ob)) { ob.currentStep = 4; store.save(); app().go('onboarding', 'setup'); ui.toast('Money & rules saved and all routes verified. Next: people & permissions.', 'success'); }
    else { app().render(); ui.toast('Rules saved. Verify every payment route to complete this step.', 'success'); }
  };

  H['onboarding-load-team'] = function () {
    const ob = OB(); const now = store.nowIso(); let added = 0; const propertyId = ob.properties[0] ? ob.properties[0].id : 'all';
    RW.onb.SUGGESTED_TEAM.forEach(function (t) {
      if (ob.people.some(function (p) { return p.email === t.email || (p.role === t.role && p.name === t.name); })) return;
      const scope = t.role === 'caretaker' ? (ob.properties.some(function (p) { return p.id === t.scope; }) ? t.scope : propertyId) : 'all';
      const seq = store.nextSeq(); ob.people.push({ id: 'person-' + seq, name: t.name, email: t.email, role: t.role, scope: scope, addedAt: now });
      added += 1;
    });
    if (!added) { ui.toast('The suggested team is already added.', 'info'); return; }
    const fo = RW.onb.ensureDraft(4); fo.personError = null; store.log({ actor: ONBOARD_ACTOR, role: 'Onboarding workspace', action: 'Suggested team added', detail: added + ' people added: owner, manager, caretaker and accountant · invitations still require review and release', entity: 'TEAM-ACACIA', tag: 'onboarding' });
    store.save(); app().render(); ui.toast(added + ' people added. Review roles and scope before invitations.', 'success');
  };
  H['onboarding-add-person'] = function () {
    const ob = OB(); const fo = RW.onb.ensureDraft(4); const d = fo.personDraft || {};
    if (!d.name || d.name.trim().length < 2) { fo.personError = 'Enter the person’s full name.'; app().render(); return; }
    if (!RW.onb.emailOk(d.email)) { fo.personError = 'Enter a valid email address — the invitation and confirmation codes go there.'; app().render(); return; }
    if (ob.people.some(function (p) { return p.email.toLowerCase() === d.email.trim().toLowerCase(); })) { fo.personError = 'That email is already on the team.'; app().render(); return; }
    const role = ['owner', 'manager', 'caretaker', 'accountant'].indexOf(d.role) !== -1 ? d.role : 'caretaker';
    let scope = d.scope || 'all';
    if (role === 'caretaker') { if (!ob.properties.some(function (p) { return p.id === scope; })) { scope = ob.properties[0] ? ob.properties[0].id : null; } if (!scope) { fo.personError = 'Add a property before adding a caretaker.'; app().render(); return; } }
    else if (scope !== 'all' && !ob.properties.some(function (p) { return p.id === scope; })) { scope = 'all'; }
    const seq = store.nextSeq(); const person = { id: 'person-' + seq, name: d.name.trim(), email: d.email.trim(), role: role, scope: scope, addedAt: store.nowIso() };
    ob.people.push(person);
    fo.personDraft = { name: '', email: '', role: role, scope: role === 'caretaker' ? scope : 'all' }; fo.personError = null;
    onbAudit('Team member added', person.id + ' · ' + person.name + ' · ' + (RW.onb.ROLE_INFO[role] || {}).label + ' · scope ' + RW.onb.scopeLabel(scope, ob) + ' · ' + person.email, person.id);
    store.save(); app().render(); ui.toast(person.name + ' added as ' + (RW.onb.ROLE_INFO[role] || {}).label + '.', 'success');
  };
  H['onboarding-remove-person'] = function (el) {
    const ob = OB(); const p = ob.people.find(function (x) { return x.id === el.dataset.id; }); if (!p) return;
    if (ob.invitations.sent['person:' + p.id]) { ui.toast('Revoke the invitation before removing this person.', 'warn'); return; }
    ob.people = ob.people.filter(function (x) { return x.id !== p.id; }); const fo = RW.onb.ensureDraft(4); fo.personError = null;
    onbAudit('Team member removed', p.id + ' · ' + p.name + ' · ' + p.email + ' removed before invitation', p.id);
    store.save(); app().render(); ui.toast(p.name + ' removed from the team.', 'info');
  };

  /* ------------------------------ tenant import ------------------------------ */
  function resetImportState(fileName, isSample) {
    const ob = OB();
    ob.import = { step: 1, fileName: fileName, isSample: isSample, mapping: RW.onb.clone(RW.onb.DEFAULT_MAPPING), raw: RW.onb.clone(RW.onb.SAMPLE_TENANT_ROWS), validatedAt: null, resolutions: {}, committed: false, batchId: null, committedAt: null, stats: null, undoAvailable: false, error: null };
    return ob.import;
  }
  H['onboarding-import-sample'] = function () {
    const ob = OB(); if (!ob.units.length) { ui.toast('Load the property register first.', 'warn'); return; }
    if (ob.import.committed) { ui.toast('Undo the current import before starting another.', 'warn'); return; }
    resetImportState('acacia-court-tenant-register.csv', true);
    onbAudit('Tenant register uploaded (synthetic demo file)', 'acacia-court-tenant-register.csv · 8 rows · columns matched 14 of 14 automatically', 'IMP-STAGING');
    store.save(); app().render(); ui.toast('Sample tenant register loaded — review the column mapping.', 'success');
  };
  H['onboarding-import-back'] = function () {
    const imp = OB().import; if (imp.committed) return;
    imp.step = imp.step === 2 ? 1 : 0; imp.error = null; store.save(); app().render();
  };
  H['onboarding-import-reset'] = function () {
    const ob = OB(); if (ob.import.committed) { ui.toast('Undo the committed import first.', 'warn'); return; }
    ob.import = { step: 0, fileName: null, isSample: false, mapping: null, raw: null, validatedAt: null, resolutions: {}, committed: false, batchId: null, committedAt: null, stats: null, undoAvailable: false, error: null };
    store.save(); app().render();
  };
  H['onboarding-import-validate'] = function () {
    const ob = OB(); const imp = ob.import; const map = imp.mapping || {};
    const missing = RW.onb.MAP_FIELDS.filter(function (f) { return !map[f[0]]; }).map(function (f) { return f[1]; });
    if (missing.length) { imp.error = 'Map every core column before validating: ' + missing.join(', ') + '.'; store.save(); app().render(); ui.toast('Map all core columns first.', 'error'); return; }
    imp.step = 2; imp.validatedAt = store.nowIso(); imp.error = null;
    const v = RW.onb.validateImport(ob);
    onbAudit('Tenant register validated', (imp.fileName || 'tenant register') + ' · ' + v.rows.length + ' rows read · ' + v.included.length + ' ready · ' + v.acceptedWarnings + ' warning' + (v.acceptedWarnings === 1 ? '' : 's') + ' accepted · ' + v.blockers + ' blocker' + (v.blockers === 1 ? '' : 's') + ' · ' + v.duplicates + ' duplicate skipped · ' + v.ignored + ' ignored', 'IMP-STAGING');
    store.save(); app().render(); ui.toast('Validation complete — ' + v.blockers + ' blocker' + (v.blockers === 1 ? '' : 's') + ' and ' + v.acceptedWarnings + ' warning' + (v.acceptedWarnings === 1 ? '' : 's') + ' to review.', v.blockers ? 'warn' : 'success'); window.scrollTo({ top: 0, behavior: RW.app.REDUCED ? 'auto' : 'smooth' });
  };
  function onbSetResolution(rowNo, patch) { const imp = OB().import; imp.resolutions[rowNo] = Object.assign({}, imp.resolutions[rowNo] || {}, patch); store.save(); }
  H['onboarding-import-fix-date'] = function (el) {
    const rowNo = Number(el.dataset.row); const d = OB().opening.cutoverDate || '2026-04-01'; onbSetResolution(rowNo, { leaseStart: d });
    app().render(); ui.toast('Row ' + rowNo + ' lease start fixed to ' + fmt.date(d) + '.', 'success');
  };
  H['onboarding-import-ack'] = function (el) {
    const rowNo = Number(el.dataset.row); const kind = el.dataset.kind === 'sharedPhone' ? 'sharedPhone' : 'noEmail';
    onbSetResolution(rowNo, kind === 'sharedPhone' ? { sharedPhone: true } : { noEmail: true });
    app().render(); ui.toast(kind === 'sharedPhone' ? 'Shared phone accepted for row ' + rowNo + '.' : 'Invitation deferred for row ' + rowNo + ' — assisted activation letter will be prepared.', 'success');
  };
  H['onboarding-import-ignore'] = function (el) { const rowNo = Number(el.dataset.row); onbSetResolution(rowNo, { ignored: true }); app().render(); ui.toast('Row ' + rowNo + ' ignored — it will not be imported.', 'info'); };
  H['onboarding-import-commit'] = async function () {
    const ob = OB(); const v = RW.onb.validateImport(ob);
    if (!v.canCommit) { ui.toast('Resolve or ignore every blocked row before committing.', 'error'); return; }
    busy('onbImportCommit'); app().render(); await sleep(950);
    const now = store.nowIso(); const seq = store.nextSeq(); const batchId = 'IMP-AC-' + String(seq).slice(-4);
    ob.tenants = [];
    v.included.forEach(function (r) {
      const unit = ob.units.find(function (u) { return u.id === r.unitId; }); const tSeq = store.nextSeq();
      const tenant = { id: 'tenant-' + tSeq, name: String(r.tenantName || '').trim(), tenantType: r.tenantType || 'Individual', email: r.email || '', phone: r.phone, rawPhone: r.rawPhone || '', unitId: r.unitId, unitLabel: r.unitLabel, propertyId: r.propertyId, propertyName: r.propertyName, leaseStart: r.leaseStart, leaseEnd: r.leaseEnd, rent: r.rent, deposit: r.deposit, serviceCharge: unit ? unit.serviceCharge : 0, dueDay: r.dueDay, openingArrears: r.openingArrears, openingCredit: r.openingCredit, notes: r.notes || '', inviteDeferred: !!r.deferred, status: 'active', createdAt: now };
      ob.tenants.push(tenant);
      if (unit) { unit.status = 'occupied'; unit.tenantName = tenant.name; unit.email = tenant.email; unit.phone = tenant.phone; unit.leaseStart = tenant.leaseStart; unit.leaseEnd = tenant.leaseEnd; }
    });
    ob.import.committed = true; ob.import.batchId = batchId; ob.import.committedAt = now; ob.import.undoAvailable = true; ob.import.step = 2; ob.import.error = null;
    ob.import.stats = { valid: v.counts.valid, warnings: v.acceptedWarnings, duplicates: v.duplicates, ignored: v.ignored };
    const totals = RW.onb.moneyTotals(ob);
    RW.onb.resetSignoff(ob, true);
    onbAudit('Tenant register imported', batchId + ' · ' + ob.tenants.length + ' tenancies committed from ' + (ob.import.fileName || 'tenant register') + ' · ' + v.acceptedWarnings + ' warning' + (v.acceptedWarnings === 1 ? '' : 's') + ' accepted · ' + v.duplicates + ' duplicate skipped · ' + v.ignored + ' row ignored · opening arrears KES ' + fmt.num(totals.arrears) + ' · credits KES ' + fmt.num(totals.credits) + ' · deposits recorded KES ' + fmt.num(totals.deposits), batchId);
    store.save(); idle(); app().render(); ui.toast(ob.tenants.length + ' tenancies imported. Units are marked occupied and draft invitations are prepared.', 'success', 'Tenant register committed');
  };
  H['onboarding-import-undo'] = function () {
    const ob = OB(); if (ob.goLive.live) { ui.toast('The workspace is live; the import can no longer be undone.', 'warn'); return; }
    if (!ob.import.committed) return;
    const batchId = ob.import.batchId; const n = ob.tenants.length;
    ob.tenants = []; ob.import.committed = false; ob.import.committedAt = null; ob.import.stats = null; ob.import.batchId = null; ob.import.undoAvailable = false; ob.import.resolutions = {}; ob.import.step = 2;
    ob.units.forEach(function (u) { u.status = 'vacant'; u.tenantName = null; u.email = null; u.phone = null; u.leaseStart = null; u.leaseEnd = null; });
    // Remove any draft or already-sent tenant invitations and their inbox messages.
    Object.keys(ob.invitations.sent || {}).forEach(function (k) { if (k.indexOf('tenant:') === 0) delete ob.invitations.sent[k]; });
    ob.inbox.messages = (ob.inbox.messages || []).filter(function (m) { return m.kind !== 'tenant'; });
    RW.uiState.flow.inbox = null; RW.onb.resetSignoff(ob, true); RW.onb.logInvite(ob, 'Tenant import undone', batchId + ' · ' + n + ' tenancies removed; units reset to vacant.');
    onbAudit('Tenant import undone', batchId + ' · ' + n + ' tenancies removed · units reset to vacant · draft and sent tenant invitations removed', batchId);
    store.save(); app().render(); ui.toast('Import undone — units reset to vacant and tenant invitations removed.', 'success');
  };
  H['onboarding-opening-save'] = function () {
    const ob = OB(); const fo = RW.onb.ensureDraft(6); const d = fo.openingDraft || {};
    const isDate = function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); };
    if (!isDate(d.cutoverDate)) { d.error = 'Choose a valid go-live / cutover date.'; app().render(); return; }
    if (!isDate(d.firstBillingDate)) { d.error = 'Choose a valid first billing date.'; app().render(); return; }
    if (d.firstBillingDate < d.cutoverDate) { d.error = 'The first billing date cannot be before the go-live / cutover date.'; app().render(); return; }
    const ownerOpening = Number(d.ownerOpening); if (!isFinite(ownerOpening)) { d.error = 'Owner opening balance must be a number (use 0 if none).'; app().render(); return; }
    const now = store.nowIso();
    Object.assign(ob.opening, { cutoverDate: d.cutoverDate, firstBillingDate: d.firstBillingDate, priorSystem: d.priorSystem || 'Spreadsheet', mode: d.mode || 'opening_balances', ownerOpening: ownerOpening, shadowRun: !!d.shadowRun, notes: (d.notes || '').trim(), confirmed: true, confirmedAt: now });
    d.error = null; d.confirmed = true; d.confirmedAt = now;
    const totals = RW.onb.moneyTotals(ob); RW.onb.resetSignoff(ob, true);
    onbAudit('Opening position confirmed', 'Cutover ' + fmt.date(ob.opening.cutoverDate) + ' · first billing ' + fmt.date(ob.opening.firstBillingDate) + ' · ' + (ob.opening.mode === 'start_clean' ? 'start clean (opening balances ignored)' : 'opening balances brought across: arrears KES ' + fmt.num(totals.arrears) + ', credits KES ' + fmt.num(totals.credits) + ', deposits held KES ' + fmt.num(totals.deposits)) + ' · owner opening balance KES ' + fmt.num(ownerOpening) + ' · prior system ' + ob.opening.priorSystem + ' · shadow cycle ' + (ob.opening.shadowRun ? 'planned' : 'not planned') + (ob.opening.notes ? ' · notes: ' + ob.opening.notes : ''), 'OPEN-ACACIA');
    ob.currentStep = 7; store.save(); app().go('onboarding', 'setup'); ui.toast('Opening position confirmed. Next: run the go-live checklist.', 'success');
  };

  /* ------------------------------ invitations ------------------------------ */
  function testEmailHtml(ob, now) {
    const orgName = ob.org.legalName || 'Acacia Court Apartments';
    return '<div class="email-card"><div class="email-meta"><div><span class="label">From</span>' + e(RW.onb.FROM) + '</div><div><span class="label">Reply-to</span>' + e(ob.org.billingEmail) + '</div><div><span class="label">To</span>' + e(ob.org.billingEmail) + '</div></div><div class="email-head"><div class="email-logo">' + RW.public.logoSvg() + '<div><b>' + e(orgName) + '</b><span>Tenant &amp; property portal</span></div></div><span class="pill dark">Setup test</span></div><div class="email-body"><div class="tag">[Test] ' + e(orgName) + ' setup on RentWyse</div><h2>Your setup email is working</h2><p class="email-pre">Sender identity, reply-to and delivery confirmed in the simulated inbox.</p><p>This is a test email from the onboarding workspace for <strong>' + e(orgName) + '</strong>. If you can read this, invitation emails will come from the same sender name and reply-to address.</p><ul class="email-list"><li>' + RW.icon('check', 14) + '<span>Sender: ' + e(RW.onb.FROM) + '</span></li><li>' + RW.icon('check', 14) + '<span>Reply-to: ' + e(ob.org.billingEmail) + '</span></li><li>' + RW.icon('check', 14) + '<span>Sign-in: email confirmation code or Google — no password</span></li></ul><div class="email-note">' + RW.icon('shield', 15) + '<span>No real email was sent. This message exists only in the simulated inbox.</span></div><p class="email-sign">Regards,<br><strong>' + e(orgName) + '</strong><br><span class="muted">Invited via RentWyse · synthetic demo</span></p></div><div class="email-foot">' + RW.icon('lock', 13) + ' Setup test · delivered ' + fmt.dateTime(now) + ' · local only</div></div>';
  }
  H['onboard-send-test-email'] = async function () {
    const ob = OB(); if (!RW.onb.emailOk(ob.org.billingEmail)) { ui.toast('Save a valid billing email in Step 1 first.', 'error'); return; }
    busy('testEmail'); app().render(); await sleep(700);
    const now = store.nowIso(); const seq = store.nextSeq(); const orgName = ob.org.legalName;
    const msg = { id: 'MSG-' + seq, kind: 'test', key: 'test:' + seq, inviteId: null, orgName: orgName, from: RW.onb.FROM, to: ob.org.billingEmail, recipientName: ob.org.billingContact, roleKey: 'person', roleLabel: 'Setup test', scopeLabel: '', subject: '[Test] ' + orgName + ' setup on RentWyse', html: testEmailHtml(ob, now), sentAt: now, read: false, code: null };
    ob.inbox.messages.unshift(msg); ob.goLive.testEmailSentAt = now;
    store.log({ actor: ONBOARD_ACTOR, role: 'Onboarding workspace', action: 'Setup test email delivered (simulated)', detail: 'To ' + ob.org.billingEmail + ' · from ' + RW.onb.FROM + ' · reply-to ' + ob.org.billingEmail + ' · no real email sent', entity: 'MSG-TEST', tag: 'onboarding' });
    store.save(); idle(); app().render(); ui.toast('Test email delivered to ' + ob.org.billingEmail + ' in the simulated inbox.', 'success', 'Test email ready');
  };
  H['open-invite-preview'] = function (el) { app().setModal({ type: 'invite-preview', kind: el.dataset.kind, id: el.dataset.id }); };
  H['open-edit-invite-email'] = function (el) {
    const key = el.dataset.key; const rec = RW.onb.findRecipient(key); if (!rec) { ui.toast('Recipient not found — commit the tenant register first.', 'warn'); return; }
    if (rec.sent) { ui.toast('Revoke the sent invitation before changing this email.', 'warn'); return; }
    const body = '<p class="small" style="margin-top:0">' + (rec.deferred ? '<strong>' + e(rec.name) + '</strong> has no email on file. Add a verified email so the invitation can be released instead of using an assisted activation letter.' : 'Update the email address for <strong>' + e(rec.name) + '</strong> before the invitation is sent.') + '</p><div class="field"><label for="editInviteEmail">Email address</label><input class="input" id="editInviteEmail" type="email" maxlength="90" value="' + e(rec.email || '') + '" placeholder="name@example"><span class="hint">Invitation links and confirmation codes are bound to this address.</span></div><div class="form-error" id="editEmailError" style="display:none;margin:12px 0 0"></div>';
    app().infoModal({ title: rec.deferred ? 'Add email address' : 'Edit recipient email', subtitle: rec.roleLabel + ' · ' + rec.scopeLabel, body: body, footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="invite-email-save" data-key="' + e(key) + '">Save email</button>', size: 'md', eyebrow: 'Invitations · Recipient' });
    setTimeout(function () { const inp = document.getElementById('editInviteEmail'); if (inp) { inp.focus(); inp.select(); } }, 40);
  };
  H['invite-email-save'] = function (el) {
    const key = el.dataset.key; const rec = RW.onb.findRecipient(key); const inp = document.getElementById('editInviteEmail'); const err = document.getElementById('editEmailError'); const email = inp ? inp.value.trim() : '';
    if (!rec) return;
    if (rec.sent) { if (err) { err.textContent = 'Revoke the sent invitation before changing the email.'; err.style.display = 'block'; } return; }
    if (!RW.onb.emailOk(email)) { if (err) { err.textContent = 'Enter a valid email address, for example name@example.'; err.style.display = 'block'; } if (inp) inp.focus(); return; }
    const ob = OB(); const wasDeferred = rec.deferred;
    if (rec.kind === 'person') { const p = ob.people.find(function (x) { return x.id === rec.id; }); if (p) p.email = email; }
    else { const t = ob.tenants.find(function (x) { return x.id === rec.id; }); if (t) { t.email = email; t.inviteDeferred = false; const u = ob.units.find(function (x) { return x.id === t.unitId; }); if (u) u.email = email; } }
    RW.onb.logInvite(ob, wasDeferred ? 'Recipient email added' : 'Recipient email updated', rec.name + ' · ' + email + (wasDeferred ? ' · invitation no longer deferred' : ''));
    onbAudit(wasDeferred ? 'Recipient email added' : 'Recipient email updated', key + ' · ' + rec.name + ' · ' + email + (wasDeferred ? ' · was deferred without email' : ''), key);
    store.save(); us().modal = null; app().render(); ui.toast('Email saved for ' + rec.name + '.', 'success');
  };
  H['invitations-send'] = async function () {
    const ob = OB(); const fl = RW.onb.ensureInviteFlow(); if (!ob.invitations.reviewed) { fl.error = 'Review and confirm the invitation list before sending.'; app().render(); return; }
    const cands = RW.onb.sendCandidates(ob); if (!cands.length) { ui.toast('There are no invitations ready to send.', 'info'); return; }
    fl.error = null; busy('invitesSend'); app().render(); await sleep(1000);
    const now = store.nowIso(); const names = [];
    cands.forEach(function (rec) {
      const seq = store.nextSeq(); const inviteId = 'INV-AC-' + String(1000 + (seq - 5000)); const content = RW.onb.inviteContent(rec, ob);
      ob.invitations.sent[rec.key] = { inviteId: inviteId, sentAt: now, deliveredAt: now, resendCount: 0, openedAt: null, activatedAt: null, code: RW.onb.CODE };
      ob.inbox.messages.unshift({ id: 'MSG-' + seq, kind: rec.kind, key: rec.key, inviteId: inviteId, orgName: ob.org.legalName, from: RW.onb.FROM, to: rec.email, recipientName: rec.name, roleKey: rec.roleKey, roleLabel: rec.roleLabel, scopeLabel: rec.scopeLabel, subject: content.subject, preheader: content.preheader, html: RW.onb.emailHtml(rec, ob), sentAt: now, read: false, code: RW.onb.CODE });
      names.push(rec.name);
    });
    ob.invitations.lastBatchAt = now;
    const staffN = cands.filter(function (r) { return r.kind === 'person'; }).length; const tenantN = cands.length - staffN;
    RW.onb.logInvite(ob, 'Invitations released (simulated)', cands.length + ' sent — ' + staffN + ' staff/owner, ' + tenantN + ' tenant · delivered to simulated inbox' + (tenantN === 0 && ob.invitations.holdTenantInvites ? ' · tenant hold still on' : ''));
    onbAudit('Invitations released (simulated)', cands.length + ' invitations sent: ' + names.join(', ') + ' · delivered to simulated inbox · no real email sent' + (tenantN === 0 && ob.invitations.holdTenantInvites ? ' · tenant invitations held until go-live' : ''), 'INV-AC-BATCH');
    store.save(); idle(); app().render(); ui.toast(cands.length + ' invitation' + (cands.length === 1 ? '' : 's') + ' delivered to the simulated inbox. Open Inbox & login to try sign-in.', 'success', 'Invitations sent (simulated)');
  };
  H['invite-resend'] = function (el) {
    const key = el.dataset.key; const ob = OB(); const rec = RW.onb.findRecipient(key); const s = ob.invitations.sent[key];
    if (!rec || !s || s.activatedAt) { ui.toast('This invitation cannot be resent.', 'info'); return; }
    const now = store.nowIso(); s.resendCount = (s.resendCount || 0) + 1; s.sentAt = now; s.deliveredAt = now;
    let msg = ob.inbox.messages.find(function (m) { return m.key === key && m.kind !== 'test'; });
    if (msg) { msg.sentAt = now; msg.read = false; msg.activatedAt = null; msg.subject = RW.onb.inviteContent(rec, ob).subject; msg.html = RW.onb.emailHtml(rec, ob); } else {
      const seq = store.nextSeq(); const c = RW.onb.inviteContent(rec, ob);
      ob.inbox.messages.unshift({ id: 'MSG-' + seq, kind: rec.kind, key: key, inviteId: s.inviteId, orgName: ob.org.legalName, from: RW.onb.FROM, to: rec.email, recipientName: rec.name, roleKey: rec.roleKey, roleLabel: rec.roleLabel, scopeLabel: rec.scopeLabel, subject: c.subject, preheader: c.preheader, html: RW.onb.emailHtml(rec, ob), sentAt: now, read: false, code: s.code || RW.onb.CODE });
    }
    RW.onb.logInvite(ob, 'Invitation re-sent (simulated)', rec.name + ' · ' + rec.email + ' · resend #' + s.resendCount);
    onbAudit('Invitation re-sent (simulated)', key + ' · ' + rec.name + ' · ' + rec.email + ' · resend #' + s.resendCount + ' · delivered to simulated inbox', s.inviteId);
    RW.uiState.flow.inbox = null; store.save(); app().render(); ui.toast('Invitation re-sent to ' + rec.email + ' (simulated).', 'success');
  };
  H['invite-revoke'] = function (el) {
    const key = el.dataset.key; const rec = RW.onb.findRecipient(key); if (!rec || !rec.sent || rec.sent.activatedAt) { ui.toast('Only sent, not-yet-activated invitations can be revoked.', 'warn'); return; }
    app().infoModal({ eyebrow: 'Invitations · Revoke', title: 'Revoke invitation for ' + rec.name + '?', size: 'sm', subtitle: (rec.email || '') + ' · ' + rec.roleLabel + ' · ' + rec.scopeLabel,
      body: '<p class="small" style="margin-top:0">The single-use invitation link stops working immediately and the email is removed from the simulated inbox. The recipient record stays on the team or tenant register so you can correct the email and send a new invitation.</p><div class="callout warn" style="margin-bottom:0">' + RW.icon('info', 17) + '<div>If the recipient has already activated their account, revoke access from their user record instead (not simulated here).</div></div>',
      footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn danger" data-action="invite-revoke-confirm" data-key="' + e(key) + '">' + RW.icon('x', 15) + 'Revoke invitation</button>' });
  };
  H['invite-revoke-confirm'] = function (el) {
    const key = el.dataset.key; const ob = OB(); const rec = RW.onb.findRecipient(key); const s = ob.invitations.sent[key];
    if (!rec || !s || s.activatedAt) { us().modal = null; app().render(); return; }
    delete ob.invitations.sent[key]; ob.inbox.messages = (ob.inbox.messages || []).filter(function (m) { return m.key !== key; });
    if (RW.uiState.flow.inbox) RW.uiState.flow.inbox = null;
    RW.onb.logInvite(ob, 'Invitation revoked', rec.name + ' · ' + rec.email + ' · invite ' + s.inviteId + ' revoked before activation');
    onbAudit('Invitation revoked', key + ' · ' + rec.name + ' · ' + rec.email + ' · ' + s.inviteId + ' revoked before activation · email removed from simulated inbox', s.inviteId);
    us().modal = null; store.save(); app().render(); ui.toast('Invitation revoked for ' + rec.name + '.', 'info');
  };

  /* ------------------------------ inbox & login ------------------------------ */
  function inboxContext() { const f = RW.onb.ensureInboxFlow(); const ob = OB(); const msgs = (ob.inbox.messages || []).slice().sort(function (a, b) { return a.sentAt < b.sentAt ? 1 : -1; }); if (!msgs.length) return { f: f, msg: null }; if (!f.selectedId || !msgs.some(function (m) { return m.id === f.selectedId; })) f.selectedId = msgs[0].id; return { f: f, msg: msgs.find(function (m) { return m.id === f.selectedId; }) }; }
  function completeOnbActivation(msg, method) {
    const ob = OB(); const now = store.nowIso(); msg.read = true; msg.activatedAt = now;
    const s = (ob.invitations.sent || {})[msg.key]; if (s) { s.activatedAt = now; s.openedAt = s.openedAt || now; s.method = method; } else { ob.invitations.sent[msg.key] = { inviteId: msg.inviteId || 'INV-AC', sentAt: msg.sentAt, deliveredAt: msg.sentAt, resendCount: 0, openedAt: now, activatedAt: now, method: method, code: RW.onb.CODE }; }
    if (msg.kind === 'tenant') { const t = (ob.tenants || []).find(function (x) { return x.id === msg.key.replace('tenant:', ''); }); if (t) t.inviteActivatedAt = now; }
    RW.onb.logInvite(ob, 'Invitation activated', msg.recipientName + ' · ' + msg.roleLabel + ' · ' + (msg.scopeLabel || '') + ' · via ' + (method === 'google' ? 'Google sign-in' : 'email confirmation code') + ' (simulated)');
    store.log({ actor: msg.recipientName, role: msg.roleLabel, action: 'Invitation activated (simulated login)', detail: (msg.inviteId || 'INV-AC') + ' · ' + msg.recipientName + ' · ' + msg.roleLabel + (msg.scopeLabel ? ' · ' + msg.scopeLabel : '') + ' · via ' + (method === 'google' ? 'Google sign-in' : 'email confirmation code') + ' · no real session created', entity: msg.inviteId || 'INV-AC', tag: 'onboarding' });
    store.save();
  }
  H['open-inbox-message'] = function (el) {
    const ob = OB(); const f = RW.onb.ensureInboxFlow(); const msg = (ob.inbox.messages || []).find(function (m) { return m.id === el.dataset.id; }); if (!msg) return;
    f.selectedId = msg.id; f.stage = 'message'; f.error = null; msg.read = true; store.save(); app().render();
  };
  H['inbox-open-login'] = function () { const c = inboxContext(); if (!c.msg) return; c.f.stage = 'login'; c.f.error = null; c.msg.read = true; store.save(); app().render(); };
  H['inbox-send-code'] = async function () {
    const c = inboxContext(); if (!c.msg) return; c.f.error = null; busy('inboxCode'); app().render(); await sleep(750);
    c.f.stage = 'code'; c.f.error = null; idle(); app().render(); ui.toast('Confirmation code sent to ' + c.msg.to + ' (simulated).', 'info', 'Check your email');
  };
  H['inbox-open-google'] = function () { const c = inboxContext(); if (!c.msg) return; c.f.stage = 'google'; c.f.error = null; app().render(); };
  H['inbox-google-continue'] = async function () {
    const c = inboxContext(); if (!c.msg) return; busy('inboxGoogle'); app().render(); await sleep(900);
    completeOnbActivation(c.msg, 'google'); c.f.stage = 'success'; c.f.method = 'google'; c.f.error = null; idle(); app().render(); ui.toast('Signed in as ' + c.msg.recipientName + ' via simulated Google.', 'success', 'Login complete');
  };
  H['inbox-verify-code'] = async function () {
    const c = inboxContext(); if (!c.msg) return; const inp = document.getElementById('otpCode'); const code = inp ? inp.value.trim() : '';
    if (!/^\d{6}$/.test(code)) { c.f.error = 'Enter the six-digit confirmation code from the email.'; app().render(); return; }
    if (code !== String(c.msg.code || RW.onb.CODE)) { c.f.error = 'That code does not match. Check the demo code shown above and try again.'; app().render(); return; }
    c.f.error = null; busy('inboxVerify'); app().render(); await sleep(800);
    completeOnbActivation(c.msg, 'code'); c.f.stage = 'success'; c.f.method = 'code'; idle(); app().render(); ui.toast('Signed in as ' + c.msg.recipientName + ' (simulated).', 'success', 'Code verified');
  };
  H['inbox-back-to-message'] = function () { const c = inboxContext(); if (!c.msg) return; c.f.stage = 'message'; c.f.error = null; app().render(); };
  H['inbox-view-success'] = function () { const c = inboxContext(); if (!c.msg) return; c.f.stage = 'success'; c.f.method = c.msg.method || ((OB().invitations.sent || {})[c.msg.key] || {}).method || 'code'; c.f.error = null; app().render(); };
  H['inbox-open-role'] = function (el) { const map = { owner: 'landlord', manager: 'manager', caretaker: 'caretaker', accountant: 'accountant', tenant: 'tenant' }; const role = map[el.dataset.role] || 'tenant'; app().enterRole(role); };
  H['inbox-signout'] = function () { const c = inboxContext(); if (!c.msg) return; c.f.stage = 'message'; c.f.error = null; c.f.method = null; app().render(); ui.toast('Signed out of the simulated session.', 'info'); };

  /* ------------------------------ go-live --------------------------------- */
  H['onboard-preview-rentrun'] = async function () {
    const ob = OB(); if (!RW.onb.importDone(ob)) { ui.toast('Commit the tenant register first (Step 5).', 'warn'); return; }
    if (!RW.onb.openingDone(ob)) { ui.toast('Confirm the opening position first (Step 6).', 'warn'); return; }
    busy('onbPreview'); app().render(); await sleep(850);
    const lines = ob.tenants.map(function (t) { const u = ob.units.find(function (x) { return x.id === t.unitId; }); const sc = u ? Number(u.serviceCharge) || 0 : 0; return { unitLabel: t.unitLabel, tenantName: t.name, rent: Number(t.rent) || 0, serviceCharge: sc, total: (Number(t.rent) || 0) + sc }; });
    const rentTotal = lines.reduce(function (s, l) { return s + l.rent; }, 0); const serviceTotal = lines.reduce(function (s, l) { return s + l.serviceCharge; }, 0);
    const totals = RW.onb.moneyTotals(ob); const clean = ob.opening.mode === 'start_clean';
    const cutDay = Number(String(ob.opening.cutoverDate).slice(8, 10)) || 1;
    const preview = { at: store.nowIso(), count: lines.length, lines: lines, rentTotal: rentTotal, serviceTotal: serviceTotal, total: rentTotal + serviceTotal, firstBillingDate: ob.opening.firstBillingDate, openingArrears: clean ? 0 : totals.arrears, openingCredits: clean ? 0 : totals.credits, depositsHeld: totals.deposits, shadowRun: !!ob.opening.shadowRun, mode: ob.opening.mode, prorationNote: cutDay !== 1 ? 'Mid-month cutover on ' + fmt.date(ob.opening.cutoverDate) + ': the first invoice will apply the “' + ob.money.rules.proration + '” rule. The preview above shows a full monthly cycle for comparison.' : null };
    ob.goLive.preview = preview; RW.onb.resetSignoff(ob, false);
    onbAudit('First rent-run preview generated', 'First billing ' + fmt.date(preview.firstBillingDate) + ' · ' + preview.count + ' preview invoices · rent KES ' + fmt.num(rentTotal) + ' + service charge KES ' + fmt.num(serviceTotal) + ' = KES ' + fmt.num(preview.total) + ' · opening arrears ' + fmt.num(preview.openingArrears) + ' · credits ' + fmt.num(preview.openingCredits) + ' · deposits held ' + fmt.num(preview.depositsHeld) + ' · PREVIEW ONLY — no invoices issued and no messages sent', 'PREVIEW-AC-001');
    store.save(); idle(); app().render(); ui.toast('First rent-run preview generated — nothing issued.', 'success', 'Preview ready');
  };
  H['onboard-signoff'] = async function () {
    const ob = OB(); const fo = RW.onb.ensureDraft(7); const d = fo.signoffDraft || {}; const nameEl = document.getElementById('signoffName'); if (nameEl) d.name = nameEl.value;
    RW.uiState.flow.onboarding.signoffDraft = d;
    if (!d.name || d.name.trim().length < 2) { fo.signoffError = 'Enter the full name of the person signing off.'; app().render(); return; }
    if (!d.confirm) { fo.signoffError = 'Tick the confirmation to record the sign-off.'; app().render(); return; }
    const r = RW.onb.readiness(ob); const missing = r.gates.filter(function (g) { return g.key !== 'signoff' && !g.done; });
    if (missing.length) { fo.signoffError = 'Complete the remaining gates first: ' + missing.map(function (g) { return g.title; }).join(' · ') + '.'; app().render(); ui.toast('Some go-live gates are not green yet.', 'error'); return; }
    busy('onbSignoff'); fo.signoffError = null; app().render(); await sleep(750);
    const now = store.nowIso(); ob.goLive.signedOffBy = d.name.trim(); ob.goLive.signedOffAt = now; fo.signoffDraft = { name: d.name.trim(), confirm: true };
    onbAudit('Go-live sign-off recorded', d.name.trim() + ' · ' + ob.org.legalName + ' · ' + ob.properties.length + ' propert' + (ob.properties.length === 1 ? 'y' : 'ies') + ' · ' + ob.units.length + ' units · ' + ob.tenants.length + ' tenancies · opening position confirmed · invitations reviewed and test email delivered · first rent run previewed · authorised for launch', 'SIGNOFF-ACACIA');
    store.save(); idle(); app().render(); ui.toast('Sign-off recorded by ' + d.name.trim() + '. The launch button is now enabled.', 'success', 'Signed off');
  };
  H['onboard-go-live'] = async function () {
    const ob = OB(); if (ob.goLive.live) return; const r = RW.onb.readiness(ob); const missing = r.gates.filter(function (g) { return !g.done; });
    if (missing.length) { ui.toast('Not ready to launch: ' + missing.map(function (g) { return g.title; }).join(' · '), 'error'); return; }
    busy('onbGoLive'); app().render(); await sleep(1200);
    const now = store.nowIso(); ob.goLive.live = true; ob.goLive.liveAt = now; ob.invitations.holdTenantInvites = false;
    const c = RW.onb.inviteCounts(ob); const plan = RW.onb.planFor(ob);
    RW.onb.logInvite(ob, 'Workspace went live', ob.org.legalName + ' went live · tenant invitation hold lifted · ' + c.ready + ' invitation' + (c.ready === 1 ? '' : 's') + ' ready to release');
    onbAudit('Workspace went live', ob.org.legalName + ' · Acacia Court · ' + ob.units.length + ' units · ' + ob.tenants.length + ' tenancies · ' + ob.people.length + ' team members · ' + ob.properties.length + ' verified payment route' + (ob.properties.length === 1 ? '' : 's') + ' · plan ' + (plan ? plan.plan + ' for ' + plan.units + ' units' : 'confirmed') + ' · signed off by ' + ob.goLive.signedOffBy + ' · tenant invitation hold lifted', 'GOLIVE-ACACIA');
    store.save(); idle(); app().render(); window.scrollTo({ top: 0, behavior: RW.app.REDUCED ? 'auto' : 'smooth' }); ui.toast('Acacia Court is live. Release the held tenant invitations from Invitations or Inbox & login.', 'success', 'Workspace live');
  };
  H['export-onboarding-summary'] = function () {
    const ob = OB(); const r = RW.onb.readiness(ob); const totals = RW.onb.moneyTotals(ob); const c = RW.onb.inviteCounts(ob); const plan = RW.onb.planFor(ob);
    const lines = [
      { text: 'ONBOARDING & GO-LIVE SUMMARY (SYNTHETIC DEMO)', bold: true, size: 15, gap: 22 }, { text: (ob.org.legalName || 'Acacia Court Apartments') + ' · ' + (ob.goLive.live ? 'LIVE' : r.pct + '% ready'), bold: true, gap: 16 },
      { text: 'Organisation: ' + ob.org.legalName + ' · ' + ob.org.type + ' · billing ' + ob.org.billingEmail + ' · tenure ' + ob.org.tenure, gap: 14 },
      { text: 'Plan at go-live: ' + (plan ? plan.plan + ' · ' + plan.units + ' units · KES ' + fmt.num(plan.exVat) + '/month before VAT (KES ' + fmt.num(plan.incVat) + ' incl. illustrative VAT)' : 'not calculated yet'), gap: 14 },
      { text: 'Properties: ' + ob.properties.map(function (p) { return p.name + ' (' + p.location + ')'; }).join('; ') + ' · ' + ob.units.length + ' units', gap: 14 },
      { text: 'Payment routes: ' + ob.properties.map(function (p) { const rt = ob.money.routes[p.id] || {}; return p.name + ' — ' + (rt.method || '') + ' ' + (rt.paybill || '') + ' [' + (rt.status === 'demo_verified' ? 'demo verified' : 'unverified') + ']'; }).join('; '), gap: 14 },
      { text: 'Team: ' + ob.people.map(function (p) { return p.name + ' (' + (RW.onb.ROLE_INFO[p.role] || {}).short + ', ' + RW.onb.scopeLabel(p.scope, ob) + ')'; }).join('; '), gap: 14 },
      { text: 'Tenancies: ' + ob.tenants.length + ' committed · opening arrears KES ' + fmt.num(totals.arrears) + ' · credits KES ' + fmt.num(totals.credits) + ' · deposits recorded KES ' + fmt.num(totals.deposits), gap: 14 },
      { text: 'Opening position: ' + (ob.opening.confirmed ? 'cutover ' + fmt.date(ob.opening.cutoverDate) + ' · first billing ' + fmt.date(ob.opening.firstBillingDate) + ' · ' + (ob.opening.shadowRun ? 'shadow cycle planned' : 'no shadow cycle') : 'not confirmed'), gap: 14 },
      { text: 'Invitations: ' + c.total + ' recipients · ' + c.sent + ' sent · ' + c.activated + ' activated · ' + c.ready + ' ready · ' + c.held + ' held · ' + c.deferred + ' deferred (no email) · test email ' + (ob.goLive.testEmailSentAt ? 'delivered ' + fmt.dateTime(ob.goLive.testEmailSentAt) : 'not sent'), gap: 14 },
      { text: 'First rent-run preview: ' + (ob.goLive.preview ? ob.goLive.preview.count + ' invoices · KES ' + fmt.num(ob.goLive.preview.total) + ' · PREVIEW ONLY, not issued' : 'not generated'), gap: 14 },
      { text: 'Sign-off: ' + (ob.goLive.signedOffAt ? ob.goLive.signedOffBy + ' · ' + fmt.dateTime(ob.goLive.signedOffAt) : 'not recorded') + ' · Go-live: ' + (ob.goLive.live ? fmt.dateTime(ob.goLive.liveAt) : 'not yet live'), gap: 14 },
      { text: 'Readiness gates: ' + r.done + ' of ' + r.total + ' complete — ' + r.gates.map(function (g) { return (g.done ? '[x] ' : '[ ] ') + g.title; }).join(' · '), gap: 18 },
      { text: 'Login options: email confirmation code or Google. No passwords created or sent. Invitations, test email and sign-in are simulated in this demo. No real funds, emails or documents were sent.', size: 9, bold: true }
    ];
    ui.downloadPdf('acacia-court-onboarding-summary.pdf', 'ONBOARDING & GO-LIVE SUMMARY', lines);
  };
  H['go-golive-demo'] = function () { app().closeAllOverlays(); location.hash = '#/app/onboarding/golive'; };

  /* ====================================================================== */
  /* EVENT LISTENERS — input / change / submit                              */
  /* ====================================================================== */
  document.addEventListener('input', function (ev) {
    const el = ev.target;
    if (!el || !el.matches) return;
    if (el.dataset.bind) {
      setPath(el.dataset.bind, el.value);
      if (el.dataset.bind === 'match.query') { app().renderOverlays(false); setTimeout(function () { const inp = document.getElementById('matchSearch'); if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e1) {} } }, 0); return; }
      if (el.dataset.bind === 'leaseSign.name') { const p = document.getElementById('sigPreview'); if (p) p.textContent = el.value || ' '; return; }
      if (el.dataset.bind === 'estateCost.amount') {
        const box = document.getElementById('costLimitBox'), hint = document.getElementById('costLimitHint'); const n = Number(el.value), lim = st().estate.approvalLimit;
        if (hint) { if (!el.value || !isFinite(n)) hint.innerHTML = 'Enter an amount. Costs <strong>above ' + fmt.kes(lim) + '</strong> require committee approval.'; else if (n > lim) hint.innerHTML = '<strong>' + fmt.kes(n) + ' is above the ' + fmt.kes(lim) + ' limit.</strong> This will be routed to the committee for approval.'; else hint.innerHTML = '<strong>' + fmt.kes(n) + ' is within the ' + fmt.kes(lim) + ' limit.</strong> Record it as actual spending instead; committee approval is only required above the limit.'; }
        if (box) box.className = 'callout ' + (Number(el.value) > lim ? 'success' : 'warn');
        return;
      }
      if (el.dataset.bind === 'estateLevy.perHouse') { const p = document.getElementById('levyTotalPreview'); const n = Number(el.value); if (p) p.textContent = n > 0 ? fmt.kes(n * st().estate.houses) : '—'; return; }
      if (el.dataset.bind === 'maintenanceNew.estimate') { const hint = document.getElementById('maintThresholdHint'), box = document.getElementById('maintThresholdBox'); const n = Number(el.value) || 0; if (hint) hint.innerHTML = app().maintThresholdHint(n); if (box) box.className = 'callout ' + (n > st().meta.approvalThreshold ? 'warn' : 'info'); return; }
      if (el.dataset.bind === 'maintenanceNew.propertyId') return;
      return;
    }
    if (el.id === 'unitRange') { const n = document.getElementById('unitNumber'); if (n) n.value = el.value; updatePricing(); return; }
    if (el.id === 'unitNumber') { updatePricing(); return; }
    if (el.id === 'simIncrease' || el.id === 'simVacancy' || el.id === 'simRelet') { updateSimulator(); return; }
    if (el.dataset.tableFilter) { filterTable(el.dataset.tableFilter); return; }
    if (el.dataset.meterCurrent) {
      const a = st().meterAccounts.find(function (x) { return x.id === el.dataset.meterCurrent; }); const f = meterFlow(); f.current = el.value; if (a) { const live = document.getElementById('meterLive'); if (live) live.innerHTML = RW.caretaker.meterLiveHtml(a, el.value, true); } return;
    }
  });
  document.addEventListener('change', function (ev) {
    const el = ev.target; if (!el || !el.matches) return;
    if (el.id === 'vatToggle') { updatePricing(); return; }
    if (el.id === 'simEffective') { updateSimulator(); return; }
    if (el.dataset.onbCheck) {
      const parts = el.dataset.onbCheck.split('.'); const fo = us().flow.onboarding; if (!fo) return;
      let o = fo; for (let i = 0; i < parts.length - 1; i++) { if (!o[parts[i]]) o[parts[i]] = {}; o = o[parts[i]]; }
      o[parts[parts.length - 1]] = !!el.checked; return;
    }
    if (el.dataset.onbImportFile) {
      const ob = OB(); const file = el.files && el.files[0]; if (!file) return;
      if (ob.import.committed) { ui.toast('Undo the current import before starting another.', 'warn'); return; }
      if (!ob.units.length) { ob.import.error = 'Load the property register (Step 2) before uploading a tenant sheet.'; store.save(); app().render(); return; }
      if (!/\.(csv|xlsx|xls)$/i.test(file.name)) { ob.import.error = 'Unsupported file type “' + file.name + '”. Upload a CSV or Excel (.xlsx / .xls) tenant register.'; ob.import.step = 0; store.save(); app().render(); return; }
      resetImportState(file.name, false);
      onbAudit('Tenant register uploaded (device file metadata only)', file.name + ' · ' + fmt.fileSize(file.size || 0) + ' · demo parser uses the synthetic validation rows · 14 of 14 template columns matched automatically', 'IMP-STAGING');
      store.save(); app().render(); ui.toast('File ready — review the column mapping.', 'success'); return;
    }
    if (el.dataset.bind) {
      setPath(el.dataset.bind, el.value);
      if (el.dataset.bind === 'match.query') { app().renderOverlays(false); setTimeout(function () { const inp = document.getElementById('matchSearch'); if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e1) {} } }, 0); }
      return;
    }
    if (el.dataset.tableFilter) { filterTable(el.dataset.tableFilter); return; }
    if (el.dataset.uploadFile) {
      const f = uploadFlow(); const file = el.files && el.files[0];
      if (file) { f.fileName = file.name; f.isSample = false; f.fileSize = file.size; f.error = null; app().render(); }
      return;
    }
    if (el.dataset.docFile) {
      const f = us().flow.uploadDoc; const file = el.files && el.files[0];
      if (file) { f.fileName = file.name; f.fileSize = file.size; f.isSample = false; f.error = null; app().renderOverlays(false); }
      return;
    }
    if (el.dataset.leaseConsent !== undefined) { if (us().flow.leaseSign) us().flow.leaseSign.consent = el.checked; return; }
    const change = el.dataset.change; if (!change) return;
    if (change === 'set-property') { st().context.propertyId = el.value || null; store.save(); us().ctx.propId = st().context.propertyId; app().handleRoute(); return; }
    if (change === 'statement-owner') { us().flow.statementOwner = el.value; app().render(); return; }
    if (change === 'workspace-owner') {
      us().flow.workspaceOwner = el.value || '';
      if (el.value && st().context.propertyId) { const pr = calc.property(st().context.propertyId); if (pr && pr.ownerId !== el.value) { st().context.propertyId = null; store.save(); } }
      app().handleRoute(); return;
    }
    if (change === 'workspace-property') {
      st().context.propertyId = el.value || null;
      if (el.value && us().flow.workspaceOwner) { const pr = calc.property(el.value); if (pr && pr.ownerId !== us().flow.workspaceOwner) us().flow.workspaceOwner = ''; }
      store.save(); app().handleRoute(); return;
    }
    if (change === 'meter-property') { const f = meterFlow(); const first = st().meterAccounts.find(function (a) { return a.propertyId === el.value; }); if (first) f.accountId = first.id; app().render(); return; }
    if (change === 'meter-account') { const f = meterFlow(); f.accountId = el.value; app().render(); return; }
    if (change === 'toggle-offline') {
      const sy = st().caretakerSync; sy.online = !el.checked; sy.lastMessage = sy.online ? 'Online — changes sync automatically' : 'Offline — changes are saved on this device';
      store.log({ actor: 'Peter Kamau', role: 'Caretaker', action: sy.online ? 'Offline mode disabled' : 'Offline mode enabled', detail: sy.online ? 'Caretaker device back online' : 'Caretaker device working offline · changes queued on device', entity: 'SYNC-PK-0302', tag: 'integration' });
      store.save(); app().render(); ui.toast(sy.online ? 'Back online — new changes sync automatically.' : 'Offline mode on — changes are queued on this device.', 'info');
      return;
    }
    if (change === 'upload-map') { const f = uploadFlow(); f.mapping[el.dataset.field] = el.value; f.error = null; return; }
    if (change === 'onboarding-person-role') {
      const fo = RW.onb.ensureDraft(4); const role = el.value; fo.personDraft.role = role;
      fo.personDraft.scope = role === 'caretaker' ? (OB().properties[0] ? OB().properties[0].id : 'all') : 'all';
      fo.personError = null; app().render(); return;
    }
    if (change === 'onboarding-import-map') { const imp = OB().import; if (!imp.mapping) imp.mapping = {}; imp.mapping[el.dataset.field] = el.value; imp.error = null; store.save(); return; }
    if (change === 'invite-review') {
      const ob = OB(); const fl = RW.onb.ensureInviteFlow(); fl.error = null; ob.invitations.reviewed = !!el.checked;
      if (ob.invitations.reviewed) { RW.onb.logInvite(ob, 'Invitation list reviewed', ob.people.length + ' staff/owner and ' + ob.tenants.length + ' tenant recipients reviewed before sending.'); onbAudit('Invitation list reviewed', ob.people.length + ' staff/owner and ' + ob.tenants.length + ' tenant recipients · email content and tenant hold reviewed', 'INV-AC-REVIEW'); }
      store.save(); app().render(); return;
    }
    if (change === 'invite-hold') {
      const ob = OB(); ob.invitations.holdTenantInvites = !!el.checked;
      RW.onb.logInvite(ob, el.checked ? 'Tenant invitation hold enabled' : 'Tenant invitation hold released', el.checked ? 'Tenant invitations will wait until after go-live.' : 'Tenant invitations can now be released with the next batch.');
      onbAudit(el.checked ? 'Tenant invitation hold enabled' : 'Tenant invitation hold released', 'Acacia Court · tenant invitations ' + (el.checked ? 'held until after go-live' : 'released for sending'), 'INV-AC-HOLD');
      store.save(); app().render(); return;
    }
    if (change === 'estate-notice-template') { const f = estateNoticeFlow(); f.template = el.value; const preset = ESTATE_NOTICE_PRESETS[el.value] || ESTATE_NOTICE_PRESETS.Custom; f.title = preset.title; f.message = preset.message; f.error = null; app().render(); return; }
    if (change === 'maint-new-property') { const f = us().flow.maintenanceNew; f.propertyId = el.value; const u = st().units.find(function (x) { return x.propertyId === f.propertyId && x.status === 'occupied'; }) || st().units.find(function (x) { return x.propertyId === f.propertyId; }); f.unitId = u ? u.id : ''; f.error = null; app().renderOverlays(false); return; }
  });
  document.addEventListener('submit', function (ev) {
    const form = ev.target; if (!form || !form.dataset || !form.dataset.form) return;
    ev.preventDefault();
    if (us().busy) return;
    if (form.dataset.form === 'quote') submitQuoteForm(form);
    if (form.dataset.form === 'walkthrough') submitWalkthroughForm(form);
  });

  /* ====================================================================== */
  /* RUN                                                                    */
  /* ====================================================================== */
  const NO_PREVENT = ['close-drawer', 'close-user-menu'];
  const KEEP_MENU = ['toggle-role-menu', 'toggle-user-menu', 'toggle-notif', 'toggle-public-nav', 'enter-role', 'go-public', 'read-all-notifs', 'open-notif', 'close-public-nav'];
  async function run(action, el, ev) {
    const h = H[action];
    if (!h) { console.warn('RentWyse demo: unhandled action', action); return; }
    const isAnchor = el.tagName === 'A' && el.hasAttribute('href');
    if (!(isAnchor && NO_PREVENT.indexOf(action) !== -1)) ev.preventDefault();
    if (KEEP_MENU.indexOf(action) === -1 && (us().openMenu || us().openNotif)) { us().openMenu = null; us().openNotif = false; }
    try { await h(el, ev); } catch (err) { console.error('RentWyse demo action failed:', action, err); idle(); ui.toast((err && err.message) || 'Something went wrong. The demo state was not changed.', 'error', 'Action failed'); try { app().render(); } catch (e2) {} }
  }
  RW.actions = { run: run, handlers: H, updatePricing: updatePricing, updateSimulator: updateSimulator };

  // Run pricing/simulator bindings after every render so public interactive controls stay live.
  const origRender = RW.app.render;
  RW.app.render = function (route, routeChanged) {
    origRender(route, routeChanged);
    const cur = us().current;
    if (cur && cur.type === 'public' && cur.page === 'pricing') { updatePricing(); }
    if (cur && cur.type === 'public' && cur.page === 'home') {
      const inc = document.getElementById('simIncrease'); // not on home; no-op guard
    }
  };
})();
