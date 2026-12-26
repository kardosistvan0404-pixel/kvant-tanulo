/* English version of js/topics/bnp-gorogok.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);

  // Black–Scholes ár és görögök (r loghozam, T év); a theta évre vetítve
  function greeks(S, K, r, T, s) {
    const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r + s * s / 2) * T) / sq, d2 = d1 - sq, ph = normPdf(d1), DK = K * Math.exp(-r * T);
    return {
      d1, d2, ph, DK,
      c: S * normCdf(d1) - DK * normCdf(d2), p: DK * normCdf(-d2) - S * normCdf(-d1),
      dC: normCdf(d1), dP: normCdf(d1) - 1, g: ph / (S * sq), v: S * Math.sqrt(T) * ph,
      tC: -S * ph * s / (2 * Math.sqrt(T)) - r * DK * normCdf(d2), tP: -S * ph * s / (2 * Math.sqrt(T)) + r * DK * normCdf(-d2),
      rC: K * T * Math.exp(-r * T) * normCdf(d2), rP: -K * T * Math.exp(-r * T) * normCdf(-d2),
    };
  }
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / mx * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    dg: { w: 880, h: 200, aria: 'Delta–gamma-neutral portfolio',
      nodes: { O: party(100, 85, 'Options market', 'c₁₅₀ options', 'mkt', 150), Y: party(440, 85, 'Te', '250 long c₁₁₀', 'me', 150), M: party(780, 85, 'Stock market', '', 'mkt', 150) },
      edges: [{ from: 'Y', to: 'O', label: '1. writes 107.1 c₁₅₀ calls', color: 'c2', lane: 1 }, { from: 'O', to: 'Y', label: '+HUF 68.5 premium', color: 'c3', lane: 1 },
        { from: 'Y', to: 'M', label: '2. shorts 225.5 shares', color: 'c2', lane: 1 }, { from: 'M', to: 'Y', label: '+HUF 33,827', color: 'c3', lane: 1 }],
      notes: [{ x: 440, y: 188, text: 'result: Δ = 0 and Γ = 0' }],
      caption: 'First we set gamma to zero with the option (the share cannot do this, because its gamma is 0), then the remaining delta with the share. The order matters: the option also changes the delta, but the share does not change the gamma.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Option pricing</p>
  <h1>Greeks, hedging and numerical pricing</h1>
  <p class="hero-lead">The value of an option position depends on several things at once: the price, time, volatility and the interest rate. The sensitivities denoted by Greek letters tell us how much we have of each risk, and with how many shares or options it can be removed. Where there is no closed formula, we compute with random simulation or on a grid.</p>
  <div class="hero-formula">$$dV \approx \htmlClass{c-beta}{\Delta}\,dS + \tfrac{1}{2}\htmlClass{c-beta}{\Gamma}\,(dS)^2 + \htmlClass{c-prem}{\Theta}\,dt + \htmlClass{c-prem}{\mathcal{V}}\,d\sigma + \htmlClass{c-prem}{\rho}\,dr$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>price sensitivities</span><span><i class="c-prem-bg"></i>time, volatility, interest rate</span></div>
  </div>
  <ol class="story">
    <li><a href="#gr-gorogok"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C40 56 60 30 112 8" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M60 8 L60 58" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="4 4"/></svg><b>1. The Greeks</b><span>Δ, Γ, Θ, vega, ρ</span></a></li>
    <li><a href="#gr-semleges"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="14" width="24" height="40" rx="3" fill="currentColor"/><rect x="48" y="30" width="24" height="24" rx="3" fill="var(--hero-accent)"/><path d="M80 34 H112" stroke="currentColor" stroke-width="3"/></svg><b>2. Neutralisation</b><span>Delta and gamma</span></a></li>
    <li><a href="#gr-mc"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 20 L20 44 L30 26 L40 38 L50 30 L60 35 L70 32 L80 34 L90 33 L112 33" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M8 33 H112" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="5 4"/></svg><b>3. Monte Carlo</b><span>Price by simulation</span></a></li>
    <li><a href="#gr-fd"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" opacity=".6"><path d="M10 10 H110 M10 26 H110 M10 42 H110 M10 58 H110 M10 10 V58 M35 10 V58 M60 10 V58 M85 10 V58 M110 10 V58"/></g><circle cx="60" cy="26" r="5" fill="var(--hero-accent)"/></svg><b>4. Finite differences</b><span>The BS equation on a grid</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#gr-hatter">Theory</a><a href="#gr-gorogok">Greeks</a><a href="#gr-taylor">Approximation</a><a href="#gr-fedezes">Dynamic hedging</a><a href="#gr-semleges">Neutralisation</a> <a href="#gr-mc">Monte Carlo</a><a href="#gr-fd">Finite differences</a><a href="#gr-hibak">Mistakes</a><a href="#gr-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="gr-hatter">
<h2><span class="num">0</span>Theoretical background: sensitivities and numerical methods</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Sensitivity</b><i>partial derivative</i><p>It shows by how much the value of the option changes if a single input changes a little and everything else stays the same. The “Greeks” are the names of these derivatives, most of them denoted by a Greek letter.</p></div>
  <div><b>Delta (Δ)</b><i>delta</i><p>The first derivative with respect to the price: if the share becomes dearer by 1 forint, the option becomes dearer by about Δ forints. It is also the number of shares needed for hedging. For a call it is between 0 and 1, for a put between −1 and 0.</p></div>
  <div><b>Gamma (Γ)</b><i>gamma</i><p>The change of delta with the price, that is, the second derivative: the curvature of the price curve. With a large gamma the delta changes quickly, so the hedge has to be adjusted often. The gamma of a long option is positive.</p></div>
  <div><b>Theta (Θ)</b><i>theta</i><p>The effect of the passage of time: how much value the option (usually) loses in one year if nothing else changes. It is often converted into a daily value (divided by 365 or 252). The theta of a long option is generally negative: the passage of time “takes away” the time value.</p></div>
  <div><b>Vega</b><i>vega, jele gyakran 𝒱</i><p>The derivative with respect to volatility: if volatility rises by 1 percentage point, the value of the option rises by about vega/100. It is not a Greek letter, but it is counted among the “Greeks”. The vegas of a call and a put are identical and positive.</p></div>
  <div><b>Rho (ρ)</b><i>rho</i><p>The derivative with respect to the interest rate. The rho of a call is positive (at a higher rate the present value of the strike is smaller), that of a put is negative.</p></div>
  <div><b>Delta-neutral portfolio</b><i>Δ = 0</i><p>A portfolio whose delta is zero: its value does not change for a small price change. We achieve this by adding shares or another option.</p></div>
  <div><b>Gamma-neutral portfolio</b><i>Γ = 0</i><p>The gamma is zero too, so the portfolio is stable for larger price changes as well, and the delta hedge has to be adjusted less often. The gamma of a share is zero, so an <em>option</em> is needed for this.</p></div>
  <div><b>Taylor approximation</b><i>Taylor expansion</i><p>Approximating the change of a function with its derivatives: to first order with the slope, to second order with the curvature too. In this way the change in the value of a position can be estimated from the Greeks, without repricing.</p></div>
  <div><b>Monte Carlo method</b><i>simulation</i><p>Simulating many random price paths in the risk-neutral world and discounting the average of the payoffs. By the law of large numbers the average tends to the true expected value, and the error falls at the rate $1/\sqrt{n}$.</p></div>
  <div><b>Finite difference method</b><i>solution on a grid</i><p>We approximate the derivatives in the BS partial differential equation by differences between grid points, and solve it step by step backwards from expiry. In essence it is a dense, regular tree.</p></div>
</div>

<h3>A little history</h3>
<p>The name “Greeks” comes from trading desks: the derivatives of the Black–Scholes formula (1973) came into routine use in the seventies and eighties for measuring the risk of positions. The formula already carried delta within it, since its derivation rests on delta hedging. In 1985 Hayne Leland showed that with transaction costs frequent rehedging is expensive, and that this can be priced in by modifying the volatility.</p>
<p>Numerical methods appeared at the same time. In 1977 <b>Phelim Boyle</b> proposed Monte Carlo simulation for pricing options; today it is the general tool for complicated, path-dependent products (Asian and barrier options) and for many risk factors. In 1977–78 <b>Michael Brennan and Eduardo Schwartz</b> applied the finite difference method to American options. The method came from physics: with a change of variables the BS equation can be turned into the heat equation, for which <b>John Crank and Phyllis Nicolson</b> worked out the scheme used to this day in 1947.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The Greeks are the terms of a Taylor series</strong><p>We split the change in the value of the option according to small changes in the inputs. Delta is the linear term, gamma the quadratic one. For a small move delta is enough, for a large one gamma is needed too.</p></div>
  <div class="tile t2"><strong>Gamma and theta are opposites</strong><p>By the BS equation, for a delta-hedged position $\Theta + \tfrac12\sigma^2S^2\Gamma = r(V - \Delta S)$. Whoever buys gamma (an option) pays for it with theta, and vice versa.</p></div>
  <div class="tile t3"><strong>Where there is no formula, we compute</strong><p>The price is the risk-neutral expected value (estimated by Monte Carlo), or the solution of the BS equation (approximated by finite differences). Both converge to the exact formula where there is one.</p></div>
</div>

<details class="derive"><summary>Derivation: the formulas of the Greeks in the BS model</summary>
<p>The key is a small identity: with the normal density function ($\varphi$), $S\,\varphi(d_1) = Ke^{-rT}\varphi(d_2)$. This comes from the fact that $d_1^2 - d_2^2 = (d_1 - d_2)(d_1 + d_2) = 2\ln(S/K) + 2rT$. So when we differentiate the call formula, the terms containing the derivatives of $d_1$ and $d_2$ drop out:</p>
$$\Delta_c = \frac{\partial c}{\partial S} = N(d_1) + \underbrace{S\varphi(d_1)\frac{\partial d_1}{\partial S} - Ke^{-rT}\varphi(d_2)\frac{\partial d_2}{\partial S}}_{=0,\ \text{because}\ \partial d_1/\partial S = \partial d_2/\partial S} = N(d_1)$$
<p>Differentiating once more ($\partial d_1/\partial S = 1/(S\sigma\sqrt{T})$):</p>
$$\Gamma = \frac{\varphi(d_1)}{S\sigma\sqrt{T}}, \qquad \mathcal{V} = S\sqrt{T}\,\varphi(d_1), \qquad \Theta_c = -\frac{S\varphi(d_1)\sigma}{2\sqrt{T}} - rKe^{-rT}N(d_2), \qquad \rho_c = KTe^{-rT}N(d_2)$$
<p>The Greeks of the put come from put–call parity ($p = c - S + Ke^{-rT}$): $\Delta_p = N(d_1) - 1$, gamma and vega are the same, $\Theta_p = \Theta_c + rKe^{-rT}$, $\rho_p = \rho_c - KTe^{-rT}$.</p>
</details>

<h3>The assumptions of the chapter, and why they are needed</h3>
<div class="assume">
<p><b>1. The assumptions of the Black–Scholes model hold.</b> The formulas of the Greeks are derivatives of the BS price, so they rest on the same assumptions: geometric Brownian motion with constant volatility, a constant interest rate, a frictionless market. If volatility changes with the strike (smile), the delta of the model is not exactly the best hedge ratio.</p>
<p><b>2. The Greeks “change only one thing at a time”.</b> Every Greek is a partial derivative: the other inputs are fixed. In reality the price and the volatility often move together (volatility rises when the price falls), so the effects do not always add up neatly.</p>
<p><b>3. The Taylor approximation is accurate only for small changes.</b> The delta–gamma approximation neglects third-order terms. For a large price jump, or close to expiry where gamma changes abruptly, the error can be considerable; in such cases the option has to be repriced.</p>
<p><b>4. Hedging is continuous and free of cost.</b> A delta-neutral portfolio is neutral only for an instant. If it is adjusted rarely, a hedging error arises; if often, transaction costs grow. Gamma neutralisation eases this tension.</p>
<p><b>5. In the numerical methods the random numbers are independent, and the grid is dense enough and stable.</b> The error of the Monte Carlo estimate falls at the rate $1/\sqrt{n}$ only if the simulated paths are independent. The explicit finite difference scheme is stable only if the time step is small enough relative to the price step; otherwise errors are magnified and the result is meaningless.</p>
</div>
</section>

<section class="sec" id="gr-gorogok">
<h2><span class="num">1</span>The Greeks as a function of the price</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Delta</span>$$\Delta_c = N(d_1), \qquad \Delta_p = N(d_1) - 1$$</div>
  <div class="fcard"><span class="flabel">Gamma (call = put)</span>$$\Gamma = \frac{\varphi(d_1)}{S\sigma\sqrt{T}}$$</div>
  <div class="fcard"><span class="flabel">Vega (call = put)</span>$$\mathcal{V} = S\sqrt{T}\,\varphi(d_1)$$</div>
  <div class="fcard"><span class="flabel">Theta (call)</span>$$\Theta_c = -\frac{S\varphi(d_1)\sigma}{2\sqrt{T}} - rKe^{-rT}N(d_2)$$</div>
</div>
<p>Choose a Greek and see where it is large: gamma, vega and theta (in absolute value) are largest around the strike, “at the money”, because that is where it is most uncertain whether the option will be exercised. As expiry approaches (reduce T), gamma becomes more and more peaked at the strike, and delta tends to a step function.</p>
<div class="viz" id="viz-greeks"></div>
<div class="tiles">
  <div class="tile t1"><strong>Delta as a probability?</strong><p>The delta of the call is $N(d_1)$, which resembles the probability of exercise ($N(d_2)$) but is not the same. Deep in the money it is 1, deep out of the money 0, at the money about 0.5–0.6.</p></div>
  <div class="tile t2"><strong>Theta and gamma are mirror images</strong><p>At the money gamma is at its maximum and theta at its minimum (most negative). This is a consequence of the BS equation: the two effects roughly offset each other.</p></div>
  <div class="tile t3"><strong>Vega and expiry</strong><p>With a longer time to expiry vega is larger: volatility acts over more time. Long-dated options are therefore primarily volatility products.</p></div>
</div>
</section>

<section class="sec" id="gr-taylor">
<h2><span class="num">2</span>Estimating the change in value with the Greeks</h2>
<p>If we know delta and gamma, we can estimate without repricing how much the value of the option changes for a given price change. In the chart the curve is the exact BS price, the straight line the delta-only and the parabola the delta–gamma approximation. For small moves all three run together, for large ones the delta approximation breaks away.</p>
<div class="fcard wide"><span class="flabel">Delta–gamma(–theta) approximation</span>$$\Delta V \approx \Delta\cdot\Delta S + \tfrac{1}{2}\,\Gamma\,(\Delta S)^2 + \Theta\,\Delta t$$</div>
<div class="viz" id="viz-taylor"></div>
</section>

<section class="sec" id="gr-fedezes">
<h2><span class="num">3</span>Dynamic delta hedging with simulation</h2>
<p>A bank writes (sells) a call, and from the premium, plus a loan, it buys delta shares. Then, at given intervals, it adjusts the number of shares to the current delta. If the hedge were perfect, the value of the portfolio at expiry would be exactly the payoff of the call. With infrequent adjustment a hedging error remains, and if the true volatility differs from the one used to price the option, the mean of the error is not zero either.</p>
<div class="viz" id="viz-hedge"></div>
<div class="tiles">
  <div class="tile t1"><strong>Frequency</strong><p>The standard deviation of the hedging error is roughly inversely proportional to the square root of the number of hedges: four times as many adjustments halve the error.</p></div>
  <div class="tile t2"><strong>True vs. implied volatility</strong><p>If the true volatility is higher than the one at which the option was sold, the writer loses on average: because of gamma it has to buy high and sell low more often. The buyer of the option, by contrast, gains.</p></div>
</div>
</section>

<section class="sec" id="gr-semleges">
<h2><span class="num">4</span>Delta and gamma neutralisation</h2>
<p>The delta and gamma of a portfolio are the sums of those of its items, weighted by the number of units. For delta neutralisation we add enough shares or options for the sum to be zero. For gamma neutralisation an option is needed, because the gamma of a share is zero. For both we need two products: first we set gamma to zero with the option, then the remaining delta with the share.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Delta neutralisation with h units of the hedge</span>$$n\,\Delta_{\text{pos}} + h\,\Delta_{\text{hedge}} = 0 \ \Rightarrow\ h = -\frac{n\,\Delta_{\text{pos}}}{\Delta_{\text{hedge}}}$$</div>
  <div class="fcard"><span class="flabel">Delta–gamma: first with the option (w), then with the share (h)</span>$$w = -\frac{\Gamma_{\text{pos}}}{\Gamma_{\text{option}}}, \qquad h = -(\Delta_{\text{pos}} + w\,\Delta_{\text{option}})$$</div>
</div>
<div class="viz" id="viz-neutral"></div>
<p>The steps of delta–gamma neutralisation with the numbers of the practice problem, showing who sells what to whom:</p>
<div class="deal" data-deal="dg"></div>
</section>

<section class="sec" id="gr-mc">
<h2><span class="num">5</span>Monte Carlo pricing</h2>
<p>The price of the option is the risk-neutral expected value of the payoff, discounted. If we cannot compute this with a closed formula, we can estimate it: we simulate many prices at expiry from the risk-neutral distribution, compute the payoff for each, take the average and discount it. Here we try it on a European call so that the estimate can be compared with the exact BS price.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The simulated price at expiry</span>$$S_T^{(i)} = S\,e^{(r - \frac12\sigma^2)T + \sigma\sqrt{T}\,Z_i}, \qquad Z_i \sim N(0,1)$$</div>
  <div class="fcard"><span class="flabel">Estimate and 95% confidence interval</span>$$\hat c = e^{-rT}\frac{1}{n}\sum_{i=1}^n \max(S_T^{(i)} - K, 0), \qquad \hat c \pm 1.96\,\frac{s}{\sqrt{n}}$$</div>
</div>
<div class="viz" id="viz-mc"></div>
<div class="tiles">
  <div class="tile t1"><strong>Slow but general</strong><p>One more decimal place of accuracy costs 100 times as many paths. In return it works for any payoff, for many risk factors and for path-dependent products, where a tree or a grid is cumbersome.</p></div>
  <div class="tile t2"><strong>Variance reduction</strong><p>The method of antithetic variates uses $-Z$ alongside every $Z$. The two payoffs are negatively correlated, so the standard deviation of their average is smaller, and we get a more accurate estimate for the same amount of computation.</p></div>
</div>
</section>

<section class="sec" id="gr-fd">
<h2><span class="num">6</span>Solving the BS equation with finite differences</h2>
<p>We solve the BS partial differential equation on a grid: we divide the price into steps of $\Delta S$ and time into steps of $\Delta t$. We replace the derivatives by differences, and starting from the payoff at expiry we move backwards step by step. In the <b>explicit</b> scheme every new value comes from three neighbouring values at the next time point, just like on a trinomial tree:</p>
<div class="fcard wide"><span class="flabel">Explicit scheme (S = i·ΔS, stepping backwards)</span>$$V_i^{\,k} = a_i V_{i-1}^{\,k+1} + b_i V_i^{\,k+1} + c_i V_{i+1}^{\,k+1}, \quad a_i = \tfrac12\Delta t(\sigma^2 i^2 - r i),\ b_i = 1 - \Delta t(\sigma^2 i^2 + r),\ c_i = \tfrac12\Delta t(\sigma^2 i^2 + r i)$$</div>
<p>The explicit scheme is <b>stable</b> only if the time step is small enough: roughly $\sigma^2 M^2 \Delta t &lt; 1$, where $M$ is the number of points on the price grid. If you violate this (many price points, few time steps), the small rounding errors are magnified from step to step and the solution “blows up”. Try it with the sliders. The <b>implicit</b> and the <b>Crank–Nicolson</b> schemes solve a system of linear equations in every step; in return they are unconditionally stable.</p>
<div class="viz" id="viz-fd"></div>
</section>

<section class="sec" id="gr-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “A delta-neutral portfolio is risk-free.”</b><p class="ok">✓ Only for a small price change and only for an instant. Because of gamma it loses or gains value for a larger move, and delta also changes with time.</p></div>
  <div class="bad"><b>✗ “For gamma neutralisation we buy shares.”</b><p class="ok">✓ The gamma of a share is 0, so an option is needed. The share adjusts only the delta.</p></div>
  <div class="bad"><b>✗ Neutralising delta first and gamma second.</b><p class="ok">✓ The option would spoil the delta again. First we set gamma to zero with the option, then the remaining delta with the share.</p></div>
  <div class="bad"><b>✗ Taking theta for a daily value.</b><p class="ok">✓ The formula gives theta per year; for one day it has to be divided by 365 (or by 252 for trading days).</p></div>
  <div class="bad"><b>✗ Applying vega to a volatility change of 1 unit (100%).</b><p class="ok">✓ Vega refers to a change of 1 (100 percentage points); the effect of a change of 1 percentage point is vega/100.</p></div>
  <div class="bad"><b>✗ Expecting an accurate price from a few simulated paths.</b><p class="ok">✓ The Monte Carlo error is $s/\sqrt{n}$; always give a confidence interval as well.</p></div>
</div>
</section>

<section class="sec" id="gr-quiz">
<h2><span class="num">8</span>Practice questions (based on the BNP problem sets)</h2>
<div class="quiz">
<details><summary>The price of a share is 170, the price of a 1.5-year European call with a strike of 190 is 20.768, its gamma is 0.01 and its theta −15.603. The volatility is 18%, and the log yield curve is flat at 12%. How does the value of the option change if the share price falls by 30?</summary>
<div class="ans">Delta from the BS model: $d_1 = [\ln(170/190) + (0.12 + 0.0162)\cdot1.5]/(0.18\sqrt{1.5}) = 0.4222$, $\Delta = N(d_1) = 0.6636$. With the delta–gamma approximation $\Delta V \approx 0.6636\cdot(-30) + \tfrac12\cdot0.01\cdot900 = -19.91 + 4.5 = -15.41$. Exact repricing (S = 140): $5.81$, so $-14.96$. Gamma greatly improves the delta-only estimate of $-19.91$. Check with the BS equation: $\Theta + rS\Delta + \tfrac12\sigma^2S^2\Gamma = -15.603 + 13.537 + 4.68 \approx 2.61$, and $rV = 2.49$ (the difference comes from the rounding of gamma: it is exactly 0.00974).</div></details>
<details><summary>Our portfolio is 250 long calls (K = 110, value 51.901, delta 0.935, gamma 0.003). The share price is 150. What does delta neutralisation cost (a) with shares, (b) with a call with a strike of 150 (value 0.639, delta 0.077, gamma 0.007)?</summary>
<div class="ans">The delta of the portfolio is $250\cdot0.935 = 233.75$. (a) 233.75 shares have to be shorted: <b>income</b> $233.75\cdot150 = 35{,}062.5$. (b) $233.75/0.077 = 3035.7$ units of $c_{150}$ have to be written: income $3035.7\cdot0.639 = 1939.8$. Be careful: gamma then becomes $0.75 - 3035.7\cdot0.007 = -20.5$, strongly negative.</div></details>
<details><summary>How can the previous portfolio be made delta- and gamma-neutral at the same time?</summary>
<div class="ans">Gamma is $250\cdot0.003 = 0.75$. First we write $0.75/0.007 = 107.14$ units of $c_{150}$ (income $68.5$). This reduces delta by $107.14\cdot0.077 = 8.25$: $233.75 - 8.25 = 225.5$ remains. We set this to zero by shorting 225.5 shares (income $33{,}827$).</div></details>
<details><summary>The strike of a 9-month short forward is 60, the share price is 40, and the risk-free log rate is 5%. What are the value, delta, gamma and (annual) theta of the position? Does the BS equation hold?</summary>
<div class="ans">$V = Ke^{-rT} - S = 60e^{-0.0375} - 40 = 57.79 - 40 = 17.79$. $\Delta = -1$, $\Gamma = 0$. Theta is the derivative with respect to time: $\Theta = rKe^{-r(T-t)} = 0.05\cdot57.79 = 2.89$ (the value of the short forward increases with time). Check: $\Theta + rS\Delta + \tfrac12\sigma^2S^2\Gamma = 2.89 - 2 + 0 = 0.89 = rV = 0.05\cdot17.79$. It holds.</div></details>
<details><summary>Why is the theta of a long option generally negative?</summary>
<div class="ans">Because the time value falls with the passage of time: less time is left for the price to move favourably. (Exception: a European put deep in the money, where theta can be positive because the strike is received later.)</div></details>
<details><summary>How many times more paths are needed to halve the error of a Monte Carlo estimate?</summary>
<div class="ans">Four times as many, because the standard error is $s/\sqrt{n}$.</div></details>
</div>
</section>
`;

  // ---------- 1. Görögök S függvényében ----------
  function vizGreeks(root) {
    const f = frame(root, 'The Greeks as a function of the price', 'Call (blue) and put (pink). The dot is at the current price. Theta is per year.');
    let which = 0;
    const names = ['Delta', 'Gamma', 'Theta', 'Vega', 'Rho'];
    modeButtons(f, names, i => { which = i; upd(); });
    const S = slider(f.ctr, { label: 'Share S', min: 50, max: 150, step: 1, value: 100, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike K', min: 60, max: 140, step: 1, value: 100, format: n0 }, upd);
    const T = slider(f.ctr, { label: 'Expiry T (years)', min: 0.02, max: 3, step: 0.02, value: 0.5, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.8, step: 0.01, value: 0.25, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate r (log)', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const pick = (g, call) => [call ? g.dC : g.dP, g.g, call ? g.tC : g.tP, g.v, call ? g.rC : g.rP][which];
    function upd() {
      const xs = Array.from({ length: 161 }, (_, i) => 40 + i * 120 / 160);
      const cs = xs.map(x => [x, pick(greeks(x, K.value, r.value, T.value, s.value), true)]), ps = xs.map(x => [x, pick(greeks(x, K.value, r.value, T.value, s.value), false)]);
      const same = which === 1 || which === 3, all = cs.concat(same ? [] : ps).map(p => p[1]);
      let lo = Math.min(0, ...all), hi = Math.max(0, ...all); const pad = (hi - lo) * 0.08 || 0.1;
      const g = greeks(S.value, K.value, r.value, T.value, s.value);
      draw(f.plot, {
        width: 760, height: 340,
        x: { domain: [40, 160], label: 'Share price S', format: n0 },
        y: { domain: [lo - pad, hi + pad], label: names[which], format: v => Math.abs(hi - lo) < 0.2 ? n3(v) : n2(v) },
        legend: same ? [{ label: 'Call = put', color: C1 }, { label: 'Strike price', color: MUTED }] : [{ label: 'Call', color: C1 }, { label: 'Put', color: C2 }, { label: 'Strike price', color: MUTED }],
        series: [
          { type: 'hline', value: 0, color: MUTED, dash: '2 4' }, { type: 'vline', value: K.value, color: MUTED, dash: '4 4' },
          { type: 'line', data: cs, color: C1, width: 2.5, name: same ? 'Call = put' : 'Call' }, ...(same ? [] : [{ type: 'line', data: ps, color: C2, width: 2.5, name: 'Put' }]),
          { type: 'points', data: [[S.value, pick(g, true)]], color: C1, r: 6, name: 'Call now' }, ...(same ? [] : [{ type: 'points', data: [[S.value, pick(g, false)]], color: C2, r: 6, name: 'Put now' }]),
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>${names[which]}: ${n4(p[1])}`,
      });
      f.out.innerHTML = `<span>Δ call/put: <b>${n4(g.dC)}</b> / <b>${n4(g.dP)}</b></span><span>Γ: <b>${n4(g.g)}</b></span><span>Θ call/put: <b>${n2(g.tC)}</b> / <b>${n2(g.tP)}</b> per year</span><span>Vega: <b>${n2(g.v)}</b></span><span>ρ call/put: <b>${n2(g.rC)}</b> / <b>${n2(g.rP)}</b></span>`;
      const sq = s.value * Math.sqrt(T.value);
      explain(f.calc, null, [
        ['First the auxiliary variables of the BS formula and the standard normal density at d₁ (φ(x) = e^(−x²/2)/√(2π)):', String.raw`d_1 = \frac{\ln(${F(S.value, 0)}/${F(K.value, 0)}) + (${F(r.value, 3)} + ${F(s.value * s.value / 2, 4)})\cdot ${F(T.value)}}{${F(sq, 4)}} = ${F(g.d1, 4)}, \quad d_2 = ${F(g.d2, 4)}, \quad \varphi(d_1) = ${F(g.ph, 4)}`],
        ['Delta: N(d₁) for the call, one less for the put. This many shares are needed to hedge one option.', String.raw`\Delta_c = N(${F(g.d1, 4)}) = ${F(g.dC, 4)}, \qquad \Delta_p = ${F(g.dC, 4)} - 1 = ${F(g.dP, 4)}`],
        ['Gamma: if the share becomes dearer by 1 forint, delta rises by this much.', String.raw`\Gamma = \frac{\varphi(d_1)}{S\sigma\sqrt{T}} = \frac{${F(g.ph, 4)}}{${F(S.value, 0)}\cdot ${F(sq, 4)}} = ${F(g.g, 5)}`],
        ['Vega: the effect of a volatility change of 1 unit (100 percentage points); for 1 percentage point it is a hundredth of this.', String.raw`\mathcal{V} = S\sqrt{T}\,\varphi(d_1) = ${F(S.value, 0)}\cdot ${F(Math.sqrt(T.value), 4)}\cdot ${F(g.ph, 4)} = ${F(g.v)} \ \Rightarrow\ ${F(g.v / 100, 3)}\ \text{per percentage point}`],
        ['Theta (call): the decay of time value and the growth of the present value of the strike; for one day we divide by 365.', String.raw`\Theta_c = -\frac{${F(S.value, 0)}\cdot ${F(g.ph, 4)}\cdot ${F(s.value)}}{2\sqrt{${F(T.value)}}} - ${F(r.value, 3)}\cdot ${F(g.DK)}\cdot ${F(normCdf(g.d2), 4)} = ${F(g.tC)} \ \Rightarrow\ ${F(g.tC / 365, 4)}\ \text{per day}`],
        ['Rho (call): if the interest rate rises by 1 unit (100 percentage points); a hundredth of it for 1 percentage point.', String.raw`\rho_c = KTe^{-rT}N(d_2) = ${F(K.value, 0)}\cdot ${F(T.value)}\cdot ${F(Math.exp(-r.value * T.value), 4)}\cdot ${F(normCdf(g.d2), 4)} = ${F(g.rC)}`],
      ]);
    }
    upd();
  }

  // ---------- 2. Taylor-közelítés ----------
  function vizTaylor(root) {
    const f = frame(root, 'Exact price, delta and delta–gamma approximation', 'Default setting: deriv2, problem 12 (S = 170, K = 190, T = 1.5, σ = 18%, r = 12%), price change −30.');
    const S = slider(f.ctr, { label: 'Initial price S', min: 100, max: 250, step: 1, value: 170, format: n0 }, upd);
    const dS = slider(f.ctr, { label: 'Price change ΔS', min: -60, max: 60, step: 1, value: -30, format: v => (v > 0 ? '+' : '') + v }, upd);
    const K = 190, T = 1.5, sg = 0.18, r = 0.12;
    function upd() {
      const g = greeks(S.value, K, r, T, sg), xs = Array.from({ length: 121 }, (_, i) => S.value - 70 + i * 140 / 120).filter(x => x > 1);
      const exact = xs.map(x => [x, greeks(x, K, r, T, sg).c]), lin = xs.map(x => [x, g.c + g.dC * (x - S.value)]), quad = xs.map(x => [x, g.c + g.dC * (x - S.value) + 0.5 * g.g * (x - S.value) ** 2]);
      const S1 = S.value + dS.value, V1 = greeks(S1, K, r, T, sg).c, e1 = g.dC * dS.value, e2 = e1 + 0.5 * g.g * dS.value ** 2;
      const ys = exact.map(p => p[1]); const hi = Math.max(...ys) * 1.1 + 2;
      draw(f.plot, {
        width: 760, height: 340,
        x: { domain: [xs[0], xs[xs.length - 1]], label: 'Share price', format: n0 },
        y: { domain: [Math.min(0, ...lin.map(p => p[1])) < -5 ? -5 : 0, hi], label: 'Value of the call', format: n0 },
        legend: [{ label: 'Exact BS price', color: C1 }, { label: 'Delta only', color: C2 }, { label: 'Delta + gamma', color: C3 }],
        series: [
          { type: 'line', data: lin, color: C2, width: 2, dash: '6 4', name: 'Delta approximation' }, { type: 'line', data: quad, color: C3, width: 2, dash: '2 3', name: 'Delta–gamma' },
          { type: 'line', data: exact, color: C1, width: 2.5, name: 'Exact' }, { type: 'vline', value: S1, color: MUTED, dash: '4 4' },
          { type: 'points', data: [[S.value, g.c]], color: C1, r: 6, name: 'Now' }, { type: 'points', data: [[S1, V1]], color: C4, r: 6, name: 'New exact price' },
        ],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Exact change: <b>${n2(V1 - g.c)}</b></span><span>Delta: ${n2(e1)} (error ${n2(e1 - (V1 - g.c))})</span><span>Delta–gamma: <b>${n2(e2)}</b> (error ${n2(e2 - (V1 - g.c))})</span>`;
      explain(f.calc, null, [
        ['Delta and gamma at the initial price (from the BS formula):', String.raw`\Delta = N(d_1) = N(${F(g.d1, 4)}) = ${F(g.dC, 4)}, \qquad \Gamma = ${F(g.g, 5)}`],
        ['First-order (delta-only) estimate: we replace the curve by its tangent.', String.raw`\Delta V \approx \Delta\cdot\Delta S = ${F(g.dC, 4)}\cdot ${FP(dS.value, 0)} = ${F(e1)}`],
        ['Second-order estimate: gamma takes the curvature into account. The quadratic term is always positive (for a long option), so it softens the loss when the price falls and increases the gain when it rises.', String.raw`\Delta V \approx ${F(e1)} + \tfrac12\cdot ${F(g.g, 5)}\cdot ${F(dS.value * dS.value, 0)} = ${F(e1)} + ${F(0.5 * g.g * dS.value ** 2)} = ${F(e2)}`],
        ['The exact change by repricing:', String.raw`V(${F(S1, 0)}) - V(${F(S.value, 0)}) = ${F(V1)} - ${F(g.c)} = ${F(V1 - g.c)}`],
        ['The remaining error comes from the third-order and higher terms: for a large price change gamma itself changes too.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Delta-fedezés szimuláció ----------
  function vizHedge(root) {
    const f = frame(root, 'Delta hedging a written call on a simulated path', 'S = K = 100, 3-month call, r = 5%, the premium was computed with σ = 20%. The statistics are based on 400 paths.');
    let seed = 11;
    const btns = document.createElement('div'); btns.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'New path'; b.addEventListener('click', () => { seed = (seed * 7919 + 17) % 100000; upd(); }); btns.appendChild(b);
    f.ctr.before(btns);
    const N = slider(f.ctr, { label: 'Number of hedges', min: 1, max: 200, step: 1, value: 20, format: n0 }, upd);
    const sr = slider(f.ctr, { label: 'True volatility', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const S0 = 100, K = 100, T = 0.25, r = 0.05, si = 0.2, mu = 0.1, STEPS = 200;
    function run(g, n, keep) {
      // finom (200 lépéses) pálya; fedezés csak minden STEPS/n. lépésnél
      const dt = T / STEPS; let S = S0, t = 0; const c0 = greeks(S0, K, r, T, si).c;
      let D = greeks(S0, K, r, T, si).dC, B = c0 - D * S0; const every = STEPS / n; let next = every;
      const path = keep ? [[0, c0, c0]] : null;
      for (let k = 1; k <= STEPS; k++) {
        S *= Math.exp((mu - sr.value * sr.value / 2) * dt + sr.value * Math.sqrt(dt) * normal(g)); t = k * dt; B *= Math.exp(r * dt);
        if (k >= next - 1e-9 && k < STEPS) { const nd = greeks(S, K, r, T - t, si).dC; B -= (nd - D) * S; D = nd; next += every; }
        if (keep && (k % 2 === 0 || k === STEPS)) path.push([t, k === STEPS ? Math.max(S - K, 0) : greeks(S, K, r, T - t, si).c, D * S + B]);
      }
      return { err: D * S + B - Math.max(S - K, 0), path, ST: S };
    }
    function upd() {
      const one = run(rng(seed), N.value, true);
      const g = rng(4242), errs = Array.from({ length: 400 }, () => run(g, N.value, false).err);
      const m = errs.reduce((a, v) => a + v, 0) / errs.length, sd = Math.sqrt(errs.reduce((a, v) => a + (v - m) ** 2, 0) / (errs.length - 1));
      const all = one.path.flatMap(p => [p[1], p[2]]), hi = Math.max(...all) * 1.15 + 0.5;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, T], label: 'Time (years)', format: n2 },
        y: { domain: [Math.min(0, ...all) - 0.5, hi], label: 'Value', format: n1 },
        legend: [{ label: 'Value of the call (BS, σ = 20%)', color: C1 }, { label: 'Value of the hedging portfolio', color: C3 }],
        series: [{ type: 'line', data: one.path.map(p => [p[0], p[1]]), color: C1, width: 2.5, name: 'Call' }, { type: 'line', data: one.path.map(p => [p[0], p[2]]), color: C3, width: 2, dash: '5 3', name: 'Hedging portfolio' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>t = ${n3(p[0])}<br>${n2(p[1])}`,
      });
      const c0 = greeks(S0, K, r, T, si).c;
      f.out.innerHTML = `<span>On this path S_T = ${n2(one.ST)}, hedging error: <b>${n2(one.err)}</b></span><span>400 paths: mean <b>${n2(m)}</b>, standard deviation <b>${n2(sd)}</b></span><span>Premium: ${n2(c0)}</span>`;
      explain(f.calc, null, [
        ['The bank prices and sells the call at σ = 20%; from the premium, plus a loan, it buys delta shares:', String.raw`c_0 = ${F(c0, 3)}, \quad \Delta_0 = ${F(greeks(S0, K, r, T, si).dC, 4)}, \quad B_0 = c_0 - \Delta_0 S_0 = ${F(c0 - greeks(S0, K, r, T, si).dC * S0)}`],
        [`At every hedging date (now ${N.value} times, every ${n2(T * 365 / N.value)} days) it adjusts delta to the current price; it finances purchases with the loan and uses sales to reduce it. Meanwhile the loan accrues interest.`, String.raw`B \leftarrow B\,e^{r\Delta t} - (\Delta_{\text{new}} - \Delta_{\text{old}})\,S`],
        ['At expiry the hedging error is the value of the portfolio minus the payoff that the bank has to deliver:', String.raw`\text{error} = \Delta S_T + B - \max(S_T - K, 0) = ${F(one.err)}`],
        [`The statistics of 400 paths: the mean is ${Math.abs(sr.value - 0.2) < 0.005 ? 'close to zero, because the true volatility equals the one used in pricing' : (sr.value > 0.2 ? 'negative: the true volatility is higher than the one used in pricing, the writer loses' : 'positive: the true volatility is lower, the writer gains')}. The standard deviation falls with the square root of the number of hedges.`, String.raw`\bar e = ${F(m)}, \qquad s_e = ${F(sd)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Delta- és gamma-semlegesítés ----------
  function vizNeutral(root) {
    const f = frame(root, 'Hedging with shares, with options or with both', 'Default setting: deriv2, problems 4–5. c₁₁₀: value 51.901, Δ 0.935, Γ 0.003; c₁₅₀: value 0.639, Δ 0.077, Γ 0.007; S = 150.');
    let mode = 0;
    modeButtons(f, ['Delta: with shares', 'Delta: with the c₁₅₀ option', 'Delta + gamma'], i => { mode = i; upd(); });
    const n = slider(f.ctr, { label: 'Number of long c₁₁₀', min: 10, max: 1000, step: 10, value: 250, format: n0 }, upd);
    const S = 150, A = { v: 51.901, d: 0.935, g: 0.003 }, H = { v: 0.639, d: 0.077, g: 0.007 };
    function upd() {
      const D0 = n.value * A.d, G0 = n.value * A.g;
      let w = 0, h = 0;
      if (mode === 0) h = -D0; else if (mode === 1) w = -D0 / H.d; else { w = -G0 / H.g; h = -(D0 + w * H.d); }
      const D1 = D0 + w * H.d + h, G1 = G0 + w * H.g, cash = -(w * H.v + h * S);
      const mxD = Math.max(Math.abs(D0), Math.abs(w * H.d), Math.abs(h), 1), mxG = Math.max(Math.abs(G0), Math.abs(w * H.g), 0.01);
      f.plot.innerHTML = `<div class="split"><div><b>Delta</b><div class="dbars">${dbar(`${n0(n.value)} long c₁₁₀`, D0, mxD, n2(D0))}${dbar(`${n2(w)} × c₁₅₀`, w * H.d, mxD, n2(w * H.d))}${dbar(`${n2(h)} shares`, h, mxD, n2(h))}${dbar('Total', D1, mxD, n2(D1), true)}</div></div>
        <div><b>Gamma</b><div class="dbars">${dbar(`${n0(n.value)} long c₁₁₀`, G0, mxG, n3(G0))}${dbar(`${n2(w)} × c₁₅₀`, w * H.g, mxG, n3(w * H.g))}${dbar('share', 0, mxG, '0')}${dbar('Total', G1, mxG, n3(G1), true)}</div></div></div>`;
      f.out.innerHTML = `<span>${cash >= 0 ? 'Income' : 'Cost'}: HUF <b>${n2(Math.abs(cash))}</b></span><span>Delta afterwards: <b>${n2(D1)}</b></span><span>Gamma afterwards: <b>${n3(G1)}</b></span>`;
      const steps = [['The delta and gamma of the portfolio, multiplied by the number of units:', String.raw`\Delta_{\text{pos}} = ${F(n.value, 0)}\cdot 0.935 = ${F(D0)}, \qquad \Gamma_{\text{pos}} = ${F(n.value, 0)}\cdot 0.003 = ${F(G0, 3)}`]];
      if (mode === 0) steps.push(['The delta of a share is 1, so we short the same number of shares. The short sale brings income; gamma does not change.', String.raw`h = -${F(D0)}, \qquad \text{income} = ${F(D0)}\cdot 150 = ${F(-h * S)}`]);
      if (mode === 1) steps.push(['Dividing by the delta of c₁₅₀ we get how many have to be written. The premiums are income; gamma, however, becomes strongly negative, because we have written many options.', String.raw`w = -\frac{${F(D0)}}{0.077} = ${F(w)}, \quad \text{income} = ${F(-w)}\cdot 0.639 = ${F(-w * H.v)}, \quad \Gamma = ${F(G0, 3)} - ${F(-w)}\cdot 0.007 = ${F(G1)}`]);
      if (mode === 2) steps.push(
        ['Setting gamma to zero with c₁₅₀ (shares are no good for this, because their gamma is 0):', String.raw`w = -\frac{\Gamma_{\text{pos}}}{\Gamma_{150}} = -\frac{${F(G0, 3)}}{0.007} = ${F(w)}`],
        ['The c₁₅₀ calls written also reduce delta; we set the rest to zero with shares:', String.raw`\Delta = ${F(D0)} + (${F(w)})\cdot 0.077 = ${F(D0 + w * H.d)} \ \Rightarrow\ h = ${F(h)}`],
        ['The cash flow: both the premium of the options written and the price of the shares shorted are income.', String.raw`${F(-w)}\cdot 0.639 + ${F(-h)}\cdot 150 = ${F(-w * H.v)} + ${F(-h * S)} = ${F(cash)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 5. Monte Carlo ----------
  function vizMC(root) {
    const f = frame(root, 'Convergence of the Monte Carlo estimate', 'European call, S = 100, K = 100, T = 1, r = 5%, σ = 20%. The band is the 95% confidence interval.');
    let seed = 3, anti = false; const MAXN = 100000;
    let Z = null;
    function gen() { const g = rng(seed); Z = new Float64Array(MAXN); for (let i = 0; i < MAXN; i++) Z[i] = normal(g); }
    const box = document.createElement('div'); box.className = 'controls';
    const b1 = document.createElement('button'); b1.className = 'btn'; b1.textContent = 'New random numbers'; b1.addEventListener('click', () => { seed = (seed * 7919 + 29) % 100000; gen(); upd(); }); box.appendChild(b1);
    const b2 = document.createElement('button'); b2.className = 'btn'; b2.textContent = 'Antithetic variates: off'; b2.addEventListener('click', () => { anti = !anti; b2.textContent = 'Antithetic variates: ' + (anti ? 'be' : 'off'); b2.classList.toggle('on', anti); upd(); }); box.appendChild(b2);
    f.ctr.before(box);
    const lg = slider(f.ctr, { label: 'Number of paths (log)', min: 2, max: 5, step: 0.05, value: 3.5, format: v => n0(Math.round(Math.pow(10, v))) }, upd);
    const S = 100, K = 100, T = 1, r = 0.05, sg = 0.2, D = Math.exp(-r * T), bsP = greeks(S, K, r, T, sg).c;
    const pay = z => Math.max(S * Math.exp((r - sg * sg / 2) * T + sg * Math.sqrt(T) * z) - K, 0);
    gen();
    function upd() {
      const n = Math.round(Math.pow(10, lg.value));
      const cps = []; for (let k = 0; k <= 60; k++) cps.push(Math.round(Math.pow(10, 2 + k * (lg.value - 2) / 60)));
      let sum = 0, sum2 = 0, i = 0; const est = [], lo = [], hi = [];
      cps.forEach(cp => {
        for (; i < cp; i++) { const x = anti ? (pay(Z[i]) + pay(-Z[i])) / 2 : pay(Z[i]); sum += x; sum2 += x * x; }
        const m = sum / cp, sd = Math.sqrt(Math.max(sum2 / cp - m * m, 0) * cp / Math.max(cp - 1, 1)), se = sd / Math.sqrt(cp), xl = Math.log10(cp);
        est.push([xl, D * m]); lo.push([xl, D * (m - 1.96 * se)]); hi.push([xl, D * (m + 1.96 * se)]);
      });
      const last = est[est.length - 1][1], hw = hi[hi.length - 1][1] - last;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [2, Math.max(lg.value, 2.05)], label: 'Number of paths', format: v => n0(Math.round(Math.pow(10, v))), ticks: 6 },
        y: { domain: [bsP - 4, bsP + 4], label: 'Estimated call price', format: n1 },
        legend: [{ label: 'MC estimate', color: C1 }, { label: '95% interval', color: MUTED }, { label: 'Exact BS price', color: C2 }],
        series: [{ type: 'line', data: lo, color: MUTED, width: 1.5, dash: '4 3', name: 'Lower limit' }, { type: 'line', data: hi, color: MUTED, width: 1.5, dash: '4 3', name: 'Upper limit' },
          { type: 'hline', value: bsP, color: C2, dash: '6 4', width: 2 }, { type: 'line', data: est, color: C1, width: 2.5, name: 'Estimate' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>n = ${n0(Math.round(Math.pow(10, p[0])))}<br>${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>n = ${n0(n)}${anti ? ' (in pairs)' : ''}</span><span>Estimate: <b>${n3(last)}</b> ± ${n3(hw)}</span><span>BS: <b>${n3(bsP)}</b></span><span>Difference: ${n3(last - bsP)}</span>`;
      explain(f.calc, null, [
        [`${n0(Math.min(n, 3))} examples of simulated prices at expiry and the payoffs of the call (Z standard normal):`, Array.from({ length: 3 }, (_, k) => { const st = S * Math.exp((r - sg * sg / 2) * T + sg * Math.sqrt(T) * Z[k]); return String.raw`Z = ${F(Z[k], 3)} \to S_T = ${F(st)} \to ${F(Math.max(st - K, 0))}`; }).join(String.raw` \\ `).replace(/^/, String.raw`\begin{gathered}`) + String.raw`\end{gathered}`],
        [`The average of the ${n0(n)} payoffs, discounted${anti ? '. With antithetic variates we also compute −Z for every Z, and take the average of the two as one sample element' : ''}:`, String.raw`\hat c = e^{-${F(r, 2)}}\cdot\frac{1}{${F(n, 0)}}\sum \max(S_T - K, 0) = ${F(last, 3)}`],
        ['The standard error from the standard deviation of the sample; the 95% interval is 1.96 times this in both directions:', String.raw`\hat c \pm 1.96\,\frac{s}{\sqrt{n}} = ${F(last, 3)} \pm ${F(hw, 3)}`],
        ['Four times as many paths halve the width of the interval. Antithetic variates give a narrower interval with the same number of paths.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Véges differencia ----------
  function vizFD(root) {
    const f = frame(root, 'Explicit finite differences for the BS equation', 'European call, K = 100, T = 1, r = 5%, σ = 20%, the grid is between S = 0 and S = 300. Dashed: exact BS price.');
    const M = slider(f.ctr, { label: 'Price points M', min: 10, max: 150, step: 5, value: 60, format: n0 }, upd);
    const Nt = slider(f.ctr, { label: 'Time steps N', min: 10, max: 1500, step: 10, value: 400, format: n0 }, upd);
    const K = 100, T = 1, r = 0.05, sg = 0.2, Smax = 300;
    function upd() {
      const m = M.value, n = Nt.value, dS = Smax / m, dt = T / n;
      let V = Array.from({ length: m + 1 }, (_, i) => Math.max(i * dS - K, 0));
      for (let k = n - 1; k >= 0; k--) {
        const tau = T - k * dt, W = new Array(m + 1);
        W[0] = 0; W[m] = Smax - K * Math.exp(-r * tau);
        for (let i = 1; i < m; i++) { const a = 0.5 * dt * (sg * sg * i * i - r * i), b = 1 - dt * (sg * sg * i * i + r), c = 0.5 * dt * (sg * sg * i * i + r * i); W[i] = a * V[i - 1] + b * V[i] + c * V[i + 1]; }
        V = W; if (!isFinite(V[m >> 1]) || Math.abs(V[m >> 1]) > 1e12) break;
      }
      const ratio = sg * sg * m * m * dt, pts = V.map((v, i) => [i * dS, v]).filter(p => p[0] <= 200), exact = Array.from({ length: 101 }, (_, i) => [i * 2, i === 0 ? 0 : greeks(i * 2, K, r, T, sg).c]);
      let maxErr = 0; pts.forEach(p => { if (p[0] > 0) maxErr = Math.max(maxErr, Math.abs(p[1] - greeks(p[0], K, r, T, sg).c)); });
      const i100 = Math.round(100 / dS), v100 = V[i100], stable = ratio < 1 && isFinite(maxErr) && maxErr < 5;
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, 200], label: 'Share price S', format: n0 },
        y: { domain: [-10, 110], label: 'Value of the call', format: n0 }, autoFit: false,
        legend: [{ label: 'Finite differences', color: C1, point: true }, { label: 'Exact BS', color: C2 }],
        series: [{ type: 'line', data: exact, color: C2, width: 2, dash: '6 4', name: 'BS' }, { type: 'line', data: pts.map(p => [p[0], Math.max(-1e6, Math.min(1e6, p[1]))]), color: C1, width: 1.5, name: 'Finite differences' },
          { type: 'points', data: pts.filter(p => p[1] > -10 && p[1] < 110), color: C1, r: 3, ring: false, name: 'Grid point' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>ΔS = ${n2(dS)}, Δt = ${n4(dt)}</span><span>Stability: σ²M²Δt = <b>${n2(ratio)}</b> ${ratio < 1 ? '&lt; 1 ✓' : '≥ 1 ✗'}</span><span>${stable ? `Price at S = 100: <b>${n3(v100)}</b> (BS: ${n3(greeks(100, K, r, T, sg).c)})` : '<b>Unstable: the solution has blown up</b>'}</span>`;
      const i = Math.max(1, Math.round(100 / dS)), a = 0.5 * dt * (sg * sg * i * i - r * i), b = 1 - dt * (sg * sg * i * i + r), c = 0.5 * dt * (sg * sg * i * i + r * i);
      explain(f.calc, null, [
        ['The grid: we divide the price axis and the time axis into equal steps.', String.raw`\Delta S = \frac{${Smax}}{${m}} = ${F(dS)}, \qquad \Delta t = \frac{1}{${n}} = ${F(dt, 5)}`],
        ['We start from the payoff at expiry; boundary conditions: at S = 0 the call is 0, at the top of the grid it is the value of the forward.', String.raw`V_i^{\,N} = \max(i\Delta S - K, 0), \qquad V_0 = 0, \qquad V_M = S_{\max} - Ke^{-r\tau}`],
        [`One step backwards at the point S = ${n0(i * dS)} (i = ${i}). The coefficients add up to 1 − rΔt: a discounted weighted average, as on the tree.`, String.raw`a = ${F(a, 4)}, \quad b = ${F(b, 4)}, \quad c = ${F(c, 4)}, \qquad a + b + c = ${F(a + b + c, 5)}`],
        [b < 0 ? 'Here b is negative! If the middle weight is negative, the scheme no longer averages, and errors are magnified in every step: this is the cause of the instability. Increase the number of time steps.' : 'All three weights are non-negative, so the scheme is stable: errors do not grow. The weight b is smallest at the largest i; stability is decided there.', String.raw`b_{\max i} = 1 - \Delta t(\sigma^2 M^2 + r) = ${F(1 - dt * (sg * sg * m * m + r), 4)}`],
        [stable ? 'The result at S = 100 and the largest deviation from the exact BS price at the grid points. The error falls as the grid is refined.' : 'The solution has blown up. In practice violating the stability condition gives meaningless prices.', stable ? String.raw`V(100) \approx ${F(v100, 3)}, \qquad \max|V - c_{BS}| = ${F(maxErr, 4)}` : null],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/gorogok'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        Delta: ['Delta (Δ)', 'The sensitivity of the option value to the share price, ∂V/∂S. Call: N(d₁), put: N(d₁) − 1.'],
        Gamma: ['Gamma (Γ)', 'The change of delta with the price, ∂²V/∂S². Positive for a long option.'],
        Theta: ['Theta (Θ)', 'The change in value with the passage of time, per year. Per day: /365.'],
        vega: ['Vega (𝒱)', 'Sensitivity to volatility, ∂V/∂σ. For 1 percentage point: vega/100.'],
        rho: ['Rho (ρ)', 'Sensitivity to the interest rate, ∂V/∂r.'],
        phi: ['φ (density function)', 'The standard normal density function: φ(x) = e^(−x²/2)/√(2π).'],
        sigma: ['Volatility (σ)', 'The annual standard deviation of the log return.'],
        N: ['N(·)', 'The standard normal distribution function.'],
        d1: ['d₁', '[ln(S/K) + (r + σ²/2)T] / (σ√T).'], d2: ['d₂', 'd₁ − σ√T.'],
        S: ['Share price (S)', 'Today\'s price of the underlying.'], K: ['Strike (K)', 'The strike price of the option.'],
        V: ['V', 'The value of the option or portfolio.'], ST: ['S_T', 'Simulated price at expiry.'], Z: ['Z', 'A standard normal random number.'],
        chat: ['ĉ', 'The Monte Carlo estimate: the discounted average of the simulated payoffs.'],
      },
      symbols: [
        [String.raw`\\Delta(?!\s?[tSV])`, 'Delta'], [String.raw`\\Gamma`, 'Gamma'], [String.raw`\\Theta`, 'Theta'], [String.raw`\\mathcal\{V\}`, 'vega'], [String.raw`\\rho`, 'rho'],
        [String.raw`\\varphi`, 'phi'], [String.raw`\\sigma`, 'sigma'], [String.raw`(?<![A-Za-z\\{])N(?=\()`, 'N'], [String.raw`d_\{?1\}?`, 'd1'], [String.raw`d_\{?2\}?`, 'd2'],
        [String.raw`S_T`, 'ST'], [String.raw`\\hat c`, 'chat'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])S(?![A-Za-z_^])`, 'S'],
        [String.raw`(?<![A-Za-z\\{])Z(?![A-Za-z_])`, 'Z'],
      ],
      terms: [
        ['delta-neutral', 'Delta-neutral', 'The delta of the portfolio is zero: its value does not change for a small price change.'],
        ['gamma-neutral', 'Gamma-neutral', 'The gamma of the portfolio is zero too; an option is needed for this.'],
        ['Monte Carlo', 'Monte Carlo method', 'Pricing with the average payoff of many simulated paths.'],
        ['finite difference', 'Finite differences', 'Approximating the derivatives of the differential equation by differences between grid points.'],
        ['confidence interval', 'Confidence interval', 'A band constructed so that it contains the true value in 95% of repeated samples: estimate ± 1.96 · standard error.'],
        ['antithetic variates', 'Antithetic variates', 'A variance reduction method: alongside every Z we also simulate −Z.'],
        ['hedging error', 'Hedging error', 'The value of the hedging portfolio at expiry minus the payoff.'],
        ['Crank–Nicolson', 'Crank–Nicolson scheme', 'The average of the explicit and the implicit scheme; unconditionally stable and more accurate.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizGreeks(c.querySelector('#viz-greeks')); vizTaylor(c.querySelector('#viz-taylor')); vizHedge(c.querySelector('#viz-hedge'));
      vizNeutral(c.querySelector('#viz-neutral')); vizMC(c.querySelector('#viz-mc')); vizFD(c.querySelector('#viz-fd'));
      wireJumps(c);
    },
  };
})();
