/* FRM Part I · Quantitative Analysis · Multivariate Random Variables
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizJoint(root) {
    const f = frame(root, 'A joint distribution in a table', 'Analyst rating (sell, hold, buy) and share return over the following year. Move probability between the corners and the middle.');
    const k = slider(f.ctr, { label: 'How informative is the rating? 0 = not at all', min: -1, max: 1, step: 0.1, value: 0.6, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Condition on rating (1 sell, 2 hold, 3 buy)', min: 1, max: 3, step: 1, value: 3, format: n0 }, upd);
    const X = [-1, 0, 1], Y = [-0.2, 0.05, 0.25], px = [0.2, 0.5, 0.3], py = [0.25, 0.45, 0.3];
    function upd() {
      const J = px.map((a, i) => py.map((b, j) => a * b + k.value * 0.045 * X[i] * X[j])), c = J[r.value - 1].map(v => v / px[r.value - 1]), Ey = Y.reduce((u, y, j) => u + y * py[j], 0), Ec = Y.reduce((u, y, j) => u + y * c[j], 0);
      let Exy = 0; J.forEach((row, i) => row.forEach((v, j) => { Exy += v * X[i] * Y[j]; })); const Ex = 0.1, cov = Exy - Ex * Ey, sx = Math.sqrt(0.5 - 0.01), sy = Math.sqrt(Y.reduce((u, y, j) => u + y * y * py[j], 0) - Ey * Ey);
      f.plot.innerHTML = table(['', '−20%', '+5%', '+25%', 'Marginal'], [...['Sell (−1)', 'Hold (0)', 'Buy (+1)'].map((n, i) => [n, ...J[i].map(p1), p1(px[i])]), ['Marginal', ...py.map(p1), '100%'], [`Conditional on ${['sell', 'hold', 'buy'][r.value - 1]}`, ...c.map(p1), '100%']], [r.value - 1, 4]);
      f.out.innerHTML = `<span>E[return] = <b>${p1(Ey)}</b></span><span>E[return | ${['sell', 'hold', 'buy'][r.value - 1]}] = <b>${p1(Ec)}</b></span><span>Correlation: <b>${n2(cov / sx / sy)}</b></span>`;
      explain(f.calc, [
        ['Conditional distribution: row divided by its total:', T`\frac{${P(J[r.value - 1][2], 1)}}{${P(px[r.value - 1], 0)}} = ${P(c[2], 1)}\ \text{for a return of 25\%}`],
        ['Conditional expectation:', T`${c.map((v, j) => T`${F(v, 3)}\cdot ${j ? F(Y[j], 2) : `(${F(Y[j], 2)})`}`).join(' + ')} = ${P(Ec, 1)}`],
        ['With the first slider at zero every cell is the product of its margins: independence. Then the rating changes nothing in the conditional distribution.', null],
      ]);
    }
    upd();
  }

  function vizScatter(root) {
    const f = frame(root, 'Covariance and correlation as a picture', '250 pairs of returns.');
    const r = slider(f.ctr, { label: 'Correlation ρ', min: -1, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Volatility X', min: 0.05, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Volatility Y', min: 0.05, max: 0.3, step: 0.01, value: 0.15, format: p0 }, upd);
    const R = rng(14), Z = Array.from({ length: 250 }, () => [normal(R), normal(R)]);
    function upd() {
      const D = Z.map(([u, v]) => [a.value * u, b.value * (r.value * u + Math.sqrt(1 - r.value ** 2) * v)]), beta = r.value * b.value / a.value;
      draw(f.plot, { height: 260, x: { domain: [-0.8, 0.8], label: 'X', format: p0 }, y: { domain: [-0.8, 0.8], label: 'Y', format: p0 }, series: [{ type: 'points', data: D, color: C1, r: 2.6 }, { type: 'line', data: [[-0.8, -0.8 * beta], [0.8, 0.8 * beta]].map(([x, y]) => [Math.abs(y) > 0.8 ? 0.8 / Math.abs(beta) * Math.sign(x) : x, Math.max(-0.8, Math.min(0.8, y))]), color: C2, width: 2.4 }] });
      f.out.innerHTML = `<span>Covariance: <b>${n4(r.value * a.value * b.value)}</b></span><span>Slope of the line: <b>${n2(beta)}</b></span>`;
      explain(f.calc, [
        ['Covariance:', T`\rho\,\sigma_X\sigma_Y = ${F(r.value, 2)}\cdot ${F(a.value, 2)}\cdot ${F(b.value, 2)} = ${F(r.value * a.value * b.value, 4)}`],
        ['Correlation is free of units:', T`\frac{\text{Cov}}{\sigma_X\sigma_Y} = ${F(r.value, 2)}`],
        ['If the volatility changes, the covariance does too, but not the correlation.', null],
      ]);
    }
    upd();
  }

  function vizSum(root) {
    const f = frame(root, 'Variance of a weighted sum', 'Portfolio of X (volatility 20%) and Y (volatility 12%).');
    const w = slider(f.ctr, { label: 'Weight of X', min: -0.5, max: 1.5, step: 0.05, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const V = x => x * x * 0.04 + (1 - x) ** 2 * 0.0144 + 2 * x * (1 - x) * r.value * 0.024, X = linspace(-0.5, 1.5, 80), den = 0.04 + 0.0144 - 2 * r.value * 0.024, wm = (0.0144 - r.value * 0.024) / den, a = w.value;
      draw(f.plot, { height: 220, x: { domain: [-0.5, 1.5], label: 'Weight of X', format: p0 }, y: { domain: [0, 0.4], label: 'Volatility of the portfolio', format: p0 }, legend: [{ label: 'minimum', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, Math.sqrt(Math.max(0, V(x)))]), color: C1, width: 3 }, { type: 'points', data: [[a, Math.sqrt(Math.max(0, V(a)))]], color: C2, r: 7 }].concat(wm >= -0.5 && wm <= 1.5 ? [{ type: 'vline', value: wm, color: C4 }] : []) });
      const pa = x => (x < 0 ? `(${F(x, 2)})` : F(x, 2));
      f.out.innerHTML = `<span>Volatility: <b>${p1(Math.sqrt(Math.max(0, V(a))))}</b></span><span>Weight with minimum variance: <b>${p0(wm)}</b>, volatility <b>${p1(Math.sqrt(Math.max(0, V(wm))))}</b></span>`;
      explain(f.calc, [
        ['Variance:', T`${pa(a)}^2\cdot 0.04 + ${pa(1 - a)}^2\cdot 0.0144 + 2\cdot ${pa(a)}\cdot ${pa(1 - a)}\cdot ${pa(r.value)}\cdot 0.024 = ${F(V(a), 4)}`],
        ['Weight with minimum variance:', T`w^* = \frac{\sigma_Y^2 - \rho\sigma_X\sigma_Y}{\sigma_X^2 + \sigma_Y^2 - 2\rho\sigma_X\sigma_Y} = ${F(wm, 2)}`],
      ]);
    }
    upd();
  }

  function vizIid(root) {
    const f = frame(root, 'Sums and averages of independent variables', 'Each with mean 5 and standard deviation 10.');
    const n = slider(f.ctr, { label: 'Number n', min: 1, max: 100, step: 1, value: 25, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Pairwise correlation', min: 0, max: 0.5, step: 0.05, value: 0, format: n2 }, upd);
    function upd() {
      const s = m => 10 * Math.sqrt((1 + (m - 1) * r.value) / m), X = linspace(1, 100, 99);
      draw(f.plot, { height: 200, x: { domain: [1, 100], label: 'n', format: n0 }, y: { domain: [0, 10.4], label: 'Standard deviation of the average', format: n0 }, legend: [{ label: 'with the correlation chosen', color: C1 }, { label: 'independent', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, 10 / Math.sqrt(x)]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(x => [x, s(x)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, s(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Sum: mean <b>${n0(5 * n.value)}</b>, standard deviation <b>${n1(n.value * s(n.value))}</b></span><span>Average: mean <b>5</b>, standard deviation <b>${n2(s(n.value))}</b></span>`;
      explain(f.calc, [
        ['Independent: variance of the sum:', T`n\sigma^2 = ${n.value}\cdot 100 = ${F(n.value * 100, 0)}`],
        ['With correlation:', T`\text{Var}(\bar X) = \frac{\sigma^2}{n}\left(1 + (n-1)\rho\right) = ${F(s(n.value) ** 2, 2)}`],
        r.value ? ['Common risk does not average out:', T`\lim_{n\to\infty}\sqrt{\rho}\,\sigma = ${F(10 * Math.sqrt(r.value), 2)}`] : ['Independent risks disappear with the root of n: the idea of insurance.', null],
      ]);
    }
    upd();
  }

  function vizZero(root) {
    const f = frame(root, 'Correlation of zero is not independence', 'X is uniformly distributed between −1 and 1; Y = X² + noise.');
    const s = slider(f.ctr, { label: 'Noise', min: 0, max: 0.5, step: 0.05, value: 0.1, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Look only at X greater than', min: -1, max: 0.5, step: 0.1, value: -1, format: n1 }, upd);
    const R = rng(3), D = Array.from({ length: 300 }, () => [2 * R() - 1, normal(R)]);
    function upd() {
      const E = D.map(([x, e]) => [x, x * x + s.value * e]).filter(d => d[0] >= c.value), mx = mean(E.map(d => d[0])), my = mean(E.map(d => d[1])), cv = mean(E.map(d => (d[0] - mx) * (d[1] - my))), r = cv / Math.sqrt(mean(E.map(d => (d[0] - mx) ** 2)) * mean(E.map(d => (d[1] - my) ** 2)));
      draw(f.plot, { height: 230, x: { domain: [-1.05, 1.05], label: 'X', format: n1 }, y: { domain: [-1.2, 2.4], label: 'Y', format: n1 }, series: [{ type: 'points', data: E, color: C1, r: 2.8 }, { type: 'vline', value: c.value, color: C4 }] });
      f.out.innerHTML = `<span>Correlation in this sample: <b>${n2(r)}</b></span><span>${Math.abs(r) < 0.15 ? 'Practically zero, although X almost determines Y' : 'On a part of the range the relation looks linear'}</span>`;
      explain(f.calc, [
        ['For a symmetrical X:', T`\text{Cov}(X, X^2) = E[X^3] - E[X]E[X^2] = 0`],
        ['Correlation measures linear dependence only. A long straddle has almost zero correlation with its underlying and yet depends entirely on it.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/multivariate', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 4',
    title: 'Multivariate Random Variables',
    lead: 'Risks rarely come alone. Joint distributions describe what two or more variables do together, covariance condenses this into one number, and the formula for the variance of a sum explains in one line both why diversification works and when it does not.',
    tex: T`\text{Var}(aX + bY) = a^2\sigma_X^2 + b^2\sigma_Y^2 + \htmlClass{c-prem}{2ab\,\sigma_{XY}}`,
    legend: [['c-prem', 'the term that decides on diversification']],
    story: [
      ['mv-jo', '<rect x="16" y="8" width="26" height="22" fill="currentColor" opacity=".3"/><rect x="46" y="8" width="26" height="22" fill="currentColor" opacity=".7"/><rect x="16" y="34" width="26" height="22" fill="currentColor" opacity=".8"/><rect x="46" y="34" width="26" height="22" fill="currentColor" opacity=".3"/><rect x="82" y="8" width="22" height="22" fill="var(--hero-accent)" opacity=".7"/><rect x="82" y="34" width="22" height="22" fill="var(--hero-accent)"/>', 'Joint and conditional distributions', 'Cells, margins, slices'],
      ['mv-cov', '<circle cx="24" cy="50" r="4" fill="currentColor"/><circle cx="40" cy="36" r="4" fill="currentColor"/><circle cx="52" cy="42" r="4" fill="currentColor"/><circle cx="66" cy="24" r="4" fill="currentColor"/><circle cx="84" cy="22" r="4" fill="currentColor"/><path d="M12 56 L104 8" stroke="var(--hero-accent)" stroke-width="4"/>', 'Covariance', 'Moving together'],
      ['mv-sum', '<path d="M100 10 C30 12 30 52 100 54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="48" cy="32" r="8" fill="var(--hero-accent)"/>', 'Sums of variables', 'Portfolio risk'],
      ['mv-seq', '<circle cx="18" cy="32" r="9" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="46" cy="32" r="9" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="74" cy="32" r="9" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="102" cy="32" r="9" fill="var(--hero-accent)"/>', 'Sequences', 'Independent and identical'],
    ],
    secs: [
      ['mv-theory', '0. Theory', 'What two variables do together', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Random vector</b><p>Several random variables considered together.</p></div>
<div><b>Joint probability</b><p>P(X = x and Y = y).</p></div>
<div><b>Marginal distribution</b><p>Distribution of one variable, ignoring the other.</p></div>
<div><b>Conditional distribution</b><p>Distribution of one if the other is known.</p></div>
<div><b>Covariance</b><p>Average product of the deviations.</p></div>
<div><b>Correlation</b><p>Covariance without units, between −1 and 1.</p></div>
<div><b>i.i.d.</b><p>Independent and identically distributed.</p></div>
<div><b>Covariance matrix</b><p>Table of all variances and covariances.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Francis Galton measured the height of parents and children in the 1880s and drew the first scatter plots; his word for joint movement was “co-relation”. Karl Pearson turned it into the formula used today. In 1952 Harry Markowitz placed the covariance matrix at the centre of portfolio selection; the anecdote goes that Milton Friedman doubted at his examination whether this was still economics. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the margins do not tell the whole story</h3>
<p>If you know the distribution of X and that of Y, you do not yet know their joint one. Infinitely many joint distributions fit the same margins, from perfect opposition to perfect unison. The dependence is a piece of information of its own; in Part II it gets its own name: <a href="#/frm2mr/copulas">copula</a>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Linear dependence.</b> Covariance records nothing else. For the multivariate normal distribution this is enough, otherwise not.</p>
<p><b>2. Finite variances.</b> Without them correlation has no meaning.</p>
<p><b>3. Constant correlation.</b> In crises it rises, as shown by <a href="#/frm2mr/corrempirical">Empirical Properties of Correlation</a>.</p>
<p><b>4. i.i.d. simplifies everything.</b> Without independence the variance of a sum contains n(n−1) further terms.</p>
</div>`],
      ['mv-jo', '1. Joint and conditional distributions', 'Cells, margins, slices', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Marginal</span>$$f_X(x) = \sum_y f_{X,Y}(x,y)$$</div><div class="fcard"><span class="flabel">Conditional</span>$$f_{Y\mid X}(y\mid x) = \frac{f_{X,Y}(x,y)}{f_X(x)}$$</div><div class="fcard"><span class="flabel">Independent</span>$$f_{X,Y}(x,y) = f_X(x)f_Y(y)$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Conditional expectation</span>$$E[Y\mid X=x] = \sum_y y\,f_{Y\mid X}(y\mid x)$$</div></div>
<viz vizJoint>
<p>For continuous variables integrals take the place of sums; nothing else changes. The expected value of a function of two variables weights every cell: $E[g(X,Y)] = \sum\sum g(x,y)f(x,y)$. The mean of the conditional means is the unconditional mean: $E[E[Y\mid X]] = E[Y]$.</p>`],
      ['mv-cov', '2. Covariance', 'Moving together', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Covariance</span>$$\sigma_{XY} = E[XY] - E[X]E[Y]$$</div><div class="fcard"><span class="flabel">Correlation</span>$$\rho = \frac{\sigma_{XY}}{\sigma_X\sigma_Y}$$</div></div>
<viz vizScatter>
<ul>
<li>Constants do not matter: $\text{Cov}(a + bX,\ c + dY) = bd\,\text{Cov}(X,Y)$.</li>
<li>The correlation changes only its sign if exactly one of $b$ and $d$ is negative.</li>
<li>Independence implies correlation zero; the converse does not hold.</li>
</ul>
<viz vizZero>`],
      ['mv-sum', '3. Sums of variables', 'Portfolio risk', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Variance of a weighted sum</span>$$\text{Var}(aX + bY) = a^2\sigma_X^2 + b^2\sigma_Y^2 + 2ab\,\rho\,\sigma_X\sigma_Y$$</div></div>
<viz vizSum>
<p>The mean is always simply the sum: $E[aX + bY] = a\mu_X + b\mu_Y$, regardless of the correlation. A conditional variance is $E[Y^2\mid X] - E[Y\mid X]^2$ and may differ from slice to slice. Portfolio theory proper: <a href="#/frm1fd/mpt">Modern Portfolio Theory</a>.</p>`],
      ['mv-seq', '4. Sequences', 'Independent and identical', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Sum</span>$$E = n\mu,\quad \text{Var} = n\sigma^2$$</div><div class="fcard"><span class="flabel">Average</span>$$E = \mu,\quad \text{Var} = \sigma^2/n$$</div></div>
<viz vizIid>
<p>Confusing the two is a frequent mistake: the sum becomes riskier with n, the average safer. And: the sum of n different variables is something else than n times the same one. $\text{Var}(X_1 + X_2) = 2\sigma^2$, but $\text{Var}(2X_1) = 4\sigma^2$.</p>`],
      ['mv-prac', 'In practice', 'Building a covariance matrix', T`
<ol class="steps">
<li><b>Align the data</b><span class="who">quant</span><p>Same days, same time of day; markets in different time zones otherwise seem uncorrelated.</p></li>
<li><b>Choose the frequency</b><span class="who">quant</span><p>Weekly returns if trading hours do not overlap.</p></li>
<li><b>Choose the window</b><span class="who">quant</span><p>One year reacts, five years are stable.</p></li>
<li><b>Look at pictures</b><span class="who">quant</span><p>Scatter plots reveal curves and outliers which no coefficient shows.</p></li>
<li><b>Check the matrix</b><span class="who">quant</span><p>No portfolio may have a negative variance; hand-adjusted matrices often violate this.</p></li>
<li><b>Reduce noise</b><span class="who">quant</span><p>With 500 shares there are 124,750 correlations: use factors or shrinkage.</p></li>
<li><b>Stress it</b><span class="who">risk</span><p>What happens if all correlations rise to 0.8?</p></li>
<li><b>Document</b><span class="who">validation</span><p>Window, frequency, treatment of gaps.</p></li>
</ol>`],
    ],
    viz: { vizJoint, vizScatter, vizZero, vizSum, vizIid },
    qa: [
      ['How are marginal and conditional distributions obtained from a joint one?', 'The marginal distribution of X is the sum of the joint probabilities over all values of Y. The conditional distribution of Y given X = x is the row for x, divided by the marginal probability of x, so that it adds up to one. If all conditional distributions are equal to the marginal one, the variables are independent, and each cell is the product of its margins.', ['sum over the other', 'divide by the margin', 'independence']],
      ['Why does a correlation of zero not imply independence?', 'Correlation measures only linear dependence. If X is symmetrical around zero and Y = X², Y is completely determined by X, but positive and negative deviations cancel out in the covariance. Only for jointly normally distributed variables does zero correlation imply independence. Example in finance: a delta-neutral options position and the price of the underlying.', ['linear only', 'X and X²', 'exception: joint normality']],
      ['Derive the variance of the average of n variables with equal variance and equal pairwise correlation.', 'The variance of the sum consists of n variances and n(n−1) covariances, that is nσ² + n(n−1)ρσ². Divide by n²: σ²/n·(1 + (n−1)ρ). With ρ = 0 the variance disappears as n grows; with ρ > 0 it approaches ρσ². This is the systematic risk which cannot be diversified away.', ['n + n(n−1) terms', 'formula', 'limit ρσ²']],
      ['How do covariance and correlation behave under linear transformations?', 'Constants added have no influence. Factors multiply the covariance: Cov(a + bX, c + dY) = bd·Cov(X, Y). In correlation the absolute values of the factors cancel out against the standard deviations, so that only the sign of the product bd remains. Changing the currency unit or using percent instead of decimals therefore does not alter the correlation.', ['constants: no', 'covariance: bd', 'correlation: sign']],
      ['What is the difference between Var(X₁ + X₂) and Var(2X₁) for i.i.d. variables, and what does it mean economically?', 'The first is 2σ², the second 4σ². In the first case two independent risks partly cancel, in the second the same risk is taken twice. That is the difference between spreading and concentrating; equally, extending an investment over two independent years increases risk by the root of two, not by two.', ['2σ² / 4σ²', 'spreading', 'time scaling']],
    ],
    probs: [
      ['Joint distribution (4 points)', 'P(X=0,Y=0) = 0.3, P(0,1) = 0.2, P(1,0) = 0.1, P(1,1) = 0.4. Margins, E[Y | X=1], covariance, correlation, independent?', [
        ['Margins', T`$$P(X=1) = 0.5,\quad P(Y=1) = 0.6$$`],
        ['Conditional', T`$$0.4/0.5 = 0.8$$`],
        ['Covariance', T`$$0.4 - 0.3 = 0.1$$`],
        ['Correlation', T`$$\frac{0.1}{0.5\cdot 0.4899} = 0.41:\ \text{dependent}$$`]]],
      ['Portfolio (3 points)', 'σ_X = 20%, σ_Y = 12%, ρ = 0.2, weights 40/60. Volatility? Minimum variance weight of X?', [
        ['Variance', T`$$0.0064 + 0.005184 + 0.002304 = 0.013888$$`],
        ['Volatility', T`$$11.8\%$$`],
        ['Minimum', T`$$\frac{0.0144 - 0.0048}{0.0544 - 0.0096} = 21.4\%$$`]]],
      ['Transformation (2 points)', 'Cov(X, Y) = 6, σ_X = 3, σ_Y = 4. Cov(2X + 1, −3Y) and its correlation?', [
        ['Covariance', T`$$2\cdot(-3)\cdot 6 = -36$$`],
        ['Correlation', T`$$0.5\ \Rightarrow\ -0.5$$`]]],
      ['Many loans (3 points)', '100 loans, each with loss volatility 10, pairwise correlation 0.05. Standard deviation of the average? Of the average with independence? Limit?', [
        ['Correlated', T`$$\sqrt{\tfrac{100}{100}(1 + 99\cdot 0.05)} = 2.44$$`],
        ['Independent', T`$$1.00$$`],
        ['Limit', T`$$\sqrt{0.05}\cdot 10 = 2.24$$`]]],
      ['Time (2 points)', 'Monthly returns i.i.d.: mean 0.6%, volatility 4%. Mean and volatility for the year (sum)?', [
        ['Mean', T`$$7.2\%$$`],
        ['Volatility', T`$$4\sqrt{12} = 13.9\%$$`]]],
    ],
    mcq: [
      ['Var(X) = 9, Var(Y) = 16, Cov(X, Y) = −6. Var(X + Y) is:', ['13', '25', '19', '37'], 0, '25 − 12.'],
      ['Same data: the correlation is:', ['−0.50', '−0.04', '−0.60', '0.50'], 0, '−6/12.'],
      ['Same data: Var(X − Y) is:', ['37', '13', '25', '−7'], 0, '25 + 12.'],
      ['X and Y are independent. Then:', ['Cov(X, Y) = 0', 'Var(X + Y) = Var(X) − Var(Y)', 'X = Y', 'E[XY] = 0'], 0, 'With independence E[XY] = E[X]E[Y]. The converse does not hold: a covariance of zero does not prove independence.'],
      ['The marginal distribution of X is obtained by:', ['summing joint probabilities over all y', 'dividing the joint by the marginal of Y', 'multiplying the conditional distributions', 'setting Y = 0'], 0, 'One adds up everything that may occur together with a given x. Dividing leads to the conditional distribution.'],
      ['For 16 i.i.d. variables with σ = 8, the standard deviation of the average is:', ['2.0', '0.5', '8.0', '32.0'], 0, 'σ/√n = 8/4 = 2.'],
      ['And that of the sum:', ['32', '128', '8', '2'], 0, '8·4.'],
      ['ρ(X, Y) = 0.3. ρ(5 − 2X, 3Y) is:', ['−0.3', '0.3', '−1.8', '−0.6'], 0, 'Scale factors do not change the correlation, but the minus sign in front of X reverses it.'],
      ['P(X=1, Y=1) = 0.12, P(X=1) = 0.3, P(Y=1) = 0.4. These two events are:', ['independent', 'mutually exclusive', 'positively dependent', 'negatively dependent'], 0, '0.3 · 0.4 = 0.12.'],
      ['Correlation is always between:', ['−1 and 1', '0 and 1', 'minus infinity and infinity', '−σ and σ'], 0, 'This follows from the Cauchy–Schwarz inequality. Covariance, on the other hand, has no limits.'],
      ['E[X] = 2, E[Y] = 5, E[XY] = 13. The covariance is:', ['3', '13', '−3', '10'], 0, 'E[XY] − E[X]E[Y] = 13 − 2 · 5 = 3.'],
      ['With pairwise correlation ρ > 0, the variance of an equally weighted average of very many assets approaches:', ['ρσ²', '0', 'σ²', 'σ²/n'], 0, 'Specific fluctuations disappear, the common part remains. Without correlation the limit would be 0.'],
    ],
    sum: {
      formulas: [['conditional', T`$f(x,y)/f_X(x)$`, 'slice, rescaled'], ['covariance', T`$E[XY] - E[X]E[Y]$`, ''], ['weighted sum', T`$a^2\sigma_X^2 + b^2\sigma_Y^2 + 2ab\sigma_{XY}$`, ''], ['average, i.i.d.', T`$\sigma^2/n$`, 'sum: nσ²'], ['average, correlated', T`$\frac{\sigma^2}{n}(1 + (n-1)\rho)$`, 'limit ρσ²']],
      mistakes: [['ρ = 0 means independent.', 'Only for joint normality.'], ['Var(X − Y) = Var(X) − Var(Y).', 'Variances add up, minus twice the covariance.'], ['Var(X₁ + X₂) = Var(2X₁).', '2σ² against 4σ².'], ['Correlation affects the mean of a sum.', 'Never.']],
      terms: [['joint', 'both together'], ['marginal', 'one of them alone'], ['conditional', 'given the other'], ['i.i.d.', 'independent, identically distributed'], ['covariance matrix', 'variances on the diagonal']],
      goals: [['Joint, marginal, conditional', '<a href="#mv-jo">Part 1</a>, T1, P1'], ['Covariance, correlation, independence', '<a href="#mv-cov">Part 2</a>, T2, T4, P3'], ['Variance of a weighted sum', '<a href="#mv-sum">Part 3</a>, P2'], ['i.i.d. sequences', '<a href="#mv-seq">Part 4</a>, T3, T5, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/distributions">Common Univariate Random Variables</a>. Next: <a href="#/frm1qa/moments">Sample Moments</a>.',
    },
    defs: { r: ['Correlation', ''], sx: ['Standard deviation of X', ''], sy: ['Standard deviation of Y', ''], cov: ['Covariance of X and Y', ''], n: ['Number of variables', ''], m: ['Mean', ''], s: ['Standard deviation', ''], fxy: ['Joint probability function', ''] },
    symbols: [[T`\rho`, 'r'], [T`\sigma_X`, 'sx'], [T`\sigma_Y`, 'sy'], [T`\sigma_{XY}`, 'cov'], ['n', 'n'], [T`\mu`, 'm'], [T`\sigma`, 's'], ['f_{X,Y}', 'fxy']],
    terms: [['shrinkage', 'Pulling noisy estimates towards a simple, stable structure.'], ['straddle', 'Call and put with the same strike.'], ['scatter plots', 'Charts in which each pair of values is a point.']],
  });
})();
