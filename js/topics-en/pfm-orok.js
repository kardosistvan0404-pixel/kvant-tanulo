/* English version of js/topics/pfm-orok.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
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

  // ---------- zárt képletek ----------
  // ½σ²β(β−1) + (r−q)β − r = 0 gyökei
  function perpRoots(sig, r, q) { const a = sig * sig / 2, b = r - q - a, d = Math.sqrt(b * b + 4 * a * r); return { bp: (-b + d) / (2 * a), bm: (-b - d) / (2 * a) }; }
  // orosz opció: ½σ²β(β−1) − (r−q)β − q = 0 gyökei, ψ*, A, B
  function russian(sig, r, q) {
    const a = sig * sig / 2, b = -(a + r - q), c = -q, d = Math.sqrt(b * b - 4 * a * c), g1 = (-b + d) / (2 * a), g2 = (-b - d) / (2 * a);
    const ratio = g1 * (1 - g2) / (g2 * (1 - g1)), ps = Math.pow(ratio, 1 / (g1 - g2));
    const A = ps / (g1 * (Math.pow(ps, g1) - Math.pow(ps, g2))), B = -A * g1 / g2;
    return { g1, g2, ratio, ps, A, B, v: x => (x >= ps ? x : A * Math.pow(x, g1) + B * Math.pow(x, g2)) };
  }
  // Merton: π*, ν, bizonyossági egyenértékű hozam
  function merton(mu, sig, r, gam, rho) {
    const th = (mu - r) / sig, pi = th / (gam * sig), ce = r + th * th / (2 * gam), nu = (rho - (1 - gam) * ce) / gam;
    return { th, pi, ce, nu };
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    perput: { type: 'cf', n: 4, w: 860, rowH: 110, left: 240, right: 90, ticks: ['0', '…', 'τ: S first ≤ 71.43', '…', '∞'],
      rows: [{ name: 'Buyer of the put', sub: 'perpetual American put, K = 100', flows: [{ t: 0, v: -12.32, text: '−12.32 premium' }, { t: 2, v: 28.57, text: '+28.57 = 100 − 71.43' }] },
        { name: 'Seller of the put', sub: 'hedges (short delta)', flows: [{ t: 0, v: 12.32, text: '+12.32' }, { t: 2, v: -28.57, text: '−28.57' }] }],
      caption: 'Perpetual American put option (S₀ = 100, K = 100, σ = 20%, r = 5%, no dividends). There is no expiry: the buyer exercises when the share price first reaches the threshold S* = 71.43; the buyer then hands over the share worth 71.43 and receives 100. The exercise time τ is random, and with a probability of 39.6% it never comes (because of the positive drift of the share price), in which case the option simply never pays. There is no such product on exchanges; in practice warrants with a very long term, callable perpetual bonds (the issuer\'s American call option) and real options (the right to postpone an investment) behave like this.' },
    rus: { type: 'cf', n: 4, w: 860, rowH: 110, left: 240, right: 100, ticks: ['0 (S = M = 100)', '…', 't₁: peak, M = 130', '…', 'τ: S ≤ 130/1.5156 = 85.77'],
      rows: [{ name: 'Buyer of the Russian option', sub: 'no expiry, pays: M(τ)', flows: [{ t: 0, v: -124.05, text: '−124.05 premium' }, { t: 4, v: 130, text: '+130.00 = M(τ)' }] },
        { name: 'Seller of the Russian option', sub: 'hedges', flows: [{ t: 0, v: 124.05, text: '+124.05' }, { t: 4, v: -130, text: '−130.00' }] }],
      caption: 'Perpetual Russian option (S₀ = M₀ = 100, σ = 20%, r = 5%, dividend yield q = 4%). The holder can exercise at any time and then receives in cash the maximum of the share price so far (a given initial level M₀ also counts). There is no cash flow in between. On the example path the peak at t₁ was 130; the buyer exercises when the share price falls to 1/1.5156 ≈ 66% of the peak, that is, to 85.77. This is why it is called “reduced regret”: the buyer receives the best price in retrospect, and only has to decide when to give up waiting.' },
    merton: { w: 960, h: 300, aria: 'Merton portfolio: the division of wealth between shares and a deposit, and continuous consumption',
      nodes: { B: party(110, 70, 'Bank', 'deposit, r = 3%', 'bank', 160), I: party(470, 70, 'Investor', 'X = 100, γ = 2', 'me', 180), R: party(840, 70, 'Stock market', 'μ = 8%, σ = 20%', 'mkt', 200), C: party(470, 235, 'Consumption', 'the spending of the household', 'cp', 210) },
      edges: [{ from: 'I', to: 'B', label: '37.5 deposit', color: 'c1', lane: -1 }, { from: 'B', to: 'I', label: 'interest r·37.5', color: 'c3', lane: -1 },
        { from: 'I', to: 'R', label: '62.5 shares (π*)', color: 'c1', lane: -1 }, { from: 'R', to: 'I', label: 'return, risk', color: 'c3', lane: -1 },
        { from: 'I', to: 'C', label: 'c* = 4.28 / year (ν = 4.28%)', color: 'c4' }],
      caption: 'The solution of the Merton problem for an investor (relative risk aversion γ = 2, impatience ρ = 4%). The investor keeps a constant 62.5% of wealth in shares and the rest in a deposit, and consumes 4.28% of wealth per year. If the share price rises, the proportion of shares goes above 62.5%: the investor then sells shares and adds to the deposit (rebalances); after a fall the other way round. Consumption fluctuates together with wealth, it is always 4.28% of it.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 9</p>
  <h1>Optimal stopping, perpetual options and the Merton problem</h1>
  <p class="hero-lead">When is it worth exercising an option without an expiry? When should we stop in a random sequence in order to get the best? How much should we invest in shares, and how much of our wealth should we consume? All three are versions of the same idea: we look for a value function that tells in every state how much the problem is worth with optimal behaviour, and we read the decision rule from it. Without an expiry time drops out of the problem, and the partial differential equation becomes an ordinary one: we get closed formulas.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{V(x) = \sup_{\tau}\mathbb{E}_x\big[e^{-r\tau}g(X_\tau)\big]} \qquad \htmlClass{c-prem}{\max\big(\mathcal{L}V - rV,\ g - V\big) = 0} \qquad \pi^* = \frac{\mu - r}{\gamma\sigma^2}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>optimal stopping: the value of the best stopping time</span><span><i class="c-prem-bg"></i>variational inequality: we either wait or stop</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-megallas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 44 L20 36 L30 40 L42 26 L54 32 L66 18" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M66 18 L78 28 L90 22 L104 36" stroke="currentColor" stroke-width="2" fill="none" opacity=".2" stroke-dasharray="3 3"/><circle cx="66" cy="18" r="5" fill="var(--hero-accent)"/><path d="M66 6 V58" stroke="var(--hero-accent)" stroke-dasharray="3 3"/></svg><b>1. Optimal stopping</b><span>value function, free boundary</span></a></li>
    <li><a href="#c-amerikai"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 8 L60 58 L112 58" stroke="currentColor" stroke-width="2" fill="none" opacity=".45"/><path d="M8 8 L40 40 C 55 54, 80 57, 112 58" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="40" cy="40" r="4" fill="var(--hero-accent)"/></svg><b>2. Perpetual option</b><span>S* threshold, smooth fit</span></a></li>
    <li><a href="#c-orosz"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L22 40 L34 44 L48 22 L60 30 L72 14 L84 30 L96 40 L106 46" stroke="currentColor" stroke-width="2" fill="none" opacity=".55"/><path d="M8 50 L22 40 L34 40 L48 22 L60 22 L72 14 L112 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Russian option</b><span>pays the peak</span></a></li>
    <li><a href="#c-merton"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 Q 60 -10, 110 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="58" cy="23" r="5" fill="var(--hero-accent)"/><path d="M58 23 V60" stroke="currentColor" stroke-dasharray="3 3" opacity=".5"/></svg><b>4. Merton problem</b><span>HJB, π* and consumption</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-megallas">Optimal stopping</a><a href="#c-amerikai">Perpetual American option</a><a href="#c-orosz">Russian option</a><a href="#c-merton">Merton problem</a><a href="#c-folyamat">In practice</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. Discrete-time optimal stopping (Snell envelope, American option with a finite expiry) is discussed in <a href="#/pfm/amerikai">Chapter 3</a>, the Itô formula in <a href="#/pfm/wiener">Chapter 6</a>, and the change of measure in <a href="#/pfm/girszanov">Chapter 7</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Stopping time</b><i>no looking ahead</i><p>A random time τ of which at every t it can be decided whether $\tau \le t$ holds, only on the basis of the information so far. “I will sell when the price first goes above 120” is a stopping time; “I will sell when the price is at its peak” is not, because for this we would have to know the future.</p></div>
  <div><b>Optimal stopping</b><i>when to act</i><p>The search for the stopping time that maximises the (discounted) expected value of the reward $g(X_\tau)$. Exercising an American option, selling a house or starting an investment are all decisions of this kind.</p></div>
  <div><b>Value function</b><i>V(x)</i><p>$V(x)$: the value of the problem if we are now in state x and decide optimally from here on. We read the optimal rule from this: we stop where the value equals the immediate reward.</p></div>
  <div><b>Snell envelope</b><i>smallest majorising supermartingale</i><p>The smallest supermartingale bounding the discounted reward process from above. In discrete time we get it by backward recursion: $U_n = \max(g_n, \mathbb{E}[U_{n+1}\mid\mathcal{F}_n])$ (Chapter 3). The value function is the continuous-time counterpart of this.</p></div>
  <div><b>Continuation and stopping region</b><i>wait or stop</i><p>On the set $\mathcal{C} = \{x: V(x) \gt g(x)\}$ it is worth waiting, on the set $\mathcal{D} = \{x: V(x) = g(x)\}$ we have to stop. The optimal stopping time is the first entry into $\mathcal{D}$.</p></div>
  <div><b>Free boundary</b><i>unknown boundary</i><p>The boundary of the two regions (for example the exercise threshold $S^*$ of the American put). It is “free” because it is not given in advance: it has to be determined as part of the solution, together with the differential equation.</p></div>
  <div><b>Smooth fit</b><i>smooth pasting</i><p>At the optimal boundary not only the value but also the derivative agrees: $V'(S^*) = g'(S^*)$. This is the additional condition that determines the free boundary; with a threshold that is not optimal the value function has a kink.</p></div>
  <div><b>Perpetual option</b><i>no expiry</i><p>An option without an expiry: it can be exercised at any time, and the right never lapses. Since the remaining time is always infinite, the price does not depend on time, only on the share price; this is why it has a closed formula.</p></div>
  <div><b>Russian option</b><i>pays the maximum</i><p>An American-type option without an expiry that on exercise pays the maximum of the share price so far (Shepp and Shiryaev, 1993). The American, perpetual version of a lookback option.</p></div>
  <div><b>Stochastic control</b><i>steering a random process</i><p>A generalisation of optimal stopping: we decide not only when to stop, but also continuously choose a control variable (portfolio proportion, consumption) that influences the dynamics of the random process.</p></div>
  <div><b>Hamilton–Jacobi–Bellman equation</b><i>HJB equation</i><p>A partial (without an expiry ordinary) differential equation for the value function, derived from the principle of dynamic programming, which contains the maximum over the control. The optimal control can be read from the point where the maximum is attained.</p></div>
  <div><b>Utility function, CRRA</b><i>constant relative risk aversion</i><p>$U(c) = \frac{c^{1-\gamma}}{1 - \gamma}$ (for $\gamma = 1$ $\log c$). γ is the relative risk aversion: it measures how much proportional fluctuations of consumption or wealth hurt. “CRRA” means that this measure does not depend on the level of wealth.</p></div>
  <div><b>Certainty equivalent</b><i>a sure amount of the same utility</i><p>The sure amount (or sure return) that gives the same utility as the risky outcome. For a risk-averse person it is smaller than the expected value; the difference is the risk premium that the investor requires in return for the risk.</p></div>
  <div><b>Change of numéraire</b><i>another unit of measurement</i><p>We measure prices not against the bank account but against another positive price (for example the share itself), and we switch the measure accordingly (Girsanov). For the Russian option this turns a two-dimensional problem into a one-dimensional one.</p></div>
</div>

<h3>A little history</h3>
<p>Optimal stopping grew out of the sequential statistics of the Second World War: Abraham Wald studied when sampling can be stopped because there are already enough data for the decision. J. Laurie Snell described the envelope named after him in 1952, and Richard Bellman dynamic programming in 1957. The secretary problem became widely known through Martin Gardner's Scientific American column in 1960 (the “game of Googol”); the $1/e$ rule was proved by Dennis Lindley (1961) and Eugene Dynkin (1963).</p>
<p>In finance Paul Samuelson's 1965 paper on warrants raised the question of how much a purchase right with a very long term is worth; in the appendix Henry McKean solved the perpetual American option as a free boundary problem. In 1973 Robert Merton gave the closed formula of the perpetual American put, and showed that it is never worth exercising early a call option on a share that pays no dividend. Lawrence Shepp and Albert Shiryaev introduced the Russian option (“reduced regret”) in 1993, and in the same year Darrell Duffie and Michael Harrison gave its arbitrage-free price. Investment decisions were described as perpetual options by Robert McDonald and Daniel Siegel (1986) and then by Avinash Dixit and Robert Pindyck (1994): this is the theory of real options.</p>
<p>Portfolio choice was solved for a single period by Harry Markowitz (1952). In 1969 and 1971 Merton formulated it in continuous time, together with consumption over a whole lifetime, and with the continuous-time version of the Bellman principle (the HJB equation) gave a closed solution for CRRA utility. At the same time (1969) Samuelson reached the same result in discrete time: the risky proportion depends neither on wealth nor on the investment horizon.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Waiting is also worth something</strong><p>Exercising means giving up a right: as long as we wait, the possibility remains that things will be better later. The optimal rule stops where the value of waiting (the time value) disappears: $V = g$.</p></div>
  <div class="tile t2"><strong>Without an expiry time drops out</strong><p>On an infinite horizon the problem is the same at every moment, only the state is different. This is why the Black–Scholes partial differential equation becomes an ordinary differential equation, with solutions of the form $S^\beta$.</p></div>
  <div class="tile t3"><strong>The optimum is smooth</strong><p>At the optimal threshold the value function fits the payoff smoothly. This is not a separate assumption but a consequence of optimality: if there were a kink, we could gain by moving the threshold.</p></div>
</div>

<details class="derive"><summary>Derivation: why does the variational inequality describe optimal stopping?</summary>
<p><b>1. The problem.</b> Let $X$ be a diffusion, $dX = b(X)\,dt + s(X)\,dw$, with generator $\mathcal{L}V = bV' + \tfrac{1}{2}s^2V''$. We look for $V(x) = \sup_\tau\mathbb{E}_x[e^{-r\tau}g(X_\tau)]$.</p>
<p><b>2. We can always stop.</b> The choice $\tau = 0$ gives $g(x)$, so $V \ge g$ everywhere.</p>
<p><b>3. We can always wait too.</b> If we certainly wait for a short time h and then decide optimally, we get at most V (the principle of dynamic programming): $V(x) \ge \mathbb{E}_x[e^{-rh}V(X_h)]$. By the Itô formula $\mathbb{E}_x[e^{-rh}V(X_h)] = V(x) + h(\mathcal{L}V - rV)(x) + o(h)$, so $\mathcal{L}V - rV \le 0$. In other words $e^{-rt}V(X_t)$ is a supermartingale: it does not grow on average.</p>
<p><b>4. Where we do not stop, there is equality.</b> In the continuation region the optimal strategy waits for a while, and then the inequality above holds with equality: $\mathcal{L}V - rV = 0$, that is, $e^{-rt}V(X_t)$ is a martingale there. In the stopping region $V = g$.</p>
<p><b>5. In summary</b> (linear complementarity problem):</p>
$$V \ge g, \qquad \mathcal{L}V - rV \le 0, \qquad (V - g)(\mathcal{L}V - rV) = 0 \quad\Longleftrightarrow\quad \max\big(\mathcal{L}V - rV,\ g - V\big) = 0$$
<p><b>6. Verification.</b> Conversely: if a smooth enough function ($C^1$, and $C^2$ off the boundary) satisfies these three conditions, then it equals the value function, and $\tau^* = \inf\{t: V(X_t) = g(X_t)\}$ is optimal. The proof: because of the Itô formula and the supermartingale property, for every τ $\mathbb{E}[e^{-r\tau}g(X_\tau)] \le \mathbb{E}[e^{-r\tau}V(X_\tau)] \le V(x)$, and for $\tau^*$ there is equality in both places. The $C^1$ condition at the boundary is precisely the smooth fit.</p>
</details>

<h3>The assumptions of the models, and why they are needed</h3>
<div class="assume">
<p><b>1. The share price is a geometric Brownian motion with constant volatility σ, interest rate r and dividend yield q.</b> This makes the problem homogeneous in time and scalable in the level of the share price: the value function is a combination of powers $S^\beta$. With time-dependent parameters time returns to the problem, and there is no closed formula.</p>
<p><b>2. The horizon is infinite (there is no expiry).</b> Only in this way does time disappear as a state variable. For an American put with a finite expiry the exercise boundary depends on time, $S^*(t)$, and it can be calculated only numerically (grid, tree, Longstaff–Schwartz).</p>
<p><b>3. Pricing takes place under the risk-neutral measure, and the market is complete and frictionless.</b> The price of the option equals the largest value of the discounted expected payoff if the seller can replicate the payoff with dynamic hedging (Chapter 7). With transaction costs hedging is expensive, and the price moves within a band.</p>
<p><b>4. The holder is rational and maximises only the value of the option.</b> The free boundary is based on this. In reality options (for example employee share options) are often exercised earlier, because the holder cannot sell or hedge them; the model then overestimates their value.</p>
<p><b>5. The reward and the dynamics are smooth enough, and discounting is strong enough.</b> Smooth fit holds for diffusions and a smooth payoff; for processes with jumps (Lévy models) the derivative does not necessarily fit. If discounting is weak (q = 0 for the Russian option), the value can be infinite: it is always worth waiting a little longer.</p>
<p><b>6. In the Merton model the investor has CRRA utility and maximises its expected discounted value over an infinite horizon.</b> Because of CRRA the optimal proportion does not depend on wealth, and this gives the closed solution. With another utility (for example if there is a minimum level of consumption for subsistence) the proportion changes with wealth.</p>
<p><b>7. In the Merton model rebalancing is possible continuously and without cost, and there is no borrowing constraint.</b> Keeping the constant proportion π* requires trading after every price change. In practice this means periodic rebalancing within a band; if borrowing is prohibited (π ≤ 1), the optimum of an investor with a large Sharpe ratio and small risk aversion falls on the constraint.</p>
<p><b>8. The parameters (μ, σ, ρ, γ) are known and constant.</b> The biggest practical problem: the estimate of the expected return μ is very inaccurate, and the proportion π* depends on it linearly. With parameter uncertainty the optimal proportion is typically smaller, and learning (estimating μ on the way) also becomes part of the problem.</p>
</div>
</section>

<section class="sec" id="c-megallas">
<h2><span class="num">1</span>General optimal stopping problems</h2>
<p>An optimal stopping problem consists of three components: a random process ($X_t$, for example the share price), a reward function ($g$, for example $(K - S)^+$) and a discount rate (r). At every moment the decision maker sees only what has happened so far, and on this basis decides whether to stop now and take the reward or to go on waiting. In discrete time the solution is the backward recursion of Chapter 3; in continuous time the same idea leads to the variational inequality below.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Value function</span>$$V(x) = \sup_{\tau}\mathbb{E}_x\big[e^{-r\tau}g(X_\tau)\big]$$<p>The supremum runs over all stopping times ($\tau = \infty$, “we never stop”, is also allowed, and the reward is then 0).</p></div>
  <div class="fcard"><span class="flabel">Regions</span>$$\mathcal{C} = \{V \gt g\}, \qquad \mathcal{D} = \{V = g\}, \qquad \tau^* = \inf\{t: X_t \in \mathcal{D}\}$$<p>The optimal rule: we stop the first time the process enters the stopping region.</p></div>
  <div class="fcard"><span class="flabel">Free boundary problem</span>$$\mathcal{L}V = rV \ \ (\mathcal{C}), \qquad V = g,\ V' = g' \text{ at the boundary}$$<p>There are two conditions at the boundary (value and derivative), because the position of the boundary is unknown too: this determines it.</p></div>
  <div class="fcard"><span class="flabel">Characterisation by supermartingales</span>$$e^{-rt}V(X_t) \text{ is a supermartingale}, \quad \text{a martingale for } t \le \tau^*\text{}$$<p>The value function is the smallest such function above the reward: the continuous-time version of the Snell envelope.</p></div>
</div>
<p>A simple but instructive discrete example is the <b>secretary problem</b>. n candidates apply for a job in random order. After each of them we know only whether the candidate is better than all the earlier ones, and we have to decide immediately; a candidate who has been rejected cannot be called back. We win only if we choose the best. The optimal rule is a threshold rule: we only look at the first k candidates, and then choose the first one who is better than everyone seen so far. Here the “stopping region” is the situation in which the present candidate is the best so far and we are already past the k-th candidate.</p>
<details class="derive"><summary>Derivation: the 1/e rule of the secretary problem</summary>
<p><b>1. When do we win?</b> The rule with threshold k chooses the best candidate exactly when the best one is in the i-th place ($i \gt k$) and the best of the first $i - 1$ candidates is among the first k (otherwise we would stop earlier at a worse one). The probability of the first is $1/n$, of the second $k/(i-1)$.</p>
$$P(k) = \sum_{i=k+1}^{n}\frac{1}{n}\cdot\frac{k}{i - 1} = \frac{k}{n}\sum_{i=k+1}^{n}\frac{1}{i - 1}$$
<p><b>2. Large n.</b> Let $x = k/n$. The sum is a Riemann sum: $\sum_{i=k+1}^{n}\frac{1}{i-1} \approx \int_x^1\frac{dt}{t} = -\ln x$, so $P \approx -x\ln x$.</p>
<p><b>3. Maximum.</b> $\frac{d}{dx}(-x\ln x) = -\ln x - 1 = 0$, from which $x^* = 1/e \approx 0.368$, and the probability of winning is also $1/e \approx 36.8\%$. It is surprising that this does not tend to 0, however many candidates there are.</p>
<p><b>4. Why a threshold rule?</b> The backward recursion (Snell envelope) shows: if the i-th candidate is the best so far, by stopping we win with probability $i/n$ (this is the chance that the best of the first i is the best of all), and this increases in i, while the value of waiting decreases. The two cross once: from there on we stop.</p>
</details>
<div class="viz" id="viz-sec"></div>
</section>

<section class="sec" id="c-amerikai">
<h2><span class="num">2</span>Perpetual American option</h2>
<p>An American put option without an expiry can be exercised at any time: we then receive $K - S$. The price depends on nothing but the share price, since the remaining time is always infinite. So the time derivative disappears from the Black–Scholes equation ($\Theta = 0$), and an ordinary differential equation remains. The exercise threshold is a single number, $S^*$: above it we wait, below it (or on it) we exercise at once.</p>
<div class="deal" data-deal="perput"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The equation in the continuation region</span>$$\tfrac{1}{2}\sigma^2S^2V'' + (r - q)SV' - rV = 0, \qquad S \gt S^*$$<p>The Black–Scholes equation with $\Theta = 0$. Looking for the solution in the form $V = S^\beta$ we get the characteristic equation.</p></div>
  <div class="fcard"><span class="flabel">Characteristic equation</span>$$\tfrac{1}{2}\sigma^2\beta(\beta - 1) + (r - q)\beta - r = 0$$<p>Two roots: $\beta_+ \ge 1$ and $\beta_- \lt 0$. Without dividends $\beta_- = -2r/\sigma^2$ and $\beta_+ = 1$.</p></div>
  <div class="fcard"><span class="flabel">Perpetual put</span>$$V(S) = (K - S^*)\Big(\frac{S}{S^*}\Big)^{\beta_-}, \qquad S^* = \frac{\beta_-}{\beta_- - 1}K$$<p>At infinity the value of the put is 0, so only the term with the negative exponent remains. If $S \le S^*$, $V = K - S$.</p></div>
  <div class="fcard"><span class="flabel">Perpetual call (q > 0)</span>$$V(S) = (S^* - K)\Big(\frac{S}{S^*}\Big)^{\beta_+}, \qquad S^* = \frac{\beta_+}{\beta_+ - 1}K$$<p>The solution bounded at 0 is the term with the positive exponent. Without dividends $\beta_+ = 1$, $S^* = \infty$: it is never worth exercising, and the price is $V = S$.</p></div>
</div>
<details class="derive"><summary>Derivation: the formula of the perpetual put in two ways, and why smooth fit is the optimum</summary>
<p><b>1. The value of a fixed threshold.</b> Let the rule be: we exercise when S first reaches the level $L \lt S$ ($\tau_L$). Then $V_L(S) = (K - L)\,\mathbb{E}[e^{-r\tau_L}]$. Since β is a root of the characteristic equation, by the Itô formula $e^{-rt}S_t^{\beta}$ is a martingale (the dt term is exactly $S^\beta(\tfrac{1}{2}\sigma^2\beta(\beta-1) + (r-q)\beta - r) = 0$). By the stopping theorem with the root $\beta_- \lt 0$ (because of $S_t \ge L$ the process is bounded):</p>
$$S^{\beta_-} = \mathbb{E}\big[e^{-r\tau_L}S_{\tau_L}^{\beta_-}\big] = L^{\beta_-}\,\mathbb{E}\big[e^{-r\tau_L}\big] \quad\Longrightarrow\quad \mathbb{E}\big[e^{-r\tau_L}\big] = \Big(\frac{S}{L}\Big)^{\beta_-}$$
<p><b>2. The best threshold.</b> We maximise $V_L(S) = (K - L)L^{-\beta_-}S^{\beta_-}$ with respect to L (S does not depend on L):</p>
$$\frac{d}{dL}\big[(K - L)L^{-\beta_-}\big] = -L^{-\beta_-} - \beta_-(K - L)L^{-\beta_- - 1} = 0 \quad\Longrightarrow\quad L^* = \frac{\beta_-K}{\beta_- - 1}$$
<p><b>3. The same from smooth fit.</b> At the boundary $V(S^*) = K - S^*$ and $V'(S^*) = -1$. From the second one $\beta_-(K - S^*)/S^* = -1$, which gives the same $S^*$. Smooth fit is thus the condition for the optimal threshold: if $L \ne S^*$, the derivative of the function $V_L$ at L is not $-1$, and the curve has a kink.</p>
<p><b>4. Check with the variational inequality.</b> In the stopping region ($S \lt S^*$) $V = K - S$, and $\mathcal{L}V - rV = -(r - q)S - r(K - S) = qS - rK$. This is $\le 0$ if $S \le rK/q$; since $S^* \lt K \le rK/q$ (if $q \le r$), the condition holds. In the continuation region $V \gt K - S$ because of convexity.</p>
<p><b>5. Probability of exercise.</b> The drift of the log price is $\nu = r - q - \sigma^2/2$. If $\nu \gt 0$, the price “drifts away” upwards and ever reaches the level $S^*$ only with probability $(S^*/S)^{2\nu/\sigma^2}$; if $\nu \le 0$, it reaches it for certain.</p>
</details>
<div class="viz" id="viz-perp"></div>
</section>

