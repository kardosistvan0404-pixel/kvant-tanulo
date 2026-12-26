/* CFA Level I · Quantitative Methods · Reading 1: Rates and Returns
   Source: objectives of the 2026 reading "Rates and Returns", plus the IRR part of CAIA Level I, chapter 3.
   All explanations, examples and questions are original. The chapter is in English at István's request. */
(function () {
  const { draw, slider, wireJumps, wireMcq, frame, deals, en } = KTPlot;
  const { num, pct, explain, fmtTex: F, pTex: P } = en;
  const FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const PP = (v, d = 2) => v < 0 ? `(${P(v, d)})` : P(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p0 = pct(0), p1 = pct(1), p2 = pct(2), n0 = num(0), n1 = num(1), n2 = num(2);
  // axis labels: a decimal only where the tick needs one (2.5, but 5)
  const whole = v => Math.abs(v - Math.round(v)) < 1e-6;
  const an = v => (whole(v) ? n0 : n1)(v), ap = v => (whole(v * 100) ? p0 : p1)(v);
  const sp = f => v => (v > 0 ? '+' : '') + f(v);
  const linspace = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
  // rate at which the present value of cash flows cf[t] is zero (bisection; one sign change assumed)
  function irr(cf) {
    const f = r => cf.reduce((s, c, t) => s + c / Math.pow(1 + r, t), 0); let a = -0.99, b = 5;
    for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if ((f(a) > 0) === (f(m) > 0)) a = m; else b = m; }
    return (a + b) / 2;
  }
  // horizontal bars; off = start of the bar in percent of the full width
  const bars = rows => `<div class="hbars">${rows.map(r => `<div class="hbar"><span>${r.label}</span><div class="hb-t"><i style="margin-left:${r.off || 0}%;width:${Math.max(0, r.w)}%;background:${r.color}"></i></div><span class="hb-v">${r.text}</span></div>`).join('')}</div>`;

  const DEALS = {
    hpr: { type: 'cf', n: 1, ticks: ['today', 'in one year'], rowH: 130, aria: 'Cash flows of a one-year share investment',
      rows: [{ name: 'Investor', sub: 'one share', flows: [{ t: 0, v: -48, text: '−48 purchase' }, { t: 1, v: 52.5, text: '+51 value, +1.50 dividend' }] }], right: 110,
      caption: 'An arrow pointing down is money paid, an arrow pointing up is money received. The return compares the 52.50 euros at the end with the 48 euros at the start: 52.50 / 48 − 1 = 9.375%.' },
    client: { type: 'cf', n: 2, ticks: ['start', 'end of year 1', 'end of year 2'], rowH: 130, aria: 'Cash flows of the client and value of one euro in the fund', right: 80,
      rows: [{ name: 'Client’s money', sub: 'MWR uses this', flows: [{ t: 0, v: -1000, text: '−1000' }, { t: 1, v: -1800, text: '−1800' }, { t: 2, v: 2700, text: '+2700' }] },
        { name: 'One euro', sub: 'TWR uses this', flows: [{ t: 0, v: -1500, text: '1.00', color: 'muted' }, { t: 1, v: 1800, text: '1.20', color: 'c1' }, { t: 2, v: 1620, text: '1.08', color: 'c1' }] }],
      caption: 'Top row: what the client really paid and received. Most of the money was exposed only to the second, losing year. Bottom row: the value of a single euro that nobody touched (not to the same scale). It ends 8% higher.' },
    lev: { w: 720, h: 145, aria: 'Parties to a leveraged investment',
      nodes: { L: { x: 105, y: 80, label: 'Lender', sub: 'bank or broker', kind: 'bank', w: 160 }, V: { x: 360, y: 80, label: 'Investor', sub: 'own money', kind: 'me' }, A: { x: 615, y: 80, label: 'Assets', sub: 'own + borrowed', kind: 'mkt', w: 165 } },
      edges: [{ from: 'L', to: 'V', label: 'loan', color: 'c1', lane: 1 }, { from: 'V', to: 'L', label: 'interest', color: 'c2', lane: 1 }, { from: 'V', to: 'A', label: 'invests all', color: 'c1', lane: 1 }, { from: 'A', to: 'V', label: 'return', color: 'c3', lane: 1 }],
      caption: 'The lender receives fixed interest whatever happens. Everything else, good or bad, belongs to the investor. This is why the investor’s result swings more than the assets do.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">CFA Level I · Quantitative Methods · Reading 1</p>
  <h1>Rates and Returns</h1>
  <p class="hero-lead">“How much did it return?” sounds like a simple question, yet it can have five different answers that are all correct. This chapter shows what an interest rate is made of, how to measure return over one or many periods, and why a client can lose money in the same fund that reports a gain.</p>
  <div class="hero-formula">$$R = \htmlClass{c-beta}{\frac{P_1 - P_0}{P_0}} + \htmlClass{c-prem}{\frac{I_1}{P_0}}, \qquad 1 + R_{\text{total}} = (1+R_1)(1+R_2)\cdots(1+R_T)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>capital gain</span><span><i class="c-prem-bg"></i>income</span></div>
  </div>
  <ol class="story">
    <li><a href="#cr-rate"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="38" y="44" width="44" height="12" rx="3" fill="currentColor"/><rect x="38" y="29" width="44" height="12" rx="3" fill="var(--hero-accent)"/><rect x="38" y="14" width="44" height="12" rx="3" fill="currentColor" opacity=".6"/></svg><b>1. Interest rate</b><span>Why exactly this much?</span></a></li>
    <li><a href="#cr-mean"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 52 L30 20 L52 44 L74 14 L112 34" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 52 L112 34" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/></svg><b>2. Averages</b><span>Arithmetic, geometric, harmonic</span></a></li>
    <li><a href="#cr-weight"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="40" width="26" height="16" rx="3" fill="currentColor"/><rect x="48" y="12" width="26" height="44" rx="3" fill="var(--hero-accent)"/><rect x="82" y="20" width="26" height="36" rx="3" fill="currentColor"/></svg><b>3. Whose return?</b><span>Money- or time-weighted</span></a></li>
    <li><a href="#cr-major"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="8" width="100" height="9" rx="3" fill="currentColor"/><rect x="10" y="22" width="80" height="9" rx="3" fill="currentColor" opacity=".7"/><rect x="10" y="36" width="58" height="9" rx="3" fill="currentColor" opacity=".5"/><rect x="10" y="50" width="30" height="9" rx="3" fill="var(--hero-accent)"/></svg><b>4. What is left?</b><span>From gross to real</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Sections">
  <a href="#cr-theory">Theory</a><a href="#cr-rate">Parts of an interest rate</a><a href="#cr-hpr">Holding period return</a><a href="#cr-mean">Averages</a><a href="#cr-weight">Money- and time-weighting</a><a href="#cr-irr">IRR traps</a>
  <a href="#cr-ann">Annualizing, log returns</a><a href="#cr-major">Gross, net, real, leveraged</a><a href="#cr-qa">Sample answers</a><a href="#cr-calc">Worked problems</a><a href="#cr-test">Test</a><a href="#cr-sum">Summary</a>
</nav>
<p class="hint">Tip: hover over a symbol in a formula or a term with a dotted underline to see its definition. On a phone, tap it.</p>

<section class="sec" id="cr-theory">
<h2><span class="num">0</span>Theory: what does a return measure?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Return</b><p>The growth of invested money relative to the amount invested. We divide by the starting amount so that a 100 euro and a 100 million euro investment can be compared.</p></div>
  <div><b>Interest rate</b><p>The price of using money for a unit of time, as a percentage of the amount lent. The difference from a return: an interest rate is normally agreed <b>in advance</b>, a return is known only <b>afterwards</b>.</p></div>
  <div><b>Expected and realized return</b><i>ex ante, ex post</i><p>What we hope for when we decide, and what actually happened. Most formulas in this chapter measure the past. Using the same number as a forecast is a separate assumption.</p></div>
  <div><b>Period</b><p>The length of time a percentage refers to: a day, a month, a year. A return without a period means nothing. “5%” is excellent for a month and poor for ten years.</p></div>
  <div><b>Cash flow</b><p>Money that actually moves on a given day. Its sign depends on the point of view: money leaving the investor’s pocket is negative, money coming back is positive. Choose one view and keep it.</p></div>
  <div><b>Present value</b><p>The amount that, invested today, would grow to exactly the future payment. We divide the future payment by $(1+r)^t$. This is called discounting.</p></div>
  <div><b>Internal rate of return</b><i>IRR</i><p>The discount rate at which the present value of the money paid in equals the present value of the money received. In other words: a bank account paying this rate would have produced the same cash flows.</p></div>
  <div><b>Manager and client</b><p>The manager decides what the money is invested in. The client decides when to add or withdraw money, and how much. A main task of return measurement is to separate these two decisions.</p></div>
</div>

<h3>Where does the idea come from?</h3>
<p>The classic explanation of interest is by <b>Irving Fisher</b>. In <i>The Theory of Interest</i> (1930) he described it as the balance of two forces. People are impatient and prefer to consume today rather than tomorrow, while investment turns today’s sacrifice into more output tomorrow. The way we still separate nominal and real interest rates also goes back to him.</p>
<p>Performance measurement became a field of its own much later. In the 1960s American pension funds wanted to judge their managers, but the constant flow of contributions distorted the results. <b>Peter Dietz</b>’s work of 1966 and a 1968 study by the Bank Administration Institute helped to spread the principle that a manager should be judged by a <b>time-weighted</b> return, which removes the effect of contributions. <span class="small">(This history is extra background, not exam material.)</span></p>

<h3>The key idea: returns multiply</h3>
<p>If an investment grows by 10% in the first year, the second year’s return is earned on the larger amount. So for a result over several periods we do not add the percentages. We multiply the <b>growth factors</b> $(1+R)$. Almost everything that seems surprising in this chapter follows from this one fact: the geometric mean, the asymmetry of losses, and the usefulness of log returns.</p>
<div class="callout"><b>Try it:</b> after a 50% fall, how large a rise brings you back to the start? Not 50% but 100%, because $0.5\cdot(1+R) = 1$ gives $R = 1$. The deeper the fall, the harder the way back.</div>

<h3>Assumptions behind the measures, and why they matter</h3>
<div class="assume">
<p><b>1. Income arrives at the end of the period, or earns nothing until then.</b> The holding period return simply adds dividends to the final value. If the dividend came in January and was reinvested at once, the true return is slightly different. For longer periods we therefore split the time into subperiods.</p>
<p><b>2. The geometric mean and the time-weighted return assume the money stays invested throughout.</b> They show what would have happened to one euro that nobody touched. They describe the client’s actual money only if there really were no contributions or withdrawals.</p>
<p><b>3. Time-weighting needs a market value on the day of every cash flow.</b> Listed securities have one. Private equity and real estate have no daily price, so any value is an estimate. This is one reason why money-weighted returns are used there.</p>
<p><b>4. Annualizing assumes that the short-period return repeats itself.</b> One good month repeated twelve times in a row is very rare. An annualized number is good for comparison, not for forecasting.</p>
<p><b>5. A real return uses an average consumer basket.</b> Someone who spends mostly on medicine and heating will see purchasing power change differently from what official inflation suggests.</p>
</div>
</section>

<section class="sec" id="cr-rate">
<h2><span class="num">1</span>Three readings and five parts of an interest rate</h2>
<p>The same 5% can answer three different questions, depending on who is asking:</p>
<div class="tiles">
  <div class="tile t1"><b>Required rate of return</b><p>The investor asks: what is the least I must receive to part with my money? If the market offers less, there is no loan.</p></div>
  <div class="tile t2"><b>Discount rate</b><p>The analyst asks: what is a future payment worth today? If money can be invested at 5%, 105 euros due in one year are worth 100 today.</p></div>
  <div class="tile t3"><b>Opportunity cost</b><p>The consumer asks: what do I give up if I spend now? Whoever spends 100 euros today gives up 105 next year.</p></div>
</div>
<p>All three are the same number, because in equilibrium the market sets a single price. A popular wrong answer in exams is that an interest rate is “a measure of risk”. It is not: risk is only one of its <b>components</b>.</p>

<h3>What is it made of?</h3>
<p>We start from the simplest loan and add, one at a time, the inconveniences for which a lender wants to be paid:</p>
<table class="t"><tr><th>Component</th><th>What is the lender paid for?</th></tr>
<tr><td><b>Real risk-free rate</b></td><td>Waiting. Even without inflation or default we would ask for something, because we value consumption today more than the same consumption tomorrow (time preference).</td></tr>
<tr><td><b>Inflation premium</b></td><td>Money losing value. It covers the average inflation <i>expected</i> until maturity, not last year’s inflation.</td></tr>
<tr><td><b>Default risk premium</b></td><td>The borrower may pay late, pay only in part, or not pay at all.</td></tr>
<tr><td><b>Liquidity premium</b></td><td>In a hurried sale the security may have to be sold below fair value.</td></tr>
<tr><td><b>Maturity premium</b></td><td>The price of a long bond swings more when the level of interest rates changes.</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Nominal risk-free rate, exact</span>$$1 + r_f = (1 + r_{\text{real}})(1 + \pi^e)$$<p class="small">$\pi^e$ is expected inflation. Approximation: $r_f \approx r_{\text{real}} + \pi^e$.</p></div>
  <div class="fcard"><span class="flabel">Required interest rate</span>$$r \approx r_{\text{real}} + \pi^e + DRP + LP + MP$$<p class="small">Default risk, liquidity and maturity premiums.</p></div>
</div>
<details class="derive"><summary>Derivation: why multiply, and when is adding good enough?</summary>
<p>The lender wants to be able to buy $r_{\text{real}}$ more <i>goods</i> in one year. Today 1 euro buys 1 basket of goods. In a year the lender wants $1 + r_{\text{real}}$ baskets, but by then a basket costs $1 + \pi^e$ euros. The money needed is the product of the two:</p>
$$1 + r_f = (1 + r_{\text{real}})(1 + \pi^e) = 1 + r_{\text{real}} + \pi^e + \underbrace{r_{\text{real}}\,\pi^e}_{\text{cross term}}$$
<p>With 2% and 3% the cross term is only 0.06 percentage points, so it can be ignored. With 20% inflation and a 5% real rate it is already 1 percentage point, and the exact formula is needed.</p>
</details>
<div class="box key"><p><b>A T-bill rate is risk-free, but it is not a real rate.</b> The yield of a short government bill is a <b>nominal</b> risk-free rate: it already contains expected inflation. The real risk-free rate is a theoretical number that cannot be read directly from ordinary government securities.</p></div>
<div class="viz" id="viz-prem"></div>
<h3>How do we read premiums from market data?</h3>
<p>Look for two securities that differ in <b>only one feature</b>. The difference between their yields is the price of that feature. If two features differ, the gap does not tell us how much belongs to which. <a href="#cr-calc">Problem P1</a> practises this.</p>
</section>

<section class="sec" id="cr-hpr">
<h2><span class="num">2</span>Holding period return</h2>
<p>The <b>holding period return</b> (HPR) is the most basic measure: how much did our money grow between buying and selling? The period can have any length, so the length must always be stated.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">One period</span>$$R = \frac{(P_1 - P_0) + I_1}{P_0}$$<p class="small">$P_0$ is the purchase price, $P_1$ the final price, $I_1$ the dividend or interest received in between.</p></div>
  <div class="fcard"><span class="flabel">Several periods, linked</span>$$R = (1+R_1)(1+R_2)\cdots(1+R_T) - 1$$<p class="small">Subperiod returns are multiplied, not added.</p></div>
</div>
<p>We buy a share for 48 euros. Over one year it pays a dividend of 1.50 euros, and at the end it is worth 51 euros.</p>
<div class="deal" data-deal="hpr"></div>
$$R = \underbrace{\frac{51 - 48}{48}}_{6.25\%\ \text{capital gain}} + \underbrace{\frac{1.50}{48}}_{3.125\%\ \text{dividend yield}} = 9.375\%$$
<p>There is a point in separating the two parts. A retired client cares about regular income, the two parts are often taxed differently, and their risk differs too: dividends change slowly, prices change every day.</p>
<p><b>Linking.</b> If the returns of the next three years are +14%, −8% and +11%, the three-year return is not $14 - 8 + 11 = 17\%$ but</p>
$$1.14\cdot 0.92\cdot 1.11 - 1 = 16.42\%$$
</section>

<section class="sec" id="cr-mean">
<h2><span class="num">3</span>Three averages, three questions</h2>
<p>Choosing an average is not a matter of taste. Each one answers a different question, and the wrong average misleads even when it is calculated correctly.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Arithmetic mean</span>$$\bar R_A = \frac{1}{T}\sum_{t=1}^{T} R_t$$<p class="small">What return can I expect in <b>one</b> average period?</p></div>
  <div class="fcard"><span class="flabel">Geometric mean</span>$$\bar R_G = \Big[\prod_{t=1}^{T}(1 + R_t)\Big]^{1/T} - 1$$<p class="small">At what constant rate did the money <b>grow</b> over several periods?</p></div>
  <div class="fcard"><span class="flabel">Harmonic mean</span>$$\bar X_H = \frac{n}{\sum_{i=1}^{n} \frac{1}{X_i}}$$<p class="small">What was our <b>average price</b> if we always bought for the same amount of money?</p></div>
</div>
<div class="fcard wide"><span class="flabel">Order, if the (positive) numbers are not all equal</span>$$\text{harmonic} \lt \text{geometric} \lt \text{arithmetic}$$</div>

<h3>Arithmetic or geometric: where did the money go?</h3>
<p>Take two years: +30%, then −30%. The arithmetic mean is zero, yet we have less money: $100 \to 130 \to 91$. The geometric mean shows this correctly: $\sqrt{1.3\cdot 0.7} - 1 = -4.61\%$ a year. The gap between the two averages is called <b>volatility drag</b>, and it is roughly half the variance.</p>
<div class="viz" id="viz-drag"></div>
<details class="derive"><summary>Derivation: why is the gap half the variance?</summary>
<p>The logarithm of the geometric growth factor is the arithmetic mean of the logarithms:</p>
$$\ln(1 + \bar R_G) = \frac{1}{T}\sum_{t=1}^{T}\ln(1 + R_t)$$
<p>For small returns $\ln(1 + R) \approx R - \tfrac12 R^2$. Use this on both sides and take averages:</p>
$$\bar R_G - \tfrac12 \bar R_G^2 \approx \bar R_A - \tfrac12\big(\sigma^2 + \bar R_A^2\big)$$
<p>because the average of the squares equals the variance plus the square of the average. The squares of the two means are almost equal, so they cancel, and we are left with</p>
$$\bar R_G \approx \bar R_A - \frac{\sigma^2}{2}$$
<p>Without any variation $\sigma = 0$ and the two means are equal. That is the only such case.</p>
</details>
<div class="box warn"><p><b>A geometric mean is not always an annual return.</b> For the geometric mean the root is the number of <b>periods</b>. For an annual return it is the number of <b>years</b>. The growth factors of four semiannual returns (3%, −1.5%, 2%, 1%) multiply to 1.04519. The fourth root gives 1.11% per <i>half-year</i>, the square root (two years) gives 2.24% per <i>year</i>.</p></div>

<h3>Harmonic mean: the average price of a regular buyer</h3>
<p>Whoever invests <b>the same amount of money</b> every month (<i>cost averaging</i>) gets more units in cheap months and fewer in expensive ones. Low prices therefore carry more weight, and the average price paid is below the simple average of the prices.</p>
<div class="viz" id="viz-harm"></div>
<p>This is a mathematical fact, not a free lunch. The average cost is lower, but part of the money waited longer before it was invested. In a steadily rising market, investing everything at once would have done better.</p>
<h3>What about outliers?</h3>
<p>A single extreme month can pull the arithmetic mean far away. There are two usual remedies. A <b>trimmed mean</b> <b>drops</b> a small percentage of the lowest and highest values. A <b>winsorized mean</b> keeps the number of observations but <b>replaces</b> the extreme values with a cut-off value. Both are more stable, but they soften exactly the information a risk manager cares about most.</p>
<table class="t"><tr><th>The question</th><th>Average</th><th>Why</th></tr>
<tr><td>What is the best estimate of next year’s return?</td><td>arithmetic</td><td>unbiased estimate of the expected value</td></tr>
<tr><td>At what rate did wealth grow over five years?</td><td>geometric</td><td>includes compounding</td></tr>
<tr><td>What is the average purchase price with equal monthly amounts?</td><td>harmonic</td><td>the amount is constant, not the number of units</td></tr>
<tr><td>What is typical if a few values are extreme or wrong?</td><td>trimmed, winsorized</td><td>reduces the effect of outliers</td></tr></table>
</section>

<section class="sec" id="cr-weight">
<h2><span class="num">4</span>Money-weighted and time-weighted return</h2>
<p>A fund returns +20% in the first year and −10% in the second. A client starts with 1000 euros and, encouraged by the good first year, adds another 1800. At the end the client has 2700 euros. The fund’s two-year return is +8%, yet the client has less than the 2800 euros paid in. Who is right?</p>
<div class="deal" data-deal="client"></div>
<div class="compare">
  <div><b style="color:var(--accent)">Time-weighted return (TWR)</b><p><b>Question:</b> did the manager choose well?</p><p>It measures what became of a single euro left in the fund from start to finish. The size and timing of contributions drop out.</p></div>
  <div><b style="color:var(--accent)">Money-weighted return (MWR)</b><p><b>Question:</b> how much did the client’s money earn?</p><p>It is the internal rate of return of the client’s cash flows. Periods with more money invested count for more.</p></div>
</div>
<h3>Time-weighted return in three steps</h3>
<ol class="steps">
  <li><b>Cut</b><p>At every significant contribution or withdrawal we close a subperiod and value the portfolio <b>immediately before</b> the cash flow.</p></li>
  <li><b>Subperiod returns</b><p>We calculate a holding period return for each.</p>$$R_1 = \frac{1200}{1000} - 1 = 20\%$$$$R_2 = \frac{2700}{3000} - 1 = -10\%$$</li>
  <li><b>Link and annualize</b><p>We multiply the growth factors. If the whole period is longer than a year, we take the root by the number of years.</p>$$TWR = \big(1.20\cdot 0.90\big)^{1/2} - 1 = 3.92\%\ \text{a year}$$</li>
</ol>
<h3>Money-weighted return: solving an equation</h3>
<p>We write down the cash flows from the investor’s point of view and look for the $r$ at which their present values add up to zero:</p>
$$\sum_{t=0}^{T}\frac{CF_t}{(1 + MWR)^t} = 0 \quad\Rightarrow\quad -1000 - \frac{1800}{1 + r} + \frac{2700}{(1 + r)^2} = 0 \quad\Rightarrow\quad r = -2.65\%$$
<details class="derive"><summary>Derivation: solving by hand, and why the contribution drops out of the TWR</summary>
<p><b>MWR for two periods.</b> Multiply the equation by $(1+r)^2$ and let $x = 1 + r$. The result is a quadratic equation:</p>
$$1000\,x^2 + 1800\,x - 2700 = 0 \;\Rightarrow\; x = \frac{-1800 + \sqrt{1800^2 + 4\cdot 1000\cdot 2700}}{2000} = 0.9735$$
<p>With more periods there is usually no simple formula, and the calculator searches by trial and error.</p>
<p><b>Why the TWR ignores the contribution.</b> Let the opening value be $V_0$ and the contribution $D$. At the end of the first subperiod the account holds $V_0(1+R_1)$. The second subperiod starts from $V_0(1+R_1) + D$ and ends at $\big(V_0(1+R_1) + D\big)(1+R_2)$. The second subperiod return is</p>
$$\frac{\big(V_0(1+R_1) + D\big)(1 + R_2)}{V_0(1+R_1) + D} - 1 = R_2$$
<p>$D$ appears in both the numerator and the denominator, so it cancels. The TWR depends only on $R_1$ and $R_2$, not on the amount of money.</p>
</details>
<div class="viz" id="viz-mwr"></div>
<div class="box key"><p><b>Rule of thumb.</b> If a large contribution comes just before a <b>poor</b> period, MWR &lt; TWR. If it comes just before a <b>good</b> period, MWR &gt; TWR. With no cash flows in between, the two are equal. A withdrawal works the other way round: taking money out before a good period lowers the MWR.</p></div>
<h3>Which one, and when?</h3>
<p>In asset management the standard is the TWR, because the manager usually does not control the client’s contributions. It would be unfair to blame the manager because the client brought money at a bad time. If, however, <b>the manager controls the timing of the cash flows</b>, the MWR is appropriate, because timing is then part of the manager’s performance. Private equity is the typical example: the manager calls the capital and decides when to exit.</p>
<h3>How is a performance report made in practice?</h3>
<ol class="steps">
  <li><b>Daily valuation</b><span class="who">custodian, fund accounting</span><p>At the end of each day the portfolio is valued at market prices, including accrued interest.</p></li>
  <li><b>Separating the cash flows</b><span class="who">fund accounting</span><p>An external cash flow is money the client adds or withdraws. A dividend received and reinvested inside the fund is not external. It is part of the return.</p></li>
  <li><b>Subperiod returns and linking</b><span class="who">performance team</span><p>Daily returns are linked into monthly, quarterly and yearly time-weighted returns.</p></li>
  <li><b>Gross and net versions</b><span class="who">performance team</span><p>The return is calculated both before and after the management fee.</p></li>
  <li><b>Comparison</b><span class="who">risk management, client</span><p>The result is compared with a benchmark of similar risk that was chosen in advance. A return on its own does not tell us whether the manager was skilful.</p></li>
</ol>
<div class="box"><p><b>Calculator (TI BA II Plus) for the MWR above:</b></p>
<table class="t"><tr><th>Keys</th><th>What it does</th></tr>
<tr><td><code>CF</code> <code>2ND</code> <code>CLR WORK</code></td><td>cash flow mode, clear old data</td></tr>
<tr><td><code>1000</code> <code>+/−</code> <code>ENTER</code> <code>↓</code></td><td>initial investment (CF0)</td></tr>
<tr><td><code>1800</code> <code>+/−</code> <code>ENTER</code> <code>↓</code> <code>↓</code></td><td>contribution at the end of year 1 (C01), frequency stays 1</td></tr>
<tr><td><code>2700</code> <code>ENTER</code></td><td>final value (C02)</td></tr>
<tr><td><code>IRR</code> <code>CPT</code></td><td>−2.65</td></tr></table>
<p class="small">The signs only have to be consistent: if you reverse all of them, the IRR stays the same.</p></div>
</section>
<section class="sec" id="cr-irr">
<h2><span class="num">5</span>IRR traps</h2>
<p>The money-weighted return is an IRR, so it inherits all the weaknesses of the IRR. They do not show up with simple cash flows, where we first pay and then only receive. With more complex investments, such as private equity and real estate, they can mislead. <span class="small">(This part goes beyond the CFA reading. It is required in CAIA Level I, and in the CFA programme IRR comes back in corporate finance.)</span></p>
<div class="compare" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">
  <div><b>1. There can be several solutions</b><p>If the cash flows change sign more than once (investment, income, then clean-up cost), the equation may have several roots, or none. There are at most as many solutions as sign changes.</p><p class="ok">✓ Look at the net present value at a sensible discount rate instead.</p></div>
  <div><b>2. For a loan, lower is better</b><p>If we receive money first and pay later, the IRR is the <b>cost</b> of financing. A high value is bad news.</p><p class="ok">✓ Always check the order of the signs first.</p></div>
  <div><b>3. It does not see size</b><p>10 euros growing to 20: IRR 100%. 1000 euros growing to 1250: IRR 25%. At an 8% discount rate the first creates 8.5 euros of value, the second 157.4.</p><p class="ok">✓ When only one can be chosen, net present value decides.</p></div>
  <div><b>4. It cannot be averaged</b><p>The IRRs of the two investments above average 62.5%. The IRR of the combined cash flows (−1010, +1270) is only 25.7%.</p><p class="ok">✓ For a portfolio, add up the cash flows and calculate again.</p></div>
</div>
<div class="viz" id="viz-irr"></div>
<h3>Reinvestment and the modified IRR</h3>
<p>The IRR is silent about what happens to money received along the way. But if we claim that the whole initial amount grew at this rate until the end, we assume that interim payments were also reinvested <b>at the IRR</b>. With a high IRR this is rarely realistic. The <b>modified IRR</b> (MIRR) states the assumption openly: receipts are compounded to the end at a chosen reinvestment rate, and payments are discounted to the start at a financing rate.</p>
$$MIRR = \left(\frac{FV(\text{receipts})}{PV(\text{payments})}\right)^{1/T} - 1$$
<p><b>Example.</b> We invest 1000 and receive 700, 500 and 200 over the next three years. The IRR is 23.56%. If the money received can be reinvested at only 6%, we end up with $700\cdot 1.06^2 + 500\cdot 1.06 + 200 = 1516.5$, which is <b>14.89%</b> a year. The MIRR has a single value, but at a price: it also depends on the rates we choose, not only on the investment.</p>
<h3>J-curve: why does a good private equity fund start with a loss?</h3>
<p>The <b>interim IRR</b> of a private equity fund is calculated from the cash flows so far and the estimated value of the companies still held. In the early years fees are charged immediately, while gains in value are recognized late, out of caution. The measure is therefore negative first and rises later. The curve looks like the letter J.</p>
<div class="viz" id="viz-j"></div>
</section>

<section class="sec" id="cr-ann">
<h2><span class="num">6</span>Annualizing and continuous compounding</h2>
<p>A 1.2% return over 45 days and a 4.7% return over 500 days cannot be compared directly. Annualizing puts them on a common time unit: what if the same pace lasted exactly one year?</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Annualized return</span>$$R_{\text{annual}} = (1 + HPR)^{365/n} - 1$$<p class="small">$n$ is the holding period in days. With weeks the exponent is $52/n$, with months $12/n$.</p></div>
  <div class="fcard"><span class="flabel">Present value, compounding $m$ times a year</span>$$PV = FV_N\Big(1 + \frac{r_s}{m}\Big)^{-mN}$$<p class="small">$r_s$ is the stated annual rate, $N$ the number of years.</p></div>
  <div class="fcard"><span class="flabel">Continuously compounded (log) return</span>$$r_{cc} = \ln\frac{P_1}{P_0} = \ln(1 + HPR)$$<p class="small">Additive over time: the two-period log return is the sum of the two one-period log returns.</p></div>
</div>
<p>Two examples. 1.2% over 45 days: $1.012^{365/45} - 1 = 10.16\%$. A 500-day bill bought at 955 pays 1000: $(1000/955)^{365/500} - 1 = 3.42\%$. In the first case the exponent is above one and magnifies the return. In the second it is below one and scales the return down to a single year.</p>
<div class="viz" id="viz-ann"></div>
<div class="box warn"><p><b>When does annualizing mislead?</b> The shorter the period, the larger the exponent, and luck is raised to that power as well. This is why performance standards such as GIPS do not allow returns for periods shorter than one year to be annualized in performance reports.</p></div>
<h3>Why does the compounding frequency matter?</h3>
<p>If the bank credits interest several times a year, the interest starts to earn interest too. The same stated rate of 7.2% then gives a higher <i>effective</i> annual rate and a lower present value. The value today of 10,000 euros due in one year:</p>
<table class="t"><tr><th>Compounding</th><th>$m$</th><th>Effective annual rate</th><th>Present value (EUR)</th></tr>
<tr><td>annual</td><td>1</td><td>7.200%</td><td>9328.36</td></tr><tr><td>semiannual</td><td>2</td><td>7.330%</td><td>9317.09</td></tr><tr><td>quarterly</td><td>4</td><td>7.397%</td><td>9311.27</td></tr>
<tr><td>monthly</td><td>12</td><td>7.442%</td><td>9307.31</td></tr><tr><td>daily</td><td>365</td><td>7.465%</td><td>9305.38</td></tr><tr><td>continuous</td><td>∞</td><td>7.466%</td><td>9305.31</td></tr></table>
<p>The series does not grow without limit. It approaches $e^{0.072} - 1$. This limit is <b>continuous compounding</b>. Conversions between compounding rules are covered in detail in the university chapter <a href="#/bnp/hozamok">Hozamok</a> (in Hungarian).</p>
<details class="derive"><summary>Derivation: why do log returns add up over time, but not across assets?</summary>
<p>Over two consecutive periods the price ratio is a product, and the logarithm of a product is a sum:</p>
$$\ln\frac{P_2}{P_0} = \ln\Big(\frac{P_1}{P_0}\cdot\frac{P_2}{P_1}\Big) = \ln\frac{P_1}{P_0} + \ln\frac{P_2}{P_1}$$
<p>The wealth in a portfolio, however, is the sum of its assets <i>in money</i>. Split your money equally between two assets, one returning +50% and the other −50%: the portfolio return is exactly zero. The average of the log returns is $\tfrac12(\ln 1.5 + \ln 0.5) = -14.4\%$, which is wrong. The rule: <b>log returns across time, simple returns across assets.</b></p>
</details>
</section>

<section class="sec" id="cr-major">
<h2><span class="num">7</span>Gross, net, after-tax, real and leveraged return</h2>
<p>For the same investment the manager, the client and the tax office will each quote a different number. Each one is useful if we know what has already been deducted.</p>
<table class="t"><tr><th>Measure</th><th>What has been deducted?</th><th>What is it good for?</th></tr>
<tr><td><b>Gross</b></td><td>trading costs yes, management and administration fees no</td><td>judging the manager’s investment skill</td></tr>
<tr><td><b>Net</b></td><td>management and administration fees as well</td><td>what the client receives, comparing funds</td></tr>
<tr><td><b>Pretax nominal</b></td><td>neither tax nor inflation</td><td>the default way of quoting a return</td></tr>
<tr><td><b>After-tax nominal</b></td><td>tax as well</td><td>decisions of one particular investor</td></tr>
<tr><td><b>Real</b></td><td>inflation as well</td><td>change in purchasing power, comparing countries and eras</td></tr></table>
<div class="box warn"><p><b>Trap:</b> trading commissions are missing from the gross return too. The return could not have been earned without them: the cost of buying and selling is part of the investment decision. So a “return before fees and commissions” is neither gross nor net.</p></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Real return, exact</span>$$1 + R_{\text{real}} = \frac{1 + R_{\text{nom}}}{1 + \pi}$$<p class="small">Approximation: $R_{\text{nom}} - \pi$. With positive inflation and a positive real return the exact value is smaller.</p></div>
  <div class="fcard"><span class="flabel">From its components</span>$$1 + R_{\text{real}} = (1 + r_{\text{real}})(1 + RP)$$<p class="small">The real return on a risky investment consists of the real risk-free rate and the risk premium ($RP$). Inflation cancels out.</p></div>
</div>
<div class="viz" id="viz-fall"></div>

<h3>Leveraged return</h3>
<p>If an investor borrows on top of their own money, gains and losses arise on the larger amount but are measured against their <b>own</b> money. The same effect appears with futures, where only a margin deposit is needed, and with real estate, where a mortgage pays most of the price.</p>
<div class="deal" data-deal="lev"></div>
<div class="fcard wide"><span class="flabel">Leveraged return on the investor’s own money</span>$$R_L = \frac{r(V_0 + V_B) - r_B V_B}{V_0} = r + \frac{V_B}{V_0}(r - r_B)$$</div>
<details class="derive" open><summary>Derivation: what does the second form tell us?</summary>
<p>The total amount invested is $V_0 + V_B$, and it earns $r(V_0 + V_B)$. The lender receives interest of $r_B V_B$ out of this. Expanding the brackets:</p>
$$R_L = \frac{rV_0 + rV_B - r_B V_B}{V_0} = r + \frac{V_B}{V_0}(r - r_B)$$
<p>So leverage does not multiply the return. It multiplies the <b>difference</b> between the return and the borrowing rate. If $r \gt r_B$, every borrowed euro works for us. If $r \lt r_B$, every borrowed euro eats into our own money. If $r = r_B$, leverage has no effect on the return.</p>
</details>
<div class="viz" id="viz-lev"></div>
</section>

<section class="sec" id="cr-qa">
<h2><span class="num">8</span>Theory questions with sample answers</h2>
<p>CFA Level I is multiple choice, but to find the right option you need to be able to explain the reasoning. A good answer has four parts: <b>definition, reason, example, limitation.</b> Try it yourself first, then open the sample answer.</p>
<div class="qa-list">
<div class="qa"><div class="qa-q"><span class="qa-n">T1</span>Why can an interest rate be a required return, a discount rate and an opportunity cost at the same time?</div><details><summary>Sample answer</summary>
<p>Because all three describe the same price through different eyes. For the lender it is the lowest return at which they will part with their money, a <b>required return</b>. For the analyst it shows how much less later money is worth, a <b>discount rate</b>. For the consumer it is what they give up by spending now, an <b>opportunity cost</b>. Example: at a market rate of 5% the lender asks for 105 euros in exchange for 100, next year’s 105 is worth 100 today, and whoever spends 100 now gives up 105. Limitation: the three agree only for investments with the same risk and maturity.</p>
<ul class="qa-k"><li>three viewpoints, one price</li><li>numerical example</li><li>same risk and maturity</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">T2</span>What makes up the required yield of a corporate bond? Which part changes if expected inflation rises, and which if the company is downgraded?</div><details><summary>Sample answer</summary>
<p>Five parts: the real risk-free rate (time preference), an inflation premium, and default risk, liquidity and maturity premiums. The first two together are the nominal risk-free rate. Higher expected inflation raises the <b>inflation premium</b>, which lifts the yield of every bond, including government bonds. A downgrade raises the <b>default risk premium</b> of that one company. The liquidity premium often rises too, because fewer investors want to buy the bond. The split is a way of thinking: the market shows only the total, and we estimate the parts by comparing securities.</p>
<ul class="qa-k"><li>five components</li><li>common versus company-specific effect</li><li>side effect on liquidity</li><li>only the total is observable</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">T3</span>When do we use the arithmetic mean and when the geometric mean? Which is larger, and why?</div><details><summary>Sample answer</summary>
<p>The <b>arithmetic</b> mean is an unbiased estimate of the expected return in a single future period. The <b>geometric</b> mean is the constant rate that would have led to the same final wealth, so it measures past performance over several periods. The geometric mean is never larger than the arithmetic mean, and they are equal only if the return never changes. The reason is that returns multiply, and after a loss we start from a smaller base. The gap is roughly half the variance, so it grows with volatility. Example: the arithmetic mean of +30% and −30% is 0, the geometric mean is −4.6%.</p>
<ul class="qa-k"><li>one period ahead, several periods back</li><li>compounding</li><li>gap ≈ half the variance</li><li>when they are equal</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">T4</span>Why does a regular buyer pay less on average than the average price? Does this guarantee a profit?</div><details><summary>Sample answer</summary>
<p>The same amount of money buys more units at a low price, so low prices carry more weight. The average cost is the <b>harmonic</b> mean of the prices, which is always below the arithmetic mean if prices vary. It does not guarantee a profit. If the price keeps falling, even the lower average cost can be above the market price. If it keeps rising, investing everything at the start would have been better. The real benefit is discipline: there is no need to guess the right moment.</p>
<ul class="qa-k"><li>constant amount, varying number of units</li><li>harmonic &lt; arithmetic</li><li>no guaranteed profit</li><li>lower timing risk</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">T5</span>A client says the manager is bad because the client lost money, although the fund reports +8%. Who is right?</div><details><summary>Sample answer</summary>
<p>Both numbers can be correct. The fund reports a <b>time-weighted</b> return, which measures the manager’s decisions and ignores contributions. The client feels their own <b>money-weighted</b> return, in which periods with more money invested count for more. If the client added a lot after the good year and before the bad one, their money-weighted return can be negative. The difference comes from the client’s timing, which was not the manager’s decision. The manager should be judged by the TWR, compared with a suitable benchmark.</p>
<ul class="qa-k"><li>two measures, two questions</li><li>timing of the contribution</li><li>who made the decision</li><li>benchmark</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">T6</span>When is it right to judge a manager by the money-weighted return?</div><details><summary>Sample answer</summary>
<p>When the manager decides when money moves in and out. A private equity manager calls the capital and chooses when to exit, so timing is part of the job. There is also a practical reason: without daily market prices the subperiods cannot be valued reliably. The limitations matter: an IRR may have several solutions, cannot be averaged, and does not show the size of the investment. It is therefore usually read together with a value multiple and the net present value.</p>
<ul class="qa-k"><li>control over cash flows</li><li>no market price</li><li>limitations of the IRR</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">T7</span>Why do analysts like continuously compounded returns, and what is their drawback?</div><details><summary>Sample answer</summary>
<p>Because they <b>add up</b> over time: a weekly log return is the sum of the daily ones. This simplifies averaging, scaling volatility with time, and statistical modelling. Prices also stay positive, because $P_1 = P_0 e^{r_{cc}}$ is always above zero. The drawback is that they cannot be weighted across assets: the log return of a portfolio is not the weighted average of the log returns. For large moves they also differ a lot from the usual percentage. For example, the log return of +50% is 40.5%.</p>
<ul class="qa-k"><li>additive over time</li><li>positive prices</li><li>not additive across assets</li><li>numerical example</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">T8</span>“Leverage increases return.” Assess this statement.</div><details><summary>Sample answer</summary>
<p>It is true only under a condition. The formula is $R_L = r + \frac{V_B}{V_0}(r - r_B)$, so leverage magnifies the <b>difference</b> between the return on the assets and the borrowing rate. If the assets earn more than the borrowing rate, the return on the investor’s own money rises. If they earn less, it falls, and all of the investor’s money can be lost although the assets lost only part of their value. What rises for certain is the <b>variability</b> of the return: with a fixed borrowing rate the standard deviation is multiplied by $1 + V_B/V_0$.</p>
<ul class="qa-k"><li>formula and condition</li><li>magnifies in both directions</li><li>standard deviation always rises</li></ul></details></div>
</div>
</section>

<section class="sec" id="cr-calc">
<h2><span class="num">9</span>Worked problems</h2>
<p>Every solution follows the same path: what is being asked, which formula and why, substitution, and what the result means.</p>
<div class="qa-list">
<div class="qa"><div class="qa-q"><span class="qa-n">P1</span><div><b>Reading premiums.</b> Expected inflation is 2.4%. Yields: B1, one-year government bond, 4.1%; B2, ten-year government bond, 5.2%; B3, ten-year liquid corporate bond, 6.9%; B4, ten-year corporate bond with the same rating but rarely traded, 7.6%. Find the maturity, default risk and liquidity premiums and the real risk-free rate.</div></div><details><summary>Step-by-step solution</summary>
<ol class="steps"><li><b>What is being asked?</b><p>The individual premiums. We look for pairs that differ in only one feature.</p></li>
<li><b>The pairs</b><p>B2 and B1 differ only in maturity, B3 and B2 only in credit risk, B4 and B3 only in liquidity.</p>$$MP = 5.2 - 4.1 = 1.1\%$$$$DRP = 6.9 - 5.2 = 1.7\%$$$$LP = 7.6 - 6.9 = 0.7\%$$</li>
<li><b>Real risk-free rate</b>$$r_{\text{real}} = \frac{1.041}{1.024} - 1 = 1.66\%$$<p>Approximation: 4.1 − 2.4 = 1.7%.</p></li>
<li><b>Interpretation</b><p>The yield of B4 is 7.6% = 1.7 + 2.4 + 1.1 + 1.7 + 0.7. We assumed that the government bonds are liquid and free of default risk, and that expected inflation is the same for both maturities.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">P2</span><div><b>Averages.</b> A fund returns +14%, −8% and +11% in three consecutive years. Find the three-year return, the arithmetic mean and the geometric mean.</div></div><details><summary>Step-by-step solution</summary>
<ol class="steps"><li><b>Three-year return</b>$$1.14\cdot 0.92\cdot 1.11 - 1 = 16.42\%$$</li>
<li><b>Arithmetic mean</b>$$\frac{14 - 8 + 11}{3} = 5.67\%$$</li>
<li><b>Geometric mean</b>$$1.16417^{1/3} - 1 = 5.20\%$$</li>
<li><b>Interpretation and check</b><p>The money grew by 5.20% a year: $1.0520^3 \approx 1.164$. The variance of the returns is 0.0095, half of it is 0.0047, and 5.67 − 0.47 = 5.20%, so the approximation works well.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">P3</span><div><b>Average cost.</b> An investor buys fund units for 600 euros a month for three months, at prices of 25, 20 and 16 euros. What is the average price paid?</div></div><details><summary>Step-by-step solution</summary>
<ol class="steps"><li><b>Which average?</b><p>The amount is constant and the number of units varies, so harmonic.</p></li>
<li><b>Substitution</b>$$\frac{3}{\frac{1}{25} + \frac{1}{20} + \frac{1}{16}} = \frac{3}{0.1525} = 19.67\ \text{euros}$$</li>
<li><b>Check with units</b>$$\frac{3\cdot 600}{24 + 30 + 37.5} = \frac{1800}{91.5} = 19.67$$</li>
<li><b>Interpretation</b><p>The arithmetic mean would be 20.33 and the geometric 20.00. The order holds: 19.67 &lt; 20.00 &lt; 20.33.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">P4</span><div><b>MWR and TWR with dividends.</b> An investor buys one share today for 80 euros. After one year they receive a 2 euro dividend and buy two more shares at 90 euros each. At the end of year 2 each of the three shares pays a 2 euro dividend, and all are sold at 99 euros. Find the money-weighted and time-weighted returns.</div></div><details><summary>Step-by-step solution</summary>
<ol class="steps"><li><b>Cash flows from the investor’s point of view</b>$$CF_0 = -80$$$$CF_1 = +2 - 180 = -178$$$$CF_2 = 3\cdot(99 + 2) = +303$$</li>
<li><b>Money-weighted return</b>$$80x^2 + 178x - 303 = 0$$$$x = \frac{-178 + \sqrt{178^2 + 4\cdot 80\cdot 303}}{160} = 1.1292$$<p>MWR = <b>12.92%</b>.</p></li>
<li><b>Time-weighted return</b><p>We follow a single share, the number of shares does not matter:</p>$$R_1 = \frac{90 + 2}{80} - 1 = 15.0\%$$$$R_2 = \frac{99 + 2}{90} - 1 = 12.22\%$$$$TWR = \sqrt{1.15\cdot 1.1222} - 1 = 13.60\%$$</li>
<li><b>Interpretation</b><p>More money was invested in the second year, and that was the weaker year, so MWR &lt; TWR.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">P5</span><div><b>Annualizing.</b> An investment a) gains 1.2% in 45 days, b) loses 2.5% in 100 days, c) grows from 955 to 1000 in 500 days. Find the annualized returns.</div></div><details><summary>Step-by-step solution</summary>
<ol class="steps"><li><b>Formula</b><p>The exponent is 365 divided by the number of days.</p></li>
<li><b>Substitution</b>$$1.012^{365/45} - 1 = 10.16\%$$$$0.975^{365/100} - 1 = -8.83\%$$$$\left(\tfrac{1000}{955}\right)^{365/500} - 1 = 3.42\%$$</li>
<li><b>Interpretation</b><p>In b) simple scaling would give −2.5 · 3.65 = −9.1%. The compounded loss is smaller, because each further loss hits a smaller amount. In c) a 4.71% return is scaled back to one year, so the number gets smaller.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">P6</span><div><b>Log return.</b> A share rises from 64 to 72 euros in one year. What is the continuously compounded return? If the log return is −5% in the next year, what is the simple return over the two years?</div></div><details><summary>Step-by-step solution</summary>
<ol class="steps"><li><b>Log return</b>$$r_{cc} = \ln\frac{72}{64} = \ln 1.125 = 11.78\%$$</li>
<li><b>Add the two years</b>$$11.78\% - 5\% = 6.78\%$$</li>
<li><b>Back to a simple return</b>$$e^{0.0678} - 1 = 7.01\%$$</li>
<li><b>Interpretation</b><p>The log return (11.78%) is always below the matching simple return (12.5%), except when the return is zero.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">P7</span><div><b>From gross to real.</b> A portfolio gains 11% before any costs. Trading costs are 0.4%, the management fee is 1.2% (both on opening wealth), tax is 20% of the net return, and inflation is 3.5%. Find the gross, net, after-tax and after-tax real returns.</div></div><details><summary>Step-by-step solution</summary>
<ol class="steps"><li><b>Gross</b><p>Only trading costs are deducted.</p>$$11.0 - 0.4 = 10.6\%$$</li>
<li><b>Net</b>$$10.6 - 1.2 = 9.4\%$$</li>
<li><b>After-tax nominal</b>$$9.4\%\cdot(1 - 0.20) = 7.52\%$$</li>
<li><b>After-tax real</b>$$\frac{1.0752}{1.035} - 1 = 3.88\%$$<p>Of the 11%, only 3.9% is left as extra purchasing power. The order matters: tax is charged on the nominal return, so inflation comes last.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">P8</span><div><b>Leverage.</b> A fund has 200 million euros of its own money and borrows 300 million at 5%. What is the leveraged return if the assets return a) 7%, b) 3%? At what loss on the assets is the fund’s own money wiped out?</div></div><details><summary>Step-by-step solution</summary>
<ol class="steps"><li><b>Leverage</b>$$\frac{V_B}{V_0} = \frac{300}{200} = 1.5$$</li>
<li><b>a) and b)</b>$$7\% + 1.5\cdot(7\% - 5\%) = 10\%$$$$3\% + 1.5\cdot(3\% - 5\%) = 0\%$$</li>
<li><b>Check in money</b><p>a) $0.07\cdot 500 = 35$ million, less 15 million interest, leaves 20 million, which is 10% of 200 million.</p></li>
<li><b>The point of total loss</b>$$r + 1.5(r - 0.05) = -1 \;\Rightarrow\; r = \frac{-1 + 0.075}{2.5} = -37\%$$<p>A 37% fall in the assets wipes out all of the fund’s own money. Without leverage it would be a 37% loss.</p></li></ol></details></div>
</div>
</section>

