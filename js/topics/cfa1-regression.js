/* CFA Level I · Quantitative Methods · Reading 10: Simple Linear Regression
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table, tCdf, tInv, fInv, band, mean, rng, normal } = KT.tools;
  const ols = (x, y) => { const n = x.length, a = mean(x), b = mean(y); let u = 0, v = 0, w = 0; x.forEach((t, i) => { u += (t - a) * (y[i] - b); v += (t - a) ** 2; w += (y[i] - b) ** 2; }); const b1 = u / v, b0 = b - b1 * a, sse = x.reduce((s, t, i) => s + (y[i] - b0 - b1 * t) ** 2, 0); return { n, a, b, b1, b0, sxy: u, sxx: v, sst: w, sse, ssr: w - sse, mse: sse / (n - 2), see: Math.sqrt(sse / (n - 2)) }; };
  const sg = (v, d = 2) => (v < 0 ? '-' : '+') + ' ' + F(Math.abs(v), d);
  const X = [1, 2, 3, 4, 5], Y = [2, 3, 5, 4, 6], M = ols(X, Y);

  function vizFit(root) {
    const f = frame(root, 'Find the best line yourself', 'Five regions: advertising (million) and sales (million). Move the line until the sum of the squared vertical distances is as small as possible.');
    const a = slider(f.ctr, { label: 'Intercept', min: -2, max: 6, step: 0.1, value: 4, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Slope', min: -1, max: 2.5, step: 0.05, value: 0.2, format: n2 }, upd);
    KT.tools.button(f, 'Show the best line', () => { a.value = 1.3; b.value = 0.9; upd(); });
    function upd() {
      const A = a.value, B = b.value, e = X.map((x, i) => Y[i] - A - B * x), s = e.reduce((t, v) => t + v * v, 0);
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [0, 6], label: 'Advertising', format: an, ticks: 7 }, y: { domain: [0, 8], label: 'Sales', format: an, ticks: 8 }, legend: [{ label: 'Data', color: C1 }, { label: 'Your line', color: C3 }, { label: 'Errors', color: C2 }],
        series: [...X.map((x, i) => ({ type: 'segment', from: [x, Y[i]], to: [x, A + B * x], color: C2, width: 2.5 })), { type: 'line', data: [[0, A], [6, A + 6 * B]], color: C3, width: 3, name: 'Your line' }, { type: 'points', data: X.map((x, i) => [x, Y[i]]), color: C1, r: 7, name: 'Region' }] });
      f.out.innerHTML = `<span>Your sum of squared errors: <b>${n2(s)}</b></span><span>The smallest possible: <b>${n2(M.sse)}</b></span>`;
      explain(f.calc, [
        ['Errors: actual value minus the value on the line:', T`${e.map(v => F(v)).join(',\\ ')}`],
        ['Their squares added up:', T`\text{SSE} = ${e.map(v => F(v * v)).join('+')} = ${F(s)}`],
        ['The least squares formulas give the best line directly:', T`\hat b_1 = \frac{9}{10} = 0.90, \qquad \hat b_0 = 4 - 0.90\cdot 3 = 1.30`],
        [s - M.sse < 0.005 ? 'This is the best line. No other straight line has a smaller sum of squares.' : 'It can still be improved.', null],
      ]);
    }
    upd();
  }

  const g1 = rng(12), GX = Array.from({ length: 48 }, (_, i) => 0.4 + 9.2 * ((i * 29) % 48) / 47), GE = GX.map(() => normal(g1));
  const KIND = [
    ['Healthy', (x, i) => 1 + 0.8 * x + 0.9 * GE[i], 'x', 'The residuals form a shapeless band of even width around zero. Nothing speaks against the assumptions.'],
    ['Nonlinear', (x, i) => 1 + 0.16 * x * x - 0.4 * x + 0.5 * GE[i], 'x', 'Positive, then negative, then positive again. The relationship is curved. Remedy: transform a variable, for example with a logarithm.'],
    ['Heteroskedastic', (x, i) => 1 + 0.8 * x + 0.24 * x * GE[i], 'x', 'The band opens like a funnel: for large X the errors are larger. The coefficients are still usable, but the standard errors and tests are not reliable.'],
    ['Not independent (season)', (x, i) => 1 + 0.8 * x + 0.5 * GE[i] + (i % 12 === 11 ? 3.6 : 0), 't', 'Plotted against time, every 12th residual jumps out: December sales. The errors are connected with each other, so the calculated standard errors are wrong.'],
    ['Outlier', (x, i) => i === 47 ? 1.2 : 1 + 0.8 * x + 0.5 * GE[i], 'x', 'One point is far from all the others and pulls the line towards itself. First check whether it is a data error.'],
  ];
  function vizRes(root) {
    const f = frame(root, 'What do the residuals tell us?', 'Top: data and regression line. Bottom: the residuals. Five typical patterns.');
    const k = slider(f.ctr, { label: 'Pattern', min: 0, max: 4, step: 1, value: 0, format: v => KIND[v][0] }, upd);
    function upd() {
      const K = KIND[k.value], y = GX.map(K[1]), m = ols(GX, y), e = GX.map((x, i) => y[i] - m.b0 - m.b1 * x), a = document.createElement('div'), b = document.createElement('div'), t = K[2] === 't', me = Math.max(3, ...e.map(Math.abs)) * 1.12, hot = i => (k.value === 3 && i % 12 === 11) || (k.value === 4 && i === 47), ix = GX.map((_, i) => i);
      f.plot.innerHTML = ''; f.plot.append(a, b);
      draw(a, { height: 250, autoFit: false, x: { domain: [0, 10], label: 'X', format: an, ticks: 6 }, y: { domain: [Math.min(0, ...y) - 0.5, Math.max(...y) + 0.7], label: 'Y', format: an }, series: [{ type: 'line', data: [[0, m.b0], [10, m.b0 + 10 * m.b1]], color: C3, width: 3, hover: false }, { type: 'points', data: ix.filter(i => !hot(i)).map(i => [GX[i], y[i]]), color: C1, r: 5 }, { type: 'points', data: ix.filter(hot).map(i => [GX[i], y[i]]), color: C4, r: 7 }] });
      draw(b, { height: 230, autoFit: false, x: { domain: t ? [0, 49] : [0, 10], label: t ? 'Month' : 'X', format: an, ticks: t ? [12, 24, 36, 48] : 6 }, y: { domain: [-me, me], label: 'Residual', format: an, ticks: 5 }, series: [{ type: 'hline', value: 0 }, { type: 'points', data: ix.filter(i => !hot(i)).map(i => [t ? i + 1 : GX[i], e[i]]), color: C2, r: 5 }, { type: 'points', data: ix.filter(hot).map(i => [t ? i + 1 : GX[i], e[i]]), color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Line: <b>${n2(m.b0)} ${m.b1 < 0 ? '−' : '+'} ${n2(Math.abs(m.b1))}·X</b></span><span>R²: <b>${p0(m.ssr / m.sst)}</b></span>`;
      explain(f.calc, [[K[2] === 't' ? 'This problem is visible only if the residuals are plotted against time:' : 'What can be seen in the lower chart:', null], [K[3], null], ['The R² alone would not reveal the problem. For the curved data it is high as well. This is why the residuals must always be looked at.', null]]);
    }
    upd();
  }

  const g2 = rng(8), AX = Array.from({ length: 36 }, (_, i) => -8 + 16 * ((i * 17) % 36) / 35), AE = AX.map(() => normal(g2));
  function vizAnova(root) {
    const f = frame(root, 'Splitting up the variation', '36 months: market excess return (X) and a share’s excess return (Y).');
    const b = slider(f.ctr, { label: 'True slope', min: 0, max: 2, step: 0.1, value: 0.8, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Noise (firm-specific risk)', min: 1, max: 15, step: 0.5, value: 6, format: v => n1(v) + '%' }, upd);
    function upd() {
      const y = AX.map((x, i) => 0.5 + b.value * x + s.value * AE[i]), m = ols(AX, y), Fs = m.ssr / m.mse, c = fInv(0.95, 1, 34), R = m.ssr / m.sst, lim = Math.max(12, ...y.map(Math.abs)) * 1.08, d = document.createElement('div'), t = document.createElement('div');
      f.plot.innerHTML = ''; f.plot.append(d, t);
      draw(d, { height: 290, autoFit: false, x: { domain: [-9, 9], label: 'Market excess return (%)', format: an, ticks: 8 }, y: { domain: [-lim, lim], label: 'Share excess return (%)', format: an }, series: [{ type: 'hline', value: m.b }, { type: 'line', data: [[-9, m.b0 - 9 * m.b1], [9, m.b0 + 9 * m.b1]], color: C3, width: 3, hover: false }, { type: 'points', data: AX.map((x, i) => [x, y[i]]), color: C1, r: 5, name: 'Month' }] });
      t.innerHTML = table(['Source of variation', 'Degrees of freedom', 'Sum of squares', 'Mean square'], [['Regression (explained)', 1, n1(m.ssr), n1(m.ssr)], ['Error (unexplained)', 34, n1(m.sse), n2(m.mse)], ['<b>Total</b>', 35, `<b>${n1(m.sst)}</b>`, '']]);
      f.out.innerHTML = `<span>R²: <b>${p1(R)}</b></span><span>Standard error of estimate: <b>${n2(m.see)}%</b></span><span>F: <b>${n2(Fs)}</b> (critical ${n2(c)})</span>`;
      explain(f.calc, [
        ['The share of explained variation:', T`R^2 = \frac{${F(m.ssr, 1)}}{${F(m.sst, 1)}} = ${P(R, 1)}`],
        ['The typical size of the errors around the line:', T`\text{SEE} = \sqrt{\frac{${F(m.sse, 1)}}{36 - 2}} = \sqrt{${F(m.mse)}} = ${F(m.see)}\%`],
        ['The F-statistic compares explained with unexplained variation, each per degree of freedom:', T`F = \frac{${F(m.ssr, 1)}/1}{${F(m.sse, 1)}/34} = ${F(Fs)}`],
        ['Decision at the 5% level:', T`${F(Fs)} ${Fs > c ? '>' : T`\le`} ${F(c)} \;\Rightarrow\; \text{the slope is ${Fs > c ? '' : 'not '}significant}`],
      ]);
    }
    upd();
  }

  function vizPred(root) {
    const f = frame(root, 'A forecast with its uncertainty', 'The advertising example again. The band is the prediction interval. It is narrowest at the mean of X.');
    const x = slider(f.ctr, { label: 'Planned advertising', min: 0, max: 9, step: 0.1, value: 6, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level', min: 0.8, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    function upd() {
      const t = tInv(1 - (1 - c.value) / 2, 3), sf = u => M.see * Math.sqrt(1 + 1 / 5 + (u - 3) ** 2 / 10), y = u => 1.3 + 0.9 * u, V = x.value, s = sf(V), xs = linspace(0, 9, 120), top = Math.max(16, y(9) + t * sf(9)) + 0.5;
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [0, 9], label: 'Advertising', format: an, ticks: 9 }, y: { domain: [Math.min(-3, y(0) - t * sf(0)) - 0.5, top], label: 'Sales', format: an }, legend: [{ label: 'Data', color: C1 }, { label: 'Regression line', color: C3 }, { label: 'Prediction interval', color: C5 }],
        series: [band(xs, u => y(u) - t * sf(u), u => y(u) + t * sf(u), C5, 0.18), { type: 'line', data: [[0, 1.3], [9, y(9)]], color: C3, width: 3, name: 'Forecast' }, { type: 'points', data: X.map((v, i) => [v, Y[i]]), color: C1, r: 6 }, { type: 'segment', from: [V, y(V) - t * s], to: [V, y(V) + t * s], color: C4, width: 4 }, { type: 'points', data: [[V, y(V)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Forecast: <b>${n2(y(V))}</b></span><span>Standard error of the forecast: <b>${n2(s)}</b></span><span>Interval: <b>${n2(y(V) - t * s)} to ${n2(y(V) + t * s)}</b></span>`;
      explain(f.calc, [
        ['The point on the line:', T`\hat Y = 1.3 + 0.9\cdot ${F(V, 1)} = ${F(y(V))}`],
        ['The standard error of the forecast:', T`s_f = 0.796\cdot\sqrt{1 + \frac15 + \frac{(${F(V, 1)} - 3)^2}{10}} = ${F(s, 3)}`],
        ['The critical value with 5 − 2 = 3 degrees of freedom:', T`t = ${F(t, 3)}`],
        ['The interval:', T`${F(y(V))} \pm ${F(t, 3)}\cdot ${F(s, 3)}`],
        [V > 5 ? 'This value lies outside the observed range of 1 to 5. The formula widens the interval, but it cannot know whether the relationship still holds there.' : 'This value lies inside the observed range of 1 to 5.', null],
      ]);
    }
    upd();
  }

  const g3 = rng(3), EE = Array.from({ length: 20 }, () => 0.06 * normal(g3));
  function vizLogl(root) {
    const f = frame(root, 'Straightening a curve', 'Earnings per share over 20 years. Top: the original values. Bottom: their natural logarithm.');
    const g = slider(f.ctr, { label: 'Growth per year (continuous)', min: 0.02, max: 0.2, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const t = EE.map((_, i) => i + 1), l = t.map((v, i) => 0.2 + g.value * v + EE[i]), e = l.map(Math.exp), a = ols(t, e), b = ols(t, l), A = document.createElement('div'), B = document.createElement('div');
      f.plot.innerHTML = ''; f.plot.append(A, B);
      const o = (el, y, m, lab) => draw(el, { height: 235, autoFit: false, x: { domain: [0, 21], label: 'Year', format: an, ticks: 8 }, y: { domain: [Math.min(0, m.b0) - 0.02, Math.max(...y) * 1.1], label: lab, format: an, ticks: 5 }, series: [{ type: 'line', data: [[0, m.b0], [21, m.b0 + 21 * m.b1]], color: C3, width: 2.5, hover: false }, { type: 'points', data: t.map((v, i) => [v, y[i]]), color: C1, r: 5 }] });
      o(A, e, a, 'EPS'); o(B, l, b, 'ln(EPS)');
      f.out.innerHTML = `<span>R² of the straight line on EPS: <b>${p1(a.ssr / a.sst)}</b></span><span>R² of the log-lin model: <b>${p1(b.ssr / b.sst)}</b></span>`;
      explain(f.calc, [
        ['The estimated log-lin model:', T`\ln(\text{EPS}) = ${F(b.b0, 3)} + ${F(b.b1, 3)}\,t`],
        ['One more year raises the logarithm by the slope, so EPS itself grows by:', T`e^{${F(b.b1, 3)}} - 1 = ${P(Math.exp(b.b1) - 1, 1)}`],
        ['The forecast for year 21, turned back from logarithm to money:', T`e^{${F(b.b0, 3)} + ${F(b.b1, 3)}\cdot 21} = ${F(Math.exp(b.b0 + 21 * b.b1))}`],
        ['In the upper chart the points lie above, then below, then above the line. This is the pattern of a nonlinear relationship.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/regression',
    kicker: 'CFA Level I · Quantitative Methods · Reading 10',
    title: 'Simple Linear Regression',
    lead: 'How much does a share rise when the market rises by 1%? How much do sales grow with every million spent on advertising? Regression draws the best straight line through the points. Then it asks the uncomfortable questions: does the line explain anything, are its conditions met, and how far can a forecast miss?',
    tex: T`Y_i = \htmlClass{c-prem}{b_0} + \htmlClass{c-beta}{b_1}X_i + \varepsilon_i`,
    legend: [['c-prem', 'intercept: the value at X = 0'], ['c-beta', 'slope: the effect of one more unit']],
    story: [
      ['rg-fit', '<g fill="currentColor"><circle cx="18" cy="46" r="5"/><circle cx="40" cy="40" r="5"/><circle cx="62" cy="22" r="5"/><circle cx="84" cy="28" r="5"/><circle cx="104" cy="10" r="5"/></g><path d="M8 52 L112 10" stroke="var(--hero-accent)" stroke-width="3"/>', 'The best line', 'Least squares'],
      ['rg-ass', '<path d="M8 32 H112" stroke="currentColor" stroke-width="2"/><g fill="var(--hero-accent)"><circle cx="18" cy="30" r="4"/><circle cx="36" cy="38" r="4"/><circle cx="54" cy="22" r="4"/><circle cx="72" cy="46" r="4"/><circle cx="90" cy="12" r="4"/><circle cx="106" cy="54" r="4"/></g>', 'Assumptions', 'What residuals reveal'],
      ['rg-anova', '<rect x="16" y="8" width="26" height="48" fill="none" stroke="currentColor" stroke-width="3"/><rect x="16" y="8" width="26" height="30" fill="var(--hero-accent)"/><path d="M58 32 H100 M88 22 L102 32 L88 42" stroke="currentColor" stroke-width="3" fill="none"/>', 'Quality of fit', 'R², SEE, F and t'],
      ['rg-pred', '<path d="M8 44 L112 14" stroke="currentColor" stroke-width="3"/><path d="M8 26 C40 34 60 20 112 0 M8 62 C40 42 60 38 112 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/>', 'Forecasting', 'With an interval'],
    ],
    secs: [
      ['rg-theory', 'Theory', 'Theory: explaining one thing by another', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dependent variable</b><i>Y, explained variable</i><p>What we want to explain or predict.</p></div>
<div><b>Independent variable</b><i>X, explanatory variable</i><p>What we use to explain it. A simple regression has exactly one.</p></div>
<div><b>Slope coefficient</b><i>b₁</i><p>The expected change in Y if X changes by one unit.</p></div>
<div><b>Intercept</b><i>b₀</i><p>The expected value of Y if X is zero.</p></div>
<div><b>Error term</b><i>ε</i><p>Everything that influences Y apart from X. It belongs to the true model and is never seen.</p></div>
<div><b>Residual</b><p>The estimated error: actual Y minus the Y on the estimated line.</p></div>
<div><b>Variation</b><p>The sum of squared differences from the mean. Not the same as the variance, which is an average.</p></div>
<div><b>Hat</b><i>Ŷ, b̂</i><p>Marks an estimated or predicted value.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The method of least squares was published by <b>Adrien-Marie Legendre</b> in 1805, and <b>Carl Friedrich Gauss</b> claimed that he had been using it for years to calculate the paths of planets. The word “regression” comes from <b>Francis Galton</b>. He found that the children of very tall parents are tall, but on average closer to the mean than their parents. He called this “regression towards mediocrity”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: dividing the world into two parts</h3>
<p>Sales differ from region to region. One part of the differences is connected with advertising. The rest has other reasons, or no visible reason at all. Regression separates the two parts: <b>explained</b> and <b>unexplained</b> variation. Everything in this chapter, from R² to the F-test, compares these two parts.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The relationship is linear.</b> If it is curved, a straight line overestimates in some places and underestimates in others. The mistake is systematic and does not disappear with more data.</p>
<p><b>2. The variance of the errors is constant (homoskedasticity).</b> If the errors grow with X, the usual formula for the standard errors is wrong, so the t- and F-tests mislead.</p>
<p><b>3. The errors are independent of each other.</b> If one month’s error says something about the next, or every December stands out, we have less information than it seems. The standard errors are wrong again.</p>
<p><b>4. The errors are normally distributed.</b> The tests and intervals need this in small samples. In large samples the central limit theorem helps.</p>
</div>
<div class="box warn"><p><b>What is not assumed.</b> X and Y themselves need not be normal. The independent variable must not be connected with the errors, but Y naturally is, since the error is a part of Y.</p></div>`],
      ['rg-fit', 'The best line', 'The least squares line', T`
<p>Through any cloud of points we can draw many lines. <b>Ordinary least squares (OLS)</b> chooses the one with the smallest <b>sum of squared errors</b>:</p>
$$\text{SSE} = \sum_{i=1}^{n}(Y_i - \hat b_0 - \hat b_1X_i)^2 \;\to\; \min$$
<viz fit>
<p>The solution can be written with formulas:</p>
$$\hat b_1 = \frac{\sum(X_i-\bar X)(Y_i-\bar Y)}{\sum(X_i-\bar X)^2} = \frac{\mathrm{Cov}(X,Y)}{\mathrm{Var}(X)}, \qquad \hat b_0 = \bar Y - \hat b_1\bar X$$
<p><b>The example step by step.</b> The averages are $\bar X = 3$ and $\bar Y = 4$.</p>
<table class="t"><tr><th>X</th><th>Y</th><th>X − 3</th><th>Y − 4</th><th>Product</th><th>(X − 3)²</th></tr>
<tr><td>1</td><td>2</td><td>−2</td><td>−2</td><td>4</td><td>4</td></tr><tr><td>2</td><td>3</td><td>−1</td><td>−1</td><td>1</td><td>1</td></tr><tr><td>3</td><td>5</td><td>0</td><td>1</td><td>0</td><td>0</td></tr><tr><td>4</td><td>4</td><td>1</td><td>0</td><td>0</td><td>1</td></tr><tr><td>5</td><td>6</td><td>2</td><td>2</td><td>4</td><td>4</td></tr>
<tr><td><b>Sum</b></td><td></td><td></td><td></td><td><b>9</b></td><td><b>10</b></td></tr></table>
$$\hat b_1 = \frac{9}{10} = 0.9, \qquad \hat b_0 = 4 - 0.9\cdot 3 = 1.3$$
<p><b>In words:</b> one million more in advertising goes together with 0.9 million more in sales. Without advertising the model predicts sales of 1.3 million.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Reading the slope</span><p>Always with units: “if X rises by <i>one unit</i>, Y is expected to rise by $\hat b_1$ <i>units</i>”. If X is the market’s excess return and Y a share’s, the slope is the <b>beta</b> of the share.</p></div>
<div class="fcard"><span class="flabel">Reading the intercept</span><p>The value at $X = 0$. It has a meaning only if zero is a sensible value and lies near the data. For the size of a flat it does not.</p></div>
</div>
<details class="derive"><summary>Why do we square the errors, and why is the slope the covariance divided by the variance?</summary>
<p>Positive and negative errors would cancel each other out. Squaring prevents this and punishes one large miss more than several small ones. If we set the derivative of the SSE with respect to $\hat b_0$ equal to zero, we get</p>
$$\sum(Y_i - \hat b_0 - \hat b_1X_i) = 0 \;\Rightarrow\; \hat b_0 = \bar Y - \hat b_1\bar X$$
<p>So the line always passes through the point of the two averages, and the residuals add up to zero. Putting this into the derivative with respect to $\hat b_1$:</p>
$$\sum(X_i - \bar X)\big[(Y_i-\bar Y) - \hat b_1(X_i-\bar X)\big] = 0$$
<p>and from this the slope formula follows.</p></details>`],
      ['rg-ass', 'Assumptions', 'Checking the assumptions with residual plots', T`
<p>The assumptions are about errors that we cannot see. But we can see the residuals. The rule is simple: <b>if the residuals show any pattern, something is missing from the model.</b></p>
<viz res>
<table class="t"><tr><th>Pattern in the residuals</th><th>Violated assumption</th><th>Consequence</th></tr>
<tr><td>arc: + − +</td><td>linearity</td><td>the forecasts are systematically wrong</td></tr>
<tr><td>funnel</td><td>constant variance (heteroskedasticity)</td><td>unreliable standard errors and tests</td></tr>
<tr><td>recurring peaks, runs of the same sign</td><td>independence</td><td>unreliable standard errors and tests</td></tr>
<tr><td>skewed or fat-tailed histogram</td><td>normality</td><td>a problem in small samples</td></tr></table>`],
      ['rg-anova', 'Quality of fit', 'Analysis of variance: how much does the line explain?', T`
<p>For every point the distance from the average can be split into two parts: from the average to the line (explained), and from the line to the point (unexplained). Added up over all points:</p>
$$\underbrace{\sum(Y_i-\bar Y)^2}_{\text{SST}} = \underbrace{\sum(\hat Y_i-\bar Y)^2}_{\text{SSR}} + \underbrace{\sum(Y_i-\hat Y_i)^2}_{\text{SSE}}$$
<table class="t"><tr><th>Source</th><th>Degrees of freedom</th><th>Sum of squares</th><th>Mean square</th></tr>
<tr><td>Regression</td><td>$1$</td><td>SSR</td><td>MSR = SSR / 1</td></tr><tr><td>Error</td><td>$n-2$</td><td>SSE</td><td>MSE = SSE / (n − 2)</td></tr><tr><td>Total</td><td>$n-1$</td><td>SST</td><td></td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Coefficient of determination</span>$$R^2 = \frac{\text{SSR}}{\text{SST}} = 1 - \frac{\text{SSE}}{\text{SST}}$$<p>The explained share of the variation, from 0 to 1. With one independent variable it is the square of the correlation.</p></div>
<div class="fcard"><span class="flabel">Standard error of estimate</span>$$\text{SEE} = \sqrt{\text{MSE}} = \sqrt{\frac{\text{SSE}}{n-2}}$$<p>The standard deviation of the residuals, in the units of Y. The smaller, the better.</p></div>
<div class="fcard"><span class="flabel">F-statistic</span>$$F = \frac{\text{MSR}}{\text{MSE}}$$<p>Explained against unexplained variation. Critical value with 1 and $n-2$ degrees of freedom, right tail only.</p></div>
</div>
<p><b>The advertising example.</b> SST = 10, SSR = $0.9^2\cdot 10 = 8.1$, SSE = 1.9.</p>
$$R^2 = \frac{8.1}{10} = 81\%, \qquad \text{SEE} = \sqrt{\frac{1.9}{3}} = 0.796, \qquad F = \frac{8.1}{0.633} = 12.8$$
<viz anova>`],
      ['rg-test', 'Tests', 'Is the slope significant?', T`
$$H_0: b_1 = 0, \qquad H_a: b_1 \ne 0$$
$$t = \frac{\hat b_1 - b_{1,0}}{s_{\hat b_1}}, \qquad df = n-2, \qquad s_{\hat b_1} = \frac{\text{SEE}}{\sqrt{\sum(X_i-\bar X)^2}}$$
<p>$b_{1,0}$ is the hypothesized value. Most often it is zero (“X explains nothing”), but it can be anything. For a share’s beta we may ask whether it differs from 1.</p>
<p><b>The example.</b> The standard error of the slope is $0.796/\sqrt{10} = 0.252$, so $t = 0.9/0.252 = 3.58$. The critical value with 3 degrees of freedom is 3.182, so the slope is significant, although we have only five points.</p>
<div class="box key"><p><b>Three tests, one answer.</b> With one independent variable the t-test of the slope, the t-test of the correlation from <a href="#/cfa1/independence">Reading 9</a> and the F-test always give the same decision. Indeed $F = t^2$: $3.58^2 = 12.8$.</p></div>
<h3>Indicator (dummy) variable</h3>
<p>The independent variable can also be a yes-or-no question: 1 if there was a recession in the quarter, 0 if not.</p>
$$\text{Earnings}_t = b_0 + b_1\,\text{Recession}_t + \varepsilon_t$$
<table class="t"><tr><th>Quarter</th><th>X</th><th>Expected earnings</th></tr><tr><td>expansion</td><td>0</td><td>$b_0$</td></tr><tr><td>recession</td><td>1</td><td>$b_0 + b_1$</td></tr></table>
<p>The intercept is the average of the normal quarters, and the slope is the <b>difference of the two averages</b>. So the t-test of the slope is a difference in means test in another form.</p>`],
      ['rg-pred', 'Forecasting', 'Prediction and its interval', T`
$$\hat Y = \hat b_0 + \hat b_1X_p, \qquad \hat Y \pm t_{\text{critical}}\cdot s_f$$
$$s_f^2 = \text{SEE}^2\left[1 + \frac1n + \frac{(X_p-\bar X)^2}{(n-1)s_X^2}\right]$$
<p>The standard error of the forecast has three sources, and they can be read from the three terms in the bracket:</p>
<ol class="steps">
<li><b>1: the noise of the single case</b><p>Even if we knew the true line, the actual value would differ from it.</p></li>
<li><b>1/n: we do not know the height of the line exactly</b><p>With more data this disappears.</p></li>
<li><b>The distance from the mean: we do not know the slope exactly</b><p>The further we go from the centre of the data, the more an error in the slope matters.</p></li>
</ol>
<p>On the exam $s_f$ is usually given.</p>
<viz pred>`],
      ['rg-form', 'Functional forms', 'When the relationship is not a straight line', T`
<p>Many relationships in finance are about <i>relative</i> changes. Earnings grow by 8% a year, not by a fixed amount. The logarithm turns relative changes into absolute ones, so that the straight-line method can be used again.</p>
<table class="t"><tr><th>Model</th><th>Equation</th><th>Meaning of the slope</th><th>Typical use</th></tr>
<tr><td><b>lin-lin</b></td><td>$Y = b_0 + b_1X$</td><td>X +1 unit: Y changes by $b_1$ units</td><td>beta</td></tr>
<tr><td><b>log-lin</b></td><td>$\ln Y = b_0 + b_1X$</td><td>X +1 unit: Y changes by about $100\,b_1$%</td><td>steady growth over time</td></tr>
<tr><td><b>lin-log</b></td><td>$Y = b_0 + b_1\ln X$</td><td>X +1%: Y changes by about $b_1/100$ units</td><td>diminishing effect</td></tr>
<tr><td><b>log-log</b></td><td>$\ln Y = b_0 + b_1\ln X$</td><td>X +1%: Y changes by about $b_1$%</td><td>elasticity</td></tr></table>
<p><b>How to remember it:</b> the first word belongs to Y, the second to X. Whichever is in logarithms is read in percent.</p>
<viz logl>
<div class="box warn"><p><b>Choosing the form.</b> Look at the shape of the points and at the residuals, then compare R², SEE and F. But careful: if Y is in logarithms in one model and not in the other, their SEE and R² are not directly comparable, because they describe different variables.</p></div>`],
      ['rg-prac', 'In practice', 'How is it done in practice? Estimating a beta', T`
<ol class="steps">
<li><b>Collect the data</b><span class="who">analyst</span><p>60 monthly returns of the share and a broad index. The risk-free rate is subtracted from both.</p></li>
<li><b>Plot them</b><span class="who">analyst</span><p>Is the relationship roughly linear? Are there outliers, such as a takeover offer in one month?</p></li>
<li><b>Run the regression</b><span class="who">software</span><p>Beta 1.25, standard error 0.18, R² 45%, SEE 5.8%.</p></li>
<li><b>Look at the residuals</b><span class="who">analyst</span><p>Any pattern? Did the firm sell a division half-way through the period?</p></li>
<li><b>Test and interpret</b><span class="who">analyst</span><p>Different from zero: $t = 1.25/0.18 = 6.9$, clearly. Different from 1: $t = 0.25/0.18 = 1.4$, no. We cannot say that the share is riskier than the average.</p></li>
<li><b>Use it</b><span class="who">valuation team</span><p>Beta goes into the cost of equity. The interval of 0.9 to 1.6 should be tested as well, because the valuation is sensitive to it.</p></li>
</ol>
<div class="tiles"><div class="tile"><b>R² 45%</b><p>The market explains 45% of the variation. The rest is specific to the firm and can be diversified away.</p></div><div class="tile"><b>SEE 5.8%</b><p>The typical monthly miss.</p></div><div class="tile"><b>Slope 1.25</b><p>Says nothing about the strength of the relationship.</p></div></div>`],
    ],
    viz: { fit: vizFit, res: vizRes, anova: vizAnova, pred: vizPred, logl: vizLogl },
    qa: [
      ['Explain the least squares criterion and how the coefficients are interpreted.', T`The regression line is the line for which the sum of the squared vertical distances between the actual and the predicted values of the dependent variable is smallest. The slope equals the covariance of X and Y divided by the variance of X, and the line passes through the point of the two averages, which gives the intercept. The <b>slope</b> is the expected change in Y if X rises by one unit. The <b>intercept</b> is the expected value of Y if X is zero. It may lie far from the data and then has no economic meaning. A large slope does not mean a strong relationship: that depends on the units and is judged by a test or R².`, ['smallest SSE', 'Cov/Var', 'one-unit change', 'slope is not strength']],
      ['List the assumptions of simple linear regression and how residual plots help to check them.', 'First, the relationship is linear. If not, the residuals plotted against X form an arc. Second, the variance of the errors is constant (homoskedasticity). If not, the band of residuals gets wider or narrower, like a funnel. Third, the errors are independent. If not, plotting them against time shows runs, waves or seasonal peaks. Fourth, the errors are normally distributed, which can be seen from their histogram. In large samples the last one is less important because of the central limit theorem. If all are met, the residuals are a shapeless band around zero.', ['linearity: arc', 'constant variance: funnel', 'independence: pattern in time', 'normality']],
      ['What does the ANOVA table show, and which measures come from it?', T`It splits the total variation of the dependent variable into an explained part (SSR, 1 degree of freedom) and an unexplained part (SSE, $n-2$ degrees of freedom). Three measures follow. $R^2 = \text{SSR}/\text{SST}$ is the explained share. $\text{SEE} = \sqrt{\text{SSE}/(n-2)}$ is the standard deviation of the residuals in the units of Y. $F = \text{MSR}/\text{MSE}$ tests whether the independent variable explains anything at all. In simple regression the F-test is equivalent to the t-test of the slope, and $F = t^2$.`, ['SST = SSR + SSE', T`$R^2$`, 'SEE', T`$F = t^2$`]],
      ['What is an indicator variable, and what do the coefficients mean if it is the independent variable?', 'It takes the value 1 if a condition holds and 0 if it does not, for example recession or no recession. In a simple regression the intercept is then the mean of the dependent variable when the condition does not hold, and the slope is the difference between the two means. If the slope is significantly different from zero, the condition matters. This is equivalent to a test of the difference between two means.', ['0 or 1', 'intercept: mean of the zero group', 'slope: difference in means']],
      ['Why does a prediction interval get wider as we move away from the mean of X?', T`The forecast has three sources of error: the noise of the single case, the uncertainty of the line’s height, and the uncertainty of its slope. The last one is like a lever with its fixed point at the mean: the further away, the more the same error in the slope moves the end. In the formula this is the term $(X_p - \bar X)^2$. Far outside the observed range there is an even larger danger that the formula does not contain: the relationship may be different there.`, ['three sources of error', 'the slope as a lever', T`$(X_p-\bar X)^2$`, 'extrapolation']],
      ['Compare the log-lin, lin-log and log-log models.', T`In the <b>log-lin</b> model the dependent variable is in logarithms: a one-unit change in X causes a relative change in Y. This suits a variable that grows at a constant rate over time, such as earnings per share. In the <b>lin-log</b> model the independent variable is in logarithms: a relative change in X causes an absolute change in Y, which suits effects that become weaker, such as advertising. In the <b>log-log</b> model both are: the slope is an elasticity, the percentage change in Y for a 1% change in X. The right form is chosen from the shape of the data, the residuals and the measures of fit.`, ['which variable is in logs?', 'relative or absolute change', 'growth, diminishing effect, elasticity']],
    ],
    probs: [
      ['Slope and intercept', 'The covariance between a share’s and the market’s monthly excess return is 36 (in %²), the variance of the market is 25. The average excess returns are 1.5% (share) and 0.9% (market). Find the regression line and the forecast for a market excess return of 4%.', [
        ['Slope (beta)', T`$$\hat b_1 = \frac{36}{25} = 1.44$$`],
        ['Intercept', T`$$\hat b_0 = 1.5 - 1.44\cdot 0.9 = 0.204$$`],
        ['Forecast', T`$$\hat Y = 0.204 + 1.44\cdot 4 = 5.96\%$$`],
        ['Interpretation', 'The share moves more strongly than the market. If the market’s excess return is zero, the share earns about 0.2% on average.']]],
      ['ANOVA table', 'A regression with 42 observations has SSR = 300 and SSE = 800. Calculate R², SEE and F, and decide at the 5% level (critical F = 4.08).', [
        ['Coefficient of determination', T`$$R^2 = \frac{300}{300 + 800} = 27.3\%$$`],
        ['Standard error of estimate', T`$$\text{MSE} = \frac{800}{42-2} = 20$$$$\text{SEE} = \sqrt{20} = 4.47$$`],
        ['F-statistic', T`$$F = \frac{300/1}{20} = 15$$`],
        ['Decision', T`<p>$15 \gt 4.08$: the slope is significant. Its t-statistic is $\sqrt{15} = 3.87$ in absolute value. The model still leaves almost three quarters of the variation unexplained. The two statements do not contradict each other.</p>`]]],
      ['Test of a slope against 1', 'A share’s estimated beta is 1.36, its standard error 0.15, from 62 months. Is it different from 0, and is it different from 1, at the 5% level? The critical value is 2.00.', [
        ['Against zero', T`$$t = \frac{1.36 - 0}{0.15} = 9.07$$<p>Clearly significant.</p>`],
        ['Against one', T`$$t = \frac{1.36 - 1}{0.15} = 2.40$$<p>Also significant.</p>`],
        ['95% confidence interval', T`$$1.36 \pm 2.00\cdot 0.15 = 1.06\ \text{to}\ 1.66$$`],
        ['Interpretation', 'Neither 0 nor 1 lies in the interval, which confirms both tests. The share has more systematic risk than the average.']]],
      ['Indicator variable', 'A company’s average quarterly earnings are 2.0 million in expansions and 1.2 million in recessions. There are 40 quarters. What are the regression coefficients? The standard error of the slope is 0.30, the critical value 2.024. Is the company cyclical?', [
        ['Coefficients', T`<p>Recession = 1, expansion = 0.</p>$$\hat b_0 = 2.0, \qquad \hat b_1 = 1.2 - 2.0 = -0.8$$`],
        ['Test', T`$$t = \frac{-0.8}{0.30} = -2.67$$`],
        ['Decision', T`<p>$|-2.67| \gt 2.024$, with $40-2 = 38$ degrees of freedom. Earnings in recessions are significantly lower, so the company is cyclical.</p>`]]],
      ['Prediction interval', T`The regression line is $\hat Y = 2 + 1.5X$, estimated from 34 observations. The standard error of the forecast at $X = 8$ is 2.2, and the critical value is 2.037. Give the 95% prediction interval.`, [
        ['Forecast', T`$$\hat Y = 2 + 1.5\cdot 8 = 14$$`],
        ['Margin', T`$$2.037\cdot 2.2 = 4.48$$`],
        ['Interval', T`$$9.52\ \text{to}\ 18.48$$`],
        ['Degrees of freedom', T`$$34 - 2 = 32$$`]]],
      ['Models with logarithms', T`(a) $\ln(\text{EPS}) = 0.50 + 0.08t$. What is EPS in year 10, and what is the yearly growth? (b) $\ln Q = 6 - 1.4\ln P$. The price rises by 5%. (c) $\text{Sales} = 20 + 12\ln(\text{Adv})$. Advertising rises by 10%.`, [
        ['(a) Log-lin', T`$$\ln(\text{EPS}) = 0.50 + 0.80 = 1.30$$$$\text{EPS} = e^{1.30} = 3.67$$$$\text{growth} = e^{0.08} - 1 = 8.3\%$$`],
        ['(b) Log-log', T`<p>The slope is the elasticity:</p>$$-1.4\cdot 5\% = -7\%$$<p>The quantity falls by about 7%.</p>`],
        ['(c) Lin-log', T`$$12\cdot\ln 1.10 = 1.14$$<p>Sales rise by about 1.1 units, whatever the starting level of advertising.</p>`]]],
    ],
    mcq: [
      ['Share returns are to be explained by GDP growth. The independent variable is:', ['the share return', 'GDP growth', 'the error term'], 1, 'The independent variable does the explaining.'],
      ['The least squares line minimizes the sum of:', ['the squared vertical distances', 'the squared horizontal distances', 'the absolute residuals'], 0, 'The error is the difference between the actual and the predicted Y.'],
      [T`$\mathrm{Cov}(X,Y) = 18$, $\mathrm{Var}(X) = 12$ and $\mathrm{Var}(Y) = 50$. The slope of the regression of Y on X is:`, ['0.36', '0.67', '1.50'], 2, T`$18/12 = 1.5$. We divide by the variance of the independent variable.`],
      ['A plot of residuals against X looks like a funnel. This is a sign of:', ['heteroskedasticity', 'nonlinearity', 'dependent errors'], 0, 'The variance of the errors changes with X.'],
      ['Which is <i>not</i> an assumption of simple linear regression?', ['The error term has a constant variance.', 'The dependent variable is uncorrelated with the residuals.', 'The errors are independent of each other.'], 1, 'Y contains the error, so it is correlated with it. The independent variable must be uncorrelated with the errors.'],
      ['SST = 500 and SSE = 125. R² is:', ['25%', '75%', '80%'], 1, T`$1 - 125/500 = 0.75$.`],
      ['SSE = 288 with 34 observations. The standard error of estimate is:', ['2.91', '3.00', '9.00'], 1, T`$\sqrt{288/32} = 3$.`],
      ['The correlation between X and Y is −0.6. R² of the simple regression is:', ['−0.36', '0.36', '0.60'], 1, 'With one independent variable R² is the square of the correlation.'],
      ['In a simple regression the t-statistic of the slope is −4. The F-statistic is:', ['4', '8', '16'], 2, T`$F = t^2$.`],
      ['Everything else unchanged, the prediction interval is narrowest if the value of X is:', ['zero', 'equal to its sample mean', 'as large as possible'], 1, T`Then $(X_p-\bar X)^2 = 0$.`],
      ['Earnings per share grow at a roughly constant percentage rate. The best model against time is:', ['lin-lin', 'log-lin', 'lin-log'], 1, 'The logarithm of a variable that grows at a constant rate is a straight line in time.'],
      ['An indicator variable equals 1 in January. The slope coefficient shows:', ['the average January return', 'the difference between the average January return and the average return of the other months', 'the average return of the other months'], 1, 'The average of the other months is the intercept.'],
    ],
    sum: {
      formulas: [
        ['slope', T`$\hat b_1 = \dfrac{\mathrm{Cov}(X,Y)}{\mathrm{Var}(X)}$`, 'the variance of X, not of Y'],
        ['intercept', T`$\hat b_0 = \bar Y - \hat b_1\bar X$`, 'the line passes through the averages'],
        ['explained share', T`$R^2 = \dfrac{\text{SSR}}{\text{SST}}$`, T`$= r^2$ in simple regression`],
        ['typical error', T`$\text{SEE} = \sqrt{\dfrac{\text{SSE}}{n-2}}$`, 'in the units of Y'],
        ['is the model useful?', T`$F = \dfrac{\text{MSR}}{\text{MSE}}$`, T`1 and $n-2$ degrees of freedom, right tail`],
        ['is the slope significant?', T`$t = \dfrac{\hat b_1 - b_{1,0}}{s_{\hat b_1}}$`, T`$df = n-2$`],
        ['prediction interval', T`$\hat Y \pm t\cdot s_f$`, T`$s_f$ is not the SEE, it is larger`],
      ],
      mistakes: [['Dividing by the variance of Y.', 'The slope uses the variance of the independent variable.'], [T`Using $n-1$ in the SEE.`, T`Two coefficients are estimated, so $n-2$.`], ['“High R², so the assumptions are met.”', 'A curved relationship can have a high R² too. Look at the residuals.'], ['“Large slope, so a strong relationship.”', 'The slope depends on the units.'], ['Two-tailed critical value for the F-test.', 'The regression F-test is right-tailed.']],
      terms: [['dependent variable', 'what is explained'], ['independent variable', 'what explains it'], ['residual', 'actual minus predicted value'], ['homoskedasticity', 'constant variance of the errors'], ['heteroskedasticity', 'changing variance of the errors'], ['SST, SSR, SSE', 'total, explained and unexplained variation'], ['coefficient of determination', 'R², the explained share of the variation'], ['standard error of estimate', 'the standard deviation of the residuals'], ['indicator variable', 'a variable with the values 0 and 1'], ['elasticity', 'percentage change in Y for a 1% change in X']],
      goals: [['Describe the model, the least squares criterion and the coefficients', '<a href="#rg-fit">Part 1</a>, T1, P1'], ['Explain the assumptions and residual plots', '<a href="#rg-ass">Part 2</a>, T2'], ['Calculate measures of fit, test the model and the coefficients', '<a href="#rg-anova">Parts 3 and 4</a>, T3, T4, P2, P3, P4'], ['Use ANOVA and the standard error of estimate', '<a href="#rg-anova">Part 3</a>, T3, P2'], ['Calculate a prediction and its interval', '<a href="#rg-pred">Part 5</a>, T5, P5'], ['Describe the functional forms', '<a href="#rg-form">Part 6</a>, T6, P6']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. In 2027 regression appears in the new modules on linear regression, which get their own chapters. The multiple regression of Level II builds directly on this chapter.',
    },
    defs: { b0h: ['Estimated intercept', 'The predicted Y at X = 0.'], b1h: ['Estimated slope', 'The expected change in Y for one more unit of X.'], b0: ['Intercept', 'The true value of Y at X = 0.'], b1: ['Slope', 'The true effect of one more unit of X.'], b10: ['Hypothesized slope', 'The value in the null hypothesis, usually 0.'], sb: ['Standard error of the slope', 'How much the estimated slope would vary from sample to sample.'], eps: ['Error term (ε)', 'All influences on Y other than X.'], Yh: ['Predicted value (Ŷ)', 'The value on the regression line.'], Yb: ['Average of Y', 'The sample mean of the dependent variable.'], Xb: ['Average of X', 'The sample mean of the independent variable.'], Xp: ['Forecast value of X', 'The value for which Y is predicted.'], sf: ['Standard error of the forecast', 'The uncertainty of a single prediction.'], R2: ['Coefficient of determination (R²)', 'The explained share of the variation in Y.'], sx: ['Sample variance of X', 'The variance of the independent variable.'] },
    symbols: [['b_{1,0}', 'b10'], [T`s_{\hat b_1}`, 'sb'], [T`\hat b_0`, 'b0h'], [T`\hat b_1`, 'b1h'], [/(?<![A-Za-z\\ ])b_0/, 'b0'], [/(?<![A-Za-z\\ ])b_1/, 'b1'], [T`\varepsilon_i`, 'eps'], [T`\varepsilon_t`, 'eps'], [T`\hat Y_i`, 'Yh'], [T`\hat Y`, 'Yh'], [T`\bar Y`, 'Yb'], [T`\bar X`, 'Xb'], ['X_p', 'Xp'], [/s_f\^2|s_f/, 'sf'], ['R^2', 'R2'], ['s_X^2', 'sx']],
    terms: [['heteroskedasticity', 'The variance of the errors is not constant.'], ['homoskedasticity', 'The variance of the errors is constant.'], ['degrees of freedom', 'The number of independent pieces of information left after estimation.'], ['central limit theorem', 'The mean of a large sample is approximately normal, whatever the population looks like.'], ['excess return', 'Return above the risk-free rate.'], ['outlier', 'A value far away from all the others.'], ['elasticity', 'Percentage change in one variable for a 1% change in another.'], ['systematic risk', 'Risk that comes from the whole market and cannot be diversified away.'], ['cost of equity', 'The return that shareholders require.'], ['cyclical', 'Cyclical company', 'Its earnings follow the ups and downs of the economy.'], ['EPS', 'Earnings per share.'], ['extrapolation', 'Using a model outside the range of the data.']],
  });
})();
