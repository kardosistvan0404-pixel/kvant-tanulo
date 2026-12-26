/* FRM Part I · Quantitative Analysis · Nonstationary Time Series
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTrend(root) {
    const f = frame(root, 'Linear or log-linear trend?', '40 quarters of a growing loan portfolio. Two trend models and their forecasts.');
    const g = slider(f.ctr, { label: 'True growth a quarter', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Scatter around the trend', min: 0, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Forecast horizon (quarters)', min: 0, max: 40, step: 2, value: 20, format: n0 }, upd);
    const R = rng(8), E = Array.from({ length: 40 }, () => normal(R));
    function upd() {
      const Y = E.map((e, i) => 10 * Math.exp(g.value * (i + 1) + s.value * e)), t = Y.map((_, i) => [i + 1]), a = mols(t, Y), b = mols(t, Y.map(Math.log)), N = 40 + h.value, sm = b.mse, L = x => a.b[0] + a.b[1] * x, G = x => Math.exp(b.b[0] + b.b[1] * x + sm / 2), top = Math.max(...Y, L(N), G(N)) * 1.05, X = linspace(1, N, 80);
      draw(f.plot, { height: 230, x: { domain: [0, N + 0.5], label: 'Quarter', format: n0 }, y: { domain: [0, top], label: 'Portfolio (billion)', format: n0 }, legend: [{ label: 'linear trend', color: C2 }, { label: 'log-linear trend', color: C4 }], series: [{ type: 'points', data: Y.map((y, i) => [i + 1, y]), color: C1, r: 3 }, { type: 'line', data: X.map(x => [x, Math.max(0, L(x))]), color: C2, width: 2.6 }, { type: 'line', data: X.map(x => [x, G(x)]), color: C4, width: 2.6 }, { type: 'vline', value: 40, color: MUTED }] });
      f.out.innerHTML = `<span>In quarter ${N}: linear <b>${n1(L(N))}</b>, log-linear <b>${n1(G(N))}</b></span><span>Estimated growth: <b>${p2(b.b[1])}</b></span>`;
      explain(f.calc, [
        ['Linear: constant amount per quarter:', T`\hat T_t = ${F(a.b[0], 2)} + ${FP(a.b[1], 3)}\,t`],
        ['Log-linear: constant growth rate:', T`\ln Y_t = ${F(b.b[0], 2)} + ${FP(b.b[1], 4)}\,t`],
        ['Turning back from logarithms requires half the variance:', T`E[Y] = e^{\hat\delta_0 + \hat\delta_1t + s^2/2}`],
        ['In the sample both fit similarly well; in the forecast they drift far apart.', null],
      ]);
    }
    upd();
  }

  function vizSeason(root) {
    const f = frame(root, 'Seasonal dummies', 'Claims of an insurer by quarter, eight years. Estimated with a constant and three dummies.');
    const w = slider(f.ctr, { label: 'Winter effect (Q1)', min: -5, max: 15, step: 0.5, value: 8, format: s1 }, upd);
    const su = slider(f.ctr, { label: 'Summer effect (Q3)', min: -10, max: 10, step: 0.5, value: -4, format: s1 }, upd);
    const s = slider(f.ctr, { label: 'Noise', min: 0, max: 6, step: 0.5, value: 2, format: n1 }, upd);
    const R = rng(33), E = Array.from({ length: 32 }, () => normal(R));
    function upd() {
      const Y = E.map((e, i) => 20 + [w.value, 0, su.value, 0][i % 4] + s.value * e), q = [0, 1, 2, 3].map(k => mean(Y.filter((_, i) => i % 4 === k))), fit = Y.map((_, i) => q[i % 4]), sse = Y.reduce((u, y, i) => u + (y - fit[i]) ** 2, 0), my = mean(Y), sst = Y.reduce((u, y) => u + (y - my) ** 2, 0), Fv = sse > 1e-9 ? ((sst - sse) / 3) / (sse / 28) : 9999;
      draw(f.plot, { height: 210, x: { domain: [0, 33], label: 'Quarter', format: n0 }, y: { domain: [0, 45], label: 'Claims (million)', format: n0 }, legend: [{ label: 'seasonal model', color: C2 }], series: [{ type: 'line', data: fit.map((y, i) => [i + 1, y]), color: C2, width: 2.4, dash: true }, { type: 'line', data: Y.map((y, i) => [i + 1, y]), color: C1, width: 2 }, { type: 'points', data: Y.map((y, i) => [i + 1, y]), color: C1, r: 3 }] });
      f.out.innerHTML = `<span>Averages Q1 to Q4: <b>${q.map(n1).join(', ')}</b></span><span>F-test for seasonality: <b>${Fv > 9998 ? 'very large' : n1(Fv)}</b> (critical 2.95): <b>${Fv > 2.95 ? 'season exists' : 'no evidence'}</b></span>`;
      explain(f.calc, [
        ['Base quarter Q4; the constant is its average:', T`\hat\delta = ${F(q[3], 1)}`],
        ['Dummy coefficients are the differences from it:', T`\hat\gamma_1 = ${F(q[0] - q[3], 1)},\ \hat\gamma_2 = ${F(q[1] - q[3], 1)},\ \hat\gamma_3 = ${F(q[2] - q[3], 1)}`],
        ['Four dummies plus a constant would be perfectly collinear: always one dummy fewer than seasons.', null],
      ]);
    }
    upd();
  }

  function vizRw(root) {
    const f = frame(root, 'Random walk against mean reversion', 'Same shocks, different memory. Six paths.');
    const p = slider(f.ctr, { label: 'φ', min: 0.8, max: 1, step: 0.01, value: 1, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Drift per step', min: 0, max: 0.3, step: 0.05, value: 0, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'New draw', min: 1, max: 20, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const X = linspace(0, 200, 100), v = t => (p.value === 1 ? t : (1 - p.value ** (2 * t)) / (1 - p.value ** 2)), m = t => (p.value === 1 ? d.value * t : d.value * (1 - p.value ** t) / (1 - p.value)), S = [0, 1, 2, 3, 4, 5].map(k => { const R = rng(s.value * 50 + k); let y = 0; const o = [[0, 0]]; for (let t = 1; t <= 200; t++) { y = d.value + p.value * y + normal(R); if (t % 2 === 0) o.push([t, Math.max(-45, Math.min(95, y))]); } return o; }), lo = -45, hi = d.value ? 95 : 45;
      draw(f.plot, { height: 230, x: { domain: [0, 200], label: 'Time', format: n0 }, y: { domain: [lo, hi], label: 'Y', format: n0 }, legend: [{ label: '±2 standard deviations', color: C2 }], series: S.map(o => ({ type: 'line', data: o.map(([t, y]) => [t, Math.min(hi, y)]), color: C1, width: 1.6 })).concat([1, -1].map(g => ({ type: 'line', data: X.map(t => [t, Math.max(lo, Math.min(hi, m(t) + g * 2 * Math.sqrt(v(t))))]), color: C2, width: 2.4, dash: true }))) });
      f.out.innerHTML = `<span>Variance after 200 steps: <b>${n1(v(200))}</b></span><span>${p.value === 1 ? 'Unit root: the variance grows without limit' : `Limit of the variance: <b>${n1(1 / (1 - p.value ** 2))}</b>`}</span>`;
      explain(f.calc, [
        ['Variance of a random walk:', T`\text{Var}(Y_t) = t\,\sigma^2`],
        ['Shocks remain in the level for ever; the best forecast is the last value, plus drift. Whoever sees only 50 points can hardly tell φ = 0.97 from φ = 1.', null],
      ]);
    }
    upd();
  }

  function vizSpur(root) {
    const f = frame(root, 'Spurious regression', 'Two random walks which have nothing to do with one another. 100 observations; 300 repetitions.');
    const s = slider(f.ctr, { label: 'Pair shown', min: 1, max: 40, step: 1, value: 4, format: n0 }, upd);
    let diff = false; button(f, 'Levels or changes', () => { diff = !diff; upd(); });
    const mk = k => { const R = rng(k * 91 + 5); let a = 0, b = 0; const A = [], B = []; for (let i = 0; i < 101; i++) { a += normal(R); b += normal(R); A.push(a); B.push(b); } return [A, B]; }, dd = v => v.slice(1).map((x, i) => x - v[i]);
    const res = D => { const x = D[0], y = D[1], mx = mean(x), my = mean(y), n = x.length; let sxx = 0, sxy = 0, syy = 0; x.forEach((v, i) => { sxx += (v - mx) ** 2; sxy += (v - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }); const r2 = sxy * sxy / sxx / syy; return { t: Math.sign(sxy) * Math.sqrt(r2 * (n - 2) / (1 - r2)), r2 }; };
    const all = Array.from({ length: 300 }, (_, k) => { const D = mk(k + 1); return [Math.abs(res(D).t) > 1.98, Math.abs(res(D.map(dd)).t) > 1.98]; }), sh = [0, 1].map(j => all.filter(a => a[j]).length / 300);
    function upd() {
      let D = mk(s.value); if (diff) D = D.map(dd); const q = res(D), V = D[0].concat(D[1]), a = Math.min(...V), b = Math.max(...V);
      draw(f.plot, { height: 210, x: { domain: [0, 101], label: 'Time', format: n0 }, y: { domain: [a - 1, b + 1], label: diff ? 'Change' : 'Level', format: n0 }, legend: [{ label: 'series A', color: C1 }, { label: 'series B', color: C2 }], series: D.map((v, j) => ({ type: 'line', data: v.map((y, i) => [i, y]), color: j ? C2 : C1, width: 2 })) });
      f.out.innerHTML = `<span>This pair: t = <b>${n1(q.t)}</b>, R² = <b>${p0(q.r2)}</b></span><span>“Significant” among 300 pairs: levels <b>${p0(sh[0])}</b>, changes <b>${p0(sh[1])}</b></span>`;
      explain(f.calc, [
        ['Expected with correct inference:', T`5\%`],
        ['With two independent random walks the usual t-test finds a connection in most cases. The remedy: use changes instead of levels (unless the series are cointegrated, that is, share a common long-run path).', null],
      ]);
    }
    upd();
  }

  function vizAdf(root) {
    const f = frame(root, 'Unit root test (Dickey–Fuller)', 'ΔYₜ = δ + γ·Yₜ₋₁ + εₜ. H₀: γ = 0, i.e. φ = 1.');
    const p = slider(f.ctr, { label: 'True φ', min: 0.7, max: 1, step: 0.01, value: 0.94, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Observations', min: 50, max: 500, step: 50, value: 200, format: n0 }, upd);
    const cv = T => -2.8621 - 2.738 / T - 8.36 / T / T;
    function upd() {
      const R = rng(515), Y = [0]; for (let i = 0; i < n.value; i++) Y.push(p.value * Y[i] + normal(R)); const m = mols(Y.slice(0, -1).map(y => [y]), Y.slice(1).map((y, i) => y - Y[i])), c = cv(n.value);
      let k = 0; for (let j = 0; j < 200; j++) { const Q = rng(j * 7 + 3); let y = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0; for (let i = 0; i < n.value; i++) { const x = y; y = p.value * y + normal(Q); const d = y - x; sx += x; sy += d; sxx += x * x; sxy += x * d; syy += d * d; } const N = n.value, a = sxx - sx * sx / N, b = sxy - sx * sy / N, q = syy - sy * sy / N, g = b / a; if (g / Math.sqrt((q - g * b) / (N - 2) / a) < c) k++; }
      draw(f.plot, { height: 210, x: { domain: [0, n.value], label: 'Time', format: n0 }, y: { domain: [Math.min(...Y) - 1, Math.max(...Y) + 1], label: 'Y', format: n0 }, series: [{ type: 'line', data: Y.map((y, i) => [i, y]), color: C1, width: 1.8 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>γ̂ = <b>${n3(m.b[1])}</b>, t = <b>${n2(m.t[1])}</b> (critical <b>${n2(c)}</b>)</span><span><b>${m.t[1] < c ? 'Unit root rejected' : 'Unit root not rejected'}</b></span><span>Rejections in 200 repetitions: <b>${p0(k / 200)}</b></span>`;
      explain(f.calc, [
        ['Relationship with the AR coefficient:', T`\hat\gamma = \hat\phi - 1 = ${F(m.b[1], 3)}\ \Rightarrow\ \hat\phi = ${F(1 + m.b[1], 3)}`],
        ['Test statistic:', T`\frac{${F(m.b[1], 3)}}{${F(m.se[1], 3)}} = ${F(m.t[1], 2)}`],
        ['The critical value is not −1.645 but about −2.87: under H₀ the statistic does not follow a t distribution. The test has little power if φ is close to one.', null],
      ]);
    }
    upd();
  }

  function vizFan(root) {
    const f = frame(root, 'Forecast intervals', 'Series at 100 today. Shocks with σ = 2 per period.');
    const d = slider(f.ctr, { label: 'Drift per period', min: -1, max: 1, step: 0.1, value: 0.5, format: s1 }, upd);
    const h = slider(f.ctr, { label: 'Horizon', min: 1, max: 40, step: 1, value: 16, format: n0 }, upd);
    function upd() {
      const X = Array.from({ length: 41 }, (_, i) => i), rw = k => 2 * Math.sqrt(k);
      draw(f.plot, { height: 230, x: { domain: [0, 40], label: 'Periods ahead', format: n0 }, y: { domain: [30, 170], label: 'Forecast', format: n0 }, legend: [{ label: 'random walk with drift', color: C1 }, { label: 'stationary around a trend', color: C2 }], series: [band(X, k => 100 + d.value * k - 1.96 * rw(k), k => 100 + d.value * k + 1.96 * rw(k), C1), { type: 'line', data: X.map(k => [k, 100 + d.value * k]), color: C1, width: 3 }, { type: 'line', data: X.slice(1).map(k => [k, 100 + d.value * k + 1.96 * 2]), color: C2, width: 2.4, dash: true }, { type: 'line', data: X.slice(1).map(k => [k, 100 + d.value * k - 1.96 * 2]), color: C2, width: 2.4, dash: true }, { type: 'vline', value: h.value, color: C4 }] });
      const m = 100 + d.value * h.value;
      f.out.innerHTML = `<span>Forecast: <b>${n1(m)}</b></span><span>Random walk: <b>${n1(m - 1.96 * rw(h.value))}</b> to <b>${n1(m + 1.96 * rw(h.value))}</b></span><span>Trend with white noise: <b>${n1(m - 3.92)}</b> to <b>${n1(m + 3.92)}</b></span>`;
      explain(f.calc, [
        ['Random walk, forecast error after h steps:', T`\sigma\sqrt h = 2\sqrt{${h.value}} = ${F(rw(h.value), 2)}`],
        ['95% interval:', T`${F(m, 1)} \pm 1.96\cdot ${F(rw(h.value), 2)}`],
        ['The point forecast is identical, the uncertainty completely different. This is why it matters whether a trend is deterministic or stochastic.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/nonstationary', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 11',
    title: 'Nonstationary Time Series',
    lead: 'Share prices, loan volumes and exchange rates do not return to a fixed mean. They have trends, seasons or a memory that never fades. Whoever treats them like stationary series finds connections that do not exist.',
    tex: T`Y_t = \htmlClass{c-beta}{1}\cdot Y_{t-1} + \htmlClass{c-prem}{\epsilon_t}`,
    legend: [['c-beta', 'unit root: nothing is forgotten'], ['c-prem', 'every shock is permanent']],
    story: [
      ['ns-tr', '<path d="M8 54 L110 14" stroke="var(--hero-accent)" stroke-width="4"/><path d="M8 50 L22 52 L36 40 L50 42 L64 30 L78 34 L92 18 L110 18" fill="none" stroke="currentColor" stroke-width="4"/>', 'Trends', 'Growing by amount or by rate'],
      ['ns-se', '<path d="M6 40 C14 10 22 10 30 40 S46 68 54 40 S70 10 78 40 S94 66 102 40" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="22" cy="18" r="6" fill="var(--hero-accent)"/><circle cx="70" cy="18" r="6" fill="var(--hero-accent)"/>', 'Seasonality', 'Every winter again'],
      ['ns-ur', '<path d="M8 40 L18 34 L26 44 L36 30 L46 34 L56 20 L64 26 L76 12 L88 18 L98 8 L112 14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M8 40 C30 26 70 14 112 2 M8 40 C30 50 70 58 112 62" stroke="var(--hero-accent)" stroke-width="3" fill="none" stroke-dasharray="6 4"/>', 'Unit roots', 'The drunkard’s walk'],
      ['ns-fc', '<path d="M10 32 H40" stroke="currentColor" stroke-width="5"/><path d="M40 32 L112 6 V58 Z" fill="var(--hero-accent)" opacity=".6"/>', 'Forecasting', 'The growing funnel'],
    ],
    secs: [
      ['ns-theory', '0. Theory', 'Three ways of not being stationary', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Time trend</b><p>Mean that changes predictably with time.</p></div>
<div><b>Seasonality</b><p>Pattern that repeats at fixed intervals.</p></div>
<div><b>Random walk</b><p>Yesterday’s value plus a shock.</p></div>
<div><b>Drift</b><p>Constant average step of a random walk.</p></div>
<div><b>Unit root</b><p>Property of series whose shocks never fade.</p></div>
<div><b>Differencing</b><p>Forming changes: ΔYₜ = Yₜ − Yₜ₋₁.</p></div>
<div><b>Spurious regression</b><p>Apparent relationship between unrelated series.</p></div>
<div><b>ADF test</b><p>Augmented Dickey–Fuller test for a unit root.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Karl Pearson asked in the journal Nature in 1905 how far a drunkard would be from his starting point after n steps; the answer is: on the order of √n. In 1926 Udny Yule was astonished at “nonsense correlations”, such as between church marriages and mortality. Clive Granger and Paul Newbold showed in 1974 that random walks systematically produce such results; Granger received the Nobel Prize for this line of work in 2003. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: which kind of cure?</h3>
<table class="t"><thead><tr><th>Cause</th><th>Cure</th></tr></thead><tbody>
<tr><td>Deterministic trend</td><td>model the trend, continue with the residuals</td></tr>
<tr><td>Seasonality</td><td>dummies, or differences from the same season of the previous year</td></tr>
<tr><td>Unit root</td><td>differences</td></tr>
</tbody></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The trend continues.</b> The bravest assumption of all; exponential growth always ends sometime.</p>
<p><b>2. What remains is stationary.</b> If residuals still show a pattern, add AR terms: trend plus season plus cycle.</p>
<p><b>3. The season is stable.</b> Holidays move, habits change.</p>
<p><b>4. No structural breaks.</b> A single jump in the level looks almost like a unit root in tests.</p>
</div>`],
      ['ns-tr', '1. Trends', 'Growing by amount or by rate', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Linear</span>$$Y_t = \delta_0 + \delta_1t + \epsilon_t$$</div><div class="fcard"><span class="flabel">Log-linear</span>$$\ln Y_t = \delta_0 + \delta_1t + \epsilon_t$$</div><div class="fcard"><span class="flabel">Quadratic</span>$$Y_t = \delta_0 + \delta_1t + \delta_2t^2 + \epsilon_t$$</div></div>
<viz vizTrend>
<p>If the residuals are not white noise, ordinary t-statistics are invalid, and the R² of a trend model is always close to 100% for long series: no proof of quality.</p>`],
      ['ns-se', '2. Seasonality', 'Every winter again', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Season with s periods: s − 1 dummies</span>$$Y_t = \delta + \gamma_1I_{1t} + \dots + \gamma_{s-1}I_{s-1,t} + \epsilon_t$$</div></div>
<viz vizSeason>
<p>The same technique captures day-of-week effects and holidays. Trend, season and AR terms can be combined in one regression; in this case the coefficient of the trend is no longer the growth directly, but must be divided by $1 - \phi$.</p>`],
      ['ns-ur', '3. Unit roots', 'The drunkard’s walk', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Random walk with drift</span>$$Y_t = \delta + Y_{t-1} + \epsilon_t$$</div><div class="fcard"><span class="flabel">Variance</span>$$\text{Var}(Y_t) = t\sigma^2$$</div><div class="fcard"><span class="flabel">Difference</span>$$\Delta Y_t = \delta + \epsilon_t$$</div></div>
<viz vizRw>
<p>Unit roots cause three problems: estimators follow strange distributions, unrelated series seem related, and forecasts do not return to a mean.</p>
<viz vizSpur>
<viz vizAdf>
<p>The augmented test adds lagged differences so that residuals become white noise, and a constant or trend if the alternative contains them:</p>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">ADF regression</span>$$\Delta Y_t = \gamma Y_{t-1} + (\delta_0 + \delta_1t) + \lambda_1\Delta Y_{t-1} + \dots + \lambda_p\Delta Y_{t-p} + \epsilon_t$$</div></div>
<p>Critical 5% values for large samples: −1.94 without constant, −2.86 with constant, −3.41 with constant and trend. The test is one-sided. If H₀ is not rejected, take differences and test again. If a season has a unit root, use $Y_t - Y_{t-s}$.</p>`],
      ['ns-fc', '4. Forecasting', 'The growing funnel', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Trend</span>$$E_T[Y_{T+h}] = \delta_0 + \delta_1(T+h)$$</div><div class="fcard"><span class="flabel">Log-linear</span>$$e^{\delta_0+\delta_1(T+h)+\sigma^2/2}$$</div><div class="fcard"><span class="flabel">Random walk</span>$$E_T[Y_{T+h}] = Y_T + \delta h$$</div></div>
<viz vizFan>
<p>With seasonal dummies, the coefficient of the season into which T + h falls is added. For a log-linear model the interval is formed for the logarithm, and its limits are then exponentiated.</p>`],
      ['ns-prac', 'In practice', 'Forecasting deposits of a bank', T`
<ol class="steps">
<li><b>Draw level and logarithm</b><span class="who">treasury</span><p>Constant growth is a straight line on the log scale.</p></li>
<li><b>Mark events</b><span class="who">treasury</span><p>Takeovers, changes in definitions, crises: breaks, not trends.</p></li>
<li><b>Season</b><span class="who">quant</span><p>Pay days, tax dates, year-end.</p></li>
<li><b>ADF test</b><span class="who">quant</span><p>With constant or trend, as suits the picture; choose lags by AIC.</p></li>
<li><b>Difference if necessary</b><span class="who">quant</span><p>Usually growth rates; once is almost always enough.</p></li>
<li><b>Model the rest</b><span class="who">quant</span><p>ARMA for the changes.</p></li>
<li><b>Funnel</b><span class="who">treasury</span><p>Forecast with intervals; the lower limit is the liquidity plan.</p></li>
<li><b>Sanity check</b><span class="who">ALCO</span><p>Would the bank be larger than the whole market in ten years?</p></li>
</ol>`],
    ],
    viz: { vizTrend, vizSeason, vizRw, vizSpur, vizAdf, vizFan },
    qa: [
      ['Name three sources of non-stationarity and the appropriate treatment.', 'Deterministic trends: estimate the trend and analyse the residuals. Seasonality: dummies for all but one season, or seasonal differences. Unit roots: take first differences, with prices usually log differences, i.e. returns. Treating a unit root by subtracting a fitted trend does not make the series stationary; differencing a pure trend series creates unnecessary MA terms.', ['trend: detrend', 'season: s − 1 dummies', 'unit root: difference']],
      ['How do linear and log-linear trend models differ, and what must be observed in forecasts?', 'The linear one grows by a constant amount, so its growth rate falls over time; the log-linear one by a constant rate. In-sample they may be equally good, long forecasts differ greatly. When converting a log forecast into levels, half the residual variance has to be added in the exponent, since the mean of a lognormal variable lies above e to the mean of the logarithm.', ['amount / rate', 'extrapolation', '+ σ²/2']],
      ['What is a unit root, and which problems does it cause?', 'In a series with a unit root shocks are permanent; the simplest case is the random walk with φ = 1. Variance grows with time, there is no mean to return to. Estimated coefficients have non-standard distributions, and regressions of independent series of this kind usually look significant (spurious regression). Forecast intervals widen without limit.', ['permanent shocks', 'spurious regression', 'growing variance']],
      ['Describe the augmented Dickey–Fuller test.', 'The change of the series is regressed on its lagged level, possibly a constant and trend, and lagged changes that remove autocorrelation. The null hypothesis is a coefficient of zero on the level, that is a unit root; the alternative is a negative one, i.e. stationarity. The t-statistic is compared with special, more negative critical values, about −2.86 with a constant. Rejecting means stationary.', ['level coefficient', 'H₀: unit root', 'special critical values']],
      ['Compare h-step forecasts of a trend-stationary series and a random walk with drift.', 'The point forecasts may be the same line. For the trend-stationary series the error variance remains bounded, and deviations of today’s value from the trend fade. For the random walk the forecast starts at the last value, and the standard deviation of the error grows with the root of h. Long-term risk is thus fundamentally different.', ['same line', 'bounded variance', '√h']],
    ],
    probs: [
      ['Trends (3 points)', 'Linear: Y = 10 + 0.5t. Log-linear: ln Y = 2.35 + 0.03t, residual σ = 6%. Forecasts for t = 60?', [
        ['Linear', T`$$10 + 30 = 40$$`],
        ['Log-linear', T`$$e^{2.35 + 1.8 + 0.0018} = 63.5$$`],
        ['Remark', 'The correction σ²/2 matters little here, the model choice a lot.']]],
      ['Season (3 points)', 'Y = 20 + 8·Q1 + 1·Q2 − 4·Q3 (million; base Q4). Averages of the four quarters? Forecast for the next Q1 with σ = 2, 95%?', [
        ['Averages', T`$$28,\ 21,\ 16,\ 20$$`],
        ['Interval', T`$$28 \pm 3.92 = [24.1;\ 31.9]$$`]]],
      ['ADF (3 points)', 'ΔY = 0.3 − 0.06Yₜ₋₁, standard error 0.018, critical value −2.88. Statistic, decision, implied φ and mean?', [
        ['Statistic', T`$$-0.06/0.018 = -3.33 \lt -2.88:\ \text{unit root rejected}$$`],
        ['Values', T`$$\phi = 0.94,\quad \mu = 0.3/0.06 = 5$$`]]],
      ['Random walk (2 points)', 'Y₀ = 100, drift 0.5, σ = 2. Forecast and 95% interval for h = 16?', [
        ['Mean', T`$$108$$`],
        ['Interval', T`$$108 \pm 1.96\cdot 8 = [92.3;\ 123.7]$$`]]],
      ['Spurious? (2 points)', 'A regression of two price indices in levels: R² = 88%, t = 27, residuals with autocorrelation 0.96. What do you conclude, what do you do?', [
        ['Conclusion', 'Residuals look like a random walk: probably a spurious regression, t invalid.'],
        ['Action', 'Test for unit roots; regress returns on returns; test for cointegration if a long-run link is plausible.']]],
    ],
    mcq: [
      ['A random walk without drift has a variance that:', ['grows linearly with time', 'is constant', 'falls', 'grows with the root of time'], 0, 'The standard deviation grows with the root.'],
      ['Monthly data with seasonality and a constant require how many dummies?', ['11', '12', '13', '4'], 0, 'Eleven dummies plus the constant describe twelve months. A twelfth would lead to perfect collinearity.'],
      ['In a log-linear trend model, δ₁ = 0.02 means:', ['growth of about 2% per period', 'growth of 0.02 units per period', 'a variance of 2%', 'a half-life of 2 periods'], 0, 'The logarithm grows by 0.02 each period, thus the level by e^0.02 − 1 ≈ 2%.'],
      ['The null hypothesis of the ADF test is:', ['the series has a unit root', 'the series is stationary', 'there is no trend', 'the residuals are normal'], 0, 'Rejection therefore speaks for stationarity. This is contrary to the feeling that the normal state is being tested.'],
      ['ADF statistic −3.6, critical value −2.86. You conclude:', ['stationary', 'unit root', 'seasonality', 'nothing'], 0, 'The value is below the critical one (more negative), so the unit root is rejected.'],
      ['The best treatment of a random walk is:', ['taking first differences', 'subtracting the mean', 'adding dummies', 'squaring'], 0, 'The change is only the shock and thus stationary. Subtracting the mean does not help because there is no fixed mean.'],
      ['Regressing two independent random walks on each other often results in:', ['a high R² and significant t-statistics', 'a slope of exactly zero', 'white noise residuals', 'perfect collinearity'], 0, 'Both wander, and by chance often in the same direction. This is spurious regression, and one should regress the changes.'],
      ['Forecast of ln Y is 4.0 with σ = 0.4. E[Y] is about:', ['59.1', '54.6', '81.5', '50.4'], 0, 'e^{4.08}.'],
      ['Random walk with drift 0.2, last value 50. The 10-step forecast:', ['52', '50', '50.2', '70'], 0, '50 + 10 · 0.2 = 52.'],
      ['Lagged differences are added in the ADF regression in order to:', ['make the residuals white noise', 'raise R²', 'remove the season', 'lower the critical value'], 0, 'If the residuals were autocorrelated, the critical values would not be right.'],
      ['A quarterly series has a seasonal unit root. Appropriate is:', ['Yₜ − Yₜ₋₄', 'Yₜ − Yₜ₋₁', 'Yₜ/4', 'four dummies'], 0, 'One compares with the same quarter of the previous year. This removes the season and the unit root at the same time.'],
      ['The interval forecast of a trend plus white noise model with known parameters:', ['has constant width', 'widens with the root of h', 'narrows with h', 'widens linearly'], 0, 'Shocks do not accumulate, so the distant future is as uncertain as the near one. For a random walk the width would grow with √h.'],
    ],
    sum: {
      formulas: [['log-linear trend', T`$E[Y] = e^{\delta_0+\delta_1t+\sigma^2/2}$`, 'constant growth rate'], ['seasonal dummies', T`$s - 1$`, 'plus constant'], ['random walk', T`$\text{Var} = t\sigma^2$`, 'forecast Y_T + δh'], ['ADF', T`$\Delta Y_t = \gamma Y_{t-1} + \dots$`, 'H₀: γ = 0; −2.86 with constant'], ['interval', T`$\pm 1.96\,\sigma\sqrt h$`, 'random walk']],
      mistakes: [['High R² of levels proves a link.', 'Perhaps spurious.'], ['ADF with −1.645.', 'Special critical values.'], ['Rejecting ADF = unit root.', 'Rejecting means stationary.'], ['Every growing series has a deterministic trend.', 'A random walk with drift grows too.']],
      terms: [['drift', 'average step'], ['unit root', 'shocks are permanent'], ['trend-stationary', 'stationary after removal of the trend'], ['seasonal difference', 'against the same season of the previous year'], ['cointegration', 'common long-run path']],
      goals: [['Linear and non-linear trends', '<a href="#ns-tr">Part 1</a>, T2, P1'], ['Seasonality by dummies', '<a href="#ns-se">Part 2</a>, P2'], ['Random walk, unit root, problems, test', '<a href="#ns-ur">Part 3</a>, T3, T4, P3, P5'], ['h-step and interval forecasts', '<a href="#ns-fc">Part 4</a>, T5, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/stationary">Stationary Time Series</a>. Next: <a href="#/frm1qa/returns">Measuring Returns, Volatility and Correlation</a>.',
    },
    defs: { Yt: ['Value at time t', ''], d: ['Constant or drift', ''], d1: ['Trend per period', ''], e: ['Shock', ''], g: ['Coefficient of the lagged level', 'φ − 1'], h: ['Forecast horizon', ''], s: ['Standard deviation of the shocks', ''], D: ['Change from the previous period', ''] },
    symbols: [['Y_t', 'Yt'], [T`\delta`, 'd'], [T`\delta_1`, 'd1'], [T`\epsilon_t`, 'e'], [T`\gamma`, 'g'], ['h', 'h'], [T`\sigma`, 's'], [T`\Delta Y_t`, 'D']],
    terms: [['cointegrated', 'Two series with unit roots of which a combination is stationary.'], ['structural breaks', 'Sudden lasting changes in the behaviour of a series.'], ['ALCO', 'Asset and liability committee of a bank.'], ['deterministic', 'Exactly predictable, without chance.']],
  });
})();
