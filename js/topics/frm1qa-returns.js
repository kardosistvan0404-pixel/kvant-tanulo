/* FRM Part I · Quantitative Analysis · Measuring Returns, Volatility and Correlation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizRet(root) {
    const f = frame(root, 'Simple and continuously compounded returns', 'A price moves from 100 over two periods.');
    const a = slider(f.ctr, { label: 'Simple return, period 1', min: -0.9, max: 1, step: 0.05, value: 0.5, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Simple return, period 2', min: -0.9, max: 1, step: 0.05, value: -0.5, format: h0 }, upd);
    function upd() {
      const X = linspace(-0.9, 1, 90), P1 = 100 * (1 + a.value), P2 = P1 * (1 + b.value), ra = Math.log(1 + a.value), rb = Math.log(1 + b.value);
      draw(f.plot, { height: 220, x: { domain: [-0.9, 1], label: 'Simple return', format: p0 }, y: { domain: [-2.4, 1.05], label: 'Continuous return', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, Math.log(1 + x)]), color: C1, width: 3 }, { type: 'points', data: [[a.value, ra], [b.value, rb]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Prices: 100 → <b>${n1(P1)}</b> → <b>${n1(P2)}</b></span><span>Sum of simple returns: <b>${h1(a.value + b.value)}</b>, true: <b>${h1(P2 / 100 - 1)}</b></span><span>Sum of continuous returns: <b>${h1(ra + rb)}</b></span>`;
      explain(f.calc, [
        ['Continuous:', T`r = \ln(1+R):\quad \ln(${F(1 + a.value, 2)}) = ${P(ra, 1)},\quad \ln(${F(1 + b.value, 2)}) = ${P(rb, 1)}`],
        ['They add up over time:', T`e^{${F(ra + rb, 3)}} - 1 = ${P(P2 / 100 - 1, 1)}`],
        ['The continuous return is never greater than the simple one; for small values both nearly coincide. Across several shares, however, simple returns are the ones that can be averaged with portfolio weights.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Volatility and time', 'Annualising with the root of time.');
    const d = slider(f.ctr, { label: 'Daily volatility', min: 0.002, max: 0.05, step: 0.001, value: 0.012, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Autocorrelation of daily returns', min: -0.4, max: 0.4, step: 0.05, value: 0, format: s2 }, upd);
    function upd() {
      const V = h => { let u = h; for (let k = 1; k < h; k++) u += 2 * (h - k) * r.value ** k; return d.value * Math.sqrt(Math.max(0, u)); }, X = Array.from({ length: 63 }, (_, i) => 1 + 4 * i), top = Math.max(V(249), d.value * Math.sqrt(249)) * 1.05;
      draw(f.plot, { height: 210, x: { domain: [0, 250], label: 'Trading days', format: n0 }, y: { domain: [0, top], label: 'Volatility', format: p0 }, legend: [{ label: 'root of time', color: MUTED }, { label: 'with autocorrelation', color: C1 }], series: [{ type: 'line', data: X.map(h => [h, d.value * Math.sqrt(h)]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(h => [h, V(h)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Annualised (√252): <b>${p1(d.value * Math.sqrt(252))}</b></span><span>With autocorrelation: <b>${p1(V(252))}</b></span><span>Daily variance rate: <b>${(1e4 * d.value ** 2).toFixed(2)} · 10⁻⁴</b></span>`;
      explain(f.calc, [
        ['Year from day:', T`\sigma_{year} = ${P(d.value, 1)}\cdot\sqrt{252} = ${P(d.value * Math.sqrt(252), 1)}`],
        ['The variance (variance rate) grows linearly, volatility with the root, provided that returns are uncorrelated. If gains follow gains, the long-term risk is greater.', null],
      ]);
    }
    upd();
  }

  function vizJb(root) {
    const f = frame(root, 'Jarque–Bera test', 'Skewness and kurtosis of a return series.');
    const s = slider(f.ctr, { label: 'Estimated skewness', min: -2, max: 2, step: 0.05, value: -0.3, format: s2 }, upd);
    const k = slider(f.ctr, { label: 'Estimated kurtosis', min: 1.5, max: 12, step: 0.1, value: 4.2, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Observations T', min: 20, max: 2000, step: 20, value: 260, format: n0 }, upd);
    function upd() {
      const a = (n.value - 1) * s.value ** 2 / 6, b = (n.value - 1) * (k.value - 3) ** 2 / 24, jb = a + b, m = Math.max(a, b, 5.99);
      f.plot.innerHTML = bars([{ label: 'From skewness', w: 100 * a / m, color: C1, text: n1(a) }, { label: 'From kurtosis', w: 100 * b / m, color: C2, text: n1(b) }, { label: 'Critical value at 5%', w: 599 / m, color: MUTED, text: '5.99' }]);
      f.out.innerHTML = `<span>JB = <b>${n1(jb)}</b></span><span>p-value: <b>${Math.exp(-jb / 2) < 0.0005 ? 'below 0.1%' : p1(Math.exp(-jb / 2))}</b></span><span><b>${jb > 5.99 ? 'Not normally distributed' : 'Normality not rejected'}</b></span>`;
      explain(f.calc, [
        ['Statistic:', T`JB = (T-1)\left(\frac{\hat S^2}{6} + \frac{(\hat\kappa-3)^2}{24}\right) = ${n.value - 1}\left(\frac{${F(s.value ** 2, 3)}}{6} + \frac{${F((k.value - 3) ** 2, 2)}}{24}\right) = ${F(jb, 1)}`],
        ['Compared with chi-squared with 2 degrees of freedom: 5.99 at 5%, 9.21 at 1%.', null],
        ['With years of daily data normality is almost always rejected; monthly returns are closer to it, because they are sums.', null],
      ]);
    }
    upd();
  }

  function vizPow(root) {
    const f = frame(root, 'Power law against normal tail', 'P(X > x) = k·x^(−α). Both are aligned at 3 standard deviations.');
    const a = slider(f.ctr, { label: 'Tail exponent α', min: 1.5, max: 6, step: 0.1, value: 3, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Loss in standard deviations', min: 3, max: 15, step: 0.5, value: 6, format: n1 }, upd);
    function upd() {
      const p3 = 0.00135, g = v => p3 * (v / 3) ** -a.value, q = v => normCdf(-v), X = linspace(3, 15, 80), L = v => Math.max(-9, Math.log10(v));
      draw(f.plot, { height: 220, x: { domain: [3, 15], label: 'Standard deviations', format: n0 }, y: { domain: [-9, -2.5], label: 'Probability (power of ten)', format: n0 }, legend: [{ label: 'power law', color: C1 }, { label: 'normal', color: MUTED }], series: [{ type: 'line', data: X.filter(v => v < 6.0).map(v => [v, L(q(v))]), color: MUTED, dash: true, width: 2.6 }, { type: 'line', data: X.map(v => [v, L(g(v))]), color: C1, width: 3 }, { type: 'points', data: [[x.value, L(g(x.value))]], color: C2, r: 7 }] });
      const yr = 1 / g(x.value) / 252;
      f.out.innerHTML = `<span>Power law: once in <b>${n0(1 / g(x.value))}</b> days (${n1(yr)} years)</span><span>Normal: ${x.value <= 6 ? `once in <b>${n0(1 / q(x.value))}</b> days` : '<b>practically never</b>'}</span>`;
      explain(f.calc, [
        ['Scaling:', T`P(X\gt ${F(x.value, 1)}) = 0.135\%\cdot\left(\frac{${F(x.value, 1)}}{3}\right)^{-${F(a.value, 1)}} = ${F(1e6 * g(x.value), 1)}\cdot 10^{-6}`],
        ['Doubling the loss divides the probability by:', T`2^{${F(a.value, 1)}} = ${F(2 ** a.value, 1)}`],
        ['A straight line on a double logarithmic scale is the sign of a power law. For shares α is around 3 to 4.', null],
      ]);
    }
    upd();
  }

  function vizRank(root) {
    const f = frame(root, 'Three correlations', '40 pairs; one point can be moved, the curve can be bent.');
    const c = slider(f.ctr, { label: 'Curvature (monotone transformation of Y)', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const o = slider(f.ctr, { label: 'Outlier in Y', min: -20, max: 20, step: 1, value: 0, format: n0 }, upd);
    const R = rng(44), Z = Array.from({ length: 40 }, () => { const x = normal(R); return [x, 0.8 * x + 0.6 * normal(R)]; });
    function upd() {
      const D = Z.map(([x, y], i) => [x, (c.value > 0 ? (Math.exp(c.value * y) - 1) / c.value : y) + (i === 0 ? o.value : 0)]), cor = (a, b) => { const ma = mean(a), mb = mean(b); return a.reduce((u, v, i) => u + (v - ma) * (b[i] - mb), 0) / Math.sqrt(a.reduce((u, v) => u + (v - ma) ** 2, 0) * b.reduce((u, v) => u + (v - mb) ** 2, 0)); }, rk = v => v.map(x => v.filter(y => y < x).length + 1), X = D.map(d => d[0]), Y = D.map(d => d[1]); let nc = 0, nd = 0; for (let i = 0; i < 40; i++) for (let j = i + 1; j < 40; j++) ((X[i] - X[j]) * (Y[i] - Y[j]) > 0 ? nc++ : nd++);
      const lo = Math.min(...Y), hi = Math.max(...Y);
      draw(f.plot, { height: 220, x: { domain: [-3, 3], label: 'X', format: n0 }, y: { domain: [lo - 1, hi + 1], label: 'Y', format: n0 }, series: [{ type: 'points', data: D.slice(1), color: C1, r: 4 }, { type: 'points', data: [D[0]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Pearson (linear): <b>${n2(cor(X, Y))}</b></span><span>Spearman (ranks): <b>${n2(cor(rk(X), rk(Y)))}</b></span><span>Kendall’s τ: <b>${n2((nc - nd) / (nc + nd))}</b></span>`;
      explain(f.calc, [
        ['Kendall: concordant minus discordant pairs:', T`\tau = \frac{${nc} - ${nd}}{${nc + nd}} = ${F((nc - nd) / (nc + nd), 2)}`],
        ['Bending the relationship does not change the ranks: Spearman and Kendall stay the same, Pearson falls. An outlier changes Pearson a lot, the others hardly.', null],
      ]);
    }
    upd();
  }

  function vizFac(root) {
    const f = frame(root, 'One-factor model for correlations', 'Each return: aᵢ·F + √(1 − aᵢ²)·Zᵢ. Correlations follow from two sensitivities.');
    const A = [['Bank', 0.8], ['Utility', 0.4], ['Airline', 0.7], ['Gold mine', -0.2]].map(([l, v]) => slider(f.ctr, { label: `Sensitivity ${l}`, min: -0.95, max: 0.95, step: 0.05, value: v, format: s2 }, upd)), N = ['Bank', 'Utility', 'Airline', 'Gold mine'];
    function upd() {
      const a = A.map(s => s.value), M = a.map((x, i) => a.map((y, j) => (i === j ? 1 : x * y)));
      f.plot.innerHTML = table(['Correlation', ...N], M.map((r, i) => [N[i], ...r.map(n2)]), []);
      f.out.innerHTML = `<span>Numbers needed for 500 shares: factor model <b>500</b>, free matrix <b>124,750</b></span>`;
      explain(f.calc, [
        ['Correlation of bank and airline:', T`\rho = a_1a_3 = ${FP(a[0], 2)}\cdot ${FP(a[2], 2)} = ${F(a[0] * a[2], 2)}`],
        ['Two advantages: few parameters, and the matrix is always valid (no portfolio with negative variance).', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/returns', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 12',
    title: 'Measuring Returns, Volatility and Correlation',
    lead: 'How do you measure what markets do? Three quantities run through the whole of risk management: the return, the volatility and the correlation. Each has several versions, and whoever confuses them, or believes in the normal distribution, discovers the difference on the worst possible day.',
    tex: T`\sigma_{\htmlClass{c-beta}{T}} = \htmlClass{c-prem}{\sigma_{day}}\cdot\sqrt{\htmlClass{c-beta}{T}}`,
    legend: [['c-beta', 'horizon in days'], ['c-prem', 'daily volatility']],
    story: [
      ['rt-ret', '<path d="M12 54 C30 20 60 12 110 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 54 L110 4" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/>', 'Returns', 'Simple or continuous'],
      ['rt-vol', '<path d="M4 32 L14 26 L22 38 L30 30 L38 34 L46 10 L54 56 L62 14 L70 50 L78 28 L88 36 L98 30 L114 33" fill="none" stroke="currentColor" stroke-width="4"/>', 'Volatility', 'Grows with the root of time'],
      ['rt-fat', '<path d="M8 54 C42 54 46 8 60 8 S78 54 112 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M4 46 C36 44 50 14 60 14 S84 44 116 46" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Fat tails', 'The impossible every ten years'],
      ['rt-dep', '<path d="M12 54 C50 54 60 46 72 30 S90 8 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><g fill="currentColor"><circle cx="24" cy="50" r="4"/><circle cx="48" cy="48" r="4"/><circle cx="70" cy="36" r="4"/><circle cx="82" cy="18" r="4"/><circle cx="100" cy="12" r="4"/></g>', 'Dependence', 'More than a correlation'],
    ],
    secs: [
      ['rt-theory', '0. Theory', 'Measuring what moves', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Simple return R</b><p>Change in price divided by the initial price.</p></div>
<div><b>Continuous return r</b><p>Natural logarithm of the price ratio.</p></div>
<div><b>Volatility</b><p>Standard deviation of returns, usually per year.</p></div>
<div><b>Variance rate</b><p>Square of volatility.</p></div>
<div><b>Implied volatility</b><p>Volatility which option prices contain.</p></div>
<div><b>Jarque–Bera</b><p>Test for normality using skewness and kurtosis.</p></div>
<div><b>Power law</b><p>Tail that falls with a power, not exponentially.</p></div>
<div><b>Rank correlation</b><p>Correlation of the order, not the values.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Benoit Mandelbrot examined cotton prices in 1963 and found far more extreme changes than the bell curve allows; for decades he was regarded as an outsider. Charles Spearman created rank correlation in 1904 for research into intelligence, Maurice Kendall his version in 1938. The volatility index VIX, computed from options since 1993, made “fear” a tradable number. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: stylised facts</h3>
<p>Almost all financial returns share the same peculiarities: hardly any autocorrelation in returns, strong autocorrelation of their squares (volatility clusters), heavy tails, negative skewness for shares, and correlations that rise in crises. A model that ignores one of them needs a good reason.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Uncorrelated returns.</b> The root-of-time rule depends on it.</p>
<p><b>2. Constant volatility.</b> Convenient but wrong; see <a href="#/frm1vrm/volatility">Measuring and Monitoring Volatility</a>.</p>
<p><b>3. Normality.</b> Acceptable for the centre and long horizons, dangerous in the tail.</p>
<p><b>4. Correlation describes dependence.</b> Only within the family of elliptical distributions such as the normal.</p>
</div>`],
      ['rt-ret', '1. Returns', 'Simple or continuous', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Simple</span>$$R_t = \frac{P_t - P_{t-1}}{P_{t-1}}$$</div><div class="fcard"><span class="flabel">Continuous</span>$$r_t = \ln P_t - \ln P_{t-1}$$</div><div class="fcard"><span class="flabel">Conversion</span>$$1 + R_t = e^{r_t}$$</div></div>
<viz vizRet>
<table class="t"><thead><tr><th></th><th>Adds up over time</th><th>Adds up over positions</th></tr></thead><tbody>
<tr><td>Simple</td><td>no (multiply)</td><td>yes</td></tr>
<tr><td>Continuous</td><td>yes</td><td>no</td></tr>
</tbody></table>`],
      ['rt-vol', '2. Volatility', 'Grows with the root of time', T`
<viz vizTime>
<p><b>Implied volatility</b> is obtained by solving an option pricing formula for the volatility that gives the market price. It looks ahead, whereas historical volatility looks back. The VIX condenses the prices of 30-day options on the S&amp;P 500 to one number; it applies to any strike without assuming the Black–Scholes model. Implied volatility is on average higher than what later occurs: sellers of insurance require a premium.</p>`],
      ['rt-fat', '3. Fat tails', 'The impossible every ten years', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Jarque–Bera</span>$$(T-1)\left(\frac{\hat S^2}{6} + \frac{(\hat\kappa-3)^2}{24}\right)$$</div><div class="fcard"><span class="flabel">Power law</span>$$P(X \gt x) = kx^{-\alpha}$$</div></div>
<viz vizJb>
<viz vizPow>`],
      ['rt-dep', '4. Dependence', 'More than a correlation', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Spearman (no ties)</span>$$1 - \frac{6\sum d_i^2}{n(n^2-1)}$$</div><div class="fcard"><span class="flabel">Kendall</span>$$\tau = \frac{n_c - n_d}{n(n-1)/2}$$</div></div>
<viz vizRank>
<p>$d_i$ is the difference of the ranks; a pair of observations is <b>concordant</b> if both variables rank it in the same order. Both measures detect every monotone relationship, but, like Pearson, not a U shape. A correlation matrix must be positive semi-definite; three assets with correlations 0.9, 0.9 and −0.9 cannot exist.</p>
<viz vizFac>`],
      ['rt-prac', 'In practice', 'Preparing a risk data set', T`
<ol class="steps">
<li><b>Adjust prices</b><span class="who">data team</span><p>Splits and dividends; otherwise there are phantom crashes.</p></li>
<li><b>Choose the type of return</b><span class="who">quant</span><p>Continuous for time series, simple for portfolios.</p></li>
<li><b>Volatility</b><span class="who">quant</span><p>Annualise with √252, state window and method.</p></li>
<li><b>Compare with implied</b><span class="who">trading</span><p>If the option market sees twice the volatility, it knows of an event.</p></li>
<li><b>Test for normality</b><span class="who">quant</span><p>Jarque–Bera, and look at the ten worst days.</p></li>
<li><b>Tail</b><span class="who">risk</span><p>Double logarithmic chart, estimate the exponent.</p></li>
<li><b>Dependence</b><span class="who">quant</span><p>Pearson, Spearman and scatter plot together; if they differ, ask why.</p></li>
<li><b>Valid matrix</b><span class="who">quant</span><p>Smallest eigenvalue not negative; otherwise use a factor model.</p></li>
</ol>`],
    ],
    viz: { vizRet, vizTime, vizJb, vizPow, vizRank, vizFac },
    qa: [
      ['When do you use simple and when continuously compounded returns?', 'Continuous returns can be added over time, which makes multi-period analyses and volatility models easier; they are the logarithm of one plus the simple return and never exceed it. Simple returns can be averaged across positions with portfolio weights and correspond to actual profit. For small changes the difference is negligible, for ±50% it is not.', ['time: continuous', 'portfolio: simple', 'r = ln(1 + R)']],
      ['Distinguish volatility, variance rate and implied volatility.', 'Volatility is the standard deviation of returns per unit of time and grows with the root of time if returns are uncorrelated. The variance rate is its square and grows linearly. Implied volatility is derived from option prices and reflects the expectations of the market for the remaining life plus a risk premium. The VIX measures it for 30 days on the S&P 500.', ['√time', 'linear', 'from option prices']],
      ['How does the Jarque–Bera test work, and why are daily returns almost always rejected?', 'It combines squared skewness divided by 6 and squared excess kurtosis divided by 24, multiplied by the number of observations, and compares the sum with a chi-squared distribution with two degrees of freedom. Daily returns have heavy tails, and with many observations even moderate excess kurtosis leads to large values. Over longer periods, sums approach normality.', ['skewness, kurtosis', 'χ² with 2', 'many daily data']],
      ['What does a power law mean for the frequency of large losses?', 'The probability of exceeding a loss falls only as a power of its size. With exponent 3 a loss twice as large is eight times rarer, no matter how large it already is; with the normal distribution the reduction accelerates to millions. Extreme events are thus rare but expected. Below an exponent of 2 even the variance is infinite.', ['power', 'factor 2^α', 'small α: no variance']],
      ['Compare Pearson, Spearman and Kendall.', 'Pearson measures linear dependence and reacts sensitively to outliers. Spearman is the correlation of ranks, Kendall the difference between the shares of concordant and discordant pairs; both are unaffected by monotone transformations and robust to outliers. If rank correlation is clearly higher than Pearson, the relationship is probably curved. None detects non-monotone dependence.', ['linear', 'ranks / pairs', 'monotone, robust']],
    ],
    probs: [
      ['Returns (3 points)', 'Prices 100, 120, 90. Simple and continuous returns, sums, total return?', [
        ['Simple', T`$$20\%,\ -25\%;\quad \text{sum } -5\%,\ \text{true } -10\%$$`],
        ['Continuous', T`$$18.23\%,\ -28.77\%;\quad \text{sum } -10.54\%$$`],
        ['Check', T`$$e^{-0.1054} - 1 = -10\%$$`]]],
      ['Scaling (2 points)', 'Annual volatility 24%. Daily (252) and for 10 days? Daily variance rate?', [
        ['Volatilities', T`$$24/\sqrt{252} = 1.51\%;\quad 1.51\sqrt{10} = 4.78\%$$`],
        ['Variance rate', T`$$0.0151^2 = 0.000229$$`]]],
      ['Jarque–Bera (2 points)', 'T = 501, skewness −0.2, kurtosis 3.8. Statistic and decision at 5%?', [
        ['Statistic', T`$$500\left(\tfrac{0.04}{6} + \tfrac{0.64}{24}\right) = 16.7$$`],
        ['Decision', T`$$16.7 \gt 5.99:\ \text{normality rejected}$$`]]],
      ['Power law (2 points)', 'P(loss > 10 million) = 0.02, α = 3. P(loss > 25 million)?', [
        ['Constant', T`$$k = 0.02\cdot 10^3 = 20$$`],
        ['Probability', T`$$20/25^3 = 0.128\%$$`]]],
      ['Rank correlations (4 points)', 'X: 1, 2, 3, 4, 5. Y: 2, 1, 4, 8, 6. Spearman and Kendall?', [
        ['Ranks of Y', '2, 1, 3, 5, 4; differences 1, 1, 0, 1, 1 (absolute).'],
        ['Spearman', T`$$1 - \frac{6\cdot 4}{5\cdot 24} = 0.80$$`],
        ['Kendall', T`$$\frac{8 - 2}{10} = 0.60$$`]]],
    ],
    mcq: [
      ['A price rises from 50 to 60. The continuous return is:', ['18.2%', '20.0%', '16.7%', '22.1%'], 0, 'ln 1.2.'],
      ['Which returns can be added over time?', ['continuously compounded', 'simple', 'both', 'neither'], 0, 'ln(P₂/P₀) = ln(P₂/P₁) + ln(P₁/P₀). Simple returns must be multiplied, but can be added across a portfolio.'],
      ['Daily volatility 1.5%. Volatility over 16 days (uncorrelated):', ['6.0%', '24.0%', '1.5%', '3.0%'], 0, '1.5% · √16 = 6%.'],
      ['The variance rate is:', ['the square of volatility', 'the root of volatility', 'the implied volatility', 'the kurtosis'], 0, 'The variance rate is variance per unit of time. It can be added over days, volatility cannot.'],
      ['The Jarque–Bera statistic has, under normality, approximately:', ['a chi-squared distribution with 2 degrees of freedom', 'a t distribution', 'a chi-squared distribution with T degrees of freedom', 'an F distribution'], 0, 'Skewness and kurtosis each contribute one squared normal variable.'],
      ['With a power law tail and α = 2, doubling x divides the probability by:', ['4', '2', '8', '16'], 0, 'P(X &gt; x) = kx^(−2), so the factor is 2² = 4.'],
      ['Applying the exponential function to Y changes:', ['Pearson’s correlation but not the rank correlations', 'all three measures', 'only Kendall’s tau', 'none'], 0, 'The order remains the same, so nothing changes for Spearman and Kendall. Pearson measures linear relationships, which are bent.'],
      ['Among 10 pairs 7 are concordant, 3 discordant. Kendall’s tau is:', ['0.40', '0.70', '0.21', '0.30'], 0, '(7 − 3)/10 = 0.40.'],
      ['In a one-factor model with sensitivities 0.6 and 0.5, the correlation is:', ['0.30', '1.10', '0.55', '0.10'], 0, 'The common factor is the only link: 0.6 · 0.5 = 0.30.'],
      ['Implied volatility is obtained from:', ['option prices', 'historical returns', 'dividends', 'the interest rate curve'], 0, 'One looks for the volatility at which the model gives the market price. It is therefore an expectation, not history.'],
      ['Compared with the later realised volatility, implied volatility is on average:', ['higher', 'lower', 'equal', 'unrelated'], 0, 'Risk premium.'],
      ['If daily returns are positively autocorrelated, the root-of-time rule:', ['understates long-term volatility', 'overstates it', 'is exact', 'applies only to the mean'], 0, 'Movements in the same direction reinforce each other, so the long-term variance is larger than the sum of the daily ones.'],
    ],
    sum: {
      formulas: [['continuous return', T`$r = \ln(P_t/P_{t-1})$`, 'adds up over time'], ['root of time', T`$\sigma_T = \sigma_{day}\sqrt T$`, 'if uncorrelated'], ['Jarque–Bera', T`$(T-1)(\hat S^2/6 + (\hat\kappa-3)^2/24)$`, '5.99 at 5%'], ['power law', T`$kx^{-\alpha}$`, 'doubling: 2^α rarer'], ['Kendall', T`$(n_c-n_d)/(n(n-1)/2)$`, 'pairs'], ['one factor', T`$\rho_{ij} = a_ia_j$`, 'always valid']],
      mistakes: [['+50% and −50% cancel out.', 'The result is −25%.'], ['Variance with √T.', 'Variance is linear, volatility with √T.'], ['Zero correlation = no dependence.', 'Squares may be dependent.'], ['Fill in correlations freely.', 'The matrix must be positive semi-definite.']],
      terms: [['variance rate', 'σ²'], ['VIX', 'implied volatility of 30-day index options'], ['tail exponent', 'α of the power law'], ['concordant', 'same order in both variables'], ['stylised facts', 'common features of financial returns']],
      goals: [['Simple and continuous returns', '<a href="#rt-ret">Part 1</a>, T1, P1'], ['Volatility, variance rate, implied volatility', '<a href="#rt-vol">Part 2</a>, T2, P2'], ['Non-normality, Jarque–Bera, power law', '<a href="#rt-fat">Part 3</a>, T3, T4, P3, P4'], ['Correlation, one-factor model, ranks', '<a href="#rt-dep">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/nonstationary">Nonstationary Time Series</a>. Next: <a href="#/frm1qa/simulation">Simulation and Bootstrapping</a>.',
    },
    defs: { R: ['Simple return', ''], r: ['Continuously compounded return', ''], sd: ['Daily volatility', ''], Td: ['Horizon or number of observations', ''], S: ['Estimated skewness', ''], k: ['Estimated kurtosis', ''], a: ['Tail exponent', ''], tau: ['Kendall’s rank correlation', ''], nc: ['Number of concordant pairs', ''], nd: ['Number of discordant pairs', ''] },
    symbols: [['R_t', 'R'], ['r_t', 'r'], [T`\sigma_{day}`, 'sd'], ['T', 'Td'], [T`\hat S`, 'S'], [T`\hat\kappa`, 'k'], [T`\alpha`, 'a'], [T`\tau`, 'tau'], ['n_c', 'nc'], ['n_d', 'nd']],
    terms: [['positive semi-definite', 'No combination of the variables has a negative variance.'], ['elliptical', 'Family of symmetrical distributions with elliptical contour lines.'], ['volatility clusters', 'Turbulent days follow turbulent days.'], ['monotone', 'Always rising or always falling.']],
  });
})();
