/* CFA Level I 2027 · Quantitative Methods · Module 1: Returns of Financial Assets and Instruments
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, ap } = KT.tools;

  function vizDrag(root) {
    const f = frame(root, 'Volatility drag', 'A fund earns “average plus” in one year and “average minus” in the next, again and again. The arithmetic mean never changes. How fast does the money really grow?');
    const m = slider(f.ctr, { label: 'Arithmetic mean', min: 0, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Swing up and down', min: 0, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const G = x => Math.sqrt(Math.max((1 + m.value) ** 2 - x * x, 0)) - 1, A = x => m.value - x * x / 2, g = G(s.value), X = linspace(0, 0.6, 60);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 0.6], label: 'Swing (standard deviation)', format: p0 }, y: { domain: [-0.2, 0.17], label: 'Return per year', format: p0 }, legend: [{ label: 'arithmetic mean', color: MUTED }, { label: 'geometric mean', color: C1 }, { label: 'approximation', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [[0, m.value], [0.6, m.value]], color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, A(x)]), color: C4, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, G(x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, g]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Geometric mean: <b>${p2(g)}</b></span><span>Lost to volatility: <b>${p2(m.value - g)}</b> a year</span><span>100 after 20 years: <b>${n0(100 * (1 + g) ** 20)}</b> instead of ${n0(100 * (1 + m.value) ** 20)}</span>`;
      explain(f.calc, [
        ['The two yearly returns:', T`${P(m.value, 1)} + ${P(s.value, 0)} = ${P(m.value + s.value, 1)},\qquad ${P(m.value, 1)} - ${P(s.value, 0)} = ${P(m.value - s.value, 1)}`],
        ['Money is multiplied, so the true yearly rate is:', T`\sqrt{${F(1 + m.value + s.value, 3)}\cdot ${F(1 + m.value - s.value, 3)}} - 1 = ${P(g, 2)}`],
        ['The rule of thumb gives nearly the same:', T`${P(m.value, 1)} - \tfrac12\cdot ${F(s.value)}^2 = ${P(A(s.value), 2)}`],
        [g < 0 && m.value > 0 ? 'The average is positive, and still we lose money. Such a large swing cannot be ignored.' : 'Without a swing the two means are equal. Every additional swing takes away more and more.', null],
      ]);
    }
    upd();
  }

  function vizBack(root) {
    const f = frame(root, 'How much is needed to climb back?', 'After a loss the base is smaller, so the same percentage gain is not enough.');
    const l = slider(f.ctr, { label: 'Loss', min: 0.05, max: 0.8, step: 0.01, value: 0.4, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Yearly return afterwards', min: 0.02, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const N = x => x / (1 - x), y = Math.log(1 / (1 - l.value)) / Math.log(1 + g.value);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 0.8], label: 'Loss', format: p0 }, y: { domain: [0, 4.2], label: 'Gain needed', format: p0 }, series: [{ type: 'line', data: [[0, 0], [0.8, 0.8]], color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: linspace(0, 0.8, 80).map(x => [x, N(x)]), color: C2, width: 3 }, { type: 'points', data: [[l.value, N(l.value)]], color: C3, r: 7 }], legend: [{ label: 'gain needed', color: C2 }, { label: 'same percentage as the loss', color: MUTED }] });
      f.out.innerHTML = `<span>To get back to zero: <b>+${p1(N(l.value))}</b></span><span>At ${p0(g.value)} a year: <b>${n1(y)}</b> years</span>`;
      explain(f.calc, [
        ['What is left of 100:', T`100\cdot(1 - ${F(l.value)}) = ${F(100 * (1 - l.value), 0)}`],
        ['Gain needed to reach 100 again:', T`\frac{100}{${F(100 * (1 - l.value), 0)}} - 1 = ${P(N(l.value), 1)}`],
        ['Number of years:', T`\frac{\ln(100/${F(100 * (1 - l.value), 0)})}{\ln(${F(1 + g.value)})} = ${F(y, 1)}`],
      ]);
    }
    upd();
  }

  function vizLog(root) {
    const f = frame(root, 'Simple and log return', 'The same price change expressed in two ways. Small returns are nearly equal, large ones are far apart.');
    const a = slider(f.ctr, { label: 'Price at the start', min: 20, max: 200, step: 5, value: 100, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Price at the end', min: 20, max: 200, step: 5, value: 150, format: n0 }, upd);
    function upd() {
      const R = b.value / a.value - 1, L = Math.log(1 + R), hi = Math.max(1.2, R * 1.1), X = linspace(-0.88, hi, 120);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-0.95, hi], label: 'Simple return', format: p0 }, y: { domain: [-2.4, Math.max(1.3, hi * 0.9)], label: 'Return', format: p0 }, legend: [{ label: 'log return', color: C1 }, { label: 'simple return', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, x]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, Math.log(1 + x)]), color: C1, width: 3 }, { type: 'points', data: [[R, L]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Simple: <b>${p1(R)}</b></span><span>Log: <b>${p1(L)}</b></span><span>Way back: simple ${p1(a.value / b.value - 1)}, log <b>${p1(-L)}</b></span>`;
      explain(f.calc, [
        ['Simple return:', T`\frac{${b.value}}{${a.value}} - 1 = ${P(R, 1)}`],
        ['Log return:', T`\ln\frac{${b.value}}{${a.value}} = ${P(L, 1)}`],
        ['If the price returns to where it started, the simple returns do not add up to zero, the log returns do:', T`${P(L, 1)} + ${PP(-L, 1)} = 0`],
        ['This is why log returns can be added over time. But they must not be averaged across assets.', null],
      ]);
    }
    upd();
  }

  function vizReal(root) {
    const f = frame(root, 'From the advertised return to purchasing power', 'Price gain and dividend are taxed separately. Every step takes away something.');
    const g = slider(f.ctr, { label: 'Price gain', min: -0.05, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Dividend', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Fees in total', min: 0, max: 0.03, step: 0.001, value: 0.012, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Tax on the dividend', min: 0, max: 0.4, step: 0.01, value: 0.27, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Inflation', min: 0, max: 0.12, step: 0.005, value: 0.035, format: p1 }, upd);
    function upd() {
      const tot = g.value + d.value, net = tot - c.value, tg = 0.15, tax = Math.max(g.value - c.value, 0) * tg + d.value * t.value, at = net - tax, re = (1 + at) / (1 + i.value) - 1, lo = Math.min(0, re, at, net, tot, g.value), k = 100 / Math.max(0.05, Math.max(tot, 0) - lo), row = (l, v, col) => ({ label: l, off: (Math.min(v, 0) - lo) * k, w: Math.abs(v) * k, color: col, text: p2(v) });
      f.plot.innerHTML = bars([row('Total return', tot, C1), row('After fees', net, C5), row('After taxes', at, C4), row('Real', re, re < 0 ? C2 : C3)]);
      f.out.innerHTML = `<span>What remains in purchasing power: <b>${p2(re)}</b></span><span>${tot > 0 ? `Out of every 1 percent earned: <b>${n2(re / tot)}</b>` : ''}</span>`;
      explain(f.calc, [
        ['Total return and return after fees:', T`${P(g.value, 1)} + ${P(d.value, 1)} = ${P(tot, 1)},\qquad ${P(tot, 1)} - ${P(c.value, 1)} = ${P(net, 1)}`],
        ['Tax: 15% on the gain (reduced by the fees), the chosen rate on the dividend:', T`0.15\cdot ${P(Math.max(g.value - c.value, 0), 1)} + ${F(t.value)}\cdot ${P(d.value, 1)} = ${P(tax, 2)}`],
        ['Return after taxes:', T`${P(net, 2)} - ${P(tax, 2)} = ${P(at, 2)}`],
        ['Real return, by dividing and not subtracting:', T`\frac{${F(1 + at, 4)}}{${F(1 + i.value, 4)}} - 1 = ${P(re, 2)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/returns',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 1',
    title: 'Returns of Financial Assets and Instruments',
    lead: 'A fund earns 50% this year, and loses 40% next year. “On average five percent a year”, says the brochure. Yet your 100 euros have become 90. Both statements are correct. This module teaches which kind of return answers which question, and how much of the advertised number finally stays in our pockets.',
    tex: T`\htmlClass{c-beta}{\bar r_G}\approx\htmlClass{c-prem}{\bar r_A}-\tfrac12\,\sigma^2`,
    legend: [['c-beta', 'how fast wealth grows'], ['c-prem', 'expected value of one year']],
    story: [
      ['ra-hpr', '<path d="M14 48 H106" stroke="currentColor" stroke-width="3"/><rect x="26" y="28" width="18" height="20" fill="none" stroke="currentColor" stroke-width="3"/><rect x="74" y="16" width="18" height="32" fill="none" stroke="currentColor" stroke-width="3"/><rect x="74" y="8" width="18" height="8" fill="var(--hero-accent)"/>', 'One period', 'Price and income'],
      ['ra-mean', '<path d="M10 40 L30 14 L50 46 L70 18 L90 50 L110 26" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 36 L110 44" stroke="var(--hero-accent)" stroke-width="5"/>', 'Three averages', 'What is each good for?'],
      ['ra-log', '<path d="M12 58 C16 26 40 20 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 54 L108 4" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Log return', 'Can be added over time'],
      ['ra-real', '<g stroke="currentColor" stroke-width="3" fill="none"><rect x="12" y="8" width="16" height="48"/><rect x="38" y="18" width="16" height="38"/><rect x="64" y="28" width="16" height="28"/></g><rect x="90" y="40" width="16" height="16" fill="var(--hero-accent)"/>', 'What is left?', 'Fees, taxes, inflation'],
    ],
    secs: [
      ['ra-theory', 'Theory', 'Theory: a return is an answer to a question', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Return</b><p>Growth of the money invested, relative to the money invested.</p></div>
<div><b>Ex ante (expected)</b><p>What we expect.</p></div>
<div><b>Ex post (realized)</b><p>What has happened. The gap between the two is what we call risk.</p></div>
<div><b>Price return</b><p>Comes from the change in price.</p></div>
<div><b>Income return</b><p>Comes from dividend or interest.</p></div>
<div><b>Required return</b><p>What I ask for in order to give my money.</p></div>
<div><b>Discount rate</b><p>With which I calculate future money back to today.</p></div>
<div><b>Opportunity cost</b><p>What I give up by spending the money now.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1202 <b>Fibonacci</b> already calculated in his book <i>Liber Abaci</i> how a merchant’s money grows through several fairs, with profit and with expenses. He understood what many forget today: growth is a <i>multiplication</i>, not an addition. The logarithm came 400 years later, from John Napier, exactly in order to turn multiplication into addition. Finance still uses this trick every day: this is the log return. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: first the question, then the formula</h3>
<table class="t"><tr><th>Question</th><th>Which return?</th></tr>
<tr><td>How fast has my money grown?</td><td>geometric mean</td></tr>
<tr><td>What do I expect for next year?</td><td>arithmetic mean</td></tr>
<tr><td>What was my average price if I invested the same amount every month?</td><td>harmonic mean</td></tr>
<tr><td>Did the manager do well?</td><td>gross return, time-weighted</td></tr>
<tr><td>How much more can I buy?</td><td>after-tax real return</td></tr></table>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Annualizing assumes that it can be repeated.</b> A 3% month becomes 43% a year on paper. This is almost never true, so an annualized short return is suitable for advertising, but not for analysis.</p>
<p><b>2. The geometric mean assumes that no money came in or went out.</b> If it did, we need a money-weighted return (<a href="#/cfa1q27/benchmark">module 3</a>).</p>
<p><b>3. Income arrives at the end of the period.</b> The holding period formula supposes this, or that the income earned nothing until then.</p>
<p><b>4. The real return uses the average basket.</b> Those who spend more on rent and food may experience different inflation from the official figure.</p>
</div>`],
      ['ra-hpr', 'One period', 'Holding period return and annualizing', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Holding period return</span>$$R = \frac{P_1 - P_0 + I}{P_0}$$</div>
<div class="fcard"><span class="flabel">Annualized</span>$$r_a = (1 + R)^{c} - 1$$</div>
</div>
<p>$P_0$ is the price at the start, $P_1$ at the end, $I$ is the income received, $c$ is the number of such periods in a year (12 for a month, 365/90 for 90 days). The return can be divided into two parts: price return and income return.</p>
<deal hpr>
<p>Here a share bought at 120 paid a dividend of 4.8, and was sold at 111. Price return: $-9/120 = -7.5\%$. Income return: $4.8/120 = 4.0\%$. Total: <b>−3.5%</b>.</p>`],
      ['ra-mean', 'Three averages', 'Arithmetic, geometric and harmonic mean', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Arithmetic</span>$$\bar r_A = \frac1T\sum r_t$$</div>
<div class="fcard"><span class="flabel">Geometric</span>$$\footnotesize\bar r_G = \Big[\prod(1 + r_t)\Big]^{1/T} - 1$$</div>
<div class="fcard"><span class="flabel">Harmonic</span>$$\bar X_H = \frac{n}{\sum 1/X_i}$$</div>
</div>
<viz drag>
<details class="derive"><summary>Why is half of the variance lost?</summary><p>Take the logarithm of the geometric mean: $\ln(1 + \bar r_G) = \frac1T\sum\ln(1 + r_t)$. For small returns $\ln(1 + r)\approx r - \frac12 r^2$. If we substitute this and rearrange it, the average of the squares minus the square of the average remains, which is the variance:</p>$$\bar r_G\approx\bar r_A - \tfrac12\sigma^2$$</details>
<viz back>
<h3>Harmonic mean: the average price of regular saving</h3>
<p>Whoever invests the same amount every month buys more units when the price is low. So the average price paid is below the simple average of prices. For positive numbers that are not all equal it is always true that <b>harmonic &lt; geometric &lt; arithmetic</b>.</p>`],
      ['ra-log', 'Log return', 'Log return: when multiplication becomes addition', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Log (continuously compounded) return</span>$$\tilde r = \ln\frac{P_1}{P_0} = \ln(1 + R)$$</div></div>
<viz log>
<div class="compare">
<div><b>Along time: log return</b><p>Monthly log returns can simply be added up to get the yearly one.</p></div>
<div><b>Across assets: simple return</b><p>The return of a portfolio is the weighted average of the <b>simple</b> returns. For log returns this is not true.</p></div>
</div>`],
      ['ra-build', 'Required return', 'What is the required return made of?', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Building blocks</span>$$1 + r = (1 + r_{re})(1 + \pi^e)(1 + RP)$$</div></div>
<p>$r_{re}$ is the real risk-free rate (the price of patience), $\pi^e$ is expected inflation, $RP$ is the risk premium. For small numbers simple addition is good enough.</p>
<table class="t"><tr><th>Asset</th><th>What is in the risk premium?</th></tr>
<tr><td>Treasury bill</td><td>practically nothing</td></tr>
<tr><td>Corporate bond</td><td>default, liquidity, maturity</td></tr>
<tr><td>Share</td><td>market premium, plus size and value premium</td></tr></table>
<p>The same rate has three names depending on who is looking: the saver’s <b>required return</b>, the analyst’s <b>discount rate</b>, and the spender’s <b>opportunity cost</b>.</p>`],
      ['ra-real', 'What is left?', 'Gross, net, after-tax, real and leveraged return', T`
<table class="t"><tr><th>Measure</th><th>What has been deducted?</th><th>What is it good for?</th></tr>
<tr><td><b>Gross</b></td><td>trading costs only</td><td>judging the manager’s skill</td></tr>
<tr><td><b>Net</b></td><td>also management and administration fees</td><td>what the investor gets</td></tr>
<tr><td><b>After-tax</b></td><td>also taxes, often at different rates for gains and income</td><td>private investors</td></tr>
<tr><td><b>Real</b></td><td>also inflation</td><td>purchasing power</td></tr></table>
<viz real>
<h3>Leverage</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Leveraged return</span>$$r_L = r_P + \frac{D}{E}(r_P - r_D)$$</div></div>
<details class="derive"><summary>Derivation</summary><p>We add a loan $D$ to our own money $E$. We earn $r_P$ on the whole, and pay $r_D$ on the loan: $(E + D)r_P - D r_D$. Divided by $E$ the formula follows.</p></details>
<p>Leverage multiplies the <b>difference</b> $r_P - r_D$. If the investment earns less than the interest rate, the same multiplier works against us.</p>`],
      ['ra-prac', 'In practice', 'How is it done in practice? A client’s yearly report', T`
<p>Adviser Greta Lund prepares the report of a private client. The fund’s website says +12%.</p>
<ol class="steps">
<li><b>Where does the 12% come from?</b><span class="who">adviser</span><p>10% price gain and 2% dividend, before every cost.</p></li>
<li><b>Trading costs 0.3%</b><p>Gross return: 11.7%.</p></li>
<li><b>Management fee 1.0%</b><p>Net return: 10.7%.</p></li>
<li><b>Tax 15%</b><p>$10.7\%\cdot 0.85 = 9.10\%$.</p></li>
<li><b>Inflation 4%</b><p>$1.0910/1.04 - 1 = 4.90\%$ real return.</p></li>
<li><b>She writes both on the first page</b><p>“Your fund earned 12%. You can buy 4.9% more from it than a year ago.” The second is what the client lives on.</p></li>
</ol>`],
    ],
    deals: {
      hpr: { type: 'cf', n: 1, ticks: ['purchase', 'one year later'], rowH: 90, left: 170, right: 90, aria: 'Cash flows of a one-year share investment', rows: [{ name: 'The investor', sub: 'pays and receives', flows: [{ t: 0, v: -120, text: '−120', color: 'c2' }, { t: 1, v: 115.8, text: '111 + 4.8', color: 'c3' }] }], caption: 'What we get back is less than what we paid, in spite of the dividend.' },
    },
    viz: { drag: vizDrag, back: vizBack, log: vizLog, real: vizReal },
    qa: [
      ['Why does the arithmetic mean not show what happened to the investor’s wealth?', 'The arithmetic mean measures every period from the same base, whereas wealth starts each period from the end of the previous one. After a loss the base is smaller, so the same percentage gain brings back less money. The difference is approximately half of the variance. For example +50% and −40% give an average of 5%, yet 100 becomes 90. The arithmetic mean is still useful: it is an unbiased estimate of the expected return of a single future period.', ['base changes', 'half of the variance', 'example', 'one future period']],
      ['When do we use simple and when log returns?', 'Log returns can be added over time, so they are convenient for time series and for models with a normal distribution. Simple returns can be weighted across assets, so portfolio returns have to be calculated from them. For small returns the two are nearly equal, for large ones they are far apart: a 100% gain is only 69% as a log return.', ['adding over time', 'weighting across assets', 'small versus large']],
      ['What are the components of the required return?', 'The real risk-free rate compensates for waiting, expected inflation for the loss of purchasing power, and the risk premium for uncertainty. For bonds the premium contains default, liquidity and maturity risk, for shares the market, size and value premium. The exact relationship is multiplicative, but for small numbers addition is a good approximation.', ['real risk-free rate', 'expected inflation', 'risk premium', 'multiplicative']],
      ['Which return should be used to judge a manager, and which one for the client?', 'For the manager the gross return is suitable, because fees and taxes do not depend on their decisions, and have to be compared with other managers on equal terms. The client is interested in what remains: the net, after-tax and real return. A good gross return may become a loss of purchasing power because of high fees, taxes and inflation.', ['gross for skill', 'net for the client', 'tax', 'inflation']],
      ['Why is leverage a double-edged sword?', 'The return on own money is the return of the portfolio plus the debt-to-equity ratio times the difference between the portfolio’s return and the interest rate. If the difference is positive, leverage increases the return, if negative, it increases the loss. The volatility grows in any case, while the interest has to be paid even in a bad year.', ['difference is multiplied', 'both directions', 'volatility grows']],
    ],
    probs: [
      ['All averages of the same data', 'Returns of three years: +30%, −20%, +10%. Give the arithmetic and the geometric mean, and check the approximation (with the population variance).', [
        ['Arithmetic', T`$$\frac{30 - 20 + 10}{3} = 6.67\%$$`],
        ['Geometric', T`$$(1.3\cdot 0.8\cdot 1.1)^{1/3} - 1 = 1.144^{1/3} - 1 = 4.59\%$$`],
        ['Variance', T`$$\frac{23.33^2 + 26.67^2 + 3.33^2}{3} = 422.2\ (\%^2),\qquad \tfrac12\cdot 0.04222 = 2.11\%$$`],
        ['Approximation', T`$$6.67\% - 2.11\% = 4.56\%$$ Very close to the exact 4.59%.`]]],
      ['Regular saving', 'You invest 200 euros every month at prices of 10, 8 and 12.5. How many units do you have, and what was your average price?', [
        ['Units', T`$$20 + 25 + 16 = 61$$`],
        ['Average price', T`$$\frac{600}{61} = 9.84$$`],
        ['With the harmonic mean', T`$$\frac{3}{0.1 + 0.125 + 0.08} = 9.84$$ The simple average of the prices would be 10.17.`]]],
      ['Annualizing', 'A 90-day treasury bill earned 1.01%. How much is it a year (365 days)? And a fund that earned 3% in four months?', [
        ['Treasury bill', T`$$1.0101^{365/90} - 1 = 4.16\%$$`],
        ['Fund', T`$$1.03^{3} - 1 = 9.27\%$$`],
        ['Warning', 'The first is close to reality, since bills can be renewed. For the second it is only arithmetic.']]],
      ['Leverage up and down', 'Own money 100, loan 150, interest 6%. What is the return on own money if the portfolio earns 8%, and if it earns 3%?', [
        ['Good year', T`$$8\% + 1.5\cdot(8\% - 6\%) = 11\%$$`],
        ['Bad year', T`$$3\% + 1.5\cdot(3\% - 6\%) = -1.5\%$$`],
        ['Check', T`$$\frac{250\cdot 3\% - 150\cdot 6\%}{100} = \frac{7.5 - 9}{100} = -1.5\%$$`]]],
      ['Nominal to real', 'You ask for a 2% real return, expect 3% inflation, and a 5% risk premium. What is the required return exactly and approximately?', [
        ['Exactly', T`$$1.02\cdot 1.03\cdot 1.05 - 1 = 10.31\%$$`],
        ['Approximately', T`$$2 + 3 + 5 = 10\%$$`]]],
    ],
    mcq: [
      ['Which mean shows the rate of wealth growth over several years?', ['Geometric', 'Harmonic', 'Arithmetic'], 0, 'Returns multiply.'],
      ['Portfolio return 5%, interest 6%, debt-to-equity 1. The leveraged return is:', ['4%', '5%', '6%'], 0, '5 + 1·(5 − 6) = 4%.'],
      ['Which one may be added over time?', ['Log return', 'Simple return', 'Real return'], 0, 'The logarithm of a product is a sum.'],
      ['Two funds have the same arithmetic mean. Wealth grows faster in:', ['the more volatile one', 'the less volatile one', 'both equally'], 1, 'Volatility drag.'],
      ['The price rises from 40 to 50. The log return is:', ['22.3%', '25.0%', '20.0%'], 0, 'ln(1.25) = 22.3%.'],
      ['After a loss of 50% how much gain is needed to break even?', ['50%', '75%', '100%'], 2, '0.5/(1 − 0.5) = 100%.'],
      ['When are the arithmetic and geometric means equal?', ['If every return is positive', 'If all returns are equal', 'Never'], 1, 'Without variation there is no drag.'],
      ['The nominal return is 8%, inflation 3%. The real return:', ['5.00%', '4.85%', '11.24%'], 1, '1.08/1.03 − 1.'],
      ['Which return is best for judging the skill of a manager?', ['Gross', 'After-tax', 'Real'], 0, 'Fees and taxes do not depend on their choice of investments.'],
      ['Annualizing a one-month return is misleading because:', ['it assumes that the return can be repeated', 'it ignores compounding', 'months differ in length'], 0, 'A good month is seldom repeated twelve times.'],
      ['Average price paid for equal monthly amounts:', ['arithmetic mean of prices', 'geometric mean of prices', 'harmonic mean of prices'], 2, 'More units are bought at low prices.'],
      ['An interest rate is an opportunity cost for:', ['those who spend instead of saving', 'those who borrow only', 'nobody'], 0, 'The return forgone by spending.'],
    ],
    sum: {
      formulas: [['bought, sold, dividend', T`$R = \dfrac{P_1 - P_0 + I}{P_0}$`, 'income belongs to it'], ['average growth over years', T`$\left[\prod(1 + r_t)\right]^{1/T} - 1$`, 'no cash flows in between'], ['same amount every month', T`$\dfrac{n}{\sum 1/X_i}$`, 'average price, not return'], ['continuously compounded', T`$\ln(P_1/P_0)$`, 'only along time'], ['purchasing power', T`$\dfrac{1 + r}{1 + \pi} - 1$`, 'divide, do not subtract'], ['loan and own money', T`$r_P + \frac{D}{E}(r_P - r_D)$`, 'D/E, not D/(D+E)']],
      mistakes: [['Weighting log returns across assets.', 'Portfolio return needs simple returns.'], ['Taking the arithmetic mean for past growth.', 'The geometric mean is needed.'], ['Subtracting inflation when it is high.', 'Divide by 1 + inflation.'], ['Expecting that +40% makes up for −40%.', '66.7% is needed.']],
      terms: [['holding period return', 'total return of one period'], ['volatility drag', 'the gap between the two means'], ['log return', 'logarithm of the price ratio'], ['gross and net return', 'before and after management fees'], ['leverage', 'investing with a loan as well'], ['risk premium', 'extra return for uncertainty']],
      goals: [['Describe, compare and interpret measures of return', '<a href="#ra-hpr">Part 1</a>, <a href="#ra-mean">Part 2</a>, <a href="#ra-log">Part 3</a>, <a href="#ra-real">Part 5</a>, P1–P4'], ['Required return, risk-free rate, risk premiums, inflation', '<a href="#ra-build">Part 4</a>, T3, P5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. For 2026 study the chapter <a href="#/cfa1/rates">Rates and Returns</a>. The chapter follows the published learning outcomes. The official text of the module is not public, so the explanations are our own.',
    },
    defs: { R: ['Holding period return', ''], P0: ['Price at the start', ''], P1: ['Price at the end', ''], I: ['Income', 'Dividend or interest received.'], g: ['Geometric mean', 'The rate of wealth growth.'], a: ['Arithmetic mean', 'Expected value of a single period.'], s: ['Standard deviation', 'How much returns swing around their mean.'], L: ['Leveraged return', 'Return on own money.'], rp: ['Portfolio return', 'Without leverage.'], rd: ['Interest rate of the loan', ''], de: ['Debt to equity', ''], lr: ['Log return', ''], pi: ['Expected inflation', ''], RP: ['Risk premium', ''], h: ['Harmonic mean', ''] },
    symbols: [[/\\bar r_G/, 'g'], [/\\bar r_A/, 'a'], [/\\bar X_H/, 'h'], [/\\tilde r/, 'lr'], [/\\sigma/, 's'], [/r_L/, 'L'], [/r_P/, 'rp'], [/r_D/, 'rd'], [/\\pi\^e/, 'pi'], [/(?<![A-Za-z\\])RP/, 'RP'], ['P_0', 'P0'], ['P_1', 'P1'], [/(?<![A-Za-z\\])I(?![A-Za-z_])/, 'I'], [/\\frac\{D\}\{E\}/, 'de']],
    terms: [['Ex ante', 'Before the event: expected.'], ['Ex post', 'After the event: realized.'], ['Leverage', 'Investing with borrowed money as well.'], ['unbiased estimate', 'Neither too high nor too low on average.'], ['purchasing power', 'How much can be bought for the money.']],
  });
})();
