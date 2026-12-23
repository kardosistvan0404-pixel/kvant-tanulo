/* FRM Part II · Market Risk · Expectations, Risk Premium, Convexity and the Shape of the Curve
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const fw = (r0, l, s, T) => r0 + l * T - s * s * T * T / 2, sy = (r0, l, s, T) => r0 + l * T / 2 - s * s * T * T / 6;
  function vizExp(root) {
    const f = frame(root, 'Certain future: forwards are future short rates', 'The central bank path is known. Forward and spot curve result from it.');
    const a = slider(f.ctr, { label: 'Short rate today', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Long-run level', min: 0, max: 0.08, step: 0.0025, value: 0.025, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Years to cover half the distance', min: 0.5, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    function upd() {
      const k = Math.LN2 / h.value, X = linspace(0.01, 15, 60), g = t => b.value + (a.value - b.value) * Math.exp(-k * t), y = t => b.value + (a.value - b.value) * (1 - Math.exp(-k * t)) / k / t, all = X.flatMap(t => [g(t), y(t)]);
      draw(f.plot, { height: 190, x: { domain: [0, 15], label: 'Years', format: n0 }, y: { domain: [Math.max(0, Math.min(...all) - 0.005), Math.max(...all) + 0.005], label: 'Rate', format: p1 }, legend: [{ label: 'expected short rate = forward rate', color: C2 }, { label: 'spot rate', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, g(t)]), color: C2, width: 3 }, { type: 'line', data: X.map(t => [t, y(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>5 years: forward <b>${p2(g(5))}</b>, spot <b>${p2(y(5))}</b></span><span>${a.value > b.value ? 'Inverted curve: falling rates expected' : a.value < b.value ? 'Rising curve: rising rates expected' : 'Flat'}</span>`;
      explain(f.calc, [
        ['The spot rate is the average of forward rates up to T:', T`y(T) = \frac1T\int_0^Tf(s)\,ds`],
        ['Without uncertainty all bonds earn the same over each period: today’s short rate.', null],
      ]);
    }
    upd();
  }

  function vizJen(root) {
    const f = frame(root, 'Jensen’s inequality by hand', 'The rate for one year is high or low with equal probability.');
    const m = slider(f.ctr, { label: 'Average rate', min: 0.02, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Deviation up and down', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Length of the period (years)', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const g = r => Math.exp(-r * t.value), X = linspace(-0.08, 0.22, 60), u = m.value + s.value, d = m.value - s.value, E = (g(u) + g(d)) / 2, r = -Math.log(E) / t.value;
      draw(f.plot, { height: 210, x: { domain: [-0.08, 0.22], label: 'Rate (continuous)', format: p0 }, y: { domain: [0, Math.max(1.2, g(d) * 1.1)], label: 'Price of 1', format: n1 }, series: [{ type: 'line', data: X.map(x => [x, Math.min(g(x), Math.max(1.2, g(d) * 1.1))]), color: C1, width: 3 }, { type: 'line', data: [[d, g(d)], [u, g(u)]], color: MUTED, width: 2, dash: true }, { type: 'points', data: [[m.value, g(m.value)]], color: C1, r: 6 }, { type: 'points', data: [[m.value, E]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Average of prices: <b>${n4(E)}</b></span><span>Price at the average rate: <b>${n4(g(m.value))}</b></span><span>Equivalent rate: <b>${p2(r)}</b> instead of ${p2(m.value)}</span>`;
      explain(f.calc, [
        ['Average of the two prices (red point on the chord):', T`\tfrac12\left(e^{-${F(u, 3)}\cdot ${F(t.value, 0)}} + e^{-(${F(d, 3)})\cdot ${F(t.value, 0)}}\right) = ${F(E, 4)} \gt ${F(g(m.value), 4)}`],
        ['The chord lies above the curve: fluctuation raises the price and lowers the yield, here by', T`${F((m.value - r) * 1e4, 0)}\text{ bp}`],
      ]);
    }
    upd();
  }

  function vizRet(root) {
    const f = frame(root, 'Where does the return of a bond come from?', 'Decomposition over a month: carry (forward rate), rate change, convexity.');
    const y = slider(f.ctr, { label: 'Forward rate for the maturity', min: 0.01, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    const D = slider(f.ctr, { label: 'Duration', min: 1, max: 25, step: 0.5, value: 7, format: n1 }, upd);
    const C = slider(f.ctr, { label: 'Convexity', min: 5, max: 600, step: 5, value: 60, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Yield change (bp)', min: -100, max: 100, step: 5, value: 15, format: s0 }, upd);
    function upd() {
      const u = h.value / 1e4, a = y.value / 12, b = -D.value * u, c = 0.5 * C.value * u * u, v = [a, b, c, a + b + c], mx = Math.max(...v.map(Math.abs), 0.002);
      f.plot.innerHTML = bars([['Carry', a, C1], ['Yield change', b, C2], ['Convexity', c, C4], ['Together', a + b + c, MUTED]].map(([l, x, col]) => ({ label: l, off: x < 0 ? 50 + 50 * x / mx : 50, w: 50 * Math.abs(x) / mx, color: col, text: (x < 0 ? '−' : '+') + (Math.abs(x) * 100).toFixed(3) + '%' })));
      f.out.innerHTML = `<span>Return for the month: <b>${h2(a + b + c)}</b></span>`;
      explain(f.calc, [
        ['Decomposition:', T`\frac{\Delta P}{P} = \frac{${F(y.value, 4)}}{12} - ${F(D.value, 1)}\cdot ${FP(u, 4)} + \frac{${F(C.value, 0)}}{2}\cdot ${FP(u, 4)}^2 = ${F((a + b + c) * 100, 3)}\%`],
        ['Convexity always helps, whichever way yields move, but over a month usually only by hundredths of a percent.', null],
      ]);
    }
    upd();
  }

  function vizSh(root) {
    const f = frame(root, 'Risk premium in proportion to duration', 'Expected return of zero-coupon bonds: short rate + λ × duration. One line for all bonds.');
    const r = slider(f.ctr, { label: 'Short rate', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'λ (bp per year of duration)', min: -10, max: 40, step: 1, value: 12, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility (bp a year)', min: 40, max: 200, step: 5, value: 95, format: n0 }, upd);
    const D = slider(f.ctr, { label: 'Duration of the bond', min: 1, max: 25, step: 0.5, value: 7, format: n1 }, upd);
    function upd() {
      const v = s.value / 1e4, L = l.value / 1e4, X = [0, 25], e = r.value + L * D.value, all = X.map(d => r.value + L * d);
      draw(f.plot, { height: 180, x: { domain: [0, 0.25 * Math.ceil(100 * v * 25 / 25) * 1.0 + 0.01], label: 'Volatility of the return', format: p0 }, y: { domain: [Math.min(...all, 0) - 0.002, Math.max(...all) + 0.01], label: 'Expected return', format: p1 }, series: [{ type: 'line', data: X.map(d => [d * v, r.value + L * d]), color: C1, width: 3 }, { type: 'points', data: [2, 5, 10, 20].map(d => [d * v, r.value + L * d]), color: MUTED, r: 5 }, { type: 'points', data: [[D.value * v, e]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected return: <b>${p2(e)}</b></span><span>Volatility: <b>${p1(D.value * v)}</b></span><span>Sharpe ratio: <b>${(L < 0 ? '−' : '') + n3(Math.abs(L / v))}</b>, equal for all maturities</span>`;
      explain(f.calc, [
        ['Expected return:', T`${F(r.value, 4)} + ${FP(L, 4)}\cdot ${F(D.value, 1)} = ${P(e, 2)}`],
        ['Sharpe ratio:', T`\frac{\lambda D}{\sigma D} = \frac{\lambda}{\sigma} = \frac{${F(l.value, 0)}}{${F(s.value, 0)}} = ${F(L / v, 3)}`],
        ['With a single source of risk, all bonds must offer the same compensation per unit of risk; otherwise one could combine them into an arbitrage.', null],
      ]);
    }
    upd();
  }

  function vizAll(root) {
    const f = frame(root, 'Three forces, one curve', 'Forward curve with constant expected short rate, premium and convexity (no mean reversion).');
    const r = slider(f.ctr, { label: 'Expected short rate', min: 0.02, max: 0.06, step: 0.0025, value: 0.04, format: p2 }, upd);
    const l = slider(f.ctr, { label: 'λ (bp a year)', min: 0, max: 30, step: 1, value: 12, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility σ (bp)', min: 30, max: 140, step: 5, value: 100, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Maturity examined', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const L = l.value / 1e4, v = s.value / 1e4, X = linspace(0, 30, 60), g = T0 => fw(r.value, L, v, T0), all = X.flatMap(x => [g(x), r.value + L * x, sy(r.value, L, v, x)]), Ts = L / v / v;
      draw(f.plot, { height: 230, x: { domain: [0, 30], label: 'Maturity', format: n0 }, y: { domain: [Math.min(...all) - 0.003, Math.max(...all) + 0.003], label: 'Rate', format: p1 }, legend: [{ label: 'expectation', color: MUTED }, { label: '+ premium', color: C4 }, { label: 'forward rate', color: C2 }, { label: 'spot rate', color: C1 }], series: [{ type: 'hline', value: r.value, color: MUTED }, { type: 'line', data: X.map(x => [x, r.value + L * x]), color: C4, width: 2 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, sy(r.value, L, v, x)]), color: C1, width: 3 }, ...(Ts < 30 && Ts > 0 ? [{ type: 'vline', value: Ts, color: MUTED }] : [])] });
      f.out.innerHTML = `<span>At ${n0(t.value)} years: forward <b>${(g(t.value) < 0 ? '−' : '') + p2(Math.abs(g(t.value)))}</b>, spot <b>${p2(sy(r.value, L, v, t.value))}</b></span><span>Peak of the forward curve: <b>${n1(Ts)} years</b></span>`;
      explain(f.calc, [
        ['Forward rate:', T`${F(r.value, 4)} + ${F(L, 4)}\cdot ${F(t.value, 0)} - \tfrac12\cdot ${F(v, 4)}^2\cdot ${F(t.value, 0)}^2 = ${P(g(t.value), 2)}`],
        ['Peak, where the additional premium equals the additional convexity:', T`\lambda = \sigma^2T^* \Rightarrow T^* = \frac{${F(L, 4)}}{${F(v, 4)}^2} = ${F(Ts, 1)}`],
        ['The curve rises and falls although nobody expects a change in rates.', null],
      ]);
    }
    upd();
  }

  function vizBe(root) {
    const f = frame(root, 'Is buying convexity worthwhile?', 'Barbell against bullet with equal duration: more convexity, less yield.');
    const c = slider(f.ctr, { label: 'Additional convexity', min: 20, max: 400, step: 10, value: 120, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Yield given up (bp a year)', min: 1, max: 40, step: 1, value: 8, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Actual volatility (bp a year)', min: 0, max: 200, step: 5, value: 90, format: n0 }, upd);
    function upd() {
      const b = Math.sqrt(2 * y.value / 1e4 / c.value), X = linspace(0, 0.02, 50), g = v => c.value * v * v / 2 - y.value / 1e4;
      draw(f.plot, { height: 180, x: { domain: [0, 200], label: 'Actual volatility (bp)', format: n0 }, y: { domain: [-y.value / 1e4 * 1.2, Math.max(0.002, g(0.02) * 1.05)], label: 'Advantage a year', format: p1 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(v => [v * 1e4, g(v)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, g(s.value / 1e4)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Break-even volatility: <b>${n0(b * 1e4)} bp</b></span><span>Advantage: <b>${h2(g(s.value / 1e4))}</b> a year</span>`;
      explain(f.calc, [
        ['Gain from convexity against yield given up:', T`\tfrac12\cdot ${F(c.value, 0)}\cdot\sigma^2 = ${F(y.value / 1e4, 4)} \Rightarrow \sigma = ${F(b * 1e4, 0)}\text{ bp}`],
        ['Buying convexity is therefore a bet on volatility, similar to a purchased option.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/shape', level: 'F2',
    kicker: 'FRM Part II · Market Risk · New reading',
    title: 'Expectations, Risk Premium, Convexity and the Shape of the Curve',
    lead: 'A rising yield curve: does the market expect rising rates? Not necessarily. The curve is the sum of three forces, and whoever sees only one draws the wrong conclusion. This newer version of the topic breaks down not only the curve but also the return of each bond, and shows when it pays to buy convexity.',
    tex: T`f(T) \approx E[r_T] + \htmlClass{c-beta}{\lambda T} - \htmlClass{c-prem}{\tfrac12\sigma^2T^2}`,
    legend: [['c-beta', 'risk premium: linear'], ['c-prem', 'convexity: quadratic']],
    story: [
      ['sp-exp', '<path d="M10 14 C34 18 50 44 110 48" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="34" cy="22" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="38" r="6" fill="var(--hero-accent)"/><circle cx="88" cy="46" r="6" fill="var(--hero-accent)"/>', 'Expectations', 'The path of the central bank'],
      ['sp-cvx', '<path d="M12 8 C28 42 60 52 108 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M20 24 L92 53" stroke="var(--hero-accent)" stroke-width="4"/>', 'Convexity', 'The chord lies above'],
      ['sp-rp', '<path d="M12 54 L108 10" stroke="var(--hero-accent)" stroke-width="6"/><circle cx="36" cy="43" r="5" fill="currentColor"/><circle cx="60" cy="32" r="5" fill="currentColor"/><circle cx="84" cy="21" r="5" fill="currentColor"/>', 'Risk premium', 'One line for all bonds'],
      ['sp-all', '<path d="M10 48 C34 20 60 8 78 18 C92 26 100 40 110 54" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 48 H110" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Combined effect', 'A hump without expectations'],
    ],
    secs: [
      ['sp-theory', '0. Theory', 'Reading a curve correctly', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Forward rate f(T)</b><p>Rate agreed today for a short period in T years.</p></div>
<div><b>Expected short rate</b><p>Mean forecast for the same period.</p></div>
<div><b>λ</b><p>Risk premium per unit of duration.</p></div>
<div><b>Convexity effect</b><p>Reduction in the forward rate by uncertainty.</p></div>
<div><b>Carry</b><p>Return if nothing changes.</p></div>
<div><b>Sharpe ratio</b><p>Excess return per unit of volatility.</p></div>
<div><b>Barbell, bullet</b><p>Short and long bonds, or only medium ones.</p></div>
<div><b>Term premium</b><p>Another name for the risk premium of long bonds.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>John Maynard Keynes suspected in 1930 that forward prices contain compensation for risk. In 2005 Alan Greenspan called it a “conundrum” that long rates fell while the central bank raised short ones; the explanation given later was a falling, at times negative term premium. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: only the sum can be seen</h3>
<p>The market shows f(T), not its components. Expectations are obtained from surveys or models, convexity from option volatility, and the rest is the premium. Every estimate of the premium is therefore as good as the model.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. No mean reversion</b> in the simple formulas. With it, the convexity effect at long maturities is much smaller than 3.6% at 30 years.</p>
<p><b>2. One source of risk,</b> therefore the same Sharpe ratio for all bonds.</p>
<p><b>3. Constant λ and σ.</b> Both change, sometimes suddenly.</p>
</div>
<p>First introduction with trees: <a href="#/frm2mr/shortrate">Evolution of short rates</a>.</p>`],
      ['sp-exp', '1. Expectations', 'The path of the central bank', T`
<viz vizExp>`],
      ['sp-cvx', '2. Convexity', 'The chord lies above', T`
<viz vizJen>
<h3>How large is the effect?</h3>
<p>Without mean reversion the integral of the short rate up to T has the variance σ²T³/3. For a normally distributed X, E[e^(−X)] = e^(−E[X] + ½Var(X)): the variance <b>raises</b> the price. This gives:</p>
<table class="t"><thead><tr><th>σ = 90 bp</th><th>2 years</th><th>10 years</th><th>30 years</th></tr></thead><tbody>
<tr><td>Forward rate, ½σ²T²</td><td>1.6 bp</td><td>40.5 bp</td><td>364.5 bp</td></tr>
<tr><td>Spot rate, σ²T²/6</td><td>0.5 bp</td><td>13.5 bp</td><td>121.5 bp</td></tr>
</tbody></table>
<viz vizBe>`],
      ['sp-rp', '3. Risk premium', 'One line for all bonds', T`
<viz vizSh>
<viz vizRet>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Return of a zero-coupon bond</span>$$\frac{dP}{P} = f(T)\,dt - D\,dr + \tfrac12C\sigma^2dt,\qquad E\left[\frac{dP}{P}\right] = (r_0 + \lambda D)\,dt$$</div></div>
<p>The premium can be <b>negative</b>: if long government bonds gain in crises, they work like insurance, and investors pay for this.</p>`],
      ['sp-all', '4. Combined effect', 'A hump without expectations', T`
<viz vizAll>`],
      ['sp-prac', 'In practice', 'Estimating the term premium', T`
<ol class="steps">
<li><b>Take the forward curve</b><span class="who">economist</span><p>Ten-year point 4.70%.</p></li>
<li><b>Ask for expectations</b><span class="who">economist</span><p>Survey: long-run short rate 3.4%.</p></li>
<li><b>Calculate convexity</b><span class="who">quant</span><p>With mean reversion: 0.25%.</p></li>
<li><b>Solve</b><span class="who">quant</span><p>4.70 − 3.4 + 0.25 = 1.55% premium.</p></li>
<li><b>Compare models</b><span class="who">quant</span><p>Published estimates: 0.7 to 1.3%.</p></li>
<li><b>Convert to λ</b><span class="who">quant</span><p>About 12 bp per year of duration, Sharpe ratio 0.12.</p></li>
<li><b>Allocate</b><span class="who">investor</span><p>Extend duration by one year.</p></li>
<li><b>State the uncertainty</b><span class="who">economist</span><p>±0.5 percentage points because of the survey alone.</p></li>
</ol>`],
    ],
    viz: { vizExp, vizJen, vizBe, vizSh, vizRet, vizAll },
    qa: [
      ['What are the three components of the forward rate?', 'The expected short rate at that time, a risk premium that increases about in proportion to maturity, and a deduction for convexity, half the variance times the square of maturity. The market only shows the sum. A rising curve may thus be caused by rising expected rates or merely by a premium.', ['expectation', '+λT', '−½σ²T²']],
      ['Why does volatility lower long rates?', 'The price of a bond is a convex function of the rate. With uncertain rates, the average of prices is higher than the price at the average rate, according to Jensen’s inequality. A higher price means a lower yield. The variance of the accumulated rate grows with the cube of maturity, so the effect is important only for long bonds.', ['convex price', 'Jensen', 'long maturities']],
      ['Decompose the return of a bond.', 'The return consists of carry, that is, the forward rate for the maturity times time, minus duration times rate change, plus half the convexity times the squared rate change. In expectation the result is the short rate plus λ times duration: higher convexity is not a free gain, since bonds with it have lower forward rates.', ['carry', '−DΔr', '+½CΔr²']],
      ['Why do all bonds in this model have the same Sharpe ratio?', 'There is a single source of risk. The excess return is λ times duration, and volatility of the return is σ times duration, so the ratio is λ/σ for each bond. If one bond offered more, one could buy it and sell another in proportion to duration and earn a riskless profit.', ['one source of risk', 'λ/σ', 'otherwise arbitrage']],
      ['Does an inverted curve prove that a recession is coming?', 'No. An inverted curve may reflect expectations of falling rates, which often accompany recessions. But a negative term premium and the convexity effect also pull the long end down. Therefore one must first estimate premium and convexity before inferring expectations.', ['expected cuts possible', 'negative premium', 'convexity']],
    ],
    probs: [
      ['Forward curve (4 points)', 'Expected short rate always 4%, λ = 12 bp a year, σ = 100 bp. Forward rates for 5, 10, 20 and 30 years? Peak?', [
        ['5', T`$$4 + 0.60 - 0.125 = 4.475\%$$`],
        ['10', T`$$4 + 1.20 - 0.50 = 4.70\%$$`],
        ['20', T`$$4 + 2.40 - 2.00 = 4.40\%$$`],
        ['30', T`$$4 + 3.60 - 4.50 = 3.10\%$$`],
        ['Peak', T`$$0.0012/0.0001 = 12\ \text{years}$$`]]],
      ['Jensen (2 points)', 'One-year rate 2% or 8% (annual compounding), equally likely. Expected price of 1? Equivalent rate?', [
        ['Price', T`$$\tfrac12\left(\tfrac{1}{1.02} + \tfrac{1}{1.08}\right) = 0.95316$$`],
        ['Rate', T`$$4.91\%:\ 9\ \text{bp below the average}$$`]]],
      ['Return (3 points)', 'Duration 7, convexity 60, forward rate 4.5%. Over a month yields rise by 15 bp. Return?', [
        ['Carry', T`$$0.375\%$$`],
        ['Duration', T`$$-1.050\%$$`],
        ['Convexity', T`$$0.007\%$$`],
        ['Together', T`$$-0.668\%$$`]]],
      ['Expected return (2 points)', 'Short rate 3.5%, λ = 12 bp, σ = 95 bp. Expected return for duration 7? Sharpe ratio?', [
        ['Return', T`$$3.5 + 0.84 = 4.34\%$$`],
        ['Sharpe', T`$$12/95 = 0.126$$`]]],
      ['Break-even volatility (2 points)', 'A barbell has 120 more convexity and yields 8 bp less. From which volatility does it pay off?', [
        ['Equation', T`$$\tfrac12\cdot 120\cdot\sigma^2 = 0.0008$$`],
        ['σ', T`$$36.5\ \text{bp a year}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Fund manager Da Silva sees a forward curve that rises from 3.0% (today) to 4.1% in ten years and falls to 3.6% in 25 years. Surveys show a constant expected short rate of 3.0%. Volatility is 80 bp a year. The manager is offered a barbell with 200 more convexity than a bullet of the same duration, at 10 bp less yield.</p>',
    mcq: [
      ['Case: the convexity effect on the ten-year forward rate (simple formula) is:', ['−0.32%', '−0.11%', '−0.80%', '+0.32%'], 0, '½ · 0.008² · 100 = 0.0032. The value 0.11% is that of the spot rate.'],
      ['Case: the risk premium in the ten-year forward rate is thus about:', ['1.42%', '1.10%', '0.78%', '0.32%'], 0, '4.1 = 3.0 + premium − 0.32. Ignoring convexity one would arrive at 1.10%.'],
      ['Case: the break-even volatility of the barbell is:', ['32 bp', '80 bp', '10 bp', '100 bp'], 0, '√(2 · 0.001/200) = 0.0032.'],
      ['Case: with an actual volatility of 80 bp the barbell gains per year relative to the bullet about:', ['0.54%', '0.64%', '−0.10%', '0.10%'], 0, '½ · 200 · 0.008² = 0.64%, minus 0.10% yield. In reality yields do not all move in parallel, which reduces this advantage.'],
      ['With certain knowledge of the future, the forward rate equals:', ['the future short rate', 'the spot rate', 'the average of all rates', 'today’s short rate'], 0, 'Otherwise a riskless profit would be possible.'],
      ['The risk premium of the forward rate increases with maturity:', ['about linearly', 'quadratically', 'not at all', 'exponentially'], 0, 'It is proportional to duration. The convexity effect grows quadratically.'],
      ['A negative term premium is plausible if long bonds:', ['gain in crises and thus act as insurance', 'are illiquid', 'have low convexity', 'have high inflation risk'], 0, 'Investors then accept a lower return for the protection.'],
      ['Two bonds in a one-factor model have durations of 3 and 12. Their Sharpe ratios are:', ['equal', 'in a ratio of 1 to 4', 'in a ratio of 4 to 1', 'not comparable'], 0, 'Premium and volatility both quadruple.'],
      ['A buyer of convexity earns more than expected if:', ['actual volatility exceeds that contained in prices', 'rates stay constant', 'the curve is steep', 'duration is zero'], 0, 'As with a purchased option.'],
      ['The forward curve peaks at T* = λ/σ². If volatility doubles, T* becomes:', ['a quarter', 'half', 'double', 'four times as large'], 0, 'The convexity effect quadruples and prevails earlier.'],
      ['The expected return of a bond with duration 5, short rate 2%, λ = 20 bp is:', ['3.0%', '2.2%', '2.0%', '7.0%'], 0, '2 + 5 · 0.20.'],
      ['Why does every estimate of the term premium depend on a model?', ['Because only the sum of the components is observable', 'Because premiums are secret', 'Because bonds are not traded', 'Because volatility is zero'], 0, 'Expectations must be estimated separately, by a survey or a model.'],
    ],
    sum: {
      formulas: [['forward', T`$E[r_T]+\lambda T-\tfrac12\sigma^2T^2$`, ''], ['spot', T`$r_0+\tfrac{\lambda T}{2}-\tfrac{\sigma^2T^2}{6}$`, ''], ['peak', T`$T^*=\lambda/\sigma^2$`, ''], ['Sharpe', T`$\lambda/\sigma$`, 'all bonds']],
      mistakes: [['Forward rate = forecast.', 'Plus premium, minus convexity.'], ['Forward effect used for spot rates.', '1/2 versus 1/6.'], ['Convexity = extra return.', 'Paid by lower carry.'], ['Premium always positive.', 'Can be negative.']],
      terms: [['conundrum', 'puzzle of falling long rates 2005'], ['chord', 'straight line between two points on a curve'], ['term premium', 'risk premium for long maturities'], ['duration', 'price sensitivity'], ['mean reversion', 'return to the average']],
      goals: [['Role of expectations', '<a href="#sp-exp">Part 1</a>, T1, T5'], ['Convexity, Jensen', '<a href="#sp-cvx">Part 2</a>, T2, P2, P5'], ['Premium and return', '<a href="#sp-rp">Part 3</a>, T3, T4, P3, P4'], ['Combined effect', '<a href="#sp-all">Part 4</a>, P1']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2mr/arbtrees">Arbitrage Pricing With Term Structure Models</a>. Next: <a href="#/frm2mr/gaussplus">The Vasicek and Gauss+ Models</a>.',
    },
    defs: { f: ['Forward rate for time T', ''], y: ['Spot rate for maturity T', ''], E: ['Expected short rate at time T', ''], l: ['Risk premium per unit of duration', ''], s: ['Volatility of the short rate a year', ''], D: ['Duration', ''], C: ['Convexity', ''], P: ['Price of the bond', ''], r0: ['Short rate today', ''], Ts: ['Maturity of the peak', ''] },
    symbols: [['f(T)', 'f'], ['y(T)', 'y'], ['E[r_T]', 'E'], [T`\lambda`, 'l'], [T`\sigma`, 's'], ['D', 'D'], ['C', 'C'], ['P', 'P'], ['r_0', 'r0'], ['T^*', 'Ts']],
    terms: [['bullet', 'Bonds concentrated at one maturity.'], ['barbell', 'Combination of short and long bonds.'], ['inverted curve', 'Long rates below short rates.']],
  });
})();
