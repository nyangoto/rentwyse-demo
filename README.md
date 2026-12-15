# RentWyse — HTML click-through demo

A self-contained, static, hash-routed product demo for **RentWyse**: property operations and money reconciliation for Kenyan rental portfolios and sold-home estates.

> **One reliable record for every unit, every payment, every repair and every decision.**

Everything in this repository is synthetic demo data. There is no backend, no build step, no package install, no real payment credential, no KRA connection and no live accounting connection. It works from a local file (`index.html`) or from GitHub Pages, including offline after the first load.

---

## What is in the demo

### Public site
- **Landing / value proposition** — the product story, operating models, persona chooser, workflow walkthrough, pricing teaser and CTA.
- **Choose a role** — eight large persona tiles that enter the live demo.
- **Pricing & plan calculator** — unit-count calculator, VAT-inclusive toggle, 51-unit transition note, plan ladder and negotiated quote request form.
- **Trust, data & integrations** — custody boundary, simulated integration contracts, production-readiness notes and required product language.
- **Request a walkthrough** — validated demo form with simulated success state.

### Demo workspace (same synthetic organisation throughout)
**Mwangaza Property Services** manages client rental portfolios, an owned building and a sold-home estate. One shared state is used across roles, so a payment matched by the accountant is visible to the tenant, manager and landlord, and a repair completed by the caretaker can be rated by the tenant.

| Persona | Who | Default view |
|---|---|---|
| Tenant | Amina Wanjiku · Kilimani Heights B-204 | Tenant home |
| Landlord | David Mwangi · 3 properties, 22 units | Portfolio dashboard |
| Property manager | Ruth Njeri · Mwangaza Property Services | Manager workspace |
| Owned-property manager | Brian Otieno · Westlands Court, 62 units | Owned portfolio dashboard |
| Caretaker | Peter Kamau · Kilimani Heights & Ruiru Gardens | Mobile-first task queue |
| Accountant | Grace Atieno · Finance & reconciliation | Reconciliation workspace |
| Estate manager / committee | Esther Wambui · Mwangaza Court Estate, 96 houses | Estate dashboard |
| Platform market view | Private platform role | Aggregated market insights |

The role switcher stays in the demo header on every workspace screen. Switching roles preserves the selected property where the new role has access to it and resets navigation to that role's home.

### Workflows you can complete
- **Tenant:** view invoice, run a simulated M-Pesa STK flow (`Prompt sent to 0712 345 678` → `Simulate payment success` → receipt issued → invoice paid → ledger, statement and Zoho queue updated), download/share a PDF receipt, view a running statement, request a service (repair, water, electricity, noise, security, other), add a comment, rate a resolution, sign a lease renewal with a typed signature stepper, upload ID/proof of residence using a real file picker or synthetic sample, and view document audit history.
- **Landlord:** collection rate, current arrears, vacant units, cost of empty units, net yield, 3-month expected cash, collections by month, arrears ageing, property performance, rules-based late-payment risk with reasons, vacancy/re-letting cost, 3-month cash-flow forecast, and a rent-increase impact simulator. Open a property or unit, approve/reject maintenance above the threshold, preview and review owner statements.
- **Property manager:** scoped workspace with owner/property selectors, operating runbook, monthly rent run (review drafts → issue → ledger → Zoho queue), bulk issue, simulated rent reminders, manual matching, receipts summary, owner statements (line-to-source, PDF/CSV export, review + audit event), maintenance request creation with automatic owner-approval routing above KES 25,000, and a three-step notice flow (recipient → template → human `Review and approve` → simulated delivery + copy in tenant timeline). Notices are always labelled **Template for review**.
- **Owned-property manager:** clearly labelled owned context, direct performance, building-level operating costs, vacancy and re-letting, maintenance approvals, cash-flow forecast, maintenance threshold, and an **internal monthly operating report** in place of an owner statement.
- **Caretaker:** task queue, meter reading flow with live change calculation, `Possible leak or meter error` warning and leak alert, repair task lifecycle (accept, assign, estimate, before/after photo placeholders, request owner approval, complete), sensor dashboard with synthetic readings refresh, alert acknowledgement, incident creation and escalation with notes, noticeboard confirmations, and an offline mode with queued sync.
- **Accountant:** three prominent reconciliation states (`Matched automatically`, `Needs manual match`, `Excluded or duplicate`), automatic match reasons + confidence, accept or override, controlled manual match modal with search, invoice selection and required reason, statement upload wizard (choose file/sample → map columns → validate → add to queue), duplicate and malformed-row quarantine, reconciliation progress from **72% → 100%**, Zoho Books screen (`Demo connected`, mapping, ready queues, failed retry, last sync), and eTIMS screen (`Demo connected`, draft/queued/submitted/accepted/failed states, placeholder references, payload viewer, retry, submit; explicitly **not connected to KRA**).
- **Estate manager / committee:** estate dashboard KPIs (service-charge collection, budget variance, sinking-fund balance, months of sinking-fund cover, cost per house, open defects, leak alerts), separate Service charge / Sinking / Water fund tabs, editable annual budget by line item, actual spending recording, cost submission above the KES 150,000 limit, approve/reject with reviewer/date/note, defects register with assignment, scheduled jobs, one-time levy issuance, estate-wide notice review + simulated send, owner statement preview and committee meeting report with PDF export.
- **Platform market view:** private banner, aggregated achieved vs asking rents, days to let and vacancy, rent bands, direction over time, minimum cohort threshold (10), suppressed small cell (Karen, 8 units), rounding, no lookup/drill-down, and a full privacy/data-governance guardrail page. It is never linked from customer-facing roles.

