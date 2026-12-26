/* English version of js/topics/aring-bootstrap.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    (f._lastBox || f.ctr).after(box); f._lastBox = box; return out;
  }
  // kiválasztó gombsor: az aktív gomb kiemelve
  function choice(f, list, init, cb) {
    let cur = init; const bs = buttons(f, list.map(([k, label]) => [label, () => { cur = k; mark(); cb(k); }]));
    const mark = () => bs.forEach((b, i) => b.classList.toggle('on', list[i][0] === cur)); mark();
    return () => cur;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  // hisztogram lépcsős vonalként: [bal, magasság], [jobb, magasság] párok
  function histo(vals, x0, x1, nb) {
    const w = (x1 - x0) / nb, cnt = new Array(nb).fill(0); let n = 0;
    vals.forEach(v => { if (!isFinite(v)) return; n++; const k = Math.floor((v - x0) / w); if (k >= 0 && k < nb) cnt[k]++; });
    const out = [[x0, 0]]; cnt.forEach((c, k) => { const h = c / (n * w); out.push([x0 + k * w, h], [x0 + (k + 1) * w, h]); }); out.push([x1, 0]);
    return out;
  }
  const hmax = h => Math.max(...h.map(q => q[1]));
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sdev = (a, d = 1) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - d)); };
  function quant(sorted, p) { const h = (sorted.length - 1) * p, i = Math.floor(h), f = h - i; return i + 1 < sorted.length ? sorted[i] + f * (sorted[i + 1] - sorted[i]) : sorted[i]; }
  const ecdf = (sorted, x) => { let lo = 0, hi = sorted.length; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] <= x) lo = m + 1; else hi = m; } return lo / sorted.length; };
  function ksDist(a, b) { // két rendezett minta Kolmogorov–Szmirnov-távolsága
    let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { const v = Math.min(a[i], b[j]); while (i < a.length && a[i] <= v) i++; while (j < b.length && b[j] <= v) j++; d = Math.max(d, Math.abs(i / a.length - j / b.length)); } return d; }
  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const cc of c) s += cc / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function digamma(x) { let r = 0; while (x < 6) { r -= 1 / x; x++; } const f = 1 / (x * x); return r + Math.log(x) - 0.5 / x - f * (1 / 12 - f * (1 / 120 - f * (1 / 252 - f * (1 / 240 - f / 132)))); }
  function trigamma(x) { let r = 0; while (x < 6) { r += 1 / (x * x); x++; } const f = 1 / (x * x); return r + 1 / x + f / 2 + f / x * (1 / 6 - f * (1 / 30 - f * (1 / 42 - f / 30))); }
  // gamma-eloszlás alakparaméterének ML-becslése: ln k − ψ(k) = ln x̄ − átlag(ln x), Newton-módszerrel
  function gammaShape(x) {
    const m = mean(x), lm = mean(x.map(Math.log)), s = Math.log(m) - lm; let k = (3 - s + Math.sqrt((s - 3) ** 2 + 24 * s)) / (12 * s);
    for (let it = 0; it < 30; it++) { const fk = Math.log(k) - digamma(k) - s, d = 1 / k - trigamma(k), nk = k - fk / d; k = nk > 0 ? nk : k / 2; if (Math.abs(fk) < 1e-12) break; }
    return { k, s, m, lm };
  }
  function gammaSample(g, a) { // Marsaglia–Tsang
    if (a < 1) { const u = Math.max(g(), 1e-300); return gammaSample(g, a + 1) * Math.pow(u, 1 / a); }
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x, v; do { x = normal(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
  }
  const gammaPdf = (x, k, th) => x <= 0 ? 0 : Math.exp((k - 1) * Math.log(x) - x / th - lgamma(k) - k * Math.log(th));

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Price Fluctuations · Chapter 4</p>
  <h1>The bootstrap: the sample learns from itself</h1>
  <p class="hero-lead">An estimate is worth little in itself: we have to know how far we can trust it. Classical statistics gives formulas for this, but they work only for simple statistics and with strong assumptions (normality, large sample). The bootstrap instead resamples with the computer: it treats the existing sample as if it were the population, draws many new samples from it, and looks at how much the estimate fluctuates. In this chapter we look at why it works, when it does not, and how to apply it to time series, to extremes and to model assessment.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\hat\vartheta^{*}_b = t\big(X^{*}_{1,b}, \dots, X^{*}_{n,b}\big),\quad X^{*}_{i,b} \sim \hat F_n} \qquad \htmlClass{c-prem}{\widehat{\mathrm{se}}_{\text{boot}} = \sqrt{\tfrac{1}{B - 1}\textstyle\sum_{b=1}^B\big(\hat\vartheta^{*}_b - \bar\vartheta^{*}\big)^2}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>bootstrap replicates: the estimate recalculated on samples drawn with replacement</span><span><i class="c-prem-bg"></i>the standard deviation of the replicates: the estimate of the standard error of the estimate</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-iid"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="40" cy="32" r="6" fill="currentColor" opacity=".5"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="18" r="6" fill="var(--hero-accent)"/><circle cx="80" cy="32" r="6" fill="currentColor" opacity=".5"/><circle cx="100" cy="32" r="6" fill="var(--hero-accent)"/></svg><b>1. The basic idea</b><span>samples with replacement</span></a></li>
    <li><a href="#c-ci"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 56, 45 10, 60 10 S 80 56, 110 56" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><path d="M34 40 H 92" stroke="var(--hero-accent)" stroke-width="4"/></svg><b>2. Intervals</b><span>percentile, BCa</span></a></li>
    <li><a href="#c-mn"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 H 40 V 20 L 110 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/><path d="M10 56 C 40 30, 70 14, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. When it does not work</b><span>m-out-of-n</span></a></li>
    <li><a href="#c-fuggo"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="22" width="30" height="20" fill="var(--hero-accent)" opacity=".8"/><rect x="45" y="22" width="30" height="20" fill="currentColor" opacity=".4"/><rect x="80" y="22" width="30" height="20" fill="var(--hero-accent)" opacity=".8"/></svg><b>4. Time series</b><span>block bootstrap</span></a></li>
    <li><a href="#c-par"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 30 0, 50 0, 110 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M70 10 V 56" stroke="currentColor" stroke-width="2" opacity=".6" stroke-dasharray="4 3"/></svg><b>5. Parametric</b><span>simulated from a model</span></a></li>
    <li><a href="#c-eval"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 C 40 20, 70 12, 110 8" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M10 40 C 40 24, 60 22, 110 46" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>6. Model assessment</b><span>.632 and CV</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-iid">Basic idea</a><a href="#c-ci">Intervals</a><a href="#c-mn">m-out-of-n</a><a href="#c-fuggo">Dependent data</a><a href="#c-par">Parametric</a><a href="#c-eval">Model assessment</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The details of cross-validation are in the <a href="#/aring/lasso">LASSO</a> chapter, the extreme value models in the <a href="#/aring/evt">extreme value theory</a> chapter, and the fat-tailed distributions in the <a href="#/aring/stabilis">stable distributions</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Sampling distribution</b><i>how an estimate varies</i><p>The value of an estimate (for example the mean) changes from sample to sample. If we could take many independent samples from the same population, the distribution of the estimates would be the sampling distribution. The standard error and the confidence interval come from this. The trouble: we have only one sample.</p></div>
  <div><b>Standard error</b><i>the typical size of the error</i><p>The standard deviation of the sampling distribution of the estimate. For the mean it is $\sigma/\sqrt{n}$, but for the median, a quantile or a correlation there is no such simple formula.</p></div>
  <div><b>Empirical distribution function</b><i>the sample as a distribution</i><p>$\hat F_n(x) = \frac{1}{n}\#\{i : X_i \le x\}$: it puts a probability of 1/n on every observation. According to the theorem of Glivenko and Cantelli it tends uniformly to the true F. The bootstrap uses this instead of the population.</p></div>
  <div><b>Sampling with replacement</b><i>an element can be drawn again</i><p>From the sample of n elements we draw n times, putting back the element drawn each time. So one element can occur several times and another not at all: this is exactly a sample of n elements from $\hat F_n$.</p></div>
  <div><b>Bootstrap sample and replicate</b><i>resampled data, recalculated estimate</i><p>$X^{*}_1, \dots, X^{*}_n$, obtained by drawing with replacement, is the bootstrap sample; the estimate calculated on it, $\hat\vartheta^{*}$, is the replicate. The distribution of B such replicates (the bootstrap distribution) approximates the sampling distribution.</p></div>
  <div><b>Plug-in elv</b><i>plug-in principle</i><p>If a quantity depends on the distribution F of the population, let us estimate it by putting $\hat F_n$ in place of F. The bootstrap is the application of the plug-in principle to the sampling distribution of the estimate.</p></div>
  <div><b>Confidence interval and coverage</b><i>how often it contains the truth</i><p>An interval calculated from data that with repeated sampling contains the true parameter in (for example) 95% of the cases. The actual coverage probability may differ from the nominal one: we measure this with simulation.</p></div>
  <div><b>Bootstrap consistency</b><i>when it works</i><p>The bootstrap “works” if the distance between the bootstrap distribution and the true sampling distribution tends to zero as n increases. This is not always true: parts 3 and 4 of the chapter are exactly about the exceptions.</p></div>
  <div><b>Stationary time series, autocorrelation</b><i>dependence over time</i><p>A process is stationary if its probabilistic behaviour does not change over time. The autocorrelation $\rho(k)$ is the correlation of values k steps apart. If it is not zero, the observations are not independent, and the bootstrap has to preserve this.</p></div>
  <div><b>Parametric and nonparametric</b><i>with or without a model</i><p>Nonparametric bootstrap: we sample from the data. Parametric bootstrap: we fit a model (for example gamma, AR, GEV) and simulate new samples from it. The first assumes less, the second is more accurate on a small sample if the model is good.</p></div>
  <div><b>Monte Carlo error</b><i>from finitely many repetitions</i><p>We approximate the bootstrap distribution from a finite number B of repetitions, and this gives an error too (which can be reduced). For a standard error B = 200–1000, for quantiles and intervals B = 1000–10,000 is usual.</p></div>
</div>

<h3>A little history</h3>
<p>The first resampling method was the jackknife: Maurice Quenouille (1949) used it for reducing bias, John Tukey (1958) for estimating the variance, leaving out the observations one by one. Bradley Efron's 1979 paper (“Bootstrap methods: another look at the jackknife”) generalised the idea: let us not leave out, but draw with replacement. The name comes from the expression “to pull oneself up by one's own bootstraps” (Baron Munchausen pulled himself out of the swamp by his own hair): the sample estimates its own uncertainty from itself. The method became practical with the spread of computers: the 1993 book of Efron and Tibshirani made it general.</p>
<p>It soon turned out where its limits are. Kesar Singh (1981) showed that on dependent data the naive bootstrap gives a wrong result; Krishna Athreya (1987) that for distributions with infinite variance (stable ones) the bootstrap of the mean is not consistent. The corrections: the block bootstrap of Hans Künsch (1989), its circular version by Politis and Romano (1992), the automatic choice of the block size by Politis and White (2004), the AR-sieve bootstrap of Peter Bühlmann (1997), for regression the wild bootstrap of Chien-Fu Jeff Wu (1986), and for extreme statistics the m-out-of-n bootstrap of Bickel, Götze and van Zwet (1997), whose m Bickel and Sakov (2008) choose from the data. To make the intervals more accurate Efron (1987) worked out the BCa method, and for model assessment (1983, 1997) the .632 and .632+ estimators.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The sample instead of the population</strong><p>In the real world: the sample comes from F, and the estimate from that. In the bootstrap world: the bootstrap sample comes from $\hat F_n$, and the replicate from that. If $\hat F_n$ is close to F, the fluctuations of the two worlds are similar too.</p></div>
  <div class="tile t2"><strong>Computation instead of a formula</strong><p>The same algorithm works for a statistic of any complexity (median, quantile, correlation, VaR, a parameter of a fitted model): resampling, recalculation, the standard deviation or the quantiles of the replicates.</p></div>
  <div class="tile t3"><strong>What is structure in the data has to be preserved</strong><p>With dependent data blocks, with regression residuals, with extremes smaller samples or a model have to be sampled. If the sampling destroys the structure, the result is wrong.</p></div>
</div>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The observations are independent and identically distributed (for the i.i.d. bootstrap).</b> Drawing with replacement throws away all information about the order: if the observations are correlated, the bootstrap samples will be independent, and we estimate the standard error of the estimate wrongly (with positive autocorrelation we underestimate it). This is shown by Singh's counterexample; in such a case a block or model-based bootstrap is needed.</p>
<p><b>2. The sample represents the population well.</b> The bootstrap can reuse only what is in the sample. In a small sample the tail (the rare large values) is generally missing, so the bootstrap underestimates the uncertainty of the extreme quantiles.</p>
<p><b>3. The statistic is a “smooth” function of the distribution.</b> The mean, the variance and the correlation are such; according to the theory the bootstrap is then consistent, and often even more accurate than the normal approximation. The maximum, the endpoint or an extreme quantile is not smooth: here the bootstrap distribution can have an atom, and it does not converge to the right limiting distribution. In such a case an m-out-of-n or a parametric bootstrap is needed.</p>
<p><b>4. The mean needs a finite variance.</b> Efron's theorem is about the standardised mean with a finite $\sigma^2$. If the tail index of the returns is smaller than 2 (stable distribution), the bootstrap of the mean is not consistent (Athreya); m-out-of-n helps here too.</p>
<p><b>5. Sufficiently many repetitions.</b> We approximate the bootstrap distribution from B replicates. The Monte Carlo error can be reduced as far as we like by increasing B, but the error coming from the sample (the difference between $\hat F_n$ and F) cannot: more repetitions do not replace more data.</p>
</div>
</section>

<section class="sec" id="c-iid">
<h2><span class="num">1</span>The i.i.d. bootstrap and Efron's theorem</h2>
<p>The aim is to estimate the distribution $G_n$ of a statistic $T_n = t_n(X_1, \dots, X_n; F)$ (for example of the error of an estimate). We do not know the distribution F, so we replace it with the empirical distribution, and calculate the quantity needed with simulation.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bootstrap sample</span>$$X^{*}_1, \dots, X^{*}_m \sim \hat F_n = \frac{1}{n}\sum_{i=1}^n\delta_{X_i}$$<p>Drawing with replacement from the original sample; generally m = n. $\delta_{X_i}$ is a unit mass placed at the point $X_i$.</p></div>
  <div class="fcard"><span class="flabel">Replicate and bootstrap distribution</span>$$T^{*}_{m,n} = t_m(X^{*}_1, \dots, X^{*}_m;\ \hat F_n) \ \Rightarrow\ \hat G_{m,n}$$<p>The empirical distribution of the values $T^{*}$ from B repetitions estimates the sampling distribution $G_n$.</p></div>
  <div class="fcard"><span class="flabel">Standard error and bias</span>$$\widehat{\mathrm{se}} = \mathrm{sd}(\hat\vartheta^{*}_1, \dots, \hat\vartheta^{*}_B), \quad \widehat{\mathrm{bias}} = \bar\vartheta^{*} - \hat\vartheta$$<p>In estimating the bias $\hat\vartheta$ plays the role of the “true” parameter in the bootstrap world.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Efron's basic theorem</span>$$\lim_{n\to\infty}\sup_x\big|P^{*}(T^{*}_{n,n} \le x) - \Phi(x)\big| = 0 \ \text{ m.b.}$$<p>If $\sigma^2 = \mathrm{Var}(X_i)$ is finite, and $T_n = \sqrt{n}(\bar X_n - \mu)/\sigma$ is the standardised mean. $P^{*}$ is the bootstrap probability (given the sample).</p></div>
  <div class="fcard"><span class="flabel">How accurate is it?</span>$$\sup_x|\hat G_{n,n}(x) - G_n(x)| = o\big(n^{-1/2}\big)$$<p>According to the Berry–Esseen theorem the error of the normal approximation is of order $n^{-1/2}$. For a standardised (pivotal) statistic the bootstrap converges faster than this, because it reproduces the skewness too.</p></div>
  <div class="fcard"><span class="flabel">How many elements are left out?</span>$$P(X_i \notin X^{*}) = \Big(1 - \frac{1}{n}\Big)^n \to e^{-1} \approx 0.368$$<p>About 63.2% of the original elements occur in a bootstrap sample (some of them several times). This will be the basis of the .632 estimator.</p></div>
</div>
<details class="derive"><summary>Derivation: why does the bootstrap work for the mean, and where does the “faster” convergence come from?</summary>
<p><b>1. The moments of the bootstrap world.</b> The values $X^{*}_i$ are independent with distribution $\hat F_n$, so $E^{*}X^{*}_i = \bar X_n$ and $\mathrm{Var}^{*}X^{*}_i = \hat\sigma^2 = \frac{1}{n}\sum(X_i - \bar X_n)^2$. Thus $E^{*}\bar X^{*}_n = \bar X_n$ and $\mathrm{Var}^{*}\bar X^{*}_n = \hat\sigma^2/n$: the bootstrap standard deviation of the mean is exactly $\hat\sigma/\sqrt{n}$ (even without simulation).</p>
<p><b>2. The central limit theorem in the bootstrap world.</b> With a fixed sample $\sqrt{n}(\bar X^{*}_n - \bar X_n)/\hat\sigma$ is a standardised sum of independent, identically distributed terms. The error bound of the Berry–Esseen theorem is $C\cdot E^{*}|X^{*} - \bar X_n|^3/(\hat\sigma^3\sqrt{n})$; because of the law of large numbers the estimate of the third moment remains bounded, so the bound tends to zero almost surely.</p>
<p><b>3. Why is it more accurate than the normal?</b> According to the Edgeworth expansion $P(T_n \le x) = \Phi(x) + n^{-1/2}p(x)\varphi(x) + O(n^{-1})$, where p depends on the skewness. The same term appears in the expansion of the bootstrap distribution, only with the estimate of the skewness: the difference is $O_P(n^{-1})$. The normal approximation leaves out the second term completely, so its accuracy is only $O(n^{-1/2})$.</p>
<p><b>4. The proportion of the elements left out.</b> One draw misses a given element with probability $1 - 1/n$, and n independent draws all miss it with probability $(1 - 1/n)^n$; as $n \to \infty$ this is $e^{-1}$.</p>
</details>
<div class="viz" id="viz-boot"></div>
</section>

<section class="sec" id="c-ci">
<h2><span class="num">2</span>Confidence intervals: percentile and BCa</h2>
<p>The simplest idea is to use the empirical quantiles of the bootstrap replicates. This is good if the distribution of the estimate is nearly symmetric and unbiased. If it is not (for example for a correlation close to 1, which cannot be larger than 1), the interval has to be corrected: this is the purpose of the BCa (bias-corrected and accelerated) method.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Percentile interval</span>$$\big[\hat F^{-1}(\alpha/2),\ \hat F^{-1}(1 - \alpha/2)\big]$$<p>$\hat F^{-1}$ is the empirical quantile function of the B replicates. It is invariant under transformations, but does not correct bias.</p></div>
  <div class="fcard"><span class="flabel">BCa limit</span>$$\hat F^{-1}\Big(\Phi\Big(z_0 + \frac{z_\alpha + z_0}{1 - a(z_\alpha + z_0)}\Big)\Big)$$<p>$z_\alpha$ is the α-quantile of the standard normal, $z_0$ the bias correction, a the “acceleration” (the rate of change of the standard error). If $z_0 = a = 0$, we get the percentile limit.</p></div>
  <div class="fcard"><span class="flabel">Estimating the two corrections</span>$$z_0 = \Phi^{-1}\Big(\frac{\#\{\hat\vartheta^{*}_b \lt \hat\vartheta\}}{B}\Big), \quad a = \frac{\sum_i(\bar\vartheta_{(\cdot)} - \hat\vartheta_{(i)})^3}{6\big(\sum_i(\bar\vartheta_{(\cdot)} - \hat\vartheta_{(i)})^2\big)^{3/2}}$$<p>$\hat\vartheta_{(i)}$ is the (jackknife) estimate obtained by leaving out the i-th observation.</p></div>
</div>
<details class="derive"><summary>Where does the BCa formula come from?</summary>
<p><b>1. The assumption (according to the lecture).</b> There is a monotone transformation m after which the estimate is normal: $m(\hat\vartheta) \sim N\big(m(\vartheta) - z_0(1 + a\,m(\vartheta)),\ (1 + a\,m(\vartheta))^2\big)$. It allows two errors: a shift $z_0$ (bias) and a standard deviation depending linearly on the parameter (the acceleration).</p>
<p><b>2. The bias.</b> Because of monotonicity $P(\hat\vartheta \lt \vartheta) = \Phi(z_0)$. In the bootstrap world the role of $\vartheta$ is played by $\hat\vartheta$, so $z_0$ can be estimated from the proportion of the replicates below $\hat\vartheta$. If the estimate is median unbiased, this proportion is 1/2, and $z_0 = 0$.</p>
<p><b>3. The acceleration.</b> Theoretically it is proportional to the skewness of the derivative of the log-likelihood (the score); in practice we calculate it from the skewness of the jackknife estimates (the formula above). The variance can also be stabilised with a double bootstrap (taking further smaller samples from the bootstrap samples).</p>
<p><b>4. The result.</b> Calculating the interval for $\vartheta$ in the normal model and then transforming it back, we get that instead of the level α of the percentile method we have to take the bootstrap quantile of the corrected level $\alpha_1 = \Phi\big(z_0 + (z_0 + z_\alpha)/(1 - a(z_0 + z_\alpha))\big)$. The transformation m need not be known.</p>
<p><b>5. Accuracy.</b> The coverage error of a one-sided percentile limit is generally $O(n^{-1/2})$, that of the BCa $O(n^{-1})$ (“second-order accurate”).</p>
</details>
<div class="viz" id="viz-ci"></div>
</section>

<section class="sec" id="c-mn">
<h2><span class="num">3</span>When the bootstrap does not work: m-out-of-n</h2>
<p>The bootstrap of extreme statistics (maximum, endpoint, very high quantile) is not consistent: the bootstrap distribution has an atom, and the limit remains random. The intervals are typically too narrow. The correction is surprisingly simple: we take smaller bootstrap samples, of m &lt; n elements.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The problem: an atom at zero</span>$$P^{*}\big(\max X^{*} = \max X\big) = 1 - \Big(1 - \frac{1}{n}\Big)^n \to 1 - e^{-1} \approx 0.632$$<p>In 63% of the cases the bootstrap maximum is exactly the sample maximum, although the true sampling distribution is continuous.</p></div>
  <div class="fcard"><span class="flabel">m-out-of-n bootstrap</span>$$T^{*}_{m,n} = t_m(X^{*}_1, \dots, X^{*}_m;\ \hat F_n), \quad m \to \infty,\ \frac{m}{n} \to 0$$<p>With a small m the weight of the atom is $1 - (1 - 1/n)^m \approx m/n \to 0$. Drawing without replacement (subsampling) is possible too.</p></div>
  <div class="fcard"><span class="flabel">Choosing m (Bickel–Sakov)</span>$$m_j = \lceil q^jn\rceil, \quad \hat m = \arg\min_j\rho\big(T^{*}_{m_j,n},\ T^{*}_{m_{j+1},n}\big)$$<p>0 &lt; q &lt; 1; ρ is for example the Kolmogorov–Smirnov distance. Where the distribution hardly changes with m, we are in the right place.</p></div>
</div>
<details class="derive"><summary>Derivation: the example of the lecture for the mean, and why m/n → 0 is needed</summary>
<p><b>1. The test.</b> Checking $H_0: \mu = 0$ with the statistic $\sqrt{n}\bar X_n$. The right bootstrap samples from the “residuals” $X_i - \bar X_n$ (so in the bootstrap world the null hypothesis is true).</p>
<p><b>2. The error of the naive version.</b> If we bootstrap $\sqrt{m}\bar X^{*}_m$ itself: $\sqrt{m}(\bar X^{*}_m - \bar X_n) \to N(0, \sigma)$, so $\sqrt{m}\bar X^{*}_m \approx N(\sqrt{m}\bar X_n, \sigma)$. Here $\sqrt{m}\bar X_n = \sqrt{m/n}\cdot\sqrt{n}\bar X_n \to N(0, \lambda\sigma)$, where $\lambda = \lim\sqrt{m/n}$.</p>
<p><b>3. Consequence.</b> If m = n, the centre of the bootstrap distribution is a random value with distribution $N(0, \sigma)$: the quantiles are not consistent. If $m/n \to 0$, the random shift disappears, and we get the right limit $N(0, \sigma)$. For a fixed m the limiting distribution depends on m (except for the normal distribution).</p>
<p><b>4. The maximum.</b> For a uniform $U(0, \vartheta)$ sample $n(\vartheta - \max X)/\vartheta \to \mathrm{Exp}(1)$. Its bootstrap counterpart $n(\max X - \max X^{*})$ is zero with a probability of 63%, so it does not tend to Exp(1). $m(\max X - \max X^{*}_m)$, however, does if $m/n \to 0$ (after scaling by ϑ).</p>
<p><b>5. The price.</b> A smaller m gives an estimate with a larger variance; choosing m is a bias–variance trade-off. If the bootstrap of n elements is good too, the Bickel–Sakov algorithm gives $\hat m \sim n$.</p>
</details>
<div class="viz" id="viz-mn"></div>
</section>

<section class="sec" id="c-fuggo">
<h2><span class="num">4</span>Dependent data: block and AR-sieve bootstrap</h2>
<p>In financial time series the observations are rarely independent: volatility clusters, interest rates and spreads are autocorrelated. According to Singh's theorem in such a case the naive bootstrap estimates even the standard error of the mean wrongly. There are two solutions: to preserve the dependence in blocks, or to describe it with a model (AR) and bootstrap the independent residuals.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Singh's counterexample (1981)</span>$$\lim_{n\to\infty}\sup_x\big|P^{*}(T^{*}_{n,n} \le x) - P(T_n \le x)\big| \ne 0$$<p>If $\{X_n\}$ is stationary and m-dependent, and $\sum_{i=1}^{m-1}\mathrm{Cov}(X_1, X_{1+i}) \ne 0$. The true variance of $T_n = \sqrt{n}(\bar X_n - \mu)$ is $\sigma_m^2 = \mathrm{Var}(X_1) + 2\sum\mathrm{Cov}$, but the bootstrap sees only $\mathrm{Var}(X_1)$.</p></div>
  <div class="fcard"><span class="flabel">Circular block bootstrap (CBB)</span>$$Y^{*}_{(k-1)b+j} = Y_{i_k + j - 1},\quad j = 1..b,\ k = 1..m$$<p>$Y_t = X_{t \bmod n}$ (at its end the series continues from the beginning), $i_1, \dots, i_m$ are uniform random starting points, b is the block size, $n' = mb \approx n$.</p></div>
  <div class="fcard"><span class="flabel">Optimal block size (Politis–White)</span>$$b_{\text{opt}} = \Big(\frac{2G^2}{D}n\Big)^{1/3}, \quad G = \sum_k|k|R(k),\ D = \tfrac{4}{3}g^2(0)$$<p>R is the autocovariance, g(0) the spectral density at zero (here $\sum_kR(k)$). In the estimation we use a “flat-top” weighting λ.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Strong mixing</span>$$\alpha_X(k) = \sup\big|P(A \cap B) - P(A)P(B)\big| \to 0$$<p>A ∈ past (n ≤ 0), B ∈ future (n ≥ k). The distant past and future are more and more independent. The Politis–White theorem assumes this and $E|X_t|^{6+\delta} \lt \infty$.</p></div>
  <div class="fcard"><span class="flabel">The error of the block variance</span>$$\mathrm{MSE}\big(\hat\sigma^2_{b}\big) = \frac{G^2}{b^2} + D\frac{b}{n} + o(b^{-2}) + o\Big(\frac{b}{n}\Big)$$<p>Small b: the blocks cut the dependence apart (bias $\sim 1/b$). Large b: few independent blocks (variance $\sim b/n$). The minimum of this gives $b_{\text{opt}}$.</p></div>
  <div class="fcard"><span class="flabel">AR-sieve bootstrap</span>$$X^{*}_t = \hat\mu + \sum_{j=1}^{\hat p}\hat\varphi_j\big(X^{*}_{t-j} - \hat\mu\big) + \varepsilon^{*}_t$$<p>$\hat p$ with AIC, $\hat\varphi_j$ with the Yule–Walker equations; $\varepsilon^{*}_t$ drawn from the centred residuals, with a long “burn-in” section starting from $\hat\mu$.</p></div>
</div>
<details class="derive"><summary>Derivations: why does the i.i.d. bootstrap underestimate, and where does the formula for b<sub>opt</sub> come from?</summary>
<p><b>1. The variance of the mean with dependent data.</b> $\mathrm{Var}(\bar X_n) = \frac{1}{n}\Big(R(0) + 2\sum_{k=1}^{n-1}\big(1 - \tfrac{k}{n}\big)R(k)\Big) \approx \frac{1}{n}\sum_{k=-\infty}^\infty R(k) = \frac{2\pi f(0)}{n}$. For AR(1) ($R(k) = \varphi^kR(0)$) the bracket is approximately $R(0)(1 + \varphi)/(1 - \varphi)$.</p>
<p><b>2. The i.i.d. bootstrap sees only the first term of this:</b> $\mathrm{Var}^{*}(\bar X^{*}) = \hat R(0)/n$. With positive autocorrelation (for $\varphi = 0.6$ the difference in the variance is fourfold) it estimates the standard error at half its value: the confidence interval is too narrow and the significance false.</p>
<p><b>3. The variance of the block bootstrap.</b> The CBB mean is the average of m independent block means, so $\mathrm{Var}^{*}(\bar Y^{*}) = \mathrm{Var}(\text{block mean})/m$. The mean of a block of length b contains the autocovariances $|k| \lt b$ with the weight $(1 - |k|/b)$: the missing part is $\frac{1}{b}\sum|k|R(k) = G/b$ (this is the bias). The limited number of block means is a variance of order $b/n$.</p>
<p><b>4. Optimisation.</b> $\frac{d}{db}\big(G^2/b^2 + Db/n\big) = -2G^2/b^3 + D/n = 0$, from which $b^3 = 2G^2n/D$. In the estimation $\hat R(k) = \frac{1}{N}\sum_{i}(X_i - \bar X)(X_{i+|k|} - \bar X)$, $\hat G = \sum_{|k| \le M}\lambda(k/M)|k|\hat R(k)$, $\hat g(0) = \sum_{|k| \le M}\lambda(k/M)\hat R(k)$, where λ(t) = 1 if |t| ≤ 1/2, 2(1 − |t|) if 1/2 &lt; |t| ≤ 1, and 0 otherwise, and $M = 2\hat m$: $\hat m$ is the lag from which the correlogram is “essentially” 0.</p>
</details>
<div class="viz" id="viz-block"></div>
<h3>How does a risk manager estimate the uncertainty of the VaR with the bootstrap?</h3>
<ol class="steps">
  <li><span class="who">Risk management</span><b>The question.</b> The internal model calculates a daily 99% VaR from the historical returns of 500 days. Validation asks: how large is the uncertainty of this estimate, and how stable is the capital requirement?</li>
  <li><span class="who">Model validation</span><b>Mapping the structure.</b> Autocorrelation in the returns and in the squared returns (volatility clustering), tail thickness (Hill estimator). If the squared returns are autocorrelated, the i.i.d. bootstrap is not enough.</li>
  <li><span class="who">Quant analyst</span><b>Choosing the method.</b> Block bootstrap (block size according to Politis–White), or filtered bootstrap: fitting a GARCH model, i.i.d. bootstrap of the standardised residuals, then simulating the new paths back. For the 99% quantile, because of the tail, a parametric (GPD) or an m-out-of-n version can be considered too.</li>
  <li><span class="who">Quant analyst</span><b>Calculation.</b> B = 2000–10,000 bootstrap samples, recalculating the VaR on each; from the replicates a standard error and a percentile or BCa interval. The Monte Carlo error is checked by comparing two independent runs.</li>
  <li><span class="who">Model validation</span><b>Assessment.</b> If the interval is too wide (for example ±30%), more data, a parametric tail or a conservative buffer is put in the model. The result goes into the validation report.</li>
  <li><span class="who">Supervisor, management</span><b>Use.</b> Quantifying the uncertainty can be the basis of the model risk capital or the model reserve; the results of backtesting are compared with this.</li>
</ol>
</section>

<section class="sec" id="c-par">
<h2><span class="num">5</span>Parametric and wild bootstrap, the bootstrap in extreme value models</h2>
<p>So far we have sampled from the data, without a model. If we have a reliable model, it is worth using it in the bootstrap too: we simulate new samples from the fitted model and recalculate the statistic on them. On a small sample this is often more accurate, and it is suitable for hypothesis testing too: simulating from the model under the null hypothesis we get the null distribution of the statistic.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Parametric bootstrap</span>$$X^{*}_1, \dots, X^{*}_n \sim F_{\hat\vartheta}, \qquad \hat\vartheta^{*} = \hat\vartheta(X^{*})$$<p>We simulate from the fitted model. For a linear model: we simulate the residuals and add them to the fitted values.</p></div>
  <div class="fcard"><span class="flabel">Bootstrap p-value</span>$$p^{*} = \frac{\#\{b : |\hat k^{*}_b - 1| \ge |\hat k - 1|\}}{B}$$<p>The example of the lecture: can the shape parameter of the gamma distribution be 1 (exponential)? We simulate the samples from the exponential model under $H_0$.</p></div>
  <div class="fcard"><span class="flabel">Wild (weighted) bootstrap</span>$$\hat y^{*}_i = \hat y_i + Z_i\hat\varepsilon_i, \quad E Z_i = 0,\ \mathrm{Var}\,Z_i = 1$$<p>We do not draw but weight the residuals; every observation keeps its own residual, so it is right for heteroscedastic data too. (The classical bootstrap corresponds to multinomial weighting.)</p></div>
</div>
<p>Which one when? The rule of thumb of the lecture: <b>for model choice the nonparametric</b> bootstrap (let us not simulate from the model examined when the question is exactly whether it is good), <b>for the reliability of the model (the uncertainty of the parameters) the parametric one</b>. In extreme value models the nonparametric bootstrap often underestimates the uncertainty (the largest values of the sample limit it), so there the parametric one is the most popular; an even more cautious version is the median of the profile likelihood intervals calculated on the bootstrap samples. For high quantiles the method of Hall and Weissman estimates the error on samples with m ≪ n, and chooses the threshold with this.</p>
<details class="derive"><summary>Derivation: the ML estimate of the shape parameter and the likelihood ratio test with which we compare the bootstrap</summary>
<p><b>1. Log-likelihood.</b> The Γ(k, θ) density is $x^{k-1}e^{-x/\theta}/(\Gamma(k)\theta^k)$, so $\ell(k, \theta) = (k - 1)\sum\ln x_i - \sum x_i/\theta - n\ln\Gamma(k) - nk\ln\theta$.</p>
<p><b>2. Eliminating θ.</b> From $\partial\ell/\partial\theta = 0$, $\hat\theta = \bar x/k$. Substituting this back, for k: $\ln k - \psi(k) = \ln\bar x - \overline{\ln x} =: s$, where ψ is the digamma function. The left side is strictly decreasing, so there is a unique solution; with Newton's method it takes a few steps.</p>
<p><b>3. Likelihood ratio.</b> Under $H_0: k = 1$ (exponential) $\hat\theta_0 = \bar x$. $\mathrm{LR} = 2(\ell(\hat k, \hat\theta) - \ell(1, \bar x))$ has an asymptotic $\chi^2_1$ distribution. On a small sample this approximation can be inaccurate: the parametric bootstrap gives the exact (simulated) null distribution.</p>
<p><b>4. Why does the null distribution not depend on the scale?</b> $\hat k$ is scale invariant (s does not change if we multiply every x by c), so its distribution under $H_0$ does not depend on θ: the bootstrap p-value is exactly valid (only the Monte Carlo error remains).</p>
</details>
<div class="viz" id="viz-par"></div>
</section>

<section class="sec" id="c-eval">
<h2><span class="num">6</span>The bootstrap for model assessment: .632, .632+ and cross-validation</h2>
<p>Measuring the error of a fitted model on the training sample (resubstitution error), we get too optimistic a result. With the bootstrap we can measure on “unseen” data by predicting every observation only with the models in whose bootstrap sample it did not occur (out-of-bag, OoB). This, however, is pessimistic, because a bootstrap sample contains only 63.2% of the original data.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Out-of-bag (leave-one-out bootstrap) error</span>$$e_b = \frac{1}{n}\sum_{i=1}^n\frac{1}{|C_i|}\sum_{b \in C_i}L\big(y_i, \hat f^{*b}(x_i)\big)$$<p>$C_i$ is the set of the bootstrap samples in which the i-th observation does not occur; L is the loss (here the squared error).</p></div>
  <div class="fcard"><span class="flabel">.632 estimator (Efron, 1983)</span>$$e_{632} = e_{\text{resub}} + 0.632(e_b - e_{\text{resub}}) = 0.368e_{\text{resub}} + 0.632e_b$$<p>A weighted average of the too optimistic and the too pessimistic error. With strong overfitting it is too low.</p></div>
  <div class="fcard"><span class="flabel">.632+ estimator (Efron–Tibshirani, 1997)</span>$$e_{632+} = (1 - \omega)e_{\text{resub}} + \omega e_b, \quad \omega = \frac{0.632}{1 - 0.368R}$$<p>$R = (e_b - e_{\text{resub}})/(\gamma - e_{\text{resub}})$ is the relative overfitting, γ the “no-information” error. $0.632 \le \omega \le 1$.</p></div>
</div>
<details class="derive"><summary>Why exactly 0.632, and what does the “no-information” error γ measure?</summary>
<p><b>1. The origin of the weight.</b> An OoB prediction comes from a model that has learnt on average from $0.632n$ different points: it is further from the test point than a model learnt from n points. According to Efron's reasoning the true error is between $e_b$ and $e_{\text{resub}}$, and on the basis of the ratio of the distances it can be approximated with a weight of 0.632.</p>
<p><b>2. The no-information error.</b> $\gamma = \frac{1}{n^2}\sum_i\sum_jL(y_i, \hat f(x_j))$: this would be the error if the explanatory variables and the target variable were independent (pairing every $y_i$ with every $x_j$). This is the error of a model that “has learnt nothing”.</p>
<p><b>3. The relative overfitting.</b> R = 0 if there is no overfitting ($e_b = e_{\text{resub}}$): then ω = 0.632, and we get the .632 estimator. R = 1 if the OoB error of the model reaches the no-information level (complete overfitting): then ω = 1, and $e_{632+} = e_b$.</p>
<p><b>4. Comparison (according to the lecture).</b> 10-fold cross-validation is nearly unbiased, and its variance can be reduced by repetition; the hold-out is sensitive to the split. The procedures should be compared by their root mean squared deviation from the true error (RMSE), where the true error can be estimated accurately with simulation, with the computing time made equal.</p>
</details>
<div class="viz" id="viz-632"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ We sample a time series with the i.i.d. bootstrap.</b><p class="ok">✓ Drawing with replacement throws away the dependence; with positive autocorrelation the standard error becomes too small. A block (CBB, stationary) or model-based (AR-sieve, filtered GARCH) bootstrap is needed.</p></div>
  <div class="bad"><b>✗ We examine the maximum or the 99.9% quantile with the usual bootstrap.</b><p class="ok">✓ The bootstrap distribution has an atom at the sample maximum, and the interval is too narrow. An m-out-of-n or a parametric (GEV, GPD) bootstrap is needed.</p></div>
  <div class="bad"><b>✗ More bootstrap repetitions make up for little data.</b><p class="ok">✓ Increasing B reduces only the Monte Carlo error. The uncertainty coming from the sample (the difference between $\hat F_n$ and F) remains the same.</p></div>
  <div class="bad"><b>✗ In hypothesis testing we sample from the original data.</b><p class="ok">✓ In the bootstrap world the null hypothesis has to hold: we have to simulate from centred data (for example $X_i - \bar X_n$) or from the model under $H_0$.</p></div>
  <div class="bad"><b>✗ The percentile interval is always good.</b><p class="ok">✓ For an estimate with bias or a skewed distribution (correlation close to 1, variance, quantiles) the coverage can be below the nominal one. The BCa or the studentised (bootstrap-t) interval is more accurate.</p></div>
  <div class="bad"><b>✗ We measure the error of the model on the training sample.</b><p class="ok">✓ The resubstitution error is too optimistic. An OoB bootstrap (.632+) or K-fold cross-validation is needed.</p></div>
  <div class="bad"><b>✗ A bootstrap interval for the mean of fat-tailed returns.</b><p class="ok">✓ If the tail index is below 2 (infinite variance), the bootstrap of the mean is not consistent. A robust statistic (median) or m-out-of-n is needed.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>Describe the algorithm of the i.i.d. bootstrap for the standard error of an arbitrary statistic!</summary>
<div class="ans">Given $X_1, \dots, X_n$ and $\hat\vartheta = t(X)$. B times: we draw n elements with replacement ($X^{*}$), and calculate $\hat\vartheta^{*}_b = t(X^{*})$. The estimate of the standard error is the standard deviation of $\hat\vartheta^{*}_1, \dots, \hat\vartheta^{*}_B$; that of the bias is $\bar\vartheta^{*} - \hat\vartheta$.</div></details>
<details><summary>What does Efron's basic theorem say, and what is its condition?</summary>
<div class="ans">If $\mathrm{Var}(X_i) = \sigma^2$ is finite, the bootstrap distribution of the standardised mean tends almost surely uniformly to Φ: $\sup_x|P^{*}(T^{*}_{n,n} \le x) - \Phi(x)| \to 0$. The proof is based on the Berry–Esseen theorem; the bootstrap approximation can even be faster than the normal one.</div></details>
<details><summary>What is Singh's counterexample?</summary>
<div class="ans">For a stationary, m-dependent sequence, if $\sum_{i=1}^{m-1}\mathrm{Cov}(X_1, X_{1+i}) \ne 0$, the bootstrap distribution of $\sqrt{n}(\bar X_n - \mu)$ does not tend to the true one: the bootstrap estimates $\mathrm{Var}(X_1)$ instead of $\sigma_m^2 = \mathrm{Var}(X_1) + 2\sum\mathrm{Cov}$.</div></details>
<details><summary>Write down the limit of the BCa interval, and explain the terms!</summary>
<div class="ans">$\hat F^{-1}\big(\Phi(z_0 + (z_\alpha + z_0)/(1 - a(z_\alpha + z_0)))\big)$: $\hat F^{-1}$ is the empirical quantile function of the bootstrap statistic, $z_\alpha$ the standard normal quantile, $z_0$ the bias correction ($\Phi(z_0) = P(\hat\vartheta \lt \vartheta)$), a the acceleration (the dependence of the standard error on the parameter, estimated with the jackknife). For $z_0 = a = 0$ it is the percentile limit.</div></details>
<details><summary>Why does the bootstrap not work for the maximum, and what does m-out-of-n do?</summary>
<div class="ans">The bootstrap maximum equals the sample maximum with probability $1 - (1 - 1/n)^n \to 0.632$ (atom), while the true distribution is continuous. With samples of m &lt; n elements the weight of the atom is about m/n, which disappears if $m/n \to 0$. m is chosen by the Bickel–Sakov algorithm: $m_j = q^jn$, and the $m_j$ for which the KS distance of the consecutive bootstrap distributions is minimal.</div></details>
<details><summary>What bootstrap procedure would you suggest if we have fitted an ARMA model to a time series? (sample exam)</summary>
<div class="ans">Parametric: AR-sieve bootstrap (order chosen with AIC, Yule–Walker estimation, resampling the residuals). Nonparametric: circular block bootstrap (with the Politis–White block size). If the model is good, the AR-sieve is more accurate, especially on a small sample; if we have identified the model (the order) wrongly, or the error of the parameter estimates is large, the nonparametric block method is more reliable.</div></details>
<details><summary>How does the Politis–White method choose the block size?</summary>
<div class="ans">The MSE of the block variance estimator is $G^2/b^2 + Db/n$; its minimum is at $b_{\text{opt}} = (2G^2n/D)^{1/3}$, where $G = \sum|k|R(k)$, $D = \frac{4}{3}g^2(0)$. We estimate G and g(0) with flat-top weighting, up to the lag $M = 2\hat m$ chosen from the correlogram.</div></details>
<details><summary>What are the .632 and the .632+ estimator, and why is the second needed?</summary>
<div class="ans">$e_{632} = 0.368e_{\text{resub}} + 0.632e_b$, because the bootstrap samples contain 63.2% of the data, so the OoB error is pessimistic and the training error optimistic. With strong overfitting this is too low, so .632+ increases the weight between 0.632 and 1 according to the relative overfitting (R): $\omega = 0.632/(1 - 0.368R)$.</div></details>
<details><summary>When is it worth using a parametric bootstrap, and when a nonparametric one?</summary>
<div class="ans">A parametric one if we have a reliable model, the sample is small, or we examine the reliability of the model (the uncertainty of the parameters), and also in extreme value models. A nonparametric one for model choice and if we do not want to assume a distribution. In extreme value models the parametric one generally gives a more cautious (wider) interval.</div></details>
</div>
</section>
`;

  // ---------- 1. Az i.i.d. bootstrap ----------
  const t3 = g => { const z = normal(g); let w = 0; for (let k = 0; k < 3; k++) { const u = normal(g); w += u * u; } return z / Math.sqrt(w / 3); };
  const DISTS = {
    norm: { name: 'normal', gen: g => normal(g), th: { mean: 0, med: 0, sd: 1, q95: 1.644854 } },
    exp: { name: 'exponential', gen: g => -Math.log(1 - g()), th: { mean: 1, med: Math.LN2, sd: 1, q95: -Math.log(0.05) } },
    t3: { name: 't₃ (fat-tailed)', gen: t3, th: { mean: 0, med: 0, sd: Math.sqrt(3), q95: 2.353363 } },
    lnorm: { name: 'lognormal', gen: g => Math.exp(normal(g)), th: { mean: Math.exp(0.5), med: 1, sd: Math.sqrt((Math.E - 1) * Math.E), q95: Math.exp(1.644854) } },
  };
  const srt = a => Float64Array.from(a).sort();
  const STATS = {
    mean: { name: 'mean', tex: '\\bar X_n', f: s => mean(s) },
    med: { name: 'median', tex: '\\mathrm{med}(X)', f: s => quant(srt(s), 0.5) },
    sd: { name: 'standard deviation', tex: 's', f: s => sdev(s) },
    q95: { name: '95% quantile', tex: '\\hat q_{0.95}', f: s => quant(srt(s), 0.95) },
  };
  function vizBoot(root) {
    const f = frame(root, 'The bootstrap distribution and the true sampling distribution', 'From a single sample of n elements we draw B bootstrap samples, and recalculate the statistic on each. On the left the bootstrap distribution of the estimation error (replicate minus estimate, blue area) and the true sampling distribution (estimate minus true θ, pink line; we know this only in a simulation: from 3000 fresh samples from the population). On the right one bootstrap sample: the grey points are the original observations, and the blue columns show how many times each was drawn. The proportion of the points left out is about 36.8%.');
    const sN = slider(f.ctr, { label: 'sample size n', min: 10, max: 200, step: 10, value: 30, format: n0 }, upd);
    const sB = slider(f.ctr, { label: 'bootstrap repetitions B', min: 200, max: 5000, step: 200, value: 2000, format: n0 }, upd);
    const getD = choice(f, Object.keys(DISTS).map(k => [k, DISTS[k].name]), 'exp', upd);
    const getS = choice(f, Object.keys(STATS).map(k => [k, STATS[k].name]), 'med', upd);
    let seed = 1, tcache = null; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const D = DISTS[getD()], S = STATS[getS()], n = sN.value, B = sB.value, th = D.th[getS()];
      const g = rng(13 + seed * 101), x = []; for (let i = 0; i < n; i++) x.push(D.gen(g));
      const est = S.f(x), gb = rng(7 + seed * 17), reps = new Float64Array(B), cnt = new Array(n).fill(0), xs = new Array(n);
      for (let b = 0; b < B; b++) { for (let i = 0; i < n; i++) { const k = Math.floor(gb() * n); xs[i] = x[k]; if (b === 0) cnt[k]++; } reps[b] = S.f(xs); }
      const key = [getD(), getS(), n].join('|');
      if (!tcache || tcache.key !== key) { const gt = rng(4242 + n), tr = new Float64Array(3000), y = new Array(n); for (let r = 0; r < 3000; r++) { for (let i = 0; i < n; i++) y[i] = D.gen(gt); tr[r] = S.f(y); } tcache = { key, tr }; }
      const tr = tcache.tr, errB = Array.from(reps, v => v - est), errT = Array.from(tr, v => v - th), sb = srt(errB), st = srt(errT);
      const lo = Math.min(quant(sb, 0.003), quant(st, 0.003)), hi = Math.max(quant(sb, 0.997), quant(st, 0.997)), pd = (hi - lo) * 0.05, x0 = lo - pd, x1 = hi + pd;
      const hb = histo(errB, x0, x1, 40), ht = histo(errT, x0, x1, 40), ym = Math.max(hmax(hb), hmax(ht)) * 1.12;
      const fx = (x1 - x0) > 20 ? n0 : (x1 - x0) > 2 ? n1 : n2;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [x0, x1], label: 'estimation error', format: fx, ticks: 5 }, y: { domain: [0, ym], label: 'density', format: ym > 10 ? n0 : n1 },
        legend: [{ label: 'bootstrap: replicate − estimate', color: C1 }, { label: 'true: estimate − θ', color: C2 }],
        series: [{ type: 'area', data: hb, color: C1, opacity: 0.3 }, { type: 'line', data: hb, color: C1, width: 1.4, hover: false }, { type: 'line', data: ht, color: C2, width: 2.2, hover: false }, { type: 'vline', value: 0, color: MUTED, dash: '2 4', width: 1 }] });
      const pts0 = x.map(v => [v, 0]), pts = []; x.forEach((v, i) => { for (let c = 1; c <= cnt[i]; c++) pts.push([v, c]); });
      const xl = Math.min(...x), xh = Math.max(...x), xp = (xh - xl) * 0.05 || 1, cmax = Math.max(...cnt);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [xl - xp, xh + xp], label: 'value of the observation', format: (xh - xl) > 10 ? n0 : n1, ticks: 5 }, y: { domain: [-0.6, cmax + 0.9], label: 'number of times drawn', format: v => Math.abs(v - Math.round(v)) < 1e-9 && v >= 0 ? n0(v) : '' },
        legend: [{ label: 'original sample', color: MUTED }, { label: 'bootstrap sample 1', color: C1 }],
        series: x.map((v, i) => cnt[i] ? { type: 'segment', from: [v, 0], to: [v, cnt[i]], color: fade(C1, 60), width: 2 } : null).filter(Boolean).concat([{ type: 'points', data: pts0, color: MUTED, r: 3, ring: false }, { type: 'points', data: pts, color: C1, r: 3.5, ring: false }]),
        tooltip: q => `x = ${n2(q[0])}` });
      const seB = sdev(Array.from(reps)), seT = sdev(Array.from(tr)), biasB = mean(Array.from(reps)) - est, biasT = mean(Array.from(tr)) - th, miss = cnt.filter(c => c === 0).length, distinct = new Set(Array.from(reps)).size;
      f.out.innerHTML = `<span>estimate: <b>${n3(est)}</b> (θ = ${n3(th)})</span><span>bootstrap standard error: <b>${n3(seB)}</b></span><span>true standard error: <b>${n3(seT)}</b></span><span>bias: bootstrap <b>${n3(biasB)}</b>, true <b>${n3(biasT)}</b></span>`;
      const steps = [
        [`The value of the statistic (${S.name}) on the sample of ${n} elements (this is the estimate; the true value in the population is θ = ${n3(th)}, but in practice we do not know this):`, String.raw`\hat\vartheta = ${S.tex} = ${F(est, 4)}`],
        [`One bootstrap sample: we draw n times with replacement. Of the ${n} elements the sample on the right does not contain ${miss} (${n0(100 * miss / n)}%), but contains some elements several times. The probability that a given element is left out:`, String.raw`P(X_i \notin X^{*}) = \Big(1 - \frac{1}{${n}}\Big)^{${n}} = ${F((1 - 1 / n) ** n, 4)} \approx e^{-1} = 0.3679`],
        [`The standard deviation of B = ${B} bootstrap replicates is the estimate of the standard error. For comparison the true standard error (from the 3000 fresh samples):`, String.raw`\widehat{\mathrm{se}}_{\text{boot}} = \sqrt{\tfrac{1}{B - 1}\textstyle\sum_b\big(\hat\vartheta^{*}_b - \bar\vartheta^{*}\big)^2} = ${F(seB, 4)}, \qquad \mathrm{se}_{\text{true}} = ${F(seT, 4)}`],
      ];
      if (getS() === 'mean') { const sp = Math.sqrt(x.reduce((a, v) => a + (v - est) ** 2, 0) / n); steps.push(['For the mean the bootstrap standard deviation can be calculated without simulation too: the variance of the bootstrap world is the plug-in variance (divided by n), and that of the mean is an n-th of this. The simulated value differs from this only by the Monte Carlo error:', String.raw`\mathrm{sd}^{*}(\bar X^{*}) = \frac{\hat\sigma}{\sqrt{n}} = \frac{${F(sp, 4)}}{\sqrt{${n}}} = ${F(sp / Math.sqrt(n), 4)}, \qquad \frac{s}{\sqrt n} = ${F(sdev(x) / Math.sqrt(n), 4)}`]); }
      steps.push(['Estimating the bias: in the bootstrap world \\(\\hat\\vartheta\\) is the “true” value, so the difference of the mean of the replicates from it is the estimate of the bias:', String.raw`\widehat{\mathrm{bias}} = \bar\vartheta^{*} - \hat\vartheta = ${F(mean(Array.from(reps)), 4)} - ${sg(est, 4)} = ${F(biasB, 4)} \qquad (\text{true: } ${F(biasT, 4)})`]);
      if (getS() === 'med' || getS() === 'q95') steps.push([`This statistic (${S.name}) depends on one or two ordered elements of the sample, so the replicates take only a few different values (here ${distinct} different values from ${B} replicates): the bootstrap distribution is “lumpy”. For a small sample this gives a less accurate standard error than for the mean.`, String.raw`\#\{\hat\vartheta^{*}_1, \dots, \hat\vartheta^{*}_{${B}}\} = ${distinct}`]);
      else if (getD() === 't3' || getD() === 'lnorm') steps.push([`For a fat-tailed (${D.name}) distribution the sample rarely contains the large values of the tail, so from a single sample the bootstrap estimates the standard error very differently from sample to sample. Press the “New sample” button several times, and watch how the bootstrap standard error fluctuates compared with the true one.`, String.raw`\frac{\widehat{\mathrm{se}}_{\text{boot}}}{\mathrm{se}_{\text{true}}} = ${F(seB / seT, 3)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. Konfidenciaintervallum a korrelációra ----------
  function corrIdx(X, Y, idx) { const n = idx.length; let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (let k = 0; k < n; k++) { const i = idx[k], a = X[i], b = Y[i]; sx += a; sy += b; sxx += a * a; syy += b * b; sxy += a * b; }
    const cx = sxx - sx * sx / n, cy = syy - sy * sy / n; return (sxy - sx * sy / n) / Math.sqrt(cx * cy); }
  function genPair(g, n, rho, heavy) { const X = [], Y = [];
    for (let i = 0; i < n; i++) { const z1 = normal(g), z2 = normal(g), w = heavy ? Math.sqrt((normal(g) ** 2 + normal(g) ** 2 + normal(g) ** 2) / 3) : 1; X.push(z1 / w); Y.push((rho * z1 + Math.sqrt(1 - rho * rho) * z2) / w); }
    return { X, Y }; }
  function ciAll(X, Y, B, g) {
    const n = X.length, all = [...Array(n).keys()], r = corrIdx(X, Y, all), idx = new Array(n), bs = new Float64Array(B);
    for (let b = 0; b < B; b++) { for (let i = 0; i < n; i++) idx[i] = Math.floor(g() * n); const v = corrIdx(X, Y, idx); bs[b] = isFinite(v) ? v : r; }
    const s = Float64Array.from(bs).sort(), se = sdev(Array.from(bs)), below = bs.filter(v => v < r).length;
    const z0 = normInv(Math.min(1 - 0.5 / B, Math.max(0.5 / B, below / B)));
    const jk = all.map(i => corrIdx(X, Y, all.filter(j => j !== i))), jm = mean(jk), num3 = jk.reduce((a, v) => a + (jm - v) ** 3, 0), den = jk.reduce((a, v) => a + (jm - v) ** 2, 0), acc = den > 0 ? num3 / (6 * den ** 1.5) : 0;
    const adj = z => normCdf(z0 + (z0 + z) / (1 - acc * (z0 + z))), a1 = adj(-1.959964), a2 = adj(1.959964);
    const rc = Math.max(-0.999999, Math.min(0.999999, r)), zf = 0.5 * Math.log((1 + rc) / (1 - rc)), hw = 1.959964 / Math.sqrt(Math.max(n - 3, 1));
    return { r, s, se, below, z0, acc, a1, a2, perc: [quant(s, 0.025), quant(s, 0.975)], bca: [quant(s, a1), quant(s, a2)], fisher: [Math.tanh(zf - hw), Math.tanh(zf + hw)], norm: [r - 1.959964 * se, r + 1.959964 * se], zf, hw };
  }
  function vizCI(root) {
    const f = frame(root, 'Confidence interval for the correlation coefficient', 'On the left the bootstrap distribution of the correlation of one sample (B = 1000) and four 95% intervals: the Fisher interval based on normality, the normal one calculated with the bootstrap standard error (estimated r ± 1.96·se), the percentile and the BCa. On the right the coverage rate: repeated on 300 independent samples, how many times the interval contained the true ρ (the target is 95%). On fat-tailed data the Fisher interval goes wrong, because it is based on normality.');
    const sR = slider(f.ctr, { label: 'true correlation ρ', min: 0, max: 0.95, step: 0.05, value: 0.7, format: n2 }, upd);
    const sN = slider(f.ctr, { label: 'sample size n', min: 10, max: 100, step: 5, value: 20, format: n0 }, upd);
    const getH = choice(f, [['norm', 'normal data'], ['t', 'fat-tailed data (t₃)']], 'norm', upd);
    let seed = 1, cov = null; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const rho = Math.round(sR.value * 100) / 100, n = sN.value, heavy = getH() === 't', key = [rho, n, heavy].join('|');
      const D = genPair(rng(31 + seed * 7), n, rho, heavy), c = ciAll(D.X, D.Y, 1000, rng(55 + seed));
      if (!cov || cov.key !== key) { const g = rng(999 + n * 3), hit = { fisher: 0, norm: 0, perc: 0, bca: 0 }, R = 300;
        for (let r = 0; r < R; r++) { const d = genPair(g, n, rho, heavy), q = ciAll(d.X, d.Y, 400, g); for (const k in hit) if (q[k][0] <= rho && rho <= q[k][1]) hit[k]++; }
        cov = { key, hit, R }; }
      const xs = [c.s[0], c.s[c.s.length - 1], c.fisher[0], c.norm[0], rho], x0 = Math.max(-1, Math.min(...xs) - 0.05), x1 = Math.min(1.02, Math.max(...xs, c.norm[1]) + 0.05);
      const h = histo(Array.from(c.s), x0, x1, 40), ym = hmax(h) * 1.45, lv = [0.97, 0.91, 0.85, 0.79].map(k => k * ym);
      const ivs = [['fisher', 'Fisher-z', C3], ['norm', 'normal (bootstrap se)', MUTED], ['perc', 'percentile', C4], ['bca', 'BCa', C2]];
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [x0, x1], label: 'correlation coefficient', format: n1, ticks: 5 }, y: { domain: [0, ym], label: 'density', format: n0 },
        legend: [{ label: 'bootstrap distribution of r*', color: C1 }].concat(ivs.map(q => ({ label: q[1], color: q[2] }))),
        series: [{ type: 'area', data: h, color: C1, opacity: 0.3 }, { type: 'line', data: h, color: C1, width: 1.4, hover: false }, { type: 'vline', value: rho, color: MUTED, dash: '6 4' }, { type: 'vline', value: c.r, color: C1, dash: '2 3' }]
          .concat(ivs.map((q, i) => ({ type: 'segment', from: [Math.max(x0, c[q[0]][0]), lv[i]], to: [Math.min(x1, c[q[0]][1]), lv[i]], color: q[2], width: 5 }))),
        tooltip: q => n3(q[0]) });
      const covs = ivs.map(q => 100 * cov.hit[q[0]] / cov.R), cmin = Math.min(...covs, 88);
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [1, 9], label: 'method', format: v => ['', 'Fisher', '', 'normal', '', 'percentile', '', 'BCa', ''][Math.round(v) - 1] || '', ticks: 4 }, y: { domain: [Math.floor(cmin - 4), 100], label: 'coverage rate (%)', format: n0 },
        legend: [{ label: 'nominal 95%', color: MUTED }], series: [{ type: 'hline', value: 95, color: MUTED, dash: '6 4' }].concat(ivs.map((q, i) => ({ type: 'segment', from: [2 + 2 * i, Math.floor(cmin - 4)], to: [2 + 2 * i, covs[i]], color: q[2], width: 22 })), [{ type: 'points', data: covs.map((v, i) => [2 + 2 * i, v]), color: C1, r: 0.1, ring: false }]),
        tooltip: q => `${n1(q[1])}%` });
      const iv = a => `[${n3(a[0])}; ${n3(a[1])}]`;
      f.out.innerHTML = `<span>estimated r: <b>${n3(c.r)}</b> (ρ = ${n2(rho)})</span><span>Fisher: <b>${iv(c.fisher)}</b></span><span>percentile: <b>${iv(c.perc)}</b></span><span>BCa: <b>${iv(c.bca)}</b></span>`;
      const mce = Math.sqrt(0.95 * 0.05 / cov.R) * 100;
      explain(f.calc, null, [
        [`The correlation of the sample of ${n} elements, and the Fisher interval based on normality: the transform \\(z = \\tfrac{1}{2}\\ln\\frac{1 + r}{1 - r}\\) has an approximately normal distribution, with standard deviation \\(1/\\sqrt{n - 3}\\).`, String.raw`\hat r = ${F(c.r, 4)}, \quad z = ${F(c.zf, 4)}, \quad \tanh\big(z \mp 1.96/\sqrt{${n - 3}}\big) = [${F(c.fisher[0], 3)};\ ${F(c.fisher[1], 3)}]`],
        ['The normal interval calculated with the bootstrap standard error is symmetric, and can even reach above 1 (the correlation is at most 1):', String.raw`\hat r \pm 1.96\cdot\widehat{\mathrm{se}}_{\text{boot}} = ${F(c.r, 3)} \pm 1.96\cdot ${F(c.se, 4)} = [${F(c.norm[0], 3)};\ ${F(c.norm[1], 3)}]`],
        ['The percentile interval is the 2.5% and the 97.5% quantile of the 1000 ordered replicates:', String.raw`\big[r^{*}_{(25)},\ r^{*}_{(975)}\big] = [${F(c.perc[0], 3)};\ ${F(c.perc[1], 3)}]`],
        [`The bias correction of the BCa: of the replicates ${c.below} are smaller than \\(\\hat r\\). The acceleration comes from the skewness of the ${n} jackknife estimates:`, String.raw`z_0 = \Phi^{-1}\Big(\frac{${c.below}}{1000}\Big) = ${F(c.z0, 4)}, \qquad a = \frac{\sum(\bar r_{(\cdot)} - r_{(i)})^3}{6\big(\sum(\bar r_{(\cdot)} - r_{(i)})^2\big)^{3/2}} = ${F(c.acc, 4)}`],
        ['Instead of 2.5% and 97.5% we take the quantiles at the corrected levels:', String.raw`\alpha_1 = \Phi\Big(z_0 + \frac{z_0 - 1.96}{1 - a(z_0 - 1.96)}\Big) = ${F(c.a1, 4)}, \quad \alpha_2 = ${F(c.a2, 4)} \ \Rightarrow\ [${F(c.bca[0], 3)};\ ${F(c.bca[1], 3)}]`],
        [`Coverage on 300 independent samples (the Monte Carlo error of the simulation is about ±${n1(mce)} percentage points): ${covs[3] >= covs[2] - 0.5 ? 'the BCa is at least roughly as close to 95% as the percentile' : 'here the percentile happened to be closer to 95%'}${heavy ? '; on fat-tailed data the coverage of the Fisher interval is far below the nominal one, because it is based on normality. The bootstrap intervals are better, but these remain below 95% too: for t₃ the fourth moment is infinite, so the sample (and thus the bootstrap) also underestimates the sampling fluctuation of the correlation' : ''}.`, String.raw`\text{Fisher } ${F(covs[0], 1)}\%, \quad \text{normal } ${F(covs[1], 1)}\%, \quad \text{percentile } ${F(covs[2], 1)}\%, \quad \text{BCa } ${F(covs[3], 1)}\%`],
      ]);
    }
    upd();
  }

  // ---------- 3. m-out-of-n bootstrap a maximumra ----------
  function vizMN(root) {
    const f = frame(root, 'The bootstrap of the maximum: n out of n and m out of n', 'A uniform U(0, 1) sample; we estimate the endpoint (θ = 1) with the sample maximum. The true distribution of n(θ − max)/θ is close to Exp(1) (pink). On the left the distribution functions: the usual bootstrap (green) starts at zero with a jump of 63%, the bootstrap with m elements (blue) is close to the true one. On the right the Bickel–Sakov algorithm: the KS distance of the bootstrap distributions belonging to the consecutive sizes mⱼ = ⌈0.7ʲn⌉ (blue), and for comparison the distance from the true distribution (grey). The orange line is the m chosen by the Bickel–Sakov algorithm.');
    const sN = slider(f.ctr, { label: 'sample size n', min: 50, max: 2000, step: 50, value: 500, format: n0 }, upd);
    const sM = slider(f.ctr, { label: 'm/n (log₁₀)', min: -2.5, max: 0, step: 0.05, value: -1, format: n2 }, upd);
    let seed = 1, cache = null; buttons(f, [['New sample', () => { seed++; upd(); }], ['set m to the optimum', () => { if (cache) { sM.value = Math.log10(cache.ms[cache.jh] / cache.n); upd(); } }]]);
    const [Lp, Rp] = twin(f);
    const BB = 3000;
    function bootMax(x, M, m, g) { const n = x.length, out = new Float64Array(BB); for (let b = 0; b < BB; b++) { let mx = -Infinity; for (let i = 0; i < m; i++) { const v = x[Math.floor(g() * n)]; if (v > mx) mx = v; } out[b] = m * (M - mx) / M; } return out.sort(); }
    const ksExp = s => { let d = 0; for (let i = 0; i < s.length; i++) { const F0 = 1 - Math.exp(-s[i]); d = Math.max(d, Math.abs((i + 1) / s.length - F0), Math.abs(i / s.length - F0)); } return d; };
    function build(n) {
      const g = rng(71 + seed * 13), x = new Float64Array(n); for (let i = 0; i < n; i++) x[i] = g(); const M = Math.max(...x);
      const ms = []; for (let j = 0; ; j++) { const m = Math.ceil(0.7 ** j * n); if (m < 5) break; if (!ms.length || m < ms[ms.length - 1]) ms.push(m); }
      const gb = rng(5 + seed * 3), dists = ms.map(m => bootMax(x, M, m, gb)), ks = ms.slice(0, -1).map((m, j) => ksDist(dists[j], dists[j + 1])), kt = dists.map(ksExp);
      let jh = 0; for (let j = 1; j < ks.length; j++) if (ks[j] < ks[jh]) jh = j;
      return { key: [n, seed].join('|'), n, x, M, ms, dists, ks, kt, jh, g: gb };
    }
    function upd() {
      const n = sN.value, key = [n, seed].join('|'); if (!cache || cache.key !== key) cache = build(n);
      const c = cache, m = Math.max(5, Math.min(n, Math.round(n * 10 ** sM.value))), dm = bootMax(c.x, c.M, m, rng(3 + m + seed)), dn = c.dists[0];
      const grid = [-1e-4]; for (let k = 0; k <= 250; k++) grid.push(5 * k / 250);
      const ec = s => grid.map(v => [v, ecdf(s, v)]);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 5], label: 'n(θ − max) / θ, or its bootstrap counterpart', format: n0, ticks: 5 }, y: { domain: [0, 1.02], label: 'distribution function', format: n1 },
        legend: [{ label: 'true (≈ Exp(1))', color: C2 }, { label: `bootstrap, m = n = ${n}`, color: C3 }, { label: `bootstrap, m = ${m}`, color: C1 }],
        series: [{ type: 'line', data: grid.map(v => [v, v < 0 ? 0 : 1 - Math.exp(-v)]), color: C2, width: 2.4, hover: false }, { type: 'line', data: ec(dn), color: C3, width: 2 }, { type: 'line', data: ec(dm), color: C1, width: 2.2 }],
        tooltip: q => `F(${n2(q[0])}) = ${n3(q[1])}` });
      const lm = c.ms.map(Math.log10), kmax = Math.max(...c.ks, ...c.kt) * 1.12;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [Math.log10(4), Math.log10(n) + 0.05], label: 'm (log scale)', format: v => { const p = 10 ** v; return Math.abs(v - Math.round(v)) < 0.03 ? n0(p) : ''; }, ticks: 4 }, y: { domain: [0, kmax], label: 'KS distance', format: n2 },
        legend: [{ label: 'between mⱼ and mⱼ₊₁', color: C1 }, { label: 'from the true one', color: MUTED }, { label: 'Bickel–Sakov-optimum', color: C4 }, { label: 'chosen m', color: C3 }],
        series: [{ type: 'line', data: lm.map((v, j) => [v, c.kt[j]]), color: MUTED, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: lm.slice(0, -1).map((v, j) => [v, c.ks[j]]), color: C1, width: 2.2 }, { type: 'points', data: lm.slice(0, -1).map((v, j) => [v, c.ks[j]]), color: C1, r: 3.5 },
          { type: 'vline', value: lm[c.jh], color: C4, dash: '4 3', width: 1.6 }, { type: 'vline', value: Math.log10(m), color: C3, dash: '2 3', width: 1.4 }],
        tooltip: q => `m = ${n0(10 ** q[0])}: ${n3(q[1])}` });
      const atomN = dn.filter(v => v === 0).length / BB, atomM = dm.filter(v => v === 0).length / BB, ktM = ksExp(dm), q95 = s => quant(s, 0.95), mh = c.ms[c.jh];
      f.out.innerHTML = `<span>max = <b>${c.M.toFixed(5).replace('.', '.')}</b></span><span>atom at zero: m = n: <b>${n0(100 * atomN)}%</b>, m = ${m}: <b>${n1(100 * atomM)}%</b></span><span>KS from the true one: <b>${n3(c.kt[0])}</b> → <b>${n3(ktM)}</b></span><span>optimal m: <b>${mh}</b></span>`;
      const upN = c.M / (1 - q95(dn) / n), upM = c.M / (1 - q95(dm) / n), upT = c.M / (1 - Math.log(20) / n);
      explain(f.calc, null, [
        [`With the usual (m = n) bootstrap the bootstrap maximum equals the sample maximum if we draw that at least once. The probability of this, and the proportion observed in the ${BB} replicates:`, String.raw`P^{*}(\max X^{*} = \max X) = 1 - \Big(1 - \frac{1}{${n}}\Big)^{${n}} = ${F(1 - (1 - 1 / n) ** n, 4)}, \qquad \text{observed: } ${F(atomN, 4)}`],
        [`With a bootstrap sample of m = ${m} elements the weight of the atom is about m/n, so for a small m it disappears:`, String.raw`1 - \Big(1 - \frac{1}{${n}}\Big)^{${m}} = ${F(1 - (1 - 1 / n) ** m, 4)} \approx \frac{m}{n} = ${F(m / n, 4)}, \qquad \text{observed: } ${F(atomM, 4)}`],
        [`Bickel–Sakov: we calculate the bootstrap distribution for ${c.ms.length} sizes (mⱼ = ⌈0.7ʲ·${n}⌉), and choose the m where two neighbouring distributions are closest to each other (KS distance):`, String.raw`\hat m = \arg\min_j\rho_{KS}\big(T^{*}_{m_j},\ T^{*}_{m_{j+1}}\big) = ${mh}, \qquad \rho_{KS} = ${F(c.ks[c.jh], 4)}`],
        ['The KS distance from the true distribution (Exp(1)) for the usual bootstrap and the one with the chosen m:', String.raw`m = n:\ ${F(c.kt[0], 4)}, \qquad m = ${m}:\ ${F(ktM, 4)}`],
        ['The 95% upper confidence limit of the endpoint: \\(\\theta \\le \\max X/(1 - q_{0.95}/n)\\), where \\(q_{0.95}\\) is the 95% quantile of the statistic. The usual bootstrap gives too tight a limit:', String.raw`m = n:\ ${F(upN, 5)}, \qquad m = ${m}:\ ${F(upM, 5)}, \qquad \text{true } (q = \ln 20):\ ${F(upT, 5)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Függő adatok: CBB, Politis–White, AR-szita ----------
  function acvf(x, K) { const n = x.length, m = mean(x), R = []; for (let k = 0; k <= K; k++) { let s = 0; for (let i = 0; i + k < n; i++) s += (x[i] - m) * (x[i + k] - m); R.push(s / n); } return R; }
  function levinson(R, P) { // Yule–Walker minden p ≤ P rendre: együtthatók és innovációs variancia
    const res = [{ phi: [], s2: R[0] }]; let phi = [], s2 = R[0];
    for (let p = 1; p <= P; p++) { let acc = R[p]; for (let j = 1; j < p; j++) acc -= phi[j - 1] * R[p - j]; const k = acc / s2, nphi = phi.map((v, j) => v - k * phi[p - 2 - j]); nphi.push(k); phi = nphi; s2 *= (1 - k * k); res.push({ phi: phi.slice(), s2 }); }
    return res; }
  function vizBlock(root) {
    const f = frame(root, 'The standard error of the mean on a time series: i.i.d., block and AR-sieve bootstrap', 'A simulated AR(1) or MA(1) time series. On the left the autocorrelations of the sample (blue columns), the theoretical ones (pink points) and the ±2/√n band; the orange line is the cut-off lag of the Politis–White method, from which the correlogram is essentially zero. On the right the estimates of the standard error of the mean: the circular block bootstrap (blue) as a function of the block size, the i.i.d. bootstrap (grey), the AR-sieve (green) and the true value (pink). Here we calculate the variance of the block bootstrap exactly (the limiting case B → ∞).');
    const getM = choice(f, [['ar', 'AR(1)'], ['ma', 'MA(1)']], 'ar', upd);
    const sP = slider(f.ctr, { label: 'parameter (φ or θ)', min: -0.6, max: 0.9, step: 0.1, value: 0.6, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'length of the time series n', min: 100, max: 1000, step: 50, value: 300, format: n0 }, upd);
    const sB = slider(f.ctr, { label: 'block size b', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd);
    let seed = 1, cache = null; buttons(f, [['New data', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function build(model, ph, n) {
      const g = rng(101 + seed * 89), x = []; let prev = 0, pe = 0;
      for (let t = -200; t < n; t++) { const e = normal(g), v = model === 'ar' ? ph * prev + e : e + ph * pe; pe = e; prev = v; if (t >= 0) x.push(v); }
      const Rt = k => model === 'ar' ? ph ** k / (1 - ph * ph) : k === 0 ? 1 + ph * ph : k === 1 ? ph : 0;
      let vt = Rt(0); for (let k = 1; k < n; k++) vt += 2 * (1 - k / n) * Rt(k); vt /= n;
      const K = Math.min(80, Math.floor(n / 3)), R = acvf(x, K), rh = R.map(v => v / R[0]), xm = mean(x);
      // körkörös blokkos bootstrap: Var*(átlag) = Var(blokkátlagok)/m, minden b-re
      const cbb = []; for (let b = 1; b <= 60; b++) { const m = Math.max(1, Math.round(n / b)); let s = 0, bmv = []; for (let i = 0; i < b; i++) s += x[i % n];
        for (let i = 0; i < n; i++) { bmv.push(s / b); s += x[(i + b) % n] - x[i]; } const bmm = mean(bmv); cbb.push(Math.sqrt(bmv.reduce((a, v) => a + (v - bmm) ** 2, 0) / n / m * (m * b / n))); }
      // Politis–White
      const KN = Math.max(5, Math.ceil(Math.sqrt(Math.log10(n)))), thr = 2 * Math.sqrt(Math.log10(n) / n);
      let mh = 0; for (let mm = 0; mm + KN <= K; mm++) { let ok = true; for (let k = 1; k <= KN; k++) if (Math.abs(rh[mm + k]) >= thr) { ok = false; break; } if (ok) { mh = mm; break; } }
      const Mx = Math.min(2 * Math.max(mh, 1), K), lam = t => { t = Math.abs(t); return t <= 0.5 ? 1 : t <= 1 ? 2 * (1 - t) : 0; };
      let G = 0, g0 = R[0]; for (let k = 1; k <= Mx; k++) { const w = lam(k / Mx); G += 2 * w * k * R[k]; g0 += 2 * w * R[k]; }
      const Dh = 4 / 3 * g0 * g0, bopt = Math.max(1, Math.min(60, Math.pow(2 * G * G / Dh * n, 1 / 3)));
      // AR-szita: AIC-vel választott rend, Yule–Walker, reziduumok újramintavételezése
      const lv = levinson(R, 8), aic = lv.map((q, p) => n * Math.log(q.s2) + 2 * p); let ph_ = 0; aic.forEach((v, p) => { if (v < aic[ph_]) ph_ = p; });
      const phi = lv[ph_].phi, res = []; for (let t = ph_; t < n; t++) { let r = x[t] - xm; for (let j = 1; j <= ph_; j++) r -= phi[j - 1] * (x[t - j] - xm); res.push(r); } const rm = mean(res), eps = res.map(v => v - rm);
      const gs = rng(3 + seed * 5), means = []; for (let b = 0; b < 300; b++) { const buf = new Array(ph_).fill(0); let s = 0;
        for (let t = -100; t < n; t++) { let v = eps[Math.floor(gs() * eps.length)]; for (let j = 1; j <= ph_; j++) v += phi[j - 1] * buf[buf.length - j]; if (ph_) { buf.push(v); buf.shift(); } if (t >= 0) s += v; } means.push(xm + s / n); }
      return { key: [model, ph, n, seed].join('|'), x, vt, R, rh, K, cbb, mh, Mx, G, g0, Dh, bopt, ph_, phi, sieve: sdev(means), iid: Math.sqrt(R[0] / n), Rt, n };
    }
    function upd() {
      const model = getM(), ph = Math.round(sP.value * 10) / 10, n = sN.value, key = [model, ph, n, seed].join('|'); if (!cache || cache.key !== key) cache = build(model, ph, n);
      const c = cache, b = sB.value, K = Math.min(30, c.K), band = 2 / Math.sqrt(n);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, K + 1], label: 'lag k', format: n0, ticks: 6 }, y: { domain: [Math.min(-0.3, ...c.rh.slice(1, K + 1)) - 0.05, 1.05], label: 'autocorrelation', format: n1 },
        legend: [{ label: 'sample ACF', color: C1 }, { label: 'theoretical', color: C2 }, { label: '±2/√n', color: MUTED }, { label: 'PW cut-off lag', color: C4 }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '2 4', width: 1 }, { type: 'hline', value: band, color: MUTED, dash: '4 4' }, { type: 'hline', value: -band, color: MUTED, dash: '4 4' }]
          .concat(c.rh.slice(0, K + 1).map((v, k) => ({ type: 'segment', from: [k, 0], to: [k, v], color: C1, width: 4 })), [{ type: 'points', data: [...Array(K + 1).keys()].map(k => [k, c.Rt(k) / c.Rt(0)]), color: C2, r: 3.5, ring: false }, { type: 'vline', value: c.mh, color: C4, dash: '4 3', width: 1.6 }]),
        tooltip: q => `ρ(${q[0]}) = ${n3(q[1])}` });
      const sdT = Math.sqrt(c.vt), ys = c.cbb.concat([sdT, c.iid, c.sieve]), ym = Math.max(...ys) * 1.15, bx = [...Array(60).keys()].map(i => i + 1);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 61], label: 'block size b', format: n0, ticks: 6 }, y: { domain: [0, ym], label: 'estimate of the standard error of the mean', format: n2 },
        legend: [{ label: 'circular block', color: C1 }, { label: 'true', color: C2 }, { label: 'i.i.d. bootstrap', color: MUTED }, { label: `AR-sieve (p = ${c.ph_})`, color: C3 }, { label: 'b_opt', color: C4 }],
        series: [{ type: 'hline', value: sdT, color: C2, dash: '1 0', width: 2 }, { type: 'hline', value: c.iid, color: MUTED, dash: '6 4', width: 1.6 }, { type: 'hline', value: c.sieve, color: C3, dash: '6 4', width: 1.8 },
          { type: 'line', data: bx.map((v, i) => [v, c.cbb[i]]), color: C1, width: 2.4 }, { type: 'vline', value: c.bopt, color: C4, dash: '4 3', width: 1.6 }, { type: 'points', data: [[b, c.cbb[b - 1]]], color: C1, r: 5.5 }],
        tooltip: q => `b = ${q[0]}: ${n3(q[1])}` });
      const bo = Math.round(c.bopt);
      f.out.innerHTML = `<span>true standard error: <b>${n3(sdT)}</b></span><span>i.i.d.: <b>${n3(c.iid)}</b></span><span>block (b = ${b}): <b>${n3(c.cbb[b - 1])}</b>, b_opt ≈ ${bo}: <b>${n3(c.cbb[bo - 1])}</b></span><span>AR-sieve: <b>${n3(c.sieve)}</b></span>`;
      const phiTex = c.phi.length ? c.phi.map(v => F(v, 3)).join(';\\ ') : '-';
      explain(f.calc, null, [
        [`The true variance from the theoretical autocovariances (${model === 'ar' ? `AR(1): \\(R(k) = \\varphi^k/(1 - \\varphi^2)\\)` : 'MA(1): \\(R(0) = 1 + \\theta^2\\), \\(R(1) = \\theta\\), the others 0'}):`, String.raw`\mathrm{Var}(\bar X_n) = \frac{1}{n}\Big(R(0) + 2\sum_{k=1}^{n-1}\big(1 - \tfrac{k}{n}\big)R(k)\Big) = ${F(c.vt, 6)}, \qquad \mathrm{sd} = ${F(sdT, 4)}`],
        [`The i.i.d. bootstrap sees only the variance \\(\\hat R(0)\\) (it throws away the order). ${ph > 0 ? 'With positive autocorrelation this is too small (too narrow an interval, false significance):' : ph < 0 ? 'With negative autocorrelation the other way round: it is too large (consecutive values partly cancel each other, and the mean is more stable than with independent data):' : 'If there is no autocorrelation, this is right:'}`, String.raw`\mathrm{sd}^{*}_{\text{iid}} = \sqrt{\hat R(0)/n} = \sqrt{${F(c.R[0], 4)}/${n}} = ${F(c.iid, 4)}, \qquad \frac{\mathrm{sd}^{*}_{\text{iid}}}{\mathrm{sd}} = ${F(c.iid / sdT, 3)}`],
        [`The circular block bootstrap with blocks of length b = ${b}: m = ${Math.max(1, Math.round(n / b))} blocks; the mean of the pseudo-sample is the average of m independent block means, so its variance is the variance of the block means (calculated for all n circular starting points) divided by m. Since the length of the pseudo-sample is n′ = mb, not exactly n, we rescale the variance by n′/n (to refer to the mean of n elements):`, String.raw`\mathrm{sd}^{*}_{\text{CBB}}(b = ${b}) = \sqrt{\frac{\mathrm{Var}(\text{block mean})}{m}\cdot\frac{mb}{n}} = ${F(c.cbb[b - 1], 4)}`],
        [`Politis–White: the correlogram is essentially zero after \\(\\hat m = ${c.mh}\\) (\\(|\\hat\\rho(k)|\\) < 2√(log₁₀n/n) = ${n3(2 * Math.sqrt(Math.log10(n) / n))} at at least ${Math.max(5, Math.ceil(Math.sqrt(Math.log10(n))))} consecutive lags), M = ${c.Mx}. With the flat-top weights:`, String.raw`\hat G = ${F(c.G, 4)},\quad \hat g(0) = ${F(c.g0, 4)},\quad \hat D = \tfrac{4}{3}\hat g(0)^2 = ${F(c.Dh, 4)} \ \Rightarrow\ b_{\text{opt}} = \Big(\frac{2\hat G^2}{\hat D}n\Big)^{1/3} = ${F(c.bopt, 2)}`],
        [`AR-sieve: the AIC chooses the order \\(\\hat p = ${c.ph_}\\) (examined up to 8 at most), the Yule–Walker coefficients are \\(\\hat\\varphi\\) = (${c.phi.length ? c.phi.map(v => n3(v)).join('; ') : 'none'}). We simulate 300 new paths by drawing the centred residuals with replacement:`, String.raw`\hat\varphi = (${phiTex}), \qquad \mathrm{sd}^{*}_{\text{sieve}} = ${F(c.sieve, 4)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. Paraméteres bootstrap: gamma alakparaméter ----------
  function vizPar(root) {
    const f = frame(root, 'Parametric bootstrap test: can the shape parameter of the gamma be 1?', 'A sample with a gamma distribution (for example claim sizes or waiting times) with the chosen true shape parameter. H₀: k = 1, that is, the data are exponential. On the left the null distribution of the estimate of the shape parameter: 1000 samples from the fitted exponential distribution under H₀, with an ML estimate on each. The pink line is the estimate from the observed sample; the darker part marks the simulations that fell at least this far from 1 (this is the p-value). On the right the histogram of the data with the fitted gamma (blue) and exponential (green) density.');
    const sK = slider(f.ctr, { label: 'true shape parameter k', min: 0.5, max: 3, step: 0.1, value: 1.4, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'sample size n', min: 10, max: 200, step: 10, value: 30, format: n0 }, upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const k = Math.round(sK.value * 10) / 10, n = sN.value, g = rng(61 + seed * 29), x = []; for (let i = 0; i < n; i++) x.push(gammaSample(g, k));
      const fit = gammaShape(x), kh = fit.k, thh = fit.m / kh, B = 1000, gb = rng(8 + seed), ks = new Float64Array(B), xs = new Array(n);
      for (let b = 0; b < B; b++) { for (let i = 0; i < n; i++) xs[i] = -fit.m * Math.log(1 - gb()); ks[b] = gammaShape(xs).k; }
      const dist = Math.abs(kh - 1), ext = Array.from(ks).filter(v => Math.abs(v - 1) >= dist), pB = ext.length / B;
      const ll = (kk, tt) => (kk - 1) * n * fit.lm - n * fit.m / tt - n * lgamma(kk) - n * kk * Math.log(tt), LR = Math.max(0, 2 * (ll(kh, thh) - ll(1, fit.m))), pLR = 2 * (1 - normCdf(Math.sqrt(LR)));
      const sk = srt(Array.from(ks)), x1 = Math.max(quant(sk, 0.995), kh) * 1.08, h = histo(Array.from(ks), 0, x1, 50), he = histo(ext, 0, x1, 50).map(q => [q[0], q[1] * ext.length / B]), ym = hmax(h) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, x1], label: 'estimated k in the simulations under H₀', format: n1, ticks: 5 }, y: { domain: [0, ym], label: 'density', format: n1 },
        legend: [{ label: 'null distribution', color: C1 }, { label: 'at least this extreme', color: C4 }, { label: 'observed estimate', color: C2 }],
        series: [{ type: 'area', data: h, color: C1, opacity: 0.25 }, { type: 'line', data: h, color: C1, width: 1.4, hover: false }, { type: 'area', data: he, color: C4, opacity: 0.45 }, { type: 'vline', value: 1, color: MUTED, dash: '2 4' }, { type: 'vline', value: kh, color: C2, dash: '1 0', width: 2.2 }] });
      const xmx = quant(srt(x), 0.98) * 1.15, hd = histo(x, 0, xmx, Math.max(8, Math.min(25, Math.round(Math.sqrt(n) * 1.6)))), dg = [], de = [], dt = [];
      for (let i = 1; i <= 200; i++) { const v = xmx * i / 200; dg.push([v, gammaPdf(v, kh, thh)]); de.push([v, Math.exp(-v / fit.m) / fit.m]); dt.push([v, gammaPdf(v, k, 1)]); }
      const ym2 = Math.min(Math.max(hmax(hd), ...dg.map(q => q[1]).slice(3), ...de.map(q => q[1])) * 1.12, 4);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, xmx], label: 'observed value', format: xmx > 10 ? n0 : n1, ticks: 5 }, y: { domain: [0, ym2], label: 'density', format: n1 },
        legend: [{ label: 'data', color: MUTED }, { label: `gamma, estimated k = ${n2(kh)}`, color: C1 }, { label: 'exponential (H₀)', color: C3 }, { label: 'true', color: C2 }],
        series: [{ type: 'area', data: hd, color: MUTED, opacity: 0.25 }, { type: 'line', data: hd, color: MUTED, width: 1.2, hover: false }, { type: 'line', data: dt, color: C2, width: 1.4, dash: '3 3', hover: false }, { type: 'line', data: de, color: C3, width: 2, dash: '6 4' }, { type: 'line', data: dg, color: C1, width: 2.4 }],
        tooltip: q => `f(${n2(q[0])}) = ${n3(q[1])}` });
      const rej = pB < 0.05;
      f.out.innerHTML = `<span>estimated k: <b>${n3(kh)}</b></span><span>bootstrap p-value: <b>${n3(pB)}</b></span><span>p-value of the LR test: <b>${n3(pLR)}</b></span><span>at 5%: <b>${rej ? 'H₀ rejected' : 'H₀ cannot be rejected'}</b></span>`;
      explain(f.calc, null, [
        ['For the ML estimate we first calculate two averages from the sample; their difference depends only on the shape and not on the scale:', String.raw`\bar x = ${F(fit.m, 4)}, \quad \overline{\ln x} = ${sg(fit.lm, 4)}, \quad s = \ln\bar x - \overline{\ln x} = ${F(fit.s, 4)}`],
        ['We solve the equation \\(\\ln k - \\psi(k) = s\\) with Newton\'s method (ψ is the digamma function), and the scale is \\(\\hat\\theta = \\bar x/\\hat k\\):', String.raw`\hat k = ${F(kh, 4)}, \qquad \hat\theta = ${F(thh, 4)}`],
        [`Parametric bootstrap under H₀: we simulate ${n} elements from the fitted exponential distribution (expected value \\(\\bar x\\)) ${B} times, and calculate \\(\\hat k^{*}\\) for each. The p-value is the proportion of the simulations that fall at least as far from 1 as the observed \\(\\hat k\\):`, String.raw`p^{*} = \frac{\#\{b : |\hat k^{*}_b - 1| \ge ${F(dist, 4)}\}}{${B}} = \frac{${ext.length}}{${B}} = ${F(pB, 3)}`],
        ['For comparison the likelihood ratio test, which is based on the asymptotic \\(\\chi^2_1\\) distribution:', String.raw`\mathrm{LR} = 2\big(\ell(\hat k, \hat\theta) - \ell(1, \bar x)\big) = ${F(LR, 3)}, \qquad p_{\mathrm{LR}} = P(\chi^2_1 \ge ${F(LR, 3)}) = ${F(pLR, 3)}`],
        [`Decision at the 5% level: ${rej ? 'we reject that the data are exponential' : 'we do not reject that the data are exponential'}${(k === 1) === rej ? (k === 1 ? '  (this time this is a type I error: the true k = 1)' : '  (this time this is a type II error: the true k ≠ 1, but the data do not show this strongly enough)') : ''}. ${Math.abs(pB - pLR) > 0.02 ? 'The two p-values differ: for a small sample the asymptotic approximation is less accurate, and the bootstrap simulates the exact null distribution.' : 'The two p-values are close to each other: with a sample of this size the asymptotics already work well.'}`, String.raw`p^{*} = ${F(pB, 3)}\ ${pB < 0.05 ? '\\lt' : '\\ge'}\ 0.05`],
      ]);
    }
    upd();
  }

  // ---------- 6. Modellértékelés: .632, .632+, CV ----------
  const DMAX = 10;
  function polyBasis(x, d) { const t = 2 * x - 1, out = [1, t]; for (let k = 2; k <= d; k++) out.push(((2 * k - 1) * t * out[k - 1] - (k - 1) * out[k - 2]) / k); return out.slice(0, d + 1); }
  function solveSym(A, b) { const n = b.length, M = A.map((r, i) => r.concat([b[i]]));
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    return M.map((r, i) => r[n] / r[i]); }
  function polyFit(X, y, idx, d) { const p = d + 1, A = [...Array(p)].map(() => new Array(p).fill(0)), c = new Array(p).fill(0);
    idx.forEach(i => { const ph = X[i][d]; for (let j = 0; j < p; j++) { c[j] += ph[j] * y[i]; for (let k = 0; k < p; k++) A[j][k] += ph[j] * ph[k]; } });
    for (let j = 0; j < p; j++) A[j][j] += 1e-8 * idx.length; return solveSym(A, c); }
  const polyPred = (b, ph) => b.reduce((s, v, j) => s + v * ph[j], 0);
  function viz632(root) {
    const f = frame(root, 'Estimating the prediction error: training error, out-of-bag, .632, .632+ and 10-fold CV', 'Simulated data: y = sin(2πx) + noise, x uniform on [0, 1]; the model is a polynomial of degree d. For every degree we calculate the training error (grey), the out-of-bag bootstrap error (green, B = 100), the .632 (blue, dashed) and the .632+ (blue) estimator, the 10-fold cross-validation (orange), and the true prediction error on an independent test sample of 2000 elements (pink). The vertical axis is logarithmic. With a low degree the model is too simple, with a high one overfitted.');
    const sN = slider(f.ctr, { label: 'sample size n', min: 20, max: 100, step: 10, value: 30, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'standard deviation of the noise', min: 0.1, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const sD = slider(f.ctr, { label: 'degree d examined', min: 1, max: DMAX, step: 1, value: 3, format: n0 }, upd);
    let seed = 1, cache = null; buttons(f, [['New data', () => { seed++; upd(); }]]);
    function build(n, sig) {
      const g = rng(17 + seed * 37), tf = x => Math.sin(2 * Math.PI * x), xs = [], y = [];
      for (let i = 0; i < n; i++) { const x = g(); xs.push(x); y.push(tf(x) + sig * normal(g)); }
      const X = xs.map(x => { const ph = polyBasis(x, DMAX); return [...Array(DMAX + 1)].map((_, d) => ph.slice(0, d + 1)); });
      const gt = rng(4711), Tx = [], Ty = []; for (let i = 0; i < 2000; i++) { const x = gt(); Tx.push(polyBasis(x, DMAX)); Ty.push(tf(x) + sig * normal(gt)); }
      const gb = rng(9 + seed * 11), BS = [...Array(100)].map(() => { const idx = []; for (let i = 0; i < n; i++) idx.push(Math.floor(gb() * n)); return idx; });
      const perm = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(gb() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const all = [...Array(n).keys()], out = [];
      for (let d = 1; d <= DMAX; d++) {
        const b = polyFit(X, y, all, d), yh = all.map(i => polyPred(b, X[i][d])), eres = mean(all.map(i => (y[i] - yh[i]) ** 2));
        const sy = y.reduce((a, v) => a + v, 0), syy = y.reduce((a, v) => a + v * v, 0), sh = yh.reduce((a, v) => a + v, 0), shh = yh.reduce((a, v) => a + v * v, 0), gam = (n * syy - 2 * sy * sh + n * shh) / (n * n);
        const test = mean(Tx.map((ph, i) => (Ty[i] - polyPred(b, ph.slice(0, d + 1))) ** 2));
        const sL = new Array(n).fill(0), cL = new Array(n).fill(0); let incl = 0;
        BS.forEach(idx => { const inb = new Uint8Array(n); idx.forEach(i => inb[i] = 1); incl += inb.reduce((a, v) => a + v, 0) / n; const bb = polyFit(X, y, idx, d); for (let i = 0; i < n; i++) if (!inb[i]) { sL[i] += (y[i] - polyPred(bb, X[i][d])) ** 2; cL[i]++; } });
        const used = all.filter(i => cL[i] > 0), eb = mean(used.map(i => sL[i] / cL[i]));
        let cv = 0; for (let k = 0; k < 10; k++) { const tr = perm.filter((_, i) => i % 10 !== k), te = perm.filter((_, i) => i % 10 === k), bb = polyFit(X, y, tr, d); te.forEach(i => { cv += (y[i] - polyPred(bb, X[i][d])) ** 2; }); } cv /= n;
        const e632 = 0.368 * eres + 0.632 * eb, ebp = Math.min(eb, gam), R = (ebp > eres && gam > eres) ? Math.min(1, (ebp - eres) / (gam - eres)) : 0, om = 0.632 / (1 - 0.368 * R), e632p = (1 - om) * eres + om * ebp;
        out.push({ d, eres, eb, e632, e632p, cv, test, gam, R, om, ebp, incl: incl / BS.length });
      }
      return { key: [n, sig, seed].join('|'), out };
    }
    function upd() {
      const n = sN.value, sig = Math.round(sS.value * 100) / 100, key = [n, sig, seed].join('|'); if (!cache || cache.key !== key) cache = build(n, sig);
      const c = cache.out, d = sD.value, r = c[d - 1], L = v => Math.log10(Math.max(v, 1e-6));
      const lo = Math.min(...c.map(q => Math.min(q.eres, q.test))), hi = Math.min(Math.max(...c.map(q => Math.max(q.eb, q.cv, q.test, q.e632p))), 30 * Math.max(...c.map(q => q.test)));
      const y0 = L(lo) - 0.15, y1 = L(hi) + 0.15, fm = v => { const x = 10 ** v; return x < 0.1 ? n3(x) : x < 10 ? n2(x) : n0(x); };
      const ln = (k, col, w, dash) => ({ type: 'line', data: c.map(q => [q.d, L(q[k])]), color: col, width: w, dash: dash || '' });
      draw(f.plot, { width: 760, height: 380, autoFit: false, x: { domain: [0.6, DMAX + 0.4], label: 'degree d of the polynomial', format: n0, ticks: 10 }, y: { domain: [y0, y1], label: 'mean squared error (log scale)', format: fm },
        legend: [{ label: 'true (test sample)', color: C2 }, { label: '.632+', color: C1 }, { label: '.632', color: C1 }, { label: 'out-of-bag', color: C3 }, { label: '10-fold CV', color: C4 }, { label: 'training error', color: MUTED }],
        series: [{ type: 'hline', value: L(sig * sig), color: fade(MUTED, 60), dash: '2 4', width: 1 }, ln('eres', MUTED, 1.8, '6 4'), ln('cv', C4, 2), ln('eb', C3, 2), ln('e632', C1, 1.8, '6 4'), ln('e632p', C1, 2.6), ln('test', C2, 2.8),
          { type: 'vline', value: d, color: MUTED, dash: '2 3' }, { type: 'points', data: [[d, L(r.test)]], color: C2, r: 5 }],
        tooltip: q => `d = ${q[0]}: ${fm(q[1])}` });
      const best = (k) => c.reduce((a, q) => q[k] < a[k] ? q : a, c[0]).d;
      f.out.innerHTML = `<span>d = ${d}: true <b>${n3(r.test)}</b></span><span>.632+ <b>${n3(r.e632p)}</b>, CV <b>${n3(r.cv)}</b></span><span>training error <b>${n3(r.eres)}</b></span><span>best degree: true <b>${best('test')}</b>, .632+ <b>${best('e632p')}</b>, CV <b>${best('cv')}</b></span>`;
      explain(f.calc, null, [
        [`A bootstrap sample contains on average this share of the original ${n} observations (${n3(r.incl)} measured on the 100 samples); the rest is the out-of-bag (OoB) part, on which we measure the error:`, String.raw`1 - \Big(1 - \frac{1}{${n}}\Big)^{${n}} = ${F(1 - (1 - 1 / n) ** n, 4)} \approx 0.632`],
        [`For a polynomial of degree d = ${d} the training error (optimistic) and the OoB error (pessimistic, because every model learnt from only about 63% different points):`, String.raw`e_{\text{resub}} = ${F(r.eres, 4)}, \qquad e_b = ${F(r.eb, 4)}`],
        ['The .632 estimator is the weighted average of the two:', String.raw`e_{632} = 0.368\cdot ${F(r.eres, 4)} + 0.632\cdot ${F(Math.min(r.eb, 1e6), 4)} = ${F(r.e632, 4)}`],
        ['For the .632+ estimator the no-information error (pairing every y with every prediction), the relative overfitting and the weight:', String.raw`\gamma = ${F(r.gam, 4)}, \quad R = \frac{${F(r.ebp, 4)} - ${F(r.eres, 4)}}{${F(r.gam, 4)} - ${F(r.eres, 4)}} = ${F(r.R, 3)}, \quad \omega = \frac{0.632}{1 - 0.368R} = ${F(r.om, 3)} \ \Rightarrow\ e_{632+} = ${F(r.e632p, 4)}`],
        [`Comparison with 10-fold cross-validation and with the true error measured on the independent test sample (its lower limit is the variance of the noise, ${n3(sig * sig)}): ${Math.abs(r.e632p - r.test) < Math.abs(r.cv - r.test) ? 'here the .632+ is closer' : 'here the CV is closer'} to the true value. From a single data series this can be accidental; according to the lecture the procedures should be compared by the RMSE averaged over many simulations.`, String.raw`\mathrm{CV}_{10} = ${F(r.cv, 4)}, \qquad e_{\text{true}} = ${F(r.test, 4)}, \qquad e_{632+} = ${F(r.e632p, 4)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['aring/bootstrap'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        th: ['ϑ', 'The parameter to be estimated (a characteristic of the population, for example expected value, median, correlation).'],
        thh: ['Estimate', 'The estimate of the parameter from the original sample.'], ths: ['Bootstrap replicate', 'Bootstrap replicate: the estimate recalculated on a bootstrap sample.'], thb: ['Mean of the replicates', 'The mean of the B bootstrap replicates.'],
        Fn: ['Empirical distribution function', 'Empirical distribution function: a probability of 1/n on every observation.'], Finv: ['Empirical quantile function', 'The empirical quantile function of the bootstrap replicates.'],
        Xs: ['X*', 'Bootstrap sample: elements drawn with replacement from the original sample.'], Ps: ['P*', 'Bootstrap probability: the probability according to drawing with replacement, given the sample.'],
        Es: ['E*', 'Expected value in the bootstrap world (given the sample).'], Ts: ['T*', 'The bootstrap counterpart of the statistic.'], Tn: ['Tₙ', 'The statistic examined (for example the standardised mean).'],
        Gn: ['Gₙ', 'The sampling distribution of Tₙ; the bootstrap estimates this.'], Gh: ['Ĝ', 'The bootstrap distribution: the estimate of Gₙ.'],
        z0: ['z₀', 'BCa bias correction: Φ(z₀) = P(estimate < ϑ), estimated from the proportion of the replicates below the estimate.'], za: ['z_α', 'The α-quantile of the standard normal distribution.'],
        Phi: ['Φ', 'The standard normal distribution function.'], bopt: ['b_opt', 'Optimal block size (Politis–White): (2G²n/D)^(1/3).'],
        Rk: ['R(k)', 'Autocovariance function: Cov(X_t, X_{t+k}).'], g0: ['g(0)', 'The spectral density at zero (here Σ R(k)): the long-run variance of the mean.'],
        sm: ['σ_m²', 'The asymptotic variance of the mean of an m-dependent sequence: Var(X₁) + 2ΣCov(X₁, X₁₊ᵢ).'], sig: ['σ', 'Standard deviation; the version with a hat is its plug-in estimate (divided by n).'], mu: ['μ', 'Expected value.'],
        mix: ['α_X(k)', 'Strong mixing coefficient: the degree of dependence of the past and the future k steps apart.'],
        phi: ['φ', 'Autoregressive coefficient (AR model).'], ph: ['Estimated AR order', 'The chosen order of the AR-sieve (on the basis of AIC).'], eps: ['ε', 'Innovation (error term); ε* is drawn from the centred residuals.'],
        eb: ['e_b', 'Out-of-bag bootstrap error: we predict every point only with models in whose training sample it did not occur.'],
        eres: ['e_resub', 'Resubstitution (training) error: too optimistic.'], e632: ['e₆₃₂', '0.368·e_resub + 0.632·e_b (Efron, 1983).'], e632p: ['e₆₃₂₊', 'The .632 estimator adjusted for overfitting (Efron–Tibshirani, 1997).'],
        om: ['ω', 'The weight of the .632+: 0.632/(1 − 0.368R), between 0.632 and 1.'], gam: ['γ', 'No-information error: pairing every yᵢ with every ŷⱼ.'], Ci: ['Cᵢ', 'The bootstrap samples in which the i-th observation does not occur.'],
        psi: ['ψ', 'Digamma function: Γ′/Γ.'], kh: ['Estimated shape parameter', 'The ML estimate of the shape parameter of the gamma distribution.'], ks: ['Simulated estimate', 'The estimate of the shape parameter on a simulated (bootstrap) sample.'],
        lr: ['LR', 'Likelihood ratio statistic: 2(ℓ_max − ℓ_H₀).'], delta: ['δ_x', 'Unit probability placed at the point x (Dirac measure).'], ell: ['ℓ', 'Log-likelihood function.'],
      },
      symbols: [
        [String.raw`\\hat\\vartheta\^\{\*\}`, 'ths'], [String.raw`\\bar\\vartheta\^\{\*\}`, 'thb'], [String.raw`\\hat\\vartheta`, 'thh'], [String.raw`\\vartheta`, 'th'],
        [String.raw`\\hat F\^\{-1\}`, 'Finv'], [String.raw`\\hat F_n`, 'Fn'], [String.raw`X\^\{\*\}`, 'Xs'], [String.raw`P\^\{\*\}`, 'Ps'], [String.raw`E\^\{\*\}`, 'Es'], [String.raw`T\^\{\*\}`, 'Ts'], [String.raw`(?<![A-Za-z\\{_])T_n`, 'Tn'],
        [String.raw`(?<![A-Za-z\\{_])G_n`, 'Gn'], [String.raw`\\hat G`, 'Gh'], [String.raw`z_0`, 'z0'], [String.raw`z_\\alpha`, 'za'], [String.raw`\\Phi(?![A-Za-z])`, 'Phi'], [String.raw`b_\{\\text\{opt\}\}`, 'bopt'],
        [String.raw`\\hat R\(k\)|(?<![A-Za-z\\{_])R\(k\)`, 'Rk'], [String.raw`\\hat g\(0\)|(?<![A-Za-z\\{_])g\(0\)|g\^2\(0\)`, 'g0'], [String.raw`\\sigma_m`, 'sm'], [String.raw`\\hat\\sigma|\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`\\hat\\mu|\\mu(?![A-Za-z])`, 'mu'],
        [String.raw`\\alpha_X\(k\)`, 'mix'], [String.raw`\\hat\\varphi(?:_j)?|\\varphi(?:_j)?`, 'phi'], [String.raw`\\hat p`, 'ph'], [String.raw`\\hat\\varepsilon|\\varepsilon`, 'eps'],
        [String.raw`e_b`, 'eb'], [String.raw`e_\{\\text\{resub\}\}`, 'eres'], [String.raw`e_\{632\+\}`, 'e632p'], [String.raw`e_\{632\}`, 'e632'], [String.raw`\\omega`, 'om'], [String.raw`\\gamma(?![A-Za-z])`, 'gam'], [String.raw`C_i`, 'Ci'],
        [String.raw`\\psi`, 'psi'], [String.raw`\\hat k\^\{\*\}`, 'ks'], [String.raw`\\hat k`, 'kh'], [String.raw`\\mathrm\{LR\}`, 'lr'], [String.raw`\\delta_\{X_i\}`, 'delta'], [String.raw`\\ell(?![A-Za-z])`, 'ell'],
      ],
      terms: [
        ['with replacement', 'Sampling with replacement', 'After drawing we put the element back, so it can be drawn several times.'],
        ['jackknife', 'Jackknife', 'Resampling by leaving out one observation at a time (Quenouille, Tukey); we also use it for estimating the acceleration of the BCa.'],
        ['percentile', 'Percentile interval', 'The α/2 and 1 − α/2 empirical quantiles of the bootstrap replicates.'],
        ['BCa', 'BCa interval', 'Bias-corrected and accelerated bootstrap interval: it adjusts the quantile levels on the basis of z₀ and a.'],
        ['m-out-of-n', 'm-out-of-n bootstrap', 'Bootstrap samples of m < n elements from a sample of n elements; consistent for extreme statistics too if m → ∞ and m/n → 0.'],
        ['block bootstrap', 'Block bootstrap', 'We draw blocks of consecutive observations, so the dependence within the block is preserved.'],
        ['circular', 'Circular block bootstrap (CBB)', 'A block bootstrap in which the series continues from the beginning after its end, so every observation occurs in the same number of blocks.'],
        ['AR-sieve', 'AR-sieve bootstrap', 'Fitting an AR(p) model (AIC, Yule–Walker), then resampling the residuals and simulating new paths.'],
        ['wild bootstrap', 'Wild bootstrap', 'We multiply the residuals by random weights with expected value 0 and standard deviation 1; valid under heteroscedasticity too.'],
        ['parametric bootstrap', 'Parametric bootstrap', 'We calculate on samples simulated from the fitted model (or from the one under the null hypothesis).'],
        ['Politis–White', 'Politis–White method', 'Automatic choice of the block size by minimising the MSE of the block variance estimator.'],
        ['coverage', 'Coverage probability', 'With repeated sampling, what percentage of the intervals contains the true parameter.'],
        ['out-of-bag', 'Out-of-bag (OoB)', 'The observations that did not get into a given bootstrap sample; the prediction error can be measured on them.'],
        ['Yule–Walker', 'Yule–Walker equations', 'The linear relation between the AR coefficients and the autocovariances; we estimate the coefficients from this.'],
        ['AIC', 'Akaike information criterion (AIC)', 'n·ln(estimated σ²) + 2p: it penalises the better fit by the number of parameters.'],
        ['mixing', 'Strongly mixing process', 'The dependence of the distant past and future (α_X(k)) tends to zero.'],
        ['Edgeworth', 'Edgeworth expansion', 'The correction of the normal approximation with skewness and kurtosis; the accuracy of the bootstrap can be seen from this.'],
        ['Berry–Esseen', 'Berry–Esseen theorem', 'The rate of convergence of the central limit theorem: the error is at most C·E|X|³/(σ³√n).'],
        ['Glivenko', 'Glivenko–Cantelli theorem', 'The empirical distribution function tends almost surely uniformly to the true one.'],
        ['m-dependent', 'm-dependent sequence', 'Observations at least m + 1 steps apart are independent.'],
        ['subsampling', 'Subsampling', 'Subsamples of m < n elements drawn without replacement.'],
        ['Kolmogorov–Szmirnov', 'Kolmogorov–Smirnov distance', 'The largest absolute difference of two distribution functions.'],
        ['Monte Carlo error', 'Monte Carlo error', 'The error coming from the finite number of simulations (B); it can be reduced by increasing B.'],
        ['empirical distribution function', 'Empirical distribution function', '#{i : Xᵢ ≤ x}/n: the proportion of the observations at or below x.'],
        ['digamma', 'Digamma function', 'ψ(k) = Γ′(k)/Γ(k), the derivative of the logarithm of the gamma function.'],
        ['heterosced', 'Heteroscedasticity', 'The variance of the error term differs from observation to observation.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizBoot(c.querySelector('#viz-boot')); vizCI(c.querySelector('#viz-ci')); vizMN(c.querySelector('#viz-mn')); vizBlock(c.querySelector('#viz-block')); vizPar(c.querySelector('#viz-par')); viz632(c.querySelector('#viz-632'));
      wireJumps(c);
    },
  };
})();
