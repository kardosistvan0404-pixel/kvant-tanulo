/* English version of js/topics/aring-kopula.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv, normPdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    (f._lastBox || f.ctr).after(box); f._lastBox = box; return out;
  }
  function choice(f, list, init, cb) {
    let cur = init; const bs = buttons(f, list.map(([k, label]) => [label, () => { cur = k; mark(); cb(k); }]));
    const mark = () => bs.forEach((b, i) => b.classList.toggle('on', list[i][0] === cur)); mark();
    return () => cur;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;

  // ---------- numerika: t-eloszlás, mintavételezők, kopulasűrűségek ----------
  function lgamma(x) { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const cc of c) s += cc / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
  function betacf(a, b, x) { let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap; if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) { const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break; }
    return h; }
  function ibeta(x, a, b) { if (x <= 0) return 0; if (x >= 1) return 1; const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b; }
  function tCdf(x, nu) { const p = 0.5 * ibeta(nu / (nu + x * x), nu / 2, 0.5); return x > 0 ? 1 - p : p; }
  const tPdfLog = (x, nu) => lgamma((nu + 1) / 2) - lgamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - (nu + 1) / 2 * Math.log(1 + x * x / nu);
  function tInv(p, nu) { let x = normInv(p); for (let it = 0; it < 30; it++) { const d = (tCdf(x, nu) - p) / Math.exp(tPdfLog(x, nu)); x -= Math.max(-2, Math.min(2, d)); if (Math.abs(d) < 1e-10) break; } return x; }
  function gammaSample(g, a) { if (a < 1) { const u = Math.max(g(), 1e-300); return gammaSample(g, a + 1) * Math.pow(u, 1 / a); }
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = normal(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } }
  const clampU = u => Math.min(1 - 1e-12, Math.max(1e-12, u));
  // Kendall-τ ↔ paraméter
  const FAM = {
    gauss: { name: 'Gaussian', par: tau => Math.sin(Math.PI * tau / 2) },
    t: { name: 't', par: tau => Math.sin(Math.PI * tau / 2) },
    clayton: { name: 'Clayton', par: tau => 2 * tau / (1 - tau) },
    gumbel: { name: 'Gumbel', par: tau => 1 / (1 - tau) },
  };
  // egy kopulapár mintavétele (u, v)
  function sampler(fam, th, nu) {
    if (fam === 'gauss') { const s = Math.sqrt(1 - th * th); return g => { const z1 = normal(g), z2 = th * z1 + s * normal(g); return [normCdf(z1), normCdf(z2)]; }; }
    if (fam === 't') { const s = Math.sqrt(1 - th * th); return g => { const z1 = normal(g), z2 = th * z1 + s * normal(g), w = Math.sqrt(2 * gammaSample(g, nu / 2) / nu); return [tCdf(z1 / w, nu), tCdf(z2 / w, nu)]; }; }
    if (fam === 'clayton') return g => { const u = clampU(g()), w = clampU(g()); if (th < 1e-6) return [u, w]; return [u, Math.pow(Math.pow(u, -th) * (Math.pow(w, -th / (1 + th)) - 1) + 1, -1 / th)]; };
    // Gumbel: Marshall–Olkin, pozitív stabilis keverőváltozóval (Kanter-előállítás)
    return g => { const a = 1 / th, U = Math.PI * clampU(g()), E = -Math.log(clampU(g()));
      const S = Math.sin(a * U) / Math.pow(Math.sin(U), 1 / a) * Math.pow(Math.sin((1 - a) * U) / E, (1 - a) / a);
      const e1 = -Math.log(clampU(g())), e2 = -Math.log(clampU(g())); return [Math.exp(-Math.pow(e1 / S, a)), Math.exp(-Math.pow(e2 / S, a))]; };
  }
  // log-sűrűségek (u, v ∈ (0, 1)); a t-hez és a Gausshoz az előre kiszámolt kvantiliseket (x, y) is elfogadja
  function logc(fam, th, nu, u, v, x, y) {
    if (fam === 'gauss') { const r = th, q = 1 - r * r; return -0.5 * Math.log(q) - (r * r * (x * x + y * y) - 2 * r * x * y) / (2 * q); }
    if (fam === 't') { const r = th, q = 1 - r * r; return lgamma((nu + 2) / 2) - lgamma(nu / 2) - Math.log(nu * Math.PI) - 0.5 * Math.log(q) - (nu + 2) / 2 * Math.log(1 + (x * x - 2 * r * x * y + y * y) / (nu * q)) - tPdfLog(x, nu) - tPdfLog(y, nu); }
    if (fam === 'clayton') { const t = th; return Math.log(1 + t) - (1 + t) * (Math.log(u) + Math.log(v)) - (2 + 1 / t) * Math.log(Math.pow(u, -t) + Math.pow(v, -t) - 1); }
    const t = th, a = -Math.log(u), b = -Math.log(v), A = Math.pow(a, t) + Math.pow(b, t), A1 = Math.pow(A, 1 / t);
    return -A1 + a + b + (t - 1) * (Math.log(a) + Math.log(b)) + (1 / t - 2) * Math.log(A) + Math.log(A1 + t - 1);
  }
  // Kendall-τ (O(n²)) és Spearman-ρ
  function kendall(x, y) { const n = x.length; let c = 0, d = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = (x[i] - x[j]) * (y[i] - y[j]); if (s > 0) c++; else if (s < 0) d++; } return { tau: (c - d) / (n * (n - 1) / 2), c, d }; }
  function ranks(a) { const idx = a.map((v, i) => i).sort((i, j) => a[i] - a[j]), r = new Array(a.length); idx.forEach((i, k) => r[i] = k + 1); return r; }
  function pearson(x, y) { const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < x.length; i++) { const a = x[i] - mx, b = y[i] - my; sxy += a * b; sxx += a * a; syy += b * b; } return sxy / Math.sqrt(sxx * syy); }
  const spearman = (x, y) => pearson(ranks(x), ranks(y));
  const pseudo = a => { const r = ranks(a), n = a.length; return r.map(k => k / (n + 1)); };
  function golden(fn, a, b, it = 60) { const gr = (Math.sqrt(5) - 1) / 2; let c = b - gr * (b - a), d = a + gr * (b - a), fc = fn(c), fd = fn(d);
    for (let k = 0; k < it; k++) { if (fc > fd) { b = d; d = c; fd = fc; c = b - gr * (b - a); fc = fn(c); } else { a = c; c = d; fc = fd; d = a + gr * (b - a); fd = fn(d); } } return (a + b) / 2; }

  const DEALS = {
    cdo: { w: 960, h: 360, aria: 'The parties of a synthetic CDO',
      nodes: { B: party(150, 80, 'Bank (sponsor)', 'loan portfolio on its balance sheet', 'me', 220), R: party(150, 270, 'Reference portfolio', '100 corporate loans, €1 billion', 'bank', 230), V: party(480, 80, 'SPV', 'special purpose vehicle', 'cp', 200),
        S: party(820, 50, 'Senior tranche', 'losses between 15 and 100%', 'mkt', 230), M: party(820, 170, 'Mezzanine tranche', 'losses between 3 and 15%', 'mkt', 230), E: party(820, 290, 'Equity tranche', 'first 3% of losses', 'mkt', 230) },
      edges: [{ from: 'B', to: 'V', label: 'CDS premium for the credit risk of the portfolio', color: 'c2', lane: -1 }, { from: 'V', to: 'B', label: 'compensation for default losses', color: 'c4', lane: -1, dash: '5 4' },
        { from: 'B', to: 'R', label: 'the loans remain on the bank\'s balance sheet', color: 'muted', lane: 0, dash: '3 3' },
        { from: 'V', to: 'S', label: 'low spread (AAA)', color: 'c1', lane: 0 }, { from: 'V', to: 'M', label: 'medium spread', color: 'c1', lane: 0 }, { from: 'V', to: 'E', label: 'high spread', color: 'c1', lane: 0 }],
      caption: 'A synthetic CDO passes on the default risk of the loan portfolio in slices (tranches). The bank pays a premium, and in return the SPV compensates the default losses of the portfolio. The loss first hits the equity tranche (the first 3%), when this is used up the mezzanine, and finally the senior. How much a tranche is worth depends on how much the defaults come together: this is described by the copula of the default times. The numbers are illustrative.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Price Fluctuations · Chapter 5</p>
  <h1>Copulas: describing dependence on its own</h1>
  <p class="hero-lead">The risk of a portfolio depends not only on the distribution of the individual assets but also on how they move together, especially on the bad days. Correlation measures this only with a single number and only in a linear sense. The copula describes the full dependence structure, separated from the marginal distributions: the marginals (the distributions of the individual returns) and the joint movement can be modelled and estimated separately. In this chapter we look at the theory of copulas, the important families, the measures of dependence, the fitting and the high-dimensional vine structures.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{F(x_1, \dots, x_d) = C\big(F_1(x_1), \dots, F_d(x_d)\big)} \qquad \htmlClass{c-prem}{f(x_1, \dots, x_d) = c\big(F_1(x_1), \dots, F_d(x_d)\big)\prod_{i=1}^df_i(x_i)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>Sklar's theorem: joint distribution = copula applied to the marginals</span><span><i class="c-prem-bg"></i>for densities: copula density × marginal densities</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-sklar"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="40" y="6" width="52" height="52" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 58 C 20 58, 24 10, 32 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>1. Sklar's theorem</b><span>marginals and dependence</span></a></li>
    <li><a href="#c-csalad"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="40" r="3" fill="var(--hero-accent)"/><circle cx="40" cy="30" r="3" fill="var(--hero-accent)"/><circle cx="20" cy="50" r="3" fill="var(--hero-accent)"/><circle cx="16" cy="54" r="3" fill="var(--hero-accent)"/><circle cx="80" cy="20" r="3" fill="currentColor" opacity=".6"/><circle cx="100" cy="12" r="3" fill="currentColor" opacity=".6"/><circle cx="70" cy="44" r="3" fill="currentColor" opacity=".6"/></svg><b>2. Families</b><span>Gaussian, t, Clayton, Gumbel</span></a></li>
    <li><a href="#c-mertek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 L110 8" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M10 56 C 60 56, 80 40, 110 8" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>3. Measures of dependence</b><span>τ, ρ, tail dependence</span></a></li>
    <li><a href="#c-illesztes"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 20, 70 16, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 L30 34 L50 30 L70 20 L90 16 L110 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".6" stroke-dasharray="4 3"/></svg><b>4. Fitting</b><span>pseudo-likelihood, K function</span></a></li>
    <li><a href="#c-kockazat"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="40" width="20" height="18" fill="currentColor" opacity=".5"/><rect x="44" y="28" width="20" height="30" fill="var(--hero-accent)"/><rect x="74" y="16" width="20" height="42" fill="var(--hero-accent)"/></svg><b>5. Risk</b><span>CDO, joint crash</span></a></li>
    <li><a href="#c-vine"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="20" cy="20" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="20" r="6" fill="var(--hero-accent)"/><circle cx="100" cy="20" r="6" fill="var(--hero-accent)"/><path d="M26 20 H 54 M66 20 H 94" stroke="currentColor" stroke-width="2"/><circle cx="40" cy="48" r="5" fill="currentColor" opacity=".6"/><circle cx="80" cy="48" r="5" fill="currentColor" opacity=".6"/><path d="M45 48 H 75" stroke="currentColor" stroke-width="2" opacity=".6"/></svg><b>6. Vine copulas</b><span>pair building blocks</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-sklar">Sklar's theorem</a><a href="#c-csalad">Families</a><a href="#c-mertek">Measures of dependence</a><a href="#c-illesztes">Fitting</a><a href="#c-kockazat">Risk and CDO</a><a href="#c-vine">Vine copulas</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. Bivariate extreme value distributions and the Pickands function are in the <a href="#/aring/evt">extreme value theory</a> chapter, the wild bootstrap in the <a href="#/aring/bootstrap">bootstrap</a> chapter, VaR and CVaR in the <a href="#/aring/varcvar">VaR and CVaR</a> chapter.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Joint and marginal distribution</b><i>the whole and its parts</i><p>The joint distribution function $F(x_1, \dots, x_d) = P(X_1 \le x_1, \dots, X_d \le x_d)$ describes everything about the variables. The own distributions of the individual variables ($F_1, \dots, F_d$) are the marginal distributions. The joint distribution cannot be put together from the marginals: the dependence is missing.</p></div>
  <div><b>Probability integral transform</b><i>making anything uniform</i><p>If X is continuous with distribution function F, then $U = F(X)$ has a uniform distribution on [0, 1]. Conversely, the distribution of $F^{-1}(U)$ is F. Any continuous variable can thus be turned into a “uniform” one, and back.</p></div>
  <div><b>Copula</b><i>the link between the marginals</i><p>A multi-dimensional distribution function on the unit cube $[0, 1]^d$ whose marginals are all uniform. The Latin “copula” means a link: the copula links the marginals into the joint distribution.</p></div>
  <div><b>Pseudo-observation</b><i>data turned into ranks</i><p>Data transformed with the ranks instead of the marginal distribution: $\hat U_i = \mathrm{rank}(X_i)/(n + 1)$. This is not exactly uniform and not independent either, but in practice we use it for estimating the copula.</p></div>
  <div><b>Rank correlation</b><i>only the order counts</i><p>A measure of dependence that depends only on the order of the observations (Kendall's τ, Spearman's ρ). It does not change under an increasing transformation, so it depends only on the copula and not on the marginals.</p></div>
  <div><b>Tail dependence</b><i>joint extremes</i><p>The limiting probability that one variable is extreme if the other one is: $\chi = \lim_{u\to1}P(V \gt u \mid U \gt u)$. In finance it measures the probability of a joint crash.</p></div>
  <div><b>Elliptical distribution</b><i>elliptical contours</i><p>A distribution whose density is constant on contours of the shape of an ellipse (ellipsoid); the multi-dimensional normal and t are like this. The copulas derived from them are radially symmetric: the two tails are equally dependent.</p></div>
  <div><b>Generator function</b><i>generator</i><p>The building block of Archimedean copulas: a convex, strictly decreasing function $\varphi : [0, 1] \to [0, \infty]$ with $\varphi(1) = 0$. The whole copula follows from a single function (with one or two parameters).</p></div>
  <div><b>Conditional distribution and h-function</b><i>given the other variable</i><p>$h(u \mid v) = P(U \le u \mid V = v) = \partial C(u, v)/\partial v$. The basis of simulating copulas and of vine structures.</p></div>
  <div><b>The copula in a financial context</b><i>default correlation</i><p>In credit risk it describes the dependence of default times: if one company defaults, how much more likely it is that the other will too. The pricing of CDOs was built on this (David Li's Gaussian copula model).</p></div>
</div>

<h3>A little history</h3>
<p>The idea appeared in the works of Wassily Hoeffding (1940) and Maurice Fréchet (1951): they examined what joint distributions belong to given marginals, and gave the most extreme cases (Fréchet–Hoeffding bounds). The word “copula” and the basic theorem were given by Abe Sklar in Paris in 1959. For decades the result remained on the periphery of probability theory. In the 1990s it was “rediscovered”: the paper of Paul Embrechts, Alexander McNeil and Daniel Straumann (1999) (“Correlation and dependence in risk management: properties and pitfalls”) showed that correlation can be misleading, and the copula is the right tool. The textbook of Roger Nelsen (1999) and the monograph of Harry Joe (1997) systematised the theory.</p>
<p>The financial breakthrough was the 2000 paper of David X. Li: with the Gaussian copula of the default times CDO tranches could be priced simply, and the method became the market standard. In the crisis of 2007–2008 it turned out that the Gaussian copula does not know joint extreme events (it has no tail dependence), and the “safe” senior tranches lost value en masse. Felix Salmon's 2009 article called it “the formula that killed Wall Street”. The lesson is not to reject copulas but the importance of model choice. Flexible high-dimensional models came from the vine structures of Harry Joe (1996) and of Tim Bedford and Roger Cooke (2001–2002), and then the pair copula construction of Kjersti Aas and co-authors (2009); the school of Claudia Czado made these a practical tool.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Marginals and dependence separately</strong><p>By Sklar's theorem the joint distribution can be broken down: the marginals (for example fat-tailed t-distributions) and the dependence (copula) can be chosen, estimated and checked separately.</p></div>
  <div class="tile t2"><strong>The same correlation, another risk</strong><p>With the same Kendall's τ the Gaussian copula says near independence in the extremes, while the t or the Clayton copula says a strong joint crash. The probability of a joint extreme loss can change several-fold.</p></div>
  <div class="tile t3"><strong>Pair building blocks in high dimensions</strong><p>A single parametric copula is too rigid for many assets. The vine copula puts the dependence together from bivariate copulas arranged in trees, each pair with its own family.</p></div>
</div>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The marginal distributions are continuous.</b> By Sklar's theorem the copula is then unique. For discrete data (or data with many equal values) the copula is not unique, the ranks are tied, and the usual estimators are biased. For daily returns this is rarely a problem, but attention is needed for days with zero returns (illiquid security).</p>
<p><b>2. The observations are independent and identically distributed (over time).</b> We regard the copula as a fixed dependence structure. For returns this is not true: volatility clusters, and dependence strengthens in a crisis (according to the chart of the lecture the Gumbel parameter jumped in 2008). This is why we often first fit a GARCH model to the marginals and examine the copula of the standardised residuals, and check the stability of the parameter with a rolling window.</p>
<p><b>3. The copula family is right.</b> The one-parameter families impose strong restrictions (for example Clayton allows only lower, Gumbel only upper tail dependence). If the wrong family is chosen, the estimate of the joint extreme risk is systematically wrong, even if Kendall's τ is right. This is why a goodness-of-fit test and model choice (AIC) are needed.</p>
<p><b>4. The estimation of the marginals does not spoil the copula.</b> The pseudo-observations come from the ranks, so the copula estimate does not depend on the (possibly poor) parametric model of the marginals. The price of this is that the pseudo-observations are not independent; according to the lecture, in high dimensions the coverage of the confidence intervals deteriorates because of this.</p>
<p><b>5. For vine copulas: the simplifying assumption.</b> We assume that the conditional pair copulas do not depend on the value of the variables in the condition (only through the conditional distributions). This makes the estimation manageable; if it is not true, the model is biased.</p>
</div>
</section>

<section class="sec" id="c-sklar">
<h2><span class="num">1</span>Sklar's theorem: separating the marginals and the dependence</h2>
<p>The copula is the “pure” form of dependence: if we transform every variable to a uniform one with its own distribution function, the joint distribution of the result is the copula. Every multi-dimensional distribution can be broken down into marginals and a copula, and conversely: any marginals and any copula give a joint distribution.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Sklar's theorem (1959)</span>$$F(x_1, \dots, x_d) = C_F\big(F_1(x_1), \dots, F_d(x_d)\big)$$<p>For every F there is such a copula $C_F$. If F is continuous, it is unique: $C_F(u_1, \dots, u_d) = F\big(F_1^{-1}(u_1), \dots, F_d^{-1}(u_d)\big)$.</p></div>
  <div class="fcard"><span class="flabel">Fréchet–Hoeffding bounds</span>$$\max(u + v - 1, 0) \le C(u, v) \le \min(u, v)$$<p>Upper bound: full positive dependence (comonotonic, V = U). Lower bound: full negative dependence (V = 1 − U). Independence: $C(u, v) = uv$.</p></div>
  <div class="fcard"><span class="flabel">Density</span>$$f(x_1, \dots, x_d) = c_F\big(F_1(x_1), \dots, F_d(x_d)\big)f_1(x_1)\cdots f_d(x_d)$$<p>$c_F = \partial^dC/\partial u_1\cdots\partial u_d$ is the copula density. The log-likelihood thus splits into two parts: marginals + copula.</p></div>
</div>
<details class="derive"><summary>Derivation: why is F(X) uniform, and where does the Sklar decomposition come from?</summary>
<p><b>1. Probability integral transform.</b> If F is continuous and strictly increasing, $P(F(X) \le u) = P(X \le F^{-1}(u)) = F(F^{-1}(u)) = u$, that is, $U = F(X)$ is uniform. (For a general continuous F the same is true with the generalised inverse.)</p>
<p><b>2. The decomposition.</b> Let $U_i = F_i(X_i)$, and let C be the joint distribution function of $(U_1, \dots, U_d)$. Since $F_i$ is monotone, $\{X_i \le x_i\} = \{U_i \le F_i(x_i)\}$, so $F(x) = P(U_1 \le F_1(x_1), \dots) = C(F_1(x_1), \dots, F_d(x_d))$. The marginals of C are uniform, so it is a copula.</p>
<p><b>3. Conversely.</b> If (U, V) follows a copula C, then the joint distribution of $(F_1^{-1}(U), F_2^{-1}(V))$ is $C(F_1(x), F_2(y))$, and its marginals are $F_1$ and $F_2$. Any marginals can thus be linked with any dependence: this is what simulation uses.</p>
<p><b>4. The density.</b> By the chain rule $\partial^2F/\partial x\partial y = c(F_1(x), F_2(y))\cdot f_1(x)f_2(y)$, because $\partial F_1(x)/\partial x = f_1(x)$.</p>
<p><b>5. Invariance.</b> If $g_1, \dots, g_d$ are strictly increasing functions, the copula of $(g_1(X_1), \dots, g_d(X_d))$ is the same as that of $(X_1, \dots, X_d)$. So the copula (and every measure calculated from it) does not depend on the unit of measurement, on taking logarithms or on the shape of the marginals.</p>
</details>
<div class="viz" id="viz-sklar"></div>
</section>

<section class="sec" id="c-csalad">
<h2><span class="num">2</span>Copula families: elliptical and Archimedean copulas</h2>
<p>In practice we use two large families. The elliptical copulas (Gaussian, t) come from elliptical distributions, generalise naturally to many dimensions (the dependence is given by a correlation matrix), but are symmetric. The Archimedean copulas (Clayton, Gumbel, Frank) are built from a generator function and can have asymmetric tail dependence too, but have few parameters.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Gaussian copula</span>$$C_R(u) = \Phi_{R,d}\big(\Phi^{-1}(u_1), \dots, \Phi^{-1}(u_d)\big)$$<p>$\Phi_{R,d}$ is the d-dimensional standard normal distribution function with correlation matrix R. It has no tail dependence.</p></div>
  <div class="fcard"><span class="flabel">t copula</span>$$C_{R,\nu}(u) = t_{R,\nu,d}\big(t_\nu^{-1}(u_1), \dots, t_\nu^{-1}(u_d)\big)$$<p>ν degrees of freedom. It has symmetric tail dependence, even with a negative correlation. ν → ∞: Gaussian.</p></div>
  <div class="fcard"><span class="flabel">Density of the Gaussian copula</span>$$c_R(u) = \frac{\varphi_{R,d}\big(\Phi^{-1}(u_1), \dots, \Phi^{-1}(u_d)\big)}{\prod_{i=1}^d\varphi\big(\Phi^{-1}(u_i)\big)}$$<p>That of the t copula is similar, with the t densities.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Archimedean copula</span>$$C_\varphi(u) = \varphi^{-1}\Big(\sum_{i=1}^d\varphi(u_i)\Big)$$<p>φ is convex, strictly decreasing, φ(1) = 0 (for d &gt; 2 with a completely monotone inverse, if it is to work in every dimension). Every marginal of dimension s &lt; d is the same: this is its disadvantage. Nested versions improve on this.</p></div>
  <div class="fcard"><span class="flabel">Gumbel copula</span>$$\varphi_\vartheta(u) = (-\ln u)^\vartheta, \quad C(u) = e^{-\left(\sum_i(-\ln u_i)^\vartheta\right)^{1/\vartheta}}$$<p>$\vartheta \ge 1$. Upper tail dependence. The only copula that is both Archimedean and an extreme value copula ($C(u^t) = C^t(u)$); in two dimensions the logistic extreme value model.</p></div>
  <div class="fcard"><span class="flabel">Clayton copula</span>$$\varphi_\vartheta(u) = \tfrac{1}{\vartheta}(u^{-\vartheta} - 1), \quad C(u) = \Big(\sum_iu_i^{-\vartheta} - d + 1\Big)^{-1/\vartheta}$$<p>ϑ &gt; 0 (in two dimensions also −1 &lt; ϑ &lt; 0, when max(·, 0) is needed). Lower tail dependence: the model of joint crashes. ϑ → 0: independence.</p></div>
</div>
<details class="derive"><summary>Elliptical properties, radial symmetry and the test of ellipticity</summary>
<p><b>1. Elliptical distribution.</b> Its characteristic function has the form $\varphi(t) = \exp\{it^T\mu\}\Psi(t^T\Sigma t)$. The sum of independent elliptical variables of the same type and with the same correlation matrix is elliptical too, and so is every linear combination of the components (this is why it is convenient for portfolios).</p>
<p><b>2. Radial symmetry.</b> For elliptical copulas $C(u, v) = u + v - 1 + C(1 - u, 1 - v)$: the events “both large” and “both small” behave in the same way. For the returns of portfolios this is typically not true: extreme losses are more strongly dependent than extreme gains.</p>
<p><b>3. Test.</b> After standardisation (with the inverse square root of the estimated covariance matrix) the length $R = \|Y\|$ and the direction $S = Y/\|Y\|$ of an elliptical vector are independent, and S is uniform on the unit circle. We examine the distribution of the direction angle for example with a $\chi^2$ test; for the Nasdaq–Dow Jones daily returns of the lecture this test rejected it.</p>
<p><b>4. Simulating an Archimedean copula (Marshall–Olkin).</b> If V is a positive random variable with Laplace transform $\psi$, and the $E_i$ are independent exponentials, then the copula of $U_i = \psi(E_i/V)$ is Archimedean, with generator $\psi^{-1}$. For Gumbel V is positive stable ($\psi(s) = e^{-s^{1/\vartheta}}$), for Clayton it has a gamma distribution.</p>
</details>
<div class="viz" id="viz-fam"></div>
</section>

<section class="sec" id="c-mertek">
<h2><span class="num">3</span>Measures of dependence: correlation, Kendall's τ, Spearman's ρ, tail dependence</h2>
<p>Linear (Pearson) correlation is the best-known measure, but alongside copulas it has two serious faults: it is sensitive to outliers, and it changes if we transform the marginals (in an increasing way), for example if we look at the price or its logarithm instead of the return. Rank correlations are free of these, and can be calculated directly from the copula.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kendall-τ</span>$$\tau = P\big((X - \tilde X)(Y - \tilde Y) \gt 0\big) - P\big((X - \tilde X)(Y - \tilde Y) \lt 0\big)$$<p>$(\tilde X, \tilde Y)$ is an independent copy. The difference between the probabilities of pairs in agreement (concordant) and in opposition (discordant).</p></div>
  <div class="fcard"><span class="flabel">Spearman-ρ</span>$$\rho_S = 3P\big((X - \tilde X)(Y - Y') \gt 0\big) - 3P\big((X - \tilde X)(Y - Y') \lt 0\big)$$<p>$(\tilde X, \tilde Y)$ and $(X', Y')$ are independent copies. In other words: the Pearson correlation of the ranks (that is, of $F_1(X)$ and $F_2(Y)$).</p></div>
  <div class="fcard"><span class="flabel">From the copula</span>$$\tau = 4\int_0^1\!\!\int_0^1C\,dC - 1, \qquad \rho_S = 12\int_0^1\!\!\int_0^1\big(C(u, v) - uv\big)\,du\,dv$$<p>For an Archimedean copula $\tau = 1 + 4\int_0^1\varphi(t)/\varphi'(t)\,dt$.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">τ and the parameter</span>$$\text{Gaussian, t: } R = \sin\frac{\pi\tau}{2}, \quad \text{Gumbel: } \tau = 1 - \frac{1}{\vartheta}, \quad \text{Clayton: } \tau = \frac{\vartheta}{\vartheta + 2}$$<p>These give the “inverse-τ” estimate: the parameter from the sample τ.</p></div>
  <div class="fcard"><span class="flabel">Tail dependence</span>$$\chi = \lim_{u\to1}P\big(X_2 \gt F_2^{-1}(u) \mid X_1 \gt F_1^{-1}(u)\big)$$<p>Gaussian (ρ &lt; 1): χ = 0, asymptotic independence. Gumbel: $\chi = 2 - 2^{1/\vartheta}$. Clayton lower tail: $\chi_L = 2^{-1/\vartheta}$.</p></div>
  <div class="fcard"><span class="flabel">t copula and χ(u)</span>$$\chi = 2t_{\nu+1}\Big(-\sqrt{\nu + 1}\sqrt{\tfrac{1 - R_{12}}{1 + R_{12}}}\Big), \quad \chi(u) = 2 - \frac{\ln C(u, u)}{\ln u}$$<p>The t copula has tail dependence even with a negative correlation. χ(u) → χ as u → 1: this can also be used for estimation.</p></div>
</div>
<details class="derive"><summary>Derivations: the τ formula for a copula (sample exam), the τ of the Clayton copula (exercise class), and the quarter disc example</summary>
<p><b>1. τ for a copula.</b> $P((X - X')(Y - Y') \gt 0) = P(X \gt X', Y \gt Y') + P(X \lt X', Y \lt Y')$; the two terms are equal because of symmetry. The probability of discordance is $1 - $ that of concordance (in the continuous case), so $\tau = 2P_c - 1 = 4P(X \gt X', Y \gt Y') - 1$. For a fixed $(X, Y) = (x, y)$ $P(X' \lt x, Y' \lt y) = C(F_1(x), F_2(y))$, so integrating over the copula $P(X \gt X', Y \gt Y') = \int\!\!\int C\,dC$, and $\tau = 4\int\!\!\int C\,dC - 1$.</p>
<p><b>2. Clayton.</b> $\varphi(t) = (t^{-\vartheta} - 1)/\vartheta$, $\varphi'(t) = -t^{-\vartheta - 1}$, so $\varphi/\varphi' = (t^{\vartheta + 1} - t)/\vartheta$. Then $\tau = 1 + \frac{4}{\vartheta}\int_0^1(t^{\vartheta + 1} - t)\,dt = 1 + \frac{4}{\vartheta}\Big(\frac{1}{\vartheta + 2} - \frac{1}{2}\Big) = 1 - \frac{2}{\vartheta + 2} = \frac{\vartheta}{\vartheta + 2}$.</p>
<p><b>3. Gumbel.</b> $\varphi(t) = (-\ln t)^\vartheta$, $\varphi/\varphi' = t\ln t/\vartheta$, $\int_0^1t\ln t\,dt = -1/4$, so $\tau = 1 - 1/\vartheta$.</p>
<p><b>4. The example of the sample exam: uniform distribution on the quarter disc</b> (x &gt; 0, y &gt; 0, the density is $4/\pi$). Here $P(X \gt X', Y \gt Y' \mid X = x, Y = y) = \frac{4}{\pi}xy$ (the part of the lower left rectangle within the quarter disc is the rectangle itself, because it is inside the circle). Integrating: $P = \frac{16}{\pi^2}\int_0^1\!\!\int_0^{\sqrt{1 - y^2}}xy\,dx\,dy = \frac{16}{\pi^2}\int_0^1\frac{y - y^3}{2}dy = \frac{2}{\pi^2}$, so $\tau = \frac{8}{\pi^2} - 1 \approx -0.189$. The negative value is understandable: if one coordinate is large, because of the circle the other one can only be small.</p>
<p><b>5. The formula of χ(u).</b> $P(U \gt u, V \gt u) = 1 - 2u + C(u, u)$, so $P(V \gt u \mid U \gt u) = (1 - 2u + C(u, u))/(1 - u)$. The χ(u) of the lecture is a version of this that tends to the same limit but is well defined for every u.</p>
</details>
<div class="viz" id="viz-tau"></div>
</section>

<section class="sec" id="c-illesztes">
<h2><span class="num">4</span>Fitting and goodness of fit</h2>
<p>Fitting a copula model has two steps: the marginals, then the copula. A parametric model (for example a t-distribution or a GARCH) can be fitted to the marginals, but we often use the non-parametric pseudo-observations: in this way the copula estimate is not spoiled by a poor marginal model.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Maximum pseudo-likelihood</span>$$\hat\vartheta = \arg\max_\vartheta\sum_{i=1}^n\ln c_\vartheta\big(\hat U_{i1}, \dots, \hat U_{id}\big)$$<p>$\hat U_{ij} = \mathrm{rank}(X_{ij})/(n + 1)$. According to the experience of the lecture this is generally the best estimator.</p></div>
  <div class="fcard"><span class="flabel">Inverse-τ (moment-like) estimate</span>$$\hat\vartheta = g^{-1}(\hat\tau), \quad \hat R_{ij} = \sin\big(\pi\hat\tau_{ij}/2\big)$$<p>Fast and robust; the correlation matrix of the Gaussian copula can thus be estimated pair by pair.</p></div>
  <div class="fcard"><span class="flabel">Kernel estimate</span>$$\hat F_n(u) = \frac{1}{n}\sum_{i=1}^n\prod_{j=1}^dK\Big(\frac{u_j - \hat F_j(X_{ij})}{h_n}\Big)$$<p>K is the integral of the symmetric kernel density, $h_n$ is the bandwidth. It is consistent if $h_n = o(n^{-1/3})$; it is weaker in the corners, where a smaller bandwidth is needed.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">K function (Genest–Rivest)</span>$$K(\vartheta, t) = P\big(C_\vartheta(U_1, \dots, U_d) \le t\big), \quad \tau = 3 - 4\int_0^1K(t)\,dt$$<p>For an Archimedean copula $K(t) = t - \varphi(t)/\varphi'(t)$.</p></div>
  <div class="fcard"><span class="flabel">Empirical K and Kendall process</span>$$K_n(t) = \frac{1}{n}\sum_j\mathbb{1}(E_j \le t), \quad E_j = \frac{1}{n}\sum_i\mathbb{1}(U_{i1} \lt U_{j1}, \dots, U_{id} \lt U_{jd})$$<p>$\kappa_n(t) = \sqrt{n}(K(\hat\vartheta_n, t) - K_n(t))$; the Cramér–von Mises statistic is $S_n = \int_0^1\kappa_n^2(t)\,dt$.</p></div>
  <div class="fcard"><span class="flabel">Rosenblatt transform</span>$$e_1 = u_1, \quad e_i = \frac{\partial^{i-1}C(u_1, \dots, u_i, 1, \dots)}{\partial u_1\cdots\partial u_{i-1}}\Big/\frac{\partial^{i-1}C(u_1, \dots, u_{i-1}, 1, \dots)}{\partial u_1\cdots\partial u_{i-1}}$$<p>U has distribution C exactly if R(U) consists of independent uniforms. Breymann test: $\sum_i\Phi^{-1}(e_i)^2 \sim \chi^2_d$.</p></div>
</div>
<details class="derive"><summary>How do we get a p-value, and why is the weighted bootstrap fast?</summary>
<p><b>1. The problem.</b> The asymptotic distribution of the statistic $S_n$ (or $\sum(C_n - C_{\hat\vartheta})^2$) can be calculated only for a known copula. With an estimated parameter we get the critical value by simulation.</p>
<p><b>2. Parametric bootstrap.</b> We simulate from the fitted copula, refit to every sample, and recalculate the statistic. This is correct but slow, because an optimisation is needed on every bootstrap sample; in high dimensions it is very slow.</p>
<p><b>3. Weighted (multiplier) bootstrap.</b> The limiting distribution has the form $\sqrt{n}(C_n - C_{\vartheta_n}) \to C_\vartheta - C^{*}_\vartheta$, and because of the limit theorem of the weighted bootstrap this can be approximated without re-estimating the parameter. Much faster; it can be used well in 3–5 dimensions (it is available in the R package copula).</p>
<p><b>4. Stability over time.</b> Re-estimating the parameter with a rolling window (for example 251 days) and comparing it with the bootstrap quantiles of the initial window, we can see if the dependence has changed. In the Nasdaq–Dow Jones example of the lecture the Gumbel parameter left the band during the crisis.</p>
</details>
<div class="viz" id="viz-fit"></div>
</section>

<section class="sec" id="c-kockazat">
<h2><span class="num">5</span>Why does the copula matter? Joint crash, VaR and the CDO</h2>
<p>The choice of copula is not a technical detail: with the same marginals and the same Kendall's τ the probability of a joint extreme loss can change several-fold. In the wording of the lecture: different models can cause a considerable difference in the estimation of probabilities, and according to experience the extreme losses of portfolios come at the same time (stock market fall), which points to tail dependence.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Joint crash</span>$$P\big(X_1 \le q_1(p),\ X_2 \le q_2(p)\big) = C(p, p)$$<p>$q_i(p)$ is the p-quantile (for example a 1% bad day). In the independent case $p^2$; for the Gaussian copula it is larger than this (with positive correlation), but the conditional probability tends to zero as $p \to 0$; for the t and Clayton copulas it does not.</p></div>
  <div class="fcard"><span class="flabel">Li model (one-factor Gaussian copula)</span>$$X_i = \sqrt{\rho}\,M + \sqrt{1 - \rho}\,\varepsilon_i, \quad \text{default if } X_i \le \Phi^{-1}(p_i)$$<p>M is the common (economic) factor. Conditional on M the defaults are independent; the distribution of the default rate in a large portfolio (Vasicek) has a closed form.</p></div>
  <div class="fcard"><span class="flabel">Tranche loss</span>$$L_{[a,b]} = \frac{\min\big(\max(L - a, 0),\ b - a\big)}{b - a}$$<p>L is the loss of the portfolio, [a, b] are the boundaries of the tranche (for example 3–15%). The senior tranche loses only if many defaults come at once: this is the realm of tail dependence.</p></div>
</div>
<div class="deal" data-deal="cdo"></div>
<h3>How is a synthetic CDO created, and where does the copula come in?</h3>
<ol class="steps">
  <li><span class="who">Bank</span><b>The aim.</b> The bank wants to reduce the capital requirement of its loan portfolio but does not want to sell the loans (client relationship, administration). So it passes on only the risk, with a credit default swap (CDS).</li>
  <li><span class="who">Arranger</span><b>The structure.</b> An SPV is set up that concludes a CDS with the bank on the reference portfolio, and issues notes divided into tranches. The tranche boundaries (for example 0–3%, 3–15%, 15–100%) are chosen so that the senior part gets an AAA rating.</li>
  <li><span class="who">Modeller</span><b>Pricing with a copula.</b> The default probabilities of the individual loans follow from CDS prices or ratings (marginals). The joint distribution of the defaults is given by a copula: the market standard is the Gaussian copula with a single “default correlation”. The distribution of the portfolio loss and the expected loss of the individual tranches are simulated from this.</li>
  <li><span class="who">Rating agency</span><b>Rating.</b> The agency checks with its own model how large the probability of a loss of the senior tranche is. This depends on tail dependence: with a Gaussian copula it is very small, with a tail-dependent copula much larger.</li>
  <li><span class="who">Investors</span><b>Sales.</b> The equity tranche receives a high spread (often bought by the bank itself or hedge funds), the senior a low one (insurers, pension funds, banks). The investors' money goes into safe collateral assets.</li>
  <li><span class="who">Everyone</span><b>During the term.</b> The SPV bears the default losses in the order of the tranches. In 2007–2008 the defaults and downgrades came at the same time (common factor, tail dependence), and the senior tranches that were “almost safe” with a Gaussian copula also suffered considerable losses.</li>
</ol>
<div class="viz" id="viz-risk"></div>
</section>

<section class="sec" id="c-vine">
<h2><span class="num">6</span>Vine copulas: high dimensions from pair building blocks</h2>
<p>In high dimensions the one-parameter Archimedean copula is too rigid (every pair depends in the same way), and the Gaussian or t copula prescribes the same kind of (symmetric) dependence for every pair. The vine copula breaks the density down into a product of bivariate (conditional) copulas: for every pair its own family and parameter can be chosen.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bivariate basics</span>$$c_{12}(x, y) = \frac{\partial^2C(x, y)}{\partial x\partial y}, \qquad f(x \mid y) = c_{12}\big(F_1(x), F_2(y)\big)f_1(x)$$<p>The conditional density is the product of the copula density and the marginal.</p></div>
  <div class="fcard"><span class="flabel">Pair copula decomposition (3 dimensions)</span>$$f(x_1, x_2, x_3) = c_{12|3}\big(F_{1|3}, F_{2|3}\big)\,c_{13}\,c_{23}\,f_1f_2f_3$$<p>$F_{1|3} = F_{1|3}(x_1 \mid x_3)$. The simplifying assumption: $c_{12|3}$ does not depend directly on $x_3$.</p></div>
  <div class="fcard"><span class="flabel">Conditional distribution (h-function)</span>$$F_{1|3}(x_1 \mid x_3) = h_{1|3}\big(F_1(x_1) \mid F_3(x_3)\big) = \frac{\partial C_{13}(u_1, u_3)}{\partial u_3}$$<p>The inputs of the higher trees are pseudo-observations calculated from these h-functions.</p></div>
</div>
<div class="vinefig" role="img" aria-label="The trees of a C-vine and a D-vine for four variables">
<svg viewBox="0 0 900 250" style="width:100%;max-width:900px;display:block;margin:0 auto" aria-hidden="true">
  <g font-size="14" fill="currentColor" text-anchor="middle">
    <text x="215" y="22" font-weight="700">D-vine: the trees are paths</text>
    <text x="40" y="62" opacity=".7">T₁</text><text x="40" y="142" opacity=".7">T₂</text><text x="40" y="222" opacity=".7">T₃</text>
    <g stroke="var(--series-1)" stroke-width="2.5"><line x1="80" y1="58" x2="360" y2="58"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-1)" stroke-width="2"><circle cx="90" cy="58" r="16"/><circle cx="180" cy="58" r="16"/><circle cx="270" cy="58" r="16"/><circle cx="360" cy="58" r="16"/></g>
    <text x="90" y="63">1</text><text x="180" y="63">2</text><text x="270" y="63">3</text><text x="360" y="63">4</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="135" y="48">12</text><text x="225" y="48">23</text><text x="315" y="48">34</text></g>
    <g stroke="var(--series-2)" stroke-width="2.5"><line x1="135" y1="138" x2="315" y2="138"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-2)" stroke-width="2"><rect x="113" y="124" width="44" height="28" rx="8"/><rect x="203" y="124" width="44" height="28" rx="8"/><rect x="293" y="124" width="44" height="28" rx="8"/></g>
    <text x="135" y="143">12</text><text x="225" y="143">23</text><text x="315" y="143">34</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="180" y="128">13|2</text><text x="270" y="128">24|3</text></g>
    <g stroke="var(--series-3)" stroke-width="2.5"><line x1="180" y1="218" x2="270" y2="218"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-3)" stroke-width="2"><rect x="150" y="204" width="60" height="28" rx="8"/><rect x="240" y="204" width="60" height="28" rx="8"/></g>
    <text x="180" y="223">13|2</text><text x="270" y="223">24|3</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="225" y="208">14|23</text></g>
    <text x="665" y="22" font-weight="700">C-vine: the trees are stars</text>
    <g stroke="var(--series-1)" stroke-width="2.5"><line x1="560" y1="58" x2="650" y2="58"/><line x1="560" y1="58" x2="740" y2="40"/><line x1="560" y1="58" x2="830" y2="70"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-1)" stroke-width="2"><circle cx="560" cy="58" r="16"/><circle cx="650" cy="58" r="16"/><circle cx="740" cy="40" r="16"/><circle cx="830" cy="70" r="16"/></g>
    <text x="560" y="63">1</text><text x="650" y="63">2</text><text x="740" y="45">3</text><text x="830" y="75">4</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="605" y="50">12</text><text x="690" y="38">13</text><text x="760" y="80">14</text></g>
    <g stroke="var(--series-2)" stroke-width="2.5"><line x1="590" y1="138" x2="700" y2="138"/><line x1="590" y1="138" x2="810" y2="138"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-2)" stroke-width="2"><rect x="568" y="124" width="44" height="28" rx="8"/><rect x="678" y="124" width="44" height="28" rx="8"/><rect x="788" y="124" width="44" height="28" rx="8"/></g>
    <text x="590" y="143">12</text><text x="700" y="143">13</text><text x="810" y="143">14</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="645" y="128">23|1</text><text x="755" y="112">24|1</text></g>
    <g stroke="var(--series-3)" stroke-width="2.5"><line x1="630" y1="218" x2="740" y2="218"/></g>
    <g fill="var(--surface-1)" stroke="var(--series-3)" stroke-width="2"><rect x="600" y="204" width="60" height="28" rx="8"/><rect x="710" y="204" width="60" height="28" rx="8"/></g>
    <text x="630" y="223">23|1</text><text x="740" y="223">24|1</text>
    <g fill="var(--text-secondary)" font-size="12"><text x="685" y="208">34|12</text></g>
  </g>
</svg>
<p class="hint">Four variables, three trees. Every edge is a (conditional) pair copula; the nodes of the next tree are the edges of the previous one. The D-vine follows an order (for example a series of maturities, neighbouring markets), the C-vine is organised around a central variable (for example a market index and the individual shares).</p>
</div>
<details class="derive"><summary>The rules of the regular vine, the steps of the estimation and model choice</summary>
<p><b>1. The trees.</b> d variables have d − 1 trees. $T_1$ is a spanning tree on the nodes 1, …, d; the nodes of $T_{j+1}$ are the edges of $T_j$; two nodes in $T_{j+1}$ can be connected only if the corresponding edges in $T_j$ meet in a common node (proximity condition). $T_j$ has $d + 1 - j$ nodes and $d - j$ edges; in total $d(d - 1)/2$ pair copulas.</p>
<p><b>2. The decomposition is not unique.</b> In three dimensions there are 3 possible decompositions, according to the lecture 240 in five dimensions already: choosing the structure is itself model choice.</p>
<p><b>3. Choosing the structure (Dißmann algorithm).</b> The first tree is the spanning tree in which the sum of the |Kendall's τ| of the edges is maximal (the strongest dependences go to the bottom of the model). We choose the family for every edge on the basis of AIC (according to the lecture this is the most reliable criterion), and estimate the parameter with ML.</p>
<p><b>4. Level by level.</b> After estimating the copulas of the first tree we calculate with the h-functions pseudo-observations for the conditional distributions ($F_{1|2}$, $F_{3|2}$ etc.), and fit the next tree on these. Finally we can refine by jointly maximising the full likelihood.</p>
<p><b>5. Truncation and simplification.</b> Above a given level we can take every copula as independent (truncation) or all of the same family (simplification). In this way 16 or more dimensions can be handled too.</p>
<p><b>6. Connections and tests.</b> If every pair copula is a t copula, the vine contains the multi-dimensional t copula as a special case. We compare nested models with the log-likelihood, non-nested ones with AIC or the Vuong test (R: VineCopula). For goodness of fit the K function and Rosenblatt tests can be generalised, and the critical values can be obtained with a weighted bootstrap.</p>
<p><b>7. Applications.</b> Vine autoregressive models (the marginals are AR or GARCH processes, the cross-sectional dependence is a vine), factor models, risk management for many assets.</p>
</details>
<div class="viz" id="viz-vine"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Pearson correlation describes dependence.</b><p class="ok">✓ It measures only the linear relation, changes under a monotone transformation, and with given marginals it cannot take every value between −1 and 1. With the same correlation the joint extreme risk can be completely different.</p></div>
  <div class="bad"><b>✗ The Gaussian copula is suitable because it estimates the correlation well.</b><p class="ok">✓ The Gaussian copula has no tail dependence: it underestimates the probability of a joint fall on very bad days. For returns the t copula or an asymmetric one (Clayton, rotated Gumbel) is generally better.</p></div>
  <div class="bad"><b>✗ We fit the copula to the raw returns, without filtering over time.</b><p class="ok">✓ Volatility clustering shows false dependence as a joint movement of the marginals. First a GARCH model for the marginals, then the copula of the standardised residuals.</p></div>
  <div class="bad"><b>✗ The error of the parametric marginals does not matter.</b><p class="ok">✓ A poor marginal model biases the copula estimate too (IFM method). With pseudo-observations (ranks) this can be avoided.</p></div>
  <div class="bad"><b>✗ The copula parameter is constant over time.</b><p class="ok">✓ In a crisis dependence strengthens. It has to be checked with rolling-window estimation and a bootstrap band, or a dynamic copula model has to be used.</p></div>
  <div class="bad"><b>✗ A one-parameter Archimedean copula for many assets.</b><p class="ok">✓ Every pair would depend in the same way. In high dimensions a nested Archimedean or a vine copula, or a t copula is needed.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>State Sklar's theorem, and give the copula from the distribution F!</summary>
<div class="ans">For every d-dimensional F there is a copula $C_F$ such that $F(x_1, \dots, x_d) = C_F(F_1(x_1), \dots, F_d(x_d))$. If F is continuous, it is unique: $C_F(u) = F(F_1^{-1}(u_1), \dots, F_d^{-1}(u_d))$.</div></details>
<details><summary>Define Kendall's τ, and derive its copula formula! How much is τ for the uniform distribution on the quarter disc? (sample exam)</summary>
<div class="ans">$\tau = P((X - X')(Y - Y') \gt 0) - P((X - X')(Y - Y') \lt 0) = 4P(X \gt X', Y \gt Y') - 1 = 4\int\!\!\int C\,dC - 1$. On the quarter disc $P(X \gt X', Y \gt Y') = \frac{16}{\pi^2}\int_0^1\!\int_0^{\sqrt{1 - y^2}}xy\,dx\,dy = 2/\pi^2$, so $\tau = 8/\pi^2 - 1 \approx -0.189$.</div></details>
<details><summary>Calculate Kendall's τ of the Clayton copula! (exercise class)</summary>
<div class="ans">$\varphi(t) = (t^{-\vartheta} - 1)/\vartheta$, $\varphi/\varphi' = (t^{\vartheta + 1} - t)/\vartheta$, $\tau = 1 + 4\int_0^1\varphi/\varphi' = 1 + \frac{4}{\vartheta}\big(\frac{1}{\vartheta + 2} - \frac{1}{2}\big) = \frac{\vartheta}{\vartheta + 2}$.</div></details>
<details><summary>What is the tail dependence coefficient, and how much is it for the Gaussian, t, Gumbel and Clayton copulas?</summary>
<div class="ans">$\chi = \lim_{u\to1}P(V \gt u \mid U \gt u)$. Gaussian (ρ &lt; 1): 0. t: $2t_{\nu+1}(-\sqrt{\nu + 1}\sqrt{(1 - R)/(1 + R)})$, in both tails, positive even for a negative R. Gumbel: $2 - 2^{1/\vartheta}$ (upper). Clayton: upper 0, lower $2^{-1/\vartheta}$.</div></details>
<details><summary>What is an Archimedean copula, and what are its advantages and disadvantages?</summary>
<div class="ans">$C(u) = \varphi^{-1}(\sum\varphi(u_i))$ with a convex, strictly decreasing generator with φ(1) = 0. A simple construction, and the tails can be asymmetric too; but few parameters, and every marginal of dimension s &lt; d is the same. Improvement: nested Archimedean copulas.</div></details>
<details><summary>How would you fit a copula to the daily returns of two share indices, and how would you check it?</summary>
<div class="ans">Marginals: GARCH filtering, then pseudo-observations from the ranks. Copula: several families (Gaussian, t, Clayton, Gumbel, rotated ones) with maximum pseudo-likelihood; choice with AIC. Checking: graphically (scatter plot, χ(u)), Cramér–von Mises test with the K function or Rosenblatt transform, p-value with a parametric or weighted bootstrap; stability with a rolling window. Test of ellipticity with the distribution of the direction angle.</div></details>
<details><summary>What is a vine copula, and what does the simplifying assumption mean?</summary>
<div class="ans">The decomposition of the d-dimensional density into d(d − 1)/2 bivariate (conditional) copulas, according to a sequence of trees (regular vine); the C-vine (star) and the D-vine (path) are the two special cases. Simplifying assumption: the conditional copulas do not depend on the value of the variables in the condition, only through the conditional distribution functions.</div></details>
<details><summary>Why was the Gaussian copula dangerous in the pricing of CDOs?</summary>
<div class="ans">Because it has no tail dependence: it greatly underestimates the probability of very many simultaneous defaults (which affects the senior tranche), and it describes the whole dependence with a single correlation parameter. In the crisis the defaults came together because of the common factor and tail dependence, and the “safe” tranches lost too.</div></details>
</div>
</section>
`;

  // ---------- közös segédek az ábrákhoz ----------
  const FAMC = { gauss: C3, t: C1, clayton: C4, gumbel: C2, sgumbel: C2 };
  const later = fn => { let tm = 0; return () => { clearTimeout(tm); tm = setTimeout(fn, 50); }; };
  const scat = (data, color, r = 1.8, op = 0.5) => ({ type: 'points', data, color, r, ring: false, opacity: op, hover: false });
  // t-kvantilis: zárt alak ν = 2-re és ν = 4-re, egyébként Newton
  const t4q = p => { const a = 4 * p * (1 - p), q = Math.cos(Math.acos(Math.sqrt(a)) / 3) / Math.sqrt(a); return Math.sign(p - 0.5) * 2 * Math.sqrt(Math.max(0, q - 1)); };
  const tInvC = (p, nu) => nu === 2 ? (2 * p - 1) / Math.sqrt(2 * p * (1 - p)) : nu === 4 ? t4q(p) : tInv(p, nu);
  // a paraméter kiszámítása Kendall-τ-ból, TeX-ben
  function parTex(fam, tau, hat) {
    const th = FAM[fam === 'sgumbel' ? 'gumbel' : fam].par(tau), h = hat ? '\\hat' : '', tt = hat ? '\\hat\\tau' : '\\tau';
    if (fam === 'gauss' || fam === 't') return String.raw`${h}\rho = \sin\Big(\frac{\pi}{2}${tt}\Big) = \sin\Big(\frac{\pi}{2}\cdot ${sg(tau, 3)}\Big) = ${F(th, 3)}`;
    if (fam === 'clayton') return String.raw`${h}\vartheta = \frac{2${tt}}{1 - ${tt}} = \frac{2\cdot ${F(tau, 3)}}{1 - ${F(tau, 3)}} = ${F(th, 3)}`;
    return String.raw`${h}\vartheta = \frac{1}{1 - ${tt}} = \frac{1}{1 - ${F(tau, 3)}} = ${F(th, 3)}`;
  }
  function hbarsHTML(caption, rows, max) {
    return `<div style="font-size:13px;color:var(--text-secondary);margin-top:6px">${caption}</div><div class="hbars">` + rows.map(([l, v, col, txt]) =>
      `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${Math.max(0, Math.min(100, 100 * v / (max || 1))).toFixed(1)}%;background:${col}"></i></span><span class="hb-v">${txt}</span></div>`).join('') + '</div>';
  }
  const pct = (v, d = 2) => num(d)(100 * v) + '%';
  const pv = v => n2(v) + '%'; // már százalékban mért érték
  // tengelyfelirat annyi tizedessel, amennyi a pontos értékhez kell (0,25-ös vagy 0,025-ös osztásnál se kerekítsen félre)
  const fa = v => { for (let d = 1; d <= 4; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7) return num(d)(v); return n3(v); };
  const fu = fa;

  // ---------- 1. Sklar tétele ----------
  const MARG = {
    nn: { name: 'normal–normal', q: [u => normInv(u), u => normInv(u)], tex: ['\\Phi^{-1}(u)', '\\Phi^{-1}(v)'] },
    en: { name: 'exponential–normal', q: [u => -Math.log(1 - u), u => normInv(u)], tex: ['-\\ln(1 - u)', '\\Phi^{-1}(v)'] },
    tt: { name: 't₃–t₃', q: [u => tInv(u, 3), u => tInv(u, 3)], tex: ['t_3^{-1}(u)', 't_3^{-1}(v)'] },
    le: { name: 'lognormal–exponential', q: [u => Math.exp(normInv(u)), u => -Math.log(1 - u)], tex: ['e^{\\Phi^{-1}(u)}', '-\\ln(1 - v)'] },
  };
  function vizSklar(root) {
    const f = frame(root, 'Sklar\'s theorem: the same copula, other marginals', 'We draw 800 pairs (U, V) from the chosen copula, then with the quantile functions of the marginals make the values X = F₁⁻¹(U), Y = F₂⁻¹(V) (left side; the axis cuts off the few most extreme points). On the right the pseudo-observations calculated back from the ranks: when the marginals are changed, the left picture is completely transformed, while the right one is unchanged, because the ranks do not change. Kendall\'s τ and Spearman\'s ρ therefore do not depend on the marginals, while Pearson correlation does.');
    const sT = slider(f.ctr, { label: 'Kendall-τ', min: 0.05, max: 0.85, step: 0.05, value: 0.5, format: n2 }, upd);
    const getF = choice(f, [['gauss', 'Gaussian copula'], ['clayton', 'Clayton copula'], ['gumbel', 'Gumbel copula']], 'clayton', upd);
    const getM = choice(f, Object.keys(MARG).map(k => [k, MARG[k].name]), 'en', upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const fam = getF(), M = MARG[getM()], tau = sT.value, th = FAM[fam].par(tau), n = 800, g = rng(31 + seed * 57), smp = sampler(fam, th, 4);
      const U = [], V = [];
      for (let i = 0; i < n; i++) { const [u, v] = smp(g); U.push(clampU(u)); V.push(clampU(v)); }
      const X = U.map(M.q[0]), Y = V.map(M.q[1]), Uh = pseudo(X), Vh = pseudo(Y), rX = ranks(X);
      const sx = X.slice().sort((a, b) => a - b), sy = Y.slice().sort((a, b) => a - b);
      const lim = s => { const lo = s[Math.floor(0.004 * n)], hi = s[Math.ceil(0.996 * n) - 1], p = (hi - lo) * 0.05; return [lo - p, hi + p]; };
      const dx = lim(sx), dy = lim(sy), cut = X.filter((x, i) => x < dx[0] || x > dx[1] || Y[i] < dy[0] || Y[i] > dy[1]).length;
      const fm = d => (d[1] - d[0]) > 20 ? n0 : n1;
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: dx, label: 'X = F₁⁻¹(U)', format: fm(dx), ticks: 5 }, y: { domain: dy, label: 'Y = F₂⁻¹(V)', format: fm(dy) },
        legend: [{ label: `sample (${M.name} marginals)`, color: FAMC[fam], point: true }], series: [scat(X.map((x, i) => [x, Y[i]]), FAMC[fam], 2, 0.55)] });
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 'rank(X)/(n + 1)', format: fu, ticks: 5 }, y: { domain: [0, 1], label: 'rank(Y)/(n + 1)', format: fu },
        legend: [{ label: 'pseudo-observations', color: FAMC[fam], point: true }], series: [scat(Uh.map((u, i) => [u, Vh[i]]), FAMC[fam], 2, 0.55)] });
      const K = kendall(X, Y), rXY = pearson(X, Y), rS = spearman(X, Y), rNS = pearson(Uh.map(normInv), Vh.map(normInv)), pairs = n * (n - 1) / 2;
      f.out.innerHTML = `<span>Pearson r(X, Y): <b>${n3(rXY)}</b></span><span>Kendall's τ (X, Y and the ranks): <b>${n3(K.tau)}</b></span><span>Spearman's ρ: <b>${n3(rS)}</b></span><span>theoretical τ: <b>${n2(tau)}</b></span>${cut ? `<span>off the left chart: ${cut} points</span>` : ''}`;
      explain(f.calc, null, [
        [`The parameter of the ${FAM[fam].name} copula from the chosen Kendall's τ. Every family has its own one-to-one relation between τ and the parameter, so with the τ slider the families can be compared with dependence of the same “strength”:`, parTex(fam, tau)],
        ['The first pair from the copula (both coordinates have a uniform distribution on [0, 1], and their dependence is the copula):', String.raw`(U_1, V_1) = (${F(U[0], 4)},\ ${F(V[0], 4)})`],
        ['The constructive direction of Sklar\'s theorem: applying the quantile functions of the marginals to the coordinates of the copula we get a pair with the desired marginals but with the same dependence (inverse probability integral transform):', String.raw`X_1 = F_1^{-1}(U_1) = ${M.tex[0].replace('u', F(U[0], 4))} = ${F(X[0], 4)}, \qquad Y_1 = F_2^{-1}(V_1) = ${M.tex[1].replace('v', F(V[0], 4))} = ${F(Y[0], 4)}`],
        ['Backwards we do not know the marginals, so we estimate them from the ranks: this shows the place of the first observation in the sample by its rank, and the pseudo-observation is close to the true U:', String.raw`\hat U_1 = \frac{\mathrm{rank}(X_1)}{n + 1} = \frac{${rX[0]}}{${n + 1}} = ${F(Uh[0], 4)} \qquad (U_1 = ${F(U[0], 4)})`],
        ['Kendall\'s τ is the difference between the concordant (C, in the same direction in both coordinates) and the discordant (D) pairs. A strictly increasing transformation does not reverse the direction of any pair, so it is exactly the same on the sample (X, Y) and on the pseudo-observations:', String.raw`\hat\tau = \frac{C - D}{n(n - 1)/2} = \frac{${K.c} - ${K.d}}{${pairs}} = ${F(K.tau, 4)} \qquad (\tau = ${F(tau)})`],
        ['Pearson correlation, on the other hand, depends on the marginals too: on the same sample it gives something else from the raw values and from the values turned into normals from the ranks (normal scores). Only the second characterises the copula:', String.raw`r(X, Y) = ${F(rXY, 3)}, \qquad r\big(\Phi^{-1}(\hat U), \Phi^{-1}(\hat V)\big) = ${F(rNS, 3)}`],
        ['Inverse-τ estimate: from the τ calculated from the sample the formula of the family gives the estimate of the copula parameter (without estimating the marginals):', parTex(fam, K.tau, true)],
      ]);
    }
    upd();
  }

  // ---------- 2. Kopulacsaládok és farokfüggés ----------
  function chiLim(fam, th, nu) {
    if (fam === 'gauss') return [0, 0];
    if (fam === 't') { const v = 2 * tCdf(-Math.sqrt((nu + 1) * (1 - th) / (1 + th)), nu + 1); return [v, v]; }
    if (fam === 'clayton') return [0, Math.pow(2, -1 / th)];
    return [2 - Math.pow(2, 1 / th), 0];
  }
  function vizFam(root) {
    const f = frame(root, 'Four copula families with the same Kendall\'s τ', 'On the left 1500 points from the copula, converted to a normal scale (Φ⁻¹(U), Φ⁻¹(V)): in this way the marginals are all standard normal, and only the dependence differs. On the right the conditional probability that one variable is extreme too if the other one is: upper tail P(V > u | U > u), lower tail P(V < 1 − u | U < 1 − u), from 30,000 simulated points. The dashed lines are the limits as u → 1, the tail dependence coefficients.');
    const go = later(upd);
    const sT = slider(f.ctr, { label: 'Kendall-τ', min: 0.05, max: 0.9, step: 0.05, value: 0.5, format: n2 }, go);
    const sN = slider(f.ctr, { label: 'degrees of freedom ν (only for the t copula)', min: 2, max: 30, step: 1, value: 4, format: n0 }, go);
    const getF = choice(f, [['gauss', 'Gaussian'], ['t', 't'], ['clayton', 'Clayton'], ['gumbel', 'Gumbel']], 't', upd);
    const [Lp, Rp] = twin(f); let cache = null; const N = 30000;
    function upd() {
      const fam = getF(), tau = sT.value, nu = sN.value, th = FAM[fam].par(tau), key = [fam, tau, nu].join('|');
      if (!cache || cache.key !== key) { const g = rng(77), smp = sampler(fam, th, nu), U = new Float64Array(N), V = new Float64Array(N); for (let i = 0; i < N; i++) { const [u, v] = smp(g); U[i] = clampU(u); V[i] = clampU(v); } cache = { key, U, V }; }
      const { U, V } = cache, us = [], up = [], lo = [], cnt = {};
      for (let k = 0; k <= 39; k++) {
        const u = 0.8 + k * 0.005; let a = 0, b = 0, c = 0, d = 0;
        for (let i = 0; i < N; i++) { if (U[i] > u) { a++; if (V[i] > u) b++; } if (U[i] < 1 - u) { c++; if (V[i] < 1 - u) d++; } }
        us.push(u); up.push([u, b / a]); lo.push([u, d / c]); cnt[k] = [a, b, c, d];
      }
      const [cu, cl] = chiLim(fam, th, nu), col = FAMC[fam];
      const pts = []; for (let i = 0; i < 1500; i++) pts.push([normInv(U[i]), normInv(V[i])]);
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [-3.8, 3.8], label: 'Φ⁻¹(U)', format: n0, ticks: 5 }, y: { domain: [-3.8, 3.8], label: 'Φ⁻¹(V)', format: n0 },
        legend: [{ label: `${FAM[fam].name} copula, τ = ${n2(tau)}`, color: col, point: true }], series: [scat(pts, col, 2, 0.5)] });
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [0.8, 1], label: 'threshold u', format: n2, ticks: 4 }, y: { domain: [0, 1], label: 'conditional probability', format: fu },
        legend: [{ label: 'upper tail: P(V > u | U > u)', color: C2 }, { label: 'lower tail: P(V < 1 − u | U < 1 − u)', color: C1 }, { label: 'limit as u → 1 (dashed)', color: MUTED }],
        series: [{ type: 'line', data: up, color: C2, width: 2, name: 'upper' }, { type: 'line', data: lo, color: C1, width: 2, name: 'lower' },
          { type: 'hline', value: cu, color: C2, dash: '6 4', width: 1.5 }, { type: 'hline', value: cl, color: C1, dash: '6 4', width: 1.5 }],
        tooltip: (p, s) => `<b>${s.name}</b><br>u = ${n3(p[0])}<br>${n3(p[1])}` });
      const k95 = 30, k99 = 38, [a, b, c, d] = cnt[k95];
      f.out.innerHTML = `<span>parameter: <b>${fam === 'gauss' || fam === 't' ? 'ρ' : 'ϑ'} = ${n3(th)}</b></span><span>upper tail dependence χ<sub>U</sub>: <b>${n3(cu)}</b></span><span>lower χ<sub>L</sub>: <b>${n3(cl)}</b></span><span>measured at u = 0.99: upper <b>${n3(up[k99][1])}</b>, lower <b>${n3(lo[k99][1])}</b></span>`;
      const steps = [[`The parameter of the ${FAM[fam].name} copula with τ = ${n2(tau)}${fam === 't' ? `  (for the t copula the degrees of freedom are a separate parameter: ν = ${nu})` : ''}:`, parTex(fam, tau)],
        [`Measuring the upper tail empirically at u = 0.95: at ${a} points (out of ${N}) U > 0.95, and at ${b} of these V is above 0.95 too. With independence this ratio would be 1 − u = 0.05:`, String.raw`P(V \gt 0.95 \mid U \gt 0.95) \approx \frac{${b}}{${a}} = ${F(b / a, 3)}`],
        [`The same in the lower tail (${c} points where U < 0.05, and at ${d} of these V too):`, String.raw`P(V \lt 0.05 \mid U \lt 0.05) \approx \frac{${d}}{${c}} = ${F(d / c, 3)}`]];
      if (fam === 'gauss') steps.push(['If |ρ| < 1, the Gaussian copula has no tail dependence: the curves tend to zero as u → 1. The limit, however, is reached slowly, so at u = 0.99 we still measure a positive value. What matters for risk management: on the most extreme days the Gaussian copula makes the joint fall almost as unlikely as if the assets were independent.', String.raw`\chi_U = \chi_L = \lim_{u \to 1}P(V \gt u \mid U \gt u) = 0`]);
      else if (fam === 't') { const arg = Math.sqrt((nu + 1) * (1 - th) / (1 + th)); steps.push(['The t copula is symmetric: the coefficients of the two tails are the same and positive. A smaller ν (fatter tail) or a larger ρ gives larger tail dependence:', String.raw`\chi = 2\,t_{\nu + 1}\Big(-\sqrt{\frac{(\nu + 1)(1 - \rho)}{1 + \rho}}\Big) = 2\,t_{${nu + 1}}\big(-${F(arg, 3)}\big) = ${F(cu, 3)}`]); }
      else if (fam === 'clayton') steps.push(['The Clayton copula has only lower tail dependence: joint large falls are frequent, joint large rises are not. The curve of the upper tail tends to zero only slowly: with strong dependence it is still far from it at u = 0.99, so the lack of tail dependence is hard to show from a finite sample.', String.raw`\chi_L = 2^{-1/\vartheta} = 2^{-1/${F(th, 3)}} = ${F(cl, 3)}, \qquad \chi_U = 0`]);
      else steps.push(['The Gumbel copula has only upper tail dependence (extreme value copula): the large values come together. The curve of the lower tail tends to zero only slowly: with strong dependence it is still far from it at u = 0.99, so the lack of tail dependence is hard to show from a finite sample.', String.raw`\chi_U = 2 - 2^{1/\vartheta} = 2 - 2^{1/${F(th, 3)}} = ${F(cu, 3)}, \qquad \chi_L = 0`]);
      const all = ['gauss', 't', 'clayton', 'gumbel'].map(k => [k, chiLim(k, FAM[k].par(tau), nu)]);
      steps.push([`With the same τ = ${n2(tau)} the tail dependence of the four families is very different, although the “usual” measure of dependence is the same for each. This is why correlation is not enough to describe joint extreme movements:`,
        String.raw`\begin{gathered}\chi_L:\ \text{Gaussian } 0, \ \ t_{${nu}}\ ${F(all[1][1][1], 3)}, \ \ \text{Clayton } ${F(all[2][1][1], 3)}, \ \ \text{Gumbel } 0 \\[3pt] \chi_U:\ \text{Gaussian } 0, \ \ t_{${nu}}\ ${F(all[1][1][0], 3)}, \ \ \text{Clayton } 0, \ \ \text{Gumbel } ${F(all[3][1][0], 3)}\end{gathered}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. Rangkorrelációk ----------
  function vizTau(root) {
    const f = frame(root, 'Pearson, Spearman and Kendall: which can withstand what?', 'A normal (X, Y) sample (n = 100, Gaussian copula with parameter ρ). The slider k applies a strictly increasing distortion to Y: g(y) = (exp(k·y) − 1)/k. The outlier button adds a point (5, −5) to the sample (before the distortion). On the right the three measures; the dashed horizontal marks are the theoretical values for normal marginals without distortion.');
    const sR = slider(f.ctr, { label: 'ρ (the parameter of the Gaussian copula)', min: -0.95, max: 0.95, step: 0.05, value: 0.6, format: n2 }, upd);
    const sK = slider(f.ctr, { label: 'monotone distortion k', min: 0, max: 2, step: 0.1, value: 0, format: n1 }, upd);
    let out = false, seed = 1;
    const [bO] = buttons(f, [['Outlier on/off', () => { out = !out; bO.classList.toggle('on', out); upd(); }], ['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const rho = sR.value, k = sK.value, n = 100, g = rng(5 + seed * 71), s = Math.sqrt(1 - rho * rho), gk = y => k < 1e-9 ? y : (Math.exp(k * y) - 1) / k;
      const X = [], Z = []; for (let i = 0; i < n; i++) { const z1 = normal(g); X.push(z1); Z.push(rho * z1 + s * normal(g)); }
      if (out) { X.push(5); Z.push(-5); }
      const Y = Z.map(gk), m = X.length;
      const K = kendall(X, Y), rS = spearman(X, Y), rP = pearson(X, Y), r0 = pearson(X, Z), tauT = 2 / Math.PI * Math.asin(rho), rsT = 6 / Math.PI * Math.asin(rho / 2);
      const rx = ranks(X), ry = ranks(Y); let d2 = 0; for (let i = 0; i < m; i++) d2 += (rx[i] - ry[i]) ** 2;
      const sy = Y.slice().sort((a, b) => a - b), y0 = sy[0], y1 = sy[m - 1], py = (y1 - y0) * 0.06;
      const xs = X.slice().sort((a, b) => a - b), px = (xs[m - 1] - xs[0]) * 0.06;
      const main = X.slice(0, n).map((x, i) => [x, Y[i]]);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [xs[0] - px, xs[m - 1] + px], label: 'X', format: n1, ticks: 5 }, y: { domain: [y0 - py, y1 + py], label: k > 0 ? `Y = g(Z), k = ${n1(k)}` : 'Y', format: (y1 - y0) > 20 ? n0 : n1 },
        legend: out ? [{ label: 'sample', color: C1, point: true }, { label: 'outlier', color: C2, point: true }] : [{ label: 'sample', color: C1, point: true }],
        series: [{ type: 'points', data: main, color: C1, r: 3, ring: false, opacity: 0.75 }].concat(out ? [{ type: 'points', data: [[X[n], Y[n]]], color: C2, r: 6 }] : []),
        tooltip: p => `X = ${n2(p[0])}<br>Y = ${n2(p[1])}` });
      const bar = (x, v, c) => ({ type: 'segment', from: [x, 0], to: [x, v], color: c, width: 26 });
      const th = (x, v) => ({ type: 'segment', from: [x - 0.32, v], to: [x + 0.32, v], color: MUTED, width: 2, dash: '5 3' });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0.3, 3.7], label: 'Pearson · Spearman · Kendall', format: () => '', ticks: 1 }, y: { domain: [-1, 1], label: 'value', format: n1 },
        legend: [{ label: `Pearson ${n2(rP)}`, color: C3 }, { label: `Spearman ${n2(rS)}`, color: C1 }, { label: `Kendall ${n2(K.tau)}`, color: C2 }, { label: 'theoretical (normal marginals)', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, bar(1, rP, C3), bar(2, rS, C1), bar(3, K.tau, C2), th(1, rho), th(2, rsT), th(3, tauT)] });
      f.out.innerHTML = `<span>Pearson: <b>${n3(rP)}</b></span><span>Spearman: <b>${n3(rS)}</b></span><span>Kendall: <b>${n3(K.tau)}</b></span><span>theoretical τ = <b>${n3(tauT)}</b>, ρ<sub>S</sub> = <b>${n3(rsT)}</b></span>`;
      const pairs = m * (m - 1) / 2, steps = [
        [`Kendall's τ: of all the ${pairs} pairs those that differ in the same direction in both coordinates (concordant, C), minus the opposite ones (discordant, D), divided by the number of pairs:`, String.raw`\hat\tau = \frac{C - D}{\binom{n}{2}} = \frac{${K.c} - ${K.d}}{${pairs}} = ${F(K.tau, 4)}`],
        ['Spearman\'s ρ: the Pearson correlation of the ranks. Without ties it can also be calculated from the sum of squares of the rank differences (\\(d_i\\)):', String.raw`\hat\rho_S = 1 - \frac{6\sum_i d_i^2}{n(n^2 - 1)} = 1 - \frac{6\cdot ${d2}}{${m}\cdot(${m}^2 - 1)} = ${F(1 - 6 * d2 / (m * (m * m - 1)), 4)}`],
        ['With normal marginals (Gaussian copula) both rank measures are functions of the parameter ρ. The measured value is close to these if there is no outlier:', String.raw`\tau = \frac{2}{\pi}\arcsin\rho = \frac{2}{\pi}\arcsin(${F(rho)}) = ${F(tauT, 3)}, \qquad \rho_S = \frac{6}{\pi}\arcsin\frac{\rho}{2} = ${F(rsT, 3)}`],
      ];
      if (k > 0) steps.push([`The distortion \\(g_k\\) is strictly increasing, so it does not change the direction of a single pair: the two rank measures are exactly the same as without distortion. Pearson correlation, on the other hand, changes, because it measures the linear relation, and the distorted Y is no longer a linear function of the common component:`, String.raw`r(X, Z) = ${F(r0, 3)} \;\longrightarrow\; r\big(X, g_{${F(k, 1)}}(Z)\big) = ${F(rP, 3)}`]);
      else steps.push(['Set the k slider above 0: after the monotone distortion Pearson correlation changes, while the two rank measures do not change at all (this invariance follows from the definition of the copula).', String.raw`g_0(y) = y \quad\Rightarrow\quad r(X, Y) = ${F(rP, 3)}`]);
      if (out) {
        const X0 = X.slice(0, n), Y0 = Y.slice(0, n), p0 = pearson(X0, Y0), t0 = kendall(X0, Y0).tau;
        steps.push(['The effect of a single outlier: Pearson correlation is very sensitive because of the squared deviations, while in Kendall\'s τ the point counts only through n pairs, in each with a vote of at most ±1:', String.raw`r: ${F(p0, 3)} \to ${F(rP, 3)}, \qquad \hat\tau: ${F(t0, 3)} \to ${F(K.tau, 3)}`]);
      } else steps.push(['Switch on the outlier: Pearson correlation changes a lot, Kendall\'s τ hardly.', String.raw`\text{without the outlier: } r = ${F(rP, 3)}, \ \hat\tau = ${F(K.tau, 3)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. Illesztés és K-függvény ----------
  const NUG = [2, 3, 4, 6, 8, 12, 20, 30];
  function eStat(U, V) { const n = U.length, E = new Float64Array(n); for (let j = 0; j < n; j++) { let c = 0; const a = U[j], b = V[j]; for (let i = 0; i < n; i++) if (U[i] < a && V[i] < b) c++; E[j] = c / n; } return E; }
  const TG = Array.from({ length: 101 }, (_, k) => k / 100);
  const Kcurve = E => { const s = Float64Array.from(E).sort(), n = s.length; let j = 0; return TG.map(t => { while (j < n && s[j] <= t + 1e-12) j++; return j / n; }); };
  function vizFit(root) {
    const f = frame(root, 'Pseudo-likelihood, AIC and Kendall\'s K function', 'We simulate n points from a chosen “true” copula, and use only their ranks (pseudo-observations). We fit all four families with maximum pseudo-likelihood (for the t copula we profile ν on a grid). On the left K(t) − t: the grey line is the empirical K function, the coloured ones are those of the fitted families (in closed form for Clayton and Gumbel, from 1500 simulated points for the Gaussian and the t). On the right the difference of the AIC from the best, and the Cramér–von Mises distance between the K functions.');
    const go = later(upd);
    const sN = slider(f.ctr, { label: 'sample size n', min: 200, max: 2000, step: 50, value: 750, format: n0 }, go);
    const sT = slider(f.ctr, { label: 'true Kendall\'s τ', min: 0.2, max: 0.8, step: 0.05, value: 0.5, format: n2 }, go);
    const getF = choice(f, [['t', 'true: t₄'], ['gauss', 'true: Gaussian'], ['clayton', 'true: Clayton'], ['gumbel', 'true: Gumbel']], 't', upd);
    let seed = 1; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const tq = {};
    const qtab = (n, nu) => { const k = n + '|' + nu; if (!tq[k]) { const a = new Float64Array(n + 1); for (let r = 1; r <= n; r++) a[r] = nu ? tInvC(r / (n + 1), nu) : normInv(r / (n + 1)); tq[k] = a; } return tq[k]; };
    function upd() {
      const fam0 = getF(), tau = sT.value, n = sN.value, g = rng(17 + seed * 131), smp = sampler(fam0, FAM[fam0].par(tau), 4);
      const U0 = [], V0 = []; for (let i = 0; i < n; i++) { const [u, v] = smp(g); U0.push(u); V0.push(v); }
      const RU = ranks(U0), RV = ranks(V0), U = RU.map(r => r / (n + 1)), V = RV.map(r => r / (n + 1));
            // Gauss
      const zq = qtab(n, 0), zx = RU.map(r => zq[r]), zy = RV.map(r => zq[r]);
      const llG = r => { const q = 1 - r * r; let s = 0; for (let i = 0; i < n; i++) s += -(r * r * (zx[i] * zx[i] + zy[i] * zy[i]) - 2 * r * zx[i] * zy[i]) / (2 * q); return s - 0.5 * n * Math.log(q); };
      const rG = golden(llG, -0.98, 0.98, 45), res = { gauss: { th: rG, ll: llG(rG), k: 1 } };
      // t: ν rácson profilozva
      let bt = null; const tll = {};
      for (const nu of NUG) {
        const q = qtab(n, nu), x = RU.map(r => q[r]), y = RV.map(r => q[r]); let marg = 0; for (let i = 0; i < n; i++) marg += tPdfLog(x[i], nu) + tPdfLog(y[i], nu);
        const c0 = lgamma((nu + 2) / 2) - lgamma(nu / 2) - Math.log(nu * Math.PI);
        const ll = r => { const qq = 1 - r * r; let s = 0; for (let i = 0; i < n; i++) s -= (nu + 2) / 2 * Math.log(1 + (x[i] * x[i] - 2 * r * x[i] * y[i] + y[i] * y[i]) / (nu * qq)); return s + n * (c0 - 0.5 * Math.log(qq)) - marg; };
        const r = golden(ll, -0.98, 0.98, 40), l = ll(r); tll[nu] = l; if (!bt || l > bt.ll) bt = { th: r, nu, ll: l, k: 2 };
      }
      res.t = bt;
      // Clayton és Gumbel (log-paraméteren)
      const llC = lt => { const t = Math.exp(lt); let s = 0; for (let i = 0; i < n; i++) s += logc('clayton', t, 0, U[i], V[i]); return s; };
      const lc = golden(llC, Math.log(0.01), Math.log(30), 45); res.clayton = { th: Math.exp(lc), ll: llC(lc), k: 1 };
      const llU = lt => { const t = 1 + Math.exp(lt); let s = 0; for (let i = 0; i < n; i++) s += logc('gumbel', t, 0, U[i], V[i]); return s; };
      const lu = golden(llU, Math.log(1e-3), Math.log(20), 45); res.gumbel = { th: 1 + Math.exp(lu), ll: llU(lu), k: 1 };
      const fams = ['gauss', 't', 'clayton', 'gumbel'];
      fams.forEach(k => { res[k].aic = -2 * res[k].ll + 2 * res[k].k; });
      const best = fams.reduce((a, k) => res[k].aic < res[a].aic ? k : a, 'gauss'), amin = res[best].aic;
      // K-függvények
      const Kn = Kcurve(eStat(U, V)), Kf = {};
      Kf.clayton = TG.map(t => t <= 0 ? 0 : t + (t - Math.pow(t, res.clayton.th + 1)) / res.clayton.th);
      Kf.gumbel = TG.map(t => t <= 0 ? 0 : t - t * Math.log(t) / res.gumbel.th);
      ['gauss', 't'].forEach(k => { const gs = rng(999), sm = sampler(k, res[k].th, res[k].nu || 4), a = [], b = []; for (let i = 0; i < 1500; i++) { const [u, v] = sm(gs); a.push(u); b.push(v); } Kf[k] = Kcurve(eStat(a, b)); });
      const cvm = {}; fams.forEach(k => { let s = 0; for (let j = 0; j < TG.length; j++) s += (Kf[k][j] - Kn[j]) ** 2 * (j === 0 || j === TG.length - 1 ? 0.5 : 1); cvm[k] = n * s / (TG.length - 1); });
      const ymax = Math.max(...Kn.map((v, j) => v - TG[j]), ...fams.flatMap(k => Kf[k].map((v, j) => v - TG[j]))) * 1.15;
      const lab = { gauss: 'Gaussian', t: `t (ν = ${res.t.nu})`, clayton: 'Clayton', gumbel: 'Gumbel' };
      const tl = k => k === 't' ? String.raw`t\ (\nu = ${res.t.nu})` : String.raw`\text{${lab[k]}}`;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 't', format: fu, ticks: 5 }, y: { domain: [0, ymax], label: 'K(t) − t', format: fa },
        legend: [{ label: 'empirical', color: MUTED }].concat(fams.map(k => ({ label: lab[k], color: FAMC[k] }))),
        series: [{ type: 'line', data: TG.map((t, j) => [t, Kn[j] - t]), color: MUTED, width: 4, name: 'empirical' }].concat(fams.map(k => ({ type: 'line', data: TG.map((t, j) => [t, Kf[k][j] - t]), color: FAMC[k], width: 1.8, name: lab[k] }))),
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n2(p[0])}<br>K(t) − t = ${n3(p[1])}` });
      const dmax = Math.max(...fams.map(k => res[k].aic - amin)), cmax = Math.max(...fams.map(k => cvm[k]));
      Rp.innerHTML = hbarsHTML('ΔAIC = AIC − smallest AIC (0 = the chosen model)', fams.map(k => [lab[k], res[k].aic - amin, FAMC[k], k === best ? 'best' : n1(res[k].aic - amin)]), dmax)
        + hbarsHTML('Cramér–von Mises distance between the K functions (smaller = better fit)', fams.map(k => [lab[k], cvm[k], FAMC[k], n3(cvm[k])]), cmax);
      const K = kendall(U, V);
      f.out.innerHTML = `<span>empirical τ: <b>${n3(K.tau)}</b></span><span>Gaussian ρ: <b>${n3(res.gauss.th)}</b></span><span>t: ρ = <b>${n3(res.t.th)}</b>, ν = <b>${res.t.nu}</b></span><span>Clayton ϑ: <b>${n3(res.clayton.th)}</b></span><span>Gumbel ϑ: <b>${n3(res.gumbel.th)}</b></span><span>by AIC: <b>${lab[best]}</b></span>`;
      const j2 = 20, rU1 = RU[0], rV1 = RV[0];
      const aicRow = k => String.raw`${tl(k)}: &\ {-2}\cdot(${F(res[k].ll, 1)}) + 2\cdot ${res[k].k} = ${F(res[k].aic, 1)}`;
      const steps = [
        ['We do not model the marginals: the pseudo-observation of the first observation from its ranks (the empirical distribution function instead of the true marginals):', String.raw`(\hat U_1, \hat V_1) = \Big(\frac{${rU1}}{${n + 1}}, \frac{${rV1}}{${n + 1}}\Big) = (${F(U[0], 4)},\ ${F(V[0], 4)})`],
        [`Pseudo-log-likelihood: the sum of the logarithm of the copula density over the pseudo-observations. The parameter is given by its maximum (with golden-section search). For example for Clayton:`, String.raw`\ell(\vartheta) = \sum_{i=1}^{n}\ln c_\vartheta(\hat U_i, \hat V_i), \qquad \max_\vartheta \ell = \ell(${F(res.clayton.th, 3)}) = ${F(res.clayton.ll, 1)}`],
        ['The t copula has two parameters: for every ν we look for the maximum over ρ (profile likelihood), then choose the best ν:', String.raw`\ell_{\max}(\nu):\ ${NUG.map(v => `${v} \\mapsto ${F(tll[v], 1)}`).join(',\\ ')} \;\Rightarrow\; \nu = ${res.t.nu}`],
        ['Akaike criterion: we penalise the log-likelihood with the number of parameters (k), and smaller is better. The t copula, with one more parameter, is better only if its log-likelihood is larger by more than 1:', String.raw`\begin{aligned}${fams.map(aicRow).join(' \\\\ ')}\end{aligned}`],
        ['Goodness of fit with the K function: \\(E_j\\) measures what proportion of the sample is in the “lower left” quadrant of the j-th point; \\(K_n\\) is the empirical distribution function of these. With independence K(t) = t − t ln t; with stronger positive dependence K(t) − t is smaller. Comparing at one point:', String.raw`K_n(0.2) = ${F(Kn[j2], 3)}, \qquad K_{${tl(best)}}(0.2) = ${F(Kf[best][j2], 3)}`],
        ['The Cramér–von Mises statistic is the integral of the squared deviation of the two K functions (with the trapezoidal rule, on 100 subintervals). For the p-value a parametric or weighted bootstrap is needed, because owing to the estimated parameter its distribution is not standard:', String.raw`S_n = n\int_0^1\big(K_n(t) - K_{\hat\vartheta}(t)\big)^2dt:\quad ${fams.map(k => `${tl(k)} \\ ${F(cvm[k], 3)}`).join(',\\ \\ ')}`],
      ];
      steps.push([best === fam0 ? `The AIC has chosen the true family (${FAM[fam0].name}). With a small sample or a small τ the families are hard to tell apart; try it with n = 200 and several new samples.` : `This time the AIC has chosen not the true family (${FAM[fam0].name}) but this one: ${lab[best]}. This happens with a small sample or with families of similar shape (for example the t₄ and the Gaussian with a medium τ differ only in the tails); with a larger n it is rarer.`, String.raw`\Delta\mathrm{AIC}_{\text{true}} = ${F(res[fam0].aic - amin, 1)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 5. Kockázat: közös összeomlás és VaR ----------
  const RF = [['gauss', 'Gaussian', C3], ['t', 't₄', C1], ['clayton', 'Clayton', C4], ['sgumbel', 'rotated Gumbel', C2]];
  function Cpp(fam, th, p) {
    if (fam === 'clayton') return Math.pow(2 * Math.pow(p, -th) - 1, -1 / th);
    if (fam === 'sgumbel') return 2 * p + Math.expm1(Math.pow(2, 1 / th) * Math.log1p(-p));
    // Gauss és t: C(p, p) = ∫₀ᵖ P(V ≤ p | U = u) du, felezőpont-szabály u = p·w helyettesítéssel
    const M = 400, r = th, s = Math.sqrt(1 - r * r); let sum = 0;
    if (fam === 'gauss') { const a = normInv(p); for (let k = 0; k < M; k++) { const x = normInv(p * (k + 0.5) / M); sum += normCdf((a - r * x) / s); } }
    else { const nu = 4, a = t4q(p); for (let k = 0; k < M; k++) { const x = t4q(p * (k + 0.5) / M); sum += tCdf((a - r * x) / Math.sqrt((nu + x * x) * (1 - r * r) / (nu + 1)), nu + 1); } }
    return p * sum / M;
  }
  function vizRisk(root) {
    const f = frame(root, 'The same τ, another copula: joint crash and portfolio VaR', 'The daily returns of two assets, both with t₄ marginals and a standard deviation of 1%. We set the four copulas to the same Kendall\'s τ. The rotated (survival) Gumbel copula is the copula of the pair (1 − U, 1 − V): it turns the upper tail dependence of Gumbel into the lower tail. On the left λ(p) = P(V ≤ p | U ≤ p): if one asset falls into its worst fraction p, with what chance the other one does too (exact calculation). On the right the 99% VaR of the equally weighted portfolio, from 50,000 simulated days for each copula.');
    const go = later(upd);
    const sT = slider(f.ctr, { label: 'Kendall-τ', min: 0.1, max: 0.8, step: 0.05, value: 0.4, format: n2 }, go);
    const [Lp, Rp] = twin(f); let cache = null; const N = 50000, sc = 1 / Math.SQRT2;
    const lp = []; for (let k = 0; k <= 24; k++) lp.push(-3 + 2 * k / 24);
    const ptick = v => { const p = Math.pow(10, v); return p >= 0.0095 ? n0(100 * p) + '%' : n1(100 * p) + '%'; };
    function upd() {
      const tau = sT.value, pars = {}; RF.forEach(([k]) => { pars[k] = FAM[k === 'sgumbel' ? 'gumbel' : k].par(tau); });
      if (!cache || cache.tau !== tau) {
        const v = {}, g0 = rng(4242), ind = new Float64Array(N); for (let i = 0; i < N; i++) ind[i] = 0.5 * sc * (t4q(clampU(g0())) + t4q(clampU(g0())));
        v.ind = ind.sort();
        RF.forEach(([k]) => { const g = rng(4242), sm = sampler(k === 'sgumbel' ? 'gumbel' : k, pars[k], 4), a = new Float64Array(N);
          for (let i = 0; i < N; i++) { let [u, w] = sm(g); if (k === 'sgumbel') { u = 1 - u; w = 1 - w; } a[i] = 0.5 * sc * (t4q(clampU(u)) + t4q(clampU(w))); } v[k] = a.sort(); });
        cache = { tau, v };
      }
      const q01 = a => -a[Math.floor(0.01 * N)], VaR = {}; Object.keys(cache.v).forEach(k => VaR[k] = q01(cache.v[k]));
      const lam = {}; RF.forEach(([k]) => lam[k] = lp.map(v => [v, Cpp(k, pars[k], Math.pow(10, v)) / Math.pow(10, v)]));
      const ym = Math.min(1, Math.max(...RF.flatMap(([k]) => lam[k].map(p => p[1]))) * 1.12);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-3, -1], label: 'p (logarithmic scale)', format: ptick, ticks: 3 }, y: { domain: [0, ym], label: 'λ(p) = P(V ≤ p | U ≤ p)', format: fa },
        legend: RF.map(([k, nm, c]) => ({ label: nm, color: c })).concat([{ label: 'independence: λ = p', color: MUTED }]),
        series: RF.map(([k, nm, c]) => ({ type: 'line', data: lam[k], color: c, width: 2, name: nm })).concat([{ type: 'line', data: lp.map(v => [v, Math.pow(10, v)]), color: MUTED, width: 1.5, dash: '4 4', name: 'independent' }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>p = ${pct(Math.pow(10, p[0]), 2)}<br>λ = ${n3(p[1])}` });
      const vmax = Math.max(...Object.values(VaR));
      Rp.innerHTML = hbarsHTML('The 99% one-day VaR of the equally weighted portfolio', [['independent', VaR.ind, MUTED, pv(VaR.ind)]].concat(RF.map(([k, nm, c]) => [nm, VaR[k], c, pv(VaR[k])])), vmax)
        + hbarsHTML('Both assets in their worst 1%: C(0.01; 0.01)', [['independent', 1e-4, MUTED, pct(1e-4, 2)]].concat(RF.map(([k, nm, c]) => { const v = Cpp(k, pars[k], 0.01); return [nm, v, c, pct(v, 2)]; })), Math.max(...RF.map(([k]) => Cpp(k, pars[k], 0.01))));
      const c01 = {}; RF.forEach(([k]) => c01[k] = Cpp(k, pars[k], 0.01));
      f.out.innerHTML = `<span>99% VaR: Gaussian <b>${pv(VaR.gauss)}</b>, t₄ <b>${pv(VaR.t)}</b>, Clayton <b>${pv(VaR.clayton)}</b>, rotated Gumbel <b>${pv(VaR.sgumbel)}</b></span><span>independent: <b>${pv(VaR.ind)}</b></span>`;
      const thC = pars.clayton, thG = pars.sgumbel, chiT = 2 * tCdf(-Math.sqrt(5 * (1 - pars.t) / (1 + pars.t)), 5);
      explain(f.calc, null, [
        [`The parameters of the four copulas from the same τ = ${n2(tau)}:`, String.raw`\rho_{\text{Gaussian}} = \rho_{\text{t}} = \sin\Big(\frac{\pi}{2}\tau\Big) = ${F(pars.gauss, 3)}, \qquad \vartheta_{\text{Clayton}} = \frac{2\tau}{1 - \tau} = ${F(thC, 3)}, \qquad \vartheta_{\text{Gumbel}} = \frac{1}{1 - \tau} = ${F(thG, 3)}`],
        ['The probability that both assets fall into their own worst 1% depends only on the copula: C(p, p). For Clayton this has a closed form:', String.raw`C(0.01;\ 0.01) = \big(2\cdot 0.01^{-\vartheta} - 1\big)^{-1/\vartheta} = \big(2\cdot 0.01^{-${F(thC, 3)}} - 1\big)^{-1/${F(thC, 3)}} = ${F(c01.clayton, 5)}`],
        ['For the rotated Gumbel we use the formula of the survival copula; for the Gaussian and the t copula we integrate the conditional distribution (h-function) numerically:', String.raw`C^{\text{rot}}(p, p) = 2p - 1 + C_{\text{Gumbel}}(1 - p, 1 - p) = 2p - 1 + (1 - p)^{2^{1/\vartheta}} = ${F(c01.sgumbel, 5)}`],
        ['Converted into a conditional probability (dividing by p = 0.01): with independence it would be 0.01. With the same τ the four copulas predict very different “joint crashes”:', String.raw`\lambda(0.01):\ \text{Gaussian } ${F(c01.gauss / 0.01, 3)}, \ \ t_4\ ${F(c01.t / 0.01, 3)}, \ \ \text{Clayton } ${F(c01.clayton / 0.01, 3)}, \ \ \text{rot. Gumbel } ${F(c01.sgumbel / 0.01, 3)}`],
        ['The limit as p → 0 is the lower tail dependence coefficient. The Gaussian curve on the left chart tends slowly to zero, the others to a positive level:', String.raw`\chi_L:\ \text{Gaussian } 0, \ \ t_4\ ${F(chiT, 3)}, \ \ \text{Clayton } 2^{-1/\vartheta} = ${F(Math.pow(2, -1 / thC), 3)}, \ \ \text{rot. Gumbel } 2 - 2^{1/\vartheta} = ${F(2 - Math.pow(2, 1 / thG), 3)}`],
        [`For the VaR we simulate: for every day we draw a pair (U, V) from the copula, produce the marginals with the t₄ quantile (the standard deviation of t₄ is √2, so we divide by it), and the VaR is minus the 1% quantile of the portfolio return:`, String.raw`R_i = 1\%\cdot\frac{t_4^{-1}(U_i)}{\sqrt{2}}, \quad R_p = \frac{R_1 + R_2}{2}, \quad \mathrm{VaR}_{99\%} = -q_{0.01}(R_p):\ \ \text{Gaussian } ${F(VaR.gauss, 2)}\%,\ \ t_4\ ${F(VaR.t, 2)}\%`],
        [`The marginals and τ are the same, yet the VaR moves between ${pv(Math.min(VaR.gauss, VaR.t, VaR.clayton, VaR.sgumbel))} and ${pv(Math.max(VaR.gauss, VaR.t, VaR.clayton, VaR.sgumbel))}, only because of the choice of copula. For the senior tranche of a CDO this effect is magnified many times over, because there it is precisely the probability of very many simultaneous defaults that matters.`, String.raw`\frac{\mathrm{VaR}^{t_4}}{\mathrm{VaR}^{\text{Gaussian}}} = \frac{${F(VaR.t, 2)}}{${F(VaR.gauss, 2)}} = ${F(VaR.t / VaR.gauss, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Vine: háromdimenziós D-vine ----------
  const hClay = (u, v, th) => Math.pow(v, -th - 1) * Math.pow(Math.pow(u, -th) + Math.pow(v, -th) - 1, -1 / th - 1); // P(U ≤ u | V = v)
  const hClayInv = (w, v, th) => Math.pow(Math.pow(v, -th) * (Math.pow(w, -th / (1 + th)) - 1) + 1, -1 / th);
  function hGum(u, v, th) { const a = -Math.log(u), b = -Math.log(v), A = Math.pow(a, th) + Math.pow(b, th), C = Math.exp(-Math.pow(A, 1 / th)); return C * Math.pow(A, 1 / th - 1) * Math.pow(b, th - 1) / v; }
  function hGumInv(w, v, th) { let lo = 1e-12, hi = 1 - 1e-12; for (let k = 0; k < 60; k++) { const m = 0.5 * (lo + hi); if (hGum(m, v, th) < w) lo = m; else hi = m; } return 0.5 * (lo + hi); }
  const hGau = (u, v, r) => normCdf((normInv(u) - r * normInv(v)) / Math.sqrt(1 - r * r));
  const hGauInv = (w, v, r) => normCdf(r * normInv(v) + Math.sqrt(1 - r * r) * normInv(w));
  function vizVine(root) {
    const f = frame(root, 'Three-dimensional D-vine: a joint distribution from three pair copulas', 'On the first tree of the D-vine with the order 1–2–3 there are a Clayton copula (1, 2) and a Gumbel copula (2, 3), on the second tree the pair (1, 3) conditional on 2 has a Gaussian copula. The sampling is done with h-functions (conditional distribution functions) and their inverses, for 1000 points. On the left the chosen pair, on the right the pair (U₁, U₃), which we did not specify directly: it follows from the structure.');
    const s12 = slider(f.ctr, { label: 'τ₁₂ (Clayton)', min: 0.05, max: 0.85, step: 0.05, value: 0.5, format: n2 }, upd);
    const s23 = slider(f.ctr, { label: 'τ₂₃ (Gumbel)', min: 0.05, max: 0.85, step: 0.05, value: 0.5, format: n2 }, upd);
    const s13 = slider(f.ctr, { label: 'τ₁₃|₂ (Gaussian, conditional)', min: -0.8, max: 0.8, step: 0.05, value: 0, format: n2 }, upd);
    const getP = choice(f, [['12', '(U₁, U₂): Clayton'], ['23', '(U₂, U₃): Gumbel'], ['c', 'conditional pair: Gaussian']], '12', upd);
    const [Lp, Rp] = twin(f); const n = 1000, g = rng(2024), W = []; for (let i = 0; i < n; i++) W.push([clampU(g()), clampU(g()), clampU(g())]);
    function upd() {
      const t12 = s12.value, t23 = s23.value, t13 = s13.value, th12 = FAM.clayton.par(t12), th23 = FAM.gumbel.par(t23), r = FAM.gauss.par(t13);
      const U1 = [], U2 = [], U3 = [], A = [], B = [];
      W.forEach(([w1, w2, w3]) => { const u1 = w1, u2 = clampU(hClayInv(w2, u1, th12)), a = clampU(hClay(u1, u2, th12)), b = clampU(hGauInv(w3, a, r)), u3 = hGumInv(b, u2, th23);
        U1.push(u1); U2.push(u2); U3.push(u3); A.push(a); B.push(b); });
      const P = getP(), L = P === '12' ? [U1, U2, 'U₁', 'U₂', C4] : P === '23' ? [U2, U3, 'U₂', 'U₃', C2] : [A, B, 'F(u₁ | u₂)', 'F(u₃ | u₂)', C3];
      draw(Lp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: L[2], format: fu, ticks: 5 }, y: { domain: [0, 1], label: L[3], format: fu },
        legend: [{ label: P === 'c' ? 'the pair conditional on 2' : 'first tree, pair copula', color: L[4], point: true }], series: [scat(L[0].map((u, i) => [u, L[1][i]]), L[4], 2, 0.55)] });
      draw(Rp, { width: 380, height: 330, autoFit: false, x: { domain: [0, 1], label: 'U₁', format: fu, ticks: 5 }, y: { domain: [0, 1], label: 'U₃', format: fu },
        legend: [{ label: '(U₁, U₃): follows from the structure', color: C1, point: true }], series: [scat(U1.map((u, i) => [u, U3[i]]), C1, 2, 0.55)] });
      const k12 = kendall(U1, U2).tau, k23 = kendall(U2, U3).tau, k13 = kendall(U1, U3).tau, kc = kendall(A, B).tau;
      f.out.innerHTML = `<span>measured τ₁₂: <b>${n3(k12)}</b></span><span>measured τ₂₃: <b>${n3(k23)}</b></span><span>measured τ of the conditional pair: <b>${n3(kc)}</b></span><span>τ₁₃ (consequence): <b>${n3(k13)}</b></span>`;
      const [w1, w2, w3] = W[0];
      explain(f.calc, null, [
        ['The parameters from the values of τ (Clayton, Gumbel, Gaussian):', String.raw`\vartheta_{12} = \frac{2\cdot ${F(t12)}}{1 - ${F(t12)}} = ${F(th12, 3)}, \quad \vartheta_{23} = \frac{1}{1 - ${F(t23)}} = ${F(th23, 3)}, \quad \rho_{13|2} = \sin\Big(\frac{\pi}{2}\cdot ${sg(t13, 2)}\Big) = ${F(r, 3)}`],
        ['For the first point we draw three independent uniform numbers; the first coordinate is the first one itself:', String.raw`(w_1, w_2, w_3) = (${F(w1, 4)},\ ${F(w2, 4)},\ ${F(w3, 4)}), \qquad u_1 = w_1 = ${F(w1, 4)}`],
        ['The second coordinate: we invert the h-function of the Clayton copula (the conditional distribution of U₂ given U₁ = u₁) at w₂. For Clayton this has a closed form:', String.raw`u_2 = h_{12}^{-1}(w_2 \mid u_1) = \Big(u_1^{-\vartheta}\big(w_2^{-\vartheta/(1+\vartheta)} - 1\big) + 1\Big)^{-1/\vartheta} = ${F(U2[0], 4)}`],
        ['For the second tree the value of the conditional distribution function: where u₁ stands in its distribution conditional on 2 (the h-function of Clayton):', String.raw`a = F(u_1 \mid u_2) = h_{12}(u_1 \mid u_2) = u_2^{-\vartheta - 1}\big(u_1^{-\vartheta} + u_2^{-\vartheta} - 1\big)^{-1/\vartheta - 1} = ${F(A[0], 4)}`],
        ['On the second tree the inverse h-function of the Gaussian copula gives the conditional distribution function value of u₃ (in the world conditional on 2):', String.raw`b = F(u_3 \mid u_2) = h_{13|2}^{-1}(w_3 \mid a) = \Phi\Big(\rho\,\Phi^{-1}(a) + \sqrt{1 - \rho^2}\,\Phi^{-1}(w_3)\Big) = ${F(B[0], 4)}`],
        ['Finally we invert the h-function of the Gumbel copula (with bisection, because it has no closed form): the u₃ for which the value of the distribution function conditional on 2 is b:', String.raw`u_3 = h_{23}^{-1}(b \mid u_2), \qquad h_{23}(u_3 \mid u_2) = C(u_2, u_3)\frac{\big((-\ln u_2)^\vartheta + (-\ln u_3)^\vartheta\big)^{1/\vartheta - 1}(-\ln u_2)^{\vartheta - 1}}{u_2} = b \;\Rightarrow\; u_3 = ${F(U3[0], 4)}`],
        [`Check: the measured values of τ are close to the ones set. The τ of the pair (1, 3) (${n3(k13)}) is not a parameter but a consequence: even with τ₁₃|₂ = 0 it is positive, because 1 and 3 are related through the common 2.`, String.raw`\hat\tau_{12} = ${F(k12, 3)}\ (${F(t12)}), \quad \hat\tau_{23} = ${F(k23, 3)}\ (${F(t23)}), \quad \hat\tau_{13|2} = ${F(kc, 3)}\ (${sg(t13, 2)}), \quad \hat\tau_{13} = ${F(k13, 3)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['aring/kopula'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        C: ['C', 'Copula: a distribution function on [0, 1]ᵈ with uniform marginals; the dependence part of the joint distribution.'],
        CF: ['C_F', 'The copula of the joint distribution F (by Sklar\'s theorem unique for continuous marginals).'],
        cd: ['c', 'Copula density: the mixed partial derivative of the copula; the ratio of the joint density to the product of the marginal densities.'],
        Fi: ['Fᵢ', 'The marginal distribution function of the i-th variable.'],
        Phi: ['Φ', 'The standard normal distribution function; Φ⁻¹ is its quantile function.'],
        phi: ['φ', 'The generator of an Archimedean copula: strictly decreasing, convex, φ(1) = 0; C(u) = φ⁻¹(Σφ(uᵢ)).'],
        th: ['ϑ', 'The parameter of the copula (Clayton, Gumbel); a larger value means stronger dependence.'],
        nu: ['ν', 'The degrees of freedom of the t-distribution and the t copula: a smaller ν gives a fatter tail and stronger tail dependence.'],
        tau: ['τ', 'Kendall\'s τ: the difference between the probabilities of concordant and discordant pairs; it depends only on the copula.'],
        rs: ['ρ_S', 'Spearman\'s ρ: the Pearson correlation of the ranks (the values F₁(X), F₂(Y)).'],
        chi: ['χ', 'Tail dependence coefficient: lim P(V > u | U > u) as u → 1 (upper), and similarly in the lower tail; χ(u) is its version calculated for a finite u.'],
        K: ['K(t)', 'Kendall\'s K function: P(C(U₁, …, U_d) ≤ t); for a bivariate Archimedean copula t − φ(t)/φ′(t).'],
        Kn: ['Kₙ', 'The empirical K function: the empirical distribution function of the values E_j.'],
        Ej: ['E_j', 'The proportion of observations smaller in every coordinate than the j-th observation (the value of the empirical copula at this point).'],
        kap: ['κₙ', 'Kendall process: √n times the difference of the fitted and the empirical K function.'],
        Sn: ['Sₙ', 'Cramér–von Mises statistic: the integral of the square of the Kendall process; a large value indicates a poor fit.'],
        Uh: ['Pseudo-observation', 'The value rank/(n + 1) calculated from the ranks: an estimate of the true Uᵢ = Fᵢ(Xᵢ) with unknown marginals.'],
        psi: ['ψ', 'Laplace transform (Marshall–Olkin representation); ψ⁻¹ is the generator of the Archimedean copula.'],
        h: ['h', 'h-function: the conditional distribution function of a pair copula, h(u | v) = ∂C(u, v)/∂v.'],
        ell: ['ℓ', 'Pseudo-log-likelihood: the sum of the logarithms of the copula density over the pseudo-observations.'],
        lam: ['λ(p)', 'P(V ≤ p | U ≤ p) = C(p, p)/p: the conditional probability of a joint crash at level p.'],
        aic: ['AIC', 'Akaike criterion: −2ℓ + 2k; the smaller value is the better model.'],
        Ei: ['Eᵢ', 'Independent standard exponential variables (Marshall–Olkin sampling).'],
        gk: ['g_k', 'A strictly increasing distortion: (e^{ky} − 1)/k; it does not change the ranks.'],
      },
      symbols: [
        [String.raw`C_F`, 'CF'], [String.raw`(?<![A-Za-z\\{_])C(?=\()`, 'C'], [String.raw`(?<![A-Za-z\\{_])C_\\vartheta`, 'C'],
        [String.raw`(?<![A-Za-z\\{_])c(?=\()|(?<![A-Za-z\\{_])c_\\vartheta`, 'cd'], [String.raw`(?<![A-Za-z\\{_])F_[12id](?![0-9])`, 'Fi'],
        [String.raw`\\Phi(?![A-Za-z])`, 'Phi'], [String.raw`\\varphi(?![A-Za-z])`, 'phi'], [String.raw`\\vartheta`, 'th'], [String.raw`\\nu(?![A-Za-z])`, 'nu'],
        [String.raw`\\hat\\tau|\\tau(?![A-Za-z])`, 'tau'], [String.raw`\\hat\\rho_S|\\rho_S`, 'rs'], [String.raw`\\chi_U|\\chi_L|\\chi(?![A-Za-z^])`, 'chi'],
        [String.raw`K_n`, 'Kn'], [String.raw`(?<![A-Za-z\\{_])K(?=\()`, 'K'], [String.raw`E_j`, 'Ej'], [String.raw`(?<![A-Za-z\\{_])E_i`, 'Ei'], [String.raw`\\kappa_n`, 'cap'], [String.raw`(?<![A-Za-z\\{_])S_n`, 'Sn'],
        [String.raw`\\hat U(?:_[1i])?|\\hat V(?:_[1i])?`, 'Uh'], [String.raw`\\psi(?![A-Za-z])`, 'psi'], [String.raw`(?<![A-Za-z\\{_])h_\{(?:12|23|13\|2)\}(?:\^\{-1\})?`, 'h'],
        [String.raw`\\ell(?![A-Za-z])`, 'ell'], [String.raw`\\lambda`, 'lam'], [String.raw`\\mathrm\{AIC\}`, 'aic'], [String.raw`g_k`, 'gk'],
      ],
      terms: [
        ['Sklar', 'Sklar\'s theorem (1959)', 'Every joint distribution can be written as the composition of the marginal distributions and a copula; for continuous marginals the copula is unique.'],
        ['Fréchet–Hoeffding', 'Fréchet–Hoeffding bounds', 'Every copula lies between the copulas max(u + v − 1, 0) (opposite movement) and min(u, v) (comonotonic movement).'],
        ['pseudo-observation', 'Pseudo-observation', 'rank/(n + 1): an estimate of the marginal distribution values from the ranks, without modelling the marginals.'],
        ['pseudo-likelihood', 'Pseudo-likelihood', 'The sum of the logarithms of the copula density over the pseudo-observations; its maximum is the estimate of the copula parameter.'],
        ['tail dependence', 'Tail dependence', 'The limiting probability that one variable is extreme if the other one is: P(V > u | U > u) as u → 1.'],
        ['elliptical', 'Elliptical distribution', 'The contours of its density are ellipses (normal, t); its copula is an elliptical copula.'],
        ['archimedean', 'Archimedean copula', 'A copula of the form C(u) = φ⁻¹(Σφ(uᵢ)) with a generator φ (Clayton, Gumbel, Frank).'],
        ['generator', 'Generator', 'The decreasing, convex function φ with φ(1) = 0 that determines the Archimedean copula.'],
        ['Gaussian copula', 'Gaussian copula', 'The copula of the multi-dimensional normal distribution; it has no tail dependence (|ρ| < 1).'],
        ['t copula', 't copula', 'The copula of the multi-dimensional t-distribution; it has symmetric, positive tail dependence.'],
        ['Clayton', 'Clayton copula', 'Archimedean copula with lower tail dependence: joint falls are more strongly dependent.'],
        ['Gumbel', 'Gumbel copula', 'Archimedean and extreme value copula with upper tail dependence; rotated it gives lower tail dependence.'],
        ['rotated', 'Rotated (survival) copula', 'The copula of the pair (1 − U, 1 − V): it swaps the roles of the upper and the lower tail.'],
        ['C-vine', 'C-vine', 'A vine with a star structure: on every tree the others are connected to a central variable.'],
        ['D-vine', 'D-vine', 'A vine with a path structure: the variables stand in a row, and neighbouring pairs are connected.'],
        ['vine', 'Vine copula', 'A multi-dimensional copula built from pair copulas on a sequence of trees (pair copula construction).'],
        ['h-function', 'h-function', 'The conditional distribution function of a pair copula: h(u | v) = ∂C(u, v)/∂v; the building block of the sampling and density of vines.'],
        ['Rosenblatt', 'Rosenblatt transform', 'It turns the dependent vector into independent uniforms with successive conditional distribution functions; we use it for testing goodness of fit.'],
        ['Kendall process', 'Kendall process', '√n(K_fitted − Kₙ): the basis of the goodness-of-fit test with the K function.'],
        ['Marshall–Olkin', 'Marshall–Olkin representation', 'Simulating an Archimedean copula with a common positive mixing variable: Uᵢ = ψ(Eᵢ/V).'],
        ['extreme value copula', 'Extreme value copula', 'Max-stable copula: C(uᵗ) = Cᵗ(u); the copulas of the joint limiting distributions of maxima (e.g. Gumbel).'],
        ['simplifying assumption', 'Simplifying assumption', 'The conditional pair copulas of the vine do not depend on the value of the condition, only through the conditional distribution function values.'],
        ['Vuong', 'Vuong test', 'Comparing non-nested models with the average of the pointwise log-likelihood differences.'],
        ['CDO', 'CDO (collateralized debt obligation)', 'A security that divides the risk of a loan portfolio into slices (tranches).'],
        ['tranche', 'Tranche', 'A slice of the portfolio loss between a given lower and upper boundary; the loss reaches them from the bottom upwards.'],
        ['CDS', 'Credit default swap (CDS)', 'Protection against the default of a debtor in return for a premium; the synthetic CDO uses these.'],
        ['SPV', 'SPV (special purpose vehicle)', 'A legal entity created only for the purpose of the deal; it separates the risk from the sponsor\'s balance sheet.'],
        ['concordan', 'Concordant pair', 'Two observations that differ from each other in the same direction in both coordinates.'],
        ['discordan', 'Discordant pair', 'Two observations that differ from each other in opposite directions in the two coordinates.'],
        ['comonotonic', 'Comonotonic', 'All the variables are increasing functions of the same randomness; their copula is min(u₁, …, u_d).'],
        ['profile likelihood', 'Profile likelihood', 'For every value of one parameter we take the maximum over the others, and maximise this.'],
        ['AIC', 'Akaike information criterion', '−2ℓ + 2k: it penalises the better fit with the number of parameters; smaller is better.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizSklar(c.querySelector('#viz-sklar')); vizFam(c.querySelector('#viz-fam')); vizTau(c.querySelector('#viz-tau'));
      vizFit(c.querySelector('#viz-fit')); vizRisk(c.querySelector('#viz-risk')); vizVine(c.querySelector('#viz-vine'));
      wireJumps(c);
    },
  };
})();