<section class="sec" id="c-orosz">
<h2><span class="num">3</span>Perpetual Russian option</h2>
<p>On exercise the Russian option pays the maximum of the share price so far: $M_t = \max(m, \max_{u \le t}S_u)$, where m is a given initial “peak” (at least $S_0$). So the buyer receives the best price in retrospect; the only decision is how long to wait. The value now depends on two variables (S and M), but with a change of numéraire it becomes a function of one: it is enough to watch the ratio $\psi = M/S \ge 1$, that is, how far the price is below its peak.</p>
<div class="deal" data-deal="rus"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The price</span>$$V(S, M) = \sup_\tau\mathbb{E}^Q\big[e^{-r\tau}M_\tau\big] = S\,v\Big(\frac{M}{S}\Big)$$<p>$v(\psi)$ is a function of one variable, the value measured with the share as numéraire. Exercise: $v(\psi) = \psi$.</p></div>
  <div class="fcard"><span class="flabel">Equation and boundary conditions</span>$$\tfrac{1}{2}\sigma^2\psi^2v'' - (r - q)\psi v' - qv = 0, \qquad v'(1) = 0$$<p>We wait for $1 \le \psi \lt \psi^*$. The condition $v'(1) = 0$ (normal reflection) expresses that when the price reaches a new peak, M grows, but ψ = 1 remains.</p></div>
  <div class="fcard"><span class="flabel">The solution</span>$$v(\psi) = A\psi^{\beta_1} + B\psi^{\beta_2}, \qquad v(\psi^*) = \psi^*, \quad v'(\psi^*) = 1$$<p>The two roots: $\tfrac{1}{2}\sigma^2\beta(\beta - 1) - (r - q)\beta - q = 0$, $\beta_1 \gt 1 \gt 0 \gt \beta_2$.</p></div>
  <div class="fcard"><span class="flabel">The exercise boundary</span>$$(\psi^*)^{\beta_1 - \beta_2} = \frac{\beta_1(1 - \beta_2)}{\beta_2(1 - \beta_1)}$$<p>We exercise when the price falls to $1/\psi^*$ times the peak. The dividend yield q is needed: with q = 0 $\psi^* = \infty$ and the value is infinite.</p></div>
