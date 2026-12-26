/* FRM Part I · Financial Markets and Products · Using Futures for Hedging
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizBasis(root) {
    const f = frame(root, 'Short hedge and basis', 'A producer will sell in three months and sells futures today at 78.');
    const S = slider(f.ctr, { label: 'Spot price at the sale', min: 50, max: 105, step: 1, value: 65, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Basis at the sale (spot − futures)', min: -6, max: 6, step: 0.5, value: -1.5, format: s1 }, upd);
    function upd() {
      const Fu = S.value - b.value, g = 78 - Fu, X = linspace(50, 105, 60);
      draw(f.plot, { height: 220, x: { domain: [50, 105], label: 'Spot price at the sale', format: n0 }, y: { domain: [45, 110], label: 'Price received', format: n0 }, legend: [{ label: 'unhedged', color: C2 }, { label: 'hedged', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, x]), color: C2, width: 2.4, dash: true }, { type: 'hline', value: 78 + b.value, color: C1 }, { type: 'points', data: [[S.value, S.value]], color: C2, r: 6 }, { type: 'points', data: [[S.value, 78 + b.value]], color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Futures at the end: <b>${n1(Fu)}</b></span><span>Futures gain: <b>${s1(g)}</b></span><span>Price obtained: <b>${n1(S.value + g)}</b></span>`;
      explain(f.calc, [
        ['Price received:', T`S_2 + (F_1 - F_2) = ${F(S.value, 0)} + (78 - ${F(Fu, 1)}) = ${F(S.value + g, 1)}`],
        ['Rearranged:', T`F_1 + b_2 = 78 + ${FP(b.value, 1)} = ${F(78 + b.value, 1)}`],
        ['The price risk is gone; what remains is uncertainty about the basis at the moment the hedge is lifted. A stronger basis pleases the short hedger, a weaker one the long hedger.', null],
      ]);
    }
    upd();
  }

  function vizHr(root) {
    const f = frame(root, 'The hedge ratio with the smallest risk', 'Airline hedges jet fuel with heating oil futures (cross hedge). Volatility of three-month changes.');
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 1, step: 0.01, value: 0.9, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Volatility jet fuel', min: 0.05, max: 0.3, step: 0.01, value: 0.17, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Volatility futures', min: 0.05, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Your hedge ratio', min: 0, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const V = x => Math.sqrt(Math.max(0, a.value ** 2 + x * x * b.value ** 2 - 2 * x * r.value * a.value * b.value)), hs = r.value * a.value / b.value, X = linspace(0, 2, 80);
      draw(f.plot, { height: 210, x: { domain: [0, 2], label: 'Hedge ratio', format: n1 }, y: { domain: [0, Math.max(...X.map(V)) * 1.05], label: 'Remaining volatility', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'points', data: [[h.value, V(h.value)]], color: C2, r: 7 }].concat(hs <= 2 ? [{ type: 'vline', value: hs, color: C4 }] : []) });
      f.out.innerHTML = `<span>Best ratio: <b>${n2(hs)}</b></span><span>Volatility: unhedged <b>${p1(a.value)}</b>, best <b>${p1(V(hs))}</b>, yours <b>${p1(V(h.value))}</b></span><span>Effectiveness: <b>${p0(r.value ** 2)}</b></span>`;
      explain(f.calc, [
        ['Minimum variance ratio:', T`h^* = \rho\frac{\sigma_S}{\sigma_F} = ${F(r.value, 2)}\cdot\frac{${F(a.value, 2)}}{${F(b.value, 2)}} = ${F(hs, 2)}`],
        ['Contracts for 2 million gallons at 42,000 each:', T`N^* = ${F(hs, 2)}\cdot\frac{2{,}000{,}000}{42{,}000} = ${F(hs * 2e6 / 42000, 1)}`],
        ['Effectiveness (share of variance removed):', T`\rho^2 = ${P(r.value ** 2, 0)}`],
        ['A ratio of 1 is best only if correlation and ratio of volatilities happen to match.', null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'Tailing the hedge', 'Futures are settled daily; the hedge is best expressed in values and adjusted.');
    const S = slider(f.ctr, { label: 'Spot price per unit', min: 50, max: 150, step: 1, value: 104, format: n0 }, upd);
    const Fu = slider(f.ctr, { label: 'Futures price per unit', min: 50, max: 150, step: 1, value: 100, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Hedge ratio of the daily returns', min: 0.5, max: 1.5, step: 0.01, value: 0.95, format: n2 }, upd);
    function upd() {
      const q = 200000 / 1000, n0x = h.value * q, n1x = h.value * S.value * 200000 / (Fu.value * 1000);
      f.plot.innerHTML = bars([{ label: 'By quantity', w: n0x / 4, color: MUTED, text: n1(n0x) }, { label: 'By value (tailed)', w: Math.min(100, n1x / 4), color: C1, text: n1(n1x) }]);
      f.out.innerHTML = `<span>Contracts: <b>${n0(n1x)}</b> instead of ${n0(n0x)}</span>`;
      explain(f.calc, [
        ['Position 200,000 units, contract 1,000 units:', T`N^* = \hat h\frac{V_A}{V_F} = ${F(h.value, 2)}\cdot\frac{200{,}000\cdot ${F(S.value, 0)}}{1000\cdot ${F(Fu.value, 0)}} = ${F(n1x, 1)}`],
        ['With daily settlement the futures reacts to daily percentage changes. This is why the number is calculated with values and strictly speaking adjusted as prices change.', null],
      ]);
    }
    upd();
  }

  function vizEq(root) {
    const f = frame(root, 'Changing the beta of a portfolio', 'Portfolio of 50 million. Index futures at 5,000 with a multiplier of 50.');
    const b = slider(f.ctr, { label: 'Beta of the portfolio', min: 0.3, max: 2, step: 0.05, value: 1.2, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Desired beta', min: 0, max: 2, step: 0.05, value: 0, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Return of the index', min: -0.3, max: 0.3, step: 0.01, value: -0.1, format: h0 }, upd);
    function upd() {
      const N = (t.value - b.value) * 50e6 / 250000, g = Math.round(N) * 250000 * m.value / 1e6, p = 50 * b.value * m.value, k = v => v / 0.7;
      f.plot.innerHTML = bars([{ label: 'Shares', off: 50 + Math.min(0, k(p)), w: Math.abs(k(p)), color: p < 0 ? C2 : C1, text: s1(p) }, { label: 'Futures', off: 50 + Math.min(0, k(g)), w: Math.abs(k(g)), color: g < 0 ? C2 : C1, text: s1(g) }, { label: 'Total', off: 50 + Math.min(0, k(p + g)), w: Math.abs(k(p + g)), color: C4, text: s1(p + g) }]);
      f.out.innerHTML = `<span><b>${N < 0 ? 'Sell' : N > 0 ? 'Buy' : 'No'} ${n0(Math.abs(N))}</b> contracts</span><span>Result: <b>${h1((p + g) / 50)}</b> against ${h1(p / 50)} without futures</span>`;
      explain(f.calc, [
        ['Number of contracts:', T`(\beta^* - \beta)\frac{V_A}{V_F} = (${F(t.value, 2)} - ${F(b.value, 2)})\cdot\frac{50{,}000{,}000}{5000\cdot 50} = ${F(N, 0)}`],
        ['Interest and dividends are neglected. In fact a complete hedge yields the risk-free rate plus the alpha of the portfolio: useful for whoever trusts the selection but not the market.', null],
      ]);
    }
    upd();
  }

  function vizRoll(root) {
    const f = frame(root, 'Stack and roll: right in the long run, dead in the short', 'Oil firm has sold fixed-price deliveries for ten years and buys one-month futures for the entire quantity (150 million barrels), rolled monthly.');
    const d = slider(f.ctr, { label: 'Fall in the oil price over the year (per barrel)', min: 0, max: 15, step: 0.5, value: 6, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Roll cost a month (contango)', min: -0.3, max: 0.5, step: 0.05, value: 0.15, format: s2 }, upd);
    const L = slider(f.ctr, { label: 'Available credit line (billion)', min: 0.2, max: 3, step: 0.1, value: 0.9, format: n1 }, upd);
    function upd() {
      const X = Array.from({ length: 13 }, (_, i) => i), cash = t => -0.15 * (d.value * t / 12 + c.value * t), dead = X.findIndex(t => cash(t) < -L.value), top = Math.min(-L.value, cash(12)) * 1.1;
      draw(f.plot, { height: 210, x: { domain: [0, 12], label: 'Month', format: n0 }, y: { domain: [top, Math.max(0.3, cash(12) * 1.1)], label: 'Cash effect (billion)', format: n1 }, legend: [{ label: 'futures: payments due immediately', color: C2 }, { label: 'credit line', color: C4 }], series: [{ type: 'line', data: X.map(t => [t, cash(t)]), color: C2, width: 3 }, { type: 'hline', value: -L.value, color: C4 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>Payments after 12 months: <b>${n2(-cash(12))}</b> billion</span><span><b>${dead >= 0 ? `Out of money in month ${dead}` : 'Survives the year'}</b></span>`;
      explain(f.calc, [
        ['Loss on futures:', T`0.15\cdot(${F(d.value, 1)} + 12\cdot ${FP(c.value, 2)}) = ${F(-cash(12), 2)}\ \text{billion}`],
        ['The fixed-price deliveries gain approximately the same value, but only as profits spread over ten years. This is how Metallgesellschaft got into trouble in 1993: a hedge in value, not in cash.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Short or long hedge?', 'Which futures position reduces the risk?', [
    ['Copper mine will sell 500 tonnes in June.', 0, 'Part 1', ''],
    ['Cable manufacturer will need 500 tonnes of copper in June.', 1, 'Part 1', ''],
    ['Exporter will receive dollars in 60 days (home currency euro); dollar futures.', 0, 'Part 1', ''],
    ['Fund will receive 20 million in a month and wants to be invested in shares today.', 1, 'Part 3', ''],
    ['Fund fears a fall in the market and does not want to sell its shares.', 0, 'Part 3', ''],
    ['Trader has sold gold short and wants to limit the risk.', 1, 'Part 1', ''],
  ], ['Short hedge', 'Long hedge']);

  KT.chapter({
    id: 'frm1fmp/hedging', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 8',
    title: 'Using Futures for Hedging',
    lead: 'Hedging means taking a second position that loses when the first gains. It sounds simple, but which contract, how many, for how long, and what if the money runs out in between? The best hedge ratio is rarely one, and a perfect hedge can ruin a company.',
    tex: T`h^* = \htmlClass{c-prem}{\rho}\cdot\frac{\htmlClass{c-beta}{\sigma_S}}{\sigma_F}`,
    legend: [['c-prem', 'how well both move together'], ['c-beta', 'how much the position fluctuates']],
    story: [
      ['hg-basis', '<path d="M8 18 L30 26 L50 16 L72 34 L92 28 L112 38" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 32 L30 38 L50 26 L72 42 L92 33 L112 40" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Basis risk', 'What remains'],
      ['hg-ratio', '<path d="M10 10 C30 60 70 60 110 8" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="58" cy="47" r="7" fill="var(--hero-accent)"/>', 'Optimal hedge ratio', 'The bottom of the bowl'],
      ['hg-eq', '<path d="M12 50 L108 14" stroke="currentColor" stroke-width="5"/><path d="M12 40 L108 26" stroke="var(--hero-accent)" stroke-width="5"/>', 'Equity hedging', 'Turning the beta'],
      ['hg-roll', '<circle cx="30" cy="34" r="16" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="64" cy="34" r="16" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="98" cy="34" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Rolling', 'Month after month'],
    ],
    secs: [
      ['hg-theory', '0. Theory', 'Two positions, one quiet night', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Short hedge</b><p>Selling futures, because one owns or will sell something.</p></div>
<div><b>Long hedge</b><p>Buying futures, because one will buy something.</p></div>
<div><b>Basis</b><p>Spot price of the hedged asset minus futures price.</p></div>
<div><b>Cross hedge</b><p>Hedging with futures on a similar, not identical good.</p></div>
<div><b>Hedge ratio</b><p>Futures position in relation to the exposure.</p></div>
<div><b>Effectiveness</b><p>Share of the variance removed.</p></div>
<div><b>Tailing</b><p>Adjustment for daily settlement.</p></div>
<div><b>Stack and roll</b><p>Repeated renewal of short-dated futures.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The idea of the minimum variance hedge was taken from portfolio theory: Leland Johnson and Jerome Stein treated the futures as a second security in 1960–61, and Louis Ederington applied it to interest rates in 1979. The best-known accident is Metallgesellschaft: in 1993 the Frankfurt company lost about 1.3 billion dollars with an oil hedge about which professors still argue. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: exchanging price risk for basis risk</h3>
<p>With a futures contract one gets rid of the large fluctuation of the price level and takes in return the small one of the difference. The better the futures fits the asset and the date, the smaller it is.</p>
<h3>Should companies hedge at all?</h3>
<table class="t"><thead><tr><th>For</th><th>Against</th></tr></thead><tbody>
<tr><td>concentrate on the core business; avoid crisis costs</td><td>shareholders can hedge or diversify themselves</td></tr>
<tr><td>the company knows its exposures and trades more cheaply</td><td>if competitors do not hedge, hedging may increase profit fluctuation, since selling prices follow costs</td></tr>
<tr><td>more stable investment</td><td>a loss on the hedge is hard to explain, even if the hedged item gained</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Correlation and volatility from the past hold in the future.</b> The hedge ratio is an estimate.</p>
<p><b>2. Quantity is certain.</b> If the harvest fails, the hedge becomes speculation.</p>
<p><b>3. Margin calls can be paid.</b> Losses on futures come immediately, gains on the hedged item later.</p>
</div>`],
      ['hg-basis', '1. Basis risk', 'What remains', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Basis</span>$$b = S - F$$</div><div class="fcard"><span class="flabel">Price after hedging</span>$$F_1 + b_2$$</div><div class="fcard"><span class="flabel">Cross hedge</span>$$F_1 + (S_2^* - F_2) + (S_2 - S_2^*)$$</div></div>
<viz vizBasis>
<p>In a cross hedge $S^*$ is the price of the good on which the futures is written; the second bracket is the difference between the two goods. <b>Choice of contract:</b> the good with the highest correlation, and the delivery month just <b>after</b> the end of the hedge, because prices are erratic in the delivery month itself.</p>
<viz vizCase>`],
      ['hg-ratio', '2. Optimal hedge ratio', 'The bottom of the bowl', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Ratio</span>$$h^* = \rho\,\frac{\sigma_S}{\sigma_F}$$</div><div class="fcard"><span class="flabel">Contracts</span>$$N^* = h^*\frac{Q_A}{Q_F}$$</div><div class="fcard"><span class="flabel">With daily settlement</span>$$N^* = \hat h\,\frac{V_A}{V_F}$$</div></div>
<viz vizHr>
<p>$h^*$ is the slope of a regression of the changes in the spot price on those of the futures price; the effectiveness is its R². Estimation: <a href="#/frm1qa/regression">Linear Regression</a>.</p>
<viz vizTail>`],
      ['hg-eq', '3. Equity hedging', 'Turning the beta', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Complete hedge</span>$$N = \beta\frac{V_A}{V_F}$$</div><div class="fcard"><span class="flabel">To beta β*</span>$$N = (\beta^* - \beta)\frac{V_A}{V_F}$$</div></div>
<viz vizEq>`],
      ['hg-roll', '4. Rolling', 'Month after month', T`
<viz vizRoll>
<p>In a <b>stack</b> the entire quantity is hedged in the near month, in a <b>strip</b> each future delivery with the contract of its own month. The stack is more liquid but bears the risk of the price differences between months (rollover basis risk). More on such cases: <a href="#/frm1fd/disasters">Learning from Financial Disasters</a>; on the term structure of oil: <a href="#/frm1fmp/commodity">Commodity Forwards and Futures</a>.</p>`],
      ['hg-prac', 'In practice', 'A hedging programme for jet fuel', T`
<ol class="steps">
<li><b>Exposure</b><span class="who">airline treasury</span><p>200 million gallons next year; how much can be passed on to customers?</p></li>
<li><b>Compare with competitors</b><span class="who">board</span><p>If nobody hedges, ticket prices follow oil: hedge less.</p></li>
<li><b>Choose the contract</b><span class="who">treasury</span><p>Heating oil correlates at 0.9, crude oil at 0.85 but is more liquid.</p></li>
<li><b>Estimate the ratio</b><span class="who">quant</span><p>Regression of three-month changes over several years.</p></li>
<li><b>Number of contracts</b><span class="who">quant</span><p>By value; round.</p></li>
<li><b>Stagger</b><span class="who">treasury</span><p>70% next quarter, 50% the one after, 30% later.</p></li>
<li><b>Test liquidity</b><span class="who">risk</span><p>Oil falls by 40%: how much margin becomes due, and who lends it?</p></li>
<li><b>Report</b><span class="who">quarterly</span><p>Futures result and fuel costs always in one figure.</p></li>
</ol>`],
    ],
    viz: { vizBasis, vizCase, vizHr, vizTail, vizEq, vizRoll },
    qa: [
      ['What is basis risk and where does it come from?', 'The basis is the spot price of the hedged asset minus the futures price. When a hedge is lifted before maturity, the price obtained is the original futures price plus the basis at that time, which is uncertain. Sources: the hedged asset differs from the underlying of the futures; the exact date is unknown; the hedge must be closed before the delivery month. Changes in interest rates, storage costs and convenience yield also move it.', ['S − F', 'asset, date', 'F₁ + b₂']],
      ['Derive the minimum variance hedge ratio and interpret effectiveness.', 'The change in value per unit is ΔS − hΔF with variance σ²S + h²σ²F − 2hρσSσF. Setting the derivative with respect to h to zero gives h* = ρσS/σF, the slope of a regression of ΔS on ΔF. The variance remaining is σ²S(1 − ρ²), so that ρ² is the share removed. It equals one only with perfect correlation.', ['variance as a function of h', 'ρσS/σF', 'ρ²']],
      ['Discuss arguments for and against hedging by companies.', 'For: companies should concentrate on their business; volatile results may lead to crisis costs and missed investment; they know their risks better and trade more cheaply. Against: shareholders can diversify themselves; if competitors do not hedge and prices follow costs, hedging can increase fluctuation of margins; and a treasurer with losses on futures has difficulty explaining them.', ['core business, crisis costs', 'shareholders, competitors', 'explaining losses']],
      ['How can stock index futures be used to change the beta of a portfolio, and why not simply sell the shares?', 'The number of contracts is the difference between desired and present beta times the ratio of portfolio value to contract value; negative means selling. This is faster and cheaper than trading individual shares, reversible, and causes no taxes on gains. In addition the alpha of the selection is retained if the manager believes in the shares but not in the market.', ['(β* − β)V_A/V_F', 'cheap and quick', 'keep the alpha']],
      ['Explain the stack-and-roll strategy and its risks using Metallgesellschaft.', 'Long-dated obligations are hedged with short-dated futures, which are regularly closed and renewed. The company had promised fixed prices over up to ten years and bought near futures. As oil fell, immediate margin payments became due, while the offsetting gains lay years ahead; in addition the market changed to contango, making every roll cost money. The hedge failed for lack of liquidity.', ['short-dated, renewed', 'margin now, gains later', 'contango']],
    ],
    probs: [
      ['Basis (3 points)', 'Short hedge at 78. At the sale: spot 65, futures 66.5. Price obtained? And with spot 90, futures 91.5?', [
        ['65', T`$$65 + 11.5 = 76.5$$`],
        ['90', T`$$90 - 13.5 = 76.5$$`],
        ['Reason', T`$$F_1 + b_2 = 78 - 1.5$$`]]],
      ['Cross hedge (4 points)', '2 million gallons of jet fuel; σ_S = 17%, σ_F = 15% (per quarter, of prices of about the same level), ρ = 0.9; contract 42,000 gallons. h*, N*, effectiveness? With value adjustment for spot 2.60 and futures 2.50?', [
        ['Ratio', T`$$0.9\cdot 17/15 = 1.02$$`],
        ['Contracts', T`$$1.02\cdot 47.62 = 48.6 \approx 49$$`],
        ['Effectiveness', T`$$81\%$$`],
        ['By value', T`$$48.6\cdot 2.60/2.50 = 50.5$$`]]],
      ['Portfolio (3 points)', '50 million, beta 1.2, index futures 5,000 · 50. Contracts for beta 0 and for beta 0.6? Result with index −10% and beta 0.6?', [
        ['Beta 0', T`$$1.2\cdot 200 = 240\ \text{sold}$$`],
        ['Beta 0.6', T`$$120\ \text{sold}$$`],
        ['Result', T`$$-6 + 120\cdot 250{,}000\cdot 0.1/10^6 = -3\ \text{million} = -6\%$$`]]],
      ['Long hedge (2 points)', 'A cable maker buys futures at 8,400; at purchase spot is 9,100 and futures 9,060. Effective price?', [
        ['Gain', T`$$660$$`],
        ['Price', T`$$9100 - 660 = 8{,}440 = 8400 + 40$$`]]],
      ['Liquidity (2 points)', '150 million barrels in one-month futures; the price falls by 4 dollars within a month. Margin payment? Is it a loss?', [
        ['Payment', T`$$600\ \text{million immediately}$$`],
        ['Loss', 'Economically largely offset by the gain in value of the delivery contracts, but not in cash.']]],
    ],
    mcq: [
      ['A company that will sell a good in the future should use:', ['a short hedge', 'a long hedge', 'no futures', 'a long call'], 0, 'It loses when prices fall. A sold futures contract gains exactly then.'],
      ['The basis is defined as:', ['spot price minus futures price', 'futures price minus strike price', 'initial minus maintenance margin', 'bid minus ask'], 0, 'If the underlying of the futures is hedged, the basis goes to zero at maturity.'],
      ['A short hedger benefits if the basis:', ['rises unexpectedly', 'falls unexpectedly', 'remains zero', 'becomes negative'], 0, 'It obtains F₁ + b₂. The higher the basis at the end, the better the price.'],
      ['ρ = 0.8, σ_S = 6, σ_F = 8. The minimum variance hedge ratio is:', ['0.60', '1.07', '0.80', '0.64'], 0, '0.8 · 6/8 = 0.60.'],
      ['Same data: hedge effectiveness:', ['64%', '80%', '60%', '36%'], 0, 'ρ² = 0.8² = 0.64: this share of variance disappears.'],
      ['Portfolio 20 million, beta 1.5, contract value 200,000. Complete hedge:', ['sell 150', 'buy 150', 'sell 100', 'sell 67'], 0, '1.5 · 20,000,000/200,000 = 150 contracts, sold because the shares are owned.'],
      ['The appropriate delivery month is usually:', ['the first after the end of the hedge', 'the last before the end of the hedge', 'always the nearest', 'always the most distant'], 0, 'In the delivery month itself prices behave erratically, and a long hedger might receive goods.'],
      ['To raise beta from 0.8 to 1.2 with 10 million and a contract value of 100,000:', ['buy 40', 'sell 40', 'buy 120', 'buy 80'], 0, '(1.2 − 0.8) · 10,000,000/100,000 = 40. To raise the beta one buys.'],
      ['The main cause of the crisis at Metallgesellschaft was:', ['cash outflows from margin calls', 'a fraudulent trader', 'default of customers', 'missing futures markets'], 0, 'Futures losses were payable at once, whereas the gains on the delivery contracts lay in the distant future.'],
      ['The minimum variance hedge ratio equals:', ['the slope of a regression of ΔS on ΔF', 'the intercept of the regression', 'R²', 'the ratio of prices'], 0, 'The regression looks for the line with the smallest remaining variance, which is precisely the goal of the hedge.'],
      ['Hedging can increase the fluctuation of a company’s profit if:', ['selling prices move with input costs and competitors do not hedge', 'the correlation is one', 'the basis is zero', 'futures are liquid'], 0, 'Costs and selling prices then offset each other naturally. Whoever fixes only the costs destroys this balance.'],
      ['A hedge with futures on a different but similar commodity is called:', ['cross hedge', 'stack', 'strip', 'tail'], 0, 'For example, jet fuel is hedged with heating oil. The less perfect the correlation, the more basis risk.'],
    ],
    sum: {
      formulas: [['price obtained', T`$F_1 + b_2$`, 'basis b = S − F'], ['hedge ratio', T`$h^* = \rho\sigma_S/\sigma_F$`, 'effectiveness ρ²'], ['contracts', T`$N^* = h^*Q_A/Q_F$`, 'tailed: V_A/V_F'], ['beta', T`$N = (\beta^*-\beta)V_A/V_F$`, 'negative: sell']],
      mistakes: [['The best ratio is always 1.', 'ρσ_S/σ_F.'], ['Hedge = no risk.', 'Basis and liquidity risk remain.'], ['Judge the futures result alone.', 'Always with the hedged item.'], ['Nearest month is always best.', 'Just after the end of the hedge.']],
      terms: [['strengthening of the basis', 'the basis rises'], ['cross hedge', 'similar good'], ['tailing', 'adjustment for daily settlement'], ['stack', 'everything in the near month'], ['strip', 'each month separately']],
      goals: [['Short, long hedge; gains and losses', '<a href="#hg-basis">Part 1</a>, P1, P4'], ['For and against hedging', 'Part 0, T3'], ['Basis, cross hedging', 'Part 1, T1'], ['Optimal ratio, tailing', '<a href="#hg-ratio">Part 2</a>, T2, P2'], ['Index futures, stack and roll', '<a href="#hg-eq">Parts 3</a> and 4, T4, T5, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/futures">Futures Markets</a>. Next: <a href="#/frm1fmp/fx">Foreign Exchange Markets</a>.',
    },
    defs: { h: ['Minimum variance hedge ratio', ''], r: ['Correlation of the changes', ''], sS: ['Volatility of the change in the spot price', ''], sF: ['Volatility of the change in the futures price', ''], N: ['Optimal number of contracts', ''], QA: ['Size of the position hedged', ''], QF: ['Size of one contract', ''], VA: ['Value of the position', ''], VF: ['Value of one contract', 'futures price · size'], b: ['Beta', ''], F1: ['Futures price at the start', ''], b2: ['Basis at the end', ''] },
    symbols: [['h^*', 'h'], [T`\rho`, 'r'], [T`\sigma_S`, 'sS'], [T`\sigma_F`, 'sF'], ['N^*', 'N'], ['Q_A', 'QA'], ['Q_F', 'QF'], ['V_A', 'VA'], ['V_F', 'VF'], [T`\beta`, 'b'], ['F_1', 'F1'], ['b_2', 'b2']],
    terms: [['contango', 'Futures prices rise with maturity.'], ['exposure', 'Position whose value depends on the price concerned.'], ['multiplier', 'Amount of money per index point.']],
  });
})();
