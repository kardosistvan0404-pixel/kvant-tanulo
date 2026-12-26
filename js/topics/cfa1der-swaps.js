/* CFA Level I · Derivatives · Reading 72: Pricing and Valuation of Interest Rates and Other Swaps
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars } = KT.tools;

  /* annual spot curve from a level and a slope: S(t) = a + b (t − 1) */
  const curve = (a, b, n) => { const S = [...Array(n).keys()].map(i => a + b * i), D = S.map((s, i) => (1 + s) ** -(i + 1)), f = D.map((d, i) => (i ? D[i - 1] : 1) / d - 1), A = D.reduce((x, y) => x + y, 0); return { S, D, f, A, k: (1 - D[n - 1]) / A }; };

  function vizPar(root) {
    const f = frame(root, 'Where does the swap rate come from?', 'Five-year swap with annual payments. The spot curve starts from the first rate and changes evenly.');
    const a = slider(f.ctr, { label: '1-year spot rate', min: 0.005, max: 0.08, step: 0.0025, value: 0.025, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Spot rate changes by', min: -0.005, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    function upd() {
      const c = curve(a.value, b.value, 5), M = Math.max(...c.f, c.k) * 1.2, lo = Math.min(0, ...c.f) * 1.2;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0.4, 5.6], label: 'Year', format: n0, ticks: [1, 2, 3, 4, 5] }, y: { domain: [lo, M], label: 'Rate', format: p1 }, legend: [{ label: 'forward rate (expected floating payment)', color: C1 }, { label: 'swap rate', color: C4 }], series: [...c.f.map((x, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, x], color: C1, width: 30 })), { type: 'line', data: [[0.5, c.k], [5.5, c.k]], color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Par swap rate: <b>${p2(c.k)}</b></span><span>Lowest and highest forward rate: <b>${p2(Math.min(...c.f))}</b> and <b>${p2(Math.max(...c.f))}</b></span>`;
      explain(f.calc, [
        ['Discount factors from the spot rates:', c.D.map((d, i) => T`\frac{1}{${F(1 + c.S[i], 4)}^{${i + 1}}} = ${F(d, 4)}`).slice(0, 2).join(T`,\quad `) + T`,\ \ldots,\ ${F(c.D[4], 4)}`],
        ['Forward rates from them, for example in the second year:', T`\frac{${F(c.D[0], 4)}}{${F(c.D[1], 4)}} - 1 = ${P(c.f[1], 2)}`],
        ['Present value of the floating payments (per 1 of notional). It is always 1 minus the last discount factor:', T`1 - ${F(c.D[4], 4)} = ${F(1 - c.D[4], 4)}`],
        ['The fixed payment has to be worth the same, so we divide by the sum of the discount factors:', T`F = \frac{${F(1 - c.D[4], 4)}}{${F(c.A, 4)}} = ${P(c.k, 2)}`],
        ['The swap rate is thus an average of the forward rates, weighted by the discount factors.', null],
      ]);
    }
    upd();
  }

  function vizFras(root) {
    const f = frame(root, 'A swap as a series of FRAs', 'The same five-year swap. How much is each payment worth to the fixed payer today? Notional: 100 million.');
    const b = slider(f.ctr, { label: 'Spot rate changes by', min: -0.005, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    const k = slider(f.ctr, { label: 'Fixed rate differs from the par rate by', min: -0.01, max: 0.01, step: 0.001, value: 0, format: p1 }, upd);
    function upd() {
      const c = curve(0.025, b.value, 5), K = c.k + k.value, V = c.f.map((x, i) => 100 * (x - K) * c.D[i]), s = V.reduce((x, y) => x + y, 0), M = Math.max(0.5, ...V.map(Math.abs)) * 1.2;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0.4, 5.6], label: 'Year', format: n0, ticks: [1, 2, 3, 4, 5] }, y: { domain: [-M, M], label: 'Present value (million)', format: n1 }, legend: [{ label: 'positive value', color: C3 }, { label: 'negative value', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, ...V.map((x, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, x], color: x >= 0 ? C3 : C2, width: 30 }))] });
      f.out.innerHTML = `<span>Sum, value of the swap: <b>${n2(Math.abs(s) < 0.005 ? 0 : s)} million</b></span><span>Fixed rate: <b>${p2(K)}</b></span>`;
      explain(f.calc, [
        ['Year 1: (forward rate − fixed rate) · notional · discount factor', T`(${P(c.f[0], 2)} - ${P(K, 2)})\cdot 100\cdot ${F(c.D[0], 4)} = ${F(V[0], 3)}`],
        ['Year 5:', T`(${P(c.f[4], 2)} - ${P(K, 2)})\cdot 100\cdot ${F(c.D[4], 4)} = ${F(V[4], 3)}`],
        ['All five together:', T`${V.map((v, i) => (i && v >= 0 ? '+' : '') + F(v, 3)).join(' ')} = ${F(Math.abs(s) < 5e-4 ? 0 : s, 3)}`],
        [Math.abs(k.value) < 1e-9 ? 'The individual FRAs are not worth zero, only their sum is. A single FRA would have a different rate for each year.' : 'The fixed rate is not the par rate, so the swap already has a value at the start. One party has to pay this to the other.', null],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'Value of a swap one year later', 'Originally 5 years, fixed rate 3%, notional 100 million. A payment has just been made, 4 years are left.');
    const a = slider(f.ctr, { label: '1-year spot rate now', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Spot rate changes by', min: -0.005, max: 0.01, step: 0.0005, value: 0.002, format: p2 }, upd);
    const w = slider(f.ctr, { label: 'We are the', min: 0, max: 1, step: 1, value: 0, format: x => ['fixed payer', 'fixed receiver'][x] }, upd);
    function upd() {
      const c = curve(a.value, b.value, 4), fl = 100 * (1 - c.D[3]), fx = 3 * c.A, sg = w.value ? -1 : 1, v = sg * (fl - fx), m = 80 / Math.max(fl, fx, 1);
      f.plot.innerHTML = bars([{ label: 'PV of floating payments', w: Math.max(0, fl * m), color: C1, text: n2(fl) }, { label: 'PV of fixed payments', w: fx * m, color: C4, text: n2(fx) }, { label: 'Difference', w: Math.abs(fl - fx) * m, color: v >= 0 ? C3 : C2, text: n2(v) }]);
      f.out.innerHTML = `<span>Value to us: <b>${n2(v)} million</b></span><span>Par swap rate for 4 years now: <b>${p2(c.k)}</b></span>`;
      explain(f.calc, [
        ['Discount factors for 1, 2, 3, 4 years:', c.D.map(d => F(d, 4)).join(T`,\ `)],
        ['Present value of the floating side:', T`100\cdot(1 - ${F(c.D[3], 4)}) = ${F(fl)}`],
        ['Of the fixed side:', T`100\cdot 3\%\cdot ${F(c.A, 4)} = ${F(fx)}`],
        ['Value to the fixed payer: floating minus fixed.', T`${F(fl)} - ${F(fx)} = ${F(fl - fx)}`],
        ['Another way: today’s swap rate minus the old one, for four years.', T`100\cdot(${P(c.k, 2)} - 3.00\%)\cdot ${F(c.A, 4)} \approx ${F(100 * (c.k - 0.03) * c.A)}`],
        [fl > fx + 0.005 ? 'Rates are higher than was expected at the start: good for the fixed payer.' : fl < fx - 0.005 ? 'Rates are lower than was expected: good for the fixed receiver.' : 'The value is about zero.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1der/swaps',
    kicker: 'CFA Level I · Derivatives · Reading 72',
    title: 'Pricing and Valuation of Swaps',
    lead: 'One party pays 3% every year, the other what the market happens to say. How do they know that this is fair? By making both sides worth the same today. The 3% is the “price” of the swap, and is written in the contract. The value starts from zero, and moves with interest rates from the next day on. This chapter shows where the fair rate comes from, and how to value the swap later.',
    tex: T`\sum_{i=1}^{n}\frac{MRR_i}{(1 + S_i)^i} = \sum_{i=1}^{n}\frac{F}{(1 + S_i)^i}`,
    legend: [['c-beta', 'expected floating payments'], ['c-prem', 'the same fixed payment every time']],
    story: [
      ['ds-fwd', '<path d="M16 50 V34 M36 50 V28 M56 50 V22 M76 50 V16 M96 50 V12" stroke="currentColor" stroke-width="9"/><path d="M8 26 H108" stroke="var(--hero-accent)" stroke-width="4"/>', 'Many forwards', 'One common rate'],
      ['ds-par', '<path d="M60 10 V50 M22 22 H98" stroke="currentColor" stroke-width="3"/><rect x="12" y="24" width="24" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="84" y="24" width="24" height="16" rx="3" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Par swap rate', 'Two equal sides'],
      ['ds-val', '<path d="M10 32 C30 32 34 14 56 18 C80 22 84 46 110 38" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 32 H110" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Value', 'When rates move'],
      ['ds-other', '<circle cx="34" cy="32" r="17" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="86" cy="32" r="17" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M50 24 H70 M70 40 H50" stroke="currentColor" stroke-width="3"/>', 'Other swaps', 'Currency, equity'],
    ],
    secs: [
      ['ds-theory', 'Theory', 'Theory: two loans face to face', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Swap</b><p>Agreement to exchange a series of payments.</p></div>
<div><b>Notional</b><p>Payments are calculated on it. With an interest rate swap it is not exchanged.</p></div>
<div><b>Fixed payer</b><p>Pays the fixed, receives the floating rate.</p></div>
<div><b>Fixed receiver</b><p>The other party: receives the fixed rate.</p></div>
<div><b>Swap rate (price)</b><p>The fixed rate in the contract. Does not change.</p></div>
<div><b>Par swap rate</b><p>With which the swap is worth zero today.</p></div>
<div><b>Value of the swap</b><p>Difference between the present values of the two sides.</p></div>
<div><b>Net payment</b><p>Only the difference between the two payments changes hands.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1981 the <b>World Bank</b> wanted to borrow Swiss francs and German marks, because interest was low on them, but had already used up investors’ appetite there. <b>IBM</b> had debts in exactly these currencies, but would have preferred dollars. So the World Bank borrowed dollars, and the two took over each other’s payments. Neither had to repay anything early. This was the first famous swap. Forty years later the notional of outstanding swaps is hundreds of trillions. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: paying fixed = borrowing fixed, lending floating</h3>
<p>If somebody borrows 100 at a fixed rate, and lends it at once at a floating rate, then the principal amounts cancel out, and what is left is: pays fixed, receives floating. <b>This is exactly the swap.</b> So for pricing we do not need a new theory, only the present value of two bonds.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The floating rate follows the forward rates.</b> We do not claim that this is what will happen. But since future rates can be locked in at this level, for valuation we can calculate as if this were certain.</p>
<p><b>2. No arbitrage.</b> Swap, FRAs and bonds have to be consistent with each other.</p>
<p><b>3. Both parties pay.</b> Otherwise credit risk has to be taken into account. In most cases it is reduced by central clearing.</p>
<p><b>4. The same curve for discounting and forecasting.</b> Today banks use separate ones. The exam works with a single one.</p>
</div>`],
      ['ds-fwd', 'Forwards', 'Swap as a series of forwards', T`
<deal legs>
<p>At every payment date the fixed payer receives $MRR_n - F$. The same as with a long FRA with a contract rate of $F$. Thus a swap of four quarters is:</p>
<table class="t"><tr><th>Payment</th><th>Amount</th><th>What does it correspond to?</th></tr>
<tr><td>1st</td><td>$MRR_1 - F$</td><td>known today already</td></tr>
<tr><td>2nd</td><td>$MRR_2 - F$</td><td>FRA from month 3</td></tr>
<tr><td>3rd</td><td>$MRR_3 - F$</td><td>FRA from month 6</td></tr>
<tr><td>4th</td><td>$MRR_4 - F$</td><td>FRA from month 9</td></tr></table>
<viz fras>
<table class="t"><tr><th></th><th>Series of FRAs</th><th>Swap</th></tr>
<tr><td>Rate</td><td>different for every date (its own forward rate)</td><td>the same for all</td></tr>
<tr><td>Value at the start</td><td>zero for each one</td><td>zero only for all together</td></tr>
<tr><td>Payment</td><td>discounted, at the beginning of the period</td><td>in full, at the end of the period</td></tr></table>`],
      ['ds-par', 'Par swap rate', 'Price of a swap: the par swap rate', T`
<ol class="steps">
<li><b>Spot curve</b><p>We need the spot rate for every payment date.</p></li>
<li><b>Implied forward rates</b><p>These replace the unknown floating payments.</p></li>
<li><b>Equality</b><p>Present value of floating payments = present value of fixed payments.</p></li>
<li><b>Solution for $F$</b><p>There is only one unknown.</p></li>
</ol>
<div class="fgrid"><div class="fcard"><span class="flabel">Par swap rate from discount factors</span>$$F = \frac{1 - DF_n}{DF_1 + DF_2 + \ldots + DF_n}$$</div></div>
<details class="derive"><summary>Why is the floating side worth $1 - DF_n$?</summary><p>If we have 1 today, we can deposit it again and again at the floating rate. We receive the floating interest in every period, and at the end 1 is left. So: floating payments + 1 at the end = 1 today. The present value of the 1 at the end is $DF_n$, therefore the floating payments are worth $1 - DF_n$.</p></details>
<p><b>Example.</b> Spot rates: 3%, 3.5%, 4%. The discount factors: 0.97087, 0.93351, 0.88900.</p>
$$F = \frac{1 - 0.88900}{0.97087 + 0.93351 + 0.88900} = \frac{0.11100}{2.79338} = 3.97\%$$
<viz par>
<p>This is the same as the <b>par rate</b> of a bond: the coupon with which its price is exactly 100.</p>`],
      ['ds-val', 'Value', 'Value of a swap during its life', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">To the fixed payer</span>$$V = PV(\text{floating}) - PV(\text{fixed})$$</div>
<div class="fcard"><span class="flabel">To the fixed receiver</span>$$V = PV(\text{fixed}) - PV(\text{floating})$$</div>
</div>
<viz val>
<table class="t"><tr><th>Expected floating rates</th><th>Fixed payer</th><th>Fixed receiver</th></tr>
<tr><td>rise</td><td>gains</td><td>loses</td></tr>
<tr><td>fall</td><td>loses</td><td>gains</td></tr></table>
<div class="compare">
<div><b>Price of the swap</b><p>The fixed rate in the contract. Settled at the start, does not change.</p></div>
<div><b>Value of the swap</b><p>Zero at the start, later positive for one, and equally negative for the other.</p></div>
</div>
<p>For whoever remembers better in terms of bonds: the fixed receiver has <i>bought a fixed-rate bond, and issued a floating-rate one</i>. If rates rise, the former falls in price.</p>`],
      ['ds-other', 'Other swaps', 'Swaps with other underlyings', T`
<table class="t"><tr><th>Swap</th><th>One side pays</th><th>Other side pays</th><th>Is the notional exchanged?</th></tr>
<tr><td><b>Interest rate</b></td><td>fixed interest</td><td>floating interest</td><td>no</td></tr>
<tr><td><b>Currency</b></td><td>interest in one currency</td><td>interest in the other currency</td><td>usually yes, at the start and at the end</td></tr>
<tr><td><b>Equity</b></td><td>return of a share or index</td><td>fixed or floating interest</td><td>no</td></tr>
<tr><td><b>Commodity</b></td><td>fixed price</td><td>market price</td><td>no</td></tr>
<tr><td><b>Credit default</b></td><td>regular premium</td><td>loss after a credit event</td><td>no (a contingent claim)</td></tr></table>
<p>The principle of pricing is the same for all: the fixed element is chosen so that at the start the present value of the two sides is equal. The details come at Level II.</p>`],
      ['ds-prac', 'In practice', 'How is it done in practice? A hospital fixes its loan', T`
<p>“Saint Anna Hospital” has a floating-rate loan of 40 million euros, 4 years left, interest: MRR + 1.4%. The finance director wants to plan ahead.</p>
<ol class="steps">
<li><b>Request</b><span class="who">finance director</span><p>4-year swap, 40 million, annual payments, the hospital pays fixed.</p></li>
<li><b>Curve</b><span class="who">bank</span><p>Spot rates: 2.8%, 3.0%, 3.2%, 3.3%. Discount factors: 0.97276, 0.94260, 0.90983, 0.87821.</p></li>
<li><b>Par rate</b><p>$\dfrac{1 - 0.87821}{3.70341} = 3.29\%$</p></li>
<li><b>Quote</b><p>3.33%. The 4 basis points cover the costs and profit of the bank: about 59 thousand euros in present value.</p></li>
<li><b>Result</b><p>Loan: MRR + 1.4%. Swap: receives MRR, pays 3.33%. Total cost: 4.73%, whatever happens to the rates.</p></li>
<li><b>Two years later</b><p>The 2-year swap rate is 2.1%. The value of the swap to the hospital is negative, about −0.95 million. This is a problem only if it wants to repay the loan early, because then the swap has to be closed as well.</p></li>
<li><b>Lesson</b><p>The maturity of the hedge should be the same as that of the loan, and the possibility of early repayment has to be considered in advance.</p></li>
</ol>`],
    ],
    deals: {
      legs: { type: 'cf', n: 4, ticks: ['today', '3m', '6m', '9m', '12m'], rowH: 76, left: 170, right: 70, aria: 'Cash flows of a swap for the fixed payer', rows: [{ name: 'Floating side', sub: 'we receive', flows: [{ t: 1, v: 6, text: 'MRR₁', color: 'c1' }, { t: 2, v: 7, text: 'MRR₂', color: 'c1' }, { t: 3, v: 8, text: 'MRR₃', color: 'c1' }, { t: 4, v: 9, text: 'MRR₄', color: 'c1' }] }, { name: 'Fixed side', sub: 'we pay', flows: [{ t: 1, v: -7.5, text: 'F', color: 'c4' }, { t: 2, v: -7.5, text: 'F', color: 'c4' }, { t: 3, v: -7.5, text: 'F', color: 'c4' }, { t: 4, v: -7.5, text: 'F', color: 'c4' }] }], caption: 'One-year swap with quarterly payments, from the point of view of the fixed payer. MRR₁ is already known today.' },
    },
    viz: { par: vizPar, fras: vizFras, val: vizVal },
    qa: [
      ['In what sense is a swap a series of forward contracts, and what is the difference?', 'Every payment of an interest rate swap is the difference between the floating and the fixed rate, just like the payoff of an FRA. So a swap can be replicated with a series of FRAs whose contract rate is the swap rate. The difference is that a normal FRA has its own forward rate, and is worth zero by itself. In a swap the same fixed rate applies to every period, so some of the FRAs in it have a positive, others a negative value, and only their sum is zero.', ['net payment like an FRA', 'one fixed rate', 'individual values not zero', 'sum zero']],
      ['How is the par swap rate determined?', 'We take the spot rates for the payment dates, derive the implied forward rates from them, and use these as the expected floating payments. The par swap rate is the fixed rate that makes the present value of fixed payments equal to that of the floating ones. With discount factors: one minus the last discount factor, divided by the sum of the discount factors. With this rate the swap is worth zero at the start.', ['spot curve', 'forward rates', 'equal present values', 'zero value']],
      ['Contrast the price and the value of a swap.', 'The price is the fixed swap rate in the contract, set at the start and unchanged. The value is the difference between the present values of the two sides at a given moment. At the start it is zero. Later it changes with the expected floating rates: if they rise, the swap gains value for the fixed payer, and loses the same amount for the fixed receiver.', ['price = fixed rate', 'value = difference of PVs', 'zero at start', 'rates rise: payer gains']],
      ['How can the fixed-payer position be replicated with bonds?', 'By borrowing the notional at a fixed rate and lending it at the floating rate. The principal amounts cancel at the start and at the end, and what is left is a series of payments: fixed interest out, floating interest in. This is the same cash flow as that of a fixed payer. So the value of the swap is that of a floating-rate bond minus that of a fixed-rate bond.', ['borrow fixed', 'lend floating', 'principal cancels', 'difference of two bonds']],
      ['Why would a company enter a swap instead of refinancing its loan?', 'Because a swap changes the interest from floating to fixed, or the other way round, without touching the loan. There is no early repayment fee, no new negotiation, and costs are low. What it receives in the swap covers the interest of the loan, and what remains is the rate of the other side plus the margin of the loan. In return it takes on counterparty risk, and the swap may have a negative value if it has to be closed early.', ['exposure changed', 'loan unchanged', 'low cost', 'closing value']],
    ],
    probs: [
      ['Par swap rate', 'Spot rates for 1, 2 and 3 years: 4%, 4.4%, 4.6%. How much is the 3-year par swap rate with annual payments?', [
        ['Discount factors', T`$$\frac{1}{1.04} = 0.96154,\quad \frac{1}{1.044^2} = 0.91749,\quad \frac{1}{1.046^3} = 0.87379$$`],
        ['Sum', T`$$0.96154 + 0.91749 + 0.87379 = 2.75281$$`],
        ['Rate', T`$$\frac{1 - 0.87379}{2.75281} = 4.59\%$$`]]],
      ['From forward rates', 'With the data of the previous problem calculate the forward rates, and check that the present values of the two sides are equal.', [
        ['Forward rates', T`$$4.00\%,\quad \frac{0.96154}{0.91749} - 1 = 4.80\%,\quad \frac{0.91749}{0.87379} - 1 = 5.00\%$$`],
        ['Floating side', T`$$0.04\cdot 0.96154 + 0.0480\cdot 0.91749 + 0.0500\cdot 0.87379 = 0.1262$$`],
        ['Fixed side', T`$$0.0459\cdot 2.75281 = 0.1263$$ The difference comes from rounding.`]]],
      ['Value after a year', 'You pay 4.59% fixed on 50 million. A year later (right after a payment) the 1- and 2-year spot rates are 3.2% and 3.5%. How much is the swap worth to you?', [
        ['Discount factors', T`$$\frac{1}{1.032} = 0.96899,\qquad \frac{1}{1.035^2} = 0.93351$$`],
        ['Floating side', T`$$50\cdot(1 - 0.93351) = 3.3245$$`],
        ['Fixed side', T`$$50\cdot 0.0459\cdot 1.90250 = 4.3662$$`],
        ['Value', T`$$3.3245 - 4.3662 = -1.04\ \text{million}$$ Rates have fallen, so the fixed payer loses.`]]],
      ['Net payment', 'Quarterly swap, notional 60 million, fixed 3.6%. The reference rate was 4.2% at the beginning of the quarter, 4.6% at its end. Who pays how much?', [
        ['The rate at the beginning counts', T`$$60{,}000{,}000\cdot(4.2\% - 3.6\%)\cdot\frac{1}{4} = 90{,}000$$`],
        ['Direction', 'The floating payer pays 90,000 to the fixed payer.']]],
    ],
    mcq: [
      ['The price of an interest rate swap is:', ['its present value', 'its fixed rate', 'its notional'], 1, 'Specified in the contract.'],
      ['At the start, a swap at the par swap rate is worth:', ['zero to both parties', 'the notional', 'a positive amount to the fixed payer'], 0, 'This is how the rate is set.'],
      ['The FRAs that make up a swap at the start:', ['are each worth zero', 'may individually have nonzero values', 'all have positive values'], 1, 'Only their sum is zero.'],
      ['Expected floating rates rise. The value of the swap increases for:', ['the fixed payer', 'the fixed receiver', 'neither party'], 0, 'They receive the floating rate.'],
      ['The fixed-payer position is equivalent to:', ['borrowing fixed and lending floating', 'borrowing floating and lending fixed', 'holding a fixed-rate bond'], 0, 'Principal amounts cancel.'],
      ['Which payment of a swap is known at the start?', ['The first floating payment', 'The last floating payment', 'None'], 0, 'Set by today’s rate.'],
      ['Discount factors: 0.96, 0.92. The 2-year par swap rate:', ['4.00%', '4.26%', '8.00%'], 1, '0.08/1.88.'],
      ['The spot curve is upward sloping. In a par swap the first payments are expected to be:', ['received by the fixed payer', 'paid by the fixed payer', 'zero'], 1, 'At first floating rates are below the fixed rate.'],
      ['A swap has a value of +2 million to the fixed payer. To the fixed receiver:', ['+2 million', '0', '−2 million'], 2, 'Zero-sum.'],
      ['The present value of the floating side per 1 of notional is:', [T`$1 - DF_n$`, T`$DF_n$`, T`$\sum DF_i$`], 0, 'It does not depend on the shape of the curve in between.'],
      ['To change a floating-rate loan into fixed, the borrower enters a swap as:', ['the fixed payer', 'the fixed receiver', 'the protection buyer'], 0, 'Receives floating, which covers the loan.'],
      ['In which swap is the notional usually exchanged?', ['Interest rate swap', 'Currency swap', 'Equity swap'], 1, 'The two amounts are in different currencies.'],
    ],
    sum: {
      formulas: [
        ['equality at the start', T`$\sum\dfrac{MRR_i}{(1 + S_i)^i} = \sum\dfrac{F}{(1 + S_i)^i}$`, ''],
        ['par swap rate', T`$F = \dfrac{1 - DF_n}{\sum DF_i}$`, ''],
        ['discount factor', T`$DF_i = \dfrac{1}{(1 + S_i)^i}$`, 'annual payments'],
        ['value to the fixed payer', T`$PV(\text{floating}) - PV(\text{fixed})$`, ''],
        ['net payment', T`$N(MRR - F)\cdot\dfrac{1}{m}$`, T`to the fixed payer; $m$ payments a year`],
      ],
      mistakes: [['Mixing up the price and the value of a swap.', 'The price is a rate, the value an amount of money.'], ['Thinking the swap rate is the simple average of forward rates.', 'It is weighted by discount factors.'], ['Using the rate at the end of the period.', 'The one at the beginning.'], ['Thinking each FRA in the swap is worth zero.', 'Only their sum.'], ['Mixing up who gains if rates rise.', 'The fixed payer.']],
      terms: [['par swap rate', 'the swap is worth zero with it'], ['fixed payer / receiver', 'pays / receives fixed'], ['discount factor', 'present value of 1'], ['notional', 'basis for calculation'], ['replication', 'fixed loan + floating deposit']],
      goals: [['Similarity to and difference from a series of forwards', '<a href="#ds-fwd">Part 1</a>, T1, T4, P2'], ['Value and price of swaps', '<a href="#ds-par">Part 2</a>, <a href="#ds-val">Part 3</a>, T2, T3, P1, P3, P4']],
      note: '<b>Which year is your exam?</b> The Derivatives readings are the same in 2026 and 2027.',
    },
    defs: { MRR: ['Market reference rate', 'Floating rate for the given period.'], F: ['Fixed swap rate', 'The same in every period.'], S: ['Spot rate', 'For the given maturity.'], DF: ['Discount factor', 'Today’s value of 1 paid at the given date.'] },
    symbols: [[/MRR(?:_[\din])?/, 'MRR'], [/(?<![A-Za-z\\])DF_[\din]/, 'DF'], [/(?<![A-Za-z\\])S_i/, 'S']],
    terms: [['outstanding swaps', 'Swaps that have not expired yet.'], ['replicated', 'Produced from other instruments.'], ['implied forward rates', 'Forward rates that follow from the spot rates.'], ['early repayment fee', 'Paid to the bank if the loan is repaid before maturity.']],
  });
})();
