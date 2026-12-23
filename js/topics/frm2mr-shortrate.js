/* FRM Part II · Market Risk · The Evolution of Short Rates and the Shape of the Term Structure
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  // annual compounding, tree with drift m and step s, q = 1/2
  const spots = (r0, m, s, n) => { const out = []; for (let k = 1; k <= n; k++) { let V = Array(k + 1).fill(1); for (let i = k - 1; i >= 0; i--) V = Array.from({ length: i + 1 }, (_, j) => (V[j] + V[j + 1]) / 2 / (1 + Math.max(-0.5, r0 + i * m + (i - 2 * j) * s))); out.push(V[0] ** (-1 / k) - 1); } return out; };
  function vizExp(root) {
    const f = frame(root, 'Expectations shape the curve', 'One-year rates expected for the next five years, without uncertainty.');
    const S = [0.03, 0.035, 0.04, 0.042, 0.042].map((v, i) => slider(f.ctr, { label: i ? `One-year rate in ${i} year${i > 1 ? 's' : ''}` : 'One-year rate today', min: 0, max: 0.1, step: 0.0025, value: v, format: p2 }, upd));
    ['Rising', 'Falling', 'Humped'].forEach((n, k) => button(f, n, () => { const Z = [[0.02, 0.03, 0.04, 0.045, 0.045], [0.06, 0.05, 0.04, 0.035, 0.035], [0.03, 0.05, 0.05, 0.035, 0.03]][k]; S.forEach((s, i) => { s.value = Z[i]; }); upd(); }));
    function upd() {
      let g = 1; const Y = S.map((s, i) => { g *= 1 + s.value; return g ** (1 / (i + 1)) - 1; }), all = Y.concat(S.map(s => s.value));
      draw(f.plot, { height: 190, x: { domain: [0.5, 5.5], label: 'Maturity / year', format: n0 }, y: { domain: [Math.max(0, Math.min(...all) - 0.01), Math.max(...all) + 0.01], label: 'Rate', format: p1 }, legend: [{ label: 'expected one-year rates', color: C2 }, { label: 'spot rates', color: C1 }], series: [{ type: 'line', data: S.map((s, i) => [i + 1, s.value]), color: C2, width: 2, dash: true }, { type: 'line', data: Y.map((y, i) => [i + 1, y]), color: C1, width: 3 }, { type: 'points', data: Y.map((y, i) => [i + 1, y]), color: C1, r: 5 }] });
      f.out.innerHTML = `<span>Spot rates: ${Y.map((y, i) => `${i + 1}: <b>${p2(y)}</b>`).join(', ')}</span>`;
      explain(f.calc, [
        ['Three-year zero:', T`\frac{1}{(1+${F(S[0].value, 4)})(1+${F(S[1].value, 4)})(1+${F(S[2].value, 4)})} = \frac{1}{(1+\hat r(3))^3} \Rightarrow \hat r(3) = ${P(Y[2], 2)}`],
        ['Spot rates are geometric averages of expected short rates. Any shape can be explained by suitable expectations. For the near future expectations are concrete (central bank), for year 25 hardly anybody has a detailed opinion.', null],
      ]);
    }
    upd();
  }

  function vizVol(root) {
    const f = frame(root, 'Volatility pushes long rates down', 'Expected short rate constant at the level of today; each year it changes by ± the step size.');
    const r = slider(f.ctr, { label: 'Short rate', min: 0.02, max: 0.12, step: 0.005, value: 0.08, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility a year (basis points)', min: 0, max: 250, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const v = s.value / 1e4, Y = spots(r.value, 0, v, 30), u = r.value + v, d = r.value - v, p2x = (1 / (1 + u) + 1 / (1 + d)) / 2 / (1 + r.value);
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Maturity', format: n0 }, y: { domain: [Math.min(r.value - 0.004, ...Y) - 0.002, r.value + 0.003], label: 'Spot rate', format: p1 }, series: [{ type: 'hline', value: r.value, color: MUTED }, { type: 'line', data: Y.map((y, i) => [i + 1, y]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>2 years: <b>${p2(Y[1])}</b></span><span>10 years: <b>${p2(Y[9])}</b></span><span>30 years: <b>${p2(Y[29])}</b></span>`;
      explain(f.calc, [
        ['Price of the two-year zero (principal 1):', T`\frac{1}{${F(1 + r.value, 3)}}\left[\frac12\cdot\frac{1}{${F(1 + u, 4)}} + \frac12\cdot\frac{1}{${F(1 + d, 4)}}\right] = ${F(p2x, 6)}`],
        ['Without volatility:', T`\frac{1}{${F(1 + r.value, 3)}^2} = ${F((1 + r.value) ** -2, 6)}\ \text{(lower)}`],
        ['The average of the prices is higher than the price at the average rate. This is Jensen’s inequality, and the difference is the value of convexity. It grows with the square of volatility and strongly with maturity.', null],
      ]);
    }
    upd();
  }

  function vizCx(root) {
    const f = frame(root, 'Convexity advantage in numbers', 'Continuous approximation: effect on the yield of a zero-coupon bond.');
    const T0 = slider(f.ctr, { label: 'Maturity', min: 1, max: 30, step: 1, value: 20, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (bp a year)', min: 20, max: 200, step: 5, value: 95, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Yield change over the year (bp)', min: -300, max: 300, step: 10, value: 150, format: n0 }, upd);
    function upd() {
      const t = T0.value, v = s.value / 1e4, adv = t * t * v * v / 2, x = h.value / 1e4, X = linspace(-0.03, 0.03, 50), g = u => t * t * u * u / 2 - adv;
      draw(f.plot, { height: 190, x: { domain: [-0.03, 0.03], label: 'Yield change', format: p0 }, y: { domain: [-adv * 1.3 - 0.002, Math.max(0.01, t * t * 0.00045 * 1.05)], label: 'Convexity gain minus cost', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(u => [u, g(u)]), color: C1, width: 3 }, { type: 'points', data: [[x, g(x)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected convexity gain a year: <b>${p2(adv)}</b></span><span>At ${n0(h.value)} bp: gain <b>${p2(t * t * x * x / 2)}</b>, net <b>${h2(g(x))}</b></span>`;
      explain(f.calc, [
        ['Expected return from convexity (C = T² for zeros):', T`\tfrac12 C\sigma^2 = \tfrac12\cdot ${F(t, 0)}^2\cdot ${F(v, 4)}^2 = ${P(adv, 2)}`],
        ['The market is not giving it away: the yield is lower accordingly. Whoever buys long zeros bets on rates fluctuating more than the volatility contained in the price.', T`\text{Break-even: } |\Delta y| = \sigma = ${F(s.value, 0)}\text{ bp}`],
      ]);
    }
    upd();
  }

  function vizRp(root) {
    const f = frame(root, 'Risk premium', 'Two-year zero, held for one year. Short rate today and expected in a year is the same; it fluctuates by ± the step.');
    const r = slider(f.ctr, { label: 'Short rate', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (bp)', min: 0, max: 200, step: 10, value: 120, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Risk premium demanded (bp a year)', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const v = s.value / 1e4, l = k.value / 1e4, Pu = 1 / (1 + r.value + v), Pd = 1 / (1 + r.value - v), E = (Pu + Pd) / 2, P0 = E / (1 + r.value + l), y = P0 ** -0.5 - 1, y0 = (E / (1 + r.value)) ** -0.5 - 1, lam = (() => { let a = 0, b = 0.05; for (let i = 0; i < 60; i++) { const m = (a + b) / 2, q = (1 / (1 + r.value + m + v) + 1 / (1 + r.value + m - v)) / 2 / (1 + r.value); if (q > P0) a = m; else b = m; } return (a + b) / 2; })();
      f.plot.innerHTML = table(['', 'Price today', 'If the rate rises', 'If it falls', 'Expected return'], [['One-year zero', n4(1 / (1 + r.value)), '1.0000', '1.0000', p2(r.value)], ['Two-year zero', n4(P0), `${n4(Pu)} (${h2(Pu / P0 - 1)})`, `${n4(Pd)} (${h2(Pd / P0 - 1)})`, p2(E / P0 - 1)]], [1]);
      f.out.innerHTML = `<span>Two-year spot rate: <b>${p2(y)}</b> (without premium ${p2(y0)})</span>`;
      explain(f.calc, [
        ['Price with a premium for the risk of the first year:', T`P(2) = \frac{E[P_1]}{1 + ${F(r.value, 3)} + ${F(l, 4)}} = \frac{${F(E, 5)}}{${F(1 + r.value + l, 4)}} = ${F(P0, 5)}`],
        ['The same price results if one calculates without a premium, but with an expected rate next year that is higher by', T`${F(lam * 1e4, 1)}\text{ bp: this is the risk-neutral drift.}`],
        ['The premium for a bond is usually assumed to be proportional to its duration.', null],
      ]);
    }
    upd();
  }

  function vizAll(root) {
    const f = frame(root, 'The three forces together', 'Spot curve from a tree: true drift (expectations), risk premium as an additional drift, volatility.');
    const m = slider(f.ctr, { label: 'Expected change of the short rate a year (bp)', min: -30, max: 30, step: 1, value: 0, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Risk premium per year of duration (bp)', min: 0, max: 30, step: 1, value: 12, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (bp)', min: 0, max: 200, step: 5, value: 110, format: n0 }, upd);
    function upd() {
      const A = spots(0.04, m.value / 1e4, 0, 30), B = spots(0.04, (m.value + l.value) / 1e4, 0, 30), C = spots(0.04, (m.value + l.value) / 1e4, s.value / 1e4, 30), all = A.concat(B, C, 0.04), X = a => a.map((y, i) => [i + 1, y]), i = C.indexOf(Math.max(...C));
      draw(f.plot, { height: 230, x: { domain: [0, 30], label: 'Maturity', format: n0 }, y: { domain: [Math.min(...all) - 0.003, Math.max(...all) + 0.003], label: 'Spot rate', format: p1 }, legend: [{ label: 'expectations only', color: MUTED }, { label: '+ risk premium', color: C2 }, { label: '+ volatility (total)', color: C1 }], series: [{ type: 'line', data: X(A), color: MUTED, width: 2 }, { type: 'line', data: X(B), color: C2, width: 2 }, { type: 'line', data: X(C), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>10 years: <b>${p2(C[9])}</b> = expectations ${p2(A[9])} ${h2(B[9] - A[9])} premium ${h2(C[9] - B[9])} convexity</span><span>Highest at <b>${i + 1} years</b></span>`;
      explain(f.calc, [
        ['Approximation for small steps:', T`\hat r(T) \approx r_0 + \frac{(\mu + \lambda)T}{2} - \frac{\sigma^2T^2}{6}`],
        ['Premium grows linearly, convexity with the square: in the short range the premium dominates, at the very long end convexity. Hence the often observed hump at 20 to 25 years with falling rates afterwards.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/shortrate', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 12',
    title: 'The Evolution of Short Rates and the Shape of the Term Structure',
    lead: 'Why do ten-year loans usually cost more than one-year ones, and why does the curve often bend down again at thirty years? Three forces shape it: what the market expects, what it demands for risk, and what it pays for the advantage of convexity. This chapter takes them apart one after the other.',
    tex: T`\hat r(T) \approx r_0 + \frac{(\mu + \htmlClass{c-beta}{\lambda})\,T}{2} - \frac{\htmlClass{c-prem}{\sigma^2}\,T^2}{6}`,
    legend: [['c-beta', 'risk premium: raises long rates'], ['c-prem', 'variance: lowers very long rates']],
    story: [
      ['es-exp', '<circle cx="24" cy="32" r="12" fill="currentColor"/><path d="M44 32 C60 32 74 20 104 14 M44 32 H104 M44 32 C60 32 74 44 104 50" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="104" cy="14" r="6" fill="var(--hero-accent)"/>', 'Expectations', 'What will rates be?'],
      ['es-vol', '<path d="M12 8 C28 40 62 52 108 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M26 30 L88 53" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="57" cy="41" r="6" fill="var(--hero-accent)"/>', 'Volatility and convexity', 'Fluctuation has a value'],
      ['es-rp', '<path d="M12 52 H108" stroke="currentColor" stroke-width="5"/><path d="M12 52 L108 16" stroke="var(--hero-accent)" stroke-width="6"/>', 'Risk premium', 'Pay for uncertainty'],
      ['es-sh', '<path d="M12 50 C36 24 66 8 86 12 C98 14 104 18 110 22" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 56 H110 M12 56 V6" stroke="currentColor" stroke-width="4"/>', 'Curve shape', 'All three together'],
    ],
    secs: [
      ['es-theory', '0. Theory', 'Three forces', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Term structure</b><p>Spot rates by maturity.</p></div>
<div><b>Short rate</b><p>Rate for the shortest period of the model.</p></div>
<div><b>Expectations</b><p>Average forecast of future short rates.</p></div>
<div><b>Jensen’s inequality</b><p>For a convex function the average of values exceeds the value at the average.</p></div>
<div><b>Convexity</b><p>Curvature of price as a function of yield.</p></div>
<div><b>Risk premium</b><p>Additional expected return for interest rate risk.</p></div>
<div><b>Risk-neutral drift</b><p>Expected change plus risk premium.</p></div>
<div><b>Hump</b><p>Highest point of the curve at medium maturities.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Irving Fisher explained the curve through expectations, John Hicks in 1939 added the premium for lenders who commit themselves for a long time. Johan Jensen, a Danish telephone engineer and amateur mathematician, proved his inequality in 1906. That long bonds are paid for their convexity was only understood by traders in the 1980s, when 30-year zeros appeared. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: add up the effects</h3>
<p>One begins with a world without uncertainty; there the curve is an average of expected short rates. Then one allows fluctuation: prices rise because of convexity, and yields fall. Finally one makes investors risk-averse: prices fall, yields rise.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Constant volatility for all horizons.</b> In reality long-term expectations fluctuate less: convexity is overstated at the long end.</p>
<p><b>2. Constant risk premium.</b> It rises in uncertain times and may even be negative in a flight to safety.</p>
<p><b>3. Supply and demand play no role.</b> Central bank purchases or pension funds contradict this.</p>
</div>`],
      ['es-exp', '1. Expectations', 'What will rates be?', T`
<viz vizExp>`],
      ['es-vol', '2. Volatility and convexity', 'Fluctuation has a value', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Jensen</span>$$E\left[\frac{1}{1+r}\right] \gt \frac{1}{1 + E[r]}$$</div><div class="fcard"><span class="flabel">Convexity gain a year</span>$$\tfrac12\,C\,\sigma^2$$</div></div>
<viz vizVol>
<viz vizCx>
<table class="t"><thead><tr><th>The value of convexity grows with</th><th>How</th></tr></thead><tbody>
<tr><td>maturity</td><td>with about the square</td></tr>
<tr><td>volatility</td><td>with the square</td></tr>
<tr><td>yield</td><td>falls for coupon bonds if yields rise (duration becomes shorter)</td></tr>
</tbody></table>`],
      ['es-rp', '3. Risk premium', 'Pay for uncertainty', T`
<viz vizRp>`],
      ['es-sh', '4. Curve shape', 'All three together', T`
<viz vizAll>
<p>Continuous-time derivation and estimates from data: <a href="#/frm2mr/shape">Expectations, risk premium, convexity (new edition)</a>. CFA view: <a href="#/cfa2fi/term">The term structure</a>.</p>`],
      ['es-prac', 'In practice', 'Reading a steep curve', T`
<ol class="steps">
<li><b>Take the curve</b><span class="who">economist</span><p>2 years 3.4%, 10 years 4.3%, 30 years 4.5%.</p></li>
<li><b>Collect expectations</b><span class="who">economist</span><p>Survey: average short rate over ten years 3.6%.</p></li>
<li><b>Take volatility from options</b><span class="who">quant</span><p>95 bp a year.</p></li>
<li><b>Calculate convexity</b><span class="who">quant</span><p>10 years: about −0.10%, 30 years: −0.7% (with mean reversion).</p></li>
<li><b>Solve for the premium</b><span class="who">quant</span><p>10 years: 4.3 − 3.6 + 0.1 = 0.8%.</p></li>
<li><b>Compare historically</b><span class="who">economist</span><p>Average of ten years: 0.2%. Generous today.</p></li>
<li><b>Look for reasons</b><span class="who">economist</span><p>Heavy government borrowing, inflation risk.</p></li>
<li><b>Decide</b><span class="who">portfolio manager</span><p>Extend duration moderately.</p></li>
</ol>`],
    ],
    viz: { vizExp, vizVol, vizCx, vizRp, vizAll },
    qa: [
      ['What role do expectations play in the shape of the term structure?', 'Without uncertainty, spot rates are geometric averages of expected short rates. If rates are expected to rise, the curve rises; if they are expected to fall, it falls. In the short range expectations can be very specific, for example about central bank meetings. For the distant future one can only have a vague idea of a long-run level.', ['average of short rates', 'rise, fall', 'specific only in the short run']],
      ['How does volatility affect the term structure in a risk-neutral tree?', 'With constant expected short rate and rising volatility, long spot rates fall, because the price of a bond is a convex function of the rate: average of prices is higher than the price at the average rate. The effect is small for short maturities and grows with the square of maturity and volatility.', ['Jensen', 'long rates fall', 'T² and σ²']],
      ['Evaluate the influence of maturity, yield and volatility on convexity and its value.', 'Convexity increases approximately with the square of maturity and falls with a rising yield. Its expected value per year is half the convexity times the variance of yield changes. Investors pay for it with a lower yield; they gain if actual volatility exceeds that contained in the price.', ['maturity squared', '½Cσ²', 'paid through lower yield']],
      ['How is the price of a zero-coupon bond with a risk premium calculated?', 'One calculates the expected price at the end of the first period and discounts it at the short rate plus the risk premium. The expected return is then the short rate plus premium. The same price is obtained by raising the expected drift of the short rate: the risk-neutral process contains the premium as a drift.', ['E[P₁]/(1 + r + premium)', 'expected return', 'additional drift']],
      ['Why is the term structure often humped?', 'Because the risk premium grows about linearly with maturity, while the convexity effect increases with its square. In the short and medium range the premium prevails and the curve rises, at the very long end convexity prevails and it falls slightly.', ['linear versus quadratic', 'rising then falling']],
    ],
    probs: [
      ['Expectations (3 points)', 'One-year rates: 3% today, expected 4% and 5% in the next two years. Two and three-year spot rates without uncertainty?', [
        ['Two years', T`$$\sqrt{1.03\cdot 1.04} - 1 = 3.499\%$$`],
        ['Three years', T`$$(1.03\cdot 1.04\cdot 1.05)^{1/3} - 1 = 3.997\%$$`]]],
      ['Jensen (3 points)', 'Short rate 8%; in a year 9.5% or 6.5% with equal probability. Price and spot rate of the two-year zero (risk-neutral)? Effect of convexity?', [
        ['Expected price', T`$$\tfrac12\left(\tfrac{1}{1.095} + \tfrac{1}{1.065}\right) = 0.926105$$`],
        ['Price', T`$$0.857504$$`],
        ['Spot rate', T`$$0.857504^{-1/2} - 1 = 7.990\%:\ -1.0\ \text{bp}$$`]]],
      ['Convexity value (2 points)', '25-year zero, volatility 90 bp a year. Expected yearly gain from convexity? How much with 10 years?', [
        ['25 years', T`$$\tfrac12\cdot 625\cdot 0.009^2 = 2.53\%$$`],
        ['10 years', T`$$0.41\%$$`]]],
      ['Risk premium (3 points)', 'Short rate 5%, in a year 6.2% or 3.8%. Investors demand 0.30% for the two-year zero in the first year. Price, spot rate?', [
        ['Expected price', T`$$\tfrac12\left(\tfrac{1}{1.062} + \tfrac{1}{1.038}\right) = 0.952505$$`],
        ['Price', T`$$0.952505/1.053 = 0.904563$$`],
        ['Spot rate', T`$$5.143\%$$`]]],
      ['Combination (3 points)', 'r₀ = 4%, μ = 0, λ = 0.12% a year, σ = 1.1%. Approximate spot rates for 10 and 30 years? Where is the maximum?', [
        ['10 years', T`$$4 + 0.60 - 0.20 = 4.40\%$$`],
        ['30 years', T`$$4 + 1.80 - 1.815 = 3.99\%$$`],
        ['Maximum', T`$$T = \frac{3\lambda}{2\sigma^2} = \frac{0.0036}{0.000242} = 14.9\ \text{years}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Strategist Halvorsen looks at a curve with a short rate of 4.0%, ten years at 4.6% and thirty years at 4.3%. Surveys indicate that short rates are expected to stay at 4%. Interest rate volatility is 100 bp a year. A client concludes from the falling long end that “the market expects lower rates in twenty years”.</p>',
    mcq: [
      ['Case: the client’s conclusion is:', ['not compelling, since convexity also lowers very long rates', 'correct', 'correct, but only for zeros', 'impossible, as rates cannot fall'], 0, 'With expectations constant, the convexity effect is enough for a falling long end.'],
      ['Case: according to the approximation, the convexity effect at 10 years is about:', ['−0.17%', '−1.5%', '+0.17%', '−0.02%'], 0, 'σ²T²/6 = 0.0001 · 100 / 6 = 0.167%.'],
      ['Case: the implied risk premium λ from the ten-year rate is about:', ['0.15% per year of maturity', '0.06%', '0.60%', '0'], 0, '4.6 = 4.0 + 10λ/2 − 0.17, so λ = 0.153%.'],
      ['Case: if volatility rises to 150 bp, the 30-year rate would, all else equal:', ['fall', 'rise', 'stay the same', 'become equal to the short rate'], 0, 'Convexity becomes more valuable, investors accept a lower yield.'],
      ['Without uncertainty the two-year spot rate is:', ['the geometric average of today’s and next year’s one-year rate', 'the higher of the two', 'today’s rate', 'the sum'], 0, 'Investing twice for one year must give the same as once for two years.'],
      ['Jensen’s inequality implies for bond prices with uncertain rates:', ['the expected price is higher than the price at the expected rate', 'it is lower', 'both are equal', 'prices do not depend on rates'], 0, 'Because price is a convex function of the rate.'],
      ['The value of convexity rises with:', ['the square of volatility', 'the square root of volatility', 'falling maturity', 'rising yields'], 0, 'It is ½Cσ². Convexity itself falls when yields rise.'],
      ['A positive risk premium for interest rate risk means that long bonds:', ['have a higher expected return than short ones', 'have a lower yield', 'have no fluctuation', 'are always better'], 0, 'As compensation for greater price fluctuation. In a bad year they still lose more.'],
      ['In a risk-neutral tree the risk premium appears as:', ['an additional upward drift of the rate', 'a higher volatility', 'a higher probability of maturity', 'a lower starting rate'], 0, 'Bond prices are the same as if rates rose faster and nobody demanded a premium.'],
      ['Expected price in a year 0.96, short rate 3%, risk premium 0.5%. Price today:', ['0.9275', '0.9320', '0.9600', '0.9648'], 0, '0.96 / 1.035. Without the premium it would be 0.9320.'],
      ['Buying a very convex bond instead of a less convex one with the same duration pays off if:', ['rates fluctuate more than implied by prices', 'rates hardly move', 'the curve steepens slightly', 'volatility falls'], 0, 'Convexity costs yield each day and is earned back with large movements.'],
      ['A steep curve proves that the market expects rising rates:', ['no, it may also reflect a risk premium', 'yes, always', 'yes, if volatility is high', 'no, curves contain no expectations'], 0, 'Expectations and premium cannot be separated from the curve alone; surveys or models are necessary.'],
    ],
    sum: {
      formulas: [['spot rate', T`$r_0+\tfrac{(\mu+\lambda)T}{2}-\tfrac{\sigma^2T^2}{6}$`, 'approximation'], ['Jensen', T`$E[f(r)]>f(E[r])$`, 'f convex'], ['convexity', T`$\tfrac12C\sigma^2$`, 'expected gain a year'], ['price with premium', T`$\tfrac{E[P_1]}{1+r+\text{premium}}$`, '']],
      mistakes: [['Forward rates = expectations.', 'Also premium and convexity.'], ['Volatility raises all rates.', 'It lowers long ones.'], ['Convexity is free.', 'Paid with yield.'], ['Premium proportional to the root of maturity.', 'About linear with duration.']],
      terms: [['flight to safety', 'rush into government bonds in a crisis'], ['short rate', 'rate for the shortest period'], ['drift', 'average change per year'], ['inversion', 'falling curve'], ['break-even', 'point at which gain and cost are equal']],
      goals: [['Role of expectations', '<a href="#es-exp">Part 1</a>, T1, P1'], ['Volatility, Jensen, convexity', '<a href="#es-vol">Part 2</a>, T2, T3, P2, P3'], ['Price and return with risk premium', '<a href="#es-rp">Part 3</a>, T4, P4'], ['Combined shape', '<a href="#es-sh">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/termscience">The Science of Term Structure Models</a>. Next: <a href="#/frm2mr/drift">The Art of Term Structure Models: Drift</a>.',
    },
    defs: { rh: ['Spot rate for maturity T', ''], r0: ['Short rate today', ''], mu: ['Expected change of the short rate per year', ''], la: ['Risk premium, expressed as additional drift', ''], s: ['Volatility of the short rate a year', ''], T: ['Maturity in years', ''], C: ['Convexity', 'For a zero approximately T².'], E: ['Expected value', ''] },
    symbols: [[T`\hat r(T)`, 'rh'], [T`\hat r(3)`, 'rh'], ['r_0', 'r0'], [T`\mu`, 'mu'], [T`\lambda`, 'la'], [T`\sigma`, 's'], ['C', 'C'], ['E', 'E']],
    terms: [['mean reversion', 'Tendency to return to an average.'], ['duration', 'Sensitivity of the price to the yield in percent.'], ['zeros', 'Bonds without coupons.']],
  });
})();
