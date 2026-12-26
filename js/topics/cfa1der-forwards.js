/* CFA Level I · Derivatives · Readings 70–71: Pricing and Valuation of Forward Contracts and of Futures Contracts
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, p3, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, table, linspace, rng, normal, button } = KT.tools;

  function vizVal(root) {
    const f = frame(root, 'The price stays, the value moves', 'One-year forward on a share, bought when the share stood at 100. The agreed price does not change until the end.');
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Months elapsed', min: 0, max: 12, step: 1, value: 6, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Spot price now', min: 60, max: 150, step: 1, value: 112, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'PV of dividends still to come', min: 0, max: 8, step: 0.5, value: 0, format: n1 }, upd);
    function upd() {
      const K = 100 * (1 + r.value), q = 1 - t.value / 12, V = x => x - d.value - K * (1 + r.value) ** -q, X = [60, 150], v = V(s.value);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [60, 150], label: 'Spot price', format: n0 }, y: { domain: [-60, 60], label: 'Value to the buyer', format: n0 }, legend: [{ label: 'value now', color: C1 }, { label: 'value at maturity', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, x - K]), color: MUTED, width: 2.5, dash: '5 4' }, { type: 'line', data: X.map(x => [x, V(x)]), color: C1, width: 3 }, { type: 'points', data: [[s.value, v]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Agreed price: <b>${n2(K)}</b></span><span>Value to the buyer: <b>${n2(v)}</b></span><span>to the seller: <b>${n2(-v)}</b></span>`;
      explain(f.calc, [
        ['The forward price agreed at the start:', T`F_0(T) = 100\cdot ${F(1 + r.value, 3)} = ${F(K)}`],
        [`Its present value now, ${n0(12 - t.value)} months before maturity:`, T`\frac{${F(K)}}{${F(1 + r.value, 3)}^{${F(q)}}} = ${F(K * (1 + r.value) ** -q)}`],
        ['Value to the buyer: what the asset is worth without the dividends they will not get, minus what they will pay.', T`V_t = ${s.value} - ${F(d.value, 1)} - ${F(K * (1 + r.value) ** -q)} = ${F(v)}`],
        [t.value === 12 ? 'At maturity nothing has to be discounted any more: spot price minus forward price.' : t.value === 0 ? 'At the start, with a spot price of 100 and no dividends, it is zero.' : 'If they wanted to close the contract today, they could do so for about this amount.', null],
      ]);
    }
    upd();
  }

  function vizImp(root) {
    const f = frame(root, 'Forward rate hidden in two rates', 'Money market rates are simple annual rates. What rate is implied for the period in between?');
    const m = slider(f.ctr, { label: 'Shorter term (months)', min: 1, max: 6, step: 1, value: 3, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Loan period (months)', min: 1, max: 12, step: 1, value: 6, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Rate for the shorter term', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Rate for the entire term', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    function upd() {
      const N = m.value + l.value, x = 1 + a.value * m.value / 12, y = 1 + b.value * N / 12, g = (y / x - 1) * 12 / l.value;
      const M = Math.max(a.value, b.value, g, 0.01) * 1.25, lo = Math.min(0, g * 1.25);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, N], label: 'Months', format: n0, ticks: [0, m.value, N] }, y: { domain: [lo, M], label: 'Annual rate', format: p1 }, legend: [{ label: 'known rates', color: C1 }, { label: 'entire term', color: C4 }, { label: 'implied forward rate', color: C3 }], series: [{ type: 'line', data: [[0, a.value], [m.value, a.value]], color: C1, width: 5 }, { type: 'line', data: [[0, b.value], [N, b.value]], color: C4, width: 2.5, dash: '5 4' }, { type: 'line', data: [[m.value, g], [N, g]], color: C3, width: 5 }] });
      f.out.innerHTML = `<span>F(${m.value}m${l.value}m) = <b>${p2(g)}</b></span>`;
      explain(f.calc, [
        [`What 1 grows to in ${N} months:`, T`1 + ${P(b.value, 2)}\cdot\frac{${N}}{12} = ${F(y, 6)}`],
        [`And in ${m.value} month${m.value > 1 ? 's' : ''}:`, T`1 + ${P(a.value, 2)}\cdot\frac{${m.value}}{12} = ${F(x, 6)}`],
        [`Interest needed in the remaining ${l.value} months:`, T`\frac{${F(y, 6)}}{${F(x, 6)}} - 1 = ${P(y / x - 1, 3)}`],
        ['Annualized:', T`${P(y / x - 1, 3)}\cdot\frac{12}{${l.value}} = ${P(g, 2)}`],
      ]);
    }
    upd();
  }

  function vizFra(root) {
    const f = frame(root, 'Settlement of an FRA', 'Notional 20 million, 3m6m: settlement in 3 months, on a 6-month rate.');
    const k = slider(f.ctr, { label: 'Agreed (forward) rate', min: 0.01, max: 0.07, step: 0.0025, value: 0.035, format: p2 }, upd);
    const m = slider(f.ctr, { label: '6-month rate in 3 months', min: 0, max: 0.1, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const d = 2e4 * (m.value - k.value) / 2, pv = d / (1 + m.value / 2), pay = x => 2e4 * (x - k.value) / 2 / (1 + x / 2), X = linspace(0, 0.1, 30);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 0.1], label: '6-month rate at settlement', format: p0 }, y: { domain: [-750, 950], label: 'Payment to the buyer (thousand)', format: n0 }, legend: [{ label: 'paid at settlement', color: C1 }, { label: 'difference at the end of the loan', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, 2e4 * (x - k.value) / 2]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, pay(x)]), color: C1, width: 3 }, { type: 'points', data: [[m.value, pv]], color: C4, r: 8 }] });
      const it = 2e4 * m.value / 2;
      f.out.innerHTML = `<span>Payment: <b>${n2(pv)} thousand</b></span><span>${pv > 0 ? 'The seller pays the buyer' : pv < 0 ? 'The buyer pays the seller' : 'Nobody pays'}</span><span>Loan cost with the FRA: <b>${p2(k.value)}</b></span>`;
      explain(f.calc, [
        ['Difference in interest over half a year (thousand):', T`20{,}000\cdot(${P(m.value, 2)} - ${P(k.value, 2)})\cdot\frac{6}{12} = ${F(d)}`],
        ['It would be due at the end of the loan, but it is paid at its beginning. So it has to be discounted with the actual rate:', T`\frac{${F(d)}}{1 + ${P(m.value, 2)}\cdot\frac{6}{12}} = ${F(pv)}`],
        ['Check for a borrower: interest on the loan minus the FRA payment with its interest:', T`${F(it)} ${d >= 0 ? '-' : '+'} ${F(Math.abs(pv))}\cdot ${F(1 + m.value / 2, 5)} = ${F(it - d)}`],
        ['This is always the agreed rate:', T`20{,}000\cdot ${P(k.value, 2)}\cdot\frac{6}{12} = ${F(2e4 * k.value / 2)}`],
      ]);
    }
    upd();
  }

  function vizMtm(root) {
    const f = frame(root, 'Forward and futures day by day', '100 ounces of gold at 2,300. The final result is the same, but the money arrives at different times.');
    let seed = 6; button(f, 'New price path', () => { seed++; upd(); });
    const v = slider(f.ctr, { label: 'Daily volatility', min: 0.002, max: 0.02, step: 0.001, value: 0.009, format: p1 }, upd);
    function upd() {
      const R = rng(seed), p = [2300]; for (let i = 1; i <= 10; i++) p.push(Math.round(p[i - 1] * (1 + v.value * normal(R))));
      const c = p.map(x => (x - 2300) / 10), M = Math.max(5, ...c.map(Math.abs)) * 1.2;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 10.4], label: 'Day', format: n0 }, y: { domain: [-M, M], label: 'Money received so far (thousand)', format: n0 }, legend: [{ label: 'futures: every day', color: C1 }, { label: 'forward: at the end', color: C4 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: c.map((x, i) => [i, x]), color: C1, width: 3 }, { type: 'line', data: [[0, 0], [10, 0], [10, c[10]]], color: C4, width: 3 }, { type: 'points', data: [[10, c[10]]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Gold on day 10: <b>${p[10]}</b></span><span>Result of both: <b>${n0(100 * (p[10] - 2300))}</b></span>`;
      explain(f.calc, [
        ['Futures, first three days (each day the contract is rewritten at the new price, and its value returns to zero):', [1, 2, 3].map(i => T`100\cdot(${p[i]} - ${p[i - 1]}) = ${F(100 * (p[i] - p[i - 1]), 0)}`).join(T`,\quad `)],
        ['Forward: the price remains 2,300 until the end, only its value changes. On day 10:', T`100\cdot(${p[10]} - 2300) = ${F(100 * (p[10] - 2300), 0)}`],
        ['Without interest the two are the same. The difference comes from the interest on the money received or paid in the meantime.', null],
      ]);
    }
    upd();
  }

  function vizCvx(root) {
    const f = frame(root, 'Convexity bias', 'Notional 100 million. A sold FRA and bought interest rate futures both gain if rates fall. By how much is the FRA better?');
    const c = slider(f.ctr, { label: 'Change in the rate', min: -0.03, max: 0.03, step: 0.0025, value: 0.02, format: x => p2(x) }, upd);
    const L = slider(f.ctr, { label: 'Length of the loan (months)', min: 3, max: 24, step: 3, value: 12, format: n0 }, upd);
    function upd() {
      const a = L.value / 12, r0 = 0.04, fut = x => -1e5 * x * a, fra = x => -1e5 * x * a / (1 + (r0 + x) * a), k = 1 / (1 + r0 * a), X = linspace(-0.03, 0.03, 60), D = x => fra(x) - k * fut(x), M = Math.max(D(-0.03), D(0.03)) * 1.15;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-0.03, 0.03], label: 'Change in the rate', format: p0 }, y: { domain: [0, M], label: 'FRA minus futures (thousand)', format: n0 }, legend: [{ label: 'advantage of the sold FRA', color: C1 }], series: [{ type: 'area', data: X.map(x => [x, D(x)]), base: 0, color: C1 }, { type: 'line', data: X.map(x => [x, D(x)]), color: C1, width: 3 }, { type: 'vline', value: 0, color: MUTED }, { type: 'points', data: [[c.value, D(c.value)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>BPV of the futures: <b>${n0(1e8 * a * 1e-4)}</b></span><span>FRA seller: <b>${n1(fra(c.value))} thousand</b></span><span>If the change were opposite: <b>${n1(fra(-c.value))} thousand</b></span>`;
      explain(f.calc, [
        ['Basis point value of the futures: every basis point is worth the same.', T`100{,}000{,}000\cdot\frac{${L.value}}{12}\cdot 0.0001 = ${F(1e4 * a, 0)}`],
        ['FRA: the difference has to be discounted, with the new rate:', T`\frac{${F(-1e5 * c.value * a, 0)}}{1 + ${P(r0 + c.value, 2)}\cdot\frac{${L.value}}{12}} = ${F(fra(c.value), 1)}`],
        ['With an opposite change of the same size:', T`\frac{${F(1e5 * c.value * a, 0)}}{1 + ${P(r0 - c.value, 2)}\cdot\frac{${L.value}}{12}} = ${F(fra(-c.value), 1)}`],
        ['For the seller the gain from a fall in rates is larger than the loss from an equal rise. The effect grows with the length of the period. The figure shows the difference from futures with the same starting slope: never negative, and curved.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/forwards',
    kicker: 'CFA Level I · Derivatives · Readings 70–71',
    title: 'Pricing and Valuation of Forwards and Futures',
    lead: 'You agreed on a price of 105. Half a year has passed, and the share stands at 112. The price in your contract is still 105, but the contract is now worth something. Price and value are two different things with derivatives, and exam questions love to mix them up. In this chapter we follow the value through the life of a contract, then apply all this to interest rates.',
    tex: T`V_t(T) = S_t - F_0(T)\,(1 + R_f)^{-(T - t)}`,
    legend: [['c-beta', 'spot price now'], ['c-prem', 'present value of the agreed price']],
    story: [
      ['dv-val', '<path d="M10 40 C30 40 34 16 54 22 C76 28 82 50 110 14" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 34 H110" stroke="currentColor" stroke-width="3" stroke-dasharray="6 4"/>', 'Price and value', 'Zero, then not'],
      ['dv-rate', '<path d="M12 48 H46 M50 24 H108" stroke="currentColor" stroke-width="6"/><path d="M50 24 H108" stroke="var(--hero-accent)" stroke-width="6"/><path d="M48 54 V12" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Forward rates', 'Loan in the future'],
      ['dv-fra', '<rect x="14" y="14" width="92" height="36" rx="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 26 H60 M28 38 H50" stroke="currentColor" stroke-width="3"/><circle cx="84" cy="32" r="9" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'FRA', 'Interest fixed today'],
      ['dv-fut', '<path d="M14 50 V34 M30 50 V24 M46 50 V38 M62 50 V18 M78 50 V28 M94 50 V12" stroke="var(--hero-accent)" stroke-width="7"/><path d="M8 54 H106" stroke="currentColor" stroke-width="3"/>', 'Futures', 'Settled every day'],
    ],
    secs: [
      ['dv-theory', 'Theory', 'Theory: price is not value', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Forward price</b><p>What is written in the contract. Does not change.</p></div>
<div><b>Value of the forward</b><p>What the contract is worth now. Zero at the start.</p></div>
<div><b>Marked to market</b><p>The contract is recalculated at today’s price, and the difference is paid.</p></div>
<div><b>Spot rate</b><p>Interest rate for a loan starting today.</p></div>
<div><b>Forward rate</b><p>Interest rate agreed today for a loan starting later.</p></div>
<div><b>3m6m</b><p>Starts in 3 months, lasts for 6 months.</p></div>
<div><b>FRA</b><p>Forward rate agreement: a forward on an interest rate.</p></div>
<div><b>Basis point value (BPV)</b><p>Change in value for a 0.01% change in the rate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1980s one of the most liquid contracts in the world was the <b>Eurodollar futures</b> of Chicago, on a three-month interest rate. Swap dealers used it to hedge their swaps, and for years they assumed that futures and forward rates are the same. Around 1994 some dealers noticed that they are not: whoever sells the futures gets money exactly when interest rates are high, so can deposit it well. For distant maturities this was worth several tenths of a percent. Those who had calculated it earned for years on those who had not. This is the <b>convexity bias</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the value is what closing would bring</h3>
<p>If you want to get out of a long forward, sell the asset short today for $S_t$, and set aside the present value of the agreed price. At maturity you take over the asset at $F_0(T)$, and give it back. What is left over today is the <b>value</b> of the contract: spot price minus the present value of the agreed price.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The risk-free rate is known and constant.</b> If it changes, the present value of the agreed price changes too, and with it the value of the contract.</p>
<p><b>2. The other party pays.</b> With an OTC contract the credit risk of the counterparty should be deducted from the value.</p>
<p><b>3. Money market rates are simple rates.</b> With 360-day years and 30-day months. So we multiply, we do not raise to a power.</p>
<p><b>4. Margin earns the same interest.</b> If rates are constant, forward and futures prices are equal.</p>
</div>`],
      ['dv-val', 'Price and value', 'Value of a forward from start to maturity', T`
<table class="t"><tr><th>When?</th><th>Value to the buyer</th></tr>
<tr><td><b>At the start</b></td><td>$V_0(T) = S_0 - F_0(T)(1 + R_f)^{-T} = 0$</td></tr>
<tr><td><b>During its life</b></td><td>$V_t(T) = S_t - F_0(T)(1 + R_f)^{-(T-t)}$</td></tr>
<tr><td><b>At maturity</b></td><td>$V_T(T) = S_T - F_0(T)$</td></tr></table>
<p>The value to the seller is always the opposite. If the asset has costs and benefits:</p>
$$V_t(T) = \left[S_t + PV_t(C) - PV_t(I)\right] - F_0(T)(1 + R_f)^{-(T-t)}$$
<viz val>
<div class="box key"><p>Another way to say it: compare the agreed price with today’s forward price for the same date. $V_t(T) = \left[F_t(T) - F_0(T)\right](1 + R_f)^{-(T-t)}$. If today one would have to agree on a higher price, your old contract is worth something.</p></div>`],
      ['dv-rate', 'Forward rates', 'Interest rates of the future', T`
<p>A loan for three years can also be put together: first two years, then one more. If the rate of the latter is agreed on today, neither of the two can be better:</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Annual compounding</span>$$(1 + Z_3)^3 = (1 + Z_2)^2(1 + F_{2,1})$$</div>
<div class="fcard"><span class="flabel">Money market (simple)</span>$$\small 1 + MRR_{9m}\tfrac{9}{12} = \left(1 + MRR_{3m}\tfrac{3}{12}\right)\left(1 + F_{3m6m}\tfrac{6}{12}\right)$$</div>
</div>
<p>Example: $Z_2 = 3\%$, $Z_3 = 3.4\%$.</p>
$$F_{2,1} = \frac{1.034^3}{1.03^2} - 1 = 4.20\%$$
<viz imp>
<p>What is it good for? For fixing the interest of a later loan, for comparing maturities, and for reading what the market has priced in for the coming period.</p>`],
      ['dv-fra', 'FRA', 'Forward rate agreements', T`
<deal fra>
<table class="t"><tr><th></th><th>Buyer (long)</th><th>Seller (short)</th></tr>
<tr><td>Pays</td><td>fixed (the forward rate)</td><td>the market reference rate</td></tr>
<tr><td>Gains if</td><td>rates rise</td><td>rates fall</td></tr>
<tr><td>Usual user</td><td>who will borrow</td><td>who will deposit</td></tr></table>
<div class="fcard"><span class="flabel">Payment to the buyer at settlement</span>$$\frac{N\,(MRR - F)\cdot\frac{m}{12}}{1 + MRR\cdot\frac{m}{12}}$$</div>
<viz fra>
<ul>
<li>The notional is not exchanged, only the net difference is paid.</li>
<li>Payment is made at the <b>beginning</b> of the loan period, therefore we discount with the actual rate.</li>
<li>One FRA is the same as a swap with a single period. Several FRAs one after the other make a swap.</li>
</ul>`],
      ['dv-fut', 'Futures', 'Futures: price, value and the difference from forwards', T`
<viz mtm>
<table class="t"><tr><th></th><th>Forward</th><th>Futures</th></tr>
<tr><td>Contract price</td><td>constant</td><td>changes every day to the settlement price</td></tr>
<tr><td>Value</td><td>moves with the spot price</td><td>returns to zero after each daily settlement</td></tr>
<tr><td>Cash flow</td><td>at maturity</td><td>every day</td></tr></table>
<h3>When is there a difference between the two prices?</h3>
<table class="t"><tr><th>Interest rates and the futures price</th><th>For the buyer the futures is</th><th>Futures price</th></tr>
<tr><td>constant or uncorrelated</td><td>equally good</td><td>= forward price</td></tr>
<tr><td>positively correlated</td><td>better: receives money when interest is high</td><td>higher</td></tr>
<tr><td>negatively correlated</td><td>worse: receives money when interest is low</td><td>lower</td></tr></table>
<p>In practice maturities are short, so the difference is hardly noticeable. The more forwards are cleared centrally with daily margin, the smaller it is.</p>
<h3>Interest rate futures</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Quoted price</span>$$100 - 100\cdot MRR$$<p>A price of 96.5 means a rate of 3.5%.</p></div>
<div class="fcard"><span class="flabel">Basis point value</span>$$BPV = N\cdot\frac{m}{12}\cdot 0.0001$$</div>
</div>
<div class="box warn"><p><b>Opposite direction to an FRA!</b> The buyer of the futures gains if the <b>rate falls</b>, because the price rises. The buyer of an FRA gains if the rate rises.</p></div>
<viz cvx>`],
      ['dv-prac', 'In practice', 'How is it done in practice? A company fixes the interest of a later loan', T`
<p>“Alder Logistics” will buy trucks in three months, and will need a loan of 20 million euros for six months. The treasurer is afraid of rising rates.</p>
<ol class="steps">
<li><b>Data</b><p>3-month rate 3.0%, 9-month rate 3.5%.</p></li>
<li><b>Implied forward rate</b><span class="who">treasurer</span><p>$\left(\dfrac{1 + 0.035\cdot 0.75}{1 + 0.03\cdot 0.25} - 1\right)\cdot 2 = 3.72\%$</p></li>
<li><b>Offer</b><span class="who">bank</span><p>FRA 3m6m at 3.75%. The 3 basis points are the margin of the bank.</p></li>
<li><b>Contract</b><p>Alder buys the FRA for 20 million. Nothing has to be paid.</p></li>
<li><b>Three months later</b><p>The 6-month rate is 4.6%. The bank pays: $\dfrac{20{,}000{,}000\cdot 0.0085\cdot 0.5}{1 + 0.046\cdot 0.5} = 83{,}089$</p></li>
<li><b>The loan</b><p>Taken out in the market at 4.6%. With the payment of the FRA the total cost is 3.75%.</p></li>
<li><b>And if rates had fallen?</b><p>Alder would have paid the bank, and borrowed more cheaply. The total cost would still be 3.75%.</p></li>
</ol>`],
    ],
    deals: {
      fra: { w: 720, h: 180, aria: 'Forward rate agreement', nodes: { L: { x: 95, y: 75, label: 'Loan market', sub: 'from month 3 to 9', kind: 'mkt', w: 150 }, C: { x: 355, y: 75, label: 'Borrower', sub: 'long FRA', kind: 'me', w: 120 }, B: { x: 625, y: 75, label: 'Bank', sub: 'short FRA', kind: 'bank', w: 120 } }, edges: [{ from: 'C', to: 'L', label: 'MRR', color: 'c1' }, { from: 'B', to: 'C', label: 'MRR', color: 'c1', lane: 1 }, { from: 'C', to: 'B', label: 'fixed rate', color: 'c4', lane: 1 }], caption: 'Actually only the present value of the difference changes hands in month 3. The borrower ends up with the fixed rate.' },
    },
    viz: { val: vizVal, imp: vizImp, fra: vizFra, mtm: vizMtm, cvx: vizCvx },
    qa: [
      ['Explain the difference between the price and the value of a forward contract.', 'The price is the amount at which the underlying will be traded, fixed in the contract at the start. The value is what the contract is worth to one of the parties at a given moment. At the start the price is set so that the value is zero. Later, if the spot price rises, the value becomes positive for the buyer and equally negative for the seller, while the price does not change. During the life the value is the spot price minus the present value of the forward price, at maturity simply the difference between spot and forward price.', ['price fixed', 'value zero at start', 'spot minus PV', 'zero-sum']],
      ['How is an implied forward rate determined, and why must it hold?', 'Lending for the long term has to bring the same as lending for the shorter one, and then lending on at the forward rate agreed today. The forward rate is the one that makes the two equal. If a forward rate in the market were higher, one could borrow for the long term, lend for the short, and lend on at this forward rate, with a riskless profit.', ['two strategies', 'equal ending value', 'no arbitrage', 'break-even rate']],
      ['What is an FRA, who buys it, and why is the payment discounted?', 'A forward rate agreement is a forward on an interest rate. The buyer pays the fixed rate and receives the market reference rate on a notional amount, and only the net difference is paid. It is bought by those who will borrow and are afraid of rising rates. Interest on a loan is due at the end of the loan period, but the FRA is settled at its beginning, so the difference is discounted at the actual market rate.', ['forward on a rate', 'pay fixed, receive floating', 'future borrower', 'settled at the beginning']],
      ['Why may forward and futures prices differ?', 'Because futures are settled daily. If the futures price is positively correlated with interest rates, the buyer receives money when it can be invested at a high rate, and pays when borrowing is cheap. This makes futures more attractive than forwards, so their price is higher. With a negative correlation it is the opposite. If rates are constant or uncorrelated with the price, the two are equal. In practice, with short maturities, the difference is negligible.', ['daily settlement', 'positive correlation: higher', 'negative: lower', 'small in practice']],
      ['What is convexity bias?', 'The payment of an interest rate futures is the same for every basis point. The payment of a forward rate agreement is the present value of the interest difference, discounted at the realized rate. If the rate rises, the payment is discounted more, if it falls, less. Therefore for the party who gains from falling rates the gain is larger than the loss from an equal rise: the value of the forward is convex, as with bonds. The effect is important for long periods.', ['futures linear', 'forward discounted', 'asymmetric', 'longer periods']],
    ],
    probs: [
      ['Value during the life', 'You bought a 2-year forward when the spot price was 150 and the risk-free rate 4%. After 8 months the spot price is 145, the rate is the same. How much is the value to you? How much would it be at maturity if the spot price is 170?', [
        ['Agreed price', T`$$150\cdot 1.04^2 = 162.24$$`],
        ['Remaining time', T`$$24 - 8 = 16\ \text{months} = 1.3333\ \text{years}$$`],
        ['Value', T`$$145 - \frac{162.24}{1.04^{1.3333}} = 145 - 153.98 = -8.98$$`],
        ['At maturity', T`$$170 - 162.24 = 7.76$$`]]],
      ['Implied forward rate', 'Zero-coupon rates: 1 year 2.5%, 3 years 3.3%. How much is the 1y2y forward rate?', [
        ['Equality', T`$$1.033^3 = 1.025\cdot(1 + F_{1,2})^2$$`],
        ['Solution', T`$$\sqrt{\frac{1.102303}{1.025}} - 1 = \sqrt{1.075418} - 1 = 3.70\%$$`]]],
      ['Money market forward rate and FRA', '6-month rate 2.8%, 12-month rate 3.2%. (a) How much is F(6m6m)? (b) You buy an FRA at this rate for 50 million. In half a year the 6-month rate is 3.0%. How much is paid, and by whom?', [
        ['(a)', T`$$\left(\frac{1 + 0.032}{1 + 0.028\cdot 0.5} - 1\right)\cdot 2 = \left(\frac{1.032}{1.014} - 1\right)\cdot 2 = 3.55\%$$`],
        ['(b) Interest difference', T`$$50{,}000{,}000\cdot(3.0\% - 3.55\%)\cdot 0.5 = -137{,}500$$`],
        ['Discounted', T`$$\frac{-137{,}500}{1 + 0.03\cdot 0.5} = -135{,}468$$ The buyer pays the seller.`]]],
      ['Interest rate futures', 'The price of a futures on a 3-month rate is 96.20, notional 1 million. How much is the implied rate and the BPV? You buy ten contracts, and the price goes up to 96.45. What is your result?', [
        ['Rate', T`$$100 - 96.20 = 3.80\%$$`],
        ['BPV', T`$$1{,}000{,}000\cdot\frac{3}{12}\cdot 0.0001 = 25$$`],
        ['Change', T`$$96.45 - 96.20 = 0.25 = 25\ \text{basis points}$$`],
        ['Result', T`$$10\cdot 25\cdot 25 = 6{,}250\ \text{gain}$$`]]],
      ['Value with a dividend', 'Agreed price 82, 3 months to maturity, spot price 90, a dividend of 1.2 is due in one month. Interest rate 5%. How much is the value to the seller?', [
        ['PV of the dividend', T`$$\frac{1.2}{1.05^{1/12}} = 1.195$$`],
        ['PV of the agreed price', T`$$\frac{82}{1.05^{0.25}} = 81.006$$`],
        ['Value to the buyer', T`$$90 - 1.195 - 81.006 = 7.80$$`],
        ['To the seller', T`$$-7.80$$`]]],
    ],
    mcq: [
      ['At the start the value of a forward is:', ['the forward price', 'zero', 'the spot price'], 1, 'The price is set accordingly.'],
      ['During the life of a forward contract:', ['price and value both change', 'price is constant, value changes', 'value is constant, price changes'], 1, 'Without mark-to-market.'],
      ['Spot price 60, agreed price 63, maturity in one year, rate 5%. Value to the buyer:', ['−3', '0', '+3'], 1, '60 − 63/1.05 = 0.'],
      ['At maturity the value to the seller is:', [T`$S_T - F_0(T)$`, T`$F_0(T) - S_T$`, 'zero'], 1, 'Opposite to that of the buyer.'],
      ['2y1y means:', ['a 2-year rate in one year', 'a 1-year rate in two years', 'a 3-year spot rate'], 1, 'First the start, then the length.'],
      ['Who buys an FRA to hedge?', ['A future borrower', 'A future depositor', 'The owner of a floating-rate bond'], 0, 'They are afraid of rising rates.'],
      ['The payment of an FRA is discounted, because:', ['it is paid at the beginning of the loan period', 'the notional is exchanged', 'the counterparty may fail'], 0, 'Interest would be due at the end.'],
      ['After daily settlement the value of a futures contract is:', ['equal to the margin', 'zero', 'equal to the futures price'], 1, 'The gain has been paid out.'],
      ['If interest rates are positively correlated with the futures price, compared with the forward price the futures price is:', ['higher', 'lower', 'the same'], 0, 'Money arrives when interest is high.'],
      ['An interest rate futures is quoted at 97.25. The implied rate:', ['2.75%', '7.25%', '97.25%'], 0, '100 − 97.25.'],
      ['Rates rise. Who gains?', ['The buyer of an interest rate futures', 'The buyer of an FRA', 'Both'], 1, 'The price of the futures falls.'],
      ['Convexity bias is most significant for:', ['short periods', 'long periods', 'share forwards'], 1, 'Discounting has a larger effect.'],
    ],
    sum: {
      formulas: [
        ['value during the life', T`$V_t(T) = S_t - F_0(T)(1 + R_f)^{-(T-t)}$`, 'buyer'],
        ['with costs and benefits', T`$[S_t + PV_t(C) - PV_t(I)] - F_0(T)(1 + R_f)^{-(T-t)}$`, ''],
        ['at maturity', T`$V_T(T) = S_T - F_0(T)$`, ''],
        ['implied forward rate', T`$(1 + Z_B)^B = (1 + Z_A)^A(1 + F_{A,B-A})^{B-A}$`, ''],
        ['FRA payment', T`$\dfrac{N(MRR - F)\frac{m}{12}}{1 + MRR\frac{m}{12}}$`, 'to the buyer'],
        ['interest rate futures', T`$\text{price} = 100 - 100\cdot MRR$`, ''],
        ['basis point value', T`$BPV = N\cdot\frac{m}{12}\cdot 0.0001$`, ''],
      ],
      mistakes: [['Mixing up price and value.', 'The price is in the contract, the value is what it is worth now.'], ['Discounting with the entire maturity.', 'Only with the remaining time.'], ['Forgetting to discount the FRA payment.', 'It is paid at the beginning of the loan.'], ['Thinking that the buyer of an interest rate futures gains from rising rates.', 'From falling ones: the quote is 100 minus the rate.'], ['Raising money market rates to a power.', 'They are simple rates.']],
      terms: [['FRA', 'forward rate agreement'], ['implied forward rate', 'follows from two spot rates'], ['3m6m', 'in 3 months, for 6 months'], ['MRR', 'market reference rate'], ['BPV', 'basis point value'], ['convexity bias', 'forward is curved, futures is linear']],
      goals: [['Value and price of a forward: start, life, maturity', '<a href="#dv-val">Part 1</a>, T1, P1, P5'], ['Forward rates and their uses', '<a href="#dv-rate">Part 2</a>, <a href="#dv-fra">Part 3</a>, T2, T3, P2, P3'], ['Value and price of forwards and futures', '<a href="#dv-fut">Part 4</a>, P4'], ['Why forward and futures prices differ', '<a href="#dv-fut">Part 4</a>, T4, T5']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { S: ['Spot price', 'Market price of the asset at the given time.'], F0: ['Agreed forward price', 'Fixed at the start.'], V: ['Value of the forward', 'To the buyer, at time t.'], R: ['Risk-free rate', 'Effective annual rate.'], PV: ['Present value at time t', ''], Z: ['Zero-coupon (spot) rate', 'For the given number of years.'], Fr: ['Forward rate', 'First number: when it starts. Second: how long it lasts.'], MRR: ['Market reference rate', ''], BPV: ['Basis point value', ''], N: ['Notional', ''] },
    symbols: [[/(?<![A-Za-z\\])S_[0tT]/, 'S'], ['F_0(T)', 'F0'], [/(?<![A-Za-z\\])V_[0tT](?:\(T\))?/, 'V'], ['R_f', 'R'], ['PV_t', 'PV'], [/(?<![A-Za-z\\])Z_[23AB]/, 'Z'], [/(?<![A-Za-z\\])F_\{(?:\d,\d|3m6m|A,B-A)\}/, 'Fr'], ['BPV', 'BPV']],
    terms: [['zero-coupon rates', 'Yield of a bond that pays only at maturity.'], ['annualized', 'Expressed for a year.'], ['reference rate', 'For example SOFR or EURIBOR.'], ['notional', 'Basis for calculating interest, does not change hands.'], ['positively correlated', 'They usually move in the same direction.'], ['negatively correlated', 'They usually move in opposite directions.']],
  });
})();