</div>
<details class="derive"><summary>Derivation: change of numéraire, the reduced problem and the free boundary</summary>
<p><b>1. The share as numéraire.</b> Under the measure Q $dS = (r - q)S\,dt + \sigma S\,dw$. Let $\frac{d\tilde{Q}}{dQ} = e^{-(r-q)T}\frac{S_T}{S_0}$; by Girsanov's theorem $\tilde{w} = w - \sigma t$ is then a Wiener process under $\tilde{Q}$. So</p>
$$\mathbb{E}^Q\big[e^{-r\tau}M_\tau\big] = S_0\,\mathbb{E}^Q\Big[e^{-q\tau}\cdot e^{-(r-q)\tau}\frac{S_\tau}{S_0}\cdot\frac{M_\tau}{S_\tau}\Big] = S_0\,\mathbb{E}^{\tilde{Q}}\big[e^{-q\tau}\psi_\tau\big]$$
<p><b>2. The dynamics of ψ.</b> As long as M is constant, by the Itô formula $d(1/S) = (1/S)\big(-(r - q)\,dt - \sigma\,d\tilde{w}\big)$ under the measure $\tilde{Q}$, so $d\psi = -(r - q)\psi\,dt - \sigma\psi\,d\tilde{w}$. When S reaches a new peak, ψ = 1, and the growth of M keeps ψ at 1: ψ is a diffusion reflected at 1. The generator is $\tfrac{1}{2}\sigma^2\psi^2v'' - (r - q)\psi v'$, the discount rate is q.</p>
<p><b>3. The reduced problem.</b> $v(\psi) = \sup_\tau\mathbb{E}_\psi^{\tilde{Q}}[e^{-q\tau}\psi_\tau]$: one-dimensional optimal stopping with reward $g(\psi) = \psi$. Because of the reflection the boundary condition at 1 is $v'(1) = 0$ (otherwise the reflection term in $e^{-qt}v(\psi_t)$ would not vanish, and it would not be a martingale).</p>
<p><b>4. Constants.</b> From $v'(1) = 0$ $A\beta_1 + B\beta_2 = 0$, that is, $B = -A\beta_1/\beta_2$. From the fit of the value and of the derivative $A((\psi^*)^{\beta_1} - \tfrac{\beta_1}{\beta_2}(\psi^*)^{\beta_2}) = \psi^*$ and $A\beta_1((\psi^*)^{\beta_1} - (\psi^*)^{\beta_2}) = \psi^*$. Dividing the two:</p>
$$(\psi^*)^{\beta_1}(1 - \beta_1) = (\psi^*)^{\beta_2}\,\frac{\beta_1(1 - \beta_2)}{\beta_2} \quad\Longrightarrow\quad (\psi^*)^{\beta_1 - \beta_2} = \frac{\beta_1(1 - \beta_2)}{\beta_2(1 - \beta_1)}, \qquad A = \frac{\psi^*}{\beta_1\big((\psi^*)^{\beta_1} - (\psi^*)^{\beta_2}\big)}$$
<p><b>5. Why is $\beta_1 \gt 1$?</b> At $\beta = 1$ the characteristic polynomial is $-(r - q) - q = -r \lt 0$, and its leading coefficient is positive, so one of the roots is above 1 and the other (because the product of the roots is $-2q/\sigma^2 \lt 0$) is below 0. The right side is therefore positive, and $\psi^* \gt 1$.</p>
<p><b>6. The final result.</b> $V(S, M) = S\,v(M/S)$ in the continuation region ($M/S \lt \psi^*$), and $V = M$ if $M/S \ge \psi^*$. In particular, for $S = M$ $V = S(A + B)$.</p>
</details>
<div class="viz" id="viz-rus"></div>
</section>