### Cross-cutting behaviour
- **Every primary button is wired.** There are over 160 distinct actions handled in `assets/js/actions.js`.
- **Stable hash URLs** for every screen, e.g. `#/app/manager/workspace`, `#/pricing`, `#/trust`.
- **State persistence:** business state is stored in `localStorage` under `rentwyse-clickthrough-v1`. Use **User menu → Reset demo** to restore the seeded synthetic portfolio.
- **Audit trail:** every important action writes who/what/when/entity/detail/tag. View it under Settings & audit trail or the accountant's Audit trail.
- **Simulated integration adapters** in `assets/js/adapters.js` with pending, success, validation error, provider error and retryable error paths:
  ```js
  mockMpesa.prompt({ phone, amount, invoiceId })
  mockMpesa.confirm({ transactionId })
  mockBank.importStatement(file)
  mockZohoBooks.sync({ records })
  mockZohoBooks.retry({ recordId })
  mockEtims.submit({ invoice })
  mockSensors.read({ propertyId, sensorId })
  ```
  They are exposed on `window` as well as `RW.*`, so they can be tried from the browser console.
- **Offline-ready:** all fonts, icons, scripts, styles and sample files are local. No network request is made at runtime.
- **Responsive:** tested at 1,280px desktop and 390px mobile with no page-level horizontal scrolling. The caretaker flow, drawer/modal sheets, persona tiles, pricing calculator, tables and navigation adapt for mobile.
- **Accessible:** skip link, semantic landmarks, labelled controls, autofocus and focus trapping in dialogs/drawers, Escape to close, focus-visible rings, reduced-motion support, status chips with text (not colour alone) and live toast/status regions.
- **PDF + CSV downloads:** client-side, offline PDF generator (receipts, owner statements, internal reports, estate statements/meeting reports, lease summaries, document placeholders) and CSV exports (invoices, units, reconciliation queue, audit trail, levies, tenant statement, Zoho/eTIMS payload JSON).

---

## Run it locally

No install or build is required.

1. Open `index.html` directly in a modern browser, **or**
2. Serve the folder with any static server, e.g. `npx serve .` or `python -m http.server 8080`, then open the printed URL.

All routes use URL fragments after `#`, so direct file opening and GitHub Pages behave the same way.

### Reset the demo
- In the workspace: top-right avatar/user menu → **Reset demo**, or Settings & audit trail → **Reset demo**.
- Or clear the `rentwyse-clickthrough-v1` key from the browser's local storage for this site.

---

## Publish to GitHub Pages

This folder is structured to be its own repository with the site at the repository root.

