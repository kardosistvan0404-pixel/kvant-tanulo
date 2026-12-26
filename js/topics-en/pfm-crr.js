/* English version of js/topics/pfm-crr.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normPdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s;
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // log-faktoriális táblázat a binomiális valószínűségekhez (nagy N-nél is stabil)
  const LF = [0]; for (let i = 1; i <= 2000; i++) LF.push(LF[i - 1] + Math.log(i));
  const lbin = (n, k) => LF[n] - LF[k] - LF[n - k];
  const pmf = (n, k, p) => (p <= 0 ? (k === 0 ? 1 : 0) : p >= 1 ? (k === n ? 1 : 0) : Math.exp(lbin(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  // CRR paraméterezés: h = T/N, r_N = rT/N, 1 + b = (1 + r_N)e^{σ√h}, 1 + a = (1 + r_N)e^{−σ√h}
  function crr(S0, K, sig, r, T, N, q = 0) {
    const h = T / N, rN = r * h, u = (1 + rN) * Math.exp(sig * Math.sqrt(h)), d = (1 + rN) * Math.exp(-sig * Math.sqrt(h));
    const ps = ((1 + rN) - d) / (u - d), pp = ps * u / (1 + rN), disc = Math.pow(1 + rN, -N);
    const x = Math.log(K / (S0 * Math.pow(d, N))) / Math.log(u / d), s0 = Math.max(0, Math.floor(x) + 1);
    let A = 0, Bq = 0; for (let s = Math.min(s0, N + 1); s <= N; s++) { A += pmf(N, s, pp); Bq += pmf(N, s, ps); }
    const call = S0 * A - K * disc * Bq, put = call - S0 + K * disc;
    return { h, rN, u, d, b: u - 1, a: d - 1, ps, pp, disc, x, s0, A, Bq, call, put };
  }
  function bs(S, K, sig, r, tau, q = 0) {
    if (tau <= 1e-12) return { call: Math.max(S - K, 0), put: Math.max(K - S, 0), d1: S > K ? Infinity : -Infinity, d2: S > K ? Infinity : -Infinity };
    const d1 = (Math.log(S / K) + (r - q + sig * sig / 2) * tau) / (sig * Math.sqrt(tau)), d2 = d1 - sig * Math.sqrt(tau);
    return { d1, d2, call: S * Math.exp(-q * tau) * normCdf(d1) - K * Math.exp(-r * tau) * normCdf(d2), put: K * Math.exp(-r * tau) * normCdf(-d2) - S * Math.exp(-q * tau) * normCdf(-d1) };
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    conv: { w: 900, h: 300, aria: 'Conversion arbitrage: enforcing put–call parity',
      nodes: { M: party(125, 70, 'Options market', 'call 10.45, put 5.57', 'mkt', 200), E: party(450, 70, 'Market maker', 'conversion', 'me', 200), K: party(785, 70, 'Bank', 'r = 5% (continuous)', 'bank', 180), R: party(450, 235, 'Stock market', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'E', to: 'M', label: 'sells the call: +10.45', color: 'c3', lane: -1 }, { from: 'M', to: 'E', label: 'buys the put: −5.57', color: 'c2', lane: -1 },
        { from: 'K', to: 'E', label: 'loan 95.12', color: 'c1', lane: -1 }, { from: 'E', to: 'K', label: 'T-ben 100', color: 'c4', lane: -1 },
        { from: 'R', to: 'E', label: '1 share: −100', color: 'c4' }],
      caption: 'Conversion: buying the share, buying the put and selling the call with the same strike K = 100. At T we sell the share for 100 in any case (if S(T) &gt; 100, the buyer of the call exercises; if it is smaller, we exercise the put), and the loan of 100 can be repaid from this. Today: +10.45 − 5.57 − 100 + 95.12 = 0. If the call were more expensive, today\'s balance would be positive: arbitrage. This is how the market enforces the parity C − P = S − K·e^(−rT).' },
    synf: { type: 'cf', n: 1, w: 760, rowH: 118, left: 240, right: 120, ticks: ['0', 'T (if S(T) = 115)'],
      rows: [{ name: 'Long call (K = 100)', sub: 'premium (−), payoff (+)', flows: [{ t: 0, v: -10.45, text: '−10.45' }, { t: 1, v: 15, text: '+15.00' }] },
        { name: 'Short put (K = 100)', sub: 'premium (+), payoff (−)', flows: [{ t: 0, v: 5.57, text: '+5.57' }] },
        { name: 'Together: synthetic forward', sub: 'C − P today, S(T) − K at expiry', flows: [{ t: 0, v: -4.88, text: '−4.88 = −(S₀ − K·e^(−rT))', color: 'c4' }, { t: 1, v: 15, text: '+15.00 = S(T) − K', color: 'c4' }] }],
      caption: 'A long call and a short put (same K and T) together are exactly like a forward purchase at the price K: at expiry they pay S(T) − K whatever S(T) is (if S(T) &lt; K, 0 on the call and a loss of K − S(T) on the put). Today\'s value of a forward purchase is S₀ − K·e^(−rT) = 4.88; this is why C − P = 4.88 has to hold. The numbers: S₀ = 100, σ = 20%, r = 5%, T = 1 year (Black–Scholes).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 5</p>
  <h1>The Cox–Ross–Rubinstein model and the limit to the Black–Scholes formula</h1>
  <p class="hero-lead">In the binary market the price of the European call option can also be written with a closed formula: the weighted difference of two binomial tail probabilities. If we make the trading times denser and denser and scale the returns per step with the square root of time, then by the central limit theorem the binomial distribution smooths into a normal one, and the CRR formula becomes exactly the Black–Scholes formula. On the way we also derive put–call parity, which connects the prices of the call and the put independently of the model.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{C = S_0\,\Psi(s_0; T, p') - \frac{K}{(1+r)^T}\,\Psi(s_0; T, p^*)} \ \xrightarrow{N \to \infty}\ \htmlClass{c-prem}{S_0\Phi(d_+) - Ke^{-rT}\Phi(d_-)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>CRR: binomial tail probabilities</span><span><i class="c-prem-bg"></i>Black–Scholes: normal distribution function</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-keplet"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="40" width="10" height="16" fill="currentColor" opacity=".45"/><rect x="30" y="26" width="10" height="30" fill="currentColor" opacity=".45"/><rect x="46" y="16" width="10" height="40" fill="currentColor" opacity=".45"/><rect x="62" y="22" width="10" height="34" fill="var(--hero-accent)"/><rect x="78" y="36" width="10" height="20" fill="var(--hero-accent)"/><rect x="94" y="48" width="10" height="8" fill="var(--hero-accent)"/></svg><b>1. CRR formula</b><span>s ≥ s₀ tail</span></a></li>
    <li><a href="#c-paritas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 H60 L110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 10 L60 50 H110" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>2. Parity</b><span>C − P = S − K·e^(−rT)</span></a></li>
    <li><a href="#c-hatar"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 56, 45 10, 60 10 C 75 10, 80 56, 110 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. The limit</b><span>CLT for triangular arrays</span></a></li>
    <li><a href="#c-bs"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 50 54, 70 40, 110 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 H60 L110 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 4"/></svg><b>4. BS formula</b><span>limiting cases, dividend</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-keplet">CRR formula</a><a href="#c-paritas">Put–call parity</a><a href="#c-hatar">The limit</a><a href="#c-bs">BS formula</a><a href="#c-folyamat">In practice</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears. The structure of the tree and backward induction are shown in the <a href="#/bnp/crr">CRR chapter</a> of Introduction to Numerical Finance.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Binomial distribution</b><i>number of successes</i><p>Out of T independent trials, each a “success” with probability p, the number of successes s is binomial: $P(s) = \binom{T}{s}p^s(1-p)^{T-s}$. Here success is an up step; S(T) depends only on s, not on the order.</p></div>
  <div><b>Tail probability</b><i>Ψ(s₀; T, p)</i><p>$\Psi(s_0; T, p) = P(s \ge s_0) = \sum_{s=s_0}^{T}\binom{T}{s}p^s(1-p)^{T-s}$: the probability that there are at least $s_0$ up steps. In the CRR formula this takes over the role of the normal distribution function.</p></div>
  <div><b>Integer part</b><i>[x], floor</i><p>The largest integer not larger than x: [2.7] = 2, [−0.3] = −1. The threshold $s_0$ is the smallest integer for which the call is in the money.</p></div>
  <div><b>Continuous compounding</b><i>interest at every moment</i><p>If the annual interest rate r is credited in N equal instalments of $r/N$ each, a unit becomes $(1 + r/N)^N$ in a year, which tends to $e^r$ as $N \to \infty$. Over T years it is $e^{rT}$, and the discount factor is $e^{-rT}$.</p></div>
  <div><b>Volatility</b><i>σ</i><p>The annualised standard deviation of the log return of the share. If a year consists of N steps and the steps are independent, the standard deviation of one step is $\sigma/\sqrt{N}$: the standard deviation grows with the square root of time. This is why we scale the steps with $\sqrt{h}$.</p></div>
  <div><b>Convergence in distribution</b><i>of the distribution functions</i><p>$Z_N \xrightarrow{d} Z$ if their distribution functions tend to each other (at the points of continuity). For the convergence of the expected values uniform integrability is also needed; the notes do not prove this.</p></div>
  <div><b>Central limit theorem for triangular arrays</b><i>CLT</i><p>If for every N $Y_{N,1}, \dots, Y_{N,N}$ are independent and identically distributed (but the distribution can depend on N), $N\,\mathbb{E}Y_{N,k} \to m$ and $\mathbb{D}^2Y_{N,k} = \sigma^2/N + o(1/N)$, then $\sum_k Y_{N,k} \xrightarrow{d} \mathcal{N}(m, \sigma^2)$.</p></div>
  <div><b>Big O, little o</b><i>O(·), o(·)</i><p>$O(1/N)$: at most a constant times 1/N in size; $o(1/N)$: it vanishes faster than 1/N (divided by 1/N it tends to 0). We denote the remainder terms of Taylor expansions in this way.</p></div>
  <div><b>Standard normal distribution function</b><i>Φ</i><p>$\Phi(x) = P(X \le x)$ if $X \sim \mathcal{N}(0, 1)$; $\varphi$ is its density function. Symmetry: $1 - \Phi(x) = \Phi(-x)$.</p></div>
  <div><b>Put–call parity</b><i>the link between call and put</i><p>For the same K and T the difference between the prices of the European call and put is the value of the forward purchase: $C - P = S_0 - K(1+r)^{-T}$ (continuously: $S_0 - Ke^{-rT}$). It uses only the absence of arbitrage, no model.</p></div>
  <div><b>Dividend yield</b><i>q</i><p>If the share pays a dividend continuously, at a rate of q times the price, the holder receives this much more, and the price of the share grows by this much less. In the formula $S_0$ is replaced by $S_0e^{-qT}$.</p></div>
</div>

<h3>A little history</h3>
<p>The binomial model was published by John Cox, Stephen Ross and Mark Rubinstein in 1979 (“Option pricing: a simplified approach”), with the aim of showing the essence of the Black–Scholes theory with elementary mathematics; William Sharpe's textbook already used the idea in 1978, and Rendleman and Bartter gave a similar model in the same year as Cox, Ross and Rubinstein. The paper showed that with denser steps the binomial price tends to the Black–Scholes price, and that the American option can also be priced on the tree. Put–call parity was formulated by Hans Stoll in 1969, even before the Black–Scholes formula. In the proof of the limit the notes follow the book of Robert Elliott and Ekkehard Kopp, which is also available in Hungarian.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Two probabilities, two terms</strong><p>The price of the call is $S_0$ times the probability of exercise under a “share measure”, minus the discounted K times the same probability under the martingale measure. The BS formula has the same structure.</p></div>
  <div class="tile t2"><strong>Square-root scaling</strong><p>If the step size is h, the return per step is $\pm\sigma\sqrt{h}$. After N steps the variance $N\sigma^2h = \sigma^2T$ then remains finite, and the CLT gives a normal distribution.</p></div>
  <div class="tile t3"><strong>The drift does not matter</strong><p>Neither the CRR nor the BS price depends on the expected return of the share, only on the volatility and the interest rate. The shift under the martingale measure is $-\sigma^2T/2$, not the real μ.</p></div>
</div>

<details class="derive"><summary>Derivation: the CRR formula from the binomial sum</summary>
<p><b>1. The price as an expected value.</b> In the binary market $S(T) = S(0)(1+b)^s(1+a)^{T-s}$, where s is the number of up steps, with a binomial distribution $(T, p^*)$ under P*. The fair price of the European claim is</p>
$$C_{f_T} = \frac{1}{(1+r)^T}\sum_{s=0}^{T}f\big(S(0)(1+b)^s(1+a)^{T-s}\big)\binom{T}{s}(p^*)^s(1-p^*)^{T-s}, \qquad p^* = \frac{r-a}{b-a}$$
<p><b>2. The threshold.</b> For the vanilla call $f_T(s) = \max\big(0,\ S(0)(1+a)^T\big(\tfrac{1+b}{1+a}\big)^s - K\big)$. This is positive exactly if</p>
$$s \gt \frac{\log\frac{K}{S(0)(1+a)^T}}{\log\frac{1+b}{1+a}}, \qquad s_0 = \Big[\frac{\log\frac{K}{S(0)(1+a)^T}}{\log\frac{1+b}{1+a}}\Big] + 1$$
<p><b>3. Splitting.</b> In the terms with $s \ge s_0$ the maximum can be dropped, and the sum falls into two parts:</p>
$$C = S(0)\sum_{s=s_0}^{T}\binom{T}{s}\Big(\frac{(1+b)p^*}{1+r}\Big)^s\Big(\frac{(1+a)(1-p^*)}{1+r}\Big)^{T-s} - \frac{K}{(1+r)^T}\sum_{s=s_0}^{T}\binom{T}{s}(p^*)^s(1-p^*)^{T-s}$$
<p><b>4. A second probability.</b> Let $p' = p^*(1+b)/(1+r)$. Since $p^*(1+b) + (1-p^*)(1+a) = 1 + r$ (this is precisely the martingale condition), $1 - p' = (1-p^*)(1+a)/(1+r)$, so p' is a probability too, and the first sum is a binomial tail probability:</p>
$$C = S_0\,\Psi(s_0; T, p') - K(1+r)^{-T}\,\Psi(s_0; T, p^*)$$
<p>This is the Cox–Ross–Rubinstein pricing formula. p' is the up-step probability of the measure in which not the bond but the share is the unit of money (numéraire); this is the first example of a change of measure, the discrete forerunner of Girsanov's theorem.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The assumptions of the binary market: independent, two-valued returns, −1 &lt; a &lt; r &lt; b, self-financing, no costs.</b> The uniqueness of the martingale measure and replicability come from these; the CRR formula is only the calculation of the expected value under P*.</p>
<p><b>2. The claim is European and depends only on S(T).</b> It is then enough to follow the number of up steps (the tree recombines), and the price is a binomial sum. This is not so for a path-dependent or American claim (see Chapter 3).</p>
<p><b>3. In the refinement the interest rate is spread evenly: $r_N = rT/N$.</b> Then $(1 + r_N)^N \to e^{rT}$: in the limit we obtain continuous compounding.</p>
<p><b>4. We scale the returns with the square root of the step size: $1 + b_N = (1+r_N)e^{\sigma\sqrt{h}}$, $1 + a_N = (1+r_N)e^{-\sigma\sqrt{h}}$.</b> This keeps the total variance finite and positive. With linear scaling (proportional to h) the standard deviation would vanish and the share would become a bond; with a coarser scaling it would explode. The symmetric form is a small restriction: another choice would only add a linear drift, which does not change the price.</p>
<p><b>5. In the limit the expected value and the limiting distribution can be interchanged (uniform integrability).</b> The CLT gives only the convergence of the distributions; the notes do not prove this technical step, but for the put, whose payoff is bounded, it is immediate, and the call follows from parity.</p>
<p><b>6. The volatility and the interest rate are constant.</b> The Black–Scholes formula rests on this. In reality the market uses a different (implied) volatility for every strike: this is the volatility smile.</p>
</div>
</section>

<section class="sec" id="c-keplet">
<h2><span class="num">1</span>The structure of the CRR pricing formula</h2>
<p>The two terms of the formula calculate the probability of the same event, $\{s \ge s_0\}$, that is, that the call is in the money at expiry, under two different probabilities. The second term is the discounted expected value of paying the strike: under P* we pay K with probability $\Psi(s_0; T, p^*)$. The first term is the expected value of the share received, but it is more convenient to write this under the measure p', because the value of the share itself depends on how many up steps there were. In the Black–Scholes formula $\Phi(d_-)$ and $\Phi(d_+)$ are exactly the limits of these probabilities.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The threshold</span>$$s_0 = \Big[\frac{\log\big(K/(S_0(1+a)^T)\big)}{\log\big((1+b)/(1+a)\big)}\Big] + 1$$<p>The smallest number of up steps for which $S(T) \gt K$.</p></div>
  <div class="fcard"><span class="flabel">The two measures</span>$$p^* = \frac{r-a}{b-a}, \qquad p' = \frac{p^*(1+b)}{1+r}$$<p>$p' \gt p^*$: the “share measure” gives a larger weight to the up step, because there is more share value on the up branch.</p></div>
  <div class="fcard"><span class="flabel">The put in the same way</span>$$P = K(1+r)^{-T}\big(1 - \Psi(s_0; T, p^*)\big) - S_0\big(1 - \Psi(s_0; T, p')\big)$$<p>The put pays if $s \lt s_0$; this also follows from put–call parity.</p></div>
</div>
<div class="viz" id="viz-formula"></div>
</section>

<section class="sec" id="c-paritas">
<h2><span class="num">2</span>Put–call parity</h2>
<p>There is a simple, model-independent relationship between the prices of the vanilla put and call. Since $(K - S)^+ = (S - K)^+ - S + K$ for every S, and the discounted share price is a P*-martingale ($\mathbb{E}^*\tilde{S}(T) = S_0$):</p>
<div class="fcard wide">$$C^{\text{put}} = \frac{\mathbb{E}^*\big[(S(T) - K)^+ - S(T) + K\big]}{(1+r)^T} = C^{\text{call}} - S_0 + \frac{K}{(1+r)^T} = C^{\text{call}} - (S_0 - \tilde{K})$$<p>Here $\tilde{K} = K(1+r)^{-T}$ is the discounted strike. With continuous compounding $C - P = S_0 - Ke^{-rT}$. The right-hand side is today's value of a forward purchase at the price K: a long call and a short put together are a synthetic forward.</p></div>
<p>In the market arbitrageurs enforce the parity. If the call is expensive relative to parity, they enter into a “conversion”: they buy the share and the put, sell the call, and fund it with a loan; if it is cheap, they do the opposite (“reversal”).</p>
<div class="deal" data-deal="conv"></div>
<div class="deal" data-deal="synf"></div>
</section>

<section class="sec" id="c-hatar">
<h2><span class="num">3</span>Making trading denser: the limit of the CRR price</h2>
<p>We divide the period [0, T] into N equal parts, the step size is $h = T/N$, and the trading times are h, 2h, …, Nh. We spread the interest rate evenly, $r_N = rT/N$, so $(1 + r_N)^N \to e^{rT}$. We scale the returns with the square root of the step size:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Scaling</span>$$\log\frac{1+b_N}{1+r_N} = \sigma\sqrt{h}, \qquad \log\frac{1+a_N}{1+r_N} = -\sigma\sqrt{h}$$<p>With a Taylor expansion $1 + b_N = 1 + \sigma\sqrt{T/N} + O(1/N)$: the time scale changes by a factor of 1/N, the “value scale” by $1/\sqrt{N}$, as in going from the random walk to Brownian motion.</p></div>
  <div class="fcard"><span class="flabel">Discounted steps</span>$$\frac{\tilde{S}(t_{N,k})}{\tilde{S}(t_{N,k-1})} = \frac{1 + \rho_N(t_{N,k})}{1 + r_N} = e^{Y_{N,k}}, \quad Y_{N,k} = \pm\sigma\sqrt{h}$$<p>The discounted price is the exponential of a “compressed walk”: $\tilde{S}_N(T) = S_0e^{Z_N}$, $Z_N = \sum_k Y_{N,k}$.</p></div>
  <div class="fcard"><span class="flabel">The martingale measure</span>$$p^*_N = \frac{1}{1 + e^{\sigma\sqrt{h}}} \to \frac{1}{2}$$<p>In this parametrisation p* does not depend on the interest rate and is only slightly smaller than 1/2: this small deviation gives the shift $-\sigma^2T/2$.</p></div>
</div>
<details class="derive"><summary>Derivation: the expected value and variance of $Z_N$, the conditions of the CLT</summary>
<p><b>1. Variance.</b> $Y_{N,k}^2 \equiv \sigma^2h$, so $\mathbb{E}^*Y_{N,k}^2 = \sigma^2T/N$, and $\mathbb{D}^2Y_{N,k} = \sigma^2T/N - (\mathbb{E}^*Y_{N,k})^2 = \sigma^2T/N + o(1/N)$, because the expected value is $O(1/N)$.</p>
<p><b>2. Expected value.</b> Let $c = e^{\sigma\sqrt{h}}$. Then $1 + b_N = (1+r_N)c$, $1 + a_N = (1+r_N)/c$, and</p>
$$p^*_N = \frac{r_N - a_N}{b_N - a_N} = \frac{1 - 1/c}{c - 1/c} = \frac{1}{1+c}, \qquad \mathbb{E}^*Y_{N,k} = (2p^*_N - 1)\sigma\sqrt{h} = \frac{1 - c}{1 + c}\,\sigma\sqrt{h}$$
<p>With a Taylor expansion $c = 1 + \sigma\sqrt{h} + O(h)$, so $\frac{1-c}{1+c} = \frac{-\sigma\sqrt{h} + O(h)}{2 + O(\sqrt{h})}$, and</p>
$$N\cdot\mathbb{E}^*Y_{N,k} = N\cdot\frac{-\sigma^2T/N + O(N^{-3/2})}{2 + O(N^{-1/2})} \longrightarrow -\frac{\sigma^2}{2}T$$
<p><b>3. The CLT.</b> Both conditions hold, so $Z_N \xrightarrow{d} \mathcal{N}\big(-\tfrac{\sigma^2}{2}T,\ \sigma^2T\big)$. Notice that the expected value of the limiting distribution is negative. This is needed for $\mathbb{E}e^{Z} = e^{-\sigma^2T/2 + \sigma^2T/2} = 1$ to hold, that is, for the discounted price to remain a martingale.</p>
</details>
<p>The price of the call is thus $C_N = \mathbb{E}^*\big(S_0e^{Z_N} - K(1+r_N)^{-N}\big)^+$, and (with uniform integrability) its limit is the expected value under the normal limiting distribution:</p>
<div class="fcard wide">$$C = \int_{-\infty}^{\infty}\big(S_0e^{x} - e^{-rT}K\big)^+\varphi_{-\frac{\sigma^2T}{2},\,\sigma^2T}(x)\,dx = \int_{-\infty}^{\infty}\Big(S_0e^{-\frac{\sigma^2}{2}T + \sigma\sqrt{T}x} - e^{-rT}K\Big)^+\frac{1}{\sqrt{2\pi}}e^{-\frac{x^2}{2}}dx$$<p>In the second form, with the substitution $Z = \sigma\sqrt{T}X - \sigma^2T/2$, we integrate with respect to a standard normal X.</p></div>
<details class="derive"><summary>Derivation: calculating the integral, and from it the Black–Scholes formula</summary>
<p><b>1. Where is the integrand positive?</b> If $\sigma\sqrt{T}x - \frac{\sigma^2}{2}T \gt \log\frac{K}{S_0} - rT$, that is, if</p>
$$x \gt \gamma = \frac{\log\frac{K}{S_0} + \big(\frac{\sigma^2}{2} - r\big)T}{\sigma\sqrt{T}}$$
<p><b>2. The two terms.</b> The second term is $Ke^{-rT}(1 - \Phi(\gamma))$. In the first one we can complete the square in the exponent: $-\frac{x^2}{2} + \sigma\sqrt{T}x - \frac{\sigma^2T}{2} = -\frac{1}{2}(x - \sigma\sqrt{T})^2$, so the integrand is a normal density with expected value $\sigma\sqrt{T}$:</p>
$$C = S_0\int_\gamma^\infty\frac{1}{\sqrt{2\pi}}e^{-\frac{1}{2}(x - \sigma\sqrt{T})^2}dx - Ke^{-rT}\big(1 - \Phi(\gamma)\big) = S_0\big(1 - \Phi(\gamma - \sigma\sqrt{T})\big) - Ke^{-rT}\big(1 - \Phi(\gamma)\big)$$
<p><b>3. The notation d±.</b> $\gamma = -d_-$ and $\gamma - \sigma\sqrt{T} = -d_+$, where</p>
$$d_\pm = \frac{\log\frac{S_0}{K} + \big(r \pm \frac{\sigma^2}{2}\big)T}{\sigma\sqrt{T}}, \qquad 1 - \Phi(-d) = \Phi(d) \ \Longrightarrow\ C = S_0\Phi(d_+) - Ke^{-rT}\Phi(d_-)$$
<p>This is the Black–Scholes formula, and it is the value of the replicating portfolio at time 0. It does not depend on the expected return of the share, only on the volatility and the interest rate.</p>
</details>
<div class="viz" id="viz-conv"></div>
</section>

<section class="sec" id="c-bs">
<h2><span class="num">4</span>The Black–Scholes formula: at any time, limiting cases, dividend</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Value at t</span>$$V_\pi(t) = S_t\Phi(d_{t+}) - e^{-r(T-t)}K\Phi(d_{t-}), \quad d_{t\pm} = \frac{\log\frac{S(t)}{K} + \big(r \pm \frac{\sigma^2}{2}\big)(T-t)}{\sigma\sqrt{T-t}}$$<p>We treat the option as a contract concluded at t and settled at T. For this the continuous-time dynamics $dS = \mu S\,dt + \sigma S\,dw$ do not have to be known (we introduce them later).</p></div>
  <div class="fcard"><span class="flabel">Put from the parity</span>$$C^{\text{put}} = Ke^{-rT}\Phi(-d_-) - S_0\Phi(-d_+)$$<p>From $C^{\text{call}} - S_0 + Ke^{-rT}$, using $1 - \Phi(d) = \Phi(-d)$.</p></div>
  <div class="fcard"><span class="flabel">With a dividend yield</span>$$C = S_0e^{-qT}\Phi(d_+) - Ke^{-rT}\Phi(d_-), \quad d_\pm = \frac{\log\frac{S_0}{K} + \big(r - q \pm \frac{\sigma^2}{2}\big)T}{\sigma\sqrt{T}}$$<p>q can also be a transaction cost. The put: $Ke^{-rT}\Phi(-d_-) - S_0e^{-qT}\Phi(-d_+)$.</p></div>
</div>
<p><b>Limiting cases.</b> If $S_t$ is very large, $\Phi(d_{t\pm}) \to 1$, and $C_t \to S_t - Ke^{-r(T-t)}$: the price of a forward purchase, because exercise is almost certain. The same happens if $\sigma \to 0$ (and $S_t \gt Ke^{-r(T-t)}$): the share behaves like a bond. If $t \to T$ and $S_t \gt K$, then $d_{t\pm} \to \infty$ and $C_t \to S_t - K$; if $S_t \lt K$, $C_t \to 0$. In short: close to expiry the price of the option is practically its payoff.</p>
<div class="viz" id="viz-bs"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">5</span>How is the formula used in practice?</h2>
<ol class="steps">
  <li><span class="who">Market maker</span><b>Inputs.</b> The market maker collects the spot price ($S_0$), the time to expiry (T, in years), the risk-free rate (r, continuous), the expected dividend yield (q) and the strike (K).</li>
  <li><span class="who">Market maker</span><b>Volatility.</b> Since σ is the only input that cannot be observed, the market often quotes options not in money but in implied volatility: it gives the σ that produces the desired price when put into the BS formula.</li>
  <li><span class="who">Market maker</span><b>Price and hedge.</b> The price is calculated from the formula and hedged with $\Phi(d_+)$ shares, the delta ($e^{-qT}\Phi(d_+)$ with a dividend); for American or exotic products a binomial tree (CRR) or a numerical method is used.</li>
  <li><span class="who">Market maker and arbitrageurs</span><b>Parity check.</b> Put–call parity connects the prices of the call and the put; if they deviate, a conversion or a reversal can be entered into, so the two quotes are consistent with each other.</li>
  <li><span class="who">Clearing house, at expiry</span><b>Settlement.</b> For index options typically cash settlement with the intrinsic value, for share options delivery of the shares.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Both terms of the CRR formula use the probability p*.</b><p class="ok">✓ The first term is a tail probability under p' = p*(1 + b)/(1 + r); only the second uses p*.</p></div>
  <div class="bad"><b>✗ $\Phi(d_+)$ is the probability that the call will be in the money.</b><p class="ok">✓ Under the risk-neutral measure this is $\Phi(d_-)$; $\Phi(d_+)$ is the probability under the “share measure” (and the delta).</p></div>
  <div class="bad"><b>✗ In the limit the return per step is proportional to h.</b><p class="ok">✓ It is proportional to $\sqrt{h}$; only then does the variance remain finite and positive ($N\sigma^2h = \sigma^2T$).</p></div>
  <div class="bad"><b>✗ The expected value of the limiting distribution is 0.</b><p class="ok">✓ It is $-\sigma^2T/2$, so that $\mathbb{E}^*e^{Z} = 1$ holds (the discounted price is a martingale).</p></div>
  <div class="bad"><b>✗ Put–call parity is a consequence of the Black–Scholes model.</b><p class="ok">✓ It is model-independent: only the absence of arbitrage is needed (and European options with the same K and T). For American options only an inequality holds.</p></div>
  <div class="bad"><b>✗ The binomial price tends to the BS price monotonically.</b><p class="ok">✓ It oscillates: for even and odd N the strike falls at a different place relative to the grid of final prices. This is why the average of two neighbouring values of N is often taken.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>Derive the CRR formula from the binomial sum! What is the probability p', and why is it a probability?</summary>
<div class="ans">$C = (1+r)^{-T}\sum_{s \ge s_0}\binom{T}{s}(p^*)^s(1-p^*)^{T-s}(S_0(1+b)^s(1+a)^{T-s} - K)$. Rewriting the first part as $S_0\sum\binom{T}{s}p'^s(1-p')^{T-s}$, where $p' = p^*(1+b)/(1+r)$, and $1 - p' = (1-p^*)(1+a)/(1+r)$ because of the martingale condition; both are positive and their sum is 1.</div></details>
<details><summary>S₀ = 100, K = 100, a = −10%, b = 20%, r = 5%, T = 3. What are $s_0$ and the price of the call?</summary>
<div class="ans">$x = \log(100/72.9)/\log(1.2/0.9) = 0.3161/0.2877 = 1.099$, so $s_0 = 2$. $p^* = 0.5$, $p' = 0.5\cdot 1.2/1.05 = 0.5714$. $\Psi(2; 3, p') = 3\cdot 0.5714^2\cdot 0.4286 + 0.5714^3 = 0.6064$, $\Psi(2; 3, 0.5) = 0.5$. $C = 60.64 - 100\cdot 0.5/1.1576 = 17.45$ (agrees with the tree of Chapter 2).</div></details>
<details><summary>Derive put–call parity! Why is it model-independent?</summary>
<div class="ans">$(K - S)^+ = (S - K)^+ - S + K$; taking the discounted expected value and using $\mathbb{E}^*\tilde{S}(T) = S_0$, $P = C - S_0 + K(1+r)^{-T}$. Also with an arbitrage argument: buying a call + selling a put = a forward purchase, whose value is $S_0 - Ke^{-rT}$; this needs only the absence of arbitrage.</div></details>
<details><summary>How do we scale the returns in the refinement, and why with $\sqrt{h}$?</summary>
<div class="ans">$1 + b_N = (1 + r_N)e^{\sigma\sqrt{h}}$, $1 + a_N = (1 + r_N)e^{-\sigma\sqrt{h}}$. The variance of N steps $N\sigma^2h = \sigma^2T$ is then finite and positive; with steps proportional to h the variance would tend to 0, with $h^{1/4}$ to infinity.</div></details>
<details><summary>What is the limiting distribution of $Z_N$, and why is its expected value negative?</summary>
<div class="ans">$\mathcal{N}(-\sigma^2T/2, \sigma^2T)$. The discounted price $S_0e^{Z_N}$ is a martingale, so $\mathbb{E}^*e^{Z} = 1$ is needed; for a normal variable $\mathbb{E}e^Z = e^{m + s^2/2}$, which is 1 only if $m = -\sigma^2T/2$.</div></details>
<details><summary>What do we obtain for the price of the BS call if $S_t \to \infty$, if $\sigma \to 0$, and if $t \to T$?</summary>
<div class="ans">$S_t \to \infty$: $C_t \approx S_t - Ke^{-r(T-t)}$ (forward purchase). $\sigma \to 0$: $C_t \to (S_t - Ke^{-r(T-t)})^+$. $t \to T$: $C_t \to (S_T - K)^+$, the payoff.</div></details>
<details><summary>Write down the price of the BS put with a dividend yield!</summary>
<div class="ans">$P = Ke^{-rT}\Phi(-d_-) - S_0e^{-qT}\Phi(-d_+)$, $d_\pm = \big(\log(S_0/K) + (r - q \pm \sigma^2/2)T\big)/(\sigma\sqrt{T})$.</div></details>
</div>
</section>
`;

  // ---------- 1. A CRR-képlet szerkezete ----------
  function vizFormula(root) {
    const f = frame(root, 'The two tail probabilities of the CRR formula: P* and the “share measure” P′', 'Bars: the distribution of the number of up steps s after N steps, under P* (blue) and P′ (pink). To the right of the yellow line (s ≥ s₀) the call is in the money. The price of the call is S₀ · P′(s ≥ s₀) − K · (1 + r_N)⁻ᴺ · P*(s ≥ s₀). Parametrisation: h = T/N, r_N = rT/N, 1 + b = (1 + r_N) · exp(σ√h), 1 + a = (1 + r_N) · exp(−σ√h).');
    const sN = slider(f.ctr, { label: 'Number of steps N', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'Strike K', min: 60, max: 150, step: 1, value: 100, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatility σ (annual)', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r (annual, continuous)', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const sT = slider(f.ctr, { label: 'Term T (years)', min: 0.1, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const N = sN.value, K = sK.value, sig = sS.value, r = sR.value, T = sT.value, c = crr(100, K, sig, r, T, N), B = bs(100, K, sig, r, T);
      const w = Math.min(0.35, 0.8 / 2), ser = [];
      let ymax = 0;
      for (let s = 0; s <= N; s++) { const a1 = pmf(N, s, c.ps), a2 = pmf(N, s, c.pp); ymax = Math.max(ymax, a1, a2);
        ser.push({ type: 'segment', from: [s - w / 2, 0], to: [s - w / 2, a1], color: C1, width: Math.max(2, Math.min(14, 300 / (N + 1))) }, { type: 'segment', from: [s + w / 2, 0], to: [s + w / 2, a2], color: C2, width: Math.max(2, Math.min(14, 300 / (N + 1))) }); }
      ser.push({ type: 'vline', value: Math.min(c.s0, N + 0.5) - 0.5, color: C4, dash: '5 4', width: 2 });
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-0.8, N + 0.8], label: 'Number of up steps s', ticks: Math.min(N + 1, 10), format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, niceUp(ymax * 1.15, 0.05)], label: 'Probability', format: n2 },
        legend: [{ label: `P* (p* = ${n4(c.ps)})`, color: C1 }, { label: `P′ (p′ = ${n4(c.pp)})`, color: C2 }, { label: `threshold: s₀ = ${c.s0}`, color: C4 }], series: ser, tooltip: () => '' });
      f.out.innerHTML = `<span>s₀ = <b>${c.s0}</b></span><span>Ψ(s₀; N, p′) = <b>${n4(c.A)}</b></span><span>Ψ(s₀; N, p*) = <b>${n4(c.Bq)}</b></span><span>CRR call: <b>${n3(c.call)}</b></span><span>BS call: <b>${n3(B.call)}</b></span>`;
      explain(f.calc, null, [
        ['The parameters per step (h = T/N):', String.raw`h = ${F(c.h, 4)},\ r_N = ${F(c.rN, 5)}, \quad 1 + b = ${F(1 + c.rN, 5)}\,e^{${F(sig, 2)}\sqrt{${F(c.h, 4)}}} = ${F(c.u, 5)}, \quad 1 + a = ${F(c.d, 5)}`],
        ['The martingale measure and the “share measure”:', String.raw`p^* = \frac{r_N - a}{b - a} = ${F(c.ps, 5)}, \qquad p' = \frac{p^*(1+b)}{1+r_N} = \frac{${F(c.ps, 5)}\cdot ${F(c.u, 5)}}{${F(1 + c.rN, 5)}} = ${F(c.pp, 5)}`],
        ['The threshold: the smallest s for which \\(S_0(1+a)^N\\big(\\tfrac{1+b}{1+a}\\big)^s \\gt K\\):', String.raw`s_0 = \Big[\frac{\log\big(${F(K, 0)}/(100\cdot ${F(c.d, 5)}^{${N}})\big)}{\log(${F(c.u, 5)}/${F(c.d, 5)})}\Big] + 1 = [${F(c.x, 3)}] + 1 = ${c.s0}`],
        ['The two tail probabilities (the sums of the bars to the right of the yellow line), and the price from them:', String.raw`C = 100\cdot ${F(c.A, 4)} - ${F(K, 0)}\cdot ${F(c.disc, 4)}\cdot ${F(c.Bq, 4)} = ${F(c.call, 3)}`],
        ['Comparison with the Black–Scholes price (the limit). Increase N: the two distributions smooth into normal ones, and the CRR price approaches the BS price, oscillating around it; \\(\\Psi(s_0; N, p^*) \\to \\Phi(d_-)\\), \\(\\Psi(s_0; N, p\') \\to \\Phi(d_+)\\).', String.raw`d_+ = ${F(B.d1, 4)},\ \Phi(d_+) = ${F(normCdf(B.d1), 4)}; \quad d_- = ${F(B.d2, 4)},\ \Phi(d_-) = ${F(normCdf(B.d2), 4)}; \quad C_{BS} = ${F(B.call, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Konvergencia: a CHT és az ár ----------
  function vizConv(root) {
    const f = frame(root, 'The limit: the distribution of Z_N and the convergence of the CRR price', 'On the left the distribution of the discounted log return Z_N (the sum of the discounted log returns Y_N,k per step) after N steps (the height of the sticks is the probability divided by the grid distance, so that it can be compared with a density), and the limiting density N(−σ²T/2, σ²T) of the CLT. On the right the CRR call price for N = 1 … 150 and the BS price. S₀ = 100.');
    const sN = slider(f.ctr, { label: 'Number of steps N', min: 1, max: 150, step: 1, value: 12, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'Strike K', min: 70, max: 140, step: 1, value: 100, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const N = sN.value, K = sK.value, sig = sS.value, r = sR.value, T = 1, c = crr(100, K, sig, r, T, N), B = bs(100, K, sig, r, T), step = sig * Math.sqrt(T / N);
      const m = -sig * sig * T / 2, sd = sig * Math.sqrt(T), lo = m - 4 * sd, hi = m + 4 * sd, dens = [];
      for (let x = lo; x <= hi + 1e-9; x += (hi - lo) / 160) dens.push([x, normPdf((x - m) / sd) / sd]);
      const stems = [], atoms = []; let EZ = 0, EZ2 = 0;
      for (let s = 0; s <= N; s++) { const x = step * (2 * s - N), p = pmf(N, s, c.ps); EZ += p * x; EZ2 += p * x * x; if (x < lo || x > hi) continue; const y = p / (2 * step); stems.push({ type: 'segment', from: [x, 0], to: [x, y], color: C1, width: 2 }); atoms.push([x, y]); }
      const ymax = Math.max(...dens.map(d => d[1]), ...atoms.map(a => a[1]));
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'Z_N', format: n1, ticks: 5 }, y: { domain: [0, niceUp(ymax * 1.1, 0.5)], label: 'Density', format: n2 },
        legend: [{ label: 'Z_N (binomial)', color: C1 }, { label: 'N(−σ²T/2, σ²T)', color: C2 }], series: stems.concat([{ type: 'points', data: atoms, color: C1, r: 3, ring: false }, { type: 'line', data: dens, color: C2, width: 2.2, hover: false }]), tooltip: p => `x = ${n3(p[0])}: ${n3(p[1])}` });
      const pts = []; for (let n = 1; n <= 150; n++) pts.push([n, crr(100, K, sig, r, T, n).call]);
      const ys = pts.map(p => p[1]).concat(B.call), yLo = Math.min(...ys), yHi = Math.max(...ys), pad = Math.max(0.2, (yHi - yLo) * 0.15);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 152], label: 'N', format: n0, ticks: 5 }, y: { domain: [Math.max(0, yLo - pad), yHi + pad], label: 'Call price', format: n1 },
        legend: [{ label: 'CRR', color: C1 }, { label: 'Black–Scholes', color: C2 }, { label: 'the chosen N', color: C4, point: true }],
        series: [{ type: 'hline', value: B.call, color: C2, dash: '', width: 2 }, { type: 'line', data: pts, color: C1, width: 1.4 }, { type: 'points', data: [[N, c.call]], color: C4, r: 6 }], tooltip: p => `N = ${n0(p[0])}: ${n4(p[1])}` });
      f.out.innerHTML = `<span>N·𝔼*Y = <b>${n4(EZ)}</b> (limit: ${n4(m)})</span><span>𝔻²Z_N = <b>${n4(EZ2 - EZ * EZ)}</b> (limit: ${n4(sd * sd)})</span><span>CRR: <b>${n4(c.call)}</b>, BS: <b>${n4(B.call)}</b>, difference: <b>${n4(c.call - B.call)}</b></span>`;
      const cc = Math.exp(step);
      explain(f.calc, null, [
        ['The discounted log return of one step is \\(\\pm\\sigma\\sqrt{h}\\); in this parametrisation the martingale measure is \\(1/(1+c)\\), \\(c = e^{\\sigma\\sqrt{h}}\\):', String.raw`\sigma\sqrt{h} = ${F(sig, 2)}\sqrt{1/${N}} = ${F(step, 5)}, \qquad p^*_N = \frac{1}{1 + ${F(cc, 5)}} = ${F(1 / (1 + cc), 5)}`],
        ['The expected value of one step, and N times this, which tends to \\(-\\sigma^2T/2\\):', String.raw`\mathbb{E}^*Y_{N,k} = \frac{1 - c}{1 + c}\,\sigma\sqrt{h} = ${F((1 - cc) / (1 + cc) * step, 6)}, \qquad N\,\mathbb{E}^*Y_{N,k} = ${F(EZ, 5)} \ \to\ -\frac{${F(sig, 2)}^2}{2} = ${F(m, 5)}`],
        ['The variance: \\(Y^2 \\equiv \\sigma^2h\\), and subtracting the square of the expected value:', String.raw`\mathbb{D}^2Z_N = N\big(\sigma^2h - (\mathbb{E}^*Y)^2\big) = ${F(EZ2 - EZ * EZ, 5)} \ \to\ \sigma^2T = ${F(sd * sd, 5)}`],
        ['By the CLT \\(Z_N\\) tends to the normal limiting distribution (left chart), and the price of the call to the expected value under the limiting distribution, the BS price (right chart):', String.raw`C_N = ${F(c.call, 4)} \ \to\ C_{BS} = ${F(B.call, 4)}, \qquad C_N - C_{BS} = ${F(c.call - B.call, 4)}`],
        ['Notice the sawtooth oscillation in the right chart: as N grows, the grid of final prices “steps over” the strike, and the sign of the error alternates. The order of magnitude of the error is 1/N; this is why in practice the average of two neighbouring values of N or a smoothed tree is used.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. BS call és put, paritás, határesetek ----------
  function vizBS(root) {
    const f = frame(root, 'The Black–Scholes price as a function of the share price: limiting cases and put–call parity', 'On the left the price of the call, on the right that of the put (K = 100) as a function of the share price S, with the payoff at expiry and the arbitrage-free lower bound. Reduce the remaining time or the volatility: the price settles on the bound and on the payoff.');
    const sS = slider(f.ctr, { label: 'The share price examined S', min: 50, max: 170, step: 1, value: 110, format: n0 }, upd);
    const sV = slider(f.ctr, { label: 'Volatility σ', min: 0.01, max: 0.8, step: 0.01, value: 0.25, format: p0 }, upd);
    const sT = slider(f.ctr, { label: 'Remaining time T − t (years)', min: 0, max: 3, step: 0.05, value: 1, format: n2 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const sQ = slider(f.ctr, { label: 'Dividend yield q', min: 0, max: 0.08, step: 0.005, value: 0, format: p1 }, upd);
    const [L, R] = twin(f);
    const K = 100;
    function upd() {
      const S = sS.value, sig = sV.value, tau = sT.value, r = sR.value, q = sQ.value, xs = [];
      for (let x = 40; x <= 180; x += 1) xs.push(x);
      const cl = xs.map(x => [x, bs(x, K, sig, r, tau, q).call]), pu = xs.map(x => [x, bs(x, K, sig, r, tau, q).put]);
      const lbC = xs.map(x => [x, Math.max(x * Math.exp(-q * tau) - K * Math.exp(-r * tau), 0)]), lbP = xs.map(x => [x, Math.max(K * Math.exp(-r * tau) - x * Math.exp(-q * tau), 0)]);
      const payC = xs.map(x => [x, Math.max(x - K, 0)]), payP = xs.map(x => [x, Math.max(K - x, 0)]), B = bs(S, K, sig, r, tau, q);
      const yC = Math.max(...cl.map(p => p[1]), 80), yP = Math.max(...pu.map(p => p[1]), 60);
      draw(L, { width: 380, height: 300, autoFit: false, x: { domain: [40, 180], label: 'S', format: n0, ticks: 5 }, y: { domain: [0, niceUp(yC, 20)], label: 'Call price', format: n0 },
        legend: [{ label: 'BS call', color: C1 }, { label: 'payoff', color: MUTED }, { label: 'lower bound', color: C4 }],
        series: [{ type: 'line', data: payC, color: MUTED, width: 1.4, dash: '3 4', hover: false }, { type: 'line', data: lbC, color: C4, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: cl, color: C1, width: 2.6 }, { type: 'points', data: [[S, B.call]], color: C1, r: 6 }], tooltip: p => `S = ${n0(p[0])}: ${n3(p[1])}` });
      draw(R, { width: 380, height: 300, autoFit: false, x: { domain: [40, 180], label: 'S', format: n0, ticks: 5 }, y: { domain: [0, niceUp(yP, 20)], label: 'Put price', format: n0 },
        legend: [{ label: 'BS put', color: C2 }, { label: 'payoff', color: MUTED }, { label: 'lower bound', color: C4 }],
        series: [{ type: 'line', data: payP, color: MUTED, width: 1.4, dash: '3 4', hover: false }, { type: 'line', data: lbP, color: C4, width: 1.6, dash: '6 4', hover: false }, { type: 'line', data: pu, color: C2, width: 2.6 }, { type: 'points', data: [[S, B.put]], color: C2, r: 6 }], tooltip: p => `S = ${n0(p[0])}: ${n3(p[1])}` });
      const fwd = S * Math.exp(-q * tau) - K * Math.exp(-r * tau);
      f.out.innerHTML = `<span>Call: <b>${n3(B.call)}</b></span><span>Put: <b>${n3(B.put)}</b></span><span>C − P = <b>${n3(B.call - B.put)}</b></span><span>S·e^(−qτ) − K·e^(−rτ) = <b>${n3(fwd)}</b></span>`;
      const steps = tau > 0 ? [
        ['The values of d± (τ = T − t):', String.raw`d_\pm = \frac{\log\frac{${F(S, 0)}}{100} + \big(${F(r, 3)} - ${F(q, 3)} \pm \frac{${F(sig, 2)}^2}{2}\big)\cdot ${F(tau, 2)}}{${F(sig, 2)}\sqrt{${F(tau, 2)}}}: \quad d_+ = ${F(B.d1, 4)},\ d_- = ${F(B.d2, 4)}`],
        ['The values of the normal distribution function, and the price of the call:', String.raw`\Phi(d_+) = ${F(normCdf(B.d1), 4)},\ \Phi(d_-) = ${F(normCdf(B.d2), 4)}, \quad C = ${F(S, 0)}e^{-${F(q, 3)}\cdot ${F(tau, 2)}}\cdot ${F(normCdf(B.d1), 4)} - 100e^{-${F(r, 3)}\cdot ${F(tau, 2)}}\cdot ${F(normCdf(B.d2), 4)} = ${F(B.call, 3)}`],
        ['The put in the same way, with \\(\\Phi(-d)\\):', String.raw`P = 100e^{-${F(r, 3)}\cdot ${F(tau, 2)}}\cdot ${F(normCdf(-B.d2), 4)} - ${F(S, 0)}e^{-${F(q, 3)}\cdot ${F(tau, 2)}}\cdot ${F(normCdf(-B.d1), 4)} = ${F(B.put, 3)}`],
        ['Checking put–call parity: the difference is the value of the forward purchase.', String.raw`C - P = ${F(B.call, 3)} - ${F(B.put, 3)} = ${F(B.call - B.put, 3)} = Se^{-q\tau} - Ke^{-r\tau} = ${F(fwd, 3)}`],
        ['Limiting cases: for large S the call settles on the yellow bound (forward value), for small σ the whole curve settles on the bound, and for τ → 0 on the payoff. With a dividend (q > 0) the call is cheaper and the put more expensive, because the dividend goes to the shareholder, not to the holder of the option.', null],
      ] : [['At expiry (τ = 0) the price is the payoff: the call \\((S - K)^+\\), the put \\((K - S)^+\\), and the parity \\(C - P = S - K\\).', String.raw`C = ${F(B.call, 2)}, \quad P = ${F(B.put, 2)}, \quad C - P = ${F(B.call - B.put, 2)} = S - K`]];
      explain(f.calc, null, steps);
    }
    upd();
  }

  KT.topicsEn['pfm/crr'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        ps: ['p*', 'The probability of an up step under the martingale measure: (r − a)/(b − a).'], pp: ["p′", 'The probability of an up step under the “share measure”: p*(1 + b)/(1 + r).'],
        Psi: ['Ψ(s₀; T, p)', 'Binomial tail probability: P(s ≥ s₀) if s ~ Bin(T, p).'], s0: ['s₀', 'The threshold: the smallest number of up steps for which the call is in the money.'],
        s: ['s', 'The number of up steps (binomial).'], S: ['S(T), S_t, S₀', 'Share price.'], St: ['S̃', 'Discounted share price.'], K: ['K', 'Strike.'], Kt: ['K̃', 'Discounted strike: K(1 + r)^{−T}.'],
        r: ['r', 'Interest rate (annual and continuous in the refinement).'], rN: ['r_N', 'The interest rate of one step: rT/N.'], a: ['a, a_N', 'The return of the down step.'], b: ['b, b_N', 'The return of the up step.'], h: ['h', 'Step size: T/N.'],
        N: ['N', 'The number of steps in the interval [0, T].'], sig: ['σ', 'Volatility: the annualised standard deviation of the log return.'], Y: ['Y_N,k', 'The discounted log return of step k: ±σ√h.'], Z: ['Z_N', 'The sum of the discounted log returns: Σ_k Y_{N,k}.'],
        Phi: ['Φ', 'The standard normal distribution function.'], phi: ['φ', 'Normal density function.'], d: ['d±', 'd± = (log(S/K) + (r ± σ²/2)T)/(σ√T).'], gam: ['γ', 'The lower limit of the integration: −d₋.'],
        C: ['C', 'The price of the option.'], q: ['q', 'Continuous dividend yield.'], E: ['𝔼*', 'Expected value under the martingale measure.'], D2: ['𝔻²', 'Variance.'], fT: ['f_T', 'Claim (payoff).'], Vt: ['V_π(t)', 'The value of the replicating portfolio at t.'],
        N01: ['𝒩(m, σ²)', 'Normal distribution with expected value m and variance σ².'], c: ['c', 'c = e^{σ√h}.'],
      },
      symbols: [
        [String.raw`p\^\*_N|p\^\*`, 'ps'], [String.raw`p'`, 'pp'], [String.raw`\\Psi(?:\(s_0;\s*[TN],\s*(?:p'|p\^\*|p)\))?`, 'Psi'], [String.raw`s_0`, 's0'], [String.raw`\\tilde\{S\}(?:\((?:T|t_\{N,k(?:-1)?\})\)|_N\(T\))?`, 'St'], [String.raw`\\tilde\{K\}`, 'Kt'],
        [String.raw`(?<![A-Za-z\\{_])S_(?:0|t|T)|(?<![A-Za-z\\{_])S\((?:T|t|0)\)`, 'S'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`r_N`, 'rN'], [String.raw`a_N`, 'a'], [String.raw`b_N`, 'b'],
        [String.raw`\\sigma(?![A-Za-z])`, 'sig'], [String.raw`Y_\{N,k\}`, 'Y'], [String.raw`Z_N`, 'Z'], [String.raw`\\Phi`, 'Phi'], [String.raw`\\varphi(?:_\{[^{}]*\})?`, 'phi'], [String.raw`d_\{t(?:\+|-|\\pm)\}|d_(?:\+|-|\\pm)`, 'd'],
        [String.raw`\\gamma(?![A-Za-z])`, 'gam'], [String.raw`C\^\{\\text\{(?:put|call)\}\}|C_\{f_T\}|C_N|C_\{BS\}`, 'C'], [String.raw`\\mathbb\{E\}\^\*`, 'E'], [String.raw`\\mathbb\{D\}\^2`, 'D2'], [String.raw`f_T`, 'fT'], [String.raw`V_\\pi\(t\)`, 'Vt'], [String.raw`\\mathcal\{N\}`, 'N01'],
      ],
      terms: [
        ['binomial', 'Binomial distribution', 'The number of successes out of T independent trials with probability p.'], ['tail probabilit', 'Tail probability', 'P(s ≥ s₀).'],
        ['put–call parity', 'Put–call parity', 'C − P = S₀ − K·e^(−rT); model-independent, only the absence of arbitrage is needed.'], ['synthetic forward', 'Synthetic forward', 'Long call + short put with the same K and T.'],
        ['conversion', 'Conversion', 'Share + long put + short call: risk-free, enforces the parity.'], ['reversal', 'Reversal', 'The opposite of the conversion: short share + long call + short put.'],
        ['volatility', 'Volatility', 'The annualised standard deviation of the log return (σ).'], ['implied volatility', 'Implied volatility', 'The σ at which the BS formula gives the market price.'],
        ['central limit', 'Central limit theorem', 'The normalised sum of independent terms tends to a normal distribution (for triangular arrays too).'], ['convergence in distribution', 'Convergence in distribution', 'The pointwise convergence of the distribution functions (at the points of continuity).'],
        ['uniform integrability', 'Uniform integrability', 'A condition under which the convergence of the expected values also follows from convergence in distribution.'],
        ['dividend yield', 'Dividend yield', 'A dividend paid continuously in proportion to the price (q).'], ['continuous compounding', 'Continuous compounding', '(1 + r/N)^N → e^r.'],
        ['martingale measure', 'Martingale measure', 'The measure under which discounted prices are martingales.'], ['numéraire', 'Numéraire', 'The asset in whose units we measure prices.'], ['arbitrage', 'Arbitrage', 'Risk-free profit without initial capital.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizFormula(c.querySelector('#viz-formula')); vizConv(c.querySelector('#viz-conv')); vizBS(c.querySelector('#viz-bs'));
      wireJumps(c);
    },
  };
})();
