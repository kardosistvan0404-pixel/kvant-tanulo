/* CFA Level I · Alternative Investments · Reading 80: Natural Resources
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace } = KT.tools;

  function vizTree(root) {
    const f = frame(root, 'When should a forest be cut?', 'One hectare of pine. The volume grows quickly at first, then more and more slowly.');
    const pr = slider(f.ctr, { label: 'Price of timber (per cubic metre)', min: 30, max: 120, step: 5, value: 70, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly rise in the timber price', min: -0.03, max: 0.05, step: 0.005, value: 0.01, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const V = t => 500 * Math.exp(-28 / t), pv = t => pr.value * (1 + g.value) ** t * V(t) / (1 + r.value) ** t, X = linspace(5, 80, 301); let b = X[0]; X.forEach(t => { if (pv(t) > pv(b)) b = t; });
      const t0 = Math.round(b);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [5, 80], label: 'Age at cutting (years)', format: n0 }, y: { domain: [0, pv(b) * 1.18], label: 'Present value per hectare', format: n0 }, legend: [{ label: 'present value of the timber', color: C3 }], series: [{ type: 'line', data: X.map(t => [t, pv(t)]), color: C3, width: 3 }, { type: 'vline', value: b, color: C2 }, { type: 'points', data: [[b, pv(b)]], color: C2, r: 7 }], labels: [{ x: b, y: pv(b) * 1.1, text: `cut at ${n0(b)}`, dx: 8 }] });
      const gr = (V(t0 + 1) / V(t0) - 1);
      f.out.innerHTML = `<span>Best age: <b>${n0(b)} years</b></span><span>Volume then: <b>${n0(V(b))} m³</b></span><span>Present value: <b>${n0(pv(b))}</b></span>`;
      explain(f.calc, [
        ['At the best age, how much does the forest grow in the next year?', T`\frac{${F(V(t0 + 1), 1)}}{${F(V(t0), 1)}} - 1 = ${P(gr, 1)}`],
        ['Together with the rise in the price:', T`(1 + ${P(gr, 1)})(1 + ${PP(g.value, 1)}) - 1 = ${P((1 + gr) * (1 + g.value) - 1, 1)}`],
        ['This is about the same as the required return. As long as the forest grows faster, waiting is worth it. When it grows more slowly, the money works better elsewhere.', T`${P((1 + gr) * (1 + g.value) - 1, 1)}\ \approx\ ${P(r.value, 1)}`],
        ['A field of wheat does not offer this choice: it has to be harvested when it is ripe. The right to wait is an option, and it is worth money.', null],
      ]);
    }
    upd();
  }

  function vizCurve(root) {
    const f = frame(root, 'Contango or backwardation?', 'Spot price: 80. The futures price depends on interest, storage and the convenience yield.');
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Storage cost per year', min: 0, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Convenience yield per year', min: 0, max: 20, step: 0.5, value: 12, format: n1 }, upd);
    function upd() {
      const Fw = t => 80 * (1 + r.value) ** t + (s.value - c.value) * t, X = linspace(0, 2, 81), F1 = Fw(1), ys = X.map(Fw), lo = Math.min(...ys, 80), hi = Math.max(...ys, 80);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 2], label: 'Maturity (years)', format: n1 }, y: { domain: [lo - 5, hi + 5], label: 'Price', format: n0 }, legend: [{ label: 'futures price', color: C1 }, { label: 'spot price', color: MUTED }], series: [{ type: 'hline', value: 80, color: MUTED }, { type: 'line', data: X.map(t => [t, Fw(t)]), color: C1, width: 3 }, { type: 'points', data: [[0, 80]], color: C4, r: 6 }, { type: 'points', data: [[1, F1]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>One-year futures: <b>${n2(F1)}</b></span><span><b>${F1 > 80.005 ? 'Contango' : F1 < 79.995 ? 'Backwardation' : 'Flat'}</b></span><span>If the spot price does not change, the long side earns: <b>${p1(80 / F1 - 1)}</b></span>`;
      explain(f.calc, [
        ['Futures price for one year:', T`80\cdot(1 + ${P(r.value, 1)}) + ${F(s.value, 1)} - ${F(c.value, 1)} = ${F(F1)}`],
        [F1 > 80 ? 'Higher than the spot price: contango. The futures price has to come down to the spot price by maturity, so the long side loses by this.' : 'Lower than the spot price: backwardation. The futures price climbs up to the spot price by maturity, so the long side gains by this.', T`\frac{80 - ${F(F1)}}{${F(F1)}} = ${P(80 / F1 - 1, 1)}`],
        ['A high convenience yield indicates scarcity: it is worth having the goods at hand now, for example because a refinery would otherwise have to stop.', null],
      ]);
    }
    upd();
  }

  function vizShock(root) {
    const f = frame(root, 'Why do commodity prices jump?', 'Supply is rigid in the short run: a new oil well or crop takes months or years.');
    const d = slider(f.ctr, { label: 'Demand shock', min: -0.2, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Elasticity of supply', min: 0.02, max: 1.5, step: 0.02, value: 0.1, format: n2 }, upd);
    const ed = slider(f.ctr, { label: 'Elasticity of demand', min: 0.05, max: 1.5, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const x = d.value / (e.value + ed.value), p1_ = Math.max(0.05, 1 + x), Q = linspace(0.75, 1.25, 41), S = q => 1 + (q - 1) / e.value, D = (q, k) => 1 + (1 + k - q) / ed.value, qe = 1 + e.value * x, cl = a => a.filter(z => z[1] >= -0.5 && z[1] <= 3);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0.75, 1.25], label: 'Quantity (original = 1)', format: n2 }, y: { domain: [0, 2.4], label: 'Price (original = 1)', format: n1 }, legend: [{ label: 'supply', color: C1 }, { label: 'demand, before', color: MUTED }, { label: 'demand, after', color: C2 }], series: [{ type: 'line', data: cl(linspace(0.75, 1.25, 401).map(q => [q, S(q)])), color: C1, width: 3 }, { type: 'line', data: cl(Q.map(q => [q, D(q, 0)])), color: MUTED, width: 2.5, dash: '5 4' }, { type: 'line', data: cl(Q.map(q => [q, D(q, d.value)])), color: C2, width: 3 }, { type: 'points', data: [[1, 1]], color: MUTED, r: 6 }, { type: 'points', data: [[qe, p1_]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Change in price: <b>${p0(x)}</b></span><span>Change in quantity: <b>${p1(e.value * x)}</b></span>`;
      explain(f.calc, [
        ['Change in price (linear approximation):', T`\frac{\text{demand shock}}{\varepsilon_S + \varepsilon_D} = \frac{${P(d.value, 0)}}{${F(e.value)} + ${F(ed.value)}} = ${P(x, 0)}`],
        ['Change in quantity:', T`${F(e.value)}\cdot ${PP(x, 0)} = ${P(e.value * x, 1)}`],
        [e.value < 0.3 ? 'With rigid supply almost the entire shock appears in the price. This is why commodities are so volatile.' : 'With flexible supply the quantity adjusts, and the price hardly moves. In commodities this takes years.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1alt/resources',
    kicker: 'CFA Level I · Alternative Investments · Reading 80',
    title: 'Natural Resources: Farmland, Timberland and Commodities',
    lead: 'A wheat field, a pine forest, a barrel of oil, a bar of gold. They pay no coupon and publish no profit report. A barrel of oil will still be a barrel of oil in ten years, only its storage costs money. Why buy it then? Because its price moves differently from shares, and usually goes up when inflation does. And the land not only has a price, but a harvest too.',
    tex: T`F \approx S(1 + r) + \text{storage cost} - \text{convenience yield}`,
    legend: [['c-beta', 'futures price and spot price'], ['c-prem', 'costs and benefits of holding']],
    story: [
      ['an-land', '<path d="M8 54 H112 M16 54 V44 M28 54 V40 M40 54 V44" stroke="currentColor" stroke-width="3"/><path d="M76 54 V44 M58 44 L76 10 L94 44 Z" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Land and forest', 'Rent, harvest, waiting'],
      ['an-com', '<path d="M36 12 H72 V54 H36 Z M36 24 H72 M36 42 H72" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="92" cy="42" r="12" fill="var(--hero-accent)"/>', 'Commodities', 'Metals, energy, crops'],
      ['an-curve', '<path d="M14 34 H106" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 4"/><path d="M14 34 C44 28 76 20 106 10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 34 C44 40 76 48 106 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Futures price', 'Contango, backwardation'],
      ['an-risk', '<path d="M12 46 L30 42 L46 46 L62 12 L78 36 L94 30 L108 34" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 54 H108" stroke="currentColor" stroke-width="2.5"/>', 'Risk and return', 'Shocks and inflation'],
    ],
    secs: [
      ['an-theory', 'Theory', 'Theory: an asset that does not produce cash', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Commodity</b><p>Standard, exchangeable good: oil, copper, wheat.</p></div>
<div><b>Spot price</b><p>Price of immediate delivery.</p></div>
<div><b>Futures price</b><p>Price agreed today for later delivery.</p></div>
<div><b>Convenience yield</b><p>Benefit of having the goods physically at hand.</p></div>
<div><b>Contango</b><p>The futures price is higher than the spot price.</p></div>
<div><b>Backwardation</b><p>The futures price is lower than the spot price.</p></div>
<div><b>TIMO</b><p>Manager specialized in timberland.</p></div>
<div><b>CTA</b><p>Commodity trading adviser: manager of a futures fund.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first standardized futures contract was born at the <b>Chicago Board of Trade</b> in 1865. Farmers brought their grain into the city all at once in autumn, the price collapsed, and unsold wheat was often thrown into the river. In spring there was a shortage, and the price jumped. Forward contracts solved this: it became worth storing grain, because the selling price was already fixed. The price difference between autumn and spring became the payment for storage. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: wheat today and wheat in six months are two goods</h3>
<p>Whoever buys today ties up money and pays for storage, but has the goods. Whoever buys on futures is free of both, but has nothing in the warehouse. The difference between the two prices weighs these against each other.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The commodity can be stored.</b> Grain and copper can. Electricity hardly: there the formula does not work.</p>
<p><b>2. The convenience yield is not observable.</b> We infer it from prices: it is what is missing from the equation.</p>
<p><b>3. Futures replace physical goods.</b> Only partly: the return of futures also contains the rolling of contracts, not only the change of the spot price.</p>
<p><b>4. Correlation with inflation persists.</b> It was typically so in the past, but differs from commodity to commodity.</p>
</div>`],
      ['an-land', 'Land and forest', 'Raw land, farmland, timberland', T`
<table class="t"><tr><th></th><th>Raw land</th><th>Farmland</th><th>Timberland</th></tr>
<tr><td>Income</td><td>lease, rise in price</td><td>+ crops, animals</td><td>+ timber</td></tr>
<tr><td>What decides its value?</td><td colspan="3">location above all; for the last two also closeness of roads and markets, water, quality of soil</td></tr>
<tr><td>Typical owner</td><td>institutions</td><td>families, individuals</td><td>institutions, often through a TIMO</td></tr>
<tr><td>Size</td><td>varies</td><td>smaller</td><td>much larger</td></tr>
<tr><td>Timing of the harvest</td><td></td><td>fixed, short season</td><td>flexible: one can wait for a better price</td></tr></table>
<viz tree>
<p>All three are <b>illiquid</b>. Financing is more difficult than for buildings: mostly bank loans or private debt. Small investors can enter through farmland REITs. Crops and trees absorb carbon, so those interested in climate protection (ESG) also like them.</p>
<p>Farmers often protect themselves against a fall in price with a <b>short futures position</b>.</p>
<deal hedge>`],
      ['an-com', 'Commodities', 'Commodities and access to them', T`
<table class="t"><tr><th>Sector</th><th>Examples</th></tr>
<tr><td><b>Metals</b></td><td>industrial: copper, aluminium; precious: gold, silver</td></tr>
<tr><td><b>Agricultural products</b></td><td>wheat, maize, coffee, livestock</td></tr>
<tr><td><b>Energy</b></td><td>crude oil, natural gas, coal</td></tr></table>
<p>The contract also specifies the <b>quality</b> and the <b>place of delivery</b>. The state often has a say: it supports farmers, subsidizes food, owns mines. Climate policy reduces the demand for coal and oil, and increases that for lithium, cobalt and nickel.</p>
<h3>How can we invest in them?</h3>
<table class="t"><tr><th>Route</th><th>For whom?</th></tr>
<tr><td><b>Physical goods</b></td><td>mostly gold; storage and transport cost money</td></tr>
<tr><td><b>Derivatives:</b> futures, forwards, options</td><td>most usual; with exchange-traded futures the clearing house removes practically all counterparty risk</td></tr>
<tr><td><b>ETP:</b> ETFs and ETNs</td><td>for those who can buy only securities</td></tr>
<tr><td><b>Managed futures fund (CTA)</b></td><td>active management; as a partnership with hedge fund fees, or as a public fund with a small minimum</td></tr>
<tr><td><b>Separately managed account (SMA)</b></td><td>for large investors with individual requirements</td></tr>
<tr><td><b>Specialized funds</b></td><td>one sector, for example oil and gas</td></tr>
<tr><td><b>Shares of producers</b></td><td>indirect: the quality of the company also counts</td></tr></table>`],
      ['an-curve', 'Futures price', 'Pricing: contango and backwardation', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Futures price</span>$$\small F \approx S(1 + r) + \text{storage cost} - \text{convenience yield}$$</div></div>
<viz curve>
<table class="t"><tr><th></th><th>Contango</th><th>Backwardation</th></tr>
<tr><td>Futures price</td><td>above the spot price</td><td>below the spot price</td></tr>
<tr><td>Convenience yield</td><td>low: there is plenty in store</td><td>high: scarcity</td></tr>
<tr><td>For the long side</td><td>reduces the return</td><td>increases the return</td></tr></table>
<div class="box key"><p>The investor in futures has to <b>roll</b>: they sell the expiring contract and buy a later one. In contango they always sell the cheaper and buy the dearer one.</p></div>`],
      ['an-risk', 'Risk and return', 'Sources of risk, return and diversification', T`
<viz shock>
<table class="t"><tr><th>What moves prices?</th><th>Example</th></tr>
<tr><td>Economic growth</td><td>construction and industry consume copper</td></tr>
<tr><td>Weather, disease</td><td>drought, frost in the coffee plantation</td></tr>
<tr><td>Geopolitics</td><td>war, embargo, export ban</td></tr>
<tr><td>Inventories</td><td>if warehouses are empty, every bad news makes the price jump</td></tr>
<tr><td>Cost of production</td><td>deeper wells, remote mines</td></tr></table>
<h3>What does it bring to the portfolio?</h3>
<table class="t"><tr><th>Asset</th><th>Volatility compared with shares</th><th>Link with shares and bonds</th></tr>
<tr><td>Commodities</td><td>higher</td><td>low</td></tr>
<tr><td>Farmland, timberland</td><td>lower, similar to bonds (partly due to appraisals)</td><td>low</td></tr></table>
<p>The greatest merit of commodities: they <b>protect against inflation</b>. When inflation is high, they have typically beaten both shares and bonds, when it is low, they lagged behind.</p>`],
      ['an-prac', 'In practice', 'How is it done in practice? The year of a wheat farmer', T`
<p>A farmer in the plains expects 500 tonnes of wheat for August. It is March, the August futures price is 220 euros. At this price the year is profitable, below 190 it is not.</p>
<ol class="steps">
<li><b>March: hedge</b><span class="who">farmer, broker</span><p>Sells futures for 400 tonnes. Not for 500, because the quantity of the crop is uncertain.</p></li>
<li><b>June: drought in other countries</b><p>The futures price is 260. Daily settlement: $-40\cdot 400 = -16{,}000$ euros. Has to be paid in, the bank lends for it.</p></li>
<li><b>July: rain, good crop everywhere</b><p>The price falls to 180.</p></li>
<li><b>August: harvest</b><p>480 tonnes. Sells it locally for 178, which gives $85{,}440$ euros.</p></li>
<li><b>Closing the futures at 180</b><p>$+40\cdot 400 = 16{,}000$ euros profit in total.</p></li>
<li><b>Total</b><p>$101{,}440$ euros, which is 211 per tonne. Without hedging: 178, which would have been a loss.</p></li>
<li><b>Who was on the other side?</b><span class="who">mill, fund</span><p>A mill that wanted to fix its purchase price, and an investor looking for protection against inflation.</p></li>
</ol>`],
    ],
    deals: {
      hedge: { w: 720, h: 165, aria: 'Hedging with futures', nodes: { M: { x: 100, y: 60, label: 'Local buyer', sub: 'spot price', kind: 'mkt', w: 130 }, F: { x: 360, y: 60, label: 'Farmer', sub: 'fixed income', kind: 'me', w: 130 }, X: { x: 620, y: 60, label: 'Exchange', sub: 'short futures', kind: 'bank', w: 130 } }, edges: [{ from: 'F', to: 'M', label: 'wheat', color: 'c4', lane: 1 }, { from: 'M', to: 'F', label: 'spot price', color: 'c1', lane: 1 }, { from: 'X', to: 'F', label: 'F − S', color: 'c3' }], caption: 'Spot price + (F − S) = F. If the price falls, the futures pay the difference. If it rises, the farmer pays, but gets more for the wheat.' },
    },
    viz: { tree: vizTree, curve: vizCurve, shock: vizShock },
    qa: [
      ['Compare farmland and timberland as investments.', 'Both can give lease income, a rise in the price of land, and income from output, and both are illiquid, their value depending mostly on location. Farmland is mainly in the hands of individuals and families, in smaller lots, and its crop must be harvested in a short time. Timberland is mainly owned by institutions, in large lots, needs expertise, which can be obtained through a TIMO. Its harvest can be delayed until prices are better, and the trees continue to grow meanwhile.', ['three sources of return', 'illiquid, location', 'owners and size', 'flexible harvest']],
      ['Explain contango and backwardation with the help of the pricing formula.', 'The futures price is approximately the spot price increased by interest and storage costs and reduced by the convenience yield. If the convenience yield is low, the futures price is higher than the spot price: contango. If it is so high that it exceeds the costs of holding, the futures price is lower: backwardation. As the futures price converges to the spot price, contango reduces, backwardation increases the return of the long side.', ['formula', 'convenience yield', 'convergence', 'effect on long side']],
      ['Why are commodity prices so volatile?', 'Because supply is inelastic in the short run: opening a mine, drilling a well or growing a crop takes time. So if demand changes with the business cycle, or supply falls because of weather, disease, war or an accident, quantity cannot adjust, only the price. The effect is even stronger if inventories are low.', ['inelastic supply', 'lead times', 'demand cycle', 'supply shocks, inventories']],
      ['What is the role of commodities in a portfolio?', 'Their returns have had low correlation with global shares and bonds, so they reduce portfolio risk. Commodity prices tend to move together with inflation, so they serve as an inflation hedge: at high inflation they usually outperform shares and bonds, at low inflation they lag behind. In return we have to accept high volatility and sensitivity to geopolitics and weather.', ['low correlation', 'inflation hedge', 'high volatility', 'geopolitics, weather']],
      ['What ways are there of gaining exposure to commodities?', 'Physical purchase is possible, but storage and transport cost money. Derivatives, primarily futures, are the most common. Exchange-traded products suit those who can hold only securities. Managed futures funds offer active management, separately managed accounts serve large investors with special needs, and there are specialized funds for one sector. Shares of producers give only indirect exposure.', ['physical', 'futures', 'ETP', 'CTA, SMA, specialized funds']],
    ],
    probs: [
      ['Futures price', 'Copper costs 9,000 euros a tonne. Risk-free rate 3%, storage 150 euros a year, convenience yield 60 euros. How much is the one-year futures price? Contango or backwardation?', [
        ['Futures price', T`$$9{,}000\cdot 1.03 + 150 - 60 = 9{,}360$$`],
        ['Type', 'Higher than the spot price: contango.']]],
      ['Implied convenience yield', 'Oil: spot price 85, one-year futures 81, interest 5%, storage 4. How much is the convenience yield?', [
        ['Without a convenience yield', T`$$85\cdot 1.05 + 4 = 93.25$$`],
        ['Convenience yield', T`$$93.25 - 81 = 12.25$$`],
        ['Meaning', 'Backwardation. The market says that there is a shortage of oil, and it is worth much to have it at hand.']]],
      ['Return of the long side', 'An investor buys the previous futures (81). A year later the spot price is 83. How much is their profit, and how much did the holder of physical oil earn after storage?', [
        ['Futures', T`$$83 - 81 = +2$$ although the spot price fell.`],
        ['Physical', T`$$83 - 85 - 4 = -6$$ and the money was also tied up.`]]],
      ['Supply shock', 'Elasticity of supply 0.05, of demand 0.15. Drought reduces supply by 4%. By how much does the price rise approximately?', [
        ['Change in price', T`$$\frac{4\%}{0.05 + 0.15} = 20\%$$`],
        ['Remark', 'A shortage of 4% causes a price rise of 20%.']]],
    ],
    mcq: [
      ['The value of raw land depends mainly on:', ['the weather', 'location', 'the harvest'], 1, 'Like that of all real estate.'],
      ['The owner of timberland, unlike that of a wheat field:', ['has no price risk', 'can choose the time of harvest', 'cannot get a loan'], 1, 'Trees grow on while waiting.'],
      ['TIMO is:', ['a manager specialized in forests', 'a type of futures', 'a farm subsidy'], 0, 'Timberland investment management organization.'],
      ['The most common way of gaining exposure to commodities:', ['physical storage', 'derivatives', 'buying mines'], 1, 'Above all futures.'],
      ['If the convenience yield is zero, the futures price is:', ['above the spot price', 'below the spot price', 'equal to it'], 0, 'Interest and storage raise it.'],
      ['A market in backwardation indicates:', ['plenty of inventory', 'scarcity now', 'zero interest'], 1, 'High convenience yield.'],
      ['Contango for a long-only futures investor:', ['reduces the return', 'increases the return', 'is neutral'], 0, 'The futures price converges down to the spot.'],
      ['Spot 50, interest 4%, storage 1, convenience yield 5. One-year futures:', ['48', '53', '58'], 0, '52 + 1 − 5.'],
      ['Commodity prices are volatile mainly because, in the short run:', ['supply is inelastic', 'demand is constant', 'inventories are infinite'], 0, 'Quantity cannot adjust.'],
      ['During high inflation commodities usually:', ['lag behind bonds', 'outperform shares and bonds', 'do not move'], 1, 'Inflation hedge.'],
      ['A farmer expecting a harvest hedges with:', ['long futures', 'short futures', 'a long call option'], 1, 'They are afraid of a fall in price.'],
      ['A large investor with individual requirements would use:', ['an ETN', 'a separately managed account', 'a farmland REIT'], 1, 'Tailored to their needs.'],
    ],
    sum: {
      formulas: [
        ['futures price', T`$F \approx S(1 + r) + \text{storage} - \text{convenience yield}$`, 'one year'],
        ['contango', T`$F \gt S$`, 'bad for the long side'],
        ['backwardation', T`$F \lt S$`, 'good for the long side'],
        ['price effect of a shock', T`$\dfrac{\text{shock}}{\varepsilon_S + \varepsilon_D}$`, 'approximation'],
      ],
      mistakes: [['Mixing up contango and backwardation.', 'Contango: futures above spot.'], ['Subtracting storage costs.', 'They are added. The convenience yield is subtracted.'], ['Thinking the return of futures equals the change of the spot price.', 'It also contains the roll.'], ['Believing farmland and commodities are equally volatile.', 'The measured volatility of land is much lower.']],
      terms: [['spot price', 'immediate delivery'], ['convenience yield', 'benefit of holding'], ['contango / backwardation', 'futures above / below spot'], ['rolling', 'replacing the expiring contract'], ['CTA', 'manager of a futures fund'], ['TIMO', 'forest manager'], ['ETP', 'exchange-traded product']],
      goals: [['Raw land, timberland, farmland', '<a href="#an-land">Part 1</a>, T1'], ['Features of commodities', '<a href="#an-com">Part 2</a>, <a href="#an-curve">Part 3</a>, T2, T5, P1–P3'], ['Risk, return, diversification', '<a href="#an-risk">Part 4</a>, T3, T4, P4']],
      note: '<b>Which year is your exam?</b> The Alternative Investments readings are the same in 2026 and 2027.',
    },
    defs: { F: ['Futures price', 'Price agreed today for delivery at maturity.'], S: ['Spot price', 'Price of immediate delivery.'], eS: ['Elasticity of supply', 'By what percentage quantity supplied changes if the price rises by 1%.'], eD: ['Elasticity of demand', 'By what percentage demand falls if the price rises by 1%.'] },
    symbols: [[/\\varepsilon_S/, 'eS'], [/\\varepsilon_D/, 'eD'], [/(?<![A-Za-z\\])F(?![A-Za-z])/, 'F'], [/(?<![A-Za-z\\_])S(?![A-Za-z])/, 'S']],
    terms: [['inelastic', 'Quantity hardly reacts to the price.'], ['clearing house', 'Stands between buyer and seller, and guarantees performance.'], ['counterparty risk', 'The other party may not perform.'], ['ETNs', 'Exchange-traded notes: debt of a bank that follows an index.'], ['geopolitics', 'Wars, sanctions, conflicts between states.'], ['ESG', 'Environmental, social and governance aspects.']],
  });
})();
