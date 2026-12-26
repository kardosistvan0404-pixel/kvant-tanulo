/* CFA Level II · Derivatives · Pricing and Valuation of Forward Commitments
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, n3, n4, pct, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizCarry(root) {
    const f = frame(root, 'Cash and carry', 'Share with a price of 80 and one dividend in 3 months. What should the forward price be, and what if it is not?');
    const t = slider(f.ctr, { label: 'Maturity, months', min: 1, max: 12, step: 1, value: 6, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate (yearly)', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Dividend in month 3', min: 0, max: 5, step: 0.1, value: 1.2, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Forward price in the market', min: 70, max: 92, step: 0.1, value: 82, format: n1 }, upd);
    function upd() {
      const Tm = t.value / 12, has = t.value > 3, pv = has ? d.value * (1 + r.value) ** -0.25 : 0, fp = (80 - pv) * (1 + r.value) ** Tm, g = m.value - fp;
      f.plot.innerHTML = table(['Step', g >= 0 ? 'Cash and carry' : 'Reverse cash and carry', 'Today', 'At maturity'], g >= 0 ? [
        ['1', 'Borrow the money', '+80.00', n2(-80 * (1 + r.value) ** Tm)], ['2', 'Buy the share', '−80.00', n2(m.value)], ['3', 'Sell it forward', '0', '(delivery for the forward price)'], ['4', 'Dividend received, with interest', '0', n2(pv * (1 + r.value) ** Tm)], ['', '<b>Result</b>', '<b>0</b>', `<b>${n2(g)}</b>`]] : [
        ['1', 'Sell the share short', '+80.00', n2(-m.value)], ['2', 'Lend the money', '−80.00', n2(80 * (1 + r.value) ** Tm)], ['3', 'Buy it forward', '0', '(we give it back)'], ['4', 'Dividend paid to the lender of the share', '0', n2(-pv * (1 + r.value) ** Tm)], ['', '<b>Result</b>', '<b>0</b>', `<b>${n2(-g)}</b>`]]);
      f.out.innerHTML = `<span>No-arbitrage forward price: <b>${n2(fp)}</b></span><span>${Math.abs(g) < 0.05 ? 'No arbitrage' : g > 0 ? 'Forward too dear' : 'Forward too cheap'}: riskless profit <b>${n2(Math.abs(g))}</b></span>`;
      explain(f.calc, [
        ['Present value of the dividend (if it falls within the term):', T`PV_D = ${has ? T`\frac{${F(d.value, 1)}}{(1 + ${P(r.value, 1)})^{0.25}} = ${F(pv, 3)}` : '0'}`],
        ['Forward price = (spot price − present value of benefits), with interest:', T`F_0 = (80 - ${F(pv, 3)})\cdot(1 + ${P(r.value, 1)})^{${t.value}/12} = ${F(fp, 2)}`],
        ['The market price compared with this:', T`${F(m.value, 1)} - ${F(fp, 2)} = ${F(g, 2)}`],
        ['Expected share price appears nowhere: the forward price is not a forecast.', null],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'What is my contract worth now?', 'Long forward, one year, concluded at 84. No dividend remaining.');
    const t = slider(f.ctr, { label: 'Months passed', min: 0, max: 12, step: 1, value: 5, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Share price now', min: 50, max: 120, step: 1, value: 90, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const L = 1 - t.value / 12, df = (1 + r.value) ** -L, v = s.value - 84 * df, ft = s.value / df, X = [50, 120];
      draw(f.plot, { height: 210, autoFit: false, x: { domain: [50, 120], label: 'Share price now', format: n0 }, y: { domain: [-40, 45], label: 'Value', format: n0 }, legend: [{ label: 'long', color: C1 }, { label: 'short', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, x - 84 * df]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, 84 * df - x]), color: C2, width: 2 }, { type: 'points', data: [[s.value, v]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Value for the long: <b>${n2(v)}</b></span><span>for the short: <b>${n2(-v)}</b></span><span>New forward price for the same date: <b>${n2(ft)}</b></span>`;
      explain(f.calc, [
        ['Two roads. Directly: price now minus the present value of what I will pay.', T`V_t = ${s.value} - \frac{84}{(1 + ${P(r.value, 1)})^{${12 - t.value}/12}} = ${F(v, 2)}`],
        ['With the new forward price: the difference will be received at maturity, so it has to be discounted.', T`V_t = \frac{${F(ft, 2)} - 84}{(1 + ${P(r.value, 1)})^{${12 - t.value}/12}} = ${F(v, 2)}`],
        ['At the start the value is zero, because the price was chosen that way. Price and value are therefore not the same.', null],
      ]);
    }
    upd();
  }

  function vizBond(root) {
    const f = frame(root, 'Bond futures and the cheapest-to-deliver', 'Three bonds may be delivered in 3 months. Quoted futures price 112. Which one will the short choose?');
    const q = slider(f.ctr, { label: 'Futures price', min: 105, max: 120, step: 0.25, value: 112, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Price of bond A (factor 0.90)', min: 92, max: 110, step: 0.25, value: 101.5, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Price of bond B (factor 1.05)', min: 108, max: 126, step: 0.25, value: 117.25, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate', min: 0, max: 0.08, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const B = [['A', a.value, 0.9, 1.2, 0.5], ['B', b.value, 1.05, 0.4, 1.7], ['C', 131, 1.16, 2, 0.8]].map(x => { const full = x[1] + x[3], ft = full * (1 + r.value) ** 0.25 - x[4], fu = ft / x[2], c = x[1] - q.value * x[2]; return [...x, fu, c]; }), m = B.reduce((k, x, i) => x[6] < B[k][6] ? i : k, 0), z = B[m];
      f.plot.innerHTML = table(['Bond', 'Clean price', 'Accrued interest today', 'at delivery', 'Conversion factor', 'Price − futures × factor', 'Justified futures price'], B.map((x, i) => [i === m ? `<b>${x[0]}: cheapest</b>` : x[0], n2(x[1]), n2(x[3]), n2(x[4]), n2(x[2]), n2(x[6]), n2(x[5])]), [m]);
      f.out.innerHTML = `<span>Cheapest-to-deliver: <b>${z[0]}</b></span><span>Justified futures price: <b>${n2(z[5])}</b></span><span>Market: <b>${n2(q.value)}</b>, difference ${n2(q.value - z[5])}</span>`;
      explain(f.calc, [
        ['Loss from delivery: what I pay for the bond, minus what I get (clean, without accrued interest).', T`${F(z[1], 2)} - ${F(q.value, 2)}\cdot ${F(z[2], 2)} = ${F(z[6], 2)}`],
        ['Full price of the cheapest one, carried to delivery, minus accrued interest then (no coupon before delivery):', T`(${F(z[1], 2)} + ${F(z[3], 2)})\cdot(1 + ${P(r.value, 1)})^{0.25} - ${F(z[4], 2)} = ${F(z[5] * z[2], 2)}`],
        ['Divided by the conversion factor:', T`\frac{${F(z[5] * z[2], 2)}}{${F(z[2], 2)}} = ${F(z[5], 2)}`],
        ['(Where a coupon has been paid meanwhile, its present value also has to be subtracted.)', null],
      ]);
    }
    upd();
  }

  function vizFra(root) {
    const f = frame(root, 'FRA: a loan rate in advance', '3 × 9 FRA: in 3 months a 6-month loan of 10 million starts. Simple interest on a 360-day basis.');
    const a = slider(f.ctr, { label: '90-day rate today', min: 0, max: 0.08, step: 0.001, value: 0.03, format: p1 }, upd);
    const b = slider(f.ctr, { label: '270-day rate today', min: 0, max: 0.08, step: 0.001, value: 0.036, format: p1 }, upd);
    const c = slider(f.ctr, { label: '180-day rate in 3 months', min: 0, max: 0.1, step: 0.001, value: 0.045, format: p1 }, upd);
    function upd() {
      const fr = ((1 + b.value * 0.75) / (1 + a.value * 0.25) - 1) * 2, sv = 1e7 * (c.value - fr) * 0.5, v = sv / (1 + c.value * 0.5), M = Math.max(Math.abs(sv), 1), z = x => Math.abs(x) / M * 50;
      f.plot.innerHTML = bars([{ label: 'Interest difference at the end of month 9', off: sv < 0 ? 50 - z(sv) : 50, w: z(sv), color: C1, text: n0(sv) }, { label: 'Settled at month 3', off: v < 0 ? 50 - z(v) : 50, w: z(v), color: v < 0 ? C2 : C3, text: n0(v) }]);
      f.out.innerHTML = `<span>FRA rate: <b>${p2(fr)}</b></span><span>Payment to the long (borrower): <b>${n0(v)}</b></span>`;
      explain(f.calc, [
        ['Price of the FRA = implied forward rate: nine months at once, or three plus six.', T`\left[\frac{1 + ${P(b.value, 1)}\cdot\frac{270}{360}}{1 + ${P(a.value, 1)}\cdot\frac{90}{360}} - 1\right]\cdot\frac{360}{180} = ${P(fr, 3)}`],
        ['In three months the difference on six months of interest:', T`10\,000\,000\cdot(${P(c.value, 1)} - ${P(fr, 3)})\cdot\frac{180}{360} = ${F(sv, 0)}`],
        ['It is settled at the beginning of the loan, therefore discounted at the current rate:', T`\frac{${F(sv, 0)}}{1 + ${P(c.value, 1)}\cdot\frac{180}{360}} = ${F(v, 0)}`],
        ['The long wins if rates rise: exactly then does its loan become dearer.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Interest rate swap: price at the start, value later', 'Four-year swap on 100 million, yearly payments. After one year the curve has changed.');
    const a = slider(f.ctr, { label: '1-year rate at the start', min: 0.005, max: 0.07, step: 0.0025, value: 0.025, format: p2 }, upd);
    const b = slider(f.ctr, { label: '4-year rate at the start', min: 0.005, max: 0.07, step: 0.0025, value: 0.035, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Shift of the curve in one year', min: -0.02, max: 0.02, step: 0.0025, value: 0.0075, format: p2 }, upd);
    function upd() {
      const S = i => a.value + (b.value - a.value) * (i - 1) / 3, D = [1, 2, 3, 4].map(i => (1 + S(i)) ** -i), A = D.reduce((x, y) => x + y, 0), R = (1 - D[3]) / A, E = [1, 2, 3].map(i => (1 + Math.max(0, S(i) + s.value)) ** -i), G = E.reduce((x, y) => x + y, 0), N = (1 - E[2]) / G, v = 100 * (N - R) * G;
      f.plot.innerHTML = table(['Year', 'Discount factor at the start', 'Discount factor one year later'], [1, 2, 3, 4].map(i => [i, n4(D[i - 1]), i > 1 ? n4(E[i - 2]) : 'paid']));
      f.out.innerHTML = `<span>Swap rate at the start: <b>${pct(3)(R)}</b></span><span>New three-year swap rate: <b>${pct(3)(N)}</b></span><span>Value for the fixed payer: <b>${n2(v)} million</b></span>`;
      explain(f.calc, [
        ['The fixed rate with which the two sides are worth the same:', T`\frac{1 - ${F(D[3], 4)}}{${D.map(x => F(x, 4)).join(' + ')}} = ${P(R, 3)}`],
        ['A year later, for the remaining three years:', T`\frac{1 - ${F(E[2], 4)}}{${F(G, 4)}} = ${P(N, 3)}`],
        ['Value: the difference between the two rates over the remaining payments.', T`100\cdot(${P(N, 3)} - ${P(R, 3)})\cdot ${F(G, 4)} = ${F(v, 2)}\ \text{million}`],
        ['For the fixed receiver the same with the opposite sign. After a payment date the floating side is always worth par.', null],
      ]);
    }
    upd();
  }

  function vizCcy(root) {
    const f = frame(root, 'Currency swap', 'We receive fixed euros and pay fixed pounds, three years, notional 60 million pounds. At the start 1 pound = 1.20 euros, both sides worth 60 million pounds. Now 2 years remain.');
    const e = slider(f.ctr, { label: 'Euro rate now (flat)', min: 0, max: 0.07, step: 0.0025, value: 0.025, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Pound rate now (flat)', min: 0, max: 0.09, step: 0.0025, value: 0.05, format: p2 }, upd);
    const x = slider(f.ctr, { label: 'Euros for one pound now', min: 0.9, max: 1.5, step: 0.01, value: 1.12, format: n2 }, upd);
    function upd() {
      const B = (c, r) => c / (1 + r) + (1 + c) / (1 + r) ** 2, a = 72 * B(0.03, e.value), b = 60 * B(0.045, g.value), A = a / x.value, v = A - b, M = Math.max(A, b);
      f.plot.innerHTML = bars([{ label: 'Euros we receive, in pounds', w: A / M * 100, color: C1, text: n2(A) }, { label: 'Pounds we pay', w: b / M * 100, color: C2, text: n2(b) }, { label: 'Value of the swap', off: Math.min(A, b) / M * 100, w: Math.abs(v) / M * 100, color: v < 0 ? C2 : C3, text: n2(v) }]);
      f.out.innerHTML = `<span>Value for us: <b>${n2(v)} million pounds</b></span><span>Effect of the exchange rate alone: <b>${n2(a / x.value - a / 1.2)}</b></span>`;
      explain(f.calc, [
        ['The euro side is a fixed-rate bond on 72 million euros, coupon 3%:', T`72\cdot\left[\frac{0.03}{${F(1 + e.value, 4)}} + \frac{1.03}{${F(1 + e.value, 4)}^2}\right] = ${F(a, 2)}\ \text{million euros}`],
        ['The pound side on 60 million, coupon 4.5%:', T`60\cdot\left[\frac{0.045}{${F(1 + g.value, 4)}} + \frac{1.045}{${F(1 + g.value, 4)}^2}\right] = ${F(b, 2)}`],
        ['In common currency:', T`\frac{${F(a, 2)}}{${F(x.value, 2)}} - ${F(b, 2)} = ${F(v, 2)}`],
        ['Here notionals are really exchanged at the beginning and end, so the exchange rate is the largest source of risk.', null],
      ]);
    }
    upd();
  }

  function vizEq(root) {
    const f = frame(root, 'Equity swap', 'We pay fixed 3.6% a year, receive the return of a share index on 40 million. Half a year has passed since the last payment; two payments remain, in 6 and 18 months.');
    const i = slider(f.ctr, { label: 'Index since the last payment', min: -0.3, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate (flat)', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    function upd() {
      const eq = 40 * (1 + i.value), b = 40 * (0.036 / (1 + r.value) ** 0.5 + 1.036 / (1 + r.value) ** 1.5), v = eq - b, M = Math.max(eq, b);
      f.plot.innerHTML = bars([{ label: 'Equity side', w: eq / M * 100, color: C1, text: n2(eq) }, { label: 'Fixed side', w: b / M * 100, color: C2, text: n2(b) }, { label: 'Value of the swap', off: Math.min(eq, b) / M * 100, w: Math.abs(v) / M * 100, color: v < 0 ? C2 : C3, text: n2(v) }]);
      f.out.innerHTML = `<span>Value for the receiver of the index: <b>${n2(v)} million</b></span>`;
      explain(f.calc, [
        ['Equity side: 1 invested at the last payment date has grown to this.', T`40\cdot(1 + ${PP(i.value, 0)}) = ${F(eq, 2)}`],
        ['Fixed side: a bond with the remaining payments.', T`40\cdot\left[\frac{0.036}{${F(1 + r.value, 4)}^{0.5}} + \frac{1.036}{${F(1 + r.value, 4)}^{1.5}}\right] = ${F(b, 2)}`],
        ['Difference:', T`${F(eq, 2)} - ${F(b, 2)} = ${F(v, 2)}`],
        ['If the index falls, the receiver has to pay the fall too, on top of the fixed rate.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa2der/commitments', level: 'II',
    kicker: 'CFA Level II · Derivatives',
    title: 'Pricing and Valuation of Forward Commitments',
    lead: 'Forward, futures, swap: in all of them both sides are obliged to perform. None of them requires a forecast to be priced. It is enough to ask: how much would it cost to put the same together from a loan and a purchase today? If the contract costs something else, someone receives money for nothing.',
    tex: T`F_0 = (S_0 - \htmlClass{c-beta}{PV_{\text{benefits}}})\cdot\htmlClass{c-prem}{(1 + r)^T}`,
    legend: [['c-beta', 'dividends and coupons that the buyer of the forward does not get'], ['c-prem', 'interest on the money tied up']],
    story: [
      ['fc-eq', '<path d="M18 46 H102" stroke="currentColor" stroke-width="3"/><path d="M26 46 C40 10 76 10 92 40" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M82 34 L93 42 L98 28" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Shares and bonds', 'Carry, conversion factor'],
      ['fc-fra', '<path d="M12 32 H108 M24 24 V40 M56 24 V40 M100 24 V40" stroke="currentColor" stroke-width="3"/><rect x="56" y="26" width="44" height="12" fill="var(--hero-accent)"/>', 'FRA', 'Future loan'],
      ['fc-irs', '<path d="M20 22 H92 M84 14 L94 22 L84 30" fill="none" stroke="currentColor" stroke-width="4"/><path d="M100 44 C88 36 80 52 68 44 S46 36 34 44 L26 44 M36 36 L26 44 L36 52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Interest rate swap', 'Fixed against floating'],
      ['fc-ccy', '<circle cx="38" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="82" cy="32" r="20" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M58 32 H62" stroke="currentColor" stroke-width="4"/>', 'Currency and equity swaps', 'Difference of two bonds'],
    ],
    secs: [
      ['fc-theory', 'Theory', 'Theory: a price without a forecast', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Forward price</b><p>Price agreed today for a transaction in the future.</p></div>
<div><b>Value of the contract</b><p>What it is worth to me now. Zero at the start.</p></div>
<div><b>Long, short</b><p>The one who will buy, the one who will sell.</p></div>
<div><b>Carry</b><p>Costs (interest, storage) minus benefits (dividend, coupon) of holding.</p></div>
<div><b>Cash and carry</b><p>Buying on credit, selling forward.</p></div>
<div><b>FRA</b><p>Forward rate agreement: interest rate of a future loan.</p></div>
<div><b>Swap</b><p>Exchange of a series of payments.</p></div>
<div><b>Accrued interest</b><p>The part of the coupon due since the last payment.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Keynes</b> described covered interest parity in 1923: he noticed that the forward exchange rate simply equals the difference of two interest rates. The first famous currency swap was concluded in 1981 by <b>IBM and the World Bank</b>: IBM had debts in Swiss francs and marks, the World Bank could borrow dollars cheaply, and Salomon Brothers noticed that they could pay each other’s debts. By now the notional amount of interest rate swaps is several times the GDP of the world. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: replication</h3>
<p>Whoever holds a long forward will have a share at maturity, and has to pay a fixed amount. The same can be put together today: buy the share, and borrow the money. Two packages with the same payments cannot have different prices.</p>
<deal carry>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Lending and borrowing at the same rate.</b> In reality there is a gap, so there is a band of prices without arbitrage.</p>
<p><b>2. Short selling is possible,</b> and we can use the proceeds.</p>
<p><b>3. No transaction costs.</b></p>
<p><b>4. Dividends are known.</b> For an index we use a yield, for a single share a forecast.</p>
</div>`],
      ['fc-eq', 'Shares and bonds', 'Forwards on shares, indices and bonds', T`
<viz carry>
<div class="fgrid">
<div class="fcard"><span class="flabel">Share with dividends</span>$$\footnotesize F_0 = (S_0 - PV_D)(1 + r)^T$$</div>
<div class="fcard"><span class="flabel">Index, continuous yield</span>$$\footnotesize F_0 = S_0\,e^{(r_c - \delta_c)T}$$</div>
<div class="fcard"><span class="flabel">Value for the long</span>$$\footnotesize V_t = \frac{F_t - F_0}{(1 + r)^{T-t}}$$</div>
</div>
<viz val>
<h3>Bonds and bond futures</h3>
<p>Same formula, with coupons instead of dividends. What makes futures different: price is quoted <i>clean</i> (without accrued interest), and the short may choose from several bonds, which are made comparable by a <b>conversion factor</b>.</p>
<div class="fcard"><span class="flabel">Quoted futures price</span>$$QFP = \frac{(\text{full price} - PV_C)(1 + r)^T - AI_T}{CF}$$</div>
<viz bond>`],
      ['fc-fra', 'FRA', 'Forward rate agreements', T`
<viz fra>
<div class="fcard"><span class="flabel">Payment at expiration, for the long</span>$$\frac{N\,(\text{current rate} - \text{FRA rate})\cdot\frac{d}{360}}{1 + \text{current rate}\cdot\frac{d}{360}}$$</div>
<p><b>Value before expiration:</b> calculate the new forward rate for the same loan; the interest difference is discounted from the <i>end</i> of the loan to today.</p>
<deal fraline>`],
      ['fc-irs', 'Interest rate swap', 'Interest rate swaps', T`
<deal irs>
<div class="fgrid">
<div class="fcard"><span class="flabel">Swap rate</span>$$\footnotesize SFR = \frac{1 - DF_n}{\sum DF_i}$$<p>For one period; × periods in a year.</p></div>
<div class="fcard"><span class="flabel">Value for the fixed payer</span>$$\footnotesize N\,(SFR_{\text{new}} - SFR_{\text{old}})\sum DF_i$$<p>On a payment date.</p></div>
</div>
<viz swap>
<p><b>Why one minus the last discount factor?</b> A floating-rate bond is worth 1 on a reset date. Its interest without the principal: $1 - DF_n$. The fixed side has to be worth this as well.</p>`],
      ['fc-ccy', 'Currency and equity swaps', 'Currency swaps and equity swaps', T`
<deal ccy>
<viz ccy>
<viz eq>
<table class="t"><tr><th>Swap</th><th>Fixed rate at the start</th><th>Value</th></tr>
<tr><td>Interest rate</td><td>(1 − DF)/ΣDF</td><td>difference of rates × ΣDF</td></tr>
<tr><td>Currency</td><td>separately on each currency’s curve</td><td>difference of two bonds in one currency</td></tr>
<tr><td>Equity against fixed</td><td>like interest rate</td><td>(1 + return of index) − bond</td></tr>
<tr><td>Equity against equity</td><td>none</td><td>difference of the two returns</td></tr></table>`],
      ['fc-prac', 'In practice', 'How is it done in practice? A shipyard hedges', T`
<ol class="steps">
<li><b>Situation</b><span class="who">chief financial officer</span><p>Loan of 50 million, floating, 5 years. They want certainty.</p></li>
<li><b>Quotation</b><span class="who">bank</span><p>Mid swap rate: discount factors sum to 4.52, the last is 0.859. Rate 3.12%. The bank says 3.18%: 6 bp is its margin.</p></li>
<li><b>Contract</b><p>ISDA, with collateral above 1 million.</p></li>
<li><b>Two years later</b><p>The three-year swap rate is 2.05%. Value for the shipyard: (2.05 − 3.18) · 2.89 · 50 = −1.63 million.</p></li>
<li><b>Board</b><p>“We have lost 1.6 million!”</p></li>
<li><b>Answer</b><span class="who">chief financial officer</span><p>“Our loan became cheaper by the same amount. We bought certainty, not a lottery ticket.”</p></li>
<li><b>Task</b><p>0.63 million of collateral still has to be sent today.</p></li>
</ol>`],
    ],
    deals: {
      carry: { w: 740, h: 215, aria: 'Cash and carry arbitrage', nodes: { A: { x: 370, y: 55, label: 'Arbitrageur', sub: 'no own money', kind: 'me', w: 165 }, B: { x: 105, y: 55, label: 'Bank', sub: 'loan until T', kind: 'bank', w: 140 }, C: { x: 635, y: 55, label: 'Forward buyer', sub: 'pays F at T', kind: 'mkt', w: 155 }, D: { x: 370, y: 165, label: 'Share market', sub: 'price S today', kind: 'mkt', w: 160 } }, edges: [{ from: 'B', to: 'A', label: 'S today', color: 'c1', lane: 1 }, { from: 'A', to: 'B', label: 'S(1 + r)ᵀ', color: 'c2', lane: 1 }, { from: 'A', to: 'D', label: 'buys', color: 'c4' }, { from: 'A', to: 'C', label: 'share at T', color: 'c4', lane: 1 }, { from: 'C', to: 'A', label: 'F at T', color: 'c3', lane: 1 }], caption: 'If F is larger than S(1 + r)ᵀ, there is profit left without any risk.' },
      fraline: { type: 'cf', n: 3, ticks: ['today', 'month 3', 'month 6', 'month 9'], rowH: 66, left: 150, right: 60, aria: 'Time line of a 3 × 9 FRA', rows: [{ name: 'FRA', sub: 'long', flows: [{ t: 1, v: 60, text: 'settled', color: 'c3' }] }, { name: 'Loan', sub: '6 months', flows: [{ t: 1, v: 60, text: 'money received', color: 'c1' }, { t: 3, v: -60, text: 'repaid with interest', color: 'c2' }] }], caption: 'Interest would be paid in month 9, but settlement is in month 3: this is why it has to be discounted.' },
      irs: { w: 740, h: 130, aria: 'Interest rate swap', nodes: { A: { x: 110, y: 60, label: 'Lender', sub: 'floating loan', kind: 'bank', w: 150 }, B: { x: 370, y: 60, label: 'Company', sub: 'fixed payer', kind: 'me', w: 150 }, C: { x: 630, y: 60, label: 'Swap dealer', sub: 'floating payer', kind: 'mkt', w: 155 } }, edges: [{ from: 'B', to: 'A', label: 'floating', color: 'c2' }, { from: 'B', to: 'C', label: 'fixed', color: 'c1', lane: 1 }, { from: 'C', to: 'B', label: 'floating', color: 'c2', lane: 1 }], caption: 'The floating payments cancel out: the company pays a fixed rate in the end.' },
      ccy: { w: 740, h: 130, aria: 'Currency swap', nodes: { A: { x: 150, y: 60, label: 'We', sub: 'need pounds', kind: 'me', w: 150 }, B: { x: 590, y: 60, label: 'Partner', sub: 'needs euros', kind: 'bank', w: 150 } }, edges: [{ from: 'A', to: 'B', label: 'start: euros; later: pound interest', color: 'c1', lane: 1 }, { from: 'B', to: 'A', label: 'start: pounds; later: euro interest', color: 'c3', lane: 1 }], caption: 'At the end the notionals are exchanged back at the original exchange rate.' },
    },
    viz: { carry: vizCarry, val: vizVal, bond: vizBond, fra: vizFra, swap: vizSwap, ccy: vizCcy, eq: vizEq },
    qa: [
      ['How is the no-arbitrage forward price obtained?', 'By replication: buying the underlying on credit and selling it forward gives a riskless position, so the forward price equals the spot price reduced by the present value of benefits, compounded at the risk-free rate. If it is higher, cash and carry gives a profit, if lower, reverse cash and carry. The expected future price does not appear in it.', ['replication', 'spot − PV(benefits)', 'arbitrage directions']],
      ['What is the difference between price and value of a forward contract?', 'The price is the delivery price set in the contract, which makes the value at the start zero for both sides. The value later is the difference between the new forward price for the same maturity and the original one, discounted from maturity. At expiration the value is the spot price minus the forward price.', ['price fixed at the start', 'value zero, then changes', 'discounting']],
      ['How does an FRA work, and why is its payment discounted?', 'It fixes the rate of a loan that starts in the future. Its price is the implied forward rate. The long gains if the market rate at expiration exceeds the FRA rate. The interest difference would arise at the end of the loan, but settlement takes place at expiration, therefore it is discounted at the current market rate.', ['implied forward rate', 'long = borrower', 'settled in advance']],
      ['How is the fixed rate of an interest rate swap set, and how is the swap valued later?', 'At the start the fixed rate is chosen so that the present value of the two sides is equal: one minus the last discount factor, divided by the sum of discount factors. Later the value for the fixed payer is notional times the difference of new and old swap rate times the sum of the discount factors of the remaining periods.', ['(1 − DF)/ΣDF', 'floating worth par', 'rate difference × annuity']],
      ['What are the specific features of currency and equity swaps?', 'In a currency swap the notional amounts are exchanged at the beginning and end, each side has a fixed rate from its own curve, and the value is the difference of two bonds converted into one currency. In an equity swap one side pays the return of the index, which may be negative; the equity side is worth notional times one plus the return since the last payment.', ['exchange of notionals', 'two bonds', 'negative equity return']],
    ],
    probs: [
      ['Forward with dividends', 'Share 120, dividend 2 in 2 months and 2 in 5 months, 6-month forward, interest rate 5%. Price? Two months later, before the first dividend is paid on that day, the ex-dividend share price is 116; value for the long?', [
        ['Present value', T`$$\frac{2}{1.05^{2/12}} + \frac{2}{1.05^{5/12}} = 1.984 + 1.960 = 3.944$$`],
        ['Forward price', T`$$(120 - 3.944)\cdot 1.05^{0.5} = 118.92$$`],
        ['Value after 2 months', T`$$116 - \frac{2}{1.05^{3/12}} - \frac{118.92}{1.05^{4/12}} = 116 - 1.976 - 117.00 = -2.98$$`]]],
      ['Bond futures', 'Cheapest-to-deliver: clean price 104, accrued interest 1.50, conversion factor 1.08, no coupon until delivery in 2 months, accrued interest then 2.30, interest rate 2.4%.', [
        ['Carried', T`$$105.50\cdot 1.024^{1/6} = 105.92$$`],
        ['Clean', T`$$105.92 - 2.30 = 103.62$$`],
        ['Futures price', T`$$103.62/1.08 = 95.94$$`]]],
      ['FRA', '30-day rate 2.4%, 120-day rate 3.0%. Price of a 1 × 4 FRA? On expiration the 90-day rate is 2.7%; notional 20 million. Payment?', [
        ['Price', T`$$\left[\frac{1 + 0.030\cdot\frac{120}{360}}{1 + 0.024\cdot\frac{30}{360}} - 1\right]\cdot 4 = 3.194\%$$`],
        ['Difference', T`$$20\,000\,000\cdot(2.7\% - 3.194\%)\cdot 0.25 \approx -24\,700$$`],
        ['Discounted', T`$$\frac{-24\,700}{1 + 0.027/4} \approx -24\,500$$ The long pays.`]]],
      ['Interest rate swap', 'Discount factors for half-years: 0.985; 0.968; 0.950; 0.931. Two-year swap rate? A year later the factors of the two remaining periods: 0.982; 0.963. Value on 10 million for the fixed receiver?', [
        ['At the start', T`$$\frac{1 - 0.931}{3.834} = 1.80\%\ \text{(3.60\% yearly)}$$`],
        ['New rate', T`$$\frac{1 - 0.963}{1.945} = 1.902\%$$`],
        ['Value for the receiver', T`$$10\,000\,000\cdot(1.800\% - 1.902\%)\cdot 1.945 \approx -20\,000$$`]]],
      ['Equity swap', 'We pay the return of a share index, receive 4% fixed yearly, notional 25 million. Three payments remain, the first in 9 months. Index since last payment −6%. Rate 3.5% flat. Value for us?', [
        ['Fixed side', T`$$25\left[\frac{0.04}{1.035^{0.75}} + \frac{0.04}{1.035^{1.75}} + \frac{1.04}{1.035^{2.75}}\right] = 25\cdot 1.0229 = 25.57$$`],
        ['Equity side', T`$$25\cdot 0.94 = 23.50$$`],
        ['Value', T`$$+2.07\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Femi Adler is a derivatives analyst. A share costs 50, pays a dividend of 1.00 in 3 months, the risk-free rate is 4% (yearly compounding). In the market the 6-month forward is quoted at 50.60. Present values of 1 in one, two and three years: 0.965, 0.928, 0.889. Femi’s client pays fixed in a three-year swap concluded today, notional 80 million. One year later the factors for the remaining two years are 0.955 and 0.910. Another client has a 2 × 5 FRA as the long party, notional 30 million, rate 3.50%; at expiration the 90-day rate is 4.10%.</p>',
    mcq: [
      ['No-arbitrage price of the 6-month forward:', ['49.98', '50.99', '50.00'], 0, '(50 − 0.990)·1.04^0.5.'],
      ['On the basis of the market price one should:', ['buy the share on credit, sell the forward', 'short the share, buy the forward', 'do nothing'], 0, '50.60 is too dear.'],
      ['Three-year swap rate:', ['3.99%', '3.70%', '4.16%'], 0, '(1 − 0.889)/2.782.'],
      ['Two-year swap rate a year later:', ['4.83%', '4.50%', '3.99%'], 0, '0.090/1.865.'],
      ['Value of the swap for the client (fixed payer):', ['+1.25 million', '−1.25 million', '+0.67 million'], 0, '80·0.0084·1.865.'],
      ['Payment of the FRA to the long:', ['44,543', '45,000', '−44,543'], 0, '30m·0.6%·0.25/(1 + 0.041·0.25).'],
      ['If the dividend of the share were higher, the forward price would be:', ['higher', 'lower', 'the same'], 1, 'The holder of the share receives the dividend, the forward buyer does not. The present value of the dividend is therefore deducted from the spot price.'],
      ['The value of a forward at the start is:', ['the forward price', 'zero', 'the present value of the forward price'], 1, 'The forward price is chosen precisely so that neither side has to pay. Only later price changes give the contract a value.'],
      ['In a currency swap, unlike in an interest rate swap:', ['notionals are exchanged', 'there is no fixed rate', 'there is no credit risk'], 0, 'The notionals are in different currencies and are not equal in value later. In an interest rate swap they are identical, so an exchange would be pointless.'],
      ['The short in a bond futures contract delivers the bond that:', ['has the highest coupon', 'is cheapest for them after the conversion factor', 'is the longest'], 1, 'The short may choose among several bonds. The conversion factor equalises them only approximately, so that one is the cheapest.'],
      ['If a client receives the return of an index in a swap and the index falls by 10%, the client:', ['receives nothing', 'pays the fall as well', 'exits free of charge'], 1, 'A negative return is a payment in the opposite direction. The receiver of the equity return pays the fall in addition to the other leg.'],
      ['On a reset date the floating side of a swap (with notional) is worth:', ['par', 'zero', 'depends on the fixed rate'], 0, 'The coupon is adjusted to the current market rate, so the discounted value is again the notional.'],
    ],
    sum: {
      formulas: [['forward', T`$(S_0 - PV_{\text{benefits}})(1+r)^T$`, T`index: $S_0 e^{(r_c - \delta_c)T}$`], ['value for the long', T`$\dfrac{F_t - F_0}{(1+r)^{T-t}} = S_t - PV_{\text{benefits}} - \dfrac{F_0}{(1+r)^{T-t}}$`, ''], ['bond futures', T`$\dfrac{(\text{full} - PV_C)(1+r)^T - AI_T}{CF}$`, 'cheapest-to-deliver'], ['FRA', 'implied forward rate; payment discounted', 'long gains if rates rise'], ['swap rate', T`$\dfrac{1 - DF_n}{\sum DF_i}$`, 'per period'], ['value of swap', T`$N(SFR_{\text{new}} - SFR_{\text{old}})\sum DF_i$`, 'fixed payer'], ['equity side', T`$N(1 + R_{\text{index}})$`, 'since the last payment']],
      mistakes: [['Expected price in the forward formula.', 'Only spot price and carry.'], ['FRA difference not discounted.', 'It is, at the new rate.'], ['Swap rate per half-year taken as yearly.', 'Multiply by 2.'], ['Accrued interest forgotten.', 'Futures price is clean.']],
      terms: [['cash and carry', 'buy on credit, sell forward'], ['conversion factor', 'makes bonds comparable'], ['CTD', 'cheapest-to-deliver'], ['SFR', 'swap fixed rate'], ['3 × 9 FRA', 'starts in month 3, ends in month 9'], ['reset date', 'the floating rate is set anew']],
      goals: [['Equity and fixed income forwards and futures', '<a href="#fc-eq">Part 1</a>, T1–T2, P1–P2'], ['FRA', '<a href="#fc-fra">Part 2</a>, T3, P3'], ['Interest rate swap', '<a href="#fc-irs">Part 3</a>, T4, P4'], ['Currency and equity swap', '<a href="#fc-ccy">Part 4</a>, T5, P5']],
      note: 'The same in 2026 and in 2027. Next: <a href="#/cfa2der/claims">Valuation of Contingent Claims</a>.',
    },
    defs: { F: ['Forward price', '0: at the start, t: now, for the same maturity.'], S: ['Spot price of the underlying', ''], r: ['Risk-free rate', ''], P: ['Present value of benefits', 'Dividends or coupons during the term.'], T: ['Maturity', ''], V: ['Value of the contract for the long', ''], d: ['Dividend yield, continuous', ''], A: ['Accrued interest at delivery', ''], C: ['Conversion factor', ''], R: ['Swap fixed rate', ''], D: ['Discount factor', ''], N: ['Notional amount', ''] },
    symbols: [['F_0', 'F'], ['F_t', 'F'], ['S_0', 'S'], ['S_t', 'S'], [T`PV_{\text{benefits}}`, 'P'], ['PV_D', 'P'], ['PV_C', 'P'], ['V_t', 'V'], [T`\delta_c`, 'd'], ['r_c', 'r'], ['AI_T', 'A'], ['CF', 'C'], [T`SFR_{\text{new}}`, 'R'], [T`SFR_{\text{old}}`, 'R'], ['SFR', 'R'], ['DF_n', 'D'], ['DF_i', 'D'], ['r', 'r'], ['N', 'N']],
    terms: [['no-arbitrage', 'Nobody can make a riskless profit.'], ['short selling', 'Selling a borrowed security.'], ['collateral', 'Security given for an obligation.'], ['ISDA', 'International Swaps and Derivatives Association.'], ['clean price', 'Price of a bond without accrued interest.'], ['annuity', 'Series of equal payments.'], ['basis point', 'One hundredth of a percentage point.']],
  });
})();
