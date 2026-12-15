/* RentWyse click-through demo — UI primitives, overlays, toasts, downloads */
(function () {
  'use strict';
  const fmt = RW.fmt;
  const ui = (RW.ui = RW.ui || {});

  /* ------------------------------ components ------------------------------ */
  const CHIP_MAP = {
    paid: ['paid', 'Paid'], pending: ['pending', 'Pending'], overdue: ['overdue', 'Overdue'], partial: ['partial', 'Partially paid'],
    draft: ['neutral', 'Draft'], unmatched: ['unmatched', 'Unmatched'], review: ['review', 'Needs approval'], approved: ['paid', 'Approved'],
    rejected: ['overdue', 'Rejected'], synced: ['synced', 'Synced'], alert: ['alert', 'Alert'], active: ['alert', 'Active'],
    acknowledged: ['review', 'Acknowledged'], escalated: ['overdue', 'Escalated'], resolved: ['paid', 'Resolved'], inprogress: ['pending', 'In progress'],
    open: ['unmatched', 'Open'], matched: ['paid', 'Matched'], excluded: ['excluded', 'Excluded'], duplicate: ['excluded', 'Duplicate'],
    malformed: ['overdue', 'Malformed'], proposed: ['review', 'Proposed'], accepted: ['paid', 'Accepted'], queued: ['pending', 'Queued'],
    submitted: ['review', 'Submitted'], failed: ['overdue', 'Failed'], signed: ['paid', 'Signed'], unsigned: ['pending', 'Unsigned'],
    demo: ['synced', 'Demo connected'], assigned: ['pending', 'Assigned'], scheduled: ['synced', 'Scheduled'], closed: ['paid', 'Closed'],
    posted: ['paid', 'Posted'], topost: ['pending', 'To post'], vacant: ['unmatched', 'Vacant'], occupied: ['paid', 'Occupied'],
    reviewed: ['paid', 'Reviewed'], notreviewed: ['pending', 'Not reviewed'], normal: ['paid', 'Normal'], 'in progress': ['pending', 'In progress'],
    'awaiting approval': ['review', 'Needs approval']
  };
  ui.chip = function (status, label) {
    const key = String(status || '').toLowerCase().replace(/[^a-z]/g, '');
    const m = CHIP_MAP[key] || ['neutral', fmt.title(String(status || '—'))];
    return '<span class="chip chip-' + m[0] + '">' + fmt.esc(label || m[1]) + '</span>';
  };
  ui.tag = function (text, cls) { return '<span class="tag ' + (cls || '') + '">' + fmt.esc(text) + '</span>'; };
  ui.label = function (text, cls) { return '<span class="label ' + (cls || '') + '">' + fmt.esc(text) + '</span>'; };

  ui.kpi = function (o) {
    const cls = 'kpi ' + (o.tone || '');
    return '<div class="' + cls + '">' +
      '<div class="kpi-top"><span class="kpi-label">' + fmt.esc(o.label) + '</span>' + (o.info ? ui.info(o.info) : '') + (o.icon ? '<span class="kpi-icon">' + RW.icon(o.icon, 17) + '</span>' : '') + '</div>' +
      '<div class="kpi-value">' + (o.htmlValue || fmt.esc(o.value)) + '</div>' +
      '<div class="kpi-sub">' + (o.sub || '') + '</div>' +
      '</div>';
  };
  ui.info = function (text, title) {
    return '<span class="info-tip" tabindex="0" role="note" aria-label="' + fmt.esc(title || 'More information') + '">' + RW.icon('info', 13) + '<span class="info-bubble">' + (title ? '<b>' + fmt.esc(title) + '</b>' : '') + fmt.esc(text) + '</span></span>';
  };
  ui.pageHead = function (o) {
    return '<div class="page-head ' + (o.cls || '') + '">' +
      '<div class="page-head-text">' + (o.eyebrow ? '<div class="eyebrow dark">' + fmt.esc(o.eyebrow) + '</div>' : '') +
      '<h1>' + o.title + '</h1>' + (o.sub ? '<p class="page-sub">' + o.sub + '</p>' : '') + '</div>' +
      (o.actions ? '<div class="page-actions">' + o.actions + '</div>' : '') + '</div>';
  };
  ui.stepper = function (steps, active) {
    return '<ol class="stepper" aria-label="Progress">' + steps.map(function (s, i) {
      const state = i < active ? 'done' : i === active ? 'current' : 'upcoming';
      return '<li class="' + state + '"' + (i === active ? ' aria-current="step"' : '') + '><span class="step-dot">' + (i < active ? RW.icon('check', 13) : (i + 1)) + '</span><span class="step-name">' + fmt.esc(s) + '</span></li>';
    }).join('') + '</ol>';
  };
  ui.progress = function (pct, cls) {
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    return '<div class="progress ' + (cls || '') + '" role="progressbar" aria-valuenow="' + Math.round(p) + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + p + '%"></span></div>';
  };
  ui.spinner = function (label) {
    return '<span class="spinner" aria-hidden="true"></span>' + (label ? '<span>' + fmt.esc(label) + '</span>' : '');
  };
  ui.btn = function (label, o) {
    o = o || {};
    const cls = ['btn', o.variant || 'primary', o.size || '', o.cls || ''].join(' ').trim();
    const busy = o.busyKey && RW.uiState.busy === o.busyKey;
    const attrs = (o.attrs || '') + (o.action ? ' data-action="' + o.action + '"' : '') + (o.id ? ' id="' + o.id + '"' : '');
    return '<button type="' + (o.type || 'button') + '" class="' + cls + (busy ? ' is-busy' : '') + '"' + (busy ? ' disabled aria-busy="true"' : '') + ' ' + attrs + '>' +
      (busy ? ui.spinner(o.busyLabel || 'Working…') : ((o.icon ? RW.icon(o.icon, o.iconSize || 16) : '') + '<span>' + label + '</span>')) + '</button>';
  };
  ui.empty = function (iconName, title, text, actionHtml) {
    return '<div class="empty"><span class="empty-icon">' + RW.icon(iconName || 'info', 22) + '</span><strong>' + fmt.esc(title) + '</strong>' + (text ? '<p>' + fmt.esc(text) + '</p>' : '') + (actionHtml || '') + '</div>';
  };
  ui.callout = function (html, tone, iconName) {
    return '<div class="callout ' + (tone || '') + '">' + (iconName ? '<span class="callout-ic">' + RW.icon(iconName, 18) + '</span>' : '') + '<div>' + html + '</div></div>';
  };
  ui.avatar = function (name, size) {
    return '<span class="avatar ' + (size || '') + '" aria-hidden="true">' + fmt.esc(fmt.initials(name)) + '</span>';
  };
  ui.alertBanner = function (title, body, actionsHtml, tone) {
    return '<div class="alert-banner ' + (tone || '') + '"><span class="alert-ic">' + RW.icon(tone === 'info' ? 'info' : 'alert', 20) + '</span><div class="alert-body"><strong>' + title + '</strong><p>' + body + '</p></div>' + (actionsHtml ? '<div class="alert-actions">' + actionsHtml + '</div>' : '') + '</div>';
  };
  ui.boundary = function (title, text, tone) {
    return ui.callout('<strong>' + fmt.esc(title) + '</strong> ' + fmt.esc(text), tone || 'info', 'shield');
  };

  /* ------------------------------ overlays -------------------------------- */
  ui.setDrawer = function (o) {
    RW.uiState.drawer = Object.assign({ size: 'md' }, o);
    closeMenus();
    RW.renderOverlays(true);
  };
  ui.updateDrawer = function () { RW.renderOverlays(false); };
  ui.closeDrawer = function () {
    RW.uiState.drawer = null;
    RW.renderOverlays(true);
  };
  ui.setModal = function (o) {
    RW.uiState.modal = Object.assign({ size: 'md' }, o);
    closeMenus();
    RW.renderOverlays(true);
  };
  ui.updateModal = function () { RW.renderOverlays(false); };
  ui.closeModal = function () {
    RW.uiState.modal = null;
    RW.renderOverlays(true);
  };
  ui.closeMenus = closeMenus;
  function closeMenus() {
    if (!RW.uiState) return;
    RW.uiState.openMenu = null;
    RW.uiState.openNotif = false;
  }

  /* ------------------------------ toasts ---------------------------------- */
  ui.toast = function (message, type, title) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    type = type || 'success';
    while (root.children.length >= 4) root.removeChild(root.firstChild);
    const el = document.createElement('div');
    el.className = 'toast toast-' + type;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    const ic = type === 'success' ? 'check' : type === 'error' ? 'alert' : type === 'warn' ? 'alert' : 'info';
    el.innerHTML = '<span class="toast-ic">' + RW.icon(ic, 16) + '</span><div class="toast-text">' + (title ? '<strong>' + fmt.esc(title) + '</strong>' : '') + '<span>' + fmt.esc(message) + '</span></div><button type="button" class="toast-x" aria-label="Dismiss notification">' + RW.icon('x', 14) + '</button>';
    el.querySelector('.toast-x').addEventListener('click', function () { remove(); });
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    let timer = setTimeout(remove, type === 'error' ? 6500 : 5200);
    function remove() {
      clearTimeout(timer);
      if (!el.parentNode) return;
      el.classList.remove('show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    }
  };

  /* ------------------------------ downloads ------------------------------- */
  function ascii(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-')
      .replace(/\u2192/g, '->').replace(/\u00b7/g, '|').replace(/\u00d7/g, 'x').replace(/\u00b5/g, 'u').replace(/\u2265/g, '>=').replace(/\u2212/g, '-')
      .replace(/[^\x20-\x7E]/g, '');
  }
  function pdfEscape(s) { return ascii(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }
  function makePdf(title, lines) {
    // A4 pages, Helvetica, text-only. Lines may be strings or {text, bold, size, gap}.
    const norm = (lines || []).map(function (l) { return typeof l === 'string' ? { text: l } : l; });
    const perPage = 46, pages = [];
    for (let i = 0; i < norm.length; i += perPage) pages.push(norm.slice(i, i + perPage));
    if (!pages.length) pages.push([{ text: '' }]);
    const objects = [];
    function add(body) { objects.push(body); return objects.length; }
    const fontR = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const fontB = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    const pagesObj = add('PAGES_PLACEHOLDER');
    const kids = [];
    pages.forEach(function (pageLines, pi) {
      let stream = '';
      // Header band text
      stream += '0.098 0.239 0.169 rg 0 792 595 50 re f\n';
      stream += 'BT /F2 15 Tf 1 1 1 rg 45 810 Td (' + pdfEscape('RentWyse') + ') Tj ET\n';
      stream += 'BT /F1 8.5 Tf 0.85 0.85 0.80 rg 390 812 Td (' + pdfEscape('Synthetic demo document | Not a live transaction') + ') Tj ET\n';
      stream += '0.79 0.66 0.30 rg 0 789 595 3 re f\n';
      let y = 758;
      pageLines.forEach(function (ln, i) {
        if (i === 0 && pi === 0 && ln.text === title) {
          stream += 'BT /F2 16 Tf 0.098 0.239 0.169 rg 45 ' + y + ' Td (' + pdfEscape(ln.text) + ') Tj ET\n';
          y -= 24;
          return;
        }
        const isBold = !!ln.bold; const size = ln.size || (isBold ? 10.5 : 9.6);
        const col = isBold ? '0.094 0.129 0.110' : '0.25 0.27 0.25';
        stream += 'BT /F' + (isBold ? '2' : '1') + ' ' + size + ' Tf ' + col + ' rg 45 ' + y + ' Td (' + pdfEscape(ln.text) + ') Tj ET\n';
        y -= (ln.gap || 15.5);
      });
      stream += 'BT /F1 8 Tf 0.45 0.45 0.42 rg 45 28 Td (' + pdfEscape('RentWyse click-through demo | Page ' + (pi + 1) + ' of ' + pages.length + ' | Generated 2 Mar 2026 (demo date)') + ') Tj ET\n';
      const content = add('<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream');
      const pageObj = add('<< /Type /Page /Parent ' + pagesObj + ' 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ' + fontR + ' 0 R /F2 ' + fontB + ' 0 R >> >> /Contents ' + content + ' 0 R >>');
      kids.push(pageObj);
    });
    objects[pagesObj - 1] = '<< /Type /Pages /Kids [' + kids.map(function (k) { return k + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    const catalog = add('<< /Type /Catalog /Pages ' + pagesObj + ' 0 R >>');
    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach(function (body, i) {
      offsets[i + 1] = pdf.length;
      pdf += (i + 1) + ' 0 obj\n' + body + '\nendobj\n';
    });
    const xref = pdf.length;
    pdf += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root ' + catalog + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    return new Blob([pdf], { type: 'application/pdf' });
  }
  function downloadBlob(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 600);
  }
  function makeCsv(rows) {
    return rows.map(function (r) { return r.map(function (c) { const s = String(c === null || c === undefined ? '' : c); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(','); }).join('\r\n');
  }
  ui.downloadPdf = function (filename, title, lines) {
    downloadBlob(filename, makePdf(title, lines));
    ui.toast('Downloaded ' + filename, 'success', 'PDF ready');
  };
  ui.downloadCsv = function (filename, rows) {
    downloadBlob(filename, new Blob(['\ufeff' + makeCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    ui.toast('Downloaded ' + filename, 'success', 'CSV ready');
  };
  ui.downloadText = function (filename, text) {
    downloadBlob(filename, new Blob([text], { type: 'text/plain;charset=utf-8' }));
    ui.toast('Downloaded ' + filename, 'success', 'File ready');
  };
  ui.copyText = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    return Promise.resolve(legacyCopy(text));
  };
  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); return true;
    } catch (e) { return false; }
  }
  ui.statusLabel = function (s) {
    const key = String(s || '').toLowerCase().replace(/[^a-z]/g, '');
    const m = CHIP_MAP[key];
    return m ? m[1] : fmt.title(String(s || '—'));
  };
})();
