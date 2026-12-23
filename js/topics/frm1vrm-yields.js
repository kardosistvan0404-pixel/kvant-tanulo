/* FRM Part I · Valuation and Risk Models · Bond Yields and Return Calculations
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const pv = (c, n, y, f = 100) => { const q = 1 / (1 + y / 2); let s = 0; for (let i = 1; i <= Math.round(2 * n); i++) s += 50 * c * q ** i; return s + f * q ** Math.round(2 * n); };
  const solve = (g, a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; } return (a + b) / 2; };
  function vizReal(root) {
    const f = frame(root, 'Realised return: what was really earned?', 'Purchase at 98.00, coupon 5% semiannual, holding period one year.');
    const s = slider(f.ctr, { label: 'Sale price', min: 88, max: 108, step: 0.25, value: 99, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Reinvestment rate', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Financing rate (repo)', min: 0, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const v = s.value + 2.5 + 2.5 * (1 + r.value / 2), g = v / 98 - 1, h = 2 * (Math.sqrt(v / 98) - 1), n = v - 98 * (1 + c.value / 2) ** 2;
      f.plot.innerHTML = table(['', 'Amount'], [['Sale price', n3(s.value)], ['Second coupon', '2.500'], ['First coupon, reinvested', n3(2.5 * (1 + r.value / 2))], ['Final value', n3(v)], ['Loan of 98 with interest', n3(-98 * (1 + c.value / 2) ** 2)]], [3]);
      f.out.innerHTML = `<span>Gross return: <b>${p2(g)}</b> for the year, <b>${p2(h)}</b> semiannually compounded</span><span>Net of financing: <b>${s3(n)}</b> per 98 of borrowed money = <b>${p2(n / 98)}</b></span>`;
      explain(f.calc, [
        ['Gross:', T`\frac{${F(v, 3)}}{98} - 1 = ${PP(g, 2)}`],
        ['Net:', T`${F(v, 3)} - 98\left(1 + \frac{${F(c.value, 4)}}{2}\right)^2 = ${F(n, 3)}`],
        ['With semiannual compounding:', T`98\left(1 + \frac{h}{2}\right)^2 = ${F(v, 3)} \Rightarrow h = ${PP(h, 2)}`],
      ]);
    }
    upd();
  }
  const s3 = x => (x < -0.0005 ? '−' : x > 0.0005 ? '+' : '') + Math.abs(x).toFixed(3);

  const FW = [0.030, 0.034, 0.038, 0.042];
  const pfw = (c, sp, n = 4, F0 = FW) => { let d = 1, s = 0; for (let i = 0; i < n; i++) { d /= 1 + (F0[i] + sp) / 2; s += 50 * c * d; } return s + 100 * d; };
  function vizSpr(root) {
    const f = frame(root, 'Spread: the surcharge on all forward rates', 'Two-year bond; forward rates of the benchmark curve 3.0%, 3.4%, 3.8%, 4.2% per half-year period.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0.01, max: 0.09, step: 0.005, value: 0.05, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Market price', min: 92, max: 112, step: 0.1, value: 101, format: n1 }, upd);
    function upd() {
      const s = solve(x => pfw(c.value, x) - p.value, -0.15, 0.3), X = linspace(-0.03, 0.05, 40), y = solve(x => pv(c.value, 2, x) - p.value, -0.15, 0.3);
      draw(f.plot, { height: 190, x: { domain: [-0.03, 0.05], label: 'Spread', format: p0 }, y: { domain: [Math.min(pfw(c.value, 0.05), p.value) - 1, Math.max(pfw(c.value, -0.03), p.value) + 1], label: 'Price', format: n0 }, series: [{ type: 'hline', value: p.value, color: MUTED }, { type: 'line', data: X.map(x => [x, pfw(c.value, x)]), color: C1, width: 3 }, ...(s > -0.03 && s < 0.05 ? [{ type: 'points', data: [[s, p.value]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Price without spread: <b>${n3(pfw(c.value, 0))}</b></span><span>Spread: <b>${n1(s * 1e4)} bp</b></span><span>Yield to maturity: <b>${p2(y)}</b></span>`;
      explain(f.calc, [
        ['Find s so that:', T`P = \frac{c/2}{1+\frac{f_1+s}{2}} + \frac{c/2}{(1+\frac{f_1+s}{2})(1+\frac{f_2+s}{2})} + \dots = ${F(p.value, 1)}`],
        ['Positive spread: cheaper than the benchmark curve, because of default risk, low liquidity, or mispricing. Negative: dear.', null],
      ]);
    }
    upd();
  }

  function vizYtm(root) {
    const f = frame(root, 'Yield to maturity and the coupon effect', 'Spot curve rising or falling. Yield of bonds with the same maturity but different coupons.');
    const n = slider(f.ctr, { label: 'Years', min: 2, max: 30, step: 1, value: 15, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Slope of the spot curve', min: -0.03, max: 0.04, step: 0.0025, value: 0.03, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const s = t => 0.035 + b.value * (1 - Math.exp(-t / 5)), D = Array.from({ length: 2 * n.value }, (_, i) => (1 + s((i + 1) / 2) / 2) ** -(i + 1)), A = D.reduce((x, y) => x + y, 0), d = D[D.length - 1], pr = u => 50 * u * A + 100 * d, y = u => solve(x => pv(u, n.value, x) - pr(u), -0.02, 0.3), X = linspace(0, 0.12, 24), Y = X.map(y), par = 2 * (1 - d) / A;
      draw(f.plot, { height: 200, x: { domain: [0, 0.12], label: 'Coupon', format: p0 }, y: { domain: [Math.min(...Y) - 0.001, Math.max(...Y) + 0.001], label: 'Yield to maturity', format: p2 }, series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'points', data: [[c.value, y(c.value)]], color: C2, r: 7 }, { type: 'points', data: [[Math.min(0.12, par), y(par)]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(pr(c.value))}</b></span><span>Yield: <b>${p3(y(c.value))}</b></span><span>Zero-coupon bond: <b>${p3(Y[0])}</b> (= spot rate)</span><span>Par rate: <b>${p3(par)}</b></span>`;
      explain(f.calc, [
        ['The yield is a kind of average of the spot rates, weighted with payments. High coupons give more weight to early dates:', null],
        [b.value > 0 ? 'Rising curve: the higher the coupon, the lower the yield.' : b.value < 0 ? 'Falling curve: the higher the coupon, the higher the yield.' : 'Flat curve: all yields are equal.', null],
        ['Therefore the bond with the higher yield is not automatically the better buy. The three prices all come from the same curve and are all fair.', null],
      ]);
    }
    upd();
  }
  const p3 = x => (100 * x).toFixed(3) + '%';

  function vizAnn(root) {
    const f = frame(root, 'Annuity and perpetuity', 'Constant payments, half every six months.');
    const c = slider(f.ctr, { label: 'Payment a year', min: 1, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Yield (semiannual)', min: 0.01, max: 0.12, step: 0.0025, value: 0.05, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 60, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const g = t => c.value / y.value * (1 - (1 + y.value / 2) ** (-2 * t)), pp = c.value / y.value;
      draw(f.plot, { height: 180, x: { domain: [0, 60], label: 'Years', format: n0 }, y: { domain: [0, pp * 1.1], label: 'Value', format: n0 }, series: [{ type: 'hline', value: pp, color: C2 }, { type: 'line', data: linspace(0, 60, 60).map(t => [t, g(t)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, g(n.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Annuity: <b>${n2(g(n.value))}</b></span><span>Perpetuity: <b>${n2(pp)}</b></span>`;
      explain(f.calc, [
        ['Annuity:', T`\frac{c}{y}\left[1 - \frac{1}{(1 + y/2)^{2T}}\right] = \frac{${F(c.value, 1)}}{${F(y.value, 4)}}\left[1 - \frac{1}{${F(1 + y.value / 2, 5)}^{${F(2 * n.value, 0)}}}\right] = ${F(g(n.value), 2)}`],
        ['Perpetuity:', T`\frac{${F(c.value, 1)}}{${F(y.value, 4)}} = ${F(pp, 2)}`],
      ]);
    }
    upd();
  }

  function vizPnl(root) {
    const f = frame(root, 'Where does the profit come from?', 'Two-year bond with a 5% coupon, held for half a year. Benchmark forward rates 3.0 / 3.4 / 3.8 / 4.2%, spread at the beginning 50 bp.');
    let k = 'Forwards realised'; ['Forwards realised', 'Curve unchanged'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const h = slider(f.ctr, { label: 'Curve at the end shifted by (bp)', min: -100, max: 100, step: 5, value: 25, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Spread at the end (bp)', min: -50, max: 200, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      const p0x = pfw(0.05, 0.005), base = k === 'Forwards realised' ? FW.slice(1) : FW.slice(0, 3), p1 = pfw(0.05, 0.005, 3, base), act = FW.slice(1).map(x => x + h.value / 1e4), p2x = pfw(0.05, 0.005, 3, act), p3x = pfw(0.05, s.value / 1e4, 3, act), L = [p1 - p0x, p2x - p1, p3x - p2x, 2.5], S = L.reduce((a, b) => a + b, 0), m = Math.max(...L.map(Math.abs), 0.1);
      f.plot.innerHTML = table(['Component', 'Price from → to', 'Result'], [['Carry roll-down', `${n3(p0x)} → ${n3(p1)}`, s3(L[0])], ['Rate changes', `${n3(p1)} → ${n3(p2x)}`, s3(L[1])], ['Spread change', `${n3(p2x)} → ${n3(p3x)}`, s3(L[2])], ['Coupon (cash carry)', '', '+2.500'], ['Total', '', s3(S)]], [4]);
      f.out.innerHTML = `<span>Return for half a year: <b>${p2(S / p0x)}</b></span>`;
      explain(f.calc, [
        ['Step 1: only time passes; assumption about rates:', k === 'Forwards realised' ? T`\text{the forward rates come true: new curve } 3.4,\ 3.8,\ 4.2\%` : T`\text{the term structure stays the same: new curve } 3.0,\ 3.4,\ 3.8\%`],
        ['Step 2: rates as they actually are at the end, old spread. Step 3: new spread.', null],
        ['If forwards come true, the return for the period equals the short rate plus spread:', T`\frac{${F(pfw(0.05, 0.005, 3, FW.slice(1)), 3)} + 2.5}{${F(p0x, 3)}} - 1 = ${PP((pfw(0.05, 0.005, 3, FW.slice(1)) + 2.5) / p0x - 1, 3)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/yields', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 11',
    title: 'Bond Yields and Return Calculations',
    lead: 'A bond promises a yield and delivers a return, and the two are seldom the same. This chapter calculates what has really been earned, explains the spread over the curve, warns against the yield to maturity as a yardstick, and breaks a profit down until it is clear whether it was skill, time or luck.',
    tex: T`P = \sum_{k}\frac{c/2}{\left(1+\frac{\htmlClass{c-beta}{y}}{2}\right)^k} + \frac{100}{\left(1+\frac{\htmlClass{c-beta}{y}}{2}\right)^{2T}}\qquad y \approx \text{curve} + \htmlClass{c-prem}{s}`,
    legend: [['c-beta', 'yield to maturity'], ['c-prem', 'spread over the curve']],
    story: [
      ['yl-real', '<circle cx="24" cy="32" r="13" fill="currentColor"/><path d="M42 32 H70 M60 22 L71 32 L60 42" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="94" cy="32" r="18" fill="var(--hero-accent)"/>', 'Realised return', 'Gross and net'],
      ['yl-spr', '<path d="M12 52 C40 42 74 36 108 34" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 32 C40 22 74 16 108 14" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M60 22 V38" stroke="currentColor" stroke-width="3"/>', 'Spreads', 'The surcharge'],
      ['yl-ytm', '<path d="M12 10 C30 34 60 48 108 54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="46" cy="38" r="7" fill="var(--hero-accent)"/>', 'Yield to maturity', 'An average with pitfalls'],
      ['yl-dec', '<rect x="14" y="36" width="20" height="20" fill="currentColor"/><rect x="38" y="24" width="20" height="14" fill="var(--hero-accent)"/><rect x="62" y="24" width="20" height="8" fill="currentColor"/><rect x="86" y="12" width="20" height="44" fill="currentColor"/>', 'Decomposition of returns', 'Time, rates, spread'],
    ],
    secs: [
      ['yl-theory', '0. Theory', 'Promise and delivery', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Gross return</b><p>Without financing costs.</p></div>
<div><b>Net return</b><p>After the cost of borrowed money.</p></div>
<div><b>Yield to maturity (YTM)</b><p>Single rate at which the payments give the price.</p></div>
<div><b>Spread</b><p>Constant added to all benchmark rates.</p></div>
<div><b>Coupon effect</b><p>Yields differ by coupon at the same maturity.</p></div>
<div><b>Carry roll-down</b><p>Price change from the passing of time.</p></div>
<div><b>Pull to par</b><p>Price approaches 100 as maturity nears.</p></div>
<div><b>Attribution</b><p>Breaking profit down into causes.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before computers, traders used yield books: tables with thousands of prices, published by the Financial Publishing Company of Boston. This is where the habit of comparing bonds by yield originated. Sidney Homer and Martin Leibowitz of Salomon Brothers warned in 1972 in “Inside the Yield Book” that the yield is only earned if every coupon can be reinvested at the same rate. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: separate causes</h3>
<p>One changes one thing at a time and revalues in between: first only time passes, then rates change, then the spread. The sum of the steps is the total profit, and each step has a responsible person.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. YTM: hold until maturity, reinvest coupons at the same yield, no default.</b> Otherwise the realised return differs.</p>
<p><b>2. Carry roll-down depends on what “nothing changes” means:</b> forwards come true, or the curve stays the same. Always say which.</p>
<p><b>3. The order of steps</b> slightly influences the components.</p>
</div>`],
      ['yl-real', '1. Realised return', 'Gross and net', T`
<div class="fgrid"><div class="fcard"><span class="flabel">One period</span>$$R = \frac{P_1 + c/2 - P_0}{P_0}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Several periods</span>$$P_0\left(1+\tfrac{h}{2}\right)^{n} = \text{final value incl. reinvested coupons}$$</div></div>
<viz vizReal>`],
      ['yl-spr', '2. Spreads', 'The surcharge', T`
<viz vizSpr>`],
      ['yl-ytm', '3. Yield to maturity', 'An average with pitfalls', T`
<table class="t"><thead><tr><th>Price</th><th>Relation</th><th>Over time with unchanged yield</th></tr></thead><tbody>
<tr><td>Premium (above 100)</td><td>coupon &gt; yield</td><td>falls towards 100</td></tr>
<tr><td>Par</td><td>coupon = yield</td><td>remains 100</td></tr>
<tr><td>Discount</td><td>coupon &lt; yield</td><td>rises towards 100</td></tr>
</tbody></table>
<viz vizYtm>
<viz vizAnn>
<p>Japanese bonds use a simple yield: (coupon + yearly price gain to maturity) ÷ price. Yields for bills and bonds of different conventions: <a href="#/cfa1fi/yields">Yield measures</a>.</p>`],
      ['yl-dec', '4. Decomposition of returns', 'Time, rates, spread', T`
<viz vizPnl>
<table class="t"><thead><tr><th>Assumption for carry roll-down</th><th>Consequence</th></tr></thead><tbody>
<tr><td>Forward rates are realised</td><td>all bonds (without spread) earn the short rate: no maturity is better</td></tr>
<tr><td>Term structure unchanged</td><td>with a rising curve long bonds earn more, by rolling down the curve</td></tr>
<tr><td>Yields unchanged</td><td>return equals YTM</td></tr>
</tbody></table>
<p>If realised rates turn out lower than the forward rates of the beginning, whoever bought long gains, regardless of whether rates rose or fell.</p>`],
      ['yl-prac', 'In practice', 'Explaining the daily result of a bond desk', T`
<ol class="steps">
<li><b>Positions of yesterday</b><span class="who">systems</span><p>Exactly as at close of business.</p></li>
<li><b>Let one day pass</b><span class="who">product control</span><p>Yesterday’s curve, new date: carry roll-down.</p></li>
<li><b>Insert new rates</b><span class="who">product control</span><p>Benchmark curve by maturity.</p></li>
<li><b>Insert new spreads</b><span class="who">product control</span><p>By issuer.</p></li>
<li><b>Add new trades</b><span class="who">product control</span><p>Separately: trading margin.</p></li>
<li><b>Determine the residual</b><span class="who">product control</span><p>Total minus explained; tolerance 5%.</p></li>
<li><b>Investigate</b><span class="who">trader and control</span><p>A large residual: wrong price, forgotten position or model error.</p></li>
<li><b>Sign</b><span class="who">trader</span><p>Every day, before trading begins.</p></li>
</ol>`],
    ],
    viz: { vizReal, vizSpr, vizYtm, vizAnn, vizPnl },
    qa: [
      ['Distinguish gross from net realised return and describe their calculation over several periods.', 'The gross return compares the final value, consisting of sale price, coupons and interest on reinvested coupons, with the purchase price. The net return deducts the cost of borrowed money, for example through a repo. For several periods one looks for the rate which, compounded semiannually, turns the purchase price into the final value.', ['coupons reinvested', 'minus financing', 'compounded rate']],
      ['What is the spread of a bond, and how is it determined?', 'It is the constant amount that must be added to all benchmark forward (or spot) rates so that discounted payments equal the market price. One finds it by trial. It expresses compensation for default risk and lower liquidity, or shows that the bond is cheap or dear compared with the curve.', ['constant surcharge', 'solve numerically', 'credit, liquidity, mispricing']],
      ['Explain yield to maturity and the coupon effect.', 'YTM is the single rate at which the present value of all payments equals the price. It is a complicated average of spot rates. For bonds of equal maturity it depends on the coupon if the curve is not flat: with a rising curve bonds with high coupons have lower yields, because more value lies on early, low-rate dates. A higher yield is therefore no proof of a better bond.', ['single rate', 'average of spot rates', 'rising curve: higher coupon, lower yield']],
      ['How is the profit of a bond position decomposed?', 'First one lets only time pass, under an assumption on rates, usually that forwards are realised: carry roll-down. Then the actual benchmark rates at the end are inserted with the old spread: rate change. Then the new spread: spread change. Together with coupons received this gives the total profit.', ['time', 'rates', 'spread']],
      ['Compare common assumptions for carry roll-down and their consequences.', 'If forward rates are realised, every bond without spread earns the short-term rate, so that maturities do not differ. If the term structure stays the same, bonds roll down a rising curve to lower yields and gain additionally. If yields stay the same, the return equals the yield to maturity. The choice changes the split between carry and rate effect, not the total.', ['forwards: short rate', 'unchanged curve: roll-down gain', 'unchanged yield: YTM']],
    ],
    probs: [
      ['Realised return (4 points)', 'Purchase 98.00, coupon 5% semiannual, sale after a year at 99.00, reinvestment at 4%. Gross return; net return with financing at 4.5% semiannual?', [
        ['Final value', T`$$99 + 2.5 + 2.5\cdot 1.02 = 104.05$$`],
        ['Gross', T`$$104.05/98 - 1 = 6.17\%$$`],
        ['Loan', T`$$98\cdot 1.0225^2 = 102.460$$`],
        ['Net', T`$$1.590/98 = 1.62\%$$`]]],
      ['Price and yield (3 points)', 'Three-year bond, coupon 6%, yield 5% (semiannual). Price? In a year with the same yield?', [
        ['Today', T`$$\frac{6}{0.05}\left(1 - 1.025^{-6}\right) + 100\cdot 1.025^{-6} = 102.754$$`],
        ['In a year', T`$$101.881:\ \text{pull to par}$$`]]],
      ['Perpetuity and annuity (3 points)', 'Payment 6 a year, half-yearly, yield 5%. Perpetuity? Annuity over 20 years?', [
        ['Perpetuity', T`$$120$$`],
        ['Annuity', T`$$120\left(1 - 1.025^{-40}\right) = 75.31$$`]]],
      ['Spread (3 points)', 'One-year bond, coupon 4%, forward rates 3.0% and 3.4%, spread 80 bp. Price?', [
        ['Factors', T`$$\frac{1}{1.019} = 0.98135;\quad \frac{0.98135}{1.021} = 0.96117$$`],
        ['Price', T`$$2\cdot 0.98135 + 102\cdot 0.96117 = 100.002$$`]]],
      ['Decomposition (4 points)', 'Prices of a bond: beginning 101.40; end with old curve assumption and old spread 101.10; with actual rates 100.35; with the actual spread as well 100.10. Coupon 2.50. Components and total?', [
        ['Carry roll-down', T`$$-0.30$$`],
        ['Rates', T`$$-0.75$$`],
        ['Spread', T`$$-0.25$$`],
        ['Total', T`$$-1.30 + 2.50 = 1.20$$`]]],
    ],
    mcq: [
      ['A bond trades above par. Its yield to maturity is:', ['below the coupon', 'above the coupon', 'equal to the coupon', 'negative'], 0, 'One pays more than one gets back at the end; this loss reduces the return.'],
      ['With a rising spot curve and the same maturity, a high-coupon bond has:', ['a lower yield than a low-coupon bond', 'a higher yield', 'the same yield', 'no yield'], 0, 'A larger part of its value comes from early dates with low rates.'],
      ['YTM equals the realised return if:', ['one holds to maturity and reinvests coupons at the YTM', 'one sells after a year', 'rates rise', 'coupons are spent'], 0, 'Both conditions are needed. A zero-coupon bond requires only the first.'],
      ['A perpetuity pays 5 a year; the yield is 4%. Price:', ['125', '100', '80', '20'], 0, '5 / 0.04. The principal is never repaid.'],
      ['If forward rates are realised, the half-year return on a default-free bond equals:', ['the initial short rate for the half-year', 'its yield to maturity', 'its coupon', 'zero'], 0, 'This holds for every maturity. Longer bonds are only better if actual rates end up below forwards.'],
      ['The spread of a bond is negative. This suggests that it is:', ['dear compared with the benchmark curve', 'cheap', 'in default', 'a zero-coupon bond'], 0, 'One has to discount at lower rates than the benchmark in order to reach the high market price.'],
      ['Net realised return takes into account in addition:', ['financing costs', 'taxes of the issuer', 'the rating', 'the duration'], 0, 'If the purchase was made with borrowed money, interest on it must be deducted.'],
      ['Yield unchanged over the year. A discount bond’s price:', ['rises towards par', 'falls', 'stays the same', 'jumps to 100 immediately'], 0, 'The price gain makes up for the coupon that is too low. This is the pull to par.'],
      ['Purchase 100, coupon 3 after half a year, price then 98.5. Gross half-year return:', ['1.5%', '3.0%', '−1.5%', '4.5%'], 0, '(98.5 + 3 − 100) / 100.'],
      ['In a P&L decomposition the rate change effect is measured:', ['with the initial spread unchanged', 'with the new spread', 'without the passing of time', 'from the coupon alone'], 0, 'Only one variable may change per step. The spread follows in the next one.'],
      ['Under the assumption of an unchanged, rising term structure, carry roll-down for a long bond is:', ['higher than under realised forwards', 'lower', 'always zero', 'equal to the spread'], 0, 'The bond gets shorter and is valued with lower rates, while with realised forwards rates rise.'],
      ['An investor compares two bonds by YTM only. The mistake is that YTM:', ['depends on coupon and curve shape', 'ignores the price', 'cannot be calculated', 'is always too low'], 0, 'Two fairly priced bonds may have different yields. Comparing spreads to the same curve is better.'],
    ],
    sum: {
      formulas: [['return', T`$\tfrac{P_1+c/2-P_0}{P_0}$`, 'half-year'], ['annuity', T`$\tfrac cy[1-(1+\tfrac y2)^{-2T}]$`, ''], ['perpetuity', T`$c/y$`, ''], ['P&L', 'carry roll-down + rates + spread + coupon', '']],
      mistakes: [['Highest YTM = best bond.', 'Coupon effect and risk.'], ['YTM = expected return.', 'Only under strict conditions.'], ['Carry roll-down without stating the assumption.', 'Forwards or unchanged curve.'], ['Net return without reinvested coupons.', 'Belongs in the final value.']],
      terms: [['pull to par', 'approach to 100'], ['roll-down', 'gain from a rising curve'], ['repo rate', 'cost of financing a bond'], ['residual', 'unexplained part of the result'], ['benchmark curve', 'reference curve']],
      goals: [['Gross and net realised returns', '<a href="#yl-real">Part 1</a>, T1, P1'], ['Spread', '<a href="#yl-spr">Part 2</a>, T2, P4'], ['YTM, annuity, perpetuity, coupon effect', '<a href="#yl-ytm">Part 3</a>, T3, P2, P3'], ['Decomposition, carry roll-down', '<a href="#yl-dec">Part 4</a>, T4, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/rates">Interest Rates</a>. Next: <a href="#/frm1vrm/duration">Applying Duration, Convexity and DV01</a>.',
    },
    defs: { P: ['Price', ''], c: ['Yearly coupon', ''], y: ['Yield to maturity', 'Semiannual compounding.'], s: ['Spread', ''], T: ['Maturity in years', ''], R: ['Return of the period', ''], h: ['Realised return, semiannually compounded', ''], f: ['Forward rate of the benchmark curve', ''] },
    symbols: [['P', 'P'], ['P_0', 'P'], ['P_1', 'P'], ['c', 'c'], ['y', 'y'], ['s', 's'], ['R', 'R']],
    terms: [['product control', 'Department that checks the traders’ results independently.'], ['basis point', 'One hundredth of a percentage point.'], ['spot rates', 'Rates for a single payment at a certain date.']],
  });
})();
