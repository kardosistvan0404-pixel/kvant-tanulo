/* CFA Level II · Quantitative Methods · Multiple Regression (basics, fit, joint tests, prediction)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, table, bars, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace, rng, normal, mols, fInv, fCdf, fPdf, tInv } = KT.tools;

  function vizPart(root) {
    const f = frame(root, 'Whose merit is it?', '80 companies. Their credit spread depends on debt (30 points for each unit) and on size (−20 points). In reality small companies often have more debt. What does a regression say if we forget about size?');
    const r = slider(f.ctr, { label: 'Correlation of debt and size', min: -0.9, max: 0.9, step: 0.1, value: -0.6, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'True effect of size', min: -40, max: 40, step: 5, value: -20, format: n0 }, upd);
    const R = rng(4), Z = Array.from({ length: 80 }, () => [normal(R), normal(R), normal(R)]);
    function upd() {
      const x1 = Z.map(z => 3 + z[0]), x2 = Z.map(z => r.value * z[0] + Math.sqrt(1 - r.value ** 2) * z[1]), y = Z.map((z, i) => 60 + 30 * x1[i] + c.value * x2[i] + 15 * z[2]);
      const s = mols(x1.map(v => [v]), y), m = mols(x1.map((v, i) => [v, x2[i]]), y), d = mols(x1.map(v => [v]), x2).b[1];
      const lo = Math.min(...y) - 10, hi = Math.max(...y) + 10, my = KT.tools.mean(y), mx = KT.tools.mean(x1);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 6], label: 'Debt / EBITDA', format: n0 }, y: { domain: [lo, hi], label: 'Spread, basis points', format: n0 }, legend: [{ label: 'line with debt only', color: C2 }, { label: 'slope of debt with size held constant', color: C3 }], series: [{ type: 'points', data: x1.map((v, i) => [v, y[i]]), color: C1, r: 3.5 }, { type: 'line', data: [0, 6].map(v => [v, s.b[0] + s.b[1] * v]), color: C2, width: 3 }, { type: 'line', data: [0, 6].map(v => [v, my + m.b[1] * (v - mx)]), color: C3, width: 3, dash: '6 4' }] });
      f.out.innerHTML = `<span>Slope of debt alone: <b>${n1(s.b[1])}</b></span><span>Slope of debt next to size: <b>${n1(m.b[1])}</b></span><span>True value: <b>30</b></span>`;
      explain(f.calc, [
        ['Regression with one variable:', T`\hat Y = ${F(s.b[0], 1)} ${s.b[1] < 0 ? '-' : '+'} ${F(Math.abs(s.b[1]), 1)}\,X_1`],
        ['Regression with two variables:', T`\hat Y = ${F(m.b[0], 1)} ${m.b[1] < 0 ? '-' : '+'} ${F(Math.abs(m.b[1]), 1)}\,X_1 ${m.b[2] < 0 ? '-' : '+'} ${F(Math.abs(m.b[2]), 1)}\,X_2`],
        ['When debt is one unit higher, size also differs, on average by this much:', T`d = ${F(d, 2)}`],
        ['The simple slope swallowed this as well:', T`${F(m.b[1], 1)} + ${FP(m.b[2], 1)}\cdot ${FP(d, 2)} = ${F(m.b[1] + m.b[2] * d, 1)}`],
        ['The simple slope is not a wrong calculation, but an answer to another question: how much higher is the spread of companies with more debt, together with everything that goes with it?', null],
      ]);
    }
    upd();
  }

  function vizJunk(root) {
    const f = frame(root, 'Let us add nonsense to the model', '40 companies. Only the first two variables matter. From the third on every added variable is pure random noise. Watch the four measures.');
    const k = slider(f.ctr, { label: 'Variables in the model', min: 1, max: 14, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Noise of the data', min: 0.5, max: 4, step: 0.5, value: 2, format: n1 }, upd);
    const R = rng(12), X = Array.from({ length: 40 }, () => Array.from({ length: 14 }, () => normal(R))), E = X.map(() => normal(R));
    function upd() {
      const y = X.map((x, i) => 1 + 1.2 * x[0] + 0.9 * x[1] + s.value * E[i]), M = Array.from({ length: 14 }, (_, j) => mols(X.map(x => x.slice(0, j + 1)), y)), m = M[k.value - 1], ic = (o, w) => 40 * Math.log(o.sse / 40) + w * (o.k + 1);
      const A = M.map(o => ic(o, 2)), B = M.map(o => ic(o, Math.log(40))), bA = A.indexOf(Math.min(...A)) + 1, bB = B.indexOf(Math.min(...B)) + 1;
      const a = document.createElement('div'), b = document.createElement('div'), all = [...A, ...B], pad = (Math.max(...all) - Math.min(...all)) * 0.08; f.plot.replaceChildren(a, b);
      const lowest = Math.min(-0.05, ...M.map(o => o.adj));
      draw(a, { height: 210, autoFit: false, x: { domain: [1, 14], label: 'Number of variables', format: n0 }, y: { domain: [lowest, 1], label: 'R²', format: n1 }, legend: [{ label: 'R²', color: C1 }, { label: 'adjusted R²', color: C3 }], series: [{ type: 'vline', value: k.value, color: MUTED }, { type: 'line', data: M.map(o => [o.k, o.r2]), color: C1, width: 3 }, { type: 'line', data: M.map(o => [o.k, o.adj]), color: C3, width: 3 }] });
      draw(b, { height: 210, autoFit: false, x: { domain: [1, 14], label: 'Number of variables', format: n0 }, y: { domain: [Math.min(...all) - pad, Math.max(...all) + pad], label: 'Lower is better', format: n0 }, legend: [{ label: 'AIC', color: C4 }, { label: 'BIC', color: C2 }], series: [{ type: 'vline', value: k.value, color: MUTED }, { type: 'line', data: A.map((v, i) => [i + 1, v]), color: C4, width: 3 }, { type: 'line', data: B.map((v, i) => [i + 1, v]), color: C2, width: 3 }, { type: 'points', data: [[bA, A[bA - 1]]], color: C4, r: 6 }, { type: 'points', data: [[bB, B[bB - 1]]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>R²: <b>${n3(m.r2)}</b></span><span>Adjusted: <b>${n3(m.adj)}</b></span><span>AIC is lowest with <b>${bA}</b>, BIC with <b>${bB}</b> variables</span>`;
      explain(f.calc, [
        ['Unexplained part of the model:', T`SSE = ${F(m.sse, 1)},\quad SST = ${F(m.sst, 1)},\quad R^2 = 1 - \frac{${F(m.sse, 1)}}{${F(m.sst, 1)}} = ${F(m.r2, 3)}`],
        ['Adjustment for the number of variables:', T`\bar R^2 = 1 - \frac{39}{40 - ${m.k} - 1}\cdot(1 - ${F(m.r2, 3)}) = ${F(m.adj, 3)}`],
        ['Information criteria:', T`\begin{aligned}AIC &= 40\ln\tfrac{${F(m.sse, 1)}}{40} + 2\cdot ${m.k + 1} = ${F(ic(m, 2), 1)}\\ BIC &= 40\ln\tfrac{${F(m.sse, 1)}}{40} + ${F(Math.log(40), 2)}\cdot ${m.k + 1} = ${F(ic(m, Math.log(40)), 1)}\end{aligned}`],
        ['R² never falls when a variable is added, not even with noise. BIC punishes each variable with ln(n) instead of 2, so it chooses the shorter model or the same one.', null],
      ]);
    }
    upd();
  }

  function vizNest(root) {
    const f = frame(root, 'Is it worth keeping two more variables?', 'The full model has three variables, the short one only the first. The question is whether the unexplained part has fallen by more than chance alone would explain.');
    const R = slider(f.ctr, { label: 'SSE of the restricted model, thousand', min: 168, max: 260, step: 1, value: 201, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Observations', min: 15, max: 200, step: 5, value: 60, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Excluded variables', min: 1, max: 3, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const v = n.value - 4, x = (R.value - 168) / q.value / (168 / v), c = fInv(0.95, q.value, v), p = 1 - fCdf(x, q.value, v), hi = Math.max(8, x * 1.15), g = linspace(0.02, hi, 200), y = z => Math.min(1.2, fPdf(z, q.value, v));
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, hi], label: 'F-statistic', format: KT.tools.an }, y: { domain: [0, 1.25], label: 'Density if H₀ is true', format: KT.tools.an }, legend: [{ label: 'rejection region (5%)', color: C2 }, { label: 'our statistic', color: C4 }], series: [{ type: 'area', data: g.filter(z => z >= c).map(z => [z, y(z)]), base: 0, color: C2, opacity: 0.4 }, { type: 'line', data: g.map(z => [z, y(z)]), color: C1, width: 3 }, { type: 'vline', value: c, color: C2 }, { type: 'vline', value: x, color: C4 }] });
      f.out.innerHTML = `<span>F = <b>${n2(x)}</b></span><span>Critical value: <b>${n2(c)}</b></span><span>p-value: <b>${p < 0.0005 ? 'below 0.1%' : p1(p)}</b></span><span>${x > c ? 'Keep the variables: at least one is useful' : 'The short model is enough'}</span>`;
      explain(f.calc, [
        ['Improvement per excluded variable:', T`\frac{${R.value} - 168}{${q.value}} = ${F((R.value - 168) / q.value, 1)}`],
        ['Noise per degree of freedom of the full model:', T`\frac{168}{${n.value} - 3 - 1} = ${F(168 / v, 3)}`],
        ['Their ratio:', T`F = \frac{${F((R.value - 168) / q.value, 1)}}{${F(168 / v, 3)}} = ${F(x, 2)}\qquad (df = ${q.value},\ ${v})`],
        ['One-tailed test: a large F counts against the null hypothesis. “At least one” does not tell which one.', null],
      ]);
    }
    upd();
  }

  function vizPred(root) {
    const f = frame(root, 'What spread would the model give?', 'Set the data of a company. The estimated model: spread = 95 + 38 · debt − 6 · coverage − 12 · ln(size).');
    const d = slider(f.ctr, { label: 'Debt / EBITDA', min: 0, max: 7, step: 0.5, value: 3, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Interest coverage', min: 1, max: 15, step: 0.5, value: 5, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Size, million', min: 100, max: 20000, step: 100, value: 1000, format: n0 }, upd);
    function upd() {
      const l = Math.log(s.value), X = [['Intercept', 95], ['Debt', 38 * d.value], ['Interest coverage', -6 * c.value], ['ln(size)', -12 * l]], y = X.reduce((a, x) => a + x[1], 0), M = 400;
      let z = 0; const lo = Math.min(0, y), rows = X.map(([t, v]) => { const a = Math.min(z, z + v); z += v; return { label: t, off: Math.max(0, (a + 60) / M * 100), w: Math.abs(v) / M * 100, color: v < 0 ? C3 : C2, text: KT.tools.sp(n0)(v) }; });
      f.plot.innerHTML = bars([...rows, { label: 'Forecast', off: Math.max(0, (Math.min(0, y) + 60) / M * 100), w: Math.abs(y) / M * 100, color: C1, text: n0(y) }]);
      f.out.innerHTML = `<span>Expected spread: <b>${n0(y)} basis points</b></span><span>Standard error of the regression: <b>54.8</b></span>${lo < 0 ? '<span>Negative spread: we are outside the range of the data</span>' : ''}`;
      explain(f.calc, [
        ['Size enters with its logarithm:', T`\ln(${F(s.value, 0)}) = ${F(l, 3)}`],
        ['Every coefficient is used, also the one that is not significant:', T`95 + 38\cdot ${F(d.value, 1)} - 6\cdot ${F(c.value, 1)} - 12\cdot ${F(l, 3)} = ${F(y, 1)}`],
        ['The actual spread of a single company may easily differ by a hundred points: the standard error of the regression alone is 54.8, to which the uncertainty of the coefficients and of the inputs is added.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2q/regression', level: 'II',
    kicker: 'CFA Level II · Quantitative Methods',
    title: 'Multiple Regression',
    lead: 'A company pays 150 basis points more for its loans than another one. Is it because of its debt, its size, or its weak interest coverage? All three differ at the same time, so one variable alone gives a misleading answer. Multiple regression separates the effects, and tells how much of the separation can be believed.',
    tex: T`Y_i = b_0 + \htmlClass{c-beta}{b_1}X_{1i} + \htmlClass{c-beta}{b_2}X_{2i} + \dots + \htmlClass{c-beta}{b_k}X_{ki} + \htmlClass{c-prem}{\varepsilon_i}`,
    legend: [['c-beta', 'partial slopes: effect of one variable, the others held constant'], ['c-prem', 'what the model does not explain']],
    story: [
      ['mr-part', '<path d="M14 54 V8 M14 54 H108" stroke="currentColor" stroke-width="3"/><path d="M22 48 L96 14" stroke="currentColor" stroke-width="4" fill="none"/><path d="M22 42 L96 28" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="7 5" fill="none"/>', 'Partial slope', 'Holding the rest constant'],
      ['mr-fit', '<rect x="14" y="24" width="92" height="18" fill="none" stroke="currentColor" stroke-width="3"/><rect x="14" y="24" width="60" height="18" fill="var(--hero-accent)"/>', 'Goodness of fit', 'ANOVA, adjusted R², AIC, BIC'],
      ['mr-joint', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="12" y="10" width="96" height="44"/><rect x="22" y="20" width="40" height="24"/></g><path d="M72 32 H98" stroke="var(--hero-accent)" stroke-width="5"/>', 'Joint tests', 'Full and restricted model'],
      ['mr-pred', '<path d="M12 50 L64 26" stroke="currentColor" stroke-width="4"/><path d="M64 26 L104 8" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 5"/><circle cx="104" cy="8" r="5" fill="var(--hero-accent)"/>', 'Prediction', 'Every coefficient counts'],
    ],
    secs: [
      ['mr-theory', 'Theory', 'Theory: several causes at once', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dependent variable (Y)</b><p>What we want to explain, for example the credit spread.</p></div>
<div><b>Independent variables (X)</b><p>What we explain it with: debt, coverage, size.</p></div>
<div><b>Partial slope coefficient</b><p>Change of Y if one X grows by one unit and the other X’s do not change.</p></div>
<div><b>Residual</b><p>Observed Y minus the Y given by the estimated equation.</p></div>
<div><b>p-value</b><p>The lowest significance level at which the null hypothesis can be rejected.</p></div>
<div><b>Nested models</b><p>One contains all the variables of the other, and some more.</p></div>
<div><b>Overfitting</b><p>The model has learnt the noise as well.</p></div>
<div><b>Parsimonious</b><p>As few variables as possible for the same knowledge.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1886 Francis Galton already compared the height of children with both parents. The question of “how much belongs to whom” was solved by <b>George Udny Yule</b>: in 1899 he examined with several variables at once whether poor relief increased poverty in English districts, or old age and population growth only moved together with it. He himself warned in a footnote that “due to” should strictly be read as “associated with”. The warning has not aged. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: comparing what is comparable</h3>
<p>We would like to see two companies of the same size and the same coverage which differ only in their debt. There are rarely two such companies. Regression produces this comparison from many different ones by calculation. What it can do depends on how independently the variables have moved in the data.</p>
<h3>Three uses</h3>
<table class="t"><tr><th>Purpose</th><th>Example</th></tr>
<tr><td><b>Finding relationships</b></td><td>What moves the returns of small companies?</td></tr>
<tr><td><b>Forecasting</b></td><td>What spread can a new issuer expect?</td></tr>
<tr><td><b>Testing a theory</b></td><td>Do more intangible assets mean a higher credit risk premium?</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Linear relationship</b> between Y and the X’s (they may be transformed). Otherwise the slope is an average of different slopes, true nowhere.</p>
<p><b>2. Constant variance of errors, independent of each other.</b> Without these the coefficients may still be good, but their standard errors, and thus every test, are not.</p>
<p><b>3. Normally distributed errors.</b> Needed for tests in small samples.</p>
<p><b>4. The X’s are not random, and no X is an exact linear combination of the others.</b> Otherwise the computer could not divide the effect between them, like a bill paid by two people always in the same proportion.</p>
</div>
<p>What happens if one of them fails, and how it is noticed, is in the <a href="#/cfa2q/diagnostics">next chapter</a>. The case of one variable is explained at <a href="#/cfa1/regression">Level I</a>.</p>`],
      ['mr-part', 'Partial slope', 'Partial slope: one variable changes, the others stand still', T`
<p>Our example runs through the chapter: the credit spread of 60 companies in basis points, explained by three variables.</p>
<table class="t"><tr><th></th><th>Coefficient</th><th>Standard error</th><th>t</th><th>p-value</th></tr>
<tr><td>Intercept</td><td>95</td><td>40</td><td>2.38</td><td>2.1%</td></tr>
<tr><td>Debt / EBITDA</td><td>38</td><td>9.5</td><td>4.00</td><td>below 0.1%</td></tr>
<tr><td>Interest coverage</td><td>−6</td><td>2.5</td><td>−2.40</td><td>2.0%</td></tr>
<tr><td>ln(size)</td><td>−12</td><td>8</td><td>−1.50</td><td>13.9%</td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">What does 38 mean?</span><p>With one unit more debt the spread is expected to be 38 points higher, <b>if coverage and size are the same</b>.</p></div>
<div class="fcard"><span class="flabel">And 95?</span><p>The value if every X is zero. Such a company does not exist, so it has no meaning on its own.</p></div>
<div class="fcard"><span class="flabel">Significance of one coefficient</span>$$\small t = \frac{\hat b_j - B_j}{s_{\hat b_j}},\quad df = n - k - 1$$</div>
</div>
<viz part>
<div class="box warn"><p>If a new variable is added, the old slopes change too. This is not an error. The coefficient of debt answers a different question with and without size.</p></div>
<h3>Residual plots: a first look at the patient</h3>
<table class="t"><tr><th>What do we plot?</th><th>Healthy</th><th>Suspicious</th></tr>
<tr><td>residuals against the predicted Y</td><td>even cloud around zero</td><td>funnel: changing variance; arc: not linear</td></tr>
<tr><td>residuals against each X</td><td>no pattern</td><td>pattern: the variable enters in the wrong form</td></tr>
<tr><td>Q-Q plot: standardised residuals against the normal distribution</td><td>points on the diagonal</td><td>ends bend away: fat tails. Of normal data only 5% lie below −1.65.</td></tr></table>`],
      ['mr-fit', 'Goodness of fit', 'How good is the whole model?', T`
<table class="t"><tr><th>ANOVA table</th><th>Degrees of freedom</th><th>Sum of squares</th><th>Mean square</th></tr>
<tr><td>Regression</td><td>k = 3</td><td>RSS = 312,000</td><td>MSR = 104,000</td></tr>
<tr><td>Error</td><td>n − k − 1 = 56</td><td>SSE = 168,000</td><td>MSE = 3,000</td></tr>
<tr><td>Total</td><td>n − 1 = 59</td><td>SST = 480,000</td><td></td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Explained part</span>$$R^2 = \frac{RSS}{SST} = \frac{312}{480} = 0.65$$</div>
<div class="fcard"><span class="flabel">Adjusted for the number of variables</span>$$\footnotesize\bar R^2 = 1 - \frac{n - 1}{n - k - 1}(1 - R^2)$$<p>Here 0.631.</p></div>
<div class="fcard"><span class="flabel">Standard error of the regression</span>$$SEE = \sqrt{MSE} = 54.8$$</div>
<div class="fcard"><span class="flabel">Akaike: for forecasting</span>$$\footnotesize AIC = n\ln\frac{SSE}{n} + 2(k + 1)$$</div>
<div class="fcard"><span class="flabel">Bayesian (Schwarz): for the best fitting short model</span>$$\footnotesize BIC = n\ln\frac{SSE}{n} + \ln(n)(k + 1)$$</div>
</div>
<viz junk>
<details class="derive"><summary>When does the adjusted R² rise? If the |t| of the new variable is above 1</summary><p>The adjusted R² rises exactly if MSE = SSE/(n − k − 1) falls. With one new variable F = t² = (SSE<sub>old</sub> − SSE<sub>new</sub>)/MSE<sub>new</sub>. A little rearranging gives SSE<sub>old</sub>/(n − k) = MSE<sub>new</sub>·(n − k − 1 + t²)/(n − k), where k is the number of variables of the new model. This is larger than MSE<sub>new</sub> exactly if t² > 1. For significance about 2 is needed, so a rising adjusted R² does not mean that the new variable is significant.</p></details>
<div class="box key"><p>AIC and BIC can only be compared between models with the <b>same dependent variable</b> and the same data. Their value alone means nothing; only the difference counts, and the lower one is better.</p></div>`],
      ['mr-joint', 'Joint tests', 'Are several variables useful together?', T`
<p>The size variable alone was not significant. Is it to be thrown out? And what if we threw out coverage as well? Individual t-tests may mislead here, because correlated variables take the credit away from each other. The <b>F-test of nested models</b> asks about the whole group at once.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Group of q variables</span>$$\footnotesize F = \frac{(SSE_R - SSE_U)/q}{SSE_U/(n - k - 1)}$$</div>
<div class="fcard"><span class="flabel">The whole model (q = k)</span>$$\footnotesize F = \frac{RSS/k}{SSE/(n - k - 1)} = \frac{MSR}{MSE}$$</div>
<div class="fcard"><span class="flabel">Hypotheses</span><p>H₀: every excluded coefficient is zero. Hₐ: at least one is not.</p></div>
</div>
<ol class="steps">
<li><b>Restricted model</b><p>With debt only: SSE = 201,000.</p></li>
<li><b>Unrestricted (full) model</b><p>With all three: SSE = 168,000.</p></li>
<li><b>Statistic</b><p>$F = \dfrac{(201 - 168)/2}{168/56} = \dfrac{16.5}{3} = 5.5$</p></li>
<li><b>Decision</b><p>The critical value with 2 and 56 degrees of freedom is 3.16. We reject H₀: coverage and size together are useful.</p></li>
</ol>
<viz nest>
<p>The whole model: F = 104,000 / 3,000 = 34.7, against a critical value of 2.77. At least one slope is not zero.</p>`],
      ['mr-pred', 'Prediction', 'Prediction', T`
<div class="fcard">$$\hat Y = \hat b_0 + \hat b_1\hat X_1 + \hat b_2\hat X_2 + \dots + \hat b_k\hat X_k$$</div>
<viz pred>
<div class="box warn"><p>Common exam trap: only one coefficient is significant. For the forecast the <b>whole</b> equation is still used. If we want to leave out a variable, the model has to be estimated again, and the other coefficients will change.</p></div>
<h3>Where does the uncertainty of a forecast come from?</h3>
<table class="t"><tr><th>Source</th><th>Can it be reduced?</th></tr>
<tr><td>Error term of the model (SEE)</td><td>with a better model only</td></tr>
<tr><td>Estimated and not true coefficients</td><td>with more data</td></tr>
<tr><td>The future X’s are also forecasts</td><td>with better input forecasts</td></tr></table>`],
      ['mr-prac', 'In practice', 'How is it done in practice? A pricing model for new bonds', T`
<ol class="steps">
<li><b>Question</b><span class="who">bond desk</span><p>“At what spread will the market buy the new issue?”</p></li>
<li><b>Theory first</b><span class="who">analyst</span><p>Writes down before looking at the data what should matter and with which sign: debt +, coverage −, size −.</p></li>
<li><b>Data</b><p>60 outstanding bonds, all from the same day and of similar maturity. Data of two companies are wrong: a decimal point has slipped.</p></li>
<li><b>Estimation, plots</b><p>Signs are as expected. The residuals are even.</p></li>
<li><b>Short or long model?</b><p>F = 5.5, AIC falls from 491 to 484. The long one stays.</p></li>
<li><b>Test on new data</b><p>On 15 bonds not used the typical error is 60 points, hardly larger than 54.8.</p></li>
<li><b>Answer</b><p>“Around 96 points, but between 40 and 150 nothing would surprise me. The conversation with investors will be worth more than the third decimal.”</p></li>
</ol>`],
    ],
    deals: {},
    viz: { part: vizPart, junk: vizJunk, nest: vizNest, pred: vizPred },
    qa: [
      ['How is a slope coefficient of a multiple regression interpreted?', 'It is the expected change in the dependent variable for a one-unit change in the given independent variable, holding the other independent variables constant. That is why it is called a partial slope. If a correlated variable is added or removed, it changes, because then something else is held constant. For example the slope of debt is 38 next to size, but higher without it, because it also contains the effect of small size.', ['one unit', 'others constant', 'changes with the variables included']],
      ['Why is R² not enough for choosing between models?', 'Because it never falls when a variable is added, even if that is random noise, so the longest model would always win. The adjusted R² takes into account the degrees of freedom, AIC and BIC punish every variable. Even these do not say anything about whether the relationship is significant or makes economic sense. Therefore an F-test, out-of-sample testing and a theoretical reason are needed as well.', ['never falls', 'penalty for variables', 'F-test, new data, reason']],
      ['What is the difference between AIC and BIC?', 'Both start from the unexplained variation, and add a penalty for the number of parameters. The penalty is 2 for AIC, and ln(n) for BIC, which is larger if there are at least eight observations. So BIC prefers shorter models. AIC is preferred if the purpose is forecasting, BIC if the purpose is the best goodness of fit. The lower value is better for both.', ['2 or ln(n)', 'BIC shorter', 'forecast or fit', 'lower is better']],
      ['When do we use a joint F-test instead of t-tests?', 'When we ask whether several variables together add to the model. If the variables are correlated with each other, their individual t-statistics may be low, although together they explain a lot. The F-test compares the SSE of the restricted and the full model. It is one-tailed, and in the case of rejection it only says that at least one of the coefficients is not zero.', ['group of variables', 'correlated X’s', 'SSE comparison', 'one-tailed']],
      ['Why do we use non-significant coefficients in a forecast?', 'Because the coefficients were estimated together, assuming that all variables are in the model. If we simply left out one term, the others would no longer be the least squares estimates, and the forecast would be biased. The correct way is to re-estimate the shorter model, and forecast with its new coefficients.', ['estimated together', 're-estimate', 'other slopes change']],
    ],
    probs: [
      ['ANOVA', '60 monthly returns are explained with four variables. SST = 520, SSE = 208. Calculate R², adjusted R², SEE and F.', [
        ['R²', T`$$1 - \frac{208}{520} = 0.60$$`],
        ['Adjusted', T`$$1 - \frac{59}{55}\cdot 0.40 = 0.571$$`],
        ['SEE', T`$$MSE = \frac{208}{55} = 3.782,\qquad SEE = 1.94$$`],
        ['F', T`$$\frac{312/4}{3.782} = 20.6$$ Critical value about 2.54: the model as a whole is significant.`]]],
      ['Two more variables', 'With two further variables R² of the previous model becomes 0.61. Which one is better by adjusted R²? Are the two variables jointly significant (critical value 3.17)?', [
        ['Adjusted R²', T`$$1 - \frac{59}{53}\cdot 0.39 = 0.566 \lt 0.571$$ The shorter one is better.`],
        ['SSE of the long model', T`$$0.39\cdot 520 = 202.8$$`],
        ['F-test', T`$$\frac{(208 - 202.8)/2}{202.8/53} = \frac{2.6}{3.826} = 0.68$$ Not significant.`]]],
      ['AIC and BIC', 'n = 60. Short model (k = 1): SSE = 201,000. Long model (k = 3): SSE = 168,000.', [
        ['Short', T`$$\small\begin{aligned}AIC &= 60\ln 3350 + 2\cdot 2 = 491.0\\ BIC &= 60\ln 3350 + 4.094\cdot 2 = 495.2\end{aligned}$$`],
        ['Long', T`$$\small\begin{aligned}AIC &= 60\ln 2800 + 2\cdot 4 = 484.2\\ BIC &= 60\ln 2800 + 4.094\cdot 4 = 492.6\end{aligned}$$`],
        ['Decision', 'The long model is better by both.']]],
      ['Confidence interval', 'Coefficient of debt 38, standard error 9.5, n = 60, k = 3, critical value 2.003. Is it different from zero, and from 50?', [
        ['Interval', T`$$38\pm 2.003\cdot 9.5 = [19.0;\ 57.0]$$`],
        ['Zero', 'Outside the interval: significant.'],
        ['50', T`$$t = \frac{38 - 50}{9.5} = -1.26$$ Inside: it cannot be excluded that the true effect is 50.`]]],
      ['Forecast', 'Debt/EBITDA 4, coverage 3, size 500 million. What spread does the model give? By how much would it be lower with half the debt and all else unchanged?', [
        ['Logarithm', T`$$\ln 500 = 6.215$$`],
        ['Forecast', T`$$95 + 38\cdot 4 - 6\cdot 3 - 12\cdot 6.215 = 154.4$$`],
        ['Half the debt', T`$$38\cdot 2 = 76\ \text{points lower}$$ In reality coverage would improve too, so the fall would be larger.`]]],
    ],
    vignette: '<p><b>Case.</b> Dana Orlov explains the yearly return of 90 funds (%) with three variables: expense ratio (%), logarithm of assets, and years of experience of the manager.</p><p>Results: SST = 1,800, SSE = 1,290. Coefficients (standard errors): intercept 9.0 (2.5), expense ratio −1.8 (0.6), ln(assets) −0.40 (0.25), experience 0.05 (0.06). Using only the expense ratio, SSE = 1,353. Critical values at 5%: t = 1.99, F(3, 86) = 2.71, F(2, 86) = 3.10.</p>',
    mcq: [
      ['R² of the model is closest to:', ['0.28', '0.40', '0.72'], 0, '1 − 1290/1800 = 0.283.'],
      ['Adjusted R² is closest to:', ['0.258', '0.275', '0.283'], 0, '1 − (89/86)·0.7167 = 0.258.'],
      ['The F-statistic of the whole model is closest to:', ['2.1', '11.3', '34.0'], 1, '(510/3)/(1290/86) = 170/15 = 11.3.'],
      ['How many slope coefficients are significant at 5%?', ['one', 'two', 'three'], 0, 't-values: −3.0, −1.6, 0.83.'],
      ['F of the joint test of assets and experience:', ['2.1, they are not jointly significant', '4.2, they are jointly significant', '31.5, they are jointly significant'], 0, '(63/2)/15 = 2.1 < 3.10.'],
      ['Meaning of −1.8:', ['if the expense ratio is one point higher, the expected return is 1.8 points lower, with the same assets and experience', 'costs explain 1.8% of returns', 'if costs are one point higher, returns are 1.8 points lower, whatever else changes'], 0, 'Partial slope.'],
      ['Forecast for a fund with an expense ratio of 1%, ln(assets) = 6 and 10 years of experience:', ['5.3%', '7.2%', '7.7%'], 0, '9 − 1.8 − 2.4 + 0.5 = 5.3.'],
      ['Orlov adds a random variable. Certain to happen:', ['adjusted R² rises', 'R² does not fall', 'AIC falls'], 1, 'Another variable can never increase the sum of squared errors. Adjusted R² and AIC contain a penalty and may deteriorate.'],
      ['For choosing a forecasting model it is best to use:', ['the highest R²', 'the lowest AIC', 'the highest BIC'], 1, 'AIC weighs fit against the number of variables and is geared to forecasting. R² always favours the largest model.'],
      ['95% interval of the coefficient of the expense ratio:', ['−3.0 to −0.6', '−2.4 to −1.2', '−1.8 to 0.6'], 0, '−1.8 ± 1.99·0.6.'],
      ['The points of the Q-Q plot bend away from the diagonal at both ends. This suggests:', ['changing variance', 'fat tails', 'correlated X’s'], 1, 'Residuals are not normal.'],
      ['Two models can be compared with BIC if:', ['they have the same dependent variable', 'they have the same number of variables', 'they are nested'], 0, 'The criteria measure how well the same quantity is explained. The models need neither be nested nor have the same number of variables.'],
    ],
    sum: {
      formulas: [['how much is explained', T`$R^2 = 1 - \dfrac{SSE}{SST}$`, 'never falls with new variables'], ['adjusted', T`$1 - \dfrac{n-1}{n-k-1}(1 - R^2)$`, 'rises if |t| of the new variable > 1'], ['which model for forecasting', T`$AIC = n\ln\frac{SSE}{n} + 2(k+1)$`, 'lower is better'], ['which model fits best', T`$BIC = n\ln\frac{SSE}{n} + \ln(n)(k+1)$`, 'larger penalty'], ['several coefficients at once', T`$F = \dfrac{(SSE_R - SSE_U)/q}{SSE_U/(n-k-1)}$`, 'one-tailed'], ['the whole model', T`$F = \dfrac{MSR}{MSE}$`, 'k and n − k − 1']],
      mistakes: [['“Debt raises the spread by 38.”', 'Holding the other variables constant.'], ['Leaving out non-significant terms from the forecast.', 'Use the full equation or re-estimate.'], ['Two-tailed F-test.', 'One-tailed.'], ['Higher R² = better model.', 'Adjusted R², AIC, BIC, new data.']],
      terms: [['partial slope coefficient', 'effect of one X with the others constant'], ['nested models', 'one contains the other'], ['unrestricted model', 'the longer one'], ['parsimonious', 'short, with enough explanatory power'], ['Q-Q plot', 'comparison of residuals with the normal distribution'], ['overfitting', 'the model has learnt noise']],
      goals: [['Uses of multiple regression, formulating the model', '<a href="#mr-theory">Theory</a>'], ['Interpreting coefficients', '<a href="#mr-part">Part 1</a>, T1'], ['Assumptions and residual plots', '<a href="#mr-theory">Theory</a>, <a href="#mr-part">Part 1</a>'], ['ANOVA and goodness of fit', '<a href="#mr-fit">Part 2</a>, T2–T3, P1–P3'], ['Joint hypotheses', '<a href="#mr-joint">Part 3</a>, T4, P2'], ['Prediction', '<a href="#mr-pred">Part 4</a>, T5, P5']],
      note: 'Second half of the same reading: <a href="#/cfa2q/diagnostics">Regression Diagnostics and Extensions</a>. The same in 2026 and in 2027.',
    },
    defs: { b0: ['Intercept', 'Y if every X is zero.'], b: ['Partial slope', 'Effect of one X with the others held constant.'], e: ['Error term', 'What the model does not explain.'], n: ['Number of observations', ''], k: ['Number of independent variables', ''], q: ['Number of excluded variables', ''], SSE: ['Sum of squared errors', 'Unexplained variation.'], SST: ['Total sum of squares', 'Total variation of Y.'], RSS: ['Regression sum of squares', 'Explained variation.'], MSE: ['Mean squared error', 'SSE / (n − k − 1).'], MSR: ['Mean regression sum of squares', 'RSS / k.'], R2: ['Coefficient of determination', 'Explained part of the variation.'], SR: ['SSE of the restricted model', ''], SU: ['SSE of the unrestricted model', ''], sb: ['Standard error of the coefficient', ''], B: ['Assumed value', 'Usually zero.'], Yh: ['Predicted value', ''] },
    symbols: [['b_0', 'b0'], [/\\hat b_[0-9jk]/, 'b'], [/(?<![A-Za-z\\ ])b_[1-9k]/, 'b'], [T`\varepsilon_i`, 'e'], ['SSE_R', 'SR'], ['SSE_U', 'SU'], ['SSE', 'SSE'], ['SST', 'SST'], ['RSS', 'RSS'], ['MSE', 'MSE'], ['MSR', 'MSR'], [T`\bar R^2`, 'R2'], ['R^2', 'R2'], [T`s_{\hat b_j}`, 'sb'], ['B_j', 'B'], [T`\hat Y`, 'Yh']],
    terms: [['credit spread', 'Extra yield above government bonds, compensation for credit risk.'], ['basis points', 'Hundredths of a percent.'], ['interest coverage', 'How many times operating profit covers interest.'], ['EBITDA', 'Profit before interest, taxes, depreciation and amortisation.'], ['degrees of freedom', 'Number of independent pieces of information left after the estimation.'], ['out-of-sample', 'On data not used in the estimation.'], ['issuer', 'The one who sells the bond and owes the money.']],
  });
})();
