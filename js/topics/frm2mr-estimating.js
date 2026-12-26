/* FRM Part II · Market Risk · Estimating Market Risk Measures
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const qn = p => { let a = -9, b = 9; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (normCdf(m) < p) a = m; else b = m; } return (a + b) / 2; }, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function vizHs(root) {
    const f = frame(root, 'Historical simulation: counting losses', 'Artificial daily losses (million; positive = loss). Choose the sample and the confidence level.');
    let sd = 5; button(f, 'New data', () => { sd++; upd(); });
    const n = slider(f.ctr, { label: 'Observations', min: 100, max: 1000, step: 100, value: 500, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    function upd() {
      const R = rng(sd), L = Array.from({ length: n.value }, () => { const u = normal(R); return u * (R() < 0.12 ? 2.4 : 0.9); }).sort((x, y) => y - x), k = Math.round((1 - a.value) * n.value), V = L[k], E = mean(L.slice(0, k)), H = hist(L, -5, 5, 40);
      draw(f.plot, { height: 210, x: { domain: [-5, 5], label: 'Loss', format: n0 }, y: { domain: [0, H.max * 1.1], label: 'Frequency', format: n2 }, series: [{ type: 'area', data: H.pts, color: C1 }, { type: 'vline', value: V, color: C2 }, { type: 'vline', value: Math.min(5, E), color: C4 }] });
      f.out.innerHTML = `<span>VaR: <b>${n2(V)}</b></span><span>ES: <b>${n2(E)}</b></span><span>Largest loss: <b>${n2(L[0])}</b></span>`;
      explain(f.calc, [
        ['Observations in the tail:', T`(1 - ${F(a.value, 2)})\cdot ${F(n.value, 0)} = ${F(k, 0)}`],
        [`VaR = the ${k + 1}th largest loss, i.e. the first one outside the tail. Its neighbours are ${n2(L[k - 1])} and ${n2(L[k + 1])}.`, null],
        [`ES = average of the ${k} losses beyond:`, T`\frac{${F(L[0], 2)} + ${F(L[1], 2)} + \dots + ${F(L[k - 1], 2)}}{${F(k, 0)}} = ${F(E, 2)}`],
      ]);
    }
    upd();
  }

  function vizPar(root) {
    const f = frame(root, 'Normal and lognormal VaR', 'Portfolio worth 100. Yearly mean and volatility of returns.');
    const m = slider(f.ctr, { label: 'Expected return a year', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility a year', min: 0.05, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.999, step: 0.001, value: 0.95, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Horizon (trading days)', min: 1, max: 250, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const z = qn(a.value), g = t => [100 * (-m.value * t + s.value * Math.sqrt(t) * z), 100 * (1 - Math.exp(m.value * t - s.value * Math.sqrt(t) * z))], t = d.value / 250, [N, L] = g(t), X = linspace(1, 250, 60), Y = X.map(x => g(x / 250)), mx = Math.max(...Y.map(y => y[0]));
      draw(f.plot, { height: 200, x: { domain: [0, 250], label: 'Horizon (days)', format: n0 }, y: { domain: [0, mx * 1.08], label: 'VaR', format: n0 }, legend: [{ label: 'normal', color: C2 }, { label: 'lognormal', color: C1 }], series: [{ type: 'line', data: X.map((x, i) => [x, Y[i][0]]), color: C2, width: 3 }, { type: 'line', data: X.map((x, i) => [x, Y[i][1]]), color: C1, width: 3 }, { type: 'vline', value: d.value, color: MUTED }] });
      f.out.innerHTML = `<span>Normal: <b>${n2(N)}</b></span><span>Lognormal: <b>${n2(L)}</b></span>${N > 100 ? '<span><b>Normal VaR exceeds the entire portfolio</b></span>' : ''}`;
      explain(f.calc, [
        ['Normal (arithmetic returns):', T`100\left(-${F(m.value * t, 4)} + ${F(s.value * Math.sqrt(t), 4)}\cdot ${F(z, 3)}\right) = ${F(N, 2)}`],
        ['Lognormal (geometric returns):', T`100\left(1 - e^{${F(m.value * t, 4)} - ${F(s.value * Math.sqrt(t), 4)}\cdot ${F(z, 3)}}\right) = ${F(L, 2)}`],
        ['For short horizons both agree. For longer ones the normal version overstates losses, because it allows prices below zero. In the lognormal one the loss can never exceed 100.', null],
      ]);
    }
    upd();
  }

  function vizEs(root) {
    const f = frame(root, 'ES and spectral measures as averages of VaRs', 'Standard normal losses.');
    let k = 'ES'; ['ES', 'Exponential weights'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const a = slider(f.ctr, { label: 'Confidence level (ES)', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Risk aversion γ (exponential; small = more averse)', min: 0.02, max: 0.5, step: 0.01, value: 0.05, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Number of slices', min: 5, max: 500, step: 5, value: 10, format: n0 }, upd);
    function upd() {
      const es = k === 'ES', A = es ? a.value : 0, w = p => es ? 1 : Math.exp(-(1 - p) / g.value) / (g.value * (1 - Math.exp(-1 / g.value))), calc = N => { let s = 0; for (let i = 1; i < N; i++) { const p = A + (1 - A) * i / N; s += w(p) * qn(p); } return es ? s / (N - 1) : s / N; }, ref = es ? phi(qn(A)) / (1 - A) : (() => { let s = 0; for (let i = 0; i < 4000; i++) { const p = (i + 0.5) / 4000; s += w(p) * qn(p); } return s / 4000; })(), v = calc(n.value), X = Array.from({ length: 40 }, (_, i) => A + (1 - A) * (i + 0.5) / 40), hi = Math.max(...X.map(p => w(p) * (es ? 1 / (1 - A) : 1)));
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [es ? 0.85 : 0, 1], label: 'Probability level p', format: p0 }, y: { domain: [0, hi * 1.1], label: 'Weight', format: n0 }, series: [{ type: 'area', data: es ? [[0.85, 0], [A, 0], [A, hi], [1, hi]] : X.map(p => [p, w(p)]), color: C1 }] });
      const Q = [10, 25, 50, 100, 250, 500]; f.plot.querySelector('.b').innerHTML = table(['Slices', ...Q.map(n0)], [['Estimate', ...Q.map(q => n3(calc(q)))]]);
      f.out.innerHTML = `<span>With ${n0(n.value)} slices: <b>${n3(v)}</b></span><span>Exact: <b>${n3(ref)}</b></span>`;
      explain(f.calc, [
        es ? ['ES = average of all VaRs beyond the confidence level. Exact for normal losses:', T`\frac{\varphi(z_\alpha)}{1-\alpha} = \frac{${F(phi(qn(A)), 4)}}{${F(1 - A, 2)}} = ${F(ref, 3)}`] : ['Weights rise towards the largest losses:', T`\phi(p) = \frac{e^{-(1-p)/\gamma}}{\gamma(1 - e^{-1/\gamma})}`],
        ['In practice one doubles the number of slices until the result hardly changes any more. With a finite number the estimate is always slightly too low, since the most extreme piece is missing.', null],
      ]);
    }
    upd();
  }

  function vizSe(root) {
    const f = frame(root, 'How precise is a VaR estimate?', 'Standard error of an estimated quantile, standard normal losses.');
    const n = slider(f.ctr, { label: 'Observations', min: 100, max: 5000, step: 100, value: 1000, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level of the VaR', min: 0.8, max: 0.995, step: 0.005, value: 0.95, format: p1 }, upd);
    function upd() {
      const se = (p, N) => Math.sqrt(p * (1 - p) / N) / phi(qn(p)), q = qn(a.value), s = se(a.value, n.value), X = linspace(0.8, 0.995, 80);
      draw(f.plot, { height: 210, x: { domain: [0.8, 1], label: 'Confidence level', format: p0 }, y: { domain: [0.5, 3.4], label: 'VaR with 90% interval', format: n1 }, series: [band(X, p => qn(p) - 1.645 * se(p, n.value), p => qn(p) + 1.645 * se(p, n.value), C1), { type: 'line', data: X.map(p => [p, qn(p)]), color: C1, width: 3 }, { type: 'points', data: [[a.value, q]], color: C2, r: 7 }].flat() });
      f.out.innerHTML = `<span>VaR: <b>${n3(q)}</b></span><span>Standard error: <b>${n3(s)}</b></span><span>90% interval: <b>${n2(q - 1.645 * s)}</b> to <b>${n2(q + 1.645 * s)}</b></span>`;
      explain(f.calc, [
        ['Standard error of a quantile:', T`\frac{\sqrt{p(1-p)/n}}{f(q)} = \frac{\sqrt{${F(a.value, 3)}\cdot ${F(1 - a.value, 3)}/${F(n.value, 0)}}}{${F(phi(q), 4)}} = ${F(s, 4)}`],
        ['Far out in the tail the density is small and the error grows quickly. Four times as many observations halve it.', null],
      ]);
    }
    upd();
  }

  function vizQq(root) {
    const f = frame(root, 'Reading a QQ plot', 'Quantiles of a sample against those of the standard normal distribution.');
    let k = 'Heavy tails', sd = 3; ['Normal', 'Heavy tails', 'Light tails', 'Skewed'].forEach(n => button(f, n, () => { k = n; upd(); })); button(f, 'New sample', () => { sd++; upd(); });
    function upd() {
      const R = rng(sd), N = 300, X = Array.from({ length: N }, () => { const z = normal(R); if (k === 'Normal') return z; if (k === 'Heavy tails') { const c = Array.from({ length: 4 }, () => normal(R) ** 2).reduce((a, b) => a + b, 0); return z / Math.sqrt(c / 4); } if (k === 'Light tails') return (R() - 0.5) * 3.46; return (Math.exp(0.7 * z) - 1.278) / 0.95; }).sort((a, b) => a - b);
      draw(f.plot, { height: 260, x: { domain: [-3.2, 3.2], label: 'Quantiles of the standard normal distribution', format: n0 }, y: { domain: [-6, 6], label: 'Quantiles of the data', format: n0 }, series: [{ type: 'line', data: [[-3.2, -3.2], [3.2, 3.2]], color: MUTED, width: 2 }, { type: 'points', data: X.map((x, i) => [qn((i + 0.5) / N), x]).filter(z => Math.abs(z[1]) < 6), color: C1, r: 3 }] });
      f.out.innerHTML = `<span><b>${{ Normal: 'Straight line: the distribution fits', 'Heavy tails': 'Both ends turn away: steeper than the line, extremes larger than normal', 'Light tails': 'Both ends flatten: extremes smaller than normal', Skewed: 'Curved like a bow: right tail long, left tail short' }[k]}</b></span>`;
      explain(f.calc, [['Point number i of n: the i-th smallest value against', T`N^{-1}\!\left(\frac{i - 0.5}{n}\right)`], ['A linear pattern with a different slope and intercept still means the right family of distributions, just with a different mean and standard deviation: these can be read from the intercept and slope.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/estimating', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 1',
    title: 'Estimating Market Risk Measures',
    lead: 'From a column of profits and losses to a single number, and from there to the question how much this number can be trusted. This chapter puts the tools for estimating VaR and expected shortfall in order: count, fit a curve, average, and always state the error.',
    tex: T`ES_\alpha = \frac{1}{1-\alpha}\int_\alpha^1 \htmlClass{c-beta}{VaR_p}\,dp\qquad SE = \frac{\sqrt{p(1-p)/n}}{\htmlClass{c-prem}{f(q)}}`,
    legend: [['c-beta', 'all quantiles beyond the confidence level'], ['c-prem', 'density at the quantile: small in the tail']],
    story: [
      ['em-hs', '<path d="M10 54 H110" stroke="currentColor" stroke-width="4"/><rect x="16" y="44" width="12" height="10" fill="currentColor"/><rect x="32" y="28" width="12" height="26" fill="currentColor"/><rect x="48" y="12" width="12" height="42" fill="currentColor"/><rect x="64" y="26" width="12" height="28" fill="currentColor"/><rect x="80" y="42" width="12" height="12" fill="var(--hero-accent)"/><rect x="96" y="49" width="12" height="5" fill="var(--hero-accent)"/>', 'Historical simulation', 'Counting'],
      ['em-par', '<path d="M10 54 C36 54 40 10 60 10 C80 10 84 54 110 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M86 8 V54" stroke="var(--hero-accent)" stroke-width="5"/>', 'Parametric VaR', 'Fitting a curve'],
      ['em-es', '<path d="M14 54 V44 M32 54 V38 M50 54 V30 M68 54 V20 M86 54 V10 M104 54 V6" stroke="currentColor" stroke-width="7"/><path d="M58 34 H112" stroke="var(--hero-accent)" stroke-width="4"/>', 'Expected shortfall', 'Averages of VaRs'],
      ['em-se', '<path d="M12 52 L96 14" stroke="currentColor" stroke-width="4"/><path d="M12 56 C50 40 74 30 104 32 M12 48 C46 32 72 12 100 2" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Precision', 'Estimates have errors'],
    ],
    secs: [
      ['em-theory', '0. Theory', 'An estimate, not a fact', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>P/L and L/P</b><p>Profit positive, or loss positive. Here losses are positive.</p></div>
<div><b>Arithmetic return</b><p>Profit divided by the initial value.</p></div>
<div><b>Geometric return</b><p>Logarithm of the ratio of values; can be added over time.</p></div>
<div><b>Quantile</b><p>Value that is not exceeded with a given probability.</p></div>
<div><b>Non-parametric</b><p>Data speak for themselves.</p></div>
<div><b>Parametric</b><p>A distribution is assumed.</p></div>
<div><b>Coherent measure</b><p>Weighted average of quantiles, with weights that do not fall for greater losses.</p></div>
<div><b>Standard error</b><p>Typical deviation of an estimate from the truth.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Kevin Dowd, a British economist, collected the methods in 2002 in a book with program code for each, which made them widely known. Plotting quantiles against quantiles goes back to Martin Wilk and Ram Gnanadesikan of Bell Laboratories in 1968. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: everything is built from quantiles</h3>
<p>Whoever can estimate a VaR for each confidence level can calculate every coherent risk measure as a weighted average of them. The change from VaR to ES therefore costs a few lines of code.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Observations are independent and come from the same distribution.</b> Volatility clusters contradict this; remedies follow in <a href="#/frm2mr/nonparametric">Non-parametric approaches</a>.</p>
<p><b>2. Reinvestment:</b> geometric returns assume continuous reinvestment, arithmetic ones that interim payments earn nothing.</p>
<p><b>3. The past is representative.</b> No method can count what has never happened.</p>
</div>
<p>Introduction to VaR, ES and coherence: <a href="#/frm1vrm/measures">Measures of financial risk</a> and <a href="#/frm1vrm/var">Calculating VaR</a>.</p>`],
      ['em-hs', '1. Historical simulation', 'Counting', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Position of the VaR</span>$$(1-\alpha)\,n + 1\ \text{th largest loss}$$</div></div>
<viz vizHs>
<p>Convention: the VaR is the largest loss that no longer belongs to the tail. Some take the last one within the tail or the average of both; with many observations the difference is slight.</p>`],
      ['em-par', '2. Parametric VaR', 'Fitting a curve', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Normal P/L</span>$$VaR = -\mu + \sigma z_\alpha$$</div><div class="fcard"><span class="flabel">Normal arithmetic returns</span>$$VaR = P_{t-1}(-\mu_r + \sigma_r z_\alpha)$$</div><div class="fcard"><span class="flabel">Lognormal</span>$$VaR = P_{t-1}\left(1 - e^{\mu_R - \sigma_R z_\alpha}\right)$$</div></div>
<viz vizPar>
<viz vizQq>
<p>Uses of a QQ plot: checking a candidate distribution, estimating parameters roughly, recognising outliers, judging the tails.</p>`],
      ['em-es', '3. Expected shortfall', 'Averages of VaRs', T`
<viz vizEs>
<table class="t"><thead><tr><th>Measure</th><th>Weights of the quantiles</th></tr></thead><tbody>
<tr><td>VaR</td><td>all weight on one point; zero beyond: not coherent</td></tr>
<tr><td>ES</td><td>equal beyond the confidence level, zero below</td></tr>
<tr><td>Spectral, exponential</td><td>rises continuously towards larger losses, depending on risk aversion</td></tr>
</tbody></table>`],
      ['em-se', '4. Precision', 'Estimates have errors', T`
<viz vizSe>
<ul>
<li>The standard error falls with the root of the number of observations.</li>
<li>It rises the further one goes into the tail.</li>
<li>ES is less precise than VaR for heavy tails, because single huge losses dominate the average; for near-normal tails both are similar.</li>
<li>Coherent measures in general: standard errors by bootstrapping or simulation.</li>
</ul>`],
      ['em-prac', 'In practice', 'A risk report that states its error', T`
<ol class="steps">
<li><b>Create P/L data</b><span class="who">risk control</span><p>Today’s positions with the price changes of 500 days.</p></li>
<li><b>Look at the picture</b><span class="who">analyst</span><p>Histogram and QQ plot: tails heavier than normal.</p></li>
<li><b>Three estimates</b><span class="who">analyst</span><p>Historical, normal, t distribution: 99% VaR 8.9, 7.1, 8.6 million.</p></li>
<li><b>Calculate the error</b><span class="who">analyst</span><p>Bootstrap: 90% interval 7.8 to 10.6.</p></li>
<li><b>Choose the measure</b><span class="who">risk manager</span><p>Internally ES 97.5%, for backtesting VaR.</p></li>
<li><b>Report</b><span class="who">risk manager</span><p>“About 9 million, probably between 8 and 11.”</p></li>
<li><b>Prevent false precision</b><span class="who">risk manager</span><p>No limits with four digits.</p></li>
<li><b>Backtest</b><span class="who">validation</span><p>Daily comparison with results.</p></li>
</ol>`],
    ],
    viz: { vizHs, vizPar, vizQq, vizEs, vizSe },
    qa: [
      ['Describe the estimation of VaR and ES by historical simulation.', 'One revalues the current portfolio with historical price changes and sorts the resulting losses. With n observations and confidence level α, the largest (1 − α)n losses form the tail. VaR is the next largest loss, and ES the average of the losses in the tail. No distribution needs to be assumed, but the result depends entirely on the period chosen.', ['sort losses', '(1 − α)n + 1', 'average of the tail']],
      ['Compare normal and lognormal VaR.', 'Normal VaR assumes arithmetic returns or P/L to be normally distributed and grows without limit with volatility, so that it may exceed the investment. Lognormal VaR assumes normally distributed geometric returns; the loss is limited to the investment. For short horizons and low volatility the two are almost equal, for long horizons they differ considerably.', ['arithmetic / geometric', 'limited loss', 'equal in the short run']],
      ['How can any coherent risk measure be estimated?', 'It is a weighted average of the quantiles of the loss distribution, with weights that do not decrease for greater losses. One divides the distribution into many slices of equal probability, estimates the VaR at each, multiplies by the weight and averages. The number of slices is doubled until the result hardly changes.', ['weighted average of VaRs', 'slices', 'doubling']],
      ['What determines the standard error of a quantile estimate?', 'It equals the root of p(1 − p)/n divided by the density at the quantile. It falls with the number of observations and increases in the tail, because the density becomes small there. Estimates of extreme quantiles are therefore the least certain, precisely where risk managers are most interested.', ['√(p(1−p)/n)/f(q)', 'n larger: smaller', 'tail: larger']],
      ['How is a QQ plot interpreted?', 'It shows the sorted data against the corresponding quantiles of a reference distribution. If the points lie on a straight line, the distribution fits up to location and scale. If the ends are steeper than the middle, the data have heavier tails; if flatter, lighter ones. A curvature in one direction indicates skewness, and single points far from the line are outliers.', ['straight = fits', 'steep ends = heavy tails', 'bow = skewed']],
    ],
    probs: [
      ['Position in the ranking (2 points)', '800 losses. Which one is the 99% VaR, which the 97.5% VaR? Which losses enter the 97.5% ES?', [
        ['99%', T`$$0.01\cdot 800 + 1 = 9\text{th largest}$$`],
        ['97.5%', '21st largest; ES: average of the 20 largest.']]],
      ['VaR and ES by hand (3 points)', '100 observations; the largest losses (million): 9.2, 7.5, 6.1, 5.8, 5.4, 5.1, 4.9. 95% VaR and ES?', [
        ['VaR', '6th largest: 5.1'],
        ['ES', T`$$\frac{9.2 + 7.5 + 6.1 + 5.8 + 5.4}{5} = 6.8$$`]]],
      ['Normal P/L (2 points)', 'Yearly P/L: mean 12, standard deviation 24 (million). 95% and 99% VaR?', [
        ['95%', T`$$-12 + 24\cdot 1.645 = 27.5$$`],
        ['99%', T`$$-12 + 24\cdot 2.326 = 43.8$$`]]],
      ['Normal and lognormal (4 points)', 'Portfolio 100, yearly mean 8%, volatility 30%. 95% VaR for one year, both ways? And for ten days (of 250)?', [
        ['Year, normal', T`$$100(-0.08 + 0.4935) = 41.3$$`],
        ['Year, lognormal', T`$$100(1 - e^{0.08 - 0.4935}) = 33.9$$`],
        ['Ten days', T`$$9.55;\quad 9.11$$`]]],
      ['Standard error (3 points)', '99% VaR of standard normal losses (2.326; density there 0.0267) from 500 observations. Standard error, 90% interval?', [
        ['Error', T`$$\frac{\sqrt{0.99\cdot 0.01/500}}{0.0267} = 0.1667$$`],
        ['Interval', T`$$2.326 \pm 1.645\cdot 0.1667 = 2.05\ \text{to}\ 2.60$$`]]],
    ],
    vignette: '<p><b>Case.</b> Alba Bank has 250 daily losses of its trading portfolio (million). The ten largest are 14.0, 11.5, 9.8, 9.1, 8.6, 8.2, 7.9, 7.7, 7.4 and 7.2. Mean daily profit is 0.3 and standard deviation 3.5. The QQ plot against the normal distribution shows ends that are steeper than the middle. Management wants a report with the 98% VaR and the corresponding ES.</p>',
    mcq: [
      ['Case: the historical 98% VaR is:', ['8.2', '8.6', '9.1', '14.0'], 0, 'The tail contains 5 observations, so the VaR is the 6th largest. 8.6 is still inside the tail.'],
      ['Case: the 98% ES is:', ['10.6', '8.2', '9.1', '14.0'], 0, '(14.0 + 11.5 + 9.8 + 9.1 + 8.6) / 5 = 10.6. The figure 8.2 is the VaR.'],
      ['Case: the normal 98% VaR (z = 2.054) is:', ['6.9', '7.2', '7.5', '8.2'], 0, '−0.3 + 3.5 · 2.054 = 6.89. Mean profit reduces the loss; adding it would give 7.5.'],
      ['Case: the QQ plot suggests that:', ['the normal VaR underestimates losses', 'the normal VaR is too high', 'the data are normally distributed', 'returns are lighter tailed than normal'], 0, 'Steep ends mean heavy tails. This agrees with the historical VaR being higher than the normal one.'],
      ['Lognormal VaR compared with normal VaR for long horizons:', ['is lower and never exceeds the investment', 'is higher', 'is always equal', 'can be larger than the investment'], 0, 'Because prices cannot fall below zero, the loss is limited.'],
      ['Which data can be added over several periods?', ['geometric returns', 'arithmetic returns', 'both', 'neither'], 0, 'Logarithms turn products into sums. With arithmetic returns +50% and −50% do not give zero.'],
      ['Four times as many observations change the standard error of the VaR to:', ['half', 'a quarter', 'twice', 'it stays unchanged'], 0, 'It falls with the square root of n.'],
      ['Raising the confidence level of a VaR estimate from 95% to 99.5%, same data:', ['makes the estimate less precise', 'makes it more precise', 'does not affect precision', 'makes the density larger'], 0, 'Few observations and low density in the far tail increase the standard error.'],
      ['VaR as a weighted average of quantiles has:', ['all its weight on a single quantile', 'equal weights in the tail', 'rising weights', 'no weight in the tail and equal weights elsewhere'], 0, 'Larger losses receive weight zero. This is why VaR violates the condition for coherence.'],
      ['ES estimated by averaging tail VaRs with few slices is:', ['slightly too low', 'much too high', 'exact', 'equal to VaR'], 0, 'The most extreme piece of the tail is missing. With more slices the figure approaches the true value from below.'],
      ['The points of a QQ plot form a straight line with slope 2 against the standard normal. The data are:', ['normal with standard deviation 2', 'heavy-tailed', 'skewed', 'uniformly distributed'], 0, 'Linearity shows the right family. Slope gives the scale and the intercept the mean.'],
      ['Compared with VaR, the ES estimator is much less precise if:', ['the distribution has very heavy tails', 'losses are normal', 'n is large', 'the mean is zero'], 0, 'Then the average depends on a few huge losses, which may or may not occur in the sample.'],
    ],
    sum: {
      formulas: [['normal', T`$P(-\mu+\sigma z_\alpha)$`, ''], ['lognormal', T`$P(1-e^{\mu-\sigma z_\alpha})$`, ''], ['ES, normal', T`$-\mu+\sigma\tfrac{\varphi(z_\alpha)}{1-\alpha}$`, ''], ['error', T`$\tfrac{\sqrt{p(1-p)/n}}{f(q)}$`, 'quantile']],
      mistakes: [['VaR = last loss in the tail.', 'The first one outside, by the convention used here.'], ['Adding the mean.', 'An expected profit reduces VaR.'], ['Arithmetic returns added over time.', 'Only geometric ones.'], ['Report without an error.', 'State the interval.']],
      terms: [['spectral measure', 'weighted average of quantiles'], ['outlier', 'observation far from the rest'], ['L/P', 'loss positive'], ['bootstrap', 'drawing repeatedly from the sample'], ['halving error', 'change when slices are doubled']],
      goals: [['VaR by historical simulation', '<a href="#em-hs">Part 1</a>, T1, P1, P2'], ['Parametric VaR, QQ plot', '<a href="#em-par">Part 2</a>, T2, T5, P3, P4'], ['ES, coherent measures', '<a href="#em-es">Part 3</a>, T3'], ['Standard errors', '<a href="#em-se">Part 4</a>, T4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/greeks">Option Sensitivity Measures: The Greeks</a>. Next: <a href="#/frm2mr/nonparametric">Non-Parametric Approaches</a>.',
    },
    defs: { V: ['Value at risk', 'Loss that is not exceeded with probability α.'], E: ['Expected shortfall', ''], al: ['Confidence level', ''], n: ['Number of observations', ''], mu: ['Mean of profit or return', ''], s: ['Standard deviation', ''], z: ['Quantile of the standard normal distribution', '95%: 1.645; 99%: 2.326.'], P: ['Value of the portfolio at the beginning', ''], p: ['Probability level', ''], q: ['Quantile', ''], SE: ['Standard error', ''] },
    symbols: [[T`VaR`, 'V'], [T`VaR_p`, 'V'], [T`ES_\alpha`, 'E'], [T`z_\alpha`, 'z'], [T`P_{t-1}`, 'P'], ['SE', 'SE'], ['f(q)', 'q'], [T`\mu`, 'mu'], [T`\sigma`, 's']],
    terms: [['t distribution', 'Similar to the normal distribution with heavier tails.'], ['volatility clusters', 'Calm and turbulent periods follow each other in groups.'], ['bootstrapping', 'Drawing new samples from existing data.']],
  });
})();
