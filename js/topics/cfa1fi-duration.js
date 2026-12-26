/* CFA Level I · Fixed Income · Readings 56–58: Interest Rate Risk and Return, Duration, Convexity and Portfolio Properties
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, big, bigTex, sp, C1, C2, C3, C4, C5, MUTED, an, ap, bars, linspace } = KT.tools;
  const pv = (c, y, n, fv = 100) => { let s = fv / (1 + y) ** n; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s; };
  // full price, Macaulay and modified duration, convexity (annual figures)
  function risk(c, y, n, m = 1) {
    const r = y / m, N = n * m; let V = 0, a = 0, k = 0; const w = [];
    for (let t = 1; t <= N; t++) { const x = (100 * c / m + (t === N ? 100 : 0)) / (1 + r) ** t; V += x; a += t * x; k += t * (t + 1) * x; w.push(x); }
    return { V, mac: a / V / m, mod: a / V / m / (1 + r), con: k / V / (1 + r) ** 2 / m / m, w: w.map(x => x / V) };
  }

  function vizHor(root) {
    const f = frame(root, 'Price risk against reinvestment risk', 'We buy a 6-year 5% annual bond at a yield of 6% (95.08). The next day yields change, and stay there. What annual return do we get, if we sell after the time set?');
    const h = slider(f.ctr, { label: 'Investment horizon (years)', min: 1, max: 6, step: 1, value: 2, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Change of yield', min: -0.03, max: 0.03, step: 0.005, value: 0.01, format: sp(p1) }, upd);
    function upd() {
      const V0 = pv(5, 0.06, 6), one = (r, H) => { const S = H < 6 ? pv(5, r, 6 - H) : 100, A = Math.abs(r) < 1e-9 ? 5 * H : 5 * ((1 + r) ** H - 1) / r; return [S, A, ((S + A) / V0) ** (1 / H) - 1]; }, r = 0.06 + d.value, [S, A, y] = one(r, h.value), H = [1, 2, 3, 4, 5, 6], li = x => H.map(q => [q, one(0.06 + x, q)[2]]), all = [...li(d.value), ...li(-d.value)].map(q => q[1]);
      const lo = Math.min(...all, 0.055) - 0.005, hi = Math.max(...all, 0.065) + 0.005;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0.8, 6.2], label: 'When do we sell? (year)', format: n0, ticks: H }, y: { domain: [lo, hi], label: 'Annual return achieved', format: p0 }, legend: [{ label: 'With the change set', color: C1 }, { label: 'With the opposite change', color: C5 }, { label: 'Yield at purchase', color: MUTED }], series: [{ type: 'hline', value: 0.06, color: MUTED }, { type: 'vline', value: 5.31, color: C3 }, { type: 'line', data: li(-d.value), color: C5, width: 2, dash: '5 4' }, { type: 'line', data: li(d.value), color: C1, width: 3 }, { type: 'points', data: [[h.value, y]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Horizon yield: <b>${p2(y)}</b></span><span>Duration gap: <b>${n2(5.31 - h.value)} years</b></span>`;
      explain(f.calc, [
        [h.value < 6 ? 'Sale price at the new yield:' : 'At maturity par value is paid:', T`${F(S)}`],
        ['Coupons with interest at the new yield:', T`${h.value === 1 ? '5' : T`5\cdot\frac{${F(1 + r, 3)}^{${h.value}} - 1}{${F(r, 3)}}`} = ${F(A)}`],
        ['Horizon yield:', T`\left(\frac{${F(S)} + ${F(A)}}{${F(V0)}}\right)^{1/${h.value}} - 1 = ${P(y, 2)}`],
        [h.value < 5 ? 'Short horizon: price risk dominates. A rise in yields is bad, a fall is good.' : h.value === 5 ? 'Around the Macaulay duration (green line, 5.31 years) the two effects almost cancel out: the return stays near 6%.' : 'Held to maturity: there is no price risk, only reinvestment risk. A rise in yields is good.', null],
      ]);
    }
    upd();
  }

  function vizMac(root) {
    const f = frame(root, 'Macaulay duration: the balance point', 'Each column is the present value of a payment. Where would the seesaw balance?');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.12, step: 0.01, value: 0.05, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'YTM', min: 0.01, max: 0.15, step: 0.01, value: 0.04, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 12, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const R = risk(c.value, y.value, n.value), N = n.value, first = R.w.slice(0, 4);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, N + 0.7], label: 'Year', format: n0 }, y: { domain: [0, 1.05], label: 'Weight', format: p0 }, series: [...R.w.map((w, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, w], width: Math.min(34, 400 / N), color: C1 })), { type: 'vline', value: R.mac, color: C4 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(R.V)}</b></span><span>Macaulay duration: <b>${n2(R.mac)} years</b></span><span>Modified: <b>${n2(R.mod)}</b></span>`;
      explain(f.calc, [
        ['Weight = present value / price. For example for the first year:', T`w_1 = \frac{${F(100 * c.value + (N === 1 ? 100 : 0))}/${F(1 + y.value)}}{${F(R.V)}} = ${F(R.w[0], 4)}`],
        ['Weighted average of the times:', T`${first.map((w, i) => `${i + 1}\\cdot ${F(w, 4)}`).join(' + ')}${N > 4 ? ' + \\dots' : ''} = ${F(R.mac, 3)}`],
        ['Modified duration:', T`\frac{${F(R.mac, 3)}}{${F(1 + y.value)}} = ${F(R.mod, 3)}`],
        [c.value === 0 ? 'A zero-coupon bond has one payment only, so its Macaulay duration is exactly its maturity.' : 'The coupons pull the balance point to the left. The higher the coupon or the yield, the more.', null],
      ]);
    }
    upd();
  }

  function vizTan(root) {
    const f = frame(root, 'Straight line, parabola, reality', 'Three estimates of the new price, if the yield changes.');
    const n = slider(f.ctr, { label: 'Maturity (years)', min: 2, max: 30, step: 1, value: 20, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.1, step: 0.01, value: 0.04, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Change of yield', min: -0.03, max: 0.03, step: 0.0025, value: -0.015, format: sp(p2) }, upd);
    function upd() {
      const y0 = 0.05, R = risk(c.value, y0, n.value), v = x => pv(100 * c.value, y0 + x, n.value), L = x => R.V * (1 - R.mod * x), Q = x => R.V * (1 - R.mod * x + R.con * x * x / 2), X = linspace(-0.035, 0.035, 80), D = d.value, de = -R.mod * D, ce = R.con * D * D / 2, act = v(D) / R.V - 1;
      const hi = v(-0.035) * 1.03, lo = Math.max(0, L(0.035) * 0.97);
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0.015, 0.085], label: 'Yield to maturity', format: p0 }, y: { domain: [lo, hi], label: 'Price', format: an }, legend: [{ label: 'True price', color: C1 }, { label: 'Duration only', color: C2 }, { label: 'Duration + convexity', color: C3 }], series: [{ type: 'line', data: X.map(x => [y0 + x, L(x)]), color: C2, width: 2, dash: '6 4' }, { type: 'line', data: X.map(x => [y0 + x, Q(x)]), color: C3, width: 2.5, dash: '2 4' }, { type: 'line', data: X.map(x => [y0 + x, v(x)]), color: C1, width: 3 }, { type: 'vline', value: y0 + D, color: C4 }, { type: 'points', data: [[y0, R.V]], color: MUTED, r: 6 }] });
      f.out.innerHTML = `<span>True change: <b>${p2(act)}</b></span><span>Duration only: <b>${p2(de)}</b></span><span>With convexity: <b>${p2(de + ce)}</b></span>`;
      explain(f.calc, [
        ['Data at a yield of 5%:', T`V = ${F(R.V)},\quad \text{ModDur} = ${F(R.mod)},\quad \text{Con} = ${F(R.con)}`],
        ['Duration effect:', T`-${F(R.mod)}\cdot ${FP(D, 4)} = ${P(de, 2)}`],
        ['Convexity effect, always positive for an option-free bond:', T`\tfrac12\cdot ${F(R.con)}\cdot ${FP(D, 4)}^2 = ${P(ce, 2)}`],
        ['Estimate and truth:', T`${P(de + ce, 2)}\quad\text{and}\quad ${P(act, 2)}`],
        [Math.abs(act - de) < 0.001 ? 'With such a small change duration alone is accurate enough.' : 'Duration alone always underestimates the price: a fall looks larger, a rise smaller than in reality.', null],
      ]);
    }
    upd();
  }

  function vizProp(root) {
    const f = frame(root, 'What does duration depend on?', 'Modified duration by maturity. Compare your own bond with a 5% bond at a yield of 5%.');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.12, step: 0.01, value: 0.02, format: p0 }, upd);
    const y = slider(f.ctr, { label: 'YTM', min: 0.01, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 60, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const X = linspace(1, 60, 59), g = (a, b) => X.map(t => [t, risk(a, b, Math.round(t)).mod]), R = risk(c.value, y.value, n.value), hi = Math.min(60, Math.max(25, ...g(c.value, y.value).map(q => q[1])) * 1.08);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 60], label: 'Maturity (years)', format: n0 }, y: { domain: [0, hi], label: 'Modified duration', format: an }, legend: [{ label: 'Your bond', color: C1 }, { label: '5% coupon, 5% yield', color: MUTED }, { label: 'Limit: perpetual bond', color: C5 }], series: [{ type: 'hline', value: 1 / y.value, color: C5 }, { type: 'line', data: g(0.05, 0.05), color: MUTED, width: 2.5 }, { type: 'line', data: g(c.value, y.value), color: C1, width: 3 }, { type: 'points', data: [[n.value, R.mod]], color: C4, r: 8 }].filter(s => s.type !== 'hline' || s.value < hi) });
      f.out.innerHTML = `<span>Macaulay: <b>${n2(R.mac)}</b></span><span>Modified: <b>${n2(R.mod)}</b></span><span>Convexity: <b>${n1(R.con)}</b></span>`;
      explain(f.calc, [
        ['With a yield higher by 1 point the price of your bond changes by about this much:', T`-${F(R.mod)}\cdot 1\% = -${P(R.mod / 100, 2)}`],
        ['Macaulay duration of a perpetual bond, towards which every coupon bond tends:', T`\frac{1 + ${F(y.value)}}{${F(y.value)}} = ${F((1 + y.value) / y.value)}`],
        [c.value < y.value && c.value > 0 ? 'Discount bond: with a very long maturity duration first exceeds the limit, then falls back towards it. This is the exception to the maturity rule.' : c.value === 0 ? 'Zero-coupon bond: a straight line, since Macaulay duration = maturity.' : 'Duration grows with maturity, but more and more slowly.', null],
      ]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'Duration of a portfolio', 'Three bonds: modified durations 1.9, 4.6 and 8.7, convexities 5, 26 and 92.');
    const a = slider(f.ctr, { label: 'Short bond', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Medium bond', min: 0, max: 100, step: 5, value: 50, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Long bond', min: 5, max: 100, step: 5, value: 20, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Yield change of all', min: -0.02, max: 0.02, step: 0.0025, value: 0.01, format: sp(p2) }, upd);
    const t = slider(f.ctr, { label: 'Extra for the long one', min: -0.01, max: 0.01, step: 0.0025, value: 0, format: sp(p2) }, upd);
    function upd() {
      const W = [a.value, b.value, c.value], S = W[0] + W[1] + W[2], w = W.map(x => x / S), D = [1.9, 4.6, 8.7], K = [5, 26, 92], pd = w.reduce((q, x, i) => q + x * D[i], 0), pk = w.reduce((q, x, i) => q + x * K[i], 0), dy = [s.value, s.value, s.value + t.value], each = w.map((x, i) => x * (-D[i] * dy[i] + K[i] * dy[i] ** 2 / 2)), real = each.reduce((q, x) => q + x, 0), est = -pd * s.value + pk * s.value ** 2 / 2;
      const m = 42 / Math.max(0.01, Math.abs(real), Math.abs(est), ...each.map(Math.abs)), bar = (l, v, col) => ({ label: l, off: v < 0 ? 45 + v * m : 45, w: Math.abs(v) * m, color: col, text: p2(v) });
      f.plot.innerHTML = bars([bar('Short', each[0], C1), bar('Medium', each[1], C1), bar('Long', each[2], C1), bar('Portfolio', real, C4), bar('Estimate from portfolio duration', est, MUTED)]);
      f.out.innerHTML = `<span>Portfolio duration: <b>${n2(pd)}</b></span><span>Convexity: <b>${n1(pk)}</b></span>`;
      explain(f.calc, [
        ['Weights by market value:', T`${w.map(x => F(x, 3)).join(';\\ ')}`],
        ['Weighted average:', T`${w.map((x, i) => `${F(x, 3)}\\cdot ${D[i]}`).join(' + ')} = ${F(pd)}`],
        ['Estimated change with a parallel shift:', T`-${F(pd)}\cdot ${FP(s.value, 4)} + \tfrac12\cdot ${F(pk, 1)}\cdot ${FP(s.value, 4)}^2 = ${P(est, 2)}`],
        [t.value === 0 ? 'Every yield changed by the same amount, so the estimate is accurate.' : 'The long yield changed by a different amount, therefore the portfolio duration misleads us. It is reliable only for parallel shifts.', t.value === 0 ? null : T`\text{actual: } ${P(real, 2)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/duration',
    kicker: 'CFA Level I · Fixed Income · Readings 56–58',
    title: 'Interest Rate Risk, Duration and Convexity',
    lead: 'Tomorrow yields rise by one percentage point. How much will I lose? This is the most frequent question on the bond market, and it can be answered with one number: duration. A second number, convexity, corrects the error of the first. Along the way we also learn something surprising: there is an investor who is not hurt by any change.',
    tex: T`\frac{\Delta V}{V} \approx \htmlClass{c-beta}{-\text{ModDur}\cdot\Delta y} + \htmlClass{c-prem}{\tfrac12\,\text{Con}\cdot(\Delta y)^2}`,
    legend: [['c-beta', 'duration: the slope'], ['c-prem', 'convexity: the curvature']],
    story: [
      ['du-ret', '<path d="M12 54 H108" stroke="currentColor" stroke-width="3"/><rect x="24" y="30" width="16" height="24" fill="currentColor"/><rect x="52" y="22" width="16" height="32" fill="var(--hero-accent)"/><rect x="80" y="12" width="16" height="42" fill="none" stroke="currentColor" stroke-width="3"/>', 'Sources of return', 'Coupon, reinvestment, gain'],
      ['du-mac', '<path d="M12 40 H108" stroke="currentColor" stroke-width="4"/><path d="M74 42 L64 58 H84 Z" fill="var(--hero-accent)"/><rect x="18" y="32" width="10" height="7" fill="currentColor"/><rect x="42" y="32" width="10" height="7" fill="currentColor"/><rect x="92" y="10" width="12" height="29" fill="currentColor"/>', 'Balance point', 'Macaulay duration'],
      ['du-mod', '<path d="M16 8 C26 40 60 50 108 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 26 L84 58" stroke="var(--hero-accent)" stroke-width="3"/><circle cx="44" cy="40" r="5" fill="var(--hero-accent)"/>', 'Slope', 'Modified duration, PVBP'],
      ['du-con', '<path d="M12 10 C40 60 80 60 108 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 50 H108" stroke="currentColor" stroke-width="3"/>', 'Curvature', 'Convexity'],
    ],
    secs: [
      ['du-theory', 'Theory', 'Theory: a rise in yields hurts, and also helps', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Investment horizon</b><p>How long the investor will hold the bond.</p></div>
<div><b>Horizon yield</b><p>The annual return actually achieved until then.</p></div>
<div><b>Price risk</b><p>We do not know at what price we can sell.</p></div>
<div><b>Reinvestment risk</b><p>We do not know at what rate coupons can be reinvested.</p></div>
<div><b>Macaulay duration</b><p>Weighted average time of payments, in years.</p></div>
<div><b>Modified duration</b><p>By what percent the price changes for a change of 1 point in yield.</p></div>
<div><b>PVBP</b><p>Price value of a basis point: change in money for 0.01%.</p></div>
<div><b>Convexity</b><p>How much the price–yield curve bends.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1938 <b>Frederick Macaulay</b> studied the history of American railway bonds, and was looking for a measure of length better than maturity. He counted when the money comes on average, weighted by present value. In 1952 the British actuary <b>Frank Redington</b> showed that an insurer whose assets and liabilities have the same duration is <i>immune</i> to small changes in interest rates. This is how the word immunization came about. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two risks that offset each other</h3>
<div class="compare">
<div><b>Yields rise</b><p>The price falls: bad for whoever sells soon. But coupons earn more: good for whoever waits long.</p></div>
<div><b>Yields fall</b><p>The price rises: good for whoever sells soon. But coupons earn less: bad for whoever waits long.</p></div>
</div>
<p>Somewhere between short and long there must be a horizon at which gain and loss are just equal. This is the <b>Macaulay duration</b>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The issuer pays.</b> Here we examine only interest rate risk; credit risk has its own chapter.</p>
<p><b>2. The yield changes once, soon after purchase,</b> and coupons are also reinvested at the new yield. In reality it changes daily, and duration has to be readjusted from time to time.</p>
<p><b>3. The payments are fixed.</b> With an embedded option they are not. There we need effective duration (next chapter).</p>
<p><b>4. For portfolios: parallel shift.</b> Every yield moves by the same amount. This is the strongest assumption, and rarely holds exactly.</p>
</div>`],
      ['du-ret', 'Return', 'The sources of return, and the investment horizon', T`
<ol class="steps">
<li><b>Coupons and principal</b><p>What the contract promises.</p></li>
<li><b>Interest on reinvested coupons</b><p>The longer the term and the higher the coupon, the more it matters.</p></li>
<li><b>Capital gain or loss</b><p>If we sell before maturity. We measure it not from the purchase price but from the <b>carrying value</b>.</p></li>
</ol>
<div class="fgrid">
<div class="fcard"><span class="flabel">Horizon yield</span>$$\small \left(\frac{\text{sale price} + \text{coupons with interest}}{\text{purchase price}}\right)^{1/T} - 1$$</div>
<div class="fcard"><span class="flabel">Carrying value</span><p>The price that would belong to the remaining time at the <b>original</b> yield. It moves along the constant-yield path towards par.</p></div>
</div>
<viz hor>
<h3>Five results worth remembering</h3>
<table class="t"><tr><th>Situation</th><th>Return achieved</th></tr>
<tr><td>held to maturity, yield does not change</td><td>= YTM at purchase</td></tr>
<tr><td>sold earlier, yield does not change</td><td>= YTM at purchase</td></tr>
<tr><td>held to maturity, yield rises (falls)</td><td>higher (lower) than YTM</td></tr>
<tr><td>short horizon, yield rises (falls)</td><td>lower (higher) than YTM</td></tr>
<tr><td>long horizon, yield falls (rises)</td><td>lower (higher) than YTM</td></tr></table>`],
      ['du-mac', 'Macaulay duration', 'Macaulay duration and the duration gap', T`
<viz mac>
$$\text{MacDur} = \sum_{t=1}^{N} t\cdot\frac{PV(CF_t)}{V}$$
<div class="fgrid">
<div class="fcard"><span class="flabel">Duration gap</span>$$\small \text{MacDur} - \text{horizon}$$</div>
<div class="fcard"><span class="flabel">Positive gap</span><p>We sell earlier: <b>price risk</b>. Rising yields hurt.</p></div>
<div class="fcard"><span class="flabel">Negative gap</span><p>We hold longer: <b>reinvestment risk</b>. Falling yields hurt.</p></div>
</div>
<p>With semiannual bonds we count in half years, and divide the result by two.</p>`],
      ['du-mod', 'Modified duration', 'Modified duration, money duration, PVBP', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Modified duration</span>$$\text{ModDur} = \frac{\text{MacDur}}{1 + r}$$<p>r: yield of one period.</p></div>
<div class="fcard"><span class="flabel">Price change</span>$$\small \%\Delta V \approx -\text{ModDur}\cdot\Delta y$$</div>
<div class="fcard"><span class="flabel">Approximate, by repricing</span>$$\small \text{ModDur} \approx \frac{V_- - V_+}{2\,V_0\,\Delta y}$$<p>V₋: price if the yield falls, V₊: if it rises.</p></div>
<div class="fcard"><span class="flabel">Money duration</span>$$\small \text{ModDur}\cdot\text{full price}$$<p>In money. Times Δy: how many euros we lose.</p></div>
<div class="fcard"><span class="flabel">PVBP</span>$$\small \frac{V_- - V_+}{2}\ \ (\Delta y = 0.01\%)$$<p>Or: money duration · 0.0001.</p></div>
</div>
<details class="derive"><summary>Why do we have to divide by 1 + r?</summary>
<p>We differentiate the price by the yield. In each term the exponent comes to the front, and the power grows by one:</p>
$$\frac{dV}{dr} = \sum_t \frac{-t\,CF_t}{(1+r)^{t+1}} = -\frac{1}{1+r}\sum_t t\,\frac{CF_t}{(1+r)^t}$$
<p>Divided by $V$, the sum is just the Macaulay duration:</p>
$$\frac{1}{V}\frac{dV}{dr} = -\frac{\text{MacDur}}{1+r} = -\text{ModDur}$$</details>
<h3>What does it depend on?</h3>
<viz prop>
<table class="t"><tr><th>If this rises</th><th>Duration</th><th>Why?</th></tr>
<tr><td>maturity</td><td>rises (usually)</td><td>money comes later</td></tr>
<tr><td>coupon</td><td>falls</td><td>more money comes early</td></tr>
<tr><td>yield</td><td>falls</td><td>distant payments lose the most weight; the curve is flatter there</td></tr>
<tr><td>time passes</td><td>falls, but jumps up slightly on coupon dates</td><td>the nearest payment drops out</td></tr></table>
<p><b>Floating-rate note:</b> its Macaulay duration is only the time until the next reset, since then the coupon catches up with the market. <b>Perpetual bond:</b> (1 + y)/y.</p>`],
      ['du-con', 'Convexity', 'Convexity', T`
<viz tan>
<div class="fgrid">
<div class="fcard"><span class="flabel">Convexity of one payment</span>$$\frac{t(t+1)}{(1+r)^2}$$<p>For the bond: weighted average with present values. With m payments a year divide by m².</p></div>
<div class="fcard"><span class="flabel">Approximate, by repricing</span>$$\small \frac{V_- + V_+ - 2V_0}{V_0\,(\Delta y)^2}$$</div>
<div class="fcard"><span class="flabel">Money convexity</span>$$\small \text{Con}\cdot\text{full price}$$</div>
</div>
$$\%\Delta V \approx -\text{ModDur}\cdot\Delta y + \tfrac12\,\text{Con}\cdot(\Delta y)^2$$
<div class="box key"><p>For an option-free bond the convexity correction is positive for both a rise and a fall. <b>Convexity is good for the holder:</b> it gains more and loses less. For this one has to pay with a slightly lower yield.</p></div>
<p>Longer maturity, lower coupon and lower yield all increase convexity. Of two bonds with the <b>same duration</b> the one whose payments are more <b>spread out</b> in time has greater convexity.</p>`],
      ['du-port', 'Portfolio', 'Portfolio duration and convexity', T`
<viz port>
<table class="t"><tr><th>Method</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>From all the cash flows of the portfolio</b></td><td>theoretically correct</td><td>cumbersome, and hard to calculate if there are options</td></tr>
<tr><td><b>Weighted average</b> of the bonds’ durations</td><td>simple, this is used in practice</td><td>correct only for a <b>parallel</b> shift</td></tr></table>
$$\text{ModDur}_P = \sum_i w_i\,\text{ModDur}_i,\qquad \text{Con}_P = \sum_i w_i\,\text{Con}_i$$
<p>The weights are by <b>market value</b> (full price), not by par value. The yield curve usually does not move in parallel: it becomes steeper, flatter or twists. Then we need key rate durations (next chapter).</p>`],
      ['du-prac', 'In practice', 'How is it done in practice? Halving the risk of a fund', T`
<p>A fund manages 200 million euros, its modified duration is 6.4. The committee expects rising yields, and wants to bring duration down to 5.0 within a day.</p>
<ol class="steps">
<li><b>How much is at stake?</b><span class="who">risk manager</span><p>Money duration: 6.4 · 200 million = 1,280 million. PVBP: 128,000 euros per basis point.</p></li>
<li><b>Target</b><p>5.0 · 200 = 1,000 million, PVBP 100,000. So 28,000 euros per basis point have to disappear.</p></li>
<li><b>What to sell?</b><span class="who">portfolio manager</span><p>10-year government bonds with a duration of 8.0. The money goes into 1-year paper of duration 0.95.</p></li>
<li><b>How much?</b><p>x · (8.0 − 0.95) · 0.0001 = 28,000 → x = 39.7 million.</p></li>
<li><b>Check with convexity</b><span class="who">system</span><p>If yields rise by 1 point: −5.0% + ½ · 38 · 0.01² = −4.81%. Before it would have been −6.4% + 0.29% = −6.11%.</p></li>
<li><b>And if the committee is wrong?</b><p>If yields fall, the fund falls behind its benchmark by about 1.4% per point. This is noted in the minutes as well.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { hor: vizHor, mac: vizMac, prop: vizProp, tan: vizTan, port: vizPort },
    qa: [
      ['What are the sources of return on a fixed-rate bond, and which is important for whom?', 'Coupons and principal, interest on reinvested coupons, and the capital gain or loss if the bond is sold before maturity. With a short horizon the sale price dominates, so the investor bears price risk: rising yields hurt. With a long horizon reinvestment income dominates, so falling yields hurt. Whoever holds to maturity has no price risk, only reinvestment risk. If the yield does not change, everyone earns the original YTM, whatever their horizon.', ['three sources', 'short: price risk', 'long: reinvestment risk', 'constant yield = YTM']],
      ['What does Macaulay duration mean, and how is it related to the investment horizon?', 'It is the average time until payments are received, weighted by the share of present values. If the investment horizon equals the Macaulay duration, price risk and reinvestment risk offset each other after a one-time change in yield, and the return remains near the original YTM. The duration gap is Macaulay duration minus horizon. If it is positive, price risk dominates, if negative, reinvestment risk. The Macaulay duration of a zero-coupon bond is its maturity.', ['weighted average time', 'risks offset', 'duration gap', 'zero-coupon']],
      ['Compare modified duration, money duration and PVBP.', 'Modified duration is the approximate percentage change in price for a change of one percentage point in yield. It is good for comparing bonds. Money duration multiplies it by the full price of the position, so it is an amount: multiplied by the change in yield it gives gain or loss in euros. PVBP is the change in value for a single basis point, that is, money duration times 0.0001. Traders use the latter two because these can be added up and tell directly how much is at stake.', ['percent', 'currency', 'one basis point', 'usage']],
      ['How do maturity, coupon and yield affect interest rate risk?', 'Longer maturity increases duration, because the money comes later. The exception is a very long discount bond, whose duration falls back towards that of a perpetual bond. A higher coupon reduces it, because more money comes earlier. A higher yield also reduces it, since distant payments lose the most of their weight. As time passes duration falls, with small jumps on coupon dates. Floating-rate notes have a very short duration, because the coupon is reset.', ['maturity up', 'coupon down', 'yield down', 'floaters short']],
      ['Why is a convexity adjustment needed?', 'Because the price–yield relation is a curve, while duration describes only its tangent. With small changes the two are almost the same, but with larger ones the straight line is always below the curve, therefore duration alone underestimates the price. The adjustment is half the convexity times the square of the change in yield; because of the square it is positive in both directions for an option-free bond. Bonds with longer maturity, lower coupon and lower yield have greater convexity.', ['curve vs tangent', 'large changes', 'positive both ways', 'determinants']],
      ['What are the limitations of portfolio duration?', 'In practice it is the average of the durations of the bonds, weighted by market value. This is accurate only if the yields of all bonds change by the same amount, that is, the curve shifts in parallel. In reality short and long yields often change differently, and credit spreads move as well. The theoretically correct solution would be to calculate from the combined cash flows, but this is cumbersome. The effect of non-parallel shifts is examined with key rate durations.', ['market value weights', 'parallel shift', 'aggregate cash flows', 'key rate duration']],
    ],
    probs: [
      ['Horizon yield', 'A 6-year 5% annual bond is bought at a yield of 6%. Yields immediately rise to 7%. What annual return is earned after 2 years, and after 5 years?', [
        ['Purchase price', T`$$N = 6,\ I/Y = 6,\ PMT = 5,\ FV = 100\ \Rightarrow\ 95.08$$`],
        ['After 2 years', T`$$\text{price } 93.23,\quad \text{coupons } 5\cdot 1.07 + 5 = 10.35$$`],
        ['Return', T`$$\left(\frac{103.58}{95.08}\right)^{1/2} - 1 = 4.37\%$$`],
        ['After 5 years', T`$$\text{price } 98.13,\ \text{coupons } 28.75:\quad \left(\frac{126.88}{95.08}\right)^{1/5} - 1 = 5.94\%$$`],
        ['Interpretation', 'The Macaulay duration is 5.31 years. Near it the change hardly matters, well before it it hurts.']]],
      ['Capital gain or loss', 'Someone bought a 10-year 4% annual bond at a yield of 5%, and sells it after 3 years for 95.00. Gain or loss?', [
        ['Carrying value', T`$$N = 7,\ I/Y = 5,\ PMT = 4,\ FV = 100\ \Rightarrow\ 94.21$$`],
        ['Result', T`$$95.00 - 94.21 = +0.79$$`],
        ['Note', 'Compared with the purchase price of 92.28 the difference is 2.72, but 1.93 of it is interest: pull to par.']]],
      ['Macaulay and modified duration', 'A 4-year 5% annual bond at a yield of 4%. Calculate both durations.', [
        ['Present values', T`$$4.808;\ 4.623;\ 4.445;\ 89.754.\quad V = 103.63$$`],
        ['Weights', T`$$0.0464;\ 0.0446;\ 0.0429;\ 0.8661$$`],
        ['Macaulay', T`$$1\cdot 0.0464 + 2\cdot 0.0446 + 3\cdot 0.0429 + 4\cdot 0.8661 = 3.73$$`],
        ['Modified', T`$$\frac{3.73}{1.04} = 3.59$$`]]],
      ['Approximate duration and convexity', 'The price of a bond is 105.845. If its yield rises by 25 basis points it is 104.346, if it falls by 25 it is 107.370. Calculate approximate modified duration and convexity.', [
        ['Duration', T`$$\frac{107.370 - 104.346}{2\cdot 105.845\cdot 0.0025} = 5.71$$`],
        ['Convexity', T`$$\frac{107.370 + 104.346 - 2\cdot 105.845}{105.845\cdot 0.0025^2} \approx 39$$`],
        ['Note', 'With convexity work with at least three decimals, because it is a small difference of large numbers.']]],
      ['Estimate for a large change', 'The bond of the previous problem (duration 5.71, convexity 39.2): what is the new price if the yield rises by 1.5 points?', [
        ['Duration effect', T`$$-5.71\cdot 0.015 = -8.57\%$$`],
        ['Convexity effect', T`$$\tfrac12\cdot 39.2\cdot 0.015^2 = +0.44\%$$`],
        ['New price', T`$$105.845\cdot(1 - 0.0813) = 97.24$$`],
        ['Check', 'The exact price is 97.22. Without convexity the estimate would have been 96.78.']]],
      ['Money duration and PVBP', 'A position with par value of 5 million, full price 103.96, modified duration 7.80. How much is its money duration and PVBP? How much does it lose with a rise of 40 basis points?', [
        ['Market value', T`$$5{,}000{,}000\cdot 1.0396 = 5{,}198{,}000$$`],
        ['Money duration', T`$$7.80\cdot 5{,}198{,}000 = 40{,}544{,}400$$`],
        ['PVBP', T`$$40{,}544{,}400\cdot 0.0001 = 4{,}054$$`],
        ['Loss', T`$$40\cdot 4{,}054 \approx 162{,}200$$`]]],
      ['Portfolio', 'A: 30 million, duration 2.4. B: 50 million, duration 5.1. C: 20 million, duration 9.0. By how much does the portfolio change if every yield falls by 0.3 points?', [
        ['Portfolio duration', T`$$0.3\cdot 2.4 + 0.5\cdot 5.1 + 0.2\cdot 9.0 = 5.07$$`],
        ['Change', T`$$-5.07\cdot(-0.003) = +1.52\%$$`],
        ['In money', T`$$100\cdot 1.52\% = 1.52\ \text{million}$$`]]],
    ],
    mcq: [
      ['An investor holds the bond to maturity. Yields fall right after purchase. The return achieved is:', ['lower than the original YTM', 'equal to it', 'higher than it'], 0, 'Coupons are reinvested at a lower rate.'],
      ['Macaulay duration 6.2 years, horizon 3 years. The main risk is:', ['reinvestment risk', 'price risk', 'neither'], 1, 'Positive duration gap.'],
      ['The Macaulay duration of a 7-year zero-coupon bond is:', ['less than 7', '7', 'more than 7'], 1, 'One payment, at the end.'],
      ['Macaulay duration 5.25, annual bond, YTM 5%. Modified duration:', ['5.00', '5.25', '5.51'], 0, '5.25/1.05.'],
      ['Modified duration 8, yield rises by 0.25 points. Price changes by approximately:', ['−2.0%', '−0.2%', '+2.0%'], 0, T`$-8\cdot 0.25\%$.`],
      ['Which has the highest duration?', ['10-year 8% coupon, YTM 6%', '10-year 3% coupon, YTM 6%', '10-year 3% coupon, YTM 9%'], 1, 'Low coupon, low yield.'],
      ['The Macaulay duration of a floating-rate note that resets quarterly is about:', ['0 to 0.25 years', 'the time to maturity', 'half the time to maturity'], 0, 'Until the next reset.'],
      ['Money duration of a position 24 million. Its PVBP is:', ['240', '2,400', '24,000'], 1, T`$24{,}000{,}000\cdot 0.0001$.`],
      ['Duration only, for a large fall in yields, estimates the price rise:', ['too low', 'accurately', 'too high'], 0, 'The convexity correction is missing.'],
      ['Duration 5, convexity 40, yield change +2 points. Estimated change in price:', ['−10.0%', '−9.2%', '−10.8%'], 1, T`$-10\% + \tfrac12\cdot 40\cdot 0.0004 = -9.2\%$.`],
      ['Two bonds have the same duration. Convexity is greater for the one whose payments are:', ['concentrated at one point in time', 'more spread out in time', 'larger in amount'], 1, 'Dispersion increases convexity.'],
      ['The weighted average of durations is a good measure of a portfolio’s risk, if:', ['the yield curve shifts in parallel', 'the curve becomes steeper', 'credit spreads widen'], 0, 'Every yield changes by the same amount.'],
    ],
    sum: {
      formulas: [
        ['horizon yield', T`$\left(\dfrac{\text{sale price} + \text{coupons with interest}}{\text{purchase price}}\right)^{1/T} - 1$`, 'coupons at the new rate'],
        ['Macaulay duration', T`$\sum t\cdot PV(CF_t)/V$`, 'in periods; divide by m'],
        ['modified duration', T`$\text{MacDur}/(1+r)$`, 'r: yield of one period'],
        ['approximate modified duration', T`$\dfrac{V_- - V_+}{2V_0\Delta y}$`, 'Δy as a decimal'],
        ['money duration, PVBP', T`$\text{ModDur}\cdot V,\quad \times 0.0001$`, 'full price'],
        ['approximate convexity', T`$\dfrac{V_- + V_+ - 2V_0}{V_0(\Delta y)^2}$`, ''],
        ['price change', T`$-\text{ModDur}\cdot\Delta y + \tfrac12\text{Con}(\Delta y)^2$`, 'do not forget the ½'],
        ['duration gap', T`$\text{MacDur} - \text{horizon}$`, 'positive: price risk'],
      ],
      mistakes: [['Dividing by the annual yield with a semiannual bond.', '1 + YTM/2, and annualize at the end.'], ['Writing Δy in percent (0.5 instead of 0.005).', 'As a decimal.'], ['Leaving out the ½ or the square from the convexity term.', T`$\tfrac12\cdot\text{Con}\cdot(\Delta y)^2$.`], ['Measuring capital gain from the purchase price.', 'From the carrying value.'], ['Weighting the portfolio by par values.', 'By market values.']],
      terms: [['horizon yield', 'return actually achieved until sale'], ['carrying value', 'price at the original yield today'], ['Macaulay / modified duration', 'average time / price sensitivity'], ['duration gap', 'Macaulay duration − horizon'], ['PVBP', 'change in value for one basis point'], ['money duration', 'duration in currency'], ['parallel shift', 'every yield changes by the same amount']],
      goals: [['Sources of return', '<a href="#du-ret">Part 1</a>, T1, P1, P2'], ['Holding period return, Macaulay duration and horizon', '<a href="#du-mac">Part 2</a>, T2, P3'], ['Modified duration, money duration, PVBP', '<a href="#du-mod">Part 3</a>, T3, P3, P4, P6'], ['Effect of maturity, coupon and yield', '<a href="#du-mod">Part 3</a>, T4'], ['Convexity and the convexity adjustment', '<a href="#du-con">Part 4</a>, T5, P4, P5'], ['Portfolio duration and convexity', '<a href="#du-port">Part 5</a>, T6, P7']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { V: ['Full price of the bond', ''], V0: ['Price today', ''], Vm: ['Price if the yield falls by Δy', ''], Vp: ['Price if the yield rises by Δy', ''], Mac: ['Macaulay duration', 'Average time of payments, weighted by present value.'], Mod: ['Modified duration', 'Percentage change of price for one point of yield.'], Con: ['Convexity', 'Curvature of the price–yield relation.'], dy: ['Change of yield', 'As a decimal: 0.5% = 0.005.'], CF: ['Payment at time t', ''], PV: ['Present value', ''], w: ['Weight', 'Share of the present value, or of the market value.'], r: ['Yield of one period', ''], T: ['Investment horizon in years', ''], t: ['Time of the payment', ''], N: ['Number of payments', ''] },
    symbols: [[T`\text{MacDur}`, 'Mac'], [T`\text{ModDur}`, 'Mod'], [T`\text{Con}`, 'Con'], [T`\Delta y`, 'dy'], ['V_0', 'V0'], ['V_-', 'Vm'], ['V_+', 'Vp'], ['CF_t', 'CF'], ['PV', 'PV'], [/(?<![A-Za-z\\])w_[i1]/, 'w'], ['V', 'V'], ['r', 'r'], ['T', 'T'], ['N', 'N'], ['t', 't']],
    terms: [['tangent', 'The straight line that touches a curve at one point.'], ['pull to par', 'The price approaches par as maturity nears.'], ['perpetual bond', 'A bond without maturity.'], ['constant-yield path', 'The path of the price if the yield never changes.'], ['actuary', 'A mathematician in insurance.'], ['basis point', 'One hundredth of a percent.'], ['minutes', 'Written record of a meeting.'], ['weighted average', 'Each item counts in proportion to its weight.']],
  });
})();