<section class="sec" id="cr-test">
<h2><span class="num">10</span>CFA-style test</h2>
<p>CFA Level I questions have <b>three</b> options, and you have about a minute and a half for each. Click the option you think is right, and the explanation appears at once. <span class="small">(These are original questions, not official exam questions.)</span></p>
<p class="mcq-score" aria-live="polite"></p>
<div class="mcq-list">
<div class="mcq" data-ok="1"><p>The yield on a short-term government bill with no default risk is best described as a:</p><button>real risk-free rate</button><button>nominal risk-free rate</button><button>maturity premium</button><div class="ans">It contains expected inflation, so it is nominal. The real risk-free rate is lower by the inflation premium (if expected inflation is positive).</div></div>
<div class="mcq" data-ok="2"><p>Two bonds have the same issuer and maturity, but one hardly trades. The difference in their yields is most likely a:</p><button>default risk premium</button><button>inflation premium</button><button>liquidity premium</button><div class="ans">Issuer and maturity are the same. Only the ease of selling differs.</div></div>
<div class="mcq" data-ok="0"><p>A share is bought at 60 and is worth 57 a year later. It paid a dividend of 2.40. The holding period return is:</p><button>−1.0%</button><button>−5.0%</button><button>+4.0%</button><div class="ans">$(57 - 60 + 2.40)/60 = -0.6/60 = -1\%$. The −5% is only the capital loss, the +4% only the dividend yield.</div></div>
<div class="mcq" data-ok="1"><p>A fund’s five-year past performance, including compounding, is best described by the:</p><button>arithmetic mean</button><button>geometric mean</button><button>harmonic mean</button><div class="ans">Returns multiply, so the constant growth rate is the geometric mean.</div></div>
<div class="mcq" data-ok="0"><p>Units are bought for the same amount each month at prices of 10, 12 and 15. The average price paid is:</p><button>12.00</button><button>12.16</button><button>12.33</button><div class="ans">Harmonic mean: $3/(0.1 + 0.0833 + 0.0667) = 3/0.25 = 12$. The 12.16 is the geometric and the 12.33 the arithmetic mean.</div></div>
<div class="mcq" data-ok="2"><p>A client makes a large contribution just before a very strong year. Most likely:</p><button>MWR = TWR</button><button>MWR &lt; TWR</button><button>MWR &gt; TWR</button><div class="ans">Most money was invested in the strong year, which pulls up the money-weighted return. The TWR does not change.</div></div>
<div class="mcq" data-ok="1"><p>A portfolio returns +10% in the first half-year and, after a large withdrawal, −5% in the second. The time-weighted return for the year is:</p><button>unknown without the size of the withdrawal</button><button>4.5%</button><button>5.0%</button><div class="ans">$1.10\cdot 0.95 - 1 = 4.5\%$. The size of the withdrawal does not matter for time-weighting. The 5% comes from adding by mistake.</div></div>
<div class="mcq" data-ok="2"><p>An investment earns 2% in 73 days. Annualized, this is closest to:</p><button>7.3%</button><button>10.0%</button><button>10.4%</button><div class="ans">$365/73 = 5$, so $1.02^5 - 1 = 10.41\%$. The 10.0% is simple multiplication without compounding.</div></div>
<div class="mcq" data-ok="0"><p>The nominal return is 9% and inflation is 4%. The exact real return is closest to:</p><button>4.8%</button><button>5.0%</button><button>5.2%</button><div class="ans">$1.09/1.04 - 1 = 4.81\%$. The 5% is only an approximation.</div></div>
<div class="mcq" data-ok="1"><p>Which item reduces the net return but not the gross return?</p><button>broker’s commission</button><button>management fee</button><button>inflation</button><div class="ans">Commissions are missing from the gross return too. Inflation is in neither. It appears only in the real return.</div></div>
<div class="mcq" data-ok="0"><p>The return on the assets equals the borrowing rate. If the fund doubles its borrowing, its leveraged return:</p><button>does not change</button><button>rises</button><button>falls</button><div class="ans">$r - r_B = 0$, so leverage magnifies zero. Risk does rise, because nothing guarantees that the two stay equal.</div></div>
<div class="mcq" data-ok="2"><p>A project has cash flows with the signs −, +, +, −. Which statement is most accurate?</p><button>It has exactly two IRRs.</button><button>Its IRR is negative.</button><button>It has at most two IRRs.</button><div class="ans">There are two sign changes, so at most two solutions. There may be none, which is why net present value is the safe guide here.</div></div>
</div>
</section>

