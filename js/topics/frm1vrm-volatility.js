/* FRM Part I · Valuation and Risk Models · Measuring and Monitoring Volatility
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function vizReg(root) {
    const f = frame(root, 'Fat tails from changing volatility', 'On calm days returns are normal with a low, on turbulent ones with a high standard deviation.');
    const a = slider(f.ctr, { label: 'Volatility on calm days', min: 0.003, max: 0.015, step: 0.0005, value: 0.007, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Volatility on turbulent days', min: 0.01, max: 0.05, step: 0.001, value: 0.025, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Share of turbulent days', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const v = (1 - p.value) * a.value ** 2 + p.value * b.value ** 2, s = Math.sqrt(v), k = 3 * ((1 - p.value) * a.value ** 4 + p.value * b.value ** 4) / v ** 2, g = x => (1 - p.value) * phi(x / a.value) / a.value + p.value * phi(x / b.value) / b.value, X = linspace(-5 * s, 5 * s, 160), N = normCdf(-4), M = (1 - p.value) * normCdf(-4 * s / a.value) + p.value * normCdf(-4 * s / b.value);
      draw(f.plot, { height: 210, x: { domain: [-5 * s, 5 * s], label: 'Daily return', format: p1 }, y: { domain: [0, Math.max(...X.map(g)) * 1.1], label: 'Density', format: n0 }, legend: [{ label: 'mixture (unconditional)', color: C1 }, { label: 'normal with the same variance', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, phi(x / s) / s]), color: MUTED, width: 2.2 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Volatility overall: <b>${p2(s)}</b></span><span>Kurtosis: <b>${n2(k)}</b> (normal: 3)</span><span>Falls beyond 4σ: <b>${n0(M / N)} times</b> as frequent</span>`;
      explain(f.calc, [
        ['Variance:', T`${F(1 - p.value, 2)}\cdot ${F(a.value, 4)}^2 + ${F(p.value, 2)}\cdot ${F(b.value, 3)}^2 = ${F(s, 5)}^2`],
        ['Kurtosis:', T`3\cdot\frac{${F(1 - p.value, 2)}\,\sigma_1^4 + ${F(p.value, 2)}\,\sigma_2^4}{\sigma^4} = ${F(k, 2)}`],
        ['<b>Conditional</b> on the regime returns are normal, <b>unconditional</b> they have fat tails. Whoever knows today’s volatility can calculate with the normal distribution, scaled correctly.', null],
      ]);
    }
    upd();
  }

  const R = rng(17), ret = (() => { let v = 1e-4, o = []; for (let i = 0; i < 500; i++) { const s = i > 280 && i < 330 ? 2.3 : 1, u = Math.sqrt(v) * normal(R) * s; o.push(u); v = 0.000004 + 0.09 * (u / s) ** 2 + 0.87 * v; } return o; })();
  function vizEw(root) {
    const f = frame(root, 'EWMA against the moving average', '500 artificial daily returns with a crisis from day 280.');
    const l = slider(f.ctr, { label: 'λ of the EWMA', min: 0.8, max: 0.995, step: 0.005, value: 0.94, format: n3 }, upd);
    const n = slider(f.ctr, { label: 'Window of the moving average (days)', min: 20, max: 200, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      let v = 1e-4; const E = [], W = []; ret.forEach((u, i) => { v = l.value * v + (1 - l.value) * u * u; E.push([i, Math.sqrt(v)]); if (i >= n.value - 1) W.push([i, Math.sqrt(mean(ret.slice(i - n.value + 1, i + 1).map(x => x * x)))]); });
      const m = Math.max(...E.map(x => x[1]), ...W.map(x => x[1]));
      draw(f.plot, { height: 220, x: { domain: [0, 500], label: 'Day', format: n0 }, y: { domain: [0, m * 1.1], label: 'Daily volatility', format: p1 }, legend: [{ label: 'EWMA', color: C1 }, { label: 'moving average', color: C2 }, { label: '|return|', color: MUTED }], series: [{ type: 'points', data: ret.map((u, i) => [i, Math.min(m * 1.1, Math.abs(u))]), color: MUTED, r: 1.4 }, { type: 'line', data: E, color: C1, width: 2.4 }, { type: 'line', data: W, color: C2, width: 2.4 }] });
      const y = E[498][1], u = ret[499];
      f.out.innerHTML = `<span>EWMA today: <b>${p2(E[499][1])}</b></span><span>Moving average today: <b>${p2(W[W.length - 1][1])}</b></span><span>Weight falls to half after <b>${n0(Math.log(0.5) / Math.log(l.value))} days</b></span>`;
      explain(f.calc, [
        ['Last update:', T`\sigma_n^2 = ${F(l.value, 3)}\cdot ${F(y, 5)}^2 + ${F(1 - l.value, 3)}\cdot ${FP(u, 5)}^2 = ${F(E[499][1], 5)}^2`],
        ['The moving average reacts slowly and jumps when a crisis day leaves the window. EWMA needs only two numbers: yesterday’s variance and today’s return.', null],
      ]);
    }
    upd();
  }

  function vizGa(root) {
    const f = frame(root, 'GARCH(1,1): return to the long-term level', 'Forecast of volatility for the coming days.');
    const a = slider(f.ctr, { label: 'α (reaction)', min: 0.01, max: 0.2, step: 0.01, value: 0.08, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'β (memory)', min: 0.6, max: 0.98, step: 0.01, value: 0.9, format: n2 }, upd);
    const L = slider(f.ctr, { label: 'Long-term daily volatility', min: 0.005, max: 0.02, step: 0.0005, value: 0.01, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Current daily volatility', min: 0.003, max: 0.04, step: 0.001, value: 0.02, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Days', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const q = a.value + b.value, ok = q < 1, V = L.value ** 2, v = k => V + q ** k * (s.value ** 2 - V), X = linspace(0, 100, 100), Y = X.map(k => Math.sqrt(Math.max(0, v(k)))), sum = Array.from({ length: t.value }, (_, i) => v(i)).reduce((x, y) => x + y, 0);
      if (!ok) { f.plot.innerHTML = ''; f.out.innerHTML = '<span><b>α + β must be below 1</b>: otherwise there is no return to the long-term level.</span>'; explain(f.calc, [['Sum:', T`${F(a.value, 2)} + ${F(b.value, 2)} = ${F(q, 2)}`]]); return; }
      draw(f.plot, { height: 210, x: { domain: [0, 100], label: 'Days ahead', format: n0 }, y: { domain: [0, Math.max(...Y, L.value) * 1.15], label: 'Expected daily volatility', format: p1 }, series: [{ type: 'hline', value: L.value, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[t.value, Math.sqrt(v(t.value))]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>In ${n0(t.value)} days: <b>${p2(Math.sqrt(v(t.value)))}</b></span><span>Volatility over ${n0(t.value)} days: <b>${p2(Math.sqrt(sum))}</b></span><span>With the √T rule: <b>${p2(s.value * Math.sqrt(t.value))}</b></span><span>Half of the deviation gone after <b>${n0(Math.log(0.5) / Math.log(q))} days</b></span>`;
      explain(f.calc, [
        ['Weight of the long-term variance:', T`\gamma = 1 - ${F(a.value, 2)} - ${F(b.value, 2)} = ${F(1 - q, 2)},\quad \omega = \gamma V_L = ${F((1 - q) * V * 1e6, 3)}\cdot 10^{-6}`],
        ['Forecast:', T`E(\sigma_{n+t}^2) = V_L + (\alpha+\beta)^t(\sigma_n^2 - V_L) = ${F(L.value, 4)}^2 + ${F(q, 2)}^{${F(t.value, 0)}}(${F(s.value, 3)}^2 - ${F(L.value, 4)}^2) = ${F(Math.sqrt(v(t.value)), 5)}^2`],
        [s.value > L.value ? 'Today’s volatility is above the long-term level: the √T rule exaggerates the risk for long horizons.' : 'Today’s volatility is not above the long-term level: the √T rule does not exaggerate, and in calm times understates long-term risk.', null],
      ]);
    }
    upd();
  }

  function vizCov(root) {
    const f = frame(root, 'Updating correlations', 'EWMA for covariance: yesterday’s values and today’s returns of two assets.');
    const l = slider(f.ctr, { label: 'λ', min: 0.8, max: 0.99, step: 0.01, value: 0.94, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Correlation yesterday', min: -0.9, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Return X today', min: -0.06, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Return Y today', min: -0.06, max: 0.06, step: 0.005, value: -0.03, format: p1 }, upd);
    function upd() {
      const a = 0.01, b = 0.02, c = r.value * a * b, c2 = l.value * c + (1 - l.value) * x.value * y.value, vx = Math.sqrt(l.value * a * a + (1 - l.value) * x.value ** 2), vy = Math.sqrt(l.value * b * b + (1 - l.value) * y.value ** 2), q = c2 / vx / vy;
      f.plot.innerHTML = table(['', 'Yesterday', 'Today'], [['Volatility X', '1.00%', p2(vx)], ['Volatility Y', '2.00%', p2(vy)], ['Covariance (10⁻⁴)', n3(c * 1e4), n3(c2 * 1e4)], ['Correlation', n2(r.value), n3(q)]], [3]);
      f.out.innerHTML = `<span>New correlation: <b>${n3(q)}</b></span>`;
      explain(f.calc, [
        ['Covariance:', T`${F(l.value, 2)}\cdot ${FP(c * 1e4, 3)} + ${F(1 - l.value, 2)}\cdot(${FP(x.value * 100, 1)}\cdot ${FP(y.value * 100, 1)}) = ${F(c2 * 1e4, 3)}\quad(10^{-4})`],
        ['Correlation:', T`\frac{${F(c2 * 1e4, 3)}\cdot 10^{-4}}{${F(vx, 5)}\cdot ${F(vy, 5)}} = ${F(q, 3)}`],
        ['The same λ must be used for variances and covariances, otherwise the matrix may become inconsistent: not positive semidefinite.', null],
      ]);
    }
    upd();
  }

  function vizWh(root) {
    const f = frame(root, 'Weighting old scenarios', 'Historical simulation with 500 days: weight of a day of a given age.');
    const l = slider(f.ctr, { label: 'λ of the age weighting', min: 0.95, max: 0.999, step: 0.001, value: 0.99, format: n3 }, upd);
    const v = slider(f.ctr, { label: 'Today’s volatility ÷ volatility on the scenario day', min: 0.3, max: 3, step: 0.1, value: 1.8, format: n1 }, upd);
    function upd() {
      const c = (1 - l.value) / (1 - l.value ** 500), X = linspace(1, 500, 100);
      draw(f.plot, { height: 180, x: { domain: [1, 500], label: 'Age of the day', format: n0 }, y: { domain: [0, c * 105], label: 'Weight (%)', format: n1 }, legend: [{ label: 'age weighting', color: C1 }, { label: 'equal weights', color: MUTED }], series: [{ type: 'hline', value: 0.2, color: MUTED }, { type: 'line', data: X.map(i => [i, 100 * c * l.value ** (i - 1)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Weight of yesterday: <b>${p2(c)}</b></span><span>of the oldest day: <b>${(100 * c * l.value ** 499).toFixed(4)}%</b></span><span>A loss of 2% on the scenario day counts as <b>${p1(0.02 * v.value)}</b> with volatility scaling</span>`;
      explain(f.calc, [
        ['Age weighting (Boudoukh, Richardson, Whitelaw):', T`w_1 = \frac{1-\lambda}{1-\lambda^n} = ${P(c, 2)},\quad w_i = \lambda^{i-1}w_1`],
        ['Sort by loss and add up the weights until 1 − X is reached. ES as a weighted average beyond.', null],
        ['Volatility scaling (Hull, White): change on the scenario day times', T`\frac{\sigma_{today}}{\sigma_i} = ${F(v.value, 1)}`],
      ]);
    }
    upd();
  }

  function vizImp(root) {
    const f = frame(root, 'Implied against realised volatility', 'Artificial 60 months: the market expects volatility, adds a premium, and is sometimes surprised.');
    const q = slider(f.ctr, { label: 'Risk premium in options (points)', min: 0, max: 8, step: 0.5, value: 3, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Size of surprises', min: 0, max: 0.8, step: 0.05, value: 0.3, format: n2 }, upd);
    function upd() {
      const Z = rng(9); let x = Math.log(15); const A = Array.from({ length: 60 }, () => { x += 0.2 * (Math.log(15) - x) + 0.22 * normal(Z); const s = Math.exp(x); return [s + q.value, s * Math.exp(e.value * normal(Z))]; }), d = A.map(z => z[0] - z[1]);
      draw(f.plot, { height: 210, x: { domain: [5, 45], label: 'Implied volatility at the beginning of the month (%)', format: n0 }, y: { domain: [0, 60], label: 'Realised in the month (%)', format: n0 }, series: [{ type: 'line', data: [[5, 5], [45, 45]], color: MUTED, dash: true }, { type: 'points', data: A.filter(z => z[0] < 45 && z[0] > 5 && z[1] < 60), color: C1, r: 3.5 }] });
      f.out.innerHTML = `<span>Implied higher in <b>${p0(d.filter(z => z > 0).length / 60)}</b> of months</span><span>Average difference: <b>${s1(mean(d))} points</b></span>`;
      explain(f.calc, [
        ['Implied volatility looks ahead and is therefore mostly a better predictor than history. But it contains a premium, since sellers of options want to be paid for the risk of surprises, and it depends on exercise price and model. For many assets there are no liquid options at all.', null],
        ['VIX: implied 30-day volatility of the S&P 500, converted to one day:', T`\frac{20\%}{\sqrt{252}} = 1.26\%`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/volatility', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 3',
    title: 'Measuring and Monitoring Volatility',
    lead: 'Volatility cannot be seen, only estimated, and it does not stand still: turbulent days come in clusters. Whoever gives the same weight to every day of the last year reacts too late in a crisis and too long afterwards. EWMA and GARCH solve this with one line of arithmetic a day.',
    tex: T`\sigma_n^2 = \omega + \htmlClass{c-beta}{\alpha}\,u_{n-1}^2 + \htmlClass{c-prem}{\beta}\,\sigma_{n-1}^2`,
    legend: [['c-beta', 'reaction to the latest news'], ['c-prem', 'memory']],
    story: [
      ['vl-fat', '<path d="M8 54 C40 52 48 6 60 6 C72 6 80 52 112 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 57 C30 56 40 18 60 18 C80 18 90 56 112 57" fill="none" stroke="currentColor" stroke-width="3.5"/>', 'Fat tails', 'Two regimes, one distribution'],
      ['vl-ewma', '<path d="M106 54 V10 M92 54 V20 M78 54 V29 M64 54 V36 M50 54 V42 M36 54 V46 M22 54 V49" stroke="currentColor" stroke-width="8"/><path d="M106 54 V10" stroke="var(--hero-accent)" stroke-width="8"/>', 'EWMA', 'The new counts more'],
      ['vl-garch', '<path d="M10 40 H110" stroke="currentColor" stroke-width="3" stroke-dasharray="7 5"/><path d="M10 10 C30 34 50 39 110 40" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'GARCH', 'Back to the long-term level'],
      ['vl-imp', '<path d="M12 14 C40 50 80 50 108 18" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 54 H108 M12 54 V8" stroke="currentColor" stroke-width="4"/>', 'Implied volatility', 'What the options say'],
    ],
    secs: [
      ['vl-theory', '0. Theory', 'Something that cannot be seen', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Daily volatility</b><p>Standard deviation of the daily return.</p></div>
<div><b>Conditional distribution</b><p>Given what is known today.</p></div>
<div><b>Unconditional distribution</b><p>Over all days together.</p></div>
<div><b>Regime</b><p>Market condition with its own parameters.</p></div>
<div><b>λ (decay factor)</b><p>Share of the old estimate kept each day.</p></div>
<div><b>Long-term variance</b><p>Level to which GARCH returns.</p></div>
<div><b>Persistence</b><p>α + β: how long a shock lasts.</p></div>
<div><b>Implied volatility</b><p>Volatility that makes the option formula match the market price.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Benoît Mandelbrot noticed in cotton prices in 1963 that “large changes tend to be followed by large changes, of either sign”. Robert Engle put it in a formula in 1982 (ARCH), his doctoral student Tim Bollerslev generalised it in 1986 to GARCH; Engle received the Nobel Prize in 2003. RiskMetrics chose λ = 0.94 for daily data because it worked best on average across many markets. <span class="small">(Extra background, not exam material. Time series background: <a href="#/frm1qa/returns">Measuring returns, volatility and correlation</a>.)</span></p>
<h3>The key idea: two sorts of fat tails</h3>
<p>Seen over all days returns have fat tails. A large part disappears when one knows today’s volatility. So one should not blame the normal distribution, but measure volatility up to date.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Mean of daily returns is zero.</b> It is so small compared with volatility that estimating it would do more harm than good.</p>
<p><b>2. Parameters are constant.</b> α, β and λ are themselves estimates; after a structural break they no longer fit.</p>
<p><b>3. Rises and falls have the same effect.</b> For shares falls increase volatility more; asymmetric GARCH models allow for this.</p>
</div>`],
      ['vl-fat', '1. Fat tails', 'Two regimes, one distribution', T`
<viz vizReg>
<table class="t"><thead><tr><th>Deviation</th><th>Possible reason</th></tr></thead><tbody>
<tr><td>Fat tails</td><td>changing volatility, jumps on news</td></tr>
<tr><td>Skewness</td><td>leverage: falling share prices increase debt ratio and volatility</td></tr>
<tr><td>Unstable parameters</td><td>economic cycle, policy, crises</td></tr>
</tbody></table>
<p>A <b>regime-switching</b> model lets parameters jump between a few conditions. If only the mean changed, the unconditional distribution would hardly have fat tails; changing volatility is what creates them.</p>`],
      ['vl-ewma', '2. EWMA', 'The new counts more', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Equal weights</span>$$\sigma_n^2 = \frac1m\sum_{i=1}^m u_{n-i}^2$$</div><div class="fcard"><span class="flabel">EWMA</span>$$\sigma_n^2 = \lambda\sigma_{n-1}^2 + (1-\lambda)u_{n-1}^2$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Covariance</span>$$cov_n = \lambda\,cov_{n-1} + (1-\lambda)x_{n-1}y_{n-1}$$</div></div>
<viz vizEw>
<viz vizCov>
<h3>Other ways of weighting history</h3>
<viz vizWh>
<p><b>Multivariate density estimation (MDE):</b> days are weighted not by age but by similarity to today: comparable interest level, slope of the curve, phase of the cycle.</p>`],
      ['vl-garch', '3. GARCH', 'Back to the long-term level', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Model</span>$$\sigma_n^2 = \gamma V_L + \alpha u_{n-1}^2 + \beta\sigma_{n-1}^2$$</div><div class="fcard"><span class="flabel">Long-term variance</span>$$V_L = \frac{\omega}{1-\alpha-\beta}$$</div></div>
<viz vizGa>
<table class="t"><thead><tr><th></th><th>EWMA</th><th>GARCH(1,1)</th></tr></thead><tbody>
<tr><td>Parameters</td><td>1 (λ)</td><td>3 (ω, α, β)</td></tr>
<tr><td>Return to a mean</td><td>no: today’s volatility is the forecast for all dates</td><td>yes</td></tr>
<tr><td>Relationship</td><td colspan="2">EWMA is the special case ω = 0, α = 1 − λ, β = λ</td></tr>
</tbody></table>
<p>Parameters are estimated with maximum likelihood: one looks for those under which the observed returns were most probable.</p>`],
      ['vl-imp', '4. Implied volatility', 'What the options say', T`
<viz vizImp>
<p>How to calculate it: <a href="#/frm1vrm/bsm">The Black–Scholes–Merton model</a>.</p>`],
      ['vl-prac', 'In practice', 'Volatility for tomorrow’s limits', T`
<ol class="steps">
<li><b>Clean returns</b><span class="who">data team</span><p>Dividends, splits, holidays, typing errors.</p></li>
<li><b>Choose the model</b><span class="who">quant</span><p>EWMA with 0.94 for one day, GARCH for ten days and more.</p></li>
<li><b>Estimate parameters</b><span class="who">quant</span><p>Maximum likelihood on five years, repeated monthly.</p></li>
<li><b>Check plausibility</b><span class="who">quant</span><p>Long-term volatility 15 to 20% a year for a share index?</p></li>
<li><b>Test</b><span class="who">validation</span><p>Returns divided by forecast volatility should have a standard deviation of one and no clustering.</p></li>
<li><b>Compare with the market</b><span class="who">trader</span><p>Implied volatility clearly higher: is there an event ahead?</p></li>
<li><b>Adjust positions</b><span class="who">trader</span><p>Doubled volatility: half the position with the same VaR limit.</p></li>
<li><b>Look at the consequence</b><span class="who">risk manager</span><p>If all sell at once because of rising volatility, prices fall further.</p></li>
</ol>`],
    ],
    viz: { vizReg, vizEw, vizCov, vizWh, vizGa, vizImp },
    qa: [
      ['Explain conditional and unconditional distributions and their connection with fat tails.', 'The conditional distribution describes tomorrow’s return with today’s knowledge, in particular current volatility. The unconditional one looks at all days together. If volatility changes, the mixture of narrow and wide normal distributions has more extreme and more small values than a single normal distribution, even if each conditional distribution is normal. Hence fat tails can be explained by varying volatility.', ['with today’s knowledge', 'mixture of regimes', 'volatility creates fat tails']],
      ['Compare the moving average, EWMA and GARCH(1,1).', 'The moving average weights all days of the window equally; it reacts slowly and jumps when a large value leaves the window. EWMA gives weights that fall exponentially with age and needs just one parameter. GARCH adds the long-term variance with a weight of its own; volatility therefore returns to this level. EWMA is GARCH with ω equal to zero.', ['equal weights', 'exponential weights', 'mean reversion']],
      ['How does mean reversion affect long-horizon VaR?', 'The square root rule assumes constant volatility. If it is above its long-term level today, GARCH expects it to fall, and VaR over several weeks is lower than √T times the one-day VaR; in calm times it is higher. The speed depends on α + β: the nearer to one, the slower.', ['above: √T exaggerates', 'below: understates', 'persistence α + β']],
      ['Evaluate implied volatility as a predictor.', 'It is taken from option prices and contains the market’s expectations including known future events; in studies it mostly beats historical estimates. Weaknesses: it depends on the option model, differs by exercise price and maturity, contains a risk premium and is therefore on average too high, and is only available for assets with liquid options.', ['looks ahead', 'premium, model', 'only with liquid options']],
      ['Describe alternative ways of weighting historical data.', 'With age weighting the weight falls exponentially with the age of the scenario, so that recent days influence VaR more. With volatility scaling each historical change is multiplied by the ratio of today’s volatility to that of the time, so that losses larger than in history are possible. Multivariate density estimation weights days by similarity of the economic environment.', ['age', 'volatility ratio', 'similarity']],
    ],
    probs: [
      ['EWMA (3 points)', 'Volatility estimate yesterday 1.5% a day; the asset falls by 4%. λ = 0.94. New volatility?', [
        ['Variance', T`$$0.94\cdot 0.000225 + 0.06\cdot 0.0016 = 0.0003075$$`],
        ['Volatility', T`$$1.754\%$$`]]],
      ['GARCH (4 points)', 'ω = 0.000002, α = 0.08, β = 0.90. Current volatility 2% a day. Long-term volatility? Expected in 20 days?', [
        ['Long-term', T`$$\sqrt{0.000002/0.02} = 1\%$$`],
        ['Variance', T`$$0.0001 + 0.98^{20}(0.0004 - 0.0001) = 0.0003003$$`],
        ['Volatility', T`$$1.733\%$$`]]],
      ['Correlation (4 points)', 'Yesterday: volatilities 1% and 2%, correlation 0.6. Returns today +2% and −3%. λ = 0.94. New correlation?', [
        ['Covariance', T`$$0.94\cdot 0.00012 + 0.06\cdot(-0.0006) = 0.0000768$$`],
        ['Volatilities', T`$$\sqrt{0.000118} = 1.0863\%;\quad \sqrt{0.00043} = 2.0736\%$$`],
        ['Correlation', T`$$0.341$$`]]],
      ['Two regimes (3 points)', '85% of days with σ = 0.7%, 15% with 2.5%. Overall volatility?', [
        ['Variance', T`$$0.85\cdot 0.49 + 0.15\cdot 6.25 = 1.354\ (10^{-4})$$`],
        ['Volatility', T`$$1.164\%$$`]]],
      ['Age weighting (2 points)', 'n = 300, λ = 0.99. Weight of yesterday’s scenario?', [
        ['Weight', T`$$\frac{0.01}{1 - 0.99^{300}} = 1.052\%$$`]]],
    ],
    mcq: [
      ['A mixture of two normal distributions with different volatilities has:', ['fat tails', 'thin tails', 'the same tails as a normal distribution', 'no variance'], 0, 'The turbulent regime contributes extreme values, the calm one a high peak. Together kurtosis exceeds 3.'],
      ['In EWMA with λ = 0.90 the weight of yesterday’s squared return is:', ['0.10', '0.90', '0.81', '0.09'], 0, '1 − λ. The return before that receives 0.9 · 0.1 = 0.09.'],
      ['GARCH(1,1) with α = 0.10 and β = 0.85, ω = 0.000005. Long-term daily volatility:', ['1.0%', '0.5%', '2.2%', '0.01%'], 0, 'V = 0.000005 / 0.05 = 0.0001, and the root is 1%.'],
      ['EWMA is a special case of GARCH(1,1) with:', ['ω = 0 and α + β = 1', 'α = 0', 'β = 0', 'ω = 1'], 0, 'It gives no weight to a long-term level, which is why its forecasts do not return anywhere.'],
      ['Current volatility is well above its long-term level. The √T rule for a 60-day horizon:', ['overestimates risk', 'underestimates risk', 'is exact', 'cannot be used for one day'], 0, 'Volatility will probably decline within the 60 days, whereas the rule keeps it at today’s level.'],
      ['A higher λ in EWMA makes the estimate:', ['smoother and slower', 'faster and more restless', 'always higher', 'independent of data'], 0, 'More weight remains on the old estimate, and each new day changes little.'],
      ['Implied volatility is on average:', ['above subsequently realised volatility', 'below it', 'exactly equal to it', 'unrelated to it'], 0, 'Sellers of options demand a premium for the risk of unexpected turbulence.'],
      ['Persistence in GARCH(1,1) is measured by:', ['α + β', 'α − β', 'ω', 'α · β'], 0, 'This share of a deviation from the long-term variance remains after one day.'],
      ['Volatility scaling in historical simulation multiplies a change by:', ['today’s volatility divided by volatility on that day', 'the age of the day', 'λ', 'the square root of time'], 0, 'A fall of 1% in calm times is thereby comparable with a much larger one in turbulent times.'],
      ['An equally weighted 250-day window shows a sudden fall in volatility although nothing happened today. Cause:', ['an extreme day has left the window', 'a bank holiday', 'a rise in λ', 'mean reversion'], 0, 'This ghost effect does not occur with EWMA, where old days fade gradually.'],
      ['The same λ should be used for variances and covariances so that:', ['the covariance matrix stays consistent', 'correlations become zero', 'the calculation takes less time', 'returns become normal'], 0, 'Otherwise portfolios with negative variance could result from the matrix.'],
      ['VIX at 32 corresponds to a daily volatility of about:', ['2.0%', '3.2%', '0.13%', '8.9%'], 0, '32% / √252 = 2.02%.'],
    ],
    sum: {
      formulas: [['EWMA', T`$\sigma_n^2=\lambda\sigma_{n-1}^2+(1-\lambda)u_{n-1}^2$`, ''], ['GARCH', T`$\sigma_n^2=\omega+\alpha u_{n-1}^2+\beta\sigma_{n-1}^2$`, ''], ['long-term', T`$V_L=\omega/(1-\alpha-\beta)$`, ''], ['forecast', T`$V_L+(\alpha+\beta)^t(\sigma_n^2-V_L)$`, 'variance in t days']],
      mistakes: [['Averaging volatilities.', 'Average variances.'], ['EWMA returns to the mean.', 'Only GARCH.'], ['√T always holds.', 'Only with constant volatility.'], ['Implied = expected volatility.', 'It contains a premium.']],
      terms: [['persistence', 'α + β'], ['regime switching', 'jumping between conditions'], ['MDE', 'weighting by similarity'], ['maximum likelihood', 'most probable parameters'], ['ghost effect', 'jump when a day leaves the window']],
      goals: [['Fat tails, conditional, regimes', '<a href="#vl-fat">Part 1</a>, T1, P4'], ['Approaches, EWMA, weighting, correlation', '<a href="#vl-ewma">Part 2</a>, T2, T5, P1, P3, P5'], ['GARCH, long horizons, mean reversion', '<a href="#vl-garch">Part 3</a>, T3, P2'], ['Implied volatility', '<a href="#vl-imp">Part 4</a>, T4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/var">Calculating and Applying VaR</a>. Next: <a href="#/frm1vrm/ratings">External and Internal Credit Ratings</a>.',
    },
    defs: { s: ['Volatility estimated for day n', ''], u: ['Return of the previous day', ''], a: ['Weight of the last squared return', ''], b: ['Weight of the last variance', ''], o: ['Constant: γ times long-term variance', ''], l: ['Decay factor', ''], V: ['Long-term variance', ''], g: ['Weight of the long-term variance', ''], m: ['Number of days in the window', ''] },
    symbols: [[T`\sigma_n`, 's'], ['u_{n-1}', 'u'], [T`\alpha`, 'a'], [T`\beta`, 'b'], [T`\omega`, 'o'], [T`\lambda`, 'l'], ['V_L', 'V'], [T`\gamma`, 'g'], ['m', 'm']],
    terms: [['clusters', 'Accumulations of similar days.'], ['positive semidefinite', 'Property of a matrix that excludes negative portfolio variances.'], ['VIX', 'Index of implied volatility of the S&P 500.']],
  });
})();
