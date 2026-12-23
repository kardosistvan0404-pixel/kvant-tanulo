/* FRM Part II · Market Risk · Regression Hedging and PCA
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const cv = (X, Y) => { const a = mean(X), b = mean(Y); return X.reduce((s, x, i) => s + (x - a) * (Y[i] - b), 0) / (X.length - 1); };
  function vizMin(root) {
    const f = frame(root, 'The best hedge ratio', 'Remaining daily fluctuation as a function of the hedge ratio h (DV01 of the hedge / DV01 of the position).');
    const a = slider(f.ctr, { label: 'Volatility of the corporate yield (bp)', min: 2, max: 10, step: 0.1, value: 5.1, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Volatility of the government yield (bp)', min: 2, max: 10, step: 0.1, value: 5.6, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.99, step: 0.01, value: 0.93, format: n2 }, upd);
    function upd() {
      const g = h => Math.sqrt(a.value ** 2 - 2 * h * r.value * a.value * b.value + h * h * b.value ** 2), h = r.value * a.value / b.value, X = linspace(0, 2, 80);
      draw(f.plot, { height: 200, x: { domain: [0, 2], label: 'Hedge ratio h', format: n1 }, y: { domain: [0, Math.max(g(0), g(2)) * 1.05], label: 'Remaining volatility (bp)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[1, g(1)]], color: MUTED, r: 6 }, { type: 'points', data: [[h, g(h)]], color: C2, r: 7 }], labels: [{ x: 1.03, y: g(1) * 0.8 + 0.1, text: 'DV01-neutral' }] });
      f.out.innerHTML = `<span>Best ratio: <b>${n3(h)}</b></span><span>Remaining: <b>${n2(g(h))} bp</b> (DV01-neutral ${n2(g(1))}, unhedged ${n1(a.value)})</span>`;
      explain(f.calc, [
        ['Minimum of the parabola:', T`h^* = \beta = \rho\,\frac{\sigma_A}{\sigma_B} = ${F(r.value, 2)}\cdot\frac{${F(a.value, 1)}}{${F(b.value, 1)}} = ${F(h, 3)}`],
        ['What remains:', T`\sigma_A\sqrt{1-\rho^2} = ${F(a.value, 1)}\cdot ${F(Math.sqrt(1 - r.value ** 2), 3)} = ${F(g(h), 2)}\text{ bp}`],
        ['A low beta can mean a sluggish yield (good hedge) or a loose relation (bad hedge). Therefore always look at the remaining fluctuation too.', null],
      ]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'Reverse regression', 'The same points, two lines: A on B, and B on A.');
    const r = slider(f.ctr, { label: 'Correlation', min: 0.2, max: 0.99, step: 0.01, value: 0.75, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Volatility of A / volatility of B', min: 0.5, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const R = rng(12), D = Array.from({ length: 300 }, () => { const x = 5 * normal(R), y = q.value * (r.value * x + 5 * Math.sqrt(1 - r.value ** 2) * normal(R)); return [x, y]; }), X = D.map(d => d[0]), Y = D.map(d => d[1]), b1 = cv(X, Y) / cv(X, X), b2 = cv(X, Y) / cv(Y, Y), my = mean(Y) - b1 * mean(X), l2 = x => mean(Y) + (x - mean(X)) / b2, clip = g => linspace(-15, 15, 100).map(x => [x, g(x)]).filter(p => Math.abs(p[1]) <= 20);
      draw(f.plot, { height: 230, x: { domain: [-15, 15], label: 'Yield change B (bp)', format: n0 }, y: { domain: [-20, 20], label: 'Yield change A (bp)', format: n0 }, legend: [{ label: 'A on B', color: C2 }, { label: 'B on A', color: C4 }], series: [{ type: 'points', data: D.filter(d => Math.abs(d[0]) < 15 && Math.abs(d[1]) < 20), color: C1, r: 2.4 }, { type: 'line', data: clip(x => my + b1 * x), color: C2, width: 3 }, { type: 'line', data: clip(l2), color: C4, width: 3 }] });
      f.out.innerHTML = `<span>β (A on B) = <b>${n3(b1)}</b></span><span>β (B on A) = <b>${n3(b2)}</b>, reciprocal ${n3(1 / b2)}</span><span>R² = <b>${p1(b1 * b2)}</b></span>`;
      explain(f.calc, [
        ['The two slopes are not reciprocal:', T`\beta_{A|B}\cdot\beta_{B|A} = ${F(b1, 3)}\cdot ${F(b2, 3)} = ${F(b1 * b2, 3)} = R^2`],
        ['Hedging 100 of A with B requires a hedge of DV01', T`${F(100 * b1, 1)}`],
        ['but hedging B with A, calculated back to 100 of A, a DV01 of', T`${F(100 / b2, 1)}`],
        ['Two different tasks: which side is fixed and which is chosen?', null],
      ]);
    }
    upd();
  }

  function eig3(S) { let A = S.map(r => [...r]), V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (let it = 0; it < 60; it++) { let p = 0, q = 1; for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) if (Math.abs(A[i][j]) > Math.abs(A[p][q])) { p = i; q = j; } if (Math.abs(A[p][q]) < 1e-12) break; const t = 0.5 * Math.atan2(2 * A[p][q], A[p][p] - A[q][q]), c = Math.cos(t), s = Math.sin(t); for (let k = 0; k < 3; k++) { const x = A[k][p], y = A[k][q]; A[k][p] = c * x + s * y; A[k][q] = -s * x + c * y; } for (let k = 0; k < 3; k++) { const x = A[p][k], y = A[q][k]; A[p][k] = c * x + s * y; A[q][k] = -s * x + c * y; } for (let k = 0; k < 3; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = c * x + s * y; V[k][q] = -s * x + c * y; } } return [0, 1, 2].map(i => ({ l: A[i][i], v: V.map(r => r[i]) })).sort((a, b) => b.l - a.l); }
  function vizPc(root) {
    const f = frame(root, 'From the covariance matrix to components', 'Daily changes of the 2, 10 and 30-year rate. The components are calculated live.');
    const s = [['Volatility 2 years (bp)', 6], ['Volatility 10 years (bp)', 6.4], ['Volatility 30 years (bp)', 5.6]].map(([l, v]) => slider(f.ctr, { label: l, min: 1, max: 10, step: 0.2, value: v, format: n1 }, upd));
    const r = slider(f.ctr, { label: 'Correlation of neighbouring rates', min: 0.2, max: 0.98, step: 0.02, value: 0.86, format: n2 }, upd);
    function upd() {
      const c = [[1, r.value, r.value ** 2], [r.value, 1, r.value], [r.value ** 2, r.value, 1]], S = c.map((q, i) => q.map((x, j) => x * s[i].value * s[j].value)), E = eig3(S).map((e, k) => { const g = k === 0 ? Math.sign(e.v[1]) : Math.sign(e.v[2]); return { l: Math.max(0, e.l), v: e.v.map(x => x * (g || 1)) }; }), tot = E.reduce((a, e) => a + e.l, 0), T0 = [2, 10, 30], col = [C1, C2, C4], pts = E.map(e => T0.map((t, i) => [i, e.v[i] * Math.sqrt(e.l)]));
      draw(f.plot, { height: 210, x: { domain: [-0.2, 2.2], label: 'Maturity', format: x => ({ 0: '2 y', 1: '10 y', 2: '30 y' })[Math.round(x * 100) / 100] || '' }, y: { domain: [-7, 11], label: 'Movement of one std (bp)', format: n0 }, legend: ['1: level', '2: slope', '3: curvature'].map((l, i) => ({ label: l, color: col[i] })), series: [{ type: 'hline', value: 0, color: MUTED }, ...pts.flatMap((p, i) => [{ type: 'line', data: p, color: col[i], width: 3 }, { type: 'points', data: p, color: col[i], r: 5 }])] });
      f.out.innerHTML = `<span>Explained: ${E.map((e, i) => `${i + 1}: <b>${p1(e.l / tot)}</b>`).join(', ')}</span>`;
      explain(f.calc, [
        ['Eigenvectors of the covariance matrix:', T`\Sigma e_k = \lambda_ke_k,\qquad \lambda = ${E.map(e => F(e.l, 1)).join(';\\ ')}\ (\text{sum } ${F(tot, 1)})`],
        ['A rate’s variance is the sum of squared movements, e.g. for 2 years:', T`${E.map(e => `${FP(e.v[0] * Math.sqrt(e.l), 2)}^2`).join(' + ')} = ${F(s[0].value ** 2, 1)}`],
        ['Level, slope and curvature are not assumptions, but follow because neighbouring rates are highly correlated.', null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Hedge against two components', 'Received fixed: 100 million 10-year swap. Pay fixed in 5 and 30-year swaps. DV01 per 100: 0.046, 0.085, 0.190.');
    const a = slider(f.ctr, { label: 'Level: 5 / 10 / 30 years move 3.2 / … / 3.7 bp', min: 2.5, max: 4.5, step: 0.1, value: 3.5, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Slope: −1.4 / … / 1.35 bp', min: -1, max: 1, step: 0.05, value: 0.1, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Curvature shock: 10 years moves alone (bp)', min: -3, max: 3, step: 0.25, value: 1, format: s2 }, upd);
    function upd() {
      const D = [0.046, 0.085, 0.19], det = 3.2 * 1.35 + 3.7 * 1.4, w1 = (a.value * 1.35 - 3.7 * b.value) / det, w2 = (3.2 * b.value + 1.4 * a.value) / det, F5 = 100 * D[1] / D[0] * w1, F30 = 100 * D[1] / D[2] * w2, pl = d => -(100e6 * D[1] / 100 * d[1] - F5 * 1e6 * D[0] / 100 * d[0] - F30 * 1e6 * D[2] / 100 * d[2]);
      f.plot.innerHTML = table(['Shock', '5 y', '10 y', '30 y', 'Result, hedged', 'Unhedged'], [['Level, one std', '+3.2', s1(a.value), '+3.7', s0(pl([3.2, a.value, 3.7])), s0(-85000 * a.value)], ['Slope, one std', '−1.4', s2(b.value), '+1.35', s0(pl([-1.4, b.value, 1.35])), s0(-85000 * b.value)], ['Only the 10-year rate', '0', s2(x.value), '0', s0(pl([0, x.value, 0])), s0(-85000 * x.value)]], [2]);
      f.out.innerHTML = `<span>5 years: <b>${n1(F5)} million</b> (${p1(w1)} of the DV01)</span><span>30 years: <b>${n1(F30)} million</b> (${p1(w2)})</span>`;
      explain(f.calc, [
        ['Two components, two equations:', T`\begin{aligned}3.2\,h_5 + 3.7\,h_{30} &= ${F(a.value, 1)}\\ -1.4\,h_5 + 1.35\,h_{30} &= ${F(b.value, 2)}\end{aligned}`],
        ['The third component is not hedged: a movement of the 10-year rate alone affects the position fully. This remaining position is a “butterfly”: many traders hold exactly this deliberately.', null],
      ]);
    }
    upd();
  }

  function vizStab(root) {
    const f = frame(root, 'Is the relation stable?', 'Rolling estimate of beta over 60 days; in the middle a crisis sets in, in which the spread detaches itself.');
    let sd = 3; button(f, 'New sample', () => { sd++; upd(); });
    const w = slider(f.ctr, { label: 'Window (days)', min: 20, max: 200, step: 10, value: 60, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Beta in the crisis', min: -0.5, max: 1.2, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const R = rng(sd * 5), X = [], Y = []; for (let i = 0; i < 600; i++) { const z = i >= 300 && i < 420, x = (z ? 8 : 5) * normal(R); X.push(x); Y.push((z ? c.value : 0.9) * x + (z ? 6 : 2) * normal(R)); } const B = [], RR = []; for (let i = w.value; i <= 600; i++) { const a = X.slice(i - w.value, i), b = Y.slice(i - w.value, i), k = cv(a, b); B.push([i, k / cv(a, a)]); RR.push([i, k * k / cv(a, a) / cv(b, b)]); }
      const all = B.map(q => q[1]);
      draw(f.plot, { height: 200, x: { domain: [0, 600], label: 'Day', format: n0 }, y: { domain: [Math.min(-0.2, ...all) - 0.05, Math.max(1.3, ...all) + 0.05], label: 'Beta, R²', format: n1 }, legend: [{ label: 'beta', color: C1 }, { label: 'R²', color: C2 }], series: [{ type: 'vline', value: 300, color: MUTED }, { type: 'vline', value: 420, color: MUTED }, { type: 'line', data: B, color: C1, width: 3 }, { type: 'line', data: RR, color: C2, width: 2 }] });
      const k = cv(X, Y) / cv(X, X); f.out.innerHTML = `<span>Beta over all days: <b>${n2(k)}</b></span><span>Smallest / largest rolling beta: <b>${(Math.min(...all) < 0 ? '−' : '') + n2(Math.abs(Math.min(...all)))}</b> / <b>${n2(Math.max(...all))}</b></span>`;
      explain(f.calc, [
        ['A short window follows changes quickly but fluctuates even in calm periods; a long one is calm and late.', null],
        ['In a crisis corporate yields rise while government yields fall: beta may even become negative, and the hedge increases the loss.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/reghedge4', level: 'F2',
    kicker: 'FRM Part II · Market Risk · New reading',
    title: 'Regression Hedging and PCA',
    lead: 'You buy a corporate bond and want to remove the interest rate risk with government bonds. How many do you sell? DV01 claims to know the answer; the data often say something else. This newer version of the topic adds three questions: in which direction does one regress, how do the principal components arise, and how long can one trust them?',
    tex: T`h^* = \htmlClass{c-beta}{\rho\,\frac{\sigma_A}{\sigma_B}},\qquad \sigma_{\min} = \sigma_A\sqrt{1-\htmlClass{c-prem}{\rho^2}}`,
    legend: [['c-beta', 'regression slope = best hedge ratio'], ['c-prem', 'R²: share of the variance removed']],
    story: [
      ['r4-reg', '<path d="M12 12 C34 60 72 60 108 14" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="56" cy="47" r="7" fill="var(--hero-accent)"/>', 'Regression hedge', 'The lowest point'],
      ['r4-rev', '<path d="M14 48 L106 24" stroke="var(--hero-accent)" stroke-width="5"/><path d="M38 58 L82 8" stroke="currentColor" stroke-width="5"/>', 'Reverse regression', 'Two lines, one cloud'],
      ['r4-pca', '<ellipse cx="60" cy="32" rx="48" ry="16" transform="rotate(-20 60 32)" fill="none" stroke="currentColor" stroke-width="4"/><path d="M18 47 L102 17" stroke="var(--hero-accent)" stroke-width="5"/><path d="M54 17 L66 47" stroke="currentColor" stroke-width="4"/>', 'Principal components', 'The axes of the cloud'],
      ['r4-stab', '<path d="M10 24 C30 20 44 26 58 24 C66 24 68 52 80 50 C92 48 96 26 110 24" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 58 H110" stroke="currentColor" stroke-width="4"/>', 'Stability', 'Until it breaks'],
    ],
    secs: [
      ['r4-theory', '0. Theory', 'Listen to the data, but with care', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>DV01</b><p>Value change per basis point.</p></div>
<div><b>Hedge ratio h</b><p>DV01 of the hedge relative to that of the position.</p></div>
<div><b>Risk weight</b><p>Share of DV01 allotted to one of several hedging instruments.</p></div>
<div><b>Reverse regression</b><p>Dependent and explanatory variables exchanged.</p></div>
<div><b>Covariance matrix</b><p>Variances and joint fluctuations of all rates.</p></div>
<div><b>Eigenvector, eigenvalue</b><p>Direction of a component and its variance.</p></div>
<div><b>Butterfly</b><p>Position in a middle maturity against a shorter and a longer one.</p></div>
<div><b>Rolling window</b><p>Estimate from the respective last n days.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Francis Galton noticed in 1886 that both the sons of tall fathers and the fathers of tall sons are closer to the average: regression has two directions. Karl Pearson found principal components in 1901, and Robert Litterman and José Scheinkman applied them to bond returns in 1991 at Goldman Sachs. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a minimum, not a law</h3>
<p>The hedge ratio follows from minimising the variance. The DV01 hedge is the special case h = 1 and can never be better in the sample. Out of sample, however, there is no guarantee.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The past relationship continues.</b> It breaks exactly in a crisis.</p>
<p><b>2. One side is fixed.</b> The regression minimises the error for a given position; exchange of roles is another problem.</p>
<p><b>3. Components are statistical.</b> Names such as level and slope are interpretations. When short rates are stuck at zero, components look different.</p>
</div>
<p>Introduction with DV01, two-variable hedge and levels against changes: <a href="#/frm2mr/reghedge">Empirical hedging</a>.</p>`],
      ['r4-reg', '1. Regression hedge', 'The lowest point', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Face amount of the hedge</span>$$F_B = -F_A\cdot\frac{DV01_A}{DV01_B}\cdot\hat\beta$$</div></div>
<viz vizMin>`],
      ['r4-rev', '2. Reverse regression', 'Two lines, one cloud', T`
<viz vizRev>`],
      ['r4-pca', '3. Principal components', 'The axes of the cloud', T`
<viz vizPc>
<viz vizHedge>
<table class="t"><thead><tr><th>Component of the US swap curve (as reported for the 4th edition)</th><th>Explained</th><th>Shape</th></tr></thead><tbody>
<tr><td>Level</td><td>91.3%</td><td>all rates in the same direction</td></tr>
<tr><td>Slope</td><td>7.8%</td><td>short and long end opposite</td></tr>
<tr><td>Short rate</td><td>0.8%</td><td>mainly the short end</td></tr>
</tbody></table>`],
      ['r4-stab', '4. Stability', 'Until it breaks', T`
<viz vizStab>`],
      ['r4-prac', 'In practice', 'Hedging a corporate bond inventory', T`
<ol class="steps">
<li><b>Record the position</b><span class="who">trader</span><p>50 million, DV01 0.150 per 100.</p></li>
<li><b>Choose the hedge</b><span class="who">trader</span><p>Ten-year government bond, DV01 0.180.</p></li>
<li><b>Regress</b><span class="who">quant</span><p>β = 0.88, σ = 2.2 bp.</p></li>
<li><b>Sell</b><span class="who">trader</span><p>36.7 instead of 41.7 million.</p></li>
<li><b>Quantify the rest</b><span class="who">risk manager</span><p>165,000 a day: spread risk.</p></li>
<li><b>Hedge the spread?</b><span class="who">trader</span><p>CDS index for the remainder.</p></li>
<li><b>Watch rolling beta</b><span class="who">system</span><p>Alarm if it leaves 0.6 to 1.1.</p></li>
<li><b>Stress</b><span class="who">risk manager</span><p>Beta of −0.2: loss 4 million.</p></li>
</ol>`],
    ],
    viz: { vizMin, vizRev, vizPc, vizHedge, vizStab },
    qa: [
      ['Show that the regression coefficient is the ratio with minimum variance.', 'The hedged result in basis points is the change in A minus h times the change in B. Its variance is σ_A² − 2hρσ_Aσ_B + h²σ_B². Setting the derivative with respect to h to zero gives h = ρσ_A/σ_B, the least squares slope. The remaining standard deviation is σ_A√(1 − ρ²).', ['variance as parabola', 'h* = ρσ_A/σ_B', 'residual √(1 − ρ²)']],
      ['Why is the slope of the reverse regression not the reciprocal?', 'Each regression minimises the errors of its own dependent variable. The slopes are ρσ_A/σ_B and ρσ_B/σ_A; their product is ρ², that is R², and not 1. Only with perfect correlation are they reciprocal. In hedging, one direction applies if the size of A is fixed, the other if that of B is.', ['different errors', 'product = R²', 'which side is fixed']],
      ['How do principal components arise?', 'They are the eigenvectors of the covariance matrix of rate changes: directions in the cloud of points that are at right angles and uncorrelated. The first explains the greatest share of the variance, the next the greatest share of the remainder. The eigenvalue divided by the sum of eigenvalues is the explained share.', ['eigenvectors', 'uncorrelated', 'eigenvalue share']],
      ['When do you choose PCA and when a regression?', 'A regression is best for one specific position with a given hedging instrument. PCA describes the entire curve with a few common factors, so hedges of many positions are consistent with each other and can be aggregated. Both rely on relations in the past.', ['one position', 'whole book', 'both past-based']],
      ['What dangers does an empirically determined hedge involve?', 'The relation may change with the economic situation, especially in crises, when spreads widen and government yields fall. Beta depends on the window chosen. A good fit in the sample says nothing about the future. Therefore one observes rolling estimates, tests out of sample and examines stress scenarios in which the relation breaks down.', ['regime change', 'window', 'stress test']],
    ],
    probs: [
      ['Beta and residual (3 points)', 'σ_A = 5.1 bp, σ_B = 5.6 bp, ρ = 0.93. β? Residual with the regression and the DV01 hedge? Reverse slope?', [
        ['β', T`$$0.93\cdot 5.1/5.6 = 0.847$$`],
        ['Regression', T`$$5.1\sqrt{1 - 0.8649} = 1.87\ \text{bp}$$`],
        ['DV01', T`$$\sqrt{5.1^2 - 2\cdot 26.56 + 5.6^2} = 2.07\ \text{bp}$$`],
        ['Reverse', T`$$0.93\cdot 5.6/5.1 = 1.021;\quad 0.847\cdot 1.021 = 0.865 = R^2$$`]]],
      ['Hedge amount (3 points)', '50 million corporate bond, DV01 0.150; government bond DV01 0.180; β = 0.88, σ = 2.2 bp. DV01 and regression hedge, daily residual risk?', [
        ['DV01', T`$$50\cdot\tfrac{0.150}{0.180} = 41.7$$`],
        ['Regression', T`$$41.7\cdot 0.88 = 36.7$$`],
        ['Residual', T`$$75{,}000\cdot 2.2 = 165{,}000$$`]]],
      ['Two rates (4 points)', 'Covariance matrix in bp²: variances 36 and 49, covariance 30. Eigenvalues? Share of the first?', [
        ['Equation', T`$$\lambda^2 - 85\lambda + 864 = 0$$`],
        ['Solutions', T`$$\lambda = \frac{85 \pm \sqrt{3769}}{2} = 73.2;\ 11.8$$`],
        ['Share', T`$$73.2/85 = 86.1\%$$`]]],
      ['Hedge with two components (4 points)', '10-year swap 100, DV01 0.085. 5 and 30 years: 0.046, 0.190. Level 3.2 / 3.5 / 3.7; slope −1.4 / 0.1 / 1.35. Risk weights and amounts?', [
        ['Weights', T`$$h_5 = \frac{3.5\cdot 1.35 - 3.7\cdot 0.1}{9.5} = 45.8\%;\quad h_{30} = \frac{0.32 + 4.9}{9.5} = 54.9\%$$`],
        ['Amounts', T`$$100\cdot\tfrac{0.085}{0.046}\cdot 0.458 = 84.7;\quad 100\cdot\tfrac{0.085}{0.190}\cdot 0.549 = 24.6$$`]]],
      ['Broken relation (2 points)', 'Position of problem 2 with the regression hedge. In a crisis the corporate yield rises by 40 bp and the government yield falls by 25 bp. Result?', [
        ['Bond', T`$$-75{,}000\cdot 40 = -3.0\ \text{million}$$`],
        ['Hedge', T`$$-66{,}000\cdot 25 = -1.65\ \text{million}$$`],
        ['Together', T`$$-4.65\ \text{million}:\ \text{the hedge added a loss}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Trader Rasmussen holds 80 million of a 15-year swap (receives fixed, DV01 0.115 per 100) and hedges with 10-year swaps (DV01 0.083). Regression of changes of the 15-year on the 10-year rate: β = 0.94, R² = 0.96, σ = 1.1 bp. An assistant regresses the other way round and obtains 1.02, and proposes to use 1/1.02. In a PCA the first component explains 91%.</p>',
    mcq: [
      ['Case: the regression hedge amounts to:', ['104.2 million', '110.8 million', '75.2 million', '117.9 million'], 0, '80 · 0.115/0.083 · 0.94. Without beta: 110.8.'],
      ['Case: the daily remaining risk is about:', ['101,000', '92,000', '1.1 million', '8,800'], 0, '80 million · 0.115/100 = 92,000 per bp, times 1.1.'],
      ['Case: the assistant’s proposal (1/1.02 = 0.98) is:', ['not optimal, because the 15-year position is given', 'better', 'identical', 'better if R² falls'], 0, 'The reciprocal of the reverse slope is always at least as large as the direct slope, here 0.98 instead of 0.94, and answers a different question.'],
      ['Case: the reported slopes agree with R², since:', ['0.94 · 1.02 = 0.96', '0.94 / 1.02 = 0.92', '1.02 − 0.94 = 0.08', '0.94 + 1.02 = 1.96'], 0, 'The product of the two slopes is always R².'],
      ['The remaining volatility of a regression hedge is, with ρ = 0.8:', ['60% of the unhedged one', '20%', '36%', '80%'], 0, '√(1 − 0.64) = 0.6. In terms of variance 36% remains.'],
      ['A DV01-neutral hedge in the sample can compared with the regression hedge:', ['never have a smaller variance', 'always be better', 'be better if R² is low', 'be equal only if ρ = 0'], 0, 'It is the special case h = 1 of the same parabola.'],
      ['The eigenvalue of a principal component is:', ['its variance', 'its price', 'its maturity', 'its correlation with the level'], 0, 'Divided by the sum of all eigenvalues it gives the explained share.'],
      ['Principal components are among themselves:', ['uncorrelated', 'perfectly correlated', 'equal in size', 'normally distributed by definition'], 0, 'That is their purpose: fluctuations can be considered separately.'],
      ['After hedging against level and slope, a 10-year position remains exposed to:', ['curvature', 'the level', 'parallel shifts', 'nothing'], 0, 'If the 10-year rate moves in isolation, the 5 and 30-year hedges do not help.'],
      ['A low beta combined with a high R² means:', ['the yield reacts less but reliably', 'the hedge is worthless', 'the relation is random', 'the DV01 hedge is ideal'], 0, 'With a low R² the same beta would be a sign of a poor hedge.'],
      ['Shorter estimation windows for beta lead to:', ['quicker adjustment and more noise', 'more precise estimates', 'constant hedges', 'a higher R² in every case'], 0, 'It is a compromise between up-to-dateness and sampling error.'],
      ['In a flight to safety, corporate and government yields typically:', ['move in opposite directions, and the hedge increases the loss', 'move in parallel', 'remain unchanged', 'both fall equally'], 0, 'Spreads widen, government yields fall: the sold government bonds rise in price.'],
    ],
    sum: {
      formulas: [['best ratio', T`$\rho\sigma_A/\sigma_B$`, '= β'], ['residual', T`$\sigma_A\sqrt{1-\rho^2}$`, ''], ['two directions', T`$\beta\cdot\beta_{rev}=R^2$`, ''], ['PCA', T`$\Sigma e_k=\lambda_ke_k$`, 'share λ/Σλ']],
      mistakes: [['1/reverse slope as hedge ratio.', 'Regress the fixed side on the hedge.'], ['Low beta = bad hedge.', 'Look at R².'], ['Sum of risk weights must be 100%.', 'It need not be.'], ['Components are laws.', 'Statistics of the sample.']],
      terms: [['risk weight', 'DV01 share of an instrument'], ['orthogonal', 'at right angles, uncorrelated'], ['CDS index', 'basket of default insurance'], ['regime', 'phase with stable relations'], ['received fixed', 'side of a swap that gains when rates fall']],
      goals: [['Regression hedge', '<a href="#r4-reg">Part 1</a>, T1, P1, P2'], ['Reverse regression', '<a href="#r4-rev">Part 2</a>, T2, P1'], ['PCA and hedge', '<a href="#r4-pca">Part 3</a>, T3, T4, P3, P4'], ['Stability', '<a href="#r4-stab">Part 4</a>, T5, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2mr/pit">Beyond Exceedance-Based Backtesting</a>. Next: <a href="#/frm2mr/arbtrees">Arbitrage Pricing With Term Structure Models</a>.',
    },
    defs: { h: ['Best hedge ratio', 'DV01 of the hedge per DV01 of the position.'], r: ['Correlation of yield changes', ''], sA: ['Volatility of the yield to be hedged', 'In bp a day.'], sB: ['Volatility of the hedging yield', ''], sm: ['Smallest remaining fluctuation', ''], b: ['Regression slope', ''], S: ['Covariance matrix of rate changes', ''], e: ['Eigenvector: shape of component k', ''], l: ['Eigenvalue: variance of component k', ''], FA: ['Face amount of the position', ''], FB: ['Face amount of the hedge', ''] },
    symbols: [['h^*', 'h'], [T`\rho`, 'r'], [T`\sigma_A`, 'sA'], [T`\sigma_B`, 'sB'], [T`\sigma_{\min}`, 'sm'], [T`\hat\beta`, 'b'], [T`\beta`, 'b'], [T`\Sigma`, 'S'], ['e_k', 'e'], [T`\lambda_k`, 'l'], ['F_A', 'FA'], ['F_B', 'FB']],
    terms: [['out of sample', 'In a period not used for the estimate.'], ['spread', 'Yield difference to government bonds.'], ['swaps', 'Exchange of fixed for floating interest.']],
  });
})();