<section class="sec" id="cr-sum">
<h2><span class="num">11</span>Summary before the exam</h2>
<h3>Which formula, and when?</h3>
<table class="t"><tr><th>The question mentions</th><th>Formula</th><th>Watch out for</th></tr>
<tr><td>purchase price, final price, dividend</td><td>$(P_1 - P_0 + I_1)/P_0$</td><td>always divide by the starting price</td></tr>
<tr><td>returns of several years, “compound annual rate”</td><td>$[\prod(1+R_t)]^{1/T} - 1$</td><td>for an annual rate the root is the number of years</td></tr>
<tr><td>regular purchases for equal amounts</td><td>$n/\sum(1/X_i)$</td><td>positive numbers only</td></tr>
<tr><td>contributions and withdrawals, the client’s result</td><td>IRR (MWR)</td><td>consistent signs, the final value is a cash flow too</td></tr>
<tr><td>contributions and withdrawals, judging the manager</td><td>$\prod(1+R_t) - 1$ (TWR)</td><td>cut at every cash flow, annualize at the end</td></tr>
<tr><td>number of days</td><td>$(1+HPR)^{365/n} - 1$</td><td>a power, not a multiplication</td></tr>
<tr><td>“continuously compounded”</td><td>$\ln(P_1/P_0)$</td><td>the way back is $e^{r_{cc}} - 1$</td></tr>
<tr><td>inflation</td><td>$(1+R_{\text{nom}})/(1+\pi) - 1$</td><td>tax first, inflation last</td></tr>
<tr><td>borrowing on top of own money</td><td>$r + (V_B/V_0)(r - r_B)$</td><td>debt to own money, not debt to total assets</td></tr></table>
<h3>Common mistakes</h3>
<div class="compare">
  <div><b>✗ “+50%, then −50%, so I am back to zero.”</b><p class="ok">✓ $1.5\cdot 0.5 = 0.75$, a loss of 25%.</p></div>
  <div><b>✗ “The final value does not belong in the MWR.”</b><p class="ok">✓ It does: we treat it as if everything were withdrawn on the last day.</p></div>
  <div><b>✗ “Nothing has been deducted from a gross return.”</b><p class="ok">✓ Trading costs have.</p></div>
  <div><b>✗ “Leverage multiplies the return.”</b><p class="ok">✓ It multiplies the difference between the return and the borrowing rate.</p></div>