```bash
cd rentwyse-demo
git init
git add .
git commit -m "RentWyse HTML click-through demo"
git branch -M main
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

Then in GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save**.

Your demo will be available at:

```text
https://<your-user>.github.io/<your-repo>/
```

Notes:
- `.nojekyll` is included so GitHub Pages serves all files as-is.
- Every asset path is relative, so project pages under a sub-path work without configuration.
- No custom 404 page is required because all routing is in the URL fragment.
- To use a custom domain, add it under **Settings → Pages → Custom domain** in the usual way.

---

## Repository layout

```text
rentwyse-demo/
├── index.html
├── .nojekyll
├── README.md
└── assets/
    ├── css/
    │   ├── app.css             # design tokens, public shell, app shell, base components
    │   └── components.css      # screen-specific components and responsive rules
    ├── fonts/
    │   ├── bricolage-grotesque-latin.woff2   # self-hosted, OFL
    │   └── plus-jakarta-sans-latin.woff2     # self-hosted, OFL
    ├── js/
    │   ├── icons.js            # inline SVG icon set
    │   ├── data.js             # deterministic synthetic seed data (Mwangaza Property Services)
    │   ├── config.js           # personas, navigation, route titles
    │   ├── adapters.js         # mock integration adapters + sample statement
    │   ├── store.js            # localStorage persistence, formatting, calculations, ledger mutations
    │   ├── ui.js               # chips, KPI/page helpers, tooltips, toasts, overlays primitives, PDF/CSV
    │   ├── views-public.js     # landing, role chooser, pricing calculator, trust, walkthrough form
    │   ├── views-shared.js     # properties, units, invoices, payments, maintenance, statements, reports, settings, drawers
    │   ├── views-tenant.js     # tenant home, pay flow, requests, lease signing/docs, statement
    │   ├── views-landlord.js   # landlord portfolio dashboard and rent-increase simulator
    │   ├── views-manager.js    # manager workspace and notice workflow
    │   ├── views-owned.js      # owned-property dashboard
    │   ├── views-caretaker.js  # task queue, meter flow, repairs, sensors, sync
    │   ├── views-accountant.js # reconciliation, statement upload, Zoho Books, eTIMS
    │   ├── views-estate.js     # estate dashboard, budget/funds, approvals, service/levies/notices/reports
    │   ├── views-market.js     # private aggregated market view + privacy guardrails
    │   ├── app.js              # router, app shell, overlays/modals, focus management, focus trap
    │   └── actions.js          # all delegated actions, form handling and simulated async flows
    └── sample/
        └── synthetic-bank-statement-feb-mar-2026.csv
