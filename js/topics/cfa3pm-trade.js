/* CFA Level III pathway · Portfolio Management · Trade Strategy and Execution
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, FP, PP, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const b1 = v => sp(n1)(v) + ' bp', side = v => v > 0 ? 'buy' : 'sell';
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizDil(root) {
    const f = frame(root, 'The trader’s dilemma', 'Fast trading moves the price against us; slow trading leaves us exposed to the market.');
    const q = slider(f.ctr, { label: 'Order, share of daily volume', min: 0.01, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Daily volatility', min: 0.005, max: 0.05, step: 0.001, value: 0.018, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Alpha lost a day', min: 0, max: 0.02, step: 0.0005, value: 0.002, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Risk aversion', min: 0, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const I = t => 0.8 * v.value * Math.sqrt(q.value / t) * 1e4, R = t => r.value * v.value * Math.sqrt(t / 3) * 1e4, A = t => a.value * t / 2 * 1e4, S = t => I(t) + R(t) + A(t), X = linspace(0.1, 5, 98), b = X.reduce((m, x) => S(x) < S(m) ? x : m, X[0]);
      draw(f.plot, { height: 220, x: { domain: [0, 5], label: 'Trading horizon, days', format: n0 }, y: { domain: [0, S(b) * 2.5], label: 'Cost, bp', format: n0 }, legend: [{ label: 'market impact', color: C2 }, { label: 'execution risk', color: C4 }, { label: 'lost alpha', color: C5 }, { label: 'together', color: C1 }], series: [...[[I, C2], [R, C4], [A, C5], [S, C1]].map(([g, c], i) => ({ type: 'line', data: X.map(x => [x, g(x)]).filter(z => z[1] <= S(b) * 2.5), color: c, width: i === 3 ? 3 : 2 })), { type: 'points', data: [[b, S(b)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Best horizon: <b>${b < 1 ? n1(b * 6.5) + ' hours' : n1(b) + ' days'}</b></span><span>Expected total: <b>${n0(S(b))} bp</b></span>`;
      explain(f.calc, [
        ['Market impact at the best horizon (square-root rule):', T`0.8\cdot ${P(v.value, 1)}\cdot\sqrt{\frac{${F(q.value, 2)}}{${F(b, 2)}}} = ${F(I(b), 0)}\ \text{bp}`],
        ['Execution risk, weighted by risk aversion:', T`${F(r.value, 2)}\cdot ${P(v.value, 1)}\cdot\sqrt{\frac{${F(b, 2)}}{3}} = ${F(R(b), 0)}\ \text{bp}`],
        ['Average alpha lost while waiting:', T`\frac{${P(a.value, 2)}\cdot ${F(b, 2)}}{2} = ${F(A(b), 0)}\ \text{bp}`],
        ['Urgency grows with alpha decay, risk aversion and volatility. Larger size and lower liquidity require patience. The rule is an illustration; desks estimate their own.', null],
      ]);
    }
    upd();
  }

  function vizBook(root) {
    const f = frame(root, 'What does a large market order do in the order book?', 'Sell offers in the book; mid-price 50.00.');
    const B = [[50.02, 3000], [50.04, 5000], [50.07, 6000], [50.12, 8000], [50.2, 10000], [50.35, 12000]];
    const q = slider(f.ctr, { label: 'Shares bought with a market order', min: 1000, max: 44000, step: 1000, value: 12000, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Limit price', min: 50.02, max: 50.36, step: 0.01, value: 50.36, format: n2 }, upd);
    function upd() {
      let r = q.value, c = 0, g = 0, last = 0; const u = B.map(([p, n]) => { const x = p <= l.value + 1e-9 ? Math.min(r, n) : 0; r -= x; c += x * p; g += x; if (x) last = p; return x; });
      f.plot.innerHTML = bars(B.map(([p, n], i) => ({ label: n2(p), off: 0, w: n / 140, color: u[i] ? C2 : MUTED, text: `${n0(u[i])} of ${n0(n)}` })));
      const a = c / g;
      f.out.innerHTML = `<span>Average price: <b>${n3(a)}</b></span><span>Filled: <b>${n0(g)}</b></span><span>Cost against mid-price: <b>${n1((a / 50 - 1) * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['Amount paid divided by shares:', T`\frac{${F(c, 0)}}{${F(g, 0)}} = ${F(a, 3)}`],
        ['Half of the spread would have been:', T`\frac{0.02}{50} = 4\ \text{bp}`],
        ['The rest is market impact:', T`${F((a / 50 - 1) * 1e4, 1)} - 4 = ${F((a / 50 - 1) * 1e4 - 4, 1)}\ \text{bp}`],
        [r > 0 ? 'The limit protected the price, but a part of the order remained: this has an opportunity cost.' : `The last share cost ${n2(last)}. After that others also see that somebody is buying.`, null],
      ]);
    }
    upd();
  }

  const vizRef = root => caseLab(root, 'Which reference price?', '', [
    ['Index fund, the index changes at the close today.', 0, '', 'The index and the net asset value use closing prices.'],
    ['Portfolio rebalanced during the day, sales finance purchases.', 1, '', 'Follow the volume of the day.'],
    ['Manager with fast-decaying alpha who wants the price seen when the order was sent.', 2, ''],
    ['The day may contain extreme trades, whose effect should be removed.', 3, '', 'Equal weights in time, outliers matter less.'],
    ['Fund has to pay leaving investors at net asset value.', 0, ''],
    ['Quantitative manager whose model uses yesterday’s data.', 4, ''],
  ], ['Closing price', 'VWAP', 'Arrival price', 'TWAP', 'Previous close']);

  function vizAlgo(root) {
    const f = frame(root, 'How do scheduled algorithms divide the order?', 'Expected daily volume: 1 million shares, more at the open and the close.');
    const V = [210, 130, 100, 80, 90, 130, 260], N = ['VWAP', 'TWAP', 'POV'];
    const k = slider(f.ctr, { label: 'Algorithm', min: 0, max: 2, step: 1, value: 0, format: v => N[v] }, upd);
    const q = slider(f.ctr, { label: 'Order, thousand shares', min: 10, max: 300, step: 10, value: 100, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'POV: share of volume', min: 0.02, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Actual volume against expected', min: 0.3, max: 2, step: 0.1, value: 1, format: p0 }, upd);
    function upd() {
      let r = q.value; const w = V.map(v => { let x = k.value === 0 ? q.value * v / 1000 : k.value === 1 ? q.value / 7 : p.value * v * s.value; x = Math.min(x, r); r -= x; if (r < 1e-9) r = 0; return x; }), m = Math.max(...w), pt = Math.max(...w.map((x, i) => x / (V[i] * s.value)));
      f.plot.innerHTML = bars(w.map((x, i) => ({ label: `${9 + i}–${10 + i} h`, off: 0, w: m ? x / m * 90 : 0, color: C1, text: `${n1(x)} (${p0(x / (V[i] * s.value))})` })));
      f.out.innerHTML = `<span>Executed: <b>${n0(q.value - r)}</b> thousand</span><span>Largest share of volume: <b>${p0(pt)}</b></span>`;
      explain(f.calc, [
        ['First hour:', k.value === 0 ? T`${q.value}\cdot\frac{210}{1000} = ${F(w[0], 1)}` : k.value === 1 ? T`\frac{${q.value}}{7} = ${F(w[0], 1)}` : T`${F(p.value, 2)}\cdot 210\cdot ${F(s.value, 1)} = ${F(p.value * 210 * s.value, 1)}`],
        [['VWAP follows the usual volume of the day. If today is different, the schedule does not know it.', 'TWAP trades equally in time, even at noon when there is little liquidity.', 'POV follows the actual volume: it may finish early, or not finish at all.'][k.value], null],
        ['In brackets: share of the hour’s volume. Above about 20% others notice us.', null],
      ]);
    }
    upd();
  }

  const vizPick = root => caseLab(root, 'How would you execute it?', 'Order size against average daily volume (ADV), urgency', [
    ['Share, 2% of ADV, low urgency.', 0, '', 'Small, liquid, patient.'],
    ['Share, 25% of ADV, thin market with occasional large sellers, high urgency.', 1, ''],
    ['Share, 3% of ADV, news will soon be known.', 2, '', 'Fast, near the current price.'],
    ['Share, 90% of ADV, hidden from the market, has to be done today.', 3, '', 'A dealer takes over the risk.'],
    ['Emerging market corporate bond, 15 million.', 3, '', 'Quote-driven market.'],
    ['Share, 30% of ADV, there is time for two weeks, information must not leak.', 4, ''],
    ['Index future, 40 contracts, at once.', 2, '', 'Direct market access or an arrival-price algorithm.'],
  ], ['Scheduled (VWAP, TWAP, POV)', 'Liquidity-seeking', 'Arrival price / direct access', 'High-touch, dealer’s own risk', 'Dark aggregator']);

  function vizIs(root) {
    const f = frame(root, 'Implementation shortfall and its four parts', 'Order: 100,000 shares; decision price 40.00.');
    const s = slider(f.ctr, { label: 'Side', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'buy' : 'sell' }, upd);
    const a = slider(f.ctr, { label: 'Arrival price', min: 39, max: 41, step: 0.05, value: 40.15, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Average execution price', min: 39, max: 41, step: 0.05, value: 40.3, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Closing price', min: 38, max: 42, step: 0.05, value: 40.8, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Executed', min: 0, max: 1, step: 0.05, value: 0.75, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Commission per share', min: 0, max: 0.05, step: 0.005, value: 0.02, format: n3 }, upd);
    function upd() {
      const S = s.value ? 1 : -1, N = 1e5, X = N * q.value, D = 40, v = [S * X * (a.value - D), S * X * (e.value - a.value), S * (N - X) * (c.value - D), X * g.value], t = v.reduce((x, y) => x + y, 0), k = 48 / Math.max(1, ...v.map(Math.abs), Math.abs(t)), z = x => x / (N * D) * 1e4, W = x => (x < 0 ? T`(${F(x, 0)})` : F(x, 0));
      f.plot.innerHTML = bars([...['Delay', 'Trading', 'Opportunity', 'Fees'].map((n, i) => ({ label: n, color: v[i] > 0 ? C2 : C3, ...mid(v[i], k), text: b1(z(v[i])) })), { label: 'Together', color: C1, ...mid(t, k), text: b1(z(t)) }]);
      f.out.innerHTML = `<span>Implementation shortfall: <b>${n0(t)}</b> = <b>${n1(z(t))} bp</b></span><span>${t > 0 ? 'cost' : 'gain'}</span>`;
      const pap = S * N * (c.value - D), act = S * X * (c.value - e.value) - X * g.value, sg = S > 0 ? '' : '-';
      explain(f.calc, [
        ['Paper portfolio (everything at 40.00, no costs):', T`${sg}100{,}000\cdot(${F(c.value, 2)} - 40) = ${F(pap, 0)}`],
        ['Real portfolio:', T`${sg}${F(X, 0)}\cdot(${F(c.value, 2)} - ${F(e.value, 2)}) - ${F(X * g.value, 0)} = ${F(act, 0)}`],
        ['Shortfall:', T`${F(pap, 0)} - ${W(act)} = ${F(t, 0)}`],
        ['The same from parts:', T`${F(v[0], 0)} + ${W(v[1])} + ${W(v[2])} + ${F(v[3], 0)} = ${F(t, 0)}`],
        ['Everything is divided by the value of the paper portfolio, 4 million.', null],
      ]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'Good or bad price? Compared with what?', 'Four trades happened in the market: 200 shares at 20.00; 100 at 20.30; 100 at 20.50; 600 at 20.60. Arrival price 20.00, close 20.70.');
    const s = slider(f.ctr, { label: 'Side', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'buy' : 'sell' }, upd);
    const e = slider(f.ctr, { label: 'Our execution price', min: 19.8, max: 21, step: 0.01, value: 20.4, format: n2 }, upd);
    function upd() {
      const S = s.value ? 1 : -1, W = (200 * 20 + 100 * 20.3 + 100 * 20.5 + 600 * 20.6) / 1000, R = [['Arrival', 20], ['VWAP', W], ['TWAP', (20 + 20.3 + 20.5 + 20.6) / 4], ['Close', 20.7]], v = R.map(([, p]) => S * (e.value - p) / p * 1e4);
      f.plot.innerHTML = bars(R.map(([n, p], i) => ({ label: `${n} ${n2(p)}`, color: v[i] > 0 ? C2 : C3, ...mid(v[i], 0.1), text: b1(v[i]) })));
      f.out.innerHTML = `<span>Red: cost. Green: better than the benchmark.</span>`;
      explain(f.calc, [
        ['VWAP:', T`\frac{200\cdot 20 + 100\cdot 20.3 + 100\cdot 20.5 + 600\cdot 20.6}{1000} = ${F(W, 2)}`],
        ['TWAP: simple average.', T`${F(R[2][1], 2)}`],
        ['Cost against VWAP:', T`${S > 0 ? '+' : '-'}\frac{${F(e.value, 2)} - ${F(W, 2)}}{${F(W, 2)}} = ${F(v[1], 1)}\ \text{bp}`],
        ['The same trade is good and bad at the same time. So the benchmark has to be chosen before the trade, according to its goal.', null],
      ]);
    }
    upd();
  }

  function vizAdj(root) {
    const f = frame(root, 'Was the trader clumsy, or did the market move?', 'Market-adjusted cost.');
    const s = slider(f.ctr, { label: 'Side', min: 0, max: 1, step: 1, value: 1, format: v => v ? 'buy' : 'sell' }, upd);
    const c = slider(f.ctr, { label: 'Execution price against arrival', min: -100, max: 100, step: 1, value: 45, format: b1 }, upd);
    const m = slider(f.ctr, { label: 'Index VWAP against its arrival', min: -100, max: 100, step: 1, value: 20, format: b1 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the share', min: 0, max: 2, step: 0.1, value: 1.2, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Cost estimated before trading', min: 0, max: 100, step: 1, value: 30, format: v => n0(v) + ' bp' }, upd);
    function upd() {
      const S = s.value ? 1 : -1, A = S * c.value, I = S * b.value * m.value, k = 0.17;
      f.plot.innerHTML = bars([{ label: 'Arrival cost', color: C2, ...mid(A, k), text: b1(A) }, { label: 'Caused by the market', color: MUTED, ...mid(I, k), text: b1(I) }, { label: 'Market-adjusted cost', color: C1, ...mid(A - I, k), text: b1(A - I) }]);
      f.out.innerHTML = `<span>Against the estimate: <b>${b1(A - p.value)}</b> ${A < p.value ? '(value added)' : '(worse than expected)'}</span>`;
      explain(f.calc, [
        ['Arrival cost:', T`${S > 0 ? '+1' : '-1'}\cdot ${FP(c.value, 0)} = ${F(A, 0)}\ \text{bp}`],
        ['Effect of the market:', T`${S > 0 ? '+1' : '-1'}\cdot ${F(b.value, 1)}\cdot ${FP(m.value, 0)} = ${F(I, 1)}\ \text{bp}`],
        ['Market-adjusted cost:', T`${F(A, 0)} - ${FP(I, 1)} = ${F(A - I, 1)}\ \text{bp}`],
        ['Purchases in a rising and sales in a falling market always look bad without this adjustment.', null],
      ]);
    }
    upd();
  }

  const vizGov = root => caseLab(root, 'Is this trade policy good?', '', [
    ['“Best execution means always the lowest commission.”', 1, '', 'Price, speed, probability, size, and information leakage matter, too.'],
    ['“A committee of trading, risk and compliance approves and regularly reviews brokers.”', 0, ''],
    ['“We choose brokers according to the research they give free to our analysts.”', 1, '', 'Clients’ commission must serve clients.'],
    ['“A large block may be sold to a dealer below the last price, if documented.”', 0, '', 'Less leakage and risk may be the best result.'],
    ['“Allocation among accounts is decided at the end of the day, when results are visible.”', 1, '', 'It has to be fixed beforehand.'],
    ['“Records of orders, venues and prices are kept, and execution quality is analysed.”', 0, ''],
  ], ['Good', 'Not good']);

  KT.chapter({
    id: 'cfa3pm/trade', level: 'III',
    kicker: 'CFA Level III pathway · Portfolio Management',
    title: 'Trade Strategy and Execution',
    lead: 'Between the decision and the finished purchase a good part of the profit may disappear, without anybody sending an invoice. This chapter shows where the money goes, how to choose between speed and patience, and how to measure whether the trader did a good job.',
    tex: T`IS = \htmlClass{c-prem}{\text{delay} + \text{trading}} + \htmlClass{c-beta}{\text{opportunity}} + \text{fees}`,
    legend: [['c-prem', 'cost of shares bought'], ['c-beta', 'cost of shares not bought']],
    story: [
      ['tr-why', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 16 V32 L72 40" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Why and how fast?', 'Motives, urgency, dilemma'],
      ['tr-ref', '<path d="M12 48 L36 30 L58 40 L84 16 L108 24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 32 H108" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="8 6"/>', 'Reference price', 'Arrival, VWAP, TWAP, close'],
      ['tr-algo', '<rect x="14" y="26" width="12" height="30" fill="currentColor"/><rect x="34" y="38" width="12" height="18" fill="currentColor"/><rect x="54" y="42" width="12" height="14" fill="currentColor"/><rect x="74" y="36" width="12" height="20" fill="currentColor"/><rect x="94" y="16" width="12" height="40" fill="var(--hero-accent)"/>', 'Execution', 'Algorithms, dealers, markets'],
      ['tr-cost', '<path d="M20 10 H86 L100 24 V56 H20 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M32 30 H80 M32 42 H66" stroke="var(--hero-accent)" stroke-width="4"/>', 'Measuring', 'Shortfall, adjusted cost, policy'],
    ],
    secs: [
      ['tr-theory', 'Theory', 'Theory: invisible costs', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Bid-ask spread</b><p>Difference between the best sale and purchase price.</p></div>
<div><b>ADV</b><p>Average daily volume.</p></div>
<div><b>Market impact</b><p>Our own order moves the price against us.</p></div>
<div><b>Execution risk</b><p>The price goes against us while we wait.</p></div>
<div><b>Alpha decay</b><p>How fast our advantage disappears.</p></div>
<div><b>Lit and dark venue</b><p>Orders visible, or not, before trading.</p></div>
<div><b>Information leakage</b><p>Others learn what we want.</p></div>
<div><b>Best execution</b><p>Duty to seek the best result for the client, all things considered.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>André Perold</b> of Harvard asked in 1988 why funds perform worse than the lists of recommendations they follow. He compared the “paper portfolio” with the real one, and called the difference <b>implementation shortfall</b>. A famous example was the Value Line ranking: its paper return was brilliant, the fund investing by it much less so. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Total cost = explicit (commission, tax) + implicit (spread, impact, delay, missed trades). Implicit costs are usually much larger, and they depend on decisions: how fast, where, with what order.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. We could have traded at the decision price.</b> For large orders this is not true, so shortfall is a strict measure.</p>
<p><b>2. Past volume predicts today’s.</b> VWAP schedules fail on unusual days.</p>
<p><b>3. Price change during trading is caused by us or by the market.</b> The two can be separated only approximately.</p>
<p><b>4. Liquidity remains.</b> In August 2007 and in 2008 it disappeared just when many wanted to sell.</p>
</div>`],
      ['tr-why', 'Why and how fast?', 'Why do we trade, and how fast?', T`
<table class="t"><tr><th>Motive</th><th>Example</th><th>Urgency</th></tr>
<tr><td>Profit seeking</td><td>undervalued share, news</td><td>depends on alpha decay</td></tr>
<tr><td>Risk management, hedging</td><td>rebalancing, duration, currency</td><td>low or medium; high in volatile markets</td></tr>
<tr><td>Cash flows</td><td>deposits, withdrawals, dividends</td><td>closing price, liquidity promised</td></tr>
<tr><td>Corporate actions, index changes, margin calls</td><td>new index member, call for collateral</td><td>fixed date, often high</td></tr></table>
<p>New money which cannot be invested yet causes <b>cash drag</b>; ETFs or futures provide exposure until then.</p>
<viz dil>
<table class="t"><tr><th>Factor</th><th>If larger…</th></tr>
<tr><td>Order size, share of ADV</td><td>more impact → slower</td></tr>
<tr><td>Alpha decay, adverse momentum</td><td>faster</td></tr>
<tr><td>Volatility</td><td>more execution risk → faster</td></tr>
<tr><td>Liquidity</td><td>less impact; both possible</td></tr>
<tr><td>Risk aversion</td><td>faster</td></tr></table>
<viz book>`],
      ['tr-ref', 'Reference price', 'Reference prices and trade strategies', T`
<table class="t"><tr><th>When known?</th><th>Reference price</th><th>Typical user</th></tr>
<tr><td>Before trading</td><td>decision, previous close, open, arrival</td><td>active, quantitative managers</td></tr>
<tr><td>During the day</td><td>VWAP, TWAP</td><td>rebalancing, passive trading during the day</td></tr>
<tr><td>After trading</td><td>close</td><td>index funds, funds with daily redemption</td></tr>
<tr><td>Own target</td><td>estimated fair price</td><td>short-term active managers</td></tr></table>
<viz ref>
<viz cost>`],
      ['tr-algo', 'Execution', 'Execution: people, algorithms, markets', T`
<deal chain>
<p><b>Principal trade:</b> the dealer takes over the position and the risk, at a price. <b>Agency trade:</b> the broker looks for a counterparty, the risk remains ours. <b>Electronic:</b> order book, direct market access (DMA), algorithms.</p>
<viz algo>
<viz pick>
<table class="t"><tr><th>Market</th><th>Typical way of trading</th></tr>
<tr><td>Shares</td><td>exchanges and dark pools, algorithms, electronic</td></tr>
<tr><td>Bonds</td><td>dealers, request for quote (RFQ); electronic only for the most liquid</td></tr>
<tr><td>Futures, listed options</td><td>electronic; algorithms mostly for futures</td></tr>
<tr><td>OTC derivatives</td><td>dealers, partly central clearing, high-touch</td></tr>
<tr><td>Spot currency</td><td>interbank, interdealer, client levels; RFQ for urgent, algorithms for patient orders</td></tr></table>
<p><b>Machine learning:</b> clustering finds which algorithm suits which type of order; LASSO selects from many variables those which predict short-term market movement.</p>`],
      ['tr-cost', 'Measuring', 'Measuring trading cost and the trade policy', T`
<viz is>
<div class="fgrid">
<div class="fcard"><span class="flabel">Cost against a benchmark</span>$$\small side\cdot\frac{\bar{P} - P^*}{P^*}$$</div>
<div class="fcard"><span class="flabel">Market-adjusted</span>$$\scriptsize c_{arr} - side\cdot\beta\cdot\frac{VWAP_I - P_I^*}{P_I^*}$$</div>
<div class="fcard"><span class="flabel">Value added</span>$$\small c_{arr} - \hat{c}_{pre}$$</div>
</div>
<viz adj>
<p><b>Trade policy</b> has four parts: what best execution means; factors deciding the way of execution; list of approved brokers and venues; monitoring and record keeping.</p>
<viz gov>`],
      ['tr-prac', 'In practice', 'How is it done in practice? The life of an order', T`
<ol class="steps">
<li><b>Decision, 9:40</b><span class="who">manager</span><p>Buy 250,000 Lumen Rail; price 32.00.</p></li>
<li><b>Pre-trade analysis</b><span class="who">trading desk</span><p>18% of ADV, volatility 1.6%; estimated cost 28 bp.</p></li>
<li><b>Agreement</b><p>Alpha disappears in about two days: finish today.</p></li>
<li><b>Strategy</b><p>Liquidity-seeking algorithm, limit 32.35, at most 20% of volume.</p></li>
<li><b>Arrival, 9:55</b><p>32.04: delay cost 12.5 bp already.</p></li>
<li><b>During the day</b><p>A large seller appears in a dark pool: 90,000 shares at 32.10.</p></li>
<li><b>Close</b><p>Everything executed at 32.11: trading cost 22 bp.</p></li>
<li><b>Post-trade</b><span class="who">committee</span><p>Quarterly: which broker, algorithm, venue was cheap, adjusted for the market?</p></li>
</ol>`],
    ],
    deals: {
      chain: { w: 740, h: 250, aria: 'The way of an order from the manager to the venues', nodes: { M: { x: 90, y: 125, label: 'Manager', sub: 'decides', kind: 'me', w: 120 }, D: { x: 330, y: 125, label: 'Trading desk', sub: 'chooses the way', kind: 'me', w: 140 }, P: { x: 630, y: 40, label: 'Dealer', sub: 'takes the risk', kind: 'bank', w: 150 }, A: { x: 630, y: 125, label: 'Algorithm', sub: 'many small orders', kind: 'mkt', w: 150 }, V: { x: 630, y: 210, label: 'Agency broker', sub: 'looks for a partner', kind: 'bank', w: 150 } }, edges: [{ from: 'M', to: 'D', label: 'order', color: 'c1' }, { from: 'D', to: 'P', label: 'urgent block', color: 'c2' }, { from: 'D', to: 'A', label: 'liquid, small', color: 'c3' }, { from: 'D', to: 'V', label: 'illiquid, patient', color: 'c4' }], caption: 'Between the manager and the desk delay cost arises; at the venues trading cost; what is not executed has an opportunity cost.' },
    },
    viz: { dil: vizDil, book: vizBook, ref: vizRef, algo: vizAlgo, pick: vizPick, is: vizIs, cost: vizCost, adj: vizAdj, gov: vizGov },
    qa: [
      ['What is the trader’s dilemma, and what decides it?', 'Fast trading causes market impact and shows our intention; slow trading leaves us exposed to price changes and alpha decays. Urgency grows if alpha decays quickly, the price moves against us, volatility or risk aversion is high. A large order in an illiquid share, on the other hand, demands patience or a dealer.', ['market impact', 'execution risk', 'urgency']],
      ['How do VWAP and TWAP differ, and when is each used?', 'VWAP weights prices by volume, TWAP equally in time. VWAP is suitable when we want to trade together with the market’s volume during the day, for example at rebalancing. TWAP is useful if extreme large trades would distort the benchmark. A disadvantage of VWAP is that a trader can influence it with a large order, and can wait during the day.', ['weighting', 'rebalancing', 'outliers']],
      ['Explain the four components of implementation shortfall.', 'Delay cost: price change between the decision and the arrival of the order to the market, on executed shares. Trading cost: execution price against the arrival price. Opportunity cost: closing price against the decision price for shares not executed. Finally fees. Their sum is the difference between the paper and the real portfolio.', ['decision → arrival', 'arrival → execution', 'unfilled shares', 'fees']],
      ['Why is market-adjusted cost needed?', 'If the whole market rises while we buy, the cost against arrival is high even with a perfect trader. We therefore subtract the index movement multiplied by the beta of the share, with a sign according to side. What remains is closer to the trader’s contribution, although share-specific news is still in it.', ['market movement', 'beta', 'side']],
      ['Why does best execution not mean the lowest price or commission?', 'The client’s result depends on the whole process: price, speed, probability of execution, size, risk, leakage of information. It may be better to sell a large block to a dealer below the last price than to push the price down for days. What matters is a documented process, chosen for the client’s benefit and reviewed regularly.', ['total result', 'block example', 'documented process']],
    ],
    probs: [
      ['Decompose the shortfall of a sale (6 points)', 'Sale of 80,000 shares; decision price 25.00; arrival 24.90; 60,000 executed at 24.80; close 24.40; commission 0.01 per share. Total and parts in bp?', [
        ['Paper gain', T`$$80{,}000\cdot(25.00 - 24.40) = 48{,}000$$`],
        ['Real', T`$$60{,}000\cdot(24.80 - 24.40) - 600 = 23{,}400$$`],
        ['Shortfall', T`$$24{,}600 / 2{,}000{,}000 = 123\ \text{bp}$$`],
        ['Delay, trading', T`$$60{,}000\cdot 0.10 = 6{,}000\ (30\ \text{bp}),\quad 6{,}000\ (30\ \text{bp})$$`],
        ['Opportunity, fee', T`$$20{,}000\cdot 0.60 = 12{,}000\ (60\ \text{bp}),\quad 600\ (3\ \text{bp})$$`]]],
      ['Market-adjusted cost (4 points)', 'Sale: arrival 64.00, average execution 63.60. Index at arrival 5,000, VWAP during the trade 4,980. Beta 0.9. How good was the trader?', [
        ['Arrival cost', T`$$-1\cdot\frac{63.60 - 64.00}{64.00} = 62.5\ \text{bp}$$`],
        ['Market', T`$$-1\cdot 0.9\cdot\frac{4980 - 5000}{5000} = 36\ \text{bp}$$`],
        ['Adjusted', T`$$26.5\ \text{bp: more than half was caused by the market}$$`]]],
      ['VWAP and TWAP (3 points)', 'Hourly average prices and volumes: 10.00 (400), 10.20 (100), 10.10 (500). Purchase price 10.08. Cost against VWAP and TWAP?', [
        ['VWAP', T`$$\frac{4000 + 1020 + 5050}{1000} = 10.07$$`],
        ['TWAP', T`$$10.10$$`],
        ['Cost', T`$$+9.9\ \text{bp};\quad -19.8\ \text{bp}$$`]]],
      ['Recommend a way of execution (4 points)', 'Orders: (1) 4% of ADV, rebalancing; (2) 40% of ADV in a small company, the price is expected to jump tomorrow; (3) 25 million of an unrated bond, no hurry. Recommend and justify.', [
        ['1', 'Scheduled algorithm (VWAP): small, liquid, not urgent.'],
        ['2', 'Block sold by a dealer (principal), as an algorithm would show the order and would not finish.'],
        ['3', 'Agency broker, several requests for quotes; patience instead of paying for the dealer’s risk.']]],
      ['Critique the policy (4 points)', '“Our two traders choose freely from brokers. We always choose the best visible price. Records are kept for a month.” What is missing?', [
        ['Brokers', 'An approved list and a committee of trading, risk and compliance.'],
        ['Definition', 'Best price alone is not best execution: size, speed, leakage, risk.'],
        ['Records', 'Longer keeping, with analysis of execution quality and of allocation.'],
        ['Factors', 'No rules by asset class and order type.']]],
    ],
    vignette: '<p><b>Case.</b> At Tideway Capital the manager decides to buy 60,000 shares of Orchard Labs at 40.00. The desk sends the order to the market when the price is 40.10. By the end of the day 48,000 shares are bought at 40.28 on average, the commission is 0.02 per share, the close is 40.50.</p><p>The index stood at 2,500 at arrival; its VWAP during trading was 2,505. The beta of the share is 1.2. Before the trade the desk estimated a cost of 50 bp against arrival.</p><p>Tideway’s index fund also has to buy a new index member, which enters at today’s close. A third order: 70% of the ADV of a small company, urgent, with confidential information about our intention.</p>',
    mcq: [
      ['The implementation shortfall of the purchase:', ['20,400', '9,600', '30,000'], 0, '30,000 − 9,600.'],
      ['In basis points:', ['85', '106', '40'], 0, '20,400 / 2,400,000.'],
      ['Delay cost:', ['20 bp', '25 bp', '36 bp'], 0, '48,000 · 0.10 / 2.4 million.'],
      ['Opportunity cost:', ['25 bp', '20 bp', '100 bp'], 0, '12,000 · 0.50 / 2.4 million.'],
      ['The largest part of the shortfall is:', ['trading cost', 'opportunity cost', 'fees'], 0, '36 bp.'],
      ['Market-adjusted cost, against arrival:', ['20.9 bp', '44.9 bp', '68.9 bp'], 0, '44.9 − 1.2·20.'],
      ['Compared with the estimate the trader:', ['added about 5 bp of value', 'lost about 5 bp', 'added 35 bp of value'], 0, '44.9 − 50.'],
      ['The index fund’s purchase should aim at:', ['the closing price', 'VWAP', 'the previous close'], 0, 'To limit tracking error.'],
      ['The third order should be executed:', ['by a dealer as a principal trade', 'by a VWAP algorithm', 'by a market order on the exchange'], 0, 'An open order would reveal the intention and move the price of such an illiquid share. The dealer takes over the position at once at an agreed price.'],
      ['Which factor makes faster trading more desirable?', ['quicker alpha decay', 'larger order size', 'lower risk aversion'], 0, 'If the expected gain will soon be gone, waiting is expensive. A large order speaks for slower trading because of market impact.'],
      ['A drawback of POV algorithms:', ['the order may remain unfinished', 'they ignore actual volume', 'they work only in dark pools'], 0, 'Participation follows actual volume. If little is traded, little is bought.'],
      ['Best execution primarily requires:', ['a documented process serving the client’s total result', 'the lowest commission', 'only electronic trading'], 0, 'What counts is the process and the total result, including market impact and missed trades, not the commission alone.'],
    ],
    sum: {
      formulas: [['shortfall', T`$IS = R_{paper} - R_{actual}$`, 'in money or in bp of the paper value'], ['delay', T`$n_e(P_a - P_d)$`, 'for a purchase'], ['trading', T`$n_e(\bar{P} - P_a)$`, 'for a purchase'], ['opportunity', T`$(n - n_e)(P_c - P_d)$`, 'for a purchase'], ['cost against a benchmark', T`$side\cdot\frac{\bar{P} - P^*}{P^*}$`, ''], ['market-adjusted', T`$c_{arr} - side\cdot\beta\cdot c_I$`, '']],
      mistakes: [['Negative cost is bad.', 'It is a gain.'], ['Delay on the full order.', 'Only on executed shares.'], ['Volatility → wait.', 'Execution risk grows: faster.'], ['The sign of a sale is forgotten.', 'side = −1.']],
      terms: [['DMA', 'direct access to the exchange’s systems'], ['RFQ', 'request for quote, to several dealers'], ['smart order router', 'finds the best venue for each part'], ['systematic internaliser', 'dealer executing against its own book'], ['soft dollar', 'service paid from clients’ commission'], ['MOC', 'market on close order']],
      goals: [['Motivations and inputs of trade strategy', '<a href="#tr-why">Part 1</a>, T1'], ['Reference prices, recommended strategies', '<a href="#tr-ref">Part 2</a>, T2, P3'], ['Algorithms and markets', '<a href="#tr-algo">Part 3</a>, P4'], ['Cost measurement, evaluation, trade policy', '<a href="#tr-cost">Part 4</a>, T3–T5, P1–P2, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pm/credit">Fixed-Income Active Management: Credit Strategies</a>. Next: <a href="#/cfa3pm/case">Case Study in Portfolio Management: Institutional</a>.',
    },
    defs: { I: ['Implementation shortfall', ''], s: ['Side of the trade', '+1 purchase, −1 sale.'], p: ['Average execution price', ''], q: ['Benchmark price', ''], v: ['VWAP of the index', ''], b: ['Beta of the share', ''], c: ['Cost', 'arr: against arrival; I: of the index; pre: estimated before the trade.'], R: ['Return of the portfolio', 'paper: ideal; actual: real.'], n: ['Number of shares ordered', ''], e: ['Number of shares executed', ''], P: ['Price', 'd: decision, a: arrival, c: close.'] },
    symbols: [['IS', 'I'], ['side', 's'], [T`\bar{P}`, 'p'], ['P^*', 'q'], ['P_I^*', 'q'], ['VWAP_I', 'v'], [T`\beta`, 'b'], ['c_{arr}', 'c'], ['c_I', 'c'], [T`\hat{c}_{pre}`, 'c'], ['R_{paper}', 'R'], ['R_{actual}', 'R'], ['n', 'n'], ['n_e', 'e'], ['P_a', 'P'], ['P_d', 'P'], ['P_c', 'P']],
    terms: [['VWAP', 'Volume-weighted average price.'], ['TWAP', 'Time-weighted average price.'], ['POV', 'Percentage-of-volume algorithm.'], ['dark pool', 'Venue where orders are not visible beforehand.'], ['tracking error', 'Volatility of the difference from the index.'], ['basis points', 'Hundredths of a percentage point.'], ['LASSO', 'Regression method which drops unimportant variables.'], ['ETFs', 'Exchange-traded funds.'], ['net asset value', 'Value of the fund’s assets per unit.']],
  });
})();
