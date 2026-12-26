/* FRM Part I · Financial Markets and Products · Interest Rate Futures
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDay(root) {
    const f = frame(root, 'Day counts and accrued interest', 'Coupon 6%, paid on 1 March and 1 September. Principal 100.');
    let k = 'Actual/actual (Treasury)'; ['Actual/actual (Treasury)', '30/360 (corporate)', 'Actual/360 (money market)'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const d = slider(f.ctr, { label: 'Settlement: days after 1 March', min: 0, max: 183, step: 1, value: 124, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Quoted (clean) price', min: 85, max: 115, step: 0.25, value: 98.5, format: n2 }, upd);
    function upd() {
      const D = new Date(Date.UTC(2027, 2, 1 + d.value)), mo = D.getUTCMonth() - 2, th = 30 * mo + Math.min(D.getUTCDate(), 30) - 1, a = k[0] === '3' ? 6 * th / 360 : k.includes('360') ? 6 * d.value / 360 : 3 * d.value / 184, dd = D.toISOString().slice(0, 10);
      f.plot.innerHTML = table(['Convention', 'Days', 'Accrued interest'], [['Actual/actual', `${n0(d.value)} of 184`, n4(3 * d.value / 184)], ['30/360', `${n0(th)} of 180`, n4(6 * th / 360)], ['Actual/360', `${n0(d.value)} of 360`, n4(6 * d.value / 360)]], [k[0] === '3' ? 1 : k.includes('360') ? 2 : 0]);
      f.out.innerHTML = `<span>Settlement: <b>${dd}</b></span><span>Accrued: <b>${n4(a)}</b></span><span>Cash (dirty) price: <b>${n4(q.value + a)}</b></span>`;
      explain(f.calc, [
        ['Accrued interest:', k[0] === '3' ? T`6\cdot\frac{${F(th, 0)}}{360} = ${F(a, 4)}` : k.includes('360') ? T`6\cdot\frac{${F(d.value, 0)}}{360} = ${F(a, 4)}` : T`3\cdot\frac{${F(d.value, 0)}}{184} = ${F(a, 4)}`],
        ['Cash price = quoted price + accrued interest:', T`${F(q.value, 2)} + ${F(a, 4)} = ${F(q.value + a, 4)}`],
        ['A curiosity: between 28 February and 1 March a corporate bond earns three days of interest, a Treasury only one.', null],
      ]);
    }
    upd();
  }

  function vizBill(root) {
    const f = frame(root, 'Treasury bills: discount rate, not yield', 'Principal 100.');
    const q = slider(f.ctr, { label: 'Quoted discount rate', min: 0.5, max: 10, step: 0.05, value: 4.8, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Days to maturity', min: 7, max: 364, step: 1, value: 91, format: n0 }, upd);
    function upd() {
      const Y = 100 - q.value * n.value / 360, a = (100 / Y - 1) * 365 / n.value * 100;
      f.plot.innerHTML = bars([{ label: 'Quoted discount rate', w: q.value * 7, color: MUTED, text: n2(q.value) + '%' }, { label: 'True yield (365 days, simple)', w: a * 7, color: C1, text: n2(a) + '%' }]);
      f.out.innerHTML = `<span>Cash price: <b>${n4(Y)}</b></span><span>Yield: <b>${n3(a)}%</b></span>`;
      explain(f.calc, [
        ['Price:', T`Y = 100 - \frac{P\,n}{360} = 100 - \frac{${F(q.value, 2)}\cdot ${F(n.value, 0)}}{360} = ${F(Y, 4)}`],
        ['Yield:', T`\left(\frac{100}{${F(Y, 4)}} - 1\right)\cdot\frac{365}{${F(n.value, 0)}} = ${F(a, 3)}\%`],
        ['The true yield is higher for two reasons: interest refers to the lower amount invested, and to 365 instead of 360 days.', null],
      ]);
    }
    upd();
  }

  const cf = (c, y) => c / 2 * (1 - 1.03 ** (-2 * y)) / 0.03 + 100 * 1.03 ** (-2 * y), bp = (c, y, r) => c / 2 * (1 - (1 + r / 2) ** (-2 * y)) / (r / 2) + 100 * (1 + r / 2) ** (-2 * y);
  function vizCtd(root) {
    const f = frame(root, 'Cheapest to deliver', 'The seller of the futures may choose between four bonds. Delivery soon, so accrued interest is ignored.');
    const r = slider(f.ctr, { label: 'Yield of all bonds', min: 0.02, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Additional yield per 10 years of maturity', min: -0.005, max: 0.01, step: 0.0005, value: 0, format: p2 }, upd);
    const B = [['Bond A', 3, 16], ['Bond B', 5, 18], ['Bond C', 4, 24], ['Bond D', 7, 20]];
    function upd() {
      const L = B.map(b => { const p = bp(b[1], b[2], r.value + g.value * (b[2] - 16) / 10), k = cf(b[1], b[2]) / 100; return [...b, p, k, p / k]; }), F0 = Math.min(...L.map(x => x[5])), i = L.findIndex(x => x[5] === F0);
      f.plot.innerHTML = table(['', 'Coupon, years', 'Price', 'Conversion factor', 'Price ÷ factor', 'Cost at delivery'], L.map(x => [x[0], `${x[1]}%, ${x[2]}`, n2(x[3]), n4(x[4]), n2(x[5]), n2(x[3] - F0 * x[4])]), [i]);
      f.out.innerHTML = `<span>Cheapest to deliver: <b>${L[i][0]}</b></span><span>Futures price near delivery: <b>${n2(F0)}</b></span>`;
      explain(f.calc, [
        [`Conversion factor of ${L[i][0]} = value at a yield of 6% (semiannual), divided by 100:`, T`${F(L[i][4], 4)}`],
        ['Minimise:', T`\text{price} - \text{futures}\cdot\text{factor} = ${F(L[i][3], 2)} - ${F(F0, 2)}\cdot ${F(L[i][4], 4)} = 0`],
        ['Below 6% yield bonds with a high coupon and short maturity tend to be the cheapest, above it those with a low coupon and long maturity. A rising yield curve favours long maturities.', null],
      ]);
    }
    upd();
  }

  function vizTb(root) {
    const f = frame(root, 'Theoretical price of a Treasury bond futures', 'The cheapest bond pays 6 every half-year; the last coupon was 60 days ago, the next follows in 122 days, delivery in 270 days, i.e. 148 days after that coupon (183-day period).');
    const q = slider(f.ctr, { label: 'Quoted price of the bond', min: 90, max: 200, step: 0.5, value: 165, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate (continuous)', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Conversion factor', min: 0.8, max: 1.7, step: 0.01, value: 1.6, format: n2 }, upd);
    function upd() {
      const c = q.value + 6 * 60 / 182, I = 6 * Math.exp(-r.value * 122 / 365), Fc = (c - I) * Math.exp(r.value * 270 / 365), Fq = Fc - 6 * 148 / 183;
      f.plot.innerHTML = table(['Step', 'Value'], [['1. Cash price of the bond', n3(c)], ['2. Present value of the coupon', n3(I)], ['3. Cash futures price for this bond', n3(Fc)], ['4. minus accrued interest at delivery', n3(Fq)], ['5. divided by conversion factor', n3(Fq / k.value)]], [4]);
      f.out.innerHTML = `<span>Quoted futures price: <b>${n2(Fq / k.value)}</b></span>`;
      explain(f.calc, [
        ['Cash price:', T`${F(q.value, 1)} + 6\cdot\frac{60}{182} = ${F(c, 3)}`],
        ['Cost of carry:', T`(${F(c, 3)} - ${F(I, 3)})\,e^{${F(r.value, 3)}\cdot 0.7397} = ${F(Fc, 3)}`],
        ['Back to a quoted price:', T`\frac{${F(Fc, 3)} - 6\cdot\tfrac{148}{183}}{${F(k.value, 2)}} = ${F(Fq / k.value, 2)}`],
        ['The options of the seller (choice of bond, choice of day, wild card in the afternoon) make the real price a little lower.', null],
      ]);
    }
    upd();
  }

  function vizConv(root) {
    const f = frame(root, 'Convexity adjustment', 'Futures rate minus forward rate for a three-month period, rates with normal fluctuation σ.');
    const t = slider(f.ctr, { label: 'Start of the period (years)', min: 0.25, max: 10, step: 0.25, value: 6, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'σ of the short rate a year', min: 0, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    const q = slider(f.ctr, { label: 'Futures quotation', min: 90, max: 99.5, step: 0.05, value: 95.2, format: n2 }, upd);
    function upd() {
      const g = x => s.value ** 2 * x * (x + 0.25) / 2, X = linspace(0, 10, 40), R = (100 - q.value) / 100, m = Math.max(g(10) * 1e4, 1);
      draw(f.plot, { height: 190, x: { domain: [0, 10], label: 'Years until the period begins', format: n0 }, y: { domain: [0, m * 1.1], label: 'Adjustment (bp)', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, g(x) * 1e4]), color: C1, width: 3 }, { type: 'points', data: [[t.value, g(t.value) * 1e4]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Futures rate: <b>${p2(R)}</b></span><span>Adjustment: <b>${n1(g(t.value) * 1e4)} bp</b></span><span>Forward rate: <b>${(100 * (R - g(t.value))).toFixed(3)}%</b></span>`;
      explain(f.calc, [
        ['Adjustment:', T`\tfrac12\sigma^2T_1T_2 = \tfrac12\cdot ${F(s.value, 3)}^2\cdot ${F(t.value, 2)}\cdot ${F(t.value + 0.25, 2)} = ${F(g(t.value), 6)}`],
        ['Reasons: futures are settled daily and gains can be invested at high rates when rates rise; in addition, the FRA pays only at the end. Therefore the forward rate is lower.', null],
        ['One contract refers to 1 million for three months; one basis point is worth', T`1{,}000{,}000\cdot 0.0001\cdot 0.25 = 25`],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Duration-based hedge', 'Bond portfolio of 10 million; futures on 100,000 of principal.');
    const D = slider(f.ctr, { label: 'Duration of the portfolio', min: 1, max: 15, step: 0.1, value: 6.8, format: n1 }, upd);
    const Fp = slider(f.ctr, { label: 'Futures price', min: 80, max: 130, step: 0.5, value: 112, format: n1 }, upd);
    const Df = slider(f.ctr, { label: 'Duration of the cheapest bond', min: 4, max: 16, step: 0.1, value: 9.2, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Yield change: portfolio', min: -0.02, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Yield change: futures bond', min: -0.02, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    function upd() {
      const V = Fp.value * 1000, N = Math.round(1e7 * D.value / (V * Df.value)), x = -1e7 * D.value * a.value, y = N * V * Df.value * b.value, k = 100 / 3.2e6;
      f.plot.innerHTML = table(['', 'Change'], [['Portfolio', s0(x)], [`Futures (${n0(N)} sold)`, s0(y)], ['Together', s0(x + y)]], [2]);
      f.out.innerHTML = `<span>Contracts to be sold: <b>${n0(N)}</b></span><span>Result: <b>${s0(x + y)}</b></span>`;
      explain(f.calc, [
        ['Number:', T`N^* = \frac{P\,D_P}{V_F\,D_F} = \frac{10{,}000{,}000\cdot ${F(D.value, 1)}}{${F(V, 0)}\cdot ${F(Df.value, 1)}} \approx ${F(N, 0)}`],
        ['The hedge only works if both yields change equally. Move the last two sliders separately: a non-parallel shift, different convexities, credit spreads or a change of the cheapest bond remain unhedged.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1fmp/ratefutures', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 19',
    title: 'Interest Rate Futures',
    lead: 'Interest rate futures are traded in larger amounts than all other futures. Their difficulty lies not in theory but in habits: discount rates that are not yields, prices without accrued interest, bonds of which the seller may choose the cheapest. Once these are understood, a whole portfolio can be hedged with a single number.',
    tex: T`N^* = \frac{\htmlClass{c-beta}{P\,D_P}}{\htmlClass{c-prem}{V_F\,D_F}}`,
    legend: [['c-beta', 'sensitivity of the portfolio'], ['c-prem', 'sensitivity of one contract']],
    story: [
      ['rf-day', '<rect x="22" y="12" width="76" height="46" fill="none" stroke="currentColor" stroke-width="5"/><path d="M22 24 H98" stroke="currentColor" stroke-width="5"/><path d="M34 34 H42 M54 34 H62 M74 34 H82 M34 46 H42" stroke="currentColor" stroke-width="6"/><path d="M54 46 H82" stroke="var(--hero-accent)" stroke-width="7"/>', 'Day counts', 'How long is a month?'],
      ['rf-tbond', '<rect x="12" y="34" width="20" height="22" fill="currentColor"/><rect x="38" y="24" width="20" height="32" fill="currentColor"/><rect x="64" y="42" width="20" height="14" fill="var(--hero-accent)"/><rect x="90" y="30" width="18" height="26" fill="currentColor"/><path d="M74 10 V34 M66 26 L74 36 L82 26" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Treasury futures', 'The cheapest is delivered'],
      ['rf-sofr', '<text x="60" y="40" font-size="26" text-anchor="middle" fill="currentColor" font-weight="700">100−R</text><path d="M20 52 H100" stroke="var(--hero-accent)" stroke-width="5"/>', 'SOFR futures', 'Rate as a price'],
      ['rf-hedge', '<path d="M12 16 L58 32 L108 50" stroke="currentColor" stroke-width="5" fill="none"/><path d="M12 50 L58 32 L108 16" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Duration hedging', 'One number for the portfolio'],
    ],
    secs: [
      ['rf-theory', '0. Theory', 'Habits of the bond market', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Day count</b><p>Rule for counting days in interest calculations.</p></div>
<div><b>Clean price</b><p>Quoted price without accrued interest.</p></div>
<div><b>Dirty price</b><p>Amount actually paid.</p></div>
<div><b>Conversion factor</b><p>Makes different bonds comparable at delivery.</p></div>
<div><b>Cheapest to deliver</b><p>Bond the seller will choose.</p></div>
<div><b>Futures rate</b><p>100 minus the quotation.</p></div>
<div><b>Convexity adjustment</b><p>Difference between futures and forward rate.</p></div>
<div><b>Hedge ratio</b><p>Number of contracts for protection.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Richard Sandor designed the first interest rate futures in Chicago in 1975, on mortgages; Treasury bond futures followed in 1977. The conversion factor was his solution to the problem that no single bond is large enough to exclude a squeeze. Eurodollar futures (1981) were the first with cash settlement and became the most traded contract in the world; in 2023 they were converted to SOFR. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: translate everything into cash</h3>
<p>Quoted prices are conventions. For pricing one first converts into money that really flows (dirty price), calculates cost of carry, and at the end translates back into a quotation.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The cheapest bond is known.</b> It may change with yields; the hedge then changes its duration abruptly.</p>
<p><b>2. All yields change by the same amount.</b> The duration-based hedge depends on this.</p>
<p><b>3. The seller’s options have no value.</b> In reality they make the futures a little cheaper.</p>
</div>`],
      ['rf-day', '1. Day counts', 'How long is a month?', T`
<viz vizDay>
<viz vizBill>
<p>Treasury bonds are quoted in dollars and thirty-seconds: 98-16 means 98.50.</p>`],
      ['rf-tbond', '2. Treasury futures', 'The cheapest is delivered', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Seller receives</span>$$\text{futures}\cdot CF + \text{accrued}$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Cheapest to deliver</span>$$\min\,(\text{quoted price} - \text{futures}\cdot CF)$$</div><div class="fcard"><span class="flabel">Cost of carry (cash prices)</span>$$F_0 = (S_0 - I)\,e^{rT}$$</div></div>
<table class="t"><thead><tr><th>Contract</th><th>Deliverable</th></tr></thead><tbody>
<tr><td>Bond</td><td>remaining maturity 15 to 25 years</td></tr>
<tr><td>Ultra bond</td><td>above 25 years</td></tr>
<tr><td>10-year note</td><td>6.5 to 10 years</td></tr>
<tr><td>5-year, 2-year note</td><td>about 5 and 2 years</td></tr>
</tbody></table>
<viz vizCtd>
<viz vizTb>`],
      ['rf-sofr', '3. SOFR futures', 'Rate as a price', T`
<table class="t"><thead><tr><th></th><th>Eurodollar futures (until 2023)</th><th>Three-month SOFR futures</th></tr></thead><tbody>
<tr><td>Rate</td><td>three-month LIBOR, known at the beginning of the period</td><td>daily compounded SOFR, known at the end</td></tr>
<tr><td>Quotation</td><td>100 − rate</td><td>100 − rate</td></tr>
<tr><td>Value of a basis point</td><td>25 dollars</td><td>25 dollars</td></tr>
<tr><td>Long position gains if</td><td>rates fall</td><td>rates fall</td></tr>
</tbody></table>
<viz vizConv>
<p>With futures rates corrected in this way the zero curve can be extended to about two to five years:</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Next zero rate from the forward rate</span>$$R_{i+1} = \frac{F_i(T_{i+1}-T_i) + R_iT_i}{T_{i+1}}$$</div></div>`],
      ['rf-hedge', '4. Duration hedging', 'One number for the portfolio', T`
<viz vizHedge>
<p>Who needs which side? Whoever owns bonds fears rising rates and sells futures. Whoever will invest later, or expects to buy bonds, fears falling rates and buys. The contract should have a duration similar to that of the portfolio. Forwards on bonds and their CFA treatment: <a href="#/cfa2der/commitments">Forward commitments</a>.</p>`],
      ['rf-prac', 'In practice', 'An insurer hedges an issue in three months', T`
<ol class="steps">
<li><b>State the exposure</b><span class="who">treasurer</span><p>Issue of 50 million, ten years, duration at issue 7.8.</p></li>
<li><b>Direction</b><span class="who">treasurer</span><p>Rising rates hurt: sell futures.</p></li>
<li><b>Choose the contract</b><span class="who">trader</span><p>10-year note, month after the issue date.</p></li>
<li><b>Determine the cheapest bond</b><span class="who">trader</span><p>Duration 6.1, factor 0.86.</p></li>
<li><b>Calculate the number</b><span class="who">trader</span><p>50 million · 7.8 / (110,000 · 6.1) = 581.</p></li>
<li><b>Name what remains</b><span class="who">risk manager</span><p>The company’s own spread is not hedged.</p></li>
<li><b>Daily</b><span class="who">operations</span><p>Margin; recalculate if the cheapest bond changes.</p></li>
<li><b>Close out on the day of issue</b><span class="who">trader</span><p>Gain or loss is spread over the term of the bond.</p></li>
</ol>`],
    ],
    viz: { vizDay, vizBill, vizCtd, vizTb, vizConv, vizHedge },
    qa: [
      ['Name the day count conventions in the US and their effects.', 'Treasury bonds use actual/actual within the coupon period, corporate and municipal bonds 30/360, and money market instruments actual/360. The same coupon therefore yields different accrued interest on the same day; between the end of February and 1 March, a corporate bond earns three days. In the money market a 360-day year means slightly more interest than quoted.', ['actual/actual', '30/360', 'actual/360']],
      ['What are conversion factor and cheapest-to-deliver bond?', 'The conversion factor is the price that the bond would have per unit of principal with a yield of 6%. The seller receives futures price times factor plus accrued interest. Since the factor corrects only roughly, one bond is the cheapest: the one with the lowest difference between quoted price and futures price times factor. High yields favour low coupons and long maturities.', ['price at 6%', 'seller chooses', 'minimise price − futures × CF']],
      ['Describe the calculation of the theoretical Treasury bond futures price.', 'One takes the quoted price of the cheapest bond, adds accrued interest, subtracts the present value of coupons before delivery, and lets the rest grow at the risk-free rate until delivery. From this cash futures price one subtracts accrued interest on the delivery day and divides by the conversion factor.', ['dirty price', 'minus coupons, grow', 'minus accrued, divide by CF']],
      ['Why is the futures rate higher than the forward rate?', 'Futures are settled daily. The holder of a short position gains when rates rise and can invest at high rates, and pays when rates are low; this advantage raises the futures rate. In addition the FRA pays at the end of the period. The convexity adjustment grows with variance and approximately with the square of time; under a year it is negligible.', ['daily settlement', 'payment date', 'grows with time squared']],
      ['Explain the duration-based hedge ratio and its limits.', 'One sells as many contracts as needed for the change in value of the futures to offset that of the portfolio: P·D_P divided by V_F·D_F. This assumes that yields change equally. In practice the curve twists, convexities differ, the cheapest bond changes, and credit spreads are not covered. Therefore key rate methods complete it.', ['P·D_P / (V_F·D_F)', 'parallel shift', 'convexity, CTD, spread']],
    ],
    probs: [
      ['Accrued interest (3 points)', 'Corporate and Treasury bond, each with a 6% coupon on 1 March and 1 September, quoted 98.50, settlement on 3 July. Cash prices? (Actual: 124 of 184 days.)', [
        ['Treasury', T`$$98.5 + 3\cdot\tfrac{124}{184} = 100.5217$$`],
        ['Corporate', T`$$98.5 + 6\cdot\tfrac{122}{360} = 100.5333$$`]]],
      ['Treasury bill (2 points)', '91 days, quoted 4.80. Price and true yield (365 days, simple)?', [
        ['Price', T`$$100 - 4.8\cdot\tfrac{91}{360} = 98.7867$$`],
        ['Yield', T`$$\left(\tfrac{100}{98.7867}-1\right)\tfrac{365}{91} = 4.926\%$$`]]],
      ['Cheapest to deliver (3 points)', 'Futures 93.25. Bonds: 99.50 (CF 1.0382), 143.50 (1.5188), 119.75 (1.2615). Which one is delivered?', [
        ['1', T`$$99.5 - 93.25\cdot 1.0382 = 2.69$$`],
        ['2', T`$$143.5 - 93.25\cdot 1.5188 = 1.87$$`],
        ['3', T`$$119.75 - 93.25\cdot 1.2615 = 2.12$$`],
        ['Result', 'The second one.']]],
      ['SOFR futures (3 points)', 'An investor buys five contracts at 95.20 and sells them at 95.45. Gain? Futures rate for a period from year 6 to 6.25: 4.80%, σ = 1%: forward rate?', [
        ['Gain', T`$$5\cdot 25\cdot 25 = 3{,}125$$`],
        ['Forward', T`$$4.80\% - \tfrac12\cdot 0.0001\cdot 6\cdot 6.25 = 4.6125\%$$`]]],
      ['Hedge (3 points)', 'Portfolio 10 million, duration 6.8; futures 112, cheapest bond with duration 9.2. Number? Result if portfolio yields +1.0% and futures bond yields +0.8%?', [
        ['Number', T`$$\frac{68{,}000{,}000}{112{,}000\cdot 9.2} = 66.0$$`],
        ['Portfolio', T`$$-680{,}000$$`],
        ['Futures', T`$$66\cdot 112{,}000\cdot 9.2\cdot 0.008 = 544{,}051$$`],
        ['Remains', T`$$-135{,}949$$`]]],
    ],
    mcq: [
      ['US Treasury bonds use the day count convention:', ['actual/actual', '30/360', 'actual/360', 'actual/365'], 0, '30/360 applies to corporate bonds, actual/360 to the money market.'],
      ['The dirty price is:', ['the clean price plus accrued interest', 'the clean price minus accrued interest', 'the price of a defaulted bond', 'the futures price'], 0, 'The buyer pays the seller the interest already earned since the last coupon.'],
      ['Discount rate of a 180-day bill: 6. Price per 100:', ['97.00', '94.00', '97.09', '103.00'], 0, '100 − 6 · 180/360 = 97. The value 97.09 would follow from treating 6% as a yield.'],
      ['The conversion factor is determined with a yield of:', ['6%', '8%', '4%', 'the current market yield'], 0, 'Yield and rounding are fixed by the exchange, so factors do not change with the market. Until 2000 it was 8%.'],
      ['The seller of a Treasury bond futures can choose:', ['which bond to deliver and on what day of the month', 'the price', 'the conversion factor', 'the buyer'], 0, 'These options have value for the seller, which is why the futures price is slightly lower.'],
      ['Buying a SOFR futures leads to a gain when:', ['interest rates fall', 'interest rates rise', 'volatility rises', 'the curve steepens'], 0, 'The quotation is 100 minus rate. Whoever fears rising rates as a borrower therefore sells.'],
      ['One basis point in a three-month SOFR futures contract is worth:', ['25 dollars', '100 dollars', '10 dollars', '250 dollars'], 0, '1 million · 0.0001 · one quarter of a year.'],
      ['The forward rate compared with the futures rate for distant maturities is:', ['lower', 'higher', 'the same', 'negative'], 0, 'Subtract the convexity adjustment of ½σ²T₁T₂ from the futures rate.'],
      ['When market yields are well above 6%, the cheapest bond tends to have:', ['low coupon and long maturity', 'high coupon and short maturity', 'no coupon and one day', 'the highest price'], 0, 'With high yields bonds of long duration lose the most compared with their factor, which is calculated at 6%.'],
      ['A fund will receive money in two months and wants to buy bonds. It hedges by:', ['buying Treasury futures', 'selling Treasury futures', 'selling SOFR futures', 'buying a put on bonds'], 0, 'It fears falling rates, i.e. rising bond prices. The futures then gains.'],
      ['The duration-based hedge ratio assumes:', ['equal yield changes for portfolio and futures bond', 'no margin', 'unchanged rates', 'a zero-coupon portfolio'], 0, 'Only then do the durations translate one yield change into two offsetting price changes.'],
      ['Bond price 110, CF 1.10, futures 99.50. Cost of delivery to the seller (without accrued interest):', ['0.55', '10.50', '−0.55', '1.05'], 0, '110 − 99.50 · 1.10 = 110 − 109.45.'],
    ],
    sum: {
      formulas: [['T-bill', T`$Y = 100 - \tfrac{Pn}{360}$`, 'P quotation'], ['delivery', T`$\min(B - F\cdot CF)$`, 'cheapest bond'], ['convexity', T`$\tfrac12\sigma^2T_1T_2$`, 'futures − forward rate'], ['hedge', T`$N^*=\tfrac{PD_P}{V_FD_F}$`, 'V: futures value per contract']],
      mistakes: [['Calculating carry with the clean price.', 'Use the dirty price.'], ['T-bill discount rate = yield.', 'It is lower.'], ['Long SOFR futures = long rate.', 'It gains when rates fall.'], ['Futures duration = contract maturity.', 'Duration of the cheapest bond.']],
      terms: [['CTD', 'cheapest to deliver'], ['wild card', 'option to announce delivery after the close'], ['squeeze', 'artificial shortage'], ['implied repo rate', 'return from buying the bond and delivering it'], ['tick', 'smallest price step']],
      goals: [['Day counts, T-bill price, clean and dirty', '<a href="#rf-day">Part 1</a>, T1, P1, P2'], ['Conversion factor, CTD, theoretical price', '<a href="#rf-tbond">Part 2</a>, T2, T3, P3'], ['Eurodollar/SOFR, convexity adjustment, extending the curve', '<a href="#rf-sofr">Part 3</a>, T4, P4'], ['Hedge ratio, limits', '<a href="#rf-hedge">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/mbs">Mortgages and Mortgage-Backed Securities</a>. Next: <a href="#/frm1fmp/swaps">Swaps</a>.',
    },
    defs: { N: ['Number of contracts', ''], P: ['Portfolio value (hedge) or quoted discount rate (T-bill)', ''], DP: ['Duration of the portfolio', ''], VF: ['Value of one futures contract', ''], DF: ['Duration of the cheapest bond', ''], Y: ['Cash price of the bill', ''], n: ['Days to maturity', ''], CF: ['Conversion factor', ''], S0: ['Cash price of the bond', ''], I: ['Present value of coupons', ''], F0: ['Futures price', ''], s: ['Yearly standard deviation of the short rate', ''], T1: ['Beginning of the period', ''], T2: ['End of the period', ''] },
    symbols: [['N^*', 'N'], ['P', 'P'], ['D_P', 'DP'], ['V_F', 'VF'], ['D_F', 'DF'], ['Y', 'Y'], ['CF', 'CF'], ['S_0', 'S0'], ['I', 'I'], ['F_0', 'F0'], [T`\sigma`, 's'], ['T_1', 'T1'], ['T_2', 'T2']],
    terms: [['basis point', 'One hundredth of a percentage point.'], ['key rate', 'Rate at a single maturity that is shifted separately.'], ['municipal bonds', 'Bonds of cities and states.']],
  });
})();
