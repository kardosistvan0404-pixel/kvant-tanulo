/* CFA Level I · Fixed Income · Reading 55: The Term Structure of Interest Rates: Spot, Par, and Forward Curves
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, an, bars, linspace, root: solve } = KT.tools;

  function vizSpot(root) {
    const f = frame(root, 'Each payment with its own rate', 'A 4-year annual bond. The 1-year spot rate is 2%, later ones rise or fall evenly.');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Spot rate rises by', min: -0.005, max: 0.015, step: 0.0025, value: 0.0075, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Market price', min: 85, max: 125, step: 0.5, value: 99, format: n1 }, upd);
    function upd() {
      const S = [0, 1, 2, 3].map(i => 0.02 + i * s.value), C = 100 * c.value, X = S.map((r, i) => (C + (i === 3 ? 100 : 0)) / (1 + r) ** (i + 1)), V = X.reduce((a, b) => a + b, 0), y = solve(q => [1, 2, 3, 4].reduce((a, t) => a + C / (1 + q) ** t, 0) + 100 / (1 + q) ** 4 - V, -0.3, 0.5), g = m.value - V;
      let off = 0; const k = 88 / Math.max(V, m.value);
      f.plot.innerHTML = bars([...X.map((x, i) => { const o = off; off += x * k; return { label: `Year ${i + 1}, at ${p2(S[i])}`, off: o, w: x * k, color: i === 3 ? C4 : C1, text: n2(x) }; }), { label: 'No-arbitrage price', w: V * k, color: C3, text: n2(V) }, { label: 'Market price', w: m.value * k, color: MUTED, text: n2(m.value) }]);
      f.out.innerHTML = `<span>No-arbitrage price: <b>${n2(V)}</b></span><span>YTM from this: <b>${p2(y)}</b></span><span>Profit from arbitrage: <b>${n2(Math.abs(g))}</b></span>`;
      explain(f.calc, [
        ['We discount every payment with the spot rate of its own date:', T`V = \frac{${F(C)}}{${F(1 + S[0], 4)}} + \frac{${F(C)}}{${F(1 + S[1], 4)}^2} + \frac{${F(C)}}{${F(1 + S[2], 4)}^3} + \frac{${F(C + 100)}}{${F(1 + S[3], 4)}^4}`],
        ['Summed up:', T`${X.map(x => F(x)).join(' + ')} = ${F(V)}`],
        ['The single rate that gives the same price is the YTM. It is a weighted average of the spot rates, nearest to the last one, since most of the money comes then.', T`y = ${P(y, 2)}`],
        [Math.abs(g) < 0.005 ? 'The market price is equal: no arbitrage.' : g < 0 ? 'The market sells it more cheaply. Buy the bond, and sell its payments one by one as zero-coupon bonds (stripping): riskless profit.' : 'The market gives more for it. Buy the zero-coupon bonds, assemble the bond from them (reconstitution), and sell it: riskless profit.', T`|${F(m.value)} - ${F(V)}| = ${F(Math.abs(g))}`],
      ]);
    }
    upd();
  }

  function vizThree(root) {
    const f = frame(root, 'Spot, par and forward curve together', 'The shape is set by you. The spot curve starts from the first value and approaches the second.');
    const a = slider(f.ctr, { label: 'Short end', min: 0.01, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Long end', min: 0.01, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Maturity shown', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const S = t => b.value + (a.value - b.value) * Math.exp(-(t - 1) / 4), D = t => (1 + S(t)) ** -t, X = [...Array(10).keys()].map(i => i + 1), par = t => (1 - D(t)) / X.slice(0, t).reduce((s, i) => s + D(i), 0), fw = t => t === 1 ? S(1) : D(t - 1) / D(t) - 1, all = X.flatMap(t => [S(t), par(t), fw(t)]), N = n.value;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0.7, 10.3], label: 'Maturity (years)', format: n0 }, y: { domain: [Math.min(...all) - 0.006, Math.max(...all) + 0.006], label: 'Rate', format: p1 }, legend: [{ label: '1-year forward rate (last year)', color: C4 }, { label: 'Spot rate', color: C1 }, { label: 'Par rate', color: C3 }], series: [{ type: 'vline', value: N, color: MUTED }, { type: 'line', data: X.map(t => [t, fw(t)]), color: C4, width: 3 }, { type: 'line', data: X.map(t => [t, S(t)]), color: C1, width: 3 }, { type: 'line', data: X.map(t => [t, par(t)]), color: C3, width: 3 }] });
      f.out.innerHTML = `<span>Spot: <b>${p2(S(N))}</b></span><span>Par: <b>${p2(par(N))}</b></span><span>Forward: <b>${p2(fw(N))}</b></span>`;
      const ann = X.slice(0, N).reduce((s, i) => s + D(i), 0);
      explain(f.calc, [
        N > 1 ? [`Forward rate for year ${N} (${N - 1}y1y), from two spot rates:`, T`\frac{${F(1 + S(N), 5)}^{${N}}}{${F(1 + S(N - 1), 5)}^{${N - 1}}} - 1 = ${P(fw(N), 2)}`] : ['In the first year all three are the same.', T`${P(S(1), 2)}`],
        ['Par rate: what coupon makes the price exactly 100?', T`\frac{1 - \dfrac{1}{${F(1 + S(N), 5)}^{${N}}}}{${F(ann, 4)}} = ${P(par(N), 2)}`],
        [`Here ${F(ann, 4)} is the sum of the discount factors up to year ${N}.`, null],
        [b.value > a.value + 1e-9 ? 'Upward-sloping: forward > spot > par.' : b.value < a.value - 1e-9 ? 'Inverted: forward < spot < par.' : 'Flat: all three coincide.', null],
        ['The spot rate is an average of the forward rates. If the average is rising, the newest item must be above it.', null],
      ]);
    }
    upd();
  }

  function vizFwd(root) {
    const f = frame(root, 'Two roads to the same place', 'We invest 100. Either for the whole time at the long spot rate, or at the short one, and then at the forward rate.');
    const A = slider(f.ctr, { label: 'Start of the loan (year)', min: 1, max: 4, step: 1, value: 2, format: n0 }, upd);
    const B = slider(f.ctr, { label: 'Its length (years)', min: 1, max: 4, step: 1, value: 2, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Spot rate for the shorter time', min: 0, max: 0.1, step: 0.0025, value: 0.0275, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'Spot rate for the longer time', min: 0, max: 0.1, step: 0.0025, value: 0.0375, format: p2 }, upd);
    function upd() {
      const a = A.value, b = B.value, N = a + b, x = (1 + s.value) ** a, y = (1 + l.value) ** N, fr = (y / x) ** (1 / b) - 1, ap = (N * l.value - a * s.value) / b, X = linspace(0, N, 60);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, N], label: 'Year', format: n0, ticks: [...Array(N + 1).keys()] }, y: { domain: [95, Math.max(110, 100 * y, 100 * x) * 1.04], label: 'Value of 100', format: an }, legend: [{ label: 'Long spot rate', color: C1 }, { label: 'Short spot rate', color: C3 }, { label: 'Then the forward rate', color: C4 }], series: [{ type: 'line', data: X.map(t => [t, 100 * (1 + l.value) ** t]), color: C1, width: 2.5 }, { type: 'line', data: X.filter(t => t <= a + 1e-9).map(t => [t, 100 * (1 + s.value) ** t]).concat([[a, 100 * x]]), color: C3, width: 3 }, { type: 'line', data: linspace(0, b, 30).map(t => [a + t, 100 * x * (1 + fr) ** t]), color: C4, width: 3 }, { type: 'points', data: [[a, 100 * x], [N, 100 * y]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Forward rate ${a}y${b}y: <b>${p2(fr)}</b></span><span>Quick estimate: <b>${p2(ap)}</b></span>`;
      explain(f.calc, [
        [`Direct road, ${N} years:`, T`${F(1 + l.value, 4)}^{${N}} = ${F(y, 5)}`],
        [`First ${a} year${a > 1 ? 's' : ''}:`, T`${F(1 + s.value, 4)}^{${a}} = ${F(x, 5)}`],
        ['The forward rate has to make up for the rest:', T`\left(\frac{${F(y, 5)}}{${F(x, 5)}}\right)^{1/${b}} - 1 = ${P(fr, 3)}`],
        ['Quick estimate by simple averages:', T`\frac{${N}\cdot ${P(l.value, 2)} - ${a}\cdot ${P(s.value, 2)}}{${b}} = ${P(ap, 2)}`],
        [fr < 0 ? 'A negative forward rate: with such spot rates it would be better to keep the money in cash for that time.' : 'If anyone offered a different forward rate, one of the two roads would be better, and arbitrage would close the gap.', null],
      ]);
    }
    upd();
  }

  function vizBoot(root) {
    const f = frame(root, 'Bootstrapping: spot rates from par bonds', 'Three government bonds, each priced at par. We work out the spot rates one by one.');
    const a = slider(f.ctr, { label: '1-year par rate', min: 0.01, max: 0.07, step: 0.001, value: 0.03, format: p1 }, upd);
    const b = slider(f.ctr, { label: '2-year par rate', min: 0.01, max: 0.07, step: 0.001, value: 0.035, format: p1 }, upd);
    const c = slider(f.ctr, { label: '3-year par rate', min: 0.01, max: 0.07, step: 0.001, value: 0.039, format: p1 }, upd);
    function upd() {
      const d1 = 1 / (1 + a.value), d2 = (1 - b.value * d1) / (1 + b.value), d3 = (1 - c.value * (d1 + d2)) / (1 + c.value), s = [a.value, d2 ** -0.5 - 1, d3 ** (-1 / 3) - 1], pr = [a.value, b.value, c.value], all = s.concat(pr);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0.7, 3.3], label: 'Maturity (years)', format: n0, ticks: [1, 2, 3] }, y: { domain: [Math.min(...all) - 0.006, Math.max(...all) + 0.006], label: 'Rate', format: p1 }, legend: [{ label: 'Par rates (observed)', color: C3 }, { label: 'Spot rates (calculated)', color: C1 }], series: [{ type: 'line', data: pr.map((v, i) => [i + 1, v]), color: C3, width: 2.5 }, { type: 'line', data: s.map((v, i) => [i + 1, v]), color: C1, width: 2.5 }, { type: 'points', data: pr.map((v, i) => [i + 1, v]), color: C3, r: 6 }, { type: 'points', data: s.map((v, i) => [i + 1, v]), color: C1, r: 6 }] });
      f.out.innerHTML = s.map((v, i) => `<span>S<sub>${i + 1}</sub>: <b>${p2(v)}</b></span>`).join('');
      explain(f.calc, [
        ['The 1-year bond has one payment, so its yield is the spot rate:', T`S_1 = ${P(s[0], 2)}`],
        ['For the 2-year bond we already know the first rate:', T`100 = \frac{${F(100 * b.value)}}{${F(1 + s[0], 4)}} + \frac{${F(100 + 100 * b.value)}}{(1 + S_2)^2}\ \Rightarrow\ S_2 = ${P(s[1], 3)}`],
        ['For the 3-year bond the first two:', T`100 = \frac{${F(100 * c.value)}}{${F(1 + s[0], 4)}} + \frac{${F(100 * c.value)}}{${F(1 + s[1], 5)}^2} + \frac{${F(100 + 100 * c.value)}}{(1 + S_3)^3}\ \Rightarrow\ S_3 = ${P(s[2], 3)}`],
        ['We always pull ourselves up one step further on what we already know: hence the name (bootstrap).', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/curves',
    kicker: 'CFA Level I · Fixed Income · Reading 55',
    title: 'The Term Structure of Interest Rates: Spot, Par and Forward Curves',
    lead: 'How much is the interest rate? The question makes no sense until we say for how long. Money due in a year, in five and in ten years is worth different amounts, and today’s prices even contain what a loan starting two years from now costs. This chapter shows three curves which tell the same story in three languages.',
    tex: T`(1 + \htmlClass{c-beta}{S_3})^3 = (1 + \htmlClass{c-beta}{S_1})\,(1 + \htmlClass{c-prem}{1y1y})\,(1 + \htmlClass{c-prem}{2y1y})`,
    legend: [['c-beta', 'spot rates: from today'], ['c-prem', 'forward rates: from a later date']],
    story: [
      ['cu-spot', '<circle cx="18" cy="32" r="7" fill="var(--hero-accent)"/><path d="M26 28 C40 14 48 14 58 24 M26 32 C50 10 74 10 86 26 M26 36 C54 60 90 58 106 38" fill="none" stroke="currentColor" stroke-width="3"/>', 'Spot rates', 'From today to a date'],
      ['cu-par', '<path d="M12 40 H108" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/><path d="M20 40 V30 M42 40 V30 M64 40 V30 M86 40 V30 M100 40 V8" stroke="var(--hero-accent)" stroke-width="7"/>', 'Par rates', 'Coupon with a price of 100'],
      ['cu-fwd', '<path d="M12 44 H60" stroke="currentColor" stroke-width="4"/><path d="M60 44 H108" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 36 C40 8 80 8 108 36" fill="none" stroke="currentColor" stroke-width="3"/>', 'Forward rates', 'From a later date'],
      ['cu-shape', '<path d="M12 54 C40 30 70 16 108 8 M12 54 C40 38 70 28 108 22 M12 54 C40 42 70 34 108 30" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="108" cy="8" r="6" fill="var(--hero-accent)"/>', 'The three curves', 'Which one is on top?'],
    ],
    secs: [
      ['cu-theory', 'Theory', 'Theory: every date has its own price', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Spot (zero) rate</b><p>Annual yield of a single payment due in N years. Notation: S<sub>N</sub>.</p></div>
<div><b>Discount factor</b><p>Value today of 1 unit due in N years.</p></div>
<div><b>Par rate (par yield)</b><p>The coupon with which a bond would cost exactly 100.</p></div>
<div><b>Forward rate</b><p>Rate of a loan starting at a later date, agreed on today.</p></div>
<div><b>2y1y</b><p>Starts in 2 years, lasts for 1 year. The first number: when; the second: how long.</p></div>
<div><b>Term structure</b><p>How the yield depends on maturity.</p></div>
<div><b>Normal / inverted curve</b><p>Rising / falling with maturity.</p></div>
<div><b>Strip</b><p>A payment of a government bond, traded separately as a zero-coupon bond.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1982 the investment bank <b>Merrill Lynch</b> bought US government bonds, put them in a safe, and sold their coupons and principals separately, under the name TIGR. They earned from the fact that the parts together were worth more than the whole. In 1985 the Treasury introduced its own STRIPS programme. Since then the spot rate has not only been a calculated number: it can be bought. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a bond is a bundle of zero-coupon bonds</h3>
<p>The YTM discounts each payment at the same rate. But why would money due in one year earn the same as money due in ten? If we take the bundle apart, each piece has its own price and its own rate: the spot rate. The bond has to be worth as much as its pieces, otherwise there would be riskless profit.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There is no arbitrage.</b> The price of the whole equals the sum of the parts. Large banks watch this every second.</p>
<p><b>2. Same credit risk.</b> A curve may contain bonds of a single issuer or a single quality only. Otherwise we would mix maturity with risk.</p>
<p><b>3. We can lend and borrow at the same rate.</b> True for the largest players to a good approximation.</p>
<p><b>4. A forward rate is not a forecast.</b> It is the rate at which one can agree today. Whether it will come true is another matter.</p>
</div>`],
      ['cu-spot', 'Spot rates', 'Spot rates and the no-arbitrage price', T`
<viz spot>
$$V = \frac{C}{1+S_1} + \frac{C}{(1+S_2)^2} + \dots + \frac{C + FV}{(1+S_N)^N}$$
<deal strip>
<div class="box key"><p>The YTM is a weighted average of the spot rates, close to the last one. If the curve is rising, the YTM of a coupon bond is slightly below the spot rate of its maturity; for a zero-coupon bond the two are the same.</p></div>
<h3>Where do spot rates come from?</h3>
<p>From the prices of zero-coupon bonds or strips. If there are none, then from coupon bonds step by step:</p>
<viz boot>`],
      ['cu-par', 'Par rates', 'Par rates', T`
<p>What coupon would a bond need today to be worth exactly par?</p>
$$100 = \frac{PMT}{1+S_1} + \frac{PMT}{(1+S_2)^2} + \dots + \frac{PMT + 100}{(1+S_N)^N}$$
<details class="derive"><summary>Rearranged for the coupon</summary>
<p>Let $D_t = \frac{1}{(1+S_t)^t}$ be the discount factor. Then $100 = PMT\,(D_1 + \dots + D_N) + 100\,D_N$, so</p>
$$PMT = 100\cdot\frac{1 - D_N}{D_1 + D_2 + \dots + D_N}$$</details>
<div class="box"><p><b>Exam tip:</b> with three options try the middle one as the coupon. If the price comes out above 100, the smaller option is right; if below 100, the larger one.</p></div>
<h3>Why do we need the par curve?</h3>
<p>We could plot the YTM of real government bonds, but there are two problems with it. Many are not traded actively, so their yield is distorted. And those that trade far from par are distorted by <b>taxes</b>, since gains are taxed differently from coupons. The par curve belongs to imaginary bonds without either problem.</p>`],
      ['cu-fwd', 'Forward rates', 'Forward rates', T`
<viz fwd>
<deal roads>
<div class="fgrid">
<div class="fcard"><span class="flabel">One year from now, for one year</span>$$\small 1 + 1y1y = \frac{(1+S_2)^2}{1+S_1}$$</div>
<div class="fcard"><span class="flabel">Two years from now, for one year</span>$$\small 1 + 2y1y = \frac{(1+S_3)^3}{(1+S_2)^2}$$</div>
<div class="fcard"><span class="flabel">Two years from now, for two years</span>$$\small (1 + 2y2y)^2 = \frac{(1+S_4)^4}{(1+S_2)^2}$$</div>
</div>
<h3>Back from forward rates to spot rates</h3>
$$S_3 = \big[(1+S_1)(1+1y1y)(1+2y1y)\big]^{1/3} - 1$$
<p>The spot rate is the <b>geometric average</b> of the forward rates. The simple average is almost the same, and is good for checking.</p>
<h3>Bond price with forward rates</h3>
$$V = \frac{C}{1+S_1} + \frac{C}{(1+S_1)(1+1y1y)} + \frac{C+FV}{(1+S_1)(1+1y1y)(1+2y1y)}$$
<p>The denominators are the same as with spot rates, only broken down into factors. With semiannual bonds everything has to be calculated with half-year periods and half-year rates.</p>`],
      ['cu-shape', 'The three curves', 'Comparing the three curves', T`
<viz three>
<table class="t"><tr><th>Shape of the curve</th><th>Order</th></tr>
<tr><td>rising (normal)</td><td>forward &gt; spot &gt; par</td></tr>
<tr><td>flat</td><td>forward = spot = par</td></tr>
<tr><td>falling (inverted)</td><td>forward &lt; spot &lt; par</td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Why is forward outside?</span><p>The spot rate is the average of forward rates. If grades keep improving, the last grade is above the average.</p></div>
<div class="fcard"><span class="flabel">Why is par inside?</span><p>The par rate is an average of the spot rates, weighted by payments. The last has the largest weight, but the earlier, lower ones pull it down a little.</p></div>
</div>
<table class="t"><tr><th>Curve</th><th>What does it contain?</th><th>Other name</th></tr>
<tr><td><b>Spot curve</b></td><td>yields of single payments</td><td>zero curve, strip curve</td></tr>
<tr><td><b>Yield curve of coupon bonds</b></td><td>YTM of traded bonds, interpolated in between</td><td>–</td></tr>
<tr><td><b>Par curve</b></td><td>YTM of imaginary bonds priced at par</td><td>–</td></tr>
<tr><td><b>Forward curve</b></td><td>usually 1-year rates for each future year</td><td>–</td></tr></table>
<p>On the US market all of them are quoted on a semiannual bond basis, so that they can be compared.</p>`],
      ['cu-prac', 'In practice', 'How is it done in practice? Fixing next year’s loan today', T`
<p>A company will need 20 million euros one year from now for one year. The treasurer is afraid that interest rates will rise.</p>
<ol class="steps">
<li><b>What does the market say?</b><span class="who">treasurer</span><p>Government-quality spot rates: 1 year 2.00%, 2 years 2.80%. The forward rate 1y1y = 1.028²/1.02 − 1 = 3.61%.</p></li>
<li><b>Do it yourself</b><span class="who">bank</span><p>Borrow 19.608 million for two years at 2.80%, and deposit it for one year at 2.00%. In a year exactly 20 million is paid out.</p></li>
<li><b>In two years</b><p>19.608 · 1.028² = 20.721 million has to be repaid. For the 20 million received this is 3.61%: the rate is fixed today.</p></li>
<li><b>Simpler: a forward contract</b><span class="who">bank</span><p>The bank offers the same in one contract (forward rate agreement), 3.68%, which already includes its margin.</p></li>
<li><b>Is it a good deal?</b><span class="who">board</span><p>If the 1-year rate is above 3.68% in a year, they will have done well; if below, not. But the 3.61% is not a forecast: it also contains a premium for longer maturity.</p></li>
</ol>`],
    ],
    deals: {
      strip: { type: 'cf', n: 3, ticks: ['0', '1', '2', '3'], rowH: 66, left: 170, right: 60, aria: 'Stripping of a bond', rows: [{ name: 'Bond', sub: '3 years, 5%', flows: [{ t: 1, v: 5, text: '5' }, { t: 2, v: 5, text: '5' }, { t: 3, v: 105, text: '105' }] }, { name: 'Strip 1', sub: 'zero-coupon, S₁', flows: [{ t: 1, v: 5, text: '5', color: 'c1' }] }, { name: 'Strip 2', sub: 'zero-coupon, S₂', flows: [{ t: 2, v: 5, text: '5', color: 'c4' }] }, { name: 'Strip 3', sub: 'zero-coupon, S₃', flows: [{ t: 3, v: 105, text: '105', color: 'c5' }] }], caption: 'The three strips together pay exactly what the bond does. So together they have to cost the same.' },
      roads: { type: 'cf', n: 3, ticks: ['0', '1', '2', '3'], rowH: 66, left: 190, right: 70, aria: 'Notation of forward rates', rows: [{ name: 'S₃', sub: 'from today, 3 years', flows: [{ t: 0, v: -1, text: 'in' }, { t: 3, v: 1, text: 'out' }] }, { name: '1y1y', sub: 'in 1 year, for 1 year', flows: [{ t: 1, v: -1, text: 'in' }, { t: 2, v: 1, text: 'out' }] }, { name: '2y1y', sub: 'in 2 years, for 1 year', flows: [{ t: 2, v: -1, text: 'in' }, { t: 3, v: 1, text: 'out' }] }, { name: '1y2y', sub: 'in 1 year, for 2 years', flows: [{ t: 1, v: -1, text: 'in' }, { t: 3, v: 1, text: 'out' }] }], caption: 'Read the notation: first number = when it starts, second = how long it lasts. The end is the sum of the two.' },
    },
    viz: { spot: vizSpot, boot: vizBoot, fwd: vizFwd, three: vizThree },
    qa: [
      ['What is a spot rate, and why is it better for valuation than the YTM?', 'A spot rate is the annual yield today of a single payment due at a given date, for example the yield of a zero-coupon bond. The YTM discounts every payment of the bond at the same rate, although the market prices different dates differently. Valuation with spot rates gives the no-arbitrage price: if the bond cost something else, it could be taken apart or assembled at a riskless profit. The YTM is a weighted average of the spot rates and differs from bond to bond.', ['single payment', 'different dates', 'no-arbitrage price', 'YTM is an average']],
      ['Define the par rate, and explain why a par curve is constructed.', 'The par rate is the coupon rate at which a bond of a given maturity would be priced at par with the current spot rates. It is constructed because the yields of traded coupon bonds are distorted: some are illiquid, others trade at a premium or discount and are taxed differently. With the par curve these distortions disappear and maturities can be compared. It also shows approximately at what coupon a new bond could be issued.', ['coupon with price 100', 'liquidity', 'taxes', 'new issue coupon']],
      ['What does the notation 3y2y mean, and how do you calculate it?', 'It is the annual rate of a two-year loan that starts three years from now. We compare two roads: five years at the 5-year spot rate, or three years at the 3-year spot rate and then two years at the forward rate. The two must give the same, therefore the forward rate is the ratio of the five-year and three-year growth factors, raised to the power of one half, minus one. As a quick check: five times the 5-year rate minus three times the 3-year rate, divided by two.', ['start and length', 'two equal roads', 'root of the length', 'quick check']],
      ['Why is the forward curve above the spot curve if the latter is rising?', 'Because the spot rate is the geometric average of the one-year forward rates up to that maturity. If the average is growing, then the last item must be larger than the average so far, just as a grade average improves only if the new grade is above it. The par rate is in turn an average of spot rates, with the largest weight on the last, so with a rising curve it is slightly below the spot rate. With a falling curve the order reverses, with a flat one they coincide.', ['geometric average', 'last item above', 'par below spot', 'reversed if inverted']],
      ['Is the forward rate a forecast of the future spot rate?', 'Not necessarily. A forward rate is the rate at which a future loan can be fixed today without arbitrage, by combining a longer and a shorter investment. It would be a forecast only if investors asked nothing extra for longer maturities. In reality they usually do, therefore forward rates tend to be higher on average than the later actual rates. Nevertheless it is useful: it tells us at what future rate two strategies would give the same result, so our own opinion can be compared with it.', ['locked in today', 'no-arbitrage', 'premium for maturity', 'break-even']],
    ],
    probs: [
      ['Price with spot rates', 'Spot rates: 2.0%, 2.8%, 3.4%, 3.8%. How much is a 4-year 4% annual bond worth?', [
        ['Present values', T`$$\frac{4}{1.02} + \frac{4}{1.028^2} + \frac{4}{1.034^3} + \frac{104}{1.038^4}$$`],
        ['One by one', T`$$3.922 + 3.785 + 3.618 + 89.587 = 100.91$$`],
        ['Its YTM', T`$$N = 4,\ PMT = 4,\ FV = 100,\ PV = -100.91\ \Rightarrow\ 3.75\%$$`],
        ['Interpretation', 'Slightly below the 4-year spot rate of 3.8%, as expected with a rising curve.']]],
      ['Par rate', 'With the same spot rates what is the 3-year par rate?', [
        ['Discount factors', T`$$D_1 = 0.98039,\quad D_2 = 0.94627,\quad D_3 = 0.90456$$`],
        ['Formula', T`$$\frac{1 - 0.90456}{0.98039 + 0.94627 + 0.90456} = \frac{0.09544}{2.83122} = 3.37\%$$`],
        ['Check', 'Slightly below S₃ = 3.4%.']]],
      ['Forward rates', 'With the same spot rates calculate the 1y1y, 2y1y and 2y2y forward rates.', [
        ['1y1y', T`$$\frac{1.028^2}{1.02} - 1 = 3.61\%$$`],
        ['2y1y', T`$$\frac{1.034^3}{1.028^2} - 1 = 4.61\%$$`],
        ['2y2y', T`$$\left(\frac{1.038^4}{1.028^2}\right)^{1/2} - 1 = 4.81\%$$`],
        ['Quick check of 2y2y', T`$$\frac{4\cdot 3.8 - 2\cdot 2.8}{2} = 4.8\ ✓$$`]]],
      ['Spot rate from forward rates', T`$S_1 = 2.5\%$, 1y1y = 3.2%, 2y1y = 4.1%. How much is the 3-year spot rate?`, [
        ['Growth over three years', T`$$1.025\cdot 1.032\cdot 1.041 = 1.10117$$`],
        ['Cube root', T`$$1.10117^{1/3} - 1 = 3.26\%$$`],
        ['Check', T`Simple average: $(2.5+3.2+4.1)/3 = 3.27\%$ ✓`]]],
      ['Bond price with forward rates', 'With the data of the previous problem what is a 3-year 4% annual bond worth (par 100)?', [
        ['Denominators', T`$$1.025;\quad 1.025\cdot 1.032 = 1.0578;\quad 1.10117$$`],
        ['Price', T`$$\frac{4}{1.025} + \frac{4}{1.0578} + \frac{104}{1.10117} = 3.902 + 3.781 + 94.445 = 102.13$$`]]],
      ['Bootstrapping', 'Par rates: 1 year 3.0%, 2 years 3.5%. How much is the 2-year spot rate?', [
        ['Equation', T`$$100 = \frac{3.5}{1.03} + \frac{103.5}{(1+S_2)^2}$$`],
        ['Rearranged', T`$$(1+S_2)^2 = \frac{103.5}{100 - 3.398} = 1.07141$$`],
        ['Result', T`$$S_2 = 3.51\%$$`]]],
    ],
    mcq: [
      ['A spot rate is the yield of:', ['a coupon bond held to maturity', 'a single payment due at a given date', 'a loan starting later'], 1, 'It can be observed from zero-coupon bonds.'],
      [T`$S_1 = 3\%$, $S_2 = 4\%$. A 2-year zero-coupon bond with par 100 is worth:`, ['92.46', '93.35', '96.15'], 0, T`$100/1.04^2$.`],
      ['The 4y1y rate is that of a loan which:', ['starts in 1 year, for 4 years', 'starts in 4 years, for 1 year', 'starts today, for 5 years'], 1, 'First number: when, second: how long.'],
      [T`$S_1 = 2\%$, $S_2 = 3\%$. The 1y1y forward rate is closest to:`, ['3.0%', '4.0%', '5.0%'], 1, T`$1.03^2/1.02 - 1 = 4.01\%$.`],
      [T`$S_1 = 5\%$, 1y1y = 7%. $S_2$ is closest to:`, ['6.0%', '6.5%', '7.0%'], 0, 'Average of the two.'],
      ['The no-arbitrage price of a bond is 101.2, its market price 100.5. The arbitrageur:', ['buys the bond and sells the strips', 'sells the bond and buys the strips', 'does nothing'], 0, 'The parts are worth more than the whole.'],
      ['The spot curve is rising. The order from the highest:', ['par, spot, forward', 'forward, spot, par', 'spot, forward, par'], 1, 'The forward is outside, the par inside.'],
      ['With a flat curve the 3-year par rate compared with the 3-year spot rate is:', ['lower', 'the same', 'higher'], 1, 'All payments at the same rate.'],
      ['Which problem of traded coupon bonds does the par curve solve?', ['Credit risk', 'Distortion by taxes and illiquidity', 'Exchange rate risk'], 1, 'Its bonds are imaginary and priced at par.'],
      ['With a trial coupon of 4% the price is 101.3. The par rate is:', ['lower than 4%', '4%', 'higher than 4%'], 0, 'A smaller coupon gives a price of 100.'],
      ['With a rising spot curve the YTM of a 5-year coupon bond is:', [T`slightly below $S_5$`, T`equal to $S_5$`, T`above $S_5$`], 0, 'Early payments earn lower rates.'],
      ['If the forward curve is falling, then:', ['the spot curve falls too, but less steeply', 'the spot curve rises', 'the spot curve is flat'], 0, 'The average follows with a delay.'],
    ],
    sum: {
      formulas: [
        ['price with spot rates', T`$\sum\dfrac{C}{(1+S_t)^t} + \dfrac{FV}{(1+S_N)^N}$`, 'to each payment its own rate'],
        ['par rate', T`$\dfrac{1 - D_N}{D_1 + \dots + D_N}$`, 'or try the options'],
        ['forward rate', T`$\left[\dfrac{(1+S_{a+b})^{a+b}}{(1+S_a)^a}\right]^{1/b} - 1$`, 'notation: ayby'],
        ['spot from forwards', T`$\big[(1+S_1)(1+1y1y)\cdots\big]^{1/N} - 1$`, 'geometric average'],
        ['quick estimate', T`$\dfrac{(a+b)S_{a+b} - a\,S_a}{b}$`, 'only for checking'],
      ],
      mistakes: [['Reading 2y3y as a loan until year 3.', 'Starts in 2 years, lasts 3, ends in year 5.'], ['Forgetting the root for a forward rate of several years.', '1/b power.'], ['Discounting with S₂ in year 2, but not squared.', 'Annual rate, to the second power.'], ['Taking the forward rate for a forecast.', 'It is a rate that can be fixed today.'], ['Mixing issuers of different quality in one curve.', 'One curve, one credit quality.']],
      terms: [['spot rate', 'yield of a single payment'], ['strip', 'a separately traded payment'], ['par rate', 'coupon with price 100'], ['forward rate', 'rate of a later loan fixed today'], ['no-arbitrage price', 'sum of the values of the parts'], ['bootstrapping', 'spot rates from bonds step by step'], ['inverted curve', 'yields fall with maturity']],
      goals: [['Spot rates, spot curve, bond price from them', '<a href="#cu-spot">Part 1</a>, T1, P1'], ['Par and forward rates, and price with forward rates', '<a href="#cu-par">Part 2</a>, <a href="#cu-fwd">Part 3</a>, T2, T3, P2 to P5'], ['Comparison of spot, par and forward curves', '<a href="#cu-shape">Part 4</a>, T4']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { S: ['Spot rate', 'Annual yield from today to the year in the subscript.'], D: ['Discount factor', 'Value today of 1 unit due in the given year.'], f1: ['Forward rate 1y1y', 'Starts in one year, lasts one year.'], f2: ['Forward rate 2y1y', 'Starts in two years, lasts one year.'], f3: ['Forward rate 2y2y', 'Starts in two years, lasts two years.'], V: ['No-arbitrage price', ''], C: ['Coupon of one period', ''], FV: ['Par value', ''], PMT: ['Coupon payment sought', ''], y: ['Yield to maturity', ''] },
    symbols: [[/(?<![A-Za-z\\])S_(?:\{a\+b\}|[1-9Nta])/, 'S'], [/(?<![A-Za-z\\])D_[1-9Nt]/, 'D'], ['1y1y', 'f1'], ['2y1y', 'f2'], ['2y2y', 'f3'], ['PMT', 'PMT'], ['FV', 'FV'], ['V', 'V'], ['C', 'C'], ['y', 'y']],
    terms: [['arbitrage', 'Riskless profit from the price difference of identical things.'], ['reconstitution', 'Assembling a bond from its strips.'], ['geometric average', 'We multiply the growth factors, then take the root.'], ['illiquid', 'Hard to sell quickly at a fair price.'], ['semiannual bond basis', 'Twice the half-year yield.'], ['forward rate agreement', 'A contract fixing the interest rate of a later period.'], ['zero-coupon bonds', 'Bonds with a single payment at maturity.']],
  });
})();
