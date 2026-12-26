/* CFA Level II · Quantitative Methods · Regression diagnostics (misspecification, violated assumptions, influence, dummies, logit)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, button, table, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, MUTED, linspace, rng, normal, mols, mean, tInv, chiInv, fInv, caseLab } = KT.tools;
  const two = f => { const a = document.createElement('div'), b = document.createElement('div'); f.plot.replaceChildren(a, b); return [a, b]; };

  function vizHet(root) {
    const f = frame(root, 'When uncertainty grows with size', '80 funds: X is the size, Y the return. The errors of large funds may be larger. Compare the standard error reported by the program with the robust one.');
    const h = slider(f.ctr, { label: 'How strongly does the error grow with X?', min: 0, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    let seed = 5; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), x = Array.from({ length: 80 }, () => 10 * R() ** 1.6), y = x.map(v => 2 + 0.3 * v + (1.5 * (1 - h.value) + h.value * 0.055 * v * v + 0.15) * normal(R)), m = mols(x.map(v => [v]), y), mx = mean(x), S = x.reduce((s, v) => s + (v - mx) ** 2, 0);
      const rob = Math.sqrt(x.reduce((s, v, i) => s + (v - mx) ** 2 * m.e[i] ** 2, 0) * 80 / 78) / S, a = mols(x.map(v => [v]), m.e.map(e => e * e)), bp = 80 * a.r2, E = Math.max(...m.e.map(Math.abs)) * 1.1;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, 10], label: 'X (size of the fund)', format: n0 }, y: { domain: [-E, E], label: 'Residual', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'points', data: x.map((v, i) => [v, m.e[i]]), color: C1, r: 4 }] });
      f.out.innerHTML = `<span>BP = <b>${n1(bp)}</b> (critical value 3.84): ${bp > 3.84 ? '<b>conditional heteroskedasticity</b>' : 'no evidence of a problem'}</span><span>Standard error reported: <b>${n3(m.se[1])}</b></span><span>Robust: <b>${n3(rob)}</b></span>`;
      explain(f.calc, [
        ['The squared residuals are regressed on X. Its explanatory power:', T`R^2_{res} = ${F(a.r2, 3)}`],
        ['Breusch–Pagan statistic, chi-square with k = 1 degree of freedom:', T`BP = n\cdot R^2_{res} = 80\cdot ${F(a.r2, 3)} = ${F(bp, 1)}`],
        ['t-statistic with the reported and with the robust standard error:', T`\frac{${F(m.b[1], 3)}}{${F(m.se[1], 3)}} = ${F(m.t[1], 2)},\qquad\frac{${F(m.b[1], 3)}}{${F(rob, 3)}} = ${F(m.b[1] / rob, 2)}`],
        ['The estimated slope is the same in both cases. Only its assumed accuracy changes.', null],
      ]);
    }
    upd();
  }

  function vizSer(root) {
    const f = frame(root, 'Errors that remember', 'Monthly data. If today’s error resembles yesterday’s, a hundred months contain less information than they seem to.');
    const r = slider(f.ctr, { label: 'Correlation of consecutive errors', min: -0.8, max: 0.9, step: 0.1, value: 0.7, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Persistence of X', min: 0, max: 0.9, step: 0.1, value: 0.7, format: n1 }, upd);
    function upd() {
      const R = rng(8), e = []; let p = 0; for (let i = 0; i < 130; i++) { p = r.value * p + Math.sqrt(1 - r.value ** 2) * normal(R); if (i >= 30) e.push(p); }
      const k = r.value * x.value, q = Math.sqrt((1 + k) / (1 - k)), num = e.slice(1).reduce((s, v, i) => s + (v - e[i]) ** 2, 0), dw = num / e.reduce((s, v) => s + v * v, 0), fake = 2 * (1 - KT.tools.normCdf(1.984 / q));
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [1, 100], label: 'Month', format: n0, ticks: [1, 20, 40, 60, 80, 100] }, y: { domain: [-3.5, 3.5], label: 'Residual', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: e.map((v, i) => [i + 1, v]), color: C1, width: 2 }] });
      f.out.innerHTML = `<span>Durbin–Watson: <b>${n2(dw)}</b> (2 is ideal)</span><span>The true standard error is <b>${n2(q)} times</b> the reported one</span><span>False alarms at “5%”: <b>${p0(fake)}</b></span>`;
      explain(f.calc, [
        ['Rule of thumb for the Durbin–Watson statistic, with the correlation in this sample:', T`DW\approx 2(1 - r) = 2\cdot(1 - ${FP(1 - dw / 2, 2)}) = ${F(dw, 2)}`],
        ['In a large sample the variance of the slope is underestimated by this factor:', T`\frac{1 + \rho_e\rho_X}{1 - \rho_e\rho_X} = \frac{1 + ${FP(k, 2)}}{1 - ${FP(k, 2)}} = ${F(q * q, 2)},\qquad\sqrt{${F(q * q, 2)}} = ${F(q, 2)}`],
        ['A useless variable therefore seems significant in ' + p0(fake) + ' of cases instead of 5%.', null],
        ['Remedy: Newey–West standard errors. They leave the slope unchanged and correct its accuracy.', null],
      ]);
    }
    upd();
  }

  function vizVif(root) {
    const f = frame(root, 'Two variables that say the same', 'Debt/EBITDA and debt/equity both measure debt. The closer they move together, the less we know which one is effective.');
    const r = slider(f.ctr, { label: 'Correlation of the two variables', min: 0, max: 0.99, step: 0.01, value: 0.9, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Observations', min: 20, max: 500, step: 10, value: 60, format: n0 }, upd);
    function upd() {
      const v = c => 1 / (1 - c * c), V = v(r.value), s = Math.sqrt(V / n.value) * 1, t = 0.4 / s, Rp = 0.16 * (2 + 2 * r.value), R2 = Rp / (Rp + 1), Fs = R2 / 2 / ((1 - R2) / (n.value - 3)), G = linspace(0, 0.99, 199), tc = tInv(0.975, n.value - 3), fc = fInv(0.95, 2, n.value - 3);
      draw(f.plot, { height: 240, autoFit: false, x: { domain: [0, 1], label: 'Correlation of the two variables', format: KT.tools.an }, y: { domain: [0, 15], label: 'VIF', format: n0 }, legend: [{ label: '5: look into it', color: C4 }, { label: '10: serious', color: C2 }], series: [{ type: 'hline', value: 5, color: C4 }, { type: 'hline', value: 10, color: C2 }, { type: 'line', data: G.filter(c => v(c) <= 15).map(c => [c, v(c)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, Math.min(15, V)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>VIF: <b>${n1(V)}</b></span><span>t of each slope: <b>${n2(t)}</b> (critical ${n2(tc)})</span><span>F of the model: <b>${n1(Fs)}</b> (critical ${n2(fc)})</span><span>${t < tc && Fs > fc ? '<b>Typical picture: neither is significant, together they are</b>' : ''}</span>`;
      explain(f.calc, [
        ['Variance inflation factor: how well do the other X’s explain this one?', T`VIF_j = \frac{1}{1 - R_j^2} = \frac{1}{1 - ${F(r.value, 2)}^2} = ${F(V, 1)}`],
        ['The standard error grows with its square root. Here both true effects are 0.4 and the noise is 1:', T`s_{\hat b} = \sqrt{\frac{${F(V, 1)}}{${n.value}}} = ${F(s, 3)},\qquad t = \frac{0.4}{${F(s, 3)}} = ${F(t, 2)}`],
        ['Together they explain:', T`R^2 = ${P(R2, 1)},\qquad F = \frac{${F(R2, 3)}/2}{${F(1 - R2, 3)}/${n.value - 3}} = ${F(Fs, 1)}`],
        ['The coefficients are not biased, only uncertain. More data help, and leaving out one of the twins helps more.', null],
      ]);
    }
    upd();
  }

  function vizCook(root) {
    const f = frame(root, 'One point against eleven', 'Eleven ordinary points and a twelfth one that you can move. When does it pull the line with it?');
    const x = slider(f.ctr, { label: 'X of the twelfth point', min: 0, max: 14, step: 0.5, value: 12, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Y of the twelfth point', min: 0, max: 14, step: 0.5, value: 2, format: n1 }, upd);
    const X = [1, 1.6, 2, 2.7, 3.1, 3.6, 4, 4.4, 5, 5.5, 6], Y = [2.4, 2.1, 3.3, 3, 4.1, 3.7, 5, 4.4, 5.2, 6.1, 5.8];
    function upd() {
      const A = [...X, x.value], B = [...Y, y.value], a = mols(A.map(v => [v]), B), o = mols(X.map(v => [v]), Y), h = a.lev[11], e = a.e[11], s2 = (a.sse - e * e / (1 - h)) / 9, t = e / Math.sqrt(s2 * (1 - h)), D = e * e / (2 * a.mse) * h / (1 - h) ** 2, lim = 3 * 2 / 12, dl = 2 * Math.sqrt(1 / 12);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 14.5], label: 'X', format: n0 }, y: { domain: [0, 14.5], label: 'Y', format: n0 }, legend: [{ label: 'line with the point', color: C2 }, { label: 'line without it', color: C3 }], series: [{ type: 'line', data: [0, 14.5].map(v => [v, o.b[0] + o.b[1] * v]).filter(q => q[1] >= 0), color: C3, width: 2.5, dash: '6 4' }, { type: 'line', data: [0, 14.5].map(v => [v, a.b[0] + a.b[1] * v]), color: C2, width: 3 }, { type: 'points', data: X.map((v, i) => [v, Y[i]]), color: C1, r: 4 }, { type: 'points', data: [[x.value, y.value]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Leverage: <b>${n2(h)}</b> (limit ${n2(lim)})</span><span>Studentised residual: <b>${n1(t)}</b> (limit ±${n2(tInv(0.975, 9))})</span><span>Cook’s D: <b>${n2(D)}</b></span><span>${D > 1 ? '<b>Influential</b>' : D > 0.5 ? 'Worth a look' : 'Harmless'}</span>`;
      explain(f.calc, [
        ['Leverage: how far is the point from the others in the direction of X? Three times the average is the limit:', T`h = ${F(h, 2)},\qquad 3\cdot\frac{k + 1}{n} = 3\cdot\frac{2}{12} = 0.50`],
        ['Studentised residual: distance from the line fitted without it, divided by its standard deviation (t-distribution, n − k − 2 = 9 degrees of freedom):', T`t^* = ${F(t, 2)}`],
        ['Cook’s distance combines the two:', T`D = \frac{e^2}{(k + 1)\cdot MSE}\cdot\frac{h}{(1 - h)^2} = \frac{${F(e * e, 2)}}{2\cdot ${F(a.mse, 2)}}\cdot\frac{${F(h, 2)}}{${F((1 - h) ** 2, 3)}} = ${F(D, 2)}`],
        ['Limits: above 0.5 look into it, above 1 (or above 2√(k/n) = ' + n2(dl) + ') it is probably influential. The slope with it: ' + n2(a.b[1]) + ', without it: ' + n2(o.b[1]) + '.', null],
      ]);
    }
    upd();
  }

  function vizDum(root) {
    const f = frame(root, 'Shift and turn: two uses of a dummy', 'Spread of companies depending on debt. D = 1 for cyclical industries. The dummy may lift the line, and may make it steeper.');
    const d0 = slider(f.ctr, { label: 'Intercept dummy', min: -40, max: 80, step: 5, value: 30, format: n0 }, upd);
    const d1 = slider(f.ctr, { label: 'Slope dummy', min: -20, max: 40, step: 5, value: 15, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Debt / EBITDA', min: 0, max: 6, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const a = v => 40 + 30 * v, b = v => a(v) + d0.value + d1.value * v;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 6], label: 'Debt / EBITDA', format: n0 }, y: { domain: [-20, Math.max(260, b(6) * 1.05)], label: 'Spread, basis points', format: n0 }, legend: [{ label: 'cyclical (D = 1)', color: C2 }, { label: 'other (D = 0)', color: C1 }], series: [{ type: 'line', data: [0, 6].map(v => [v, a(v)]), color: C1, width: 3 }, { type: 'line', data: [0, 6].map(v => [v, b(v)]), color: C2, width: 3 }, { type: 'segment', from: [x.value, a(x.value)], to: [x.value, b(x.value)], color: C4, width: 4 }] });
      f.out.innerHTML = `<span>Other: <b>${n0(a(x.value))}</b></span><span>Cyclical: <b>${n0(b(x.value))}</b></span><span>Difference: <b>${n0(b(x.value) - a(x.value))}</b></span>`;
      explain(f.calc, [
        ['The model:', T`Y = 40 ${d0.value < 0 ? '-' : '+'} ${Math.abs(d0.value)}D + 30X ${d1.value < 0 ? '-' : '+'} ${Math.abs(d1.value)}(D\cdot X)`],
        ['If D = 0, both extra terms disappear:', T`Y = 40 + 30X`],
        ['If D = 1:', T`Y = ${40 + d0.value} + ${30 + d1.value}X`],
        ['One dummy variable is enough for two groups. For n groups n − 1 are needed, otherwise together they would add up to the constant: perfect multicollinearity.', null],
      ]);
    }
    upd();
  }

  function vizLogit(root) {
    const f = frame(root, 'From straight line to probability', 'Chance of bankruptcy as a function of debt. A straight line would give probabilities below 0 and above 1. The logistic curve does not.');
    const b1 = slider(f.ctr, { label: 'Slope of the logit', min: 0.1, max: 2, step: 0.1, value: 0.9, format: n1 }, upd);
    const b0 = slider(f.ctr, { label: 'Intercept', min: -8, max: 0, step: 0.5, value: -5, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Debt / EBITDA', min: 0, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const p = v => 1 / (1 + Math.exp(-b0.value - b1.value * v)), G = linspace(0, 10, 100), z = b0.value + b1.value * x.value, q = p(x.value), od = q / (1 - q), q2 = p(x.value + 1), l = v => q + b1.value * q * (1 - q) * (v - x.value);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 10], label: 'Debt / EBITDA', format: n0 }, y: { domain: [-0.3, 1.3], label: 'Probability of bankruptcy', format: p0, ticks: [0, 0.25, 0.5, 0.75, 1] }, legend: [{ label: 'logistic curve', color: C1 }, { label: 'straight line with the slope at the point', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: 1, color: MUTED }, { type: 'line', data: G.map(v => [v, l(v)]).filter(w => w[1] > -0.28 && w[1] < 1.28), color: C4, width: 2, dash: '6 4' }, { type: 'line', data: G.map(v => [v, p(v)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, q]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Probability: <b>${p1(q)}</b></span><span>Odds: <b>${n2(od)}</b></span><span>With one unit more debt: <b>${p1(q2)}</b></span>`;
      explain(f.calc, [
        ['Log odds:', T`\ln\frac{p}{1 - p} = ${F(b0.value, 1)} + ${F(b1.value, 1)}\cdot ${F(x.value, 1)} = ${F(z, 2)}`],
        ['Odds:', T`e^{${F(z, 2)}} = ${F(od, 3)}`],
        ['Probability:', T`p = \frac{${F(od, 3)}}{1 + ${F(od, 3)}} = ${P(q, 1)}`],
        ['One unit more debt multiplies the odds by the same number everywhere:', T`e^{${F(b1.value, 1)}} = ${F(Math.exp(b1.value), 2)}`],
        ['The change in the probability, however, depends on where we are:', T`${P(q2, 1)} - ${P(q, 1)} = ${P(q2 - q, 1)}`],
      ]);
    }
    upd();
  }

  const O = ['Heteroskedasticity', 'Serial correlation', 'Multicollinearity', 'Misspecification'];
  const vizDoc = root => caseLab(root, 'Diagnosis: what is wrong with the model?', 'Read the symptom and choose the most likely disease.', [
    ['R² is 0.72 and F is 41, but none of the five t-statistics exceeds 1.3.', 2, '', 'The variables explain together, but it is not clear which one. Check VIF.'],
    ['The residuals of small companies lie between −2 and 2, those of large ones between −15 and 15.', 0, '', 'Variance depends on size. Breusch–Pagan test, robust standard errors.'],
    ['Quarterly data. A positive residual is mostly followed by a positive one; DW = 0.8.', 1, '', 'Positive serial correlation: r is about 0.6. Newey–West standard errors.'],
    ['The residuals are first negative, in the middle positive, then negative again, depending on X.', 3, '', 'The relationship is curved. Try a logarithm or a square.'],
    ['The model was estimated on 1998–2018. Before 2008 the slope is 0.2, after it 1.1.', 3, '', 'Data of two different regimes were pooled.'],
    ['If one of two very similar variables is left out, the standard error of the other falls to a third.', 2, '', 'The variance inflation disappeared with the twin.'],
    ['Market value itself is among the variables instead of its logarithm, and three giants determine everything.', 3, '', 'Wrong functional form; the logarithm would bring the giants closer.'],
    ['The regression of the squared residuals on the X’s has an R² of 0.2 with n = 100 and k = 3.', 0, '', 'BP = 20, the critical value is 7.81.'],
  ], O);

  KT.chapter({
    id: 'cfa2q/diagnostics', level: 'II',
    kicker: 'CFA Level II · Quantitative Methods',
    title: 'Regression Diagnostics and Extensions',
    lead: 'The program always prints a result. It also does so if a variable is missing, if the errors remember each other, or if a single mistyped figure draws the whole line. This chapter is about the examination of the patient: what to look at before we believe a regression, and what to do if we find something.',
    tex: T`VIF_j = \frac{1}{1 - \htmlClass{c-beta}{R_j^2}},\qquad BP = n\cdot\htmlClass{c-beta}{R^2_{res}},\qquad\ln\frac{\htmlClass{c-prem}{p}}{1 - \htmlClass{c-prem}{p}} = b_0 + b_1X`,
    legend: [['c-beta', 'R² of an auxiliary regression'], ['c-prem', 'probability of the event']],
    story: [
      ['rd-spec', '<path d="M12 50 C40 8 78 8 108 44" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 36 L108 24" stroke="var(--hero-accent)" stroke-width="4"/>', 'Misspecification', 'A wrong question'],
      ['rd-viol', '<path d="M12 32 H108" stroke="currentColor" stroke-width="2"/><path d="M14 32 L104 6 M14 32 L104 58" stroke="var(--hero-accent)" stroke-width="4"/>', 'Three violations', 'Detect and correct'],
      ['rd-inf', '<g fill="currentColor"><circle cx="20" cy="44" r="4"/><circle cx="30" cy="38" r="4"/><circle cx="38" cy="40" r="4"/><circle cx="48" cy="30" r="4"/></g><circle cx="100" cy="52" r="7" fill="var(--hero-accent)"/><path d="M12 40 L108 48" stroke="var(--hero-accent)" stroke-width="3"/>', 'Influential points', 'One against eleven'],
      ['rd-qual', '<path d="M12 54 C52 54 58 10 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 10 H108 M12 54 H108" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Yes or no variables', 'Dummies and logit'],
    ],
    secs: [
      ['rd-theory', 'Theory', 'Theory: when the program is confident without reason', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Specification</b><p>Which variables are in the model, and in what form.</p></div>
<div><b>Consistent estimate</b><p>With more and more data it gets arbitrarily close to the true value.</p></div>
<div><b>Heteroskedasticity</b><p>The variance of the errors is not constant.</p></div>
<div><b>Serial correlation</b><p>The errors of consecutive periods are related.</p></div>
<div><b>Multicollinearity</b><p>The independent variables are strongly related to each other.</p></div>
<div><b>Outlier</b><p>Extreme value of <b>Y</b>.</p></div>
<div><b>High-leverage point</b><p>Extreme value of <b>X</b>.</p></div>
<div><b>Dummy variable</b><p>1 or 0: belongs to the group or not.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1973 the statistician <b>Francis Anscombe</b> made up four small data sets. In all of them the average, the variance, the regression line and R² are the same to two decimals. When plotted, one is a proper cloud, the second a curve, the third a line with an outlier, the fourth a vertical column with a single distant point. He wanted to show colleagues who thought “numerical calculations are exact, but graphs are rough” that they have to look too. The measure of influence bearing the name of <b>R. Dennis Cook</b> is from 1977. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: wrong coefficient or wrong confidence?</h3>
<p>Two kinds of error have to be distinguished. In the first the <b>coefficient itself</b> is wrong, so more data do not help. In the second the coefficient is good, but we believe it to be <b>more accurate</b> or less accurate than it is.</p>
<table class="t"><tr><th>Problem</th><th>Coefficient</th><th>Standard error</th><th>Typical wrong decision</th></tr>
<tr><td>Omitted, correlated variable</td><td><b>biased, inconsistent</b></td><td>unreliable</td><td>anything</td></tr>
<tr><td>Conditional heteroskedasticity</td><td>good</td><td>usually too small</td><td>Type I: seems significant</td></tr>
<tr><td>Positive serial correlation</td><td>good (if there is no lagged Y among the X’s)</td><td>too small</td><td>Type I</td></tr>
<tr><td>Multicollinearity</td><td>good, but uncertain</td><td>large</td><td>Type II: seems not to matter</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The variables have an economic reason.</b> A relationship found by searching will not work tomorrow.</p>
<p><b>2. The relationship is the same in the whole sample.</b> Otherwise the model describes an average period that never existed.</p>
<p><b>3. The tests themselves assume large samples.</b> In a small sample a disease may remain undetected.</p>
<p><b>4. A robust standard error cures only the inference.</b> It does not repair a wrongly specified model.</p>
</div>`],
      ['rd-spec', 'Misspecification', 'Misspecification: we asked badly', T`
<p><b>Principles of good specification:</b> economic reasoning, parsimony, good performance out of sample, suitable functional form, no violated assumptions.</p>
<table class="t"><tr><th>Error</th><th>Example</th><th>Consequence</th><th>Remedy</th></tr>
<tr><td><b>Omitted variable</b></td><td>size is missing from the spread model</td><td>if it is correlated with the others: biased and inconsistent slopes; if not: only the intercept is biased</td><td>include it</td></tr>
<tr><td><b>Wrong functional form</b></td><td>market value instead of its logarithm</td><td>pattern in the residuals, possibly heteroskedasticity</td><td>logarithm, square, square root</td></tr>
<tr><td><b>Wrong scaling</b></td><td>profit in millions instead of profit / sales</td><td>large companies dominate; heteroskedasticity, multicollinearity</td><td>ratios, common-size data</td></tr>
<tr><td><b>Pooled data</b></td><td>before and after a crisis in one sample</td><td>average of two worlds; heteroskedasticity, serial correlation</td><td>separate estimation, dummy</td></tr></table>
<details class="derive"><summary>How large is the bias of an omitted variable?</summary><p>If the true model is $Y = b_0 + b_1X_1 + b_2X_2 + \varepsilon$, and $X_2$ on average moves with $X_1$ with a slope of d, then without $X_2$ the estimate of the slope tends to $b_1 + b_2 d$. So the bias is zero only if the omitted variable has no effect ($b_2 = 0$) or is not related to the one included ($d = 0$). The sign of the bias is the product of the two signs. You can try it in the first chart of the <a href="#/cfa2q/regression">previous chapter</a>.</p></details>`],
      ['rd-viol', 'Three violations', 'Three violated assumptions', T`
<h3>1. Heteroskedasticity</h3>
<p><b>Unconditional:</b> the variance changes, but not together with the X’s. Rarely a serious problem. <b>Conditional:</b> the variance depends on the X’s. This is the dangerous one.</p>
<viz het>
<h3>2. Serial correlation</h3>
<viz ser>
<div class="fgrid">
<div class="fcard"><span class="flabel">Durbin–Watson: only for one lag</span>$$DW\approx 2(1 - r)$$</div>
<div class="fcard"><span class="flabel">Breusch–Godfrey: for p lags</span><p>The residuals are regressed on the X’s and on their own p lagged values. F-test with p and n − p − k − 1 degrees of freedom.</p></div>
<div class="fcard"><span class="flabel">If a lagged Y is among the X’s</span><p>the slope will be <b>inconsistent</b> too. Then the model must be rebuilt: <a href="#/cfa2q/timeseries">time series</a>.</p></div>
</div>
<h3>3. Multicollinearity</h3>
<viz vif>
<table class="t"><tr><th></th><th>Test</th><th>Correction</th></tr>
<tr><td><b>Heteroskedasticity</b></td><td>residual plot; Breusch–Pagan: $n\cdot R^2_{res}$, chi-square with k degrees of freedom, one-tailed</td><td>robust (White) standard errors</td></tr>
<tr><td><b>Serial correlation</b></td><td>Durbin–Watson, Breusch–Godfrey</td><td>Newey–West standard errors, which also cure heteroskedasticity</td></tr>
<tr><td><b>Multicollinearity</b></td><td>large F and R², small t’s; VIF &gt; 5 or 10</td><td>leave out a variable, other proxy, more data</td></tr></table>
<viz doc>`],
      ['rd-inf', 'Influential points', 'Influential points', T`
<p>An <b>outlier</b> is unusual in Y, a <b>high-leverage</b> point in X. Neither is necessarily harmful. <b>Influential</b> is a point whose removal changes the coefficients substantially.</p>
<viz cook>
<table class="t"><tr><th>Measure</th><th>What does it look for?</th><th>Limit</th></tr>
<tr><td><b>Leverage</b> $h$ (0 to 1, their sum is k + 1)</td><td>extreme X</td><td>$3(k + 1)/n$</td></tr>
<tr><td><b>Studentised residual</b> $t^*$</td><td>extreme Y</td><td>critical t with n − k − 2 degrees of freedom</td></tr>
<tr><td><b>Cook’s distance</b> $D$</td><td>both together: influence</td><td>0.5: look into it; 1 or $2\sqrt{k/n}$: probably influential</td></tr></table>
<p><b>What to do with it?</b> Check whether it is a data error. If yes: correct or delete it. If it is real, the model is probably incomplete. The extremes may be cut back to a given percentile (<b>winsorising</b>), but the reason has to be written down.</p>`],
      ['rd-qual', 'Yes or no variables', 'Qualitative variables', T`
<h3>On the right side: dummy variables</h3>
<div class="fcard"><span class="flabel">Intercept and slope dummy together</span>$$Y = b_0 + d_0D + b_1X + d_1(D\cdot X) + \varepsilon$$</div>
<viz dum>
<h3>On the left side: logistic regression</h3>
<p>Will the company go bankrupt, or not? Will the merger go through? If Y is 0 or 1, ordinary regression would give impossible probabilities. Logistic regression (logit) makes the <b>logarithm of the odds</b> linear.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Odds and probability</span>$$\small odds = \frac{p}{1 - p},\quad p = \frac{odds}{1 + odds}$$</div>
<div class="fcard"><span class="flabel">The model</span>$$\footnotesize p = \frac{1}{1 + e^{-(b_0 + b_1X_1 + \dots)}}$$</div>
<div class="fcard"><span class="flabel">Comparing nested models</span>$$\small LR = -2(LL_R - LL_U)$$<p>Chi-square with q degrees of freedom.</p></div>
</div>
<viz logit>
<p><b>Estimation:</b> not by least squares, but by <b>maximum likelihood</b>: we look for coefficients that make what actually happened the most probable. The log-likelihood (LL) is always negative; the closer to zero, the better the fit. In place of R² there is a <b>pseudo-R²</b>, which can only be compared between models of the same data.</p>`],
      ['rd-prac', 'In practice', 'How is it done in practice? The model is examined by somebody else', T`
<ol class="steps">
<li><b>The model arrives</b><span class="who">model validation</span><p>“Return of 24 share issues on the first days, three variables, R² = 0.61.”</p></li>
<li><b>First the plot</b><p>One point is far away: a company that doubled in three days.</p></li>
<li><b>Figures</b><p>Leverage 0.72 (limit 0.50), studentised residual 4.1, Cook’s D = 5.3. Without it R² is 0.18.</p></li>
<li><b>Data error?</b><p>No, the price is right. But it was the only company with a loss-making business: a variable is missing.</p></li>
<li><b>VIF</b><p>Size of the issue and size of the company: 8.4. One of them leaves.</p></li>
<li><b>BP test</b><p>24 · 0.31 = 7.4, critical value 7.81. Just passes, still robust standard errors are asked for.</p></li>
<li><b>Opinion</b><p>“In this form it describes one share. More data and a variable for profitability are needed.”</p></li>
</ol>`],
    ],
    deals: {},
    viz: { het: vizHet, ser: vizSer, vif: vizVif, doc: vizDoc, cook: vizCook, dum: vizDum, logit: vizLogit },
    qa: [
      ['Compare the effects of heteroskedasticity, serial correlation and multicollinearity.', 'None of them makes the slopes inconsistent in themselves. Conditional heteroskedasticity and positive serial correlation usually lead to too small standard errors, hence too large t-statistics and Type I errors. Multicollinearity, on the contrary, inflates standard errors, so the t-statistics are too small, which leads to Type II errors. The first two are treated with robust standard errors, the third by leaving out a variable, using a different proxy, or more data.', ['slopes consistent', 'too small standard errors: Type I', 'too large: Type II', 'different remedies']],
      ['What happens if an important variable is missing from the model?', 'If the omitted variable is correlated with those included, the error term also becomes correlated with them, so the slopes will be biased and inconsistent. More data do not help. If it is not correlated, the slopes remain good, only the intercept is biased. This is a more serious error than violated assumptions about the errors, because the coefficient itself is wrong.', ['correlated: biased, inconsistent', 'not correlated: intercept only', 'more data do not help']],
      ['How do an outlier, a high-leverage point and an influential point differ?', 'An outlier has an extreme Y, a high-leverage point an extreme X. Influential is a point whose omission substantially changes the coefficients. A distant X that lies exactly on the line has high leverage, but is not influential. Cook’s distance takes both dimensions into account: above 0.5 it has to be examined, above 1 the point is probably influential.', ['Y or X extreme', 'influence = changes coefficients', 'Cook’s D']],
      ['Why is logistic regression needed for a yes or no dependent variable?', 'A linear regression could give a probability below 0 or above 1, and its errors could be neither normal nor of constant variance. The logit makes the log odds linear in the variables, therefore the probability always remains between 0 and 1. The coefficient gives the change in the log odds for one unit, holding the others constant. It is estimated by maximum likelihood.', ['probability between 0 and 1', 'log odds linear', 'maximum likelihood']],
      ['How are dummy variables used, and what is the trap?', 'A dummy takes the value of 1 or 0. An intercept dummy shifts the line of the group, a slope dummy (multiplied by X) changes its steepness. For n categories n − 1 dummies are needed; the omitted category is the basis of comparison. If all n were included, their sum would equal the constant, and there would be perfect multicollinearity.', ['shift or turn', 'n − 1 dummies', 'base category']],
    ],
    probs: [
      ['Breusch–Pagan', '100 observations, k = 3. The regression of squared residuals has R² = 0.09. Critical value 7.81.', [
        ['Statistic', T`$$BP = 100\cdot 0.09 = 9.0$$`],
        ['Decision', '9.0 > 7.81: conditional heteroskedasticity.'],
        ['What next?', 'Recalculate the t-statistics with robust standard errors. The coefficients stay.']]],
      ['Robust standard error', 'Slope 0.60, ordinary standard error 0.25, robust 0.34, critical value 1.98.', [
        ['Before', T`$$t = \frac{0.60}{0.25} = 2.40$$ Significant.`],
        ['After', T`$$t = \frac{0.60}{0.34} = 1.76$$ Not significant.`],
        ['Lesson', 'The first decision would have been a Type I error, if the variable really has no effect.']]],
      ['VIF', 'The three variables of a model are regressed on the other two: R² = 0.15, 0.86, 0.88. Which should be dealt with?', [
        ['First', T`$$\frac{1}{0.85} = 1.18$$ No problem.`],
        ['Second and third', T`$$\frac{1}{0.14} = 7.1,\qquad\frac{1}{0.12} = 8.3$$ Above 5: probably they are related to each other.`],
        ['Remedy', 'Leave out one of the two, then check whether the standard error of the other falls.']]],
      ['Influence', 'n = 50, k = 4. One observation: leverage 0.34, studentised residual 2.9, Cook’s D = 0.95. Critical t: 2.02.', [
        ['Leverage', T`$$3\cdot\frac{5}{50} = 0.30 \lt 0.34$$ High.`],
        ['Outlier', '2.9 > 2.02: yes.'],
        ['Influence', T`$$2\sqrt{4/50} = 0.57 \lt 0.95$$ Probably influential.`],
        ['Next step', 'Check the data, then look for a missing variable.']]],
      ['Logit', 'Chance of a merger falling through: intercept −1.8, premium offered (in tens of percent) −0.4, hostile offer (dummy) 1.5. Premium 30%, hostile offer. Probability? What if it is friendly?', [
        ['Log odds, hostile', T`$$-1.8 - 0.4\cdot 3 + 1.5 = -1.5$$`],
        ['Probability', T`$$\frac{1}{1 + e^{1.5}} = 18.2\%$$`],
        ['Friendly', T`$$-3.0\ \Rightarrow\ \frac{1}{1 + e^{3}} = 4.7\%$$`],
        ['Odds', T`$$e^{1.5} = 4.48$$ The odds of failure are 4.5 times higher with a hostile offer; the probability is not (18.2 / 4.7 = 3.9 times).`]]],
      ['Likelihood ratio', 'Log-likelihood of the full logit −41.2, without two variables −45.9. Critical value 5.99.', [
        ['Statistic', T`$$LR = -2\cdot(-45.9 + 41.2) = 9.4$$`],
        ['Decision', '9.4 > 5.99: the two variables together improve the model.']]],
    ],
    vignette: '<p><b>Case.</b> Leo Brandt explains the monthly excess return of a fund with 72 observations and four variables. R² = 0.58, the F-test is highly significant, but only one t-statistic exceeds 2.</p><p>VIF values: 1.2; 1.4; 11.8; 12.5. Regression of squared residuals on the X’s: R² = 0.17 (critical value 9.49). Durbin–Watson: 1.05. One month (March 2020): leverage 0.25, studentised residual 4.4, Cook’s D = 1.3.</p>',
    mcq: [
      ['The Breusch–Pagan statistic and decision:', ['12.2, heteroskedasticity', '12.2, no heteroskedasticity', '0.68, no heteroskedasticity'], 0, '72·0.17 = 12.24 > 9.49.'],
      ['The third and fourth variables:', ['are strongly collinear', 'have heteroskedastic coefficients', 'are certainly unnecessary, both of them'], 0, 'VIF above 10.'],
      ['The estimated correlation of consecutive residuals is about:', ['−0.05', '0.48', '1.05'], 1, 'DW ≈ 2(1 − r).'],
      ['Which correction handles both serial correlation and heteroskedasticity?', ['Newey–West standard errors', 'leaving out a variable', 'winsorising'], 0, 'They correct both problems at the same time. White standard errors only handle heteroskedasticity.'],
      ['Because of positive serial correlation the t-statistics reported are probably:', ['too low', 'too high', 'accurate'], 1, 'Standard errors are too small.'],
      ['Leverage of March 2020 compared with the limit:', ['0.25 > 0.21, high', '0.25 < 0.50, not high', '0.25 < 1, not high'], 0, '3·5/72 = 0.208.'],
      ['March 2020 is most likely:', ['an influential observation', 'an outlier, but not influential', 'neither'], 0, 'Cook’s D > 1.'],
      ['The data of March 2020 are correct. The best next step:', ['delete it without a remark', 'look for a missing variable', 'multiply it by 0.5'], 1, 'A real event may not simply be removed. It suggests that something is missing from the model, for example a crisis dummy.'],
      ['An omitted variable is correlated with the ones included. The slopes will be:', ['unbiased, but less accurate', 'biased and inconsistent', 'correct, only the intercept is biased'], 1, 'The included variable takes over part of the effect of the missing one. More data do not remove this error.'],
      ['How many dummies are needed for the twelve months of the year?', ['11', '12', '13'], 0, 'n − 1.'],
      ['Slope of a logit is 0.7. If X grows by one unit:', ['the probability grows by 0.7', 'the odds are multiplied by 2.01', 'the odds grow by 0.7'], 1, 'e^0.7 = 2.01.'],
      ['Log-likelihoods of two logit models on the same data: −88 and −95. Better fit:', ['−88', '−95', 'cannot be compared'], 0, 'Closer to zero.'],
    ],
    sum: {
      formTitle: 'Disease, test, remedy',
      formHead: ['Problem', 'Test', 'Remedy'],
      formulas: [['conditional heteroskedasticity', T`$BP = n\cdot R^2_{res}$, chi-square(k)`, 'robust standard errors'], ['serial correlation', T`$DW\approx 2(1 - r)$; Breusch–Godfrey F(p, n − p − k − 1)`, 'Newey–West'], ['multicollinearity', T`$VIF = 1/(1 - R_j^2)$, 5 and 10`, 'leave out, replace, more data'], ['influential point', T`$h \gt 3(k+1)/n$; $D \gt 1$ or $2\sqrt{k/n}$`, 'check the data, extend the model'], ['yes or no dependent variable', T`$\ln\frac{p}{1-p}$ linear; $LR = -2(LL_R - LL_U)$`, 'logit, maximum likelihood']],
      mistakes: [['Multicollinearity biases the slopes.', 'It makes them uncertain.'], ['Every outlier must be deleted.', 'First check, then understand.'], ['The robust standard error changes the coefficient.', 'Only its accuracy.'], ['The slope of a logit is a change in probability.', 'Change in log odds.']],
      terms: [['conditional heteroskedasticity', 'variance of errors depends on the X’s'], ['variance inflation factor', 'how many times collinearity increases the variance of a slope'], ['leverage', 'distance of the X values from the others'], ['studentised residual', 'residual from the model estimated without the point, in standard deviations'], ['winsorising', 'extreme values are replaced by a chosen percentile'], ['maximum likelihood', 'coefficients that make the data most probable']],
      goals: [['Misspecification', '<a href="#rd-spec">Part 1</a>, T2'], ['Heteroskedasticity, serial correlation, multicollinearity', '<a href="#rd-viol">Part 2</a>, T1, P1–P3'], ['Influential data points', '<a href="#rd-inf">Part 3</a>, T3, P4'], ['Dummy variables', '<a href="#rd-qual">Part 4</a>, T5'], ['Logistic regression', '<a href="#rd-qual">Part 4</a>, T4, P5–P6']],
      note: 'First half of the same reading: <a href="#/cfa2q/regression">Multiple Regression</a>. The same in 2026 and in 2027.',
    },
    defs: { VIF: ['Variance inflation factor', 'How many times collinearity multiplies the variance of the slope.'], Rj: ['R² of X_j on the other X’s', ''], BP: ['Breusch–Pagan statistic', ''], Rr: ['R² of the squared residuals on the X’s', ''], n: ['Number of observations', ''], p: ['Probability of the event', ''], DW: ['Durbin–Watson statistic', 'Between 0 and 4; 2 means no serial correlation.'], r: ['Correlation of consecutive residuals', ''], h: ['Leverage', ''], D: ['Cook’s distance', ''], ts: ['Studentised residual', ''], LL: ['Log-likelihood', 'Closer to zero is better.'], b: ['Coefficient', ''], d0: ['Intercept dummy coefficient', 'Shift of the group.'], d1: ['Slope dummy coefficient', 'Difference in slope of the group.'] },
    symbols: [['VIF_j', 'VIF'], ['VIF', 'VIF'], ['BP', 'BP'], ['R^2_{res}', 'Rr'], ['R_j^2', 'Rj'], ['DW', 'DW'], ['LL_R', 'LL'], ['LL_U', 'LL'], ['t^*', 'ts'], ['d_0', 'd0'], ['d_1', 'd1'], [/(?<![A-Za-z\\])b_[0-2]/, 'b']],
    terms: [['robust', 'Valid even if the variance of errors is not constant.'], ['proxy', 'A measurable variable that stands for something not measurable.'], ['Type I', 'We reject a true null hypothesis: false alarm.'], ['Type II', 'We do not reject a false null hypothesis: missed effect.'], ['hostile offer', 'Takeover bid not supported by the management of the target.'], ['percentile', 'Value below which the given percentage of the data lies.'], ['model validation', 'Independent team that checks models before use.']],
  });
})();
