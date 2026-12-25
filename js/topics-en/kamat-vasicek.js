/* English version of js/topics/kamat-vasicek.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normPdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));
  const bp = v => n1(v * 10000) + ' bp';

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // ---------- Vasicek: dr = (k − θr)dt + σdW ----------
  const V = {
    B: (th, t) => (1 - Math.exp(-th * t)) / th,
    A: (k, th, s, t) => { const B = V.B(th, t); return (B - t) * (k / th - s * s / (2 * th * th)) - s * s * B * B / (4 * th); },
    P: (k, th, s, r, t) => Math.exp(V.A(k, th, s, t) - V.B(th, t) * r),
    y: (k, th, s, r, t) => -Math.log(V.P(k, th, s, r, t)) / t,
    mean: (k, th, r, t) => r * Math.exp(-th * t) + k / th * (1 - Math.exp(-th * t)),
    sd: (th, s, t) => Math.sqrt(s * s / (2 * th) * (1 - Math.exp(-2 * th * t))),
    fwd: (k, th, s, r, t) => V.mean(k, th, r, t) - s * s * V.B(th, t) ** 2 / 2,
  };
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100), DT = 0.5;
  const mktF = t => FWD[Math.min(FWD.length - 1, Math.floor(t / DT + 1e-9))];
  function mktP(t) { let s = 0; for (let i = 0; i < FWD.length; i++) { const a = i * DT; if (t <= a) break; s += FWD[i] * (Math.min(t, a + DT) - a); } return Math.exp(-s); }

  const D0 = { k: 0.004, th: 0.09, s: 0.01, r: 0.045 };
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const HEDGE = (() => { const p1 = V.P(D0.k, D0.th, D0.s, D0.r, 1), p5 = V.P(D0.k, D0.th, D0.s, D0.r, 5), B1 = V.B(D0.th, 1), B5 = V.B(D0.th, 5), h = B5 * p5 / (B1 * p1);
    return { p1, p5, B1, B5, h, cash: 100 * (h * p1 - p5) }; })();
  const DEALS = {
    hedge: { w: 920, h: 290, aria: 'One-factor hedging: hedging a 5-year zero-coupon bond with a 1-year one',
      nodes: { D: party(460, 70, 'Treasury-desk', '5-year zero-coupon bond bought, 100', 'me', 230), M: party(400, 235, 'Bond market', '1-year zero-coupon bond', 'mkt', 200), B: party(800, 235, 'Bank', 'overnight deposit, r(t)', 'bank', 200), S: party(130, 70, 'Seller', '5-year zero-coupon bond', 'cp', 180) },
      edges: [{ from: 'D', to: 'S', label: `pays ${n2(100 * HEDGE.p5)}`, color: 'c2', lane: -1 }, { from: 'S', to: 'D', label: '100 in year 5', color: 'c3', lane: -1 },
        { from: 'M', to: 'D', label: `receives ${n2(100 * HEDGE.h * HEDGE.p1)}`, color: 'c3', lane: -1 }, { from: 'D', to: 'M', label: `${n2(100 * HEDGE.h)} in year 1`, color: 'c2', lane: -1 },
        { from: 'D', to: 'B', label: `deposit ${n2(HEDGE.cash)}`, color: 'c1' }],
      caption: `One-factor (Vasicek) hedging with the parameters of the homework (k = 0.4%, θ = 9%, σ = 1%, r₀ = 4.5%). The desk buys a 5-year zero-coupon bond with a face value of 100 for ${n2(100 * HEDGE.p5)}. In the model every bond price depends on the same short rate: ∂p/∂r = −B(τ)·p. So the risk can be cancelled with a shorter bond: h = B(5)p(0, 5) / (B(1)p(0, 1)) = ${n3(HEDGE.h)} times, that is, it sells (short) 1-year zero-coupon bonds with a face value of ${n2(100 * HEDGE.h)} for ${n2(100 * HEDGE.h * HEDGE.p1)}. It puts the remaining ${n2(HEDGE.cash)} into an overnight deposit, whose value is not sensitive to r. The value of the hedged portfolio does not change for a small change in r; for a change in the shape of the curve (which the one-factor model does not know), however, it does.` },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Interest Rate Models · Chapter 2</p>
  <h1>The Vasicek model and fitting the yield curve</h1>
  <p class="hero-lead">In Oldřich Vasicek's 1977 model the short rate is a random walk tied to a spring: the further it is from the long-run mean, the more strongly a deterministic force pulls it back. Every price in the model can be calculated with a closed formula, the interest rate has a normal distribution, and the whole yield curve follows from a single random factor. The original model reproduces today's curve only approximately; with a time-dependent shift (Hull–White) it can be fitted exactly. The tree of the homework uses this as well.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{dr = (k - \theta r)\,dt + \sigma\,dW^*} \qquad \htmlClass{c-prem}{p(t,T) = e^{A(\tau) - B(\tau)\,r(t)}} \qquad B(\tau) = \frac{1 - e^{-\theta\tau}}{\theta}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>mean-reverting short rate (Ornstein–Uhlenbeck)</span><span><i class="c-prem-bg"></i>affine bond price, τ = T − t</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-dinamika"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 C 30 20, 50 36, 70 30 S 100 32, 112 32" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 32 H112" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="5 4"/><path d="M8 12 C 30 40, 50 28, 70 34 S 100 31, 112 32" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>1. Dynamics</b><span>mean reversion, distribution</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 40 30, 70 24, 112 20" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 14 C 40 24, 70 26, 112 28" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>2. Bond price, yield curve</b><span>affine formula</span></a></li>
    <li><a href="#c-fedezes"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="20" width="30" height="30" rx="4" stroke="currentColor" fill="none" opacity=".6"/><rect x="76" y="14" width="30" height="36" rx="4" stroke="var(--hero-accent)" fill="none" stroke-width="2"/><path d="M48 34 H72" stroke="var(--hero-accent)" stroke-width="2"/></svg><b>3. Hedging</b><span>one-factor ratio</span></a></li>
    <li><a href="#c-hw"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L30 40 L30 30 L52 30 L52 36 L74 36 L74 26 L96 26 L96 32 L112 32" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 40 L30 40 L30 30 L52 30 L52 36 L74 36 L74 26 L96 26 L96 32 L112 32" stroke="var(--hero-accent)" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/></svg><b>4. Hull–White fitting</b><span>shift φ(t)</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-dinamika">Dynamics</a><a href="#c-arazas">Bond price</a><a href="#c-fedezes">Hedging</a><a href="#c-hw">Hull–White</a><a href="#c-folyamat">In practice</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The preliminaries (zero-coupon price, forward rate, term structure equation) are in <a href="#/kamat/alapok">Chapter 1</a>; the Itô formula is in <a href="#/pfm/wiener">Chapter 6</a> of Mathematics of Financial Processes I.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Mean reversion</b><i>a pull towards the average</i><p>If the interest rate is above the long-run mean, its expected change is negative; if it is below, positive. Interest rates do not “run away” in the long run, because the central bank and the economy pull them back; this is expressed by the form $k - \theta r$ of the drift.</p></div>
  <div><b>Long-run mean</b><i>where the drift is zero</i><p>$b = k/\theta$: where the drift is 0. In the notation of the course k is a “constant term”; the literature often writes it in the form $a(b - r)$, where $a = \theta$ and $b = k/\theta$.</p></div>
  <div><b>Speed of mean reversion, half-life</b><i>how fast a deviation fades</i><p>θ tells how fast a deviation disappears: the expected deviation decreases to $e^{-\theta t}$ times its size. The half-life is $\ln 2/\theta$; for θ = 9% this is 7.7 years.</p></div>
  <div><b>Ornstein–Uhlenbeck process</b><i>OU process</i><p>The process $dX = -\theta X\,dt + \sigma\,dW$: a Brownian motion tied to a spring. The Vasicek interest rate is a shifted OU process. It is a Gaussian process: it has a normal distribution at every time.</p></div>
  <div><b>Conditional distribution</b><i>given today's value</i><p>The distribution of the interest rate at t if we know its value at s. For Vasicek it is normal, so it can be described by a single expected value and standard deviation; the tree of the homework fits exactly these two numbers at every step.</p></div>
  <div><b>Stationary distribution</b><i>the long-run picture</i><p>After a long time the starting point is “forgotten”, and the distribution of the interest rate becomes $N(k/\theta, \sigma^2/(2\theta))$. This is the “typical” range of interest rates according to the model.</p></div>
  <div><b>Affine model</b><i>affine term structure</i><p>The logarithm of the bond price is a linear function of the short rate: $\ln p = A - Br$. This is the case if the drift and the variance are linear in r; Vasicek and CIR are such models.</p></div>
  <div><b>Market price of risk</b><i>λ</i><p>The excess return per unit of interest rate risk that investors require for longer bonds. The drifts of the real (P) and the risk-neutral ($P^*$) dynamics differ by this: $k^* = k - \lambda\sigma$.</p></div>
  <div><b>Interest rate sensitivity, B(τ)</b><i>a duration-like measure</i><p>$-\partial\ln p/\partial r = B(\tau)$: by how much the log price of the bond falls if the short rate rises by 1 unit. Because of mean reversion $B(\tau) \lt \tau$: long rates move less than the short rate.</p></div>
  <div><b>Fitting (calibration) to the curve</b><i>matching the initial curve</i><p>The basic model with three parameters cannot reproduce an arbitrary yield curve of today. By adding a time-dependent term ($\varphi(t)$) it can be fitted exactly: this is the Hull–White (or “Vasicek++”) model.</p></div>
</div>

<h3>A little history</h3>
<p>In 1930 Leonard Ornstein and George Uhlenbeck wrote down the process named after them for the velocity of a particle moving in a medium with friction. In 1977 Oldřich Vasicek, a researcher of Czech origin who worked at Wells Fargo and later at KMV, applied it to the short rate (“An equilibrium characterization of the term structure”), and showed that in the absence of arbitrage every bond price follows from a single equation through the market price of risk. The weakness of the model, that the interest rate can also be negative, was long considered a serious flaw; after 2014, in the era of negative euro yields, precisely this became its advantage.</p>
<p>In 1990 John Hull and Alan White made the drift time-dependent so that the model exactly reproduces the market yield curve, and in 1994 they gave the trinomial tree named after them. In the early 2000s Damiano Brigo and Fabio Mercurio showed that any one-factor model can be fitted with a deterministic shift ($r = x + \varphi$) (“Vasicek++”, “CIR++”); lecture 10 of the course and the tree of the homework follow this approach.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A spring on the Brownian motion</strong><p>Mean reversion limits the standard deviation of the interest rate: in the long run it stays at $\sigma/\sqrt{2\theta}$ and does not grow without limit. This is why the yield curve does not fall to minus infinity, as in the model $dr = \sigma\,dW$.</p></div>
  <div class="tile t2"><strong>One factor, one hedging instrument</strong><p>Every bond depends on the same short rate, so the interest rate risk of any bond can be cancelled with a single other one. This is simple, but too strong a claim: in reality the slope and the curvature of the curve also move separately.</p></div>
  <div class="tile t3"><strong>After fitting, the drift disappears</strong><p>If we fit the model to today's curve, the effect of k and $r_0$ is completely absorbed by the shift $\varphi(t)$. The derivative prices are influenced only by θ and σ; the sensitivity analysis of the homework shows this.</p></div>
</div>

<details class="derive"><summary>Derivation: solving the Vasicek equation and the conditional distribution</summary>
<p><b>1. Integrating factor.</b> The Itô formula for the product $e^{\theta t}r(t)$: $d(e^{\theta t}r) = e^{\theta t}(\theta r\,dt + dr) = e^{\theta t}(k\,dt + \sigma\,dW)$. The r term of the drift drops out.</p>
<p><b>2. Integrating from s to t</b> and multiplying by $e^{-\theta t}$:</p>
$$r(t) = r(s)e^{-\theta(t-s)} + \frac{k}{\theta}\big(1 - e^{-\theta(t-s)}\big) + \sigma\int_s^te^{-\theta(t-u)}\,dW(u)$$
<p><b>3. Distribution.</b> The last term is the Itô integral of a deterministic function, so it is normal with expected value 0, and by the Itô isometry its variance is $\sigma^2\int_s^te^{-2\theta(t-u)}du$:</p>
$$\mathbb{E}[r(t)\mid r(s)] = r(s)e^{-\theta\Delta} + \frac{k}{\theta}\big(1 - e^{-\theta\Delta}\big), \qquad \mathrm{Var}[r(t)\mid r(s)] = \frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta\Delta}\big), \quad \Delta = t - s$$
<p>These are exactly the “constant difference” and “conditional standard deviation” cells of the homework template: $\frac{k}{\theta}(1 - e^{-\theta\Delta t})$ and $\sqrt{\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta t})}$.</p>
<p><b>4. Limiting case.</b> For $t \to \infty$ $r(t) \to N\big(\frac{k}{\theta}, \frac{\sigma^2}{2\theta}\big)$: the stationary distribution. The probability of a negative interest rate is then $\Phi\big(-\frac{k/\theta}{\sigma/\sqrt{2\theta}}\big)$, which is never 0.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The short rate depends on a single Wiener process.</b> It follows from this that the interest rates of all maturities are perfectly correlated, and that any bond can be hedged with a single other bond. The movements of the real yield curve have at least three principal components (level, slope, curvature); to describe them a multi-factor model is needed (Chapter 4).</p>
<p><b>2. Volatility is constant and does not depend on the level of the interest rate.</b> This is why the distribution is normal, and this is why there is a closed formula. In reality interest rates also fluctuate more when they are high; this is captured by the volatility $\sigma\sqrt{r}$ of the CIR model (Chapter 3).</p>
<p><b>3. The drift is linear in r ($k - \theta r$).</b> This makes the model affine: the exponent of the bond price is linear in r, and A and B come from ordinary differential equations. With a non-linear drift the term structure equation has to be solved numerically.</p>
<p><b>4. The market price of risk is constant (or can be merged into the drift).</b> The risk-neutral dynamics is then also of Vasicek type, only with a different k. If the risk premium changes with time or with the level of the interest rate, the real and the risk-neutral parameters differ; for pricing the risk-neutral ones have to be calibrated to market prices.</p>
<p><b>5. The interest rate can also be negative.</b> Because of the normal distribution every level has a positive probability. Before 2014 this was a flaw, today it is rather an advantage; but at a very low level of interest rates the model gives too much probability to deeply negative rates.</p>
<p><b>6. In the Hull–White fitting φ(t) is deterministic.</b> The shift reproduces today's curve exactly, but it does not improve the shape of future curves: if we fit again tomorrow, we get a different φ. This is why the parameters of the fitted model have to be recalibrated every day.</p>
</div>
</section>

<section class="sec" id="c-dinamika">
<h2><span class="num">1</span>The dynamics and distribution of the interest rate</h2>
<p>The solution is the sum of three terms: the exponentially fading trace of the initial deviation, a deterministic path heading towards the long-run mean, and a normal noise whose standard deviation at first grows as $\sigma\sqrt{t}$ and then stops at the level $\sigma/\sqrt{2\theta}$. With the parameters of the homework (k = 0.4%, θ = 9%, σ = 1%) the long-run mean is 4.44%, and the stationary standard deviation is 2.36 percentage points.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Conditional expected value</span>$$m(t) = r_0e^{-\theta t} + \frac{k}{\theta}\big(1 - e^{-\theta t}\big)$$<p>It approaches the mean $k/\theta$ exponentially.</p></div>
  <div class="fcard"><span class="flabel">Conditional variance</span>$$v(t) = \frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta t}\big)$$<p>For small t $\approx \sigma^2t$ (Brownian motion), for large t $\sigma^2/(2\theta)$.</p></div>
  <div class="fcard"><span class="flabel">Probability of a negative interest rate</span>$$P^*\big(r(t) \lt 0\big) = \Phi\Big(-\frac{m(t)}{\sqrt{v(t)}}\Big)$$<p>It depends on the ratio of the mean and the standard deviation: with 4.44% / 2.36% about 3% in the long run.</p></div>
</div>
<div class="viz" id="viz-paths"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">2</span>Closed bond price and the shape of the yield curve</h2>
<p>Looking for the solution of the term structure equation (Chapter 1) in the form $p = e^{A(\tau) - B(\tau)r}$, where $\tau = T - t$, the terms linear in r and the constant terms vanish separately. We get two ordinary differential equations; both can be solved in closed form.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">B(τ)</span>$$B'(\tau) = 1 - \theta B, \quad B(0) = 0 \;\Rightarrow\; B(\tau) = \frac{1 - e^{-\theta\tau}}{\theta}$$<p>The “length of the effect” of the short rate: shorter than $\tau$, because the deviation reverts.</p></div>
  <div class="fcard"><span class="flabel">A(τ)</span>$$A(\tau) = \Big(\frac{k}{\theta} - \frac{\sigma^2}{2\theta^2}\Big)\big(B(\tau) - \tau\big) - \frac{\sigma^2B(\tau)^2}{4\theta}$$<p>The effect of heading towards the mean and of convexity (terms in σ²).</p></div>
  <div class="fcard"><span class="flabel">Yield and forward rate</span>$$y(0,T) = \frac{B(T)r_0 - A(T)}{T}, \qquad f(0,T) = m(T) - \frac{\sigma^2}{2}B(T)^2$$<p>The forward rate of the model is the expected short rate minus the convexity correction.</p></div>
  <div class="fcard"><span class="flabel">Long yield</span>$$y_\infty = \lim_{T\to\infty}y(0,T) = \frac{k}{\theta} - \frac{\sigma^2}{2\theta^2}$$<p>The shape of the curve depends on the relation of $r_0$ and $y_\infty$: rising, falling or humped.</p></div>
</div>
<details class="derive"><summary>Derivation: A(τ) and B(τ) from the term structure equation</summary>
<p><b>1. Substitution.</b> Written in τ, the PDE is $-F_\tau + (k - \theta r)F_r + \tfrac{1}{2}\sigma^2F_{rr} - rF = 0$. For $F = e^{A - Br}$ $F_r = -BF$, $F_{rr} = B^2F$, $F_\tau = (A' - B'r)F$. Dividing by F:</p>
$$-A' + B'r - (k - \theta r)B + \tfrac{1}{2}\sigma^2B^2 - r = 0$$
<p><b>2. The coefficient of r</b> is 0 for every r: $B' + \theta B - 1 = 0$, $B(0) = 0$ (because $p(T,T) = 1$). Solution: $B(\tau) = (1 - e^{-\theta\tau})/\theta$.</p>
<p><b>3. The constant term:</b> $A' = -kB + \tfrac{1}{2}\sigma^2B^2$, $A(0) = 0$. We integrate: $\int_0^\tau B = \frac{\tau - B}{\theta}$, and since $1 - e^{-2\theta\tau} = \theta B(2 - \theta B)$, $\int_0^\tau B^2 = \frac{\tau - B - \theta B^2/2}{\theta^2}$. So</p>
$$A(\tau) = -\frac{k}{\theta}(\tau - B) + \frac{\sigma^2}{2\theta^2}\Big(\tau - B - \frac{\theta B^2}{2}\Big) = \Big(\frac{k}{\theta} - \frac{\sigma^2}{2\theta^2}\Big)(B - \tau) - \frac{\sigma^2B^2}{4\theta}$$
<p><b>4. Check with the expected value.</b> $\int_0^Tr$ is normal (a linear function of the Gaussian process), its expected value is $\frac{k}{\theta}T + (r_0 - \frac{k}{\theta})B(T)$, and the lognormal formula gives the same exponent $A - Br_0$.</p>
</details>
<div class="viz" id="viz-yield"></div>
</section>

<section class="sec" id="c-fedezes">
<h2><span class="num">3</span>One-factor hedging</h2>
<p>In the model the price of every bond is a function of the short rate: $\frac{\partial p(t,T)}{\partial r} = -B(T - t)\,p(t,T)$. So we can put together a portfolio of two bonds whose value does not react to a small change in r. This is the interest rate counterpart of Black–Scholes delta hedging; the difference is that the “underlying” (the short rate) is not a traded asset, so we use another bond for hedging.</p>
<div class="deal" data-deal="hedge"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Hedge ratio</span>$$h = \frac{B(T_2)\,p(0,T_2)}{B(T_1)\,p(0,T_1)}$$<p>This many bonds with maturity $T_1$ have to be sold for each bond with maturity $T_2$ that was bought.</p></div>
  <div class="fcard"><span class="flabel">Market price of risk</span>$$\frac{\mu_p - r}{\sigma_p} = \lambda \quad \text{for every maturity}$$<p>Since the hedged portfolio is risk-free, it can only earn r: the excess return per unit of risk is the same for every bond.</p></div>
</div>
</section>

<section class="sec" id="c-hw">
<h2><span class="num">4</span>Fitting today's curve: Hull–White and the shifted model</h2>
<p>With three parameters ($k$, $\theta$, σ) and $r_0$ it is not possible to reproduce a forward curve consisting of 15 points. The solution is a deterministic shift: $r(t) = x(t) + \varphi(t)$, where x is a Vasicek process, and we choose $\varphi(t)$ so that the zero-coupon prices of the model agree with the market at every maturity. This is equivalent to the Hull–White model, in which the drift is time-dependent: $dr = (\vartheta(t) - \theta r)\,dt + \sigma\,dW$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The fitted shift</span>$$\varphi(t) = f^M(0,t) - f^x(0,t) = f^M(0,t) - m(t) + \frac{\sigma^2}{2}B(t)^2$$<p>$f^M$ is the forward curve of the market, $f^x$ is that of the Vasicek process. In the tree we calculate the same numerically, with Arrow–Debreu prices (Chapter 5).</p></div>
  <div class="fcard"><span class="flabel">What does the fitted model depend on?</span>$$r(t) - \mathbb{E}^*r(t) = \sigma\int_0^te^{-\theta(t-u)}\,dW(u)$$<p>The deviation of the interest rate from its expected value depends only on θ and σ; k and $r_0$ only shift the expected path, which φ restores. This is why the fitted prices are not sensitive to them.</p></div>
  <div class="fcard"><span class="flabel">The Hull–White drift</span>$$\vartheta(t) = \partial_tf^M(0,t) + \theta f^M(0,t) + \frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta t}\big)$$<p>The slope and the level of the market forward curve determine the drift.</p></div>
</div>
<div class="viz" id="viz-hw"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">5</span>How does an interest rate derivatives desk use the model?</h2>
<ol class="steps">
  <li><span class="who">Market data</span><b>Building the curve.</b> In the morning the discount curve and the forward curve are built from the quoted deposit, futures and swap rates (in the homework the given $f(0,t)$ replaces this).</li>
  <li><span class="who">Quant</span><b>Fixing θ.</b> The speed of mean reversion is often not calibrated daily but fixed from a historical estimate or by the convention of the desk (for example 1–5%), because swaption prices do not determine it in a stable way.</li>
  <li><span class="who">Quant</span><b>Calibrating σ.</b> The volatility is set so that the model reproduces the prices of the European swaptions quoted in the market that match the product to be priced (for example with the same final maturity, “coterminal”).</li>
  <li><span class="who">Pricing system</span><b>Fitting and pricing.</b> With the shift φ the model is fitted to today's curve, then the trinomial tree is built, and Bermudan or callable products are priced with backward induction.</li>
  <li><span class="who">Risk management</span><b>Sensitivities.</b> The curve is shifted basis point by basis point, the volatility is raised, and the portfolio is repriced: this gives the delta (DV01) and vega risk, which is hedged with swaps and swaptions.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The long-run mean is k.</b><p class="ok">✓ In the notation of the course the long-run mean is $k/\theta$; k is only the constant term of the drift. In the form $a(b - r)$ $a = \theta$, $b = k/\theta$.</p></div>
  <div class="bad"><b>✗ The standard deviation of the interest rate grows with the square root of the maturity, like that of Brownian motion.</b><p class="ok">✓ Only in the short run. Because of mean reversion the standard deviation stops at the level $\sigma/\sqrt{2\theta}$.</p></div>
  <div class="bad"><b>✗ The long yield equals the long-run mean.</b><p class="ok">✓ $y_\infty = k/\theta - \sigma^2/(2\theta^2)$: convexity pulls it lower. In the example 3.83% instead of 4.44%.</p></div>
  <div class="bad"><b>✗ The Vasicek model reproduces any yield curve of today.</b><p class="ok">✓ Only a monotone curve or one with a single hump, and even that not exactly; for an arbitrary curve a time-dependent shift (Hull–White) is needed.</p></div>
  <div class="bad"><b>✗ In the fitted model k and r₀ are important parameters.</b><p class="ok">✓ After fitting they do not influence prices: φ absorbs their effect. Only θ and σ matter (the sensitivity analysis of the homework shows this).</p></div>
  <div class="bad"><b>✗ Estimation under the real measure (from a time series) gives the pricing parameters.</b><p class="ok">✓ For pricing we need $P^*$ parameters; the two differ in the market price of risk. The volatility is the same, the drift is not.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>Solve the equation $dr = (k - \theta r)dt + \sigma dW$! What is the conditional distribution?</summary>
<div class="ans">$r(t) = r(s)e^{-\theta\Delta} + \frac{k}{\theta}(1 - e^{-\theta\Delta}) + \sigma\int_s^te^{-\theta(t-u)}dW$; normal, with expected value $r(s)e^{-\theta\Delta} + \frac{k}{\theta}(1 - e^{-\theta\Delta})$ and variance $\frac{\sigma^2}{2\theta}(1 - e^{-2\theta\Delta})$.</div></details>
<details><summary>What are the stationary distribution and the half-life?</summary>
<div class="ans">$N(k/\theta, \sigma^2/(2\theta))$; the half-life is $\ln 2/\theta$.</div></details>
<details><summary>Derive the Vasicek bond price!</summary>
<div class="ans">$p = e^{A - Br}$ a PDE-be: $B' = 1 - \theta B$, $A' = -kB + \frac{1}{2}\sigma^2B^2$; $B = (1 - e^{-\theta\tau})/\theta$, $A = (k/\theta - \sigma^2/(2\theta^2))(B - \tau) - \sigma^2B^2/(4\theta)$.</div></details>
<details><summary>What is the long-maturity yield in the Vasicek model, and what shapes can the curve have?</summary>
<div class="ans">$y_\infty = k/\theta - \sigma^2/(2\theta^2)$. If $r_0$ is well below it, rising; if well above it, falling; for an $r_0$ in between, humped.</div></details>
<details><summary>How do you hedge a 5-year zero-coupon bond with a 1-year one in the Vasicek model?</summary>
<div class="ans">$\partial p/\partial r = -Bp$, so $h = B(5)p(0,5)/(B(1)p(0,1))$ 1-year bonds have to be sold for each 5-year one.</div></details>
<details><summary>How do you fit the model to today's curve, and why does the price afterwards not depend on k and $r_0$?</summary>
<div class="ans">$r = x + \varphi$, $\varphi(t) = f^M(0,t) - f^x(0,t)$. The distribution of the fitted interest rate is a normal deviation, determined by θ and σ, around the expected path determined by the market curve; k and $r_0$ only shift the expected path of x, which φ compensates.</div></details>
<details><summary>What is the long-run probability of a negative interest rate with the parameters of the homework?</summary>
<div class="ans">$\Phi(-0.0444/0.0236) = \Phi(-1.89) \approx 3\%$.</div></details>
</div>
</section>
`;

  // ---------- 1. Pályák és eloszlás ----------
  function vizPaths(root) {
    const f = frame(root, 'Vasicek paths: mean reversion and the saturation of the standard deviation', 'On the left 30 simulated paths (with exact, normal steps), the conditional expected value (orange) and the band of ±2 standard deviations (pink). On the right the distribution of the interest rate at the chosen time t: the histogram of 3000 simulations and the exact normal density, with the probability of the negative range.');
    const sK = slider(f.ctr, { label: 'k (constant term)', min: 0, max: 0.01, step: 0.0005, value: D0.k, format: p2 }, upd);
    const sTh = slider(f.ctr, { label: 'θ (speed of mean reversion)', min: 0.01, max: 1, step: 0.01, value: D0.th, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ (volatility)', min: 0.002, max: 0.03, step: 0.001, value: D0.s, format: p1 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: -0.01, max: 0.12, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Time examined t (years)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    let seed = 11; actionButton(f, 'New paths', () => { seed++; upd(); });
    const [L, R] = twin(f);
    function upd() {
      const k = sK.value, th = sTh.value, s = sS.value, r0 = sR.value, T = sT.value, H = 30, dt = 1 / 12, g = rng(77 + seed * 31);
      const em = Math.exp(-th * dt), sd1 = V.sd(th, s, dt), cd = k / th * (1 - em);
      const paths = []; for (let m = 0; m < 30; m++) { let r = r0; const p = [[0, r]]; for (let i = 1; i <= H * 12; i++) { r = r * em + cd + sd1 * normal(g); if (i % 2 === 0) p.push([i * dt, r]); } paths.push(p); }
      const mline = [], up = [], dn = []; for (let t = 0; t <= H + 1e-9; t += 0.25) { const m = V.mean(k, th, r0, t), sd = V.sd(th, s, t); mline.push([t, m]); up.push([t, m + 2 * sd]); dn.push([t, m - 2 * sd]); }
      const allv = paths.flatMap(p => p.map(q => q[1])).concat(up.map(q => q[1]), dn.map(q => q[1])), lo = Math.min(...allv), hi = Math.max(...allv);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, H], label: 't (years)', format: n0, ticks: 6 }, y: { domain: [lo - 0.003, hi + 0.003], label: 'r(t)', format: p1 },
        legend: [{ label: 'paths', color: C1 }, { label: 'm(t)', color: C4 }, { label: '±2 standard deviations', color: C2 }, { label: 'k/θ', color: MUTED }],
        series: paths.map(p => ({ type: 'line', data: p, color: fade(C1, 40), width: 1, hover: false })).concat([{ type: 'hline', value: k / th, color: MUTED, dash: '3 4' }, { type: 'hline', value: 0, color: MUTED, width: 1, dash: '1 4' },
          { type: 'line', data: up, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: dn, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: mline, color: C4, width: 2.4 }, { type: 'vline', value: T, color: MUTED, dash: '2 4' }]),
        tooltip: p => `t = ${n1(p[0])}: ${p2(p[1])}` });
      const m = V.mean(k, th, r0, T), sd = V.sd(th, s, T), M = 3000, g2 = rng(900 + seed), xs = new Float64Array(M); for (let i = 0; i < M; i++) xs[i] = m + sd * normal(g2);
      const xlo = m - 4 * sd, xhi = m + 4 * sd, nb = 36, w = (xhi - xlo) / nb, cnt = new Array(nb).fill(0); xs.forEach(v => { const b = Math.floor((v - xlo) / w); if (b >= 0 && b < nb) cnt[b]++; });
      const pdf = []; for (let i = 0; i <= 120; i++) { const x = xlo + (xhi - xlo) * i / 120; pdf.push([x, normPdf((x - m) / sd) / sd]); }
      const ymax = Math.max(...pdf.map(q => q[1]), ...cnt.map(c => c / (M * w))) * 1.12;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [xlo, xhi], label: `r(${T})`, format: p1, ticks: 5 }, y: { domain: [0, ymax], label: 'density', format: n0 },
        legend: [{ label: 'simulation', color: C3 }, { label: 'N(m, v)', color: C1 }, { label: '0%', color: C2 }],
        series: cnt.map((c, i) => ({ type: 'segment', from: [xlo + (i + 0.5) * w, 0], to: [xlo + (i + 0.5) * w, c / (M * w)], color: fade(C3, 70), width: 6 })).concat([{ type: 'line', data: pdf, color: C1, width: 2.4 }, { type: 'vline', value: 0, color: C2, dash: '4 4' }]),
        tooltip: p => `r = ${p2(p[0])}` });
      const pneg = normCdf(-m / sd), stat = s / Math.sqrt(2 * th);
      f.out.innerHTML = `<span>k/θ = <b>${p2(k / th)}</b></span><span>m(${T}) = <b>${p2(m)}</b>, std. dev. <b>${p2(sd)}</b></span><span>P(r < 0) = <b>${p2(pneg)}</b></span><span>half-life <b>${n1(Math.LN2 / th)}</b> years</span>`;
      explain(f.calc, null, [
        ['The long-run mean and the stationary standard deviation:', String.raw`\frac{k}{\theta} = \frac{${F(k, 4)}}{${F(th, 2)}} = ${pTex(k / th, 2)}, \qquad \frac{\sigma}{\sqrt{2\theta}} = \frac{${F(s, 3)}}{\sqrt{${F(2 * th, 2)}}} = ${pTex(stat, 2)}`],
        [`The conditional expected value at t = ${T} years (${p0(Math.exp(-th * T))} of the deviation of r₀ = ${p2(r0)} has remained):`, String.raw`m(${T}) = ${F(r0, 4)}\cdot e^{-${F(th, 2)}\cdot ${T}} + ${F(k / th, 4)}\big(1 - e^{-${F(th, 2)}\cdot ${T}}\big) = ${pTex(m, 3)}`],
        ['The conditional standard deviation (the formula of the homework template, Δ = t):', String.raw`\sqrt{v(${T})} = \sqrt{\frac{${F(s, 3)}^2}{2\cdot ${F(th, 2)}}\big(1 - e^{-2\cdot ${F(th, 2)}\cdot ${T}}\big)} = ${pTex(sd, 3)} \quad (\sigma\sqrt{t} = ${pTex(s * Math.sqrt(T), 2)})`],
        ['The probability of a negative interest rate from the normal distribution:', String.raw`P^*\big(r(${T}) \lt 0\big) = \Phi\Big(-\frac{${F(m, 4)}}{${F(sd, 4)}}\Big) = \Phi(${F(-m / sd, 3)}) = ${pTex(pneg, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Hozamgörbe ----------
  function vizYield(root) {
    const f = frame(root, 'The Vasicek yield curve and interest rate sensitivity', 'On the left the yield curve y(0, T) (blue) and the forward curve f(0, T) (pink) of the model, up to 30 years, with the long yield (dashed). On the right the interest rate sensitivity: B(T) (green) compared with the maturity T (grey). Because of mean reversion long bonds are less sensitive to the short rate than their maturity would suggest.');
    const sK = slider(f.ctr, { label: 'k', min: 0, max: 0.01, step: 0.0005, value: D0.k, format: p2 }, upd);
    const sTh = slider(f.ctr, { label: 'θ', min: 0.01, max: 1, step: 0.01, value: D0.th, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.002, max: 0.03, step: 0.001, value: D0.s, format: p1 }, upd);
    const sR = slider(f.ctr, { label: 'r₀', min: -0.01, max: 0.12, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Maturity examined T', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const k = sK.value, th = sTh.value, s = sS.value, r0 = sR.value, T = sT.value;
      const ys = [], fs = []; for (let t = 0.1; t <= 30.001; t += 0.1) { ys.push([t, V.y(k, th, s, r0, t)]); fs.push([t, V.fwd(k, th, s, r0, t)]); }
      const yinf = k / th - s * s / (2 * th * th), all = ys.concat(fs).map(p => p[1]).concat([yinf, r0]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.15 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'maturity T (years)', format: n0, ticks: 6 }, y: { domain: [lo - pad, hi + pad], label: 'interest rate', format: p2 },
        legend: [{ label: 'y(0, T)', color: C1 }, { label: 'f(0, T)', color: C2 }, { label: 'y∞', color: MUTED }],
        series: [{ type: 'hline', value: yinf, color: MUTED, dash: '4 4' }, { type: 'line', data: fs, color: C2, width: 2, dash: '6 3' }, { type: 'line', data: ys, color: C1, width: 2.4 }, { type: 'points', data: [[T, V.y(k, th, s, r0, T)]], color: C4, r: 6 }],
        tooltip: p => `T = ${n1(p[0])}: ${p3(p[1])}` });
      const Bs = []; for (let t = 0; t <= 30.001; t += 0.25) Bs.push([t, V.B(th, t)]);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'maturity T (years)', format: n0, ticks: 6 }, y: { domain: [0, Math.min(30, Math.max(...Bs.map(p => p[1])) * 1.3 + 1)], label: '−∂ ln p / ∂r', format: n1 },
        legend: [{ label: 'B(T)', color: C3 }, { label: 'T (without mean reversion)', color: MUTED }, { label: '1/θ', color: C4 }],
        series: [{ type: 'line', data: [[0, 0], [30, 30]], color: MUTED, width: 1.2, dash: '4 4', hover: false }, { type: 'hline', value: 1 / th, color: C4, dash: '3 4' }, { type: 'line', data: Bs, color: C3, width: 2.4 }, { type: 'points', data: [[T, V.B(th, T)]], color: C4, r: 6 }],
        tooltip: p => `T = ${n1(p[0])}: ${n3(p[1])}` });
      const B = V.B(th, T), A = V.A(k, th, s, T), P = Math.exp(A - B * r0), y = -Math.log(P) / T;
      const yv = ys.map(p => p[1]), yEnd = yv[yv.length - 1], yMax = Math.max(...yv), yMin = Math.min(...yv), tol = 0.0002;
      const shape = yMax > Math.max(r0, yEnd) + tol ? 'humped' : yMin < Math.min(r0, yEnd) - tol ? 'trough-shaped (inverted hump)' : yEnd > r0 + tol ? 'rising (normal)' : yEnd < r0 - tol ? 'falling (inverse)' : 'nearly flat';
      const farNote = Math.abs(yEnd - yinf) > 0.005 ? `  The 30-year yield (${p2(yEnd)}) is still far from y∞: with a small θ the limit takes effect only at very long maturities, but in the end the curve heads there because of convexity.` : '';
      f.out.innerHTML = `<span>y∞ = <b>${p2(yinf)}</b></span><span>p(0, ${T}) = <b>${n4(P)}</b></span><span>y(0, ${T}) = <b>${p3(y)}</b></span><span>curve: <b>${shape}</b></span>`;
      explain(f.calc, null, [
        ['The interest rate sensitivity (the average “lifetime” of a deviation):', String.raw`B(${T}) = \frac{1 - e^{-${F(th, 2)}\cdot ${T}}}{${F(th, 2)}} = ${F(B, 4)} \quad (\text{ vs. } T = ${T})`],
        ['The term A: heading towards the mean, and convexity.', String.raw`A(${T}) = \Big(${F(k / th, 5)} - \frac{${F(s, 3)}^2}{2\cdot ${F(th, 2)}^2}\Big)(${F(B, 3)} - ${T}) - \frac{${F(s, 3)}^2\cdot ${F(B, 3)}^2}{4\cdot ${F(th, 2)}} = ${F(A, 5)}`],
        ['The bond price and the yield:', String.raw`p(0,${T}) = e^{${F(A, 5)} - ${F(B, 4)}\cdot ${F(r0, 4)}} = ${F(P, 5)}, \qquad y(0,${T}) = -\frac{\ln p}{${T}} = ${pTex(y, 3)}`],
        [`The long yield is below the long-run mean because of convexity. r₀ = ${p2(r0)}, y∞ = ${p2(yinf)}; on the section of 0–30 years the curve is ${shape}.${farNote}`, String.raw`y_\infty = \frac{k}{\theta} - \frac{\sigma^2}{2\theta^2} = ${pTex(k / th, 3)} - ${pTex(s * s / (2 * th * th), 3)} = ${pTex(yinf, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Hull–White-illesztés ----------
  function vizHW(root) {
    const f = frame(root, 'Fitting today\'s curve: the shift φ(t)', 'The market forward curve of the homework (blue steps) and the Vasicek process\'s own forward curve f^x(0, t) (pink). The difference of the two is the shift φ(t) (on the right, orange). The forward curve of the fitted model (dashed) is exactly that of the market. Change k or r₀: φ changes, but the fitted curve and the fluctuation of the interest rate do not.');
    const sK = slider(f.ctr, { label: 'k', min: 0, max: 0.01, step: 0.0005, value: D0.k, format: p2 }, upd);
    const sTh = slider(f.ctr, { label: 'θ', min: 0.01, max: 0.5, step: 0.01, value: D0.th, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'σ', min: 0.002, max: 0.03, step: 0.001, value: D0.s, format: p1 }, upd);
    const sR = slider(f.ctr, { label: 'r₀ (starting value of x)', min: 0, max: 0.1, step: 0.0025, value: D0.r, format: p2 }, upd);
    const sT = slider(f.ctr, { label: 'Time examined t', min: 0.25, max: 7.25, step: 0.5, value: 3.25, format: n2 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const k = sK.value, th = sTh.value, s = sS.value, r0 = sR.value, T = sT.value;
      const mk = [], fx = []; for (let t = 0; t <= 7.5 + 1e-9; t += 0.05) { mk.push([t, mktF(Math.min(t, 7.49))]); fx.push([t, V.fwd(k, th, s, r0, t)]); }
      const all = mk.concat(fx).map(p => p[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.2 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (years)', format: n0, ticks: 8 }, y: { domain: [lo - pad, hi + pad], label: 'forward rate', format: p2 },
        legend: [{ label: 'market f^M(0, t)', color: C1 }, { label: 'Vasicek f^x(0, t)', color: C2 }, { label: 'fitted: x + φ', color: C3 }],
        series: [{ type: 'line', data: fx, color: C2, width: 2.2 }, { type: 'line', data: mk, color: C1, width: 2.4 }, { type: 'line', data: mk, color: C3, width: 1.6, dash: '4 4', hover: false }, { type: 'vline', value: T, color: C4, dash: '3 4' }],
        tooltip: p => `t = ${n2(p[0])}: ${p2(p[1])}` });
      const ph = mk.map((p, i) => [p[0], p[1] - fx[i][1]]), plo = Math.min(...ph.map(p => p[1]), 0), phi = Math.max(...ph.map(p => p[1]), 0), pp = (phi - plo) * 0.2 + 0.001;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 't (years)', format: n0, ticks: 8 }, y: { domain: [plo - pp, phi + pp], label: 'φ(t) shift', format: p1 },
        legend: [{ label: 'φ(t) = f^M − f^x', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: ph, color: C4, width: 2.4 }, { type: 'points', data: [[T, mktF(T) - V.fwd(k, th, s, r0, T)]], color: C4, r: 6 }],
        tooltip: p => `t = ${n2(p[0])}: ${p3(p[1])}` });
      const m = V.mean(k, th, r0, T), B = V.B(th, T), fxT = m - s * s * B * B / 2, fmT = mktF(T), phT = fmT - fxT, pM = mktP(T), sdT = V.sd(th, s, T);
      f.out.innerHTML = `<span>f^M(0, ${n2(T)}) = <b>${p2(fmT)}</b></span><span>f^x(0, ${n2(T)}) = <b>${p3(fxT)}</b></span><span>φ(${n2(T)}) = <b>${p3(phT)}</b></span><span>std. dev. of r(${n2(T)}): <b>${p3(sdT)}</b> (independent of k, r₀)</span>`;
      explain(f.calc, null, [
        ['The expected value of the Vasicek process at t:', String.raw`m(${F(T, 2)}) = ${F(r0, 4)}e^{-${F(th, 2)}\cdot ${F(T, 2)}} + ${F(k / th, 4)}\big(1 - e^{-${F(th, 2)}\cdot ${F(T, 2)}}\big) = ${pTex(m, 3)}`],
        ['The process\'s own forward rate: the expected value minus the convexity correction.', String.raw`f^x(0,${F(T, 2)}) = m - \frac{\sigma^2}{2}B^2 = ${pTex(m, 3)} - \frac{${F(s, 3)}^2}{2}\cdot ${F(B, 3)}^2 = ${pTex(fxT, 3)}`],
        ['The shift: this much has to be added to the process so that the forward rate of the model is that of the market.', String.raw`\varphi(${F(T, 2)}) = f^M - f^x = ${pTex(fmT, 2)} - ${pTex(fxT, 3)} = ${pTex(phT, 3)}`],
        [`Check: in the fitted model \\(p(0,t) = e^{-\\int_0^t\\varphi}\\cdot p^x(0,t)\\) is exactly the discount factor of the market (${n4(pM)}). The fluctuation of the interest rate, \\(\\sqrt{v(t)}\\), depends only on θ and σ; this is why the fitted option prices do not change if you move k or r₀.`, String.raw`\sqrt{v(${F(T, 2)})} = \sqrt{\frac{\sigma^2}{2\theta}\big(1 - e^{-2\theta t}\big)} = ${pTex(sdT, 3)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['kamat/vasicek'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        k: ['k', 'The constant term of the drift; k/θ is the long-run mean.'], th: ['θ', 'Speed of mean reversion; the half-life is ln 2/θ.'], sig: ['σ', 'The volatility of the short rate (absolute, in interest rate points).'], r: ['r(t)', 'Short rate.'], W: ['W*', 'A Wiener process under the measure P*.'],
        B: ['B(τ)', '(1 − e^{−θτ})/θ: the sensitivity of the log bond price to the short rate.'], A: ['A(τ)', 'The constant term of the exponent of the bond price.'], p: ['p(t, T)', 'The price of a zero-coupon bond.'], tau: ['τ', 'Remaining time to maturity: T − t.'],
        m: ['m(t)', 'The conditional expected value of the short rate.'], v: ['v(t)', 'The conditional variance of the short rate.'], yinf: ['y∞', 'Long-maturity yield: k/θ − σ²/(2θ²).'], f: ['f(0, T)', 'Forward rate.'], fM: ['f^M', 'The forward curve of the market.'], fx: ['f^x', 'The Vasicek process\'s own forward curve.'],
        phi: ['φ(t)', 'A deterministic shift that fits the model to today\'s curve.'], vth: ['ϑ(t)', 'The time-dependent drift of the Hull–White model.'], x: ['x(t)', 'The Vasicek process without the shift.'], h: ['h', 'Hedge ratio.'], lam: ['λ', 'The market price of risk.'], Phi: ['Φ', 'Standard normal distribution function.'],
        E: ['𝔼', 'Expected value.'], Pst: ['P*', 'Risk-neutral measure.'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])k(?![A-Za-z_])`, 'k'], [String.raw`\\theta(?![A-Za-z_])`, 'th'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`(?<![A-Za-z\\{_])r(?:\((?:t|s|0)\)|_0)`, 'r'], [String.raw`W\^\{?\*\}?`, 'W'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:\\tau|T|T_[12]|t)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])A\((?:\\tau|T)\)`, 'A'], [String.raw`(?<![A-Za-z\\{_])p\((?:t|0),\s*(?:T|t|T_[12])\)`, 'p'], [String.raw`\\tau(?![A-Za-z_])`, 'tau'],
        [String.raw`(?<![A-Za-z\\{_])m\(t\)`, 'm'], [String.raw`(?<![A-Za-z\\{_])v\(t\)`, 'v'], [String.raw`y_\\infty`, 'yinf'], [String.raw`f\^M(?:\(0,t\))?`, 'fM'], [String.raw`f\^x(?:\(0,t\))?`, 'fx'], [String.raw`\\varphi(?:\(t\))?`, 'phi'], [String.raw`\\vartheta(?:\(t\))?`, 'vth'],
        [String.raw`(?<![A-Za-z\\{_])x\(t\)`, 'x'], [String.raw`\\lambda(?![A-Za-z_])`, 'lam'], [String.raw`\\Phi(?![A-Za-z_])`, 'Phi'], [String.raw`\\mathbb\{E\}(?:\^\{?\*\}?)?`, 'E'], [String.raw`P\^\{?\*\}?`, 'Pst'],
      ],
      terms: [
        ['mean revers', 'Mean reversion', 'The drift points towards the long-run mean, in proportion to the deviation.'], ['reversion', 'Mean reversion', 'The exponential disappearance of a deviation, with speed θ.'], ['half-life', 'Half-life', 'ln 2/θ: the time in which the expected deviation halves.'],
        ['Ornstein–Uhlenbeck', 'Ornstein–Uhlenbeck process', 'dX = −θX dt + σ dW: a Brownian motion tied to a spring.'], ['stationary', 'Stationary distribution', 'The long-run distribution: N(k/θ, σ²/(2θ)).'], ['affin', 'Affine model', 'The log bond price is a linear function of the short rate.'],
        ['Hull–White', 'Hull–White model', 'A Vasicek model with a time-dependent drift that reproduces today\'s curve exactly.'], ['market price of risk', 'Market price of risk', 'Excess return per unit of risk; the same for every bond.'], ['convexity', 'Convexity', 'A correction that follows from Jensen\'s inequality: volatility reduces yields.'],
        ['one-factor', 'One-factor model', 'Every interest rate depends on a single random source, so they are perfectly correlated.'], ['coterminal', 'Coterminal swaption', 'Swaptions with the same final maturity; the usual instruments for calibrating a Bermudan swaption.'], ['Arrow–Debreu', 'Arrow–Debreu price', 'The price of an elementary security paying 1 in a given state.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizPaths(c.querySelector('#viz-paths')); vizYield(c.querySelector('#viz-yield')); vizHW(c.querySelector('#viz-hw'));
      wireJumps(c);
    },
  };
})();
