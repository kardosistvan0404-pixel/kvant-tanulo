/* CFA Level I · Financial Statement Analysis · Reading 34: Topics in Long-Term Liabilities and Equity
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table } = KT.tools;
  const ann = (r, n) => (1 - (1 + r) ** -n) / r;

  function vizLease(root) {
    const f = frame(root, 'The lessee: asset and liability side by side', 'A bakery leases an oven, and pays at the end of every year. The payment is in thousands of euros.');
    const c = slider(f.ctr, { label: 'Yearly payment', min: 10, max: 100, step: 5, value: 50, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Term (years)', min: 2, max: 10, step: 1, value: 5, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Interest rate of the lease', min: 0.01, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const y = slider(f.ctr, { label: 'Year examined', min: 1, max: 10, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const N = n.value, C = c.value, R = r.value, PV = C * ann(R, N), L = [PV]; for (let i = 1; i <= N; i++) L.push(L[i - 1] * (1 + R) - C); L[N] = 0;
      const t = Math.min(y.value, N), am = PV / N, I = L[t - 1] * R, A = L.map((_, i) => PV - am * i);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, N], label: 'Year', format: an, ticks: L.map((_, i) => i) }, y: { domain: [0, PV * 1.08], label: 'Balance sheet value', format: an }, legend: [{ label: 'Lease liability', color: C2 }, { label: 'Right-of-use asset', color: C1 }], series: [{ type: 'line', data: A.map((v, i) => [i, v]), color: C1, width: 3 }, { type: 'line', data: L.map((v, i) => [i, v]), color: C2, width: 3 }, { type: 'points', data: [[t, A[t]]], color: C1, r: 7 }, { type: 'points', data: [[t, L[t]]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>At the start: <b>${n1(PV)}</b></span><span>Cost in year ${t}, IFRS: <b>${n1(am + I)}</b></span><span>US GAAP operating lease: <b>${n1(C)}</b></span>`;
      explain(f.calc, [
        ['Present value of payments. This goes into the balance sheet on both sides:', T`${C}\cdot\frac{1 - ${F(1 + R, 3)}^{-${N}}}{${F(R, 3)}} = ${F(PV, 1)}`],
        [`Interest in year ${t}:`, T`${F(L[t - 1], 1)}\cdot ${P(R, 1)} = ${F(I, 1)}`],
        ['Principal repaid:', T`${C} - ${F(I, 1)} = ${F(C - I, 1)}`],
        ['Amortization of the asset, straight-line:', T`\frac{${F(PV, 1)}}{${N}} = ${F(am, 1)}`],
        ['Total cost of the year (IFRS, or finance lease under US GAAP):', T`${F(I, 1)} + ${F(am, 1)} = ${F(I + am, 1)}`],
        ['At first more than the payment, later less. The total of all years is the same.', null],
      ]);
    }
    upd();
  }

  function vizLessor(root) {
    const f = frame(root, 'The lessor: the same money in another rhythm', 'A machine maker leases out its own machine for 5 years, at 40 a year. Its cost is 150. Interest rate 6%.');
    const v = slider(f.ctr, { label: 'Residual value at the end', min: 0, max: 60, step: 5, value: 20, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Cost of the machine', min: 100, max: 180, step: 5, value: 150, format: n0 }, upd);
    function upd() {
      const a = 40 * ann(0.06, 5), b = v.value / 1.06 ** 5, L = [a + b]; for (let i = 1; i <= 5; i++) L.push(L[i - 1] * 1.06 - 40);
      const g = a + b - k.value, fin = [1, 2, 3, 4, 5].map(i => L[i - 1] * 0.06 + (i === 1 ? g : 0)), op = 40 - (k.value - v.value) / 5, sum = fin.reduce((x, z) => x + z, 0), top = Math.max(...fin, op, 1), lo = Math.min(0, ...fin, op);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0.5, 5.5], label: 'Year', format: an, ticks: [1, 2, 3, 4, 5] }, y: { domain: [lo * 1.15 - 0.5, top * 1.15 + 1], label: 'Income of the year', format: an }, legend: [{ label: 'Finance lease', color: C4 }, { label: 'Operating lease', color: C1 }], series: [{ type: 'hline', value: 0 }, ...fin.map((x, i) => ({ type: 'segment', from: [i + 0.85, 0], to: [i + 0.85, x], color: C4, width: 22 })), ...fin.map((x, i) => ({ type: 'segment', from: [i + 1.15, 0], to: [i + 1.15, op], color: C1, width: 22 }))] });
      f.out.innerHTML = `<span>Total, finance lease: <b>${n1(sum)}</b></span><span>Total, operating lease: <b>${n1(5 * op)}</b></span>`;
      explain(f.calc, [
        ['Value of the lease receivable: payments plus the residual value, discounted.', T`${F(a, 1)} + \frac{${v.value}}{1.06^5} = ${F(a + b, 1)}`],
        ['Profit at the start (finance lease of a manufacturer):', T`${F(a + b, 1)} - ${k.value} = ${F(g, 1)}`],
        ['Interest income of the first year:', T`${F(a + b, 1)}\cdot 6\% = ${F(L[0] * 0.06, 1)}`],
        ['Operating lease: rent minus depreciation, the same every year.', T`40 - \frac{${k.value} - ${v.value}}{5} = ${F(op, 1)}`],
        ['The totals agree, and the cash received is 40 a year in both cases. All of it is operating cash flow.', null],
      ]);
    }
    upd();
  }

  function vizDb(root) {
    const f = frame(root, 'How much is a pension promise worth today?', 'One employee, retires in 15 years, then receives the pension for 20 years. Salary at retirement 60 (thousand). Today’s plan assets: 90.');
    const y = slider(f.ctr, { label: 'Years of service so far', min: 0, max: 30, step: 1, value: 15, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Pension per year of service', min: 0.005, max: 0.03, step: 0.0025, value: 0.015, format: KT.tools.p2 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.01, max: 0.08, step: 0.0025, value: 0.04, format: KT.tools.p2 }, upd);
    function upd() {
      const pen = 60 * b.value * y.value, at = pen * ann(r.value, 20), pv = at / (1 + r.value) ** 15, net = 90 - pv, k = 0.32;
      f.plot.innerHTML = bars([{ label: 'Obligation (present value)', w: Math.min(100, pv * k), color: C2, text: n1(pv) }, { label: 'Plan assets', w: 90 * k, color: C3, text: '90' }, { label: net >= 0 ? 'Surplus (asset)' : 'Deficit (liability)', w: Math.min(100, Math.abs(net) * k), color: net >= 0 ? C1 : C4, text: n1(Math.abs(net)) }]);
      f.out.innerHTML = `<span>The plan is <b>${net >= 0 ? 'overfunded' : 'underfunded'}</b></span><span>On the balance sheet: <b>${net >= 0 ? 'asset' : 'liability'} ${n1(Math.abs(net))}</b></span>`;
      explain(f.calc, [
        ['Pension earned so far, per year:', T`60\cdot ${P(b.value)}\cdot ${y.value} = ${F(pen, 2)}`],
        ['Value at retirement of 20 payments:', T`${F(pen, 2)}\cdot\frac{1 - ${F(1 + r.value, 4)}^{-20}}{${F(r.value, 4)}} = ${F(at, 1)}`],
        ['Today’s value, 15 years earlier:', T`\frac{${F(at, 1)}}{${F(1 + r.value, 4)}^{15}} = ${F(pv, 1)}`],
        ['Funded status:', T`90 - ${F(pv, 1)} = ${F(net, 1)}`],
        ['Move the discount rate by one point: this is why falling interest rates hurt companies with old pension promises. Mortality and employee turnover are left out here.', null],
      ]);
    }
    upd();
  }

  function vizSbc(root) {
    const f = frame(root, 'What does an option given to managers cost?', 'The company grants 100 thousand options. The value fixed on the grant date is spread over the vesting period.');
    const v = slider(f.ctr, { label: 'Value of one option at grant', min: 2, max: 20, step: 1, value: 9, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Vesting period (years)', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Share price at the end (exercise price 40)', min: 10, max: 90, step: 1, value: 62, format: n0 }, upd);
    function upd() {
      const tot = 100 * v.value, y = tot / n.value, x = s.value > 40, get = x ? 100 * (s.value - 40) : 0, k = 1 / 50;
      f.plot.innerHTML = bars([{ label: 'Cost per year', w: y * k, color: C4, text: n0(y) }, { label: 'Total cost', w: tot * k, color: C4, text: n0(tot) }, { label: 'Received by the company', w: x ? 4000 * k : 0, color: C3, text: x ? '4,000' : '0' }, { label: 'Gain of the managers', w: get * k, color: C5, text: n0(get) }]);
      f.out.innerHTML = `<span>Cost: <b>${n0(y)} thousand a year for ${n.value} years</b></span><span>${x ? 'They exercise the options.' : 'The options are worthless, but the cost remains.'}</span>`;
      explain(f.calc, [
        ['Total value at grant (thousand euros):', T`100\cdot ${v.value} = ${tot}`],
        ['Cost of a year. No cash leaves; the other side goes into equity:', T`\frac{${tot}}{${n.value}} = ${F(y, 0)}`],
        [x ? 'At exercise the company receives the exercise price and issues new shares:' : 'The share price is below 40, so nobody exercises.', x ? T`100\cdot 40 = 4000` : null],
        ['Gain of the managers, at the expense of other shareholders:', T`100\cdot\max(${s.value} - 40;\ 0) = ${get}`],
        ['The later share price does not change the cost recorded. It is fixed on the grant date.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/liabilities',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 34',
    title: 'Topics in Long-Term Liabilities and Equity',
    lead: 'An airline can fly two hundred aircraft without owning a single one. For decades this did not appear in its balance sheet at all. Three promises are the subject of this chapter: we shall pay rent, we shall pay pensions, we shall give shares. They have in common that the money leaves only years later, but the obligation already exists today.',
    tex: T`\text{lease liability} = \sum_{i=1}^{n}\frac{\htmlClass{c-beta}{\text{payment}}}{(1 + \htmlClass{c-prem}{r})^i}`,
    legend: [['c-beta', 'fixed in the contract'], ['c-prem', 'interest rate implicit in the lease']],
    story: [
      ['li-lease', '<path d="M14 40 L46 26 L104 20 L74 38 L62 56 L52 56 L56 42 L26 48 Z" fill="currentColor"/><path d="M12 14 H48" stroke="var(--hero-accent)" stroke-width="4"/>', 'Leases', 'Use without ownership'],
      ['li-lessor', '<rect x="16" y="18" width="34" height="30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M58 26 H104 M96 18 L104 26 L96 34 M104 44 H58 M66 36 L58 44 L66 52" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'The lessor', 'Sale or rental?'],
      ['li-pens', '<path d="M12 52 C40 52 50 12 108 12" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 56 H108" stroke="currentColor" stroke-width="3"/><circle cx="74" cy="22" r="5" fill="currentColor"/>', 'Pensions', 'Who bears the risk?'],
      ['li-sbc', '<circle cx="36" cy="22" r="9" fill="none" stroke="currentColor" stroke-width="3"/><path d="M20 54 C20 36 52 36 52 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M66 50 L82 34 L92 42 L108 18" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Pay in shares', 'Cost without cash'],
    ],
    secs: [
      ['li-theory', 'Theory', 'Theory: a promise is also a debt', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Lessee / lessor</b><p>The one who uses the asset and pays / the one who owns it and receives rent.</p></div>
<div><b>Right-of-use (ROU) asset</b><p>The right to use the leased asset. An intangible asset of the lessee.</p></div>
<div><b>Finance lease</b><p>Practically a purchase on credit: risks and benefits go to the lessee.</p></div>
<div><b>Operating lease</b><p>True rental: risks and benefits stay with the owner.</p></div>
<div><b>Defined contribution (DC)</b><p>The company promises how much it <i>pays in</i>.</p></div>
<div><b>Defined benefit (DB)</b><p>The company promises how much the employee will <i>receive</i>.</p></div>
<div><b>Funded status</b><p>Plan assets minus present value of the obligation.</p></div>
<div><b>Grant date, vesting date</b><p>When the shares or options are given, and when they finally belong to the employee.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before 2019 most leases appeared only in the notes. The chairman of the IASB, Sir David Tweedie, once said that he would like to fly in an aircraft that is in the balance sheet of the airline. IFRS 16 made this come true in 2019, and at once large amounts of debt appeared in the balance sheets of retailers and airlines. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: substance over form</h3>
<p>If somebody rents a machine for its whole life at a fixed payment, it is economically the same as buying it on credit. The accounts must therefore look the same: <b>asset on one side, debt on the other</b>. The same logic applies to pensions: what employees have earned until today is a debt, even if it has to be paid in thirty years.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Payments are made at the end of the year.</b> The exam always calculates this way. In reality rent is usually paid in advance, and then the liability is smaller by the first payment.</p>
<p><b>2. The interest rate of the lease is known.</b> A higher rate gives a lower liability and asset. If it cannot be read from the contract, the company uses its own borrowing rate.</p>
<p><b>3. Actuarial estimates are realistic.</b> Pension obligations depend on salary growth, mortality, employee turnover and discount rate. A change of one point in the rate can move them by 10 to 20%.</p>
<p><b>4. The value of an option can be estimated by a model.</b> The volatility of the share enters the model as an opinion.</p>
</div>`],
      ['li-lease', 'Leases: the lessee', 'Leases from the lessee’s side', T`
<p>A contract is a lease if (1) it refers to a <b>specific</b> asset, (2) the lessee receives practically <b>all its benefits</b> during the term, and (3) the lessee <b>decides</b> how it is used.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Little initial cash</span><p>Usually no large down payment.</p></div>
<div class="fcard"><span class="flabel">Cheaper financing</span><p>The asset itself is the collateral.</p></div>
<div class="fcard"><span class="flabel">Less risk of obsolescence</span><p>We give it back at the end. The lessor charges for this risk.</p></div>
</div>
<h3>Finance lease, if any one of five conditions is met</h3>
<ol class="steps">
<li><b>Ownership passes to the lessee</b><p>at the end of the term.</p></li>
<li><b>There is an option to buy,</b><p>and it is expected to be exercised.</p></li>
<li><b>The term covers most of the useful life</b><p>of the asset.</p></li>
<li><b>Present value of payments ≥ fair value</b><p>of the asset (substantially all of it).</p></li>
<li><b>The asset is specialized,</b><p>the lessor could not use it for anything else.</p></li>
</ol>
<viz lease>
<deal leaseflow>
<table class="t"><tr><th>Lessee</th><th>IFRS (every lease)</th><th>US GAAP, finance</th><th>US GAAP, operating</th></tr>
<tr><td><b>Balance sheet</b></td><td>ROU asset and liability</td><td>the same</td><td>the same, but the two are always equal</td></tr>
<tr><td><b>Income statement</b></td><td>amortization + interest, separately</td><td>the same</td><td>one line: lease expense = payment</td></tr>
<tr><td><b>Principal in the cash flow</b></td><td>financing</td><td>financing</td><td>operating</td></tr>
<tr><td><b>Interest in the cash flow</b></td><td>operating or financing</td><td>operating</td><td>operating</td></tr></table>
<p><b>Exceptions:</b> under IFRS leases of at most 12 months or of low value (up to about 5,000 dollars), under US GAAP only short-term ones: the rent is simply an expense.</p>
<div class="box key"><p><b>For an analyst both types are debt.</b> When calculating leverage, lease liabilities have to be included. Compared with an operating lease, a finance lease gives higher EBIT and CFO, but higher total cost in the first years.</p></div>`],
      ['li-lessor', 'Leases: the lessor', 'Leases from the lessor’s side', T`
<viz lessor>
<div class="compare">
<div><b>Finance lease</b><p>The asset leaves the balance sheet, a <b>lease receivable</b> takes its place. Interest is income. A manufacturer also shows a profit at the start (<b>sales-type lease</b>). For a financing company the gain is spread over the term (<b>direct financing lease</b>).</p></div>
<div><b>Operating lease</b><p>The asset <b>stays</b> and is depreciated. Rent is income, evenly.</p></div>
</div>
<p>Cash received is <b>operating</b> cash flow in both cases.</p>`],
      ['li-pens', 'Pension plans', 'Defined contribution and defined benefit plans', T`
<table class="t"><tr><th></th><th>Defined contribution</th><th>Defined benefit</th></tr>
<tr><td><b>What does the company promise?</b></td><td>the amount paid in</td><td>the pension to be received</td></tr>
<tr><td><b>Who bears investment risk?</b></td><td>the employee</td><td>the company</td></tr>
<tr><td><b>Cost</b></td><td>the contribution</td><td>service cost + net interest (+ others)</td></tr>
<tr><td><b>Balance sheet</b></td><td>nothing, once it has been paid</td><td>net pension asset or liability</td></tr></table>
<viz db>
<h3>Where does the yearly change go?</h3>
<table class="t"><tr><th>Component</th><th>IFRS</th><th>US GAAP</th></tr>
<tr><td>Service cost of the current year</td><td>net income</td><td>net income</td></tr>
<tr><td>Past service cost</td><td>net income</td><td>OCI, then amortized</td></tr>
<tr><td>Net interest / interest</td><td>net income: net position · discount rate</td><td>net income</td></tr>
<tr><td>Expected return on assets</td><td>not separate (within net interest)</td><td>net income</td></tr>
<tr><td>Remeasurement: actuarial gains and losses, actual minus expected return</td><td>OCI, for ever</td><td>OCI, then amortized (or at once in net income)</td></tr></table>
<p>For manufacturers the pension cost of production workers goes into inventory and cost of goods sold. Promised <b>health care</b> after retirement usually has no plan assets, so it is always a liability.</p>
<div class="box warn"><p><b>For an analyst</b> a pension deficit is debt, since interest accrues on it. It has to be added to leverage.</p></div>`],
      ['li-sbc', 'Share-based compensation', 'Compensation in shares', T`
<p>Purpose: managers should think like owners. No cash leaves, but existing owners are <b>diluted</b>.</p>
<viz sbc>
<table class="t"><tr><th>Form</th><th>What does the employee get?</th><th>Remark</th></tr>
<tr><td><b>Stock grant</b></td><td>shares, value = price on the grant date</td><td>if vesting is immediate, the cost is immediate</td></tr>
<tr><td><b>Restricted stock</b></td><td>shares, only after time or performance</td><td>lost if they leave earlier</td></tr>
<tr><td><b>Performance shares</b></td><td>shares, if for example ROE reaches a target</td><td>temptation to manage accounting numbers</td></tr>
<tr><td><b>Options</b></td><td>right to buy at a fixed price</td><td>value by a model; encourages risk taking</td></tr>
<tr><td><b>Share appreciation rights (SAR), phantom stock</b></td><td><b>cash</b> in proportion to the rise in price</td><td>no dilution, but cash leaves</td></tr></table>
<ul><li>The value is fixed on the <b>grant date</b>, and spread straight-line until <b>vesting</b>.</li><li>Expense reduces retained earnings, and the same amount increases another item of equity: <b>total equity does not change</b>.</li><li>At exercise the company receives the exercise price: cash and equity increase.</li></ul>
<div class="box warn"><p><b>Drawbacks:</b> a single employee hardly influences the share price; someone holding many shares may be too cautious, someone with options too bold, because an option cannot lose below zero.</p></div>`],
      ['li-disc', 'Disclosures', 'What must be disclosed?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Lessee</span><p>ROU assets by class, interest, amortization, total cash paid, maturity of liabilities, variable payments, short-term and low-value leases, restrictions, sale and leaseback.</p></div>
<div class="fcard"><span class="flabel">Lessor</span><p>Finance: profit at the start, interest income, maturity of receivables, reconciliation. Operating: rent income, payments due in each of the next five years, data of the asset.</p></div>
<div class="fcard"><span class="flabel">Pension</span><p>DC: only the contribution. DB: nature and risks, reconciliation of obligation and assets, <b>sensitivity analysis</b>, composition of assets, expected contributions, maturity.</p></div>
<div class="fcard"><span class="flabel">Share-based pay</span><p>Type, dates, how fair value was determined, effect on profit and position.</p></div>
</div>
<p><b>Variable payments:</b> if they follow an index, they are in the liability and are remeasured when the index changes. If they depend on sales or use, they are not in the liability, but an expense when incurred.</p>`],
      ['li-prac', 'In practice', 'How does an analyst add up the “true” debt?', T`
<p>A retail chain shows loans of 400 million euros and yearly EBITDA of 250 million.</p>
<ol class="steps">
<li><b>Lease liabilities</b><span class="who">balance sheet and note</span><p>620 million for shops. This is more than the bank debt.</p></li>
<li><b>Pension deficit</b><span class="who">note on employee benefits</span><p>Obligation 540, assets 430: 110 million.</p></li>
<li><b>Sensitivity</b><span class="who">the same note</span><p>If the discount rate falls by half a point, the obligation rises by 45 million.</p></li>
<li><b>Total</b><span class="who">analyst</span><p>400 + 620 + 110 = 1,130 million, 4.5 times EBITDA instead of 1.6.</p></li>
<li><b>Share-based pay</b><span class="who">adjusted profit</span><p>The company adds back 30 million as “non-cash”. She does not: without it they would have to pay it in salary.</p></li>
<li><b>Comparison</b><span class="who">competitor that owns its shops</span><p>On this basis the two companies are equally indebted, although at first sight the other seemed much worse.</p></li>
</ol>`],
    ],
    deals: {
      leaseflow: { type: 'cf', n: 5, ticks: ['start', '1', '2', '3', '4', '5'], rowH: 58, left: 160, right: 60, aria: 'Payments of a five-year lease split into interest and principal', rows: [
        { name: 'Interest', sub: 'income statement', flows: [{ t: 1, v: -0.35, text: '12.6', color: 'c4' }, { t: 2, v: -0.3, text: '10.4', color: 'c4' }, { t: 3, v: -0.25, text: '8.0', color: 'c4' }, { t: 4, v: -0.2, text: '5.5', color: 'c4' }, { t: 5, v: -0.15, text: '2.8', color: 'c4' }] },
        { name: 'Principal', sub: 'reduces the liability', flows: [{ t: 1, v: -0.8, text: '37.4', color: 'c2' }, { t: 2, v: -0.84, text: '39.6', color: 'c2' }, { t: 3, v: -0.88, text: '42.0', color: 'c2' }, { t: 4, v: -0.93, text: '44.5', color: 'c2' }, { t: 5, v: -1, text: '47.2', color: 'c2' }] }],
        caption: 'Five payments of 50 at 6%. The two rows add up to 50 every year. The total of the principal is the opening liability: 210.6.' },
    },
    viz: { lease: vizLease, lessor: vizLessor, db: vizDb, sbc: vizSbc },
    qa: [
      ['How does a lessee account for a lease under IFRS and US GAAP?', 'Under IFRS every lease, except short-term and low-value ones, is recorded with a right-of-use asset and a lease liability equal to the present value of the payments. The asset is amortized, usually straight-line, and interest is charged on the liability. Principal is a financing outflow, interest operating or financing. Under US GAAP a finance lease is accounted for in the same way, with interest in operating. For an operating lease the liability is also in the balance sheet, but the income statement contains a single, even lease expense, the asset equals the liability, and the whole payment is operating.', ['ROU asset and liability', 'amortization and interest', 'operating lease single expense', 'cash flow classification']],
      ['When is a lease a finance lease?', 'If substantially all risks and benefits of ownership pass to the lessee. This holds if at least one condition is met: ownership is transferred; there is a purchase option that will probably be exercised; the term covers most of the useful life; the present value of payments reaches substantially the fair value; or the asset is so specialized that the lessor cannot use it otherwise. If none is met, it is an operating lease. Lessee and lessor classify it by the same criteria.', ['risks and benefits', 'five conditions', 'one is enough']],
      ['Compare finance and operating leases in the lessor’s statements.', 'With a finance lease the asset is removed and a receivable recorded. A manufacturer shows a selling profit at the start, afterwards interest income. With an operating lease the asset remains, is depreciated, and rent is income evenly. Total income over the term is the same, but a finance lease brings it forward. Cash flow is the same, and operating in both cases.', ['asset derecognized', 'profit at start', 'even rental income', 'same total']],
      ['How do defined contribution and defined benefit plans differ in risk and accounting?', 'In a defined contribution plan the company pays a fixed amount, the employee bears investment risk, the cost is the contribution, and no long-term liability remains. In a defined benefit plan the company promises the pension, so it bears investment and longevity risk. The balance sheet contains the difference between plan assets and the present value of the obligation. Under IFRS service cost and net interest are in the income statement, remeasurements in OCI. A deficit should be treated as debt.', ['who bears risk', 'cost', 'funded status', 'IFRS split']],
      ['How is share-based compensation accounted for, and what are its problems?', 'The fair value is determined on the grant date, for shares by the price, for options by a model, and is expensed over the vesting period. Total equity does not change, because the reduction in retained earnings is matched by an increase in another equity account. No cash leaves, but owners are diluted. Problems: subjective inputs of the model, weak link between an individual’s work and the share price, and wrong incentives: options encourage risk, performance targets encourage manipulation.', ['grant date value', 'vesting period', 'equity unchanged', 'incentives']],
    ],
    probs: [
      ['Lease of the lessee', 'Four-year lease, 80 at the end of each year, rate 7%. Calculate the opening liability, the year-1 cost under IFRS and the closing balances.', [
        ['Present value', T`$$80\cdot\frac{1 - 1.07^{-4}}{0.07} = 270.98$$`],
        ['Interest and amortization', T`$$270.98\cdot 7\% = 18.97,\qquad \frac{270.98}{4} = 67.74$$`],
        ['Cost of year 1', T`$$18.97 + 67.74 = 86.71$$`],
        ['Closing liability', T`$$270.98 - (80 - 18.97) = 209.95$$`],
        ['Closing asset', T`$$270.98 - 67.74 = 203.23$$ Lower than the liability.`]]],
      ['The same as an operating lease (US GAAP)', 'What are the year-1 cost, asset and operating cash flow in the previous example if it is an operating lease under US GAAP?', [
        ['Lease expense', T`$$80$$`],
        ['Asset = liability', T`$$209.95$$`],
        ['Operating cash flow', T`$$-80\quad(\text{finance lease: } -18.97)$$`],
        ['Difference in cost', T`$$86.71 - 80 = 6.71$$ This is reversed in later years.`]]],
      ['Lessor', 'A dealer leases out a machine for 3 years at 100 a year. Its cost is 240, residual value 0, rate 8%. Income by year under a finance and an operating lease?', [
        ['Receivable', T`$$100\cdot\frac{1 - 1.08^{-3}}{0.08} = 257.71$$`],
        ['Profit at the start', T`$$257.71 - 240 = 17.71$$`],
        ['Interest', T`$$20.62,\qquad 14.27,\qquad 7.41$$`],
        ['Finance lease', T`$$38.33 + 14.27 + 7.41 = 60$$`],
        ['Operating lease', T`$$100 - 80 = 20\ \text{a year},\qquad 60\ \text{in total}$$`]]],
      ['Pension', 'Plan assets 310, present value of the obligation 365, discount rate 4%. Service cost this year 22, and there is an actuarial loss of 14. What appears where under IFRS? (Calculate with opening values.)', [
        ['Funded status', T`$$310 - 365 = -55\ \Rightarrow\ \text{liability}$$`],
        ['Net interest expense', T`$$55\cdot 4\% = 2.2$$`],
        ['Net income', T`$$22 + 2.2 = 24.2\ \text{cost}$$`],
        ['OCI', T`$$-14$$`]]],
      ['Options', 'A company grants 500 thousand options at a value of 6 each, vesting in 4 years. Exercise price 30. After five years, at a price of 45, all are exercised. What is the effect on profit, cash and equity?', [
        ['Cost', T`$$\frac{500\cdot 6}{4} = 750\ \text{thousand a year}$$`],
        ['Equity during vesting', 'Unchanged in total: retained earnings −750, reserve +750 (tax ignored).'],
        ['Exercise', T`$$500\cdot 30 = 15\ \text{million cash, equity } +15\ \text{million}$$`],
        ['Hidden cost to owners', T`$$500\cdot(45 - 30) = 7.5\ \text{million}$$ This does not appear in the income statement.`]]],
    ],
    mcq: [
      ['Which is not a condition of a lease?', ['It refers to a specific asset', 'The lessee decides about the use', 'The lessee becomes the owner at the end'], 2, 'That is one of the conditions of a finance lease.'],
      ['A lease of 9 years on a machine with a useful life of 10 years is most probably:', ['a finance lease', 'an operating lease', 'a short-term lease'], 0, 'It covers most of the useful life.'],
      ['During the term of a finance lease the ROU asset is usually:', ['higher than the liability', 'lower than the liability', 'equal to it'], 1, 'Straight-line amortization is faster at first than the repayment of principal.'],
      ['Under IFRS the principal part of lease payments is:', ['operating cash flow', 'financing cash flow', 'investing cash flow'], 1, 'It is repayment of debt.'],
      ['Under US GAAP, for an operating lease the income statement contains:', ['interest and amortization separately', 'one even lease expense', 'nothing'], 1, 'It equals the payment if payments are equal.'],
      ['A lessor with an operating lease:', ['removes the asset from the balance sheet', 'keeps the asset and depreciates it', 'shows interest income'], 1, 'Risks and benefits stay with the lessor.'],
      ['In a defined contribution plan investment risk is borne by:', ['the employee', 'the employer', 'the state'], 0, 'The company promised only the contribution.'],
      ['Plan assets 120, present value of the obligation 95. The balance sheet contains:', ['a net asset of 25', 'a net liability of 25', 'an obligation of 95'], 0, 'The plan is overfunded.'],
      ['Under IFRS actuarial gains and losses go into:', ['net income', 'other comprehensive income', 'revenue'], 1, 'Together with other remeasurements.'],
      ['The discount rate used for pensions falls. The obligation:', ['falls', 'rises', 'does not change'], 1, 'The present value of future payments is higher.'],
      ['The fair value of employee options is expensed:', ['on the day of exercise', 'over the period from grant to vesting', 'over the whole life of the option'], 1, 'This is the service period.'],
      ['Which form of pay does not dilute shareholders?', ['Options', 'Restricted stock', 'Share appreciation rights paid in cash'], 2, 'No new shares are issued, but cash is needed.'],
    ],
    sum: {
      formulas: [
        ['lease liability', T`$C\cdot\dfrac{1 - (1+r)^{-n}}{r}$`, 'payments at the end of the year'],
        ['amortization of the ROU asset', T`$\dfrac{PV}{n}$`, 'straight-line'],
        ['interest', T`$\text{opening liability}\cdot r$`, 'falls every year'],
        ['funded status', T`$\text{plan assets} - PV(\text{obligation})$`, 'negative: liability'],
        ['cost of share-based pay', T`$\dfrac{\text{value at grant}}{\text{vesting period}}$`, 'later price does not matter'],
      ],
      mistakes: [['Calculating the lease cost under IFRS as the payment.', 'It is amortization plus interest.'], ['Leaving out operating leases from debt.', 'Economically they are debt as well.'], ['Mixing up who bears the risk in DB and DC plans.', 'Benefit promised: the company. Contribution promised: the employee.'], ['Changing the cost of options with the share price.', 'It is fixed on the grant date.'], ['“Share-based pay is not a true cost, since it is non-cash.”', 'Owners pay for it through dilution.']],
      terms: [['right-of-use asset', 'the right to use the leased asset'], ['implicit rate', 'the interest rate hidden in the lease payments'], ['sales-type lease', 'finance lease of a manufacturer or dealer'], ['direct financing lease', 'finance lease of a financing company'], ['funded status', 'assets minus obligation'], ['service cost', 'value of the pension earned this year'], ['remeasurement', 'effect of changed estimates and returns'], ['vesting', 'the award finally belongs to the employee'], ['dilution', 'smaller share for existing owners']],
      goals: [['Leases from the viewpoint of lessors and lessees', '<a href="#li-lease">Part 1</a>, <a href="#li-lessor">Part 2</a>, T1, T2, T3, P1, P2, P3'], ['DC, DB and stock-based compensation', '<a href="#li-pens">Part 3</a>, <a href="#li-sbc">Part 4</a>, T4, T5, P4, P5'], ['Presentation and disclosures', '<a href="#li-disc">Part 5</a>']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: {},
    symbols: [],
    terms: [['residual value', 'What the asset is worth at the end of the term.'], ['obsolescence', 'Becoming out of date.'], ['OCI', 'Changes in equity that avoid net income.'], ['EBITDA', 'Profit before interest, tax, depreciation and amortization.'], ['longevity', 'The risk that people live longer than expected.'], ['Actuarial', 'Based on estimates of life span, salaries and interest.'], ['sale and leaseback', 'We sell the asset and immediately rent it back.'], ['sensitivity analysis', 'What happens if an assumption changes?'], ['collateral', 'An asset pledged for a loan.'], ['leverage', 'The use of debt compared with equity.']],
  });
})();