```

---

## Suggested demo path (the strongest sales moment)

1. Enter as **Accountant** and open **Reconciliation**. Show the three states and why the automatic match is confident (99%).
2. Click **Accept match** — invoice clears, receipt is issued, progress moves from 72% to 77%.
3. Open the manual queue, find **J. Wambua** and match it with a recorded reason — progress moves to 81%.
4. Click **Upload bank statement** → use the sample CSV → continue → **Validate statement**. Show the valid rows, the duplicate of `MPE-7QK4R1`, and the malformed `12,5OO.OO` row.
5. Add the 2 valid rows to the match queue, match each one with a reason, and reach **100%**.
6. Switch role to **Tenant**: the matching receipt and updated records are visible. Pay the March invoice via the simulated M-Pesa STK flow and download the receipt.
7. Switch to **Caretaker**, take the B-206 water reading using the anomaly shortcut (or enter 296): the live preview shows **Possible leak or meter error**, submitting raises a leak alert and updates the utility charge preview. Acknowledge and escalate a noise or air-quality alert to the manager.
8. Switch to **Estate manager / committee**: the open leak-alert count reflects the caretaker alert. Approve a pending cost above KES 150,000 and export an owner statement or the meeting report.
9. Switch to **Landlord**: review collection, arrears ageing, vacancy cost, risk reasons, forecast and the rent-increase simulator.
10. Switch to **Platform market view** (private): show the aggregated-only guardrails and suppressed small cohort.

Other quick checks:
- **Tenant → Lease & documents → Sign lease** (consent → typed signature → signed copy stored), then upload a document.
- **Landlord → Maintenance** and approve/reject a cost above KES 25,000, or open a unit first.
- **Property manager → Workspace → Create rent run** to issue the four March drafts, **Review reminders**, and **Notices & leases** to preview and approve a *Template for review*.
- **Owned-property manager**: confirm there is no owner statement; the reporting output is an **Internal monthly operating report**.
- **Pricing**: slide from 50 to 51 units and toggle VAT.

---

## Integration boundary and safety language

The demo deliberately labels every simulated boundary:

| Context | Label used |
|---|---|
| M-Pesa prompt and confirmation | **Simulated payment** / **Simulated M-Pesa payment** |
| Zoho Books and eTIMS | **Demo connected**; eTIMS explicitly does not connect to KRA |
| Demand letters, notices to vacate, renewals | **Template for review** — not legal advice; human approval required; simulated delivery only |
| Cash-flow and rent-increase scenarios | **Illustrative forecast** / **Illustrative model** |
| Market analytics | **Aggregated platform insight** · **Not a valuation** |
| All data | **Synthetic data** / **Demo data** |

Production-readiness notes are repeated in the public Trust page and workspace Settings:
- Access must be tenant-scoped and role-scoped on the server.
- Payment records and audit events must be tamper-evident.
- Manual reconciliation changes must record who changed what and why.
- Documents require retention, deletion, access and consent rules.
- Market analytics require a documented data-governance and aggregation policy under the Kenya Data Protection Act, 2019.
- RentWyse should not imply that it holds landlord or estate funds unless the actual payment and regulatory model supports that role.

### Seeded synthetic records
The seed generates:
- 48 units at Kilimani Heights, 18 at Ruiru Gardens, 9 at Riverside Villas, 7 at Kileleshwa Suites, 6 at Lavington Mews, 62 at Westlands Court (owned) and 96 houses at Mwangaza Court Estate.
- 141 invoices (including paid, partial, pending, overdue, overpaid and draft), reconciled payments and receipts, and the reconciliation queues.
- A lease renewal for Amina Wanjiku (B-204) with a 5% rent adjustment, grace-period and penalty terms; document checklist and request `DR-2026-014`.
- Requests spanning Submitted, Assigned, In progress, Awaiting approval, Resolved and Rejected-with-evidence states, including two owner approvals above KES 25,000.
- 4 meter accounts; 4 sensor readings and alerts (noise, PM2.5, plus estate leak alerts); 1 duplicate and 1 malformed row in the sample statement.
- Estate annual budget (10 line items), three funds, committee approvals, defects, scheduled jobs, levies, notices and house-level statement data.
- Private market aggregates for 6 eligible neighbourhoods plus 1 suppressed small cohort (Karen, 8 units).

All names, phone numbers, references, IDs, balances and documents are fictional. Phone numbers use reserved synthetic patterns (`0712 345 678`, `0700 000 xxx`) and the only ID document is a placeholder file with no content.

---

## Verification checklist (acceptance criteria)

| # | Criterion | Where to check |
|---|---|---|
| 1 | Every persona selectable from landing | Landing `#/` → "Choose a role" tiles, or `#/roles` |
| 2 | Tenant completes simulated payment + receipt | Tenant → Pay now → Prompt me on M-Pesa → Simulate payment success |
| 3 | Tenant signs lease and uploads a document | Tenant → Lease & documents |
| 4 | Manager issues invoices, views arrears, sends reminders, previews notice | Manager → Workspace / Invoices / Notices & leases |
| 5 | Landlord analytics incl. rent-increase impact | Landlord → Portfolio (all on one scroll; simulator at the bottom) |
| 6 | Caretaker meter reading produces leak/anomaly alert | Caretaker → Today → Read meter (B-206) → anomaly example → Submit |
| 7 | Accountant accepts automatic match + manually matches uploaded row | Accountant → Reconciliation + Upload statement |
| 8 | Zoho Books and eTIMS visible simulated states | Manager/Accountant → Zoho Books / eTIMS queue |
| 9 | Estate funds, budget variance, months of cover, cost per house | Estate → Estate dashboard / Budget & funds |
| 10 | Noise/air-quality alerts acknowledged and escalated | Caretaker → Alerts & sensors |
| 11 | Market insights private + privacy guardrails | Landing role 8 tile → Market insights / Privacy guardrails |
| 12 | Pricing ladder + 51-unit transition | `#/pricing` calculator and transition note |
| 13 | Works without network after load | All assets local; self-hosted fonts; no runtime external URLs |
| 14 | Responsive, keyboard-navigable, no blocking console errors | 1280px and 390px; Escape closes dialogs/drawers; Tab is trapped inside open dialogs |

---

## Known limitations (by design)

- This is a sales/discovery artifact, not a production application. All persistence is per-browser `localStorage`; there is no server, authentication, multi-user sync or real file storage.
- Uploaded files are represented by metadata only. The statement parser always uses the fixed synthetic sample rows regardless of which sample file is selected; choosing an unsupported file type demonstrates the validation-error path.
- eTIMS and Zoho Books states are simulated; placeholder references begin with `DEMO-ETIMS-`.
- A few bulk data figures (landlord portfolio yields, estate budget baseline, owned building costs, market aggregates) are seeded deterministic demo values; transactional figures (invoices, payments, requests, queues, audit events, budget edits, notices, leases, documents, meter readings) are live against the shared store.
- Legal notice text is a synthetic template for demonstration and is not legal advice.

---

## Credits and licences

- **Design and build:** RentWyse demo, 2026. Adapted from the forest/gold/paper editorial visual language used in the supplied proposal reference.
- **Fonts:** Bricolage Grotesque and Plus Jakarta Sans, self-hosted under the SIL Open Font License.
- **Icons:** hand-authored inline SVG set; no icon library dependency.
- **Third-party JavaScript:** none. No CDN, analytics, tracker or remote script is loaded.
