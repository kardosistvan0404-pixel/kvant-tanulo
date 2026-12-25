/* English version of js/topics/pkk-t02.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, rng, normal, normInv, normCdf, normPdf } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);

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
  function histo(xs, lo, hi, bins, wts) {
    const w = (hi - lo) / bins, c = new Array(bins).fill(0), tot = wts ? wts.reduce((a, b) => a + b, 0) : xs.length;
    xs.forEach((x, i) => { const k = Math.floor((x - lo) / w); if (k >= 0 && k < bins) c[k] += wts ? wts[i] : 1; });
    const pts = []; c.forEach((n, k) => { const h = n / (tot * w); pts.push([lo + k * w, h], [lo + (k + 1) * w, h]); });
    return { pts: [[lo, 0]].concat(pts, [[hi, 0]]), max: Math.max(...c) / (tot * w) };
  }
  // súlyozott alsó kvantilis: a legkisebb értékektől halmozzuk a súlyt
  function wq(xs, ws, p) {
    const idx = xs.map((x, i) => i).sort((a, b) => xs[a] - xs[b]); const tot = ws.reduce((a, b) => a + b, 0); let acc = 0;
    for (const i of idx) { acc += ws[i] / tot; if (acc >= p) return xs[i]; } return xs[idx[idx.length - 1]];
  }
  const q = (arr, p) => { const s = arr.slice().sort((a, b) => a - b); return s[Math.max(0, Math.min(s.length - 1, Math.floor(p * s.length)))]; };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 2</p>
  <h1>Risk measures and value at risk (VaR)</h1>
  <p class="hero-lead">How can we compress into a single number how much a bank may lose on a position? This topic shows what we expect of a good risk measure, why VaR does not meet all of these expectations, what expected shortfall improves, and with what methods VaR can be calculated in practice.</p>
  <div class="hero-formula">$$P\big(\Delta V < -\text{VaR}\big) = 1 - \htmlClass{c-beta}{\alpha} \qquad \text{VaR} = \text{Multiplier}\cdot\text{Position size}\cdot\htmlClass{c-prem}{\sigma}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>confidence level (95%, 99%)</span><span><i class="c-prem-bg"></i>standard deviation of the return over horizon τ</span></div>
  </div>
  <ol class="story">
    <li><a href="#t2-mertek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 H110" stroke="currentColor" stroke-width="2"/><path d="M24 56 V22 M60 56 V10 M96 56 V34" stroke="var(--hero-accent)" stroke-width="6"/></svg><b>1. Risk measures</b><span>Standard deviation, VaR, ES</span></a></li>
    <li><a href="#t2-koherens"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="14" width="40" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="70" y="14" width="40" height="36" rx="5" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M56 32 H64" stroke="currentColor" stroke-width="2.5"/></svg><b>2. Coherence</b><span>Subadditivity</span></a></li>
    <li><a href="#t2-var"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C30 56 40 8 60 8 C80 8 90 56 112 56" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 56 C18 56 22 50 28 44 V56 Z" fill="var(--hero-accent)"/></svg><b>3. VaR of one asset</b><span>Delta-normal</span></a></li>
    <li><a href="#t2-modszerek"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="10" y="40" width="10" height="16"/><rect x="24" y="26" width="10" height="30"/><rect x="38" y="12" width="10" height="44"/><rect x="52" y="20" width="10" height="36"/><rect x="66" y="34" width="10" height="22"/><rect x="80" y="44" width="10" height="12"/></g></svg><b>4. Methods</b><span>Historical, MC</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t2-hatter">Theory</a><a href="#t2-mertek">Risk measures</a><a href="#t2-koherens">Coherent measures</a><a href="#t2-var">VaR of one asset</a> <a href="#t2-modszerek">Methods</a><a href="#t2-folyamat">VaR in the bank</a><a href="#t2-hibak">Mistakes</a><a href="#t2-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears.</p>

<section class="sec" id="t2-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Market risk</b><i>risk from price changes</i><p>The possibility that the value of a position falls because of an unfavourable change in market prices (share prices, interest rates, exchange rates, commodity prices). It is the main risk of the trading book of banks.</p></div>
  <div><b>Trading book</b><i>positions held for trading</i><p>The positions that the bank holds for short-term resale, price gains or hedging, and values at market prices daily. Unlike for the banking book (loans, assets held to maturity), market risk capital has to be held for all of these.</p></div>
  <div><b>Risk measure</b><i>one number for the risk</i><p>A function that assigns a single number, the amount of risk, to the distribution of the future value (or loss) of a position. Capital requirements and limits are calculated from it. Examples: standard deviation, VaR, expected shortfall.</p></div>
  <div><b>Quantile</b><i>percentile</i><p>The $p$-quantile of the distribution is the value below which we get a value with probability $p$. VaR is the negative of the lower $(1-\alpha)$-quantile of the P/L distribution.</p></div>
  <div><b>Confidence level and horizon</b><i>α, τ</i><p>The two parameters of VaR. The confidence level ($\alpha$, for example 99%) says with what probability we do not exceed VaR; the horizon ($\tau$, for example 10 days) says over what time. In the Basel internal models these were 99% and 10 days.</p></div>
  <div><b>P/L</b><i>profit and loss</i><p>The change in the value of the position over the horizon examined: $\Delta V = V_{t+\tau} - V_t$. Positive is a profit, negative a loss. Risk measurement is about the distribution of this.</p></div>
  <div><b>Normal business conditions</b><i>normal market conditions</i><p>VaR assumes that the market works in the usual way: the position does not change over the horizon and can be valued in a liquid market. In a crisis, when this does not hold, VaR says nothing; stress tests serve this purpose.</p></div>
  <div><b>Expected shortfall</b><i>ES, CVaR</i><p>The average of the losses larger than VaR: if the “bad” case with probability $(1-\alpha)$ has already happened, how large is the expected loss. It also takes the shape of the tail into account.</p></div>
  <div><b>Bootstrap</b><i>bootstrap</i><p>Statistical resampling: we draw at random with replacement from the observed data and build new samples from the draws. In this way we get scenarios from the actual (not an assumed) distribution.</p></div>
  <div><b>Backtesting</b><i>checking the model</i><p>Checking how many times actual losses exceeded VaR in the past. For a 99% VaR, 2.5 exceedances are expected on average in 250 days; many more indicate a weakness of the model.</p></div>
</div>

<h3>A little history</h3>
<p>VaR was born at J.P. Morgan: according to legend, in the late 1980s chief executive Dennis Weatherstone asked for a single page every day at 4:15 p.m. telling him how much the bank could lose in the next 24 hours. This became the <b>“4:15 report”</b>, and then in 1994 the publicly released <b>RiskMetrics</b> methodology, which made delta-normal VaR and the estimation of covariance matrices an industry standard. In 1996 (Market Risk Amendment) the Basel Committee allowed banks to calculate the capital requirement for market risk with an internal VaR model (99%, 10 days, with a multiplier of at least three).</p>
<p>The theoretical shortcoming of VaR was set out in the paper of <b>Artzner, Delbaen, Eber and Heath</b> of 1999 (<i>Coherent Measures of Risk</i>): they specified what properties we expect of a “good” risk measure and showed that VaR is not subadditive. Expected shortfall was made popular as a coherent alternative by Acerbi and Tasche (2002). After the crisis of 2008, in the <b>FRTB</b> (Fundamental Review of the Trading Book), the Basel Committee moved from 99% VaR to 97.5% expected shortfall in the trading book.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>VaR is a quantile</strong><p>“What is the most we can lose tomorrow with 99% probability?” It does not say how large the loss is in the remaining 1%.</p></div>
  <div class="tile t2"><strong>ES is the average of the tail</strong><p>The average loss of the cases worse than VaR. It is coherent, so it never penalises diversification.</p></div>
  <div class="tile t3"><strong>The method is about the distribution</strong><p>The delta-normal, historical and Monte Carlo methods differ in where they take the future distribution of the risk factors from: a formula, the past, or a simulation.</p></div>
</div>

<details class="derive"><summary>Derivation: the formula of expected shortfall for the normal distribution (extra-credit problem)</summary>
<p><b>1. VaR transforms with the parameters.</b> If $X \sim N(\mu, \sigma)$, then $X = \mu + \sigma Z$, where $Z \sim N(0,1)$. Because $x \mapsto \mu + \sigma x$ is increasing, quantiles transform in the same way: $q_p(X) = \mu + \sigma\,q_p(Z) = \mu + \sigma N^{-1}(p)$. So does the conditional expected value: $E[X \mid X \le q_p(X)] = \mu + \sigma\,E[Z \mid Z \le N^{-1}(p)]$.</p>
<p><b>2. The mean of the lower tail of the standard normal.</b> Let $y = N^{-1}(1-\alpha)$ (a negative number). Because $\varphi'(z) = -z\varphi(z)$:</p>
$$E[Z \mid Z \le y] = \frac{1}{1-\alpha}\int_{-\infty}^{y} z\,\varphi(z)\,dz = \frac{1}{1-\alpha}\Big[-\varphi(z)\Big]_{-\infty}^{y} = -\frac{\varphi(y)}{1-\alpha} = -\frac{e^{-y^2/2}}{\sqrt{2\pi}\,(1-\alpha)}$$
<p><b>3. The general formula</b> (in the form of the formula sheet, on the scale of returns, where the mean of the tail is negative):</p>
$$ES = \mu - \sigma\,\frac{e^{-Y^2/2}}{\sqrt{2\pi}\,(1-\alpha)}, \qquad Y = N^{-1}(1-\alpha)$$
<p>At 99% $Y = -2.326$, and $\varphi(Y)/(1-\alpha) = 0.02665/0.01 = 2.665$: the normal ES at 99% is 2.665 standard deviations, VaR is 2.326. At 97.5% ES is $2.338$ standard deviations, almost exactly the 99% VaR; this is why this level was chosen in the FRTB.</p>
</details>

<h3>The assumptions of VaR, and why they are needed</h3>
<div class="assume">
<p><b>1. The position does not change over the horizon.</b> VaR measures the risk of a given, “frozen” portfolio. If the trader rearranges the positions during the day, the measured risk is no longer the true one; this is why VaR over a longer (10-day) horizon is also calculated for today's position.</p>
<p><b>2. Normal business conditions and a liquid market.</b> We assume that the position can be valued at the market price and closed if necessary. In an illiquid market the actual loss can be larger, because it is possible to sell only at a discount.</p>
<p><b>3. The past characterises the future well.</b> Every method estimates from past data (standard deviation, correlation or the distribution itself). If the market regime changes, the estimate becomes outdated; this is why backtesting and stress testing are needed.</p>
<p><b>4. In the delta-normal method: normal returns and a linear position.</b> Then P/L is also normal, and VaR depends only on the standard deviation. For fat-tailed returns this underestimates risk, and for options (nonlinear positions) it can be wrong.</p>
<p><b>5. For scaling over time (the $\sqrt{\tau}$ rule): independent, identically distributed daily returns.</b> Only then is the $\tau$-day standard deviation $\sqrt{\tau}$ times the daily one. If returns are autocorrelated or volatility changes, the scaled VaR is biased; in every other case the $\tau$-day returns have to be calculated directly.</p>
</div>
</section>

<section class="sec" id="t2-mertek">
<h2><span class="num">1</span>Risk and risk measures</h2>
<p>Several numbers can be used to measure risk, and each captures something different in the distribution:</p>
<div class="tiles">
  <div class="tile t1"><strong>Standard deviation (volatility)</strong><p>The full width of the distribution; it penalises upward and downward moves equally. Simple, but not a measure of loss, and with fat tails it says little about extreme cases.</p></div>
  <div class="tile t2"><strong>Value at risk (VaR)</strong><p>The lower quantile of the P/L distribution: $\text{VaR}_{\alpha} = -F^{-1}(1-\alpha)$. Easy to communicate (“with 99% probability at most this much in 10 days”), but it says nothing about the shape of the tail.</p></div>
  <div class="tile t3"><strong>Expected shortfall (ES)</strong><p>The average of the losses larger than VaR: $ES_{\alpha} = -E[\Delta V \mid \Delta V \le -\text{VaR}_{\alpha}]$. It is always at least as large as VaR, and sensitive to the thickness of the tail.</p></div>
</div>
<p>According to the definition of the lecture, VaR is the maximum future loss of a portfolio worth $V_t$ after a given horizon $\tau$, at a given level $\alpha$, assuming normal business conditions. If $F$ is the distribution function of the change in value over $\tau$ ($dV_\tau$), then $F(dV_\tau &lt; \text{VaR}) = 1 - \alpha$, that is, $\text{VaR} = F^{-1}(dV_\tau,\ 1 - \alpha)$ (here VaR appears as a negative number, with the sign of the loss). In the chart below you can compare the measures on distributions with the same standard deviation but different shapes:</p>
<div class="viz" id="viz-meas"></div>
</section>

<section class="sec" id="t2-koherens">
<h2><span class="num">2</span>Coherent risk measures</h2>
<p>Artzner and his co-authors prescribed four properties (axioms). Let $\rho(X)$ be the risk of a position with future value $X$ (the capital that has to be placed beside it):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Monotonicity</span>$$X \le Y \;\Rightarrow\; \rho(X) \ge \rho(Y)$$<p>If a position is worse in every state, its risk cannot be smaller.</p></div>
  <div class="fcard"><span class="flabel">2. Translation invariance</span>$$\rho(X + c) = \rho(X) - c$$<p>If we place $c$ of certain cash beside the position, the capital needed falls by this much.</p></div>
  <div class="fcard"><span class="flabel">3. Positive homogeneity</span>$$\rho(\lambda X) = \lambda\,\rho(X),\ \lambda \ge 0$$<p>Doubling the position doubles the risk (without liquidity effects).</p></div>
  <div class="fcard"><span class="flabel">4. Subadditivity</span>$$\rho(X + Y) \le \rho(X) + \rho(Y)$$<p>Combining positions cannot increase the risk: diversification must not be penalised.</p></div>
</div>
<p>The practical significance of subadditivity: if it does not hold, a bank can reduce its measured risk by splitting a business line in two, and the sum of the limits of the units does not limit the total risk. VaR is subadditive for normal (more generally, elliptical) distributions at the usual levels, but not in general. The classic counterexample is two independent bonds that default with a small probability:</p>
<div class="viz" id="viz-sub"></div>
</section>

<section class="sec" id="t2-var">
<h2><span class="num">3</span>Value at risk of one asset (delta-normal)</h2>
<p>The value of a position of $N$ identical shares is $V = N\cdot S$. The risk factor of the share is its return: $dV = N\cdot dS \approx V\cdot r$, where $r$ is the log return over horizon $\tau$. If $r \sim N(\mu_r, \sigma_r)$, then the change in the value of the position is also normal, $N(V\mu_r,\ V\sigma_r)$, and VaR comes from the inverse of the normal distribution:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Percentage VaR</span>$$\text{VaR} = \mu_r + \sigma_r\,N^{-1}(1 - \alpha)$$</div>
  <div class="fcard"><span class="flabel">In forints, if μ ≈ 0</span>$$\text{VaR} = \text{Multiplier}\cdot\text{Position size}\cdot\text{Std. dev.}$$<p>Multiplier: $N^{-1}(1-\alpha)$; at 95% $-1.645$, at 99% $-2.326$.</p></div>
  <div class="fcard"><span class="flabel">Scaling over time</span>$$\sigma_\tau = \sigma_{1}\sqrt{\tau}, \quad \text{VaR}_\tau = \text{VaR}_1\sqrt{\tau}$$<p>Only for independent daily returns.</p></div>
</div>
<p>Over a short horizon the expected return is negligible compared to the standard deviation (a daily mean of 0.05% beside a standard deviation of 2%), so VaR can be “calculated quickly in the head”. The lecture warns that this is a somewhat “peacetime” measure that gives low values, because the maximum loss is then hardly more than twice the standard deviation.</p>
<p>The example of the lecture: a university student has HUF 23 thousand, invests 18 thousand of it for one month, puts 5 thousand aside, and has to pay a rent of HUF 20 thousand at the end of the month. The 20-day 99% VaR of one OTP share (HUF 17,895) is 22.9%, that is, HUF 4,098. In the worst case $17{,}895 - 4{,}098 + 5{,}000 = 18{,}797 &lt; 20{,}000$: too risky. The 20-day VaR of the three-asset portfolio is only 12.9%, HUF 2,308, and then $17{,}895 - 2{,}308 + 5{,}000 = 20{,}587 &gt; 20{,}000$. For such a short period a bond is still the better recommendation.</p>
</section>

<section class="sec" id="t2-modszerek">
<h2><span class="num">4</span>Methods of calculating VaR</h2>
<p>According to the lecture, the methods differ in their assumptions about how the distribution is determined:</p>
<table class="t"><tr><th>Method</th><th>Where does the distribution come from?</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>Analytical / delta-normal</b> (parametric, variance–covariance)</td><td>Normal distribution, estimated standard deviations and correlations</td><td>Fast, transparent, easy to break down by factor</td><td>Does not handle fat tails and nonlinearity (options)</td></tr>
<tr><td><b>Historical</b></td><td>The empirical distribution of past $\tau$-day returns</td><td>No distributional assumption, fat tails are included</td><td>Needs a lot of data; only cases that happened in the past; the window length matters a lot</td></tr>
<tr><td><b>Historical simulation</b> (bootstrapping)</td><td>Sampling with replacement from past daily returns</td><td>Can handle longer horizons from little data</td><td>Assumes that the days are independent</td></tr>
<tr><td><b>Monte Carlo simulation</b></td><td>Scenarios generated from a known or estimated distribution</td><td>Any distribution and nonlinear positions</td><td>Computationally intensive, model risk</td></tr>
</table>
<p>An important variant from the extra-credit problem is <b>exponentially weighted historical VaR</b> (Boudoukh, Richardson and Whitelaw, 1998): the weight of the observation $k$ days ago is proportional to $\lambda^{k}$, so recent data count more, and VaR reacts faster to changes in volatility. In the chart below you can calculate VaR with four methods on a <b>simulated</b>, fat-tailed “historical” time series with changing volatility:</p>
<div class="viz" id="viz-meth"></div>
</section>

<section class="sec" id="t2-folyamat">
<h2><span class="num">5</span>How does VaR work in the daily life of a bank?</h2>
<ol class="steps">
  <li><span class="who">Front office</span><b>End-of-day positions.</b> The positions of the traders are recorded at the end of the day, and the back office reconciles them with the trades.</li>
  <li><span class="who">Risk management</span><b>Mapping.</b> Every position is broken down into risk factors: a share to its own price, a bond to the points of the yield curve, a forward to positions in the underlying and in interest rates (Topics 3–4).</li>
  <li><span class="who">Market data</span><b>Data update.</b> The time series of the risk factors (closing prices, yield curves) are loaded, and the standard deviations, correlations or historical scenarios are updated.</li>
  <li><span class="who">Risk management</span><b>Calculation.</b> VaR and ES are calculated at the portfolio, desk and bank level, together with the contributions.</li>
  <li><span class="who">Risk management, senior management</span><b>Limit monitoring.</b> The results are compared with the VaR limits. If a limit is exceeded, the trader has to reduce the position or hedge it (question 4 of homework 1 is about exactly this), and the case has to be escalated to management.</li>
  <li><span class="who">Risk management, supervisor</span><b>Backtesting.</b> The next day the actual P/L is compared with the previous day's VaR, and the exceedances are counted. According to the Basel “traffic light”, out of 250 days 0–4 exceedances are green, 5–9 yellow (higher capital multiplier), 10 or more red.</li>
</ol>
</section>

<section class="sec" id="t2-hibak">
<h2><span class="num">6</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “VaR is the maximum loss.”</b><p class="ok">✓ It is only not exceeded with probability $\alpha$; in the remaining $1-\alpha$ of cases the loss can be of any size. ES says something about this.</p></div>
  <div class="bad"><b>✗ “VaR is always subadditive.”</b><p class="ok">✓ For normal (elliptical) distributions yes, in general no; the example with the defaultable bonds is a counterexample. ES is coherent.</p></div>
  <div class="bad"><b>✗ Applying the $\sqrt{\tau}$ rule without thinking.</b><p class="ok">✓ It is valid only for independent, identically distributed daily returns and the delta-normal method. With the historical method the $\tau$-day returns have to be calculated.</p></div>
  <div class="bad"><b>✗ Adding up individual VaRs.</b><p class="ok">✓ They add up only with perfect correlation; otherwise, with normal returns, the VaR of the portfolio is smaller (diversification).</p></div>
  <div class="bad"><b>✗ Swapping the 95% and 99% multipliers.</b><p class="ok">✓ 95%: 1.645; 99%: 2.326 (one-sided). The two-sided 1.96 and 2.576 cannot be used here.</p></div>
</div>
</section>

<section class="sec" id="t2-quiz">
<h2><span class="num">7</span>Practice questions</h2>
<div class="quiz">
<details><summary>The daily standard deviation of a share position of HUF 10 million is 1.5%. What are the 1-day and the 10-day 99% delta-normal VaR?</summary>
<div class="ans">1 day: HUF $2.326\cdot 1.5\%\cdot 10{,}000{,}000 = 348{,}900$. 10 days: HUF $348{,}900\cdot\sqrt{10} = 1{,}103{,}300$.</div></details>
<details><summary>What is the 99% expected shortfall for the same position (1 day, μ = 0)?</summary>
<div class="ans">$ES = \sigma\,\varphi(2.326)/0.01 = 1.5\%\cdot 2.665 = 4.0\%$, that is, HUF 399,800.</div></details>
<details><summary>Each of two independent bonds loses 100 units with a probability of 4% (and 0 otherwise). What are the individual and the portfolio 95% VaR?</summary>
<div class="ans">Individually 0 (the probability of a loss is 4% &lt; 5%). Together the probability that at least one defaults is $1 - 0.96^2 = 7.84\% &gt; 5\%$, so the VaR of the portfolio is 100. $100 &gt; 0 + 0$: VaR is not subadditive.</div></details>
<details><summary>What is the difference between the historical method and historical simulation (bootstrap)?</summary>
<div class="ans">The historical method takes the empirical quantile of the $\tau$-day returns actually observed. The bootstrap draws $\tau$ daily returns with replacement and adds them up, which gives many synthetic $\tau$-day returns; this works from a shorter data series too, but assumes that the days are independent.</div></details>
<details><summary>List the four properties of a coherent risk measure, and say which one VaR does not satisfy!</summary>
<div class="ans">Monotonicity, translation invariance, positive homogeneity, subadditivity. In general VaR does not satisfy subadditivity.</div></details>
<details><summary>A 99% VaR model had 8 exceedances in 250 days. What does this mean?</summary>
<div class="ans">The expected value is 2.5. According to the Basel traffic light, 8 exceedances are in the yellow zone: the model probably underestimates the risk (for example because of fat tails or increased volatility), and the supervisor prescribes a higher capital multiplier.</div></details>
</div>
</section>
`;

  // ---------- 1. Mértékek ----------
  function vizMeas(root) {
    const f = frame(root, 'Standard deviation, VaR and ES at the same standard deviation', 'The distributions show the daily return (in per cent), all three with a standard deviation of 1%. The shaded area contains the cases worse than VaR; ES is their average.');
    let dist = 0;
    modeButtons(f, ['Normal', 'Student-t (ν = 4)', 'Left-skewed (mixture)'], i => { dist = i; upd(); });
    const al = slider(f.ctr, { label: 'Confidence level α', min: 0.9, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    // sűrűségek egységnyi szórásra
    const tpdf = (x, v) => { const s = Math.sqrt(v / (v - 2)); const y = x * s; const c = Math.exp(lgam((v + 1) / 2) - lgam(v / 2)) / Math.sqrt(v * Math.PI); return c * Math.pow(1 + y * y / v, -(v + 1) / 2) * s; };
    function lgam(z) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
    // keverék: 95% N(m1, s1), 5% N(m2, s2), egységnyi szórásra és 0 átlagra kalibrálva
    const P2 = 0.05, m2 = -2.6, s2 = 1.2, m1 = -P2 * m2 / (1 - P2); const v0 = (1 - P2) * (0 + m1 * m1) + P2 * (s2 * s2 + m2 * m2); const s1 = Math.sqrt((1 - v0) / (1 - P2) + 0);
    const mixpdf = x => (1 - P2) * normPdf((x - m1) / s1) / s1 + P2 * normPdf((x - m2) / s2) / s2;
    const xs = Array.from({ length: 1201 }, (_, i) => -8 + i * 0.01);
    function upd() {
      const a = al.value, pdf = dist === 0 ? (x => normPdf(x)) : dist === 1 ? (x => tpdf(x, 4)) : mixpdf;
      const ys = xs.map(pdf), dx = 0.01; let cum = 0, VaR = null, tailSum = 0, tailP = 0;
      for (let i = 0; i < xs.length; i++) { const pm = ys[i] * dx; if (VaR === null) { if (cum + pm >= 1 - a) { VaR = xs[i]; } else { cum += pm; tailSum += xs[i] * pm; tailP += pm; } } }
      const ES = tailSum / tailP, zN = normInv(1 - a), esN = -normPdf(zN) / (1 - a);
      draw(f.plot, {
        width: 760, height: 300,
        x: { domain: [-6, 4], label: 'Daily return (%), standard deviation = 1%', format: n0 },
        y: { domain: [0, Math.max(...ys) * 1.12], label: 'Density', format: n2 },
        legend: [{ label: 'Density', color: C1 }, { label: 'VaR', color: C2 }, { label: 'ES', color: C4 }, { label: 'Normal VaR', color: MUTED }],
        series: [{ type: 'area', data: xs.filter(x => x <= VaR).map((x, i) => [x, pdf(x)]), color: C2, opacity: 0.4 }, { type: 'line', data: xs.map((x, i) => [x, ys[i]]), color: C1, width: 2.5, name: 'Density' },
          { type: 'vline', value: VaR, color: C2, width: 2, dash: '' }, { type: 'vline', value: ES, color: C4, width: 2, dash: '6 4' }, { type: 'vline', value: zN, color: MUTED, dash: '2 3' }],
        labels: [{ x: VaR, y: Math.max(...ys) * 0.75, text: `VaR = ${n2(-VaR)}%`, bold: true, dx: 8, dy: -6, anchor: 'start' }, { x: ES, y: Math.max(...ys) * 0.45, text: `ES = ${n2(-ES)}%`, dx: -8, dy: -6, anchor: 'end' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n2(p[0])}%<br>${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>Standard deviation: <b>1.00%</b></span><span>VaR: <b>${n2(-VaR)}%</b> (normal: ${n2(-zN)}%)</span><span>ES: <b>${n2(-ES)}%</b> (normal: ${n2(-esN)}%)</span><span>ES/VaR = <b>${n2(ES / VaR)}</b></span>`;
      explain(f.calc, null, [
        ['VaR is the value to the left of which lies \\(1-\\alpha\\) probability of the distribution (the numerical integration moves along the density function from left to right until the cumulative probability reaches this):', String.raw`P(r \le -\text{VaR}) = 1 - \alpha = ${F(1 - a, 3)} \;\Rightarrow\; \text{VaR} = ${F(-VaR)}\%`],
        ['For the normal distribution the same in closed form, with the multiplier:', String.raw`\text{VaR}^{N} = -\sigma\,N^{-1}(1 - \alpha) = -1\%\cdot(${F(zN, 3)}) = ${F(-zN, 3)}\%`],
        ['ES is the mean of the shaded tail (weighted by the density of the tail):', String.raw`ES = -E[r \mid r \le -\text{VaR}] = -\frac{1}{1-\alpha}\int_{-\infty}^{-\text{VaR}} r\,f(r)\,dr = ${F(-ES)}\%`],
        ['For the normal distribution, the formula of the derivation:', String.raw`ES^{N} = \sigma\,\frac{\varphi(N^{-1}(1-\alpha))}{1-\alpha} = \frac{${F(normPdf(zN), 4)}}{${F(1 - a, 3)}} = ${F(-esN, 3)}\%`],
        [dist === 0 ? 'For the normal distribution VaR and ES give the same ranking as the standard deviation: everything depends on the standard deviation.' : 'With the same standard deviation, a fat-tailed or left-skewed distribution gives a larger VaR and an even larger ES at high levels. The standard deviation does not show this, and VaR with the normal assumption underestimates it. Notice that at a lower level (for example 95%) the VaR of the fat-tailed distribution can even be smaller than that of the normal: fat tails come with “narrower shoulders”.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Szubadditivitás ----------
  function vizSub(root) {
    const f = frame(root, 'Two independent defaultable bonds: VaR is not subadditive', 'Each bond loses 100 units with probability p, and 0 otherwise. The two bonds are independent.');
    const pd = slider(f.ctr, { label: 'Default probability p (per bond)', min: 0.005, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const al = slider(f.ctr, { label: 'Confidence level α', min: 0.9, max: 0.995, step: 0.005, value: 0.95, format: p1 }, upd);
    function measures(dist, a) { // dist: [[veszteség, valószínűség]] növekvő veszteséggel
      const s = dist.slice().sort((x, y) => y[0] - x[0]); let cum = 0, VaR = 0;
      for (const [L, p] of s) { cum += p; if (cum > 1 - a + 1e-12) { VaR = L; break; } }
      // ES: a legrosszabb (1-α) valószínűségtömeg átlaga
      let rem = 1 - a, tot = 0; for (const [L, p] of s) { const t = Math.min(p, rem); tot += t * L; rem -= t; if (rem <= 1e-12) break; }
      return { VaR, ES: tot / (1 - a) };
    }
    function upd() {
      const p = pd.value, a = al.value;
      const one = measures([[100, p], [0, 1 - p]], a), two = measures([[200, p * p], [100, 2 * p * (1 - p)], [0, (1 - p) * (1 - p)]], a);
      const mx = Math.max(200, two.ES);
      f.plot.innerHTML = `<div class="dbars">${[['VaR, bond A', one.VaR], ['VaR, bond B', one.VaR], ['VaR(A) + VaR(B)', 2 * one.VaR], ['VaR(A + B)', two.VaR], ['ES(A) + ES(B)', 2 * one.ES], ['ES(A + B)', two.ES]]
        .map(([l, v], k) => dbar(l, v, mx, n1(v), k === 3 || k === 5)).join('')}</div>`;
      const ok = two.VaR <= 2 * one.VaR + 1e-9;
      f.out.innerHTML = `<span>P(at least one default) = <b>${p2(1 - (1 - p) * (1 - p))}</b></span><span>${ok ? 'Subadditive here.' : '<b>Not subadditive:</b> the VaR of the combined portfolio is larger than the sum of the individual VaRs.'}</span><span>ES is always subadditive ✓</span>`;
      explain(f.calc, null, [
        ['The loss distribution of one bond: 100 with probability \\(p\\), 0 otherwise. VaR is 0 if the probability of the loss does not reach \\(1-\\alpha\\):', String.raw`p = ${F(p, 4)} ${p < 1 - a ? '<' : '\\ge'} 1 - \alpha = ${F(1 - a, 3)} \;\Rightarrow\; \text{VaR}(A) = ${F(one.VaR, 0)}`],
        ['The loss of the portfolio is 0, 100 or 200. The probability that the loss is at least 100:', String.raw`P(L \ge 100) = 1 - (1 - p)^2 = 1 - ${F(1 - p, 4)}^2 = ${F(1 - (1 - p) ** 2, 4)} \;\Rightarrow\; \text{VaR}(A + B) = ${F(two.VaR, 0)}`],
        ['ES is the average loss of the worst \\(1-\\alpha\\) of probability mass, for one bond:', String.raw`ES(A) = \frac{\min(p, 1-\alpha)\cdot 100}{1 - \alpha} = ${F(one.ES, 1)}`],
        ['and for the portfolio (first the outcome of 200, then that of 100 fills the tail):', String.raw`ES(A + B) = ${F(two.ES, 1)} \;\le\; ES(A) + ES(B) = ${F(2 * one.ES, 1)}`],
        ['If the default probability is small and the level is not too high, VaR does not “see” the default individually, but does so when the bonds are combined. This is why risk can be hidden in a system of VaR limits by splitting it up.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. Módszerek ----------
  function vizMeth(root) {
    const f = frame(root, 'Four methods on the same time series', 'Simulated daily returns (fat-tailed, clustering volatility), a position of HUF 10 million. The most recent data are at the end of the series.');
    const al = slider(f.ctr, { label: 'Confidence level α', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: p1 }, upd);
    const tau = slider(f.ctr, { label: 'Horizon τ (days)', min: 1, max: 10, step: 1, value: 1, format: n0 }, upd);
    const win = slider(f.ctr, { label: 'Window length (days)', min: 100, max: 1000, step: 50, value: 500, format: n0 }, upd);
    const lam = slider(f.ctr, { label: 'Weighting λ (1 = equal weights)', min: 0.95, max: 1, step: 0.001, value: 0.99, format: n3 }, upd);
    const V = 1e7, N = 1000, g = rng(41), R = []; let s2 = 1, prev = 0;
    for (let t = 0; t < N; t++) { s2 = 0.06 + 0.1 * prev * prev + 0.84 * s2; let c = 0; for (let k = 0; k < 5; k++) { const z = normal(g); c += z * z; } const e = normal(g) / Math.sqrt(c / 5) * Math.sqrt(3 / 5); const x = 0.012 * Math.sqrt(s2) * e; R.push(x); prev = x / 0.012; }
    const gB = rng(99), BOOT = Array.from({ length: 4000 }, () => Array.from({ length: 10 }, () => gB()));
    const gM = rng(7), MCZ = Array.from({ length: 4000 }, () => normal(gM));
    function upd() {
      const a = al.value, T = tau.value, W = win.value, L = lam.value, r = R.slice(N - W);
      const mean = r.reduce((x, y) => x + y, 0) / W, sd = Math.sqrt(r.reduce((x, y) => x + (y - mean) ** 2, 0) / (W - 1)), z = normInv(1 - a);
      const vDN = -z * sd * Math.sqrt(T) * V;
      const hist = []; for (let i = 0; i + T <= W; i++) { let s = 0; for (let k = 0; k < T; k++) s += r[i + k]; hist.push(s); }
      const wts = hist.map((_, i) => Math.pow(L, hist.length - 1 - i));
      const vH = -q(hist, 1 - a) * V, vW = -wq(hist, wts, 1 - a) * V;
      const boot = BOOT.map(u => { let s = 0; for (let k = 0; k < T; k++) s += r[Math.floor(u[k] * W)]; return s; }), vB = -q(boot, 1 - a) * V;
      const mc = MCZ.map(e => e * sd * Math.sqrt(T)), vMC = -q(mc, 1 - a) * V;
      const lo = Math.min(...hist, -5 * sd * Math.sqrt(T)), hi = Math.max(...hist, 5 * sd * Math.sqrt(T)), H = histo(hist, lo, hi, 60);
      const xs = Array.from({ length: 201 }, (_, i) => lo + i * (hi - lo) / 200), st = sd * Math.sqrt(T);
      draw(f.plot, {
        width: 760, height: 300,
        x: { domain: [lo, hi], label: `${T}-day return`, format: p0 },
        y: { domain: [0, Math.max(H.max, normPdf(0) / st) * 1.12], label: 'Density', format: () => '' },
        legend: [{ label: 'Historical returns', color: C1 }, { label: 'Normal (delta-normal)', color: C3 }, { label: 'Delta-normal VaR', color: C3 }, { label: 'Historical VaR', color: C2 }, { label: 'Weighted historical VaR', color: C4 }],
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.4 }, { type: 'line', data: xs.map(x => [x, normPdf((x - 0) / st) / st]), color: C3, width: 2, name: 'Normal' },
          { type: 'vline', value: -vDN / V, color: C3, width: 2, dash: '6 4' }, { type: 'vline', value: -vH / V, color: C2, width: 2, dash: '' }, { type: 'vline', value: -vW / V, color: C4, width: 2, dash: '3 3' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${p2(p[0])}`,
      });
      const fm = v => n0(v / 1000).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' k HUF';
      f.out.innerHTML = `<span>Delta-normal: <b>${fm(vDN)}</b></span><span>Historical: <b>${fm(vH)}</b></span><span>Weighted historical: <b>${fm(vW)}</b></span><span>Bootstrap: <b>${fm(vB)}</b></span><span>Monte Carlo (normal): <b>${fm(vMC)}</b></span>`;
      const effN = Math.pow(wts.reduce((x, y) => x + y, 0), 2) / wts.reduce((x, y) => x + y * y, 0);
      explain(f.calc, null, [
        ['<b>Delta-normal.</b> The standard deviation from the daily returns of the window, then multiplier × position × standard deviation × \\(\\sqrt{\\tau}\\):', String.raw`\hat\sigma = ${Pc(sd, 3)}, \qquad \text{VaR} = ${F(-z, 3)}\cdot 10{,}000{,}000\cdot ${Pc(sd, 3)}\cdot\sqrt{${T}} = ${F(vDN, 0)}`],
        [`<b>Historical.</b> From the window we form ${hist.length} (overlapping) ${T}-day returns, sort them, and VaR is the value that cuts off the worst ${n1((1 - a) * 100)}%:`, String.raw`q_{${F(1 - a, 3)}}(r_\tau) = ${F(q(hist, 1 - a) * 100, 3)}\% \;\Rightarrow\; \text{VaR} = ${F(-q(hist, 1 - a) * 100, 3)}\%\cdot 10{,}000{,}000 = ${F(vH, 0)}`],
        ['<b>Exponentially weighted historical.</b> The weight of the observation \\(k\\) days ago is \\(\\lambda^{k}\\), normalised; we find the quantile by accumulating the weights from the worst returns. The effective sample size is smaller, and VaR follows recent volatility:', String.raw`w_k = \frac{\lambda^{k}(1 - \lambda)}{1 - \lambda^{n}}, \quad \lambda = ${F(L, 3)}, \quad n_{\text{effective}} \approx ${F(effN, 0)}, \quad \text{VaR} = ${F(vW, 0)}`],
        ['<b>Bootstrap.</b> We draw \\(\\tau\\) daily returns from the window with replacement 4,000 times, add them up, and VaR is the quantile of the resulting distribution. With a one-day horizon it gives practically the historical value.', String.raw`\text{VaR}_{\text{boot}} = ${F(vB, 0)}`],
        ['<b>Monte Carlo.</b> 4,000 scenarios from the normal distribution with the estimated standard deviation. Assuming a normal distribution it scatters around the delta-normal result; with another distribution (for example Student-t or GARCH) it would also reproduce the fat tails.', String.raw`\text{VaR}_{\text{MC}} = ${F(vMC, 0)}`],
        ['Because the simulated returns are fat-tailed, at high confidence levels the historical methods tend to give a larger VaR than the normal. With a short window the estimate fluctuates, with a long one it reacts slowly; weighting strikes a balance between the two.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t02'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        VaR: ['Value at risk (VaR)', 'The loss that we do not exceed over time τ with probability α.'],
        ES: ['Expected shortfall (ES)', 'The average of the losses larger than VaR (conditional expected value).'],
        alpha: ['Confidence level (α)', 'For example 99%: the loss is no larger than VaR with this probability.'],
        tau: ['Horizon (τ)', 'The time horizon of VaR in days (1 or 10 days).'], mu: ['Expected return (μ)', 'The expected value of the return over horizon τ.'],
        rhoM: ['Risk measure ρ(X)', 'The risk (required capital) assigned to position X.'], lambda: ['λ', 'Weighting factor: the weight of the data k days ago is proportional to λᵏ; in positive homogeneity, a scalar multiplier.'],
        phi: ['φ', 'The standard normal density function.'], Ninv: ['N⁻¹', 'The inverse of the standard normal distribution function (quantile function).'],
        dV: ['Change in value (ΔV, dV)', 'The change in the value of the position (P/L) over the horizon examined.'],
      },
      symbols: [
        [String.raw`\\text\{VaR\}`, 'VaR'], [String.raw`(?<![A-Za-z\\{])ES(?![A-Za-z])`, 'ES'], [String.raw`\\tau(?![A-Za-z])`, 'tau'], [String.raw`\\mu(?![A-Za-z])`, 'mu'],
        [String.raw`\\rho\((?=[XY])`, 'rhoM'], [String.raw`\\lambda(?![A-Za-z])`, 'lambda'], [String.raw`\\varphi`, 'phi'], [String.raw`N\^\{-1\}`, 'Ninv'],
        [String.raw`\\Delta V|dV`, 'dV'],
      ],
      terms: [
        ['value at risk', 'Value at risk (VaR)', 'The loss that we do not exceed over a given horizon with a given probability.'],
        ['expected shortfall', 'Expected shortfall (ES)', 'The average of the losses larger than VaR; a coherent risk measure.'],
        ['coherent', 'Coherent risk measure', 'Monotonic, translation invariant, positively homogeneous and subadditive.'],
        ['subadditiv', 'Subadditivity', 'ρ(X + Y) ≤ ρ(X) + ρ(Y): combining positions does not increase the risk.'],
        ['delta-normal', 'Delta-normal method', 'Normal returns and a linear (delta) approximation: VaR = multiplier × position × standard deviation.'],
        ['historical simulation', 'Historical simulation (bootstrap)', 'Sampling with replacement from past returns.'],
        ['bootstrap', 'Bootstrap', 'Resampling with replacement from the observed data.'],
        ['backtest', 'Backtesting', 'Comparing the number of VaR exceedances with the expected number.'],
        ['trading book', 'Trading book', 'Short-term positions valued at market prices; market risk capital applies to them.'],
        ['market risk', 'Market risk', 'The possibility of a loss from an unfavourable change in market prices.'],
        ['quantile', 'Quantile', 'The value below which we get a value with a given probability.'],
        ['FRTB', 'FRTB', 'Fundamental Review of the Trading Book: the new Basel rules for the trading book; 97.5% ES.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizMeas(c.querySelector('#viz-meas')); vizSub(c.querySelector('#viz-sub')); vizMeth(c.querySelector('#viz-meth'));
      wireJumps(c);
    },
  };
})();
