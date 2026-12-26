/* FRM Part II · Market Risk · Validating VaR Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf;
  function vizPos(root) {
    const f = frame(root, 'Does the model react to the position?', 'A desk holds shares with a daily volatility of 1%. Today it changes its position. Two models calculate VaR 99% for tomorrow.');
    const p = slider(f.ctr, { label: 'Position until yesterday (million)', min: 10, max: 200, step: 10, value: 50, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Position from today (million)', min: 0, max: 400, step: 10, value: 200, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Days since the change', min: 0, max: 60, step: 1, value: 0, format: n0 }, upd);
    function upd() {
      const s0x = 0.01, v = 2.3263 * s0x * q.value, w = 0.94 ** d.value, g = 2.3263 * s0x * Math.sqrt(w * p.value ** 2 + (1 - w) * q.value ** 2), X = linspace(0, 60, 60);
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Days since the change', format: n0 }, y: { domain: [0, 2.3263 * s0x * Math.max(p.value, q.value) * 1.15], label: 'VaR (million)', format: n1 }, legend: [{ label: 'pseudo history: today’s position', color: C1 }, { label: 'model fitted to past P&L (EWMA)', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, v]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, 2.3263 * s0x * Math.sqrt(0.94 ** x * p.value ** 2 + (1 - 0.94 ** x) * q.value ** 2)]), color: C2, width: 3 }, { type: 'points', data: [[d.value, g]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Position-based VaR: <b>${n2(v)}</b></span><span>P&L-based VaR: <b>${n2(g)}</b></span>`;
      explain(f.calc, [
        ['Correct for the new position:', T`2.326\cdot 1\%\cdot ${F(q.value, 0)} = ${F(v, 2)}\text{ million}`],
        ['A model that only knows past results learns the new risk gradually. It may forecast well while positions are stable, but is useless for deciding on them.', null],
      ]);
    }
    upd();
  }

  function vizComp(root) {
    const f = frame(root, 'Component VaR', 'Two positions, daily VaR 99%, normal distribution.');
    const a = slider(f.ctr, { label: 'Position A (million)', min: 0.5, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Position B (million)', min: -20, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const sa = slider(f.ctr, { label: 'Volatility A', min: 0.005, max: 0.04, step: 0.001, value: 0.015, format: p1 }, upd);
    const sb = slider(f.ctr, { label: 'Volatility B', min: 0.005, max: 0.04, step: 0.001, value: 0.02, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.9, max: 0.95, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const z = 2.3263, A = a.value * sa.value, B = b.value * sb.value, S = Math.sqrt(A * A + B * B + 2 * r.value * A * B), V = z * S, ca = z * A * (A + r.value * B) / S, cb = z * B * (B + r.value * A) / S, sg = x => (x < 0 ? '−' : '') + n3(Math.abs(x));
      f.plot.innerHTML = table(['', 'Individual VaR', 'Marginal VaR per 1 million', 'Component VaR', 'Share of the risk'], [['A', n3(z * A), sg(ca / a.value), sg(ca), h0(ca / V).replace('+', '')], ['B', n3(z * Math.abs(B)), b.value ? sg(cb / b.value) : '–', sg(cb), h0(cb / V).replace('+', '')], ['Portfolio', n3(z * (A + Math.abs(B))) + ' (sum)', '', n3(V), '100%']], [3]);
      f.out.innerHTML = `<span>Portfolio VaR: <b>${n3(V)}</b></span><span>Incremental VaR of B (removing it entirely): <b>${sg(V - z * A)}</b></span>`;
      explain(f.calc, [
        ['Portfolio volatility:', T`\sigma_P = \sqrt{${F(A, 4)}^2 + ${FP(B, 4)}^2 + 2\cdot ${FP(r.value, 2)}\cdot ${F(A, 4)}\cdot ${FP(B, 4)}} = ${F(S, 4)}`],
        ['Component of B:', T`2.326\cdot\frac{${FP(B, 4)}\,(${F(B, 4)} + ${FP(r.value, 2)}\cdot ${F(A, 4)})}{${F(S, 4)}} = ${F(cb, 3)}`],
        ['The components always add up to the VaR, since VaR is proportional to the size of the portfolio (Euler’s theorem). A negative component means that the position hedges.', null],
      ]);
    }
    upd();
  }

  function vizCi(root) {
    const f = frame(root, 'How precise is a VaR estimate?', 'VaR from historical simulation; confidence interval by order statistics (binomial) and by the asymptotic formula.');
    const n = slider(f.ctr, { label: 'Days', min: 250, max: 2000, step: 50, value: 500, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'VaR level', min: 0.95, max: 0.99, step: 0.005, value: 0.99, format: p1 }, upd);
    function upd() {
      const q = 1 - p.value, B = []; let c = Math.exp(n.value * Math.log(p.value)); let cum = c; B.push([0, c]); for (let k = 1; k <= 200; k++) { c *= (n.value - k + 1) / k * q / p.value; B.push([k, c]); } let lo = 0, hi = 0, a = 0; for (let k = 0; k <= 200; k++) { a += B[k][1]; if (a < 0.05) lo = k + 1; if (a < 0.95) hi = k + 1; } const cov = B.filter(b => b[0] >= lo && b[0] < hi).reduce((s, b) => s + b[1], 0) + 0; let L = Math.max(1, lo), U = hi + 1; const cv = B.filter(b => b[0] >= L && b[0] < U).reduce((s, b) => s + b[1], 0), z = tInv(p.value, 1e6), ph = Math.exp(-z * z / 2) / 2.5066, se = Math.sqrt(q * p.value / n.value) / ph, m = n.value * q;
      const lim = Math.min(200, Math.ceil(m + 4 * Math.sqrt(m) + 2));
      draw(f.plot, { height: 180, x: { domain: [0, lim], label: 'Number of days with a loss above the true VaR', format: n0 }, y: { domain: [0, Math.max(...B.map(b => b[1])) * 1.1], label: 'Probability', format: p0 }, series: [{ type: 'line', data: B.slice(0, lim + 1), color: C1, width: 3 }, { type: 'vline', value: L, color: C2 }, { type: 'vline', value: U - 1, color: C2 }] });
      f.out.innerHTML = `<span>True VaR lies between the <b>${n0(L)}.</b> and the <b>${n0(U)}.</b> largest loss with <b>${p1(cv)}</b></span><span>Normal distribution: ${n3(z)}σ ± <b>${n3(1.645 * se)}σ</b> (±${p1(1.645 * se / z)})</span>`;
      explain(f.calc, [
        ['Asymptotic standard error of a quantile:', T`SE = \sqrt{\frac{p(1-p)}{T\,f(q)^2}} = \frac{\sqrt{${F(p.value, 3)}\cdot ${F(q, 3)}/${F(n.value, 0)}}}{${F(ph, 4)}} = ${F(se, 3)}`],
        ['Four times as many days halve the error. The interval of order statistics needs no distribution and is asymmetric: towards larger losses the uncertainty is greater.', null],
      ]);
    }
    upd();
  }

  function vizLoss(root) {
    const f = frame(root, 'Comparing two models with a loss function', 'Model A reacts to changing volatility, model B always reports a very high VaR. 500 simulated days.');
    let sd = 5; button(f, 'New sample', () => { sd++; upd(); });
    const k = slider(f.ctr, { label: 'Caution of B (multiple of the average VaR)', min: 0.6, max: 3, step: 0.1, value: 1.8, format: n1 }, upd);
    function upd() {
      const R = rng(sd * 9); let v = 1; const D = []; for (let i = 0; i < 500; i++) { const r = Math.sqrt(v) * normal(R); D.push([r, 2.3263 * Math.sqrt(v), 2.3263 * k.value]); v = 0.05 + 0.1 * r * r + 0.85 * v; } const ck = (r, V) => (r + V) * (0.01 - (r < -V ? 1 : 0)), rg = (r, V) => r < -V ? 1 + (r + V) ** 2 : 0, ma = mean(D.map(d => ck(d[0], d[1]))), mb = mean(D.map(d => ck(d[0], d[2]))), ra = mean(D.map(d => rg(d[0], d[1]))), rb = mean(D.map(d => rg(d[0], d[2]))), w = D.filter(d => ck(d[0], d[1]) < ck(d[0], d[2])).length, S = (w - 250) / Math.sqrt(125);
      f.plot.innerHTML = table(['', 'Model A', 'Model B', 'Better'], [['Exceptions (expected 5)', n0(D.filter(d => d[0] < -d[1]).length), n0(D.filter(d => d[0] < -d[2]).length), ''], ['Regulatory loss (average)', n4(ra), n4(rb), ra < rb ? 'A' : rb < ra ? 'B' : 'equal'], ['Quantile loss (average)', n4(ma), n4(mb), ma < mb ? 'A' : 'B'], ['Days with smaller quantile loss', n0(w), n0(500 - w), '']], [2]);
      f.out.innerHTML = `<span>Sign test: S = <b>${s2(S)}</b> ${Math.abs(S) > 1.96 ? '(significant)' : '(not significant)'}</span>`;
      explain(f.calc, [
        ['Quantile loss of a day:', T`(\Delta V + VaR)\,\left(p - \mathbf 1_{\Delta V \lt -VaR}\right)`],
        ['Sign test:', T`S = \frac{${F(w, 0)} - 0.5\cdot 500}{\sqrt{0.25\cdot 500}} = ${F(S, 2)}`],
        ['The regulatory loss function only punishes exceptions, so the most cautious model wins. The quantile loss also punishes unnecessary caution.', null],
      ]);
    }
    upd();
  }

  function vizInd(root) {
    const f = frame(root, 'Conditional coverage: do exceptions cluster?', '250 days, VaR 99%.');
    const n = slider(f.ctr, { label: 'Exceptions', min: 1, max: 20, step: 1, value: 7, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Of these directly following another', min: 0, max: 19, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const n11 = Math.min(c.value, n.value - 1), n01 = n.value - n11, n10 = n.value - n11, n00 = 249 - n01 - n10 - n11, l = (a, b) => (b === 0 ? 0 : b * Math.log(a)), p0x = n01 / (n00 + n01), p1x = n11 / (n10 + n11), p = (n01 + n11) / 249, ind = 2 * (l(1 - p0x, n00) + l(p0x, n01) + l(1 - p1x, n10) + l(p1x, n11) - l(1 - p, n00 + n10) - l(p, n01 + n11)), ph = n.value / 250, uc = -2 * (l(0.99, 250 - n.value) + l(0.01, n.value) - l(1 - ph, 250 - n.value) - l(ph, n.value));
      f.plot.innerHTML = table(['Test', 'Statistic', 'Critical (5%)', 'Critical (10%)', 'p-value'], [['Unconditional coverage (number)', n2(uc), '3.84', '2.71', p1(1 - chiCdf(uc, 1))], ['Independence (clustering)', n2(ind), '3.84', '2.71', p1(1 - chiCdf(ind, 1))], ['Conditional coverage (both)', n2(uc + ind), '5.99', '4.61', p1(1 - chiCdf(uc + ind, 2))]], [3]);
      f.out.innerHTML = `<span>After a quiet day: <b>${p1(p0x)}</b> exceptions</span><span>After an exception: <b>${p1(p1x)}</b></span>`;
      explain(f.calc, [
        ['Transitions:', T`n_{00} = ${n00},\ n_{01} = ${n01},\ n_{10} = ${n10},\ n_{11} = ${n11}`],
        ['Sum of the two tests:', T`LR_{cc} = ${F(uc, 2)} + ${F(ind, 2)} = ${F(uc + ind, 2)}`],
        ['Clustered exceptions show that the model notices rising volatility too late. A bank may fail in several successive days, though the number for the year is right.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/varvalidation', level: 'F2',
    kicker: 'FRM Part II · Market Risk · New reading',
    title: 'Validating VaR Models',
    lead: 'A bank claims: tomorrow we will lose no more than 40 million with a probability of 99%. How do we know that we may believe it? Counting exceptions is only a third of the answer. The other two thirds, sound foundations and a comparison with a rival model, are what practice likes to forget.',
    tex: T`VaR = \sum_i \htmlClass{c-beta}{\frac{\partial VaR}{\partial V_i}V_i}\qquad SE = \sqrt{\frac{p(1-p)}{\htmlClass{c-prem}{T}\,f(q)^2}}`,
    legend: [['c-beta', 'contribution of a position (sensitivity)'], ['c-prem', 'number of observations: precision']],
    story: [
      ['vv-dat', '<rect x="12" y="10" width="38" height="44" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M20 24 H42 M20 34 H42 M20 44 H34" stroke="currentColor" stroke-width="4"/><path d="M58 32 H72" stroke="currentColor" stroke-width="4"/><circle cx="92" cy="32" r="17" fill="var(--hero-accent)"/>', 'Data and methods', 'Today’s positions, past moves'],
      ['vv-sens', '<rect x="12" y="36" width="96" height="18" fill="currentColor"/><rect x="12" y="36" width="52" height="18" fill="var(--hero-accent)"/><path d="M38 30 V12 M86 30 V18" stroke="currentColor" stroke-width="4"/>', 'Sensitivity', 'Who brings the risk?'],
      ['vv-bench', '<path d="M60 10 V52 M24 20 H96" stroke="currentColor" stroke-width="4"/><path d="M12 36 H36 L24 20 Z" fill="var(--hero-accent)"/><path d="M84 30 H108 L96 20 Z" fill="currentColor"/>', 'Benchmarking', 'Two models in a contest'],
      ['vv-cond', '<path d="M10 32 H110" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="24" r="4" fill="currentColor"/><circle cx="40" cy="28" r="4" fill="currentColor"/><circle cx="62" cy="50" r="6" fill="var(--hero-accent)"/><circle cx="76" cy="50" r="6" fill="var(--hero-accent)"/><circle cx="98" cy="26" r="4" fill="currentColor"/>', 'Conditional tests', 'Do exceptions cluster?'],
    ],
    secs: [
      ['vv-theory', '0. Theory', 'The three pillars of validation', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Validation</b><p>Independent examination of whether a model is suitable for its purpose.</p></div>
<div><b>Conceptual soundness</b><p>Are assumptions, data and method convincing?</p></div>
<div><b>Outcomes analysis</b><p>Comparison of forecasts with results, above all backtesting.</p></div>
<div><b>Benchmarking</b><p>Comparison with another model.</p></div>
<div><b>Pseudo history</b><p>Today’s portfolio revalued with past market changes.</p></div>
<div><b>Component VaR</b><p>Share of a position in the VaR; the shares add up.</p></div>
<div><b>Loss function</b><p>Rule that turns forecast errors into points.</p></div>
<div><b>Bank holding company</b><p>US parent company of a banking group.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The US regulators’ guidance SR 11-7 of 2011 defined the three pillars. (In April 2026 it was replaced by <a href="#/frm2or/modelguidance">SR 26-2</a>; the pillars remained.) David Lynch of the Federal Reserve examined with colleagues how large banks actually validate their VaR models: backtesting was done thoroughly, the rest only cursorily. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: right for the right reason</h3>
<p>A model may show the correct number of exceptions and still be useless: because it is much too cautious on calm days and too careless on turbulent ones, or because it does not notice when a trader doubles the position. Validation asks why a number is right.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Past movements of the factors are representative.</b> What is absent from the sample is also absent from the confidence interval.</p>
<p><b>2. Observations are independent.</b> Bootstrap and order statistics need this; for dependent data one draws whole blocks.</p>
<p><b>3. The portfolio is constant over the day.</b> Intraday trades disturb the comparison.</p>
</div>`],
      ['vv-dat', '1. Data and methods', 'Today’s positions, past moves', T`
<table class="t"><thead><tr><th>Method</th><th>Idea</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Historical simulation</td><td>quantile of the pseudo history</td><td>no distribution needed</td><td>reacts slowly to volatility</td></tr>
<tr><td>GARCH, EWMA</td><td>current volatility times quantile</td><td>quick</td><td>distribution assumed</td></tr>
<tr><td>Filtered historical simulation</td><td>returns divided by the volatility of their time, multiplied by today’s</td><td>both advantages</td><td>volatility model necessary</td></tr>
</tbody></table>
<viz vizPos>
<viz vizCi>`],
      ['vv-sens', '2. Sensitivity', 'Who brings the risk?', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Component in historical simulation</span>$$CVaR_i = -E\left[\Delta V_i \mid \Delta V_P = -VaR\right]$$</div></div>
<viz vizComp>
<p>The loss of the position on the one day that gives the VaR is a noisy estimate; the average over neighbouring days is better. Sensitivity analysis also shows how much an <b>omitted risk factor</b> would matter. It should be measured as a component and on its own, since the component depends on today’s portfolio. Difficulties: missing time series, substitutes (proxies) that hide the risk, computing time.</p>`],
      ['vv-bench', '3. Benchmarking', 'Two models in a contest', T`
<viz vizLoss>
<table class="t"><thead><tr><th>Finding for large US banks, 2013 to 2016 (as reported in secondary sources)</th><th>Meaning</th></tr></thead><tbody>
<tr><td>on average 0.4% exceptions instead of 1%</td><td>VaR models were too cautious</td></tr>
<tr><td>quantile regression test rejected almost all</td><td>VaR did not move correctly with risk</td></tr>
<tr><td>regulatory loss: banks’ models better; quantile loss: simple GARCH mostly better</td><td>caution is no substitute for accuracy</td></tr>
</tbody></table>`],
      ['vv-cond', '4. Conditional tests', 'Do exceptions cluster?', T`
<viz vizInd>
<p>Further tests: the <b>dynamic quantile test</b> regresses exceptions on earlier exceptions and VaR; in the <b>quantile regression</b> of P&L on VaR a good model has intercept 0 and slope 1. With small samples all tests have low power; in risk management a significance level of 10% is therefore justified. Basics: <a href="#/frm2mr/backtesting">Backtesting VaR</a>. All days instead of exceptions only: <a href="#/frm2mr/pit">PIT backtesting</a>.</p>`],
      ['vv-prac', 'In practice', 'Annual validation of a VaR model', T`
<ol class="steps">
<li><b>State the purpose</b><span class="who">validation</span><p>Limits for desks and capital: must react to positions.</p></li>
<li><b>Examine data</b><span class="who">validation</span><p>8% of the factors are proxies; list them.</p></li>
<li><b>Break down VaR</b><span class="who">validation</span><p>45% credit spreads, 30% rates.</p></li>
<li><b>Quantify gaps</b><span class="who">validation</span><p>Omitted dividend risk: 1.2 of 40 million.</p></li>
<li><b>State precision</b><span class="who">quant</span><p>90% interval 34 to 49 million.</p></li>
<li><b>Backtest</b><span class="who">system</span><p>1 exception in 250 days: too cautious?</p></li>
<li><b>Compare with a rival</b><span class="who">quant</span><p>Filtered simulation has the smaller quantile loss on 60% of days.</p></li>
<li><b>Report and set a deadline</b><span class="who">model committee</span><p>Volatility scaling within six months.</p></li>
</ol>`],
    ],
    viz: { vizPos, vizCi, vizComp, vizLoss, vizInd },
    qa: [
      ['Name the pillars of model validation, and explain why backtesting is not enough.', 'The pillars are conceptual soundness including sensitivity analysis, outcomes analysis such as backtesting, and benchmarking against other models. An overly cautious model or one that ignores the positions may pass a backtest by chance. Validation must also demonstrate that VaR changes appropriately when positions change and that no important risk is missing.', ['three pillars', 'passing by chance', 'reaction to positions']],
      ['Why is the pseudo history a suitable basis for VaR?', 'It values today’s portfolio with past market movements, so it reflects the current positions and thus answers how risk changes when a position does. A model fitted to the series of actual results mixes the effects of old positions and reacts only gradually. For a portfolio with recently written options it would see no risk at all.', ['today’s positions', 'past factor changes', 'options']],
      ['How can the precision of a VaR estimate be stated?', 'One uses the asymptotic standard error of the quantile, which needs the density in the tail, or order statistics with the binomial distribution, which need no distribution, or a bootstrap with redrawn returns, in blocks if they are dependent. All intervals only reflect the information contained in the sample.', ['asymptotic', 'order statistics', 'bootstrap']],
      ['What are component, marginal and incremental VaR?', 'Marginal VaR is the derivative of VaR with respect to the size of a position. Component VaR is marginal VaR times position; the components add up to the total. Incremental VaR is the change in VaR when a position is removed entirely; for large positions it differs from the component.', ['derivative', 'adds up', 'removal']],
      ['How are two VaR models compared, and what difficulties arise?', 'One calculates a loss for each day from forecast and result and tests whether the difference is systematic, for example with a sign test. The regulatory loss function only punishes exceptions and favours cautious models; the quantile loss function also punishes excess caution. Difficulties are that two complete models rarely run in parallel and daily changes in the portfolio make the comparison hard to interpret.', ['loss function', 'sign test', 'which function decides']],
    ],
    probs: [
      ['Component VaR (4 points)', 'A 6 million, volatility 1.5%; B 4 million, 2.0%; correlation 0.3. VaR 99%, components?', [
        ['σ', T`$$\sqrt{0.09^2 + 0.08^2 + 2\cdot 0.3\cdot 0.09\cdot 0.08} = 0.1372$$`],
        ['VaR', T`$$2.326\cdot 0.1372 = 0.319$$`],
        ['A', T`$$2.326\cdot\frac{0.09(0.09 + 0.024)}{0.1372} = 0.174$$`],
        ['B', T`$$0.145$$`]]],
      ['Precision (3 points)', 'Normal distribution, VaR 99%, 250 days; φ(2.326) = 0.0267. Standard error? 90% interval as a percentage of VaR? With 1,000 days?', [
        ['SE', T`$$\frac{\sqrt{0.01\cdot 0.99/250}}{0.0267} = 0.236$$`],
        ['Interval', T`$$1.645\cdot 0.236/2.326 = 16.7\%$$`],
        ['1,000 days', T`$$8.3\%$$`]]],
      ['Clustering (3 points)', '250 days, 7 exceptions, LR_uc = 5.50. n₀₀ = 237, n₀₁ = 5, n₁₀ = 5, n₁₁ = 2 gives LR_ind = 6.74. Conclusion?', [
        ['Rates', T`$$\pi_0 = 5/242 = 2.1\%;\quad \pi_1 = 2/7 = 28.6\%$$`],
        ['Total', T`$$LR_{cc} = 12.24 \gt 5.99$$`],
        ['Conclusion', 'Too many exceptions, and they cluster: rejected for both reasons.']]],
      ['Sign test (2 points)', 'Model A has the smaller quantile loss on 142 of 250 days. S? Significant?', [
        ['S', T`$$\frac{142 - 125}{\sqrt{62.5}} = 2.15$$`],
        ['Decision', T`$$2.15 \gt 1.96:\ \text{A is better}$$`]]],
      ['Quantile loss (3 points)', 'VaR 99% = 10. Results: −4 and −14. Losses? With a VaR of 20?', [
        ['VaR 10', T`$$(−4 + 10)\cdot 0.01 = 0.06;\quad (−14 + 10)(0.01 - 1) = 3.96$$`],
        ['VaR 20', T`$$0.16;\quad 0.06$$`],
        ['Meaning', 'On normal days the cautious model is punished slightly, day after day.']]],
    ],
    vignette: '<p><b>Case.</b> Validator Ekström examines the VaR model of a bank: VaR 99% = 40 million, historical simulation with 500 days. In the past year there was one exception. The regression of P&L quantiles on VaR gives a slope of 0.5. A simple GARCH model applied to daily results had 3 exceptions and the smaller quantile loss on 150 of 250 days. The head of trading concludes: “Our model is better, it has fewer exceptions.”</p>',
    mcq: [
      ['Case: the head of trading’s conclusion is wrong because:', ['few exceptions may simply be due to excessive caution', 'exceptions do not matter', 'GARCH models are always better', 'one year is too long'], 0, 'With 2.5 expected exceptions, both 1 and 3 are compatible with the target; accuracy is shown by the quantile loss.'],
      ['Case: the sign statistic for the comparison is:', ['3.16', '1.96', '0.60', '25.0'], 0, '(150 − 125) / √62.5 = 3.16: the GARCH model is significantly better by the quantile loss.'],
      ['Case: nevertheless the GARCH model on daily results is unsuitable for managing the desks because:', ['it does not react to changes in positions', 'it has too many exceptions', 'it needs too much data', 'it is too complicated'], 0, 'It only knows past results of old positions. This is a question of conceptual soundness.'],
      ['Case: the slope of 0.5 in the quantile regression means that:', ['actual risk changes by only half as much as the VaR reported', 'VaR is twice as precise', 'the model is perfect', 'half of all days are exceptions'], 0, 'A good model has a slope of 1 and an intercept of 0.'],
      ['Component VaRs of all positions add up to:', ['the portfolio VaR', 'the sum of individual VaRs', '100% of the positions', 'the expected shortfall'], 0, 'This follows from the proportionality of VaR to size (Euler).'],
      ['Filtered historical simulation differs from the simple one in that:', ['returns are standardised with their volatility and scaled to today’s', 'outliers are deleted', 'a normal distribution is used', 'only the last ten days count'], 0, 'So it preserves the empirical distribution and still reacts to volatility.'],
      ['The number of days is quadrupled. The width of the confidence interval of VaR:', ['is halved', 'is quartered', 'remains the same', 'doubles'], 0, 'The standard error falls with the square root of the number.'],
      ['The advantage of order statistics for the confidence interval is:', ['no assumption about the distribution', 'exactly 90% coverage', 'a symmetric interval', 'independence is not necessary'], 0, 'Coverage takes only certain values, and the interval is generally asymmetric.'],
      ['Which loss function favours an overly cautious model?', ['The regulatory one', 'The quantile loss function', 'Both equally', 'Neither'], 0, 'It is zero on all days without exceptions, no matter how high VaR is.'],
      ['LR_uc = 1.2 and LR_ind = 7.5. The model:', ['has the right number of exceptions, but they cluster', 'has too many exceptions', 'is flawless', 'is too cautious'], 0, 'The first value is below 3.84, the second above.'],
      ['Why is a significance level of 10% often used in backtesting?', ['Accepting a bad model is the more expensive error, and tests have low power', 'It is required by law', 'It reduces the number of exceptions', 'Because VaR is calculated at 90%'], 0, 'A higher level raises the chance of detecting a faulty model.'],
      ['A proxy for a missing time series is dangerous because:', ['it may understate the contribution of the actual risk', 'it always overstates VaR', 'it is forbidden', 'it eliminates diversification'], 0, 'If a bond spread is replaced by an index, the difference between them disappears from the VaR.'],
    ],
    sum: {
      formulas: [['component', T`$z\,w_i(\Sigma w)_i/\sigma_P$`, 'normal'], ['standard error', T`$\sqrt{p(1-p)/(Tf^2)}$`, ''], ['quantile loss', T`$(\Delta V+VaR)(p-\mathbf 1)$`, 'p = 1%'], ['conditional coverage', T`$LR_{uc}+LR_{ind}$`, 'χ² with 2']],
      mistakes: [['Few exceptions = good model.', 'Possibly too cautious.'], ['CVaR here = ES.', 'Component VaR.'], ['Backtesting = validation.', 'One of three pillars.'], ['VaR without a margin of error.', 'State an interval.']],
      terms: [['bootstrap', 'drawing repeatedly from the sample with replacement'], ['power', 'probability of detecting a wrong model'], ['proxy', 'substitute for missing data'], ['Euler', 'theorem on homogeneous functions'], ['SR 11-7', 'US guidance on model risk, 2011 to 2026; successor SR 26-2']],
      goals: [['Data, methods, precision', '<a href="#vv-dat">Part 1</a>, T1, T2, T3, P2'], ['Sensitivity', '<a href="#vv-sens">Part 2</a>, T4, P1'], ['Benchmarking', '<a href="#vv-bench">Part 3</a>, T5, P4, P5'], ['Conditional tests', '<a href="#vv-cond">Part 4</a>, P3']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2mr/frtb">Fundamental Review of the Trading Book</a>. Next: <a href="#/frm2mr/pit">Beyond Exceedance-Based Backtesting</a>.',
    },
    defs: { V: ['Value at risk', ''], Vi: ['Position i', ''], p: ['Probability of the quantile', ''], T: ['Number of days', ''], f: ['Density at the quantile', 'Small in the tail: large error.'], dP: ['Change in portfolio value', ''], C: ['Component VaR of position i', 'Not to be confused with conditional VaR.'], uc: ['Test of the number of exceptions', ''], ind: ['Test of independence', ''], S: ['Sign test statistic', 'Approximately standard normal.'] },
    symbols: [['VaR', 'V'], ['V_i', 'Vi'], ['p', 'p'], ['T', 'T'], ['f(q)', 'f'], [T`\Delta V_P`, 'dP'], ['CVaR_i', 'C'], ['LR_{uc}', 'uc'], ['LR_{ind}', 'ind'], ['S', 'S']],
    terms: [['EWMA', 'Exponentially weighted moving average.'], ['exceptions', 'Days with a loss above the VaR.'], ['GARCH', 'Model of changing volatility.']],
  });
})();
