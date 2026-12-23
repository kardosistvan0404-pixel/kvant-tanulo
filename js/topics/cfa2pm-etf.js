/* CFA Level II · Portfolio Management · Exchange-Traded Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, pct, rng, normal, sdev, mean, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizArb(root) {
    const f = frame(root, 'Creation and redemption: who keeps the price at NAV?', 'Creation unit: 50,000 shares of the ETF. The basket costs 40 per ETF share.');
    const p = slider(f.ctr, { label: 'Price of the ETF on the exchange', min: 39, max: 41, step: 0.02, value: 40.3, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Cost of trading the basket, per share', min: 0, max: 0.4, step: 0.01, value: 0.08, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Fee per creation unit', min: 0, max: 5000, step: 250, value: 1500, format: n0 }, upd);
    function upd() {
      const t = c.value + e.value / 50000, d = p.value - 40, g = Math.abs(d) - t, lo = 40 - t, hi = 40 + t;
      draw(f.plot, { height: 130, autoFit: false, x: { domain: [39, 41], label: 'Price', format: n1 }, y: { domain: [0, 1], format: () => '' }, series: [{ type: 'segment', from: [lo, 0.5], to: [hi, 0.5], color: C3, width: 10 }, { type: 'vline', value: 40, color: MUTED }, { type: 'points', data: [[p.value, 0.5]], color: C4, r: 9 }] });
      f.out.innerHTML = `<span>Band without arbitrage: <b>${n2(lo)} to ${n2(hi)}</b></span><span>${g <= 1e-9 ? 'Inside the band: nothing happens' : d > 0 ? `<b>Creation:</b> buy the basket, sell the ETF: profit ${n0(g * 50000)}` : `<b>Redemption:</b> buy the ETF, sell the basket: profit ${n0(g * 50000)}`}</span>`;
      explain(f.calc, [
        ['Premium or discount:', T`\frac{${F(p.value, 2)} - 40}{40} = ${P(d / 40, 2)}`],
        ['Costs per share:', T`${F(c.value, 2)} + \frac{${F(e.value, 0)}}{50\,000} = ${F(t, 3)}`],
        ['Profit on one unit:', T`50\,000\cdot(${F(Math.abs(d), 2)} - ${F(t, 3)}) = ${F(g * 50000, 0)}`],
        ['When authorized participants sell the ETF, its price falls, until it is back inside the band.', null],
      ]);
    }
    upd();
  }

  function vizTrack(root) {
    const f = frame(root, 'Tracking difference and tracking error', 'Daily difference between fund and index over a year.');
    const e = slider(f.ctr, { label: 'Yearly expense ratio', min: 0, max: 0.01, step: 0.0005, value: 0.002, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Sampling: daily deviation', min: 0, max: 0.001, step: 0.00005, value: 0.0002, format: pct(3) }, upd);
    const l = slider(f.ctr, { label: 'Income from securities lending', min: 0, max: 0.005, step: 0.0005, value: 0.0005, format: p2 }, upd);
    let seed = 3; button(f, 'New year', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), D = Array.from({ length: 250 }, () => (l.value - e.value) / 250 + s.value * normal(R)), cu = []; D.reduce((a, x) => { cu.push(a + x); return a + x; }, 0);
      const te = sdev(D) * Math.sqrt(250), td = cu[249], h = Math.max(0.002, ...cu.map(Math.abs)) * 1.15;
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, 250], label: 'Trading days', format: n0 }, y: { domain: [-h, h], label: 'Cumulative difference', format: p1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: cu.map((x, i) => [i + 1, x]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Tracking difference in the year: <b>${p2(td)}</b></span><span>Tracking error: <b>${p2(te)}</b></span>`;
      explain(f.calc, [
        ['Expected difference:', T`${P(l.value, 2)} - ${P(e.value, 2)} = ${P(l.value - e.value, 2)}`],
        ['Tracking error: standard deviation of daily differences, annualized.', T`${P(sdev(D), 3)}\cdot\sqrt{250} = ${P(te, 2)}`],
        [s.value === 0 ? 'Without sampling the tracking error is zero, although the fund lags every day by its costs. So tracking error does not say how much we lag.' : 'Tracking error does not tell whether the fund was better or worse than the index, only how unevenly it followed.', null],
      ]);
    }
    upd();
  }

  function vizSpread(root) {
    const f = frame(root, 'What is the bid–ask spread of an ETF made of?', 'In hundredths of a percent.');
    const c = slider(f.ctr, { label: 'Creation, redemption and trading cost', min: 0, max: 30, step: 1, value: 6, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Spread of the securities in it', min: 0, max: 100, step: 1, value: 20, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk premium until the hedge', min: 0, max: 30, step: 1, value: 5, format: n0 }, upd);
    const o = slider(f.ctr, { label: 'Chance of an opposite order on the exchange', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    function upd() {
      const m = 2, d = (c.value + u.value) * o.value, t = c.value + u.value + r.value + m - d, X = [['Creation, trading', c.value, C1], ['Spread of the content', u.value, C4], ['Risk premium', r.value, C5], ['Dealer’s margin', m, MUTED], ['Saved by netting orders', -d, C3], ['Spread of the ETF', t, C2]], M = Math.max(...X.map(x => Math.abs(x[1])), 1);
      f.plot.innerHTML = bars(X.map(x => ({ label: x[0], w: Math.abs(x[1]) / M * 100, color: x[2], text: n1(x[1]) })));
      f.out.innerHTML = `<span>Spread of the ETF: <b>${n1(t)}</b> bp</span><span>${t < u.value ? 'Narrower than that of the securities in it' : 'Wider than that of the securities in it'}</span>`;
      explain(f.calc, [
        ['Sum of costs without netting:', T`${c.value} + ${u.value} + ${r.value} + ${m} = ${c.value + u.value + r.value + m}`],
        ['If the dealer finds an opposite order on the exchange, nothing has to be bought:', T`${P(o.value, 0)}\cdot(${c.value} + ${u.value}) = ${F(d, 1)}`],
        ['This is why an actively traded bond ETF may be cheaper to trade than the bonds themselves.', null],
      ]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'Which ETF is cheaper? It depends on how long we hold it', 'Both follow the same index.');
    const a = slider(f.ctr, { label: 'A: fee per year', min: 0, max: 0.01, step: 0.0005, value: 0.001, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'A: spread', min: 0, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'B: fee per year', min: 0, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'B: spread', min: 0, max: 0.01, step: 0.0005, value: 0.0005, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Holding period, months', min: 1, max: 60, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const t = h.value / 12, g = (x, y, z) => x * z + y + 0.0002, A = g(a.value, b.value, t), B = g(c.value, d.value, t), X = linspace(0, 60, 60), x = (b.value - d.value) / (c.value - a.value) * 12, hi = Math.max(g(a.value, b.value, 5), g(c.value, d.value, 5));
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, 60], label: 'Months', format: n0 }, y: { domain: [0, hi * 1.05], label: 'Total cost', format: p1 }, legend: [{ label: 'ETF A', color: C1 }, { label: 'ETF B', color: C4 }], series: [{ type: 'line', data: X.map(m => [m, g(a.value, b.value, m / 12)]), color: C1, width: 3 }, { type: 'line', data: X.map(m => [m, g(c.value, d.value, m / 12)]), color: C4, width: 3 }, { type: 'vline', value: h.value, color: C2 }] });
      f.out.innerHTML = `<span>A: <b>${pct(3)(A)}</b></span><span>B: <b>${pct(3)(B)}</b></span><span>Equal at: <b>${isFinite(x) && x > 0 ? n1(x) + ' months' : 'never'}</b></span>`;
      explain(f.calc, [
        ['Cost for the whole period = fee × time + one full spread (half when buying, half when selling) + commissions of 0.02%.', T`${P(a.value, 2)}\cdot\frac{${h.value}}{12} + ${P(b.value, 2)} + 0.02\% = ${P(A, 3)}`],
        ['The same for B:', T`${P(c.value, 2)}\cdot\frac{${h.value}}{12} + ${P(d.value, 2)} + 0.02\% = ${P(B, 3)}`],
        ['Tactical investors look at the spread, long-term ones at the fee.', null],
      ]);
    }
    upd();
  }

  function vizLevd(root) {
    const f = frame(root, 'A misunderstood product: the daily leveraged ETF', 'Doubles the return of the index every day. The index alternates between a rise and a fall, ending where it began.');
    const L = slider(f.ctr, { label: 'Leverage', min: -3, max: 3, step: 1, value: 2, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Daily move', min: 0.005, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Days', min: 10, max: 120, step: 10, value: 60, format: n0 }, upd);
    function upd() {
      const I = [100], E = [100]; for (let i = 1; i <= n.value; i++) { const r = i % 2 ? m.value : 1 / (1 + m.value) - 1; I.push(I[i - 1] * (1 + r)); E.push(E[i - 1] * (1 + L.value * r)); }
      const all = I.concat(E), lo = Math.min(...all), hi = Math.max(...all);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, n.value], label: 'Days', format: n0 }, y: { domain: [lo - 3, hi + 3], label: 'Value', format: n0 }, legend: [{ label: 'index', color: MUTED }, { label: 'leveraged ETF', color: C2 }], series: [{ type: 'line', data: I.map((x, i) => [i, x]), color: MUTED, width: 2 }, { type: 'line', data: E.map((x, i) => [i, x]), color: C2, width: 3 }] });
      const k = E[2] / 100 - 1, r2 = 1 / (1 + m.value) - 1;
      f.out.innerHTML = `<span>Index: <b>${n1(I[n.value])}</b></span><span>ETF: <b>${n1(E[n.value])}</b></span><span>Loss of two days: <b>${p2(k)}</b></span>`;
      explain(f.calc, [
        ['Two days: a rise, then a fall back.', T`(1 + ${L.value}\cdot ${P(m.value, 1)})(1 ${L.value < 0 ? '+' : '-'} ${Math.abs(L.value)}\cdot ${P(Math.abs(r2), 2)}) - 1 = ${P(k, 2)}`],
        [`${n.value / 2} times:`, T`(1 ${k < 0 ? '-' : '+'} ${P(Math.abs(k), 2)})^{${n.value / 2}} = ${F(E[n.value] / 100, 3)}`],
        ['The fund keeps its promise every day. The error is the holder’s, who believes it applies to months: this is expectation-related risk.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2pm/etf', level: 'II',
    kicker: 'CFA Level II · Portfolio Management',
    title: 'Exchange-Traded Funds: Mechanics and Applications',
    lead: 'A fund that can be traded like a share. Who takes care that its price does not run away from the value of what is in it? Not the fund manager, but a few large dealers, out of self-interest. This chapter shows their machinery, and then the costs and risks which are not in the brochure.',
    tex: T`\text{premium} = \frac{\htmlClass{c-beta}{P_{ETF}} - \htmlClass{c-prem}{NAV}}{NAV}`,
    legend: [['c-beta', 'price on the exchange'], ['c-prem', 'value of the securities in the fund, per share']],
    story: [
      ['ef-mech', '<rect x="12" y="20" width="30" height="26" fill="none" stroke="currentColor" stroke-width="3"/><path d="M18 28 H36 M18 36 H36" stroke="currentColor" stroke-width="3"/><path d="M50 26 H72 M66 20 L73 26 L66 32 M72 42 H50 M56 36 L49 42 L56 48" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><circle cx="94" cy="33" r="14" fill="var(--hero-accent)"/>', 'Mechanics', 'Creation, redemption'],
      ['ef-track', '<path d="M12 48 L40 34 L66 38 L106 12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 52 L40 39 L66 42 L106 19" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Tracking', 'Difference and error'],
      ['ef-cost', '<path d="M20 16 H100 M20 48 H100" stroke="currentColor" stroke-width="3"/><path d="M60 20 V44 M54 26 L60 19 L66 26 M54 38 L60 45 L66 38" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Spreads and costs', 'Premium, holding period'],
      ['ef-use', '<circle cx="60" cy="32" r="14" fill="var(--hero-accent)"/><circle cx="22" cy="18" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="98" cy="18" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="98" cy="48" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="22" cy="48" r="8" fill="none" stroke="currentColor" stroke-width="3"/>', 'Risks and uses', 'ETN, core, tactics'],
    ],
    secs: [
      ['ef-theory', 'Theory', 'Theory: a fund with two markets', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>ETF</b><p>Exchange-traded fund, usually following an index.</p></div>
<div><b>NAV</b><p>Net asset value per share: what the content is worth.</p></div>
<div><b>iNAV</b><p>Indicative NAV, published during the trading day.</p></div>
<div><b>Authorized participant (AP)</b><p>Large dealer who may exchange baskets for shares with the fund.</p></div>
<div><b>Creation basket</b><p>List of securities to be delivered for new shares.</p></div>
<div><b>Creation unit</b><p>Smallest amount, typically 50,000 shares.</p></div>
<div><b>Primary market</b><p>AP ↔ fund, in kind.</p></div>
<div><b>Secondary market</b><p>Investors with each other, on the exchange.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>After the crash of 1987 a report of the American regulator remarked in passing that a single product representing the whole market might have softened the fall. <b>Nathan Most</b>, who had earlier traded in coconut oil, recognised the similarity to warehouse receipts: goods stay in the warehouse, only the paper changes hands. From this came the first American ETF in January 1993, on the S&amp;P 500 (SPY). Canada had been faster, in 1990. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>If an ETF is dearer than its content, the AP buys the content, exchanges it for ETF shares, and sells these. If cheaper, the reverse. No one is asked to do this: it brings profit. The price therefore stays inside a narrow band around NAV, whose width is the cost of the exchange.</p>
<deal mech>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The securities can be traded.</b> If their market is closed or frozen, no arbitrage takes place, and the price may be far from NAV.</p>
<p><b>2. APs want to participate.</b> They have a right, not an obligation. In March 2020 many bond ETFs traded several percent below NAV.</p>
<p><b>3. NAV is correct.</b> With old bond prices the ETF price is often the better information.</p>
<p><b>4. The holder knows the product.</b> A daily leveraged ETF does not double the return of a year.</p>
</div>`],
      ['ef-mech', 'Mechanics', 'Creation, redemption and trading', T`
<viz arb>
<h3>Advantages of exchange in kind</h3>
<div class="compare"><div><h4>Cost</h4><p>Only the one who trades pays, through the spread. In an ordinary open-end fund the remaining holders also pay for the entry and exit of others.</p></div><div><h4>Tax</h4><p>The fund does not sell securities, but hands them over. So no capital gain arises for the others (“tax fairness”). The manager can even give away the lots bought most cheaply.</p></div></div>
<h3>Settlement and trading venue</h3>
<table class="t"><tr><th>United States</th><th>Europe</th></tr>
<tr><td>one central clearing house and depository; settlement one day after trading since 2024 (older books: two)</td><td>many exchanges and nearly thirty depositories; most trades over the counter, between institutions: wider spreads</td></tr></table>
<p>Market makers may have a few more days to deliver, so that there is time for creation.</p>`],
      ['ef-track', 'Tracking', 'How well does it follow the index?', T`
<viz track>
<table class="t"><tr><th>Cause of deviation</th><th>Explanation</th></tr>
<tr><td>Fees and expenses</td><td>constant lag</td></tr>
<tr><td>Sampling, optimisation</td><td>not every security is bought: cheaper, but uneven</td></tr>
<tr><td>Depositary receipts, other ETFs</td><td>different trading hours, different price</td></tr>
<tr><td>Changes in the index</td><td>the fund trades at other prices or times</td></tr>
<tr><td>Rules and taxes</td><td>withholding tax on dividends, limits on holdings</td></tr>
<tr><td>Accounting</td><td>exchange rates and valuation times differ</td></tr>
<tr><td>Management</td><td>securities lending (+), cash, futures</td></tr></table>
<div class="box key"><b>Two numbers.</b> Tracking <i>difference</i>: return of the fund minus return of the index, how much I lag. Tracking <i>error</i>: standard deviation of this, how evenly. A median 12-month rolling difference compared with the expense ratio tells the most to a long-term holder.</div>`],
      ['ef-cost', 'Spreads and costs', 'Spread, premium, total cost of holding', T`
<viz spread>
<h3>Premium and discount</h3>
<div class="compare"><div><h4>Time difference</h4><p>A Japanese ETF is traded in New York while Tokyo sleeps. NAV is calculated from yesterday’s closing prices, the ETF price already contains the news of today.</p></div><div><h4>Stale prices</h4><p>High-yield bonds may not trade for days. The ETF does: its price shows where bonds could really be sold.</p></div></div>
<viz cost>`],
      ['ef-use', 'Risks and uses', 'Risks and uses in a portfolio', T`
<table class="t"><tr><th>Risk</th><th>What is it?</th></tr>
<tr><td>Counterparty</td><td>an ETN is an unsecured debt of a bank: no securities behind it. Also swap-based funds, securities lending</td></tr>
<tr><td>Settlement</td><td>funds with OTC derivatives</td></tr>
<tr><td>Fund closure</td><td>few assets, new rules, competition, merger: tax and costs at a bad time. “Creation halt”: no new shares, the ETN is torn away from its value</td></tr>
<tr><td>Expectation</td><td>leveraged and inverse products</td></tr></table>
<viz levd>
<h3>What are they used for?</h3>
<table class="t"><tr><th>Purpose</th><th>Examples</th></tr>
<tr><td>Efficient portfolio management</td><td>investing cash flows (liquidity management), rebalancing, filling gaps (portfolio completion), change of manager (transition)</td></tr>
<tr><td>Exposure to asset classes</td><td>core holdings; tactical overweight of a sector or country</td></tr>
<tr><td>Active strategies</td><td>smart beta, factor rotation, risk management (low volatility, currency-hedged), actively managed ETFs</td></tr></table>`],
      ['ef-prac', 'In practice', 'How is it done in practice? Choosing an emerging market ETF', T`
<ol class="steps">
<li><b>Task</b><span class="who">portfolio manager</span><p>30 million into emerging market shares, horizon at least four years.</p></li>
<li><b>Three candidates</b><p>Fees 0.09%, 0.18%, 0.68%.</p></li>
<li><b>Tracking difference</b><span class="who">analyst</span><p>Median of rolling 12 months: −0.31%, −0.22%, −0.80%. The cheapest is not the best: it suffers more from withholding tax.</p></li>
<li><b>Liquidity</b><p>Ratio of daily turnover to assets, spread: 0.02% for the second. But an order of 30 million is several days’ turnover on the screen.</p></li>
<li><b>Order</b><span class="who">trader</span><p>Not on the exchange, but price requests to three APs. Best offer: 0.05% above iNAV.</p></li>
<li><b>What happens behind?</b><p>The AP buys the basket and creates twelve units.</p></li>
<li><b>Check a year later</b><p>−0.24%. Remains in the portfolio.</p></li>
</ol>`],
    ],
    deals: {
      mech: { w: 740, h: 205, aria: 'Primary and secondary market of an ETF', nodes: { A: { x: 100, y: 55, label: 'ETF issuer', sub: 'manages the fund', kind: 'bank', w: 145 }, B: { x: 390, y: 55, label: 'Authorized participant', sub: 'large dealer', kind: 'me', w: 185 }, C: { x: 650, y: 55, label: 'Investors', sub: 'on the exchange', kind: 'mkt', w: 135 }, D: { x: 390, y: 160, label: 'Securities market', sub: 'the content', kind: 'mkt', w: 170 } }, edges: [{ from: 'A', to: 'B', label: 'ETF shares', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: 'basket', color: 'c4', lane: 1 }, { from: 'B', to: 'C', label: 'ETF', color: 'c1', lane: 1 }, { from: 'C', to: 'B', label: 'money', color: 'c3', lane: 1 }, { from: 'D', to: 'B', label: 'securities', color: 'c4' }], caption: 'Left: primary market, exchange in kind. Right: secondary market, for money. Redemption runs in the opposite direction.' },
    },
    viz: { arb: vizArb, track: vizTrack, spread: vizSpread, cost: vizCost, levd: vizLevd },
    qa: [
      ['Describe the creation and redemption process and its role.', 'Authorized participants deliver the creation basket to the issuer and receive ETF shares, or give back shares and receive the redemption basket. If the ETF is dearer than its content, they create and sell shares, if cheaper, they buy and redeem them. The profit motive thus keeps the price within a band around NAV determined by transaction costs.', ['authorized participants', 'in kind', 'arbitrage band']],
      ['Why does tracking error differ from tracking difference, and what causes them?', 'Tracking difference is the difference in return, tracking error is its annualized standard deviation; the latter does not show direction. Causes: fees, sampling, depositary receipts, index changes, taxes and regulation, accounting differences, and operations such as securities lending, which can even improve return.', ['difference vs. standard deviation', 'fees', 'sampling']],
      ['What determines the bid–ask spread of an ETF?', 'Creation and redemption costs, the spreads of the underlying securities, the risk premium for hedging until the close, and the dealer’s margin raise it; the probability of an offsetting order on the secondary market lowers it. So a heavily traded ETF can have a narrower spread than its content.', ['costs of creation', 'underlying spread', 'offsetting orders']],
      ['When is a premium or discount not a pricing error?', 'If the market of the underlying securities is closed, or they are rarely traded, NAV is calculated from old prices, while the ETF price already contains new information. In such cases the ETF is a means of price discovery, and the apparent premium or discount comes from the staleness of NAV.', ['time zones', 'stale pricing', 'price discovery']],
      ['What is the difference between an ETF and an ETN in risk?', 'An ETF owns the assets, separate from the issuer. An ETN is an unsecured debt of a bank that promises the return of an index: if the bank fails, the holder is an ordinary creditor, even if the index has risen. Moreover, if creation is halted, the price of the ETN may move far from its value.', ['ownership of assets', 'counterparty risk', 'creation halt']],
    ],
    probs: [
      ['Arbitrage', 'NAV 62.00, ETF price 61.60, basket trading cost 0.10 per share, redemption fee 2,000 per 50,000 shares. What does the AP do, with what profit?', [
        ['Discount', T`$$(61.60 - 62.00)/62.00 = -0.65\%$$`],
        ['Cost', T`$$0.10 + 2\,000/50\,000 = 0.14$$`],
        ['Result', T`Buys the ETF, redeems it, sells the basket: $50\,000\cdot(0.40 - 0.14) = 13\,000$ per unit.`]]],
      ['Tracking error', 'Standard deviation of daily tracking differences 0.012%, 250 days, yearly difference −0.25%. Tracking error, interpretation?', [
        ['Annualized', T`$$0.012\%\cdot\sqrt{250} = 0.19\%$$`],
        ['Interpretation', T`The fund lagged by $0.25\%$, and did so fairly evenly.`]]],
      ['Total cost', 'ETF with a fee of 0.12%, spread 0.10%, commission 0.03% per trade. Cost of holding for 3 months and for 5 years, per year?', [
        ['Trading, once in and out', T`$$0.10 + 2\cdot 0.03 = 0.16\%$$`],
        ['3 months', T`$$0.12\cdot 0.25 + 0.16 = 0.19\%\ \rightarrow\ 0.76\%\text{ a year}$$`],
        ['5 years', T`$$0.60 + 0.16 = 0.76\%\ \rightarrow\ 0.152\%\text{ a year}$$`]]],
      ['Leveraged ETF', 'Three times daily leverage. The index rises by 5%, then falls by 4%. Return of the ETF and of the index?', [
        ['Index', T`$$1.05\cdot 0.96 - 1 = +0.8\%$$`],
        ['ETF', T`$$1.15\cdot 0.88 - 1 = +1.2\%$$ and not $+2.4\%$.`]]],
    ],
    vignette: '<p><b>Case.</b> Anselm Tadesse selects ETFs for a family office. Fund X follows a large-company index: price 80.24, NAV 80.00. For an AP the full cost of creation is 0.15 per share. Fund Y holds high-yield bonds, its price is 1.8% below NAV after a turbulent week. Product Z is an ETN on volatility. The office wants to hold X for 6 years, and use another fund (W) for a tactical move of one month: W1 has a fee of 0.05% and a spread of 0.20%, W2 a fee of 0.35% and a spread of 0.02% (no commissions).</p>',
    mcq: [
      ['Premium of fund X:', ['0.30%', '0.24%', '−0.30%'], 0, '0.24/80.'],
      ['The AP will:', ['create shares and sell them', 'redeem shares', 'do nothing'], 0, '0.24 > 0.15.'],
      ['Profit on a unit of 50,000 shares:', ['4,500', '12,000', '7,500'], 0, '0.09·50,000.'],
      ['The most probable reason for the discount of Y:', ['NAV contains stale bond prices', 'the management fee', 'creation of new shares'], 0, 'High-yield bonds are rarely traded in turbulent weeks, so NAV relies on old prices while the ETF is traded continuously. The ETF price is probably closer to the truth.'],
      ['The specific risk of Z:', ['default of the issuing bank', 'tracking error from sampling', 'withholding tax'], 0, 'An exchange-traded note is an unsecured debt of a bank. There is no portfolio behind it that would remain in a bankruptcy.'],
      ['For one month the cheaper one is:', ['W1', 'W2', 'they are equal'], 1, '0.204% against 0.049%.'],
      ['For the holding of X the most important number is:', ['management fee and tracking difference', 'spread', 'daily turnover'], 0, 'Over six years annual costs add up, while the spread is paid only once on purchase and once on sale.'],
      ['Tracking error is:', ['the difference between the returns of fund and index', 'the annualized standard deviation of daily differences', 'the difference between price and NAV'], 1, 'It measures how unevenly the fund follows the index. The mean of the differences is the tracking difference.'],
      ['The costs of creation and redemption are borne by:', ['all holders of the fund', 'those who trade', 'the issuer'], 1, 'The authorised participant passes costs on in the spread to those buying and selling. Other holders are not affected, unlike in a mutual fund.'],
      ['Exchange in kind is advantageous from the point of view of tax because:', ['the fund does not have to realise gains', 'dividends are tax free', 'the AP pays the tax of holders'], 0, 'The fund hands over securities, including those with the largest gains, instead of selling them. Remaining holders thus owe no tax on them.'],
      ['The spread of an ETF narrows if:', ['the probability of offsetting orders rises', 'the spread of the content widens', 'volatility rises'], 0, 'If the market maker can quickly pass a position on to someone else, less risk and hedging cost must be covered by the spread.'],
      ['Investing temporarily free money in an ETF is an example of:', ['liquidity management', 'portfolio completion', 'factor rotation'], 0, 'Free cash is invested in the market at once until it is finally used, so it does not hold back the return.'],
    ],
    sum: {
      formulas: [['premium, discount', T`$(P_{ETF} - NAV)/NAV$`, ''], ['AP’s profit', T`$n\,(|P_{ETF} - NAV| - \text{cost})$`, ''], ['tracking error', T`$\sigma_{\text{daily}}\cdot\sqrt{250}$`, ''], ['spread', '≤ creation cost + underlying spread + risk premium + margin − netting', ''], ['holding cost', 'fee × time + spread + 2 × commission', '']],
      mistakes: [['Tracking error = lag.', 'It is a standard deviation.'], ['The cheapest fee is the best.', 'Look at tracking difference and holding period.'], ['Discount = bargain.', 'Maybe NAV is stale.'], ['ETN = ETF.', 'The ETN is a debt.']],
      terms: [['AP', 'authorized participant'], ['creation unit', 'often 50,000 shares'], ['iNAV', 'indicative NAV during the day'], ['smart beta', 'index with rules other than market weight'], ['creation halt', 'no new shares are issued'], ['price discovery', 'finding the fair price by trading']],
      goals: [['Creation, redemption, trading', '<a href="#ef-mech">Part 1</a>, T1, P1'], ['Tracking error', '<a href="#ef-track">Part 2</a>, T2, P2'], ['Spreads, premium, costs', '<a href="#ef-cost">Part 3</a>, T3–T4, P3'], ['Risks, uses', '<a href="#ef-use">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Next: <a href="#/cfa2pm/factors">Using Multifactor Models</a>.',
    },
    defs: { P: ['Price of the ETF on the exchange', ''], N: ['Net asset value per share', ''], n: ['Number of shares in a creation unit', ''], s: ['Standard deviation of daily tracking differences', ''] },
    symbols: [['P_{ETF}', 'P'], ['NAV', 'N'], [T`\sigma_{\text{daily}}`, 's'], ['n', 'n']],
    terms: [['securities lending', 'Securities are lent to short sellers for a fee.'], ['depositary receipts', 'Certificates representing foreign shares.'], ['withholding tax', 'Tax deducted at the source.'], ['market makers', 'Dealers who continuously quote prices.'], ['basis point', 'One hundredth of a percentage point.'], ['over the counter', 'Traded directly between two parties.']],
  });
})();
