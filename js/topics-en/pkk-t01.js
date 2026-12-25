/* English version of js/topics/pkk-t01.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, rng, normal, normInv, normCdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => n0(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const FT = v => F(Math.round(v), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  // hisztogram sűrűségként, lépcsős terület-adatsorral
  function histo(xs, lo, hi, bins) {
    const w = (hi - lo) / bins, c = new Array(bins).fill(0);
    xs.forEach(x => { const k = Math.floor((x - lo) / w); if (k >= 0 && k < bins) c[k]++; });
    const pts = []; c.forEach((n, k) => { const h = n / (xs.length * w); pts.push([lo + k * w, h], [lo + (k + 1) * w, h]); });
    return { pts: [[lo, 0]].concat(pts, [[hi, 0]]), max: Math.max(...c) / (xs.length * w) };
  }
  const quant = (arr, p) => { const s = arr.slice().sort((a, b) => a - b); const i = Math.max(0, Math.min(s.length - 1, Math.floor(p * s.length))); return s[i]; };
  function cholesky(A) {
    const n = A.length, L = A.map(() => new Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 0)) : s / L[j][j];
    }
    return L;
  }
  const mTex = (M, d = 3) => String.raw`\begin{pmatrix}` + M.map(r => r.map(v => F(v, d)).join(' & ')).join(String.raw` \\ `) + String.raw`\end{pmatrix}`;

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    map: { w: 900, h: 190, aria: 'The logical model of risk measurement',
      nodes: { P: party(80, 80, 'Portfolio', 'products', 'me', 130), K: party(285, 80, 'Risk factors', 'prices, yields, interest rates', 'mkt', 190),
        E: party(500, 80, 'Distribution of the factors', 'GBM, correlations', 'ccp', 170), V: party(700, 80, 'Position P/L', 'distribution', 'bank', 130), R: party(850, 80, 'VaR, ES', '', 'me', 90) },
      edges: [{ from: 'P', to: 'K', label: 'mapping', color: 'c1' }, { from: 'K', to: 'E', label: 'modelling', color: 'c4' }, { from: 'E', to: 'V', label: 'revaluation', color: 'c3' }, { from: 'V', to: 'R', label: 'quantile', color: 'c2' }],
      notes: [{ x: 450, y: 172, text: 'this topic is about the middle step: how to describe the future distribution of the risk factors' }] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 1</p>
  <h1>Prices as random processes: GBM and Cholesky</h1>
  <p class="hero-lead">All risk measurement starts by describing how a share price, an interest rate or an exchange rate may move in the future. This topic shows why we model prices as random processes, what geometric Brownian motion can and cannot do, how closely the distribution of real returns resembles the normal, and how to simulate several correlated risk factors at once.</p>
  <div class="hero-formula">$$dS = \htmlClass{c-beta}{\mu}\, S\,dt + \htmlClass{c-prem}{\sigma}\, S\,dw \qquad x = L\,u,\;\; L L^{\top} = \Sigma$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>expected return (drift)</span><span><i class="c-prem-bg"></i>volatility: the size of the random part</span></div>
  </div>
  <ol class="story">
    <li><a href="#t1-kockazat"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="34" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="2.5"/><text x="34" y="39" text-anchor="middle" font-size="20" fill="currentColor">p</text><circle cx="86" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="5 4"/><text x="86" y="39" text-anchor="middle" font-size="20" fill="var(--hero-accent)">?</text></svg><b>1. Risk or uncertainty</b><span>Knight</span></a></li>
    <li><a href="#t1-folyamat"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L20 34 L30 38 L42 24 L54 30 L66 18 L78 26 L90 12 L104 20 L114 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 40 L20 44 L32 40 L46 50 L60 44 L74 52 L90 46 L114 54" stroke="currentColor" stroke-width="2" fill="none"/></svg><b>2. Price processes</b><span>ABM, GBM, mean reversion</span></a></li>
    <li><a href="#t1-eloszlas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C24 56 28 8 44 8 C62 8 74 46 114 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 58 H114" stroke="currentColor" stroke-width="2"/></svg><b>3. Future distribution</b><span>Lognormal prices</span></a></li>
    <li><a href="#t1-empiria"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C30 56 40 6 60 6 C80 6 90 56 112 56" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 50 C30 54 44 2 60 2 C76 2 90 54 112 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Theory and evidence</b><span>Fat tails</span></a></li>
    <li><a href="#t1-cholesky"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor"><circle cx="20" cy="44" r="3"/><circle cx="34" cy="38" r="3"/><circle cx="46" cy="34" r="3"/><circle cx="58" cy="30" r="3"/><circle cx="70" cy="26" r="3"/><circle cx="84" cy="22" r="3"/><circle cx="98" cy="16" r="3"/></g><path d="M12 50 L108 10" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>5. Several factors</b><span>Cholesky decomposition</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t1-hatter">Theory</a><a href="#t1-kockazat">Risk</a><a href="#t1-folyamat">Processes</a><a href="#t1-eloszlas">Future distribution</a> <a href="#t1-empiria">Empirical distribution</a><a href="#t1-cholesky">Cholesky</a><a href="#t1-portfolio">Portfolio simulation</a><a href="#t1-hibak">Mistakes</a><a href="#t1-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t1-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Risk factor</b><i>source of changes in value</i><p>A market variable whose movement changes the value of a position: a share price, an exchange rate, an interest rate, volatility. Risk measurement breaks the portfolio down into these (<em>mapping</em>), because there are data and models for the factors, but not for the great variety of products.</p></div>
  <div><b>Stochastic process</b><i>random process</i><p>A sequence of random variables following each other in time: at every point in time the price is a random number, and the distribution of the future can depend on the present state. A historical price chart is a single realised path of this process.</p></div>
  <div><b>Return and log return</b><i>two ways to measure change</i><p>The simple return is $(S_t - S_{t-1})/S_{t-1}$, the log return is $\ln(S_t / S_{t-1})$. Log returns can be added over time (the sum of the daily log returns is the monthly log return), and they can take any negative value while the price stays positive. This is why we model with log returns.</p></div>
  <div><b>Drift and volatility</b><i>μ, σ</i><p>The drift ($\mu$) is the expected value of the return per unit of time (annualised), and volatility ($\sigma$) is the standard deviation of the return per unit of time. In practice volatility is always annualised: from the daily standard deviation, $\sigma_{\text{year}} = \sigma_{\text{day}}\sqrt{250}$ (about 250 trading days in a year).</p></div>
  <div><b>Wiener process</b><i>Brownian motion, w</i><p>The process of “pure randomness”: it starts from zero, its increments are independent, and $\Delta w \sim N(0, \sqrt{\Delta t})$, so its standard deviation grows with the square root of time. This is the random engine of GBM.</p></div>
  <div><b>Lognormal distribution</b><i>the logarithm is normal</i><p>A variable is lognormal if its logarithm is normal. It is always positive, skewed to the right (long upper tail), and its expected value is larger than its median. According to GBM the future price is of this kind.</p></div>
  <div><b>Kurtosis and fat tails</b><i>frequency of extremes</i><p>Kurtosis is the fourth central moment relative to the fourth power of the standard deviation; for the normal distribution it is 3 (excess kurtosis is 0). If it is larger, the distribution is “fat-tailed”: extreme returns occur more often than under the normal distribution.</p></div>
  <div><b>Correlation and covariance matrix</b><i>Σ, R</i><p>They describe the co-movement of several risk factors. The covariance matrix ($\Sigma$) has the variances on its diagonal and the covariances elsewhere; the correlation matrix ($R$) is its standardised version, with 1s on the diagonal. Both are symmetric and (if estimated from valid data) positive semidefinite.</p></div>
  <div><b>Monte Carlo simulation</b><i>random scenarios</i><p>Generating many random scenarios from an assumed distribution, then revaluing the portfolio in each of them. We read the risk measure (for example VaR) from the distribution of the results.</p></div>
  <div><b>Value at risk (VaR)</b><i>a loss quantile</i><p>The loss that, over a given horizon (for example 10 days), will not be exceeded with a given probability (for example 99%) under normal business conditions. Topic 2 discusses it in detail; here it appears as an application of the future distribution.</p></div>
</div>

<h3>A little history</h3>
<p>In 1900 <b>Louis Bachelier</b>, analysing the annuity bonds of the Paris stock exchange, was the first to describe the price as a random walk, five years before Einstein's paper on Brownian motion. His model was <em>arithmetic</em>: the absolute changes in the price are normal, so the price could even be negative. <b>M. F. M. Osborne</b> (1959) and <b>Paul Samuelson</b> (1965) proposed treating the <em>log return</em> as normal: this is how geometric Brownian motion was born, on which Black, Scholes and Merton built option pricing in 1973.</p>
<p>The distinction between risk and uncertainty comes from <b>Frank Knight</b>'s book of 1921 (<i>Risk, Uncertainty and Profit</i>). <b>Benoît Mandelbrot</b> warned of the limits of the models in 1963: changes in cotton prices have much fatter tails than the normal distribution. <b>Robert Engle</b> in 1982 (ARCH) and <b>Tim Bollerslev</b> in 1986 (GARCH) modelled the clustering of volatility (Engle received the Nobel prize for it in 2003). On 19 October 1987 the Dow Jones fell 22.6% in a single day: under the normal distribution this is more than twenty standard deviations, a practically impossible event.</p>
<p>The Cholesky decomposition bears the name of <b>André-Louis Cholesky</b>, a French army officer and geodesist, who developed it for solving systems of equations in land surveying; he died in the First World War, and his fellow officer Benoît published the method in 1924. Today it is the basis of correlated Monte Carlo simulations. VaR was made an industry standard by J.P. Morgan's RiskMetrics system (1994).</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The future is a distribution</strong><p>We cannot tell tomorrow's price, but we can assign probabilities to it. Risk measurement is built on this distribution: the better we describe it, the more accurate the VaR.</p></div>
  <div class="tile t2"><strong>GBM is convenient but idealised</strong><p>It gives positive prices and simple formulas, but it assumes constant volatility and normal log returns. Real returns have fat tails and changing volatility: this leads to a systematic underestimation of risk.</p></div>
  <div class="tile t3"><strong>The factors move together</strong><p>The risk of a portfolio depends on the correlations of the factors. From independent random numbers the Cholesky matrix generates scenarios with exactly the desired correlation.</p></div>
</div>

<details class="derive"><summary>Derivation: the distribution of the log return from GBM (Itô's lemma)</summary>
<p>GBM: $dS = \mu S\,dt + \sigma S\,dw$. Let $Y = \ln S$. Itô's lemma for a function $f(S)$: $df = f'(S)\,dS + \tfrac12 f''(S)\,(dS)^2$, where $(dS)^2 = \sigma^2 S^2 dt$ (because $(dw)^2 = dt$, and the other terms are negligible). Here $f' = 1/S$ and $f'' = -1/S^2$:</p>
$$dY = \frac{1}{S}\left(\mu S\,dt + \sigma S\,dw\right) - \frac{1}{2}\frac{1}{S^2}\sigma^2 S^2\,dt = \left(\mu - \frac{\sigma^2}{2}\right)dt + \sigma\,dw$$
<p>This is now an arithmetic Brownian motion with constant coefficients, so the log return over a period of length $t$ is normal:</p>
$$y = \ln\frac{S_t}{S_0} \sim N\!\left(\left(\mu - \frac{\sigma^2}{2}\right)t,\; \sigma\sqrt{t}\right) \qquad\Longrightarrow\qquad S_t = S_0\,e^{y}$$
<p>The moments of the lognormal distribution (based on $E e^{y} = e^{m + s^2/2}$, where $m$ and $s$ are the expected value and standard deviation of the log return):</p>
$$E(S_t) = S_0\,e^{\mu t}, \qquad \sigma(S_t) = S_0\,e^{\mu t}\sqrt{e^{\sigma^2 t} - 1}, \qquad \text{median} = S_0\,e^{(\mu - \sigma^2/2)t}$$
<p>The term $-\sigma^2/2$ is <em>volatility drag</em>: the expected price grows at the rate $\mu$, but the typical (median) path grows more slowly, because equal percentage moves down and up do not cancel out (+50% after −50% gives only 75%).</p>
</details>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The returns of consecutive periods are independent.</b> Past price movements do not help to predict the next one (the weak form of market efficiency). This makes it possible for variances to add up over time, so that the standard deviation scales by the $\sqrt{t}$ rule (for example, 10-day VaR = 1-day VaR $\cdot\sqrt{10}$).</p>
<p><b>2. Log returns are normally distributed.</b> This makes the price lognormal and always positive, and it is why estimating the expected value and the standard deviation is enough. In reality the tails are fatter, so the normal assumption underestimates extreme losses.</p>
<p><b>3. The drift and the volatility are constant over time.</b> This allows the model to be described with two parameters. In reality volatility clusters (calm and stormy periods alternate), so risk managers also use weighted or GARCH estimates.</p>
<p><b>4. The price moves continuously, without jumps.</b> The path of a Wiener process is continuous. Real jumps (default, announcements, giving up a currency peg) do not occur in this model; they are handled by jump models (Merton's) or stress tests.</p>
<p><b>5. The correlations between the factors are constant, and the covariance matrix is positive definite.</b> The Cholesky decomposition is guaranteed to exist for such a matrix. In a crisis correlations typically jump (“everything falls together”), so the diversification effect estimated in a calm period disappears exactly when it would be needed.</p>
</div>
</section>

<section class="sec" id="t1-kockazat">
<h2><span class="num">1</span>Risk versus uncertainty</h2>
<div class="tiles">
  <div class="tile t1"><strong>Risk</strong><p>The possible outcomes and their probabilities are known or can be estimated from data. An example is the distribution of the daily return of a liquid share. It is measurable, so it can be priced and covered with capital.</p></div>
  <div class="tile t2"><strong>Uncertainty (Knightian)</strong><p>The outcomes or their probabilities are not known: there is not enough data, the situation is new (a new product, an unprecedented crisis, a war). It cannot be measured with a model; we handle it with scenarios, stress tests and judgement.</p></div>
  <div class="tile t3"><strong>The concept of financial risk</strong><p>The possibility of deviating from the expected value, in either direction. Risk management concentrates mainly on the unfavourable direction (loss); this is what risk measures such as VaR and expected shortfall quantify.</p></div>
</div>
<p>This topic is the middle step in the logical chain of risk management. We map the portfolio to risk factors, model the future distribution of the factors, calculate the distribution of the position's profit and loss (P/L) from it, and finally read the risk measure from this.</p>
<div class="deal" data-deal="map"></div>
</section>

<section class="sec" id="t1-folyamat">
<h2><span class="num">2</span>Ways of modelling prices</h2>
<p>The possibilities differ in what they regard as random and in whether the process has a “memory”:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Arithmetic Brownian motion (Bachelier)</span>$$dS = \mu\,dt + \sigma\,dw$$<p>The absolute change is normal. Simple, but the price can be negative, and the risk is not proportional to the price level. Sometimes used for interest rates and spreads.</p></div>
  <div class="fcard"><span class="flabel">Geometric Brownian motion</span>$$dS = \mu S\,dt + \sigma S\,dw$$<p>The percentage change (log return) is normal. The price is positive, and the risk is proportional to the price. The basic model of shares, currencies and commodities.</p></div>
  <div class="fcard"><span class="flabel">Mean reversion</span>$$dY = \kappa(\theta - Y)\,dt + \sigma\,dw$$<p>The process is pulled towards the long-term level ($\theta$) at speed $\kappa$. Typical of interest rates (Vasicek), commodity prices and volatility.</p></div>
</div>
<p>In discrete steps, as the simulation calculates (following the course formula sheet): $\Delta Y = \left(\mu - \frac{\sigma^2}{2}\right)\Delta t + \sigma\,\Delta w$, where $\Delta w = \varepsilon\sqrt{\Delta t}$ and $\varepsilon \sim N(0,1)$. Try the three models with the same random numbers:</p>
<div class="viz" id="viz-proc"></div>
</section>

<section class="sec" id="t1-eloszlas">
<h2><span class="num">3</span>The future distribution of prices and returns</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Log return</span>$$y \sim N\!\left(\left(\mu - \frac{\sigma^2}{2}\right)t\,;\; \sigma\sqrt{t}\right)$$</div>
  <div class="fcard"><span class="flabel">Price</span>$$S_T = S_0\,e^{y}$$</div>
  <div class="fcard"><span class="flabel">Momentumok</span>$$E(S_T) = S_0 e^{\mu T} \qquad \sigma(S_T) = S_0 e^{\mu T}\sqrt{e^{\sigma^2 T} - 1}$$</div>
</div>
<p>The log return is normal and symmetric, the price is lognormal and skewed to the right. For risk measurement the left tail is what matters: the worst price at level $\alpha$ can be calculated from the quantile of the log return, because the logarithm is monotonic:</p>
$$S_T^{(1-\alpha)} = S_0 \exp\!\left(\left(\mu - \frac{\sigma^2}{2}\right)T + \sigma\sqrt{T}\,N^{-1}(1 - \alpha)\right)$$
<div class="viz" id="viz-dist"></div>
</section>

<section class="sec" id="t1-empiria">
<h2><span class="num">4</span>Theoretical versus empirical distribution</h2>
<p>Real daily returns regularly deviate from the assumptions of GBM in three respects. These are called <em>stylised facts</em>, because they can be observed in almost every market and period:</p>
<div class="tiles">
  <div class="tile t1"><strong>Fat tails</strong><p>Daily moves of 4–5 standard deviations are much more frequent than under the normal distribution. With a normal distribution a fall of 5 standard deviations would occur about once in 14 thousand years; in reality it happens every few years.</p></div>
  <div class="tile t2"><strong>Volatility clustering</strong><p>A large move is followed by large moves, a small one by small ones. The returns themselves are hardly autocorrelated, but their absolute values or squares are. This is what GARCH models.</p></div>
  <div class="tile t3"><strong>Aszimmetria</strong><p>Falls are typically more sudden and larger than rises (negative skewness), and volatility increases when prices fall (leverage effect).</p></div>
</div>
<p>We examine the empirical distribution with a histogram, with quantiles compared to the normal (QQ plot) and with statistical tests (for example Jarque–Bera, which tests skewness and kurtosis). The chart below shows with <b>simulated</b> returns what a sample looks like from a normal, a fat-tailed (Student-t) and a GARCH process, all three with the same standard deviation:</p>
<div class="viz" id="viz-emp"></div>
</section>

<section class="sec" id="t1-cholesky">
<h2><span class="num">5</span>Several risk factors: the Cholesky decomposition</h2>
<p>A portfolio depends on several risk factors that move together. The simulation needs correlated normal random numbers, but the computer gives independent ones. The solution: find a lower triangular matrix $L$ for which $L L^{\top} = \Sigma$ (the desired covariance matrix), and multiply the independent vector by it.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">The principle</span>$$u \sim N(0, I) \;\Longrightarrow\; x = L\,u \sim N(0, L L^{\top}) = N(0, \Sigma)$$<p>Mert $\operatorname{Cov}(Lu) = L\,\operatorname{Cov}(u)\,L^{\top} = L I L^{\top}$.</p></div>
  <div class="fcard"><span class="flabel">Two factors (formula sheet)</span>$$x_1 = u_1, \qquad x_2 = \rho\,u_1 + \sqrt{1 - \rho^2}\;u_2$$<p>The variance of $x_2$ is $\rho^2 + 1 - \rho^2 = 1$, and its covariance with $x_1$ is $\rho$.</p></div>
</div>
<details class="derive"><summary>Derivation: the elements of the Cholesky matrix in general</summary>
<p>Solving the equation $L L^{\top} = \Sigma$ element by element, row by row:</p>
$$l_{jj} = \sqrt{\Sigma_{jj} - \sum_{k \lt j} l_{jk}^2}, \qquad l_{ij} = \frac{1}{l_{jj}}\left(\Sigma_{ij} - \sum_{k \lt j} l_{ik}\,l_{jk}\right) \quad (i \gt j)$$
<p>For two factors with the correlation matrix ($\Sigma = R$): $l_{11} = 1$, $l_{21} = \rho$, $l_{22} = \sqrt{1 - \rho^2}$, and this is exactly the formula above. The number under the square root is certain to be positive only if the matrix is positive definite: for contradictory correlations (for example $\rho_{12} = 0.9$, $\rho_{13} = 0.9$, $\rho_{23} = -0.9$) the decomposition does not exist. In practice the matrix is then corrected to the nearest valid matrix.</p>
</details>
<div class="viz" id="viz-chol"></div>
</section>

<section class="sec" id="t1-portfolio">
<h2><span class="num">6</span>Application: Monte Carlo simulation of a correlated portfolio</h2>
<p>The example of the lecture is the share portfolio of a fund manager on 11 September 2012: 38 MOL shares (HUF 18,100), 110 OTP shares (HUF 3,969) and 27 Richter shares (HUF 39,000). The estimated standard deviations of the daily log returns are 2.00%, 2.20% and 1.14%, the correlations are MOL–OTP 0.48, MOL–Richter 0.30 and OTP–Richter 0.19. Let us simulate the three prices with the Cholesky matrix and see how much the fund manager can lose!</p>
<div class="viz" id="viz-port"></div>
<div class="callout"><b>Question from the lecture:</b> is this risk acceptable if the fund manager wants to lose at most HUF 150 thousand in two weeks? Set it to 10 days and 99%: depending on the method, VaR is roughly HUF 185–195 thousand (194 thousand with the delta-normal formula, as in the lecture), so no. Part of the portfolio has to be replaced with a less risky asset.</div>
</section>

<section class="sec" id="t1-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “In GBM the expected log return is μt.”</b><p class="ok">✓ It is $(\mu - \sigma^2/2)t$. $\mu$ is the growth rate of the expected price: $E(S_T) = S_0 e^{\mu T}$.</p></div>
  <div class="bad"><b>✗ “Volatility is proportional to time.”</b><p class="ok">✓ The variance is proportional to time, the standard deviation to the square root of time: $\sigma\sqrt{t}$. This is true only for independent returns.</p></div>
  <div class="bad"><b>✗ “If returns are normal, the price is normal too.”</b><p class="ok">✓ The log return is normal, the price is lognormal: positive and skewed to the right.</p></div>
  <div class="bad"><b>✗ “The Cholesky matrix is the elementwise square root of the correlation matrix.”</b><p class="ok">✓ It is a matrix “square root”: $LL^{\top} = \Sigma$, with a lower triangular matrix. Taking square roots element by element does not give the right correlation.</p></div>
  <div class="bad"><b>✗ “Past correlation is also valid in a crisis.”</b><p class="ok">✓ In a crisis correlations jump and diversification weakens. This has to be examined with stress tests.</p></div>
  <div class="bad"><b>✗ Confusing risk and uncertainty.</b><p class="ok">✓ Risk is measurable (known probabilities), uncertainty is not; the model gives no answer to the latter.</p></div>
</div>
</section>

<section class="sec" id="t1-quiz">
<h2><span class="num">8</span>Practice questions</h2>
<div class="quiz">
<details><summary>The price of a share is 100, μ = 10%, σ = 30% (annualised). What are the expected price in one year, the median, and the distribution of the log return?</summary>
<div class="ans">$E(S_1) = 100\,e^{0.1} = 110.52$. Median: $100\,e^{0.1 - 0.045} = 105.65$. Log return: $N(0.055;\ 0.30)$. Standard deviation of the price: $110.52\sqrt{e^{0.09} - 1} = 34.0$.</div></details>
<details><summary>For the same share, what is the worst one-year price that will not be undercut with 99% probability?</summary>
<div class="ans">$100\exp(0.055 + 0.30\cdot(-2.326)) = 100\,e^{-0.643} = 52.6$. So over one year the loss is at most about 47.4 units at the 99% level (for a VaR around the expected value we would compare this with the expected price).</div></details>
<details><summary>The daily standard deviation is 2%. What are the 10-day and the annual standard deviations, and what assumption is needed?</summary>
<div class="ans">$2\%\cdot\sqrt{10} = 6.32\%$ and $2\%\cdot\sqrt{250} = 31.6\%$. Assumption: daily returns are independent and identically distributed.</div></details>
<details><summary>Write down how to generate two standard normal variables with correlation ρ = 0.6 from independent u₁, u₂! What is x₂ if u₁ = 1, u₂ = −0.5?</summary>
<div class="ans">$x_1 = u_1 = 1$, $x_2 = 0.6\cdot 1 + \sqrt{1 - 0.36}\cdot(-0.5) = 0.6 - 0.4 = 0.2$.</div></details>
<details><summary>What does it mean that the return distribution is fat-tailed, and how does this affect delta-normal VaR?</summary>
<div class="ans">Extreme returns are more frequent than under the normal distribution (excess kurtosis &gt; 0). VaR based on the normal assumption therefore underestimates the loss at high confidence levels (99%, 99.9%), and VaR exceedances occur more often than expected.</div></details>
<details><summary>Why does the Cholesky decomposition not exist for the correlation matrix ρ₁₂ = 0.9, ρ₁₃ = 0.9, ρ₂₃ = −0.9?</summary>
<div class="ans">Because the matrix is not positive definite: if factor 1 moves strongly together with both factor 2 and factor 3, then 2 and 3 cannot move strongly in opposite directions. In the decomposition a negative number appears under the square root of the third diagonal element.</div></details>
</div>
</section>
`;

  // ---------- 2. Folyamatok ----------
  function vizProc(root) {
    const f = frame(root, 'Three price processes with the same random numbers', 'S₀ = 100, one year with 250 trading days. 30 paths are drawn, the band is the 5–95% range of 500 simulations, the dashed line is the mean.');
    let model = 1, seed = 7;
    modeButtons(f, ['Arithmetic BM', 'GBM', 'Mean reversion'], i => { model = i; kap.el.style.display = i === 2 ? '' : 'none'; upd(); }, 1);
    const mu = slider(f.ctr, { label: 'Drift μ (annual)', min: -0.3, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const sg = slider(f.ctr, { label: 'Volatility σ (annual)', min: 0.05, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    const kap = slider(f.ctr, { label: 'Speed of reversion κ', min: 0.5, max: 15, step: 0.5, value: 4, format: n1 }, upd);
    kap.el.style.display = 'none';
    const nb = document.createElement('button'); nb.className = 'btn'; nb.textContent = 'New random numbers'; nb.addEventListener('click', () => { seed++; upd(); });
    f.ctr.appendChild(nb);
    const NP = 500, NS = 250, dt = 1 / NS, S0 = 100;
    function upd() {
      const g = rng(seed * 97), m = mu.value, s = sg.value, k = kap.value, paths = [];
      for (let p = 0; p < NP; p++) {
        let S = S0, Y = Math.log(S0); const path = [S];
        for (let t = 0; t < NS; t++) {
          const z = normal(g);
          if (model === 0) S = S + m * S0 * dt + s * S0 * Math.sqrt(dt) * z;
          else if (model === 1) S = S * Math.exp((m - s * s / 2) * dt + s * Math.sqrt(dt) * z);
          else { Y = Y + k * (Math.log(S0) - Y) * dt + s * Math.sqrt(dt) * z; S = Math.exp(Y); }
          path.push(S);
        }
        paths.push(path);
      }
      const ts = Array.from({ length: NS + 1 }, (_, t) => t * dt), step = 5, idx = ts.map((_, t) => t).filter(t => t % step === 0 || t === NS);
      const band = idx.map(t => { const col = paths.map(p => p[t]); return [ts[t], quant(col, 0.05), quant(col, 0.95), col.reduce((a, b) => a + b, 0) / NP]; });
      const fin = paths.map(p => p[NS]), neg = paths.filter(p => p.some(v => v < 0)).length;
      const lo = Math.min(0, ...band.map(b => b[1])), hi = Math.max(...band.map(b => b[2]));
      const shown = paths.slice(0, 30).map(p => idx.map(t => [ts[t], p[t]]));
      draw(f.plot, {
        width: 760, height: 330,
        x: { domain: [0, 1], label: 'Time (years)', format: n1 },
        y: { domain: [Math.min(lo, Math.min(...shown.flat().map(q => q[1]))) - 5, Math.max(hi, Math.max(...shown.flat().map(q => q[1]))) + 5], label: 'Price', format: n0 },
        legend: [{ label: '5–95% band', color: C1 }, { label: 'Mean', color: C3 }, { label: 'Individual paths', color: MUTED }],
        series: [].concat(shown.map(d => ({ type: 'line', data: d, color: MUTED, width: 0.8, name: 'path', hover: false })))
          .concat([{ type: 'line', data: band.map(b => [b[0], b[1]]), color: C1, width: 2, name: '5% quantile' }, { type: 'line', data: band.map(b => [b[0], b[2]]), color: C1, width: 2, name: '95% quantile' },
            { type: 'line', data: band.map(b => [b[0], b[3]]), color: C3, width: 2.5, dash: '6 4', name: 'Mean' }, { type: 'hline', value: 0, color: C2 }]),
        tooltip: (p, s2) => `<b>${s2.name}</b><br>t = ${n2(p[0])}<br>${n1(p[1])}`,
      });
      const mean = fin.reduce((a, b) => a + b, 0) / NP;
      f.out.innerHTML = `<span>Average closing price: <b>${n1(mean)}</b></span><span>5–95%: <b>${n1(quant(fin, 0.05))} – ${n1(quant(fin, 0.95))}</b></span><span>${model === 0 ? `Went negative: <b>${neg}</b> / ${NP} paths` : model === 1 ? 'The price is always positive' : 'The paths stay around the level of 100'}</span>`;
      const z1 = 1, sd = Math.sqrt(dt);
      const items = model === 0 ? [
        ['Arithmetic BM: the expected change and the standard deviation (measured in forints) are the same every day, regardless of the price level:', String.raw`\Delta S = \mu S_0\,\Delta t + \sigma S_0 \sqrt{\Delta t}\,\varepsilon = ${F(m * S0 * dt, 4)} + ${F(s * S0 * sd, 3)}\,\varepsilon`],
        ['After one year the price is normal: its expected value is \\(S_0(1 + \\mu)\\), its standard deviation \\(\\sigma S_0\\):', String.raw`S_1 \sim N\big(${F(S0 * (1 + m), 1)};\ ${F(s * S0, 1)}\big) \;\Rightarrow\; P(S_1 < 0) = N\!\left(\frac{-${F(S0 * (1 + m), 1)}}{${F(s * S0, 1)}}\right) = ${Pc(normCdf(-(1 + m) / s), 2)}`],
        ['This is the weak point of the model: with high volatility the price can be negative, which makes no sense for a share.', null]] : model === 1 ? [
        ['One daily step of GBM with the log return: the daily drift is \\((\\mu - \\sigma^2/2)\\Delta t\\), the standard deviation \\(\\sigma\\sqrt{\\Delta t}\\):', String.raw`\Delta Y = \left(${F(m)} - \frac{${F(s)}^2}{2}\right)\frac{1}{250} + ${F(s)}\sqrt{\frac{1}{250}}\,\varepsilon = ${F((m - s * s / 2) * dt, 5)} + ${F(s * sd, 4)}\,\varepsilon`],
        ['The new price comes from the exponential, so it is never negative. For example, with \\(\\varepsilon = 1\\), in one day:', String.raw`S_{t+\Delta t} = S_t\,e^{\Delta Y} = 100 \cdot e^{${F((m - s * s / 2) * dt + s * sd * z1, 5)}} = ${F(100 * Math.exp((m - s * s / 2) * dt + s * sd * z1), 3)}`],
        ['Over one year the standard deviation of the log return is \\(\\sigma\\sqrt{1} = \\sigma\\), so with high volatility the upper tail becomes very long (right-skewed distribution) and the mean rises above the median.', String.raw`E(S_1) = 100\,e^{${F(m)}} = ${F(100 * Math.exp(m), 1)} \qquad \text{median} = 100\,e^{${F(m - s * s / 2, 3)}} = ${F(100 * Math.exp(m - s * s / 2), 1)}`]] : [
        ['Mean reversion for the log price: if \\(Y\\) is above the long-term level (\\(\\ln 100\\)), the drift pulls it down, if below, up. The μ slider plays no role here.', String.raw`\Delta Y = \kappa(\theta - Y)\Delta t + \sigma\sqrt{\Delta t}\,\varepsilon = ${F(k, 1)}\,(\ln 100 - Y)\,\tfrac{1}{250} + ${F(s * sd, 4)}\,\varepsilon`],
        ['In the long run the standard deviation does not grow without limit but settles at a level (the stationary standard deviation of the Ornstein–Uhlenbeck process):', String.raw`\sigma_\infty(Y) = \frac{\sigma}{\sqrt{2\kappa}} = \frac{${F(s)}}{\sqrt{2\cdot ${F(k, 1)}}} = ${F(s / Math.sqrt(2 * k), 3)}`],
        ['The half-life: the time in which the expected size of a deviation falls to half.', String.raw`t_{1/2} = \frac{\ln 2}{\kappa} = \frac{0.693}{${F(k, 1)}} = ${F(Math.log(2) / k, 3)} \text{ years} \approx ${F(250 * Math.log(2) / k, 0)} \text{ days}`]];
      explain(f.calc, null, items);
    }
    upd();
  }

  // ---------- 3. Jövőbeli eloszlás ----------
  function vizDist(root) {
    const f = frame(root, 'Distribution of the price at time T', 'Lognormal density function. The shaded left tail contains the worst outcomes with probability (1 − α).');
    const S0 = 100;
    const mu = slider(f.ctr, { label: 'Drift μ (annual)', min: -0.2, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const sg = slider(f.ctr, { label: 'Volatility σ (annual)', min: 0.05, max: 0.8, step: 0.01, value: 0.3, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Horizon T (years)', min: 0.04, max: 3, step: 0.04, value: 1, format: n2 }, upd);
    const al = slider(f.ctr, { label: 'Confidence level α', min: 0.9, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    function upd() {
      const m = mu.value, s = sg.value, t = T.value, a = al.value, mL = (m - s * s / 2) * t, sL = s * Math.sqrt(t);
      const pdf = x => x <= 0 ? 0 : Math.exp(-Math.pow(Math.log(x / S0) - mL, 2) / (2 * sL * sL)) / (x * sL * Math.sqrt(2 * Math.PI));
      const z = normInv(1 - a), q = S0 * Math.exp(mL + sL * z), ES = S0 * Math.exp(m * t), med = S0 * Math.exp(mL), mode = S0 * Math.exp(mL - sL * sL), sd = ES * Math.sqrt(Math.exp(s * s * t) - 1);
      const hi = S0 * Math.exp(mL + 3.2 * sL), lo = Math.max(0, S0 * Math.exp(mL - 3.6 * sL));
      const xs = Array.from({ length: 241 }, (_, i) => lo + i * (hi - lo) / 240), ys = xs.map(pdf), ymax = Math.max(...ys);
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [lo, hi], label: 'Price at time T', format: n0 },
        y: { domain: [0, ymax * 1.15], label: 'Density', format: v => n3(v) },
        legend: [{ label: 'Density', color: C1 }, { label: 'Expected value', color: C3 }, { label: 'Median', color: C4 }, { label: `${p1(1 - a)} quantile`, color: C2 }],
        series: [{ type: 'area', data: xs.filter(x => x <= q).map(x => [x, pdf(x)]).concat([[q, pdf(q)]]), color: C2, opacity: 0.35 },
          { type: 'line', data: xs.map((x, i) => [x, ys[i]]), color: C1, width: 2.5, name: 'Density' },
          { type: 'vline', value: ES, color: C3, dash: '6 4' }, { type: 'vline', value: med, color: C4, dash: '3 3' }, { type: 'vline', value: q, color: C2 },
          { type: 'points', data: [[q, pdf(q)]], color: C2, r: 5, name: 'Quantile' }],
        labels: [{ x: q, y: ymax * 0.9, text: `quantile: ${n1(q)}` }, { x: ES, y: ymax * 1.05, text: `E = ${n1(ES)}` }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>E(S_T) = <b>${n2(ES)}</b></span><span>Median: <b>${n2(med)}</b></span><span>Mode: <b>${n2(mode)}</b></span><span>σ(S_T) = <b>${n2(sd)}</b></span><span>Worst case at the ${p1(a)} level: <b>${n2(q)}</b>, loss relative to S₀ <b>${n2(S0 - q)}</b></span>`;
      explain(f.calc, null, [
        ['The parameters of the log return for horizon T: the expected value is proportional to time, the standard deviation to the square root of time:', String.raw`E(y) = \left(\mu - \frac{\sigma^2}{2}\right)T = \left(${F(m)} - \frac{${F(s)}^2}{2}\right)\cdot ${F(t)} = ${F(mL, 4)} \qquad \sigma(y) = \sigma\sqrt{T} = ${F(s)}\sqrt{${F(t)}} = ${F(sL, 4)}`],
        ['The expected value and standard deviation of the price from the lognormal moments:', String.raw`E(S_T) = 100\,e^{${F(m)}\cdot${F(t)}} = ${F(ES)} \qquad \sigma(S_T) = ${F(ES)}\sqrt{e^{${F(s)}^2\cdot ${F(t)}} - 1} = ${F(sd)}`],
        ['The median comes from the expected value of the log return, and the mode (the peak) is even lower; the order mode &lt; median &lt; mean is the sign of right skewness:', String.raw`\text{median} = 100\,e^{${F(mL, 4)}} = ${F(med)} \qquad \text{mode} = 100\,e^{${F(mL, 4)} - ${F(sL * sL, 4)}} = ${F(mode)}`],
        ['The quantile of the left tail: we take the standard normal quantile to the scale of the log return, then exponentiate:', String.raw`N^{-1}(${F(1 - a, 3)}) = ${F(z, 3)} \;\Rightarrow\; S_T^{(${F(1 - a, 3)})} = 100\,e^{${F(mL, 4)} + ${F(sL, 4)}\cdot(${F(z, 3)})} = ${F(q)}`],
        ['From this the loss relative to today\'s price is 100 minus the quantile; the VaR of Topic 2 is the same, only typically for a short horizon (1 or 10 days), where the drift is negligible.', String.raw`100 - ${F(q)} = ${F(S0 - q)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Empirikus eloszlás ----------
  function vizEmp(root) {
    const f = frame(root, 'Normal, fat-tailed and GARCH returns (simulated)', '1,000 daily returns, all three with unit (standardised) standard deviation. Left: histogram with the normal density; right: the returns over time.');
    let model = 1, seed = 3;
    modeButtons(f, ['Normal', 'Student-t (fat-tailed)', 'GARCH(1.1)'], i => { model = i; nu.el.style.display = i === 1 ? '' : 'none'; ga.el.style.display = gb.el.style.display = i === 2 ? '' : 'none'; upd(); }, 1);
    const nu = slider(f.ctr, { label: 'Degrees of freedom ν (smaller = fatter tail)', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    const ga = slider(f.ctr, { label: 'GARCH α (reaction to shocks)', min: 0.02, max: 0.25, step: 0.01, value: 0.1, format: n2 }, upd);
    const gb = slider(f.ctr, { label: 'GARCH β (memory of volatility)', min: 0.5, max: 0.95, step: 0.01, value: 0.88, format: n2 }, upd);
    ga.el.style.display = gb.el.style.display = 'none';
    const nb = document.createElement('button'); nb.className = 'btn'; nb.textContent = 'New sample'; nb.addEventListener('click', () => { seed++; upd(); }); f.ctr.appendChild(nb);
    f.plot.innerHTML = '<div class="twin"><div class="tw-a"></div><div class="tw-b"></div></div>';
    const A = f.plot.querySelector('.tw-a'), B = f.plot.querySelector('.tw-b');
    const N = 1000;
    function sample() {
      const g = rng(seed * 131 + model), r = [], sig = [];
      const v = nu.value, al = ga.value, be = Math.min(gb.value, 0.995 - al);
      let s2 = 1, prev = 0;
      for (let t = 0; t < N; t++) {
        if (model === 0) { r.push(normal(g)); sig.push(1); }
        else if (model === 1) { let c = 0; for (let k = 0; k < v; k++) { const z = normal(g); c += z * z; } r.push(normal(g) / Math.sqrt(c / v) * Math.sqrt((v - 2) / v)); sig.push(1); }
        else { s2 = (1 - al - be) + al * prev * prev + be * s2; const x = Math.sqrt(s2) * normal(g); r.push(x); sig.push(Math.sqrt(s2)); prev = x; }
      }
      return { r, sig, be };
    }
    function upd() {
      const { r, sig, be } = sample();
      const mean = r.reduce((a, b) => a + b, 0) / N, m2 = r.reduce((a, b) => a + (b - mean) ** 2, 0) / N, m4 = r.reduce((a, b) => a + (b - mean) ** 4, 0) / N, sd = Math.sqrt(m2);
      const kurt = m4 / (m2 * m2) - 3, z = r.map(x => (x - mean) / sd), out3 = z.filter(x => Math.abs(x) > 3).length, mn = Math.min(...z);
      const H = histo(z, -6, 6, 60), xs = Array.from({ length: 121 }, (_, i) => -6 + i * 0.1);
      draw(A, { width: 400, height: 280, x: { domain: [-6, 6], label: 'Standardised return (in standard deviations)', format: n0 }, y: { domain: [0, Math.max(H.max, 0.4) * 1.1], label: 'Density', format: n2 },
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.45 }, { type: 'line', data: xs.map(x => [x, Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI)]), color: C2, width: 2, name: 'Normal density' }],
        legend: [{ label: 'Sample', color: C1 }, { label: 'Normal', color: C2 }], tooltip: (p, s) => `<b>${s.name}</b><br>${n1(p[0])}<br>${n3(p[1])}` });
      draw(B, { width: 400, height: 280, x: { domain: [0, N], label: 'Day', format: n0 }, y: { domain: [-7, 7], label: 'Return (in standard deviations)', format: n0 },
        series: [{ type: 'line', data: z.map((v, i) => [i, v]), color: C1, width: 0.8, name: 'Return', hover: false }].concat(model === 2 ? [{ type: 'line', data: sig.map((v, i) => [i, 2 * v / sd]), color: C4, width: 1.5, name: '±2 conditional standard deviations' }, { type: 'line', data: sig.map((v, i) => [i, -2 * v / sd]), color: C4, width: 1.5, name: '±2 conditional standard deviations' }] : [])
          .concat([{ type: 'hline', value: 3, color: C2 }, { type: 'hline', value: -3, color: C2 }]),
        tooltip: (p, s) => `<b>${s.name}</b><br>Day ${n0(p[0])}.<br>${n2(p[1])}` });
      f.out.innerHTML = `<span>Excess kurtosis: <b>${n2(kurt)}</b> (normal: 0)</span><span>|z| &gt; 3: <b>${out3}</b> days (expected for the normal: ${n1(N * 0.0027)})</span><span>Largest fall: <b>${n1(mn)}</b> standard deviations</span>`;
      const pTail = 2 * normCdf(-3);
      const items = [
        ['Excess kurtosis from the sample moments: the fourth central moment divided by the square of the variance, minus 3 (the value of the normal distribution):', String.raw`\frac{m_4}{m_2^2} - 3 = \frac{${F(m4, 3)}}{${F(m2, 3)}^2} - 3 = ${F(kurt)}`],
        ['The probability of an (absolute) return above 3 standard deviations under the normal distribution, and the expected number in 1,000 days:', String.raw`2\,N(-3) = ${F(pTail, 4)} \;\Rightarrow\; 1000 \cdot ${F(pTail, 4)} = ${F(N * pTail, 1)} \qquad \text{in the sample: } ${out3}`],
      ];
      if (model === 1) items.push(['The Student-t distribution with \\(\\nu\\) degrees of freedom: a normal variable divided by the square root of an independent chi-square variable over its degrees of freedom. The theoretical excess kurtosis (if ν &gt; 4):', nu.value > 4 ? String.raw`\frac{6}{\nu - 4} = \frac{6}{${nu.value} - 4} = ${F(6 / (nu.value - 4))}` : String.raw`\nu \le 4: \text{ the fourth moment is infinite, so the sample kurtosis varies strongly from sample to sample}`]);
      if (model === 2) items.push(['GARCH(1,1): tomorrow\'s variance is a weighted average of the long-term level, the square of today\'s shock and today\'s variance. After a large shock volatility rises and then dies down slowly (this is clustering):', String.raw`\sigma_t^2 = \omega + \alpha\,r_{t-1}^2 + \beta\,\sigma_{t-1}^2, \quad \omega = 1 - \alpha - \beta = ${F(1 - ga.value - be, 3)}, \quad \alpha + \beta = ${F(ga.value + be, 3)}`],
        ['Here the conditional distribution is normal every day, but the unconditional (pooled) one is fat-tailed, because it is a mixture of normals with different standard deviations.', null]);
      if (model === 0) items.push(['In a normal sample the excess kurtosis fluctuates around 0, and roughly 2–3 days fall outside ±3 standard deviations. Real market returns show far more such days.', null]);
      explain(f.calc, null, items);
    }
    upd();
  }

  // ---------- 5. Cholesky ----------
  function vizChol(root) {
    const f = frame(root, 'Correlated numbers from independent ones', 'Left: independent standard normal pairs (u₁, u₂). Right: the same pairs multiplied by the Cholesky matrix (x₁, x₂).');
    const rho = slider(f.ctr, { label: 'Desired correlation ρ', min: -0.99, max: 0.99, step: 0.01, value: 0.6, format: n2 }, upd);
    f.plot.innerHTML = '<div class="twin"><div class="tw-a"></div><div class="tw-b"></div></div>';
    const A = f.plot.querySelector('.tw-a'), B = f.plot.querySelector('.tw-b');
    const g = rng(11), U = Array.from({ length: 600 }, () => [normal(g), normal(g)]);
    const corr = P => { const n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n;
      let sxy = 0, sxx = 0, syy = 0; P.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }); return sxy / Math.sqrt(sxx * syy); };
    const R3 = [[1, 0.48, 0.30], [0.48, 1, 0.19], [0.30, 0.19, 1]], L3 = cholesky(R3);
    function upd() {
      const r = rho.value, c = Math.sqrt(1 - r * r), X = U.map(([a, b]) => [a, r * a + c * b]);
      const opt = (el, P, t) => draw(el, { width: 380, height: 300, x: { domain: [-4, 4], label: t[0], format: n0 }, y: { domain: [-4, 4], label: t[1], format: n0 },
        series: [{ type: 'points', data: P, color: el === A ? MUTED : C1, r: 2.2, ring: false, opacity: 0.7, hover: false, name: 'point' }, { type: 'points', data: [P[0]], color: C2, r: 6, name: 'Highlighted point' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>(${n2(p[0])}; ${n2(p[1])})` });
      opt(A, U, ['u₁', 'u₂']); opt(B, X, ['x₁', 'x₂']);
      f.out.innerHTML = `<span>Sample correlation on the left: <b>${n3(corr(U))}</b></span><span>on the right: <b>${n3(corr(X))}</b> (target: ${n2(r)})</span>`;
      const [u1, u2] = U[0];
      explain(f.calc, null, [
        ['The Cholesky matrix of the 2×2 correlation matrix (from the formulas of the derivation):', String.raw`R = \begin{pmatrix} 1 & ${F(r)} \\ ${F(r)} & 1 \end{pmatrix} = L L^{\top}, \qquad L = \begin{pmatrix} 1 & 0 \\ ${F(r)} & \sqrt{1 - ${F(r)}^2} \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ ${F(r)} & ${F(c, 4)} \end{pmatrix}`],
        ['The transformation of the highlighted (red) point: the first coordinate is unchanged, the second is \\(\\rho\\) times the first plus the independent part:', String.raw`x_1 = u_1 = ${F(u1, 3)}, \qquad x_2 = ${F(r)}\cdot ${FP(u1, 3)} + ${F(c, 4)}\cdot ${FP(u2, 3)} = ${F(r * u1 + c * u2, 3)}`],
        ['Check: the variance of \\(x_2\\) and its covariance with \\(x_1\\) (because \\(u_1, u_2\\) are independent with unit variance):', String.raw`\operatorname{Var}(x_2) = ${F(r)}^2 + ${F(c, 4)}^2 = 1, \qquad \operatorname{Cov}(x_1, x_2) = ${F(r)}`],
        ['The same algorithm works for three factors. For the MOL–OTP–Richter correlation matrix of the lecture:', String.raw`R = ${mTex(R3, 2)} \;\Rightarrow\; L = ${mTex(L3, 4)}`],
        ['For example \\(l_{22} = \\sqrt{1 - 0.48^2} = 0.8773\\), \\(l_{32} = (0.19 - 0.30\\cdot 0.48)/0.8773 = 0.0524\\), \\(l_{33} = \\sqrt{1 - 0.30^2 - 0.0524^2} = 0.9525\\). If we also multiply by the standard deviations (\\(\\Sigma = D R D\\), where \\(D\\) is the diagonal matrix of standard deviations), the Cholesky matrix of the covariance matrix is \\(D L\\).', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Portfólió MC ----------
  function vizPort(root) {
    const f = frame(root, 'The loss distribution of the MOL–OTP–Richter portfolio', '10,000 correlated scenarios with the Cholesky matrix, with zero expected return. Comparison with the delta-normal formula.');
    const V = [38 * 18100, 110 * 3969, 27 * 39000], SD = [0.02, 0.022, 0.0114], NAMES = ['MOL', 'OTP', 'Richter'];
    let corrMode = 0, conf = 0.99;
    modeButtons(f, ['Estimated correlations', 'All 0', 'All ≈ 1'], i => { corrMode = i; upd(); });
    const tau = slider(f.ctr, { label: 'Horizon τ (days)', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const cb = document.createElement('div'); cb.className = 'controls';
    [0.95, 0.99].forEach(a => { const b = document.createElement('button'); b.className = 'btn' + (a === conf ? ' on' : ''); b.textContent = `${p0(a)} level`; b.addEventListener('click', () => { conf = a; [...cb.children].forEach(x => x.classList.toggle('on', x === b)); upd(); }); cb.appendChild(b); });
    f.ctr.after(cb);
    const NS = 10000, g0 = rng(2012), Z = Array.from({ length: NS }, () => [normal(g0), normal(g0), normal(g0)]);
    function upd() {
      const R = corrMode === 0 ? [[1, 0.48, 0.30], [0.48, 1, 0.19], [0.30, 0.19, 1]] : corrMode === 1 ? [[1, 0, 0], [0, 1, 0], [0, 0, 1]] : [[1, 0.999, 0.999], [0.999, 1, 0.999], [0.999, 0.999, 1]];
      const L = cholesky(R), st = Math.sqrt(tau.value);
      const PL = Z.map(u => { let pl = 0; for (let i = 0; i < 3; i++) { let x = 0; for (let k = 0; k <= i; k++) x += L[i][k] * u[k]; pl += V[i] * (Math.exp(SD[i] * st * x) - 1); } return pl; });
      const varMC = -quant(PL, 1 - conf), Vt = V.reduce((a, b) => a + b, 0), w = V.map(v => v / Vt);
      let vp = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) vp += w[i] * w[j] * SD[i] * SD[j] * R[i][j];
      const sp = Math.sqrt(vp), zq = -normInv(1 - conf), varDN = zq * sp * st * Vt, varSum = V.reduce((a, v, i) => a + zq * SD[i] * st * v, 0);
      const lo = quant(PL, 0.0005), hi = quant(PL, 0.9995), H = histo(PL, lo, hi, 70);
      draw(f.plot, {
        width: 760, height: 310,
        x: { domain: [lo, hi], label: `P/L over ${tau.value} days (HUF)`, format: v => n0(v / 1000) + ' e' },
        y: { domain: [0, H.max * 1.15], label: 'Frequency (density)', format: () => '' },
        legend: [{ label: 'Simulated P/L', color: C1 }, { label: 'VaR (Monte Carlo)', color: C2 }, { label: 'Without diversification', color: C4 }],
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.5 }, { type: 'vline', value: -varMC, color: C2, width: 2, dash: '' }, { type: 'vline', value: -varSum, color: C4, dash: '5 4' }],
        labels: [{ x: -varMC, y: H.max, text: `VaR HUF ${ft(varMC)}`, bold: true }],
        tooltip: () => '',
      });
      f.out.innerHTML = `<span>Monte Carlo VaR: <b>HUF ${ft(varMC)}</b></span><span>Delta-normal: <b>HUF ${ft(varDN)}</b></span><span>Sum of individual VaRs: <b>HUF ${ft(varSum)}</b></span><span>Diversification benefit: <b>HUF ${ft(varSum - varDN)}</b></span>`;
      explain(f.calc, null, [
        ['The value of the positions (number × price) and their weight in the portfolio:', String.raw`V = (${V.map(FT).join(';\\ ')}) \text{ HUF}, \quad \textstyle\sum V = ${FT(Vt)}, \quad w = (${w.map(x => F(x, 3)).join(';\\ ')})`],
        ['In every scenario we use the Cholesky matrix to turn three independent standard normal numbers (\\(u\\)) into correlated ones, and scale them by the daily standard deviation and \\(\\sqrt{\\tau}\\):', String.raw`r_i = \sigma_i\sqrt{${tau.value}}\,(L u)_i, \qquad L = ${mTex(L, 3)}`],
        ['The P/L of the scenario comes from full revaluation (converting the log return back with the exponential), and VaR is the lower quantile of the 10,000 results:', String.raw`\text{P/L} = \sum_i V_i\left(e^{r_i} - 1\right), \qquad \text{VaR}_{${F(conf, 2)}} = -\,q_{${F(1 - conf, 2)}}(\text{P/L}) = ${FT(varMC)} \text{ HUF}`],
        ['For comparison, the delta-normal formula: the standard deviation of the portfolio from the weights, standard deviations and correlations, multiplied by the normal quantile:', String.raw`\sigma_V = \sqrt{w^{\top} D R D\, w} = ${Pc(sp, 3)} \text{ (daily)}, \qquad \text{VaR} = ${F(zq, 3)}\cdot ${Pc(sp, 3)}\cdot\sqrt{${tau.value}}\cdot ${FT(Vt)} = ${FT(varDN)}`],
        ['If the correlations approach 1, the VaR of the portfolio approaches the sum of the individual VaRs: the diversification benefit disappears. With independent factors it is much larger. The Monte Carlo and delta-normal results are close to each other here because we simulated normal log returns; the difference is caused by nonlinear revaluation and sampling error.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t01'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        mu: ['Drift (μ)', 'The expected return per unit of time: the growth rate of the expected price, E(S_T) = S₀e^{μT}.'],
        S: ['Price (S)', 'The price of the risk factor (share, currency); the index marks the point in time.'],
        dw: ['Wiener increment (dw, Δw)', 'Independent, normally distributed random increment: Δw = ε√Δt, ε ~ N(0,1).'],
        Y: ['Log price (Y)', 'Y = ln S; in GBM it is an arithmetic Brownian motion.'], y: ['Log return (y)', 'ln(S_T / S₀); normally distributed in GBM.'],
        kappa: ['κ (kappa)', 'The speed of reversion: what share of the deviation from the level disappears per unit of time.'], theta: ['θ (theta)', 'The long-term level towards which the process is pulled back.'],
        L: ['Cholesky matrix (L)', 'A lower triangular matrix for which LLᵀ = Σ (or R).'], Sigma: ['Covariance matrix (Σ)', 'Variances on the diagonal, covariances elsewhere.'],
        Rm: ['Correlation matrix (R)', '1s on the diagonal, pairwise correlations elsewhere.'], u: ['Independent normal (u)', 'A vector of independent standard normal random numbers.'],
        x: ['Correlated normal (x)', 'x = Lu: a standard normal vector with the desired correlation.'], eps: ['ε', 'A standard normal random number.'],
        T: ['Horizon (T, t)', 'The length of the forecast in years (or days).'], alpha: ['Confidence level (α)', 'For example 99%: the loss does not exceed VaR with this probability.'],
        nu: ['Degrees of freedom (ν)', 'The parameter of the Student-t distribution; a smaller value means fatter tails.'],
      },
      symbols: [
        [String.raw`\\mu(?![A-Za-z])`, 'mu'], [String.raw`(?<![A-Za-z\\{])S_(?:\{[0-9tT][^}]*\}|[0-9tT])`, 'S'], [String.raw`(?<![A-Za-z\\{])S(?=\s*[,\\)]|\\,dt|\\,dw|\s*=\s*\\mu)`, 'S'],
        [String.raw`(?<![A-Za-z\\])dw|\\Delta w`, 'dw'], [String.raw`(?<![A-Za-z\\{])Y(?![A-Za-z])`, 'Y'], [String.raw`\\kappa`, 'kappa'], [String.raw`\\theta(?![A-Za-z])`, 'theta'],
        [String.raw`(?<![A-Za-z\\{])L(?![A-Za-z])`, 'L'], [String.raw`\\Sigma(?![A-Za-z])`, 'Sigma'], [String.raw`\\varepsilon`, 'eps'], [String.raw`\\nu(?![A-Za-z])`, 'nu'],
        [String.raw`(?<![A-Za-z\\{])u_[12]`, 'u'], [String.raw`(?<![A-Za-z\\{])x_[12]`, 'x'],
      ],
      terms: [
        ['geometric Brown', 'Geometric Brownian motion (GBM)', 'dS = μS dt + σS dw: the log return is normal, the price is lognormal and always positive.'],
        ['mean revers', 'Mean reversion', 'The process returns towards the long-term level in proportion to its deviation from it.'],
        ['Wiener process', 'Wiener process', 'A continuous process with independent, normal increments, Δw ~ N(0, √Δt).'],
        ['lognormal', 'Lognormal distribution', 'The logarithm of the variable is normal; positive, skewed to the right.'],
        ['volatility', 'Volatility', 'The standard deviation of the log return, typically annualised.'],
        ['log return', 'Log return', 'ln(S_t/S_{t−1}); additive over time.'],
        ['Cholesky', 'Cholesky decomposition', 'Writing a positive definite matrix in the form LLᵀ, where L is a lower triangular matrix.'],
        ['risk factor', 'Risk factor', 'A market variable whose movement changes the value of the position.'],
        ['fat-tailed', 'Fat-tailed distribution', 'Extreme values are more frequent than in the normal distribution (excess kurtosis > 0).'],
        ['kurtosis', 'Kurtosis', 'm₄/m₂²; 3 for the normal. Excess kurtosis is the part above 3.'],
        ['GARCH', 'GARCH(1.1)', 'Volatility model: σ²ₜ = ω + α r²ₜ₋₁ + β σ²ₜ₋₁. It describes the clustering of volatility.'],
        ['Monte Carlo', 'Monte Carlo simulation', 'Generating and evaluating many random scenarios from an assumed distribution.'],
        ['uncertainty', 'Uncertainty (Knightian)', 'A situation in which even the probabilities of the outcomes are unknown, so it cannot be measured.'],
        ['positive definite', 'Positive definite matrix', 'vᵀAv > 0 for every nonzero v; a valid covariance matrix is of this kind (or semidefinite).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizProc(c.querySelector('#viz-proc')); vizDist(c.querySelector('#viz-dist')); vizEmp(c.querySelector('#viz-emp')); vizChol(c.querySelector('#viz-chol')); vizPort(c.querySelector('#viz-port'));
      wireJumps(c);
    },
  };
})();
