/* English version of js/topics/bnp-bsm.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);

  // Black–Scholes–Merton képlet folytonos hozamú osztalékkal / külföldi kamattal (dv); r és dv loghozam
  function bsm(S, K, r, T, s, dv = 0) {
    const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r - dv + s * s / 2) * T) / sq, d2 = d1 - sq;
    const DS = S * Math.exp(-dv * T), DK = K * Math.exp(-r * T), N1 = normCdf(d1), N2 = normCdf(d2);
    return { d1, d2, N1, N2, DS, DK, c: DS * N1 - DK * N2, p: DK * normCdf(-d2) - DS * normCdf(-d1) };
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    hedge: { w: 880, h: 260, nodes: { U: party(90, 70, 'Client', 'long call', 'me', 130), B: party(440, 70, 'Market-making bank', 'short call + hedge', 'bank', 180), M: party(790, 70, 'Stock market', '', 'mkt', 140), L: party(440, 215, 'Money market', 'risk-free loan', '', 170) },
      edges: [{ from: 'U', to: 'B', label: 'premium: 868.8', color: 'c2', lane: 1 }, { from: 'B', to: 'U', label: 'call option', color: 'muted', lane: 1 },
        { from: 'B', to: 'M', label: '0.7181 · 5000 = 3590.7', color: 'c2', lane: 1 }, { from: 'M', to: 'B', label: '0.7181 shares', color: 'c3', lane: 1 },
        { from: 'L', to: 'B', label: 'loan: 2721.9', color: 'c1', side: -1 }],
      caption: '868.8 + 2721.9 = 3590.7: the premium and the loan together exactly cover the purchase of the shares. As the price moves, the bank adjusts the number of shares daily (delta hedging).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Option pricing</p>
  <h1>Black–Scholes–Merton: the price of an option in a single formula</h1>
  <p class="hero-lead">If the share price moves continuously and randomly but with constant volatility, the risk of the option can be removed at every instant with the share. From this single idea follows a closed formula in which the expected return of the share does not even appear.</p>
  <div class="hero-formula">$$c = S\,\htmlClass{c-beta}{N(d_1)} - \htmlClass{c-prem}{K e^{-rT}}\,\htmlClass{c-beta}{N(d_2)}, \qquad d_{1,2} = \frac{\ln(S/K) + (r \pm \tfrac{1}{2}\sigma^2)T}{\sigma\sqrt{T}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>values of the normal distribution function (probability-like weights)</span><span><i class="c-prem-bg"></i>the present value of the strike</span></div>
  </div>
  <ol class="story">
    <li><a href="#bs-gbm"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 44 L16 40 L24 46 L34 34 L44 38 L54 26 L64 30 L74 20 L84 24 L94 14 L104 18 L114 8" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M6 44 L18 48 L28 42 L40 50 L52 44 L64 52 L76 46 L88 54 L100 48 L114 56" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/></svg><b>1. Brownian motion</b><span>How does the price move?</span></a></li>
    <li><a href="#bs-eloszlas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 58 C20 58 26 10 44 10 C64 10 74 50 114 56" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M60 22 C70 32 80 50 114 56 L114 58 L60 58 Z" fill="var(--hero-accent)" opacity=".7"/></svg><b>2. Distribution</b><span>Lognormal final price</span></a></li>
    <li><a href="#bs-keplet"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 L60 56 L112 6" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><path d="M8 55 C40 54 60 44 112 10" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. The formula</b><span>Price of the call and the put</span></a></li>
    <li><a href="#bs-iv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 14 C30 40 50 50 60 50 C70 50 90 40 112 20" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><g fill="currentColor"><circle cx="20" cy="27" r="3.5"/><circle cx="40" cy="44" r="3.5"/><circle cx="60" cy="50" r="3.5"/><circle cx="80" cy="45" r="3.5"/><circle cx="100" cy="30" r="3.5"/></g></svg><b>4. Implied volatility</b><span>Back from the market price</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#bs-hatter">Theory</a><a href="#bs-gbm">Brownian motion</a><a href="#bs-eloszlas">Lognormal distribution</a><a href="#bs-keplet">BS formula</a><a href="#bs-pde">BS equation</a> <a href="#bs-iv">Implied volatility</a><a href="#bs-deviza">Dividends and currencies</a><a href="#bs-hibak">Mistakes</a><a href="#bs-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="bs-hatter">
<h2><span class="num">0</span>Theoretical background: where does the formula come from?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Stochastic process</b><i>random function of time</i><p>A random quantity that changes over time, for example the price of a share. It does not predict a single number but describes which paths the price can take and how likely they are.</p></div>
  <div><b>Brownian motion (Wiener process)</b><i>its symbol is $W_t$</i><p>The continuous-time model of “pure randomness”. It starts at zero, and its increments are independent and normally distributed: $W_{t+\Delta t} - W_t \sim N(0, \Delta t)$. The standard deviation is therefore $\sqrt{\Delta t}$, not $\Delta t$: it can move surprisingly far even in a short time. It is named after the botanist Robert Brown, who in 1827 observed pollen particles darting about in water.</p></div>
  <div><b>Geometric Brownian motion (GBM)</b><i>exponential Brownian motion</i><p>The usual model of the share price: it is not the price but the <em>log return</em> that moves as a Brownian motion. The price therefore never becomes negative, and it is the fluctuation in percentage terms (not in forints) that is constant. The course prepared this in the <a href="#/bnp/hozamok">Returns</a> chapter, with log returns.</p></div>
  <div><b>Drift (μ)</b><i>drift</i><p>The expected annual return of the share, continuously compounded. In the real world it includes the risk premium. Surprisingly, it does not appear in the BS formula.</p></div>
  <div><b>Volatility (σ)</b><i>annualised standard deviation</i><p>The annual standard deviation of the log return. If the daily standard deviation is known, we multiply it by $\sqrt{252}$ (trading days) to get the annual level, because the standard deviation of independent increments grows with the square root of time. This is the only input of the BS model that cannot be observed directly.</p></div>
  <div><b>Lognormal distribution</b><i>the exponential of a normal variable</i><p>A random variable is lognormal if its logarithm is normal. Under GBM the price at expiry $S_T$ is of this kind: skewed to the right, taking only positive values, with a mean larger than its median.</p></div>
  <div><b>Standard normal distribution function N(x)</b><i>cumulative normal</i><p>The probability that a standard normal variable is smaller than $x$. $N(0) = 0.5$, $N(1.645) = 0.95$, and $N(-x) = 1 - N(x)$. In Excel: NORM.S.DIST(x, TRUE).</p></div>
  <div><b>Continuous discounting</b><i>$e^{-rT}$</i><p>In the BS formula $r$ is a <em>log rate</em> (continuously compounded rate), and the present value factor is $e^{-rT}$. If the problem gives an effective rate, it has to be converted first: $r = \ln(1 + r_{\text{eff}})$. If it gives the price of a zero-coupon bond, then simply $e^{-rT} = P(0,T)$.</p></div>
  <div><b>Delta hedging</b><i>neutralising the price risk</i><p>Alongside the option we buy or short enough shares for the value of the position not to react to a small price change. If this is adjusted from instant to instant in continuous time, the risk disappears completely: this is the key to the BS derivation.</p></div>
  <div><b>Risk-neutral measure (Q)</b><i>pricing measure</i><p>The same idea as the probability $q$ of the <a href="#/bnp/crr">CRR tree</a>, in continuous time: the probabilities of an “invented” world in which the expected return of every product is the risk-free rate. We use it for pricing and discount at $r$.</p></div>
  <div><b>Implied volatility</b><i>the market's σ</i><p>The $\sigma$ which, put into the BS formula, gives exactly the option price seen in the market. Traders often quote options in implied volatility rather than in forints.</p></div>
</div>

<h3>A little history</h3>
<p>The mathematics of option pricing is surprisingly old. In 1900, in his Paris doctoral thesis (<i>Théorie de la spéculation</i>), <b>Louis Bachelier</b> already modelled stock exchange prices with Brownian motion and priced options, five years before Einstein described the same process in physics. For half a century almost nobody read his work. The mathematical foundations were laid by <b>Norbert Wiener</b> (1923) and <b>Kiyosi Itô</b> (1944, stochastic calculus).</p>
<p>In 1965 <b>Paul Samuelson</b> rediscovered Bachelier and proposed geometric Brownian motion instead, so that prices could not be negative. By then several option formulas existed (Sprenkle 1961, Boness 1964, Samuelson 1965), but each contained an unknown discount rate or the risk appetite of investors, so they were unusable in practice.</p>
<p>The breakthrough was made by <b>Fischer Black and Myron Scholes</b>, who realised that a continuously rebalanced share+option portfolio is risk-free, so it must earn the risk-free rate. Their paper (<i>The Pricing of Options and Corporate Liabilities</i>) was rejected by several journals and finally appeared in 1973. In the same year <b>Robert Merton</b> proved it rigorously with arbitrage arguments and extended it (dividends, changing interest rates), hence the “Merton” in the name. The Chicago options exchange (CBOE) also opened in April 1973, and within a few years even traders' pocket calculators knew the formula. In 1997 Scholes and Merton received the Nobel prize; Black had died in 1995.</p>
<p>The market also exposed the limits of the model: after the 1987 stock market crash implied volatility began to “smile” as a function of the strike (see the section on <a href="#bs-iv">implied volatility</a>), and in 1998 the hedge fund LTCM, of which Scholes and Merton were partners, collapsed with huge losses. The formula is still the common language of the market, but everyone knows that its assumptions are only approximations.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>1. The risk can be removed</strong><p>The prices of the option and the share are moved by the same randomness ($dW$). If we hold $-\Delta$ shares alongside the option, the random term drops out, and for an instant we get a risk-free portfolio.</p></div>
  <div class="tile t2"><strong>2. Risk-free, so it earns r</strong><p>If it earned more, we would buy it on credit; if less, we would short it and deposit the money. This absence of arbitrage gives a single equation for the price of the option: the BS partial differential equation.</p></div>
  <div class="tile t3"><strong>3. μ disappears</strong><p>In the hedged portfolio the expected return of the share drops out, so the price of the option does not depend on it. We get the same price as if everyone were risk neutral: this is risk-neutral pricing.</p></div>
</div>

<details class="derive"><summary>Derivation 1: Itô's lemma and the BS partial differential equation</summary>
<p>The model of the share price is geometric Brownian motion. In words: over a short time $dt$ the percentage change of the price consists of a deterministic part ($\mu\,dt$) and a random part ($\sigma\,dW$):</p>
$$dS = \mu S\,dt + \sigma S\,dW$$
<p>The value of the option $V(S,t)$ is a function of the price and time. The ordinary chain rule is not enough here, because the standard deviation of $dW$ is $\sqrt{dt}$, so $(dW)^2$ cannot be neglected: its value is $dt$. In the Taylor expansion the term with the second derivative therefore remains. This is <b>Itô's lemma</b>:</p>
$$dV = \Big(\frac{\partial V}{\partial t} + \mu S \frac{\partial V}{\partial S} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2}\Big)dt + \sigma S\frac{\partial V}{\partial S}\,dW$$
<p>Take one option and sell $\Delta = \partial V/\partial S$ shares alongside it: $\Pi = V - \Delta S$. The change of this is $d\Pi = dV - \Delta\,dS$. After substitution the $dW$ terms cancel out exactly, and so do the $\mu$ terms:</p>
$$d\Pi = \Big(\frac{\partial V}{\partial t} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2}\Big)dt$$
<p>There is no randomness in this, so the portfolio is risk-free, and in an arbitrage-free market it earns the risk-free rate: $d\Pi = r\,\Pi\,dt = r(V - \Delta S)dt$. Setting the two equal gives the <b>Black–Scholes equation</b>:</p>
$$\frac{\partial V}{\partial t} + r S \frac{\partial V}{\partial S} + \frac{1}{2}\sigma^2 S^2 \frac{\partial^2 V}{\partial S^2} = r V$$
<p>Every derivative that depends only on $S$ and $t$ satisfies this equation; products are distinguished only by the condition at expiry ($V(S,T) = \max(S-K,0)$ for a call).</p>
</details>

<details class="derive"><summary>Derivation 2: the formula from the risk-neutral expected value</summary>
<p>The solution of the BS equation (Feynman–Kac theorem) is that the price of the option is the risk-neutral expected value of the payoff, discounted at $r$. In the risk-neutral world the drift is $r$ instead of $\mu$, so the price at expiry is:</p>
$$S_T = S\,e^{(r - \frac{1}{2}\sigma^2)T + \sigma\sqrt{T}\,Z}, \qquad Z \sim N(0,1)$$
<p>The payoff of the call is $\max(S_T - K, 0)$, which can be split into two parts: if $S_T &gt; K$, we receive $S_T$ and pay $K$:</p>
$$c = e^{-rT}\Big(E_Q\big[S_T\,\mathbf{1}\{S_T &gt; K\}\big] - K\,Q(S_T &gt; K)\Big)$$
<p><b>The second term:</b> $S_T &gt; K$ exactly when $Z &gt; -d_2$, where $d_2 = \frac{\ln(S/K) + (r - \sigma^2/2)T}{\sigma\sqrt{T}}$. Its probability is $Q(S_T&gt;K) = N(d_2)$.</p>
<p><b>The first term:</b> here the term $\sigma\sqrt{T}Z$ in the exponent is combined with the exponent of the normal density (completing the square). The result is $E_Q[S_T\mathbf{1}\{S_T&gt;K\}] = S e^{rT} N(d_1)$, where $d_1 = d_2 + \sigma\sqrt{T}$. Discounted:</p>
$$c = S\,N(d_1) - K e^{-rT} N(d_2)$$
<p>The put follows in the same way, or from <a href="#/bnp/kifizetes">put–call parity</a>: $p = c - S + Ke^{-rT} = Ke^{-rT}N(-d_2) - S\,N(-d_1)$.</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The price follows geometric Brownian motion with constant volatility.</b> It follows that the price at expiry is lognormal, and this gives the normal distribution function in the formula. In reality the distribution of returns has “fatter tails” (large swings are more frequent), and volatility changes over time. This is why the market gives different implied volatilities for different strikes.</p>
<p><b>2. The risk-free rate is constant and known, and anyone can borrow or deposit without limit at this rate.</b> In delta hedging we finance the purchase of shares with a loan, and we compare the return of the hedged portfolio with this rate. With changing interest rates the formula is still a good approximation if we use the zero-coupon rate valid until expiry.</p>
<p><b>3. Trading is continuous and there are no transaction costs.</b> The risk disappears completely only if the delta is adjusted at every instant. In fact hedging is done daily or less often, and every adjustment costs money, so the hedge is not perfect, and market makers ask for a bid–ask spread around the BS price.</p>
<p><b>4. The share pays no dividend during the life of the option</b> (or pays a known, continuous dividend yield). A dividend reduces the share price, which makes the call cheaper and the put dearer. With a continuous dividend yield the formula is easy to modify (see the section on <a href="#bs-deviza">currencies</a>).</p>
<p><b>5. The option is European: it can be exercised only at expiry.</b> The formula is the expected value of a single payoff at expiry. There is no closed formula for an American put; it has to be priced on a tree or numerically. The price of an American call on a share that pays no dividend, however, is the same, because it is never worth exercising early.</p>
<p><b>6. The market is frictionless: short selling is possible, products are infinitely divisible, there are no taxes.</b> The hedging portfolio may contain fractional shares and short positions. If shorting is prohibited or expensive, arbitrage on the put side does not work perfectly.</p>
<p><b>7. There is no arbitrage opportunity.</b> This is the engine of the derivation: the hedged portfolio earns exactly $r$ because otherwise a certain profit could be made. If the market price deviates from the model and the other assumptions are true, an arbitrage opens up.</p>
</div>
</section>

<section class="sec" id="bs-gbm">
<h2><span class="num">1</span>Geometric Brownian motion: how does the price move?</h2>
<p>According to the model, in every small time step the price changes by an expected growth and a normally distributed random shock. The effect of the random shock is proportional to $\sqrt{t}$, that of the expected growth to $t$, so in the short run randomness dominates, in the long run the trend.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The “instantaneous” form of the process</span>$$dS_t = \mu S_t\,dt + \sigma S_t\,dW_t$$</div>
  <div class="fcard"><span class="flabel">Its solution: the price at any time t</span>$$S_t = S_0\,e^{(\mu - \frac{1}{2}\sigma^2)t + \sigma W_t}$$</div>
</div>
<p>Why does $-\tfrac12\sigma^2$ appear? Fluctuation “eats up” part of the return: +10% followed by −10% is not zero but $1.1 \cdot 0.9 = 0.99$, that is, −1%. So the typical (median) path grows at the rate $\mu - \tfrac12\sigma^2$, while the average grows at the rate $\mu$ because of the rare paths that fly very high. We saw the same in the <a href="#/bnp/hozamok">Returns</a> chapter with the arithmetic and geometric means.</p>
<div class="viz" id="viz-gbm"></div>
</section>

<section class="sec" id="bs-eloszlas">
<h2><span class="num">2</span>The distribution of the price at expiry, and the meaning of N(d₂)</h2>
<p>Under GBM $\ln S_T$ is normally distributed, so $S_T$ is lognormal. The chart shows two distributions: that of the real world (drift $\mu$) and that of the risk-neutral world (drift $r$). The price of the option is determined by the risk-neutral distribution. The shaded area is the risk-neutral probability that the call is in the money at expiry: this is exactly $N(d_2)$.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Risk-neutral probability of exercise</span>$$Q(S_T &gt; K) = N(d_2)$$</div>
  <div class="fcard"><span class="flabel">True probability of exercise</span>$$P(S_T &gt; K) = N\Big(\frac{\ln(S/K) + (\mu - \frac12\sigma^2)T}{\sigma\sqrt{T}}\Big)$$</div>
</div>
<div class="viz" id="viz-dist"></div>
</section>

<section class="sec" id="bs-keplet">
<h2><span class="num">3</span>The Black–Scholes formula</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">European call</span>$$c = S\,N(d_1) - K e^{-rT} N(d_2)$$</div>
  <div class="fcard"><span class="flabel">European put</span>$$p = K e^{-rT} N(-d_2) - S\,N(-d_1)$$</div>
  <div class="fcard wide"><span class="flabel">The two auxiliary variables</span>$$d_1 = \frac{\ln(S/K) + (r + \frac{1}{2}\sigma^2)T}{\sigma\sqrt{T}}, \qquad d_2 = d_1 - \sigma\sqrt{T}$$</div>
</div>
<h3>How do we read the formula?</h3>
<div class="tiles">
  <div class="tile t1"><strong>A replicating portfolio</strong><p>The price of the call is the price of a portfolio: $N(d_1)$ shares (this is the delta) and a loan of $K e^{-rT} N(d_2)$ forints. Exactly as in one step of the CRR tree, only here the portfolio is adjusted continuously.</p></div>
  <div class="tile t2"><strong>N(d₂): probability of exercise</strong><p>In the risk-neutral world this is the chance that the call ends in the money and that we have to pay $K$. The second term is therefore the expected discounted payment of the strike.</p></div>
  <div class="tile t3"><strong>S·N(d₁): amit kapunk</strong><p>The discounted risk-neutral expected value of the share received at expiry, but only in the cases in which we exercise. $N(d_1) &gt; N(d_2)$, because outcomes with a high price are worth more.</p></div>
</div>
<h3>The formula as a deal: how does the writing bank hedge itself?</h3>
<p>A bank writes the call of practice problem 1 for its client (S = 5000, K = 5200, 2 years). It receives the premium (868.8) and immediately builds the replicating portfolio: it buys $N(d_1) = 0.7181$ shares (HUF 3590.7), and it finances the part above the premium with a loan ($Ke^{-rT}N(d_2) = 2721.9$). The premium and the loan together give exactly the price of the shares, so the bank adds not a single forint today, and if it adjusts the delta continuously, at expiry the portfolio gives exactly the payoff of the call.</p>
<div class="deal" data-deal="hedge"></div>
<p>The formula has five inputs: $S$, $K$, $T$, $r$ and $\sigma$. Four of them can be read off directly (share price, contract, calendar, yield curve); only the volatility has to be estimated. The expected return of the share $\mu$ <b>does not appear</b>: two investors who think completely differently about the future of the share get the same option price if they agree on the volatility.</p>
<div class="viz" id="viz-price"></div>
<h3>Extreme cases that help with checking</h3>
<div class="tiles">
  <div class="tile t1"><strong>σ → 0</strong><p>There is no uncertainty, the share is certain to grow to $Se^{rT}$. The price of the call is its lower bound: $\max(S - Ke^{-rT}, 0)$.</p></div>
  <div class="tile t2"><strong>σ → ∞ or T → ∞</strong><p>$N(d_1) \to 1$, $N(d_2) \to 0$: the price of the call tends to the price of the share, its upper bound.</p></div>
  <div class="tile t3"><strong>Deep in the money</strong><p>If $S \gg K$, both $N$ are close to 1, and $c \approx S - Ke^{-rT}$: the call is almost a forward, it is certain to be exercised.</p></div>
</div>
</section>

<section class="sec" id="bs-pde">
<h2><span class="num">4</span>The Black–Scholes equation and the Greeks</h2>
<p>The equation obtained in the derivation is very intuitive when written with the sensitivities named after Greek letters. <b>Delta</b> ($\Delta$) is the first derivative with respect to the price, <b>gamma</b> ($\Gamma$) the second, and <b>theta</b> ($\Theta$) the derivative with respect to time:</p>
<div class="fcard wide"><span class="flabel">BS equation with Greeks</span>$$\Theta + r S\,\Delta + \frac{1}{2}\sigma^2 S^2\,\Gamma = r V$$</div>
<p>In words: for a delta-hedged position the loss from the passage of time (theta) and the gain from curvature (gamma) exactly offset each other, apart from interest. Someone who buys an option and delta hedges it gains from gamma and pays for it with theta. Who comes out better depends on whether the actual volatility is higher or lower than that assumed in the pricing. The Greeks, hedging and numerical methods are covered in detail in the <a href="#/bnp/gorogok">next chapter</a>.</p>
<div class="callout">Check with a forward: the value of a long forward is $f = S - Ke^{-rT}$. Here $\Delta = 1$, $\Gamma = 0$, $\Theta = -rKe^{-rT}$. After substitution: $-rKe^{-rT} + rS = r(S - Ke^{-rT}) = rf$. The equation holds.</div>
</section>

<section class="sec" id="bs-iv">
<h2><span class="num">5</span>Implied volatility</h2>
<p>We can see four inputs of the formula, but not the fifth, $\sigma$. In the market, however, we see the price of the option. The price of the call is strictly increasing in $\sigma$ (vega is positive), so every price between the bounds belongs to exactly one $\sigma$: this is the <b>implied volatility</b>. There is no closed formula for it; we find it numerically, for example by bisection or Newton's method.</p>
<div class="viz" id="viz-iv"></div>
<h3>The volatility smile: what the model does not know</h3>
<div class="tiles">
  <div class="tile t1"><strong>If the model were perfect</strong><p>All options on the same share would give the same implied volatility, since a share has one volatility.</p></div>
  <div class="tile t2"><strong>In reality</strong><p>The implied volatility of low-strike puts (“crash insurance”) is higher. For stock indices this is a downward-sloping “skew”, for currencies a more symmetric “smile”. Before 1987 there was hardly any.</p></div>
  <div class="tile t3"><strong>Mit jelent?</strong><p>The market prices a distribution with fatter tails than the lognormal: large falls are more likely than under GBM. The VIX index is a “fear gauge” computed from the implied volatility of S&amp;P 500 options.</p></div>
</div>
</section>

<section class="sec" id="bs-deviza">
<h2><span class="num">6</span>Dividends and currency options (Merton, Garman–Kohlhagen)</h2>
<p>If the underlying pays a continuous yield, its holder receives it but the owner of the option does not. In the formula today's price therefore has to be “discounted” at this yield. Merton (1973) derived it for a continuous dividend yield ($\delta$); Garman and Kohlhagen (1983) noticed that a currency is the same: the holder of the foreign currency receives the foreign interest ($r_f$).</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">Call with a dividend yield or on a currency (δ = r_f)</span>$$c = S e^{-r_f T} N(d_1) - K e^{-rT} N(d_2), \qquad d_1 = \frac{\ln(S/K) + (r - r_f + \frac12\sigma^2)T}{\sigma\sqrt{T}}$$</div>
  <div class="fcard wide"><span class="flabel">The same with the forward price (Black's form)</span>$$F = S e^{(r - r_f)T}, \qquad c = e^{-rT}\big[F\,N(d_1) - K\,N(d_2)\big], \qquad d_1 = \frac{\ln(F/K) + \frac12\sigma^2 T}{\sigma\sqrt{T}}$$</div>
</div>
<p>For a currency option $S$ is the spot exchange rate (for example forints per dollar), $r$ the domestic (forint) and $r_f$ the foreign (dollar) log rate. The two forms give the same result; the second shows clearly that the option is really written on the <a href="#/bnp/kifizetes">forward price</a>. In Hull's textbook the dividend yield is denoted by $q$; here we use $\delta$ so that it is not confused with the probability $q$ of the CRR tree.</p>
<div class="viz" id="viz-fx"></div>
</section>

<section class="sec" id="bs-crr">
<h2><span class="num">7</span>Relationship with the binomial model</h2>
<p>The last chart of the <a href="#/bnp/crr">CRR chapter</a> showed that if the number of steps tends to infinity and $u = e^{\sigma\sqrt{\Delta t}}$, the binomial price converges to the BS price. The two models are thus the same idea in two languages: one step of the tree is the discrete version of replication, the BS equation the continuous one. In practice we use the tree if the product has no closed formula (American put, discrete dividends), and the BS formula for fast, exact pricing and for computing the Greeks.</p>
<table class="tbl"><thead><tr><th></th><th>CRR-fa</th><th>Black–Scholes–Merton</th></tr></thead><tbody>
<tr><td>Time</td><td>discrete steps</td><td>continuous</td></tr>
<tr><td>Price movement</td><td>up ($u$) or down ($d$)</td><td>geometric Brownian motion</td></tr>
<tr><td>Risk-neutral probability</td><td>$q = \frac{e^{r\Delta t} - d}{u - d}$</td><td>a drift $\mu$ helyett $r$</td></tr>
<tr><td>Hedge ratio</td><td>$\Delta = \frac{V_u - V_d}{uS - dS}$</td><td>$\Delta = N(d_1)$</td></tr>
<tr><td>American option</td><td>easy to handle</td><td>no closed formula (for a put)</td></tr>
</tbody></table>
</section>

<section class="sec" id="bs-hibak">
<h2><span class="num">8</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Writing an effective rate in place of r.</b><p class="ok">✓ The formula needs a log rate: $r = \ln(1 + r_{\text{eff}})$. If the price of a zero-coupon bond is given, $e^{-rT} = P(0,T)$ directly.</p></div>
  <div class="bad"><b>✗ Putting in the expected return of the share (μ).</b><p class="ok">✓ Only $r$ appears in the formula. $\mu$ is needed only for the <em>true</em> probability of exercise.</p></div>
  <div class="bad"><b>✗ Using the variance, or time measured in months.</b><p class="ok">✓ $\sigma$ is the annual standard deviation, $T$ is in years (18 months = 1.5). $\sigma\sqrt{T}$, not $\sigma T$.</p></div>
  <div class="bad"><b>✗ Getting the sign in N(d₁), N(d₂) wrong for the put.</b><p class="ok">✓ $p = Ke^{-rT}N(-d_2) - S\,N(-d_1)$, and $N(-x) = 1 - N(x)$. Check it with put–call parity.</p></div>
  <div class="bad"><b>✗ Taking N(d₂) for the true probability of exercise.</b><p class="ok">✓ It is the risk-neutral probability. For the true one we need $\mu$ instead of $r$ in $d_2$.</p></div>
  <div class="bad"><b>✗ Swapping the two interest rates for a currency option.</b><p class="ok">✓ We discount $K$ at $r$, the rate of the domestic (“quote”) currency, and $S$ at the foreign rate ($r_f$).</p></div>
</div>
</section>

<section class="sec" id="bs-quiz">
<h2><span class="num">9</span>Practice questions (based on the BNP problem sets)</h2>
<div class="quiz">
<details><summary>The price of a share that pays no dividend is HUF 5000, its volatility is 20%. The price of two-year zero-coupon bonds is 85% of face value. What is a two-year European call with a strike of HUF 5200 worth?</summary>
<div class="ans">$Ke^{-rT} = 5200 \cdot 0.85 = 4420$ (the log rate is $r = -\ln 0.85 / 2 = 8.13\%$). $\sigma\sqrt{T} = 0.2\sqrt{2} = 0.2828$. $d_1 = [\ln(5000/4420) + 0.5\cdot0.04\cdot2]/0.2828 = (0.1233 + 0.04)/0.2828 = 0.5773$, $d_2 = 0.2945$. $N(d_1) = 0.7181$, $N(d_2) = 0.6158$. HUF $c = 5000\cdot0.7181 - 4420\cdot0.6158 = 3590.7 - 2721.9 \approx 868.8$. Notice that in the form $\ln(S/(Ke^{-rT}))$ the term $rT$ does not have to be computed separately.</div></details>
<details><summary>The spot price of the dollar is HUF 190. A European option gives the right to buy dollars for HUF 220 in 18 months. The volatility is 15%, the forint log rate 7%, the dollar log rate 2%. What is the option worth?</summary>
<div class="ans">Garman–Kohlhagen: $Se^{-r_fT} = 190e^{-0.03} = 184.38$, $Ke^{-rT} = 220e^{-0.105} = 198.07$. $d_1 = [\ln(190/220) + (0.07 - 0.02 + 0.01125)\cdot1.5]/(0.15\sqrt{1.5}) = -0.298$, $d_2 = -0.482$. $N(d_1) = 0.3829$, $N(d_2) = 0.3150$. HUF $c = 184.38\cdot0.3829 - 198.07\cdot0.3150 = 70.60 - 62.40 = 8.20$.</div></details>
<details><summary>The price of a share is 170, its volatility 18%, and the log yield curve is flat at 12%. Check that the price of a 1.5-year European call with a strike of 190 is 20.768.</summary>
<div class="ans">$\sigma\sqrt{T} = 0.18\cdot1.2247 = 0.2205$. $d_1 = [\ln(170/190) + (0.12 + 0.0162)\cdot1.5]/0.2205 = (-0.1112 + 0.2043)/0.2205 = 0.4222$, $d_2 = 0.2017$. $N(d_1) = 0.6636$, $N(d_2) = 0.5799$. $c = 170\cdot0.6636 - 190e^{-0.18}\cdot0.5799 = 112.81 - 92.04 = 20.77$. Stimmel.</div></details>
<details><summary>The price of a share is 500, the price of a 2-year European call with a strike of 505 is 60, and the effective rate is 7%. What is the implied volatility?</summary>
<div class="ans">The lower bound is $500 - 505/1.07^2 = 58.92$; the price of 60 is very close to it, so the volatility is low. By bisection (see the chart above) $\sigma \approx 5.8\%$. The convexity value is only $60 - 58.92 = 1.08$.</div></details>
<details><summary>Why does the expected return of the share not appear in the BS formula?</summary>
<div class="ans">Because the option can be replicated continuously from the share and a bond, so its price is the price of the replicating portfolio. In the delta-hedged portfolio the $\mu$ terms drop out; $\mu$ is already contained in today's share price.</div></details>
<details><summary>What does the BS formula give if the volatility tends to zero? And if it tends to infinity?</summary>
<div class="ans">$\sigma \to 0$: $\max(S - Ke^{-rT}, 0)$, the lower bound of the call. $\sigma \to \infty$: $S$, the upper bound.</div></details>
<details><summary>Why do the prices of both the call and the put increase with volatility?</summary>
<div class="ans">Because their payoff is asymmetric: they gain a lot from a large favourable move and lose at most the premium from an unfavourable one. A larger standard deviation means more favourable extreme outcomes, while the unfavourable ones are “cut off” at 0.</div></details>
</div>
</section>
`;

  // ---------- 1. GBM-pályák ----------
  function vizGBM(root) {
    const f = frame(root, 'Simulated price paths (GBM)', '40 random paths, 100 steps. The sliders use the same random shocks, so you can see what a parameter changes.');
    let seed = 7, Z = [];
    const NP = 40, NS = 100;
    function shocks() { const g = rng(seed); Z = Array.from({ length: NP }, () => Array.from({ length: NS }, () => normal(g))); }
    const btns = document.createElement('div'); btns.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'New simulation'; b.addEventListener('click', () => { seed = (seed * 7919 + 13) % 100000; shocks(); upd(); }); btns.appendChild(b);
    f.ctr.before(btns);
    const mu = slider(f.ctr, { label: 'Drift μ', min: -0.1, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Horizon T (years)', min: 0.25, max: 5, step: 0.25, value: 1, format: n2 }, upd);
    shocks();
    function upd() {
      const S0 = 100, dt = T.value / NS, m = mu.value, sg = s.value;
      const paths = Z.map(z => { let S = S0; const pts = [[0, S0]]; z.forEach((e, k) => { S *= Math.exp((m - sg * sg / 2) * dt + sg * Math.sqrt(dt) * e); pts.push([(k + 1) * dt, S]); }); return pts; });
      const tt = Array.from({ length: 51 }, (_, k) => k * T.value / 50);
      const band = z => tt.map(t => [t, S0 * Math.exp((m - sg * sg / 2) * t + z * sg * Math.sqrt(t))]);
      const mean = tt.map(t => [t, S0 * Math.exp(m * t)]), med = band(0), lo = band(-1.645), hi = band(1.645);
      const ends = paths.map(p => p[p.length - 1][1]), avg = ends.reduce((a, v) => a + v, 0) / NP, below = ends.filter(v => v < S0).length;
      const yMax = Math.max(hi[hi.length - 1][1] * 1.15, S0 * 1.3);
      draw(f.plot, {
        width: 760, height: 360,
        x: { domain: [0, T.value], label: 'Time (years)', format: n2 },
        y: { domain: [0, yMax], label: 'Price', format: n0 },
        legend: [{ label: 'Simulated paths', color: 'color-mix(in srgb, var(--series-1) 45%, transparent)' }, { label: 'Expected value S₀e^(μt)', color: C3 }, { label: 'Median', color: C2 }, { label: '5–95% band', color: MUTED }],
        series: [
          ...paths.map(p => ({ type: 'line', data: p, color: 'color-mix(in srgb, var(--series-1) 35%, transparent)', width: 1, hover: false })),
          { type: 'line', data: lo, color: MUTED, dash: '5 4', width: 1.5, name: '5% quantile' }, { type: 'line', data: hi, color: MUTED, dash: '5 4', width: 1.5, name: '95% quantile' },
          { type: 'line', data: med, color: C2, width: 2.5, name: 'Median' }, { type: 'line', data: mean, color: C3, width: 2.5, name: 'Expected value' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>t = ${n2(p[0])} years<br>${n2(p[1])}`,
      });
      const ET = S0 * Math.exp(m * T.value), MT = S0 * Math.exp((m - sg * sg / 2) * T.value);
      f.out.innerHTML = `<span>E(S_T) = <b>${n2(ET)}</b></span><span>Median = <b>${n2(MT)}</b></span><span>Average of 40 paths: ${n2(avg)}</span><span>${below} paths ended below 100</span>`;
      explain(f.calc, null, [
        ['One step of the simulation: the log return is normally distributed with mean (μ − σ²/2)Δt and standard deviation σ√Δt. Z is a standard normal random number.', String.raw`S_{t+\Delta t} = S_t\,e^{(\mu - \frac12\sigma^2)\Delta t + \sigma\sqrt{\Delta t}\,Z}, \qquad \Delta t = \frac{${F(T.value)}}{100} = ${F(dt, 4)}`],
        ['The expected value of the price at expiry grows with the drift:', String.raw`E(S_T) = S_0 e^{\mu T} = 100\cdot e^{${F(m)}\cdot ${F(T.value)}} = ${F(ET)}`],
        ['The median (the “typical” path) grows more slowly, by the σ²/2 correction. The higher the volatility, the larger the difference between the two.', String.raw`\text{Median}(S_T) = S_0 e^{(\mu - \frac12\sigma^2)T} = 100\cdot e^{(${F(m)} - ${F(sg * sg / 2, 4)})\cdot ${F(T.value)}} = ${F(MT)}`],
        ['The 5–95% band comes from the quantiles of the log return at ±1.645 standard deviations. The width of the band grows with √T, so it widens quickly at first and more slowly later.', String.raw`S_0 e^{(\mu - \frac12\sigma^2)T \pm 1.645\,\sigma\sqrt{T}} = ${F(lo[lo.length - 1][1])}\ \text{and}\ ${F(hi[hi.length - 1][1])}`],
        [`The average of the final values of the 40 simulated paths is ${n2(avg)}. This is only an estimate: with few paths it can be far from the theoretical ${n2(ET)}, because the average is pulled up by the rare, very high paths.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Lognormális eloszlás ----------
  function vizDist(root) {
    const f = frame(root, 'The distribution of the price at expiry: real-world and risk-neutral', 'The shaded area is the part of the risk-neutral distribution above K: this is N(d₂).');
    const S = slider(f.ctr, { label: 'Share S', min: 50, max: 150, step: 1, value: 100, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike K', min: 50, max: 200, step: 1, value: 110, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.7, step: 0.01, value: 0.25, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Expiry T (years)', min: 0.1, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    const mu = slider(f.ctr, { label: 'True drift μ', min: -0.05, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate r (log)', min: 0, max: 0.15, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const sq = s.value * Math.sqrt(T.value);
      const dens = m => x => x <= 0 ? 0 : normPdf((Math.log(x / S.value) - (m - s.value * s.value / 2) * T.value) / sq) / (x * sq);
      const top = S.value * Math.exp(Math.max(mu.value, r.value) * T.value + 2.8 * sq), xs = Array.from({ length: 241 }, (_, k) => 0.5 + k * (top - 0.5) / 240);
      const fQ = dens(r.value), fP = dens(mu.value), Q = xs.map(x => [x, fQ(x)]), P = xs.map(x => [x, fP(x)]);
      const ymax = Math.max(...Q.map(p => p[1]), ...P.map(p => p[1]));
      const d2 = (Math.log(S.value / K.value) + (r.value - s.value * s.value / 2) * T.value) / sq, d1 = d2 + sq;
      const d2P = (Math.log(S.value / K.value) + (mu.value - s.value * s.value / 2) * T.value) / sq;
      const shade = Q.filter(p => p[0] >= K.value); if (K.value < top) shade.unshift([K.value, fQ(K.value)]);
      draw(f.plot, {
        width: 760, height: 340,
        x: { domain: [0, top], label: 'Price at expiry S_T', format: n0 },
        y: { domain: [0, ymax * 1.12], label: 'Density', format: v => n3(v) },
        legend: [{ label: 'Risk-neutral (drift r)', color: C2 }, { label: 'Real-world (drift μ)', color: C1 }, { label: 'Strike K', color: MUTED }],
        series: [
          { type: 'area', data: shade, color: C2, opacity: 0.28 },
          { type: 'line', data: P, color: C1, width: 2, name: 'Real-world' }, { type: 'line', data: Q, color: C2, width: 2.5, name: 'Risk-neutral' },
          { type: 'vline', value: K.value, color: MUTED, dash: '5 4' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S_T = ${n1(p[0])}<br>density: ${n4(p[1])}`,
      });
      f.out.innerHTML = `<span>N(d₂) = Q(S_T &gt; K) = <b>${p1(normCdf(d2))}</b></span><span>True P(S_T &gt; K) = <b>${p1(normCdf(d2P))}</b></span><span>N(d₁) = ${n4(normCdf(d1))}</span>`;
      explain(f.calc, null, [
        ['In the risk-neutral world the drift is r. The condition for exercise is S_T > K, which in terms of the standard normal Z is Z > −d₂:', String.raw`d_2 = \frac{\ln(S/K) + (r - \frac12\sigma^2)T}{\sigma\sqrt{T}} = \frac{\ln(${F(S.value, 0)}/${F(K.value, 0)}) + (${F(r.value, 3)} - ${F(s.value * s.value / 2, 4)})\cdot ${F(T.value, 1)}}{${F(sq, 4)}} = ${F(d2, 4)}`],
        ['The shaded area, the risk-neutral probability of exercise:', String.raw`Q(S_T > K) = N(d_2) = N(${F(d2, 4)}) = ${F(normCdf(d2), 4)}`],
        ['For the true probability the formula is the same, only with μ in place of r. With a positive risk premium (μ > r) the real-world distribution shifts to the right, and exercise is more likely.', String.raw`P(S_T > K) = N\Big(\frac{\ln(S/K) + (${F(mu.value)} - ${F(s.value * s.value / 2, 4)})\cdot ${F(T.value, 1)}}{${F(sq, 4)}}\Big) = N(${F(d2P, 4)}) = ${F(normCdf(d2P), 4)}`],
        ['d₁ is the same, shifted by σ√T. N(d₁) is the probability of exercise under a measure that gives more weight to outcomes with a high price (measured in shares); for a call this is the delta.', String.raw`d_1 = d_2 + \sigma\sqrt{T} = ${F(d2, 4)} + ${F(sq, 4)} = ${F(d1, 4)}, \qquad N(d_1) = ${F(normCdf(d1), 4)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Az opció ára S függvényében ----------
  function vizPrice(root) {
    const f = frame(root, 'Price of the call and the put as a function of the share price', 'Default setting: deriv2, problem 2 (S = 5000, K = 5200, σ = 20%, T = 2 years, the price of the two-year zero-coupon bond is 0.85, that is, r = −ln 0.85 / 2 = 8.13%).');
    const S = slider(f.ctr, { label: 'Share S', min: 2000, max: 9000, step: 50, value: 5000, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike K', min: 2000, max: 9000, step: 50, value: 5200, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0.01, max: 0.8, step: 0.01, value: 0.2, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Expiry T (years)', min: 0.05, max: 5, step: 0.05, value: 2, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate r (log)', min: 0, max: 0.15, step: 0.00001, value: -Math.log(0.85) / 2, format: p2 }, upd);
    function upd() {
      const k = K.value, xs = Array.from({ length: 161 }, (_, i) => k * (0.3 + 1.4 * i / 160));
      const call = xs.map(x => [x, bsm(x, k, r.value, T.value, s.value).c]), put = xs.map(x => [x, bsm(x, k, r.value, T.value, s.value).p]);
      const DK = k * Math.exp(-r.value * T.value);
      const lbC = xs.map(x => [x, Math.max(x - DK, 0)]), lbP = xs.map(x => [x, Math.max(DK - x, 0)]);
      const b = bsm(S.value, k, r.value, T.value, s.value);
      draw(f.plot, {
        width: 760, height: 360,
        x: { domain: [xs[0], xs[xs.length - 1]], label: 'Share price S', format: n0 },
        y: { domain: [0, Math.max(xs[xs.length - 1] - DK, DK) * 1.05], label: 'Option price', format: n0 },
        legend: [{ label: 'Call (BS)', color: C1 }, { label: 'Put (BS)', color: C2 }, { label: 'Lower bound (σ = 0)', color: MUTED }],
        series: [
          { type: 'line', data: lbC, color: MUTED, dash: '5 4', width: 1.5, name: 'Lower bound of the call' }, { type: 'line', data: lbP, color: MUTED, dash: '2 4', width: 1.5, name: 'Lower bound of the put' },
          { type: 'line', data: call, color: C1, width: 2.5, name: 'Call' }, { type: 'line', data: put, color: C2, width: 2.5, name: 'Put' },
          { type: 'vline', value: k, color: MUTED, dash: '3 5' },
          { type: 'points', data: [[S.value, b.c]], color: C1, r: 6, name: 'Call now' }, { type: 'points', data: [[S.value, b.p]], color: C2, r: 6, name: 'Put now' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n0(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Call: <b>${n2(b.c)}</b></span><span>Put: <b>${n2(b.p)}</b></span><span>d₁ = ${n4(b.d1)}, d₂ = ${n4(b.d2)}</span><span>N(d₁) = ${n4(b.N1)}, N(d₂) = ${n4(b.N2)}</span>`;
      const sq = s.value * Math.sqrt(T.value);
      explain(f.calc, null, [
        ['The present value of the strike. If the problem gives the price of a zero-coupon bond, this is simply K·P(0,T); here from the log rate:', String.raw`K e^{-rT} = ${F(k, 0)}\cdot e^{-${F(r.value, 4)}\cdot ${F(T.value)}} = ${F(DK)}`],
        ['The volatility until expiry: σ√T. This is the standard deviation of the log return over the whole term.', String.raw`\sigma\sqrt{T} = ${F(s.value)}\cdot\sqrt{${F(T.value)}} = ${F(sq, 4)}`],
        ['Computing d₁. A convenient form: ln(S / (K·e^(−rT))) already contains the rT term.', String.raw`d_1 = \frac{\ln(S/Ke^{-rT}) + \frac12\sigma^2T}{\sigma\sqrt{T}} = \frac{\ln(${F(S.value, 0)}/${F(DK)}) + ${F(sq * sq / 2, 4)}}{${F(sq, 4)}} = \frac{${F(Math.log(S.value / DK), 4)} + ${F(sq * sq / 2, 4)}}{${F(sq, 4)}} = ${F(b.d1, 4)}`],
        ['d₂ is simply smaller by σ√T:', String.raw`d_2 = d_1 - \sigma\sqrt{T} = ${F(b.d1, 4)} - ${F(sq, 4)} = ${F(b.d2, 4)}`],
        ['The values of the standard normal distribution function (from a table or NORM.S.DIST in Excel):', String.raw`N(d_1) = ${F(b.N1, 4)}, \qquad N(d_2) = ${F(b.N2, 4)}`],
        ['The price of the call: the share part minus the loan part.', String.raw`c = ${F(S.value, 0)}\cdot ${F(b.N1, 4)} - ${F(DK)}\cdot ${F(b.N2, 4)} = ${F(S.value * b.N1)} - ${F(DK * b.N2)} = ${F(b.c)}`],
        ['The price of the put, using N(−x) = 1 − N(x):', String.raw`p = ${F(DK)}\cdot ${F(1 - b.N2, 4)} - ${F(S.value, 0)}\cdot ${F(1 - b.N1, 4)} = ${F(b.p)}`],
        ['Check with put–call parity: the two sides must be equal.', String.raw`c - p = ${F(b.c - b.p)}, \qquad S - Ke^{-rT} = ${F(S.value - DK)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Implikált volatilitás ----------
  function vizIV(root) {
    const f = frame(root, 'Implied volatility by bisection', 'Default setting: deriv2, problem 6 (S = 500, K = 505, T = 2, effective rate 7%, that is, r = ln 1.07 = 6.77%, market price of the call 60).');
    const c = slider(f.ctr, { label: 'Market price of the call', min: 1, max: 250, step: 0.5, value: 60, format: n1 }, upd);
    const S = slider(f.ctr, { label: 'Share S', min: 300, max: 700, step: 5, value: 500, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike K', min: 300, max: 700, step: 5, value: 505, format: n0 }, upd);
    const T = slider(f.ctr, { label: 'Expiry T (years)', min: 0.1, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate r (log)', min: 0, max: 0.15, step: 0.00001, value: Math.log(1.07), format: p2 }, upd);
    function upd() {
      const price = sg => bsm(S.value, K.value, r.value, T.value, sg).c;
      const DK = K.value * Math.exp(-r.value * T.value), lb = Math.max(S.value - DK, 0), ub = S.value;
      const sig = Array.from({ length: 151 }, (_, i) => 0.005 + i * 1.195 / 150), curve = sig.map(x => [x, price(x)]);
      const ok = c.value > lb + 1e-6 && c.value < ub;
      let iv = null; const it = [];
      if (ok) {
        let lo = 0.0001, hi = 3;
        for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, pm = price(m); if (i < 6) it.push([lo, hi, m, pm]); if (pm > c.value) hi = m; else lo = m; }
        iv = (lo + hi) / 2;
      }
      draw(f.plot, {
        width: 760, height: 330,
        x: { domain: [0, 1.2], label: 'Volatility σ', format: p0 },
        y: { domain: [0, Math.max(curve[curve.length - 1][1], c.value) * 1.08], label: 'BS price of the call', format: n0 },
        legend: [{ label: 'BS price as a function of σ', color: C1 }, { label: 'Market price', color: C2 }, { label: 'Lower bound', color: MUTED }],
        series: [
          { type: 'hline', value: lb, color: MUTED, dash: '3 5' }, { type: 'line', data: curve, color: C1, width: 2.5, name: 'BS price' },
          { type: 'hline', value: c.value, color: C2, dash: '6 4', width: 2 },
          ...(ok && iv <= 1.2 ? [{ type: 'points', data: [[iv, c.value]], color: C2, r: 7, name: 'Implied volatility' }] : []),
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>σ = ${p1(p[0])}<br>price: ${n2(p[1])}`,
      });
      if (!ok) {
        f.out.innerHTML = `<span><b>No solution:</b> the price of the call can lie only between ${n2(lb)} (lower bound) and ${n0(ub)} (share price), otherwise there is arbitrage.</span>`;
        explain(f.calc, null, [['At σ = 0 the BS price is the lower bound, for σ → ∞ it is the share price. No σ belongs to a market price outside these.', String.raw`\max(S - Ke^{-rT}, 0) = ${F(lb)} < c < S = ${F(ub, 0)}`]]);
        return;
      }
      const b = bsm(S.value, K.value, r.value, T.value, iv), vega = S.value * normPdf(b.d1) * Math.sqrt(T.value);
      f.out.innerHTML = `<span>Implied volatility: <b>${p2(iv)}</b></span><span>Lower bound: ${n2(lb)}</span><span>Convexity value: ${n2(c.value - lb)}</span><span>Vega: ${n2(vega)} (per 1 unit of σ)</span>`;
      explain(f.calc, null, [
        ['First we check whether the market price lies between the bounds. If it does, exactly one σ exists, because the price is strictly increasing in σ.', String.raw`${F(lb)} = S - Ke^{-rT} < c = ${F(c.value, 1)} < S = ${F(ub, 0)}`],
        ['Bisection: we start from a lower and an upper σ and compute the BS price at the midpoint. If it is too high, we pull down the upper limit; if too low, we raise the lower one. The first steps:', String.raw`\begin{array}{r|r|r|r} \sigma_{\text{low}} & \sigma_{\text{high}} & \sigma_{\text{mid}} & c_{BS}(\sigma_{\text{mid}}) \\ \hline ${it.map(([a, h, m, pm]) => `${Pc(a)} & ${Pc(h)} & ${Pc(m)} & ${F(pm)}`).join(' \\\\ ')} \end{array}`],
        ['Every step halves the uncertainty, so after 40 steps the accuracy is far below one basis point:', String.raw`\sigma_{\text{impl}} = ${Pc(iv, 3)}, \qquad c_{BS}(\sigma_{\text{impl}}) = ${F(b.c, 3)}`],
        ['Newton\'s method, which steps with the help of vega (the derivative of the price with respect to σ), is faster. It converges in a few steps, but from a bad starting point it can jump away, so bisection is the safer one.', String.raw`\sigma_{k+1} = \sigma_k - \frac{c_{BS}(\sigma_k) - c_{\text{market}}}{\text{vega}(\sigma_k)}, \qquad \text{vega} = S\sqrt{T}\,\varphi(d_1) = ${F(vega)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. Devizaopció / osztalékhozam ----------
  function vizFX(root) {
    const f = frame(root, 'Currency option (Garman–Kohlhagen)', 'Default setting: deriv2, problem 13 (S = HUF 190/USD, K = 220, T = 1.5 years, σ = 15%, forint log rate 7%, dollar log rate 2%).');
    const S = slider(f.ctr, { label: 'Spot exchange rate S', min: 120, max: 300, step: 1, value: 190, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike K', min: 120, max: 300, step: 1, value: 220, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0.02, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Expiry T (years)', min: 0.1, max: 5, step: 0.1, value: 1.5, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Domestic rate r', min: 0, max: 0.15, step: 0.005, value: 0.07, format: p1 }, upd);
    const rf = slider(f.ctr, { label: 'Foreign rate r_f', min: 0, max: 0.15, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const grid = Array.from({ length: 61 }, (_, i) => i * 0.15 / 60);
      const cc = grid.map(x => [x, bsm(S.value, K.value, r.value, T.value, s.value, x).c]), pp = grid.map(x => [x, bsm(S.value, K.value, r.value, T.value, s.value, x).p]);
      const b = bsm(S.value, K.value, r.value, T.value, s.value, rf.value), Fw = S.value * Math.exp((r.value - rf.value) * T.value), sq = s.value * Math.sqrt(T.value);
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, 0.15], label: 'Foreign rate (or dividend yield) r_f', format: p0 },
        y: { domain: [0, Math.max(...cc.map(p => p[1]), ...pp.map(p => p[1])) * 1.08], label: 'Option price (HUF)', format: n0 },
        legend: [{ label: 'Call', color: C1 }, { label: 'Put', color: C2 }],
        series: [
          { type: 'line', data: cc, color: C1, width: 2.5, name: 'Call' }, { type: 'line', data: pp, color: C2, width: 2.5, name: 'Put' },
          { type: 'vline', value: rf.value, color: MUTED, dash: '4 4' },
          { type: 'points', data: [[rf.value, b.c]], color: C1, r: 6, name: 'Call now' }, { type: 'points', data: [[rf.value, b.p]], color: C2, r: 6, name: 'Put now' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>r_f = ${p1(p[0])}<br>HUF ${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Call: HUF <b>${n2(b.c)}</b></span><span>Put: HUF <b>${n2(b.p)}</b></span><span>Forward price F = ${n2(Fw)}</span>`;
      explain(f.calc, null, [
        ['The holder of the dollar receives the dollar interest, the owner of the option does not. We therefore discount the spot rate at the foreign rate and the strike at the domestic one:', String.raw`S e^{-r_f T} = ${F(S.value, 0)}\cdot e^{-${F(rf.value, 3)}\cdot ${F(T.value, 1)}} = ${F(b.DS)}, \qquad K e^{-rT} = ${F(K.value, 0)}\cdot e^{-${F(r.value, 3)}\cdot ${F(T.value, 1)}} = ${F(b.DK)}`],
        ['The forward price (covered interest rate parity, with log rates):', String.raw`F = S e^{(r - r_f)T} = ${F(S.value, 0)}\cdot e^{(${F(r.value, 3)} - ${F(rf.value, 3)})\cdot ${F(T.value, 1)}} = ${F(Fw)}`],
        ['d₁ and d₂ with the forward price:', String.raw`d_1 = \frac{\ln(F/K) + \frac12\sigma^2T}{\sigma\sqrt{T}} = \frac{\ln(${F(Fw)}/${F(K.value, 0)}) + ${F(sq * sq / 2, 4)}}{${F(sq, 4)}} = ${F(b.d1, 4)}, \qquad d_2 = ${F(b.d2, 4)}`],
        ['The values of the normal distribution function:', String.raw`N(d_1) = ${F(b.N1, 4)}, \qquad N(d_2) = ${F(b.N2, 4)}`],
        ['The price of the call:', String.raw`c = ${F(b.DS)}\cdot ${F(b.N1, 4)} - ${F(b.DK)}\cdot ${F(b.N2, 4)} = ${F(b.DS * b.N1)} - ${F(b.DK * b.N2)} = ${F(b.c)}`],
        ['The price of the put, and a check of the parity (for a currency c − p = S·e^(−r_f·T) − K·e^(−r·T)):', String.raw`p = ${F(b.p)}, \qquad c - p = ${F(b.c - b.p)} = ${F(b.DS)} - ${F(b.DK)}`],
        ['The chart shows: the higher the foreign rate (or the dividend yield), the cheaper the call and the dearer the put, because the forward price is lower.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/bsm'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        S: ['Price of the underlying (S)', 'Today\'s (spot) price of the share or currency.'], ST: ['Price at expiry (S_T)', 'The price of the underlying at expiry; lognormal under GBM.'],
        K: ['Strike (K)', 'The buying or selling price fixed in the option.'],
        sigma: ['Volatility (σ)', 'The annual standard deviation of the log return. The only unobservable input of the BS formula.'],
        mu: ['Drift (μ)', 'The expected (continuous) return of the share in the real world. It does not appear in the BS price.'],
        W: ['Brownian motion (W)', 'Wiener process: independent increments with distribution N(0, Δt).'],
        N: ['N(·)', 'The standard normal distribution function: N(x) = P(Z < x).'],
        d1: ['d₁', '[ln(S/K) + (r + σ²/2)T] / (σ√T). N(d₁) is the delta of the call.'],
        d2: ['d₂', 'd₁ − σ√T. N(d₂) is the risk-neutral probability of exercise.'],
        c: ['Call price (c)', 'The price of a European call option.'], p: ['Put price (p)', 'The price of a European put option.'],
        rf: ['Foreign rate (r_f)', 'The risk-free log rate of the foreign currency (for a currency option).'],
        dv: ['Dividend yield (δ)', 'Continuous dividend yield; q in Hull\'s book.'],
        Fw: ['Forward price (F)', 'F = S·e^{(r − r_f)T}.'],
        Gamma: ['Gamma (Γ)', 'The change of delta with the price, ∂²V/∂S².'], Theta: ['Theta (Θ)', 'The change of the option value over time, ∂V/∂t.'],
        Delta: ['Delta (Δ)', 'The sensitivity of the option price to the price of the underlying, ∂V/∂S. N(d₁) for a call.'],
        Z: ['Z', 'A standard normal random variable.'],
        V: ['V', 'The value of the derivative (option).'],
      },
      symbols: [
        [String.raw`d_\{?1\}?`, 'd1'], [String.raw`d_\{?2\}?`, 'd2'], [String.raw`(?<![A-Za-z\\{])N(?=\()`, 'N'], [String.raw`S_T`, 'ST'],
        [String.raw`\\sigma`, 'sigma'], [String.raw`\\mu`, 'mu'], [String.raw`(?<![A-Za-z\\{])W(_[tT])?`, 'W'], [String.raw`r_f`, 'rf'], [String.raw`\\delta`, 'dv'],
        [String.raw`\\Gamma`, 'Gamma'], [String.raw`\\Theta`, 'Theta'], [String.raw`\\Delta(?! ?t)`, 'Delta'],
        [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_^])(_[0t])?`, 'S'],
        [String.raw`(?<![A-Za-z\\{])c(?![A-Za-z_])`, 'c'], [String.raw`(?<![A-Za-z\\{])p(?![A-Za-z_])`, 'p'], [String.raw`(?<![A-Za-z\\{])F(?![A-Za-z_])`, 'Fw'],
        [String.raw`(?<![A-Za-z\\{])Z(?![A-Za-z_])`, 'Z'], [String.raw`(?<![A-Za-z\\{])V(?![A-Za-z_])`, 'V'],
      ],
      terms: [
        ['geometric Brownian motion', 'Geometric Brownian motion', 'A price model: the log return is a Brownian motion with drift; the price is lognormal and never negative.'],
        ['Brownian motion', 'Brownian motion', 'A continuous random process with independent, normally distributed increments.'],
        ['Wiener process', 'Wiener process', 'The mathematical name of Brownian motion.'],
        ['lognormal', 'Lognormal distribution', 'The logarithm of the variable is normally distributed; only positive, skewed to the right.'],
        ['implied volatility', 'Implied volatility', 'The σ at which the BS formula gives the market price.'],
        ['volatility smile', 'Volatility smile', 'The dependence of implied volatility on the strike; according to the BS model it would be flat.'],
        ['risk-neutral', 'Risk-neutral pricing', 'We replace the drift with r and discount the expected payoff at r.'],
        ['delta hedg', 'Delta hedging', '−Δ shares alongside the option, so that the value of the position does not change for a small price change.'],
        ['Itô\'s lemma', 'Itô\'s lemma', 'The stochastic version of the chain rule: the term with the second derivative also remains, because (dW)² = dt.'],
        ['Garman–Kohlhagen', 'Garman–Kohlhagen formula', 'The BS formula for currency options: S is discounted at the foreign rate.'],
        ['vega', 'Vega', 'The sensitivity of the option price to volatility, ∂V/∂σ.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizGBM(c.querySelector('#viz-gbm')); vizDist(c.querySelector('#viz-dist')); vizPrice(c.querySelector('#viz-price'));
      vizIV(c.querySelector('#viz-iv')); vizFX(c.querySelector('#viz-fx'));
      wireJumps(c);
    },
  };
})();
