/* CFA Level II · Alternative Investments · Real Estate Investments
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizNoi(root) {
    const f = frame(root, 'From rent to value', 'Office building, rent if everything were let: 10 million a year. In millions.');
    const v = slider(f.ctr, { label: 'Vacancy and unpaid rent', min: 0, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    const o = slider(f.ctr, { label: 'Operating expenses', min: 1, max: 6, step: 0.1, value: 3.4, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Capitalization rate', min: 0.035, max: 0.1, step: 0.0025, value: 0.06, format: p2 }, upd);
    function upd() {
      const l = 10 * v.value, N = Math.max(0, 10.4 - l - o.value), V = N / c.value, V2 = N / (c.value + 0.01);
      f.plot.innerHTML = bars([{ label: 'Potential rent + other income', w: 100, color: MUTED, text: '10.40' }, { label: 'Vacancy, bad debt', off: (10.4 - l) / 10.4 * 100, w: l / 10.4 * 100, color: C2, text: '−' + n2(l) }, { label: 'Operating expenses', off: N / 10.4 * 100, w: Math.min(o.value, 10.4 - l) / 10.4 * 100, color: C4, text: '−' + n2(o.value) }, { label: 'NOI', w: N / 10.4 * 100, color: C3, text: n2(N) }]);
      f.out.innerHTML = `<span>NOI: <b>${n2(N)} million</b></span><span>Value: <b>${n1(V)} million</b></span><span>If the cap rate rises by one point: <b>${n1(V2)}</b> (${p1(V2 / V - 1)})</span>`;
      explain(f.calc, [
        ['Net operating income. Other income (parking) is 0.4.', T`NOI = 10 + 0.4 - ${F(l, 2)} - ${F(o.value, 1)} = ${F(N, 2)}`],
        ['Loan interest, income tax and depreciation are not subtracted: these belong to the owner, not to the building.', null],
        ['Direct capitalization:', T`V = \frac{NOI_1}{\text{cap rate}} = \frac{${F(N, 2)}}{${P(c.value, 2)}} = ${F(V, 1)}`],
      ]);
    }
    upd();
  }

  function vizDcf(root) {
    const f = frame(root, 'Discounted cash flow with terminal value', 'First year NOI 6.0 million. At the end of the holding period the building is sold.');
    const g = slider(f.ctr, { label: 'Growth of NOI', min: -0.02, max: 0.06, step: 0.005, value: 0.025, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.05, max: 0.13, step: 0.0025, value: 0.085, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Terminal cap rate', min: 0.04, max: 0.1, step: 0.0025, value: 0.065, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Holding period, years', min: 3, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const N = i => 6 * (1 + g.value) ** (i - 1), X = linspace(1, n.value, n.value - 1), pv = X.map(i => N(i) / (1 + r.value) ** i), a = pv.reduce((x, y) => x + y, 0), TV = N(n.value + 1) / t.value, b = TV / (1 + r.value) ** n.value, V = a + b;
      f.plot.innerHTML = table(['Year', ...X.map(n0), 'sale'], [['Cash flow', ...X.map(i => n2(N(i))), n1(TV)], ['Present value', ...pv.map(n2), n1(b)]]);
      f.out.innerHTML = `<span>Value: <b>${n1(V)} million</b></span><span>Of this from the sale: <b>${p0(b / V)}</b></span><span>Going-in cap rate: <b>${p2(6 / V)}</b></span>`;
      explain(f.calc, [
        [`Sale price at the end of year ${n.value}: the buyer pays for NOI of the following year.`, T`\frac{NOI_{${n.value + 1}}}{\text{terminal cap rate}} = \frac{${F(N(n.value + 1), 3)}}{${P(t.value, 2)}} = ${F(TV, 1)}`],
        ['Its present value:', T`\frac{${F(TV, 1)}}{(1 + ${P(r.value, 2)})^{${n.value}}} = ${F(b, 1)}`],
        ['Plus the present value of the NOI of the holding period:', T`${F(a, 1)} + ${F(b, 1)} = ${F(V, 1)}`],
        ['The terminal cap rate is usually somewhat higher than today’s: the building will be older, and growth less certain.', null],
      ]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'Cost approach: what would it cost to build it again?', 'Private clinic. Land 9 million. Economic life 50 years. In millions.');
    const c = slider(f.ctr, { label: 'Replacement cost, new', min: 20, max: 80, step: 1, value: 46, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Effective age', min: 0, max: 50, step: 1, value: 12, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Functional obsolescence', min: 0, max: 10, step: 0.5, value: 2.5, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'External (locational) obsolescence', min: 0, max: 10, step: 0.5, value: 1.5, format: n1 }, upd);
    function upd() {
      const cur = 0.8, d = (c.value - cur) * a.value / 50, B = Math.max(0, c.value - cur - d - k.value - x.value), V = B + 9, M = c.value;
      f.plot.innerHTML = bars([{ label: 'Replacement cost', w: 100, color: MUTED, text: n1(c.value) }, { label: 'Curable deterioration', w: cur / M * 100, color: C2, text: '−0.8' }, { label: 'Age', w: d / M * 100, color: C2, text: '−' + n2(d) }, { label: 'Functional', w: k.value / M * 100, color: C4, text: '−' + n1(k.value) }, { label: 'External', w: x.value / M * 100, color: C4, text: '−' + n1(x.value) }, { label: 'Building today', w: B / M * 100, color: C1, text: n2(B) }, { label: 'Building + land', w: Math.min(100, V / M * 100), color: C3, text: n2(V) }]);
      f.out.innerHTML = `<span>Value: <b>${n2(V)} million</b></span>`;
      explain(f.calc, [
        ['Curable deterioration (a leaking roof): cost of the repair, 0.8.', null],
        ['Incurable deterioration by age, on what remains:', T`(${c.value} - 0.8)\cdot\frac{${a.value}}{50} = ${F(d, 2)}`],
        ['Functional: outdated layout. External: something outside the plot, for example noise of a new road.', null],
        ['Value:', T`${c.value} - 0.8 - ${F(d, 2)} - ${F(k.value, 1)} - ${F(x.value, 1)} + 9 = ${F(V, 2)}`],
      ]);
    }
    upd();
  }

  function vizComp(root) {
    const f = frame(root, 'Sales comparison: adjust the others to ours', 'Our warehouse: 12,000 m², 10 years old, average location, good condition.');
    const l = slider(f.ctr, { label: 'Adjustment for location', min: 0, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Adjustment per year of age', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Market change per month', min: -0.02, max: 0.02, step: 0.0025, value: 0.005, format: p2 }, upd);
    function upd() {
      const C = [['A', 1250, 'better', -1, 6, 4], ['B', 980, 'worse', 1, 14, 9], ['C', 1120, 'average', 0, 10, 14]].map(x => { const p = x[3] * l.value, q = (x[4] - 10) * a.value, t = x[5] * m.value; return [...x, p, q, t, x[1] * (1 + p + q + t)]; }), av = C.reduce((s, x) => s + x[9], 0) / 3;
      f.plot.innerHTML = table(['Sale', 'Price per m²', 'Location', 'Age', 'Months ago', 'Adjustments', 'Adjusted'], C.map(x => [x[0], n0(x[1]), x[2], x[4], x[5], [x[6], x[7], x[8]].map(z => (z >= 0 ? '+' : '−') + p1(Math.abs(z))).join(' '), `<b>${n0(x[9])}</b>`]));
      f.out.innerHTML = `<span>Average: <b>${n0(av)}</b> per m²</span><span>Our warehouse: <b>${n2(av * 12000 / 1e6)} million</b></span>`;
      explain(f.calc, [
        ['Rule: always adjust the comparable, never our own. If the comparable is better than ours, its price goes down.', null],
        ['Sale A: better location, 4 years younger, 4 months ago:', T`1\,250\cdot(1 ${C[0][6] > 0 ? '+' : '-'} ${P(Math.abs(C[0][6]), 0)} - ${P(4 * a.value, 1)} ${m.value < 0 ? '-' : '+'} ${P(Math.abs(C[0][8]), 1)}) = ${F(C[0][9], 0)}`],
        ['Average times area:', T`${F(av, 0)}\cdot 12\,000 = ${F(av * 12000, 0)}`],
      ]);
    }
    upd();
  }

  function vizDebt(root) {
    const f = frame(root, 'The view of the bank and of the owner', 'Building worth 80 million, NOI 5.2 million. Interest-only loan.');
    const l = slider(f.ctr, { label: 'Loan to value', min: 0, max: 0.85, step: 0.05, value: 0.6, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Interest rate of the loan', min: 0.02, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'NOI', min: 3, max: 7, step: 0.1, value: 5.2, format: n1 }, upd);
    function upd() {
      const L = 80 * l.value, D = L * i.value, e = (n.value - D) / (80 - L), ds = D > 0 ? n.value / D : Infinity, X = linspace(0, 0.85, 18), g = x => (n.value - 80 * x * i.value) / (80 - 80 * x);
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, 0.85], label: 'Loan to value', format: p0 }, y: { domain: [-0.1, 0.25], label: 'Cash return on equity', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, Math.max(-0.1, Math.min(0.25, g(x)))]), color: C1, width: 3 }, { type: 'points', data: [[l.value, Math.max(-0.1, Math.min(0.25, e))]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>DSCR: <b>${D > 0 ? n2(ds) : 'no debt'}</b></span><span>Equity dividend rate: <b>${p2(e)}</b></span><span>${ds < 1 ? 'NOI does not cover the debt service' : ds < 1.25 ? 'Most banks would refuse' : 'Acceptable for most banks'}</span>`;
      explain(f.calc, [
        ['Loan and yearly debt service:', T`L = ${P(l.value, 0)}\cdot 80 = ${F(L, 1)},\qquad ${F(L, 1)}\cdot ${P(i.value, 2)} = ${F(D, 2)}`],
        ['Debt service coverage:', D > 0 ? T`DSCR = \frac{${F(n.value, 1)}}{${F(D, 2)}} = ${F(ds, 2)}` : null],
        ['Cash return of the owner (equity dividend rate):', T`\frac{${F(n.value, 1)} - ${F(D, 2)}}{80 - ${F(L, 1)}} = ${P(e, 2)}`],
        [n.value / 80 > i.value ? 'NOI brings more in proportion to value than the loan costs: leverage raises the return, and the risk.' : 'The loan costs more than the building brings: every additional euro of debt lowers the return.', null],
      ]);
    }
    upd();
  }

  const vizType = root => caseLab(root, 'Which property type is affected?', 'Read the news. Which type feels it most?', [
    ['Companies let their employees work from home three days a week.', 0, '', 'Office: demand follows office employment and the space needed per person.'],
    ['Online orders grow by 20%, customers expect delivery the next day.', 1, '', 'Industrial and warehouse, near cities and motorways.'],
    ['Consumers save, and clothing chains close shops.', 2, '', 'Retail. Here part of the rent often depends on turnover.'],
    ['Interest rates on mortgages double, young families postpone buying.', 3, '', 'Rental housing: they stay in rented flats. Leases are short, rents follow the market fast.'],
    ['Airlines go on strike, business conferences move online.', 4, '', 'Hotels: the “lease” lasts one night, so it is the most sensitive to the business cycle.'],
  ], ['Office', 'Industrial', 'Retail', 'Multi-family', 'Hotel']);

  KT.chapter({
    id: 'cfa2alt/realestate', level: 'II',
    kicker: 'CFA Level II · Alternative Investments',
    title: 'Real Estate Investments',
    lead: 'No two buildings are the same, and each is sold perhaps once in ten years. What is it worth today? There are three ways of asking: what does it earn, what would it cost to build, and what did others pay for similar ones? The answers should be close to each other. If they are not, one of our assumptions is wrong.',
    tex: T`V = \frac{\htmlClass{c-beta}{NOI_1}}{\htmlClass{c-prem}{\text{cap rate}}}`,
    legend: [['c-beta', 'net operating income of the next year'], ['c-prem', 'discount rate minus growth']],
    story: [
      ['re-mkt', '<path d="M14 54 V28 H36 V54 M44 54 V12 H70 V54 M78 54 V34 H106 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M51 20 H63 M51 30 H63 M51 40 H63" stroke="var(--hero-accent)" stroke-width="4"/>', 'Properties and cycle', 'Types, drivers, risks'],
      ['re-inc', '<path d="M14 52 H106" stroke="currentColor" stroke-width="3"/><rect x="20" y="38" width="12" height="14" fill="var(--hero-accent)"/><rect x="38" y="35" width="12" height="17" fill="var(--hero-accent)"/><rect x="56" y="32" width="12" height="20" fill="var(--hero-accent)"/><rect x="82" y="10" width="18" height="42" fill="currentColor"/>', 'Income approach', 'Cap rate and DCF'],
      ['re-cost', '<path d="M20 54 V26 L46 10 L72 26 V54 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M86 20 V50 M80 44 L86 52 L92 44" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Cost and comparison', 'Two controls'],
      ['re-dd', '<rect x="30" y="10" width="42" height="46" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 24 H64 M38 34 H56" stroke="currentColor" stroke-width="3"/><circle cx="78" cy="40" r="11" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M86 48 L98 58" stroke="var(--hero-accent)" stroke-width="5"/>', 'Loan, checks, indexes', 'DSCR, due diligence'],
    ],
    secs: [
      ['re-theory', 'Theory', 'Theory: the price of something unique', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>NOI</b><p>Net operating income: rent collected minus costs of running the building.</p></div>
<div><b>Cap rate</b><p>NOI of the next year divided by value.</p></div>
<div><b>Terminal cap rate</b><p>The cap rate at which we expect to sell.</p></div>
<div><b>Highest and best use</b><p>The use in which the land is worth most.</p></div>
<div><b>LTV</b><p>Loan divided by value.</p></div>
<div><b>DSCR</b><p>NOI divided by yearly debt service.</p></div>
<div><b>Obsolescence</b><p>Loss of value because the building is out of date.</p></div>
<div><b>Due diligence</b><p>Checking everything before the purchase.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1989 a Japanese company bought the majority of <b>Rockefeller Center</b> in New York, at the peak of prices and rents. Values were based on the assumption that rents would grow quickly for years. Then recession came, new offices were completed all at once, and rents fell. In 1995 the owner filed for bankruptcy, because NOI did not cover the interest on the mortgage. The buildings were the same, only the assumptions had been wrong. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>A building is a bond with uncertain coupons (rent), plus a share in the growth of a place (rent increases, land). Leases make it similar to bonds, vacancy and new rents to shares.</p>
<deal owner>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. NOI is stabilized.</b> For a half-empty building the cap rate formula gives nonsense: first estimate the NOI after letting it.</p>
<p><b>2. Growth is constant.</b> Only then does cap rate = discount rate − growth hold.</p>
<p><b>3. Comparable sales are recent and voluntary.</b></p>
<p><b>4. Appraisals are free of influence.</b> Whoever orders one is often interested in a high number.</p>
</div>`],
      ['re-mkt', 'Properties and cycle', 'Property types, value drivers, cycle, risks', T`
<table class="t"><tr><th>Type</th><th>Main driver of demand</th><th>Lease</th></tr>
<tr><td>Office</td><td>office jobs</td><td>long, 5–10 years</td></tr>
<tr><td>Industrial, warehouse</td><td>movement of goods, trade, logistics</td><td>medium to long, often net</td></tr>
<tr><td>Retail</td><td>consumer spending</td><td>base rent + share of turnover</td></tr>
<tr><td>Multi-family</td><td>population, households, cost of buying</td><td>one year</td></tr>
<tr><td>Hospitality</td><td>business and leisure travel</td><td>one night</td></tr></table>
<viz type>
<h3>The cycle of the property market</h3>
<table class="t"><tr><th>Phase</th><th>Vacancy</th><th>Rents</th><th>New construction</th></tr>
<tr><td>Recovery</td><td>high, falling</td><td>low</td><td>almost none, credit is tight</td></tr>
<tr><td>Expansion</td><td>low</td><td>rising fast</td><td>starting</td></tr>
<tr><td>Peak, oversupply</td><td>rising</td><td>slowing</td><td>many projects are completed late</td></tr>
<tr><td>Recession</td><td>high</td><td>falling</td><td>stops</td></tr></table>
<p><b>Why does it swing so much?</b> A building takes years to build. What was started in the boom comes to market in the downturn.</p>
<div class="compare"><div><h4>Why have it in a portfolio?</h4><p>Current income, appreciation, partial protection from inflation, diversification, tax advantages in some countries.</p></div><div><h4>Risks</h4><p>Economy and competition: demand, supply, interest rates. The property: tenants, leases, condition, environment, management, leverage.</p></div></div>`],
      ['re-inc', 'Income approach', 'Income approach: capitalization and DCF', T`
<viz noi>
<div class="fgrid">
<div class="fcard"><span class="flabel">Cap rate</span>$$\footnotesize \text{cap rate} = \frac{NOI_1}{V} = r - g$$</div>
<div class="fcard"><span class="flabel">Terminal value</span>$$\footnotesize \frac{NOI_{n+1}}{\text{terminal cap rate}}$$</div>
</div>
<viz dcf>
<div class="box warn"><b>When is the terminal cap rate higher?</b> If interest rates rise, growth slows, or the building will be old. It may be lower if rates fall. Half a point changes the total value by about 5%.</div>
<p><b>Gross income multiplier:</b> price divided by gross rent, quick but blind to vacancy and costs.</p>`],
      ['re-cost', 'Cost and comparison', 'Cost approach and sales comparison approach', T`
<viz cost>
<viz comp>
<table class="t"><tr><th>Approach</th><th>Good for</th><th>Weak if</th></tr>
<tr><td>Income</td><td>let commercial buildings</td><td>NOI unstable, many assumptions</td></tr>
<tr><td>Cost</td><td>special buildings: school, hospital; new buildings; upper limit for the price</td><td>old building, obsolescence hard to estimate</td></tr>
<tr><td>Sales comparison</td><td>flats, frequent transactions</td><td>few sales, fast-changing market</td></tr></table>`],
      ['re-dd', 'Loan, checks, indexes', 'Lender’s ratios, due diligence, indexes', T`
<viz debt>
<div class="fgrid">
<div class="fcard"><span class="flabel">Coverage</span>$$DSCR = \frac{NOI_1}{\text{debt service}}$$</div>
<div class="fcard"><span class="flabel">Loan to value</span>$$LTV = \frac{\text{loan}}{\text{value}}$$</div>
<div class="fcard"><span class="flabel">Equity dividend rate</span>$$\footnotesize \frac{NOI - \text{debt service}}{\text{equity}}$$</div>
</div>
<h3>Due diligence: the list</h3>
<table class="t"><tr><th>What</th><th>Which question</th></tr>
<tr><td>Market</td><td>What is being built nearby? Where are rents going?</td></tr>
<tr><td>Leases</td><td>When do they expire, who pays what, what do tenants say?</td></tr>
<tr><td>Accounts</td><td>Do operating statements of three to four years agree with bank statements?</td></tr>
<tr><td>Documents</td><td>Ownership, easements, permits, taxes, legal disputes</td></tr>
<tr><td>Building</td><td>Structure, installations, service contracts, survey</td></tr>
<tr><td>Environment</td><td>Contaminated soil, asbestos</td></tr></table>
<h3>Indexes</h3>
<div class="compare"><div><h4>Appraisal-based</h4><p>Return = (NOI − capital expenditure + change in appraised value) / value at the start. It lags, looks calm, and correlates little with shares: partly an illusion.</p></div><div><h4>Transaction-based</h4><p>Repeat sales of the same property, or regression on features (hedonic). Reacts faster, but contains only what has been sold.</p></div></div>
<p>How the calm of appraisal-based indexes can be corrected is shown in <a href="#/cfa2alt/retypes">Types of Real Estate Investment</a>.</p>`],
      ['re-prac', 'In practice', 'How is it done in practice? Buying a logistics hall', T`
<ol class="steps">
<li><b>Offer</b><span class="who">broker</span><p>45,000 m², two tenants, NOI 3.6 million, asking price 64 million. Cap rate 5.6%.</p></li>
<li><b>Correction of NOI</b><span class="who">analyst</span><p>The seller left out management costs and any vacancy. Realistic NOI: 3.35 million.</p></li>
<li><b>DCF</b><p>Ten years, 7.5%, terminal cap rate 6.0%. Result 59.8 million.</p></li>
<li><b>Controls</b><p>Three sales: 1,290 to 1,380 per m², that is 58 to 62 million. Rebuilding with land: 57 million.</p></li>
<li><b>Bid</b><p>59 million, exclusive for 45 days.</p></li>
<li><b>Due diligence</b><span class="who">engineer, lawyer</span><p>The roof has to be replaced in two years: 1.4 million. One tenant may leave in year 4.</p></li>
<li><b>Bank</b><p>LTV up to 60%, DSCR at least 1.4. Loan 34 million at 4.9%: DSCR 2.0.</p></li>
<li><b>Closing</b><p>57.8 million after deducting for the roof.</p></li>
</ol>`],
    ],
    deals: {
      owner: { w: 740, h: 205, aria: 'Who receives what from a building', nodes: { A: { x: 370, y: 55, label: 'Owner', sub: 'receives what is left', kind: 'me', w: 170 }, B: { x: 105, y: 55, label: 'Tenants', sub: 'leases', kind: 'mkt', w: 140 }, C: { x: 635, y: 55, label: 'Bank', sub: 'mortgage', kind: 'bank', w: 140 }, D: { x: 370, y: 160, label: 'Operation', sub: 'insurance, repairs, tax', kind: 'mkt', w: 185 } }, edges: [{ from: 'B', to: 'A', label: 'rent', color: 'c3' }, { from: 'A', to: 'D', label: 'expenses', color: 'c2' }, { from: 'A', to: 'C', label: 'debt service', color: 'c4' }], caption: 'Rent minus operating expenses = NOI. Debt service comes only after that, so it does not influence the value of the building.' },
    },
    viz: { type: vizType, noi: vizNoi, dcf: vizDcf, cost: vizCost, comp: vizComp, debt: vizDebt },
    qa: [
      ['What is NOI, and what does not belong to it?', 'Potential rent plus other income, minus vacancy and collection losses, minus operating expenses (insurance, property tax, repairs, management). Interest, income tax and depreciation are not deducted, because they depend on the financing and tax situation of the owner, and not on the property.', ['vacancy', 'operating expenses', 'before interest and tax']],
      ['Compare the three valuation approaches.', 'Income: capitalizes next year’s NOI, or discounts the cash flows of several years plus terminal value. Best for let commercial property. Cost: land plus replacement cost minus depreciation and obsolescence, for special or new buildings, normally an upper limit. Sales comparison: adjusted prices of similar properties sold, reliable when transactions are frequent.', ['income', 'cost', 'comparison']],
      ['What determines the cap rate, and how does it differ from the discount rate?', 'The discount rate is the required return. If NOI grows at a constant rate, cap rate equals the discount rate minus growth. It is lower for good locations with growing rents and rises with interest rates and risk. The terminal cap rate, used for the sale at the end, is usually higher than the going-in one, as the building grows older.', ['r − g', 'growth and risk', 'going-in and terminal']],
      ['Why is the property market cyclical?', 'Supply reacts late. In an expansion vacancy falls, rents rise and construction starts, but buildings are completed only years later, when demand is often weakening. The result is oversupply, falling rents, tight credit and a stop in construction, which prepares the next shortage. Credit conditions reinforce the cycle.', ['delay of construction', 'four phases', 'credit']],
      ['What is checked in due diligence, and why?', 'The market, current and future leases, accounts, legal documents, the technical state of the building, survey and environment. The purpose: to confirm facts on which the value rests, and to discover problems before the purchase, when the price can still be reduced or the deal abandoned. It costs money, but much less than a mistake.', ['leases', 'technical and environmental', 'before signing']],
    ],
    probs: [
      ['NOI and value', 'Potential rent 4.8 million, other income 0.2, vacancy 6% of rent, operating expenses 1.65, interest 0.9, depreciation 0.7. Cap rate 6.25%. NOI and value?', [
        ['NOI', T`$$4.8 + 0.2 - 0.288 - 1.65 = 3.062$$ Interest and depreciation do not count.`],
        ['Value', T`$$3.062/0.0625 = 48.99\ \text{million}$$`]]],
      ['DCF', 'NOI 2.0; 2.1; 2.2 million, year 4: 2.3. Sale at the end of year 3, terminal cap rate 6.5%, discount rate 9%.', [
        ['Sale price', T`$$2.3/0.065 = 35.38$$`],
        ['Present values', T`$$\frac{2.0}{1.09} + \frac{2.1}{1.09^2} + \frac{2.2 + 35.38}{1.09^3} = 1.835 + 1.768 + 29.02$$`],
        ['Value', T`$$32.6\ \text{million}$$`]]],
      ['Cost approach', 'Land 5. New building 30, age 15 of 60 years, functional obsolescence 1.8, external 1.2. No curable deterioration.', [
        ['Age', T`$$30\cdot 15/60 = 7.5$$`],
        ['Value', T`$$5 + 30 - 7.5 - 1.8 - 1.2 = 24.5\ \text{million}$$`]]],
      ['Bank and owner', 'Value 40, NOI 2.6, loan 24 at 5.5% interest-only. DSCR, LTV, equity dividend rate?', [
        ['Debt service', T`$$24\cdot 5.5\% = 1.32$$`],
        ['Ratios', T`$$DSCR = 2.6/1.32 = 1.97,\qquad LTV = 60\%$$`],
        ['Owner', T`$$(2.6 - 1.32)/16 = 8.0\%$$`]]],
      ['Return of an appraisal index', 'Value at the start 250, at the end 256, NOI 14, capital expenditure 5.', [
        ['Return', T`$$\frac{14 - 5 + (256 - 250)}{250} = 6.0\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Aroha Lindqvist evaluates a shopping centre for an insurance company. Potential rent 9.0 million, other income 0.5 million, vacancy and collection loss 10% of rent, operating expenses 3.1 million, depreciation 1.5 million. Comparable centres were sold at a cap rate of 7%. The required return is 9.5%. A bank offers a loan of 45 million, 6%, interest-only. A sold comparable centre lies in a worse location than the one examined. Rebuilding would cost 62 million, land is worth 12 million, total depreciation and obsolescence 11 million.</p>',
    mcq: [
      ['NOI:', ['5.5 million', '4.0 million', '6.4 million'], 0, '9.0 + 0.5 − 0.9 − 3.1.'],
      ['Value by direct capitalization:', ['78.6 million', '57.9 million', '91.4 million'], 0, '5.5/0.07.'],
      ['Implied growth of NOI:', ['2.5%', '7.0%', '1.5%'], 0, '9.5 − 7.'],
      ['Value under the cost approach:', ['63 million', '51 million', '74 million'], 0, '62 − 11 + 12.'],
      ['DSCR:', ['2.04', '1.22', '0.49'], 0, '5.5/2.7.'],
      ['The price of the comparable centre should be adjusted:', ['upwards', 'downwards', 'not at all'], 0, 'It is worse than ours.'],
      ['If online trade grows, the terminal cap rate of the centre should be:', ['lower', 'higher', 'unchanged'], 1, 'Growth slows.'],
      ['Which type of property is the most sensitive to the business cycle?', ['hotel', 'multi-family', 'office with long leases'], 0, 'Hotel rooms are let anew every night, so demand and prices react immediately. Long leases delay the effect.'],
      ['The cost approach is most suitable for:', ['a school', 'a let office building', 'a flat in a housing estate'], 0, 'Schools are hardly ever sold and earn no market rent, so neither comparable sales nor income are available. What remains is the cost of replacement.'],
      ['An appraisal-based index, compared with a transaction-based one:', ['shows lower volatility', 'shows higher volatility', 'reacts faster'], 0, 'Appraisers rely on earlier values and adjust slowly. This smooths the index, understates its volatility and makes it lag.'],
      ['If the NOI yield on value is lower than the loan rate, more debt:', ['raises the equity dividend rate', 'lowers it', 'does not influence it'], 1, 'If the loan costs more than the property yields, every borrowed unit takes away income from equity. This is negative leverage.'],
      ['At the peak of the property cycle typically:', ['few buildings are completed', 'many projects started earlier are completed', 'vacancy is highest'], 1, 'Projects take years. What was started in the boom comes onto the market when demand is already weakening, and this leads to the later oversupply.'],
    ],
    sum: {
      formulas: [['NOI', 'rent + other − vacancy − operating expenses', 'before interest, tax, depreciation'], ['cap rate', T`$NOI_1/V = r - g$`, 'constant growth'], ['terminal value', T`$NOI_{n+1}/\text{terminal cap rate}$`, 'discounted from year n'], ['cost approach', 'land + replacement cost − depreciation − obsolescence', ''], ['DSCR, LTV', T`$NOI/\text{debt service};\ \text{loan}/\text{value}$`, ''], ['equity dividend rate', T`$(NOI - \text{debt service})/\text{equity}$`, ''], ['appraisal index', T`$(NOI - \text{capex} + \Delta V)/V_0$`, '']],
      mistakes: [['Interest deducted from NOI.', 'Never.'], ['Terminal value from NOI of year n.', 'From year n + 1.'], ['Better comparable adjusted upwards.', 'Downwards.'], ['Low index volatility = low risk.', 'Effect of appraisals.']],
      terms: [['stabilized NOI', 'at normal occupancy'], ['going-in cap rate', 'at purchase'], ['curable', 'worth repairing'], ['external obsolescence', 'cause outside the plot'], ['hedonic index', 'regression on features'], ['repeat-sales index', 'same property sold twice']],
      goals: [['Forms, ratios, risks', '<a href="#re-dd">Part 4</a>, P4'], ['Drivers, cycle, role in a portfolio', '<a href="#re-mkt">Part 1</a>, T4'], ['Property types', '<a href="#re-mkt">Part 1</a>'], ['Due diligence, valuation', '<a href="#re-inc">Parts 2</a>–<a href="#re-cost">3</a>, T1–T3, T5, P1–P3'], ['Indexes', '<a href="#re-dd">Part 4</a>, P5']],
      note: 'The 2027 reading has its own chapter: <a href="#/cfa2alt/retypes">Types of Real Estate Investment</a>. At Level I: <a href="#/cfa1alt/realassets">Real Estate and Infrastructure</a>. Next: <a href="#/cfa2alt/reits">Publicly Traded Real Estate Securities</a>.',
    },
    defs: { N: ['Net operating income', 'Rent collected minus operating expenses. The index is the year.'], V: ['Value of the property', ''], r: ['Discount rate', 'Required return.'], g: ['Growth of NOI', ''], D: ['Debt service coverage ratio', ''], L: ['Loan to value', ''], E: ['Loan', ''] },
    symbols: [['NOI_1', 'N'], ['NOI_{n+1}', 'N'], ['NOI', 'N'], ['V', 'V'], ['r', 'r'], ['g', 'g'], ['DSCR', 'D'], ['LTV', 'L'], ['L', 'E']],
    terms: [['easements', 'Rights of others to use part of the land, for example a pipeline.'], ['appraisal', 'Estimate of value by an expert.'], ['vacancy', 'Area that is not let.'], ['debt service', 'Interest and principal payments of the year.'], ['leverage', 'Use of borrowed money.'], ['diversification', 'Spreading risk among assets that do not move together.'], ['interest-only', 'The principal is repaid only at the end.']],
  });
})();
