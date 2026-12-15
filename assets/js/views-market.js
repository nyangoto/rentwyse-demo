/* RentWyse click-through demo — private platform market view (aggregated, synthetic insights) */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const V = (RW.views = RW.views || {});
  function S() { return RW.store.state; }
  const r500 = function (n) { return Math.round(n / 500) * 500; };

  function eligible() { return S().market.neighbourhoods.filter(function (n) { return !n.suppressed; }); }
  function marketStats() {
    const ns = eligible();
    const ach = ns.reduce(function (s, n) { return s + n.achieved * n.cohort; }, 0);
    const ask = ns.reduce(function (s, n) { return s + n.asking * n.cohort; }, 0);
    const days = ns.reduce(function (s, n) { return s + n.days * n.cohort; }, 0) / ns.reduce(function (s, n) { return s + n.cohort; }, 0);
    const vac = ns.reduce(function (s, n) { return s + n.vacancy * n.cohort; }, 0) / ns.reduce(function (s, n) { return s + n.cohort; }, 0);
    const sorted = ns.map(function (n) { return n.achieved; }).sort(function (a, b) { return a - b; });
    const med = (sorted[2] + sorted[3]) / 2;
    return { achievedAsking: ach / ask * 100, medianAchieved: r500(med), days: Math.round(days), vacancy: vac, cohort: ns.reduce(function (s, n) { return s + n.cohort; }, 0) };
  }

  function banner() {
    return '<div class="market-banner"><span class="market-lock">' + RW.icon('lock', 20) + '</span><div><b>Private · Platform-only view</b><p>This view is available only to the platform market role. It is never shown inside landlord, manager, owned-property, estate, accountant or tenant workspaces.</p></div><div class="btn-row"><span class="chip chip-unmatched nodot">Aggregated platform insight</span><span class="chip chip-neutral nodot">Not a valuation</span><span class="chip chip-synced nodot">Synthetic data</span></div></div>';
  }

  function lineChart(series, labels) {
    // series: [{name, color, values, dash}], all values in index points (e.g. 95..106) or days (19..30)
    const W = 660, H = 220, padL = 38, padR = 16, padT = 16, padB = 30;
    const all = series.reduce(function (a, s) { return a.concat(s.values); }, []);
    const min = Math.floor((Math.min.apply(null, all) - 1) / 2) * 2, max = Math.ceil((Math.max.apply(null, all) + 1) / 2) * 2;
    const x = function (i) { return padL + i * (W - padL - padR) / (labels.length - 1); };
    const y = function (v) { return padT + (max - v) / (max - min) * (H - padT - padB); };
    let g = '';
    for (let t = 0; t <= 4; t++) { const v = min + (max - min) * t / 4; const yy = y(v); g += '<line x1="' + padL + '" y1="' + yy + '" x2="' + (W - padR) + '" y2="' + yy + '" stroke="#e3e0d5" stroke-width="1"/><text x="' + (padL - 7) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="#7c8279" font-family="Plus Jakarta Sans, sans-serif">' + (v % 1 === 0 ? v : v.toFixed(0)) + '</text>'; }
    labels.forEach(function (l, i) { g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10.5" fill="#666b62" font-family="Plus Jakarta Sans, sans-serif">' + e(l) + '</text>'; });
    series.forEach(function (s) {
      const pts = s.values.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ');
      g += '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"' + (s.dash ? ' stroke-dasharray="6 5"' : '') + '/>';
      s.values.forEach(function (v, i) { g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="' + (i === s.values.length - 1 ? 4.2 : 3) + '" fill="#fff" stroke="' + s.color + '" stroke-width="2.2"/>'; });
    });
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Line chart of market trend indices over five quarters">' + g + '</svg></div>';
  }

  V.market = function () {
    const m = S().market;
    const st = marketStats();
    const ns = m.neighbourhoods;
    const tab = RW.uiState.marketTab || 'rents';
    const tabs = [['rents', 'Achieved vs asking'], ['letting', 'Days to let & vacancy'], ['bands', 'Rent bands'], ['trend', 'Direction of change']];
    const suppress = ns.filter(function (n) { return n.suppressed; });
    let panel = '';

    if (tab === 'rents') {
      const max = Math.max.apply(null, eligible().map(function (n) { return n.asking; }));
      panel = '<div class="card card-pad"><div class="card-head"><div><h3>Achieved rents versus asking rents</h3><p class="sub">1-bedroom segment · monthly rent · rounded to nearest KES 500 · February 2026</p></div><div class="legend"><span><i></i>Achieved</span><span><i class="gold"></i>Asking</span></div></div>' +
        '<div class="hbars market-bars">' + ns.map(function (n) {
          if (n.suppressed) return '<div class="hbar-row suppressed"><span class="hbar-name">' + e(n.name) + '</span><div class="suppressed-cell">' + RW.icon('lock', 14) + 'Suppressed — fewer than ' + m.minCohort + ' contributing units (cohort: ' + n.cohort + ')</div><span class="hbar-val">—</span></div>';
          return '<div class="hbar-row"><span class="hbar-name">' + e(n.name) + '<small>' + n.cohort + ' units</small></span><div class="hbar-pair"><div class="hbar-track"><div class="hbar-fill" style="width:' + Math.round(n.achieved / max * 100) + '%"></div></div><div class="hbar-track"><div class="hbar-fill gold" style="width:' + Math.round(n.asking / max * 100) + '%"></div></div></div><span class="hbar-val">' + fmt.kes(r500(n.achieved)) + '<small>ask ' + fmt.kes(r500(n.asking)) + '</small></span></div>';
        }).join('') + '</div>' +
        '<div class="callout info" style="margin-bottom:0">' + RW.icon('info', 18) + '<div><strong>What it says:</strong> achieved rents are closest to asking in Ruiru (95.1%) and Lavington (96.5%), and furthest apart in Westlands (94.1%). Across eligible neighbourhoods achieved rent is ' + st.achievedAsking.toFixed(1) + '% of asking. Asking rents are not achieved rents and this is not a valuation.</div></div></div>';
    } else if (tab === 'letting') {
      const maxDays = Math.max.apply(null, eligible().map(function (n) { return n.days; }));
      panel = '<div class="card card-pad"><div class="card-head"><div><h3>Days to let and vacancy</h3><p class="sub">Median days from listing to signed lease · vacancy as a share of contributing units · by neighbourhood</p></div><span class="badge-soft">Threshold ≥ ' + m.minCohort + ' units</span></div>' +
        '<div class="table-wrap"><table class="tbl"><thead><tr><th>Neighbourhood</th><th class="num">Contributing units</th><th class="num">Median days to let</th><th>Relative speed</th><th class="num">Vacancy rate</th><th class="num">Rent change q/q</th></tr></thead><tbody>' + ns.map(function (n) {
          if (n.suppressed) return '<tr><td><strong>' + e(n.name) + '</strong></td><td class="num">' + n.cohort + '</td><td colspan="4"><span class="suppressed-cell" style="display:inline-flex">' + RW.icon('lock', 13) + 'Suppressed — cohort below ' + m.minCohort + ' contributing units</span></td></tr>';
          return '<tr><td><strong>' + e(n.name) + '</strong></td><td class="num">' + n.cohort + '</td><td class="num"><strong>' + n.days + ' days</strong></td><td><div class="hbar-track" style="min-width:90px"><div class="hbar-fill' + (n.days <= 22 ? ' gold' : '') + '" style="width:' + Math.round(n.days / maxDays * 100) + '%"></div></div></td><td class="num">' + n.vacancy.toFixed(1) + '%</td><td class="num" style="color:var(--green);font-weight:600">+' + n.change.toFixed(1) + '%</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="grid two" style="margin-top:16px;gap:12px"><div class="callout success" style="margin:0">' + RW.icon('info', 17) + '<div><strong>Ruiru lets fastest</strong> at 19 days with the lowest vacancy (4.2%) — and the lowest achieved rent band.</div></div><div class="callout warn" style="margin:0">' + RW.icon('info', 17) + '<div><strong>Westlands takes longest</strong> at 31 days with 8.8% vacancy. The premium segment is absorbing supply more slowly.</div></div></div></div>';
    } else if (tab === 'bands') {
      const scaleMin = 30000, scaleMax = 150000;
      panel = '<div class="card card-pad"><div class="card-head"><div><h3>Rent bands by unit type</h3><p class="sub">Achieved monthly rent ranges across eligible neighbourhoods · rounded to nearest KES 500</p></div><span class="badge-soft">Cohort ≥ ' + m.minCohort + ' units</span></div>' +
        '<div class="band-list">' + m.rentBands.map(function (b) {
          const l = (b.low - scaleMin) / (scaleMax - scaleMin) * 100, w = (b.high - b.low) / (scaleMax - scaleMin) * 100, med = (b.median - scaleMin) / (scaleMax - scaleMin) * 100;
          return '<div class="band-row"><div class="band-head"><div><span class="tag">' + e(b.type) + '</span><b>' + fmt.kes(b.low) + ' – ' + fmt.kes(b.high) + '</b><span class="small muted">Median ' + fmt.kes(b.median) + ' · ' + b.cohort + ' contributing units</span></div><div class="right"><span class="chip chip-synced nodot">+' + b.change.toFixed(1) + '% q/q</span></div></div><div class="band-track"><span class="band-range" style="left:' + l + '%;width:' + w + '%"></span><i class="band-median" style="left:' + med + '%" title="Median"></i></div><div class="flex justify-between tiny muted"><span>KES 30,000</span><span>Median marker</span><span>KES 150,000</span></div></div>';
        }).join('') + '</div>' +
        '<div class="table-wrap" style="margin-top:16px"><table class="tbl compact"><thead><tr><th>Unit type</th><th class="num">Lower band</th><th class="num">Median</th><th class="num">Upper band</th><th class="num">Q/q change</th><th class="num">Contributing units</th></tr></thead><tbody>' + m.rentBands.map(function (b) { return '<tr><td><strong>' + e(b.type) + '</strong></td><td class="num">' + fmt.kes(b.low) + '</td><td class="num"><strong>' + fmt.kes(b.median) + '</strong></td><td class="num">' + fmt.kes(b.high) + '</td><td class="num" style="color:var(--green);font-weight:600">+' + b.change.toFixed(1) + '%</td><td class="num">' + b.cohort + '</td></tr>'; }).join('') + '</tbody></table></div>' +
        '<p class="card-note">' + RW.icon('lock', 13) + ' Individual rents are never shown. Bands are ranges, rounded, and only published where the contributing cohort meets the minimum threshold.</p></div>';
    } else {
      panel = '<div class="card card-pad"><div class="card-head"><div><h3>Direction of change over time</h3><p class="sub">Indexed to Q1 2025 = 100 · achieved rent, asking rent and days to let</p></div><div class="legend"><span><i></i>Achieved rent index</span><span><i class="gold"></i>Asking rent index</span><span><i class="soft"></i>Days to let (inverted index)</span></div></div>' +
        lineChart([
          { name: 'Achieved', color: '#1a3d2b', values: m.trend.achievedIndex },
          { name: 'Asking', color: '#c9a84c', values: m.trend.askingIndex, dash: true },
          { name: 'Days to let', color: '#6f9a81', values: m.trend.daysToLet.map(function (d) { return 100 + (28 - d) * 1.4; }) }
        ], m.quarters) +
        '<div class="table-wrap" style="margin-top:12px"><table class="tbl compact"><thead><tr><th>Quarter</th>' + m.quarters.map(function (q) { return '<th class="num">' + q + '</th>'; }).join('') + '</tr></thead><tbody><tr><td>Achieved rent index</td>' + m.trend.achievedIndex.map(function (v) { return '<td class="num">' + v.toFixed(1) + '</td>'; }).join('') + '</tr><tr><td>Asking rent index</td>' + m.trend.askingIndex.map(function (v) { return '<td class="num">' + v.toFixed(1) + '</td>'; }).join('') + '</tr><tr><td>Median days to let</td>' + m.trend.daysToLet.map(function (v) { return '<td class="num">' + v + '</td>'; }).join('') + '</tr></tbody></table></div>' +
        '<div class="callout info" style="margin-bottom:0">' + RW.icon('trend', 18) + '<div><strong>Reading the direction:</strong> achieved rents have grown slightly faster than asking rents (+3.4% vs +2.4% over four quarters) while days to let fell from 28 to 24. That points to a market where realistically priced units are letting faster, not to uniform rent growth.</div></div></div>';
    }

    const side = '<div class="stack"><div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:17px">Privacy guardrails at a glance</h3><p class="sub">Enforced before any cell is shown</p></div>' + RW.icon('shield', 19) + '</div><ul class="check-list">' +
      ['<strong>Minimum cohort:</strong> no result for fewer than ' + m.minCohort + ' contributing units or properties.', '<strong>Suppress or merge small cells</strong> — ' + suppress.map(function (x) { return e(x.name); }).join(', ') + ' suppressed in this view.', '<strong>Round values and show ranges</strong> where exact values could identify a participant.', '<strong>No identities:</strong> no properties, tenants, landlords, phone numbers, addresses or transaction records.', '<strong>No drill-down or reverse lookup</strong> — this view has no searchable individual records.', '<strong>Purpose limitation:</strong> aggregated insight only. Not a valuation, not a credit score, not a marketing list.'].map(function (x) { return '<li>' + RW.icon('check', 15) + '<span>' + x + '</span></li>'; }).join('') + '</ul><div class="btn-row" style="margin-top:12px"><button type="button" class="btn sm primary" data-action="go" data-screen="market-privacy">Read the privacy &amp; governance note ' + RW.icon('right', 13) + '</button></div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Cohort coverage</h3><p class="sub">Contributing units by neighbourhood</p></div></div><div class="hbars">' + ns.map(function (n) {
        return '<div class="hbar-row"><span class="hbar-name">' + e(n.name) + '</span><div class="hbar-track"><div class="hbar-fill' + (n.suppressed ? ' soft' : '') + '" style="width:' + Math.round(n.cohort / 184 * 100) + '%' + (n.suppressed ? ';opacity:.45' : '') + '"></div></div><span class="hbar-val">' + n.cohort + '<small>' + (n.suppressed ? 'suppressed' : 'units') + '</small></span></div>';
      }).join('') + '</div><div class="split-note">' + RW.icon('lock', 13) + ' Cohorts are aggregated units or properties contributing to a cell. A result is shown only when the cohort reaches ' + m.minCohort + '.</div></div></div>';

    return banner() + ui.pageHead({ eyebrow: 'Platform market view · Private', title: 'Market insights', sub: 'Aggregated platform insight for the period to ' + e(m.updated) + '. Six eligible neighbourhoods, ' + st.cohort + ' contributing units, rounded values. Not a valuation.', actions: '<button type="button" class="btn" data-action="go" data-screen="market-privacy">' + RW.icon('shield', 15) + 'Privacy guardrails</button>' }) +
      '<div class="kpi-grid">' +
      ui.kpi({ label: 'Median achieved rent · 1BR', value: fmt.kes(st.medianAchieved), sub: 'Rounded to nearest KES 500 · 6 eligible areas', icon: 'home', tone: 'dark' }) +
      ui.kpi({ label: 'Achieved vs asking rents', value: st.achievedAsking.toFixed(1) + '%', sub: 'Cohort-weighted · achieved rent as share of asking', icon: 'scale', info: 'Achieved rents are contract rents observed through reconciled rent records. Asking rents are advertised rents.' }) +
      ui.kpi({ label: 'Median days to let', value: st.days + ' days', sub: 'From listing to signed lease · down from 28 a year ago', icon: 'clock' }) +
      ui.kpi({ label: 'Platform vacancy', value: st.vacancy.toFixed(1) + '%', sub: 'Cohort-weighted · ' + st.cohort + ' contributing units', icon: 'building', tone: 'gold' }) +
      '</div>' +
      '<div class="grid sidebar"><div><div class="card card-pad" style="padding-bottom:0;margin-bottom:14px"><div class="tabs market-tabs" role="tablist" aria-label="Market insight views">' + tabs.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (tab === t[0] ? 'true' : 'false') + '" class="tab' + (tab === t[0] ? ' active' : '') + '" data-action="market-tab" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></div>' + panel + '</div>' + side + '</div>' +
      '<p class="card-note">Aggregated platform insight · Not a valuation · Synthetic data for demonstration. No individual property, tenant, landlord, phone number, address or transaction can be identified or retrieved from this screen.</p>';
  };

  V['market-privacy'] = function () {
    const m = S().market;
    return banner() + ui.pageHead({ eyebrow: 'Platform market view · Privacy guardrails', title: 'Privacy &amp; data-governance guardrails', sub: 'How aggregated market insight is produced, and what must be true before this view could be released on real data.', actions: '<button type="button" class="btn" data-action="go" data-screen="market">' + RW.icon('left', 15) + 'Back to market insights</button>' }) +
      '<div class="grid sidebar"><div class="stack"><div class="card card-pad gold-top"><div class="card-head"><div><span class="eyebrow dark" style="margin-bottom:3px">Data-protection guardrails</span><h3 style="font-size:21px">Designed so a single landlord or tenant cannot be identified.</h3></div><span class="chip chip-unmatched nodot">Aggregated platform insight</span></div>' +
      '<div class="guard-grid">' +
      '<div class="guard"><span class="guard-n">01</span><b>Purpose limitation</b><p>Data is used only to produce aggregated market insight. It is not used for valuations, credit decisions, tenant screening, advertising lists or any attempt to contact a participant.</p></div>' +
      '<div class="guard"><span class="guard-n">02</span><b>Data minimisation</b><p>Only the fields needed for aggregation are included. Names, phone numbers, exact addresses, unit labels, invoice numbers, tenant IDs and individual transaction records never enter the market dataset.</p></div>' +
      '<div class="guard"><span class="guard-n">03</span><b>Aggregation &amp; cohort threshold</b><p>A neighbourhood or segment is shown only when at least <strong>' + m.minCohort + ' contributing units or properties</strong> meet the inclusion rules. Cells below the threshold are suppressed or merged into a broader band.</p></div>' +
      '<div class="guard"><span class="guard-n">04</span><b>Rounding &amp; ranges</b><p>Rents are rounded to the nearest KES 500, growth to one decimal, days to let to whole days, and unit types are shown as bands rather than exact values or counts that could single out one property.</p></div>' +
      '<div class="guard"><span class="guard-n">05</span><b>No arbitrary drill-down or reverse lookup</b><p>This view has no property search, no tenant search and no path from an aggregate cell back to individual records. Small cells are not hidden behind a filter that can be undone.</p></div>' +
      '<div class="guard"><span class="guard-n">06</span><b>Role separation &amp; access control</b><p>The market role is a private platform role. It is excluded from landlord, manager, owned-property, caretaker, accountant, estate and tenant workspaces, and would be enforced server-side with separate least-privilege access.</p></div>' +
      '</div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:19px">What this demo does — and does not do</h3></div></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Guardrail</th><th>In this demo</th><th>Required in production</th></tr></thead><tbody>' +
      [['Data source', 'Synthetic, deterministic seed values', 'Contracted customer records under a documented lawful basis'], ['Minimum cohort', 'Rule applied: Karen (8 units) suppressed', 'Enforced in the aggregation job and tested'], ['Identifiers', 'None present in the market dataset', 'Removed or pseudonymised before aggregation; re-identification risk assessed'], ['Rounding', 'Rents to KES 500, growth to 0.1%, days to whole days', 'Documented rounding policy with complementary suppression'], ['Access', 'Private platform role only', 'Server-side role scope, audit logging, MFA for platform staff'], ['Use', 'Illustrative insight; not a valuation', 'Purpose-limited, contractually defined, reviewed by DPO / counsel']].map(function (r) { return '<tr><td><strong>' + r[0] + '</strong></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:19px">Lawful data-governance model before production release</h3><p class="sub">Aligned to the Kenya Data Protection Act, 2019 — not legal advice</p></div></div><ul class="check-list">' +
      ['<strong>Lawful basis and purpose:</strong> document why each data category is processed and obtain any consents or contractual permissions required for secondary aggregated analytics.', '<strong>Data protection impact assessment:</strong> assess re-identification risk, especially in thin markets and small neighbourhoods, before release.', '<strong>Data controller / processor roles:</strong> define who controls the data, who processes it, where aggregation runs and which sub-processors are involved.', '<strong>Retention and deletion:</strong> set retention for source records and aggregates, and ensure deletion or de-identification flows into the market dataset.', '<strong>Access, correction and objection:</strong> provide routes for data subjects and ensure aggregated outputs cannot be used to bypass them.', '<strong>Technical controls:</strong> tenant-scoped source storage, aggregation in an isolated job, minimum cohort enforced in code and tests, no raw-row export from the market environment.', '<strong>Ongoing monitoring:</strong> review cohorts, suppression, unusual queries and model outputs; record a named owner for the market dataset.'].map(function (x) { return '<li>' + RW.icon('shield', 15) + '<span>' + x + '</span></li>'; }).join('') + '</ul></div></div>' +
      '<div class="stack"><div class="card card-pad gold-top"><div class="card-head"><div><h3 style="font-size:17px">Suppression example</h3></div><span class="chip chip-neutral nodot">Cohort rule</span></div><p class="small muted">Karen has a contributing cohort of <strong>8 units</strong>, below the minimum of ' + m.minCohort + '. No rent, days-to-let or vacancy value is shown. Merging it into a broader “Other Nairobi suburbs” band would be considered only if the merged cohort remained meaningful and non-identifying.</p><div class="suppressed-cell" style="display:flex">' + RW.icon('lock', 14) + 'Karen — suppressed (cohort 8, below threshold ' + m.minCohort + ')</div></div>' +
      '<div class="card card-pad"><div class="card-head"><div><h3 style="font-size:17px">Required label</h3></div></div><div class="btn-row"><span class="chip chip-unmatched nodot">Aggregated platform insight</span><span class="chip chip-neutral nodot">Not a valuation</span></div><p class="card-note">Every market screen carries both labels. The view is not a valuation of any property, portfolio or security, and must not be presented as one.</p></div>' +
      '<div class="card card-pad soft"><div class="card-head"><div><h3 style="font-size:17px">Production release gate</h3></div></div><p class="small muted">This private view should not be released on real customer data until a documented data-governance and aggregation policy is approved under the Kenya Data Protection Act, the minimum-cohort rule is enforced in code and tested, and the lawful basis for secondary analytics has been confirmed.</p></div>' +
      (RW.uiState.ctx && RW.uiState.ctx.persona !== 'market' ? '' : '') + '</div></div>';
  };
})();
