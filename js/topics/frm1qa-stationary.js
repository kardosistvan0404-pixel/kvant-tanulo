/* FRM Part I · Quantitative Analysis · Stationary Time Series
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const acf = (y, K) => { const m = mean(y), v = y.reduce((u, x) => u + (x - m) ** 2, 0); return Array.from({ length: K + 1 }, (_, k) => { let s = 0; for (let t = k; t < y.length; t++) s += (y[t] - m) * (y[t - k] - m); return s / v; }); };
  const pacf = r => { const K = r.length - 1, o = [1]; let ph = []; for (let k = 1; k <= K; k++) { let a = r[k], b = 1; for (let j = 1; j < k; j++) { a -= ph[j - 1] * r[k - j]; b -= ph[j - 1] * r[j]; } const p = a / b; ph = ph.map((x, j) => x - p * ph[k - 2 - j]).concat([p]); o.push(p); } return o; };
  const stems = (r, c, dx = 0) => r.map((v, k) => ({ type: 'line', data: [[k + dx, 0], [k + dx, v]], color: c, width: 5 })).slice(1);

  function vizAr(root) {
    const f = frame(root, 'AR(1): memory that fades', 'Yₜ = δ + φ·Yₜ₋₁ + εₜ. 120 steps; the shock series is always the same.');
    const p = slider(f.ctr, { label: 'φ (persistence)', min: -0.95, max: 0.98, step: 0.01, value: 0.8, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'δ (constant)', min: -1, max: 1, step: 0.1, value: 0.4, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'σ of the shocks', min: 0.2, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const R = rng(21), E = Array.from({ length: 170 }, () => normal(R));
    function upd() {
      const mu = d.value / (1 - p.value), V = s.value ** 2 / (1 - p.value ** 2), sd = Math.sqrt(V); let y = mu; const Y = E.map(e => (y = d.value + p.value * y + s.value * e)).slice(50), a = Math.max(...Y, mu + 2 * sd), b = Math.min(...Y, mu - 2 * sd);
      draw(f.plot, { height: 220, x: { domain: [0, 120], label: 'Time', format: n0 }, y: { domain: [b - 0.1 * (a - b), a + 0.1 * (a - b)], label: 'Y', format: n0 }, legend: [{ label: 'long-run mean', color: C4 }, { label: '±2 standard deviations', color: C2 }], series: [{ type: 'line', data: Y.map((v, i) => [i + 1, v]), color: C1, width: 2 }, { type: 'hline', value: mu, color: C4 }, { type: 'line', data: [[0, mu + 2 * sd], [120, mu + 2 * sd]], color: C2, dash: true, width: 2 }, { type: 'line', data: [[0, mu - 2 * sd], [120, mu - 2 * sd]], color: C2, dash: true, width: 2 }] });
      f.out.innerHTML = `<span>Mean: <b>${n2(mu)}</b></span><span>Variance: <b>${n2(V)}</b></span><span>${p.value > 0 ? `Half-life of a shock: <b>${n1(Math.log(0.5) / Math.log(p.value))}</b> steps` : p.value < 0 ? 'Negative φ: zigzag' : 'White noise'}</span>`;
      explain(f.calc, [
        ['Mean reversion level:', T`\mu = \frac{\delta}{1-\phi} = \frac{${F(d.value, 1)}}{1 - ${FP(p.value, 2)}} = ${F(mu, 2)}`],
        ['Variance:', T`\gamma_0 = \frac{\sigma^2}{1-\phi^2} = \frac{${F(s.value ** 2, 2)}}{${F(1 - p.value ** 2, 3)}} = ${F(V, 2)}`],
        ['The closer φ comes to 1, the longer the wanderings and the greater the variance. At φ = 1 neither mean nor variance exist: a random walk.', null],
      ]);
    }
    upd();
  }

  function vizId(root) {
    const f = frame(root, 'Fingerprints: ACF and PACF', 'Choose a model and read the theoretical autocorrelations.');
    let mode = 0; const N = ['AR(1)', 'AR(2)', 'MA(1)', 'ARMA(1,1)', 'White noise'];
    N.forEach((n, i) => button(f, n, () => { mode = i; upd(); }));
    const a = slider(f.ctr, { label: 'First coefficient (φ₁ or θ₁)', min: -0.9, max: 0.9, step: 0.05, value: 0.7, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Second coefficient (φ₂ or θ of the ARMA)', min: -0.8, max: 0.08, step: 0.02, value: -0.3, format: n2 }, upd);
    function upd() {
      const A = a.value, B = b.value, K = 12; let r = [1];
      if (mode === 0) for (let k = 1; k <= K; k++) r.push(A ** k);
      if (mode === 1) { r.push(A / (1 - B)); for (let k = 2; k <= K; k++) r.push(A * r[k - 1] + B * r[k - 2]); }
      if (mode === 2) { r.push(A / (1 + A * A)); for (let k = 2; k <= K; k++) r.push(0); }
      if (mode === 3) { r.push((1 + A * B) * (A + B) / (1 + 2 * A * B + B * B)); for (let k = 2; k <= K; k++) r.push(A * r[k - 1]); }
      if (mode === 4) for (let k = 1; k <= K; k++) r.push(0);
      const q = pacf(r);
      draw(f.plot, { height: 230, x: { domain: [0, 12.6], label: 'Lag', format: n0 }, y: { domain: [-1.02, 1.02], label: 'Autocorrelation', format: n1 }, legend: [{ label: 'ACF', color: C1 }, { label: 'PACF', color: C2 }], series: stems(r, C1, -0.13).concat(stems(q, C2, 0.17), [{ type: 'hline', value: 0, color: MUTED }]) });
      f.out.innerHTML = `<span><b>${N[mode]}</b></span><span>${['ACF fades geometrically, PACF ends after lag 1', 'ACF fades (perhaps in waves), PACF ends after lag 2', 'ACF ends after lag 1, PACF fades', 'Both fade', 'Nothing to see'][mode]}</span>`;
      explain(f.calc, [
        ['First autocorrelation:', [T`\rho_1 = \phi = ${F(A, 2)}`, T`\rho_1 = \frac{\phi_1}{1-\phi_2} = \frac{${F(A, 2)}}{${F(1 - B, 2)}} = ${F(r[1], 2)}`, T`\rho_1 = \frac{\theta}{1+\theta^2} = \frac{${F(A, 2)}}{${F(1 + A * A, 3)}} = ${F(r[1], 2)}`, T`\rho_1 = \frac{(1+\phi\theta)(\phi+\theta)}{1+2\phi\theta+\theta^2} = ${F(r[1], 2)}`, T`\rho_1 = 0`][mode]],
        ['An MA(1) can never have a first autocorrelation above 0.5.', null],
      ]);
    }
    upd();
  }

  function vizFc(root) {
    const f = frame(root, 'Forecasts return to the mean', 'AR(1) forecast of a credit spread in percentage points.');
    const y = slider(f.ctr, { label: 'Spread today', min: 0.5, max: 8, step: 0.1, value: 5, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'φ a month', min: 0, max: 0.98, step: 0.01, value: 0.9, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'σ of the shocks', min: 0.05, max: 0.8, step: 0.05, value: 0.35, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Horizon marked (months)', min: 1, max: 36, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const M = 2, g = k => M + p.value ** k * (y.value - M), v = k => { let u = 0; for (let i = 0; i < k; i++) u += p.value ** (2 * i); return s.value * Math.sqrt(u); }, X = Array.from({ length: 37 }, (_, i) => i);
      draw(f.plot, { height: 230, x: { domain: [0, 36], label: 'Months ahead', format: n0 }, y: { domain: [-2, 10], label: 'Spread', format: n0 }, legend: [{ label: 'forecast', color: C1 }, { label: 'long-run mean 2.0', color: C4 }], series: [band(X, k => Math.max(-2, g(k) - 1.96 * v(k)), k => Math.min(10, g(k) + 1.96 * v(k)), C1), { type: 'line', data: X.map(k => [k, g(k)]), color: C1, width: 3 }, { type: 'hline', value: M, color: C4 }, { type: 'points', data: [[h.value, g(h.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Forecast for ${h.value} month${h.value > 1 ? 's' : ''}: <b>${n2(g(h.value))}</b></span><span>95% interval: <b>${n2(g(h.value) - 1.96 * v(h.value))}</b> to <b>${n2(g(h.value) + 1.96 * v(h.value))}</b></span>`;
      explain(f.calc, [
        ['Forecast:', T`E_T[Y_{T+h}] = \mu + \phi^h(Y_T-\mu) = 2 + ${F(p.value, 2)}^{${h.value}}\cdot ${FP(y.value - M, 1)} = ${F(g(h.value), 2)}`],
        ['Standard deviation of the forecast error:', T`\sigma\sqrt{1 + \phi^2 + \dots + \phi^{2(h-1)}} = ${F(v(h.value), 2)}`],
        ['The long-term forecast is always the mean, no matter where we stand today. Its error approaches the unconditional standard deviation.', null],
      ]);
    }
    upd();
  }

  function vizLb(root) {
    const f = frame(root, 'Is it still white noise?', 'Sample autocorrelations of simulated data and joint tests.');
    const p = slider(f.ctr, { label: 'True φ of the data', min: -0.6, max: 0.9, step: 0.05, value: 0.15, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Observations T', min: 40, max: 500, step: 20, value: 200, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Number of lags m', min: 1, max: 20, step: 1, value: 8, format: n0 }, upd);
    function upd() {
      const R = rng(48); let y = 0; const Y = Array.from({ length: n.value }, () => (y = p.value * y + normal(R))), r = acf(Y, 20), b = 1.96 / Math.sqrt(n.value), S = r.slice(1, m.value + 1), bp = n.value * S.reduce((u, v) => u + v * v, 0), lb = n.value * (n.value + 2) * S.reduce((u, v, i) => u + v * v / (n.value - i - 1), 0), c = chiInv(0.95, m.value);
      draw(f.plot, { height: 220, x: { domain: [0, 20.6], label: 'Lag', format: n0 }, y: { domain: [-0.7, 1], label: 'Sample autocorrelation', format: n1 }, legend: [{ label: '±1.96/√T', color: C2 }], series: r.slice(1).map((v, k) => ({ type: 'line', data: [[k + 1, 0], [k + 1, v]], color: k < m.value ? C1 : MUTED, width: 5 })).concat([{ type: 'hline', value: b, color: C2 }, { type: 'hline', value: -b, color: C2 }, { type: 'hline', value: 0, color: MUTED }]) });
      f.out.innerHTML = `<span>Box–Pierce: <b>${n1(bp)}</b></span><span>Ljung–Box: <b>${n1(lb)}</b></span><span>Critical (χ², ${m.value}): <b>${n1(c)}</b></span><span><b>${lb > c ? 'Not white noise' : 'Compatible with white noise'}</b></span>`;
      explain(f.calc, [
        ['Box–Pierce:', T`T\sum_{i=1}^{${m.value}}\hat\rho_i^2 = ${n.value}\cdot ${F(bp / n.value, 4)} = ${F(bp, 1)}`],
        ['Ljung–Box (better in small samples):', T`T(T+2)\sum\frac{\hat\rho_i^2}{T-i} = ${F(lb, 1)}`],
        ['The joint test avoids the trap of multiple testing: among 20 individual autocorrelations one exceeds the band by chance.', null],
      ]);
    }
    upd();
  }

  function vizMa(root) {
    const f = frame(root, 'How long does a shock last?', 'A single shock of size 1 at time 0; response of the series.');
    const p = slider(f.ctr, { label: 'φ (AR part)', min: -0.9, max: 0.95, step: 0.05, value: 0.8, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'θ (MA part)', min: -1, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    function upd() {
      const K = 16, X = Array.from({ length: K }, (_, i) => i), A = X.map(k => p.value ** k), M = X.map(k => (k === 0 ? 1 : k === 1 ? t.value : 0)), Q = X.map(k => (k === 0 ? 1 : p.value ** (k - 1) * (p.value + t.value)));
      draw(f.plot, { height: 210, x: { domain: [0, 15], label: 'Steps after the shock', format: n0 }, y: { domain: [-2, 2], label: 'Response', format: n0 }, legend: [{ label: 'AR(1)', color: C1 }, { label: 'MA(1)', color: C2 }, { label: 'ARMA(1,1)', color: C4 }], series: [{ type: 'line', data: X.map(k => [k, A[k]]), color: C1, width: 3 }, { type: 'line', data: X.map(k => [k, M[k]]), color: C2, width: 3 }, { type: 'line', data: X.map(k => [k, Q[k]]), color: C4, width: 2.4, dash: true }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>After 5 steps: AR <b>${n2(A[5])}</b>, MA <b>0.00</b>, ARMA <b>${n2(Q[5])}</b></span>`;
      explain(f.calc, [
        ['AR(1) as an infinite MA:', T`Y_t = \mu + \epsilon_t + \phi\epsilon_{t-1} + \phi^2\epsilon_{t-2} + \dots`],
        ['MA(1) forgets everything after one step:', T`Y_t = \mu + \epsilon_t + ${FP(t.value, 2)}\,\epsilon_{t-1}`],
        ['ARMA: first response φ + θ, then fading by φ:', T`${F(p.value + t.value, 2)}\cdot ${FP(p.value, 2)}^{k-1}`],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which model shows this fingerprint?', 'Judge by ACF and PACF.', [
    ['ACF: 0.8, 0.64, 0.51, …; PACF: 0.8, then zero.', 0, 'Part 2', ''],
    ['ACF: 0.4, then zero; PACF fades with alternating signs.', 1, 'Part 3', ''],
    ['ACF: 0.7, 0.35, 0.18, …; PACF: 0.7, −0.27, 0.12, … fading.', 2, 'Part 3', ''],
    ['Neither ACF nor PACF differs from zero at any lag.', 3, 'Part 1', ''],
    ['PACF ends after lag 3, ACF fades in waves.', 0, 'Part 2', 'AR(3).'],
    ['Averages of two neighbouring independent monthly shocks.', 1, 'Part 3', 'Overlap creates an MA structure.'],
  ], ['AR', 'MA', 'ARMA', 'White noise']);

  KT.chapter({
    id: 'frm1qa/stationary', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 10',
    title: 'Stationary Time Series',
    lead: 'Credit spreads, volatilities, default rates: today depends on yesterday. As long as mean, variance and memory remain the same over time, two building blocks are enough to describe almost everything: the past values (AR) and the past shocks (MA).',
    tex: T`Y_t = \delta + \htmlClass{c-beta}{\phi}\,Y_{t-1} + \htmlClass{c-prem}{\epsilon_t}`,
    legend: [['c-beta', 'share of yesterday that remains'], ['c-prem', 'today’s surprise']],
    story: [
      ['st-cov', '<path d="M6 32 H114" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 5"/><path d="M6 36 L18 24 L28 42 L40 22 L52 38 L64 26 L74 44 L86 24 L98 36 L112 28" fill="none" stroke="currentColor" stroke-width="4"/>', 'Covariance stationarity', 'Same rules every day'],
      ['st-ar', '<rect x="14" y="10" width="14" height="44" fill="currentColor"/><rect x="36" y="20" width="14" height="34" fill="currentColor"/><rect x="58" y="29" width="14" height="25" fill="currentColor"/><rect x="80" y="37" width="14" height="17" fill="var(--hero-accent)"/>', 'AR models', 'Fading memory'],
      ['st-ma', '<rect x="14" y="10" width="14" height="44" fill="currentColor"/><rect x="36" y="28" width="14" height="26" fill="var(--hero-accent)"/><path d="M56 53 H108" stroke="currentColor" stroke-width="4"/>', 'MA and ARMA', 'Short memory and mixtures'],
      ['st-fc', '<path d="M8 12 C30 34 60 42 112 44" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M8 12 C40 14 70 22 112 24 M8 12 C24 44 60 58 112 60" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Forecasting', 'Back to the mean'],
    ],
    secs: [
      ['st-theory', '0. Theory', 'What a time series remembers', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Time series</b><p>Observations in chronological order.</p></div>
<div><b>Lag</b><p>Distance in time; lag 1 = previous period.</p></div>
<div><b>Autocovariance γₕ</b><p>Covariance of the series with itself h periods earlier.</p></div>
<div><b>ACF</b><p>Autocorrelation function: ρₕ = γₕ/γ₀.</p></div>
<div><b>PACF</b><p>Partial autocorrelation: additional influence of lag h, given all shorter lags.</p></div>
<div><b>White noise</b><p>Mean zero, constant variance, no autocorrelation.</p></div>
<div><b>Lag operator L</b><p>Shifts by one period: LYₜ = Yₜ₋₁.</p></div>
<div><b>Mean reversion</b><p>Tendency to return to the long-run mean.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Udny Yule examined sunspots in 1927 and invented the autoregressive model for them. He compared it to a pendulum at which boys throw peas: the pendulum has its own swing, the peas are the shocks. George Box and Gwilym Jenkins made it a standard procedure in 1970: identify, estimate, check. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: everything is made of shocks</h3>
<p>Wold’s theorem states that every covariance-stationary series can be written as a weighted sum of present and past white noise. AR, MA and ARMA are merely economical ways of describing these infinitely many weights with a few parameters.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Covariance stationarity.</b> Without it, averages over time tell nothing about the future. What to do then is covered in <a href="#/frm1qa/nonstationary">Non-Stationary Time Series</a>.</p>
<p><b>2. Shocks are white noise.</b> If the residuals are still autocorrelated, the model lacks something.</p>
<p><b>3. Constant parameters.</b> A new central bank regime may change φ overnight.</p>
<p><b>4. Linear dependence.</b> White noise may still have dependent squares: volatility clusters, though returns are uncorrelated.</p>
</div>`],
      ['st-cov', '1. Covariance stationarity', 'Same rules every day', T`
<ol>
<li>The mean is constant: $E[Y_t] = \mu$.</li>
<li>The variance is constant and finite.</li>
<li>The autocovariance depends only on the distance h, not on t: $\text{Cov}(Y_t, Y_{t-h}) = \gamma_h$.</li>
</ol>
<table class="t"><thead><tr><th>Type of white noise</th><th>Property</th></tr></thead><tbody>
<tr><td>White noise</td><td>uncorrelated, mean 0, constant variance</td></tr>
<tr><td>Independent white noise</td><td>also independent</td></tr>
<tr><td>Gaussian white noise</td><td>independent and normally distributed</td></tr>
</tbody></table>
<viz vizLb>`],
      ['st-ar', '2. AR models', 'Fading memory', T`
<div class="fgrid"><div class="fcard"><span class="flabel">AR(1)</span>$$Y_t = \delta + \phi Y_{t-1} + \epsilon_t$$</div><div class="fcard"><span class="flabel">Mean</span>$$\mu = \frac{\delta}{1-\phi}$$</div><div class="fcard"><span class="flabel">Variance</span>$$\gamma_0 = \frac{\sigma^2}{1-\phi^2}$$</div><div class="fcard"><span class="flabel">Autocorrelation</span>$$\rho_h = \phi^{h}$$</div></div>
<viz vizAr>
<p>For an AR(p): $\mu = \delta/(1 - \phi_1 - \dots - \phi_p)$. With the lag operator: $(1 - \phi_1L - \dots - \phi_pL^p)Y_t = \delta + \epsilon_t$. Stationary if all roots of the associated characteristic equation are smaller than 1 in absolute value; for AR(1) simply $|\phi| \lt 1$.</p>`],
      ['st-ma', '3. MA and ARMA', 'Short memory and mixtures', T`
<div class="fgrid"><div class="fcard"><span class="flabel">MA(1)</span>$$Y_t = \mu + \epsilon_t + \theta\epsilon_{t-1}$$</div><div class="fcard"><span class="flabel">Variance</span>$$\gamma_0 = (1+\theta^2)\sigma^2$$</div><div class="fcard"><span class="flabel">Autocorrelation</span>$$\rho_1 = \frac{\theta}{1+\theta^2},\ \rho_h = 0$$</div><div class="fcard"><span class="flabel">ARMA(1,1)</span>$$Y_t = \delta + \phi Y_{t-1} + \theta\epsilon_{t-1} + \epsilon_t$$</div></div>
<p>An MA(q) is always stationary. It is <b>invertible</b> if the shocks can be recovered from past values, for MA(1) if $|\theta| \lt 1$.</p>
<viz vizMa>
<viz vizId>
<table class="t"><thead><tr><th>Model</th><th>ACF</th><th>PACF</th></tr></thead><tbody>
<tr><td>AR(p)</td><td>fades</td><td>ends after p</td></tr>
<tr><td>MA(q)</td><td>ends after q</td><td>fades</td></tr>
<tr><td>ARMA(p,q)</td><td>fades</td><td>fades</td></tr>
</tbody></table>
<viz vizCase>`],
      ['st-fc', '4. Forecasting', 'Back to the mean', T`
<div class="fgrid"><div class="fcard"><span class="flabel">AR(1), h steps</span>$$E_T[Y_{T+h}] = \mu + \phi^h(Y_T - \mu)$$</div><div class="fcard"><span class="flabel">Information criteria</span>$$AIC = T\ln\hat\sigma^2 + 2k$$</div><div class="fcard"><span class="flabel">Stricter</span>$$BIC = T\ln\hat\sigma^2 + k\ln T$$</div></div>
<viz vizFc>
<p>Model selection: compute AIC or BIC for each candidate and take the smallest. BIC punishes parameters more strongly and finds the right order in large samples; AIC tends to choose larger models. <b>Seasonality</b> can be included through lags of one season, for example $Y_{t-12}$ for monthly data; seasonal ARMA models are written ARMA(p,q)×(P,Q)ₛ.</p>`],
      ['st-prac', 'In practice', 'Modelling a credit spread', T`
<ol class="steps">
<li><b>Draw</b><span class="who">quant</span><p>Trend, jumps, seasonal pattern?</p></li>
<li><b>Check stationarity</b><span class="who">quant</span><p>Otherwise take changes first.</p></li>
<li><b>ACF and PACF</b><span class="who">quant</span><p>First suspicion as to the model order.</p></li>
<li><b>Estimate candidates</b><span class="who">quant</span><p>AR(1), AR(2), ARMA(1,1), not twenty.</p></li>
<li><b>AIC and BIC</b><span class="who">quant</span><p>When in doubt, the smaller model.</p></li>
<li><b>Examine residuals</b><span class="who">validation</span><p>Ljung–Box test; is the scatter constant?</p></li>
<li><b>Forecast with intervals</b><span class="who">quant</span><p>For stress tests the upper limit matters more than the mean.</p></li>
<li><b>Review</b><span class="who">quarterly</span><p>Compare forecast with reality, re-estimate.</p></li>
</ol>`],
    ],
    viz: { vizLb, vizAr, vizMa, vizId, vizCase, vizFc },
    qa: [
      ['When is a time series covariance-stationary, and why is this important?', 'If the mean is constant, the variance is constant and finite, and autocovariances depend only on the lag. Then the past teaches something about the future: averages over time estimate the parameters. A series with a trend, a season or a unit root violates the definition, and ordinary estimates and tests may be misleading.', ['three conditions', 'learning from the past', 'counterexamples']],
      ['How do you distinguish AR and MA processes by ACF and PACF?', 'For an AR(p) the ACF fades gradually and the PACF ends after lag p. For an MA(q) it is the other way round: the ACF ends after lag q, the PACF fades. If both fade, a mixed ARMA model is appropriate. With sample data the values scatter within about ±1.96/√T, so the picture is only a first hint.', ['AR: PACF ends', 'MA: ACF ends', 'both fade: ARMA']],
      ['What do Box–Pierce and Ljung–Box tests examine?', 'The null hypothesis that the first m autocorrelations are jointly zero. Box–Pierce sums the squared sample autocorrelations and multiplies by T; Ljung–Box weights them with (T + 2)/(T − i), which works better in small samples. Both are compared with a chi-squared distribution with m degrees of freedom. Applied to residuals they show whether the model has captured the dependence.', ['joint test', 'chi-squared m', 'residual check']],
      ['How do forecasts of an AR(1) behave with a growing horizon?', 'The forecast moves geometrically from the current value to the long-run mean, by the factor φ per step. The variance of the forecast error grows from σ² to the unconditional variance σ²/(1 − φ²). For distant horizons the present value is therefore irrelevant. The closer φ is to one, the longer this takes.', ['φ^h', 'variance grows to the limit', 'mean']],
      ['Compare AIC and BIC.', 'Both combine fit (the logarithm of the residual variance times T) with a penalty for the number of parameters: 2k for AIC, k·ln T for BIC. From eight observations on, BIC is stricter and selects smaller models. If the true model is among the candidates, BIC finds it as T grows; AIC tends to overfit but is often good at forecasting.', ['fit plus penalty', '2k / k ln T', 'consistent / generous']],
    ],
    probs: [
      ['AR(1) (3 points)', 'Yₜ = 0.4 + 0.8Yₜ₋₁ + εₜ, σ = 1. Mean, variance, ρ₃?', [
        ['Mean', T`$$0.4/0.2 = 2$$`],
        ['Variance', T`$$1/0.36 = 2.78$$`],
        ['Third autocorrelation', T`$$0.8^3 = 0.512$$`]]],
      ['Forecast (3 points)', 'Mean 2.0, φ = 0.9, today 5.0, σ = 0.35. Forecast for 1 and 6 months; 95% interval for 1 month?', [
        ['1 month', T`$$2 + 0.9\cdot 3 = 4.70$$`],
        ['6 months', T`$$2 + 0.531\cdot 3 = 3.59$$`],
        ['Interval', T`$$4.70 \pm 0.69 = [4.01;\ 5.39]$$`]]],
      ['MA(1) (2 points)', 'Yₜ = 3 + εₜ + 0.5εₜ₋₁, σ² = 4. Mean, variance, ρ₁, ρ₂?', [
        ['Moments', T`$$\mu = 3,\quad \gamma_0 = 1.25\cdot 4 = 5$$`],
        ['Autocorrelations', T`$$\rho_1 = 0.5/1.25 = 0.4,\quad \rho_2 = 0$$`]]],
      ['Ljung–Box (3 points)', 'T = 100; sample autocorrelations 0.20, 0.10, −0.15. Both statistics for m = 3; critical value 7.81?', [
        ['Box–Pierce', T`$$100(0.04 + 0.01 + 0.0225) = 7.25$$`],
        ['Ljung–Box', T`$$10{,}200\left(\tfrac{0.04}{99} + \tfrac{0.01}{98} + \tfrac{0.0225}{97}\right) = 7.53$$`],
        ['Decision', 'Both below 7.81: white noise is not rejected.']]],
      ['AR(2) and selection (3 points)', '(a) Yₜ = 0.6 + 0.5Yₜ₋₁ + 0.2Yₜ₋₂ + εₜ: mean? (b) T = 200: AR(1) residual variance 1.00, AR(2) 0.985, k = 2 and 3. AIC and BIC choice?', [
        ['Mean', T`$$0.6/0.3 = 2$$`],
        ['AIC', T`$$0 + 4 = 4;\quad 200\ln 0.985 + 6 = 2.98:\ AR(2)$$`],
        ['BIC', T`$$10.60;\quad -3.02 + 15.89 = 12.87:\ AR(1)$$`]]],
    ],
    mcq: [
      ['Yₜ = 1 + 0.6Yₜ₋₁ + εₜ. The long-run mean is:', ['2.5', '1.0', '1.67', '0.6'], 0, '1/0.4.'],
      ['Which process is covariance-stationary?', ['Yₜ = 0.5Yₜ₋₁ + εₜ', 'Yₜ = Yₜ₋₁ + εₜ', 'Yₜ = 0.1t + εₜ', 'Yₜ = 1.02Yₜ₋₁ + εₜ'], 0, '|φ| &lt; 1: shocks fade away. The others wander, have a trend or explode.'],
      ['The ACF ends abruptly after lag 2 and the PACF fades. The model is:', ['MA(2)', 'AR(2)', 'ARMA(2,2)', 'white noise'], 0, 'An MA(2) has a memory of exactly two periods. For an AR process it would be the PACF that ends.'],
      ['For an AR(1) with φ = −0.5, ρ₂ is:', ['0.25', '−0.25', '−0.5', '−1'], 0, 'ρ₂ = φ² = (−0.5)² = 0.25. The signs alternate.'],
      ['White noise need not have:', ['independence', 'mean zero', 'constant variance', 'zero autocorrelation'], 0, 'It is only required to be uncorrelated. Volatility may still cluster, as with GARCH. Independent white noise is a special case.'],
      ['The variance of an MA(1) with θ = 1 and σ² = 3 is:', ['6', '3', '1.5', '9'], 0, 'σ²(1 + θ²) = 3 · 2 = 6.'],
      ['The h-step forecast of a stationary AR model approaches, as h grows:', ['the unconditional mean', 'the last value', 'zero', 'the last shock'], 0, 'The influence of today’s value shrinks like φ^h. What remains is the long-term average.'],
      ['Compared with AIC, BIC with 100 observations selects models that are:', ['smaller or equal', 'always larger', 'always identical', 'without a constant'], 0, 'Its penalty per parameter is ln(100) = 4.6 instead of 2 for AIC.'],
      ['The lag operator expression (1 − 0.7L)Yₜ = εₜ describes:', ['an AR(1)', 'an MA(1)', 'a random walk', 'a trend'], 0, 'Multiplied out: Yₜ = 0.7Yₜ₋₁ + εₜ.'],
      ['Ljung–Box with m = 5 is compared with:', ['chi-squared with 5 degrees of freedom', 't with 5 degrees of freedom', 'F(1, 5)', 'the standard normal distribution'], 0, 'Under the null hypothesis each squared autocorrelation contributes one degree of freedom.'],
      ['An MA(1) is invertible if:', ['|θ| < 1', '|θ| > 1', 'θ = 1', 'always'], 0, 'Then the shocks can be calculated from past values, and the influence of the distant past disappears.'],
      ['Half-life of a shock with φ = 0.9 a month:', ['6.6 months', '0.9 months', '10.0 months', '4.5 months'], 0, 'ln 0.5/ln 0.9.'],
    ],
    sum: {
      formulas: [['AR(1) mean', T`$\delta/(1-\phi)$`, ''], ['AR(1) variance', T`$\sigma^2/(1-\phi^2)$`, 'ρₕ = φ^h'], ['MA(1)', T`$\rho_1 = \theta/(1+\theta^2)$`, 'afterwards zero'], ['forecast', T`$\mu + \phi^h(Y_T-\mu)$`, ''], ['Ljung–Box', T`$T(T+2)\sum\hat\rho_i^2/(T-i)$`, 'χ² with m']],
      mistakes: [['δ is the mean.', 'δ/(1 − φ) is.'], ['ACF of an AR(p) ends after p.', 'The PACF does.'], ['White noise is independent.', 'Only uncorrelated.'], ['One value outside the band = dependence.', 'Use a joint test.']],
      terms: [['lag', 'distance in time'], ['invertible', 'shocks can be recovered from the past'], ['Wold’s theorem', 'every stationary series is a sum of shocks'], ['AIC, BIC', 'fit plus penalty'], ['half-life', 'time until half the shock has faded']],
      goals: [['Stationarity, white noise', '<a href="#st-cov">Part 1</a>, T1'], ['AR: lag operator, mean reversion', '<a href="#st-ar">Part 2</a>, P1, P5'], ['MA, ARMA, ACF/PACF', '<a href="#st-ma">Part 3</a>, T2, P3'], ['Box–Pierce, Ljung–Box', 'Part 1, T3, P4'], ['Forecasts, seasonality', '<a href="#st-fc">Part 4</a>, T4, T5, P2']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/diagnostics">Regression Diagnostics</a>. Next: <a href="#/frm1qa/nonstationary">Nonstationary Time Series</a>.',
    },
    defs: { Yt: ['Value of the series at time t', ''], d: ['Constant', ''], p: ['AR coefficient', 'share of yesterday that remains'], e: ['Shock', 'white noise'], th: ['MA coefficient', ''], m: ['Long-run mean', ''], g: ['Variance of the series', 'autocovariance at lag 0'], r: ['Autocorrelation', ''], s: ['Standard deviation of the shocks', ''], T: ['Number of observations', ''] },
    symbols: [['Y_t', 'Yt'], [T`\delta`, 'd'], [T`\phi`, 'p'], [T`\epsilon_t`, 'e'], [T`\theta`, 'th'], [T`\mu`, 'm'], [T`\gamma_0`, 'g'], [T`\rho_1`, 'r'], [T`\rho_h`, 'r'], [T`\sigma`, 's'], ['T', 'T']],
    terms: [['characteristic equation', 'Equation whose solutions decide whether an AR process is stable.'], ['unconditional', 'Without knowledge of the current state.'], ['credit spread', 'Extra yield of a corporate bond over a government bond.']],
  });
})();