<section class="sec" id="c-merton">
<h2><span class="num">4</span>The Merton stochastic control problem</h2>
<p>An investor continuously divides wealth ($X_t$) between a risky share (or index fund) and a risk-free deposit, and consumes as well. At every moment the investor chooses two things: what proportion of wealth to keep in shares ($\pi_t$), and at what rate to consume ($c_t$). The aim is to maximise expected utility over the whole lifetime, discounted at the rate of impatience ρ. This is no longer a stopping problem but stochastic control: the control changes the dynamics of wealth.</p>
<div class="deal" data-deal="merton"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The dynamics of wealth</span>$$dX_t = \big[rX_t + \pi_tX_t(\mu - r) - c_t\big]dt + \pi_tX_t\sigma\,dw_t$$<p>The deposit earns r, the part in shares earns the risk premium $\mu - r$ on top of this and brings a standard deviation of $\pi\sigma$ into wealth. Consumption reduces wealth.</p></div>
  <div class="fcard"><span class="flabel">The aim</span>$$V(x) = \sup_{\pi, c}\mathbb{E}_x\Big[\int_0^\infty e^{-\rho t}U(c_t)\,dt\Big], \quad U(c) = \frac{c^{1-\gamma}}{1 - \gamma}$$<p>ρ is impatience (how much better it is to consume today than tomorrow), γ is relative risk aversion.</p></div>
  <div class="fcard"><span class="flabel">HJB equation</span>$$\rho V = \max_{\pi, c}\Big\{U(c) + V'\big[rx + \pi x(\mu - r) - c\big] + \tfrac{1}{2}V''\pi^2\sigma^2x^2\Big\}$$<p>The principle of dynamic programming in continuous time: the “return” (ρV) equals the maximum of the current utility plus the expected rate of change in value.</p></div>
  <div class="fcard"><span class="flabel">The solution</span>$$\pi^* = \frac{\mu - r}{\gamma\sigma^2}, \qquad c^* = \nu x, \qquad \nu = \frac{\rho - (1 - \gamma)\big(r + \frac{\theta^2}{2\gamma}\big)}{\gamma}$$<p>$\theta = (\mu - r)/\sigma$ is the Sharpe ratio. The proportion is constant (independent of wealth and age), and consumption is a constant fraction of wealth.</p></div>
</div>
<details class="derive"><summary>Derivation: the HJB equation and the Merton solution</summary>
<p><b>1. The principle of dynamic programming.</b> Let us fix the control $(\pi, c)$ for a short time h, and then behave optimally:</p>
$$V(x) \ge U(c)h + \mathbb{E}_x\big[e^{-\rho h}V(X_h)\big] + o(h)$$
<p>and for the optimal control there is equality. By the Itô formula $\mathbb{E}[e^{-\rho h}V(X_h)] = V(x) + h\big(-\rho V + V'\,\mathrm{drift} + \tfrac{1}{2}V''\,\mathrm{diff}^2\big) + o(h)$; dividing by h and letting $h \to 0$ we get the HJB equation.</p>
<p><b>2. First-order conditions.</b> The expression in the braces can be maximised separately in c and in π:</p>
$$U'(c) = V'(x) \Rightarrow c^* = V'(x)^{-1/\gamma}, \qquad x(\mu - r)V' + \pi x^2\sigma^2V'' = 0 \Rightarrow \pi^* = -\frac{V'}{xV''}\cdot\frac{\mu - r}{\sigma^2}$$
<p>For the maximum in π to exist, $V'' \lt 0$ is needed (concave value function). The quotient $-V'/(xV'')$ is the relative risk tolerance of the value function.</p>
<p><b>3. Trial function.</b> Because CRRA utility is homogeneous, doubling the wealth doubles every optimal decision (consumption), so $V(x) = A\frac{x^{1-\gamma}}{1 - \gamma}$. Then $-V'/(xV'') = 1/\gamma$, so $\pi^* = \frac{\mu - r}{\gamma\sigma^2}$, and $c^* = A^{-1/\gamma}x =: \nu x$.</p>
<p><b>4. Determining ν.</b> Substituting and dividing by $Ax^{1-\gamma}$ ($A = \nu^{-\gamma}$, so $\nu^{1-\gamma}/A = \nu$):</p>
$$\frac{\rho}{1 - \gamma} = \frac{\nu}{1 - \gamma} + r - \nu + \frac{\theta^2}{2\gamma} \quad\Longrightarrow\quad \nu = \frac{\rho - (1 - \gamma)\big(r + \frac{\theta^2}{2\gamma}\big)}{\gamma}$$
<p><b>5. Condition.</b> The solution makes sense only if $\nu \gt 0$; otherwise the problem has no finite optimum (a patient, risk-tolerant investor would postpone consumption for ever). Log utility ($\gamma = 1$) is a special case: $\nu = \rho$, $\pi^* = (\mu - r)/\sigma^2$ (Kelly criterion).</p>
<p><b>6. Certainty equivalent return.</b> With a constant π (and without consumption) wealth is lognormal, and $\mathbb{E}[X_T^{1-\gamma}]^{1/(1-\gamma)} = X_0e^{g(\pi)T}$, where</p>
$$g(\pi) = r + \pi(\mu - r) - \tfrac{1}{2}\gamma\sigma^2\pi^2$$
<p>This is a parabola in π opening downwards, whose peak is exactly $\pi^*$ and whose maximum is $r + \theta^2/(2\gamma)$. This shows the essence of the Merton ratio: the risk premium grows linearly, the “penalty” for risk quadratically with the proportion of shares.</p>
</details>
<div class="viz" id="viz-merton"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">5</span>In practice: portfolio advice and the investment decision</h2>
<h3>How does a robo-adviser implement the Merton rule?</h3>
<ol class="steps">
  <li><span class="who">Client</span><b>Risk profile.</b> The client fills in a questionnaire (investment goal, horizon, reaction to a 30% fall). From this the provider assigns a level of risk aversion (a category corresponding to γ).</li>
  <li><span class="who">Provider</span><b>Capital market assumptions.</b> The provider estimates long-term expected returns, volatilities and correlations for the asset classes. Since the estimate of μ is uncertain, this is done cautiously, often from equilibrium (CAPM-like) returns.</li>
  <li><span class="who">Provider</span><b>Target proportion.</b> From the risk aversion and the market assumptions the provider calculates the proportion of shares (the multi-asset version of the Merton ratio) and puts limits on it (for example between 0 and 100%, without borrowing).</li>
  <li><span class="who">Provider</span><b>Rebalancing.</b> Continuous trading is not possible, so a band is used: if the proportion of shares differs from the target by more than, for example, 5 percentage points, it is restored. Payments in and withdrawals are also used for rebalancing.</li>
  <li><span class="who">Client</span><b>Withdrawal (consumption).</b> In retirement the client withdraws a fixed proportion of wealth every year (the ν rule), so the withdrawal fluctuates together with wealth, but wealth never runs out.</li>
</ol>
<h3>Real option: when should we start an investment?</h3>
<ol class="steps">
  <li><span class="who">Company</span><b>The value of the project.</b> The company estimates the present value of the investment (S) and its fluctuation (σ); the cost of the investment (K) is known. The income of the project corresponds to the dividend yield q: this much is lost per year while the company waits.</li>
  <li><span class="who">Company</span><b>Threshold.</b> The right to invest is a perpetual American call; the threshold is $S^* = \frac{\beta_+}{\beta_+ - 1}K \gt K$. The traditional net present value rule (invest if $S \gt K$) therefore starts too early.</li>
  <li><span class="who">Company</span><b>Waiting.</b> As long as $S \lt S^*$, the value of waiting is larger than the net present value of investing immediately. Larger uncertainty (σ) means a higher threshold and more waiting.</li>
  <li><span class="who">Company</span><b>Decision.</b> When the value of the project reaches $S^*$, the company invests; it reviews the decision regularly on the basis of updated estimates.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The American put has to be exercised when it is in the money ($S \lt K$).</b><p class="ok">✓ Only if $S \le S^* \lt K$: as long as the time value is positive, waiting is worth more. For the perpetual put $S^* = 71.43$ (σ = 20%, r = 5%).</p></div>
  <div class="bad"><b>✗ Smooth fit is an additional assumption that we make for convenience.</b><p class="ok">✓ It is a consequence of optimality: with any other threshold the value is smaller, and the value function has a kink at the threshold.</p></div>
  <div class="bad"><b>✗ The perpetual call can also be exercised early if it is deep in the money.</b><p class="ok">✓ On a share that pays no dividend it is never worth exercising ($S^* = \infty$, $V = S$). There is a finite threshold only with a dividend yield.</p></div>
  <div class="bad"><b>✗ The value of the Russian option is always finite.</b><p class="ok">✓ Only if $q \gt 0$. Without dividends the expected value of the discounted maximum grows for ever with waiting.</p></div>
  <div class="bad"><b>✗ The Russian option has to be exercised at the peak.</b><p class="ok">✓ We recognise the peak only in retrospect. The optimal rule exercises when the price has fallen to $1/\psi^*$ times the peak; the payoff is still the peak.</p></div>
  <div class="bad"><b>✗ According to Merton young people should hold more shares because their horizon is longer.</b><p class="ok">✓ In the basic model π* does not depend on the horizon or on wealth. The dependence on age is caused by factors outside the model (future labour income as bond-like wealth).</p></div>
  <div class="bad"><b>✗ The solution of the HJB equation is automatically the value function.</b><p class="ok">✓ Verification is needed: the solution has to be smooth enough, and the transversality condition (ν > 0) has to hold.</p></div>
  <div class="bad"><b>✗ Increasing risk aversion always reduces the rate of consumption too.</b><p class="ok">✓ In ν the term $(1 - \gamma)$ changes sign at γ = 1: the income and the substitution effect compete, so ν is not monotone as a function of γ.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>Write down the general optimal stopping problem and the variational inequality! What do the continuation and the stopping region mean?</summary>
<div class="ans">$V(x) = \sup_\tau\mathbb{E}_x[e^{-r\tau}g(X_\tau)]$; $\max(\mathcal{L}V - rV, g - V) = 0$. $\mathcal{C} = \{V \gt g\}$, where $\mathcal{L}V = rV$ (we wait); $\mathcal{D} = \{V = g\}$, where we stop; $\tau^* = \inf\{t: X_t \in \mathcal{D}\}$.</div></details>
<details><summary>Solve the secretary problem for large n!</summary>
<div class="ans">The probability of winning with threshold k is $P(k) = \frac{k}{n}\sum_{i=k+1}^n\frac{1}{i-1} \approx -x\ln x$ ($x = k/n$); the maximum is at $x^* = 1/e$, and the chance of winning is also $1/e \approx 36.8\%$.</div></details>
<details><summary>Derive the price of the perpetual American put and the exercise threshold!</summary>
<div class="ans">$\frac{1}{2}\sigma^2S^2V'' + (r - q)SV' - rV = 0$, $V = S^\beta$: $\frac{1}{2}\sigma^2\beta(\beta-1) + (r-q)\beta - r = 0$. At infinity it is 0, so $V = C S^{\beta_-}$. $V(S^*) = K - S^*$, $V'(S^*) = -1$: $S^* = \frac{\beta_-}{\beta_- - 1}K$, $V = (K - S^*)(S/S^*)^{\beta_-}$. Without dividends $\beta_- = -2r/\sigma^2$, $S^* = \frac{2r}{2r + \sigma^2}K$.</div></details>
<details><summary>Show that smooth fit is the condition for the optimal threshold!</summary>
<div class="ans">With a fixed threshold L $V_L(S) = (K - L)(S/L)^{\beta_-}$ (stopping theorem for the martingale $e^{-rt}S^{\beta_-}$). Maximising with respect to L, $L^* = \beta_-K/(\beta_- - 1)$, which is exactly the condition $V'(L) = -1$.</div></details>
<details><summary>Why is it not worth exercising a perpetual call on a share that pays no dividend?</summary>
<div class="ans">With $q = 0$ $\beta_+ = 1$, so $S^* = \infty$. Intuitively: by exercising we get $S - K$, by waiting at least $S - Ke^{-rt}$, which is more; it is worth postponing the payment of the strike for ever. The price is $V = S$.</div></details>
<details><summary>What is the Russian option, and how does the problem with two variables become a problem with one?</summary>
<div class="ans">On exercise it pays the maximum so far. With the share as numéraire ($d\tilde{Q}/dQ = e^{-(r-q)T}S_T/S_0$) $V = S\,\sup_\tau\mathbb{E}^{\tilde{Q}}[e^{-q\tau}\psi_\tau]$, where $\psi = M/S \ge 1$ is a diffusion reflected at 1. So $V(S, M) = S\,v(M/S)$.</div></details>
<details><summary>What conditions determine the function $v(\psi)$ of the Russian option?</summary>
<div class="ans">$\frac{1}{2}\sigma^2\psi^2v'' - (r - q)\psi v' - qv = 0$ on the interval $(1, \psi^*)$; $v'(1) = 0$ (reflection), $v(\psi^*) = \psi^*$, $v'(\psi^*) = 1$ (fit of value and derivative). The solution is $A\psi^{\beta_1} + B\psi^{\beta_2}$, $(\psi^*)^{\beta_1-\beta_2} = \frac{\beta_1(1-\beta_2)}{\beta_2(1-\beta_1)}$.</div></details>
<details><summary>Write down the HJB equation of the Merton problem, and derive the optimal portfolio proportion!</summary>
<div class="ans">$\rho V = \max_{\pi,c}\{U(c) + V'[rx + \pi x(\mu - r) - c] + \frac{1}{2}V''\pi^2\sigma^2x^2\}$. The first-order condition in π: $\pi^* = -\frac{V'}{xV''}\frac{\mu - r}{\sigma^2}$; for $V = Ax^{1-\gamma}/(1-\gamma)$ $-V'/(xV'') = 1/\gamma$, so $\pi^* = \frac{\mu - r}{\gamma\sigma^2}$.</div></details>
<details><summary>What is the optimal rate of consumption, and when does a solution exist?</summary>
<div class="ans">$c^* = \nu x$, $\nu = \frac{\rho - (1 - \gamma)(r + \theta^2/(2\gamma))}{\gamma}$, $\theta = (\mu - r)/\sigma$. There is a solution only if $\nu \gt 0$. With log utility $\nu = \rho$.</div></details>
<details><summary>Calculate: μ = 8%, r = 3%, σ = 20%, γ = 2, ρ = 4%. What are π* and ν?</summary>
<div class="ans">$\pi^* = 0.05/(2 \cdot 0.04) = 62.5\%$. $\theta = 0.25$, $r + \theta^2/(2\gamma) = 0.03 + 0.015625 = 0.045625$; $\nu = (0.04 + 0.045625)/2 = 4.28\%$.</div></details>
</div>
</section>
`;

  // ---------- 1. Titkárnőprobléma ----------
  function vizSec(root) {
    const f = frame(root, 'The secretary problem: the threshold rule and 1/e', 'n candidates arrive in random order. We only look at the first k, and then choose the first one who is better than everyone seen so far. On the left the exact probability of choosing the best candidate as a function of k/n (the orange point is the chosen threshold), on the right the outcome of 4000 simulated selections (columns) with the exact probabilities (white points).');
    const sN = slider(f.ctr, { label: 'Number of candidates n', min: 3, max: 200, step: 1, value: 100, format: n0 }, upd);
    const sX = slider(f.ctr, { label: 'Proportion only looked at k/n', min: 0, max: 0.95, step: 0.01, value: 0.37, format: p0 }, upd);
    const [L, R] = twin(f);
    const pk = (n, k) => { if (k === 0) return 1 / n; let s = 0; for (let i = k + 1; i <= n; i++) s += 1 / (i - 1); return k / n * s; };
    function upd() {
      const n = sN.value, k = Math.min(n - 1, Math.round(sX.value * n));
      const curve = []; let best = 0, bk = 0; for (let j = 0; j < n; j++) { const p = pk(n, j); curve.push([j / n, p]); if (p > best) { best = p; bk = j; } }
      const P = pk(n, k);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'k/n (proportion only looked at)', format: p0, ticks: 5 }, y: { domain: [0, 0.5], label: 'P(we choose the best)', format: p0 },
        legend: [{ label: 'exact P(k)', color: C1 }, { label: '−x·ln x (large n)', color: MUTED }, { label: 'chosen k', color: C4 }],
        series: [{ type: 'line', data: Array.from({ length: 99 }, (_, i) => { const x = (i + 1) / 100; return [x, -x * Math.log(x)]; }), color: MUTED, width: 1.4, dash: '4 4', hover: false },
          { type: 'vline', value: 1 / Math.E, color: MUTED, dash: '2 4' }, { type: 'line', data: curve, color: C1, width: 2.4 }, { type: 'points', data: [[k / n, P]], color: C4, r: 7 }],
        tooltip: p => `k/n = ${p0(p[0])}: ${p1(p[1])}` });
      // szimuláció
      const g = rng(4242 + n), M = 4000; let win = 0, none = 0;
      for (let t = 0; t < M; t++) {
        const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); const z = a[i]; a[i] = a[j]; a[j] = z; }
        let mx = -1; for (let i = 0; i < k; i++) if (a[i] > mx) mx = a[i];
        let pick = -1; for (let i = k; i < n; i++) if (a[i] > mx) { pick = a[i]; break; }
        if (pick === n - 1) win++; else if (pick < 0) none++;
      }
      const ex = [P, k / n, 1 - P - k / n], sim = [win / M, none / M, 1 - (win + none) / M], names = ['the best', 'nobody', 'not the best'], cols = [C3, MUTED, C2];
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 5], label: 'outcome', format: v => (Math.abs(v / 2 - Math.round(v / 2)) < 1e-9 && names[v / 2]) || '', ticks: 3 }, y: { domain: [0, 1], label: 'Probability', format: p0 },
        legend: [{ label: 'column: simulation (4000)', color: C3 }, { label: 'point: exact', color: 'var(--text-primary)' }],
        series: sim.map((s, i) => ({ type: 'segment', from: [2 * i, 0], to: [2 * i, s], color: cols[i], width: 40 })).concat([{ type: 'points', data: ex.map((e, i) => [2 * i, e]), color: 'var(--text-primary)', r: 4 }]),
        tooltip: p => `${names[Math.round(p[0] / 2)] || ''}: ${p1(p[1])}` });
      f.out.innerHTML = `<span>k = <b>${k}</b> (n = ${n})</span><span>P(best) = <b>${p1(P)}</b>, simulated ${p1(win / M)}</span><span>best threshold: k = <b>${bk}</b> (${p1(best)})</span><span>n/e = ${n1(n / Math.E)}</span>`;
      const sumTex = k === 0 ? String.raw`P(0) = \frac{1}{n} = ${F(1 / n, 4)}` : String.raw`P(${k}) = \frac{${k}}{${n}}\Big(${n - 1 - k <= 3 ? Array.from({ length: n - k }, (_, j) => `\\frac{1}{${k + j}}`).join(' + ') : `\\frac{1}{${k}} + \\frac{1}{${k + 1}} + \\dots + \\frac{1}{${n - 1}}`}\Big) = ${F(k / n, 3)} \cdot ${F(P / (k / n), 4)} = ${F(P, 4)}`;
      explain(f.calc, null, [
        ['The best candidate is in the i-th place (with probability \\(1/n\\)), and the best of those before is among the first k (with probability \\(k/(i-1)\\)). We add this up over i:', sumTex],
        ['We choose nobody if the best candidate was among the first k (nobody surpasses this one); the probability of this is simply k/n. In every other case we choose a candidate who is not the best.', String.raw`P(\text{nobody}) = \frac{k}{n} = ${F(k / n, 4)}, \qquad P(\text{not the best}) = 1 - ${F(P, 4)} - ${F(k / n, 4)} = ${F(1 - P - k / n, 4)}`],
        ['The approximation for large n: with \\(x = k/n\\) the sum is \\(\\int_x^1 dt/t = -\\ln x\\), and the maximum is at \\(x^* = 1/e\\):', String.raw`-x\ln x\Big|_{x = ${F(k / n, 3)}} = ${F(k > 0 ? -(k / n) * Math.log(k / n) : 0, 4)}, \qquad \max_x(-x\ln x) = \frac{1}{e} = 0.3679`],
        [`The exact optimum with n = ${n} is k = ${bk} (${p1(best)}); this ${n >= 20 ? 'is already close to n/e' : 'still differs from n/e for a small n'}. The simulated proportion (${p1(win / M)}) typically differs from the exact value by at most a few standard errors (about ${n1(100 * Math.sqrt(P * (1 - P) / M))} percentage points).`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Öröklejáratú amerikai opció ----------
  function vizPerp(root) {
    const f = frame(root, 'Perpetual American option: the exercise threshold and smooth fit', 'K = 100. On the left the value of the option as a function of the share price: the payoff (dashed), the optimal value (blue), and the value belonging to a threshold L chosen by you, not necessarily the optimal one (pink). On the right the value at today\'s share price S = 100 as a function of the chosen threshold: the maximum is exactly at S*.');
    let call = 0;
    modeButtons(f, ['Put option', 'Call option'], i => { call = i; if (call && sQ.value < 0.01) sQ.value = 0.03; upd(); });
    const sS = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0.005, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const sQ = slider(f.ctr, { label: 'Dividend yield q', min: 0, max: 0.1, step: 0.005, value: 0, format: p1 }, upd);
    const sL = slider(f.ctr, { label: 'Chosen threshold: L / S*', min: 0.6, max: 1.6, step: 0.01, value: 1, format: n2 }, upd);
    const [Lp, Rp] = twin(f);
    const K = 100, S0 = 100;
    function upd() {
      const sig = sS.value, r = sR.value, q = sQ.value, { bp, bm } = perpRoots(sig, r, q), beta = call ? bp : bm;
      const never = call && bp < 1 + 1e-9;
      const Ss = never ? Infinity : beta * K / (beta - 1);
      const g = S => (call ? Math.max(S - K, 0) : Math.max(K - S, 0));
      const VL = (S, L) => (call ? (S >= L ? S - K : (L - K) * Math.pow(S / L, bp)) : (S <= L ? K - S : (K - L) * Math.pow(S / L, bm)));
      const Vopt = S => (never ? S : VL(S, Ss));
      let L = call ? (never ? 100 + 150 * sL.value : sL.value * Ss) : sL.value * Ss;
      if (!call) L = Math.min(L, K - 0.5); else L = Math.max(L, K + 0.5);
      const xmax = call ? Math.max(220, Math.min(400, (isFinite(Ss) ? Ss : 300) * 1.2)) : 160, xmin = call ? 40 : 20;
      const xs = []; for (let i = 0; i <= 240; i++) xs.push(xmin + (xmax - xmin) * i / 240);
      const vmax = Math.max(...xs.map(Vopt), ...xs.map(S => VL(S, L)), ...xs.map(g));
      const ser = [{ type: 'line', data: xs.map(S => [S, g(S)]), color: MUTED, width: 1.4, dash: '4 4', hover: false }, { type: 'line', data: xs.map(S => [S, VL(S, L)]), color: C2, width: 2, dash: '6 4' }, { type: 'line', data: xs.map(S => [S, Vopt(S)]), color: C1, width: 2.4 }];
      if (isFinite(Ss) && Ss >= xmin && Ss <= xmax) ser.push({ type: 'vline', value: Ss, color: C1, dash: '2 4' }, { type: 'points', data: [[Ss, g(Ss)]], color: C1, r: 5 });
      if (L >= xmin && L <= xmax) ser.push({ type: 'points', data: [[L, g(L)]], color: C2, r: 5 });
      ser.push({ type: 'points', data: [[S0, Vopt(S0)]], color: C4, r: 6 });
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [xmin, xmax], label: 'S', format: n0, ticks: 6 }, y: { domain: [0, Math.ceil(vmax * 1.08 / 10) * 10], label: call ? 'Value of the call' : 'Value of the put', format: n0 },
        legend: [{ label: 'payoff', color: MUTED }, { label: 'optimal value', color: C1 }, { label: 'with threshold L', color: C2 }, { label: 'S = 100', color: C4 }], series: ser, tooltip: p => `S = ${n1(p[0])}: ${n2(p[1])}` });
      // jobb: V_L(100) a küszöb függvényében
      const Ls = []; if (call) { const hi = never ? 2000 : Math.max(Ss * 2, 300); for (let i = 0; i <= 200; i++) { const l = 100.5 + (hi - 100.5) * i / 200; Ls.push([l, VL(S0, l)]); } }
      else { for (let i = 0; i <= 200; i++) { const l = 10 + (99.5 - 10) * i / 200; Ls.push([l, VL(S0, l)]); } }
      const ymax2 = Math.max(...Ls.map(p => p[1]), never ? S0 : 0) * 1.15 + 0.5;
      const ser2 = [{ type: 'line', data: Ls, color: C2, width: 2.4 }, { type: 'points', data: [[L, VL(S0, L)]], color: C2, r: 6 }];
      if (!never) ser2.push({ type: 'vline', value: Ss, color: C1, dash: '2 4' }, { type: 'points', data: [[Ss, VL(S0, Ss)]], color: C1, r: 5 });
      else ser2.push({ type: 'hline', value: S0, color: C1, dash: '4 4' });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [Ls[0][0], Ls[Ls.length - 1][0]], label: 'chosen threshold L', format: n0, ticks: 5 }, y: { domain: [0, ymax2], label: 'value at S = 100', format: n1 },
        legend: [{ label: 'V_L(100)', color: C2 }, { label: never ? 'upper bound: S = 100' : 'optimum S*', color: C1 }], series: ser2, tooltip: p => `L = ${n1(p[0])}: ${n3(p[1])}` });
      const nu = r - q - sig * sig / 2, ex = !never && (call ? (nu >= 0 ? 1 : Math.pow(S0 / Ss, -2 * nu / (sig * sig))) : (nu <= 0 ? 1 : Math.pow(Ss / S0, 2 * nu / (sig * sig))));
      const dVL = call ? bp * (L - K) / L : bm * (K - L) / L;
      f.out.innerHTML = `<span>${call ? 'β₊' : 'β₋'} = <b>${n3(beta)}</b></span><span>S* = <b>${never ? '∞ (never)' : n2(Ss)}</b></span><span>V(100) = <b>${n3(Vopt(S0))}</b></span><span>L = ${n2(L)}: V_L(100) = <b>${n3(VL(S0, L))}</b></span>`;
      const steps = [[`The roots of the characteristic equation (σ = ${p0(sig)}, r = ${p1(r)}, q = ${p1(q)}):`, String.raw`\tfrac{1}{2}\sigma^2\beta(\beta - 1) + (r - q)\beta - r = 0 \;\Rightarrow\; \beta_+ = ${F(bp, 4)}, \quad \beta_- = ${F(bm, 4)}`]];
      if (never) {
        steps.push(['Without dividends \\(\\beta_+ = 1\\), and the formula of the threshold is \\(\\beta_+/(\\beta_+ - 1) = \\infty\\): the call is never worth exercising. The curve on the right increases in L throughout, and tends to the upper bound \\(S = 100\\).', String.raw`V_L(100) = (L - K)\frac{100}{L} = 100 - \frac{100K}{L} \;\nearrow\; 100 = S \quad (L \to \infty)`],
          ['Intuitively: by exercising we get \\(S - K\\), but holding the share and keeping K in a deposit is worth more. It is worth postponing the payment of the strike for ever, so the price of the option is the share price itself. Increase the dividend yield!', null]);
      } else {
        steps.push(['The optimal threshold (from smooth fit or from maximising with respect to L):', String.raw`S^* = \frac{\beta}{\beta - 1}K = \frac{${F(beta, 4)}}{${pr(beta - 1, 4)}}\cdot 100 = ${F(Ss, 2)}`],
          ['The value today (S = 100):', call ? String.raw`V(100) = (S^* - K)\Big(\frac{100}{S^*}\Big)^{\beta_+} = ${F(Ss - K, 2)}\cdot ${F(S0 / Ss, 4)}^{${F(bp, 3)}} = ${F(Vopt(S0), 3)}` : String.raw`V(100) = (K - S^*)\Big(\frac{100}{S^*}\Big)^{\beta_-} = ${F(K - Ss, 2)}\cdot ${F(S0 / Ss, 4)}^{${F(bm, 3)}} = ${F(Vopt(S0), 3)}`],
          [`With the chosen threshold L = ${n2(L)} the value is ${Math.abs(L - Ss) < 0.05 ? 'equal to the optimum' : 'smaller'}. The slope of the curve at L ${Math.abs(dVL - (call ? 1 : -1)) < 0.01 ? 'equals that of the payoff: this is smooth fit' : 'does not equal the slope of the payoff, so the pink curve on the left has a kink at L'}:`, String.raw`V_L(100) = ${F(VL(S0, L), 3)}, \qquad V_L'(L) = ${pr(dVL, 3)} \quad\text{vs.}\quad g'(L) = ${call ? '1' : '-1'}`],
          [`The probability of exercise (under the measure Q): the drift of the log price is \\(\\nu = r - q - \\sigma^2/2 = ${F(nu, 4)}\\). ${call ? (nu >= 0 ? 'Since ν ≥ 0, sooner or later the price reaches the threshold for certain.' : 'Since ν < 0, it ever reaches the upper threshold only with this probability:') : (nu <= 0 ? 'Since ν ≤ 0, sooner or later the price reaches the lower threshold for certain.' : 'Since ν > 0, it ever reaches the lower threshold only with this probability:')}`, String.raw`P(\tau^* \lt \infty) = ${F(ex, 4)}`]);
      }
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. Orosz opció ----------
  function vizRus(root) {
    const f = frame(root, 'Russian option: when should we exercise for the peak?', 'On the left the reduced value function v(ψ) (blue) and the exercise value ψ (dashed); ψ = M/S measures how far the price is below its peak. On the right a risk-neutral price path (S, blue), the running maximum (M, orange) and the exercise boundary M/ψ* (pink dashed): when S reaches it, we exercise and receive M.');
    const sS = slider(f.ctr, { label: 'Volatility σ', min: 0.1, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0.01, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sQ = slider(f.ctr, { label: 'Dividend yield q', min: 0.005, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    let seed = 7; actionButton(f, 'New share price path', () => { seed++; upd(); });
    const [L, R] = twin(f);
    function upd() {
      const sig = sS.value, r = sR.value, q = sQ.value, Rr = russian(sig, r, q), ps = Rr.ps;
      const xs = []; const xm = Math.max(1.3, ps * 1.25); for (let i = 0; i <= 200; i++) xs.push(1 + (xm - 1) * i / 200);
      const vv = xs.map(x => [x, Rr.v(x)]), ymax = Math.max(...vv.map(p => p[1])) * 1.06;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [1, xm], label: 'ψ = M / S', format: n2, ticks: 5 }, y: { domain: [Math.min(1, Rr.A + Rr.B) * 0.95, ymax], label: 'v(ψ) = V / S', format: n2 },
        legend: [{ label: 'v(ψ)', color: C1 }, { label: 'exercise: ψ', color: MUTED }, { label: 'ψ*', color: C2 }, { label: 'v(1): S = M', color: C4 }],
        series: [{ type: 'line', data: xs.map(x => [x, x]), color: MUTED, width: 1.4, dash: '4 4', hover: false }, { type: 'line', data: vv, color: C1, width: 2.4 }, { type: 'vline', value: ps, color: C2, dash: '3 4' },
          { type: 'points', data: [[ps, ps]], color: C2, r: 5 }, { type: 'points', data: [[1, Rr.A + Rr.B]], color: C4, r: 6 }], tooltip: p => `ψ = ${n3(p[0])}: ${n4(p[1])}` });
      // árpálya
      const g = rng(1000 + seed * 7919), dt = 1 / 250, Tmax = 40; let S = 100, M = 100, t = 0; const pS = [[0, S]], pM = [[0, M]], pB = [[0, M / ps]]; let tau = null;
      while (t < Tmax) {
        S *= Math.exp((r - q - sig * sig / 2) * dt + sig * Math.sqrt(dt) * normal(g)); t += dt; if (S > M) M = S;
        if (Math.round(t / dt) % 5 === 0) { pS.push([t, S]); pM.push([t, M]); pB.push([t, M / ps]); }
        if (M / S >= ps) { tau = t; pS.push([t, S]); pM.push([t, M]); pB.push([t, M / ps]); break; }
      }
      const tEnd = tau == null ? Tmax : tau, tw = Math.max(1, tEnd * 1.08);
      const ally = pS.concat(pM, pB).map(p => p[1]), lo = Math.min(...ally), hi = Math.max(...ally);
      const ser = [{ type: 'line', data: pB, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: pM, color: C4, width: 2 }, { type: 'line', data: pS, color: C1, width: 1.8 }];
      if (tau != null) ser.push({ type: 'vline', value: tau, color: MUTED, dash: '2 4' }, { type: 'points', data: [[tau, M]], color: C4, r: 6 });
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, tw], label: 't (years)', format: tw < 4 ? n1 : n0, ticks: 5 }, y: { domain: [Math.max(0, lo * 0.92), hi * 1.06], label: 'Share price', format: n0 },
        legend: [{ label: 'S', color: C1 }, { label: 'M (peak)', color: C4 }, { label: 'M/ψ* boundary', color: C2 }], series: ser, tooltip: p => `t = ${n2(p[0])}: ${n2(p[1])}` });
      const pay = tau == null ? null : Math.exp(-r * tau) * M;
      f.out.innerHTML = `<span>ψ* = <b>${n4(ps)}</b> (exercise after a fall of ${p1(1 - 1 / ps)})</span><span>V(100, 100) = <b>${n2(100 * (Rr.A + Rr.B))}</b></span><span>${tau == null ? `we did not exercise within ${Tmax} years` : `τ = <b>${n2(tau)}</b> years, M(τ) = <b>${n2(M)}</b>, discounted ${n2(pay)}`}</span>`;
      explain(f.calc, null, [
        [`The roots of the characteristic equation (σ = ${p0(sig)}, r = ${p1(r)}, q = ${p1(q)}):`, String.raw`\tfrac{1}{2}\sigma^2\beta^2 - \big(\tfrac{1}{2}\sigma^2 + r - q\big)\beta - q = 0 \;\Rightarrow\; \beta_1 = ${F(Rr.g1, 4)}, \quad \beta_2 = ${F(Rr.g2, 4)}`],
        ['The exercise boundary from the two conditions of fit:', String.raw`(\psi^*)^{\beta_1 - \beta_2} = \frac{\beta_1(1 - \beta_2)}{\beta_2(1 - \beta_1)} = \frac{${F(Rr.g1, 3)}\cdot ${F(1 - Rr.g2, 3)}}{${pr(Rr.g2, 3)}\cdot ${pr(1 - Rr.g1, 3)}} = ${F(Rr.ratio, 4)} \;\Rightarrow\; \psi^* = ${F(Rr.ratio, 4)}^{1/${F(Rr.g1 - Rr.g2, 3)}} = ${F(ps, 4)}`],
        ['The coefficients (from the condition \\(v\'(1) = 0\\) \\(B = -A\\beta_1/\\beta_2\\)):', String.raw`A = \frac{\psi^*}{\beta_1\big((\psi^*)^{\beta_1} - (\psi^*)^{\beta_2}\big)} = ${F(Rr.A, 4)}, \qquad B = ${F(Rr.B, 4)}`],
        [`The price at S = M = 100. Immediate exercise would be worth 100; the difference (${n2(100 * (Rr.A + Rr.B) - 100)}) is the value of the right to wait.`, String.raw`V(100, 100) = 100\,v(1) = 100\,(A + B) = ${F(100 * (Rr.A + Rr.B), 2)}`],
        [tau == null ? `On this path the price did not fall below \\(1/\\psi^*\\) times the peak even in ${Tmax} years. Ask for a new path, or increase the volatility!` : `On this path the peak was ${n2(M)}, and the price fell below the boundary at τ = ${n2(tau)} years (${n2(M / ps)}). We then receive M; its present value on a single path is random, and the average of many paths would give the price.`, tau == null ? null : String.raw`e^{-r\tau}M_\tau = e^{-${F(r, 3)}\cdot ${F(tau, 2)}}\cdot ${F(M, 2)} = ${F(pay, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Merton ----------
  function vizMerton(root) {
    const f = frame(root, 'The Merton portfolio: how much should we keep in shares, and how much should we consume?', 'On the left the certainty equivalent return g(π) as a function of the proportion of shares: its peak is the Merton ratio π*. On the right you can choose with the button: the optimal proportion or the rate of consumption as a function of risk aversion, or 400 simulated wealth paths over 30 years (starting from 100, with consumption ν) with the optimal proportion and with 100% shares: the median (thick) and the 10% and 90% quantiles (thin dashed).');
    let mode = 0;
    const sMu = slider(f.ctr, { label: 'Expected return of the share μ', min: 0.02, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const sSig = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const sG = slider(f.ctr, { label: 'Risk aversion γ', min: 0.5, max: 10, step: 0.1, value: 2, format: n1 }, upd);
    const sRho = slider(f.ctr, { label: 'Impatience ρ', min: 0.005, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    modeButtons(f, ['Right chart: π*(γ)', 'Right chart: ν(γ)', 'Right chart: wealth paths'], i => { mode = i; upd(); });
    const [L, R] = twin(f);
    const Zs = (() => { const g = rng(31337), a = []; for (let p = 0; p < 400; p++) { const z = new Float64Array(360); for (let i = 0; i < 360; i++) z[i] = normal(g); a.push(z); } return a; })();
    function upd() {
      const mu = sMu.value, sig = sSig.value, r = sR.value, gam = sG.value, rho = sRho.value, m = merton(mu, sig, r, gam, rho);
      const pmax = Math.max(2, Math.min(6, Math.abs(m.pi) * 1.5)), pmin = Math.min(-0.5, m.pi - 0.5);
      const gp = p => r + p * (mu - r) - 0.5 * gam * sig * sig * p * p;
      const pts = []; for (let i = 0; i <= 200; i++) { const p = pmin + (pmax - pmin) * i / 200; pts.push([p, gp(p)]); }
      const ys = pts.map(p => p[1]), yl = Math.max(Math.min(...ys), r - 0.1), yh = Math.max(...ys);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [pmin, pmax], label: 'proportion of shares π', format: p0, ticks: 5 }, y: { domain: [yl - 0.005, yh + 0.01], label: 'g(π) certainty equivalent return', format: p1 },
        legend: [{ label: 'g(π)', color: C1 }, { label: 'π*', color: C4 }, { label: 'π = 100%', color: C2 }, { label: 'r (π = 0)', color: MUTED }],
        series: [{ type: 'hline', value: r, color: MUTED, dash: '3 4' }, { type: 'line', data: pts.map(p => [p[0], Math.max(yl - 0.005, p[1])]), color: C1, width: 2.4 }, { type: 'vline', value: m.pi, color: C4, dash: '4 4' }, { type: 'points', data: [[m.pi, m.ce]], color: C4, r: 6 }, { type: 'points', data: [[1, gp(1)]], color: C2, r: 5 }],
        tooltip: p => `π = ${p0(p[0])}: ${p1(p[1])}` });
      let medEnd = null;
      if (mode < 2) {
        const gs = []; for (let i = 0; i <= 190; i++) gs.push(0.5 + 9.5 * i / 190);
        if (mode === 0) {
          const d = gs.map(g => [g, (mu - r) / (g * sig * sig)]), yh2 = Math.min(Math.max(...d.map(p => p[1])), 5);
          draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0.5, 10], label: 'risk aversion γ', format: n0, ticks: 5 }, y: { domain: [Math.min(0, ...d.map(p => p[1])), yh2 * 1.08 + 0.01], label: 'π* proportion of shares', format: p0 },
            legend: [{ label: 'π*(γ)', color: C1 }, { label: '100% (limit without borrowing)', color: MUTED }, { label: 'chosen γ', color: C4 }],
            series: [{ type: 'hline', value: 1, color: MUTED, dash: '3 4' }, { type: 'line', data: d.map(p => [p[0], Math.min(p[1], yh2 * 1.08)]), color: C1, width: 2.4 }, { type: 'points', data: [[gam, Math.min(m.pi, yh2 * 1.08)]], color: C4, r: 6 }], tooltip: p => `γ = ${n1(p[0])}: ${p0(p[1])}` });
        } else {
          const d = gs.map(g => [g, merton(mu, sig, r, g, rho).nu]), lo = Math.min(...d.map(p => p[1])), hi = Math.max(...d.map(p => p[1]));
          draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0.5, 10], label: 'risk aversion γ', format: n0, ticks: 5 }, y: { domain: [Math.min(0, lo) - 0.005, hi + 0.01], label: 'ν rate of consumption', format: p1 },
            legend: [{ label: 'ν(γ)', color: C1 }, { label: 'ρ (γ = 1)', color: MUTED }, { label: 'chosen γ', color: C4 }],
            series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'hline', value: rho, color: MUTED, dash: '4 4' }, { type: 'line', data: d, color: C1, width: 2.4 }, { type: 'points', data: [[gam, m.nu]], color: C4, r: 6 }], tooltip: p => `γ = ${n1(p[0])}: ${p1(p[1])}` });
        }
      } else {
        const nu = Math.max(m.nu, 0), dt = 1 / 12, sim = pi => { const q10 = [], q50 = [], q90 = []; const X = new Float64Array(400).fill(100);
          for (let i = 0; i <= 360; i++) { if (i % 6 === 0) { const s = Array.from(X).sort((a, b) => a - b); q10.push([i / 12, s[40]]); q50.push([i / 12, s[200]]); q90.push([i / 12, s[360]]); }
            if (i < 360) for (let p = 0; p < 400; p++) X[p] *= Math.exp((r + pi * (mu - r) - nu - 0.5 * pi * pi * sig * sig) * dt + pi * sig * Math.sqrt(dt) * Zs[p][i]); }
          return { q10, q50, q90 }; };
        const A = sim(m.pi), B = sim(1); medEnd = [A.q50[A.q50.length - 1][1], B.q50[B.q50.length - 1][1], A.q10[A.q10.length - 1][1], B.q10[B.q10.length - 1][1]];
        const hi = Math.max(...A.q90.map(p => p[1]), ...B.q90.map(p => p[1]));
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'year', format: n0, ticks: 6 }, y: { domain: [0, Math.min(hi, 2000) * 1.05], label: 'wealth', format: n0 },
          legend: [{ label: `π* = ${p0(m.pi)}`, color: C1 }, { label: 'π = 100%', color: C2 }],
          series: [{ type: 'line', data: A.q10, color: fade(C1, 70), width: 1.2, dash: '2 3', hover: false }, { type: 'line', data: A.q90, color: fade(C1, 70), width: 1.2, dash: '2 3', hover: false },
            { type: 'line', data: B.q10, color: fade(C2, 60), width: 1, dash: '4 4', hover: false }, { type: 'line', data: B.q90, color: fade(C2, 60), width: 1, dash: '4 4', hover: false },
            { type: 'line', data: A.q50, color: C1, width: 2.4 }, { type: 'line', data: B.q50, color: C2, width: 2.2 }], tooltip: p => `Year ${n1(p[0])}: ${n1(p[1])}` });
      }
      f.out.innerHTML = `<span>Sharpe θ = <b>${n3(m.th)}</b></span><span>π* = <b>${p1(m.pi)}</b></span><span>g(π*) = <b>${p2(m.ce)}</b></span><span>ν = <b>${m.nu > 0 ? p2(m.nu) : 'no solution (ν ≤ 0)'}</b></span>`;
      const steps = [
        ['The Sharpe ratio and the Merton ratio:', String.raw`\theta = \frac{\mu - r}{\sigma} = \frac{${F(mu - r, 3)}}{${F(sig, 2)}} = ${F(m.th, 4)}, \qquad \pi^* = \frac{\mu - r}{\gamma\sigma^2} = \frac{${F(mu - r, 3)}}{${F(gam, 1)}\cdot ${F(sig * sig, 4)}} = ${pTex(m.pi, 1)}`],
        [`The certainty equivalent return at the optimum; with 100% shares ${p2(gp(1))}, with only a deposit ${p2(r)}. ${m.pi > 1 ? 'Here π* > 100%: the optimum would buy shares on credit; with a borrowing constraint π = 100% would be the best.' : ''}`, String.raw`g(\pi^*) = r + \frac{\theta^2}{2\gamma} = ${F(r, 3)} + \frac{${F(m.th, 4)}^2}{2\cdot ${F(gam, 1)}} = ${pTex(m.ce, 2)}`],
        ['The rate of consumption:', String.raw`\nu = \frac{\rho - (1 - \gamma)\,g(\pi^*)}{\gamma} = \frac{${F(rho, 3)} - ${pr(1 - gam, 2)}\cdot ${F(m.ce, 4)}}{${F(gam, 1)}} = ${pTex(m.nu, 2)}`],
        [m.nu > 0 ? `The value function: \\(V(x) = \\nu^{-\\gamma}x^{1-\\gamma}/(1-\\gamma)\\). From a wealth of 100 annual consumption is ${n2(100 * m.nu)}, and the part held in shares is ${n2(100 * m.pi)}.` : 'Here ν ≤ 0: the investor is so patient or risk-tolerant that consumption would be postponed for ever; the problem has no finite solution. Increase ρ or γ!', m.nu > 0 ? String.raw`c^* = \nu x = ${F(m.nu, 4)}\cdot 100 = ${F(100 * m.nu, 2)}, \qquad \pi^*x = ${F(100 * m.pi, 2)}` : null],
      ];
      if (mode === 0) steps.push(['The right chart: π* is inversely proportional to γ. An investor twice as risk-averse holds half as many shares; the proportion between shares and deposit does not depend on wealth or age (in the basic model).', null]);
      if (mode === 1) steps.push(['The right chart: at γ = 1 (log utility) ν = ρ. ν is not monotone in γ: for a large γ the rate of consumption tends to the sure return r, for a small γ the investor postpones consumption so willingly that ν ≤ 0 is also possible (there is then no solution). Behind this is the competition of the income and the substitution effect: for γ > 1 a higher return increases consumption today, for γ < 1 it reduces it.', null]);
      if (mode === 2 && medEnd) steps.push([`The 400 paths of the right chart: after 30 years median wealth is ${n1(medEnd[0])} with π* and ${n1(medEnd[1])} with 100% shares; the 10% quantile is ${n1(medEnd[2])} and ${n1(medEnd[3])}, respectively. ${m.pi < 1 ? 'More shares give a higher median and a wider band; for a risk-averse investor the narrower band is worth more.' : 'Here π* > 100%: compare the median and the width of the band of the leveraged strategy with those of 100% shares.'}`, String.raw`\text{median log growth} = r + \pi(\mu - r) - \nu - \tfrac{1}{2}\pi^2\sigma^2`]);
      explain(f.calc, null, steps);
    }
    upd();
  }
  const p2 = pct(2), pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';

  KT.topicsEn['pfm/orok'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        V: ['V(x)', 'Value function: the value of the problem from state x with optimal behaviour.'], VL: ['V_L', 'The value if we exercise at the threshold L (not necessarily optimal).'], g: ['g(x)', 'Reward (payoff) if we stop now.'],
        tau: ['τ', 'Stopping time (time of exercise); τ* is the optimal one.'], L: ['𝓛', 'The generator of the diffusion: 𝓛V = bV′ + ½s²V″.'], C: ['𝒞', 'Continuation region: where V > g, we wait there.'], D: ['𝒟', 'Stopping region: where V = g, we stop there.'],
        Ss: ['S*', 'Exercise threshold (free boundary) of the perpetual option.'], beta: ['β±', 'The roots of the characteristic equation: ½σ²β(β−1) + (r−q)β − r = 0.'], b12: ['β₁, β₂', 'The roots of the reduced equation of the Russian option: ½σ²β(β−1) − (r−q)β − q = 0.'],
        psi: ['ψ', 'ψ = M/S: how far the price is below its peak (Russian option); ψ* is the exercise boundary.'], M: ['M', 'The running maximum (peak) of the share price from the given initial value.'], vpsi: ['v(ψ)', 'The value of the Russian option measured in the share price: V = S·v(M/S).'],
        q: ['q', 'Continuous dividend yield.'], r: ['r', 'Risk-free interest rate.'], sig: ['σ', 'Volatility.'], K: ['K', 'Strike.'], mu: ['μ', 'The expected return of the share.'], nu: ['ν', 'The rate of consumption in the Merton problem (c* = νx); for the perpetual option the drift of the log price.'],
        pi: ['π', 'Proportion of shares: the part of wealth invested in shares; π* = (μ − r)/(γσ²) is the optimum.'], gam: ['γ', 'Relative risk aversion (the parameter of CRRA utility).'], rho: ['ρ', 'Rate of impatience: the discount rate of utility.'],
        th: ['θ', 'Sharpe ratio: (μ − r)/σ.'], X: ['X', 'Wealth (Merton); in a general stopping problem the state process.'], c: ['c', 'Rate of consumption (per unit of time).'], U: ['U(c)', 'Utility function; CRRA: c^{1−γ}/(1−γ).'],
        E: ['𝔼', 'Expected value.'], Q: ['Q, Q̃', 'Risk-neutral measure, and the measure with the share as numéraire.'], w: ['w', 'Wiener process.'], gpi: ['g(π)', 'Certainty equivalent return with a constant proportion of shares π.'], AB: ['A, B', 'The constants of the value function.'],
      },
      symbols: [
        [String.raw`V_L(?:'|\(\d+\))?`, 'VL'], [String.raw`(?<![A-Za-z\\{_])V(?![A-Za-z_])`, 'V'], [String.raw`(?<![A-Za-z\\{_])g(?=\((?:X|x|S|L|\\psi)|')`, 'g'], [String.raw`g\(\\pi(?:\^\*)?\)`, 'gpi'],
        [String.raw`\\tau(?:\^\*|_L|_\{L\})?`, 'tau'], [String.raw`\\mathcal\{L\}`, 'L'], [String.raw`\\mathcal\{C\}`, 'C'], [String.raw`\\mathcal\{D\}`, 'D'], [String.raw`S\^\*|L\^\*`, 'Ss'],
        [String.raw`\\beta_(?:\+|-)`, 'beta'], [String.raw`\\beta_(?:1|2)`, 'b12'], [String.raw`\\psi(?:\^\*)?`, 'psi'], [String.raw`(?<![A-Za-z\\{_])M(?:_\\tau|_t)?(?![A-Za-z_])`, 'M'], [String.raw`(?<![A-Za-z\\{_])v\((?:\\psi|1)\)`, 'vpsi'],
        [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'], [String.raw`\\nu(?![A-Za-z_])`, 'nu'], [String.raw`\\pi(?:\^\*|_t)?(?![A-Za-z_])`, 'pi'], [String.raw`\\gamma(?![A-Za-z_])`, 'gam'], [String.raw`\\rho(?![A-Za-z_])`, 'rho'], [String.raw`\\theta(?![A-Za-z_])`, 'th'],
        [String.raw`(?<![A-Za-z\\{_])X(?:_t|_\\tau|_h|_T)?(?![A-Za-z_])`, 'X'], [String.raw`(?<![A-Za-z\\{_])c(?:\^\*|_t)(?![A-Za-z_])`, 'c'], [String.raw`U\(c\)|U'\(c\)`, 'U'], [String.raw`\\mathbb\{E\}(?:\^\{?(?:Q|\\tilde\{Q\})\}?)?(?:_x|_\{?\\psi\}?)?`, 'E'], [String.raw`\\tilde\{Q\}`, 'Q'],
      ],
      terms: [
        ['optimal stopping', 'Optimal stopping', 'The search for a stopping time maximising the expected value of the reward.'], ['stopping time', 'Stopping time', 'A random time at which the decision depends only on the information so far.'],
        ['Snell envelope', 'Snell envelope', 'The smallest supermartingale above the discounted reward; the value of optimal stopping.'], ['continuation region', 'Continuation region', 'Where V > g: here it is worth waiting.'], ['stopping region', 'Stopping region', 'Where V = g: here we have to stop.'],
        ['free boundary', 'Free boundary', 'The boundary of the continuation and stopping regions; part of the solution.'], ['free boundary problem', 'Free boundary problem', 'A differential equation with a boundary at an unknown position, where two conditions (value and derivative) are given.'],
        ['smooth fit', 'Smooth fit', 'At the optimal boundary the derivative of the value function equals that of the reward.'], ['variational inequality', 'Variational inequality', 'max(𝓛V − rV, g − V) = 0: the characterisation of optimal stopping.'],
        ['perpetual', 'Perpetual option', 'An option without an expiry that can be exercised at any time.'], ['russian option', 'Russian option', 'A perpetual American option that pays the running maximum (Shepp–Shiryaev).'], ['lookback', 'Lookback option', 'The payoff depends on the maximum or minimum of the share price during the term.'],
        ['secretary problem', 'Secretary problem', 'Choosing the best candidate with irrevocable decisions; optimum: skip the first n/e candidates.'], ['dynamic programming', 'Dynamic programming', 'Bellman\'s principle: the remainder of the optimal strategy is also optimal.'],
        ['Hamilton–Jacobi–Bellman', 'Hamilton–Jacobi–Bellman equation', 'The differential equation of the value function in stochastic control, with a maximum over the control.'], ['HJB', 'HJB equation', 'Hamilton–Jacobi–Bellman equation.'],
        ['value function', 'Value function', 'The optimal value of the problem as a function of the state.'], ['stochastic control', 'Stochastic control', 'The optimal steering of the dynamics of a random process.'], ['CRRA', 'CRRA utility', 'Utility with constant relative risk aversion: c^{1−γ}/(1−γ).'],
        ['risk aversion', 'Relative risk aversion', 'γ = −cU″(c)/U′(c): how much proportional fluctuation hurts.'], ['certainty equivalent', 'Certainty equivalent', 'The sure value with the same utility as the risky outcome.'], ['Merton ratio', 'Merton ratio', 'π* = (μ − r)/(γσ²): the optimal proportion of shares.'],
        ['Kelly', 'Kelly criterion', 'The optimal proportion with log utility: (μ − r)/σ².'], ['real option', 'Real option', 'Valuing a real investment decision (start, postponement, expansion) as an option.'], ['numeraire', 'Numeraire', 'The positive price used to measure prices (bank account, share, etc.).'],
        ['verification', 'Verification theorem', 'If a smooth enough function satisfies the HJB equation or the variational inequality, then it is the value function.'], ['Sharpe ratio', 'Sharpe ratio', '(μ − r)/σ: excess return per unit of risk.'], ['impatien', 'Rate of impatience', 'ρ: the discount rate of future utility.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizSec(c.querySelector('#viz-sec')); vizPerp(c.querySelector('#viz-perp')); vizRus(c.querySelector('#viz-rus')); vizMerton(c.querySelector('#viz-merton'));
      wireJumps(c);
    },
  };
})();
