/* FRM Part I · Valuation and Risk Models · Calculating and Applying VaR
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const qn = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (normCdf(m) < p) a = m; else b = m; } return (a + b) / 2; }, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function vizHs(root) {
    const f = frame(root, 'Historical simulation', 'Portfolio: 6 million in shares, 4 million in bonds. Each of the last 500 days is replayed on today’s portfolio (artificial data).');
    const R = rng(21), D = Array.from({ length: 500 }, (_, i) => { const v = i % 125 > 95 ? 2.2 : 0.8, a = normal(R), b = normal(R); return [0.01 * v * a, 0.004 * v * (-0.3 * a + 0.95 * b)]; });
    const w = slider(f.ctr, { label: 'Shares (million)', min: 0, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.996, step: 0.002, value: 0.99, format: p1 }, upd);
    function upd() {
      const L = D.map((d, i) => [-(w.value * d[0] + 4 * d[1]) * 1000, i + 1]).sort((a, b) => b[0] - a[0]), k = Math.max(1, Math.round(500 * (1 - c.value))), v = L[k - 1][0], es = k > 1 ? mean(L.slice(0, k - 1).map(x => x[0])) : v, V = L.map(x => x[0]), m = Math.max(...V.map(Math.abs)) * 1.05, h = hist(V, -m, m, 40);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 180, x: { domain: [-m, m], label: 'Loss (thousand)', format: n0 }, y: { domain: [0, h.max * 1.1], label: 'Days', format: n0 }, series: [{ type: 'area', data: h.pts, color: C1 }, { type: 'vline', value: v, color: C2 }] });
      f.plot.querySelector('.b').innerHTML = table(['Rank', 'Scenario (day)', 'Loss (thousand)'], L.slice(0, 7).map((x, i) => [n0(i + 1), n0(x[1]), n1(x[0])]), k <= 7 ? [k - 1] : []);
      f.out.innerHTML = `<span>VaR: rank <b>${n0(k)}</b>, <b>${n1(v)} thousand</b></span><span>ES (average of those worse): <b>${n1(es)} thousand</b></span>`;
      explain(f.calc, [
        ['Rank:', T`500\cdot(1 - ${F(c.value, 3)}) = ${F(k, 0)}`],
        ['Loss in a scenario:', T`-(${F(w.value, 1)}\cdot r_{shares} + 4\cdot r_{bonds})\ \text{million}`],
        ['Prices and exchange rates change by percentages, interest rates and spreads by basis points. No distribution is assumed, but only what has happened in these 500 days can happen.', null],
      ]);
    }
    upd();
  }

  function vizDn(root) {
    const f = frame(root, 'Delta-normal: linear portfolio', 'Two positions with daily volatilities 1.2% and 0.8%.');
    const a = slider(f.ctr, { label: 'Position 1 (million)', min: -20, max: 20, step: 1, value: 10, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Position 2 (million)', min: -20, max: 20, step: 1, value: 15, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Days', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const x = a.value * 0.012, y = b.value * 0.008, s = Math.sqrt(Math.max(0, x * x + y * y + 2 * r.value * x * y)), z = 2.326, q = Math.sqrt(t.value), v = [Math.abs(x), Math.abs(y), Math.abs(x) + Math.abs(y), s].map(u => u * z * q), k = 90 / Math.max(v[2], 0.01);
      f.plot.innerHTML = bars([{ label: 'VaR of position 1', w: v[0] * k, color: C1, text: n3(v[0]) }, { label: 'VaR of position 2', w: v[1] * k, color: C2, text: n3(v[1]) }, { label: 'Sum', w: v[2] * k, color: MUTED, text: n3(v[2]) }, { label: 'VaR of the portfolio', w: v[3] * k, color: C4, text: n3(v[3]) }]);
      f.out.innerHTML = `<span>Portfolio VaR 99%, ${n0(t.value)} days: <b>${n3(v[3])} million</b></span><span>Diversification: <b>${n3(v[2] - v[3])}</b></span><span>ES 99%: <b>${n3(s * q * 2.665)}</b></span>`;
      explain(f.calc, [
        ['Standard deviations in currency:', T`${F(a.value, 0)}\cdot 0.012 = ${F(x, 3)};\quad ${F(b.value, 0)}\cdot 0.008 = ${F(y, 3)}`],
        ['Portfolio, one day:', T`\sqrt{${FP(x, 3)}^2 + ${FP(y, 3)}^2 + 2\cdot ${FP(r.value, 2)}\cdot ${FP(x, 3)}\cdot ${FP(y, 3)}} = ${F(s, 4)}`],
        ['VaR:', T`2.326\cdot\sqrt{${F(t.value, 0)}}\cdot ${F(s, 4)} = ${F(v[3], 3)}\ \text{million}`],
      ]);
    }
    upd();
  }

  function vizNl(root) {
    const f = frame(root, 'Options: where delta deceives', '1,000 options on a share at 100. Loss at the 1% price fall according to delta, delta-gamma and full revaluation.');
    let k = 'Short call'; ['Long call', 'Short call', 'Long put', 'Short put'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const s = slider(f.ctr, { label: 'Daily volatility', min: 0.005, max: 0.05, step: 0.001, value: 0.02, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Days', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const bs = (S, c) => { const v = 0.3 * Math.sqrt(0.25), a = (Math.log(S / 100) + 0.02 * 0.25 + v * v / 2) / v, b = a - v; return c * (S * normCdf(c * a) - 100 * Math.exp(-0.005) * normCdf(c * b)); };
    function upd() {
      const c = k.includes('call') ? 1 : -1, q = k.startsWith('Long') ? 1 : -1, v = 0.15, d1 = (0.005 + v * v / 2) / v, de = c * normCdf(c * d1) * q, ga = phi(d1) / (100 * v) * q, val = S => q * (bs(S, c) - bs(100, c)), sd = s.value * Math.sqrt(t.value) * 100, dir = de > 0 ? -1 : 1, dS = Math.max(-60, dir * 2.326 * sd), X = linspace(60, 140, 100), A = x => de * (x - 100), B = x => A(x) + ga / 2 * (x - 100) ** 2, C = X.map(val), lo = Math.min(...C, ...X.map(A)), hi = Math.max(...C, ...X.map(A));
      draw(f.plot, { height: 220, x: { domain: [60, 140], label: 'Share price', format: n0 }, y: { domain: [lo - 1, hi + 1], label: 'Change in value per option', format: n0 }, legend: [{ label: 'exact', color: C1 }, { label: 'delta', color: C2 }, { label: 'delta and gamma', color: C4 }], series: [{ type: 'line', data: X.map((x, i) => [x, C[i]]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, A(x)]), color: C2, width: 2, dash: true }, { type: 'line', data: X.map(x => [x, Math.max(lo - 1, Math.min(hi + 1, B(x)))]), color: C4, width: 2, dash: true }, { type: 'vline', value: Math.max(60, Math.min(140, 100 + dS)), color: MUTED }] });
      const L = [-A(100 + dS), -B(100 + dS), -val(100 + dS)].map(x => x * 1000);
      f.out.innerHTML = `<span>Unfavourable price: <b>${n1(100 + dS)}</b></span><span>Delta-normal VaR: <b>${n0(L[0])}</b></span><span>Delta-gamma: <b>${n0(L[1])}</b></span><span>Full revaluation: <b>${n0(L[2])}</b></span>`;
      explain(f.calc, [
        ['Delta only:', T`1000\cdot |${F(de, 3)}|\cdot ${F(Math.abs(dS), 2)} = ${F(L[0], 0)}`],
        ['With gamma:', T`\Delta P \approx \delta\,\Delta S + \tfrac12\gamma(\Delta S)^2 = ${F(A(100 + dS), 2)} + ${FP(B(100 + dS) - A(100 + dS), 2)}`],
        [q > 0 ? 'Bought options have positive gamma: delta-normal exaggerates the VaR.' : 'Sold options have negative gamma: delta-normal understates the VaR, i.e. in the more dangerous case.', null],
      ]);
    }
    upd();
  }

  function vizMc(root) {
    const f = frame(root, 'Monte Carlo: how exact is the result?', 'Portfolio with normal losses (σ = 1 million) and a share of jumps. The simulation is repeated 200 times.');
    const n = slider(f.ctr, { label: 'Paths per simulation', min: 100, max: 3000, step: 100, value: 500, format: n0 }, upd);
    const j = slider(f.ctr, { label: 'Probability of a jump of −3 million', min: 0, max: 0.05, step: 0.005, value: 0.01, format: p1 }, upd);
    function upd() {
      const R = rng(8), out = []; for (let k = 0; k < 200; k++) { const L = new Float64Array(n.value); for (let i = 0; i < n.value; i++) L[i] = normal(R) + (R() < j.value ? 3 : 0); L.sort(); out.push(L[Math.round(n.value * 0.99) - 1]); }
      const m = mean(out), s = sdev(out), h = hist(out, 1.5, 5.5, 40); let a = 0, b = 10; for (let i = 0; i < 50; i++) { const x = (a + b) / 2; if ((1 - j.value) * normCdf(x) + j.value * normCdf(x - 3) < 0.99) a = x; else b = x; }
      draw(f.plot, { height: 190, x: { domain: [1.5, 5.5], label: 'Estimated VaR 99% (million)', format: n1 }, y: { domain: [0, h.max * 1.1], label: 'Simulations', format: n0 }, series: [{ type: 'area', data: h.pts, color: C1 }, { type: 'vline', value: a, color: C2 }] });
      f.out.innerHTML = `<span>True VaR: <b>${n3(a)}</b></span><span>Average of the estimates: <b>${n3(m)}</b></span><span>Standard error: <b>${n3(s)}</b></span>`;
      explain(f.calc, [
        ['The error falls only with the square root of the number of paths: four times as many for half the error.', T`s \propto \frac{1}{\sqrt{n}}`],
        ['Each path: draw random numbers for all risk factors, correlated; revalue the portfolio; note the loss. In the end sort as with historical simulation.', null],
        ['If full revaluation takes too long, one uses delta and gamma (partial simulation).', null],
      ]);
    }
    upd();
  }

  function vizWc(root) {
    const f = frame(root, 'VaR and worst case', 'A one-day VaR of 99% is exceeded on 1% of days. How bad is the worst of n days?');
    const n = slider(f.ctr, { label: 'Number of days', min: 5, max: 250, step: 5, value: 100, format: n0 }, upd);
    function upd() {
      const X = linspace(0, 5, 160), g = x => n.value * normCdf(x) ** (n.value - 1) * phi(x), Y = X.map(g), e = X.reduce((m, x, i) => m + x * Y[i] * 5 / 160, 0), q = qn(0.99 ** (1 / n.value));
      draw(f.plot, { height: 190, x: { domain: [0, 5], label: 'Loss in standard deviations', format: n1 }, y: { domain: [0, Math.max(...Y) * 1.1], label: 'Density of the worst loss', format: n1 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'vline', value: 2.326, color: C2 }] });
      f.out.innerHTML = `<span>VaR 99%: <b>2.33</b></span><span>Expected worst loss: <b>${n2(e)}</b></span><span>Probability of at least one exceedance: <b>${p1(1 - 0.99 ** n.value)}</b></span><span>99% bound of the worst loss: <b>${n2(q)}</b></span>`;
      explain(f.calc, [
        ['At least one exceedance:', T`1 - 0.99^{${F(n.value, 0)}} = ${P(1 - 0.99 ** n.value, 1)}`],
        ['Worst loss below x with probability', T`N(x)^{${F(n.value, 0)}} = 0.99 \Rightarrow x = ${F(q, 2)}`],
        ['VaR answers “how much on a normal bad day?”, worst-case analysis “how bad will the worst of these days be?”.', null],
      ]);
    }
    upd();
  }

  function vizBreak(root) {
    const f = frame(root, 'Correlation breakdown', 'Long 100 million in one market, short 100 million in a similar one. Daily volatilities 1.5%.');
    const a = slider(f.ctr, { label: 'Correlation in normal times', min: 0, max: 0.99, step: 0.01, value: 0.9, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Correlation in the crisis', min: -0.5, max: 0.99, step: 0.01, value: 0.3, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility in the crisis', min: 0.015, max: 0.06, step: 0.0025, value: 0.035, format: p2 }, upd);
    function upd() {
      const g = (s, r) => 100 * s * Math.sqrt(2 * (1 - r)) * 2.326, x = g(0.015, a.value), y = g(0.015, b.value), z = g(v.value, b.value), k = 90 / Math.max(x, y, z);
      f.plot.innerHTML = bars([{ label: 'VaR, normal times', w: x * k, color: C1, text: n2(x) }, { label: 'other correlation only', w: y * k, color: C2, text: n2(y) }, { label: 'correlation and volatility', w: z * k, color: C4, text: n2(z) }]);
      f.out.innerHTML = `<span>The hedge is worth <b>${n1(z / x)} times</b> less than thought</span>`;
      explain(f.calc, [
        ['Standard deviation of the difference:', T`100\cdot 1.5\%\cdot\sqrt{2(1 - ${F(a.value, 2)})} = ${F(x / 2.326, 3)}`],
        ['In the crisis:', T`100\cdot ${P(v.value, 2)}\cdot\sqrt{2(1 - ${FP(b.value, 2)})} = ${F(z / 2.326, 3)}`],
        ['For long-only portfolios it is the other way round: rising correlations destroy diversification. In both cases correlations from calm periods are deceptive.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/var', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 2',
    title: 'Calculating and Applying VaR',
    lead: 'Three ways lead to VaR: replaying the past, calculating with sensitivities and the normal distribution, or rolling dice in the computer. The first knows no crisis that has not happened yet, the second no curved options, and the third takes all night. Whoever knows their weaknesses can use all three.',
    tex: T`\Delta P \approx \htmlClass{c-beta}{\delta}\,\Delta S + \tfrac12\,\htmlClass{c-prem}{\gamma}\,(\Delta S)^2`,
    legend: [['c-beta', 'delta: enough for linear portfolios'], ['c-prem', 'gamma: the curvature of options']],
    story: [
      ['vr-hs', '<path d="M16 32 A22 22 0 1 0 26 14" fill="none" stroke="currentColor" stroke-width="5"/><path d="M28 4 L24 16 L36 20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M38 20 V33 L48 38" stroke="var(--hero-accent)" stroke-width="5" fill="none"/><path d="M74 52 V30 M84 52 V18 M94 52 V40 M104 52 V26" stroke="currentColor" stroke-width="6"/>', 'Historical simulation', 'Replaying the past'],
      ['vr-dn', '<path d="M10 54 L108 10" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 48 C50 46 70 34 100 6" fill="none" stroke="currentColor" stroke-width="5"/>', 'Delta-normal', 'A straight line instead of a curve'],
      ['vr-mc', '<rect x="14" y="16" width="32" height="32" rx="5" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="26" r="3.5" fill="currentColor"/><circle cx="36" cy="38" r="3.5" fill="currentColor"/><path d="M56 32 L76 20 L92 26 L108 10 M56 32 L76 38 L92 30 L108 42 M56 32 L76 46 L108 56" stroke="var(--hero-accent)" stroke-width="3.5" fill="none"/>', 'Monte Carlo', 'Thousands of possible days'],
      ['vr-wc', '<path d="M60 8 L108 54 H12 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 24 V38 M60 44 V49" stroke="var(--hero-accent)" stroke-width="6"/>', 'Worst case', 'When correlations break'],
    ],
    secs: [
      ['vr-theory', '0. Theory', 'From risk factors to loss', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Risk factor</b><p>Market variable on which the value depends.</p></div>
<div><b>Linear portfolio</b><p>Value changes in proportion to the factors: shares, forwards.</p></div>
<div><b>Non-linear portfolio</b><p>Contains options; the change depends on the size of the movement.</p></div>
<div><b>Scenario</b><p>A joint change of all factors.</p></div>
<div><b>Full revaluation</b><p>New valuation of each position in each scenario.</p></div>
<div><b>Delta, gamma</b><p>First and second derivative with respect to the price.</p></div>
<div><b>Correlation matrix</b><p>Contains the co-movement of all factors.</p></div>
<div><b>Standard error</b><p>Chance fluctuation of an estimate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>RiskMetrics (1994) used the delta-normal method, because computers of the time could manage no more overnight. Historical simulation became popular because everyone understands it: “on 19 October 1987 we would have lost this much”. In 2007 many banks found that their two-year window contained only calm days. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two separate questions</h3>
<p>First: how can the risk factors change until tomorrow? Second: what is the portfolio worth then? The three methods answer the first question with history, the normal distribution, or a simulated model; and the second exactly or approximately with delta and gamma.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Historical simulation:</b> the next day resembles one of the days in the window.</p>
<p><b>2. Delta-normal:</b> normal factors and linear portfolio. For options both fail.</p>
<p><b>3. Monte Carlo:</b> the assumed distribution and correlations are correct. More paths do not repair a wrong model.</p>
<p><b>4. All:</b> square-root-of-time rule requires independent days with constant volatility.</p>
</div>`],
      ['vr-hs', '1. Historical simulation', 'Replaying the past', T`
<viz vizHs>
<p><b>Stressed measures:</b> instead of the last years one takes the 250 days that would have been worst for today’s portfolio, such as 2008. Refinements with age or volatility weighting: <a href="#/frm1vrm/volatility">Measuring and monitoring volatility</a>.</p>`],
      ['vr-dn', '2. Delta-normal', 'A straight line instead of a curve', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Linear portfolio</span>$$\sigma_P^2 = \sum_i\sum_j a_ia_j\rho_{ij}\sigma_i\sigma_j$$</div><div class="fcard"><span class="flabel">VaR and ES</span>$$VaR = \sigma_P\,N^{-1}(X)\sqrt{T}$$</div><div class="fcard"><span class="flabel">Position in an option</span>$$a = \delta\,S$$</div></div>
<viz vizDn>
<viz vizNl>
<p>Limits: linear approximation, fat tails ignored, correlations unstable. For a bond portfolio one uses duration, or several points of the yield curve, since the curve moves not only in parallel.</p>`],
      ['vr-mc', '3. Monte Carlo', 'Thousands of possible days', T`
<viz vizMc>
<table class="t"><thead><tr><th></th><th>Historical</th><th>Delta-normal</th><th>Monte Carlo</th></tr></thead><tbody>
<tr><td>Distribution</td><td>as observed, including fat tails</td><td>normal</td><td>freely selectable</td></tr>
<tr><td>Correlations</td><td>contained in the data</td><td>estimated</td><td>estimated or copulas</td></tr>
<tr><td>Options</td><td>full revaluation</td><td>poor</td><td>full revaluation</td></tr>
<tr><td>Speed</td><td>medium</td><td>seconds</td><td>slow</td></tr>
<tr><td>Weakness</td><td>only what was in the window; ghost effects when an extreme day drops out</td><td>linear, thin tails</td><td>model risk, simulation error</td></tr>
</tbody></table>`],
      ['vr-wc', '4. Worst case', 'When correlations break', T`
<viz vizWc>
<viz vizBreak>
<p>Stress tests with correlations of crises answer the question that VaR leaves open: <a href="#/frm1vrm/stress">Stress testing</a>. Backtesting and further methods from the CFA view: <a href="#/cfa2pm/var">Measuring market risk</a>.</p>`],
      ['vr-prac', 'In practice', 'Setting up a VaR system for a small fund', T`
<ol class="steps">
<li><b>List positions</b><span class="who">risk analyst</span><p>Shares, bonds, some index options.</p></li>
<li><b>Map to risk factors</b><span class="who">risk analyst</span><p>Prices, five yield curve points, volatility, currencies.</p></li>
<li><b>Collect data</b><span class="who">data team</span><p>Three years, daily, fill gaps with a comparable series and document it.</p></li>
<li><b>Choose the method</b><span class="who">risk manager</span><p>Because of the options: historical simulation with full revaluation.</p></li>
<li><b>Set up a cross-check</b><span class="who">risk analyst</span><p>Delta-normal in a spreadsheet: explain differences.</p></li>
<li><b>Add stressed window</b><span class="who">risk manager</span><p>2008–2009 and March 2020.</p></li>
<li><b>Backtest</b><span class="who">validation</span><p>250 days: 2 to 3 exceedances expected at 99%.</p></li>
<li><b>Explain limits</b><span class="who">risk manager</span><p>One page to the board: what the number does not say.</p></li>
</ol>`],
    ],
    viz: { vizHs, vizDn, vizNl, vizMc, vizWc, vizBreak },
    qa: [
      ['Describe the calculation of VaR and ES with historical simulation.', 'For each day of the window one determines the changes in all risk factors, percentage for prices, absolute for rates. Each set is applied to today’s values and the portfolio is revalued. The losses are sorted; with 500 scenarios and 99% the fifth-worst is the VaR, and the average of the four worse ones is the ES. Fat tails and correlations are contained automatically.', ['changes from history', 'revalue, sort', 'rank, average beyond']],
      ['How does the delta-normal method treat options, and where does it fail?', 'An option is replaced by a position in the share of the size delta times price; then one calculates as with a linear portfolio. This ignores gamma. Loss distributions of options are skewed: for sold options the loss accelerates and VaR is underestimated, for bought options it is overestimated. Short horizons and small gammas make the approximation acceptable.', ['delta × S', 'gamma ignored', 'sold options underestimated']],
      ['Explain the Monte Carlo method with strengths and weaknesses.', 'One assumes a joint distribution of the risk factors, draws scenarios from it, revalues the portfolio in each, sorts and reads VaR and ES. It is flexible: any distribution, options, long horizons. Weaknesses are computing time, a sampling error that falls only with the square root of the number of paths, and dependence on the model assumed.', ['draw, revalue, sort', 'flexible', 'slow, model risk']],
      ['What does correlation breakdown mean for risk measurement?', 'In crises correlations change abruptly, mostly upwards for risky assets. Diversification then vanishes just when it is needed, and hedges relying on a stable relationship fail. VaR with average correlations therefore understates the risk. One counters this with stressed windows, scenario correlations and stress tests.', ['change in crises', 'diversification vanishes', 'stressed correlations']],
      ['Compare worst-case analysis with VaR.', 'VaR gives the loss that is exceeded with a certain probability on one day. Worst-case analysis looks at the distribution of the largest loss over a number of periods. Over 100 days a 99% VaR is exceeded with 63% probability, and the expected worst loss is clearly above it. For the survival of a bank the second question may be more important.', ['one day versus worst of many', '63% in 100 days', 'larger']],
    ],
    probs: [
      ['Historical simulation (3 points)', '500 scenarios. The seven largest losses (thousand): 262, 214, 189, 171, 158, 149, 143. VaR and ES at 99%? VaR at 98.8%?', [
        ['VaR', 'Fifth: 158.'],
        ['ES', T`$$\frac{262+214+189+171}{4} = 209$$`],
        ['98.8%', 'Sixth: 149.']]],
      ['Delta-normal (4 points)', '10 million in A (daily volatility 1.2%), 15 million in B (0.8%), correlation 0.4. Ten-day VaR 99%? Diversification benefit?', [
        ['Single', T`$$0.12;\quad 0.12\ \text{million}$$`],
        ['Portfolio', T`$$0.12\sqrt{2 + 0.8} = 0.2008$$`],
        ['VaR', T`$$2.326\sqrt{10}\cdot 0.2008 = 1.477$$`],
        ['Benefit', T`$$2\cdot 0.8827 - 1.477 = 0.288$$`]]],
      ['Option (4 points)', '1,000 sold calls, S = 100, delta 0.56, gamma 0.0263, daily volatility 2%. One-day VaR 99% with delta, and with delta-gamma?', [
        ['Movement', T`$$2.326\cdot 2 = 4.652$$`],
        ['Delta', T`$$1000\cdot 0.56\cdot 4.652 = 2{,}605$$`],
        ['Gamma', T`$$1000\cdot\tfrac12\cdot 0.0263\cdot 4.652^2 = 285$$`],
        ['Together', T`$$2{,}890$$`]]],
      ['Worst case (3 points)', 'VaR 99%, 50 independent days. Probability of at least one exceedance? Expected number?', [
        ['Probability', T`$$1 - 0.99^{50} = 39.5\%$$`],
        ['Number', T`$$0.5$$`]]],
      ['Monte Carlo (2 points)', 'With 1,000 paths the standard error of VaR is 0.12 million. How many paths for 0.03?', [
        ['Factor', T`$$(0.12/0.03)^2 = 16 \Rightarrow 16{,}000$$`]]],
    ],
    mcq: [
      ['Which portfolio is linear?', ['shares and currency forwards', 'bought calls', 'sold puts', 'convertible bonds'], 0, 'Its value changes in proportion to prices. All the others contain options, whose delta changes.'],
      ['Historical simulation with 250 scenarios. VaR at 98% is the loss with rank:', ['5', '2', '10', '20'], 0, '250 · 0.02 = 5.'],
      ['For sold options the delta-normal method:', ['underestimates VaR', 'overestimates VaR', 'is exact', 'cannot be calculated'], 0, 'Negative gamma lets losses grow faster than the straight line assumes.'],
      ['An advantage of historical simulation is that it:', ['needs no assumption on the distribution', 'contains future crises', 'needs no data', 'is independent of the window'], 0, 'Fat tails and co-movement come from the data. However, it depends strongly on the window chosen.'],
      ['The accuracy of Monte Carlo doubles if the number of paths is multiplied by:', ['4', '2', '8', '16'], 0, 'The standard error falls with one over the square root of n.'],
      ['When calculating historical scenarios for interest rates one normally uses:', ['absolute changes in basis points', 'percentage changes', 'rate levels', 'logarithms of the date'], 0, 'With percentages a rate of nearly zero would hardly move, and negative rates would make no sense. Prices are changed by percentages.'],
      ['Position in an option with delta 0.4 on 1,000 shares at a price of 50. Equivalent share position:', ['20,000', '50,000', '400', '125,000'], 0, '0.4 · 1000 · 50. This amount enters the delta-normal calculation.'],
      ['In 100 independent days a 99% one-day VaR is exceeded at least once with probability of about:', ['63%', '1%', '100%', '37%'], 0, '1 − 0.99^100 = 63.4%. The 37% is the probability of no exceedance.'],
      ['Correlation breakdown means that:', ['correlations change strongly in stressed markets', 'correlations are always zero', 'the computer fails', 'VaR becomes negative'], 0, 'Relations from calm times no longer hold then, so diversification and hedges disappoint.'],
      ['Stressed VaR uses data:', ['from a period that was particularly bad for the current portfolio', 'only of the last month', 'from the future', 'of a normal distribution'], 0, 'The portfolio is today’s, only the market changes come from the crisis window.'],
      ['Two positions, each VaR 3 and 4, correlation 0 (delta-normal). Portfolio VaR:', ['5', '7', '3.5', '1'], 0, 'With zero correlation: √(3² + 4²) = 5. The sum of 7 applies with correlation 1.'],
      ['The main problem of a Monte Carlo simulation for a large bank is:', ['computing time for revaluing the portfolio', 'lack of random numbers', 'that options cannot be considered', 'the missing normal distribution'], 0, 'Thousands of scenarios times hundreds of thousands of trades. Therefore sensitivities or grids are used as approximations.'],
    ],
    sum: {
      formulas: [['rank', T`$n(1-X)$`, 'historical simulation'], ['portfolio', T`$\sigma_P^2=\sum\sum a_ia_j\rho_{ij}\sigma_i\sigma_j$`, 'a: amounts'], ['option', T`$\Delta P\approx\delta\Delta S+\tfrac12\gamma\Delta S^2$`, ''], ['worst case', T`$1-X^n$`, 'at least one exceedance']],
      mistakes: [['Historical = without assumptions.', 'The window is an assumption.'], ['More paths = correct model.', 'Only less chance.'], ['Rates in percent changes.', 'Use basis points.'], ['Delta suffices for options.', 'Only for small movements.']],
      terms: [['full revaluation', 'each position valued anew'], ['ghost effect', 'jump when an extreme day leaves the window'], ['grid', 'table of values for interpolation'], ['stressed VaR', 'with data from a crisis'], ['linear', 'proportional to the factors']],
      goals: [['Historical simulation, linear and non-linear', '<a href="#vr-hs">Part 1</a>, T1, P1'], ['Delta-normal, limits', '<a href="#vr-dn">Part 2</a>, T2, P2, P3'], ['Monte Carlo', '<a href="#vr-mc">Part 3</a>, T3, P5'], ['Correlation breakdown, worst case', '<a href="#vr-wc">Part 4</a>, T4, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/measures">Measures of Financial Risk</a>. Next: <a href="#/frm1vrm/volatility">Measuring and Monitoring Volatility</a>.',
    },
    defs: { d: ['Delta', ''], g: ['Gamma', ''], S: ['Price of the underlying', ''], a: ['Amount invested in factor i', ''], sP: ['Standard deviation of the portfolio', ''], s: ['Standard deviation of factor i', ''], rho: ['Correlation', ''], X: ['Confidence level', ''], T: ['Holding period in days', ''], VaR: ['Value at risk', ''] },
    symbols: [[T`\delta`, 'd'], [T`\gamma`, 'g'], ['S', 'S'], ['a', 'a'], [T`\sigma_P`, 'sP'], [T`\sigma_i`, 's'], [T`\rho_{ij}`, 'rho'], ['VaR', 'VaR']],
    terms: [['copulas', 'Functions that join single distributions to a common one.'], ['risk factors', 'Market variables such as prices, rates, volatilities.'], ['backtesting', 'Comparison of forecasts with later results.']],
  });
})();
