/* CFA Level II · Fixed Income · The Term Structure and Interest Rate Dynamics
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, root: solve, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n4, pct, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const curve = (l, s, c) => t => l - s * Math.exp(-t / 3) + c * (t / 3) * Math.exp(-t / 3);

  function vizCur(root) {
    const f = frame(root, 'Three curves of the same market', 'Spot rates, one-year forward rates and par yields. Shape the curve, then choose a forward contract.');
    const s = slider(f.ctr, { label: 'Steepness (long minus short)', min: -0.03, max: 0.04, step: 0.0025, value: 0.02, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Curvature', min: -0.03, max: 0.03, step: 0.0025, value: 0, format: p2 }, upd);
    const j = slider(f.ctr, { label: 'The forward starts in (years)', min: 1, max: 8, step: 1, value: 2, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'and lasts for (years)', min: 1, max: 5, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const S = curve(0.045, s.value, c.value), D = t => (1 + S(t)) ** -t, A = [], B = [], G = [];
      let an = 0; for (let t = 1; t <= 10; t++) { an += D(t); A.push([t, S(t)]); B.push([t, (1 - D(t)) / an]); G.push([t, t === 1 ? S(1) : D(t - 1) / D(t) - 1]); }
      const J = j.value, K = k.value, fw = (D(J) / D(J + K)) ** (1 / K) - 1, Y = [...A, ...B, ...G].map(q => q[1]);
      draw(f.plot, { height: 230, x: { domain: [0.7, 10.3], ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Maturity, years', format: n0 }, y: { domain: [Math.min(...Y) - 0.004, Math.max(...Y) + 0.004], label: 'Rate', format: p1 }, legend: [{ label: 'one-year forward', color: C2 }, { label: 'spot', color: C1 }, { label: 'par', color: C4 }], series: [{ type: 'line', data: G, color: C2, width: 3 }, { type: 'line', data: B, color: C4, width: 3 }, { type: 'line', data: A, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>f(${J},${K}) = <b>${p2(fw)}</b></span><span>Forward price of 1: <b>${n4(D(J + K) / D(J))}</b></span><span>${G[9][1] > A[9][1] + 1e-6 ? 'Rising curve: forward above spot, spot above par' : G[9][1] < A[9][1] - 1e-6 ? 'Falling at the long end: forward below spot' : ''}</span>`;
      explain(f.calc, [
        ['The spot rates needed:', T`S_{${J}} = ${P(S(J), 3)},\qquad S_{${J + K}} = ${P(S(J + K), 3)}`],
        ['Investing for the long time at once, or in two steps, has to give the same (forward rate model):', T`(1 + S_{${J + K}})^{${J + K}} = (1 + S_{${J}})^{${J}}\,(1 + f)^{${K}}`],
        ['From this the forward rate:', T`f(${J},${K}) = \left[\frac{${F(1 + S(J + K), 5)}^{${J + K}}}{${F(1 + S(J), 5)}^{${J}}}\right]^{1/${K}} - 1 = ${P(fw, 2)}`],
        ['The same with prices (forward pricing model):', T`F(${J},${K}) = \frac{P(${J + K})}{P(${J})} = \frac{${F(D(J + K), 4)}}{${F(D(J), 4)}} = ${F(D(J + K) / D(J), 4)}`],
      ]);
    }
    upd();
  }

  function vizBoot(root) {
    const f = frame(root, 'Bootstrapping: peeling off year by year', 'Known: par yields (coupon of bonds worth exactly 100). Unknown: the spot rates.');
    const a = [0.03, 0.034, 0.037, 0.041].map((v, i) => slider(f.ctr, { label: `Par yield, ${i + 1} year${i ? 's' : ''}`, min: 0.01, max: 0.07, step: 0.001, value: v, format: p1 }, upd));
    function upd() {
      const y = a.map(s => s.value), D = []; let sum = 0; y.forEach(q => { const d = (1 - q * sum) / (1 + q); D.push(d); sum += d; }); const S = D.map((d, i) => d ** (-1 / (i + 1)) - 1);
      draw(f.plot, { height: 210, x: { domain: [0.7, 4.3], ticks: [1, 2, 3, 4], label: 'Maturity, years', format: n0 }, y: { domain: [Math.min(...y, ...S) - 0.005, Math.max(...y, ...S) + 0.005], label: 'Rate', format: p1 }, legend: [{ label: 'par', color: C4 }, { label: 'spot', color: C1 }], series: [{ type: 'line', data: y.map((q, i) => [i + 1, q]), color: C4, width: 3 }, { type: 'points', data: y.map((q, i) => [i + 1, q]), color: C4, r: 5 }, { type: 'line', data: S.map((q, i) => [i + 1, q]), color: C1, width: 3 }, { type: 'points', data: S.map((q, i) => [i + 1, q]), color: C1, r: 5 }] });
      f.out.innerHTML = S.map((q, i) => `<span>S${i + 1}: <b>${pct(3)(q)}</b></span>`).join('');
      explain(f.calc, [
        ['Year 1: only one payment, spot = par.', T`S_1 = ${P(y[0], 1)}`],
        ['Year 2: the first coupon is discounted with the known S₁.', T`100 = \frac{${F(y[1] * 100, 1)}}{${F(1 + S[0], 4)}} + \frac{${F(100 + y[1] * 100, 1)}}{(1 + S_2)^2}\ \Rightarrow\ S_2 = ${P(S[1], 3)}`],
        ['Year 3:', T`100 = ${F(y[2] * 100, 1)}\cdot(${F(D[0], 4)} + ${F(D[1], 4)}) + \frac{${F(100 + y[2] * 100, 1)}}{(1 + S_3)^3}\ \Rightarrow\ S_3 = ${P(S[2], 3)}`],
        ['Year 4 in the same way:', T`S_4 = ${P(S[3], 3)}`],
      ]);
    }
    upd();
  }

  function vizRoll(root) {
    const f = frame(root, 'Rolling down the curve', 'Zero-coupon bonds, held for one year. What if the curve does not move? And if the forwards come true?');
    const s = slider(f.ctr, { label: 'Steepness of the curve today', min: -0.02, max: 0.04, step: 0.0025, value: 0.025, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Parallel shift in one year', min: -0.02, max: 0.02, step: 0.001, value: 0, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Maturity of the bond bought', min: 1, max: 10, step: 1, value: 7, format: n0 }, upd);
    function upd() {
      const S = curve(0.045, s.value, 0), D = x => (1 + S(x)) ** -x, ret = n => (n === 1 ? 1 : (1 + S(n - 1) + m.value) ** -(n - 1)) / D(n) - 1, R = Array.from({ length: 10 }, (_, i) => [i + 1, ret(i + 1)]), n = t.value, Y = R.map(q => q[1]), be = n > 1 ? (D(n) / D(1)) ** (-1 / (n - 1)) - 1 : S(1);
      draw(f.plot, { height: 220, x: { domain: [0.7, 10.3], ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], label: 'Maturity of the bond bought', format: n0 }, y: { domain: [Math.min(0, ...Y) - 0.01, Math.max(...Y, S(1)) + 0.01], label: 'One-year return', format: p0 }, legend: [{ label: 'with the curve as set', color: C1 }, { label: 'if the forwards come true', color: C4 }], series: [{ type: 'hline', value: S(1), color: C4 }, { type: 'line', data: R, color: C1, width: 3 }, { type: 'points', data: R, color: C1, r: 4 }, { type: 'points', data: [[n, ret(n)]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Return: <b>${p2(ret(n))}</b></span><span>One-year rate: <b>${p2(S(1))}</b></span><span>${n > 1 ? `Break-even: the ${n - 1}-year rate may become ${p2(be)} (now ${p2(S(n - 1))})` : ''}</span>`;
      explain(f.calc, [
        ['Purchase price:', T`\frac{1}{(1 + ${P(S(n), 2)})^{${n}}} = ${F(D(n), 4)}`],
        ['A year later the bond is shorter by one year, so it is priced at the rate of a shorter maturity:', n > 1 ? T`\frac{1}{(1 + ${P(S(n - 1) + m.value, 2)})^{${n - 1}}} = ${F((1 + S(n - 1) + m.value) ** -(n - 1), 4)}` : T`1`],
        ['Return:', T`\frac{${F(D(n) * (1 + ret(n)), 4)}}{${F(D(n), 4)}} - 1 = ${P(ret(n), 2)}`],
        ['If the forward rates come true, every bond gives the same: the one-year rate. The strategy wins only if rates rise by less than the forwards say.', n > 1 ? T`f(1,${n - 1}) = ${P(be, 2)}` : null],
      ]);
    }
    upd();
  }

  function vizZ(root) {
    const f = frame(root, 'Four spreads of one bond', 'Three-year corporate bond, 5% coupon. Spot rates 3.0%, 3.5%, 4.0%; three-year government par yield 3.97%, swap rate 4.20%.');
    const p = slider(f.ctr, { label: 'Price', min: 90, max: 108, step: 0.25, value: 100, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Swap rate', min: 0.0395, max: 0.055, step: 0.0005, value: 0.042, format: p2 }, upd);
    function upd() {
      const S = [0.03, 0.035, 0.04], pv = z => S.reduce((a, s, i) => a + (i === 2 ? 105 : 5) / (1 + s + z) ** (i + 1), 0), z = solve(x => pv(x) - p.value, -0.05, 0.2), y = solve(x => [5, 5, 105].reduce((a, c, i) => a + c / (1 + x) ** (i + 1), 0) - p.value, -0.05, 0.3), sc = v => Math.max(0, Math.min(100, v / 0.06 * 100)), bp = v => `${n0(v * 10000)} bp`;
      f.plot.innerHTML = bars([{ label: 'Swap spread', w: sc(w.value - 0.0397), color: MUTED, text: bp(w.value - 0.0397) }, { label: 'I-spread (above the swap)', w: sc(y - w.value), color: C4, text: bp(y - w.value) }, { label: 'G-spread (above government)', w: sc(y - 0.0397), color: C1, text: bp(y - 0.0397) }, { label: 'Z-spread (above every spot rate)', w: sc(z), color: C2, text: bp(z) }]);
      f.out.innerHTML = `<span>Yield: <b>${p2(y)}</b></span><span>Z-spread: <b>${bp(z)}</b></span><span>Risk-free value: <b>${n2(pv(0))}</b></span>`;
      explain(f.calc, [
        ['Yield to maturity from the price:', T`${F(p.value, 2)} = \frac{5}{1+y} + \frac{5}{(1+y)^2} + \frac{105}{(1+y)^3}\ \Rightarrow\ y = ${P(y, 2)}`],
        ['One number above the government bond, or above the swap:', T`${P(y, 2)} - 3.97\% = ${F((y - 0.0397) * 10000, 0)}\ \text{bp},\qquad ${P(y, 2)} - ${P(w.value, 2)} = ${F((y - w.value) * 10000, 0)}\ \text{bp}`],
        ['The Z-spread is the same number added to every spot rate:', T`${F(p.value, 2)} = \frac{5}{1.03 + Z} + \frac{5}{(1.035 + Z)^2} + \frac{105}{(1.04 + Z)^3}\ \Rightarrow\ Z = ${F(z * 10000, 0)}\ \text{bp}`],
        ['For a bond with an embedded option neither is suitable: there the OAS is needed.', null],
      ]);
    }
    upd();
  }

  function vizKr(root) {
    const f = frame(root, 'Which end of the curve hurts?', 'Three portfolios with the same duration of 7. Set the movement of the curve by level, steepness and curvature.');
    const l = slider(f.ctr, { label: 'Level (bp)', min: -100, max: 100, step: 5, value: 0, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Steepness (short down, long up; bp)', min: -100, max: 100, step: 5, value: 40, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Curvature (both ends up, middle down; bp)', min: -100, max: 100, step: 5, value: 0, format: n0 }, upd);
    const K = [2, 7, 20], Q = [['Bullet (7 years)', [0, 7, 0], C1], ['Barbell (2 and 20 years)', [1.44, 0, 5.56], C2], ['Ladder', [0.7, 2.6, 3.7], C3]];
    function upd() {
      const L = l.value / 1e4, S = s.value / 1e4, U = c.value / 1e4, d = [L - S + U, L - U, L + S + U], R = Q.map(q => -q[1].reduce((a, x, i) => a + x * d[i], 0)), M = Math.max(0.02, ...R.map(Math.abs));
      f.plot.innerHTML = table(['Portfolio', 'Key rate duration 2y', '7y', '20y', 'Total', 'Change in value'], Q.map((q, i) => [q[0], ...q[1].map(n2), '7.00', `<b>${p2(R[i])}</b>`])) + bars(Q.map((q, i) => ({ label: q[0], off: R[i] < 0 ? 50 - Math.abs(R[i]) / M * 50 : 50, w: Math.abs(R[i]) / M * 50, color: q[2], text: p2(R[i]) })));
      f.out.innerHTML = `<span>Change of rates: 2 years <b>${n0(d[0] * 1e4)}</b>, 7 years <b>${n0(d[1] * 1e4)}</b>, 20 years <b>${n0(d[2] * 1e4)}</b> bp</span>`;
      explain(f.calc, [
        ['Movements of the three key rates:', T`\Delta r_2 = ${F(d[0] * 1e4, 0)},\quad \Delta r_7 = ${F(d[1] * 1e4, 0)},\quad \Delta r_{20} = ${F(d[2] * 1e4, 0)}\ \text{bp}`],
        ['Barbell:', T`-1.44\cdot ${FP(d[0] * 1e4, 0)} - 5.56\cdot ${FP(d[2] * 1e4, 0)} = ${F(R[1] * 1e4, 0)}\ \text{bp} = ${P(R[1], 2)}`],
        ['In a parallel shift all three are the same: duration sees only this. When the curve steepens the barbell loses, when it flattens it wins.', null],
      ]);
    }
    upd();
  }

  const O = ['Unbiased expectations', 'Local expectations', 'Liquidity preference', 'Segmented markets', 'Preferred habitat'];
  const vizTh = root => caseLab(root, 'Whose opinion is it?', 'Five explanations for the shape of the curve.', [
    ['“The forward rate is exactly what the market expects as the future spot rate, no more, no less.”', 0, '', 'Investors are risk neutral.'],
    ['“Whoever lends for longer asks for a premium, which grows with maturity. Even with unchanged expectations the curve rises.”', 2, '', 'Forward = expectation + premium.'],
    ['“Pension funds only buy 30-year bonds, banks only short ones. What happens at one end has no effect on the other.”', 3, '', 'Each maturity is a separate market.'],
    ['“I normally buy 10-year bonds, but for an extra 40 basis points I will go to 20 years.”', 4, '', 'Leaves the preferred maturity for enough compensation.'],
    ['“Over a very short period every bond gives the risk-free return, whatever its maturity; over a long one there may be a risk premium.”', 1, '', ''],
    ['“The curve is falling: so the market expects lower rates.” By which theory is this certain?', 0, '', 'With a liquidity premium expectations may be even lower, but the statement follows directly from pure expectations.'],
  ], O);

  KT.chapter({
    id: 'cfa2fi/term', level: 'II',
    kicker: 'CFA Level II · Fixed Income',
    title: 'The Term Structure and Interest Rate Dynamics',
    lead: 'There is not one interest rate, but one for every maturity, and together they draw a curve. From this curve can be read what money will cost in two years’ time by today’s contracts, what risk banks carry, and when a bond gives a return above the interest rate simply by getting older.',
    tex: T`(1 + S_{j+k})^{j+k} = \htmlClass{c-beta}{(1 + S_j)^j}\cdot\htmlClass{c-prem}{(1 + f_{j,k})^k}`,
    legend: [['c-beta', 'until year j at today’s spot rate'], ['c-prem', 'after that at the forward rate']],
    story: [
      ['te-curve', '<path d="M12 50 C36 26 66 20 108 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 50 C36 16 66 10 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Spot and forward', 'Bootstrapping'],
      ['te-roll', '<path d="M12 52 C40 30 70 20 108 16" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="92" cy="10" r="7" fill="var(--hero-accent)"/><path d="M82 16 L58 26 M66 18 L58 26 L68 30" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Rolling down', 'Return from passing time'],
      ['te-spread', '<path d="M12 48 L108 30 M12 34 L108 14" stroke="currentColor" stroke-width="3"/><path d="M60 24 V38" stroke="var(--hero-accent)" stroke-width="5"/>', 'Swap curve, spreads', 'I, Z, TED, OIS'],
      ['te-move', '<path d="M12 40 C40 26 80 24 108 22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 54 C40 34 80 16 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 4"/>', 'Theories and movements', 'Level, steepness, curvature'],
    ],
    secs: [
      ['te-theory', 'Theory', 'Theory: the price of time', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Spot rate (S)</b><p>Yield today on a zero-coupon bond of a given maturity.</p></div>
<div><b>Forward rate (f)</b><p>Interest rate fixed today for a future period.</p></div>
<div><b>Par yield</b><p>Coupon with which a bond is worth exactly 100.</p></div>
<div><b>Discount factor (P)</b><p>Present value of 1 paid in the future.</p></div>
<div><b>Swap rate</b><p>Fixed rate exchanged for a floating one.</p></div>
<div><b>Basis point (bp)</b><p>One hundredth of a percentage point.</p></div>
<div><b>On-the-run</b><p>The most recently issued, most liquid government bond.</p></div>
<div><b>MRR</b><p>Market reference rate: benchmark floating rate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Irving Fisher</b> wrote in 1896 that long rates contain expectations about short ones. <b>John Hicks</b> (1939) added that lenders ask for a premium for tying up money, <b>Culbertson</b> (1957) that they do not even mix with each other, and <b>Modigliani and Sutch</b> (1966) made peace between them. In 1991 <b>Litterman and Scheinkman</b> approached the question from the data, and found that three movements explain almost all changes of the curve: level, steepness and curvature. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two roads, one destination</h3>
<p>I can lend for three years at once, or for two years, fixing already today the rate of the third. If the two gave different results, everyone would borrow on the cheaper road and lend on the dearer one. So the forward rate is not a forecast, but a consequence of spot rates. Whether it will also come true is another question, and active bond managers live off this difference.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. No arbitrage.</b> This makes forward rates calculable from spot rates.</p>
<p><b>2. No default</b> in the benchmark curve. For the swap curve bank risk is included.</p>
<p><b>3. Bonds of all maturities trade.</b> In reality there are gaps, which have to be interpolated.</p>
<p><b>4. Curve unchanged</b> (rolling down). This is a bet, not a law.</p>
</div>`],
      ['te-curve', 'Spot and forward', 'Spot, forward and par curves', T`
<viz cur>
<div class="fgrid">
<div class="fcard"><span class="flabel">Forward pricing model</span>$$\footnotesize P_{j+k} = P_j\,F_{j,k}$$</div>
<div class="fcard"><span class="flabel">Forward rate model</span>$$\scriptsize (1{+}S_{j+k})^{j+k} = (1{+}S_j)^j(1{+}f_{j,k})^k$$</div>
<div class="fcard"><span class="flabel">Order</span><p>Rising: forward &gt; spot &gt; par.<br>Falling: the reverse.</p></div>
</div>
<viz boot>
<div class="box key"><b>Yield to maturity is not the expected return.</b> It is only if there is no default, we hold to maturity, reinvest coupons at the same rate, and there is no option in the bond. Therefore, with a sloping curve, the YTM is a weighted average of spot rates.</div>`],
      ['te-roll', 'Rolling down', 'If the forwards come true, and if they do not', T`
<viz roll>
<table class="t"><tr><th>What do I think?</th><th>What do I do?</th></tr>
<tr><td>future spot rate will be lower than the forward</td><td>the bond is undervalued: I buy it</td></tr>
<tr><td>higher than the forward</td><td>overvalued: I sell, or shorten</td></tr>
<tr><td>exactly the same</td><td>indifferent: every maturity gives the same</td></tr></table>`],
      ['te-spread', 'Swap curve, spreads', 'The swap curve and the measures of spread', T`
<div class="fcard"><span class="flabel">Swap rate</span>$$SFR_T\sum_{t=1}^{T}P_t + P_T = 1 \quad\Rightarrow\quad SFR_T = \frac{1 - P_T}{\sum P_t}$$<p>The fixed side is worth 1: this is a par yield on the swap curve.</p></div>
<p><b>Why do many use the swap curve as a benchmark?</b> It reflects the credit risk of banks, is not regulated by a state, has quotes for many maturities, and is comparable between countries. Wholesale banks prefer swaps, retail banks government bonds.</p>
<viz z>
<table class="t"><tr><th>Measure</th><th>Definition</th><th>What does it show?</th></tr>
<tr><td>Swap spread</td><td>swap rate − on-the-run government yield</td><td>credit and liquidity risk</td></tr>
<tr><td>I-spread</td><td>yield − swap rate (interpolated)</td><td>credit and liquidity of the bond</td></tr>
<tr><td>Z-spread</td><td>added to every spot rate</td><td>the same, more precisely; not for options</td></tr>
<tr><td>TED spread</td><td>MRR − T-bill</td><td>default risk of banks</td></tr>
<tr><td>MRR–OIS</td><td>MRR − overnight indexed swap</td><td>health of the banking system</td></tr></table>`],
      ['te-move', 'Theories and movements', 'Theories, movements and volatility', T`
<viz th>
<viz kr>
<div class="fgrid">
<div class="fcard"><span class="flabel">Three factors</span>$$\scriptsize \frac{\Delta P}{P} = -D_L\Delta x_L - D_S\Delta x_S - D_C\Delta x_C$$</div>
<div class="fcard"><span class="flabel">Volatility of yields</span>$$\footnotesize \sigma_{\text{year}} = \sigma_{\text{month}}\sqrt{12}$$<p>Of the changes of ln y.</p></div>
</div>
<p><b>Term structure of volatility:</b> usually short rates fluctuate more (monetary policy), long ones less (real growth, inflation).</p>
<table class="t"><tr><th>What moves the curve?</th><th>Effect</th></tr>
<tr><td>Growth and inflation</td><td>rise: higher rates</td></tr>
<tr><td>Monetary policy</td><td>loosening: lower short rates, steeper (bullish steepening); tightening: flatter (bearish flattening)</td></tr>
<tr><td>Fiscal policy, supply</td><td>more long issues: long rates rise</td></tr>
<tr><td>Demand</td><td>pension funds, foreign reserves: long rates fall</td></tr>
<tr><td>Flight to quality</td><td>all rates fall, long ones more: bullish flattening</td></tr></table>
<p><b>Active steps:</b> falling rates expected: extend duration; rising ones: shorten; bullish flattening: from bullet to barbell; steepening: from barbell to bullet.</p>`],
      ['te-prac', 'In practice', 'How is it done in practice? One year of a bond manager', T`
<ol class="steps">
<li><b>Curve</b><span class="who">portfolio manager</span><p>1 year 2.6%, 5 years 3.6%, 6 years 3.75%.</p></li>
<li><b>What do the forwards say?</b><p>The five-year rate in one year: 1.0375⁶/1.026 → 3.98%. The market is preparing for a rise of 38 basis points.</p></li>
<li><b>Own view</b><p>Inflation is falling, the central bank will wait. An increase of at most 10 points.</p></li>
<li><b>Purchase</b><p>Six-year bond. If the curve stays: 4.5% instead of 2.6%.</p></li>
<li><b>Safety limit</b><p>Break-even 38 points. A rise of 100 would mean a loss of 0.4% for the year.</p></li>
<li><b>Risk</b><span class="who">risk manager</span><p>Key rate durations: too much at the five-year point. Part goes to a barbell.</p></li>
<li><b>Year end</b><p>+12 points. Return 3.9%. The difference against cash: 1.3%.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { cur: vizCur, boot: vizBoot, roll: vizRoll, z: vizZ, th: vizTh, kr: vizKr },
    qa: [
      ['Explain the relationship between spot, forward and par rates.', 'The long-term spot rate is the geometric average of the shorter one and the forward rates. If the curve rises, forward rates are above spot rates, and these are above par yields; if it falls, the reverse; if flat, all are equal. Spot rates can be obtained from par yields by bootstrapping, one after the other.', ['geometric average', 'order', 'bootstrapping']],
      ['What is the logic of riding (rolling down) the yield curve?', 'With a rising curve the investor buys a bond with a longer maturity than the horizon. As time passes the bond is valued at the lower rate of a shorter maturity, so its price increases. It outperforms if the curve stays unchanged, or future spot rates are lower than today’s forwards. If the forwards come true, there is no extra return.', ['rising, unchanged curve', 'lower yield as it ages', 'forwards']],
      ['Why is the swap curve used as a benchmark, and what is the swap spread?', 'Because it reflects the credit risk of banks, there is no state regulation, it has quotes for many maturities, and it is comparable internationally. The swap spread is the swap rate minus the yield of the on-the-run government bond of the same maturity: it measures compensation for credit and liquidity risk.', ['bank risk', 'many maturities', 'spread']],
      ['Compare the theories of the term structure.', 'Unbiased expectations: forward equals expected spot rate, investors are risk neutral. Local expectations: this holds only for short periods. Liquidity preference: forwards contain a premium that grows with maturity, so they are upward-biased. Segmented markets: supply and demand of each maturity decide separately. Preferred habitat: investors leave their maturity for sufficient compensation.', ['expectations', 'liquidity premium', 'segments, habitat']],
      ['How can a bond’s exposure to movements of the curve be measured?', 'Effective duration for small parallel shifts; key rate durations for the change of one point, whose sum is effective duration; and sensitivities to level, steepness and curvature, which together explain almost the whole movement. A barbell and a bullet with the same duration react differently to a non-parallel change.', ['effective', 'key rate', 'three factors']],
    ],
    probs: [
      ['Forward rate and price', T`$S_2 = 3.2\%$, $S_5 = 4.1\%$. $f(2,3)$? Forward price?`, [
        ['Ratio', T`$$\frac{1.041^5}{1.032^2} = \frac{1.2225}{1.0650} = 1.1479$$`],
        ['Rate', T`$$1.1479^{1/3} - 1 = 4.7\%$$`],
        ['Price', T`$$\frac{1}{1.1479} = 0.8712$$`]]],
      ['Bootstrapping', 'Par yields: 1 year 2%, 2 years 3%, 3 years 3.5%. Spot rates?', [
        ['Two years', T`$$100 = \frac{3}{1.02} + \frac{103}{(1+S_2)^2} \Rightarrow S_2 = 3.015\%$$`],
        ['Three years', T`$$100 = \frac{3.5}{1.02} + \frac{3.5}{1.03015^2} + \frac{103.5}{(1+S_3)^3} \Rightarrow S_3 = 3.530\%$$`]]],
      ['Rolling down', T`$S_1 = 3\%$, $S_4 = 4\%$, $S_5 = 4.3\%$. One-year return of a five-year zero if the curve is unchanged? Break-even four-year rate?`, [
        ['Prices', T`$$1.043^{-5} = 0.8102;\qquad 1.04^{-4} = 0.8548$$`],
        ['Return', T`$$0.8548/0.8102 - 1 = 5.5\%$$`],
        ['Break-even', T`$$\left(\frac{1.043^5}{1.03}\right)^{1/4} - 1 = 4.63\%$$`]]],
      ['Swap rate', 'Discount factors: 0.970; 0.935; 0.895. Three-year swap rate? Swap spread, if the government bond yields 3.45%?', [
        ['Swap rate', T`$$\frac{1 - 0.895}{2.800} = 3.75\%$$`],
        ['Spread', T`$$3.75 - 3.45 = 30\ \text{bp}$$`]]],
      ['Key rate durations', 'Portfolio: 2 years 0.8; 5 years 2.4; 10 years 3.1. Rates change by −20, +5 and +30 basis points.', [
        ['Change', T`$$-(0.8\cdot(-0.20) + 2.4\cdot 0.05 + 3.1\cdot 0.30) = -(-0.16 + 0.12 + 0.93)$$`],
        ['Result', T`$$-0.89\%$$`],
        ['By parallel duration', 'Effective duration 6.3 with an average of 5 points would only show −0.3%: the steepening is missing.']]],
    ],
    vignette: '<p><b>Case.</b> Hana Petrov manages government bonds. Spot rates: 1 year 2.00%, 2 years 2.60%, 3 years 3.00%, 4 years 3.25%. The three-year swap rate is 3.30%, the on-the-run three-year government bond yields 2.96%. Hana believes that the curve will not change in the coming year. Her colleague Bram thinks that forward rates contain a premium that increases with maturity. The third member of the team expects monetary tightening. The portfolio’s key rate durations are 1.0 at 2 years, 1.5 at 5 years and 3.0 at 10 years.</p>',
    mcq: [
      ['One-year forward rate starting in one year:', ['3.20%', '2.30%', '2.60%'], 0, '1.026²/1.02 − 1.'],
      ['One-year forward rate starting in three years, f(3,1):', ['4.00%', '3.25%', '3.63%'], 0, '1.0325⁴/1.03³ − 1.'],
      ['One-year return of a four-year zero-coupon bond by Hana’s view:', ['4.00%', '3.25%', '2.00%'], 0, 'Same number: 1.0325⁴/1.03³ − 1.'],
      ['If the forwards come true, the one-year return of the same bond:', ['2.00%', '3.25%', '4.00%'], 0, 'If forward rates come true, bonds of every maturity earn today’s one-year spot rate over the next year.'],
      ['Three-year swap spread:', ['34 bp', '30 bp', '4 bp'], 0, '3.30% − 2.96% = 0.34%.'],
      ['Bram’s view corresponds to the theory of:', ['unbiased expectations', 'liquidity preference', 'segmented markets'], 1, 'According to this theory, investors demand compensation for the greater price risk of long bonds, and it increases with maturity.'],
      ['By Bram, forward rates as forecasts of future spot rates are:', ['too high', 'too low', 'unbiased'], 0, 'The premium is contained in the forward rate in addition to the expected rate, so the forward overstates the expectation.'],
      ['Monetary tightening usually makes the curve:', ['steeper', 'flatter', 'unchanged'], 1, 'The central bank raises short rates directly. Long rates move less, since investors expect lower inflation later.'],
      ['If the 10-year rate rises by 25 bp and the others are unchanged, the portfolio changes by:', ['−0.75%', '−1.38%', '−0.25%'], 0, '3.0·0.25.'],
      ['Three-year par yield compared with the three-year spot rate here:', ['lower', 'higher', 'equal'], 0, 'Rising curve.'],
      ['Expecting a bullish flattening one should move from:', ['bullet to barbell', 'barbell to bullet', 'long to short'], 0, 'If long rates fall more than short ones, long bonds gain most. A barbell contains more of them than a bullet with the same duration.'],
      ['For a callable bond the spread to be used is:', ['Z-spread', 'OAS', 'TED spread'], 1, 'The option-adjusted spread removes the value of the call. The Z-spread would count it as if it were a reward for credit risk.'],
    ],
    sum: {
      formulas: [['forward rate', T`$\left[\dfrac{(1+S_{j+k})^{j+k}}{(1+S_j)^j}\right]^{1/k} - 1$`, ''], ['forward price', T`$F_{j,k} = P_{j+k}/P_j$`, ''], ['swap rate', T`$\dfrac{1 - P_T}{\sum P_t}$`, 'par yield'], ['swap spread', 'swap rate − on-the-run yield', ''], ['Z-spread', 'added to every spot rate', 'no options'], ['key rates', T`$\Delta P/P = -\sum KRD_i\,\Delta r_i$`, 'sum of KRD = effective duration']],
      mistakes: [['A forward rate is a forecast.', 'A no-arbitrage rate.'], ['Rising curve: long bonds always earn more.', 'Only if rates rise less than the forwards.'], ['Z-spread for a callable bond.', 'OAS.'], ['Same duration = same risk.', 'Only in a parallel shift.']],
      terms: [['bootstrapping', 'spot rates one by one from par yields'], ['rolling down', 'return from ageing of a bond'], ['TED spread', 'MRR − T-bill'], ['OIS', 'overnight indexed swap'], ['barbell, bullet', 'two ends, one middle maturity'], ['bond risk premium', 'extra return of long government bonds']],
      goals: [['Spot, forward, par; bootstrapping', '<a href="#te-curve">Part 1</a>, T1, P1–P2'], ['Forwards and active management, rolling down', '<a href="#te-roll">Part 2</a>, T2, P3'], ['Swap curve, spreads', '<a href="#te-spread">Part 3</a>, T3, P4'], ['Theories, factors, volatility, drivers', '<a href="#te-move">Part 4</a>, T4–T5, P5']],
      note: 'The same in 2026 and in 2027. Next: <a href="#/cfa2fi/trees">The Arbitrage-Free Valuation Framework</a>.',
    },
    defs: { S: ['Spot rate', 'Index: maturity in years.'], f: ['Forward rate', 'Starts in j years, lasts k years.'], P: ['Discount factor', 'Price today of 1 paid at that time.'], F: ['Forward price', ''], R: ['Swap fixed rate', ''], Z: ['Zero-volatility spread', ''], s: ['Volatility', 'Standard deviation of yield changes.'], D: ['Duration to a factor', 'L: level, S: steepness, C: curvature.'], x: ['Change of the factor', ''], K: ['Key rate duration', ''] },
    symbols: [['S_{j+k}', 'S'], ['S_j', 'S'], ['S_1', 'S'], ['S_2', 'S'], ['S_3', 'S'], ['S_4', 'S'], ['S_5', 'S'], ['f_{j,k}', 'f'], ['P_{j+k}', 'P'], ['P_j', 'P'], ['P_t', 'P'], ['P_T', 'P'], ['F_{j,k}', 'F'], ['SFR_T', 'R'], ['Z', 'Z'], [T`\sigma_{\text{year}}`, 's'], [T`\sigma_{\text{month}}`, 's'], ['D_L', 'D'], ['D_S', 'D'], ['D_C', 'D'], [T`\Delta x_L`, 'x'], [T`\Delta x_S`, 'x'], [T`\Delta x_C`, 'x'], ['KRD_i', 'K']],
    terms: [['zero-coupon bond', 'Bond with a single payment at maturity.'], ['yield to maturity', 'Return of a bond held to maturity.'], ['Overnight indexed swap', 'Swap linked to overnight rates, with minimal credit risk.'], ['effective duration', 'Sensitivity to a parallel shift of the curve.'], ['OAS', 'Spread without the value of the option.'], ['T-bill', 'Short-term government security.'], ['geometric average', 'n-th root of the product.']],
  });
})();
