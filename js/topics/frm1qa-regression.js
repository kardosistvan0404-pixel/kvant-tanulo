/* FRM Part I · Quantitative Analysis · Linear Regression
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizOls(root) {
    const f = frame(root, 'Fit a line by hand', '30 months: excess return of the market (x) and of a share (y). Try to beat the least squares line.');
    const a = slider(f.ctr, { label: 'Your intercept', min: -0.04, max: 0.04, step: 0.002, value: 0.02, format: h1 }, upd);
    const b = slider(f.ctr, { label: 'Your slope', min: -0.5, max: 2.5, step: 0.05, value: 0.6, format: n2 }, upd);
    let show = false; button(f, 'Show or hide the best line', () => { show = !show; upd(); });
    const R = rng(9), D = Array.from({ length: 30 }, () => { const x = 0.045 * normal(R); return [x, 0.002 + 1.2 * x + 0.03 * normal(R)]; }), m = mols(D.map(d => [d[0]]), D.map(d => d[1]));
    function upd() {
      const sse = D.reduce((u, [x, y]) => u + (y - a.value - b.value * x) ** 2, 0), L = (p, q) => [[-0.13, p - 0.13 * q], [0.13, p + 0.13 * q]].map(([x, y]) => Math.abs(y) > 0.2 ? [(0.2 * Math.sign(y) - p) / q, 0.2 * Math.sign(y)] : [x, y]);
      draw(f.plot, { height: 260, x: { domain: [-0.13, 0.13], label: 'Market', format: p0 }, y: { domain: [-0.2, 0.2], label: 'Share', format: p0 }, legend: [{ label: 'your line', color: C2 }].concat(show ? [{ label: 'least squares', color: C4 }] : []), series: D.map(([x, y]) => ({ type: 'line', data: [[x, y], [x, Math.max(-0.2, Math.min(0.2, a.value + b.value * x))]], color: MUTED, width: 1 })).concat([{ type: 'points', data: D, color: C1, r: 3.6 }, { type: 'line', data: L(a.value, b.value), color: C2, width: 3 }], show ? [{ type: 'line', data: L(m.b[0], m.b[1]), color: C4, width: 2.4, dash: true }] : []) });
      f.out.innerHTML = `<span>Your sum of squares: <b>${n1(1e4 * sse)}</b></span><span>Minimum: <b>${n1(1e4 * m.sse)}</b> (in units of 0.0001)</span>${show ? `<span>Best line: α = <b>${h1(m.b[0])}</b>, β = <b>${n2(m.b[1])}</b></span>` : ''}`;
      const mx = mean(D.map(d => d[0])), my = mean(D.map(d => d[1])), cv = mean(D.map(d => (d[0] - mx) * (d[1] - my))), vx = mean(D.map(d => (d[0] - mx) ** 2));
      explain(f.calc, [
        ['Slope: covariance over variance:', T`\hat\beta = \frac{${F(1e4 * cv, 2)}}{${F(1e4 * vx, 2)}} = ${F(m.b[1], 2)}`],
        ['Intercept: the line passes through the two means:', T`\hat\alpha = ${P(my, 2)} - ${F(m.b[1], 2)}\cdot ${PP(mx, 2)} = ${P(m.b[0], 2)}`],
      ]);
    }
    upd();
  }

  function vizInf(root) {
    const f = frame(root, 'How precise is the slope?', 'Sampling distribution of the estimated slope. True slope 1.2.');
    const n = slider(f.ctr, { label: 'Observations n', min: 12, max: 240, step: 12, value: 60, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Scatter of the residual', min: 0.01, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Volatility of x', min: 0.01, max: 0.1, step: 0.005, value: 0.045, format: p1 }, upd);
    function upd() {
      const se = s.value / (x.value * Math.sqrt(n.value)), lo = Math.max(-3, 1.2 - 4 * Math.max(se, 0.1)), hi = Math.min(5.4, 1.2 + 4 * Math.max(se, 0.1)), X = linspace(lo, hi, 120), t = 1.2 / se;
      draw(f.plot, { height: 200, x: { domain: [lo, hi], label: 'Estimated slope', format: n1 }, y: { domain: [0, normPdf(0) / se * 1.05], label: 'Density', format: n1 }, legend: [{ label: '95% range', color: C2 }], series: [{ type: 'area', data: linspace(Math.max(lo, 1.2 - 1.96 * se), Math.min(hi, 1.2 + 1.96 * se), 60).map(v => [v, normPdf((v - 1.2) / se) / se]), color: C2 }, { type: 'line', data: X.map(v => [v, normPdf((v - 1.2) / se) / se]), color: C1, width: 3 }, { type: 'vline', value: 1.2, color: C4 }] });
      f.out.innerHTML = `<span>Standard error: <b>${n2(se)}</b></span><span>95% range: <b>${n2(1.2 - 1.96 * se)}</b> to <b>${n2(1.2 + 1.96 * se)}</b></span><span>t for H₀: β = 0: <b>${n1(t)}</b></span>`;
      explain(f.calc, [
        ['Standard error of the slope:', T`\frac{\hat s}{\hat\sigma_X\sqrt{n}} = \frac{${F(s.value, 3)}}{${F(x.value, 3)}\cdot\sqrt{${n.value}}} = ${F(se, 3)}`],
        ['The slope is estimated precisely if there are many data, little noise, and widely scattered x values. A market that hardly moves teaches nothing about beta.', null],
      ]);
    }
    upd();
  }

  function vizTable(root) {
    const f = frame(root, 'Reading regression output', 'Hedge fund return on index return, 48 months. Choose the hypothesis for the slope.');
    const b = slider(f.ctr, { label: 'Estimated slope', min: -0.5, max: 1.5, step: 0.05, value: 0.35, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Standard error', min: 0.02, max: 0.5, step: 0.01, value: 0.12, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'H₀: slope equals', min: 0, max: 1, step: 0.1, value: 0, format: n1 }, upd);
    function upd() {
      const t = (b.value - h.value) / s.value, c = tInv(0.975, 46), p = 2 * (1 - tCdf(Math.abs(t), 46)), lo = b.value - c * s.value, hi = b.value + c * s.value;
      draw(f.plot, { height: 130, x: { domain: [-1.6, 2.6], label: 'Slope', format: n1 }, y: { domain: [0, 2], label: '', format: () => '' }, series: [{ type: 'line', data: [[Math.max(-1.6, lo), 1], [Math.min(2.6, hi), 1]], color: C1, width: 6 }, { type: 'points', data: [[b.value, 1]], color: C2, r: 7 }, { type: 'vline', value: h.value, color: C4 }] });
      f.out.innerHTML = `<span>t = <b>${n2(t)}</b> (critical ±${n2(c)})</span><span>p = <b>${p < 0.0005 ? 'below 0.1%' : p1(p)}</b></span><span>95% interval: <b>${n2(lo)}</b> to <b>${n2(hi)}</b></span><span><b>${Math.abs(t) > c ? 'Rejected' : 'Not rejected'}</b></span>`;
      explain(f.calc, [
        ['t-statistic:', T`\frac{${F(b.value, 2)} - ${F(h.value, 1)}}{${F(s.value, 2)}} = ${F(t, 2)}`],
        ['Interval:', T`${F(b.value, 2)} \pm ${F(c, 2)}\cdot ${F(s.value, 2)}`],
        ['The software always reports t and p for H₀: slope = 0. For “is beta one?” you have to calculate yourself.', null],
      ]);
    }
    upd();
  }

  function vizR2(root) {
    const f = frame(root, 'What R² says about hedging', 'Futures position against a share portfolio. Volatility of the portfolio 18% a year.');
    const r = slider(f.ctr, { label: 'Correlation with the futures', min: 0, max: 1, step: 0.01, value: 0.9, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the futures', min: 0.08, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const X = linspace(0, 1, 80), b = r.value * 0.18 / v.value, res = 0.18 * Math.sqrt(1 - r.value ** 2);
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Correlation', format: n1 }, y: { domain: [0, 1.02], label: 'Share', format: p0 }, legend: [{ label: 'R² (variance removed)', color: C1 }, { label: 'volatility removed', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, x * x]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, 1 - Math.sqrt(1 - x * x)]), color: C4, width: 3 }, { type: 'points', data: [[r.value, r.value ** 2]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Slope = hedge ratio: <b>${n2(b)}</b></span><span>R² = <b>${p0(r.value ** 2)}</b></span><span>Remaining volatility: <b>${p1(res)}</b></span>`;
      explain(f.calc, [
        ['Slope from the correlation:', T`\hat\beta = \rho\,\frac{\sigma_Y}{\sigma_X} = ${F(r.value, 2)}\cdot\frac{18}{${F(100 * v.value, 0)}} = ${F(b, 2)}`],
        ['With one explanatory variable:', T`R^2 = \rho^2 = ${P(r.value ** 2, 0)}`],
        ['Residual volatility:', T`18\%\cdot\sqrt{1 - ${F(r.value ** 2, 3)}} = ${P(res, 1)}`],
        ['Even with a correlation of 0.9 a good 40% of the volatility remains.', null],
      ]);
    }
    upd();
  }

  function vizBreak(root) {
    const f = frame(root, 'Breaking an assumption', 'True slope 1. What does OLS estimate on average in 500 samples of 60 observations?');
    let mode = 0; const N = ['All assumptions hold', 'Survivors only (y above a limit)', 'x measured with error', 'Outliers in x'];
    N.forEach((n, i) => button(f, n, () => { mode = i; upd(); }));
    const s = slider(f.ctr, { label: 'Severity', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const R = rng(77), B = []; let last = [];
      for (let k = 0; k < 500; k++) { const D = []; let g = 0; while (D.length < 60 && g++ < 2000) { const x = normal(R), y = x + normal(R); if (mode === 1 && y < s.value - 1.5) continue; D.push([mode === 2 ? x + s.value * normal(R) * 0.7 : x, y]); } if (mode === 3 && s.value > 0) D[0] = [6 * s.value / 2 + 1, -2 * s.value]; B.push(mols(D.map(d => [d[0]]), D.map(d => d[1])).b[1]); last = D; }
      const m = mean(B), b = mols(last.map(d => [d[0]]), last.map(d => d[1])).b;
      draw(f.plot, { height: 240, x: { domain: [-5, 8], label: 'x', format: n0 }, y: { domain: [-6, 9], label: 'y', format: n0 }, legend: [{ label: 'true line', color: MUTED }, { label: 'estimated in this sample', color: C2 }], series: [{ type: 'points', data: last, color: C1, r: 3 }, { type: 'line', data: [[-5, -5], [8, 8]], color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: [[-5, b[0] - 5 * b[1]], [8, b[0] + 8 * b[1]]], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>${N[mode]}</span><span>Average estimated slope: <b>${n2(m)}</b> (true: 1.00)</span>`;
      explain(f.calc, [
        ['Reason:', null], [['The estimator is unbiased: on average exactly right, only scattered.', 'Observations with a low y are missing. For low x only the lucky ones remain, so the line becomes too flat: E[ε | x] is no longer zero. This happens in fund databases without failed funds.', 'Noise in x dilutes the relationship; the slope is pulled towards zero (attenuation).', 'A single point far from the others in x has great leverage and drags the line towards it, because its error counts squared.'][mode], null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/regression', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 7',
    title: 'Linear Regression',
    lead: 'The straight line through a cloud of points is the most frequently used tool in finance: it delivers the beta of a share, the hedge ratio of a futures contract and the alpha of a fund. This chapter shows how it is calculated, when it may be trusted, and how its output is read.',
    tex: T`Y = \alpha + \htmlClass{c-beta}{\beta}X + \htmlClass{c-prem}{\epsilon}`,
    legend: [['c-beta', 'reaction to X'], ['c-prem', 'everything else']],
    story: [
      ['rg-ols', '<path d="M10 54 L110 10" stroke="var(--hero-accent)" stroke-width="5"/><g fill="currentColor"><circle cx="24" cy="38" r="4"/><circle cx="40" cy="48" r="4"/><circle cx="56" cy="26" r="4"/><circle cx="72" cy="34" r="4"/><circle cx="90" cy="12" r="4"/></g><path d="M24 38 V48 M40 48 V41 M56 26 V34 M72 34 V27" stroke="currentColor" stroke-width="2"/>', 'OLS', 'Smallest squares'],
      ['rg-ass', '<rect x="16" y="40" width="88" height="8" fill="currentColor"/><path d="M28 48 V58 M60 48 V58 M92 48 V58" stroke="currentColor" stroke-width="5"/><path d="M34 38 L60 10 L86 38 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Assumptions', 'What carries the house'],
      ['rg-inf', '<path d="M14 32 H106 M14 22 V42 M106 22 V42" stroke="currentColor" stroke-width="5"/><circle cx="64" cy="32" r="8" fill="var(--hero-accent)"/>', 'Inference', 'Zero or not zero?'],
      ['rg-fit', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M60 32 V8 A24 24 0 1 1 38 42 Z" fill="var(--hero-accent)" opacity=".8"/>', 'Goodness of fit', 'How much is explained'],
    ],
    secs: [
      ['rg-theory', '0. Theory', 'A line through the cloud', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dependent variable Y</b><p>What we want to explain.</p></div>
<div><b>Explanatory variable X</b><p>What we explain it with.</p></div>
<div><b>Slope β</b><p>Expected change in Y if X is one unit higher.</p></div>
<div><b>Intercept α</b><p>Expected Y at X = 0.</p></div>
<div><b>Shock ε</b><p>Everything the model does not contain; unobservable.</p></div>
<div><b>Residual</b><p>Observable estimate of the shock: actual minus fitted.</p></div>
<div><b>Dummy</b><p>Variable with the values 0 and 1.</p></div>
<div><b>OLS</b><p>Ordinary least squares.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Adrien-Marie Legendre published the method of least squares in 1805; Carl Friedrich Gauss claimed to have used it since 1795, and the two quarrelled. The word “regression” comes from Francis Galton: children of very tall parents were tall, but less so, they “regressed” towards the average. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: an average that moves with X</h3>
<p>The line estimates the conditional mean $E[Y\mid X]$. Regression is thus nothing but averaging, with one average for each value of X. What “linear” requires is only linearity in the <b>coefficients</b>: $Y = \alpha + \beta X^2 + \epsilon$ is a linear regression, $Y = \alpha X^{\beta} + \epsilon$ is not. A product can often be made linear by taking logarithms.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. $E[\epsilon\mid X] = 0$.</b> The shocks have nothing to do with X. The most important assumption; if it fails, the slope is wrong, even with infinitely many data.</p>
<p><b>2. i.i.d. observations.</b> With time series often violated; then the standard errors have to be adjusted.</p>
<p><b>3. X varies.</b> Without variation there is no slope.</p>
<p><b>4. Constant variance of the shocks (homoskedasticity).</b> Needed for the simple standard error formula, not for unbiasedness.</p>
<p><b>5. No extreme outliers.</b> Squares give a single point enormous power.</p>
</div>`],
      ['rg-ols', '1. OLS', 'Smallest squares', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Slope</span>$$\hat\beta = \frac{\sum(X_i-\bar X)(Y_i-\bar Y)}{\sum(X_i-\bar X)^2} = \hat\rho\,\frac{\hat\sigma_Y}{\hat\sigma_X}$$</div><div class="fcard"><span class="flabel">Intercept</span>$$\hat\alpha = \bar Y - \hat\beta\bar X$$</div></div>
<viz vizOls>
<table class="t"><thead><tr><th>Application</th><th>Y</th><th>X</th><th>What β means</th></tr></thead><tbody>
<tr><td>Risk of a share</td><td>excess return of the share</td><td>excess return of the market</td><td>beta</td></tr>
<tr><td>Hedging</td><td>price change of the position</td><td>price change of the futures</td><td>hedge ratio</td></tr>
<tr><td>Fund evaluation</td><td>excess return of the fund</td><td>benchmark</td><td>exposure; the intercept is the alpha</td></tr>
<tr><td>Group comparison</td><td>loss rate</td><td>dummy</td><td>difference between two means</td></tr>
</tbody></table>`],
      ['rg-ass', '2. Assumptions', 'What carries the house', T`
<viz vizBreak>
<p>Typical ways of violating the main assumption in finance: <b>survivorship bias</b> (failed funds are missing), <b>omitted variables</b> that move with X, <b>simultaneity</b> (price and quantity determine one another), and <b>measurement error</b> in X.</p>`],
      ['rg-inf', '3. Inference', 'Zero or not zero?', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Variance of the residuals</span>$$s^2 = \frac{1}{n-2}\sum\hat\epsilon_i^2$$</div><div class="fcard"><span class="flabel">Standard error of the slope</span>$$\text{s.e.}(\hat\beta) = \frac{s}{\hat\sigma_X\sqrt{n}}$$</div><div class="fcard"><span class="flabel">t-test</span>$$t = \frac{\hat\beta - \beta_0}{\text{s.e.}(\hat\beta)}$$</div><div class="fcard"><span class="flabel">Interval</span>$$\hat\beta \pm C_t\cdot\text{s.e.}(\hat\beta)$$</div></div>
<viz vizInf>
<viz vizTable>`],
      ['rg-fit', '4. Goodness of fit', 'How much is explained', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Decomposition</span>$$TSS = ESS + RSS$$</div><div class="fcard"><span class="flabel">R²</span>$$R^2 = \frac{ESS}{TSS} = 1 - \frac{RSS}{TSS}$$</div></div>
<p>TSS: total variation of Y; ESS: explained; RSS: residual. With one explanatory variable R² is the squared correlation. A high R² does not prove that the model is right; a low one does not mean that β is useless. Further details and exercises: <a href="#/cfa1/regression">Simple Linear Regression</a>.</p>
<viz vizR2>`],
      ['rg-prac', 'In practice', 'Estimating the beta of a share', T`
<ol class="steps">
<li><b>Choose data</b><span class="who">analyst</span><p>Often 60 monthly or 104 weekly returns, minus the risk-free rate.</p></li>
<li><b>Choose the index</b><span class="who">analyst</span><p>Broad, in the same currency.</p></li>
<li><b>Scatter plot</b><span class="who">analyst</span><p>Curves, groups, outliers?</p></li>
<li><b>Regression</b><span class="who">analyst</span><p>Slope, intercept, standard errors, R².</p></li>
<li><b>Read the error first</b><span class="who">analyst</span><p>Beta 1.2 with a standard error of 0.17: anything between 0.9 and 1.5 fits.</p></li>
<li><b>Look at the residuals</b><span class="who">quant</span><p>Constant scatter? No pattern over time?</p></li>
<li><b>Check stability</b><span class="who">quant</span><p>Two halves separately: did the company change its debt or its business?</p></li>
<li><b>Use</b><span class="who">portfolio manager</span><p>Often shrunk: two thirds estimate, one third 1.0.</p></li>
</ol>`],
    ],
    viz: { vizOls, vizBreak, vizInf, vizTable, vizR2 },
    qa: [
      ['Which models can be estimated with linear regression, and how can a non-linear relationship be made linear?', 'The model must be linear in the unknown coefficients, the shock must be additive, and the explanatory variables must be observable. X itself may be transformed, for example squared or as a logarithm. Y = αX^β·ε becomes linear by taking logarithms: ln Y = ln α + β ln X + ln ε. If the shock is added to a power function, this does not work.', ['linear in coefficients', 'additive shock', 'logarithm']],
      ['List the assumptions of OLS and state what fails if they are violated.', 'Shocks have a conditional mean of zero: otherwise the slope is biased and inconsistent. Observations are i.i.d.: otherwise the standard errors are wrong. X has positive variance: otherwise no estimate. Constant variance of the shocks: otherwise the simple standard errors are wrong and OLS is not the best linear estimator. No extreme outliers: otherwise single points dominate.', ['zero conditional mean', 'i.i.d., variance of X', 'homoskedastic, outliers']],
      ['On what does the precision of the estimated slope depend?', 'The standard error equals the residual standard deviation divided by the standard deviation of X and the root of n. The slope is therefore more precise with little noise, with widely spread X values and with many observations. That is why beta is estimated better in lively markets than in calm ones.', ['noise', 'spread of X', 'root of n']],
      ['How are t-statistic, p-value and confidence interval of a coefficient connected?', 'The t-statistic is the distance of the estimate from the hypothesised value in standard errors. The p-value is the probability of a distance at least this large if the hypothesis is true. The confidence interval contains all values with an absolute t below the critical value. So |t| above the critical value, p below α, and a value outside the interval are the same statement.', ['distance in standard errors', 'probability', 'equivalence']],
      ['What does R² mean, and why must it not be overrated?', 'It is the share of the variation of Y explained by the model, with one variable the squared correlation. A model with a violated main assumption can have a high R², for instance if two series only share a trend. Conversely a small R² with daily returns is normal, although the exposure may be estimated precisely. R² neither proves causality nor forecasting ability.', ['explained share', 'high but wrong', 'low but useful']],
    ],
    probs: [
      ['Estimate (4 points)', 'x̄ = 1%, ȳ = 1.5%, σ_X = 4.5%, σ_Y = 8%, ρ = 0.675, n = 60. β, α, R², standard error of β (use the residual standard deviation 5.95%)?', [
        ['Slope', T`$$0.675\cdot 8/4.5 = 1.20$$`],
        ['Intercept', T`$$1.5 - 1.2\cdot 1 = 0.3\%$$`],
        ['R²', T`$$0.675^2 = 45.6\%$$`],
        ['Standard error', T`$$\frac{5.95}{4.5\sqrt{60}} = 0.171$$`]]],
      ['Test (3 points)', 'Continuation: test H₀: β = 0 and H₀: β = 1 at 5% (critical value 2.00). 95% interval?', [
        ['Zero', T`$$1.2/0.171 = 7.0:\ \text{rejected}$$`],
        ['One', T`$$0.2/0.171 = 1.17:\ \text{not rejected}$$`],
        ['Interval', T`$$1.2 \pm 0.34 = [0.86;\ 1.54]$$`]]],
      ['Sums of squares (2 points)', 'TSS = 500, RSS = 180, n = 32. R², s², |correlation|?', [
        ['R²', T`$$320/500 = 64\%,\quad |\rho| = 0.8$$`],
        ['s²', T`$$180/30 = 6$$`]]],
      ['Hedge (2 points)', 'σ of the portfolio 18%, of the futures 15%, ρ = 0.9. Hedge ratio and remaining volatility?', [
        ['Ratio', T`$$0.9\cdot 18/15 = 1.08$$`],
        ['Rest', T`$$18\sqrt{1 - 0.81} = 7.8\%$$`]]],
      ['Dummy (2 points)', 'Loss rate = 2.1% + 1.4%·D, D = 1 for loans without collateral. Average with and without collateral? t = 3.5: standard error?', [
        ['Averages', '2.1% with, 3.5% without collateral.'],
        ['Standard error', T`$$1.4/3.5 = 0.4\%$$`]]],
    ],
    mcq: [
      ['OLS minimises:', ['the sum of squared residuals', 'the sum of absolute residuals', 'the sum of residuals', 'the variance of X'], 0, 'Squares prevent positive and negative deviations from cancelling and give large errors more weight. The sum of residuals itself is always zero.'],
      ['Cov(X, Y) = 0.006, Var(X) = 0.004. The slope is:', ['1.5', '0.67', '0.0024', '2.0'], 0, '0.006/0.004 = 1.5.'],
      ['Which model cannot be estimated by linear regression, even after transformation?', ['Y = α + X^β + ε', 'Y = α + βX² + ε', 'Y = α + β ln X + ε', 'ln Y = α + βX + ε'], 0, 'The unknown parameter is in the exponent and an additive shock prevents taking logarithms. The others are linear in α and β.'],
      ['The OLS line always passes through:', ['the point of the means', 'the origin', 'the first observation', 'the median of Y'], 0, 'This follows from α̂ = Ȳ − β̂X̄.'],
      ['The slope is estimated more precisely if:', ['X varies more', 'the shocks scatter more', 'n is smaller', 'Y has a higher mean'], 0, 'A direction can be recognised better from points far apart. The variance of the slope is s²/Σ(X − X̄)².'],
      ['β = 0.8, standard error 0.25. The t-statistic for H₀: β = 1 is:', ['−0.8', '3.2', '0.8', '−3.2'], 0, '(0.8 − 1)/0.25 = −0.8. The hypothesis is not zero here but one.'],
      ['With one explanatory variable and R² = 0.49 and a negative slope, the correlation is:', ['−0.70', '0.70', '−0.49', '0.24'], 0, '√0.49 = 0.70, and the sign follows the slope.'],
      ['Which violation makes the slope inconsistent?', ['E[ε | X] ≠ 0', 'heteroskedasticity', 'small variance of X', 'non-normal shocks'], 0, 'The shock then contains something related to X, and OLS attributes it to the slope. More data do not help.'],
      ['The residual variance in simple regression is divided by:', ['n − 2', 'n', 'n − 1', 'n + 2'], 0, 'Two parameters were estimated, and each costs one degree of freedom.'],
      ['In a regression on a 0/1 dummy, the slope is:', ['the difference between the group means', 'the mean of group 1', 'the overall mean', 'the ratio of the means'], 0, 'For the group with 0 the constant applies, for the group with 1 constant plus slope.'],
      ['A 95% interval for β is [0.10; 0.50]. The p-value for H₀: β = 0 is:', ['below 5%', 'above 5%', 'exactly 5%', 'above 10%'], 0, 'Zero lies outside the 95% interval, so the hypothesis is rejected at 5%.'],
      ['ESS = 30, RSS = 70. R² is:', ['30%', '70%', '43%', '100%'], 0, 'TSS = 30 + 70 = 100, of which 30 are explained.'],
    ],
    sum: {
      formulas: [['slope', T`$\text{Cov}(X,Y)/\text{Var}(X)$`, '= ρσ_Y/σ_X'], ['intercept', T`$\bar Y - \hat\beta\bar X$`, ''], ['standard error', T`$s/(\hat\sigma_X\sqrt n)$`, ''], ['t-statistic', T`$(\hat\beta - \beta_0)/\text{s.e.}$`, ''], ['R²', T`$1 - RSS/TSS$`, 'one variable: ρ²']],
      mistakes: [['Regression proves causality.', 'It describes conditional means.'], ['“Linear” means X must not be squared.', 'Linear in the coefficients.'], ['t of the software tests β = 1.', 'It tests β = 0.'], ['High R² = right model.', 'Check the assumptions.']],
      terms: [['residual', 'actual minus fitted'], ['homoskedastic', 'constant variance of the shocks'], ['TSS, ESS, RSS', 'total, explained, residual'], ['dummy', '0/1 variable'], ['attenuation', 'measurement error in X flattens the slope']],
      goals: [['Which models are linear', 'Part 0, T1'], ['OLS estimates', '<a href="#rg-ols">Part 1</a>, P1'], ['Assumptions, sampling distribution', '<a href="#rg-ass">Parts 2</a> and 3, T2, T3'], ['Tests, intervals, p-values', '<a href="#rg-inf">Part 3</a>, T4, P2'], ['R² and correlation', '<a href="#rg-fit">Part 4</a>, T5, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/testing">Hypothesis Testing</a>. Next: <a href="#/frm1qa/multiple">Regression With Multiple Explanatory Variables</a>.',
    },
    defs: { Y: ['Dependent variable', ''], X: ['Explanatory variable', ''], a: ['Intercept', ''], b: ['Slope', ''], e: ['Shock', 'part of Y not explained by X'], bh: ['Estimated slope', ''], ah: ['Estimated intercept', ''], s: ['Residual standard deviation', ''], n: ['Number of observations', ''] },
    symbols: [['Y', 'Y'], ['X', 'X'], [T`\alpha`, 'a'], [T`\beta`, 'b'], [T`\epsilon`, 'e'], [T`\hat\beta`, 'bh'], [T`\hat\alpha`, 'ah'], ['s', 's'], ['n', 'n']],
    terms: [['survivorship bias', 'Distortion because only those that survived are in the data.'], ['leverage', 'Power of a point far away in X to turn the line.'], ['simultaneity', 'X influences Y and Y influences X.']],
  });
})();
