/* RentWyse click-through demo — public site (landing, roles, pricing, trust, walkthrough) */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, P = RW.personas, e = fmt.esc;

  const ROLE_PEOPLE = {
    tenant: 'Amina Wanjiku · Unit B-204', landlord: 'David Mwangi · 22 units', manager: 'Ruth Njeri · Mwangaza Property Services',
    owned: 'Brian Otieno · Westlands Court', caretaker: 'Peter Kamau · Kilimani & Ruiru', accountant: 'Grace Atieno · Finance',
    estate: 'Esther Wambui · Mwangaza Court Estate', onboarding: 'Acacia Court · new client setup', market: 'Private platform role · aggregated only'
  };

  function logoSvg() {
    return '<span class="brand-mark" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 11.5 12 4l9 7.5" stroke="#c9a84c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10.5V20h13v-9.5" stroke="#e5cf8e" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 20v-4.5h6V20M9 12.5h6" stroke="#c9a84c" stroke-width="1.7" stroke-linecap="round"/></svg></span>';
  }
  function brand(link, cls) {
    return '<a class="brand ' + (cls || '') + '" href="' + (link || '#/') + '" aria-label="RentWyse home">' + logoSvg() + '<span class="brand-word"><span>Rent<em>Wyse</em></span><small>Property operations</small></span></a>';
  }

  function header(route) {
    const st = RW.uiState || {};
    const isHome = route === 'home';
    const link = function (label, section, href, active) {
      return '<a href="' + href + '" data-action="home-section" data-section="' + section + '"' + (active ? ' class="active"' : '') + '>' + label + '</a>';
    };
    const mobileOpen = st.openMenu === 'publicNav';
    return '<header class="site-header"><div class="container header-inner">' + brand('#/') +
      '<nav class="site-nav" aria-label="Primary">' +
      link('Why RentWyse', 'why', '#/', false) + link('Roles', 'roles', '#/roles', route === 'roles') + link('Pricing', 'pricing', '#/pricing', route === 'pricing') + link('Trust & data', 'trust', '#/trust', route === 'trust') +
      '</nav>' +
      '<div class="header-actions"><a class="btn ghost sm" href="#/walkthrough">Request a walkthrough</a><a class="btn gold sm" href="#/roles">Choose a role ' + RW.icon('right', 14) + '</a>' +
      '<button class="icon-btn on-dark public-nav-toggle" type="button" data-action="toggle-public-nav" aria-expanded="' + (mobileOpen ? 'true' : 'false') + '" aria-controls="public-mobile-nav" aria-label="Toggle navigation">' + RW.icon(mobileOpen ? 'x' : 'menu', 20) + '</button></div>' +
      '</div>' +
      '<nav class="public-mobile-nav' + (mobileOpen ? ' open' : '') + '" id="public-mobile-nav" aria-label="Mobile navigation">' +
      '<a href="#/" data-action="home-section" data-section="why">Why RentWyse</a><a href="#/roles">Roles</a><a href="#/pricing">Pricing</a><a href="#/trust">Trust & data</a><a href="#/walkthrough">Request a walkthrough</a>' +
      '<a class="btn gold" href="#/roles" data-action="close-public-nav">Choose a role</a></nav></header>';
  }

  function footer() {
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-grid"><div>' + brand('#/') +
      '<p style="margin-top:14px">One reliable record for every unit, every payment, every repair and every decision. RentWyse connects the operational record to the financial record for Kenyan rental portfolios and sold-home estates.</p>' +
      '<div class="hero-trust" style="margin-top:14px"><span>No custody of landlord or estate funds</span></div></div>' +
      '<div><h4>Explore</h4><a href="#/roles">Choose a role</a><a href="#/pricing">Pricing calculator</a><a href="#/trust">Trust, data & integrations</a><a href="#/walkthrough">Request a walkthrough</a></div>' +
      '<div><h4>Demo roles</h4><a href="#" data-action="enter-role" data-role="tenant">Tenant</a><a href="#" data-action="enter-role" data-role="landlord">Landlord</a><a href="#" data-action="enter-role" data-role="manager">Property manager</a><a href="#" data-action="enter-role" data-role="accountant">Accountant</a><a href="#" data-action="enter-role" data-role="estate">Estate committee</a></div>' +
      '<div><h4>Production-readiness notes</h4><p style="font-size:11.5px;line-height:1.65;margin:0">Access must be tenant- and role-scoped on the server. Payment records and audit events must be tamper-evident. Manual reconciliation changes must record who changed what and why. Documents require retention, deletion, access and consent rules. Market analytics require a documented data-governance and aggregation policy under the Kenya Data Protection Act. RentWyse should not imply that it holds landlord or estate funds unless the payment and regulatory model supports that role.</p></div></div>' +
      '<div class="footer-note"><span><strong>Demo data · Synthetic data only.</strong> No real payments, personal data, KRA transmissions or accounting connections. State is stored in this browser only.</span><span class="footer-trust"><span>Simulated payment</span><span>Demo connected</span><span>Template for review</span><span>Aggregated platform insight</span></span></div>' +
      '</div></footer>';
  }

  function render(route, content) {
    return '<a class="skip-link" href="#main">Skip to content</a><div class="public-site">' + header(route) + '<main id="main" tabindex="-1">' + content + '</main>' + footer() + '</div>';
  }

  function roleTiles() {
    return RW.personaList.map(function (id, i) {
      const p = P[id];
      return '<button type="button" class="role-tile' + (id === 'market' ? ' market' : '') + '" data-action="enter-role" data-role="' + id + '" aria-label="View ' + e(p.label) + ' demo">' +
        '<div class="role-tile-top"><span class="role-ic">' + RW.icon(p.icon, 21) + '</span><span class="role-num">0' + (i + 1) + (id === 'market' ? ' · PRIVATE' : '') + '</span></div>' +
        '<h3>' + e(p.label) + '</h3><span class="role-person">' + e(ROLE_PEOPLE[id]) + '</span><p>' + e(p.job) + '</p>' +
        '<span class="role-cta"><span>View demo ' + RW.icon('right', 15) + '</span>' + (id === 'market' ? '<span class="tag" style="letter-spacing:.08em">Aggregated only</span>' : '') + '</span></button>';
    }).join('');
  }

  /* ------------------------------ landing ------------------------------ */
  function hero() {
    return '<section class="hero-public"><div class="container"><div class="hero-grid">' +
      '<div class="hero-copy"><div class="hero-eyebrow">Built for Kenyan rental portfolios & sold-home estates</div>' +
      '<h1>One reliable record for <em>every unit</em>, every payment, every repair and every decision.</h1>' +
      '<p class="hero-lede">RentWyse connects the operational record to the financial record. Issue invoices, reconcile M-Pesa, Paybill, bank and uploaded statements, produce owner-ready statements and see what needs attention — without taking custody of landlord or estate funds.</p>' +
      '<div class="hero-cta"><button type="button" class="btn gold lg" data-action="scroll-to" data-target="roles">Explore the demo ' + RW.icon('right', 17) + '</button><a class="btn ghost lg" href="#/pricing">See pricing ' + RW.icon('calc', 17) + '</a></div>' +
      '<div class="hero-trust"><span>' + RW.icon('check', 14) + '9 role-based experiences</span><span>' + RW.icon('check', 14) + 'Excel onboarding &amp; invitations</span><span>' + RW.icon('check', 14) + 'M-Pesa & bank reconciliation</span><span>' + RW.icon('check', 14) + 'No backend · works offline</span></div></div>' +
      '<div class="hero-visual"><div class="ledger-preview" role="img" aria-label="Illustrative unit ledger showing an invoice, a matched M-Pesa payment and a receipt">' +
      '<div class="lp-head"><div><span class="tag">Unit ledger · March 2026</span><h3>Kilimani Heights · B-204</h3><span class="small muted">Amina Wanjiku · 2-bedroom</span></div><div class="lp-amount">KES 58,200<small>invoice INV-2026-0304</small></div></div>' +
      '<div class="lp-flow">' +
      '<div class="lp-row"><span class="lp-dot">' + RW.icon('file', 14) + '</span><div><b>Invoice issued from the lease record</b><span>Rent KES 55,000 + utilities KES 3,200 · due 5 Mar</span></div><span class="chip chip-pending nodot">Pending</span></div>' +
      '<div class="lp-row"><span class="lp-dot">' + RW.icon('card', 14) + '</span><div><b>M-Pesa payment received</b><span>Ref <code>MPE-7QK4R2</code> · payer phone matched</span></div><span class="chip chip-synced nodot">Matched 99%</span></div>' +
      '<div class="lp-row"><span class="lp-dot gold">' + RW.icon('receipt', 14) + '</span><div><b>Receipt issued and ledger updated</b><span>Owner statement, accounting export and analytics refresh</span></div><span class="chip chip-paid nodot">Paid</span></div>' +
      '</div><div class="lp-foot"><span>' + RW.icon('shield', 14) + ' Every step carries an audit event</span><span class="label" style="margin:0">Cleared unit ledger</span></div></div>' +
      '<div class="floating-badge">' + RW.icon('shield', 20) + '<span>Automation handles the obvious. The accountant keeps the fallback.</span></div></div>' +
      '</div>' +
      '<div class="metric-strip"><div><b>94.6%</b><span>Collection rate in the landlord demo portfolio</span></div><div><b>9 → 1</b><span>Role-based journeys on one reliable unit record</span></div><div><b>72% → 100%</b><span>Reconciliation progress in the accountant workflow</span></div><div><b>0</b><span>Landlord or estate funds held by RentWyse</span></div></div>' +
      '</div></section>';
  }

  function whySection() {
    return '<section class="section" id="why"><div class="container">' +
      '<div class="section-head"><div class="eyebrow dark">Three operating models. One platform.</div><h2>Rent management, estate management and owned-property operations are not the same job.</h2><p>RentWyse keeps one unit-level record while changing who owns the decision, who approves the cost and what gets reported.</p></div>' +
      '<div class="model-grid">' +
      '<div class="model-card"><span class="model-ic">' + RW.icon('building', 21) + '</span><h3>Rent management</h3><p>For landlords and property managers operating client-owned rental portfolios.</p><ul><li>Lease-based invoices, reminders and arrears ageing</li><li>M-Pesa, Paybill, bank and uploaded-statement reconciliation</li><li>Owner statements and maintenance approvals per owner</li><li>Invoices -> receipt -> owner ledger -> accounting export</li></ul><div class="model-foot"><span>Ruth Njeri · Mwangaza Property Services</span><span class="ref-code">88 units</span></div></div>' +
      '<div class="model-card gold"><span class="model-ic">' + RW.icon('leaf', 21) + '</span><h3>Estate management</h3><p>For sold-home estates managing common property, service charge and reserves.</p><ul><li>Service-charge, sinking and water funds shown separately</li><li>Annual budget, actual spend and variance by line item</li><li>Committee approvals above a configured limit</li><li>Defects, scheduled jobs, levies and estate notices</li></ul><div class="model-foot"><span>Esther Wambui · Mwangaza Court Estate</span><span class="ref-code">96 sold homes</span></div></div>' +
      '<div class="model-card sage"><span class="model-ic">' + RW.icon('briefcase', 21) + '</span><h3>Owned-property operations</h3><p>For operators who own, manage and approve spending in the same organisation.</p><ul><li>Direct building performance and operating costs</li><li>Internal maintenance budgets and approvals — no external owner layer</li><li>Internal monthly operating report instead of owner statements</li><li>Net yield, occupancy and re-letting pipeline</li></ul><div class="model-foot"><span>Brian Otieno · Westlands Court</span><span class="ref-code">62 premium units</span></div></div>' +
      '</div>' +
      '<div class="callout" style="margin-top:22px"><span class="callout-ic">' + RW.icon('info', 18) + '</span><div><strong>The strongest sales moment is not a dashboard.</strong> It is watching a messy payment or bank statement become a clean, auditable unit ledger: payment matched, receipt issued, owner or estate balance updated and every view refreshed from the same record.</div></div>' +
      '</div></section>';
  }

  function rolesSection(dark) {
    return '<section class="section roles-section" id="roles"><div class="container">' +
      '<div class="section-head"><div class="eyebrow">Choose a role. See the work.</div><h2>Every person sees only the work and data appropriate to their role.</h2><p>Pick a persona to enter the live demo. Each tile opens that role’s default view with synthetic data — including a full new-client onboarding workspace with Excel import, invitations and simulated email-code or Google login. Switch roles at any time from the demo header; your completed changes stay in place.</p></div>' +
      '<div class="roles-grid">' + roleTiles() + '</div>' +
      '<div class="roles-note"><span>' + RW.icon('shield', 15) + 'Demo data only</span><span>' + RW.icon('mail', 15) + 'Email-code or Google sign-in is simulated in the onboarding inbox</span><span>' + RW.icon('refresh', 15) + 'Reset demo from the user menu</span><span>' + RW.icon('lock', 15) + 'Platform market view is private and never shown inside customer roles</span></div>' +
      '</div></section>';
  }

  const WALK = {
    rent: {
      title: 'Rent run to receipt', icon: 'refresh', desc: 'One lease record drives the invoice, the reminder, the match, the receipt, the owner ledger, the accounting export and the analytics.',
      steps: [['Lease terms → invoice generated', 'Rent, utilities, due date, grace period and penalty rule come from the signed lease.'], ['Reminder sent', 'Automatic reminders go to tenants with open invoices before and after the due date.'], ['Payment received', 'M-Pesa, Paybill or bank payment lands with a reference, phone or payer name.'], ['Automatic match', 'Amount, unit reference, phone and invoice number are checked together. Confident matches are proposed for acceptance.'], ['Receipt & ledger updated', 'A receipt is issued, the invoice balance clears and the owner or estate ledger updates.'], ['Export & analytics refreshed', 'Zoho Books, eTIMS and every dashboard read the same reconciled record.']],
      highlight: 3, badge: 'Simulated payment · Demo connected',
      proof: [['Invoice', 'INV-2026-0304 · B-204 · KES 58,200'], ['Match', 'MPE-7QK4R2 · 99% confidence · reasons shown'], ['Receipt', 'RCT issued · owner statement line opens to source']]
    },
    recon: {
      title: 'Reconciliation with a controlled fallback', icon: 'scale', desc: 'Automation handles the obvious matches. When a reference is missing or a statement is messy, the accountant keeps a controlled manual path with a full audit trail.',
      steps: [['M-Pesa / bank feed', 'Payments arrive with whatever reference the payer typed.'], ['Confident match → accept', 'Clear matches show the proposed invoice and the reason for the match.'], ['Low confidence → manual queue', 'Missing or incorrect references never get forced into a ledger.'], ['Upload statement → map columns', 'CSV or PDF statement; map date, reference, description, debit, credit and balance.'], ['Validate → match the row', 'Duplicate and malformed rows are identified. The accountant searches by tenant, unit or invoice and confirms.'], ['Audit event → ledger clean', 'Who changed what and why is recorded. Progress moves to 100%.']],
      highlight: 4, badge: '72% → 100% reconciliation progress',
      proof: [['Automatic match', 'Amount exact · unit ref matches · phone ends 0114'], ['Manual fallback', 'J. Wambua · B-24 not found → searched and matched to B-209'], ['Guardrail', 'Duplicate + malformed rows excluded · who/what/why logged']]
    },
    repair: {
      title: 'Repair to approval to closure', icon: 'wrench', desc: 'A tenant request becomes an assigned task, a cost estimate, an approval when needed, evidence and a closed record the tenant can rate.',
      steps: [['Tenant request', 'Category, description, access time and photo placeholder.'], ['Triage & assign', 'Manager or caretaker accepts the task and assigns internal staff or a contractor.'], ['Estimate captured', 'Parts, labour and contractor quote are recorded on the request.'], ['Approval over threshold', 'Above KES 25,000, the owner, operator or committee must approve before work proceeds.'], ['Work completed + evidence', 'Before and after photos, actual cost and completion note are attached.'], ['Tenant notified → closed', 'The tenant sees the timeline, rates the resolution and the audit trail is complete.']],
      highlight: 3, badge: 'Threshold: KES 25,000',
      proof: [['In progress', 'REQ-2026-1048 · low water pressure · B-204'], ['Awaiting approval', 'REQ-2026-1055 · geyser replacement · KES 38,000'], ['Resolved', 'REQ-2026-1042 · sink drain · tenant can rate']]
    }
  };

  function walkPanel(tab) {
    const w = WALK[tab] || WALK.rent;
    return '<div class="walk-panel" role="tabpanel" id="walk-panel"><div class="walk-panel-head"><div><span class="pill dark">' + e(w.badge) + '</span><h3 style="margin-top:9px">' + e(w.title) + '</h3><p>' + e(w.desc) + '</p></div><span class="badge-gold">' + RW.icon('play', 13) + 'Interactive preview</span></div>' +
      '<div class="flow-steps six">' + w.steps.map(function (s, i) {
        return '<div class="flow-step' + (i === w.highlight ? ' highlight' : '') + '"><span class="step-n">' + (i + 1) + '</span><b>' + e(s[0]) + '</b><span>' + e(s[1]) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="walk-proof">' + w.proof.map(function (p) { return '<div><b>' + e(p[0]) + '</b>' + e(p[1]) + '</div>'; }).join('') + '</div></div>';
  }

  function walkthroughSection() {
    const tab = (RW.uiState && RW.uiState.flow && RW.uiState.flow.walkTab) || 'rent';
    return '<section class="section alt" id="walkthrough"><div class="container">' +
      '<div class="section-head"><div class="eyebrow dark">Product walkthrough</div><h2>Follow the money, the work and the decision.</h2><p>Three loops show how RentWyse replaces spreadsheets, WhatsApp threads and disconnected statements with one traceable operating record.</p></div>' +
      '<div class="walk-card"><div class="walk-tabs" role="tablist" aria-label="Workflow walkthroughs">' +
      ['rent', 'recon', 'repair'].map(function (k) { return '<button type="button" role="tab" aria-selected="' + (tab === k ? 'true' : 'false') + '" class="walk-tab' + (tab === k ? ' active' : '') + '" data-action="walk-tab" data-tab="' + k + '">' + RW.icon(WALK[k].icon, 15) + WALK[k].title + '</button>'; }).join('') +
      '</div>' + walkPanel(tab) + '</div>' +
      '</div></section>';
  }

  function pricingTeaser() {
    return '<section class="section" id="pricing"><div class="container">' +
      '<div class="section-head center"><div class="eyebrow dark">Pricing built for the Kenyan market</div><h2>Start simple. Scale by units, not by surprise.</h2><p>Prices are shown before VAT. Use the calculator to see the illustrative 16% VAT total and what happens at the 51-unit transition.</p></div>' +
      '<div class="price-grid">' +
      '<div class="price-card"><span class="tag">Up to 30 houses</span><h3 style="margin-top:10px">Standard plan</h3><div class="price-for">For small landlords and first portfolios</div><div class="price-amount">KES 6,500<small>/month</small></div><div class="price-vat">Before VAT · KES 7,540 incl. illustrative 16% VAT</div><ul><li>' + RW.icon('check', 15) + 'Rent invoicing, receipts and arrears</li><li>' + RW.icon('check', 15) + 'M-Pesa & bank reconciliation</li><li>' + RW.icon('check', 15) + 'Tenant portal and service requests</li><li>' + RW.icon('check', 15) + 'Owner statements and exports</li></ul><a class="btn" href="#/pricing">View in calculator</a></div>' +
      '<div class="price-card featured"><span class="price-badge badge-gold">Most client portfolios</span><span class="tag">31–50 units</span><h3 style="margin-top:10px">Manager plan</h3><div class="price-for">For property managers operating multiple owners</div><div class="price-amount">KES 10,000<small>/month</small></div><div class="price-vat">Before VAT · KES 11,600 incl. illustrative 16% VAT</div><ul><li>' + RW.icon('check', 15) + 'Everything in Standard</li><li>' + RW.icon('check', 15) + 'Owner approvals and owner statements</li><li>' + RW.icon('check', 15) + 'Bulk rent runs, reminders and notices</li><li>' + RW.icon('check', 15) + 'Zoho Books & eTIMS queues</li></ul><a class="btn primary" href="#/pricing">View in calculator</a></div>' +
      '<div class="price-card"><span class="tag">51+ units</span><h3 style="margin-top:10px">Volume plan</h3><div class="price-for">For larger portfolios and longer tenure</div><div class="price-amount">From KES 300<small>/unit/month</small></div><div class="price-vat">Before VAT · KES 348/unit incl. illustrative 16% VAT</div><ul><li>' + RW.icon('check', 15) + 'Negotiated by volume and contract tenure</li><li>' + RW.icon('check', 15) + 'Rent collection & estate modules optional</li><li>' + RW.icon('check', 15) + 'Manager / caretaker users and integrations scoped</li><li>' + RW.icon('check', 15) + 'No automatic charge at 51 units — quote first</li></ul><a class="btn" href="#/pricing">Build a quote request</a></div>' +
      '</div><p class="vat-note center">VAT shown separately where applicable. Prices in this demo are illustrative and not a binding quotation.</p>' +
      '</div></section>';
  }

  function ctaBand() {
    return '<section class="section tight"><div class="container"><div class="cta-band"><div><div class="eyebrow" style="color:#e1c879">Ready to see your portfolio in the demo?</div><h2>Bring your units. We will map the first workflow together.</h2><p>Walk through rent runs, reconciliation, owner statements or estate funds with your own operating model — no payment credentials and no data migration required for the first session.</p></div><div class="btn-row"><a class="btn gold lg" href="#/walkthrough">Request a walkthrough ' + RW.icon('right', 16) + '</a><a class="btn ghost lg" href="#/roles">Choose a role</a></div></div></div></section>';
  }

  function home() {
    return render('home', hero() + whySection() + rolesSection() + walkthroughSection() + pricingTeaser() + ctaBand());
  }

  function rolesPage() {
    return render('roles', '<section class="subhero"><div class="container"><div class="breadcrumbs"><a href="#/">Home</a><span>/</span><span>Choose a role</span></div><div class="eyebrow">Role chooser</div><h1>Whose job are we making easier today?</h1><p>Nine perspectives on one synthetic platform. Eight roles complete real workflows across the Mwangaza portfolio — a payment, a lease signature, a meter alert, a reconciliation, an owner statement or a committee approval — and the new-client onboarding workspace takes Acacia Court from an Excel tenant register to a live workspace with invitations and simulated sign-in.</p><div class="hero-trust"><span>' + RW.icon('shield', 14) + 'Synthetic data only</span><span>' + RW.icon('refresh', 14) + 'Reset any time from the user menu</span><span>' + RW.icon('lock', 14) + 'Market view stays private</span></div></div></section>' +
      '<section class="section roles-section" style="padding-top:54px"><div class="container"><div class="roles-grid">' + roleTiles() + '</div><div class="roles-note"><span>' + RW.icon('info', 15) + 'Your current property context is preserved when you switch roles where the new role has access to it.</span></div></div></section>');
  }

  /* ------------------------------ pricing ------------------------------ */
  function planFor(units) {
    units = Math.max(1, Math.min(500, Math.round(Number(units) || 1)));
    if (units <= 30) return { units: units, tier: 'standard', plan: 'Standard plan', forText: 'Up to 30 houses', exVat: 6500, incVat: 7540, vat: 1040, perUnit: null, perUnitInc: null, negotiated: false };
    if (units <= 50) return { units: units, tier: 'manager', plan: 'Manager plan', forText: '31–50 units', exVat: 10000, incVat: 11600, vat: 1600, perUnit: null, perUnitInc: null, negotiated: false };
    return { units: units, tier: 'volume', plan: 'Volume plan', forText: '51+ units', exVat: units * 300, incVat: units * 348, vat: units * 48, perUnit: 300, perUnitInc: 348, negotiated: true };
  }
  function pricingResultHtml(units, includeVat) {
    const p = planFor(units);
    if (p.negotiated) {
      const shown = includeVat ? p.perUnitInc : p.perUnit;
      return '<div class="eyebrow">Indicative pricing · ' + p.forText + '</div>' +
        '<h2>From KES ' + fmt.num(shown) + '<small style="font:500 14px var(--sans);color:#c2cec0;letter-spacing:0"> /unit/month</small></h2>' +
        '<div class="plan-name">Volume plan · ' + (includeVat ? 'illustrative VAT-inclusive rate' : 'before VAT · 16% VAT shown separately') + '</div>' +
        '<div class="calc-price" style="font-size:22px;line-height:1.35;margin-bottom:10px">' + (includeVat ? 'Indicative total KES ' + fmt.num(p.incVat) + '/month' : 'Indicative total KES ' + fmt.num(p.exVat) + '/month before VAT') + '</div>' +
        '<p style="font-size:13px;color:#e4d6a8;margin:0 0 16px;position:relative;z-index:1"><strong>From KES 300/unit. Request a negotiated quote for volume or longer tenure.</strong></p>' +
        '<div class="calc-breakdown"><div><span>Your portfolio</span><span>' + p.units + ' units</span></div><div><span>Indicative volume total (' + p.units + ' × KES ' + fmt.num(p.perUnit) + ')</span><span>KES ' + fmt.num(p.exVat) + '</span></div><div><span>VAT at 16% (illustrative)</span><span>KES ' + fmt.num(p.vat) + '</span></div><div><span>Indicative VAT-inclusive total</span><span>KES ' + fmt.num(p.incVat) + '</span></div></div>' +
        '<p style="font-size:11.5px;color:#b7c4b5;margin:0 0 16px;position:relative;z-index:1">This is not an automatic checkout or a binding price. Final pricing is agreed in a quote based on unit count, properties, tenure, modules and integrations.</p>' +
        '<div class="btn-row"><button type="button" class="btn gold" data-action="scroll-to" data-target="quote-form">Request a negotiated quote ' + RW.icon('right', 15) + '</button></div>';
    }
    const main = includeVat ? p.incVat : p.exVat;
    const mainLabel = includeVat ? 'KES ' + fmt.num(main) + '<small> /month incl. illustrative VAT</small>' : 'KES ' + fmt.num(main) + '<small> /month before VAT</small>';
    return '<div class="eyebrow">' + (includeVat ? 'Illustrative VAT-inclusive total' : 'Price before VAT') + ' · ' + p.forText + '</div>' +
      '<h2>' + e(p.plan) + '</h2><div class="plan-name">' + p.units + ' units · billed monthly</div>' +
      '<div class="calc-price">' + mainLabel + '</div>' +
      '<div class="vat-line">' + (includeVat ? 'Includes 16% VAT (KES ' + fmt.num(p.vat) + '). VAT shown separately where applicable.' : 'VAT shown separately where applicable. Illustrative VAT at 16%: KES ' + fmt.num(p.vat) + '/month.') + '</div>' +
      '<div class="calc-breakdown"><div><span>Base subscription</span><span>KES ' + fmt.num(p.exVat) + '</span></div><div><span>Illustrative VAT (16%)</span><span>KES ' + fmt.num(p.vat) + '</span></div><div><span>' + (includeVat ? 'Illustrative VAT-inclusive total' : 'Total before VAT') + '</span><span>KES ' + fmt.num(includeVat ? p.incVat : p.exVat) + '</span></div><div><span>Effective cost per unit</span><span>KES ' + fmt.num(Math.round(main / p.units)) + '</span></div></div>' +
      '<div class="btn-row"><button type="button" class="btn gold" data-action="scroll-to" data-target="quote-form">Request this plan ' + RW.icon('right', 15) + '</button><a class="btn ghost" href="#/walkthrough">Book a walkthrough</a></div>';
  }
  function transitionNoteHtml(units) {
    const p = planFor(units);
    if (p.units === 51) return '<div class="transition-note"><b>You are at the 51-unit transition.</b>At 50 units the Manager plan is KES 10,000/month. At 51 units list pricing becomes from KES 300/unit (KES 15,300/month at the floor rate). That jump is a commercial cliff — so 51+ is a negotiated quote, not an automatic charge.</div>';
    if (p.tier === 'volume') return '<div class="transition-note"><b>Pricing transition at 51 units.</b>50 units = KES 10,000/month on the Manager plan. 51 units = from KES 300/unit, shown as an indicative total only. The negotiated quote path is the intended experience above 50 units.</div>';
    if (p.units >= 40) return '<div class="transition-note"><b>Approaching the 51-unit transition.</b>At 50 units the Manager plan is KES 10,000/month. At 51 units pricing moves to from KES 300/unit/month and is negotiated — never calculated and charged silently.</div>';
    return '<div class="transition-note"><b>Planning a transition at 51 units?</b>50 units costs KES 10,000/month on the Manager plan. At 51 units, pricing changes to from KES 300/unit/month — a jump we handle through a negotiated quote for volume or longer tenure.</div>';
  }

  function pricingPage() {
    const units = 48, includeVat = false;
    const quote = (RW.uiState && RW.uiState.flow && RW.uiState.flow.quoteSubmitted) || null;
    const faq = [
      ['What does “before VAT” mean?', 'All plan prices are shown before VAT. “VAT shown separately where applicable” means the illustrative 16% VAT is added on top in the calculator toggle, and any tax invoice would show it separately.'],
      ['Why is 51 units priced differently?', 'Fifty units sit on the Manager plan at KES 10,000/month. At 51 units, the agreed ladder changes to from KES 300/unit/month. At the floor rate that is KES 15,300/month — a commercial cliff. We therefore negotiate 51+ pricing for volume or longer tenure instead of silently calculating a charge.'],
      ['What does KES 6,500 for up to 30 houses cover?', 'The Standard plan covers rent invoicing, receipts, arrears, M-Pesa and bank reconciliation, tenant requests, documents, owner statements and exports for one portfolio of up to 30 houses. It does not include rent collection or estate service-charge management unless scoped.'],
      ['Is rent collection included?', 'No. RentWyse is designed so it does not take custody of landlord or estate funds unless a separate payment and regulatory model supports that role. Rent collection, if required, is scoped separately in the quote request.'],
      ['Does the demo charge me or send my details?', 'No. The calculator and quote form are local simulations. Nothing leaves your browser, no payment is taken and no message is sent.'],
      ['What contract tenures are available?', 'Monthly, annual, two-year or custom. Longer tenure and higher volume are the two main inputs to a negotiated volume quote, along with properties, modules, users and integrations.']
    ];
    const content = '<section class="subhero"><div class="container"><div class="breadcrumbs"><a href="#/">Home</a><span>/</span><span>Pricing</span></div><div class="eyebrow">Pricing &amp; plan calculator</div><h1>Clear entry pricing. A negotiated path above 50 units.</h1><p>Choose your unit count to see the plan and the illustrative VAT-inclusive total. At 51 units and above, RentWyse requests a negotiated quote instead of quietly calculating a charge.</p><div class="hero-trust"><span>' + RW.icon('check', 14) + 'KES 6,500/month up to 30 houses</span><span>' + RW.icon('check', 14) + 'KES 10,000/month for 31–50 units</span><span>' + RW.icon('check', 14) + 'From KES 300/unit for 51+ · negotiated</span></div></div></section>' +
      '<section class="section"><div class="container">' +
      '<div class="calc-grid"><div class="calc-card"><div class="eyebrow dark">Plan calculator</div><h2 style="font-size:25px;margin-bottom:5px">How many units do you manage?</h2><p class="muted small" style="margin-bottom:18px">Count rental units, or houses for an estate or block. Prices apply to one portfolio on a monthly billing cycle unless a longer tenure is negotiated.</p>' +
      '<label class="field-label" for="unitNumber">Number of units</label><div class="unit-input-row"><input class="unit-slider" id="unitRange" type="range" min="1" max="200" step="1" value="' + units + '" aria-label="Number of units slider"><input class="input unit-number" id="unitNumber" type="number" min="1" max="500" step="1" value="' + units + '" inputmode="numeric" aria-label="Number of units"></div>' +
      '<div class="unit-presets" aria-label="Quick unit counts">' + [12, 22, 30, 48, 50, 51, 80, 140].map(function (n) { return '<button type="button" data-action="unit-preset" data-units="' + n + '"' + (n === units ? ' class="active"' : '') + '>' + n + ' units</button>'; }).join('') + '</div>' +
      '<div class="switch-row"><div><b>Show illustrative VAT-inclusive total</b><span>Adds 16% VAT so you can see the top-line monthly figure. Prices are otherwise shown before VAT.</span></div><label class="switch"><input type="checkbox" id="vatToggle" aria-label="Show illustrative VAT-inclusive total"><span class="switch-track"></span></label></div>' +
      '<div class="vat-note">' + RW.icon('info', 13) + ' VAT shown separately where applicable. The 16% rate is illustrative for this demo.</div>' +
      '<div id="transitionNote">' + transitionNoteHtml(units) + '</div></div>' +
      '<div class="calc-result" id="calcResult" aria-live="polite">' + pricingResultHtml(units, includeVat) + '</div></div>' +

      '<div class="section-head" style="margin-top:62px"><div class="eyebrow dark">The agreed ladder</div><h2>Three plans, no silent surprises.</h2></div>' +
      '<div class="price-grid">' +
      '<div class="price-card"><span class="tag">Up to 30 houses</span><h3 style="margin-top:10px">Standard plan</h3><div class="price-for">Small landlords and first portfolios</div><div class="price-amount">KES 6,500<small>/month</small></div><div class="price-vat">Before VAT · KES 7,540 incl. illustrative 16% VAT</div><ul><li>' + RW.icon('check', 15) + 'Rent invoicing, receipts and arrears ageing</li><li>' + RW.icon('check', 15) + 'M-Pesa, bank and statement reconciliation</li><li>' + RW.icon('check', 15) + 'Tenant portal and repair requests</li><li>' + RW.icon('check', 15) + 'Owner statements and CSV/PDF exports</li></ul><button type="button" class="btn block" data-action="unit-preset" data-units="24">Try 24 units</button></div>' +
      '<div class="price-card featured"><span class="price-badge badge-gold">31–50 units</span><span class="tag">Manager plan</span><h3 style="margin-top:10px">KES 10,000<small style="font:500 13px var(--sans);color:var(--muted)">/month</small></h3><div class="price-for">Property managers operating multiple client owners</div><div class="price-amount" style="font-size:24px">KES 11,600<small> incl. illustrative VAT</small></div><div class="price-vat">Before VAT: KES 10,000/month · VAT KES 1,600</div><ul><li>' + RW.icon('check', 15) + 'Everything in Standard</li><li>' + RW.icon('check', 15) + 'Owner approvals and owner-ready statements</li><li>' + RW.icon('check', 15) + 'Bulk rent runs, reminders and notice templates</li><li>' + RW.icon('check', 15) + 'Zoho Books and eTIMS queues</li></ul><button type="button" class="btn primary block" data-action="unit-preset" data-units="48">Try 48 units</button></div>' +
      '<div class="price-card"><span class="tag">51+ units</span><h3 style="margin-top:10px">Volume plan</h3><div class="price-for">Larger portfolios, estates and longer tenure</div><div class="price-amount">From KES 300<small>/unit/month</small></div><div class="price-vat">Before VAT · KES 348/unit incl. illustrative 16% VAT</div><ul><li>' + RW.icon('check', 15) + 'Negotiated by volume, tenure and modules</li><li>' + RW.icon('check', 15) + 'Entry at 51 units is a quote request, not a checkout</li><li>' + RW.icon('check', 15) + 'Rent collection & estate modules optional</li><li>' + RW.icon('check', 15) + 'Users, properties and integrations scoped together</li></ul><button type="button" class="btn block" data-action="unit-preset" data-units="51">Try 51 units</button></div></div>' +
      '<div class="callout warn" style="margin-top:20px"><span class="callout-ic">' + RW.icon('alert', 18) + '</span><div><strong>Pricing-transition note.</strong> 50 units on the Manager plan costs KES 10,000/month before VAT. At 51 units, list pricing becomes from KES 300/unit/month (KES 15,300/month at the floor rate before VAT), a KES 5,300 step-up. The calculator therefore shows 51+ as a negotiated quote request; it never calculates and charges the cliff automatically.</div></div>' +

      '<div class="section-head" style="margin-top:62px" id="quote-form"><div class="eyebrow dark">Request a negotiated quote</div><h2>Tell us about the portfolio — not just the unit count.</h2><p>This is a demo form. Nothing is sent and no payment details are collected. In a real conversation, these are the fields we would use to shape a volume or tenure proposal.</p></div>' +
      '<div class="quote-layout"><div class="quote-aside"><h3>What shapes a quote?</h3><p class="muted small">Volume alone rarely tells the whole story. We scope the operating model before proposing a price.</p><ul class="check-list"><li>' + RW.icon('check', 15) + '<span><b>Units and properties.</b> 51 units in one building is a different operation from 51 units across six sites.</span></li><li>' + RW.icon('check', 15) + '<span><b>Tenure.</b> Monthly, annual, two-year or custom commitments.</span></li><li>' + RW.icon('check', 15) + '<span><b>Rent collection and estate service charge.</b> Only included when the payment and regulatory model supports it.</span></li><li>' + RW.icon('check', 15) + '<span><b>Users and integrations.</b> Managers, caretakers, M-Pesa, bank feeds, Zoho Books, eTIMS and sensors.</span></li></ul><div class="callout info" style="margin-top:20px">' + RW.icon('shield', 18) + '<div><strong>No surprise VAT.</strong> Quotes show the before-VAT amount and the VAT line separately where applicable.</div></div></div>' +
      '<div class="form-card" id="quoteCard">' + quoteFormHtml(quote, units) + '</div></div>' +

      '<div class="section-head" style="margin-top:62px"><div class="eyebrow dark">Pricing questions</div><h2>Before you ask.</h2></div><div class="faq-list">' +
      faq.map(function (f) { return '<details class="faq-item"><summary>' + e(f[0]) + '</summary><div class="faq-body">' + e(f[1]) + '</div></details>'; }).join('') + '</div>' +
      '</div></section>';
    return render('pricing', content);
  }

  function quoteFormHtml(q, units) {
    if (q) {
      return '<div class="form-success"><span class="success-mark">' + RW.icon('check', 20) + '</span><div class="eyebrow dark">Demo quote request saved</div><h3>Quote request ' + e(q.ref) + ' prepared</h3><p class="small muted">' + e(q.summary) + '</p><div class="callout info">' + RW.icon('info', 17) + '<div>This is a <strong>simulated submission</strong>. Nothing was sent and no obligation was created. Your reference is stored only in this browser.</div></div><div class="btn-row"><a class="btn primary" href="#/walkthrough">Request a walkthrough ' + RW.icon('right', 15) + '</a><button type="button" class="btn" data-action="reset-quote">Submit another enquiry</button></div></div>';
    }
    return '<form data-form="quote" novalidate><div class="form-grid">' +
      '<div class="field"><label for="q-units">Number of units</label><input class="input" id="q-units" name="units" type="number" min="1" max="5000" value="' + units + '" required></div>' +
      '<div class="field"><label for="q-properties">Number of properties</label><input class="input" id="q-properties" name="properties" type="number" min="1" max="200" value="3" required></div>' +
      '<div class="field"><label for="q-tenure">Contract tenure</label><select class="select" id="q-tenure" name="tenure"><option>Monthly</option><option>Annual</option><option>Two-year</option><option>Custom</option></select></div>' +
      '<div class="field"><label for="q-mgr-users">Manager users</label><input class="input" id="q-mgr-users" name="managerUsers" type="number" min="1" max="100" value="3"></div>' +
      '<div class="field"><label for="q-care-users">Caretaker users</label><input class="input" id="q-care-users" name="caretakerUsers" type="number" min="0" max="500" value="4"></div>' +
      '<div class="field"><label for="q-plan">Current setup</label><select class="select" id="q-plan" name="current"><option>Spreadsheets</option><option>Another property platform</option><option>Manual / paper records</option><option>Just exploring</option></select></div>' +
      '<div class="full"><span class="field-label">Include in the quote</span><div class="check-grid" style="margin-top:6px"><label class="check-item"><input type="checkbox" name="rentCollection" value="yes"><span>Rent collection (subject to payment &amp; regulatory model)</span></label><label class="check-item"><input type="checkbox" name="estateManagement" value="yes" checked><span>Estate service-charge management</span></label></div></div>' +
      '<div class="full"><span class="field-label">Required integrations</span><div class="check-grid" style="margin-top:6px">' + ['M-Pesa / Paybill', 'Bank feeds', 'Zoho Books', 'eTIMS', 'Sensors / smart meters', 'WhatsApp / SMS reminders'].map(function (x) { return '<label class="check-item"><input type="checkbox" name="integrations" value="' + x + '"' + (x === 'M-Pesa / Paybill' || x === 'Zoho Books' ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div></div>' +
      '<div class="full field"><label for="q-notes">Anything else we should know? <span class="hint">Optional</span></label><textarea class="textarea" id="q-notes" name="notes" rows="3" placeholder="e.g. 51 units across two properties, annual contract, owner statements required per owner."></textarea></div>' +
      '</div><div class="btn-row" style="margin-top:18px"><button type="submit" class="btn gold" data-busy="quote">' + RW.icon('send', 15) + 'Prepare my quote request</button><span class="small muted">Demo only · nothing is sent</span></div></form>';
  }

  /* ------------------------------ trust ------------------------------ */
  function trustPage() {
    const integrations = [
      ['card', 'M-Pesa / Paybill', 'Simulated', 'STK prompt, payment confirmation and callback states sit behind a mock adapter. The tenant flow shows the pending prompt, success, failure and receipt.', 'Boundary: Daraja STK Push + Callback. No real money moves in this demo.'],
      ['wallet', 'Bank feeds & statements', 'Demo connected', 'A confident feed match can be accepted in one click. Uploaded CSV or PDF statements go through column mapping, validation and a manual match queue.', 'Boundary: bank feed API + statement parser. Files stay on this device.'],
      ['plug', 'Zoho Books', 'Demo connected', 'Chart-of-accounts mapping, invoices and receipts ready to sync, last sync time and a failed-sync queue with retry behaviour.', 'Boundary: Zoho Books API / journals. No live organisation is connected.'],
      ['file', 'eTIMS', 'Demo connected', 'Draft, queued, submitted, accepted and failed invoice states with placeholder references, payload inspection and retry.', 'Boundary: KRA eTIMS OSCU / API. This demo does not connect to KRA.'],
      ['wifi', 'Sensors & meters', 'Synthetic', 'Noise, air-quality, tank-level and temperature readings power the caretaker alert flow. Manual meter readings work even if sensors are unavailable.', 'Boundary: IoT sensor gateway. Readings are generated locally.']
    ];
    const content = '<section class="subhero"><div class="container"><div class="breadcrumbs"><a href="#/">Home</a><span>/</span><span>Trust, data &amp; integrations</span></div><div class="eyebrow">Trust, data &amp; integrations</div><h1>Built to be trusted with the record — not your funds.</h1><p>RentWyse produces operational analytics and reconciled records without taking custody of estate or landlord funds. Every simulated integration is labelled so you always know where the real boundary will sit.</p><div class="hero-trust"><span>' + RW.icon('shield', 14) + 'Synthetic data throughout</span><span>' + RW.icon('lock', 14) + 'No funds custody</span><span>' + RW.icon('eye', 14) + 'Auditable changes</span></div></div></section>' +
      '<section class="section"><div class="container">' +
      '<div class="section-head"><div class="eyebrow dark">The operating boundary</div><h2>Where RentWyse sits — and where it deliberately does not.</h2><p>Money moves between tenants, owners, estates and banks. RentWyse keeps the record that explains each movement and produces the documents around it.</p></div>' +
      '<div class="arch-diagram"><div class="arch-flow">' +
      '<div class="arch-box"><h4>Money movement</h4><p>Tenants and houses pay into landlord, manager or estate collection accounts through M-Pesa, Paybill or bank.</p><div class="arch-tags"><span>Tenant</span><span>Bank / M-Pesa</span><span>Owner account</span></div></div>' +
      '<div class="arch-arrow">' + RW.icon('right', 20) + '</div>' +
      '<div class="arch-box core"><h4>RentWyse record</h4><p>Units, leases, invoices, payments, repairs, approvals, documents and audit events on one tenant-scoped ledger.</p><div class="arch-tags"><span>Reconciled ledger</span><span>Role-scoped access</span><span>Audit trail</span><span>Analytics</span></div></div>' +
      '<div class="arch-arrow">' + RW.icon('right', 20) + '</div>' +
      '<div class="arch-box gold"><h4>Outputs</h4><p>Receipts, owner statements, accounting exports, eTIMS records, committee reports and explainable analytics.</p><div class="arch-tags"><span>Zoho Books</span><span>eTIMS</span><span>Statements</span></div></div>' +
      '</div><p class="arch-caption">Fig 1. Conceptual boundary. In production, all connectors would be server-side, least-privilege integrations. In this static demo, each adapter is simulated in the browser.</p></div>' +
      '<div class="callout" style="margin-top:20px"><span class="callout-ic">' + RW.icon('shield', 18) + '</span><div><strong>Custody boundary.</strong> RentWyse should not imply that it holds landlord or estate funds unless the actual payment and regulatory model supports that role. The demo never says a real payment was made: every M-Pesa action is labelled <em>Simulated payment</em>.</div></div>' +
      '</div></section>' +
      '<section class="section alt"><div class="container"><div class="section-head"><div class="eyebrow dark">Simulated integration contracts</div><h2>Credible boundaries, clearly labelled.</h2><p>Each mock adapter returns pending or success states and can produce validation, provider or retryable errors. That is the same contract a production integration would expose to the rest of the product.</p></div>' +
      '<div class="integration-grid">' + integrations.map(function (x) {
        const stat = x[2] === 'Simulated' || x[2] === 'Synthetic' ? 'chip chip-pending nodot' : 'chip chip-synced nodot';
        return '<div class="integration-card"><div class="int-top"><span class="int-ic">' + RW.icon(x[0], 18) + '</span><span class="' + stat + '">' + x[2] + '</span></div><h3>' + x[1] + '</h3><p>' + x[3] + '</p><div class="int-boundary"><b>Production boundary:</b> ' + x[4] + '</div></div>';
      }).join('') + '</div>' +
      '<details class="faq-item" style="margin-top:18px"><summary>View the adapter contract used by this demo</summary><div class="faq-body"><pre class="code-block">mockMpesa.prompt({ phone, amount, invoiceId })     → pending | success | validation_error | provider_error | retryable_error\nmockMpesa.confirm({ transactionId })\nmockBank.importStatement(file)                      → validated rows, duplicates, malformed rows\nmockZohoBooks.sync({ records })\nmockEtims.submit({ invoice })\nmockSensors.read({ propertyId, sensorId })</pre></div></details>' +
      '</div></section>' +
      '<section class="section"><div class="container"><div class="section-head"><div class="eyebrow dark">Data protection &amp; production readiness</div><h2>What must be true before this is more than a demo.</h2><p>This click-through is a sales and discovery artifact, not a production application. These are the controls a production release would need.</p></div>' +
      '<div class="trust-note-grid">' +
      '<div class="trust-note">' + RW.icon('lock', 18) + '<div><b>Tenant- and role-scoped access on the server</b><span>Authorisation must be enforced server-side on every query and record — not hidden only in navigation. A field such as client_id is not a sufficient isolation control.</span></div></div>' +
      '<div class="trust-note">' + RW.icon('shield', 18) + '<div><b>Tamper-evident payment records and audit events</b><span>Payment states, match decisions, approvals and document events should be append-only or protected so changes can be detected and explained.</span></div></div>' +
      '<div class="trust-note">' + RW.icon('edit', 18) + '<div><b>Manual changes record who, what and why</b><span>When an accountant overrides a match or excludes a statement row, the reason and reviewer identity must be recorded with the ledger change.</span></div></div>' +
      '<div class="trust-note">' + RW.icon('folder', 18) + '<div><b>Document retention, deletion, access and consent rules</b><span>Leases, IDs, receipts and tenant documents need retention schedules, deletion rights, access scoping and consent records.</span></div></div>' +
      '<div class="trust-note">' + RW.icon('chart', 18) + '<div><b>Data-governance and aggregation policy for market analytics</b><span>Aggregated platform insight requires purpose limitation, minimisation, a minimum cohort threshold, no reverse lookup and a documented lawful basis under the Kenya Data Protection Act.</span></div></div>' +
      '<div class="trust-note">' + RW.icon('briefcase', 18) + '<div><b>No implied custody of landlord or estate funds</b><span>Unless the actual payment and regulatory model supports holding client funds, the platform should remain a record and analytics layer, not a money transmitter.</span></div></div>' +
      '</div>' +
      '<div class="section-head" style="margin-top:46px"><div class="eyebrow dark">Required product language</div><h2>Words we use on purpose.</h2></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Context</th><th>Required label</th><th>What it means</th></tr></thead><tbody>' +
      '<tr><td>M-Pesa prompts and confirmations</td><td><span class="chip chip-pending nodot">Simulated payment</span></td><td>No money moves. A local adapter produces pending, success and error states.</td></tr>' +
      '<tr><td>Zoho Books and eTIMS</td><td><span class="chip chip-synced nodot">Demo connected</span></td><td>Queues, mappings, sync and retry states are simulated. No live organisation or KRA connection exists.</td></tr>' +
      '<tr><td>Demand letters, notices to vacate, renewals</td><td><span class="chip chip-review nodot">Template for review</span></td><td>Merged from tenant, unit, amount and lease terms. Not legal advice; a human must review and approve before any simulated send.</td></tr>' +
      '<tr><td>Cash-flow and rent-increase scenarios</td><td><span class="chip chip-neutral nodot">Illustrative forecast</span></td><td>Deterministic demo model using synthetic inputs. Not a market prediction, valuation or guarantee.</td></tr>' +
      '<tr><td>Market analytics</td><td><span class="chip chip-unmatched nodot">Aggregated platform insight</span></td><td>Cohort-thresholded, rounded and anonymised. Not a valuation. Never shown inside landlord or manager roles.</td></tr>' +
      '<tr><td>Everything in this artifact</td><td><span class="chip chip-neutral nodot">Synthetic data</span></td><td>No real people, phone numbers, IDs, bank accounts, addresses, leases or transactions.</td></tr>' +
      '</tbody></table></div>' +
      '<div class="btn-row" style="margin-top:26px"><a class="btn primary" href="#/roles">Explore the roles ' + RW.icon('right', 15) + '</a><a class="btn" href="#/pricing">See pricing</a><a class="btn" href="#/walkthrough">Request a walkthrough</a></div>' +
      '</div></section>';
    return render('trust', content);
  }

  /* ------------------------------ walkthrough request ------------------------------ */
  function walkthroughPage() {
    const done = (RW.uiState && RW.uiState.flow && RW.uiState.flow.walkthroughSubmitted) || null;
    let card;
    if (done) {
      card = '<div class="form-success"><span class="success-mark">' + RW.icon('check', 20) + '</span><div class="eyebrow dark">Demo request recorded</div><h3>Thank you, ' + e(done.name) + '. Your walkthrough reference is ' + e(done.ref) + '.</h3><p class="small muted">' + e(done.summary) + '</p><div class="callout info">' + RW.icon('info', 17) + '<div>This is a <strong>simulated form</strong>. Nothing was sent, no email was queued and no data left this browser. In a live conversation we would use these details to tailor the walkthrough to your portfolio.</div></div><div class="btn-row"><a class="btn primary" href="#/roles">Explore the demo ' + RW.icon('right', 15) + '</a><button type="button" class="btn" data-action="reset-walkthrough">Submit another request</button></div></div>';
    } else {
      card = '<form data-form="walkthrough" novalidate><div class="form-grid">' +
        '<div class="field"><label for="w-name">Full name</label><input class="input" id="w-name" name="name" autocomplete="name" placeholder="e.g. Jane Wanjiku" required></div>' +
        '<div class="field"><label for="w-org">Organisation</label><input class="input" id="w-org" name="organisation" autocomplete="organization" placeholder="Company, estate or family office" required></div>' +
        '<div class="field"><label for="w-role">Your role</label><select class="select" id="w-role" name="role" required><option value="">Select a role…</option><option>Landlord / property owner</option><option>Property manager</option><option>Owned-property operator</option><option>Estate manager or committee member</option><option>Accountant / finance</option><option>Other</option></select></div>' +
        '<div class="field"><label for="w-email">Work email</label><input class="input" id="w-email" name="email" type="email" autocomplete="email" placeholder="name@organisation.co.ke" required></div>' +
        '<div class="field"><label for="w-phone">Phone <span class="hint">Optional</span></label><input class="input" id="w-phone" name="phone" type="tel" autocomplete="tel" placeholder="07xx xxx xxx"></div>' +
        '<div class="field"><label for="w-units">Portfolio size</label><select class="select" id="w-units" name="units"><option>1–30 units</option><option>31–50 units</option><option>51–100 units</option><option>101–300 units</option><option>300+ units or houses</option></select></div>' +
        '<div class="full"><span class="field-label">What would you like to see?</span><div class="check-grid" style="margin-top:6px">' + ['Rent run to receipt', 'M-Pesa & bank reconciliation', 'Owner statements', 'Tenant & caretaker workflows', 'Estate funds & committee approvals', 'Pricing and volume quote'].map(function (x) { return '<label class="check-item"><input type="checkbox" name="focus" value="' + x + '"' + (x === 'Rent run to receipt' || x === 'M-Pesa & bank reconciliation' ? ' checked' : '') + '><span>' + x + '</span></label>'; }).join('') + '</div></div>' +
        '<div class="full field"><label for="w-msg">Anything specific you want to cover? <span class="hint">Optional</span></label><textarea class="textarea" id="w-msg" name="message" rows="4" placeholder="e.g. We manage 64 units for four owners and reconcile two bank accounts and one Paybill."></textarea></div>' +
        '</div><div class="btn-row" style="margin-top:18px"><button type="submit" class="btn gold lg" data-busy="walkthrough">' + RW.icon('send', 16) + 'Request a walkthrough</button><span class="small muted">Demo form · nothing is sent or stored outside this browser</span></div></form>';
    }
    const content = '<section class="subhero"><div class="container"><div class="breadcrumbs"><a href="#/">Home</a><span>/</span><span>Request a walkthrough</span></div><div class="eyebrow">Request a walkthrough</div><h1>See your own operating model in the demo.</h1><p>Tell us who you are and what you want to cover. In a real engagement we would map one workflow — a rent run, a reconciliation, an owner statement or an estate approval — before asking for any data.</p></div></section>' +
      '<section class="section"><div class="container"><div class="quote-layout"><div class="quote-aside"><h3>What happens in a walkthrough?</h3><p class="muted small">A focused 30–40 minute working session, not a generic slide deck.</p><div class="timeline" style="margin-top:18px">' +
      [['1', 'We map your portfolio', 'Units, properties, owners, estate or owned model, and current tools.'], ['2', 'We follow one payment', 'From lease or levy to invoice, payment, match, receipt and statement.'], ['3', 'We test the messy case', 'A missing reference or awkward statement row, handled with a controlled fallback.'], ['4', 'We size the plan', 'Pricing ladder, VAT treatment and the 51-unit transition if relevant.']].map(function (s) {
        return '<div class="tl-item done"><span class="tl-dot"></span><div><b>' + s[0] + '. ' + s[1] + '</b><span>' + s[2] + '</span></div></div>';
      }).join('') + '</div>' +
      '<div class="callout" style="margin-top:24px">' + RW.icon('shield', 18) + '<div><strong>No real data needed.</strong> The demo uses a synthetic organisation, Mwangaza Property Services, with 128 client rental units, 62 owned units and a 96-home estate.</div></div></div>' +
      '<div class="form-card">' + card + '</div></div></div></section>';
    return render('walkthrough', content);
  }

  RW.public = { home: home, roles: rolesPage, pricing: pricingPage, trust: trustPage, walkthrough: walkthroughPage, planFor: planFor, pricingResultHtml: pricingResultHtml, transitionNoteHtml: transitionNoteHtml, brand: brand, logoSvg: logoSvg };
})();
