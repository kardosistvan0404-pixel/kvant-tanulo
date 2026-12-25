/* English version of js/topics/kamat-cir.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normPdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';

  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- speciális függvények ----------
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function lgamma(x) {
    if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
    x -= 1; let a = 0.99999999999980993; const t = x + 7.5; for (let i = 0; i < 8; i++) a += LG[i] / (x + i + 1);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  // regularizált alsó nem teljes gamma P(a, x)
  function gammaP(a, x) {
    if (x <= 0) return 0;
    if (x < a + 1) { let sum = 1 / a, term = sum; for (let n = 1; n < 500; n++) { term *= x / (a + n); sum += term; if (term < sum * 1e-14) break; } return Math.min(1, sum * Math.exp(-x + a * Math.log(x) - lgamma(a))); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-14) break; }
    return Math.max(0, 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h);
  }
  function gammaSample(g, k) { // Marsaglia–Tsang, skála 1
    if (k < 1) return gammaSample(g, k + 1) * Math.pow(Math.max(g(), 1e-300), 1 / k);
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { let x, v; do { x = normal(g); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = g(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; }
  }
  function poisson(g, mu) {
    if (mu > 600) return Math.max(0, Math.round(mu + Math.sqrt(mu) * normal(g)));
    let p = Math.exp(-mu), Fc = p, k = 0; const u = g(); while (u > Fc && k < 5000) { k++; p *= mu / k; Fc += p; } return k;
  }

  // ---------- CIR: dr = (α − βr)dt + σ√r dW ----------
  const R = {
    g: (b, s) => Math.sqrt(b * b + 2 * s * s),
    B: (b, s, t) => { const g = R.g(b, s), e = Math.exp(g * t) - 1; return 2 * e / ((g + b) * e + 2 * g); },
    lnA: (a, b, s, t) => { const g = R.g(b, s), e = Math.exp(g * t) - 1; return 2 * a / (s * s) * (Math.log(2 * g) + (b + g) * t / 2 - Math.log((g + b) * e + 2 * g)); },
    P: (a, b, s, r, t) => Math.exp(R.lnA(a, b, s, t) - R.B(b, s, t) * r),
    y: (a, b, s, r, t) => -Math.log(R.P(a, b, s, r, t)) / t,
    fwd: (a, b, s, r, t) => { const h = 1e-4, t1 = Math.max(t, h); return (Math.log(R.P(a, b, s, r, t1 - h + (t < h ? h : 0))) - Math.log(R.P(a, b, s, r, t1 + h))) / (t < h ? h : 2 * h); },
    mean: (a, b, r, t) => r * Math.exp(-b * t) + a / b * (1 - Math.exp(-b * t)),
    vari: (a, b, s, r, t) => { const e = Math.exp(-b * t); return r * s * s / b * (e - e * e) + a * s * s / (2 * b * b) * (1 - e) ** 2; },
    kap: (b, s, t) => 2 * b / (s * s * (1 - Math.exp(-b * t))),
    // a nem centrális χ² sűrűsége r-re: 2κ r ~ χ²(2ν, η), η = 2κ r₀ e^{−βt}
    dens(a, b, s, r0, t, x) {
      if (x <= 0) return 0;
      const k = R.kap(b, s, t), nu = 2 * a / (s * s), eta = 2 * k * r0 * Math.exp(-b * t), mu = eta / 2, y = 2 * k * x, sd = Math.sqrt(mu);
      let sum = 0; const j0 = Math.max(0, Math.floor(mu - 12 * sd - 5)), j1 = Math.ceil(mu + 12 * sd + 25);
      for (let j = j0; j <= j1; j++) { const df = 2 * nu + 2 * j, lw = -mu + j * Math.log(Math.max(mu, 1e-300)) - lgamma(j + 1), lc = (df / 2 - 1) * Math.log(y) - y / 2 - df / 2 * Math.LN2 - lgamma(df / 2); sum += Math.exp(lw + lc); }
      return 2 * k * sum;
    },
    cdf(a, b, s, r0, t, x) {
      if (x <= 0) return 0;
      const k = R.kap(b, s, t), nu = 2 * a / (s * s), eta = 2 * k * r0 * Math.exp(-b * t), mu = eta / 2, y = 2 * k * x, sd = Math.sqrt(mu);
      let sum = 0; const j0 = Math.max(0, Math.floor(mu - 12 * sd - 5)), j1 = Math.ceil(mu + 12 * sd + 25);
      for (let j = j0; j <= j1; j++) { const lw = -mu + j * Math.log(Math.max(mu, 1e-300)) - lgamma(j + 1); sum += Math.exp(lw) * gammaP(nu + j, y / 2); }
      return Math.min(1, sum);
    },
    sample(g, a, b, s, r0, t) { const k = R.kap(b, s, t), nu = 2 * a / (s * s), eta = 2 * k * r0 * Math.exp(-b * t), N = poisson(g, eta / 2); return 2 * gammaSample(g, nu + N) / (2 * k); },
    statPdf: (a, b, s, x) => { const nu = 2 * a / (s * s), w = 2 * b / (s * s); return x <= 0 ? 0 : Math.exp(nu * Math.log(w) + (nu - 1) * Math.log(x) - w * x - lgamma(nu)); },
    statCdf: (a, b, s, x) => gammaP(2 * a / (s * s), 2 * b / (s * s) * x),
  };
  const Vb = (th, t) => (1 - Math.exp(-th * t)) / th; // Vasicek B
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100), DT = 0.5;
  const mktF = t => FWD[Math.min(FWD.length - 1, Math.floor(t / DT + 1e-9))];

  const D0 = { a: 0.004, b: 0.09, s: 0.0475, r: 0.045 };
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  // CDS példa: a csődintenzitás CIR-folyamat
  const CDSP = { a: 0.002, b: 0.2, s: 0.06, l0: 0.015, R: 0.4, r: 0.04 };
  const CDS = (() => {
    const Q = t => R.P(CDSP.a, CDSP.b, CDSP.s, CDSP.l0, t); let prem = 0, prot = 0;
    for (let i = 1; i <= 20; i++) { const t = i * 0.25, D = Math.exp(-CDSP.r * t); prem += 0.25 * D * Q(t); prot += (1 - CDSP.R) * D * (Q(t - 0.25) - Q(t)); }
    return { Q5: Q(5), spread: prot / prem, annuity: prem, prot };
  })();
  const CDSCF = (() => {
    const q = 100 * CDS.spread * 0.25, fl = []; for (let i = 1; i <= 13; i++) fl.push({ t: i, v: -q, text: i === 1 ? `−${n2(q)}` : '', color: 'c2' });
    fl.push({ t: 13.6, v: -q * 0.6, text: 'accrued premium', color: 'c2' });
    return { fl, q };
  })();
  const DEALS = {
    cds: { w: 920, h: 300, aria: 'The parties and cash flows of a credit default swap (CDS)',
      nodes: { B: party(150, 75, 'Protection buyer', 'e.g. a bank investing in bonds', 'me', 220), S: party(770, 75, 'Protection seller', 'e.g. an insurer, a dealer', 'cp', 210), E: party(460, 235, 'Reference entity', 'the company whose default it refers to', 'mkt', 260) },
      edges: [{ from: 'B', to: 'S', label: `premium: ${n0(CDS.spread * 1e4)} bp/year, quarterly`, color: 'c2', lane: -1 }, { from: 'S', to: 'B', label: 'on a credit event: 100 − R', color: 'c3', lane: -1 },
        { from: 'E', to: 'S', label: 'credit event → auction', color: 'muted', dash: '4 4' }],
      caption: `A 5-year CDS with a notional of 100. The buyer pays the premium quarterly as long as there is no default; on a credit event the seller pays the loss, (1 − R)·100, where R is the recovery rate. Here the probability of default is given by a CIR intensity (λ₀ = 1.5%, long-run mean 1%, β = 20%, σ = 6%, R = 40%). The 5-year survival probability is then ${p2(CDS.Q5)}, and the fair premium is ${n1(CDS.spread * 1e4)} basis points per year (with a discount rate of 4%).` },
    cdscf: { type: 'cf', n: 20, w: 900, rowH: 120, left: 210, right: 60, ticks: ['0', '', '', '', '1', '', '', '', '2', '', '', '', '3', '', '', '', '4', '', '', '', '5'],
      rows: [{ name: 'Premium leg (paid)', sub: `${n2(CDSCF.q)} quarterly`, flows: CDSCF.fl }, { name: 'Protection leg (received)', sub: '(1 − R)·100 on default', flows: [{ t: 13.6, v: 60, text: '+60 (default, R = 40%)', color: 'c3' }] }],
      caption: `One possible scenario from the buyer's point of view: the reference entity defaults after 3.4 years. Until then the buyer has paid 13 quarterly premiums (${n2(CDSCF.q)} each), on the day of the default also pays the accrued premium for the time since the last premium payment, and in return receives the loss compensation of 60. If there is no default, the buyer pays all 20 premiums and receives nothing. The premium is chosen so that the expected present values of the two legs are equal today.` },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Interest Rate Models · Chapter 3</p>
  <h1>The Cox–Ingersoll–Ross model</h1>
  <p class="hero-lead">The CIR model keeps the spring of the Vasicek model, but scales the random shocks with the square root of the interest rate level. Two things change because of this: the interest rate cannot be negative, and the fluctuation is larger at high interest rates and smaller at low ones. The price can still be calculated with a closed formula, because the model is affine. The same process is also the favourite default intensity of credit risk models.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{dr = (\alpha - \beta r)\,dt + \sigma\sqrt{r}\,dW^*} \qquad \htmlClass{c-prem}{p(t,T) = A(\tau)\,e^{-B(\tau)\,r(t)}} \qquad 2\alpha \ge \sigma^2$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>mean-reverting short rate with square-root volatility</span><span><i class="c-prem-bg"></i>affine bond price, τ = T − t</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-dinamika"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 H112" stroke="currentColor" stroke-width="1.5" opacity=".5"/><path d="M8 40 C 22 20, 34 50, 46 30 S 70 46, 84 24 S 104 36, 112 30" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>1. Dynamics</b><span>non-central χ²</span></a></li>
    <li><a href="#c-feller"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 H112" stroke="currentColor" stroke-width="1.5" opacity=".5"/><path d="M8 30 C 30 40, 40 54, 52 54 S 70 34, 112 26" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Feller condition</b><span>does it reach zero?</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 40 30, 70 24, 112 20" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 50 C 40 36, 70 30, 112 28" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>3. Bond price</b><span>Riccati equation</span></a></li>
    <li><a href="#c-cirpp"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L30 40 L30 30 L52 30 L52 36 L74 36 L74 26 L96 26 L96 32 L112 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/></svg><b>4. CIR++</b><span>fitting, positivity</span></a></li>
    <li><a href="#c-cds"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="18" width="34" height="26" rx="4" stroke="currentColor" fill="none" opacity=".6"/><rect x="76" y="18" width="34" height="26" rx="4" stroke="var(--hero-accent)" fill="none" stroke-width="2"/><path d="M46 26 H74 M74 36 H46" stroke="var(--hero-accent)" stroke-width="2"/></svg><b>5. Credit intensity</b><span>CDS pricing</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-dinamika">Dynamics</a><a href="#c-feller">Feller</a><a href="#c-arazas">Bond price</a><a href="#c-gyok">√r and the tree</a><a href="#c-cirpp">CIR++</a><a href="#c-cds">CDS</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. We often compare the model with the Vasicek model (<a href="#/kamat/vasicek">Chapter 2</a>); the term structure equation is in <a href="#/kamat/alapok">Chapter 1</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Level-dependent volatility</b><i>σ√r</i><p>The absolute fluctuation of the interest rate (in interest rate points) depends on the level of the interest rate: in CIR it is $\sigma\sqrt{r}$. At an interest rate of 8% it is twice as large as at 2%. Experience shows that in a high interest rate environment interest rates do indeed move more.</p></div>
  <div><b>Square-root diffusion</b><i>variance proportional to the level</i><p>A process whose variance is proportional to its level. Feller studied it in 1951 for the size of populations; near zero the random term disappears, and the positive drift pushes the process upwards.</p></div>
  <div><b>Long-run mean</b><i>where the drift is zero</i><p>$\alpha/\beta$: where the drift is 0. With the parameters of the homework 0.4%/9% = 4.44%, the same as in the Vasicek exercise.</p></div>
  <div><b>Feller condition</b><i>drift against noise</i><p>$2\alpha \ge \sigma^2$. If it holds, the interest rate never reaches 0; if not, it touches it but bounces back immediately (it never becomes negative). The ratio $\nu = 2\alpha/\sigma^2$ has to be at least 1.</p></div>
  <div><b>Non-central χ² distribution</b><i>noncentral chi-squared</i><p>The distribution of the sum of squares of shifted normal random variables. The future CIR interest rate has (after a scaling) such a distribution: it is skewed to the right and takes only positive values.</p></div>
  <div><b>Gamma distribution</b><i>shape and rate</i><p>A positive, right-skewed distribution with a shape (ν) and a rate parameter. The long-run (stationary) distribution of the CIR interest rate is $\text{Gamma}(2\alpha/\sigma^2,\; 2\beta/\sigma^2)$.</p></div>
  <div><b>Riccati equation</b><i>Riccati ODE</i><p>An ordinary differential equation that also contains the square of the unknown function: $B' = 1 - \beta B - \tfrac{1}{2}\sigma^2B^2$. It can be solved in closed form; the CIR bond price comes from this.</p></div>
  <div><b>Shifted model (CIR++)</b><i>shifted CIR</i><p>$r = x + \varphi(t)$, where x is a CIR process and φ is deterministic. It reproduces today's curve exactly, but keeps the interest rate positive for certain only if $\varphi \ge 0$.</p></div>
  <div><b>Default intensity</b><i>hazard rate</i><p>The instantaneous probability of default per unit of time, given that there has been no default so far: λ. The survival probability is $\mathbb{E}[e^{-\int\lambda}]$, the same formula as that of the bond price, only with λ in place of r.</p></div>
  <div><b>CDS</b><i>credit default swap</i><p>Credit default swap: the buyer pays a regular premium, and in return the seller compensates the loss if the reference entity defaults. In practice it is an insurance against the default of a company.</p></div>
</div>

<h3>A little history</h3>
<p>In 1951 William Feller studied processes of the form $dX = (a - bX)dt + \sigma\sqrt{X}dW$ in connection with a biological growth model, and determined when they reach zero. In 1985 John Cox, Jonathan Ingersoll and Stephen Ross did not simply assume this process but derived it: in a general equilibrium economy where investors consume and produce optimally, the short rate follows exactly such dynamics (“A theory of the term structure of interest rates”, Econometrica). The popularity of the model came from the fact that it offered a positive interest rate and still a closed pricing formula.</p>
<p>In the 2000s Darrell Duffie and Kenneth Singleton, among others, took it over for modelling default intensity, because there positivity is indispensable; since then it has been a basic model of credit derivatives and of Heston's stochastic volatility (which is also a square-root diffusion). Brigo and Mercurio fitted it to the market curve with the “CIR++” shift; the homework of the course implements this on a trinomial tree.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Zero is a repelling wall</strong><p>If the interest rate approaches 0, the noise $\sigma\sqrt{r}$ disappears, while the drift ($\alpha \gt 0$) points upwards. This is why the interest rate does not become negative; the Feller condition tells whether this push is strong enough for it not even to touch 0.</p></div>
  <div class="tile t2"><strong>The same curve, another distribution</strong><p>The CIR parameters of the homework ($\sigma = 4.75\%$) are such that at today's interest rate $\sigma\sqrt{r_0} = 4.75\%\cdot\sqrt{4.5\%} \approx 1\%$, like the Vasicek σ. The bond prices of the two models are therefore almost identical; the difference appears in the tails and in options.</p></div>
  <div class="tile t3"><strong>It remains affine</strong><p>The drift and the variance ($\sigma^2r$) are both linear in r, so the log bond price is linear in r. For the function B, however, we get a Riccati equation, because the $B^2$ term is now multiplied by r.</p></div>
</div>

<details class="derive"><summary>Derivation: conditional expected value and variance</summary>
<p><b>1. Expected value.</b> The expected value of the Itô integral is 0, so for $m(t) = \mathbb{E}[r(t)]$ $m' = \alpha - \beta m$, the same equation as for Vasicek: $m(t) = r_0e^{-\beta t} + \frac{\alpha}{\beta}(1 - e^{-\beta t})$.</p>
<p><b>2. Second moment.</b> Itô formula for $r^2$: $d(r^2) = 2r\,dr + \sigma^2r\,dt = \big(2\alpha r - 2\beta r^2 + \sigma^2r\big)dt + 2\sigma r^{3/2}dW$. Taking the expected value, for $s(t) = \mathbb{E}[r^2]$ $s' = (2\alpha + \sigma^2)m - 2\beta s$, which is linear and can be solved once $m$ is known.</p>
<p><b>3. Result.</b></p>
$$\mathrm{Var}[r(t)\mid r_0] = r_0\frac{\sigma^2}{\beta}\big(e^{-\beta t} - e^{-2\beta t}\big) + \frac{\alpha\sigma^2}{2\beta^2}\big(1 - e^{-\beta t}\big)^2$$
<p>The first term depends on the initial level: a higher $r_0$ means a larger fluctuation. This is the trace of level-dependent volatility. For $t \to \infty$ the stationary variance is $\alpha\sigma^2/(2\beta^2)$; with the parameters of the homework $\sqrt{0.004\cdot 0.0475^2/(2\cdot 0.09^2)} = 2.36\%$, again the same as in the Vasicek exercise.</p>
<p><b>4. The full distribution.</b> Let $\kappa = \frac{2\beta}{\sigma^2(1 - e^{-\beta t})}$. Then $2\kappa\,r(t)$ has a non-central χ² distribution with $2\nu = 4\alpha/\sigma^2$ degrees of freedom and non-centrality parameter $\eta = 2\kappa r_0e^{-\beta t}$. Its expected value is $2\nu + \eta$; dividing back by 2κ we get exactly $m(t)$. The proof goes through the moment generating function: $\mathbb{E}[e^{-ur(t)}]$ is also exponential-affine, and agrees with that of the non-central χ².</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The short rate depends on a single Wiener process.</b> As in the Vasicek model, the interest rates of all maturities are perfectly correlated, and any bond can be hedged with a single other one. The independent movement of the slope and curvature of the curve is handled by the multi-factor models of Chapter 4.</p>
<p><b>2. The variance is proportional to the level of the interest rate ($\sigma^2r$).</b> This gives positivity and level-dependent volatility, and this keeps the model affine. If volatility grew with another power of r (for example $\sigma r^{\gamma}$, the CKLS model), the closed formula would be lost.</p>
<p><b>3. α and β are positive.</b> Without β > 0 there is no mean reversion, and the distribution of the interest rate does not stabilise; without α > 0 zero would be an absorbing state from which the interest rate never returns. The Feller condition ($2\alpha \ge \sigma^2$) is stronger than this: it ensures that 0 is not even reached.</p>
<p><b>4. The market price of risk has the form $\lambda\sqrt{r}$.</b> Only then does the risk-neutral dynamics also remain of CIR type with the same α ($\beta^* = \beta + \lambda\sigma$). The CIR paper derives this from the equilibrium model; for pricing we in any case calibrate the $P^*$ parameters to market prices.</p>
<p><b>5. The interest rate cannot be negative.</b> Before 2014 this was the main advantage of the model. In the period of negative euro and franc interest rates it became a disadvantage, so there a shifted version is used (r = x + φ, where φ may be negative), giving up positivity.</p>
<p><b>6. In the fitting (CIR++) the shift is deterministic.</b> The closed formula is thus kept and the model reproduces today's curve exactly, but if $\varphi(t)$ is negative somewhere, the interest rate can be negative there too. The tension between positivity and exact fitting has to be managed.</p>
</div>
</section>

<section class="sec" id="c-dinamika">
<h2><span class="num">1</span>The dynamics and distribution of the interest rate</h2>
<p>The expected value heads towards the mean $\alpha/\beta$ in exactly the same way as for Vasicek. The difference is in the shape of the distribution: the CIR interest rate is skewed to the right, there is no probability below 0, and the standard deviation moves together with the level. In the chart we compare the exact non-central χ² density with a normal distribution of the same expected value and standard deviation: this would be the “Vasicek approximation”.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Conditional expected value</span>$$m(t) = r_0e^{-\beta t} + \frac{\alpha}{\beta}\big(1 - e^{-\beta t}\big)$$<p>The same as for Vasicek (k → α, θ → β).</p></div>
  <div class="fcard"><span class="flabel">Conditional variance</span>$$v(t) = r_0\frac{\sigma^2}{\beta}\big(e^{-\beta t} - e^{-2\beta t}\big) + \frac{\alpha\sigma^2}{2\beta^2}\big(1 - e^{-\beta t}\big)^2$$<p>It depends on $r_0$: a higher interest rate, a larger fluctuation.</p></div>
  <div class="fcard"><span class="flabel">Distribution</span>$$2\kappa\,r(t) \sim \chi^2\big(2\nu,\ \eta\big), \quad \kappa = \frac{2\beta}{\sigma^2(1 - e^{-\beta t})}$$<p>$\nu = 2\alpha/\sigma^2$, $\eta = 2\kappa r_0e^{-\beta t}$: non-central χ².</p></div>
</div>
<div class="viz" id="viz-paths"></div>
</section>

<section class="sec" id="c-feller">
<h2><span class="num">2</span>The Feller condition: does the interest rate reach zero?</h2>
<p>Near 0 two forces act: the drift $\alpha - \beta r \approx \alpha$ pushes upwards, while the noise $\sigma\sqrt{r}$ is smaller and smaller, but can still push downwards. If the drift “wins”, the interest rate never reaches zero. The exact limit is $2\alpha = \sigma^2$. The shape of the stationary gamma distribution shows the same: if $\nu = 2\alpha/\sigma^2 \lt 1$, the density goes to infinity at 0, that is, the interest rate spends a lot of time near zero.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Feller condition</span>$$2\alpha \ge \sigma^2 \iff \nu = \frac{2\alpha}{\sigma^2} \ge 1$$<p>In the homework $\nu = 0.008/0.00226 = 3.55$: it holds comfortably.</p></div>
  <div class="fcard"><span class="flabel">Stationary distribution</span>$$r(\infty) \sim \text{Gamma}\Big(\nu,\ \omega = \frac{2\beta}{\sigma^2}\Big), \quad f(x) = \frac{\omega^\nu x^{\nu - 1}e^{-\omega x}}{\Gamma(\nu)}$$<p>Expected value $\nu/\omega = \alpha/\beta$.</p></div>
  <div class="fcard"><span class="flabel">Why exactly 2α = σ²?</span>$$\delta = \frac{4\alpha}{\sigma^2} = 2\nu$$<p>The CIR process is a time-changed squared Bessel process with “dimension” δ; a Brownian motion of dimension δ ≥ 2 never returns to the origin.</p></div>
</div>
<details class="derive"><summary>Sketch: the Feller condition from the scale function</summary>
<p><b>1. Scale function.</b> For a diffusion $dX = \mu(X)dt + s(X)dW$, with the function $S(x) = \int^x\exp\big(-\int^y\frac{2\mu(z)}{s(z)^2}dz\big)dy$ $S(X)$ is a martingale (this can be checked with the Itô formula: $S'\mu + \frac{1}{2}S''s^2 = 0$). For CIR $\frac{2\mu(z)}{s(z)^2} = \frac{2(\alpha - \beta z)}{\sigma^2z} = \frac{\nu}{z} - \omega$, where $\nu = 2\alpha/\sigma^2$ and $\omega = 2\beta/\sigma^2$.</p>
<p><b>2. Integration.</b> $\exp\big(-\int^y(\frac{\nu}{z} - \omega)dz\big) = y^{-\nu}e^{\omega y}$, so near 0 $S'(y) \approx y^{-\nu}$.</p>
<p><b>3. Can 0 be reached?</b> If $S(0^+) = -\infty$, the process cannot reach 0: for this the martingale $S(X)$ would have to go infinitely far, which does not happen in finite time. $\int_0y^{-\nu}dy = \infty$ exactly when $\nu \ge 1$, that is, $2\alpha \ge \sigma^2$. If $\nu \lt 1$, $S(0^+)$ is finite, and 0 can be reached with positive probability; since the drift there is $\alpha \gt 0$, the process bounces back immediately.</p>
</details>
<div class="viz" id="viz-feller"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">3</span>Closed bond price: the Riccati equation</h2>
<p>Substituting the form $F = A(\tau)e^{-B(\tau)r}$ into the term structure equation (Chapter 1), now the term $\frac{1}{2}\sigma^2rF_{rr}$ is also proportional to r, so $B^2$ enters the equation for B. This is a Riccati equation; with constant coefficients it can be solved in closed form.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">B(τ)</span>$$B(\tau) = \frac{2\big(e^{\gamma\tau} - 1\big)}{(\gamma + \beta)\big(e^{\gamma\tau} - 1\big) + 2\gamma}, \quad \gamma = \sqrt{\beta^2 + 2\sigma^2}$$<p>For small τ ≈ τ, for large τ it tends to $2/(\gamma + \beta)$.</p></div>
  <div class="fcard"><span class="flabel">A(τ)</span>$$A(\tau) = \left(\frac{2\gamma\,e^{(\beta + \gamma)\tau/2}}{(\gamma + \beta)\big(e^{\gamma\tau} - 1\big) + 2\gamma}\right)^{2\alpha/\sigma^2}$$<p>The exponent is again ν: the pull towards the mean and convexity together.</p></div>
  <div class="fcard"><span class="flabel">Long yield</span>$$y_\infty = \frac{2\alpha}{\beta + \gamma}$$<p>Always below the mean $\alpha/\beta$, because $\gamma \gt \beta$: convexity pulls it lower here too.</p></div>
  <div class="fcard"><span class="flabel">Yield volatility</span>$$\sigma_y(T) = \frac{B(T)}{T}\,\sigma\sqrt{r}$$<p>The absolute fluctuation of the T-year yield is proportional to the square root of the short rate.</p></div>
</div>
<details class="derive"><summary>Derivation: the Riccati equation and its solution</summary>
<p><b>1. Substitution.</b> In τ the PDE is $-F_\tau + (\alpha - \beta r)F_r + \tfrac{1}{2}\sigma^2rF_{rr} - rF = 0$. For $F = Ae^{-Br}$ $F_r = -BF$, $F_{rr} = B^2F$, $F_\tau = (A'/A - B'r)F$. Dividing by F:</p>
$$-\frac{A'}{A} + B'r - (\alpha - \beta r)B + \tfrac{1}{2}\sigma^2rB^2 - r = 0$$
<p><b>2. The coefficient of r:</b> $B' = 1 - \beta B - \tfrac{1}{2}\sigma^2B^2$, $B(0) = 0$. <b>The constant term:</b> $(\ln A)' = -\alpha B$, $A(0) = 1$.</p>
<p><b>3. Solving the Riccati equation.</b> The right side is a quadratic polynomial in B with roots $B_\pm = \frac{-\beta \pm \gamma}{\sigma^2}$, where $\gamma = \sqrt{\beta^2 + 2\sigma^2}$. Separating the variables $\int\frac{dB}{-\frac{\sigma^2}{2}(B - B_+)(B - B_-)} = \tau$, and with partial fractions $\ln\frac{B_+ - B}{B - B_-}\cdot\frac{B_-}{B_+} = -\gamma\tau$. Rearranging for B gives the formula above. Check: for $\tau \to \infty$ $B \to B_+ = \frac{\gamma - \beta}{\sigma^2} = \frac{2}{\gamma + \beta}$.</p>
<p><b>4. The term A.</b> $\ln A = -\alpha\int_0^\tau B$, and the integral in closed form: $\int_0^\tau B = -\frac{2}{\sigma^2}\ln\frac{2\gamma e^{(\beta + \gamma)\tau/2}}{(\gamma + \beta)(e^{\gamma\tau} - 1) + 2\gamma}$. The exponent $2\alpha/\sigma^2$ comes from here.</p>
<p><b>5. The Vasicek limiting case.</b> For $\sigma \to 0$ $\gamma \to \beta$, and $B \to \frac{1 - e^{-\beta\tau}}{\beta}$: we get back the Vasicek B. In CIR B is slightly smaller, because the $B^2$ term slows it down.</p>
</details>
<div class="viz" id="viz-yield"></div>
</section>

<section class="sec" id="c-gyok">
<h2><span class="num">4</span>The √r transformation: how it becomes a tree</h2>
<p>A recombining trinomial tree (Chapter 5) needs constant volatility: otherwise the distance of the nodes would differ from level to level, and the branches of the tree would not meet. The volatility of the CIR interest rate is $\sigma\sqrt{r}$, which is not constant. The trick: let us model not r but $x = \sqrt{r}$. By the Itô formula the volatility of x is already constant, $\sigma/2$; in return the drift becomes more complicated. The CIR tree of the homework is built exactly on this: the step size is $\sqrt{3}\cdot\frac{\sigma}{2}\sqrt{\Delta t}$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Itô-formula x = √r-re</span>$$dx = \Big[\Big(\frac{\alpha}{2} - \frac{\sigma^2}{8}\Big)\frac{1}{x} - \frac{\beta}{2}x\Big]dt + \frac{\sigma}{2}\,dW$$<p>$\partial_r\sqrt{r} = \frac{1}{2\sqrt{r}}$, $\partial_{rr}\sqrt{r} = -\frac{1}{4r^{3/2}}$; multiplied by σ√r the noise becomes $\sigma/2$.</p></div>
  <div class="fcard"><span class="flabel">One step of the tree</span>$$V = \frac{\sigma}{2}\sqrt{\Delta t}, \quad \Delta x = \sqrt{3}\,V$$<p>The middle branch points to (the node nearest to) the conditional expected value; the probabilities match the second moment.</p></div>
  <div class="fcard"><span class="flabel">The problem: 1/x in the drift</span>$$x \to 0 \;\Rightarrow\; \Big(\frac{\alpha}{2} - \frac{\sigma^2}{8}\Big)\frac{1}{x} \to \infty$$<p>Near zero the drift explodes: here the tree cuts off or bounds x roughly.</p></div>
</div>
<p>The coefficient $\frac{\alpha}{2} - \frac{\sigma^2}{8}$ is positive exactly if $4\alpha \gt \sigma^2$, that is, $\nu \gt 1/2$: a condition similar to the Feller condition but weaker. With the parameters of the homework $0.002 - 0.000282 = 0.00172 \gt 0$, so the drift points strongly upwards near zero. At the edge of the tree, where x is small, the drift is so large that the conditional expected value gets far from the node, and the trinomial probabilities (Chapter 5) can become negative. This is why x is usually fixed below a small threshold (the solutions of the exercise use a threshold of about 0.07), or a modified branching is applied at the edge of the tree. The effect of this on the price is slight, because we reach these nodes only with a very small probability.</p>
</section>

<section class="sec" id="c-cirpp">
<h2><span class="num">5</span>CIR++: fitting today's curve</h2>
<p>Like the Vasicek model, the CIR model can also be fitted exactly to any yield curve of today with a deterministic shift: $r(t) = x(t) + \varphi(t)$, where x is a CIR process and $\varphi(t) = f^M(0,t) - f^x(0,t)$. The closed formula of the price is kept: $p(t,T) = \frac{p^M(0,T)}{p^M(0,t)}\cdot\frac{p^x(0,t)}{p^x(0,T)}\cdot p^x(t,T)$. The difference from the Vasicek case: after the shift the interest rate is no longer necessarily positive. If $\varphi(t) \lt 0$, then $r(t) = x(t) + \varphi(t)$ is negative as soon as $x(t) \lt -\varphi(t)$, and the chance of this can be calculated from the non-central χ² distribution.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The fitted shift</span>$$\varphi(t) = f^M(0,t) - f^x(0,t)$$<p>$f^x$ is the CIR process's own forward curve: $f^x = -\partial_T\ln A + \partial_TB\cdot x_0$.</p></div>
  <div class="fcard"><span class="flabel">Positivity</span>$$\varphi(t) \ge 0 \;\;\forall t \;\Rightarrow\; r(t) \gt 0$$<p>Brigo–Mercurio: it is worth choosing the parameters of x so that φ is not negative; this is one of the conditions of the calibration.</p></div>
  <div class="fcard"><span class="flabel">The chance of a negative interest rate</span>$$P^*\big(r(t) \lt 0\big) = P^*\big(x(t) \lt -\varphi(t)\big)$$<p>Positive only where $\varphi(t) \lt 0$.</p></div>
</div>
<div class="viz" id="viz-cirpp"></div>
</section>

<section class="sec" id="c-cds">
<h2><span class="num">6</span>Credit intensity: CIR in CDS pricing</h2>
<p>In reduced-form credit risk models default occurs at a random time, “by surprise”, with an instantaneous probability (intensity) of λ(t). The probability that there is no default until T is $\mathbb{E}\big[e^{-\int_0^T\lambda(s)ds}\big]$: formally the same as the price of a zero-coupon bond, only with λ in place of r. If λ is a CIR process, the survival probability can be calculated with the same formula $A(T)e^{-B(T)\lambda_0}$; positivity is indispensable here, because a negative intensity could give a survival probability above 1.</p>
<div class="deal" data-deal="cds"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Survival probability</span>$$Q(T) = \mathbb{E}\Big[e^{-\int_0^T\lambda(s)ds}\Big] = A(T)\,e^{-B(T)\lambda_0}$$<p>A and B are the CIR formulas, (α, β, σ) are the parameters of the intensity.</p></div>
  <div class="fcard"><span class="flabel">Premium leg and protection leg</span>$$s\sum_i\Delta_iD(t_i)Q(t_i) = (1 - R)\sum_iD(t_i)\big(Q(t_{i-1}) - Q(t_i)\big)$$<p>The fair premium is the s at which the present values of the two legs are equal.</p></div>
  <div class="fcard"><span class="flabel">Rule of thumb</span>$$s \approx (1 - R)\,\bar\lambda$$<p>In the example $(1 - 0.4)\cdot$ about 1.3% ≈ 79 bp: the premium is roughly the expected loss rate.</p></div>
</div>
<div class="deal" data-deal="cdscf"></div>
<h3>How is a CDS concluded?</h3>
<ol class="steps">
  <li><span class="who">Legal framework</span><b>ISDA agreement.</b> An ISDA Master Agreement and the 2014 ISDA Credit Derivatives Definitions apply between the parties: these lay down what counts as a credit event (bankruptcy, failure to pay, in some markets restructuring) and how the payout takes place.</li>
  <li><span class="who">Trading</span><b>Standard terms.</b> Since the “Big Bang” of 2009 the premium has been standardised (for example 100 or 500 bp per year), and the maturities and premium payments fall on the IMM dates (20 March, 20 June, 20 September, 20 December). The difference between the fair and the standard premium is settled by an immediate one-off amount (upfront); this is calculated with the pricing above.</li>
  <li><span class="who">Clearing</span><b>Central clearing and collateral.</b> Standardised index and single-name CDSs are mostly cleared through a central counterparty (for example ICE Clear Credit); both parties pay daily variation margin according to the change in market value.</li>
  <li><span class="who">Credit event</span><b>Determinations committee.</b> If a credit event is suspected at the reference entity, the Credit Derivatives Determinations Committee decides whether it has occurred under the ISDA definitions.</li>
  <li><span class="who">Payout</span><b>Auction and cash settlement.</b> In a standardised auction the price of the bonds of the defaulted company is determined; this is the recovery rate R. The protection seller pays (1 − R)·notional, and the buyer pays the accrued premium up to the day of the default.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Without the Feller condition the CIR interest rate can be negative.</b><p class="ok">✓ It is never negative (if α ≥ 0). The Feller condition only decides whether it touches 0.</p></div>
  <div class="bad"><b>✗ The CIR σ is the same number as the Vasicek σ.</b><p class="ok">✓ The CIR σ is multiplied by $\sqrt{r}$: $\sigma_{\text{CIR}}\sqrt{r} \approx \sigma_{\text{Vasicek}}$. In the homework 4.75% · √4.5% ≈ 1%.</p></div>
  <div class="bad"><b>✗ In CIR B is the same as for Vasicek.</b><p class="ok">✓ Because of the Riccati equation $B$ is smaller, and tends to $2/(\gamma + \beta)$, not to $1/\beta$.</p></div>
  <div class="bad"><b>✗ CIR++ also always gives a positive interest rate.</b><p class="ok">✓ Only if $\varphi(t) \ge 0$ for every t. With a negative φ the probability of a negative interest rate is positive.</p></div>
  <div class="bad"><b>✗ We build the CIR tree directly on r, with a constant step size.</b><p class="ok">✓ The volatility is not constant, so we build it on $x = \sqrt{r}$, where it is $\sigma/2$; then $r = x^2$.</p></div>
  <div class="bad"><b>✗ The number of degrees of freedom is $\nu$.</b><p class="ok">✓ The degrees of freedom of $2\kappa r(t)$ are $4\alpha/\sigma^2 = 2\nu$; the shape parameter of the stationary gamma is ν.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>Write down the CIR model, and say how it differs from Vasicek!</summary>
<div class="ans">$dr = (\alpha - \beta r)dt + \sigma\sqrt{r}dW$. The drift is the same, the volatility is $\sigma\sqrt{r}$: the interest rate is not negative, and its fluctuation grows with the level. The distribution is non-central χ², not normal.</div></details>
<details><summary>What is the Feller condition, and what does it mean?</summary>
<div class="ans">$2\alpha \ge \sigma^2$. If it holds, the interest rate never reaches 0; if not, it reaches it but bounces back. In the homework $0.008 \ge 0.00226$, so it holds.</div></details>
<details><summary>Derive the equations for the functions A and B of the CIR bond price!</summary>
<div class="ans">$F = Ae^{-Br}$ into the PDE: $B' = 1 - \beta B - \tfrac{1}{2}\sigma^2B^2$, $(\ln A)' = -\alpha B$, $B(0) = 0$, $A(0) = 1$. The equation for B is a Riccati equation; its solution with $\gamma = \sqrt{\beta^2 + 2\sigma^2}$ is the closed formula above.</div></details>
<details><summary>What are the conditional expected value and variance of the CIR interest rate?</summary>
<div class="ans">$m = r_0e^{-\beta t} + \frac{\alpha}{\beta}(1 - e^{-\beta t})$; $v = r_0\frac{\sigma^2}{\beta}(e^{-\beta t} - e^{-2\beta t}) + \frac{\alpha\sigma^2}{2\beta^2}(1 - e^{-\beta t})^2$.</div></details>
<details><summary>Why do we build the CIR tree on $\sqrt{r}$, and what are its dynamics?</summary>
<div class="ans">Because the tree needs constant volatility. Itô: $dx = [(\frac{\alpha}{2} - \frac{\sigma^2}{8})\frac{1}{x} - \frac{\beta}{2}x]dt + \frac{\sigma}{2}dW$, the volatility is $\sigma/2$, constant.</div></details>
<details><summary>What is the long-maturity yield in the CIR model?</summary>
<div class="ans">$y_\infty = 2\alpha/(\beta + \gamma)$, $\gamma = \sqrt{\beta^2 + 2\sigma^2}$. With the parameters of the homework 3.95%.</div></details>
<details><summary>How do you calculate the CDS premium with a CIR intensity?</summary>
<div class="ans">The survival probability is $Q(T) = A(T)e^{-B(T)\lambda_0}$ (CIR formula), then the premium is $s = \frac{(1 - R)\sum D_i(Q_{i-1} - Q_i)}{\sum\Delta_iD_iQ_i}$.</div></details>
</div>
</section>
`;

  // ---------- 1. Pályák és eloszlás ----------
  function vizPaths(root) {
    const f = frame(root, 'CIR paths and the non-central χ² distribution', 'On the left 30 simulated paths (Euler scheme with weekly steps, cutting negative values to 0 under the square root), the expected value (orange) and the exact 5% and 95% quantiles (pink). On the right the distribution of the interest rate at t: the histogram of a sample of 3000 exact (non-central χ²) values, the exact density (blue) and a normal distribution with the same expected value and standard deviation (dashed), which would be the shape of the Vasicek model.');
    const sA = slider(f.ctr, { label: 'α (constant term)', min: 0.0005, max: 0.01, step: 0.0005, value: D0.a, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'β (mean reversion)', min: 0.02, max: 1, step: 0.01, value: D0.b, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.01, max: 0.2, step: 0.0025, value: D0.s, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: 0.0025, max: 0.12, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Time examined t (years)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    let seed = 5; actionButton(f, 'New paths', () => { seed++; upd(); });
    const [L, Rr] = twin(f);
    const qInv = (a, b, s, r0, t, q, hi) => { let lo = 0, h = hi; for (let i = 0; i < 50; i++) { const m = (lo + h) / 2; if (R.cdf(a, b, s, r0, t, m) < q) lo = m; else h = m; } return (lo + h) / 2; };
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, r0 = sR.value, T = sT.value, H = 30, dt = 1 / 52, g = rng(31 + seed * 17);
      const paths = []; for (let m = 0; m < 30; m++) { let r = r0; const p = [[0, r]]; for (let i = 1; i <= H * 52; i++) { const rp = Math.max(r, 0); r = r + (a - b * rp) * dt + s * Math.sqrt(rp * dt) * normal(g); if (i % 4 === 0) p.push([i * dt, Math.max(r, 0)]); } paths.push(p); }
      const mline = [], q5 = [], q95 = [];
      for (let t = 0.5; t <= H + 1e-9; t += 0.5) { const m = R.mean(a, b, r0, t), sdv = Math.sqrt(R.vari(a, b, s, r0, t)), hi = m + 10 * sdv + 0.01; mline.push([t, m]); q5.push([t, qInv(a, b, s, r0, t, 0.05, hi)]); q95.push([t, qInv(a, b, s, r0, t, 0.95, hi)]); }
      mline.unshift([0, r0]); q5.unshift([0, r0]); q95.unshift([0, r0]);
      const allv = paths.flatMap(p => p.map(q => q[1])).concat(q95.map(q => q[1])), hiv = Math.max(...allv);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, H], label: 't (years)', format: n0, ticks: 6 }, y: { domain: [0, hiv * 1.05 + 0.002], label: 'r(t)', format: p1 },
        legend: [{ label: 'paths', color: C1 }, { label: 'm(t)', color: C4 }, { label: '5% / 95%', color: C2 }],
        series: paths.map(p => ({ type: 'line', data: p, color: fade(C1, 40), width: 1, hover: false })).concat([{ type: 'hline', value: a / b, color: MUTED, dash: '3 4' },
          { type: 'line', data: q95, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: q5, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: mline, color: C4, width: 2.4 }, { type: 'vline', value: T, color: MUTED, dash: '2 4' }]),
        tooltip: p => `t = ${n1(p[0])}: ${p2(p[1])}` });
      const m = R.mean(a, b, r0, T), v = R.vari(a, b, s, r0, T), sd = Math.sqrt(v), M = 3000, g2 = rng(700 + seed), xs = new Float64Array(M);
      for (let i = 0; i < M; i++) xs[i] = R.sample(g2, a, b, s, r0, T);
      const xhi = Math.max(qInv(a, b, s, r0, T, 0.999, m + 12 * sd + 0.01), m + 3.2 * sd), xlo = Math.min(0, m - 3.2 * sd), nb = 36, w = (xhi - Math.max(0, xlo)) / nb, x0 = Math.max(0, xlo), cnt = new Array(nb).fill(0);
      xs.forEach(x => { const k = Math.floor((x - x0) / w); if (k >= 0 && k < nb) cnt[k]++; });
      const pdf = [], npdf = []; for (let i = 0; i <= 160; i++) { const x = xlo + (xhi - xlo) * i / 160; if (x > 0) pdf.push([x, R.dens(a, b, s, r0, T, x)]); npdf.push([x, normPdf((x - m) / sd) / sd]); }
      const capd = Math.max(...npdf.map(q => q[1]), ...cnt.map(c => c / (M * w))) * 1.6, ymax = Math.min(Math.max(...pdf.map(q => q[1]), ...npdf.map(q => q[1]), ...cnt.map(c => c / (M * w))) * 1.12, capd);
      draw(Rr, { width: 380, height: 320, autoFit: false, x: { domain: [xlo, xhi], label: `r(${T})`, format: p1, ticks: 5 }, y: { domain: [0, ymax], label: 'density', format: n0 },
        legend: [{ label: 'sample', color: C3 }, { label: 'χ² density', color: C1 }, { label: 'normal', color: C4 }],
        series: cnt.map((c, i) => ({ type: 'segment', from: [x0 + (i + 0.5) * w, 0], to: [x0 + (i + 0.5) * w, Math.min(c / (M * w), ymax)], color: fade(C3, 70), width: 6 })).concat([
          { type: 'line', data: npdf.map(q => [q[0], Math.min(q[1], ymax)]), color: C4, width: 1.8, dash: '6 4' }, { type: 'line', data: pdf.map(q => [q[0], Math.min(q[1], ymax)]), color: C1, width: 2.4 }, { type: 'vline', value: 0, color: MUTED, dash: '2 4' }]),
        tooltip: p => `r = ${p2(p[0])}` });
      const k = R.kap(b, s, T), nu = 2 * a / (s * s), eta = 2 * k * r0 * Math.exp(-b * T), pnN = normCdf(-m / sd), mc = xs.reduce((u, x) => u + x, 0) / M;
      const skew = xs.reduce((u, x) => u + ((x - mc) / sd) ** 3, 0) / M;
      f.out.innerHTML = `<span>m(${T}) = <b>${p2(m)}</b>, std. dev. <b>${p2(sd)}</b></span><span>ν = 2α/σ² = <b>${n2(nu)}</b></span><span>skewness: <b>${n2(skew)}</b></span><span>P(r < 0): CIR <b>0</b>, normal <b>${p2(pnN)}</b></span>`;
      explain(f.calc, null, [
        [`The expected value is given by the same formula as for Vasicek (α/β = ${p2(a / b)}):`, String.raw`m(${T}) = ${F(r0, 4)}\,e^{-${F(b, 2)}\cdot ${T}} + ${F(a / b, 4)}\big(1 - e^{-${F(b, 2)}\cdot ${T}}\big) = ${pTex(m, 3)}`],
        ['The two terms of the variance: the first depends on the initial level (level-dependent volatility), the second is the long-run part.', String.raw`v(${T}) = ${F(r0, 4)}\cdot\frac{${F(s, 4)}^2}{${F(b, 2)}}\big(e^{-${F(b * T, 2)}} - e^{-${F(2 * b * T, 2)}}\big) + \frac{${F(a, 4)}\cdot ${F(s, 4)}^2}{2\cdot ${F(b, 2)}^2}\big(1 - e^{-${F(b * T, 2)}}\big)^2 = ${F(v * 1e4, 4)}\cdot 10^{-4}`],
        [`The scaling and the χ² parameters: \\(2\\kappa\\, r(${T})\\) has a non-central χ² distribution.`, String.raw`\kappa = \frac{2\cdot ${F(b, 2)}}{${F(s, 4)}^2\big(1 - e^{-${F(b * T, 2)}}\big)} = ${F(k, 1)}, \quad 2\nu = \frac{4\alpha}{\sigma^2} = ${F(2 * nu, 2)}, \quad \eta = 2\kappa r_0e^{-\beta t} = ${F(eta, 2)}`],
        [`Check: the expected value of χ²(2ν, η) is 2ν + η; dividing this back by 2κ we get m(t). The normal approximation would give a probability of ${p2(pnN)} for a negative interest rate; in CIR this is exactly 0, and the skewness of the sample is ${n2(skew)} (for the normal 0).`, String.raw`\frac{2\nu + \eta}{2\kappa} = \frac{${F(2 * nu, 2)} + ${F(eta, 2)}}{${F(2 * k, 1)}} = ${pTex((2 * nu + eta) / (2 * k), 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Feller-feltétel ----------
  function vizFeller(root) {
    const f = frame(root, 'Feller condition: paths near zero and the stationary distribution', 'On the left 12 paths with daily steps, starting from a low interest rate (Euler scheme, cut to 0 under the square root). On the right the long-run gamma density and the ratio ν = 2α/σ². Decrease α or increase σ until ν goes below 1: the paths regularly come down to zero, and the density shoots up at 0.');
    const sA = slider(f.ctr, { label: 'α', min: 0.0002, max: 0.01, step: 0.0002, value: D0.a, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'β', min: 0.02, max: 0.5, step: 0.01, value: D0.b, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.01, max: 0.25, step: 0.0025, value: D0.s, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: 0.0025, max: 0.06, step: 0.0025, value: 0.01, format: p2 }, upd);
    let seed = 3; actionButton(f, 'New paths', () => { seed++; upd(); });
    const [L, Rr] = twin(f);
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, r0 = sR.value, H = 5, dt = 1 / 250, g = rng(97 + seed * 13), nu = 2 * a / (s * s), om = 2 * b / (s * s);
      let low = 0, tot = 0, hits = 0; const paths = [];
      for (let m = 0; m < 12; m++) { let r = r0, hit = false; const p = [[0, r]]; for (let i = 1; i <= H * 250; i++) { const rp = Math.max(r, 0); r = r + (a - b * rp) * dt + s * Math.sqrt(rp * dt) * normal(g); if (r <= 0) hit = true; tot++; if (r < 0.001) low++; if (i % 5 === 0) p.push([i * dt, Math.max(r, 0)]); } if (hit) hits++; paths.push(p); }
      const hiv = Math.max(...paths.flatMap(p => p.map(q => q[1])));
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, H], label: 't (years)', format: n0, ticks: 5 }, y: { domain: [0, hiv * 1.08 + 0.001], label: 'r(t)', format: p1 },
        legend: [{ label: 'paths', color: C1 }, { label: 'α/β', color: MUTED }, { label: '0.1%', color: C2 }],
        series: paths.map(p => ({ type: 'line', data: p, color: fade(C1, 55), width: 1.1, hover: false })).concat([{ type: 'hline', value: a / b, color: MUTED, dash: '3 4' }, { type: 'hline', value: 0.001, color: C2, dash: '2 3' }]),
        tooltip: p => `t = ${n2(p[0])}: ${p3(p[1])}` });
      const mean = a / b, sdv = Math.sqrt(a * s * s / (2 * b * b)), xhi = Math.max(mean + 4 * sdv, 0.02), pdf = [];
      for (let i = 1; i <= 200; i++) { const x = xhi * i / 200; pdf.push([x, R.statPdf(a, b, s, x)]); }
      const fin = pdf.filter(q => q[0] > xhi * 0.04).map(q => q[1]), ymax = Math.max(...fin) * 1.5, npdf = pdf.map(q => [q[0], Math.min(normPdf((q[0] - mean) / sdv) / sdv, ymax)]);
      draw(Rr, { width: 380, height: 320, autoFit: false, x: { domain: [0, xhi], label: 'r (in the long run)', format: p1, ticks: 5 }, y: { domain: [0, ymax], label: 'density', format: n0 },
        legend: [{ label: `Gamma(ν = ${n2(nu)})`, color: C3 }, { label: 'normal (Vasicek)', color: C4 }, { label: 'α/β', color: MUTED }],
        series: [{ type: 'line', data: npdf, color: C4, width: 1.6, dash: '6 4' }, { type: 'line', data: pdf.map(q => [q[0], Math.min(q[1], ymax)]), color: C3, width: 2.4 }, { type: 'vline', value: mean, color: MUTED, dash: '3 4' }],
        tooltip: p => `r = ${p2(p[0])}` });
      const pl = R.statCdf(a, b, s, 0.005), ok = nu >= 1;
      f.out.innerHTML = `<span>2α = <b>${p2(2 * a)}</b> vs σ² = <b>${p3(s * s)}</b></span><span>ν = <b>${n2(nu)}</b> ${ok ? '(Feller holds)' : '(Feller is violated)'}</span><span>paths reaching 0: <b>${hits}/12</b></span><span>time below 0.1%: <b>${p1(low / tot)}</b></span>`;
      explain(f.calc, null, [
        ['The Feller ratio: the relation between the drift pushing upwards near 0 and the strength of the noise.', String.raw`\nu = \frac{2\alpha}{\sigma^2} = \frac{2\cdot ${F(a, 4)}}{${F(s, 4)}^2} = \frac{${F(2 * a, 4)}}{${F(s * s, 5)}} = ${F(nu, 3)} ${ok ? String.raw`\ge 1` : String.raw`\lt 1`}`],
        [ok ? 'Since ν ≥ 1, the theoretical process never reaches 0. If the simulation still has a path reaching 0, this is the error of the discrete (daily) step: a large downward step can jump over zero, which the continuous process would not do.' : 'Since ν < 1, the process reaches 0 with positive probability, but does not stay there: the positive α pushes it back at once. It never becomes negative; 0 is a “reflecting” boundary.', String.raw`\nu ${ok ? String.raw`\ge` : String.raw`\lt`} 1 \iff 2\alpha ${ok ? String.raw`\ge` : String.raw`\lt`} \sigma^2`],
        ['The parameters of the stationary gamma distribution: shape ν, rate ω. The expected value and the standard deviation:', String.raw`\omega = \frac{2\beta}{\sigma^2} = ${F(om, 1)}, \quad \frac{\nu}{\omega} = ${pTex(mean, 2)}, \quad \frac{\sqrt{\nu}}{\omega} = ${pTex(sdv, 2)}`],
        [`In the long run the probability that the interest rate is below 0.5%, from the regularised incomplete gamma function:${ok ? '' : '  because of ν < 1 the density is infinite at 0, so this probability is large.'}`, String.raw`P(r \lt 0.5\%) = P\big(\nu,\ \omega\cdot 0.005\big) = P\big(${F(nu, 2)},\ ${F(om * 0.005, 3)}\big) = ${pTex(pl, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Hozamgörbe és szintfüggő volatilitás ----------
  function vizYield(root) {
    const f = frame(root, 'CIR yield curve and level-dependent yield volatility', 'On the left the CIR yield curve (blue), the forward curve (pink) and a Vasicek curve (dashed orange) with the same parameters α = k, β = θ and with the same volatility at today\'s interest rate (σ_V = σ√r₀). On the right the absolute volatility of the yield of the examined maturity as a function of the level of the short rate: in CIR it grows with the square root, for Vasicek it is constant.');
    const sA = slider(f.ctr, { label: 'α', min: 0.0005, max: 0.01, step: 0.0005, value: D0.a, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'β', min: 0.02, max: 1, step: 0.01, value: D0.b, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.01, max: 0.2, step: 0.0025, value: D0.s, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: 0.0025, max: 0.12, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Maturity examined T', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const [L, Rr] = twin(f);
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, r0 = sR.value, T = sT.value, sV = s * Math.sqrt(r0);
      const ys = [], fs = [], vs = []; for (let t = 0.1; t <= 30.001; t += 0.1) { ys.push([t, R.y(a, b, s, r0, t)]); fs.push([t, R.fwd(a, b, s, r0, t)]); const B = Vb(b, t), A = (B - t) * (a / b - sV * sV / (2 * b * b)) - sV * sV * B * B / (4 * b); vs.push([t, (B * r0 - A) / t]); }
      const g = R.g(b, s), yinf = 2 * a / (b + g), all = ys.concat(fs, vs).map(p => p[1]).concat([yinf, r0]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.15 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'maturity T (years)', format: n0, ticks: 6 }, y: { domain: [lo - pad, hi + pad], label: 'interest rate', format: p2 },
        legend: [{ label: 'y CIR', color: C1 }, { label: 'f CIR', color: C2 }, { label: 'y Vasicek', color: C4 }, { label: 'y∞', color: MUTED }],
        series: [{ type: 'hline', value: yinf, color: MUTED, dash: '4 4' }, { type: 'line', data: vs, color: C4, width: 1.6, dash: '6 4' }, { type: 'line', data: fs, color: C2, width: 2, dash: '6 3' }, { type: 'line', data: ys, color: C1, width: 2.4 }, { type: 'points', data: [[T, R.y(a, b, s, r0, T)]], color: C4, r: 6 }],
        tooltip: p => `T = ${n1(p[0])}: ${p3(p[1])}` });
      const BT = R.B(b, s, T), BV = Vb(b, T), vc = [], vv = []; for (let x = 0; x <= 0.12 + 1e-9; x += 0.001) { vc.push([x, BT / T * s * Math.sqrt(x) * 1e4]); vv.push([x, BV / T * sV * 1e4]); }
      const vmax = Math.max(...vc.map(p => p[1]), ...vv.map(p => p[1])) * 1.15;
      draw(Rr, { width: 380, height: 320, autoFit: false, x: { domain: [0, 0.12], label: 'level of the short rate r', format: p1, ticks: 6 }, y: { domain: [0, vmax], label: `std. dev. of the ${T}-year yield (bp/year)`, format: n0 },
        legend: [{ label: 'CIR', color: C1 }, { label: 'Vasicek', color: C4 }, { label: 'today\'s r₀', color: MUTED }],
        series: [{ type: 'line', data: vv, color: C4, width: 1.8, dash: '6 4' }, { type: 'line', data: vc, color: C1, width: 2.4 }, { type: 'vline', value: r0, color: MUTED, dash: '3 4' }, { type: 'points', data: [[r0, BT / T * s * Math.sqrt(r0) * 1e4]], color: C1, r: 6 }],
        tooltip: p => `r = ${p2(p[0])}: ${n1(p[1])} bp` });
      const lnA = R.lnA(a, b, s, T), P = Math.exp(lnA - BT * r0), y = -Math.log(P) / T, e = Math.exp(g * T) - 1, den = (g + b) * e + 2 * g;
      f.out.innerHTML = `<span>γ = <b>${p2(g)}</b></span><span>p(0, ${T}) = <b>${n4(P)}</b></span><span>y(0, ${T}) = <b>${p3(y)}</b></span><span>y∞ = <b>${p2(yinf)}</b></span><span>hozamvol.: <b>${n1(BT / T * s * Math.sqrt(r0) * 1e4)} bp</b></span>`;
      explain(f.calc, null, [
        ['The auxiliary quantity of the Riccati solution:', String.raw`\gamma = \sqrt{\beta^2 + 2\sigma^2} = \sqrt{${F(b, 2)}^2 + 2\cdot ${F(s, 4)}^2} = ${F(g, 5)}`],
        ['The interest rate sensitivity B and the denominator (shared with A):', String.raw`B(${T}) = \frac{2(e^{${F(g * T, 4)}} - 1)}{${F(g + b, 5)}\cdot(e^{${F(g * T, 4)}} - 1) + 2\cdot ${F(g, 5)}} = \frac{${F(2 * e, 4)}}{${F(den, 5)}} = ${F(BT, 4)} \quad (\text{Vasicek: } ${F(BV, 4)})`],
        [`The logarithm of the term A (with the exponent ν = 2α/σ² = ${n3(2 * a / (s * s))}):`, String.raw`\ln A(${T}) = ${F(2 * a / (s * s), 3)}\cdot\ln\frac{2\cdot ${F(g, 5)}\,e^{${F((b + g) * T / 2, 4)}}}{${F(den, 5)}} = ${F(lnA, 5)}`],
        ['The bond price, the yield and the volatility of the yield:', String.raw`p = e^{${F(lnA, 5)} - ${F(BT, 4)}\cdot ${F(r0, 4)}} = ${F(P, 5)}, \quad y = ${pTex(y, 3)}, \quad \sigma_y = \frac{${F(BT, 3)}}{${T}}\cdot ${F(s, 4)}\sqrt{${F(r0, 4)}} = ${F(BT / T * s * Math.sqrt(r0) * 1e4, 1)}\text{ bp}`],
      ]);
    }
    upd();
  }

  // ---------- 4. CIR++ ----------
  function vizCirpp(root) {
    const f = frame(root, 'CIR++: the shift for the curve of the homework, and positivity', 'On the left the market forward curve (blue steps) and the CIR process\'s own forward curve (pink). On the right the shift φ(t) = f^M − f^x. Where φ is negative (red band below zero), the interest rate can be negative; the readout shows the probability of this for the examined time. Raise x₀ or α to make φ negative.');
    const sA = slider(f.ctr, { label: 'α', min: 0.0005, max: 0.01, step: 0.0005, value: D0.a, format: p2 }, upd);
    const sB = slider(f.ctr, { label: 'β', min: 0.02, max: 0.5, step: 0.01, value: D0.b, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.01, max: 0.2, step: 0.0025, value: D0.s, format: p2 }, upd);
    const sR = slider(f.ctr, { label: 'x₀ (starting value of the CIR part)', min: 0.0025, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Time examined t', min: 0.25, max: 7.25, step: 0.5, value: 3.25, format: n2 }, upd);
    const [L, Rr] = twin(f);
    function upd() {
      const a = sA.value, b = sB.value, s = sS.value, x0 = sR.value, T = sT.value;
      const mk = [], fx = []; for (let t = 0; t <= 7.5 + 1e-9; t += 0.05) { mk.push([t, mktF(Math.min(t, 7.49))]); fx.push([t, R.fwd(a, b, s, x0, t)]); }
      const all = mk.concat(fx).map(p => p[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.2 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (years)', format: n0, ticks: 8 }, y: { domain: [Math.min(0, lo - pad), hi + pad], label: 'forward rate', format: p2 },
        legend: [{ label: 'market f^M(0, t)', color: C1 }, { label: 'CIR f^x(0, t)', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: fx, color: C2, width: 2.2 }, { type: 'line', data: mk, color: C1, width: 2.4 }, { type: 'vline', value: T, color: C4, dash: '3 4' }],
        tooltip: p => `t = ${n2(p[0])}: ${p2(p[1])}` });
      const ph = mk.map((p, i) => [p[0], p[1] - fx[i][1]]), plo = Math.min(...ph.map(p => p[1]), 0), phi = Math.max(...ph.map(p => p[1]), 0), pp = (phi - plo) * 0.2 + 0.001;
      const negSeg = ph.filter(p => p[1] < 0);
      draw(Rr, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (years)', format: n0, ticks: 8 }, y: { domain: [plo - pp, phi + pp], label: 'φ(t) shift', format: p1 },
        legend: [{ label: 'φ(t)', color: C4 }, { label: 'φ < 0: r can be negative', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }].concat(negSeg.map(p => ({ type: 'segment', from: [p[0], 0], to: [p[0], p[1]], color: fade(C2, 45), width: 3 })),
          [{ type: 'line', data: ph, color: C4, width: 2.4 }, { type: 'points', data: [[T, mktF(T) - R.fwd(a, b, s, x0, T)]], color: C4, r: 6 }]),
        tooltip: p => `t = ${n2(p[0])}: ${p3(p[1])}` });
      const fxT = R.fwd(a, b, s, x0, T), fmT = mktF(T), phT = fmT - fxT, pneg = phT < 0 ? R.cdf(a, b, s, x0, T, -phT) : 0, minph = Math.min(...ph.map(p => p[1]));
      const m = R.mean(a, b, x0, T);
      f.out.innerHTML = `<span>f^M = <b>${p2(fmT)}</b></span><span>f^x = <b>${p3(fxT)}</b></span><span>φ(${n2(T)}) = <b>${p3(phT)}</b></span><span>min φ = <b>${p3(minph)}</b></span><span>P(r(${n2(T)}) < 0) = <b>${p2(pneg)}</b></span>`;
      explain(f.calc, null, [
        ['The CIR process\'s own forward rate is the derivative of the log bond price (here numerically, from the closed formulas of A and B):', String.raw`f^x(0,${F(T, 2)}) = -\frac{\partial}{\partial T}\Big(\ln A(T) - B(T)\,x_0\Big)\Big|_{T = ${F(T, 2)}} = ${pTex(fxT, 3)}`],
        ['Compared with the expected value of the process: the difference is convexity (in CIR this also depends on x₀).', String.raw`m(${F(T, 2)}) = ${pTex(m, 3)}, \qquad m - f^x = ${F((m - fxT) * 1e4, 2)}\text{ bp}`],
        ['The shift that reproduces the market curve exactly:', String.raw`\varphi(${F(T, 2)}) = f^M - f^x = ${pTex(fmT, 2)} - ${pTex(fxT, 3)} = ${pTex(phT, 3)}`],
        [phT < 0 ? `Since φ < 0, the interest rate is negative if x(t) < ${p3(-phT)}. The chance of this from the non-central χ² distribution function:` : 'Since φ ≥ 0 at this time, r = x + φ ≥ 0 for certain (x is not negative). If φ is negative elsewhere, the chance of a negative interest rate is positive there.', phT < 0 ? String.raw`P^*\big(x(${F(T, 2)}) \lt ${pTex(-phT, 3)}\big) = ${pTex(pneg, 2)}` : String.raw`r(${F(T, 2)}) = x(${F(T, 2)}) + ${pTex(phT, 3)} \gt 0`],
      ]);
    }
    upd();
  }

  KT.topicsEn['kamat/cir'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        al: ['α', 'The constant term of the drift; α/β is the long-run mean.'], be: ['β', 'Speed of mean reversion.'], sig: ['σ', 'Volatility parameter; the absolute volatility of the interest rate is σ√r.'], r: ['r(t)', 'Short rate.'], W: ['W*', 'A Wiener process under the measure P*.'],
        B: ['B(τ)', 'The sensitivity of the log bond price to the short rate (Riccati solution).'], A: ['A(τ)', 'The multiplying factor of the bond price.'], p: ['p(t, T)', 'The price of a zero-coupon bond.'], tau: ['τ', 'Remaining time to maturity: T − t.'], gam: ['γ', '√(β² + 2σ²): the auxiliary quantity of the solution of the Riccati equation.'],
        nu: ['ν', '2α/σ²: Feller ratio, the shape parameter of the stationary gamma distribution.'], kap: ['κ', '2β/(σ²(1 − e^{−βt})): the scaling of the noncentral χ² distribution.'], eta: ['η', 'Noncentrality parameter: 2κ r₀ e^{−βt}.'], om: ['ω', '2β/σ²: the rate parameter of the stationary gamma distribution.'],
        m: ['m(t)', 'The conditional expected value of the short rate.'], v: ['v(t)', 'The conditional variance of the short rate.'], yinf: ['y∞', 'Long-maturity yield: 2α/(β + γ).'], fM: ['f^M', 'The forward curve of the market.'], fx: ['f^x', 'The CIR process\'s own forward curve.'],
        phi: ['φ(t)', 'A deterministic shift (CIR++).'], x: ['x', 'The √r transform (section 4) or the CIR process without the shift (section 5).'], lam: ['λ', 'Default intensity: the instantaneous probability of default per unit of time.'], Q: ['Q(T)', 'Survival probability until T.'], Rr: ['R', 'Recovery rate on default.'],
        Gam: ['Γ', 'Gamma function.'], E: ['𝔼', 'Expected value.'], Pst: ['P*', 'Risk-neutral measure.'], del: ['δ', 'The dimension of the squared Bessel process: 4α/σ².'],
      },
      symbols: [
        [String.raw`\\alpha(?![A-Za-z_])`, 'al'], [String.raw`\\beta(?![A-Za-z_])`, 'be'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`(?<![A-Za-z\\{_])r(?:\((?:t|s)\)|_0)`, 'r'], [String.raw`W\^\{?\*\}?`, 'W'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:\\tau|T|t)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])A\((?:\\tau|T)\)`, 'A'], [String.raw`(?<![A-Za-z\\{_])p\((?:t|0),\s*T\)`, 'p'], [String.raw`\\tau(?![A-Za-z_])`, 'tau'], [String.raw`\\gamma(?![A-Za-z_])`, 'gam'],
        [String.raw`\\nu(?![A-Za-z_])`, 'nu'], [String.raw`\\kappa(?![A-Za-z_])`, 'cap'], [String.raw`\\eta(?![A-Za-z_])`, 'eta'], [String.raw`\\omega(?![A-Za-z_])`, 'om'],
        [String.raw`(?<![A-Za-z\\{_])m\(t\)`, 'm'], [String.raw`(?<![A-Za-z\\{_])v\(t\)`, 'v'], [String.raw`y_\\infty`, 'yinf'], [String.raw`f\^M(?:\(0,t\))?`, 'fM'], [String.raw`f\^x(?:\(0,t\))?`, 'fx'], [String.raw`\\varphi(?:\(t\))?`, 'phi'],
        [String.raw`\\lambda(?:_0)?(?![A-Za-z_])`, 'lam'], [String.raw`(?<![A-Za-z\\{_])Q\((?:T|t_i|t_\{i-1\})\)`, 'Q'], [String.raw`\\Gamma(?![A-Za-z_])`, 'Gam'], [String.raw`\\mathbb\{E\}(?:\^\{?\*\}?)?`, 'E'], [String.raw`P\^\{?\*\}?`, 'Pst'], [String.raw`\\delta(?![A-Za-z_])`, 'del'],
      ],
      terms: [
        ['level-dependent volatility', 'Level-dependent volatility', 'The fluctuation of the interest rate grows with its level: in CIR σ√r.'], ['square-root diffusion', 'Square-root diffusion', 'A diffusion whose variance is proportional to its level.'], ['Feller condition', 'Feller condition', '2α ≥ σ²: in this case the CIR interest rate never reaches 0.'],
        ['non-central χ²', 'Non-central χ² distribution', 'The distribution of the sum of squares of shifted normals; the conditional distribution of the CIR interest rate (scaled).'], ['Riccati', 'Riccati equation', 'An ordinary differential equation with a quadratic term; it gives the function B(τ) of CIR.'], ['gamma distribution', 'Gamma distribution', 'A positive, right-skewed distribution; the stationary distribution of the CIR interest rate.'],
        ['affin', 'Affine model', 'The log bond price is a linear function of the short rate.'], ['CIR++', 'CIR++', 'A CIR model with a deterministic shift (r = x + φ) that reproduces today\'s curve exactly.'], ['default intensit', 'Default intensity', 'The instantaneous probability of default per unit of time.'],
        ['survival probabilit', 'Survival probability', 'The probability of no default until T: 𝔼[e^{−∫λ}].'], ['recovery rate', 'Recovery rate', 'The part of the face value recovered on default; it is determined in an auction.'], ['Bessel', 'Squared Bessel process', 'The square of the distance from the origin of a δ-dimensional Brownian motion.'],
        ['ISDA', 'ISDA', 'International Swaps and Derivatives Association: it provides the standard of derivatives master agreements.'], ['upfront', 'Upfront', 'A one-off immediate payment that settles the difference between the standard and the fair premium.'], ['IMM date', 'IMM dates', 'Standard quarterly dates (20 March, June, September, December).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizPaths(c.querySelector('#viz-paths')); vizFeller(c.querySelector('#viz-feller')); vizYield(c.querySelector('#viz-yield')); vizCirpp(c.querySelector('#viz-cirpp'));
      wireJumps(c);
    },
  };
})();
