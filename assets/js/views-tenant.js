/* RentWyse click-through demo — tenant experience (Amina Wanjiku, Kilimani Heights B-204) */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const V = (RW.views = RW.views || {});
  const UNIT = 'kilimani-B-204', TENANT = 'Amina Wanjiku', INVOICE = 'INV-2026-0304', LEASE_KEY = 'l-amina';

  function S() { return RW.store.state; }
  function unit() { return RW.calc.unit(UNIT); }
  function tenantRequests() { return S().requests.filter(function (r) { return r.unitId === UNIT; }).slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }); }
  function aminaPayments() { return S().payments.filter(function (p) { return p.unitId === UNIT; }); }
  function latestPayment() {
    const ps = aminaPayments().slice().sort(function (a, b) { return (a.date + a.receiptNo) < (b.date + b.receiptNo) ? 1 : -1; });
    return ps[0];
  }
  function docs() { return S().documents.filter(function (d) { return d.unitId === UNIT; }); }
  function leaseDoc() {
    const l = S().leases[LEASE_KEY];
    const existing = docs().find(function (d) { return d.id === 'DOC-LEASE-AMINA'; });
    if (l.status === 'signed') {
      if (existing) return existing;
      return { id: 'DOC-LEASE-AMINA', unitId: UNIT, name: 'Lease renewal 2026-27 — signed.pdf', type: 'Lease', status: 'signed', uploadedAt: (l.signedAt || '2026-03-02').slice(0, 10), size: '261 KB', source: 'Tenant e-signature' };
    }
    return { id: 'DOC-LEASE-DRAFT', unitId: UNIT, name: 'Lease renewal 2026-27 — draft for signature.pdf', type: 'Lease', status: 'awaiting', uploadedAt: '2026-02-20', size: '248 KB', source: S().meta.org };
    // note: awaiting lease is computed, not persisted until signed
  }
  function checklist() {
    const l = S().leases[LEASE_KEY];
    const ds = docs();
    const req = S().documentRequests.find(function (r) { return r.unitId === UNIT && r.id === 'DR-2026-014'; });
    const hasId = ds.some(function (d) { return d.type === 'National ID'; });
    const hasRes = ds.some(function (d) { return d.type === 'Proof of residence'; });
    return [
      { key: 'lease', label: 'Lease renewal 2026/27', hint: l.status === 'signed' ? 'Signed copy stored' : 'Awaiting your signature', done: l.status === 'signed', action: l.status === 'signed' ? '' : 'open-lease-sign' },
      { key: 'id', label: 'National ID (synthetic)', hint: hasId ? 'Uploaded' : 'Requested — not yet uploaded', done: hasId, action: hasId ? '' : 'open-doc-upload', type: 'National ID' },
      { key: 'proof', label: 'Proof of payment', hint: 'February receipt RCT-88412 received', done: true },
      { key: 'residence', label: 'Updated proof of residence', hint: hasRes || (req && req.status === 'fulfilled') ? 'Uploaded and request fulfilled' : 'Requested by management · due 10 Mar 2026', done: hasRes || (req && req.status === 'fulfilled'), action: (hasRes || (req && req.status === 'fulfilled')) ? '' : 'open-doc-upload', type: 'Proof of residence' }
    ];
  }

  /* ====================================================================== */
  /* TENANT HOME                                                            */
  /* ====================================================================== */
  V.home = function () {
    const st = S();
    const u = unit();
    const inv = RW.calc.invoice(INVOICE);
    const invStatus = RW.calc.invoiceStatus(inv);
    const bal = RW.calc.invoiceBalance(inv);
    const last = latestPayment();
    const lastInv = last ? RW.calc.invoice(last.invoiceId) : null;
    const reqs = tenantRequests();
    const openReqs = reqs.filter(function (r) { return ['Resolved', 'Closed'].indexOf(r.status) === -1; });
    const resolvedUnrated = reqs.filter(function (r) { return r.status === 'Resolved' && !r.rating; });
    const cl = checklist();
    const doneCount = cl.filter(function (x) { return x.done; }).length;
    const lease = st.leases[LEASE_KEY];
    const docReq = st.documentRequests.find(function (r) { return r.unitId === UNIT && r.status === 'pending'; });
    const notice = st.tenantNotices[0];
    const actions = ui.btn('Pay now', { action: 'go', icon: 'card', variant: 'primary', attrs: 'data-screen="pay"' }) +
      ui.btn('View invoice', { action: 'open-invoice', icon: 'file', attrs: 'data-id="' + INVOICE + '"' });

    const balHtml = '<div class="card card-pad tenant-hero gold-top">' +
      '<div class="flex justify-between items-start gap12 wrap" style="margin-bottom:10px"><div><span class="eyebrow dark" style="margin-bottom:4px">Current balance</span><div class="tenant-balance' + (bal === 0 ? ' zero' : '') + '">' + fmt.kes(bal) + '</div><p class="small muted" style="margin:4px 0 0">' + (bal ? 'Due on ' + fmt.date(inv.dueDate) + ' · includes utilities' : 'Your account is up to date') + '</p></div><div class="right">' + ui.chip(invStatus) + '<p class="small muted" style="margin:8px 0 0">' + (bal ? 'After the 5-day grace period' : 'Thank you') + '</p></div></div>' +
      '<div class="tenant-due-row"><div><span class="label" style="margin:0">Open invoice</span><strong class="mono" style="font-size:13px">' + INVOICE + '</strong></div><div><span class="label" style="margin:0">Next due date</span><strong>' + fmt.date(inv.dueDate) + '</strong></div><div><span class="label" style="margin:0">Unit</span><strong>Kilimani Heights · ' + e(u.label) + '</strong></div></div>' +
      '<div class="btn-row" style="margin-top:16px">' + (bal > 0 ? ui.btn('Pay now', { action: 'go', icon: 'card', variant: 'gold', attrs: 'data-screen="pay"' }) : '') + ui.btn('View invoice', { action: 'open-invoice', icon: 'file', attrs: 'data-id="' + INVOICE + '"' }) + ui.btn('Request service', { action: 'go-service', icon: 'wrench', attrs: 'data-category=""' }) + '</div></div>';

    const invoiceCard = '<div class="card card-pad"><div class="card-head"><div><h3>Rent invoice · March 2026</h3><p class="sub">Issued 25 Feb 2026 from your lease terms</p></div><span class="ref-code">' + INVOICE + '</span></div>' +
      '<div class="summary-rows">' + inv.lines.map(function (l) { return '<div><span>' + e(l.desc) + '</span><span class="amount">' + fmt.kes(l.amount) + '</span></div>'; }).join('') +
      '<div><span>Penalty ' + (inv.penalty ? '(accrued: ' + fmt.kes(inv.penalty.accrued) + ' — ' + e(inv.penalty.status) + ')' : '') + '</span><span class="amount">' + (inv.penalty ? fmt.kes(inv.penalty.accrued) + ' <span class="chip chip-review nodot">Pending</span>' : 'KES 0') + '</span></div>' +
      '<div class="total"><span>Total due</span><span class="amount">' + fmt.kes(inv.total) + '</span></div></div>' +
      '<div class="flex justify-between items-center wrap gap8" style="margin-top:12px"><span class="small muted">' + RW.icon('info', 13) + ' Due 5 Mar · grace period 5 days · penalty 5% after grace (max KES 5,000)</span><button type="button" class="link-btn" data-action="open-invoice" data-id="' + INVOICE + '">Invoice details</button></div></div>';

    const payCard = last ? '<div class="card card-pad"><div class="card-head"><div><h3>Last payment</h3><p class="sub">' + (last.simulated ? 'Simulated M-Pesa payment' : 'Reconciled automatically from the M-Pesa feed') + '</p></div>' + ui.chip('paid', 'Receipted') + '</div>' +
      '<div class="flex justify-between items-center gap12 wrap"><div class="list-main"><span class="list-ic">' + RW.icon('receipt', 16) + '</span><div><b>' + fmt.kes(last.amount) + ' · ' + fmt.date(last.date) + '</b><p>' + e(last.method) + ' · ' + e(last.receiptNo) + (lastInv ? ' · ' + e(lastInv.period) : '') + '</p></div></div><button type="button" class="btn sm" data-action="open-receipt" data-id="' + last.id + '">View receipt</button></div></div>' : '';

    const requestsCard = '<div class="card card-pad"><div class="card-head"><div><h3>Open service requests</h3><p class="sub">' + openReqs.length + ' open · ' + reqs.length + ' total</p></div><button type="button" class="btn sm" data-action="go" data-screen="requests">View all ' + RW.icon('right', 14) + '</button></div>' +
      (openReqs.length || resolvedUnrated.length ? '<div class="list">' + openReqs.concat(resolvedUnrated).slice(0, 3).map(function (r) {
        return '<div class="list-item"><div class="list-main"><span class="list-ic ' + (r.status === 'Resolved' ? '' : 'gold') + '">' + RW.icon(r.category === 'Water' ? 'drop' : r.category === 'Electricity' ? 'zap' : 'wrench', 15) + '</span><div><b>' + e(r.title) + '</b><p>' + e(r.id) + ' · ' + e(r.status === 'Submitted' ? 'Submitted — awaiting assignment' : r.status === 'In progress' ? 'In progress · ' + e(r.assignedTo || '') : 'Resolved · awaiting your rating') + '</p></div></div><div class="list-side">' + ui.chip(r.status) + '</div></div>';
      }).join('') + '</div><div class="btn-row" style="margin-top:14px"><button type="button" class="btn sm" data-action="go-service" data-category="noise">' + RW.icon('volume', 14) + 'Report noise</button><button type="button" class="btn sm" data-action="go-service" data-category="">' + RW.icon('plus', 14) + 'Request service</button></div>' : ui.empty('wrench', 'No open requests', 'Report a repair, water, electricity, noise or security issue and track it here.')) + '</div>';

    const noticeCard = '<div class="card card-pad"><div class="card-head"><div><h3>Notice from management</h3><p class="sub">' + fmt.date(notice.publishedAt) + ' · ' + e(notice.from) + '</p></div><span class="chip chip-pending nodot">' + e(notice.tag) + '</span></div>' +
      '<div class="notice-box"><span class="list-ic gold">' + RW.icon('drop', 16) + '</span><div><b style="font-family:var(--display);font-size:16px;color:var(--forest)">' + e(notice.title) + '</b><p class="small" style="margin:4px 0 0;color:#465146">' + e(notice.body) + '</p></div></div>' +
      (st.tenantNotices[1] ? '<details class="faq-item" style="margin-top:10px"><summary style="padding:10px 12px;font-size:12px">' + e(st.tenantNotices[1].title) + '</summary><div class="faq-body" style="padding:0 12px 12px;font-size:12px">' + e(st.tenantNotices[1].body) + '</div></details>' : '') + '</div>';

    const unitCard = '<div class="card card-pad"><div class="flex items-center gap12" style="margin-bottom:12px"><span class="role-ic">' + RW.icon('building', 20) + '</span><div><span class="tag">Property &amp; unit</span><h3 style="margin:2px 0 0;font-size:19px">Kilimani Heights / ' + e(u.label) + '</h3></div></div>' +
      '<dl class="kv left"><dt>Unit type</dt><dd>' + e(u.type) + ' · ' + u.beds + ' bedroom</dd><dt>Monthly rent</dt><dd>' + fmt.kes(u.rent) + '</dd><dt>Utilities (current)</dt><dd>' + fmt.kes(u.utilities) + '</dd><dt>Lease ends</dt><dd>' + fmt.date(u.leaseEnd) + '</dd><dt>Manager</dt><dd>Mwangaza Property Services</dd></dl></div>';

    const leaseCard = '<div class="card card-pad"><div class="card-head"><div><h3>Lease &amp; documents</h3><p class="sub">' + e(lease.title) + ' · ' + e(lease.period) + '</p></div>' + ui.chip(lease.status === 'signed' ? 'signed' : 'unsigned', lease.status === 'signed' ? 'Signed' : 'Unsigned') + '</div>' +
      '<div class="flex justify-between items-center" style="margin-bottom:10px"><span class="small muted">Document checklist</span><span class="small strong" style="color:var(--forest)">' + doneCount + ' of ' + cl.length + ' complete</span></div>' +
      '<div class="progress thin" style="margin-bottom:12px"><span style="width:' + Math.round(doneCount / cl.length * 100) + '%"></span></div>' +
      '<div class="checklist">' + cl.map(function (x) {
        return '<div class="check-row ' + (x.done ? 'done' : '') + '"><span class="check-dot">' + RW.icon(x.done ? 'check' : 'clock', 12) + '</span><div><b>' + e(x.label) + '</b><span>' + e(x.hint) + '</span></div>' + (!x.done && x.action ? '<button type="button" class="link-btn" data-action="' + x.action + '"' + (x.type ? ' data-type="' + e(x.type) + '"' : '') + '>' + (x.key === 'lease' ? 'Sign' : 'Upload') + '</button>' : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="btn-row" style="margin-top:14px">' + (lease.status === 'signed' ? ui.btn('Open lease', { action: 'go', icon: 'file', attrs: 'data-screen="lease"', variant: 'primary', size: 'sm' }) : ui.btn('Sign lease', { action: 'open-lease-sign', icon: 'edit', variant: 'primary', size: 'sm' })) + ui.btn('Open lease', { action: 'go', icon: 'file', attrs: 'data-screen="lease"', size: 'sm' }) + ui.btn('Upload document', { action: 'open-doc-upload', icon: 'upload', size: 'sm' }) + '</div></div>';

    return ui.pageHead({ eyebrow: 'Tenant home · ' + fmt.date(st.meta.demoDate), title: 'Good morning, Amina', sub: 'Kilimani Heights / ' + e(u.label) + ' · Your rent, documents and requests in one place.', actions: actions }) +
      (docReq ? '<div class="alert-banner warn">' + '<span class="alert-ic">' + RW.icon('upload', 18) + '</span><div class="alert-body"><strong>Document requested: ' + e(docReq.title) + '</strong><p>' + e(docReq.description) + ' Due ' + fmt.date(docReq.dueDate) + '.</p></div><div class="alert-actions"><button type="button" class="btn sm primary" data-action="open-doc-upload" data-type="Proof of residence">Upload document</button></div></div>' : '') +
      '<div class="grid sidebar"><div class="stack">' + balHtml + invoiceCard + payCard + noticeCard + requestsCard + '</div>' +
      '<div class="stack">' + unitCard + leaseCard + '</div></div>';
  };

  /* ====================================================================== */
  /* TENANT PAY FLOW                                                        */
  /* ====================================================================== */
  function getPayFlow() {
    const f = RW.uiState.flow;
    if (!f.pay) f.pay = { step: 0, mode: 'full', custom: '', phone: '0712 345 678', prompt: null, error: null, success: null };
    return f.pay;
  }
  V.pay = function () {
    const flow = getPayFlow();
    const inv = RW.calc.invoice(INVOICE);
    const bal = RW.calc.invoiceBalance(inv);
    const currency = fmt.kes;

    // Completed state after simulated payment
    if (flow.success) {
      const pay = RW.calc.payment(flow.success.paymentId);
      const stNow = RW.calc.invoiceStatus(inv);
      const balNow = RW.calc.invoiceBalance(inv);
      return ui.pageHead({ eyebrow: 'Tenant · Pay rent', title: 'Payment complete', sub: 'Simulated M-Pesa payment · no real money moved.' }) +
        ui.stepper(['Amount', 'Phone', 'M-Pesa prompt', 'Receipt'], 4) +
        '<div class="grid sidebar"><div class="stack"><div class="card card-pad gold-top"><div class="success-mark">' + RW.icon('check', 22) + '</div><span class="eyebrow dark" style="margin-bottom:6px">Simulated payment confirmed</span><h2 style="font-size:28px;margin-bottom:6px">' + currency(flow.success.amount) + ' received</h2>' +
        '<p class="small muted">A receipt has been issued, the payment is in the ledger and the invoice is now <strong>' + ui.statusLabel(stNow) + '</strong>' + (balNow ? ' with ' + fmt.kes(balNow) + ' still outstanding.' : (inv.credit ? ' with a credit of ' + fmt.kes(inv.credit) + '.' : '.')) + '</p>' +
        '<div class="callout warn">' + RW.icon('shield', 18) + '<div><strong>Simulated M-Pesa payment.</strong> No STK push was sent to a real phone and no money moved. The production boundary is the M-Pesa Daraja STK Push and callback adapter.</div></div>' +
        '<div class="table-wrap"><table class="tbl compact"><tbody><tr><td>Receipt number</td><td class="num"><span class="ref-code">' + e(pay.receiptNo) + '</span></td></tr><tr><td>M-Pesa reference (simulated)</td><td class="num"><span class="ref-code">' + e(pay.ref) + '</span></td></tr><tr><td>Applied to invoice</td><td class="num"><span class="ref-code">' + INVOICE + '</span></td></tr><tr><td>Phone</td><td class="num">' + e(pay.phone) + '</td></tr><tr><td>New invoice balance</td><td class="num"><strong>' + fmt.kes(balNow) + '</strong></td></tr></tbody></table></div>' +
        '<div class="btn-row" style="margin-top:16px"><button type="button" class="btn primary" data-action="open-receipt" data-id="' + pay.id + '">' + RW.icon('receipt', 15) + 'View receipt</button><button type="button" class="btn" data-action="go" data-screen="statement">View statement</button><button type="button" class="btn" data-action="go" data-screen="home">Back to home</button></div></div>' +
        '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">What changed in the ledger</h3></div></div><div class="timeline">' +
        '<div class="tl-item done"><span class="tl-dot"></span><div><b>Payment recorded</b><span>' + fmt.kes(flow.success.amount) + ' · ' + e(pay.ref) + ' · simulated M-Pesa</span><time>' + fmt.dateTime(pay.reconciledAt) + '</time></div></div>' +
        '<div class="tl-item done"><span class="tl-dot"></span><div><b>Receipt ' + e(pay.receiptNo) + ' issued</b><span>Downloadable and shareable from the receipt drawer</span></div></div>' +
        '<div class="tl-item done"><span class="tl-dot"></span><div><b>Invoice ' + INVOICE + ' updated</b><span>Status: ' + ui.statusLabel(stNow) + (balNow ? ' · balance ' + fmt.kes(balNow) : '') + '</span></div></div>' +
        '<div class="tl-item done"><span class="tl-dot"></span><div><b>Owner ledger &amp; analytics refreshed</b><span>Owner statement, Zoho Books sync queue and dashboards read the same record</span></div></div>' +
        '<div class="tl-item current"><span class="tl-dot"></span><div><b>Zoho Books sync queue</b><span>' + e(pay.receiptNo) + ' is ready in the demo Zoho Books queue</span></div></div>' +
        '</div></div></div>' +
        '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Payment summary</h3></div></div><dl class="kv left"><dt>Amount</dt><dd>' + currency(flow.success.amount) + '</dd><dt>Method</dt><dd>M-Pesa (simulated)</dd><dt>Phone</dt><dd>' + e(flow.phone) + '</dd><dt>Invoice</dt><dd>' + INVOICE + '</dd><dt>Status</dt><dd>' + ui.chip(stNow) + '</dd></dl><div class="split-note">A copy of this receipt is stored in your documents and statement.</div><div class="btn-row" style="margin-top:14px"><button type="button" class="btn sm" data-action="open-receipt" data-id="' + pay.id + '">Open receipt</button></div></div></div>';
    }

    // Nothing outstanding and no payment made in this session
    if (bal <= 0 && flow.step === 0) {
      return ui.pageHead({ eyebrow: 'Tenant · Pay rent', title: 'You are all paid for March', sub: 'There is no balance outstanding on ' + INVOICE + '.' }) +
        '<div class="card card-pad narrow center"><div class="success-mark">' + RW.icon('check', 22) + '</div><h3>Nothing to pay right now</h3><p class="muted small">Your March invoice has been settled. If you make another payment it will be held as tenant credit.</p><div class="btn-row" style="justify-content:center"><button type="button" class="btn" data-action="open-invoice" data-id="' + INVOICE + '">View invoice</button><button type="button" class="btn" data-action="go" data-screen="statement">View statement</button></div></div>';
    }

    const step = flow.step;
    let panel = '';
    if (step === 0) {
      const full = flow.mode === 'full';
      panel = '<div class="card card-pad"><div class="card-head"><div><h3>1. Choose how much to pay</h3><p class="sub">Invoice ' + INVOICE + ' · due ' + fmt.date(inv.dueDate) + '</p></div>' + ui.chip(RW.calc.invoiceStatus(inv)) + '</div>' +
        (flow.error ? '<div class="form-error" role="alert">' + e(flow.error) + '</div>' : '') +
        '<label class="pay-option ' + (full ? 'selected' : '') + '"><input type="radio" name="paymode" value="full" ' + (full ? 'checked' : '') + ' data-action="pay-mode" data-mode="full"><div><b>Pay the full balance</b><span>' + fmt.kes(bal) + (inv.paid ? ' · after ' + fmt.kes(inv.paid) + ' already paid' : ' · March rent ' + fmt.kes(inv.lines[0].amount) + ' + utilities ' + fmt.kes(inv.total - inv.lines[0].amount)) + '</span></div><strong>' + fmt.kes(bal) + '</strong></label>' +
        '<label class="pay-option ' + (!full ? 'selected' : '') + '"><input type="radio" name="paymode" value="partial" ' + (!full ? 'checked' : '') + ' data-action="pay-mode" data-mode="partial"><div><b>Enter a partial amount</b><span>Pay part now; the balance stays on the invoice until settled.</span></div></label>' +
        (!full ? '<div class="field" style="margin-top:12px;max-width:280px"><label for="payCustom">Amount to pay</label><div class="input-group"><span class="prefix">KES</span><input class="input" id="payCustom" type="number" min="1" max="200000" step="1" inputmode="numeric" placeholder="e.g. 30000" value="' + e(flow.custom || '') + '" data-bind="pay.custom"></div><span class="hint">Minimum KES 1 · maximum KES 200,000 per simulated payment. Overpayment is held as tenant credit.</span></div>' : '') +
        '<div class="split-note">' + RW.icon('info', 13) + ' In the real product you could also choose another open invoice or a saved payment method. Only one open invoice belongs to this demo unit.</div>' +
        '<div class="btn-row" style="margin-top:16px"><button type="button" class="btn primary" data-action="pay-next">Continue to phone ' + RW.icon('right', 15) + '</button><button type="button" class="btn" data-action="go" data-screen="home">Cancel</button></div></div>';
    } else if (step === 1) {
      const amt = Number(flow.amount) || 0;
      panel = '<div class="card card-pad"><div class="card-head"><div><h3>2. Confirm your M-Pesa phone number</h3><p class="sub">The simulated STK prompt would be sent to this number.</p></div>' + ui.chip(RW.calc.invoiceStatus(inv)) + '</div>' +
        (flow.error ? '<div class="form-error" role="alert">' + e(flow.error) + '</div>' : '') +
        '<div class="pay-summary-strip"><div><span class="label">Paying</span><strong>' + fmt.kes(amt) + '</strong></div><div><span class="label">Toward</span><strong>' + INVOICE + '</strong></div><div><span class="label">Balance after</span><strong>' + (amt >= bal ? (amt > bal ? 'Credit ' + fmt.kes(amt - bal) : 'KES 0') : fmt.kes(bal - amt)) + '</strong></div></div>' +
        '<div class="field" style="max-width:340px;margin-top:16px"><label for="payPhone">M-Pesa phone number</label><div class="input-group"><span class="prefix">+254</span><input class="input" id="payPhone" type="tel" inputmode="tel" autocomplete="tel" value="' + e(flow.phone) + '" data-bind="pay.phone" placeholder="0712 345 678"></div><span class="hint">Synthetic demo number. No real STK prompt is sent and no phone number leaves this browser.</span></div>' +
        '<div class="callout info">' + RW.icon('shield', 18) + '<div><strong>Simulated payment.</strong> The next screen is a local simulation of an M-Pesa STK prompt. You will choose whether the simulated customer enters the PIN or the prompt fails.</div></div>' +
        '<div class="btn-row" style="margin-top:16px"><button type="button" class="btn primary" data-action="pay-prompt" data-busy="payPrompt">' + RW.icon('card', 15) + 'Prompt me on M-Pesa</button><button type="button" class="btn" data-action="pay-back">Back</button><button type="button" class="btn plain" data-action="pay-cancel">Cancel</button></div></div>';
    } else if (step === 2) {
      const amt = Number(flow.amount) || 0;
      if (flow.error) {
        panel = '<div class="card card-pad"><div class="card-head"><div><h3>3. M-Pesa prompt</h3><p class="sub">Simulated STK prompt · ' + e(flow.phone) + '</p></div><span class="chip chip-overdue">Failed</span></div>' +
          '<div class="alert-banner">' + '<span class="alert-ic">' + RW.icon('alert', 18) + '</span><div class="alert-body"><strong>Prompt could not be completed</strong><p>' + e(flow.error) + '</p></div></div>' +
          '<p class="small muted">No payment was recorded and no receipt was issued. This is a simulated provider error; you can retry the prompt or change the amount.</p>' +
          '<div class="btn-row"><button type="button" class="btn primary" data-action="pay-prompt" data-busy="payPrompt">' + RW.icon('refresh', 15) + 'Retry prompt</button><button type="button" class="btn" data-action="pay-back">Change amount</button><button type="button" class="btn plain" data-action="pay-cancel">Cancel</button></div></div>';
      } else {
        panel = '<div class="card card-pad"><div class="card-head"><div><h3>3. Waiting for you on M-Pesa</h3><p class="sub">Simulated M-Pesa STK prompt · no real payment is requested</p></div><span class="chip chip-pending">Prompt pending</span></div>' +
          '<div class="stk-card"><div class="stk-phone" aria-hidden="true"><div class="stk-screen"><div class="stk-top">' + RW.icon('card', 16) + ' M-PESA <span class="pill" style="padding:1px 6px;font-size:8px">SIMULATED</span></div><div class="stk-amount">' + fmt.kes(amt) + '</div><div class="stk-merchant">Mwangaza Property Services</div><div class="stk-ref">' + INVOICE + ' · ' + e(unit().label) + '</div><div class="stk-pin"><span></span><span></span><span></span><span></span></div><div class="stk-wait">' + ui.spinner('Waiting for PIN') + '</div></div></div>' +
          '<div class="stk-copy"><span class="eyebrow dark">STK-style pending state</span><h3 style="font-size:24px;margin-bottom:4px">Prompt sent to ' + e(flow.phone) + '</h3><p class="small muted">Ask the customer to enter their M-Pesa PIN on their phone. In this demo, nothing was actually sent — choose the simulated outcome below.</p>' +
          '<dl class="kv left" style="margin:14px 0"><dt>Amount</dt><dd>' + fmt.kes(amt) + '</dd><dt>Invoice</dt><dd>' + INVOICE + '</dd><dt>Transaction</dt><dd><span class="ref-code">' + e(flow.prompt && flow.prompt.transactionId || 'STK-000000') + '</span></dd><dt>Boundary</dt><dd>M-Pesa Daraja STK Push (simulated)</dd></dl>' +
          '<div class="demo-control-box"><span class="label">Simulation controls</span><div class="btn-row"><button type="button" class="btn gold" data-action="pay-simulate" data-busy="payConfirm">' + RW.icon('check', 15) + 'Simulate payment success</button><button type="button" class="btn sm danger" data-action="pay-fail" data-busy="payConfirm">Simulate failed prompt</button></div><p class="tiny muted" style="margin:8px 0 0">Simulate payment success records a <strong>Simulated M-Pesa payment</strong>, issues a receipt and updates the ledger.</p></div>' +
          '<div class="btn-row" style="margin-top:14px"><button type="button" class="btn plain" data-action="pay-cancel">Cancel payment</button></div></div></div></div>';
      }
    }

    return ui.pageHead({ eyebrow: 'Tenant · Pay rent', title: 'Pay your rent', sub: 'Invoice ' + INVOICE + ' · March 2026 · Kilimani Heights B-204. A simulated M-Pesa journey from invoice to receipt.', actions: '<button type="button" class="btn" data-action="open-invoice" data-id="' + INVOICE + '">' + RW.icon('file', 15) + 'View invoice</button>' }) +
      ui.stepper(['Amount', 'Phone', 'M-Pesa prompt', 'Receipt'], step) +
      '<div class="grid sidebar"><div>' + panel + '</div>' +
      '<div class="stack"><div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Invoice in context</h3></div>' + ui.chip(RW.calc.invoiceStatus(inv)) + '</div><dl class="kv left"><dt>Invoice</dt><dd class="mono" style="font-size:12px">' + INVOICE + '</dd><dt>Tenant</dt><dd>' + TENANT + '</dd><dt>Unit</dt><dd>Kilimani Heights · ' + e(unit().label) + '</dd><dt>Due date</dt><dd>' + fmt.date(inv.dueDate) + '</dd><dt>Total</dt><dd>' + fmt.kes(inv.total) + '</dd><dt>Paid to date</dt><dd>' + fmt.kes(inv.paid) + '</dd><dt>Balance</dt><dd>' + fmt.kes(bal) + '</dd></dl><div class="split-note">' + (inv.penalty ? 'A late-payment penalty is pending review and is not included in the balance.' : 'No penalty has accrued. Grace period: 5 days after the due date.') + '</div></div>' +
      '<div class="card card-pad soft"><div class="card-head"><div><h3 style="font-size:16px">What this simulates</h3></div></div><div class="timeline"><div class="tl-item done"><span class="tl-dot"></span><div><b>Prompt sent</b><span>STK push to the phone number on the tenancy record</span></div></div><div class="tl-item ' + (step >= 2 ? 'current' : '') + '"><span class="tl-dot"></span><div><b>Customer enters PIN</b><span>Pending, success or provider error</span></div></div><div class="tl-item"><span class="tl-dot"></span><div><b>Callback received</b><span>Payment recorded, auto-matched and receipted</span></div></div><div class="tl-item"><span class="tl-dot"></span><div><b>Ledger updated</b><span>Invoice cleared, owner statement and analytics refresh</span></div></div></div></div></div></div>';
  };

  /* ====================================================================== */
  /* TENANT REQUESTS                                                        */
  /* ====================================================================== */
  function requestRank(status) {
    if (status === 'Resolved' || status === 'Closed') return 4;
    if (status === 'Awaiting approval') return 3;
    if (status === 'In progress') return 2;
    if (status === 'Assigned') return 1;
    return 0;
  }
  V.requests = function () {
    const reqs = tenantRequests();
    const highlight = RW.uiState.flow.highlightRequest;
    const open = reqs.filter(function (r) { return ['Resolved', 'Closed'].indexOf(r.status) === -1; }).length;
    const cards = reqs.map(function (r) {
      const rank = requestRank(r.status);
      const activeStep = rank >= 4 ? 4 : (rank === 3 ? 3 : rank);
      const isResolved = rank >= 4;
      return '<div class="card card-pad request-card' + (highlight === r.id ? ' highlight' : '') + '" id="req-' + e(r.id) + '">' +
        '<div class="flex justify-between items-start gap12 wrap" style="margin-bottom:10px"><div><span class="tag">' + e(r.category) + ' · ' + e(r.id) + '</span><h3 style="font-size:20px;margin:3px 0 3px">' + e(r.title) + '</h3><p class="small muted" style="margin:0">Submitted ' + fmt.dateTime(r.createdAt) + (r.assignedTo ? ' · Assigned to ' + e(r.assignedTo) : '') + '</p></div><div class="btn-row">' + ui.chip(r.priority, r.priority) + ui.chip(r.status) + '</div></div>' +
        '<p class="small" style="color:#3f4a42;margin-bottom:14px">' + e(r.description) + '</p>' +
        '<div style="padding:12px 14px;background:var(--paper);border:1px solid var(--line);border-radius:11px;margin-bottom:14px">' + ui.stepper(['Submitted', 'Assigned', 'In progress', 'Resolved'], activeStep) + '<div class="small muted" style="margin-top:-8px">' + (isResolved ? 'Resolved on ' + fmt.dateTime(r.resolvedAt) + ' by ' + e(r.assignedTo || 'the team') + '.' : r.status === 'Submitted' ? 'Waiting for the caretaker or manager to accept and assign this request.' : 'The team is working on it. You will see each update here.') + '</div></div>' +
        (r.timeline && r.timeline.length ? '<div class="timeline" style="margin-bottom:12px">' + r.timeline.map(function (t, i) { const cur = i === r.timeline.length - 1 && !isResolved; return '<div class="tl-item ' + (cur ? 'current' : 'done') + '"><span class="tl-dot"></span><div><b>' + e(t.label) + '</b><span>' + e(t.note || '') + ' · ' + e(t.actor) + '</span><time>' + fmt.dateTime(t.at) + '</time></div></div>'; }).join('') + '</div>' : '') +
        (r.photos && (r.photos.before || r.photos.after) ? '<div class="grid two" style="gap:10px;margin-bottom:12px">' + (r.photos.before ? '<div class="photo-ph filled" style="min-height:64px;padding:9px">' + RW.icon('camera', 16) + '<span>Before photo placeholder attached</span></div>' : '') + (r.photos.after ? '<div class="photo-ph filled" style="min-height:64px;padding:9px">' + RW.icon('camera', 16) + '<span>After photo placeholder attached</span></div>' : '') + '</div>' : '') +
        (r.comments && r.comments.length ? '<div class="comment-list">' + r.comments.map(function (c) { return '<div class="comment"><div class="flex justify-between gap8 wrap"><b>' + e(c.author) + ' <span class="muted" style="font-weight:400">· ' + e(c.role) + '</span></b><span class="tiny muted">' + fmt.dateTime(c.at) + '</span></div><p>' + e(c.text) + '</p></div>'; }).join('') + '</div>' : '') +
        '<div class="comment-form"><label class="sr-only" for="comment-' + e(r.id) + '">Add a comment to ' + e(r.id) + '</label><input class="input" id="comment-' + e(r.id) + '" type="text" placeholder="Add a comment or update…" maxlength="400"><button type="button" class="btn sm primary" data-action="add-request-comment" data-id="' + e(r.id) + '">' + RW.icon('message', 14) + 'Add comment</button></div>' +
        (isResolved ? '<div class="rating-box"><div><b>' + (r.rating ? 'You rated this resolution ' + r.rating + ' out of 5' : 'How was the resolution?') + '</b><span class="small muted">' + (r.rating ? (r.ratingComment || 'Thanks — your rating is recorded against this request.') : 'Your rating helps the manager review contractor and caretaker performance.') + '</span></div><div class="stars" role="group" aria-label="Rate the resolution">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="' + (r.rating >= n ? 'on' : '') + '" data-action="rate-request" data-id="' + e(r.id) + '" data-rating="' + n + '" aria-label="Rate ' + n + ' out of 5">' + RW.icon('star', 20) + '</button>'; }).join('') + '</div></div>' : '<div class="small muted" style="margin-top:4px">' + RW.icon('info', 13) + ' You can rate the resolution once the request is marked Resolved.</div>') +
        '</div>';
    }).join('');
    if (highlight) setTimeout(function () { const el = document.getElementById('req-' + highlight); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); RW.uiState.flow.highlightRequest = null; }, 80);
    return ui.pageHead({ eyebrow: 'Tenant · Service requests', title: 'Requests &amp; repairs', sub: open + ' open request' + (open === 1 ? '' : 's') + ' · ' + reqs.length + ' total. Track each request from Submitted through Assigned and In progress to Resolved, then rate the resolution.', actions: '<button type="button" class="btn primary" data-action="go-service" data-category="">' + RW.icon('plus', 15) + 'Request service</button><button type="button" class="btn" data-action="go-service" data-category="noise">' + RW.icon('volume', 15) + 'Report noise</button>' }) +
      (cards || ui.empty('wrench', 'No requests yet', 'Request a repair, report a water or electricity issue, or raise a noise or security concern.'));
  };

  V['service-new'] = function () {
    const f = (RW.uiState.flow.service = RW.uiState.flow.service || { category: '', description: '', access: 'Any time (8am–6pm)', photo: false, error: null });
    if (RW.uiState.prefillCategory) { f.category = RW.uiState.prefillCategory; RW.uiState.prefillCategory = null; }
    if (RW.uiState.prefillNoise) { f.category = 'Noise'; RW.uiState.prefillNoise = null; }
    const cats = [['Repair', 'wrench', 'A broken or faulty item in the unit'], ['Water', 'drop', 'Leak, low pressure or no water'], ['Electricity', 'zap', 'Power, sockets or lighting'], ['Noise', 'volume', 'Neighbour or building noise'], ['Security', 'shield', 'Gate, access or safety concern'], ['Other', 'more', 'Anything else']];
    return ui.pageHead({ eyebrow: 'Tenant · Service request', title: f.category === 'Noise' ? 'Report noise' : 'Request service', sub: 'Tell us what is happening and when the team can access the unit. You will see each status change on the timeline.', actions: '<button type="button" class="btn" data-action="go" data-screen="requests">' + RW.icon('left', 15) + 'Back to requests</button>' }) +
      '<div class="grid sidebar"><div class="card card-pad">' +
      (f.error ? '<div class="form-error" role="alert">' + RW.icon('alert', 14) + ' ' + e(f.error) + '</div>' : '') +
      '<div class="field"><span class="field-label">1. What is the request about?</span><div class="cat-grid" role="radiogroup" aria-label="Request category">' + cats.map(function (c) {
        return '<button type="button" role="radio" aria-checked="' + (f.category === c[0] ? 'true' : 'false') + '" class="cat-tile' + (f.category === c[0] ? ' selected' : '') + '" data-action="service-cat" data-cat="' + c[0] + '"><span class="cat-ic">' + RW.icon(c[1], 19) + '</span><b>' + c[0] + '</b><span>' + c[2] + '</span></button>';
      }).join('') + '</div></div>' +
      '<div class="field" style="margin-top:16px"><label for="svcDesc">2. Describe the issue</label><textarea class="textarea" id="svcDesc" maxlength="700" rows="4" placeholder="' + (f.category === 'Noise' ? 'e.g. Loud music from the courtyard since 10:30pm…' : 'e.g. The kitchen tap is dripping continuously…') + '" data-bind="service.description">' + e(f.description) + '</textarea><span class="hint">Include what you have already tried, if anything. Minimum 10 characters.</span></div>' +
      '<div class="grid two" style="gap:14px;margin-top:14px"><div class="field"><label for="svcAccess">3. Preferred access time</label><select class="select" id="svcAccess" data-bind="service.access">' + ['Any time (8am–6pm)', 'Morning (8am–12pm)', 'Afternoon (12pm–4pm)', 'Evening (4pm–7pm)', 'Weekend only'].map(function (o) { return '<option' + (f.access === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><span class="field-label">4. Add a photo <span class="hint">Optional placeholder</span></span><button type="button" class="photo-ph' + (f.photo ? ' filled' : '') + '" style="width:100%;cursor:pointer;min-height:76px" data-action="service-photo">' + RW.icon(f.photo ? 'check' : 'camera', 19) + '<strong>' + (f.photo ? 'Photo placeholder added' : 'Add photo placeholder') + '</strong><span>' + (f.photo ? 'front_door_issue.jpg · synthetic' : 'Tap to attach a synthetic placeholder') + '</span></button></div></div>' +
      '<div class="btn-row" style="margin-top:18px"><button type="button" class="btn primary" data-action="service-submit" data-busy="serviceSubmit">' + RW.icon('send', 15) + 'Submit request</button><button type="button" class="btn" data-action="go" data-screen="requests">Cancel</button></div></div>' +
      '<div class="stack"><div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:16px">What happens after you submit</h3></div></div><div class="timeline">' +
      [['Submitted', 'Your request is logged with a reference and appears on your home screen.'], ['Assigned', 'The caretaker or manager accepts it and assigns internal staff or a contractor.'], ['In progress', 'The team records the visit, cost estimate and any note for you.'], ['Resolved', 'The team uploads completion evidence. You get notified and can rate the resolution.']].map(function (s, i) {
        return '<div class="tl-item ' + (i === 0 ? 'current' : '') + '"><span class="tl-dot"></span><div><b>' + s[0] + '</b><span>' + s[1] + '</span></div></div>';
      }).join('') + '</div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">For noise &amp; sensor alerts</h3></div></div><p class="small muted">Noise reports from tenants are reviewed alongside the Block B courtyard sensor. If you submit a noise report, the caretaker can see the sensor reading for that time, acknowledge the alert and escalate an incident to the manager.</p></div>' +
      '<div class="card card-pad soft"><div class="callout warn" style="margin:0">' + RW.icon('alert', 18) + '<div><strong>Immediate danger?</strong> Contact estate security or emergency services first. This demo does not dispatch help or send messages to a real team.</div></div></div></div></div>';
  };

  /* ====================================================================== */
  /* TENANT LEASE & DOCUMENTS                                               */
  /* ====================================================================== */
  V.lease = function () {
    const l = S().leases[LEASE_KEY];
    const cl = checklist();
    const ds = docs();
    const leaseDocObj = leaseDoc();
    const allDocs = [leaseDocObj].concat(ds);
    const req = S().documentRequests.find(function (r) { return r.unitId === UNIT && r.id === 'DR-2026-014'; });
    const signed = l.status === 'signed';
    const actions = (signed ? '<button type="button" class="btn" data-action="download-lease">' + RW.icon('download', 15) + 'Download signed copy</button>' : '<button type="button" class="btn primary" data-action="open-lease-sign">' + RW.icon('edit', 15) + 'Sign lease</button>') +
      '<button type="button" class="btn" data-action="open-doc-upload">' + RW.icon('upload', 15) + 'Upload document</button>' +
      '<button type="button" class="btn" data-action="download-lease-summary">' + RW.icon('download', 15) + 'Lease summary PDF</button>';
    const auditEvents = [{ label: 'Lease renewal prepared', at: '2026-02-20T11:15:00', actor: S().meta.org }, { label: 'Sent to tenant for signature', at: '2026-02-20T11:18:00', actor: S().meta.org }].concat(l.audit && l.audit.length > 2 ? l.audit.slice(2) : []);
    ds.forEach(function (d) { auditEvents.push({ label: 'Document uploaded — ' + d.type, at: d.uploadedAt + 'T10:00:00', actor: d.source || 'Amina Wanjiku' }); });
    auditEvents.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    const terms = [
      ['Rent', fmt.kes(l.rent) + ' per month', 'Current rent ' + fmt.kes(l.currentRent) + ' · 5% adjustment on renewal'],
      ['Due date', '5th day of each month', 'Rent is due in advance'],
      ['Grace period', l.graceDays + ' days after the due date', 'No penalty applies during the grace period'],
      ['Penalty type', e(l.penaltyType), l.penaltyRate + '% of outstanding rent'],
      ['Penalty frequency', e(l.penaltyFrequency), 'Not compounded within the same month'],
      ['Maximum penalty', fmt.kes(l.penaltyMax), 'Per month, if configured in the lease'],
      ['Notice period', l.noticeDays + ' days', 'Written notice by either party'],
      ['Source clause', e(l.clause), 'Penalty terms are applied only from the signed lease']
    ];
    return ui.pageHead({ eyebrow: 'Tenant · Lease & documents', title: 'Lease &amp; documents', sub: 'Your lease summary, renewal signature, key money terms and the documents management has requested.', actions: actions }) +
      (signed ? '' : '<div class="alert-banner warn"><span class="alert-ic">' + RW.icon('edit', 18) + '</span><div class="alert-body"><strong>Your lease renewal is waiting for signature</strong><p>The renewal runs ' + e(l.period) + '. Signing takes about a minute and stores a signed copy in your documents.</p></div><div class="alert-actions"><button type="button" class="btn sm primary" data-action="open-lease-sign">Review &amp; sign lease</button></div></div>') +
      '<div class="grid sidebar"><div class="stack"><div class="card card-pad">' +
      '<div class="card-head"><div><span class="tag">Lease renewal · ' + e(l.id) + '</span><h3 style="font-size:23px;margin:3px 0 2px">' + e(l.title) + '</h3><p class="sub">' + e(l.period) + ' · Kilimani Heights, Unit ' + e(unit().label) + '</p></div>' + ui.chip(signed ? 'signed' : 'unsigned', signed ? 'Signed' : 'Unsigned') + '</div>' +
      '<div class="lease-parties"><div><span class="label">Landlord / manager</span><strong>' + e(S().meta.org) + '</strong><span>Managing agent for Grace Kimani</span></div><div><span class="label">Tenant</span><strong>' + e(l.tenantName) + '</strong><span>Synthetic tenant · Unit B-204</span></div></div>' +
      '<h4 style="margin:18px 0 8px;font-size:15px">Key terms preview</h4><div class="table-wrap"><table class="tbl compact"><thead><tr><th>Term</th><th>Value</th><th>Note</th></tr></thead><tbody>' + terms.map(function (t) { return '<tr><td><strong>' + t[0] + '</strong></td><td>' + t[1] + '</td><td class="muted">' + t[2] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="card-note">' + RW.icon('info', 13) + ' This is a synthetic lease summary, not a complete lease document or legal advice. Penalties apply only as set out in the signed lease and applicable law.</p>' +
      (signed ? '<div class="signed-strip"><div><span class="label" style="margin:0">Signed copy stored</span><strong>' + e(l.signatureName) + '</strong><span>Signed ' + fmt.dateTime(l.signedAt) + ' · typed electronic signature placeholder</span></div><span class="success-mark" style="margin:0">' + RW.icon('check', 19) + '</span></div>' : '<div class="btn-row" style="margin-top:16px"><button type="button" class="btn primary" data-action="open-lease-sign">' + RW.icon('edit', 15) + 'Sign lease</button><button type="button" class="btn" data-action="download-lease-summary">' + RW.icon('download', 15) + 'Download summary</button></div>') +
      '</div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3>Document checklist</h3><p class="sub">' + cl.filter(function (x) { return x.done; }).length + ' of ' + cl.length + ' complete</p></div></div><div class="checklist">' + cl.map(function (x) {
        return '<div class="check-row ' + (x.done ? 'done' : '') + '"><span class="check-dot">' + RW.icon(x.done ? 'check' : 'clock', 12) + '</span><div><b>' + e(x.label) + '</b><span>' + e(x.hint) + '</span></div>' + (!x.done && x.action ? '<button type="button" class="link-btn" data-action="' + x.action + '"' + (x.type ? ' data-type="' + e(x.type) + '"' : '') + '>' + (x.key === 'lease' ? 'Sign' : 'Upload') + '</button>' : '') + '</div>';
      }).join('') + '</div></div></div>' +
      '<div class="stack"><div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Documents</h3><p class="sub">' + allDocs.length + ' files on this unit</p></div></div><div class="list">' + allDocs.map(function (d) {
        const st = d.status === 'signed' ? 'signed' : d.status === 'received' ? 'received' : 'awaiting';
        return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon('file', 15) + '</span><div><b>' + e(d.name) + '</b><p>' + e(d.type) + ' · ' + e(d.size || '') + ' · ' + (d.uploadedAt ? fmt.date(d.uploadedAt) : '') + '</p></div></div><div class="list-side">' + ui.chip(st === 'awaiting' ? 'pending' : 'synced', st === 'awaiting' ? 'Awaiting signature' : st === 'received' ? 'Received' : 'Signed copy stored') + '<button type="button" class="link-btn" data-action="view-doc" data-id="' + e(d.id) + '">View</button></div></div>';
      }).join('') + '</div></div>' +
      '<div class="card card-pad' + (req && req.status === 'pending' ? ' gold-top' : '') + '"><div class="card-head"><div><h3 style="font-size:17px">Requested by management</h3><p class="sub">' + (req ? 'Request ' + e(req.id) : 'No open requests') + '</p></div>' + (req ? ui.chip(req.status === 'pending' ? 'review' : 'paid', req.status === 'pending' ? 'Requested' : 'Fulfilled') : '') + '</div>' +
      (req ? '<p class="small" style="margin-bottom:6px"><strong>' + e(req.title) + '</strong></p><p class="small muted">' + e(req.description) + ' Due ' + fmt.date(req.dueDate) + '.</p>' + (req.status === 'pending' ? '<button type="button" class="btn sm primary" data-action="open-doc-upload" data-type="Proof of residence">' + RW.icon('upload', 14) + 'Upload proof of residence</button>' : '<span class="badge-soft">' + RW.icon('check', 13) + 'Fulfilled ' + (req.fulfilledAt ? fmt.date(req.fulfilledAt) : '') + '</span>') : '<p class="small muted" style="margin:0">Nothing else has been requested.</p>') + '</div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Document audit timeline</h3></div></div><div class="timeline">' + auditEvents.map(function (a, i) { return '<div class="tl-item ' + (i === 0 ? 'current' : 'done') + '"><span class="tl-dot"></span><div><b>' + e(a.label) + '</b><span>' + e(a.actor || '') + '</span><time>' + fmt.dateTime(a.at) + '</time></div></div>'; }).join('') + '</div></div></div></div>';
  };

  /* ====================================================================== */
  /* TENANT STATEMENT                                                       */
  /* ====================================================================== */
  function tenantLedger() {
    const events = [];
    S().invoices.filter(function (i) { return i.unitId === UNIT && i.status !== 'draft'; }).forEach(function (i) {
      events.push({ date: i.issueDate || i.dueDate, sort: (i.issueDate || i.dueDate) + 'T08:00:00', desc: 'Invoice ' + i.id + ' — ' + i.period + ' (rent & utilities)', ref: i.id, debit: i.total, credit: 0 });
    });
    aminaPayments().forEach(function (p) {
      events.push({ date: p.date, sort: p.date + 'T' + (p.reconciledAt ? String(p.reconciledAt).slice(11, 19) || '12:00:00' : '12:00:00'), desc: 'Payment received — ' + p.method + (p.simulated ? ' (simulated)' : '') + ' · receipt ' + p.receiptNo, ref: p.receiptNo, debit: 0, credit: p.amount, paymentId: p.id });
    });
    events.sort(function (a, b) { return a.sort < b.sort ? -1 : a.sort > b.sort ? 1 : 0; });
    let bal = 0;
    events.forEach(function (ev) { bal += ev.debit - ev.credit; ev.balance = bal; });
    return events;
  }
  V.statement = function () {
    const events = tenantLedger();
    const totalDebit = events.reduce(function (s, ev) { return s + ev.debit; }, 0);
    const totalCredit = events.reduce(function (s, ev) { return s + ev.credit; }, 0);
    const bal = totalDebit - totalCredit;
    const inv = RW.calc.invoice(INVOICE);
    return ui.pageHead({ eyebrow: 'Tenant · Statement', title: 'Your statement', sub: 'Kilimani Heights / B-204 · Every invoice, payment and receipt on one running account.', actions: '<button type="button" class="btn" data-action="export-tenant-statement" data-format="pdf">' + RW.icon('download', 15) + 'Download PDF</button><button type="button" class="btn" data-action="export-tenant-statement" data-format="csv">' + RW.icon('download', 15) + 'Export CSV</button>' }) +
      '<div class="kpi-grid">' + ui.kpi({ label: 'Total billed', value: fmt.kes(totalDebit), sub: 'Invoices issued to this unit', icon: 'file' }) + ui.kpi({ label: 'Total paid', value: fmt.kes(totalCredit), sub: 'Receipted payments', icon: 'wallet', tone: 'dark' }) + ui.kpi({ label: 'Current balance', value: fmt.kes(bal), sub: bal ? 'Due ' + fmt.date(inv.dueDate) + ' · ' + ui.statusLabel(RW.calc.invoiceStatus(inv)) : (inv.credit ? 'Credit ' + fmt.kes(inv.credit) : 'Account up to date'), icon: 'coins', tone: bal ? 'gold' : '' }) + '</div>' +
      '<div class="card"><div class="card-head card-pad" style="padding-bottom:8px"><div><h3>Running account</h3><p class="sub">Synthetic tenant ledger · newest last · all values in KES</p></div><span class="badge-soft">' + RW.icon('shield', 13) + 'Auditable record</span></div>' +
      '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Date</th><th>Reference</th><th>Description</th><th class="num">Debit</th><th class="num">Credit</th><th class="num">Balance</th><th></th></tr></thead><tbody>' +
      events.map(function (ev) {
        return '<tr><td class="nowrap">' + fmt.date(ev.date) + '</td><td><span class="ref-code">' + e(ev.ref) + '</span></td><td>' + e(ev.desc) + '</td><td class="num">' + (ev.debit ? fmt.kes(ev.debit) : '—') + '</td><td class="num" style="color:var(--green)">' + (ev.credit ? fmt.kes(ev.credit) : '—') + '</td><td class="num"><strong>' + fmt.kes(ev.balance) + '</strong></td><td class="right">' + (ev.paymentId ? '<button type="button" class="link-btn" data-action="open-receipt" data-id="' + ev.paymentId + '">Receipt</button>' : (ev.ref.indexOf('INV-') === 0 ? '<button type="button" class="link-btn" data-action="open-invoice" data-id="' + e(ev.ref) + '">Invoice</button>' : '')) + '</td></tr>';
      }).join('') +
      '<tr class="total-row"><td colspan="3">Closing balance</td><td class="num">' + fmt.kes(totalDebit) + '</td><td class="num">' + fmt.kes(totalCredit) + '</td><td class="num">' + fmt.kes(bal) + '</td><td></td></tr></tbody></table></div></div>' +
      '<p class="card-note">' + RW.icon('info', 13) + ' This statement is generated from the same ledger the manager and accountant use. Simulated payments appear immediately. In production, the statement would be read-only and tenant-scoped on the server.</p>';
  };
})();
