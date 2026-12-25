/* English version of js/topics/pfm-alaptetel.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));
  const sg = (v, d = 2) => (v < 0 ? `- ${F(-v, d)}` : `+ ${F(v, d)}`);

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    arb: { w: 900, h: 300, aria: 'Arbitrage with an overpriced option',
      nodes: { V: party(125, 70, 'Buyer of the option', 'the market, pays 11', 'mkt', 200), E: party(450, 70, 'Arbitrageur', 'sells and replicates it', 'me', 220), K: party(785, 70, 'Bank', 'loan, r = 5%', 'bank', 180), R: party(450, 235, 'Stock market', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'V', to: 'E', label: 'option price 11.00', color: 'c3', lane: -1 }, { from: 'E', to: 'V', label: 'T-ben (S(1) − 100)⁺', color: 'c2', lane: -1 },
        { from: 'K', to: 'E', label: 'loan 57.14', color: 'c1', lane: -1 }, { from: 'E', to: 'K', label: 'T-ben 60.00', color: 'c4', lane: -1 },
        { from: 'E', to: 'R', label: '0.667 shares: 66.67', color: 'c4' }],
      caption: 'A one-period binary market (a = −10%, b = 20%, r = 5%). The fair price of the call option is 9.52, but someone pays 11 for it. The arbitrageur sells it and builds the replicating portfolio (0.667 shares, a loan of 57.14) from 9.52: 1.48 is left over at once, and at T the portfolio gives exactly the payoff in both states. The arbitrageur has won without initial capital and without risk: arbitrage. This mechanism forces prices to their value under the martingale measure.' },
    arbcf: { type: 'cf', n: 1, w: 760, rowH: 120, left: 230, right: 120, ticks: ['0', '1 (after an up step)'],
      rows: [{ name: 'Option (sold)', sub: 'price (+), payoff (−)', flows: [{ t: 0, v: 11, text: '+11.00' }, { t: 1, v: -20, text: '−20.00' }] },
        { name: 'Share (0.667 units)', sub: 'purchase (−), sale (+)', flows: [{ t: 0, v: -66.67, text: '−66.67' }, { t: 1, v: 80, text: '+80.00' }] },
        { name: 'Loan', sub: 'drawdown (+), repayment (−)', flows: [{ t: 0, v: 57.14, text: '+57.14' }, { t: 1, v: -60, text: '−60.00' }] },
        { name: 'Net', sub: 'the arbitrageur', flows: [{ t: 0, v: 1.48, text: '+1.48 now', color: 'c3' }] }],
      caption: 'Cash flows if the price steps up (S(1) = 120): the net at T is −20 + 80 − 60 = 0. If it steps down (S(1) = 90): the option pays nothing, the shares are worth 60, from which the loan of 60 can be repaid, and the net is again 0. The gain of 1.48 at time 0 is certain.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 4</p>
  <h1>The fundamental theorems of asset pricing: arbitrage, martingale measure, completeness</h1>
  <p class="hero-lead">So far we have worked in the binary market, where the martingale measure was given by a single formula. Now we drop the binary assumption: the share price may take finitely many values. The two fundamental theorems answer two questions. When does a martingale measure exist at all? Exactly when there is no arbitrage. When is it unique? Exactly when the market is complete, that is, when every claim can be replicated. The proof is geometric: a hyperplane fits between the subspace of the payoffs attainable from zero capital and the set of “sure gains”, and its normal vector is the martingale measure.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\nexists\ \text{arbitrage} \iff \exists\, Q \sim P:\ \tfrac{S(t)}{B(t)}\ Q\text{-martingale}}, \qquad \htmlClass{c-prem}{\text{complete} \iff Q\ \text{unique}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>First fundamental theorem: absence of arbitrage and martingale measure</span><span><i class="c-prem-bg"></i>Second fundamental theorem: completeness and uniqueness</span></div>
  </div>
  <ol class="story">
    <li><a href="#e-arb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 44 H106" stroke="currentColor" stroke-width="2" opacity=".5"/><path d="M60 44 V14" stroke="var(--hero-accent)" stroke-width="3"/><path d="M52 22 L60 12 L68 22" stroke="var(--hero-accent)" stroke-width="3" fill="none"/></svg><b>1. Arbitrage</b><span>a sure gain from nothing</span></a></li>
    <li><a href="#e-elso"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 L110 10" stroke="var(--hero-accent)" stroke-width="2.5"/><rect x="62" y="34" width="40" height="22" fill="currentColor" opacity=".35"/></svg><b>2. First theorem</b><span>separating hyperplane</span></a></li>
    <li><a href="#e-tri"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 56 L100 56 L60 8 Z" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M36 40 L84 28" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. Many measures</b><span>incomplete market</span></a></li>
    <li><a href="#e-masodik"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 56 L100 56 L60 8 Z" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><circle cx="60" cy="34" r="6" fill="var(--hero-accent)"/></svg><b>4. Second theorem</b><span>a single measure</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#e-hatter">Theory</a><a href="#e-arb">Arbitrage</a><a href="#e-elso">First theorem</a><a href="#e-tri">Trinomial market</a><a href="#e-masodik">Second theorem</a><a href="#e-teljes">Completing the market</a><a href="#e-altal">Generalisations</a><a href="#e-folyamat">Arbitrage in practice</a><a href="#e-hibak">Mistakes</a><a href="#e-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="e-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>A market on a finite Ω</b><i>finite market</i><p>Discrete time, finite horizon, and the share price can take only finitely many values ($2^T$ paths in the binary model, $3^T$ in the three-valued, ternary model). The set of all possible paths is then finite: $\Omega = \{\omega_1, \dots, \omega_d\}$, and every path has a positive probability.</p></div>
  <div><b>A random variable as a vector</b><i>d coordinates</i><p>On a finite Ω a random variable X is simply its d possible values: $(X(\omega_1), \dots, X(\omega_d)) \in \mathbb{R}^d$. A measure Q is also a vector: $(q_1, \dots, q_d)$, $q_i \gt 0$, $\sum q_i = 1$, and the expected value is a scalar product: $\mathbb{E}_Q X = \langle X, q\rangle$.</p></div>
  <div><b>Strong arbitrage</b><i>free lunch</i><p>A self-financing strategy that starts from 0 ($V_\pi(0) = 0$), never loses ($P(V_\pi(t) \ge 0) = 1$ for every t), and gains with positive probability at the end: $P(V_\pi(T) \gt 0) \gt 0$. In everyday language: a “free lunch”.</p></div>
  <div><b>Weak arbitrage</b><i>only the end counts</i><p>It starts from 0, at the end it is certainly not negative and is positive in expectation, but it may be negative on the way. On a finite horizon a strong arbitrage can be made from a weak one (lemma).</p></div>
  <div><b>Attainable claim</b><i>can be replicated</i><p>A payoff X that is produced exactly by the final capital of some self-financing strategy: $X = V_\pi(T)$. The set of those attainable from 0 is $\Sigma_0$; this is a linear subspace.</p></div>
  <div><b>Equivalent martingale measure</b><i>EMM</i><p>A measure Q that is equivalent to P (on a finite Ω: every path has a positive Q-probability) and under which the discounted price $S(t)/B(t)$ is a martingale. In the binary market this was P*.</p></div>
  <div><b>Complete market</b><i>everything can be replicated</i><p>Every random variable (every claim) is attainable, that is, it can be replicated with a self-financing strategy. In a complete market every derivative has a single arbitrage-free price.</p></div>
  <div><b>Linear subspace, convex set</b><i>two geometric notions</i><p>Subspace: closed under addition and multiplication by a number (for example a line or a plane through the origin). Convex: together with any two of its points it also contains the segment between them.</p></div>
  <div><b>Separating hyperplane</b><i>a wall between two sets</i><p>Given a subspace and a (compact) convex set disjoint from it, there is a linear functional ℓ that is 0 on the subspace and positive on the convex set. This is the separation theorem based on the Hahn–Banach theorem; in $\mathbb{R}^d$ ℓ is the scalar product with a vector q (Riesz representation).</p></div>
  <div><b>Indicator</b><i>χ_A</i><p>$\chi_A(\omega) = 1$ if ω ∈ A, otherwise 0. The statement $\mathbb{E}(X\chi_A) = \mathbb{E}(Y\chi_A)$ for every $A \in \mathcal{F}_t$ means exactly that $\mathbb{E}(Y \mid \mathcal{F}_t) = X$ (if X is $\mathcal{F}_t$-measurable).</p></div>
</div>

<h3>A little history</h3>
<p>The idea of arbitrage-free pricing comes from the work of Stephen Ross in the 1970s: he observed that the absence of arbitrage is equivalent to the existence of a positive “state price” for every possible future state, that is, of a risk-neutral measure. The formulation in terms of martingale theory appeared in the papers of J. Michael Harrison and David Kreps (1979) and of Harrison and Stanley Pliska (1981); the latter proved both fundamental theorems on a finite Ω. The condition of finitely many values was dropped by Robert Dalang, Andrew Morton and Walter Willinger in 1990; their proof was very laborious, and simpler ones were given by Walter Schachermayer (1992) and L. C. G. Rogers (1994). In continuous time the absence of arbitrage is not enough: in 1994 Freddy Delbaen and Schachermayer stated the corresponding theorem with the condition “no free lunch with vanishing risk”. The name Fundamental Theorem of Asset Pricing comes from Dybvig and Ross.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>No free lunch ⇔ there is a pricing measure</strong><p>If there is no arbitrage, there is a measure under which every discounted price is a martingale, and vice versa. Prices can therefore always be written as some risk-neutral expected value.</p></div>
  <div class="tile t2"><strong>One measure ⇔ everything can be replicated</strong><p>If every claim is attainable, the martingale measure is unique; if it is unique, every claim is attainable. Two outcomes need two assets; for three outcomes one share and one bond are not enough.</p></div>
  <div class="tile t3"><strong>In an incomplete market: a price band</strong><p>If there are many martingale measures, the arbitrage-free price of a claim that is not attainable lies in an interval, whose upper end is the value of the cheapest portfolio hedging it from above and whose lower end is the value of the most expensive portfolio hedging it from below.</p></div>
</div>

<details class="derive"><summary>Derivation: the proof of the first fundamental theorem (both directions)</summary>
<p><b>(⇒) If there is a martingale measure, there is no arbitrage.</b> For a self-financing strategy the increment of the discounted value process is $\Delta\tilde{V}(t) = \gamma(t)\Delta\tilde{S}(t)$ (the same calculation as in the binary case; it uses only measurability). Under Q $\Delta\tilde{S}$ is a martingale difference and γ is predictable, so $\tilde{V}$ is a Q-martingale, and $\mathbb{E}_Q\tilde{V}(T) = \tilde{V}(0)$. If $V_\pi(0) = 0$, then $\mathbb{E}_Q V_\pi(T) = 0$. A non-negative variable with zero expected value is 0 with Q-probability 1, and since Q ~ P, also under P: $P(V_\pi(T) \gt 0) = 0$. So there is no arbitrage.</p>
<p><b>(⇐) If there is no arbitrage, there is a martingale measure. Step 1: two sets.</b> $\Sigma_0 = \{Z : \exists\pi \in \text{SF},\ V_\pi(0) = 0,\ V_\pi(T) = Z\}$ is the set of final capitals attainable from 0; it is a linear subspace, because a linear combination of self-financing strategies is also self-financing. $\Sigma_1 = \{Z \ge 0 : \mathbb{E}Z \ge 1\}$ is convex. If there is no arbitrage, they are disjoint: a common element would be a weak arbitrage, from which (by the lemma) a strong one can also be made.</p>
<p><b>Step 2: separation.</b> In $\mathbb{R}^d$ there is a linear functional ℓ, $\ell(X) = \langle X, q\rangle$, for which $\ell = 0$ on $\Sigma_0$ and $\ell \gt 0$ on $\Sigma_1$. Let us normalise it so that $\sum q_i = 1$. A suitable multiple $c \gt 1/P(\omega_i)$ of the i-th unit vector is in $\Sigma_1$, so $q_i = \ell(e_i) \gt 0$: the assignment $Q(\omega_i) = q_i$ is a probability measure equivalent to P, and $\mathbb{E}_Q X = \ell(X)$, so $\mathbb{E}_Q Z = 0$ for every $Z \in \Sigma_0$.</p>
<p><b>Step 3: Q is a martingale measure.</b> By the stopping time criterion (see Section 2) it is enough that $\mathbb{E}_Q\big(S(\tau)/B(\tau) - S(0)/B(0)\big) = 0$ for every stopping time τ, and for this it is enough that this variable is in $\Sigma_0$. The strategy: $\gamma(t) = \chi_{\{\tau \gt t-1\}}$ (we hold one share until τ), $\beta(t) = \frac{S(\tau)}{B(\tau)}\chi_{\{\tau \le t-1\}} - \frac{S(0)}{B(0)}$ (at the beginning we buy the share with a loan, at τ we sell it and put the proceeds into the bond). This is predictable, self-financing, starts from 0, and</p>
$$V_\pi(T) = B(T)\Big(\frac{S(\tau)}{B(\tau)} - \frac{S(0)}{B(0)}\Big) \in \Sigma_0 \quad\Longrightarrow\quad \mathbb{E}_Q\frac{S(\tau)}{B(\tau)} = \frac{S(0)}{B(0)}$$
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. Ω is finite: discrete time, finite horizon, finitely many possible prices.</b> Every random variable is then a vector in $\mathbb{R}^d$, we do not have to deal with measurability, and separation is elementary in finite dimensions. On an infinite Ω (Dalang–Morton–Willinger) the theorem remains true, but the proof is much harder, and in continuous time a stronger condition is needed.</p>
<p><b>2. Every path has a positive probability.</b> “With probability 1” and “for every ω” then mean the same, and an equivalent measure is simply one that gives a positive weight to every path. If a path had zero probability, we could leave it out of Ω.</p>
<p><b>3. The strategies are self-financing, there are no transaction costs or constraints.</b> This makes $\Sigma_0$ a linear subspace. With a ban on short selling or with costs it would be only a convex cone, and the fundamental theorems are modified (for example a supermartingale measure is needed instead of a martingale measure).</p>
<p><b>4. The horizon is finite (T &lt; ∞).</b> The lemma that makes a strong arbitrage from a weak one depends on this: there is a last time when the value can be negative. On an infinite horizon the theorem is not necessarily true because of “doubling” strategies.</p>
<p><b>5. There is a risk-free asset (bond), and we discount with it.</b> The bond is the numéraire; the martingale property refers to prices measured in units of the bond. Another numéraire would give another martingale measure (this is one of the basic ideas of the change of measure).</p>
<p><b>6. For completeness: at least as many independent assets as there are possible outcomes per step.</b> With k outcomes in a period the payoffs form a k-dimensional space, which has to be spanned by the payoff vectors of the bond and the shares. In the binary market two assets are enough for the two outcomes.</p>
</div>
</section>

<section class="sec" id="e-arb">
<h2><span class="num">1</span>The kinds of arbitrage</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Strong arbitrage</span>$$V_\pi(0) = 0,\quad P(V_\pi(t) \ge 0) = 1\ \forall t,\quad P(V_\pi(T) \gt 0) \gt 0$$<p>A positive return with positive probability, without initial capital and without the risk of a loss.</p></div>
  <div class="fcard"><span class="flabel">Weak arbitrage</span>$$V_\pi(0) = 0,\quad V_\pi(T) \ge 0,\quad \mathbb{E}V_\pi(T) \gt 0$$<p>It may be negative on the way, only at the end is it certainly non-negative. A strategy π is <b>admissible</b> if its value is non-negative throughout.</p></div>
  <div class="fcard"><span class="flabel">Lemma</span>$$T \lt \infty:\ \text{weak arbitrage} \Rightarrow \text{strong arbitrage}$$<p>On an infinite horizon this is not necessarily true.</p></div>
</div>
<details class="derive"><summary>Derivation: from weak arbitrage to strong arbitrage (“cutting off”)</summary>
<p>If the value of the weak arbitrage is non-negative throughout, we are done. Otherwise there is a <b>last</b> time $t_0$ when the value is negative with positive probability: there is an $x \lt 0$ such that for $A = \{V_\pi(t_0) = x\}$ we have $P(A) \gt 0$, and $V_\pi(t) \ge 0$ for $t \gt t_0$. The idea: after $t_0$, on A the strategy raises the value from x to at least 0; let us keep this increase and “cut off” everything else. The new strategy is identically 0 outside A and for $t \le t_0$; if $t \gt t_0$ and ω ∈ A:</p>
$$\bar\beta(t) = \beta(t) - \frac{x}{B(t_0)}, \qquad \bar\gamma(t) = \gamma(t)$$
<p>This is predictable ($\chi_A$ is $\mathcal{F}_{t_0}$-measurable), self-financing (at rearrangement number $t_0 + 1$, $\beta(t_0+1)B(t_0) + \gamma(t_0+1)S(t_0) - x = V_\pi(t_0) - x = 0$), starts from 0, and for $t \gt t_0$ on A $V_{\bar\pi}(t) = V_\pi(t) - x\,B(t)/B(t_0) \gt 0$. So $P(V_{\bar\pi}(T) \gt 0) \ge P(A) \gt 0$, and it is nowhere negative: a strong arbitrage. Without initial capital we borrowed the missing amount |x| in bonds, and the rest of the strategy repays it.</p>
</details>
<p>In the binary market we have already seen that there is arbitrage if $r \le a$ or $b \le r$: in the first case we buy shares with a loan, in the second we short the share and put the money into a deposit. The next deal shows a more practical arbitrage: the price of a derivative differs from the cost of replication.</p>
<div class="deal" data-deal="arb"></div>
<div class="deal" data-deal="arbcf"></div>
</section>

<section class="sec" id="e-elso">
<h2><span class="num">2</span>The first fundamental theorem of asset pricing</h2>
<div class="fcard wide">$$\text{In a discrete-time bond–share market on a finite } \Omega\text{:}\qquad \nexists\ \text{arbitrage} \iff \exists\ Q \sim P\ \text{martingale measure}$$<p>“There is no free lunch on the market.” The martingale measure is not necessarily unique; the theorem is only about existence.</p></div>
<p>The proof also contains a useful martingale criterion: if the expected value of an adapted, integrable process Y is the same not only at fixed times but also at <b>every stopping time</b>, then Y is a martingale.</p>
<details class="derive"><summary>Derivation: the martingale criterion with stopping times</summary>
<p>Let t be fixed and $A \in \mathcal{F}_t$. The random time $\tau_A = t$ (if ω ∈ A), $\tau_A = T$ (otherwise) is a stopping time: for s &lt; t $\{\tau_A \le s\} = \emptyset$, for $t \le s \lt T$ $= A \in \mathcal{F}_t \subseteq \mathcal{F}_s$, for s = T $= \Omega$. The constant T is also a stopping time, so</p>
$$\mathbb{E}\big(Y(t)\chi_A + Y(T)\chi_{\bar A}\big) = \mathbb{E}Y(\tau_A) = \mathbb{E}Y(0) = \mathbb{E}Y(T) = \mathbb{E}\big(Y(T)\chi_A + Y(T)\chi_{\bar A}\big)$$
<p>Dropping the common term, $\mathbb{E}(Y(t)\chi_A) = \mathbb{E}(Y(T)\chi_A)$ for every $A \in \mathcal{F}_t$, which by the definition of conditional expectation is $Y(t) = \mathbb{E}(Y(T) \mid \mathcal{F}_t)$: Y is a martingale.</p>
</details>
<p><b>The geometry of the proof with two states.</b> One period, two outcomes (up, down): every payoff is a point in the plane, $(X_{\text{up}}, X_{\text{down}})$. The subspace $\Sigma_0$ of the payoffs attainable from 0 is a line through the origin: γ shares bought with a loan, $\gamma S_0\big((1+b) - (1+r),\ (1+a) - (1+r)\big)$. The set $\Sigma_1$ is the “distant” part of the positive quadrant. If the line passes through the positive quadrant, there is arbitrage; if not, the two sets can be separated, and the normal vector of the separating line is exactly $(p^*, q^*)$.</p>
<div class="viz" id="viz-geo"></div>
</section>

<section class="sec" id="e-tri">
<h2><span class="num">3</span>A market that is not binary: the trinomial model</h2>
<p>Now let there be one period and three possible returns: $b \gt c \gt a$ (up, mid, down). A measure Q is three probabilities, $(q_u, q_m, q_d)$, which are the points of the triangle (simplex). The martingale condition is a single linear equation:</p>
<div class="fcard wide">$$q_u b + q_m c + q_d a = r, \qquad q_u + q_m + q_d = 1, \qquad q_u, q_m, q_d \gt 0$$<p>Two equations, three unknowns: the solutions form a segment inside the triangle. If this segment is not empty (that is, $a \lt r \lt b$), there is no arbitrage (first theorem), but there are infinitely many martingale measures, so the market is not complete (second theorem). A claim that is not attainable gets different prices under the equivalent martingale measures: the arbitrage-free prices form an open interval.</p></div>
<div class="viz" id="viz-tri"></div>
<p>The end points of the segment are not genuine (equivalent) martingale measures, because there the probability of one of the states is 0. The two ends of the price band nevertheless have an important meaning: the upper end is the cost of <b>hedging from above</b> (superreplication), that is, of the cheapest portfolio giving at least the payoff in every state; the lower end is the value of the most expensive portfolio giving at most the payoff in every state. This goes beyond the notes but is a standard result (the duality of superhedging).</p>
</section>

<section class="sec" id="e-masodik">
<h2><span class="num">4</span>Completeness and the second fundamental theorem of asset pricing</h2>
<p>A market is <b>complete</b> if for any random variable X there is a self-financing strategy $\pi_X$ that produces it as final capital: $X = V_{\pi_X}(T)$. The binary market is complete: with the martingale representation we constructed the replicating strategy for every X. Jump models and stochastic volatility models are in general not complete.</p>
<div class="fcard wide">$$\text{If there is a martingale measure } Q^* \text{, the following are equivalent:}\quad (1)\ \text{the market is complete} \iff (2)\ Q^*\ \text{the only martingale measure is} \iff (3)\ M(t) = M_0 + \sum_{s=1}^{t}\alpha(s)\Delta m(s)\ \ \forall M$$<p>In (3) $\Delta m(s) = \tilde{S}(s) - \tilde{S}(s-1)$, which is $S(s-1)/B(s)$ times the binary basic martingale difference; this factor is $\mathcal{F}_{s-1}$-measurable, so it can be absorbed into α(s).</p></div>
<details class="derive"><summary>Derivation: the steps of the proof of the second fundamental theorem</summary>
<p><b>(1 ⇒ 2)</b> If there are two different martingale measures, $Q^*(A) \ne Q^{**}(A)$ for some A. By completeness $\chi_A$ is attainable: $V_\pi(T) = \chi_A$. Under both measures $\tilde{V}_\pi$ is a martingale, so $\mathbb{E}^*\chi_A = B(T)\tilde{V}_\pi(0) = \mathbb{E}^{**}\chi_A$, that is, $Q^*(A) = Q^{**}(A)$: a contradiction.</p>
<p><b>(2 ⇒ 1)</b> Let $\Sigma_2 = \{X : \mathbb{E}^*X = 0\}$. We always have $\Sigma_0 \subseteq \Sigma_2$. If $\Sigma_0 \ne \Sigma_2$, there is an $x \ne 0$, $x \in \Sigma_2$, $x \perp \Sigma_0$. For a small ε every coordinate of $q^* - \varepsilon x$ is positive; normalised, it gives a measure $q^{**}$, which is also perpendicular to $\Sigma_0$, so (in the same way as in the first theorem) it is a martingale measure. Because of uniqueness $q^{**} = q^*$, from which x is a multiple of $q^*$ and perpendicular to it, so x = 0: a contradiction. Thus $\Sigma_0 = \Sigma_2$. Then for any Y $Y - \mathbb{E}^*Y \in \Sigma_2 = \Sigma_0$ is attainable from 0, and by increasing the bond holding by $\mathbb{E}^*(Y/B(T))$ we produce Y: the market is complete.</p>
<p><b>(1 ⇒ 3)</b> Let $X = M(T)B(T)$, and let π be a strategy producing X. $\tilde{V}_\pi$ is a martingale, and $\tilde{V}_\pi(t) = \mathbb{E}^*(M(T) \mid \mathcal{F}_t) = M(t)$, so $\Delta M(t) = \Delta\tilde{V}_\pi(t) = \gamma(t)\Delta\tilde{S}(t)$: the representation with α = γ.</p>
<p><b>(3 ⇒ 1)</b> For any X let $M(t) = \mathbb{E}^*(X/B(T) \mid \mathcal{F}_t)$, and from the representation the strategy is $\gamma(t) = \alpha(t)$, $\beta(t) = M(t) - \gamma(t)\tilde{S}(t)$. This is predictable, self-financing, and $V_\pi(t) = M(t)B(t)$, so $V_\pi(T) = X$. The same construction as in the sufficiency lemma.</p>
</details>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Consequence: binary market</span>$$\text{martingale representation} \Rightarrow \text{complete},\ P^*\ \text{unique}$$<p>All three equivalent statements hold in the binary market.</p></div>
  <div class="fcard"><span class="flabel">Pricing in a finite, complete market</span>$$C_{f_T} = \mathbb{E}^*\big[(1+r)^{-T}f_T\big]$$<p>The proof of the sufficiency lemma used only the existence of the representation, not that the market is binary; the same is true for the pricing of American options.</p></div>
  <div class="fcard"><span class="flabel">In an incomplete market</span>$$C \in \Big(\inf_{Q}\mathbb{E}_Q\big[\tilde{f}_T\big]B(0),\ \sup_{Q}\mathbb{E}_Q\big[\tilde{f}_T\big]B(0)\Big)$$<p>For a claim that is not attainable every equivalent martingale measure gives an arbitrage-free price; for an attainable one they all give the same price.</p></div>
</div>
</section>

<section class="sec" id="e-teljes">
<h2><span class="num">5</span>Completing the market with one more asset</h2>
<p>In the trinomial market there are three outcomes but only two assets: the bond and the share. Their payoff vectors span a two-dimensional plane in $\mathbb{R}^3$, so a general claim cannot be replicated, only approximated. If a third asset with an independent payoff (for example a call option) can also be traded, the three vectors span the whole space: the market becomes complete, and every claim can be priced uniquely. The market price of the third asset at the same time selects the martingale measure from the segment. This is why it is said that in practice the prices of liquid options “complete” the market, and models are calibrated to them.</p>
<div class="viz" id="viz-compl"></div>
</section>

<section class="sec" id="e-altal">
<h2><span class="num">6</span>Generalisations</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Dalang–Morton–Willinger (1990)</span>$$\exists\,Q \sim P:\ S\ Q\text{-martingale} \iff V_\pi(T) - V_\pi(0) \ge 0 \Rightarrow V_\pi(T) = V_\pi(0)$$<p>Discrete time, finite horizon, but arbitrary (non-negative real) prices, d shares, r = 0. Q can be chosen with a bounded Radon–Nikodym derivative: $dQ/dP \lt C$. The difficulty is the measurable construction of the one-step conditional probabilities.</p></div>
  <div class="fcard"><span class="flabel">Delbaen–Schachermayer (1994)</span>$$\text{NFLVR} \iff \exists\,Q \sim P:\ S\ \sigma\text{-martingale}$$<p>In continuous time, for a semimartingale price, the condition “no free lunch with vanishing risk” is the counterpart of the absence of arbitrage.</p></div>
  <div class="fcard"><span class="flabel">“No good deal” markets</span>$$\text{no disproportionately good deal}$$<p>In reality it is also problematic if a disproportionately large gain can be achieved with very small risk. Models that exclude this too (“no good deal”, Cochrane and Saá-Requejo) give a narrower price band in an incomplete market.</p></div>
</div>
</section>

<section class="sec" id="e-folyamat">
<h2><span class="num">7</span>How does an arbitrage disappear in practice?</h2>
<ol class="steps">
  <li><span class="who">Arbitrageur (bank, fund)</span><b>Noticing the deviation.</b> With a pricing model or a simple parity (for example put–call parity) the arbitrageur compares the quoted price with the cost of replication; the deviation has to be larger than the transaction costs and the spread.</li>
  <li><span class="who">Arbitrageur</span><b>Calculating the replicating portfolio.</b> The arbitrageur establishes which side is expensive, sells it, and buys the replicating portfolio (share, loan or deposit).</li>
  <li><span class="who">Arbitrageur and market</span><b>Simultaneous execution.</b> The legs are traded at the same time (often with an algorithm, “in a package”), so that the price does not move in between; the gain is locked in at the moment of dealing.</li>
  <li><span class="who">Arbitrageur</span><b>Holding and rebalancing.</b> With several periods the replicating strategy is adjusted in a self-financing way; margin is held for the short legs.</li>
  <li><span class="who">Market</span><b>Prices are restored.</b> Many participants do the same: the expensive asset is sold, the cheap one is bought, so prices move towards the cost of replication and the arbitrage disappears. This is why we may assume in a model that there is no arbitrage, and why martingale measures exist.</li>
  <li><span class="who">Arbitrageur, at expiry</span><b>Closing.</b> The replicating portfolio exactly covers the obligation sold; the initial difference is the gain.</li>
</ol>
</section>

<section class="sec" id="e-hibak">
<h2><span class="num">8</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ In an arbitrage-free market the martingale measure is unique.</b><p class="ok">✓ The first fundamental theorem gives only existence. It is unique exactly when the market is complete (second fundamental theorem).</p></div>
  <div class="bad"><b>✗ There is no arbitrage-free price in an incomplete market.</b><p class="ok">✓ There is, but not a single one: a claim that is not attainable gets a different arbitrage-free price for each equivalent martingale measure, and these form an interval.</p></div>
  <div class="bad"><b>✗ Arbitrage is a deal that is profitable in expectation.</b><p class="ok">✓ Without initial capital, it does not lose in <b>any single outcome</b>, and it gains with positive probability. A deal that is profitable in expectation but risky is not arbitrage.</p></div>
  <div class="bad"><b>✗ The martingale measure can be any measure under which the discounted price is a martingale.</b><p class="ok">✓ It has to be equivalent to P: on a finite Ω it gives every path a positive probability. The end points of the segment (one state has weight 0) are not equivalent measures.</p></div>
  <div class="bad"><b>✗ Many shares are enough for a complete market.</b><p class="ok">✓ There have to be at least as many assets with independent payoffs as there are outcomes per step. Two shares whose payoffs are multiples of each other do not give a new direction.</p></div>
</div>
</section>

<section class="sec" id="e-quiz">
<h2><span class="num">9</span>Practice questions</h2>
<div class="quiz">
<details><summary>Define strong and weak arbitrage! Why is it enough to find a weak one on a finite horizon?</summary>
<div class="ans">Strong: $V(0) = 0$, $V(t) \ge 0$ for every t, $P(V(T) \gt 0) \gt 0$. Weak: $V(0) = 0$, $V(T) \ge 0$, $\mathbb{E}V(T) \gt 0$. On a finite horizon a strong arbitrage can be made after the last time with a negative value by “cutting off”.</div></details>
<details><summary>State the first fundamental theorem, and prove the easier direction!</summary>
<div class="ans">On a finite Ω: there is no arbitrage ⇔ there is an equivalent martingale measure. (⇐ is the easier one, from the existence of the martingale measure:) $\tilde{V}$ is a Q-martingale, so starting from 0 $\mathbb{E}_QV(T) = 0$; if V(T) is non-negative, then V(T) = 0 almost surely under Q, and because of Q ~ P also under P.</div></details>
<details><summary>What are the sets $\Sigma_0$ and $\Sigma_1$, and what is their role in the proof?</summary>
<div class="ans">$\Sigma_0$: the final capitals attainable from 0 with self-financing (linear subspace). $\Sigma_1$: the non-negative variables with an expected value of at least 1 (convex). If there is no arbitrage they are disjoint, so they can be separated; the normalised vector of the separating functional is the martingale measure.</div></details>
<details><summary>Trinomial market: b = 20%, c = 2%, a = −10%, r = 5%. Give the set of martingale measures and the price band of a call with K = 100 (S(0) = 100)!</summary>
<div class="ans">$0.2q_u + 0.02q_m - 0.1q_d = 0.05$, $q_u + q_m + q_d = 1$. The end points of the segment: $(1/6, 5/6, 0)$ and $(1/2, 0, 1/2)$. The payoff is (20, 2, 0), the price is $(20q_u + 2q_m)/1.05$, which is 4.76 and 9.52 at the end points; the arbitrage-free prices are the open interval (4.76; 9.52).</div></details>
<details><summary>State the second fundamental theorem! Why is the binary market complete, and why is the trinomial one not?</summary>
<div class="ans">If there is a martingale measure: complete ⇔ unique ⇔ every martingale can be represented. Binary: the representation theorem holds, so it is complete. Trinomial (with one share): there are infinitely many martingale measures, so it is not complete; the payoffs of the bond and the share span only a plane in the three-dimensional space.</div></details>
<details><summary>Prove that in a complete market the martingale measure is unique!</summary>
<div class="ans">If $Q^*(A) \ne Q^{**}(A)$, $\chi_A$ can be replicated: $V_\pi(T) = \chi_A$. Under both measures $\mathbb{E}\chi_A = B(T)\tilde{V}_\pi(0)$, so $Q^*(A) = Q^{**}(A)$, a contradiction.</div></details>
<details><summary>How can an incomplete market be made complete, and what does this mean for the calibration of models?</summary>
<div class="ans">By including further assets with independent payoffs (for example a liquid option) until the payoff vectors span the space. The market price of the new asset selects the martingale measure: in practice the parameters of the model (and thus the measure) are calibrated to quoted option prices.</div></details>
</div>
</section>
`;

  // ---------- 2. A bizonyítás geometriája két állapotra ----------
  function vizGeo(root) {
    const f = frame(root, 'The geometry of the first fundamental theorem with two outcomes', 'Every point is a possible final payoff: horizontally in the “up”, vertically in the “down” state. The line is the subspace Σ₀ of the payoffs attainable from 0 capital (γ shares with a loan); the hatched area is Σ₁ (non-negative payoffs with an expected value of at least 1). The yellow arrow is the normal vector (q_u, q_d) of the separating line, normalised: this is the martingale measure. S(0) = 100.');
    const sR = slider(f.ctr, { label: 'Interest rate r', min: -0.15, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.3, max: 0.1, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sP = slider(f.ctr, { label: 'Physical probability p (shape of Σ₁)', min: 0.1, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    function upd() {
      const r = sR.value, a = Math.min(sA.value, sB.value - 0.01), b = sB.value, p = sP.value, L = 2.5;
      const du = b - r, dd = a - r, nrm = Math.hypot(du, dd) || 1, ex = du / nrm * L * 1.5, ey = dd / nrm * L * 1.5;
      const arb = (du >= 0 && dd >= 0) || (du <= 0 && dd <= 0);
      const s1 = []; for (let x = 0; x <= L + 1e-9; x += L / 100) s1.push([x, Math.max(0, (1 - p * x) / (1 - p))]);
      const ser = [{ type: 'area', data: s1, base: L, color: C2, opacity: 0.18 }, { type: 'line', data: s1.filter(q => q[1] > 0), color: C2, width: 1.5, hover: false },
        { type: 'hline', value: 0, color: MUTED, dash: '' }, { type: 'vline', value: 0, color: MUTED, dash: '' },
        { type: 'segment', from: [-ex, -ey], to: [ex, ey], color: C1, width: 3 }];
      let qu = null, qd = null;
      if (!arb) {
        qu = (r - a) / (b - a); qd = (b - r) / (b - a);
        const k = 1.2 / Math.hypot(qu, qd);
        ser.push({ type: 'segment', from: [0, 0], to: [qu * k, qd * k], color: C4, width: 3 }, { type: 'points', data: [[qu * k, qd * k]], color: C4, r: 6 });
        ser.push({ type: 'segment', from: [-qd * L * 2, qu * L * 2], to: [qd * L * 2, -qu * L * 2], color: C4, width: 1.2, dash: '5 4' });
      } else {
        // az egyenes nemnegatív síknegyedbe eső pontja: egy arbitrázs-kifizetés
        const sgn = du + dd >= 0 ? 1 : -1, m = Math.max(Math.abs(du), Math.abs(dd)) || 1;
        ser.push({ type: 'points', data: [[sgn * du / m * 1.6, sgn * dd / m * 1.6]], color: C2, r: 7 });
      }
      draw(f.plot, { width: 560, height: 460, autoFit: false, x: { domain: [-L, L], label: 'Payoff in the “up” state', format: n1, ticks: 6 }, y: { domain: [-L, L], label: 'Payoff in the “down” state', format: n1 },
        legend: [{ label: 'Σ₀: attainable from 0 (line)', color: C1 }, { label: 'Σ₁: region of “sure gains”', color: C2 }].concat(arb ? [] : [{ label: 'normal vector ∝ (p*, q*)', color: C4 }]),
        series: ser, tooltip: pt => `(${n2(pt[0])}; ${n2(pt[1])})` });
      f.out.innerHTML = arb ? `<span><b>There is arbitrage:</b> the line Σ₀ passes through the positive quadrant</span><span>${du >= 0 ? 'Buying shares with a loan' : 'Shorting the share and putting the money into a deposit'} cannot lose</span>` : `<span><b>No arbitrage</b></span><span>q_u = p* = <b>${n4(qu)}</b>, q_d = q* = <b>${n4(qd)}</b></span>`;
      const steps = [
        ['The payoffs attainable from 0: we buy γ shares with a loan (γ < 0: short, the proceeds go into a deposit). The final capital in the two states:', String.raw`V_\gamma(1) = \gamma S_0\big((1+b) - (1+r),\ (1+a) - (1+r)\big) = \gamma\cdot 100\cdot(${F(du, 2)},\ ${F(dd, 2)})`],
        ['This is a line through the origin (a linear subspace, Σ₀). There is arbitrage exactly when the line has a non-zero point in the non-negative quadrant, that is, if the two coordinates have the same sign (or one of them is 0):', String.raw`(b - r)\cdot(a - r) = ${F(du, 2)}\cdot ${pr(dd, 2)} = ${F(du * dd, 4)}\ ${du * dd < 0 ? '\\lt 0 \\ \\Rightarrow\\ \\text{no arbitrage}' : '\\ge 0 \\ \\Rightarrow\\ \\text{arbitrage}'}`],
      ];
      if (!arb) steps.push(['The separating line is the one that contains Σ₀ and has Σ₁ on its positive side. Its normal vector is perpendicular to the direction vector; its coordinates are positive, and normalised to 1 it is exactly the binary martingale measure:', String.raw`q \perp (b - r,\ a - r) \ \Rightarrow\ q \propto (r - a,\ b - r), \qquad (q_u, q_d) = \Big(\frac{${F(r - a, 2)}}{${F(b - a, 2)}},\ \frac{${F(b - r, 2)}}{${F(b - a, 2)}}\Big) = (${F(qu, 4)},\ ${F(qd, 4)})`],
        ['Check: under this measure the expected value of every payoff in Σ₀ is 0, so the discounted share price is a martingale:', String.raw`\mathbb{E}_Q V_\gamma(1) = \gamma\cdot 100\,\big(${F(qu, 4)}\cdot ${F(du, 2)} + ${F(qd, 4)}\cdot ${pr(dd, 2)}\big) = 0`]);
      else steps.push([`The direction of the line ${du >= 0 ? '(b − r ≥ 0 and a − r ≥ 0)' : '(b − r ≤ 0 and a − r ≤ 0)'} points into the positive quadrant, so it meets Σ₁: there is no positive q for which \\(\\langle X, q\\rangle = 0\\) at every point of Σ₀. There is no martingale measure, and there is arbitrage (first fundamental theorem). The slider p changes only the shape of Σ₁, not the conclusion.`, null]);
      steps.push(['Try it: move r above b or below a: the line “turns” into the positive quadrant. The physical p changes neither whether there is arbitrage nor the martingale measure.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. Trinomiális piac: martingálmértékek és ársáv ----------
  function vizTri(root) {
    const f = frame(root, 'Trinomial market: the segment of martingale measures and the arbitrage-free price band of a call option', 'On the left the triangle of probabilities: q_u horizontally, q_d vertically, and q_m = 1 − q_u − q_d for the middle state. The blue segment is the set of martingale measures. On the right the price of the call with strike K along the segment (as a function of q_u). With two outcomes (binary) there is no middle state, and the segment shrinks to a single point. S(0) = 100.');
    let mode = 0;
    modeButtons(f, ['Three outcomes (trinomial)', 'Two outcomes (binary)'], i => { mode = i; upd(); });
    const sR = slider(f.ctr, { label: 'Interest rate r', min: -0.12, max: 0.25, step: 0.01, value: 0.05, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.05, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sC = slider(f.ctr, { label: 'Middle return c', min: -0.08, max: 0.15, step: 0.01, value: 0.02, format: p0 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.3, max: -0.01, step: 0.01, value: -0.1, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Strike K', min: 80, max: 125, step: 1, value: 100, format: n0 }, upd);
    const [L, Rr] = twin(f);
    function upd() {
      const r = sR.value, b = sB.value, a = sA.value, c = Math.max(Math.min(sC.value, b - 0.01), a + 0.01), K = sK.value, R = 1 + r;
      const Su = 100 * (1 + b), Sm = 100 * (1 + c), Sd = 100 * (1 + a), fu = Math.max(Su - K, 0), fm = Math.max(Sm - K, 0), fd = Math.max(Sd - K, 0);
      // a szakasz: q_u = s, q_d = (r − c − s(b − c))/(a − c); a bináris esetben q_m = 0
      const qdOf = s => (r - c - s * (b - c)) / (a - c), seg = [];
      if (mode === 0) {
        // a martingál-egyenes metszéspontjai a háromszög oldalaival (q_u = 0, q_d = 0, q_m = 0), ezek közül az érvényesek
        const cand = [0, (r - c) / (b - c), (r - a) / (b - a)].map(x => [x, qdOf(x)]).filter(([x, y]) => isFinite(x) && isFinite(y) && x >= -1e-12 && y >= -1e-12 && 1 - x - y >= -1e-12);
        cand.sort((u, v) => u[0] - v[0]);
        if (cand.length && cand[cand.length - 1][0] - cand[0][0] > 1e-9) seg.push(cand[0], cand[cand.length - 1]);
      }
      else if (a < r && r < b) { const ps = (r - a) / (b - a); seg.push([ps, 1 - ps]); }
      const price = q => (q[0] * fu + (1 - q[0] - q[1]) * fm + q[1] * fd) / R;
      const ok = seg.length > 0 && !(mode === 0 && seg.length < 2 && !(a < r && r < b));
      const tri = [[0, 0], [1, 0], [0, 1], [0, 0]];
      const serL = [{ type: 'line', data: tri, color: MUTED, width: 1.5, hover: false }];
      const lineAll = []; for (let s = -0.2; s <= 1.2; s += 0.01) lineAll.push([s, qdOf(s)]);
      if (mode === 0) serL.push({ type: 'line', data: lineAll, color: C1, width: 1.2, dash: '5 4', hover: false });
      if (seg.length > 1) serL.push({ type: 'line', data: seg, color: C1, width: 4 }, { type: 'points', data: [seg[0], seg[seg.length - 1]], color: C1, r: 6, opacity: 0.25 });
      else if (seg.length === 1) serL.push({ type: 'points', data: seg, color: C1, r: 7 });
      draw(L, { width: 380, height: 360, autoFit: false, x: { domain: [-0.05, 1.05], label: 'q_u', format: n2, ticks: 6 }, y: { domain: [-0.05, 1.05], label: 'q_d', format: n1 },
        legend: [{ label: 'martingale measures', color: C1 }], series: serL, tooltip: pt => `q_u = ${n3(pt[0])}, q_d = ${n3(pt[1])}, q_m = ${n3(1 - pt[0] - pt[1])}` });
      let lo = null, hi = null;
      if (ok) {
        const pr_ = seg.map(q => [q[0], price(q)]); const ps_ = pr_.map(q => q[1]); lo = Math.min(...ps_); hi = Math.max(...ps_);
        const yHi = Math.max(1, hi) * 1.25, xs = seg.map(q => q[0]), xLo = Math.min(...xs), xHi = Math.max(...xs), pad = Math.max(0.05, (xHi - xLo) * 0.1);
        const serR = [{ type: 'hline', value: lo, color: C3, dash: '4 4' }, { type: 'hline', value: hi, color: C2, dash: '4 4' }];
        if (pr_.length > 1) serR.push({ type: 'line', data: pr_, color: C1, width: 3 }, { type: 'points', data: [pr_[0], pr_[pr_.length - 1]], color: C1, r: 6, opacity: 0.25 });
        else serR.push({ type: 'points', data: pr_, color: C1, r: 7 });
        draw(Rr, { width: 380, height: 360, autoFit: false, x: { domain: [Math.max(-0.02, xLo - pad), Math.min(1.02, xHi + pad)], label: 'q_u along the segment', format: n2, ticks: 4 }, y: { domain: [0, yHi], label: 'Call price', format: n1 },
          legend: [{ label: 'price under the measure', color: C1 }, { label: 'hedging from above', color: C2 }, { label: 'hedging from below', color: C3 }], series: serR, tooltip: pt => `q_u = ${n3(pt[0])}: ${n3(pt[1])}` });
      } else Rr.innerHTML = '<p class="small" style="padding:40px 12px">There is no equivalent martingale measure, so there is no arbitrage-free price either. By the first fundamental theorem there is arbitrage in this case.</p>';
      // felülről és alulról fedezés: két állapotban pontosan, a harmadikban ellenőrizve (két eszköz, LP csúcsai)
      const S = mode === 0 ? [Su, Sm, Sd] : [Su, Sd], fv = mode === 0 ? [fu, fm, fd] : [fu, fd], names = mode === 0 ? ['up', 'mid', 'down'] : ['up', 'down'];
      let sup = null, sub = null;
      for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
        const g = (fv[i] - fv[j]) / (S[i] - S[j]), bR = fv[i] - g * S[i], cost = g * 100 + bR / R, val = S.map(x => g * x + bR);
        if (val.every((v, k) => v >= fv[k] - 1e-9) && (!sup || cost < sup.cost)) sup = { g, bR, cost, i, j };
        if (val.every((v, k) => v <= fv[k] + 1e-9) && (!sub || cost > sub.cost)) sub = { g, bR, cost, i, j };
      }
      f.out.innerHTML = ok ? (mode === 0 && seg.length > 1 ? `<span>Infinitely many martingale measures</span>${hi - lo < 1e-9 ? `<span>The claim is attainable, a single price: <b>${n3(lo)}</b></span>` : `<span>Arbitrage-free price band: <b>(${n3(lo)}; ${n3(hi)})</b></span>`}` : `<span>A single martingale measure: q_u = <b>${n4(seg[0][0])}</b></span><span>A single price: <b>${n3(lo)}</b></span>`) : '<span><b>Arbitrage:</b> r is not between a and b</span>';
      const e0 = seg[0], e1 = seg[seg.length - 1];
      const steps = [[`The prices in the three (two) states and the payoff of the call with strike K = ${n0(K)}:`, mode === 0 ? String.raw`S_u = ${F(Su)},\ f_u = ${F(fu)}; \quad S_m = ${F(Sm)},\ f_m = ${F(fm)}; \quad S_d = ${F(Sd)},\ f_d = ${F(fd)}` : String.raw`S_u = ${F(Su)},\ f_u = ${F(fu)}; \quad S_d = ${F(Sd)},\ f_d = ${F(fd)}`]];
      if (!ok) steps.push(['By the martingale condition the expected return is r; with positive probabilities this can hold only if r is between the smallest and the largest return. This is not so now, so there is no equivalent martingale measure, and there is arbitrage.', String.raw`r = ${F(r, 2)} \notin (${F(a, 2)},\ ${F(b, 2)})`]);
      else if (mode === 0) {
        steps.push(['The martingale condition and the sum of the probabilities are two equations for three unknowns; leaving q_u free, q_d can be expressed:', String.raw`q_u\cdot ${F(b, 2)} + q_m\cdot ${pr(c, 2)} + q_d\cdot ${pr(a, 2)} = ${F(r, 2)}, \quad q_m = 1 - q_u - q_d \ \Rightarrow\ q_d = \frac{${F(r - c, 2)} - q_u\cdot ${F(b - c, 2)}}{${F(a - c, 2)}}`]);
        steps.push(['The positivity conditions confine q_u to an interval; at the end points the probability of one of the states is 0 (these are not equivalent measures, only the points of the closure):', String.raw`(q_u, q_m, q_d) \in \big((${F(e0[0], 4)}, ${F(1 - e0[0] - e0[1], 4)}, ${F(e0[1], 4)}),\ (${F(e1[0], 4)}, ${F(1 - e1[0] - e1[1], 4)}, ${F(e1[1], 4)})\big)`]);
        steps.push(['The price of the call is the discounted expected payoff under the measure; this is linear in q_u, so it takes its extreme values at the end points:', String.raw`C(Q) = \frac{q_u\cdot ${F(fu)} + q_m\cdot ${F(fm)} + q_d\cdot ${F(fd)}}{${F(R, 2)}} \in (${F(lo, 3)},\ ${F(hi, 3)})`]);
      } else steps.push(['With two states the two equations determine the measure uniquely, and the price is a single number (the market is complete):', String.raw`q_u = p^* = \frac{${F(r, 2)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(seg[0][0], 4)}, \qquad C = \frac{${F(seg[0][0], 4)}\cdot ${F(fu)} + ${F(1 - seg[0][0], 4)}\cdot ${F(fd)}}{${F(R, 2)}} = ${F(lo, 3)}`]);
      if (ok && sup && sub) steps.push([`Check by hedging (with two assets two states can be matched exactly). The cheapest portfolio hedging from above matches the payoff in the states “${names[sup.i]}” and “${names[sup.j]}”, the most expensive one hedging from below in the states “${names[sub.i]}” and “${names[sub.j]}”; their values are the two ends of the band:`, String.raw`\text{from above: } \gamma = ${F(sup.g, 4)},\ \text{price } ${F(sup.cost, 3)}; \qquad \text{from below: } \gamma = ${F(sub.g, 4)},\ \text{price } ${F(sub.cost, 3)}`]);
      steps.push([mode === 0 ? 'If someone offered the option at a price outside the band, there would be arbitrage: selling it at a higher price with the portfolio hedging from above, buying it at a lower price with the one hedging from below. A price inside the band is not an arbitrage in itself, but the choice is no longer decided by the model but by the market (the risk preferences of investors). Set K below 90: the option is in the money in all three states, the payoff S − K is a linear function of the share price, so it can be replicated with the bond and the share (it is attainable), and the band shrinks to a single point: every martingale measure prices an attainable claim in the same way.' : 'Switch back to three outcomes: the point stretches into a segment, and the price into a band. The difference is the middle state, which one share and one bond can no longer cover separately.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 5. Teljessé tétel egy opcióval ----------
  function vizCompl(root) {
    const f = frame(root, 'Replication in the trinomial market with two and with three assets', 'We try to produce a target claim. With two assets (bond, share) only the best approximation can be achieved (least squares): the error is not zero, the claim is not attainable. If a call option with strike K₂ can be traded too, the three payoff vectors span the space: the replication is exact, and the price is unique. The market price of the option is given by a measure chosen from the segment of martingale measures. S(0) = 100, b = 20%, c = 2%, a = −10%, r = 5%.');
    let assets = 1, target = 0;
    modeButtons(f, ['Bond + share', 'Bond + share + call'], i => { assets = i; upd(); }, 1);
    modeButtons(f, ['Target: put (K = 105)', 'Target: digital (10 if S > 100)', 'Target: straddle (K = 102)'], i => { target = i; upd(); });
    const sL = slider(f.ctr, { label: 'The market\'s measure on the segment (0: one end, 1: the other end)', min: 0.05, max: 0.95, step: 0.05, value: 0.5, format: n2 }, upd);
    const sK2 = slider(f.ctr, { label: 'Strike K₂ of the traded call', min: 100, max: 118, step: 1, value: 100, format: n0 }, upd);
    const b = 0.2, c = 0.02, a = -0.1, r = 0.05, R = 1 + r, S = [100 * (1 + b), 100 * (1 + c), 100 * (1 + a)], NAMES = ['up', 'mid', 'down'];
    const solve3 = (M, y) => { // Cramer-szabály 3×3
      const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const D = det(M); return { D, x: [0, 1, 2].map(k => det(M.map((row, i) => row.map((v, j) => (j === k ? y[i] : v)))) / D) };
    };
    function upd() {
      const lam = sL.value, K2 = sK2.value;
      // a martingálmértékek szakaszának végpontjai: q_d = 0 és q_m = 0
      const e0 = [(r - c) / (b - c), 1 - (r - c) / (b - c), 0], ps = (r - a) / (b - a), e1 = [ps, 0, 1 - ps], q = e0.map((v, i) => (1 - lam) * v + lam * e1[i]);
      const tgt = S.map(s => (target === 0 ? Math.max(105 - s, 0) : target === 1 ? (s > 100 ? 10 : 0) : Math.abs(s - 102)));
      const call = S.map(s => Math.max(s - K2, 0)), callPrice = q.reduce((acc, qi, i) => acc + qi * call[i], 0) / R;
      let w, rep, cost, D = null;
      if (assets === 1) {
        const sol = solve3(S.map((s, i) => [R, s, call[i]]), tgt); D = sol.D; w = sol.x; rep = S.map((s, i) => w[0] * R + w[1] * s + w[2] * call[i]); cost = w[0] + w[1] * 100 + w[2] * callPrice;
      } else {
        // legkisebb négyzetek: (X'X)w = X'y, X = [R, s]
        const X = S.map(s => [R, s]), a11 = X.reduce((acc, x) => acc + x[0] * x[0], 0), a12 = X.reduce((acc, x) => acc + x[0] * x[1], 0), a22 = X.reduce((acc, x) => acc + x[1] * x[1], 0);
        const b1 = X.reduce((acc, x, i) => acc + x[0] * tgt[i], 0), b2 = X.reduce((acc, x, i) => acc + x[1] * tgt[i], 0), det = a11 * a22 - a12 * a12;
        w = [(a22 * b1 - a12 * b2) / det, (a11 * b2 - a12 * b1) / det, 0]; rep = S.map(s => w[0] * R + w[1] * s); cost = w[0] + w[1] * 100;
      }
      const err = Math.sqrt(rep.reduce((acc, v, i) => acc + (v - tgt[i]) ** 2, 0));
      const eq = q.reduce((acc, qi, i) => acc + qi * tgt[i], 0) / R;
      const ser = [];
      S.forEach((s, i) => { const x = i * 2; ser.push({ type: 'segment', from: [x - 0.3, 0], to: [x - 0.3, tgt[i]], color: C2, width: 22 }, { type: 'segment', from: [x + 0.3, 0], to: [x + 0.3, rep[i]], color: C1, width: 22 }); });
      ser.push({ type: 'hline', value: 0, color: MUTED, dash: '' });
      const all = tgt.concat(rep), yLo = Math.min(0, ...all) - 1, yHi = Math.max(...all) * 1.2 + 1;
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-1, 5], label: 'State: up (left), mid, down (right)', ticks: 3, format: v => { const k = Math.round(v / 2); return Math.abs(v - 2 * k) < 1e-9 && k >= 0 && k <= 2 ? NAMES[k] : ''; } }, y: { domain: [yLo, yHi], label: 'Payoff', format: n0 },
        legend: [{ label: 'target claim', color: C2 }, { label: assets === 1 ? 'replicating portfolio' : 'best approximation', color: C1 }], series: ser, tooltip: () => '' });
      f.out.innerHTML = `<span>Error (Euclidean): <b>${n3(err)}</b></span><span>${assets === 1 ? 'Exact replication, price' : 'The price of the approximating portfolio'}: <b>${n3(cost)}</b></span><span>Measure: q = (<b>${q.map(n3).join('; ')}</b>)</span>${assets === 1 ? `<span>Market price of the call: <b>${n3(callPrice)}</b></span>` : ''}`;
      const steps = [['The market “chooses” a point from the segment of martingale measures (the slider); this also gives the price of the traded option:', String.raw`q = ${F(1 - lam, 2)}\cdot(${e0.map(v => F(v, 3)).join(', ')}) + ${F(lam, 2)}\cdot(${e1.map(v => F(v, 3)).join(', ')}) = (${q.map(v => F(v, 3)).join(', ')})`],
        ['The payoff of the target claim in the three states:', String.raw`f = (${tgt.map(v => F(v)).join(',\ ')})`]];
      if (assets === 1) {
        steps.push([`The payoff matrix of the three assets (columns: bond, share, call K₂ = ${n0(K2)}) and the system of linear equations for the weights w. The determinant ${Math.abs(D) > 1e-9 ? 'is not zero, so the solution is unique' : 'is zero: the call does not give a new direction'}:`, String.raw`\begin{pmatrix} ${R.toFixed(2).replace('.', '.')} & ${F(S[0])} & ${F(call[0])} \\ ${R.toFixed(2).replace('.', '.')} & ${F(S[1])} & ${F(call[1])} \\ ${R.toFixed(2).replace('.', '.')} & ${F(S[2])} & ${F(call[2])} \end{pmatrix} w = f, \qquad \det = ${F(D, 2)}, \qquad w = (${w.map(v => F(v, 4)).join(',\ ')})`]);
        steps.push(['The price of the replicating portfolio is the product of the weights and today\'s prices; this equals the discounted expected payoff under the chosen measure, because the measure prices all three assets correctly:', String.raw`${F(w[0], 4)}\cdot 1 + ${pr(w[1], 4)}\cdot 100 + ${pr(w[2], 4)}\cdot ${F(callPrice, 3)} = ${F(cost, 3)} = \mathbb{E}_Q\big[f\big]/(1+r) = ${F(eq, 3)}`]);
        steps.push(['Move the slider of the measure: the price of the call changes, and with it the price of the target claim, but the replication is always exact. In a complete market the price of one option determines the prices of the others. If K₂ ≥ 102, the call pays only in the “up” state; the payoff vector remains independent even then, as long as it is not zero.', null]);
      } else {
        steps.push(['The payoff vectors of the two assets: bond (1.05; 1.05; 1.05) and share (120; 102; 90). These span only a plane in the three-dimensional space; we project the target onto this plane (least squares):', String.raw`w = (X^\top X)^{-1}X^\top f = (${F(w[0], 4)},\ ${F(w[1], 4)}), \qquad \text{approximation: } (${rep.map(v => F(v)).join(',\ ')})`]);
        steps.push(['The error is not zero, so the claim is not attainable: the market is not complete. Its price is therefore not a single number: it depends on the choice of the martingale measure (with the slider), which gives a price band:', String.raw`\|f - Xw\| = ${F(err, 3)}, \qquad \mathbb{E}_Q[f]/(1+r) = ${F(eq, 3)}\ \text{(with the chosen Q)}`]);
      }
      explain(f.calc, null, steps);
    }
    upd();
  }

  KT.topicsEn['pfm/alaptetel'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        S0set: ['Σ₀', 'The set of the final capitals attainable from 0 initial capital with a self-financing strategy; a linear subspace.'], S1set: ['Σ₁', 'The set of non-negative variables with an expected value of at least 1; convex.'], S2set: ['Σ₂', 'The subspace of the variables with expected value 0 under Q*.'],
        Q: ['Q', 'A probability measure; a martingale measure if S(t)/B(t) is a martingale under it and it is equivalent to P.'], Qs: ['Q*, Q**', 'Martingale measures (two in the proof of the second fundamental theorem, which we show to be equal).'],
        q: ['q, q_i', 'The vector of the measure Q on a finite Ω: q_i = Q(ω_i) > 0, Σq_i = 1.'], qu: ['q_u, q_m, q_d', 'The martingale measure probabilities of the trinomial model (up, mid, down).'],
        EQ: ['𝔼_Q', 'Expected value under Q; on a finite Ω a scalar product: ⟨X, q⟩.'], Es: ['𝔼*, 𝔼**', 'Expected value under Q* and Q**, respectively.'], E: ['𝔼', 'Expected value (under P).'], ell: ['ℓ', 'Separating linear functional: 0 on Σ₀, positive on Σ₁.'],
        chi: ['χ_A', 'The indicator of the event A.'], om: ['ω_i, Ω', 'The elementary outcomes (paths) and their set; |Ω| = d < ∞.'], V: ['V_π(t)', 'The value of the strategy π at t.'], Vt: ['Ṽ(t)', 'Discounted value process.'],
        St: ['S̃(t)', 'Discounted share price: S(t)/B(t).'], S: ['S(t)', 'Share price.'], B: ['B(t)', 'Bond price.'], bt: ['β(t), β̄(t)', 'Bond holding (in the original and in the cut-off strategy).'], gm: ['γ(t), γ̄(t)', 'Share holding.'],
        al: ['α(s)', 'The coefficient of the martingale representation.'], m: ['Δm(s)', 'The increment of the discounted share price: S̃(s) − S̃(s − 1).'], M: ['M(t)', 'A Q*-martingale.'], tau: ['τ, τ_A', 'Stopping time; τ_A = t on A, T otherwise.'],
        Y: ['Y(t)', 'An adapted, integrable process (in the martingale criterion).'], x: ['x', 'The last negative value (cutting off), or a vector perpendicular to Σ₀ (second fundamental theorem).'], t0: ['t₀', 'The last time when the value is negative with positive probability.'],
        r: ['r', 'Interest rate.'], a: ['a', 'The smallest return.'], b: ['b', 'The largest return.'], fT: ['f_T', 'Contingent claim.'], ft: ['f̃_T', 'Discounted claim.'], C: ['C_{f_T}', 'The price of the claim.'],
        ps: ['p*, q*', 'The binary martingale measure: (r − a)/(b − a) and (b − r)/(b − a).'], Su: ['S_u, S_m, S_d', 'The possible prices of the trinomial model (up, mid, down).'], fu: ['f_u, f_m, f_d', 'The payoff in the three states.'],
        SF: ['SF', 'The set of self-financing strategies.'], pi: ['π, π̄', 'The strategy, and the cut-off (strong arbitrage) strategy.'],
      },
      symbols: [
        [String.raw`\\Sigma_0`, 'S0set'], [String.raw`\\Sigma_1`, 'S1set'], [String.raw`\\Sigma_2`, 'S2set'], [String.raw`Q\^\{\*\*\}|Q\^\*`, 'Qs'], [String.raw`\\mathbb\{E\}_Q`, 'EQ'], [String.raw`\\mathbb\{E\}\^\{\*\*\}|\\mathbb\{E\}\^\*`, 'Es'], [String.raw`\\mathbb\{E\}(?![_^])`, 'E'],
        [String.raw`(?<![A-Za-z\\{_])Q(?![A-Za-z^_])`, 'Q'], [String.raw`q_(?:u|m|d)(?![A-Za-z])`, 'qu'], [String.raw`q_i|q\^\{\*\*\}|(?<![A-Za-z\\{_])q(?=\s*[\\,)\-=])`, 'q'], [String.raw`\\ell(?![A-Za-z])`, 'ell'], [String.raw`\\chi_(?:A|\{\\bar A\}|\{\\\{[^}]*\\\}\})`, 'chi'],
        [String.raw`\\omega_(?:i|1|d)`, 'om'], [String.raw`V_(?:\\pi|\{\\pi_X\}|\{\\bar\\pi\}|\\gamma)(?:\((?:t|0|T|1|t_0)\))?`, 'V'], [String.raw`\\tilde\{V\}(?:_\\pi)?(?:\((?:t|0|T)\))?`, 'Vt'], [String.raw`\\tilde\{S\}(?:\((?:t|s|s-1)\))?`, 'St'],
        [String.raw`(?<![A-Za-z\\{_])S\((?:t|0|T|\\tau|s|s-1|t_0)\)`, 'S'], [String.raw`(?<![A-Za-z\\{_])B\((?:t|0|T|\\tau|t_0|s)\)`, 'B'], [String.raw`\\bar\\beta\(t\)|\\beta\((?:t|t_0\+1)\)`, 'bt'], [String.raw`\\bar\\gamma\(t\)|\\gamma\((?:t|t_0\+1)\)`, 'gm'],
        [String.raw`\\alpha\(s\)`, 'al'], [String.raw`\\Delta m\(s\)`, 'm'], [String.raw`(?<![A-Za-z\\{_])M\((?:t|T)\)|M_0`, 'M'], [String.raw`\\tau_A|\\tau(?![A-Za-z])`, 'tau'], [String.raw`(?<![A-Za-z\\{_])Y\((?:t|0|T|\\tau_A)\)`, 'Y'], [String.raw`t_0`, 't0'],
        [String.raw`f_T|f_\{T\}`, 'fT'], [String.raw`\\tilde\{f\}_T`, 'ft'], [String.raw`C_\{f_T\}`, 'C'], [String.raw`p\^\*|q\^\*(?!\*)`, 'ps'], [String.raw`S_(?:u|m|d)`, 'Su'], [String.raw`f_(?:u|m|d)`, 'fu'], [String.raw`\\text\{SF\}`, 'SF'], [String.raw`\\bar\\pi|\\pi(?![A-Za-z])`, 'pi'],
      ],
      terms: [
        ['strong arbitrage', 'Strong arbitrage', 'It starts from 0, is never negative, and is positive at the end with positive probability.'], ['weak arbitrage', 'Weak arbitrage', 'It starts from 0, is non-negative at the end and positive in expectation; it may be negative on the way.'],
        ['arbitrage', 'Arbitrage', 'Risk-free profit without initial capital.'], ['martingale measure', 'Martingale measure', 'A measure equivalent to P under which discounted prices are martingales.'],
        ['equivalent measure', 'Equivalent measures', 'The same events have zero probability; on a finite Ω: every path has a positive weight in both.'], ['complete market', 'Complete market', 'Every claim can be replicated with a self-financing strategy.'],
        ['attainable', 'Attainable claim', 'A payoff that can be produced exactly as the final capital of a self-financing strategy.'], ['admissible', 'Admissible strategy', 'Its value is non-negative throughout (with probability 1).'],
        ['separating', 'Separation', 'A hyperplane (linear functional) can be placed between a disjoint subspace and convex set.'], ['linear subspace', 'Linear subspace', 'A set through the origin, closed under addition and multiplication by scalars.'],
        ['trinomial', 'Trinomial (ternary) model', 'Three possible returns per step: an incomplete market with one share.'], ['hedging from above', 'Hedging from above (superreplication)', 'A portfolio giving at least the payoff in every state; the cheapest such price is the upper end of the price band.'],
        ['price band', 'Arbitrage-free price band', 'The interval of the possible arbitrage-free prices of a claim that is not attainable.'], ['numéraire', 'Numéraire', 'The asset in whose units we measure prices.'],
        ['self-financing', 'Self-financing strategy', 'The value of the portfolio does not change when it is rearranged.'], ['predictable', 'Predictable process', '𝓕_{t−1}-measurable for every t.'], ['stopping time', 'Stopping time', '{τ ≤ t} ∈ 𝓕_t for every t.'],
        ['indicator', 'Indicator', 'χ_A = 1 on the event A, 0 otherwise.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizGeo(c.querySelector('#viz-geo')); vizTri(c.querySelector('#viz-tri')); vizCompl(c.querySelector('#viz-compl'));
      wireJumps(c);
    },
  };
})();
