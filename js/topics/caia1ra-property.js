/* CAIA Level I · Real Assets · Real Estate Equity
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s0 = sp(n0);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizTree(root) {
    const f = frame(root, 'Clinic beside a planned railway station', 'Year 1: land, plans, permits. Then it turns out whether the station will be built. After that, 45 million more would be needed. Interest rate zero; millions.');
    const p = slider(f.ctr, { label: 'Probability of the station', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'First-year cost', min: 2, max: 30, step: 1, value: 12, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Value with the station', min: 40, max: 140, step: 5, value: 95, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Value without the station', min: 0, max: 80, step: 5, value: 25, format: n0 }, upd);
    function upd() {
      const G = g.value - 45, B = b.value - 45, no = p.value * G + (1 - p.value) * B - c.value, up = Math.max(G, 0), dn = Math.max(B, 0), op = p.value * up + (1 - p.value) * dn - c.value, be = up > dn ? (c.value - dn) / (up - dn) : NaN;
      const cd = p.value * g.value + (1 - p.value) * b.value;
      f.plot.innerHTML = table(['Branch', 'Probability', 'Continue', 'Stop', 'Decision'], [['Station is built', p0(p.value), s0(G - c.value), s0(-c.value), G > 0 ? '<b>build</b>' : '<b>stop</b>'], ['No station', p0(1 - p.value), s0(B - c.value), s0(-c.value), B > 0 ? '<b>build</b>' : '<b>stop</b>']]) + bars([['If we had to finish it', no, C2], ['With the right to stop', op, C1], ['Value of the option', op - no, C3]].map(([t, v, k]) => ({ label: t, ...mid(v, 0.9), color: k, text: s1(v) })));
      f.out.innerHTML = `<span><b>${op > 0 ? 'Start it' : op === 0 ? 'Indifferent' : 'Do not start it'}</b></span><span>Value of the project: <b>${s1(op)}</b></span>${be >= 0 && be <= 1 ? `<span>Worth starting above a probability of <b>${p0(be)}</b></span>` : ''}`;
      explain(f.calc, [
        ['Without the option:', T`${F(p.value, 2)}\cdot ${g.value} + ${F(1 - p.value, 2)}\cdot ${b.value} - ${c.value + 45} = ${F(cd - c.value - 45, 1)}`],
        ['Backward induction, last decision first:', T`\max(${g.value} - 45, 0) = ${F(up, 0)},\qquad \max(${b.value} - 45, 0) = ${F(dn, 0)}`],
        ['Value at the start:', T`${F(p.value, 2)}\cdot ${F(up, 0)} + ${F(1 - p.value, 2)}\cdot ${F(dn, 0)} - ${c.value} = ${F(op, 1)}`],
        ['The first-year cost is the price of a call option, the 45 million is its strike price. The larger the uncertainty between the two outcomes, the more the option is worth.', null],
      ]);
    }
    upd();
  }

  const vizMeth = root => caseLab(root, 'Which valuation method fits?', 'Choose the approach best suited to the property.', [
    ['Detached house in a suburb, with dozens of similar sales in the last half year.', 0, '', 'Comparable sales: no rental income is needed.', ['Comparable sales', 'Income approach', 'Cost approach', 'Profit approach']],
    ['Office building with eleven tenants and known contracts.', 1, '', 'Discounting of net operating income.', ['Comparable sales', 'Income approach', 'Cost approach', 'Profit approach']],
    ['A fire station: nobody buys or rents one.', 2, '', 'How much would it cost to build an equivalent one, minus depreciation?', ['Comparable sales', 'Income approach', 'Cost approach', 'Profit approach']],
    ['A theatre whose value depends on the operation of the theatre itself.', 3, '', 'The business is valued rather than the building.', ['Comparable sales', 'Income approach', 'Cost approach', 'Profit approach']],
    ['Price index from pairs of sales of the same buildings.', 0, '', 'Repeat-sales method: the building is unchanged, but only a small sample remains.', ['Repeat-sales', 'Hedonic', 'Appraisal-based']],
    ['Regression of 40,000 sales on area, age, distance, floor.', 1, '', 'Hedonic pricing: the characteristics are priced separately.', ['Repeat-sales', 'Hedonic', 'Appraisal-based']],
  ], ['', '', '']);

  function vizDCF(root) {
    const f = frame(root, 'Income approach, step by step', 'Office building: potential gross income 4.0 million in the first year. Sale at the end of the fifth year on the basis of the sixth-year income. Millions.');
    const v = slider(f.ctr, { label: 'Vacancy loss', min: 0, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Operating expenses / effective income', min: 0.2, max: 0.6, step: 0.01, value: 0.36, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Rent growth', min: -0.03, max: 0.06, step: 0.0025, value: 0.025, format: h2 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.04, max: 0.14, step: 0.0025, value: 0.08, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Cap rate at sale', min: 0.03, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const L = slider(f.ctr, { label: 'Mortgage (million)', min: 0, max: 25, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const N = [1, 2, 3, 4, 5, 6].map(t => 4 * (1 + g.value) ** (t - 1) * (1 - v.value) * (1 - e.value)), S = N[5] / c.value * 0.98, D = [1, 2, 3, 4, 5].map(t => (1 + r.value) ** -t), a = N.slice(0, 5).reduce((s, x, i) => s + x * D[i], 0), b = S * D[4], V = a + b;
      f.plot.innerHTML = table(['Year', 'Gross', 'Effective', 'NOI', 'Present value'], [1, 2, 3, 4, 5].map(t => [t, n2(4 * (1 + g.value) ** (t - 1)), n2(4 * (1 + g.value) ** (t - 1) * (1 - v.value)), n2(N[t - 1]), n2(N[t - 1] * D[t - 1])]).concat([['Sale', '', '', n2(S), n2(b)]]));
      f.out.innerHTML = `<span>Value of the property: <b>${n1(V)}</b></span><span>Implied cap rate: <b>${p2(N[0] / V)}</b></span><span>Equity: <b>${n1(V - L.value)}</b></span><span>Share of the sale in the value: <b>${p0(b / V)}</b></span>`;
      explain(f.calc, [
        ['First-year NOI:', T`4.0\cdot(1 - ${F(v.value, 2)})\cdot(1 - ${F(e.value, 2)}) = ${F(N[0], 2)}`],
        ['Net sale proceeds with 2% selling cost:', T`\frac{${F(N[5], 2)}}{${F(c.value, 4)}}\cdot 0.98 = ${F(S, 2)}`],
        ['Value:', T`${F(a, 2)} + \frac{${F(S, 2)}}{${F(1 + r.value, 4)}^5} = ${F(V, 1)}`],
        ['Equity = property − mortgage:', T`${F(V, 1)} - ${L.value} = ${F(V - L.value, 1)}`],
        ['The larger part of the value usually comes from the assumed sale. Half a point in the cap rate matters more than a year’s rent.', null],
      ]);
    }
    upd();
  }

  function vizRate(root) {
    const f = frame(root, 'Building up the discount rate', 'Riskless rate, liquidity premium and risk premium. The perpetuity value belongs to 1 million of NOI.');
    const a = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Liquidity premium', min: 0, max: 0.04, step: 0.0025, value: 0.01, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Risk premium', min: 0.01, max: 0.1, step: 0.0025, value: 0.0275, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Growth of NOI', min: -0.02, max: 0.008, step: 0.001, value: 0.005, format: h1 }, upd);
    function upd() {
      const s = a.value + b.value + c.value, m = (1 + a.value) * (1 + b.value) * (1 + c.value) - 1, k = m - g.value;
      f.plot.innerHTML = bars([['Riskless', a.value, C1], ['Liquidity', b.value, C4], ['Risk', c.value, C2], ['Cross products', m - s, MUTED], ['Required return', m, C3]].map(([t, v, q]) => ({ label: t, off: 0, w: 100 * v / 0.25, color: q, text: p2(v) })));
      f.out.innerHTML = `<span>Exact: <b>${p2(m)}</b>, by simple addition ${p2(s)}</span><span>Cap rate: <b>${p2(k)}</b></span><span>Value: <b>${n1(1 / k)} million</b></span>`;
      explain(f.calc, [
        ['Multiplicative form:', T`(1 + ${F(a.value, 4)})(1 + ${F(b.value, 4)})(1 + ${F(c.value, 4)}) - 1 = ${P(m, 2)}`],
        ['Cap rate = required return minus growth:', T`${P(m, 2)} - (${P(g.value, 1)}) = ${P(k, 2)}`],
        ['Value:', T`\frac{1}{${F(k, 4)}} = ${F(1 / k, 1)}`],
        ['The cap rate is therefore equal to the expected return only if income does not grow.', null],
      ]);
    }
    upd();
  }

  function vizTax(root) {
    const f = frame(root, 'Before tax or after tax?', 'Property (or bond) of 1,000, with taxable yearly income of 70 and repayment of 1,000. Both methods should give the same value.');
    const t = slider(f.ctr, { label: 'Tax rate', min: 0, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Pre-tax required return', min: 0.03, max: 0.12, step: 0.0025, value: 0.07, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 20, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const pvf = (c, k) => c * (1 - (1 + k) ** -n.value) / k + 1000 * (1 + k) ** -n.value, k = r.value * (1 - t.value), A = pvf(70, r.value), B = pvf(70 * (1 - t.value), k), W = pvf(70 * (1 - t.value), r.value);
      f.plot.innerHTML = bars([['Both before tax', A, C1], ['Both after tax', B, C3], ['Mixed (wrong)', W, C2]].map(([q, v, c]) => ({ label: q, off: 0, w: 100 * v / 1500, color: c, text: n1(v) })));
      f.out.innerHTML = `<span>Error of mixing: <b>${h0(W / A - 1)}</b></span><span>Difference between the two consistent ones: <b>${s1(B - A)}</b></span>`;
      explain(f.calc, [
        ['Before tax: 70 a year at', T`r = ${P(r.value, 2)}\ \Rightarrow\ ${F(A, 1)}`],
        ['After tax:', T`70\cdot(1 - ${F(t.value, 2)}) = ${F(70 * (1 - t.value), 1)}\ \text{at}\ ${P(k, 2)}\ \Rightarrow\ ${F(B, 1)}`],
        ['The two are exactly equal only if the income return equals the required return and every flow except the principal is taxed in the same way. Otherwise the after-tax calculation is the more accurate one. Cash flow and rate must always be of the same kind.', null],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Gearing of a real estate fund', 'Fund with an interest rate of 5% on its debt.');
    const l = slider(f.ctr, { label: 'LTV', min: 0, max: 0.8, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Return of the properties', min: -0.2, max: 0.2, step: 0.01, value: 0.08, format: h0 }, upd);
    function upd() {
      const de = l.value / (1 - l.value), e = r.value + de * (r.value - 0.05), X = linspace(0, 0.8, 60), y = x => r.value + x / (1 - x) * (r.value - 0.05), ys = X.map(y);
      draw(f.plot, { height: 210, x: { domain: [0, 0.8], label: 'LTV', format: p0 }, y: { domain: [Math.min(...ys, 0) - 0.03, Math.max(...ys, 0) + 0.03], label: 'Return on equity', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[l.value, e]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Debt-to-equity: <b>${n2(de)}</b></span><span>Return on equity: <b>${h1(e)}</b></span><span>Fall in value that wipes out equity: <b>${p0(1 - l.value)}</b></span>`;
      explain(f.calc, [
        ['Debt-to-equity:', T`\frac{LTV}{1 - LTV} = \frac{${F(l.value, 2)}}{${F(1 - l.value, 2)}} = ${F(de, 2)}`],
        ['Return on equity:', T`${P(r.value, 0)} + ${F(de, 2)}\cdot(${P(r.value, 0)} - 5\%) = ${P(e, 1)}`],
        ['Leverage helps as long as property earns more than interest; below it, it multiplies the loss.', null],
      ]);
    }
    upd();
  }

  function vizStale(root) {
    const f = frame(root, 'Who pays the price of a stale unit value?', 'Open-end property fund of 100 million, 1 million units. True value has changed, but the appraised unit value still stands at 100.');
    const d = slider(f.ctr, { label: 'True change in value', min: -0.3, max: 0.3, step: 0.01, value: -0.15, format: h0 }, upd);
    const x = slider(f.ctr, { label: 'Share leaving (or newly entering) at 100', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const out = d.value < 0, tv = 100 * (1 + d.value), v = out ? (tv - 100 * x.value) / (1 - x.value) : (tv + 100 * x.value) / (1 + x.value), g = x.value * Math.abs(100 - tv), X = linspace(0, 0.6, 50), y = q => out ? (tv - 100 * q) / (1 - q) : (tv + 100 * q) / (1 + q), ys = X.map(y);
      draw(f.plot, { height: 210, x: { domain: [0, 0.6], label: out ? 'Share of units redeemed' : 'New units / old units', format: p0 }, y: { domain: [Math.min(...ys, tv) - 4, Math.max(...ys, tv, 100) + 4], label: 'True value of the remaining units', format: n0 }, series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: X.map(q => [q, y(q)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>True unit value before: <b>${n1(tv)}</b>, after: <b>${n1(v)}</b></span><span>Transferred to those who ${out ? 'left' : 'entered'}: <b>${n1(g)} million</b></span>`;
      explain(f.calc, [
        [out ? 'Those who leave get 100 instead of ' + n0(tv) + ' each:' : 'Newcomers pay 100 for something worth ' + n0(tv) + ':', T`${F(x.value, 2)}\cdot(${out ? `100 - ${F(tv, 0)}` : `${F(tv, 0)} - 100`}) = ${F(g, 1)}\text{ million}`],
        ['Value of the remaining ones per unit:', out ? T`\frac{${F(tv, 0)} - ${F(100 * x.value, 0)}}{${F(1 - x.value, 2)}} = ${F(v, 1)}` : T`\frac{${F(tv, 0)} + ${F(100 * x.value, 0)}}{${F(1 + x.value, 2)}} = ${F(v, 1)}`],
        ['In a falling market it is therefore rational to run first. This is why funds restrict redemptions, defer them, or apply swing prices.', null],
      ]);
    }
    upd();
  }

  const vizVeh = root => caseLab(root, 'Which vehicle?', 'Match the description to the vehicle.', [
    ['Several pension funds put money into a closed fund; ownership certificates can be negotiated, but are not exchange-traded.', 0, '', 'Commingled real estate fund.', ['Commingled fund (CREF)', 'Syndication', 'Joint venture']],
    ['A developer collects 200 small investors for a single housing project, and is itself the general partner.', 1, '', 'Syndication: typically a limited partnership for one project.', ['Commingled fund (CREF)', 'Syndication', 'Joint venture']],
    ['An insurer with capital and a developer with expertise build a logistics centre together.', 2, '', 'Joint venture of a few parties.', ['Commingled fund (CREF)', 'Syndication', 'Joint venture']],
    ['Units can be redeemed daily from the investment company, with the possibility of deferral.', 0, '', 'Open-end fund, with stale pricing risk.', ['Open-end fund', 'Closed-end fund', 'ETF']],
    ['A fixed number of shares trades on the exchange, 14% below net asset value.', 1, '', 'The discount cannot be arbitraged away through redemption.', ['Open-end fund', 'Closed-end fund', 'ETF']],
    ['It follows an index of property companies, and large participants can create and redeem units.', 2, '', 'Creation and redemption keep the price near net asset value.', ['Open-end fund', 'Closed-end fund', 'ETF']],
  ], ['', '', '']);

  function vizREIT(root) {
    const f = frame(root, 'Share or building?', 'Simulated years of a listed REIT: monthly return = true property return + share market sentiment. Property volatility 10% a year.');
    const b = slider(f.ctr, { label: 'Sensitivity to the share market', min: 0, max: 1.5, step: 0.05, value: 0.7, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the share market', min: 0.08, max: 0.35, step: 0.01, value: 0.16, format: p0 }, upd);
    let seed = 3; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), A = [], B = [], M = [], cum = w => { let c = 100; return [[0, 100], ...w.map((x, i) => [(i + 1) / 12, c *= 1 + x])]; };
      for (let i = 0; i < 120; i++) { const p = 0.005 + 0.1 / Math.sqrt(12) * normal(R), m = v.value / Math.sqrt(12) * normal(R); A.push(p); M.push(m); B.push(p + b.value * m); }
      const a = cum(A), c = cum(B), ys = [...a, ...c].map(q => q[1]), vol = Math.sqrt(0.01 + (b.value * v.value) ** 2), rho = b.value * v.value / vol;
      draw(f.plot, { height: 210, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [Math.min(...ys) * 0.93, Math.max(...ys) * 1.05], label: 'Value', format: n0 }, legend: [{ label: 'properties', color: C4 }, { label: 'REIT share', color: C1 }], series: [{ type: 'line', data: a, color: C4, width: 2.5 }, { type: 'line', data: c, color: C1, width: 2.5 }] });
      f.out.innerHTML = `<span>Volatility: properties 10%, REIT <b>${p0(vol)}</b></span><span>Correlation of the REIT with the share market: <b>${n2(rho)}</b></span>`;
      explain(f.calc, [
        ['Volatility of the REIT:', T`\sqrt{0.10^2 + (${F(b.value, 2)}\cdot ${F(v.value, 2)})^2} = ${P(vol, 0)}`],
        ['Correlation with shares:', T`\frac{${F(b.value, 2)}\cdot ${F(v.value, 2)}}{${F(vol, 3)}} = ${F(rho, 2)}`],
        ['In this model the additional fluctuation is mere sentiment. According to the opposite view, sentiment does not exist, and it is the appraisal that hides the true risk. The data do not settle the debate.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1ra/property', level: 'C1',
    kicker: 'CAIA Level I · Real Assets',
    title: 'Real Estate Equity',
    lead: 'What is a building worth if there is no second one like it? And one that has not even been built yet? We value development as a chain of options, standing buildings from their rents, and then compare the vehicles from the joint venture to the listed REIT.',
    tex: T`V = \frac{\htmlClass{c-beta}{NOI}}{\htmlClass{c-prem}{\text{cap rate}}}`,
    legend: [['c-beta', 'net operating income'], ['c-prem', 'required return minus growth']],
    story: [
      ['pr-dev', '<circle cx="16" cy="32" r="7" fill="currentColor"/><path d="M22 30 L52 16 M22 34 L52 48 M60 14 L92 6 M60 18 L92 26 M60 46 L92 40 M60 50 L92 58" stroke="currentColor" stroke-width="3"/><circle cx="56" cy="16" r="6" fill="var(--hero-accent)"/><circle cx="56" cy="48" r="6" fill="var(--hero-accent)"/>', 'Development', 'Decision tree, options'],
      ['pr-val', '<path d="M20 58 V20 L60 6 L100 20 V58 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M36 30 H48 M72 30 H84 M36 44 H48 M72 44 H84" stroke="var(--hero-accent)" stroke-width="6"/>', 'Valuation approaches', 'Sales, cost, profit, indices'],
      ['pr-inc', '<rect x="12" y="38" width="14" height="20" fill="currentColor"/><rect x="34" y="34" width="14" height="24" fill="currentColor"/><rect x="56" y="30" width="14" height="28" fill="currentColor"/><rect x="84" y="8" width="22" height="50" fill="var(--hero-accent)"/>', 'Income approach', 'NOI, discount rate, tax'],
      ['pr-veh', '<path d="M12 20 H50 V52 H12 Z M70 20 H108 V52 H70 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M50 36 H70" stroke="var(--hero-accent)" stroke-width="6"/>', 'Vehicles', 'Private funds to REITs'],
    ],
    secs: [
      ['pr-theory', 'Theory', 'Theory: a residual claim with an option in it', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Residual claim</b><p>What remains after the mortgage.</p></div>
<div><b>Real option</b><p>Option on a real asset, for example the right to stop building.</p></div>
<div><b>Backward induction</b><p>Solving a decision tree from the end to the beginning.</p></div>
<div><b>NOI</b><p>Rent minus vacancy and operating expenses, before financing.</p></div>
<div><b>Cap rate</b><p>NOI divided by value.</p></div>
<div><b>Appraisal</b><p>Formal opinion of value.</p></div>
<div><b>Hedonic method</b><p>Regression of prices on the characteristics of buildings.</p></div>
<div><b>Stale pricing</b><p>A price based on past information.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Valuation by rent is ancient: in the seventeenth century, <b>William Petty</b> considered land worth about twenty-one years’ rent, because so long do “a man of fifty, one of twenty-eight, and one of seven years of age” live together. This “years’ purchase” is the reciprocal of a cap rate of about 4.8%. In the 1960s, <b>Bailey, Muth and Nourse</b> made an index from repeat sales, later developed by <b>Karl Case and Robert Shiller</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Whoever buys a building buys future rents; whoever begins a development buys a <i>right</i> to continue. If in the first year it turns out that nobody will come, they can close the gate. <b>That is why a development is worth more than the average of its outcomes, if we keep the possibility of stopping; and less, if we do not dare to use it.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The project can really be stopped.</b> Contracts, prestige and sunk costs often drive developers onwards.</p>
<p><b>2. Net operating income is “normalised”.</b> A year with exceptional vacancy or a one-time fee misleads.</p>
<p><b>3. The cap rate of comparable properties is suitable.</b> Quality, location and tenants must be similar.</p>
<p><b>4. Appraisal is timely.</b> If not, entry and exit at net asset value redistribute wealth.</p>
</div>`],
      ['pr-dev', 'Development', 'Development as a chain of real options', T`
<viz tree>
<p>Every stage of a development is a <b>call option</b>: with the feasibility study we buy the right to buy the land, with the land the right to build, with the building the right to operate. In a decision tree there are two kinds of nodes:</p>
<ul><li><b>decision node:</b> we choose the better branch (max),</li><li><b>information node:</b> we take the probability-weighted average.</li></ul>
<p>We go through it by <b>backward induction</b>, from the last decision to the first. Whoever forgets the option undervalues the project: something that seems to have zero net present value may be worth millions.</p>
<p>This is a direct continuation of <a href="#/caia1ra/natural">undeveloped land as an option</a>.</p>`],
      ['pr-val', 'Approaches', 'Valuation approaches and indices', T`
<viz meth>
<table class="t"><tr><th>Approach</th><th>Basic idea</th><th>Weakness</th></tr>
<tr><td><b>Comparable sales</b></td><td>price per square metre of similar buildings, with adjustments</td><td>subjective; few transactions</td></tr>
<tr><td><b>Income</b></td><td>present value of NOI</td><td>assumptions on growth and discount rate</td></tr>
<tr><td>Cost</td><td>land + rebuilding − depreciation</td><td>ignores demand</td></tr>
<tr><td>Profit</td><td>value of the business operated in it</td><td>only where property and business cannot be separated</td></tr>
<tr><td>Transaction-based</td><td>repeat-sales or hedonic regression</td><td>needs large samples; sold buildings are not representative</td></tr></table>
<p>The first two are the main ones. Institutions concentrate on private commercial property because it is mostly privately owned, because homes belong mostly to their occupiers, and because its valuation also drives the credit risk of commercial mortgages.</p>
<h3>Appraisal or transaction?</h3>
<p><b>For appraisal:</b> no small-sample problem; every building can be valued often. <b>Against:</b> subjective and backward-looking; stale; smoothed (understated volatility); depends on comparable data.</p>
<p>The <b>NCREIF Property Index</b> (NPI) is appraisal-based, quarterly, unleveraged, before fees and taxes: it is calculated as if every property were bought at the beginning of the quarter and sold at its end. Return = NOI return + capital return (without the effect of capital expenditure). Most buildings, however, are fully appraised only yearly or more rarely.</p>`],
      ['pr-inc', 'Income', 'The income approach', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Investment value</span>$$\footnotesize IV = \sum_{t=1}^{T}\frac{E(NOI_t)}{(1+r)^t} + \frac{NSP}{(1+r)^T}$$</div><div class="fcard"><span class="flabel">Required return</span>$$\footnotesize \begin{aligned} 1 + r ={}& (1+R_f)(1+RP_L)\\ &\cdot(1+RP_R)\end{aligned}$$</div><div class="fcard"><span class="flabel">Cap rate</span>$$\text{cap rate} = \frac{NOI}{\text{value}}$$</div></div>
<viz dcf>
<p><b>Path of the income:</b> potential gross income → minus vacancy loss = effective gross income → minus operating expenses (fixed: insurance, property tax; variable: cleaning, energy, repairs) = NOI. Interest and depreciation are not operating expenses.</p>
<viz rate>
<h3>Taxes</h3>
<viz tax>
<p>Two consistent ways: pre-tax cash flow with pre-tax rate, or after-tax with after-tax. Institutions mostly use the first because they do not pay tax. In reality depreciation postpones tax, and the capital gain is taxed at sale, which only the after-tax method can handle well.</p>`],
      ['pr-veh', 'Vehicles', 'Ways of investing', T`
<viz veh>
<deal map>
<h3>Private equity real estate funds</h3>
<p>Limited partnerships with a life of 7–10 years: 1–2% management fee, about 20% performance fee above a hurdle, 5–10% own capital of the general partner. For: access, expertise, diversification. Against: no control, no liquid exit, uncertain reported returns.</p>
<viz lev>
<h3>Open-end, closed-end and derivatives</h3>
<viz stale>
<p><b>Closed-end funds</b> do not have to redeem, so they can hold illiquid and leveraged portfolios, but often trade at a discount. <b>Derivatives on real estate indices</b> would make hedging possible, but basis risk is large, as every building is different; for the same reason, the seller of the derivative cannot hedge itself with the underlying.</p>
<h3>Equity REITs</h3>
<viz reit>
<p>Returns of REITs are strongly correlated with similarly sized shares. Is it because of the common economy, or because of the common marketplace? There is no agreement. The dividend yield of private REITs is somewhat higher than that of listed ones: this suggests that a listed REIT gives <b>hardly any illiquidity premium</b>, as competition has already priced it into the buildings.</p>
<p><b>History (2000–2018, monthly):</b> volatility well above that of global shares, moderate Sharpe ratio, negative skewness, fat tails, and a drawdown of almost 70%.</p>
<p>More: <a href="#/cfa2alt/realestate">Real Estate Investments</a> and <a href="#/cfa2alt/reits">Publicly Traded Real Estate Securities</a>.</p>`],
      ['pr-prac', 'In practice', 'How is it done in practice? Buying a logistics centre', T`
<ol class="steps">
<li><b>Offer</b><span class="who">seller’s agent</span><p>42 million, NOI 2.6 million: cap rate 6.2%.</p></li>
<li><b>Rent roll</b><span class="who">analyst</span><p>Three tenants; the largest (55%) may leave in two years.</p></li>
<li><b>Normalised income</b><p>5% vacancy and yearly roof reserve deducted: 2.35 million.</p></li>
<li><b>Market</b><p>Similar centres with long contracts trade at 5.75%, with short ones at 6.5%.</p></li>
<li><b>Value</b><p>2.35 / 6.5% = 36.2 million; with cash flows, including the probability of leaving: 37.4 million.</p></li>
<li><b>Negotiation</b><span class="who">fund manager</span><p>38 million, on condition that the largest tenant extends by five years before closing.</p></li>
<li><b>Technical, legal, environmental check</b><span class="who">experts</span><p>Drainage must be renewed: 0.4 million off the price.</p></li>
<li><b>Financing and reporting</b><p>55% mortgage; independent appraisal every year, by a new firm every third year.</p></li>
</ol>`],
    ],
    deals: {
      map: { w: 740, h: 250, aria: 'Ways of access to real estate', nodes: { P: { x: 370, y: 50, label: 'Buildings', sub: 'illiquid, unique', kind: 'mkt', w: 150 }, A: { x: 120, y: 175, label: 'Private funds', sub: 'CREF, syndicate, joint venture', kind: 'bank', w: 210 }, B: { x: 370, y: 175, label: 'Open-end fund', sub: 'redeemable at NAV', kind: 'bank', w: 170 }, C: { x: 620, y: 175, label: 'Exchange-traded', sub: 'REIT, closed-end fund, ETF', kind: 'me', w: 200 } }, edges: [{ from: 'P', to: 'A', label: 'years', color: 'c4' }, { from: 'P', to: 'B', label: 'daily, until it lasts', color: 'c2' }, { from: 'P', to: 'C', label: 'at once', color: 'c1' }], caption: 'The buildings are equally illiquid behind all three. The difference is who bears the consequences: investors who wait, investors who remain, or the market price.' },
    },
    viz: { tree: vizTree, meth: vizMeth, dcf: vizDCF, rate: vizRate, tax: vizTax, lev: vizLev, stale: vizStale, veh: vizVeh, reit: vizREIT },
    qa: [
      ['Why does simple net present value undervalue a real estate development? How does backward induction help?', 'It takes the average of outcomes as if every stage had to be carried out, although after bad news the project can be abandoned. The expenditure of each stage is the price of a call option on the next. Backward induction starts from the last decisions, takes the better alternative at decision nodes and probability-weighted values at information nodes, and thus includes the value of flexibility.', ['abandonment', 'chain of calls', 'decision and information nodes']],
      ['Compare the comparable sales approach with the income approach. When is each suitable?', 'Comparable sales start from recent prices of similar properties and adjust for differences; suitable where there are many transactions and no rental income, such as homes. The income approach discounts expected net operating income and sale proceeds; suitable for income-producing commercial property. The first is limited by scarce and subjective comparisons, the second by assumptions about growth, vacancy and rates.', ['prices vs cash flows', 'homes', 'commercial property']],
      ['What are the advantages and disadvantages of appraisal-based indices?', 'Advantages: there is no small sample, and every property can be valued regularly, even without a sale. Disadvantages: subjectivity and a backward look; appraisals are less frequent than index publication, so values are stale; the series is smoothed and understates volatility; and quality depends on the available comparable data.', ['no small sample', 'stale', 'smoothed', 'subjective']],
      ['How does stale pricing transfer wealth among the investors of an open-end property fund?', 'If true values have fallen but the published net asset value has not yet, those who redeem get too much, at the expense of those remaining. In a rising market newcomers buy too cheaply and dilute the old ones. This encourages a run in a falling market, so funds use restrictions, deferral and swing pricing.', ['exit too expensive', 'entry too cheap', 'run']],
      ['Two explanations are given for the high volatility of listed REITs. What are they?', 'According to one, REIT prices take over the sentiment and liquidity shocks of the share market, so they exaggerate the risk of buildings. According to the other, efficient market prices show true risk, while appraisals conceal it by smoothing. The answer matters for allocation: with the second, private real estate is much riskier than its reported data.', ['market sentiment', 'smoothed appraisals', 'allocation']],
    ],
    probs: [
      ['Decision tree', 'First-year cost 8 million, then 32 million more. With a permit for the metro line (60%) the building is worth 55 million, without it 20 million. Interest zero. Value without and with the option to abandon?', [
        ['Without the option', T`$$0.6\cdot 55 + 0.4\cdot 20 - 40 = 1$$`],
        ['Second-stage decision', T`$$\max(55 - 32, 0) = 23,\quad \max(20 - 32, 0) = 0$$`],
        ['With the option', T`$$0.6\cdot 23 + 0.4\cdot 0 - 8 = 5.8$$`],
        ['Break-even probability', T`$$8/23 = 34.8\%$$`]]],
      ['Income approach', 'Potential gross income 2 million, vacancy 10%, operating expenses 0.7 million in the first year; NOI grows by 3%. Sale at the end of year 3 with net proceeds of 17 million. Required return 9%. Value?', [
        ['NOI', T`$$1.8 - 0.7 = 1.1;\quad 1.133;\quad 1.167$$`],
        ['Discounted', T`$$\frac{1.1}{1.09} + \frac{1.133}{1.09^2} + \frac{1.167 + 17}{1.09^3}$$`],
        ['Value', T`$$1.009 + 0.954 + 14.028 = 15.99\text{ million}$$`]]],
      ['Required return and cap rate', 'Riskless rate 3%, liquidity premium 1.5%, risk premium 3%. Exact required return? Cap rate and value with NOI of 1.2 million growing 1% a year?', [
        ['Required return', T`$$1.03\cdot 1.015\cdot 1.03 - 1 = 7.68\%$$`],
        ['Cap rate', T`$$7.68\% - 1\% = 6.68\%$$`],
        ['Value', T`$$1.2/0.0668 = 17.96\text{ million}$$`]]],
      ['Gearing', 'A fund has 240 million of property and 150 million of debt. LTV, debt-to-equity? If the value of the properties falls by 20%, what will LTV be?', [
        ['LTV', T`$$150/240 = 62.5\%$$`],
        ['Debt-to-equity', T`$$150/90 = 1.67$$`],
        ['After the fall', T`$$150/192 = 78\%,\qquad \text{equity } 90 \to 42\ (-53\%)$$`]]],
      ['Stale price', 'True value of a fund has risen from 100 to 112 per unit, but the published value is still 100. New investors buy units equal to 25% of the old ones. How much do the old ones lose per unit?', [
        ['New value per unit', T`$$\frac{112 + 0.25\cdot 100}{1.25} = 109.6$$`],
        ['Loss of the old ones', T`$$112 - 109.6 = 2.4$$`],
        ['Gain of the new ones', T`$$109.6 - 100 = 9.6\ \text{per unit}$$`]]],
    ],
    mcq: [
      ['At which node of a decision tree do we take a probability-weighted average?', ['information node', 'decision node', 'final node', 'at every node'], 0, 'There, chance decides, so results are weighted by probabilities. At a decision node the best branch is chosen.'],
      ['Second-stage cost 30; value 50 or 10, with equal probability; first-stage cost 5; interest zero. Value with the option to abandon:', ['5', '−5', '10', '0'], 0, '0.5 · 20 − 5.'],
      ['Most suitable for valuing a single-family home:', ['comparable sales', 'income approach', 'profit approach', 'NCREIF index'], 0, 'There are many similar sales, and hardly anyone buys a house because of its rental income.'],
      ['NOI 900,000, cap rates of similar buildings 6%. Value:', ['15 million', '5.4 million', '54 million', '1.5 million'], 0, 'Value = NOI/cap rate = 0.9/0.06 = 15 million.'],
      ['Which one is not deducted in computing net operating income?', ['mortgage interest', 'property insurance', 'vacancy loss', 'maintenance'], 0, 'NOI describes the building, irrespective of how it is financed. Interest is deducted only afterwards.'],
      ['If the required return is 8% and NOI grows forever by 2%, the cap rate is:', ['6%', '10%', '8%', '2%'], 0, 'Cap rate = required return − growth = 8% − 2%.'],
      ['The hedonic method:', ['estimates by regression how much each characteristic is worth', 'uses only buildings sold twice', 'relies on appraisers', 'applies only to REITs'], 0, 'It breaks down the price into size, location, age and so on. Buildings sold twice are needed for the repeat-sales method.'],
      ['The NCREIF Property Index is:', ['appraisal-based and unleveraged', 'transaction-based and leveraged', 'based on REIT prices', 'computed after fees and taxes'], 0, 'It uses quarterly appraisals and shows properties as if they were owned without debt.'],
      ['LTV is 75%. Debt-to-equity:', ['3.0', '0.75', '1.33', '4.0'], 0, '75 of debt for 25 of equity: 75/25 = 3.'],
      ['In a falling market, with a stale net asset value of an open-end fund, wealth moves:', ['from remaining to redeeming investors', 'from redeeming to remaining investors', 'from the fund to the appraiser', 'nowhere'], 0, 'Whoever leaves is paid at the old, too high value. The missing amount is borne by the others.'],
      ['Which vehicle does not have to satisfy redemptions, and can trade far from its net asset value?', ['closed-end fund', 'open-end fund', 'ETF', 'none of them'], 0, 'Investors sell their shares to others. In an ETF, creation and redemption keep the price near net asset value.'],
      ['Slightly higher dividend yields of private REITs compared with listed ones suggest that:', ['listed REITs offer little illiquidity premium', 'listed REITs are riskier', 'private REITs have no fees', 'appraisals overstate volatility'], 0, 'Investors want compensation for not being able to sell daily. In this comparison it amounts to only a small difference.'],
    ],
    sum: {
      formulas: [['value from cap rate', T`$NOI/\text{cap rate}$`, ''], ['cap rate', T`$r - g$`, 'with constant growth'], ['investment value', T`$\sum\frac{E(NOI_t)}{(1+r)^t} + \frac{NSP}{(1+r)^T}$`, ''], ['required return', T`$(1+R_f)(1+RP_L)(1+RP_R) - 1$`, 'approximately the sum'], ['gearing', T`$D/E = LTV/(1 - LTV)$`, '']],
      mistakes: [['Project value = average of outcomes.', 'The right to stop is missing.'], ['Interest deducted from NOI.', 'Financing comes later.'], ['Pre-tax cash flow with after-tax rate.', 'Be consistent.'], ['NAV = true value.', 'It may be months old.']],
      terms: [['syndicator', 'organiser of a syndication, often the general partner'], ['net sale proceeds', 'selling price minus costs'], ['effective gross income', 'potential income minus vacancy'], ['pro forma', 'projected statement'], ['swing pricing', 'adjusting the unit price to the cost of flows'], ['basis risk', 'the hedge does not move with the asset']],
      goals: [['Development as real options', '<a href="#pr-dev">Part 1</a>, T1, P1'], ['Valuation approaches, indices', '<a href="#pr-val">Part 2</a>, T2–T3'], ['Income approach', '<a href="#pr-inc">Part 3</a>, P2–P3'], ['Vehicles, REITs', '<a href="#pr-veh">Part 4</a>, T4–T5, P4–P5']],
      note: 'Core reading of CAIA Level I. Previous: <a href="#/caia1ra/mortgages">Real Estate Assets and Debt</a>. Next: <a href="#/caia1ra/infra">Infrastructure and Infrastructure Debt</a>.',
    },
    defs: { V: ['Value of the property', ''], NOI: ['Net operating income', ''], ENOI: ['Expected net operating income of year t', ''], IV: ['Investment value', ''], r: ['Required return', ''], T: ['Year of sale', ''], NSP: ['Net sale proceeds', ''], Rf: ['Riskless rate', ''], RL: ['Liquidity premium', ''], RR: ['Risk premium', ''], g: ['Growth of income', ''], DE: ['Debt-to-equity ratio', ''], LTV: ['Loan-to-value', ''], t: ['Year', ''] },
    symbols: [['V', 'V'], ['NOI', 'NOI'], ['E(NOI_t)', 'ENOI'], ['IV', 'IV'], ['r', 'r'], ['T', 'T'], ['NSP', 'NSP'], ['R_f', 'Rf'], ['RP_L', 'RL'], ['RP_R', 'RR'], ['g', 'g'], ['D/E', 'DE'], ['LTV', 'LTV'], ['t', 't']],
    terms: [['Repeat-sales', 'repeat-sales', 'Index from pairs of sales of the same buildings.'], ['sunk costs', 'Already spent, cannot be recovered.'], ['hurdle', 'Minimum return above which a performance fee is due.'], ['NAV', 'Net asset value.'], ['Rent roll', 'rent roll', 'List of tenants, rents and expiries.'], ['REIT', 'Real estate investment trust.'], ['drawdown', 'Fall from the previous peak.']],
  });
})();
