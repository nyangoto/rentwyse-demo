/* RentWyse click-through demo — application core: router, app shell, overlays, focus management */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, store = RW.store, calc = RW.calc, P = RW.personas, V = RW.views, D = RW.drawers, e = fmt.esc, icon = RW.icon;

  const uiState = RW.uiState = {
    drawer: null, modal: null, busy: null, openMenu: null, openNotif: false, railOpen: false,
    ctx: { persona: null, screen: null, propId: null }, current: null, tabs: {}, flow: {}, prefillCategory: null,
    marketTab: 'rents', estateFundTab: 'service', paymentsAll: false, _lastFocus: null
  };
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastRouteKey = null, booted = false;

  function S() { return store.state; }
  function sleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  function me() { return P[uiState.ctx.persona] || P.manager; }
  function esc(s) { return e(s); }

  /* ------------------------------ routing ------------------------------ */
  function parseHash() {
    let h = (location.hash || '#/').replace(/^#/, '');
    if (!h) h = '/';
    const parts = h.split('/').filter(Boolean);
    if (parts[0] === 'app' && P[parts[1]]) {
      const p = P[parts[1]];
      return { type: 'app', persona: parts[1], screen: parts[2] || p.landing, key: 'app/' + parts[1] + '/' + (parts[2] || p.landing) };
    }
    if (parts[0] === 'roles') return { type: 'public', page: 'roles', key: 'public/roles' };
    if (parts[0] === 'pricing') return { type: 'public', page: 'pricing', key: 'public/pricing' };
    if (parts[0] === 'trust') return { type: 'public', page: 'trust', key: 'public/trust' };
    if (parts[0] === 'walkthrough') return { type: 'public', page: 'walkthrough', key: 'public/walkthrough' };
    return { type: 'public', page: 'home', key: 'public/home' };
  }
  function syncContext(personaId) {
    const p = P[personaId];
    const allowed = calc.propsFor(personaId).map(function (x) { return x.id; });
    let prop = S().context.propertyId;
    if (p.defaultProp) prop = p.defaultProp;
    else if (!prop || allowed.indexOf(prop) === -1) prop = null;
    if (allowed.length === 0) prop = null;
    if (S().context.propertyId !== prop) { S().context.propertyId = prop; store.save(); }
    return prop;
  }
  function go(personaId, screen, opts) {
    opts = opts || {};
    if (opts.scroll) RW._pendingScroll = opts.scroll;
    const target = '#/app/' + personaId + '/' + screen;
    if (location.hash === target) handleRoute(); else location.hash = target;
  }
  function navigate(hash) { if (location.hash === hash) handleRoute(); else location.hash = hash; }
  function enterRole(role) {
    const p = P[role]; if (!p) return;
    uiState.flow = Object.assign({}, uiState.flow, {});
    closeOverlaysSilent();
    go(role, p.landing);
  }
  function closeOverlaysSilent() {
    uiState.drawer = null; uiState.modal = null; uiState.busy = null; uiState.openMenu = null; uiState.openNotif = false; uiState.railOpen = false; uiState._lastFocus = null;
  }
  function handleRoute() {
    const route = parseHash();
    closeOverlaysSilent();
    if (route.type === 'app') {
      const p = P[route.persona];
      let screen = route.screen;
      if (!V[screen]) { screen = p.landing; history.replaceState(null, '', '#/app/' + route.persona + '/' + screen); route.screen = screen; route.key = 'app/' + route.persona + '/' + screen; }
      syncContext(route.persona);
      uiState.ctx = { persona: route.persona, screen: screen, propId: S().context.propertyId };
      // A fresh entry into a transactional screen starts a fresh local flow. In-progress/completed
      // states that stay on the same hash (for example after Simulate payment success) are preserved.
      if (route.persona === 'tenant' && screen === 'pay') uiState.flow.pay = null;
      if (route.persona === 'caretaker' && screen === 'meter' && uiState.flow.meter && uiState.flow.meter.step === 2) uiState.flow.meter = null;
      if (route.persona === 'caretaker' && screen === 'caretaker-repairs') {
        if (uiState._keepTask) uiState._keepTask = false;
        else { uiState.flow.caretakerTask = null; uiState.flow.repairDraft = null; }
      }
      if ((route.persona === 'manager' || route.persona === 'owned') && screen === 'notices' && uiState.flow.notice && uiState.flow.notice.delivery) uiState.flow.notice = { unitId: null, type: 'Reminder', delivery: null, error: null };
      if (route.persona === 'onboarding' && screen === 'inbox') uiState.flow.inbox = null;
    } else {
      uiState.ctx = { persona: null, screen: null, propId: null };
    }
    uiState.current = route;
    const changed = lastRouteKey !== route.key;
    lastRouteKey = route.key;
    if (changed) window.scrollTo(0, 0);
    render(route, changed);
  }

  /* ------------------------------ shell ------------------------------ */
  function brandHtml(dark) {
    return RW.public.brand('#/', dark ? 'dark sm' : '').replace('href="#/"', 'href="#/"');
  }
  function railBadge(key) {
    let n = 0;
    if (key === 'tenantOpen') n = S().requests.filter(function (r) { return r.unitId === 'kilimani-B-204' && ['Resolved', 'Closed'].indexOf(r.status) === -1; }).length;
    else if (key === 'ownerApprovals') n = S().requests.filter(function (r) { return r.ownerId === 'david' && r.ownerApproval === 'pending' && r.status === 'Awaiting approval'; }).length;
    else if (key === 'draftInvoices') n = S().invoices.filter(function (i) { return i.propertyId !== 'westlands' && i.propertyId !== 'estate' && i.status === 'draft'; }).length;
    else if (key === 'unmatched') n = calc.reconStats().openManual.length;
    else if (key === 'openRepairs') n = calc.openRequests(calc.propsFor('manager').map(function (p) { return p.id; })).length;
    else if (key === 'noticeReview') n = RW.noticeHelper ? RW.noticeHelper.candidates().length : 0;
    else if (key === 'ownedApprovals') n = S().requests.filter(function (r) { return r.propertyId === 'westlands' && r.ownerApproval === 'pending' && r.status === 'Awaiting approval'; }).length;
    else if (key === 'caretakerRepairs') n = S().requests.filter(function (r) { return (r.propertyId === 'kilimani' || r.propertyId === 'ruiru') && ['Resolved', 'Closed', 'Rejected'].indexOf(r.status) === -1; }).length;
    else if (key === 'activeAlerts') n = S().alerts.filter(function (a) { return (a.propertyId === 'kilimani' || a.propertyId === 'ruiru') && (a.status === 'active' || a.status === 'open'); }).length;
    else if (key === 'syncPending') n = S().caretakerSync.pending.length;
    else if (key === 'estateApprovals') n = calc.estatePendingApprovals().length;
    else if (key === 'onbInvites') n = (RW.onb && S().onboarding) ? RW.onb.inviteCounts(S().onboarding).unsent : 0;
    else if (key === 'onbInbox') n = (S().onboarding && S().onboarding.inbox) ? S().onboarding.inbox.messages.filter(function (m) { return !m.read; }).length : 0;
    else if (key === 'onbGolive') n = (RW.onb && S().onboarding && !S().onboarding.goLive.live && RW.onb.readiness(S().onboarding).canGoLive) ? 1 : 0;
    return n;
  }
  function navBadgeHtml(key) {
    if (!key) return '';
    const n = railBadge(key);
    if (!n) return '';
    const alert = ['unmatched', 'activeAlerts', 'ownerApprovals', 'ownedApprovals', 'estateApprovals'].indexOf(key) !== -1;
    return '<span class="nav-count' + (alert ? ' alert' : '') + '">' + n + '</span>';
  }
  function activeNavId(screen, personaId) {
    if (screen === 'service-new') return 'requests';
    if (screen === 'property') return personaId === 'owned' ? 'property' : 'properties';
    if (screen === 'audit' && !P[personaId].nav.some(function (n) { return n.id === 'audit'; })) return 'settings';
    if (screen === 'market-privacy') return 'market-privacy';
    return screen;
  }
  function railHtml() {
    const p = me(); const pid = p.id; const active = activeNavId(uiState.ctx.screen, pid);
    const links = p.nav.map(function (n) {
      return '<a class="rail-link' + (n.id === active ? ' active' : '') + '" href="#/app/' + pid + '/' + n.id + '"' + (n.id === active ? ' aria-current="page"' : '') + '>' + icon(n.icon, 17) + '<span>' + e(n.label) + '</span>' + navBadgeHtml(n.badge) + '</a>';
    }).join('');
    return '<aside class="rail' + (uiState.railOpen ? ' open' : '') + '" id="rail" aria-label="Demo navigation">' +
      '<div class="rail-head">' + brandHtml() + '<button type="button" class="icon-btn on-dark rail-close" data-action="close-rail" aria-label="Close navigation">' + icon('x', 18) + '</button></div>' +
      '<div class="rail-role"><div class="role-ctx-label">' + e(p.ctxLabel || 'Viewing as') + '</div><div class="role-ctx-name"><span class="avatar">' + e(p.initials) + '</span><div><b>' + e(p.name) + '</b><span>' + e(p.org) + '</span></div></div></div>' +
      '<nav class="rail-nav"><div class="nav-label">' + (p.isPrivate ? 'Private platform role' : 'Workspace') + '</div>' + links + '</nav>' +
      '<div class="rail-foot"><a class="rail-link" href="#/trust">' + icon('shield', 16) + '<span>Trust, data &amp; limits</span></a><a class="rail-link" href="#/">' + icon('logout', 16) + '<span>Back to public site</span></a></div></aside>' +
      '<div class="rail-scrim' + (uiState.railOpen ? ' open' : '') + '" data-action="close-rail"></div>';
  }
  function propSelectorHtml() {
    const p = me(); const allowed = calc.propsFor(p.id);
    if (p.id === 'onboarding') return '<span class="ctx-static" title="Onboarding workspace">' + icon('sparkle', 14) + e((S().onboarding && S().onboarding.org.legalName) || 'New client workspace') + '</span>';
    if (p.id === 'market' || !allowed.length) return '';
    if (allowed.length === 1) return '<span class="ctx-static" title="Property context">' + icon('building', 14) + e(allowed[0].short || allowed[0].name) + '</span>';
    const allLabel = p.id === 'landlord' ? 'All properties (' + allowed.length + ')' : p.id === 'caretaker' ? 'All assigned properties' : 'All client properties';
    return '<span class="ctx-select-wrap">' + icon('building', 14) + '<select id="globalProperty" data-change="set-property" aria-label="Property context"><option value="">' + e(allLabel) + '</option>' + allowed.map(function (x) { return '<option value="' + x.id + '"' + (S().context.propertyId === x.id ? ' selected' : '') + '>' + e(x.name) + '</option>'; }).join('') + '</select></span>';
  }
  function notifKey(p) { return p.id === 'tenant' ? 'tenant' : p.id === 'manager' ? 'manager' : 'default'; }
  function notifsFor(p) { return S().notifications[notifKey(p)] || []; }
  function roleMenuHtml() {
    return '<div class="topdrop role-menu" role="menu" aria-label="Switch role"><h3>Switch role</h3><p>Same synthetic portfolio, different job. Your completed changes stay in place; navigation resets to the new role’s home.</p><div class="role-menu-grid">' +
      RW.personaList.map(function (id) {
        const x = P[id]; const cur = id === uiState.ctx.persona;
        return '<button type="button" role="menuitem" class="role-menu-item' + (id === 'market' ? ' market' : '') + (cur ? ' current' : '') + '" data-action="enter-role" data-role="' + id + '"><span class="rm-ic">' + icon(x.icon, 16) + '</span><span><b>' + e(x.label) + (cur ? ' · current' : '') + '</b><span>' + e(x.name) + ' · ' + e(x.org) + '</span></span></button>';
      }).join('') + '</div><div class="role-menu-foot"><small>' + icon('lock', 12) + ' Platform market view is private and never appears in customer roles.</small><a class="btn sm" href="#/" data-action="go-public">Public site</a></div></div>';
  }
  function userMenuHtml() {
    const p = me();
    return '<div class="topdrop user-menu" role="menu" aria-label="User menu"><div class="user-menu-head"><b>' + e(p.name) + '</b><span>' + e(p.label) + ' · Demo data</span></div>' +
      '<button type="button" role="menuitem" class="menu-item" data-action="toggle-role-menu">' + icon('users', 16) + 'Switch role</button>' +
      '<a role="menuitem" class="menu-item" href="#/trust" data-action="close-user-menu">' + icon('shield', 16) + 'Trust, data &amp; limits</a>' +
      '<a role="menuitem" class="menu-item" href="#/pricing" data-action="close-user-menu">' + icon('calc', 16) + 'Pricing</a>' +
      '<button type="button" role="menuitem" class="menu-item danger" data-action="ask-reset-demo">' + icon('refresh', 16) + 'Reset demo</button></div>';
  }
  function notifPanelHtml() {
    const p = me(); const list = notifsFor(p);
    return '<div class="topdrop notif-panel" role="dialog" aria-label="Notifications"><div class="notif-head"><h3>Notifications</h3><button type="button" class="link-btn" data-action="read-all-notifs">Mark all read</button></div><div class="notif-list">' +
      (list.length ? list.map(function (n, i) { return '<button type="button" class="notif-item' + (n.unread ? ' unread' : '') + '" data-action="open-notif" data-index="' + i + '"><span class="ni-ic">' + icon(n.icon, 16) + '</span><span><b>' + e(n.title) + '</b><p>' + e(n.body) + '</p><small>' + e(n.at) + '</small></span></button>'; }).join('') : '<div class="notif-item"><span><b>Nothing new</b><p>Updates from your properties will appear here.</p></span></div>') +
      '</div><div class="notif-foot">' + icon('info', 13) + ' Demo notifications only · no messages are sent.</div></div>';
  }
  function topbarHtml() {
    const p = me(); const title = RW.screenTitles[uiState.ctx.screen] || 'Workspace';
    const unread = notifsFor(p).some(function (n) { return n.unread; });
    const crumb = p.isPrivate ? 'Private platform view' : (p.id === 'onboarding' ? 'Acacia Court Apartments · setup' : (S().context.propertyId && p.id !== 'tenant' && p.id !== 'owned' && p.id !== 'estate' ? calc.property(S().context.propertyId).name : (p.id === 'tenant' ? 'Kilimani Heights' : p.id === 'owned' ? 'Westlands Court' : p.id === 'estate' ? 'Mwangaza Court Estate' : S().meta.org)));
    let drops = '';
    if (uiState.openMenu === 'role') drops += roleMenuHtml();
    if (uiState.openMenu === 'user') drops += userMenuHtml();
    if (uiState.openNotif) drops += notifPanelHtml();
    return '<header class="topbar"><div class="topbar-left"><button type="button" class="icon-btn topbar-menu-btn" data-action="open-rail" aria-label="Open navigation" aria-controls="rail">' + icon('menu', 20) + '</button><div class="topbar-title"><div class="crumb"><b>' + e(p.label) + '</b><span>·</span><span>' + e(crumb) + '</span></div><h2>' + e(title) + '</h2></div></div>' +
      '<div class="topbar-actions">' + propSelectorHtml() +
      '<span class="demo-pill" title="All data in this demo is synthetic">' + icon('shield', 12) + 'Demo data</span>' +
      '<button type="button" class="role-switch-btn" data-action="toggle-role-menu" aria-haspopup="true" aria-expanded="' + (uiState.openMenu === 'role' ? 'true' : 'false') + '" aria-label="Switch role">' + icon('users', 15) + '<span class="role-switch-label">Switch role</span>' + icon('chevron', 13) + '</button>' +
      '<button type="button" class="icon-btn" data-action="toggle-notif" aria-label="Notifications' + (unread ? ' (unread)' : '') + '" aria-haspopup="true" aria-expanded="' + (uiState.openNotif ? 'true' : 'false') + '">' + icon('bell', 19) + (unread ? '<span class="bell-dot"></span>' : '') + '</button>' +
      '<button type="button" class="user-btn" data-action="toggle-user-menu" aria-haspopup="true" aria-expanded="' + (uiState.openMenu === 'user' ? 'true' : 'false') + '" aria-label="User menu for ' + e(p.name) + '"><span class="avatar">' + e(p.initials) + '</span>' + icon('chevron', 13) + '</button>' + drops + '</div></header>';
  }
  function mobileNavHtml() {
    const p = me(); const active = activeNavId(uiState.ctx.screen, p.id);
    const links = p.mobile.map(function (id) {
      const n = p.nav.find(function (x) { return x.id === id; }); if (!n) return '';
      return '<a class="mnav-link' + (id === active ? ' active' : '') + '" href="#/app/' + p.id + '/' + n.id + '"' + (id === active ? ' aria-current="page"' : '') + '>' + icon(n.icon, 19) + '<span>' + e(n.label.split(' ')[0]) + '</span>' + (n.badge ? navBadgeHtml(n.badge).replace('nav-count', 'mnav-count') : '') + '</a>';
    }).join('');
    return '<nav class="mobile-nav" aria-label="Quick navigation">' + links + '</nav>';
  }
  function fabHtml() {
    const p = me(); if (!p.quick) return '';
    const q = p.quick;
    if (q.action === 'go') return '<button type="button" class="fab" data-action="go" data-screen="' + q.target + '" aria-label="' + e(q.label) + '" title="' + e(q.label) + '">' + icon(q.icon || 'plus', 22) + '</button>';
    if (q.action === 'scroll') return '<button type="button" class="fab" data-action="scroll-to" data-target="' + q.target + '" aria-label="' + e(q.label) + '" title="' + e(q.label) + '">' + icon(q.icon || 'plus', 22) + '</button>';
    return '<button type="button" class="fab" data-action="' + q.action + '" aria-label="' + e(q.label) + '" title="' + e(q.label) + '">' + icon(q.icon || 'plus', 22) + '</button>';
  }
  function appShellHtml(viewHtml) {
    return '<a class="skip-link" href="#main">Skip to content</a><div class="app-shell">' + railHtml() +
      '<div class="app-main">' + topbarHtml() + '<main id="main" class="content" tabindex="-1">' + viewHtml + '</main></div>' + mobileNavHtml() + fabHtml() + '</div>';
  }

  /* ------------------------------ overlays ------------------------------ */
  function overlayRoot() { return document.getElementById('overlay-root'); }
  function focusFirstOverlay() {
    const root = overlayRoot(); if (!root) return;
    setTimeout(function () {
      const target = root.querySelector('[data-autofocus]') || root.querySelector('.drawer-head .icon-btn, .modal-head .icon-btn');
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }, 30);
  }
  function renderOverlays(focus) {
    const root = overlayRoot(); if (!root) return;
    let html = '';
    if (uiState.drawer) {
      const d = uiState.drawer;
      let spec = null;
      try { spec = (D[d.type] || function () { return { title: 'Record', body: ui.empty('file', 'Nothing to show', '') }; })(d.id, d); } catch (err) { console.error(err); spec = { title: 'Record', body: ui.empty('alert', 'Could not open record', String(err.message || err)) }; }
      html += '<div class="overlay-backdrop" data-overlay="drawer"><aside class="drawer ' + (spec.size || '') + '" role="dialog" aria-modal="true" aria-labelledby="drawerTitle"><div class="drawer-head"><div><div class="eyebrow dark">' + e(spec.eyebrow || 'Record detail') + '</div><h2 id="drawerTitle">' + e(spec.title || 'Record') + '</h2>' + (spec.subtitle ? '<p>' + e(spec.subtitle) + '</p>' : '') + '</div><button type="button" class="icon-btn outline" data-action="close-drawer" aria-label="Close drawer" data-autofocus>' + icon('x', 18) + '</button></div><div class="drawer-body">' + (spec.body || '') + '</div>' + (spec.footer ? '<div class="drawer-foot">' + spec.footer + '</div>' : '') + '</aside></div>';
    }
    if (uiState.modal) {
      const m = modalSpec(uiState.modal);
      if (m) html += '<div class="overlay-backdrop modal-layer" data-overlay="modal"><div class="modal ' + (m.size || '') + '" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-head"><div><div class="eyebrow dark">' + e(m.eyebrow || 'Demo action') + '</div><h2 id="modalTitle">' + e(m.title || '') + '</h2>' + (m.subtitle ? '<p>' + e(m.subtitle) + '</p>' : '') + '</div><button type="button" class="icon-btn outline" data-action="close-modal" aria-label="Close dialog" data-autofocus>' + icon('x', 18) + '</button></div><div class="modal-body">' + (m.body || '') + '</div>' + (m.footer ? '<div class="modal-foot">' + m.footer + '</div>' : '') + '</div></div>';
    }
    root.innerHTML = html;
    if (focus) {
      if (uiState.modal || uiState.drawer) focusFirstOverlay();
      else if (uiState._lastFocus && document.contains(uiState._lastFocus)) {
        const target = uiState._lastFocus; uiState._lastFocus = null;
        setTimeout(function () { try { target.focus({ preventScroll: true }); } catch (err) {} }, 10);
      }
    }
  }
  function openDrawer(type, id) {
    if (!uiState.drawer && !uiState.modal) uiState._lastFocus = document.activeElement;
    uiState.drawer = { type: type, id: id }; uiState.openMenu = null; uiState.openNotif = false;
    renderOverlays(true);
  }
  function setDrawerSpec(spec) {
    if (!uiState.drawer && !uiState.modal) uiState._lastFocus = document.activeElement;
    uiState.drawer = spec; renderOverlays(true);
  }
  function closeDrawer() { uiState.drawer = null; renderOverlays(true); }
  function setModal(spec) {
    if (!uiState.modal) uiState._lastFocus = document.activeElement;
    uiState.modal = spec; uiState.openMenu = null; uiState.openNotif = false;
    renderOverlays(true);
  }
  function closeModal() {
    uiState.modal = null;
    // If a drawer is still open, focus should land on the drawer's close button, not the trigger behind it.
    if (uiState.drawer) uiState._lastFocus = null;
    renderOverlays(true);
  }
  function infoModal(o) {
    setModal({ type: 'info', title: o.title || 'Details', subtitle: o.subtitle || '', body: o.body || '', footer: o.footer || '<button type="button" class="btn" data-action="close-modal">Close</button>', size: o.size || 'md' });
  }
  function closeAllOverlays() { uiState.drawer = null; uiState.modal = null; uiState._lastFocus = null; renderOverlays(false); }

  /* ------------------------------ modal builders ------------------------------ */
  function unitText(unitId) { const u = calc.unit(unitId); return u ? u.label + ' · ' + calc.property(u.propertyId).name : '—'; }
  function modalSpec(m) {
    if (!m) return null;
    if (m.type === 'info') return { title: m.title, subtitle: m.subtitle, body: m.body, footer: m.footer, size: m.size || 'md' };
    if (m.type === 'invite-preview') return RW.onb.invitePreviewSpec(m.kind, m.id);
    if (m.type === 'reset-demo') return {
      eyebrow: 'Demo controls', title: 'Reset the demo?', subtitle: 'This restores the seeded synthetic portfolio.', size: 'sm',
      body: '<p class="small" style="margin-top:0">Every change you made in this browser — simulated payments, signed lease, uploaded documents, matched payments, meter readings, notices, approvals, budget edits and audit events — will be removed and the original demo state restored.</p><div class="callout warn" style="margin-bottom:0">' + icon('alert', 17) + '<div>This cannot be undone. Nothing outside this browser is affected.</div></div>',
      footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn danger" data-action="reset-demo-confirm">' + icon('refresh', 15) + 'Reset demo</button>'
    };
    if (m.type === 'match') return { eyebrow: 'Accountant · Manual fallback', title: 'Match payment manually', subtitle: 'Search for the right invoice, confirm the match and record the reason.', body: RW.accountant.matchModalHtml(), footer: RW.accountant.matchFooterHtml(), size: 'lg' };
    if (m.type === 'rentrun') return rentrunModalSpec();
    if (m.type === 'reminders') return remindersModalSpec();
    if (m.type === 'receipts-summary') return receiptsSummarySpec();
    if (m.type === 'upload-doc') return uploadDocSpec();
    if (m.type === 'lease-sign') return leaseSignSpec();
    if (m.type === 'maintenance-new') return maintenanceNewSpec();
    if (m.type === 'notice-approve') return noticeApproveSpec();
    if (m.type === 'view-doc') return viewDocSpec(m.id);
    if (m.type === 'source-line') return sourceLineSpec(m.owner, m.index);
    if (m.type === 'escalate-alert') return { eyebrow: 'Caretaker · Incident', title: 'Create incident & escalate', subtitle: 'Acknowledges the alert, records your note and escalates it to the property manager.', body: RW.caretaker.escalateModalHtml(), footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="confirm-escalate-alert" data-busy="escalateAlert">' + icon('send', 15) + 'Create incident &amp; escalate</button>', size: 'lg' };
    if (m.type === 'etims-payload') return etimsPayloadSpec(m.id);
    if (m.type === 'estate-spend') return { eyebrow: 'Estate · Actual spending', title: 'Record actual spending', subtitle: 'Adds to actual YTD and reduces budget variance.', body: RW.estate.spendModalHtml(), footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="estate-spend-save" data-busy="estateSpend">' + icon('check', 15) + 'Record spending</button>', size: 'md' };
    if (m.type === 'estate-decision') return { eyebrow: 'Estate committee · Decision', title: (uiState.flow.estateDecision && uiState.flow.estateDecision.decision === 'approved') ? 'Approve this cost?' : 'Reject this cost?', subtitle: 'Record the committee decision, reviewer and reason.', body: RW.estate.decisionModalHtml(), footer: RW.estate.decisionFooterHtml(), size: 'lg' };
    if (m.type === 'estate-notice') return { eyebrow: 'Estate · Estate-wide notice', title: 'Review and approve notice', subtitle: 'Simulated delivery to all 96 houses.', body: RW.estate.noticeModalHtml(), footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="estate-notice-confirm" data-busy="estateNotice">' + icon('send', 15) + 'Approve &amp; simulate send</button>', size: 'lg' };
    if (m.type === 'estate-statement') return { eyebrow: 'Estate · Owner statement', title: 'House owner statement', subtitle: 'MC-014 · February 2026 · synthetic demo record', body: RW.estate.statementModalHtml(), footer: '<button type="button" class="btn" data-action="close-modal">Close</button><button type="button" class="btn primary" data-action="download-estate-statement">' + icon('download', 15) + 'Download PDF</button>', size: 'lg' };
    if (m.type === 'estate-meeting') return { eyebrow: 'Estate · Meeting report', title: 'Estate management meeting report', subtitle: 'February 2026 · prepared for the committee', body: RW.estate.meetingModalHtml(), footer: '<button type="button" class="btn" data-action="close-modal">Close</button><button type="button" class="btn primary" data-action="download-estate-meeting">' + icon('download', 15) + 'Download PDF</button>', size: 'lg' };
    return { title: 'Demo action', body: '<p class="small">This action is not available.</p>', footer: '<button type="button" class="btn" data-action="close-modal">Close</button>' };
  }

  /* ----- rent run modal ----- */
  function clientDrafts() {
    let ids = calc.propsFor('manager').map(function (p) { return p.id; });
    if (uiState.ctx.persona === 'manager' && S().context.propertyId) ids = [S().context.propertyId];
    return S().invoices.filter(function (i) { return i.status === 'draft' && ids.indexOf(i.propertyId) !== -1; });
  }
  function rentrunModalSpec() {
    const f = uiState.flow.rentrun || { step: 0 };
    const drafts = clientDrafts();
    const scopeProps = calc.propsFor('manager').filter(function (p) { return !(uiState.ctx.persona === 'manager' && S().context.propertyId) || p.id === S().context.propertyId; });
    const occCount = calc.unitsForProps(scopeProps.map(function (p) { return p.id; }), true).length;
    let body = '', footer = '';
    if (f.step === 0) {
      body = '<div class="stepper-wrap">' + ui.stepper(['Review scope', 'Review & issue', 'Done'], 0) + '</div>' +
        '<div class="callout info" style="margin-top:0">' + icon('info', 17) + '<div><strong>March 2026 rent run.</strong> Invoices are generated from signed lease terms: rent, utility recoveries, due date and grace period. ' + drafts.length + ' draft invoice' + (drafts.length === 1 ? '' : 's') + ' are already pre-generated and waiting for issue.</div></div>' +
        '<div class="table-wrap"><table class="tbl compact"><tbody><tr><td>Period</td><td class="num"><strong>March 2026</strong></td></tr><tr><td>Scope</td><td class="num">' + scopeProps.map(function (p) { return e(p.name); }).join(', ') + '</td></tr><tr><td>Occupied units</td><td class="num">' + occCount + ' across ' + scopeProps.length + ' propert' + (scopeProps.length === 1 ? 'y' : 'ies') + '</td></tr><tr><td>Draft invoices waiting</td><td class="num"><strong>' + drafts.length + '</strong></td></tr><tr><td>Total value of drafts</td><td class="num"><strong>' + fmt.kes(drafts.reduce(function (s, i) { return s + i.total; }, 0)) + '</strong></td></tr><tr><td>Notifications on issue</td><td class="num">Simulated · no SMS or email sent</td></tr></tbody></table></div>' +
        '<p class="card-note">' + icon('shield', 13) + ' Reviewing scope does not issue anything. The next step shows each draft invoice before issue.</p>';
      footer = '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="rentrun-next">Review ' + drafts.length + ' draft invoice' + (drafts.length === 1 ? '' : 's') + ' ' + icon('right', 15) + '</button>';
    } else if (f.step === 1) {
      body = '<div class="stepper-wrap">' + ui.stepper(['Review scope', 'Review & issue', 'Done'], 1) + '</div>' +
        (drafts.length ? '<div class="table-wrap"><table class="tbl compact"><thead><tr><th>Invoice</th><th>Tenant &amp; unit</th><th>Due</th><th class="num">Total</th></tr></thead><tbody>' + drafts.map(function (i) { return '<tr><td><span class="ref-code">' + e(i.id) + '</span></td><td><span class="cell-main">' + e(i.tenantName) + '</span><span class="cell-sub">' + e(unitText(i.unitId)) + '</span></td><td>' + fmt.date(i.dueDate) + '</td><td class="num"><strong>' + fmt.kes(i.total) + '</strong></td></tr>'; }).join('') + '<tr class="total-row"><td colspan="3">' + drafts.length + ' draft invoice' + (drafts.length === 1 ? '' : 's') + '</td><td class="num">' + fmt.kes(drafts.reduce(function (s, i) { return s + i.total; }, 0)) + '</td></tr></tbody></table></div>' : '<div class="badge-soft">' + icon('check', 13) + 'No draft invoices are waiting. All March invoices have been issued.</div>') +
        '<div class="callout info" style="margin-bottom:0">' + icon('send', 17) + '<div><strong>On issue:</strong> each draft becomes a pending invoice on the unit ledger, owner statements include it, and tenants with open invoices become eligible for reminders. Tenant notification is simulated.</div></div>';
      footer = '<button type="button" class="btn" data-action="rentrun-back">Back</button>' + (drafts.length ? '<button type="button" class="btn primary" data-action="rentrun-issue" data-busy="issueDrafts">' + icon('check', 15) + 'Issue ' + drafts.length + ' invoice' + (drafts.length === 1 ? '' : 's') + ' &amp; notify (simulated)</button>' : '<button type="button" class="btn primary" data-action="close-modal">Close</button>');
    } else {
      body = '<div class="success-mark">' + icon('check', 20) + '</div><h3 style="font-size:21px;margin-bottom:6px">Rent run issued</h3><p class="small muted">' + (f.count || 0) + ' invoice' + ((f.count || 0) === 1 ? '' : 's') + ' issued for March 2026 · ' + fmt.kes(f.total || 0) + '. Each is now pending on the unit ledger and queued for Zoho Books sync. Tenant notification was simulated.</p><div class="callout success" style="margin-bottom:0">' + icon('shield', 17) + '<div><strong>Audit event recorded.</strong> Invoices issued in bulk · ' + (f.ids || []).join(', ') + '</div></div>';
      footer = '<button type="button" class="btn" data-action="close-modal">Close</button><button type="button" class="btn primary" data-action="close-modal-go" data-screen="invoices">View invoices ' + icon('right', 15) + '</button>';
    }
    return { eyebrow: 'Property manager · Rent run', title: 'Monthly rent run — March 2026', subtitle: 'Lease terms → draft invoices → issue → reminders → ledger', body: body, footer: footer, size: 'lg' };
  }

  /* ----- reminders modal ----- */
  function reminderRecipients() {
    let ids = calc.propsFor('manager').map(function (p) { return p.id; });
    if (uiState.ctx.persona === 'manager' && S().context.propertyId) ids = [S().context.propertyId];
    return S().invoices.filter(function (i) { return ids.indexOf(i.propertyId) !== -1 && ['pending', 'overdue', 'partial'].indexOf(calc.invoiceStatus(i)) !== -1 && !i.reminderSent; });
  }
  function remindersModalSpec() {
    const f = uiState.flow.reminders || { step: 0 };
    const list = reminderRecipients();
    let body, footer;
    if (f.step === 0) {
      body = '<div class="callout info" style="margin-top:0">' + icon('bell', 17) + '<div><strong>Automatic rent reminders.</strong> These tenants have an open invoice and no reminder recorded yet. In the demo, sending queues simulated SMS and email messages only.</div></div>' +
        '<div class="table-wrap"><table class="tbl compact"><thead><tr><th>Tenant</th><th>Unit</th><th class="num">Balance</th><th>Status</th><th>Message</th></tr></thead><tbody>' + (list.length ? list.map(function (i) { return '<tr><td><span class="cell-main">' + e(i.tenantName) + '</span></td><td>' + e(unitText(i.unitId)) + '</td><td class="num">' + fmt.kes(calc.invoiceBalance(i)) + '</td><td>' + ui.chip(calc.invoiceStatus(i)) + '</td><td class="small">Rent reminder · due ' + fmt.date(i.dueDate) + '</td></tr>'; }).join('') : '<tr><td colspan="5">' + ui.empty('check', 'No reminders to send', 'Every open invoice already has a reminder recorded or there are no open invoices in scope.') + '</td></tr>') + '</tbody></table></div>' +
        '<p class="card-note">' + icon('shield', 13) + ' Simulated delivery only. Real reminders in production would use an approved SMS/email provider and record delivery status per message.</p>';
      footer = '<button type="button" class="btn" data-action="close-modal">Cancel</button>' + (list.length ? '<button type="button" class="btn primary" data-action="reminders-send" data-busy="remindersSend">' + icon('send', 15) + 'Send ' + list.length + ' simulated reminder' + (list.length === 1 ? '' : 's') + '</button>' : '');
    } else {
      body = '<div class="success-mark">' + icon('check', 20) + '</div><h3 style="font-size:21px;margin-bottom:6px">' + (f.count || 0) + ' reminder' + ((f.count || 0) === 1 ? '' : 's') + ' queued (simulated)</h3><p class="small muted">Each invoice now shows <em>reminder sent</em>. No real SMS or email was delivered. Delivery status is recorded as simulated.</p><div class="callout success" style="margin-bottom:0">' + icon('shield', 17) + '<div><strong>Audit event recorded.</strong> Rent reminders queued · ' + (f.count || 0) + ' recipients · simulated delivery</div></div>';
      footer = '<button type="button" class="btn primary" data-action="close-modal">Done</button>';
    }
    return { eyebrow: 'Property manager · Rent reminders', title: 'Send rent reminders', subtitle: 'Open invoices in the current workspace scope', body: body, footer: footer, size: 'lg' };
  }

  /* ----- receipts summary modal ----- */
  function receiptsSummarySpec() {
    const pays = S().payments.slice().sort(function (a, b) { return (a.date + a.receiptNo) < (b.date + b.receiptNo) ? 1 : -1; }).slice(0, 8);
    return {
      eyebrow: 'Property manager · Receipts', title: 'Receipts issued', subtitle: 'Every reconciled payment automatically has a numbered receipt.', size: 'lg',
      body: '<div class="callout success" style="margin-top:0">' + icon('check', 17) + '<div><strong>' + S().payments.length + ' receipts issued in total.</strong> Receipts are generated at the moment a payment is matched — automatic or manual, seeded or simulated. Open any receipt to download or share it.</div></div>' +
        '<div class="list">' + pays.map(function (p) { const inv = calc.invoice(p.invoiceId); return '<div class="list-item"><div class="list-main"><span class="list-ic">' + icon('receipt', 15) + '</span><div><b>' + fmt.kes(p.amount) + ' · ' + e(p.receiptNo) + '</b><p>' + e(p.payer) + ' · ' + e(unitText(p.unitId)) + ' · ' + fmt.date(p.date) + ' · ' + (inv ? e(inv.id) : '') + (p.simulated ? ' · <strong>Simulated M-Pesa payment</strong>' : '') + '</p></div></div><button type="button" class="btn xs" data-action="open-receipt" data-id="' + p.id + '">View receipt</button></div>'; }).join('') + '</div>',
      footer: '<button type="button" class="btn" data-action="close-modal">Close</button><button type="button" class="btn primary" data-action="close-modal-go" data-screen="payments">Open payments &amp; reconciliation ' + icon('right', 15) + '</button>'
    };
  }

  /* ----- document upload modal ----- */
  function uploadDocSpec() {
    const f = uiState.flow.uploadDoc || {};
    if (f.done) {
      const doc = S().documents.find(function (d) { return d.id === f.docId; });
      return {
        eyebrow: 'Tenant · Documents', title: 'Document stored', subtitle: doc ? doc.name : '', size: 'md',
        body: '<div class="success-mark">' + icon('check', 20) + '</div><h3 style="font-size:20px;margin-bottom:5px">' + e(f.docType || 'Document') + ' uploaded</h3><p class="small muted">Your document is attached to Unit B-204 and recorded on the document audit timeline. ' + (f.docType === 'Proof of residence' ? 'The management request <strong>DR-2026-014</strong> is now marked fulfilled.' : 'The document checklist has been updated.') + '</p>' +
          '<div class="card card-pad soft" style="margin-top:12px"><div class="flex items-center gap12"><span class="list-ic filled">' + icon('file', 18) + '</span><div><b>' + e(doc ? doc.name : '') + '</b><p class="small muted" style="margin:2px 0 0">' + e(doc ? doc.type : '') + ' · ' + e(doc ? doc.size : '') + ' · ' + fmt.date(doc ? doc.uploadedAt : S().meta.demoDate) + ' · ' + e(doc ? doc.source : '') + '</p></div></div></div>' +
          '<div class="callout info" style="margin-bottom:0">' + icon('shield', 17) + '<div><strong>Simulated upload.</strong> Only file metadata is stored in this browser. In production, documents need server-side malware scanning, tenant-scoped storage, retention and consent rules.</div></div>',
        footer: '<button type="button" class="btn primary" data-action="close-doc-upload">Done</button>'
      };
    }
    const types = ['National ID', 'Proof of residence', 'Proof of payment', 'Other document'];
    const cur = f.docType || 'National ID';
    const sizes = { 'National ID': 'national-id-synthetic.pdf', 'Proof of residence': 'proof-of-residence-synthetic.pdf', 'Proof of payment': 'proof-of-payment-synthetic.pdf', 'Other document': 'supporting-document-synthetic.pdf' };
    const body = '<div class="callout warn" style="margin-top:0">' + icon('shield', 17) + '<div><strong>Requested or optional document.</strong> This demo never uploads a file to a server. Choose a file from this device for its metadata, or use a synthetic sample.</div></div>' +
      '<div class="field"><label for="docType">Document type</label><select class="select" id="docType" data-bind="uploadDoc.docType">' + types.map(function (t) { return '<option' + (cur === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
      '<div class="field" style="margin-top:12px"><label for="docFile">Choose a file <span class="hint">PDF, JPG or PNG</span></label><input class="input" id="docFile" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/*" data-doc-file></div>' +
      '<div class="btn-row" style="margin-top:10px"><button type="button" class="btn sm" data-action="doc-sample-file">' + icon('file', 14) + 'Use a synthetic sample file</button><span class="small muted">or</span><span class="small muted">choose your own file above</span></div>' +
      (f.fileName ? '<div class="card card-pad soft" style="margin-top:12px;padding:12px 14px"><div class="flex items-center gap12"><span class="list-ic filled">' + icon('check', 16) + '</span><div><b>' + e(f.fileName) + '</b><p class="small muted" style="margin:2px 0 0">' + (f.isSample ? 'Synthetic sample · ' : 'Selected from device · ') + e(fmt.fileSize(f.fileSize || 0)) + ' · ready to upload</p></div></div></div>' : '') +
      (f.error ? '<div class="form-error" style="margin-top:12px" role="alert">' + e(f.error) + '</div>' : '');
    return { eyebrow: 'Tenant · Upload document', title: 'Upload a document', subtitle: 'Attach to Unit B-204, Kilimani Heights.', body: body, footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="doc-upload-submit" data-busy="docUpload">' + icon('upload', 15) + 'Upload document</button>', size: 'md' };
  }
  function sampleDocName(type) {
    return ({ 'National ID': 'national-id-synthetic.pdf', 'Proof of residence': 'proof-of-residence-synthetic.pdf', 'Proof of payment': 'proof-of-payment-synthetic.pdf', 'Other document': 'supporting-document-synthetic.pdf' })[type] || 'supporting-document-synthetic.pdf';
  }

  /* ----- lease sign modal ----- */
  function leaseSignSpec() {
    const f = uiState.flow.leaseSign || { step: 0, consent: false, name: 'Amina Wanjiku', error: null };
    const l = S().leases['l-amina'];
    let body = '', footer = '';
    if (f.step === 0) {
      body = '<div class="stepper-wrap">' + ui.stepper(['Review & consent', 'Sign', 'Stored'], 0) + '</div>' +
        '<div class="card card-pad soft" style="margin-bottom:12px"><div class="card-head" style="margin-bottom:6px"><div><h3 style="font-size:17px;margin-bottom:2px">' + e(l.title) + '</h3><p class="sub">' + e(l.period) + ' · Unit B-204, Kilimani Heights</p></div><span class="badge-soft">' + fmt.kes(l.rent) + '/month</span></div>' +
        '<div class="summary-rows"><div><span>Rent</span><span><strong>' + fmt.kes(l.rent) + '</strong> per month (current ' + fmt.kes(l.currentRent) + ')</span></div><div><span>Due date</span><span>5th of each month</span></div><div><span>Grace period</span><span>' + l.graceDays + ' days</span></div><div><span>Late-payment penalty</span><span>' + l.penaltyRate + '% of outstanding rent, once per month after grace, max ' + fmt.kes(l.penaltyMax) + '</span></div><div><span>Notice period</span><span>' + l.noticeDays + ' days</span></div><div><span>Source clause</span><span>' + e(l.clause) + '</span></div></div></div>' +
        '<label class="check-item" style="padding:11px 12px;border:1px solid var(--line);border-radius:9px;background:var(--paper)"><input type="checkbox" id="leaseConsent" data-lease-consent ' + (f.consent ? 'checked' : '') + '><span>I have read and agree to the lease renewal terms above. I consent to signing this renewal electronically in this demo.</span></label>' +
        (f.error ? '<div class="form-error" style="margin-top:12px" role="alert">' + e(f.error) + '</div>' : '') +
        '<p class="card-note">' + icon('info', 13) + ' Synthetic lease summary · not legal advice. This typed signature is a demo placeholder for a production e-signature or wet-ink process.</p>';
      footer = '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="lease-sign-next">Continue to sign ' + icon('right', 15) + '</button>';
    } else if (f.step === 1) {
      const name = f.name || '';
      body = '<div class="stepper-wrap">' + ui.stepper(['Review & consent', 'Sign', 'Stored'], 1) + '</div>' +
        '<div class="card card-pad soft" style="margin-bottom:12px"><div class="flex justify-between gap12 wrap"><div><span class="label">Signing as</span><b>Amina Wanjiku · Tenant</b><span class="small muted" style="display:block">Lease renewal 2026/27 · B-204 · ' + e(l.period) + '</span></div><div class="right"><span class="label">Rent</span><b>' + fmt.kes(l.rent) + '/month</b></div></div></div>' +
        '<div class="field"><label for="leaseSignName">Type your full legal name to sign</label><input class="input" id="leaseSignName" type="text" autocomplete="off" maxlength="70" value="' + e(name) + '" data-bind="leaseSign.name" data-autofocus></div>' +
        '<div class="signature-box"><span class="label">Signature preview</span><span class="sig-preview" id="sigPreview">' + (name ? e(name) : '&nbsp;') + '</span><span class="tiny muted">Typed-signature placeholder · synthetic lease</span></div>' +
        (f.error ? '<div class="form-error" style="margin-top:12px" role="alert">' + e(f.error) + '</div>' : '') +
        '<p class="card-note">' + icon('shield', 13) + ' By choosing <em>Sign and store copy</em>, the demo records your typed name, timestamp and audit events, and stores a signed copy in your documents. No legally binding signature is created.</p>';
      footer = '<button type="button" class="btn" data-action="lease-sign-back">Back</button><button type="button" class="btn primary" data-action="lease-sign-submit" data-busy="leaseSign">' + icon('edit', 15) + 'Sign and store copy</button>';
    } else {
      body = '<div class="stepper-wrap">' + ui.stepper(['Review & consent', 'Sign', 'Stored'], 3) + '</div>' +
        '<div class="success-mark">' + icon('check', 20) + '</div><h3 style="font-size:21px;margin-bottom:5px">Signed copy stored</h3><p class="small muted">' + e(l.signatureName || 'Amina Wanjiku') + ' signed the lease renewal on ' + fmt.dateTime(l.signedAt || '2026-03-02T09:30:00') + '. The signed copy is attached to Unit B-204 and the document audit timeline has been updated.</p>' +
        '<div class="timeline" style="margin-top:14px"><div class="tl-item done"><span class="tl-dot"></span><div><b>Lease renewal prepared</b><span>Mwangaza Property Services</span><time>20 Feb 2026, 11:15</time></div></div><div class="tl-item done"><span class="tl-dot"></span><div><b>Sent to tenant for signature</b><span>Mwangaza Property Services</span><time>20 Feb 2026, 11:18</time></div></div><div class="tl-item current"><span class="tl-dot"></span><div><b>Signed by tenant</b><span>' + e(l.signatureName || 'Amina Wanjiku') + ' · typed electronic signature placeholder</span><time>' + fmt.dateTime(l.signedAt || '2026-03-02T09:30:00') + '</time></div></div><div class="tl-item done"><span class="tl-dot"></span><div><b>Signed copy stored</b><span>Lease renewal 2026-27 — signed.pdf · 261 KB</span></div></div></div>' +
        '<div class="callout success" style="margin-bottom:0">' + icon('shield', 17) + '<div><strong>Audit event recorded.</strong> Lease signed (simulated e-signature) · B-204 · Amina Wanjiku · lease renewal 2026/27.</div></div>';
      footer = '<button type="button" class="btn primary" data-action="lease-sign-done">Done</button>';
    }
    return { eyebrow: 'Tenant · Lease renewal', title: 'Sign lease renewal', subtitle: 'Lease renewal 2026/27 · B-204 · Amina Wanjiku', body: body, footer: footer, size: 'lg' };
  }

  /* ----- maintenance new modal ----- */
  function maintenanceNewSpec() {
    const p = me();
    const f = uiState.flow.maintenanceNew;
    if (!f) return { title: 'New maintenance request', body: '' };
    const props = (p.id === 'owned' ? calc.propsFor('owned') : calc.propsFor('manager'));
    const prop = calc.property(f.propertyId) || props[0];
    const units = S().units.filter(function (u) { return u.propertyId === prop.id; });
    const est = Number(f.estimate) || 0;
    const body = '<div class="form-grid">' +
      '<div class="field"><label for="mn-prop">Property</label><select class="select" id="mn-prop" data-change="maint-new-property">' + props.map(function (x) { return '<option value="' + x.id + '"' + (x.id === prop.id ? ' selected' : '') + '>' + e(x.name) + ' · ' + e(x.ownerName) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="mn-unit">Unit</label><select class="select" id="mn-unit" data-bind="maintenanceNew.unitId">' + units.map(function (u) { return '<option value="' + u.id + '"' + (f.unitId === u.id ? ' selected' : '') + '>' + e(u.label) + (u.tenantName ? ' — ' + e(u.tenantName) : ' — vacant') + '</option>'; }).join('') + '</select></div>' +
      '<div class="field full"><label for="mn-title">Issue title</label><input class="input" id="mn-title" type="text" maxlength="90" placeholder="e.g. Geyser leaking — replacement recommended" value="' + e(f.title || '') + '" data-bind="maintenanceNew.title"></div>' +
      '<div class="field"><label for="mn-cat">Category</label><select class="select" id="mn-cat" data-bind="maintenanceNew.category">' + ['Repair', 'Water', 'Electricity', 'Noise', 'Security', 'Other'].map(function (c) { return '<option' + (f.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="mn-prio">Priority</label><select class="select" id="mn-prio" data-bind="maintenanceNew.priority">' + ['Low', 'Medium', 'High', 'Critical'].map(function (c) { return '<option' + (f.priority === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="mn-contractor">Contractor / internal staff <span class="hint">Optional</span></label><input class="input" id="mn-contractor" type="text" maxlength="70" placeholder="e.g. BrightFix Electrical" value="' + e(f.contractor || '') + '" data-bind="maintenanceNew.contractor"></div>' +
      '<div class="field"><label for="mn-est">Cost estimate (KES) <span class="hint">Optional</span></label><div class="input-group"><span class="prefix">KES</span><input class="input" id="mn-est" type="number" min="0" step="100" placeholder="e.g. 38000" value="' + e(f.estimate || '') + '" data-bind="maintenanceNew.estimate" data-maint-estimate></div></div>' +
      '<div class="field full"><label for="mn-desc">Scope &amp; description</label><textarea class="textarea" id="mn-desc" rows="3" maxlength="600" placeholder="What is wrong, what the contractor recommends and any access notes." data-bind="maintenanceNew.description">' + e(f.description || '') + '</textarea></div></div>' +
      '<div class="callout ' + (est > S().meta.approvalThreshold ? 'warn' : 'info') + '" id="maintThresholdBox" style="margin-bottom:0">' + icon('shield', 17) + '<div id="maintThresholdHint">' + maintThresholdHint(est) + '</div></div>' +
      (f.error ? '<div class="form-error" style="margin-top:12px" role="alert">' + e(f.error) + '</div>' : '');
    return { eyebrow: p.id === 'owned' ? 'Owned-property manager · Maintenance' : 'Property manager · Maintenance', title: 'New maintenance request', subtitle: 'Above ' + fmt.kes(S().meta.approvalThreshold) + ' routes to the owner or approver automatically.', body: body, footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="maint-new-submit" data-busy="maintNew">' + icon('send', 15) + 'Submit request</button>', size: 'lg' };
  }
  function maintThresholdHint(est) {
    const th = S().meta.approvalThreshold;
    if (!(est > 0)) return 'Enter an estimate to see whether owner approval will be required. Requests above <strong>' + fmt.kes(th) + '</strong> are routed for approval.';
    if (est > th) return '<strong>' + fmt.kes(est) + ' is above the ' + fmt.kes(th) + ' threshold.</strong> The request will be created as <em>Awaiting approval</em> and the owner/approver will see it immediately.';
    return '<strong>' + fmt.kes(est) + ' is within the ' + fmt.kes(th) + ' threshold.</strong> No owner approval is required; the request will be created as <em>Submitted</em>.';
  }

  /* ----- notice approve modal ----- */
  function noticeApproveSpec() {
    const busy = uiState.busy === 'noticeApprove';
    return { eyebrow: 'Property manager · Notices', title: 'Review and approve notice', subtitle: 'Template for review · human approval required before simulated sending.', body: RW.noticeHelper ? RW.noticeHelper.modalHtml() : '', footer: '<button type="button" class="btn" data-action="close-modal">Cancel</button><button type="button" class="btn primary" data-action="notice-approve-confirm" data-busy="noticeApprove">' + (busy ? ui.spinner('Queuing simulated delivery…') : icon('check', 15) + 'Approve &amp; simulate send') + '</button>', size: 'lg' };
  }

  /* ----- document viewer modal ----- */
  function viewDocSpec(id) {
    const l = S().leases['l-amina'];
    let doc = S().documents.find(function (d) { return d.id === id; });
    if (!doc && id === 'DOC-LEASE-AMINA') doc = { id: id, name: 'Lease renewal 2026-27 — signed.pdf', type: 'Lease', status: 'signed', uploadedAt: (l.signedAt || S().meta.demoDate).slice(0, 10), size: '261 KB', source: 'Tenant e-signature' };
    if (!doc && id === 'DOC-LEASE-DRAFT') doc = { id: id, name: 'Lease renewal 2026-27 — draft for signature.pdf', type: 'Lease', status: 'awaiting', uploadedAt: '2026-02-20', size: '248 KB', source: S().meta.org };
    if (!doc) return { title: 'Document', body: ui.empty('file', 'Document not found', ''), footer: '<button type="button" class="btn" data-action="close-modal">Close</button>' };
    const body = '<div class="doc-preview"><div class="doc-paper"><div class="flex justify-between items-start gap12 wrap">' + RW.public.brand('#/', 'dark sm') + '<span class="ref-code">' + e(doc.id) + '</span></div><h3 style="margin:18px 0 4px;font-size:22px">' + e(doc.name) + '</h3><p class="small muted">' + e(doc.type) + ' · synthetic document preview</p><hr><div class="doc-lines"><span></span><span></span><span></span><span></span><span></span><span style="width:62%"></span></div><p class="small muted" style="margin-top:18px">This is a placeholder preview for the click-through demo. No real lease, ID, bank statement or personal document is stored in this artifact.</p><div class="doc-watermark">SYNTHETIC · DEMO</div></div></div>' +
      '<dl class="kv left" style="margin-top:14px"><dt>Document</dt><dd>' + e(doc.name) + '</dd><dt>Type</dt><dd>' + e(doc.type) + '</dd><dt>Status</dt><dd>' + (doc.status === 'awaiting' ? 'Awaiting signature' : doc.status === 'signed' ? 'Signed copy stored' : doc.status === 'received' ? 'Received' : fmt.title(doc.status)) + '</dd><dt>Date</dt><dd>' + fmt.date(doc.uploadedAt) + '</dd><dt>Size</dt><dd>' + e(doc.size || '—') + '</dd><dt>Source</dt><dd>' + e(doc.source || '—') + '</dd><dt>Unit</dt><dd>Kilimani Heights · B-204</dd></dl>';
    const footer = '<button type="button" class="btn" data-action="close-modal">Close</button><button type="button" class="btn primary" data-action="download-doc" data-id="' + e(doc.id) + '">' + icon('download', 15) + 'Download placeholder PDF</button>';
    return { eyebrow: 'Document viewer', title: 'Document preview', subtitle: doc.name + ' · demo placeholder', body: body, footer: footer, size: 'lg' };
  }

  /* ----- owner statement source modal ----- */
  function sourceLineSpec(owner, index) {
    const st = S().ownerStatements[owner + ':2026-02'];
    if (!st) return { title: 'Source', body: ui.empty('file', 'Statement not found', '') };
    if (index === 'collections') {
      const pays = S().payments.filter(function (p) { const pr = calc.property(p.propertyId); return pr && pr.ownerId === owner && p.date <= '2026-02-28'; }).slice(0, 8);
      return { eyebrow: 'Owner statement · Source', title: 'Rent collected — source records', subtitle: st.ownerName + ' · February 2026 · ' + st.sourceCount + ' receipts', size: 'lg',
        body: '<div class="callout info" style="margin-top:0">' + icon('info', 17) + '<div><strong>' + fmt.kes(st.rentReceived) + '</strong> collected across ' + st.sourceCount + ' tenant receipts, reconciled to unit ledgers and banked in the estate/owner collection account. Showing ' + pays.length + ' most recent synthetic receipts.</div></div><div class="table-wrap"><table class="tbl compact"><thead><tr><th>Receipt</th><th>Date</th><th>Payer</th><th>Unit</th><th class="num">Amount</th></tr></thead><tbody>' + pays.map(function (p) { return '<tr><td><span class="ref-code">' + e(p.receiptNo) + '</span></td><td>' + fmt.date(p.date) + '</td><td>' + e(p.payer) + '</td><td>' + e(unitText(p.unitId)) + '</td><td class="num">' + fmt.kes(p.amount) + '</td></tr>'; }).join('') + '</tbody></table></div>',
        footer: '<button type="button" class="btn" data-action="close-modal">Close</button>' };
    }
    const line = st.expenses[Number(index)];
    if (!line) return { title: 'Source', body: ui.empty('file', 'Line not found', '') };
    const req = line.sourceType === 'request' ? calc.request(line.ref) : null;
    return { eyebrow: 'Owner statement · Source', title: line.label, subtitle: line.ref + ' · ' + st.period, size: 'md',
      body: '<div class="summary-rows"><div><span>Statement line</span><span><strong>' + e(line.label) + '</strong></span></div><div><span>Amount</span><span><strong>' + fmt.kes(line.amount) + '</strong></span></div><div><span>Source reference</span><span><span class="ref-code">' + e(line.ref) + '</span></span></div><div><span>Owner</span><span>' + e(st.ownerName) + '</span></div><div><span>Period</span><span>' + e(st.period) + '</span></div></div><div class="callout info">' + icon('info', 17) + '<div>' + e(line.note) + '</div></div>' + (req ? '<div class="card card-pad soft"><span class="label">Linked maintenance request</span><b>' + e(req.title) + '</b><p class="small muted" style="margin:4px 0 0">' + e(req.id) + ' · ' + e(unitText(req.unitId)) + ' · ' + e(req.status) + (req.ownerApproval === 'pending' ? ' · owner approval pending' : '') + (req.costEstimate ? ' · estimate ' + fmt.kes(req.costEstimate) : '') + '</p></div>' : ''),
      footer: '<button type="button" class="btn" data-action="close-modal">Close</button>' + (req ? '<button type="button" class="btn primary" data-action="open-request-from-modal" data-id="' + e(req.id) + '">Open request ' + e(req.id) + '</button>' : '') };
  }

  /* ----- eTIMS payload modal ----- */
  function etimsPayloadSpec(id) {
    const item = S().integrations.etims.items.find(function (x) { return x.id === id; });
    if (!item) return { title: 'eTIMS payload', body: ui.empty('file', 'Record not found', '') };
    return { eyebrow: 'eTIMS · Placeholder payload', title: 'Payload for ' + item.invoiceId, subtitle: 'Demo connected · not connected to KRA', size: 'lg',
      body: '<div class="callout danger" style="margin-top:0">' + icon('shield', 17) + '<div><strong>No data leaves this browser.</strong> This JSON is a synthetic placeholder that shows the integration boundary. It has not been signed, transmitted or accepted by KRA.</div></div><pre class="code-block">' + e(RW.accountant.etimsPayloadText(item)) + '</pre>',
      footer: '<button type="button" class="btn" data-action="close-modal">Close</button><button type="button" class="btn primary" data-action="download-etims-payload" data-id="' + e(item.id) + '">' + icon('download', 15) + 'Download JSON</button>' };
  }

  /* ------------------------------ render ------------------------------ */
  function fallbackView() { return ui.empty('alert', 'Screen not found', 'Use the navigation to open another part of the demo.'); }
  function render(route, routeChanged) {
    route = route || uiState.current || parseHash();
    const app = document.getElementById('app'); if (!app) return;
    let pending = null;
    if (route.type === 'app') {
      const p = P[route.persona];
      uiState.ctx.persona = route.persona; uiState.ctx.screen = route.screen; uiState.ctx.propId = S().context.propertyId;
      let viewHtml = '';
      try { viewHtml = (V[route.screen] || fallbackView)(); } catch (err) { console.error('View error:', route.screen, err); viewHtml = '<div class="card card-pad">' + ui.empty('alert', 'This screen hit an unexpected error', String(err && err.message || err)) + '</div>'; }
      app.innerHTML = appShellHtml(viewHtml);
      document.title = (RW.screenTitles[route.screen] || 'Demo') + ' · ' + p.label + ' · RentWyse demo';
    } else {
      uiState.ctx = { persona: null, screen: null, propId: null };
      try { app.innerHTML = (RW.public[route.page] || RW.public.home)(); } catch (err) { console.error('Public view error:', err); app.innerHTML = '<div class="container" style="padding:60px 24px"><h1>Something went wrong</h1><p>' + e(String(err && err.message || err)) + '</p><a href="#/">Back to home</a></div>'; }
      document.title = ({ home: 'RentWyse — One reliable record for every unit', roles: 'Choose a role · RentWyse demo', pricing: 'Pricing & plan calculator · RentWyse', trust: 'Trust, data & integrations · RentWyse', walkthrough: 'Request a walkthrough · RentWyse' })[route.page] || 'RentWyse demo';
      pending = RW._pendingScroll;
    }
    renderOverlays(false);
    if (pending) {
      const target = pending; RW._pendingScroll = null;
      setTimeout(function () {
        if (target === 'top') { window.scrollTo(0, 0); return; }
        const el = document.getElementById(target); if (el) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
      }, 60);
    }
    if (routeChanged) {
      setTimeout(function () { const main = document.getElementById('main'); if (main) { try { main.focus({ preventScroll: true }); } catch (err) {} } }, 10);
    }
  }

  /* ------------------------------ focus trap & keys ------------------------------ */
  function topLayer() {
    const root = overlayRoot(); if (!root) return null;
    return root.querySelector('.modal-layer .modal') || root.querySelector('.drawer') || null;
  }
  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')).filter(function (el) { return el.offsetParent !== null; });
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      if (uiState.modal) { ev.preventDefault(); closeModal(); return; }
      if (uiState.drawer) { ev.preventDefault(); closeDrawer(); return; }
      if (uiState.openMenu || uiState.openNotif) { uiState.openMenu = null; uiState.openNotif = false; render(); return; }
      if (uiState.railOpen) { uiState.railOpen = false; render(); return; }
    }
    if (ev.key === 'Tab') {
      const layer = topLayer(); if (!layer) return;
      const f = focusables(layer); if (!f.length) { ev.preventDefault(); return; }
      const first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !layer.contains(document.activeElement))) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && (document.activeElement === last || !layer.contains(document.activeElement))) { ev.preventDefault(); first.focus(); }
    }
    if ((ev.key === 'Enter' || ev.key === ' ') && document.activeElement && document.activeElement.matches && document.activeElement.matches('tr[data-action], [role="button"][data-action]')) {
      ev.preventDefault(); document.activeElement.click();
    }
  });
  document.addEventListener('click', function (ev) {
    const root = overlayRoot();
    if (root && ev.target && ev.target.matches && ev.target.matches('.overlay-backdrop')) {
      if (ev.target.dataset.overlay === 'modal') { if (uiState.modal) closeModal(); }
      else if (ev.target.dataset.overlay === 'drawer') { if (!uiState.modal) closeDrawer(); }
      return;
    }
    const el = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!el) {
      if ((uiState.openMenu || uiState.openNotif) && !(ev.target.closest && ev.target.closest('.topdrop'))) { uiState.openMenu = null; uiState.openNotif = false; if (uiState.current && uiState.current.type === 'app') render(); }
      return;
    }
    if (el.disabled) return;
    if (!RW.actions || typeof RW.actions.run !== 'function') return;
    RW.actions.run(el.dataset.action, el, ev);
  });

  /* ------------------------------ exports ------------------------------ */
  RW.app = {
    ui: uiState, render: render, renderOverlays: renderOverlays, handleRoute: handleRoute, parseHash: parseHash, go: go, navigate: navigate, enterRole: enterRole,
    openDrawer: openDrawer, setDrawerSpec: setDrawerSpec, closeDrawer: closeDrawer, setModal: setModal, closeModal: closeModal, infoModal: infoModal, closeAllOverlays: closeAllOverlays,
    syncContext: syncContext, me: me, sleep: sleep, unitText: unitText, sampleDocName: sampleDocName, maintThresholdHint: maintThresholdHint, REDUCED: REDUCED,
    scrollToId: function (id) { if (id === 'top') { window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); return; } const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); else { RW._pendingScroll = id; render(); } },
    closeOverlaysSilent: closeOverlaysSilent
  };

  function boot() {
    if (booted) return; booted = true;
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
