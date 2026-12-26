/* CAIA Level I · Introduction and Tools · Statistical Foundations
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, rng, normal, normPdf, normCdf, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s2 = sp(n2);
  const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const corr = (a, b) => { const m = avg(a), n = avg(b); let c = 0, u = 0, v = 0; a.forEach((x, i) => { c += (x - m) * (b[i] - n); u += (x - m) ** 2; v += (b[i] - n) ** 2; }); return c / Math.sqrt(u * v); };

  function vizMom(root) {
    const f = frame(root, 'Four moments from ten monthly returns', 'Nine quiet months are given; we choose the tenth.');
    const x = slider(f.ctr, { label: 'Return in month 10', min: -0.3, max: 0.3, step: 0.01, value: -0.12, format: h0 }, upd);
    function upd() {
      const R = [0.01, 0.02, 0.03, 0.01, -0.01, 0.02, 0, 0.03, 0.01, x.value], n = 10, m = avg(R), d = R.map(r => r - m), V = d.reduce((s, q) => s + q * q, 0) / (n - 1), s = Math.sqrt(V), sk = d.reduce((a, q) => a + q ** 3, 0) / n / s ** 3, ku = d.reduce((a, q) => a + q ** 4, 0) / n / s ** 4;
      f.plot.innerHTML = bars(R.map((r, i) => ({ label: 'Month ' + (i + 1), off: r < 0 ? 50 + r * 160 : 50, w: Math.abs(r) * 160, color: i === 9 ? C3 : C1, text: h0(r) })));
      f.out.innerHTML = `<span>Mean <b>${h1(m)}</b></span><span>Standard deviation <b>${p1(s)}</b></span><span>Skewness <b>${s2(sk)}</b></span><span>Excess kurtosis <b>${s2(ku - 3)}</b></span>`;
      explain(f.calc, [
        ['Mean:', T`\bar{R} = \frac{\sum R_t}{10} = ${P(m, 2)}`],
        ['Variance with n − 1 in the denominator:', T`\frac{\sum (R_t - \bar{R})^2}{9} = ${F(V, 6)},\quad \sigma = ${P(s, 2)}`],
        ['Contribution of the tenth month to the sum of squares:', T`\frac{(${F(d[9], 3)})^2}{${F(V * 9, 5)}} = ${P(d[9] ** 2 / (V * 9), 0)}`],
        ['And to the sum of fourth powers:', T`${P(d[9] ** 4 / d.reduce((a, q) => a + q ** 4, 0), 0)}`],
        ['The higher the moment, the more it depends on a single observation. That is why skewness and kurtosis from a short series are so uncertain.', null],
      ]);
    }
    upd();
  }

  function vizLogn(root) {
    const f = frame(root, 'Normal log returns, lognormal wealth', 'Density of the wealth ratio 1 + R after a chosen number of years.');
    const s = slider(f.ctr, { label: 'Volatility a year', min: 0.05, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const mu = 0.05 * n.value, sd = s.value * Math.sqrt(n.value), ln = x => normPdf((Math.log(x) - mu) / sd) / (sd * x), E = Math.exp(mu + sd * sd / 2), S = E * Math.sqrt(Math.exp(sd * sd) - 1), hi = Math.min(6, Math.max(2.2, E + 2.5 * S)), X = linspace(0.01, hi, 200), Z = linspace(-1, hi, 200), M = Math.max(...X.map(ln));
      draw(f.plot, { height: 210, x: { domain: [-1, hi], label: 'Final wealth per unit invested', format: n1 }, y: { domain: [0, M * 1.08], label: 'Density', format: n1 }, legend: [{ label: 'lognormal', color: C1 }, { label: 'normal with the same mean and variance', color: C4 }], series: [{ type: 'vline', value: 0, color: C2 }, { type: 'line', data: Z.map(z => [z, normPdf((z - E) / S) / S]), color: C4, width: 2.5 }, { type: 'line', data: X.map(x => [x, ln(x)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Median: <b>${n2(Math.exp(mu))}</b></span><span>Mean: <b>${n2(E)}</b></span><span>The normal gives negative wealth with <b>${p1(normCdf(-E / S))}</b></span>`;
      explain(f.calc, [
        ['Log return over the whole period:', T`\mu T = 0.05\cdot ${n.value} = ${F(mu, 2)},\quad \sigma\sqrt{T} = ${F(s.value, 2)}\sqrt{${n.value}} = ${F(sd, 2)}`],
        ['Median and mean of wealth:', T`e^{${F(mu, 2)}} = ${F(Math.exp(mu), 2)},\quad e^{${F(mu, 2)} + ${F(sd * sd, 2)}/2} = ${F(E, 2)}`],
        ['Nobody can lose more than everything without leverage: the lognormal respects this, the normal does not.', null],
      ]);
    }
    upd();
  }

  function vizSpear(root) {
    const f = frame(root, 'One outlier, two correlations', 'Eight quarters of two funds. In the last quarter both have an extreme return, which we can move.');
    const a = slider(f.ctr, { label: 'Fund A, quarter 8', min: -0.5, max: 0.5, step: 0.02, value: -0.36, format: h0 }, upd);
    const b = slider(f.ctr, { label: 'Fund B, quarter 8', min: -0.5, max: 0.5, step: 0.02, value: -0.3, format: h0 }, upd);
    function upd() {
      const A = [0.04, -0.01, 0.06, 0.02, 0.01, -0.03, 0.05, a.value], B = [-0.02, 0.05, 0.01, -0.04, 0.03, 0.02, 0.06, b.value], rk = v => v.map(x => 1 + v.filter(y => y > x).length + (v.filter(y => y === x).length - 1) / 2), ra = rk(A), rb = rk(B), D = ra.map((r, i) => r - rb[i]), sD = D.reduce((s, d) => s + d * d, 0), pe = corr(A, B), sr = 1 - 6 * sD / (8 * 63);
      draw(f.plot, { height: 210, x: { domain: [-0.5, 0.5], label: 'Fund A', format: p0 }, y: { domain: [-0.5, 0.5], label: 'Fund B', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'points', data: A.slice(0, 7).map((x, i) => [x, B[i]]), color: C1, r: 5 }, { type: 'points', data: [[a.value, b.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Pearson: <b>${s2(pe)}</b></span><span>Spearman: <b>${s2(sr)}</b></span><span>Without quarter 8, Pearson: <b>${s2(corr(A.slice(0, 7), B.slice(0, 7)))}</b></span>`;
      explain(f.calc, [
        ['Ranks of A and of B (1 = highest):', T`\small (${ra.map(x => F(x, x % 1 ? 1 : 0)).join(',\\,')})\ \text{and}\ (${rb.map(x => F(x, x % 1 ? 1 : 0)).join(',\\,')})`],
        ['Sum of squared differences of ranks:', T`\sum d_i^2 = ${F(sD, sD % 1 ? 1 : 0)}`],
        ['Spearman rank correlation:', T`1 - \frac{6\cdot ${F(sD, sD % 1 ? 1 : 0)}}{8\cdot(8^2 - 1)} = ${F(sr, 2)}`],
        ['For rank it makes no difference whether the worst quarter was −10% or −50%, therefore an outlier can dominate it far less.', null],
      ]);
    }
    upd();
  }

  function vizBeta(root) {
    const f = frame(root, 'Correlation, beta and diversification', 'Market volatility 16%, expected return 7%; the alternative earns 9%. The curve: all mixes of the two.');
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.3, format: s2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of the alternative', min: 0.02, max: 0.4, step: 0.01, value: 0.22, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Weight of the alternative', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const s = x => Math.sqrt(Math.max(0, ((1 - x) * 0.16) ** 2 + (x * v.value) ** 2 + 2 * x * (1 - x) * 0.16 * v.value * r.value)), m = x => 0.07 + 0.02 * x, X = linspace(0, 1, 100), b = r.value * v.value / 0.16;
      draw(f.plot, { height: 220, x: { domain: [0, 0.42], label: 'Standard deviation', format: p0 }, y: { domain: [0.065, 0.095], label: 'Expected return', format: p1 }, series: [{ type: 'line', data: [[0.16, 0.07], [v.value, 0.09]], color: MUTED, dash: true }, { type: 'line', data: X.map(x => [s(x), m(x)]), color: C1, width: 3 }, { type: 'points', data: [[0.16, 0.07], [v.value, 0.09]], color: C4, r: 6 }, { type: 'points', data: [[s(w.value), m(w.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Beta to the market: <b>${s2(b)}</b></span><span>Mix: <b>${p1(m(w.value))}</b> return, <b>${p1(s(w.value))}</b> risk</span><span>Diversified away: <b>${p1((1 - w.value) * 0.16 + w.value * v.value - s(w.value))}</b></span>`;
      explain(f.calc, [
        ['Covariance:', T`\sigma_{im} = \rho\,\sigma_i\sigma_m = ${F(r.value, 2)}\cdot ${F(v.value, 2)}\cdot 0.16 = ${F(r.value * v.value * 0.16, 4)}`],
        ['Beta:', T`\beta = \frac{\sigma_{im}}{\sigma_m^2} = \frac{${F(r.value * v.value * 0.16, 4)}}{0.0256} = ${F(b, 2)}`],
        ['Risk with perfect correlation would be the weighted average:', T`${F(1 - w.value, 2)}\cdot 16\% + ${F(w.value, 2)}\cdot ${P(v.value, 0)} = ${P((1 - w.value) * 0.16 + w.value * v.value, 1)}`],
        ['Beta of a portfolio is the weighted average of betas. Its standard deviation is not.', null],
      ]);
    }
    upd();
  }

  function vizAuto(root) {
    const f = frame(root, 'Finding autocorrelation', 'Sixty simulated monthly returns; each is plotted against the previous one.');
    const r = slider(f.ctr, { label: 'True first-order autocorrelation', min: -0.9, max: 0.9, step: 0.05, value: 0.5, format: s2 }, upd);
    let seed = 3; button(f, 'New random run', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), k = Math.sqrt(1 - r.value ** 2), e = [normal(R)]; for (let i = 1; i < 61; i++) e.push(r.value * e[i - 1] + k * normal(R));
      const m = avg(e), d = e.map(x => x - m), S = d.reduce((s, x) => s + x * x, 0), ac = h => d.slice(h).reduce((s, x, i) => s + x * d[i], 0) / S, r1 = ac(1), r2 = ac(2), pa = (r2 - r1 * r1) / (1 - r1 * r1), DW = d.slice(1).reduce((s, x, i) => s + (x - d[i]) ** 2, 0) / S, q = d.map(x => x * 0.02);
      const pts = q.slice(1).map((y, i) => [q[i], y]).filter(p => Math.abs(p[0]) < 0.066 && Math.abs(p[1]) < 0.066);
      draw(f.plot, { height: 220, x: { domain: [-0.07, 0.07], label: 'Deviation in the previous month', format: p0 }, y: { domain: [-0.07, 0.07], label: 'Deviation this month', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'points', data: pts, color: C1, r: 4 }, { type: 'line', data: [[-0.06, -0.06 * r1], [0.06, 0.06 * r1]], color: C3, width: 3 }] });
      f.out.innerHTML = `<span>First order: <b>${s2(r1)}</b></span><span>Second: <b>${s2(r2)}</b></span><span>Partial second: <b>${s2(pa)}</b></span><span>Durbin-Watson: <b>${n2(DW)}</b></span>`;
      explain(f.calc, [
        ['Second-order autocorrelation from the first order alone would be:', T`\rho_1^2 = ${F(r1, 2)}^2 = ${F(r1 * r1, 2)}`],
        ['Partial second-order autocorrelation removes it:', T`\frac{${F(r2, 2)} - ${F(r1 * r1, 2)}}{1 - ${F(r1 * r1, 2)}} = ${F(pa, 2)}`],
        ['Durbin-Watson, approximately:', T`DW \approx 2(1 - \rho_1) = ${F(2 * (1 - r1), 2)}`],
        ['Around 2: no autocorrelation. Well below: trending. Well above: mean reversion.', null],
      ]);
    }
    upd();
  }

  function vizRoot(root) {
    const f = frame(root, 'Does volatility grow with the square root of time?', 'Monthly volatility 3%. Annualised volatility with different autocorrelation.');
    const r = slider(f.ctr, { label: 'First-order autocorrelation', min: -0.8, max: 1, step: 0.05, value: 0.4, format: s2 }, upd);
    const n = slider(f.ctr, { label: 'Months', min: 1, max: 24, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const V = (N, q) => { let s = N; for (let k = 1; k < N; k++) s += 2 * (N - k) * q ** k; return s; }, g = (N, q) => 0.03 * Math.sqrt(V(N, q)), N = Array.from({ length: 24 }, (_, i) => i + 1), Y = Math.max(0.16, g(24, r.value)) * 1.06;
      draw(f.plot, { height: 210, x: { domain: [1, 24], label: 'Months', format: n0 }, y: { domain: [0, Y], label: 'Standard deviation', format: p0 }, legend: [{ label: 'with this autocorrelation', color: C1 }, { label: 'square root of time', color: C4 }], series: [{ type: 'line', data: N.map(x => [x, g(x, 0)]), color: C4, width: 2.5 }, { type: 'line', data: N.map(x => [x, g(x, r.value)]), color: C1, width: 3 }, { type: 'vline', value: n.value, color: MUTED }] });
      f.out.innerHTML = `<span>True: <b>${p1(g(n.value, r.value))}</b></span><span>Square-root rule: <b>${p1(g(n.value, 0))}</b></span><span>${n.value === 1 || r.value === 0 ? 'The two agree' : r.value > 0 ? 'The rule <b>understates</b> risk' : 'The rule <b>overstates</b> risk'}</span>`;
      explain(f.calc, [
        ['Independent returns:', T`0.03\cdot\sqrt{${n.value}} = ${P(g(n.value, 0), 1)}`],
        ['With perfect autocorrelation it grows in proportion to time:', T`0.03\cdot ${n.value} = ${P(0.03 * n.value, 1)}`],
        ['Here covariances of all pairs of months are added:', T`\sigma_T = \sigma\sqrt{T + 2\sum_{k=1}^{T-1}(T - k)\rho^k} = 0.03\sqrt{${F(V(n.value, r.value), 1)}} = ${P(g(n.value, r.value), 1)}`],
      ]);
    }
    upd();
  }

  function vizJb(root) {
    const f = frame(root, 'Jarque-Bera test: is it normal?', 'Critical value from the chi-square distribution with two degrees of freedom.');
    const s = slider(f.ctr, { label: 'Skewness', min: -2, max: 2, step: 0.05, value: -0.6, format: s2 }, upd);
    const k = slider(f.ctr, { label: 'Excess kurtosis', min: -1.5, max: 6, step: 0.1, value: 1.1, format: sp(n1) }, upd);
    const n = slider(f.ctr, { label: 'Number of observations', min: 12, max: 360, step: 12, value: 60, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    function upd() {
      const J = N => N / 6 * (s.value ** 2 + k.value ** 2 / 4), jb = J(n.value), c = -2 * Math.log(1 - a.value), top = Math.max(c * 2, J(360)) * 1.05, need = Math.ceil(c * 6 / (s.value ** 2 + k.value ** 2 / 4));
      draw(f.plot, { height: 200, x: { domain: [0, 360], label: 'Number of observations', format: n0 }, y: { domain: [0, top], label: 'JB statistic', format: n0 }, legend: [{ label: 'JB with this shape', color: C1 }, { label: 'critical value', color: C2 }], series: [{ type: 'hline', value: c, color: C2 }, { type: 'line', data: [[0, 0], [360, J(360)]], color: C1, width: 3 }, { type: 'points', data: [[n.value, jb]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>JB = <b>${n2(jb)}</b>, critical value <b>${n2(c)}</b></span><span>p-value: <b>${p1(Math.exp(-jb / 2))}</b></span><span>${jb > c ? '<b>Normality is rejected</b>' : 'Normality is <b>not rejected</b>'}</span>`;
      explain(f.calc, [
        ['The statistic:', T`JB = \frac{${n.value}}{6}\left(${F(s.value, 2)}^2 + \frac{${F(k.value, 1)}^2}{4}\right) = ${F(jb, 2)}`],
        ['Critical value (for two degrees of freedom there is a simple formula):', T`-2\ln(1 - ${F(a.value, 2)}) = ${F(c, 2)}`],
        isFinite(need) ? [`With this shape, ${need} observations would be enough for rejection.`, null] : ['This shape agrees exactly with the normal: it will never be rejected.', null],
        ['“Not rejected” does not mean “proved normal”; with few data the test simply has little power.', null],
      ]);
    }
    upd();
  }

  function vizGarch(root) {
    const f = frame(root, 'GARCH(1,1): risk has a memory', 'Daily variance = constant + a · yesterday’s squared shock + b · yesterday’s variance. Long-run volatility 1%.');
    const a = slider(f.ctr, { label: 'Reaction (a)', min: 0, max: 0.3, step: 0.01, value: 0.1, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Persistence (b)', min: 0, max: 0.69, step: 0.01, value: 0.69, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Shock on day 20', min: -0.1, max: 0.1, step: 0.005, value: -0.05, format: h1 }, upd);
    function upd() {
      const vL = 1e-4, w = vL * (1 - a.value - b.value), Y = []; let v = vL; for (let t = 0; t <= 60; t++) { Y.push([t, Math.sqrt(v)]); v = w + a.value * (t === 20 ? s.value ** 2 : v) + b.value * v; }
      const j = Y[21][1], half = a.value + b.value > 0 ? Math.log(0.5) / Math.log(a.value + b.value) : 0;
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Days', format: n0 }, y: { domain: [0, Math.max(0.02, j * 1.1)], label: 'Daily volatility', format: p1 }, series: [{ type: 'hline', value: 0.01, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[21, j]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Volatility on the next day: <b>${p2(j)}</b></span><span>The excess variance halves in <b>${n1(half)} days</b></span>`;
      explain(f.calc, [
        ['Constant:', T`\omega = 0.01^2\cdot(1 - ${F(a.value, 2)} - ${F(b.value, 2)}) = ${F(w * 1e4, 3)}\cdot 10^{-4}`],
        ['Variance after the shock:', T`\small ${F(w * 1e4, 3)}\cdot 10^{-4} + ${F(a.value, 2)}\cdot(${F(s.value, 3)})^2 + ${F(b.value, 2)}\cdot 0.01^2 = ${F(j * j * 1e4, 3)}\cdot 10^{-4}`],
        ['Every day the excess is multiplied by:', T`a + b = ${F(a.value + b.value, 2)}`],
        ['The sign of the shock does not matter here: only its square enters.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1in/stats', level: 'C1',
    kicker: 'CAIA Level I · Introduction and Tools',
    title: 'Statistical Foundations',
    lead: 'Mean and variance are only the first two moments. For alternatives we also need skewness, kurtosis, rank correlation and above all autocorrelation: it decides whether the volatility calculated from monthly data is true at all.',
    tex: T`JB = \frac{n}{6}\left(\htmlClass{c-beta}{S^2} + \frac{\htmlClass{c-prem}{K^2}}{4}\right)`,
    legend: [['c-beta', 'skewness'], ['c-prem', 'excess kurtosis']],
    story: [
      ['st-mom', '<path d="M8 56 C40 56 46 10 60 10 C74 10 80 56 112 56" fill="none" stroke="currentColor" stroke-width="4"/><path d="M60 10 V56" stroke="var(--hero-accent)" stroke-width="4"/>', 'Moments', 'Location, dispersion, asymmetry, tails'],
      ['st-co', '<circle cx="24" cy="48" r="5" fill="currentColor"/><circle cx="42" cy="40" r="5" fill="currentColor"/><circle cx="56" cy="44" r="5" fill="currentColor"/><circle cx="72" cy="28" r="5" fill="currentColor"/><circle cx="100" cy="10" r="7" fill="var(--hero-accent)"/>', 'Co-movement', 'Pearson, Spearman, beta'],
      ['st-time', '<path d="M8 40 C20 8 32 8 44 34 C56 60 68 56 80 34 C90 16 100 14 112 22" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 58 H112" stroke="currentColor" stroke-width="3"/>', 'Through time', 'Autocorrelation and √T'],
      ['st-test', '<path d="M8 50 H44 L50 14 L56 56 L62 24 L68 50 H112" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 12 H112" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="8 6"/>', 'Normality and GARCH', 'Jarque-Bera, changing volatility'],
    ],
    secs: [
      ['st-theory', 'Theory', 'Theory: what can we know from the past?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Ex post return</b><p>What has happened.</p></div>
<div><b>Ex ante return</b><p>What may happen, with probabilities.</p></div>
<div><b>Stationarity</b><p>The distribution does not change over time.</p></div>
<div><b>Moment</b><p>Average of a given power of the variable.</p></div>
<div><b>Skewness</b><p>Asymmetry; negative: longer tail on the side of losses.</p></div>
<div><b>Kurtosis</b><p>Weight of the tails; 3 for the normal.</p></div>
<div><b>Autocorrelation</b><p>Correlation of a series with its own past.</p></div>
<div><b>Heteroskedasticity</b><p>Changing variance.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Skewness and kurtosis were introduced by <b>Karl Pearson</b> around 1900, and it was he who gave the names leptokurtic and platykurtic. His colleague <b>William Sealy Gosset</b> (“Student”) offered a mnemonic: the platypus is flat, with a short tail, while two kangaroos facing each other “lep” and have long ones. Rank correlation comes from a psychologist, <b>Charles Spearman</b> (1904). GARCH was developed by <b>Tim Bollerslev</b> in 1986 from <b>Robert Engle</b>’s ARCH model; Engle received the Nobel Memorial Prize in 2003. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>History is <b>one sample</b> from a distribution which we never see. A short series is uncertain; a long one contains old times when the asset was different. With alternatives this is a double problem: there are few data, and what there is, is often smoothed.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Returns are stationary.</b> A fund that has grown tenfold does not trade the same way as it used to.</p>
<p><b>2. Returns are independent over time.</b> Only then may volatility be multiplied by the square root of time.</p>
<p><b>3. Log returns are normal.</b> Sums of normal variables stay normal, products do not.</p>
<p><b>4. The sample is representative.</b> Funds that failed are often missing from it.</p>
</div>
<p>Basics of statistics in detail: <a href="#/cfa1/statistics">Statistical Measures of Asset Returns</a>. Here we go on from where they stop.</p>`],
      ['st-mom', 'Moments', 'The distribution of returns and its four moments', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Mean</span>$$\mu = E(R)$$</div><div class="fcard"><span class="flabel">Variance</span>$$\sigma^2 = E[(R - \mu)^2]$$</div><div class="fcard"><span class="flabel">Skewness</span>$$\frac{E[(R - \mu)^3]}{\sigma^3}$$</div><div class="fcard"><span class="flabel">Excess kurtosis</span>$$\frac{E[(R - \mu)^4]}{\sigma^4} - 3$$</div></div>
<p>A <b>raw</b> moment is measured from zero, a <b>central</b> one from the mean. The first central moment is always zero. Dividing by powers of σ makes the third and fourth independent of units.</p>
<viz mom>
<table class="t"><tr><th>Excess kurtosis</th><th>Name</th><th>Tails</th></tr>
<tr><td>positive</td><td>leptokurtic</td><td>fat: extremes more often than in the normal</td></tr>
<tr><td>zero</td><td>mesokurtic</td><td>as in the normal</td></tr>
<tr><td>negative</td><td>platykurtic</td><td>thin</td></tr></table>
<h3>Why log returns?</h3>
<p>If daily simple returns were normal, yearly returns could not be, because they are multiplied. Log returns are added, therefore they may be normal over <b>every</b> interval, and 1 + R is then lognormal.</p>
<viz logn>`],
      ['st-co', 'Co-movement', 'Covariance, correlation, beta', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Correlation</span>$$\rho_{ij} = \frac{\sigma_{ij}}{\sigma_i\sigma_j}$$</div><div class="fcard"><span class="flabel">Beta</span>$$\small \beta_i = \frac{\sigma_{im}}{\sigma_m^2} = \rho_{im}\frac{\sigma_i}{\sigma_m}$$</div><div class="fcard"><span class="flabel">Spearman</span>$$1 - \frac{6\sum d_i^2}{n(n^2 - 1)}$$</div></div>
<viz spear>
<p><b>Which should we use?</b> Pearson measures linear association and is sensitive to extremes. Spearman looks only at order. If the two differ widely, look for the one or two months behind it.</p>
<viz beta>
<p>Risk that disappears in combination is <b>idiosyncratic</b> (diversifiable); what remains is <b>systematic</b>. Beta measures only the latter. It is the slope of the regression line, so it may be larger than 1 or below −1, unlike correlation.</p>`],
      ['st-time', 'Through time', 'Autocorrelation and the square root of time', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Order k</span>$$\small \rho_k = \frac{E[(R_t - \mu)(R_{t-k} - \mu)]}{\sigma_t\sigma_{t-k}}$$</div><div class="fcard"><span class="flabel">Partial, second order</span>$$\frac{\rho_2 - \rho_1^2}{1 - \rho_1^2}$$</div><div class="fcard"><span class="flabel">Durbin-Watson</span>$$\frac{\sum (e_t - e_{t-1})^2}{\sum e_t^2}$$</div></div>
<viz auto>
<p>Why should there be none in an efficient market? Because a predictable pattern would immediately be traded away. With private property or private equity nobody can do so: trading is slow and expensive, and values come from appraisers.</p>
<h3>What does it do to risk?</h3>
<table class="t"><tr><th>Autocorrelation</th><th>Volatility over T periods</th></tr>
<tr><td>+1</td><td>$T\sigma$</td></tr>
<tr><td>positive</td><td>more than $\sqrt{T}\,\sigma$</td></tr>
<tr><td>0</td><td>exactly $\sqrt{T}\,\sigma$</td></tr>
<tr><td>negative (mean reversion)</td><td>less than $\sqrt{T}\,\sigma$</td></tr></table>
<viz sqrt>
<p>In a smoothed series monthly volatility is low <i>and</i> autocorrelation is positive: annualising by √12 understates risk twice over.</p>`],
      ['st-test', 'Normality', 'Testing normality, and changing volatility', T`
<deal why>
<div class="fgrid"><div class="fcard"><span class="flabel">Jarque-Bera</span>$$JB = \frac{n}{6}\left(S^2 + \frac{K^2}{4}\right)$$</div><div class="fcard"><span class="flabel">Critical values</span><p>90%: 4.61; 95%: 5.99; 97.5%: 7.38; 99%: 9.21; 99.9%: 13.82</p></div></div>
<viz jb>
<p><b>Four steps:</b> choose the confidence level; look up the critical value; compute JB; reject normality if JB is larger. Squaring is necessary, otherwise negative skewness and positive kurtosis would cancel out.</p>
<h3>What does a standard deviation mean?</h3>
<table class="t"><tr><th>Distance from the mean</th><th>Within it, both sides</th><th>Beyond it, on one side</th></tr>
<tr><td>1σ</td><td>68.3%</td><td>15.9%</td></tr><tr><td>1.65σ</td><td>90.1%</td><td>4.9%</td></tr><tr><td>2σ</td><td>95.4%</td><td>2.3%</td></tr><tr><td>2.33σ</td><td>98.0%</td><td>1.0%</td></tr><tr><td>3σ</td><td>99.7%</td><td>0.13%</td></tr></table>
<p>Near the mean this is a usable approximation for real returns too; at 5–10σ it is wrong by orders of magnitude.</p>
<h3>GARCH, word by word</h3>
<p><b>Generalized</b>: past variances also count, not only shocks. <b>Autoregressive</b>: today’s value depends on yesterday’s. <b>Conditional</b>: depends on what has just happened. <b>Heteroskedastic</b>: variance changes. In the notation used here, p in GARCH(p, q) is the number of past variations and q that of autoregressive terms.</p>
<viz garch>
<p>In detail: <a href="#/cfa2q/timeseries">Time-Series Analysis</a>.</p>`],
      ['st-prac', 'In practice', 'How is it done in practice? Examining a track record', T`
<ol class="steps">
<li><b>Data</b><span class="who">analyst</span><p>60 months of returns of a credit fund. Mean 0.7% a month, volatility 0.9%.</p></li>
<li><b>First look</b><p>Only three negative months. This is not joy but suspicion.</p></li>
<li><b>Moments</b><p>Skewness −1.1, excess kurtosis 3.4.</p></li>
<li><b>Jarque-Bera</b><p>10 · (1.21 + 2.89) = 41.0, far above 5.99: not normal.</p></li>
<li><b>Autocorrelation</b><p>First order 0.45, Durbin-Watson 1.1: probably smoothed values.</p></li>
<li><b>Correction</b><span class="who">risk</span><p>Annual volatility is not 3.1%, but about 4.8%.</p></li>
<li><b>Correlation</b><p>Pearson with shares 0.15; with last month’s shares 0.40: the reaction is delayed.</p></li>
<li><b>Question to the manager</b><p>How are illiquid loans valued, and by whom?</p></li>
</ol>`],
    ],
    deals: {
      why: { w: 740, h: 290, aria: 'Three causes of non-normality', nodes: { A: { x: 115, y: 50, label: 'Autocorrelation', sub: 'returns continue', kind: 'mkt', w: 160 }, B: { x: 115, y: 140, label: 'Illiquidity', sub: 'few trades, appraisals', kind: 'mkt', w: 160 }, C: { x: 115, y: 230, label: 'Nonlinearity', sub: 'option-like payoff', kind: 'mkt', w: 160 }, N: { x: 600, y: 140, label: 'Non-normal returns', sub: 'skewness, fat tails', kind: 'me', w: 180 } }, edges: [{ from: 'A', to: 'N', label: 'extremes add up', color: 'c1' }, { from: 'B', to: 'N', label: 'jumps', color: 'c4' }, { from: 'C', to: 'N', label: 'asymmetry', color: 'c2' }], caption: 'If many small independent changes were added up, log returns would be close to normal. Each cause breaks one of these conditions.' },
    },
    viz: { mom: vizMom, logn: vizLogn, spear: vizSpear, beta: vizBeta, auto: vizAuto, sqrt: vizRoot, jb: vizJb, garch: vizGarch },
    qa: [
      ['Under what conditions can the past be used to estimate the future return distribution, and why is this harder for alternatives?', 'The distribution has to be stationary, and the sample large enough and representative. The two conflict: a long sample contains outdated periods. With alternatives, series are short, strategies and fund size change, and observed values are often appraisals, so even the measured past is distorted.', ['stationary', 'large sample', 'conflict of the two']],
      ['Why are log returns preferred for modelling?', 'They are additive over time, and the normal distribution is preserved under addition but not under multiplication: so log returns may be normal over every interval. They also have no lower limit, while a simple return cannot be below −100%. If log returns are normal, 1 + R is lognormal.', ['additive', 'normal at every horizon', 'no lower limit']],
      ['How does positive autocorrelation influence measured risk?', 'Extreme returns tend to be followed by similar ones, so long-term dispersion is larger than the square-root rule gives. If it comes from smoothing, short-term volatility is itself understated. Annualising a smoothed monthly volatility by the square root of 12 therefore underestimates risk in two ways, and correlation with markets, too.', ['more than √T', 'smoothing', 'understated twice']],
      ['Name three causes of non-normal returns in alternatives.', 'Autocorrelation: moves continue, so extremes accumulate. Illiquidity: prices depend on a few participants and on appraisals. Nonlinearity: with option-like payoffs or dynamic strategies, sensitivity to the underlying changes, so the distribution becomes skewed.', ['autocorrelation', 'illiquidity', 'nonlinearity']],
      ['What does the Jarque-Bera test examine, and how is its result interpreted?', 'It compares sample skewness and excess kurtosis with zero, the values of the normal distribution, weighted by the number of observations. Above the critical value of the chi-square distribution with two degrees of freedom normality is rejected. Below it we only fail to reject: with a small sample this may be due to low power.', ['skewness and kurtosis', 'chi-square, 2', 'not rejected ≠ proved']],
    ],
    probs: [
      ['Moments', 'Returns −6%, 2%, 4%, 8% with equal probability. Expected return, variance (from probabilities), standard deviation, skewness?', [
        ['Mean', T`$$\frac{-6 + 2 + 4 + 8}{4} = 2\%$$`],
        ['Variance', T`$$\frac{64 + 0 + 4 + 36}{4} = 26\ (\%^2),\quad \sigma = 5.10\%$$`],
        ['Skewness', T`$$\frac{(-512 + 0 + 8 + 216)/4}{5.10^3} = \frac{-72}{132.6} = -0.54$$`]]],
      ['Beta', 'Covariance of a fund with the market is 0.0045; market volatility is 15%, that of the fund 10%. Beta and correlation?', [
        ['Beta', T`$$\frac{0.0045}{0.15^2} = 0.20$$`],
        ['Correlation', T`$$\frac{0.0045}{0.10\cdot 0.15} = 0.30$$`],
        ['Check', T`$$\beta = 0.30\cdot\frac{0.10}{0.15} = 0.20$$`]]],
      ['Spearman', 'Ranks of five funds this year and last year: (1, 2, 3, 4, 5) and (2, 1, 5, 3, 4). Rank correlation?', [
        ['Squared differences', T`$$1 + 1 + 4 + 1 + 1 = 8$$`],
        ['Formula', T`$$1 - \frac{6\cdot 8}{5\cdot 24} = 0.60$$`],
        ['Meaning', 'Some persistence of performance, but five observations prove little.']]],
      ['Partial autocorrelation', 'First-order autocorrelation is 0.5, second-order is 0.34. Partial second-order? Approximate Durbin-Watson?', [
        ['Partial', T`$$\frac{0.34 - 0.25}{1 - 0.25} = 0.12$$`],
        ['Durbin-Watson', T`$$2(1 - 0.5) = 1.0$$`],
        ['Meaning', 'A clear trend from one period to the next, and a small additional effect from two periods back.']]],
      ['Jarque-Bera and time', 'A fund has 48 monthly returns with skewness −0.8 and excess kurtosis 1.5; monthly volatility 2%. Is it normal at 95%? Annual volatility if there is no autocorrelation?', [
        ['JB', T`$$\frac{48}{6}\left(0.64 + \frac{2.25}{4}\right) = 9.62$$`],
        ['Decision', T`$$9.62 \gt 5.99 \;\Rightarrow\; \text{normality is rejected}$$`],
        ['Annual', T`$$2\%\cdot\sqrt{12} = 6.9\%$$`]]],
    ],
    mcq: [
      ['The first central moment is:', ['always zero', 'the mean', 'the variance', 'always one'], 0, 'Positive and negative deviations from the mean cancel by definition. The mean itself is the first raw moment.'],
      ['Excess kurtosis of the normal distribution:', ['0', '3', '1', '−3'], 0, 'Its kurtosis is 3.'],
      ['A leptokurtic distribution has:', ['fatter tails than the normal', 'thinner tails', 'no tails', 'necessarily negative skewness'], 0, 'More observations lie in the centre and at the edges. This says nothing about symmetry.'],
      ['If log returns are normal, 1 + R is:', ['lognormal', 'normal', 'uniform', 'chi-square'], 0, 'By definition a variable is lognormal if its logarithm is normally distributed: ln(1 + R).'],
      ['Which measure is the least sensitive to a single extreme return?', ['Spearman rank correlation', 'Pearson correlation', 'covariance', 'kurtosis'], 0, 'It uses only the ranks. Whether the largest value is 10% or 100% makes no difference.'],
      ['Correlation 0.4, fund volatility 12%, market volatility 16%. Beta:', ['0.30', '0.53', '0.40', '0.05'], 0, '0.4 · 12/16.'],
      ['Daily volatility 1%, no autocorrelation. Over 25 days:', ['5%', '25%', '1%', '2.5%'], 0, '1% · √25.'],
      ['With perfect positive autocorrelation, volatility over 9 periods is:', ['9σ', '3σ', 'σ', '81σ'], 0, 'All returns move in the same direction, so standard deviations add up. With independent returns it would be √9 = 3 times.'],
      ['A Durbin-Watson statistic of 0.9 suggests:', ['positive autocorrelation', 'negative autocorrelation', 'no autocorrelation', 'normality'], 0, 'Well below 2.'],
      ['First-order autocorrelation 0.6, second-order 0.36. Partial second-order:', ['0', '0.36', '0.6', '−0.36'], 0, 'The first order explains it entirely.'],
      ['Jarque-Bera is 4.2, the critical value 5.99. Then:', ['normality cannot be rejected', 'normality is proved', 'normality is rejected', 'the test is invalid'], 0, 'The value is below the critical one, so there is not enough evidence against normality. It does not prove normality.'],
      ['The word “conditional” in GARCH refers to the fact that:', ['variance depends on the recent past', 'the sample is conditional on survivors', 'the mean is zero', 'variance is constant'], 0, 'Tomorrow’s variance is calculated from the last squared return and the last variance.'],
    ],
    sum: {
      formulas: [['sample variance', T`$\frac{\sum(R_t - \bar{R})^2}{n - 1}$`, ''], ['beta', T`$\sigma_{im}/\sigma_m^2$`, ''], ['Spearman', T`$1 - \frac{6\sum d_i^2}{n(n^2-1)}$`, 'd: difference of ranks'], ['square-root rule', T`$\sigma_T = \sigma\sqrt{T}$`, 'without autocorrelation'], ['Jarque-Bera', T`$\frac{n}{6}(S^2 + K^2/4)$`, 'chi-square, 2 degrees of freedom']],
      mistakes: [['Kurtosis 3 = fat tails.', 'It is exactly that of the normal.'], ['Correlation and beta are the same.', 'Beta also contains the ratio of volatilities.'], ['√12 is always right.', 'Only without autocorrelation.'], ['Not rejected = normal.', 'Perhaps there are simply too few data.']],
      terms: [['ex ante / ex post', 'expected / realised'], ['mean absolute deviation', 'average distance from the mean'], ['idiosyncratic risk', 'can be diversified away'], ['mean reversion', 'a high value tends to be followed by a lower one'], ['outlier', 'extreme observation'], ['homoskedasticity', 'constant variance']],
      goals: [['Distributions and moments', '<a href="#st-mom">Part 1</a>, T1–T2, P1'], ['Covariance, correlation, beta', '<a href="#st-co">Part 2</a>, P2–P3'], ['Autocorrelation, time', '<a href="#st-time">Part 3</a>, T3, P4'], ['Normality, GARCH', '<a href="#st-test">Part 4</a>, T4–T5, P5']],
      note: 'Belongs to the introductory topic of CAIA Level I, in 2026 and 2027 alike. Previous: <a href="#/caia1in/quant">Quantitative Foundations</a>. Next: <a href="#/caia1in/econ">Foundations of Financial Economics</a>.',
    },
    defs: { R: ['Return', ''], mu: ['Expected return', ''], Rb: ['Sample mean', ''], s: ['Standard deviation', 'Volatility.'], sT: ['Standard deviation over T periods', ''], cv: ['Covariance', ''], rho: ['Correlation', ''], r1: ['First-order autocorrelation', ''], r2: ['Second-order autocorrelation', ''], beta: ['Beta', 'Sensitivity to the market.'], d: ['Difference of ranks', ''], n: ['Number of observations', ''], S: ['Skewness of the sample', ''], K: ['Excess kurtosis of the sample', ''], T: ['Number of periods', ''], w: ['Constant of GARCH', ''], e: ['Value of the examined series', 'Return or residual.'] },
    symbols: [['R', 'R'], ['R_t', 'R'], ['R_{t-k}', 'R'], ['\\mu', 'mu'], ['\\bar{R}', 'Rb'], ['\\sigma', 's'], ['\\sigma_i', 's'], ['\\sigma_j', 's'], ['\\sigma_m', 's'], ['\\sigma_T', 'sT'], ['\\sigma_{im}', 'cv'], ['\\sigma_{ij}', 'cv'], ['\\rho', 'rho'], ['\\rho_{ij}', 'rho'], ['\\rho_{im}', 'rho'], ['\\rho_1', 'r1'], ['\\rho_2', 'r2'], ['\\rho_k', 'r1'], ['\\beta', 'beta'], ['\\beta_i', 'beta'], ['d_i^2', 'd'], ['n', 'n'], ['S^2', 'S'], ['K^2', 'K'], ['T', 'T'], ['\\omega', 'w'], ['e_t', 'e'], ['e_t^2', 'e']],
    terms: [['regression', 'Fitting a line to data.'], ['chi-square', 'Distribution of a sum of squared standard normal variables.'], ['power', 'Probability that the test recognises a false hypothesis.'], ['smoothed', 'Values follow the truth only with a delay.'], ['wealth ratio', 'Final value divided by starting value.']],
  });
})();
