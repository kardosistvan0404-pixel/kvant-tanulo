/* CFA Level II · Fixed Income · The Arbitrage-Free Valuation Framework
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, tree, rateTree, bondTree, caseLab, button, F, FP, P, PP, p0, p1, p2, n0, n1, n2, pct, rng, normal, C1, C2, C3, C4, MUTED, linspace } = KT.tools;
  const H = ['Today', 'Year 1', 'Year 2', 'Year 3', 'Year 4'];

  function vizArb(root) {
    const f = frame(root, 'Free money on the table?', 'Three government bonds, one- and two-year zeros and a two-year coupon bond (5% coupon). Is the price of the coupon bond consistent with the zeros?');
    const a = slider(f.ctr, { label: 'Price of the one-year zero', min: 94, max: 99, step: 0.1, value: 97, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Price of the two-year zero', min: 88, max: 98, step: 0.1, value: 93.5, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Market price of the coupon bond', min: 95, max: 110, step: 0.1, value: 104, format: n1 }, upd);
    function upd() {
      const v = 0.05 * a.value + 1.05 * b.value, g = v - p.value, M = Math.max(v, p.value), z = x => x / M * 100;
      f.plot.innerHTML = bars([{ label: '0.05 × one-year zero', w: z(0.05 * a.value), color: C1, text: n2(0.05 * a.value) }, { label: '1.05 × two-year zero', off: z(0.05 * a.value), w: z(1.05 * b.value), color: C3, text: n2(1.05 * b.value) }, { label: 'Market price', w: z(p.value), color: MUTED, text: n2(p.value) }]);
      f.out.innerHTML = Math.abs(g) < 0.005 ? '<span>No arbitrage</span>' : `<span>Riskless profit: <b>${n2(Math.abs(g))}</b> per 100</span><span>${g > 0 ? 'Buy the bond and sell its parts (stripping)' : 'Buy the parts and sell the bond (reconstitution)'}</span>`;
      explain(f.calc, [
        ['Payments of the coupon bond: 5 in one year, 105 in two. We can put this together from zeros:', T`0.05\cdot ${F(a.value, 1)} + 1.05\cdot ${F(b.value, 1)} = ${F(v, 2)}`],
        ['Compared with the market price:', T`${F(v, 2)} - ${F(p.value, 2)} = ${F(g, 2)}`],
        ['The sum of the parts has to equal the whole (value additivity). If not, everyone trades until it does.', null],
      ]);
    }
    upd();
  }

  function vizTree(root) {
    const f = frame(root, 'Building a tree', 'Spot curve and volatility in, tree of one-year rates out. The tree has to give back the price of every benchmark bond.');
    const a = slider(f.ctr, { label: 'One-year spot rate', min: 0.01, max: 0.07, step: 0.0025, value: 0.03, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Four-year spot rate', min: 0.01, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const S = [0, 1, 2, 3].map(i => a.value + (s.value - a.value) * i / 3), D = S.map((x, i) => (1 + x) ** -(i + 1)), r = rateTree(D, v.value), fw = D.map((d, i) => (i ? D[i - 1] / d : 1 / d) - 1);
      f.plot.innerHTML = tree(r.map((c, t) => c.map((x, j) => ({ a: t ? 'u'.repeat(t - j) + 'd'.repeat(j) : 'known', b: p2(x) }))), H);
      f.out.innerHTML = `<span>Forward rates: ${fw.map(x => `<b>${p2(x)}</b>`).join(', ')}</span><span>Ratio of neighbours: <b>${n2(Math.exp(2 * v.value))}</b></span>`;
      explain(f.calc, [
        ['Neighbouring rates are two standard deviations apart:', T`i_u = i_d\,e^{2\sigma} = i_d\cdot e^{2\cdot ${F(v.value, 2)}} = i_d\cdot ${F(Math.exp(2 * v.value), 3)}`],
        ['Year 1: by trial, until the two-year zero is worth exactly its market price.', T`\tfrac12\left[\frac{1}{${F(1 + r[1][0], 5)}} + \frac{1}{${F(1 + r[1][1], 5)}}\right]\Big/ ${F(1 + r[0][0], 4)} = ${F(D[1], 5)}`],
        ['The middle of each column is approximately the forward rate of that year:', T`\sqrt{${P(r[1][0], 2)}\cdot ${P(r[1][1], 2)}} = ${P(Math.sqrt(r[1][0] * r[1][1]), 2)}\approx ${P(fw[1], 2)}`],
        ['The properties of a lognormal model: rates cannot be negative, and at higher rates the fluctuation in points is larger.', null],
      ]);
    }
    upd();
  }

  function vizBack(root) {
    const f = frame(root, 'Backward from maturity', 'Three-year bond on the tree. Spot rates 3%, 3.5%, 4%.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.08, step: 0.0025, value: 0.05, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const D = [0.03, 0.035, 0.04].map((x, i) => (1 + x) ** -(i + 1)), r = rateTree(D, v.value), C = c.value * 100, V = bondTree(r, C), sp = D.reduce((a, d, i) => a + d * (i === 2 ? 100 + C : C), 0);
      f.plot.innerHTML = tree(V.map((col, t) => col.map((x, j) => ({ a: t < 3 ? `rate ${p2(r[t][j])}` : 'repayment', b: n2(x), ex: t === 0 }))), H);
      f.out.innerHTML = `<span>Value on the tree: <b>${n2(V[0][0])}</b></span><span>With spot rates: <b>${n2(sp)}</b></span>`;
      explain(f.calc, [
        ['Top node of year 2: next year’s 100 and coupon, discounted at the rate of the node.', T`\frac{100 + ${F(C, 2)}}{${F(1 + r[2][0], 4)}} = ${F(V[2][0], 2)}`],
        ['Top node of year 1: average of the two possible values, plus coupon.', T`\frac{\tfrac12(${F(V[2][0], 2)} + ${F(V[2][1], 2)}) + ${F(C, 2)}}{${F(1 + r[1][0], 4)}} = ${F(V[1][0], 2)}`],
        ['Today:', T`\frac{\tfrac12(${F(V[1][0], 2)} + ${F(V[1][1], 2)}) + ${F(C, 2)}}{${F(1 + r[0][0], 4)}} = ${F(V[0][0], 2)}`],
        ['Change volatility: the nodes move apart, the value today does not change. For an option-free bond the tree is unnecessary, it only pays off where an option is involved.', null],
      ]);
    }
    upd();
  }

  function vizPath(root) {
    const f = frame(root, 'Path by path', 'The same three-year bond: four possible paths. The average of their values is the price.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.08, step: 0.0025, value: 0.05, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const D = [0.03, 0.035, 0.04].map((x, i) => (1 + x) ** -(i + 1)), r = rateTree(D, v.value), C = c.value * 100, W = [['up, up', 0, 0], ['up, down', 0, 1], ['down, up', 1, 1], ['down, down', 1, 2]].map(([l, a, b]) => { const R = [r[0][0], r[1][a], r[2][b]], d1 = 1 / (1 + R[0]), d2 = d1 / (1 + R[1]), d3 = d2 / (1 + R[2]); return [l, R, C * d1 + C * d2 + (100 + C) * d3]; }), m = W.reduce((a, w) => a + w[2], 0) / 4;
      f.plot.innerHTML = table(['Path', 'Year 1', 'Year 2', 'Year 3', 'Present value'], [...W.map(w => [w[0], ...w[1].map(p2), n2(w[2])]), ['<b>Average</b>', '', '', '', `<b>${n2(m)}</b>`]]);
      f.out.innerHTML = `<span>Pathwise value: <b>${n2(m)}</b></span><span>Backward induction: <b>${n2(bondTree(r, C)[0][0])}</b></span><span>With n periods the number of paths: 2ⁿ⁻¹</span>`;
      explain(f.calc, [
        ['First path:', T`\frac{${F(C, 2)}}{${F(1 + W[0][1][0], 4)}} + \frac{${F(C, 2)}}{${F(1 + W[0][1][0], 4)}\cdot ${F(1 + W[0][1][1], 4)}} + \frac{${F(100 + C, 2)}}{${F(1 + W[0][1][0], 4)}\cdot ${F(1 + W[0][1][1], 4)}\cdot ${F(1 + W[0][1][2], 4)}} = ${F(W[0][2], 2)}`],
        ['Average:', T`\frac{${W.map(w => F(w[2], 2)).join(' + ')}}{4} = ${F(m, 2)}`],
        ['For 30 years monthly the number of paths would be 2³⁵⁹: here we select a few thousand at random. This is Monte Carlo.', null],
      ]);
    }
    upd();
  }

  function vizMc(root) {
    const f = frame(root, 'Vasicek, CIR, Ho–Lee: what do they do with the rate?', 'Short rate today 3%. Eight random paths over 10 years.');
    const a = slider(f.ctr, { label: 'Speed of mean reversion (a)', min: 0, max: 1.5, step: 0.05, value: 0.4, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Long-run rate (b)', min: 0, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (yearly, at a rate of 3%)', min: 0, max: 0.03, step: 0.001, value: 0.012, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Model', min: 1, max: 3, step: 1, value: 1, format: v => ['Vasicek', 'CIR', 'Ho–Lee'][v - 1] }, upd);
    let seed = 7; button(f, 'New paths', () => { seed++; upd(); });
    function upd() {
      const r = rng(seed * 91), L = [], N = 120, dt = 10 / N, col = [C1, C3, C4, MUTED]; let neg = 0, min = 1;
      for (let k = 0; k < 8; k++) { let x = 0.03, D = [[0, x]], hit = false; for (let i = 1; i <= N; i++) { const e = normal(r) * Math.sqrt(dt); x += m.value === 3 ? 0.001 * dt + s.value * e : a.value * (b.value - x) * dt + (m.value === 1 ? s.value : s.value / Math.sqrt(0.03) * Math.sqrt(Math.max(0, x))) * e; if (m.value === 2) x = Math.max(0, x); if (x < 0) hit = true; min = Math.min(min, x); D.push([i * dt, x]); } if (hit) neg++; L.push({ type: 'line', data: D, color: col[k % 4], width: 2 }); }
      const Y = L.flatMap(l => l.data.map(q => q[1]));
      draw(f.plot, { height: 230, x: { domain: [0, 10], label: 'Year', format: n0 }, y: { domain: [Math.min(-0.005, ...Y) - 0.002, Math.max(...Y) + 0.004], label: 'Short rate', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, ...(m.value < 3 ? [{ type: 'hline', value: b.value, color: C2 }] : []), ...L] });
      f.out.innerHTML = `<span>Lowest rate: <b>${p2(min)}</b></span><span>Paths with a negative rate: <b>${neg} of 8</b></span><span>${m.value < 3 && a.value > 0 ? `Half of a deviation disappears in ${n1(Math.log(2) / a.value)} years` : 'No return to a mean'}</span>`;
      explain(f.calc, [
        ['The equation of the model:', m.value === 1 ? T`dr = ${F(a.value, 2)}\,(${P(b.value, 1)} - r)\,dt + ${F(s.value, 3)}\,dz` : m.value === 2 ? T`dr = ${F(a.value, 2)}\,(${P(b.value, 1)} - r)\,dt + ${F(s.value / Math.sqrt(0.03), 3)}\sqrt{r}\,dz` : T`dr = \theta_t\,dt + ${F(s.value, 3)}\,dz`],
        ['Average change in the first year from 3%:', m.value < 3 ? T`${F(a.value, 2)}\cdot(${P(b.value, 1)} - 3\%) = ${P(a.value * (b.value - 0.03), 2)}` : T`\theta = 0.10\%\ \text{(from the curve)}`],
        [m.value === 2 ? 'In the CIR model fluctuation decreases with the rate, therefore it cannot become negative.' : 'Fluctuation does not depend on the level, so the rate can also be negative. After 2014 this turned from a mistake into an advantage in Europe.', null],
      ]);
    }
    upd();
  }

  const O = ['CIR', 'Vasicek', 'Ho–Lee', 'KWF', 'Gauss+'];
  const vizMod = root => caseLab(root, 'Which model?', 'Match the description to the model.', [
    ['Mean reversion, and volatility proportional to the square root of the rate.', 0, '', ''],
    ['Mean reversion, constant volatility; the rate can become negative.', 1, '', ''],
    ['Fits today’s curve with a time-dependent drift; normal distribution, constant volatility.', 2, '', 'The first arbitrage-free model.'],
    ['Like Ho–Lee, but for the logarithm of the rate: rates cannot be negative.', 3, '', 'Kalotay, Williams and Fabozzi.'],
    ['Several factors: short, medium and long-term rates; the long one reverts to a mean, the short one follows central bank policy.', 4, '', ''],
    ['Equilibrium model that never gives a negative rate.', 0, '', ''],
  ], O);

  KT.chapter({
    id: 'cfa2fi/trees', level: 'II',
    kicker: 'CFA Level II · Fixed Income',
    title: 'The Arbitrage-Free Valuation Framework',
    lead: 'The value of an ordinary bond can be calculated from a curve. But if the issuer can repay it whenever that suits them, we have to know not only today’s rates, but all possible ones of the future. This chapter builds a tree on which interest rates go up and down, and which nevertheless gives back exactly today’s market prices.',
    tex: T`V = \frac{\htmlClass{c-beta}{\tfrac12(V_u + V_d)} + C}{1 + \htmlClass{c-prem}{i}}`,
    legend: [['c-beta', 'average of the two possible futures'], ['c-prem', 'one-year rate of the node']],
    story: [
      ['tr-arb', '<path d="M24 20 H96 M60 20 V54 M44 54 H76" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="24" cy="32" r="9" fill="var(--hero-accent)"/><circle cx="96" cy="32" r="9" fill="none" stroke="currentColor" stroke-width="3"/>', 'No free lunch', 'Whole = sum of parts'],
      ['tr-tree', '<path d="M18 32 L50 18 L84 8 M50 18 L84 30 M18 32 L50 46 L84 30 M50 46 L84 56" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="18" cy="32" r="6" fill="var(--hero-accent)"/>', 'The tree', 'Calibration'],
      ['tr-back', '<path d="M100 14 L64 24 L28 32 M100 34 L64 24 M100 34 L64 42 L28 32 M100 54 L64 42" fill="none" stroke="currentColor" stroke-width="3"/><path d="M44 8 L28 8 L34 2 M28 8 L34 14" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Backwards and by path', 'Induction, Monte Carlo'],
      ['tr-model', '<path d="M12 44 C24 14 36 52 48 30 S72 20 84 34 S100 26 108 28" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 30 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Term structure models', 'CIR, Vasicek, Ho–Lee'],
    ],
    secs: [
      ['tr-theory', 'Theory', 'Theory: a value that nobody can profit from', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Arbitrage</b><p>Riskless profit without own money.</p></div>
<div><b>Law of one price</b><p>Same cash flow, same price.</p></div>
<div><b>Value additivity</b><p>The whole is worth as much as its parts together.</p></div>
<div><b>Dominance</b><p>Something is free, though it pays; or cheaper, though it pays more.</p></div>
<div><b>Interest rate tree</b><p>Possible one-year rates, with branches up and down.</p></div>
<div><b>Calibration</b><p>Adjusting the tree so that it returns market prices.</p></div>
<div><b>Backward induction</b><p>From maturity back to today, node by node.</p></div>
<div><b>Path dependent</b><p>Payment depends also on how we got there.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1979 <b>Cox, Ross and Rubinstein</b> drew their tree for share prices. With interest rates it is harder: not one price moves, but a whole curve, and it must fit all bonds at the same time. <b>Ho and Lee</b> (1986) succeeded first, by making the starting curve an input rather than a result. <b>Black, Derman and Toy</b> at Goldman Sachs (1990) added that rates should be lognormal and volatility adjustable: the tree of this chapter is a relative of theirs. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: we do not forecast, we calibrate</h3>
<p>The tree does not want to say where interest rates will go. It says: if the market price of ordinary bonds is right, then what is the value of a complicated one that is consistent with them? So its first examination is always this: does it give back the known prices?</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Up and down with a probability of ½.</b> A risk-neutral probability, not a forecast.</p>
<p><b>2. Benchmark bonds are correctly priced.</b> If not, the tree inherits the error.</p>
<p><b>3. Volatility is known</b> and constant. This is the most important estimated input.</p>
<p><b>4. Rates are lognormal.</b> Hence they are positive, and fluctuate in proportion to their level.</p>
</div>`],
      ['tr-arb', 'No free lunch', 'Arbitrage-free value', T`
<viz arb>
<div class="compare">
<div><h4>Value additivity</h4><p>If the whole is cheaper than the parts: buy and strip. If dearer: assemble (reconstitution).</p></div>
<div><h4>Dominance</h4><p>Two riskless zeros, price 95 and 96, both pay 100 at the same time: buy the cheaper, sell the dearer.</p></div>
</div>
<p><b>Option-free bond:</b> each payment discounted at its own spot rate. With a single YTM for all the payments, bonds with different coupons would be mispriced.</p>`],
      ['tr-tree', 'The tree', 'The binomial interest rate tree', T`
<viz tree>
<ol class="steps">
<li><b>First rate</b><p>Today’s one-year rate, known.</p></li>
<li><b>Second column</b><p>We guess the lower rate, the upper is e^(2σ) times it.</p></li>
<li><b>Check</b><p>Does the tree value the two-year benchmark at its market price? If too high, raise the rates.</p></li>
<li><b>Next columns</b><p>In the same way with the three-year benchmark, and so on.</p></li>
</ol>
<p><b>Volatility</b> comes from past data or from the prices of interest rate options (implied).</p>`],
      ['tr-back', 'Backwards and by path', 'Backward induction, pathwise valuation, Monte Carlo', T`
<viz back>
<viz path>
<table class="t"><tr><th>Method</th><th>For what?</th></tr>
<tr><td>Spot rates</td><td>option-free bond</td></tr>
<tr><td>Backward induction</td><td>callable, putable bond: a decision has to be made at each node</td></tr>
<tr><td>Monte Carlo (pathwise)</td><td>path-dependent payments: mortgage-backed securities</td></tr></table>
<p><b>Why not a tree for mortgages?</b> Prepayment depends on whether rates have been low before: those who wanted to refinance have already done so (burnout). At the node of the tree this past is not visible. In Monte Carlo a constant (drift) is added to all the rates until the simulation gives back benchmark prices. More paths: more precise in a statistical sense, but not better if the model is bad.</p>`],
      ['tr-model', 'Term structure models', 'Models of the term structure', T`
<viz mc>
<table class="t"><tr><th>Model</th><th>Type</th><th>Equation</th><th>Feature</th></tr>
<tr><td><b>CIR</b></td><td>equilibrium</td><td>$dr = a(b - r)dt + \sigma\sqrt{r}\,dz$</td><td>not negative</td></tr>
<tr><td><b>Vasicek</b></td><td>equilibrium</td><td>$dr = a(b - r)dt + \sigma\,dz$</td><td>can be negative</td></tr>
<tr><td><b>Ho–Lee</b></td><td>arbitrage-free</td><td>$dr = \theta_t\,dt + \sigma\,dz$</td><td>fits the curve; normal</td></tr>
<tr><td><b>KWF</b></td><td>arbitrage-free</td><td>$d\ln r = \theta_t\,dt + \sigma\,dz$</td><td>fits; lognormal</td></tr>
<tr><td><b>Gauss+</b></td><td>multifactor</td><td>short, medium, long factor</td><td>hump-shaped volatility</td></tr></table>
<div class="compare">
<div><h4>Equilibrium model</h4><p>Starts from the economy, few parameters. Its prices may differ from the market: may show mispricing, but not suitable for hedging.</p></div>
<div><h4>Arbitrage-free model</h4><p>Starts from market prices, more parameters. Better for valuing derivatives.</p></div>
</div>
<viz mod>`],
      ['tr-prac', 'In practice', 'How is it done in practice? Morning calibration at a bank', T`
<ol class="steps">
<li><b>7:15</b><span class="who">quantitative analyst</span><p>Prices of 30 swaps and 60 swaptions come in.</p></li>
<li><b>Curve</b><p>Bootstrapping, interpolation. One quote is out of line: error in data entry.</p></li>
<li><b>Volatility</b><p>From swaptions, not from the past.</p></li>
<li><b>Calibration</b><p>The computer solves the drift month by month over 30 years.</p></li>
<li><b>Test</b><p>All 30 swaps are returned within 0.01 bp. The swaptions with an average error of 0.4 bp.</p></li>
<li><b>Use</b><p>4,000 bonds with embedded options are revalued.</p></li>
<li><b>Control</b><span class="who">risk management</span><p>The second model (normal instead of lognormal) differs by 0.6% on callable bonds: this difference becomes a reserve for model risk.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { arb: vizArb, tree: vizTree, back: vizBack, path: vizPath, mc: vizMc, mod: vizMod },
    qa: [
      ['What is arbitrage-free valuation?', 'A valuation that gives a price at which nobody can make a riskless profit without capital. It is based on the law of one price; its two violations are the lack of value additivity and dominance. An option-free bond has to be valued as a package of zero-coupon bonds, discounting each payment at its own spot rate.', ['law of one price', 'additivity, dominance', 'spot rates']],
      ['Describe the binomial interest rate tree and its calibration.', 'One-period rates in each period go up or down with equal probability; neighbouring rates are two standard deviations apart, that is, a factor of e^(2σ), and are lognormal. It is calibrated so that it returns the market prices of benchmark bonds; the middle rate is close to the forward rate of the period. Volatility is estimated or implied.', ['lognormal, e^(2σ)', 'benchmark prices', 'middle = forward']],
      ['When is backward induction needed, and when Monte Carlo?', 'For option-free bonds neither: spot rates suffice. If the payment depends on the rate of the node, as with callable or putable bonds, backward induction on a tree is suitable, since at each node we can examine exercise. If the payment depends on the path, as with mortgage-backed securities, pathwise valuation with Monte Carlo is needed.', ['node decision', 'path dependence', 'MBS']],
      ['Why do pathwise valuation and backward induction give the same for an option-free bond?', 'Because both average discounted payments over the same risk-neutral probabilities, only in a different order: one node by node, the other over entire paths. In a tree of n periods the number of different paths is two to the power of n − 1.', ['same probabilities', 'order of averaging', '2^(n−1)']],
      ['Compare equilibrium and arbitrage-free models.', 'Equilibrium models (CIR, Vasicek) derive the curve from economic variables, with mean reversion and few parameters, but do not necessarily fit market prices. Arbitrage-free models (Ho–Lee, KWF) take the curve as given and calibrate the time-dependent drift to it, so are better suited for pricing derivatives. CIR and KWF do not allow negative rates, Vasicek and Ho–Lee do.', ['economic vs market inputs', 'mean reversion', 'negative rates']],
    ],
    probs: [
      ['Arbitrage', 'One-year zero 96, two-year zero 91. Two-year bond with a 6% coupon costs 101.50. Profit?', [
        ['Parts', T`$$0.06\cdot 96 + 1.06\cdot 91 = 5.76 + 96.46 = 102.22$$`],
        ['Transaction', 'We buy the bond, strip it and sell the two payments.'],
        ['Profit', T`$$102.22 - 101.50 = 0.72$$`]]],
      ['Neighbouring rates', 'The lowest rate in year 2 is 3.2%, volatility 12%. The other two?', [
        ['Factor', T`$$e^{0.24} = 1.2712$$`],
        ['Middle', T`$$3.2\cdot 1.2712 = 4.07\%$$`],
        ['Upper', T`$$4.07\cdot 1.2712 = 5.17\%$$`]]],
      ['Calibration', 'One-year rate 3%. Two-year par yield 3.6%. Volatility 15%. Is a lower rate of 3.6% suitable in year 1?', [
        ['Upper rate', T`$$3.6\cdot e^{0.30} = 4.86\%$$`],
        ['Values', T`$$\frac{103.6}{1.0486} = 98.80;\qquad \frac{103.6}{1.036} = 100.00$$`],
        ['Today', T`$$\frac{\tfrac12(98.80 + 100.00) + 3.6}{1.03} = 100.00$$`],
        ['Conclusion', 'Exactly suitable: the par bond is worth 100.']]],
      ['Backward induction', 'Tree: 3%; 4.5% and 3.5%; Two-year bond, 5% coupon. Value? With paths?', [
        ['Year 1', T`$$\frac{105}{1.045} = 100.48;\qquad \frac{105}{1.035} = 101.45$$`],
        ['Today', T`$$\frac{\tfrac12(100.48 + 101.45) + 5}{1.03} = 102.88$$`],
        ['Paths', T`$$\frac{5}{1.03} + \frac{105}{1.03\cdot 1.045} = 102.41;\quad \frac{5}{1.03} + \frac{105}{1.03\cdot 1.035} = 103.35;\quad \text{average } 102.88$$`]]],
      ['Mean reversion', 'Vasicek: a = 0.5; b = 4%; σ = 1%; r = 6%. Expected change in one month and its standard deviation?', [
        ['Drift', T`$$0.5\cdot(4 - 6)/12 = -0.083\%$$`],
        ['Random part', T`$$1\%\cdot\sqrt{1/12} = 0.289\%$$`],
        ['Lesson', 'In the short run chance dominates, over years mean reversion.']]],
    ],
    vignette: '<p><b>Case.</b> Pavel Haddad works with a two-period tree. Today’s one-year rate is 2.50%; in year 1 the rates are 4.10% (up) and 3.04% (down). The two-year benchmark is a 3% annual coupon bond, whose market price is 100.00. Pavel’s intern makes three statements. 1: “The tree gives a higher value for an option-free bond if we raise volatility and recalibrate.” 2: “Mortgage-backed securities should be valued by backward induction, because it is more accurate than simulation.” 3: “In the CIR model the rate may become negative.” Pavel also wants to value a two-year bond with a 6% coupon.</p>',
    mcq: [
      ['The volatility assumed in the tree:', ['15%', '30%', '1.35%'], 0, 'ln(4.10/3.04)/2.'],
      ['Value of the benchmark at the upper node of year 1 (without coupon):', ['98.94', '99.96', '100.49'], 0, '103/1.041.'],
      ['Value of the benchmark by the tree:', ['99.96', '100.00', '101.5'], 0, '(½(98.94 + 99.96) + 3)/1.025.'],
      ['Based on this the calibration is:', ['nearly right, the rates are a little too high', 'right, exactly', 'wrong, the rates are far too low'], 0, 'The value is somewhat below 100.'],
      ['Value of the 6% bond:', ['105.71', '106.00', '104.35'], 0, 'Year 1: 101.82 and 102.87; (102.35 + 6)/1.025 = 105.7.'],
      ['Statement 1 is:', ['right', 'wrong: it does not change'], 1, 'Calibration ensures that option-free bonds have exactly their market price at any volatility. Only bonds with options change.'],
      ['Statement 2 is:', ['right', 'wrong: payments are path dependent'], 1, 'Prepayments depend on how interest rates have moved so far, not only on the current node. Backward induction does not know this history.'],
      ['Statement 3 is:', ['right', 'wrong: volatility falls to zero with the rate'], 1, 'In CIR volatility is proportional to the square root of the rate. When the rate approaches zero, the random part disappears and the rate is pulled up again.'],
      ['Number of paths in a tree with four periods:', ['4', '8', '16'], 1, '2³.'],
      ['Which model takes today’s curve as an input?', ['Vasicek', 'Ho–Lee', 'CIR'], 1, 'The arbitrage-free Ho–Lee model adapts its drift to the current curve. Equilibrium models such as Vasicek and CIR produce their own curve.'],
      ['The probability of ½ in the tree is:', ['risk neutral', 'forecast of the central bank', 'estimated from the past'], 0, 'The rates in the tree are adjusted so that with ½ the market prices result. It is not a statement on what will really happen.'],
      ['If a bond is cheaper than the total of its stripped parts, one should:', ['buy it and sell the parts', 'sell it and buy the parts', 'do nothing'], 0, 'One buys the cheap and sells the dear version of identical payments. This is value additivity (stripping).'],
    ],
    sum: {
      formulas: [['node value', T`$\dfrac{\tfrac12(V_u + V_d) + C}{1 + i}$`, 'backwards'], ['neighbouring rates', T`$i_u = i_d\,e^{2\sigma}$`, ''], ['number of paths', T`$2^{n-1}$`, 'n periods'], ['CIR', T`$dr = a(b-r)dt + \sigma\sqrt{r}\,dz$`, 'non-negative'], ['Vasicek', T`$dr = a(b-r)dt + \sigma\,dz$`, 'may be negative'], ['Ho–Lee; KWF', T`$dr = \theta_t dt + \sigma dz$; $d\ln r = \theta_t dt + \sigma dz$`, 'fits the curve']],
      mistakes: [['Coupon left out of the node.', 'Average + coupon, then discount.'], ['Volatility changes the option-free value.', 'It does not.'], ['More paths = better model.', 'Only a smaller statistical error.'], ['½ is a forecast.', 'Risk-neutral.']],
      terms: [['stripping', 'selling a bond by payments'], ['reconstitution', 'assembling it from zeros'], ['calibration', 'fitting to market prices'], ['burnout', 'prepayment slows after earlier refinancing'], ['mean reversion', 'return to a long-run level'], ['implied volatility', 'from option prices']],
      goals: [['Arbitrage-free value, option-free bond', '<a href="#tr-arb">Part 1</a>, T1, P1'], ['Binomial tree, calibration', '<a href="#tr-tree">Part 2</a>, T2, P2–P3'], ['Backward induction, pathwise, Monte Carlo', '<a href="#tr-back">Part 3</a>, T3–T4, P4'], ['Term structure models', '<a href="#tr-model">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2fi/term">Term Structure and Interest Rate Dynamics</a>, next: <a href="#/cfa2fi/embedded">Bonds with Embedded Options</a>.',
    },
    defs: { V: ['Value of the bond', 'u: after a rise of rates, d: after a fall.'], C: ['Coupon', ''], i: ['One-year rate at the node', 'u: upper, d: lower.'], s: ['Volatility', ''], a: ['Speed of mean reversion', ''], b: ['Long-run mean of the rate', ''], r: ['Short rate', ''], t: ['Time-dependent drift', 'Calibrated to the curve.'], z: ['Random shock', 'Normally distributed.'] },
    symbols: [['V_u', 'V'], ['V_d', 'V'], ['V', 'V'], ['C', 'C'], ['i_u', 'i'], ['i_d', 'i'], ['i', 'i'], [T`\sigma`, 's'], [T`\theta_t`, 't'], ['dz', 'z']],
    terms: [['zero-coupon bond', 'Bond with a single payment at maturity.'], ['spot rate', 'Yield on a zero-coupon bond.'], ['Mortgage-backed securities', 'Bonds paid from mortgage loans.'], ['Prepayment', 'Early repayment of a loan.'], ['swaptions', 'Options on interest rate swaps.'], ['lognormal', 'Its logarithm is normally distributed.'], ['Monte Carlo', 'Valuation by random simulation.']],
  });
})();
