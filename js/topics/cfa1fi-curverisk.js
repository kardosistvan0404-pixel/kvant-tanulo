/* CFA Level I · Fixed Income · Reading 59: Curve-Based and Empirical Fixed-Income Risk Measures
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, sp, rng, normal, normPdf, normCdf, button, C1, C2, C3, C4, C5, MUTED, an, bars, linspace } = KT.tools;
  const pv = (c, y, n, fv = 100) => { let s = fv / (1 + y) ** n; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s; };
  // illustrative option value: normally distributed price around the straight price, standard deviation s
  const optC = (S, K, s) => { const d = (S - K) / s; return (S - K) * normCdf(d) + s * normPdf(d); };
  const S0 = y => pv(5, y, 10), CALL = y => S0(y) - optC(S0(y), 102, 7), PUT = y => S0(y) + optC(S0(y), 100, 7) - (S0(y) - 100);
  const NM = ['straight', 'callable at 102', 'putable at 100'], FN = [S0, CALL, PUT];

  function vizEff(root) {
    const f = frame(root, 'Effective duration and convexity from three prices', 'A 10-year 5% bond. The model gives the prices for a lower and a higher benchmark curve. (The option is valued with a simple model, for illustration.)');
    const k = slider(f.ctr, { label: 'Bond', min: 0, max: 2, step: 1, value: 1, format: q => NM[q] }, upd);
    const y = slider(f.ctr, { label: 'Level of yields', min: 0.02, max: 0.09, step: 0.0025, value: 0.04, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'ΔCurve', min: 0.0025, max: 0.01, step: 0.0025, value: 0.005, format: p2 }, upd);
    function upd() {
      const V = FN[k.value], v0 = V(y.value), vm = V(y.value - d.value), vp = V(y.value + d.value), D = (vm - vp) / (2 * v0 * d.value), C = (vm + vp - 2 * v0) / (v0 * d.value ** 2), X = linspace(0.012, 0.1, 100), s0 = S0(y.value), Ds = (S0(y.value - d.value) - S0(y.value + d.value)) / (2 * s0 * d.value);
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0.012, 0.1], label: 'Yield level', format: p0 }, y: { domain: [60, 140], label: 'Price', format: an }, legend: [{ label: NM[k.value], color: C1 }, ...(k.value ? [{ label: 'The same bond without the option', color: MUTED }] : [])], series: [...(k.value ? [{ type: 'line', data: X.map(x => [x, S0(x)]).filter(q => q[1] < 140), color: MUTED, width: 2, dash: '6 4' }] : []), { type: 'line', data: X.map(x => [x, V(x)]).filter(q => q[1] < 140), color: C1, width: 3.5 }, { type: 'points', data: [[y.value - d.value, vm], [y.value + d.value, vp]], color: C2, r: 6 }, { type: 'points', data: [[y.value, v0]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Effective duration: <b>${n2(D)}</b></span><span>Effective convexity: <b>${n1(C)}</b></span><span>Straight bond: <b>${n2(Ds)}</b></span>`;
      explain(f.calc, [
        ['The three prices:', T`V_- = ${F(vm, 3)},\quad V_0 = ${F(v0, 3)},\quad V_+ = ${F(vp, 3)}`],
        ['Effective duration:', T`\frac{${F(vm, 3)} - ${F(vp, 3)}}{2\cdot ${F(v0, 3)}\cdot ${F(d.value, 4)}} = ${F(D)}`],
        ['Effective convexity:', T`\frac{${F(vm, 3)} + ${F(vp, 3)} - 2\cdot ${F(v0, 3)}}{${F(v0, 3)}\cdot ${F(d.value, 4)}^2} = ${F(C, 1)}`],
        [k.value === 1 ? (C < 0 ? 'Negative convexity: the price cannot climb much above 102, because the issuer would call the bond. We gain less than we lose.' : 'With high yields the call option hardly matters, the bond behaves like a straight one.') : k.value === 2 ? (D < Ds - 0.5 ? 'The put supports the price: with rising yields it falls less, so its duration is much lower than that of the straight bond.' : 'With low yields the put is worth little, so the bond behaves like a straight one.') : 'Without an option we get almost the same as with modified duration.', null],
      ]);
    }
    upd();
  }

  function vizKrd(root) {
    const f = frame(root, 'Key rate durations: which part of the curve hurts?', 'Portfolio of four zero-coupon bonds, 25% each: 2, 5, 10 and 30 years. The yield is 4% everywhere at first.');
    const N = [2, 5, 10, 30], L = N.map((n, i) => slider(f.ctr, { label: `${n}-year yield`, min: -0.01, max: 0.01, step: 0.0025, value: [0.005, 0.0025, 0, -0.0025][i], format: sp(p2) }, upd));
    function upd() {
      const K = N.map(n => 0.25 * n / 1.04), E = K.map((k, i) => -k * L[i].value), tot = E.reduce((a, b) => a + b, 0), D = K.reduce((a, b) => a + b, 0), avg = L.reduce((a, s) => a + s.value, 0) / 4, m = 42 / Math.max(0.01, Math.abs(tot), ...E.map(Math.abs)), bar = (l, v, c) => ({ label: l, off: v < 0 ? 45 + v * m : 45, w: Math.abs(v) * m, color: c, text: p2(v) });
      f.plot.innerHTML = bars([...N.map((n, i) => bar(`${n}-year, KRD ${n2(K[i])}`, E[i], C1)), bar('Together', tot, C4)]);
      const sl = L[3].value - L[0].value;
      f.out.innerHTML = `<span>Effective duration (sum): <b>${n2(D)}</b></span><span>Change of the portfolio: <b>${p2(tot)}</b></span><span>${Math.abs(sl) < 1e-9 ? 'Slope unchanged' : sl > 0 ? 'The curve gets steeper' : 'The curve gets flatter'}</span>`;
      explain(f.calc, [
        ['Key rate duration = weight · modified duration. For the 10-year:', T`0.25\cdot\frac{10}{1.04} = ${F(K[2])}`],
        ['The effect of each key rate:', T`${K.map((k, i) => `-${F(k)}\\cdot ${FP(L[i].value, 4)}`).join(',\\ ')}`],
        ['Summed up:', T`${E.map((e, i) => i ? FP(100 * e) : F(100 * e)).join(' + ')} = ${F(100 * tot)}\%`],
        ['With the average yield change and a single duration we would have got:', T`-${F(D)}\cdot ${FP(avg, 5)} = ${P(-D * avg, 2)}`],
        ['The difference between the two is shaping risk: the risk that the curve changes its shape.', null],
      ]);
    }
    upd();
  }

  function vizEmp(root) {
    const f = frame(root, 'Empirical duration from data', '120 simulated weeks. Each point: change of the government yield and return of a corporate bond with an analytical duration of 7.');
    const b = slider(f.ctr, { label: 'When government yields fall by 1, the spread rises by', min: 0, max: 1.2, step: 0.1, value: 0.5, format: n1 }, upd);
    let seed = 11; button(f, 'New data', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), g = () => normal(R), pts = [...Array(120)].map(() => { const dy = 0.0012 * g(), ds = -b.value * dy + 0.0004 * g(); return [dy, -7 * (dy + ds)]; }), mx = pts.reduce((a, p) => a + p[0], 0) / 120, my = pts.reduce((a, p) => a + p[1], 0) / 120, sl = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0), h = 0.0042;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [-h, h], label: 'Change of government yield', format: p1 }, y: { domain: [-0.03, 0.03], label: 'Return of the corporate bond', format: p0 }, legend: [{ label: 'Observed weeks', color: MUTED }, { label: 'Fitted line', color: C4 }, { label: 'Analytical duration of 7', color: C1 }], series: [{ type: 'points', data: pts, color: MUTED, r: 3 }, { type: 'line', data: [[-h, 7 * h], [h, -7 * h]], color: C1, width: 2, dash: '6 4' }, { type: 'line', data: [[-h, my + sl * (-h - mx)], [h, my + sl * (h - mx)]], color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Analytical duration: <b>7.00</b></span><span>Empirical duration: <b>${n2(-sl)}</b></span>`;
      explain(f.calc, [
        ['Regression of returns on yield changes. Minus the slope is the empirical duration:', T`D_{\text{emp}} = ${F(-sl)}`],
        ['Expected from the setting: the yield of the corporate bond moves less than that of the government bond.', T`7\cdot(1 - ${F(b.value, 1)}) = ${F(7 * (1 - b.value), 1)}`],
        [b.value === 0 ? 'If the spread is independent of the benchmark, the two durations are equal, only noise makes a difference.' : b.value > 1 ? 'Here the spread rises more than the benchmark falls: the price of the corporate bond falls when government yields fall. Empirical duration is negative.' : 'Flight to quality: when investors are afraid, government yields fall, and spreads rise. The two partly cancel out.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/curverisk',
    kicker: 'CFA Level I · Fixed Income · Reading 59',
    title: 'Curve-Based and Empirical Fixed-Income Risk Measures',
    lead: 'Modified duration assumes three things: that the payments of the bond are fixed, that the whole curve moves together, and that the credit spread stays still. None of these is always true. This chapter shows what to do if the bond contains an option, if the curve changes its shape, and if investors panic.',
    tex: T`\text{EffDur} = \frac{\htmlClass{c-beta}{V_- - V_+}}{2\,V_0\,\htmlClass{c-prem}{\Delta\text{Curve}}}`,
    legend: [['c-beta', 'difference of two model prices'], ['c-prem', 'shift of the benchmark curve']],
    story: [
      ['cr-eff', '<path d="M14 18 H50 C70 18 84 34 108 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M30 6 C44 22 70 32 108 54" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Options', 'Effective duration'],
      ['cr-use', '<path d="M12 32 H108" stroke="currentColor" stroke-width="3"/><path d="M34 32 V14 M86 32 V44" stroke="var(--hero-accent)" stroke-width="10"/>', 'Price change', 'Even with negative convexity'],
      ['cr-krd', '<path d="M12 50 C40 30 70 22 108 18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 36 C40 30 70 30 108 34" fill="none" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 4"/>', 'Shape of the curve', 'Key rate duration'],
      ['cr-emp', '<circle cx="24" cy="16" r="4" fill="currentColor"/><circle cx="42" cy="28" r="4" fill="currentColor"/><circle cx="56" cy="22" r="4" fill="currentColor"/><circle cx="72" cy="40" r="4" fill="currentColor"/><circle cx="94" cy="44" r="4" fill="currentColor"/><path d="M12 12 L108 52" stroke="var(--hero-accent)" stroke-width="3"/>', 'Data', 'Empirical duration'],
    ],
    secs: [
      ['cr-theory', 'Theory', 'Theory: which yield changes?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Benchmark curve</b><p>Usually the par curve of government bonds.</p></div>
<div><b>ΔCurve</b><p>A shift of the whole benchmark curve, not of the bond’s own yield.</p></div>
<div><b>Effective duration, convexity</b><p>Sensitivity measured against the benchmark curve.</p></div>
<div><b>Negative convexity</b><p>The price gains less than it loses.</p></div>
<div><b>Prepayment</b><p>A borrower repays earlier than planned.</p></div>
<div><b>Key rate (partial) duration</b><p>Sensitivity to a single maturity point.</p></div>
<div><b>Analytical duration</b><p>Calculated by formula or model: Macaulay, modified, effective.</p></div>
<div><b>Empirical duration</b><p>Estimated from past data.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1986 American interest rates fell sharply, and millions of families refinanced their home loans. Holders of mortgage-backed securities were surprised: the price did not rise as duration promised, because the money simply came back. After this, dealers replaced the formula with models: they shift the curve, recalculate the payments, and see what happens. In 1992 <b>Thomas Ho</b> introduced key rate durations for shifts of different maturities. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: ask the model instead of the formula</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Modified duration</span><p>The payments are given. What happens if the bond’s <b>own yield</b> changes?</p></div>
<div class="fcard"><span class="flabel">Effective duration</span><p>The payments also depend on yields. What happens if the <b>benchmark curve</b> shifts?</p></div>
<div class="fcard"><span class="flabel">Key rate duration</span><p>What happens if the curve moves only at <b>one point</b>?</p></div>
<div class="fcard"><span class="flabel">Empirical duration</span><p>What <b>has happened</b> so far, together with changes in spreads?</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The spread stays the same</b> when the curve shifts. This is assumed by all analytical durations. Empirical duration tests just this.</p>
<p><b>2. The option model is good.</b> Effective duration depends on how well the model predicts when the issuer will call, or when families will prepay.</p>
<p><b>3. Between key rates yields change proportionally.</b> Usually 2, 5, 10 and 30 years, or something similar, are chosen.</p>
<p><b>4. The past resembles the future.</b> Empirical duration needs this. In a new type of crisis it may not hold.</p>
</div>`],
      ['cr-eff', 'Effective duration', 'Embedded options: effective duration and convexity', T`
<p>A callable bond has no single yield to maturity that is meaningful: its yield depends on whether and when it is called. If there is no yield, we cannot ask what happens if it changes. So we ask what happens if the <b>benchmark curve</b> shifts.</p>
<viz eff>
<div class="fgrid">
<div class="fcard"><span class="flabel">Effective duration</span>$$\small \frac{V_- - V_+}{2\,V_0\,\Delta\text{Curve}}$$</div>
<div class="fcard"><span class="flabel">Effective convexity</span>$$\small \frac{V_- + V_+ - 2V_0}{V_0\,(\Delta\text{Curve})^2}$$</div>
</div>
<table class="t"><tr><th>Bond</th><th>= straight bond</th><th>Duration compared with the straight one</th><th>Convexity</th></tr>
<tr><td><b>Callable</b></td><td>− call option</td><td>lower with <b>low</b> yields</td><td>may be <b>negative</b> with low yields</td></tr>
<tr><td><b>Putable</b></td><td>+ put option</td><td>lower with <b>high</b> yields</td><td>always positive</td></tr>
<tr><td><b>Mortgage-backed</b></td><td>− the borrowers’ right to prepay</td><td>like a callable one</td><td>may be negative</td></tr></table>
<h3>How is it calculated in practice?</h3>
<ol class="steps">
<li><b>Start from the market price</b><p>and find the spread over the benchmark curve (OAS) with which the model gives this price.</p></li>
<li><b>Shift the benchmark curve down</b><p>by ΔCurve, with the same OAS: V₋.</p></li>
<li><b>Shift it up</b><p>by the same amount: V₊.</p></li>
<li><b>Put them in the formula.</b></li>
</ol>
<div class="box"><p><b>A fine point.</b> Even for a straight bond, effective and modified duration are not exactly equal, unless the curve is flat. If the par curve shifts in parallel, the spot curve does not shift exactly in parallel, and thus the yield of our bond changes by a slightly different amount.</p></div>`],
      ['cr-use', 'Price change', 'Estimating the price change', T`
$$\%\Delta V \approx -\text{EffDur}\cdot\Delta\text{Curve} + \tfrac12\,\text{EffCon}\cdot(\Delta\text{Curve})^2$$
<p>The same as with modified duration, but two things are different:</p>
<div class="compare">
<div><b>Convexity may be negative</b><p>Then the second term <b>reduces</b> the price, for a rise and for a fall as well. Do not lose the sign.</p></div>
<div><b>It is not necessarily more accurate for small changes</b><p>Whether the option is used also depends on other things: on the credit spread of the issuer, or on how much of the mortgage is left.</p></div>
</div>
<div class="box key"><p>Effective duration separates two things that modified duration mixes: the change of the <b>benchmark</b> and the change of the <b>spread</b>. It deals only with the former.</p></div>`],
      ['cr-krd', 'Key rate duration', 'Key rate duration: when the curve changes its shape', T`
<viz krd>
<div class="fgrid">
<div class="fcard"><span class="flabel">Key rate duration</span>$$\small \text{KRD}_k = -\frac{1}{V}\cdot\frac{\Delta V}{\Delta r_k}$$<p>Only the yield of maturity k moves.</p></div>
<div class="fcard"><span class="flabel">Sum</span>$$\small \sum_k \text{KRD}_k = \text{EffDur}$$</div>
<div class="fcard"><span class="flabel">For a zero-coupon part</span>$$\small w_k\cdot\frac{k}{1 + r_k}$$<p>Weight times modified duration.</p></div>
</div>
$$\%\Delta V \approx -\sum_k \text{KRD}_k\cdot\Delta r_k$$
<p><b>Shaping risk:</b> the effect of a non-parallel shift on the portfolio. Two portfolios with the same duration may react quite differently: one with its money in 5-year bonds, the other half in 1-year and half in 9-year paper.</p>
<deal shapes>`],
      ['cr-emp', 'Empirical duration', 'Analytical and empirical duration', T`
<viz emp>
<table class="t"><tr><th></th><th>Analytical</th><th>Empirical</th></tr>
<tr><td>Where from?</td><td>formula or model</td><td>past prices, regression</td></tr>
<tr><td>What does it assume of the spread?</td><td>it does not change</td><td>it changes as it used to</td></tr>
<tr><td>For what is it good?</td><td>government bonds</td><td>corporate bonds, high yield</td></tr></table>
<div class="box key"><p><b>Flight to quality:</b> in a crisis investors flee to government bonds. Benchmark yields fall, credit spreads widen. The government bond rises, the corporate one hardly, or even falls. So the empirical duration of risky bonds is <b>lower</b> than their analytical one.</p></div>`],
      ['cr-prac', 'In practice', 'How is it done in practice? A surprise on Monday', T`
<p>A pension fund holds 100 million euros in callable corporate bonds, and hedges with government bond futures, on the basis of a modified duration of 7.0.</p>
<ol class="steps">
<li><b>Friday</b><span class="who">risk report</span><p>“Interest rate risk: zero.” Futures with a duration of 7.0 have been sold against the bonds.</p></li>
<li><b>Monday</b><span class="who">market</span><p>Bad news about a bank. Government yields fall by 0.40 points, corporate spreads widen by 0.25.</p></li>
<li><b>The hedge</b><p>Loses 7.0 · 0.40% = 2.8%, that is 2.8 million.</p></li>
<li><b>The bonds</b><p>Their yield fell by only 0.15 points, and with an effective duration of 4.6 because of the call option. The gain is only 0.7 million.</p></li>
<li><b>Net result</b><p>A loss of 2.1 million with “zero risk”.</p></li>
<li><b>Lesson</b><span class="who">committee</span><p>From now on: effective duration for callable bonds, empirical duration for the hedge ratio, and key rate durations in the report. Half as many futures would have been enough.</p></li>
</ol>`],
    ],
    deals: {
      shapes: { type: 'cf', n: 9, ticks: ['0', '1', '', '3', '', '5', '', '7', '', '9'], rowH: 62, left: 150, right: 50, aria: 'Bullet and barbell portfolios', rows: [{ name: 'Portfolio A', sub: 'bullet', flows: [{ t: 5, v: 100, text: '100', color: 'c1' }] }, { name: 'Portfolio B', sub: 'barbell', flows: [{ t: 1, v: 50, text: '50', color: 'c4' }, { t: 9, v: 50, text: '50', color: 'c4' }] }], caption: 'The average maturity of both is five years. If only long yields rise, B loses much more. If only the 5-year yield rises, A loses and B does not. One single duration does not show this, key rate durations do.' },
    },
    viz: { eff: vizEff, krd: vizKrd, emp: vizEmp },
    qa: [
      ['Why is effective duration needed for bonds with embedded options?', 'Because their payments are not known in advance: whether the bond is called or put depends on yields. So they have no single, well-defined yield to maturity whose change we could examine. Effective duration therefore measures sensitivity to a shift of the benchmark curve. For the lower and higher curve a model that also deals with the option gives the price. It also separates the effect of the benchmark from that of the credit spread.', ['uncertain cash flows', 'no well-defined YTM', 'benchmark curve', 'pricing model']],
      ['Explain negative convexity.', 'With low yields the price of a callable bond cannot rise much above the call price, because the issuer would redeem it. If yields fall further, the gain is small; if they rise by the same amount, the loss is larger. So the curve bends the other way there, and its duration also falls as yields fall. The same is true of mortgage-backed securities, because families refinance. The investor asks for a higher yield as compensation.', ['call price as ceiling', 'gain smaller than loss', 'mortgages too', 'higher yield']],
      ['How does the duration of callable and putable bonds compare with that of a straight bond?', 'Both are lower or equal, but in different situations. A callable bond has a lower duration with low yields, because then the call is likely and the price no longer rises. A putable bond has a lower duration with high yields, because then the put supports the price. If the option is far from being used, both behave like a straight bond. Putable bonds always have positive convexity, callable ones may have negative convexity.', ['callable: low yields', 'putable: high yields', 'otherwise like straight', 'sign of convexity']],
      ['What is key rate duration, and what is it used for?', 'It is the sensitivity of a bond or portfolio to the yield of a single maturity, if the other points of the curve do not change. The sum of key rate durations is the effective duration. With it the effect of non-parallel shifts can be estimated: we multiply every key rate duration by the change in yield at that point and add them up. This is how shaping risk is measured, for example a steepening. A single duration cannot show it.', ['one maturity point', 'sum = effective duration', 'non-parallel shift', 'shaping risk']],
      ['What is the difference between analytical and empirical duration?', 'Analytical duration is calculated with formulas or models, and assumes that credit spreads do not change if benchmark yields do. Empirical duration is estimated from past data, for example by regression, so it also includes the joint movement of spreads. In a flight to quality benchmark yields fall while spreads widen, so the empirical duration of corporate bonds is lower than the analytical one. For government bonds the two are about the same.', ['model vs data', 'constant spread', 'flight to quality', 'corporate lower']],
    ],
    probs: [
      ['Effective duration and convexity', 'The price of a callable bond is 101.20. If the benchmark curve shifts down by 0.5 points, the model gives 102.60, if up, 98.90. Calculate effective duration and convexity.', [
        ['Duration', T`$$\frac{102.60 - 98.90}{2\cdot 101.20\cdot 0.005} = 3.66$$`],
        ['Convexity', T`$$\frac{102.60 + 98.90 - 2\cdot 101.20}{101.20\cdot 0.005^2} = \frac{-0.90}{0.00253} = -355.7$$`],
        ['Interpretation', 'The gain is 1.40, the loss 2.30: negative convexity, the bond is close to being called.']]],
      ['Price change with negative convexity', 'Effective duration 4.2, effective convexity −120. By how much does the price change if the curve shifts down by 1 point, and if up by 1 point?', [
        ['Down', T`$$-4.2\cdot(-0.01) + \tfrac12\cdot(-120)\cdot 0.01^2 = 4.2\% - 0.6\% = +3.6\%$$`],
        ['Up', T`$$-4.2\% - 0.6\% = -4.8\%$$`],
        ['Interpretation', 'The convexity term harms the investor in both directions.']]],
      ['Key rate duration of a portfolio', 'A portfolio consists of 60% 3-year zero-coupon bonds (yield 3%) and 40% 12-year ones (yield 4%). The 3-year yield falls by 0.4 points, the 12-year one rises by 0.3. By what percent does the portfolio change?', [
        ['3-year KRD', T`$$0.6\cdot\frac{3}{1.03} = 1.748$$`],
        ['12-year KRD', T`$$0.4\cdot\frac{12}{1.04} = 4.615$$`],
        ['Change', T`$$-1.748\cdot(-0.004) - 4.615\cdot 0.003 = 0.70\% - 1.38\% = -0.69\%$$`],
        ['Interpretation', 'The curve became steeper, and this harmed the long part more.']]],
      ['Empirical duration', 'A corporate bond has an analytical duration of 6.5. In the past, if government yields fell by 1 point, its spread rose by 0.3 points on average. What is its empirical duration, and what return do we expect if government yields fall by 0.5 points?', [
        ['Change of its own yield', T`$$-1 + 0.3 = -0.7$$`],
        ['Empirical duration', T`$$6.5\cdot 0.7 = 4.55$$`],
        ['Expected return', T`$$-4.55\cdot(-0.005) = +2.3\%$$`],
        ['Compare', 'With analytical duration we would have expected 3.25%.']]],
    ],
    mcq: [
      ['Which duration is the most suitable for a callable bond?', ['Macaulay', 'Modified', 'Effective'], 2, 'Its payments depend on yields.'],
      ['Effective duration measures sensitivity to the change of:', ['the bond’s own YTM', 'the benchmark curve', 'the credit spread'], 1, 'With an unchanged spread.'],
      ['The effective convexity of a callable bond is most likely negative when yields are:', ['low', 'high', 'very volatile'], 0, 'Then the call is close.'],
      ['The convexity of a putable bond is:', ['always positive', 'always negative', 'negative with high yields'], 0, 'The put supports the price.'],
      ['V₋ = 104, V₀ = 101, V₊ = 97, ΔCurve = 1%. Effective duration:', ['3.0', '3.5', '6.9'], 1, T`$7/(2\cdot 101\cdot 0.01)$.`],
      ['With the same data effective convexity is:', ['negative', 'zero', 'positive'], 0, '104 + 97 − 202 = −1.'],
      ['With high yields, compared with a straight bond, the duration of a putable bond is:', ['lower', 'the same', 'higher'], 0, 'The price is supported by the put.'],
      ['The sum of key rate durations equals:', ['convexity', 'effective duration', 'zero'], 1, 'A parallel shift is the sum of the shifts of the points.'],
      ['Shaping risk is the risk of:', ['a parallel shift', 'a non-parallel shift', 'default'], 1, 'Steepening, flattening, twist.'],
      ['The 10-year key rate duration of a portfolio is 2.5. If only the 10-year yield rises by 0.2 points, the value changes by:', ['−0.5%', '−5.0%', '+0.5%'], 0, T`$-2.5\cdot 0.2\%$.`],
      ['During a flight to quality the empirical duration of high-yield bonds compared with the analytical one is:', ['lower', 'the same', 'higher'], 0, 'Wider spreads offset the fall in yields.'],
      ['For which portfolio is analytical duration the most suitable?', ['Government bonds', 'High-yield bonds', 'Emerging market corporate bonds'], 0, 'There is hardly any credit spread to change.'],
    ],
    sum: {
      formulas: [
        ['effective duration', T`$\dfrac{V_- - V_+}{2V_0\,\Delta\text{Curve}}$`, 'model prices, unchanged OAS'],
        ['effective convexity', T`$\dfrac{V_- + V_+ - 2V_0}{V_0(\Delta\text{Curve})^2}$`, 'may be negative'],
        ['price change', T`$-\text{EffDur}\cdot\Delta\text{Curve} + \tfrac12\text{EffCon}(\Delta\text{Curve})^2$`, 'mind the sign'],
        ['key rate duration, zero-coupon', T`$w_k\cdot k/(1+r_k)$`, 'weight in the portfolio'],
        ['non-parallel shift', T`$-\sum \text{KRD}_k\,\Delta r_k$`, 'by maturity'],
      ],
      mistakes: [['Using modified duration for a callable bond.', 'Effective duration.'], ['Adding negative convexity as positive.', 'It reduces the price in both directions.'], ['Thinking a putable bond has negative convexity.', 'Only callable ones and mortgages may.'], ['Forgetting the weight in key rate duration.', 'Weight · modified duration.'], ['Thinking that a duration of zero means zero risk.', 'Shape and spread still remain.']],
      terms: [['effective duration', 'sensitivity to the benchmark curve'], ['negative convexity', 'gains less than it loses'], ['key rate duration', 'sensitivity to one maturity point'], ['shaping risk', 'risk of non-parallel shifts'], ['analytical / empirical duration', 'from a formula / from data'], ['flight to quality', 'escape to government bonds']],
      goals: [['Why effective duration and convexity for embedded options', '<a href="#cr-eff">Part 1</a>, T1, T2, T3, P1'], ['Percentage price change from effective duration and convexity', '<a href="#cr-use">Part 2</a>, P2'], ['Key rate duration', '<a href="#cr-krd">Part 3</a>, T4, P3'], ['Empirical and analytical duration', '<a href="#cr-emp">Part 4</a>, T5, P4']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { V0: ['Price today', ''], Vm: ['Model price with the lower curve', ''], Vp: ['Model price with the higher curve', ''], dC: ['Shift of the benchmark curve', 'As a decimal.'], ED: ['Effective duration', ''], EC: ['Effective convexity', 'May be negative.'], KRD: ['Key rate duration', 'For the maturity in the subscript.'], rk: ['Benchmark yield of maturity k', ''], w: ['Weight of the part with maturity k', ''], De: ['Empirical duration', ''], V: ['Value of the bond or portfolio', ''], k: ['Maturity in years', ''] },
    symbols: [[T`\Delta\text{Curve}`, 'dC'], [T`\text{EffDur}`, 'ED'], [T`\text{EffCon}`, 'EC'], [T`\text{KRD}_k`, 'KRD'], [T`D_{\text{emp}}`, 'De'], ['V_0', 'V0'], ['V_-', 'Vm'], ['V_+', 'Vp'], ['r_k', 'rk'], ['w_k', 'w'], ['V', 'V'], ['k', 'k']],
    terms: [['OAS', 'Option-adjusted spread: the spread over the benchmark curve without the value of the option.'], ['futures', 'Exchange-traded contracts for a later purchase or sale.'], ['refinanced', 'Took a new, cheaper loan to repay the old one.'], ['regression', 'Fitting a straight line to data.'], ['barbell', 'Money at the short and at the long end, nothing in the middle.'], ['bullet', 'Money at one maturity.'], ['spot curve', 'Yields of single payments by maturity.'], ['steeper', 'The difference between long and short yields grows.']],
  });
})();
