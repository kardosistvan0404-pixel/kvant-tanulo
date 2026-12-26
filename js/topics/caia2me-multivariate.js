/* CAIA Level II · Methods for Alternatives · Multivariate Empirical Methods and Performance Persistence (chapter 23)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, mols, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2);
  const corr = (a, b) => { const x = mean(a), y = mean(b); let u = 0, v = 0, w = 0; a.forEach((q, i) => { u += (q - x) * (b[i] - y); v += (q - x) ** 2; w += (b[i] - y) ** 2; }); return v * w > 0 ? u / Math.sqrt(v * w) : 0; };

  function eig(A) { // Jacobi
    const n = A.length, V = A.map((_, i) => A.map((_, j) => +(i === j))); A = A.map(r => r.slice());
    for (let s = 0; s < 60; s++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-14) continue; const t = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(t), z = Math.sin(t); for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - z * b; A[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - z * b; A[q][k] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - z * b; V[k][q] = z * a + c * b; } }
    return A.map((r, i) => ({ l: r[i], v: V.map(x => x[i]) })).sort((a, b) => b.l - a.l);
  }

  function vizPca(root) {
    const f = frame(root, 'Principal components of an interest rate curve', 'Six maturities; standardised changes. Correlation falls with distance between maturities.');
    const r = slider(f.ctr, { label: 'Correlation of neighbouring maturities', min: 0, max: 0.99, step: 0.01, value: 0.88, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Show loadings of component', min: 1, max: 4, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const n = 6, A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => r.value ** Math.abs(i - j) || +(i === j))), E = eig(A), S = 6; let c = 0; const sg = E.map(e => { const s = e.v[n - 1] < 0 ? -1 : 1; return e.v.map(x => x * s); }), L = sg[k.value - 1];
      draw(f.plot, { height: 190, x: { domain: [1, 6], label: 'Maturity (short to long)', format: n0 }, y: { domain: [-1.05, 1.05], label: 'Loading', format: n1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: L.map((y, i) => [i + 1, y]), color: [C1, C2, C3, C4][k.value - 1], width: 3 }, { type: 'points', data: L.map((y, i) => [i + 1, y]), color: [C1, C2, C3, C4][k.value - 1], r: 5 }] });
      f.out.innerHTML = E.slice(0, 4).map((e, i) => { c += e.l; return `<span>${i + 1}: <b>${p0(e.l / S)}</b> (total ${p0(c / S)})</span>`; }).join('');
      explain(f.calc, [
        ['Share explained by the component shown:', T`\frac{\lambda_{${k.value}}}{\sum\lambda} = \frac{${F(E[k.value - 1].l, 2)}}{6} = ${P(E[k.value - 1].l / S, 1)}`],
        ['First component: all maturities in the same direction (level). Second: short against long (slope). Third: middle against ends (curvature). The method does not know these names. The researcher has to interpret the loadings.', null],
      ]);
    }
    upd();
  }

  const F_ = (() => { const R = rng(2024), m = [], v = [], s = [], e = []; for (let i = 0; i < 72; i++) { m.push(0.006 + 0.042 * normal(R)); v.push(0.003 + 0.028 * normal(R)); s.push(0.002 + 0.03 * normal(R)); e.push(normal(R)); } const c = (a, t) => { const x = mean(a); return a.map(q => q - x + t); }; return { m: c(m, 0.006), v: c(v, 0.004), s: c(s, 0.003), e: c(e, 0) }; })();

  function vizReg(root) {
    const f = frame(root, 'Alpha shrinks as factors are added', '72 simulated months of a fund: true exposure to market, value and size, and a true alpha.');
    const a = slider(f.ctr, { label: 'True alpha a month', min: -0.005, max: 0.008, step: 0.0005, value: 0, format: h2 }, upd);
    const b = slider(f.ctr, { label: 'True exposure to value', min: -1, max: 1.5, step: 0.1, value: 0.8, format: s1 }, upd);
    const c = slider(f.ctr, { label: 'True exposure to size', min: -1, max: 1.5, step: 0.1, value: 0.7, format: s1 }, upd);
    const n = slider(f.ctr, { label: 'Specific risk a month', min: 0.002, max: 0.04, step: 0.002, value: 0.012, format: p1 }, upd);
    function upd() {
      const y = F_.m.map((x, i) => a.value + 0.6 * x + b.value * F_.v[i] + c.value * F_.s[i] + n.value * F_.e[i]), M = [mols(F_.m.map(x => [x]), y), mols(F_.m.map((x, i) => [x, F_.v[i]]), y), mols(F_.m.map((x, i) => [x, F_.v[i], F_.s[i]]), y)];
      f.plot.innerHTML = table(['Model', 'Alpha a month', 't-statistic', 'Market', 'Value', 'Size', 'R²'], M.map((q, i) => [['market', '+ value', '+ size'][i], h2(q.b[0]), n1(q.t[0]), n2(q.b[1]), i > 0 ? n2(q.b[2]) : '–', i > 1 ? n2(q.b[3]) : '–', p0(q.r2)]), [2]);
      f.out.innerHTML = `<span>Alpha with one factor: <b>${h2(M[0].b[0])}</b></span><span>With three: <b>${h2(M[2].b[0])}</b> (true: ${h2(a.value)})</span>`;
      explain(f.calc, [
        ['Difference = average return of omitted factors:', T`${P(M[0].b[0], 2)} \rightarrow ${P(M[2].b[0], 2)}`],
        ['The one-factor model calls “skill” what is a premium for value and small companies. R² rises, alpha moves towards its true value. A factor missing from the model always ends up in alpha.', null],
      ]);
    }
    upd();
  }

  function vizCol(root) {
    const f = frame(root, 'Multicollinearity', 'Fund depends equally (0.5 each) on US and foreign shares, which move together. 60 months, repeated with 200 samples.');
    const r = slider(f.ctr, { label: 'Correlation of the two indices', min: 0, max: 0.98, step: 0.02, value: 0.94, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Specific risk a month', min: 0.005, max: 0.04, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const R = rng(12), D = [], E = []; let sig = 0; for (let q = 0; q < 200; q++) { const x = [], y = [], X2 = []; for (let i = 0; i < 60; i++) { const a = 0.04 * normal(R), b = r.value * a + Math.sqrt(1 - r.value ** 2) * 0.04 * normal(R); x.push([a, b]); X2.push([a, b - a]); y.push(0.5 * a + 0.5 * b + s.value * normal(R)); } const m = mols(x, y), z = mols(X2, y); D.push([m.b[1], m.b[2]]); E.push(z.b[1]); if (Math.abs(m.t[1]) > 2 && Math.abs(m.t[2]) > 2) sig++; }
      const L = Math.max(1.2, ...D.flat().map(x => Math.abs(x - 0.5) + 0.5));
      draw(f.plot, { height: 210, x: { domain: [1 - L, L], label: 'Estimated beta: US shares', format: n1 }, y: { domain: [1 - L, L], label: 'Foreign', format: n1 }, series: [{ type: 'points', data: D, color: C1, r: 3 }, { type: 'points', data: [[0.5, 0.5]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Dispersion of a single beta: <b>±${n2(sdev(D.map(d => d[0])))}</b></span><span>of their sum: <b>±${n2(sdev(D.map(d => d[0] + d[1])))}</b></span><span>Both significant in <b>${p0(sig / 200)}</b> of samples</span>`;
      explain(f.calc, [
        ['Inflation of the standard error:', T`\frac{1}{\sqrt{1 - \rho^2}} = \frac{1}{\sqrt{1 - ${F(r.value, 2)}^2}} = ${F(1 / Math.sqrt(1 - r.value ** 2), 1)}`],
        ['The regression knows the sum quite well but not the division. Remedy: use US shares and the <i>difference</i> foreign − US as variables. The first coefficient is then the total exposure, with a dispersion of only:', T`\pm ${F(sdev(E), 2)}`],
      ]);
    }
    upd();
  }

  function vizPac(root) {
    const f = frame(root, 'Autocorrelation and partial autocorrelation', 'Appraisal-based returns: today depends directly on the past one or two quarters.');
    const a = slider(f.ctr, { label: 'Direct influence of the last quarter', min: -0.5, max: 0.7, step: 0.05, value: 0.5, format: s2 }, upd);
    const b = slider(f.ctr, { label: 'Direct influence of the quarter before', min: -0.25, max: 0.25, step: 0.05, value: 0, format: s2 }, upd);
    function upd() {
      const r = [1, a.value / (1 - b.value)]; for (let k = 2; k <= 6; k++) r.push(a.value * r[k - 1] + b.value * r[k - 2]); const pa = [r[1], b.value, 0, 0, 0, 0], q = x => 50 + x * 45;
      f.plot.innerHTML = table(['Lag', 'Autocorrelation', 'Partial autocorrelation'], [1, 2, 3, 4, 5, 6].map((k, i) => [String(k), n2(r[k]), n2(pa[i])]), [1]);
      f.out.innerHTML = `<span>Lag 2: correlation <b>${n2(r[2])}</b>, of which direct <b>${n2(b.value)}</b></span>`;
      explain(f.calc, [
        ['Autocorrelation at lag 2:', T`${F(a.value, 2)}\cdot ${F(r[1], 2)} + ${b.value < 0 ? `(${F(b.value, 2)})` : F(b.value, 2)} = ${F(r[2], 2)}`],
        ['A chain: yesterday influences today, and the day before influenced yesterday. The simple correlation at lag 2 contains this indirect path; the partial one (coefficient in a multiple regression on all lags) only the direct influence.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Can the manager time the market?', '96 simulated months. Two tests: different beta up and down, and a squared term.');
    const d = slider(f.ctr, { label: 'Beta in falling months', min: -1, max: 1.5, step: 0.05, value: 0.3, format: s2 }, upd);
    const u = slider(f.ctr, { label: 'Beta in rising months', min: -1, max: 1.5, step: 0.05, value: 0.9, format: s2 }, upd);
    const s = slider(f.ctr, { label: 'Specific risk a month', min: 0.002, max: 0.04, step: 0.002, value: 0.012, format: p1 }, upd);
    function upd() {
      const R = rng(66), m = Array.from({ length: 96 }, () => 0.005 + 0.045 * normal(R)), y = m.map(x => (x > 0 ? u.value : d.value) * x + s.value * normal(R)), D = mols(m.map(x => [x, x > 0 ? x : 0]), y), Q = mols(m.map(x => [x, x * x]), y), one = mols(m.map(x => [x]), y), X = linspace(-0.13, 0.13, 40), mxy = Math.max(...y.map(Math.abs), 0.05);
      draw(f.plot, { height: 210, x: { domain: [-0.13, 0.13], label: 'Market', format: h0 }, y: { domain: [-mxy, mxy], label: 'Fund', format: h0 }, legend: [{ label: 'up / down beta', color: C1 }, { label: 'one beta', color: MUTED }], series: [{ type: 'points', data: m.map((x, i) => [x, y[i]]).filter(q => Math.abs(q[0]) <= 0.13), color: C4, r: 3 }, { type: 'line', data: X.map(x => [x, Math.max(-mxy, Math.min(mxy, one.b[0] + one.b[1] * x))]), color: MUTED, width: 2, dash: true }, { type: 'line', data: X.map(x => [x, Math.max(-mxy, Math.min(mxy, D.b[0] + D.b[1] * x + D.b[2] * Math.max(0, x)))]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Down beta <b>${n2(D.b[1])}</b>, difference <b>${s2(D.b[2])}</b> (t = ${n1(D.t[2])})</span><span>Squared term: <b>${s1(Q.b[2])}</b> (t = ${n1(Q.t[2])})</span><span>${D.t[2] > 2 ? 'Timing ability' : D.t[2] < -2 ? 'The opposite: like a sold option' : 'Not proven'}</span>`;
      explain(f.calc, [
        ['Dummy model:', T`\beta_{up} = ${F(D.b[1], 2)} ${D.b[2] < 0 ? '-' : '+'} ${F(Math.abs(D.b[2]), 2)} = ${F(D.b[1] + D.b[2], 2)}`],
        ['A V- or U-shaped relation is one of a purchased straddle: a good timer or trend follower. The inverse shape (−1 up, +1 down, or simply lower beta up than down) is typical of merger arbitrage: small gains, large losses. A simple regression with one beta sees neither.', null],
      ]);
    }
    upd();
  }

  function vizRoll(root) {
    const f = frame(root, 'Rolling window', 'A fund changes its beta in the middle of ten years. What does the regression see, and when?');
    const w = slider(f.ctr, { label: 'Length of the window (months)', min: 6, max: 60, step: 3, value: 24, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Beta before', min: -0.5, max: 1.5, step: 0.1, value: 0.2, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Beta after', min: -0.5, max: 1.5, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const R = rng(31), m = [], y = []; for (let i = 0; i < 120; i++) { const x = 0.005 + 0.045 * normal(R); m.push(x); y.push((i < 60 ? a.value : b.value) * x + 0.015 * normal(R)); } const D = []; for (let t = w.value; t <= 120; t++) D.push([t, mols(m.slice(t - w.value, t).map(x => [x]), y.slice(t - w.value, t)).b[1]]); const all = D.map(d => d[1]).concat(a.value, b.value), mid = (a.value + b.value) / 2, hit = Math.abs(b.value - a.value) > 0.15 ? D.find(d => d[0] > 60 && (b.value > a.value ? d[1] > mid : d[1] < mid)) : null;
      draw(f.plot, { height: 190, x: { domain: [0, 120], label: 'Month', format: n0 }, y: { domain: [Math.min(...all) - 0.1, Math.max(...all) + 0.1], label: 'Beta', format: n1 }, series: [{ type: 'line', data: [[0, a.value], [60, a.value], [60, b.value], [120, b.value]], color: MUTED, width: 2, dash: true }, { type: 'line', data: D, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Windows: <b>${120 - w.value + 1}</b>, independent: <b>${Math.floor(120 / w.value)}</b></span>${hit ? `<span>Half of the change visible after <b>${hit[0] - 60}</b> months</span>` : ''}`;
      explain(f.calc, [
        ['Number of windows:', T`120 - ${w.value} + 1 = ${120 - w.value + 1}`],
        ['Short windows react quickly but fluctuate; long ones are calm and late. A sudden jump of the line may also be caused by an old extreme month leaving the window.', null],
      ]);
    }
    upd();
  }

  function vizPers(root) {
    const f = frame(root, 'Does good performance persist?', '300 funds, two periods of three years. Part of the return is skill, part luck, part risk.');
    const k = slider(f.ctr, { label: 'Dispersion of skill (a year)', min: 0, max: 0.06, step: 0.005, value: 0.01, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Dispersion of luck (three-year average)', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Dispersion of betas', min: 0, max: 0.8, step: 0.05, value: 0.4, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Market in both periods', min: -0.1, max: 0.2, step: 0.01, value: 0.1, format: h0 }, upd);
    function upd() {
      const R = rng(808), A = [], B = [], a = [], c = []; for (let i = 0; i < 300; i++) { const s = k.value * normal(R), be = 0.6 + b.value * normal(R), x = s + l.value * normal(R), y = s + l.value * normal(R); a.push(x); c.push(y); A.push(x + be * m.value); B.push(y + be * m.value); } const r1 = corr(A, B), r2 = corr(a, c), mx = Math.max(...A.concat(B).map(Math.abs)), so = [...A].sort((x, y) => y - x)[74]; let st = 0; const mB = [...B].sort((x, y) => y - x)[74]; A.forEach((x, i) => { if (x >= so && B[i] >= mB) st++; });
      draw(f.plot, { height: 210, x: { domain: [-mx, mx], label: 'Return in period 1', format: h0 }, y: { domain: [-mx, mx], label: 'Period 2', format: h0 }, series: [{ type: 'points', data: A.map((x, i) => [x, B[i]]), color: C1, r: 3 }] });
      f.out.innerHTML = `<span>Correlation of raw returns: <b>${n2(r1)}</b></span><span>Risk-adjusted: <b>${n2(r2)}</b></span><span>Top quarter stays in the top quarter: <b>${p0(st / 75)}</b> (by chance 25%)</span>`;
      explain(f.calc, [
        ['Expected correlation of adjusted returns:', T`\frac{${F(k.value, 3)}^2}{${F(k.value, 3)}^2 + ${F(l.value, 3)}^2} = ${F(k.value ** 2 / (k.value ** 2 + l.value ** 2), 2)}`],
        ['High betas earn more in both periods: that looks like persistence, but is only risk. Whoever corrects for it with the wrong model tests two hypotheses at once: that the model is right, and that there is skill.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2me/multivariate', level: 'C2',
    kicker: 'CAIA Level II · Methods for Alternatives · Chapter 23',
    title: 'Multivariate Empirical Methods and Performance Persistence',
    lead: 'A hedge fund shows 1% a month. Skill? Or small companies, value, sold options? We have only the returns, and must find out what is behind them. The tools: principal components, regressions with several factors, betas that may change, and the old question whether winners stay winners.',
    tex: T`R_i - R_f = \htmlClass{c-prem}{\alpha} + \htmlClass{c-beta}{\sum_k \beta_k F_k} + e`,
    legend: [['c-prem', 'unexplained: skill or a forgotten factor'], ['c-beta', 'explained by factors']],
    story: [
      ['mu-pca', '<ellipse cx="60" cy="32" rx="48" ry="13" transform="rotate(-22 60 32)" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 50 L104 14" stroke="var(--hero-accent)" stroke-width="5"/><path d="M52 14 L68 50" stroke="currentColor" stroke-width="3"/>', 'Principal components', 'Factors from data'],
      ['mu-reg', '<path d="M12 54 L108 10" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="30" cy="38" r="4" fill="currentColor"/><circle cx="46" cy="44" r="4" fill="currentColor"/><circle cx="60" cy="26" r="4" fill="currentColor"/><circle cx="78" cy="30" r="4" fill="currentColor"/><circle cx="92" cy="12" r="4" fill="currentColor"/>', 'Multifactor regression', 'And its traps'],
      ['mu-dyn', '<path d="M10 12 L60 50 L110 12" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 50 H110" stroke="currentColor" stroke-width="2.5"/>', 'Changing exposures', 'Up beta, down beta'],
      ['mu-per', '<rect x="14" y="30" width="18" height="26" fill="currentColor"/><rect x="38" y="14" width="18" height="42" fill="var(--hero-accent)"/><path d="M62 30 H78 M72 24 L80 30 L72 36" stroke="currentColor" stroke-width="3" fill="none"/><rect x="88" y="26" width="18" height="30" fill="var(--hero-accent)" opacity=".6"/>', 'Persistence', 'Do winners stay winners?'],
    ],
    secs: [
      ['mu-theory', 'Theory', 'Theory: taking returns apart', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Principal component</b><p>Combination of assets that explains as much variance as possible.</p></div>
<div><b>Eigenvalue</b><p>Variance explained by a component.</p></div>
<div><b>Loading</b><p>Sensitivity of one asset to a component.</p></div>
<div><b>Multicollinearity</b><p>Explanatory variables are strongly correlated.</p></div>
<div><b>Dummy variable</b><p>Is 1 if a condition holds, otherwise 0.</p></div>
<div><b>Partial autocorrelation</b><p>Direct influence of one lag, others held constant.</p></div>
<div><b>Conditional correlation</b><p>Correlation in a subset, e.g. only falling months.</p></div>
<div><b>Performance persistence</b><p>Good results are followed by good results.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Around 1900 the psychologist Charles Spearman noticed that pupils good at French were also good at mathematics, and even at telling musical tones apart. He suspected one common cause behind all marks, “general intelligence”, and devised factor analysis to find it. Karl Pearson, at the same university, published the geometry of principal components in 1901: the line closest to a cloud of points. The two did not get on. Their methods, still often confused, today search for common causes behind the marks of hedge funds. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: what is not modelled appears as alpha</h3>
<p>Alpha is not measured but left over. If a factor is missing, its premium ends up in alpha; if beta changes and we assume it to be constant, the timing does too. Each improvement of the model therefore usually lowers alpha. What still remains might be skill.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Relations are linear.</b> Not for options, merger arbitrage, trend followers.</p>
<p><b>2. Exposures are constant.</b> Hedge funds change them, sometimes daily.</p>
<p><b>3. Errors are independent.</b> Not with appraised values.</p>
<p><b>4. The factors were chosen beforehand.</b> Trying everything finds something (<a href="#/caia2mod/multifactor">factor mining</a>).</p>
</div>`],
      ['mu-pca', 'Principal components', 'Principal component analysis', T`
<p>Macroeconomic and dynamic factors are chosen first and then tested. <b>Statistical</b> factors come from the data: PCA looks for the combination with the greatest variance, then for the next one, uncorrelated with the first, and so on.</p>
<div class="fcard"><span class="flabel">Share explained by component j</span>$$\frac{\lambda_j}{\lambda_1 + \lambda_2 + \dots + \lambda_n}$$</div>
<viz pca>
<table class="t"><tr><th></th><th>PCA</th><th>Factor analysis</th></tr>
<tr><td>Model</td><td>none, maximises variance</td><td>explicit statistical assumptions</td></tr>
<tr><td>Number of factors changed</td><td>loadings stay the same</td><td>loadings change</td></tr>
<tr><td>Factor for one single asset</td><td>possible</td><td>drives at least two</td></tr></table>
<p>PCA is worthwhile if there are many series and the causes unknown. If they are known, regression is better.</p>`],
      ['mu-reg', 'Multifactor regression', 'Regression with several factors', T`
<div class="fcard"><span class="flabel">Three-factor model</span>$$\small R_{it} - R_f = a_i + b_{mi}(R_{mt} - R_f) + b_{1i}(R_{st} - R_{bt}) + b_{2i}(R_{ht} - R_{lt}) + e_{it}$$</div>
<viz reg>
<viz col>
<p><b>How many factors?</b> <i>Stepwise regression</i> adds and removes variables automatically: quick, but an invitation to data dredging. <i>Overfitting</i>: the model describes the past including its accidents, and fails in the future. Counter-measures: theory first, few variables, test on fresh data.</p>
<h3>Partial autocorrelation</h3>
<div class="fcard"><span class="flabel">Regression on own past</span>$$R_t = a + b_1 R_{t-1} + b_2 R_{t-2} + \dots + b_n R_{t-n} + e_t$$</div>
<viz pac>
<p>With appraised assets such as timber or property the first lag is usually high and direct, the second mostly indirect. For <a href="#/caia2rm/liquidity">unsmoothing</a> this means: often one lag is enough.</p>`],
      ['mu-dyn', 'Changing exposures', 'Exposures that change', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Dummy variable</span>$$\small R_{it} - R_f = a_i + [b_d + D\,b_{diff}](R_{mt} - R_f) + e_{it}$$</div>
<div class="fcard"><span class="flabel">Quadratic</span>$$\small R_{it} - R_f = a_i + b_i(R_{mt} - R_f)^2 + e_{it}$$</div></div>
<viz time>
<p>A third way: <b>separate regressions</b> for two periods or states. For funds of hedge funds exposures differed greatly before and after the crisis of 1998; a single regression over both would describe neither.</p>
<viz roll>
<p><b>Conditional correlation:</b> for ten out of twelve hedge fund indices the correlation with shares in 1994–2018 was higher in falling months than in rising ones (<i>negative conditional correlation</i>): diversification fails when needed. The exceptions were managed futures and equity market neutral. But two months (August 1998, October 2008) strongly influence such figures.</p>
<h3>Four ways to explain fund returns</h3>
<table class="t"><tr><th>Principle</th><th>Finding</th></tr>
<tr><td>Asset classes (Sharpe’s style analysis)</td><td>explains up to 90% for mutual funds, little for hedge funds</td></tr>
<tr><td>Strategies</td><td>hedge funds are explained better by their <i>trading style</i> than by their declared category</td></tr>
<tr><td>Market-wide factors (Fung–Hsieh: seven)</td><td>good for diversified portfolios and funds of funds, less for single funds</td></tr>
<tr><td>Specialised factors</td><td>tailored to one fund: basis of <a href="#/caia2ac/replication">replication</a></td></tr></table>
<p>The seven factors: share market, small minus large companies, ten-year bonds, credit spread, and three portfolios of look-back options on bonds, currencies and commodities (they imitate trend followers).</p>`],
      ['mu-per', 'Persistence', 'Performance persistence', T`
<viz pers>
<p><b>Three methods and their problems</b></p>
<ul>
<li><b>Correlation of consecutive returns:</b> smoothed values alone produce positive serial correlation.</li>
<li><b>Risk-adjusted returns:</b> <i>joint hypothesis</i>: the test of skill is at the same time a test of the risk model.</li>
<li><b>Portfolios of funds ranked by past results:</b> averages out specific risk; the best design, but dependent on period and holding time.</li></ul>
<p>The findings are mixed: some short-term persistence, often explained by illiquidity; little over years; losers persist more reliably than winners.</p>`],
      ['mu-prac', 'In practice', 'How is it done in practice? Alpha report of a fund of funds', T`
<ol class="steps">
<li><b>Data</b><span class="who">analyst</span><p>84 months of an equity long/short fund: 0.9% a month, Sharpe ratio 1.1.</p></li>
<li><b>Autocorrelation</b><p>First lag 0.24, partial second 0.02: values are unsmoothed first.</p></li>
<li><b>One factor</b><p>Beta 0.45, alpha 0.55% a month, t = 3.1. “Outstanding”, says the marketing slide.</p></li>
<li><b>Four factors</b><p>Size 0.38, value −0.31, credit 0.22: alpha 0.24%, t = 1.4.</p></li>
<li><b>Collinearity</b><p>Credit and small companies correlate at 0.71: the credit factor is used net of shares.</p></li>
<li><b>Timing</b><p>Difference of betas −0.28 (t = −2.3): more exposure in falls.</p></li>
<li><b>Rolling window</b><p>Beta has risen from 0.3 to 0.7 within two years.</p></li>
<li><b>Meeting</b><span class="who">manager of the fund</span><p>Question number one is not about alpha, but: “Why are you twice as exposed as in 2023?”</p></li>
</ol>`],
    ],
    viz: { pca: vizPca, reg: vizReg, col: vizCol, pac: vizPac, time: vizTime, roll: vizRoll, pers: vizPers },
    qa: [
      ['Explain the two main outputs of a principal component analysis.', 'Eigenvalues show how much variance each component explains: divided by their sum they give its share. Loadings show for each asset how strongly it responds to a component. From the pattern of loadings, e.g. equal, rising, or curved over maturities, the researcher infers the economic meaning; the method itself gives none.', ['eigenvalue / sum', 'loadings', 'interpretation']],
      ['Name three differences between PCA and factor analysis.', 'Factor analysis has an explicit model with statistical assumptions, whereas PCA just maximises explained variance. In factor analysis loadings change with the number of factors; in PCA they do not. PCA may produce a component driven by a single asset; factor analysis looks for factors that influence at least two.', ['model', 'number of factors', 'single asset']],
      ['What is multicollinearity, what are its consequences, and what can be done?', 'Explanatory variables are strongly correlated. Coefficients then have large standard errors and are unstable, so t-statistics are small though R² is high. Remedies: drop a variable, use more data, or use differences (spreads) between the correlated variables instead of the originals.', ['correlation of variables', 'large standard errors', 'spreads']],
      ['Compare three approaches to modelling changing market exposure.', 'Dummy variable: one regression with an additional beta for rising markets; the difference can be tested directly. Separate regressions: the sample is divided by time or state, all parameters may differ, but there are fewer data in each. Quadratic: a squared market return; a positive coefficient indicates gains in large moves in both directions.', ['dummy', 'subsamples', 'squared term']],
      ['Why is it difficult to prove performance persistence?', 'Smoothed prices cause serial correlation without skill. Differences in risk persist and look like skill. If one corrects for risk, one tests the model jointly with skill. Data suffer from survivorship bias, and results depend on period and interval. Therefore the empirical evidence is mixed.', ['smoothing', 'risk', 'joint hypothesis']],
    ],
    probs: [
      ['Eigenvalues (3 points)', 'Eigenvalues: 3.6, 1.5, 0.6, 0.2, 0.1. Shares and cumulative shares? How many components with a threshold of 8% additional variance?', [
        ['Sum', '6.0'],
        ['Shares', T`$$60\%;\ 25\%;\ 10\%;\ 3.3\%;\ 1.7\%$$`],
        ['Cumulative', T`$$60;\ 85;\ 95;\ 98.3;\ 100\%$$`],
        ['Number', 'Three']]],
      ['Dummy model (3 points)', 'Estimates: alpha 0.1%, b_d = 0.7, b_diff = −0.4 (t = −2.6). Expected excess return if the market makes +5% or −5% above the riskless rate? Interpretation?', [
        ['Up', T`$$0.1 + 0.3\cdot 5 = 1.6\%$$`],
        ['Down', T`$$0.1 - 0.7\cdot 5 = -3.4\%$$`],
        ['Meaning', 'Less participation in gains than in losses: like a sold put, negative timing.']]],
      ['Alpha with one and three factors (3 points)', 'A fund earned 10.5% above the riskless rate. Betas: market 0.8, size 0.5, value 0.4. Premiums: 7%, 3%, 4%. Alpha with one factor (beta 0.8) and with three?', [
        ['One', T`$$10.5 - 5.6 = 4.9\%$$`],
        ['Three', T`$$4.9 - 1.5 - 1.6 = 1.8\%$$`]]],
      ['Autocorrelations (3 points)', 'Returns follow R_t = 0.4·R_{t−1} + e. Autocorrelations at lags 1 to 3? Partial ones? What if estimates were 0.4 and 0.35 for lags 1 and 2?', [
        ['Simple', T`$$0.40;\ 0.16;\ 0.064$$`],
        ['Partial', T`$$0.40;\ 0;\ 0$$`],
        ['0.35', T`$$\frac{0.35 - 0.16}{1 - 0.16} = 0.23:\ \text{direct second lag}$$`]]],
      ['Rolling windows (2 points)', '180 months, window of 36 months. How many windows, how many independent ones? What must be observed when interpreting?', [
        ['Number', T`$$180 - 36 + 1 = 145;\quad 180/36 = 5$$`],
        ['Caution', 'Neighbouring estimates share 35 of 36 months; jumps may come from months dropping out.']]],
    ],
    vignette: '<p><b>Case.</b> Analyst Beatriz Fontaine examines Corvus Fund. A principal component analysis of 40 hedge funds gives eigenvalues of 18, 8, 4 and 10 further ones with a sum of 10. Corvus’s regression with the market alone: beta 0.5, alpha 0.6% a month, R² 31%. With size and value: alpha 0.2% (t = 1.1), R² 58%.</p><p>The dummy model gives b_d = 0.7 and b_diff = −0.35 (t = −2.8). Using US shares and world shares simultaneously, both betas become insignificant, though R² is 60%. Her colleague Matteo Szabo notes: “It was in the top quarter in both three-year periods, so it has skill.” Corvus has a beta of 1.4 in the second period, and the market rose in both.</p>',
    mcq: [
      ['Share of variance explained by the first component:', ['45%', '18%', '60%', '75%'], 0, '18 / 40.'],
      ['The first three components together:', ['75%', '65%', '30%', '90%'], 0, '30 / 40.'],
      ['The fall in alpha from 0.6% to 0.2% shows that:', ['premiums for size and value were counted as alpha', 'the fund has become worse', 'the regression is wrong', 'beta is zero'], 0, 'With the market alone, everything else is attributed to the manager. The additional factors show where the return really came from.'],
      ['Is an alpha with t = 1.1 significant at 5%?', ['no', 'yes', 'only one-sided', 'not determinable'], 0, 'About 2 would be needed. The remaining 0.2% may be chance.'],
      ['Corvus’s beta in rising markets:', ['0.35', '1.05', '0.70', '−0.35'], 0, '0.7 − 0.35.'],
      ['This profile is similar to:', ['a sold put', 'a purchased straddle', 'a perfect timer', 'a bond'], 0, 'Beta is higher in falling markets than in rising ones. One loses fully and gains only partly, as after selling a put.'],
      ['Two insignificant betas with a high R² suggest:', ['multicollinearity', 'overfitting by time', 'autocorrelation', 'an outlier'], 0, 'US shares make up a large part of world shares. The regression cannot distinguish which of them has the effect.'],
      ['A suitable remedy:', ['US shares and the difference world − US', 'more funds', 'a squared term', 'a shorter window'], 0, 'The difference contains only what the world adds, and is hardly correlated with US shares.'],
      ['Objection to Szabo:', ['a high beta in rising markets also produces top places', 'three years are too long', 'quarters are not returns', 'skill cannot exist'], 0, 'Whoever takes 1.4 times the market lies ahead in good years, even without any skill.'],
      ['A test of skill after risk adjustment is a joint test because:', ['the risk model must be right, too', 'two funds are tested', 'two periods are used', 'alpha and beta are equal'], 0, 'If a factor is missing, alpha is wrong. Rejection may mean skill or merely a bad model.'],
      ['Fung–Hsieh’s look-back options are intended to imitate:', ['trend followers', 'merger arbitrage', 'real estate', 'cash'], 0, 'They pay the difference between the best and the current price, like a trend follower who gains from large movements.'],
      ['For most hedge fund indices the correlation with shares in falling markets was:', ['higher than in rising ones', 'lower', 'zero', 'negative'], 0, 'In crises everyone sells at the same time and diversification disappears just when it would be needed.'],
    ],
    sum: {
      formulas: [['component share', T`$\lambda_j/\sum\lambda$`, ''], ['standard error with collinearity', T`$\times 1/\sqrt{1-\rho^2}$`, 'two variables'], ['up beta', T`$b_d + b_{diff}$`, 'dummy model'], ['number of windows', '$T - w + 1$', '']],
      mistakes: [['Alpha is measured skill.', 'It is a residual.'], ['High R² = good model.', 'Overfitting possible.'], ['Autocorrelation at lag 2 = influence of lag 2.', 'See the partial one.'], ['Twice at the top = skill.', 'Beta, luck, smoothing.']],
      terms: [['style analysis', 'explaining funds by asset class indices'], ['stepwise regression', 'automatic selection of variables'], ['data dredging', 'searching until something is found'], ['nonstationary', 'with parameters changing over time'], ['look-back option', 'pays by the best price of a period'], ['joint hypothesis', 'two assumptions tested together']],
      goals: [['Principal components', '<a href="#mu-pca">Part 1</a>, T1–T2, P1'], ['Multifactor regression', '<a href="#mu-reg">Part 2</a>, T3, P3–P4'], ['Changing exposures', '<a href="#mu-dyn">Part 3</a>, T4, P2, P5'], ['Persistence', '<a href="#mu-per">Part 4</a>, T5']],
      note: 'Previous: <a href="#/caia2me/directional">Directional Strategies and Methods</a>. Next: <a href="#/caia2me/relative">Relative Value Methods</a>.',
    },
    defs: { l: ['Eigenvalue', 'variance explained'], Ri: ['Return of the fund', ''], Rf: ['Riskless rate', ''], Rm: ['Market return', ''], a: ['Intercept: alpha', ''], bm: ['Market beta', ''], b1: ['Sensitivity to size', ''], b2: ['Sensitivity to value', ''], Rs: ['Return of small companies', ''], Rb: ['Return of big companies', ''], Rh: ['Return of value shares', 'high book-to-market'], Rl: ['Return of growth shares', 'low book-to-market'], e: ['Error term', ''], bd: ['Beta in falling markets', ''], bf: ['Additional beta in rising markets', ''], D: ['Dummy: 1 if the market rises', ''], rho: ['Correlation of the variables', ''], al: ['Alpha', ''], bk: ['Sensitivity to factor k', ''], Fk: ['Return of factor k', ''], b: ['Coefficient of the squared term', ''] },
    symbols: [[T`\lambda_j`, 'l'], [T`\lambda_1`, 'l'], [T`\lambda_2`, 'l'], [T`\lambda_n`, 'l'], ['R_{it}', 'Ri'], ['R_i', 'Ri'], ['R_f', 'Rf'], ['R_{mt}', 'Rm'], ['a_i', 'a'], ['b_{mi}', 'bm'], ['b_{1i}', 'b1'], ['b_{2i}', 'b2'], ['R_{st}', 'Rs'], ['R_{bt}', 'Rb'], ['R_{ht}', 'Rh'], ['R_{lt}', 'Rl'], ['e_{it}', 'e'], ['e_t', 'e'], ['b_d', 'bd'], ['b_{diff}', 'bf'], ['D', 'D'], [T`\rho`, 'rho'], [T`\alpha`, 'al'], [T`\beta_k`, 'bk'], ['F_k', 'Fk'], ['b_i', 'b']],
    terms: [['merger arbitrage', 'Buying the target of an announced takeover.'], ['straddle', 'Call and put with the same strike price.'], ['funds of funds', 'Funds that invest in other funds.'], ['survivorship bias', 'Distortion as failed funds are missing.'], ['R²', 'Share of variance explained.'], ['t-statistic', 'Estimate divided by its standard error.'], ['credit spread', 'Yield above riskless bonds.']],
  });
})();
