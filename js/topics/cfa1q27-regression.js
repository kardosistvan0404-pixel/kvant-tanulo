/* CFA Level I 2027 · Quantitative Methods · Module 10: Applications of Simple Linear Regression in Finance
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, button, table, F, P, FP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace, rng, normal, tInv, tCdf, mean } = KT.tools;
  function ols(x, y) { const n = x.length, mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; }); const b = sxy / sxx, a = my - b * mx, ssr = b * b * sxx, sse = Math.max(0, syy - ssr), se = Math.sqrt(sse / (n - 2)); return { n, mx, my, sxy, sxx, syy, b, a, ssr, sse, se, r2: ssr / syy, sb: se / Math.sqrt(sxx) }; }

  function vizBeta(root) {
    const f = frame(root, 'Estimate a beta, and doubt it', 'Six months: excess return of the market and of a share. The last month of the share can be moved. Is it really more aggressive than the market?');
    const y6 = slider(f.ctr, { label: 'Share in month 6 (market: 0%)', min: -6, max: 8, step: 0.2, value: 0.8, format: n1 }, upd);
    const y3 = slider(f.ctr, { label: 'Share in month 3 (market: 3%)', min: -4, max: 10, step: 0.1, value: 3.5, format: n1 }, upd);
    function upd() {
      const X = [2, -1, 3, -2, 1, 0], Y = [2.9, -1, y3.value, -2.6, 0.6, y6.value], o = ols(X, Y), tc = tInv(0.975, 4), t0 = o.b / o.sb, t1 = (o.b - 1) / o.sb;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-3, 4], label: 'Excess return of the market, %', format: n0 }, y: { domain: [-7, 11], label: 'Excess return of the share, %', format: n0 }, legend: [{ label: 'months', color: C1 }, { label: 'estimated line', color: C2 }, { label: 'a share just like the market (β = 1)', color: MUTED }], series: [{ type: 'line', data: [[-3, -3], [4, 4]], color: MUTED, width: 1.5, dash: '5 4' }, ...X.map((x, i) => ({ type: 'segment', from: [x, Y[i]], to: [x, o.a + o.b * x], color: C4, width: 1.5 })), { type: 'line', data: [[-3, o.a - 3 * o.b], [4, o.a + 4 * o.b]], color: C2, width: 3 }, { type: 'points', data: X.map((x, i) => [x, Y[i]]), color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Beta: <b>${n2(o.b)}</b> (95%: ${n2(o.b - tc * o.sb)} to ${n2(o.b + tc * o.sb)})</span><span>Alpha: <b>${n2(o.a)}%</b></span><span>R²: <b>${n2(o.r2)}</b></span><span>${Math.abs(t1) > tc ? 'Significantly different from 1' : 'Not proven that it differs from 1'}</span>`;
      explain(f.calc, [
        ['Means, and the two sums:', T`\bar X = 0.5,\ \bar Y = ${F(o.my)},\qquad\sum(X - \bar X)(Y - \bar Y) = ${F(o.sxy)},\quad\sum(X - \bar X)^2 = 17.5`],
        ['Slope and intercept:', T`\hat\beta = \frac{${F(o.sxy)}}{17.5} = ${F(o.b, 3)},\qquad\hat\alpha = ${F(o.my)} - ${F(o.b, 3)}\cdot 0.5 = ${F(o.a, 2)}\%`],
        ['Noise around the line:', T`s_e = \sqrt{\frac{${F(o.sse, 3)}}{6 - 2}} = ${F(o.se, 3)}\%,\qquad s_\beta = \frac{${F(o.se, 3)}}{\sqrt{17.5}} = ${F(o.sb, 3)}`],
        ['Two different questions, two different tests (critical value 2.776):', T`t_{\beta=0} = ${F(t0, 2)},\qquad t_{\beta=1} = \frac{${F(o.b, 3)} - 1}{${F(o.sb, 3)}} = ${F(t1, 2)}`],
      ]);
    }
    upd();
  }

  function vizWidth(root) {
    const f = frame(root, 'How accurate is the beta on a website?', 'We know that the true beta is 1.2, and look at the range into which the estimate falls. Monthly market volatility is 4.5%.');
    const n = slider(f.ctr, { label: 'Months of data', min: 12, max: 240, step: 6, value: 60, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Own monthly volatility of the share', min: 0.02, max: 0.16, step: 0.005, value: 0.08, format: p1 }, upd);
    function upd() {
      const sb = N => s.value / (0.045 * Math.sqrt(N - 1)), G = linspace(12, 240, 100), tc = N => tInv(0.975, Math.round(N) - 2), h = tc(n.value) * sb(n.value), sys = (1.2 * 0.045) ** 2, r2 = sys / (sys + s.value ** 2);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [12, 240], label: 'Months of data', format: n0 }, y: { domain: [-1, 3.4], label: 'Estimated beta', format: n1 }, legend: [{ label: '95% of the estimates fall here', color: C1 }, { label: 'true beta', color: C4 }], series: [KT.tools.band(G, N => Math.max(-1, 1.2 - tc(N) * sb(N)), N => Math.min(3.4, 1.2 + tc(N) * sb(N)), C1, 0.25), { type: 'hline', value: 1.2, color: C4 }, { type: 'segment', from: [n.value, Math.max(-1, 1.2 - h)], to: [n.value, Math.min(3.4, 1.2 + h)], color: C2, width: 4 }] });
      f.out.innerHTML = `<span>The estimate falls between <b>${n2(1.2 - h)}</b> and <b>${n2(1.2 + h)}</b></span><span>Expected R²: about <b>${p0(r2)}</b></span>`;
      explain(f.calc, [
        ['Standard error of beta (the market’s deviations are in the denominator):', T`s_\beta\approx\frac{\sigma_\varepsilon}{\sigma_m\sqrt{n - 1}} = \frac{${P(s.value, 1)}}{4.5\%\cdot\sqrt{${n.value - 1}}} = ${F(sb(n.value), 3)}`],
        [`With the critical value of ${n.value - 2} degrees of freedom:`, T`1.2\pm ${F(tc(n.value), 3)}\cdot ${F(sb(n.value), 3)} = 1.2\pm ${F(h, 2)}`],
        ['Share of the market in the total variance:', T`R^2\approx\frac{(1.2\cdot 4.5\%)^2}{(1.2\cdot 4.5\%)^2 + (${P(s.value, 1)})^2} = ${F(r2, 2)}`],
        ['Longer data are more accurate, but who knows whether the company was the same ten years ago? This is why five years of monthly data are common.', null],
      ]);
    }
    upd();
  }

  function vizDummy(root) {
    const f = frame(root, 'Regression with a yes or no variable', 'Quarterly revenue growth of 24 shops. X = 1, if the shop has a new manager, X = 0, if not.');
    const d = slider(f.ctr, { label: 'True effect of the new manager, points', min: -4, max: 8, step: 0.5, value: 2.5, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Differences between shops', min: 0.5, max: 6, step: 0.5, value: 3, format: n1 }, upd);
    const E = (() => { const r = rng(9); return Array.from({ length: 24 }, () => normal(r)); })();
    function upd() {
      const X = E.map((_, i) => i < 12 ? 0 : 1), Y = E.map((e, i) => 3 + (i < 12 ? 0 : d.value) + s.value * e), o = ols(X, Y), m0 = mean(Y.slice(0, 12)), m1 = mean(Y.slice(12)), t = o.b / o.sb, p = 2 * (1 - tCdf(Math.abs(t), 22));
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [-0.5, 1.5], label: 'New manager (0: no, 1: yes)', format: n0, ticks: [0, 1] }, y: { domain: [-14, 26], label: 'Growth, %', format: n0 }, legend: [{ label: 'shops', color: C1 }, { label: 'regression line', color: C2 }, { label: 'average of the group', color: C3 }], series: [{ type: 'points', data: X.map((x, i) => [x + ((i % 12) - 5.5) * 0.022, Y[i]]), color: C1, r: 4 }, { type: 'line', data: [[-0.4, o.a - 0.4 * o.b], [1.4, o.a + 1.4 * o.b]], color: C2, width: 2.5 }, { type: 'segment', from: [-0.2, m0], to: [0.2, m0], color: C3, width: 4 }, { type: 'segment', from: [0.8, m1], to: [1.2, m1], color: C3, width: 4 }] });
      f.out.innerHTML = `<span>b₀ = <b>${n2(o.a)}</b></span><span>b₁ = <b>${n2(o.b)}</b></span><span>p-value: <b>${p < 0.001 ? 'below 0.1%' : p1(p)}</b></span>`;
      explain(f.calc, [
        ['Average of the shops without and with a new manager:', T`\bar Y_0 = ${F(m0)},\qquad\bar Y_1 = ${F(m1)}`],
        ['The regression gives the same:', T`\hat b_0 = \bar Y_0 = ${F(o.a)},\qquad\hat b_1 = ${F(m1)} - ${FP(m0)} = ${F(o.b)}`],
        ['Test of the slope, which is identical with the two-sample t-test:', T`t = \frac{${F(o.b)}}{${F(o.sb, 3)}} = ${F(t, 2)}\qquad (df = 22)`],
        ['Caution: if the new managers were sent to the best shops, the difference is not their merit.', null],
      ]);
    }
    upd();
  }

  function vizSpur(root) {
    const f = frame(root, 'Two strangers walking together', 'Two series which have nothing to do with each other. Both change completely at random from month to month. We regress first their levels, then their changes.');
    const n = slider(f.ctr, { label: 'Number of months', min: 24, max: 240, step: 12, value: 120, format: n0 }, upd);
    let seed = 4; button(f, 'Two new strangers', () => { seed += 1; upd(); });
    function upd() {
      const g = rng(seed), a = [0], b = [0], da = [], db = []; for (let i = 0; i < n.value; i++) { da.push(normal(g)); db.push(normal(g)); a.push(a[i] + da[i]); b.push(b[i] + db[i]); }
      const L = ols(a, b), D = ols(da, db), all = [...a, ...b];
      let big = 0; const g2 = rng(77); for (let k = 0; k < 300; k++) { const u = [0], v = [0]; for (let i = 0; i < n.value; i++) { u.push(u[i] + normal(g2)); v.push(v[i] + normal(g2)); } const o = ols(u, v); if (Math.abs(o.b / o.sb) > 1.98) big++; }
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, n.value], label: 'Month', format: n0 }, y: { domain: [Math.min(...all) - 1, Math.max(...all) + 1], label: 'Level', format: n0 }, legend: [{ label: 'first series', color: C1 }, { label: 'second series', color: C2 }], series: [{ type: 'line', data: a.map((v, i) => [i, v]), color: C1, width: 2.2 }, { type: 'line', data: b.map((v, i) => [i, v]), color: C2, width: 2.2 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['Regression', 'R²', 't-statistic', 'Verdict'], [['of the levels', n2(L.r2), n1(L.b / L.sb), Math.abs(L.b / L.sb) > 1.98 ? '“significant”' : 'not significant'], ['of the changes', n2(D.r2), n1(D.b / D.sb), Math.abs(D.b / D.sb) > 1.98 ? '“significant”' : 'not significant']]));
      f.out.innerHTML = `<span>Out of 300 such unrelated pairs the levels look “significant” in <b>${p0(big / 300)}</b> instead of 5%</span>`;
      explain(f.calc, [
        ['Regression of the levels:', T`t = \frac{${F(L.b, 3)}}{${F(L.sb, 3)}} = ${F(L.b / L.sb, 1)},\qquad R^2 = ${F(L.r2, 2)}`],
        ['Regression of the changes:', T`t = \frac{${F(D.b, 3)}}{${F(D.sb, 3)}} = ${F(D.b / D.sb, 1)},\qquad R^2 = ${F(D.r2, 2)}`],
        ['The residuals of the levels follow one another in long waves, so the assumption of independence is violated, and the standard error is far too small. This is one more reason for working with returns, and not with prices.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/regression',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 10',
    title: 'Simple Linear Regression in Finance',
    lead: 'On one financial website the beta of a share is 1.2, on another 0.8. Who is mistaken? Perhaps neither: beta is not written on the share, somebody estimated it with a regression. In this module we build a regression from scratch, estimate a beta with it, and then learn when we should not believe it.',
    tex: T`r_i - r_f = \alpha + \htmlClass{c-beta}{\beta}\,(r_m - r_f) + \htmlClass{c-prem}{\varepsilon}`,
    legend: [['c-beta', 'sensitivity to the market'], ['c-prem', 'the share’s own story']],
    story: [
      ['rg-ols', '<path d="M10 54 L110 10" stroke="var(--hero-accent)" stroke-width="4"/><g fill="currentColor"><circle cx="26" cy="38" r="4.5"/><circle cx="44" cy="46" r="4.5"/><circle cx="58" cy="26" r="4.5"/><circle cx="76" cy="32" r="4.5"/><circle cx="94" cy="12" r="4.5"/></g><path d="M26 38 V47 M44 46 V39 M58 26 V33 M76 32 V25" stroke="currentColor" stroke-width="2"/>', 'The line', 'Least squares'],
      ['rg-fit', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 32 V8 A24 24 0 1 1 38 42 Z" fill="var(--hero-accent)"/>', 'Fit', 'How much is explained?'],
      ['rg-beta', '<path d="M12 6 V56 H112" stroke="currentColor" stroke-width="3" fill="none"/><path d="M18 50 L104 28" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M18 54 L92 8" stroke="var(--hero-accent)" stroke-width="4"/>', 'Beta', 'CAPM as a regression'],
      ['rg-ass', '<path d="M10 32 H110" stroke="currentColor" stroke-width="3"/><g fill="currentColor"><circle cx="22" cy="29" r="3.5"/><circle cx="34" cy="36" r="3.5"/><circle cx="48" cy="24" r="3.5"/></g><g fill="var(--hero-accent)"><circle cx="64" cy="44" r="4"/><circle cx="80" cy="14" r="4"/><circle cx="96" cy="54" r="4"/><circle cx="106" cy="10" r="4"/></g>', 'Doubt', 'When does it deceive?'],
    ],
    secs: [
      ['rg-theory', 'Theory', 'Theory: a line through a cloud', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dependent variable, Y</b><p>What we want to explain.</p></div>
<div><b>Independent variable, X</b><p>What we explain it with.</p></div>
<div><b>Slope</b><p>How much Y changes on average if X changes by one.</p></div>
<div><b>Intercept</b><p>The expected value of Y if X is zero.</p></div>
<div><b>Residual</b><p>The difference between the actual and the estimated Y.</p></div>
<div><b>R²</b><p>The part of the variation of Y described by the line.</p></div>
<div><b>Standard error of the estimate</b><p>The typical size of a residual.</p></div>
<div><b>Dummy variable</b><p>A variable with a value of 0 or 1: yes or no.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1880s <b>Francis Galton</b> measured almost a thousand grown-up children and their parents. The children of tall parents were tall, but on average less extreme than their parents. He called this <i>regression towards mediocrity</i>, and the name stuck to the method. It is also an important lesson for investors: the best fund of last year will probably be closer to the average this year, even if nothing has happened to it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: explained and unexplained</h3>
<p>Regression splits every observation into two parts: what follows from X, and what remains. In finance both are interesting. The first is risk shared with the market, the second is the company’s own story, which can be diversified away.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Linear relationship.</b> Without it the slope itself is meaningless. Sign: a curve in the residual plot.</p>
<p><b>2. Constant variance of the error (homoskedasticity).</b> Otherwise the standard error is wrong, and so is the t-test. Sign: a funnel.</p>
<p><b>3. Independent errors.</b> Otherwise the standard error is usually too small. Sign: waves or a seasonal pattern.</p>
<p><b>4. Normally distributed errors.</b> Important in small samples, for critical values. Sign: a skewed histogram of the residuals.</p>
</div>
<p>The violation of the first spoils the coefficient, that of the others mainly the <b>conclusion</b> drawn from it.</p>`],
      ['rg-ols', 'The line', 'Least squares', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Model</span>$$Y_i = b_0 + b_1X_i + \varepsilon_i$$</div>
<div class="fcard"><span class="flabel">Slope</span>$$\footnotesize\hat b_1 = \frac{\sum(X_i - \bar X)(Y_i - \bar Y)}{\sum(X_i - \bar X)^2}$$</div>
<div class="fcard"><span class="flabel">Intercept</span>$$\hat b_0 = \bar Y - \hat b_1\bar X$$</div>
</div>
<p>We choose the line for which the sum of squared residuals is the smallest. <b>Why squares?</b> Signs do not cancel out, large errors get more weight, and there is a closed formula. The slope is the covariance divided by the variance of X, in another form $r\,s_Y/s_X$. The line always passes through the point of averages, and the residuals add up to zero.</p>
<details class="derive"><summary>Derivation</summary><p>The sum to be minimized: $\sum(Y_i - b_0 - b_1X_i)^2$. Derivative by $b_0$: $-2\sum(Y_i - b_0 - b_1X_i) = 0$, hence $b_0 = \bar Y - b_1\bar X$. Derivative by $b_1$: $-2\sum X_i(Y_i - b_0 - b_1X_i) = 0$. Substituting the first into the second gives the formula of the slope.</p></details>`],
      ['rg-fit', 'Fit', 'How good is the line? ANOVA', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Total = explained + unexplained</span>$$SST = SSR + SSE$$</div><div class="fcard"><span class="flabel">Coefficient of determination</span>$$R^2 = \frac{SSR}{SST} = r^2$$</div></div>
<table class="t"><tr><th>Source</th><th>Sum of squares</th><th>Degrees of freedom</th><th>Mean square</th></tr>
<tr><td>Regression</td><td>SSR</td><td>1</td><td>MSR = SSR</td></tr>
<tr><td>Error</td><td>SSE</td><td>$n - 2$</td><td>MSE = SSE/(n − 2)</td></tr>
<tr><td>Total</td><td>SST</td><td>$n - 1$</td><td></td></tr></table>
<p>$F = MSR/MSE$, and the standard error of the estimate is $s_e = \sqrt{MSE}$. We divide by $n - 2$, because two coefficients were estimated from the data.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Test of the slope</span>$$t = \frac{\hat b_1 - B}{s_{b_1}}$$</div>
<div class="fcard"><span class="flabel">Its standard error</span>$$\footnotesize s_{b_1} = \frac{s_e}{\sqrt{\sum(X_i - \bar X)^2}}$$</div>
</div>
<p>$B$ is the assumed value, often zero, but for a beta one is also an interesting question. The estimate is accurate if there is little noise, much data, and X is widely spread. With one independent variable $F = t^2$ for the test of zero.</p>`],
      ['rg-beta', 'Beta', 'The CAPM as a regression', T`
<table class="t"><tr><th>Part of the regression</th><th>Meaning for a share</th></tr>
<tr><td>Slope: $\beta$</td><td>sensitivity to market risk</td></tr>
<tr><td>Intercept: $\alpha$</td><td>according to the CAPM zero; a lasting positive value: a missing factor or skill</td></tr>
<tr><td>$R^2$</td><td>systematic part of the total variance</td></tr>
<tr><td>Residual</td><td>the company’s own events: they can be diversified</td></tr></table>
<viz beta>
<viz width>
<div class="box key"><p>A high beta may go with a low R², and the other way round. Beta measures the <b>slope</b>, R² the <b>density</b> of the points around the line.</p></div>`],
      ['rg-pred', 'Prediction', 'Prediction and functional forms', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Prediction interval</span>$$\hat Y_f\pm t\,s_f$$</div>
<div class="fcard"><span class="flabel">Variance of the prediction</span>$$\footnotesize s_f^2 = s_e^2\left[1 + \frac{1}{n} + \frac{(X_f - \bar X)^2}{\sum(X_i - \bar X)^2}\right]$$</div>
</div>
<p>In the bracket the <b>1</b> is the noise of the future observation itself, <b>1/n</b> is the uncertainty of the height of the line, and the third term is that of its slope. This is why the interval is the narrowest at the average of X.</p>
<table class="t"><tr><th>Form</th><th>Change of X</th><th>Change of Y</th></tr>
<tr><td>Linear: Y on X</td><td>1 unit</td><td>$b_1$ units</td></tr>
<tr><td>Log-lin: ln Y on X</td><td>1 unit</td><td>about $100b_1$%, exactly $e^{b_1} - 1$</td></tr>
<tr><td>Lin-log: Y on ln X</td><td>1%</td><td>about $b_1/100$ units</td></tr>
<tr><td>Log-log: ln Y on ln X</td><td>1%</td><td>about $b_1$%: elasticity</td></tr></table>
<h3>If X is a yes or no</h3>
<viz dummy>`],
      ['rg-ass', 'Doubt', 'When does a regression deceive?', T`
<viz spur>
<table class="t"><tr><th>Trap</th><th>What happens?</th><th>What can we do?</th></tr>
<tr><td>Two drifting series</td><td>large R² without a relationship</td><td>use changes, returns</td></tr>
<tr><td>Outlier</td><td>one point turns the line</td><td>look at the chart; with and without it</td></tr>
<tr><td>Extrapolation</td><td>we use the line outside the observed X</td><td>say so, and widen the interval</td></tr>
<tr><td>Reverse causality, common cause</td><td>the line is good, the explanation is not</td><td>mechanism, order in time, experiment</td></tr>
<tr><td>Changing relationship</td><td>average of two different worlds</td><td>estimate on sub-periods</td></tr></table>`],
      ['rg-prac', 'In practice', 'How is it done in practice? A beta for a company valuation', T`
<ol class="steps">
<li><b>Data</b><span class="who">junior analyst</span><p>Five years of monthly total returns of the share and of a broad index, minus the risk-free rate.</p></li>
<li><b>Chart</b><p>In one month the share rose by 38% because of a takeover rumour. With it beta is 1.31, without it 1.12.</p></li>
<li><b>Regression</b><p>Beta 1.12, standard error 0.18, R² 0.40. The 95% interval is about 0.76 to 1.48.</p></li>
<li><b>Correction</b><span class="who">senior analyst</span><p>Extreme betas tend towards one later, so she uses $\frac{2}{3}\cdot 1.12 + \frac{1}{3}\cdot 1 = 1.08$.</p></li>
<li><b>Comparison</b><p>Median of ten similar companies: 1.05. The result is credible.</p></li>
<li><b>Into the valuation</b><p>The report contains the beta, the period, the index, and what happens to the value if beta is 0.9 or 1.3.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { beta: vizBeta, width: vizWidth, dummy: vizDummy, spur: vizSpur },
    qa: [
      ['Does a high R² prove that X causes Y?', 'No. R² measures how closely the points follow the line. The same value would result from reverse causality, from a common cause, or from the accidental similarity of two drifting series. Causality needs an economic mechanism, a proper order in time, and preferably an experiment or something similar. A low R² is not a failure either: for a single share large individual risk is natural.', ['strength of co-movement', 'reverse, common cause, chance', 'mechanism, order in time']],
      ['Why can two websites show different betas for the same share?', 'Because both are estimates with different choices: length of the period, daily or monthly data, the index used, excess or total returns, and a possible adjustment towards one. The standard error is large as well: with 60 months of data and 8% own monthly volatility it is about 0.23, so a difference of 0.4 may easily be chance.', ['period, frequency, index', 'adjusted beta', 'large standard error']],
      ['What does the intercept of a CAPM regression mean?', 'It is the average return above what the CAPM would justify for the given beta: Jensen’s alpha. According to the CAPM it should be zero. If it is significantly positive, the manager may be skilled, but a factor may also be missing from the model, such as size or value. If it is not significant, there is no evidence of outperformance.', ['Jensen’s alpha', 'zero in the CAPM', 'skill or missing factor']],
      ['Why is it dangerous to regress price levels on each other?', 'Prices drift, so today’s level contains all earlier changes. The errors of the regression are therefore strongly related to one another, the assumption of independence is violated, and the standard error is far too small. Unrelated series will often seem to be significantly related, with a high R². With returns this problem mostly disappears.', ['drifting levels', 'autocorrelated errors', 'false significance', 'use returns']],
      ['What are the three sources of uncertainty in a prediction?', 'The noise of the future observation itself, which remains even if the line is known exactly. The uncertainty of the height of the line, which decreases with the sample size. The uncertainty of the slope, which grows with the distance from the mean of X. The interval is therefore the narrowest at the mean of X.', ['own noise', 'height: 1/n', 'slope: distance from the mean']],
    ],
    probs: [
      ['Estimating a beta from scratch', 'Excess returns of the market: 2, −1, 3, −2, 1, 0; of the share: 2.9, −1.0, 3.5, −2.6, 0.6, 0.8 (%). Alpha, beta, R², standard error, tests of β = 0 and β = 1 (critical value 2.776)?', [
        ['Means', T`$$\bar X = 0.5,\qquad\bar Y = 0.7$$`],
        ['Sums', T`$$\sum(X - \bar X)^2 = 17.5,\qquad\sum(X - \bar X)(Y - \bar Y) = 23.1 - 6\cdot 0.5\cdot 0.7 = 21.0$$`],
        ['Line', T`$$\hat\beta = \frac{21.0}{17.5} = 1.20,\qquad\hat\alpha = 0.7 - 0.6 = 0.10\%$$`],
        ['Fit', T`$$SST = 26.48,\ SSR = 1.2^2\cdot 17.5 = 25.2,\ SSE = 1.28,\quad R^2 = 0.952$$`],
        ['Standard errors', T`$$s_e = \sqrt{1.28/4} = 0.566\%,\qquad s_\beta = \frac{0.566}{\sqrt{17.5}} = 0.135$$`],
        ['Tests', T`$$t_{\beta=0} = 8.87,\qquad t_{\beta=1} = \frac{0.20}{0.135} = 1.48$$ Beta is not zero, but it is not proven that it differs from one.`]]],
      ['Prediction', 'With the same regression: what do we expect, and in which 95% interval, if the market’s excess return is 4%?', [
        ['Point', T`$$0.1 + 1.2\cdot 4 = 4.9\%$$`],
        ['Standard error', T`$$0.566\sqrt{1 + \frac{1}{6} + \frac{3.5^2}{17.5}} = 0.773\%$$`],
        ['Interval', T`$$4.9\pm 2.776\cdot 0.773 = [2.75\%;\ 7.05\%]$$`],
        ['Warning', '4% is outside the sample (−2 to 3), so this is extrapolation.']]],
      ['ANOVA', 'SSR = 60, SSE = 20, n = 22. R², standard error of the estimate, F, and the t-value of the slope?', [
        ['R²', T`$$\frac{60}{80} = 0.75$$`],
        ['Standard error', T`$$MSE = \frac{20}{20} = 1,\qquad s_e = 1$$`],
        ['F and t', T`$$F = \frac{60}{1} = 60,\qquad |t| = \sqrt{60} = 7.75$$`]]],
      ['Functional forms', 'a) ln(revenue) = 2 + 0.06 · year. What is the growth? b) ln(revenue) = 1.2 + 0.9 · ln(advertising). What does 0.9 mean?', [
        ['Log-lin', T`$$\approx 6\%,\ \text{exactly } e^{0.06} - 1 = 6.18\%\ \text{a year}$$`],
        ['Log-log', '1% more advertising goes together with about 0.9% more revenue. This is an elasticity.']]],
      ['Dummy variable', 'Average return in January is 1.8%, in other months 0.7%. What will be the regression with January = 1? The standard error of the slope is 0.6. Is the January effect significant?', [
        ['Line', T`$$\hat Y = 0.7 + 1.1\cdot\text{January}$$`],
        ['Test', T`$$t = \frac{1.1}{0.6} = 1.83$$`],
        ['Decision', 'Below 1.96, so not significant at 5% (two-sided).']]],
    ],
    mcq: [
      ['SST = 50, SSE = 10. R²:', ['0.2', '0.8', '5'], 1, '(50 − 10)/50.'],
      ['Funnel-shaped residual plot:', ['non-linear relationship', 'changing variance', 'autocorrelation'], 1, 'Heteroskedasticity.'],
      ['Where is the prediction interval the narrowest?', ['At the maximum of X', 'At X = 0', 'At the mean of X'], 2, 'The third term is zero.'],
      ['Correlation 0.6. R²:', ['0.36', '0.60', '0.77'], 0, '0.6².'],
      ['b₁ = 0.8, standard error 0.3, n = 27, critical value 2.06. The slope is:', ['not significant', 'significant', 'cannot be decided'], 1, 't = 2.67.'],
      ['Degrees of freedom of the error with 40 observations:', ['38', '39', '40'], 0, 'n − 2.'],
      ['In the CAPM regression the slope is the:', ['alpha', 'beta', 'Sharpe ratio'], 1, 'Sensitivity to the market.'],
      ['A beta of 1.8 with an R² of 0.15:', ['impossible', 'a calculation mistake', 'possible: much individual risk'], 2, 'The two numbers measure different things.'],
      ['ln Y = a + 0.05X. X rises by one. Y:', ['rises by 0.05 units', 'rises by about 5%', 'rises by 0.05%'], 1, 'Log-lin form.'],
      ['The intercept of a regression with a 0–1 variable:', ['average of the group with 0', 'average of the group with 1', 'average of everybody'], 0, 'X = 0 gives the intercept.'],
      ['More widely spread X values make the standard error of the slope:', ['larger', 'smaller', 'unchanged'], 1, 'The denominator grows.'],
      ['Two unrelated drifting price series often give:', ['a falsely significant slope', 'an R² of exactly zero', 'a beta of one'], 0, 'Spurious regression.'],
    ],
    sum: {
      formulas: [['slope', T`$\dfrac{\sum(X - \bar X)(Y - \bar Y)}{\sum(X - \bar X)^2} = r\dfrac{s_Y}{s_X}$`, ''], ['intercept', T`$\bar Y - \hat b_1\bar X$`, ''], ['explained part', T`$SSR/SST$`, 'one X: r²'], ['is the slope different from B?', T`$(\hat b_1 - B)/s_{b_1}$`, 'n − 2'], ['error of a prediction', T`$s_e\sqrt{1 + \frac1n + \frac{(X_f - \bar X)^2}{\sum(X - \bar X)^2}}$`, 'linear, within the sample'], ['exact change in a log-lin model', T`$e^{b_1} - 1$`, 'X rises by 1']],
      mistakes: [['Taking correlation for causality.', 'A mechanism is also needed.'], ['Confusing beta and R².', 'Slope and density.'], ['Testing beta only against zero.', 'Different from one is often the real question.'], ['Regressing price levels.', 'Use returns.']],
      terms: [['residual', 'actual minus estimated value'], ['homoskedasticity', 'constant variance of errors'], ['standard error of the estimate', 'typical size of a residual'], ['dummy variable', '0 or 1'], ['adjusted beta', 'pulled towards one'], ['spurious regression', 'false relationship between drifting series']],
      goals: [['Least squares, coefficients', '<a href="#rg-ols">Part 1</a>, P1'], ['Assumptions, fit, ANOVA, tests', '<a href="#rg-fit">Part 2</a>, <a href="#rg-ass">Part 5</a>, T1, T4, P1, P3'], ['Prediction, functional forms', '<a href="#rg-pred">Part 4</a>, T5, P2, P4–P5'], ['Estimating the CAPM', '<a href="#rg-beta">Part 3</a>, T2–T3, P1']],
      note: '<b>Which year is your exam?</b> This module is rebuilt from <b>2027</b> with financial applications, including the estimation of beta. The 2026 version: <a href="#/cfa1/regression">Introduction to Linear Regression</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { Y: ['Dependent variable', 'What we explain.'], X: ['Independent variable', 'What we explain it with.'], b0: ['Intercept', ''], b1: ['Slope', ''], eps: ['Error', 'The unexplained part.'], al: ['Alpha', 'Return above what beta would justify.'], be: ['Beta', 'Sensitivity to the market.'], rm: ['Return of the market', ''], ri: ['Return of the share', ''], rf: ['Risk-free rate', ''], sst: ['Total sum of squares', ''], ssr: ['Explained sum of squares', ''], sse: ['Unexplained sum of squares', ''], se: ['Standard error of the estimate', ''], sb: ['Standard error of the slope', ''], B: ['Assumed value of the slope', ''], sf: ['Standard error of the prediction', ''], R2: ['Coefficient of determination', ''], n: ['Number of observations', ''] },
    symbols: [[/(?<![A-Za-z\\])SST/, 'sst'], [/(?<![A-Za-z\\])SSR/, 'ssr'], [/(?<![A-Za-z\\])SSE/, 'sse'], ['s_{b_1}', 'sb'], ['s_e', 'se'], ['s_f', 'sf'], ['b_0', 'b0'], ['b_1', 'b1'], ['R^2', 'R2'], [T`\varepsilon`, 'eps'], [T`\alpha`, 'al'], [T`\beta`, 'be'], ['r_m', 'rm'], ['r_i', 'ri'], ['r_f', 'rf'], ['Y_i', 'Y'], ['X_i', 'X'], ['B', 'B']],
    terms: [['excess return', 'Return above the risk-free rate.'], ['extrapolation', 'Using the line outside the range of the observed X values.'], ['elasticity', 'Percentage change of Y for a 1% change of X.'], ['autocorrelation', 'The relationship of a series with its own earlier values.'], ['takeover', 'When another company buys the company.'], ['systematic', 'Common to the whole market, cannot be diversified away.']],
  });
})();
