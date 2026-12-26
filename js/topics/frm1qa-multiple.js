/* FRM Part I · Quantitative Analysis · Regression With Multiple Explanatory Variables
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const FF = (() => { const R = rng(23), X = [], y = []; for (let i = 0; i < 120; i++) { const m = 0.005 + 0.045 * normal(R), s = 0.002 + 0.03 * normal(R) + 0.15 * m, v = 0.002 + 0.03 * normal(R) - 0.1 * m, w = 0.004 + 0.04 * normal(R); X.push([m, s, v, w]); y.push(0.0005 + 0.95 * m + 0.45 * s + 0.35 * v + 0.02 * normal(R)); } return { X, y }; })();
  const N4 = ['Market', 'Size', 'Value', 'Momentum'];

  function vizFF(root) {
    const f = frame(root, 'Fund returns and factors', '120 months of an invented fund. Add factors and watch slope, alpha and fit.');
    const on = [true, true, true, false], B = N4.map((n, i) => button(f, n, () => { on[i] = !on[i]; upd(); }));
    function upd() {
      B.forEach((b, i) => { b.style.opacity = on[i] ? 1 : 0.45; }); const id = [0, 1, 2, 3].filter(i => on[i]);
      const m = id.length ? mols(FF.X.map(r => id.map(i => r[i])), FF.y) : null, my = mean(FF.y), sd = sdev(FF.y);
      f.plot.innerHTML = table(['Variable', 'Coefficient', 'Standard error', 't'], m ? [['Alpha (monthly)', p2(m.b[0]), p2(m.se[0]), n2(m.t[0])], ...id.map((i, j) => [N4[i], n2(m.b[j + 1]), n2(m.se[j + 1]), n2(m.t[j + 1])])] : [['Mean only', p2(my), p2(sd / Math.sqrt(120)), n2(my / sd * Math.sqrt(120))]], []) + bars([{ label: 'R²', w: m ? 100 * m.r2 : 0, color: C1, text: m ? p1(m.r2) : '0%' }, { label: 'Adjusted R²', w: m ? 100 * m.adj : 0, color: C4, text: m ? p1(m.adj) : '0%' }]);
      f.out.innerHTML = `<span>Residual volatility a month: <b>${p2(m ? Math.sqrt(m.mse) : sd)}</b></span><span>${on[0] && !on[1] && !on[2] ? 'With the market alone, part of the size and value exposure appears as alpha or in beta' : ''}</span>`;
      explain(f.calc, m ? [
        ['Adjusted R²:', T`1 - \frac{n-1}{n-k-1}(1 - R^2) = 1 - \frac{119}{${119 - m.k}}\cdot ${F(1 - m.r2, 4)} = ${P(m.adj, 1)}`],
        ['Momentum has no true effect here: switched on, it raises R² a little (as every variable does), but its t stays small.', null],
      ] : [['Without explanatory variables the regression is just the mean.', null]]);
    }
    upd();
  }

  function vizPart(root) {
    const f = frame(root, 'What “holding the others constant” means', 'Y = 1·X₁ + 1·X₂ + noise. The two explanatory variables are correlated. 300 observations.');
    const r = slider(f.ctr, { label: 'Correlation of X₁ and X₂', min: -0.9, max: 0.9, step: 0.05, value: 0.7, format: n2 }, upd);
    const R = rng(4), Z = Array.from({ length: 300 }, () => [normal(R), normal(R), normal(R)]);
    function upd() {
      const D = Z.map(([a, b, e]) => { const x = a, w = r.value * a + Math.sqrt(1 - r.value ** 2) * b; return [x, w, x + w + 0.8 * e]; }), y = D.map(d => d[2]), one = mols(D.map(d => [d[0]]), y), two = mols(D.map(d => [d[0], d[1]]), y), ax = mols(D.map(d => [d[1]]), D.map(d => d[0])), ay = mols(D.map(d => [d[1]]), y);
      draw(f.plot, { height: 240, x: { domain: [-3.5, 3.5], label: 'X₁ after removing what X₂ explains', format: n0 }, y: { domain: [-5, 5], label: 'Y after removing what X₂ explains', format: n0 }, series: [{ type: 'points', data: ax.e.map((x, i) => [x, ay.e[i]]), color: C1, r: 2.6 }, { type: 'line', data: [[-3.5, -3.5 * two.b[1]], [3.5, 3.5 * two.b[1]]], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Slope with X₁ alone: <b>${n2(one.b[1])}</b></span><span>Slope with both: <b>${n2(two.b[1])}</b> (true: 1)</span>`;
      explain(f.calc, [
        ['Alone, X₁ also collects the effect of X₂:', T`\beta_1 + \beta_2\,\rho = 1 + 1\cdot ${FP(r.value, 2)} = ${F(1 + r.value, 2)}`],
        ['Three steps to the multiple slope: (1) regress X₁ on X₂, keep the residuals; (2) regress Y on X₂, keep the residuals; (3) regress the second on the first. The slope is exactly that of the multiple regression.', null],
      ]);
    }
    upd();
  }

  function vizAdj(root) {
    const f = frame(root, 'Adding junk variables', '40 observations; two variables really matter. All others are pure random numbers.');
    const k = slider(f.ctr, { label: 'Number of useless variables', min: 0, max: 30, step: 1, value: 10, format: n0 }, upd);
    const R = rng(61), Z = Array.from({ length: 40 }, () => Array.from({ length: 33 }, () => normal(R))), y = Z.map(z => 0.6 * z[0] + 0.5 * z[1] + z[32]), M = Array.from({ length: 31 }, (_, j) => { const m = mols(Z.map(z => z.slice(0, 2 + j)), y); return [m.r2, m.adj, m.t.slice(3).filter(t => Math.abs(t) > 2).length]; });
    function upd() {
      const q = M[k.value];
      draw(f.plot, { height: 210, x: { domain: [0, 30], label: 'Useless variables', format: n0 }, y: { domain: [-0.4, 1], label: 'Goodness of fit', format: p0 }, legend: [{ label: 'R²', color: C1 }, { label: 'adjusted R²', color: C4 }], series: [{ type: 'line', data: M.map((m, i) => [i, m[0]]), color: C1, width: 3 }, { type: 'line', data: M.map((m, i) => [i, Math.max(-0.4, m[1])]), color: C4, width: 3 }, { type: 'vline', value: k.value, color: C2 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>R² = <b>${p0(q[0])}</b>, adjusted <b>${p0(q[1])}</b></span><span>Useless variables with |t| above 2: <b>${q[2]}</b></span>`;
      explain(f.calc, [
        ['Adjusted R² with n = 40:', T`1 - \frac{39}{${37 - k.value}}\cdot(1 - ${F(q[0], 3)}) = ${F(q[1], 3)}`],
        ['R² can never fall when a variable is added. The adjusted version falls if the new variable has an absolute t below 1.', null],
      ]);
    }
    upd();
  }

  function vizF(root) {
    const f = frame(root, 'Joint F-test', 'Do q of the coefficients vanish together? Compare the restricted with the full model.');
    const a = slider(f.ctr, { label: 'R² of the full model', min: 0.05, max: 0.95, step: 0.01, value: 0.46, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Fall in R² without the q variables', min: 0, max: 0.05, step: 0.005, value: 0.03, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Number of restrictions q', min: 1, max: 8, step: 1, value: 2, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Observations', min: 30, max: 300, step: 10, value: 120, format: n0 }, upd);
    function upd() {
      const k = q.value + 2, v = n.value - k - 1, f0 = d.value / q.value / ((1 - a.value) / v), c = fInv(0.95, q.value, v), p = 1 - fCdf(f0, q.value, v), hi = Math.max(8, Math.min(20, f0 * 1.2)), X = linspace(0.02, hi, 140), top = q.value < 3 ? 1.05 : 1.05 * Math.max(...X.map(x => fPdf(x, q.value, v)));
      draw(f.plot, { height: 200, x: { domain: [0, hi], label: 'F', format: n0 }, y: { domain: [0, top], label: 'Density under H₀', format: n1 }, legend: [{ label: 'critical value (5%)', color: C2 }, { label: 'observed', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(top, fPdf(x, q.value, v))]), color: C1, width: 3 }, { type: 'vline', value: c, color: C2 }, { type: 'vline', value: Math.min(hi, f0), color: C4 }] });
      f.out.innerHTML = `<span>F = <b>${n2(f0)}</b>, critical <b>${n2(c)}</b></span><span>p = <b>${p < 0.0005 ? 'below 0.1%' : p1(p)}</b></span><span><b>${f0 > c ? 'At least one of them matters' : 'The q variables can be left out'}</b></span>`;
      explain(f.calc, [
        ['F-statistic (k = q + 2 variables in the full model):', T`F = \frac{(R^2_U - R^2_R)/q}{(1 - R^2_U)/(n - k - 1)} = \frac{${F(d.value, 3)}/${q.value}}{${F(1 - a.value, 2)}/${v}} = ${F(f0, 2)}`],
        ['Two variables that resemble each other may both have a small t and yet be jointly very important. Hence the joint test.', null],
      ]);
    }
    upd();
  }

  function vizStyle(root) {
    const f = frame(root, 'Attributing a year’s return', 'Exposures from the regression, factor returns of the year.');
    const b = [['Market beta', 0.95], ['Size', 0.45], ['Value', 0.35]].map(([l, v]) => slider(f.ctr, { label: l, min: -0.5, max: 1.5, step: 0.05, value: v, format: n2 }, upd));
    const r = slider(f.ctr, { label: 'Excess return of the fund', min: -0.2, max: 0.3, step: 0.005, value: 0.12, format: h1 }, upd);
    const G = [0.09, 0.03, -0.02];
    function upd() {
      const c = b.map((s, i) => s.value * G[i]), al = r.value - c.reduce((u, v) => u + v, 0), P0 = 100 / 0.5, x = v => (v + 0.2) * P0; let o = 0; const rows = ['Market (9%)', 'Size (3%)', 'Value (−2%)'].map((l, i) => { const s = o; o += c[i]; return { label: l, off: x(Math.min(s, o)), w: Math.abs(c[i]) * P0, color: c[i] < 0 ? C2 : C1, text: h1(c[i]) }; }), s = o; rows.push({ label: 'Alpha', off: x(Math.min(s, r.value)), w: Math.abs(al) * P0, color: al < 0 ? C2 : C4, text: h1(al) }, { label: 'Fund', off: x(Math.min(0, r.value)), w: Math.abs(r.value) * P0, color: MUTED, text: h1(r.value) });
      f.plot.innerHTML = bars(rows);
      f.out.innerHTML = `<span>Explained by factors: <b>${h1(o)}</b></span><span>Alpha: <b>${h1(al)}</b></span>`;
      explain(f.calc, [
        ['Factor contributions:', T`${b.map((s, i) => T`${FP(s.value, 2)}\cdot ${PP(G[i], 0)}`).join(' + ')} = ${P(o, 2)}`],
        ['Remainder:', T`${P(r.value, 1)} - ${PP(o, 2)} = ${P(al, 2)}`],
        ['Factor exposure can be bought cheaply through index funds. High fees are justified at most for the remainder.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/multiple', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 8',
    title: 'Regression With Multiple Explanatory Variables',
    lead: 'A single cause is rarely enough. With several explanatory variables each coefficient answers a precise question: what changes if only this one variable moves? Along with that come new pitfalls: R² that grows with nonsense, and coefficients that are insignificant individually but powerful together.',
    tex: T`Y = \alpha + \htmlClass{c-beta}{\beta_1}X_1 + \dots + \htmlClass{c-prem}{\beta_k}X_k + \epsilon`,
    legend: [['c-beta', 'effect of X₁, all others held constant'], ['c-prem', 'the same for every other variable']],
    story: [
      ['ml-int', '<path d="M14 54 L44 30 L106 54 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M44 30 V6" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="60" cy="24" r="4" fill="currentColor"/><circle cx="76" cy="34" r="4" fill="currentColor"/>', 'Interpretation', 'All else equal'],
      ['ml-adj', '<path d="M8 50 C40 30 70 18 112 10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M8 50 C36 34 60 34 112 52" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Adjusted R²', 'Punishing nonsense'],
      ['ml-f', '<path d="M8 54 C16 8 30 8 46 34 S84 53 112 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M76 14 V54" stroke="var(--hero-accent)" stroke-width="5"/>', 'Joint tests', 'Several coefficients at once'],
      ['ml-fac', '<rect x="14" y="36" width="18" height="18" fill="currentColor"/><rect x="38" y="24" width="18" height="30" fill="currentColor"/><rect x="62" y="30" width="18" height="24" fill="currentColor"/><rect x="86" y="10" width="18" height="44" fill="var(--hero-accent)"/>', 'Factor models', 'Dissecting returns'],
    ],
    secs: [
      ['ml-theory', '0. Theory', 'Separating several causes', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>k</b><p>Number of explanatory variables (without the constant).</p></div>
<div><b>Partial effect</b><p>Effect of one variable with the others unchanged.</p></div>
<div><b>Degrees of freedom</b><p>n − k − 1 for the residuals.</p></div>
<div><b>Restricted model</b><p>Model in which H₀ is imposed.</p></div>
<div><b>Factor</b><p>Common source of returns, for example the market.</p></div>
<div><b>Factor loading</b><p>Coefficient of a factor.</p></div>
<div><b>Size factor</b><p>Return of small minus large companies.</p></div>
<div><b>Value factor</b><p>Return of cheap minus expensive shares.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Udny Yule examined poverty in England with several explanatory variables in 1899, calculating by hand and with a mechanical calculator. In finance, Eugene Fama and Kenneth French became famous in 1993: three factors explained over 90% of the variation of diversified share portfolios. Since then almost every fund has been measured against them. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: cleaned variables</h3>
<p>The coefficient of X₁ in a multiple regression is what you obtain if you first remove from X₁ and from Y everything the other variables explain, and then draw a simple line. It therefore uses only that part of X₁ which is <b>its own</b>. If X₁ hardly has anything of its own, its coefficient is imprecise.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. $E[\epsilon\mid X_1,\dots,X_k] = 0$.</b> What is missing in the model must not move with any of the variables included.</p>
<p><b>2. No perfect collinearity.</b> New compared with one variable: no variable may be an exact linear combination of the others.</p>
<p><b>3. i.i.d., constant variance, no extreme outliers.</b> As before.</p>
<p><b>4. Few variables per observation.</b> With 40 data points and 30 variables everything can be “explained”.</p>
</div>`],
      ['ml-int', '1. Interpretation', 'All else equal', T`
<viz vizPart>
<p>Example: a bank explains the loss rate by loan-to-value and by income. The simple slope for loan-to-value also contains the fact that borrowers with little equity earn less. The multiple slope answers: how does the loss rate change with loan-to-value for customers with <b>the same income</b>?</p>
<p>If X₂ is a function of X₁, for example X₁², “the others constant” is impossible; the effect is then $\beta_1 + 2\beta_2X_1$.</p>`],
      ['ml-adj', '2. Adjusted R²', 'Punishing nonsense', T`
<div class="fgrid"><div class="fcard"><span class="flabel">R²</span>$$1 - \frac{RSS}{TSS}$$</div><div class="fcard"><span class="flabel">Adjusted R²</span>$$1 - \frac{RSS/(n-k-1)}{TSS/(n-1)}$$</div></div>
<viz vizAdj>
<p>Three limits of R²: it never falls when variables are added; it is not comparable between models with different dependent variables (Y against ln Y); there is no value that is “good” in general. The adjusted version corrects only the first and may become negative.</p>`],
      ['ml-f', '3. Joint tests', 'Several coefficients at once', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">F-test of q restrictions</span>$$F = \frac{(RSS_R - RSS_U)/q}{RSS_U/(n-k-1)} \sim F_{q,\,n-k-1}$$</div></div>
<p>R stands for the restricted, U for the unrestricted model. The F-statistic of the whole regression tests all k slopes at once: $F = \dfrac{R^2/k}{(1-R^2)/(n-k-1)}$. For a single coefficient $F = t^2$.</p>
<viz vizF>`],
      ['ml-fac', '4. Factor models', 'Dissecting returns', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Three-factor model</span>$$R_p - R_f = \alpha + \beta_m(R_m - R_f) + \beta_s\,SMB + \beta_v\,HML + \epsilon$$</div></div>
<viz vizFF>
<viz vizStyle>
<p>SMB (small minus big) and HML (high minus low book-to-market) are returns of long-short portfolios. More on factor theory: <a href="#/frm1fd/apt">Arbitrage Pricing and Multifactor Models</a>; the statistics at CFA level: <a href="#/cfa2q/regression">Multiple Regression</a>.</p>`],
      ['ml-prac', 'In practice', 'Analysing a fund by its factors', T`
<ol class="steps">
<li><b>Formulate the question</b><span class="who">fund selection</span><p>Do we pay for skill or for exposure?</p></li>
<li><b>Choose factors beforehand</b><span class="who">analyst</span><p>Those that fit the fund’s declared style; not whatever fits best.</p></li>
<li><b>Data</b><span class="who">analyst</span><p>At least 60 months; returns after fees, minus the risk-free rate.</p></li>
<li><b>Estimate</b><span class="who">analyst</span><p>Loadings, alpha, standard errors.</p></li>
<li><b>Joint test</b><span class="who">quant</span><p>Do the style factors matter jointly in addition to the market?</p></li>
<li><b>Interpret alpha</b><span class="who">fund selection</span><p>1.8% a year with t = 0.9 is a hope, not a result.</p></li>
<li><b>Rolling window</b><span class="who">quant</span><p>Does the manager change style?</p></li>
<li><b>Replicate</b><span class="who">portfolio manager</span><p>What would the same exposure cost with index funds?</p></li>
</ol>`],
    ],
    viz: { vizPart, vizAdj, vizF, vizFF, vizStyle },
    qa: [
      ['How is a coefficient in a multiple regression interpreted, and how does it differ from that in a simple regression?', 'It is the expected change in Y if this variable rises by one unit and all other included variables remain unchanged. The simple slope also absorbs the effect of omitted variables that are correlated with it. Both agree only if the variables are uncorrelated or the omitted one has no effect. Technically the multiple slope uses only that part of X₁ which the others do not explain.', ['partial effect', 'absorbs correlated variables', 'residual part']],
      ['Which additional assumption is needed compared with simple regression?', 'There must be no perfect collinearity: no explanatory variable may be an exact linear combination of the others and the constant. Otherwise the individual effects cannot be separated and the calculation breaks down. A typical case is a full set of dummies plus a constant. The zero conditional mean now has to hold with respect to all the variables.', ['no perfect collinearity', 'dummy trap', 'conditional on all']],
      ['Why is R² unsuitable for choosing between models of different size?', 'R² cannot fall when a variable is added, since the larger model may always set its coefficient to zero. It would therefore always prefer the largest model. Adjusted R² divides by the degrees of freedom and rises only if the additional variable has an absolute t above one. Even that is a mild penalty; information criteria and cross-validation are stricter.', ['never falls', 'degrees of freedom', '|t| > 1']],
      ['Explain the F-test for several coefficients. Why are individual t-tests not enough?', 'Estimate the model with and without the restrictions, compare the sums of squared residuals, and relate the increase per restriction to the residual variance of the full model. If the variables are correlated, each may be insignificant on its own although together they explain a lot. Conversely, several t-tests accumulate false alarms.', ['restricted against full', 'F(q, n−k−1)', 'correlated variables']],
      ['What does a factor model reveal about a fund?', 'The loadings show its systematic exposures, for example a market beta of 0.95 and a tilt towards small and cheap companies. The intercept, alpha, is the average return not explained by these exposures. R² shows how much of the fluctuation is explained by factors, the residual volatility how active the fund is. Alpha depends on the factors chosen and is usually imprecise.', ['loadings', 'alpha', 'depends on the factors']],
    ],
    probs: [
      ['Adjusted R² (2 points)', 'n = 40, k = 4, R² = 0.35. Adjusted R²? A fifth variable raises R² to 0.36: does the adjusted value rise?', [
        ['Before', T`$$1 - \tfrac{39}{35}\cdot 0.65 = 0.276$$`],
        ['After', T`$$1 - \tfrac{39}{34}\cdot 0.64 = 0.266:\ \text{it falls}$$`]]],
      ['F-test (3 points)', 'Full model: k = 4, n = 120, R² = 0.46; without two variables R² = 0.43. F? Critical value at 5%: 3.08.', [
        ['Numerator', T`$$0.03/2 = 0.015$$`],
        ['Denominator', T`$$0.54/115 = 0.0047$$`],
        ['F', T`$$3.19 \gt 3.08:\ \text{reject; jointly significant}$$`]]],
      ['Whole regression (2 points)', 'n = 60, k = 3, TSS = 900, RSS = 540. R² and F?', [
        ['R²', T`$$40\%$$`],
        ['F', T`$$\frac{0.4/3}{0.6/56} = 12.4$$`]]],
      ['Attribution (3 points)', 'Loadings 0.95, 0.45, 0.35; factor returns 9%, 3%, −2%; excess return of the fund 12%. Alpha?', [
        ['Factors', T`$$8.55 + 1.35 - 0.70 = 9.20\%$$`],
        ['Alpha', T`$$12 - 9.2 = 2.8\%$$`]]],
      ['Simple against multiple (2 points)', 'True: Y = 1·X₁ + 1·X₂; equal variances, correlation 0.7. Slope if X₂ is omitted?', [
        ['Slope', T`$$1 + 1\cdot 0.7 = 1.7$$`],
        ['Meaning', 'X₁ also gets the credit for X₂.']]],
    ],
    mcq: [
      ['In a multiple regression β₁ measures the effect of X₁:', ['with the other variables held constant', 'including the effect of the others', 'on the residuals', 'with Y held constant'], 0, 'It is a partial effect. In a simple regression the slope would also absorb what correlates with X₁.'],
      ['Adding a variable to a regression, R²:', ['cannot fall', 'always rises strictly and significantly', 'always falls', 'remains constant'], 0, 'In the worst case the new coefficient is zero and everything stays the same. Whether the increase is significant is another matter.'],
      ['Adjusted R² can be:', ['negative', 'greater than R²', 'greater than 1', 'none of these'], 0, 'With weak models and many variables.'],
      ['n = 50, k = 5. The degrees of freedom of the residuals are:', ['44', '45', '49', '50'], 0, 'n − k − 1 = 50 − 5 − 1. The constant also takes up one degree of freedom.'],
      ['TSS = 200, RSS = 80. R² is:', ['60%', '40%', '80%', '250%'], 0, '1 − 80/200 = 0.6.'],
      ['For a single restriction the F-statistic equals:', ['t²', 't', '2t', '√t'], 0, 'Both test the same hypothesis. F(1, m) is the distribution of a squared t(m).'],
      ['RSS restricted = 110, unrestricted = 100, q = 2, n − k − 1 = 50. F is:', ['2.5', '5.0', '0.1', '10.0'], 0, '(10/2)/(100/50).'],
      ['A dummy for each of 4 quarters plus a constant leads to:', ['perfect collinearity', 'heteroskedasticity', 'autocorrelation', 'a higher adjusted R²'], 0, 'The four dummies always add up to 1, which is the constant. One of them has to be left out.'],
      ['A fund has a positive HML loading. It tends to hold:', ['value shares', 'growth shares', 'large companies', 'government bonds'], 0, 'It moves with the difference value minus growth. A negative loading would point to growth shares.'],
      ['In a factor regression the alpha is:', ['the intercept', 'the slope on the market', 'the R²', 'the residual of the last month'], 0, 'It is what remains after deducting all factor premiums, thus a measure of the manager’s contribution.'],
      ['Two variables both have |t| below 2, but the joint F-test rejects. Most likely:', ['they are strongly correlated with each other', 'the sample is too large', 'R² is zero', 'the constant is missing'], 0, 'Each can replace the other, so none seems necessary on its own. Together they are indispensable.'],
      ['Comparing the R² of a model for Y with that of a model for ln Y is:', ['not meaningful, because the dependent variables differ', 'the best selection method', 'possible with adjusted R²', 'always equal to 1'], 0, 'R² is the explained share of different quantities, once of Y and once of ln Y. One could only compare forecasts of Y in both cases.'],
    ],
    sum: {
      formulas: [['adjusted R²', T`$1 - \frac{n-1}{n-k-1}(1-R^2)$`, 'rises only if |t| > 1'], ['joint F-test', T`$\frac{(RSS_R-RSS_U)/q}{RSS_U/(n-k-1)}$`, 'F(q, n−k−1)'], ['overall F', T`$\frac{R^2/k}{(1-R^2)/(n-k-1)}$`, 'all slopes'], ['omitting X₂', T`$\beta_1 + \beta_2\,\frac{\text{Cov}(X_1,X_2)}{\text{Var}(X_1)}$`, 'what the simple slope measures'], ['three factors', T`$\alpha + \beta_mR_m^e + \beta_sSMB + \beta_vHML$`, '']],
      mistakes: [['All |t| small, so nothing matters.', 'Joint test first.'], ['Higher R² = better model.', 'It never falls.'], ['Alpha is a constant of nature.', 'It depends on the factors chosen.'], ['Interpret β₁ with X₁² as “all else equal”.', 'Impossible; use the derivative.']],
      terms: [['partial effect', 'others constant'], ['restricted model', 'H₀ imposed'], ['SMB, HML', 'size and value factor'], ['loading', 'coefficient of a factor'], ['degrees of freedom', 'n − k − 1']],
      goals: [['Differences in the assumptions', 'Part 0, T2'], ['Interpreting coefficients', '<a href="#ml-int">Part 1</a>, T1, P5'], ['R², adjusted R², TSS/ESS/RSS', '<a href="#ml-adj">Part 2</a>, T3, P1, P3'], ['Joint hypotheses, intervals', '<a href="#ml-f">Part 3</a>, T4, P2'], ['Factor models', '<a href="#ml-fac">Part 4</a>, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/regression">Linear Regression</a>. Next: <a href="#/frm1qa/diagnostics">Regression Diagnostics</a>.',
    },
    defs: { Y: ['Dependent variable', ''], b1: ['Coefficient of X₁', 'others held constant'], bk: ['Coefficient of the k-th variable', ''], a: ['Intercept', 'in factor models: alpha'], e: ['Shock', ''], n: ['Number of observations', ''], k: ['Number of explanatory variables', ''], q: ['Number of restrictions', ''], R2: ['Coefficient of determination', ''] },
    symbols: [['Y', 'Y'], [T`\beta_1`, 'b1'], [T`\beta_k`, 'bk'], [T`\alpha`, 'a'], [T`\epsilon`, 'e'], ['n', 'n'], ['k', 'k'], ['q', 'q'], ['R^2', 'R2']],
    terms: [['book-to-market', 'Book value of equity divided by its market value.'], ['long-short portfolios', 'Buying one group of shares and selling another short.'], ['cross-validation', 'Testing a model on data not used in the estimation.']],
  });
})();
