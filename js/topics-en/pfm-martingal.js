/* English version of js/topics/pfm-martingal.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s, niceDn = (v, s) => Math.floor(v / s) * s;
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));
  const sgn = (v, d = 2) => (v < 0 ? `- ${F(-v, d)}` : `+ ${F(v, d)}`);

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    repl: { w: 900, h: 300, aria: 'Selling and replicating a call option at time 0',
      nodes: { V: party(125, 70, 'Buyer of the option', 'call, K = 100, T = 3', 'mkt', 200), E: party(450, 70, 'Seller of the option', 'replicates: γ(1), β(1)', 'me', 220), K: party(785, 70, 'Bank (bond)', 'B(t) = 1.05ᵗ', 'bank', 180), R: party(450, 235, 'Stock market', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'V', to: 'E', label: 'premium C = 17.45', color: 'c3', lane: -1 }, { from: 'E', to: 'V', label: 'T-ben: (S(3) − 100)⁺', color: 'c2', lane: -1 },
        { from: 'K', to: 'E', label: 'loan 59.95 (β(1) < 0)', color: 'c1', lane: -1 }, { from: 'E', to: 'K', label: 'repayment at T', color: 'c4', lane: -1 },
        { from: 'E', to: 'R', label: '0.774 shares: 77.40', color: 'c4' }],
      caption: 'At time 0 the seller receives the fair price (17.45), takes out a loan of 59.95, and from the sum of the two, 77.40, buys γ(1) = 0.774 shares. No money is left over and none is missing: 17.45 + 59.95 = 77.40. In every period the seller adjusts the share and the loan according to the α(t) given by the martingale representation, and at expiry the value of the portfolio is exactly the payoff.' },
    replcf: { type: 'cf', n: 3, w: 760, rowH: 128, left: 210, right: 80, ticks: ['0', '1', '2', '3'],
      rows: [{ name: 'The option', sub: 'premium (+), payoff (−)', flows: [{ t: 0, v: 17.45, text: '+17.45' }, { t: 3, v: -29.6, text: '−29.60' }] },
        { name: 'Share', sub: 'purchase (−), sale (+)', flows: [{ t: 0, v: -77.4, text: '−77.40' }, { t: 1, v: -22.68, text: '−22.68' }, { t: 2, v: 5.33, text: '+5.33' }, { t: 3, v: 118.4, text: '+118.40' }] },
        { name: 'Bond (loan)', sub: 'drawdown (+), repayment (−)', flows: [{ t: 0, v: 59.95, text: '+59.95' }, { t: 1, v: 22.68, text: '+22.68' }, { t: 2, v: -5.33, text: '−5.33' }, { t: 3, v: -88.8, text: '−88.80' }] }],
      caption: 'The cash flows of the seller of the option on the up–down–up path (S: 100 → 120 → 108 → 129.6; a = −10%, b = 20%, r = 5%, K = 100). At every time the three rows add up to zero: at time 0 the premium and the loan cover the purchase of the shares, on the way share purchases are paid for by borrowing and the proceeds of sales are used for repayment (self-financing), and at expiry the seller repays the loan from the sale of the shares and pays the buyer. On the tree below you can follow this along any path.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 2</p>
  <h1>The martingale measure in the binary market: the price as a risk-neutral expected value</h1>
  <p class="hero-lead">In the previous chapter we defined the fair price as the smallest hedging capital. Now we show how it can be calculated: there is an artificial probability, the martingale measure, under which the discounted share price and the discounted value of every self-financing strategy are martingales, that is, they “do not change in expectation”. Under this measure the price of a derivative is simply the expected value of the discounted payoff, and the hedging strategy is given by the martingale representation.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{p^* = \frac{r-a}{b-a}}, \qquad \htmlClass{c-prem}{C_{f_T} = \mathbb{E}^*\big[(1+r)^{-T}f_T\big]}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>martingale measure: the probability with which the price steps up</span><span><i class="c-prem-bg"></i>fair price: the expected value of the discounted payoff under P*</span></div>
  </div>
  <ol class="story">
    <li><a href="#m-feltetel"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 H110" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M10 32 L30 20 L50 40 L70 26 L90 44 L110 30" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>1. Martingale</b><span>no change in expectation</span></a></li>
    <li><a href="#m-mertek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 32 L90 12 M20 32 L90 52" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="20" cy="32" r="5" fill="var(--hero-accent)"/><text x="96" y="16" font-size="12" fill="var(--hero-accent)">p*</text></svg><b>2. The p* measure</b><span>E*ρ = r</span></a></li>
    <li><a href="#m-elegseg"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="16" y="18" width="36" height="30" fill="currentColor" opacity=".45"/><path d="M58 33 H74" stroke="var(--hero-accent)" stroke-width="2.5"/><rect x="78" y="18" width="26" height="30" fill="var(--hero-accent)"/></svg><b>3. Sufficiency</b><span>E* is enough for a hedge</span></a></li>
    <li><a href="#m-repr"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 L45 16 L80 8 M45 16 L80 24 M10 32 L45 48 L80 40 M45 48 L80 56" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>4. Replication</b><span>α(t) → γ(t), β(t)</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#m-hatter">Theory</a><a href="#m-feltetel">Martingale</a><a href="#m-mertek">p* measure</a><a href="#m-diszk">Discounted value</a><a href="#m-elegseg">Sufficiency lemma</a><a href="#m-repr">Representation</a><a href="#m-p">Independent of p</a><a href="#m-folyamat">Process</a><a href="#m-hibak">Mistakes</a><a href="#m-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="m-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>From the previous chapter</b><i>a reminder</i><p>In the market there is a risk-free bond $B(t) = (1+r)^t B(0)$ and a share $S(t) = (1+\rho(t))S(t-1)$; in the binary market the returns ρ(t) are independent and take the value a or b, $-1 \lt a \lt r \lt b$. The strategy $\pi = (\beta(t), \gamma(t))$ is predictable, the value process is $V(t) = \beta(t)B(t) + \gamma(t)S(t)$, and with self-financing $\Delta V(t) = rV(t-1) + \gamma(t)S(t-1)(\rho(t) - r)$.</p></div>
  <div><b>Conditional expectation</b><i>the best forecast</i><p>$\mathbb{E}(X \mid \mathcal{F}_t)$ is the best forecast of X on the basis of the information known up to t. It is itself a random variable: it depends on the past prices. For example, if we already know that the price has stepped up twice so far, it is the expected value of tomorrow's price calculated from this state.</p></div>
  <div><b>Martingale</b><i>a fair game</i><p>An adapted process X(t) is a martingale if the conditional expectation of its next value is its present value: $\mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) = X(t-1)$. Intuitively: the winnings in a fair game, in which, even knowing the past, neither a gain nor a loss is to be expected.</p></div>
  <div><b>Martingale difference</b><i>the increment</i><p>The increment of a martingale, $\Delta X(t) = X(t) - X(t-1)$, for which $\mathbb{E}(\Delta X(t) \mid \mathcal{F}_{t-1}) = 0$. A process is a martingale exactly when its increments are martingale differences.</p></div>
  <div><b>Super- and submartingale</b><i>falling, rising</i><p>It is a supermartingale if it decreases in expectation: $\mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) \le X(t-1)$; a submartingale if it increases in expectation. In a casino the wealth of the player is a supermartingale. We will need them for American options (next chapter).</p></div>
  <div><b>Probability measure</b><i>the weights of the events</i><p>It tells how probable each event is. On the same Ω (on the same price paths) several measures can be defined: the “physical” P (the real or subjective frequency) and a mathematical auxiliary measure, P*. Changing the measure does not change the paths, only their weights.</p></div>
  <div><b>Equivalent measures</b><i>the same impossible events</i><p>P and P* are equivalent if the same events are impossible under both. In the binary market this means that every path has a positive probability under both measures, that is, $0 \lt p \lt 1$ and $0 \lt p^* \lt 1$. So what is true “in every outcome” under P* is also true under P.</p></div>
  <div><b>Discounting, numéraire</b><i>the unit of measurement</i><p>The discounted price is $\tilde{S}(t) = S(t)/B(t)$: we measure the price not in forints but in units of the bond. The quantity we divide by (here the bond) is the numéraire (the asset used as a unit). Discounting filters out the time value of money, so only the risky part remains.</p></div>
  <div><b>Martingale measure</b><i>risk-neutral measure</i><p>The measure P* under which the discounted share price is a martingale. It is also called the risk-neutral measure, because under it the expected return of every asset is the risk-free interest rate, as if investors were indifferent to risk.</p></div>
  <div><b>Basic martingale</b><i>m(t)</i><p>$m(t) = \sum_{s=1}^{t}(\rho(s) - r)$: the sum of the returns of the share in excess of the interest rate. Under P* it is a martingale, and in the binary market every other martingale can be “built” from it.</p></div>
  <div><b>Replicating strategy</b><i>exact hedge</i><p>A self-financing strategy whose value at expiry is exactly the payoff in every outcome (in the previous chapter: minimal hedge). If it exists, its initial capital is the fair price of the claim.</p></div>
</div>

<h3>A little history</h3>
<p>The word “martingale” was originally the name of an 18th-century French gambling strategy: after a loss double the stake, and at the first win all your losses come back with a profit of one unit. The strategy would work only with infinite capital and time, but the name has stayed. In probability theory Jean Ville was the first to use it, in 1939, for processes describing a fair game; Paul Lévy had studied similar sequences even earlier, and the theory was built by Joseph Doob (Stochastic Processes, 1953). It was brought into finance by Harrison and Kreps (1979) and then Harrison and Pliska (1981): they showed that arbitrage-free prices are exactly the discounted expected values under some martingale measure, and that hedging comes from the martingale representation. The Cox–Ross–Rubinstein binomial model (1979) showed the same in the binary market with elementary tools; we too build the theory in this market before moving to continuous time (Wiener process, Girsanov's theorem).</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Risk goes into the measure</strong><p>Under P* every asset grows in expectation at the interest rate, however risky it is. The risk premium has not disappeared: it is built into the fact that P* gives the paths weights different from the real ones.</p></div>
  <div class="tile t2"><strong>The price is an expected value</strong><p>The fair price is the expected value of the discounted payoff under P*. For this we do not need to know how large the real p is: it is enough to know the possible returns (a, b) and the interest rate.</p></div>
  <div class="tile t3"><strong>The hedge also comes out of it</strong><p>The coefficient α(t) in the representation of the martingale $M(t) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_t)$, made up of conditional expectations, tells how many shares have to be held.</p></div>
</div>

<details class="derive"><summary>Derivation: where p* comes from, and why the basic martingale and the discounted value process are martingales</summary>
<p><b>1. Determining p*.</b> We want the discounted share price to be a martingale: $\mathbb{E}^*(\tilde{S}(t) \mid \mathcal{F}_{t-1}) = \tilde{S}(t-1)$. Since $\tilde{S}(t) = \tilde{S}(t-1)\,\dfrac{1+\rho(t)}{1+r}$, and $\tilde{S}(t-1)$ is known, this is equivalent to $\mathbb{E}^*(1 + \rho(t)) = 1 + r$, that is, the expected return of the share is the interest rate:</p>
$$\mathbb{E}^*\rho(t) = p^*b + (1-p^*)a = r \quad\Longrightarrow\quad p^* = \frac{r-a}{b-a}, \qquad q^* = 1 - p^* = \frac{b-r}{b-a}$$
<p>The condition $a \lt r \lt b$ guarantees exactly that $0 \lt p^* \lt 1$, so P* is a genuine probability measure equivalent to P. The solution is unique: in the binary market there is a single martingale measure.</p>
<p><b>2. The basic martingale is a martingale.</b> $\Delta m(t) = \rho(t) - r$, and</p>
$$\mathbb{E}^*(\Delta m(t) \mid \mathcal{F}_{t-1}) = \mathbb{E}^*(\rho(t) - r \mid \mathcal{F}_{t-1}) = \mathbb{E}^*(\rho(t)) - r = bp^* + aq^* - r = 0$$
<p>In the middle step we could drop the condition because $\mathcal{F}_{t-1}$ is generated by the returns $\rho(1), \dots, \rho(t-1)$, and ρ(t) is independent of these; the conditional expectation of an independent variable is its ordinary expected value.</p>
<p><b>3. The discounted value of a self-financing strategy is a martingale.</b> Let $\tilde{V}(t) = V(t)/B(t)$. Using the decomposition of the previous chapter</p>
$$\Delta\tilde{V}(t) = \frac{V(t)}{B(t)} - \frac{V(t-1)}{B(t-1)} = \frac{V(t) - (1+r)V(t-1)}{B(t)} = \frac{\Delta V(t) - rV(t-1)}{B(t)} = \frac{\gamma(t)S(t-1)(\rho(t) - r)}{B(t)}$$
<p>Its conditional expectation under P*: γ(t) can be taken out because it is predictable (that is, $\mathcal{F}_{t-1}$-measurable), S(t−1) too because it is adapted, and B(t) is not random; what remains is the conditional expectation of the increment of the basic martingale, that is, 0:</p>
$$\mathbb{E}^*(\Delta\tilde{V}(t) \mid \mathcal{F}_{t-1}) = \frac{\gamma(t)S(t-1)}{B(t)}\,\mathbb{E}^*(\rho(t) - r \mid \mathcal{F}_{t-1}) = 0$$
<p>A useful rewriting: $\dfrac{S(t-1)(\rho(t) - r)}{B(t)} = \tilde{S}(t) - \tilde{S}(t-1)$, so $\Delta\tilde{V}(t) = \gamma(t)\Delta\tilde{S}(t)$. In discounted units the change in the value of the portfolio comes only from the share, and $\tilde{V}(t) = \tilde{V}(0) + \sum_{s \le t}\gamma(s)\Delta\tilde{S}(s)$: the “integral” of a predictable process with respect to a martingale is also a martingale.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The returns lie strictly on the two sides of the interest rate: −1 &lt; a &lt; r &lt; b.</b> This makes p* lie strictly between 0 and 1, that is, P* is a genuine measure equivalent to P. If r ≤ a or b ≤ r, no martingale measure would exist, and this is exactly the case of arbitrage (stated in general by the first fundamental theorem of asset pricing).</p>
<p><b>2. The returns are independent of each other.</b> In the proofs the step $\mathbb{E}^*(\rho(t) - r \mid \mathcal{F}_{t-1}) = \mathbb{E}^*(\rho(t) - r)$ depends on this. If the returns depended on the past, p* would depend on the state too (different in every node); the theory would work in the same way, only the formulas would be more complicated.</p>
<p><b>3. There are exactly two outcomes in every period.</b> For two outcomes two assets (bond and share) are enough for replication: this is why every martingale can be written with a single basic martingale, and why the martingale measure is unique. With three outcomes one share and one bond would no longer replicate every claim (the market is not complete), and the martingale measure would not be unique either.</p>
<p><b>4. The information is generated by the share prices.</b> $\mathcal{F}_t = \sigma(S(0), \dots, S(t)) = \sigma(\rho(1), \dots, \rho(t))$. So every $\mathcal{F}_t$-measurable quantity is a function of the past returns, and the proof of the martingale representation makes use of this.</p>
<p><b>5. The strategy is self-financing, there are no transaction costs, shares are infinitely divisible, and unlimited borrowing is possible.</b> The martingale property of the discounted value process comes from self-financing; the γ(t) of the replicating strategy is a fraction, and β(t) can be negative (a loan).</p>
<p><b>6. The interest rate is constant and not random.</b> This is why the bond can be taken as the unit of money (numéraire), and why B(t) can be taken out of the expected value.</p>
<p><b>7. The claim is of European type, with a fixed expiry T.</b> Here the time of the payoff is fixed; a path-dependent payoff is allowed, but the holder does not choose the time of exercise. American options need stopping times and the Snell envelope (next chapter).</p>
</div>
</section>

<section class="sec" id="m-feltetel">
<h2><span class="num">1</span>Conditional expectation and martingale</h2>
<p>The single tool of martingale theory is conditional expectation, and the proofs always use the same five properties. It is worth knowing them by heart, because every derivation is made up of these steps.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">What is known is itself</span>$$X\ \mathcal{F}_t\text{-measurable} \ \Rightarrow\ \mathbb{E}(X \mid \mathcal{F}_t) = X$$<p>If we already know the value of X at t, its best forecast is itself.</p></div>
  <div class="fcard"><span class="flabel">What is known can be taken out</span>$$\mathbb{E}(YX \mid \mathcal{F}_t) = Y\,\mathbb{E}(X \mid \mathcal{F}_t)$$<p>If Y is $\mathcal{F}_t$-measurable, it behaves as a constant in the conditional expectation. This is how we take out γ(t) and S(t−1).</p></div>
  <div class="fcard"><span class="flabel">Independent information does not help</span>$$X \perp \mathcal{F}_t \ \Rightarrow\ \mathbb{E}(X \mid \mathcal{F}_t) = \mathbb{E}X$$<p>If X is independent of the past, knowing the past does not improve the forecast. This is how we drop the condition for $\rho(t)$.</p></div>
  <div class="fcard"><span class="flabel">Tower rule</span>$$\mathcal{F}_s \subseteq \mathcal{F}_t \ \Rightarrow\ \mathbb{E}\big(\mathbb{E}(X \mid \mathcal{F}_t) \mid \mathcal{F}_s\big) = \mathbb{E}(X \mid \mathcal{F}_s)$$<p>Forecasting first in more detail and then more coarsely is the same as forecasting coarsely at once. This is what makes $M(t) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_t)$ a martingale.</p></div>
  <div class="fcard"><span class="flabel">Its expected value is the expected value</span>$$\mathbb{E}\big(\mathbb{E}(X \mid \mathcal{F}_t)\big) = \mathbb{E}X$$<p>A special case of the tower rule (with the trivial σ-algebra). From this: the expected value of a martingale is constant, $\mathbb{E}X(t) = X(0)$.</p></div>
  <div class="fcard"><span class="flabel">Martingale</span>$$\mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) = X(t-1)$$<p>Equivalently: $\mathbb{E}(\Delta X(t) \mid \mathcal{F}_{t-1}) = 0$. A martingale is not a constant process: it fluctuates, it just has no “direction”.</p></div>
</div>
<p>In the binary market conditional expectation is very concrete: standing in a node, $\mathbb{E}^*(X(t) \mid \mathcal{F}_{t-1}) = p^*X_{\text{up}} + q^*X_{\text{down}}$, where $X_{\text{up}}$ and $X_{\text{down}}$ are the two possible values of the next step from the same node. The martingale property is therefore a weighted average node by node: the value in every node is the average of its two successors weighted by p*.</p>
</section>

<section class="sec" id="m-mertek">
<h2><span class="num">2</span>The basic martingale and the martingale measure</h2>
<p>Let us define the <b>basic martingale</b>: $m(t) = \sum_{s=1}^{t}(\rho(s) - r)$, with increment $\Delta m(t) = \rho(t) - r$. This is the sum of the returns of the share above the interest rate. Under the physical P it grows in expectation (if $\mathbb{E}\rho \gt r$, that is, if the share pays a risk premium), so under P it is not a martingale. We look for the measure P* under which it is.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Martingale measure</span>$$P^*(\rho(t) = b) = p^* = \frac{r-a}{b-a}, \qquad P^*(\rho(t) = a) = q^* = \frac{b-r}{b-a}$$<p>Then $\mathbb{E}^*\rho(t) = bp^* + aq^* = r$: under P* the expected return of the share is the risk-free interest rate.</p></div>
  <div class="fcard"><span class="flabel">Statement</span>$$m(t)\ \text{ is }\ \mathcal{F}_t\text{-martingale } P^* \text{ under}$$<p>Because $\mathbb{E}^*(\Delta m(t) \mid \mathcal{F}_{t-1}) = \mathbb{E}^*\rho(t) - r = 0$, and ρ(t) is independent of the past.</p></div>
  <div class="fcard"><span class="flabel">Numerical example</span>$$a = -10\%,\ b = 20\%,\ r = 5\%:\quad p^* = \frac{0.05 + 0.10}{0.30} = 0.5$$<p>Check: $0.5\cdot 20\% + 0.5\cdot(-10\%) = 5\%$. In reality the probability of an up step may well be 0.7; this is not needed for pricing.</p></div>
</div>
<p><b>What makes it “risk-neutral”?</b> A risk-neutral investor looks only at the expected return and not at the risk; in such a world the expected return of every asset would be the interest rate. P* describes exactly such a world. This does not mean that investors really are risk-neutral, but that in pricing we may calculate as if they were: the effect of the risk premium is taken over by shifting the probabilities. If the physical p is larger than p*, the share in reality yields more than the interest rate; P* “takes away” this surplus by giving a smaller weight to the up step.</p>
</section>

<section class="sec" id="m-diszk">
<h2><span class="num">3</span>The discounted value process is a martingale</h2>
<p>The <b>discounted value process</b> of a strategy π is $\tilde{V}_\pi(t) = V_\pi(t)/B(t) = V_\pi(t)/\big((1+r)^tB(0)\big)$: the value in units of the bond. The notes leave B(0) general; we could also choose B(0) = 1 (this is only the choice of the unit of money), and we do so in our charts.</p>
<div class="fcard wide">$$\pi \in \text{SF} \ \Rightarrow\ \tilde{V}_\pi(t)\ \text{ is } P^*\text{-martingale}, \qquad \mathbb{E}^*\big(\tilde{S}(t) \mid \mathcal{F}_{t-1}\big) = \tilde{S}(t-1), \qquad \mathbb{E}^*\big(\tilde{V}(t) \mid \mathcal{F}_{t-1}\big) = \tilde{V}(t-1)$$<p>Whichever self-financing strategy we choose, measured in units of the bond we neither win nor lose in expectation under P*; the discounted price of the share is also a martingale (this is the strategy γ ≡ 1, β ≡ 0). The increment is $\Delta\tilde{V}(t) = \gamma(t)\Delta\tilde{S}(t)$: the “discrete stochastic integral” with respect to a martingale is again a martingale.</p></div>
<p><b>Why are we glad about this?</b> The martingale property means that, with full knowledge of the past and the present, the expected change in the present value of the asset price or of the capital is zero, no matter how risky the asset or the investment is. Under the real P this is not so, only under the artificial P*. We have transformed the risk from the price of the asset into the measure: the expected returns contain no “risk premium”, because the premium has moved into the probabilities. The simulation below uses the same random numbers for both measures and changes only when a step counts as an up step.</p>
<div class="viz" id="viz-mg"></div>
</section>

<section class="sec" id="m-elegseg">
<h2><span class="num">4</span>The sufficiency lemma and the fair price</h2>
<p>The expected value of a martingale is constant, so for any self-financing strategy $\mathbb{E}^*\tilde{V}(t) = \tilde{V}(0) = v/B(0)$. At expiry this gives $\mathbb{E}^*V(T) = (1+r)^Tv$: in risk-neutral expected value any investment is worth as much as if we had put the money into the bond. From this a statement in two directions follows.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Lower bound (necessity)</span>$$\pi\ \text{is a}\ (v, f_T)\text{-hedge} \ \Rightarrow\ v \ \ge\ \mathbb{E}^*\big[(1+r)^{-T}f_T\big]$$<p>If $V_\pi(T) \ge f_T$ in every outcome, then it also holds in expected value under P*: $(1+r)^Tv = \mathbb{E}^*V_\pi(T) \ge \mathbb{E}^*f_T$. So hedging is not possible with less capital.</p></div>
  <div class="fcard"><span class="flabel">Sufficiency lemma</span>$$v = \mathbb{E}^*\big(\tilde{f}_T\big)B(0) \ \Rightarrow\ \exists\,\pi^*\ \text{minimal}\ (v, f_T)\text{-hedge}$$<p>With this much capital, on the other hand, there is already a strategy that gives exactly $f_T$ in every outcome. The two statements together: the fair price is exactly this number.</p></div>
  <div class="fcard"><span class="flabel">Theorem: fair price and the evolution of capital</span>$$C_{f_T} = (1+r)^{-T}\,\mathbb{E}^*(f_T), \qquad V(t) = (1+r)^{t-T}\,\mathbb{E}^*(f_T \mid \mathcal{F}_t)$$<p>The value of the replicating portfolio at t is the conditional expected payoff discounted over the remaining time. This is also the fair price of the derivative at t.</p></div>
</div>
<p>Here $\tilde{f}_T = f_T/B(T)$ is the <b>discounted claim</b>, and $\mathbb{E}^*(\tilde{f}_T)B(0) = \mathbb{E}^*\big(f_T/(1+r)^T\big)$, because $B(T)/B(0) = (1+r)^T$. The proof of the lemma is constructive: it tells how to hedge.</p>
<details class="derive"><summary>Derivation: the proof of the sufficiency lemma in five steps</summary>
<p><b>The martingale.</b> Let $M(t) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_t)$. By the tower rule $\mathbb{E}^*(M(t) \mid \mathcal{F}_{t-1}) = \mathbb{E}^*\big(\mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_t) \mid \mathcal{F}_{t-1}\big) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_{t-1}) = M(t-1)$, so M is a martingale. We look for a strategy $\pi^*$ whose discounted value process is exactly M.</p>
<p><b>The strategy.</b> By the martingale representation (Section 5) $M(t) = M(0) + \sum_{s \le t}\alpha(s)\Delta m(s)$ with a predictable α. Let</p>
$$\gamma(t) = \frac{\alpha(t)B(t)}{S(t-1)}, \qquad \beta(t) = \tilde{V}(t-1) - (1+r)\alpha(t)$$
<p><b>1) It really is a strategy (predictable).</b> γ(t): α(t) is predictable, B(t) is not random, S(t−1) is $\mathcal{F}_{t-1}$-measurable. For β(t) we need $\tilde{V}(t-1)$ to be $\mathcal{F}_{t-1}$-measurable; this is true for t = 1 (V(0) is deterministic), and by induction: if β(t−1), γ(t−1) are $\mathcal{F}_{t-2}$-measurable, then $V(t-1) = \beta(t-1)B(t-1) + \gamma(t-1)S(t-1)$ is $\mathcal{F}_{t-1}$-measurable.</p>
<p><b>2) Self-financing.</b> Substituting: $\beta(t)B(t-1) + \gamma(t)S(t-1) = \big[\tilde{V}(t-1) - (1+r)\alpha(t)\big]B(t-1) + \alpha(t)B(t) = V(t-1) - \alpha(t)B(t) + \alpha(t)B(t) = V(t-1)$.</p>
<p><b>3) The discounted value process is M.</b> $V(t) = \beta(t)B(t) + \gamma(t)S(t)$; dividing by B(t) and using $S(t)/S(t-1) = 1 + \rho(t)$</p>
$$\tilde{V}(t) = \tilde{V}(t-1) - (1+r)\alpha(t) + \alpha(t)(1+\rho(t)) = \tilde{V}(t-1) + \alpha(t)(\rho(t) - r) = \tilde{V}(t-1) + \alpha(t)\Delta m(t)$$
<p>The same recursion holds for M too; if $\tilde{V}(0) = M(0)$, then by induction $\tilde{V}(t) = M(t)$ for every t. The initial equality: $M(0) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_0) = \mathbb{E}^*\tilde{f}_T = v/B(0) = \tilde{V}(0)$, because $\mathcal{F}_0$ is trivial.</p>
<p><b>4) The initial capital is v.</b> $V(0) = \tilde{V}(0)B(0) = \mathbb{E}^*(\tilde{f}_T)B(0) = v$.</p>
<p><b>5) Minimal hedge.</b> $\tilde{V}(T) = M(T) = \mathbb{E}^*(\tilde{f}_T \mid \mathcal{F}_T) = \tilde{f}_T$, because $\tilde{f}_T$ is $\mathcal{F}_T$-measurable. So $V(T) = f_T$ in every outcome.</p>
</details>
</section>

<section class="sec" id="m-repr">
<h2><span class="num">5</span>Martingale representation and the replicating strategy</h2>
<p>The key to the proof of the lemma is that every martingale of the binary market can be written as an “integral” with respect to the basic martingale. This theorem tells how many shares have to be held in a node.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Martingale representation</span>$$M(t) = M(0) + \sum_{s=1}^{t}\alpha(s)\,\Delta m(s)$$<p>Here α(s) is predictable: $\mathcal{F}_{s-1}$-measurable, so it is a function of the first s−1 returns, $\alpha(s) = g_{s-1}(\rho(1), \dots, \rho(s-1))$.</p></div>
  <div class="fcard"><span class="flabel">The coefficient in a node</span>$$\alpha(t) = \frac{h_t(\ast, b) - h_{t-1}(\ast)}{b - r} = \frac{h_t(\ast, a) - h_{t-1}(\ast)}{a - r}$$<p>$M(t) = h_t(\rho(1), \dots, \rho(t))$, and ∗ denotes the already known values $\rho(1), \dots, \rho(t-1)$. The two quotients are equal because of the martingale property.</p></div>
  <div class="fcard"><span class="flabel">The replicating strategy</span>$$\gamma(t) = \frac{\alpha(t)B(t)}{S(t-1)}, \qquad \beta(t) = \tilde{V}(t-1) - (1+r)\alpha(t)$$<p>The share holding is the well-known “delta hedge”: $\gamma(t) = \dfrac{V_{\text{up}} - V_{\text{down}}}{S_{\text{up}} - S_{\text{down}}}$, the difference between the values of the two successors divided by the difference between the prices.</p></div>
  <div class="fcard"><span class="flabel">In continuous time</span>$$M(t) = M(0) + \int_0^t a(s)\,dw(s)$$<p>The Wiener process w(s) takes over the role of the basic martingale; this is where the name “integral representation” comes from. The delta hedging of the Black–Scholes model is the counterpart of this.</p></div>
</div>
<details class="derive"><summary>Derivation: the proof of the martingale representation theorem, and why γ(t) is a delta hedge</summary>
<p><b>1. The function form.</b> M(t) is adapted, so by the function representation theorem there are functions $h_1, \dots, h_T$ such that $M(t) = h_t(\rho(1), \dots, \rho(t))$. If the statement is true, then $\Delta M(t) = \alpha(t)\Delta m(t)$, that is, $h_t(\ast, \rho(t)) - h_{t-1}(\ast) = \alpha(t)(\rho(t) - r)$, and this must hold both for ρ(t) = a and for ρ(t) = b. Dividing by (a − r) and (b − r), respectively, both sides are α(t), so the two quotients must be equal. This is what has to be shown.</p>
<p><b>2. From the martingale property.</b> $\mathbb{E}^*(M(t) - M(t-1) \mid \mathcal{F}_{t-1}) = 0$. Given $\mathcal{F}_{t-1}$, ∗ is constant and only the independent ρ(t) is random, so</p>
$$p^*h_t(\ast, b) + (1-p^*)h_t(\ast, a) = h_{t-1}(\ast) = \big[p^* + (1-p^*)\big]h_{t-1}(\ast) \ \Longrightarrow\ \frac{h_t(\ast, b) - h_{t-1}(\ast)}{1-p^*} = \frac{h_{t-1}(\ast) - h_t(\ast, a)}{p^*}$$
<p><b>3. Substituting p*.</b> $1 - p^* = (b-r)/(b-a)$ and $p^* = (r-a)/(b-a)$; (b − a) cancels, and we get exactly the equality of the two quotients. Let us define α(t) as the common value; following the calculation backwards, $\Delta M(t) = \alpha(t)\Delta m(t)$. α(t) depends only on ∗, so it is $\mathcal{F}_{t-1}$-measurable, that is, predictable.</p>
<p><b>4. Why delta?</b> From the difference of the two quotients (or by subtracting the two equations) $\alpha(t) = \dfrac{h_t(\ast, b) - h_t(\ast, a)}{b - a}$. Going back from the discounted values, $h_t = V/B(t)$, and $S(t-1)(b - a) = S_{\text{up}} - S_{\text{down}}$:</p>
$$\gamma(t) = \frac{\alpha(t)B(t)}{S(t-1)} = \frac{V_{\text{up}}(t) - V_{\text{down}}(t)}{(b-a)S(t-1)} = \frac{V_{\text{up}}(t) - V_{\text{down}}(t)}{S_{\text{up}}(t) - S_{\text{down}}(t)}$$
<p>This is the same $\gamma^*$ that we got in the previous chapter for the one-period hedge, only now in every node, with the conditional values.</p>
</details>
<h3>What does this look like in a concrete deal?</h3>
<p>A bank writes a 3-period call option (S(0) = 100, K = 100, a = −10%, b = 20%, r = 5%, p* = 0.5). The fair price is $17.45$. The replicating strategy for the first period is 0.774 shares, which the bank buys partly from the premium and partly from a loan:</p>
<div class="deal" data-deal="repl"></div>
<div class="deal" data-deal="replcf"></div>
<div class="viz" id="viz-rep"></div>
</section>

<section class="sec" id="m-p">
<h2><span class="num">6</span>Why does the price not depend on the real probability?</h2>
<p>The physical p does not influence the fair price anywhere. The reason is that the replicating strategy gives exactly the payoff on every path: however probable a path is, the hedge works on it too. The expected value of the discounted payoff under P, on the other hand, depends on p, and equals the price only if p = p*. The difference is the <b>risk premium</b>: if p &gt; p*, the holder of a call option receives more in expectation than what was paid for it, but takes risk in return; the writer, on the other hand, hedges, so for the writer this expected surplus is not a loss: it is “paid” by the return of the hedging portfolio.</p>
<div class="viz" id="viz-p"></div>
</section>

<section class="sec" id="m-folyamat">
<h2><span class="num">7</span>How does a trader price and hedge an option with the martingale method?</h2>
<ol class="steps">
  <li><span class="who">Trader, before the deal</span><b>The parameters of the model.</b> The trader estimates the returns a and b per step (in practice from the volatility, see the CRR model) and reads off the risk-free interest rate for the period, then checks that a &lt; r &lt; b.</li>
  <li><span class="who">Trader</span><b>The martingale measure.</b> The trader calculates $p^* = (r-a)/(b-a)$. There is no need to estimate the real probability of an up step.</li>
  <li><span class="who">Trader</span><b>Pricing backwards.</b> In the nodes at expiry the payoff, in every earlier node the average of the two successors weighted by p* and discounted by one period; the number obtained at the root is the fair price: $C = \mathbb{E}^*\big[(1+r)^{-T}f_T\big]$.</li>
  <li><span class="who">Trader and client</span><b>Concluding the deal.</b> The option is sold at the fair price plus a margin (to cover the costs and the model risk); the client pays the premium when the deal is concluded.</li>
  <li><span class="who">Trader, at t = 0</span><b>Building the hedge.</b> From the α(1) of the martingale representation the trader buys $\gamma(1) = \alpha(1)B(1)/S(0)$ shares and settles the difference from a loan or a deposit: $\beta(1)B(0) = C - \gamma(1)S(0)$.</li>
  <li><span class="who">Trader, at the end of every period</span><b>Rebalancing.</b> The new price becomes known; from the new α(t) of the node the trader calculates γ(t) and finances the purchase or sale of shares from the bond account. No money is put in or taken out.</li>
  <li><span class="who">Trader, at T</span><b>Settlement.</b> The value of the portfolio is exactly $f_T$; the trader liquidates it and pays the client. If the option was concluded with physical delivery, the share is handed over at the strike price.</li>
</ol>
</section>

<section class="sec" id="m-hibak">
<h2><span class="num">8</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ p* is the real probability of an up step, or the expectation of the market.</b><p class="ok">✓ It is an auxiliary measure for calculation: it gives the weighting under which discounted prices are martingales. The real p can be anything between 0 and 1.</p></div>
  <div class="bad"><b>✗ Risk-neutral pricing assumes that investors are risk-neutral.</b><p class="ok">✓ It assumes nothing about preferences. The price comes from the cost of replication; the risk-neutral measure is only a convenient way of calculating it.</p></div>
  <div class="bad"><b>✗ Under P* the share price itself is a martingale.</b><p class="ok">✓ The <b>discounted</b> price is a martingale. The share price grows in expectation at the rate r under P*: $\mathbb{E}^*(S(t) \mid \mathcal{F}_{t-1}) = (1+r)S(t-1)$.</p></div>
  <div class="bad"><b>✗ The price is $\mathbb{E}^*(f_T)$.</b><p class="ok">✓ It has to be discounted: $C = (1+r)^{-T}\mathbb{E}^*(f_T)$. The value at t is $(1+r)^{t-T}\mathbb{E}^*(f_T \mid \mathcal{F}_t)$.</p></div>
  <div class="bad"><b>✗ A martingale is a constant process, or its expected value is always zero.</b><p class="ok">✓ It fluctuates; only its conditional expected increment is zero. Its expected value is constant and equal to its initial value (not necessarily zero).</p></div>
  <div class="bad"><b>✗ α(t) is the number of shares.</b><p class="ok">✓ α(t) is the coefficient of the basic martingale (in discounted units); the number of shares is $\gamma(t) = \alpha(t)B(t)/S(t-1)$.</p></div>
  <div class="bad"><b>✗ A path-dependent claim cannot be priced with the martingale method.</b><p class="ok">✓ It can: the representation theorem works for every $\mathcal{F}_T$-measurable payoff; only the nodes of the tree cannot be merged, every path has to be followed separately.</p></div>
</div>
</section>

<section class="sec" id="m-quiz">
<h2><span class="num">9</span>Practice questions</h2>
<div class="quiz">
<details><summary>Derive p* from the condition that the discounted share price is a martingale!</summary>
<div class="ans">$\mathbb{E}^*(\tilde{S}(t) \mid \mathcal{F}_{t-1}) = \tilde{S}(t-1)\,\mathbb{E}^*(1+\rho(t))/(1+r)$, which equals $\tilde{S}(t-1)$ if $p^*b + (1-p^*)a = r$, that is, $p^* = (r-a)/(b-a)$.</div></details>
<details><summary>Why is the discounted value of a self-financing strategy a martingale under P*? Which properties do we use?</summary>
<div class="ans">$\Delta\tilde{V}(t) = \gamma(t)S(t-1)(\rho(t) - r)/B(t)$. Predictability: γ(t) can be taken out; adaptedness: S(t−1) can be taken out; independence: $\mathbb{E}^*(\rho(t) - r \mid \mathcal{F}_{t-1}) = \mathbb{E}^*\rho(t) - r = 0$. Self-financing is needed for the decomposition $\Delta V = rV(t-1) + \gamma S(t-1)(\rho - r)$.</div></details>
<details><summary>a = −10%, b = 20%, r = 5%, S(0) = 100, T = 2. What is the fair price of a European call option with strike K = 100?</summary>
<div class="ans">$p^* = 0.5$. The possible values of S(2): 144 (f = 44), 108 (f = 8, on two paths), 81 (f = 0). $\mathbb{E}^*f_2 = 0.25\cdot 44 + 0.5\cdot 8 = 15$, the fair price is $15/1.05^2 = 13.61$.</div></details>
<details><summary>What does the sufficiency lemma state, and what is its “necessity” counterpart?</summary>
<div class="ans">Sufficiency: with capital $v = \mathbb{E}^*(\tilde{f}_T)B(0)$ a minimal $(v, f_T)$-hedge exists. Necessity: the initial capital of every hedge is at least this much, because $(1+r)^Tv = \mathbb{E}^*V(T) \ge \mathbb{E}^*f_T$. Together: the fair price is $\mathbb{E}^*\big[(1+r)^{-T}f_T\big]$.</div></details>
<details><summary>How do we obtain α(t) in a node, and how does γ(t) follow from it?</summary>
<div class="ans">$\alpha(t) = (M_{\text{up}} - M(t-1))/(b-r) = (M_{\text{down}} - M(t-1))/(a-r)$, where M is the discounted value. $\gamma(t) = \alpha(t)B(t)/S(t-1)$, which equals the delta hedge: $(V_{\text{up}} - V_{\text{down}})/(S_{\text{up}} - S_{\text{down}})$.</div></details>
<details><summary>What is the value of the replicating portfolio at t? Why is this the price of the derivative at t?</summary>
<div class="ans">$V(t) = (1+r)^{t-T}\mathbb{E}^*(f_T \mid \mathcal{F}_t)$. If the derivative could be traded at a different price at t, a risk-free profit could be made with opposite positions in the replicating portfolio and the derivative.</div></details>
<details><summary>Why is the martingale measure unique in the binary market, and what would change with three possible returns?</summary>
<div class="ans">With two outcomes $\mathbb{E}^*\rho = r$ is a single equation with a single unknown (p*), as the probabilities add up to 1. With three outcomes there are two unknowns and one equation: infinitely many martingale measures, the market is not complete, not every claim can be replicated, and the arbitrage-free price can only be confined to an interval.</div></details>
<details><summary>A digital option pays 10 at T = 1 if S(1) &gt; 100. a = −10%, b = 20%, r = 5%. What is its price, and how many shares are needed for the hedge?</summary>
<div class="ans">Price: $0.5\cdot 10/1.05 = 4.76$. Hedge: $\gamma = (10 - 0)/(120 - 90) = 0.333$ shares, in the bond $4.76 - 33.33 = -28.57$ (a loan). Check: up $0.333\cdot 120 - 28.57\cdot 1.05 = 10$, down $30 - 30 = 0$.</div></details>
</div>
</section>
`;

  // ---------- 3. P és P* szimuláció ----------
  function vizMG(root) {
    const f = frame(root, 'Physical measure and martingale measure: what stays constant in expected value?', 'From the same random numbers we generate 2000 twenty-step paths in two ways: under P a step goes up with probability p, under P* with probability p*. The faint lines are 25 paths under the selected measure, the thick lines are the averages of the 2000 paths. S(0) = 100, B(0) = 1.');
    let mode = 0, meas = 0;
    modeButtons(f, ['Discounted share price S̃(t)', 'Basic martingale m(t)', 'Trend-following strategy Ṽ(t)'], i => { mode = i; upd(); });
    modeButtons(f, ['Paths under P', 'Paths under P*'], i => { meas = i; upd(); });
    const sP = slider(f.ctr, { label: 'Physical probability p (up)', min: 0.05, max: 0.95, step: 0.01, value: 0.7, format: n2 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r (per period)', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.25, max: -0.01, step: 0.01, value: -0.08, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.07, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const T = 20, N = 2000, SHOW = 25, U = []; { const g = rng(20261215); for (let i = 0; i < N; i++) { const row = []; for (let t = 0; t < T; t++) row.push(g()); U.push(row); } }
    function sim(prob, a, b, r) {
      const out = [];
      for (let i = 0; i < N; i++) {
        let S = 100, Sd = 100, m = 0, V = 100, last = 1; const pS = [100], pM = [0], pV = [100];
        for (let t = 1; t <= T; t++) {
          const up = U[i][t - 1] < prob, rho = up ? b : a, g = last ? 1 : -0.5, Sd0 = Sd;
          S *= 1 + rho; Sd = S / Math.pow(1 + r, t); m += rho - r; V += g * (Sd - Sd0); last = up ? 1 : 0;
          pS.push(Sd); pM.push(m); pV.push(V);
        }
        out.push([pS, pM, pV]);
      }
      return out;
    }
    function upd() {
      const p = sP.value, r = sR.value, a = sA.value, b = sB.value, ps = (r - a) / (b - a);
      const simP = sim(p, a, b, r), simS = sim(ps, a, b, r), show = meas ? simS : simP;
      const avg = s => Array.from({ length: T + 1 }, (_, t) => s.reduce((acc, x) => acc + x[mode][t], 0) / N);
      const mP = avg(simP), mS = avg(simS), Erho = b * p + a * (1 - p), ratio = (1 + Erho) / (1 + r);
      const theo = Array.from({ length: T + 1 }, (_, t) => (mode === 0 ? 100 * Math.pow(ratio, t) : mode === 1 ? t * (Erho - r) : null));
      const shownVals = show.slice(0, SHOW).flatMap(x => x[mode]).concat(mP, mS).filter(isFinite);
      const lo = Math.min(...shownVals), hi = Math.max(...shownVals), step = hi - lo > 200 ? 50 : hi - lo > 40 ? 10 : hi - lo > 4 ? 1 : 0.1;
      const ser = show.slice(0, SHOW).map(x => ({ type: 'line', data: x[mode].map((v, t) => [t, v]), color: fade(meas ? C1 : C2, 30), width: 1.2, hover: false }));
      if (mode < 2) ser.push({ type: 'line', data: theo.map((v, t) => [t, v]), color: C4, width: 1.6, dash: '6 4', hover: false });
      ser.push({ type: 'line', data: mP.map((v, t) => [t, v]), color: C2, width: 3 }, { type: 'line', data: mS.map((v, t) => [t, v]), color: C1, width: 3 });
      const yl = ['Discounted price S̃(t)', 'm(t)', 'Discounted value Ṽ(t)'][mode];
      draw(f.plot, { width: 760, height: 330, autoFit: false, x: { domain: [0, T], label: 'Time t', ticks: 6, format: n0 }, y: { domain: [niceDn(lo, step), niceUp(hi, step)], label: yl, format: step < 1 ? n1 : n0 },
        legend: [{ label: `average under P (p = ${n2(p)})`, color: C2 }, { label: `average under P* (p* = ${n3(ps)})`, color: C1 }].concat(mode < 2 ? [{ label: 'theoretical expected value under P', color: C4 }] : []),
        series: ser, tooltip: (pt, s) => `t = ${n0(pt[0])}: ${step < 1 ? n3(pt[1]) : n2(pt[1])}` });
      const fin = (s, k) => s.reduce((acc, x) => acc + x[k][T], 0) / N;
      f.out.innerHTML = `<span>p* = <b>${n4(ps)}</b></span><span>Average of ${['S̃(20)', 'm(20)', 'Ṽ(20)'][mode]}, P: <b>${n2(fin(simP, mode))}</b></span><span>P*: <b>${n2(fin(simS, mode))}</b></span><span>In theory P*: <b>${mode === 1 ? '0' : '100'}</b></span>`;
      const steps = [
        ['The martingale measure: the probability with which the expected return of the share is exactly the interest rate.', String.raw`p^* = \frac{r - a}{b - a} = \frac{${F(r, 3)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(ps, 4)}, \qquad \mathbb{E}^*\rho = ${F(ps, 4)}\cdot ${F(b, 2)} + ${F(1 - ps, 4)}\cdot(${F(a, 2)}) = ${F(r, 3)}`],
        [`Under the physical measure the expected return is ${Erho > r ? 'larger' : Erho < r ? 'smaller' : 'the same'} compared with the interest rate${Erho > r ? '  (the share pays a risk premium)' : ''}:`, String.raw`\mathbb{E}\rho = ${F(p, 2)}\cdot ${F(b, 2)} + ${F(1 - p, 2)}\cdot(${F(a, 2)}) = ${F(Erho, 4)}, \qquad \mathbb{E}\rho - r = ${F(Erho - r, 4)}`],
      ];
      if (mode === 0) steps.push(['In one step the discounted price changes by the factor \\((1+\\rho)/(1+r)\\); its expected value is exactly 1 under P* (martingale), but not under P. Since the steps are independent, after t steps the expected value is the product of the factors:', String.raw`\mathbb{E}\,\tilde{S}(20) = 100\cdot\Big(\frac{1 + ${F(Erho, 4)}}{1 + ${F(r, 3)}}\Big)^{20} = ${F(theo[T])}, \qquad \mathbb{E}^*\tilde{S}(20) = 100\cdot 1^{20} = 100`]);
      if (mode === 1) steps.push(['The increment of the basic martingale is ρ(t) − r; adding up the expected values:', String.raw`\mathbb{E}\,m(20) = 20\cdot(${F(Erho, 4)} - ${F(r, 3)}) = ${F(theo[T], 3)}, \qquad \mathbb{E}^*m(20) = 20\cdot(\mathbb{E}^*\rho - r) = 0`]);
      if (mode === 2) steps.push(['The strategy: if the previous step was up (and at the beginning) it holds 1 share, if it was down, −0.5 (short), the rest in the bond, self-financing. In discounted units the change in value comes only from the share, and its conditional expectation under P* is zero, because γ(t) is predictable:', String.raw`\Delta\tilde{V}(t) = \gamma(t)\,\Delta\tilde{S}(t), \qquad \mathbb{E}^*\big(\Delta\tilde{V}(t) \mid \mathcal{F}_{t-1}\big) = \gamma(t)\,\mathbb{E}^*\big(\Delta\tilde{S}(t) \mid \mathcal{F}_{t-1}\big) = 0`]);
      steps.push([`In the simulation (2000 paths) the average under P* is ${n2(fin(simS, mode))}, the theoretical one ${mode === 1 ? '0' : '100'}; the difference is the sampling error. Under P it is ${n2(fin(simP, mode))}: because of the risk premium it drifts ${fin(simP, mode) > (mode === 1 ? 0 : 100) ? 'upwards' : 'downwards'}.`, null]);
      steps.push(['Try it: set p to p*: the two averages coincide. Under P* no setting of the trend-following strategy can achieve more than the bond in expectation (the average of Ṽ stays 100); this is the practical meaning of the martingale property: a “fair game” cannot be beaten with a predictable strategy.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 5. Replikálás a nem összevont fán ----------
  function vizRep(root) {
    const f = frame(root, 'Martingale representation and replication on the three-step tree', 'Every node of the tree shows the share price (S), the value of the replicating portfolio (V = B(t)·M(t)) and the number of shares held for the next period (γ); the payoff is on the right edge. The nodes of the tree are not merged, so a path-dependent payoff can be chosen as well. Choose the path, and the calculation follows the replication step by step. B(0) = 1.');
    let kind = 0; const path = [1, 0, 1];
    const KINDS = ['Vanilla call', 'Put', 'Digital (10 if S(3) > K)', 'Lookback call', 'Asian call'];
    modeButtons(f, KINDS, i => { kind = i; upd(); });
    [0, 1, 2].forEach(k => modeButtons(f, [`step ${k + 1}: up`, `step ${k + 1}: down`], i => { path[k] = i === 0 ? 1 : 0; upd(); }, path[k] ? 0 : 1));
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.3, max: -0.01, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.11, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Strike K', min: 70, max: 140, step: 1, value: 100, format: n0 }, upd);
    const box = document.createElement('div'); box.className = 'treebox'; f.plot.appendChild(box);
    const T = 3;
    function pay(P, K) {
      const ST = P[T];
      if (kind === 0) return Math.max(ST - K, 0);
      if (kind === 1) return Math.max(K - ST, 0);
      if (kind === 2) return ST > K + 1e-9 ? 10 : 0;
      if (kind === 3) return ST - Math.min(...P);
      return Math.max(ST - P.reduce((s, x) => s + x, 0) / P.length, 0);
    }
    function upd() {
      const r = sR.value, a = sA.value, b = sB.value, K = sK.value, ps = (r - a) / (b - a), Bt = t => Math.pow(1 + r, t);
      const pathOf = (t, c) => { const P = [100]; for (let k = 0; k < t; k++) { const u = (c >> (t - 1 - k)) & 1; P.push(P[k] * (1 + (u ? b : a))); } return P; };
      const memo = {};
      const M = (t, c) => { const key = t + ':' + c; if (key in memo) return memo[key]; const v = t === T ? pay(pathOf(t, c), K) / Bt(T) : ps * M(t + 1, 2 * c + 1) + (1 - ps) * M(t + 1, 2 * c); return (memo[key] = v); };
      const alpha = (t, c) => (M(t + 1, 2 * c + 1) - M(t, c)) / (b - r), gam = (t, c) => alpha(t, c) * Bt(t + 1) / pathOf(t, c)[t];
      const codes = [0]; for (let t = 1; t <= T; t++) codes.push(codes[t - 1] * 2 + path[t - 1]);
      const W = 780, H = 560, X = t => 72 + t * (W - 150) / T, Y = (t, c) => { const span = 1 << (T - t), lo = c * span; return 34 + ((1 << T) - 1 - (lo + (span - 1) / 2)) * ((H - 68) / ((1 << T) - 1)); };
      let svg = `<svg viewBox="0 0 ${W} ${H}" style="min-width:600px" class="tree" role="img" aria-label="Three-step non-recombining binomial tree with the replicating strategy">`;
      for (let t = 0; t < T; t++) for (let c = 0; c < (1 << t); c++) [1, 0].forEach(u => {
        const on = codes[t] === c && codes[t + 1] === 2 * c + u;
        svg += `<path d="M${X(t) + 58} ${Y(t, c)} L${X(t + 1) - 58} ${Y(t + 1, 2 * c + u)}" class="tr-e${on ? ' on' : ''}"/>`;
      });
      for (let t = 0; t <= T; t++) for (let c = 0; c < (1 << t); c++) {
        const x = X(t), y = Y(t, c), on = codes[t] === c, S = pathOf(t, c)[t], V = M(t, c) * Bt(t);
        svg += `<g class="tr-n${on ? ' on' : ''}"><rect x="${x - 58}" y="${y - 29}" width="116" height="58" rx="8"/><text x="${x}" y="${y - 11}" class="tr-s">S = ${n2(S)}</text><text x="${x}" y="${y + 6}" class="tr-v">${t === T ? 'f' : 'V'} = ${n2(V)}</text>${t < T ? `<text x="${x}" y="${y + 22}" class="tr-g">γ = ${n3(gam(t, c))}</text>` : ''}</g>`;
      }
      box.innerHTML = svg + '</svg>';
      const P = pathOf(T, codes[T]), C0 = M(0, 0), fT = pay(P, K);
      f.out.innerHTML = `<span>p* = <b>${n4(ps)}</b></span><span>Fair price C = <b>${n3(C0)}</b></span><span>The chosen path: <b>${P.map(n1).join(' → ')}</b></span><span>V(3) = f₃ = <b>${n2(fT)}</b></span>`;
      const steps = [['The martingale measure and the fair price (at the root the discounted expected payoff, calculated backwards node by node as the average of the two successors weighted by p*):', String.raw`p^* = \frac{${F(r, 3)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(ps, 4)}, \qquad C = \mathbb{E}^*\big[(1+r)^{-3}f_3\big] = M(0) = ${F(C0, 3)}`]];
      let beta = 0, lastG = 0;
      for (let t = 1; t <= T; t++) {
        const c = codes[t - 1], Mt = M(t - 1, c), Mu = M(t, 2 * c + 1), Md = M(t, 2 * c), al = (Mu - Mt) / (b - r), S0 = pathOf(t - 1, c)[t - 1], g = al * Bt(t) / S0;
        beta = Mt - (1 + r) * al; lastG = g;
        const Vprev = Mt * Bt(t - 1), up = path[t - 1], St = S0 * (1 + (up ? b : a)), Vt = beta * Bt(t) + g * St;
        steps.push([`<b>Period ${t}</b>, at time ${t - 1} (S = ${n2(S0)}). The discounted value of the node is \\(M(${t - 1}) = ${F(Mt, 4)}\\), those of its two successors \\(M_u = ${F(Mu, 4)}\\) and \\(M_d = ${F(Md, 4)}\\). The coefficient α(${t}) is the same in both ways:`, String.raw`\alpha(${t}) = \frac{M_u - M(${t - 1})}{b - r} = \frac{${F(Mu, 4)} - ${F(Mt, 4)}}{${F(b - r, 3)}} = ${F(al, 3)} = \frac{${F(Md, 4)} - ${F(Mt, 4)}}{${F(a - r, 3)}}`]);
        steps.push([`The replicating position, the check of self-financing, then the price steps ${up ? 'upwards' : 'downwards'} (S(${t}) = ${n2(St)}):`, String.raw`\begin{gathered}\gamma(${t}) = \frac{\alpha(${t})B(${t})}{S(${t - 1})} = \frac{${F(al, 3)}\cdot ${F(Bt(t), 4)}}{${F(S0)}} = ${F(g, 4)}, \qquad \beta(${t}) = \tilde{V}(${t - 1}) - (1+r)\alpha(${t}) = ${F(Mt, 4)} - ${F(1 + r, 3)}\cdot ${pr(al, 3)} = ${F(beta, 3)} \\[3pt] \beta(${t})B(${t - 1}) + \gamma(${t})S(${t - 1}) = ${pr(beta * Bt(t - 1), 3)} + ${F(g * S0, 3)} = ${F(Vprev, 3)} = V(${t - 1}) \\[3pt] V(${t}) = \beta(${t})B(${t}) + \gamma(${t})S(${t}) = ${pr(beta * Bt(t), 3)} + ${F(g * St, 3)} = ${F(Vt, 3)}\end{gathered}`]);
      }
      steps.push([`At expiry the value of the portfolio is exactly the payoff: ${['\\((S(3) - K)^+\\)', '\\((K - S(3))^+\\)', '10 if \\(S(3) \\gt K\\)', '\\(S(3) - \\min_s S(s)\\)', '\\((S(3) - \\text{average price})^+\\)'][kind]}. The replication works on any path: try another path or a path-dependent payoff.`, String.raw`V(3) = \beta(3)B(3) + \gamma(3)S(3) = ${pr(beta * Bt(T), 3)} + ${F(lastG * P[T], 3)} = ${F(beta * Bt(T) + lastG * P[T], 3)} = f_3 = ${F(fT, 3)}`]);
      steps.push(['Observation: γ is the delta hedge, \\((V_{\\text{up}} - V_{\\text{down}})/(S_{\\text{up}} - S_{\\text{down}})\\). For a call deep in the money γ is close to 1, out of the money close to 0; for the put it is negative (short share), and β is positive (deposit).', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 6. Az ár és a fizikai valószínűség ----------
  function vizP(root) {
    const f = frame(root, 'The fair price and the discounted expected payoff as a function of the physical p', 'The curve is the expected value of the discounted payoff if the probability of an up step is p. The horizontal line is the fair price, that is, the cost of replication: it does not depend on p. The two cross at p = p*. S(0) = 100.');
    let isCall = true;
    modeButtons(f, ['Call option', 'Put option'], i => { isCall = i === 0; upd(); });
    const sP = slider(f.ctr, { label: 'Your estimate: p', min: 0.02, max: 0.98, step: 0.01, value: 0.7, format: n2 }, upd);
    const sT = slider(f.ctr, { label: 'Number of steps T', min: 1, max: 12, step: 1, value: 3, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'Strike K', min: 70, max: 140, step: 1, value: 100, format: n0 }, upd);
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.3, max: -0.01, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.11, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const binom = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
    function upd() {
      const p = sP.value, T = sT.value, K = sK.value, r = sR.value, a = sA.value, b = sB.value, ps = (r - a) / (b - a), D = Math.pow(1 + r, -T);
      const ST = k => 100 * Math.pow(1 + b, k) * Math.pow(1 + a, T - k), fk = k => Math.max(isCall ? ST(k) - K : K - ST(k), 0);
      const E = q => { let s = 0; for (let k = 0; k <= T; k++) s += binom(T, k) * Math.pow(q, k) * Math.pow(1 - q, T - k) * fk(k); return D * s; };
      const C = E(ps), grid = []; for (let q = 0; q <= 1.0001; q += 0.01) grid.push([Math.min(q, 1), E(Math.min(q, 1))]);
      const ys = grid.map(g => g[1]).concat([C]), hi = Math.max(...ys), step = hi > 60 ? 20 : hi > 20 ? 10 : hi > 5 ? 2 : 0.5;
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [0, 1], label: 'Probability of an up step p', format: n1 }, y: { domain: [0, niceUp(hi * 1.05 + 1e-9, step)], label: 'Value today', format: step < 1 ? n1 : n0 },
        legend: [{ label: 'expected discounted payoff with p', color: C2 }, { label: 'fair price (cost of replication)', color: C1 }, { label: 'p* (martingale measure)', color: C4 }],
        series: [{ type: 'line', data: grid, color: C2, width: 2.6 }, { type: 'hline', value: C, color: C1, width: 2 }, { type: 'vline', value: ps, color: C4, dash: '5 4' }, { type: 'points', data: [[ps, C]], color: C4, r: 7 }, { type: 'points', data: [[p, E(p)]], color: C2, r: 6 }],
        tooltip: pt => `p = ${n2(pt[0])}: ${n2(pt[1])}` });
      const Ep = E(p);
      f.out.innerHTML = `<span>p* = <b>${n4(ps)}</b></span><span>Fair price: <b>${n3(C)}</b></span><span>Expected discounted payoff with p = ${n2(p)}: <b>${n3(Ep)}</b></span><span>Difference: <b>${n3(Ep - C)}</b></span>`;
      const ks = []; for (let k = T; k >= 0; k--) if (fk(k) > 0) ks.push(k);
      const termsP = ks.slice(0, 4).map(k => String.raw`\tbinom{${T}}{${k}}${F(p, 2)}^{${k}}\,${F(1 - p, 2)}^{${T - k}}\cdot ${F(fk(k))}`).join(' + ') + (ks.length > 4 ? ' + \\dots' : '');
      explain(f.calc, null, [
        ['The final price depends only on the number k of up steps (European payoff), and k has a binomial distribution. The prices at expiry and the payoffs, where the payoff is positive:', ks.length ? ks.slice(0, 6).map(k => String.raw`k = ${k}:\ S(T) = ${F(ST(k))},\ f = ${F(fk(k))}`).join(String.raw`;\quad `) : String.raw`\text{the payoff is not positive at any end point}`],
        ['The discounted expected payoff for any p:', String.raw`\mathbb{E}_p\big[(1+r)^{-T}f_T\big] = (1+r)^{-T}\sum_{k=0}^{T}\binom{T}{k}p^k(1-p)^{T-k}f(k)`],
        [`With your estimate p = ${n2(p)}:`, ks.length ? String.raw`${F(1 + r, 3)}^{-${T}}\big(${termsP}\big) = ${F(Ep, 3)}` : '0'],
        ['If p = p*, this is the same as the fair price, because the initial capital of the replicating strategy is the expected value under the martingale measure (sufficiency lemma):', String.raw`p^* = ${F(ps, 4)}, \qquad C = \mathbb{E}^*\big[(1+r)^{-T}f_T\big] = ${F(C, 3)}`],
        [`The difference (${n3(Ep - C)}) is not an arbitrage opportunity: the buyer of the option ${Ep > C ? 'gains in expectation, but' : 'loses in expectation and'} takes risk (the payoff differs from path to path). The seller hedges, so the seller's result is exactly zero on every path, whatever p is. ${isCall ? 'The value of the call increases in p: with a larger p it ends up in the money more often.' : 'The value of the put decreases in p.'}`, null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pfm/martingal'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        V: ['V(t)', 'The value of the (replicating) portfolio at t: β(t)B(t) + γ(t)S(t).'], Vt: ['Ṽ(t)', 'Discounted value process: V(t)/B(t), the value in units of the bond.'], St: ['S̃(t)', 'Discounted share price: S(t)/B(t). A martingale under P*.'],
        v0: ['v', 'Initial capital.'], bt: ['β(t)', 'The number of bonds held in period t (negative: loan). Predictable.'], gm: ['γ(t)', 'The number of shares held in period t. In replication α(t)B(t)/S(t − 1).'],
        al: ['α(t)', 'The coefficient of the martingale representation: ΔM(t) = α(t)Δm(t). Predictable.'], B: ['B(t)', 'The price of the bond: (1 + r)ᵗB(0).'], S: ['S(t)', 'The price of the share at t.'], r: ['r', 'The interest rate of the bond per period.'],
        rh: ['ρ(t)', 'The return of the share in period t: a or b.'], a: ['a', 'The return of a down step (−1 < a < r).'], b: ['b', 'The return of an up step (b > r).'], p: ['p', 'The physical (real or subjective) probability of an up step.'],
        ps: ['p*', 'The probability of an up step under the martingale measure: (r − a)/(b − a).'], qs: ['q*', '1 − p* = (b − r)/(b − a).'], Ps: ['P*', 'Martingale measure (risk-neutral measure): under it discounted prices are martingales.'],
        Es: ['𝔼*', 'Expected value under the martingale measure P*.'], E: ['𝔼', 'Expected value (under the physical P if there is no star).'], Ft: ['𝓕_t', 'The information known up to t: σ(S(0), …, S(t)) = σ(ρ(1), …, ρ(t)).'],
        m: ['m(t)', 'Basic martingale: Σ(ρ(s) − r), the sum of the returns above the interest rate. A martingale under P*.'], M: ['M(t)', 'The conditional expectation of the discounted claim: 𝔼*(f̃_T | 𝓕_t). A martingale.'],
        Mu: ['M_u, M_d', 'The M value (discounted value) of the up and down successor of the node.'], h: ['h_t', 'The function for which M(t) = h_t(ρ(1), …, ρ(t)); ∗ is the already known first t − 1 returns.'],
        fT: ['f_T', 'Contingent claim: the payoff at expiry.'], ft: ['f̃_T', 'Discounted claim: f_T/B(T).'], C: ['C_{f_T}, C', 'Fair price: the smallest hedging capital, 𝔼*[(1 + r)⁻ᵀ f_T].'],
        SF: ['SF', 'The set of self-financing strategies.'], pi: ['π', 'Investment strategy: (β(t), γ(t)).'], D: ['Δ', 'Differencia: ΔX(t) = X(t) − X(t − 1).'], K: ['K', 'Strike.'],
        w: ['w(s)', 'Wiener process (the continuous-time counterpart).'], X: ['X(t)', 'Any adapted process (in the definitions).'],
      },
      symbols: [
        [String.raw`\\tilde\{V\}(?:_\\pi)?(?:\((?:t(?:\s*[+-]\s*1)?|\d|T|s)\))?`, 'Vt'], [String.raw`\\tilde\{S\}(?:\((?:t(?:\s*[+-]\s*1)?|\d|T|s)\))?`, 'St'], [String.raw`\\tilde\{f\}_T`, 'ft'],
        [String.raw`V_\pi(?:\((?:t|T|0)\))?|(?<![A-Za-z\\{_])V\((?:t(?:\s*[+-]\s*1)?|\d|T)\)|V_\{\\text\{(?:up|down)\}\}(?:\(t\))?`, 'V'],
        [String.raw`\\beta\((?:t(?:\s*[+-]\s*1)?|s|\d)\)|\\beta(?![A-Za-z])`, 'bt'], [String.raw`\\gamma\((?:t(?:\s*[+-]\s*1)?|s|\d)\)|\\gamma(?![A-Za-z])`, 'gm'], [String.raw`\\alpha\((?:t|s|\d)\)|\\alpha(?![A-Za-z])`, 'al'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:t(?:\s*[+-]\s*1)?|s|\d|T|0)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])S\((?:t(?:\s*[+-]\s*1)?|s|\d|T|0)\)|S_\{\\text\{(?:up|down)\}\}(?:\(t\))?`, 'S'],
        [String.raw`\\rho\((?:t|s|\d)\)|\\rho(?![A-Za-z])`, 'rh'], [String.raw`p\^\*|p\^\{\*\}`, 'ps'], [String.raw`q\^\*`, 'qs'], [String.raw`P\^\*`, 'Ps'],
        [String.raw`\\mathbb\{E\}\^\*`, 'Es'], [String.raw`\\mathbb\{E\}_p|\\mathbb\{E\}(?!\^)`, 'E'], [String.raw`\\mathcal\{F\}_(?:\{t-1\}|\{s-1\}|\{t-2\}|t|0|s|T)`, 'HUF'],
        [String.raw`\\Delta m\((?:t|s)\)|(?<![A-Za-z\\{_])m\((?:t|s|\d+)\)`, 'm'], [String.raw`(?<![A-Za-z\\{_])M\((?:t(?:\s*[+-]\s*1)?|s|\d|T)\)`, 'M'], [String.raw`M_u|M_d`, 'Mu'],
        [String.raw`h_t|h_\{t-1\}`, 'h'], [String.raw`f_T|f_\{T\}`, 'fT'], [String.raw`C_\{f_T\}`, 'C'], [String.raw`\\text\{SF\}`, 'SF'], [String.raw`\\pi(?:\^\*)?(?![A-Za-z])`, 'pi'],
        [String.raw`w\(s\)|dw\(s\)`, 'w'], [String.raw`(?<![A-Za-z\\{_])X\((?:t(?:\s*-\s*1)?)\)`, 'X'],
      ],
      terms: [
        ['martingale measure', 'Martingale measure', 'The measure P* under which discounted prices (and the discounted value of self-financing strategies) are martingales.'],
        ['basic martingale', 'Basic martingale', 'm(t) = Σ(ρ(s) − r); every martingale of the binary market is an “integral” with respect to it.'],
        ['supermartingale', 'Supermartingale', 'A process that decreases in expectation: 𝔼(X(t) | 𝓕_{t−1}) ≤ X(t − 1).'],
        ['martingale difference', 'Martingale difference', 'The increment of a martingale: its conditional expectation is zero.'],
        ['risk-neutral', 'Risk-neutral measure', 'Another name for the martingale measure: under it the expected return of every asset is the interest rate.'],
        ['conditional expect', 'Conditional expectation', 'The best forecast of a variable on the basis of the available information; it is itself a random variable.'],
        ['discounted value process', 'Discounted value process', 'Ṽ(t) = V(t)/B(t): the value of the portfolio in units of the bond.'],
        ['sufficiency lemma', 'Sufficiency lemma', 'With initial capital v = 𝔼*(f̃_T)B(0) a minimal hedging strategy exists.'],
        ['martingale representation', 'Martingale representation', 'Every martingale has the form M(0) + Σα(s)Δm(s) with a predictable α.'],
        ['replicating', 'Replicating strategy', 'A self-financing strategy whose value at expiry is exactly the payoff in every outcome.'],
        ['equivalent', 'Equivalent measures', 'The same events have zero probability under both.'],
        ['numéraire', 'Numéraire', 'The asset in whose units we measure prices (here the bond).'],
        ['tower rule', 'Tower rule', 'If 𝓕_s ⊆ 𝓕_t: 𝔼(𝔼(X | 𝓕_t) | 𝓕_s) = 𝔼(X | 𝓕_s).'],
        ['risk premium', 'Risk premium', 'The surplus of the expected return of the risky asset over the risk-free interest rate.'],
        ['delta hedg', 'Delta hedging', 'The share position is the sensitivity of the value of the derivative to the change in price: (V_up − V_down)/(S_up − S_down).'],
        ['predictable', 'Predictable process', '𝓕_{t−1}-measurable for every t: already known at t − 1.'], ['adapted', 'Adapted process', '𝓕_t-measurable for every t: known at t.'],
        ['self-financing', 'Self-financing strategy', 'The value of the portfolio does not change when it is rearranged: no injection or withdrawal of capital.'], ['fair price', 'Fair price', 'The smallest initial capital with which the claim can be hedged.'],
        ['arbitrage', 'Arbitrage', 'A risk-free, certain profit without initial capital.'], ['binary market', 'Binary market', 'The return of the share is independently a or b in every period.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizMG(c.querySelector('#viz-mg')); vizRep(c.querySelector('#viz-rep')); vizP(c.querySelector('#viz-p'));
      wireJumps(c);
    },
  };
})();
