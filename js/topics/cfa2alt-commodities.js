/* CFA Level II · Alternative Investments · Commodities and Commodity Derivatives
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizStore(root) {
    const f = frame(root, 'Theory of storage: where does the curve get its shape?', 'Spot price 80. Everything as a yearly rate.');
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Storage cost', min: 0, max: 0.12, step: 0.005, value: 0.04, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Convenience yield', min: 0, max: 0.3, step: 0.005, value: 0.12, format: p1 }, upd);
    function upd() {
      const c = r.value + s.value - y.value, g = t => 80 * Math.exp(c * t), o = Math.abs(c) < 1e-9 ? 'flat' : c > 0 ? 'contango' : 'backwardation';
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 24], label: 'Months to delivery', format: n0 }, y: { domain: [45, 125], label: 'Price', format: n0 }, series: [{ type: 'hline', value: 80, color: MUTED }, { type: 'line', data: linspace(0, 24, 25).map(m => [m, g(m / 12)]), color: c > 0 ? C2 : C3, width: 3 }, { type: 'points', data: [0, 3, 6, 12, 18, 24].map(m => [m, g(m / 12)]), color: C4, r: 5 }] });
      f.out.innerHTML = `<span>The market is in <b>${o}</b></span><span>12-month futures: <b>${n2(g(1))}</b></span><span>Basis (spot − futures): <b>${n2(80 - g(1))}</b></span><span>Calendar spread, month 6 − month 12: <b>${n2(g(0.5) - g(1))}</b></span>`;
      explain(f.calc, [
        ['Holding costs money, but it is also useful: whoever has stock does not have to stop the factory.', T`F = S\cdot e^{(r + \text{storage} - \text{convenience})T}`],
        ['One year:', T`80\cdot e^{${P(r.value, 1)} + ${P(s.value, 1)} - ${P(y.value, 1)}} = ${F(g(1), 2)}`],
        [y.value > 0.15 ? 'Such a convenience yield is typical when stocks are almost empty: everybody wants it now.' : 'When the warehouses are full, the convenience yield is almost zero: the curve rises by the costs.', null],
      ]);
    }
    upd();
  }

  function vizTotal(root) {
    const f = frame(root, 'Three parts of the total return', 'Fully collateralized long futures position, one roll in the period.');
    const s = slider(f.ctr, { label: 'Change of the spot price', min: -0.2, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Expiring contract, price', min: 60, max: 100, step: 0.5, value: 80, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'New contract, price', min: 60, max: 100, step: 0.5, value: 82, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Share of the position rolled', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Yield on the collateral', min: 0, max: 0.03, step: 0.001, value: 0.008, format: p1 }, upd);
    function upd() {
      const ro = (n.value - w.value) / n.value * h.value, t = s.value + ro + c.value, X = [['Price return', s.value, C1], ['Roll return', ro, C4], ['Collateral return', c.value, C3], ['Total', t, t < 0 ? C2 : C5]], M = Math.max(...X.map(x => Math.abs(x[1])), 0.001);
      f.plot.innerHTML = bars(X.map(x => ({ label: x[0], off: x[1] < 0 ? 50 - Math.abs(x[1]) / M * 50 : 50, w: Math.abs(x[1]) / M * 50, color: x[2], text: p2(x[1]) })));
      const k = 1e6;
      f.out.innerHTML = `<span>Total return: <b>${p2(t)}</b></span><span>${w.value > n.value ? 'Contango: rolling costs money' : w.value < n.value ? 'Backwardation: rolling brings money' : 'Flat curve'}</span>`;
      explain(f.calc, [
        ['Roll return: sell the expiring one, buy the new one.', T`\frac{${F(n.value, 1)} - ${F(w.value, 1)}}{${F(n.value, 1)}}\cdot ${P(h.value, 0)} = ${P(ro, 2)}`],
        ['Together:', T`${PP(s.value, 1)} + ${PP(ro, 2)} + ${P(c.value, 1)} = ${P(t, 2)}`],
        ['For an unchanged exposure of 1 million the number of units changes on rolling:', T`\frac{1\,000\,000}{${F(n.value, 1)}} = ${F(k / n.value, 0)}\ \rightarrow\ \frac{1\,000\,000}{${F(w.value, 1)}} = ${F(k / w.value, 0)}`],
      ]);
    }
    upd();
  }

  function vizYears(root) {
    const f = frame(root, 'The oil price has not moved. Why did I lose half my money?', 'Every month the position is rolled. Collateral interest 2% a year.');
    const g = slider(f.ctr, { label: 'Spot price change per year', min: -0.1, max: 0.15, step: 0.01, value: 0, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Roll return per month', min: -0.03, max: 0.03, step: 0.0025, value: -0.0125, format: p2 }, upd);
    const y = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const N = y.value * 12, s = m => 100 * (1 + g.value) ** (m / 12), t = m => 100 * ((1 + g.value) ** (1 / 12) + r.value + 0.02 / 12) ** m, X = linspace(0, N, N + 1), hi = Math.max(...X.map(m => Math.max(s(m), t(m)))) * 1.1;
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, N], label: 'Months', format: n0 }, y: { domain: [0, hi], label: 'Value', format: n0 }, legend: [{ label: 'spot price', color: MUTED }, { label: 'futures investment', color: C1 }], series: [{ type: 'line', data: X.map(m => [m, s(m)]), color: MUTED, width: 2 }, { type: 'line', data: X.map(m => [m, t(m)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Spot price: <b>${n1(s(N))}</b></span><span>Futures investment: <b>${n1(t(N))}</b></span>`;
      explain(f.calc, [
        ['Return of one month:', T`${P((1 + g.value) ** (1 / 12) - 1, 2)} + ${PP(r.value, 2)} + ${P(0.02 / 12, 2)} = ${P(t(1) / 100 - 1, 2)}`],
        [`After ${N} months:`, T`100\cdot(1 + ${PP(t(1) / 100 - 1, 2)})^{${N}} \approx ${F(t(N), 1)}`],
        ['A small roll return repeated many times decides the result of long-term investors.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Commodity swaps', 'Notional 20 million. The long pays a fixed amount each month (total return and volatility swap), or a single premium (excess return swap).');
    const k = slider(f.ctr, { label: 'Kind', min: 0, max: 3, step: 1, value: 0, format: v => ['total return', 'excess return', 'basis', 'volatility'][v] }, upd);
    const a = slider(f.ctr, { label: 'Price at the start of the month', min: 60, max: 100, step: 0.5, value: 80, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Price at the end', min: 60, max: 100, step: 0.5, value: 82, format: n1 }, upd);
    const v = slider(f.ctr, { label: 'Realised volatility', min: 0.1, max: 0.6, step: 0.01, value: 0.34, format: p0 }, upd);
    function upd() {
      const R = b.value / a.value - 1, i = k.value, x = i === 0 ? (R - 0.002) * 2e7 : i === 1 ? Math.max(0, b.value - 81) / 81 * 2e7 : i === 2 ? (b.value - a.value - 1.2) * 250000 : (v.value - 0.3) * 100 * 50000;
      const t = [[[['Return of the price in the month:', T`\frac{${F(b.value, 1)}}{${F(a.value, 1)}} - 1 = ${P(R, 2)}`], ['Less the fixed monthly 0.20%, times the notional:', T`(${P(R, 2)} - 0.20\%)\cdot 20\,000\,000 = ${F(x, 0)}`]], 'price risk without buying futures'],
        [[['Benchmark price 81; only the part above it is paid:', T`\frac{\max(0;\ ${F(b.value, 1)} - 81)}{81}\cdot 20\,000\,000 = ${F(x, 0)}`], ['In a month below the benchmark nothing is paid.', null]], 'pays only above the benchmark'],
        [[['Here the first slider is the price of crude oil, the second that of jet fuel. The fixed difference agreed is 1.20, on 250,000 barrels.', T`(${F(b.value, 1)} - ${F(a.value, 1)} - 1.20)\cdot 250\,000 = ${F(x, 0)}`], ['An airline hedges crude oil with liquid futures and passes on the remaining difference with the swap.', null]], 'difference of two prices'],
        [[['Agreed volatility 30%; 50,000 per percentage point:', T`(${P(v.value, 0)} - 30\%)\cdot 100\cdot 50\,000 = ${F(x, 0)}`], ['The direction of the price does not matter, only how much it moves.', null]], 'pays for turbulence']][i];
      f.plot.innerHTML = bars([{ label: x < 0 ? 'The long pays' : 'The long receives', w: Math.min(100, Math.abs(x) / 5e6 * 100), color: x < 0 ? C2 : C3, text: n0(Math.abs(x)) }]);
      f.out.innerHTML = `<span>${['Total return swap', 'Excess return swap', 'Basis swap', 'Volatility swap'][i]}: <b>${t[1]}</b></span>`;
      explain(f.calc, t[0]);
    }
    upd();
  }

  function vizIndex(root) {
    const f = frame(root, 'Index construction: does rebalancing help?', 'Two commodities with equal weights at the start. One follows a pattern, the other stays at 100.');
    const k = slider(f.ctr, { label: 'Pattern', min: 0, max: 1, step: 1, value: 0, format: v => v ? 'up and down again' : 'one-way trend' }, upd);
    const a = slider(f.ctr, { label: 'Move per quarter', min: 0.05, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Quarters', min: 2, max: 12, step: 2, value: 8, format: n0 }, upd);
    function upd() {
      const A = [100], R = [100], B = [100]; for (let i = 1; i <= n.value; i++) { const r = k.value ? (i % 2 ? a.value : 1 / (1 + a.value) - 1) : a.value; A.push(A[i - 1] * (1 + r)); R.push(R[i - 1] * (1 + r / 2)); B.push((A[i] + 100) / 2); }
      const hi = Math.max(...B, ...R) * 1.08, lo = Math.min(95, ...R);
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [0, n.value], label: 'Quarters', format: n0 }, y: { domain: [lo, hi], label: 'Index', format: n0 }, legend: [{ label: 'rebalanced every quarter', color: C1 }, { label: 'never rebalanced', color: C4 }], series: [{ type: 'line', data: B.map((x, i) => [i, x]), color: C4, width: 3 }, { type: 'line', data: R.map((x, i) => [i, x]), color: C1, width: 3 }] });
      const e = n.value;
      f.out.innerHTML = `<span>Rebalanced: <b>${n1(R[e])}</b></span><span>Not rebalanced: <b>${n1(B[e])}</b></span><span>Better: <b>${R[e] > B[e] ? 'rebalancing' : 'letting it run'}</b></span>`;
      explain(f.calc, [
        [k.value ? 'Rebalancing sells after a rise and buys after a fall. If prices return, this is a gain again and again.' : 'Rebalancing sells every time what goes on rising. In a trend this is a loss.', null],
        ['Rebalanced, after two quarters:', T`100\cdot ${F(R[1] / 100, 4)}\cdot ${F(R[2] / R[1], 4)} = ${F(R[2], 2)}`],
        ['Not rebalanced, after two quarters:', T`\frac{${F(A[2], 2)} + 100}{2} = ${F(B[2], 2)}`],
      ]);
    }
    upd();
  }

  const vizSector = root => caseLab(root, 'Which sector is it?', 'Find the sector by its supply and demand.', [
    ['Demand follows weather in winter, transport overseas needs liquefaction at −162 °C, storage is dear.', 0, '', 'Natural gas: no processing is necessary for use, but transporting it is difficult.'],
    ['Can be stored for decades, demand follows construction and car production.', 1, '', 'Industrial metals: business cycle and huge fixed costs of mines and smelters.'],
    ['Sowing in spring, harvest in autumn; in the other hemisphere the other way round.', 2, '', 'Grains: seasonal supply, storable after harvest.'],
    ['If the price of maize rises, supply first grows, then shrinks for years.', 3, '', 'Livestock: with dear feed animals are slaughtered earlier, later fewer remain.'],
    ['A store of value for thousands of years, but also used in electronics.', 4, '', 'Precious metals: demand of investors in times of fear and inflation.'],
    ['Grown in a belt near the equator; frost or a fungus in one country moves the world price.', 5, '', 'Softs: coffee, cocoa, sugar, cotton.'],
  ], ['Energy', 'Industrial metals', 'Grains', 'Livestock', 'Precious metals', 'Softs']);

  KT.chapter({
    id: 'cfa2alt/commodities', level: 'II',
    kicker: 'CFA Level II · Alternative Investments',
    title: 'Commodities and Commodity Derivatives',
    lead: 'A barrel of oil pays no dividend and no interest, it only costs storage. What is there to gain with it? Most investors do not even buy oil, only a futures contract, and have to replace it every month. This small monthly step often decides more than the oil price itself.',
    tex: T`R = \text{price return} + \htmlClass{c-beta}{\text{roll return}} + \htmlClass{c-prem}{\text{collateral return}}`,
    legend: [['c-beta', 'gain or loss from replacing the expiring contract'], ['c-prem', 'interest on the money set aside']],
    story: [
      ['cm-sec', '<path d="M60 8 C48 26 42 34 42 42 A18 18 0 0 0 78 42 C78 34 72 26 60 8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M18 54 V30 M18 36 L10 28 M18 36 L26 28 M102 54 H88 V38 H102 Z" fill="none" stroke="currentColor" stroke-width="3"/>', 'Sectors and players', 'Life cycle, valuation'],
      ['cm-curve', '<path d="M14 44 C40 30 70 22 106 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 18 C40 30 70 42 106 48" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Shape of the curve', 'Three theories'],
      ['cm-ret', '<rect x="20" y="28" width="22" height="26" fill="currentColor" opacity=".6"/><rect x="50" y="14" width="22" height="40" fill="var(--hero-accent)"/><rect x="80" y="40" width="22" height="14" fill="currentColor"/>', 'Total return', 'Price, roll, collateral'],
      ['cm-swap', '<path d="M24 22 H94 M86 14 L96 22 L86 30 M96 44 H26 M34 36 L24 44 L34 52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Swaps and indexes', 'Access and construction'],
    ],
    secs: [
      ['cm-theory', 'Theory', 'Theory: an asset without cash flows', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Spot price</b><p>Price for immediate delivery.</p></div>
<div><b>Futures price</b><p>Price agreed today for later delivery.</p></div>
<div><b>Basis</b><p>Spot price − futures price.</p></div>
<div><b>Calendar spread</b><p>Nearer futures − farther futures.</p></div>
<div><b>Contango</b><p>Futures above the spot price. Basis negative.</p></div>
<div><b>Backwardation</b><p>Futures below the spot price. Basis positive.</p></div>
<div><b>Convenience yield</b><p>Benefit of having the stock at hand.</p></div>
<div><b>Rolling</b><p>Replacing the expiring contract by a later one.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In December 1993 the German company <b>Metallgesellschaft</b> announced losses of more than one billion dollars. It had promised customers oil at a fixed price for ten years, and hedged by buying futures that expired soon and were rolled every month. Then the curve turned from backwardation into contango, the oil price fell, and margin calls came in cash immediately, while gains on the customer contracts would have come only over years. In April 2020 something even stranger happened: storage was full, and an expiring oil contract was traded at −37 dollars. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>A share is worth the present value of its cash flows. A commodity has none: its value comes from what it will be sold for or used for, and holding it costs money. That is why its forward price may be higher than its spot price. For an investor in futures the shape of the curve matters just as much as the direction of the price.</p>
<deal roll>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Full collateral.</b> If we work with leverage, returns have to be scaled up, and margin calls may force us out.</p>
<p><b>2. The curve does not move when we roll.</b> Large index funds roll on known days, and others trade ahead of them.</p>
<p><b>3. Spot price ≈ price of the nearest futures.</b> A real spot price is not observable everywhere.</p>
<p><b>4. Convenience yield is a residual.</b> Nobody can observe it: we calculate it from prices.</p>
</div>`],
      ['cm-sec', 'Sectors and players', 'Sectors, life cycle, participants', T`
<table class="t"><tr><th>Sector</th><th>Storage</th><th>What moves it</th></tr>
<tr><td>Energy: crude oil</td><td>good, also underground</td><td>economy, politics, new technology, refining</td></tr>
<tr><td>Natural gas</td><td>expensive</td><td>weather, pipelines, by-product of oil</td></tr>
<tr><td>Refined products</td><td>short</td><td>summer travel, heating, refinery outages</td></tr>
<tr><td>Industrial metals</td><td>very long</td><td>GDP growth, building, large plants that cannot be stopped</td></tr>
<tr><td>Grains</td><td>after harvest</td><td>weather, biofuel, disease</td></tr>
<tr><td>Livestock</td><td>frozen meat</td><td>price of feed, disease, income growth</td></tr>
<tr><td>Precious metals</td><td>very long</td><td>inflation, fear, jewellery, industry</td></tr>
<tr><td>Softs</td><td>varies</td><td>weather near the equator, tastes</td></tr></table>
<viz sector>
<h3>Who is on the market?</h3>
<div class="compare"><div><h4>Hedgers and speculators</h4><p>Producers sell forward, users buy forward; both know the commodity. Speculators take over the risk: some have better information, others offer liquidity.</p></div><div><h4>Arbitrageurs, exchanges, analysts, regulators</h4><p>Whoever has warehouses can profit from prices that are too far apart. Exchanges organise trading, regulators watch over fairness.</p></div></div>`],
      ['cm-curve', 'Shape of the curve', 'Contango, backwardation and three theories', T`
<viz store>
<div class="fcard"><span class="flabel">Theory of storage</span>$$\text{futures} = \text{spot} + \text{storage costs} - \text{convenience yield}$$</div>
<table class="t"><tr><th>Theory</th><th>Claim</th><th>Weakness</th></tr>
<tr><td>Insurance (Keynes: “normal backwardation”)</td><td>Producers want to sell forward and pay for the certainty: futures are below the expected spot price.</td><td>Buying futures did not bring the extra return; many markets are in contango.</td></tr>
<tr><td>Hedging pressure</td><td>Producers dominate: backwardation. Users dominate: contango.</td><td>Producers are more exposed than users, both also speculate, pressure cannot be observed.</td></tr>
<tr><td>Storage</td><td>The level of stocks decides: full → contango, scarce → backwardation.</td><td>Convenience yield cannot be observed.</td></tr></table>`],
      ['cm-ret', 'Total return', 'Price, roll and collateral return', T`
<viz total>
<div class="fcard"><span class="flabel">Roll return</span>$$\frac{F_{\text{expiring}} - F_{\text{new}}}{F_{\text{expiring}}}\cdot \text{share rolled}$$</div>
<div class="box key"><b>Memory aid.</b> A long position earns by rolling in backwardation (buys the new one cheaper) and loses in contango (buys it dearer). For a short the reverse.</div>
<viz years>
<div class="box warn"><b>Rolling is not a sudden loss.</b> On the day of the roll nothing is lost: we have fewer units of a dearer contract. The loss comes later, as the dear contract slides down to the spot price.</div>`],
      ['cm-swap', 'Swaps and indexes', 'Commodity swaps and index construction', T`
<viz swap>
<h3>How are indexes built?</h3>
<table class="t"><tr><th>Question</th><th>Possibilities</th><th>Effect</th></tr>
<tr><td>What is in it?</td><td>12 to 40 commodities</td><td>broader index: more small, illiquid markets</td></tr>
<tr><td>Weights</td><td>world production; liquidity with caps; equal; committee</td><td>production weights: energy dominates</td></tr>
<tr><td>Rolling</td><td>always the nearest contract; or the one with the best roll return</td><td>optimised rolling reduces the loss in contango</td></tr>
<tr><td>Rebalancing</td><td>rarely or often</td><td>often: good in markets that swing, bad in trends</td></tr></table>
<table class="t"><tr><th>Index</th><th>Weights</th></tr>
<tr><td>S&amp;P GSCI</td><td>world production, much energy, nearest contracts</td></tr>
<tr><td>Bloomberg (BCOM)</td><td>liquidity and production, upper limits per sector</td></tr>
<tr><td>Deutsche Bank (DBLCI)</td><td>fixed weights, chooses the contract with the best roll</td></tr>
<tr><td>Refinitiv/CoreCommodity CRB; Rogers</td><td>decision of a committee</td></tr></table>
<viz index>`],
      ['cm-prac', 'In practice', 'How is it done in practice? A pension fund wants inflation protection', T`
<ol class="steps">
<li><b>Decision</b><span class="who">investment committee</span><p>3% of assets, 90 million, into commodities, against unexpected inflation.</p></li>
<li><b>Buying them?</b><p>Only gold could be stored sensibly. For the rest: derivatives.</p></li>
<li><b>Index</b><span class="who">consultant</span><p>One with production weights would be 60% energy. They choose one with upper limits.</p></li>
<li><b>Form</b><p>Total return swap with two banks, 45 million each, fee 0.14% a year.</p></li>
<li><b>Collateral</b><span class="who">treasury</span><p>The 90 million stays in short government securities: this is the collateral return.</p></li>
<li><b>First year</b><p>Price return +6.1%, roll return −4.8%, collateral +2.9%, fee −0.1%. Total +4.1%.</p></li>
<li><b>Question of a member</b><p>“The newspapers wrote that commodities rose by 6%?” “Yes. Contango cost us almost five.”</p></li>
<li><b>Change</b><p>An index version that may choose among contracts up to 12 months.</p></li>
</ol>`],
    ],
    deals: {
      roll: { type: 'cf', n: 3, ticks: ['month 1', 'month 2', 'month 3', 'month 4'], rowH: 84, left: 160, right: 70, aria: 'Rolling a futures position', rows: [{ name: 'March contract', sub: 'expires first', flows: [{ t: 0, v: 40, text: 'buy', color: 'c1' }, { t: 1, v: -40, text: 'sell', color: 'c2' }] }, { name: 'April contract', flows: [{ t: 1, v: 40, text: 'buy', color: 'c1' }, { t: 2, v: -40, text: 'sell', color: 'c2' }] }, { name: 'May contract', flows: [{ t: 2, v: 40, text: 'buy', color: 'c1' }, { t: 3, v: -40, text: 'sell', color: 'c2' }] }], caption: 'Nobody wants the barrels delivered. Before expiration the position is moved into the next contract.' },
    },
    viz: { sector: vizSector, store: vizStore, total: vizTotal, years: vizYears, swap: vizSwap, index: vizIndex },
    qa: [
      ['How does valuing commodities differ from valuing shares and bonds?', 'Shares and bonds have future cash flows, whose present value is their worth. Commodities pay nothing periodically; their value is the present value of the expected selling price or benefit of use, while storage and transport cost money. So the forward price can be above the spot price.', ['no periodic cash flows', 'storage costs', 'forward above spot possible']],
      ['Compare the three theories of commodity futures returns.', 'Insurance theory: producers pay buyers of futures for taking over price risk, so backwardation is normal. Hedging pressure hypothesis: users hedge too; the dominant side decides between backwardation and contango. Theory of storage: the relationship between storage cost and convenience yield, thus the level of stocks, gives the shape of the curve. None is complete, as hedging pressure and convenience yield are not observable.', ['Keynes, normal backwardation', 'short and long hedgers', 'stocks and convenience yield']],
      ['What are the components of the total return on a fully collateralized futures position?', 'Price return: change in the spot price. Roll return: relative price difference between the expiring and the new contract, positive in backwardation, negative in contango. Collateral return: the yield on securities deposited. Over the long run roll return may take away or even exceed the price return.', ['price', 'roll', 'collateral']],
      ['What swaps are used for commodities?', 'Total return swap: the long receives the total return of the commodity for a fee. Excess return swap: payment if the price exceeds a benchmark. Basis swap: difference between the prices of two commodities, typically between a liquid and an illiquid one. Volatility swap: the difference between realised and agreed volatility, regardless of the direction of prices.', ['total return', 'excess return', 'basis', 'volatility']],
      ['How does the construction of an index influence its return?', 'Weighting by production leads to dominance of energy, limits spread the risk. The rolling method may be mechanical or optimised, which matters most in contango. Frequent rebalancing helps in mean-reverting markets and harms in trending ones. The range of components and their liquidity also influence how investable the index is.', ['weights', 'rolling method', 'rebalancing']],
    ],
    probs: [
      ['Roll return', 'We roll 60% of the position from a contract at 412 into one at 425. Roll return on the whole position? Contango or backwardation?', [
        ['One contract', T`$$\frac{412 - 425}{412} = -3.16\%$$`],
        ['On the position', T`$$0.60\cdot(-3.16\%) = -1.89\%$$ Contango.`]]],
      ['Total return', 'Spot price from 58 to 61; the complete position is rolled from 60 into 58.80; collateral yield 0.6%. Total?', [
        ['Price', T`$$61/58 - 1 = 5.17\%$$`],
        ['Roll', T`$$(60 - 58.80)/60 = +2.00\%$$`],
        ['Total', T`$$5.17 + 2.00 + 0.60 = 7.77\%$$`]]],
      ['Curve and convenience yield', 'Spot 70, one-year futures 66.50. Interest and storage together 5% (simple). Shape? Basis? Implied convenience yield?', [
        ['Basis', T`$70 - 66.50 = +3.50$: backwardation.`],
        ['Costs', T`$70\cdot 1.05 = 73.50$ would be the price without convenience yield.`],
        ['Convenience yield', T`$73.50 - 66.50 = 7.00$, that is $10\%$ of the spot price. Stocks must be low.`]]],
      ['Total return swap', 'Notional 15 million, monthly fee 0.15%. The index rises by 2.4% in the first month, falls by 1.1% in the second. Payments?', [
        ['Month 1', T`$(2.4\% - 0.15\%)\cdot 15 = 0.3375$ million to the long.`],
        ['Month 2', T`$(-1.1\% - 0.15\%)\cdot 15 = -0.1875$ million: the long pays.`]]],
    ],
    vignette: '<p><b>Case.</b> Tove Mbeki manages the commodity exposure of a foundation. The spot price of copper rose from 9,000 to 9,270 in the quarter. The fund rolled its whole position from a contract at 9,250 into one at 9,342.5. Collateral yields 0.9% in the quarter. In natural gas the nearest contract is at 3.40, the next at 3.06. Stocks of gas are at a ten-year low. Tove is thinking of a total return swap on an index with a notional of 25 million; the monthly fee would be 0.12%. She says: “Statement 1: under insurance theory, contango is the normal state. Statement 2: an index weighted by world production contains a lot of energy.”</p>',
    mcq: [
      ['Price return of copper:', ['3.0%', '2.7%', '3.9%'], 0, '270/9,000.'],
      ['Roll return of copper:', ['−1.0%', '+1.0%', '−0.9%'], 0, '−92.5/9,250.'],
      ['Total return of copper:', ['2.9%', '4.9%', '2.0%'], 0, '3.0 − 1.0 + 0.9.'],
      ['Roll return in natural gas:', ['+10.0%', '−10.0%', '+11.1%'], 0, '0.34/3.40.'],
      ['The curve of natural gas is explained best by:', ['a high convenience yield', 'high storage cost', 'dominance of long hedgers'], 0, 'Low stocks, backwardation.'],
      ['If the index rises by 1.6% in a month, Tove receives:', ['370,000', '400,000', '30,000'], 0, '(1.6% − 0.12%)·25m.'],
      ['Which statement is right?', ['only 1', 'only 2', 'both'], 1, 'Insurance theory: backwardation.'],
      ['The calendar spread in contango is:', ['positive', 'negative', 'zero'], 1, 'Calendar spread = near price minus distant price. In contango the distant contract is dearer, so the difference is below zero.'],
      ['An airline buys jet fuel, but only crude oil futures are liquid. The remaining risk is hedged by:', ['a basis swap', 'a volatility swap', 'an excess return swap'], 0, 'The hedge with crude oil leaves the difference between the prices of crude and jet fuel open. A basis swap exchanges exactly this difference.'],
      ['Frequent rebalancing of an index is an advantage if prices:', ['follow a trend', 'swing and return', 'do not move'], 1, 'Rebalancing sells what has risen and buys what has fallen. This pays if prices return to their mean and costs money if they continue in one direction.'],
      ['If the price of feed rises, supply of meat in the short run:', ['rises', 'falls', 'does not change'], 0, 'Earlier slaughter.'],
      ['Hedging pressure hypothesis differs from insurance theory in that it also considers:', ['storage', 'hedging by users', 'interest'], 1, 'Insurance theory (Keynes) assumes that mainly producers hedge. The hedging pressure hypothesis lets either producers or users dominate, so contango can also be explained.'],
    ],
    sum: {
      formulas: [['basis', 'spot − futures', 'negative in contango'], ['calendar spread', 'nearer − farther futures', 'negative in contango'], ['theory of storage', 'futures = spot + storage − convenience yield', ''], ['roll return', T`$\dfrac{F_{\text{expiring}} - F_{\text{new}}}{F_{\text{expiring}}}$`, 'times the share rolled'], ['total return', 'price + roll + collateral', 'fully collateralized']],
      mistakes: [['Dividing roll return by the new price.', 'By the expiring one.'], ['Contango: positive roll return.', 'Negative for a long.'], ['Share of the position rolled forgotten.', 'Multiply by it.'], ['Rebalancing is always good.', 'Not in trends.']],
      terms: [['contango', 'futures above spot'], ['backwardation', 'futures below spot'], ['convenience yield', 'benefit of physical stock'], ['roll', 'changing into a later contract'], ['basis swap', 'on the difference of two prices'], ['softs', 'coffee, cocoa, sugar, cotton']],
      goals: [['Sectors, life cycle, valuation, participants', '<a href="#cm-sec">Part 1</a>, T1'], ['Spot, futures, basis, theories', '<a href="#cm-curve">Part 2</a>, T2, P3'], ['Total return, roll return', '<a href="#cm-ret">Part 3</a>, T3, P1–P2'], ['Swaps, indexes', '<a href="#cm-swap">Part 4</a>, T4–T5, P4']],
      note: 'The same in 2026 and in 2027. At Level I: <a href="#/cfa1alt/resources">Natural Resources</a>. Next: <a href="#/cfa2alt/realestate">Real Estate Investments</a>.',
    },
    defs: { F: ['Futures price', 'Of the expiring and of the new contract.'], S: ['Spot price', ''], R: ['Total return of the futures position', ''], r: ['Interest rate', ''] },
    symbols: [[T`F_{\text{expiring}}`, 'F'], [T`F_{\text{new}}`, 'F'], ['R', 'R']],
    terms: [['collateral', 'Security deposited for an obligation.'], ['margin calls', 'Demand for additional security after losses.'], ['notional', 'Amount on which payments are calculated.'], ['mean-reverting', 'Returning to an average after deviations.'], ['liquidity', 'Being able to trade quickly without moving the price.'], ['smelters', 'Plants which extract metal from ore.']],
  });
})();
