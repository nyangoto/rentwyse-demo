/* RentWyse click-through demo — landlord portfolio analytics (David Mwangi) */
(function () {
  'use strict';
  const fmt = RW.fmt, ui = RW.ui, e = fmt.esc;
  const V = (RW.views = RW.views || {});
  const PROPS = ['riverside', 'kileleshwa', 'lavington'];

  const PERF = [
    { id: 'riverside', name: 'Riverside Villas', units: 9, let: 8, roll: 330000, collected: 342000, arrears: 54600, vacancy: 30000, yield: 8.1, daysToLet: 27 },
    { id: 'kileleshwa', name: 'Kileleshwa Suites', units: 7, let: 6, roll: 290000, collected: 274000, arrears: 71800, vacancy: 24000, yield: 7.6, daysToLet: 31 },
    { id: 'lavington', name: 'Lavington Mews', units: 6, let: 5, roll: 200000, collected: 228000, arrears: 59000, vacancy: 18000, yield: 7.5, daysToLet: 24 }
  ];
  const AGEING = [
    { label: 'Current', value: 62400, color: 'var(--forest)' },
    { label: '1–30 days', value: 76500, color: 'var(--gold)' },
    { label: '31–60 days', value: 32500, color: '#b9783a' },
    { label: '60+ days', value: 14000, color: '#b8583f' }
  ];
  const COLLECTIONS = [
    { m: 'Oct 2025', v: 88.2 }, { m: 'Nov 2025', v: 91.4 }, { m: 'Dec 2025', v: 92.8 }, { m: 'Jan 2026', v: 94.1 }, { m: 'Feb 2026', v: 94.6 }
  ];
  const RISKS = [
    { unit: 'kileleshwa-K-03', name: 'Mercy Achieng', exposure: 32500, level: 'High', reasons: ['Paid late in 4 of the last 6 months', '2 broken payment promises', '31–60 days past due'] },
    { unit: 'kileleshwa-K-06', name: 'Samuel Njoroge', exposure: 14000, level: 'High', reasons: ['68 days past due', 'No active payment plan', 'No payment received in February'] },
    { unit: 'riverside-R-07', name: 'Daniel Kilonzo', exposure: 38500, level: 'Medium', reasons: ['Partial payment received on 27 February', 'Late in 3 of the last 6 months'] },
    { unit: 'lavington-L-02', name: 'Beatrice Nyambura', exposure: 26400, level: 'Medium', reasons: ['First late payment in 9 months', 'Notified management of short-term hardship'] },
    { unit: 'riverside-R-03', name: 'Cynthia Waithera', exposure: 0, level: 'Low', reasons: ['2 late payments in the last 6 months', 'Now current — balance cleared on 1 March'] }
  ];

  V.portfolio = function () {
    const st = RW.store.state;
    const forecast = RW.calc.landlordForecast();
    const totalIn = forecast.reduce(function (s, x) { return s + x.expectedIn; }, 0);
    const totalNet = forecast.reduce(function (s, x) { return s + x.net; }, 0);
    const totalArrears = PERF.reduce(function (s, x) { return s + x.arrears; }, 0);
    const maxForecast = Math.max.apply(null, forecast.map(function (x) { return x.expectedIn; }));
    const totalRoll = PERF.reduce(function (s, x) { return s + x.roll; }, 0);
    const totalCollected = PERF.reduce(function (s, x) { return s + x.collected; }, 0);

    const kpis = '<div class="kpi-grid six">' +
      ui.kpi({ label: 'Collection rate', value: '94.6%', sub: '<span class="up">▲ 0.5 pts</span> vs Jan · ' + fmt.kes(totalCollected) + ' collected of ' + fmt.kes(892000) + ' due', info: 'Collected against the amount due for the period. More useful than gross rent because it shows what actually arrived.', icon: 'wallet', tone: 'dark' }) +
      ui.kpi({ label: 'Current arrears', value: fmt.kes(totalArrears), sub: '4 tenant accounts · ageing on the right', info: 'Total outstanding tenant balances across the three properties.', icon: 'alert', tone: 'alert' }) +
      ui.kpi({ label: 'Vacant units', value: '3', sub: 'R-09 · K-04 · L-06 · 19 of 22 let', info: 'Units with no active tenancy today.', icon: 'building' }) +
      ui.kpi({ label: 'Cost of empty units', value: fmt.kes(72000), sub: '<strong>this month</strong> · rent forgone on 3 vacant units', info: 'Rent that would have been collected if vacant units were let at their asking rent.', icon: 'coins' }) +
      ui.kpi({ label: 'Net yield', value: '7.8%', sub: 'Net operating income ÷ illustrative property value', info: 'Illustrative: annualised net operating income after costs and vacancy, divided by the synthetic property value.', icon: 'trend' }) +
      ui.kpi({ label: 'Expected cash · next 3 months', value: 'KES 2.4M', sub: 'Illustrative forecast · net ' + fmt.kesShort(totalNet) + ' after costs & vacancy', info: 'Expected rent and other cash inflows for March–May 2026 before operating costs. See the forecast below.', icon: 'calendar', tone: 'gold' }) +
      '</div>';

    const collectionsCard = '<div class="card card-pad"><div class="card-head"><div><h3>Collections by month</h3><p class="sub">Collected against amount due · last 5 months</p></div><span class="chip chip-synced">94.6% in Feb</span></div>' +
      '<div class="bar-chart" style="height:172px">' + COLLECTIONS.map(function (c, i) {
        const h = Math.round((c.v - 78) * 7.2) + 16;
        return '<div class="bar-col"><span class="bar-val">' + c.v.toFixed(1) + '%</span><div class="bar' + (i === COLLECTIONS.length - 1 ? ' gold' : '') + '" style="height:' + h + 'px"></div><span class="bar-label">' + c.m + '</span></div>';
      }).join('') + '</div>' +
      '<div class="callout info" style="margin-bottom:0">' + RW.icon('info', 17) + '<div><strong>Collection rate is more useful than gross rent alone.</strong> Gross rent roll is ' + fmt.kes(totalRoll) + '/month, but the question is how much actually arrived and how fast.</div></div></div>';

    const ageingCard = '<div class="card card-pad"><div class="card-head"><div><h3>Arrears ageing</h3><p class="sub">How long each shilling has been outstanding</p></div><span class="badge-gold">' + fmt.kes(185400) + ' total</span></div>' +
      '<div class="stacked-bar" style="height:16px;margin-bottom:16px">' + AGEING.map(function (a) { return '<span style="width:' + (a.value / 185400 * 100) + '%;background:' + a.color + '" title="' + a.label + '"></span>'; }).join('') + '</div>' +
      '<div class="hbars">' + AGEING.map(function (a) {
        return '<div class="hbar-row"><span class="hbar-name">' + a.label + '</span><div class="hbar-track"><div class="hbar-fill" style="width:' + Math.round(a.value / 76500 * 100) + '%;background:' + a.color + '"></div></div><span class="hbar-val">' + fmt.kes(a.value) + '<small>' + Math.round(a.value / 185400 * 100) + '% of arrears</small></span></div>';
      }).join('') + '</div>' +
      '<div class="split-note">' + RW.icon('alert', 13) + ' <strong>60+ days:</strong> K-06 · ' + fmt.kes(14000) + ' · no payment plan. <strong>High risk:</strong> K-03 and K-06.</div></div>';

    const perfRows = PERF.map(function (p) {
      return '<tr class="clickable" data-action="open-property" data-id="' + p.id + '" tabindex="0"><td><span class="cell-main">' + e(p.name) + '</span><span class="cell-sub">' + p.units + ' units · ' + p.let + ' let</span></td><td class="num">' + fmt.kes(p.roll) + '</td><td class="num">' + fmt.kes(p.collected) + '</td><td class="num" style="color:var(--rust)">' + fmt.kes(p.arrears) + '</td><td class="num">' + fmt.kes(p.vacancy) + '</td><td class="num"><strong>' + p.yield.toFixed(1) + '%</strong></td><td class="num">' + p.daysToLet + ' days</td><td class="right"><button type="button" class="link-btn" data-action="open-property" data-id="' + p.id + '">Open</button></td></tr>';
    }).join('');
    const perfCard = '<div class="card"><div class="card-head card-pad" style="padding-bottom:8px"><div><h3>Property performance</h3><p class="sub">February 2026 · collected includes prior arrears; days to let is the median for recent lets</p></div><span class="badge-soft">3 properties · 22 units</span></div>' +
      '<div class="table-wrap flush" style="border-radius:0 0 12px 12px;border-bottom:0"><table class="tbl"><thead><tr><th>Property</th><th class="num">Rent roll</th><th class="num">Collected</th><th class="num">Arrears</th><th class="num">Vacancy cost</th><th class="num">Net yield</th><th class="num">Days to re-let</th><th></th></tr></thead><tbody>' + perfRows +
      '<tr class="total-row"><td>Portfolio total</td><td class="num">' + fmt.kes(totalRoll) + '</td><td class="num">' + fmt.kes(totalCollected) + '</td><td class="num">' + fmt.kes(totalArrears) + '</td><td class="num">' + fmt.kes(72000) + '</td><td class="num">7.8%</td><td class="num">27 days</td><td></td></tr></tbody></table></div></div>';

    const riskCard = '<div class="card card-pad gold-top"><div class="card-head"><div><h3>Tenant late-payment risk</h3><p class="sub">Rules-based indicators from payment history</p></div>' + ui.info('These indicators are deterministic and explainable: arrears ageing, payment punctuality over the last 6 months, broken promises and active payment plans. They are not an unexplained AI score and they do not make automatic decisions.', 'How the risk list works') + '</div>' +
      '<div class="list">' + RISKS.map(function (r) {
        const u = RW.calc.unit(r.unit);
        const chipCls = r.level === 'High' ? 'overdue' : r.level === 'Medium' ? 'pending' : 'paid';
        return '<div class="list-item"><div class="list-main"><span class="avatar sm sand">' + e(fmt.initials(r.name)) + '</span><div><b>' + e(r.name) + ' <span class="muted" style="font-weight:400">· ' + e(u ? u.label : '') + '</span></b><p>' + r.reasons.map(e).join(' · ') + '</p></div></div><div class="list-side"><span class="chip chip-' + chipCls + ' nodot">' + r.level + ' risk</span><small>' + (r.exposure ? fmt.kes(r.exposure) + ' exposure' : 'No balance') + '</small></div></div>';
      }).join('') + '</div><p class="card-note">Risk indicators are tied to observable payment behaviour and shown with their reasons. They support a conversation — they do not replace it.</p></div>';

    const vacCard = '<div class="card card-pad"><div class="card-head"><div><h3>Vacancy &amp; re-letting</h3><p class="sub">What each empty unit is costing</p></div><span class="badge-gold">' + fmt.kes(72000) + '/month</span></div>' +
      '<div class="list">' + PERF.map(function (p) {
        const v = RW.calc.vacatedUnitsFor([p.id])[0];
        return v ? '<div class="list-item"><div class="list-main"><span class="list-ic red">' + RW.icon('building', 15) + '</span><div><b>' + e(p.name) + ' · ' + e(v.label) + '</b><p>Vacant ' + v.vacantDays + ' days · asking ' + fmt.kes(v.rent) + '/month · ' + e(v.type) + '</p></div></div><div class="list-side"><span class="chip chip-unmatched nodot">' + v.vacantDays + ' days</span><small>' + fmt.kesShort(v.rent) + '/mo forgone</small></div></div>' : '';
      }).join('') + '</div>' +
      '<div class="split-note"><strong>Median days to re-let:</strong> 27 days across recent lets · target 21 days. Lavington Mews re-lets fastest (24 days); Kileleshwa Suites is slowest (31 days) and carries the highest vacancy cost after Riverside.</div></div>';

    const forecastCard = '<div class="card card-pad"><div class="card-head"><div><h3>Three-month cash-flow forecast</h3><p class="sub">March – May 2026 · expected cash before financing</p></div><span class="chip chip-review nodot">Illustrative forecast</span></div>' +
      '<div class="bar-chart" style="height:118px;margin-bottom:8px">' + forecast.map(function (f, i) {
        const hIn = Math.round(f.expectedIn / maxForecast * 76), hNet = Math.round(f.net / maxForecast * 76);
        return '<div class="bar-col"><div class="bar-group"><div class="bar' + (i === 0 ? ' gold' : '') + '" style="height:' + hIn + 'px" title="Expected cash in"></div><div class="bar soft" style="height:' + hNet + 'px" title="Net after costs"></div></div><span class="bar-label">' + f.m.split(' ')[0] + '</span></div>';
      }).join('') + '</div><div class="legend"><span><i class="gold"></i>Expected cash in</span><span><i class="soft"></i>Net after costs &amp; vacancy</span></div>' +
      '<div class="table-wrap" style="margin-top:10px"><table class="tbl compact"><thead><tr><th>Month</th><th class="num">Expected in</th><th class="num">Costs &amp; vacancy</th><th class="num">Net</th></tr></thead><tbody>' + forecast.map(function (f) {
        return '<tr><td><strong>' + f.m + '</strong></td><td class="num">' + fmt.kes(f.expectedIn) + '</td><td class="num" style="color:var(--rust)">−' + fmt.kes(f.expenses + f.vacancyCost) + '</td><td class="num"><strong>' + fmt.kes(f.net) + '</strong></td></tr>';
      }).join('') + '<tr class="total-row"><td>3-month total</td><td class="num">' + fmt.kes(totalIn) + '</td><td class="num">−' + fmt.kes(forecast.reduce(function (s, f) { return s + f.expenses + f.vacancyCost; }, 0)) + '</td><td class="num">' + fmt.kes(totalNet) + '</td></tr></tbody></table></div>' +
      '<p class="card-note">Illustrative forecast using demo rent roll, assumed collection rates (93–95%), seeded cost patterns and known vacancy re-letting assumptions. Not a prediction or guarantee.</p></div>';

    const simulatorCard = '<div class="card card-pad gold-top" id="simulator"><div class="card-head"><div><h3>Rent-increase impact simulator</h3><p class="sub">Test a rent increase before sending notices</p></div><span class="chip chip-review nodot">Illustrative model</span></div>' +
      '<div class="sim-grid"><div class="sim-controls">' +
      '<div class="field"><div class="flex justify-between items-center"><label for="simIncrease">Proposed increase</label><output class="sim-output" id="simIncreaseOut" for="simIncrease">8%</output></div><input type="range" id="simIncrease" class="unit-slider" min="0" max="25" step="1" value="8" aria-label="Proposed increase percentage"></div>' +
      '<div class="field"><label for="simEffective">Effective month</label><select class="select" id="simEffective"><option value="1">May 2026 (one month notice)</option><option value="2">June 2026 (two months notice)</option><option value="3">July 2026 (three months notice)</option></select></div>' +
      '<div class="field"><div class="flex justify-between items-center"><label for="simVacancy">Vacancy assumption</label><output class="sim-output" id="simVacancyOut" for="simVacancy">8%</output></div><input type="range" id="simVacancy" class="unit-slider" min="0" max="20" step="1" value="8" aria-label="Vacancy assumption percentage"></div>' +
      '<div class="field"><div class="flex justify-between items-center"><label for="simRelet">Expected re-let days</label><output class="sim-output" id="simReletOut" for="simRelet">30 days</output></div><input type="range" id="simRelet" class="unit-slider" min="14" max="90" step="1" value="30" aria-label="Expected re-let days"></div>' +
      '<p class="card-note" style="margin-top:2px">All inputs use the demo portfolio: 19 occupied units, KES 820,000 monthly occupied rent roll. Change any control to refresh the illustrative outputs.</p></div>' +
      '<div class="sim-results" id="simResults" aria-live="polite">' + simulatorResultsHtml(8, 8, 30, 1) + '</div></div></div>';

    function simulatorResultsHtml(inc, vac, relet, notice) {
      const m = RW.calc.rentIncreaseModel(inc, relet, vac, notice);
      return '<div class="sim-kpi"><span class="label">Gross rent change</span><b>' + (m.grossChange >= 0 ? '+' : '') + fmt.kes(m.grossChange) + '</b><small>Per year at full retention · ' + m.increasePct + '% on ' + fmt.kes(m.annualRoll) + '</small></div>' +
        '<div class="sim-kpi"><span class="label">Estimated turnover risk</span><b>' + m.turnoverRisk.toFixed(1) + '%</b><small>≈ ' + m.turnoverUnits.toFixed(1) + ' of 19 units · ' + m.reletDays + ' days to re-let</small></div>' +
        '<div class="sim-kpi"><span class="label">Estimated vacancy cost</span><b>−' + fmt.kes(m.transitionCost) + '</b><small>Lost rent during re-letting + letting costs</small></div>' +
        '<div class="sim-kpi highlight"><span class="label">Net annual impact</span><b>' + (m.netAnnual >= 0 ? '+' : '−') + fmt.kes(Math.abs(m.netAnnual)) + '</b><small>After expected turnover and vacancy cost</small></div>' +
        '<div class="sim-foot"><span>New average rent <strong>' + fmt.kes(m.newAvgRent) + '</strong>/month</span><span>Sensitivity: ±1 pt risk ≈ <strong>' + fmt.kes(m.vacancySensitivity) + '</strong></span></div>' +
        '<p class="card-note">' + RW.icon('info', 13) + ' Illustrative model using demo data, not a market prediction. Turnover risk increases with the size of the increase, slower re-letting and a weaker vacancy market; more notice time reduces it.</p>';
    }
    RW.views._simResultsHtml = simulatorResultsHtml;

    return ui.pageHead({ eyebrow: 'Landlord · David Mwangi', title: 'Portfolio dashboard', sub: '3 properties · 22 units · Riverside Villas, Kileleshwa Suites and Lavington Mews. February 2026 closed; March rent run in progress.', actions: '<a class="btn" href="#/app/landlord/properties">' + RW.icon('building', 15) + 'Properties</a><a class="btn" href="#/app/landlord/statements">' + RW.icon('receipt', 15) + 'Owner statements</a><button type="button" class="btn primary" data-action="scroll-to" data-target="simulator">' + RW.icon('calc', 15) + 'Test a rent increase</button>' }) +
      '<div class="ctx-banner">' + RW.icon('briefcase', 16) + '<span><strong>Landlord view.</strong> You see collection, yield, vacancy and risk across your own properties. Rent runs, reconciliation and tenant records are operated by Mwangaza Property Services.</span></div>' +
      kpis +
      '<div class="grid sidebar"><div>' + collectionsCard + '</div><div>' + ageingCard + '</div></div>' +
      '<div style="margin-top:18px">' + perfCard + '</div>' +
      '<div class="grid sidebar" style="margin-top:18px"><div>' + riskCard + '</div><div class="stack">' + vacCard + '<div class="card card-pad soft"><div class="card-head"><div><h3 style="font-size:16px">What the numbers say</h3></div></div><ul class="check-list"><li>' + RW.icon('check', 15) + '<span><strong>Collection is improving</strong> — 94.6% in February, up from 88.2% in October, even as arrears remain concentrated in two tenants.</span></li><li>' + RW.icon('check', 15) + '<span><strong>Vacancy is the quiet cost</strong> — KES 72,000 this month, with Kileleshwa K-04 empty for 21 days.</span></li><li>' + RW.icon('check', 15) + '<span><strong>K-06 needs a decision</strong> — 68 days past due with no payment plan.</span></li></ul></div></div></div>' +
      '<div class="grid sidebar-left" style="margin-top:18px"><div>' + forecastCard + '</div><div>' + simulatorCard + '</div></div>';
  };
})();
