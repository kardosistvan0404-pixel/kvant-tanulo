/* English version of js/topics/pfm-diszkret.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const niceUp = (v, s) => Math.ceil(v / s) * s, niceDn = (v, s) => Math.floor(v / s) * s;
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    seller: { w: 900, h: 300, aria: 'Selling and hedging an option in the bond–share market',
      nodes: { V: party(150, 70, 'Buyer of the option', 'expects a payoff at T', 'mkt', 220), E: party(450, 70, 'Seller of the option', 'writes and hedges it', 'me', 220), K: party(750, 70, 'Bond (bank deposit)', 'B(t) = (1 + r)ᵗ B(0)', 'bank', 230), R: party(750, 230, 'Share', 'S(t), random price', 'mkt', 200) },
      edges: [{ from: 'V', to: 'E', label: 'price C (t = 0)', color: 'c3', lane: -1 }, { from: 'E', to: 'V', label: 'payoff fᴛ (t = T)', color: 'c2', lane: -1 },
        { from: 'E', to: 'K', label: 'β(t) units', color: 'c1', lane: -1 }, { from: 'K', to: 'E', label: 'interest rate', color: 'c3', lane: -1 }, { from: 'E', to: 'R', label: 'γ(t) units', color: 'c4' }],
      caption: 'The seller of the option invests the price C received in the bond–share market and rearranges the portfolio at every trading time. If the strategy is self-financing (no money is put in or taken out on the way) and its value at expiry is at least as large as the payoff in every possible outcome, it is a hedging strategy (hedge). The fair price is the smallest initial capital with which this is possible.' },
    sfcf: { type: 'cf', n: 3, w: 720, rowH: 130, left: 200, right: 70, ticks: ['0', '1', '2', '3'],
      rows: [{ name: 'Share', sub: 'purchase (−), sale (+)', flows: [{ t: 0, v: -50, text: '−50' }, { t: 1, v: 24, text: '+24' }, { t: 2, v: -32.4, text: '−32.4' }, { t: 3, v: 77.76, text: '+77.76' }] },
        { name: 'Bond (deposit)', sub: 'payment in (−), withdrawal (+)', flows: [{ t: 0, v: -50, text: '−50' }, { t: 1, v: -24, text: '−24' }, { t: 2, v: 32.4, text: '+32.4' }, { t: 3, v: 50.32, text: '+50.32' }] },
        { name: 'The investor', sub: 'total', flows: [{ t: 0, v: -100, text: '−100 = v₀', color: 'c2' }, { t: 3, v: 128.08, text: '+128.08 = V(3)', color: 'c3' }] }],
      caption: 'The cash flows of the default setting of the interactive chart below (S: 100 → 120 → 108 → 129.6; r = 5%; γ = 0.5; 0.3; 0.6). When rearranging at times 1 and 2, the cash flows of the share and the bond exactly cancel each other: this is self-financing. The investor puts money in only at the beginning (v₀) and takes it out at the end (V(3)).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Mathematics of Financial Processes I · Chapter 1</p>
  <h1>The discrete-time bond–share market: strategy, self-financing, hedging</h1>
  <p class="hero-lead">The mathematical pricing of derivatives starts with a simple market model: there is a risk-free bond and a share with a random price, and trading is possible only at integer times. In this chapter we define exactly what it means that “the investor decides on the basis of the available information”, what an investment strategy and a value process are, when a strategy is self-financing, what a contingent claim is, and what we mean by its hedging and its fair price.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{V(t) = \beta(t)B(t) + \gamma(t)S(t)}, \qquad \htmlClass{c-prem}{\Delta V(t) = \beta(t)\Delta B(t) + \gamma(t)\Delta S(t)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>value process: the value of the bond and share holdings</span><span><i class="c-prem-bg"></i>self-financing: value can come only from the change in prices</span></div>
  </div>
  <ol class="story">
    <li><a href="#d-info"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 32 L40 16 L70 8 M40 16 L70 24 M10 32 L40 48 L70 40 M40 48 L70 56" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M10 32 L40 16 L70 24" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>1. Information</b><span>filtration, predictability</span></a></li>
    <li><a href="#d-sf"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="20" width="30" height="30" fill="currentColor" opacity=".45"/><rect x="74" y="20" width="30" height="30" fill="var(--hero-accent)"/><path d="M48 30 H70 M70 40 H48" stroke="var(--hero-accent)" stroke-width="2"/></svg><b>2. Self-financing</b><span>rearranging without money</span></a></li>
    <li><a href="#d-claim"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 H60 L100 12" stroke="var(--hero-accent)" stroke-width="3" fill="none"/></svg><b>3. Claims</b><span>European and path-dependent</span></a></li>
    <li><a href="#d-hedge"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 14 C 40 60, 80 60, 110 14" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><circle cx="60" cy="48" r="5" fill="var(--hero-accent)"/></svg><b>4. Hedge, price</b><span>the smallest hedging capital</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#d-hatter">Theory</a><a href="#d-info">Information</a><a href="#d-strat">Strategy</a><a href="#d-sf">Self-financing</a><a href="#d-claim">Claims</a><a href="#d-hedge">Hedge, fair price</a><a href="#d-bin">Binary market</a><a href="#d-folyamat">Process</a><a href="#d-hibak">Mistakes</a><a href="#d-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="d-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Probability space</b><i>(Ω, 𝒜, P)</i><p>Ω is the set of possible outcomes (the “possible states of the world”, here: the possible price paths), 𝒜 is the family of events to which we assign a probability, and P is the probability. One ω ∈ Ω is a complete price path.</p></div>
  <div><b>σ-algebra as information</b><i>what we can decide</i><p>A σ-algebra contains the events of which we can decide (with a given knowledge) whether they have occurred. If a variable X is measurable with respect to the σ-algebra σ(Y₁, …, Yₙ), then X is a function of the Ys: if we know the Ys, we can calculate X.</p></div>
  <div><b>Filtration</b><i>growing information</i><p>A sequence of σ-algebras that grows with time: $\mathcal{F}_0 \subseteq \mathcal{F}_1 \subseteq \dots$ $\mathcal{F}_t$ is the information available up to time t. Here it is generated by the share prices: $\mathcal{F}_t = \sigma(S(0), \dots, S(t))$.</p></div>
  <div><b>Adapted process</b><i>known at t</i><p>The process X(t) is adapted if it is $\mathcal{F}_t$-measurable for every t: at time t we already know its value. Prices and the value process are like this.</p></div>
  <div><b>Predictable process</b><i>known at t − 1</i><p>X(t) is predictable if it is $\mathcal{F}_{t-1}$-measurable: we already know it one step earlier, at time t−1. The investment decision is like this: we put together the portfolio for period t at time t−1, before the new price becomes known.</p></div>
  <div><b>Bond and share</b><i>the two assets</i><p>The “bond” here is a risk-free bank deposit with a fixed interest rate r: $B(t) = (1+r)B(t-1)$, its value is not random. The price S(t) of the share is random. There are only these two assets in the market.</p></div>
  <div><b>Investment strategy</b><i>trading strategy</i><p>A pair of predictable processes $\pi = (\beta(t), \gamma(t))$: β(t) is the number of units held of the bond and γ(t) of the share in period t. They can be negative too: a negative β is borrowing, a negative γ is short selling.</p></div>
  <div><b>Value process</b><i>V(t)</i><p>The value of the portfolio after trading round t: $V(t) = \beta(t)B(t) + \gamma(t)S(t)$. If we want to emphasise which strategy it belongs to, we write $V_\pi(t)$.</p></div>
  <div><b>Self-financing strategy</b><i>no money in or out</i><p>The value of the portfolio does not change when it is rearranged: we neither put money in nor take it out (there are no transaction costs or dividends). The bond and share holdings can change only at each other's expense. Their set: SF.</p></div>
  <div><b>Contingent claim</b><i>derivative</i><p>A random variable $f_T = f(S(0), \dots, S(T))$: this much has to be paid at expiry, and the amount depends on the path of the share price. It is European if it depends only on S(T); it is path-dependent (for example Asian, lookback) if it also depends on the earlier points of the path.</p></div>
  <div><b>Hedging strategy</b><i>hedge, superhedge</i><p>A self-financing strategy with initial capital v whose value at expiry is at least the payoff in <b>every</b> outcome: $V_\pi(T, \omega) \ge f_T(\omega)$. It is minimal (replicating) if equality holds for every ω.</p></div>
  <div><b>Fair price, arbitrage</b><i>the smallest hedging capital</i><p>The fair price is the smallest initial capital with which a hedging strategy exists. Arbitrage: a certain profit without risk. If the price of the option deviated from the fair price, one of the parties could make an arbitrage profit.</p></div>
</div>

<h3>A little history</h3>
<p>According to the historical introduction of the notes, financial mathematics was for a long time only the calculation of interest. In 1900 Louis Bachelier, a student of Henri Poincaré, modelled the prices of the Paris stock exchange with a process of independent, normal increments, that is, he essentially introduced Brownian motion five years before Einstein; his work was little appreciated. In 1965 Paul Samuelson (on the advice of Leonard Savage) replaced the model with geometric Brownian motion, so that the price could not be negative. In 1973 the first options exchange opened in Chicago (CBOE), and in the same year Black, Scholes and Merton derived the option pricing formula. In 1973–76 Stephen Ross stated that the absence of arbitrage is equivalent to risk-neutral pricing; Cox, Ross and Rubinstein gave the binomial model in 1979; Harrison and Kreps in 1979 and Harrison and Pliska in 1981 the martingale theory framework. The structure of the course is based on the survey papers of Shiryaev, Kabanov, Kramkov and Melnikov and on the book of Elliott and Kopp: in discrete time every concept can be treated with elementary tools, and afterwards we can see what becomes harder in continuous time.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>We can decide only from the past</strong><p>The strategy is predictable: we put the portfolio of the next period together on the basis of the present information. This rules out “seeing into the future” (and insider trading).</p></div>
  <div class="tile t2"><strong>No money comes, no money goes</strong><p>With a self-financing strategy value arises only from the change in prices: $\Delta V = \beta\Delta B + \gamma\Delta S$. The initial capital and the strategy thus uniquely determine the value process.</p></div>
  <div class="tile t3"><strong>The price is the cost of hedging</strong><p>The fair price of a derivative is not its expected payoff but the smallest capital with which it can be hedged in every outcome. In the next chapter this becomes the expected value under the martingale measure.</p></div>
</div>

<details class="derive"><summary>Derivation: the equation of self-financing, the decomposition of the change in value and the lower bound on the hedging capital</summary>
<p><b>1. The equation of self-financing.</b> After trading round t the value of the portfolio is $V(t) = \beta(t)B(t) + \gamma(t)S(t)$. We rearrange it (still at the old prices) into $\beta(t+1)$ bonds and $\gamma(t+1)$ shares; with self-financing this does not change the value: $V(t) = \beta(t+1)B(t) + \gamma(t+1)S(t)$. The difference of the two equations is</p>
$$0 = \Delta\beta(t+1)B(t) + \Delta\gamma(t+1)S(t), \qquad \Delta\beta(t) = \beta(t) - \beta(t-1)$$
<p>(1.1). Its usual form, shifted by one index, is $0 = \Delta\beta(t)B(t-1) + \Delta\gamma(t)S(t-1)$: what we spend on the share we take out of the bond, and vice versa.</p>
<p><b>2. Value changes only through prices.</b> With self-financing $V(t-1) = \beta(t)B(t-1) + \gamma(t)S(t-1)$ also holds, and subtracting this from $V(t)$</p>
$$\Delta V(t) = \beta(t)\Delta B(t) + \gamma(t)\Delta S(t), \qquad V(t) = v_0 + \sum_{s=1}^{t}\big(\beta(s)\Delta B(s) + \gamma(s)\Delta S(s)\big)$$
<p>This is the discrete-time “stochastic integral”: in continuous time it becomes $\int \beta\,dB + \int \gamma\,dS$.</p>
<p><b>3. Interest plus a risky surplus.</b> In the binary market $\Delta B(t) = rB(t-1)$ and $\Delta S(t) = \rho(t)S(t-1)$. Substituting, and adding and subtracting $r\gamma(t)S(t-1)$:</p>
$$\Delta V(t) = r\underbrace{\big(\beta(t)B(t-1) + \gamma(t)S(t-1)\big)}_{V(t-1)} + \gamma(t)S(t-1)\big(\rho(t) - r\big) = rV(t-1) + \gamma(t)S(t-1)\big(\rho(t) - r\big)$$
<p>The first term is the risk-free interest on the whole portfolio, the second is the term carrying the risk: the amount invested in the share multiplied by the return of the share above the interest rate.</p>
<p><b>4. At least how much capital does hedging need? (one period)</b> Let $S(1) \in \{(1+b)S_0, (1+a)S_0\}$, and let the payoff be $f_u$ and $f_d$, respectively. The value of the strategy with initial capital v holding γ shares is $V(1) = (v - \gamma S_0)(1+r) + \gamma S(1)$. The condition of hedging is $V(1) \ge f$ in both states, from which</p>
$$v \ \ge\ v(\gamma) = \max\Big\{\gamma S_0 + \frac{f_u - \gamma(1+b)S_0}{1+r},\ \ \gamma S_0 + \frac{f_d - \gamma(1+a)S_0}{1+r}\Big\}$$
<p>The two expressions are linear in γ, one increases and the other decreases, so the minimum of their maximum is where they are equal: $\gamma^* = \dfrac{f_u - f_d}{(b-a)S_0}$. This is the <b>minimal hedge</b>: at expiry it gives exactly the payoff in both states, and the corresponding $v(\gamma^*)$ is the fair price.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. Trading is possible only at integer times (t = 0, 1, …, T), and the time horizon is finite.</b> This makes every sum finite, and every concept can be treated with elementary probability theory. In continuous time the change in the value of the strategy is a stochastic integral, and there (or on an infinite horizon) “doubling” strategies are also possible, which have to be ruled out separately.</p>
<p><b>2. There are no transaction costs, taxes or dividends.</b> Without this, self-financing could not be written as an equality: every rearrangement would take money out of the portfolio. In reality continuous rehedging is expensive because of the costs, so hedging is done less often, and this is why there is a bid–ask spread.</p>
<p><b>3. The assets are infinitely divisible, and unlimited borrowing and short selling are possible.</b> β and γ can be any real numbers. This is needed for the replicating strategy always to be feasible; with constraints (for example a ban on short selling) the price can only be confined to an interval.</p>
<p><b>4. The interest rate r ≥ 0 of the bond is constant and not random.</b> The bond then becomes the unit of money with which we discount. With a random interest rate discounting is random too, and we get to the world of interest rate models.</p>
<p><b>5. The information is generated by the share prices.</b> $\mathcal{F}_t = \sigma(S(0), \dots, S(t))$: all relevant information appears in the price (the notes identify this with the efficient market hypothesis), so there is no inside information. The strategy is predictable with respect to this filtration.</p>
<p><b>6. In the binary market the returns are independent, identically distributed and two-valued, and −1 &lt; a &lt; r &lt; b.</b> The lower bound −1 is needed for the price to be positive. If $r \le a$, nobody would hold the bond (the share always yields at least as much), if $b \le r$, nobody would hold the share: both cases would mean arbitrage.</p>
<p><b>7. Hedging has to work in every outcome, not only with probability 1 or on average.</b> This is the essence of the definition of the fair price: the seller must not lose in any outcome. This is why the price does not depend on the physical probability (on p), only on which outcomes are possible.</p>
</div>
</section>

<section class="sec" id="d-info">
<h2><span class="num">1</span>Information: filtration, adapted and predictable processes</h2>
<p>Trading always takes place with knowledge of the present and past prices. We describe this “knowledge” mathematically with a σ-algebra. The key is the <b>function representation theorem</b>: if a random variable X is measurable with respect to the σ-algebra $\sigma(Y_1, \dots, Y_n)$, then there is a Borel measurable function g such that $X = g(Y_1, \dots, Y_n)$. So once we have observed the Ys, there is no further randomness in X: it can be calculated. The σ-algebra $\mathcal{F}_t = \sigma(S(0), \dots, S(t))$ is therefore exactly “everything that can be calculated from the prices up to time t”. Since $S(0) = s_0$ is constant, $\mathcal{F}_0 = \{\emptyset, \Omega\}$ is the trivial σ-algebra: at the beginning nothing random is known.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Adapted</span>$$X(t)\ \text{ is }\ \mathcal{F}_t\text{-measurable}$$<p>Already known at time t. Prices, the value process and the current value of an option are like this.</p></div>
  <div class="fcard"><span class="flabel">Predictable</span>$$X(t)\ \text{ is }\ \mathcal{F}_{t-1}\text{-measurable}$$<p>Already known one step earlier. The portfolio for period t is like this: β(t) and γ(t). Every predictable process is also adapted, but not the other way round.</p></div>
  <div class="fcard"><span class="flabel">In continuous time</span>$$\mathcal{F}_{t-} = \sigma\Big(\bigcup_{s \lt t}\mathcal{F}_s\Big)$$<p>The role of $\mathcal{F}_{t-1}$ is taken over by the left limit of the σ-algebras before t. For a continuous filtration (Wiener process) this coincides with $\mathcal{F}_t$, and the two concepts are the same; for jump processes the difference becomes essential again.</p></div>
</div>
</section>

<section class="sec" id="d-strat">
<h2><span class="num">2</span>Investment strategy and value process</h2>
<p>The initial capital is $v_0$, one part of which is in the bond and the other in the share: $V(0) = v_0 = \beta(0)B(0) + \gamma(0)S(0)$, and here every quantity is deterministic. Before the first trading round we rearrange the portfolio according to the strategy into $\beta(1)$ bonds and $\gamma(1)$ shares, and its value is then $\beta(1)B(0) + \gamma(1)S(0)$. After this the new prices, $B(1)$ and $S(1)$, emerge in the market, and the value of the investment becomes $V(1) = \beta(1)B(1) + \gamma(1)S(1)$. In general, after trading round t $\beta(t+1)$ and $\gamma(t+1)$ are already known (predictable), so we rearrange the portfolio to these, and after trading round $t+1$</p>
<div class="fcard wide">$$V(t+1) = \beta(t+1)B(t+1) + \gamma(t+1)S(t+1)$$<p>Timing is the point: we put the portfolio together at the old price and value it at the new one. β(t) and γ(t) are random, but after trading round t−1 they can already be calculated from the earlier prices.</p></div>
</section>

<section class="sec" id="d-sf">
<h2><span class="num">3</span>Self-financing strategy</h2>
<p>The strategy is self-financing if the value of the portfolio does not change when it is rearranged: $V(t) = \beta(t)B(t) + \gamma(t)S(t) = \beta(t+1)B(t) + \gamma(t+1)S(t)$. If $V(t) \lt \beta(t+1)B(t) + \gamma(t+1)S(t)$, there is an <b>injection of capital</b> (we put money in), if $V(t) \gt \dots$, there is a <b>withdrawal of capital</b> (dividend, transaction cost, consumption). With self-financing the initial capital and the strategy uniquely determine the value process; in fact it is enough to give the share position γ(t), and the bond holding follows from self-financing: $\beta(t+1) = \big(V(t) - \gamma(t+1)S(t)\big)/B(t)$.</p>
<div class="deal" data-deal="sfcf"></div>
<div class="viz" id="viz-sf"></div>
</section>

<section class="sec" id="d-claim">
<h2><span class="num">4</span>Contingent claims</h2>
<p>A measurable real function f of at most T+1 variables is the payoff function, and the random variable $f_T = f(S(0), \dots, S(T))$ is the <b>contingent claim</b> (derivative). A <b>European-type</b> claim depends only on the price at expiry: $f_T = f(S(T))$. Options are special contingent claims:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">European call option (vanilla call)</span>$$f_T = \big(S(T) - K\big)^{+}$$<p>At T the holder can buy the share at the strike K; if S(T) &gt; K, the holder uses this right. $(x)^+ = \max(x, 0)$ is the positive part.</p></div>
  <div class="fcard"><span class="flabel">Collar</span>$$f_T = \min\big[\max(K_1, S(T)), K_2\big],\ K_1 \lt K_2$$<p>It offsets both a large fall and a large rise in the price: the payoff is $K_1$ if the price is below $K_1$, and $K_2$ if it is above that.</p></div>
  <div class="fcard"><span class="flabel">Boston option</span>$$f_T = \big(S(T) - K_1\big)^{+} - (K_2 - K_1)$$<p>A call option with strike $K_1$, burdened with a cost paid at expiry; its value can also be negative, for example if it is not exercised.</p></div>
  <div class="fcard"><span class="flabel">Lookback (floating strike) call option</span>$$f_T = S(T) - M(T),\ M(T) = \min_{s \le T} S(s)$$<p>The holder can buy the share at the lowest price during the term. The positive part is unnecessary here, because $S(T) \ge M(T)$.</p></div>
  <div class="fcard"><span class="flabel">Asian option</span>$$f_T = \big(S(T) - K_T\big)^{+},\ K_T = \frac{S(0) + \dots + S(T)}{T+1}$$<p>The strike is the average price. The lookback and the Asian option are <b>path-dependent</b>: they depend on the whole price path, not only on its end point.</p></div>
</div>
<div class="viz" id="viz-pay"></div>
</section>

<section class="sec" id="d-hedge">
<h2><span class="num">5</span>Hedging strategy and fair price</h2>
<p>A self-financing strategy π is a <b>hedging strategy</b> with initial capital v for the claim $f_T$ (a $(v, f_T)$-hedge) if $V_\pi(0) = v$ and $V_\pi(T, \omega) \ge f_T(\omega)$ for every ω. It is <b>minimal</b> if equality holds for every ω. The <b>fair price</b> of the claim is the smallest initial capital with which a hedging strategy exists:</p>
<div class="fcard wide">$$C_{f_T} = \inf\{v \gt 0 : \exists\,\pi \in \text{SF},\ \pi\ \text{is a}\ (v, f_T)\text{-hedge}\}$$<p>If the seller receives this much, there is a strategy with which the contract can be fulfilled in every outcome. If the seller received less, selling would not be worth it (there would be a loss in some outcome). If the seller received more, the obligation could be hedged from $C_{f_T}$ and the difference kept without risk: this would be arbitrage.</p></div>
<div class="deal" data-deal="seller"></div>
<div class="viz" id="viz-hedge"></div>
</section>

<section class="sec" id="d-bin">
<h2><span class="num">6</span>The binary market</h2>
<p>The simplest share price model: $S(t) = (1 + \rho(t))S(t-1)$, where the returns $\rho(1), \rho(2), \dots$ are independent, identically distributed and take either the value a or the value b, $-1 \lt a \lt r \lt b$, $P(\rho(t) = b) = p$, $P(\rho(t) = a) = q = 1 - p$. In general p is not known, and every investor thinks it is different (subjective probability); we therefore consider not one measure but a family of measures $P_p$. From the model</p>
<div class="fcard wide">$$S(t) = s_0\prod_{s=1}^{t}\big(1 + \rho(s)\big), \qquad \mathbb{E}\,S(t) = s_0\,(1 + bp + aq)^{t}, \qquad \Delta V(t) = rV(t-1) + \gamma(t)S(t-1)\big(\rho(t) - r\big)$$<p>According to the third formula the change in the value of the portfolio differs from an interest-bearing deposit only in the second term; this term carries the risk. In the next chapter we look for the probability $p^*$ under which this term vanishes in expected value: this is the martingale measure.</p></div>
</section>

<section class="sec" id="d-folyamat">
<h2><span class="num">7</span>How does a trading period go, and how does the seller of the option hedge?</h2>
<ol class="steps">
  <li><span class="who">Investor, at t−1</span><b>The information.</b> $S(0), \dots, S(t-1)$, that is, $\mathcal{F}_{t-1}$, and the value of the portfolio, $V(t-1)$, are known.</li>
  <li><span class="who">Investor, at t−1</span><b>Decision.</b> The share position of the next period, γ(t), is calculated (for example from the replicating formula); this is $\mathcal{F}_{t-1}$-measurable, that is, predictable.</li>
  <li><span class="who">Investor, at t−1, at the old prices</span><b>Rearranging without money.</b> The investor buys or sells $\Delta\gamma(t)$ shares and pays for them from the bond account or puts the proceeds there: $\beta(t) = (V(t-1) - \gamma(t)S(t-1))/B(t-1)$.</li>
  <li><span class="who">Market, at t</span><b>The new price.</b> ρ(t) becomes known, and with it $S(t)$; the bond is $B(t) = (1+r)B(t-1)$.</li>
  <li><span class="who">Investor, at t</span><b>Valuation.</b> $V(t) = \beta(t)B(t) + \gamma(t)S(t)$, and $\Delta V(t) = rV(t-1) + \gamma(t)S(t-1)(\rho(t) - r)$.</li>
  <li><span class="who">Seller of the option, at T</span><b>Settlement.</b> If the strategy hedges the claim, $V(T) \ge f_T$: the buyer is paid from the liquidation of the portfolio; with a minimal hedge nothing is left.</li>
</ol>
</section>

<section class="sec" id="d-hibak">
<h2><span class="num">8</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The strategy is adapted: we choose γ(t) knowing the price at t.</b><p class="ok">✓ It is predictable: γ(t) is $\mathcal{F}_{t-1}$-measurable. If we could choose knowing the price at t, we would see into the future.</p></div>
  <div class="bad"><b>✗ With a self-financing strategy the value of the portfolio is constant.</b><p class="ok">✓ It does not change only at the moment of rearranging; between the periods it changes with the prices: $\Delta V = \beta\Delta B + \gamma\Delta S$.</p></div>
  <div class="bad"><b>✗ The price of a derivative is the expected value of the payoff.</b><p class="ok">✓ The fair price is the smallest hedging capital. The expected value under the physical p depends on p, the price does not; in the next chapter we see that it is a discounted expected value under a special $p^*$.</p></div>
  <div class="bad"><b>✗ The hedge has to work with probability 1.</b><p class="ok">✓ According to the definition of the notes, for every ω (in the finite binary model this is the same if every path has a positive probability).</p></div>
  <div class="bad"><b>✗ A European option is one concluded in Europe.</b><p class="ok">✓ European: it can be exercised only at expiry, and the payoff depends only on S(T). American: it can be exercised at any time until T. Bermudan: at times fixed in advance.</p></div>
  <div class="bad"><b>✗ Any a and b are allowed in the binary model.</b><p class="ok">✓ $-1 \lt a \lt r \lt b$ is needed; otherwise the price could be negative or there would be arbitrage.</p></div>
</div>
</section>

<section class="sec" id="d-quiz">
<h2><span class="num">9</span>Practice questions</h2>
<div class="quiz">
<details><summary>What is the difference between an adapted and a predictable process? Which one is the strategy, which one the value process?</summary>
<div class="ans">Adapted: $\mathcal{F}_t$-measurable (known at t); predictable: $\mathcal{F}_{t-1}$-measurable (already known at t−1). The strategy (β(t), γ(t)) is predictable, the value process V(t) and the prices are adapted.</div></details>
<details><summary>Write down the equation of self-financing and interpret it!</summary>
<div class="ans">$0 = \Delta\beta(t)B(t-1) + \Delta\gamma(t)S(t-1)$: when rearranging, the changes in the value of the bond and share holdings cancel each other, there is no injection or withdrawal of capital. An equivalent form: $\Delta V(t) = \beta(t)\Delta B(t) + \gamma(t)\Delta S(t)$, that is, value can arise only from the change in prices.</div></details>
<details><summary>Derive that in the binary market, for a self-financing strategy, $\Delta V(t) = rV(t-1) + \gamma(t)S(t-1)(\rho(t) - r)$!</summary>
<div class="ans">$\Delta V = \beta\,rB(t-1) + \gamma\rho S(t-1)$; adding and subtracting $r\gamma S(t-1)$: $r(\beta B(t-1) + \gamma S(t-1)) + \gamma S(t-1)(\rho - r)$, and because of self-financing the bracket is $V(t-1)$.</div></details>
<details><summary>S(0) = 100, r = 5%, a = −10%, b = 20%. What are the minimal hedge and the fair price for one period for a call option with strike K = 100?</summary>
<div class="ans">$f_u = 20$, $f_d = 0$, $\gamma^* = 20/(0.3\cdot 100) = 0.6667$. The fair price is $v = \gamma^* S_0 + (f_d - \gamma^*(1+a)S_0)/(1+r) = 66.67 - 60/1.05 = 9.52$. (Check with the formula of the next chapter: $p^* = (0.05+0.1)/0.3 = 0.5$, $0.5\cdot 20/1.05 = 9.52$.)</div></details>
<details><summary>Why is −1 &lt; a &lt; r &lt; b needed?</summary>
<div class="ans">$a \gt -1$ for the price to be positive. If $r \le a$, the share always yields at least the interest: buying shares with a loan is arbitrage. If $b \le r$, shorting the share and depositing the money is arbitrage.</div></details>
<details><summary>Which of the following are path-dependent: vanilla call, collar, Boston, lookback, Asian? Why does this matter?</summary>
<div class="ans">The lookback and the Asian are path-dependent (they depend on the minimum and on the average price), the others are of European type. For a path-dependent payoff several payoffs can belong to the same final price, so the nodes of the binomial tree cannot be merged: $2^T$ paths have to be followed.</div></details>
<details><summary>What is the definition of the fair price, and why would it lead to arbitrage if the option were more expensive?</summary>
<div class="ans">The smallest v with which a self-financing $(v, f_T)$-hedge exists. If the seller receives more than this, the obligation is hedged in every outcome from the fair price, and the surplus is kept without risk.</div></details>
</div>
</section>
`;

  // ---------- 3. Önfinanszírozó stratégia lépésről lépésre ----------
  function vizSF(root) {
    const f = frame(root, 'Self-financing strategy in three periods', 'Choose the path of the share price (up: 1 + b, down: 1 + a) and the share position in each period. The bond holding is determined by self-financing: rearranging takes place at the old price, no money comes or goes. The chart shows the value of the portfolio compared with the amount v₀(1 + r)ᵗ invested only in the bond.');
    const path = [1, 0, 1];
    [0, 1, 2].forEach(k => modeButtons(f, [`step ${k + 1}: up`, `step ${k + 1}: down`], i => { path[k] = i === 0 ? 1 : 0; upd(); }, path[k] ? 0 : 1));
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.3, max: 0, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.11, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sV = slider(f.ctr, { label: 'Initial capital v₀', min: 50, max: 200, step: 10, value: 100, format: n0 }, upd);
    const sG = [0.5, 0.3, 0.6].map((g, k) => slider(f.ctr, { label: `Share position γ(${k + 1})`, min: -1.5, max: 1.5, step: 0.1, value: g, format: n1 }, upd));
    function upd() {
      const r = sR.value, a = sA.value, b = sB.value, v0 = sV.value, S = [100], B = [1], beta = [], gam = sG.map(s => s.value), V = [v0], trade = [];
      for (let t = 1; t <= 3; t++) {
        const rho = path[t - 1] ? b : a; beta[t] = (V[t - 1] - gam[t - 1] * S[t - 1]) / B[t - 1];
        trade.push((gam[t - 1] - (t > 1 ? gam[t - 2] : 0)) * S[t - 1]);
        S[t] = S[t - 1] * (1 + rho); B[t] = B[t - 1] * (1 + r); V[t] = beta[t] * B[t] + gam[t - 1] * S[t];
      }
      const bond = [0, 1, 2, 3].map(t => v0 * B[t]), all = V.concat(bond);
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-0.2, 3.2], label: 'Time t', ticks: 4, format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [niceDn(Math.min(...all) - 5, 10), niceUp(Math.max(...all) + 5, 10)], label: 'Value', format: n0 },
        legend: [{ label: 'V(t): the value of the strategy', color: C1 }, { label: 'v₀(1 + r)ᵗ: bond only', color: C4 }],
        series: [{ type: 'line', data: bond.map((v, t) => [t, v]), color: C4, width: 2, dash: '6 4' }, { type: 'line', data: V.map((v, t) => [t, v]), color: C1, width: 2.4 }, { type: 'points', data: V.map((v, t) => [t, v]), color: C1, r: 6 }],
        tooltip: p => `t = ${n0(p[0])}: ${n2(p[1])}` });
      f.out.innerHTML = `<span>Price path: <b>${S.map(n1).join(' → ')}</b></span><span>V(3) = <b>${n2(V[3])}</b></span><span>Bond only: <b>${n2(bond[3])}</b></span>`;
      const steps = [];
      for (let t = 1; t <= 3; t++) {
        const rho = path[t - 1] ? b : a, dV = V[t] - V[t - 1], g = gam[t - 1];
        steps.push([`<b>Period ${t}.</b> Rearranging at time ${t - 1} at the old price (${n1(S[t - 1])}): ${t === 1 ? 'from the initial capital' : `shares worth ${n2(Math.abs(trade[t - 1]))}: ${trade[t - 1] >= 0 ? 'purchase, paid from the bond account' : 'sale, with the proceeds put into the bond account'}`}. The bond holding from self-financing:`, String.raw`\beta(${t}) = \frac{V(${t - 1}) - \gamma(${t})S(${t - 1})}{B(${t - 1})} = \frac{${F(V[t - 1])} - ${pr(g, 1)}\cdot ${F(S[t - 1])}}{${F(B[t - 1], 4)}} = ${F(beta[t], 3)}`]);
        steps.push([`The new price: \\(\\rho(${t}) = ${F(rho, 2)}\\), \\(S(${t}) = ${F(S[t])}\\), \\(B(${t}) = ${F(B[t], 4)}\\). The value, and a check with the decomposition (interest plus risky surplus):`, String.raw`V(${t}) = ${F(beta[t], 3)}\cdot ${F(B[t], 4)} + ${pr(g, 1)}\cdot ${F(S[t])} = ${F(V[t])}, \qquad \Delta V = ${F(r, 3)}\cdot ${F(V[t - 1])} + ${pr(g, 1)}\cdot ${F(S[t - 1])}\cdot(${F(rho, 2)} - ${F(r, 3)}) = ${F(dV)}`]);
      }
      steps.push(['Try it: with γ = 0 in every period the strategy moves along the bond-only line. With a negative γ (short) a falling price brings a gain. Whatever you set, the value of the portfolio does not change when it is rearranged; the cash flow timeline in the figure above shows this.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. Kifizetések a bináris fa összes pályáján ----------
  function vizPay(root) {
    const f = frame(root, 'European and path-dependent payoffs on all 16 paths of the four-step binary tree', 'Every point is a price path: the horizontal axis shows the price at expiry S(4), the vertical one the payoff. For European-type claims a single payoff belongs to each S(4), for path-dependent ones (lookback, Asian) several can belong to the same final price: the path matters.');
    let kind = 0;
    const KINDS = ['Vanilla call', 'Collar', 'Boston option', 'Lookback call', 'Asian option'];
    modeButtons(f, KINDS, i => { kind = i; upd(); });
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.3, max: -0.02, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const sK1 = slider(f.ctr, { label: 'Strike K (or K₁)', min: 70, max: 130, step: 1, value: 100, format: n0 }, upd);
    const sK2 = slider(f.ctr, { label: 'K₂ (upper bound of the collar; Boston: K₂ − K₁ is the cost)', min: 100, max: 160, step: 1, value: 115, format: n0 }, upd);
    function pay(k, P, K1, K2) {
      const ST = P[P.length - 1];
      if (k === 0) return Math.max(ST - K1, 0);
      if (k === 1) return Math.min(Math.max(K1, ST), Math.max(K1, K2));
      if (k === 2) return Math.max(ST - K1, 0) - (K2 - K1);
      if (k === 3) return ST - Math.min(...P);
      return Math.max(ST - P.reduce((s, x) => s + x, 0) / P.length, 0);
    }
    function upd() {
      const a = sA.value, b = sB.value, K1 = sK1.value, K2 = sK2.value, rows = [];
      for (let m = 0; m < 16; m++) { const P = [100]; const ups = []; for (let t = 0; t < 4; t++) { const u = (m >> (3 - t)) & 1; ups.push(u); P.push(P[t] * (1 + (u ? b : a))); } rows.push({ P, ups, f: pay(kind, P, K1, K2) }); }
      const xs = rows.map(r => r.P[4]), ys = rows.map(r => r.f), xLo = niceDn(Math.min(...xs) - 5, 10), xHi = niceUp(Math.max(...xs) + 5, 10);
      const ref = []; for (let x = xLo; x <= xHi; x += (xHi - xLo) / 80) ref.push([x, Math.max(x - K1, 0)]);
      const yLo = Math.min(0, niceDn(Math.min(...ys) - 2, 10)), yHi = niceUp(Math.max(...ys, ...ref.map(p => p[1])) + 2, 10);
      const ser = [{ type: 'line', data: ref, color: MUTED, width: 1.5, dash: '5 4', hover: false }, { type: 'hline', value: 0, color: MUTED, dash: '2 4' }, { type: 'points', data: rows.map(r => [r.P[4], r.f]), color: kind >= 3 ? C2 : C1, r: 6 }];
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [xLo, xHi], label: 'Price at expiry S(4)', format: n0 }, y: { domain: [yLo, yHi], label: 'Payoff f₄', format: n0 },
        legend: [{ label: KINDS[kind] + ' (by path)', color: kind >= 3 ? C2 : C1, point: true }, { label: 'vanilla call with K (for comparison)', color: MUTED }],
        series: ser, tooltip: p => { const r = rows.find(q => Math.abs(q.P[4] - p[0]) < 1e-9 && Math.abs(q.f - p[1]) < 1e-9); return r ? `path ${r.ups.map(u => (u ? '↑' : '↓')).join('')}: S = ${r.P.map(n0).join('→')}, f = ${n2(r.f)}` : ''; } });
      const distinctS = new Set(xs.map(x => x.toFixed(6))).size, distinctF = new Set(ys.map(y => y.toFixed(6))).size;
      f.out.innerHTML = `<span>Different values of S(4): <b>${distinctS}</b></span><span>Different payoffs: <b>${distinctF}</b></span><span>${kind >= 3 ? '<b>Path-dependent</b>: the path matters too' : '<b>European type</b>: only S(4) matters'}</span>`;
      const ex = rows[10], P = ex.P, avg = P.reduce((s, x) => s + x, 0) / 5, mn = Math.min(...P);
      const tex = [String.raw`(S(4) - K)^{+} = (${F(P[4])} - ${F(K1, 0)})^{+} = ${F(Math.max(P[4] - K1, 0))}`, String.raw`\min[\max(${F(K1, 0)}, ${F(P[4])}), ${F(Math.max(K1, K2), 0)}] = ${F(pay(1, P, K1, K2))}`,
        String.raw`(${F(P[4])} - ${F(K1, 0)})^{+} - (${F(K2, 0)} - ${F(K1, 0)}) = ${F(pay(2, P, K1, K2))}`, String.raw`S(4) - \min_{s} S(s) = ${F(P[4])} - ${F(mn)} = ${F(P[4] - mn)}`,
        String.raw`K_T = \frac{${P.map(x => F(x)).join(' + ')}}{5} = ${F(avg)}, \quad (S(4) - K_T)^{+} = ${F(Math.max(P[4] - avg, 0))}`];
      explain(f.calc, null, [
        ['The 16 paths: up (1 + b) or down (1 + a) at every step. S(4) depends only on the number of up steps (0–4), so there are only 5 different final prices; the order, however, changes the other points of the path.', String.raw`S(4) = 100\,(1 + ${F(b, 2)})^{k}(1 ${a < 0 ? '-' : '+'} ${F(Math.abs(a), 2)})^{4-k}, \quad k = 0, \dots, 4`],
        [`An example: the prices of the path ${ex.ups.map(u => (u ? '↑' : '↓')).join('')} are ${P.map(n2).join(', ')}. The payoff of the chosen claim on this path:`, tex[kind]],
        ['Try the lookback and the Asian option: above the same S(4) there are several points (for example ↑↑↓↓ and ↓↓↑↑ end at the same place, but their minimum and average differ). With the collar the payoff is confined between K₁ and K₂; the Boston option is a call option shifted by the cost K₂ − K₁, and it can be negative too.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Egyperiódusú fedezés: a legkisebb fedező tőke ----------
  function vizHedge(root) {
    const f = frame(root, 'Hedging for one period: how much initial capital is needed with a given share position γ?', 'We want to hedge a call option for one period. With a given share position γ, v(γ) is the smallest initial capital with which we obtain at least the payoff in both states (up, down). The minimum of the curve is the minimal (replicating) hedge, and its value is the fair price. Any other γ hedges too, but from more capital (superhedge).');
    const sR = slider(f.ctr, { label: 'Interest rate r', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Down return a', min: -0.3, max: -0.01, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Up return b', min: 0.11, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Strike K', min: 80, max: 118, step: 1, value: 100, format: n0 }, upd);
    const sG = slider(f.ctr, { label: 'The chosen share position γ', min: -0.5, max: 1.5, step: 0.01, value: 1, format: n2 }, upd);
    function upd() {
      const r = sR.value, a = sA.value, b = sB.value, K = sK.value, g = sG.value, S0 = 100, Su = S0 * (1 + b), Sd = S0 * (1 + a), fu = Math.max(Su - K, 0), fd = Math.max(Sd - K, 0);
      const vu = x => x * S0 + (fu - x * Su) / (1 + r), vd = x => x * S0 + (fd - x * Sd) / (1 + r), v = x => Math.max(vu(x), vd(x));
      const gs = (fu - fd) / (Su - Sd), vs = v(gs), gr = []; for (let x = -0.5; x <= 1.5001; x += 0.02) gr.push(x);
      const all = gr.map(v).concat([vs]); const yLo = niceDn(Math.min(...all, 0) - 2, 10), yHi = niceUp(Math.max(...all) + 2, 10);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [-0.5, 1.5], label: 'Share position γ', format: n1 }, y: { domain: [yLo, yHi], label: 'Initial capital needed v(γ)', format: n0 },
        legend: [{ label: 'condition in the “up” state', color: C3 }, { label: 'condition in the “down” state', color: C2 }, { label: 'v(γ): the maximum of the two', color: C1 }, { label: 'minimal hedge', color: C4, point: true }],
        series: [{ type: 'line', data: gr.map(x => [x, vu(x)]), color: C3, width: 1.5, dash: '5 4', hover: false }, { type: 'line', data: gr.map(x => [x, vd(x)]), color: C2, width: 1.5, dash: '5 4', hover: false },
          { type: 'line', data: gr.map(x => [x, v(x)]), color: C1, width: 2.6 }, { type: 'vline', value: g, color: MUTED, dash: '3 4' }, { type: 'points', data: [[g, v(g)]], color: C1, r: 6 }, { type: 'points', data: [[gs, vs]], color: C4, r: 7 }],
        tooltip: p => `γ = ${n2(p[0])}: v = ${n2(p[1])}` });
      const Vu = (v(g) - g * S0) * (1 + r) + g * Su, Vd = (v(g) - g * S0) * (1 + r) + g * Sd, ps = (r - a) / (b - a);
      f.out.innerHTML = `<span>For the chosen γ: v(γ) = <b>${n2(v(g))}</b></span><span>Minimal hedge: γ* = <b>${n3(gs)}</b>, fair price <b>${n2(vs)}</b></span><span>Extra capital: <b>${n2(v(g) - vs)}</b></span>`;
      explain(f.calc, null, [
        ['The two possible prices at expiry and the payoff of the call option:', String.raw`S_u = 100(1 + ${F(b, 2)}) = ${F(Su)},\ f_u = ${F(fu)}; \qquad S_d = 100(1 ${a < 0 ? '-' : '+'} ${F(Math.abs(a), 2)}) = ${F(Sd)},\ f_d = ${F(fd)}`],
        ['With initial capital v and γ shares the remainder \\(v - \\gamma S_0\\) is in the bond; the value at expiry has to be at least the payoff in both states. Solving for v:', String.raw`v \ge \gamma S_0 + \frac{f_u - \gamma S_u}{1+r}, \qquad v \ge \gamma S_0 + \frac{f_d - \gamma S_d}{1+r}`],
        [`With the chosen γ = ${n2(g)} the larger bound is the capital needed, and the values at expiry are:`, String.raw`v(${F(g)}) = ${F(v(g))}, \qquad V_u = ${F(Vu)} \ge ${F(fu)}, \qquad V_d = ${F(Vd)} \ge ${F(fd)}`],
        ['The minimum is where the two bounds are equal, that is, we obtain exactly the payoff in both states (minimal hedge):', String.raw`\gamma^* = \frac{f_u - f_d}{S_u - S_d} = \frac{${F(fu)} - ${F(fd)}}{${F(Su)} - ${F(Sd)}} = ${F(gs, 4)}, \qquad C = ${F(gs, 4)}\cdot 100 + \frac{${F(fd)} - ${F(gs, 4)}\cdot ${F(Sd)}}{${F(1 + r, 3)}} = ${F(vs)}`],
        ['A preview of the next chapter: the same number also comes out of the discounted expected payoff calculated with the probability \\(p^* = (r-a)/(b-a)\\), and the physical p does not appear anywhere.', String.raw`p^* = \frac{${F(r, 3)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(ps, 4)}, \qquad \frac{p^* f_u + (1-p^*)f_d}{1+r} = ${F((ps * fu + (1 - ps) * fd) / (1 + r))}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['pfm/diszkret'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        V: ['V(t)', 'The value process: the value of the portfolio after trading round t, β(t)B(t) + γ(t)S(t).'], v0: ['v₀, v', 'Initial capital: the value of the strategy at time 0.'],
        bt: ['β(t)', 'The number of bonds held in period t (negative: loan). Predictable.'], gm: ['γ(t)', 'The number of shares held in period t (negative: short). Predictable.'],
        B: ['B(t)', 'The price of the bond (risk-free deposit): B(t) = (1 + r)B(t − 1).'], S: ['S(t)', 'The price of the share at time t; random.'], r: ['r', 'The constant, non-random interest rate of the bond.'],
        rh: ['ρ(t)', 'The return of the share in period t: S(t) = (1 + ρ(t))S(t − 1); in the binary market a or b.'], a: ['a', 'The down return of the binary market (−1 < a < r).'], b: ['b', 'The up return of the binary market (b > r).'],
        p: ['p', 'The (physical, subjective) probability that ρ(t) = b.'], q: ['q', 'q = 1 − p, the probability of the down step.'], ps: ['p*', 'The probability under the martingale measure: (r − a)/(b − a) (next chapter).'],
        Ft: ['𝓕_t', 'Filtration: the information known up to time t, σ(S(0), …, S(t)).'], sig: ['σ(·)', 'The σ-algebra generated by the variables in the brackets.'],
        D: ['Δ', 'Differencia: ΔX(t) = X(t) − X(t − 1).'], fT: ['f_T', 'Contingent claim: the payoff at expiry, a function of the path of the share price.'], K: ['K', 'Strike.'],
        K1: ['K₁, K₂', 'Strikes or bounds (collar, Boston option).'], M: ['M(T)', 'The lowest price during the term (lookback option).'], KT: ['K_T', 'The average price (the strike of the Asian option).'],
        C: ['C_{f_T}', 'The fair price of the claim: the smallest initial capital with which a hedging strategy exists.'], SF: ['SF', 'The set of self-financing strategies.'], pi: ['π', 'Investment strategy: (β(t), γ(t)).'],
        Om: ['Ω', 'The set of outcomes (price paths); ω is one outcome.'], E: ['𝔼', 'Expected value.'], pos: ['(x)⁺', 'Positive part: max(x, 0).'],
        Su: ['S_u, S_d', 'The up and down branches of the one-period model: (1 + b)S₀ and (1 + a)S₀.'], fu: ['f_u, f_d', 'The payoff on the up and down branches.'], gs: ['γ*', 'The share position of the minimal (replicating) hedge.'],
      },
      symbols: [
        [String.raw`V_\pi(?:\(T,\s*\omega\)|\(t\)|\(0\)|\(T\))?|(?<![A-Za-z\\{_])V\((?:t(?:\s*[+-]\s*1)?|\d|T)\)|(?<![A-Za-z\\{_])V_(?:u|d)`, 'V'], [String.raw`(?<![A-Za-z\\{_])v_0|(?<![A-Za-z\\{_])v(?=\s*(?:\\ge|=|\\gt|\(\\gamma))`, 'v0'],
        [String.raw`\\beta\((?:t(?:\s*[+-]\s*1)?|s|\d)\)|\\Delta\\beta\((?:t(?:\s*[+-]\s*1)?)\)|\\beta(?![A-Za-z])`, 'bt'], [String.raw`\\gamma\((?:t(?:\s*[+-]\s*1)?|s|\d)\)|\\Delta\\gamma\((?:t(?:\s*[+-]\s*1)?)\)|\\gamma\^\*|\\gamma(?![A-Za-z])`, 'gm'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:t(?:\s*[+-]\s*1)?|s|\d|T)\)|\\Delta B\((?:t|s)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])S\((?:t(?:\s*[+-]\s*1)?|s|\d|T)\)|\\Delta S\((?:t|s)\)|(?<![A-Za-z\\{_])S_0`, 'S'],
        [String.raw`\\rho\((?:t|s|\d)\)|\\rho(?![A-Za-z])`, 'rh'], [String.raw`p\^\*|p\^\{\*\}`, 'ps'], [String.raw`\\mathcal\{F\}_(?:\{t-1\}|\{t-\}|t|0|s)`, 'HUF'],
        [String.raw`f_T|f_\{T\}`, 'fT'], [String.raw`K_1|K_2`, 'K1'], [String.raw`K_T`, 'KT'], [String.raw`M\(T\)`, 'M'], [String.raw`C_\{f_T\}`, 'C'], [String.raw`\\text\{SF\}`, 'SF'], [String.raw`\\pi(?![A-Za-z])`, 'pi'],
        [String.raw`\\mathbb\{E\}`, 'E'], [String.raw`S_u|S_d`, 'Su'], [String.raw`f_u|f_d`, 'fu'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'],
      ],
      terms: [
        ['filtration', 'Filtration', 'A sequence of σ-algebras growing with time; 𝓕_t is the information known up to t.'], ['adapted', 'Adapted process', '𝓕_t-measurable for every t: known at t.'],
        ['predictable', 'Predictable process', '𝓕_{t−1}-measurable for every t: already known at t − 1.'], ['value process', 'Value process', 'The value of the portfolio: V(t) = β(t)B(t) + γ(t)S(t).'],
        ['self-financing', 'Self-financing strategy', 'The value of the portfolio does not change when it is rearranged: no injection or withdrawal of capital.'], ['injection', 'Injection of capital', 'We put money into the portfolio when rearranging it.'],
        ['withdrawal', 'Withdrawal of capital', 'Money leaves the portfolio when it is rearranged (dividend, transaction cost).'], ['contingent claim', 'Contingent claim', 'A payoff at expiry given as a function of the path of the share price (derivative).'],
        ['path-dependent', 'Path-dependent claim', 'The payoff depends on the whole price path, not only on the price at expiry.'], ['hedging strateg', 'Hedging strategy (hedge)', 'A self-financing strategy whose value at expiry is at least the payoff in every outcome.'],
        ['minimal hedge', 'Minimal hedge', 'A hedging strategy whose value at expiry is exactly the payoff in every outcome.'], ['fair price', 'Fair price', 'The smallest initial capital with which the claim can be hedged.'],
        ['arbitrage', 'Arbitrage', 'A risk-free, certain profit without initial capital.'], ['binary market', 'Binary market', 'A model in which the return of the share is independently a or b in every period.'],
        ['σ-algebra', 'σ-algebra', 'A system of events closed under complement and countable union; it describes the known information.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizSF(c.querySelector('#viz-sf')); vizPay(c.querySelector('#viz-pay')); vizHedge(c.querySelector('#viz-hedge'));
      wireJumps(c);
    },
  };
})();
