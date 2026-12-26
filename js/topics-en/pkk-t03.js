/* English version of js/topics/pkk-t03.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, rng, normal, normInv } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => n0(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const FT = v => F(Math.round(v), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');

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

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 3</p>
  <h1>VaR of a share portfolio and measuring volatility</h1>
  <p class="hero-lead">The risk of a share portfolio is not the sum of the risks of the individual shares: because of the correlations it is smaller. This topic shows how to calculate portfolio VaR with matrices, how to break it down into the contributions of the individual positions, how to estimate volatility (with equal weights, EWMA and GARCH), and when it is allowed to scale daily risk to a longer horizon with the $\sqrt{T}$ rule and when it is not.</p>
  <div class="hero-formula">$$\text{VaR}_P = \text{Multiplier}\cdot V\cdot\sqrt{\htmlClass{c-beta}{w^{\top}}\,\htmlClass{c-prem}{\Sigma}\,\htmlClass{c-beta}{w}} \qquad \sigma_T = \sigma_1\sqrt{T}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the weights of the positions</span><span><i class="c-prem-bg"></i>the covariance matrix of the returns</span></div>
  </div>
  <ol class="story">
    <li><a href="#t3-portfolio"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="36" width="20" height="20" fill="currentColor"/><rect x="36" y="24" width="20" height="32" fill="currentColor"/><rect x="62" y="30" width="20" height="26" fill="currentColor"/><rect x="92" y="18" width="20" height="38" fill="var(--hero-accent)"/></svg><b>1. Portfolio VaR</b><span>Matrix formula</span></a></li>
    <li><a href="#t3-bontas"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="10" width="80" height="14" fill="var(--hero-accent)"/><rect x="20" y="30" width="34" height="10" fill="currentColor"/><rect x="54" y="42" width="20" height="10" fill="currentColor"/><rect x="74" y="54" width="26" height="6" fill="currentColor"/></svg><b>2. Contributions</b><span>Marginal, component</span></a></li>
    <li><a href="#t3-vol"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L30 48 L44 20 L58 30 L72 40 L90 44 L112 46" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Volatility</b><span>EWMA, GARCH</span></a></li>
    <li><a href="#t3-skala"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C40 30 70 20 110 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 L110 30" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/></svg><b>4. Scaling</b><span>√T and its limits</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t3-hatter">Theory</a><a href="#t3-portfolio">Portfolio VaR</a><a href="#t3-bontas">Contributions</a><a href="#t3-beta">Mapping to an index</a> <a href="#t3-vol">Estimating volatility</a><a href="#t3-skala">Scaling over time</a><a href="#t3-hibak">Mistakes</a><a href="#t3-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t3-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Position and weight</b><i>size and share</i><p>The value of a position is number × price ($V_i = N_i S_i$), and its weight is its share in the total value of the portfolio: $w_i = V_i / V$. For a short position the weight is negative.</p></div>
  <div><b>Covariance matrix</b><i>Σ</i><p>The covariance of the $i$-th and $j$-th returns is the element $(i,j)$: $\Sigma_{ij} = \rho_{ij}\sigma_i\sigma_j$. The variances are on its diagonal. With the standard deviations and the correlation matrix: $\Sigma = D R D$, where $D$ is the diagonal matrix of standard deviations.</p></div>
  <div><b>Diversification</b><i>spreading risk</i><p>The reduction of risk because the positions do not move together perfectly. The difference between the sum of the individual VaRs and the portfolio VaR is the diversification “benefit”.</p></div>
  <div><b>Marginal VaR</b><i>effect of one more unit</i><p>How much portfolio VaR increases if a position is increased by one unit (one forint): the derivative of VaR with respect to the position. It shows which position is the riskiest to expand.</p></div>
  <div><b>Component VaR</b><i>contribution to the total</i><p>Marginal VaR times the size of the position. The components add up exactly to the portfolio VaR (Euler decomposition), so it is suitable for dividing the risk among desks or traders.</p></div>
  <div><b>Incremental VaR</b><i>effect of the whole position</i><p>The change in portfolio VaR if a position is added or removed completely. For large changes it is more accurate than marginal VaR.</p></div>
  <div><b>Volatility</b><i>standard deviation per unit of time</i><p>The standard deviation of the return per unit of time. In risk management we calculate with the daily standard deviation; annualised, $\sigma_{\text{year}} = \sigma_{\text{day}}\sqrt{250}$. It cannot be observed directly, it has to be estimated.</p></div>
  <div><b>EWMA</b><i>exponentially weighted moving average</i><p>Exponentially weighted moving average: in the variance estimate the weight of the squared return $k$ days ago is proportional to $\lambda^{k}$. RiskMetrics uses $\lambda = 0.94$ for daily data.</p></div>
  <div><b>GARCH(1.1)</b><i>generalized autoregressive conditional heteroskedasticity</i><p>An extension of EWMA with a long-term average variance: after a shock volatility rises and then reverts to the mean.</p></div>
  <div><b>Beta mapping</b><i>one factor: the index</i><p>Instead of many shares, we map the portfolio to a single risk factor, the market index: the return of the share ≈ $\beta$ × the return of the index. Simple, but it neglects idiosyncratic risk.</p></div>
</div>

<h3>A little history</h3>
<p>The matrix formula for the standard deviation of a portfolio comes from <b>Harry Markowitz</b>'s portfolio theory of 1952 (see the CAPM chapter). In risk management J.P. Morgan's <b>RiskMetrics</b> (1994) made it part of everyday work: the bank published the volatilities and correlations of several hundred market factors every day, estimated with EWMA, with the parameter $\lambda = 0.94$, which it found to give the best forecasts on average across markets. The <b>GARCH</b> model was published by Tim Bollerslev in 1986, building on the ARCH model of 1982 of his teacher, Robert Engle. Component VaR (Euler allocation) was made popular for dividing risk capital by Garman (1997) and Litterman in the late 1990s.</p>
<p>The $\sqrt{T}$ rule was officially allowed by the Basel rules of 1996 (10-day VaR = 1-day VaR × $\sqrt{10}$). In 1997 Diebold and his co-authors showed that with GARCH-type volatility this scaling can be misleading; the FRTB prescribes different horizons for factors of different liquidity.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Correlation is the key</strong><p>The joint VaR of two positions equals the sum of the individual VaRs only with perfect correlation. In every other case it is smaller; with negative correlation much smaller.</p></div>
  <div class="tile t2"><strong>Volatility changes</strong><p>Yesterday's estimate is not necessarily tomorrow's risk. Methods that give recent data more weight (EWMA, GARCH) signal faster when the market becomes stormy.</p></div>
  <div class="tile t3"><strong>√T holds only under assumptions</strong><p>With independent, identically distributed daily returns the variance grows linearly with time. With autocorrelation or changing volatility the risk over a longer horizon differs from this.</p></div>
</div>

<details class="derive"><summary>Derivation: the standard deviation of the portfolio, marginal and component VaR</summary>
<p>The return of the portfolio is the weighted average: $r_P = \sum_i w_i r_i = w^{\top} r$. The variance is a quadratic form in the weights, so</p>
$$\sigma_P^2 = \operatorname{Var}\Big(\sum_i w_i r_i\Big) = \sum_i\sum_j w_i w_j \operatorname{Cov}(r_i, r_j) = w^{\top}\Sigma\,w = (w\sigma)^{\top} R\,(w\sigma)$$
<p>where $w\sigma$ is the elementwise product (in the notation of the lecture $\sigma_V = \sqrt{w'\sigma' R\,w\sigma}$). In the delta-normal case (μ ≈ 0), VaR in forints is $\text{VaR}_P = z\,\sigma_P V = z\sqrt{v^{\top}\Sigma v}$, where $v$ is the vector of forint positions and $z = |N^{-1}(1-\alpha)|$.</p>
<p><b>Marginal VaR.</b> The derivative with respect to $v_i$:</p>
$$\frac{\partial\,\text{VaR}_P}{\partial v_i} = z\,\frac{(\Sigma v)_i}{\sqrt{v^{\top}\Sigma v}} = z\,\frac{\operatorname{Cov}(r_i, r_P)}{\sigma_P} = z\,\beta_i\,\sigma_P$$
<p>where $\beta_i = \operatorname{Cov}(r_i, r_P)/\sigma_P^2$ is the beta of asset $i$ relative to the portfolio.</p>
<p><b>Component VaR and Euler's theorem.</b> VaR is a homogeneous function of degree one of the positions ($\text{VaR}(\lambda v) = \lambda\,\text{VaR}(v)$), so by Euler's theorem</p>
$$\text{VaR}_P = \sum_i v_i\,\frac{\partial\,\text{VaR}_P}{\partial v_i} = \sum_i \text{CVaR}_i, \qquad \text{CVaR}_i = v_i\,z\,\beta_i\,\sigma_P$$
<p>The components add up exactly to the total VaR; a component can even be negative if the position hedges the rest of the portfolio.</p>
</details>

<h3>The assumptions of the method, and why they are needed</h3>
<div class="assume">
<p><b>1. The risk factor of a share position is its own price (or the index).</b> According to RiskMetrics the cash flow of a share is a simple spot position in the domestic currency; for a foreign share the exchange rate is also a risk factor. This makes it possible for the change in the value of the position to be linear in the return.</p>
<p><b>2. The returns are jointly normal.</b> Then the return of a portfolio with any weights is also normal, and VaR follows from the standard deviation of the portfolio with a single multiplier. For fat-tailed returns whose correlations jump in a crisis this underestimates risk.</p>
<p><b>3. The estimated covariance matrix describes tomorrow well.</b> This is why the estimation method matters (window length, weighting). The matrix has to be positive semidefinite, otherwise a portfolio with negative variance could “exist”; EWMA guarantees this if it is estimated with the same $\lambda$ everywhere.</p>
<p><b>4. For the $\sqrt{T}$ rule: independent, identically distributed daily returns with zero expected value.</b> Then the $T$-day variance is $T$ times the daily one. If daily returns are autocorrelated or volatility reverts to a mean, the scaled value is biased.</p>
<p><b>5. The composition of the portfolio does not change during the $T$ days.</b> In reality traders rearrange their positions daily, so 10-day VaR refers to a hypothetical, “frozen” portfolio.</p>
</div>
</section>

<section class="sec" id="t3-portfolio">
<h2><span class="num">1</span>VaR of a share portfolio: the matrix formula</h2>
<p>The delta-normal VaR of a position of $n$ different shares: the weights are $(w_1, w_2, \dots, w_n)$, where $w_i = V_i/V$. If the returns are normal, the return of the portfolio is also normal, and</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">With the covariance matrix</span>$$\text{VaR} = \text{multiplier}\cdot\sqrt{w^{\top}\Sigma\,w}$$</div>
  <div class="fcard"><span class="flabel">With the correlation matrix</span>$$\text{VaR} = \text{multiplier}\cdot\sqrt{(w\sigma)^{\top} R\,(w\sigma)}$$</div>
  <div class="fcard"><span class="flabel">Written out for two assets</span>$$\sigma_P^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2\rho\,w_1 w_2\sigma_1\sigma_2$$</div>
</div>
<p>The VaRs measured on the individual risk factors add up if and only if the factors are perfectly correlated: diversification can also reduce the maximum loss. The chart below calculates the fund manager example of the lecture (11 September 2012), and you can change the numbers of shares and the correlations:</p>
<div class="viz" id="viz-pv"></div>
</section>

<section class="sec" id="t3-bontas">
<h2><span class="num">2</span>Who adds how much? Marginal, component and incremental VaR</h2>
<p>It is not enough for the risk manager to know the total VaR: they also have to know how much each position adds, in order to be able to divide the limits and the capital and to know which position it helps most to reduce (question 4 of homework 1 is exactly this). The bottom bars of the chart above show the component VaRs: their sum is the portfolio VaR.</p>
<div class="tiles">
  <div class="tile t1"><strong>Marginal VaR</strong><p>$\partial\,\text{VaR}/\partial v_i = z\beta_i\sigma_P$: how much VaR increases if one more forint is invested. Reducing the position with the largest marginal VaR is the most efficient.</p></div>
  <div class="tile t2"><strong>Component VaR</strong><p>$v_i\cdot\partial\,\text{VaR}/\partial v_i$: a “fair” division of the total VaR; their sum is VaR. The component of a position with low correlation is small, that of a hedging position is negative.</p></div>
  <div class="tile t3"><strong>Incremental VaR</strong><p>$\text{VaR}(P) - \text{VaR}(P \setminus i)$: the effect of removing the position completely. For a large position it differs from component VaR, because VaR is not linear.</p></div>
</div>
</section>

<section class="sec" id="t3-beta">
<h2><span class="num">3</span>Mapping to an index: the beta method</h2>
<p>The question of the lecture: do we break share indices down into shares, or the other way round, do we map the shares to the index? With many shares it is difficult to estimate the full covariance matrix ($n(n+1)/2$ parameters for $n$ shares), so the single-index (Sharpe) model is often used:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Single-index model</span>$$r_i = \alpha_i + \beta_i r_M + \varepsilon_i \;\Rightarrow\; \sigma_i^2 = \beta_i^2\sigma_M^2 + \sigma_{\varepsilon i}^2$$</div>
  <div class="fcard"><span class="flabel">VaR with beta mapping</span>$$\text{VaR} \approx \text{multiplier}\cdot V\cdot\beta_P\,\sigma_M, \qquad \beta_P = \sum_i w_i\beta_i$$</div>
</div>
<p>The method neglects idiosyncratic risk ($\sigma_\varepsilon$). In a well-diversified portfolio this is small, because the idiosyncratic risks average out (the order of magnitude is $\sigma_\varepsilon^2/n$), but in a concentrated portfolio (for example 3 shares) it is a substantial underestimate.</p>
</section>

<section class="sec" id="t3-vol">
<h2><span class="num">4</span>Measuring volatility</h2>
<p>The most important input of VaR is the standard deviation. There are three main ways of estimating it:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Equal weighting (rolling window)</span>$$\sigma_n^2 = \frac{1}{m}\sum_{i=1}^{m} u_{n-i}^2$$<p>The squared returns of the last $m$ days with equal weights (μ ≈ 0 over a short horizon).</p></div>
  <div class="fcard"><span class="flabel">EWMA (RiskMetrics)</span>$$\sigma_n^2 = \lambda\,\sigma_{n-1}^2 + (1 - \lambda)\,u_{n-1}^2$$<p>Recursive: yesterday's estimate and yesterday's return are enough.</p></div>
  <div class="fcard"><span class="flabel">GARCH(1.1)</span>$$\sigma_n^2 = \gamma V_L + \alpha\,u_{n-1}^2 + \beta\,\sigma_{n-1}^2$$<p>$\gamma + \alpha + \beta = 1$; $V_L$ is the long-term variance, towards which the estimate reverts.</p></div>
</div>
<p>The weakness of equal weighting is the “ghost effect”: a large shock stays in with full weight for $m$ days, then drops out from one day to the next, and the estimate suddenly falls. EWMA forgets it smoothly, exponentially. In the chart below you can compare the estimates on a <b>simulated</b> time series whose true volatility is known (calm period, crisis, decline):</p>
<div class="viz" id="viz-vol"></div>
</section>

<section class="sec" id="t3-skala">
<h2><span class="num">5</span>Scaling volatility over time</h2>
<p>The table of the lecture gives a 95% VaR of 2.0% over 1 day and 6.3% over 10 days for the MOL–OTP–Richter portfolio: $2.0\%\cdot\sqrt{10} = 6.3\%$. This is correct only if the method is delta-normal, we calculate with 1-day returns, and the returns of consecutive days are independent; in every other case the $T$-day returns have to be calculated directly.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Independent days</span>$$\operatorname{Var}\Big(\sum_{t=1}^{T} r_t\Big) = T\sigma^2 \;\Rightarrow\; \sigma_T = \sigma\sqrt{T}$$</div>
  <div class="fcard"><span class="flabel">First-order autocorrelation ρ</span>$$\sigma_T^2 = \sigma^2\Big[T + 2\sum_{k=1}^{T-1}(T - k)\rho^{k}\Big]$$</div>
  <div class="fcard"><span class="flabel">GARCH forecast</span>$$E[\sigma_{n+k}^2] = V_L + (\alpha + \beta)^{k}\left(\sigma_n^2 - V_L\right)$$</div>
</div>
<div class="viz" id="viz-scale"></div>
</section>

<section class="sec" id="t3-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “Portfolio VaR is the sum of the individual VaRs.”</b><p class="ok">✓ Only if $\rho = 1$. In general it is smaller; the difference is the diversification benefit.</p></div>
  <div class="bad"><b>✗ Multiplying the correlation matrix by the weights without the standard deviations.</b><p class="ok">✓ $(w\sigma)^{\top}R(w\sigma)$ or $w^{\top}\Sigma w$, where $\Sigma = DRD$.</p></div>
  <div class="bad"><b>✗ Expecting the sum of component VaRs to differ from the total VaR.</b><p class="ok">✓ By Euler's theorem they are exactly equal; the marginal VaRs, however, do not add up to it.</p></div>
  <div class="bad"><b>✗ Interpreting the λ of EWMA the wrong way round.</b><p class="ok">✓ A larger $\lambda$ = slower forgetting, a smoother estimate that reacts late. A smaller $\lambda$ = faster reaction, more noise.</p></div>
  <div class="bad"><b>✗ The √T rule for historical or nonlinear VaR.</b><p class="ok">✓ Only for the delta-normal method with independent daily returns; otherwise calculate with T-day returns.</p></div>
</div>
</section>

<section class="sec" id="t3-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>Two share positions: HUF 6 million (daily standard deviation 2%) and HUF 4 million (daily standard deviation 1.5%), correlation 0.3. What is the 1-day 99% VaR?</summary>
<div class="ans">$w = (0.6;\ 0.4)$. $\sigma_P^2 = 0.36\cdot 0.0004 + 0.16\cdot 0.000225 + 2\cdot 0.3\cdot 0.6\cdot 0.4\cdot 0.02\cdot 0.015 = 0.000144 + 0.000036 + 0.0000432 = 0.0002232$, $\sigma_P = 1.494\%$. VaR in HUF: $= 2.326\cdot 1.494\%\cdot 10{,}000{,}000 = 347{,}500$. Sum of the individual VaRs in HUF: $279{,}100 + 139{,}600 = 418{,}700$.</div></details>
<details><summary>Yesterday the EWMA estimate was a daily standard deviation of 1.2%, and yesterday's return was −3%. What is today's estimate with λ = 0.94?</summary>
<div class="ans">$\sigma_n^2 = 0.94\cdot 0.012^2 + 0.06\cdot 0.03^2 = 0.00013536 + 0.000054 = 0.00018936$, $\sigma_n = 1.376\%$.</div></details>
<details><summary>GARCH(1,1): ω = 0.000002, α = 0.13, β = 0.86. What is the long-term daily volatility?</summary>
<div class="ans">$V_L = \omega/(1 - \alpha - \beta) = 0.000002/0.01 = 0.0002$, so $\sigma_L = 1.414\%$ a day (about 22.4% annualised).</div></details>
<details><summary>The first-order autocorrelation of daily returns is 0.2 (and ρᵏ at lag k). How many times the daily standard deviation is the 10-day one, and how large is our error with √10?</summary>
<div class="ans">$\sigma_{10}^2/\sigma^2 = 10 + 2\sum_{k=1}^{9}(10-k)0.2^k = 10 + 2\cdot 2.188 = 14.38$, so $\sqrt{14.38} = 3.79$ times, compared with $\sqrt{10} = 3.16$: the √T rule underestimates by about 17%.</div></details>
<details><summary>Why can the component VaR of a position be negative?</summary>
<div class="ans">If the return of the position is negatively correlated with the return of the portfolio (for example a short position in a correlated share, or a hedge), then its beta relative to the portfolio is negative, and increasing it reduces VaR.</div></details>
</div>
</section>
`;

  // ---------- 1. Portfólió VaR és bontás ----------
  function vizPV(root) {
    const f = frame(root, 'The fund manager\'s portfolio: individual and portfolio VaR, contributions', 'Initial data: prices of 11 September 2012, daily standard deviations and correlations from the lecture.');
    const S = [18100, 3969, 39000], SD = [0.02, 0.022, 0.0114], NM = ['MOL', 'OTP', 'Richter'];
    const nMol = slider(f.ctr, { label: 'MOL shares', min: -40, max: 120, step: 1, value: 38, format: n0 }, upd);
    const nOtp = slider(f.ctr, { label: 'OTP shares', min: -150, max: 400, step: 5, value: 110, format: n0 }, upd);
    const nRic = slider(f.ctr, { label: 'Richter shares', min: -30, max: 80, step: 1, value: 27, format: n0 }, upd);
    const r12 = slider(f.ctr, { label: 'ρ MOL–OTP', min: -0.9, max: 0.99, step: 0.01, value: 0.48, format: n2 }, upd);
    const r13 = slider(f.ctr, { label: 'ρ MOL–Richter', min: -0.9, max: 0.99, step: 0.01, value: 0.30, format: n2 }, upd);
    const r23 = slider(f.ctr, { label: 'ρ OTP–Richter', min: -0.9, max: 0.99, step: 0.01, value: 0.19, format: n2 }, upd);
    let conf = 0.95, T = 1;
    const box = document.createElement('div'); box.className = 'controls';
    [['95%, 1 day', 0.95, 1], ['99%, 10 days', 0.99, 10], ['99%, 20 days', 0.99, 20]].forEach(([l, a, t], i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 0 ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { conf = a; T = t; [...box.children].forEach(x => x.classList.toggle('on', x === b)); upd(); }); box.appendChild(b); });
    f.ctr.before(box);
    function upd() {
      const N = [nMol.value, nOtp.value, nRic.value], v = N.map((n, i) => n * S[i]), V = v.reduce((a, b) => a + b, 0);
      const R = [[1, r12.value, r13.value], [r12.value, 1, r23.value], [r13.value, r23.value, 1]];
      const Sig = R.map((row, i) => row.map((r, j) => r * SD[i] * SD[j]));
      const Sv = Sig.map(row => row.reduce((a, s, j) => a + s * v[j], 0)), varP = v.reduce((a, x, i) => a + x * Sv[i], 0);
      const z = -normInv(1 - conf), st = Math.sqrt(T);
      if (varP <= 0) { f.plot.innerHTML = '<p class="small">The given correlations contradict each other (the matrix is not positive semidefinite): the variance of some portfolio would be negative. Change the correlations!</p>'; f.out.innerHTML = ''; explain(f.calc, null, [['A valid correlation matrix is needed.', null]]); return; }
      const sP = Math.sqrt(varP), VaRP = z * sP * st, ind = v.map((x, i) => z * Math.abs(x) * SD[i] * st), sum = ind.reduce((a, b) => a + b, 0);
      const marg = Sv.map(s => z * s / sP * st), comp = v.map((x, i) => x * marg[i]);
      const incr = [0, 1, 2].map(k => { const vv = v.map((x, i) => i === k ? 0 : x); let q = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q += vv[i] * vv[j] * Sig[i][j]; return VaRP - z * Math.sqrt(Math.max(q, 0)) * st; });
      const mx = Math.max(sum, VaRP) * 1.02;
      f.plot.innerHTML = `<div class="dbars">${NM.map((n, i) => dbar(`${n}: individual VaR`, ind[i], mx, ft(ind[i]) + ' HUF')).join('')}${dbar('Sum of individual VaRs', sum, mx, ft(sum) + ' HUF', true)}${dbar('Portfolio VaR', VaRP, mx, ft(VaRP) + ' HUF', true)}
        ${NM.map((n, i) => dbar(`${n}: component VaR`, comp[i], mx, ft(comp[i]) + ' HUF')).join('')}${dbar('Sum of the components', comp.reduce((a, b) => a + b, 0), mx, ft(comp.reduce((a, b) => a + b, 0)) + ' HUF', true)}</div>`;
      f.out.innerHTML = `<span>Portfolio value: <b>HUF ${ft(V)}</b></span><span>Daily standard deviation: <b>${p2(sP / Math.abs(V))}</b></span><span>Diversification benefit: <b>HUF ${ft(sum - VaRP)}</b></span><span>Largest marginal VaR: <b>${NM[marg.indexOf(Math.max(...marg))]}</b> (${n3(Math.max(...marg))} HUF/HUF)</span>${conf === 0.99 && T === 10 ? `<span>${VaRP > 150000 ? 'The limit of HUF 150 thousand is exceeded.' : 'Below the limit of HUF 150 thousand.'}</span>` : ''}`;
      const w = v.map(x => x / V);
      explain(f.calc, null, [
        ['The value and weight of the positions:', String.raw`v = (${v.map(FT).join(';\ ')}) \text{ HUF}, \quad V = ${FT(V)}, \quad w = (${w.map(x => F(x, 3)).join(';\ ')})`],
        ['The weighted vector of standard deviations (\\(w_i\\sigma_i\\)) and the standard deviation of the portfolio with the correlation matrix:', String.raw`w\sigma = (${w.map((x, i) => F(x * SD[i] * 100, 3)).join(';\ ')})\%, \qquad \sigma_P = \sqrt{(w\sigma)^{\top}R\,(w\sigma)} = ${Pc(sP / Math.abs(V), 3)}`],
        ['Portfolio VaR (multiplier × value × standard deviation × \\(\\sqrt{T}\\)):', String.raw`\text{VaR}_P = ${F(z, 3)}\cdot ${FT(V)}\cdot ${Pc(sP / Math.abs(V), 3)}\cdot\sqrt{${T}} = ${FT(VaRP)} \text{ HUF}`],
        ['The individual VaRs (as if we held each position separately) and their sum; the difference is diversification:', String.raw`\sum_i z\,|v_i|\,\sigma_i\sqrt{T} = ${ind.map(FT).join(' + ')} = ${FT(sum)} \text{ HUF}`],
        ['Marginal VaR: \\(z\\,(\\Sigma v)_i/\\sigma_P\\cdot\\sqrt{T}\\), per forint; component VaR is the product of this and the position, and their sum is the portfolio VaR:', String.raw`\text{MVaR} = (${marg.map(x => F(x, 4)).join(';\ ')}), \quad \text{CVaR} = (${comp.map(FT).join(';\ ')}), \quad \textstyle\sum = ${FT(comp.reduce((a, b) => a + b, 0))}`],
        ['Incremental VaR: how much VaR would fall if we removed the position completely. It differs from component VaR, because VaR is not linear in the positions:', String.raw`\text{IVaR} = (${incr.map(FT).join(';\ ')}) \text{ HUF}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Volatilitásbecslés ----------
  function vizVol(root) {
    const f = frame(root, 'Volatility estimates on a simulated time series', 'The grey line is the true daily volatility (known in the simulation): a calm period, a crisis from day 300, then a slow decline.');
    const m = slider(f.ctr, { label: 'Window length m (equal weights)', min: 20, max: 250, step: 10, value: 100, format: n0 }, upd);
    const lam = slider(f.ctr, { label: 'EWMA λ', min: 0.8, max: 0.995, step: 0.005, value: 0.94, format: n3 }, upd);
    const N = 700, g = rng(5), TRUE = [], U = [];
    for (let t = 0; t < N; t++) { const s = t < 300 ? 0.01 : t < 330 ? 0.035 : 0.01 + 0.025 * Math.exp(-(t - 330) / 80); TRUE.push(s); U.push(s * normal(g)); }
    // GARCH(1,1) rögzített paraméterekkel
    const ga = 0.1, gb = 0.88, VL = 0.000144, gw = (1 - ga - gb) * VL;
    function upd() {
      const M = m.value, L = lam.value, eq = [], ew = [], gr = [];
      let s2 = U.slice(0, 30).reduce((a, u) => a + u * u, 0) / 30, h = s2;
      for (let t = 0; t < N; t++) {
        if (t >= M) { let s = 0; for (let i = 1; i <= M; i++) s += U[t - i] ** 2; eq.push([t, Math.sqrt(s / M)]); }
        if (t > 0) { s2 = L * s2 + (1 - L) * U[t - 1] ** 2; h = gw + ga * U[t - 1] ** 2 + gb * h; }
        ew.push([t, Math.sqrt(s2)]); gr.push([t, Math.sqrt(h)]);
      }
      const err = arr => { const d = arr.map(([t, v]) => Math.abs(v - TRUE[t])); return d.reduce((a, b) => a + b, 0) / d.length; };
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, N], label: 'Day', format: n0 },
        y: { domain: [0, 0.05], label: 'Daily volatility', format: p1 },
        legend: [{ label: 'True', color: MUTED }, { label: `Equal weights (m = ${M})`, color: C2 }, { label: `EWMA (λ = ${n3(L)})`, color: C1 }, { label: 'GARCH(1.1)', color: C4 }],
        series: [{ type: 'line', data: TRUE.map((v, t) => [t, v]), color: MUTED, width: 2, dash: '5 4', name: 'True' }, { type: 'line', data: eq, color: C2, width: 2, name: 'Equal weights' },
          { type: 'line', data: ew, color: C1, width: 2, name: 'EWMA' }, { type: 'line', data: gr, color: C4, width: 1.6, name: 'GARCH' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>Day ${n0(p[0])}.<br>${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>Mean absolute error: equal weights <b>${p2(err(eq))}</b></span><span>EWMA <b>${p2(err(ew))}</b></span><span>GARCH <b>${p2(err(gr))}</b></span>`;
      const t0 = 340;
      explain(f.calc, null, [
        ['<b>Equal weights.</b> The average of the squared returns of the last \\(m\\) days. The effect of the crisis builds in slowly, then suddenly “drops out” exactly \\(m\\) days after the crisis (ghost effect):', String.raw`\sigma_{${t0}} = \sqrt{\frac{1}{${M}}\sum_{i=1}^{${M}} u_{${t0} - i}^2} = ${Pc(eq.find(x => x[0] === t0) ? eq.find(x => x[0] === t0)[1] : NaN, 3)}`],
        ['<b>EWMA.</b> Recursive update: yesterday\'s estimate with weight \\(\\lambda\\), yesterday\'s squared return with weight \\(1-\\lambda\\). The weight of the squared return \\(k\\) days ago is \\((1-\\lambda)\\lambda^{k-1}\\):', String.raw`\sigma_n^2 = ${F(L, 3)}\,\sigma_{n-1}^2 + ${F(1 - L, 3)}\,u_{n-1}^2 \qquad \sigma_{${t0}} = ${Pc(ew[t0][1], 3)}`],
        ['The “half-life” of the weights: after this many days an observation counts half as much as the most recent one:', String.raw`\lambda^{k} = 0.5 \;\Rightarrow\; k = \frac{\ln 0.5}{\ln ${F(L, 3)}} = ${F(Math.log(0.5) / Math.log(L), 1)} \text{ days}`],
        ['<b>GARCH(1,1)</b> here with fixed parameters (\\(\\alpha = 0.10\\), \\(\\beta = 0.88\\), long-term daily volatility 1.2%). The difference from EWMA is the term \\(\\gamma V_L\\): after a shock the estimate reverts to the long-term level.', String.raw`\sigma_n^2 = ${F(gw * 1e6, 3)}\cdot 10^{-6} + 0.10\,u_{n-1}^2 + 0.88\,\sigma_{n-1}^2 \qquad \sigma_{${t0}} = ${Pc(gr[t0][1], 3)}`],
        ['A small \\(\\lambda\\) or a short window reacts fast but is noisy; a large \\(\\lambda\\) or a long window is smooth but lags. The RiskMetrics value of 0.94 is a good compromise for daily data.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Skálázás ----------
  function vizScale(root) {
    const f = frame(root, 'How many times the daily standard deviation is the T-day one?', 'Comparison of the √T rule (dashed) with autocorrelated returns and with a GARCH forecast.');
    const rho = slider(f.ctr, { label: 'First-order autocorrelation ρ', min: -0.5, max: 0.5, step: 0.01, value: 0.15, format: n2 }, upd);
    const cur = slider(f.ctr, { label: 'Today\'s volatility relative to the long-term level (GARCH)', min: 0.5, max: 3, step: 0.05, value: 2, format: v => n2(v) + '×' }, upd);
    const per = slider(f.ctr, { label: 'α + β (perzisztencia)', min: 0.8, max: 0.999, step: 0.001, value: 0.97, format: n3 }, upd);
    function upd() {
      const r = rho.value, c = cur.value, ab = per.value, Ts = Array.from({ length: 60 }, (_, i) => i + 1);
      const ac = T => { let s = T; for (let k = 1; k < T; k++) s += 2 * (T - k) * Math.pow(r, k); return Math.sqrt(Math.max(s, 0)); };
      const gh = T => { let s = 0; for (let k = 0; k < T; k++) s += 1 + Math.pow(ab, k) * (c * c - 1); return Math.sqrt(s) / c; }; // a mai napi szórás egységében
      const gL = T => { let s = 0; for (let k = 0; k < T; k++) s += 1 + Math.pow(ab, k) * (c * c - 1); return Math.sqrt(s); }; // a hosszú távú napi szórás egységében
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [1, 60], label: 'Horizon T (days)', format: n0 },
        y: { domain: [0, Math.max(ac(60), gh(60), Math.sqrt(60)) * 1.08], label: 'σ_T / σ_1 (multiplier)', format: n1 },
        legend: [{ label: '√T (independent days)', color: MUTED }, { label: `Autocorrelation ρ = ${n2(r)}`, color: C1 }, { label: 'GARCH, scaled from today\'s standard deviation', color: C4 }],
        series: [{ type: 'line', data: Ts.map(T => [T, Math.sqrt(T)]), color: MUTED, width: 2, dash: '6 4', name: '√T' }, { type: 'line', data: Ts.map(T => [T, ac(T)]), color: C1, width: 2.5, name: 'Autocorrelated' },
          { type: 'line', data: Ts.map(T => [T, gh(T)]), color: C4, width: 2.5, name: 'GARCH' }, { type: 'vline', value: 10, color: C2, dash: '3 3' }],
        labels: [{ x: 10, y: Math.sqrt(10), text: `√10 = ${n2(Math.sqrt(10))}`, dx: 8, dy: -10, anchor: 'start' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>T = ${n0(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>For 10 days: √T = <b>${n2(Math.sqrt(10))}</b></span><span>autocorrelated: <b>${n2(ac(10))}</b> (${ac(10) > Math.sqrt(10) ? '+' : ''}${p0(ac(10) / Math.sqrt(10) - 1)})</span><span>GARCH: <b>${n2(gh(10))}</b> (${gh(10) > Math.sqrt(10) ? '+' : ''}${p0(gh(10) / Math.sqrt(10) - 1)})</span>`;
      let sum = 0; for (let k = 1; k < 10; k++) sum += (10 - k) * Math.pow(r, k);
      explain(f.calc, null, [
        ['With independent days the variance of the \\(T\\)-day return is the sum of the daily variances:', String.raw`\sigma_{10} = \sigma_1\sqrt{10} = ${F(Math.sqrt(10), 3)}\,\sigma_1`],
        ['With first-order autocorrelation the covariance of returns \\(k\\) days apart is \\(\\rho^{k}\\sigma^2\\), and there are \\(T-k\\) such pairs (in both orders):', String.raw`\frac{\sigma_{10}^2}{\sigma^2} = 10 + 2\sum_{k=1}^{9}(10 - k)\,${FP(r)}^{k} = 10 + 2\cdot ${F(sum, 3)} = ${F(10 + 2 * sum, 3)} \;\Rightarrow\; \frac{\sigma_{10}}{\sigma_1} = ${F(ac(10), 3)}`],
        ['With positive autocorrelation (trends, momentum) √T underestimates, with negative autocorrelation (mean reversion) it overestimates.', null],
        ['In the case of GARCH the expected values of future daily variances are pulled from today\'s level towards the long-term one; the \\(T\\)-day variance is the sum of these. If today\'s volatility relative to the long-term level is ' + n2(c) + ' times:', String.raw`\sigma_{10}^2 = \sum_{k=0}^{9}\Big[V_L + ${F(ab, 3)}^{k}\big(\sigma_n^2 - V_L\big)\Big] \;\Rightarrow\; \frac{\sigma_{10}}{\sigma_n} = ${F(gh(10), 3)}, \quad \frac{\sigma_{10}}{\sigma_L} = ${F(gL(10), 3)}`],
        ['If the market is stormy today (today\'s standard deviation is above the long-term one), scaling today\'s standard deviation by √T overestimates the 10-day risk, because volatility is expected to decline; in a calm market the opposite is true, it underestimates.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t03'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        w: ['Weight vector (w)', 'The shares of the positions in the value of the portfolio: wᵢ = Vᵢ/V.'], Sigma: ['Covariance matrix (Σ)', 'Σᵢⱼ = ρᵢⱼσᵢσⱼ; the variances are on its diagonal.'],
        Rm: ['Correlation matrix (R)', '1s on the diagonal, pairwise correlations elsewhere.'], V: ['Portfolio value (V)', 'The total value of the positions in forints.'],
        v: ['Forint positions (v)', 'The forint value of the individual positions: vᵢ = Nᵢ·Sᵢ.'], u: ['Daily return (u)', 'The daily (log) return; variance estimation uses its square.'],
        lam: ['λ (lambda)', 'EWMA parameter: the weight of yesterday\'s variance estimate (RiskMetrics: 0.94).'], VL: ['V_L', 'Long-term (unconditional) variance in GARCH.'],
        gam: ['γ (gamma)', 'The weight of the long-term variance in GARCH(1,1): γ = 1 − α − β.'], T: ['Horizon (T)', 'Napokban.'], z: ['Multiplier (z)', '|N⁻¹(1 − α)|: 1.645 (95%) or 2.326 (99%).'],
        beta: ['Beta (β)', 'The sensitivity of the asset to the return of the market (index), or to the return of the portfolio.'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{])w(?![A-Za-z_])`, 'w'], [String.raw`\\Sigma(?![A-Za-z])`, 'Sigma'], [String.raw`(?<![A-Za-z\\{])V_L`, 'VL'], [String.raw`(?<![A-Za-z\\{])v(?![A-Za-z])`, 'v'],
        [String.raw`(?<![A-Za-z\\{])u_(?:\{[^}]*\}|[A-Za-z0-9])`, 'u'], [String.raw`\\lambda(?![A-Za-z])`, 'lam'], [String.raw`\\gamma(?![A-Za-z])`, 'gam'],
      ],
      terms: [
        ['marginal VaR', 'Marginal VaR', 'The derivative of VaR with respect to a position: z·βᵢ·σ_P.'], ['component VaR', 'Component VaR', 'The product of the position and marginal VaR; their sum is the total VaR.'],
        ['incremental VaR', 'Incremental VaR', 'The change in VaR when a position is removed completely.'], ['diversification', 'Diversification', 'The reduction of risk because of imperfect correlation.'],
        ['EWMA', 'EWMA', 'Exponentially weighted moving average: σ²ₙ = λσ²ₙ₋₁ + (1 − λ)u²ₙ₋₁.'], ['GARCH', 'GARCH(1.1)', 'σ²ₙ = γV_L + αu²ₙ₋₁ + βσ²ₙ₋₁; volatility reverts to the long-term level.'],
        ['RiskMetrics', 'RiskMetrics', 'J.P. Morgan\'s VaR methodology of 1994; EWMA λ = 0.94.'], ['autocorrelation', 'Autocorrelation', 'The correlation of a time series with its own lagged values.'],
        ['ghost effect', 'Ghost effect', 'With equal weighting, the sudden departure of an old shock from the window.'], ['beta mapping', 'Beta mapping', 'Mapping shares to the market index with their betas.'],
        ['Euler', 'Euler decomposition', 'Writing a homogeneous function of degree one as the weighted sum of its partial derivatives.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizPV(c.querySelector('#viz-pv')); vizVol(c.querySelector('#viz-vol')); vizScale(c.querySelector('#viz-scale'));
      wireJumps(c);
    },
  };
})();
