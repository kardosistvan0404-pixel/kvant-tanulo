/* English version of js/topics/bnp-hozamgorbe.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d), PP = (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), n4 = num(4);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const mini = (A, B, edges, note) => ({ w: 440, h: 175, minScale: 0.6, nodes: { A: party(62, 72, A[0], A[1], A[2], 104), B: party(378, 72, B[0], B[1], B[2], 104) }, edges, notes: [{ x: 220, y: 162, text: note }] });
  const DEALS = {
    'fwd-repl': { type: 'cf', n: 2, w: 720, rowH: 150, left: 170, rows: [
      { name: '2-year loan', sub: '5% per year', flows: [{ t: 0, v: 100, text: '+100' }, { t: 2, v: -110.25, text: '−110.25' }] },
      { name: '1-year deposit', sub: '4%', flows: [{ t: 0, v: -100, text: '−100' }, { t: 1, v: 104, text: '+104' }] },
      { name: 'Combined', sub: 'forward loan', flows: [{ t: 1, v: 104, text: '+104', color: 'c4' }, { t: 2, v: -110.25, text: '−110.25' }] }],
      ticks: ['today', '1 year', '2 years'], caption: 'The net cash flow of the two deals today is zero, yet we have locked in a one-year loan that starts one year from now at a rate of 6.01%: 104 · 1.0601 = 110.25.' },
    'fra-0': mini(['Company', 'borrows', 'me'], ['Bank', '', 'bank'], [{ from: 'A', to: 'B', label: 'locked-in rate: 6.01%', color: 'muted', dash: '4 4', both: true, side: 1, off: 22 }], 'today: agreement, no money moves'),
    'fra-1': mini(['Company', '', 'me'], ['Bank', '', 'bank'], [{ from: 'B', to: 'A', label: 'if BUBOR > 6.01%: difference', color: 'c3', lane: 1 }, { from: 'A', to: 'B', label: 'if BUBOR < 6.01%: difference', color: 'c2', lane: 1 }], 'in 1 year: only the difference, discounted'),
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Interest rates</p>
  <h1>The yield curve: what money is worth at different maturities</h1>
  <p class="hero-lead">The spot curve shows the average yield, the forward curve the marginal yield. If we know one, we can compute the other, and the shape of the two says a lot about market expectations.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{f_{t_1,t_2}} = \frac{t_2\,\htmlClass{c-prem}{r_{t_2}} - t_1\,\htmlClass{c-prem}{r_{t_1}}}{t_2 - t_1}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>forward (marginal) log rate</span><span><i class="c-prem-bg"></i>spot (average) log rates</span></div>
  </div>
  <ol class="story">
    <li><a href="#hg-spot"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 30 30, 60 22, 112 18" fill="none" stroke="currentColor" stroke-width="3"/></svg><b>1. Spot curve</b><span>Yields of zero-coupon bonds</span></a></li>
    <li><a href="#hg-forward"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 30 30, 60 22, 112 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 50 C 24 22, 50 10, 112 12" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>2. Forward curve</b><span>The rate for future periods</span></a></li>
    <li><a href="#hg-alak"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 C 40 30, 70 22, 112 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 16 C 40 30, 70 38, 112 44" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. Shapes</b><span>Upward sloping, inverted, humped</span></a></li>
    <li><a href="#hg-elmelet"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="16" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><circle cx="90" cy="32" r="16" fill="none" stroke="currentColor" stroke-width="3" opacity=".6"/></svg><b>4. Theories</b><span>Why does the curve look like this?</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#hg-hatter">Theory</a><a href="#hg-spot">Spot</a><a href="#hg-forward">Forward</a><a href="#hg-szamol">Calculation</a><a href="#hg-ar">Forward price</a><a href="#hg-alak">Shapes</a> <a href="#hg-elmelet">Theories</a><a href="#hg-expost">Ex-post return</a><a href="#hg-hatekony">Efficiency</a><a href="#hg-hibak">Mistakes</a><a href="#hg-quiz">Practice</a>
</nav>
<p class="hint">Tip: hover over a variable in a formula or a term with a dotted underline to see its definition.</p>

<section class="sec" id="hg-hatter">
<h2><span class="num">0</span>Theoretical background: what does the yield curve measure, and why is it unique?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Time to maturity and maturity date</b><i>term and maturity</i><p>The maturity date is the day on which the last payment of the bond is due; the time to maturity is the time left from today until then, in years. The horizontal axis of the yield curve always shows the time to maturity.</p></div>
  <div><b>Zero-coupon bond</b><i>pure discount bond</i><p>A bond that makes a single payment, at maturity. It pays no interim interest, so we buy it below its face value, and its yield comes from the difference between the price and the face value. Because it belongs to a single point in time, its yield is purely the yield of one maturity.</p></div>
  <div><b>Spot rate</b><i>zero rate</i><p>The annual yield of an investment that starts today and lasts $t$ years. “Spot” means immediate: the money is handed over today. The $t$-year spot rate is the average annual yield over the whole period 0–$t$.</p></div>
  <div><b>Forward rate</b><i>a rate agreed today for later</i><p>An interest rate that we agree on <i>today</i> but that applies to a <i>future</i> period, for example to a one-year investment starting one year from now. “Forward” means fixed in advance: the terms are settled today, the money moves later.</p></div>
  <div><b>Average and marginal yield</b><i>average vs. marginal</i><p>The spot rate is the average over the whole period, the forward rate is the yield of the last, added period on its own. If the average of a longer investment rises, the yield of the added period must be above the average, just as a student's average rises only if the new grade is better than the average.</p></div>
  <div><b>Arbitrage</b><i>riskless profit</i><p>A certain profit without risk and without own money, for example buying the same thing cheaply and selling it at a higher price. In an efficient market it cannot last, because everyone would exploit it. The “no-arbitrage price” is the price at which no such opportunity exists.</p></div>
  <div><b>Ex-ante and ex-post</b><i>before vs. after the fact</i><p>The ex-ante return is what we expect at the time of the decision; the ex-post return is what we actually earned. If we sell before maturity the two can differ, because the selling price depends on the future yield curve.</p></div>
  <div><b>Term premium</b><i>a type of risk premium</i><p>The extra yield required for a longer commitment over and above what expected interest rates would justify. Investors ask for it because the price of a long bond fluctuates more and the money is tied up for longer.</p></div>
</div>
<h3>A little history</h3>
<p>The idea that the long rate reflects expected short rates was first formulated by <b>Irving Fisher</b> (1896). In 1939 <b>John Hicks</b> added that investors ask for separate compensation for long maturities; this is the liquidity premium. <b>John Culbertson</b> (1957), by contrast, argued that maturities are segmented markets. <b>Franco Modigliani and Richard Sutch</b> (1966) placed the preferred habitat theory between the two. The other branch, practical estimation, is curve fitting: in 1987 <b>Charles Nelson and Andrew Siegel</b> showed that three factors (level, slope, curvature) describe almost every observed shape. This method (and Svensson's 1994 extension) is still used by many central banks, including the ECB, to estimate their official yield curves.</p>

<h3>What does the curve measure?</h3>
<p>The yield curve shows the <b>price</b> of money for different maturities. A single short rate (for example the central bank's policy rate) only tells us what money costs today for a day or a month. The price of a 10-year investment can differ from this, because the short rate may change over the 10 years and because a long commitment is riskier (its price is more sensitive to changes in interest rates). The curve therefore contains both the market's <b>expectations</b> about future interest rates and the <b>premium</b> required for maturity. The theories differ in how much weight they give to each of the two.</p>

<h3>Why is the forward rate unique? The law of one price</h3>
<p>The forward rate is not an opinion but a number <i>enforced</i> by the spot curve. If two investment strategies give the same certain payoff, they must cost the same; otherwise one could make a riskless profit by buying the cheaper one and selling the dearer one (<b>arbitrage</b>). A two-year investment can be made in two ways: either we buy a two-year zero-coupon bond today, or we buy a one-year bond today and agree today (forward) that in one year we will invest the money for another year. Both give a certain final amount that is known today, so the forward rate must be such that the two routes earn the same.</p>
<details class="derive"><summary>Derivation: the spot rate is the average of the forward rates, the forward rate is the “marginal value” of the spot rate</summary>
<p>With log rates, the cumulative log return for maturity $t$ is $t\,r_t$. If we split the period into tiny slices and each slice earns the instantaneous forward rate $f(s)$ that can be locked in today, then under no arbitrage:</p>
$$t\,r_t = \int_0^t f(s)\,ds \quad\Longleftrightarrow\quad r_t = \frac{1}{t}\int_0^t f(s)\,ds$$
<p>So the spot rate is the <b>average</b> of the forward rates between 0 and $t$. Differentiating both sides with respect to $t$ gives the reverse direction:</p>
$$f(t) = \frac{d}{dt}\big(t\,r_t\big) = r_t + t\,\frac{dr_t}{dt}$$
<p>This is exactly the relationship between an average and a marginal value, as between average cost and marginal cost. If the average is rising ($dr_t/dt &gt; 0$), the marginal value is above it; if the average is falling, the marginal value is below it. In discrete time the same thing is the formula $f_{t_1,t_2} = (t_2 r_{t_2} - t_1 r_{t_1})/(t_2 - t_1)$: the increase in the cumulative log return divided by the length of the period.</p>
</details>

<h3>The assumptions of the chapter, and why they are needed</h3>
<div class="assume">
<p><b>1. No arbitrage.</b> We assume that no profit can be made in the market without risk and without own capital. Every forward formula rests on this: if the forward rate differed from the one implied by the spot curve, traders would exploit it at once and prices would return to their place. Without this assumption the forward rate would be an arbitrary number.</p>
<p><b>2. Frictionless market: the same deposit and loan rate, unlimited short selling.</b> In the replication argument we buy and sell (short) zero-coupon bonds, and we invest and borrow at the same rate. If the buying and selling prices differ (bid–ask spread), or short selling is restricted, the forward rate is not a single number but a band within which there is no arbitrage.</p>
<p><b>3. The bonds have zero default risk.</b> We build the yield curve from government bonds and assume that they pay with certainty. The curve then measures the price of time alone. The curve of a risky issuer runs above the risk-free curve; the difference (spread) is the price of credit risk.</p>
<p><b>4. The price of a zero-coupon bond is known for every maturity.</b> In reality there are few zero-coupon securities, so the curve has to be extracted from coupon bonds (bootstrapping) or a function (Nelson–Siegel) has to be fitted to them. The formulas of this chapter work with a curve that has already been estimated.</p>
<p><b>5. The pure expectations theory needs risk-neutral investors.</b> If investors do not care about risk, only about the expected return, then all maturities are perfect substitutes and the forward rate equals the expected future spot rate. If they are risk averse, they ask for a premium for longer commitments, and the forward rate is then <i>above</i> the expected rate. The forward curve can therefore be read as the market's interest rate forecast only if there is no premium.</p>
</div>
</section>

<section class="sec" id="hg-spot">
<h2><span class="num">1</span>The spot yield curve</h2>
<p>The price of a <b>zero-coupon bond</b> that makes a single payment of HUF 1 in $t$ years is the discount factor $P(t)$. The corresponding yield is the <b>spot rate</b> for maturity $t$, and the spot rates as a function of maturity form the <b>spot yield curve</b>.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Loghozammal</span>$$P(t) = e^{-r_t\,t} \;\Leftrightarrow\; r_t = -\frac{\ln P(t)}{t}$$</div>
  <div class="fcard"><span class="flabel">With effective rates</span>$$P(t) = (1 + r^{\text{eff}}_t)^{-t} \;\Leftrightarrow\; r^{\text{eff}}_t = P(t)^{-1/t} - 1$$</div>
</div>
<div class="tiles">
  <div class="tile t1"><b>Why a zero-coupon bond?</b><p>Because it has a single payment, its yield belongs purely to <strong>one maturity</strong>. The yield of a coupon bond is a mixture of several maturities.</p></div>
  <div class="tile t2"><b>Spot = average</b><p>The $t$-year spot rate is the <strong>average</strong> annual yield over the <strong>whole period</strong> from 0 to $t$.</p></div>
</div>
</section>

<section class="sec" id="hg-forward">
<h2><span class="num">2</span>The forward rate: the interest rate of a future period</h2>
<p>The forward rate is the interest rate that can be locked in today for a <i>future</i> period, from $t_1$ to $t_2$. Under no arbitrage it can be computed from the spot curve: there are two routes to $t_2$, and the two must earn the same.</p>
<div class="split">
  <div>
    <div class="fcard"><span class="flabel">No arbitrage</span>$$\underbrace{e^{r_{t_2} t_2}}_{\text{straight to } t_2\text{}} = \underbrace{e^{r_{t_1} t_1}}_{t_1\text{}} \cdot \underbrace{e^{f_{t_1,t_2}(t_2 - t_1)}}_{t_1\text{\text{ to } } t_2\text{}}$$</div>
    <div class="fcard"><span class="flabel">Forward log rate</span>$$f_{t_1,t_2} = \frac{t_2\,r_{t_2} - t_1\,r_{t_1}}{t_2 - t_1}$$</div>
    <div class="fcard"><span class="flabel">Effective forward rate</span>$$(1 + f^{\text{eff}}_{t_1,t_2})^{t_2 - t_1} = \frac{(1 + r^{\text{eff}}_{t_2})^{t_2}}{(1 + r^{\text{eff}}_{t_1})^{t_1}}$$</div>
  </div>
  <div>
    <div class="callout"><b>Average and marginal value.</b> The spot rate is the <i>average</i>, the forward rate is the <i>marginal</i> yield (that of the next period). Exactly like average cost and marginal cost:
      <ul><li>if the spot curve is <b>rising</b>, the forward curve is <b>above</b> it;</li><li>if it is <b>falling</b>, the forward curve is <b>below</b> it;</li><li>if it is <b>flat</b>, the two <b>coincide</b>.</li></ul>
      In the continuous case this is an exact formula: $f(t) = r_t + t\,\dfrac{dr_t}{dt}$.</div>
    <p>The forward formula with log rates is convenient because log returns are additive: $t_2 r_{t_2}$ is the “cumulative log return” of the whole period.</p>
  </div>
</div>
<h3>How can a future interest rate be “locked in” today? In pictures</h3>
<p>Suppose that the one-year spot rate is 4%, the two-year rate is 5%, and a company wants to borrow 100 forints one year from now for one year, but on today's terms. It can create this with two deals today: it takes a two-year loan today and places the money in a one-year deposit. Today the two cash flows cancel out, in one year 104 comes back from the deposit (this is the amount of the “loan”), and in two years 110.25 has to be repaid. This is exactly a one-year loan starting one year from now at a rate of $110.25/104 - 1 = 6.01\%$: the forward rate.</p>
<div class="deal" data-deal="fwd-repl"></div>
<p>In practice this is not done with two loans but with a <b>forward rate agreement</b> (FRA). The company and the bank fix a rate today (here 6.01%) for a future period. Money moves only at the start of the period: the bank pays the difference if the market rate at that time (BUBOR) is higher than the fixed rate, and the company pays if it is lower. The company can take the loan itself anywhere; the FRA only fixes the interest rate.</p>
<div class="deal-grid"><div class="deal" data-deal="fra-0"></div><div class="deal" data-deal="fra-1"></div></div>
</section>

<section class="sec" id="hg-szamol">
<h2><span class="num">3</span>Calculation step by step</h2>
<p>The typical setting of the practice problems: a few annual spot log rates are given, and the effective spot curve, the forward curve and the forward prices have to be computed. Set the three spot rates and follow the calculation.</p>
<div class="viz" id="viz-calc"></div>
</section>

<section class="sec" id="hg-ar">
<h2><span class="num">4</span>Forward price</h2>
<p>The <b>forward price</b> at $t_1$ of a zero-coupon bond maturing at $t_2$ is the price at which we can agree today to buy it at $t_1$:</p>
<div class="fcard wide"><span class="flabel">Forward price of a zero-coupon bond</span>$$P(t_1, t_2) = \frac{P(t_2)}{P(t_1)} = e^{-f_{t_1,t_2}\,(t_2 - t_1)}$$</div>
<p>Reasoning: today we buy one $t_2$-maturity bond for $P(t_2)$, and we finance it by selling the $t_1$-maturity bond ($P(t_2)/P(t_1)$ units). At $t_1$ we have to pay this amount, at $t_2$ we receive 1: this is exactly a purchase made at $t_1$.</p>
</section>

<section class="sec" id="hg-alak">
<h2><span class="num">5</span>The shape of the curve: level, slope, curvature</h2>
<p>In practice the yield curve is described by a function with a few parameters. The best known is the <b>Nelson–Siegel model</b>: three factors (level, slope, curvature) reproduce almost every observed shape.</p>
<div class="fcard wide"><span class="flabel">Nelson–Siegel spot curve</span>$$r_t = \beta_0 + \beta_1\,\frac{1 - e^{-t/\tau}}{t/\tau} + \beta_2\Big(\frac{1 - e^{-t/\tau}}{t/\tau} - e^{-t/\tau}\Big)$$</div>
<div class="viz" id="viz-ns"></div>
<div class="cards4">
  <div class="mini"><b>Normal (upward sloping)</b><p>Higher yields for longer maturities. The most common shape.</p></div>
  <div class="mini"><b>Inverted</b><p>Short yields are higher. It often appears before a recession; the market expects interest rates to fall.</p></div>
  <div class="mini"><b>Flat</b><p>The same yield for every maturity; in this case spot = forward.</p></div>
  <div class="mini"><b>Humped</b><p>Highest at medium maturities; the forward curve can swing out much further.</p></div>
</div>
</section>

<section class="sec" id="hg-elmelet">
<h2><span class="num">6</span>Yield curve theories: why does the curve have this shape?</h2>
<div class="glossary">
  <div><b>Pure expectations theory</b><i>unbiased expectations</i><p>The forward rate is the expected value of the future spot rate: $f_{t_1,t_2} = E[r_{t_1,t_2}]$. There is no risk premium, maturities are perfect substitutes.</p></div>
  <div><b>Liquidity preference theory</b><i>liquidity premium</i><p>Investors like to lend short, borrowers like to borrow long. Longer maturities earn a premium: $f > E[r]$, so the curve is usually upward sloping.</p></div>
  <div><b>Preferred habitat theory</b><i>favoured maturities</i><p>Every investor has a favourite maturity but is willing to move away from it for a premium. The premium can be positive or negative.</p></div>
  <div><b>Segmented markets theory</b><i>market segmentation</i><p>Maturities are separate markets with their own demand and supply; the yield of one segment says nothing about that of another.</p></div>
</div>
<h3>What do the theories assume, and what follows from them?</h3>
<div class="assume">
<p><b>Pure expectations theory.</b> It assumes that investors are risk neutral and are happy to hold any maturity as long as the expected return is the same. It follows that the forward rate is the expected value of the future short rate, and that the shape of the curve reflects expectations only: a rising curve signals rising interest rates, an inverted curve falling rates. Its weakness is that it does not explain why the curve is upward sloping most of the time, even though interest rates do not rise all the time.</p>
<p><b>Liquidity preference theory.</b> It assumes that investors are risk averse and see a long commitment as riskier, because the price of a long bond fluctuates more and their money is tied up for longer. They therefore ask for a premium for longer maturities, and the forward rate is above the expected rate. This explains why the curve is upward sloping even when the market expects no change in interest rates. An inverted curve appears only if the expected fall in rates is larger than the premium.</p>
<p><b>Preferred habitat theory.</b> It assumes that every group of investors has a favourite maturity (long for a pension fund, short for a bank) and will move away from it only for a premium. The premium can therefore have either sign, depending on the maturity at which demand is larger relative to supply. This is the most flexible explanation and also covers humped curves.</p>
<p><b>Segmented markets theory.</b> It assumes that investors do not move away from their own maturity at all, so the yield of each maturity is determined by its own demand and supply. It would follow that the yields of different maturities move independently of each other. In reality, however, yields move strongly together, so in its pure form this theory rarely holds up.</p>
</div>
<div class="viz" id="viz-exp"></div>
</section>

<section class="sec" id="hg-expost">
<h2><span class="num">7</span>Ex-post return: what does an investor earn who sells before maturity?</h2>
<div class="split">
  <div>
    <p>An investor who <b>holds</b> a zero-coupon bond <b>to maturity</b> realises exactly the yield at the time of purchase, whatever happens to the yield curve in the meantime.</p>
    <p>For an investor who <b>sells earlier</b>, the return depends on the price at the time of sale, that is, on the spot rate for the remaining maturity at that time. According to the <b>pure expectations theory</b> the expected future spot rate is exactly today's forward rate, so:</p>
    $$\text{expected ex-post return} = r_{t_1}\quad\text{(today's spot rate for the holding period)}$$
    <p>In other words, in expectation every strategy earns the same, whatever the maturity. With a flat curve this is simply the level of the curve.</p>
  </div>
  <div class="fcard"><span class="flabel">Derivation (log)</span> $$\text{purchase: } e^{-r_{t_2} t_2}, \qquad \text{sale at } t_1\text{: } e^{-r'(t_2 - t_1)}$$ $$\text{ex-post log return} = \frac{r_{t_2} t_2 - r'(t_2 - t_1)}{t_1}$$ $$r' = f_{t_1,t_2} \;\Rightarrow\; \frac{r_{t_2}t_2 - (r_{t_2}t_2 - r_{t_1}t_1)}{t_1} = r_{t_1}$$
  </div>
</div>
</section>

<section class="sec" id="hg-hatekony">
<h2><span class="num">8</span>Detour: the forms of market efficiency</h2>
<p>This often comes up in the practice tests. The question is: what information is already built into prices?</p>
<div class="tiles">
  <div class="tile t1"><b>Weak form</b><p>All <strong>past price information</strong> is built in. Technical analysis does not give a lasting excess return.</p></div>
  <div class="tile t2"><b>Semi-strong form</b><p>All <strong>public</strong> information is built in. Fundamental analysis does not give a lasting excess return either.</p></div>
  <div class="tile"><b>Strong form</b><p><strong>All</strong> information is built in, including inside information.</p></div>
</div>
</section>

<section class="sec" id="hg-hibak">
<h2><span class="num">9</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “The forward curve is the spot curve shifted.”</b><p class="ok">✓ The forward rate is the marginal yield: it is above a rising spot curve, below a falling one, and it is steeper.</p></div>
  <div class="bad"><b>✗ “With effective rates it is also $(t_2 r_2 - t_1 r_1)/(t_2-t_1)$.”</b><p class="ok">✓ This is true only for log rates. With effective rates we have to work with powers.</p></div>
  <div class="bad"><b>✗ “The forward rate is a certain forecast of the future interest rate.”</b><p class="ok">✓ Only according to the pure expectations theory does it equal the <i>expected</i> value; with a premium it differs.</p></div>
  <div class="bad"><b>✗ “If we hold to maturity, changes in the yield curve matter.”</b><p class="ok">✓ With a zero-coupon bond held to maturity we earn exactly the yield at the time of purchase.</p></div>
</div>
</section>

<section class="sec" id="hg-quiz">
<h2><span class="num">10</span>Practice questions (based on the BNP problem set)</h2>
<div class="quiz">
<details><summary>Which theory starts from the idea that investors like to invest short term and borrow long term?</summary><div class="ans">The <b>liquidity preference theory</b> (investors lend short, borrowers borrow long).</div></details>
<details><summary>The spot yield curve is flat. What does the forward curve look like?</summary><div class="ans">It is also flat, at the same level (whether we use effective or log rates).</div></details>
<details><summary>When is a market weak-form efficient?</summary><div class="ans">When all past information is built into prices.</div></details>
<details><summary>The spot log curve is flat at 8%. What does the effective spot curve look like?</summary><div class="ans">Flat, at a level higher than 8%: $e^{0.08} - 1 = 8.33\%$.</div></details>
<details><summary>The forward curve is rising. What does the spot curve look like?</summary><div class="ans">It is also rising, but flatter than the forward curve (the average rises more slowly than the marginal value).</div></details>
<details><summary>We buy a zero-coupon bond and hold it to maturity. What yield do we realise?</summary><div class="ans">Exactly the yield at the time of purchase.</div></details>
<details><summary>Spot log rates: $r_1 = 9\%$, $r_2 = 10\%$, $r_3 = 11\%$. Determine the effective forward curve.</summary><div class="ans">Forward log rates: $f_{0,1} = 9\%$, $f_{1,2} = 2\cdot10\% - 9\% = 11\%$, $f_{2,3} = 3\cdot11\% - 2\cdot10\% = 13\%$. Effective: $e^{f} - 1$: $9.42\%$, $11.63\%$, $13.88\%$.</div></details>
<details><summary>Spot log rates: $r_1 = 7\%$, $r_2 = 8\%$, $r_3 = 10\%$. (a) What is the two-year effective forward rate starting in one year (annualised)? (b) What is the one-year forward log rate starting in two years?</summary><div class="ans">(a) $f_{1,3} = (3\cdot10\% - 7\%)/2 = 11.5\%$ log, effective $e^{0.115} - 1 = 12.19\%$. (b) $f_{2,3} = 30\% - 16\% = 14\%$.</div></details>
<details><summary>Spot log rates: $r_1 = 8\%$, $r_2 = 9\%$, $r_3 = 12\%$. (a) What is the effective spot curve? (b) What is the forward log curve? (c) What is the one-year forward price of a zero-coupon bond that has two years to maturity today?</summary><div class="ans">(a) $8.33\%$, $9.42\%$, $12.75\%$. (b) $8\%$, $10\%$, $18\%$. (c) $P(1,2) = e^{-0.10} = 0.9048$.</div></details>
<details><summary>With a flat curve you buy a two-year zero-coupon bond and sell it after one year; the curve evolves according to the pure expectations theory. What is the expected ex-post return? And what if you hold it for a shorter time?</summary><div class="ans">In both cases it is the level of the curve (annualised). According to the pure expectations theory the holding period does not matter.</div></details>
</div>
</section>
`;

  // Nelson–Siegel spot loghozam és a belőle számolt pillanatnyi forward
  const ns = (t, b0, b1, b2, tau) => { const x = Math.max(t, 1e-6) / tau, L = (1 - Math.exp(-x)) / x; return b0 + b1 * L + b2 * (L - Math.exp(-x)); };

  function vizNS(root) {
    const f = frame(root, 'Spot and forward curve in the Nelson–Siegel model', 'Continuous (log) rates. The forward curve is f(t) = r_t + t·dr/dt.');
    const b0 = slider(f.ctr, { label: 'Level β₀', min: 0.01, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const b1 = slider(f.ctr, { label: 'Slope β₁', min: -0.06, max: 0.06, step: 0.005, value: -0.03, format: p1 }, upd);
    const b2 = slider(f.ctr, { label: 'Curvature β₂', min: -0.08, max: 0.08, step: 0.005, value: 0, format: p1 }, upd);
    const presets = document.createElement('div'); presets.className = 'controls';
    [['Normal', [0.06, -0.03, 0]], ['Inverted', [0.04, 0.03, 0]], ['Flat', [0.05, 0, 0]], ['Humped', [0.05, -0.01, 0.06]]].forEach(([l, v]) => {
      const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = l;
      bt.addEventListener('click', () => { b0.value = v[0]; b1.value = v[1]; b2.value = v[2]; upd(); }); presets.appendChild(bt);
    });
    f.ctr.after(presets);
    function upd() {
      const tau = 2, sp = [], fw = [];
      for (let k = 1; k <= 120; k++) { const t = k / 4, r = ns(t, b0.value, b1.value, b2.value, tau), h = 1e-3;
        const fwd = r + t * (ns(t + h, b0.value, b1.value, b2.value, tau) - ns(t - h, b0.value, b1.value, b2.value, tau)) / (2 * h);
        sp.push([t, r]); fw.push([t, fwd]); }
      const all = sp.concat(fw).map(p => p[1]);
      draw(f.plot, {
        x: { domain: [0, 30], label: 'Maturity (years)', format: num(0) },
        y: { domain: [Math.min(0, ...all) - 0.005, Math.max(...all) + 0.01], label: 'Yield', format: p0x },
        legend: [{ label: 'Spot', color: C1 }, { label: 'Forward', color: C2 }],
        series: [{ type: 'line', data: sp, color: C1, name: 'Spot' }, { type: 'line', data: fw, color: C2, name: 'Forward', dash: '6 4' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${num(2)(p[0])} years<br>${p2(p[1])}`,
      });
      const r1 = sp[3][1], r10 = sp[39][1];
      f.out.innerHTML = `<span>1-year spot: <b>${p2(r1)}</b></span><span>10-year spot: <b>${p2(r10)}</b></span><span>Shape: <b>${r10 - r1 > 0.002 ? 'upward sloping' : r10 - r1 < -0.002 ? 'inverted' : 'almost flat'}</b></span>`;
      const B0 = b0.value, B1 = b1.value, B2 = b2.value, L1 = (1 - Math.exp(-0.5)) / 0.5, E1 = Math.exp(-0.5), L10 = (1 - Math.exp(-5)) / 5, E10 = Math.exp(-5);
      explain(f.calc, null, [
        ['The model weights three “loading” functions. The first is constant (level), the second falls from 1 to 0 (slope), the third starts at 0, forms a hump and then returns to 0 (curvature). With τ = 2 years, at t = 1 the values of the two functions are:', String.raw`\frac{1 - e^{-t/\tau}}{t/\tau} = \frac{1 - e^{-0.5}}{0.5} = ${F(L1, 4)}, \qquad \frac{1 - e^{-t/\tau}}{t/\tau} - e^{-t/\tau} = ${F(L1, 4)} - ${F(E1, 4)} = ${F(L1 - E1, 4)}`],
        ['After substitution the 1-year spot rate is:', String.raw`r_1 = ${Pc(B0, 1)} + ${PP(B1, 1)}\cdot ${F(L1, 4)} + ${PP(B2, 1)}\cdot ${F(L1 - E1, 4)} = ${Pc(r1)}`],
        ['At 10 years (t/τ = 5) the slope term is already small, so the yield is close to the level:', String.raw`r_{10} = ${Pc(B0, 1)} + ${PP(B1, 1)}\cdot ${F(L10, 4)} + ${PP(B2, 1)}\cdot ${F(L10 - E10, 4)} = ${Pc(r10)}`],
        ['The parameters can be interpreted from the two end points: for very short maturities the two loadings tend to 1 and 0, for very long maturities both tend to 0. Therefore:', String.raw`r_{0} = \beta_0 + \beta_1 = ${Pc(B0 + B1, 1)}, \qquad r_{\infty} = \beta_0 = ${Pc(B0, 1)}`],
        ['The forward curve follows from the spot curve by the marginal yield formula. Where the spot curve rises, the forward is above it; where it falls, below it; and at the long end both tend to the same level.', String.raw`f(t) = r_t + t\,\frac{dr_t}{dt}`],
      ]);
    }
    upd();
  }
  const p0x = v => (v * 100).toFixed(1).replace('.', '.') + '%';

  function vizCalc(root) {
    const f = frame(root, 'From spot log rates: effective spot, forward and forward price', '');
    const r = [0.08, 0.09, 0.12].map((v, i) => slider(f.ctr, { label: `r<sub>${i + 1}</sub> (log)`, min: 0, max: 0.2, step: 0.005, value: v, format: p1 }, upd));
    const tbl = document.createElement('div'); f.plot.before(tbl);
    function upd() {
      const R = r.map(s => s.value), fw = R.map((v, i) => (i + 1) * v - i * (R[i - 1] || 0));
      const P = R.map((v, i) => Math.exp(-v * (i + 1)));
      tbl.innerHTML = `<table class="t"><tr><th>t</th><th>Spot log</th><th>Effective spot</th><th>Forward log f<sub>t−1,t</sub></th><th>Effective forward</th><th>P(t)</th><th>Forward price P(t−1,t)</th></tr>
        ${R.map((v, i) => `<tr><td>${i + 1}</td><td>${p2(v)}</td><td>${p2(Math.exp(v) - 1)}</td><td>${p2(fw[i])}</td><td>${p2(Math.exp(fw[i]) - 1)}</td><td>${n4(P[i])}</td><td>${n4(P[i] / (P[i - 1] || 1))}</td></tr>`).join('')}</table>
        <p class="small">Forward log: f<sub>t−1,t</sub> = t·r<sub>t</sub> − (t−1)·r<sub>t−1</sub>. Effective: e<sup>r</sup> − 1. Forward price: P(t)/P(t−1) = e<sup>−f</sup>. Two-year forward in 1 year: f<sub>1,3</sub> = (3r<sub>3</sub> − r<sub>1</sub>)/2 = <b>${p2((3 * R[2] - R[0]) / 2)}</b>.</p>`;
      const step = [];
      fw.forEach((v, i) => { step.push([i, v]); step.push([i + 1, v]); });
      draw(f.plot, {
        height: 300,
        autoFit: false, x: { domain: [0, 3.4], label: 'Maturity (years)', format: num(0), ticks: 4 },
        y: { domain: [0, Math.max(0.05, ...fw, ...R) * 1.15], label: 'Log rate', format: p0x },
        legend: [{ label: 'Spot (points)', color: C1, point: true }, { label: 'Forward (steps)', color: C2 }],
        series: [{ type: 'line', data: step, color: C2, name: 'Forward' }, { type: 'points', data: R.map((v, i) => [i + 1, v]), color: C1, r: 6, name: 'Spot' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>t = ${num(1)(p[0])}<br>${p2(p[1])}`,
      });
      const [a, b, c3] = R, f13 = (3 * c3 - a) / 2;
      explain(f.calc, null, [
        ['The effective spot rate from the log rate: the investment multiple over one year must be the same, so we convert with the exponential. For example, for two years:', String.raw`r^{\text{eff}}_2 = e^{r_2} - 1 = e^{${F(b, 3)}} - 1 = ${Pc(Math.exp(b) - 1)}`],
        ['The forward rate of the first year is the one-year spot rate itself, since it starts today:', String.raw`f_{0,1} = r_1 = ${Pc(a)}`],
        ['The forward rate of the second year: from the cumulative log return of two years we subtract that of the first year. What is left is the second year\'s “own” yield:', String.raw`f_{1,2} = 2\,r_2 - 1\cdot r_1 = 2\cdot ${F(b, 3)} - ${F(a, 3)} = ${F(2 * b, 3)} - ${F(a, 3)} = ${Pc(fw[1])}`],
        ['The same for the third year:', String.raw`f_{2,3} = 3\,r_3 - 2\,r_2 = ${F(3 * c3, 3)} - ${F(2 * b, 3)} = ${Pc(fw[2])}`],
        [fw[2] > c3 ? `Because the spot curve is rising, the forward (marginal yield) is above the spot (average): the forward rate of year 3 is ${p2(fw[2])}, the three-year average only ${p2(c3)}.`
          : fw[2] < c3 ? `Because the spot curve falls at the end, the forward (marginal yield) is below the spot (average): the forward rate of year 3 is ${p2(fw[2])}, the three-year average is ${p2(c3)}.`
          : 'The spot curve is flat, so the forward curve is identical to it.', null],
        ['The discount factors and the forward price. The discount factor comes from the cumulative log return, and the forward price is the ratio of two discount factors:', String.raw`P(2) = e^{-2\cdot ${F(b, 3)}} = ${F(P[1], 4)}, \qquad P(1,2) = \frac{P(2)}{P(1)} = \frac{${F(P[1], 4)}}{${F(P[0], 4)}} = ${F(P[1] / P[0], 4)} = e^{-${F(fw[1], 3)}}`],
        ['Two-year forward in one year (from 1 to 3): we divide the increase in the cumulative log return by the length of the period; this is also the average of the two one-year forward rates:', String.raw`f_{1,3} = \frac{3\,r_3 - 1\cdot r_1}{3 - 1} = \frac{${F(3 * c3, 3)} - ${F(a, 3)}}{2} = ${Pc(f13)} = \frac{f_{1,2} + f_{2,3}}{2}`],
      ]);
    }
    upd();
  }

  function vizExp(root) {
    const f = frame(root, 'Splitting the forward curve into expectations and premium', 'The forward rate is the sum of the one-year rates the market expects in the future (blue) and a liquidity premium that grows with maturity (green).');
    const ch = slider(f.ctr, { label: 'Expected rate change per year', min: -0.01, max: 0.01, step: 0.001, value: 0, format: p1 }, upd);
    const lp = slider(f.ctr, { label: 'Premium per year', min: 0, max: 0.004, step: 0.0005, value: 0.002, format: p2 }, upd);
    function upd() {
      const base = 0.04, exp = [], fwd = [], spot = []; let cum = 0;
      for (let t = 0; t < 10; t++) { const e = base + ch.value * t, fw = e + lp.value * t; cum += fw;
        exp.push([t + 0.5, e]); fwd.push([t + 0.5, fw]); spot.push([t + 1, cum / (t + 1)]); }
      const all = exp.concat(fwd).map(p => p[1]);
      draw(f.plot, {
        height: 320,
        x: { domain: [0, 10], label: 'Year', format: num(0) },
        y: { domain: [Math.min(0, ...all), Math.max(...all) + 0.01], label: 'Yield', format: p0x },
        legend: [{ label: 'Expected one-year rate', color: C1 }, { label: 'Forward = expected + premium', color: C3 }, { label: 'Spot (average)', color: C2 }],
        series: [{ type: 'line', data: exp, color: C1, name: 'Expected rate' }, { type: 'line', data: fwd, color: C3, name: 'Forward' }, { type: 'line', data: spot, color: C2, dash: '6 4', name: 'Spot' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>Year ${num(1)(p[0])}: ${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>${lp.value === 0 ? 'Without a premium this is the <b>pure expectations theory</b>: forward = expected rate.' : 'With a positive premium (<b>liquidity preference</b>) the curve is upward sloping even if interest rates do not change.'}</span>`;
      const e5 = exp[4][1], f5 = fwd[4][1], s5 = spot[4][1];
      explain(f.calc, null, [
        ['The market expects today\'s one-year rate of 4% to change by the chosen amount each year. The expected rate for year 5 (the year starting in 4 years) is:', String.raw`E[r_{4,5}] = 4\% + 4\cdot ${PP(ch.value, 1)} = ${Pc(e5)}`],
        ['The forward rate adds to this a premium that grows with maturity. For the year starting in 4 years this is 4 years\' worth of premium:', String.raw`f_{4,5} = E[r_{4,5}] + 4\cdot ${Pc(lp.value)} = ${Pc(e5)} + ${Pc(4 * lp.value)} = ${Pc(f5)}`],
        ['The 5-year spot rate is the average of the forward rates of the first five years (exact with log rates):', String.raw`r_5 = \frac{f_{0,1} + f_{1,2} + \dots + f_{4,5}}{5} = \frac{${fwd.slice(0, 5).map(q => F(q[1] * 100, 2)).join(' + ')}}{5}\% = ${Pc(s5)}`],
        [lp.value === 0 && ch.value === 0 ? 'No expected change in rates and no premium: every curve is flat at 4%.'
          : lp.value === 0 ? 'Without a premium the forward rate is exactly the expected rate, so the market\'s interest rate forecast can be read directly from the forward curve (pure expectations theory).'
          : `Because of the premium the forward curve runs above the expected rates. Someone who read the forward curve as a forecast would see ${ch.value < 0 ? 'a smaller fall in rates' : 'a larger rise in rates'} than the market actually expects.`, null],
      ]);
    }
    upd();
  }

  KT.topicsEn['bnp/hozamgorbe'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        rt: ['Spot log rate (r_t)', 'The yield of a zero-coupon bond with maturity t: the average annual log rate over the period from 0 to t.'],
        reff: ['Effective spot rate', 'The same spot rate in the effective convention: P(t)^(−1/t) − 1.'],
        f: ['Forward rate (f)', 'The interest rate that can be locked in today for a future period (from t₁ to t₂): the marginal yield.'],
        feff: ['Effective forward rate', 'The forward rate in the effective convention.'],
        Pt: ['Discount factor P(t)', 'The price of a zero-coupon bond paying HUF 1 at time t: e^(−r_t·t).'],
        P12: ['Forward price P(t₁, t₂)', 'A price fixed today at which we buy, at t₁, a zero-coupon bond maturing at t₂: P(t₂)/P(t₁).'],
        t: ['Time to maturity (t)', 'Time until maturity, measured in years.'],
        b0: ['Level (β₀)', 'The yield of very long maturities.'], b1: ['Slope (β₁)', 'The difference between the short and the long end (negative: upward sloping curve).'],
        b2: ['Curvature (β₂)', 'The hump or trough at medium maturities.'], tau: ['τ (shape parameter)', 'It determines the maturity at which curvature has the strongest effect.'],
        rprime: ['Future spot rate (r′)', 'The spot rate for the remaining maturity that prevails at the time of sale.'],
      },
      symbols: [
        [String.raw`r\^\{\\text\{eff\}\}_\{?t_?\{?[12]?\}?\}?`, 'reff'], [String.raw`f\^\{\\text\{eff\}\}_\{t_1,t_2\}`, 'feff'],
        [String.raw`r_\{?t(?:_\{?[12]\}?)?\}?`, 'rt'], [String.raw`r_\{t_[12]\}`, 'rt'],
        [String.raw`f_\{t_1,t_2\}`, 'f'], [String.raw`(?<![A-Za-z\\])f\(t\)`, 'f'],
        [String.raw`P\(t_1,\s?t_2\)`, 'P12'], [String.raw`P\(t(?:_[12])?\)`, 'Pt'],
        [String.raw`\\beta_0`, 'b0'], [String.raw`\\beta_1`, 'b1'], [String.raw`\\beta_2`, 'b2'], [String.raw`\\tau`, 'tau'], [String.raw`r'`, 'rprime'],
      ],
      terms: [
        ['spot rate', 'Spot rate', 'The yield of an investment that starts today and has maturity t; the yield of a zero-coupon bond.'],
        ['forward rate', 'Forward rate', 'An interest rate for a future period that can be locked in today; it can be computed from the spot curve under no arbitrage.'],
        ['yield curve', 'Yield curve', 'Yields as a function of maturity.'],
        ['zero-coupon', 'Zero-coupon bond', 'A bond with a single payment; its price is the discount factor.'],
        ['pure expectations theory', 'Pure expectations theory', 'The forward rate is the expected value of the future spot rate; there is no term premium.'],
        ['liquidity preference', 'Liquidity preference theory', 'Longer maturities earn a liquidity premium, so the forward rate is above the expected rate.'],
        ['arbitrage', 'Arbitrage', 'A riskless profit without investment. It does not exist in an arbitrage-free market.'],
        ['forward price', 'Forward price', 'A price fixed today for a future purchase or sale.'],
        ['discount factor', 'Discount factor', 'Today\'s value of HUF 1 due at time t.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizCalc(c.querySelector('#viz-calc')); vizNS(c.querySelector('#viz-ns')); vizExp(c.querySelector('#viz-exp'));
      wireJumps(c);
    },
  };
})();
