/* FRM Part I · Quantitative Analysis · Regression Diagnostics
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizOmit(root) {
    const f = frame(root, 'Omitted variable bias', 'True model: Y = 0.5·X₁ + δ·X₂ + shock. X₂ is left out.');
    const d = slider(f.ctr, { label: 'True effect of X₂', min: -1, max: 1, step: 0.1, value: 0.6, format: s1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of X₁ and X₂', min: -0.9, max: 0.9, step: 0.05, value: 0.5, format: s2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of X₂ relative to X₁', min: 0.5, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const c = r.value * s.value, e = 0.5 + d.value * c, X = linspace(-0.9, 0.9, 50), g = x => 0.5 + d.value * x * s.value;
      draw(f.plot, { height: 200, x: { domain: [-0.9, 0.9], label: 'Correlation of X₁ and X₂', format: s1 }, y: { domain: [-1.5, 2.5], label: 'What the slope of X₁ converges to', format: n1 }, legend: [{ label: 'true effect 0.5', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'hline', value: 0.5, color: C4 }, { type: 'points', data: [[r.value, e]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Slope converges to <b>${n2(e)}</b></span><span>Bias: <b>${s2(e - 0.5)}</b></span>`;
      explain(f.calc, [
        ['Regression of X₂ on X₁ has the slope:', T`\frac{\text{Cov}(X_1,X_2)}{\text{Var}(X_1)} = ${FP(r.value, 2)}\cdot ${F(s.value, 1)} = ${F(c, 2)}`],
        ['Bias:', T`${FP(d.value, 1)}\cdot ${FP(c, 2)} = ${F(e - 0.5, 2)}`],
        ['No bias if the omitted variable has no effect or is uncorrelated with X₁. More data do not help: the estimate converges to the wrong value.', null],
      ]);
    }
    upd();
  }

  function vizHet(root) {
    const f = frame(root, 'Heteroskedasticity', 'Company losses against company size. The scatter grows with X. True slope 0.5.');
    const h = slider(f.ctr, { label: 'Growth of the scatter with X', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Observations', min: 50, max: 400, step: 50, value: 200, format: n0 }, upd);
    function upd() {
      const R = rng(13), D = Array.from({ length: n.value }, () => { const x = 0.2 + 4 * R(); return [x, 1 + 0.5 * x + 0.6 * ((x / 2.2) ** h.value) * normal(R)]; }), m = mols(D.map(d => [d[0]]), D.map(d => d[1])), mx = mean(D.map(d => d[0])), sx = D.reduce((u, d) => u + (d[0] - mx) ** 2, 0), w = Math.sqrt(D.reduce((u, d, i) => u + ((d[0] - mx) * m.e[i]) ** 2, 0)) / sx, a = mols(D.map(d => [d[0], d[0] ** 2]), m.e.map(e => e * e)), LM = n.value * a.r2, c = chiInv(0.95, 2);
      draw(f.plot, { height: 230, x: { domain: [0, 4.4], label: 'X', format: n0 }, y: { domain: [-5, 5], label: 'Residual', format: n0 }, series: [{ type: 'points', data: D.map((d, i) => [d[0], Math.max(-5, Math.min(5, m.e[i]))]), color: C1, r: 2.8 }, { type: 'hline', value: 0, color: C4 }] });
      f.out.innerHTML = `<span>White test: <b>${n1(LM)}</b> (critical ${n2(c)}): <b>${LM > c ? 'heteroskedastic' : 'no evidence'}</b></span><span>Usual standard error: <b>${n4(m.se[1])}</b>, robust: <b>${n4(w)}</b></span>`;
      explain(f.calc, [
        ['Squared residuals regressed on X and X²:', T`n\cdot R^2_{aux} = ${n.value}\cdot ${F(a.r2, 3)} = ${F(LM, 1)}`],
        ['Slope of this sample:', T`\hat\beta = ${F(m.b[1], 2)},\quad t_{usual} = ${F(m.t[1], 1)},\quad t_{robust} = ${F(m.b[1] / w, 1)}`],
        ['The slope itself remains unbiased. Wrong are the usual standard errors, and OLS is no longer the most precise method.', null],
      ]);
    }
    upd();
  }

  function vizVif(root) {
    const f = frame(root, 'Multicollinearity', 'Two explanatory variables, each with a true coefficient of 1.');
    const r = slider(f.ctr, { label: 'Correlation of X₁ and X₂', min: 0, max: 0.99, step: 0.01, value: 0.9, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Observations', min: 20, max: 300, step: 10, value: 60, format: n0 }, upd);
    function upd() {
      const v = 1 / (1 - r.value ** 2), se = Math.sqrt(4 * v / n.value), X = linspace(0, 0.99, 100), top = 25, ss = Math.sqrt(4 * 2 * (1 + r.value) / ((2 * (1 + r.value)) ** 2 * n.value));
      draw(f.plot, { height: 200, x: { domain: [0, 1], label: 'Correlation', format: n1 }, y: { domain: [0, top], label: 'Variance inflation factor', format: n0 }, legend: [{ label: 'common warning limit 10', color: C4 }], series: [{ type: 'line', data: X.filter(x => 1 / (1 - x * x) <= top).map(x => [x, 1 / (1 - x * x)]), color: C1, width: 3 }, { type: 'hline', value: 10, color: C4 }, { type: 'points', data: [[r.value, Math.min(top, v)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>VIF = <b>${n1(v)}</b></span><span>Standard error of β₁: <b>${n2(se)}</b>, t ≈ <b>${n1(1 / se)}</b></span><span>Standard error of the sum β₁ + β₂: <b>${n2(2 * ss)}</b></span>`;
      explain(f.calc, [
        ['Variance inflation factor:', T`VIF_1 = \frac{1}{1 - R_1^2} = \frac{1}{1 - ${F(r.value ** 2, 3)}} = ${F(v, 1)}`],
        ['Standard error (residual variance 4):', T`\sqrt{\frac{4\cdot ${F(v, 1)}}{${n.value}}} = ${F(se, 2)}`],
        ['The effect of the individual variables is blurred; their joint effect can be estimated even better than before. Forecasts therefore suffer little.', null],
      ]);
    }
    upd();
  }

  function vizCv(root) {
    const f = frame(root, 'Bias against variance', 'The truth is a gentle curve. A polynomial of the chosen degree is fitted to 25 points and tested on 400 new ones.');
    const d = slider(f.ctr, { label: 'Degree of the polynomial', min: 1, max: 9, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Noise', min: 0.1, max: 1, step: 0.1, value: 0.4, format: n1 }, upd);
    const g = x => Math.sin(2.2 * x) + 0.4 * x, pw = (x, k) => Array.from({ length: k }, (_, i) => x ** (i + 1)), ev = (b, x) => b.reduce((u, c, i) => u + c * x ** i, 0);
    function upd() {
      const R = rng(5), mk = n => Array.from({ length: n }, () => { const x = 2 * R() - 1; return [x, g(x) + s.value * normal(R)]; }), A = mk(25), B = mk(400), M = Array.from({ length: 9 }, (_, i) => { const m = mols(A.map(a => pw(a[0], i + 1)), A.map(a => a[1])); let cv = 0; for (let q = 0; q < 5; q++) { const tr = A.filter((_, j) => j % 5 !== q), te = A.filter((_, j) => j % 5 === q), z = mols(tr.map(a => pw(a[0], i + 1)), tr.map(a => a[1])); te.forEach(a => { cv += (a[1] - ev(z.b, a[0])) ** 2 / 25; }); } return { b: m.b, a: m.sse / 25, t: mean(B.map(q => Math.min(9, (q[1] - ev(m.b, q[0])) ** 2))), cv }; }), m = M[d.value - 1], X = linspace(-1, 1, 90);
      draw(f.plot, { height: 240, x: { domain: [-1.02, 1.02], label: 'x', format: n1 }, y: { domain: [-3, 3], label: 'y', format: n0 }, legend: [{ label: 'truth', color: MUTED }, { label: 'fitted', color: C2 }], series: [{ type: 'points', data: A, color: C1, r: 4 }, { type: 'line', data: X.map(x => [x, g(x)]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(x => [x, Math.max(-3, Math.min(3, ev(m.b, x)))]), color: C2, width: 3 }] });
      const best = M.reduce((u, v, i) => (v.cv < M[u].cv ? i : u), 0) + 1, cap = v => (v > 99 ? 'above 99' : n2(v));
      f.out.innerHTML = `<span>Error on the 25 points: <b>${n2(m.a)}</b></span><span>5-fold cross-validation: <b>${cap(m.cv)}</b></span><span>On 400 new points: <b>${n2(m.t)}</b></span><span>Cross-validation recommends degree <b>${best}</b></span>`;
      explain(f.calc, [
        ['The error on the points used falls with every degree. On new points it first falls (less bias), then rises (more variance).', null],
        ['Cross-validation in five parts: estimate on four parts, measure on the fifth, do this five times, average the squared errors.', null],
      ]);
    }
    upd();
  }

  function vizCook(root) {
    const f = frame(root, 'Cook’s distance', '20 observations with a clear line, plus one that you can move.');
    const x = slider(f.ctr, { label: 'x of the special point', min: -2, max: 8, step: 0.5, value: 6, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'y of the special point', min: -4, max: 8, step: 0.5, value: 0, format: n1 }, upd);
    const R = rng(2), B = Array.from({ length: 20 }, () => { const u = 1.5 + 1.2 * normal(R); return [u, 0.8 * u + 0.6 * normal(R)]; }), m0 = mols(B.map(b => [b[0]]), B.map(b => b[1]));
    function upd() {
      const D = B.concat([[x.value, y.value]]), m = mols(D.map(b => [b[0]]), D.map(b => b[1])), i = 20, lev = m.lev[i], cook = m.e[i] ** 2 / (2 * m.mse) * lev / (1 - lev) ** 2, L = b => [[-3, b[0] - 3 * b[1]], [9, b[0] + 9 * b[1]]];
      draw(f.plot, { height: 240, x: { domain: [-3, 9], label: 'x', format: n0 }, y: { domain: [-6, 10], label: 'y', format: n0 }, legend: [{ label: 'with the point', color: C2 }, { label: 'without', color: MUTED }], series: [{ type: 'points', data: B, color: C1, r: 3.6 }, { type: 'line', data: L(m0.b), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: L(m.b), color: C2, width: 3 }, { type: 'points', data: [[x.value, y.value]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Cook’s distance: <b>${n2(cook)}</b> ${cook > 1 ? '(above 1: influential)' : '(harmless)'}</span><span>Slope: <b>${n2(m0.b[1])}</b> → <b>${n2(m.b[1])}</b></span>`;
      explain(f.calc, [
        ['Definition: shift of all fitted values if observation j is left out:', T`D_j = \frac{\sum_i(\hat Y_i^{(-j)} - \hat Y_i)^2}{k\,s^2}`],
        ['A point in the middle of x may deviate widely in y without turning the line. A point far out in x turns it strongly, unless it lies on the line by chance. (Here k counts both estimated parameters.)', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'What is the matter with this regression?', 'Assign symptom to diagnosis.', [
    ['Residuals fan out as company size increases.', 1, 'Part 2', ''],
    ['R² of 85%, but no single coefficient is significant.', 2, 'Part 3', ''],
    ['Returns of hedge funds explained by the share market alone, although all hold corporate bonds.', 0, 'Part 1', 'Credit spreads move with shares.'],
    ['Adding one variable makes the coefficient of another change its sign; the two correlate at 0.97.', 2, 'Part 3', ''],
    ['Residual plot shows a clear arc.', 0, 'Part 4', 'A squared term is missing.'],
    ['Removing March 2020 halves the slope.', 3, 'Part 4', ''],
  ], ['Omitted variable or form', 'Heteroskedasticity', 'Multicollinearity', 'Outlier']);

  KT.chapter({
    id: 'frm1qa/diagnostics', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 9',
    title: 'Regression Diagnostics',
    lead: 'A regression always delivers numbers, even when it is wrong. This chapter is the medical examination: which variable is missing, where does the scatter grow, which variables are twins, which single point runs the show, and how do you choose a model that will also work tomorrow?',
    tex: T`\hat\beta_1 \to \beta_1 + \htmlClass{c-prem}{\beta_2}\cdot\htmlClass{c-beta}{\frac{\text{Cov}(X_1,X_2)}{\text{Var}(X_1)}}`,
    legend: [['c-prem', 'effect of the omitted variable'], ['c-beta', 'how closely it is related to X₁']],
    story: [
      ['dg-omit', '<circle cx="24" cy="32" r="11" fill="currentColor"/><circle cx="96" cy="32" r="11" fill="currentColor"/><path d="M38 32 H80" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="10" r="8" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="4 4"/><path d="M53 15 L32 24 M67 15 L88 24" stroke="var(--hero-accent)" stroke-width="4"/>', 'Omitted variables', 'The invisible third'],
      ['dg-het', '<path d="M10 32 L110 6 M10 32 L110 58" stroke="var(--hero-accent)" stroke-width="4"/><g fill="currentColor"><circle cx="26" cy="32" r="3"/><circle cx="44" cy="28" r="3"/><circle cx="56" cy="38" r="3"/><circle cx="70" cy="22" r="3"/><circle cx="82" cy="44" r="3"/><circle cx="96" cy="16" r="3"/><circle cx="100" cy="48" r="3"/></g>', 'Heteroskedasticity', 'The fan'],
      ['dg-mc', '<circle cx="50" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="64" cy="32" r="22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Multicollinearity', 'Twins'],
      ['dg-sel', '<path d="M10 12 C40 50 70 56 110 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 14 C34 40 50 44 62 40 S100 18 110 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Model selection', 'Neither too simple nor too rich'],
    ],
    secs: [
      ['dg-theory', '0. Theory', 'Why a good fit is not enough', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Specification</b><p>Choice of variables and functional form.</p></div>
<div><b>Omitted variable</b><p>Belongs in the model but is missing.</p></div>
<div><b>Extraneous variable</b><p>Included, but without effect.</p></div>
<div><b>Homoskedastic</b><p>Equal variance of the shocks everywhere.</p></div>
<div><b>Collinear</b><p>Explanatory variables explain one another.</p></div>
<div><b>Overfitting</b><p>The model learns the noise.</p></div>
<div><b>In-sample, out-of-sample</b><p>On data used, on new data.</p></div>
<div><b>Influential point</b><p>Its removal changes the result noticeably.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Halbert White showed in 1980 how correct standard errors can be calculated even if the variance is not constant; his article is one of the most cited in economics. Dennis Cook published his distance for influential points in 1977. The principle behind model selection is older: William of Ockham preferred the simplest sufficient explanation in the 14th century. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two kinds of damage</h3>
<table class="t"><thead><tr><th>Problem</th><th>Coefficients</th><th>Standard errors</th></tr></thead><tbody>
<tr><td>Omitted, correlated variable</td><td><b>wrong</b></td><td>wrong</td></tr>
<tr><td>Extraneous variable</td><td>right, less precise</td><td>right</td></tr>
<tr><td>Heteroskedasticity</td><td>right</td><td><b>wrong</b> (use robust ones)</td></tr>
<tr><td>Multicollinearity</td><td>right, imprecise</td><td>right, large</td></tr>
<tr><td>Outlier</td><td>dominated by one point</td><td>dominated by one point</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. OLS is BLUE under certain conditions.</b> Zero conditional mean, i.i.d. data, constant variance and no perfect collinearity (Gauss–Markov). Normality is not necessary.</p>
<p><b>2. If shocks are also normal, OLS is best among all unbiased estimators.</b> Without normality, others may be better, for example with heavy tails.</p>
<p><b>3. Residuals imitate the shocks.</b> All diagnosis relies on this; with omitted variables they do so only imperfectly.</p>
<p><b>4. The future resembles the past.</b> Otherwise even cross-validation does not help.</p>
</div>`],
      ['dg-omit', '1. Omitted variables', 'The invisible third', T`
<viz vizOmit>
<p>Two consequences: the coefficient of the included variable absorbs part of the missing one’s effect, and the residuals become larger. An <b>extraneous</b> variable, by contrast, does not distort anything but costs precision, all the more so the more it correlates with the others.</p>`],
      ['dg-het', '2. Heteroskedasticity', 'The fan', T`
<viz vizHet>
<p><b>White test:</b> square the residuals; regress them on all explanatory variables, their squares and products; $n R^2$ is chi-squared distributed with $k(k+3)/2$ degrees of freedom.</p>
<table class="t"><thead><tr><th>Remedy</th><th>What it does</th></tr></thead><tbody>
<tr><td>Robust (White) standard errors</td><td>keep OLS, correct inference; the usual choice</td></tr>
<tr><td>Transform the data</td><td>for example logarithms or ratios to company size</td></tr>
<tr><td>Weighted least squares</td><td>uncertain observations receive less weight; efficient if weights are right</td></tr>
</tbody></table>`],
      ['dg-mc', '3. Multicollinearity', 'Twins', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Variance inflation factor</span>$$VIF_j = \frac{1}{1 - R_j^2}$$</div><div class="fcard"><span class="flabel">Variance of the coefficient</span>$$\frac{s^2}{n\,\hat\sigma_{X_j}^2}\cdot VIF_j$$</div></div>
<viz vizVif>
<p><b>Perfect</b> collinearity (one variable is an exact combination of others) makes estimation impossible. <b>Multicollinearity</b> is only a high degree of overlap, no violation of any assumption. Remedies: leave out a variable, combine them into an index, collect more data, or simply live with it if only the forecast matters.</p>
<viz vizCase>`],
      ['dg-sel', '4. Model selection', 'Neither too simple nor too rich', T`
<table class="t"><thead><tr><th>Method</th><th>Procedure</th></tr></thead><tbody>
<tr><td>General-to-specific</td><td>Start with all candidates; remove the one with the smallest |t|; re-estimate; until all are significant.</td></tr>
<tr><td>m-fold cross-validation</td><td>Split the data into m parts; estimate on m − 1; measure errors on the remaining one; choose the model with the smallest total error.</td></tr>
</tbody></table>
<viz vizCv>
<p><b>Residual plots:</b> plot residuals against each explanatory variable and against candidates not included. No pattern should be visible. Standardised residuals beyond ±4 deserve a look.</p>
<viz vizCook>
<p>At CFA level with further tests: <a href="#/cfa2q/diagnostics">Regression Diagnostics</a>.</p>`],
      ['dg-prac', 'In practice', 'Examining a regression', T`
<ol class="steps">
<li><b>Question first</b><span class="who">model owner</span><p>Explanation or forecast? It decides which errors are tolerable.</p></li>
<li><b>List of candidates</b><span class="who">quant</span><p>Based on economic reasoning, not on correlation alone.</p></li>
<li><b>Residual plots</b><span class="who">quant</span><p>Fan, arc, groups, points far away.</p></li>
<li><b>Test the variance</b><span class="who">quant</span><p>White test; robust standard errors as standard in any case.</p></li>
<li><b>VIF</b><span class="who">quant</span><p>Above 10: which question can still be answered?</p></li>
<li><b>Influential points</b><span class="who">quant</span><p>With and without; do not remove real crises silently.</p></li>
<li><b>Out-of-sample test</b><span class="who">validation</span><p>Cross-validation; with time series only forwards in time.</p></li>
<li><b>Document</b><span class="who">validation</span><p>Rejected variants and reasons, so that the next person need not start from zero.</p></li>
</ol>`],
    ],
    viz: { vizOmit, vizHet, vizVif, vizCase, vizCv, vizCook },
    qa: [
      ['When does omitting a variable lead to a biased coefficient, and in which direction?', 'If the omitted variable affects Y and is correlated with an included one. The bias is the effect of the omitted variable times the slope of a regression of the omitted on the included variable. If effect and correlation have the same sign, the coefficient is too high, otherwise too low. More data do not eliminate the bias, because the estimator converges to the wrong value.', ['effect and correlation', 'product', 'inconsistent']],
      ['What does heteroskedasticity do, how is it detected, and what are the remedies?', 'The variance of the shocks depends on the explanatory variables. OLS remains unbiased and consistent, but the usual standard errors are wrong and OLS is not the most efficient. It is detected with a residual plot or the White test, in which squared residuals are regressed on the variables, squares and products. Remedies: robust standard errors, transformation, weighted least squares.', ['inference wrong', 'White test nR²', 'three remedies']],
      ['Distinguish between perfect collinearity and multicollinearity.', 'With perfect collinearity one variable is an exact linear combination of the others; the coefficients cannot be calculated, and software drops a variable. With multicollinearity variables explain one another to a large but not complete extent; the estimate is unbiased, but the variance inflation factor 1/(1 − R²) makes standard errors large. Typical: high R², insignificant individual coefficients.', ['exact: impossible', 'large standard errors', 'VIF above 10']],
      ['Compare general-to-specific selection and m-fold cross-validation.', 'The first starts with the largest model and removes insignificant variables one by one; it relies on t-tests and tends to retain too many variables, since with many candidates some are significant by chance. Cross-validation estimates on part of the data and measures the error on the rest; it aims directly at forecasting quality and tends towards smaller models.', ['stepwise removal', 'error on unseen data', 'tends to keep more / fewer']],
      ['What is the bias-variance trade-off in model selection?', 'A model that is too small omits relevant variables and is systematically wrong (bias). A model that is too large fits the noise, and its estimates fluctuate strongly from sample to sample (variance). The error on new data is the sum of both and is smallest at medium size. The in-sample error always falls with size and is therefore no guide.', ['too small: bias', 'too large: variance', 'out-of-sample error']],
    ],
    probs: [
      ['Omitted variable (3 points)', 'True: Y = 0.5X₁ + 0.6X₂. Var(X₁) = 4, Cov(X₁, X₂) = 2. To what does the slope converge if X₂ is omitted?', [
        ['Auxiliary slope', T`$$2/4 = 0.5$$`],
        ['Result', T`$$0.5 + 0.6\cdot 0.5 = 0.8$$`]]],
      ['White test (3 points)', 'k = 2, n = 200, auxiliary R² = 0.07. Degrees of freedom, statistic, decision (critical value 11.07)?', [
        ['Degrees of freedom', T`$$2\cdot 5/2 = 5$$`],
        ['Statistic', T`$$200\cdot 0.07 = 14.0 \gt 11.07$$`],
        ['Decision', 'Homoskedasticity rejected; use robust standard errors.']]],
      ['VIF (2 points)', 'Regression of X₁ on the others has R² = 0.91. VIF, and by how much is the standard error larger than without collinearity?', [
        ['VIF', T`$$1/0.09 = 11.1$$`],
        ['Standard error', T`$$\sqrt{11.1} = 3.3\ \text{times}$$`]]],
      ['Cross-validation (2 points)', 'Sums of squared errors out of sample: model A (2 variables) 48; B (4) 41; C (8) 45. In sample: 44, 36, 29. Which model?', [
        ['Choice', 'B: smallest error on data not used.'],
        ['Reason', 'C fits best in-sample but has learned noise.']]],
      ['Outlier (2 points)', 'Leaving out observation j changes the fitted values with a sum of squares of 36; s² = 4, k = 3. Cook’s distance?', [
        ['Distance', T`$$36/(3\cdot 4) = 3$$`],
        ['Assessment', 'Above 1: influential, examine it.']]],
    ],
    mcq: [
      ['Omitting a relevant variable that is uncorrelated with the included ones causes:', ['no bias in the slopes', 'an upward bias', 'a downward bias', 'perfect collinearity'], 0, 'The bias is the product of the missing effect and its correlation with the included variables. If the latter is zero, so is the bias.'],
      ['An omitted variable has a positive effect and a negative correlation with X₁. The slope of X₁ is:', ['too low', 'too high', 'unbiased', 'not calculable'], 0, 'Bias = effect · relation = plus · minus, thus negative. The included slope absorbs part of the missing effect.'],
      ['Heteroskedasticity makes OLS coefficients:', ['unbiased but not efficient', 'biased', 'inconsistent', 'impossible to calculate'], 0, 'On average the estimate still hits the true value. But the usual standard errors are wrong and better estimators exist.'],
      ['The White test statistic is:', ['n times the R² of an auxiliary regression', 'the ratio of two variances', 'the sum of the residuals', 'the t-value of the constant'], 0, 'The squared residuals are regressed on the variables, their squares and products. If these explain much, n · R² is large.'],
      ['R² of X₁ on the other variables is 0.8. Its VIF is:', ['5.0', '1.25', '0.8', '20'], 0, '1/(1 − 0.8) = 5. The variance of the slope is five times as high as without collinearity.'],
      ['Including an irrelevant variable:', ['increases the standard errors, without bias', 'biases all coefficients', 'lowers R²', 'causes heteroskedasticity'], 0, 'The true value of its coefficient is zero, so nothing is distorted. But degrees of freedom and accuracy are lost.'],
      ['High R², all individual t-values small. The likely cause:', ['multicollinearity', 'an omitted variable', 'too many observations', 'homoskedasticity'], 0, 'Together the variables explain a lot, but because they resemble each other, the effect cannot be attributed to any of them.'],
      ['For OLS to be BLUE it is not necessary that:', ['the shocks are normally distributed', 'the variance is constant', 'E[ε | X] = 0', 'there is no perfect collinearity'], 0, 'Normality is needed only for exact tests in small samples. The Gauss–Markov theorem does without it.'],
      ['In 5-fold cross-validation each model is estimated:', ['5 times', 'once', '25 times', 'n times'], 0, 'Each of the five parts serves once for testing, while the model is estimated on the other four.'],
      ['A larger model compared with a smaller one usually has:', ['less bias and more variance', 'more bias and less variance', 'less of both', 'more of both'], 0, 'It can describe the data more flexibly but also follows chance more closely. The best model lies in between.'],
      ['Cook’s distance measures:', ['the influence of an observation on the fitted values', 'the correlation of two variables', 'the variance of the shocks', 'the number of variables'], 0, 'It shows how much all fitted values change if one observation is left out. Outliers with high leverage have large values.'],
      ['General-to-specific model selection begins with:', ['the largest model', 'the constant only', 'the variable with the largest t', 'a random choice'], 0, 'One starts with everything that might be relevant and removes step by step what is insignificant.'],
    ],
    sum: {
      formulas: [['omitted variable', T`$\beta_2\,\text{Cov}(X_1,X_2)/\text{Var}(X_1)$`, 'bias of β₁'], ['White test', T`$nR^2_{aux}\sim\chi^2_{k(k+3)/2}$`, ''], ['VIF', T`$1/(1-R_j^2)$`, 'above 10: suspicious'], ['Cook’s distance', T`$\sum(\hat Y^{(-j)}-\hat Y)^2/(ks^2)$`, 'above 1: influential']],
      mistakes: [['Heteroskedasticity biases the slope.', 'Only the standard errors.'], ['Multicollinearity violates an assumption.', 'Only perfect collinearity does.'], ['More data cure an omitted variable.', 'They only make the wrong value more precise.'], ['Choose the model with the best in-sample fit.', 'Use data not seen before.']],
      terms: [['BLUE', 'best linear unbiased estimator'], ['robust standard errors', 'valid with changing variance'], ['WLS', 'weighted least squares'], ['overfitting', 'learning noise'], ['m-fold cross-validation', 'each part is the test once']],
      goals: [['Heteroskedasticity: tests and approaches', '<a href="#dg-het">Part 2</a>, T2, P2'], ['Multicollinearity', '<a href="#dg-mc">Part 3</a>, T3, P3'], ['Omitted and extraneous variables, bias-variance', '<a href="#dg-omit">Part 1</a>, T1, T5, P1'], ['Selection, residual plots, outliers', '<a href="#dg-sel">Part 4</a>, T4, P4, P5'], ['OLS as BLUE', 'Part 0']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/multiple">Regression With Multiple Explanatory Variables</a>. Next: <a href="#/frm1qa/stationary">Stationary Time Series</a>.',
    },
    defs: { b1: ['Coefficient of X₁', ''], b2: ['Coefficient of the omitted variable', ''], n: ['Number of observations', ''], k: ['Number of explanatory variables', 'in Cook’s distance: number of estimated parameters'], R2: ['R² of the regression of X_j on the others', ''], s2: ['Residual variance', ''], m: ['Number of parts', ''] },
    symbols: [[T`\beta_1`, 'b1'], [T`\beta_2`, 'b2'], ['n', 'n'], ['k', 'k'], ['R_j^2', 'R2'], ['s^2', 's2'], ['m', 'm']],
    terms: [['auxiliary regression', 'Additional regression whose only purpose is a test.'], ['efficient', 'With the smallest possible variance.'], ['polynomial', 'Sum of powers such as x, x², x³.'], ['credit spreads', 'Extra yield of corporate over government bonds.']],
  });
})();
