/* FRM Part I · Valuation and Risk Models · Pricing Conventions, Discounting and Arbitrage
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDf(root) {
    const f = frame(root, 'Discount function from bond prices', 'Three bonds with semiannual coupons and maturities of 0.5, 1 and 1.5 years, principal 100.');
    const a = slider(f.ctr, { label: '0.5 years, coupon 4%: price', min: 98, max: 102, step: 0.05, value: 100.1, format: n2 }, upd);
    const b = slider(f.ctr, { label: '1 year, coupon 6%: price', min: 98, max: 105, step: 0.05, value: 102, format: n2 }, upd);
    const c = slider(f.ctr, { label: '1.5 years, coupon 3%: price', min: 94, max: 103, step: 0.05, value: 98.5, format: n2 }, upd);
    function upd() {
      const d1 = a.value / 102, d2 = (b.value - 3 * d1) / 103, d3 = (c.value - 1.5 * (d1 + d2)) / 101.5, D = [1, d1, d2, d3], pv = 5 * (d1 + d2) + 105 * d3;
      draw(f.plot, { height: 190, x: { domain: [0, 1.6], label: 'Years', format: n1 }, y: { domain: [Math.min(...D) - 0.02, 1.01], label: 'Discount factor', format: n2 }, series: [{ type: 'line', data: D.map((d, i) => [i / 2, d]), color: C1, width: 3 }, { type: 'points', data: D.map((d, i) => [i / 2, d]), color: C2, r: 6 }] });
      f.out.innerHTML = `<span>d(0.5) = <b>${n4(d1)}</b></span><span>d(1) = <b>${n4(d2)}</b></span><span>d(1.5) = <b>${n4(d3)}</b></span><span>Fair price of a 10% bond with 1.5 years: <b>${n3(pv)}</b></span>${d3 > d2 || d2 > d1 ? '<span><b>Rising discount factor: negative forward rate</b></span>' : ''}`;
      explain(f.calc, [
        ['First bond:', T`d(0.5) = \frac{${F(a.value, 2)}}{102} = ${F(d1, 5)}`],
        ['Second:', T`d(1) = \frac{${F(b.value, 2)} - 3\cdot ${F(d1, 5)}}{103} = ${F(d2, 5)}`],
        ['Third:', T`d(1.5) = \frac{${F(c.value, 2)} - 1.5(${F(d1, 5)} + ${F(d2, 5)})}{101.5} = ${F(d3, 5)}`],
        ['Future value of 1 invested today for 1.5 years:', T`\frac{1}{${F(d3, 5)}} = ${F(1 / d3, 4)}`],
      ]);
    }
    upd();
  }

  function vizRep(root) {
    const f = frame(root, 'Replicating portfolio and arbitrage', 'Bond X: 1 year, coupon 9%. It can be reproduced with A (0.5 years, coupon 4%, price 100.10) and B (1 year, coupon 6%, price 102.00).');
    const p = slider(f.ctr, { label: 'Market price of X', min: 100, max: 109, step: 0.05, value: 105.6, format: n2 }, upd);
    function upd() {
      const nb = 104.5 / 103, na = (4.5 - 3 * nb) / 102, c = nb * 102 + na * 100.1, d = p.value - c;
      f.plot.innerHTML = table(['', 'Quantity', 'Today', 'In 0.5 years', 'In 1 year'], [['Bond X', '1', n3(-p.value), '4.500', '104.500'], ['A', na.toFixed(5), n3(-na * 100.1), n3(na * 102), '0.000'], ['B', nb.toFixed(5), n3(-nb * 102), n3(3 * nb), n3(103 * nb)], ['A + B', '', n3(-c), n3(na * 102 + 3 * nb), n3(103 * nb)]], [3]);
      f.out.innerHTML = `<span>Cost of the replica: <b>${n3(c)}</b></span><span>${Math.abs(d) < 0.03 ? '<b>Law of one price fulfilled</b>' : d > 0 ? `<b>X too dear:</b> sell X, buy A and B: profit ${n3(d)}` : `<b>X too cheap:</b> buy X, sell A and B: profit ${n3(-d)}`}</span>`;
      explain(f.calc, [
        ['Begin with the last payment:', T`103\,n_B = 104.5 \Rightarrow n_B = ${F(nb, 5)}`],
        ['Then the first:', T`102\,n_A + 3\cdot ${F(nb, 5)} = 4.5 \Rightarrow n_A = ${F(na, 5)}`],
        ['Price:', T`${F(na, 5)}\cdot 100.10 + ${F(nb, 5)}\cdot 102.00 = ${F(c, 3)}`],
      ]);
    }
    upd();
  }

  function vizStrip(root) {
    const f = frame(root, 'STRIPS: a bond taken apart', '100 of a Treasury bond, semiannual coupon, flat discount curve.');
    const c = slider(f.ctr, { label: 'Coupon', min: 0, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Rate (semiannual)', min: 0.005, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'P-STRIP dearer than C-STRIP by', min: -0.5, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const N = 2 * n.value, q = 1 / (1 + r.value / 2), C = Array.from({ length: N }, (_, i) => 50 * c.value * q ** (i + 1)), cs = C.reduce((a, b) => a + b, 0), P0 = 100 * q ** N + s.value, B = cs + 100 * q ** N;
      draw(f.plot, { height: 200, x: { domain: [0, n.value + 0.6], label: 'Years', format: n0 }, y: { domain: [0, Math.max(...C, 0.5) * 1.15], label: 'Value of the C-STRIPS', format: n1 }, series: C.map((x, i) => ({ type: 'line', data: [[(i + 1) / 2, 0], [(i + 1) / 2, x]], color: C1, width: N > 30 ? 3 : 6 })) });
      f.out.innerHTML = `<span>All ${N} C-STRIPS: <b>${n2(cs)}</b></span><span>P-STRIP: <b>${n2(P0)}</b></span><span>Sum: <b>${n2(cs + P0)}</b> against bond price <b>${n2(B)}</b></span>`;
      explain(f.calc, [
        ['Principal:', T`\frac{100}{(1 + ${F(r.value, 4)}/2)^{${N}}} + ${FP(s.value, 2)} = ${F(P0, 2)}`],
        [s.value > 0.02 ? 'The parts are worth more than the whole: buy the bond, strip it and sell the parts.' : s.value < -0.02 ? 'The parts are worth less: buy all the parts and reconstitute the bond.' : 'No gain from stripping or reconstituting.', null],
        ['C-STRIPS from different bonds with the same date are interchangeable, P-STRIPS are not: to reconstitute one needs precisely the P-STRIP of this bond. That is why it trades like its bond: dear if that is dear.', null],
      ]);
    }
    upd();
  }

  function vizClean(root) {
    const f = frame(root, 'Clean and dirty price over time', 'Bond with 6% coupon, semiannual, yield unchanged.');
    const y = slider(f.ctr, { label: 'Yield', min: 0.02, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years to maturity', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const N = 2 * n.value, h = y.value / 2, dirty = t => { let s = 0; for (let k = Math.floor(t * 2 + 1e-9) + 1; k <= N; k++) s += (3 + (k === N ? 100 : 0)) / (1 + h) ** (k - 2 * t); return s; }, ai = t => 3 * (2 * t - Math.floor(2 * t + 1e-9)), S = []; for (let k = 0; k < N; k++) S.push(linspace(k / 2, (k + 1) / 2 - 0.0001, 12).map(t => [t, dirty(t)])); const cl = S.flat().map(([t, v]) => [t, v - ai(t)]), all = S.flat().map(z => z[1]).concat(cl.map(z => z[1]));
      draw(f.plot, { height: 210, x: { domain: [0, n.value], label: 'Years since purchase', format: n0 }, y: { domain: [Math.min(...all) - 0.5, Math.max(...all) + 0.5], label: 'Price', format: n0 }, legend: [{ label: 'dirty (paid)', color: C2 }, { label: 'clean (quoted)', color: C1 }], series: [...S.map(d => ({ type: 'line', data: d, color: C2, width: 2.4 })), { type: 'line', data: cl, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>After three months: dirty <b>${n3(dirty(0.25))}</b>, accrued <b>${n3(ai(0.25))}</b>, clean <b>${n3(dirty(0.25) - ai(0.25))}</b></span>`;
      explain(f.calc, [
        ['Accrued interest after half a period:', T`3\cdot 0.5 = 1.5`],
        ['The dirty price jumps down by the coupon on each payment date, just because of the calendar. The clean price removes this saw-tooth: it only moves when yields move, or slowly towards 100.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Why is the price different?', 'Similar cash flows, yet different prices. What could be the reason?', [
    ['The newest 10-year Treasury yields 6 basis points less than the previous one.', 0, 'Part 2', 'On-the-run: easy to trade and to lend.'], ['Hedge funds are short in one bond and have to return it.', 1, 'Part 2', 'It trades special in the repo market.'], ['A trader confuses quoted with paid prices.', 2, 'Part 4', ''], ['Price differences of 0.02 exist everywhere but nobody trades on them.', 3, 'Part 2', ''], ['30/360 instead of actual/actual was used.', 2, 'Part 4', ''],
  ], ['Liquidity', 'Special demand', 'Calculation error', 'Transaction costs']);

  KT.chapter({
    id: 'frm1vrm/discounting', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 9',
    title: 'Pricing Conventions, Discounting and Arbitrage',
    lead: 'A single idea carries the entire bond market: the same payments must cost the same. It turns bond prices into discount factors, discount factors into the price of every other bond, and finds errors of a hundredth of a percent with which some traders earn their living.',
    tex: T`P = \sum_{t}\htmlClass{c-beta}{c_t}\;\htmlClass{c-prem}{d(t)}`,
    legend: [['c-beta', 'payment at time t'], ['c-prem', 'price today of 1 at time t']],
    story: [
      ['dc-df', '<path d="M12 10 C40 26 74 40 108 48" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 54 H108 M12 54 V6" stroke="currentColor" stroke-width="4"/>', 'Discount factors', 'Price of money later'],
      ['dc-lop', '<path d="M60 10 V54 M36 54 H84 M20 18 H100" stroke="currentColor" stroke-width="5"/><rect x="8" y="26" width="26" height="14" fill="currentColor"/><rect x="86" y="26" width="12" height="14" fill="var(--hero-accent)"/><rect x="100" y="26" width="12" height="14" fill="var(--hero-accent)"/>', 'Law of one price', 'The same costs the same'],
      ['dc-strips', '<rect x="8" y="20" width="10" height="24" fill="currentColor"/><rect x="24" y="20" width="10" height="24" fill="currentColor"/><rect x="40" y="20" width="10" height="24" fill="currentColor"/><rect x="56" y="20" width="10" height="24" fill="currentColor"/><rect x="76" y="10" width="34" height="44" fill="var(--hero-accent)"/>', 'STRIPS', 'Coupons and principal separately'],
      ['dc-day', '<path d="M10 50 L34 20 V50 L58 20 V50 L82 20 V50 L106 20" fill="none" stroke="currentColor" stroke-width="4.5"/><path d="M10 50 H108" stroke="var(--hero-accent)" stroke-width="5"/>', 'Day counts', 'Clean and dirty'],
    ],
    secs: [
      ['dc-theory', '0. Theory', 'The same costs the same', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Discount factor d(t)</b><p>Value today of one unit paid at time t.</p></div>
<div><b>Discount function</b><p>All discount factors as a function of t.</p></div>
<div><b>Law of one price</b><p>Equal payments, equal price.</p></div>
<div><b>Arbitrage</b><p>Riskless gain without investment.</p></div>
<div><b>Replicating portfolio</b><p>Combination with the same payments.</p></div>
<div><b>On-the-run</b><p>Most recently issued bond of a maturity.</p></div>
<div><b>STRIPS</b><p>Separately traded parts of a Treasury bond.</p></div>
<div><b>Accrued interest</b><p>Coupon earned since the last payment.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1982 Merrill Lynch and Salomon Brothers bought Treasury bonds, put them in a trust and sold claims to individual coupons under names such as TIGRs and CATS. In 1985 the US Treasury itself made this possible: STRIPS. The hedge fund LTCM earned money from tiny differences between new and old Treasuries until 1998, when the differences grew instead of shrinking. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a price for each date</h3>
<p>A bond is a bundle of payments. If one knows the price of one unit for each date, one knows the price of every bundle. Conversely, prices of these unit payments can be extracted from traded bonds.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Payments are certain.</b> Applies to government bonds, not to corporate ones.</p>
<p><b>2. Bonds can be sold short.</b> A bond is borrowed through a reverse repo; if it is scarce, this becomes expensive, and prices may deviate.</p>
<p><b>3. No transaction costs or taxes.</b> Small deviations are therefore normal.</p>
</div>`],
      ['dc-df', '1. Discount factors', 'Price of money later', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Price</span>$$P = \frac{c}{2}\left[d(0.5) + \dots + d(T)\right] + 100\,d(T)$$</div><div class="fcard"><span class="flabel">Future value</span>$$FV = \frac{1}{d(t)}$$</div></div>
<viz vizDf>`],
      ['dc-lop', '2. Law of one price', 'The same costs the same', T`
<viz vizRep>
<ol><li>Write down the payments of the bond wanted, date by date.</li><li>Start with the last date and determine the quantity of the longest bond.</li><li>Go back date by date.</li><li>Compare cost with market price; sell the dear side, buy the cheap one.</li></ol>
<viz vizCase>`],
      ['dc-strips', '3. STRIPS', 'Coupons and principal separately', T`
<deal dealStr>
<viz vizStrip>
<table class="t"><thead><tr><th></th><th>C-STRIPS (from coupons)</th><th>P-STRIPS (from the principal)</th></tr></thead><tbody>
<tr><td>Interchangeable</td><td>yes, all with the same date</td><td>no, tied to their bond</td></tr>
<tr><td>Price behaviour</td><td>long ones frequently somewhat cheaper</td><td>as dear or cheap as the bond</td></tr>
</tbody></table>
<p>Use: exact payment on a certain date, without reinvestment risk; long duration for pension funds. Disadvantage: less liquid, tax on accruing interest.</p>`],
      ['dc-day', '4. Day counts', 'Clean and dirty', T`
<viz vizClean>
<table class="t"><thead><tr><th>Convention</th><th>Used for</th></tr></thead><tbody>
<tr><td>Actual/actual</td><td>US Treasury bonds and notes</td></tr>
<tr><td>30/360</td><td>US corporate, agency and municipal bonds</td></tr>
<tr><td>Actual/360</td><td>money market, Treasury bills</td></tr>
</tbody></table>
<p>Calculations for all three: <a href="#/frm1fmp/ratefutures">Interest rate futures</a>. CFA treatment of arbitrage valuation: <a href="#/cfa1fi/curves">Spot, par and forward curves</a>.</p>`],
      ['dc-prac', 'In practice', 'Looking for cheap and dear bonds', T`
<ol class="steps">
<li><b>Take prices</b><span class="who">trader</span><p>All Treasuries at the same second; dirty prices.</p></li>
<li><b>Fit the discount function</b><span class="who">quant</span><p>Smooth curve through several hundred bonds.</p></li>
<li><b>Calculate model prices</b><span class="who">quant</span><p>Difference market − model for each bond.</p></li>
<li><b>Look for explanations</b><span class="who">trader</span><p>On-the-run, deliverable for the futures, special in repo?</p></li>
<li><b>Estimate costs</b><span class="who">trader</span><p>Bid–ask and repo for the expected holding period.</p></li>
<li><b>Set up the trade</b><span class="who">trader</span><p>Buy the cheap one, sell the dear one, equal rate sensitivity.</p></li>
<li><b>Limit the loss</b><span class="who">risk manager</span><p>Differences may grow before they disappear: LTCM.</p></li>
<li><b>Close</b><span class="who">trader</span><p>When two thirds of the difference has disappeared.</p></li>
</ol>`],
    ],
    deals: { dealStr: { w: 740, h: 270, aria: 'Stripping a Treasury bond', nodes: { T: { x: 100, y: 135, label: 'Treasury bond', sub: 'coupons + principal', kind: 'me', w: 150 }, D: { x: 370, y: 135, label: 'Dealer', sub: 'strips it', kind: 'bank', w: 120 }, C: { x: 640, y: 65, label: 'C-STRIPS', sub: 'one per coupon', kind: 'mkt', w: 140 }, P: { x: 640, y: 205, label: 'P-STRIP', sub: 'principal', kind: 'mkt', w: 140 } }, edges: [{ from: 'T', to: 'D', label: 'delivers', color: 'c1' }, { from: 'D', to: 'C', label: 'coupons', color: 'c2' }, { from: 'D', to: 'P', label: 'principal', color: 'c3' }], caption: 'The way back is possible too: whoever owns all the parts can reconstitute the bond.' } },
    viz: { vizDf, vizRep, vizCase, vizStrip, vizClean },
    qa: [
      ['Define discount factors and explain how they are derived from bond prices.', 'A discount factor is the present value of one unit of money paid at time t. The price of a bond is the sum of its payments times the corresponding factors. Starting with the shortest bond, whose single payment gives the first factor directly, one inserts factors already known into the next equation and solves for the next one.', ['value today of 1', 'sum of payments × factor', 'step by step']],
      ['State the law of one price and the arbitrage argument behind it.', 'Two securities or portfolios with exactly the same future payments must have the same price. Otherwise one sells the dearer and buys the cheaper: the future payments cancel out and the difference remains as riskless profit. The actions of arbitrageurs restore equality. Deviations remain because of liquidity, taxes, costs of short selling and transaction costs.', ['same payments, same price', 'sell dear, buy cheap', 'liquidity, costs']],
      ['How does one build a replicating portfolio for a coupon bond?', 'One needs as many bonds as there are payment dates. For each date the sum of quantities times payments must equal the payment of the bond wanted. One solves from the last date backwards, since only the longest bond pays then. Cost of the portfolio is the fair price.', ['one equation per date', 'from the end', 'cost = fair price']],
      ['Explain STRIPS and the difference between C-STRIPS and P-STRIPS.', 'In stripping, the coupons and the principal of a Treasury bond are traded separately as zero-coupon bonds. Coupon strips with the same payment date are interchangeable regardless of the bond of origin; principal strips are not, since the original P-STRIP is needed for reconstitution. That is why P-STRIPS follow the richness or cheapness of their bond.', ['zero-coupon bonds', 'C interchangeable', 'P tied to the bond']],
      ['Why does the market quote clean prices, and how do they differ from dirty prices?', 'The buyer pays the dirty price, i.e. the present value of all remaining payments. It rises between coupon dates and falls abruptly at each payment. To make changes in yields visible one quotes the clean price, which is the dirty price minus accrued interest calculated linearly according to the day count convention.', ['dirty = present value', 'saw-tooth', 'clean = without accrued']],
    ],
    probs: [
      ['Discount factors (3 points)', 'Half-year bond with 4% coupon: 100.10. One-year bond with 6% coupon: 102.00. d(0.5), d(1)?', [
        ['d(0.5)', T`$$100.10/102 = 0.98137$$`],
        ['d(1)', T`$$\frac{102 - 3\cdot 0.98137}{103} = 0.96171$$`]]],
      ['Pricing (2 points)', 'With these factors: price of a one-year 9% bond?', [
        ['Price', T`$$4.5\cdot 0.98137 + 104.5\cdot 0.96171 = 104.915$$`]]],
      ['Arbitrage (4 points)', 'This bond is quoted at 105.60. Portfolio, action, profit per 100?', [
        ['Quantities', T`$$n_B = 1.01456;\quad n_A = 0.01428$$`],
        ['Action', 'Sell the 9% bond, buy A and B.'],
        ['Profit', T`$$105.60 - 104.915 = 0.685$$`]]],
      ['Present and future value (2 points)', 'd(2) = 0.92. Present value of 500 in two years? What do 500 today become?', [
        ['Present', T`$$460$$`],
        ['Future', T`$$543.48$$`]]],
      ['Clean and dirty (3 points)', '8% bond (semiannual), clean price 103.25, 61 of 182 days since the last coupon (actual/actual). Dirty price? With 30/360, exactly two months?', [
        ['Actual', T`$$103.25 + 4\cdot\tfrac{61}{182} = 104.591$$`],
        ['30/360', T`$$103.25 + 4\cdot\tfrac{60}{180} = 104.583$$`]]],
    ],
    mcq: [
      ['d(1) = 0.95 means that:', ['0.95 today is worth 1 in a year', 'the interest rate is 95%', '1 today is worth 0.95 in a year', 'a bond costs 95 regardless of the coupon'], 0, 'A discount factor is the price today of one unit later. The third statement reverses the direction.'],
      ['The discount function normally:', ['falls with maturity', 'rises with maturity', 'is constant', 'is above one'], 0, 'With positive interest rates, money later is worth less. It would rise only with negative forward rates.'],
      ['The law of one price is violated if:', ['two portfolios with identical payments have different prices', 'two bonds have different coupons', 'the curve rises', 'a bond is above 100'], 0, 'Different coupons mean different payments, so prices may of course differ.'],
      ['A bond is dearer than its replicating portfolio. One should:', ['sell the bond and buy the portfolio', 'buy the bond and sell the portfolio', 'buy both', 'wait'], 0, 'Future payments cancel out and the difference is received today.'],
      ['C-STRIPS with the same payment date from different bonds are:', ['interchangeable', 'tied to their bond', 'of different risk', 'not tradable'], 0, 'Only P-STRIPS keep their identity, because they are needed for reconstitution.'],
      ['The sum of the prices of all strips is higher than the price of the bond. A dealer will:', ['buy the bond and strip it', 'buy the strips and reconstitute', 'sell the bond short only', 'do nothing'], 0, 'The dealer buys the cheap whole and sells the dear parts.'],
      ['Dirty price 101.80, accrued interest 1.20. Quoted price:', ['100.60', '103.00', '101.80', '1.20'], 0, 'Clean = dirty − accrued interest. The buyer nevertheless pays 101.80.'],
      ['On the coupon date the dirty price:', ['falls by the coupon', 'rises by the coupon', 'stays unchanged', 'becomes 100'], 0, 'The next payment has been made and no longer belongs to the buyer. The clean price does not jump.'],
      ['An on-the-run Treasury typically yields, compared with older bonds of the same maturity:', ['slightly less', 'much more', 'exactly the same', 'nothing'], 0, 'Investors pay for liquidity and for the possibility of lending it out advantageously.'],
      ['US corporate bonds use the day count convention:', ['30/360', 'actual/actual', 'actual/360', 'actual/365'], 0, 'Every month counts 30 days. Treasuries use actual/actual.'],
      ['Half-year Treasury bill costs 98. Six-month discount factor and semiannual rate:', ['0.98 and 4.08%', '0.98 and 2.00%', '1.02 and 4.00%', '0.96 and 4.08%'], 0, '(1/0.98 − 1) · 2 = 4.08%.'],
      ['An investor who needs an exact amount in 12 years without reinvestment risk should buy:', ['a 12-year STRIP', 'a 12-year coupon bond', 'Treasury bills and renew them', 'a floating rate note'], 0, 'It has a single payment on the date. With coupon bonds the interest on reinvested coupons is uncertain.'],
    ],
    sum: {
      formulas: [['price', T`$P=\sum c_t\,d(t)$`, 'dirty'], ['future value', T`$1/d(t)$`, ''], ['dirty', 'clean + accrued', 'what is paid'], ['accrued', T`$\frac c2\cdot\frac{\text{days}}{\text{period}}$`, 'per convention']],
      mistakes: [['Use clean prices for arbitrage.', 'Payments are made at dirty prices.'], ['Solving from the first date.', 'From the last one.'], ['P-STRIPS are interchangeable.', 'Only C-STRIPS.'], ['Every deviation is a profit.', 'Liquidity and costs explain much.']],
      terms: [['on-the-run', 'latest issue'], ['reconstitution', 'reassembling the bond from strips'], ['rich / cheap', 'dear / cheap against the curve'], ['special', 'bond in demand in the repo market'], ['settlement', 'day of payment and delivery']],
      goals: [['Discount factor, present and future values', '<a href="#dc-df">Part 1</a>, T1, P1, P4'], ['Law of one price, arbitrage, replication', '<a href="#dc-lop">Part 2</a>, T2, T3, P2, P3'], ['Treasury bond components, STRIPS', '<a href="#dc-strips">Part 3</a>, T4'], ['Clean and dirty, day counts', '<a href="#dc-day">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/stress">Stress Testing</a>. Next: <a href="#/frm1vrm/rates">Interest Rates</a>.',
    },
    defs: { d: ['Discount factor', 'Value today of one unit at time t.'], c: ['Payment (coupon)', ''], P: ['Price', 'Dirty price.'], FV: ['Future value', ''], T: ['Maturity', ''], n: ['Quantity of a bond in the replicating portfolio', ''] },
    symbols: [['d(t)', 'd'], ['c_t', 'c'], ['P', 'P'], ['FV', 'FV'], ['n_A', 'n'], ['n_B', 'n']],
    terms: [['repo market', 'Market for loans against securities.'], ['reverse repo', 'Lending money against a bond, which thereby is borrowed.'], ['reinvestment risk', 'Uncertainty about the interest on reinvested payments.']],
  });
})();
