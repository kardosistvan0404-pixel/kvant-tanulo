/* CFA Level III · Portfolio Construction · Trading Costs and Electronic Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizBook(root) {
    const f = frame(root, 'What does a larger purchase cost?', 'Best bid: 49.96. Sellers in the order book: 400 at 50.00, 600 at 50.03, 1,000 at 50.08, 2,000 at 50.15.');
    const q = slider(f.ctr, { label: 'Shares bought with a market order', min: 100, max: 4000, step: 100, value: 1500, format: n0 }, upd);
    function upd() {
      const B = [[50, 400], [50.03, 600], [50.08, 1000], [50.15, 2000]]; let r = q.value, c = 0; const R = B.map(([p, s]) => { const x = Math.min(r, s); r -= x; c += x * p; return [p, s, x]; }), av = c / q.value, mid = 49.98;
      f.plot.innerHTML = table(['Price', 'Offered', 'Filled'], R.map(x => [n2(x[0]), n0(x[1]), x[2] ? `<b>${n0(x[2])}</b>` : '0']), [R.reduce((k, x, i) => x[2] ? i : k, 0)]);
      f.out.innerHTML = `<span>Average price: <b>${F(av, 4)}</b></span><span>Effective spread: <b>${F(2 * (av - mid), 4)}</b> (quoted: 0.04)</span><span>Implicit cost: <b>${n1((av - mid) * q.value)}</b></span>`;
      explain(f.calc, [
        ['Mid-price:', T`\frac{49.96 + 50.00}{2} = 49.98`],
        ['Average price:', T`\frac{${R.filter(x => x[2]).map(x => `${x[2]}\\cdot ${F(x[0], 2)}`).join('+')}}{${q.value}} = ${F(av, 4)}`],
        ['Effective spread = twice the distance from the mid-price:', T`2\cdot(${F(av, 4)} - 49.98) = ${F(2 * (av - mid), 4)}`],
        [q.value > 400 ? 'The order has eaten through several price levels: this is market impact.' : 'So few shares are available at the best price: cost is half the quoted spread.', null],
      ]);
    }
    upd();
  }

  const vizSpr = root => caseLab(root, 'What did the trade cost?', 'The best bid is 24.80, the best offer 24.90.', [
    ['A purchase executed at 24.90.', 1, '', 'Effective spread 2·(24.90 − 24.85) = 0.10: the same as quoted.'],
    ['A purchase executed at 24.88.', 0, '', '2·0.03 = 0.06: price improvement.'],
    ['A large purchase with an average price of 24.96.', 2, '', '2·0.11 = 0.22: market impact.'],
    ['Our limit order to buy at 24.80 was filled.', 0, '', 'We supplied liquidity: the effective spread is negative, −0.10.'],
    ['A sale executed at 24.80.', 1, '', '2·(24.85 − 24.80) = 0.10.'],
  ], ['Less than the quoted spread', 'As much as quoted', 'More than quoted']);

  function vizVwap(root) {
    const f = frame(root, 'Why does the VWAP flatter the large trader?', 'Others trade at an average price of 20.00. We buy, and push up our own price.');
    const s = slider(f.ctr, { label: 'Our share of the total volume', min: 0.01, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Our average price', min: 20, max: 20.6, step: 0.02, value: 20.3, format: n2 }, upd);
    function upd() {
      const v = s.value * p.value + (1 - s.value) * 20, c = p.value - v, t = p.value - 20, X = linspace(0, 1, 40);
      draw(f.plot, { height: 220, autoFit: false, x: { domain: [0, 1], label: 'Our share of the volume', format: p0 }, y: { domain: [0, Math.max(0.05, t * 1.15)], label: 'Measured cost', format: n2 }, legend: [{ label: 'compared with the others’ price', color: MUTED }, { label: 'compared with the VWAP', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, t]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, t * (1 - x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, c]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>VWAP: <b>${F(v, 3)}</b></span><span>Measured cost per share: <b>${F(c, 3)}</b> instead of ${F(t, 2)}</span>`;
      explain(f.calc, [
        ['The VWAP contains our own trades:', T`${F(s.value, 2)}\cdot ${F(p.value, 2)} + ${F(1 - s.value, 2)}\cdot 20 = ${F(v, 3)}`],
        ['Cost compared with it:', T`${F(p.value, 2)} - ${F(v, 3)} = ${F(c, 3)}`],
        ['If all the volume is ours, the measured cost is zero, however bad our price was. The same happens if others trade in our direction, and the whole market rises.', null],
      ]);
    }
    upd();
  }

  function vizIs(root) {
    const f = frame(root, 'Implementation shortfall: from the decision to the result', 'Decision to buy 10,000 shares at a price of 40.00. The order reaches the market at 40.10.');
    const e = slider(f.ctr, { label: 'Shares bought', min: 0, max: 10000, step: 500, value: 8000, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Average purchase price', min: 39.8, max: 41, step: 0.02, value: 40.3, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Closing price at the end', min: 39, max: 42, step: 0.05, value: 40.8, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Commission per share', min: 0, max: 0.05, step: 0.005, value: 0.01, format: n3 }, upd);
    function upd() {
      const E = e.value, dl = E * 0.1, tr = E * (p.value - 40.1), op = (10000 - E) * (c.value - 40), fe = E * k.value, t = dl + tr + op + fe, A = [['Delay', dl, C4], ['Market impact', tr, C2], ['Opportunity cost', op, C5], ['Fee', fe, MUTED], ['Total', t, C1]], M = Math.max(...A.map(x => Math.abs(x[1])), 1);
      f.plot.innerHTML = bars(A.map(([n, v, col]) => ({ label: n, off: v < 0 ? 40 - Math.abs(v) / M * 40 : 40, w: Math.abs(v) / M * (v < 0 ? 40 : 60), color: col, text: n0(v) })));
      const paper = 10000 * (c.value - 40), real = E * (c.value - p.value) - fe;
      f.out.innerHTML = `<span>Implementation shortfall: <b>${n0(t)}</b>, that is <b>${n0(t / 400000 * 1e4)} basis points</b></span>`;
      explain(f.calc, [
        ['Paper portfolio: as if we had bought everything immediately at 40.00:', T`10{,}000\cdot(${F(c.value, 2)} - 40) = ${F(paper, 0)}`],
        ['Actual portfolio:', T`${E}\cdot(${F(c.value, 2)} - ${F(p.value, 2)}) - ${F(fe, 0)} = ${F(real, 0)}`],
        ['The difference:', T`${F(paper, 0)} - ${real < 0 ? `(${F(real, 0)})` : F(real, 0)} = ${F(t, 0)}`],
        ['In relation to the paper cost of 400,000:', T`\frac{${F(t, 0)}}{400{,}000} = ${P(t / 400000, 2)}`],
        ['The VWAP would not see either the delay or the shares not bought.', null],
      ]);
    }
    upd();
  }

  function vizFrag(root) {
    const f = frame(root, 'One share, four trading venues', 'Offers: A 300 at 30.02, B 500 at 30.01, C 200 at 30.02, D 800 at 30.04. We buy.');
    const q = slider(f.ctr, { label: 'Shares to buy', min: 100, max: 1800, step: 100, value: 700, format: n0 }, upd);
    function upd() {
      const V = [['A', 30.02, 300], ['B', 30.01, 500], ['C', 30.02, 200], ['D', 30.04, 800]], S = [...V].sort((a, b) => a[1] - b[1]); let r = q.value, c = 0; const g = {}; S.forEach(v => { const x = Math.min(r, v[2]); g[v[0]] = x; r -= x; c += x * v[1]; });
      const single = 30.04, sm = c / q.value;
      f.plot.innerHTML = table(['Venue', 'Offer', 'Size', 'Order sent here'], V.map(v => [v[0], n2(v[1]), n0(v[2]), g[v[0]] ? `<b>${n0(g[v[0]])}</b>` : '0']));
      f.out.innerHTML = `<span>Average price with smart order routing: <b>${F(sm, 4)}</b></span><span>${q.value <= 800 ? `Everything on venue D: 30.04, more expensive by ${n1((single - sm) * q.value)}` : 'No single venue has enough shares'}</span>`;
      explain(f.calc, [
        ['The best price first, then the next one:', T`\frac{${S.filter(v => g[v[0]]).map(v => `${g[v[0]]}\\cdot ${F(v[1], 2)}`).join('+')}}{${q.value}} = ${F(sm, 4)}`],
        ['Liquidity aggregation puts the books together; smart order routing distributes the order. If it is slow, others see the first fills, and the offers on the other venues disappear.', null],
      ]);
    }
    upd();
  }

  const vizTr = root => caseLab(root, 'Which electronic trader is it?', '', [
    ['Reads the text of an earnings report, and buys within milliseconds.', 0, ''],
    ['Continuously quotes on both sides, and closes the day with almost no position.', 1, '', 'Market maker, often a high-frequency trader.'],
    ['Buys the index future, and sells the shares, if they drift apart.', 2, ''],
    ['Notices that somebody buys every five minutes, and buys before them.', 3, '', 'Parasitic: uses the intention of others.'],
    ['Sees a large limit order to buy at 20.00, and buys at 20.01.', 4, '', 'If the price rises, it gains; if not, it sells to the large order.'],
    ['Divides a pension fund’s order of 2 million shares over the day.', 5, '', 'Has to trade; does not profit from the trade itself.'],
  ], ['News trader', 'Dealer', 'Arbitrageur', 'Front runner', 'Quote matcher', 'Buy-side trader']);

  function vizLat(root) {
    const f = frame(root, 'How fast can a message be?', 'A signal travels in vacuum or air at almost 300 km per millisecond, in optical fibre at about 200.');
    const d = slider(f.ctr, { label: 'Distance, km', min: 10, max: 10000, step: 10, value: 640, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Processing time, microseconds', min: 1, max: 5000, step: 1, value: 200, format: n0 }, upd);
    function upd() {
      const a = 2 * d.value / 299.8, b = 2 * d.value / 204, w = p.value / 1000, M = b + w;
      f.plot.innerHTML = bars([{ label: 'Microwave, there and back', w: a / M * 100, color: C1, text: `${n2(a)} ms` }, { label: 'Optical fibre', w: b / M * 100, color: C2, text: `${n2(b)} ms` }, { label: 'Processing', w: w / M * 100, color: C4, text: `${n2(w)} ms` }]);
      f.out.innerHTML = `<span>Fastest reaction: <b>${n2(a + w)} ms</b>, with fibre <b>${n2(b + w)} ms</b></span><span>If the server is beside the exchange: <b>${n2(w)} ms</b></span>`;
      explain(f.calc, [
        ['Microwave:', T`\frac{2\cdot ${d.value}}{299.8} = ${F(a, 2)}\ \text{ms}`],
        ['Fibre:', T`\frac{2\cdot ${d.value}}{204} = ${F(b, 2)}\ \text{ms}`],
        ['Below this it is not possible to go with any computer. That is why traders rent space in the building of the exchange (collocation).', null],
        ['Fast traders have three needs: to be first at a good offer, to react to news, and to cancel old orders in time.', null],
      ]);
    }
    upd();
  }

  const vizOrd = root => caseLab(root, 'Which tool is it?', '', [
    ['Order that is always 2 cents below the best offer, and moves with it.', 0, ''],
    ['Order that only the exchange can see.', 1, '', 'Protects from quote matchers.'],
    ['Buy at 10.00, but if needed the broker may go up to 10.03, without showing it.', 2, ''],
    ['100 shares, fill immediately or cancel: is there a hidden seller inside the spread?', 3, '', 'The answer is also seen by others.'],
    ['Improves the quote by one cent to see if the dealers move.', 4, '', 'It wants to draw out hidden willingness.'],
    ['The order is distributed over the day in proportion to the expected volume.', 5, ''],
  ], ['Pegged order', 'Hidden order', 'Discretionary order', 'Pinging', 'Leapfrogging', 'VWAP algorithm']);

  const vizRisk = root => caseLab(root, 'What went wrong in the market?', '', [
    ['After an untested update a program bought and sold thousands of shares for 40 minutes, with a huge loss.', 0, ''],
    ['Instead of 1 million, somebody entered 1 billion.', 1, ''],
    ['A fund sold futures worth billions in twenty minutes, regardless of price.', 2, '', 'The buyers disappeared, prices collapsed for minutes.'],
    ['An angry former employee wants to paralyse the exchange’s system.', 3, ''],
    ['The program doubles its position after each loss, without a limit.', 0, '', 'The usual protection: tests, limits, kill switch, prior check of orders.'],
  ], ['Runaway algorithm', 'Fat finger', 'Overlarge order', 'Malevolent order']);

  const vizAb = root => caseLab(root, 'Which form of abuse?', '', [
    ['Large sell orders appear above the market, and vanish as soon as our purchase below has been filled.', 0, '', 'If at several price levels: layering.'],
    ['The broker buys before executing the client’s large purchase.', 1, ''],
    ['The same owner buys and sells through two accounts.', 2, '', 'It shows trading that does not exist.'],
    ['Buys up almost all deliverable copper, and those who are short have to pay whatever is asked.', 3, ''],
    ['Pushes the price down to 9.99, because it knows that there are many stop orders at 10.', 4, ''],
    ['Thousands of orders and cancellations a second, to slow down the systems of others.', 5, ''],
    ['Writes on a forum that the company is about to be taken over, then sells.', 6, ''],
  ], ['Spoofing', 'Front running', 'Wash trading', 'Corner, squeeze', 'Gunning the market', 'Quote stuffing', 'Rumour, bluffing']);

  KT.chapter({
    id: 'cfa3pc/trading', level: 'III',
    kicker: 'CFA Level III · Portfolio Construction',
    title: 'Trading Costs and Electronic Markets',
    lead: 'A good idea has a price: the spread, the push our own order gives to the market, the delay, and what we did not manage to buy. This chapter measures it, then walks through the machine room where today most of the trading happens in microseconds.',
    tex: T`\text{effective spread} = 2\cdot\left(\htmlClass{c-beta}{P_{trade}} - \htmlClass{c-prem}{\frac{\text{bid}+\text{ask}}{2}}\right)`,
    legend: [['c-beta', 'price actually paid by a buyer'], ['c-prem', 'middle of the best quotes']],
    story: [
      ['tr-cost', '<path d="M18 56 V38 H34 V56 M42 56 V28 H58 V56" fill="currentColor"/><path d="M66 56 V18 H82 V56 M90 56 V8 H106 V56" fill="var(--hero-accent)"/>', 'Costs of trading', 'Spread, impact, book'],
      ['tr-meas', '<circle cx="54" cy="34" r="22" fill="none" stroke="currentColor" stroke-width="4"/><path d="M54 34 V18 M54 34 L68 42" stroke="var(--hero-accent)" stroke-width="4"/><path d="M48 8 H60" stroke="currentColor" stroke-width="4"/>', 'Measurement', 'VWAP or shortfall'],
      ['tr-elec', '<rect x="26" y="12" width="40" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M66 22 H96 M66 32 H106 M66 42 H96" stroke="var(--hero-accent)" stroke-width="4"/><rect x="38" y="24" width="16" height="16" fill="currentColor"/>', 'Electronic markets', 'Traders, speed, orders'],
      ['tr-risk', '<path d="M12 18 H44 L58 54 L70 22 H108" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 8 V58" stroke="currentColor" stroke-width="2"/>', 'Risks and abuse', 'Flash crash, spoofing'],
    ],
    secs: [
      ['tr-theory', 'Theory', 'Theory: who pays whom?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Bid, ask</b><p>Price at which the dealer buys, and sells.</p></div>
<div><b>Market (inside) spread</b><p>Difference between the best bid and the best ask of all.</p></div>
<div><b>Explicit cost</b><p>What there is a bill for: commission, tax, fee.</p></div>
<div><b>Implicit cost</b><p>What there is no bill for: spread, impact, delay, missed trade.</p></div>
<div><b>Market impact</b><p>Our order itself moves the price.</p></div>
<div><b>Limit order book</b><p>List of waiting orders by price.</p></div>
<div><b>Liquidity supplier, taker</b><p>The one with a waiting order; the one who accepts it.</p></div>
<div><b>Latency</b><p>Time between an event and our reaction.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1988 <b>André Perold</b> compared a famous list of recommended shares with a real fund managed by the same list. On paper the result was excellent, in reality only a little better than the market. He called the difference implementation shortfall. On 6 May 2010 the American share market lost almost a tenth of its value and regained it within about half an hour: the “flash crash” showed what electronic liquidity is worth when everybody switches off the machine at the same time. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>Whoever is in a hurry pays, whoever waits is paid, but takes the risk that the trade does not happen, or happens exactly when it should not. Every cost measure, order type and trading strategy is about this.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The mid-price is the fair value.</b> True in a liquid market. If the quotes react to our order, the benchmark itself moves.</p>
<p><b>2. The benchmark price is independent of us.</b> The VWAP is not, if we have a large part of the volume.</p>
<p><b>3. The quotes are real.</b> They may be cancelled in a millisecond.</p>
<p><b>4. Decision time is recorded.</b> Without it implementation shortfall cannot be calculated.</p>
</div>`],
      ['tr-cost', 'Costs of trading', 'Components of trading costs', T`
<table class="t"><tr><th>Explicit</th><th>Implicit</th></tr>
<tr><td>commission, stamp duty, exchange fee</td><td>bid–ask spread</td></tr>
<tr><td>(fixed: own trading desk, systems)</td><td>market impact</td></tr>
<tr><td></td><td>delay: the price moves before the order arrives</td></tr>
<tr><td></td><td>opportunity cost: what we have not bought</td></tr></table>
<viz book>
<viz spr>
<p>If dealers quote 50.00/50.10, 49.97/50.06 and 50.02/50.12, the market spread is made of the best ones: 50.06 − 50.02 = 0.04, smaller than any single dealer’s.</p>`],
      ['tr-meas', 'Measurement', 'Effective spread, VWAP, implementation shortfall', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Effective spread, purchase</span>$$2\,(P_{trade} - P_{mid})$$</div>
<div class="fcard"><span class="flabel">VWAP cost, purchase</span>$$Q\,(P_{trade} - P_{VWAP})$$</div>
</div>
<p>For a sale both have the opposite sign.</p>
<viz vwap>
<viz is>
<div class="fcard"><span class="flabel">Implementation shortfall</span>$$\begin{aligned}IS ={}& \underbrace{Q_f(P_0 - P_d)}_{\text{delay}} + \underbrace{Q_f(\overline P - P_0)}_{\text{impact}}\\ & + \underbrace{(Q - Q_f)(P_c - P_d)}_{\text{opportunity}} + \text{fees}\end{aligned}$$</div>
<table class="t"><tr><th></th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Effective spread</td><td>simple, good for small orders</td><td>does not see delay, unfilled part, impact of split orders</td></tr>
<tr><td>VWAP</td><td>easy to understand, compares us with others</td><td>tends to zero with large size; can be gamed</td></tr>
<tr><td>Implementation shortfall</td><td>everything, from the decision</td><td>needs more data; the opportunity cost is an estimate</td></tr></table>`],
      ['tr-elec', 'Electronic markets', 'Development, participants, speed and orders', T`
<p><b>Why electronic?</b> Cheaper, accurate, works continuously, does not favour acquaintances, and leaves a complete trail. It succeeds where there are many orders for the same instrument; for most bonds it does not, because buyers and sellers are rarely present at the same time. The results: narrower spreads and lower costs for most, especially for small orders.</p>
<viz frag>
<viz tr>
<deal qm>
<p><b>Protection:</b> randomised times and sizes, hidden orders, fast cancellation.</p>
<viz lat>
<viz ord>
<h3>Three ways to trade an arbitrage</h3>
<table class="t"><tr><th>Way</th><th>Cost</th><th>Risk</th></tr>
<tr><td>take liquidity on both sides</td><td>highest</td><td>smallest: both are done at once</td></tr>
<tr><td>wait on one, take on the other</td><td>medium</td><td>medium</td></tr>
<tr><td>wait on both</td><td>lowest</td><td>largest: only one is filled, usually the bad one</td></tr></table>
<p><b>Machine learning</b> looks for patterns in data, without theory. It works as long as the process does not change, so algorithms are often switched off in unusual times.</p>`],
      ['tr-risk', 'Risks and abuse', 'Risks of electronic trading, detecting abuse', T`
<p><b>An arms race:</b> each participant spends on speed, but the winner takes everything, and society hardly gains anything from a microsecond. Possible answers: slower auctions, small delays.</p>
<viz risk>
<viz ab>
<p><b>Why surveil?</b> Abuse makes prices wrong and trading more expensive: honest traders withdraw. Detection needs the orders, cancellations and trades of all venues together, with exact time stamps, because manipulation often happens in one market while the profit is made in another.</p>
<table class="t"><tr><th>Sign</th><th>Suspicion</th></tr>
<tr><td>95% of orders on one side cancelled, small orders filled on the other</td><td>spoofing</td></tr>
<tr><td>own trades always just before the client’s</td><td>front running</td></tr>
<tr><td>no change of owner, large volume</td><td>wash trading</td></tr>
<tr><td>price jumps just before the close</td><td>pushing the reference price</td></tr></table>`],
      ['tr-prac', 'In practice', 'How is it done in practice? An order for 300 thousand shares', T`
<ol class="steps">
<li><b>Decision</b><span class="who">portfolio manager</span><p>10:02, price 18.40: this is recorded.</p></li>
<li><b>Estimate before the trade</b><span class="who">trader</span><p>12% of daily volume, expected cost 25 basis points.</p></li>
<li><b>Strategy</b><p>Not urgent: spread over the day, with a volume-weighted algorithm, at most 15% of the volume.</p></li>
<li><b>Venues</b><p>Smart order routing, 30% in dark pools.</p></li>
<li><b>Monitoring</b><p>At 14:00 news arrives: the algorithm is stopped, limit reviewed.</p></li>
<li><b>Evaluation</b><p>280 thousand filled at 18.46. Shortfall: impact and delay 30 basis points, opportunity cost 2.</p></li>
<li><b>Feedback</b><span class="who">best execution committee</span><p>Quarterly comparison of brokers and algorithms.</p></li>
</ol>`],
    ],
    deals: {
      qm: { w: 740, h: 270, aria: 'Strategy of the quote matcher', nodes: { L: { x: 110, y: 60, label: 'Large buyer', sub: 'limit order 20.00', kind: 'me', w: 150 }, Q: { x: 370, y: 60, label: 'Quote matcher', sub: 'buys at 20.01', kind: 'bank', w: 150 }, S: { x: 630, y: 60, label: 'Market', sub: 'sellers', kind: 'mkt', w: 130 }, U: { x: 370, y: 200, label: 'Price rises', sub: 'sells at 20.30', kind: 'mkt', w: 140 } }, edges: [{ from: 'S', to: 'Q', label: 'shares', color: 'c1' }, { from: 'Q', to: 'L', label: 'or at 20.00', color: 'c2' }, { from: 'Q', to: 'U', label: 'profit 0.29', color: 'c3' }], caption: 'The large order works as a free put option: the loss of the quote matcher is at most one cent, as long as the order stands there.' },
    },
    viz: { book: vizBook, spr: vizSpr, vwap: vizVwap, is: vizIs, frag: vizFrag, tr: vizTr, lat: vizLat, ord: vizOrd, risk: vizRisk, ab: vizAb },
    qa: [
      ['What are the components of trading costs?', 'Explicit costs are commissions, taxes and fees that appear on a bill. Implicit costs do not: the bid–ask spread, the market impact of our own order, the delay between decision and order, and the opportunity cost of shares not bought. For large orders the implicit part is usually larger.', ['explicit', 'spread and impact', 'delay, opportunity']],
      ['Compare the VWAP and the implementation shortfall.', 'The VWAP compares our average price with that of the market in the same period. It is easy to understand, but contains our own trades, so for large orders it tends to zero, and it does not show delay or unfilled orders. Implementation shortfall starts from the price at the decision, and covers every cost, but needs more data.', ['VWAP contains us', 'shortfall from the decision', 'unfilled part']],
      ['How do traders handle market fragmentation?', 'The same share trades on many venues, so a single one shows only a part of the liquidity. Liquidity aggregators combine the order books, and smart order routing sends the order to the best prices. Speed is needed, because others change their quotes after the first fill.', ['aggregation', 'smart routing', 'speed']],
      ['Why do electronic traders need speed?', 'Only the first one reaches a good offer; after news the first to trade profits; and waiting orders must be cancelled when circumstances change, otherwise others use them as a free option. They reduce the distance by collocation, use fast lines and simple, efficient programs.', ['taking first', 'reaction to news', 'cancelling']],
      ['What is the danger of electronic trading for the market as a whole?', 'Faulty programs, mistyped or oversized orders and intentional attacks can move prices in seconds, and liquidity suppliers may withdraw at the same time. Protection includes testing, limits before orders are sent, kill switches and trading halts.', ['runaway, fat finger', 'liquidity disappears', 'limits, halts']],
    ],
    probs: [
      ['Calculate the spreads (3 points)', 'Three dealers quote: 61.10/61.30, 61.16/61.34, 61.08/61.26. We buy at 61.24. What are the market spread and the effective spread?', [
        ['Market spread', T`$$61.26 - 61.16 = 0.10$$`],
        ['Mid-price', T`$$61.21$$`],
        ['Effective spread', T`$$2\cdot 0.03 = 0.06$$`]]],
      ['Calculate the VWAP cost (4 points)', 'Trades of the day: 2,000 at 15.00 (ours), 3,000 at 15.10 (ours), 5,000 at 14.90 (others). We bought.', [
        ['VWAP', T`$$\frac{30{,}000 + 45{,}300 + 74{,}500}{10{,}000} = 14.98$$`],
        ['Our average', T`$$\frac{75{,}300}{5{,}000} = 15.06$$`],
        ['Cost', T`$$5{,}000\cdot 0.08 = 400$$`]]],
      ['Calculate the implementation shortfall (6 points)', 'Decision: 20,000 shares at 25.00. When the order is sent: 25.05. Bought: 15,000 at an average of 25.15. Close: 25.40. Fee: 300.', [
        ['Delay', T`$$15{,}000\cdot 0.05 = 750$$`],
        ['Impact', T`$$15{,}000\cdot 0.10 = 1{,}500$$`],
        ['Opportunity cost', T`$$5{,}000\cdot 0.40 = 2{,}000$$`],
        ['Total', T`$$750 + 1{,}500 + 2{,}000 + 300 = 4{,}550$$`],
        ['In relation to 500,000', T`$$91\ \text{basis points}$$`]]],
      ['Identify and justify (4 points)', 'In a share with a price of 12.00 a trader places 50 thousand shares for sale at 12.02 to 12.05. Then buys 3 thousand at 11.98, and cancels all sell orders within a second. What is this, and why is it harmful?', [
        ['Name', 'Spoofing; since it happens at several price levels, layering.'],
        ['Harm', 'It misleads others about supply, so they sell too cheaply; trust and liquidity suffer.']]],
      ['Recommend (3 points)', 'A fund has to buy 30% of the daily volume of a share, without urgency. It fears front runners. Recommend three measures.', [
        ['1', 'Spread over several days, with randomised times and sizes.'],
        ['2', 'Hidden orders and dark pools.'],
        ['3', 'Measure with implementation shortfall, because VWAP would hide the impact.']]],
    ],
    vignette: '<p><b>Case.</b> Mirela Osterholm is head of trading of a fund. On Monday the manager decided to buy 40,000 shares of Halden Paper at 32.00. The order was sent to the market at 32.08. By the end of the day 30,000 shares had been bought at an average of 32.20; the closing price was 32.60; the commission was 600. The VWAP of the day was 32.19, and the fund accounted for 60% of the volume.</p><p>A smaller order: the quote was 32.10/32.16, and the purchase was executed at 32.15.</p><p>Mirela suspects that somebody buys before each of their purchases, because their algorithm sends 500 shares every ten minutes. At another firm a program sent out orders in an endless loop, because nobody had tested it.</p>',
    mcq: [
      ['The delay cost of Halden Paper:', ['2,400', '3,200', '6,000'], 0, '30,000·0.08.'],
      ['The market impact:', ['3,600', '6,000', '300'], 0, '30,000·0.12.'],
      ['The opportunity cost of the unfilled part:', ['6,000', '4,000', '24,000'], 0, '10,000·0.60.'],
      ['The implementation shortfall:', ['12,600', '12,000', '6,600'], 0, '2,400 + 3,600 + 6,000 + 600.'],
      ['In basis points:', ['98', '131', '51'], 0, '12,600/1,280,000.'],
      ['The VWAP cost for the shares bought:', ['300', '6,000', '3,600'], 0, '30,000·0.01.'],
      ['Why is the VWAP cost so small?', ['60% of the volume was the fund’s own', 'the broker was excellent', 'the price fell during the day'], 0, 'Whoever is 60% of the market largely determines the average price themselves. One is comparing one’s price with oneself.'],
      ['The effective spread of the smaller order:', ['0.04', '0.06', '0.02'], 0, '2·(32.15 − 32.13).'],
      ['The trader suspected by Mirela is a:', ['front runner', 'news trader', 'dealer'], 0, 'A front runner recognises the coming orders and buys ahead of them, in order to sell to the fund at a higher price.'],
      ['The best protection:', ['randomise times and sizes', 'larger orders at the same times', 'publish the order in advance'], 0, 'Regular patterns are easy to recognise. Chance makes it difficult to predict the next order.'],
      ['The case at the other firm is:', ['a runaway algorithm', 'a fat finger error', 'spoofing'], 0, 'Nobody mistyped a number and nobody wanted to deceive. The program ran out of control because tests and limits were missing.'],
      ['Electronic order books work least for:', ['rarely traded municipal bonds', 'large-company shares', 'index futures'], 0, 'Buyers and sellers are rarely present at the same time.'],
    ],
    sum: {
      formulas: [['market spread', 'best ask − best bid', ''], ['effective spread', T`$2(P_{trade} - P_{mid})$`, 'purchase; sale: opposite sign'], ['VWAP', T`$\frac{\sum Q_iP_i}{\sum Q_i}$`, ''], ['VWAP cost', T`$Q(P_{trade} - P_{VWAP})$`, ''], ['implementation shortfall', 'paper result − actual result', 'delay + impact + opportunity + fees'], ['latency', T`$\frac{2\cdot\text{distance}}{\text{speed}}$ + processing`, '']],
      mistakes: [['Commission-free = free trading.', 'Implicit costs remain.'], ['A VWAP cost of zero is an excellent trade.', 'It may only mean large volume.'], ['A limit order costs nothing.', 'It may not be filled, or be filled at the wrong time.'], ['Every fast trader is harmful.', 'Dealers and arbitrageurs narrow spreads.']],
      terms: [['dark pool', 'venue without visible orders'], ['smart order routing', 'sends orders to the best venues'], ['collocation', 'server in the building of the exchange'], ['layering', 'spoofing at several price levels'], ['kill switch', 'stops all orders at once'], ['price improvement', 'better than the quoted price']],
      goals: [['Components of cost', '<a href="#tr-cost">Part 1</a>, T1'], ['Effective spread, VWAP, implementation shortfall', '<a href="#tr-meas">Part 2</a>, T2, P1–P3'], ['Electronic markets, fragmentation, traders, speed', '<a href="#tr-elec">Part 3</a>, T3–T4, P5'], ['Risks, abusive practices', '<a href="#tr-risk">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3pc/institutional">Portfolio Management for Institutional Investors</a>. Next: <a href="#/cfa3pc/swf">Case Study: Institutional</a>. Choice of strategies: <a href="#/cfa3pm/trade">Trade Strategy and Execution</a>.',
    },
    defs: { P: ['Average price of our trade', ''], M: ['Mid-price', 'Average of best bid and ask.'], V: ['Volume-weighted average price', ''], Q: ['Quantity', 'f: filled.'], d: ['Decision price', ''], z: ['Price when the order is sent', ''], c: ['Closing price', ''], I: ['Implementation shortfall', ''] },
    symbols: [['P_{trade}', 'P'], ['P_{mid}', 'M'], ['P_{VWAP}', 'V'], ['Q', 'Q'], ['Q_f', 'Q'], ['Q_i', 'Q'], ['P_i', 'P'], ['P_d', 'd'], ['P_0', 'z'], ['P_c', 'c'], [T`\overline P`, 'P'], ['IS', 'I']],
    terms: [['market order', 'Executed at once at the best available price.'], ['limit order', 'Executed only at the given price or better.'], ['stop order', 'Activated when the price reaches a level.'], ['short', 'Having sold something not owned.'], ['put option', 'Right to sell at a fixed price.'], ['basis points', 'Hundredths of a percent.'], ['best execution', 'Duty to look for the most favourable result for the client.']],
  });
})();
