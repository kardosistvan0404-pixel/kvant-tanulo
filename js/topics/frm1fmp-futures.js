/* FRM Part I · Financial Markets and Products · Futures Markets
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizConv(root) {
    const f = frame(root, 'Futures and spot price converge', 'The gap (basis) shrinks to zero until delivery.');
    const b = slider(f.ctr, { label: 'Futures minus spot today', min: -8, max: 8, step: 0.5, value: 5, format: s1 }, upd);
    const s = slider(f.ctr, { label: 'Weekly volatility of the spot price', min: 0, max: 0.05, step: 0.005, value: 0.02, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Week', min: 0, max: 26, step: 1, value: 13, format: n0 }, upd);
    const R = rng(12), Z = Array.from({ length: 26 }, () => normal(R));
    function upd() {
      const S = [100]; Z.forEach(z => S.push(S[S.length - 1] * (1 + s.value * z))); const Fu = S.map((x, i) => x + b.value * (1 - i / 26) * x / 100), a = Math.min(...S, ...Fu), c = Math.max(...S, ...Fu);
      draw(f.plot, { height: 220, x: { domain: [0, 26], label: 'Week', format: n0 }, y: { domain: [a - 2, c + 2], label: 'Price', format: n0 }, legend: [{ label: 'spot', color: C1 }, { label: 'futures', color: C2 }], series: [{ type: 'line', data: S.map((x, i) => [i, x]), color: C1, width: 3 }, { type: 'line', data: Fu.map((x, i) => [i, x]), color: C2, width: 3 }, { type: 'vline', value: t.value, color: C4 }] });
      f.out.innerHTML = `<span>Spot: <b>${n2(S[t.value])}</b></span><span>Futures: <b>${n2(Fu[t.value])}</b></span><span>Difference: <b>${s2(Fu[t.value] - S[t.value])}</b></span>`;
      explain(f.calc, [
        ['Difference today and at maturity:', T`${F(Fu[t.value] - S[t.value], 2)}\ \to\ 0`],
        ['If the futures price were higher than the spot price in the delivery month, one would sell futures, buy the goods and deliver them. If it were lower, whoever needs the goods would buy futures and wait for delivery.', null],
      ]);
    }
    upd();
  }

  function vizOi(root) {
    const f = frame(root, 'Trading volume and open interest', 'Four trades in one day. A bought or sold position may be opened or closed.');
    const S = [['A buys from B (both open)', 50], ['C buys from A (C opens, A closes)', 20], ['B buys from C (both close)', 10], ['D buys from E (both open)', 30]].map(([l, v]) => slider(f.ctr, { label: l, min: 0, max: 60, step: 5, value: v, format: n0 }, upd));
    function upd() {
      const v = S.map(s => s.value), d = [v[0], 0, -v[2], v[3]]; let o = 0, V = 0; const rows = v.map((x, i) => { V += x; o += d[i]; return [String(i + 1), n0(x), s0(d[i]), n0(V), n0(o)]; });
      f.plot.innerHTML = table(['Trade', 'Contracts', 'Change in open interest', 'Volume', 'Open interest'], rows, [3]);
      f.out.innerHTML = `<span>Volume of the day: <b>${n0(V)}</b></span><span>Open interest: <b>${n0(o)}</b></span>`;
      explain(f.calc, [
        ['Both open: +; one opens, one closes: unchanged; both close: −.', T`${v[0]} + 0 - ${v[2]} + ${v[3]} = ${o}`],
        ['Volume counts trades within a day, open interest counts existing contracts (each long together with its short once). As maturity approaches, positions are closed or rolled and open interest falls.', null],
      ]);
    }
    upd();
  }

  function vizCtd(root) {
    const f = frame(root, 'The seller chooses', 'Wheat contract of 5,000 bushels, settlement price 6.00. The seller may deliver various qualities at various places.');
    const p = [['Standard quality, Chicago: cash price', 6.02], ['Better quality (+0.06): cash price', 6.05], ['Distant port (−0.09): cash price', 5.90]].map(([l, v]) => slider(f.ctr, { label: l, min: 5.6, max: 6.4, step: 0.01, value: v, format: n2 }, upd));
    function upd() {
      const a = [0, 0.06, -0.09], c = p.map((s, i) => s.value - (6 + a[i])), b = c.indexOf(Math.min(...c));
      f.plot.innerHTML = table(['Possibility', 'Buys for', 'Receives', 'Cost per bushel', 'For the contract'], ['Standard', 'Better', 'Distant port'].map((n, i) => [n, n2(p[i].value), n2(6 + a[i]), s2(c[i]), s0(5000 * c[i])]), [b]);
      f.out.innerHTML = `<span>Cheapest to deliver: <b>${['standard quality', 'better quality', 'distant port'][b]}</b></span>`;
      explain(f.calc, [
        ['Cost of delivering:', T`${F(p[b].value, 2)} - ${F(6 + a[b], 2)} = ${F(c[b], 2)}`],
        ['The buyer knows this and pays a little less for the futures: the right of choice belongs to the seller (when, where, which quality).', null],
      ]);
    }
    upd();
  }

  function vizOrder(root) {
    const f = frame(root, 'What becomes of my order?', 'Price path of a day. You own 10 long contracts and want to protect yourself, or to sell at a good price.');
    const st = slider(f.ctr, { label: 'Stop price', min: 90, max: 100, step: 0.5, value: 96, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Limit of the stop-limit order', min: 88, max: 100, step: 0.5, value: 95.5, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Price gap in the afternoon', min: 0, max: 6, step: 0.5, value: 3, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Price path', min: 1, max: 10, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const R = rng(s.value * 19), Y = [100]; for (let i = 1; i <= 60; i++) Y.push(Y[i - 1] + 0.45 * normal(R) - 0.02 - (i === 35 ? g.value : 0)); const k = Y.findIndex(y => y <= st.value), so = k >= 0 ? Y[k] : null; let sl = null; if (k >= 0) { const j = Y.findIndex((y, i) => i >= k && y >= l.value); sl = j >= 0 ? [j, Y[j]] : null; } const mit = Y.findIndex(y => y >= 101.5), end = Y[60];
      draw(f.plot, { height: 220, x: { domain: [0, 60], label: 'Time of day', format: () => '' }, y: { domain: [Math.min(...Y, 88) - 0.5, Math.max(...Y, 102) + 0.5], label: 'Price', format: n0 }, legend: [{ label: 'stop', color: C2 }, { label: 'limit', color: C4 }], series: [{ type: 'line', data: Y.map((y, i) => [i, y]), color: C1, width: 2.4 }, { type: 'hline', value: st.value, color: C2 }, { type: 'hline', value: l.value, color: C4 }].concat(k >= 0 ? [{ type: 'points', data: [[k, so]], color: C2, r: 7 }] : [], sl ? [{ type: 'points', data: [sl], color: C4, r: 6 }] : []) });
      f.out.innerHTML = `<span>Stop order: <b>${so === null ? 'not triggered' : `sold at ${n2(so)}`}</b></span><span>Stop-limit: <b>${k < 0 ? 'not triggered' : sl ? `sold at ${n2(sl[1])}` : `triggered, but not executed (close ${n2(end)})`}</b></span><span>Market-if-touched at 101.5: <b>${mit >= 0 ? 'executed' : 'not executed'}</b></span>`;
      explain(f.calc, [
        ['Stop: becomes a market order as soon as the price reaches the stop:', so === null ? null : T`${F(so, 2)}\ \text{instead of the desired}\ ${F(st.value, 1)}`],
        ['Stop-limit: becomes a limit order. It protects against a bad price, but not against remaining on the position after a price gap.', null],
      ].filter(x => x[1] !== undefined));
    }
    upd();
  }

  function vizAcc(root) {
    const f = frame(root, 'Accounting: with and without hedge accounting', 'A mill buys futures on 100,000 bushels at 6.00 in September in order to hedge its purchase in March.');
    const d = slider(f.ctr, { label: 'Futures price at the end of December', min: 5, max: 7.5, step: 0.05, value: 6.4, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Futures price in March', min: 5, max: 7.5, step: 0.05, value: 6.7, format: n2 }, upd);
    function upd() {
      const a = 100 * (d.value - 6), b = 100 * (m.value - d.value);
      f.plot.innerHTML = table(['Thousand euros', 'Year 1', 'Year 2', 'Total'], [['Speculator: gain from futures', s0(a), s0(b), s0(a + b)], ['Hedger with hedge accounting', '0', s0(a + b), s0(a + b)], ['… together with the wheat purchase', '0', n0(-100 * m.value + a + b), 'effective price 6.00']], [1]);
      f.out.innerHTML = `<span>Cash flows through the margin account are the same in both cases</span>`;
      explain(f.calc, [
        ['Without hedge accounting:', T`100{,}000\cdot(${F(d.value, 2)} - 6.00) = ${F(1000 * a, 0)}\ \text{in the first year}`],
        ['With it: gain or loss is recognised together with the purchase:', T`100\cdot ${F(m.value, 2)} - ${FP(a + b, 0)} = 600`],
        ['Conditions: documentation at the beginning, a clear hedged item, effectiveness. Taxes often follow the same distinction.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which type of order?', 'Choose according to the wish.', [
    ['“Sell immediately, whatever the price.”', 0, 'Part 3', ''],
    ['“Buy, but pay no more than 98.”', 1, 'Part 3', ''],
    ['“If the price falls to 95, get me out.”', 2, 'Part 3', ''],
    ['“If the price rises to 110, take the profit.”', 3, 'Part 3', 'Market-if-touched.'],
    ['“Execute at once in full, or not at all.”', 3, 'Part 3', 'Fill-or-kill.'],
    ['“Buy cautiously during the day, at the broker’s discretion.”', 3, 'Part 3', 'Discretionary order.'],
  ], ['Market order', 'Limit order', 'Stop order', 'Other type']);

  KT.chapter({
    id: 'frm1fmp/futures', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 7',
    title: 'Futures Markets',
    lead: 'Twenty-four thousand kilograms of live cattle or a bond that does not exist: futures contracts specify down to the last detail what is to be delivered, and yet hardly anybody delivers. This chapter shows how the machine works, from contract terms to the entry in the accounts.',
    tex: T`\text{gain}_t = \htmlClass{c-prem}{N\cdot Q}\cdot(\htmlClass{c-beta}{F_t - F_{t-1}})`,
    legend: [['c-beta', 'change in the futures price'], ['c-prem', 'contracts · size']],
    story: [
      ['fu-spec', '<rect x="28" y="6" width="64" height="52" fill="none" stroke="currentColor" stroke-width="5"/><path d="M38 20 H82 M38 32 H82 M38 44 H62" stroke="currentColor" stroke-width="4"/><circle cx="78" cy="46" r="7" fill="var(--hero-accent)"/>', 'Contract terms', 'Everything standardised'],
      ['fu-del', '<rect x="10" y="22" width="56" height="26" fill="currentColor"/><path d="M66 30 H90 L104 40 V48 H66 Z" fill="var(--hero-accent)"/><circle cx="28" cy="52" r="7" fill="currentColor"/><circle cx="88" cy="52" r="7" fill="currentColor"/>', 'Delivery', 'Rare but decisive'],
      ['fu-ord', '<path d="M8 14 L26 20 L40 14 L56 28 L70 24 L82 46 L96 42 L112 52" fill="none" stroke="currentColor" stroke-width="5"/><path d="M8 36 H112" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 4"/>', 'Order types', 'Saying precisely what one wants'],
      ['fu-acc', '<rect x="18" y="8" width="36" height="48" fill="none" stroke="currentColor" stroke-width="5"/><rect x="66" y="8" width="36" height="48" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M26 22 H46 M26 34 H46 M74 22 H94 M74 34 H94 M74 46 H94" stroke="currentColor" stroke-width="3"/>', 'Accounting', 'Which year gets the gain?'],
    ],
    secs: [
      ['fu-theory', '0. Theory', 'A promise made tradable', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Contract size</b><p>Quantity per contract, e.g. 100 ounces of gold.</p></div>
<div><b>Delivery month</b><p>Month in which the goods may be delivered.</p></div>
<div><b>Settlement price</b><p>Official price of the day for margin settlement.</p></div>
<div><b>Open interest</b><p>Number of existing contracts.</p></div>
<div><b>Tick</b><p>Smallest price change.</p></div>
<div><b>Limit move</b><p>Price change at which trading is interrupted.</p></div>
<div><b>Cash settlement</b><p>Difference in money instead of delivery.</p></div>
<div><b>Closing out</b><p>Opposite trade that ends the position.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1840s farmers brought their grain to Chicago after the harvest; prices collapsed, and wagonloads were tipped into the lake. In spring grain was scarce. “To arrive” contracts smoothed this out; in 1865 the exchange standardised quality, quantity and dates. Currency futures followed in 1972 when fixed exchange rates broke down, interest rate futures in 1975, index futures in 1982. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: standardise in order to trade</h3>
<p>If all contracts are the same, mine can be sold to anybody. This is why the exchange fixes quality, size, place and dates; only the price remains open. And because delivery is <b>possible</b>, the futures price is tied to the spot price, although 98 of 100 contracts are closed out beforehand.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Delivery works.</b> In April 2020 storage tanks in Oklahoma were full: the oil futures fell to minus 37 dollars.</p>
<p><b>2. Nobody dominates the market.</b> Position limits are intended to prevent corners, such as that of the Hunt brothers in silver in 1980.</p>
<p><b>3. Daily settlement changes little in value.</b> True if interest rates do not correlate with the underlying; see <a href="#/frm1fmp/forwards">Pricing Financial Forwards</a>.</p>
</div>`],
      ['fu-spec', '1. Contract terms', 'Everything standardised', T`
<table class="t"><thead><tr><th>Specification</th><th>Example: wheat</th><th>Example: stock index</th></tr></thead><tbody>
<tr><td>Underlying</td><td>defined qualities with surcharges and deductions</td><td>index</td></tr>
<tr><td>Size</td><td>5,000 bushels</td><td>50 dollars · index</td></tr>
<tr><td>Months</td><td>March, May, July, September, December</td><td>March, June, September, December</td></tr>
<tr><td>Quotation and tick</td><td>cents per bushel, 0.25</td><td>index points, 0.25</td></tr>
<tr><td>Settlement</td><td>delivery at fixed places</td><td>cash</td></tr>
<tr><td>Limits</td><td>daily price limits, position limits</td><td>trading halts at 7, 13, 20%</td></tr>
</tbody></table>
<viz vizConv>
<viz vizOi>
<table class="t"><thead><tr><th></th><th>Forward</th><th>Futures</th></tr></thead><tbody>
<tr><td>Trading</td><td>OTC, tailor-made</td><td>exchange, standardised</td></tr>
<tr><td>Date</td><td>usually one day</td><td>range of days</td></tr>
<tr><td>Settlement</td><td>at the end</td><td>daily</td></tr>
<tr><td>Usual ending</td><td>delivery or final cash settlement</td><td>closing out before</td></tr>
<tr><td>Credit risk</td><td>of the partner</td><td>virtually none</td></tr>
</tbody></table>`],
      ['fu-del', '2. Delivery', 'Rare but decisive', T`
<ol>
<li><b>Notice of intention to deliver</b>, issued by the seller, who chooses day, place and quality within the rules.</li>
<li>The exchange assigns the notice to a buyer, usually the one with the oldest long position.</li>
<li>Payment and receipt of the goods, often through a warehouse receipt.</li>
</ol>
<viz vizCtd>
<p>Whoever does not want the goods closes out before the <b>first notice day</b>. Index futures cannot reasonably be delivered (500 shares in exact proportions), so they are settled in cash.</p>`],
      ['fu-ord', '3. Order types', 'Saying precisely what one wants', T`
<table class="t"><thead><tr><th>Order</th><th>Meaning</th></tr></thead><tbody>
<tr><td>Market</td><td>at once at the best available price</td></tr>
<tr><td>Limit</td><td>only at this price or better</td></tr>
<tr><td>Stop (stop-loss)</td><td>becomes a market order when the price reaches an unfavourable level</td></tr>
<tr><td>Stop-limit</td><td>becomes a limit order at the stop price</td></tr>
<tr><td>Market-if-touched</td><td>becomes a market order when a favourable level is reached</td></tr>
<tr><td>Discretionary</td><td>the broker may wait for a better price</td></tr>
<tr><td>Duration</td><td>day order, time of day, good-till-cancelled, fill-or-kill</td></tr>
</tbody></table>
<viz vizOrder>
<viz vizCase>`],
      ['fu-acc', '4. Accounting', 'Which year gets the gain?', T`
<viz vizAcc>
<p>Market participants: <b>futures commission merchants</b> execute orders for customers, <b>locals</b> trade on their own account. Speculators are classified as <b>scalpers</b> (minutes), <b>day traders</b> (within a day) and <b>position traders</b> (days to weeks). In the USA the CFTC supervises the market. The mechanics of margins: <a href="#/frm1fmp/otc">Exchanges and OTC Markets</a>.</p>`],
      ['fu-prac', 'In practice', 'Rolling a futures position', T`
<ol class="steps">
<li><b>Calendar</b><span class="who">trader</span><p>First notice day and last trading day in the diary, with a warning one week before.</p></li>
<li><b>Follow the liquidity</b><span class="who">trader</span><p>When does open interest move to the next month?</p></li>
<li><b>Price of the roll</b><span class="who">trader</span><p>Difference between the two months; compare with financing costs.</p></li>
<li><b>Spread order</b><span class="who">trader</span><p>Sale of the old and purchase of the new as a single order, so that no gap arises.</p></li>
<li><b>Spread it out</b><span class="who">trader</span><p>Large positions over several days.</p></li>
<li><b>Check margin</b><span class="who">operations</span><p>Has the old position gone, is the new one entered?</p></li>
<li><b>Update documentation</b><span class="who">accounting</span><p>So that hedge accounting does not end.</p></li>
<li><b>Record costs</b><span class="who">portfolio manager</span><p>Roll costs add up to a noticeable loss of return over a year.</p></li>
</ol>`],
    ],
    viz: { vizConv, vizOi, vizCtd, vizOrder, vizCase, vizAcc },
    qa: [
      ['Which terms does an exchange specify in a futures contract, and why?', 'Underlying including quality, contract size, delivery months and places, quotation, tick, price and position limits, last trading day. Standardisation makes contracts exchangeable and thus liquid: every position can be closed out with any participant. Size is a compromise: too large excludes small hedgers, too small makes trading expensive.', ['quality, size, place, date', 'liquidity', 'limits']],
      ['Why does the futures price converge to the spot price?', 'In the delivery period the futures contract is almost equivalent to the goods. If the futures price were higher, arbitrageurs would sell futures, buy the goods and deliver them; if it were lower, users would buy futures and take delivery. Both drive the prices together. Costs and choices of the seller leave small differences.', ['equivalent at maturity', 'arbitrage in both directions', 'small remainder']],
      ['Compare delivery and cash settlement. What rights does the seller have on delivery?', 'On physical delivery the seller decides on the day, the place and the permitted quality, and will choose what is cheapest. Few contracts end this way, but the possibility ties the price to the market. With cash settlement the final settlement price is set equal to the spot price and only the last difference is paid; this is customary for indices, where delivery would be impractical.', ['choice of the seller', 'cheapest to deliver', 'index: cash']],
      ['Explain the difference between stop, stop-limit and market-if-touched orders.', 'A stop order becomes a market order as soon as an unfavourable price is reached; it limits losses but does not guarantee the price. A stop-limit order then becomes a limit order: better price, but the danger of not being executed. A market-if-touched order is triggered at a favourable price and serves to take profits.', ['unfavourable, market', 'limit, perhaps no execution', 'favourable']],
      ['What is hedge accounting and under what conditions is it permitted?', 'Normally futures gains and losses are recognised in the period in which the price changes. With hedge accounting they are recognised together with the hedged item, so that the result does not fluctuate artificially. Requirements: the hedge must be documented and identified in advance and be effective. Daily cash payments remain unaffected.', ['period of price change', 'together with the hedged item', 'documentation, effectiveness']],
    ],
    probs: [
      ['Accounting (3 points)', '100,000 bushels bought in futures at 6.00; year-end 6.40; closed in March at 6.70. Gain per year without and with hedge accounting; effective purchase price if spot is 6.72?', [
        ['Without', T`$$40{,}000;\quad 30{,}000$$`],
        ['With', T`$$0;\quad 70{,}000$$`],
        ['Price', T`$$6.72 - 0.70 = 6.02$$`]]],
      ['Open interest (2 points)', 'Open interest 1,000. Trades: 200 both open; 150 one opens, one closes; 80 both close. Volume and new open interest?', [
        ['Volume', T`$$430$$`],
        ['Open interest', T`$$1000 + 200 - 80 = 1{,}120$$`]]],
      ['Cheapest to deliver (3 points)', 'Settlement 6.00. Standard costs 6.02; better quality (+0.06) 6.05; distant port (−0.09) 5.90. What does the seller choose?', [
        ['Costs', T`$$0.02;\quad 6.05 - 6.06 = -0.01;\quad 5.90 - 5.91 = -0.01$$`],
        ['Choice', 'Better quality or distant port: 0.01 profit per bushel each.']]],
      ['Order (2 points)', 'Stop sell order at 96; the price falls from 96.5 straight to 93. Execution? With a stop-limit at 96/95?', [
        ['Stop', 'At about 93.'],
        ['Stop-limit', 'Triggered, but not executed as long as the price is below 95.']]],
      ['Daily gain (2 points)', 'Short 8 contracts of 1,000 barrels; settlement prices 78.40, 77.10, 79.00. Daily gains and total?', [
        ['Days', T`$$8000\cdot 1.30 = 10{,}400;\quad 8000\cdot(-1.90) = -15{,}200$$`],
        ['Total', T`$$-4{,}800$$`]]],
    ],
    mcq: [
      ['Open interest rises when:', ['two parties both open new positions', 'one party opens and one closes', 'both parties close', 'the price rises'], 0, 'A contract that did not exist before is created. If one side closes, it merely changes hands.'],
      ['Most futures contracts end by:', ['closing out before maturity', 'physical delivery', 'default', 'exercise'], 0, 'Most participants want price protection, not goods. An opposite trade cancels the position.'],
      ['Who decides on the time and place of delivery within the rules?', ['the seller (short)', 'the buyer (long)', 'the exchange', 'the supervisor'], 0, 'Within the rules the short chooses day, place and quality, and of course takes what is cheapest.'],
      ['Index futures are settled:', ['in cash', 'by delivery of the shares', 'by delivery of bonds', 'not at all'], 0, 'Delivering 500 shares in exact proportions would be impractical. Only the last difference is paid.'],
      ['An order that is to be executed only at 50 or better is a:', ['limit order', 'market order', 'stop order', 'discretionary order'], 0, 'The price is guaranteed, execution is not. With a market order it is the other way round.'],
      ['A stop-limit order carries the danger that:', ['it is triggered but not executed', 'it is executed at any price', 'it cannot be cancelled', 'margin is doubled'], 0, 'If the price jumps over stop and limit, one remains on the position while it continues to lose.'],
      ['At maturity the futures price:', ['equals the spot price (approximately)', 'is always above the spot price', 'is zero', 'equals the initial margin'], 0, 'In the delivery month futures and goods are nearly the same thing. Differences would be arbitrage.'],
      ['Hedge accounting means that gains on the futures are recognised:', ['together with the hedged item', 'immediately in equity only', 'never', 'at the beginning'], 0, 'This way the result does not fluctuate artificially between years. Without it, gains count in the year of the price change.'],
      ['Position limits are intended to:', ['prevent market manipulation', 'reduce taxes', 'speed up delivery', 'limit margin calls'], 0, 'Nobody should be able to control so much of the supply that the others must pay any price.'],
      ['Trading volume of a contract on a day may exceed open interest because:', ['the same contracts can be traded several times', 'open interest is always zero', 'volume counts both sides twice', 'limits were lifted'], 0, 'One contract may be passed on five times in a day. Volume counts trades, open interest what exists in the evening.'],
      ['A trader who holds positions only for minutes is called a:', ['scalper', 'position trader', 'hedger', 'local bank'], 0, 'Scalpers earn from tiny price differences. Position traders hold for days or weeks.'],
      ['A difference between futures and forwards is that futures:', ['are settled daily', 'are tailor-made', 'have greater counterparty risk', 'always end with delivery'], 0, 'Gains and losses pass through the margin account every day. Forwards are settled only at the end.'],
    ],
    sum: {
      formulas: [['daily gain', T`$N Q(F_t-F_{t-1})$`, 'short: opposite sign'], ['cost of delivery', T`$\text{purchase} - (\text{settlement} \pm \text{adjustment})$`, 'smallest is chosen'], ['open interest', T`$+\text{both open},\ -\text{both close}$`, '']],
      mistakes: [['Open interest = volume.', 'Stock against flow.'], ['The buyer chooses the delivery.', 'The seller.'], ['A stop guarantees the price.', 'Not with price gaps.'], ['Hedge accounting changes the cash flow.', 'Only its recognition.']],
      terms: [['settlement price', 'official closing price'], ['first notice day', 'from now on delivery may be assigned'], ['limit move', 'maximum daily change'], ['corner', 'control of the deliverable goods'], ['FCM', 'futures commission merchant']],
      goals: [['Features of the contract', '<a href="#fu-spec">Part 1</a>, T1, P2, P5'], ['Convergence', 'Part 1, T2'], ['Delivery and cash settlement, exchange', '<a href="#fu-del">Part 2</a>, T3, P3'], ['Order types', '<a href="#fu-ord">Part 3</a>, T4, P4'], ['Marking to market, hedge accounting, forward against futures', '<a href="#fu-acc">Part 4</a>, T5, P1']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/clearing">Central Clearing</a>. Next: <a href="#/frm1fmp/hedging">Using Futures for Hedging</a>.',
    },
    defs: { N: ['Number of contracts', ''], Q: ['Contract size', ''], F: ['Futures settlement price', ''] },
    symbols: [['N', 'N'], ['Q', 'Q'], ['F_t', 'F']],
    terms: [['bushel', 'Measure of capacity for grain; for wheat about 27 kg.'], ['corners', 'Attempts to control the deliverable supply.'], ['warehouse receipt', 'Document giving title to stored goods.'], ['long position', 'Bought position that gains from rising prices.']],
  });
})();
