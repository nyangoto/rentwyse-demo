/* RentWyse click-through demo — accountant reconciliation, statement upload, Zoho Books and eTIMS */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const V = (RW.views = RW.views || {});
  function S() { return RW.store.state; }
  function F() { return RW.uiState.flow; }
  const A = (RW.accountant = RW.accountant || {});

  /* ====================================================================== */
  /* RECONCILIATION WORKSPACE                                               */
  /* ====================================================================== */
  V.recon = function () {
    const rec = S().reconciliation;
    const st = RW.calc.reconStats();
    const auto = rec.autoMatches;
    const proposed = st.proposed, accepted = st.accepted, manual = st.openManual;
    const upload = rec.statementUpload;
    const maxConf = 100;

    const kpis = '<div class="recon-state-grid">' +
      '<div class="state-card auto"><span class="state-ic">' + RW.icon('sparkle', 22) + '</span><div><span class="label">Matched automatically</span><div class="state-val">' + auto.length + '</div><p>' + proposed.length + ' proposal' + (proposed.length === 1 ? '' : 's') + ' to accept · ' + accepted.length + ' accepted</p></div></div>' +
      '<div class="state-card manual"><span class="state-ic">' + RW.icon('search', 22) + '</span><div><span class="label">Needs manual match</span><div class="state-val">' + manual.length + '</div><p>' + fmt.kes(manual.reduce(function (s, q) { return s + q.amount; }, 0)) + ' waiting for a person</p></div></div>' +
      '<div class="state-card excluded"><span class="state-ic">' + RW.icon('trash', 22) + '</span><div><span class="label">Excluded or duplicate</span><div class="state-val">' + st.excluded.length + '</div><p>Removed from the ledger, kept for audit</p></div></div>' +
      '</div>';

    const progressCard = '<div class="card card-pad dark recon-progress"><div class="flex justify-between items-start gap16 wrap"><div><span class="eyebrow" style="color:#e1c879;margin-bottom:4px">Reconciliation progress</span><div class="recon-pct">' + st.progress + '<small>%</small></div><p class="small" style="color:#bcc8ba;margin:4px 0 0">' + (st.progress >= 100 ? 'Queue clear — all tracked items reconciled.' : st.resolved + ' of 6 tracked items resolved · ' + (manual.length + proposed.length) + ' still to resolve') + '</p></div><div class="recon-progress-side"><div class="progress dark" style="width:210px;max-width:100%"><span style="width:' + st.progress + '%"></span></div><div class="small" style="color:#c4d0c2;margin-top:8px">' + RW.icon('shield', 13) + ' Every manual decision records who, what and why</div><div class="btn-row" style="margin-top:12px"><button type="button" class="btn gold sm" data-action="go" data-screen="upload">' + RW.icon('upload', 14) + 'Upload bank statement</button><button type="button" class="btn ghost sm" data-action="export-recon">' + RW.icon('download', 14) + 'Export queue CSV</button></div></div></div></div>';

    const autoCards = auto.map(function (a) {
      const inv = RW.calc.invoice(a.invoiceId);
      const u = RW.calc.unit(a.unitId);
      if (a.status === 'accepted') {
        const pay = a.paymentId ? RW.calc.payment(a.paymentId) : null;
        return '<div class="match-card accepted"><div class="match-head"><div class="list-main"><span class="list-ic">' + RW.icon('check', 16) + '</span><div><b>' + fmt.kes(a.amount) + ' · ' + e(a.payer) + '</b><p><span class="ref-code">' + e(a.ref) + '</span> · ' + e(a.method) + ' · ' + fmt.dateTime(a.date) + '</p></div></div><div class="btn-row">' + ui.chip('accepted', 'Matched') + '</div></div>' +
          '<div class="match-body"><div class="match-path"><span>' + e(a.ref) + '</span>' + RW.icon('right', 14) + '<span class="ref-code">' + e(a.invoiceId) + '</span>' + RW.icon('right', 14) + '<span>Receipt <strong>' + e(a.receiptNo || (pay && pay.receiptNo) || '—') + '</strong></span></div>' +
          '<p class="small muted" style="margin:8px 0 0">Accepted by ' + e(a.acceptedBy || 'Grace Atieno') + ' on ' + fmt.dateTime(a.acceptedAt || '2026-03-01T10:00:00') + ' · ' + a.confidence + '% confidence at proposal time · ' + e(u ? unitText(a.unitId) : '') + '</p><div class="btn-row" style="margin-top:10px">' + (pay ? '<button type="button" class="btn sm" data-action="open-receipt" data-id="' + pay.id + '">' + RW.icon('receipt', 14) + 'View receipt ' + e(pay.receiptNo) + '</button>' : '') + '<button type="button" class="btn sm plain" data-action="open-invoice" data-id="' + a.invoiceId + '">Invoice</button></div></div></div>';
      }
      return '<div class="match-card proposed"><div class="match-head"><div class="list-main"><span class="list-ic gold">' + RW.icon(a.method === 'M-Pesa' ? 'card' : 'wallet', 16) + '</span><div><b>' + fmt.kes(a.amount) + ' · ' + e(a.payer) + '</b><p><span class="ref-code">' + e(a.ref) + '</span> · ' + e(a.phone || 'No phone') + ' · ' + fmt.dateTime(a.date) + '</p></div></div><div class="match-conf"><span class="label">Confidence</span><div class="conf-bar"><span style="width:' + Math.min(100, a.confidence / maxConf * 100) + '%"></span></div><b>' + a.confidence + '%</b></div></div>' +
        '<div class="proposed-invoice"><div><span class="label">Proposed invoice</span><b class="mono" style="font-size:13px">' + e(a.invoiceId) + '</b><span class="small muted" style="display:block">' + e(inv ? inv.tenantName : a.payer) + ' · ' + e(u ? unitText(a.unitId) : '') + ' · due ' + fmt.date(inv ? inv.dueDate : '') + '</span></div><div class="right"><span class="label">Invoice balance</span><b>' + fmt.kes(inv ? RW.calc.invoiceBalance(inv) : a.amount) + '</b>' + (inv ? ui.chip(RW.calc.invoiceStatus(inv)) : '') + '</div></div>' +
        '<div class="match-reasons"><span class="label">Why this match is confident</span><ul class="check-list">' + a.reasons.map(function (r) { return '<li>' + RW.icon('check', 14) + '<span>' + e(r) + '</span></li>'; }).join('') + '</ul></div>' +
        '<div class="btn-row" style="margin-top:14px"><button type="button" class="btn primary" data-action="accept-auto" data-id="' + a.id + '" data-busy="accept-' + a.id + '">' + RW.icon('check', 15) + 'Accept match</button><button type="button" class="btn" data-action="override-auto" data-id="' + a.id + '" data-busy="accept-' + a.id + '">' + RW.icon('edit', 15) + 'Override</button><span class="small muted">Accepting issues a receipt and updates the invoice, owner ledger and Zoho queue.</span></div></div>';
    }).join('');

    const manualCards = manual.map(function (q) {
      return '<div class="match-card manual"><div class="match-head"><div class="list-main"><span class="list-ic gold">' + RW.icon(q.method === 'M-Pesa' ? 'card' : 'wallet', 16) + '</span><div><b>' + fmt.kes(q.amount) + ' · ' + e(q.payer) + '</b><p><span class="ref-code">' + e(q.ref) + '</span> · ' + e(q.method) + ' · ' + e(q.source) + ' · ' + fmt.dateTime(q.date) + '</p></div></div>' + ui.chip('unmatched', 'Needs manual match') + '</div>' +
        '<div class="manual-reason">' + RW.icon('alert', 15) + '<span><strong>Why it is here:</strong> ' + e(q.reason) + (q.narrative ? ' · Narrative: “' + e(q.narrative) + '”' : '') + '</span></div>' +
        (q.suggestionInvoiceId ? '<div class="suggest-row"><div><span class="label">Likely match</span><span class="small">' + e(q.suggestionLabel) + '</span></div><button type="button" class="btn sm primary" data-action="open-match" data-id="' + q.id + '">' + RW.icon('search', 14) + 'Find match</button></div>' : '<div class="btn-row"><button type="button" class="btn sm primary" data-action="open-match" data-id="' + q.id + '">' + RW.icon('search', 14) + 'Find match</button></div>') + '</div>';
    }).join('');

    const excludedRows = st.excluded.map(function (x) {
      return '<div class="excluded-item"><div class="flex justify-between items-center gap8 wrap"><span class="ref-code">' + e(x.ref) + '</span>' + (x.status === 'duplicate' ? ui.chip('excluded', 'Duplicate') : ui.chip('malformed', 'Malformed')) + '</div><b>' + (typeof x.amount === 'number' ? fmt.kes(x.amount) : e(String(x.amount))) + ' · ' + e(x.payer) + '</b><span class="small muted">' + e(x.source) + (x.narrative ? ' · ' + e(x.narrative) : '') + '</span><p>' + e(x.reason) + '</p></div>';
    }).join('');

    return ui.pageHead({ eyebrow: 'Accountant · Grace Atieno', title: 'Reconciliation workspace', sub: 'Automation proposes the obvious matches. You accept or override them, and every manual decision records who changed what and why.', actions: '<button type="button" class="btn" data-action="export-recon">' + RW.icon('download', 15) + 'Export queue CSV</button><button type="button" class="btn primary" data-action="go" data-screen="upload">' + RW.icon('upload', 15) + 'Upload bank statement</button>' }) +
      kpis + progressCard +
      '<div class="grid sidebar"><div class="stack">' +
      '<div class="card card-pad" id="autoSection"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">State 1</span><h3 style="font-size:20px">Matched automatically</h3><p class="sub">Clear matches show the proposed invoice and the reasons. You keep the final say.</p></div><span class="chip chip-' + (proposed.length ? 'review' : 'synced') + '">' + proposed.length + ' awaiting acceptance</span></div>' + (autoCards || ui.empty('sparkle', 'No automatic matches in the queue', 'New M-Pesa and bank feed items will appear here.')) + '</div>' +
      '<div class="card card-pad" id="manualSection"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">State 2</span><h3 style="font-size:20px">Needs manual match</h3><p class="sub">Missing or incorrect references never get forced into a ledger. Search by tenant, unit or invoice and confirm with a reason.</p></div><span class="chip chip-' + (manual.length ? 'unmatched' : 'synced') + '">' + manual.length + ' open</span></div>' +
      (manualCards || '<div class="badge-soft">' + RW.icon('check', 13) + 'Manual queue is clear — every payment has been matched or excluded.</div>') +
      (!upload && manual.some(function (q) { return q.source === 'Statement upload'; }) === false ? '<div class="upload-cta"><div class="list-main"><span class="list-ic gold">' + RW.icon('upload', 17) + '</span><div><b>Have a bank statement with messy rows?</b><p>Upload the synthetic statement, map columns, validate duplicates and malformed amounts, then match the valid rows here.</p></div></div><button type="button" class="btn primary sm" data-action="go" data-screen="upload">Upload bank statement ' + RW.icon('right', 14) + '</button></div>' : '') +
      '</div></div>' +
      '<div class="stack">' +
      '<div class="card card-pad" id="excludedSection"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">State 3</span><h3 style="font-size:20px">Excluded or duplicate</h3><p class="sub">Kept out of the ledger, kept in the audit trail.</p></div><span class="chip chip-neutral">' + st.excluded.length + '</span></div>' +
      (st.excluded.length ? '<div class="excluded-list">' + excludedRows + '</div>' : ui.empty('trash', 'Nothing excluded', 'Duplicates and malformed rows will be listed here.')) +
      (upload ? '<div class="callout info" style="margin-bottom:0">' + RW.icon('file', 17) + '<div><strong>Statement imported:</strong> ' + e(upload.fileName) + ' · ' + upload.valid + ' valid rows queued · ' + upload.duplicates + ' duplicate · ' + upload.malformed + ' malformed. <button type="button" class="link-btn" data-action="go" data-screen="upload">Upload another</button></div></div>' : '') + '</div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">How matching works</h3></div></div><div class="timeline"><div class="tl-item done"><span class="tl-dot"></span><div><b>Signals checked together</b><span>M-Pesa receipt or bank reference, amount, payer phone or account name, property and unit reference, invoice number, transaction date</span></div></div><div class="tl-item done"><span class="tl-dot"></span><div><b>Confident match → accept or override</b><span>Reasons and confidence are always shown; nothing is accepted silently</span></div></div><div class="tl-item current"><span class="tl-dot"></span><div><b>Low confidence → manual queue</b><span>Search, select an invoice, record why, confirm</span></div></div><div class="tl-item"><span class="tl-dot"></span><div><b>Audit event recorded</b><span>Who changed what and why, linked to the receipt and invoice</span></div></div></div><div class="btn-row" style="margin-top:12px"><button type="button" class="btn sm" data-action="go" data-screen="audit">Open audit trail ' + RW.icon('right', 13) + '</button></div></div>' +
      '</div></div>';
  };
  function unitText(unitId) { const u = RW.calc.unit(unitId); return u ? u.label + ' · ' + RW.calc.property(u.propertyId).name : '—'; }

  /* ------------------------------ manual match modal ------------------------------ */
  function matchContext() {
    const f = F();
    if (!f.match) return null;
    const rec = S().reconciliation;
    let item = null, kind = f.match.kind;
    if (kind === 'auto') item = rec.autoMatches.find(function (a) { return a.id === f.match.itemId; });
    else item = rec.manualQueue.find(function (q) { return q.id === f.match.itemId; });
    return { f: f.match, item: item, kind: kind };
  }
  function openInvoicesForSearch() {
    return S().invoices.filter(function (i) {
      if (i.status === 'draft') return false;
      const p = RW.calc.property(i.propertyId);
      return p && p.model === 'client' && RW.calc.invoiceBalance(i) > 0;
    });
  }
  function matchModalHtml() {
    const ctx = matchContext();
    if (!ctx || !ctx.item) return ui.empty('search', 'Payment not found', 'It may already have been matched.');
    const f = ctx.f, item = ctx.item, kind = ctx.kind;
    const query = (f.query || '').trim().toLowerCase();
    const all = openInvoicesForSearch();
    const results = all.filter(function (i) {
      if (!query) return false;
      const u = RW.calc.unit(i.unitId);
      const hay = (i.id + ' ' + i.tenantName + ' ' + (u ? u.label + ' ' + u.tenantPhone : '') + ' ' + RW.calc.property(i.propertyId).name + ' ' + i.total).toLowerCase();
      return hay.indexOf(query) !== -1;
    }).slice(0, 14);
    const selected = f.selectedInvoiceId ? RW.calc.invoice(f.selectedInvoiceId) : null;
    const suggestion = item.suggestionInvoiceId ? RW.calc.invoice(item.suggestionInvoiceId) : null;
    let html = '<div class="match-modal-pay"><div><span class="label">Payment to reconcile</span><b>' + fmt.kes(item.amount) + ' · ' + e(item.payer) + '</b><span class="small muted" style="display:block">' + e(item.method) + (item.phone ? ' · ' + e(item.phone) : '') + ' · ' + fmt.dateTime(item.date) + (item.source ? ' · ' + e(item.source) : '') + '</span></div><div class="right"><span class="ref-code">' + e(item.ref) + '</span><span class="small muted" style="display:block;margin-top:4px">' + e(item.narrative || item.reason || '') + '</span></div></div>';
    if (kind === 'auto') html += '<div class="callout warn" style="margin-top:12px">' + RW.icon('edit', 17) + '<div><strong>Overriding the proposed match.</strong> The automatic proposal was ' + e(item.invoiceId) + '. Choose a different invoice and record why.</div></div>';
    html += '<div class="field" style="margin-top:14px"><label for="matchSearch">Search tenant, unit, phone or invoice number</label><div class="search-box" style="max-width:none">' + RW.icon('search', 15) + '<input class="input" id="matchSearch" type="search" autocomplete="off" placeholder="e.g. Wambua, B-209, INV-2026-0309" value="' + e(f.query || '') + '" data-bind="match.query" data-autofocus></div></div>';
    if (!query) {
      html += '<div class="match-hint">' + RW.icon('search', 18) + '<span>Start typing a name, unit or invoice number. Try <strong>Wambua</strong>, <strong>B-209</strong> or <strong>0312</strong>.</span></div>';
    } else if (!results.length) {
      html += '<div class="match-hint">' + RW.icon('info', 18) + '<span>No open invoice matches “' + e(f.query) + '”. Check the spelling or search by invoice number.</span></div>';
    } else {
      html += '<div class="match-results" role="listbox" aria-label="Matching open invoices">' + results.map(function (i) {
        const u = RW.calc.unit(i.unitId);
        const sel = f.selectedInvoiceId === i.id;
        const bal = RW.calc.invoiceBalance(i);
        const diff = item.amount - bal;
        return '<button type="button" role="option" aria-selected="' + (sel ? 'true' : 'false') + '" class="match-result' + (sel ? ' selected' : '') + '" data-action="select-match-invoice" data-id="' + i.id + '"><span class="mr-radio">' + (sel ? RW.icon('check', 12) : '') + '</span><span class="mr-main"><b>' + e(i.tenantName) + ' <span class="muted" style="font-weight:400">· ' + e(u ? u.label : '') + '</span></b><small>' + e(RW.calc.property(i.propertyId).name) + ' · <span class="mono">' + e(i.id) + '</span> · due ' + fmt.date(i.dueDate) + '</small></span><span class="mr-side"><b>' + fmt.kes(bal) + '</b><small>' + (diff === 0 ? '<span style="color:var(--green);font-weight:700">Exact amount</span>' : diff > 0 ? 'Overpayment ' + fmt.kes(diff) : 'Short by ' + fmt.kes(-diff)) + '</small></span></button>';
      }).join('') + '</div>';
    }
    if (suggestion && item.suggestionInvoiceId !== f.selectedInvoiceId) {
      const su = RW.calc.unit(suggestion.unitId);
      html += '<div class="suggest-row" style="margin-top:12px"><div><span class="label">Suggested from the payment details</span><span class="small"><strong>' + e(suggestion.tenantName) + '</strong> · ' + e(su ? su.label : '') + ' · ' + fmt.kes(RW.calc.invoiceBalance(suggestion)) + ' balance</span></div><button type="button" class="btn sm" data-action="match-use-suggestion" data-id="' + suggestion.id + '">Use suggestion</button></div>';
    }
    if (selected) {
      const su = RW.calc.unit(selected.unitId);
      const bal = RW.calc.invoiceBalance(selected);
      html += '<div class="match-selected"><div><span class="label">Selected invoice</span><b>' + e(selected.id) + ' · ' + e(selected.tenantName) + '</b><span class="small muted">' + e(unitText(selected.unitId)) + ' · balance ' + fmt.kes(bal) + ' · due ' + fmt.date(selected.dueDate) + '</span></div>' + ui.chip(RW.calc.invoiceStatus(selected)) + '</div>';
    }
    html += '<div class="field" style="margin-top:14px"><label for="matchNote">Reason for this match <span class="hint">Required · stored in the audit trail</span></label><textarea class="textarea" id="matchNote" rows="2" maxlength="300" placeholder="e.g. Verified payer name and remittance advice against tenant record and invoice." data-bind="match.note">' + e(f.note || '') + '</textarea></div>';
    if (f.error) html += '<div class="form-error" style="margin-top:12px" role="alert">' + e(f.error) + '</div>';
    html += '<div class="callout info" style="margin-bottom:0">' + RW.icon('shield', 17) + '<div><strong>What confirmation does:</strong> records <strong>' + fmt.kes(item.amount) + '</strong> against ' + (selected ? '<strong>' + e(selected.id) + '</strong>' : 'the selected invoice') + ', issues a receipt, updates the invoice' + (selected && item.amount > RW.calc.invoiceBalance(selected) ? ' with an overpayment credit' : '') + ', adds the receipt to the Zoho Books queue and logs an audit event with your name and reason.</div></div>';
    return html;
  }
  function matchFooterHtml() {
    const ctx = matchContext();
    if (!ctx || !ctx.item) return '<button type="button" class="btn" data-action="close-modal">Close</button>';
    const ready = !!ctx.f.selectedInvoiceId && (ctx.f.note || '').trim().length >= 4;
    return '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="confirm-match" ' + (ready ? '' : 'disabled') + ' data-busy="confirmMatch">' + RW.icon('check', 15) + 'Confirm match &amp; issue receipt</button>';
  }
  function etimsPayloadText(item) {
    return JSON.stringify({ demo: true, boundary: 'KRA eTIMS OSCU / API (simulated — not connected to KRA)', generatedAt: '2026-03-02 (demo date)', notice: 'Placeholder payload for demonstration only. No data leaves this browser.', invoice: { invoiceId: item.invoiceId, buyer: item.tenantName, unit: item.unitId, amount: item.amount, currency: 'KES' }, status: item.status, etimsReference: item.ref === '—' ? null : item.ref, supplierPin: 'P000000000X (synthetic placeholder)', lastUpdated: item.updated, error: item.error || null }, null, 2);
  }
  A.matchModalHtml = matchModalHtml; A.matchFooterHtml = matchFooterHtml; A.etimsPayloadText = etimsPayloadText;

  /* ====================================================================== */
  /* STATEMENT UPLOAD                                                       */
  /* ====================================================================== */
  function ensureUpload() {
    const f = F();
    if (!f.upload) f.upload = { step: 0, fileName: null, isSample: false, mapping: { date: 'Transaction Date', reference: 'Reference', description: 'Narrative', debit: 'Money Out', credit: 'Money In', balance: 'Running Balance' }, result: null, error: null, imported: false };
    return f.upload;
  }
  V.upload = function () {
    const f = ensureUpload();
    const existing = S().reconciliation.statementUpload;
    const cols = RW.SAMPLE_STATEMENT.columns;
    const steps = ['Choose file', 'Map columns', 'Validate', 'Add to queue'];
    const mappingFields = [['date', 'Date', true], ['reference', 'Reference', true], ['description', 'Description', true], ['debit', 'Debit', false], ['credit', 'Credit', true], ['balance', 'Balance', false]];
    let panel = '';

    if (f.step === 0) {
      panel = '<div class="card card-pad">' +
        (existing && !f.reimport ? '<div class="callout success" style="margin-top:0">' + RW.icon('check', 18) + '<div><strong>Statement already imported:</strong> ' + e(existing.fileName) + ' · ' + existing.valid + ' valid rows queued to the manual match queue · ' + existing.duplicates + ' duplicate · ' + existing.malformed + ' malformed. <button type="button" class="link-btn" data-action="upload-another">Upload another statement</button> <button type="button" class="link-btn" data-action="go" data-screen="recon">Open reconciliation workspace</button></div></div>' : '') +
        '<div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">Step 1 · Choose statement</span><h3 style="font-size:21px">Upload a synthetic bank statement</h3><p class="sub">CSV or PDF. In this demo the file stays on your device — no network upload, no bank connection.</p></div><span class="badge-gold">' + RW.icon('lock', 13) + 'Local only</span></div>' +
        '<div class="upload-drop"><span class="empty-icon">' + RW.icon('upload', 22) + '</span><b>' + (f.fileName ? e(f.fileName) : 'Choose a CSV or PDF statement') + '</b><p>' + (f.fileName ? (f.isSample ? 'Synthetic sample selected · 4 rows · Mwangaza collections account' : 'Selected from this device · demo parser uses the synthetic statement rows') : 'Drag and drop is not needed for the demo. Pick the sample statement below or choose a CSV/PDF file to see the validation state.') + '</p>' +
        '<div class="btn-row" style="justify-content:center"><label class="btn primary" for="stmtFile">' + RW.icon('folder', 15) + 'Choose file <input class="sr-only" id="stmtFile" type="file" accept=".csv,.pdf,.txt,text/csv,application/pdf" data-upload-file></label><button type="button" class="btn" data-action="upload-sample" data-kind="csv">' + RW.icon('file', 15) + 'Use sample CSV statement</button><button type="button" class="btn" data-action="upload-sample" data-kind="pdf">' + RW.icon('file', 15) + 'Use sample PDF statement</button></div>' +
        '<p class="tiny muted" style="margin:12px 0 0">Sample file: <a href="assets/sample/synthetic-bank-statement-feb-mar-2026.csv" download>synthetic-bank-statement-feb-mar-2026.csv</a> · 4 rows, including one duplicate and one malformed amount.</p></div>' +
        (f.error ? '<div class="form-error" role="alert" style="margin-top:14px">' + RW.icon('alert', 14) + ' ' + e(f.error) + '</div>' : '') +
        '<div class="btn-row" style="margin-top:16px"><button type="button" class="btn primary" data-action="upload-to-map"' + (f.fileName ? '' : ' disabled') + '>Continue to column mapping ' + RW.icon('right', 15) + '</button><button type="button" class="btn" data-action="go" data-screen="recon">Cancel</button></div></div>';
    } else if (f.step === 1) {
      panel = '<div class="card card-pad"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">Step 2 · Map columns</span><h3 style="font-size:21px">Tell RentWyse what each column means</h3><p class="sub">' + e(f.fileName) + ' · column mapping is saved with the import batch for audit.</p></div><span class="chip chip-pending nodot">6 fields</span></div>' +
        (f.error ? '<div class="form-error" role="alert">' + RW.icon('alert', 14) + ' ' + e(f.error) + '</div>' : '') +
        '<div class="grid two" style="gap:12px 16px">' + mappingFields.map(function (m) {
          return '<div class="field"><label for="map-' + m[0] + '">' + m[1] + (m[2] ? ' <span class="hint">Required</span>' : ' <span class="hint">Optional</span>') + '</label><select class="select" id="map-' + m[0] + '" data-change="upload-map" data-field="' + m[0] + '"><option value="">— Not mapped —</option>' + cols.map(function (c) { return '<option' + (f.mapping[m[0]] === c ? ' selected' : '') + '>' + e(c) + '</option>'; }).join('') + '</select></div>';
        }).join('') + '</div>' +
        '<h4 style="margin:20px 0 8px;font-size:15px">Source preview (first 4 rows)</h4><div class="table-wrap"><table class="tbl compact"><thead><tr>' + cols.map(function (c) { return '<th>' + e(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + RW.SAMPLE_STATEMENT.rows.slice(0, 4).map(function (r) { return '<tr><td>' + e(r.date) + '</td><td>' + e(r.ref) + '</td><td>' + e(r.narrative) + '</td><td>' + (r.debit || '—') + '</td><td>' + e(r.credit) + '</td><td>' + (r.balance || '—') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<p class="card-note">' + RW.icon('info', 13) + ' Date, reference, description and credit are required for matching. Debit and balance are optional but recommended for a complete audit trail.</p>' +
        '<div class="btn-row" style="margin-top:16px"><button type="button" class="btn primary" data-action="upload-validate" data-busy="uploadValidate">' + RW.icon('shield', 15) + 'Validate statement</button><button type="button" class="btn" data-action="upload-back">Back</button><button type="button" class="btn plain" data-action="go" data-screen="recon">Cancel</button></div></div>';
    } else if (f.step === 2) {
      if (f.error) {
        panel = '<div class="card card-pad"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">Step 3 · Validate</span><h3 style="font-size:21px">Statement could not be accepted</h3></div><span class="chip chip-overdue">Validation error</span></div>' +
          '<div class="alert-banner">' + '<span class="alert-ic">' + RW.icon('alert', 18) + '</span><div class="alert-body"><strong>The file was rejected before any row reached the ledger</strong><p>' + e(f.error) + '</p></div></div>' +
          '<p class="small muted">No rows were added, no balances changed and no audit event was recorded as a match. This is the mockBank validation error path.</p><div class="btn-row"><button type="button" class="btn primary" data-action="upload-back">Choose another file</button><button type="button" class="btn" data-action="go" data-screen="recon">Back to reconciliation</button></div></div>';
      } else if (!f.result) {
        panel = '<div class="card card-pad">' + ui.empty('shield', 'Validating statement…', 'Reading rows, checking amounts, references and duplicates against the ledger.', ui.spinner('Validating ' + e(f.fileName || 'statement'))) + '</div>';
      } else {
        const r = f.result;
        const valid = r.rows.filter(function (x) { return x.valid; });
        panel = '<div class="card card-pad"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">Step 3 · Validate</span><h3 style="font-size:21px">Validation results</h3><p class="sub">' + e(r.fileName) + ' · ' + r.rows.length + ' rows read · account ' + e(r.account) + '</p></div><span class="chip chip-review nodot">Review before import</span></div>' +
          '<div class="kpi-grid" style="grid-template-columns:repeat(4,minmax(0,1fr))">' + ui.kpi({ label: 'Rows read', value: String(r.summary.totalRows), sub: 'From ' + e(f.fileName), icon: 'file' }) + ui.kpi({ label: 'Valid rows', value: String(r.summary.validRows), sub: 'Ready for the match queue', icon: 'check', tone: 'dark' }) + ui.kpi({ label: 'Duplicate', value: String(r.summary.duplicates), sub: 'Already matched in the ledger', icon: 'copy', tone: 'gold' }) + ui.kpi({ label: 'Malformed', value: String(r.summary.malformed), sub: 'Quarantined, not imported', icon: 'alert', tone: 'alert' }) + '</div>' +
          '<div class="table-wrap"><table class="tbl"><thead><tr><th>Row</th><th>Date</th><th>Reference</th><th>Narrative</th><th class="num">Credit</th><th>Validation</th><th>Result</th></tr></thead><tbody>' + r.rows.map(function (x) {
            return '<tr><td class="mono">' + x.row + '</td><td class="nowrap">' + fmt.date(x.date) + '</td><td><span class="ref-code">' + e(x.ref) + '</span></td><td>' + e(x.narrative) + '</td><td class="num">' + e(String(x.credit)) + '</td><td>' + (x.valid ? ui.chip('paid', 'Valid') : x.duplicate ? ui.chip('excluded', 'Duplicate') : ui.chip('malformed', 'Malformed')) + '</td><td class="small" style="max-width:270px">' + e(x.valid ? 'Ready to add to the manual match queue' : x.error) + '</td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<div class="callout info">' + RW.icon('info', 18) + '<div><strong>What happens next:</strong> ' + valid.length + ' valid row' + (valid.length === 1 ? '' : 's') + ' join the <em>Needs manual match</em> queue. The duplicate and malformed row are excluded from the ledger with their reasons kept here and in the audit trail. Reconciliation progress stays at ' + RW.calc.reconStats().progress + '% until each row is matched.</div></div>' +
          '<div class="btn-row"><button type="button" class="btn primary" data-action="upload-import" data-busy="uploadImport">' + RW.icon('check', 15) + 'Add ' + valid.length + ' valid row' + (valid.length === 1 ? '' : 's') + ' to match queue</button><button type="button" class="btn" data-action="upload-back">Back to mapping</button><button type="button" class="btn plain" data-action="go" data-screen="recon">Cancel</button></div></div>';
      }
    } else if (f.step === 3) {
      panel = '<div class="card card-pad">' + ui.empty('check', 'Statement rows added', 'Redirecting to the reconciliation workspace…') + '</div>';
    }

    return ui.pageHead({ eyebrow: 'Accountant · Statement import', title: 'Upload bank statement', sub: 'The controlled fallback for real-world messy statements: choose a file, map columns, validate duplicates and malformed rows, then match each valid row by hand.', actions: '<button type="button" class="btn" data-action="go" data-screen="recon">' + RW.icon('left', 15) + 'Reconciliation workspace</button>' }) +
      ui.stepper(steps, Math.min(3, f.step)) +
      '<div class="grid sidebar"><div>' + panel + '</div>' +
      '<div class="stack"><div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:16px">The synthetic sample statement</h3></div><span class="badge-gold">4 rows</span></div><div class="list">' +
      [['check', 'Valid row', 'HILLSIDE DESIGNS LTD — KES 59,000 — will match INV-2026-0315'], ['copy', 'Duplicate row', 'MPESA PAYBILL SETTLEMENT — KES 62,500 — duplicate of MPE-7QK4R1'], ['alert', 'Malformed row', 'CASH DEPOSIT — “12,5OO.OO” contains letters O instead of zeros'], ['check', 'Valid row', 'GRACE MUTUA RENT A101 — KES 46,000 — will match INV-2026-0302']].map(function (x) {
        return '<div class="list-item"><div class="list-main"><span class="list-ic ' + (x[0] === 'alert' ? 'red' : x[0] === 'copy' ? 'gold' : '') + '">' + RW.icon(x[0], 15) + '</span><div><b>' + x[1] + '</b><p>' + x[2] + '</p></div></div></div>';
      }).join('') + '</div><p class="card-note">' + RW.icon('info', 13) + ' The demo parser uses these fixed synthetic rows regardless of which sample file you choose. Choosing an unsupported file type triggers the validation-error path.</p></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:16px">Integration boundary</h3></div></div><p class="small muted">In production, the statement would be uploaded to a server-side parser with malware scanning, file-type and size checks, tenant-scoped storage and a retention policy. In this demo, <code>mockBank.importStatement(file)</code> runs locally and nothing leaves your browser.</p></div></div></div>';
  };

  /* ====================================================================== */
  /* ZOHO BOOKS                                                             */
  /* ====================================================================== */
  V.zoho = function () {
    const z = S().integrations.zoho;
    const readyInvoices = z.readyInvoices, readyPayments = z.readyPayments, failed = z.failed;
    const readyCount = readyInvoices.length + readyPayments.length;
    const isBusy = RW.uiState.busy === 'zohoSync';
    const actions = '<button type="button" class="btn primary" data-action="zoho-sync" data-busy="zohoSync"' + (readyCount === 0 || isBusy ? ' disabled' : '') + '>' + (isBusy ? ui.spinner('Syncing ' + readyCount + ' records…') : RW.icon('refresh', 15) + 'Sync ' + readyCount + ' record' + (readyCount === 1 ? '' : 's') + ' now') + '</button><a class="btn" href="#/app/accountant/integrations">All integrations</a>';
    return ui.pageHead({ eyebrow: 'Accountant · Integrations', title: 'Zoho Books', sub: 'Chart-of-accounts mapping, invoices and receipts ready to sync, last sync time and a failed-sync queue with retry. All simulated at the integration boundary.', actions: actions }) +
      '<div class="callout warn" style="margin-top:0">' + RW.icon('plug', 18) + '<div><strong>' + ui.chip('synced', 'Demo connected') + ' No live Zoho Books organisation is connected.</strong> The organisation below is synthetic. Sync and retry actions run through <code>mockZohoBooks</code> in this browser.</div></div>' +
      '<div class="kpi-grid">' +
      ui.kpi({ label: 'Connection status', value: 'Demo connected', sub: e(z.organisation), icon: 'plug', tone: 'dark' }) +
      ui.kpi({ label: 'Last sync', value: z.lastSync === 'Just now' ? 'Just now' : z.lastSync.slice(11), sub: z.lastSync === 'Just now' ? '2 Mar 2026 · demo sync completed' : fmt.date(z.lastSync.slice(0, 10)) + ' · scheduled sync', icon: 'clock' }) +
      ui.kpi({ label: 'Invoices ready to sync', value: String(readyInvoices.length), sub: readyInvoices.length ? fmt.kes(readyInvoices.reduce(function (s, x) { return s + x.amount; }, 0)) + ' receivable' : 'Queue empty', icon: 'file', tone: readyInvoices.length ? 'gold' : '' }) +
      ui.kpi({ label: 'Receipts & payments ready', value: String(readyPayments.length), sub: readyPayments.length ? fmt.kes(readyPayments.reduce(function (s, x) { return s + x.amount; }, 0)) + ' cash received' : 'Queue empty', icon: 'receipt', tone: readyPayments.length ? 'gold' : '' }) +
      ui.kpi({ label: 'Failed sync queue', value: String(failed.length), sub: failed.length ? 'Needs retry after correction' : 'No failures', icon: 'alert', tone: failed.length ? 'alert' : '' }) +
      '</div>' +
      '<div class="grid sidebar"><div class="stack">' +
      '<div class="card"><div class="card-head card-pad" style="padding-bottom:8px"><div><h3>Invoices ready to sync</h3><p class="sub">Issued invoices created or updated since the last sync</p></div><span class="chip chip-' + (readyInvoices.length ? 'pending' : 'synced') + '">' + readyInvoices.length + ' queued</span></div>' +
      (readyInvoices.length ? '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Invoice</th><th>Tenant &amp; unit</th><th class="num">Amount</th><th>Zoho mapping</th><th>Status</th></tr></thead><tbody>' + readyInvoices.map(function (x) { return '<tr><td><span class="ref-code">' + e(x.invoiceId) + '</span></td><td><span class="cell-main">' + e(x.tenantName) + '</span><span class="cell-sub">' + e(unitText(x.unitId)) + '</span></td><td class="num"><strong>' + fmt.kes(x.amount) + '</strong></td><td>4100 Rental Income</td><td>' + ui.chip('queued', 'Ready') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="card-pad" style="padding-top:0">' + ui.empty('check', 'Invoices are synced', 'New or updated invoices will appear here after the next rent run or issue action.') + '</div>') + '</div>' +
      '<div class="card"><div class="card-head card-pad" style="padding-bottom:8px"><div><h3>Receipts &amp; payments ready to sync</h3><p class="sub">Customer receipts and tenant payments matched to invoices</p></div><span class="chip chip-' + (readyPayments.length ? 'pending' : 'synced') + '">' + readyPayments.length + ' queued</span></div>' +
      (readyPayments.length ? '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Receipt</th><th>Payer</th><th>Reference</th><th class="num">Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>' + readyPayments.map(function (x) { return '<tr><td><span class="ref-code">' + e(x.receiptNo) + '</span></td><td><span class="cell-main">' + e(x.payer) + '</span></td><td>' + e(x.ref) + '</td><td class="num"><strong>' + fmt.kes(x.amount) + '</strong></td><td>' + fmt.date(x.date) + '</td><td>' + ui.chip('queued', 'Ready') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="card-pad" style="padding-top:0">' + ui.empty('check', 'Payments are synced', 'Matched payments and receipts will appear here.') + '</div>') + '</div>' +
      '<div class="card card-pad' + (failed.length ? ' red-top' : '') + '"><div class="card-head"><div><h3>Failed sync queue</h3><p class="sub">Records that were rejected by the demo Zoho adapter. Retry after correcting the cause.</p></div><span class="chip chip-' + (failed.length ? 'overdue' : 'synced') + '">' + failed.length + ' failed</span></div>' +
      (failed.length ? '<div class="list">' + failed.map(function (x) {
        const busy = RW.uiState.busy === 'zohoRetry-' + x.id;
        return '<div class="list-item"><div class="list-main"><span class="list-ic red">' + RW.icon('alert', 16) + '</span><div><b>' + e(x.invoiceId) + ' · ' + e(x.tenantName) + ' · ' + fmt.kes(x.amount) + '</b><p><strong style="color:var(--rust)">' + e(x.error) + '</strong></p><p>' + x.attempts + ' attempts · still in RentWyse ledger; not in Zoho Books</p></div></div><button type="button" class="btn sm" data-action="zoho-retry" data-id="' + x.id + '" data-busy="zohoRetry-' + x.id + '"' + (busy ? ' disabled' : '') + '>' + (busy ? ui.spinner('Retrying…') : RW.icon('refresh', 14) + 'Retry sync') + '</button></div>';
      }).join('') + '</div>' : '<div class="badge-soft">' + RW.icon('check', 13) + 'No failed records. Retry queue is clear.</div>') + '</div>' +
      '</div>' +
      '<div class="stack"><div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Connection</h3></div>' + ui.chip('synced', 'Demo connected') + '</div><dl class="kv left"><dt>Status</dt><dd>Demo connected</dd><dt>Organisation</dt><dd>' + e(z.organisation) + '</dd><dt>Last sync</dt><dd>' + e(z.lastSync) + '</dd><dt>Sync mode</dt><dd>Manual (demo)</dd><dt>Region</dt><dd>Synthetic sandbox</dd><dt>Boundary</dt><dd>mockZohoBooks.sync / retry</dd></dl><div class="split-note">' + RW.icon('shield', 13) + ' Production would use OAuth 2.0 with least-privilege scopes, server-side token storage and idempotent sync keys.</div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Chart-of-accounts mapping</h3><p class="sub">RentWyse ledger → Zoho Books account</p></div></div><div class="table-wrap"><table class="tbl compact"><thead><tr><th>RentWyse ledger</th><th>Zoho Books account</th><th>Status</th></tr></thead><tbody>' + z.mapping.map(function (m) { return '<tr><td>' + e(m.ledger) + '</td><td><span class="mono" style="font-size:11.5px">' + e(m.zoho) + '</span></td><td>' + ui.chip('synced', m.status) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Sync log</h3><p class="sub">Most recent first</p></div></div><div class="list">' + z.syncedLog.slice(0, 6).map(function (x) { return '<div class="list-item"><div class="list-main"><span class="list-ic">' + RW.icon(x.type === 'Payment' ? 'receipt' : 'file', 15) + '</span><div><b>' + e(x.ref) + ' · ' + fmt.kes(x.amount) + '</b><p>' + e(x.type) + ' · synced ' + e(x.syncedAt) + '</p></div></div><div class="list-side">' + ui.chip('synced', 'Synced') + '</div></div>'; }).join('') + '</div></div></div></div>';
  };

  /* ====================================================================== */
  /* eTIMS QUEUE                                                            */
  /* ====================================================================== */
  V.etims = function () {
    const et = S().integrations.etims;
    const counts = { draft: 0, queued: 0, submitted: 0, accepted: 0, failed: 0 };
    et.items.forEach(function (i) { counts[i.status] = (counts[i.status] || 0) + 1; });
    const busyBulk = RW.uiState.busy === 'etimsSubmit';
    const actions = '<button type="button" class="btn primary" data-action="etims-submit-queued" data-busy="etimsSubmit"' + (counts.queued === 0 || busyBulk ? ' disabled' : '') + '>' + (busyBulk ? ui.spinner('Submitting ' + counts.queued + ' queued…') : RW.icon('send', 15) + 'Submit ' + counts.queued + ' queued invoice' + (counts.queued === 1 ? '' : 's')) + '</button><a class="btn" href="#/app/accountant/integrations">All integrations</a>';
    const stateCards = [['draft', 'Draft'], ['queued', 'Queued'], ['submitted', 'Submitted'], ['accepted', 'Accepted'], ['failed', 'Failed']].map(function (s) {
      return '<div class="etims-state etims-' + s[0] + '"><span class="label">' + s[1] + '</span><b>' + counts[s[0]] + '</b><span>' + (s[0] === 'draft' ? 'Not yet queued' : s[0] === 'queued' ? 'Ready to submit' : s[0] === 'submitted' ? 'Awaiting response' : s[0] === 'accepted' ? 'Placeholder ref issued' : 'Needs retry') + '</span></div>';
    }).join('');
    return ui.pageHead({ eyebrow: 'Accountant · Integrations', title: 'eTIMS queue', sub: 'Invoice statuses from draft to accepted with placeholder references, payload inspection, retry and visible simulated states.', actions: actions }) +
      '<div class="alert-banner">' + '<span class="alert-ic">' + RW.icon('shield', 18) + '</span><div class="alert-body"><strong>This demo does not connect to KRA eTIMS.</strong><p><span class="chip chip-synced nodot" style="margin-right:4px">Demo connected</span> Every reference, payload, submission and acceptance below is simulated by <code>mockEtims.submit</code> in this browser. No taxpayer data, PIN or invoice leaves this device.</p></div></div>' +
      '<div class="etims-states">' + stateCards + '</div>' +
      '<div class="card"><div class="card-head card-pad" style="padding-bottom:8px"><div><h3>Invoice transmission queue</h3><p class="sub">' + et.items.length + ' records · placeholder eTIMS references start with DEMO-ETIMS-</p></div><button type="button" class="btn sm" data-action="etims-queue-drafts"' + (counts.draft ? '' : ' disabled') + '>' + RW.icon('plus', 14) + 'Queue ' + counts.draft + ' draft' + (counts.draft === 1 ? '' : 's') + '</button></div>' +
      '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Invoice</th><th>Tenant &amp; unit</th><th class="num">Amount</th><th>Status</th><th>eTIMS reference (placeholder)</th><th>Last update</th><th>Actions</th></tr></thead><tbody>' +
      et.items.map(function (i) {
        let action = '<button type="button" class="btn xs" data-action="etims-payload" data-id="' + e(i.id) + '">View payload</button>';
        if (i.status === 'draft') action += ' <button type="button" class="btn xs primary" data-action="etims-queue-one" data-id="' + e(i.id) + '">Queue</button>';
        if (i.status === 'queued') action += ' <button type="button" class="btn xs primary" data-action="etims-submit-one" data-id="' + e(i.id) + '" data-busy="etimsOne-' + e(i.id) + '">Submit</button>';
        if (i.status === 'submitted') action += ' <button type="button" class="btn xs" data-action="etims-check-one" data-id="' + e(i.id) + '" data-busy="etimsOne-' + e(i.id) + '">Check status</button>';
        if (i.status === 'failed') action += ' <button type="button" class="btn xs primary" data-action="etims-retry-one" data-id="' + e(i.id) + '" data-busy="etimsOne-' + e(i.id) + '">Retry</button>';
        return '<tr><td><span class="ref-code">' + e(i.invoiceId) + '</span></td><td><span class="cell-main">' + e(i.tenantName) + '</span><span class="cell-sub">' + e(unitText(i.unitId)) + '</span></td><td class="num"><strong>' + fmt.kes(i.amount) + '</strong></td><td>' + ui.chip(i.status, i.status === 'draft' ? 'Draft' : i.status) + (i.error ? '<span class="cell-sub" style="color:var(--rust);max-width:220px">' + e(i.error) + '</span>' : '') + '</td><td>' + (i.ref !== '—' ? '<span class="ref-code">' + e(i.ref) + '</span>' : '<span class="muted">—</span>') + '</td><td class="nowrap small">' + e(i.updated) + '</td><td><div class="btn-row" style="gap:4px;flex-wrap:nowrap">' + action + '</div></td></tr>';
      }).join('') + '</tbody></table></div></div>' +
      '<div class="grid two" style="margin-top:18px"><div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Integration boundary</h3></div></div><p class="small muted">Production would submit through a KRA-approved eTIMS integrator (OSCU or API) with taxpayer onboarding, invoice signing, QR codes, credit notes and reconciliation of accepted, failed and reversed records. None of that happens here.</p><div class="btn-row"><button type="button" class="btn sm" data-action="etims-payload" data-id="ET-003">Inspect a submitted payload</button></div></div>' +
      '<div class="card card-pad soft"><div class="card-head"><div><h3 style="font-size:17px">State machine</h3></div></div><div class="btn-row" style="gap:6px"><span class="chip chip-neutral">Draft</span>' + RW.icon('right', 14) + '<span class="chip chip-pending">Queued</span>' + RW.icon('right', 14) + '<span class="chip chip-review">Submitted</span>' + RW.icon('right', 14) + '<span class="chip chip-synced">Accepted</span></div><p class="small muted" style="margin-top:10px">A <strong>Failed</strong> record keeps the error and can be retried. Queue draft invoices, submit queued invoices or retry a failed record to see the states change and audit events appear.</p></div></div>';
  };
})();
