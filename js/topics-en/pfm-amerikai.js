/* English version of js/topics/pfm-amerikai.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s, niceDn = (v, s) => Math.floor(v / s) * s;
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

  // rekombináló binomiális fa: Snell-burkoló (diszkontált), európai érték, lehívási tartomány
  function snell(a, b, r, K, T, put) {
    const ps = (r - a) / (b - a), R = 1 + r, S = (t, j) => 100 * Math.pow(1 + b, j) * Math.pow(1 + a, t - j);
    const pay = (t, j) => Math.max(put ? K - S(t, j) : S(t, j) - K, 0), ft = (t, j) => pay(t, j) / Math.pow(R, t);
    const Z = [], E = [], cont = [], ex = [];
    for (let t = T; t >= 0; t--) {
      Z[t] = []; E[t] = []; cont[t] = []; ex[t] = [];
      for (let j = 0; j <= t; j++) {
        if (t === T) { Z[t][j] = E[t][j] = ft(t, j); cont[t][j] = null; ex[t][j] = pay(t, j) > 0; continue; }
        const c = ps * Z[t + 1][j + 1] + (1 - ps) * Z[t + 1][j]; cont[t][j] = c; Z[t][j] = Math.max(ft(t, j), c);
        ex[t][j] = pay(t, j) > 0 && ft(t, j) >= c - 1e-12; E[t][j] = ps * E[t + 1][j + 1] + (1 - ps) * E[t + 1][j];
      }
    }
    return { ps, R, S, pay, ft, Z, E, cont, ex };
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    amput: { w: 900, h: 300, aria: 'American put option: concluding, hedging and exercise',
      nodes: { V: party(125, 70, 'Buyer of the option', 'American put, K = 100', 'mkt', 200), E: party(450, 70, 'Writer of the option', 'hedges: short share + deposit', 'me', 240), K: party(785, 70, 'Bank (deposit)', 'B(t) = 1.05ᵗ', 'bank', 180), R: party(450, 235, 'Stock market', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'V', to: 'E', label: 'premium 5.06', color: 'c3', lane: -1 }, { from: 'E', to: 'V', label: 'on exercise K − S(τ)', color: 'c2', lane: -1 },
        { from: 'E', to: 'K', label: 'deposit 36.28', color: 'c1', lane: -1 }, { from: 'K', to: 'E', label: 'withdrawal on exercise', color: 'c3', lane: -1 },
        { from: 'R', to: 'E', label: '0.312 shares short: +31.22', color: 'c4' }],
      caption: 'At time 0 (S(0) = 100, a = −10%, b = 20%, r = 5%, T = 3) the writer receives the fair price of the American put (5.06), sells 0.312 shares short (+31.22), and puts the sum of the two, 36.28, into a deposit. The buyer may exercise the option at any time; the writer\'s hedging portfolio is worth at least the exercise value at every time.' },
    amcf: { type: 'cf', n: 3, w: 760, rowH: 128, left: 210, right: 80, ticks: ['0', '1: exercise', '2', '3'],
      rows: [{ name: 'The option', sub: 'premium (+), exercise (−)', flows: [{ t: 0, v: 5.06, text: '+5.06' }, { t: 1, v: -10, text: '−10.00' }] },
        { name: 'Share (short)', sub: 'sale (+), buying back (−)', flows: [{ t: 0, v: 31.22, text: '+31.22' }, { t: 1, v: -28.1, text: '−28.10' }] },
        { name: 'Deposit', sub: 'payment in (−), withdrawal (+)', flows: [{ t: 0, v: -36.28, text: '−36.28' }, { t: 1, v: 38.1, text: '+38.10' }] }],
      caption: 'The cash flows of the writer if the price falls to 90 at time 1 and the buyer, acting rationally, exercises at once. The exercise: the buyer sells the share worth 90 to the writer for 100, and the writer pays 10 net. From the deposit (38.10) the writer buys back the short shares (28.10) and pays the 10: every column adds up to zero. The deal ends at time 1, and there are no cash flows at times 2 and 3.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 3</p>
  <h1>American options and optimal stopping: the Snell envelope</h1>
  <p class="hero-lead">An American option can be exercised at any time until its expiry. The holder therefore has to decide not only whether to exercise but also when; and this decision can be based only on the information known so far. This gives the problem of optimal stopping. Its solution is the Snell envelope: going backwards, in every node we choose the better of exercising and continuing to hold. For the hedging of the American option the martingale comes from the Doob–Meyer decomposition of the Snell envelope.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{Z(t) = \max\big\{\tilde{f}_t,\ \mathbb{E}^*(Z(t+1) \mid \mathcal{F}_t)\big\}}, \qquad \htmlClass{c-prem}{C(f, T) = \sup_{\tau \in \mathcal{T}}\mathbb{E}^*\big[(1+r)^{-\tau}f_\tau\big]}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>Snell envelope: exercise or hold, whichever is worth more</span><span><i class="c-prem-bg"></i>fair price: the discounted expected payoff achievable with the best stopping</span></div>
  </div>
  <ol class="story">
    <li><a href="#a-megall"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L28 30 L48 36 L68 18" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M68 18 L88 28 L110 14" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" fill="none" opacity=".5"/><circle cx="68" cy="18" r="5" fill="var(--hero-accent)"/></svg><b>1. Stopping time</b><span>only from the past</span></a></li>
    <li><a href="#a-snell"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 L40 30 L70 40 L100 14" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M10 44 L40 24 L70 24 L100 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Snell envelope</b><span>smallest majorant</span></a></li>
    <li><a href="#a-ar"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="16" width="34" height="34" fill="currentColor" opacity=".45"/><path d="M54 33 H72" stroke="var(--hero-accent)" stroke-width="2.5"/><rect x="76" y="16" width="30" height="34" fill="var(--hero-accent)"/></svg><b>3. Price, hedging</b><span>sup E*, minimal hedge</span></a></li>
    <li><a href="#a-doob"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 40 L35 28 L60 36 L85 22 L110 30" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 54 H50 L50 48 H80 L80 42 H110" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>4. Doob–Meyer</b><span>martingale − increasing</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#a-hatter">Theory</a><a href="#a-megall">Stopping time</a><a href="#a-snell">Snell envelope</a><a href="#a-ar">Price and hedging</a><a href="#a-call">Early exercise</a><a href="#a-doob">Doob–Meyer</a><a href="#a-folyamat">Exercise in practice</a><a href="#a-hibak">Mistakes</a><a href="#a-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="a-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>European, American, Bermudan option</b><i>exercise style</i><p>The name does not refer to geography but to when the option can be exercised. European: only at expiry. American: at any time until expiry. Bermudan: at times fixed in advance (the name refers to the island lying “halfway” between the two). In a discrete-time model the American option is in fact Bermudan, because it can be exercised only at the trading times; in practice this kind is often traded too.</p></div>
  <div><b>Intrinsic value and continuation value</b><i>now or later</i><p>The intrinsic value is the amount received by exercising immediately, $f_t$ (for a put $(K - S(t))^+$). The continuation value is what the option is worth if we do not exercise it now but go on holding it in the best way. The value of the American option is the maximum of the two.</p></div>
  <div><b>Random time</b><i>τ(ω)</i><p>A random variable with non-negative integer values, τ(ω): a different time on each path, for example “when the price first falls below 80”.</p></div>
  <div><b>Stopping time</b><i>Markov time</i><p>A random time of which at every t, from the information known up to t, it can be decided whether it has already occurred: $\{\tau \le t\} \in \mathcal{F}_t$. The first time a level is reached is like this; the last time is not, because for that we would have to know the future.</p></div>
  <div><b>Stopped process</b><i>X(τ)</i><p>$X(\tau)(\omega) = X(\tau(\omega), \omega)$: the value of the process at the time when we stopped it. The payoff of the American option is $f_\tau$ if it is exercised at τ.</p></div>
  <div><b>The sets of stopping times</b><i>𝒯, 𝒯ₜ</i><p>$\mathcal{T}$ is the set of stopping times between 0 and T, and $\mathcal{T}_t$ is the set of those not earlier than t. The exercise time is always a stopping time, and every stopping time can be an exercise time.</p></div>
  <div><b>Supermartingale, majorant</b><i>falling in expectation</i><p>Supermartingale: $\mathbb{E}(Z(t+1) \mid \mathcal{F}_t) \le Z(t)$, it decreases in expectation. Z majorises X if $Z(t) \ge X(t)$ for every t.</p></div>
  <div><b>Snell envelope</b><i>smallest majorising supermartingale</i><p>The smallest of the supermartingales majorising an adapted process X(t). We obtain it by backward recursion: $Z(T) = X(T)$, $Z(t) = \max\{X(t), \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)\}$. It is the value of optimal stopping.</p></div>
  <div><b>Doob–Meyer decomposition</b><i>martingale plus predictable part</i><p>Every integrable adapted process can be uniquely decomposed into the sum of a martingale and a predictable process. For a supermartingale: $Z(t) = M(t) - A(t)$, where A is increasing and starts from 0.</p></div>
  <div><b>Rational exercise time</b><i>nothing is left for the writer</i><p>The stopping time τ at which the value of the minimal hedging portfolio is exactly the exercise value: $V_\pi(\tau) = f_\tau$. If the buyer exercises then, nothing is left for the writer; if at another time, something is left for the writer.</p></div>
  <div><b>Early exercise premium</b><i>American minus European</i><p>The difference between the prices of the American option and the same European option. It is non-negative, because the holder of the American option can always choose to wait until expiry.</p></div>
</div>

<h3>A little history</h3>
<p>The question of optimal stopping grew out of sequential statistics: in the 1940s Abraham Wald studied when to stop sampling. In 1952 J. Laurie Snell showed that the value of the best stopping strategy is the envelope named after him, the smallest majorising supermartingale. The discrete-time decomposition appears in Joseph Doob's book of 1953; Paul-André Meyer extended it to continuous time in the early 1960s, where the proof is far harder. In finance Robert Merton showed in 1973 that it is never worth exercising early an American call option on a share that pays no dividend, so its price equals that of the European one; for the American put option, on the other hand, there is no closed formula. This is why numerical methods spread: Brennan and Schwartz priced American options with finite differences in 1977, and Cox, Ross and Rubinstein with a binomial tree in 1979, using exactly the backward recursion that is the Snell envelope.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>When, not only whether</strong><p>An American option is a whole process of claims, $f_t$, t = 1, …, T. The holder chooses a stopping time and wants the best possible one: the fair price is the supremum over the exercise times.</p></div>
  <div class="tile t2"><strong>Backwards, node by node</strong><p>At expiry the value is the payoff. Earlier: exercise if the intrinsic value is larger than the discounted expected value of continuing to hold. This is the Snell envelope, and it also gives the optimal exercise time.</p></div>
  <div class="tile t3"><strong>The martingale of the hedge</strong><p>The Snell envelope is a supermartingale, not a martingale, so it cannot be replicated directly. We replicate the martingale part of the Doob–Meyer decomposition; the increasing part is what the writer can take out if the buyer does not exercise optimally.</p></div>
</div>

<details class="derive"><summary>Derivation: the properties of the Snell envelope and optimal stopping</summary>
<p><b>1. Supermartingale and majorant.</b> By definition $Z(t) = \max\{X(t), \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)\}$ is at least as large as both terms: $Z(t) \ge X(t)$ (it majorises) and $Z(t) \ge \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)$ (supermartingale). Z is adapted because it is the maximum of $\mathcal{F}_t$-measurable quantities.</p>
<p><b>2. It is the smallest.</b> Let Y be another supermartingale majorising X. At T $Y(T) \ge X(T) = Z(T)$. If $Y(t+1) \ge Z(t+1)$, then $Y(t) \ge \mathbb{E}(Y(t+1) \mid \mathcal{F}_t) \ge \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)$ and $Y(t) \ge X(t)$, so $Y(t) \ge Z(t)$. By backward induction $Y \ge Z$ for every t.</p>
<p><b>3. Optimal stopping.</b> Let $\nu_t = \min\{s \ge t : X(s) = Z(s)\}$ be the first time not earlier than t when the envelope “takes its value from exercising”. By the theorem in the notes $\nu_t \in \mathcal{T}_t$ and</p>
$$Z(t) = \mathbb{E}(X(\nu_t) \mid \mathcal{F}_t) = \sup_{\tau \in \mathcal{T}_t}\mathbb{E}(X(\tau) \mid \mathcal{F}_t), \qquad \mathbb{E}Z(0) = \mathbb{E}X(\nu_0) = \sup_{\tau \in \mathcal{T}}\mathbb{E}X(\tau)$$
<p><b>4. The idea of the proof (backward induction).</b> At T it is trivial. At t−1 we split an arbitrary stopping time $\tau \in \mathcal{T}_{t-1}$ into two parts: on the event $\{\tau = t-1\}$ the payoff is $X(t-1) \le Z(t-1)$; on the event $\{\tau \ge t\}$ (which is $\mathcal{F}_{t-1}$-measurable!) τ coincides with the stopping time $\max(\tau, t) \in \mathcal{T}_t$, for which by the induction hypothesis $\mathbb{E}(X(\tau) \mid \mathcal{F}_t) \le Z(t)$, so $\mathbb{E}(X(\tau) \mid \mathcal{F}_{t-1}) \le \mathbb{E}(Z(t) \mid \mathcal{F}_{t-1}) \le Z(t-1)$. So the supremum is at most Z(t−1). Conversely: $\nu_{t-1}$ stops (at t−1) where $X(t-1) \ge \mathbb{E}(Z(t) \mid \mathcal{F}_{t-1})$, elsewhere $\nu_{t-1} = \nu_t$, and on both parts we get exactly Z(t−1). The statement about ordinary expected values is not trivial (the expected value of a supremum is in general not the supremum of the expected values), but here a concrete $\nu_t$ attains the supremum, and the statement follows from this.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. Discrete time and a finite horizon (t = 0, 1, …, T).</b> The Snell envelope can thus be calculated with a finite backward recursion, and every stopping time is bounded. In continuous time the existence of the envelope and the Doob–Meyer decomposition are deeper results, and the optimal exercise boundary becomes the free boundary of a partial differential equation.</p>
<p><b>2. The decision to exercise can be based only on the information known up to t.</b> This is why the exercise time has to be a stopping time. If the holder knew the future, the option would be exercised at the maximum of the path, and no trading strategy could hedge this value.</p>
<p><b>3. A martingale measure exists, and the market is complete (every martingale can be produced with the representation).</b> This holds in the binary market. It is needed so that the martingale part of the Doob–Meyer decomposition can be replicated with a self-financing strategy; the notes remark that the proof uses only the existence of the representation, not that the market is binary.</p>
<p><b>4. There are no dividends or transaction costs, and the interest rate is non-negative.</b> The statement that it is not worth exercising a call option early depends on this. With dividends (or a cost of short selling, which can be regarded as a withdrawal of capital) early exercise can be optimal.</p>
<p><b>5. The exercise payoff is adapted: $f_t = \varphi_t(S(0), \dots, S(t))$.</b> The payoff can depend only on the prices so far, otherwise not even the exercise value would be known at the moment of exercise.</p>
<p><b>6. The hedge has to hold at every time and in every outcome: $V_\pi(t) \ge f_t$.</b> Since the writer does not know when the option will be exercised, the hedging portfolio has to be worth at least the exercise value at any stopping time. For this it is enough that it holds for every t, because for every ω τ(ω) is one of the t's.</p>
</div>
</section>

<section class="sec" id="a-megall">
<h2><span class="num">1</span>Stopping times: what can be decided from the past?</h2>
<p>A random time τ is a <b>stopping time</b> with respect to the filtration $\mathcal{F}_t$ if for every t $\{\tau \le t\} \in \mathcal{F}_t$: at time t, with all the information so far, we can decide whether the stopping has already occurred. In discrete time this is equivalent to $\{\tau = t\} \in \mathcal{F}_t$ for every t. The first condition is the usual requirement in continuous time too; for a right-continuous filtration it is equivalent to the condition $\{\tau \lt t\} \in \mathcal{F}_t$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Stopping time</span>$$\tau = \min\{t : S(t) \ge H\}$$<p>For an adapted process the first time a level, a curve or a closed set is reached is a stopping time (under fairly general conditions): when we reach it, we know it.</p></div>
  <div class="fcard"><span class="flabel">Not a stopping time</span>$$\tau = \max\{t : S(t) \ge H\}, \quad \tau = \arg\max_t S(t)$$<p>The last time it is reached and the time of the maximum are not: to know that “this was the last one” we would have to know the future as well.</p></div>
  <div class="fcard"><span class="flabel">Operations</span>$$\tau \wedge \sigma,\ \ \tau \vee \sigma,\ \ \tau + \sigma,\ \ \tau \equiv t$$<p>The minimum, maximum and sum of stopping times are stopping times; so is a constant time. In the proof we use the stopping time $\max(\tau, t)$.</p></div>
</div>
<p>In the chart below you can choose a rule on a 12-step price path and move the “present” time. The program checks the definition directly: it tries all the possible continuations of the path (at most $2^{12}$ of them) and looks at whether the answer to the question “has the stopping already occurred?” is the same in all of them.</p>
<div class="viz" id="viz-stop"></div>
</section>

<section class="sec" id="a-snell">
<h2><span class="num">2</span>The Snell envelope and the exercise region</h2>
<p>We apply the Snell envelope to the discounted process of the exercise values of the American option, $X(t) = \tilde{f}_t = f_t/B(t)$, under the martingale measure P*. On the binary tree the conditional expectation is the average of the two successors weighted by p*, so the recursion node by node is:</p>
<div class="fcard wide">$$Z(t) = \max\Big\{\underbrace{\tilde{f}_t}_{\text{exercise}},\ \ \underbrace{p^*Z_{\text{up}}(t+1) + q^*Z_{\text{down}}(t+1)}_{\text{holding on}}\Big\}, \qquad Z(T) = \tilde{f}_T$$<p>The same in undiscounted units: the value of the option is the maximum of the intrinsic value and the discounted expected value of holding on, $V(t) = \max\{f_t,\ (p^*V_{\text{up}} + q^*V_{\text{down}})/(1+r)\}$. In the nodes where exercise wins, the envelope “takes its value” from the payoff: this is the <b>exercise region</b>, and the optimal exercise time is the first time the region is reached: $\tau^* = \nu_0 = \min\{s : Z(s) = \tilde{f}_s\}$.</p></div>
<p>For a put the exercise region is a lower region: if the price falls below a critical level, it is worth exercising at once, because we receive the strike K (the money) earlier and it can earn interest; the larger payoff obtainable by further waiting is not worth the loss of interest. The critical level rises as expiry approaches and reaches K at expiry.</p>
<div class="viz" id="viz-region"></div>
</section>

<section class="sec" id="a-ar">
<h2><span class="num">3</span>The fair price and hedging of the American option</h2>
<p>An American option is an $\mathcal{F}_t$-adapted process $f = \{f_t\}_{t=1,\dots,T}$, $f_t = \varphi_t(S(0), \dots, S(t))$, where $\varphi_t$ is the payoff function at time t. If τ is the exercise time, the seller pays $f_\tau$. The strategy π is an <b>American-type $(v, f, T)$-hedge</b> if $V_\pi(0) = v$ and for every t $V_\pi(t) \ge f_t$; it is <b>minimal</b> if $V_\pi(\tau) = f_\tau$ for some stopping time τ. The fair price of the option is $C(f, T)$: the infimum of the initial capitals $v \gt 0$ for which a self-financing American-type $(v, f, T)$-hedge exists.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Lower bound</span>$$v \ \ge\ \sup_{\tau \in \mathcal{T}}\mathbb{E}^*\big[(1+r)^{-\tau}f_\tau\big]$$<p>The discounted value of a self-financing strategy is a martingale, and its expected value is $v/B(0)$ at a stopping time too (finite horizon, bounded τ). By the hedge condition $\tilde{V}(\tau) \ge \tilde{f}_\tau$ for every τ, so also for the expected values; taking the supremum in τ we get the statement.</p></div>
  <div class="fcard"><span class="flabel">Sufficiency lemma for the American option</span>$$v = \sup_{\tau}\mathbb{E}^*\big[(1+r)^{-\tau}f_\tau\big] \Rightarrow \exists\ \text{minimal hedge}$$<p>We replicate the martingale $M(t)$ of the Doob–Meyer decomposition of the Snell envelope $Z(t)$ with the method of the previous chapter: $\tilde{V}_{\pi^*}(t) = M(t)$.</p></div>
  <div class="fcard"><span class="flabel">Rational exercise</span>$$\tau^* = \min\{s : Z(s) = \tilde{f}_s\}, \qquad V_{\pi^*}(\tau^*) = f_{\tau^*}$$<p>The optimal stopping is at the same time a rational exercise time: there the hedging portfolio is worth exactly the payoff, because $A(\tau^*) = 0$.</p></div>
</div>
<p>The notes denote the discount factor by $\alpha = 1/(1+r)$ ($\sup_\tau \mathbb{E}^*(\alpha^\tau f_\tau)$); here we write $(1+r)^{-\tau}$ to avoid confusion with the coefficient α(t) of the martingale representation.</p>
<details class="derive"><summary>Derivation: the proof of the American sufficiency lemma with the Doob–Meyer decomposition</summary>
<p><b>1. The envelope.</b> For $X(t) = \tilde{f}_t$ the Snell envelope $Z(t)$ is a supermartingale, $Z(t) \ge \tilde{f}_t$, and by equation (1.5) $B(0)Z(0) = B(0)\sup_\tau \mathbb{E}^*\tilde{f}_\tau = v$.</p>
<p><b>2. Decomposition.</b> By Doob–Meyer $Z(t) = M(t) - A(t)$, M is a martingale, A is predictable and increasing, $A(0) = 0$. Since $\mathcal{F}_0$ is trivial, $M(0) = Z(0) = v/B(0)$.</p>
<p><b>3. Replication.</b> We apply the martingale representation to M, and with the strategy $\gamma(t) = \alpha(t)B(t)/S(t-1)$, $\beta(t) = \tilde{V}(t-1) - (1+r)\alpha(t)$ of the previous chapter $\tilde{V}_{\pi^*}(t) = M(t)$.</p>
<p><b>4. Hedge.</b> $V_{\pi^*}(t) = M(t)B(t) = [Z(t) + A(t)]B(t) \ge Z(t)B(t) = \sup_{t \le \tau \le T}\mathbb{E}^*\big((1+r)^{t-\tau}f_\tau \mid \mathcal{F}_t\big) \ge f_t$, choosing the stopping time $\tau \equiv t$ in the last step. At t = 0 there is equality because of $A(0) = 0$: $V_{\pi^*}(0) = v$.</p>
<p><b>5. Minimal.</b> On the event $\{\tau^* = t\}$, for every earlier s the envelope takes its value from holding on: $Z(s) = \mathbb{E}^*(Z(s+1) \mid \mathcal{F}_s)$. Inserting the decomposition: $M(s) - A(s) = \mathbb{E}^*(M(s+1) - A(s+1) \mid \mathcal{F}_s) = M(s) - A(s+1)$ (A is predictable), so $A(s+1) = A(s)$, and because of $A(0) = 0$ $A(\tau^*) = 0$. Thus $V_{\pi^*}(\tau^*) = Z(\tau^*)B(\tau^*) = \tilde{f}_{\tau^*}B(\tau^*) = f_{\tau^*}$.</p>
</details>
<h3>What does this look like in a concrete deal?</h3>
<p>A three-step American put: S(0) = 100, K = 100, a = −10%, b = 20%, r = 5%, p* = 0.5. The Snell envelope at the root is 5.06, the same European put is 3.83: the early exercise premium is 1.23. If the price falls to 90 in the first step, the intrinsic value (10) is larger than the value of holding on (9.68), so a rational buyer exercises at once.</p>
<div class="deal" data-deal="amput"></div>
<div class="deal" data-deal="amcf"></div>
<div class="viz" id="viz-dm"></div>
</section>

<section class="sec" id="a-call">
<h2><span class="num">4</span>Why is it not worth exercising a call option early?</h2>
<p>Suppose that $S(t) \gt K$ at t. By exercising now the gain is $S(t) - K$. Instead, we can borrow a share and sell it for S(t) (short). At T we have to give the share back, but we can buy it for this purpose at the price $\min(S(T), K)$: if $S(T) \gt K$, we exercise the option, if not, we buy the share in the market. This is at most K, whose present value at t is at most $(1+r)^{-(T-t)}K$. The gain in value at t is at least</p>
<div class="fcard wide">$$S(t) - (1+r)^{-(T-t)}K \ \gt\ S(t) - K \qquad (r \gt 0,\ t \lt T)$$<p>That is, there is always something better than early exercise. Exercising a call option early is never favourable if there is no withdrawal of capital (dividends, cost of short selling). This is why the price of an American call on a share that pays no dividend equals that of the European one; you can check this in the chart above with the “Call” button: the exercise region is only the column at expiry. For the put the situation is the reverse: there we receive K, and because of the interest it can be advantageous to receive it earlier.</p></div>
</section>

<section class="sec" id="a-doob">
<h2><span class="num">5</span>The Doob–Meyer decomposition in discrete time</h2>
<p>The discrete-time result is due to Joseph L. Doob; Paul-André Meyer generalised it to continuous-time processes. The theorem: let X(t) be a discrete-time, $\mathcal{F}_t$-adapted process, $\mathbb{E}|X(t)| \lt \infty$, $T \lt \infty$. Then $X(t) - X(0) = M(t) + A(t)$, where M is a martingale, A is predictable, $M(0) = A(0) = 0$, and the decomposition is unique.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The construction</span>$$\Delta A(t) = \mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) - X(t-1), \qquad \Delta M(t) = X(t) - \mathbb{E}(X(t) \mid \mathcal{F}_{t-1})$$<p>ΔA is the expected (foreseeable) increment, ΔM the surprise. Their sum is ΔX; ΔA is $\mathcal{F}_{t-1}$-measurable, and the conditional expectation of ΔM is 0.</p></div>
  <div class="fcard"><span class="flabel">Uniqueness</span>$$M - M' = A' - A\ \ \text{martingale and predictable} \Rightarrow \text{constant}$$<p>If Y is a martingale and predictable, then $Y(t-1) = \mathbb{E}(Y(t) \mid \mathcal{F}_{t-1}) = Y(t)$, so it is constant, and its initial value is 0.</p></div>
  <div class="fcard"><span class="flabel">Sub- and supermartingale</span>$$\text{sub: } \Delta A \ge 0, \qquad \text{super: } X = M - A,\ \Delta A \ge 0$$<p>For a submartingale $\mathbb{E}(\Delta X \mid \mathcal{F}_{t-1}) = \Delta A \ge 0$, A is increasing. For a supermartingale A is decreasing; so we prefer to write the form $X = M - A$ with an increasing A.</p></div>
  <div class="fcard"><span class="flabel">Quadratic characteristic</span>$$M^2 = \text{martingale} + \langle M\rangle, \qquad \Delta\langle M\rangle(t) = \mathbb{E}\big((\Delta M(t))^2 \mid \mathcal{F}_{t-1}\big)$$<p>For a square-integrable martingale M, $M^2$ is a submartingale (Jensen's inequality), and the increasing part of its Doob–Meyer decomposition is the quadratic characteristic (predictable quadratic variation). For the Wiener process it will be $\langle w\rangle(t) = t$.</p></div>
</div>
<details class="derive"><summary>Derivation: the formula of the quadratic characteristic</summary>
<p>Let $X = M^2$. By Jensen's inequality $\mathbb{E}(M^2(t) \mid \mathcal{F}_{t-1}) \ge \big(\mathbb{E}(M(t) \mid \mathcal{F}_{t-1})\big)^2 = M^2(t-1)$, so X is a submartingale. The increasing part of the decomposition:</p>
$$\Delta A(t) = \mathbb{E}(M^2(t) - M^2(t-1) \mid \mathcal{F}_{t-1}) = \mathbb{E}(M^2(t) + M^2(t-1) \mid \mathcal{F}_{t-1}) - 2M^2(t-1)$$
<p>Here $2M^2(t-1) = 2M(t-1)\,\mathbb{E}(M(t) \mid \mathcal{F}_{t-1}) = 2\,\mathbb{E}(M(t)M(t-1) \mid \mathcal{F}_{t-1})$ because of the martingale property, so we get a complete square:</p>
$$\Delta A(t) = \mathbb{E}\big((M(t) - M(t-1))^2 \mid \mathcal{F}_{t-1}\big) = \mathbb{E}\big((\Delta M(t))^2 \mid \mathcal{F}_{t-1}\big)$$
<p>Example: for the basic martingale under P* $\mathbb{E}^*((\rho - r)^2) = p^*(b-r)^2 + q^*(a-r)^2 = (b-r)(r-a)$, so $\langle m\rangle(t) = t\,(b-r)(r-a)$: deterministic and growing linearly, as for the Wiener process.</p>
</details>
<p>The chart above (Section 3) shows precisely the decomposition of the Snell envelope on a path: as long as the buyer does not miss the optimal exercise, A = 0 and $Z = M$; if the buyer goes on holding the option in the exercise region, A grows in every such step, and this is how much more the writer's hedging portfolio is worth than the envelope.</p>
</section>

<section class="sec" id="a-folyamat">
<h2><span class="num">6</span>How is an American option exercised in practice?</h2>
<p>Exchange-traded share options (for example those in the United States) are typically American, index options are often European. The life of an exchange-traded American option:</p>
<ol class="steps">
  <li><span class="who">Buyer and writer, t = 0</span><b>Dealing on the exchange.</b> The buyer gives an order to a broker, which meets the opposite order of the writer (seller); the buyer pays the premium. The writer posts margin, having taken on an obligation.</li>
  <li><span class="who">Clearing house</span><b>Central counterparty.</b> The clearing house (for example the OCC in the United States) becomes the contracting partner of both parties: it owes the buyer, and the writer owes it. The buyer therefore does not have to trust the creditworthiness of the particular writer.</li>
  <li><span class="who">Writer, on every trading day</span><b>Hedging and margin.</b> The writer (typically a market-making bank) hedges with the delta given by its model, and in the daily settlement its margin is adjusted to the market value of the option.</li>
  <li><span class="who">Buyer, at τ</span><b>Decision and notice of exercise.</b> Before the daily deadline the buyer notifies the broker of the exercise (exercise notice). This decision can be based only on the information known so far: τ is a stopping time.</li>
  <li><span class="who">Clearing house</span><b>Assignment.</b> The clearing house assigns the exercise at random (or by a rule fixed in advance) to a member holding a short position, and the member to one of its clients: this will be the writer who has to deliver.</li>
  <li><span class="who">Buyer and writer, after τ</span><b>Delivery.</b> With physical delivery, for a put the buyer hands over the share and receives K; for a call the buyer pays K and receives the share. The share transaction is settled in the usual settlement cycle (a few business days, T+1 in the USA). With cash settlement only the intrinsic value is paid.</li>
  <li><span class="who">Clearing house, at expiry</span><b>Automatic exercise.</b> If the buyer has not exercised by expiry, options that are in the money at expiry (by a minimum amount) are typically exercised automatically.</li>
</ol>
</section>

<section class="sec" id="a-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The price of the American option is the price of the European option plus the largest intrinsic value.</b><p class="ok">✓ The price is the supremum over the stopping times, $\sup_\tau \mathbb{E}^*[(1+r)^{-\tau}f_\tau]$, which we calculate by backward recursion (Snell envelope). Exercising at the maximum of the path is not a stopping time.</p></div>
  <div class="bad"><b>✗ If the intrinsic value is positive, it is worth exercising.</b><p class="ok">✓ Only if it is larger than the discounted expected value of holding on. For a put only below the critical level, for a call (without dividends) never before expiry.</p></div>
  <div class="bad"><b>✗ The American call is more expensive than the European one.</b><p class="ok">✓ On a share that pays no dividend (and with r ≥ 0) they are equal, because early exercise is never optimal. With dividends the American call can be more expensive.</p></div>
  <div class="bad"><b>✗ The Snell envelope is a martingale.</b><p class="ok">✓ It is a supermartingale: where exercise is strictly better, $Z(t) \gt \mathbb{E}^*(Z(t+1) \mid \mathcal{F}_t)$. This is why the Doob–Meyer decomposition is needed for the hedge.</p></div>
  <div class="bad"><b>✗ In the Doob–Meyer decomposition A can be any adapted process.</b><p class="ok">✓ A is <b>predictable</b>; uniqueness depends on this. With an adapted A the decomposition would not be unique (for example A = X − X(0), M = 0).</p></div>
  <div class="bad"><b>✗ Every τ that is well defined on a path is a stopping time.</b><p class="ok">✓ It is also needed that $\{\tau \le t\}$ can be decided from the information known up to t. The last time a level is reached and the time of the maximum are not like this.</p></div>
</div>
</section>

<section class="sec" id="a-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>Define the stopping time! Are these stopping times: (a) the first time when S ≥ 120; (b) the last time when S ≥ 120; (c) τ ≡ 5?</summary>
<div class="ans">τ is a stopping time if $\{\tau \le t\} \in \mathcal{F}_t$ for every t. (a) yes (first time reached), (b) no (we would have to know the future as well), (c) yes (deterministic).</div></details>
<details><summary>Write down the recursion of the Snell envelope, and list its properties!</summary>
<div class="ans">$Z(T) = X(T)$, $Z(t) = \max\{X(t), \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)\}$. It is adapted, a supermartingale, majorises X, and is the smallest of such processes. $Z(t) = \sup_{\tau \in \mathcal{T}_t}\mathbb{E}(X(\tau) \mid \mathcal{F}_t) = \mathbb{E}(X(\nu_t) \mid \mathcal{F}_t)$, $\nu_t = \min\{s \ge t : X(s) = Z(s)\}$.</div></details>
<details><summary>Calculate the price of the American put: S(0) = 100, K = 100, a = −10%, b = 20%, r = 5%, T = 2!</summary>
<div class="ans">$p^* = 0.5$. T = 2: S = 144, 108, 81; payoff 0, 0, 19. t = 1, S = 120: $\max(0, 0) = 0$. S = 90: intrinsic value 10, holding on $(0.5\cdot 0 + 0.5\cdot 19)/1.05 = 9.05$, so exercise: 10. Root: $\max(0, (0.5\cdot 0 + 0.5\cdot 10)/1.05) = 4.76$. The European put: $0.25\cdot 19/1.05^2 = 4.31$; the early exercise premium is 0.45.</div></details>
<details><summary>Why is it not worth exercising early an American call on a share that pays no dividend?</summary>
<div class="ans">Instead of exercising we can short the share: we receive S(t), and at T we buy it back for at most K (with the option or in the market), whose value at t is $(1+r)^{-(T-t)}K \lt K$. The gain is thus at least $S(t) - (1+r)^{-(T-t)}K \gt S(t) - K$.</div></details>
<details><summary>State the Doob–Meyer decomposition, and give the construction!</summary>
<div class="ans">For an integrable adapted X $X(t) - X(0) = M(t) + A(t)$, M is a martingale, A is predictable, $M(0) = A(0) = 0$, and it is unique. $\Delta A(t) = \mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) - X(t-1)$, $\Delta M(t) = X(t) - \mathbb{E}(X(t) \mid \mathcal{F}_{t-1})$.</div></details>
<details><summary>How does the writer hedge the American option, and what happens if the buyer does not exercise at the rational time?</summary>
<div class="ans">The writer replicates the martingale M of the decomposition $Z = M - A$ of the Snell envelope: $\tilde{V} = M$. Since $V = (Z + A)B \ge ZB \ge f$, the writer can pay at any time. Until the rational exercise A = 0, so there $V = f$. If the buyer goes on waiting in the exercise region, A grows, and the writer's portfolio is worth more than the envelope: the difference can be taken out (consumed).</div></details>
<details><summary>What is the quadratic characteristic, and what is it for the basic martingale under P*?</summary>
<div class="ans">For a square-integrable martingale M it is the increasing, predictable part of the Doob–Meyer decomposition of $M^2$: $\Delta\langle M\rangle(t) = \mathbb{E}((\Delta M(t))^2 \mid \mathcal{F}_{t-1})$. For the basic martingale $\langle m\rangle(t) = t\,(b-r)(r-a)$.</div></details>
</div>
</section>
`;

  // ---------- 1. Megállási idő? ----------
  function vizStop(root) {
    const f = frame(root, 'Is it a stopping time? Checking the definition on all possible continuations', 'The path is known up to the “present” time t (solid line), after that comes the future (faint dashed line). A random time τ is a stopping time if at every t it can be decided whether τ ≤ t holds, however the path continues. S(0) = 100, every step is ×1.1 or ×0.9.');
    let rule = 0, seed = 7;
    const RULES = ['First time that S ≥ H', 'End of the first two consecutive falls', 'Fixed time: τ ≡ 6', 'The time of the maximum', 'Last time that S ≥ H'];
    modeButtons(f, RULES, i => { rule = i; upd(); });
    const sT = slider(f.ctr, { label: 'The present time t', min: 0, max: 12, step: 1, value: 4, format: n0 }, upd);
    const sH = slider(f.ctr, { label: 'Level H', min: 100, max: 140, step: 1, value: 115, format: n0 }, upd);
    actionButton(f, 'New random path', () => { seed++; upd(); });
    const T = 12, U = 1.1, D = 0.9;
    const pricesOf = moves => { const P = [100]; moves.forEach((m, k) => P.push(P[k] * (m ? U : D))); return P; };
    function tauOf(P, H) {
      if (rule === 0) { for (let t = 0; t <= T; t++) if (P[t] >= H - 1e-9) return t; return T; }
      if (rule === 1) { for (let t = 2; t <= T; t++) if (P[t] < P[t - 1] && P[t - 1] < P[t - 2]) return t; return T; }
      if (rule === 2) return 6;
      if (rule === 3) { let k = 0; for (let t = 1; t <= T; t++) if (P[t] > P[k] + 1e-9) k = t; return k; }
      let k = 0; for (let t = 0; t <= T; t++) if (P[t] >= H - 1e-9) k = t; return k;
    }
    function upd() {
      const g = rng(seed * 2654435761 % 4294967296), moves = Array.from({ length: T }, () => (g() < 0.5 ? 1 : 0)), P = pricesOf(moves), H = sH.value, t = sT.value;
      const tau = tauOf(P, H);
      // a definíció: minden folytatásra ugyanaz-e {τ ≤ t}?
      const decide = tt => { const n = T - tt; let yes = 0, no = 0; for (let c = 0; c < (1 << n); c++) { const mv = moves.slice(0, tt); for (let k = 0; k < n; k++) mv.push((c >> k) & 1); const tt2 = tauOf(pricesOf(mv), H); if (tt2 <= tt) yes++; else no++; } return { yes, no, n: 1 << n }; };
      const d = decide(t), all = Array.from({ length: T + 1 }, (_, k) => decide(k)), bad = all.map((q, k) => (q.yes && q.no ? k : -1)).filter(k => k >= 0);
      const known = P.slice(0, t + 1).map((v, k) => [k, v]), fut = P.slice(t).map((v, k) => [k + t, v]);
      const lo = niceDn(Math.min(...P, H) - 5, 10), hi = niceUp(Math.max(...P, H) + 5, 10);
      const ser = [{ type: 'line', data: fut, color: fade(MUTED, 70), width: 1.6, dash: '4 4', hover: false }, { type: 'line', data: known, color: C1, width: 2.6 }, { type: 'points', data: known, color: C1, r: 4 }, { type: 'vline', value: t, color: C4, dash: '3 4' }];
      if (rule === 0 || rule === 4) ser.splice(0, 0, { type: 'hline', value: H, color: C2, dash: '6 4' });
      ser.push({ type: 'points', data: [[tau, P[tau]]], color: C2, r: 8 });
      const leg = [{ label: 'known past', color: C1 }, { label: 'future (still unknown now)', color: MUTED }, { label: 'τ (on the whole path)', color: C2, point: true }, { label: 'present: t', color: C4 }];
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [0, T], label: 'Time', ticks: 7, format: n0 }, y: { domain: [lo, hi], label: 'Price S', format: n0 }, legend: leg, series: ser, tooltip: p => `t = ${n0(p[0])}: S = ${n2(p[1])}` });
      const verdict = d.yes && d.no ? '<b>cannot be decided</b> (depends on the future)' : d.yes ? '<b>true</b>, and this is certain' : '<b>false</b>, and this is certain';
      f.out.innerHTML = `<span>τ on this path: <b>${tau}</b></span><span>{τ ≤ ${t}}: ${verdict}</span><span>${bad.length ? `Cannot be decided on this path: t = ${bad.join(', ')}` : 'Can be decided at every t on this path'}</span>`;
      const meaning = ['τ is the first time when the price reaches or exceeds H (if never, then τ = T). The question τ ≤ t depends only on the prices so far: have we reached H yet?', 'τ is the first time when the price has fallen in two consecutive steps (if never, τ = T). The path so far is enough for the question τ ≤ t.', 'τ ≡ 6 is not random: τ ≤ t is true exactly when t ≥ 6, and we always know this.', 'τ is the (first) time of the maximum of the path. To know whether the maximum is already over, we would have to know that the price will not go higher later either.', 'τ is the last time when the price is at least H (if never, τ = 0). To know whether this has already happened, we would have to know that the price will not return above H later.'][rule];
      explain(f.calc, null, [
        [meaning, null],
        [`At the present time t = ${t} the first ${t} steps of the path are known, and the remaining ${T - t} steps can continue in \\(2^{${T - t}} = ${d.n}\\) ways. For each continuation we calculate τ:`, String.raw`\#\{\tau \le ${t}\} = ${d.yes}, \qquad \#\{\tau \gt ${t}\} = ${d.no}`],
        [d.yes && d.no ? `Both cases occur, so the event \\(\\{\\tau \\le ${t}\\}\\) is not \\(\\mathcal{F}_{${t}}\\)-measurable: τ is <b>not a stopping time</b>.` : `The answer is the same in every continuation, so at this time the event \\(\\{\\tau \\le ${t}\\}\\) can be decided. For a stopping time this has to hold for every t and on every path.`, null],
        [rule <= 2 ? 'With this rule it can be decided on any path and at any t: it is a stopping time, so it can also be an exercise rule.' : 'Try several paths and several values of t: there will be some where the answer depends on the future. This rule is not a stopping time: such an exercise strategy cannot be carried out in practice. You can also observe that if the price is already too far away (for example it can no longer reach H in the remaining steps), the question can become decidable by chance; the definition, however, requires this for every t and every path.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Lehívási tartomány ----------
  function vizRegion(root) {
    const f = frame(root, 'The exercise region on the binomial tree (Snell envelope under P*)', 'Every point is a node (time, share price). Pink: here exercise is better (the envelope takes its value from the payoff); blue: here it is worth holding on; grey: the payoff is zero. The yellow line is the critical price (the highest exercise node at the given time): for a put it is worth exercising below it. “Random path” draws a price path under P* and marks the optimal exercise time. S(0) = 100.');
    let put = true, seed = 3, showPath = false;
    modeButtons(f, ['American put', 'American call'], i => { put = i === 0; upd(); });
    const sK = slider(f.ctr, { label: 'Strike K', min: 80, max: 120, step: 1, value: 100, format: n0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r (per step)', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.2, max: -0.03, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.07, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const sN = slider(f.ctr, { label: 'Number of steps T', min: 2, max: 14, step: 1, value: 10, format: n0 }, upd);
    actionButton(f, 'Random path (P*)', () => { showPath = true; seed++; upd(); });
    function upd() {
      const K = sK.value, r = sR.value, a = sA.value, b = sB.value, T = sN.value, s = snell(a, b, r, K, T, put);
      const exP = [], coP = [], zeroP = [], edges = [], crit = [];
      for (let t = 0; t <= T; t++) {
        let cr = null;
        for (let j = 0; j <= t; j++) {
          const S = s.S(t, j), pt = [t, S];
          if (s.pay(t, j) <= 0) zeroP.push(pt); else if (s.ex[t][j]) { exP.push(pt); if (put) cr = cr === null ? S : Math.max(cr, S); else cr = cr === null ? S : Math.min(cr, S); } else coP.push(pt);
          if (t < T) { edges.push({ type: 'segment', from: pt, to: [t + 1, s.S(t + 1, j + 1)], color: fade(MUTED, 35), width: 1 }, { type: 'segment', from: pt, to: [t + 1, s.S(t + 1, j)], color: fade(MUTED, 35), width: 1 }); }
        }
        if (cr !== null && t < T) crit.push([t, cr]);
      }
      const am = s.Z[0][0], eu = s.E[0][0];
      const ser = edges.concat([{ type: 'line', data: crit, color: C4, width: 2.2, hover: false }, { type: 'points', data: zeroP, color: MUTED, r: 4 }, { type: 'points', data: coP, color: C1, r: 5 }, { type: 'points', data: exP, color: C2, r: 5 }]);
      let pathTxt = '';
      if (showPath) {
        // P* szerinti pálya; az optimális megállítás a lehívási tartomány első elérése (vagy T)
        const g = rng(seed * 97 + 11), J = [0], pts = [[0, 100]];
        for (let t = 0; t < T; t++) { J.push(J[t] + (g() < s.ps ? 1 : 0)); pts.push([t + 1, s.S(t + 1, J[t + 1])]); }
        let tau = T; for (let t = 0; t < T; t++) if (s.ex[t][J[t]]) { tau = t; break; }
        const jT = J[tau];
        ser.push({ type: 'line', data: pts, color: C3, width: 2.4, hover: false }, { type: 'points', data: [[tau, s.S(tau, jT)]], color: C3, r: 8 });
        pathTxt = `<span>On the path τ* = <b>${tau}</b>, S(τ*) = <b>${n2(s.S(tau, jT))}</b>, payoff <b>${n2(s.pay(tau, jT))}</b></span>`;
      }
      const Smax = 100 * Math.pow(1 + b, T), Smin = 100 * Math.pow(1 + a, T);
      draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [-0.3, T + 0.3], label: 'Time t', ticks: Math.min(T + 1, 8), format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [niceDn(Smin - 5, 10), niceUp(Smax + 5, 10)], label: 'Share price S', format: n0 },
        legend: [{ label: 'exercise optimal', color: C2, point: true }, { label: 'holding on', color: C1, point: true }, { label: 'payoff 0', color: MUTED, point: true }, { label: 'critical price', color: C4 }].concat(showPath ? [{ label: 'path under P*, τ*', color: C3 }] : []),
        series: ser, tooltip: p => { const t = Math.round(p[0]); let j = -1; for (let q = 0; q <= t; q++) if (Math.abs(s.S(t, q) - p[1]) < 1e-6) j = q; return j < 0 ? '' : `t = ${t}, S = ${n2(p[1])}: value ${n3(s.Z[t][j] * Math.pow(s.R, t))}, intrinsic ${n2(s.pay(t, j))}`; } });
      f.out.innerHTML = `<span>p* = <b>${n4(s.ps)}</b></span><span>American: <b>${n3(am)}</b></span><span>European: <b>${n3(eu)}</b></span><span>Early exercise premium: <b>${n3(am - eu)}</b></span>${pathTxt}`;
      // egy szemléltető csomópont: a legmagasabb lehívási csomópont a legkorábbi olyan oszlopban, ahol van; különben egy továbbtartási csomópont
      let node = null; for (let t = 0; t < T && !node; t++) for (let j = t; j >= 0; j--) if (s.ex[t][j]) { node = [t, j]; break; }
      if (!node) { const t = Math.max(0, T - 1); let jb = 0, best = -1; for (let j = 0; j <= t; j++) if (s.pay(t, j) > best) { best = s.pay(t, j); jb = j; } node = [t, jb]; }
      const [tn, jn] = node, Vu = s.Z[tn + 1][jn + 1] * Math.pow(s.R, tn + 1), Vd = s.Z[tn + 1][jn] * Math.pow(s.R, tn + 1), cont = s.cont[tn][jn] * Math.pow(s.R, tn), intr = s.pay(tn, jn);
      explain(f.calc, null, [
        ['The martingale measure, and in the column at expiry the value is the payoff:', String.raw`p^* = \frac{${F(r, 3)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(s.ps, 4)}, \qquad V(T) = ${put ? '(K - S(T))^{+}' : '(S(T) - K)^{+}'}`],
        [`Backwards in every node the maximum of the intrinsic value and of holding on. For example at time t = ${tn} with S = ${n2(s.S(tn, jn))} (the values of the two successors are ${n3(Vu)} and ${n3(Vd)}):`, String.raw`\text{intrinsic: } ${F(intr, 3)}, \qquad \text{holding on: } \frac{${F(s.ps, 4)}\cdot ${F(Vu, 3)} + ${F(1 - s.ps, 4)}\cdot ${F(Vd, 3)}}{${F(s.R, 3)}} = ${F(cont, 3)} \ \Rightarrow\ ${intr >= cont - 1e-12 && intr > 0 ? '\\text{exercise}' : '\\text{holding on}'}`],
        ['The value obtained at the root is the fair price of the American option; the European one is the same recursion without the maximum (always holding on). The difference is the early exercise premium:', String.raw`C_{\text{am}} = ${F(am, 3)}, \qquad C_{\text{eu}} = ${F(eu, 3)}, \qquad C_{\text{am}} - C_{\text{eu}} = ${F(am - eu, 3)} \ge 0`],
        [put ? 'For the put the exercise region consists of the lower nodes: if the price has fallen low enough, it is worth receiving K now and earning interest on it. The critical price rises as expiry approaches; on the grid it zigzags, because with an even and an odd number of steps there are nodes at different price levels (with many steps, on a fine grid, it becomes a smoothly rising curve). Increase r: the region grows (receiving the money earlier is worth more); with r = 0 it disappears, and the price of the American put equals that of the European one.' : 'For the call (without dividends, r ≥ 0) exercise is not optimal in a single node before expiry: the pink (exercise) points are only in the column at expiry, and the American price equals the European one.', null],
        ['The “Random path” button shows the optimal stopping on a path generated under P*: τ* is the first time the exercise region is reached (if it is not reached, the expiry). This is a stopping time, because it depends only on the prices so far.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Doob–Meyer a Snell-burkolóra egy pályán ----------
  function vizDM(root) {
    const f = frame(root, 'The Doob–Meyer decomposition of the Snell envelope on a path: Z = M − A', 'American put, every quantity is discounted (in units of the bond, B(0) = 1). Z is the envelope (the value of the option), f̃ the discounted intrinsic value, M the replicated martingale (the discounted value of the writer\'s hedging portfolio), A the increasing part. The path can be followed to the end even if the buyer does not exercise at τ*.');
    let preset = 0, seed = 5;
    modeButtons(f, ['Down, down, down, …', 'Down, up, down, up, …', 'Up, down, down, down, …', 'Random path (P*)'], i => { preset = i; if (i === 3) seed++; upd(); });
    const sK = slider(f.ctr, { label: 'Strike K', min: 80, max: 120, step: 1, value: 100, format: n0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0.005, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.2, max: -0.03, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.09, max: 0.25, step: 0.01, value: 0.2, format: p0 }, upd);
    const T = 6;
    function upd() {
      const K = sK.value, r = sR.value, a = sA.value, b = sB.value, s = snell(a, b, r, K, T, true);
      let moves;
      if (preset === 0) moves = Array(T).fill(0); else if (preset === 1) moves = Array.from({ length: T }, (_, k) => k % 2); else if (preset === 2) moves = [1, 0, 0, 0, 0, 0];
      else { const g = rng(seed * 131 + 7); moves = Array.from({ length: T }, () => (g() < s.ps ? 1 : 0)); }
      const J = [0]; moves.forEach((m, k) => J.push(J[k] + m));
      const Z = [], ft = [], A = [0], M = [];
      for (let t = 0; t <= T; t++) { Z.push(s.Z[t][J[t]]); ft.push(s.ft(t, J[t])); }
      for (let t = 1; t <= T; t++) A.push(A[t - 1] + (s.Z[t - 1][J[t - 1]] - s.cont[t - 1][J[t - 1]]));
      for (let t = 0; t <= T; t++) M.push(Z[t] + A[t]);
      let tau = T; for (let t = 0; t <= T; t++) if (s.ex[t][J[t]]) { tau = t; break; }
      const all = Z.concat(ft, M, A), hi = Math.max(...all), step = hi > 20 ? 5 : hi > 8 ? 2 : 1;
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [0, T], label: 'Time t', ticks: T + 1, format: n0 }, y: { domain: [0, niceUp(hi * 1.08 + 0.01, step)], label: 'Discounted value', format: n0 },
        legend: [{ label: 'Z: Snell envelope', color: C1 }, { label: 'f̃: intrinsic value', color: C2 }, { label: 'M: martingale part', color: C3 }, { label: 'A: increasing part', color: C4 }, { label: 'τ*', color: MUTED }],
        series: [{ type: 'vline', value: tau, color: MUTED, dash: '3 4' }, { type: 'line', data: ft.map((v, t) => [t, v]), color: C2, width: 2, dash: '6 4' }, { type: 'line', data: A.map((v, t) => [t, v]), color: C4, width: 2.2 },
          { type: 'line', data: M.map((v, t) => [t, v]), color: C3, width: 2.4 }, { type: 'line', data: Z.map((v, t) => [t, v]), color: C1, width: 2.8 }, { type: 'points', data: Z.map((v, t) => [t, v]), color: C1, r: 4 }],
        tooltip: p => `t = ${n0(p[0])}: ${n3(p[1])}` });
      const P = J.map((j, t) => s.S(t, j));
      f.out.innerHTML = `<span>Path: <b>${P.map(n1).join(' → ')}</b></span><span>τ* = <b>${tau}</b></span><span>A(T) = <b>${n3(A[T])}</b></span>`;
      const tA = Math.min(tau, T - 1), jA = J[tA], dA = s.Z[tA][jA] - s.cont[tA][jA], Bt = Math.pow(s.R, tau);
      const firstUp = A.findIndex(v => v > 1e-12);
      explain(f.calc, null, [
        ['The Snell envelope backwards (in discounted units), and the step of the increasing part of the Doob–Meyer decomposition:', String.raw`Z(t) = \max\{\tilde{f}_t,\ \mathbb{E}^*(Z(t+1) \mid \mathcal{F}_t)\}, \qquad \Delta A(t+1) = Z(t) - \mathbb{E}^*(Z(t+1) \mid \mathcal{F}_t) \ge 0`],
        [`The path ${tau < T ? `it first reaches the exercise region at time t = ${tau}` : 'it does not reach the exercise region before expiry'}: τ* = ${tau}. Until then holding on was better in every node, so there ΔA = 0, hence A(τ*) = 0 and M(τ*) = Z(τ*) = f̃(τ*):`, String.raw`Z(${tau}) = ${F(Z[tau], 4)}, \quad \tilde{f}_{${tau}} = ${F(ft[tau], 4)}, \quad A(${tau}) = ${F(A[tau], 4)}, \quad V(${tau}) = M(${tau})B(${tau}) = ${F(M[tau] * Bt, 3)} = f_{${tau}}`],
        [tau < T ? `If the buyer does not exercise at τ*, in the next step A grows by the amount by which exercise was better than holding on (t = ${tA}, S = ${n2(s.S(tA, jA))}):` : 'On this path A stays 0 throughout: the buyer exercises at expiry (or the payoff is 0), and the hedging portfolio follows the envelope exactly.', tau < T ? String.raw`\Delta A(${tA + 1}) = Z(${tA}) - \mathbb{E}^*(Z(${tA + 1}) \mid \mathcal{F}_{${tA}}) = ${F(s.Z[tA][jA], 4)} - ${F(s.cont[tA][jA], 4)} = ${F(dA, 4)}` : null],
        [`The writer replicates the martingale M, so the portfolio at every time is \\(V = MB = (Z + A)B \\ge ZB \\ge f\\): the writer can pay at any time. ${firstUp > 0 ? `From time t = ${firstUp} A is positive: this much (in discounted units) the writer can take out of the portfolio and still remain hedged.` : ''}`, String.raw`M(T) = Z(T) + A(T) = ${F(Z[T], 4)} + ${F(A[T], 4)} = ${F(M[T], 4)}`],
        ['Try the “Down, down, down” path: here τ* occurs early, and if the buyer waits all the same, A grows in every step. On the “Up, down, down” path the exercise region comes later.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pfm/amerikai'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        tau: ['τ', 'Stopping time (exercise time): {τ ≤ t} ∈ 𝓕_t for every t.'], taus: ['τ*', 'Optimal (rational) exercise time: the first time the exercise region is reached, min{s : Z(s) = f̃_s}.'],
        nu: ['ν_t', 'The first time not earlier than t when X(s) = Z(s); optimal stopping from t.'], Tset: ['𝒯, 𝒯_t', 'The set of stopping times in [0, T], and of those not earlier than t.'],
        Z: ['Z(t)', 'Snell envelope: the smallest supermartingale majorising X; the (discounted) value of the American option.'], X: ['X(t)', 'The adapted process that we stop (here the discounted exercise value).'],
        M: ['M(t)', 'The martingale part of the Doob–Meyer decomposition; for an American option the replicated discounted value.'], A: ['A(t)', 'The predictable part of the Doob–Meyer decomposition (increasing for a supermartingale), A(0) = 0.'],
        ft: ['f_t, f_τ', 'The exercise value of the American option at t (at τ): φ_t(S(0), …, S(t)).'], ftt: ['f̃_t', 'Discounted exercise value: f_t/B(t).'], phi: ['φ_t', 'The payoff function at t (Borel measurable, with t + 1 variables).'],
        C: ['C(f, T)', 'The fair price of the American option: the smallest initial capital with which an American-type hedge exists.'], V: ['V(t), V_π(t)', 'The value of the (hedging) portfolio at t.'], Vt: ['Ṽ(t)', 'Discounted value process: V(t)/B(t).'],
        B: ['B(t)', 'The price of the bond: (1 + r)ᵗB(0).'], S: ['S(t)', 'The price of the share at t.'], K: ['K', 'Strike.'], H: ['H', 'A price level (in the examples of the first/last time it is reached).'], r: ['r', 'Interest rate per period.'],
        ps: ['p*', 'The probability of an up step under the martingale measure: (r − a)/(b − a).'], qs: ['q*', '1 − p*.'], Es: ['𝔼*', 'Expected value under the martingale measure P*.'], E: ['𝔼', 'Expected value.'],
        Ft: ['𝓕_t', 'The information known up to t (σ-algebra).'], QM: ['⟨M⟩(t)', 'Quadratic characteristic: the increasing part of the Doob–Meyer decomposition of M²; Δ⟨M⟩ = 𝔼((ΔM)² | 𝓕_{t−1}).'],
        al: ['α(t)', 'The coefficient of the martingale representation (previous chapter); γ(t) = α(t)B(t)/S(t − 1).'], gm: ['γ(t)', 'The number of shares held in period t.'], bt: ['β(t)', 'The number of bonds held in period t.'],
        m: ['m(t)', 'Basic martingale: Σ(ρ(s) − r).'], w: ['w', 'Wiener process.'], D: ['Δ', 'Differencia: ΔX(t) = X(t) − X(t − 1).'], Cam: ['C_am, C_eu', 'The price of the American and of the European option.'],
      },
      symbols: [
        [String.raw`\\tau\^\*|\\tau\^\{\*\}`, 'taus'], [String.raw`\\tau(?![A-Za-z])`, 'tau'], [String.raw`\\nu_(?:t|0|\{t-1\})|\\nu(?![A-Za-z])`, 'nu'], [String.raw`\\mathcal\{T\}(?:_t|_\{t-1\})?`, 'Tset'],
        [String.raw`(?<![A-Za-z\\{_])Z(?:_\{\\text\{(?:up|down)\}\})?\((?:t(?:\s*[+-]\s*1)?|s(?:\s*\+\s*1)?|\d|T|\\tau\^\*|\\tau)\)`, 'Z'], [String.raw`(?<![A-Za-z\\{_])X\((?:t(?:\s*[+-]\s*1)?|s|\d|T|\\tau|\\nu_t|\\nu_0|\\nu_\{t-1\})\)`, 'X'],
        [String.raw`(?<![A-Za-z\\{_])M(?:'|\^2)?\((?:t(?:\s*[+-]\s*1)?|s(?:\s*\+\s*1)?|\d|T|\\tau\^\*)\)`, 'M'], [String.raw`(?<![A-Za-z\\{_])A(?:')?\((?:t(?:\s*[+-]\s*1)?|s(?:\s*\+\s*1)?|\d|T|\\tau\^\*)\)`, 'A'],
        [String.raw`\\tilde\{f\}_(?:t|s|T|\\tau(?:\^\*)?|\{\\tau(?:\^\*)?\})`, 'ftt'], [String.raw`\\tilde\{V\}(?:_\{\\pi\^\*\})?(?:\((?:t(?:\s*-\s*1)?|\\tau)\))?`, 'Vt'], [String.raw`f_(?:t|\\tau(?:\^\*)?|\{\\tau(?:\^\*)?\})`, 'ft'],
        [String.raw`\\varphi_(?:t|\\tau)`, 'phi'], [String.raw`C\(f,\s*T\)`, 'C'], [String.raw`C_\{\\text\{(?:am|eu)\}\}`, 'Cam'], [String.raw`V_(?:\\pi|\{\\pi\^\*\})(?:\((?:t|0|\\tau(?:\^\*)?)\))?|(?<![A-Za-z\\{_])V\((?:t|T|\d)\)`, 'V'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:t|0|T|\\tau\^\*)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])S\((?:t(?:\s*-\s*1)?|0|T|\\tau)\)`, 'S'], [String.raw`p\^\*`, 'ps'], [String.raw`q\^\*`, 'qs'],
        [String.raw`\\mathbb\{E\}\^\*`, 'Es'], [String.raw`\\mathbb\{E\}(?!\^)`, 'E'], [String.raw`\\mathcal\{F\}_(?:\{t-1\}|\{t-2\}|t|0|s|T|\{\d+\})`, 'HUF'], [String.raw`\\langle M\\rangle(?:\(t\))?|\\langle m\\rangle(?:\(t\))?|\\langle w\\rangle(?:\(t\))?`, 'QM'],
        [String.raw`\\alpha\((?:t|s)\)|\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\gamma\(t\)`, 'gm'], [String.raw`\\beta\(t\)`, 'bt'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])H(?![A-Za-z_])`, 'H'],
      ],
      terms: [
        ['stopping time', 'Stopping time', 'A random time of which it can be decided from the information known up to t whether it has occurred: {τ ≤ t} ∈ 𝓕_t.'],
        ['snell envelope', 'Snell envelope', 'The smallest majorising supermartingale: Z(t) = max{X(t), 𝔼(Z(t + 1) | 𝓕_t)}.'],
        ['doob–meyer', 'Doob–Meyer decomposition', 'X = X(0) + M + A uniquely, M is a martingale, A is predictable.'],
        ['supermartingale', 'Supermartingale', 'A process that decreases in expectation: 𝔼(Z(t + 1) | 𝓕_t) ≤ Z(t).'], ['submartingale', 'Submartingale', 'A process that increases in expectation.'],
        ['exercise region', 'Exercise region', 'The nodes where the intrinsic value is at least the value of holding on, and positive.'],
        ['intrinsic value', 'Intrinsic value', 'The amount received by immediate exercise, f_t.'], ['continuation value', 'Continuation value', 'The value of the option if we do not exercise it now: 𝔼*(Z(t + 1) | 𝓕_t) (discounted).'],
        ['holding on', 'Holding on', 'Keeping the option without exercising it; its value is the discounted expected next value.'],
        ['rational exercise', 'Rational exercise time', 'A stopping time at which the value of the minimal hedging portfolio is exactly the payoff.'],
        ['early exercise premium', 'Early exercise premium', 'The difference between the prices of the American and the European option (≥ 0).'],
        ['quadratic characteristic', 'Quadratic characteristic', 'The increasing part of the Doob–Meyer decomposition of M², ⟨M⟩.'],
        ['bermudan', 'Bermudan option', 'An option that can be exercised at times fixed in advance.'], ['majoris', 'Majorant', 'Z majorises X if Z(t) ≥ X(t) for every t.'],
        ['critical price', 'Critical price', 'The price level below which (for a put) immediate exercise is optimal.'], ['clearing house', 'Clearing house', 'Central counterparty: it is the partner of both parties and guarantees performance.'],
        ['martingale measure', 'Martingale measure', 'The measure P* under which discounted prices are martingales.'], ['predictable', 'Predictable process', '𝓕_{t−1}-measurable for every t.'], ['adapted', 'Adapted process', '𝓕_t-measurable for every t.'],
        ['self-financing', 'Self-financing strategy', 'The value of the portfolio does not change when it is rearranged.'], ['fair price', 'Fair price', 'The smallest initial capital with which the claim can be hedged.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizStop(c.querySelector('#viz-stop')); vizRegion(c.querySelector('#viz-region')); vizDM(c.querySelector('#viz-dm'));
      wireJumps(c);
    },
  };
})();
