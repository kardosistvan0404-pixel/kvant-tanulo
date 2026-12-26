/* English version of js/topics/kamat-kalibracio.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normPdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';
  const n6 = num(6);

  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- piaci görbe (a házi feladaté) ----------
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100);
  function lnPM(t) { let s = 0; for (let i = 0; i < FWD.length; i++) { const a = i * 0.5; if (t <= a) break; s += FWD[i] * (Math.min(t, a + 0.5) - a); } return -s; }
  const PM = t => Math.exp(lnPM(t)), fM = t => FWD[Math.min(14, Math.floor(t / 0.5 + 1e-9))];
  const K0 = 0.043, TN = 7, EXP = [2, 3, 4, 5];
  // szemléltető (kitalált) piaci normális volatilitások a coterminal swaptionökre
  const MKT = [0.0082, 0.0080, 0.0078, 0.0075];

  // ---------- Hull–White európai payer swaption (Jamshidian) ----------
  function hwSwaption(th, s, T0, K = K0, Tn = TN) {
    const B = (t, T) => (1 - Math.exp(-th * (T - t))) / th;
    const lnA = (t, T) => lnPM(T) - lnPM(t) + B(t, T) * fM(t) - s * s / (4 * th) * (1 - Math.exp(-2 * th * t)) * B(t, T) ** 2;
    const pays = []; for (let T = T0 + 1; T <= Tn + 1e-9; T++) pays.push([T, T === Tn ? 1 + K : K]);
    const g = r => pays.reduce((u, [T, c]) => u + c * Math.exp(lnA(T0, T) - B(T0, T) * r), 0) - 1;
    let lo = -1, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; } const rs = (lo + hi) / 2;
    let v = 0; const parts = [];
    for (const [T, c] of pays) { const X = Math.exp(lnA(T0, T) - B(T0, T) * rs), sp = s * Math.sqrt((1 - Math.exp(-2 * th * T0)) / (2 * th)) * B(T0, T), h = Math.log(PM(T) / (PM(T0) * X)) / sp + sp / 2;
      const zbp = X * PM(T0) * normCdf(-h + sp) - PM(T) * normCdf(-h); v += c * zbp; parts.push({ T, c, X, sp, h, zbp }); }
    return { v, rs, parts };
  }
  function swapInfo(T0, Tn = TN) { let A = 0; for (let T = T0 + 1; T <= Tn; T++) A += PM(T); return { A, S: (PM(T0) - PM(Tn)) / A }; }
  function bach(T0, K, sn) { const { A, S } = swapInfo(T0), d = (S - K) / (sn * Math.sqrt(T0)); return A * sn * Math.sqrt(T0) * (d * normCdf(d) + normPdf(d)); }
  function implN(T0, K, p) { let lo = 1e-5, hi = 0.05; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (bach(T0, K, m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  const MKTP = EXP.map((T0, i) => bach(T0, K0, MKT[i]));
  const sse = (th, s) => EXP.reduce((u, T0, i) => u + ((hwSwaption(th, s, T0).v - MKTP[i]) * 1e4) ** 2, 0);
  function bestSigma(th) { let a = 0.002, b = 0.08; const gr = (Math.sqrt(5) - 1) / 2; let c = b - gr * (b - a), d = a + gr * (b - a), fc = sse(th, c), fd = sse(th, d);
    for (let i = 0; i < 40; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = sse(th, c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = sse(th, d); } } const s = (a + b) / 2; return { s, f: sse(th, s) }; }
  const PROFILE = (() => { const out = []; for (let th = 0.01; th <= 0.6 + 1e-9; th += 0.01) { const b = bestSigma(th); out.push([th, b.s, b.f]); } return out; })();
  const BEST = PROFILE.reduce((a, b) => b[2] < a[2] ? b : a);

  // ---------- Vasicek-fa (5. fejezet), a bermudai újraárazáshoz ----------
  function bermTree(th, s, k = 0.004, r0 = 0.045, K = K0) {
    const dt = 0.5, N = 15, S3 = Math.sqrt(3), em = Math.exp(-th * dt), cd = k / th * (1 - em), V = Math.sqrt(s * s / (2 * th) * (1 - em * em)), dx = S3 * V;
    const c0 = [r0]; for (let i = 0; i < N; i++) c0.push(c0[i] * em + cd); const X = (i, j) => c0[i] + j * dx;
    const pr = (i, j) => { const e = X(i, j) * em + cd - X(i + 1, j), pu = 1 / 6 + e * e / (6 * V * V) + e / (2 * S3 * V), pd = 1 / 6 + e * e / (6 * V * V) - e / (2 * S3 * V); return [pu, 1 - pu - pd, pd]; };
    const P = [1]; let cs = 0; for (let i = 0; i < N; i++) { cs += FWD[i] * dt; P.push(Math.exp(-cs)); }
    let Q = { 0: 1 }; const R = [];
    for (let i = 0; i < N; i++) { let sm = 0; for (let j = -i; j <= i; j++) sm += Q[j] * Math.exp(-dt * X(i, j)); const ph = (Math.log(sm) - Math.log(P[i + 1])) / dt, ri = {}, q = {};
      for (let j = -i; j <= i; j++) ri[j] = X(i, j) + ph; R.push(ri); for (let j = -i - 1; j <= i + 1; j++) q[j] = 0;
      for (let j = -i; j <= i; j++) { const [pu, pm, pd] = pr(i, j), d = Q[j] * Math.exp(-dt * ri[j]); q[j + 1] += pu * d; q[j] += pm * d; q[j - 1] += pd * d; } Q = q; }
    const disc = (i, j, v) => { const [pu, pm, pd] = pr(i, j); return Math.exp(-dt * R[i][j]) * (pu * v[j + 1] + pm * v[j] + pd * v[j - 1]); };
    const Z = {}; for (let m = 2; m < N; m += 2) { Z[m] = []; let v = {}; for (let j = -m; j <= m; j++) v[j] = 1; Z[m][m] = v; for (let i = m - 1; i >= 0; i--) { const nv = {}; for (let j = -i; j <= i; j++) nv[j] = disc(i, j, v); Z[m][i] = nv; v = nv; } }
    const swap = (i, j) => { let v = 1 - Z[14][i][j]; for (let m = 14; m > i + 1; m -= 2) v -= K * Z[m][i][j]; return v; };
    const back = exs => { const T0 = Math.max(...exs); let v = {}; for (let j = -T0; j <= T0; j++) v[j] = Math.max(swap(T0, j), 0);
      for (let i = T0 - 1; i >= 0; i--) { const nv = {}; for (let j = -i; j <= i; j++) { const c = disc(i, j, v); nv[j] = exs.includes(i) ? Math.max(c, swap(i, j)) : c; } v = nv; } return v[0]; };
    return { berm: back([4, 6, 8, 10]), eur: back([4]) };
  }
  const BASE = bermTree(0.09, 0.01), CAL = bermTree(BEST[0], BEST[1]);

  const DEALS = {
    coterm: { type: 'cf', n: 7, w: 900, rowH: 80, left: 170, right: 50, ticks: ['0', '1', '2', '3', '4', '5', '6', '7'],
      rows: EXP.map((T0, i) => ({ name: `${T0}×${7 - T0} swaption`, sub: `market vol.: ${n0(MKT[i] * 1e4)} bp`, flows: [{ t: 0, v: -2, text: i === 0 ? 'premium' : '', color: 'c2' }, { t: T0, v: 2.4, text: 'exercise', color: 'c4' }].concat(Array.from({ length: 7 - T0 }, (_, k) => ({ t: T0 + 1 + k, v: 1.2, text: '', color: 'c3' }))) })),
      caption: 'The calibrating instruments: four coterminal European payer swaptions. Each refers to a swap ending in year 7 (2×5: exercisable in 2 years, 5-year swap; …; 5×2). The exercise opportunities of the Bermudan swaption are exactly these, so we fit the model to them. The market quotes the premiums in normal (Bachelier) volatility; the volatilities here are invented numbers for illustration.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Interest Rate Models · Chapter 6</p>
  <h1>Calibration: where do the parameters come from?</h1>
  <p class="hero-lead">In the chapters so far we took the parameters (k, θ, σ, α, β) as given. In practice we get them in two ways. We can estimate them from the time series of past interest rates: this is the dynamics under the real measure (P), and it is needed for risk management and forecasting. Or we can fit them to the option prices quoted today: this is the risk-neutral ($P^*$) calibration, and it is needed for pricing. The chapter goes through both, and shows why θ is hard and why σ is easy to determine.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{r_{t+\Delta} = a + b\,r_t + \varepsilon_t, \quad b = e^{-\theta\Delta}} \qquad \htmlClass{c-prem}{\min_{\theta,\sigma}\sum_i\big(V_i^{\text{model}}(\theta,\sigma) - V_i^{\text{market}}\big)^2}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>time series estimation: the Vasicek model is an AR(1)</span><span><i class="c-prem-bg"></i>risk-neutral calibration: fitting market prices</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-ido"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="46" r="3" fill="currentColor"/><circle cx="36" cy="40" r="3" fill="currentColor"/><circle cx="52" cy="36" r="3" fill="currentColor"/><circle cx="70" cy="28" r="3" fill="currentColor"/><circle cx="88" cy="24" r="3" fill="currentColor"/><path d="M10 50 L110 16" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>1. From a time series</b><span>AR(1), OLS = ML</span></a></li>
    <li><a href="#c-cir"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 C 30 54, 40 14, 60 14 S 90 50, 110 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Estimating CIR</b><span>weighted regression</span></a></li>
    <li><a href="#c-piac"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="30" width="14" height="24" fill="currentColor" opacity=".5"/><rect x="40" y="26" width="14" height="28" fill="currentColor" opacity=".5"/><rect x="66" y="22" width="14" height="32" fill="currentColor" opacity=".5"/><path d="M10 30 L110 18" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. To market prices</b><span>swaptions, Jamshidian</span></a></li>
    <li><a href="#c-folyamat"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 32 H 106" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="20" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="100" cy="32" r="6" fill="var(--hero-accent)"/></svg><b>4. The daily process</b><span>curve, calibration, pricing</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-ido">From a time series</a><a href="#c-cir">CIR</a><a href="#c-piac">To market prices</a><a href="#c-folyamat">In practice</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The models: <a href="#/kamat/vasicek">Vasicek</a>, <a href="#/kamat/cir">CIR</a>; the tree: <a href="#/kamat/fa">Chapter 5</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Calibration</b><i>fitting the parameters</i><p>Choosing the parameters of the model so that the model reproduces certain observed quantities (prices, a time series) as well as possible. We are not looking for a “true” parameter but for one with which the model can be used for its purpose.</p></div>
  <div><b>Real and risk-neutral measure</b><i>P and P*</i><p>The measure P describes the actual behaviour of interest rates, $P^*$ is the measure used for pricing. The volatility (σ) is the same in both (Girsanov's theorem), the drift differs by the market price of risk (λ).</p></div>
  <div><b>Discretisation</b><i>from continuous to discrete time</i><p>A discrete-time (for example monthly) model from the continuous one. For Vasicek this is exact: the conditional distribution is normal, so the monthly observations follow an AR(1) process, without approximation.</p></div>
  <div><b>AR(1) process</b><i>autoregressive process</i><p>$y_{t+1} = a + b\,y_t + \varepsilon_{t+1}$, with independent normal errors: the next value is a linear function of the present one plus noise. It is stationary if $|b| \lt 1$.</p></div>
  <div><b>Ordinary least squares (OLS)</b><i>regression</i><p>The regression line that minimises the sum of squared errors. With normal errors the conditional maximum likelihood estimate of the AR(1) is exactly the OLS.</p></div>
  <div><b>Maximum likelihood (ML)</b><i>maximum likelihood</i><p>We choose the parameter under which the observed data are the most likely. We maximise the product of the densities (in practice the log-likelihood).</p></div>
  <div><b>Bias</b><i>systematic error</i><p>The expected value of the estimator differs from the true parameter. In a short sample the OLS estimate of the AR(1) coefficient b is biased downwards, so we overestimate θ: we see mean reversion that is too fast.</p></div>
  <div><b>Implied volatility</b><i>the market's σ</i><p>The volatility which, put into a standard formula (here Bachelier), gives the market price. The market quotes in this unit; we also convert the price calculated from the model into it for the comparison.</p></div>
  <div><b>Coterminal swaptions</b><i>the same final maturity</i><p>Swaptions with the same final maturity: 2×5, 3×4, 4×3, 5×2 years (exercise × length of the swap, each ends in year 7). The possible exercises of the Bermudan swaption are exactly these.</p></div>
  <div><b>Identifiability</b><i>can the data tell?</i><p>A parameter can be determined well if another value of it gives a noticeably worse fit. If the objective function is flat in one direction, the parameter is weakly identified and the calibration is unstable.</p></div>
</div>

<h3>A little history</h3>
<p>Kenneth Chan, Andrew Karolyi, Francis Longstaff and Anthony Sanders (CKLS, 1992) estimated the Vasicek, CIR and other short rate models at the same time on a time series of US short rates in the general form $dr = (\alpha + \beta r)dt + \sigma r^\gamma dW$, and found that volatility increases more strongly with the level of the interest rate ($\gamma \approx 1.5$) than CIR assumes. In practical pricing, however, calibration to market prices has spread instead of time series estimation: Hull and White (1990, 1994) from cap and swaption prices, while Farshid Jamshidian (1989) gave the closed formula of the swaption in a one-factor model, which made calibration fast. Today a desk pricing Bermudan swaptions typically fixes θ, and fits σ (often a time-dependent σ(t)) to the coterminal swaptions.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>σ is easy, θ is hard</strong><p>Volatility can be estimated accurately from short-term movements, and the denser the sampling, the better. Mean reversion shows in the long-term behaviour: it needs decades of data, and even so its error is large.</p></div>
  <div class="tile t2"><strong>Another measure, another purpose</strong><p>For pricing the $P^*$ parameters are needed, and these are contained in market prices, not in past interest rates. For risk management (VaR, stress test), on the other hand, the real dynamics is needed.</p></div>
  <div class="tile t3"><strong>Fit to what we price</strong><p>The price of a Bermudan swaption is determined most of all by the coterminal European swaptions. If the model reproduces these, the Bermudan price depends only on the correlation between the exercises.</p></div>
</div>

<h3>The assumptions of the methods, and why they are needed</h3>
<div class="assume">
<p><b>1. The time series comes from the model, with constant parameters.</b> Only then does it make sense to estimate a single pair of θ and σ. In reality monetary policy regimes alternate (for example before and after 2008), and the estimated parameters depend on the sample period.</p>
<p><b>2. The observed interest rate is the short rate of the model.</b> The r of the model is an instantaneous interest rate that is not traded; instead we use an overnight or one-month rate. This introduces a measurement error, which biases mainly the estimate of mean reversion.</p>
<p><b>3. The errors are independent and normal.</b> This makes OLS the maximum likelihood estimator. With fat-tailed or jumpy interest rate changes (central bank decisions) OLS is still consistent, but the usual standard errors and tests can be misleading in a finite sample.</p>
<p><b>4. The market prices are arbitrage-free and simultaneous.</b> We take the calibrating swaptions from prices quoted at the same moment, with the same yield curve. If the prices are old or the curve is different, the calibration pushes the error into the parameters.</p>
<p><b>5. The model is flexible enough for the calibrating prices, but not too flexible.</b> With two parameters (θ, σ) four prices can be reproduced only approximately; with a time-dependent σ(t) exactly, but then the parameters may jump from day to day. The balance between the two is one of the main questions of practice.</p>
</div>
</section>

<section class="sec" id="c-ido">
<h2><span class="num">1</span>Estimation from a time series: the Vasicek model as an AR(1)</h2>
<p>The conditional distribution of the Vasicek model (Chapter 2) gives exactly an AR(1) process for data measured at intervals of Δ. The three parameters can be calculated back from the two coefficients of the regression and the standard deviation of the residuals.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Exact discretisation</span>$$r_{t+\Delta} = \underbrace{\tfrac{k}{\theta}(1 - e^{-\theta\Delta})}_{a} + \underbrace{e^{-\theta\Delta}}_{b}\,r_t + \varepsilon, \quad \varepsilon \sim N(0, s^2)$$<p>$s^2 = \frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta})$.</p></div>
  <div class="fcard"><span class="flabel">Calculating back</span>$$\hat\theta = -\frac{\ln\hat b}{\Delta}, \quad \hat k = \frac{\hat a\,\hat\theta}{1 - \hat b}, \quad \hat\sigma = \hat s\sqrt{\frac{2\hat\theta}{1 - \hat b^2}}$$<p>If $\hat b \ge 1$, the estimated process does not revert to the mean: $\hat\theta$ makes no sense.</p></div>
  <div class="fcard"><span class="flabel">Why is θ hard?</span>$$\mathrm{sd}(\hat b) \approx \sqrt{\frac{1 - b^2}{n}}, \qquad \mathrm{sd}(\hat\theta) \approx \frac{\mathrm{sd}(\hat b)}{b\,\Delta}$$<p>With monthly data $\Delta = 1/12$: the small error in b appears 12 times larger in θ.</p></div>
</div>
<details class="derive"><summary>Derivation: the conditional maximum likelihood is exactly the OLS</summary>
<p><b>1. Likelihood.</b> Conditional on the first observation, the density of the data is the product of the conditional normal densities: $L = \prod_{t}\frac{1}{\sqrt{2\pi}s}\exp\big(-\frac{(r_{t+1} - a - br_t)^2}{2s^2}\big)$.</p>
<p><b>2. Log-likelihood.</b> $\ell(a, b, s) = -\frac{n}{2}\ln(2\pi s^2) - \frac{1}{2s^2}\sum_t(r_{t+1} - a - br_t)^2$. In a and b this is the minimisation of the sum of squares: exactly the OLS line. Differentiating with respect to s, $\hat s^2 = \frac{1}{n}\sum\hat\varepsilon_t^2$.</p>
<p><b>3. Invariance.</b> The maximum likelihood estimate is invariant to reparametrisation: if the ML estimate of (a, b, s) is $(\hat a, \hat b, \hat s)$, then that of $(k, \theta, \sigma)$ is the value calculated back above. So there is no need to maximise the non-linear likelihood directly in θ.</p>
<p><b>4. Bias.</b> The bias of the OLS estimate of the AR(1) coefficient in a short sample is approximately $-\frac{1 + 3b}{n}$ (Kendall, 1954). b is close to 1, so the bias is negative, and $\hat\theta$ is biased upwards: the sample shows mean reversion that is too fast.</p>
</details>
<div class="viz" id="viz-ols"></div>
</section>

<section class="sec" id="c-cir">
<h2><span class="num">2</span>Estimating the CIR model</h2>
<p>The conditional distribution of the CIR model is non-central χ² (Chapter 3), so the exact maximum likelihood works with a density containing the Bessel function. A simple and often good enough method is the regression of the Euler discretisation, weighted with the square root.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Euler step</span>$$r_{t+\Delta} - r_t = (\alpha - \beta r_t)\Delta + \sigma\sqrt{r_t}\sqrt{\Delta}\,z$$<p>The standard deviation of the error is $\sigma\sqrt{r_t\Delta}$: heteroscedastic, it depends on the level of the interest rate.</p></div>
  <div class="fcard"><span class="flabel">Weighted regression</span>$$\frac{r_{t+\Delta} - r_t}{\sqrt{r_t}} = \alpha\frac{\Delta}{\sqrt{r_t}} - \beta\Delta\sqrt{r_t} + \sigma\sqrt{\Delta}\,z$$<p>Dividing by $\sqrt{r_t}$, the standard deviation of the error is constant: OLS without a constant, with two explanatory variables.</p></div>
  <div class="fcard"><span class="flabel">Exact ML</span>$$\ell = \sum_t\ln f_{\chi^2}\big(2\kappa\,r_{t+\Delta};\ 2\nu,\ 2\kappa r_te^{-\beta\Delta}\big) + \ln 2\kappa$$<p>Numerical maximisation; the weighted OLS is a good starting value.</p></div>
</div>
<p>The estimated σ here is the volatility parameter multiplied by $\sqrt{r}$: at an interest rate of 4.5% the absolute volatility $\sigma\sqrt{r}$ is what matters, so the CIR parameter of the homework (σ = 4.75%) corresponds to a Vasicek σ of 1%. The CKLS-type generalisation ($\sigma r^\gamma$) also estimates the exponent γ; if γ is far from 1/2, the level dependence of the CIR model does not suit the data.</p>
</section>

<section class="sec" id="c-piac">
<h2><span class="num">3</span>Risk-neutral calibration to swaption prices</h2>
<p>For pricing we fit the $P^*$ parameters to market prices. In the Hull–White model (the fitted Vasicek) the European swaption has a closed formula, so calibration is fast: four closed formulas for every pair (θ, σ), and one optimisation.</p>
<div class="deal" data-deal="coterm"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Jamshidian decomposition</span>$$\Big(1 - \sum_ic_iP(T_0,T_i)\Big)^+ = \sum_ic_i\big(X_i - P(T_0,T_i)\big)^+$$<p>$c_i = K$, the last one is $1 + K$; $X_i = P(T_0,T_i)|_{r = r^*}$, where $\sum c_iX_i = 1$.</p></div>
  <div class="fcard"><span class="flabel">Zero-coupon bond put (Hull–White)</span>$$\mathrm{ZBP} = X\,P(0,T_0)\,\Phi(-h + \sigma_p) - P(0,T_i)\,\Phi(-h)$$<p>$\sigma_p = \sigma\sqrt{\frac{1 - e^{-2\theta T_0}}{2\theta}}\,B(T_0,T_i)$, $h = \frac{1}{\sigma_p}\ln\frac{P(0,T_i)}{P(0,T_0)X} + \frac{\sigma_p}{2}$.</p></div>
  <div class="fcard"><span class="flabel">Market price (Bachelier)</span>$$V^{\text{market}} = A(0)\,\sigma_N\sqrt{T_0}\,\big(d\,\Phi(d) + \phi(d)\big), \quad d = \frac{S - K}{\sigma_N\sqrt{T_0}}$$<p>$A(0) = \sum P(0,T_k)$ is the annuity, S the forward swap rate.</p></div>
</div>
<details class="derive"><summary>Why does the swaption break down into a sum of options on zero-coupon bonds?</summary>
<p><b>1. The payer swaption as a put.</b> At $T_0$ the value of the payer swap is $1 - \sum_ic_iP(T_0,T_i)$, where the fixed leg is a bond paying a coupon of K. The payer swaption is thus a put with a strike of 1 on this coupon bond.</p>
<p><b>2. One-factor monotonicity.</b> In a one-factor model every $P(T_0,T_i) = A_ie^{-B_ir(T_0)}$ is strictly decreasing in r, so the price of the coupon bond is too. There is a single $r^*$ at which the price of the bond is exactly 1.</p>
<p><b>3. The decomposition.</b> Let $X_i = A_ie^{-B_ir^*}$; then $\sum c_iX_i = 1$. If $r(T_0) \gt r^*$, every $P(T_0,T_i) \lt X_i$, the put is exercised, and $1 - \sum c_iP_i = \sum c_i(X_i - P_i)$, where every term is positive. If $r(T_0) \le r^*$, every term is non-positive, and both sides are 0. The payoff is thus a sum of puts on zero-coupon bonds, and each has a closed formula.</p>
<p><b>4. Limitation.</b> This works only in a one-factor model; in a two-factor model there is no single $r^*$, and an approximate (or numerical) formula is needed.</p>
</details>
<div class="viz" id="viz-calib"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">4</span>Daily calibration on an interest rate derivatives desk</h2>
<ol class="steps">
  <li><span class="who">Market data</span><b>Curves.</b> In the morning the discount curve (OIS, for example €STR) and the projection curve are built from the quoted deposit, futures and swap rates.</li>
  <li><span class="who">Market data</span><b>Volatilities.</b> From the swaption matrix of the brokers and clearing houses (exercise × swap length, in normal volatility) the calibrating instruments suited to the product are selected: for a Bermudan swaption the coterminal series.</li>
  <li><span class="who">Quant</span><b>Fixing θ.</b> Mean reversion is not calibrated daily, because the profile objective function is flat (see above): a desk-level value is used, estimated from history or from correlation products, and it is rarely modified.</li>
  <li><span class="who">Pricing system</span><b>Fitting σ.</b> A time-dependent σ(t) is bootstrapped: the σ lasting until the first exercise to the first swaption, the next one to the second, and so on, so every calibrating price is reproduced exactly.</li>
  <li><span class="who">Risk management</span><b>Check.</b> The daily change of the calibrated parameters and the calibration error are monitored; if a price cannot be fitted, this indicates an error in the market data or the limits of the model. The independent price verification (IPV) at the monthly closing compares the model prices with market prices.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">5</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ We price with parameters estimated from a time series.</b><p class="ok">✓ For pricing $P^*$ parameters are needed, which come from market prices. The real drift differs by the market price of risk; only σ is common.</p></div>
  <div class="bad"><b>✗ The $\hat b$ of the regression is directly the speed of mean reversion.</b><p class="ok">✓ $b = e^{-\theta\Delta}$, so $\hat\theta = -\ln\hat b/\Delta$; with monthly data this magnifies the error in b 12 times.</p></div>
  <div class="bad"><b>✗ The standard deviation of the residuals is σ itself.</b><p class="ok">✓ $\hat s = \sigma\sqrt{(1 - e^{-2\theta\Delta})/(2\theta)}$; for a small Δ $\approx \sigma\sqrt{\Delta}$, so it has to be annualised.</p></div>
  <div class="bad"><b>✗ A calibration is good if the error is zero.</b><p class="ok">✓ With few parameters it is not zero; what matters is that the relevant instruments (coterminal swaptions) fit well and the parameters are stable from day to day.</p></div>
  <div class="bad"><b>✗ θ is always calibrated freely too.</b><p class="ok">✓ The profile objective function is flat in θ: many values of θ fit equally well (with the σ belonging to them). A free θ gives unstable parameters and jumping hedge ratios.</p></div>
  <div class="bad"><b>✗ We estimate CIR with the same plain OLS as Vasicek.</b><p class="ok">✓ The standard deviation of the error is proportional to $\sigma\sqrt{r}$, so a regression weighted with $\sqrt{r_t}$ (or exact ML) is needed.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">6</span>Practice questions</h2>
<div class="quiz">
<details><summary>How do you estimate the parameters of the Vasicek model from monthly interest rate data?</summary>
<div class="ans">$r_{t+1} = a + br_t + \varepsilon$ with OLS; $\hat\theta = -12\ln\hat b$, $\hat k = \hat a\hat\theta/(1 - \hat b)$, $\hat\sigma = \hat s\sqrt{2\hat\theta/(1 - \hat b^2)}$. This is the conditional ML estimate.</div></details>
<details><summary>Why is the estimate of θ inaccurate, and in which direction is it biased?</summary>
<div class="ans">Mean reversion shows in the long-term behaviour; the standard deviation of the estimate is about $\sqrt{(1 - b^2)/n}/(b\Delta)$. $\hat b$ is biased downwards ($\approx -(1 + 3b)/n$), so $\hat\theta$ upwards.</div></details>
<details><summary>How do you estimate the CIR model simply?</summary>
<div class="ans">Dividing the Euler step by $\sqrt{r_t}$: $(r_{t+\Delta} - r_t)/\sqrt{r_t} = \alpha\Delta/\sqrt{r_t} - \beta\Delta\sqrt{r_t} + \sigma\sqrt{\Delta}z$, OLS without a constant.</div></details>
<details><summary>What is the Jamshidian decomposition, and why does it work?</summary>
<div class="ans">In a one-factor model the price of the coupon bond is monotone in r, so there is an $r^*$, and the put on the coupon bond is the sum of puts on zero-coupon bonds with strikes $X_i = P_i(r^*)$.</div></details>
<details><summary>To which instruments do you calibrate the model of the Bermudan swaption?</summary>
<div class="ans">To the coterminal European swaptions (2×5, 3×4, 4×3, 5×2), because these are the possible exercises of the Bermudan one.</div></details>
<details><summary>What is the difference between the parameters under P and under $P^*$?</summary>
<div class="ans">σ is the same, the drift differs by the market price of risk: for Vasicek $k^* = k - \lambda\sigma$. We estimate P from a time series, and calibrate $P^*$ from market prices.</div></details>
</div>
</section>
`;

  // ---------- 1. OLS-becslés szimulált adatokon ----------
  function vizOLS(root) {
    const f = frame(root, 'Estimating the Vasicek parameters from monthly data', 'We simulate a monthly interest rate series with the chosen “true” parameters and estimate them with OLS. On the left the scatter of r(t+1) against r(t) with the estimated line and the 45° line (the difference of the two lines is mean reversion). On the right the histogram of the θ estimates of 400 independent samples: this is how much the estimate scatters from the same amount of data. The orange line is the true θ.');
    const sTh = slider(f.ctr, { label: 'true θ', min: 0.02, max: 1, step: 0.01, value: 0.15, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'true σ', min: 0.002, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    const sM = slider(f.ctr, { label: 'long-run mean k/θ', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const sY = slider(f.ctr, { label: 'length of the data (years)', min: 3, max: 50, step: 1, value: 15, format: n0 }, upd);
    let seed = 1; actionButton(f, 'New sample', () => { seed++; upd(); });
    const [Lp, Rp] = twin(f);
    const D = 1 / 12;
    function sim(g, th, s, mu, n) { const b = Math.exp(-th * D), a = mu * (1 - b), sd = Math.sqrt(s * s / (2 * th) * (1 - b * b)); const r = [mu + s / Math.sqrt(2 * th) * normal(g)]; for (let i = 0; i < n; i++) r.push(a + b * r[i] + sd * normal(g)); return r; }
    function ols(r) { const n = r.length - 1; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sx += r[i]; sy += r[i + 1]; sxx += r[i] * r[i]; sxy += r[i] * r[i + 1]; }
      const b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n; let ss = 0; for (let i = 0; i < n; i++) ss += (r[i + 1] - a - b * r[i]) ** 2; return { a, b, s: Math.sqrt(ss / n), n, mx: sx / n }; }
    function upd() {
      const th = sTh.value, s = sS.value, mu = sM.value, n = sY.value * 12, g = rng(5 + seed * 101);
      const r = sim(g, th, s, mu, n), e = ols(r), thH = e.b > 0 && e.b < 1 ? -Math.log(e.b) / D : NaN, kH = e.a * thH / (1 - e.b), sH = e.s * Math.sqrt(2 * thH / (1 - e.b * e.b));
      const pts = []; for (let i = 0; i < n; i++) pts.push([r[i], r[i + 1]]);
      const lo = Math.min(...r), hi = Math.max(...r), pad = (hi - lo) * 0.08 + 0.001;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [lo - pad, hi + pad], label: 'r(t)', format: p1, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'r(t + 1 month)', format: p1 },
        legend: [{ label: 'monthly pairs of points', color: C1 }, { label: 'OLS line', color: C4 }, { label: '45° (no mean reversion)', color: MUTED }],
        series: [{ type: 'line', data: [[lo - pad, lo - pad], [hi + pad, hi + pad]], color: MUTED, width: 1.2, dash: '4 4', hover: false }, { type: 'points', data: pts, color: fade(C1, 55), r: 2.5 },
          { type: 'line', data: [[lo - pad, e.a + e.b * (lo - pad)], [hi + pad, e.a + e.b * (hi + pad)]], color: C4, width: 2.4, hover: false }],
        tooltip: q => `${p2(q[0])} → ${p2(q[1])}` });
      const g2 = rng(77 + seed * 13), ths = []; let neg = 0;
      for (let m = 0; m < 400; m++) { const rr = sim(g2, th, s, mu, n), ee = ols(rr); if (ee.b > 0 && ee.b < 1) ths.push(-Math.log(ee.b) / D); else neg++; }
      const xmax = Math.max(th * 4, 0.3), nb = 30, w = xmax / nb, cnt = new Array(nb).fill(0); let over = 0; ths.forEach(v => { const b = Math.floor(v / w); if (b < nb) cnt[b]++; else over++; });
      const srt = ths.slice().sort((u, v) => u - v), med = srt[Math.floor(srt.length / 2)] || NaN, mean = ths.reduce((u, v) => u + v, 0) / Math.max(ths.length, 1), sdT = Math.sqrt(ths.reduce((u, v) => u + (v - mean) ** 2, 0) / Math.max(ths.length - 1, 1)), ym = Math.max(...cnt) * 1.15 + 1;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, xmax], label: 'estimated θ (from 400 samples)', format: n2, ticks: 5 }, y: { domain: [0, ym], label: 'frequency', format: n0 },
        legend: [{ label: 'estimated θ values', color: C3 }, { label: 'true θ', color: C4 }, { label: 'median', color: C2 }],
        series: cnt.map((c, i) => ({ type: 'segment', from: [(i + 0.5) * w, 0], to: [(i + 0.5) * w, c], color: fade(C3, 75), width: 7 })).concat([{ type: 'vline', value: th, color: C4, dash: '4 3' }, { type: 'vline', value: Math.min(med, xmax), color: C2, dash: '2 3' }]),
        tooltip: q => `θ ≈ ${n2(q[0])}` });
      f.out.innerHTML = `<span>estimated θ = <b>${isNaN(thH) ? 'none (b ≥ 1)' : n3(thH)}</b> (true ${n2(th)})</span><span>estimated σ = <b>${isNaN(sH) ? '–' : p2(sH)}</b> (true ${p2(s)})</span><span>400 estimates: median <b>${n3(med)}</b>, mean <b>${n3(mean)}</b>, std. dev. <b>${n3(sdT)}</b></span><span>estimated b ≥ 1: <b>${neg}/400</b>${over ? `; above ${n2(xmax)}: ${over}` : ''}</span>`;
      const b = Math.exp(-th * D), sdb = Math.sqrt((1 - b * b) / n);
      explain(f.calc, null, [
        [`The regression on ${n} monthly pairs of points (the OLS formulas: \\(\\hat b = \\mathrm{Cov}(r_t, r_{t+1})/\\mathrm{Var}(r_t)\\), \\(\\hat a = \\bar r_{+} - \\hat b\\,\\bar r\\)):`, String.raw`\hat b = ${F(e.b, 5)}, \qquad \hat a = ${F(e.a, 6)}, \qquad \hat s = ${F(e.s, 6)}`],
        ['Calculating back the parameters (Δ = 1/12):', isNaN(thH) ? String.raw`\hat b = ${F(e.b, 5)} \ge 1 \;\Rightarrow\; \hat\theta = -12\ln\hat b \le 0:\ \text{the sample shows no mean reversion}` : String.raw`\hat\theta = -12\ln ${F(e.b, 5)} = ${F(thH, 4)}, \quad \hat k = \frac{${F(e.a, 6)}\cdot ${F(thH, 4)}}{1 - ${F(e.b, 5)}} = ${F(kH, 5)}, \quad \hat\sigma = ${F(e.s, 6)}\sqrt{\frac{2\cdot ${F(thH, 4)}}{1 - ${F(e.b, 5)}^2}} = ${pTex(sH, 3)}`],
        ['How accurate is it? The approximate standard deviation of the estimated b around the true b, then the same converted to θ:', String.raw`b = e^{-${F(th, 2)}/12} = ${F(b, 5)}, \quad \mathrm{sd}(\hat b) \approx \sqrt{\frac{1 - b^2}{${n}}} = ${F(sdb, 5)}, \quad \mathrm{sd}(\hat\theta) \approx \frac{${F(sdb, 5)}}{${F(b, 4)}/12} = ${F(sdb / (b * D), 3)}`],
        [`The simulation confirms this: in 400 samples the median of the estimated θ is ${n3(med)}, its mean ${n3(mean)} (true ${n2(th)}, the bias points upwards), and its standard deviation ${n3(sdT)}. The estimated σ, by contrast, is accurate within a few per cent: it shows clearly in the short-term movements.`, String.raw`\frac{\mathrm{sd}(\hat\theta)}{\theta} \approx ${F(sdT / th * 100, 0)}\%`],
      ]);
    }
    upd();
  }

  // ---------- 2. Kalibráció swaptionárakhoz ----------
  function vizCalib(root) {
    const f = frame(root, 'Hull–White calibration to the coterminal swaptions', 'The market normal volatility of the four calibrating swaptions (blue, illustrative numbers) and that of the model (orange) with the θ and σ values of the sliders. The “Calibrate” button finds the best pair (θ, σ). On the right the profile objective function: for every θ the squared error with the best σ. Where it is flat, θ is poorly determined. Below, the Bermudan swaption repriced with the calibrated parameters (the tree of Chapter 5).');
    const sTh = slider(f.ctr, { label: 'θ', min: 0.01, max: 0.6, step: 0.01, value: 0.09, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.002, max: 0.02, step: 0.0001, value: 0.01, format: p2 }, upd);
    actionButton(f, 'Calibrate (least squares)', () => { sTh.value = BEST[0]; sS.value = BEST[1]; upd(); });
    const [Lp, Rp] = twin(f);
    function upd() {
      const th = sTh.value, s = sS.value, mod = EXP.map(T0 => hwSwaption(th, s, T0)), iv = mod.map((m, i) => implN(EXP[i], K0, m.v));
      const all = MKT.concat(iv).map(v => v * 1e4), ymax = Math.max(...all) * 1.2;
      const lbl = v => ({ 0: '2×5', 2: '3×4', 4: '4×3', 6: '5×2' })[Math.round(v)] || '';
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 7], label: 'swaption (exercise × swap length)', format: lbl, ticks: 4 }, y: { domain: [0, ymax], label: 'normal volatility (bp)', format: n0 },
        legend: [{ label: 'market', color: C1 }, { label: 'model', color: C4 }],
        series: MKT.map((v, i) => ({ type: 'segment', from: [2 * i - 0.35, 0], to: [2 * i - 0.35, v * 1e4], color: C1, width: 22 })).concat(iv.map((v, i) => ({ type: 'segment', from: [2 * i + 0.35, 0], to: [2 * i + 0.35, v * 1e4], color: C4, width: 22 })),
          [{ type: 'points', data: MKT.map((v, i) => [2 * i - 0.35, v * 1e4]), color: C1, r: 0.1 }, { type: 'points', data: iv.map((v, i) => [2 * i + 0.35, v * 1e4]), color: C4, r: 0.1 }]),
        tooltip: q => `${n1(q[1])} bp` });
      const prof = PROFILE.map(q => [q[0], q[2]]), cur = sse(th, s), pmax = Math.max(...prof.map(q => q[1]), cur) * 1.1;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 0.6], label: 'θ', format: n1, ticks: 6 }, y: { domain: [0, pmax], label: 'squared error (bp²)', format: n0 },
        legend: [{ label: 'profile: min over σ', color: C3 }, { label: 'optimum', color: C4 }, { label: 'sliders', color: C2 }],
        series: [{ type: 'line', data: prof, color: C3, width: 2.4 }, { type: 'points', data: [[BEST[0], BEST[2]]], color: C4, r: 6 }, { type: 'points', data: [[th, cur]], color: C2, r: 5 }],
        tooltip: q => `θ = ${n2(q[0])}: ${n3(q[1])} bp²` });
      const tr = bermTree(th, s);
      f.out.innerHTML = `<span>error: <b>${n3(cur)} bp²</b></span><span>optimum: θ = <b>${n2(BEST[0])}</b>, σ = <b>${p3(BEST[1])}</b></span><span>Bermudan price (tree): <b>${n6(tr.berm)}</b></span><span>with the homework parameters: <b>${n6(BASE.berm)}</b></span>`;
      const m0 = mod[0], si = swapInfo(2), pt = m0.parts[0];
      explain(f.calc, null, [
        ['The market price of the 2×5 swaption from the Bachelier formula (annuity, forward swap rate, illustrative volatility of 82 bp):', String.raw`A(0) = \sum_{k=3}^{7}P(0,k) = ${F(si.A, 4)}, \quad S = \frac{P(0,2) - P(0,7)}{A(0)} = ${pTex(si.S, 3)}, \quad V^{\text{market}} = ${F(MKTP[0], 6)}`],
        ['The model price with the Jamshidian decomposition: first the critical interest rate at which the coupon bond is worth exactly 1:', String.raw`\sum_ic_i\,A(2,T_i)e^{-B(2,T_i)\,r^*} = 1 \;\Rightarrow\; r^* = ${pTex(m0.rs, 3)}`],
        ['Then five puts on zero-coupon bonds; the first (3-year maturity) in detail:', String.raw`X_1 = ${F(pt.X, 5)},\; \sigma_p = ${F(pt.sp, 5)},\; h = ${F(pt.h, 4)} \;\Rightarrow\; \mathrm{ZBP} = ${F(pt.zbp, 6)}; \quad V^{\text{model}} = \sum_ic_i\mathrm{ZBP}_i = ${F(m0.v, 6)}`],
        [`We convert the model price into implied volatility (${n1(iv[0] * 1e4)} bp), and minimise the sum of the squared errors of the four swaptions (measuring in basis points). According to the profile the θ direction is flat: the error of the values between θ = 0.05 and 0.3 is between ${n3(Math.min(...PROFILE.filter(q => q[0] >= 0.05 && q[0] <= 0.3).map(q => q[2])))} and ${n3(Math.max(...PROFILE.filter(q => q[0] >= 0.05 && q[0] <= 0.3).map(q => q[2])))} bp². With the calibrated parameters the price of the tree is:`, String.raw`V^{\text{Berm}}(\hat\theta = ${F(BEST[0], 2)},\ \hat\sigma = ${pTex(BEST[1], 3)}) = ${F(CAL.berm, 6)}, \qquad V^{\text{Eur}} = ${F(CAL.eur, 6)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['kamat/kalibracio'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        th: ['θ', 'Speed of mean reversion.'], sig: ['σ', 'Volatility parameter.'], k: ['k', 'The constant term of the Vasicek drift.'], a: ['a', 'The intercept of the AR(1) regression: (k/θ)(1 − e^{−θΔ}).'], b: ['b', 'The AR(1) coefficient: e^{−θΔ}.'], s: ['s', 'The standard deviation of the regression error.'],
        eps: ['ε', 'Regression error (normal).'], Dl: ['Δ', 'Sampling interval (1/12 for monthly data).'], al: ['α', 'The constant term of the CIR drift.'], be: ['β', 'The speed of mean reversion of CIR.'], kap: ['κ', 'The scaling factor of the non-central χ² distribution.'], nu: ['ν', 'Feller ratio: 2α/σ².'],
        X: ['X_i', 'The strikes of the Jamshidian decomposition: P(T₀, T_i) at the critical interest rate r*.'], rs: ['r*', 'Critical interest rate: where the price of the coupon bond is exactly 1.'], sp: ['σ_p', 'The standard deviation of the log price of the zero-coupon bond until exercise.'], Phi: ['Φ', 'Standard normal distribution function.'], ph: ['φ', 'Standard normal density.'],
        A0: ['A(0)', 'Annuity: the sum of the discount factors of the fixed payment dates.'], S: ['S', 'Forward swap rate.'], sN: ['σ_N', 'Normal (Bachelier) implied volatility.'], c: ['c_i', 'The payments of the coupon bond: K, the last one 1 + K.'], lam: ['λ', 'The market price of risk.'], P: ['P(t, T)', 'The price of a zero-coupon bond.'],
      },
      symbols: [
        [String.raw`\\hat\\theta|\\theta(?![A-Za-z])`, 'th'], [String.raw`\\hat\\sigma|\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`\\hat k|(?<![A-Za-z\\{_])k(?![A-Za-z_^*])`, 'k'], [String.raw`\\hat a`, 'a'], [String.raw`\\hat b`, 'b'], [String.raw`\\hat s`, 's'],
        [String.raw`\\varepsilon(?![A-Za-z])`, 'eps'], [String.raw`\\Delta(?![A-Za-z])`, 'Dl'], [String.raw`\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\beta(?![A-Za-z])`, 'be'], [String.raw`\\kappa(?![A-Za-z])`, 'kap'], [String.raw`\\nu(?![A-Za-z])`, 'nu'],
        [String.raw`(?<![A-Za-z\\{_])X_(?:i|1)`, 'X'], [String.raw`r\^\*`, 'rs'], [String.raw`\\sigma_p`, 'sp'], [String.raw`\\Phi(?![A-Za-z])`, 'Phi'], [String.raw`\\phi(?![A-Za-z])`, 'ph'],
        [String.raw`(?<![A-Za-z\\{_])A\(0\)`, 'A0'], [String.raw`\\sigma_N`, 'sN'], [String.raw`(?<![A-Za-z\\{_])c_i`, 'c'], [String.raw`\\lambda(?![A-Za-z])`, 'lam'], [String.raw`(?<![A-Za-z\\{_])P\((?:0|t|T_0),\s*(?:T_?[0-9i]?|[0-9]|k)\)`, 'P'],
      ],
      terms: [
        ['calibration', 'Calibration', 'Choosing the parameters so that the model reproduces observed prices or data.'], ['AR(1)', 'AR(1) process', 'y_{t+1} = a + b y_t + ε: first-order autoregressive process.'], ['OLS', 'Ordinary least squares (OLS)', 'Regression minimising the sum of squared errors.'],
        ['maximum likelihood', 'Maximum likelihood', 'It chooses the parameter under which the observed data are the most likely.'], ['bias', 'Bias', 'The expected value of the estimator differs from the true parameter.'], ['implied volatility', 'Implied volatility', 'The volatility which, put into the standard formula, gives the market price.'],
        ['Bachelier', 'Bachelier formula', 'An option price with normal (absolute) volatility.'], ['Jamshidian', 'Jamshidian decomposition', 'In a one-factor model the option on a coupon bond is a sum of options on zero-coupon bonds.'], ['coterminal', 'Coterminal swaptions', 'Swaptions with the same final maturity.'],
        ['identifi', 'Identifiability', 'A parameter can be determined well if another value of it gives a noticeably worse fit.'], ['profile objective function', 'Profile objective function', 'The objective function minimised over the other parameters, as a function of one parameter.'], ['annuity', 'Annuity', 'The sum of the discount factors of the payment dates of the fixed leg.'],
        ['swaption matrix', 'Swaption matrix', 'The table of the swaption volatilities quoted in the market by exercise and swap length.'], ['heteroszkedaszt', 'Heteroscedasticity', 'The standard deviation of the error differs from observation to observation (here it depends on the level of the interest rate).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizOLS(c.querySelector('#viz-ols')); vizCalib(c.querySelector('#viz-calib'));
      wireJumps(c);
    },
  };
})();
