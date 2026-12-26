/* FRM Part I · Financial Markets and Products · Swaps
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizMech(root) {
    const f = frame(root, 'Cash flows of an interest rate swap', 'Notional 100 million, two years, payments every half-year. You pay fixed and receive floating.');
    const k = slider(f.ctr, { label: 'Fixed rate', min: 0.01, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const a = slider(f.ctr, { label: 'Floating rate, first period', min: 0.01, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const b = slider(f.ctr, { label: 'Change per period', min: -0.01, max: 0.01, step: 0.0005, value: 0.004, format: p2 }, upd);
    function upd() {
      const R = [0, 1, 2, 3].map(i => Math.max(0, a.value + b.value * i)), n = R.map(r => (r - k.value) * 50);
      f.plot.innerHTML = table(['Period', 'Floating rate', 'Received (million)', 'Paid (million)', 'Net'], R.map((r, i) => [`${i + 1}`, p2(r), n3(r * 50), n3(k.value * 50), s2(n[i])]));
      f.out.innerHTML = `<span>Sum of net payments: <b>${s2(n.reduce((x, y) => x + y, 0))} million</b></span>`;
      explain(f.calc, [
        ['First payment:', T`100\cdot(${P(R[0], 2)} - ${P(k.value, 2)})\cdot 0.5 = ${F(n[0], 3)}\ \text{million}`],
        ['The principal is never exchanged, since both sides would be the same amount in the same currency. Only the difference is paid.', null],
        ['Such a swap is a loan at a fixed rate and an investment at a floating rate, or a series of FRAs.', null],
      ]);
    }
    upd();
  }

  function vizTrans(root) {
    const f = frame(root, 'Transforming a loan or an investment', 'Swap with a bank: fixed rate and spread of the bank can be chosen.');
    let k = 'Floating loan → fixed'; ['Floating loan → fixed', 'Fixed loan → floating', 'Fixed bond → floating', 'Floating bond → fixed'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const m = slider(f.ctr, { label: 'Swap rate (middle)', min: 0.02, max: 0.07, step: 0.0025, value: 0.04, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Bid–ask spread of the bank', min: 0, max: 0.002, step: 0.0001, value: 0.0004, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Spread or fixed rate of the original', min: 0, max: 0.08, step: 0.001, value: 0.008, format: p1 }, upd);
    function upd() {
      const ask = m.value + s.value / 2, bid = m.value - s.value / 2, X = x.value, L = { 'Floating loan → fixed': [`pays SOFR + ${p1(X)}`, 'receives SOFR', `pays ${p2(ask)}`, `fixed cost ${p2(ask + X)}`], 'Fixed loan → floating': [`pays ${p1(X)}`, `receives ${p2(bid)}`, 'pays SOFR', `cost SOFR ${X - bid >= 0 ? '+' : '−'} ${p2(Math.abs(X - bid))}`], 'Fixed bond → floating': [`receives ${p1(X)}`, `pays ${p2(ask)}`, 'receives SOFR', `income SOFR ${X - ask >= 0 ? '+' : '−'} ${p2(Math.abs(X - ask))}`], 'Floating bond → fixed': [`receives SOFR + ${p1(X)}`, 'pays SOFR', `receives ${p2(bid)}`, `fixed income ${p2(bid + X)}`] }[k];
      f.plot.innerHTML = table(['', k], [['Original', L[0]], ['Swap', L[1]], ['Swap', L[2]], ['Result', L[3]]], [3]);
      f.out.innerHTML = `<span>Bank quotes <b>${p2(bid)}</b> / <b>${p2(ask)}</b></span><span>Result: <b>${L[3]}</b></span>`;
      explain(f.calc, [
        ['The customer always pays the higher and receives the lower rate:', T`${P(ask, 2)} - ${P(bid, 2)} = ${P(s.value, 2)}\ \text{for the bank}`],
        ['The floating part cancels out; what remains is the fixed rate plus or minus the spread. On money markets an original of 0 to 2% makes sense as a spread, 3 to 8% as a fixed rate.', null],
      ]);
    }
    upd();
  }

  function vizCa(root) {
    const f = frame(root, 'Comparative advantage', 'Company A has a better rating than B in both markets. But is the difference the same?');
    const a = slider(f.ctr, { label: 'A fixed', min: 0.03, max: 0.06, step: 0.001, value: 0.04, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'B fixed', min: 0.04, max: 0.08, step: 0.001, value: 0.052, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'A floating: reference rate minus/plus', min: -0.005, max: 0.01, step: 0.001, value: -0.001, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'B floating: reference rate plus', min: 0, max: 0.02, step: 0.001, value: 0.006, format: p1 }, upd);
    const e = slider(f.ctr, { label: 'Share of the bank', min: 0, max: 0.004, step: 0.0002, value: 0.0004, format: p2 }, upd);
    function upd() {
      const x = b.value - a.value, y = d.value - c.value, g = x - y, each = (g - e.value) / 2, sg = v => (v < 0 ? '−' : '+') + ' ' + p2(Math.abs(v));
      f.plot.innerHTML = table(['', 'Fixed', 'Floating'], [['A', p1(a.value), 'ref ' + sg(c.value)], ['B', p1(b.value), 'ref ' + sg(d.value)], ['Difference', p1(x), p1(y)]], [2]);
      f.out.innerHTML = g > e.value ? `<span>Total gain: <b>${p2(g)}</b></span><span>Each company: <b>${p2(each)}</b></span><span>A in the end: <b>ref ${sg(c.value - each)}</b></span><span>B in the end: <b>${p2(b.value - each)} fixed</b></span>` : `<span><b>No gain is left with these rates</b> (difference ${p2(g)})</span>`;
      explain(f.calc, [
        ['Gain to be distributed = difference of differences:', T`(${PP(x, 1)}) - (${PP(y, 1)}) = ${PP(g, 2)}`],
        ['A borrows where its advantage is larger (fixed), B where its disadvantage is smaller (floating); then they swap.', null],
        ['Criticism: the fixed rate holds for five years, the floating spread can be raised at every renewal. The larger difference in the fixed market is simply the price of the danger that B becomes worse. B’s “fixed” rate applies only as long as its spread does not change.', null],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'Valuation in two ways', 'You receive fixed and pay floating. Notional 100 million, payments in 0.25, 0.75 and 1.25 years.');
    const k = slider(f.ctr, { label: 'Fixed rate of the swap', min: 0.01, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const z = slider(f.ctr, { label: 'Zero rates (level, continuous)', min: 0.005, max: 0.08, step: 0.0025, value: 0.032, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Slope per year', min: -0.01, max: 0.01, step: 0.001, value: 0.002, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Floating rate fixed for the current period', min: 0.005, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    function upd() {
      const t = [0.25, 0.75, 1.25], r = t.map(x => z.value + g.value * (x - 0.25)), D = t.map((x, i) => Math.exp(-r[i] * x)), Bf = 50 * k.value * (D[0] + D[1] + D[2]) + 100 * D[2], Bv = (100 + 50 * c.value) * D[0], fw = [c.value, 2 * (D[0] / D[1] - 1), 2 * (D[1] / D[2] - 1)], cf = fw.map(x => 50 * (k.value - x)), v = cf.reduce((m, x, i) => m + x * D[i], 0);
      f.plot.innerHTML = table(['Time', 'Discount factor', 'Fixed', 'Floating (forward)', 'Net', 'Present value'], t.map((x, i) => [n2(x), n4(D[i]), n3(50 * k.value), n3(50 * fw[i]), s2(cf[i]), s2(cf[i] * D[i])]));
      f.out.innerHTML = `<span>As two bonds: <b>${n3(Bf)} − ${n3(Bv)} = ${s2(Bf - Bv)}</b></span><span>As FRAs: <b>${s2(v)} million</b></span>`;
      explain(f.calc, [
        ['Fixed bond:', T`${F(50 * k.value, 3)}(${F(D[0], 4)} + ${F(D[1], 4)} + ${F(D[2], 4)}) + 100\cdot ${F(D[2], 4)} = ${F(Bf, 3)}`],
        ['Floating bond is worth 100 right after the next payment:', T`(100 + ${F(50 * c.value, 3)})\cdot ${F(D[0], 4)} = ${F(Bv, 3)}`],
        ['Value for the receiver of fixed:', T`V = B_{fix} - B_{fl} = ${F(Bf - Bv, 3)}\ \text{million}`],
      ]);
    }
    upd();
  }

  function vizCcy(root) {
    const f = frame(root, 'Currency swap in two ways', 'You receive 3% in yen on 1,200 million and pay 5% in dollars on 10 million, once a year, three more years.');
    const s = slider(f.ctr, { label: 'Yen per dollar', min: 80, max: 160, step: 1, value: 110, format: n0 }, upd);
    const j = slider(f.ctr, { label: 'Yen rate (continuous)', min: 0, max: 0.05, step: 0.0025, value: 0.015, format: p2 }, upd);
    const u = slider(f.ctr, { label: 'Dollar rate (continuous)', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const T0 = [1, 2, 3], y = [36, 36, 1236], d = [0.5, 0.5, 10.5], By = y.reduce((m, x, i) => m + x * Math.exp(-j.value * T0[i]), 0), Bd = d.reduce((m, x, i) => m + x * Math.exp(-u.value * T0[i]), 0), fw = T0.map(t => 1 / s.value * Math.exp((u.value - j.value) * t)), v = T0.map((t, i) => (y[i] * fw[i] - d[i]) * Math.exp(-u.value * t));
      f.plot.innerHTML = table(['Year', 'Yen received', 'Forward rate (dollars per yen)', 'in dollars', 'Dollars paid', 'Present value'], T0.map((t, i) => [n0(t), n0(y[i]), fw[i].toFixed(6), n3(y[i] * fw[i]), n1(d[i]), s2(v[i])]));
      f.out.innerHTML = `<span>As bonds: <b>${n0(By)} / ${n0(s.value)} − ${n3(Bd)} = ${s2(By / s.value - Bd)} million</b></span><span>As forwards: <b>${s2(v.reduce((a, b) => a + b, 0))} million</b></span>`;
      explain(f.calc, [
        ['Value in dollars:', T`V = S_0B_{F} - B_D = \frac{${F(By, 1)}}{${F(s.value, 0)}} - ${F(Bd, 3)} = ${F(By / s.value - Bd, 3)}`],
        ['Here principals are exchanged at the end, and that is where most of the exchange rate risk lies, as well as the credit risk: much more than with an interest rate swap.', null],
      ]);
    }
    upd();
  }

  function vizCred(root) {
    const f = frame(root, 'Credit exposure over the life', 'Expected positive value of a swap to one party, schematic simulation with 400 paths.');
    const n = slider(f.ctr, { label: 'Years', min: 2, max: 15, step: 1, value: 10, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Fluctuation of rates a year', min: 0.002, max: 0.02, step: 0.001, value: 0.01, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Fluctuation of the exchange rate', min: 0.02, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const X = linspace(0, n.value, 40), ph = 0.3989, a = X.map(t => 100 * ph * s.value * Math.sqrt(t) * (n.value - t) * 0.85), b = X.map((t, i) => 100 * ph * Math.sqrt(x.value ** 2 * t + (a[i] / 100 / ph) ** 2)), m = Math.max(...a, ...b);
      draw(f.plot, { height: 200, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [0, m * 1.15], label: 'Expected exposure (% of notional)', format: n0 }, legend: [{ label: 'interest rate swap', color: C1 }, { label: 'currency swap', color: C2 }], series: [{ type: 'line', data: X.map((t, i) => [t, a[i]]), color: C1, width: 3 }, { type: 'line', data: X.map((t, i) => [t, b[i]]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Peak, interest rate swap: <b>${n1(Math.max(...a))}%</b></span><span>Peak, currency swap: <b>${n1(Math.max(...b))}%</b></span>`;
      explain(f.calc, [
        ['Expected positive part of a normally distributed value with mean zero:', T`\frac{\sigma_V}{\sqrt{2\pi}} \approx 0.4\,\sigma_V`],
        ['With the interest rate swap uncertainty grows, but the number of remaining payments falls: the exposure looks like a hill. With the currency swap the final exchange of principals remains until the end. If the partner fails, one only loses if one’s own value is positive.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1fmp/swaps', level: 'F1',
    kicker: 'FRM Part I · Financial Markets and Products · Chapter 20',
    title: 'Swaps',
    lead: 'A swap changes the nature of a loan without touching it: floating becomes fixed, yen become dollars, and the bank that granted the loan does not even notice. Interest rate swaps with a notional of several hundred trillion dollars are outstanding. Their value, however, results from nothing more than two bonds.',
    tex: T`V_{swap} = \htmlClass{c-beta}{B_{fix}} - \htmlClass{c-prem}{B_{fl}}`,
    legend: [['c-beta', 'bond that you receive'], ['c-prem', 'bond that you pay']],
    story: [
      ['sw-mech', '<rect x="8" y="20" width="26" height="24" fill="currentColor"/><rect x="86" y="20" width="26" height="24" fill="currentColor"/><path d="M38 26 H80 M72 19 L81 26 L72 33" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><path d="M82 40 C74 34 68 48 60 40 C52 34 46 48 38 40" stroke="currentColor" stroke-width="4" fill="none"/>', 'Mechanics', 'Fixed against floating'],
      ['sw-ca', '<rect x="14" y="12" width="22" height="44" fill="currentColor"/><rect x="42" y="30" width="22" height="26" fill="currentColor"/><path d="M76 34 H108" stroke="currentColor" stroke-width="5"/><path d="M92 18 V50" stroke="var(--hero-accent)" stroke-width="6"/>', 'Comparative advantage', 'A gain for everybody?'],
      ['sw-val', '<path d="M60 10 V52 M40 52 H80 M22 20 H98" stroke="currentColor" stroke-width="5"/><rect x="12" y="24" width="24" height="14" fill="var(--hero-accent)"/><rect x="84" y="24" width="24" height="14" fill="currentColor"/>', 'Valuation', 'Two bonds, or many FRAs'],
      ['sw-cred', '<path d="M10 54 C30 14 50 10 66 22 C84 34 96 48 108 54" fill="var(--hero-accent)"/><path d="M10 54 H110" stroke="currentColor" stroke-width="4"/>', 'Credit risk', 'Exposure like a hill'],
    ],
    secs: [
      ['sw-theory', '0. Theory', 'Exchanging the character of payments', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Swap</b><p>Agreement to exchange payments according to a rule.</p></div>
<div><b>Notional</b><p>Amount from which payments are calculated.</p></div>
<div><b>Payer / receiver</b><p>Pays / receives the fixed rate.</p></div>
<div><b>Swap rate</b><p>Fixed rate at which a new swap is worth zero.</p></div>
<div><b>OIS</b><p>Swap against compounded overnight rates.</p></div>
<div><b>Market maker</b><p>Bank that quotes bid and ask and warehouses swaps.</p></div>
<div><b>Confirmation</b><p>Document with the terms of a single trade.</p></div>
<div><b>Mark to market</b><p>Current value of the swap.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1981 Salomon Brothers brought together IBM, which owed Swiss francs and marks, and the World Bank, which was not allowed to issue any more of them: the first well-known currency swap. In the same year the first interest rate swaps were concluded in London. In 1991 the British House of Lords declared the swaps of the borough of Hammersmith and Fulham void, since municipalities had no authority to conclude them, and banks lost hundreds of millions: legal risk. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: difference of two bonds</h3>
<p>Imagine that at the end both sides paid each other the notional. Nothing changes, as the amounts cancel out, but now one side is an ordinary fixed-rate bond and the other a floating rate note. Both are easy to value. The floating bond always returns to 100 after each payment.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Forward rates may be treated as if they came true.</b> This gives the correct value for ordinary swaps, not for those with an unusual payment date.</p>
<p><b>2. Risk-free discount rates.</b> Correct with collateral; without it a deduction for credit risk (CVA) is added.</p>
<p><b>3. Both sides use the same day count.</b> In reality they differ slightly.</p>
</div>`],
      ['sw-mech', '1. Mechanics', 'Fixed against floating', T`
<viz vizMech>
<deal dealSwap>
<viz vizTrans>
<table class="t"><thead><tr><th>Role</th><th></th></tr></thead><tbody>
<tr><td>Intermediary</td><td>companies hardly ever deal directly; the bank concludes with each separately and bears the risk if one fails</td></tr>
<tr><td>Confirmation</td><td>start and end, business days, day count, dates, rates, under an ISDA master agreement</td></tr>
<tr><td>Central clearing</td><td>compulsory for standard swaps between financial institutions</td></tr>
</tbody></table>`],
      ['sw-ca', '2. Comparative advantage', 'A gain for everybody?', T`
<viz vizCa>`],
      ['sw-val', '3. Valuation', 'Two bonds, or many FRAs', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Receiver of fixed</span>$$V = B_{fix} - B_{fl}$$</div><div class="fcard"><span class="flabel">Floating bond (next payment k*, at t*)</span>$$B_{fl} = (L + k^*)\,e^{-r^*t^*}$$</div><div class="fcard"><span class="flabel">Currency swap</span>$$V = S_0\,B_F - B_D$$</div></div>
<viz vizVal>
<p>At conclusion the total value is zero, but not that of each single FRA: with a rising curve the payer first expects to pay and later to receive.</p>
<viz vizCcy>
<table class="t"><thead><tr><th>Currency swap</th><th>Use</th></tr></thead><tbody>
<tr><td>Fixed against fixed</td><td>transforms debt or investment into another currency</td></tr>
<tr><td>Floating against floating</td><td>basis swap between money markets</td></tr>
<tr><td>Fixed against floating (cross-currency interest rate swap)</td><td>both at once</td></tr>
</tbody></table>
<table class="t"><thead><tr><th>Further swaps</th><th></th></tr></thead><tbody>
<tr><td>Amortising / step-up</td><td>notional falls / rises according to plan</td></tr>
<tr><td>Forward swap</td><td>begins later</td></tr>
<tr><td>Compounding swap</td><td>one single payment at the end</td></tr>
<tr><td>Constant maturity (CMS)</td><td>floating leg is itself a swap rate</td></tr>
<tr><td>Quanto (differential)</td><td>foreign rate applied to a domestic notional</td></tr>
<tr><td>Equity, commodity, volatility swap</td><td>return on shares, commodity price, realised volatility</td></tr>
<tr><td>Extendable, puttable; swaption</td><td>with options</td></tr>
<tr><td>Credit default swap</td><td>insurance against default</td></tr>
</tbody></table>`],
      ['sw-cred', '4. Credit risk', 'Exposure like a hill', T`
<viz vizCred>
<p>With a rising curve the payer of fixed bears more credit risk: at the beginning it pays more than it receives and hopes for later payments. Settlement, netting and collateral: <a href="#/frm1fmp/otc">OTC markets</a> and <a href="#/frm1fmp/clearing">Central clearing</a>. CFA view: <a href="#/cfa1der/swaps">Swaps</a> and <a href="#/cfa3der/swaps">Swaps in portfolios</a>.</p>`],
      ['sw-prac', 'In practice', 'A property company fixes its interest', T`
<ol class="steps">
<li><b>Take the loan apart</b><span class="who">treasurer</span><p>40 million, five years, SOFR + 1.8%, repayment 2 million a year.</p></li>
<li><b>Decide on a quota</b><span class="who">board</span><p>75% is to be fixed.</p></li>
<li><b>Request matching terms</b><span class="who">treasurer</span><p>Same dates, same floor, notional falling with the loan: amortising swap.</p></li>
<li><b>Compare quotes</b><span class="who">treasurer</span><p>Middle rate from the market 3.92%, offers of 4.02% and 3.97%.</p></li>
<li><b>Check documentation</b><span class="who">lawyer</span><p>ISDA, collateral, termination if the loan is repaid.</p></li>
<li><b>Conclude and confirm</b><span class="who">operations</span><p>Compare the confirmation with one’s own record the same day.</p></li>
<li><b>Report value monthly</b><span class="who">accounting</span><p>Hedge accounting, reserve for collateral.</p></li>
<li><b>In the event of early sale</b><span class="who">treasurer</span><p>Terminate the swap at market value: can cost money if rates have fallen.</p></li>
</ol>`],
    ],
    deals: { dealSwap: { w: 740, h: 270, aria: 'Swap through a bank', nodes: { A: { x: 85, y: 65, label: 'Company A', sub: 'fixed loan', kind: 'me', w: 120 }, F: { x: 370, y: 65, label: 'Swap bank', sub: 'keeps 0.04%', kind: 'bank', w: 130 }, B: { x: 655, y: 65, label: 'Company B', sub: 'floating loan', kind: 'me', w: 120 }, L: { x: 85, y: 205, label: 'Lender of A', sub: 'fixed', kind: 'mkt', w: 130 }, M: { x: 655, y: 205, label: 'Lender of B', sub: 'floating', kind: 'mkt', w: 130 } }, edges: [{ from: 'A', to: 'F', label: 'SOFR', color: 'c2', lane: 1 }, { from: 'F', to: 'A', label: '3.98%', color: 'c1', lane: 1 }, { from: 'F', to: 'B', label: 'SOFR', color: 'c2', lane: 1 }, { from: 'B', to: 'F', label: '4.02%', color: 'c1', lane: 1 }, { from: 'A', to: 'L', label: '4.0%', color: 'c1' }, { from: 'B', to: 'M', label: 'SOFR + 0.6%', color: 'c2' }], caption: 'A ends up paying floating (SOFR + 0.02%), B fixed (4.62%). The lenders notice nothing of the swap.' } },
    viz: { vizMech, vizTrans, vizCa, vizVal, vizCcy, vizCred },
    qa: [
      ['How can a company transform its liabilities and assets with an interest rate swap?', 'If it has a floating loan, it concludes a swap in which it pays fixed and receives floating; the floating payments cancel out and it pays swap rate plus loan spread. With a fixed loan it does the reverse. An investor with a fixed bond who fears rising rates pays the fixed rate and receives floating, thereby turning it into a floating investment.', ['floating cancels out', 'swap rate ± spread', 'also for assets']],
      ['Explain and criticise the comparative advantage argument.', 'If the difference in borrowing costs between two companies is larger for fixed than for floating rates, each borrows where it is relatively better, and they swap. The gain equals the difference of the differences. Criticism: floating loans allow the lender to adjust the spread or to refuse renewal, fixed ones do not. The larger difference reflects the credit risk over time, so the weaker company’s gain is partly illusory.', ['difference of differences', 'borrow where relatively better', 'spread can be adjusted']],
      ['Describe the two methods for valuing an interest rate swap.', 'As bonds: the receiver of fixed holds a fixed-rate bond and owes a floating one; the latter is worth the notional plus the next payment, discounted to the next payment date. As FRAs: one calculates floating payments with forward rates, takes the differences to fixed payments, and discounts them. Both give the same value; at conclusion it is zero.', ['B_fix − B_fl', 'forward rates come true', 'same result']],
      ['How does a currency swap differ from an interest rate swap in cash flows, value and credit risk?', 'Notionals in two currencies are exchanged at the beginning and at the end, and interest is not netted. The value is the difference of two bonds in different currencies, converted at the spot rate, or a series of currency forwards. Since the exchange rate may be far from its starting value at the final exchange, credit risk is considerably larger.', ['exchange of principals', 'two bonds or forwards', 'greater credit risk']],
      ['Where does credit risk arise in swaps, and what limits it?', 'One loses only if the partner fails while the swap has a positive value to oneself. The exposure is therefore much smaller than the notional. In an interest rate swap it first grows and then falls as fewer payments remain. Netting, collateral and central clearing reduce it. Market risk, by contrast, can be hedged with an opposite swap, credit risk cannot.', ['positive value and default', 'hill shape', 'netting, collateral, CCP']],
    ],
    probs: [
      ['Transformation (3 points)', 'A company pays SOFR + 1.2% on a loan. The bank quotes swap rates 3.95 / 4.01. Which fixed rate results? And for an investor with a 5% bond who wants floating income?', [
        ['Company', T`$$4.01\% + 1.2\% = 5.21\%$$`],
        ['Investor', T`$$\text{SOFR} + 5\% - 4.01\% = \text{SOFR} + 0.99\%$$`]]],
      ['Comparative advantage (4 points)', 'A: 4.0% fixed or reference − 0.1%. B: 5.2% fixed or reference + 0.6%. A wants floating, B fixed; the bank takes 0.04%, the rest is divided equally. Final costs?', [
        ['Gain', T`$$1.2\% - 0.7\% = 0.5\%$$`],
        ['Each', T`$$(0.5 - 0.04)/2 = 0.23\%$$`],
        ['A', T`$$\text{ref} - 0.33\%$$`],
        ['B', T`$$4.97\%$$`]]],
      ['Valuation (4 points)', 'Receive 3% fixed, pay floating, semiannual, notional 100 million; payments in 0.25, 0.75, 1.25 years; zero rates (continuous) 3.2%, 3.3%, 3.4%; current floating rate 3.0%. Value?', [
        ['Discount factors', T`$$0.99203,\ 0.97555,\ 0.95839$$`],
        ['Fixed bond', T`$$1.5\cdot 2.92597 + 95.839 = 100.228$$`],
        ['Floating bond', T`$$101.5\cdot 0.99203 = 100.691$$`],
        ['Value', T`$$-0.463\ \text{million}$$`]]],
      ['Currency swap (4 points)', 'Receive 3% on 1,200 million yen, pay 5% on 10 million dollars, three yearly payments left; rates 1.5% (yen) and 4.5% (dollar), continuous; 110 yen per dollar. Value in dollars?', [
        ['Yen bond', T`$$36(0.98511 + 0.97045) + 1236\cdot 0.95600 = 1{,}252.0$$`],
        ['Dollar bond', T`$$0.5(0.95600 + 0.91393) + 10.5\cdot 0.87372 = 10.109$$`],
        ['Value', T`$$1252.0/110 - 10.109 = 1.273\ \text{million}$$`]]],
      ['Swap rate (2 points)', 'Discount factors for one, two and three years: 0.96, 0.92, 0.88. Three-year swap rate with annual payments?', [
        ['Rate', T`$$\frac{1 - 0.88}{0.96 + 0.92 + 0.88} = 4.35\%$$`]]],
    ],
    mcq: [
      ['In an ordinary interest rate swap the notional is:', ['not exchanged', 'exchanged at the beginning', 'exchanged at the end', 'exchanged twice'], 0, 'Both sides would pay the same amount in the same currency. This differs in a currency swap.'],
      ['A company with a floating loan expects rising rates. It should enter a swap in which it:', ['pays fixed and receives floating', 'pays floating and receives fixed', 'pays floating twice', 'receives fixed and pays yen'], 0, 'The floating receipts cover the loan interest. The opposite position would double its risk.'],
      ['The value of an interest rate swap to the receiver of fixed rises if:', ['interest rates fall', 'interest rates rise', 'the notional is exchanged', 'volatility falls'], 0, 'The fixed bond received gains value, the floating one hardly changes.'],
      ['Directly after a payment date the floating leg (with notional) is worth:', ['the notional', 'zero', 'more than the fixed leg', 'the first coupon'], 0, 'It then pays exactly the market rate for the next period, so its price is par.'],
      ['Fixed rates: A 5%, B 7%. Floating: A ref + 0.5%, B ref + 1.5%. Total gain from a swap:', ['1.0%', '2.0%', '3.0%', '0.5%'], 0, 'Difference in fixed 2% minus difference in floating 1%.'],
      ['The main criticism of the comparative advantage argument is that:', ['the floating spread can be raised at renewal', 'swaps are prohibited', 'fixed rates do not exist', 'banks work for free'], 0, 'The weaker company’s total costs are only fixed if its credit spread does not change. The lender of a fixed loan has already priced in this danger.'],
      ['The swap rate at conclusion is chosen such that:', ['the value of the swap is zero', 'the bank loses', 'the first payment is zero', 'all FRAs have a value of zero'], 0, 'Only the sum of the FRA values must be zero. With a rising curve early ones are negative for the payer and later ones positive.'],
      ['The credit risk of a currency swap is greater than that of an interest rate swap because:', ['principals are exchanged at the end', 'it has no fixed rate', 'it is traded on an exchange', 'interest is lower'], 0, 'The exchange rate can move far away until the end, and the whole amount is affected.'],
      ['A quanto (differential) swap:', ['applies a foreign rate to a domestic notional', 'exchanges principals in two currencies', 'depends on a share index', 'has a falling notional'], 0, 'One bets on the difference between interest rates without exchange rate risk.'],
      ['A swap in which the notional falls over time is called:', ['amortising', 'step-up', 'forward swap', 'compounding swap'], 0, 'It fits a loan that is repaid in instalments.'],
      ['Value of the partner’s swap to you: +3 million at its default, no collateral, recovery 40%. Loss:', ['1.8 million', '3 million', '1.2 million', 'the notional'], 0, '3 · (1 − 0.4). With a negative value you would lose nothing.'],
      ['The confirmation of a swap contains:', ['the specific terms of the trade', 'general rules for all trades', 'the rating of the partner', 'the expected profit'], 0, 'General rules on default and netting are found in the ISDA master agreement to which it refers.'],
    ],
    sum: {
      formulas: [['value', T`$V=B_{fix}-B_{fl}$`, 'receiver of fixed'], ['floating bond', T`$(L+k^*)e^{-r^*t^*}$`, ''], ['swap rate', T`$\frac{1-d_n}{\sum d_i}\,m$`, 'm payments a year'], ['currency swap', T`$S_0B_F-B_D$`, 'receives foreign currency']],
      mistakes: [['Notional = risk.', 'Exposure is the positive value.'], ['Comparative advantage is free money.', 'Compensation for risk over time.'], ['Payer gains when rates fall.', 'When they rise.'], ['Floating leg = 100 at any time.', 'Only directly after a payment.']],
      terms: [['payer swap', 'pays fixed'], ['swaption', 'option on a swap'], ['basis swap', 'floating against floating'], ['CMS', 'floating leg is a swap rate'], ['CVA', 'deduction for the partner’s credit risk']],
      goals: [['Mechanics, cash flows, transformation, intermediaries, confirmation', '<a href="#sw-mech">Part 1</a>, T1, P1'], ['Comparative advantage and criticism', '<a href="#sw-ca">Part 2</a>, T2, P2'], ['Valuation with bonds and FRAs, currency swaps, other swaps', '<a href="#sw-val">Part 3</a>, T3, T4, P3 to P5'], ['Credit risk', '<a href="#sw-cred">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/ratefutures">Interest Rate Futures</a>. Next: <a href="#/frm1vrm/measures">Measures of Financial Risk</a>.',
    },
    defs: { V: ['Value of the swap', ''], Bfix: ['Fixed-rate bond', ''], Bfl: ['Floating-rate bond', ''], L: ['Notional', ''], k: ['Next floating payment, already known', ''], r: ['Zero rate until the next payment', ''], t: ['Time to the next payment', ''], S0: ['Spot exchange rate', 'Domestic currency per unit of foreign currency.'], BF: ['Bond in foreign currency', ''], BD: ['Bond in domestic currency', ''], d: ['Discount factor', ''], m: ['Payments a year', ''] },
    symbols: [['V', 'V'], ['B_{fix}', 'Bfix'], ['B_{fl}', 'Bfl'], ['L', 'L'], ['k^*', 'k'], ['r^*', 'r'], ['t^*', 't'], ['S_0', 'S0'], ['B_F', 'BF'], ['B_D', 'BD'], ['d_n', 'd'], ['m', 'm']],
    terms: [['ISDA master agreement', 'Standard framework contract for OTC derivatives.'], ['hedge accounting', 'Accounting rules that show hedge and hedged item together.'], ['SOFR', 'Overnight rate secured by US Treasuries.']],
  });
})();
