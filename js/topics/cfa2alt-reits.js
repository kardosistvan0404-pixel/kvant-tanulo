/* CFA Level II · Alternative Investments · Publicly Traded Real Estate Securities
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizPay(root) {
    const f = frame(root, 'Why does a REIT exist?', 'Rental company with a profit of 100. Dividend tax of the investor 20%.');
    const c = slider(f.ctr, { label: 'Corporate tax', min: 0, max: 0.35, step: 0.01, value: 0.21, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Income paid out', min: 0.5, max: 1, step: 0.05, value: 0.9, format: p0 }, upd);
    function upd() {
      const a = 100 * p.value * 0.8, b = 100 * (1 - c.value) * p.value * 0.8;
      f.plot.innerHTML = bars([{ label: 'REIT: investor receives', w: a, color: C3, text: n1(a) }, { label: 'Ordinary company', w: b, color: C4, text: n1(b) }, { label: 'REIT: left for growth', w: 100 * (1 - p.value), color: C1, text: n1(100 * (1 - p.value)) }]);
      f.out.innerHTML = `<span>Advantage: <b>${n1(a - b)}</b></span><span>${p.value >= 0.9 ? 'Meets the usual 90% distribution rule' : 'Too little: REIT status would be lost in most countries'}</span>`;
      explain(f.calc, [
        ['REIT: no corporate tax if most of the income is distributed.', T`100\cdot ${P(p.value, 0)}\cdot(1 - 20\%) = ${F(a, 1)}`],
        ['Ordinary company: taxed twice.', T`100\cdot(1 - ${P(c.value, 0)})\cdot ${P(p.value, 0)}\cdot(1 - 20\%) = ${F(b, 1)}`],
        ['The price of the advantage: hardly anything remains for growth, so REITs often have to issue new shares.', null],
      ]);
    }
    upd();
  }

  function vizNav(root) {
    const f = frame(root, 'Net asset value per share', 'Office REIT, 60 million shares. In millions.');
    const n = slider(f.ctr, { label: 'NOI, last 12 months', min: 120, max: 260, step: 5, value: 180, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth next year', min: -0.05, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Market cap rate', min: 0.045, max: 0.09, step: 0.0025, value: 0.065, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Debt', min: 0, max: 2000, step: 50, value: 1100, format: n0 }, upd);
    function upd() {
      const N = (n.value - 6 + 10) * (1 + g.value), V = N / c.value, A = V + 90, E = A - d.value - 70, s = E / 60, M = Math.max(A, 1);
      f.plot.innerHTML = bars([{ label: 'Buildings', w: V / M * 100, color: C1, text: n0(V) }, { label: 'Cash, receivables, land', off: V / M * 100, w: 90 / M * 100, color: C3, text: '+90' }, { label: 'Debt', off: Math.max(0, (A - d.value) / M * 100), w: Math.min(d.value, A) / M * 100, color: C2, text: '−' + n0(d.value) }, { label: 'Other liabilities', off: Math.max(0, E / M * 100), w: 70 / M * 100, color: C2, text: '−70' }, { label: 'Net asset value', w: Math.max(0, E / M * 100), color: C4, text: n0(E) }]);
      f.out.innerHTML = `<span>NAV per share: <b>${n2(s)}</b></span><span>Market price 24: <b>${s > 0 ? p1(24 / s - 1) : '–'}</b> relative to NAV</span>`;
      explain(f.calc, [
        ['Cash NOI for the next 12 months: without 6 of non-cash (straight-line) rent, with 10 for buildings bought during the year.', T`(${n.value} - 6 + 10)\cdot(1 + ${PP(g.value, 1)}) = ${F(N, 1)}`],
        ['Value of the buildings:', T`\frac{${F(N, 1)}}{${P(c.value, 2)}} = ${F(V, 0)}`],
        ['Other tangible assets added, liabilities subtracted at market value. Goodwill and deferred tax items are left out.', T`${F(V, 0)} + 90 - ${d.value} - 70 = ${F(E, 0)}`],
        ['Per share:', T`NAVPS = \frac{${F(E, 0)}}{60} = ${F(s, 2)}`],
      ]);
    }
    upd();
  }

  function vizFfo(root) {
    const f = frame(root, 'From profit to FFO and AFFO', 'In millions, 40 million shares.');
    const e = slider(f.ctr, { label: 'Net earnings', min: 0, max: 150, step: 5, value: 60, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Depreciation of buildings', min: 20, max: 150, step: 5, value: 85, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Gains from sales', min: -20, max: 60, step: 5, value: 15, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Non-cash rent', min: 0, max: 30, step: 1, value: 8, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Maintenance and leasing costs', min: 0, max: 50, step: 1, value: 22, format: n0 }, upd);
    function upd() {
      const x = e.value + d.value - g.value, a = x - s.value - m.value, M = Math.max(e.value + d.value, x, 1);
      f.plot.innerHTML = bars([{ label: 'Net earnings', w: e.value / M * 100, color: MUTED, text: n0(e.value) }, { label: 'FFO', w: Math.max(0, x / M * 100), color: C1, text: n0(x) }, { label: 'AFFO', w: Math.max(0, a / M * 100), color: C3, text: n0(a) }]);
      f.out.innerHTML = `<span>EPS: <b>${n2(e.value / 40)}</b></span><span>FFO per share: <b>${n2(x / 40)}</b></span><span>AFFO per share: <b>${n2(a / 40)}</b></span>`;
      explain(f.calc, [
        ['Depreciation is added back (buildings do not lose value so evenly), one-off gains are removed.', T`FFO = ${e.value} + ${d.value} - ${g.value < 0 ? `(${g.value})` : g.value} = ${x}`],
        ['Rents booked but not yet received, and expenses which are needed to keep the building lettable, are deducted:', T`AFFO = ${x} - ${s.value} - ${m.value} = ${a}`],
        ['Per share:', T`\frac{${x}}{40} = ${F(x / 40, 2)},\qquad \frac{${a}}{40} = ${F(a / 40, 2)}`],
      ]);
    }
    upd();
  }

  function vizRent(root) {
    const f = frame(root, 'Straight-line rent: book and cash', 'Five-year lease, rent rises every year. Accounting shows the average.');
    const a = slider(f.ctr, { label: 'Rent in year 1', min: 60, max: 120, step: 5, value: 90, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Increase per year', min: 0, max: 20, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const X = [1, 2, 3, 4, 5], c = X.map(i => a.value + g.value * (i - 1)), m = c.reduce((x, y) => x + y, 0) / 5;
      f.plot.innerHTML = table(['Year', ...X], [['Cash rent', ...c.map(n0)], ['Booked rent', ...X.map(() => n0(m))], ['To subtract for AFFO', ...c.map(z => n0(m - z))]]);
      f.out.innerHTML = `<span>Booked every year: <b>${n0(m)}</b></span><span>In year 1 only <b>${n0(c[0])}</b> arrives</span>`;
      explain(f.calc, [
        ['Average:', T`\frac{${c.join(' + ')}}{5} = ${F(m, 0)}`],
        ['Correction in year 1:', T`${F(m, 0)} - ${c[0]} = ${F(m - c[0], 0)}`],
        ['In the later years the sign turns: more cash arrives than is booked.', null],
      ]);
    }
    upd();
  }

  function vizFour(root) {
    const f = frame(root, 'Four values for one share', 'NAV per share 41, FFO per share 3.10, AFFO per share 2.55, dividend next year 2.20.');
    const a = slider(f.ctr, { label: 'P/FFO of the sector', min: 8, max: 22, step: 0.5, value: 13.5, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'P/AFFO of the sector', min: 8, max: 26, step: 0.5, value: 16.5, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Dividend growth, first 3 years', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.06, max: 0.12, step: 0.0025, value: 0.08, format: p2 }, upd);
    function upd() {
      const D = [2.2, 2.2 * (1 + g.value), 2.2 * (1 + g.value) ** 2], t = D[2] * 1.025 / (r.value - 0.025), dc = D.reduce((x, d, i) => x + d / (1 + r.value) ** (i + 1), 0) + t / (1 + r.value) ** 3, X = [['Net asset value', 41, MUTED], ['P/FFO', a.value * 3.1, C1], ['P/AFFO', b.value * 2.55, C3], ['Discounted dividends', dc, C4]], M = Math.max(...X.map(x => x[1]));
      f.plot.innerHTML = bars(X.map(x => ({ label: x[0], w: x[1] / M * 100, color: x[2], text: n2(x[1]) })));
      f.out.innerHTML = `<span>Range: <b>${n1(Math.min(...X.map(x => x[1])))} to ${n1(M)}</b></span>`;
      explain(f.calc, [
        ['Multiples:', T`${F(a.value, 1)}\cdot 3.10 = ${F(a.value * 3.1, 2)},\qquad ${F(b.value, 1)}\cdot 2.55 = ${F(b.value * 2.55, 2)}`],
        ['Dividend model: three years, then growth of 2.5%.', T`\frac{2.20}{${F(1 + r.value, 4)}} + \frac{${F(D[1], 3)}}{${F(1 + r.value, 4)}^2} + \frac{${F(D[2], 3)} + ${F(t, 2)}}{${F(1 + r.value, 4)}^3} = ${F(dc, 2)}`],
        ['The differences are informative: NAV says what the buildings are worth, multiples what the market pays for others, the DCF what we believe.', null],
      ]);
    }
    upd();
  }

  const vizWho = root => caseLab(root, 'REIT, REOC, or a security?', 'What is it?', [
    ['It owns 85 shopping centres and pays out 95% of its income.', 0, '', 'Equity REIT.'],
    ['It buys mortgage loans on credit and lives from the interest difference.', 1, '', 'Mortgage REIT: very sensitive to interest rates.'],
    ['It builds flats, sells them, and uses the profit to buy new land.', 2, '', 'REOC (real estate operating company): free to reinvest, but taxed.'],
    ['Three hundred loans on hotels are pooled, and tranches with different seniority are sold.', 3, '', 'Commercial mortgage-backed security.'],
    ['It owns warehouses; its dividends are high, and it raises new share capital almost every year.', 0, '', 'Equity REIT: the distribution rule forces it to issue shares for growth.'],
  ], ['Equity REIT', 'Mortgage REIT', 'REOC', 'CMBS']);

  KT.chapter({
    id: 'cfa2alt/reits', level: 'II',
    kicker: 'CFA Level II · Alternative Investments',
    title: 'Publicly Traded Real Estate Securities',
    lead: 'For the price of a pair of shoes one can own a small part of a hundred office buildings, and sell it in a second. This is a REIT. But how is it valued: as a pile of buildings, or as a company? As both. This is why three numbers have to be known: NAV, FFO and AFFO.',
    tex: T`\text{AFFO} = \htmlClass{c-beta}{\text{FFO}} - \htmlClass{c-prem}{\text{non-cash rent} - \text{maintenance costs}}`,
    legend: [['c-beta', 'earnings + depreciation − gains from sales'], ['c-prem', 'what is not available as cash']],
    story: [
      ['rt-type', '<path d="M12 54 V22 H34 V54 M42 54 V10 H66 V54 M74 54 V30 H104 V54" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="96" cy="16" r="9" fill="var(--hero-accent)"/>', 'Types', 'Why REITs exist'],
      ['rt-nav', '<rect x="24" y="12" width="26" height="42" fill="currentColor" opacity=".6"/><rect x="64" y="12" width="26" height="22" fill="none" stroke="currentColor" stroke-width="3"/><rect x="64" y="34" width="26" height="20" fill="var(--hero-accent)"/>', 'Net asset value', 'Buildings minus debt'],
      ['rt-ffo', '<path d="M16 48 L42 34 L66 40 L104 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M16 54 L104 46" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'FFO and AFFO', 'Better than profit'],
      ['rt-val', '<path d="M20 50 H100" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="34" r="6" fill="currentColor"/><circle cx="52" cy="26" r="6" fill="var(--hero-accent)"/><circle cx="72" cy="30" r="6" fill="currentColor"/><circle cx="90" cy="20" r="6" fill="var(--hero-accent)"/>', 'Valuation', 'Four approaches'],
    ],
    secs: [
      ['rt-theory', 'Theory', 'Theory: half building, half share', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>REIT</b><p>Real estate investment trust: distributes most of its income and is mostly free of corporate tax.</p></div>
<div><b>Equity REIT</b><p>Owns buildings and lets them.</p></div>
<div><b>Mortgage REIT</b><p>Lends money or buys mortgages.</p></div>
<div><b>REOC</b><p>Real estate company without REIT status.</p></div>
<div><b>NAV</b><p>Market value of assets minus liabilities.</p></div>
<div><b>FFO</b><p>Funds from operations.</p></div>
<div><b>AFFO</b><p>Adjusted FFO, close to cash that can be distributed.</p></div>
<div><b>Straight-line rent</b><p>Average rent over the lease, as accounting shows it.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>REITs were created by the American Congress in <b>1960</b>, so that small savers could also invest in large buildings, as funds had already made it possible with shares. For thirty years they played a minor role. In the early 1990s banks no longer lent to property developers, and these went to the stock exchange for money: the modern REIT was born. Today about forty countries have a law of this kind. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The buildings of a REIT also have a private market: they could be sold one by one. So we have a second measure beside the usual multiples of profit: net asset value. And since the depreciation of a building is mostly an accounting fiction, profit has to be corrected.</p>
<deal reit>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. One cap rate fits all buildings.</b> With a mixed portfolio it has to be done separately by segment.</p>
<p><b>2. Debt is at market value.</b> Cheap old loans are worth something after interest rates rise.</p>
<p><b>3. AFFO is defined the same way.</b> It is not: every company has its own version.</p>
<p><b>4. Maintenance costs are normal.</b> Whoever postpones repairs shows a better AFFO.</p>
</div>`],
      ['rt-type', 'Types', 'Types, advantages and disadvantages', T`
<viz who>
<viz pay>
<div class="compare"><div><h4>Advantages</h4><p>Daily liquidity, small amounts. Transparency, prices every second. Access to first-class buildings. Professional management. Diversification. No tax at company level. Predictable income, high dividend.</p></div><div><h4>Disadvantages</h4><p>Little is retained for growth. New shares must be issued, sometimes at a bad price. Dividends taxed as income. Moves together with the stock market. Conflicts of interest of the management. Compliance costs.</p></div></div>
<table class="t"><tr><th></th><th>Listed</th><th>Direct ownership</th></tr>
<tr><td>Liquidity</td><td>high</td><td>low, illiquidity premium</td></tr>
<tr><td>Control</td><td>none</td><td>full, also on taxes and timing of sale</td></tr>
<tr><td>Volatility, correlation with shares</td><td>higher</td><td>lower (partly because of appraisals)</td></tr>
<tr><td>Minimum amount, costs</td><td>low</td><td>high</td></tr>
<tr><td>Investor protection</td><td>strong rules</td><td>weaker</td></tr></table>`],
      ['rt-nav', 'Net asset value', 'Net asset value per share', T`
<viz nav>
<h3>Steps</h3>
<ol class="steps">
<li><b>NOI of the past year</b><p>Remove non-cash rent.</p></li>
<li><b>Full year for new purchases</b><p>If a building was bought in July, only half of its rent is in the accounts.</p></li>
<li><b>Growth for the next 12 months</b></li>
<li><b>Divide by the market cap rate</b></li>
<li><b>Add</b><p>Cash, receivables, land, projects under development, prepaid items. Not goodwill, not deferred financing costs, not deferred tax assets.</p></li>
<li><b>Subtract</b><p>Debt and other liabilities at market value; not deferred tax liabilities.</p></li>
<li><b>Divide by the number of shares</b></li>
</ol>
<p><b>Premium or discount?</b> Reasons for a difference from the share price: quality of management, leverage, liquidity on the exchange, expectations that appraisals do not show yet.</p>`],
      ['rt-ffo', 'FFO and AFFO', 'FFO, AFFO and straight-line rent', T`
<viz ffo>
<div class="fcard"><span class="flabel">Funds from operations</span>$$\footnotesize FFO = \text{net earnings} + \text{depreciation} \pm \text{losses/gains from sales}$$</div>
<div class="fcard"><span class="flabel">Adjusted funds from operations</span>$$\footnotesize AFFO = FFO - \text{non-cash rent} - \text{maintenance capex and leasing costs}$$</div>
<viz rent>`],
      ['rt-val', 'Valuation', 'Four approaches to one share', T`
<viz four>
<table class="t"><tr><th>Approach</th><th>For</th><th>Against</th></tr>
<tr><td>NAVPS</td><td>rests on a real private market, reference level</td><td>a REIT is more than its buildings; cap rate uncertain; not always comparable with the public price</td></tr>
<tr><td>P/FFO</td><td>widely published, comparable</td><td>blind to maintenance; one-off items disturb</td></tr>
<tr><td>P/AFFO</td><td>closer to real cash</td><td>needs estimates, not uniform</td></tr>
<tr><td>Dividend or cash flow model</td><td>high and stable distribution suits it</td><td>sensitive to r and g</td></tr></table>
<p><b>What makes the multiple higher?</b> Expected growth of FFO, low risk of the property type, good location, moderate debt. For all multiples: land and projects without income are not contained in them.</p>`],
      ['rt-prac', 'In practice', 'How is it done in practice? An analyst values a warehouse REIT', T`
<ol class="steps">
<li><b>Data</b><span class="who">analyst</span><p>NOI 412 million; non-cash rent 14; purchases during the year +22; expected growth 4%.</p></li>
<li><b>Buildings</b><p>(412 − 14 + 22) · 1.04 = 436.8 million, cap rate 5.25%: 8,320 million.</p></li>
<li><b>NAV</b><p>Cash and land +310; debt −2,900; other −230. 5,500 million, 110 million shares: 50.0.</p></li>
<li><b>Price</b><p>46.5, a discount of 7%.</p></li>
<li><b>Implied cap rate</b><p>With this price the buildings are worth 7,935: cap rate 5.5%. The market is more careful by a quarter of a point.</p></li>
<li><b>AFFO multiple</b><p>AFFO 2.30 per share; P/AFFO 20.2, sector 21.</p></li>
<li><b>Visit</b><p>Two sites. 18% of leases expire next year, with rents 12% below the market.</p></li>
<li><b>Recommendation</b><p>Buy, target price 51. Greatest risk: rising interest rates.</p></li>
</ol>`],
    ],
    deals: {
      reit: { w: 740, h: 130, aria: 'Structure of a REIT', nodes: { A: { x: 370, y: 60, label: 'REIT', sub: 'no corporate tax', kind: 'me', w: 160 }, B: { x: 105, y: 60, label: 'Tenants', sub: 'hundreds of leases', kind: 'mkt', w: 150 }, C: { x: 635, y: 60, label: 'Shareholders', sub: 'trade daily', kind: 'bank', w: 150 } }, edges: [{ from: 'B', to: 'A', label: 'rent', color: 'c3' }, { from: 'A', to: 'C', label: '≥ 90% of income', color: 'c1', lane: 1 }, { from: 'C', to: 'A', label: 'new capital', color: 'c4', lane: 1 }], caption: 'It pays out almost everything, therefore it has to ask for money again and again if it wants to grow.' },
    },
    viz: { who: vizWho, pay: vizPay, nav: vizNav, ffo: vizFfo, rent: vizRent, four: vizFour },
    qa: [
      ['How do equity REITs, mortgage REITs and REOCs differ?', 'Equity REITs own and let buildings, and pay out most of their income, therefore they are exempt from corporate tax. Mortgage REITs lend on real estate or buy mortgage securities, financed with debt; they live from the interest margin. REOCs are ordinary taxed companies, often developers, which may retain profits and choose activities freely.', ['ownership', 'lending', 'free but taxed']],
      ['How is NAVPS estimated?', 'Next year’s cash NOI (non-cash rent removed, full-year effect of acquisitions and growth included) is divided by a market cap rate. Cash, receivables, land and other tangible assets are added; goodwill and deferred items are left out. Debt and other liabilities at market value are subtracted, and the result is divided by the number of shares.', ['cash NOI', 'cap rate', 'without goodwill']],
      ['Why are FFO and AFFO used instead of net earnings?', 'Accounting depreciation assumes that buildings lose value evenly, while in reality it is often maintained or grows, so earnings underestimate performance. FFO adds depreciation back and removes gains and losses from sales. AFFO also deducts non-cash rent and the expenses needed to maintain earning power, thus it is closer to cash available for distribution.', ['depreciation', 'one-off gains', 'maintenance']],
      ['What are the strengths and weaknesses of the valuation approaches?', 'NAV rests on market prices of buildings but depends on the cap rate and leaves out the value of management. P/FFO is widespread but ignores maintenance expenditure. P/AFFO is better in theory but not uniformly defined. Dividend discount models fit stable high distributions but are sensitive to assumptions.', ['NAV', 'P/FFO and P/AFFO', 'DCF']],
      ['When is direct ownership preferable to listed securities?', 'If the investor has large capital and a long horizon, wants control over management, financing and taxes, and wishes for lower correlation with shares and an illiquidity premium. Listed securities are better for small amounts, need for liquidity, quick diversification and transparency.', ['control', 'illiquidity premium', 'size and horizon']],
    ],
    probs: [
      ['NAVPS', 'Cash NOI of the next year 96 million, cap rate 6%, cash and receivables 45, land 25, goodwill 30, debt 620, other liabilities 50. 40 million shares; price 28. Premium or discount?', [
        ['Buildings', T`$$96/0.06 = 1\,600$$`],
        ['NAV', T`$$1\,600 + 45 + 25 - 620 - 50 = 1\,000$$ Goodwill is left out.`],
        ['Per share', T`$$1\,000/40 = 25.00;\qquad 28/25 - 1 = 12\%\ \text{premium}$$`]]],
      ['FFO and AFFO', 'Net earnings 72, depreciation 94, gain from sale 18, straight-line rent adjustment 9, maintenance capex and leasing commissions 27. 50 million shares.', [
        ['FFO', T`$$72 + 94 - 18 = 148;\qquad 148/50 = 2.96$$`],
        ['AFFO', T`$$148 - 9 - 27 = 112;\qquad 112/50 = 2.24$$`]]],
      ['Multiples', 'For the previous REIT the sector has P/FFO 14, P/AFFO 18. Values? The price is 39: P/AFFO?', [
        ['P/FFO', T`$$14\cdot 2.96 = 41.44$$`],
        ['P/AFFO', T`$$18\cdot 2.24 = 40.32$$`],
        ['Own multiple', T`$$39/2.24 = 17.4$$ A little cheaper than the sector.`]]],
      ['Dividend model', 'Dividends 1.80 and 1.95 in the next two years, afterwards growth of 3%, required return 8.5%.', [
        ['Terminal value', T`$$\frac{1.95\cdot 1.03}{0.085 - 0.03} = 36.52$$`],
        ['Value', T`$$\frac{1.80}{1.085} + \frac{1.95 + 36.52}{1.085^2} = 1.66 + 32.68 = 34.34$$`]]],
    ],
    vignette: '<p><b>Case.</b> Selim Okonkwo-Reyes analyses Larkfield REIT (hospitals and clinics). Last year’s NOI 210 million, of which non-cash rent 10; a building bought in July will contribute another 8 in a full year. Expected growth 3%. Market cap rate 7%. Cash and land 100, goodwill 60, debt 1,250, other liabilities 110 million. 75 million shares, price 23. Net earnings 95, depreciation 88, gains from sales 21, maintenance capex and leasing costs 25 million. The sector’s P/AFFO is 15.</p>',
    mcq: [
      ['Cash NOI of the next year:', ['214.2 million', '216.3 million', '224.5 million'], 0, '(210 − 10 + 8)·1.03.'],
      ['NAV per share:', ['24.0', '24.8', '40.8'], 0, '(3,060.6 + 100 − 1,360)/75.'],
      ['The share is traded:', ['at a discount to NAV', 'at a premium to NAV', 'at NAV'], 0, '23 below 24.0.'],
      ['FFO per share:', ['2.16', '2.72', '1.27'], 0, '162/75.'],
      ['AFFO per share:', ['1.69', '1.83', '2.16'], 0, '(162 − 10 − 25)/75.'],
      ['Value on the basis of P/AFFO:', ['25.4', '32.4', '27.4'], 0, '15·1.693.'],
      ['Goodwill in NAV:', ['is added', 'is left out', 'is added at half value'], 1, 'NAV values the buildings directly at market prices. Goodwill cannot be sold on its own, so it is not added.'],
      ['Which reinvests its profits freely?', ['equity REIT', 'mortgage REIT', 'REOC'], 2, 'A real estate operating company is not bound to the high distribution required of REITs. In return it pays corporate tax.'],
      ['The most frequent criticism of P/FFO:', ['it ignores maintenance capital expenditure', 'it contains gains from sales', 'it deducts depreciation'], 0, 'FFO adds back depreciation in full, although roofs and lifts must actually be renewed. AFFO deducts these costs.'],
      ['In the first year of a lease with rising rent, booked rent compared with cash rent is:', ['higher', 'lower', 'the same'], 0, 'Accounting spreads the total rent evenly over the lease. At the beginning the average exceeds the rent actually paid, so AFFO deducts the difference.'],
      ['Compared with direct ownership, listed real estate has:', ['higher correlation with shares', 'more control', 'lower liquidity'], 0, 'It is traded on the exchange and shares the mood of the stock market in the short run. Liquidity, on the other hand, is much better than for direct ownership.'],
      ['The high distribution requirement leads to:', ['frequent issues of shares', 'high retained earnings', 'fast internal growth'], 0, 'Since most profits must be paid out, growth can hardly be financed internally. New buildings require new shares or debt.'],
    ],
    sum: {
      formulas: [['NAVPS', '(cash NOI / cap rate + other tangible assets − liabilities) / shares', 'without goodwill, deferred items'], ['FFO', 'net earnings + depreciation − gains + losses from sales', ''], ['AFFO', 'FFO − non-cash rent − maintenance capex − leasing costs', ''], ['value from multiples', 'sector P/FFO × FFO per share', 'the same with AFFO'], ['dividend model', T`$\sum \dfrac{D_t}{(1+r)^t} + \dfrac{D_{n+1}}{(r-g)(1+r)^n}$`, '']],
      mistakes: [['Goodwill counted in NAV.', 'Leave it out.'], ['Gains from sales added to FFO.', 'Subtract them.'], ['Non-cash rent left in the NOI.', 'Only cash.'], ['Past NOI divided by the cap rate.', 'NOI of the next year.']],
      terms: [['NAVPS', 'net asset value per share'], ['straight-line rent', 'average rent over the lease'], ['leasing commissions', 'fee for finding tenants'], ['CMBS', 'security backed by commercial mortgages'], ['same-store growth', 'growth of the same buildings'], ['illiquidity premium', 'extra return for being locked in']],
      goals: [['Types, advantages, disadvantages', '<a href="#rt-type">Part 1</a>, T1, T5'], ['NAVPS', '<a href="#rt-nav">Part 2</a>, T2, P1'], ['FFO and AFFO', '<a href="#rt-ffo">Part 3</a>, T3, P2'], ['Value of a REIT share', '<a href="#rt-val">Part 4</a>, T4, P3–P4']],
      note: 'The 2027 reading has its own chapter: <a href="#/cfa2alt/relisted">Listed Real Estate Securities</a>. Previous: <a href="#/cfa2alt/realestate">Real Estate Investments</a>. Next: <a href="#/cfa2alt/hedge">Hedge Fund Strategies</a>.',
    },
    defs: { D: ['Dividend', 'The index is the year.'], r: ['Required return', ''], g: ['Growth of dividends in the last stage', ''], F: ['Funds from operations', ''], A: ['Adjusted funds from operations', ''], N: ['Net asset value per share', ''] },
    symbols: [['D_t', 'D'], ['D_{n+1}', 'D'], ['r', 'r'], ['g', 'g'], ['FFO', 'F'], ['AFFO', 'A'], ['NAVPS', 'N']],
    terms: [['cap rate', 'Net operating income of the next year divided by value.'], ['NOI', 'Net operating income: rent collected minus operating expenses.'], ['goodwill', 'Premium paid over net assets in an acquisition.'], ['tranches', 'Slices of a security with different seniority.'], ['liquidity', 'Being able to trade quickly without moving the price.'], ['capex', 'Capital expenditure.'], ['EPS', 'Earnings per share.']],
  });
})();
