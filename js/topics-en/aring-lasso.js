/* English version of js/topics/aring-lasso.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = v => Math.abs(v - Math.round(v)) < 1e-9 ? '10' + String(Math.round(v)).split('').map(ch => SUP[ch]).join('') : '';
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    f.ctr.after(box); return out;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const VCOL = j => [C1, C2, MUTED, MUTED, C3, MUTED, MUTED, MUTED][j];

  // ---------- numerika: adatgenerálás, koordináta-módszer, ridge ----------
  const P = 8, BETA = [3, -2, 0, 0, 1.5, 0, 0, 0], SIG = 3;
  function genData(g, n, rho) {
    const X = [], y = [];
    for (let i = 0; i < n; i++) { const z = []; let prev = normal(g); z.push(prev); for (let j = 1; j < P; j++) { prev = rho * prev + Math.sqrt(1 - rho * rho) * normal(g); z.push(prev); }
      X.push(z); y.push(z.reduce((s, v, j) => s + v * BETA[j], 0) + SIG * normal(g)); }
    return { X, y };
  }
  // oszloponkénti standardizálás (a tanítóminta átlagával és szórásával), y centrálása
  function standardize(D) {
    const n = D.X.length, m = new Array(P).fill(0), s = new Array(P).fill(0); let my = 0;
    D.X.forEach(r => r.forEach((v, j) => m[j] += v / n)); D.y.forEach(v => my += v / n);
    D.X.forEach(r => r.forEach((v, j) => s[j] += (v - m[j]) ** 2 / n)); for (let j = 0; j < P; j++) s[j] = Math.sqrt(s[j]);
    return { X: D.X.map(r => r.map((v, j) => (v - m[j]) / s[j])), y: D.y.map(v => v - my), m, s, my };
  }
  const soft = (z, l) => z > l ? z - l : z < -l ? z + l : 0;
  // LASSO: (1/2n)||y − Xb||² + λ||b||₁, standardizált X-szel; meleg indítás b0-ból
  function lassoCD(X, y, lam, b0) {
    const n = X.length, b = b0 ? b0.slice() : new Array(P).fill(0), r = y.map((v, i) => v - X[i].reduce((s, x, j) => s + x * b[j], 0));
    for (let it = 0; it < 500; it++) { let dmax = 0;
      for (let j = 0; j < P; j++) { let z = 0; for (let i = 0; i < n; i++) z += X[i][j] * r[i]; z = z / n + b[j];
        const nb = soft(z, lam), d = nb - b[j]; if (d !== 0) { for (let i = 0; i < n; i++) r[i] -= X[i][j] * d; b[j] = nb; dmax = Math.max(dmax, Math.abs(d)); } }
      if (dmax < 1e-8) break; }
    return b;
  }
  function solve(A, bv) { const n = bv.length, M = A.map((r, i) => r.concat([bv[i]]));
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    return M.map((r, i) => r[n] / r[i]); }
  // ridge: (1/2n)||y − Xb||² + (λ/2)||b||²  ⇒  b = (XᵀX/n + λI)⁻¹ Xᵀy/n
  function ridge(X, y, lam) { const n = X.length, A = [...Array(P)].map(() => new Array(P).fill(0)), c = new Array(P).fill(0);
    for (let i = 0; i < n; i++) for (let j = 0; j < P; j++) { c[j] += X[i][j] * y[i] / n; for (let k = 0; k < P; k++) A[j][k] += X[i][j] * X[i][k] / n; }
    for (let j = 0; j < P; j++) A[j][j] += lam; return solve(A, c); }
  const lamMax = (X, y) => { const n = X.length; let m = 0; for (let j = 0; j < P; j++) { let z = 0; for (let i = 0; i < n; i++) z += X[i][j] * y[i]; m = Math.max(m, Math.abs(z / n)); } return m; };
  function lassoPath(X, y, lams) { let b = null; return lams.map(l => (b = lassoCD(X, y, l, b)).slice()); }

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Price Fluctuations · Chapter 3</p>
  <h1>LASSO and ridge: penalised regression</h1>
  <p class="hero-lead">Many explanatory variables, few observations, data strongly correlated with one another: this is the usual situation of financial estimation, whether it is a factor model, a forecast or portfolio weights. In this case the method of least squares gives an unbiased but very scattered estimate. Penalised regression reduces the variance a lot at the price of a small bias. Ridge pulls every coefficient towards zero; LASSO, in addition, sets some of them exactly to zero, that is, it also selects variables.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\hat\beta^{\text{LASSO}} = \arg\min_\beta\ \tfrac{1}{2n}\|y - X\beta\|_2^2 + \lambda\|\beta\|_1} \qquad \htmlClass{c-prem}{\hat\beta^{\text{ridge}} = \big(X^TX + n\lambda I\big)^{-1}X^Ty}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>LASSO: absolute value penalty, sparse solution</span><span><i class="c-prem-bg"></i>ridge: squared penalty, closed-form solution</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-geo"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 8 L92 32 L60 56 L28 32 Z" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="60" cy="32" r="22" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>1. Geometry</b><span>diamond and circle</span></a></li>
    <li><a href="#c-ut"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 L40 32 L110 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 32 L60 32 L110 50" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><path d="M10 32 H 110" stroke="currentColor" stroke-width="1" opacity=".4"/></svg><b>2. Regularisation path</b><span>coordinate descent</span></a></li>
    <li><a href="#c-tv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 50, 80 50, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Bias and variance</b><span>why shrinkage helps</span></a></li>
    <li><a href="#c-cv"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="24" width="18" height="16" fill="var(--hero-accent)"/><rect x="30" y="24" width="18" height="16" fill="currentColor" opacity=".5"/><rect x="50" y="24" width="18" height="16" fill="currentColor" opacity=".5"/><rect x="70" y="24" width="18" height="16" fill="currentColor" opacity=".5"/><rect x="90" y="24" width="18" height="16" fill="currentColor" opacity=".5"/></svg><b>4. Cross-validation</b><span>choosing λ</span></a></li>
    <li><a href="#c-index"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="30" width="8" height="26" fill="var(--hero-accent)"/><rect x="34" y="44" width="8" height="12" fill="var(--hero-accent)"/><rect x="54" y="20" width="8" height="36" fill="var(--hero-accent)"/><rect x="74" y="54" width="8" height="2" fill="currentColor"/><rect x="94" y="38" width="8" height="18" fill="var(--hero-accent)"/></svg><b>5. Application</b><span>sparse index tracking</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-geo">Geometry</a><a href="#c-ut">Regularisation path</a><a href="#c-tv">Bias and variance</a><a href="#c-cv">Cross-validation</a><a href="#c-index">Index tracking</a><a href="#c-paros">Pairwise likelihood</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The econometric side of regularisation (adaptive LASSO, the properties of variable selection) is in the <a href="#/oko/lasso">Financial Econometrics</a> course; the instability of portfolio weights is discussed in the <a href="#/aring/randommatrix">random matrices</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Ordinary least squares (OLS)</b><i>regression</i><p>We choose the coefficients $\beta$ so that the sum of squared errors $\|y - X\beta\|_2^2$ is minimal. Its solution is $\hat\beta = (X^TX)^{-1}X^Ty$; it is unbiased, but if the variables are correlated or there are many of them, its variance is large.</p></div>
  <div><b>Norma</b><i>norm</i><p>The “length” of a vector. The $L_2$ norm $\|\beta\|_2 = \sqrt{\sum\beta_j^2}$ is the usual Euclidean length, the $L_1$ norm $\|\beta\|_1 = \sum|\beta_j|$ is the sum of the absolute values (“Manhattan distance”).</p></div>
  <div><b>Penalty, regularisation</b><i>the price of large coefficients</i><p>A term added to the objective function that makes large coefficients expensive: $\lambda\cdot$(norm). The tuning parameter λ ≥ 0 gives the strength of the penalty; λ = 0 is the OLS.</p></div>
  <div><b>Shrinkage</b><i>pulling towards zero</i><p>Pulling the estimate towards zero (or another target). It introduces bias but reduces the variance; if its degree is chosen well, the expected squared error becomes smaller.</p></div>
  <div><b>Variable selection</b><i>which ones stay in?</i><p>Deciding which explanatory variables should be in the model. LASSO does this automatically: the coefficient of the variables left out is exactly 0.</p></div>
  <div><b>Sparse model</b><i>few non-zero coefficients</i><p>A model in which only a small part of the possible variables has a non-zero coefficient. It is easier to interpret and often forecasts better.</p></div>
  <div><b>Bias and variance</b><i>two sources of error</i><p>The two sources of the expected error of the estimator: the systematic deviation (bias) and the fluctuation from sample to sample (variance). The expected squared error = bias² + variance (+ noise).</p></div>
  <div><b>Standardisation</b><i>a common scale</i><p>We bring every explanatory variable to a scale with mean 0 and standard deviation 1. The penalty depends on the scale (a variable measured in HUF is “penalised” differently from one measured in millions of HUF), so standardisation is compulsory before a penalised regression.</p></div>
  <div><b>Cross-validation</b><i>testing on held-out data</i><p>We divide the sample into K parts; we leave each out once, fit on the others, and measure the forecast error on the part left out. We choose λ on the basis of the average error.</p></div>
  <div><b>Soft thresholding</b><i>cut and shift</i><p>$S(z, \lambda) = \mathrm{sign}(z)\max(|z| - \lambda, 0)$: it sets values with an absolute value smaller than λ to zero, and shifts the larger ones towards zero by λ. The one-variable solution of LASSO.</p></div>
  <div><b>Tuning parameter</b><i>chosen from outside</i><p>A parameter (here λ) that is determined not by fitting the model but by an external criterion (cross-validation, information criterion).</p></div>
</div>

<h3>A little history</h3>
<p>To stabilise ill-conditioned systems of equations Andrey Tikhonov proposed a squared penalty already in the 1940s; in statistics Arthur Hoerl and Robert Kennard (1970) introduced it under the name of ridge regression, to deal with multicollinearity. In 1996 Robert Tibshirani proposed the absolute value penalty and gave it the name LASSO (least absolute shrinkage and selection operator). Fast calculation was brought by the LARS algorithm of Efron, Hastie, Johnstone and Tibshirani (2004), and then by the coordinate descent of Friedman, Hastie and Tibshirani (2010, the R package <code>glmnet</code>). Further developments: elastic net (Zou and Hastie, 2005), adaptive LASSO (Zou, 2006). In finance Jagannathan and Ma (2003) showed that the ban on short selling is equivalent to a shrinkage of the covariance estimate; Brodie, Daubechies and co-authors (2009) constructed “sparse and stable” Markowitz portfolios with an $L_1$ penalty.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A small bias is worth it</strong><p>OLS is unbiased but its variance is large. The expected error of a slightly shrunken estimate is always smaller (if the shrinkage is small enough): the formula of the lecture shows this exactly.</p></div>
  <div class="tile t2"><strong>The corners of the diamond make it sparse</strong><p>The corners of the $L_1$ ball (diamond) are on the axes, and the ellipse of the squared error typically touches it at a corner: there one of the coefficients is 0. The circle ($L_2$) is smooth, so ridge does not produce zeros.</p></div>
  <div class="tile t3"><strong>λ is chosen by the data</strong><p>We set the strength of the penalty with cross-validation: we look for the λ with which the model performs best on data it has not seen.</p></div>
</div>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The relation is (approximately) linear.</b> The penalty shrinks the coefficients of the linear model; if the true relation is strongly non-linear, shrinkage does not improve the model error. Non-linearity can be introduced with transformed or interaction variables, and these can be penalised too.</p>
<p><b>2. The variables are on the same scale.</b> The penalty treats every coefficient equally, so the coefficient of a variable with large numerical values is small and is hardly penalised. Without standardisation the selection depends on the units of measurement.</p>
<p><b>3. The true model is sparse (for the selection of LASSO).</b> If there are in reality many small effects, LASSO chooses among them almost at random, and ridge forecasts better. For the right selection (“oracle property”) further conditions are needed on the correlations; adaptive LASSO improves on this.</p>
<p><b>4. The data of the cross-validation are exchangeable.</b> K-fold cross-validation assumes independent observations. For a time series a random split uses the future too for forecasting the past; there block or rolling-window validation is needed.</p>
<p><b>5. Inference after selection is not the usual one.</b> If we choose variables and calculate p-values on the same data, the p-values are too optimistic. We use LASSO for forecasting and selection; for testing significance separate methods (for example sample splitting) are needed.</p>
</div>
</section>

<section class="sec" id="c-geo">
<h2><span class="num">1</span>Penalised and constrained form: the geometry</h2>
<p>The penalised problem is equivalent to a constrained one: for every λ there is a “budget” t such that the solution is the same. In the constrained form it can be seen clearly why LASSO gives coefficients of exactly zero.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">LASSO, constrained form</span>$$\min_\beta\|y - X\beta\|_2^2 \quad \text{subject to } \sum_j|\beta_j| \le t$$<p>In two dimensions the permitted region is a diamond, with its corners on the axes.</p></div>
  <div class="fcard"><span class="flabel">Ridge, constrained form</span>$$\min_\beta\|y - X\beta\|_2^2 \quad \text{subject to } \sum_j\beta_j^2 \le t^2$$<p>The permitted region is a circle (ball): it has no special points on the axes.</p></div>
  <div class="fcard"><span class="flabel">The contours of the squared error</span>$$\|y - X\beta\|^2 = \text{RSS}_{\min} + (\beta - \hat\beta)^TX^TX(\beta - \hat\beta)$$<p>Ellipses around the OLS solution; their shape is given by the correlation of the variables ($X^TX$).</p></div>
</div>
<details class="derive"><summary>Derivation: why are the penalised and the constrained form equivalent, and why does a coefficient become zero?</summary>
<p><b>1. Lagrange multiplier.</b> The Lagrangian of the constrained problem is $\|y - X\beta\|^2 + \lambda'(\|\beta\|_1 - t)$. For a fixed $\lambda'$ minimising this is the same as the penalised problem ($\lambda'$ and λ differ only in the scaling). For convex problems there is such a λ for every t, and vice versa.</p>
<p><b>2. Tangency.</b> The solution is where the ellipse of the lowest level first touches the permitted region. If the OLS point is outside, the point of contact is on the boundary.</p>
<p><b>3. Corners.</b> The boundary of the diamond is not smooth at the corners. An ellipse arriving “from many kinds of direction” touches the corner first, especially if the OLS point is close to one of the axes. At the corner one of the coordinates is 0: the variable drops out. The circle is smooth at every point, and the point of contact is generally not on an axis.</p>
<p><b>4. In higher dimensions</b> the $L_1$ ball has more and more corners and edges (on the edges and faces many coordinates are 0 too), so a sparse solution is even more likely.</p>
</details>
<div class="viz" id="viz-geo"></div>
</section>

<section class="sec" id="c-ut">
<h2><span class="num">2</span>Soft thresholding, coordinate descent, regularisation path</h2>
<p>LASSO (in contrast to ridge) has no closed-form solution, because the absolute value is not differentiable at zero. For one variable, however, the solution is simple, and the algorithm used in practice is built on this.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">One variable (standardised x)</span>$$\min_b\ \tfrac{1}{2}(z - b)^2 + \lambda|b| \ \Rightarrow\ b = S(z, \lambda)$$<p>$S(z, \lambda) = \mathrm{sign}(z)(|z| - \lambda)_+$: if $|z| \le \lambda$, the variable drops out.</p></div>
  <div class="fcard"><span class="flabel">Coordinate descent</span>$$\beta_j \leftarrow S\Big(\tfrac{1}{n}x_j^T\big(y - X_{-j}\beta_{-j}\big),\ \lambda\Big)$$<p>We optimise every coordinate in turn with the others fixed, until nothing changes. For the LASSO problem it converges to the global optimum.</p></div>
  <div class="fcard"><span class="flabel">Orthonormal case</span>$$\hat\beta_j^{\text{LASSO}} = S(\hat\beta_j, \lambda), \quad \hat\beta_j^{\text{ridge}} = \frac{\hat\beta_j}{1 + \lambda}$$<p>If $X^TX/n = I$: LASSO thresholds and shifts, ridge shrinks proportionally. The best subset uses “hard” thresholding.</p></div>
</div>
<details class="derive"><summary>Derivations: soft thresholding from the subgradient, the closed form of ridge, λ_max</summary>
<p><b>1. Subgradient.</b> The derivative of $|b|$ for $b \ne 0$ is $\mathrm{sign}(b)$, at zero any number in $[-1, 1]$ (this is the subgradient). The condition for the optimum: $0 \in -(z - b) + \lambda\,\partial|b|$. If $b \gt 0$: $b = z - \lambda$, which is positive only for $z \gt \lambda$. If $b \lt 0$: $b = z + \lambda$, only for $z \lt -\lambda$. If $b = 0$: $z \in [-\lambda, \lambda]$ is needed. Together: $b = S(z, \lambda)$.</p>
<p><b>2. The coordinate step.</b> With the other coefficients fixed, the objective function in $\beta_j$ is $\frac{1}{2n}\|r_j - x_j\beta_j\|^2 + \lambda|\beta_j|$ + a constant, where $r_j = y - X_{-j}\beta_{-j}$ is the partial residual. For a standardised $x_j$ ($x_j^Tx_j = n$) this is the one-variable problem with $z = x_j^Tr_j/n$.</p>
<p><b>3. The largest λ.</b> $\beta = 0$ is the optimum exactly if for every j $|x_j^Ty|/n \le \lambda$. So above $\lambda_{\max} = \max_j|x_j^Ty|/n$ every coefficient is 0; we start the path from here, and calculate for smaller and smaller λ from the previous solution (warm start).</p>
<p><b>4. Ridge.</b> The gradient of $\frac{1}{2n}\|y - X\beta\|^2 + \frac{\lambda}{2}\|\beta\|^2$ is $-\frac{1}{n}X^T(y - X\beta) + \lambda\beta = 0$, from which $\hat\beta = (X^TX + n\lambda I)^{-1}X^Ty$. The term $+n\lambda I$ makes even an ill-conditioned $X^TX$ invertible: this is where the name comes from (a “ridge” on the main diagonal).</p>
<p><b>5. Bayesian interpretation.</b> Ridge is the posterior mode of the Bayesian model with a normal prior, LASSO of the one with a Laplace (two-sided exponential) prior. The Laplace density has a peak at zero: this causes the exact zeros.</p>
</details>
<div class="viz" id="viz-path"></div>
</section>

<section class="sec" id="c-tv">
<h2><span class="num">3</span>Why does it work? The bias–variance decomposition</h2>
<p>The reasoning of the lecture: let us assume that the data come from the linear model $Y = X\beta + \varepsilon$ ($\mathrm{Var}(\varepsilon) = \sigma^2$), and $\hat\beta$ is the OLS estimate. At a new point $x_0$ the expected squared forecast error splits into three parts.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">OLS</span>$$E\big((Y - x_0\hat\beta)^2\big) = \sigma^2 + 0 + x_0\Sigma(\hat\beta)x_0^T$$<p>Noise + bias² (zero) + variance.</p></div>
  <div class="fcard"><span class="flabel">Shrunken: $(1 - \gamma)\hat\beta$</span>$$\sigma^2 + \gamma^2(x_0\beta)^2 + (1 - \gamma)^2x_0\Sigma(\hat\beta)x_0^T$$<p>The bias² is $\gamma^2a$, the variance $(1 - \gamma)^2b$, where $a = (x_0\beta)^2$, $b = x_0\Sigma(\hat\beta)x_0^T$.</p></div>
  <div class="fcard"><span class="flabel">Optimum</span>$$\frac{\partial}{\partial\gamma}\big(\gamma^2a + (1 - \gamma)^2b\big) = 2\gamma a - 2(1 - \gamma)b$$<p>At γ = 0 this is $-2b \lt 0$: a small shrinkage always improves. The optimum is $\gamma^* = b/(a + b)$.</p></div>
</div>
<p>The chart shows the same for ridge with a simulation: we estimate the model on 300 independent training samples, and measure the bias and variance of the forecast on a fixed set of test points. As λ increases, the bias² grows and the variance decreases; the minimum of the sum is at a positive λ.</p>
<div class="viz" id="viz-bv"></div>
</section>

<section class="sec" id="c-cv">
<h2><span class="num">4</span>Choosing λ: cross-validation</h2>
<p>The training error always decreases as λ decreases (more freedom, better fit), so we cannot choose λ by it. We need an error measured on data not seen. K-fold cross-validation estimates this from the existing sample.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">K-fold cross-validation</span>$$\mathrm{CV}(\lambda) = \frac{1}{n}\sum_{k=1}^K\sum_{i \in I_k}\big(y_i - x_i\hat\beta^{(-k)}(\lambda)\big)^2$$<p>$\hat\beta^{(-k)}$: the model fitted without the k-th part. According to the lecture K = 10 is nearly unbiased.</p></div>
  <div class="fcard"><span class="flabel">One-standard-error rule</span>$$\lambda_{1\text{SE}} = \max\{\lambda : \mathrm{CV}(\lambda) \le \mathrm{CV}(\lambda_{\min}) + \mathrm{SE}\}$$<p>A model that is statistically no worse than the minimum but simpler (sparser).</p></div>
  <div class="fcard"><span class="flabel">Alternatives</span>$$\text{hold-out},\ \ \text{repeated CV},\ \ \text{bootstrap } (0.632)$$<p>The hold-out is sensitive to the split; the variance of the repeated CV is smaller. The “out-of-bag” error of the bootstrap is discussed in the <a href="#/aring/bootstrap">bootstrap</a> chapter.</p></div>
</div>
<details class="derive"><summary>Why is the 10-fold nearly unbiased, and why is leave-one-out not the best?</summary>
<p><b>1. Bias.</b> Every model learns from a (K − 1)/K part of the sample, so it is slightly worse than the one trained on n elements: the CV error is slightly pessimistic. For K = 10 this is 90% of the data, and the difference is generally small.</p>
<p><b>2. Variance.</b> Leave-one-out (K = n) has the smallest bias, but the n models learn from almost the same data, their errors are strongly correlated, so the variance of their average can be large. K = 5–10 is a good compromise.</p>
<p><b>3. Standard error.</b> From the standard deviation of the K partial errors $\mathrm{SE} = \mathrm{sd}(\mathrm{CV}_1, \dots, \mathrm{CV}_K)/\sqrt{K}$. This is the basis of the one-standard-error rule.</p>
</details>
<div class="viz" id="viz-cv"></div>
</section>

<section class="sec" id="c-index">
<h2><span class="num">5</span>Application: sparse index tracking portfolio</h2>
<p>The aim of an index fund is that its return should follow the index as accurately as possible. Full replication (buying every element of the index) is expensive: many small positions, many transactions. Regressing the index return on the share returns, LASSO selects the few shares with which the index can be tracked well. In financial practice the LASSO weights are then refitted for the selected shares (without shrinkage, with the sum of the weights fixed at 1).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Selection (non-negative LASSO)</span>$$\min_{w \ge 0}\ \tfrac{1}{2T}\|r_I - Rw\|_2^2 + \lambda\|w\|_1$$<p>$r_I$ is the index, R the return matrix of the shares (T days × N shares). $w \ge 0$ is the ban on short selling.</p></div>
  <div class="fcard"><span class="flabel">Refitting on the selected ones</span>$$\min_{w \ge 0,\ \sum w = 1}\ \|r_I - R_Sw_S\|_2^2$$<p>S is the set of shares selected by LASSO. This is the “relaxed” (post-LASSO) estimate: the selection is that of LASSO, the weights are not shrunken.</p></div>
  <div class="fcard"><span class="flabel">Tracking error</span>$$\mathrm{TE} = \sqrt{250}\cdot\mathrm{sd}\big(r_{I,t} - r_t^Tw\big)$$<p>The annualised standard deviation of the difference from the index. It is honest if measured out of sample (on a new period).</p></div>
</div>
<details class="derive"><summary>Why is it not enough to put an L1 penalty on the weights if the sum of the weights is 1 and there is no short selling?</summary>
<p><b>1. The observation (Brodie and co-authors, 2009).</b> If $w \ge 0$ and $\sum w_i = 1$, then $\|w\|_1 = \sum|w_i| = \sum w_i = 1$ for every permitted portfolio. The $L_1$ penalty is then a constant: it has no effect.</p>
<p><b>2. Consequence.</b> In the Markowitz problem the $L_1$ penalty in fact penalises the short positions ($\|w\|_1 = 1 + 2\sum_{w_i \lt 0}|w_i|$). A large λ gives back the ban on short selling, which according to Jagannathan and Ma is itself a shrinkage of the covariance.</p>
<p><b>3. Hence two steps.</b> In index tracking we do the selection with a LASSO without the budget constraint (there the $L_1$ penalty has an effect), then refit for the selected shares with full investment.</p>
</details>
<div class="viz" id="viz-index"></div>
<h3>How is a sparse index tracking portfolio built in practice?</h3>
<ol class="steps">
  <li><span class="who">Portfolio manager</span><b>Aim and constraints.</b> The index to be tracked, the permitted tracking error (for example 0.5% per year), the maximum number of shares and whether short selling is allowed (for an index fund generally not) are determined.</li>
  <li><span class="who">Quant analyst</span><b>Data.</b> Daily (dividend-adjusted) returns for the elements of the index and for the index itself, for example for the last 1–2 years; part of the sample is set aside for validation.</li>
  <li><span class="who">Quant analyst</span><b>Selection.</b> Non-negative LASSO on the full path of λ; for every λ the number of selected shares and the validation tracking error. λ is decided by the question “how many shares are needed for the target error”.</li>
  <li><span class="who">Quant analyst</span><b>Refitting and checking.</b> Fully invested, non-negative weights for the selected shares; checking out of sample, sector exposures, liquidity.</li>
  <li><span class="who">Trading</span><b>Execution.</b> The orders are executed on the basis of the weights; because of transaction costs rebalancing is done with bands (only for a large deviation).</li>
  <li><span class="who">Risk management</span><b>Monitoring.</b> Daily tracking error and exposures; the selection is rerun quarterly (or when the index changes). The stability of the selected set is important: many replacements are a cost.</li>
</ol>
</section>

<section class="sec" id="c-paros">
<h2><span class="num">6</span>Outlook: pairwise likelihood in high dimensions</h2>
<p>The lecture mentions in this same part another tool of high-dimensional estimation. If the full likelihood of a many-dimensional model cannot be calculated (for example the joint extreme value distribution of many locations), the pairwise likelihood uses only the bivariate marginal densities.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pairwise likelihood</span>$$L_{\text{pair}}(\vartheta) = \prod_{i=1}^{n-1}\prod_{j=i+1}^nf_2(x_i, x_j;\ \vartheta)$$<p>Only the pairwise dependence is needed from the model; it can be calculated much faster.</p></div>
  <div class="fcard"><span class="flabel">Space-time example</span>$$\hat\vartheta = \arg\max\sum_t\sum_{k \in K}\sum_{s_1, s_2}\ln f_2(z_{s_1,t},\ z_{s_2,t+k};\ \vartheta)$$<p>s is the location, t the time, K the set of lags taken into account (for example 0, 1, 2, 4, 8).</p></div>
  <div class="fcard"><span class="flabel">Properties</span>$$\text{consistent but not efficient}$$<p>The estimate is consistent and asymptotically normal, but its variance is larger than that of the full ML; for the standard error a “sandwich” covariance is needed.</p></div>
</div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ We run LASSO without standardisation.</b><p class="ok">✓ The penalty depends on the scale; the unit of measurement would decide which variable drops out. We standardise, then scale the coefficients back.</p></div>
  <div class="bad"><b>✗ We choose λ on the basis of the training error.</b><p class="ok">✓ The training error always decreases as λ → 0. Cross-validation (or an information criterion) is needed.</p></div>
  <div class="bad"><b>✗ The variables selected by LASSO are the “true” ones.</b><p class="ok">✓ Of strongly correlated variables LASSO often chooses one almost at random; on another sample it may choose another. The stability of the selection has to be checked (for example with the bootstrap).</p></div>
  <div class="bad"><b>✗ The LASSO coefficients are unbiased estimates of the effects.</b><p class="ok">✓ LASSO shifts the remaining coefficients towards zero too, by λ. For effect sizes refitting (post-LASSO) or adaptive LASSO is needed.</p></div>
  <div class="bad"><b>✗ A random K-fold split on a time series.</b><p class="ok">✓ Future data get into the training sample used for forecasting the past, and the error is too optimistic. Rolling or block validation is needed.</p></div>
  <div class="bad"><b>✗ An L1 penalty on portfolio weights together with a ban on short selling.</b><p class="ok">✓ If $w \ge 0$ and $\sum w = 1$, then $\|w\|_1 = 1$: the penalty has no effect. For sparsity the selection has to be done without the budget constraint.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>What is the difference between the penalty and the result of LASSO and ridge?</summary>
<div class="ans">LASSO: $\lambda\sum|\vartheta_i|$ ($L_1$), it reduces the weights and sets some exactly to zero, so it selects variables too. Ridge: $\lambda\sum\vartheta_i^2$ ($L_2$), it shrinks every weight but sets none to zero; it stabilises the fit, and has a closed form.</div></details>
<details><summary>Why does a small shrinkage reduce the expected forecast error?</summary>
<div class="ans">For $(1 - \gamma)\hat\beta$ the error is $\sigma^2 + \gamma^2a + (1 - \gamma)^2b$; the derivative with respect to γ at γ = 0 is $-2b \lt 0$, so for a small γ &gt; 0 the decrease of the variance is larger than the increase of the bias². Optimum: $\gamma^* = b/(a + b)$.</div></details>
<details><summary>Derive the one-variable solution of LASSO!</summary>
<div class="ans">$\min\frac{1}{2}(z - b)^2 + \lambda|b|$; the subgradient condition is $0 \in b - z + \lambda\partial|b|$, from which $b = \mathrm{sign}(z)(|z| - \lambda)_+$.</div></details>
<details><summary>Why does LASSO give exact zeros geometrically?</summary>
<div class="ans">In the constrained form the permitted region is an $L_1$ ball (in two dimensions a diamond), whose corners are on the axes; the ellipse of the squared error typically touches it at a corner, where one coordinate is 0. The circle of ridge is smooth.</div></details>
<details><summary>How would you choose λ, and what is the one-standard-error rule?</summary>
<div class="ans">With 10-fold cross-validation: for every λ the average error on the parts left out. $\lambda_{\min}$ is the minimum; $\lambda_{1\text{SE}}$ is the largest λ whose CV error is at most one standard error larger than the minimum: a simpler model with a similar performance.</div></details>
<details><summary>What is the closed form of ridge, and why is it more stable than OLS?</summary>
<div class="ans">$\hat\beta = (X^TX + n\lambda I)^{-1}X^Ty$. The term added to the main diagonal raises the small eigenvalues, so the inverse of an ill-conditioned (multicollinear) $X^TX$ does not explode either.</div></details>
<details><summary>What does pairwise likelihood mean, and when do we use it?</summary>
<div class="ans">$\prod_{i \lt j}f_2(x_i, x_j; \vartheta)$: it is built only from the bivariate marginal densities. We use it in high dimensions (for example in spatial extreme value models), when the full likelihood cannot be calculated; it is consistent but less efficient.</div></details>
</div>
</section>
`;


  // ---------- 1. Geometria: rombusz, kör, ellipszisek ----------
  function vizGeom(root) {
    const f = frame(root, 'The diamond of LASSO and the circle of ridge', 'The plane of two coefficients. The pink point is the OLS estimate, and the contours of the squared error are ellipses around it (their shape is given by the correlation of the two variables). Blue is the permitted region of LASSO (|β₁| + |β₂| ≤ t), green that of ridge (β₁² + β₂² ≤ t²). The solution is where the smallest ellipse first touches the region: the blue and the green ellipse pass through this, and the filled points are the solutions. Set the second coordinate of the OLS point close to 0, and see when the LASSO solution gets to the corner.');
    const sT = slider(f.ctr, { label: 'budget t', min: 0.2, max: 3, step: 0.05, value: 1, format: n2 }, upd);
    const sB = slider(f.ctr, { label: '2nd coordinate of the OLS estimate', min: -1.5, max: 2, step: 0.05, value: 0.7, format: n2 }, upd);
    const sR = slider(f.ctr, { label: 'correlation ρ of the two variables', min: -0.8, max: 0.8, step: 0.1, value: 0.5, format: n1 }, upd);
    let lastW = 0;
    if (window.ResizeObserver) new ResizeObserver(() => { const w = f.plot.clientWidth; if (Math.abs(w - lastW) > 4) upd(); }).observe(f.plot);
    function upd() {
      const t = sT.value, rho = Math.round(sR.value * 10) / 10, bh = [2, Math.abs(sB.value) < 1e-9 ? 0 : sB.value], sq = Math.sqrt(1 - rho * rho);
      const Q = b => { const d1 = b[0] - bh[0], d2 = b[1] - bh[1]; return d1 * d1 + 2 * rho * d1 * d2 + d2 * d2; };
      const l1 = Math.abs(bh[0]) + Math.abs(bh[1]), l2 = Math.hypot(bh[0], bh[1]);
      // LASSO: pontos minimum a rombusz négy élén (egy élen a célfüggvény másodfokú az élparaméterben)
      let L = { b: bh.slice(), inside: true };
      if (l1 > t) {
        const V = [[t, 0], [0, t], [-t, 0], [0, -t]]; L = null;
        for (let e = 0; e < 4; e++) {
          const A = V[e], B = V[(e + 1) % 4], D = [B[0] - A[0], B[1] - A[1]], u = [A[0] - bh[0], A[1] - bh[1]];
          const SD = [D[0] + rho * D[1], rho * D[0] + D[1]], raw = -(u[0] * SD[0] + u[1] * SD[1]) / (D[0] * SD[0] + D[1] * SD[1]), s = Math.max(0, Math.min(1, raw));
          const b = [A[0] + s * D[0], A[1] + s * D[1]], q = Q(b);
          if (!L || q < L.q - 1e-12) L = { b, q, A, B, raw, s, e };
        }
        L.b = L.b.map(v => Math.abs(v) < 1e-9 ? 0 : v); L.inside = false;
      }
      L.q = Q(L.b);
      // ridge: β(μ) = (S + μI)⁻¹Sβ̂, μ ≥ 0 úgy, hogy ‖β(μ)‖₂ = t (felezéssel)
      const Sb = [bh[0] + rho * bh[1], rho * bh[0] + bh[1]];
      const bmu = mu => { const a = 1 + mu, det = a * a - rho * rho; return [(a * Sb[0] - rho * Sb[1]) / det, (-rho * Sb[0] + a * Sb[1]) / det]; };
      let Rr = { b: bh.slice(), mu: 0, inside: true };
      if (l2 > t) { let lo = 0, hi = 1; while (Math.hypot(...bmu(hi)) > t) hi *= 2; for (let k = 0; k < 80; k++) { const mid = (lo + hi) / 2; if (Math.hypot(...bmu(mid)) > t) lo = mid; else hi = mid; } Rr = { b: bmu(hi), mu: hi, inside: false }; }
      Rr.q = Q(Rr.b);
      const ell = c => { const out = []; for (let k = 0; k <= 160; k++) { const p = 2 * Math.PI * k / 160, v1 = Math.cos(p), v2 = Math.sin(p), r = Math.sqrt(c); out.push([bh[0] + r * (v1 - rho * v2 / sq), bh[1] + r * v2 / sq]); } return out; };
      const dia = [[t, 0], [0, t], [-t, 0], [0, -t], [t, 0]], circ = []; for (let k = 0; k <= 160; k++) circ.push([t * Math.cos(2 * Math.PI * k / 160), t * Math.sin(2 * Math.PI * k / 160)]);
      // egyenlő léptékű tengelyek: a tartomány a rajzterület oldalarányához igazodik
      const W = f.plot.clientWidth || 760; lastW = W; const H = Math.min(Math.max(W * 440 / 760, 240), 440 * 1.15), iw = W - 86, ih = H - 62;
      const xs = [-t, t, bh[0], L.b[0], Rr.b[0]], ys = [-t, t, bh[1], L.b[1], Rr.b[1]];
      let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const pd = 0.18 * Math.max(x1 - x0, y1 - y0);
      x0 -= pd; x1 += pd; y0 -= pd; y1 += pd;
      if ((x1 - x0) / iw > (y1 - y0) / ih) { const c = (y0 + y1) / 2, h = (x1 - x0) * ih / iw / 2; y0 = c - h; y1 = c + h; } else { const c = (x0 + x1) / 2, h = (y1 - y0) * iw / ih / 2; x0 = c - h; x1 = c + h; }
      const ser = [{ type: 'hline', value: 0, color: MUTED, dash: '2 4', width: 1 }, { type: 'vline', value: 0, color: MUTED, dash: '2 4', width: 1 }];
      if (!L.inside) [0.2, 0.5].forEach(k => ser.push({ type: 'line', data: ell(L.q * k), color: fade(MUTED, 60), width: 1.1, dash: '3 4', hover: false }));
      ser.push({ type: 'line', data: circ, color: C3, width: 2.2, hover: false }, { type: 'line', data: dia, color: C1, width: 2.6, hover: false });
      if (!Rr.inside) ser.push({ type: 'line', data: ell(Rr.q), color: fade(C3, 75), width: 1.6, dash: '6 4', hover: false });
      if (!L.inside) ser.push({ type: 'line', data: ell(L.q), color: fade(C1, 85), width: 1.6, dash: '6 4', hover: false });
      ser.push({ type: 'points', data: [bh], color: C2, r: 6 }, { type: 'points', data: [Rr.b], color: C3, r: 6 }, { type: 'points', data: [L.b], color: C1, r: 6 });
      draw(f.plot, { width: 760, height: 440, autoFit: false, x: { domain: [x0, x1], label: 'β₁', format: n1, ticks: 8 }, y: { domain: [y0, y1], label: 'β₂', format: n1 },
        legend: [{ label: 'LASSO: diamond and solution', color: C1 }, { label: 'ridge: circle and solution', color: C3 }, { label: 'OLS estimate', color: C2 }, { label: 'contours of the squared error', color: MUTED }],
        series: ser, tooltip: q => `(${n2(q[0])}; ${n2(q[1])})` });
      const nz = L.b.filter(v => v === 0).length;
      f.out.innerHTML = `<span>LASSO: <b>(${n2(L.b[0])}; ${n2(L.b[1])})</b></span><span>ridge: <b>(${n2(Rr.b[0])}; ${n2(Rr.b[1])})</b></span><span>zero coefficients: LASSO <b>${nz}</b>, ridge <b>${Rr.b.filter(v => Math.abs(v) < 1e-9).length}</b></span><span>excess squared error: LASSO <b>${n3(L.q)}</b>, ridge <b>${n3(Rr.q)}</b></span>`;
      const vert = !L.inside && (L.s <= 1e-9 || L.s >= 1 - 1e-9), zeroIdx = L.b[0] === 0 ? 1 : 2;
      const st = [
        ['First we check whether the OLS point is inside the two regions: we compare its \\(L_1\\) and \\(L_2\\) norms with t.', String.raw`|\hat\beta_1| + |\hat\beta_2| = ${F(Math.abs(bh[0]), 2)} + ${F(Math.abs(bh[1]), 2)} = ${F(l1, 2)}\ ${l1 > t ? '\\gt' : '\\le'}\ t = ${F(t, 2)}, \qquad \sqrt{\hat\beta_1^2 + \hat\beta_2^2} = ${F(l2, 3)}\ ${l2 > t ? '\\gt' : '\\le'}\ t`],
      ];
      if (L.inside) st.push(['The OLS point is inside the diamond: the constraint does not bind, and the LASSO solution is the OLS itself (no coefficient is zero if none of the OLS ones is).', String.raw`\beta^{\text{LASSO}} = \hat\beta = (${F(bh[0], 2)};\ ${F(bh[1], 2)})`]);
      else {
        const lab = p => `(${F(p[0], 2)};\\ ${F(p[1], 2)})`;
        st.push([`On every edge of the diamond the squared error is a quadratic function of the edge parameter (s ∈ [0, 1]), so it can be minimised exactly edge by edge: \\(\\beta(s) = A + sD\\), \\(D = B - A\\), and the minimum is at \\(s^* = -D^TS(A - \\hat\\beta)/(D^TSD)\\), where S = [[1, ρ], [ρ, 1]]. The best edge is between (${n2(L.A[0])}; ${n2(L.A[1])}) and (${n2(L.B[0])}; ${n2(L.B[1])}):`,
          String.raw`s^* = ${F(L.raw, 3)}\ \Rightarrow\ s = ${F(L.s, 3)}, \qquad \beta^{\text{LASSO}} = ${lab(L.b)}`]);
        st.push(vert ? [`The minimum along the edge fell outside the section [0, 1], so the solution is the endpoint of the edge, a corner of the diamond. Here \\(\\beta_${zeroIdx} = 0\\): LASSO has left this variable out of the model.`, String.raw`\beta_${zeroIdx} = 0, \qquad |\beta_1| + |\beta_2| = t = ${F(t, 2)}`]
          : ['The minimum is in the interior of the edge: both coefficients remain non-zero, but together they shrink to t. This happens if the direction of the OLS point is “diagonal” (both of its coordinates are large).', String.raw`|\beta_1| + |\beta_2| = ${F(Math.abs(L.b[0]), 3)} + ${F(Math.abs(L.b[1]), 3)} = ${F(t, 2)}`]);
      }
      st.push(Rr.inside ? ['The OLS point is inside the circle, and the ridge solution is the OLS itself too.', String.raw`\beta^{\text{ridge}} = \hat\beta`]
        : ['From the Lagrange condition the ridge solution has the form \\(\\beta(\\mu) = (S + \\mu I)^{-1}S\\hat\\beta\\) (this is exactly the ridge formula, μ is the penalty), and we choose μ (by bisection) so that the point falls on the circle. Neither coordinate is exactly 0:', String.raw`\mu = ${F(Rr.mu, 3)}, \qquad \beta^{\text{ridge}} = (${F(Rr.b[0], 3)};\ ${F(Rr.b[1], 3)}), \qquad \|\beta^{\text{ridge}}\|_2 = ${F(Math.hypot(...Rr.b), 3)}`]);
      st.push(['The price of the constraint: how much larger the squared error is in the solution than at the OLS point (the part above the minimum, \\((\\beta - \\hat\\beta)^TS(\\beta - \\hat\\beta)\\)). With the same t the circle contains the diamond (we look for the minimum on a larger set), so that of ridge is never larger:', String.raw`Q(\beta^{\text{LASSO}}) = ${F(L.q, 3)}, \qquad Q(\beta^{\text{ridge}}) = ${F(Rr.q, 3)}`]);
      explain(f.calc, null, st);
    }
    upd();
  }

  // ---------- 2. Regularizációs út ----------
  const NM = ['β₁', 'β₂', 'β₃', 'β₄', 'β₅', 'β₆', 'β₇', 'β₈'];
  const PLEG = [{ label: 'β₁ (true 3)', color: C1 }, { label: 'β₂ (true −2)', color: C2 }, { label: 'β₅ (true 1.5)', color: C3 }, { label: 'five variables with a true effect of 0', color: MUTED }];
  const pathSeries = (xs, path) => [...Array(P)].map((_, j) => ({ type: 'line', data: xs.map((x, k) => [x, path[k][j]]), color: VCOL(j), width: [0, 1, 4].includes(j) ? 2.4 : 1.4, hover: false }));
  const l1n = b => b.reduce((s, v) => s + Math.abs(v), 0);
  function vizPath(root) {
    const f = frame(root, 'Regularisation path: how the coefficients change with the penalty', 'Simulated data: n = 80 observations, 8 standardised explanatory variables, of which only three have an effect (β₁ = 3, β₂ = −2, β₅ = 1.5), and the standard deviation of the noise is 3. The horizontal axis on both panels is the degree of shrinkage: s = ‖β‖₁ / ‖β_OLS‖₁ (0: every coefficient is zero, 1: OLS). On the left LASSO: the coefficients enter one by one, piecewise linearly. On the right ridge: every coefficient grows at once, smoothly, and none is exactly zero.');
    const sR = slider(f.ctr, { label: 'correlation ρ of the variables', min: 0, max: 0.9, step: 0.1, value: 0.5, format: n1 }, () => { cache = null; upd(); });
    const sS = slider(f.ctr, { label: 'shrinkage s', min: 0, max: 1, step: 0.01, value: 0.4, format: n2 }, upd);
    let seed = 1, cache = null; buttons(f, [['New data', () => { seed++; cache = null; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function build() {
      const g = rng(11 + seed * 31), D = standardize(genData(g, 80, Math.round(sR.value * 10) / 10)), ols = ridge(D.X, D.y, 0), lo = l1n(ols), lm = lamMax(D.X, D.y);
      const lams = [], rl = []; for (let k = 0; k <= 80; k++) { lams.push(lm * 10 ** (-4 * k / 80)); rl.push(10 ** (4 - 8 * k / 80)); }
      const lp = lassoPath(D.X, D.y, lams), rp = rl.map(l => ridge(D.X, D.y, l));
      lp.push(ols.slice()); rp.push(ols.slice());
      cache = { D, ols, lo, lm, lams, lp, rl, rp, ls: lp.map(b => l1n(b) / lo), rs: rp.map(b => l1n(b) / lo) };
    }
    // adott s-hez tartozó λ felezéssel a log λ skálán, a rácspontok közötti szakaszon
    function atS(s, kind) {
      const c = cache, ss = kind === 'L' ? c.ls : c.rs, grid = kind === 'L' ? c.lams : c.rl, path = kind === 'L' ? c.lp : c.rp, last = grid.length - 1;
      if (s <= ss[0] + 1e-12) return { lam: grid[0], b: path[0].slice() };
      if (s >= 1 - 1e-9 || s >= ss[last]) return { lam: s >= 1 - 1e-9 ? 0 : grid[last], b: s >= 1 - 1e-9 ? c.ols.slice() : path[last].slice() };
      let k = 0; while (k < last && ss[k + 1] < s) k++;
      let lo = Math.log(grid[k + 1]), hi = Math.log(grid[k]), b = path[k + 1].slice();
      const fit = l => kind === 'L' ? lassoCD(c.D.X, c.D.y, l, path[k]) : ridge(c.D.X, c.D.y, l);
      for (let it = 0; it < 30; it++) { const mid = (lo + hi) / 2, bm = fit(Math.exp(mid)); if (l1n(bm) / c.lo > s) lo = mid; else hi = mid; b = bm; }
      const lam = Math.exp((lo + hi) / 2); return { lam, b: fit(lam) };
    }
    function upd() {
      if (!cache) build();
      const c = cache, s = sS.value, L = atS(s, 'L'), R = atS(s, 'R');
      const all = c.lp.concat(c.rp).flat(), ymin = Math.min(...all, 0), ymax = Math.max(...all, 0), pad = (ymax - ymin) * 0.08;
      const opt = (el, xs, path, b, name) => draw(el, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 'shrinkage s = ‖β‖₁ / ‖β_OLS‖₁', format: n1, ticks: 5 }, y: { domain: [ymin - pad, ymax + pad], label: name + ' coefficients', format: n1 },
        legend: PLEG, series: [{ type: 'hline', value: 0, color: MUTED, dash: '2 4', width: 1 }].concat(pathSeries(xs, path), [{ type: 'vline', value: s, color: C4, dash: '4 3' }, { type: 'points', data: b.map(v => [s, v]), color: C4, r: 3.5, ring: false }]),
        tooltip: q => `s = ${n2(q[0])}: ${n2(q[1])}` });
      opt(Lp, c.ls, c.lp, L.b, 'LASSO'); opt(Rp, c.rs, c.rp, R.b, 'ridge');
      const nzL = L.b.map((v, j) => Math.abs(v) > 1e-10 ? j : -1).filter(j => j >= 0), tp = nzL.filter(j => BETA[j] !== 0).length, fp = nzL.length - tp;
      f.out.innerHTML = `<span>LASSO: λ = <b>${n3(L.lam)}</b>, non-zero: <b>${nzL.length}</b> / 8</span><span>of these true: <b>${tp}</b>, false: <b>${fp}</b></span><span>ridge: λ = <b>${L.lam === 0 ? '0' : R.lam < 0.01 ? R.lam.toExponential(1).replace('.', '.') : n3(R.lam)}</b>, non-zero: <b>8</b> / 8</span>`;
      // puha küszöbölés: egy bent lévő és egy kint lévő változó z-értéke a részleges reziduumból
      const X = c.D.X, y = c.D.y, n = X.length, r = y.map((v, i) => v - X[i].reduce((a, x, j) => a + x * L.b[j], 0));
      const zf = j => { let z = 0; for (let i = 0; i < n; i++) z += X[i][j] * r[i]; return z / n + L.b[j]; };
      const zs = L.b.map((_, j) => zf(j)), inJ = nzL.length ? nzL.reduce((a, j) => Math.abs(L.b[j]) > Math.abs(L.b[a]) ? j : a, nzL[0]) : 0;
      const outs = [...Array(P).keys()].filter(j => !nzL.includes(j)), outJ = outs.length ? outs.reduce((a, j) => Math.abs(zs[j]) > Math.abs(zs[a]) ? j : a, outs[0]) : -1;
      const st = [
        ['The λ path has an upper end: if λ is at least this large, the zero vector is optimal (the subgradient condition holds for every j). We start from here, and for the decreasing values of λ we always start the coordinate descent from the previous solution (warm start):', String.raw`\lambda_{\max} = \max_j\frac{|x_j^Ty|}{n} = ${F(c.lm, 3)}, \qquad \text{for the chosen } s = ${F(s, 2)}\text{} \lambda = ${F(L.lam, 4)}`],
      ];
      if (L.lam > 0 && nzL.length) st.push([`In the converged solution every coordinate is in “balance”: the coefficient ${NM[inJ]} is the soft thresholding of the value (z) of the one-variable regression on the partial residual. For a variable that is in, |z| > λ, and the coefficient is smaller than z in absolute value by λ:`, String.raw`z_{${inJ + 1}} = \tfrac{1}{n}x_{${inJ + 1}}^Tr_{${inJ + 1}} = ${sg(zs[inJ], 3)}, \qquad \beta_{${inJ + 1}} = S(${F(zs[inJ], 3)},\ ${F(L.lam, 3)}) = ${sg(L.b[inJ], 3)}`]);
      if (L.lam > 0 && outJ >= 0) st.push([`Of the variables outside, ${NM[outJ]} has the largest |z|, but even this does not reach λ, so it is exactly 0. If λ falls below this, this variable enters next:`, String.raw`|z_{${outJ + 1}}| = ${F(Math.abs(zs[outJ]), 3)} \le \lambda = ${F(L.lam, 3)} \ \Rightarrow\ \beta_{${outJ + 1}} = S(${F(zs[outJ], 3)},\ ${F(L.lam, 3)}) = 0`]);
      st.push([`LASSO keeps ${nzL.length} variables in (${nzL.map(j => NM[j]).join(', ') || 'none'}). In the true model there are three non-zero effects; ${fp ? `${fp} false inclusions come from noise (the smaller λ is, the more of these there are)` : 'there is no false inclusion'}${tp < 3 ? `, and ${3 - tp} true variables are still missing (with a large λ the weaker effects are left out)` : ''}.`, String.raw`\#\{j : \beta_j \ne 0\} = ${nzL.length}, \qquad \|\beta^{\text{LASSO}}\|_1 = ${F(l1n(L.b), 3)} = ${F(s, 2)}\cdot\|\hat\beta_{\text{OLS}}\|_1`]);
      st.push(['For the same \\(L_1\\) norm a different λ belongs to ridge (the penalty is different). Calculated from the closed form all eight coefficients are non-zero; the one with the smallest absolute value:', String.raw`\hat\beta^{\text{ridge}} = \big(\tfrac{1}{n}X^TX + \lambda I\big)^{-1}\tfrac{1}{n}X^Ty, \quad \lambda = ${R.lam < 0.001 ? F(R.lam, 6) : F(R.lam, 3)}, \quad \min_j|\beta_j| = ${F(Math.min(...R.b.map(Math.abs)), 4)}`]);
      explain(f.calc, null, st);
    }
    upd();
  }

  // ---------- 3. Torzítás–variancia Monte Carlo ----------
  function genSig(g, n, rho, sig) { const X = [], y = [];
    for (let i = 0; i < n; i++) { const z = []; let prev = normal(g); z.push(prev); for (let j = 1; j < P; j++) { prev = rho * prev + Math.sqrt(1 - rho * rho) * normal(g); z.push(prev); }
      X.push(z); y.push(z.reduce((s, v, j) => s + v * BETA[j], 0) + sig * normal(g)); }
    return { X, y }; }
  function vizBV(root) {
    const f = frame(root, 'Bias² and variance for ridge (Monte Carlo)', 'We fit the ridge on 300 independent training samples for every λ, and measure the forecast at 50 fixed new points. The bias² is the deviation of the average forecast from the true x₀β (squared, averaged over the points), the variance is the scatter of the forecasts between the samples. The blue curve is the sum of the two: this much of the expected squared forecast error depends on the estimation (the noise σ² is added to this). The dashed line is the level of the OLS (λ = 0).');
    const sN = slider(f.ctr, { label: 'training sample n', min: 20, max: 200, step: 10, value: 30, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'standard deviation of the noise σ', min: 1, max: 6, step: 0.5, value: 3, format: n1 }, upd);
    const sR = slider(f.ctr, { label: 'correlation ρ of the variables', min: 0, max: 0.9, step: 0.1, value: 0.6, format: n1 }, upd);
    const sL = slider(f.ctr, { label: 'log₁₀ λ examined', min: -3, max: 2, step: 0.1, value: -0.5, format: n1 }, upd);
    let cache = null;
    function build(n, sig, rho) {
      const g = rng(97), X0 = genSig(g, 50, rho, 0).X, f0 = X0.map(x => x.reduce((a, v, j) => a + v * BETA[j], 0));
      const LG = []; for (let k = 0; k <= 50; k++) LG.push(-3 + 5 * k / 50);
      const lams = [0].concat(LG.map(v => 10 ** v)), S1 = lams.map(() => new Float64Array(50)), S2 = lams.map(() => new Float64Array(50)), R = 300, gg = rng(1234 + n * 7 + Math.round(sig * 10) * 131 + Math.round(rho * 10) * 17);
      for (let rep = 0; rep < R; rep++) {
        const D = genSig(gg, n, rho, sig), A = [...Array(P)].map(() => new Array(P).fill(0)), cv = new Array(P).fill(0);
        for (let i = 0; i < n; i++) for (let j = 0; j < P; j++) { cv[j] += D.X[i][j] * D.y[i] / n; for (let k = 0; k < P; k++) A[j][k] += D.X[i][j] * D.X[i][k] / n; }
        lams.forEach((l, li) => { const M = A.map((row, j) => row.map((v, k) => v + (j === k ? l : 0))), b = solve(M, cv);
          for (let i = 0; i < 50; i++) { let p = 0; for (let j = 0; j < P; j++) p += X0[i][j] * b[j]; S1[li][i] += p; S2[li][i] += p * p; } });
      }
      const bias2 = [], vr = [];
      lams.forEach((l, li) => { let bb = 0, vv = 0; for (let i = 0; i < 50; i++) { const m = S1[li][i] / R; bb += (m - f0[i]) ** 2 / 50; vv += (S2[li][i] / R - m * m) * R / (R - 1) / 50; } bias2.push(bb); vr.push(vv); });
      const a = f0.reduce((s, v) => s + v * v, 0) / 50;
      return { key: [n, sig, rho].join('|'), LG, lams, bias2, vr, a };
    }
    function upd() {
      const n = sN.value, sig = sS.value, rho = Math.round(sR.value * 10) / 10, key = [n, sig, rho].join('|');
      if (!cache || cache.key !== key) cache = build(n, sig, rho);
      const c = cache, tot = c.bias2.map((b, i) => b + c.vr[i]);
      const xs = c.LG, d = arr => xs.map((x, k) => [x, arr[k + 1]]);
      let km = 1; for (let k = 1; k < tot.length; k++) if (tot[k] < tot[km]) km = k;
      const lv = Math.round(sL.value * 10) / 10, kl = Math.round((lv + 3) * 10) + 1, ymax = Math.max(...tot) * 1.08;
      draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [-3, 2], label: 'λ (log scale)', format: pow10, ticks: 6 }, y: { domain: [0, ymax], label: 'error without the noise σ²', format: ymax > 20 ? n0 : n1 },
        legend: [{ label: 'bias² + variance', color: C1 }, { label: 'bias²', color: C2 }, { label: 'variance', color: C3 }, { label: 'level of the OLS', color: MUTED }],
        series: [{ type: 'hline', value: tot[0], color: MUTED, dash: '6 4' }, { type: 'line', data: d(c.bias2), color: C2, width: 2 }, { type: 'line', data: d(c.vr), color: C3, width: 2 }, { type: 'line', data: d(tot), color: C1, width: 2.8 },
          { type: 'vline', value: lv, color: C4, dash: '4 3' }, { type: 'points', data: [[xs[km - 1], tot[km]]], color: C1, r: 6 }],
        tooltip: q => `λ = ${n3(10 ** q[0])}: ${n3(q[1])}` });
      const b0 = c.vr[0], a = c.a, gs = b0 / (a + b0), best = a * b0 / (a + b0), lamS = c.lams[km];
      f.out.innerHTML = `<span>OLS: bias² + variance = <b>${n2(tot[0])}</b></span><span>best λ ≈ <b>${n3(lamS)}</b>: <b>${n2(tot[km])}</b></span><span>improvement: <b>${n0(100 * (1 - tot[km] / tot[0]))}%</b></span><span>at the chosen λ: <b>${n2(tot[kl])}</b></span>`;
      explain(f.calc, null, [
        [`With the chosen λ = ${n3(c.lams[kl])}, from the average and the standard deviation of the 300 forecasts (averaged over the 50 test points):`, String.raw`\text{bias}^2 = ${F(c.bias2[kl], 3)}, \qquad \text{variance} = ${F(c.vr[kl], 3)}, \qquad \text{amount} = ${F(tot[kl], 3)}`],
        ['The expected squared forecast error for a new observation adds to this the variance of the noise (which no estimator can reduce):', String.raw`E(Y - x_0\hat\beta)^2 = \sigma^2 + \text{bias}^2 + \text{variance} = ${F(sig * sig, 2)} + ${F(c.bias2[kl], 3)} + ${F(c.vr[kl], 3)} = ${F(sig * sig + tot[kl], 3)}`],
        ['The two quantities needed for the formula of the lecture: \\(a = (x_0\\beta)^2\\) (averaged over the test points) and \\(b = x_0\\Sigma(\\hat\\beta)x_0^T\\), the variance of the OLS (from the simulation, λ = 0):', String.raw`a = ${F(a, 3)}, \qquad b = ${F(b0, 3)}`],
        ['The optimum of the simple shrinkage \\((1 - \\gamma)\\hat\\beta\\) and the error reached there. The derivative at γ = 0 is \\(-2b \\lt 0\\), so a small shrinkage certainly improves:', String.raw`\gamma^* = \frac{b}{a + b} = \frac{${F(b0, 3)}}{${F(a + b0, 3)}} = ${F(gs, 3)}, \qquad \gamma^{*2}a + (1 - \gamma^*)^2b = \frac{ab}{a + b} = ${F(best, 3)}`],
        [`With the best λ ridge ${tot[km] <= best ? 'is even better than this, because it does not shrink with a single common γ but direction by direction (more strongly in the noisy directions with small eigenvalues)' : 'achieves roughly the same (the γ shrinkage here uses the knowledge of the true a, ridge does not)'}:`, String.raw`\min_\lambda(\text{bias}^2 + \text{variance}) = ${F(tot[km], 3)} \quad (\lambda \approx ${F(lamS, 3)}), \qquad \text{OLS: } ${F(tot[0], 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Keresztvalidáció ----------
  function predStd(S, b, x) { let p = S.my; for (let j = 0; j < P; j++) p += (x[j] - S.m[j]) / S.s[j] * b[j]; return p; }
  function vizCV(root) {
    const f = frame(root, 'K-fold cross-validation along the LASSO path', 'On the left the cross-validation error as a function of λ (blue points, the vertical bars are ± one standard error), the true forecast error of an independent test sample of 2000 elements (pink) and the training error (grey, dashed). The green line is the CV minimum (λ_min), the orange one the λ_1SE of the one-standard-error rule. On the right, on the same axis, the LASSO coefficients: to the right (large λ) fewer and fewer variables remain in.');
    const sN = slider(f.ctr, { label: 'training sample n', min: 40, max: 300, step: 20, value: 100, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'number of parts K', min: 3, max: 20, step: 1, value: 10, format: n0 }, upd);
    let seed = 1, cache = null; buttons(f, [['New data', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function build(n, K) {
      const g = rng(91 + seed * 43), raw = genData(g, n, 0.5), test = genData(rng(777 + seed), 2000, 0.5), S = standardize(raw), lm = lamMax(S.X, S.y);
      const NL = 60, lams = []; for (let k = 0; k < NL; k++) lams.push(lm * 10 ** (-3 * k / (NL - 1)));
      const path = lassoPath(S.X, S.y, lams);
      const mse = (St, b, X, y) => X.reduce((a, x, i) => a + (y[i] - predStd(St, b, x)) ** 2, 0) / X.length;
      const testE = path.map(b => mse(S, b, test.X, test.y)), trainE = path.map(b => mse(S, b, raw.X, raw.y));
      const perm = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const foldE = [...Array(K)].map(() => new Array(NL).fill(0)), foldN = new Array(K).fill(0), sq = new Array(NL).fill(0);
      for (let k = 0; k < K; k++) {
        const tr = perm.filter((_, i) => i % K !== k), te = perm.filter((_, i) => i % K === k);
        const St = standardize({ X: tr.map(i => raw.X[i]), y: tr.map(i => raw.y[i]) }), pk = lassoPath(St.X, St.y, lams);
        foldN[k] = te.length;
        pk.forEach((b, li) => { let s = 0; te.forEach(i => { s += (raw.y[i] - predStd(St, b, raw.X[i])) ** 2; }); foldE[k][li] = s / te.length; sq[li] += s; });
      }
      const cv = sq.map(s => s / n), se = cv.map((m, li) => { let v = 0; for (let k = 0; k < K; k++) v += (foldE[k][li] - m) ** 2; return Math.sqrt(v / (K - 1)) / Math.sqrt(K); });
      let im = 0; for (let li = 1; li < NL; li++) if (cv[li] < cv[im]) im = li;
      let i1 = im; for (let li = 0; li < im; li++) if (cv[li] <= cv[im] + se[im]) { i1 = li; break; }
      return { key: [n, K, seed].join('|'), lams, path, testE, trainE, cv, se, im, i1, foldN };
    }
    function upd() {
      const n = sN.value, K = sK.value, key = [n, K, seed].join('|');
      if (!cache || cache.key !== key) cache = build(n, K);
      const c = cache, lx = c.lams.map(Math.log10), ys = c.cv.map((m, i) => m + c.se[i]).concat(c.testE, c.trainE), ymin = Math.min(...c.trainE, ...c.testE, ...c.cv.map((m, i) => m - c.se[i])), ymax = Math.max(...ys), pad = (ymax - ymin) * 0.06;
      const bars = c.cv.map((m, i) => ({ type: 'segment', from: [lx[i], m - c.se[i]], to: [lx[i], m + c.se[i]], color: fade(C1, 55), width: 1.5 }));
      const vl = [{ type: 'vline', value: lx[c.im], color: C3, dash: '4 3', width: 1.6 }, { type: 'vline', value: lx[c.i1], color: C4, dash: '4 3', width: 1.6 }];
      const xd = [lx[lx.length - 1], lx[0]], xf = n1;
      draw(Lp, { width: 380, height: 340, autoFit: false, x: { domain: xd, label: 'log₁₀ λ', format: xf, ticks: 5 }, y: { domain: [Math.max(0, ymin - pad), ymax + pad], label: 'mean squared error', format: n0 },
        legend: [{ label: `${K}-fold CV ± SE`, color: C1 }, { label: 'test sample', color: C2 }, { label: 'training error', color: MUTED }, { label: 'λ_min', color: C3 }, { label: 'λ_1SE', color: C4 }],
        series: bars.concat(vl, [{ type: 'line', data: lx.map((x, i) => [x, c.trainE[i]]), color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: lx.map((x, i) => [x, c.testE[i]]), color: C2, width: 2.2 },
          { type: 'points', data: lx.map((x, i) => [x, c.cv[i]]), color: C1, r: 3, ring: false }]),
        tooltip: q => `λ = ${n3(10 ** q[0])}: ${n2(q[1])}` });
      const all = c.path.flat(), bmin = Math.min(...all, 0), bmax = Math.max(...all, 0), bp = (bmax - bmin) * 0.08;
      draw(Rp, { width: 380, height: 340, autoFit: false, x: { domain: xd, label: 'log₁₀ λ', format: xf, ticks: 5 }, y: { domain: [bmin - bp, bmax + bp], label: 'standardised coefficient', format: n1 },
        legend: PLEG, series: [{ type: 'hline', value: 0, color: MUTED, dash: '2 4', width: 1 }].concat(pathSeries(lx, c.path), vl), tooltip: q => `${n2(q[1])}` });
      const nz = b => b.filter(v => Math.abs(v) > 1e-10).length, im = c.im, i1 = c.i1, last = c.lams.length - 1;
      f.out.innerHTML = `<span>λ_min = <b>${n3(c.lams[im])}</b> (${nz(c.path[im])} variables)</span><span>λ_1SE = <b>${n3(c.lams[i1])}</b> (${nz(c.path[i1])} variables)</span><span>test sample error: <b>${n2(c.testE[im])}</b> / <b>${n2(c.testE[i1])}</b></span><span>noise: σ² = <b>9</b></span>`;
      const fm = Math.min(...c.foldN), fM = Math.max(...c.foldN);
      explain(f.calc, null, [
        [`We divide the ${n} observations in random order into ${K} parts (${fm === fM ? fm : fm + '–' + fM} elements each). We leave every part out once, calculate the full λ path on the remaining ${fm === fM ? n - fm : (n - fM) + '–' + (n - fm)} elements (standardising with their own mean and standard deviation), and measure the error on the part left out.`, String.raw`\mathrm{CV}(\lambda) = \frac{1}{n}\sum_{k=1}^{${K}}\sum_{i \in I_k}\big(y_i - \hat y_i^{(-k)}(\lambda)\big)^2`],
        ['The minimum of the CV error, and the standard error from the standard deviation of the K partial errors:', String.raw`\lambda_{\min} = ${F(c.lams[im], 4)}, \qquad \mathrm{CV}(\lambda_{\min}) = ${F(c.cv[im], 3)}, \qquad \mathrm{SE} = \frac{\mathrm{sd}(\mathrm{CV}_1, \dots, \mathrm{CV}_{${K}})}{\sqrt{${K}}} = ${F(c.se[im], 3)}`],
        [`One-standard-error rule: the largest λ whose CV error does not exceed the threshold. The model keeps ${nz(c.path[i1])} variables instead of ${nz(c.path[im])}.`, String.raw`\mathrm{CV}(\lambda) \le ${F(c.cv[im], 3)} + ${F(c.se[im], 3)} = ${F(c.cv[im] + c.se[im], 3)} \ \Rightarrow\ \lambda_{1\text{SE}} = ${F(c.lams[i1], 4)}`],
        [`Checking on the independent test sample: the lower limit of the true forecast error is the variance of the noise (σ² = 9). The smallest λ (close to OLS) gives ${n2(c.testE[last])} on the test, and the training error there is ${n2(c.trainE[last])}${c.trainE[last] < c.testE[last] ? ': the training error is too optimistic, so we cannot choose by it.' : '. In this sample the noise happened to be larger than in the test sample, so now the training error is the larger; on average (over many samples), however, the training error underestimates the forecast error, and it is smallest for the smallest λ, so we cannot choose by it.'}`, String.raw`\text{test: } \lambda_{\min} \to ${F(c.testE[im], 3)}, \quad \lambda_{1\text{SE}} \to ${F(c.testE[i1], 3)}, \quad \lambda \approx 0 \to ${F(c.testE[last], 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. Ritka indexkövetés ----------
  const NS = 40, TT = 250;
  function projSimplex(v) { const u = v.slice().sort((a, b) => b - a); let cs = 0, th = 0; for (let i = 0; i < u.length; i++) { cs += u[i]; const t = (cs - 1) / (i + 1); if (u[i] - t > 0) th = t; } return v.map(x => Math.max(0, x - th)); }
  function vizIndex(root) {
    const f = frame(root, 'Sparse index tracking portfolio: LASSO selection and refitting', 'Simulated market: 40 shares in four sectors (10 per sector), daily returns with one market and four sector factors and idiosyncratic noise; the index is weighted by market capitalisation (a few large companies with a large weight, many small ones with a small weight). We select and fit on the first 250 days, and measure on the second 250 days (out of sample). On the left the weights with the chosen λ: the column is the refitted weight, the pink point the raw LASSO weight, the grey point the index weight of the share (full replication). On the right the annualised tracking error as a function of λ.');
    const sL = slider(f.ctr, { label: 'penalty: log₁₀(λ / λ_max)', min: -2, max: -0.05, step: 0.05, value: -0.6, format: n2 }, upd);
    const sE = slider(f.ctr, { label: 'idiosyncratic risk (daily std. dev., %)', min: 0.5, max: 3, step: 0.25, value: 1.5, format: n2 }, upd);
    let seed = 1, cache = null; buttons(f, [['New data', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function build(se) {
      const g = rng(19 + seed * 59), beta = [], R = [], rI = [], cap = [];
      for (let i = 0; i < NS; i++) { beta.push(0.6 + 0.8 * g()); cap.push(Math.exp(0.9 * normal(g))); }
      const csum = cap.reduce((a, v) => a + v, 0), wI = cap.map(v => v / csum);
      for (let t = 0; t < 2 * TT; t++) { const m = 0.04 + normal(g), sf = [0, 1, 2, 3].map(() => 0.6 * normal(g)), row = [];
        for (let i = 0; i < NS; i++) row.push(beta[i] * m + sf[Math.floor(i / 10)] + se * normal(g));
        R.push(row); rI.push(row.reduce((a, v, i) => a + v * wI[i], 0)); }
      const mu = new Array(NS).fill(0); let mI = 0; for (let t = 0; t < TT; t++) { for (let i = 0; i < NS; i++) mu[i] += R[t][i] / TT; mI += rI[t] / TT; }
      const G = [...Array(NS)].map(() => new Float64Array(NS)), cvec = new Float64Array(NS);
      for (let t = 0; t < TT; t++) { const d = R[t].map((v, i) => v - mu[i]), dI = rI[t] - mI; for (let i = 0; i < NS; i++) { cvec[i] += d[i] * dI / TT; for (let j = 0; j < NS; j++) G[i][j] += d[i] * d[j] / TT; } }
      const lmax = Math.max(...cvec), NL = 60, lams = []; for (let k = 0; k < NL; k++) lams.push(lmax * 10 ** (-2 * k / (NL - 1)));
      // nemnegatív LASSO koordináta-módszerrel a Gram-mátrixon, meleg indítással
      const w = new Float64Array(NS), paths = [];
      lams.forEach(l => { for (let it = 0; it < 2000; it++) { let dm = 0; for (let j = 0; j < NS; j++) { let s = cvec[j]; for (let k = 0; k < NS; k++) if (k !== j) s -= G[j][k] * w[k]; const nw = Math.max(0, (s - l) / G[j][j]); dm = Math.max(dm, Math.abs(nw - w[j])); w[j] = nw; } if (dm < 1e-10) break; } paths.push(Array.from(w)); });
      const te = (wv, a, b) => { const e = []; for (let t = a; t < b; t++) e.push(rI[t] - R[t].reduce((s, v, i) => s + v * wv[i], 0)); const m = e.reduce((s, v) => s + v, 0) / e.length; return Math.sqrt(250 * e.reduce((s, v) => s + (v - m) ** 2, 0) / (e.length - 1)); };
      const res = paths.map(wl => {
        const S = wl.map((v, i) => v > 1e-10 ? i : -1).filter(i => i >= 0); let ws = S.map(() => 1 / S.length);
        if (S.length > 1) { let Lc = 0; S.forEach(i => { let r = 0; S.forEach(j => r += Math.abs(G[i][j])); Lc = Math.max(Lc, r); });
          for (let it = 0; it < 600; it++) { const gr = S.map((i, a) => 2 * (S.reduce((s, j, b) => s + G[i][j] * ws[b], 0) - cvec[i])); ws = projSimplex(ws.map((v, a) => v - gr[a] / (2 * Lc))); } }
        const wf = new Array(NS).fill(0); S.forEach((i, a) => wf[i] = ws[a]);
        return { S, wf, wl, sum: wl.reduce((a, v) => a + v, 0), teIn: te(wf, 0, TT), teOut: te(wf, TT, 2 * TT), teRaw: te(wl, TT, 2 * TT) };
      });
      const idxVol = Math.sqrt(250) * Math.sqrt(rI.slice(TT).reduce((a, v, _, arr) => a + (v - arr.reduce((s, x) => s + x, 0) / TT) ** 2, 0) / (TT - 1));
      return { key: [se, seed].join('|'), lams, lmax, res, G, cvec, idxVol, wI };
    }
    function upd() {
      const se = sE.value, key = [se, seed].join('|');
      if (!cache || cache.key !== key) cache = build(se);
      const c = cache, NL = c.lams.length, k = Math.max(0, Math.min(NL - 1, Math.round(-sL.value / 2 * (NL - 1)))), r = c.res[k], lx = c.lams.map(l => Math.log10(l / c.lmax));
      const wmax = Math.max(...r.wf, ...r.wl, ...c.wI) * 100 * 1.12;
      const bars = r.wf.map((v, i) => v > 0 ? { type: 'segment', from: [i + 1, 0], to: [i + 1, v * 100], color: C1, width: 6 } : null).filter(Boolean);
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 41], label: 'share (1–10, 11–20, 21–30, 31–40: four sectors)', format: n0, ticks: 8 }, y: { domain: [0, wmax], label: 'weight (%)', format: wmax > 20 ? n0 : n1 },
        legend: [{ label: 'refitted weight', color: C1 }, { label: 'raw LASSO weight', color: C2 }, { label: 'index weight', color: MUTED }],
        series: [...[10.5, 20.5, 30.5].map(v => ({ type: 'vline', value: v, color: fade(MUTED, 50), dash: '2 4', width: 1 }))].concat(bars, [{ type: 'points', data: c.wI.map((v, i) => [i + 1, v * 100]), color: MUTED, r: 3, ring: false }, { type: 'points', data: r.wl.map((v, i) => [i + 1, v * 100]).filter(q => q[1] > 0), color: C2, r: 3.5, ring: false }]),
        tooltip: q => `share ${q[0]}: ${n2(q[1])}%` });
      const tes = c.res.flatMap(q => [q.teOut, q.teIn, q.teRaw]), tmax = Math.max(...tes) * 1.08;
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [-2, 0], label: 'log₁₀(λ / λ_max)', format: n1, ticks: 6 }, y: { domain: [0, tmax], label: 'tracking error (annualised, %)', format: n0 },
        legend: [{ label: 'refitted, out of sample', color: C1 }, { label: 'raw LASSO, out of sample', color: C2 }, { label: 'refitted, in sample', color: MUTED }],
        series: [{ type: 'line', data: lx.map((x, i) => [x, c.res[i].teRaw]), color: C2, width: 1.8, dash: '6 4' }, { type: 'line', data: lx.map((x, i) => [x, c.res[i].teIn]), color: MUTED, width: 1.6, dash: '3 3', hover: false },
          { type: 'line', data: lx.map((x, i) => [x, c.res[i].teOut]), color: C1, width: 2.6 }, { type: 'vline', value: lx[k], color: C4, dash: '4 3' }, { type: 'points', data: [[lx[k], r.teOut]], color: C1, r: 5 }],
        tooltip: q => `log₁₀(λ/λ_max) = ${n2(q[0])}: ${n2(q[1])}%` });
      const sect = [0, 1, 2, 3].map(s => r.S.filter(i => Math.floor(i / 10) === s).length), top = r.S.length ? r.S.reduce((a, i) => r.wl[i] > r.wl[a] ? i : a, r.S[0]) : 0;
      f.out.innerHTML = `<span>selected shares: <b>${r.S.length}</b> / 40</span><span>by sector: <b>${sect.join(' · ')}</b></span><span>tracking error (out of sample): <b>${n2(r.teOut)}%</b></span><span>sum of the raw LASSO weights: <b>${n0(100 * r.sum)}%</b></span>`;
      let sTop = c.cvec[top]; for (let j = 0; j < NS; j++) if (j !== top) sTop -= c.G[top][j] * r.wl[j];
      explain(f.calc, null, [
        ['The non-negative LASSO works on the covariance matrix of the returns (G) and the covariances with the index (c). The upper limit: if λ is at least the largest c, every weight is 0. The chosen penalty:', String.raw`\lambda_{\max} = \max_j c_j = \max_j\widehat{\mathrm{Cov}}(r_j, r_I) = ${F(c.lmax, 3)}, \qquad \lambda = 10^{${F(lx[k], 2)}}\cdot\lambda_{\max} = ${F(c.lams[k], 4)}`],
        [`One coordinate step for the share with the largest LASSO weight (no. ${top + 1}): with the other weights fixed the problem has one variable, and the solution is the non-negative version of soft thresholding. The numerator is the “remaining” covariance of the share and the index after the other selected shares:`, String.raw`w_j = \max\Big(0,\ \frac{c_j - \sum_{k \ne j}G_{jk}w_k - \lambda}{G_{jj}}\Big) = \frac{${F(sTop, 4)} - ${F(c.lams[k], 4)}}{${F(c.G[top][top], 4)}} = ${F(r.wl[top], 4)}`],
        [`LASSO selects ${r.S.length} shares (by sector ${sect.join(', ')}): first it selects the shares with a large index weight, and a few shares also cover the sector factors; the movement of those left out is approximated by those that are in. The raw weights, however, are shrunken, and their sum is only ${n0(100 * r.sum)}%, so the portfolio follows only part of the movement of the index. The refitting (w ≥ 0, Σw = 1, projected gradient) corrects this:`, String.raw`\sum_j w_j^{\text{LASSO}} = ${F(r.sum, 3)}, \qquad \mathrm{TE}^{\text{raw}}_{\text{out}} = ${F(r.teRaw, 2)}\% \ \to\ \mathrm{TE}^{\text{refit}}_{\text{out}} = ${F(r.teOut, 2)}\%`],
        [`The in-sample tracking error is generally more optimistic, because we selected and fitted on the same data${r.teIn > r.teOut ? '  (in this sample it happened to turn out the other way round)' : ''}. For comparison: the index's own annualised volatility is ${n1(c.idxVol)}%, the tracking error of full replication (all 40 shares with the index weights) is 0%.`, String.raw`\mathrm{TE}_{\text{in}} = ${F(r.teIn, 2)}\% \ ${r.teIn > r.teOut ? '\\gt' : '\\lt'}\ \mathrm{TE}_{\text{out}} = ${F(r.teOut, 2)}\%, \qquad \mathrm{TE} = \sqrt{250}\cdot\mathrm{sd}(r_{I,t} - r_t^Tw)`],
      ]);
    }
    upd();
  }

  KT.topicsEn['aring/lasso'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        lam: ['λ', 'Tuning (penalty) parameter: the strength of the penalty. λ = 0 is the OLS, a large λ is strong shrinkage; we choose it with cross-validation.'],
        lmax: ['λ_max', 'The smallest λ for which LASSO sets every coefficient to zero: max_j |x_jᵀy|/n.'],
        lmin: ['λ_min', 'The λ minimising the cross-validation error.'], l1se: ['λ_1SE', 'The largest λ whose CV error is at most one standard error larger than the minimum.'],
        bh: ['Estimated coefficient vector', 'Estimated coefficient vector; without an index generally the OLS estimate, with a superscript the LASSO or ridge estimate.'],
        beta: ['β', 'The coefficient vector of the linear model (β_j is the effect of the j-th explanatory variable).'],
        sig: ['σ', 'The standard deviation of the noise (error term); σ² is the forecast error that no estimator can reduce.'],
        Sig: ['The covariance matrix of the estimate', 'The covariance matrix of the estimate; for OLS σ²(XᵀX)⁻¹.'],
        gam: ['γ', 'Shrinkage ratio: the estimate is (1 − γ) times the OLS estimate. Its optimum is γ* = b/(a + b).'],
        S: ['S(z, λ)', 'Soft thresholding: sign(z)·max(|z| − λ, 0).'],
        rss: ['RSS', 'Residual sum of squares: Σ(yᵢ − xᵢβ)².'],
        te: ['TE', 'Tracking error: the annualised standard deviation of the return difference from the index.'],
        cv: ['CV', 'Cross-validation error: the mean squared forecast error measured on the parts left out.'],
        se: ['SE', 'Standard error: here the standard deviation of the K partial errors divided by √K.'],
        x0: ['x₀', 'The vector of explanatory variables of a new observation, where we forecast.'], xj: ['x_j', 'The column of the j-th explanatory variable (n elements), standardised.'],
        X: ['X', 'The n × p data matrix: its rows are the observations, its columns the (standardised) explanatory variables.'],
        t: ['t', 'Budget in the constrained form: ‖β‖₁ ≤ t (LASSO) or ‖β‖₂ ≤ t (ridge). A t belongs to every λ.'],
        rI: ['r_I', 'The return of the index.'], eps: ['ε', 'Error term (noise), with expected value 0 and variance σ².'], th: ['ϑ', 'The parameter vector of the model.'],
        f2: ['f₂', 'Bivariate marginal density (the joint density of a pair of observations).'],
      },
      symbols: [
        [String.raw`\\lambda_\{\\max\}`, 'lmax'], [String.raw`\\lambda_\{\\min\}`, 'lmin'], [String.raw`\\lambda_\{1\\text\{SE\}\}`, 'l1se'], [String.raw`\\lambda(?![A-Za-z_])`, 'lam'],
        [String.raw`\\hat\\beta`, 'bh'], [String.raw`\\beta(?:_(?:\{[^{}]*\}|[0-9A-Za-z]))?(?![A-Za-z])`, 'beta'], [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`\\Sigma(?![A-Za-z])`, 'Sig'],
        [String.raw`\\gamma(?![A-Za-z])`, 'gam'], [String.raw`(?<![A-Za-z\\{_])S(?=\(|\\Big\()`, 'S'], [String.raw`\\text\{RSS\}`, 'rss'], [String.raw`\\mathrm\{TE\}`, 'te'],
        [String.raw`\\mathrm\{CV\}`, 'cv'], [String.raw`\\mathrm\{SE\}`, 'se'], [String.raw`(?<![A-Za-z\\{_])x_0`, 'x0'], [String.raw`(?<![A-Za-z\\{_])x_j`, 'xj'],
        [String.raw`(?<![A-Za-z\\{_^])X(?![A-Za-z_])`, 'X'], [String.raw`(?<=\\le )t(?![A-Za-z])`, 't'], [String.raw`r_I|r_\{I,t\}`, 'rI'], [String.raw`\\varepsilon`, 'eps'], [String.raw`\\vartheta`, 'th'], [String.raw`f_2`, 'f2'],
      ],
      terms: [
        ['LASSO', 'LASSO', 'Least absolute shrinkage and selection operator: an L1-penalised regression that shrinks and also selects variables.'],
        ['ridge', 'Ridge regression', 'An L2-penalised (squared penalty) regression: it shrinks every coefficient but sets none to zero; closed form.'],
        ['cross-validat', 'Cross-validation', 'Dividing the sample into K parts; the average of the forecast errors measured on each part when left out. It serves for choosing λ.'],
        ['shrink', 'Shrinkage', 'Pulling the estimate towards zero: it introduces bias but reduces the variance.'],
        ['soft threshold', 'Soft thresholding', 'S(z, λ) = sign(z)(|z| − λ)₊: the one-variable solution of LASSO.'],
        ['coordinate descent', 'Coordinate descent', 'Optimisation coordinate by coordinate, with the others fixed; the standard algorithm of LASSO.'],
        ['regularisation path', 'Regularisation path', 'The coefficients as a function of λ: from λ_max (all 0) to λ → 0 (OLS).'],
        ['elastic net', 'Elastic net', 'A mixture of the L1 and L2 penalties: it keeps groups of correlated variables together.'],
        ['index tracking', 'Index tracking', 'Building a portfolio whose return follows the return of an index as accurately as possible.'],
        ['tracking error', 'Tracking error', 'The annualised standard deviation of the return difference between the portfolio and the index.'],
        ['pairwise likelihood', 'Pairwise likelihood', 'A likelihood built only from the bivariate marginal densities; it can be used in high dimensions.'],
        ['subgradient', 'Subgradient', 'A generalisation of the derivative to non-differentiable convex functions; the subgradient of |b| at zero is the interval [−1, 1].'],
        ['warm start', 'Warm start', 'For a new λ we start the iteration from the solution of the previous λ: in this way the whole path can be calculated quickly.'],
        ['post-LASSO', 'Post-LASSO', 'A model refitted without a penalty to the variables selected by LASSO.'],
        ['oracle property', 'Oracle property', 'The estimator behaves asymptotically as if we knew in advance which coefficients are zero.'],
        ['multicollinear', 'Multicollinearity', 'A strong linear relation between the explanatory variables: the variance of the OLS estimate becomes large.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizGeom(c.querySelector('#viz-geo')); vizPath(c.querySelector('#viz-path')); vizBV(c.querySelector('#viz-bv')); vizCV(c.querySelector('#viz-cv')); vizIndex(c.querySelector('#viz-index'));
      wireJumps(c);
    },
  };
})();
