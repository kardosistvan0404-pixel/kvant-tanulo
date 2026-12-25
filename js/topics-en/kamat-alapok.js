/* English version of js/topics/kamat-alapok.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), p2 = pct(2), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));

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

  // A házi feladat határidős görbéje: f(0, t) féléves szakaszokon (t = 0; 0,5; …; 7), százalékban
  const FWD = [4.5, 4.7, 4.8, 4.6, 4.5, 4.2, 4.3, 4.6, 4.5, 4.6, 4.3, 4.5, 4.7, 4.6, 4.6].map(v => v / 100);
  const DT = 0.5;
  // görbe eltolással (shift) és dőléssel (tilt: 7 év alatt ennyit emelkedik a görbe, lineárisan)
  const curveF = (shift, tilt) => FWD.map((f, i) => f + shift + tilt * (i * DT + DT / 2 - 3.75) / 7);
  // P(0, t) a szakaszonként állandó határidős kamatból (a kamattömeg integrálja)
  function discount(fw, t) { let s = 0; for (let i = 0; i < fw.length; i++) { const a = i * DT, b = a + DT; if (t <= a) break; s += fw[i] * (Math.min(t, b) - a); } return Math.exp(-s); }
  const intF = (fw, t) => -Math.log(discount(fw, t));

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  // a kamatcsere pénzáramlásai a fenti görbén (100-as névérték, K = 4,3%)
  const IRSCF = (() => {
    const fl = [], fx = [];
    for (let k = 1; k <= 14; k++) { const v = 100 * (Math.exp(FWD[k - 1] * DT) - 1); fl.push({ t: k, v, text: k === 1 || k === 14 ? `+${n2(v)}` : '' }); }
    for (let y = 1; y <= 7; y++) fx.push({ t: 2 * y, v: -4.3, text: y === 1 || y === 7 ? '−4.30' : '' });
    return { fl, fx };
  })();
  const DEALS = {
    irs: { w: 900, h: 270, aria: 'Interest rate swap: exchanging fixed and floating interest',
      nodes: { A: party(170, 70, 'Company (payer)', 'has a floating-rate loan', 'me', 220), B: party(730, 70, 'Bank (receiver)', 'market maker', 'bank', 200), H: party(170, 215, 'Lending bank', 'floating-rate loan', 'cp', 220) },
      edges: [{ from: 'A', to: 'B', label: 'fixed 4.3% per year', color: 'c2', lane: -1 }, { from: 'B', to: 'A', label: 'floating: semi-annual reference rate', color: 'c3', lane: -1 },
        { from: 'A', to: 'H', label: 'floating interest on the loan', color: 'c2' }],
      caption: 'Interest rate swap (IRS) on a notional of 100 million for 7 years. The company fixes the interest on its floating-rate loan: it receives the semi-annual reference rate from the bank (and pays the interest on the loan with it), and in return pays 4.3% fixed interest per year. Its whole interest burden thus becomes fixed. Nobody pays the notional, only the interest; the two legs are netted on days when both are due. The “payer” is the party paying the fixed rate, the “receiver” is the party receiving the fixed rate.' },
    irscf: { type: 'cf', n: 14, w: 900, rowH: 110, left: 210, right: 70, ticks: ['0', '', '1', '', '2', '', '3', '', '4', '', '5', '', '6', '', '7'],
      rows: [{ name: 'Floating leg (received)', sub: '100·(e^(0.5·f) − 1) every half year', flows: IRSCF.fl }, { name: 'Fixed leg (paid)', sub: '4.3% · 100 per year', flows: IRSCF.fx }],
      caption: 'The cash flows of the payer swap on the forward curve of the homework (years, floating payment every half year). We do not know the floating payments today; the arrows show the values expected from today\'s forward rates (with a forward rate of 4.5%, for half a year 100·(e^0.0225 − 1) = 2.28). The fixed payment is 4.30 per year. The swap is worth 0 today if the fixed rate is exactly the par swap rate.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Interest Rate Models · Chapter 1</p>
  <h1>Yield curve, short rate and interest rate swap in continuous time</h1>
  <p class="hero-lead">Interest rate models answer a single question: how much is a fixed amount in the future worth today, and how does this change with time? The answer is the price of zero-coupon bonds, $p(t,T)$. The yield curve, forward rates and the price of every interest rate product come from this: the interest rate swap, the cap, the swaption. In this chapter we build up the language used by the models of the next chapters (Vasicek, CIR, multi-factor models).</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{p(t,T) = \mathbb{E}^{*}\Big[e^{-\int_t^T r(s)\,ds}\,\Big|\,\mathcal{F}_t\Big]} \qquad \htmlClass{c-prem}{f(t,T) = -\frac{\partial\ln p(t,T)}{\partial T}} \qquad r(t) = f(t,t)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>zero-coupon price: the expected value of a discounted payment of 1</span><span><i class="c-prem-bg"></i>forward rate: the local slope of the curve</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-gorbe"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 L30 52 L30 40 L52 40 L52 30 L74 30 L74 34 L96 34 L96 26 L112 26" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 52 C 40 36, 70 30, 112 28" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>1. The yield curve</b><span>the relation of p, y, f</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 34 L20 30 L32 38 L44 26 L56 32 L68 22 L80 30 L92 26 L112 28" stroke="currentColor" stroke-width="2" fill="none" opacity=".45"/><path d="M8 34 L20 38 L32 34 L44 42 L56 40 L68 46 L80 42 L92 48 L112 44" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Risk-neutral pricing</b><span>short rate, Jensen</span></a></li>
    <li><a href="#c-swap"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 20 H100" stroke="var(--hero-accent)" stroke-width="2.5" marker-end="url(#a)"/><path d="M100 44 H20" stroke="currentColor" stroke-width="2" opacity=".6"/><circle cx="20" cy="20" r="4" fill="var(--hero-accent)"/><circle cx="100" cy="44" r="4" fill="currentColor"/></svg><b>3. Interest rate swap</b><span>fixed ↔ floating, par rate</span></a></li>
    <li><a href="#c-swaption"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 L60 52 L112 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M60 6 V58" stroke="currentColor" stroke-dasharray="3 3" opacity=".5"/></svg><b>4. Swaption</b><span>option on a swap</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-gorbe">Yield curve</a><a href="#c-arazas">Risk-neutral pricing</a><a href="#c-swap">Interest rate swap</a><a href="#c-swaption">Swaption, cap</a><a href="#c-folyamat">The course of the deal</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The discrete-time basics are discussed in the chapters <a href="#/bnp/hozamgorbe">Yield curve, spot and forward</a> and <a href="#/bnp/swap">Swaps</a> of Introduction to Numerical Finance, the risk-neutral measure and Girsanov's theorem in <a href="#/pfm/girszanov">Chapter 7</a> of Mathematics of Financial Processes I.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Zero-coupon bond</b><i>pays only at maturity</i><p>A bond that pays exactly 1 unit at the maturity T and nothing before. Its price at t is $p(t,T)$; $p(T,T) = 1$. Every fixed cash flow can be written as a sum of such bonds, so these are the “building blocks”.</p></div>
  <div><b>Discount factor</b><i>price of a zero-coupon bond</i><p>The value $p(0,T)$ taken today: this is how much 1 unit due at T is worth today. All the information of the yield curve is in the function $T \mapsto p(0,T)$.</p></div>
  <div><b>Continuous yield</b><i>zero rate, spot rate</i><p>$y(t,T) = -\frac{\ln p(t,T)}{T - t}$: the constant, continuously compounded interest rate at which the price of the bond is $p = e^{-y(T-t)}$. The function $T \mapsto y(0,T)$ is the (zero-coupon) yield curve.</p></div>
  <div><b>Forward rate</b><i>instantaneous forward rate</i><p>$f(t,T) = -\partial_T\ln p(t,T)$: the interest rate that can be locked in today (at t) for an infinitely short loan starting at T. The yield is the average of the forward rates: $y(t,T) = \frac{1}{T-t}\int_t^T f(t,u)\,du$.</p></div>
  <div><b>Cumulative rate</b><i>integral of the forward rates</i><p>$\int_0^T f(0,u)\,du = -\ln p(0,T)$: the sum of the forward rates until maturity. The Excel template of the course also calculates in this way: it adds up halves of the semi-annual forward rates, and p(0,T) is the exponential of minus this sum: $p(0,T) = e^{-\text{cumulative rate}}$.</p></div>
  <div><b>Short rate</b><i>r(t)</i><p>$r(t) = f(t,t)$: the instantaneous, “overnight” interest rate. Short rate models (Vasicek, CIR) describe the dynamics of this, and derive the whole yield curve from it.</p></div>
  <div><b>Bank account, numéraire</b><i>money market account</i><p>$B(t) = e^{\int_0^t r(s)\,ds}$: the investment that always earns the short rate. In risk-neutral pricing this is the unit of measurement: every price divided by B is a martingale.</p></div>
  <div><b>Risk-neutral measure</b><i>$P^*$</i><p>The probability measure under which prices measured against B are martingales. The course denotes it by $P^*$. In an interest rate model the drift of the short rate under $P^*$ contains the risk premium (the market price of risk).</p></div>
  <div><b>Interest rate swap (IRS)</b><i>fixed for floating</i><p>An agreement in which one party pays fixed, the other floating interest on the same notional. The party paying the fixed rate is the “payer”, the one receiving it is the “receiver”. The notional does not change hands.</p></div>
  <div><b>Par swap rate</b><i>the fair fixed rate</i><p>The fixed rate at which the swap is worth 0 today. This is what the market quotes; the long end of the yield curve is often given by swap rates.</p></div>
  <div><b>Swaption</b><i>swap option</i><p>The right (not the obligation) to enter into an interest rate swap at a fixed rate K agreed in advance. European: it can be exercised at a single time; Bermudan: at several times fixed in advance.</p></div>
  <div><b>Cap, floor</b><i>interest rate cap, floor</i><p>In every interest period the cap pays the part of the reference rate above K: a borrower with a floating rate thus buys a “ceiling” on the interest burden. The floor pays the part below K. The piece for a single period is the caplet and the floorlet, respectively.</p></div>
  <div><b>Basis point, DV01</b><i>dollar value of 01</i><p>1 basis point = 0.01 percentage point. The DV01 (PV01) shows how much the value of a position changes if the yield curve shifts by 1 basis point.</p></div>
</div>

<h3>A little history</h3>
<p>Frederick Macaulay introduced duration in 1938, and Irving Fisher described as early as 1896 that long rates are averages of expected short rates (expectations hypothesis). Modern interest rate modelling began with Oldřich Vasicek's paper of 1977: he was the first to write the short rate as a mean-reverting diffusion and to derive the whole yield curve from it without arbitrage. In 1985 John Cox, Jonathan Ingersoll and Stephen Ross obtained from a general equilibrium model the square-root diffusion (CIR), in which the interest rate cannot be negative.</p>
<p>These models cannot exactly reproduce today's yield curve. Thomas Ho and Sang-Bin Lee (1986), then John Hull and Alan White (1990) “fitted” the model to the market curve with a time-dependent drift; the Hull–White tree is still a standard pricer of Bermudan swaptions today. David Heath, Robert Jarrow and Andrew Morton (1992) modelled the whole forward curve, and Alan Brace, Dariusz Gatarek and Marek Musiela (1997) the (discrete) interest rates quoted in the market (LIBOR market model). Since the crisis after 2008 secured (OIS) and unsecured rates have separated, and from 2014 negative interest rates also became reality in the euro area; LIBOR was replaced in 2021–23 by risk-free overnight rates (€STR, SOFR).</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Everything comes from one curve</strong><p>$p(0,T)$, $y(0,T)$ and $f(0,T)$ are three views of the same information; from any of them the other two can be calculated. The forward curve is the “detailed”, the yield curve the “averaged” picture.</p></div>
  <div class="tile t2"><strong>The short rate is the engine</strong><p>If we know how the short rate moves under the measure $P^*$, the price of every zero-coupon bond is the expected value of the discounted 1. We fit the parameters of the model to today's curve and to option prices.</p></div>
  <div class="tile t3"><strong>The floating leg is always at par</strong><p>At the interest fixing a floating-rate bond is worth exactly its face value. This is why we can calculate the value of an interest rate swap without a model, from today's discount factors only; an option (swaption), on the other hand, only with a model.</p></div>
</div>

<details class="derive"><summary>Derivation: why is $p(t,T) = \mathbb{E}^*[e^{-\int_t^T r}\mid\mathcal{F}_t]$, and what does it have to do with the forward rate?</summary>
<p><b>1. Martingale property.</b> By the fundamental theorem of asset pricing (Mathematics of Financial Processes I, Chapter 4), in an arbitrage-free market there is a measure $P^*$ under which the price of every traded asset, measured against the bank account, is a martingale. For the zero-coupon bond: $\frac{p(t,T)}{B(t)} = \mathbb{E}^*\big[\frac{p(T,T)}{B(T)}\mid\mathcal{F}_t\big]$.</p>
<p><b>2. Substitution.</b> $p(T,T) = 1$ and $B(t)/B(T) = e^{-\int_t^T r(s)\,ds}$, so</p>
$$p(t,T) = \mathbb{E}^*\Big[\frac{B(t)}{B(T)}\,\Big|\,\mathcal{F}_t\Big] = \mathbb{E}^*\Big[e^{-\int_t^T r(s)\,ds}\,\Big|\,\mathcal{F}_t\Big]$$
<p><b>3. The forward rate as an arbitrage-free price.</b> Today (at t) we sell one bond maturing at T, and from its price we buy $\frac{p(t,T)}{p(t,T+h)}$ bonds maturing at $T+h$: the cash flow today is 0, at T it is $-1$, at $T+h$ it is $+\frac{p(t,T)}{p(t,T+h)}$. This is a loan starting at T with length h, whose interest rate (continuously compounded) is</p>
$$f(t;T,T+h) = \frac{\ln p(t,T) - \ln p(t,T+h)}{h} \;\xrightarrow{h \to 0}\; -\frac{\partial\ln p(t,T)}{\partial T} = f(t,T)$$
<p><b>4. Backwards.</b> Integrating, $\ln p(t,T) = -\int_t^T f(t,u)\,du$ (because $p(t,t) = 1$), so $p(t,T) = e^{-\int_t^T f(t,u)\,du}$, and in the limit $T \to t$ $f(t,t) = r(t)$.</p>
</details>

<h3>The assumptions of the framework, and why they are needed</h3>
<div class="assume">
<p><b>1. There is a liquid zero-coupon bond for every maturity (or the curve can be constructed uniquely).</b> In reality only a few bonds and swaps are quoted; the maturities in between are filled in by interpolation (for example with piecewise constant forward rates, as in the homework). The method of interpolation influences the shape of the forward curve and the prices of derivatives.</p>
<p><b>2. The market is arbitrage-free, so $P^*$ exists.</b> This makes the price an expected value. If prices allowed arbitrage, there would be no measure under which every discounted price is a martingale.</p>
<p><b>3. We discount with a single risk-free curve.</b> Before 2008 this was natural; today we discount with the secured (OIS) curve, and estimate floating interest from the reference rate's own curve (multi-curve framework). The textbook models use a single curve.</p>
<p><b>4. There is no counterparty risk.</b> Both parties of the swap certainly perform. In reality collateral (CSA) and central clearing (CCP) come close to this; the remaining risk is priced with CVA.</p>
<p><b>5. The short rate is a function of one (or a few) state variables.</b> In one-factor models the interest rates of all maturities move from the same random source, so they are perfectly correlated. Such a model cannot move the slope and the curvature of the curve independently; this is why multi-factor models are needed (Chapter 4).</p>
<p><b>6. Continuous compounding and simplified day count.</b> The formulas work with continuous interest and with times in fractions of a year. In the market interest rates are quoted as simple interest with various day count conventions (act/360, 30/360); for exact pricing these have to be converted.</p>
</div>
</section>

<section class="sec" id="c-gorbe">
<h2><span class="num">1</span>The three faces of the yield curve</h2>
<p>We can look at the same curve in three ways. The discount factor $p(0,T)$ decreases with maturity (with positive interest rates). The yield $y(0,T)$ is the average interest rate between 0 and T. The forward rate $f(0,T)$ is the interest rate, which can be fixed today, of a very short loan starting at T: this is the “local” information of the curve. In the homework the forward rate is constant within each half year, so the discount factor follows from the cumulative rate.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Discount factor ↔ yield</span>$$p(0,T) = e^{-y(0,T)\,T}, \qquad y(0,T) = -\frac{\ln p(0,T)}{T}$$<p>The yield is an annual rate with continuous compounding.</p></div>
  <div class="fcard"><span class="flabel">Discount factor ↔ forward rate</span>$$f(0,T) = -\frac{\partial\ln p(0,T)}{\partial T}, \qquad p(0,T) = e^{-\int_0^T f(0,u)\,du}$$<p>The forward rate is the slope of the log discount curve (with the sign reversed).</p></div>
  <div class="fcard"><span class="flabel">Yield ↔ forward rate</span>$$y(0,T) = \frac{1}{T}\int_0^T f(0,u)\,du, \qquad f(0,T) = y + T\,\frac{\partial y}{\partial T}$$<p>If the yield curve is rising, the forward curve is above it; if it is falling, below it.</p></div>
  <div class="fcard"><span class="flabel">Piecewise constant f (homework)</span>$$p(0, t_n) = \exp\Big(-\Delta t\sum_{i=0}^{n-1}f_i\Big), \qquad \Delta t = \tfrac{1}{2}$$<p>The cumulative rate is the sum of the semi-annual forward rates, each with weight one half.</p></div>
</div>
<div class="viz" id="viz-gorbe"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">2</span>Risk-neutral pricing and the short rate</h2>
<p>A short rate model gives the dynamics of r under the measure $P^*$: $dr = \mu(t, r)\,dt + \sigma(t, r)\,dW^*$. The bond price is then an expected value, $p(t,T) = \mathbb{E}^*[e^{-\int_t^T r}\mid\mathcal{F}_t]$, and since r is a Markov process, it depends only on t and $r(t)$: $p(t,T) = F(t, r(t); T)$. The function F solves a partial differential equation (the “Black–Scholes equation” of bond prices).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Term structure equation</span>$$F_t + \mu F_r + \tfrac{1}{2}\sigma^2F_{rr} - rF = 0, \qquad F(T, r) = 1$$<p>It is given by the Itô formula and the martingale condition: $F(t, r(t))/B(t)$ is a $P^*$-martingale, so its dt term is 0.</p></div>
  <div class="fcard"><span class="flabel">Affin modellek</span>$$p(t,T) = e^{A(t,T) - B(t,T)\,r(t)}$$<p>If μ and σ² are linear in r (Vasicek, CIR), the solution is exponential-affine, and A and B come from ordinary differential equations (Riccati).</p></div>
  <div class="fcard"><span class="flabel">Jensen and convexity</span>$$p(0,T) = \mathbb{E}^*\big[e^{-\int_0^T r}\big] \gt e^{-\mathbb{E}^*\int_0^T r}$$<p>$e^{-x}$ is convex, so the fluctuation of the interest rate raises the price of the bond and lowers long yields (convexity correction).</p></div>
</div>
<details class="derive"><summary>Derivation: the term structure equation and a simple example ($dr = \sigma\,dW^*$)</summary>
<p><b>1. Itô formula.</b> For $F = F(t, r)$ $dF = (F_t + \mu F_r + \tfrac{1}{2}\sigma^2F_{rr})\,dt + \sigma F_r\,dW^*$. The differential of the quotient $F/B$ is $d(F/B) = \frac{1}{B}(dF - rF\,dt)$.</p>
<p><b>2. Martingale condition.</b> $F/B$ is a martingale under $P^*$, so its dt term vanishes: $F_t + \mu F_r + \tfrac{1}{2}\sigma^2F_{rr} - rF = 0$, with terminal condition $F(T, r) = 1$. (Feynman–Kac: the expected value formula and the PDE give the same F.)</p>
<p><b>3. Example: $dr = \sigma\,dW^*$ (Merton, 1973).</b> Then $r(s) = r_0 + \sigma W^*(s)$ and $\int_0^T r\,ds = r_0T + \sigma\int_0^T W^*(s)\,ds$. The integral is normal with expected value 0 and variance $\int_0^T\int_0^T\min(s, u)\,ds\,du = T^3/3$. By the formula of the lognormal expected value:</p>
$$p(0,T) = \exp\Big(-r_0T + \frac{\sigma^2T^3}{6}\Big), \qquad y(0,T) = r_0 - \frac{\sigma^2T^2}{6}$$
<p><b>4. The lesson.</b> In this model the yield curve bends downwards purely because of volatility (convexity), and for a large T it can even be negative: this is why mean reversion (Vasicek) is needed, which limits the long-term standard deviation.</p>
</details>
<div class="viz" id="viz-mc"></div>
</section>

<section class="sec" id="c-swap">
<h2><span class="num">3</span>Valuing the interest rate swap (IRS)</h2>
<p>In the payer swap we pay fixed interest K on the payment dates $T_1 \lt \dots \lt T_n$ (the year fraction is $\tau_k = T_k - T_{k-1}$), and receive the floating interest fixed at the beginning of the period. The value of the floating leg is given by a simple replication: we roll 1 unit invested at T₀ from period to period at the floating rate, and at $T_n$ we get back the 1. The interest payments are the proceeds of this strategy, so the floating leg is worth $p(0,T_0) - p(0,T_n)$ today.</p>
<div class="deal" data-deal="irs"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Floating leg</span>$$V_{\text{float}}(0) = p(0,T_0) - p(0,T_n)$$<p>Without a model, only from today's curve. For a spot-starting swap ($T_0 = 0$) $1 - p(0,T_n)$.</p></div>
  <div class="fcard"><span class="flabel">Fixed leg, annuity</span>$$V_{\text{fix}}(0) = K\sum_{k=1}^{n}\tau_k\,p(0,T_k) = K \cdot A(0)$$<p>The annuity $A(0) = \sum\tau_kp(0,T_k)$ (PVBP): the present value of 1 unit of fixed interest.</p></div>
  <div class="fcard"><span class="flabel">Payer swap and par rate</span>$$V_{\text{payer}} = p(0,T_0) - p(0,T_n) - K\,A(0), \qquad S(0) = \frac{p(0,T_0) - p(0,T_n)}{A(0)}$$<p>The swap is worth 0 if $K = S$. If interest rates rise, S grows, and the value of the payer swap becomes positive.</p></div>
  <div class="fcard"><span class="flabel">With the notation of the homework</span>$$\mathrm{IRS}(t) = 1 - p(t, 7) - K\sum_{T_k \gt t}p(t, T_k)$$<p>Annual fixed payment ($\tau_k = 1$), the swap starts at the exercise and ends at 7 years.</p></div>
</div>
<div class="deal" data-deal="irscf"></div>
<div class="viz" id="viz-swap"></div>
</section>

<section class="sec" id="c-swaption">
<h2><span class="num">4</span>Swaption and cap: here a model is needed</h2>
<p>A payer swaption is the right to enter at $T_0$ into a payer swap with fixed rate K. When it is exercised, the value of the swap is $A(T_0)\,(S(T_0) - K)$, so the payoff is $A(T_0)\,(S(T_0) - K)^+$: an option on the future swap rate. Its price already depends on how much the interest rate fluctuates, so a model is needed. In the market it is quoted with the Black (lognormal) or the Bachelier (normal) formula, in implied volatility; for a Bermudan swaption (several exercise dates) a short rate model and a tree are needed (Chapter 5).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The payoff of the European payer swaption</span>$$X(T_0) = A(T_0)\big(S(T_0) - K\big)^+ = \Big(1 - p(T_0,T_n) - K\sum_k\tau_kp(T_0,T_k)\Big)^+$$<p>The same thing: a put option on a coupon bond with coupon K and redemption 1 at maturity, with strike 1.</p></div>
  <div class="fcard"><span class="flabel">Bermudan swaption</span>$$V(t) = \max\Big(\mathrm{IRS}(t),\ \mathbb{E}^*\big[e^{-\int_t^{t'}r}V(t')\mid\mathcal{F}_t\big]\Big)$$<p>On every exercise date we compare immediate exercise with waiting: this is the optimal stopping of the American option (Mathematics of Financial Processes I, Chapter 3) on the interest rate tree.</p></div>
  <div class="fcard"><span class="flabel">Cap = the sum of caplets</span>$$\text{caplet}_k = \tau_k\,p(0,T_k)\,\mathbb{E}^{T_k}\big[(L_k - K)^+\big]$$<p>Every caplet is an option on the reference rate $L_k$ of the period. Equivalently, a put on the zero-coupon bond, so in affine models it has a closed formula.</p></div>
</div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">5</span>How is an interest rate swap concluded?</h2>
<ol class="steps">
  <li><span class="who">Company</span><b>Identifying the risk.</b> It has a floating-rate loan and does not want a rise in interest rates to increase its burden. It decides to fix the interest rate for 7 years.</li>
  <li><span class="who">Company, bank</span><b>Master agreement.</b> The parties conclude an ISDA master agreement (in Hungary often the bank's own master agreement) and a collateral agreement (CSA): this lays down netting, the events of default and the handling of collateral.</li>
  <li><span class="who">Bank</span><b>Quote.</b> The market maker calculates the par swap rate from today's swap curve and adds its margin (counterparty risk, cost of capital). For example: “7-year payer swap: 4.30%”.</li>
  <li><span class="who">Company, bank</span><b>Deal and confirmation.</b> They conclude the deal by telephone or on an electronic platform; the bank sends a written confirmation with the notional, the fixed rate, the reference rate, the payment dates and the day count.</li>
  <li><span class="who">Bank, CCP</span><b>Clearing.</b> For interbank deals the swap is cleared by a central counterparty (for example LCH); the parties pay daily variation margin according to the change in market value.</li>
  <li><span class="who">Calculation agent</span><b>Interest fixing and payment.</b> For a term rate (BUBOR, EURIBOR) the reference rate is fixed at the beginning of each period; an overnight rate (€STR) is compounded over the period. On the payment date the difference of the two legs is paid in one amount, netted.</li>
  <li><span class="who">Bank</span><b>Hedging and closing.</b> The market maker hedges the interest rate risk with other swaps or government bond futures. Before maturity the swap can be bought back or transferred at its market value (with the formula above).</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The yield and the forward rate are the same.</b><p class="ok">✓ The yield is the average of the forward rates between 0 and T; the forward rate is the local value at T. With a rising curve the forward rate is above the yield.</p></div>
  <div class="bad"><b>✗ The bond price is 1 discounted with the expected short rate.</b><p class="ok">✓ $\mathbb{E}^*[e^{-\int r}] \ne e^{-\mathbb{E}^*\int r}$: because of convexity the price is larger. Moreover, we have to calculate under $P^*$, not under the real measure.</p></div>
  <div class="bad"><b>✗ An interest rate model is needed to value an interest rate swap.</b><p class="ok">✓ The swap is linear: its value depends only on today's discount factors. A model is needed for products with an option (swaption, cap).</p></div>
  <div class="bad"><b>✗ The payer swap receives the fixed interest.</b><p class="ok">✓ The payer pays the fixed and receives the floating rate; it gains when interest rates rise.</p></div>
  <div class="bad"><b>✗ In the swap the notional is exchanged too.</b><p class="ok">✓ In an interest rate swap only the interest moves. In a cross-currency swap the principal is exchanged too.</p></div>
  <div class="bad"><b>✗ The forward rate is the best forecast of the future short rate.</b><p class="ok">✓ $f(0,T)$ is an expected value under the T-forward measure (which differs from $P^*$ as well), not the real expectation: it also contains a risk premium and a convexity effect.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>Write down the relation between $p(0,T)$, $y(0,T)$ and $f(0,T)$!</summary>
<div class="ans">$p = e^{-yT}$, $f = -\partial_T\ln p$, $p = e^{-\int_0^Tf}$, $y = \frac{1}{T}\int_0^Tf$, $f = y + Ty'$.</div></details>
<details><summary>Derive that $p(t,T) = \mathbb{E}^*[e^{-\int_t^Tr}\mid\mathcal{F}_t]$!</summary>
<div class="ans">$p(t,T)/B(t)$ is a $P^*$-martingale, $p(T,T) = 1$, so $p(t,T) = B(t)\,\mathbb{E}^*[1/B(T)\mid\mathcal{F}_t] = \mathbb{E}^*[e^{-\int_t^Tr}\mid\mathcal{F}_t]$.</div></details>
<details><summary>What PDE does the bond price solve in a Markov short rate model?</summary>
<div class="ans">$F_t + \mu F_r + \frac{1}{2}\sigma^2F_{rr} - rF = 0$, $F(T, r) = 1$, ahol $dr = \mu\,dt + \sigma\,dW^*$.</div></details>
<details><summary>Calculate the bond price and the yield in the model $dr = \sigma\,dW^*$!</summary>
<div class="ans">$\int_0^Tr \sim N(r_0T, \sigma^2T^3/3)$, so $p = e^{-r_0T + \sigma^2T^3/6}$, $y = r_0 - \sigma^2T^2/6$.</div></details>
<details><summary>Why is the floating leg worth $p(0,T_0) - p(0,T_n)$?</summary>
<div class="ans">Investing 1 at T₀ at the floating rate and paying out the interest in every period, we get back the 1 at $T_n$. The price of this today is $p(0,T_0)$, and the 1 received at the end is worth $p(0,T_n)$ today; the difference is the present value of the interest payments.</div></details>
<details><summary>What is the par swap rate, and how do we calculate it?</summary>
<div class="ans">The K at which the swap is worth 0 today: $S = \frac{p(0,T_0) - p(0,T_n)}{\sum_k\tau_kp(0,T_k)}$.</div></details>
<details><summary>What is the payoff of a payer swaption, and why is an interest rate model needed for it?</summary>
<div class="ans">$A(T_0)(S(T_0) - K)^+$, where $A$ is the annuity. It is a non-linear (option) payoff, so its value depends on the distribution of interest rates, mainly on volatility, not only on today's curve.</div></details>
<details><summary>What is the difference between the European and the Bermudan swaption?</summary>
<div class="ans">The European one can be exercised on one day, the Bermudan one on several days fixed in advance (for example annually). We price the Bermudan one by backward induction on an interest rate tree, on every exercise date with the rule $\max(\text{exercise}, \text{waiting})$.</div></details>
</div>
</section>
`;

  // ---------- 1. Hozamgörbe ----------
  function vizGorbe(root) {
    const f = frame(root, 'The three views of the yield curve', 'The semi-annual forward curve of the homework (stepped, blue), the continuous yield calculated from it (pink) and the discount factor (on the right). You can shift and tilt the curve; for the chosen maturity T we calculate the cumulative rate, the discount factor and the yield step by step below.');
    const sSh = slider(f.ctr, { label: 'Parallel shift', min: -0.03, max: 0.03, step: 0.0025, value: 0, format: v => (v >= 0 ? '+' : '') + n0(v * 10000) + ' bp' }, upd);
    const sTi = slider(f.ctr, { label: 'Tilt (over 7 years)', min: -0.03, max: 0.03, step: 0.0025, value: 0, format: v => (v >= 0 ? '+' : '') + n0(v * 10000) + ' bp' }, upd);
    const sT = slider(f.ctr, { label: 'Maturity examined T (years)', min: 0.5, max: 7.5, step: 0.5, value: 3, format: n1 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const fw = curveF(sSh.value, sTi.value), T = sT.value;
      const step = []; fw.forEach((v, i) => { step.push([i * DT, v], [(i + 1) * DT, v]); });
      const ys = []; for (let t = 0.05; t <= 7.5001; t += 0.05) ys.push([t, intF(fw, t) / t]);
      const all = fw.concat(ys.map(p => p[1])), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.25 + 0.002;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 'maturity (years)', format: n0, ticks: 8 }, y: { domain: [lo - pad, hi + pad], label: 'interest rate', format: p2 },
        legend: [{ label: 'f(0, t) forward', color: C1 }, { label: 'y(0, t) yield', color: C2 }, { label: 'T', color: C4 }],
        series: [{ type: 'line', data: step, color: C1, width: 2.2 }, { type: 'line', data: ys, color: C2, width: 2.4 }, { type: 'vline', value: T, color: C4, dash: '4 4' }, { type: 'points', data: [[T, intF(fw, T) / T]], color: C4, r: 5 }],
        tooltip: p => `t = ${n2(p[0])}: ${p2(p[1])}` });
      const ds = []; for (let t = 0; t <= 7.5001; t += 0.05) ds.push([t, discount(fw, t)]);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 7.5], label: 'maturity (years)', format: n0, ticks: 8 }, y: { domain: [Math.min(...ds.map(p => p[1])) * 0.97, 1.01], label: 'p(0, t)', format: n2 },
        legend: [{ label: 'discount factor', color: C3 }, { label: 'p(0, T)', color: C4 }],
        series: [{ type: 'line', data: ds, color: C3, width: 2.4 }, { type: 'points', data: [[T, discount(fw, T)]], color: C4, r: 6 }], tooltip: p => `t = ${n2(p[0])}: ${n4(p[1])}` });
      const n = Math.round(T / DT), cum = intF(fw, T), P = Math.exp(-cum), y = cum / T, fT = fw[Math.min(n, fw.length - 1)];
      f.out.innerHTML = `<span>cumulative rate = <b>${n4(cum)}</b></span><span>p(0, ${n1(T)}) = <b>${n4(P)}</b></span><span>y(0, ${n1(T)}) = <b>${p3(y)}</b></span><span>f(0, ${n1(T)}) = <b>${p2(fT)}</b></span>`;
      const terms = fw.slice(0, n).map(v => F(v * 100, 2)).slice(0, 6).join(' + ') + (n > 6 ? ' + \\dots' : '');
      explain(f.calc, null, [
        [`The cumulative rate: the sum of the ${n} semi-annual forward rates between 0 and T = ${n1(T)}, each with weight one half (the terms are written in per cent):`, String.raw`\int_0^{${F(T, 1)}}f(0,u)\,du = 0.5\cdot\frac{${terms}}{100} = ${F(cum, 5)}`],
        ['The discount factor: the exponential of minus the cumulative rate.', String.raw`p(0, ${F(T, 1)}) = e^{-${F(cum, 5)}} = ${F(P, 5)}`],
        ['The yield: the cumulative rate divided by the maturity (the average of the forward rates).', String.raw`y(0, ${F(T, 1)}) = \frac{${F(cum, 5)}}{${F(T, 1)}} = ${pTex(y, 3)}`],
        [`The forward rate of the half-year section starting at T is ${p2(fT)}. ${fT > y ? 'This is above the yield: the curve is rising here (the next sections pull the yield up).' : 'This is below the yield: the curve pulls the yield down here.'}`, String.raw`f(0,T) = y + T\,\partial_Ty \;\Rightarrow\; \partial_Ty \approx \frac{${pr((fT - y) * 100, 3)}\%}{${F(T, 1)}}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Monte Carlo: p = E[exp(−∫r)] ----------
  function vizMC(root) {
    const f = frame(root, 'The bond price as an expected value: Jensen and convexity', 'The simplest model: dr = σ dW* (without drift). On the left 40 paths of the short rate, on the right the distribution of the discount factor, e^(−∫r), of 4000 paths. The bond price is the average of these, which because of convexity is larger than 1 discounted with the expected interest rate.');
    const sR = slider(f.ctr, { label: 'Initial short rate r₀', min: 0, max: 0.08, step: 0.005, value: 0.045, format: p1 }, upd);
    const sS = slider(f.ctr, { label: 'Interest rate volatility σ', min: 0.002, max: 0.03, step: 0.001, value: 0.01, format: v => n1(v * 10000) + ' bp' }, upd);
    const sT = slider(f.ctr, { label: 'Maturity T (years)', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    let seed = 3; actionButton(f, 'New simulation', () => { seed++; upd(); });
    const [L, R] = twin(f);
    function upd() {
      const r0 = sR.value, sig = sS.value, T = sT.value, M = 4000, steps = Math.max(40, T * 12), dt = T / steps, g = rng(500 + seed * 101);
      const paths = [], D = new Float64Array(M);
      for (let m = 0; m < M; m++) { let r = r0, I = 0; const pth = m < 40 ? [[0, r]] : null;
        for (let i = 0; i < steps; i++) { const r1 = r + sig * Math.sqrt(dt) * normal(g); I += 0.5 * (r + r1) * dt; r = r1; if (pth && (i + 1) % Math.ceil(steps / 60) === 0) pth.push([(i + 1) * dt, r]); }
        D[m] = Math.exp(-I); if (pth) paths.push(pth); }
      const mean = D.reduce((a, b) => a + b, 0) / M, sd = Math.sqrt(D.reduce((a, b) => a + (b - mean) ** 2, 0) / M), se = sd / Math.sqrt(M);
      const exact = Math.exp(-r0 * T + sig * sig * T ** 3 / 6), naive = Math.exp(-r0 * T);
      const allr = paths.flatMap(p => p.map(q => q[1])), rlo = Math.min(...allr, 0), rhi = Math.max(...allr);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't (years)', format: n0, ticks: 5 }, y: { domain: [rlo - 0.005, rhi + 0.005], label: 'r(t)', format: p0 },
        legend: [{ label: 'r(t) paths', color: C1 }, { label: 'r₀', color: C4 }, { label: '0%', color: MUTED }],
        series: paths.map(p => ({ type: 'line', data: p, color: fade(C1, 45), width: 1, hover: false })).concat([{ type: 'hline', value: r0, color: C4, dash: '4 4' }, { type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }]),
        tooltip: p => `t = ${n1(p[0])}: ${p2(p[1])}` });
      const lo = Math.min(...D), hi = Math.max(...D), nb = 40, w = (hi - lo) / nb || 1e-6, cnt = new Array(nb).fill(0); D.forEach(v => { cnt[Math.min(nb - 1, Math.floor((v - lo) / w))]++; });
      const bars = cnt.map((c, i) => ({ type: 'segment', from: [lo + (i + 0.5) * w, 0], to: [lo + (i + 0.5) * w, c / (M * w)], color: fade(C3, 75), width: Math.max(2, 300 / nb - 2) }));
      const ymax = Math.max(...cnt) / (M * w) * 1.1;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo - w, hi + w], label: 'e^(−∫r) discount factor', format: n2, ticks: 5 }, y: { domain: [0, ymax], label: 'density', format: n0 },
        legend: [{ label: 'average = p(0, T)', color: C2 }, { label: 'e^(−r₀T)', color: C4 }],
        series: bars.concat([{ type: 'vline', value: mean, color: C2, width: 2 }, { type: 'vline', value: naive, color: C4, dash: '4 4' }]), tooltip: p => `${n3(p[0])}` });
      f.out.innerHTML = `<span>MC price: <b>${n4(mean)}</b> ± ${n4(1.96 * se)}</span><span>exact: <b>${n4(exact)}</b></span><span>e^(−r₀T) = ${n4(naive)}</span><span>y(0, T) = <b>${p3(-Math.log(exact) / T)}</b></span>`;
      explain(f.calc, null, [
        ['The interest rate integral has a normal distribution: its expected value is \\(r_0T\\), its variance \\(\\sigma^2T^3/3\\) (from the covariance of the integral of the Wiener process).', String.raw`\int_0^T r\,ds \sim N\Big(${F(r0 * T, 4)},\ ${F(sig * sig * T ** 3 / 3, 6)}\Big)`],
        ['The formula of the lognormal expected value gives the bond price:', String.raw`p(0,T) = \mathbb{E}^*\big[e^{-\int_0^T r}\big] = e^{-r_0T + \sigma^2T^3/6} = e^{-${F(r0 * T, 4)} + ${F(sig * sig * T ** 3 / 6, 5)}} = ${F(exact, 5)}`],
        [`The simulated average (${n4(mean)}) reproduces this within the Monte Carlo error. 1 discounted with the expected interest rate is smaller than this: the difference is convexity (Jensen's inequality).`, String.raw`e^{-r_0T} = ${F(naive, 5)} \lt ${F(exact, 5)}, \qquad \frac{p(0,T)}{e^{-r_0T}} = e^{\sigma^2T^3/6} = ${F(exact / naive, 4)}`],
        [`Because of convexity the yield is below the initial interest rate, and it decreases quadratically with maturity. ${-Math.log(exact) / T < 0 ? 'Here it is already negative: this is a flaw of the model, because the standard deviation grows without limit.' : 'With a large σ and T it could be negative too: this is why mean reversion is needed.'}`, String.raw`y(0,T) = r_0 - \frac{\sigma^2T^2}{6} = ${pTex(r0, 2)} - ${pTex(sig * sig * T * T / 6, 3)} = ${pTex(-Math.log(exact) / T, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Kamatcsere ----------
  function vizSwap(root) {
    const f = frame(root, 'The value of the payer swap and the par swap rate', 'On the curve of the homework a payer swap starting at T₀, lasting until Tₙ and paying fixed interest annually (notional 100). On the left the present value of the payments of the fixed leg year by year (columns) and the floating leg as a whole; on the right the value of the swap as a function of the fixed rate: where it crosses 0, there is the par rate.');
    const sK = slider(f.ctr, { label: 'Fixed rate K', min: 0.03, max: 0.06, step: 0.0005, value: 0.043, format: p2 }, upd);
    const sT0 = slider(f.ctr, { label: 'Start T₀ (years)', min: 0, max: 5, step: 1, value: 2, format: n0 }, upd);
    const sTn = slider(f.ctr, { label: 'Maturity Tₙ (years)', min: 1, max: 7, step: 1, value: 7, format: n0 }, upd);
    const sSh = slider(f.ctr, { label: 'Shift of the curve', min: -0.02, max: 0.02, step: 0.0025, value: 0, format: v => (v >= 0 ? '+' : '') + n0(v * 10000) + ' bp' }, upd);
    const [L, R] = twin(f);
    function upd() {
      let T0 = sT0.value, Tn = sTn.value; if (Tn <= T0) { Tn = Math.min(7, T0 + 1); sTn.value = Tn; }
      const fw = curveF(sSh.value, 0), K = sK.value, Ts = []; for (let t = T0 + 1; t <= Tn; t++) Ts.push(t);
      const Ps = Ts.map(t => discount(fw, t)), A = Ps.reduce((a, b) => a + b, 0), P0 = discount(fw, T0), Pn = discount(fw, Tn), fl = P0 - Pn, S = fl / A, V = 100 * (fl - K * A);
      const bars = Ts.map((t, i) => ({ type: 'segment', from: [t, 0], to: [t, 100 * K * Ps[i]], color: C2, width: 22 }));
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [T0 - 0.2, 7.6], label: 'payment date (years)', format: n0, ticks: 8 }, y: { domain: [0, Math.max(100 * K * 1.25, 1)], label: 'present value (notional 100)', format: n1 },
        legend: [{ label: 'present value of the fixed payments (the total of the floating leg is below)', color: C2 }],
        series: bars.concat([{ type: 'points', data: Ts.map((t, i) => [t, 100 * K * Ps[i]]), color: C2, r: 3 }]), tooltip: p => `Year ${n0(p[0])}: ${n3(p[1])}` });
      const ks = []; for (let k = 0.02; k <= 0.0701; k += 0.001) ks.push([k, 100 * (fl - k * A)]);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0.02, 0.07], label: 'fixed rate K', format: p0, ticks: 6 }, y: { domain: [Math.min(...ks.map(p => p[1])) - 1, Math.max(...ks.map(p => p[1])) + 1], label: 'value of the payer swap', format: n0 },
        legend: [{ label: 'V(K)', color: C1 }, { label: 'par rate S', color: C4 }, { label: 'chosen K', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: ks, color: C1, width: 2.4 }, { type: 'vline', value: S, color: C4, dash: '4 4' }, { type: 'points', data: [[K, V]], color: C2, r: 6 }],
        tooltip: p => `K = ${p2(p[0])}: ${n2(p[1])}` });
      f.out.innerHTML = `<span>annuity A = <b>${n4(A)}</b></span><span>floating leg = <b>${n2(100 * fl)}</b></span><span>par rate S = <b>${p3(S)}</b></span><span>payer value = <b>${n3(V)}</b></span>`;
      explain(f.calc, null, [
        [`The discount factors for the payment dates (year ${Ts.join(', ')}) and the annuity (τ = 1 per year):`, String.raw`A = \sum_{k}p(0,T_k) = ${Ps.map(p => F(p, 4)).join(' + ')} = ${F(A, 4)}`],
        [`The floating leg: 1 unit invested at T₀ = ${T0}, rolled over at the floating rate and repaid at Tₙ = ${Tn}.`, String.raw`V_{\text{float}} = p(0,${T0}) - p(0,${Tn}) = ${F(P0, 4)} - ${F(Pn, 4)} = ${F(fl, 4)}`],
        ['The par swap rate: the fixed rate at which the two legs are equal.', String.raw`S = \frac{${F(fl, 4)}}{${F(A, 4)}} = ${pTex(S, 3)}`],
        [`The value of the payer swap with K = ${p2(K)}, for a notional of 100. ${V > 0 ? 'Positive: the par rate in the market is above the agreed fixed rate, the payer of the fixed rate has done well.' : 'Negative: the agreed fixed rate is above the par rate in the market, the payer of the fixed rate pays more than what would be the market rate today.'}`, String.raw`V = 100\,\big(${F(fl, 4)} - ${F(K, 4)}\cdot ${F(A, 4)}\big) = 100\cdot A\,(S - K) = ${F(V, 3)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['kamat/alapok'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        p: ['p(t, T)', 'The price at t of the zero-coupon bond paying 1 at T; p(T, T) = 1.'], y: ['y(t, T)', 'Continuous yield: −ln p(t, T)/(T − t).'], f: ['f(t, T)', 'Forward rate: −∂ ln p(t, T)/∂T.'],
        r: ['r(t)', 'Short rate: f(t, t), the instantaneous interest rate.'], B: ['B(t)', 'Bank account: e^{∫₀ᵗ r(s) ds}; the numéraire of risk-neutral pricing.'], Est: ['𝔼*', 'Expected value under the risk-neutral measure P*.'], Pst: ['P*', 'Risk-neutral measure: under it prices divided by B are martingales.'],
        F: ['F(t, r)', 'The bond price as a function of time and the short rate (in a Markov model).'], mu: ['μ(t, r)', 'The drift of the short rate under P*.'], sig: ['σ', 'The volatility of the short rate.'], W: ['W*', 'A Wiener process under the measure P*.'],
        AB: ['A(t, T), B(t, T)', 'In an affine model the coefficients in the exponent of the bond price: p = e^{A − B·r}.'], Ann: ['A(t)', 'Annuity: Σ τₖ p(t, Tₖ), the present value of one unit of fixed interest.'], S: ['S(t)', 'Par swap rate: the fixed rate at which the value of the swap is 0.'],
        K: ['K', 'The fixed rate in the swap, and the strike rate of the swaption.'], tau: ['τₖ', 'Year fraction: Tₖ − Tₖ₋₁.'], Tk: ['Tₖ', 'Payment dates; T₀ is the start, Tₙ the end of the swap.'], L: ['Lₖ', 'The (simple) reference rate of the k-th period.'], Ft: ['𝓕ₜ', 'The information available up to t.'], X: ['X(T₀)', 'The payoff of the swaption at exercise.'], V: ['V', 'Value (of a swap or option).'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])p\((?:t|0|T|T_0|T_[0-9kn]),\s*(?:T|t|T_[0-9kn]|T_n|T\+h|[0-9]+)\)`, 'p'], [String.raw`(?<![A-Za-z\\{_])p(?=\s*=\s*e)`, 'p'], [String.raw`(?<![A-Za-z\\{_])y\((?:t|0),\s*T\)`, 'y'], [String.raw`(?<![A-Za-z\\{_])f\((?:t|0),\s*(?:T|t|u)\)`, 'f'],
        [String.raw`(?<![A-Za-z\\{_])r\((?:t|s)\)`, 'r'], [String.raw`(?<![A-Za-z\\{_])r_0`, 'r'], [String.raw`(?<![A-Za-z\\{_])B\((?:t|T)\)`, 'B'], [String.raw`\\mathbb\{E\}\^\{?\*\}?`, 'Est'], [String.raw`P\^\{?\*\}?`, 'Pst'], [String.raw`W\^\{?\*\}?`, 'W'],
        [String.raw`\\mathcal\{F\}_t`, 'HUF'], [String.raw`(?<![A-Za-z\\{_])F\(t,\s*r(?:\(t\))?(?:;\s*T)?\)`, 'F'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`(?<![A-Za-z\\{_])A\((?:t,T|0|T_0)\)`, 'Ann'],
        [String.raw`(?<![A-Za-z\\{_])S\((?:0|T_0|t)\)`, 'S'], [String.raw`\\tau_k`, 'tau'], [String.raw`(?<![A-Za-z\\{_])L_k`, 'L'],
      ],
      terms: [
        ['zero-coupon', 'Zero-coupon bond', 'A bond paying 1 at maturity and no interest before.'], ['discount factor', 'Discount factor', 'p(0, T): today\'s value of 1 unit due at T.'], ['forward rate', 'Forward rate', 'The interest rate, which can be fixed today, of a loan starting in the future.'],
        ['short rate', 'Short rate', 'The instantaneous interest rate, r(t) = f(t, t).'], ['cumulative rate', 'Cumulative rate', 'The integral of the forward rate: −ln p(0, T).'], ['yield curve', 'Yield curve', 'The zero-coupon yield as a function of maturity.'],
        ['bank account', 'Bank account (money market account)', 'An investment continuously earning the short rate.'], ['risk-neutral', 'Risk-neutral measure', 'Under it prices measured against the bank account are martingales.'], ['interest rate swap', 'Interest rate swap (IRS)', 'Exchanging fixed and floating interest on the same notional.'],
        ['par swap', 'Par swap rate', 'The fixed rate at which the value of the swap is 0.'], ['annuity', 'Annuity (PVBP)', 'The present value of one unit of fixed interest on the payment dates of the swap.'], ['swaption', 'Swaption', 'An option to enter into an interest rate swap.'],
        ['bermudan', 'Bermudan option', 'An option that can be exercised on several dates fixed in advance (between the European and the American).'], ['caplet', 'Caplet', 'An option for one period on the part of the reference rate above K.'], ['convexity', 'Convexity', 'The curvature of the bond price in the interest rate; because of Jensen\'s inequality volatility raises the price.'],
        ['Jensen', 'Jensen\'s inequality', 'For a convex g 𝔼[g(X)] ≥ g(𝔼X).'], ['basis point', 'Basis point', '0.01 percentage point.'], ['DV01', 'DV01 (PV01)', 'The change in value for a 1 basis point shift of the curve.'], ['ISDA', 'ISDA master agreement', 'The standard master agreement for over-the-counter derivatives.'],
        ['CSA', 'CSA (Credit Support Annex)', 'The collateral annex of ISDA: the rules of exchanging collateral (margin).'], ['central counterpart', 'Central counterparty (CCP)', 'A clearing house that steps between the two parties of the deal and guarantees performance.'],
        ['payer', 'Payer swap', 'The side paying the fixed and receiving the floating rate.'], ['receiver', 'Receiver swap', 'The side receiving the fixed and paying the floating rate.'], ['Feynman–Kac', 'Feynman–Kac theorem', 'The identity of the expected value formula and the solution of the parabolic PDE.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizGorbe(c.querySelector('#viz-gorbe')); vizMC(c.querySelector('#viz-mc')); vizSwap(c.querySelector('#viz-swap'));
      wireJumps(c);
    },
  };
})();
