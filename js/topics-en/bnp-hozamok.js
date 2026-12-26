/* English version of js/topics/bnp-hozamok.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, rng, normal, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n2 = num(2), n3 = num(3), n4 = num(4);

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Prices, interest rates, settlements</p>
  <h1>Returns: the same growth in three languages</h1>
  <p class="hero-lead">The value of an investment grows by a factor of $G$. This number can be translated into an annual “percentage” in three ways, and the three numbers agree only if we always know which convention we are speaking in.</p>
  <div class="hero-formula">$$G = \htmlClass{c-rf}{1 + r_{\text{lin}}\,t} = \htmlClass{c-beta}{(1+r)^{t}} = \htmlClass{c-prem}{e^{\,y\,t}}$$
    <div class="hero-legend">
      <span><i class="c-rf-bg"></i>simple (linear) interest</span> <span><i class="c-beta-bg"></i>effective (compound) rate</span> <span><i class="c-prem-bg"></i>continuous, that is, log rate</span>
    </div>
  </div>
  <ol class="story">
    <li><a href="#hoz-g"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="34" width="26" height="24" rx="3" fill="currentColor" opacity=".5"/><rect x="78" y="10" width="26" height="48" rx="3" fill="currentColor"/><path d="M46 40 L70 22" stroke="var(--hero-accent)" stroke-width="3"/><path d="M62 20 L72 21 L68 30" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg>
      <b>1. Growth factor</b><span>By what factor did the money grow?</span></a></li>
    <li><a href="#hoz-harom"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 L112 30" stroke="currentColor" stroke-width="2.5" opacity=".6"/><path d="M8 54 C 50 46, 80 30, 112 12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 54 C 50 44, 82 26, 112 6" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg>
      <b>2. Three conventions</b><span>Linear, effective and log</span></a></li>
    <li><a href="#hoz-diszkont"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 10 C 40 30, 70 42, 112 50" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="8" cy="10" r="5" fill="var(--hero-accent)"/><circle cx="112" cy="50" r="5" fill="currentColor"/></svg>
      <b>3. Discounting</b><span>Today's value of future money</span></a></li>
    <li><a href="#hoz-atlag"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="16" y="14" width="22" height="44" rx="3" fill="currentColor"/><rect x="50" y="24" width="22" height="34" rx="3" fill="var(--hero-accent)"/><rect x="84" y="30" width="22" height="28" rx="3" fill="currentColor" opacity=".5"/></svg>
      <b>4. Averaging</b><span>Why is the geometric mean smaller?</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#hoz-elmelet">Theory</a><a href="#hoz-g">Growth factor</a><a href="#hoz-harom">Conventions</a><a href="#hoz-atvalt">Conversion</a><a href="#hoz-gyakori">More frequent compounding</a> <a href="#hoz-diszkont">Discounting</a><a href="#hoz-additiv">Additivity</a><a href="#hoz-atlag">Averages</a><a href="#hoz-real">Real return</a> <a href="#hoz-cf">Cash flows</a><a href="#hoz-hibak">Mistakes</a><a href="#hoz-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="hoz-elmelet">
<h2><span class="num">0</span>Theoretical background: why is a forint today worth more?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Return</b><i>rate of return, yield</i><p>It shows how much the value of an investment grew over a given period relative to its starting value. A return is therefore a ratio, not an amount in forints: a gain of HUF 1,000 on HUF 10,000 is the same return as HUF 100,000 on HUF 1 million.</p></div>
  <div><b>Interest rate and return</b><i>promised vs. realised</i><p>An interest rate is a fee <i>promised</i> in advance for lending money (deposit, bond). A return is what we actually earn, and for shares it is not even known in advance. In this chapter we often use the two words interchangeably, because we work with certain cash flows.</p></div>
  <div><b>Crediting of interest</b><i>compounding</i><p>The moment when interest is added to the principal, from which point it earns interest too. If it is credited once a year, then in the second year the interest already earns interest. The more frequent the crediting, the more of this “interest on interest” accumulates.</p></div>
  <div><b>Convention</b><i>quotation rule</i><p>A market agreement on how we translate growth into an annual percentage and how we measure time. Different conventions describe the same investment with different numbers, so a percentage makes sense only together with its convention. Details <a href="#hoz-harom">in part 2</a>.</p></div>
  <div><b>Annualisation</b><i>conversion to one year</i><p>Converting the return of a period other than one year to an annual level so that investments of different length can be compared. A quarterly 2% and a two-year 21% can be compared only after annualisation, and the result of annualisation also depends on the convention.</p></div>
  <div><b>Present value and discounting</b><i>PV</i><p>Today's value of money due in the future. We get it by “earning interest backwards” on the future amount, that is, by dividing it by the growth factor. Discounting is the reverse of compounding: it tells us how much we would have to invest today to have exactly the given amount in the future.</p></div>
  <div><b>Nominal and real</b><i>money vs. purchasing power</i><p>The nominal return measures growth in forints, the real return in purchasing power, that is, adjusted for inflation. If money earns 5% but prices rise by 5%, the nominal return is 5% and the real return is zero.</p></div>
</div>
<h3>A little history</h3>
<p>Compound interest is ancient: Mesopotamian clay tablets already contain problems about how long it takes for a loan to double. The modern mathematical framework begins in the 17th century. In 1683 <b>Jacob Bernoulli</b> asked: if an annual interest rate of 100% is credited not once but every half-year, every quarter, every month and finally at every instant, does the money grow without limit? It turned out that it does not: the sequence $(1 + 1/m)^m$ tends to a limit, the number <b>2.71828…</b>, which <b>Leonhard Euler</b> later denoted by $e$. The log rate and continuous compounding were therefore literally born from interest calculation. The distinction between nominal and real interest was made a foundation of economics by <b>Irving Fisher</b> (<i>The Theory of Interest</i>, 1930).</p>

<h3>The time value of money</h3>
<p>A forint today is worth more than a forint in the future, for three independent reasons. The first is <b>impatience</b>: people prefer consumption today to consumption later, so they expect compensation for waiting. The second is <b>opportunity cost</b>: today's forint can be invested, so it will be more in the future; whoever does not receive it today loses this return. The third is <b>inflation</b>: a future forint buys fewer goods. (Risk is a fourth reason, but the CAPM and the risk premium deal with it separately; in this chapter the cash flows are certain.) The interest rate is the “exchange rate” that converts money today into money in the future: $G(t)$ tells us how many future forints one forint today is worth, and the discount factor $P(t) = 1/G(t)$ the reverse.</p>

<h3>Where do the formulas come from?</h3>
<p>The three conventions give different answers to a single question: <i>what earns interest?</i></p>
<div class="tiles">
  <div class="tile t1"><b>Only the principal earns interest</b><p>Every year the same interest $V_0\,r$ is due, and it is paid out, not reinvested. Added up year by year this is $V_0(1 + rt)$, which is <strong>simple interest</strong>.</p></div>
  <div class="tile t2"><b>Interest also earns interest, annually</b><p>At the end of the year the interest is added to the principal, so in the next year the larger amount earns interest: $V_{k+1} = V_k(1+r)$. After $t$ years this is $(1+r)^t$, which is the <strong>effective rate</strong>.</p></div>
  <div class="tile t3"><b>Interest earns interest immediately</b><p>If crediting is continuous, the growth rate of wealth is always proportional to wealth: $dV/dt = y\,V$. The solution is $V_0 e^{yt}$, which is the <strong>log rate</strong>.</p></div>
</div>
<details class="derive"><summary>Derivation: why is the limit exactly e?</summary>
<p>With crediting $m$ times a year the growth factor over one year is $(1 + y/m)^m$. Take its logarithm and use the expansion $\ln(1+x) = x - x^2/2 + x^3/3 - \dots$ for small $x = y/m$:</p>
$$\ln\Big(1 + \frac{y}{m}\Big)^m = m\,\ln\Big(1 + \frac{y}{m}\Big) = m\Big(\frac{y}{m} - \frac{y^2}{2m^2} + \dots\Big) = y - \frac{y^2}{2m} + \dots$$
<p>As $m \to \infty$, every term except the first vanishes, so the logarithm tends to $y$ and the growth factor itself to $e^{y}$. Two things follow. First, more frequent crediting gives a smaller and smaller extra (the term $y^2/(2m)$ falls quickly), so there is an upper limit. Second, the formulation as a differential equation gives the same: integrating the equation $dV/V = y\,dt$ gives $\ln V_t - \ln V_0 = y\,t$, that is, $V_t = V_0 e^{yt}$.</p>
</details>

<h3>Why do models like log returns?</h3>
<p>Log returns have three convenient properties, all of which follow from the rules of logarithms. First, they are <b>additive over time</b>: because growth factors multiply, their logarithms add up, and it is much easier to work with sums than with products. Second, by the central limit theorem the sum of many small independent log returns is approximately <b>normally distributed</b>; this is the source of the lognormal price assumption of the BSM model. Third, the log return can take any value on the real line, while the effective return cannot be below −100%; so the normal distribution can only be a sensible model for log returns.</p>
<details class="derive"><summary>Derivation: where does σ²/2 between the arithmetic and the geometric mean come from?</summary>
<p>Suppose that the annual log return is $y \sim N(\mu, \sigma^2)$. The growth actually achieved over the long run is determined by the mean of the log return, $\mu$, so the geometric mean is $\bar r_G = e^{\mu} - 1$. The <i>expected</i> growth factor of a single year, however, is the expected value of the lognormal distribution:</p>
$$E\big[e^{y}\big] = e^{\mu + \sigma^2/2} \quad\Rightarrow\quad 1 + \bar r_A = (1 + \bar r_G)\,e^{\sigma^2/2}$$
<p>Taking logarithms and approximating for small values: $\ln(1+\bar r_A) \approx \ln(1+\bar r_G) + \sigma^2/2$, from which $\bar r_G \approx \bar r_A - \sigma^2/2$. The reason for the difference is <b>Jensen's inequality</b>: the exponential function is convex, so equally large swings up and down add more to the expected value on average than they give to the typical path. The arithmetic mean is therefore a good estimate of the expected return of one year, the geometric mean of the growth actually achieved over the long run.</p>
</details>

<h3>The assumptions of the chapter, and why they are needed</h3>
<div class="assume">
<p><b>1. The cash flows are certain.</b> We assume that the deposit or bond pays exactly the promised amounts at the promised times. This is needed so that the discount rate measures only the time value of money. If the payment is uncertain (default risk), a risk premium is also built into the yield, and the discount factor is no longer the price of a zero-coupon bond.</p>
<p><b>2. Interest can be reinvested at the same rate.</b> The formulas for the effective and the log rate assume that credited interest continues to earn the same $r$ (or $y$). This is what makes the product $(1+r)^t$ possible. If the reinvestment rate changes, the actual final wealth differs; for bonds this is called reinvestment risk.</p>
<p><b>3. There are no transaction costs or taxes.</b> In the calculations money can be moved without friction and the investor keeps all the interest. With taxes the net return is smaller, and it is computed differently in the different conventions (for example interest is taxed annually even if it is not withdrawn).</p>
<p><b>4. The interest rate is constant, or known, over the period considered.</b> A simple formula such as $(1+r)^t$ uses a single rate for every year. If the rate differs from year to year, the growth factor is the product of the annual factors, and rates that differ by maturity form the <a href="#/bnp/hozamgorbe">yield curve</a>.</p>
<p><b>5. The formula for volatility drag assumes normally distributed log returns.</b> The approximation $\bar r_G \approx \bar r_A - \sigma^2/2$ holds exactly when the log returns are normal and the returns are not too large. With a fat-tailed or skewed distribution the difference may be larger, but the direction (the geometric mean is smaller) is always true.</p>
</div>
</section>

<section class="sec" id="hoz-g">
<h2><span class="num">1</span>The growth factor and the interest amount</h2>
<p>Every return calculation starts from a single number: by what factor the invested amount grew. This is the <b>growth factor</b>:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Growth factor</span>$$G = \frac{V_T}{V_0}$$</div>
  <div class="fcard"><span class="flabel">Interest amount (the return in forints)</span>$$V_T - V_0 = V_0\,(G - 1)$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>$G$ does not depend on the convention</b><p>If 100 became 121, then $G = 1.21$, however we calculate. This is the observed <strong>fact</strong>.</p></div>
  <div class="tile t2"><b>The “return in %” is already a convention</b><p>For this same $G$, over two years, the return is 10.5% simple, 10% effective and 9.53% log. All three are <strong>correct</strong>, only in different languages.</p></div>
</div>
<p>If there is a dividend or coupon, $V_T$ contains the price at the end of the period <i>and</i> the payments received in the meantime (reinvested). The interest amount is the amount by which wealth grew: $G-1$ is the return for the period, not annualised.</p>
</section>

<section class="sec" id="hoz-harom">
<h2><span class="num">2</span>The three conventions</h2>
<h3>What is a convention, and why is there more than one?</h3>
<p>A convention is literally an <b>agreement</b>. In return calculations it fixes how we translate the observed growth, the growth factor $G$, into a single annual percentage. The behaviour of the money does not change: if 100 became 121 in two years, that is a fact. The only question is in which “language” we say it. Temperature is a good analogy: 20 °C and 68 °F are the same warmth on two scales. So “a return of 10%” is not complete information by itself: we have to add whether it is a simple, an effective or a log rate.</p>
<p>A convention fixes two things:</p>
<div class="tiles">
  <div class="tile t1"><b>1. The compounding rule</b><p>How we get the growth factor from the rate: linearly ($1 + rt$), with annual compounding ($(1+r)^t$), with crediting $m$ times a year, or continuously ($e^{yt}$).</p></div>
  <div class="tile t2"><b>2. The measurement of time (day count)</b><p>How days become “years”: <strong>actual/360</strong> (common in the money market), <strong>actual/365</strong>, <strong>30/360</strong> (every month counts as 30 days), or actual/actual. The same 90-day deposit at 8% earns interest of $100\cdot0.08\cdot90/360 = 2.00$ on an actual/360 basis and $1.97$ on an actual/365 basis.</p></div>
</div>
<p><b>Why does everyone not use the same one?</b> Because each is good for something else. The linear one is the simplest, and within a year, where there is no interim crediting, it describes exactly what happens. The effective rate makes products with different maturities and crediting frequencies comparable, so regulations require it for retail products. The log rate is the most convenient in mathematics because it is additive over time. Historically markets settled on different conventions, and contracts and quotations still use them today.</p>
<table class="t"><tr><th>Convention</th><th>Where do we meet it?</th><th>Why there?</th></tr>
<tr><td>Simple (linear)</td><td>Short-term money market products, interbank rates (e.g. BUBOR), interest on deposits of less than one year</td><td>Interest is paid once in a period, there is nothing to compound; easy to calculate</td></tr>
<tr><td>Effective (annual compounding)</td><td>Yield to maturity of bonds, EBKM for deposits, THM for loans</td><td>Makes products with different maturities and crediting frequencies comparable</td></tr>
<tr><td>Nominal, credited m times a year</td><td>Bank rates of the type “12% a year, compounded monthly”, yields of bonds with semi-annual coupons</td><td>It follows the actual crediting schedule; the effective rate has to be computed from it</td></tr>
<tr><td>Continuous (log)</td><td>Theoretical models (BSM, interest rate models), time series analysis, risk management</td><td>Additive over time and easy to handle with the normal distribution</td></tr>
</table>
<p class="small">EBKM is the Hungarian standardised deposit rate (comparable to an annual percentage yield, APY), THM the Hungarian total cost of credit (annual percentage rate of charge, APRC). Both are effective annual figures, precisely so that different offers can be compared.</p>
<h3>The three compounding rules</h3>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Simple (linear) interest</span>$$G_{\text{lin}}(t) = 1 + r_{\text{lin}}\,t$$<p class="small">Interest does not earn interest. Used for short deposits (less than one year) and money market products.</p></div>
  <div class="fcard"><span class="flabel">Effective (compound) interest</span>$$G_{\text{eff}}(t) = (1+r)^{t}$$<p class="small">Interest credited once a year and reinvested. The default meaning of the word “return”.</p></div>
  <div class="fcard"><span class="flabel">Continuous compounding, log rate</span>$$G_{\log}(t) = e^{\,y\,t}$$<p class="small">Interest credited infinitely often. Mathematically the most convenient; the models (BSM) use this one.</p></div>
</div>
<div class="callout"><b>The same number, different growth:</b> if we write 10% in all three conventions, after one year the linear and the effective are still equal (1.1), but the log one is already $e^{0.1} = 1.1052$. Over longer horizons the difference grows quickly; over shorter horizons (t &lt; 1) the linear is ahead of the effective. For a negative rate the order is different (see below). Try it.</div>
<div class="viz" id="viz-g"></div>
</section>

<section class="sec" id="hoz-atvalt">
<h2><span class="num">3</span>Converting between conventions</h2>
<p>Conversion always works on the same principle: <b>set the two growth factors equal</b> for the same $t$, and solve for the rate we are looking for.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Effective → log</span>$$(1+r)^t = e^{yt} \;\Rightarrow\; y = \ln(1+r)$$</div>
  <div class="fcard"><span class="flabel">Log → effective</span>$$r = e^{y} - 1$$</div>
  <div class="fcard"><span class="flabel">Effective → linear (for t years)</span>$$r_{\text{lin}} = \frac{(1+r)^t - 1}{t}$$</div>
  <div class="fcard"><span class="flabel">Linear → effective (for t years)</span>$$r = (1 + r_{\text{lin}}\,t)^{1/t} - 1$$</div>
</div>
<div class="split">
  <div>
    <p>The conversion between the effective and the log rate <b>does not depend on maturity</b>, so a flat effective yield curve means a flat log curve (only at a lower level). The linear rate, however, depends on $t$: the same effective rate corresponds to a different linear rate for every maturity.</p>
    <p>For small rates $\ln(1+r) \approx r - r^2/2$, so the log rate is always slightly smaller than the effective rate (for positive $r$), and the difference is roughly half the square of the rate.</p>
  </div>
  <div class="viz" id="viz-conv"></div>
</div>
</section>

<section class="sec" id="hoz-gyakori">
<h2><span class="num">4</span>More frequent compounding and annualisation</h2>
<p>Banks often quote a <b>nominal annual rate</b> (APR), which is credited $m$ times a year in instalments of one $m$-th each. The true annual growth is shown by the effective annual rate (EAR):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Crediting m times a year</span>$$1 + r = \Big(1 + \frac{r_{\text{nom}}}{m}\Big)^{m}$$</div>
  <div class="fcard"><span class="flabel">In the limit, continuous</span>$$\lim_{m\to\infty}\Big(1 + \frac{y}{m}\Big)^{m} = e^{y}$$</div>
</div>
<p>In other words, <b>the log rate is nothing but the nominal rate credited infinitely often</b>. The more frequent the crediting, the higher the effective rate, but it does not grow beyond a limit: this limit is $e^{y}-1$.</p>
<div class="viz" id="viz-freq"></div>
<details class="derive"><summary>Annualisation: shorter and longer periods</summary>
<p>From the growth factor $G_\tau$ of a period of $\tau$ years, the annual rate in the three conventions is:</p>
$$r = G_\tau^{1/\tau} - 1, \qquad y = \frac{\ln G_\tau}{\tau}, \qquad r_{\text{lin}} = \frac{G_\tau - 1}{\tau}$$
<p>For example, a quarterly return ($\tau = 0.25$) of 2%, annualised: effective $1.02^4 - 1 = 8.24\%$, log $4\ln 1.02 = 7.92\%$, linear $8\%$.</p>
</details>
</section>

<section class="sec" id="hoz-diszkont">
<h2><span class="num">5</span>Discounting: today's value of future money</h2>
<p>The discount factor is the reciprocal of the growth factor: it shows what 1 forint due in $t$ years is worth today.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Discount factor</span>$$P(t) = \frac{1}{G(t)} = (1+r)^{-t} = e^{-yt}$$</div>
  <div class="fcard"><span class="flabel">Present value</span>$$PV = \sum_{k} CF_{t_k}\,P(t_k)$$</div>
</div>
<div class="split">
  <div>
    <p>The discount factor is <b>the price of a zero-coupon bond</b>: this is what we pay today for a security that makes a single payment of 1 forint in $t$ years. If we know the values $P(t)$, any cash flow can be priced; we use this for bonds.</p>
    <p>The discount factor is always between 0 and 1 (for positive interest rates) and falls with maturity. The higher the rate, the steeper the fall.</p>
  </div>
  <div class="viz" id="viz-df"></div>
</div>
</section>

<section class="sec" id="hoz-additiv">
<h2><span class="num">6</span>What can be added, and what multiplies?</h2>
<p>This is one of the most important exam topics. For consecutive periods in time the growth factors <b>multiply</b>, so:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Effective returns over time</span>$$1 + r_{0,T} = \prod_{k=1}^{n}(1 + r_k)$$</div>
  <div class="fcard"><span class="flabel">Log returns over time: they add up</span>$$y_{0,T} = \sum_{k=1}^{n} y_k \quad\text{(cumulative log return)}$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>Aggregation over time → log return</b><p>The cumulative log return is simply the sum of the log returns of the periods. This is why time series models prefer it.</p></div>
  <div class="tile t2"><b>Aggregation across a portfolio (assets) → effective return</b><p>The one-period return of a portfolio is the weighted average of the effective returns of the assets: $r_P = \sum_i w_i r_i$. For log returns this is <strong>not true</strong>.</p></div>
</div>
<div class="split">
  <div>
    <p><b>A classic trap:</b> a share first rises by 50% and then falls by 50%. The arithmetic mean of the effective returns is 0%, yet we have lost money: $1.5 \cdot 0.5 = 0.75$, that is, −25%. The sum of the log returns is $\ln 1.5 + \ln 0.5 = -0.288$, which is exactly the log return of the whole period: $e^{-0.288} = 0.75$.</p>
  </div>
  <div class="viz" id="viz-updown"></div>
</div>
</section>

<section class="sec" id="hoz-atlag">
<h2><span class="num">7</span>Arithmetic and geometric mean, volatility drag</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Arithmetic mean (for the expected return of one period)</span>$$\bar r_A = \frac{1}{n}\sum_{k} r_k$$</div>
  <div class="fcard"><span class="flabel">Geometric mean (the average growth actually achieved)</span>$$\bar r_G = \Big(\prod_k (1+r_k)\Big)^{1/n} - 1$$</div>
</div>
<p>The geometric mean is never larger than the arithmetic mean, and the difference grows with the standard deviation. In the normal approximation:</p>
<div class="fcard wide"><span class="flabel">Volatility drag</span>$$\bar r_G \approx \bar r_A - \frac{\sigma^2}{2}, \qquad \bar y = \ln(1+\bar r_G)$$</div>
<p>In the simulation, with the same arithmetic mean, higher volatility gives lower final wealth. This is the reason why the expected log return in the BSM model is $\mu - \sigma^2/2$.</p>
<div class="viz" id="viz-avg"></div>
</section>

<section class="sec" id="hoz-real">
<h2><span class="num">8</span>Nominal and real return</h2>
<p>Because of inflation ($\pi$) the purchasing power of money falls. The real return measures how many more <i>goods</i> we can buy at the end of the investment:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fisher equation (exact)</span>$$1 + r_{\text{nom}} = (1 + r_{\text{real}})(1 + \pi)$$</div>
  <div class="fcard"><span class="flabel">With log rates: exactly additive</span>$$y_{\text{nom}} = y_{\text{real}} + \pi_{\log}$$</div>
</div>
<p>The well-known $r_{\text{real}} \approx r_{\text{nom}} - \pi$ is only an approximation and is far off when inflation is high: with a nominal rate of 20% and inflation of 15% the exact real return is $1.2/1.15 - 1 = 4.35\%$, not 5%.</p>
</section>

<section class="sec" id="hoz-cf">
<h2><span class="num">9</span>Cash flows of a deposit and a bond, internal rate of return</h2>
<div class="split">
  <div>
    <p>The cash flow of a <b>deposit</b> has two elements: today we pay in $V_0$, and in $t$ years we receive $V_0\,G(t)$. A <b>bond</b> makes several payments (coupons and principal), so we describe its return by the single rate at which the present value of the payments equals the price. This is the <b>internal rate of return</b> (IRR), called the yield to maturity for bonds:</p>
    $$P_0 = \sum_k \frac{CF_k}{(1 + \text{IRR})^{t_k}}$$
    <p>The IRR equation usually has no closed-form solution, so we find it numerically (e.g. Excel <code>IRR</code>/<code>RATE</code>, bisection). The chart on the right shows the present value as a function of the discount rate: the IRR is where it crosses the price.</p>
  </div>
  <div class="viz" id="viz-irr"></div>
</div>
</section>

<section class="sec" id="hoz-szotar">
<h2><span class="num">10</span>Glossary</h2>
<div class="glossary">
  <div><b>Growth factor</b><i>gross return, G</i><p>The ratio of the closing value to the opening value.</p></div>
  <div><b>Interest amount</b><i>gain in money</i><p>The increase in wealth measured in forints: $V_0(G-1)$.</p></div>
  <div><b>Simple interest</b><i>linear</i><p>Interest does not earn further interest.</p></div>
  <div><b>Effective rate</b><i>effective annual rate</i><p>Interest credited once a year and reinvested.</p></div>
  <div><b>Log return, log rate</b><i>continuously compounded</i><p>$y = \ln G$ for one year; additive over time.</p></div>
  <div><b>Discount factor</b><i>price of a zero-coupon bond</i><p>Today's value of HUF 1 due at time $t$.</p></div>
  <div><b>Cumulative log return</b><i>over several periods</i><p>The sum of the log returns of the periods.</p></div>
  <div><b>Internal rate of return</b><i>IRR</i><p>The rate at which the present value of the cash flow equals the price.</p></div>
</div>
</section>

<section class="sec" id="hoz-hibak">
<h2><span class="num">11</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “Log returns also give a weighted average at portfolio level.”</b><p class="ok">✓ Across assets the <i>effective</i> returns can be averaged; log returns can be added <i>over time</i>.</p></div>
  <div class="bad"><b>✗ “After +50% and −50% we are back where we started.”</b><p class="ok">✓ $1.5 \cdot 0.5 = 0.75$: a loss of 25%. The arithmetic mean is misleading.</p></div>
  <div class="bad"><b>✗ “If the effective curve is flat, the log curve has a different level and is not flat.”</b><p class="ok">✓ $y = \ln(1+r)$ is the same for every maturity, so the log curve is flat too, only lower.</p></div>
  <div class="bad"><b>✗ “A quarterly 2% is 8% annualised.”</b><p class="ok">✓ In linear terms yes, but in effective terms $1.02^4 - 1 = 8.24\%$. Always say which convention you mean.</p></div>
</div>
</section>

<section class="sec" id="hoz-quiz">
<h2><span class="num">12</span>Practice questions</h2>
<div class="quiz">
<details><summary>HUF 100 became HUF 133.1 in 3 years. What are the growth factor and the interest amount?</summary>
<div class="ans">$G = 1.331$, interest amount HUF $33.1$.</div></details>
<details><summary>What are the annual effective, log and linear returns of the previous investment?</summary>
<div class="ans">Effective: $1.331^{1/3} - 1 = 10\%$. Log: $\ln(1.331)/3 = 9.53\%$. Linear: $0.331/3 = 11.03\%$.</div></details>
<details><summary>The effective rate is 8%. What is the log rate?</summary>
<div class="ans">$y = \ln 1.08 = 7.70\%$.</div></details>
<details><summary>The log rate is 8%. What is the effective rate?</summary>
<div class="ans">$r = e^{0.08} - 1 = 8.33\%$.</div></details>
<details><summary>A nominal rate of 12% a year with monthly crediting. What is the effective annual rate?</summary>
<div class="ans">$(1 + 0.12/12)^{12} - 1 = 12.68\%$.</div></details>
<details><summary>What is HUF 1000 due in 5 years worth today if the effective rate is 6%?</summary>
<div class="ans">HUF $1000 \cdot 1.06^{-5} = 747.26$.</div></details>
<details><summary>The log returns of a share in three consecutive years are 10%, −5% and 7%. What are the cumulative log return and the total effective return?</summary>
<div class="ans">Cumulative log return: $0.10 - 0.05 + 0.07 = 0.12$. Total effective return: $e^{0.12} - 1 = 12.75\%$.</div></details>
<details><summary>60% of a portfolio earned +10% and 40% earned −5% over one year. What are the effective return and the log return of the portfolio?</summary>
<div class="ans">$r_P = 0.6\cdot10\% + 0.4\cdot(-5\%) = 4\%$, $y_P = \ln 1.04 = 3.92\%$. (The weighted average of the log returns would be $0.6\ln1.1 + 0.4\ln0.95 = 3.67\%$, which is wrong.)</div></details>
<details><summary>Annual returns: +20%, −10%, +15%. What are the arithmetic and the geometric mean?</summary>
<div class="ans">Arithmetic: $8.33\%$. Geometric: $(1.2\cdot0.9\cdot1.15)^{1/3} - 1 = 7.47\%$.</div></details>
<details><summary>20% nominal interest rate, 15% inflation. What is the exact real return?</summary>
<div class="ans">$1.2/1.15 - 1 = 4.35\%$.</div></details>
<details><summary>The arithmetic mean return is 10%, the standard deviation 30%. Roughly what is the geometric mean?</summary>
<div class="ans">$\bar r_G \approx 10\% - 0.3^2/2 = 5.5\%$.</div></details>
<details><summary>With an effective rate of −10%, how do the linear and the log growth factors behave over 3 years?</summary>
<div class="ans">Linear $1 - 0.3 = 0.70$, effective $0.9^3 = 0.729$, log (with the same −10%) $e^{-0.3} = 0.741$. With a negative rate the linear one loses the most.</div></details>
</div>
</section>
`;

  function vizG(root) {
    const f = frame(root, 'Growth factor in the three conventions, with the same rate', 'All three curves use the same value of r, only with a different rule.');
    const r = slider(f.ctr, { label: 'Rate r', min: -0.2, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    const T = slider(f.ctr, { label: 'Horizon (years)', min: 1, max: 20, step: 1, value: 7, format: v => v + ' years' }, upd);
    function upd() {
      const lin = [], eff = [], lg = [];
      for (let k = 0; k <= 200; k++) { const t = T.value * k / 200; lin.push([t, Math.max(0, 1 + r.value * t)]); eff.push([t, Math.pow(1 + r.value, t)]); lg.push([t, Math.exp(r.value * t)]); }
      const ymax = Math.max(1.2, lg[200][1], eff[200][1], lin[200][1]) * 1.05, ymin = Math.min(0.8, lin[200][1], eff[200][1]) * 0.95;
      draw(f.plot, {
        x: { domain: [0, T.value], label: 'Time (years)', format: num(0) },
        y: { domain: [Math.max(0, ymin), ymax], label: 'G (multiple)', format: n2 },
        legend: [{ label: 'Linear 1 + rt', color: MUTED }, { label: 'Effective (1+r)^t', color: C1 }, { label: 'Log e^(rt)', color: C2 }],
        series: [{ type: 'hline', value: 1 }, { type: 'line', data: lin, color: MUTED, name: 'Linear' }, { type: 'line', data: eff, color: C1, name: 'Effective' }, { type: 'line', data: lg, color: C2, name: 'Log' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${n2(p[0])} years<br>G = ${n3(p[1])}`,
      });
      const L = 1 + r.value * T.value, E = Math.pow(1 + r.value, T.value), G = Math.exp(r.value * T.value);
      f.out.innerHTML = `<span>After ${T.value} years: linear <b>${n3(L)}</b>, effective <b>${n3(E)}</b>, log <b>${n3(G)}</b></span> <span>Difference between effective and linear: <b>${p1(E - L)}</b></span>`;
      const rr = r.value, TT = T.value, c2 = TT * (TT - 1) / 2;
      explain(f.calc, null, [
        [`With linear interest only the principal earns interest every year, so in ${TT} years we receive the same interest ${TT} times:`, String.raw`G_{\text{lin}} = 1 + r\,t = 1 + ${FP(rr)}\cdot ${TT} = ${F(L, 3)}`],
        ['With effective (compound) interest the whole accumulated wealth is multiplied by (1 + r) at the end of each year, so the number of years goes into the exponent:', String.raw`G_{\text{eff}} = (1+r)^{t} = ${F(1 + rr)}^{${TT}} = ${F(E, 3)}`],
        ['With continuous compounding we use the same number as a log rate and put it into the exponential function:', String.raw`G_{\log} = e^{\,r\,t} = e^{${F(rr * TT)}} = ${F(G, 3)}`],
        [`Why does the effective differ from the linear? By the binomial theorem the effective factor contains, after the linear terms, further “interest on interest” terms. The largest of these is the second one, in this example ${n3(c2 * rr * rr)}:`, String.raw`(1+r)^t = \underbrace{1 + t\,r}_{\text{linear}} + \underbrace{\tbinom{t}{2} r^2}_{${F(c2 * rr * rr, 3)}} + \tbinom{t}{3} r^3 + \dots`],
        [rr >= 0 ? 'With a positive rate these terms are all positive, so over longer horizons the effective is always above the linear, and the continuous above that (in the series of e<sup>rt</sup> every term is larger).'
          : 'With a negative rate the terms with odd exponents are negative, so the order changes: the linear falls the most, the continuous the least (see the values of G above).', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Effective rate and log rate', 'The dashed line is y = r; the log rate always stays below it.');
    const r = slider(f.ctr, { label: 'Effective rate r', min: -0.5, max: 1, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const curve = []; for (let k = -50; k <= 100; k++) curve.push([k / 100, Math.log(1 + k / 100)]);
      const y = Math.log(1 + r.value);
      draw(f.plot, {
        width: 520, height: 380,
        x: { domain: [-0.5, 1], label: 'Effective rate r', format: p0, ticks: 6 },
        y: { domain: [-0.7, 1], label: 'Log rate y', format: p0 },
        series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 0 }, { type: 'line', data: [[-0.5, -0.5], [1, 1]], color: MUTED, dash: '5 4', hover: false },
          { type: 'line', data: curve, color: C1, name: 'y = ln(1 + r)' }, { type: 'points', data: [[r.value, y]], color: C2, r: 7, name: 'Selected' }],
        labels: [{ x: r.value, y, text: `y = ${p2(y)}`, bold: true }],
        tooltip: (p, s) => `<b>${s.name}</b><br>r = ${p1(p[0])}<br>y = ${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>r = <b>${p1(r.value)}</b> → y = <b>${p2(y)}</b></span><span>difference: <b>${p2(r.value - y)}</b> (approximation r²/2 = ${p2(r.value * r.value / 2)})</span>`;
      const rv = r.value;
      explain(f.calc, null, [
        ['The principle of conversion: over one year the two conventions must give the same growth factor.', String.raw`1 + r = e^{\,y} \;\Rightarrow\; y = \ln(1 + r)`],
        ['Substituting the chosen effective rate:', String.raw`y = \ln(1 + ${FP(rv)}) = \ln ${F(1 + rv, 2)} = ${F(y, 4)} = ${Pc(y)}`],
        ['Backwards the same works with the exponential, so the result can be checked:', String.raw`r = e^{\,y} - 1 = e^{${F(y, 4)}} - 1 = ${Pc(rv)}`],
        ['The size of the difference is given by the series expansion of the logarithm. For small rates the second term dominates, so the log rate is smaller by roughly r²/2:', String.raw`\ln(1+r) = r - \tfrac{r^2}{2} + \tfrac{r^3}{3} - \dots \;\Rightarrow\; r - y \approx \tfrac{${F(rv, 2)}^2}{2} = ${Pc(rv * rv / 2)}`],
        [Math.abs(rv) > 0.3 ? `Here the rate is already large (${p0(rv)}), so the approximation is inaccurate: the exact difference is ${p2(rv - y)}. The higher-order terms matter too.` : `Here the exact difference is ${p2(rv - y)}, so the approximation works well.`, null],
      ]);
    }
    upd();
  }

  function vizFreq(root) {
    const ms = [[1, '1 a year'], [2, 'semi-annual'], [4, 'quarterly'], [12, 'monthly'], [52, 'weekly'], [365, 'daily'], [Infinity, 'continuous']];
    const f = frame(root, 'Effective annual rate as a function of compounding frequency', 'The same nominal rate with different crediting. The bars start from near the nominal rate so that the difference is visible.');
    const r = slider(f.ctr, { label: 'Nominal annual rate', min: 0.01, max: 0.5, step: 0.01, value: 0.12, format: p0 }, upd);
    const bars = document.createElement('div'); bars.className = 'hbars'; f.plot.appendChild(bars);
    function upd() {
      const vals = ms.map(([m, l]) => [l, m === Infinity ? Math.exp(r.value) - 1 : Math.pow(1 + r.value / m, m) - 1]);
      const mx = vals[vals.length - 1][1], base = r.value * 0.97;  // a sávok a névleges kamat alól indulnak, hogy a különbség látsszon
      bars.innerHTML = vals.map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${((v - base) / (mx - base) * 100).toFixed(1)}%"></i></span><span class="hb-v">${p2(v)}</span></div>`).join('');
      f.out.innerHTML = `<span>Nominal: <b>${p1(r.value)}</b></span><span>Upper limit (continuous): e<sup>r</sup> − 1 = <b>${p2(mx)}</b></span>`;
      const rv = r.value, mo = Math.pow(1 + rv / 12, 12) - 1;
      explain(f.calc, null, [
        [`With crediting m times a year, one m-th of the nominal rate is due for a sub-period. With monthly crediting (m = 12) this is ${p2(rv / 12)}:`, String.raw`\frac{r_{\text{nom}}}{m} = \frac{${Pc(rv)}}{12} = ${Pc(rv / 12, 3)}`],
        ['This interest is earned every month on the wealth accumulated so far, so over one year we multiply by it twelve times:', String.raw`1 + r = \Big(1 + ${F(rv / 12, 5)}\Big)^{12} = ${F(1 + mo, 4)} \;\Rightarrow\; r = ${Pc(mo)}`],
        ['The larger m is, the more “interest on interest” accumulates, but the growth slows down. The limit is the exponential function:', String.raw`\lim_{m\to\infty}\Big(1 + \frac{${F(rv)}}{m}\Big)^{m} = e^{${F(rv)}} = ${F(1 + mx, 4)} \;\Rightarrow\; r = ${Pc(mx)}`],
        [`The total difference between crediting once a year and continuously is only ${p2(mx - rv)}. This is roughly r²/2 = ${p2(rv * rv / 2)}, for the same reason as the difference between the effective and the log rate.`, null],
      ]);
    }
    upd();
  }

  function vizDF(root) {
    const f = frame(root, 'Discount factor as a function of maturity', '');
    const r = slider(f.ctr, { label: 'Effective rate', min: 0, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const d = []; for (let t = 0; t <= 30; t += 0.25) d.push([t, Math.pow(1 + r.value, -t)]);
      const half = Math.log(2) / Math.log(1 + r.value);
      draw(f.plot, {
        width: 520, height: 360,
        x: { domain: [0, 30], label: 'Maturity t (years)', format: num(0), ticks: 6 },
        y: { domain: [0, 1], label: 'P(t)', format: n2 },
        series: [{ type: 'line', data: d, color: C1, name: 'Discount factor' }, ...(half <= 30 ? [{ type: 'points', data: [[half, 0.5]], color: C2, r: 6, name: 'Halving time' }] : [])],
        labels: half <= 30 ? [{ x: half, y: 0.5, text: `to half: ${num(1)(half)} years` }] : [],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${num(2)(p[0])} years<br>P(t) = ${n4(p[1])}`,
      });
      f.out.innerHTML = `<span>P(5) = <b>${n4(Math.pow(1 + r.value, -5))}</b></span><span>P(10) = <b>${n4(Math.pow(1 + r.value, -10))}</b></span>`;
      const rv = r.value, g5 = Math.pow(1 + rv, 5);
      explain(f.calc, null, [
        ['The discount factor is the reciprocal of the growth factor. For 5 years we first compute how much HUF 1 grows to:', String.raw`G(5) = (1 + r)^5 = ${F(1 + rv, 3)}^5 = ${F(g5, 4)}`],
        ['Today\'s value is the amount that becomes exactly HUF 1 in 5 years, so we divide:', String.raw`P(5) = \frac{1}{G(5)} = \frac{1}{${F(g5, 4)}} = ${F(1 / g5, 4)}`],
        ['Interpretation: HUF 1000 due in 5 years is worth this much today:', String.raw`1000 \cdot ${F(1 / g5, 4)} = ${F(1000 / g5, 2)}\ \text{HUF}`],
        rv > 0 ? ['The “halving time” is the t at which the discount factor is 0.5. Taking the logarithm of both sides, we can solve for t:', String.raw`(1+r)^{-t} = 0.5 \;\Rightarrow\; t = \frac{\ln 2}{\ln(1+r)} = \frac{0.6931}{${F(Math.log(1 + rv), 4)}} = ${F(half, 1)}\ \text{years}`]
          : ['At a zero interest rate the discount factor is 1 for every maturity: future money is worth as much as money today.', null],
        ...(rv > 0 ? [[`For mental arithmetic the “rule of 72” is a good approximation: 72 / ${num(1)(rv * 100)} ≈ ${num(1)(72 / (rv * 100))} years. It works because ln 2 ≈ 0.69 and ln(1+r) ≈ r, and 72 is a slightly rounded-up, easily divisible version of the true 69.`, null]] : []),
      ]);
    }
    upd();
  }

  function vizUpDown(root) {
    const f = frame(root, 'Up, then down by the same percentage', '');
    const x = slider(f.ctr, { label: 'Move ±', min: 0.05, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const bars = document.createElement('div'); bars.className = 'hbars'; f.plot.appendChild(bars);
    function upd() {
      const a = 1 + x.value, b = (1 + x.value) * (1 - x.value);
      const rows = [['Start', 1], [`after +${p0(x.value)}`, a], [`then after −${p0(x.value)}`, b]];
      bars.innerHTML = rows.map(([l, v]) => `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${(v / a * 100).toFixed(1)}%"></i></span><span class="hb-v">${n3(v)}</span></div>`).join('');
      f.out.innerHTML = `<span>Arithmetic mean: <b>0%</b></span><span>Actual: <b>${p1(b - 1)}</b></span><span>Sum of log returns: <b>${n3(Math.log(1 + x.value) + Math.log(1 - x.value))}</b> = ln ${n3(b)}</span>`;
      const xv = x.value, la = Math.log(1 + xv), lb = Math.log(1 - xv);
      explain(f.calc, null, [
        ['The growth factors of consecutive periods multiply, they do not add up:', String.raw`G = (1 + ${F(xv)})\cdot(1 - ${F(xv)}) = ${F(1 + xv)}\cdot ${F(1 - xv)} = ${F(b, 4)}`],
        ['The product is a well-known identity (difference of squares), so the loss is always the square of the move:', String.raw`(1+x)(1-x) = 1 - x^2 = 1 - ${F(xv * xv, 4)} \;\Rightarrow\; \text{return} = ${Pc(b - 1)}`],
        ['With log returns the same is done by addition, and from the cumulative log return we get back the actual result:', String.raw`\ln ${F(1 + xv)} + \ln ${F(1 - xv)} = ${F(la, 4)} + ${FP(lb, 4)} = ${F(la + lb, 4)}, \quad e^{${F(la + lb, 4)}} = ${F(b, 4)}`],
        [`To recover the loss +${p0(xv)} is not enough: this is how much is needed after the fall to get back to the starting value.`, String.raw`(1 - x)(1 + z) = 1 \;\Rightarrow\; z = \frac{x}{1-x} = \frac{${F(xv)}}{${F(1 - xv)}} = ${Pc(xv / (1 - xv), 1)}`],
      ]);
    }
    upd();
  }

  function vizAvg(root) {
    const f = frame(root, '30-year simulation: same arithmetic mean, different volatility', 'Simulated annual returns (normal distribution, arithmetic mean 8%). The orange dashed path is an investment with a certain 8% a year.');
    const s = slider(f.ctr, { label: 'Volatility σ', min: 0, max: 0.45, step: 0.01, value: 0.25, format: p0 }, upd);
    let seed = 11;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'New sample';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); f.ctr.appendChild(btn);
    function upd() {
      const R = rng(seed), mu = 0.08, path = [[0, 1]], flat = [[0, 1]]; let V = 1, sumR = 0, sumY = 0;
      for (let t = 1; t <= 30; t++) { const ret = Math.max(-0.95, mu + s.value * normal(R)); V *= 1 + ret; sumR += ret; sumY += Math.log(1 + ret); path.push([t, V]); flat.push([t, Math.pow(1 + mu, t)]); }
      const geo = Math.pow(V, 1 / 30) - 1;
      draw(f.plot, {
        x: { domain: [0, 30], label: 'Year', format: num(0) },
        y: { domain: [0, Math.max(11, ...path.map(q => q[1])) * 1.05], label: 'Wealth (G)', format: num(1) },
        legend: [{ label: 'Volatile investment', color: C1 }, { label: 'Certain 8% a year', color: C2 }],
        series: [{ type: 'line', data: flat, color: C2, dash: '6 4', name: 'Certain 8%' }, { type: 'line', data: path, color: C1, name: 'Volatile' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>Year ${p[0]}: G = ${num(2)(p[1])}`,
      });
      f.out.innerHTML = `<span>Arithmetic mean: <b>${p2(sumR / 30)}</b></span><span>Geometric mean: <b>${p2(geo)}</b></span> <span>Approximation r̄<sub>A</sub> − σ²/2: <b>${p2(sumR / 30 - s.value * s.value / 2)}</b></span><span>Average log return: <b>${p2(sumY / 30)}</b></span>`;
      const sv = s.value, ar = sumR / 30;
      explain(f.calc, null, [
        ['The arithmetic mean is the simple average of the 30 simulated annual returns:', String.raw`\bar r_A = \frac{1}{30}\sum_{k=1}^{30} r_k = \frac{${F(sumR, 3)}}{30} = ${Pc(ar)}`],
        ['The geometric mean starts from what the wealth actually grew to, and looks for the constant annual return that would lead to the same place:', String.raw`G_{30} = \prod_{k=1}^{30}(1 + r_k) = ${F(V, 3)} \;\Rightarrow\; \bar r_G = G_{30}^{1/30} - 1 = ${Pc(geo)}`],
        ['The same with log returns: the cumulative log return is the sum of the log returns, and their average is exactly the log version of the geometric mean:', String.raw`\bar y = \frac{1}{30}\sum_k \ln(1+r_k) = \frac{${F(sumY, 3)}}{30} = ${Pc(sumY / 30)} = \ln(1 + ${F(geo, 4)})`],
        ['An estimate of the volatility drag from the arithmetic mean and the chosen standard deviation:', String.raw`\bar r_G \approx \bar r_A - \frac{\sigma^2}{2} = ${Pc(ar)} - \frac{${F(sv)}^2}{2} = ${Pc(ar)} - ${Pc(sv * sv / 2)} = ${Pc(ar - sv * sv / 2)}`],
        [sv === 0 ? 'With zero volatility every year earns exactly 8%, so the two means are equal and the two paths coincide.'
          : `The actual geometric mean (${p2(geo)}) and the approximation (${p2(ar - sv * sv / 2)}) are not exactly equal because of the random sample, but the direction of the difference is always the same: larger fluctuations reduce the growth actually achieved. Try it with the “New sample” button.`, null],
      ]);
    }
    upd();
  }

  function vizIRR(root) {
    const f = frame(root, 'Present value of a bond as a function of the discount rate', '5-year bond with an annual coupon, face value 100.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const P = slider(f.ctr, { label: 'Price', min: 70, max: 130, step: 1, value: 95, format: v => v }, upd);
    const pv = y => { let s = 0; for (let t = 1; t <= 5; t++) s += (100 * c.value + (t === 5 ? 100 : 0)) / Math.pow(1 + y, t); return s; };
    function upd() {
      const d = []; for (let k = 0; k <= 60; k++) d.push([k / 200 - 0.05 + 0.05, pv(k / 200)]);
      let lo = -0.5, hi = 2; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (pv(m) > P.value) lo = m; else hi = m; }
      const irr = (lo + hi) / 2;
      draw(f.plot, {
        width: 520, height: 360,
        x: { domain: [0, 0.3], label: 'Discount rate', format: p0, ticks: 6 },
        y: { domain: [40, 180], label: 'Present value', format: num(0) },
        series: [{ type: 'hline', value: P.value, color: C2, dash: '5 4' }, { type: 'line', data: d, color: C1, name: 'PV' },
          ...(irr >= 0 && irr <= 0.3 ? [{ type: 'points', data: [[irr, P.value]], color: C2, r: 7, name: 'IRR' }] : [])],
        labels: irr >= 0 && irr <= 0.3 ? [{ x: irr, y: P.value, text: `IRR = ${p2(irr)}`, bold: true }] : [],
        tooltip: (p, s) => `<b>${s.name}</b><br>rate: ${p2(p[0])}<br>PV = ${num(2)(p[1])}`,
      });
      f.out.innerHTML = `<span>Yield to maturity: <b>${p2(irr)}</b></span><span>${P.value < 100 ? 'Discount price → IRR > coupon' : P.value > 100 ? 'Premium price → IRR < coupon' : 'At par → IRR = coupon'}</span>`;
      const C = 100 * c.value, Pv = P.value, approx = (C + (100 - Pv) / 5) / ((100 + Pv) / 2);
      const terms = [1, 2, 3, 4, 5].map(t => (C + (t === 5 ? 100 : 0)) / Math.pow(1 + irr, t));
      explain(f.calc, null, [
        [`The cash flow of the bond: a coupon of ${num(2)(C)} each year (${p1(c.value)} of face value), plus the face value of 100 in year 5. The IRR is the rate at which their present value equals the price:`, String.raw`${Pv} = \sum_{t=1}^{5}\frac{${F(C)}}{(1+\text{IRR})^{t}} + \frac{100}{(1+\text{IRR})^{5}}`],
        ['The equation has no closed-form solution. But the present value is strictly decreasing in the rate, so bisection is certain to find it: if the PV at a given rate is larger than the price, the rate is too low; if smaller, too high.', null],
        ['Check: with the rate found, the present values of the individual payments and their sum:', String.raw`${terms.map(v => F(v)).join(' + ')} = ${F(terms.reduce((a, b) => a + b, 0))}`],
        ['The relationship between the coupon and the IRR: discounting at the coupon rate the price is exactly 100. If the price is lower than this, the investor receives a capital gain in addition to the coupon, so the total yield is above the coupon rate, and vice versa.', String.raw`P < 100 \Leftrightarrow \text{IRR} > c, \qquad P > 100 \Leftrightarrow \text{IRR} < c`],
        ['A quick approximation for mental arithmetic: the annual coupon plus the capital gain spread evenly over the years, divided by the average invested amount.', String.raw`\text{IRR} \approx \frac{C + (100 - P)/n}{(100 + P)/2} = \frac{${F(C)} + ${FP((100 - Pv) / 5)}}{${F((100 + Pv) / 2, 1)}} = ${Pc(approx)}`],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/hozamok'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        G: ['Growth factor (G)', 'The factor by which the invested amount grew: G = V_T / V_0. Independent of the convention.'],
        y: ['Log rate (y)', 'Continuously compounded annual rate: y = ln(1 + r). Additive over time.'],
        V0: ['Opening value (V₀)', 'The amount invested at the start of the period.'],
        VT: ['Closing value (V_T)', 'The value of the investment at the end of the period, including interim payments.'],
        t: ['Time (t)', 'The horizon in years.'],
        m: ['Number of credits (m)', 'How many times a year interest is credited.'],
        Pt: ['Discount factor P(t)', 'Today\'s value of HUF 1 due in t years, the price of a zero-coupon bond.'],
        pi: ['Inflation (π)', 'The annual growth rate of the price level.'],
        CF: ['Cash flow (CF)', 'A payment due at a given time (coupon, principal, deposit).'],
        rlin: ['Simple (linear) rate', 'Interest does not earn interest: G = 1 + r·t.'],
        reff: ['Effective rate (r)', 'Interest credited once a year and reinvested: G = (1 + r)^t.'],
      },
      symbols: [
        [String.raw`r_\{\\text\{lin\}\}`, 'rlin'],
        [String.raw`V_0`, 'V0'], [String.raw`V_T`, 'VT'], [String.raw`P\(t(?:_k)?\)`, 'Pt'], [String.raw`\\pi(?![a-z])`, 'pi'],
        [String.raw`CF_\{?t?_?k?\}?`, 'CF'],
        [String.raw`(?<![A-Za-z\\])G(?![A-Za-z])`, 'G'], [String.raw`(?<![A-Za-z\\{])y(?![A-Za-z])`, 'y'],
        [String.raw`(?<![A-Za-z\\{])m(?![A-Za-z])`, 'm'], [String.raw`(?<![A-Za-z\\{_])t(?![A-Za-z])`, 't'],
        [String.raw`(?<![A-Za-z\\{_])r(?![A-Za-z_])`, 'reff'],
      ],
      terms: [
        ['growth factor', 'Growth factor', 'The ratio of the closing to the opening value (G). Every return convention can be computed from it.'],
        ['interest amount', 'Interest amount', 'The increase in wealth measured in forints: V₀(G − 1).'],
        ['log return', 'Log rate', 'Continuously compounded return: ln(G)/t. Additive over time.'],
        ['effective rate', 'Effective rate', 'A compound rate with interest credited once a year.'],
        ['discount factor', 'Discount factor', 'Today\'s value of HUF 1 due at time t: 1/G(t).'],
        ['geometric mean', 'Geometric mean', 'The constant return that would give the same final wealth: (ΠGₖ)^(1/n) − 1.'],
        ['arithmetic mean', 'Arithmetic mean', 'The simple average of the returns; an estimate of the expected return of one period.'],
        ['zero-coupon', 'Zero-coupon bond', 'A bond with a single payment (at maturity); its price is the discount factor.'],
        ['internal rate of return', 'Internal rate of return (IRR)', 'The discount rate at which the present value of the cash flow equals the price.'],
        ['real return', 'Real return', 'The inflation-adjusted return: (1 + r_nom)/(1 + π) − 1.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizG(c.querySelector('#viz-g')); vizConv(c.querySelector('#viz-conv')); vizFreq(c.querySelector('#viz-freq'));
      vizDF(c.querySelector('#viz-df')); vizUpDown(c.querySelector('#viz-updown')); vizAvg(c.querySelector('#viz-avg')); vizIRR(c.querySelector('#viz-irr'));
      wireJumps(c);
    },
  };
})();
