/* English version of js/topics/pfm-girszanov.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normPdf, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s;
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }
  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  function bs(S, K, sig, r, tau) {
    if (tau <= 1e-12) return { call: Math.max(S - K, 0), D: S > K ? 1 : 0, G: 0, Th: 0, d1: S > K ? Infinity : -Infinity, d2: S > K ? Infinity : -Infinity };
    const sq = sig * Math.sqrt(tau), d1 = (Math.log(S / K) + (r + sig * sig / 2) * tau) / sq, d2 = d1 - sq, disc = Math.exp(-r * tau);
    return { call: S * normCdf(d1) - K * disc * normCdf(d2), D: normCdf(d1), G: normPdf(d1) / (S * sq), Th: -S * normPdf(d1) * sig / (2 * Math.sqrt(tau)) - r * K * disc * normCdf(d2), d1, d2 };
  }
  const lnPdf = (s, m, v) => (s <= 0 ? 0 : Math.exp(-((Math.log(s) - m) ** 2) / (2 * v)) / (s * Math.sqrt(2 * Math.PI * v)));

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    dhedge: { w: 900, h: 300, aria: 'Delta hedging: replicating the option sold with shares and a loan',
      nodes: { U: party(125, 70, 'Client', 'buys a call option', 'cp', 190), D: party(450, 70, 'Market maker (seller of the option)', 'replicates', 'me', 240), B: party(785, 70, 'Bank', 'r = 5% (continuous)', 'bank', 180), R: party(450, 235, 'Stock market', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'U', to: 'D', label: 'premium 10.45', color: 'c1', lane: -1 }, { from: 'D', to: 'U', label: 'T-ben (S(T) − 100)⁺', color: 'c3', lane: -1 },
        { from: 'B', to: 'D', label: 'loan 53.23', color: 'c1', lane: -1 }, { from: 'D', to: 'B', label: 'loan + interest at T', color: 'c4', lane: -1 },
        { from: 'D', to: 'R', label: 'Δ = 0.6368 shares: −63.68', color: 'c2' }],
      caption: 'The market maker sells the call option (K = 100, T = 1 year, σ = 20%) for 10.45, the Black–Scholes price. The market maker does not keep the risk: it buys Δ = Φ(d₊) = 0.6368 shares for 63.68 and covers the difference (53.23) from a loan. This is the initial value of the replicating portfolio, exactly the price of the option. Later, as the price of the share changes, it continuously recalculates Δ and rebalances; the money comes from or goes to the bank account (self-financing). At expiry the value of the portfolio is (in theory) exactly the payoff.' },
    hedgecf: { type: 'cf', n: 2, w: 820, rowH: 104, left: 250, right: 120, ticks: ['t = 0 (S = 100)', 't = ½ (S = 108)', 'T = 1 (S = 112)'],
      rows: [{ name: 'Call sold', sub: 'K = 100, σ = 20%', flows: [{ t: 0, v: 10.45, text: '+10.45 premium' }, { t: 2, v: -12, text: '−12.00 payoff' }] },
        { name: 'Share (delta)', sub: 'Δ: 0.6368 → 0.7857', flows: [{ t: 0, v: -63.68, text: '−63.68 (0.6368 shares)' }, { t: 1, v: -16.08, text: '−16.08 (+0.1489 shares)' }, { t: 2, v: 88, text: '+88.00 (sale)' }] },
        { name: 'Bank', sub: 'loan, 5% continuous interest', flows: [{ t: 0, v: 53.23, text: '+53.23' }, { t: 1, v: 16.08, text: '+16.08' }, { t: 2, v: -72.45, text: '−72.45 (principal + interest)' }] },
        { name: 'Balance', sub: 'self-financing: 0 on the way', flows: [{ t: 2, v: 3.55, text: '+3.55 hedging result', color: 'c4' }] }],
      caption: 'The same hedge on a single price path, rebalanced only once (at t = ½). At every time the cash flows add up to 0 (self-financing), except at expiry. The remaining +3.55 is the error of discrete hedging: on this path the actual fluctuation (about 8.5% per year from the log returns) was much smaller than the 20% used in pricing, so the seller of the option gained. With frequent rebalancing, and if the actual volatility equals σ, this remainder tends to 0; see the hedging simulation below.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 7</p>
  <h1>Girsanov's theorem and the Black–Scholes market</h1>
  <p class="hero-lead">If we reweight the probabilities of a Wiener process with a suitable exponential density, the process becomes a Wiener process with drift: this is Girsanov's theorem. In the Black–Scholes market we use this change of measure to remove the expected return μ of the share, and we get a risk-neutral measure under which the discounted share price is a martingale. The martingale representation theorem then gives a replicating strategy for every claim, so the price is the expected value of the discounted payoff under this measure. At the end of the chapter we generalise to several shares and look at when the market is complete.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\frac{dQ}{dP} = e^{-\theta w(T) - \frac{1}{2}\theta^2 T}, \ \ \theta = \frac{\mu - r}{\sigma}} \quad\Longrightarrow\quad \htmlClass{c-prem}{C_0 = \mathbb{E}^Q\big[e^{-rT}f(S(T))\big]}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>change of measure with the market price of risk</span><span><i class="c-prem-bg"></i>risk-neutral pricing</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-gir"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 30 56, 40 12, 55 12 C 70 12, 80 56, 100 56" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M20 56 C 45 56, 55 12, 70 12 C 85 12, 95 56, 115 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>1. Girsanov</b><span>reweighting = shifting</span></a></li>
    <li><a href="#c-piac"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L20 44 L32 47 L44 36 L56 38 L68 28 L80 30 L92 20 L104 22 L114 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 50 L114 30" stroke="currentColor" stroke-width="2" opacity=".5" stroke-dasharray="4 4"/></svg><b>2. BS market</b><span>r instead of μ</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="22" width="30" height="30" rx="5" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/><rect x="78" y="22" width="30" height="30" rx="5" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M46 37 H74" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M68 31 L75 37 L68 43" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Replication</b><span>martingale representation</span></a></li>
    <li><a href="#c-pde"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 50 54, 70 40, 110 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 H60 L110 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 4"/></svg><b>4. BS equation</b><span>Θ + ½σ²S²Γ + rSΔ = rV</span></a></li>
    <li><a href="#c-tobb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 52 L60 12" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M20 52 L100 40" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M20 52 L84 22" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="4 4"/></svg><b>5. Several shares</b><span>σθ = μ − r𝟏</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-gir">Girsanov's theorem</a><a href="#c-piac">The BS market</a><a href="#c-arazas">Pricing, replication</a><a href="#c-pde">BS equation</a><a href="#c-tobb">Several shares</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. Prerequisites: the Wiener process and the Itô formula are in <a href="#/pfm/wiener">Chapter 6</a>, the discrete-time martingale measure and replication in <a href="#/pfm/martingal">Chapter 2</a>; the practical side of the formula and the Greeks are in the <a href="#/bnp/bsm">Black–Scholes–Merton chapter</a> of Introduction to Numerical Finance.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Probability measure</b><i>P, Q</i><p>A rule that assigns a probability to every event. There can be several measures on the same set of outcomes: P is the “real” (physical, historical) one, Q is an invented measure used for pricing.</p></div>
  <div><b>Equivalent measure</b><i>same impossible events</i><p>P and Q are equivalent if exactly the same events are impossible under both: $P(A) = 0 \iff Q(A) = 0$. The same things are then “possible”, only with different probabilities. This is why the concept of arbitrage does not depend on which measure we use.</p></div>
  <div><b>Radon–Nikodym derivative</b><i>density, $dQ/dP$</i><p>The non-negative random variable Z with which $Q(A) = \mathbb{E}^P[Z\,\mathbf{1}_A]$, and in general $\mathbb{E}^Q[X] = \mathbb{E}^P[ZX]$. It assigns a weight to every outcome: how much more probable it is under Q than under P. $\mathbb{E}^P Z = 1$.</p></div>
  <div><b>Density process</b><i>L(t)</i><p>$L(t) = \mathbb{E}^P\big(dQ/dP \mid \mathcal{F}_t\big)$: the density on the basis of the information seen up to t. A non-negative P-martingale, $L(0) = 1$, and on $\mathcal{F}_t$ it is exactly $dQ/dP$.</p></div>
  <div><b>Stochastic exponential</b><i>Doléans-Dade exponential, $\mathcal{E}(X)$</i><p>The solution of the equation $dY = Y\,dX$, $Y(0) = 1$: for a continuous X $\mathcal{E}(X)(t) = e^{X(t) - \frac{1}{2}[X](t)}$. The term $-\tfrac{1}{2}[X]$ is the Itô correction; if X is a local martingale, so is $\mathcal{E}(X)$.</p></div>
  <div><b>Market price of risk</b><i>MPR, θ</i><p>The excess return of the share per unit of risk: $\theta = (\mu - r)/\sigma$. This is the continuous-time counterpart of the Sharpe ratio, and it is exactly the amount by which the Wiener process has to be shifted in the change of measure.</p></div>
  <div><b>Risk-neutral measure</b><i>Q</i><p>A measure equivalent to P under which the discounted price of every traded asset is a (local) martingale, that is, the expected return of every asset is r. Also called the equivalent martingale measure.</p></div>
  <div><b>Numéraire</b><i>unit of account, N(t)</i><p>A self-financing portfolio with a strictly positive price, in whose units we measure the other prices ($V/N$). The “discounting” used so far was measurement in units of the bank account, $B(t) = e^{rt}$.</p></div>
  <div><b>Self-financing strategy</b><i>no money in or out</i><p>$dV = \beta\,dB + \gamma\,dS$: the value changes only because of the change in prices, we do not put money in from outside or take it out. The continuous counterpart of the discrete-time definition.</p></div>
  <div><b>Admissible strategy</b><i>bounded loss</i><p>A self-financing strategy whose loss is bounded (it can be bounded from below by an integrable variable). This rules out “doubling” strategies, which would give arbitrage in continuous time.</p></div>
  <div><b>Martingale representation</b><i>everything from dw</i><p>In the filtration of the Wiener process every square-integrable martingale has the form $M(t) = M(0) + \int_0^t b(s)\,dw(s)$. In financial terms: every payoff can be produced by trading in the share.</p></div>
  <div><b>Complete market</b><i>everything can be replicated</i><p>A market in which every (integrable) claim can be replicated with a self-financing strategy. The price is then unique. By the second fundamental theorem this is equivalent to the uniqueness of the martingale measure.</p></div>
  <div><b>Delta</b><i>Δ = ∂V/∂S</i><p>The sensitivity of the price of the option to the share price; the replicating portfolio holds this many shares. For a call in the Black–Scholes model $\Delta = \Phi(d_+)$.</p></div>
</div>

<h3>A little history</h3>
<p>The idea of the change of measure comes from the work of Robert Cameron and William Martin in 1944: they showed that shifting the Wiener measure by a deterministic function gives an equivalent measure, and they gave the density. In 1960 Igor Girsanov generalised this to a random (adapted) shift; the exponential form of the density was made into a general theory by Catherine Doléans-Dade in 1970, and a convenient sufficient condition for the martingale property was given by Alexander Novikov in 1972. The financial application came later: in 1973 Black and Scholes still worked with a partial differential equation, and in the same year Merton gave an argument for continuous hedging. Michael Harrison and David Kreps (1979), and then Harrison and Stanley Pliska (1981), recognised that the price is the expected value of the discounted payoff under an equivalent martingale measure, and that the completeness of the market is a question of martingale representation. The general theory of the change of numéraire was worked out by Hélyette Geman, Nicole El Karoui and Jean-Charles Rochet in 1995.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Reweighting = drift</strong><p>If we give a smaller weight to the paths going up and a larger one to those going down, the process drifts down on average, while the paths and their fluctuation remain unchanged. By Girsanov's theorem the exponential density gives exactly a constant drift.</p></div>
  <div class="tile t2"><strong>Volatility does not change</strong><p>With a change of measure the drift can be set at will, but the diffusion coefficient (the quadratic variation) cannot: it can be observed on each path. This is why the price depends on σ and does not depend on μ.</p></div>
  <div class="tile t3"><strong>Price = cost of replication</strong><p>The risk-neutral expected value is the price not because investors are risk-neutral, but because the claim can be produced from the share and the bond, and the cost of producing it is exactly this much.</p></div>
</div>

<details class="derive"><summary>Derivation: why does the exponential density give a constant drift? (Girsanov's theorem for a constant θ)</summary>
<p><b>1. The density.</b> Let $Z = \frac{dQ}{dP} = e^{-\theta w(T) - \frac{1}{2}\theta^2T}$. Since $w(T) \sim \mathcal{N}(0, T)$ and $\mathbb{E}e^{aX} = e^{a^2T/2}$ for such an X, $\mathbb{E}^P Z = e^{\theta^2T/2 - \theta^2T/2} = 1$: Q is a probability measure. Z is positive, so Q is equivalent to P.</p>
<p><b>2. The moment generating function under Q.</b> For any u</p>
$$\mathbb{E}^Q e^{u\,w(T)} = \mathbb{E}^P\big[Z\,e^{u\,w(T)}\big] = \mathbb{E}^P e^{(u - \theta)w(T)}\,e^{-\frac{1}{2}\theta^2T} = e^{\frac{1}{2}(u - \theta)^2T - \frac{1}{2}\theta^2T} = e^{\frac{1}{2}u^2T - u\theta T}$$
<p>This is the moment generating function of the distribution $\mathcal{N}(-\theta T, T)$. So under Q the expected value of $w(T)$ is $-\theta T$, and its variance is still T: $\tilde{w}(T) = w(T) + \theta T$ has expected value 0 and variance T, like a Wiener process at time T.</p>
<p><b>3. The whole process.</b> Carrying out the same calculation for the increments, with the conditional moment generating function, we get that under Q the increments of $\tilde{w}(t) = w(t) + \theta t$ are independent and have the distribution $\mathcal{N}(0, t - s)$: $\tilde{w}$ is a Q-Wiener process. In another way: $\tilde{w}$ is a continuous Q-martingale, its quadratic variation is t (this does not depend on the measure), and by Lévy's theorem it is a Wiener process.</p>
<p><b>4. Sign.</b> In the first formulation of the notes $w + \int a\,ds$ appears with $Z = e^{\int a\,dw - \frac{1}{2}\int a^2}$; by the calculation above the Q-Wiener process for this density is $w - \int a\,ds$ (this is also what the consequence of the general Girsanov theorem in the notes gives: $w - \int Y\,ds$ with $L = \mathcal{E}(\int Y\,dw)$). In the Black–Scholes application the right density is therefore $\frac{dQ}{dP} = e^{-\theta w(T) - \frac{1}{2}\theta^2T}$, with which $w^\mu(t) = w(t) + \theta t$ is the Q-Wiener process.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The bond grows deterministically at a constant interest rate r: $dB = rB\,dt$.</b> This is the risk-free numéraire. With a stochastic interest rate (interest rate models) B is random too, and the change of measure is more complicated, but the principle is the same.</p>
<p><b>2. The share price is a geometric Brownian motion with constant μ and σ.</b> This gives the lognormal distribution and the closed formula. With time-dependent, deterministic μ(t), σ(t) the formulas work unchanged with integrals; with a random σ the market is no longer complete.</p>
<p><b>3. Continuous trading without costs, in any (fractional) quantity, short as well.</b> Replication needs continuous rebalancing. With discrete trading a hedging error remains, and with transaction costs continuous hedging would have an infinite cost.</p>
<p><b>4. The filtration is generated by the Wiener process (and completed).</b> This is needed for the martingale representation, that is, for completeness. If there is also information in the market that does not come from the share price (for example a second source of noise), the market is not complete.</p>
<p><b>5. The density is a true martingale (Novikov condition: $\mathbb{E}e^{\frac{1}{2}\int_0^T\theta^2\,dt} \lt \infty$).</b> Only then does $\mathcal{E}(-\int\theta\,dw)(T)$ give a probability measure. For a constant θ it holds automatically.</p>
<p><b>6. We allow only admissible strategies.</b> In continuous time self-financing in itself does not rule out arbitrage (doubling strategy); a lower bound on the loss is needed for the discounted value to be a supermartingale.</p>
<p><b>7. The claim is square-integrable under the martingale measure.</b> Then the replicating strategy exists, and the price is finite. The European call and put are like this.</p>
</div>
</section>

<section class="sec" id="c-gir">
<h2><span class="num">1</span>Girsanov's theorem</h2>
<p>The distribution of a Wiener process with drift, $X(t) = w(t) + \int_0^t a(s)\,ds$ (on the space of continuous functions), is absolutely continuous with respect to the Wiener measure if the drift is “not too large”; the density is then explicit. We can think the other way round too: under a suitably chosen other measure a Wiener process will have a drift. The diffusion coefficient, on the other hand, cannot be changed: the distributions of processes with different σ are singular (they are concentrated on disjoint sets), since σ can be read off the quadratic variation even from a single path.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">Girsanov's theorem</span>$$Z(t) = \exp\Big(-\int_0^t\theta(s)\,dw(s) - \frac{1}{2}\int_0^t\theta^2(s)\,ds\Big) \ \text{ a P-martingale} \ \Longrightarrow\ \tilde{w}(t) = w(t) + \int_0^t\theta(s)\,ds \ \text{ a Q-Wiener process, } dQ = Z(T)\,dP$$<p>Here θ is adapted and $\int_0^T\theta^2\,dt \lt \infty$ with probability 1. $Z = \mathcal{E}\big(-\int\theta\,dw\big)$ is the stochastic exponential; $Z(0) = 1$, so because of the martingale property $\mathbb{E}^PZ(T) = 1$.</p></div>
  <div class="fcard"><span class="flabel">Novikov condition</span>$$\mathbb{E}\,e^{\frac{1}{2}\int_0^T\theta^2(s)\,ds} \lt \infty$$<p>It is sufficient for $\mathcal{E}$ to be a true (not only local) martingale. The $\tfrac{1}{2}$ is sharp. The Kazamaki condition ($\sup_t\mathbb{E}e^{\frac{1}{2}X(t)} \lt \infty$) is weaker but harder to check.</p></div>
  <div class="fcard"><span class="flabel">Density process and martingales</span>$$M \text{ a Q-martingale} \iff L\cdot M \text{ a P-martingale}$$<p>Where $L(t) = \mathbb{E}^P(dQ/dP \mid \mathcal{F}_t)$. This gives the change of measure for conditional expectations: $\mathbb{E}^Q(X \mid \mathcal{F}_s) = \mathbb{E}^P(L(t)X \mid \mathcal{F}_s)/L(s)$.</p></div>
  <div class="fcard"><span class="flabel">General Girsanov theorem</span>$$M(t) - \int_0^t\frac{d[L, M](s)}{L(s-)} \ \text{ a local Q-martingale}$$<p>If M is a continuous local P-martingale. Under Q a P-martingale differs from a martingale by a term of bounded variation: it remains a semimartingale.</p></div>
</div>
<p><b>Why is this important in finance?</b> The drift of the share price is μ, but for pricing we need a measure under which the discounted price is a martingale, that is, the drift is r. By Girsanov this means a Wiener process shifted by θ. Since the change of measure changes only the drift and not the volatility, the same σ applies in the risk-neutral world too.</p>
<div class="viz" id="viz-gir"></div>
</section>

<section class="sec" id="c-piac">
<h2><span class="num">2</span>The Black–Scholes market in continuous time</h2>
<p>There are two assets: the bank account (bond) and the share,</p>
$$dB(t) = rB(t)\,dt, \quad B(t) = B_0e^{rt}, \qquad dS(t) = S(t)\big[\mu\,dt + \sigma\,dw(t)\big], \quad S(t) = S_0e^{(\mu - \sigma^2/2)t + \sigma w(t)}$$
<p>The discounted share price is $\tilde{S}(t) = e^{-rt}S(t)$ (with the normalisation $B_0 = 1$). By the product rule ($e^{-rt}$ is of bounded variation, there is no covariation term):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Discounted price under P</span>$$d\tilde{S} = -re^{-rt}S\,dt + e^{-rt}dS = \tilde{S}\big[(\mu - r)\,dt + \sigma\,dw\big]$$<p>Under P there is a drift: $\mu - r$, the risk premium. It is not a martingale.</p></div>
  <div class="fcard"><span class="flabel">Change of measure</span>$$\theta = \frac{\mu - r}{\sigma}, \qquad w^\mu(t) = w(t) + \theta t$$<p>By Girsanov $w^\mu$ is a Wiener process under the measure $dQ^\mu = e^{-\theta w(T) - \frac{1}{2}\theta^2T}dP$.</p></div>
  <div class="fcard"><span class="flabel">Discounted price under Q</span>$$d\tilde{S} = \sigma\tilde{S}\,dw^\mu, \qquad \tilde{S}(t) = S_0e^{\sigma w^\mu(t) - \frac{\sigma^2}{2}t}$$<p>Without drift: a Q-martingale (in fact a true martingale, because it is an exponential martingale). Q is the martingale measure.</p></div>
  <div class="fcard"><span class="flabel">The share under Q</span>$$dS = S\big[r\,dt + \sigma\,dw^\mu\big]$$<p>The “risk-neutral” dynamics: μ is replaced by r, σ stays. We call this the risk-neutral equation.</p></div>
</div>
<h3>Self-financing strategies</h3>
<p>A strategy $\pi = (\beta, \gamma)$ is a pair of adapted processes: β bonds and γ shares, with value $V(t) = \beta(t)B(t) + \gamma(t)S(t)$. It is self-financing if $dV = \beta\,dB + \gamma\,dS$ (provided that $\int|\beta|\,dt \lt \infty$, $\int\gamma^2\,dt \lt \infty$). By the product rule this means that $B\,d\beta + S\,d\gamma + d[\beta, B] + d[\gamma, S] = 0$: rebalancing neither brings in nor takes out money (the covariation equation of self-financing). Substituting:</p>
$$dV = rV\,dt + \gamma S\sigma\,dw^\mu, \qquad d\tilde{V} = \gamma\tilde{S}\sigma\,dw^\mu = \gamma\,d\tilde{S}$$
<p>μ has disappeared from the dt term: it has moved into the martingale measure. Under Q the discounted value is a Wiener integral, so a local martingale. This is a special case of the unit invariance lemma: self-financing also holds if we measure every price in another numéraire (here in B).</p>
<div class="viz" id="viz-mpr"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">3</span>Admissible strategies, pricing, replication</h2>
<p><b>Why is admissibility needed?</b> In roulette, doubling the stake surely wins, but it needs unlimited capital and has no upper limit in time; this is why it does not work on a discrete, finite horizon. In continuous time, however, the bets can be placed ever more densely, and a self-financing strategy can be constructed that, starting from 0, surely reaches a positive level within a finite time: arbitrage, but on the way an arbitrarily large loss can accumulate. We rule this out by requiring that the value of the strategy be bounded from below: $V_\pi(t) \ge -\mathbb{E}^Q(Z \mid \mathcal{F}_t)$ with an integrable $Z \ge 0$ ($\pi \in SF(Z)$). The discounted value is then a Q-supermartingale (local martingale + lower bound + Fatou's lemma), and there can be no arbitrage: this is the continuous-time counterpart of the first fundamental theorem.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">The price of the European claim</span>$$C(T, f_T) = \mathbb{E}^Q\big[e^{-rT}f_T\big], \qquad V(t) = \mathbb{E}^Q\big[e^{-r(T-t)}f_T \mid \mathcal{F}_t\big]$$<p>The price is the smallest initial capital with which the payoff can be reached by an admissible strategy. The “≥” direction comes from the supermartingale property, the “≤” direction from a concrete hedge (sufficiency lemma).</p></div>
</div>
<details class="derive"><summary>Derivation: the replicating strategy from the martingale representation theorem (sufficiency lemma)</summary>
<p><b>1. The martingale.</b> Let $N(t) = \mathbb{E}^Q\big(e^{-rT}f_T \mid \mathcal{F}_t\big)$. This is a Q-martingale, and the filtration is generated by $w^\mu$, so by the martingale representation theorem there is an adapted b, $\mathbb{E}^Q\int_0^Tb^2\,ds \lt \infty$, such that</p>
$$N(t) = N(0) + \int_0^t b(s)\,dw^\mu(s)$$
<p><b>2. The strategy.</b> Let us choose $\gamma(t) = \dfrac{b(t)B(t)}{\sigma S(t)}$ shares and $\beta(t) = N(t) - \dfrac{b(t)}{\sigma}$ bonds (B₀ = 1). The value is $V = \beta B + \gamma S = N B - \frac{b}{\sigma}B + \frac{b}{\sigma}B = N(t)B(t)$, that is, $\tilde{V} = N$.</p>
<p><b>3. Self-financing.</b> $dV = N\,dB + B\,dN = N\,dB + Bb\,dw^\mu$. Let us write $N = \beta + b/\sigma$: $dV = \beta\,dB + \frac{b}{\sigma}rB\,dt + Bb\,dw^\mu = \beta\,dB + \frac{bB}{\sigma}(r\,dt + \sigma\,dw^\mu) = \beta\,dB + \gamma\,dS$, because $dS/S = r\,dt + \sigma\,dw^\mu$.</p>
<p><b>4. Final value and initial capital.</b> $V(T) = N(T)B(T) = e^{-rT}f_T\cdot e^{rT} = f_T$: the strategy replicates. The initial capital is $V(0) = N(0) = \mathbb{E}^Q[e^{-rT}f_T]$. Since $N \ge 0$ (for a non-negative payoff), the strategy is in $SF(0)$, so it is admissible. This and the supermartingale argument together show that the price is exactly $\mathbb{E}^Q[e^{-rT}f_T]$.</p>
</details>
<div class="fgrid">
  <div class="fcard"><span class="flabel">General pricing formula</span>$$C_t(X) = N(t)\,\mathbb{E}^{N}\Big[\frac{X}{N(T)}\,\Big|\,\mathcal{F}_t\Big]$$<p>With any numéraire pair $(N, P^N)$ in which every price measured in N is a martingale. In a complete market the result does not depend on the choice of the numéraire. $N = B$ is the risk-neutral one, $N = S$ is the “share measure” (the $p'$ of the CRR chapter).</p></div>
  <div class="fcard"><span class="flabel">Switching between measures</span>$$\frac{dP^M}{dP^N}\Big|_{\mathcal{F}_t} = \frac{M(t)/M(0)}{N(t)/N(0)}$$<p>The density of two numéraire pairs comes from the ratio of the numéraires. For example, for the share measure $dQ^S/dQ = \tilde{S}(T)/S_0$.</p></div>
  <div class="fcard"><span class="flabel">Second fundamental theorem (continuous time)</span>$$\text{complete} \iff Q \text{ is unique} \iff \text{martingale representation}$$<p>The BS market is complete, because in the Wiener filtration every martingale can be represented. If the filtration is larger (for example stochastic volatility with a second Wiener process), there are several martingale measures, and the market is not complete.</p></div>
</div>
<h3>How does a market maker hedge in practice?</h3>
<div class="deal" data-deal="dhedge"></div>
<div class="deal" data-deal="hedgecf"></div>
<ol class="steps">
  <li><span class="who">Market maker, when the deal is concluded</span><b>Price.</b> From the spot price, the interest rate, the term and the implied volatility quoted in the market, the market maker calculates the price: $C = \mathbb{E}^Q[e^{-rT}(S(T) - K)^+]$, with the BS formula.</li>
  <li><span class="who">Market maker</span><b>Initial hedge.</b> The market maker buys $\Delta = \partial C/\partial S$ shares ($\Phi(d_+)$ for a call) and finances the difference from the bank account. The value of the portfolio is the price of the option.</li>
  <li><span class="who">Market maker, daily or more often</span><b>Rebalancing.</b> With the new price and the shorter remaining time the market maker recalculates Δ and buys or sells the difference. This is the γ of the martingale representation theorem: $\gamma = \partial V/\partial S$.</li>
  <li><span class="who">Risk management</span><b>Tracking the result.</b> The daily result of the hedged position is approximately $\tfrac{1}{2}\Gamma S^2(\sigma^2 - \hat{\sigma}^2)\Delta t$, where $\hat{\sigma}$ is the actual, realised volatility: if it is smaller than the one used in pricing, the seller of the option gains, if it is larger, the seller loses.</li>
  <li><span class="who">Settlement, at expiry</span><b>Closing.</b> The market maker sells (or delivers) the share position, makes the payoff and repays the loan. What remains is the error of discrete hedging and the result of the difference in volatility.</li>
</ol>
<div class="viz" id="viz-hedge"></div>
</section>

<section class="sec" id="c-pde">
<h2><span class="num">4</span>The Black–Scholes formula and equation</h2>
<p><b>The risk-neutral share price.</b> Since under Q $dS = S[r\,dt + \sigma\,dw^\mu]$, the Q-distribution of S(T) equals the P-distribution of the process $dS^{(r)} = S^{(r)}[r\,dt + \sigma\,dw]$. So the expected value can also be calculated under P for an “invented” share with drift r, and because of the Markov property the condition concerns only the current price:</p>
$$V(t) = e^{-r(T-t)}\,F\big(T - t, S(t)\big), \qquad F(\tau, s) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^{\infty}f\Big(s\,e^{(r - \frac{\sigma^2}{2})\tau + \sigma\sqrt{\tau}y}\Big)e^{-\frac{y^2}{2}}\,dy$$
<p>For a call this integral gives the Black–Scholes formula already calculated in the CRR chapter: $C = S_0\Phi(d_+) - Ke^{-rT}\Phi(d_-)$.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">The Black–Scholes equation</span>$$\frac{\partial v}{\partial t} + rs\,\frac{\partial v}{\partial s} + \frac{1}{2}\sigma^2s^2\,\frac{\partial^2 v}{\partial s^2} - rv = 0, \qquad v(T, s) = f(s)$$<p>The price is $V(t) = v(t, S(t))$. It depends only on t, s, r and σ, not on μ. The hedge is $\gamma(t) = \frac{\partial v}{\partial s}(t, S(t))$, the bond part is $\beta(t) = e^{-rt}\big(v - S\frac{\partial v}{\partial s}\big)$.</p></div>
</div>
<details class="derive"><summary>Derivation: the equation from the Itô formula and the uniqueness of the Doob–Meyer decomposition</summary>
<p><b>1. The discounted price is a martingale.</b> $\tilde{V}(t) = e^{-rt}v(t, S(t))$ is a Q-martingale (the discounted value of the replicating portfolio).</p>
<p><b>2. Itô formula.</b> Under Q $dS = S(r\,dt + \sigma\,dw^\mu)$, $(dS)^2 = \sigma^2S^2dt$, so</p>
$$d\tilde{V} = e^{-rt}\Big(-rv + v_t + rS\,v_s + \tfrac{1}{2}\sigma^2S^2v_{ss}\Big)dt + e^{-rt}\sigma S\,v_s\,dw^\mu$$
<p><b>3. The dt term vanishes.</b> A continuous martingale has no part of bounded variation (the Doob–Meyer decomposition is unique), so the bracket is 0 with probability 1. Since S(t) is lognormal, and the lognormal distribution gives a positive density to every positive s, the bracket is 0 for every $s \gt 0$: this is the BS equation.</p>
<p><b>4. The hedge.</b> The martingale part is $e^{-rt}\sigma S\,v_s\,dw^\mu$; comparing this with $d\tilde{V} = \gamma\tilde{S}\sigma\,dw^\mu$, $\gamma = v_s = \Delta$. Conversely, by the Feynman–Kac formula the solution of the equation is the expected value above.</p>
<p><b>5. The financial reading.</b> With the Greeks $\Theta + rS\Delta + \tfrac{1}{2}\sigma^2S^2\Gamma = rV$: the delta-hedged portfolio ($V - \Delta S$) earns the risk-free interest rate, the loss from the passing of time (Θ) and the gamma gain balance each other.</p>
</details>
<div class="viz" id="viz-pde"></div>
</section>

<section class="sec" id="c-tobb">
<h2><span class="num">5</span>The Black–Scholes market with several shares, and completeness</h2>
<p>Now there are n shares and d independent Wiener processes, with time-dependent (deterministic) coefficients:</p>
$$dB = B\,r(t)\,dt, \qquad dS_i = S_i\Big[\mu_i(t)\,dt + \sum_{j=1}^d\sigma_{ij}(t)\,dw_j(t)\Big], \quad i = 1, \ldots, n$$
<p>In short $dS = S \circ [\mu\,dt + \sigma\,dw]$ (∘ is multiplication coordinate by coordinate). The solution is explicit and strictly positive: $S_i(t) = S_i(0)\exp\big(\int_0^t\mu_i\,ds + \int_0^t\sigma_i\,dw - \frac{1}{2}\int_0^t\|\sigma_i\|^2ds\big)$, where $\sigma_i$ is the i-th row of the matrix σ.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The market price of risk (MPR)</span>$$\sigma(t)\,\theta(t) = \mu(t) - r(t)\mathbf{1}$$<p>It exists if the vector of excess returns is in the range of the matrix σ. If the rank of σ is n (for example $n = d$ and σ is invertible), it always exists: $\theta = \sigma^{-1}(\mu - r\mathbf{1})$. (The notes work with $-\theta$.)</p></div>
  <div class="fcard"><span class="flabel">If there is no MPR: arbitrage</span>$$\varphi \perp \operatorname{Im}\sigma, \quad \varphi^T(\mu - r\mathbf{1}) \gt 0$$<p>The risk of the portfolio $\gamma_i = \varphi_i/S_i$ is then $\varphi^T\sigma\,dw = 0$, and its excess return is positive: a risk-free gain. So without an MPR there is no martingale measure (first fundamental theorem).</p></div>
  <div class="fcard"><span class="flabel">Martingale measure and completeness</span>$$\frac{dQ}{dP} = \mathcal{E}\Big(-\int\theta\,dw\Big)(T), \qquad \tilde{w} = w + \int_0^t\theta\,ds$$<p>If an MPR exists and the Novikov condition holds, $(B, Q)$ is a numéraire pair. If $n = d$ and σ is invertible, the market is complete with respect to the Wiener filtration. If $d \gt n$, the MPR is not unique, and the market is not complete.</p></div>
</div>
<p><b>An incomplete market: stochastic volatility.</b> Let $dS = S[\mu\,dt + \sigma(t)\,dw_1]$ and $d\sigma = \sigma\,dw_2$, with $w_1, w_2$ independent. There is one share and there are two sources of noise. The shift in the direction of $w_1$ is determined by the MPR ($\theta_1 = (\mu - r)/\sigma(t)$), but nothing determines the one in the direction of $w_2$: with any suitable Y the discounted share price remains a martingale with $\tilde{w}_2 = w_2 + \int Y\,ds$ too. There are infinitely many martingale measures, so by the second fundamental theorem the market is not complete; a claim depending on the volatility cannot be replicated with the share and the bond alone. This is why options are traded as well in practice: adding a quoted option can make the market complete.</p>
<div class="viz" id="viz-multi"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ A change of measure can change the volatility too.</b><p class="ok">✓ Only the drift. The distributions of diffusions with different σ are singular, there is no density between them; σ can be read off even from a single path.</p></div>
  <div class="bad"><b>✗ With $dQ/dP = e^{\theta w(T) - \theta^2T/2}$ the Q-Wiener process is $w + \theta t$.</b><p class="ok">✓ For this density it is $w - \theta t$. In the BS market $dQ/dP = e^{-\theta w(T) - \theta^2T/2}$, and $w^\mu = w + \theta t$.</p></div>
  <div class="bad"><b>✗ Risk-neutral pricing assumes that investors are risk-neutral.</b><p class="ok">✓ It assumes only replicability (and the absence of arbitrage). The measure Q is a tool of calculation; the real expected return is still μ.</p></div>
  <div class="bad"><b>✗ The price of the option is the discounted expected payoff under the real P.</b><p class="ok">✓ Under Q. Under P (with drift μ) the “expected payoff” is different, and there is no strategy that would justify this price.</p></div>
  <div class="bad"><b>✗ Every self-financing strategy is fine if the horizon is finite.</b><p class="ok">✓ In continuous time the doubling strategy would give arbitrage even on a finite horizon; a lower bound on the loss (admissibility) is needed.</p></div>
  <div class="bad"><b>✗ If a martingale measure exists, the market is complete.</b><p class="ok">✓ The first fundamental theorem gives only the absence of arbitrage. Completeness needs the uniqueness of the martingale measure (second fundamental theorem), which does not hold with stochastic volatility.</p></div>
  <div class="bad"><b>✗ With several shares there is always an MPR.</b><p class="ok">✓ Only if $\mu - r\mathbf{1}$ is in the range of σ. If two shares depend on the same single noise, their Sharpe ratios have to be equal, otherwise there is arbitrage.</p></div>
  <div class="bad"><b>✗ μ also appears in the BS equation, it only “cancels at the end”.</b><p class="ok">✓ It does not appear even in the derivation: we use the dynamics under Q, whose drift is r.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>State Girsanov's theorem! What is the density, and what condition is needed?</summary>
<div class="ans">If θ is adapted, $\int_0^T\theta^2 \lt \infty$ and $Z(t) = \exp(-\int_0^t\theta\,dw - \frac{1}{2}\int_0^t\theta^2ds)$ is a P-martingale (e.g. Novikov condition), then with $dQ = Z(T)\,dP$ $\tilde{w}(t) = w(t) + \int_0^t\theta\,ds$ is a Q-Wiener process.</div></details>
<details><summary>For a constant θ show that $w(T)$ is $\mathcal{N}(-\theta T, T)$ under Q!</summary>
<div class="ans">$\mathbb{E}^Qe^{uw(T)} = \mathbb{E}^Pe^{(u-\theta)w(T) - \theta^2T/2} = e^{(u-\theta)^2T/2 - \theta^2T/2} = e^{u^2T/2 - u\theta T}$, which is the moment generating function of $\mathcal{N}(-\theta T, T)$.</div></details>
<details><summary>What is the Doléans exponential, and why does it contain $-\frac{1}{2}[X]$?</summary>
<div class="ans">The solution of $dY = Y\,dX$, $Y(0) = 1$: $\mathcal{E}(X) = e^{X - \frac{1}{2}[X]}$. By the Itô formula $d(e^{X - \frac{1}{2}[X]}) = e^{\ldots}(dX - \tfrac{1}{2}d[X] + \tfrac{1}{2}d[X]) = Y\,dX$: the $-\frac{1}{2}[X]$ cancels exactly the Itô correction.</div></details>
<details><summary>Derive the dynamics of the discounted share price under P and under Q!</summary>
<div class="ans">$d\tilde{S} = \tilde{S}[(\mu - r)dt + \sigma\,dw]$. With $\theta = (\mu - r)/\sigma$, $w^\mu = w + \theta t$ we get $d\tilde{S} = \sigma\tilde{S}\,dw^\mu$, and $dS = S(r\,dt + \sigma\,dw^\mu)$.</div></details>
<details><summary>Show that the discounted value of a self-financing strategy is a local martingale under Q!</summary>
<div class="ans">$dV = \beta\,dB + \gamma\,dS = r\beta B\,dt + \gamma S(\mu\,dt + \sigma\,dw) = rV\,dt + \gamma S\sigma\,dw^\mu$. So $d\tilde{V} = e^{-rt}(dV - rV\,dt) = \gamma\tilde{S}\sigma\,dw^\mu$, which is a Wiener integral.</div></details>
<details><summary>Why is admissibility needed? What does the doubling strategy say?</summary>
<div class="ans">In continuous time a self-financing strategy starting from 0 can surely reach a positive level within a finite time, but the loss on the way can be unlimited. With a lower bound ($V \ge -\mathbb{E}(Z|\mathcal{F}_t)$) the discounted value is a supermartingale, and there is no arbitrage.</div></details>
<details><summary>How do we get the replicating strategy from the martingale representation theorem?</summary>
<div class="ans">$N(t) = \mathbb{E}^Q(e^{-rT}f_T|\mathcal{F}_t) = N(0) + \int b\,dw^\mu$. $\gamma = bB/(\sigma S)$, $\beta = N - b/\sigma$; then $\tilde{V} = N$, it is self-financing, and $V(T) = f_T$.</div></details>
<details><summary>Derive the Black–Scholes equation!</summary>
<div class="ans">$e^{-rt}v(t, S)$ is a Q-martingale; by the Itô formula under Q the dt term is $e^{-rt}(v_t + rSv_s + \frac{1}{2}\sigma^2S^2v_{ss} - rv)$, which has to be 0. Terminal condition $v(T, s) = f(s)$.</div></details>
<details><summary>Two shares depend on the same single Wiener process: $\sigma_1 = 20\%$, $\sigma_2 = 30\%$, $\mu_1 = 8\%$, $\mu_2 = 10\%$, $r = 3\%$. Is there arbitrage?</summary>
<div class="ans">Sharpe ratios: $0.05/0.2 = 0.25$ and $0.07/0.3 = 0.233$. They are not equal, there is no MPR: arbitrage. If we put 1/0.2 = 5 units of money into the first and −1/0.3 = −3.33 units into the second (the rest in the bank), the risk cancels, and the excess return is $0.25 - 0.233 = 0.017$ per year.</div></details>
<details><summary>When is the BS market with several shares complete? Why is a market with stochastic volatility not complete?</summary>
<div class="ans">If an MPR exists, the Novikov condition holds, $n = d$ and σ is invertible: then the martingale measure is unique, and in the Wiener filtration every martingale can be represented. With stochastic volatility the change of measure can be chosen freely in the direction of the second source of noise, there are several martingale measures, so by the second fundamental theorem it is not complete.</div></details>
</div>
</section>
`;

  // ---------- 1. Girszanov: átsúlyozás ----------
  function vizGir(root) {
    const f = frame(root, 'Girsanov\'s theorem: reweighting the paths gives a drift', 'On the left 40 Wiener paths under P; the thickness and brightness of the lines are proportional to the weight Z = exp(−θw(T) − θ²T/2) (the “importance” under Q). On the right the histogram of the w(T) values of 4000 paths under P (blue) and weighted by Z, that is, under Q (pink), and the N(−θT, T) density (green).');
    const sTh = slider(f.ctr, { label: 'Shift θ (the market price of risk)', min: -1.5, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd);
    const sT = slider(f.ctr, { label: 'Horizon T', min: 0.25, max: 3, step: 0.25, value: 1, format: n2 }, upd);
    const [L, R] = twin(f);
    const STEPS = 50, P = 4000, Z = []; { const g = rng(31337); for (let p = 0; p < P; p++) { const r = new Float64Array(STEPS); for (let i = 0; i < STEPS; i++) r[i] = normal(g); Z.push(r); } }
    function upd() {
      const th = sTh.value, T = sT.value, h = T / STEPS, ends = new Float64Array(P), wts = new Float64Array(P);
      let sw = 0, swx = 0, sw2 = 0, swxx = 0;
      for (let p = 0; p < P; p++) { let w = 0; for (let i = 0; i < STEPS; i++) w += Math.sqrt(h) * Z[p][i]; ends[p] = w; const z = Math.exp(-th * w - th * th * T / 2); wts[p] = z; sw += z; swx += z * w; sw2 += z * z; swxx += z * w * w; }
      const meanZ = sw / P, mQ = swx / sw, vQ = swxx / sw - mQ * mQ, ess = sw * sw / sw2;
      const maxW = Math.max(...Array.from(wts).slice(0, 40)), paths = [];
      for (let p = 0; p < 40; p++) { let w = 0; const d = [[0, 0]]; for (let i = 0; i < STEPS; i++) { w += Math.sqrt(h) * Z[p][i]; d.push([(i + 1) * h, w]); } const k = Math.max(0.08, wts[p] / maxW); paths.push({ type: 'line', data: d, color: fade(C2, Math.round(15 + 80 * k)), width: 0.6 + 2.4 * k, hover: false }); }
      const lim = Math.max(3 * Math.sqrt(T), Math.abs(th) * T + 3 * Math.sqrt(T));
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 5 }, y: { domain: [-niceUp(lim, 0.5), niceUp(lim, 0.5)], label: 'w(t)', format: n1 },
        legend: [{ label: 'paths, thickness ∝ weight', color: C2 }, { label: 'Q expected value −θt', color: C4 }],
        series: paths.concat([{ type: 'line', data: [[0, 0], [T, -th * T]], color: C4, width: 2.4, dash: '6 4' }, { type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }]), tooltip: p => `t = ${n2(p[0])}` });
      const bw = (2 * niceUp(lim, 0.5)) / 40, lo = -niceUp(lim, 0.5), hp = new Array(40).fill(0), hq = new Array(40).fill(0);
      for (let p = 0; p < P; p++) { const b = Math.floor((ends[p] - lo) / bw); if (b >= 0 && b < 40) { hp[b] += 1 / P / bw; hq[b] += wts[p] / sw / bw; } }
      const barsP = hp.map((v, i) => ({ type: 'segment', from: [lo + (i + 0.32) * bw, 0], to: [lo + (i + 0.32) * bw, v], color: fade(C1, 75), width: 4 }));
      const barsQ = hq.map((v, i) => ({ type: 'segment', from: [lo + (i + 0.68) * bw, 0], to: [lo + (i + 0.68) * bw, v], color: fade(C2, 85), width: 4 }));
      const dens = []; for (let x = lo; x <= -lo + 1e-9; x += bw / 4) dens.push([x, normPdf((x + th * T) / Math.sqrt(T)) / Math.sqrt(T)]);
      const ym = Math.max(...hp, ...hq, ...dens.map(d => d[1])) * 1.12;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo, -lo], label: 'w(T)', format: n1, ticks: 6 }, y: { domain: [0, niceUp(ym, 0.1)], label: 'Density', format: n1 },
        legend: [{ label: 'under P', color: C1 }, { label: 'under Q (weighted by Z)', color: C2 }, { label: 'N(−θT, T)', color: C3 }],
        series: barsP.concat(barsQ, [{ type: 'line', data: dens, color: C3, width: 2.2, hover: false }]), tooltip: p => `${n2(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>𝔼ᴾZ ≈ <b>${n4(meanZ)}</b> (theory: 1)</span><span>𝔼^Q w(T) ≈ <b>${n3(mQ)}</b> (−θT = ${n3(-th * T)})</span><span>𝔻²_Q w(T) ≈ <b>${n3(vQ)}</b> (T = ${n2(T)})</span><span>effective sample size: <b>${n0(ess)}</b> / ${P}</span>`;
      explain(f.calc, null, [
        ['The density depends on the end point of a path; for example if \\(w(T) = 1\\) and \\(w(T) = -1\\):', String.raw`Z = e^{-\theta w(T) - \frac{1}{2}\theta^2T}: \quad Z\big|_{w(T)=1} = e^{-${pr(th)} - \frac{1}{2}\cdot ${F(th * th, 4)}\cdot ${F(T, 2)}} = ${F(Math.exp(-th - th * th * T / 2), 4)}, \quad Z\big|_{w(T)=-1} = ${F(Math.exp(th - th * th * T / 2), 4)}`],
        ['The average of the weights is 1 (this is why Q is a probability measure); in the simulation:', String.raw`\mathbb{E}^PZ = e^{\frac{1}{2}\theta^2T - \frac{1}{2}\theta^2T} = 1, \qquad \frac{1}{${P}}\sum_p Z_p = ${F(meanZ, 4)}`],
        ['The expected value and the variance under Q as weighted averages: the expected value shifts to \\(-\\theta T\\), the variance stays T:', String.raw`\mathbb{E}^Qw(T) = \frac{\sum_p Z_p\,w_p(T)}{\sum_p Z_p} = ${F(mQ, 3)} \approx -\theta T = ${F(-th * T, 3)}, \qquad \mathbb{D}^2_Q w(T) = ${F(vQ, 3)} \approx T = ${F(T, 2)}`],
        ['So under Q \\(\\tilde{w}(t) = w(t) + \\theta t\\) is the Wiener process with expected value 0 and variance t. The paths are the same, only their weights differ: paths “going” in the direction of θ get a smaller weight.', null],
        [`The effective sample size \\((\\sum Z)^2/\\sum Z^2 = ${n0(ess)}\\) shows how much information remains after the reweighting. With a large \\(|\\theta|\\sqrt{T}\\) a few paths carry the whole weight: this is why importance sampling is efficient only with a moderate shift.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. P és Q: a részvényár eloszlása, az ár ----------
  function vizMPR(root) {
    const f = frame(root, 'Real (P) and risk-neutral (Q) distribution: which one gives the price?', 'On the left the lognormal density of S(T) under P (drift μ, blue) and under Q (drift r, pink); the yellow line is the strike. On the right the “components” of the call price: e^{−rT}(s − K)⁺ multiplied by the density; the area under the curve is the discounted expected payoff. Only the area under Q equals the cost of replication (the Black–Scholes price). S₀ = 100, T = 1.');
    const sM = slider(f.ctr, { label: 'Real expected return μ', min: -0.1, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Strike K', min: 60, max: 160, step: 1, value: 110, format: n0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const mu = sM.value, sig = sS.value, K = sK.value, r = sR.value, T = 1, S0 = 100, v = sig * sig * T;
      const mP = Math.log(S0) + (mu - sig * sig / 2) * T, mQ = Math.log(S0) + (r - sig * sig / 2) * T;
      const hi = S0 * Math.exp(Math.max(mu, r) * T + 3.2 * sig * Math.sqrt(T)), lo = S0 * Math.exp(Math.min(mu, r) * T - 3.2 * sig * Math.sqrt(T));
      const xs = []; for (let i = 0; i <= 240; i++) xs.push(lo + (hi - lo) * i / 240);
      const dP = xs.map(s => [s, lnPdf(s, mP, v)]), dQ = xs.map(s => [s, lnPdf(s, mQ, v)]);
      const disc = Math.exp(-r * T), cP = xs.map(s => [s, disc * Math.max(s - K, 0) * lnPdf(s, mP, v)]), cQ = xs.map(s => [s, disc * Math.max(s - K, 0) * lnPdf(s, mQ, v)]);
      const B = bs(S0, K, sig, r, T), th = (mu - r) / sig;
      const d1m = (Math.log(S0 / K) + (mu + sig * sig / 2) * T) / (sig * Math.sqrt(T)), d2m = d1m - sig * Math.sqrt(T);
      const EP = S0 * Math.exp(mu * T) * normCdf(d1m) - K * normCdf(d2m), naive = disc * EP;
      const ym = Math.max(...dP.map(p => p[1]), ...dQ.map(p => p[1])) * 1.15;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'S(T)', format: n0, ticks: 5 }, y: { domain: [0, ym], label: 'Density', format: n3 },
        legend: [{ label: 'P (μ)', color: C1 }, { label: 'Q (r)', color: C2 }, { label: 'K', color: C4 }],
        series: [{ type: 'area', data: dP, color: C1, opacity: 0.12 }, { type: 'line', data: dP, color: C1, width: 2.2 }, { type: 'area', data: dQ, color: C2, opacity: 0.12 }, { type: 'line', data: dQ, color: C2, width: 2.2 }, { type: 'vline', value: K, color: C4, dash: '5 4' }], tooltip: p => `S = ${n1(p[0])}: ${n4(p[1])}` });
      const ym2 = Math.max(...cP.map(p => p[1]), ...cQ.map(p => p[1]), 1e-4) * 1.15;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'S(T)', format: n0, ticks: 5 }, y: { domain: [0, ym2], label: 'e^(−rT)(s − K)⁺ · density', format: n3 },
        legend: [{ label: `P: ${n2(naive)}`, color: C1 }, { label: `Q: ${n2(B.call)} = BS price`, color: C2 }],
        series: [{ type: 'area', data: cP, color: C1, opacity: 0.15 }, { type: 'line', data: cP, color: C1, width: 2 }, { type: 'area', data: cQ, color: C2, opacity: 0.25 }, { type: 'line', data: cQ, color: C2, width: 2.2 }, { type: 'vline', value: K, color: C4, dash: '5 4' }], tooltip: p => `S = ${n1(p[0])}: ${n4(p[1])}` });
      f.out.innerHTML = `<span>θ = (μ − r)/σ = <b>${n3(th)}</b></span><span>BS price (Q): <b>${n3(B.call)}</b></span><span>“naive” price (P): <b>${n3(naive)}</b></span><span>𝔼ᴾS(T) = <b>${n2(S0 * Math.exp(mu * T))}</b>, 𝔼^Q S(T) = <b>${n2(S0 * Math.exp(r * T))}</b></span>`;
      explain(f.calc, null, [
        ['The market price of risk and the change of measure: under Q the drift of the share is r instead of μ.', String.raw`\theta = \frac{\mu - r}{\sigma} = \frac{${F(mu, 2)} - ${F(r, 3)}}{${F(sig, 2)}} = ${F(th, 3)}, \qquad \log S(T) \overset{Q}{\sim} \mathcal{N}\Big(\log S_0 + \big(r - \tfrac{\sigma^2}{2}\big)T,\ \sigma^2T\Big)`],
        ['The discounted expected payoff under Q is the BS formula:', String.raw`C = S_0\Phi(d_+) - Ke^{-rT}\Phi(d_-) = 100\cdot ${F(normCdf(B.d1), 4)} - ${F(K, 0)}e^{-${F(r, 3)}}\cdot ${F(normCdf(B.d2), 4)} = ${F(B.call, 3)}`],
        ['If we (wrongly) calculated under the real P, with the same discounting:', String.raw`e^{-rT}\mathbb{E}^P(S(T) - K)^+ = e^{-rT}\big(S_0e^{\mu T}\Phi(d_+^\mu) - K\Phi(d_-^\mu)\big) = ${F(naive, 3)}`],
        [`The two differ (${n3(naive - B.call)}) if μ ≠ r. The difference is not a “risk premium” on the option: ${n3(B.call)} is the amount from which the payoff can be produced exactly by Δ hedging, whatever μ is. ${naive > B.call ? `Someone selling it for ${n3(naive)} would hedge from part of the premium received (${n3(B.call)}) and keep the difference without risk.` : `Someone buying it for ${n3(naive)} could hold the option with a risk-free gain by reversing the hedge (short Δ shares).`}`, null],
        ['Weighted by the Girsanov density we get the BS price under P too: \\(\\mathbb{E}^P[Z\\,e^{-rT}f] = \\mathbb{E}^Q[e^{-rT}f]\\). As a function of S(T) the density is \\(Z = (S(T)/S_0)^{-\\theta/\\sigma}\\cdot\\)constant: if μ > r, Q gives a smaller weight to high share prices (where the call pays).', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Delta-fedezés szimulációja ----------
  function vizHedge(root) {
    const f = frame(root, 'Delta hedging: the replicating portfolio follows the value of the option, independently of μ', 'A call sold (S₀ = K = 100, T = 1, r = 5%, pricing σ = 20%). On the left, on one price path, the BS value of the option (blue) and the value of the replicating portfolio (pink, dashed), which we rebalance n times. On the right the histogram of the hedging error at expiry (portfolio − payoff) on 1000 price paths. Change μ: the distribution hardly changes. Change the actual volatility: the average of the error moves.');
    const sK = slider(f.ctr, { label: 'Number of rebalancings: n = 2^k, k', min: 1, max: 9, step: 1, value: 5, format: n0 }, upd);
    const sM = slider(f.ctr, { label: 'Real expected return μ', min: -0.2, max: 0.4, step: 0.02, value: 0.1, format: p0 }, upd);
    const sV = slider(f.ctr, { label: 'Actual (realised) volatility', min: 0.05, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    let seed = 1; actionButton(f, 'New price path', () => { seed++; upd(); });
    const [L, R] = twin(f);
    const S0 = 100, K = 100, T = 1, r = 0.05, sig = 0.2, P = 1000, MAXN = 512;
    const Z = []; { const g = rng(8080); for (let p = 0; p < P; p++) { const a = new Float64Array(MAXN); for (let i = 0; i < MAXN; i++) a[i] = normal(g); Z.push(a); } }
    function run(z, n, mu, sh, rec) {
      const h = T / n, m = MAXN / n; let S = S0, b0 = bs(S, K, sig, r, T), D = b0.D, cash = b0.call - D * S; const out = rec ? { opt: [[0, b0.call]], port: [[0, b0.call]], S: [[0, S]] } : null;
      for (let i = 1; i <= n; i++) { let zz = 0; for (let j = 0; j < m; j++) zz += z[(i - 1) * m + j]; zz /= Math.sqrt(m); S *= Math.exp((mu - sh * sh / 2) * h + sh * Math.sqrt(h) * zz); cash *= Math.exp(r * h); const tau = T - i * h, b = bs(S, K, sig, r, tau), V = cash + D * S; if (rec) { out.opt.push([i * h, b.call]); out.port.push([i * h, V]); out.S.push([i * h, S]); } if (i < n) { cash -= (b.D - D) * S; D = b.D; } else if (rec) { out.err = V - Math.max(S - K, 0); out.ST = S; } else return V - Math.max(S - K, 0); }
      return out;
    }
    function upd() {
      const k = sK.value, n = 2 ** k, mu = sM.value, sh = sV.value;
      const g = rng(seed * 7919), z1 = new Float64Array(MAXN); for (let i = 0; i < MAXN; i++) z1[i] = normal(g);
      const one = run(z1, n, mu, sh, true), B0 = bs(S0, K, sig, r, T);
      const ys = [...one.opt, ...one.port].map(p => p[1]), yhi = Math.max(...ys, 15) * 1.12;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 5 }, y: { domain: [Math.min(0, ...ys) - 1, yhi], label: 'Value', format: n0 },
        legend: [{ label: 'BS value of the option', color: C1 }, { label: `portfolio, n = ${n}`, color: C2 }],
        series: [{ type: 'line', data: one.opt, color: C1, width: 2.6 }, { type: 'line', data: one.port, color: C2, width: 2, dash: '6 4' }, { type: 'points', data: n <= 32 ? one.port : [], color: C2, r: 3 }], tooltip: p => `t = ${n2(p[0])}: ${n3(p[1])}` });
      const errs = []; let m = 0, m2 = 0; for (let p = 0; p < P; p++) { const e = run(Z[p], n, mu, sh, false); errs.push(e); m += e; m2 += e * e; } m /= P; const sd = Math.sqrt(m2 / P - m * m);
      const lim = Math.max(1, ...errs.map(Math.abs).sort((a, b) => a - b).slice(0, Math.floor(P * 0.995))), lo = -niceUp(lim, 1), hi = niceUp(lim, 1), nb = 40, bw = (hi - lo) / nb, cnt = new Array(nb).fill(0);
      errs.forEach(e => { const b = Math.min(nb - 1, Math.max(0, Math.floor((e - lo) / bw))); cnt[b]++; });
      const bars = cnt.map((c, i) => ({ type: 'segment', from: [lo + (i + 0.5) * bw, 0], to: [lo + (i + 0.5) * bw, c / P / bw], color: fade(C1, 75), width: 6 }));
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'hedging error at T', format: n1, ticks: 6 }, y: { domain: [0, niceUp(Math.max(...cnt) / P / bw * 1.15, 0.05)], label: 'Density', format: n2 },
        legend: [{ label: '1000 price paths', color: C1 }, { label: 'average', color: C4 }], series: bars.concat([{ type: 'vline', value: m, color: C4, dash: '4 4' }, { type: 'vline', value: 0, color: MUTED, dash: '2 4' }]), tooltip: p => `${n2(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>BS price: <b>${n3(B0.call)}</b>, initial Δ = <b>${n4(B0.D)}</b></span><span>on this path S(T) = <b>${n2(one.ST)}</b>, error: <b>${n3(one.err)}</b></span><span>on 1000 paths: average <b>${n3(m)}</b>, standard deviation <b>${n3(sd)}</b></span>`;
      explain(f.calc, null, [
        ['The start: with the premium we buy Δ shares, and we borrow the difference from the bank account.', String.raw`C_0 = ${F(B0.call, 3)}, \quad \Delta_0 = \Phi(d_+) = ${F(B0.D, 4)}, \quad \text{bank}: ${F(B0.call, 3)} - ${F(B0.D, 4)}\cdot 100 = ${F(B0.call - 100 * B0.D, 3)}`],
        [`After every step of length \\(h = 1/${n}\\) the bank account earns interest (\\(e^{rh}\\)), the value of the portfolio is \\(\\text{bank} + \\Delta S\\), then we rebalance to the new \\(\\Delta = \\Phi(d_+)\\), financing the purchase from the bank account (self-financing).`, String.raw`V(t_{i}) = \text{bank}(t_{i-1})e^{rh} + \Delta(t_{i-1})S(t_i), \qquad \text{bank}(t_i) = \text{bank}(t_{i-1})e^{rh} - \big(\Delta(t_i) - \Delta(t_{i-1})\big)S(t_i)`],
        ['At expiry the difference between the portfolio and the payoff on this path:', String.raw`V(T) - (S(T) - K)^+ = ${F(one.err, 3)}`],
        [`On 1000 paths the average of the error is ${n3(m)}, its standard deviation ${n3(sd)}. Making n four times as large roughly halves the standard deviation (the error is \\(\\sim 1/\\sqrt{n}\\)). μ does not matter: the hedge works on every path, whatever the real drift is.`, null],
        [`${Math.abs(sh - sig) < 1e-9 ? 'Now the actual volatility equals the one used in pricing (20%), so the average of the error is around 0. If it differed,' : `The actual volatility (${p0(sh)}) differs from the one used in pricing (20%), so`} the average of the error is not 0: it is approximately \\(\\int\\tfrac{1}{2}\\Gamma S^2(\\sigma^2 - \\hat{\\sigma}^2)e^{r(T-t)}dt\\). With a smaller actual volatility the seller of the option gains, with a larger one the seller loses. This is why volatility is traded.`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. A BS-egyenlet tagjai ----------
  function vizPDE(root) {
    const f = frame(root, 'The terms of the Black–Scholes equation as a function of the share price: Θ + rSΔ + ½σ²S²Γ − rV = 0', 'For a European call (K = 100) the four terms as a function of the share price: the passing of time (Θ = ∂v/∂t, blue), the drift term (rSΔ, pink), the gamma term (½σ²S²Γ, green) and −rV (yellow). Their sum (grey dashed) is 0 everywhere. The point is at the chosen S.');
    const sS = slider(f.ctr, { label: 'Share price S', min: 50, max: 160, step: 1, value: 100, format: n0 }, upd);
    const sT = slider(f.ctr, { label: 'Remaining time τ (years)', min: 0.02, max: 2, step: 0.02, value: 0.5, format: n2 }, upd);
    const sV = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const K = 100;
    function upd() {
      const S = sS.value, tau = sT.value, sig = sV.value, r = sR.value, xs = []; for (let x = 40; x <= 170; x += 0.5) xs.push(x);
      const tm = xs.map(x => { const b = bs(x, K, sig, r, tau); return { x, th: b.Th, dr: r * x * b.D, ga: 0.5 * sig * sig * x * x * b.G, rv: -r * b.call }; });
      const L = k => tm.map(o => [o.x, o[k]]), sum = tm.map(o => [o.x, o.th + o.dr + o.ga + o.rv]);
      const all = tm.flatMap(o => [o.th, o.dr, o.ga, o.rv]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08;
      const b = bs(S, K, sig, r, tau), th = b.Th, dr = r * S * b.D, ga = 0.5 * sig * sig * S * S * b.G, rv = -r * b.call;
      draw(f.plot, { width: 760, height: 340, autoFit: false, x: { domain: [40, 170], label: 'S', format: n0, ticks: 7 }, y: { domain: [lo - pad, hi + pad], label: 'annual value', format: n1 },
        legend: [{ label: 'Θ = ∂v/∂t', color: C1 }, { label: 'rSΔ', color: C2 }, { label: '½σ²S²Γ', color: C3 }, { label: '−rV', color: C4 }, { label: 'amount', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'vline', value: K, color: MUTED, width: 1, dash: '2 5' }, { type: 'line', data: L('th'), color: C1, width: 2.4 }, { type: 'line', data: L('dr'), color: C2, width: 2.4 }, { type: 'line', data: L('ga'), color: C3, width: 2.4 }, { type: 'line', data: L('rv'), color: C4, width: 2.4 }, { type: 'line', data: sum, color: MUTED, width: 2, dash: '6 4' },
          { type: 'points', data: [[S, th], [S, dr], [S, ga], [S, rv]], color: 'var(--text-primary)', r: 4 }], tooltip: p => `S = ${n1(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>V = <b>${n3(b.call)}</b></span><span>Δ = <b>${n4(b.D)}</b></span><span>Γ = <b>${n4(b.G)}</b></span><span>Θ = <b>${n3(th)}</b> / year</span>`;
      explain(f.calc, null, [
        ['The price of the call and the Greeks at the chosen point:', String.raw`V = ${F(b.call, 3)}, \quad \Delta = \Phi(d_+) = ${F(b.D, 4)}, \quad \Gamma = \frac{\varphi(d_+)}{S\sigma\sqrt{\tau}} = ${F(b.G, 5)}, \quad \Theta = -\frac{S\varphi(d_+)\sigma}{2\sqrt{\tau}} - rKe^{-r\tau}\Phi(d_-) = ${F(th, 3)}`],
        ['The four terms:', String.raw`\Theta = ${F(th, 3)}, \quad rS\Delta = ${F(dr, 3)}, \quad \tfrac{1}{2}\sigma^2S^2\Gamma = ${F(ga, 3)}, \quad -rV = ${F(rv, 3)}`],
        ['Their sum is 0 (apart from rounding): this is the Black–Scholes equation.', String.raw`${F(th, 3)} + ${F(dr, 3)} + ${F(ga, 3)} ${rv < 0 ? '' : '+'} ${F(rv, 3)} = ${F(th + dr + ga + rv, 6)}`],
        ['Reading: the change in the value of the delta-hedged portfolio (V − ΔS) is \\(\\Theta + \\tfrac{1}{2}\\sigma^2S^2\\Gamma\\) (the drift term cancels), and this has to be the risk-free return: \\(r(V - S\\Delta)\\). Near the money and with a short expiry Θ and the gamma term are large and opposite: there the passing of time “pays” for the gamma gain.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Két részvény: MPR és arbitrázs ----------
  function vizMulti(root) {
    const f = frame(root, 'Two shares, two sources of noise: does the market price of risk exist?', 'The columns of the matrix σ (blue and pink arrow; the correlation of the second share is produced with the Cholesky decomposition) and the vector of excess returns μ − r𝟏 (yellow). The MPR is the θ with which the combination of the two columns gives the yellow vector (dashed parallelogram). At ρ = ±1 the two columns fall on one line: if the yellow vector is not on it, there is no MPR, and there is arbitrage. r = 3%.');
    const sR = slider(f.ctr, { label: 'Correlation ρ', min: -1, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const s1 = slider(f.ctr, { label: 'σ₁', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const s2 = slider(f.ctr, { label: 'σ₂', min: 0.05, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const m1 = slider(f.ctr, { label: 'μ₁', min: -0.05, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const m2 = slider(f.ctr, { label: 'μ₂', min: -0.05, max: 0.2, step: 0.005, value: 0.1, format: p1 }, upd);
    const r = 0.03;
    function upd() {
      const rho = sR.value, a = s1.value, b = s2.value, e1 = m1.value - r, e2 = m2.value - r, q = Math.sqrt(Math.max(0, 1 - rho * rho));
      const c1 = [a, b * rho], c2 = [0, b * q], deg = q < 1e-9;
      const sh1 = e1 / a, sh2 = e2 / b;
      let th1 = NaN, th2 = NaN, ok = true;
      if (!deg) { th1 = e1 / a; th2 = (e2 - b * rho * th1) / (b * q); } else { ok = Math.abs(sh2 - rho * sh1) < 1e-9; th1 = sh1; th2 = 0; }
      const vals = [c1[0], c1[1], c2[0], c2[1], e1, e2, 0.05].map(Math.abs); if (!deg && ok) vals.push(Math.abs(th1 * c1[1]), Math.abs(th1 * c1[0]));
      const M = niceUp(Math.max(...vals) * 1.25, 0.05);
      const arrow = (v, col, w) => [{ type: 'segment', from: [0, 0], to: v, color: col, width: w }, { type: 'points', data: [v], color: col, r: 5 }];
      const ser = [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'vline', value: 0, color: MUTED, width: 1, dash: '2 4' }];
      if (deg) ser.push({ type: 'line', data: [[-M * 10 * c1[0], -M * 10 * c1[1]], [M * 10 * c1[0], M * 10 * c1[1]]], color: MUTED, width: 1.4, dash: '6 4', hover: false });
      else { const p = [th1 * c1[0], th1 * c1[1]]; ser.push({ type: 'line', data: [[0, 0], p, [e1, e2]], color: C3, width: 1.6, dash: '5 4', hover: false }); }
      ser.push(...arrow(c1, C1, 3), ...arrow(c2, C2, 3), ...arrow([e1, e2], C4, 3));
      draw(f.plot, { width: 560, height: 420, autoFit: false, x: { domain: [-M, M], label: 'direction of share 1', format: n2, ticks: 6 }, y: { domain: [-M, M], label: 'direction of share 2', format: n2 },
        legend: [{ label: 'column 1 of σ (effect of w₁)', color: C1 }, { label: 'column 2 of σ (effect of w₂)', color: C2 }, { label: 'μ − r𝟏', color: C4 }, { label: deg ? 'range of σ (line)' : 'θ combination', color: deg ? MUTED : C3 }],
        series: ser, tooltip: p => `(${n3(p[0])}, ${n3(p[1])})` });
      const nrm = Math.sqrt(th1 * th1 + th2 * th2);
      f.out.innerHTML = deg ? (ok ? `<span>ρ = ${n0(rho)}: σ is singular, but μ − r𝟏 is in its range: there is an MPR (not unique)</span>` : `<span><b>No MPR → arbitrage</b></span><span>Sharpe₁ = <b>${n3(sh1)}</b>, Sharpe₂ = <b>${n3(sh2)}</b></span><span>risk-free excess return: <b>${p1(Math.abs(sh1 - rho * sh2))}</b> / year</span>`)
        : `<span>θ₁ = <b>${n3(th1)}</b></span><span>θ₂ = <b>${n3(th2)}</b></span><span>|θ| = <b>${n3(nrm)}</b></span><span>Sharpe₁ = ${n3(sh1)}, Sharpe₂ = ${n3(sh2)}</span>`;
      const steps = [['The volatility matrix (Cholesky form: \\(dS_1/S_1\\) depends only on \\(w_1\\), \\(dS_2/S_2\\) on both, with correlation ρ) and the excess return:', String.raw`\sigma = \begin{pmatrix} ${F(a, 2)} & 0 \\ ${F(b * rho, 3)} & ${F(b * q, 3)} \end{pmatrix}, \qquad \mu - r\mathbf{1} = \begin{pmatrix} ${F(e1, 3)} \\ ${F(e2, 3)} \end{pmatrix}`]];
      if (!deg) steps.push(
        ['The MPR is the solution of the system of equations \\(\\sigma\\theta = \\mu - r\\mathbf{1}\\) (lower triangular matrix: forward substitution):', String.raw`\theta_1 = \frac{${F(e1, 3)}}{${F(a, 2)}} = ${F(th1, 3)}, \qquad \theta_2 = \frac{${F(e2, 3)} - ${F(b * rho, 3)}\cdot ${pr(th1, 3)}}{${F(b * q, 3)}} = ${F(th2, 3)}`],
        ['The density of the martingale measure and the Novikov condition (automatic with a constant θ):', String.raw`\frac{dQ}{dP} = e^{-\theta_1w_1(T) - \theta_2w_2(T) - \frac{1}{2}|\theta|^2T}, \qquad |\theta| = ${F(nrm, 3)}`],
        ['As ρ → ±1, the matrix σ becomes singular, and \\(\\theta_2\\) explodes, unless the Sharpe ratios are “compatible”: the change of measure becomes ever more extreme. In the limiting case there is either no MPR (arbitrage) or infinitely many.', null]);
      else if (!ok) steps.push(
        ['ρ = ±1: both shares depend on the same \\(w_1\\). The second column is 0, the range is a line; the yellow vector is not on it, because the Sharpe ratios are not equal (at ρ = −1 they would have to be opposite):', String.raw`\frac{\mu_1 - r}{\sigma_1} = ${F(sh1, 3)} \ne ${rho > 0 ? '' : '-'}\frac{\mu_2 - r}{\sigma_2} = ${F(rho * sh2, 3)}`],
        [`Arbitrage: we put \\(1/\\sigma_1\\) units of money into the first and \\(${rho > 0 ? '-' : '+'}1/\\sigma_2\\) units into the second share, and keep the difference in the bank account. The noise term is \\(dw_1 - dw_1 = 0\\), and the excess return:`, String.raw`\frac{\mu_1 - r}{\sigma_1} ${rho > 0 ? '-' : '+'} \frac{\mu_2 - r}{\sigma_2} = ${F(sh1 - rho * sh2, 4)} \text{ per year, without risk}`]);
      else steps.push(['ρ = ±1, but the Sharpe ratios are compatible: the excess return is in the range, θ₁ = Sharpe₁ is a good MPR, but \\(\\theta_2\\) is arbitrary: the martingale measure is not unique (the second noise is not priced).', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  KT.topicsEn['pfm/girszanov'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        P: ['P', 'The real (physical, historical) probability measure.'], Q: ['Q, Q^μ', 'The risk-neutral (equivalent martingale) measure: discounted prices are martingales.'],
        PN: ['P^N', 'The martingale measure belonging to the numéraire N.'], Z: ['Z(t)', 'The density process of the change of measure: exp(−∫θ dw − ½∫θ² ds).'], L: ['L(t)', 'Density process: 𝔼ᴾ(dQ/dP | 𝓕ₜ).'],
        dQdP: ['dQ/dP', 'Radon–Nikodym derivative: the weight of the outcomes under Q compared with P.'], Ex: ['𝓔(X)', 'Stochastic (Doléans) exponential: e^{X − ½[X]}.'],
        th: ['θ', 'The market price of risk (MPR): (μ − r)/σ; with several shares the solution of σθ = μ − r𝟏.'], w: ['w(t)', 'Wiener process under P.'], wt: ['w̃, w^μ', 'The Wiener process under Q: w + ∫θ ds.'],
        mu: ['μ', 'The real expected rate of return of the share (the drift under P).'], sig: ['σ', 'Volatility (diffusion coefficient); with several shares an n × d matrix.'], r: ['r', 'Risk-free interest rate (continuous).'],
        B: ['B(t)', 'Bank account (bond): B₀e^{rt}.'], S: ['S(t), S₀', 'Share price.'], St: ['S̃(t)', 'Discounted share price: e^{−rt}S(t).'], Sr: ['S^(r)', 'The “risk-neutral” share price: a GBM with drift r under P.'],
        V: ['V(t)', 'The value of the strategy (portfolio).'], Vt: ['Ṽ(t)', 'Discounted value: V/B.'], be: ['β(t)', 'The quantity of the bond in the portfolio.'], ga: ['γ(t)', 'The quantity of the share in the portfolio (delta).'],
        N: ['N(t)', 'Numéraire (the unit of prices), and in the derivation the martingale 𝔼^Q(e^{−rT}f_T | 𝓕ₜ).'], b: ['b(t)', 'The integrand of the martingale representation.'], f: ['f, f_T', 'The payoff of the claim.'],
        v: ['v(t, s)', 'The price at time t with S = s; the solution of the BS equation.'], Fts: ['F(τ, s)', 'The expected value of the payoff with remaining time τ, from S = s, with drift r.'],
        D: ['Δ', 'Delta: ∂v/∂s.'], G: ['Γ', 'Gamma: ∂²v/∂s².'], Th: ['Θ', 'Theta: ∂v/∂t, the change in value from the passing of time.'],
        K: ['K', 'Strike.'], T: ['T', 'Expiry.'], tau: ['τ', 'Remaining time: T − t.'], d: ['d±', '(log(S/K) + (r ± σ²/2)τ)/(σ√τ).'], Phi: ['Φ', 'Standard normal distribution function.'], phi: ['φ', 'Standard normal density.'],
        E: ['𝔼^Q, 𝔼ᴾ', 'Expected value under the given measure.'], one: ['𝟏', 'Vector of ones.'], phiv: ['φ (vector)', 'A vector perpendicular to the range of σ: arbitrage portfolio.'], rho: ['ρ', 'The correlation between the returns of the two shares.'],
        Ft: ['𝓕ₜ', 'Filtration: the information available up to t.'], SF: ['SF(Z)', 'Admissible self-financing strategies: V ≥ −𝔼^Q(Z | 𝓕ₜ).'], C: ['C', 'The price of the claim.'],
      },
      symbols: [
        [String.raw`\\frac\{dQ\}\{dP\}|dQ/dP|\\frac\{dP\^M\}\{dP\^N\}`, 'dQdP'], [String.raw`(?<![A-Za-z\\{_])Q\^\\mu|(?<![A-Za-z\\{_])Q\^S|(?<![A-Za-z\\{_])Q(?![A-Za-z(])`, 'Q'], [String.raw`(?<![A-Za-z\\{_])P\^(?:N|M)`, 'PN'], [String.raw`(?<![A-Za-z\\{_])P(?![A-Za-z(^])`, 'P'],
        [String.raw`(?<![A-Za-z\\{_])Z(?:\((?:t|T)\))?(?![A-Za-z_])`, 'Z'], [String.raw`(?<![A-Za-z\\{_])L\((?:t|s|s-)\)`, 'L'], [String.raw`\\mathcal\{E\}`, 'Ex'],
        [String.raw`\\theta(?:_[12])?(?:\((?:t|s)\))?`, 'th'], [String.raw`\\tilde\{w\}(?:_2)?(?:\(t\)|\(T\))?|w\^\\mu(?:\((?:t|s)\))?`, 'wt'], [String.raw`(?<![A-Za-z\\{_])w(?:_[12])?(?:\((?:t|s|T)\))?(?![A-Za-z^])`, 'w'],
        [String.raw`\\mu(?:_[12i])?(?:\(t\))?(?![A-Za-z])`, 'mu'], [String.raw`\\sigma(?:_\{?[12ij]+\}?)?(?:\(t\))?(?![A-Za-z])`, 'sig'], [String.raw`(?<![A-Za-z\\{_])r(?:\(t\))?(?![A-Za-z_{])`, 'r'],
        [String.raw`(?<![A-Za-z\\{_])B(?:\(t\)|_0)`, 'B'], [String.raw`\\tilde\{S\}(?:\(t\))?`, 'St'], [String.raw`S\^\{\(r\)\}(?:\(t\))?`, 'Sr'], [String.raw`(?<![A-Za-z\\{_])S(?:_[0i])?(?:\((?:t|T|0)\))?(?![A-Za-z^{])`, 'S'],
        [String.raw`\\tilde\{V\}(?:\(t\))?`, 'Vt'], [String.raw`(?<![A-Za-z\\{_])V(?:_\\pi)?\((?:t|T|0)\)`, 'V'], [String.raw`\\beta(?:\(t\))?`, 'be'], [String.raw`\\gamma(?:_i)?(?:\(t\))?`, 'ga'],
        [String.raw`(?<![A-Za-z\\{_])N\((?:t|T|0)\)`, 'N'], [String.raw`(?<![A-Za-z\\{_])b\((?:t|s)\)`, 'b'], [String.raw`(?<![A-Za-z\\{_])f_T|(?<![A-Za-z\\{_])f\(S\(T\)\)`, 'f'],
        [String.raw`(?<![A-Za-z\\{_])v\(t,\s*(?:s|S\(t\))\)|(?<![A-Za-z\\{_])v_(?:t|s|ss)`, 'v'], [String.raw`F\(T - t,\s*S\(t\)\)|F\(\\tau,\s*s\)`, 'Fts'],
        [String.raw`\\Delta(?:_0)?(?![A-Za-z])`, 'D'], [String.raw`\\Gamma`, 'G'], [String.raw`\\Theta`, 'Th'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`\\tau`, 'tau'],
        [String.raw`d_(?:\+|-|\\pm)(?:\^\\mu)?`, 'd'], [String.raw`\\Phi`, 'Phi'], [String.raw`\\varphi(?=\()`, 'phi'], [String.raw`\\varphi(?!\()`, 'phiv'], [String.raw`\\mathbb\{E\}\^(?:Q|P|N)`, 'E'], [String.raw`\\mathbf\{1\}`, 'one'], [String.raw`\\rho`, 'rho'],
        [String.raw`\\mathcal\{F\}_(?:t|s|T)`, 'HUF'], [String.raw`SF\((?:Z|0)\)`, 'SF'], [String.raw`(?<![A-Za-z\\{_])C(?:_0|_t)?(?:\((?:T,\s*f_T|X)\))?(?![A-Za-z])`, 'C'],
      ],
      terms: [
        ['Girszanov', 'Girsanov\'s theorem', 'Reweighted with an exponential density, a Wiener process becomes a Wiener process with drift (and vice versa).'], ['Radon–Nikodym', 'Radon–Nikodym derivative', 'dQ/dP: 𝔼^Q X = 𝔼ᴾ[(dQ/dP)X].'],
        ['equivalent measure', 'Equivalent measure', 'It has the same null sets: P(A) = 0 ⇔ Q(A) = 0.'], ['equivalent martingale measure', 'Equivalent martingale measure', 'A measure equivalent to P under which discounted prices are martingales.'],
        ['density process', 'Density process', 'L(t) = 𝔼ᴾ(dQ/dP | 𝓕ₜ), a non-negative martingale.'], ['Doléans', 'Doléans exponential', '𝓔(X) = e^{X − ½[X]}, the solution of dY = Y dX.'], ['stochastic exponential', 'Stochastic exponential', '𝓔(X) = e^{X − ½[X]}.'],
        ['Novikov', 'Novikov condition', '𝔼 exp(½[X](T)) < ∞ ⇒ 𝓔(X) is a true martingale.'], ['Kazamaki', 'Kazamaki condition', 'sup 𝔼 e^{X/2} < ∞ ⇒ 𝓔(X) is a martingale; a weaker condition than Novikov.'],
        ['market price of risk', 'Market price of risk (MPR)', 'θ = (μ − r)/σ: excess return per unit of risk.'], ['risk-neutral', 'Risk-neutral measure', 'Under it the expected return of every asset is r.'],
        ['unit of account', 'Numéraire (unit of account)', 'A self-financing portfolio with a positive price, in whose units we measure prices.'], ['numéraire', 'Numéraire', 'The asset used as the unit of measurement of prices.'],
        ['self-financing', 'Self-financing strategy', 'dV = β dB + γ dS: there is no external cash flow.'], ['admissible', 'Admissible strategy', 'A self-financing strategy whose loss is bounded from below.'], ['doubling', 'Doubling strategy', 'Doubling the stake after a loss: a sure gain, but with an unlimited risk of loss.'],
        ['martingale representation', 'Martingale representation theorem', 'In a Wiener filtration every square-integrable martingale is a Wiener integral.'], ['complete market', 'Complete market', 'Every claim can be replicated.'],
        ['replicates', 'Replication', 'Producing the payoff with a self-financing strategy.'], ['delta hedg', 'Delta hedging', 'Holding Δ = ∂V/∂S shares, with continuous rebalancing.'], ['Feynman–Kac', 'Feynman–Kac-formula', 'The solution of a parabolic PDE as the expected value of a diffusion.'],
        ['Black–Scholes equation', 'Black–Scholes equation', 'v_t + rs v_s + ½σ²s² v_ss − rv = 0.'], ['unit invariance', 'Unit invariance lemma', 'Self-financing does not depend on the numéraire in which we measure prices.'],
        ['stochastic volatility', 'Stochastic volatility', 'A randomly changing σ; it typically gives an incomplete market.'], ['implied volatility', 'Implied volatility', 'The σ at which the BS formula gives the market price.'],
        ['realised volatility', 'Realised volatility', 'The standard deviation of the log returns that actually occurred.'], ['actual volatility', 'Actual (realised) volatility', 'The standard deviation of the log returns that actually occurred.'],
        ['importance sampling', 'Importance sampling', 'A Monte Carlo method: we simulate under another measure and weight with the density.'], ['Sharpe ratio', 'Sharpe ratio', '(μ − r)/σ.'], ['local martingale', 'Local martingale', 'When stopped it is a martingale; it is not necessarily one itself.'],
        ['supermartingale', 'Supermartingale', '𝔼(X(t) | 𝓕ₛ) ≤ X(s): it does not grow on average.'], ['Cholesky', 'Cholesky decomposition', 'Writing a positive definite matrix as the product of a lower triangular matrix and its transpose.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizGir(c.querySelector('#viz-gir')); vizMPR(c.querySelector('#viz-mpr')); vizHedge(c.querySelector('#viz-hedge')); vizPDE(c.querySelector('#viz-pde')); vizMulti(c.querySelector('#viz-multi'));
      wireJumps(c);
    },
  };
})();