</div>
<h3>Key terms</h3>
<table class="t"><tr><th>Term</th><th>In one sentence</th></tr>
<tr><td>holding period return (HPR)</td><td>capital gain and income together, over a period of any length</td></tr>
<tr><td>required rate of return</td><td>the least an investor accepts for parting with their money</td></tr>
<tr><td>opportunity cost</td><td>what we give up by choosing something else</td></tr>
<tr><td>real risk-free rate</td><td>the price of waiting alone</td></tr>
<tr><td>geometric / harmonic mean</td><td>rate of growth / average purchase price</td></tr>
<tr><td>money-weighted return</td><td>the IRR of the investor’s cash flows</td></tr>
<tr><td>time-weighted return</td><td>the growth of one unit of money left invested throughout</td></tr>
<tr><td>annualized return</td><td>a return rescaled to one year</td></tr>
<tr><td>continuously compounded return</td><td>the logarithm of the price ratio</td></tr>
<tr><td>gross / net return</td><td>before / after management fees</td></tr>
<tr><td>leveraged return</td><td>the result with borrowing, relative to the investor’s own money</td></tr></table>
<h3>What should you be able to do? <span class="small">(learning objectives covered)</span></h3>
<table class="t"><tr><th>Objective</th><th>Where to find it</th></tr>
<tr><td>Interpret interest rates as required returns, discount rates and opportunity costs, and split them into a real rate and premiums</td><td><a href="#cr-rate">Part 1</a>, T1, T2, P1</td></tr>
<tr><td>Calculate different returns and averages and choose the right one</td><td><a href="#cr-hpr">Parts 2</a> and <a href="#cr-mean">3</a>, T3, T4, P2, P3</td></tr>
<tr><td>Compare money-weighted and time-weighted returns and evaluate portfolios</td><td><a href="#cr-weight">Part 4</a>, T5, T6, P4</td></tr>
<tr><td>Calculate annualized and continuously compounded returns</td><td><a href="#cr-ann">Part 6</a>, T7, P5, P6</td></tr>
<tr><td>Explain gross, net, after-tax, real and leveraged returns</td><td><a href="#cr-major">Part 7</a>, T8, P7, P8</td></tr>
<tr><td>Know the limits of the IRR, the MIRR and the J-curve <span class="small">(CAIA Level I)</span></td><td><a href="#cr-irr">Part 5</a>, T6</td></tr></table>
<div class="box"><p><b>Which year is your exam?</b> This chapter follows the objectives of the 2026 reading “Rates and Returns”. In the 2027 list the material is split into three modules: <i>Returns of Financial Assets and Instruments</i>, <i>Types of Financial Returns</i> and <i>Benchmarking Returns</i>. The new parts (currency returns, option returns, index calculation) get their own chapters.</p></div>
</section>
`;

  // ---------- 1. Building an interest rate ----------
  function vizPrem(root) {
    const f = frame(root, 'Build an interest rate', 'Move the sliders and see how the required rate is stacked up. Each bar starts where the previous one ended.');
    const S = [['Real risk-free rate', 0, 4, 1.5, C1], ['Expected inflation', 0, 20, 2.5, C2], ['Default risk premium', 0, 8, 1.2, C4], ['Liquidity premium', 0, 3, 0.6, C3], ['Maturity premium', 0, 3, 0.9, 'var(--neon-violet)']]
      .map(([label, min, max, value, color]) => ({ label, color, s: slider(f.ctr, { label, min, max, step: 0.1, value, format: v => n1(v) + '%' }, () => upd()) }));
    function upd() {
      const v = S.map(x => x.s.value / 100), sum = v.reduce((a, b) => a + b, 0), ex = v.reduce((a, b) => a * (1 + b), 1) - 1, top = Math.max(sum, 0.001);
      let off = 0; const rows = S.map((x, i) => { const r = { label: x.label, off: off / top * 100, w: v[i] / top * 100, color: x.color, text: p1(v[i]) }; off += v[i]; return r; });
      rows.push({ label: '<b>Required rate</b>', w: 100, color: 'linear-gradient(90deg, var(--series-1), var(--series-2))', text: p1(sum) });
      f.plot.innerHTML = bars(rows);
      const rf = (1 + v[0]) * (1 + v[1]) - 1;
      f.out.innerHTML = `<span>Nominal risk-free rate: <b>${p2(rf)}</b></span><span>Required rate, by adding: <b>${p2(sum)}</b></span><span>by multiplying: <b>${p2(ex)}</b></span>`;
      explain(f.calc, [
        ['The real rate and expected inflation together give the nominal risk-free rate:', String.raw`(1 + ${F(v[0], 3)})(1 + ${F(v[1], 3)}) - 1 = ${P(rf)}`],
        ['We add the three risk premiums to the sum of the first two parts:', String.raw`${P(v[0], 1)} + ${P(v[1], 1)} + ${P(v[2], 1)} + ${P(v[3], 1)} + ${P(v[4], 1)} = ${P(sum, 1)}`],
        ['If we multiply all five growth factors instead, we get the exact compound version:', String.raw`${v.map(x => F(1 + x, 3)).join(String.raw`\cdot `)} - 1 = ${P(ex)}`],
        [`The two results differ by ${n2((ex - sum) * 100)} percentage points. ${ex - sum > 0.005 ? 'That is no longer negligible: with high rates use the exact formula.' : 'At low rates adding is good enough. Raise inflation to 15–20% and watch the gap grow.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Volatility drag ----------
  function vizDrag(root) {
    const f = frame(root, 'Same arithmetic mean, less money', 'Over ten years good and bad years alternate: the mean plus the swing, then the mean minus the swing. We start with 100 euros.');
    const a = slider(f.ctr, { label: 'Arithmetic mean', min: -0.05, max: 0.15, step: 0.01, value: 0.07, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Swing (±)', min: 0, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const up = 1 + a.value + d.value, dn = 1 + a.value - d.value, g = Math.sqrt(up * dn) - 1, W = [100]; for (let t = 1; t <= 10; t++) W.push(W[t - 1] * (t % 2 ? up : dn));
      const xs = linspace(0, 10, 50), A = xs.map(t => [t, 100 * Math.pow(1 + a.value, t)]), G = xs.map(t => [t, 100 * Math.pow(1 + g, t)]);
      const all = W.concat(A.map(p => p[1]), G.map(p => p[1]));
      draw(f.plot, { height: 350, autoFit: false, x: { domain: [0, 10], label: 'Years', format: an, ticks: 10 }, y: { domain: [0, Math.max(...all) * 1.08], label: 'Wealth (euros)', format: an },
        legend: [{ label: 'Growing at the arithmetic mean', color: C2 }, { label: 'Actual wealth', color: C1 }, { label: 'Growing at the geometric mean', color: C3 }],
        series: [{ type: 'line', data: A, color: C2, dash: '7 5', name: 'Arithmetic mean' }, { type: 'line', data: G, color: C3, dash: '3 5', width: 2.5, name: 'Geometric mean' }, { type: 'line', data: W.map((v, i) => [i, v]), color: C1, width: 3, name: 'Actual wealth' }, { type: 'points', data: [[10, W[10]]], color: C1, r: 6, name: 'Actual wealth' }] });
      f.out.innerHTML = `<span>Arithmetic mean: <b>${p2(a.value)}</b></span><span>Geometric mean: <b>${p2(g)}</b></span><span>Final wealth: <b>${n1(W[10])}</b> instead of ${n1(A[50][1])}</span>`;
      explain(f.calc, [
        ['The growth factors of a good and a bad year:', String.raw`1 + ${F(a.value)} + ${F(d.value)} = ${F(up)}, \qquad 1 + ${FP(a.value)} - ${F(d.value)} = ${F(dn)}`],
        ['Over two years they multiply, and the square root gives the geometric mean:', String.raw`\sqrt{${F(up)}\cdot ${F(dn)}} - 1 = \sqrt{${F(up * dn, 4)}} - 1 = ${P(g)}`],
        ['The approximation uses half the variance (here the variance is the square of the swing):', String.raw`${P(a.value)} - \frac{${F(d.value)}^2}{2} = ${P(a.value - d.value ** 2 / 2)}`],
        ['Ten years contain five such pairs:', String.raw`100\cdot ${F(up * dn, 4)}^5 = ${F(W[10], 1)}`],
        [d.value === 0 ? 'Without any swing the three lines coincide.' : 'The blue line meets the green one at the end of every second year. The geometric mean leads to the right final wealth, the arithmetic mean promises too much.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Average cost ----------
  function vizHarm(root) {
    const f = frame(root, '600 euros every month: what is the average price?', 'Set the price in each of the three months. The bars show how many units 600 euros buy.');
    const ps = [25, 20, 16].map((v, i) => slider(f.ctr, { label: `Price, month ${i + 1}`, min: 5, max: 40, step: 0.5, value: v, format: n1 }, () => upd()));
    function upd() {
      const p = ps.map(s => s.value), u = p.map(x => 600 / x), U = u[0] + u[1] + u[2], H = 1800 / U, A = (p[0] + p[1] + p[2]) / 3, G = Math.cbrt(p[0] * p[1] * p[2]), mx = Math.max(...u), last = p[2], eq = A - H < 1e-9;
      f.plot.innerHTML = bars(p.map((x, i) => ({ label: `Month ${i + 1} at ${n1(x)}`, w: u[i] / mx * 100, color: [C1, C2, C3][i], text: n1(u[i]) + ' units' })));
      f.out.innerHTML = `<span>Harmonic: <b>${n2(H)}</b></span><span>Geometric: <b>${n2(G)}</b></span><span>Arithmetic: <b>${n2(A)}</b></span><span>Result at the last price: <b>${sp(p1)(last / H - 1)}</b></span>`;
      explain(f.calc, [
        ['Units bought in the three months:', String.raw`\frac{600}{${F(p[0], 1)}} + \frac{600}{${F(p[1], 1)}} + \frac{600}{${F(p[2], 1)}} = ${F(U)}`],
        ['The average cost is all the money divided by all the units:', String.raw`\frac{1800}{${F(U)}} = ${F(H)}`],
        ['The harmonic mean gives the same number without using the 600 euros at all:', String.raw`\frac{3}{\frac{1}{${F(p[0], 1)}} + \frac{1}{${F(p[1], 1)}} + \frac{1}{${F(p[2], 1)}}} = ${F(H)}`],
        [`${eq ? 'All prices are equal, so the three averages are equal too.' : 'The order harmonic &lt; geometric &lt; arithmetic always holds when the prices differ.'} ${last < H - 1e-9 ? 'Notice that the investor is still losing money: the last price is below the average cost.' : ''}`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. MWR and TWR ----------
  function vizMwr(root) {
    const f = frame(root, 'How does the size of the contribution change the client’s return?', 'The client starts with 1000 euros and adds or withdraws money at the end of year 1. Negative values are withdrawals.');
    const r1 = slider(f.ctr, { label: 'Year 1 return', min: -0.3, max: 0.4, step: 0.01, value: 0.2, format: sp(p0) }, upd);
    const r2 = slider(f.ctr, { label: 'Year 2 return', min: -0.3, max: 0.4, step: 0.01, value: -0.1, format: sp(p0) }, upd);
    const D = slider(f.ctr, { label: 'Contribution after year 1', min: -500, max: 5000, step: 100, value: 1800, format: n0 }, upd);
    function upd() {
      const a = r1.value, b = r2.value, d = D.value, V1 = 1000 * (1 + a), V2 = x => (V1 + x) * (1 + b), m = x => (-x + Math.sqrt(x * x + 4000 * V2(x))) / 2000 - 1, twr = Math.sqrt((1 + a) * (1 + b)) - 1;
      const pts = linspace(-500, 5000, 110).map(x => [x, m(x)]), lo = Math.min(a, b, twr), hi = Math.max(a, b, twr), pad = Math.max(0.02, (hi - lo) * 0.08), M = m(d);
      draw(f.plot, { height: 350, x: { domain: [-500, 5000], label: 'Contribution at the end of year 1 (euros)', format: an, ticks: 6 }, y: { domain: [lo - pad, hi + pad], label: 'Return per year', format: ap },
        legend: [{ label: 'Money-weighted', color: C2 }, { label: 'Time-weighted', color: C1 }, { label: 'Year 2 return', color: MUTED }],
        series: [{ type: 'hline', value: b }, { type: 'line', data: [[-500, twr], [5000, twr]], color: C1, width: 3, name: 'Time-weighted' }, { type: 'line', data: pts, color: C2, width: 3, name: 'Money-weighted' }, { type: 'points', data: [[d, M]], color: C2, r: 7, name: 'Money-weighted' }] });
      f.out.innerHTML = `<span>TWR: <b>${p2(twr)}</b></span><span>MWR: <b>${p2(M)}</b></span><span>Client’s profit: <b>${sp(n0)(V2(d) - 1000 - d)} euros</b></span>`;
      const same = Math.abs(M - twr) < 5e-5;
      explain(f.calc, [
        ['Value just before and just after the cash flow:', String.raw`1000\cdot ${F(1 + a)} = ${F(V1, 0)}, \qquad ${F(V1, 0)} ${d < 0 ? '-' : '+'} ${F(Math.abs(d), 0)} = ${F(V1 + d, 0)}`],
        ['Final value after the second year:', String.raw`${F(V1 + d, 0)}\cdot ${F(1 + b)} = ${F(V2(d), 0)}`],
        ['The time-weighted return uses only the two growth factors:', String.raw`\sqrt{${F(1 + a)}\cdot ${F(1 + b)}} - 1 = ${P(twr)}`],
        ['The money-weighted return solves the cash flow equation, where \\(x = 1 + r\\):', String.raw`1000x^2 ${d < 0 ? '-' : '+'} ${F(Math.abs(d), 0)}x - ${F(V2(d), 0)} = 0 \;\Rightarrow\; x = ${F(1 + M, 4)}, \quad r = ${P(M)}`],
        [same ? 'The two returns are equal: either there was no cash flow, or both years had the same return.' : `The MWR is ${M < twr ? 'below' : 'above'} the TWR, because ${d > 0 ? 'more' : 'less'} money was invested in the ${b < a ? 'weaker' : 'stronger'} second year. The larger the contribution, the closer the MWR gets to the return of year 2 (dashed line).`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Multiple IRRs ----------
  function vizIrr(root) {
    const f = frame(root, 'One project, two IRRs, or none', 'A mine: we invest 1000, earn income after one year, and pay for the clean-up after two years. An IRR is where the curve crosses zero.');
    const inc = slider(f.ctr, { label: 'Income, year 1', min: 2000, max: 3000, step: 10, value: 2400, format: n0 }, upd);
    const cl = slider(f.ctr, { label: 'Clean-up cost, year 2', min: 0, max: 1800, step: 10, value: 1430, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Discount rate', min: 0, max: 0.6, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const I = inc.value, C = cl.value, npv = r => -1000 + I / (1 + r) - C / (1 + r) ** 2, disc = I * I - 4000 * C;
      const roots = disc < 0 ? [] : [...new Set([(I - Math.sqrt(disc)) / 2000 - 1, (I + Math.sqrt(disc)) / 2000 - 1].map(x => +x.toFixed(10)))].filter(r => r > -1 + 1e-6);
      const hiR = Math.max(0.6, ...roots.map(r => r * 1.15)), vis = roots.filter(r => r >= -0.2), xs = linspace(-0.2, hiR, 160), ys = xs.map(npv), N = npv(k.value);
      const mx = Math.max(...ys, 20), mn = Math.max(Math.min(...ys), -3 * mx - 100);
      draw(f.plot, { height: 350, x: { domain: [-0.2, hiR], label: 'Discount rate', format: ap, ticks: 8 }, y: { domain: [mn, mx * 1.15], label: 'Net present value', format: an }, 
        legend: [{ label: 'Net present value', color: C1 }, { label: 'IRR', color: C2, point: true }, { label: 'At the chosen rate', color: C4, point: true }],
        series: [{ type: 'hline', value: 0 }, { type: 'line', data: xs.map((x, i) => [x, ys[i]]), color: C1, width: 3, name: 'Net present value' }, { type: 'points', data: vis.map(r => [r, 0]), color: C2, r: 7, name: 'IRR' }, { type: 'points', data: [[k.value, N]], color: C4, r: 6, name: 'At the chosen rate' }] });
      f.out.innerHTML = `<span>IRR: <b>${roots.length ? roots.map(p1).join(' and ') : 'none'}</b></span><span>NPV at ${p0(k.value)}: <b>${sp(n1)(N)}</b></span><span>${Math.abs(N) < 0.05 ? 'The project just breaks even.' : N > 0 ? 'The project creates value.' : 'The project destroys value.'}</span>`;
      explain(f.calc, [
        ['The IRR equation, with \\(x = 1 + r\\):', String.raw`-1000x^2 + ${I}x - ${C} = 0`],
        ['The number under the square root decides how many solutions there are:', String.raw`${I}^2 - 4\cdot 1000\cdot ${C} = ${F(disc, 0)}`],
        disc < 0 ? ['It is negative, so there is no IRR at all: the curve never reaches zero.', null] : [roots.length > 1 ? 'There are two solutions:' : 'There is one solution:', String.raw`x = \frac{${I} \pm \sqrt{${F(disc, 0)}}}{2000} \;\Rightarrow\; r = ${roots.map(r => P(r)).join(String.raw`\ \text{and}\ `)}`],
        ['The net present value always gives a single answer at the chosen discount rate:', String.raw`-1000 + \frac{${I}}{${F(1 + k.value)}} - \frac{${C}}{${F(1 + k.value)}^2} = ${F(N, 1)}`],
        [C === 0 ? 'Without a clean-up cost there is only one sign change, and the IRR is unique.' : roots.length > 1 ? 'Neither IRR is “the” return. With income of 2400, raise the cost to 1440 and the two merge at 20%. Above that they disappear.' : 'Move the clean-up cost and watch the solutions appear and disappear.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. J-curve ----------
  function vizJ(root) {
    const f = frame(root, 'J-curve of a simplified private equity fund', 'Made-up fund: it invests 25 million at the start of each of the first four years, holds each company for five years, and charges a yearly fee. Gains are recognized in the accounts only after a delay.');
    const g = slider(f.ctr, { label: 'True growth of companies', min: 0, max: 0.35, step: 0.01, value: 0.2, format: p0 }, upd);
    const fee = slider(f.ctr, { label: 'Yearly fee', min: 0, max: 4, step: 0.25, value: 2, format: v => n2(v) + ' M' }, upd);
    const h = slider(f.ctr, { label: 'Delay in recognizing gains', min: 0, max: 4, step: 1, value: 2, format: v => v + (v === 1 ? ' year' : ' years') }, upd);
    f.plot.className = 'plot twin'; const A = document.createElement('div'), B = document.createElement('div'); A.style.minWidth = B.style.minWidth = '0'; f.plot.append(A, B);
    function upd() {
      const G = 1 + g.value, flow = t => (t < 4 ? -25 : 0) + (t < 8 ? -fee.value : 0) + (t >= 5 && t <= 8 ? 25 * G ** 5 : 0);
      // value in the accounts at time T of the companies still held: at cost until h years have passed, then at true value
      const nav = T => [0, 1, 2, 3].reduce((s, b) => { const age = T - b; return s + (age > 0 && age < 5 ? 25 * (age > h.value ? G ** age : 1) : 0); }, 0);
      const cfs = T => Array.from({ length: T + 1 }, (_, t) => t < T ? flow(t) : (t >= 5 ? 25 * G ** 5 : 0) + nav(T)); // flows on day T other than the exit belong to the next period
      const J = [1, 2, 3, 4, 5, 6, 7, 8].map(T => [T, irr(cfs(T))]); let c = 0; const cum = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(t => [t, c += flow(t)]);
      const ys = J.map(p => p[1]), lo = Math.min(0, ...ys), hi = Math.max(0.02, ...ys), pd = (hi - lo) * 0.1, low = Math.min(...cum.map(p => p[1]));
      draw(A, { autoFit: false, width: 400, height: 330, x: { domain: [0, 8], label: 'Years since start', format: an, ticks: 8 }, y: { domain: [lo - pd, hi + pd], label: 'Interim IRR', format: ap },
        legend: [{ label: 'Interim IRR', color: C1 }], series: [{ type: 'hline', value: 0 }, { type: 'line', data: J, color: C1, width: 3, name: 'Interim IRR' }, { type: 'points', data: J, color: C1, r: 4.5, hover: false }] });
      draw(B, { autoFit: false, width: 400, height: 330, x: { domain: [0, 8], label: 'Years since start', format: an, ticks: 8 }, y: { domain: [low * 1.12, Math.max(10, ...cum.map(p => p[1])) * 1.12], label: 'Cumulative cash (million)', format: an },
        legend: [{ label: 'Investors’ cumulative cash flow', color: C2 }], series: [{ type: 'hline', value: 0 }, { type: 'line', data: cum, color: C2, width: 3, name: 'Cumulative cash' }, { type: 'points', data: cum, color: C2, r: 4.5, hover: false }] });
      f.out.innerHTML = `<span>After 1 year: <b>${p1(ys[0])}</b></span><span>After 3 years: <b>${p1(ys[2])}</b></span><span>Final IRR: <b>${p1(ys[7])}</b></span><span>Deepest cash position: <b>${n0(low)} M</b></span>`;
      const v1 = nav(1), in1 = 25 + fee.value;
      explain(f.calc, [
        ['At the start investors pay for the first company and the first fee:', String.raw`25 + ${F(fee.value)} = ${F(in1)}`],
        [`After one year the accounts show ${h.value >= 1 ? 'the company at cost, because its gain is not recognized yet' : 'the company at its true value'}. The one-year interim IRR:`, String.raw`\frac{${F(v1)}}{${F(in1)}} - 1 = ${P(v1 / in1 - 1)}`],
        ['Each company is sold after five years at its true value:', String.raw`25\cdot ${F(G)}^5 = ${F(25 * G ** 5, 1)}\ \text{million}`],
        [`The final IRR contains only real cash flows, so the accounting delay no longer matters. ${fee.value > 0 ? 'It is lower than the growth of the companies because of the fees:' : 'Without fees it equals the growth of the companies:'}`, String.raw`${P(ys[7])} ${fee.value > 0 ? String.raw`\lt` : '='} ${P(g.value)}`],
        ['Set the delay to zero: with growth well above the fee, the dip disappears. The J-shape says more about fees and accounting than about the quality of the companies.', null],
      ]);
    }
    upd();
  }

  // ---------- 7. Annualizing ----------
  function vizAnn(root) {
    const f = frame(root, 'The same return over different numbers of days', 'The curve shows the annualized value of the chosen return for every holding period from 15 to 730 days.');
    const R = slider(f.ctr, { label: 'Holding period return', min: -0.05, max: 0.05, step: 0.001, value: 0.012, format: sp(p1) }, upd);
    const n = slider(f.ctr, { label: 'Holding period', min: 15, max: 730, step: 5, value: 45, format: v => v + ' days' }, upd);
    function upd() {
      const r = R.value, d = n.value, a = x => Math.pow(1 + r, 365 / x) - 1, s = x => r * 365 / x, xs = linspace(15, 730, 143), all = xs.flatMap(x => [a(x), s(x)]), lo = Math.min(0, ...all), hi = Math.max(0, ...all), pd = Math.max(0.005, (hi - lo) * 0.06);
      draw(f.plot, { height: 350, x: { domain: [15, 730], label: 'Holding period (days)', format: an, ticks: 8 }, y: { domain: [lo - pd, hi + pd], label: 'Annualized return', format: ap },
        legend: [{ label: 'With compounding (correct)', color: C1 }, { label: 'Simple multiplication', color: C2 }],
        series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 365 }, { type: 'line', data: xs.map(x => [x, s(x)]), color: C2, dash: '6 5', name: 'Simple multiplication' }, { type: 'line', data: xs.map(x => [x, a(x)]), color: C1, width: 3, name: 'With compounding' }, { type: 'points', data: [[d, a(d)]], color: C1, r: 7, name: 'With compounding' }] });
      f.out.innerHTML = `<span>Annualized: <b>${p2(a(d))}</b></span><span>Simple multiplication: <b>${p2(s(d))}</b></span><span>Log return for the period: <b>${p2(Math.log(1 + r))}</b></span>`;
      explain(f.calc, [
        ['The exponent tells us how many such periods fit into a year:', String.raw`\frac{365}{${d}} = ${F(365 / d, 3)}`],
        ['We raise the growth factor to this power:', String.raw`${F(1 + r, 3)}^{${F(365 / d, 3)}} - 1 = ${P(a(d))}`],
        ['Simple multiplication ignores compounding:', String.raw`${P(r, 1)}\cdot ${F(365 / d, 3)} = ${P(s(d))}`],
        [d < 365 ? 'The period is shorter than a year, so we are extrapolating: we assume that the rest of the year will be the same.' : d === 365 ? 'At exactly 365 days there is nothing to convert.' : 'The period is longer than a year, so annualizing is an average, not a guess about the future.', null],
      ]);
    }
    upd();
  }

  // ---------- 8. From gross to real ----------
  function vizFall(root) {
    const f = frame(root, 'What is left of the return?', 'The starting values are those of problem P7. Costs are measured against opening wealth. Tax is charged on the net return if it is positive.');
    const mk = (label, min, max, step, value) => slider(f.ctr, { label, min, max, step, value, format: v => n1(v) + '%' }, () => upd());
    const r = mk('Return before costs', -5, 25, 0.5, 11), tc = mk('Trading costs', 0, 3, 0.1, 0.4), fe = mk('Management fee', 0, 3, 0.1, 1.2), tx = mk('Tax rate', 0, 50, 1, 20), inf = mk('Inflation', 0, 20, 0.1, 3.5);
    function upd() {
      const a = r.value / 100, g = a - tc.value / 100, n = g - fe.value / 100, t = n > 0 ? n * (1 - tx.value / 100) : n, re = (1 + t) / (1 + inf.value / 100) - 1;
      const rows = [['Before costs', a, MUTED], ['Gross', g, C1], ['Net', n, C3], ['After tax', t, C4], ['After tax, real', re, C2]], lo = Math.min(0, ...rows.map(x => x[1])), hi = Math.max(0, ...rows.map(x => x[1])), W = Math.max(hi - lo, 1e-6);
      f.plot.innerHTML = bars(rows.map(([label, v, color]) => ({ label, color, off: (Math.min(v, 0) - lo) / W * 100, w: Math.abs(v) / W * 100, text: p2(v) })));
      f.out.innerHTML = `<span>Gross: <b>${p2(g)}</b></span><span>Net: <b>${p2(n)}</b></span><span>After-tax real: <b>${p2(re)}</b></span>`;
      explain(f.calc, [
        ['Gross return: only trading costs are deducted.', String.raw`${P(a, 1)} - ${P(tc.value / 100, 1)} = ${P(g, 1)}`],
        ['Net return: the management fee goes too.', String.raw`${P(g, 1)} - ${P(fe.value / 100, 1)} = ${P(n, 1)}`],
        n > 0 ? ['After tax:', String.raw`${P(n, 1)}\cdot(1 - ${F(tx.value / 100)}) = ${P(t)}`] : ['There is no profit, so no tax is due (we ignore any tax relief on losses).', null],
        ['Finally we divide by the growth of prices to get the change in purchasing power:', String.raw`\frac{${F(1 + t, 4)}}{${F(1 + inf.value / 100, 3)}} - 1 = ${P(re)}`],
        [re < 0 && t > 0 ? 'The nominal return is positive, but purchasing power fell: the investor can buy less than before.' : 'Tax is charged on the nominal return, so higher inflation hurts twice: it lowers the real return, and tax is paid even on the part that only makes up for inflation.', null],
      ]);
    }
    upd();
  }

  // ---------- 9. Leverage ----------
  function vizLev(root) {
    const f = frame(root, 'Leverage tilts the line', 'Horizontal axis: return on the assets. Vertical axis: return on the investor’s own money.');
    const L = slider(f.ctr, { label: 'Borrowed / own money', min: 0, max: 4, step: 0.1, value: 1.5, format: n1 }, upd);
    const rb = slider(f.ctr, { label: 'Borrowing rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Return on assets', min: -0.15, max: 0.2, step: 0.005, value: 0.07, format: sp(p1) }, upd);
    function upd() {
      const l = L.value, b = rb.value, R = x => x + l * (x - b), v = R(r.value), wipe = (l * b - 1) / (1 + l), ys = [R(-0.15), R(0.2), -0.15, 0.2];
      draw(f.plot, { height: 360, x: { domain: [-0.15, 0.2], label: 'Return on assets (r)', format: ap, ticks: 7 }, y: { domain: [Math.min(...ys) * 1.05, Math.max(...ys) * 1.05], label: 'Return on own money', format: ap },
        legend: [{ label: 'Without leverage', color: MUTED }, { label: 'With leverage', color: C1 }, { label: 'Break-even: r = borrowing rate', color: C4, point: true }],
        series: [{ type: 'hline', value: 0 }, { type: 'line', data: [[-0.15, -0.15], [0.2, 0.2]], color: MUTED, dash: '6 4', name: 'Without leverage' }, { type: 'line', data: linspace(-0.15, 0.2, 70).map(x => [x, R(x)]), color: C1, width: 3, name: 'With leverage' },
          { type: 'points', data: [[b, b]], color: C4, r: 6, name: 'Break-even' }, { type: 'points', data: [[r.value, v]], color: C2, r: 7, name: 'With leverage' }], labels: [{ x: r.value, y: v, text: p1(v), bold: true }] });
      f.out.innerHTML = `<span>Leveraged return: <b>${p2(v)}</b></span><span>Without leverage: <b>${p2(r.value)}</b></span><span>Own money is gone at an asset return of <b>${p1(wipe)}</b></span>`;
      explain(f.calc, [
        ['The difference between the asset return and the borrowing rate:', String.raw`${P(r.value, 1)} - ${P(b, 1)} = ${P(r.value - b, 1)}`],
        ['Leverage multiplies this difference, and we add it to the asset return:', String.raw`${P(r.value, 1)} + ${F(l, 1)}\cdot ${PP(r.value - b, 1)} = ${P(v)}`],
        ['Check with 100 euros of own money:', String.raw`\frac{${F(100 * (1 + l), 0)}\cdot ${FP(r.value, 3)} - ${F(100 * l, 0)}\cdot ${F(b, 3)}}{100} = \frac{${F(100 * (1 + l) * r.value - 100 * l * b)}}{100} = ${P(v)}`],
        ['Own money is wiped out where the leveraged return is −100%:', String.raw`r = \frac{-1 + ${F(l, 1)}\cdot ${F(b, 3)}}{1 + ${F(l, 1)}} = ${P(wipe, 1)}`],
        [l === 0 ? 'Without borrowing the two lines coincide.' : `The line is ${n1(1 + l)} times as steep as without leverage, so the investor’s return also varies ${n1(1 + l)} times as much. The two lines cross where the asset return equals the borrowing rate.`, null],
      ]);
    }
    upd();
  }

  const T = String.raw;
  KT.topics['cfa1/rates'] = {
    lang: 'en',
    glossary: {
      lang: 'en',
      defs: {
        RA: ['Arithmetic mean return', 'The simple average of the period returns. Best estimate for one future period.'],
        RG: ['Geometric mean return', 'The constant return per period that leads to the same final wealth.'],
        XH: ['Harmonic mean', 'The number of values divided by the sum of their reciprocals. Gives the average price when equal amounts are invested.'],
        Rt: ['Return in one period', 'The holding period return of the period shown in the subscript.'],
        Rtot: ['Total return', 'The return over all periods together, with compounding.'],
        RL: ['Leveraged return', 'The investor’s result, after interest, relative to the investor’s own money.'],
        Rreal: ['Real return', 'The change in purchasing power: the nominal return adjusted for inflation.'],
        Rnom: ['Nominal return', 'The return in money, not adjusted for inflation.'],
        Rann: ['Annualized return', 'The return rescaled to exactly one year, with compounding.'],
        P0: ['Starting price', 'The price at the beginning of the period.'], P1: ['Final price', 'The price at the end of the first period.'], P2: ['Price after two periods', 'The price at the end of the second period.'],
        I1: ['Income', 'Dividends or interest received during the period.'],
        rreal: ['Real risk-free rate', 'The reward for waiting only, with no inflation and no risk.'],
        rf: ['Nominal risk-free rate', 'The rate on a loan without default risk, including expected inflation. Example: a T-bill.'],
        pie: ['Expected inflation (πᵉ)', 'The average inflation expected until maturity.'], pi: ['Inflation (π)', 'The rate at which the general price level rises.'],
        DRP: ['Default risk premium', 'Extra yield because the borrower may not pay as promised.'], LP: ['Liquidity premium', 'Extra yield because the security may be hard to sell quickly at a fair price.'],
        MP: ['Maturity premium', 'Extra yield because long bonds react more strongly to changes in interest rates.'], RP: ['Risk premium', 'The extra return for taking risk.'],
        V0: ['Own money / opening value (V₀)', 'The value at the start: the investor’s own money, without borrowing.'], VB: ['Borrowed money (V_B)', 'The amount borrowed and invested together with the investor’s own money.'], rB: ['Borrowing rate (r_B)', 'The interest rate paid on the borrowed money.'],
        rcc: ['Continuously compounded return', 'The natural logarithm of the price ratio. Also called log return.'], rs: ['Stated annual rate', 'The quoted yearly rate, before the effect of compounding within the year.'],
        CF: ['Cash flow', 'Money paid (negative) or received (positive) at the time shown in the subscript.'],
        TWR: ['Time-weighted return', 'The growth of one unit of money left invested throughout. Contributions do not affect it.'], MWR: ['Money-weighted return', 'The internal rate of return of the investor’s own cash flows.'],
        HPR: ['Holding period return', 'The total return over the period the investment was held, not annualized.'], MIRR: ['Modified internal rate of return', 'IRR variant with stated reinvestment and financing rates.'],
        s2: ['Variance (σ²)', 'The average squared deviation from the mean. Its square root is the standard deviation.'],
        FV: ['Future value', 'The value at the later date.'], PV: ['Present value', 'The value today of a later payment.'],
      },
      symbols: [
        [T`\\bar R_A`, 'RA'], [T`\\bar R_G`, 'RG'], [T`\\bar X_H`, 'XH'],
        [T`(?<![A-Za-z\\])R_\{\\text\{total\}\}`, 'Rtot'], [T`(?<![A-Za-z\\])R_\{\\text\{real\}\}`, 'Rreal'], [T`(?<![A-Za-z\\])R_\{\\text\{nom\}\}`, 'Rnom'], [T`(?<![A-Za-z\\])R_\{\\text\{annual\}\}`, 'Rann'],
        [T`(?<![A-Za-z\\])R_L`, 'RL'], [T`(?<![A-Za-z\\])R_[12tT]`, 'Rt'],
        [T`(?<![A-Za-z\\])P_0`, 'P0'], [T`(?<![A-Za-z\\])P_1`, 'P1'], [T`(?<![A-Za-z\\])P_2`, 'P2'], [T`(?<![A-Za-z\\])I_1`, 'I1'],
        [T`(?<![A-Za-z\\])r_\{\\text\{real\}\}`, 'rreal'], [T`(?<![A-Za-z\\])r_f`, 'rf'], [T`(?<![A-Za-z\\])r_B`, 'rB'], [T`(?<![A-Za-z\\])r_\{cc\}`, 'rcc'], [T`(?<![A-Za-z\\])r_s`, 'rs'],
        [T`\\pi\^e`, 'pie'], [T`\\pi(?![A-Za-z^])`, 'pi'], [T`\\sigma\^2`, 's2'],
        [T`(?<![A-Za-z\\])V_0`, 'V0'], [T`(?<![A-Za-z\\])V_B`, 'VB'], [T`(?<![A-Za-z\\])CF_[0-9t]`, 'CF'],
        [T`(?<![A-Za-z\\])DRP`, 'DRP'], [T`(?<![A-Za-z\\])LP`, 'LP'], [T`(?<![A-Za-z\\])MP`, 'MP'], [T`(?<![A-Za-z\\])RP`, 'RP'],
        [T`(?<![A-Za-z\\])TWR`, 'TWR'], [T`(?<![A-Za-z\\])MWR`, 'MWR'], [T`(?<![A-Za-z\\])HPR`, 'HPR'], [T`(?<![A-Za-z\\])MIRR`, 'MIRR'],
        [T`(?<![A-Za-z\\])FV(?:_N)?`, 'FV'], [T`(?<![A-Za-z\\])PV`, 'PV'],
      ],
      terms: [
        ['holding period return', 'Holding period return (HPR)', 'Capital gain and income over the time the investment was held, divided by the starting price.'],
        ['time-weighted return', 'Time-weighted return', 'Links subperiod returns so that contributions and withdrawals have no effect.'],
        ['money-weighted return', 'Money-weighted return', 'The internal rate of return of the investor’s cash flows, including the final value.'],
        ['net present value', 'Net present value (NPV)', 'The present value of all receipts minus the present value of all payments.'],
        ['cost averaging', 'Cost averaging', 'Investing the same amount of money at regular intervals, whatever the price.'],
        ['time preference', 'Time preference', 'Valuing consumption today more than the same consumption later.'],
        ['purchasing power', 'Purchasing power', 'The amount of goods and services that a sum of money can buy.'],
        ['volatility drag', 'Volatility drag', 'The gap between the arithmetic and geometric mean, roughly half the variance.'],
        ['benchmark', 'Benchmark', 'A reference portfolio or index, chosen in advance, against which a result is compared.'],
        ['custodian', 'Custodian', 'A bank that holds the fund’s assets and records its transactions.'],
        ['private equity', 'Private equity', 'Investment in companies that are not listed on an exchange.'],
        ['GIPS', 'GIPS', 'Global Investment Performance Standards: voluntary rules by CFA Institute for presenting investment results fairly.'],
        ['unbiased', 'Unbiased estimate', 'An estimate that is right on average: it has no systematic error.'],
        ['basis point', 'Basis point', 'One hundredth of a percentage point.'],
        ['outlier', 'Outlier', 'An unusually small or large observation.'],
        ['variance', 'Variance', 'The average squared deviation from the mean.'],
        ['log return', 'Log return', 'The natural logarithm of the price ratio, also called the continuously compounded return.'],
      ],
    },
    render(c) {
      c.innerHTML = html; if (KT.theoryInsert) KT.theoryInsert("cfa1/rates", c, this.glossary);
      deals(c, DEALS);
      const V = { prem: vizPrem, drag: vizDrag, harm: vizHarm, mwr: vizMwr, irr: vizIrr, j: vizJ, ann: vizAnn, fall: vizFall, lev: vizLev };
      Object.keys(V).forEach(k => V[k](c.querySelector('#viz-' + k)));
      wireMcq(c); wireJumps(c);
    },
  };
})();
