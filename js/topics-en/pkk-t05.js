/* English version of js/topics/pkk-t05.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, normInv, rng, normal } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const ft = v => (v < 0 ? '−' : '') + n0(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const FT = v => (v < 0 ? '-' : '') + F(Math.round(Math.abs(v)), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function dbar(label, v, mx, txt, bold) {
    const w = Math.min(50, Math.abs(v) / (mx || 1) * 50);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${v < 0 ? 'neg' : ''}" style="${v < 0 ? 'right:50%' : 'left:50%'};width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }
  function histo(xs, lo, hi, bins) {
    const w = (hi - lo) / bins, c = new Array(bins).fill(0);
    xs.forEach(x => { const k = Math.floor((x - lo) / w); if (k >= 0 && k < bins) c[k]++; });
    const pts = []; c.forEach((n, k) => { const h = n / (xs.length * w); pts.push([lo + k * w, h], [lo + (k + 1) * w, h]); });
    return { pts: [[lo, 0]].concat(pts, [[hi, 0]]), max: Math.max(...c) / (xs.length * w) };
  }
  const quant = (s, p) => s[Math.max(0, Math.min(s.length - 1, Math.floor(p * s.length)))];

  // Black–Scholes–Merton, osztalék nélkül
  function bs(S, K, r, T, s) {
    if (T <= 1e-9) { const c = Math.max(S - K, 0), p = Math.max(K - S, 0); return { c, p, d1: S > K ? 9 : -9, d2: S > K ? 9 : -9, dc: S > K ? 1 : 0, dp: S > K ? 0 : -1, g: 0, v: 0 }; }
    const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r + s * s / 2) * T) / sq, d2 = d1 - sq, DK = K * Math.exp(-r * T);
    return { c: S * normCdf(d1) - DK * normCdf(d2), p: DK * normCdf(-d2) - S * normCdf(-d1), d1, d2, dc: normCdf(d1), dp: normCdf(d1) - 1,
      g: normPdf(d1) / (S * sq), v: S * normPdf(d1) * Math.sqrt(T), thc: -S * normPdf(d1) * s / (2 * Math.sqrt(T)) - r * DK * normCdf(d2) };
  }
  // pozíciók: [hívás db, eladási db, részvény db]; a delta-fedezett short call részvényszámát a mai delta adja
  const POS = [
    { name: 'Long call', w: () => [1, 0, 0] }, { name: 'Short call', w: () => [-1, 0, 0] }, { name: 'Long put', w: () => [0, 1, 0] },
    { name: 'Short straddle (Barings)', w: () => [-1, -1, 0] }, { name: 'Delta-hedged short call', w: b => [-1, 0, b.dc] }, { name: 'Long share (linear)', w: () => [0, 0, 1] },
  ];
  const ZS = (() => { const g = rng(11), a = []; for (let i = 0; i < 20000; i++) a.push(normal(g)); return a; })();

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    fwd: { type: 'cf', n: 1, w: 720, rowH: 110, left: 190, right: 120, rows: [
      { name: 'Long forward', sub: 'strike K, maturity T', flows: [{ t: 1, v: 40, text: '+S_T − K', color: 'c4' }] },
      { name: '= Long share', sub: 'underlying', flows: [{ t: 0, v: -100, text: '−S' }, { t: 1, v: 110, text: '+S_T' }] },
      { name: '+ Short bond', sub: 'loan with face value K', flows: [{ t: 0, v: 95, text: '+PV(K)' }, { t: 1, v: -100, text: '−K' }] }],
      ticks: ['today', 'T (maturity)'], caption: 'The value of the forward is f = S − PV(K): this is what the promise “I receive a share and pay K” is worth today. Its risk factors are the share price and the interest rate of maturity T. For an FX forward f = S·Q − P·K, where Q is the price of the foreign-currency bond and P that of the forint bond: long underlying + long foreign-currency bond + short forint bond (Lecture 3).' },
    repl: { w: 820, h: 210, aria: 'Mapping an option to delta shares and a loan',
      nodes: { O: party(130, 95, 'Long call option', 'c = N(d₁)·S − N(d₂)·PV(K)', 'me', 230), S: party(470, 55, 'Δ = N(d₁) shares', 'long underlying', 'mkt', 210), B: party(470, 160, 'Loan', 'N(d₂)·PV(K), short bond', 'bank', 210),
        R: party(730, 105, 'Risk factors', 'S, r (and σ, t)', 'ccp', 150) },
      edges: [{ from: 'O', to: 'S', label: '≈ for a small price change', color: 'c1' }, { from: 'O', to: 'B', label: '+', color: 'c2' }, { from: 'S', to: 'R', label: 'S', color: 'c3' }, { from: 'B', to: 'R', label: 'r', color: 'c3' }],
      caption: 'Delta-based mapping replaces the option with the replicating portfolio: N(d₁) shares and a loan. This is accurate only for a small price change, because delta itself changes too (gamma); for a large move the position has to be repriced.' },
    barings: { w: 900, h: 280, aria: 'The participants in the Barings collapse',
      nodes: { L: party(450, 70, 'Nick Leeson', 'BSS Singapore: front and back office', 'me', 240), S: party(130, 70, 'SIMEX', 'Nikkei 225 futures, options', 'mkt', 180), O: party(770, 70, 'OSE (Osaka)', 'Nikkei 225 futures', 'mkt', 170),
        H: party(450, 215, 'Account 88888', 'hidden losses', '', 200), B: party(800, 215, 'Barings London', 'finances the margin', 'bank', 180) },
      edges: [{ from: 'L', to: 'S', label: 'long futures + short straddle', color: 'c2' }, { from: 'L', to: 'O', label: 'long futures', color: 'c2' },
        { from: 'L', to: 'H', label: 'hiding losses', color: 'muted', dash: '6 4' }, { from: 'B', to: 'L', label: 'money for the margin', color: 'c4', dash: '6 4' }],
      caption: 'According to the rules he was allowed only intraday arbitrage and no options. In reality he held an open long position in Nikkei futures, and obtained the money for the margin from short straddles (option premiums). The delta of the short straddle is close to 0 at the start, so delta-based VaR showed almost zero.' },
    trade: { w: 880, h: 260, aria: 'Trading and settlement of an exchange-traded option',
      nodes: { U: party(90, 70, 'Client', 'buys an option', 'me', 120), B: party(320, 70, 'Investment firm', 'broker, clearing member', 'bank', 200), X: party(600, 70, 'Exchange', 'order book', 'mkt', 140),
        C: party(450, 215, 'Central counterparty', 'KELER KSZF', 'ccp', 200), E: party(810, 70, 'Seller', 'writer', '', 110) },
      edges: [{ from: 'U', to: 'B', label: 'order', color: 'c1' }, { from: 'B', to: 'X', label: 'order', color: 'c1' }, { from: 'E', to: 'X', label: 'order', color: 'c2' },
        { from: 'X', to: 'C', label: 'matching, novation', color: 'c3', at: 0.45 }, { from: 'B', to: 'C', label: 'margin', color: 'c4', dash: '6 4', at: 0.5 }, { from: 'E', to: 'C', label: 'margin (VaR-based)', color: 'c4', dash: '6 4', at: 0.35 }],
      caption: 'In the matched deal the central counterparty takes the place of the other party for both sides (novation), so neither side has to trust the solvency of the other. In exchange the CCP collects margin, the size of which comes from a risk (VaR-like) calculation.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 5</p>
  <h1>Value at risk of options</h1>
  <p class="hero-lead">The value of a share or a bond depends almost linearly on its risk factor, but that of an option does not: the option price is curved, its delta moves, and its P/L distribution is skewed. This topic shows with what models derivatives are priced, to what risk factors they can be mapped, and how their VaR can be calculated with full revaluation, with the Greeks (delta, delta–gamma), with the Cornish–Fisher correction and with Monte Carlo simulation. Finally: what is the probability that the option is exercised?</p>
  <div class="hero-formula">$$\Delta P \approx \htmlClass{c-beta}{\Delta\cdot\Delta S} + \htmlClass{c-prem}{\tfrac12\,\Gamma\,(\Delta S)^2} + \nu\,\Delta\sigma + \rho\,\Delta r + \Theta\,\Delta t$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>linear part: delta-normal VaR</span><span><i class="c-prem-bg"></i>curvature: this is why the distribution is skewed</span></div>
  </div>
  <ol class="story">
    <li><a href="#t5-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 L50 56 L112 10" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="5 4"/><path d="M8 54 C 40 50, 60 40, 112 12" stroke="var(--hero-accent)" stroke-width="3" fill="none"/></svg><b>1. Pricing</b><span>BSM, binomial, MC</span></a></li>
    <li><a href="#t5-faktorok"><svg viewBox="0 0 120 64" aria-hidden="true"><text x="10" y="42" font-size="30" fill="currentColor">Δ Γ</text><text x="70" y="42" font-size="30" fill="var(--hero-accent)">ν Θ</text></svg><b>2. Factors</b><span>The Greeks</span></a></li>
    <li><a href="#t5-var"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 34 10, 52 10 C 70 10, 90 50, 112 58" stroke="currentColor" stroke-width="2" fill="none"/><rect x="8" y="40" width="22" height="18" fill="var(--hero-accent)"/></svg><b>3. VaR</b><span>Skewed distribution</span></a></li>
    <li><a href="#t5-lehivas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 40 12, 60 12 C 80 12, 90 58, 112 58" stroke="currentColor" stroke-width="2" fill="none"/><path d="M70 18 C 80 30, 90 58, 112 58 L70 58 Z" fill="var(--hero-accent)"/></svg><b>4. Exercise</b><span>N(d₂)</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t5-hatter">Theory</a><a href="#t5-arazas">Pricing models</a><a href="#t5-faktorok">Risk factors</a><a href="#t5-linearis">Linear derivatives</a> <a href="#t5-var">VaR of options</a><a href="#t5-cf">Cornish–Fisher</a><a href="#t5-barings">Barings</a><a href="#t5-lehivas">Probability of exercise</a> <a href="#t5-felhasznalas">Uses of VaR</a><a href="#t5-hibak">Mistakes</a><a href="#t5-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t5-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Derivative</b><i>value depends on another product</i><p>A transaction whose value depends on the price of another product (the underlying): forwards and futures, swaps, options. We calculate its value from the price of the underlying, the interest rate and other market factors, so these are its risk factors.</p></div>
  <div><b>Linear and nonlinear products</b><i>constant or changing sensitivity</i><p>A product is linear if the change in its value is a constant multiple of the price change of the underlying (shares, forwards, futures). It is nonlinear if this multiplier itself changes (options). For a linear product a “hedge and forget” strategy works; for a nonlinear one the hedge has to be adjusted continuously.</p></div>
  <div><b>Call and put options</b><i>right to buy, right to sell</i><p>A call gives the right (not the obligation) to buy the underlying at the strike $K$, a put to sell it. The buyer pays a premium. A European option can be exercised only at expiry, an American one at any time.</p></div>
  <div><b>Long and short</b><i>direction of the position</i><p>Long: we bought (own) the option, and our loss is at most the premium. Short: we wrote (sold) it and received the premium; in exchange our loss can be unlimited for a call. From the point of view of risk management the short option is the dangerous one.</p></div>
  <div><b>Black–Scholes–Merton model</b><i>BSM</i><p>The price formula of a European option if the underlying follows geometric Brownian motion (Topic 1), volatility and the interest rate are constant, and trading is continuous: $c = N(d_1)S - N(d_2)PV(K)$.</p></div>
  <div><b>The Greeks</b><i>sensitivities of the option</i><p>The sensitivities of the option price: delta ($\Delta = \partial c/\partial S$), gamma ($\Gamma = \partial^2 c/\partial S^2$), vega ($\nu = \partial c/\partial\sigma$), theta ($\Theta = \partial c/\partial t$), rho ($\rho = \partial c/\partial r$). These are the “mapping coefficients” to the risk factors.</p></div>
  <div><b>Full revaluation</b><i>exact repricing</i><p>In calculating VaR we reprice the option with the pricing model in every scenario (simulated or historical). Accurate but slow: many options × many scenarios mean many pricings.</p></div>
  <div><b>Delta-normal and delta–gamma</b><i>local valuation</i><p>A local approximation: we calculate the price change with the first (delta) or the first two (delta–gamma) terms of the Taylor series. Fast, but accurate only for a small price change and for “tame” positions.</p></div>
  <div><b>Skewness and kurtosis</b><i>asymmetry and tail thickness</i><p>The third and fourth standardised moments of the distribution. For the normal distribution skewness is 0 and kurtosis 3. With negative skewness the left (loss) tail is longer: this is typical of short options.</p></div>
  <div><b>Cornish–Fisher expansion</b><i>quantile from moments</i><p>A statistical approximation that estimates the quantile of a distribution from its moments (mean, standard deviation, skewness, kurtosis); it corrects the normal quantile with skewness and kurtosis.</p></div>
  <div><b>Risk-neutral probability</b><i>risk-neutral measure, Q</i><p>The “artificial” probability under which the expected return of every asset is the risk-free rate. This is what we use for pricing; it differs from the real-world ($P$) probability by the risk premium.</p></div>
  <div><b>Margin</b><i>collateral of the position</i><p>For exchange-traded derivatives, the collateral placed with the central counterparty when the position is opened (initial margin), which is topped up according to the daily price changes (variation margin). Its size comes from a VaR-like calculation.</p></div>
</div>

<h3>A little history</h3>
<p><b>Fischer Black and Myron Scholes</b> published the option pricing formula in 1973, and in the same year <b>Robert Merton</b> gave the continuous-time theory behind it (Scholes and Merton received the Nobel prize in 1997; Black had died by then). The formula spread immediately, and the Chicago options exchange (CBOE) opened in the same year.</p>
<p>On the risk management side the turning point was the mid-1990s: the collapse of <b>Barings</b> bank in 1995 (Nick Leeson's hidden Nikkei positions and short options) and the losses of Orange County and Metallgesellschaft showed that the risk of derivatives has to be measured with a single, comparable number. <b>Sir Dennis Weatherstone</b>, the chairman of J.P. Morgan, asked for a single page at 4:15 p.m. every day (the “4:15 report”) on how much the bank could lose the next day; <b>RiskMetrics</b> grew out of this in 1994. For nonlinear positions the delta–gamma approximation and the Cornish–Fisher correction (the expansion is a statistical result of 1937) came into use in the second half of the 1990s, and the large banks gradually moved to Monte Carlo and historical simulation with full revaluation.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>An option is not linear</strong><p>A normally distributed price change becomes a skewed distribution for the P/L of the option. For a long option the left tail is shorter (delta-normal VaR is too high), for a short option it is longer (delta-normal VaR is too low, which is dangerous).</p></div>
  <div class="tile t2"><strong>Delta can be zero, but the risk is not</strong><p>The delta of a short straddle or a delta-hedged position is zero, so delta-normal VaR is zero. The source of the loss is gamma: a large move in either direction causes a loss. The Barings case shows this.</p></div>
  <div class="tile t3"><strong>Accuracy or speed</strong><p>Full revaluation is accurate but slow; the approximation with the Greeks is fast but biased. Practice strikes a balance between the two: Monte Carlo with the delta–gamma approximation (partial simulation), or full repricing only for the critical positions.</p></div>
</div>

<details class="derive"><summary>Derivation: the moments of the delta–gamma approximation and the probability of exercise</summary>
<p><b>Taylor series.</b> The value of an option position depends on the price of the underlying ($S$), volatility ($\sigma$), the interest rate ($r$) and time ($t$). For small changes (Hull's equation 8.1):</p>
$$\Delta P = \frac{\partial P}{\partial S}\Delta S + \frac{\partial P}{\partial t}\Delta t + \frac12\frac{\partial^2 P}{\partial S^2}(\Delta S)^2 + \frac{\partial P}{\partial\sigma}\Delta\sigma + \frac{\partial P}{\partial r}\Delta r + \dots$$
<p><b>Delta–gamma moments.</b> Write the price change in percentage form: $\Delta S = S\,x$, where $x \sim N(0, \sigma_h^2)$ over the horizon ($\sigma_h = \sigma\sqrt{h}$). Let $\delta = S\Delta$ and $\gamma = S^2\Gamma$. Then $\Delta P \approx \delta x + \tfrac12\gamma x^2$, and because $E(x^2) = \sigma_h^2$, $E(x^3) = 0$, $E(x^4) = 3\sigma_h^4$ (Isserlis's theorem):</p>
$$E(\Delta P) = \tfrac12\gamma\sigma_h^2, \qquad E(\Delta P^2) = \delta^2\sigma_h^2 + \tfrac34\gamma^2\sigma_h^4, \qquad E(\Delta P^3) = 4.5\,\delta^2\gamma\,\sigma_h^4 + 1.875\,\gamma^3\sigma_h^6$$
<p>The variance is $E(\Delta P^2) - E(\Delta P)^2 = \delta^2\sigma_h^2 + \tfrac12\gamma^2\sigma_h^4$. This is the formula of the lecture: $\text{VaR} = z\sqrt{\Delta^2 S^2\sigma^2 + \tfrac12\Gamma^2 S^4\sigma^4}$. Skewness comes from the third central moment: $\xi = \big(E\Delta P^3 - 3\mu E\Delta P^2 + 2\mu^3\big)/\sigma_P^3$.</p>
<p><b>Probability of exercise.</b> According to GBM $\ln S_T \sim N\big(\ln S + (\mu - \sigma^2/2)T,\ \sigma^2 T\big)$. A call is exercised if $S_T > K$:</p>
$$P(S_T > K) = P\Big(Z > \frac{\ln(K/S) - (\mu - \sigma^2/2)T}{\sigma\sqrt T}\Big) = N\Big(\frac{\ln(S/K) + (\mu - \sigma^2/2)T}{\sigma\sqrt T}\Big)$$
<p>In the risk-neutral world $\mu = r$, and the expression in brackets is exactly $d_2$: $Q(S_T > K) = N(d_2)$. The second term of the BSM formula, $N(d_2)PV(K)$, is therefore the expected present value of the strike to be paid on exercise.</p>
</details>

<h3>The assumptions of the methods, and why they are needed</h3>
<div class="assume">
<p><b>1. The pricing model is right (for BSM: GBM, constant volatility and interest rate).</b> Full revaluation is only as accurate as the pricing model. If in reality there is a volatility smile (puts deep out of the money are dearer), BSM misprices the scenarios of large falls, exactly where VaR would need them.</p>
<p><b>2. In the delta-based method the price change is small.</b> The first term of the Taylor series approximates well only for a small $\Delta S$. Over a longer horizon (10 days), for an at-the-money option close to expiry, the effect of gamma is no longer negligible.</p>
<p><b>3. The risk factors are (approximately) normal.</b> The delta-normal and the delta–gamma methods use this. In the Monte Carlo method it can be relaxed (for example with a t-distribution or a copula), so it is more flexible.</p>
<p><b>4. Volatility and the interest rate are constant over the horizon (or we treat them as separate factors).</b> Vega is often the largest risk of an options book: if volatility jumps in a crisis, the value of short options (the liability) grows regardless of the movement of the underlying. Vega risk therefore has to be measured with a separate scenario (Hull's Table 15.5) or as a separate risk factor.</p>
<p><b>5. The position does not change over the horizon.</b> In reality a delta-hedged book is adjusted daily, but VaR refers to a frozen portfolio. Over a 10-day horizon the VaR of a hedged position may therefore overestimate, and that of an unhedged one may misstate, the actual risk.</p>
</div>
</section>

<section class="sec" id="t5-arazas">
<h2><span class="num">1</span>Models of derivative pricing</h2>
<p>To calculate VaR with full revaluation we have to price in every scenario, and for the Greeks we have to differentiate. The risk manager therefore has to know what model is behind the price of the derivative. The chapters on <a href="#/bnp/bsm">BSM</a>, the <a href="#/bnp/crr">binomial tree</a> and the <a href="#/bnp/gorogok">Greeks</a> present these in detail; here is a summary from the point of view of risk management:</p>
<table class="t"><tr><th>Model</th><th>How does it calculate?</th><th>What is it good for?</th><th>Risk management aspect</th></tr>
<tr><td><b>Black–Scholes–Merton</b></td><td>Closed formula: $c = N(d_1)S - N(d_2)PV(K)$</td><td>European options, FX options (Garman–Kohlhagen), options on futures (Black-76)</td><td>Fast: even a million scenarios can be repriced; the Greeks are closed formulas too.</td></tr>
<tr><td><b>Binomial tree (CRR)</b></td><td>The price moves up or down step by step; backward induction</td><td>American options (early exercise), simple exotics</td><td>Slower, but still manageable; the Greeks can be approximated from the tree.</td></tr>
<tr><td><b>Monte Carlo pricing</b></td><td>Many risk-neutral paths, the discounted average of the payoffs</td><td>Path-dependent and multi-asset exotic options</td><td>Very slow: VaR would need a “simulation within the simulation”, so approximations (Greeks, regression) are used.</td></tr>
<tr><td><b>Finite differences</b></td><td>Numerical solution of the BS partial differential equation on a grid</td><td>American and barrier options</td><td>One run gives the price for many initial prices: convenient for scenarios.</td></tr>
<tr><td><b>Stochastic and local volatility</b> (Heston, Dupire)</td><td>Volatility is itself random or a function of the price</td><td>Reproducing the volatility smile</td><td>More accurate tail scenarios; more risk factors (the volatility surface).</td></tr>
<tr><td><b>Jump models</b> (Merton, 1976)</td><td>Sudden price jumps are added to GBM</td><td>Shares near default, crisis markets</td><td>The model includes fat tails from the start.</td></tr>
</table>
</section>

<section class="sec" id="t5-faktorok">
<h2><span class="num">2</span>The risk factors that affect derivatives</h2>
<p>The figure of the lecture: the arbitrage-free price of a long call is $c = N(d_1)S - N(d_2)PV(X)$. What should the price change be mapped to? There are two ways: (1) <b>full valuation</b> with all inputs of the model ($S$, $r$, $\sigma$, $T$), with Monte Carlo simulation, or (2) on the basis of the <b>Greeks</b> ($S$, $S^2$, $r$, $\sigma$, $T$), with the delta-normal method.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Delta: the price of the underlying</span>$$\Delta_c = N(d_1), \quad \Delta_p = N(d_1) - 1$$<p>The most important factor. For a long call it is between 0 and 1, for a long put between −1 and 0.</p></div>
  <div class="fcard"><span class="flabel">Gamma: the change in delta</span>$$\Gamma = \frac{N'(d_1)}{S\sigma\sqrt T}$$<p>The same for calls and puts. It is largest for at-the-money options close to expiry. Positive for a long option, negative for a short one.</p></div>
  <div class="fcard"><span class="flabel">Vega: volatility</span>$$\nu = S\,N'(d_1)\sqrt T$$<p>The effect of a change of 1 unit in implied volatility. In a crisis volatility jumps: this is where a short options book loses.</p></div>
  <div class="fcard"><span class="flabel">Rho: the interest rate</span>$$\rho_c = K\,T\,e^{-rT}N(d_2)$$<p>Usually small for share options. In internal models it is measured, even where a simplified standardised rule disregards it.</p></div>
  <div class="fcard"><span class="flabel">Theta: the passage of time</span>$$\Theta_c = -\frac{S N'(d_1)\sigma}{2\sqrt T} - rK e^{-rT}N(d_2)$$<p>Not a random factor, but it certainly acts over the horizon: a long option usually loses value day by day.</p></div>
  <div class="fcard"><span class="flabel">The full approximation</span>$$dP = \Delta\,dS + \tfrac12\Gamma\,dS^2 + \nu\,d\sigma + \rho\,dr + \Theta\,dt$$<p>The formula of the lecture. In a portfolio every Greek adds up (weighted by the number of positions).</p></div>
</div>
<div class="deal" data-deal="repl"></div>
<p>Hull's gold portfolio (Table 8.1) shows well what the delta of a portfolio means: spot gold, forwards, futures, swaps, options and exotic products, with a total value of 317,000 dollars. If a rise of 0.1 dollars in the price of an ounce of gold reduces the value of the portfolio by 100 dollars, the delta of the portfolio is $-100/0.1 = -1000$. Buying 1,000 ounces of gold makes the portfolio <b>delta-neutral</b>: its value does not change for a small price change. But delta moves (gamma), so the hedge has to be adjusted again and again (Hull's Tables 8.2–8.3: the hedge adjusted weekly starts from 52,200 shares and ends at 100,000 or 0 shares at expiry).</p>
</section>

<section class="sec" id="t5-linearis">
<h2><span class="num">3</span>Mapping linear derivatives</h2>
<p>The value of forwards and swaps is linear in the prices of simple instruments, so they can be broken down into a sum of simple positions (Lecture 3). At maturity the buyer of a forward receives a share worth $S_T$ and pays $K$, which is the same as buying the share today and taking out a loan with a face value of $K$:</p>
<div class="deal" data-deal="fwd"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Share forward</span>$$f = S - P\cdot K$$<p>$P$: the price of a zero-coupon bond with maturity $T$ and unit face value. Risk factors: $S$ and the interest rate of maturity $T$.</p></div>
  <div class="fcard"><span class="flabel">FX forward</span>$$f = S\cdot Q - P\cdot K$$<p>$Q$: the price of the foreign-currency bond in foreign currency. Long underlying (currency) in the form of a long foreign-currency bond + short forint bond.</p></div>
  <div class="fcard"><span class="flabel">Linear model for options (Hull)</span>$$\Delta P \approx \sum_i S_i\,\Delta_i\,x_i$$<p>$x_i$ is the percentage change of the $i$-th underlying, $\Delta_i$ is the delta of the portfolio with respect to it. In this way the options book can be handled with the matrix formula of Topic 3.</p></div>
</div>
<p>Hull's example: a portfolio of Microsoft and AT&T options, the share prices are 120 and 30 dollars, and the deltas of the portfolio are 1,000 and 20,000. In the linear approximation $\Delta P = 120\cdot 1{,}000\,x_1 + 30\cdot 20{,}000\,x_2 = 120{,}000\,x_1 + 600{,}000\,x_2$: the portfolio can be treated as if we held 120,000 dollars of Microsoft and 600,000 dollars of AT&T shares.</p>
</section>

<section class="sec" id="t5-var">
<h2><span class="num">4</span>VaR of options: comparing the methods</h2>
<p>According to Hull's Figures 15.11–15.12, a normally distributed price change is transformed into a right-skewed distribution for the value of a long call and a left-skewed one for that of a short call. VaR depends on the left tail, so:</p>
<div class="tiles">
  <div class="tile t1"><strong>Positive gamma (long option)</strong><p>The left tail is shorter than that of the normal. Delta-normal VaR is too high: prudent but wasteful (it ties up unnecessarily much capital).</p></div>
  <div class="tile t2"><strong>Negative gamma (short option)</strong><p>The left tail is longer. Delta-normal VaR is too low: it underestimates the risk. This is the dangerous direction.</p></div>
  <div class="tile t3"><strong>Zero delta, large gamma</strong><p>Short straddle, delta-hedged book: delta-normal VaR is zero, the true risk is substantial.</p></div>
</div>
<p>The steps of Monte Carlo simulation (Hull, Lecture 4): (1) we value the portfolio today; (2) we draw a sample from the (multivariate) distribution of the risk factors; (3) from this we calculate the values of the market variables at the end of the horizon; (4) we revalue the portfolio; (5) repeating this many times builds up the distribution of $\Delta P$, and VaR is the corresponding quantile. Out of 1,000 runs, the 1% quantile is the 10th worst case. In the chart below we calculate with 20,000 runs and compare five methods:</p>
<div class="viz" id="viz-optvar"></div>
<details class="derive"><summary>Why does full revaluation also need theta?</summary>
<p>At the end of the horizon the time remaining until the expiry of the option is $h$ days shorter. Full revaluation takes this into account automatically (we price the option with a remaining time of $T - h$), but the delta and delta–gamma approximations do not (we left out the theta term). For a long option this makes the approximations a little more optimistic, for a short one more pessimistic. Over a 1-day horizon the effect is small, over 10 days, for an option close to expiry, it is considerable.</p>
</details>
</section>

<section class="sec" id="t5-cf">
<h2><span class="num">5</span>Correcting for skewness: the Cornish–Fisher expansion</h2>
<p>If the P/L distribution is not normal, but we know its first moments (they can be calculated from the delta–gamma approximation with Isserlis's theorem), the $q$-quantile can be approximated:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">With skewness</span>$$w_q = z_q + \tfrac16\big(z_q^2 - 1\big)\,\xi_P$$</div>
  <div class="fcard"><span class="flabel">With kurtosis too</span>$$w_q = z_q + \tfrac16\big(z_q^2 - 1\big)\xi_P + \tfrac1{24}\big(z_q^3 - 3z_q\big)(\kappa_P - 3)$$</div>
  <div class="fcard"><span class="flabel">The quantile and VaR</span>$$\Delta P_q \approx \mu_P + w_q\,\sigma_P, \qquad \text{VaR} = -\Delta P_q$$</div>
</div>
<p>Hull's example 15.3: $\mu_P = -0.2$, $\sigma_P = 2.2$, $\xi_P = -0.4$, $q = 1\%$. With the normal assumption the 1% quantile is $-0.2 - 2.326\cdot 2.2 = -5.318$; with skewness $w_q = -2.620$ and the quantile is $-5.965$; if kurtosis is 3.3, then $w_q = -2.691$ and the quantile is $-6.119$. So negative skewness increases VaR by 12%, and kurtosis by a further 3%.</p>
<div class="viz" id="viz-cf"></div>
</section>

<section class="sec" id="t5-barings">
<h2><span class="num">6</span>A case: the collapse of Barings (1995)</h2>
<p>According to the bank's rules, the Singapore subsidiary (Barings Securities Singapore) of the more than 200-year-old English investment bank was allowed only risk-free arbitrage: it could exploit the difference between the Singapore (SIMEX) and Osaka (OSE) prices of Nikkei 225 futures, with intraday positions and without options. From 1992 Nick Leeson headed both trading and settlement (front and back office), so he checked his own deals himself.</p>
<div class="deal" data-deal="barings"></div>
<ol class="steps">
  <li><span class="who">July 1992</span><b>The hidden account.</b> Leeson opens “error account” number 88888, which is not seen in London; he books the loss-making deals here.</li>
  <li><span class="who">1992–1994</span><b>Open positions.</b> The long Nikkei futures position grows from 2,051 contracts to 90,000 by January 1995, alongside short positions of 28,000 JGB (Japanese government bond) futures and in euroyen futures.</li>
  <li><span class="who">1994</span><b>Short straddles to finance the margin.</b> When liquidity is short, Leeson sells straddles (short call + short put) on the Nikkei: he pays the margin from the premiums. The position bets on the stability of the market (it sells volatility), and at the start its delta-based VaR is almost zero.</li>
  <li><span class="who">17 Jan 1995</span><b>Kobe earthquake.</b> In the following days the Nikkei 225 falls by more than 1,000 points. The long futures and the short puts lose at the same time; volatility jumps, which makes the short options even more expensive.</li>
  <li><span class="who">February 1995</span><b>Collapse.</b> The loss on account 88888 is 208 million pounds at the end of 1994 and 830 million pounds in early 1995. The bank's equity runs out, and the Bank of England does not rescue it. In March ING buys it for 1 pound; Leeson is sentenced to 6.5 years in prison in Singapore.</li>
</ol>
<p>The lesson from the point of view of risk management: (1) the separation of the front and the back office is a basic requirement; (2) the risk of a short straddle cannot be measured with delta, because delta is zero, and the loss comes from gamma and vega. Try the “Short straddle” setting above with a 10-day horizon!</p>
</section>

<section class="sec" id="t5-lehivas">
<h2><span class="num">7</span>The probability of exercise of an option in the BSM model</h2>
<p>A European call is exercised if at expiry the price is above the strike. According to GBM the price at expiry is lognormal, so the probability comes in closed form (derivation above):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Risk-neutral (Q)</span>$$Q(S_T > K) = N(d_2)$$<p>The probability used in pricing. The price of a digital (binary) option: $e^{-rT}N(d_2)$.</p></div>
  <div class="fcard"><span class="flabel">Real-world (P)</span>$$P(S_T > K) = N\Big(\frac{\ln(S/K) + (\mu - \sigma^2/2)T}{\sigma\sqrt T}\Big)$$<p>$\mu$ is the real-world expected return. If $\mu > r$, exercise is more likely than $N(d_2)$.</p></div>
  <div class="fcard"><span class="flabel">What is N(d₁)?</span>$$N(d_1) = \Delta_c$$<p>It is also a probability of exercise, but under a measure in which the share is the unit of account. It is not the “chance of exercise” but the hedge ratio.</p></div>
</div>
<p>For a put option the probability of exercise is $Q(S_T < K) = N(-d_2) = 1 - N(d_2)$. In risk management this number is needed, for example, for estimating the expected exercises of written options, for liquidity planning (how much of the underlying will be needed) and in credit risk applications: in the Merton model (Topic 10) the probability of default is exactly the probability that a put is exercised.</p>
<div class="viz" id="viz-ex"></div>
</section>

<section class="sec" id="t5-felhasznalas">
<h2><span class="num">8</span>The uses of VaR</h2>
<div class="tiles">
  <div class="tile t1"><strong>Margin requirement</strong><p>For exchange-traded derivatives the central counterparty calculates initial margin with a VaR-based method. For the BUX futures contract of the Budapest Stock Exchange (BÉT), for example, the broker may ask for twice the margin set by KELER.</p></div>
  <div class="tile t2"><strong>Capital allocation</strong><p>Economic capital: the capital needed to cover losses, calculated with the bank's own model; it is the basis of internal limits. Regulatory capital: according to the CRR, with the standardised approach or an internal model (Topics 6–7), and according to the FRTB.</p></div>
  <div class="tile t3"><strong>Limitrendszer</strong><p>VaR limits at the level of the desk, the trader and the product. In the case of the London Whale (JPMorgan, 2012, a loss of at least 6.2 billion dollars) VaR and other limits were exceeded more than 300 times before the bank switched to a more permissive VaR model that halved the estimated risk.</p></div>
  <div class="tile t1"><strong>Return–risk analysis (RORAC)</strong><p>Return on risk-adjusted capital: profit / VaR. It shows who generates more return per unit of risk.</p></div>
  <div class="tile t2"><strong>Backtesting</strong><p>Every quarter the 1-day 99% VaR is compared with the actual results of the previous 250 days; with too many exceedances the multiplier of regulatory capital increases (Topic 2, traffic light).</p></div>
  <div class="tile t3"><strong>Non-trading risks</strong><p>Corporate risk management: CFaR (cash flow at risk), EaR (earnings at risk), ERM (Topic 16).</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">RORAC example (lecture)</span><p>Asset manager “A”: portfolio of HUF 2 billion, annual profit HUF 260 million, average VaR (99%, 10 days) HUF 320 million. ROA = 13.0%, RORAC = 260/320 = <b>81.3%</b>. “B”: profit HUF 200 million, VaR HUF 225 million. ROA = 10.0%, but RORAC = 200/225 = <b>88.9%</b>. On the basis of raw return “A” performed better, on a risk-adjusted basis “B”.</p></div>
  <div class="fcard"><span class="flabel">Errors of backtesting</span><p>Type I error: we reject a good model (about 11% according to measurements). Type II error: we accept a bad model (15–35%). The 250-day sample is small, so the power of the test is low.</p></div>
</div>
<h3>How does an exchange-traded option deal come about, and where does the margin come from?</h3>
<div class="deal" data-deal="trade"></div>
<ol class="steps">
  <li><span class="who">Client</span><b>Account opening and master agreement.</b> The client opens a derivatives account with an investment firm that is a clearing member (or settles through a clearing member), and signs the risk disclosure statement.</li>
  <li><span class="who">Client, broker</span><b>Order.</b> The client gives the product (underlying, expiry, strike, call or put), the direction, the quantity and the limit price. The broker checks whether there is enough collateral for the margin.</li>
  <li><span class="who">Exchange</span><b>Matching.</b> The order goes into the order book; if there is an opposite order at a suitable price, the deal is concluded.</li>
  <li><span class="who">KELER CCP</span><b>Novation and margin.</b> The central counterparty becomes the counterparty of both sides. The buyer pays the premium; the writer (short) deposits initial margin, which the CCP determines from a VaR-like scenario calculation (how much the position can lose in one or two days in an extreme but possible move).</li>
  <li><span class="who">Daily</span><b>Pricing and variation margin.</b> The CCP reprices the positions every day; if the writer's position loses, it asks for additional margin (margin call). If the writer does not pay, the CCP closes the position.</li>
  <li><span class="who">Expiry</span><b>Exercise or lapse.</b> For a cash-settled option the difference is paid, with physical delivery the underlying also changes hands; the margin is released.</li>
</ol>
</section>

<section class="sec" id="t5-hibak">
<h2><span class="num">9</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Calculating delta-normal VaR for an option position and regarding it as accurate.</b><p class="ok">✓ It is good only for a small move and a small gamma. With short gamma it underestimates; at least delta–gamma (Cornish–Fisher) or full revaluation is needed.</p></div>
  <div class="bad"><b>✗ “A delta-neutral portfolio has no risk.”</b><p class="ok">✓ Only for a small price change. Gamma and vega remain; a short straddle is delta-neutral and can still cause a huge loss.</p></div>
  <div class="bad"><b>✗ Calling N(d₂) the “real” probability of exercise.</b><p class="ok">✓ It is a risk-neutral probability; for the real-world one the expected return $\mu$ is needed instead of $r$.</p></div>
  <div class="bad"><b>✗ Regarding N(d₁) as the probability of exercise.</b><p class="ok">✓ N(d₁) is delta (the hedge ratio); it is a probability of exercise only under another measure (the share measure).</p></div>
  <div class="bad"><b>✗ Forgetting the gamma term in the expected value, beside the variance.</b><p class="ok">✓ $E(\Delta P) = \tfrac12\Gamma S^2\sigma_h^2$, which is a positive shift for a long option and a negative one for a short option.</p></div>
  <div class="bad"><b>✗ Ignoring vega risk.</b><p class="ok">✓ In a crisis volatility jumps; a short options book loses even if the underlying does not move. It has to be measured with a scenario or as a separate factor.</p></div>
</div>
</section>

<section class="sec" id="t5-quiz">
<h2><span class="num">10</span>Practice questions</h2>
<div class="quiz">
<details><summary>In Hull's gold portfolio a rise of 0.1 dollars in the price of gold reduces the value of the portfolio by 100 dollars. What is delta, and how can the portfolio be made delta-neutral?</summary>
<div class="ans">$\Delta = -100/0.1 = -1000$ (ounces). Buying 1,000 ounces of gold makes delta 0. Because the portfolio also contains options, delta changes, so the hedge has to be adjusted regularly.</div></details>
<details><summary>Long call: S = 100, Δ = 0.6, Γ = 0.03, daily standard deviation 2%. What is the 1-day 99% VaR with the delta-normal and the delta–gamma (normal) approximation?</summary>
<div class="ans">$\sigma_S = 100\cdot 0.02 = 2$. Delta-normal: $2.326\cdot 0.6\cdot 2 = 2.79$. Delta–gamma: $2.326\sqrt{0.6^2\cdot 4 + \tfrac12\cdot 0.03^2\cdot 16} = 2.326\sqrt{1.44 + 0.0072} = 2.80$. Here gamma hardly increases the standard deviation; its true effect is the skewness of the distribution (long call: smaller VaR).</div></details>
<details><summary>Microsoft and AT&T options: ΔP = 120,000·x₁ + 600,000·x₂, daily standard deviations 2% and 1%, correlation 0.3. What is the 1-day 99% VaR?</summary>
<div class="ans">$\sigma_P^2 = 2{,}400^2 + 6{,}000^2 + 2\cdot 0.3\cdot 2{,}400\cdot 6{,}000 = 5.76 + 36 + 8.64 = 50.4$ million, $\sigma_P = 7{,}099$ dollars; $\text{VaR} = 2.326\cdot 7{,}099 = 16{,}510$ dollars.</div></details>
<details><summary>Why did Leeson's short straddle show a VaR close to zero, and what method would have signalled the risk?</summary>
<div class="ans">The delta of the short call is $-N(d_1)$, that of the short put $1 - N(d_1)$; for an at-the-money strike their sum is close to 0, so delta-normal VaR ≈ 0. The gamma of the position is strongly negative (and so is its vega), so it loses on a large move in either direction. Delta–gamma (Cornish–Fisher), Monte Carlo with full revaluation or historical simulation, or a stress test would have shown it.</div></details>
<details><summary>S = 100, K = 110, r = 5%, σ = 20%, T = 1, μ = 10%. What are the risk-neutral and the real-world probability of exercise?</summary>
<div class="ans">$d_2 = \frac{\ln(100/110) + (0.05 - 0.02)}{0.2} = \frac{-0.0953 + 0.03}{0.2} = -0.327$, $N(d_2) = 37.2\%$. Real-world: $\frac{-0.0953 + 0.08}{0.2} = -0.077$, $N(-0.077) = 46.9\%$.</div></details>
<details><summary>Cornish–Fisher: μ = 0, σ = 10, skewness −0.8. What is the 99% VaR compared with the normal estimate?</summary>
<div class="ans">$w = -2.326 + \tfrac16(5.410 - 1)(-0.8) = -2.326 - 0.588 = -2.914$. VaR $= 29.1$, instead of the normal 23.3: 25% more.</div></details>
</div>
</section>
`;

  // ---------- 4. Opciós VaR ----------
  function vizOptVaR(root) {
    const f = frame(root, 'VaR of an option position with five methods', 'The price of the underlying today is 100, the interest rate 5%. For 1,000 options (or 1,000 shares). The Monte Carlo calculates from 20,000 simulated prices, and the real-world expected return is 0.');
    let pi = 0, h = 1, conf = 0.99;
    modeButtons(f, POS.map(p => p.name), i => { pi = i; if (i === 3) Kx.value = 102; upd(); });
    const box = document.createElement('div'); box.className = 'controls';
    [['99%, 1 day', 0.99, 1], ['99%, 10 days', 0.99, 10], ['95%, 1 day', 0.95, 1]].forEach(([l, a, t], i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 0 ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { conf = a; h = t; [...box.children].forEach(x => x.classList.toggle('on', x === b)); upd(); }); box.appendChild(b); });
    f.ctr.before(box);
    const Kx = slider(f.ctr, { label: 'Strike K', min: 80, max: 120, step: 1, value: 100, format: n0 }, upd);
    const sg = slider(f.ctr, { label: 'Volatility σ (annual)', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const Tm = slider(f.ctr, { label: 'Remaining time to expiry T (months)', min: 0.5, max: 24, step: 0.5, value: 3, format: v => n1(v) + ' months' }, upd);
    const g1 = document.createElement('div'), g2 = document.createElement('div'), g3 = document.createElement('div');
    const S = 100, r = 0.05, Q = 1000;
    function upd() {
      const K = Kx.value, s = sg.value, T = Tm.value / 12, hy = h / 250, tau = Math.max(T - hy, 1e-6), z = -normInv(1 - conf);
      const b0 = bs(S, K, r, T, s), w = POS[pi].w(b0);
      const val = (St, t) => { const b = bs(St, K, r, t, s); return Q * (w[0] * b.c + w[1] * b.p + w[2] * St); };
      const V0 = val(S, T);
      const dlt = Q * (w[0] * b0.dc + w[1] * b0.dp + w[2]), gam = Q * (w[0] + w[1]) * b0.g;
      const sh = s * Math.sqrt(hy), dd = dlt * S, gg = gam * S * S;
      // teljes újraértékelés (MC)
      const xs = ZS.map(zz => Math.exp(-0.5 * sh * sh + sh * zz) - 1);
      const full = xs.map(x => val(S * (1 + x), tau) - V0).sort((a, b) => a - b);
      const dgs = xs.map(x => dd * x + 0.5 * gg * x * x).sort((a, b) => a - b);
      const vFull = -quant(full, 1 - conf), vDG = -quant(dgs, 1 - conf);
      const vDN = z * Math.abs(dd) * sh, vDGN = z * Math.sqrt(dd * dd * sh * sh + 0.5 * gg * gg * sh ** 4);
      const mu = 0.5 * gg * sh * sh, E2 = dd * dd * sh * sh + 0.75 * gg * gg * sh ** 4, E3 = 4.5 * dd * dd * gg * sh ** 4 + 1.875 * gg ** 3 * sh ** 6;
      const vr = E2 - mu * mu, sdP = Math.sqrt(Math.max(vr, 1e-12)), m3 = E3 - 3 * mu * E2 + 2 * mu ** 3, xi = m3 / sdP ** 3;
      const zq = -z, wq = zq + (zq * zq - 1) * xi / 6, vCF = -(mu + wq * sdP);
      // 1. ábra: érték a horizont végén az árfolyam függvényében
      f.plot.innerHTML = ''; f.plot.className = 'plot';
      const tw = document.createElement('div'); tw.className = 'twin'; tw.append(g1, g2); f.plot.append(tw, g3);
      const sdS = S * sh, lo = S - 4 * sdS, hi = S + 4 * sdS, grid = Array.from({ length: 121 }, (_, k) => lo + (hi - lo) * k / 120);
      const curve = grid.map(St => [St, val(St, tau) - V0]), lin = grid.map(St => [St, dlt * (St - S)]), quad = grid.map(St => [St, dlt * (St - S) + 0.5 * gam * (St - S) ** 2]);
      const ys = curve.map(p => p[1]).concat(lin.map(p => p[1])), ymin = Math.min(...ys), ymax = Math.max(...ys), pad = (ymax - ymin) * 0.08 + 1;
      const dens = grid.map(St => [St, ymin - pad + (normPdf((St - S) / sdS)) / normPdf(0) * (ymax - ymin) * 0.35]);
      draw(g1, {
        width: 420, height: 320,
        x: { domain: [lo, hi], label: `Price of the underlying in ${h} days`, format: n0 }, y: { domain: [ymin - pad, ymax + pad], label: 'P/L of the position', format: n0 },
        legend: [{ label: 'Full revaluation', color: C1 }, { label: 'Delta', color: C2 }, { label: 'Delta–gamma', color: C4 }],
        series: [{ type: 'area', data: dens, color: C3, opacity: 0.18, base: ymin - pad }, { type: 'line', data: curve, color: C1, width: 3, name: 'Full' },
          { type: 'line', data: lin, color: C2, width: 2, dash: '7 4', name: 'Delta' }, { type: 'line', data: quad, color: C4, width: 2, dash: '2 3', name: 'Delta–gamma' },
          { type: 'vline', value: S, color: MUTED, dash: '3 3' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>P/L = ${n0(p[1])}`,
      });
      const plo = full[Math.floor(0.001 * full.length)], phi = full[Math.floor(0.999 * full.length)], span = Math.max(phi - plo, 1);
      const hs = histo(full, plo - 0.05 * span, phi + 0.05 * span, 60);
      const nd = Array.from({ length: 81 }, (_, k) => { const x = plo - 0.05 * span + 1.1 * span * k / 80; const sdn = Math.abs(dd) * sh || 1e-9; return [x, normPdf(x / sdn) / sdn]; });
      draw(g2, {
        width: 420, height: 320,
        x: { domain: [plo - 0.05 * span, phi + 0.05 * span], label: 'P/L (MC, full revaluation)', format: n0 }, y: { domain: [0, hs.max * 1.15], label: 'Density', format: v => '' },
        legend: [{ label: 'Simulated P/L', color: C1 }, { label: 'Delta-normal', color: C2 }, { label: 'VaR (full)', color: C4 }],
        series: [{ type: 'area', data: hs.pts, color: C1, opacity: 0.35 }, { type: 'line', data: nd.filter(p => p[1] < hs.max * 1.6), color: C2, width: 2, dash: '6 4', name: 'Delta-normal' },
          { type: 'vline', value: -vFull, color: C4, width: 2, dash: '4 3' }, { type: 'vline', value: -vDN, color: C2, width: 1.5, dash: '2 3' }],
        tooltip: (p) => `P/L ≈ ${n0(p[0])}`,
      });
      const all = [vFull, vDG, vCF, vDGN, vDN], mx = Math.max(...all.map(Math.abs)) * 1.05 || 1;
      g3.innerHTML = `<div class="dbars">${dbar('Full revaluation (MC)', vFull, mx, ft(vFull), true)}${dbar('Delta–gamma MC (partial simulation)', vDG, mx, ft(vDG))}${dbar('Delta–gamma + Cornish–Fisher', vCF, mx, ft(vCF))}${dbar('Delta–gamma normal (formula of the lecture)', vDGN, mx, ft(vDGN))}${dbar('Delta-normal', vDN, mx, ft(vDN))}</div>`;
      f.out.innerHTML = `<span>Value of the position: <b>${ft(V0)}</b></span><span>Delta: <b>${n1(dlt)}</b> units</span><span>Gamma: <b>${n2(gam)}</b></span><span>Skewness (δ–γ): <b>${n2(xi)}</b></span><span>Delta-normal ${vDN > vFull ? 'over' : 'under'}estimates it by <b>${p0(Math.abs(vDN / vFull - 1))}</b></span>`;
      explain(f.calc, null, [
        [`<b>The BSM price and the Greeks today</b> (K = ${n0(K)}, σ = ${p0(s)}, T = ${n2(T)} years). The delta and gamma of the position (${POS[pi].name}), weighted by the numbers of units:`,
          String.raw`d_1 = ${F(b0.d1, 3)}, \; N(d_1) = ${F(b0.dc, 3)}, \; \Gamma_1 = \frac{N'(d_1)}{S\sigma\sqrt T} = ${F(b0.g, 4)} \;\Rightarrow\; \Delta_P = ${F(dlt, 1)}, \; \Gamma_P = ${F(gam, 2)}`],
        ['<b>The standard deviation of the change in the underlying</b> over the horizon (annual volatility × root(days/250)):',
          String.raw`\sigma_h = ${F(s, 2)}\sqrt{${h}/250} = ${Pc(sh, 3)}, \qquad \sigma(\Delta S) = 100\cdot ${F(sh, 4)} = ${F(sdS, 3)}`],
        ['<b>Delta-normal VaR</b>: we treat the position as \\(\\Delta_P\\) shares:',
          String.raw`\text{VaR} = z\,|\Delta_P|\,S\,\sigma_h = ${F(z, 3)}\cdot ${F(Math.abs(dlt), 1)}\cdot 100\cdot ${F(sh, 4)} = ${FT(vDN)}`],
        ['<b>Delta–gamma normal</b> (the formula of the lecture): the gamma term increases the variance, but we still take the distribution to be normal with zero expected value:',
          String.raw`\text{VaR} = z\sqrt{\Delta_P^2 S^2\sigma_h^2 + \tfrac12\Gamma_P^2 S^4\sigma_h^4} = ${F(z, 3)}\sqrt{${FT(dd * dd * sh * sh)} + ${FT(0.5 * gg * gg * sh ** 4)}} = ${FT(vDGN)}`],
        ['<b>Cornish–Fisher</b>: the mean, standard deviation and skewness from the moments of the delta–gamma approximation (Isserlis), then the corrected quantile:',
          String.raw`\mu = ${FT(mu)}, \quad \sigma_P = ${FT(sdP)}, \quad \xi = ${F(xi, 3)} \\ w_q = ${F(zq, 3)} + \tfrac16(${F(zq * zq, 3)} - 1)\cdot ${FP(xi, 3)} = ${F(wq, 3)}, \quad \text{VaR} = -(\mu + w_q\sigma_P) = ${FT(vCF)}`],
        ['<b>Delta–gamma MC (partial simulation)</b>: we put the simulated price changes into the quadratic approximation and take the quantile. Fast, because no repricing is needed:',
          String.raw`\Delta P_i = \delta x_i + \tfrac12\gamma x_i^2, \quad \delta = ${FT(dd)}, \; \gamma = ${FT(gg)} \;\Rightarrow\; \text{VaR} = ${FT(vDG)}`],
        ['<b>Full revaluation</b>: we reprice the position with BSM at every simulated price, with a remaining time of \\(T - h\\), and of the 20,000 P/L values we take the ' + (conf === 0.99 ? '1% quantile (the 200th worst)' : '5% quantile (the 1,000th worst)') + ' :',
          String.raw`\text{VaR} = -\Delta P_{(${conf === 0.99 ? 200 : 1000})} = ${FT(vFull)}`],
        [vDN < 0.2 * vFull ? 'Here delta is close to zero, so delta-normal VaR shows almost nothing, although the position loses on a large move in both directions. This is the Barings trap.' : (gam < 0 ? 'With negative gamma the tail on the loss side is longer: the delta-normal method underestimates, while Cornish–Fisher and the delta–gamma MC get closer to full revaluation.' : (gam > 0 ? 'With positive gamma the loss is limited (at most the premium), and the distribution is skewed to the right: delta-normal VaR is too high.' : 'For a linear position the methods coincide (apart from the small skewness of the lognormal distribution).')), null],
      ]);
    }
    upd();
  }

  // ---------- 5. Cornish–Fisher ----------
  function vizCF(root) {
    const f = frame(root, 'Cornish–Fisher correction: how much do skewness and kurtosis matter?', 'Default setting: Hull\'s example 15.3 (μ = −0.2; σ = 2.2; ξ = −0.4; κ = 3.3).');
    const mu = slider(f.ctr, { label: 'Mean μ_P', min: -2, max: 2, step: 0.1, value: -0.2, format: n1 }, upd);
    const sd = slider(f.ctr, { label: 'Standard deviation σ_P', min: 0.5, max: 5, step: 0.1, value: 2.2, format: n1 }, upd);
    const xi = slider(f.ctr, { label: 'Skewness ξ_P', min: -1.5, max: 1.5, step: 0.05, value: -0.4, format: n2 }, upd);
    const ku = slider(f.ctr, { label: 'Kurtosis κ_P', min: 2, max: 6, step: 0.1, value: 3.3, format: n1 }, upd);
    let q = 0.01;
    modeButtons(f, ['q = 1% (99%)', 'q = 5% (95%)'], i => { q = i === 0 ? 0.01 : 0.05; upd(); });
    const g1 = document.createElement('div'), g2 = document.createElement('div');
    function upd() {
      const zq = normInv(q), m = mu.value, s = sd.value, x = xi.value, k = ku.value;
      const w3 = zq + (zq * zq - 1) * x / 6, w4 = w3 + (zq ** 3 - 3 * zq) * (k - 3) / 24;
      const qN = m + zq * s, q3 = m + w3 * s, q4 = m + w4 * s;
      f.plot.innerHTML = ''; f.plot.className = 'plot twin'; f.plot.append(g1, g2);
      const XS = Array.from({ length: 61 }, (_, i) => -1.5 + 3 * i / 60);
      draw(g1, {
        width: 420, height: 300,
        x: { domain: [-1.5, 1.5], label: 'Skewness ξ', format: n1 }, y: { domain: [-3.6, -1.2], label: `w_q (q = ${p0(q)})`, format: n1 },
        legend: [{ label: 'With skewness only', color: C1 }, { label: `+ kurtosis (κ = ${n1(k)})`, color: C4 }, { label: 'Normal z_q', color: MUTED }],
        series: [{ type: 'line', data: XS.map(v => [v, zq + (zq * zq - 1) * v / 6]), color: C1, width: 2.5, name: 'CF3' },
          { type: 'line', data: XS.map(v => [v, zq + (zq * zq - 1) * v / 6 + (zq ** 3 - 3 * zq) * (k - 3) / 24]), color: C4, width: 2, dash: '6 4', name: 'CF4' },
          { type: 'hline', value: zq, color: MUTED, dash: '3 3' }, { type: 'points', data: [[x, w3]], color: C1, r: 5, name: 'CF3' }, { type: 'points', data: [[x, w4]], color: C4, r: 5, name: 'CF4' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>ξ = ${n2(p[0])}<br>w = ${n3(p[1])}`,
      });
      const mx = Math.max(-qN, -q3, -q4, 0.1) * 1.05;
      g2.innerHTML = `<div class="dbars">${dbar('Normal VaR', -qN, mx, n3(-qN))}${dbar('With skewness (CF3)', -q3, mx, n3(-q3), true)}${dbar('With skewness and kurtosis (CF4)', -q4, mx, n3(-q4), true)}</div><p class="small">VaR is the negative of the ${p0(q)} quantile. Negative skewness (short gamma) and kurtosis above 3 (fat tails) increase it.</p>`;
      f.out.innerHTML = `<span>z_q = <b>${n3(zq)}</b></span><span>w_q (with skewness) = <b>${n3(w3)}</b></span><span>w_q (+ kurtosis) = <b>${n3(w4)}</b></span><span>VaR: <b>${n3(-qN)}</b> → <b>${n3(-q4)}</b> (${p0(-q4 / -qN - 1)})</span>`;
      explain(f.calc, null, [
        ['<b>Normal quantile</b>: mean + z times the standard deviation:', String.raw`\Delta P_q = ${F(m, 2)} + (${F(zq, 3)})\cdot ${F(s, 2)} = ${F(qN, 3)}`],
        ['<b>Skewness correction.</b> With negative skewness (\\(\\xi < 0\\)) \\(w_q\\) becomes more negative than \\(z_q\\), and the quantile slides lower:',
          String.raw`w_q = ${F(zq, 3)} + \tfrac16(${F(zq * zq, 3)} - 1)\cdot ${FP(x, 2)} = ${F(w3, 3)}, \qquad \Delta P_q = ${F(m, 2)} + (${F(w3, 3)})\cdot ${F(s, 2)} = ${F(q3, 3)}`],
        ['<b>Kurtosis correction</b>: excess kurtosis (\\(\\kappa - 3\\)) thickens the tails:',
          String.raw`w_q = ${F(w3, 3)} + \tfrac1{24}\big((${F(zq, 3)})^3 - 3\cdot(${F(zq, 3)})\big)(${F(k, 1)} - 3) = ${F(w4, 3)}, \qquad \Delta P_q = ${F(q4, 3)}`],
        ['The Cornish–Fisher approximation is good for small and moderate skewness; for a very skewed distribution (for example a strongly short gamma position over 10 days) it can be inaccurate, and simulation is more reliable there.', null],
      ]);
    }
    upd();
  }

  // ---------- 7. Lehívás valószínűsége ----------
  function vizEx(root) {
    const f = frame(root, 'The probability of exercise as a function of the strike', 'S = 100, r = 5%. N(d₂): risk-neutral; the curve calculated with μ: real-world probability; N(d₁): delta.');
    const sg = slider(f.ctr, { label: 'Volatility σ', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const Tm = slider(f.ctr, { label: 'Maturity T (years)', min: 0.1, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const mu = slider(f.ctr, { label: 'Real-world expected return μ', min: -0.05, max: 0.2, step: 0.005, value: 0.1, format: p1 }, upd);
    const Ks = slider(f.ctr, { label: 'Highlighted strike K', min: 60, max: 150, step: 1, value: 110, format: n0 }, upd);
    const S = 100, r = 0.05;
    function upd() {
      const s = sg.value, T = Tm.value, m = mu.value, K0 = Ks.value, sq = s * Math.sqrt(T);
      const d2 = K => (Math.log(S / K) + (r - s * s / 2) * T) / sq, dP = K => (Math.log(S / K) + (m - s * s / 2) * T) / sq;
      const KK = Array.from({ length: 91 }, (_, i) => 60 + i);
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [60, 150], label: 'Strike K', format: n0 }, y: { domain: [0, 1], label: 'Probability', format: p0 },
        legend: [{ label: 'Q(S_T > K) = N(d₂)', color: C1 }, { label: `P(S_T > K), μ = ${p1(m)}`, color: C4 }, { label: 'N(d₁) = delta', color: C2 }],
        series: [{ type: 'line', data: KK.map(K => [K, normCdf(d2(K))]), color: C1, width: 3, name: 'N(d₂)' }, { type: 'line', data: KK.map(K => [K, normCdf(dP(K))]), color: C4, width: 2.5, dash: '6 4', name: 'Real-world' },
          { type: 'line', data: KK.map(K => [K, normCdf(d2(K) + sq)]), color: C2, width: 2, dash: '2 3', name: 'N(d₁)' }, { type: 'vline', value: K0, color: MUTED, dash: '3 3' }, { type: 'vline', value: S, color: MUTED, dash: '1 4' },
          { type: 'points', data: [[K0, normCdf(d2(K0))]], color: C1, r: 5, name: 'N(d₂)' }, { type: 'points', data: [[K0, normCdf(dP(K0))]], color: C4, r: 5, name: 'Real-world' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>K = ${n0(p[0])}<br>${p1(p[1])}`,
      });
      const a = d2(K0), b = dP(K0);
      f.out.innerHTML = `<span>K = ${n0(K0)}: N(d₂) = <b>${p1(normCdf(a))}</b></span><span>real-world: <b>${p1(normCdf(b))}</b></span><span>N(d₁) = <b>${p1(normCdf(a + sq))}</b></span><span>Exercise of the put: <b>${p1(1 - normCdf(a))}</b></span><span>Price of the digital call: <b>${n3(Math.exp(-r * T) * normCdf(a))}</b></span>`;
      explain(f.calc, null, [
        [`<b>d₂ for the highlighted strike K = ${n0(K0)}</b>: the distance between the expected value of the log price at expiry (risk-neutral, with \\(r\\)) and the log strike, in units of standard deviation:`,
          String.raw`d_2 = \frac{\ln(100/${F(K0, 0)}) + (0.05 - ${F(s * s / 2, 4)})\cdot ${F(T, 1)}}{${F(s, 2)}\sqrt{${F(T, 1)}}} = \frac{${F(Math.log(S / K0), 4)} + ${F((r - s * s / 2) * T, 4)}}{${F(sq, 4)}} = ${F(a, 4)}`],
        ['<b>The risk-neutral probability of exercise</b> is the value of the standard normal distribution function:', String.raw`Q(S_T > ${F(K0, 0)}) = N(${F(a, 4)}) = ${Pc(normCdf(a), 2)}`],
        [`<b>The real-world probability</b> is the same, only with the expected return \\(\\mu = ${F(m, 3)}\\) in the formula instead of \\(r\\):`,
          String.raw`P(S_T > ${F(K0, 0)}) = N\Big(\frac{${F(Math.log(S / K0), 4)} + (${F(m, 3)} - ${F(s * s / 2, 4)})\cdot ${F(T, 1)}}{${F(sq, 4)}}\Big) = N(${F(b, 4)}) = ${Pc(normCdf(b), 2)}`],
        ['<b>N(d₁)</b> has an argument larger than d₂ by \\(\\sigma\\sqrt T\\): it is always larger than N(d₂). It is the delta of the call, not the probability of exercise:',
          String.raw`d_1 = d_2 + \sigma\sqrt T = ${F(a, 4)} + ${F(sq, 4)} = ${F(a + sq, 4)}, \qquad N(d_1) = ${Pc(normCdf(a + sq), 2)}`],
        ['If volatility rises, the curves flatten: the exercise of options far out of the money becomes more likely, that of options in the money less likely. With a longer maturity the effect of the risk premium (\\(\\mu - r\\)) also grows, so the real-world and the risk-neutral probabilities differ more.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t05'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        Delta: ['Delta (Δ)', 'The sensitivity of the option price to the price of the underlying: ∂c/∂S. N(d₁) for a call, N(d₁) − 1 for a put.'],
        Gamma: ['Gamma (Γ)', 'The change in delta with the price of the underlying: ∂²c/∂S² = N′(d₁)/(Sσ√T). Positive for a long option.'],
        nu: ['Vega (ν)', 'The sensitivity of the option price to volatility: S·N′(d₁)·√T.'],
        Theta: ['Theta (Θ)', 'The change in the value of the option with the passage of time (time decay).'],
        rhog: ['Rho (ρ)', 'The sensitivity of the option price to the interest rate; for a call K·T·e^(−rT)·N(d₂).'],
        S: ['Price of the underlying (S)', 'Today\'s price; S_T is the (future) price at expiry.'], K: ['Strike (K, X)', 'The price at which the holder of the option can buy (call) or sell (put).'],
        d1: ['d₁', '[ln(S/K) + (r + σ²/2)T] / (σ√T). N(d₁) is the delta of the call.'], d2: ['d₂', 'd₁ − σ√T. N(d₂) is the risk-neutral probability of exercise.'],
        N: ['N(·)', 'The standard normal distribution function; N′(·) is the density function.'], T: ['Time to maturity (T)', 'The time remaining until the expiry of the option in years.'],
        xi: ['Skewness (ξ)', 'The third standardised moment. Negative: longer left (loss) tail.'], kappa: ['Kurtosis (κ)', 'The fourth standardised moment; 3 for the normal.'],
        wq: ['w_q', 'The Cornish–Fisher corrected quantile in units of standard deviation.'], zq: ['z_q', 'The q-quantile of the standard normal distribution (q = 1%: −2.326).'],
        sigh: ['σ_h', 'The standard deviation of the percentage change of the underlying over the VaR horizon: σ·√(h/250).'],
        P: ['Value of the position (P)', 'The value of the option (or derivative) portfolio; ΔP is its change.'],
        dl: ['δ', 'Delta in money terms: the change in value for a unit percentage change of the underlying (S·Δ).'], gl: ['γ', 'Gamma in money terms: S²·Γ.'],
        mu: ['Expected return (μ)', 'The real-world (not risk-neutral) expected return; for the P/L, μ_P is its expected value.'],
        f: ['Value of the forward (f)', 'f = S − P·K: long underlying and short zero-coupon bond.'], Q: ['Q', 'Risk-neutral probability; in the FX forward formula, the price of the foreign-currency bond.'],
      },
      symbols: [
        [String.raw`\\Delta(?=_|\s*[,=)]|\\cdot|\\,)`, 'Delta'], [String.raw`\\Gamma(?![A-Za-z])`, 'Gamma'], [String.raw`\\nu(?![A-Za-z])`, 'nu'], [String.raw`\\Theta(?![A-Za-z])`, 'Theta'],
        [String.raw`\\rho(?![A-Za-z])`, 'rhog'], [String.raw`\\xi(?:_P)?`, 'xi'], [String.raw`\\kappa(?:_P)?`, 'kappa'], [String.raw`w_q`, 'wq'], [String.raw`z_q`, 'zq'], [String.raw`\\sigma_h`, 'sigh'],
        [String.raw`d_1`, 'd1'], [String.raw`d_2`, 'd2'], [String.raw`(?<![A-Za-z\\{])S(?:_T)?(?![A-Za-z])`, 'S'], [String.raw`(?<![A-Za-z\\{])K(?![A-Za-z])`, 'K'],
        [String.raw`(?<![A-Za-z\\{])T(?![A-Za-z])`, 'T'], [String.raw`(?<![A-Za-z\\{])N(?=\()`, 'N'], [String.raw`\\delta(?![A-Za-z])`, 'dl'], [String.raw`\\gamma(?![A-Za-z])`, 'gl'],
        [String.raw`\\mu(?:_P)?(?![A-Za-z])`, 'mu'], [String.raw`(?<![A-Za-z\\{])P(?![A-Za-z(_]|\\cdot)`, 'P'],
      ],
      terms: [
        ['delta-normal', 'Delta-normal method', 'It approximates the position linearly with its delta and assumes a normal distribution.'], ['delta–gamma', 'Delta–gamma approximation', 'The first two terms of the Taylor series: ΔP ≈ Δ·ΔS + ½Γ·ΔS².'],
        ['full revaluation', 'Full revaluation', 'Exact repricing of the position in every scenario.'], ['Cornish–Fisher', 'Cornish–Fisher expansion', 'Estimating a quantile from the moments (skewness, kurtosis).'],
        ['delta-neutral', 'Delta-neutral', 'The delta of the portfolio is zero: its value does not change for a small price change.'], ['straddle', 'Straddle', 'A call and a put with the same strike together. A short straddle bets on a calm market.'],
        ['risk-neutral', 'Risk-neutral probability', 'The measure under which the expected return of every asset is the risk-free rate.'], ['exercise', 'Exercise', 'Using the right of the option: buying at the strike for a call, selling for a put.'],
        ['nonlinear', 'Nonlinear product', 'Its change in value is not a constant multiple of the price change of the underlying (options).'], ['Monte Carlo', 'Monte Carlo simulation', 'Generating many random scenarios and revaluing the position in them.'],
        ['RORAC', 'RORAC', 'Return on Risk Adjusted Capital: profit / VaR (risk capital).'], ['novation', 'Novation', 'The central counterparty takes the place of both parties in the deal.'],
        ['margin', 'Margin', 'The collateral of the derivative position at the central counterparty: initial margin and daily variation margin.'], ['skewness', 'Skewness', 'The asymmetry of the distribution (third standardised moment).'],
        ['kurtosis', 'Kurtosis', 'The thickness of the tails (fourth standardised moment); 3 for the normal.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizOptVaR(c.querySelector('#viz-optvar')); vizCF(c.querySelector('#viz-cf')); vizEx(c.querySelector('#viz-ex'));
      wireJumps(c);
    },
  };
})();
