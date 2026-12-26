/* CFA Level I · Fixed Income · Reading 52: Fixed-Income Bond Valuation: Prices and Yields
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, an, bars, linspace, root: solve } = KT.tools;
  const pv = (c, y, n, fv = 100) => { let s = fv / (1 + y) ** n; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s; };
  const M = [1, 2, 4], MN = ['annual', 'semiannual', 'quarterly'];

  function vizPv(root) {
    const f = frame(root, 'The price of a bond, payment by payment', 'Par value 100. The dark part of each column is what the payment is worth today, the light part is lost to discounting.');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Yield to maturity', min: 0.005, max: 0.12, step: 0.0025, value: 0.06, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Payments', min: 0, max: 1, step: 1, value: 0, format: v => MN[v] }, upd);
    function upd() {
      const m = M[q.value], N = n.value * m, C = 100 * c.value / m, r = y.value / m, V = pv(C, r, N), rows = [], w = Math.min(34, 420 / N);
      for (let t = 1; t <= N; t++) { const cf = C + (t === N ? 100 : 0); rows.push([t / m, cf, cf / (1 + r) ** t]); }
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, n.value + 0.6], label: 'Year', format: n0 }, y: { domain: [0, 118], label: 'Payment', format: an }, legend: [{ label: 'Present value', color: C1 }, { label: 'Lost to discounting', color: MUTED }], series: rows.flatMap(([x, cf, p]) => [{ type: 'segment', from: [x, p], to: [x, cf], width: w, color: MUTED }, { type: 'segment', from: [x, 0], to: [x, p], width: w, color: C1 }]) });
      f.out.innerHTML = `<span>Price: <b>${n2(V)}</b></span><span>${Math.abs(V - 100) < 0.005 ? 'at par' : V > 100 ? 'at a premium' : 'at a discount'}</span><span>Annuity part: <b>${n2(V - 100 / (1 + r) ** N)}</b></span>`;
      explain(f.calc, [
        ['Number of payments and yield per period:', T`N = ${n.value}\cdot ${m} = ${N},\qquad r = \frac{${P(y.value, 2)}}{${m}} = ${P(r, 3)}`],
        ['The coupons are an annuity:', T`${F(C)}\cdot\frac{1 - ${F(1 + r, 5)}^{-${N}}}{${F(r, 5)}} = ${F(V - 100 / (1 + r) ** N)}`],
        ['The principal is one amount:', T`\frac{100}{${F(1 + r, 5)}^{${N}}} = ${F(100 / (1 + r) ** N)}`],
        [`Calculator: N = ${N}, I/Y = ${F(100 * r, 3)}, PMT = ${n3(C)}, FV = 100, CPT PV:`, T`V = ${F(V)}`],
        [c.value > y.value + 1e-9 ? 'The coupon is higher than the yield, so investors pay more than par for it.' : c.value < y.value - 1e-9 ? 'The coupon is lower than the yield, so the investor has to be compensated by a price below par.' : 'Coupon = yield, so the price is exactly par.', null],
      ]);
    }
    upd();
  }

  function vizCurve(root) {
    const f = frame(root, 'Price and yield: an arc, not a straight line', 'Annual coupon. Compare your own bond (blue) with a 10-year 5% bond (grey).');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.1, step: 0.01, value: 0.02, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 30, step: 1, value: 20, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Yield today', min: 0.02, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Change of yield', min: 0.0025, max: 0.02, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const X = linspace(0.002, 0.13, 100), V = x => pv(100 * c.value, x, n.value), G = x => pv(5, x, 10), v = V(y.value), u = V(y.value - d.value), w = V(y.value + d.value);
      const rel = b => X.map(x => [x, 100 * b(x) / b(y.value)]).filter(a => a[1] < 240);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 0.13], label: 'Yield to maturity', format: p0 }, y: { domain: [0, 240], label: 'Price, if today = 100', format: an }, legend: [{ label: 'Your bond', color: C1 }, { label: '10-year 5%', color: MUTED }], series: [{ type: 'line', data: rel(G), color: MUTED, width: 2.5 }, { type: 'line', data: rel(V), color: C1, width: 3 }, { type: 'points', data: [[y.value, 100]], color: C4, r: 7 }, { type: 'points', data: [[y.value - d.value, 100 * u / v]].filter(a => a[1] < 240), color: C3, r: 6 }, { type: 'points', data: [[y.value + d.value, 100 * w / v]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(v)}</b></span><span>If yield falls: <b>+${p2(u / v - 1)}</b></span><span>If it rises: <b>${p2(w / v - 1)}</b></span>`;
      explain(f.calc, [
        ['Price at today’s yield:', T`V(${P(y.value, 1)}) = ${F(v)}`],
        [`Yield ${p2(d.value)} lower:`, T`V(${P(y.value - d.value, 2)}) = ${F(u)}\quad\Rightarrow\quad +${P(u / v - 1, 2)}`],
        [`Yield ${p2(d.value)} higher:`, T`V(${P(y.value + d.value, 2)}) = ${F(w)}\quad\Rightarrow\quad ${P(w / v - 1, 2)}`],
        ['The gain is larger than the loss for the same change: this is convexity. The longer the maturity and the lower the coupon, the steeper the line.', null],
      ]);
    }
    upd();
  }

  function vizPull(root) {
    const f = frame(root, 'Pull to par', 'Time passes, but the yield does not change. Where does the price go? (Annual coupon, flat prices.)');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0, max: 0.1, step: 0.005, value: 0.07, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Yield, constant', min: 0.01, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Years passed', min: 0, max: 10, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const V = s => pv(100 * c.value, y.value, 10 - s), all = [...Array(11).keys()].map(s => [s, V(s)]), v = V(t.value), nx = t.value < 10 ? V(t.value + 1) : 100;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 10], label: 'Years passed', format: n0 }, y: { domain: [40, 170], label: 'Price', format: an }, legend: [{ label: 'Your bond', color: C1 }, { label: 'Par', color: MUTED }], series: [{ type: 'hline', value: 100, color: MUTED }, { type: 'line', data: all, color: C1, width: 3 }, { type: 'points', data: [[t.value, v]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Price now: <b>${n2(v)}</b></span><span>Next year: <b>${t.value < 10 ? n2(nx) : 'repaid'}</b></span>`;
      explain(f.calc, [
        ['Remaining years and price:', T`N = ${10 - t.value},\qquad V = ${F(v)}`],
        t.value < 10 ? ['One year’s return = coupon + change in price:', T`\frac{${F(100 * c.value)} + (${F(nx)} - ${F(v)})}{${F(v)}} = ${P((100 * c.value + nx - v) / v, 2)}`] : ['At maturity par value is paid, whatever the price was before.', null],
        ['This is exactly the yield to maturity every year. With a premium bond the high coupon is offset by the falling price, with a discount bond the low coupon is supplemented by the rising price.', null],
      ]);
    }
    upd();
  }

  function vizAcc(root) {
    const f = frame(root, 'Buying between two coupons', 'Semiannual coupon, 180-day periods (30/360). Six coupons are left at the start.');
    const c = slider(f.ctr, { label: 'Coupon rate', min: 0.01, max: 0.1, step: 0.005, value: 0.06, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Yield to maturity', min: 0.01, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Days since last coupon', min: 0, max: 179, step: 1, value: 72, format: n0 }, upd);
    function upd() {
      const C = 50 * c.value, r = y.value / 2, full = (k, z) => pv(C, r, 6 - k) * (1 + r) ** z, v0 = pv(C, r, 6), z = d.value / 180, fu = full(0, z), ai = C * z, S = [], K = [];
      for (let k = 0; k < 3; k++) for (const x of [0, 0.25, 0.5, 0.75, 0.9999]) { S.push([180 * (k + x), full(k, x)]); K.push([180 * (k + x), full(k, x) - C * x]); }
      const all = S.concat(K).map(a => a[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.12;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 540], label: 'Days', format: n0, ticks: [0, 90, 180, 270, 360, 450, 540] }, y: { domain: [lo - pad, hi + pad], label: 'Price', format: n1 }, legend: [{ label: 'Full price', color: C2 }, { label: 'Flat price', color: C3 }], series: [{ type: 'line', data: S, color: C2, width: 2.5 }, { type: 'line', data: K, color: C3, width: 3 }, { type: 'points', data: [[d.value, fu]], color: C4, r: 7 }, { type: 'points', data: [[d.value, fu - ai]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Full price: <b>${n3(fu)}</b></span><span>Accrued interest: <b>${n3(ai)}</b></span><span>Flat price: <b>${n3(fu - ai)}</b></span>`;
      explain(f.calc, [
        ['Step 1: value on the last coupon date.', T`N = 6,\ r = ${P(r, 2)},\ C = ${F(C, 3)}\quad\Rightarrow\quad ${F(v0, 3)}`],
        ['Step 2: grow it by the yield for the days that have passed. This is the full price.', T`${F(v0, 3)}\cdot ${F(1 + r, 4)}^{${d.value}/180} = ${F(fu, 3)}`],
        ['Step 3: the seller’s share of the coupon:', T`${F(C, 3)}\cdot\frac{${d.value}}{180} = ${F(ai, 3)}`],
        ['Step 4: flat price, this is what is quoted:', T`${F(fu, 3)} - ${F(ai, 3)} = ${F(fu - ai, 3)}`],
        ['The full price has a sawtooth shape: it grows every day, then falls by the coupon. The flat price is smooth, therefore the market quotes that.', null],
      ]);
    }
    upd();
  }

  function vizMat(root) {
    const f = frame(root, 'Matrix pricing: reading between two points', 'Our bond is not traded. Similar bonds of the same rating are traded with maturities of 3 and 8 years.');
    const a = slider(f.ctr, { label: '3-year yield', min: 0.02, max: 0.08, step: 0.001, value: 0.046, format: p2 }, upd);
    const b = slider(f.ctr, { label: '8-year yield', min: 0.02, max: 0.08, step: 0.001, value: 0.057, format: p2 }, upd);
    const n = slider(f.ctr, { label: 'Our maturity', min: 3, max: 8, step: 1, value: 5, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Our coupon', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const w = (n.value - 3) / 5, y = a.value + w * (b.value - a.value), V = pv(100 * c.value, y, n.value), lo = Math.min(a.value, b.value) - 0.006, hi = Math.max(a.value, b.value) + 0.006;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [2, 9], label: 'Maturity (years)', format: n0 }, y: { domain: [lo, hi], label: 'Yield', format: p1 }, series: [{ type: 'line', data: [[3, a.value], [8, b.value]], color: MUTED, width: 2.5, dash: '6 4' }, { type: 'points', data: [[3, a.value], [8, b.value]], color: C1, r: 8 }, { type: 'points', data: [[n.value, y]], color: C4, r: 9 }] });
      f.out.innerHTML = `<span>Estimated yield: <b>${p2(y)}</b></span><span>Estimated price: <b>${n2(V)}</b></span>`;
      explain(f.calc, [
        ['How far is it on the way from 3 to 8 years?', T`\frac{${n.value} - 3}{8 - 3} = ${F(w)}`],
        ['The same way on the yield:', T`${P(a.value, 2)} + ${F(w)}\cdot(${P(b.value, 2)} - ${P(a.value, 2)}) = ${P(y, 3)}`],
        ['The price with this yield:', T`V = ${F(V)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/pricing',
    kicker: 'CFA Level I · Fixed Income · Reading 52',
    title: 'Bond Valuation: Prices and Yields',
    lead: 'A bond is worth as much as its future payments are worth today. This single idea gives the price for a given yield, and the yield for a given price. We learn it on coupon dates, then between two coupons as well, where buyer and seller have to share the interest, and finally for bonds that nobody trades.',
    tex: T`V = \sum_{t=1}^{N}\frac{\htmlClass{c-beta}{C}}{(1+r)^t} + \frac{\htmlClass{c-prem}{FV}}{(1+r)^N}`,
    legend: [['c-beta', 'coupons'], ['c-prem', 'principal at the end']],
    story: [
      ['pr-price', '<path d="M18 56 V46 M36 56 V44 M54 56 V42 M72 56 V40" stroke="currentColor" stroke-width="8"/><path d="M96 56 V10" stroke="var(--hero-accent)" stroke-width="8"/>', 'Present value', 'Price from yield'],
      ['pr-rel', '<path d="M18 8 C26 40 60 50 106 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M14 6 V58 H110" fill="none" stroke="currentColor" stroke-width="3"/>', 'The arc', 'Price and yield move oppositely'],
      ['pr-acc', '<path d="M12 48 L40 18 V48 L68 18 V48 L96 18 V48" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 48 H108" stroke="var(--hero-accent)" stroke-width="4"/>', 'Between coupons', 'Full and flat price'],
      ['pr-mat', '<circle cx="24" cy="44" r="7" fill="currentColor"/><circle cx="96" cy="18" r="7" fill="currentColor"/><path d="M30 42 L90 20" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/><circle cx="60" cy="31" r="8" fill="var(--hero-accent)"/>', 'Matrix pricing', 'If nobody trades it'],
    ],
    secs: [
      ['pr-theory', 'Theory', 'Theory: one rate for every payment', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Yield to maturity (YTM)</b><p>The one discount rate at which the present value of payments equals the price.</p></div>
<div><b>Premium, discount</b><p>The price is above par, or below par.</p></div>
<div><b>Settlement date</b><p>When the bond and the money actually change hands.</p></div>
<div><b>Accrued interest</b><p>The seller’s share of the next coupon.</p></div>
<div><b>Full (dirty, invoice) price</b><p>What the buyer actually pays.</p></div>
<div><b>Flat (clean, quoted) price</b><p>Full price minus accrued interest. This is on the screen.</p></div>
<div><b>Day count</b><p>The rule for counting days: actual/actual or 30/360.</p></div>
<div><b>Percent of par</b><p>A quote of 97.5 means 97.5% of par value.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1585 <b>Simon Stevin</b>, an engineer from Bruges, published tables of present values, which bankers had until then kept as a trade secret. With them anyone could calculate what a series of future payments was worth. The formula has not changed since then, only the table has been replaced by a calculator. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: price and yield are the same information</h3>
<p>If the payments are fixed, one price belongs to one yield, and one yield to one price. The market may quote either, the other follows. The yield is only a more convenient language: 97.32 and 104.18 cannot be compared if maturities and coupons differ, 5.1% and 5.4% can.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Every payment is discounted at the same rate.</b> In reality money due in one year and in ten years earns different rates. The chapter on spot rates refines this.</p>
<p><b>2. We hold the bond to maturity.</b> If we sell earlier, our return depends on the price at that time.</p>
<p><b>3. The issuer pays everything on time.</b> YTM is a promised return, not an expected one.</p>
<p><b>4. We can reinvest coupons at the same yield.</b> Only then will we really earn the YTM over the whole period.</p>
</div>`],
      ['pr-price', 'Price and YTM', 'Price from yield, yield from price', T`
<viz pv>
<h3>Payments several times a year</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Annual</span><p>N = years, r = YTM, C = annual coupon.</p></div>
<div class="fcard"><span class="flabel">Semiannual</span><p>N = 2 · years, r = YTM / 2, C = annual coupon / 2.</p></div>
<div class="fcard"><span class="flabel">Quarterly</span><p>N = 4 · years, r = YTM / 4, C = annual coupon / 4.</p></div>
</div>
<div class="box warn"><p><b>Why do we divide the YTM by two, rather than taking a root?</b> Because that is how it is defined: YTM = yield of one period × number of periods. It is a stated rate, not an effective one. (Only for an annual bond are the two the same.)</p></div>
<h3>Yield from price</h3>
<p>There is no formula that can be rearranged for r, therefore the calculator looks for it by trial. Enter PV with a <b>negative sign</b> (you pay it), PMT and FV with a positive one (you receive them). The result is the yield of <b>one period</b>: it still has to be multiplied by the number of periods per year.</p>
<details class="derive"><summary>Example: how does the calculator look for it?</summary>
<p>A 7-year 5% annual bond costs 94. Trial at 6%: 94.42, too much. At 6.2%: 93.35, too little. In between:</p>
$$6\% + \frac{94.42 - 94}{94.42 - 93.35}\cdot 0.2\% \approx 6.08\%$$</details>`],
      ['pr-rel', 'Relationships', 'Price, coupon, maturity and yield', T`
<table class="t"><tr><th>If</th><th>then the price</th><th>name</th></tr>
<tr><td>coupon rate &gt; YTM</td><td>above par</td><td>premium bond</td></tr>
<tr><td>coupon rate = YTM</td><td>equals par</td><td>par bond</td></tr>
<tr><td>coupon rate &lt; YTM</td><td>below par</td><td>discount bond</td></tr></table>
<viz curve>
<ol class="steps">
<li><b>Inverse effect</b><p>Yield up, price down. Always.</p></li>
<li><b>Coupon effect</b><p>With a lower coupon the price is more sensitive: a larger part of the money comes at the end. A zero-coupon bond is the most sensitive.</p></li>
<li><b>Maturity effect</b><p>With a longer maturity the price is more sensitive. (Rare exceptions: long bonds of low coupon deep below par.)</p></li>
<li><b>Convexity effect</b><p>For the same change in yield, the rise in price is greater than the fall.</p></li>
</ol>
<h3>The passage of time</h3>
<viz pull>
<p>This path is the <b>constant-yield price trajectory</b>. It is also important for taxes: only a deviation from it counts as a capital gain or loss.</p>`],
      ['pr-acc', 'Between coupons', 'Accrued interest, full and flat price', T`
<deal acc>
<viz acc>
<div class="fgrid">
<div class="fcard"><span class="flabel">Full price</span>$$V_{\text{full}} = V_0\,(1+r)^{t/T}$$<p>V₀: value on the last coupon date.</p></div>
<div class="fcard"><span class="flabel">Accrued interest</span>$$AI = \frac{t}{T}\cdot C$$<p>t: days since the last coupon, T: days in the period.</p></div>
<div class="fcard"><span class="flabel">Flat price</span>$$V_{\text{flat}} = V_{\text{full}} - AI$$</div>
</div>
<h3>How do we count days?</h3>
<table class="t"><tr><th>Convention</th><th>Rule</th><th>Where?</th></tr>
<tr><td><b>Actual/actual</b></td><td>we look at the calendar</td><td>government bonds</td></tr>
<tr><td><b>30/360</b></td><td>every month has 30 days, every year 360</td><td>corporate bonds</td></tr></table>
<p>Example: from 10 March to 25 June. 30/360: 20 days of March + 30 + 30 + 25 = <b>105 days</b>. Actual: 21 + 30 + 31 + 25 = <b>107 days</b>.</p>
<div class="box warn"><p><b>Two traps.</b> (1) The flat price is not the value on the last coupon date. (2) Do not calculate a flat price first and add accrued interest: the full price comes first, the flat price follows from it.</p></div>`],
      ['pr-mat', 'Matrix pricing', 'Matrix pricing: when there is no market price', T`
<p>Most bonds do not trade on a given day. In this case we look for bonds of similar credit quality, maturity and coupon, and interpolate between their yields.</p>
<viz mat>
<ol class="steps">
<li><b>Collect</b><p>the yields of traded bonds of the same rating.</p></li>
<li><b>Average</b><p>if there are several for the same maturity.</p></li>
<li><b>Interpolate linearly</b><p>to the maturity of our own bond.</p></li>
<li><b>Price</b><p>our own payments with this yield.</p></li>
</ol>
<h3>For a new issue: with a spread</h3>
<p>Here we do not interpolate the yield itself but look for the <b>spread</b>: how much more does a similar bond pay than a government bond of the same maturity? If there is no government bond of exactly that maturity, we interpolate the government yield. Then we add the spread to the government yield belonging to the maturity of the new bond.</p>`],
      ['pr-prac', 'In practice', 'How is it done in practice? One purchase from the screen to the invoice', T`
<p>A fund buys 2 million euros of par value of a 4.8% semiannual bond. Coupons: 10 March and 10 September. The trade settles on 25 June, 30/360, seven coupons are left. The parties agree on a yield of 5.4%.</p>
<ol class="steps">
<li><b>Agreement on the yield</b><span class="who">trader</span><p>“Five forty, two million, done.” There is no price yet.</p></li>
<li><b>Value on 10 March</b><span class="who">system</span><p>N = 7, r = 2.7%, C = 2.4: 98.110.</p></li>
<li><b>Full price</b><span class="who">system</span><p>98.110 · 1.027^(105/180) = 99.646.</p></li>
<li><b>Accrued interest and flat price</b><span class="who">system</span><p>2.4 · 105/180 = 1.400; 99.646 − 1.400 = 98.246. The confirmation says 98.246.</p></li>
<li><b>Invoice</b><span class="who">back office</span><p>2,000,000 · 99.646% = 1,992,925 euros is transferred, of which 28,000 is accrued interest.</p></li>
<li><b>10 September</b><span class="who">custodian</span><p>The whole coupon of 48,000 comes to the fund. The part belonging to the seller was already paid in June.</p></li>
</ol>`],
    ],
    deals: {
      acc: { type: 'cf', n: 3, ticks: ['last coupon', 'purchase', 'next coupon', ''], rowH: 78, left: 120, right: 40, aria: 'Accrued interest', rows: [{ name: 'Seller', sub: 'held it so far', flows: [{ t: 0, v: 3, text: 'coupon 3.00' }, { t: 1, v: 1.2, text: 'accrued 1.20', color: 'c4' }] }, { name: 'Buyer', sub: 'holds it from now', flows: [{ t: 1, v: -1.2, text: 'pays 1.20', color: 'c4' }, { t: 2, v: 3, text: 'coupon 3.00' }] }], caption: 'Semiannual coupon of 3.00, the purchase is after 72 of 180 days. The next coupon is paid to the buyer in full, so at purchase the seller gets their share: 3 · 72/180 = 1.20.' },
    },
    viz: { pv: vizPv, curve: vizCurve, pull: vizPull, acc: vizAcc, mat: vizMat },
    qa: [
      ['What does the yield to maturity mean, and when does the investor really earn it?', 'It is the single discount rate at which the present value of the promised payments equals the market price, that is, the internal rate of return of the bond. The investor earns it only if three conditions are met: they hold the bond to maturity, the issuer makes every payment on time, and coupons can be reinvested at the same yield. If any of these fails, the realized return will be different. With payments several times a year YTM is a stated annual rate: the periodic yield times the number of periods.', ['internal rate of return', 'held to maturity', 'no default', 'reinvestment at YTM']],
      ['Explain why bond prices and yields move in opposite directions.', 'The payments of a fixed-rate bond do not change. If investors require a higher return, every payment has to be discounted at a higher rate, so the present value is lower. For example a 5-year 5% bond is worth 100 at 5% and 95.79 at 6%. In other words: a fixed payment can only give a higher return if we pay less for it. With floating-rate bonds this effect is much weaker, because the coupon follows the market.', ['fixed payments', 'higher discount rate', 'example', 'floaters differ']],
      ['Which bond is more sensitive to changes in yield: with low or high coupon, short or long maturity?', 'The one with a low coupon and long maturity. With a long maturity the discount factor is raised to a higher power, so a change in yield has more effect. With a low coupon a larger part of the value comes from the principal paid at the end, so on average we have to wait longer for the money. Therefore the zero-coupon bond is the most sensitive among bonds of the same maturity. The relation is convex as well: a fall in yield raises the price more than an equal rise reduces it.', ['low coupon', 'long maturity', 'timing of money', 'convexity']],
      ['Why is the flat price quoted, if the buyer pays the full price?', 'The full price contains the interest accrued since the last coupon, so with unchanged yield it rises every day and drops on the coupon date. This sawtooth would suggest that something has happened on the market. The flat price filters this out: it moves only if yields change, apart from the slow pull to par. The amount actually paid is flat price plus accrued interest.', ['accrued interest', 'sawtooth', 'comparability', 'invoice = full']],
      ['What is matrix pricing, and what are its weaknesses?', 'It estimates the yield of a bond that is not traded, or rarely, from bonds of similar rating, maturity and coupon, usually by linear interpolation. For new issues the spread over a government bond is estimated the same way. Its weakness is that no two bonds are entirely alike: liquidity, embedded options, covenants and the industry may differ, and the rating can also be out of date. So the result is an estimate, not a price at which one can certainly sell.', ['comparable bonds', 'linear interpolation', 'spread for new issues', 'imperfect comparables']],
    ],
    probs: [
      ['Annual bond', 'A 6-year bond with par 100 pays an annual coupon of 4.5%. YTM is 5.2%. Price?', [
        ['Coupons', T`$$4.5\cdot\frac{1 - 1.052^{-6}}{0.052} = 22.70$$`],
        ['Principal', T`$$\frac{100}{1.052^6} = 73.77$$`],
        ['Price', T`$$22.70 + 73.77 = 96.47$$`],
        ['Check', 'The coupon is lower than the yield, so it has to be below par.']]],
      ['Semiannual bond', 'An 8-year bond pays a 6% coupon semiannually. YTM is 5%. Price?', [
        ['Inputs', T`$$N = 16,\quad r = 2.5\%,\quad C = 3$$`],
        ['Price', T`$$3\cdot\frac{1 - 1.025^{-16}}{0.025} + \frac{100}{1.025^{16}} = 106.53$$`],
        ['Interpretation', 'A premium, because the coupon of 6% exceeds the yield of 5%.']]],
      ['Yield from price', 'A 7-year 5% annual bond costs 94. YTM?', [
        ['Calculator', T`N = 7, PMT = 5, FV = 100, PV = −94, CPT I/Y`],
        ['Result', T`$$r = 6.08\%$$`],
        ['Interpretation', 'More than the coupon of 5%, since the 6 of gain up to par also counts.']]],
      ['Full and flat price', 'A 4.8% semiannual bond pays on 10 March and 10 September. Settlement: 25 June, actual/actual, seven coupons left, YTM 5.4%. Full price, accrued interest, flat price?', [
        ['Value on 10 March', T`$$N = 7,\ r = 2.7\%,\ C = 2.4\ \Rightarrow\ 98.110$$`],
        ['Days', T`$$t = 107,\qquad T = 184$$`],
        ['Full price', T`$$98.110\cdot 1.027^{107/184} = 99.641$$`],
        ['Accrued interest', T`$$2.4\cdot\frac{107}{184} = 1.396$$`],
        ['Flat price', T`$$99.641 - 1.396 = 98.246$$`]]],
      ['Matrix pricing', 'A 6-year 5% annual BBB bond does not trade. Traded BBB bonds: 4-year 5.10%; 7-year 5.70% and 5.90%. Estimate its price.', [
        ['Average for 7 years', T`$$\frac{5.70\% + 5.90\%}{2} = 5.80\%$$`],
        ['Interpolation', T`$$5.10\% + \frac{6-4}{7-4}\cdot(5.80\% - 5.10\%) = 5.57\%$$`],
        ['Price', T`$$5\cdot\frac{1 - 1.0557^{-6}}{0.0557} + \frac{100}{1.0557^6} = 97.18$$`]]],
      ['Spread for a new issue', 'A company with rating A issues a 10-year bond. Its existing 8-year bond yields 4.35%. Government yields: 7 years 3.00%, 10 years 3.45%. At what yield should it be issued?', [
        ['8-year government yield', T`$$3.00\% + \frac{8-7}{10-7}\cdot 0.45\% = 3.15\%$$`],
        ['Spread', T`$$4.35\% - 3.15\% = 1.20\%$$`],
        ['Yield of the new bond', T`$$3.45\% + 1.20\% = 4.65\%$$`],
        ['Note', 'We assumed that the 10-year spread is the same as the 8-year one. It is usually slightly larger.']]],
    ],
    mcq: [
      ['Coupon rate 4%, YTM 5%. The bond is priced:', ['at a premium', 'at par', 'at a discount'], 2, 'The coupon is too small.'],
      ['A 3-year 6% annual bond at a YTM of 6% is worth:', ['94.0', '100.0', '106.0'], 1, 'Coupon = yield.'],
      ['Inputs for a 5-year 4% semiannual bond with YTM 6%:', ['N = 5, I/Y = 6, PMT = 4', 'N = 10, I/Y = 3, PMT = 2', 'N = 10, I/Y = 2.96, PMT = 2'], 1, 'YTM is simply halved.'],
      ['A 10-year zero-coupon bond at an annual yield of 5%:', ['50.00', '61.39', '95.24'], 1, T`$100/1.05^{10}$.`],
      ['Of these the price of which falls the most if yields rise by 1 point?', ['5-year 6%', '15-year 6%', '15-year 2%'], 2, 'Long maturity, low coupon.'],
      ['If the yield falls by 1 point, the price rises by 8.5%. If it rises by 1 point, the price falls by:', ['less than 8.5%', 'exactly 8.5%', 'more than 8.5%'], 0, 'Convexity.'],
      ['The price of a premium bond with constant yield, as time passes:', ['rises', 'falls towards par', 'stays the same'], 1, 'Pull to par.'],
      ['Semiannual coupon 3.00, 60 of 180 days have passed. Accrued interest:', ['0.50', '1.00', '2.00'], 1, T`$3\cdot 60/180$.`],
      ['The full price is 101.45, accrued interest 1.20. The quoted price is:', ['100.25', '101.45', '102.65'], 0, 'Flat price = full − accrued.'],
      ['From 15 April to 20 June by 30/360:', ['65 days', '66 days', '67 days'], 0, '15 + 30 + 20.'],
      ['Matrix pricing: 2-year yield 3.0%, 6-year 4.2%. The 5-year yield is:', ['3.6%', '3.9%', '4.0%'], 1, T`$3.0 + \tfrac34\cdot 1.2$.`],
      ['Which is not needed for the investor to earn the YTM?', ['Holding to maturity', 'Reinvesting coupons at the YTM', 'Purchase at par'], 2, 'It can be bought at any price.'],
    ],
    sum: {
      formulas: [
        ['price on a coupon date', T`$C\,\dfrac{1-(1+r)^{-N}}{r} + \dfrac{FV}{(1+r)^N}$`, 'everything per period'],
        ['zero-coupon bond', T`$FV/(1+r)^N$`, ''],
        ['full price', T`$V_0(1+r)^{t/T}$`, 'start from the last coupon date'],
        ['accrued interest', T`$AI = C\cdot t/T$`, 'coupon of one period'],
        ['flat price', T`$V_{\text{full}} - AI$`, 'this is quoted'],
        ['interpolation', T`$y_a + \dfrac{n - a}{b - a}(y_b - y_a)$`, 'average first if there are several'],
      ],
      mistakes: [['Entering an annual yield with semiannual coupons.', 'Halve the coupon and the yield, double N.'], ['Forgetting to multiply the computed I/Y by two.', 'The calculator gives the yield of one period.'], ['Entering PV with the same sign as PMT.', 'Opposite sign, or else Error.'], ['Adding accrued interest to the value on the last coupon date.', 'First compound it: full price, then subtract.'], ['Thinking a yield fall and rise change the price equally.', 'The gain is always larger.']],
      terms: [['yield to maturity', 'internal rate of return of the bond'], ['full / flat price', 'with / without accrued interest'], ['pull to par', 'the price approaches par as maturity nears'], ['constant-yield price trajectory', 'the path of the price at constant yield'], ['30/360, actual/actual', 'day count conventions'], ['matrix pricing', 'estimate from similar bonds']],
      goals: [['Price from YTM on and between coupon dates', '<a href="#pr-price">Part 1</a>, <a href="#pr-acc">Part 3</a>, P1 to P4'], ['Relationships among price, coupon, maturity and yield', '<a href="#pr-rel">Part 2</a>, T2, T3'], ['Matrix pricing', '<a href="#pr-mat">Part 4</a>, T5, P5, P6']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { V: ['Price of the bond', 'Present value of its payments.'], V0: ['Value on the last coupon date', ''], Vf: ['Full price', 'What the buyer pays.'], Vq: ['Flat price', 'What is quoted.'], C: ['Coupon of one period', ''], FV: ['Par value', 'Repaid at maturity.'], r: ['Yield of one period', 'YTM divided by the number of payments per year.'], N: ['Number of payments left', ''], AI: ['Accrued interest', 'The seller’s share of the next coupon.'], t: ['Time', 'In a sum: number of the payment. For accrued interest: days since the last coupon.'], T: ['Days in the coupon period', ''] },
    symbols: [[T`V_{\text{full}}`, 'Vf'], [T`V_{\text{flat}}`, 'Vq'], ['V_0', 'V0'], ['V', 'V'], ['FV', 'FV'], ['AI', 'AI'], ['C', 'C'], ['r', 'r'], ['N', 'N'], ['T', 'T'], ['t', 't']],
    terms: [['annuity', 'Equal payments at equal intervals.'], ['internal rate of return', 'The rate at which the net present value is zero.'], ['effective one', 'A rate that already contains compounding.'], ['sawtooth', 'Rises slowly, then falls suddenly.'], ['interpolate linearly', 'To read the value on a straight line between two known points.'], ['government bond', 'A bond issued by the state, the usual benchmark.']],
  });
})();
