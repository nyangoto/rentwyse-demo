/* RentWyse click-through demo — personas, navigation and route metadata */
(function () {
  'use strict';
  const personas = {
    tenant: {
      id: 'tenant', label: 'Tenant', name: 'Amina Wanjiku', initials: 'AW', org: 'Kilimani Heights · B-204', icon: 'home', landing: 'home', defaultProp: 'kilimani',
      job: 'Pay rent, access documents, request help and track issues.', ctxLabel: 'You are viewing', ctxText: 'Amina Wanjiku · Tenant, B-204',
      nav: [
        { id: 'home', label: 'Home', icon: 'home' }, { id: 'pay', label: 'Pay rent', icon: 'card' }, { id: 'requests', label: 'Requests', icon: 'wrench', badge: 'tenantOpen' },
        { id: 'lease', label: 'Lease & documents', icon: 'file' }, { id: 'statement', label: 'Statement', icon: 'receipt' }
      ],
      mobile: ['home', 'pay', 'requests', 'lease'], quick: { label: 'Pay rent', action: 'go', target: 'pay', icon: 'card' }
    },
    landlord: {
      id: 'landlord', label: 'Landlord', name: 'David Mwangi', initials: 'DM', org: '3 properties · 22 units', icon: 'briefcase', landing: 'portfolio', defaultProp: null,
      job: 'See collection, yield, vacancy and risk across your properties.', ctxLabel: 'Owner view', ctxText: 'David Mwangi · 22 units in 3 properties',
      nav: [
        { id: 'portfolio', label: 'Portfolio', icon: 'chart' }, { id: 'properties', label: 'Properties', icon: 'building' }, { id: 'units', label: 'Units & tenants', icon: 'users' },
        { id: 'maintenance', label: 'Maintenance', icon: 'wrench', badge: 'ownerApprovals' }, { id: 'statements', label: 'Owner statements', icon: 'file' }, { id: 'settings', label: 'Settings & audit', icon: 'settings' }
      ],
      mobile: ['portfolio', 'properties', 'units', 'maintenance'], quick: { label: 'Rent increase simulator', action: 'scroll', target: 'simulator', icon: 'calc' }
    },
    manager: {
      id: 'manager', label: 'Property manager', name: 'Ruth Njeri', initials: 'RN', org: 'Mwangaza Property Services', icon: 'grid', landing: 'workspace', defaultProp: null,
      job: 'Operate many client properties with owner-ready records.', ctxLabel: 'Manager workspace', ctxText: 'Ruth Njeri · Mwangaza Property Services',
      nav: [
        { id: 'workspace', label: 'Workspace', icon: 'grid' }, { id: 'properties', label: 'Properties', icon: 'building' }, { id: 'units', label: 'Units & tenants', icon: 'users' },
        { id: 'invoices', label: 'Invoices', icon: 'file', badge: 'draftInvoices' }, { id: 'payments', label: 'Payments', icon: 'wallet', badge: 'unmatched' }, { id: 'maintenance', label: 'Maintenance', icon: 'wrench', badge: 'openRepairs' },
        { id: 'notices', label: 'Notices & leases', icon: 'send', badge: 'noticeReview' }, { id: 'statements', label: 'Owner statements', icon: 'receipt' }, { id: 'reports', label: 'Reports', icon: 'chart' },
        { id: 'integrations', label: 'Integrations', icon: 'plug' }, { id: 'settings', label: 'Settings & audit', icon: 'settings' }
      ],
      mobile: ['workspace', 'invoices', 'payments', 'maintenance'], quick: { label: 'Create rent run', action: 'open-rentrun', icon: 'plus' }
    },
    owned: {
      id: 'owned', label: 'Owned-property manager', name: 'Brian Otieno', initials: 'BO', org: 'Westlands Court · 62 units', icon: 'building', landing: 'owned-home', defaultProp: 'westlands',
      job: 'Run your own buildings without an external owner layer.', ctxLabel: 'Owned portfolio', ctxText: 'Owner, manager and approver are the same organisation',
      nav: [
        { id: 'owned-home', label: 'Dashboard', icon: 'grid' }, { id: 'property', label: 'Building', icon: 'building' }, { id: 'invoices', label: 'Invoices', icon: 'file' },
        { id: 'payments', label: 'Payments', icon: 'wallet', badge: 'unmatched' }, { id: 'maintenance', label: 'Maintenance', icon: 'wrench', badge: 'ownedApprovals' },
        { id: 'notices', label: 'Notices', icon: 'send' }, { id: 'owned-report', label: 'Operating report', icon: 'receipt' }, { id: 'settings', label: 'Settings & audit', icon: 'settings' }
      ],
      mobile: ['owned-home', 'property', 'invoices', 'maintenance'], quick: { label: 'New notice', action: 'go', target: 'notices', icon: 'send' }
    },
    caretaker: {
      id: 'caretaker', label: 'Caretaker', name: 'Peter Kamau', initials: 'PK', org: 'Kilimani Heights & Ruiru Gardens', icon: 'key', landing: 'caretaker-home', defaultProp: null,
      job: 'Record meter readings, handle repairs and acknowledge incidents.', ctxLabel: 'Field tasks', ctxText: 'Peter Kamau · Kilimani Heights & Ruiru Gardens',
      nav: [
        { id: 'caretaker-home', label: 'Today', icon: 'home' }, { id: 'meter', label: 'Meter reading', icon: 'gauge' }, { id: 'caretaker-repairs', label: 'Repairs', icon: 'wrench', badge: 'caretakerRepairs' },
        { id: 'sensors', label: 'Alerts & sensors', icon: 'bell', badge: 'activeAlerts' }, { id: 'caretaker-sync', label: 'Sync & offline', icon: 'refresh', badge: 'syncPending' }
      ],
      mobile: ['caretaker-home', 'meter', 'caretaker-repairs', 'sensors'], quick: { label: 'New reading', action: 'go', target: 'meter', icon: 'plus' }
    },
    accountant: {
      id: 'accountant', label: 'Accountant', name: 'Grace Atieno', initials: 'GA', org: 'Finance & reconciliation', icon: 'scale', landing: 'recon', defaultProp: null,
      job: 'Reconcile statements, issue records and export clean accounts.', ctxLabel: 'Finance workspace', ctxText: 'Grace Atieno · Mwangaza Property Services',
      nav: [
        { id: 'recon', label: 'Reconciliation', icon: 'scale', badge: 'unmatched' }, { id: 'upload', label: 'Upload statement', icon: 'upload' }, { id: 'payments', label: 'Payments & receipts', icon: 'wallet' },
        { id: 'zoho', label: 'Zoho Books', icon: 'plug' }, { id: 'etims', label: 'eTIMS queue', icon: 'file' }, { id: 'audit', label: 'Audit trail', icon: 'shield' }, { id: 'settings', label: 'Settings', icon: 'settings' }
      ],
      mobile: ['recon', 'upload', 'zoho', 'etims'], quick: { label: 'Upload statement', action: 'go', target: 'upload', icon: 'upload' }
    },
    estate: {
      id: 'estate', label: 'Estate manager / committee', name: 'Esther Wambui', initials: 'EW', org: 'Mwangaza Court Estate · 96 houses', icon: 'leaf', landing: 'estate-home', defaultProp: 'estate',
      job: 'Manage service charge, sinking funds, budgets and approvals.', ctxLabel: 'Estate view', ctxText: 'Esther Wambui · Committee member, Mwangaza Court Estate',
      nav: [
        { id: 'estate-home', label: 'Estate dashboard', icon: 'grid' }, { id: 'estate-budget', label: 'Budget & funds', icon: 'coins' }, { id: 'estate-approvals', label: 'Approvals', icon: 'shield', badge: 'estateApprovals' },
        { id: 'estate-service', label: 'Service & notices', icon: 'wrench' }, { id: 'settings', label: 'Settings & audit', icon: 'settings' }
      ],
      mobile: ['estate-home', 'estate-budget', 'estate-approvals', 'estate-service'], quick: { label: 'Submit cost for approval', action: 'go', target: 'estate-budget', icon: 'plus' }
    },
    onboarding: {
      id: 'onboarding', label: 'New client onboarding', name: 'Acacia Court setup', initials: 'AC', org: 'Acacia Court Apartments · new client', icon: 'sparkle', landing: 'setup', defaultProp: null,
      job: 'Import tenants, verify payment routes, invite users and go live.', ctxLabel: 'Onboarding workspace', ctxText: 'New client setup · Acacia Court Apartments',
      nav: [
        { id: 'setup', label: 'Setup wizard', icon: 'sparkle' }, { id: 'invites', label: 'Invitations', icon: 'send', badge: 'onbInvites' },
        { id: 'inbox', label: 'Inbox & login', icon: 'mail', badge: 'onbInbox' }, { id: 'golive', label: 'Go-live checklist', icon: 'flag', badge: 'onbGolive' }
      ],
      mobile: ['setup', 'invites', 'inbox', 'golive'], quick: { label: 'Continue setup', action: 'onboarding-continue', icon: 'right' }
    },
    market: {
      id: 'market', label: 'Platform market view', name: 'Platform insights', initials: 'PI', org: 'Aggregated market intelligence · Private', icon: 'chart', landing: 'market', defaultProp: null, isPrivate: true,
      job: 'View carefully aggregated market intelligence.', ctxLabel: 'Private platform role', ctxText: 'Aggregated market insight · Never shown in customer roles',
      nav: [
        { id: 'market', label: 'Market insights', icon: 'chart' }, { id: 'market-privacy', label: 'Privacy guardrails', icon: 'shield' }
      ],
      mobile: ['market', 'market-privacy'], quick: null
    }
  };

  const screenTitles = {
    home: 'Tenant home', pay: 'Pay rent', requests: 'Service requests', 'service-new': 'New service request', lease: 'Lease & documents', statement: 'Tenant statement',
    portfolio: 'Portfolio dashboard', properties: 'Properties', property: 'Property detail', units: 'Units & tenants', maintenance: 'Maintenance', statements: 'Owner statements',
    workspace: 'Manager workspace', invoices: 'Invoices & receipts', payments: 'Payments & reconciliation', notices: 'Notices & leases', reports: 'Reports & analytics', integrations: 'Integrations',
    settings: 'Settings & audit', 'owned-home': 'Owned portfolio', 'owned-report': 'Internal monthly operating report', 'caretaker-home': 'Today’s tasks', meter: 'Meter reading',
    'caretaker-repairs': 'Repairs', sensors: 'Alerts & sensors', 'caretaker-sync': 'Sync & offline', recon: 'Reconciliation workspace', upload: 'Upload bank statement',
    zoho: 'Zoho Books', etims: 'eTIMS queue', audit: 'Audit trail', 'estate-home': 'Estate dashboard', 'estate-budget': 'Budget & funds', 'estate-approvals': 'Committee approvals',
    'estate-service': 'Service, levies & notices', market: 'Market insights', 'market-privacy': 'Privacy guardrails',
    setup: 'Setup wizard', invites: 'Invitations', inbox: 'Inbox & login', golive: 'Go-live checklist'
  };

  window.RW = window.RW || {};
  RW.personas = personas;
  RW.personaList = ['tenant', 'landlord', 'manager', 'owned', 'caretaker', 'accountant', 'estate', 'onboarding', 'market'];
  RW.screenTitles = screenTitles;
})();
