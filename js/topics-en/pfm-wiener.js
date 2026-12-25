/* English version of js/topics/pfm-wiener.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normPdf, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s;
  const niceDn = (v, s) => Math.floor(v / s) * s;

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

  // standard normális minták egy rögzített magból; a trajektóriát ezekből skálázzuk, így a csúszkák nem sorsolnak újra
  const gaussVec = (seed, m) => { const g = rng(seed), z = new Float64Array(m); for (let i = 0; i < m; i++) z[i] = normal(g); return z; };
  const cumPath = (z, h) => { const w = new Float64Array(z.length + 1), s = Math.sqrt(h); for (let i = 0; i < z.length; i++) w[i + 1] = w[i] + s * z[i]; return w; };
  const LF = [0]; for (let i = 1; i <= 2100; i++) LF.push(LF[i - 1] + Math.log(i));
  const bin = (n, k) => Math.exp(LF[n] - LF[k] - LF[n - k] - n * Math.LN2);
  const decimate = (w, T, maxPts) => { const M = w.length - 1, st = Math.max(1, Math.floor(M / maxPts)), out = []; for (let i = 0; i <= M; i += st) out.push([i / M * T, w[i]]); return out; };

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    gain: { type: 'cf', n: 3, w: 820, rowH: 118, left: 270, right: 110, ticks: ['t₀ (S = 100)', 't₁ (S = 102)', 't₂ (S = 99)', 't₃ (S = 101)'],
      rows: [{ name: 'Purchases and sales', sub: 'change in the number of shares, at the current price', flows: [{ t: 0, v: -50, text: '−50.00 (buy 0.5)' }, { t: 1, v: -20.4, text: '−20.40 (+0.2)' }, { t: 2, v: 29.7, text: '+29.70 (−0.3)' }, { t: 3, v: 40.4, text: '+40.40 (sell 0.4)' }] },
        { name: 'The terms of the Itô sum', sub: 'γᵢ₋₁ · (Sᵢ − Sᵢ₋₁)', flows: [{ t: 1, v: 1, text: '+1.00 = 0.5 · 2' }, { t: 2, v: -2.1, text: '−2.10 = 0.7 · (−3)' }, { t: 3, v: 0.8, text: '+0.80 = 0.4 · 2' }] }],
      caption: 'A trader holds 0.5, then 0.7, and finally 0.4 shares; the number is always decided at the beginning of the period, only on the basis of the prices already known (there is no interest). The upper row is the actual cash flow: its sum is −50 − 20.4 + 29.7 + 40.4 = −0.30. The lower row writes the same gain in the form “number held times change in price”: +1.0 − 2.1 + 0.8 = −0.30. The two sums always agree (Abel\'s rearrangement). If the trading times become denser, the sum of the lower row tends to the Itô integral: ∫ γ dS is the gain of the dynamic strategy. The number of shares has to be fixed at the left end point because at the moment of the decision nobody knows the future price.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 6</p>
  <h1>The Wiener process, the Itô integral and the Itô formula</h1>
  <p class="hero-lead">Continuous-time financial models are based on Brownian motion, also called the Wiener process: a random motion with a continuous but nowhere differentiable path of infinite length. Since we cannot integrate with respect to it in the usual way, Kiyosi Itô constructed a new integral, which is the exact mathematical counterpart of the trading gain. The new integral comes with a new chain rule: the Itô formula, in which the second-order term does not vanish, because $(dw)^2 = dt$. This gives the solution of geometric Brownian motion, the Black–Scholes equation and the change of measure of the next chapter.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{(dw)^2 = dt} \quad\Longrightarrow\quad \htmlClass{c-prem}{df(t, X) = \Big(f_t + a f_x + \tfrac{1}{2}\sigma^2 f_{xx}\Big)dt + \sigma f_x\,dw}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the rule of quadratic variation</span><span><i class="c-prem-bg"></i>Itô formula for a function of a process $dX = a\,dt + \sigma\,dw$</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-brown"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 34 L12 28 L16 36 L22 22 L27 30 L33 18 L38 27 L44 24 L49 38 L55 31 L60 44 L66 36 L72 40 L77 26 L83 33 L89 20 L95 29 L101 16 L107 25 L114 19" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>1. Brownian motion</b><span>independent normal increments</span></a></li>
    <li><a href="#c-kv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 L30 46 L50 40 L70 36 L90 34 L110 33" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 54 L30 40 L50 28 L70 18 L90 10 L110 4" stroke="currentColor" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 4"/></svg><b>2. Quadratic variation</b><span>Σ(Δw)² → T</span></a></li>
    <li><a href="#c-integral"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="30" width="18" height="26" fill="currentColor" opacity=".35"/><rect x="34" y="20" width="18" height="36" fill="currentColor" opacity=".35"/><rect x="56" y="36" width="18" height="20" fill="currentColor" opacity=".35"/><rect x="78" y="14" width="18" height="42" fill="currentColor" opacity=".35"/><path d="M12 30 h18 M34 20 h18 M56 36 h18 M78 14 h18" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. Itô integral</b><span>left end point, isometry</span></a></li>
    <li><a href="#c-ito"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 54, 70 40, 110 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 C 45 50, 75 34, 110 20" stroke="currentColor" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 4"/></svg><b>4. Itô-formula</b><span>+ ½ f″ dt</span></a></li>
    <li><a href="#c-sde"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L24 44 L40 38 L56 40 L72 30 L88 26 L104 18" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="24" cy="44" r="3" fill="var(--hero-accent)"/><circle cx="56" cy="40" r="3" fill="var(--hero-accent)"/><circle cx="88" cy="26" r="3" fill="var(--hero-accent)"/></svg><b>5. SDEs</b><span>strong solution, Euler–Maruyama</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-brown">Brownian motion</a><a href="#c-kv">Quadratic variation</a><a href="#c-integral">Itô integral</a><a href="#c-ito">Itô formula</a><a href="#c-sde">SDEs</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The first financial application of the Itô formula, the Black–Scholes equation, is presented in the <a href="#/bnp/bsm">Black–Scholes–Merton chapter</a> of Introduction to Numerical Finance; here we build up the set of tools.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Stochastic process, path</b><i>trajectory</i><p>A family of random quantities indexed by time: $X(t) = X(t, \omega)$. For a fixed t it is a random variable; for a fixed ω (one “outcome”) it is a function of time, which we call a path. A price chart is a single path.</p></div>
  <div><b>Filtration</b><i>$\mathcal{F}_t$</i><p>The information that can be known up to time t, a growing family of events: $\mathcal{F}_s \subseteq \mathcal{F}_t$ if $s \le t$. As time passes we know more, and we forget nothing.</p></div>
  <div><b>Adapted process</b><i>known at t</i><p>A process whose value at t can be calculated from the information available up to t ($\mathcal{F}_t$-measurable). A trading strategy is adapted because we see only the past, not the future.</p></div>
  <div><b>Martingale</b><i>a fair game</i><p>An adapted, integrable process for whose future value the best forecast today is today's value: $\mathbb{E}\big(X(t) \mid \mathcal{F}_s\big) = X(s)$ if $s \le t$. The winnings of a fair game; in Chapter 2 the discounted prices were like this.</p></div>
  <div><b>Independent, stationary increments</b><i>no memory</i><p>The changes over disjoint periods are independent of each other, and the distribution of the change over an interval depends only on the length of the interval, not on where it begins.</p></div>
  <div><b>Total variation, bounded variation</b><i>vertical path length</i><p>The total variation of a function is the supremum of the sums $\sum_i |f(t_i) - f(t_{i-1})|$ over all partitions: the vertical “path length” of the graph. If it is finite, the function is of bounded variation. Every continuously differentiable function is like this.</p></div>
  <div><b>Quadratic variation</b><i>$[X](t)$</i><p>The limit of the sum of squares of the increments as the partition is refined: $[X](t) = \lim \sum_i \big(X(t_i) - X(t_{i-1})\big)^2$. For a smooth function it is 0, for Brownian motion t. This is the key concept of this chapter.</p></div>
  <div><b>Riemann–Stieltjes integral</b><i>integration with respect to a function</i><p>$\int f\,dg$ is the limit of the approximating sums $\sum_i f(\tau_i)\big(g(t_i) - g(t_{i-1})\big)$, where $\tau_i$ is an arbitrary point of the i-th interval. It exists and is independent of the choice of $\tau_i$ if g is of bounded variation (and f is continuous).</p></div>
  <div><b>Mean-square convergence</b><i>convergence in $L^2$</i><p>$X_n \to X$ in $L^2$ if $\mathbb{E}(X_n - X)^2 \to 0$. Convergence in probability follows from this. We define the Itô integral in this sense.</p></div>
  <div><b>Modification</b><i>equal at every t</i><p>Y is a modification of X if $P\big(X(t) = Y(t)\big) = 1$ for every t. The distributions of the two processes are the same, but the properties of their paths (for example continuity) can differ; this is why the definition says that a continuous modification exists.</p></div>
  <div><b>Taylor-sor</b><i>Taylor expansion</i><p>For a smooth f, $f(x + \Delta x) = f(x) + f'(x)\Delta x + \tfrac{1}{2}f''(x)(\Delta x)^2 + \ldots$ The classical chain rule keeps only the first term because $(\Delta x)^2$ is negligible compared with $\Delta t$. For Brownian motion it is not.</p></div>
  <div><b>Lipschitz condition</b><i>bounded steepness</i><p>$|g(x) - g(y)| \le c\,|x - y|$ with a fixed c: the function is nowhere steeper than c. This is the usual condition for the existence and uniqueness of the solution of differential equations.</p></div>
</div>

<h3>A little history</h3>
<p>In 1828 the Scottish botanist Robert Brown described how particles from pollen grains floating in water dart about irregularly; the explanation came much later: the randomly moving molecules of the liquid collide with the particle. Surprisingly, the mathematical model was first brought to life by a financial question. Louis Bachelier, a student of Henri Poincaré, in his doctoral thesis defended in 1900 (“Théorie de la spéculation”), modelled the prices of the Paris stock exchange with independent, normally distributed increments, and recognised that the order of magnitude of the change in price is $\sqrt{\Delta t}$: in today's terms he defined Brownian motion. The work was not well received; Bachelier was given only the grade “honorable” and had to make do with a provincial university. In 1905, independently of Bachelier, Albert Einstein gave the state probabilities of the motion from the heat equation, but was not convinced that such a mathematical object exists. Its existence was proved by Norbert Wiener in 1923 by constructing the measure named after him. In the 1930s and 1940s Paul Lévy explored the fine structure of the paths, and Kiyosi Itô introduced the integral with respect to Brownian motion in 1944 and then the Itô formula in 1951. In 1965 Leonard Savage “rediscovered” Bachelier and criticised that the price can be negative in the model; in response Paul Samuelson introduced geometric Brownian motion, on which the option pricing theory of Black, Scholes and Merton was built in 1973.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Square-root-of-time scale</strong><p>The increment of Brownian motion over time h is $\mathcal{N}(0, h)$, so its order of magnitude is $\sqrt{h}$. For a small h $\sqrt{h} \gg h$: the motion is much more “nervous” than any smooth function, so it is not differentiable, and its path length is infinite.</p></div>
  <div class="tile t2"><strong>$(dw)^2 = dt$</strong><p>The order of magnitude of the squared increments, on the other hand, is h, and their sum is not random: it tends to T. The second-order term is therefore not negligible, and this gives the extra term of the Itô formula.</p></div>
  <div class="tile t3"><strong>Left end point = no looking into the future</strong><p>In the approximating sums the Itô integral takes the integrand at the beginning of the interval, just as a trader takes up a position before the change in price. This is why the integral is a martingale and the model of the trading gain.</p></div>
</div>

<details class="derive"><summary>Derivation: from the random walk to the heat equation (Einstein's reasoning)</summary>
<p><b>1. The random walk.</b> In every step a particle moves one up or down with probability 1/2 each. If $p_n(t)$ is the probability that it is at place n after t steps, then by the last step</p>
$$p_n(t + 1) = \tfrac{1}{2}p_{n-1}(t) + \tfrac{1}{2}p_{n+1}(t)$$
<p><b>2. Rescaling.</b> Let the step be $\Delta t = 1/n$ in time and $\Delta x = 1/\sqrt{n}$ in space, so $\Delta t = (\Delta x)^2$. Then $p_x(t + \Delta t) = \tfrac{1}{2}p_{x - \Delta x}(t) + \tfrac{1}{2}p_{x + \Delta x}(t)$. Let us subtract $p_x(t)$ from both sides and divide by $\Delta t$:</p>
$$\frac{p_x(t + \Delta t) - p_x(t)}{\Delta t} = \frac{1}{2}\cdot\frac{p_{x - \Delta x}(t) + p_{x + \Delta x}(t) - 2p_x(t)}{(\Delta x)^2}$$
<p><b>3. The limit.</b> The left side tends to the derivative with respect to time, the right side to the second derivative with respect to space:</p>
$$\frac{\partial}{\partial t}p(x, t) = \frac{1}{2}\,\frac{\partial^2}{\partial x^2}p(x, t)$$
<p>This is the heat (diffusion) equation. Its solution starting from 0 is the normal density $p(x, t) = \frac{1}{\sqrt{2\pi t}}e^{-x^2/(2t)}$: the distribution of Brownian motion at t is $\mathcal{N}(0, t)$. Note: if $\Delta x$ were proportional to $\Delta t$, the right side would tend to 0 and the particle would not move; the scaling $\Delta t = (\Delta x)^2$ is the only one that gives a non-trivial limit. The same $\sqrt{h}$ scaling appeared in the limit of the CRR model.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The paths are continuous (there is a continuous modification with probability 1).</b> This rules out jumps. Processes with jumps (for example the Poisson process) need a different concept of integral and a different Itô formula; in reality this may be needed because of price jumps caused by news.</p>
<p><b>2. The increments are independent and stationary.</b> The process has no memory: the past movement says nothing about the future direction. This is the mathematical counterpart of the efficient market; fractional Brownian motion, for example, violates it, and Itô calculus does not work there.</p>
<p><b>3. The increments are normal, and their variance is proportional to the length of the interval.</b> This gives the $\sqrt{t}$ scale and the rule $(dw)^2 = dt$. The proportionality of the variance is already forced by independence and stationarity (variances add up), and normality by continuity (Lévy's theorem).</p>
<p><b>4. The integrand is adapted (more precisely, progressively measurable).</b> The value at t of the process to be integrated must not depend on the future after t. Without this neither the martingale property nor the isometry holds, and in financial terms we would “look into the future”.</p>
<p><b>5. The integrand is square-integrable: $\mathbb{E}\int_0^T f^2(t)\,dt \lt \infty$.</b> The integral is then a square-integrable martingale, and the isometry holds. If only $\int_0^T f^2\,dt \lt \infty$ holds with probability 1, the integral exists but is only a local martingale, and its expected value is not necessarily 0.</p>
<p><b>6. In the Itô formula f is twice continuously differentiable.</b> The derivation is based on the second-order Taylor series. For a function that is not smooth (for example $|x|$, or the payoff of an option at the strike) the formula holds with a correction (Tanaka formula, local time).</p>
<p><b>7. The filtration satisfies the usual conditions (right-continuous and complete).</b> A technical condition, but without it, for example, an integral up to a stopping time or the right-continuous version of a martingale would not be well defined.</p>
<p><b>8. The coefficients of the SDE are Lipschitz continuous and grow at most linearly.</b> This guarantees that the solution exists, is unique and does not “explode” in finite time. The square-root diffusion term (CIR model) violates this, and a separate argument is needed there.</p>
</div>
</section>

<section class="sec" id="c-brown">
<h2><span class="num">1</span>Brownian motion and the Wiener process</h2>
<p>The same object can be defined in two ways: by the distribution of the increments (Brownian motion) or by the martingale property (Wiener process). By Paul Lévy's theorem the two are the same. The second form is more useful, because it fits the theory of integration built on martingales, and because this is exactly what we will check in Girsanov's theorem.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Brownian motion</span>$$\begin{gathered}B(0) = 0, \quad \text{independent, stationary increments,}\\[3pt] B(t) - B(s) \sim \mathcal{N}\big(0, \sigma^2|t - s|\big), \quad \text{continuous paths}\end{gathered}$$<p>Standard if $\sigma = 1$. From now on w(t) always denotes the standard Wiener process.</p></div>
  <div class="fcard"><span class="flabel">Wiener process</span>$$\begin{gathered}w(0) = 0, \quad \text{continuous, square-integrable } \mathcal{F}_t\text{-martingale,}\\[3pt] \mathbb{E}\big[(w(t) - w(s))^2 \mid \mathcal{F}_s\big] = \sigma^2(t - s)\end{gathered}$$<p>Here we require neither normality nor independence: these follow from continuity and the conditional variance.</p></div>
  <div class="fcard"><span class="flabel">Lévy's theorem</span>$$\text{Wiener process} \iff \text{Brownian motion}$$<p>This is Lévy's characterisation: a continuous martingale whose quadratic variation is t is necessarily a Brownian motion.</p></div>
</div>

<h3>The properties of the paths</h3>
<div class="tiles">
  <div class="tile t1"><strong>Self-similar</strong><p>$\frac{1}{\sqrt{c}}w(ct)$ is again a Wiener process for every $c \gt 0$. If we zoom in, we see not the same picture but one with the same distribution; the Hausdorff dimension of the graph is 1.5.</p></div>
  <div class="tile t2"><strong>Nowhere differentiable</strong><p>The difference quotient is $\frac{w(t + h) - w(t)}{h} \sim \mathcal{N}(0, 1/h)$, with variance $1/h \to \infty$. According to Dvoretzky, Erdős and Kakutani, with probability 1 there is not a single point where it “increases” locally.</p></div>
  <div class="tile t3"><strong>Infinitely long</strong><p>Its total variation is infinite on every interval, so the path is not a rectifiable curve. Its quadratic variation, however, is finite: t.</p></div>
  <div class="tile t1"><strong>Recurrent</strong><p>With probability 1 it returns to 0 infinitely many times, but the expected time of the first return is infinite. The set of zeros is closed, unbounded, has Lebesgue measure 0 and no isolated point (like the Cantor set).</p></div>
  <div class="tile t2"><strong>Iterated logarithm</strong><p>$\limsup_{t \to \infty} \frac{w(t)}{\sqrt{2t\log\log t}} = 1$ with probability 1: the envelope of the swings grows slightly faster than $\sqrt{t}$.</p></div>
  <div class="tile t3"><strong>The distribution of the maximum</strong><p>$\max_{[0,T]}w$ has the same distribution as $|w(T)|$ (reflection principle): its density is $\sqrt{2/(\pi T)}\,e^{-z^2/(2T)}$, $z \gt 0$. So $P(\max w \ge a) = 2P(w(T) \ge a)$.</p></div>
</div>
<p>Three classical constructions are known: the limit of the rescaled random walk (Donsker's theorem), Kolmogorov's extension theorem from the finite-dimensional distributions, and the summation of an orthonormal basis of $L^2[0,T]$ with independent $\mathcal{N}(0,1)$ coefficients (Lévy–Ciesielski). The existence of the continuous modification is given by the Kolmogorov–Chentsov theorem: if $\mathbb{E}|X(t) - X(s)|^\alpha \le D|t - s|^\beta$ with some $\alpha \gt 0$, $\beta \gt 1$, then there is a continuous modification (even Hölder continuous with exponent $\gamma \lt (\beta - 1)/\alpha$). For the Wiener process $\mathbb{E}(w(t) - w(s))^4 = 3(t - s)^2$, so $\alpha = 4$, $\beta = 2$, $D = 3$ is suitable, and it is Hölder continuous for every $\gamma \lt 1/4$; with higher moments every exponent $\gamma \lt 1/2$ can be reached.</p>
<div class="viz" id="viz-walk"></div>
</section>

<section class="sec" id="c-kv">
<h2><span class="num">2</span>Quadratic variation: why $(dw)^2 = dt$</h2>
<p>Let us divide the interval [0, T] into n equal parts, $h = T/n$, and look at the sum of the absolute values and of the squares of the increments $\Delta w_i = w(t_i) - w(t_{i-1}) \sim \mathcal{N}(0, h)$. The two behave quite differently, and this difference is the basis of the whole of stochastic analysis.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Quadratic variation</span>$$\sum_{i=1}^{n}(\Delta w_i)^2 \xrightarrow{L^2} T, \qquad \mathbb{E} = T, \quad \mathbb{D}^2 = \frac{2T^2}{n}$$<p>The expected value of the sum of squares is exactly T for every n, its standard deviation is $\sqrt{2/n}\,T$, which tends to 0. For a partition refined fast enough (for example $n = 2^k$) it also tends to T with probability 1.</p></div>
  <div class="fcard"><span class="flabel">Total variation</span>$$\sum_{i=1}^{n}|\Delta w_i| \approx \sqrt{\frac{2nT}{\pi}} \to \infty$$<p>Since $\mathbb{E}|\Delta w_i| = \sqrt{2h/\pi}$, the expected value of the sum grows in proportion to $\sqrt{n}$. The path is therefore not of bounded variation.</p></div>
  <div class="fcard"><span class="flabel">Short notation</span>$$\int_0^t (dw(s))^2 = \int_0^t ds, \qquad (dw)^2 = dt$$<p>This equality means the limit above, not that the square of a random quantity is deterministic.</p></div>
</div>
<p>In calculations we use the following “multiplication table”. The sums of the products $dt \cdot dt$ and $dt \cdot dw$ tend to 0 (their order of magnitude is $h^2$ and $h^{3/2}$, and the sum of n of them is of order $h$ and $\sqrt{h}$, respectively), whereas the sum of $dw \cdot dw$ is T. For two Wiener processes with correlation ρ $dw_1\,dw_2 = \rho\,dt$, and this is the quadratic covariation: $[w_1, w_2](t) = \rho t$.</p>
<table class="t">
<thead><tr><th>×</th><th>$dt$</th><th>$dw_1$</th><th>$dw_2$</th></tr></thead>
<tbody><tr><td>$dt$</td><td>0</td><td>0</td><td>0</td></tr><tr><td>$dw_1$</td><td>0</td><td>$dt$</td><td>$\rho\,dt$</td></tr><tr><td>$dw_2$</td><td>0</td><td>$\rho\,dt$</td><td>$dt$</td></tr></tbody>
</table>
<details class="derive"><summary>Derivation: the expected value and variance of the sum of squares</summary>
<p><b>1. Expected value.</b> $\Delta w_i \sim \mathcal{N}(0, h)$, so $\mathbb{E}(\Delta w_i)^2 = h$, and for n terms $\mathbb{E}\sum_i(\Delta w_i)^2 = nh = T$.</p>
<p><b>2. Variance.</b> For a normal variable $\mathbb{E}X^4 = 3\sigma^4$, so $\mathbb{D}^2(\Delta w_i)^2 = 3h^2 - h^2 = 2h^2$. The increments are independent, so the variances add up:</p>
$$\mathbb{E}\Big(\sum_i(\Delta w_i)^2 - T\Big)^2 = \mathbb{D}^2\sum_i(\Delta w_i)^2 = n\cdot 2h^2 = \frac{2T^2}{n} \to 0$$
<p>This is precisely the $L^2$ convergence. If $n = 2^k$, the sum of the variances is $\sum_k 2T^2/2^k \lt \infty$, and by the Borel–Cantelli lemma convergence with probability 1 also follows.</p>
<p><b>3. The absolute values.</b> $\mathbb{E}|\Delta w_i| = \sqrt{h}\cdot\mathbb{E}|Z| = \sqrt{h}\sqrt{2/\pi}$, where $Z \sim \mathcal{N}(0,1)$. The expected value of their sum is $n\sqrt{2h/\pi} = \sqrt{2nT/\pi}$, and its standard deviation is bounded, so the sum tends to infinity. If the total variation were finite, $\sum(\Delta w_i)^2 \le \max_i|\Delta w_i|\cdot\sum_i|\Delta w_i| \to 0$ would follow (because of continuity $\max|\Delta w_i| \to 0$), which contradicts point 1.</p>
</details>
<div class="viz" id="viz-qv"></div>
</section>

<section class="sec" id="c-integral">
<h2><span class="num">3</span>The Itô integral</h2>
<p>We would like to give meaning to $\int_0^T f(t, \omega)\,dw(t)$, for example as the model of the trading gain: if we hold $\gamma(t)$ shares, the gain is $\int\gamma\,dS$. Since the paths are not of bounded variation, the Riemann–Stieltjes integral does not work: the limit of the approximating sums depends on where within the interval we take the integrand.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">The decisive example</span>$$S_n^{(a)} = \sum_{i=1}^{n}w(\tau_i)\big(w(t_i) - w(t_{i-1})\big), \quad \tau_i = (1 - a)t_{i-1} + a\,t_i \qquad\Longrightarrow\qquad S_n^{(a)} \to \frac{w(T)^2 - T}{2} + aT$$<p>$a = 0$ (left end point): the Itô integral, $\int_0^T w\,dw = \frac{w(T)^2 - T}{2}$. $a = 1/2$ (midpoint): the Stratonovich integral, $\frac{w(T)^2}{2}$, which agrees with the classical rule $\int f\,df = f^2/2$. Since the limit depends on a, the Riemann–Stieltjes integral does not exist.</p></div>
</div>
<details class="derive"><summary>Derivation: why is the limit $\frac{w(T)^2 - T}{2} + aT$?</summary>
<p><b>1. The left end point part.</b> Applying the identity $x(y - x) = \tfrac{1}{2}(y^2 - x^2) - \tfrac{1}{2}(y - x)^2$ to every interval, the sum $\sum_i w(t_{i-1})\Delta w_i$ splits into a telescoping sum and the sum of squares:</p>
$$\sum_i w(t_{i-1})\Delta w_i = \frac{1}{2}\sum_i\big(w(t_i)^2 - w(t_{i-1})^2\big) - \frac{1}{2}\sum_i(\Delta w_i)^2 = \frac{w(T)^2}{2} - \frac{1}{2}\sum_i(\Delta w_i)^2 \to \frac{w(T)^2 - T}{2}$$
<p><b>2. The remainder.</b> $S_n^{(a)}$ differs from this by the sum $\sum_i\big(w(\tau_i) - w(t_{i-1})\big)\Delta w_i$. Let us split $\Delta w_i$ into the parts before and after $\tau_i$: the part before $\tau_i$ is squared (its expected value is $(\tau_i - t_{i-1}) = ah$), and the product with the independent part after it has expected value 0. In total the expected value is $n\cdot ah = aT$, and the variance is $O(1/n)$, in the same way as for quadratic variation, so the remainder tends to aT in $L^2$.</p>
<p><b>3. Conclusion.</b> $S_n^{(a)} \to \frac{w(T)^2 - T}{2} + aT$. The Stratonovich form ($a = 1/2$) follows the rules of classical calculus, but in the middle of the interval the integrand already contains part of the change over the interval; the Itô form ($a = 0$) gives a martingale and does not look ahead. This is why we use the Itô integral in finance.</p>
</details>

<h3>The construction in three steps</h3>
<p><b>1. Elementary processes.</b> Processes of the form $e(t, \omega) = \sum_i \alpha_i(\omega)\chi_{(t_{i-1}, t_i]}(t)$, constant on each interval, where $\alpha_i$ is known at the beginning of the interval ($\mathcal{F}_{t_{i-1}}$-measurable). In financial terms: we take up the position at the beginning of the interval and hold it until its end. For these the integral is the finite sum:</p>
$$I_T(e) = \int_0^T e(t)\,dw(t) = \sum_i \alpha_i\big(w(t_i) - w(t_{i-1})\big)$$
<p><b>2. Isometry.</b> Since $\alpha_i$ is independent of the later $\Delta w_i$, the expected value of the mixed terms is 0, and that of the squared terms is $\mathbb{E}\alpha_i^2\cdot(t_i - t_{i-1})$. So</p>
$$\mathbb{E}\Big(\int_0^T e(t)\,dw(t)\Big)^2 = \mathbb{E}\int_0^T e^2(t)\,dt$$
<p>The integral is thus a norm-preserving (isometric) mapping between the spaces $L^2([0,T]\times\Omega)$ and $L^2(\Omega)$.</p>
<p><b>3. Extension.</b> For every process $f \in \mathcal{M}_T$ (adapted, $\mathbb{E}\int_0^T f^2\,dt \lt \infty$) there is a sequence $e_n \to f$ of elementary processes in this norm. Because of the isometry $\int e_n\,dw$ is a Cauchy sequence in $L^2(\Omega)$, so it converges, and the limit does not depend on the sequence: this is the definition. We can go further to the even wider class $\mathcal{P}_T$ ($\int_0^T f^2\,dt \lt \infty$ only with probability 1) with convergence in probability; the integral is then only a local martingale.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Linearity, additivity over intervals</span>$$\int_0^s + \int_s^t = \int_0^t$$<p>The integral is linear in the integrand, and as a function of the upper limit it is a process with continuous paths.</p></div>
  <div class="fcard"><span class="flabel">Martingale, expected value 0</span>$$\mathbb{E}\int_0^t f(s)\,dw(s) = 0$$<p>If $f \in \mathcal{M}_T$, $X(t) = \int_0^t f\,dw$ is a square-integrable martingale: the gain of a strategy that does not look ahead is a fair game.</p></div>
  <div class="fcard"><span class="flabel">Itô isometry</span>$$\mathbb{E}\Big[\int_0^t f_1\,dw\cdot\int_0^t f_2\,dw\Big] = \mathbb{E}\int_0^t f_1 f_2\,ds$$<p>In particular $\mathbb{D}^2\int_0^T w\,dw = \int_0^T t\,dt = T^2/2$. The right side of the chart below checks this.</p></div>
</div>
<div class="viz" id="viz-rs"></div>

<h3>The Itô integral as a trading gain</h3>
<p>The gain $\sum_i\gamma(t_{i-1})\big(S(t_i) - S(t_{i-1})\big)$ seen in discrete time (see the self-financing strategies of Chapter 1) is precisely the Itô integral of an elementary process. The left end point is not a technical choice: the position has to be taken up before the change in price. The example below shows the cash flows of a three-period strategy.</p>
<div class="deal" data-deal="gain"></div>
<ol class="steps">
  <li><span class="who">Trader, at $t_{i-1}$</span><b>Decision from the past.</b> The trader calculates the number $\gamma_{i-1}$ of shares to be held only from the prices observed up to $t_{i-1}$ (for example, in a delta hedge, from the current price and the remaining time). This is adaptedness.</li>
  <li><span class="who">Trader and broker</span><b>Dealing at the current price.</b> The trader buys or sells the difference between the existing and the desired number of shares at $S(t_{i-1})$; the money is taken from or put into the cash account (self-financing: no money is put in from or taken out to the outside).</li>
  <li><span class="who">Market</span><b>Price movement.</b> By the end of the interval the price changes to $S(t_i)$; the gain on the position is $\gamma_{i-1}\Delta S_i$. On the account this appears through daily revaluation (mark-to-market).</li>
  <li><span class="who">Trader, at $t_i$</span><b>Rebalancing.</b> On the basis of the new information the trader chooses a new number of shares, and the cycle repeats. The total gain is the Itô sum.</li>
  <li><span class="who">Model</span><b>The continuous limit.</b> If the rebalancing becomes ever more frequent, the gain tends to $\int_0^T\gamma\,dS$. In reality trading is discrete and costly; the error compared with continuous hedging is proportional to the square root of the time step.</li>
</ol>
</section>

<section class="sec" id="c-ito">
<h2><span class="num">4</span>The Itô formula</h2>
<p>The classical chain rule, $df(x(t)) = f'(x(t))\,dx(t)$, is true because for a smooth x the second-order term of the Taylor series, $\tfrac{1}{2}f''(dx)^2 = \tfrac{1}{2}f''(x')^2(dt)^2$, is negligible. For the Wiener process $(dw)^2 = dt$, so the second-order term is of the same order of magnitude as the first-order dt terms, and it remains; the third-order $(dw)^3 \sim (dt)^{3/2}$ already vanishes.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">(Itô1) A function of the Wiener process</span>$$df(w(t)) = f'(w(t))\,dw(t) + \frac{1}{2}f''(w(t))\,dt$$<p>In integral form: $f(w(t)) = f(0) + \int_0^t f'(w)\,dw + \frac{1}{2}\int_0^t f''(w)\,ds$.</p></div>
  <div class="fcard"><span class="flabel">(Itô2) A function of a continuous martingale</span>$$df(X) = f'(X)\,dX + \frac{1}{2}f''(X)\,d[X](t)$$<p>The quadratic variation of the process itself takes the place of dt.</p></div>
  <div class="fcard"><span class="flabel">(Itô5) Itô process, time-dependent f</span>$$df(t, X) = \Big(f_t + f_x\,a + \frac{1}{2}f_{xx}\,\sigma^2\Big)dt + f_x\,\sigma\,dw$$<p>If $dX = a(t)\,dt + \sigma(t)\,dw$. The dt part is of bounded variation, the dw part is a local martingale: this is at the same time the (unique) Doob–Meyer decomposition of the process.</p></div>
  <div class="fcard"><span class="flabel">(Itô6) Several variables</span>$$df = f_t\,dt + \sum_i f_{x_i}\,dX_i + \frac{1}{2}\sum_{i,j}f_{x_ix_j}\,d[X_i, X_j]$$<p>We calculate the quadratic covariation $d[X_i, X_j]$ from the multiplication table: $\sigma_i\sigma_j\rho_{ij}\,dt$.</p></div>
</div>
<details class="derive"><summary>Derivation: the Itô formula from the Taylor series (heuristics and justification)</summary>
<p><b>1. Taylor series.</b> Let $dX = a\,dt + \sigma\,dw$, and let f(t, x) be twice continuously differentiable. For a small step</p>
$$\Delta f = f_t\,\Delta t + f_x\,\Delta X + \frac{1}{2}f_{xx}(\Delta X)^2 + f_{tx}\,\Delta t\,\Delta X + \frac{1}{2}f_{tt}(\Delta t)^2 + \ldots$$
<p><b>2. The order of magnitude of the terms.</b> $\Delta X = a\Delta t + \sigma\Delta w$, so $(\Delta X)^2 = a^2(\Delta t)^2 + 2a\sigma\,\Delta t\,\Delta w + \sigma^2(\Delta w)^2$. By the multiplication table only the last term remains: $(dX)^2 = \sigma^2\,dt$. The sums of the terms $\Delta t\,\Delta X$ and $(\Delta t)^2$ tend to 0.</p>
<p><b>3. Summation.</b> Adding up over a partition of [0, t], the term $\sum f_{xx}(\Delta X_i)^2$ tends to $\int f_{xx}\sigma^2\,ds$, similarly to quadratic variation (the deviations $(\Delta w_i)^2 - \Delta t_i$ are independent terms with expected value 0, whose sum vanishes in $L^2$), and the left end point sum $\sum f_x\Delta X_i$ by definition tends to the Itô integral:</p>
$$f(t, X(t)) - f(0, X(0)) = \int_0^t\Big(f_t + a f_x + \frac{1}{2}\sigma^2 f_{xx}\Big)ds + \int_0^t \sigma f_x\,dw$$
<p><b>4. Why is there no third-order term?</b> Because on continuous semimartingales the quadratic variation is finite, and the higher-order variations are 0.</p>
</details>

<h3>Worked examples</h3>
<div class="fgrid">
  <div class="fcard"><span class="flabel">$f(x) = x^2$</span>$$d\big(w^2\big) = 2w\,dw + dt \ \Rightarrow\ \int_0^T w\,dw = \frac{w(T)^2 - T}{2}$$<p>We get the same as from the approximating sums, much faster. Incidentally, $w(t)^2 - t$ is a martingale.</p></div>
  <div class="fcard"><span class="flabel">$f(t, x) = tx$</span>$$d(t\,w) = w\,dt + t\,dw \ \Rightarrow\ \int_0^t s\,dw(s) = t\,w(t) - \int_0^t w(s)\,ds$$<p>Here $f_{xx} = 0$, so there is no correction: this is the rule of integration by parts.</p></div>
  <div class="fcard"><span class="flabel">Exponential martingale</span>$$d\Big(e^{\theta w - \theta^2 t/2}\Big) = \theta\,e^{\theta w - \theta^2 t/2}\,dw$$<p>$f_t = -\tfrac{\theta^2}{2}f$ and $\tfrac{1}{2}f_{xx} = \tfrac{\theta^2}{2}f$ cancel each other: there is no dt term, so it is a martingale. The density function of Girsanov's theorem has this form.</p></div>
  <div class="fcard"><span class="flabel">Product rule</span>$$d(X_1X_2) = X_1\,dX_2 + X_2\,dX_1 + d[X_1, X_2]$$<p>If $dX_i = a_i\,dt + \sigma_i\,dw_i$ and $dw_1\,dw_2 = \rho\,dt$, the correction is $\rho\sigma_1\sigma_2\,dt$; for independent Wiener processes it is 0.</p></div>
</div>
<div class="viz" id="viz-ito"></div>

<h3>Application: geometric Brownian motion</h3>
<p>Samuelson's model of the share price is the equation $dS = \mu S\,dt + \sigma S\,dw$: the relative change in price $dS/S$ is a Brownian motion with drift μ and volatility σ. Applying the Itô formula to $\log S$ ($f' = 1/x$, $f'' = -1/x^2$, $(dS)^2 = \sigma^2S^2\,dt$):</p>
$$d\log S = \frac{dS}{S} - \frac{1}{2}\frac{(dS)^2}{S^2} = \Big(\mu - \frac{\sigma^2}{2}\Big)dt + \sigma\,dw \qquad\Longrightarrow\qquad S(t) = S_0\,e^{(\mu - \sigma^2/2)t + \sigma w(t)}$$
<p>The classical chain rule would not give the term $-\sigma^2/2$. The consequence: $\mathbb{E}S(t) = S_0e^{\mu t}$ (because $\mathbb{E}e^{\sigma w(t)} = e^{\sigma^2t/2}$), but the median is only $S_0e^{(\mu - \sigma^2/2)t}$, and the majority of the paths stay below the expected value. The same $-\sigma^2/2$ appeared in the limit of the CRR model, and it is part of $d_-$ in the Black–Scholes formula.</p>
<div class="viz" id="viz-gbm"></div>
</section>

<section class="sec" id="c-sde">
<h2><span class="num">5</span>Stochastic differential equations</h2>
<p>The meaning of the equation $dX(t) = a(t, X(t))\,dt + \sigma(t, X(t))\,dw(t)$, $X(0) = \xi$ is the integral equation $X(t) = \xi + \int_0^t a(s, X(s))\,ds + \int_0^t\sigma(s, X(s))\,dw(s)$. The term a is the drift, the term σ is the diffusion.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Strong solution</span>$$X(t) = \xi + \int_0^t a(s, X)\,ds + \int_0^t\sigma(s, X)\,dw$$<p>It is adapted to the filtration of the Wiener process (and of ξ), continuous, and satisfies the equation with probability 1 for every t. It is “strong” because it is made for a Wiener process given in advance, path by path.</p></div>
  <div class="fcard"><span class="flabel">Existence and uniqueness</span>$$\begin{gathered}|a(t,x) - a(t,y)| + |\sigma(t,x) - \sigma(t,y)| \le c\,|x - y|\\[3pt] |a(t,x)| + |\sigma(t,x)| \le K\big(1 + |x|^2\big)^{1/2}\end{gathered}$$<p>The stochastic counterpart of the Picard–Lindelöf theorem, proved by successive approximation; $\mathbb{E}X^2(t)$ is finite and bounded on every finite interval.</p></div>
  <div class="fcard"><span class="flabel">Quadratic variation (Goldstein)</span>$$[X](t) = \int_0^t\sigma^2(s, X(s))\,ds$$<p>The drift gives a term of bounded variation and does not count; locally the paths are “Brownian” because of the diffusion term.</p></div>
</div>
<p><b>Why are the conditions needed?</b> With a local Lipschitz condition the solution is unique if it exists, but it can explode: even for the ordinary equation $x' = x^2$, $x(0) = 1$ the solution $1/(1 - t)$ does not exist at t = 1. Linear growth rules this out. The Lipschitz condition does not allow coefficients of the type $|x|^\alpha$, $0 \lt \alpha \lt 1$ either, and in this case uniqueness can indeed fail. Girsanov's example: the solution of $dX = |X|^\alpha\,dw$, $X(0) = 0$ is unique for $\alpha \ge 1/2$ ($X \equiv 0$), and for $\alpha \lt 1/2$ there are infinitely many solutions. The $\sqrt{x}$ that is important in finance (CIR model) is exactly the borderline case: the Lipschitz theorem cannot be applied, but by a finer (Yamada–Watanabe) argument the solution is still unique.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Geometric Brownian motion</span>$$dS = \mu S\,dt + \sigma S\,dw$$<p>Linear coefficients, explicit solution: $S_0e^{(\mu - \sigma^2/2)t + \sigma w}$.</p></div>
  <div class="fcard"><span class="flabel">Ornstein–Uhlenbeck (Vasicek)</span>$$dX = \kappa(\theta - X)\,dt + \sigma\,dw$$<p>Mean-reverting: towards θ with speed κ. Solution: $X(t) = \theta + (X_0 - \theta)e^{-\kappa t} + \sigma\int_0^t e^{-\kappa(t - s)}dw(s)$.</p></div>
  <div class="fcard"><span class="flabel">Euler–Maruyama scheme</span>$$X_{i+1} = X_i + a(X_i)\,\Delta t + \sigma(X_i)\,\Delta w_i$$<p>The numerical approximation: we fix the coefficients at the beginning of the step, just as in the approximating sums of the Itô integral. Its strong order is in general 1/2.</p></div>
</div>
<div class="viz" id="viz-em"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ $\int_0^T w\,dw = w(T)^2/2$, as in classical analysis.</b><p class="ok">✓ In the Itô sense $\frac{w(T)^2 - T}{2}$. The value $w(T)^2/2$ is that of the Stratonovich integral.</p></div>
  <div class="bad"><b>✗ The second-order term of the Taylor series is negligible.</b><p class="ok">✓ $(dw)^2 = dt$, so $\tfrac{1}{2}f''\sigma^2\,dt$ remains. Only the $dt\cdot dt$, $dt\cdot dw$ and third-order terms vanish.</p></div>
  <div class="bad"><b>✗ The integral with respect to the Wiener process is a Riemann–Stieltjes integral path by path.</b><p class="ok">✓ The paths are not of bounded variation; the integral is an $L^2$ limit, and the choice of the left end point is essential.</p></div>
  <div class="bad"><b>✗ The expected value of every Itô integral is 0.</b><p class="ok">✓ This is guaranteed if $\mathbb{E}\int_0^T f^2\,dt \lt \infty$ ($f \in \mathcal{M}_T$). Under a weaker condition the integral is only a local martingale.</p></div>
  <div class="bad"><b>✗ The drift of the logarithm of geometric Brownian motion is μ.</b><p class="ok">✓ $\mu - \sigma^2/2$. So the median is $S_0e^{(\mu - \sigma^2/2)t}$, whereas the expected value is $S_0e^{\mu t}$.</p></div>
  <div class="bad"><b>✗ $dw/dt$ is “white noise”, a nice process.</b><p class="ok">✓ The Wiener process is nowhere differentiable; noise with independent values is not even a measurable process (Knight). This is why we always write dw and not a derivative.</p></div>
  <div class="bad"><b>✗ If two Wiener processes are correlated, there is no correction in the product rule.</b><p class="ok">✓ $d(X_1X_2) = X_1dX_2 + X_2dX_1 + \rho\sigma_1\sigma_2\,dt$; the last term vanishes only for independent Wiener processes.</p></div>
  <div class="bad"><b>✗ With locally Lipschitz coefficients there is always a global solution.</b><p class="ok">✓ It can explode; the linear growth condition is also needed (cf. $x' = x^2$).</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>Define Brownian motion and the Wiener process! What does Lévy's theorem say?</summary>
<div class="ans">Brownian motion: $B(0) = 0$, independent stationary increments, $B(t) - B(s) \sim \mathcal{N}(0, \sigma^2|t - s|)$, continuous modification. Wiener process: an adapted, continuous, square-integrable martingale, $w(0) = 0$, $\mathbb{E}[(w(t) - w(s))^2 \mid \mathcal{F}_s] = \sigma^2(t - s)$. Lévy: the two are the same.</div></details>
<details><summary>Show that $\sum(\Delta w_i)^2 \to T$ in $L^2$, and that the total variation is infinite!</summary>
<div class="ans">$\mathbb{E}\sum(\Delta w_i)^2 = nh = T$, $\mathbb{D}^2 = n\cdot 2h^2 = 2T^2/n \to 0$. $\mathbb{E}\sum|\Delta w_i| = \sqrt{2nT/\pi} \to \infty$; if it were finite, $\sum(\Delta w_i)^2 \le \max|\Delta w_i|\sum|\Delta w_i| \to 0$ would be a contradiction.</div></details>
<details><summary>Why can $\int w\,dw$ not be interpreted as a Riemann–Stieltjes integral? What are the Itô and the Stratonovich values?</summary>
<div class="ans">The limit of the approximating sums formed with division ratio a is $\frac{w(T)^2 - T}{2} + aT$, which depends on a. Itô ($a = 0$): $\frac{w(T)^2 - T}{2}$; Stratonovich ($a = 1/2$): $\frac{w(T)^2}{2}$.</div></details>
<details><summary>What are the expected value and variance of $\int_0^T w\,dw$?</summary>
<div class="ans">The expected value is 0 (martingale). Isometry: $\mathbb{E}\int_0^T w^2\,dt = \int_0^T t\,dt = T^2/2$. Directly too: $\mathbb{D}^2\frac{w^2 - T}{2} = \frac{1}{4}\mathbb{D}^2 w^2 = \frac{1}{4}\cdot 2T^2$.</div></details>
<details><summary>Write down $d(w^3)$ and $d(e^{w})$!</summary>
<div class="ans">$d(w^3) = 3w^2\,dw + 3w\,dt$. $d(e^w) = e^w\,dw + \frac{1}{2}e^w\,dt$; so $e^w$ is not a martingale, but $e^{w - t/2}$ is: $d(e^{w - t/2}) = e^{w - t/2}\,dw$.</div></details>
<details><summary>Calculate $\int_0^t s\,dw(s)$ and its variance!</summary>
<div class="ans">For $f(t, x) = tx$ $d(tw) = w\,dt + t\,dw$, so $\int_0^t s\,dw = t\,w(t) - \int_0^t w\,ds$. The variance from the isometry: $\int_0^t s^2\,ds = t^3/3$.</div></details>
<details><summary>Solve the equation $dS = \mu S\,dt + \sigma S\,dw$! What are $\mathbb{E}S(T)$ and the median of S(T)?</summary>
<div class="ans">$d\log S = (\mu - \sigma^2/2)dt + \sigma\,dw$, $S(T) = S_0e^{(\mu - \sigma^2/2)T + \sigma w(T)}$. $\mathbb{E}S(T) = S_0e^{\mu T}$, the median is $S_0e^{(\mu - \sigma^2/2)T}$.</div></details>
<details><summary>What is the probability that the standard Wiener process reaches 1 on [0, 1]?</summary>
<div class="ans">Reflection principle: $P(\max_{[0,1]}w \ge 1) = 2P(w(1) \ge 1) = 2(1 - \Phi(1)) = 0.3173$.</div></details>
<details><summary>Write down $d(X_1X_2)$ if $dX_i = a_i\,dt + \sigma_i\,dw_i$ and the correlation of $w_1$ and $w_2$ is ρ!</summary>
<div class="ans">$d(X_1X_2) = X_1\,dX_2 + X_2\,dX_1 + \rho\sigma_1\sigma_2\,dt$. If $w_1 = w_2$, then $\rho = 1$; if they are independent, the correction is 0.</div></details>
<details><summary>Under what conditions does a strong solution of the SDE exist and is it unique? Why is the diffusion coefficient $\sqrt{x}$ problematic?</summary>
<div class="ans">A Lipschitz condition and linear growth for the coefficients. $\sqrt{x}$ is not Lipschitz at 0 ($\sqrt{x} \le K|x|$ does not hold as $x \to 0$), so the theorem cannot be applied; Girsanov's example ($|X|^\alpha dw$, $\alpha \lt 1/2$) shows that in such a case uniqueness can also fail. The $\sqrt{x}$ ($\alpha = 1/2$) is exactly the borderline case, where it is still unique.</div></details>
</div>
</section>
`;

  // ---------- 1. Bolyongás → Brown-mozgás, önhasonlóság ----------
  function vizWalk(root) {
    const f = frame(root, 'From the random walk to Brownian motion, and self-similarity', 'First mode: on the left 8 rescaled symmetric random walks, n steps per unit of time, each ±1/√n. The grey dashed lines are the bounds ±√t and ±2√t (1 and 2 standard deviations). On the right the exact distribution of the value of the random walk at 1 (sticks, normalised to a density) and the standard normal density. Second mode: we magnify the interval [0, 1/c] of a single Brownian path (time × c, value × √c).');
    let mode = 0, seed = 11, big = null;
    modeButtons(f, ['Random walk → Brownian motion', 'Zooming in: self-similarity'], i => { mode = i; sync(); upd(); });
    const sK = slider(f.ctr, { label: 'Steps per unit of time: n = 2^k, k', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    const sZ = slider(f.ctr, { label: 'Magnification: c = 2^j, j', min: 0, max: 10, step: 1, value: 4, format: n0 }, upd);
    actionButton(f, 'New random paths', () => { seed += 7; big = null; upd(); });
    const [L, R] = twin(f);
    function sync() { sK.el.style.display = mode ? 'none' : ''; sZ.el.style.display = mode ? '' : 'none'; }
    const env = k => { const a = []; for (let t = 0; t <= 1.0001; t += 0.01) a.push([t, k * Math.sqrt(t)]); return a; };
    const envS = [1, -1, 2, -2].map(k => ({ type: 'line', data: env(k), color: MUTED, width: 1.2, dash: Math.abs(k) === 1 ? '4 4' : '2 5', hover: false }));
    const PAL = [C1, C2, C3, C4, C1, C2, C3, C4];
    function upd() {
      if (mode === 0) {
        const k = sK.value, n = 2 ** k, g = rng(seed * 997 + n), paths = [];
        for (let p = 0; p < 8; p++) { let s = 0; const d = [[0, 0]]; for (let i = 1; i <= n; i++) { s += g() < 0.5 ? 1 : -1; d.push([i / n, s / Math.sqrt(n)]); } paths.push({ type: 'line', data: d, color: fade(PAL[p], p < 4 ? 90 : 55), width: 1.4, hover: false }); }
        draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 't', format: n1, ticks: 5 }, y: { domain: [-3.5, 3.5], label: 'S_n(t)', format: n0 },
          legend: [{ label: '8 random walks', color: C1 }, { label: '±√t, ±2√t', color: MUTED }], series: envS.concat(paths), tooltip: p => `t = ${n2(p[0])}: ${n3(p[1])}` });
        const dx = 2 / Math.sqrt(n), stems = [], dots = []; let Pin = 0;
        for (let j = 0; j <= n; j++) { const x = (2 * j - n) / Math.sqrt(n), pr = bin(n, j); if (Math.abs(x) <= 1 + 1e-9) Pin += pr; if (Math.abs(x) > 4) continue; const y = pr / dx; stems.push({ type: 'segment', from: [x, 0], to: [x, y], color: C1, width: n > 128 ? 1.2 : 2.5 }); dots.push([x, y]); }
        const dens = []; for (let x = -4; x <= 4.0001; x += 0.05) dens.push([x, normPdf(x)]);
        const ymax = Math.max(0.45, ...dots.map(d => d[1]));
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [-4, 4], label: 'S_n(1)', format: n0, ticks: 8 }, y: { domain: [0, niceUp(ymax * 1.08, 0.1)], label: 'Density', format: n1 },
          legend: [{ label: 'random walk (exact)', color: C1 }, { label: 'N(0, 1)', color: C2 }],
          series: stems.concat([{ type: 'points', data: n <= 128 ? dots : [], color: C1, r: 3, ring: false }, { type: 'line', data: dens, color: C2, width: 2.2, hover: false }]), tooltip: p => `x = ${n3(p[0])}: ${n3(p[1])}` });
        f.out.innerHTML = `<span>n = <b>${n}</b> steps</span><span>step size: <b>±${n4(1 / Math.sqrt(n))}</b></span><span>P(|S_n(1)| ≤ 1) = <b>${n4(Pin)}</b> (normal: 0.6827)</span>`;
        explain(f.calc, null, [
          ['The size of a step is \\(\\pm 1/\\sqrt{n}\\), its variance \\(1/n\\); there are n steps per unit of time, so the variance of the value at 1 is 1:', String.raw`\Delta x = \frac{1}{\sqrt{${n}}} = ${F(1 / Math.sqrt(n), 4)}, \qquad \mathbb{D}^2 S_n(1) = n\cdot\frac{1}{n} = 1`],
          ['In the same way \\(\\lfloor nt \\rfloor\\) steps are made in time t, and the variance is ≈ t. This is why we drew the \\(\\pm\\sqrt{t}\\) and \\(\\pm 2\\sqrt{t}\\) bands: at a given t about 68 and 95 per cent of the paths, respectively, are within them.', String.raw`\mathbb{D}^2 S_n(t) = \frac{\lfloor nt \rfloor}{n} \approx t`],
          ['The exact distribution of the value at 1: the number j of up steps is \\(\\mathrm{Bin}(n, 1/2)\\), the value is \\((2j - n)/\\sqrt{n}\\). The probability that it is within ±1, and the normal limit:', String.raw`P\big(|S_n(1)| \le 1\big) = ${F(Pin, 4)} \ \to\ \Phi(1) - \Phi(-1) = 0.6827`],
          ['By the CLT \\(S_n(1) \\to \\mathcal{N}(0, 1)\\), and by Donsker\'s theorem the distribution of the whole path also tends to that of Brownian motion. The step is \\(1/n\\) in time and \\(1/\\sqrt{n}\\) in space: this is the \\(\\Delta t = (\\Delta x)^2\\) scaling from which the heat equation comes.', null],
        ]);
      } else {
        const M = 65536; if (!big) big = cumPath(gaussVec(seed * 31 + 5, M), 1 / M);
        const j = sZ.value, c = 2 ** j, m = M / c, win = [], zoom = [];
        const full = decimate(big, 1, 4096);
        const stW = Math.max(1, Math.floor(m / 2048)); for (let i = 0; i <= m; i += stW) win.push([i / M, big[i]]);
        const stZ = Math.max(1, Math.floor(m / 4096)); let mx = 0; for (let i = 0; i <= m; i += stZ) { zoom.push([i / m, Math.sqrt(c) * big[i]]); }
        for (let i = 0; i <= m; i++) mx = Math.max(mx, Math.abs(big[i]));
        const yl = Math.max(2.5, ...full.map(p => Math.abs(p[1]))) * 1.1, yz = Math.max(2.5, ...zoom.map(p => Math.abs(p[1]))) * 1.1;
        draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 't', format: n1, ticks: 5 }, y: { domain: [-niceUp(yl, 0.5), niceUp(yl, 0.5)], label: 'w(t)', format: n1 },
          legend: [{ label: 'the whole path', color: MUTED }, { label: `the interval [0, 1/${c}]`, color: C1 }],
          series: [{ type: 'line', data: full, color: MUTED, width: 1, hover: false }, { type: 'vline', value: 1 / c, color: C4, dash: '4 4' }, { type: 'line', data: win, color: C1, width: 1.8, hover: false }], tooltip: p => `t = ${n3(p[0])}` });
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: `c·t (c = ${c})`, format: n1, ticks: 5 }, y: { domain: [-niceUp(yz, 0.5), niceUp(yz, 0.5)], label: '√c · w(t)', format: n1 },
          legend: [{ label: 'magnified interval', color: C1 }, { label: '±√t, ±2√t', color: MUTED }],
          series: envS.concat([{ type: 'line', data: zoom, color: C1, width: 1.4, hover: false }]), tooltip: p => `${n3(p[0])}: ${n3(p[1])}` });
        f.out.innerHTML = `<span>c = <b>${c}</b></span><span>max |w| on the interval [0, 1/c]: <b>${n4(mx)}</b></span><span>√c · max = <b>${n3(Math.sqrt(c) * mx)}</b></span><span>points in the interval: <b>${m}</b></span>`;
        explain(f.calc, null, [
          ['We magnify the interval [0, 1/c]: we stretch time by a factor of c and the value by a factor of \\(\\sqrt{c}\\).', String.raw`\tilde{w}(t) = \sqrt{c}\,w(t/c), \qquad c = ${c}, \quad \sqrt{c} = ${F(Math.sqrt(c), 3)}`],
          ['The variance of the stretched process is the same as that of the original, and its increments remain independent and normal: this is also a standard Wiener process.', String.raw`\mathbb{D}^2\tilde{w}(t) = c\cdot\frac{t}{c} = t`],
          ['If the path were differentiable, it would straighten out into a line when magnified. Here the order of magnitude of the slope grows with the magnification:', String.raw`\frac{|w(h)|}{h} \approx \frac{\sqrt{h}}{h} = \frac{1}{\sqrt{h}}, \qquad h = 1/c:\ \ \sqrt{${c}} = ${F(Math.sqrt(c), 2)}`],
          ['The largest swing of the interval on this path and the magnified value (its distribution is the same as that of the maximum of the whole [0, 1] interval):', String.raw`\max_{[0,1/c]}|w| = ${F(mx, 4)}, \qquad \sqrt{c}\cdot\max = ${F(Math.sqrt(c) * mx, 3)}`],
          ['The resolution has a limit: the simulation consists of 65,536 points, and at the largest magnification 64 points remain in the interval. The real Brownian motion is just as “hairy” at any magnification.', null],
        ]);
      }
    }
    sync(); upd();
  }

  // ---------- 2. Kvadratikus és teljes variáció ----------
  function vizQV(root) {
    const f = frame(root, 'Quadratic variation and total variation on a path', 'On the left a Brownian path consisting of 16,384 points (grey) and the broken line connecting the points of the partition. On the right, as the partition is refined (n = 2^k), the sum of squares and the sum of absolute values of the increments. The sum of squares tends to T, the sum of absolute values to infinity.');
    let right = 0, seed = 3, Z = null;
    modeButtons(f, ['Σ (Δw)²: quadratic variation', 'Σ |Δw|: total variation'], i => { right = i; upd(); });
    const sK = slider(f.ctr, { label: 'Partition: n = 2^k, k', min: 0, max: 14, step: 1, value: 4, format: n0 }, upd);
    const sT = slider(f.ctr, { label: 'Horizon T', min: 0.25, max: 4, step: 0.25, value: 1, format: n2 }, upd);
    actionButton(f, 'New path', () => { seed += 13; Z = null; upd(); });
    const [L, R] = twin(f);
    const M = 16384;
    function upd() {
      if (!Z) Z = gaussVec(seed * 101 + 7, M);
      const T = sT.value, w = cumPath(Z, T / M), k = sK.value, n = 2 ** k, h = T / n;
      const QV = [], TV = []; let qv = 0, tv = 0, mx = 0;
      for (let kk = 0; kk <= 14; kk++) { const nn = 2 ** kk, st = M / nn; let q = 0, a = 0; for (let i = 1; i <= nn; i++) { const d = w[i * st] - w[(i - 1) * st]; q += d * d; a += Math.abs(d); if (kk === k) mx = Math.max(mx, Math.abs(d)); } QV.push([kk, q]); TV.push([kk, a]); if (kk === k) { qv = q; tv = a; } }
      const poly = []; for (let i = 0; i <= n; i++) poly.push([i * h, w[i * (M / n)]]);
      const full = decimate(w, T, 4096), yl = Math.max(...full.map(p => Math.abs(p[1]))) * 1.1;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 5 }, y: { domain: [-niceUp(yl, 0.5), niceUp(yl, 0.5)], label: 'w(t)', format: n1 },
        legend: [{ label: 'path', color: MUTED }, { label: `partition, n = ${n}`, color: C1 }],
        series: [{ type: 'line', data: full, color: MUTED, width: 1, hover: false }, { type: 'line', data: poly, color: C1, width: 2 }, { type: 'points', data: n <= 64 ? poly : [], color: C1, r: 3.5 }], tooltip: p => `t = ${n3(p[0])}: ${n3(p[1])}` });
      if (right === 0) {
        const band = [1, -1].map(s => ({ type: 'line', data: QV.map(p => [p[0], T * (1 + s * 2 * Math.sqrt(2 / 2 ** p[0]))]), color: MUTED, width: 1.2, dash: '4 4', hover: false }));
        const ys = QV.map(p => p[1]).concat(T * 1.6, 0);
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 14], label: 'k (n = 2^k)', format: n0, ticks: 7 }, y: { domain: [0, niceUp(Math.max(...ys) * 1.05, 0.5)], label: 'Σ (Δw)²', format: n1 },
          legend: [{ label: 'Σ (Δw)²', color: C1 }, { label: 'T', color: C2 }, { label: 'T ± 2 standard deviations', color: MUTED }],
          series: band.concat([{ type: 'hline', value: T, color: C2, width: 2, dash: '' }, { type: 'line', data: QV, color: C1, width: 2.2 }, { type: 'points', data: [[k, qv]], color: C4, r: 6 }]), tooltip: p => `k = ${n0(p[0])}: ${n4(p[1])}` });
      } else {
        const ex = TV.map(p => [p[0], Math.sqrt(2 * 2 ** p[0] * T / Math.PI)]);
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 14], label: 'k (n = 2^k)', format: n0, ticks: 7 }, y: { domain: [0, niceUp(Math.max(...TV.map(p => p[1]), ...ex.map(p => p[1])) * 1.05, 10)], label: 'Σ |Δw|', format: n0 },
          legend: [{ label: 'Σ |Δw|', color: C1 }, { label: '√(2nT/π)', color: C2 }],
          series: [{ type: 'line', data: ex, color: C2, width: 2, dash: '5 4', hover: false }, { type: 'line', data: TV, color: C1, width: 2.2 }, { type: 'points', data: [[k, tv]], color: C4, r: 6 }], tooltip: p => `k = ${n0(p[0])}: ${n3(p[1])}` });
      }
      f.out.innerHTML = `<span>n = <b>${n}</b>, h = <b>${n4(h)}</b></span><span>Σ (Δw)² = <b>${n4(qv)}</b> (T = ${n2(T)})</span><span>Σ |Δw| = <b>${n3(tv)}</b></span><span>max |Δw| = <b>${n4(mx)}</b></span>`;
      explain(f.calc, null, [
        ['The partition consists of n equal parts with step h = T/n; every increment is \\(\\Delta w_i \\sim \\mathcal{N}(0, h)\\), with order of magnitude \\(\\sqrt{h}\\):', String.raw`n = ${n}, \quad h = \frac{${F(T, 2)}}{${n}} = ${F(h, 6)}, \quad \sqrt{h} = ${F(Math.sqrt(h), 4)}`],
        ['The expected value of the sum of squares is nh = T, its standard deviation is \\(\\sqrt{2/n}\\,T\\), which tends to 0:', String.raw`\sum_i(\Delta w_i)^2 = ${F(qv, 4)}, \qquad \mathbb{E} = T = ${F(T, 2)}, \quad \mathbb{D} = \sqrt{2/${n}}\cdot ${F(T, 2)} = ${F(Math.sqrt(2 / n) * T, 4)}`],
        ['The sum of absolute values: \\(\\mathbb{E}|\\Delta w_i| = \\sqrt{2h/\\pi}\\), so its expected value is \\(\\sqrt{2nT/\\pi}\\), which tends to infinity:', String.raw`\sum_i|\Delta w_i| = ${F(tv, 3)}, \qquad \sqrt{\frac{2\cdot ${n}\cdot ${F(T, 2)}}{\pi}} = ${F(Math.sqrt(2 * n * T / Math.PI), 3)}`],
        ['The contradiction if the total variation were finite: the sum of squares is at most the largest increment times the sum of absolute values, and the largest increment tends to 0 because of continuity.', String.raw`\sum_i(\Delta w_i)^2 \le \max_i|\Delta w_i|\cdot\sum_i|\Delta w_i| = ${F(mx, 4)}\cdot ${F(tv, 3)} = ${F(mx * tv, 3)}`],
        ['In summary: the sum of n terms of size \\(\\sqrt{h}\\) is \\(\\sqrt{nT} \\to \\infty\\), the sum of n terms of size h is T. The rule \\((dw)^2 = dt\\) abbreviates this; the sum of squares of a smooth function would tend to 0.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. ∫ w dw: a közelítő összeg függ az osztóponttól ----------
  function vizRS(root) {
    const f = frame(root, 'The limit of the approximating sums depends on the division point: Itô versus Stratonovich', 'On the left, on the same path, the approximating sums Σ w(τᵢ)Δwᵢ as the partition is refined (n = 2^k), with three division ratios: a = 0 (left end point, Itô), a = 1/2 (midpoint, Stratonovich), a = 1 (right end point). The dashed lines are the theoretical limits, the yellow points belong to the a chosen on the slider. On the right the histogram of the Itô sum (n = 64) on 2000 paths and the density of the exact distribution of (w(1)² − 1)/2.');
    let seed = 5, Z = null, H = null;
    const sA = slider(f.ctr, { label: 'Division ratio a', min: 0, max: 1, step: 0.25, value: 0.25, format: n2 }, upd);
    const sK = slider(f.ctr, { label: 'Partition: n = 2^k, k', min: 1, max: 10, step: 1, value: 6, format: n0 }, upd);
    actionButton(f, 'New path', () => { seed += 17; Z = null; upd(); });
    const [L, R] = twin(f);
    const M = 4096, T = 1;
    function sums(w, a, k) { const n = 2 ** k, st = M / n, off = Math.round(a * st); let s = 0; for (let i = 1; i <= n; i++) s += w[(i - 1) * st + off] * (w[i * st] - w[(i - 1) * st]); return s; }
    function hist() {
      const g = rng(424242), P = 2000, n = 64, vals = []; let m = 0, m2 = 0, ms = 0;
      for (let p = 0; p < P; p++) { let w = 0, s = 0, q = 0; for (let i = 0; i < n; i++) { const d = normal(g) / Math.sqrt(n); s += w * d; q += d * d; w += d; } vals.push(s); m += s; m2 += s * s; ms += s + q / 2; }
      m /= P; const v = m2 / P - m * m; ms /= P;
      const bw = 0.1, lo = -1, nb = 45, cnt = new Array(nb).fill(0); vals.forEach(x => { const b = Math.floor((x - lo) / bw); if (b >= 0 && b < nb) cnt[b]++; });
      return { m, v, ms, bars: cnt.map((c, i) => [lo + (i + 0.5) * bw, c / P / bw]) };
    }
    function upd() {
      if (!Z) Z = gaussVec(seed * 59 + 3, M);
      if (!H) H = hist();
      const w = cumPath(Z, T / M), a = sA.value, k = sK.value, n = 2 ** k, wT = w[M];
      const lim = x => (wT * wT - T) / 2 + x * T;
      const line = x => { const d = []; for (let kk = 1; kk <= 10; kk++) d.push([kk, sums(w, x, kk)]); return d; };
      const L0 = line(0), Lh = line(0.5), L1 = line(1), La = line(a), cur = sums(w, a, k);
      const ys = [...L0, ...Lh, ...L1].map(p => p[1]).concat(lim(0), lim(1));
      const lo = Math.min(...ys), hi = Math.max(...ys), pad = Math.max(0.15, (hi - lo) * 0.12);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [1, 10], label: 'k (n = 2^k)', format: n0, ticks: 9 }, y: { domain: [niceDn(lo - pad, 0.25), niceUp(hi + pad, 0.25)], label: 'Σ w(τᵢ)Δwᵢ', format: n2 },
        legend: [{ label: 'a = 0 (Itô)', color: C1 }, { label: 'a = 1/2 (Stratonovich)', color: C2 }, { label: 'a = 1', color: C3 }, { label: 'chosen a', color: C4, point: true }],
        series: [{ type: 'hline', value: lim(0), color: C1, dash: '5 4', width: 1.4 }, { type: 'hline', value: lim(0.5), color: C2, dash: '5 4', width: 1.4 }, { type: 'hline', value: lim(1), color: C3, dash: '5 4', width: 1.4 },
          { type: 'line', data: L0, color: C1, width: 2 }, { type: 'line', data: Lh, color: C2, width: 2 }, { type: 'line', data: L1, color: C3, width: 2 }, { type: 'points', data: La, color: C4, r: 3.5, ring: false }, { type: 'points', data: [[k, cur]], color: C4, r: 7 }], tooltip: p => `k = ${n0(p[0])}: ${n4(p[1])}` });
      const dens = []; for (let y = -0.49; y <= 3.5; y += 0.01) { const u = 2 * y + 1; dens.push([y, 2 * Math.exp(-u / 2) / Math.sqrt(2 * Math.PI * u)]); }
      const bars = H.bars.map(b => ({ type: 'segment', from: [b[0], 0], to: [b[0], b[1]], color: fade(C1, 70), width: 6 }));
      const ym = Math.max(...H.bars.map(b => b[1])) * 1.25;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 3.5], label: '∫₀¹ w dw', format: n1, ticks: 5 }, y: { domain: [0, niceUp(ym, 0.2)], label: 'Density', format: n1 },
        legend: [{ label: 'Itô sum, 2000 paths', color: C1 }, { label: 'density of (w(1)² − 1)/2', color: C2 }, { label: 'average', color: C4 }],
        series: bars.concat([{ type: 'line', data: dens, color: C2, width: 2, hover: false }, { type: 'vline', value: H.m, color: C4, dash: '4 4' }]), tooltip: p => `${n2(p[0])}: ${n3(p[1])}` });
      const qv = (() => { const st = M / n; let q = 0; for (let i = 1; i <= n; i++) { const d = w[i * st] - w[(i - 1) * st]; q += d * d; } return q; })();
      const corr = cur - (wT * wT / 2 - qv / 2);
      f.out.innerHTML = `<span>w(1) = <b>${n4(wT)}</b></span><span>S_n^(a) = <b>${n4(cur)}</b>, limit: <b>${n4(lim(a))}</b></span><span>On 2000 paths: average <b>${n4(H.m)}</b>, variance <b>${n4(H.v)}</b> (theory: 0 and T²/2 = 0.5)</span>`;
      explain(f.calc, null, [
        ['The end point of the path and the value of the Itô integral on this path:', String.raw`w(T) = ${F(wT, 4)}, \qquad \int_0^T w\,dw = \frac{w(T)^2 - T}{2} = \frac{${F(wT * wT, 4)} - 1}{2} = ${F(lim(0), 4)}`],
        [`The approximating sum with division ratio a = ${n2(a)} and n = ${n} intervals (\\(\\tau_i = t_{i-1} + a\\,h\\)):`, String.raw`S_n^{(a)} = \sum_{i=1}^{${n}} w(\tau_i)\,\Delta w_i = ${F(cur, 4)}`],
        ['Splitting it: the left end point part consists of a telescoping sum and half of the sum of squares, the remainder is the increment between \\(t_{i-1}\\) and \\(\\tau_i\\) times \\(\\Delta w_i\\):', String.raw`S_n^{(a)} = \underbrace{\tfrac{1}{2}w(T)^2}_{${F(wT * wT / 2, 4)}} - \underbrace{\tfrac{1}{2}\textstyle\sum_i(\Delta w_i)^2}_{${F(qv / 2, 4)}} + \underbrace{\textstyle\sum_i\big(w(\tau_i) - w(t_{i-1})\big)\Delta w_i}_{${F(corr, 4)}}`],
        ['The expected value of the third term is \\(a\\,h\\) per interval, aT in total; the sum of squares tends to T. So the limit is:', String.raw`\frac{w(T)^2 - T}{2} + aT = ${F(lim(0), 4)} + ${F(a, 2)}\cdot 1 = ${F(lim(a), 4)}`],
        ['The chart on the right checks the isometry: \\(\\mathbb{E}\\int_0^1 w^2\\,dt = \\int_0^1 t\\,dt = 1/2\\) is the variance of the Itô integral, and its expected value is 0. On the same sample the average of the Stratonovich sum is around 1/2 (it is not a martingale):', String.raw`\overline{I} = ${F(H.m, 4)}, \quad s^2 = ${F(H.v, 4)} \approx 0.5, \qquad \overline{S^{(1/2)}} \approx ${F(H.ms, 4)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Itô-formula egy trajektórián ----------
  const FN = [
    { b: 'w²', f: (t, x) => x * x, ft: () => 0, fx: (t, x) => 2 * x, fxx: () => 2, tex: String.raw`f(x) = x^2, \quad f'(x) = 2x, \quad f''(x) = 2`, d: String.raw`d\big(w^2\big) = 2w\,dw + dt` },
    { b: 'w³', f: (t, x) => x ** 3, ft: () => 0, fx: (t, x) => 3 * x * x, fxx: (t, x) => 6 * x, tex: String.raw`f(x) = x^3, \quad f'(x) = 3x^2, \quad f''(x) = 6x`, d: String.raw`d\big(w^3\big) = 3w^2\,dw + 3w\,dt` },
    { b: 'eʷ', f: (t, x) => Math.exp(x), ft: () => 0, fx: (t, x) => Math.exp(x), fxx: (t, x) => Math.exp(x), tex: String.raw`f(x) = e^x, \quad f'(x) = f''(x) = e^x`, d: String.raw`d\big(e^w\big) = e^w\,dw + \tfrac{1}{2}e^w\,dt` },
    { b: 'sin w', f: (t, x) => Math.sin(x), ft: () => 0, fx: (t, x) => Math.cos(x), fxx: (t, x) => -Math.sin(x), tex: String.raw`f(x) = \sin x, \quad f'(x) = \cos x, \quad f''(x) = -\sin x`, d: String.raw`d(\sin w) = \cos w\,dw - \tfrac{1}{2}\sin w\,dt` },
    { b: 'exp(w − t/2)', f: (t, x) => Math.exp(x - t / 2), ft: (t, x) => -0.5 * Math.exp(x - t / 2), fx: (t, x) => Math.exp(x - t / 2), fxx: (t, x) => Math.exp(x - t / 2), tex: String.raw`f(t, x) = e^{x - t/2}, \quad f_t = -\tfrac{1}{2}f, \quad f_x = f_{xx} = f`, d: String.raw`d\big(e^{w - t/2}\big) = e^{w - t/2}\,dw` },
  ];
  function vizIto(root) {
    const f = frame(root, 'The Itô formula at work: the classical chain rule slips, the Itô correction puts it right', 'Three curves on a Brownian path: the true f(t, w(t)) − f(0, 0) (blue), the sum by the classical chain rule Σ(f_t Δt + f_x Δw) (yellow), and the sum by the Itô formula, which adds the correction ½ Σ f_xx Δt to it (pink, dashed). n is the number of steps of the discretisation.');
    let fi = 0, seed = 9, Z = null;
    modeButtons(f, FN.map(x => 'f = ' + x.b), i => { fi = i; upd(); });
    const sK = slider(f.ctr, { label: 'Number of steps: n = 2^k, k', min: 3, max: 12, step: 1, value: 8, format: n0 }, upd);
    const sT = slider(f.ctr, { label: 'Horizon T', min: 0.5, max: 3, step: 0.25, value: 1, format: n2 }, upd);
    actionButton(f, 'New path', () => { seed += 11; Z = null; upd(); });
    const M = 4096;
    function upd() {
      if (!Z) Z = gaussVec(seed * 73 + 1, M);
      const T = sT.value, w = cumPath(Z, T / M), k = sK.value, n = 2 ** k, st = M / n, h = T / n, fn = FN[fi];
      const tru = [[0, 0]], cla = [[0, 0]], ito = [[0, 0]]; let sc = 0, sk = 0;
      const f0 = fn.f(0, 0);
      for (let i = 1; i <= n; i++) { const t0 = (i - 1) * h, x0 = w[(i - 1) * st], x1 = w[i * st], dw = x1 - x0; sc += fn.ft(t0, x0) * h + fn.fx(t0, x0) * dw; sk += 0.5 * fn.fxx(t0, x0) * h; cla.push([i * h, sc]); ito.push([i * h, sc + sk]); }
      const stp = Math.max(1, M / 2048); for (let i = stp; i <= M; i += stp) tru.push([i / M * T, fn.f(i / M * T, w[i]) - f0]);
      const all = [...tru, ...cla, ...ito].map(p => p[1]), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(0.1, (hi - lo) * 0.1);
      draw(f.plot, { width: 760, height: 340, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 6 }, y: { domain: [lo - pad, hi + pad], label: 'f(t, w(t)) − f(0, 0)', format: n2 },
        legend: [{ label: 'true change', color: C1 }, { label: 'classical chain rule', color: C4 }, { label: 'Itô-formula', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: tru, color: C1, width: 2.8 }, { type: 'line', data: cla, color: C4, width: 2 }, { type: 'line', data: ito, color: C2, width: 2, dash: '6 4' }], tooltip: p => `t = ${n3(p[0])}: ${n4(p[1])}` });
      const tv = tru[tru.length - 1][1];
      f.out.innerHTML = `<span>true: <b>${n4(tv)}</b></span><span>classical: <b>${n4(sc)}</b></span><span>Itô correction ½Σ f_xx Δt: <b>${n4(sk)}</b></span><span>Itô: <b>${n4(sc + sk)}</b> (difference ${n4(sc + sk - tv)})</span>`;
      explain(f.calc, null, [
        ['The chosen function and its derivatives, and the Itô formula for it:', String.raw`${fn.tex} \qquad\Longrightarrow\qquad ${fn.d}`],
        ['The sum by the classical chain rule: we take the derivatives at the beginning of the step (this is already the approximating sum of the Itô integral, plus the \\(f_t\\) term for a time-dependent f):', String.raw`\sum_{i=1}^{${n}}\big(f_t\,\Delta t + f_x\,\Delta w_i\big) = ${F(sc, 4)}`],
        ['The true change up to T:', String.raw`f\big(T, w(T)\big) - f(0, 0) = ${F(tv, 4)}`],
        ['The difference is given by the second-order Taylor term, because \\((\\Delta w_i)^2 \\approx \\Delta t\\); adding this we get the value by the Itô formula:', String.raw`\tfrac{1}{2}\sum_i f_{xx}\,\Delta t = ${F(sk, 4)}, \qquad ${F(sc, 4)} + ${pr(sk)} = ${F(sc + sk, 4)} \approx ${F(tv, 4)}`],
        [`The remaining difference (${n4(sc + sk - tv)}) comes from the discretisation: the sum of the differences between \\((\\Delta w_i)^2\\) and \\(\\Delta t\\), and the third-order terms. As n increases it tends to 0, whereas the error of the classical chain rule (${n4(sc - tv)}) does not vanish. For the exponential martingale (last button) the Itô correction exactly cancels the \\(f_t\\) term, so the change is purely \\(\\int f\\,dw\\): there is no dt term, so it is a martingale.`, null],
      ]);
    }
    upd();
  }
  const pr = (v, d = 4) => (v < 0 ? `(${F(v, d)})` : F(v, d));

  // ---------- 4b. Geometriai Brown-mozgás: várható érték kontra medián ----------
  function vizGBM(root) {
    const f = frame(root, 'Geometric Brownian motion: the expected value and the median move apart', '400 simulated share price paths (30 are visible, faintly), S₀ = 100. Pink: the theoretical expected value S₀·e^(μt); green: the theoretical median S₀·e^((μ − σ²/2)t); yellow dashed: the average of the 400 paths. The −σ²/2 shift comes from the Itô formula.');
    const sM = slider(f.ctr, { label: 'Drift μ (annual)', min: -0.1, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatility σ (annual)', min: 0.05, max: 0.8, step: 0.01, value: 0.4, format: p0 }, upd);
    const sT = slider(f.ctr, { label: 'Horizon T (years)', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const P = 400, STEPS = 60, Z = []; { const g = rng(777); for (let p = 0; p < P; p++) { const r = new Float64Array(STEPS); for (let i = 0; i < STEPS; i++) r[i] = normal(g); Z.push(r); } }
    function upd() {
      const mu = sM.value, sig = sS.value, T = sT.value, h = T / STEPS, S0 = 100, paths = [], ends = [], avg = new Float64Array(STEPS + 1);
      for (let p = 0; p < P; p++) { let w = 0; const d = [[0, S0]]; avg[0] += S0; for (let i = 1; i <= STEPS; i++) { w += Math.sqrt(h) * Z[p][i - 1]; const s = S0 * Math.exp((mu - sig * sig / 2) * i * h + sig * w); d.push([i * h, s]); avg[i] += s; } ends.push(d[STEPS][1]); if (p < 30) paths.push({ type: 'line', data: d, color: fade(C1, 30), width: 1, hover: false }); }
      const mean = [], med = [], emp = []; for (let i = 0; i <= STEPS; i++) { const t = i * h; mean.push([t, S0 * Math.exp(mu * t)]); med.push([t, S0 * Math.exp((mu - sig * sig / 2) * t)]); emp.push([t, avg[i] / P]); }
      const so = ends.slice().sort((a, b) => a - b), q90 = so[Math.floor(0.9 * P)], smed = so[P / 2], EM = S0 * Math.exp(mu * T), MD = S0 * Math.exp((mu - sig * sig / 2) * T);
      const above = ends.filter(x => x > EM).length / P, pTh = 1 - normCdf(sig * Math.sqrt(T) / 2);
      const ytop = Math.max(EM, q90, S0 * 1.5, avg[STEPS] / P) * 1.12;
      draw(f.plot, { width: 760, height: 340, autoFit: false, x: { domain: [0, T], label: 't (years)', format: n0, ticks: 6 }, y: { domain: [0, niceUp(ytop, 50)], label: 'S(t)', format: n0 },
        legend: [{ label: 'paths', color: C1 }, { label: 'expected value S₀·e^(μt)', color: C2 }, { label: 'median', color: C3 }, { label: 'simulated average', color: C4 }],
        series: paths.concat([{ type: 'hline', value: S0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: mean, color: C2, width: 2.6 }, { type: 'line', data: med, color: C3, width: 2.6 }, { type: 'line', data: emp, color: C4, width: 2, dash: '6 4' }]), tooltip: p => `t = ${n1(p[0])}: ${n1(p[1])}` });
      f.out.innerHTML = `<span>𝔼S(T) = <b>${n1(EM)}</b> (simulated: ${n1(avg[STEPS] / P)})</span><span>median = <b>${n1(MD)}</b> (simulated: ${n1(smed)})</span><span>ends above the expected value: <b>${p0(pTh)}</b> (simulated: ${p0(above)})</span>`;
      explain(f.calc, null, [
        [`The Itô formula for the logarithm: \\(f(x) = \\log x\\), \\(f'(x) = 1/x\\), \\(f''(x) = -1/x^2\\), and \\((dS)^2 = \\sigma^2S^2\\,dt\\):`, String.raw`d\log S = \frac{dS}{S} - \frac{1}{2}\frac{(dS)^2}{S^2} = \Big(\mu - \frac{\sigma^2}{2}\Big)dt + \sigma\,dw = (${F(mu, 2)} - ${F(sig * sig / 2, 4)})\,dt + ${F(sig, 2)}\,dw`],
        ['Integrating, we get the solution; the median belongs to the value \\(w(T) = 0\\), because w(T) is symmetric:', String.raw`S(T) = S_0e^{(\mu - \sigma^2/2)T + \sigma w(T)}, \qquad \mathrm{med}\,S(T) = 100\,e^{${F(mu - sig * sig / 2, 4)}\cdot ${T}} = ${F(MD, 2)}`],
        ['For the expected value we need \\(\\mathbb{E}e^{\\sigma w(T)} = e^{\\sigma^2T/2}\\) (the expected value of the lognormal distribution); this exactly cancels the \\(-\\sigma^2/2\\):', String.raw`\mathbb{E}S(T) = S_0e^{(\mu - \sigma^2/2)T}\cdot e^{\sigma^2T/2} = 100\,e^{${F(mu, 2)}\cdot ${T}} = ${F(EM, 2)}`],
        ['The probability that S(T) ends above its expected value:', String.raw`P\big(S(T) \gt \mathbb{E}S(T)\big) = P\big(\sigma w(T) \gt \sigma^2T/2\big) = 1 - \Phi\Big(\frac{${F(sig, 2)}\sqrt{${T}}}{2}\Big) = ${F(pTh, 4)}`],
        ['With a large σ and a long T the expected value is pulled up by a few exceptionally good paths, and the typical outcome (the median) is well below it; if σ > \\(\\sqrt{2\\mu}\\), the median even decreases. This is called volatility drag. This is also why the simulated average fluctuates strongly in a small sample.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Euler–Maruyama ----------
  const MODELS = [
    { b: 'GBM', x0: 1, a: (x, s) => 0.1 * x, s: (x, s) => s * x, tex: s => String.raw`dX = 0.1\,X\,dt + ${F(s, 2)}\,X\,dw, \ X_0 = 1`, exact: true },
    { b: 'Ornstein–Uhlenbeck', x0: 0, a: x => 2 * (1 - x), s: (x, s) => s, tex: s => String.raw`dX = 2(1 - X)\,dt + ${F(s, 2)}\,dw, \ X_0 = 0` },
    { b: 'CIR (√X)', x0: 0.5, a: x => 2 * (1 - x), s: (x, s) => s * Math.sqrt(Math.max(x, 0)), tex: s => String.raw`dX = 2(1 - X)\,dt + ${F(s, 2)}\sqrt{X^+}\,dw, \ X_0 = 0.5` },
  ];
  function vizEM(root) {
    const f = frame(root, 'Euler–Maruyama approximation and the strong error', 'On the left, on the same Brownian path, the exact solution (explicit for GBM, otherwise with 4096 steps) (blue) and the coarse Euler–Maruyama approximation with n steps (yellow). On the right the strong error, 𝔼|X_n(T) − X(T)|, averaged over 200 paths, on a log₂ scale, with guide lines of slope 1/2 and 1.');
    let mi = 0, seed = 21, Z = null, errCache = {};
    modeButtons(f, MODELS.map(m => m.b), i => { mi = i; upd(); });
    const sK = slider(f.ctr, { label: 'Coarse number of steps: n = 2^k, k', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Diffusion coefficient σ', min: 0.1, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    actionButton(f, 'New path', () => { seed += 19; Z = null; upd(); });
    const [L, R] = twin(f);
    const M = 4096, T = 1;
    function solve(md, s, w, n) { const st = M / n, h = T / n, out = new Float64Array(n + 1); out[0] = md.x0; for (let i = 1; i <= n; i++) { const x = out[i - 1]; out[i] = x + md.a(x, s) * h + md.s(x, s) * (w[i * st] - w[(i - 1) * st]); } return out; }
    function ref(md, s, w) { if (md.exact) { const out = new Float64Array(M + 1); for (let i = 0; i <= M; i++) out[i] = md.x0 * Math.exp((0.1 - s * s / 2) * i / M * T + s * w[i]); return out; } return solve(md, s, w, M); }
    function strong(md, s) {
      const key = mi + ':' + s; if (errCache[key]) return errCache[key];
      const g = rng(99991), P = 200, err = new Array(11).fill(0), zz = new Float64Array(M);
      for (let p = 0; p < P; p++) { for (let i = 0; i < M; i++) zz[i] = normal(g); const w = cumPath(zz, T / M), X = ref(md, s, w)[M]; for (let k = 1; k <= 10; k++) err[k] += Math.abs(solve(md, s, w, 2 ** k)[2 ** k] - X) / P; }
      return (errCache[key] = err);
    }
    function upd() {
      if (!Z) Z = gaussVec(seed * 41 + 9, M);
      const md = MODELS[mi], s = sS.value, k = sK.value, n = 2 ** k, w = cumPath(Z, T / M), X = ref(md, s, w), Y = solve(md, s, w, n);
      const refPts = []; for (let i = 0; i <= M; i += 4) refPts.push([i / M * T, X[i]]);
      const emPts = []; for (let i = 0; i <= n; i++) emPts.push([i / n * T, Y[i]]);
      const all = refPts.map(p => p[1]).concat(emPts.map(p => p[1])), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(0.05, (hi - lo) * 0.1);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'X(t)', format: n2 },
        legend: [{ label: md.exact ? 'exact solution' : 'fine (4096 steps)', color: C1 }, { label: `Euler–Maruyama, n = ${n}`, color: C4 }],
        series: [{ type: 'line', data: refPts, color: C1, width: 1.4, hover: false }, { type: 'line', data: emPts, color: C4, width: 2.2 }, { type: 'points', data: n <= 64 ? emPts : [], color: C4, r: 3.5 }], tooltip: p => `t = ${n3(p[0])}: ${n4(p[1])}` });
      const err = strong(md, s), pts = []; for (let kk = 1; kk <= 10; kk++) pts.push([kk, Math.log2(Math.max(err[kk], 1e-12))]);
      const mx = pts.reduce((a, p) => a + p[0], 0) / 10, my = pts.reduce((a, p) => a + p[1], 0) / 10, slope = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
      const y0 = pts[0][1] + 0.8, g1 = [[1, y0], [10, y0 - 4.5]], g2 = [[1, y0], [10, y0 - 9]];
      const ys = pts.map(p => p[1]).concat(g2[1][1], g1[1][1]);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [1, 10], label: 'k (n = 2^k)', format: n0, ticks: 9 }, y: { domain: [Math.floor(Math.min(...ys)) - 0.5, Math.ceil(Math.max(...ys)) + 0.5], label: 'log₂ 𝔼|error|', format: n0 },
        legend: [{ label: 'strong error', color: C1 }, { label: 'order 1/2', color: MUTED }, { label: 'order 1', color: C3 }],
        series: [{ type: 'line', data: g1, color: MUTED, width: 1.4, dash: '5 4', hover: false }, { type: 'line', data: g2, color: C3, width: 1.4, dash: '2 4', hover: false }, { type: 'line', data: pts, color: C1, width: 2.2 }, { type: 'points', data: [[k, pts[k - 1][1]]], color: C4, r: 6 }], tooltip: p => `k = ${n0(p[0])}: 2^${n2(p[1])}` });
      const h = T / n, dw0 = w[M / n] - w[0], a0 = md.a(md.x0, s), b0 = md.s(md.x0, s);
      f.out.innerHTML = `<span>X(T) = <b>${n4(X[M])}</b></span><span>X_n(T) = <b>${n4(Y[n])}</b></span><span>average error (n = ${n}): <b>${n4(err[k])}</b></span><span>estimated order: <b>${n2(-slope)}</b></span>`;
      explain(f.calc, null, [
        ['The model and the Euler–Maruyama step: we fix the coefficients at the beginning of the step (left end point, as in the Itô integral):', String.raw`${md.tex(s)}, \qquad X_{i+1} = X_i + a(X_i)\,\Delta t + \sigma(X_i)\,\Delta w_i, \quad \Delta t = ${F(h, 5)}`],
        ['The first step on this path:', String.raw`X_1 = ${F(md.x0, 2)} + ${F(a0, 3)}\cdot ${F(h, 5)} + ${F(b0, 3)}\cdot ${pr(dw0, 4)} = ${F(Y[1], 4)}`],
        ['The difference between the coarse approximation and the reference at T, on this single path:', String.raw`|X_n(T) - X(T)| = |${F(Y[n], 4)} - ${F(X[M], 4)}| = ${F(Math.abs(Y[n] - X[M]), 5)}`],
        [`The strong error averaged over 200 paths with \\(n = ${n}\\) is ${n4(err[k])}; in the right chart the slope of the line of the log₂ error is the estimate of the order: ${n2(-slope)}.`, String.raw`\mathbb{E}|X_n(T) - X(T)| \approx C\cdot n^{-\gamma}, \qquad \hat{\gamma} = ${F(-slope, 2)}`],
        ['Theory: with Lipschitz coefficients the strong order of Euler–Maruyama is 1/2, because the error per step is dominated by the term \\(\\tfrac{1}{2}\\sigma\\sigma\'((\\Delta w)^2 - \\Delta t)\\) (the Milstein scheme corrects this). With additive noise (Ornstein–Uhlenbeck) \\(\\sigma\' = 0\\), so the order is 1. The coefficient \\(\\sqrt{X}\\) of the CIR model is not Lipschitz at 0, where convergence can be slower too, and negative values have to be cut off (\\(X^+\\)). The measured slope can be better than 1/2 if the term \\(\\sigma\\sigma\'\\) is small (small σ, or X stays far from 0): in this case the error term of order 1/2 begins to dominate only at a very fine step.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pfm/wiener'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        w: ['w(t)', 'Standard Wiener process (Brownian motion): w(0) = 0, independent N(0, t − s) increments, continuous paths.'],
        B: ['B(t)', 'Brownian motion with diffusion coefficient σ².'],
        dw: ['dw', 'The “infinitesimal” increment of the Wiener process; it has a meaning only under an integral, (dw)² = dt.'],
        dt: ['dt, Δt', 'Time step.'], Dw: ['Δwᵢ', 'The increment of the Wiener process on the i-th interval: w(tᵢ) − w(tᵢ₋₁) ~ N(0, h).'],
        qv: ['[X](t)', 'Quadratic variation: the limit of the sum of squares of the increments. For the Wiener process t; [X₁, X₂] is the quadratic covariation.'],
        Ft: ['𝓕ₜ', 'Filtration: the information available up to t.'], MT: ['𝓜_T', 'Adapted processes for which 𝔼∫₀ᵀ f² dt < ∞; for them the integral is a martingale and an isometry.'],
        PT: ['𝓟_T', 'Adapted processes for which ∫₀ᵀ f² dt < ∞ with probability 1; for them the integral is only a local martingale.'],
        e: ['e(t, ω)', 'Elementary process: constant on each interval, its value is known at the beginning of the interval.'], al: ['αᵢ', 'The value of the elementary process on the i-th interval; 𝓕(tᵢ₋₁)-measurable.'],
        chi: ['χ', 'Indicator function: 1 on the set, 0 outside it.'], IT: ['I_T(e)', 'The Itô integral of the elementary process: Σ αᵢ Δwᵢ.'],
        tau: ['τᵢ', 'The division point of the approximating sum in the i-th interval: (1 − a)tᵢ₋₁ + a·tᵢ.'], Sn: ['S_n^(a)', 'Approximating sum of Riemann–Stieltjes type with division ratio a.'],
        f: ['f, fₜ, fₓ, fₓₓ', 'The function, and its partial derivatives with respect to time and x (fₓₓ: second derivative).'],
        a: ['a(t), a(t, X)', 'Drift: the coefficient of dt.'], sig: ['σ', 'Diffusion coefficient, the factor of the dw term; for a share price the volatility.'],
        mu: ['μ', 'The drift of geometric Brownian motion (expected rate of return).'], X: ['X(t)', 'Itô process or solution of an SDE.'], S: ['S(t), S₀', 'Share price.'],
        rho: ['ρ', 'The correlation of the two Wiener processes: dw₁dw₂ = ρ dt.'], kap: ['κ', 'The speed of mean reversion in the Ornstein–Uhlenbeck process.'], th: ['θ', 'Long-term level (OU), or the parameter of the exponential martingale.'],
        xi: ['ξ', 'Initial value: X(0) = ξ.'], E: ['𝔼', 'Expected value.'], D2: ['𝔻²', 'Variance.'], N01: ['𝒩(m, s²)', 'Normal distribution.'], Phi: ['Φ', 'Standard normal distribution function.'],
        T: ['T', 'Horizon (the upper limit of the integration).'], h: ['h', 'Step: T/n.'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])w(?:_[12])?(?:\([^()]*\))?(?![A-Za-z])`, 'w'], [String.raw`(?<![A-Za-z\\{_])B\((?:t|s)\)`, 'B'], [String.raw`dw(?:_[12])?(?:\((?:t|s)\))?`, 'dw'],
        [String.raw`\\Delta w(?:_i)?`, 'Dw'], [String.raw`\\Delta t(?:_i)?`, 'dt'], [String.raw`\[X(?:_1,\s*X_2|_i,\s*X_j)?\](?:\(t\))?|\[w_1,\s*w_2\]\(t\)`, 'qv'],
        [String.raw`\\mathcal\{F\}_(?:t|s|\{t_\{i-1\}\})`, 'HUF'], [String.raw`\\mathcal\{M\}_T`, 'MT'], [String.raw`\\mathcal\{P\}_T`, 'PT'],
        [String.raw`(?<![A-Za-z\\{_])e\(t(?:,\s*\\omega)?\)`, 'e'], [String.raw`\\alpha_i`, 'al'], [String.raw`\\chi(?:_\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})?`, 'chi'], [String.raw`I_T\(e\)`, 'IT'],
        [String.raw`\\tau_i`, 'tau'], [String.raw`S_n\^\{\(a\)\}`, 'Sn'], [String.raw`f_\{xx\}|f_\{x_ix_j\}|f_\{x_i\}|f_\{tx\}|f_\{tt\}|f_t|f_x|f''|f'(?!')`, 'f'],
        [String.raw`(?<![A-Za-z\\{_])a\(t(?:,\s*(?:X\(t\)|X|x|y))?\)`, 'a'], [String.raw`\\sigma(?:_[12ij])?(?:\(t(?:,\s*(?:X\(t\)|X\(s\)|X|x|y))?\)|\(s,\s*X(?:\(s\))?\))?(?![A-Za-z])`, 'sig'],
        [String.raw`\\mu(?![A-Za-z])`, 'mu'], [String.raw`(?<![A-Za-z\\{_])X(?:_[12i]|_\{i\+1\})?\((?:t|s|0)\)`, 'X'], [String.raw`(?<![A-Za-z\\{_])S_0|(?<![A-Za-z\\{_])S\((?:t|T|t_i|t_\{i-1\})\)`, 'S'],
        [String.raw`\\rho(?:_\{ij\})?`, 'rho'], [String.raw`\\kappa`, 'cap'], [String.raw`\\theta`, 'th'], [String.raw`\\xi`, 'xi'],
        [String.raw`\\mathbb\{E\}`, 'E'], [String.raw`\\mathbb\{D\}\^2`, 'D2'], [String.raw`\\mathcal\{N\}`, 'N01'], [String.raw`\\Phi`, 'Phi'],
      ],
      terms: [
        ['Brownian motion', 'Brownian motion', 'A continuous process with independent and stationary normal increments; identical to the Wiener process (Lévy).'],
        ['Wiener process', 'Wiener process', 'A continuous, square-integrable martingale, w(0) = 0, with conditional variance t − s.'],
        ['path', 'Path', 'One realisation of the process as a function of time.'], ['filtration', 'Filtration', 'A growing family of information: 𝓕ₛ ⊆ 𝓕ₜ if s ≤ t.'],
        ['adapted', 'Adapted process', 'Its value can be determined from the information available up to t.'], ['local martingale', 'Local martingale', 'Stopped at a sequence of stopping times it is a martingale; it is not necessarily one itself.'],
        ['quadratic variation', 'Quadratic variation', 'The limit of the sum of squares of the increments: t for the Wiener process.'], ['total variation', 'Total variation', 'The supremum of Σ|Δf|: the vertical path length of the graph.'],
        ['bounded variation', 'Function of bounded variation', 'Its total variation is finite; every smooth function is like this, the Wiener process is not.'],
        ['Riemann–Stieltjes', 'Riemann–Stieltjes integral', 'The limit of Σ f(τᵢ)Δgᵢ; it needs a g of bounded variation.'], ['Stratonovich', 'Stratonovich integral', 'An integral formed with midpoint approximating sums; it follows the classical chain rule but is not a martingale.'],
        ['Itô integral', 'Itô integral', 'The L² limit of left end point approximating sums: martingale, isometry.'], ['isometry', 'Itô isometry', '𝔼(∫f dw)² = 𝔼∫f² dt.'],
        ['elementary process', 'Elementary process', 'A process constant on each interval, whose value is known at the beginning of the interval.'], ['Itô-formula', 'Itô-formula', 'The stochastic chain rule: df = f′dX + ½f″d[X].'],
        ['Itô process', 'Itô process', 'A process of the form dX = a dt + σ dw.'], ['stochastic differential equation', 'Stochastic differential equation (SDE)', 'dX = a(t, X)dt + σ(t, X)dw, interpreted as an integral equation.'],
        ['strong solution', 'Strong solution', 'An adapted, continuous solution satisfied path by path for a given Wiener process.'], ['Lipschitz', 'Lipschitz condition', '|g(x) − g(y)| ≤ c|x − y|.'],
        ['linear growth', 'Linear growth condition', '|a| + |σ| ≤ K(1 + |x|²)^{1/2}: it rules out explosion in finite time.'], ['geometric Brownian motion', 'Geometric Brownian motion', 'dS = μS dt + σS dw; its solution is S₀e^{(μ − σ²/2)t + σw}.'],
        ['Euler–Maruyama', 'Euler–Maruyama scheme', 'Xᵢ₊₁ = Xᵢ + a(Xᵢ)Δt + σ(Xᵢ)Δwᵢ; its strong order is 1/2.'], ['Milstein', 'Milstein scheme', 'The Euler–Maruyama scheme supplemented with the term ½σσ′((Δw)² − Δt); its strong order is 1.'],
        ['self-similar', 'Self-similarity', 'w(ct)/√c is again a Wiener process.'], ['heat equation', 'Heat (diffusion) equation', '∂p/∂t = ½ ∂²p/∂x²; its solution is the density of Brownian motion.'],
        ['modification', 'Modification', 'A process that agrees with probability 1 for every t.'], ['iterated logarithm', 'Law of the iterated logarithm', 'limsup w(t)/√(2t log log t) = 1.'],
        ['reflection principle', 'Reflection principle', 'P(max w ≥ a) = 2P(w(T) ≥ a).'], ['Ornstein–Uhlenbeck', 'Ornstein–Uhlenbeck process', 'dX = κ(θ − X)dt + σ dw: mean-reverting (Vasicek).'],
        ['volatility drag', 'Volatility drag', 'The return of the median is μ − σ²/2, smaller than the expected μ.'], ['exponential martingale', 'Exponential martingale', 'e^{θw − θ²t/2}: an Itô differential without a dt term.'],
        ['multiplication table', 'Itô multiplication table', 'dt·dt = dt·dw = 0, dw·dw = dt, dw₁dw₂ = ρdt.'], ['strong order', 'Strong order', 'γ if 𝔼|X_n(T) − X(T)| ≤ C·n^(−γ).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizWalk(c.querySelector('#viz-walk')); vizQV(c.querySelector('#viz-qv')); vizRS(c.querySelector('#viz-rs'));
      vizIto(c.querySelector('#viz-ito')); vizGBM(c.querySelector('#viz-gbm')); vizEM(c.querySelector('#viz-em'));
      wireJumps(c);
    },
  };
})();
