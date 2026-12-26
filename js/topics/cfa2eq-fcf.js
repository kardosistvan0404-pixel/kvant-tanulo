/* CFA Level II · Equity Valuation · Free Cash Flow Valuation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizFour(root) {
    const f = frame(root, 'Four roads, one result', 'EBITDA 500, interest 40, tax 25%. Set the investments, and see that FCFF is the same from every starting point.');
    const d = slider(f.ctr, { label: 'Depreciation', min: 0, max: 200, step: 10, value: 100, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Investment in fixed capital', min: 0, max: 400, step: 10, value: 160, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Investment in working capital', min: -80, max: 120, step: 10, value: 30, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Net borrowing', min: -150, max: 200, step: 10, value: 20, format: n0 }, upd);
    function upd() {
      const ebit = 500 - d.value, ni = (ebit - 40) * 0.75, cfo = ni + d.value - w.value, ff = ni + d.value + 30 - c.value - w.value, fe = ff - 30 + b.value, B = x => n0(x);
      f.plot.innerHTML = table(['Start', 'Value', '+ non-cash', '+ interest after tax', '− fixed capital', '− working capital', 'FCFF'], [
        ['Net income', B(ni), B(d.value), '30', B(-c.value), B(-w.value), `<b>${B(ff)}</b>`],
        ['EBIT(1 − t)', B(ebit * 0.75), B(d.value), 'not needed', B(-c.value), B(-w.value), `<b>${B(ebit * 0.75 + d.value - c.value - w.value)}</b>`],
        ['EBITDA(1 − t)', '375', `${B(d.value * 0.25)} (tax shield only)`, 'not needed', B(-c.value), B(-w.value), `<b>${B(375 + d.value * 0.25 - c.value - w.value)}</b>`],
        ['CFO', B(cfo), 'already in', '30', B(-c.value), 'already in', `<b>${B(cfo + 30 - c.value)}</b>`]]);
      f.out.innerHTML = `<span>FCFF: <b>${n0(ff)}</b></span><span>FCFE: <b>${n0(fe)}</b></span><span>Net income: <b>${n0(ni)}</b></span>`;
      explain(f.calc, [
        ['From net income:', T`${F(ni, 0)} + ${d.value} + 40\cdot 0.75 - ${c.value} - ${FP(w.value, 0)} = ${F(ff, 0)}`],
        ['From this to shareholders: lenders receive interest after tax, and new loans come in.', T`FCFE = ${F(ff, 0)} - 30 + ${FP(b.value, 0)} = ${F(fe, 0)}`],
        ['Why only the tax part of depreciation from EBITDA? Because EBITDA has not been reduced by it yet; it only saves tax.', T`${d.value}\cdot 25\% = ${F(d.value * 0.25, 0)}`],
      ]);
    }
    upd();
  }

  function vizUse(root) {
    const f = frame(root, 'What does not change it', 'The company has FCFF of 200. The manager decides about dividends, buybacks and loans.');
    const v = slider(f.ctr, { label: 'Dividends', min: 0, max: 300, step: 10, value: 80, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Buybacks (minus: new shares issued)', min: -100, max: 200, step: 10, value: 40, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Net borrowing', min: -150, max: 200, step: 10, value: 0, format: n0 }, upd);
    function upd() {
      const fe = 200 - 24 + b.value, cash = fe - v.value - k.value, z = x => Math.min(100, Math.abs(x) / 400 * 100);
      f.plot.innerHTML = bars([{ label: 'FCFF', w: z(200), color: C1, text: '200' }, { label: 'FCFE', w: z(fe), color: fe < 0 ? C2 : C3, text: n0(fe) }, { label: 'Dividends + buybacks', w: z(v.value + k.value), color: C4, text: n0(v.value + k.value) }, { label: 'Change in cash', w: z(cash), color: cash < 0 ? C2 : MUTED, text: n0(cash) }]);
      f.out.innerHTML = `<span>FCFF: <b>200</b> in every case</span><span>FCFE: <b>${n0(fe)}</b></span><span>${v.value + k.value > fe ? 'Pays out more than it earns: cash is falling' : ''}</span>`;
      explain(f.calc, [
        ['FCFE after interest of 32 (24 after tax):', T`200 - 24 + ${FP(b.value, 0)} = ${F(fe, 0)}`],
        ['Dividends, buybacks and issues are uses of free cash flow, therefore they do not change it.', T`${F(fe, 0)} - ${v.value} - ${FP(k.value, 0)} = ${F(cash, 0)}`],
        ['A loan raises this year’s FCFE, but in later years interest and repayment reduce it. Leverage itself therefore has little effect.', null],
      ]);
    }
    upd();
  }

  function vizFc(root) {
    const f = frame(root, 'Forecast from sales', 'Sales 1,000. EBIT margin 14%, tax 25%. Each year investment is a proportion of the increase in sales.');
    const g = slider(f.ctr, { label: 'Growth of sales', min: 0, max: 0.25, step: 0.01, value: 0.08, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Fixed capital investment above depreciation, % of increase', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Working capital, % of increase', min: -0.1, max: 0.4, step: 0.05, value: 0.15, format: p0 }, upd);
    const dr = slider(f.ctr, { label: 'Debt ratio of new investment', min: 0, max: 0.7, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const A = [], B = [], R = []; let s = 1000;
      for (let t = 1; t <= 5; t++) { const ds = s * g.value; s += ds; const n = s * 0.14 * 0.75, inv = ds * (k.value + w.value), ff = n - inv, ni = n - 0.02 * s * 0.75, fe = ni - (1 - dr.value) * inv; A.push([t, ff]); B.push([t, fe]); R.push([t, s, n, inv, ff, fe]); }
      const Y = [...A, ...B].map(q => q[1]);
      draw(f.plot, { height: 210, x: { domain: [0.7, 5.3], ticks: [1, 2, 3, 4, 5], label: 'Year', format: n0 }, y: { domain: [Math.min(0, ...Y) - 10, Math.max(...Y) * 1.1 + 5], label: 'Free cash flow', format: n0 }, legend: [{ label: 'FCFF', color: C1 }, { label: 'FCFE', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: A, color: C1, width: 3 }, { type: 'points', data: A, color: C1, r: 5 }, { type: 'line', data: B, color: C2, width: 3 }, { type: 'points', data: B, color: C2, r: 5 }] });
      f.out.innerHTML = `<span>FCFF in year 1: <b>${n1(R[0][4])}</b></span><span>FCFE in year 1: <b>${n1(R[0][5])}</b></span><span>${R[0][4] < 0 ? 'The growing company consumes cash' : ''}</span>`;
      explain(f.calc, [
        ['Sales of year 1, and EBIT after tax:', T`1000\cdot ${F(1 + g.value, 2)} = ${F(R[0][1], 0)},\qquad ${F(R[0][1], 0)}\cdot 14\%\cdot 0.75 = ${F(R[0][2], 1)}`],
        ['New investment needed for the increase in sales:', T`${F(1000 * g.value, 0)}\cdot(${P(k.value, 0)} + ${PP(w.value, 0)}) = ${F(R[0][3], 1)}`],
        ['FCFF:', T`${F(R[0][2], 1)} - ${F(R[0][3], 1)} = ${F(R[0][4], 1)}`],
        ['FCFE: net income minus only the part of investment paid by shareholders (interest is 2% of sales here):', T`${F(R[0][2] - 0.015 * R[0][1], 1)} - (1 - ${F(dr.value, 2)})\cdot ${F(R[0][3], 1)} = ${F(R[0][5], 1)}`],
      ]);
    }
    upd();
  }

  function vizVal(root) {
    const f = frame(root, 'From FCFF to the value of one share', 'FCFF was 100 last year. Net debt 500 million, 50 million shares.');
    const g1 = slider(f.ctr, { label: 'Growth in the first stage', min: -0.05, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Length of the first stage', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const g2 = slider(f.ctr, { label: 'Long-run growth', min: 0, max: 0.05, step: 0.0025, value: 0.03, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'WACC', min: 0.06, max: 0.14, step: 0.0025, value: 0.09, format: p2 }, upd);
    function upd() {
      let c = 100, pv = 0; for (let t = 1; t <= n.value; t++) { c *= 1 + g1.value; pv += c / (1 + r.value) ** t; }
      const tv = c * (1 + g2.value) / (r.value - g2.value), pt = tv / (1 + r.value) ** n.value, V = pv + pt, z = x => x / Math.max(V, 1) * 100, E = V - 500;
      f.plot.innerHTML = bars([{ label: 'First stage', w: z(pv), color: C1, text: n0(pv) }, { label: 'Terminal value (today)', off: z(pv), w: z(pt), color: C4, text: n0(pt) }, { label: 'Value of the firm', w: 100, color: MUTED, text: n0(V) }, { label: 'Net debt', off: z(Math.max(0, E)), w: z(500), color: C2, text: '−500' }, { label: 'Equity', w: Math.max(0, z(E)), color: C3, text: n0(E) }]);
      f.out.innerHTML = `<span>Value per share: <b>${n2(E / 50)}</b></span><span>Share of the terminal value: <b>${p0(pt / V)}</b></span>`;
      explain(f.calc, [
        ['Present value of the first stage:', T`\sum_{t=1}^{${n.value}}\frac{100\cdot ${F(1 + g1.value, 2)}^t}{${F(1 + r.value, 4)}^t} = ${F(pv, 0)}`],
        ['Terminal value, then to today:', T`\frac{${F(c, 1)}\cdot ${F(1 + g2.value, 4)}}{${F(r.value, 4)} - ${F(g2.value, 4)}} = ${F(tv, 0)}\ \to\ \frac{${F(tv, 0)}}{${F(1 + r.value, 4)}^{${n.value}}} = ${F(pt, 0)}`],
        ['Minus debt, per share:', T`\frac{${F(V, 0)} - 500}{50} = ${F(E / 50, 2)}`],
        ['Do not mix: FCFF is discounted at the WACC and gives the whole firm; FCFE at the cost of equity, and gives equity directly.', null],
      ]);
    }
    upd();
  }

  function vizSens(root) {
    const f = frame(root, 'Which input should we worry about?', 'Base case: FCFE per share 2.00 (last year), growth 4%, beta 1.0, risk-free 4%, premium 5%. How much does value change if one input is wrong?');
    const k = slider(f.ctr, { label: 'Size of the error (scale)', min: 0.2, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Base growth', min: 0, max: 0.055, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const v = (c, gr, b, rf, e) => c * (1 + gr) / Math.max(0.004, rf + b * e - gr), V0 = v(2, g.value, 1, 0.04, 0.05), s = k.value;
      const R = [['Growth ±1 point', v(2, g.value - 0.01 * s, 1, 0.04, 0.05), v(2, g.value + 0.01 * s, 1, 0.04, 0.05)], ['Beta ±0.2', v(2, g.value, 1 + 0.2 * s, 0.04, 0.05), v(2, g.value, 1 - 0.2 * s, 0.04, 0.05)], ['Premium ±1 point', v(2, g.value, 1, 0.04, 0.05 + 0.01 * s), v(2, g.value, 1, 0.04, 0.05 - 0.01 * s)], ['Risk-free ±0.5 point', v(2, g.value, 1, 0.04 + 0.005 * s, 0.05), v(2, g.value, 1, 0.04 - 0.005 * s, 0.05)], ['Base FCFE ±5%', v(2 * (1 - 0.05 * s), g.value, 1, 0.04, 0.05), v(2 * (1 + 0.05 * s), g.value, 1, 0.04, 0.05)]].sort((a, b) => (b[2] - b[1]) - (a[2] - a[1])), M = Math.max(...R.map(r => r[2]));
      f.plot.innerHTML = bars(R.map((r, i) => ({ label: r[0], off: r[1] / M * 100, w: (r[2] - r[1]) / M * 100, color: [C2, C4, C4, C1, C3][i], text: `${n0(r[1])}–${n0(r[2])}` })));
      f.out.innerHTML = `<span>Base value: <b>${n1(V0)}</b></span><span>The most dangerous: <b>${R[0][0]}</b></span>`;
      explain(f.calc, [
        ['Base case:', T`\frac{2.00\cdot ${F(1 + g.value, 3)}}{0.09 - ${F(g.value, 3)}} = ${F(V0, 1)}`],
        ['The most sensitive input:', T`${F(R[0][1], 1)}\ \text{to}\ ${F(R[0][2], 1)}:\quad ${PP(R[0][1] / V0 - 1, 0)}\ \text{and}\ +${P(R[0][2] / V0 - 1, 0)}`],
        ['Upwards the error is larger than downwards, because we divide by a smaller and smaller number. The bars are ordered by width: a so-called tornado chart.', null],
      ]);
    }
    upd();
  }

  const O = ['Good', 'Wrong'];
  const vizErr = root => caseLab(root, 'Find the mistake', 'Sentences from junior analysts’ models.', [
    ['“FCFF discounted at the cost of equity.”', 1, '', 'FCFF belongs to the WACC.'],
    ['“EBITDA is 80, therefore free cash flow is about 80.”', 1, '', 'It ignores tax and both kinds of investment.'],
    ['“The company starts to pay a dividend, so FCFE falls.”', 1, '', 'A dividend is a use of FCFE.'],
    ['“Debt will be repaid quickly, leverage changes a lot. I use FCFF.”', 0, '', 'FCFE would be volatile.'],
    ['“To net income I added back a one-off write-down of 30, since it was not cash.”', 0, '', 'A non-cash charge.'],
    ['“A plant was sold with a gain of 12. I added the gain to net income.”', 1, '', 'The gain has to be subtracted; the proceeds reduce investment in fixed capital.'],
    ['“Growth of 6% until eternity, the WACC is 8%.”', 1, '', 'No company grows faster than the economy for ever.'],
    ['“I added preferred dividends back to FCFF, with their full amount.”', 0, '', 'They go to a provider of capital, and are not tax deductible.'],
  ], O);

  KT.chapter({
    id: 'cfa2eq/fcf', level: 'II',
    kicker: 'CFA Level II · Equity Valuation',
    title: 'Free Cash Flow Valuation',
    lead: 'Dividends show what the management decided. Free cash flow shows what it could have decided. That is why anyone who wants to buy the whole company, or examines a company that pays nothing, calculates with this. Four different starting points lead to the same number, and most errors come from starting on one road and continuing on another.',
    tex: T`FCFF = \htmlClass{c-beta}{NI + NCC + Int(1 - t)} - \htmlClass{c-prem}{FCInv - WCInv}`,
    legend: [['c-beta', 'what operations bring'], ['c-prem', 'what has to be put back']],
    story: [
      ['fc-def', '<path d="M14 20 H52 V44 H14 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 26 H92 M52 38 H92" stroke="var(--hero-accent)" stroke-width="4"/><path d="M86 20 L94 26 L86 32 M86 32 L94 38 L86 44" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'FCFF and FCFE', 'To whom does it belong?'],
      ['fc-calc', '<path d="M14 12 L60 32 M14 26 L60 32 M14 40 L60 32 M14 54 L60 32" stroke="currentColor" stroke-width="3"/><circle cx="72" cy="32" r="12" fill="var(--hero-accent)"/>', 'Four roads', 'NI, EBIT, EBITDA, CFO'],
      ['fc-fore', '<path d="M12 50 L36 44 L58 34 L80 24 L108 10" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 56 H108" stroke="currentColor" stroke-width="3"/>', 'Forecast', 'From sales to cash'],
      ['fc-val', '<path d="M20 14 H100 M28 26 H92 M36 38 H84 M46 50 H74" stroke="currentColor" stroke-width="7"/><path d="M60 8 V56" stroke="var(--hero-accent)" stroke-width="3"/>', 'Value and sensitivity', 'One, two, three stages'],
    ],
    secs: [
      ['fc-theory', 'Theory', 'Theory: cash that can be taken out without harm', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>FCFF</b><p>Free cash flow to the firm: of all providers of capital.</p></div>
<div><b>FCFE</b><p>Free cash flow to equity: of shareholders only.</p></div>
<div><b>NCC</b><p>Non-cash charges, mostly depreciation.</p></div>
<div><b>FCInv</b><p>Investment in fixed capital: capital expenditure minus proceeds from sales.</p></div>
<div><b>WCInv</b><p>Increase in working capital, without cash and short-term loans.</p></div>
<div><b>Net borrowing</b><p>New loans minus repayments.</p></div>
<div><b>WACC</b><p>Discount rate of FCFF.</p></div>
<div><b>Terminal value</b><p>Value of everything after the forecast.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1986 <b>Michael Jensen</b> warned that a company with too much free cash is dangerous: the management will find something to spend it on, whether it makes sense or not. Oil companies in the 1970s and 80s kept drilling even though it would have been cheaper to buy a competitor on the stock exchange. This “free cash flow problem” explained the wave of leveraged buyouts: debt forces managers to hand over the money. Since then the measure has become the basic language of valuation. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: after everything that is needed to carry on</h3>
<p>Think of a taxi driver. Revenue minus fuel is not yet free. The car has to be replaced (fixed capital), and money is needed for change (working capital). What remains belongs to the bank and to the driver together (FCFF); after the instalment, to the driver alone (FCFE).</p>
<deal flow>
<div class="compare">
<div><h4>When FCFF?</h4><p>Leverage is high or changing; FCFE is negative; we value the whole company.</p></div>
<div><h4>When FCFE?</h4><p>Stable capital structure. Simpler, gives equity at once.</p></div>
</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Control perspective.</b> The buyer could take out the free cash. A minority owner can only hope for it.</p>
<p><b>2. Investment in the forecast is enough for growth.</b> Fast growth with little investment is the most common beautiful lie.</p>
<p><b>3. The discount rate belongs to the cash flow.</b> FCFF with WACC, FCFE with the cost of equity.</p>
<p><b>4. Long-run growth is sustainable.</b> At most as much as the economy.</p>
</div>`],
      ['fc-calc', 'Four roads', 'Calculating FCFF and FCFE', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">From net income</span>$$\scriptsize \begin{aligned} FCFF &= NI + NCC\\ &+ Int(1 - t)\\ &- FCInv - WCInv \end{aligned}$$</div>
<div class="fcard"><span class="flabel">From EBIT</span>$$\scriptsize \begin{aligned} FCFF &= EBIT(1 - t)\\ &+ Dep\\ &- FCInv - WCInv \end{aligned}$$</div>
<div class="fcard"><span class="flabel">From EBITDA</span>$$\scriptsize \begin{aligned} FCFF &= EBITDA(1 - t)\\ &+ Dep\cdot t\\ &- FCInv - WCInv \end{aligned}$$</div>
<div class="fcard"><span class="flabel">From CFO</span>$$\scriptsize \begin{aligned} FCFF &= CFO\\ &+ Int(1 - t)\\ &- FCInv \end{aligned}$$</div>
<div class="fcard"><span class="flabel">FCFE</span>$$\scriptsize \begin{aligned} FCFE &= FCFF\\ &- Int(1 - t)\\ &+ \text{net borrowing} \end{aligned}$$</div>
</div>
<viz four>
<table class="t"><tr><th>Non-cash item</th><th>To net income</th></tr>
<tr><td>depreciation, impairment</td><td>added</td></tr>
<tr><td>restructuring provision made</td><td>added (the cash goes out later)</td></tr>
<tr><td>reversal of a provision</td><td>subtracted</td></tr>
<tr><td>gain on selling an asset</td><td>subtracted (loss added)</td></tr>
<tr><td>amortisation of a bond discount</td><td>added (premium subtracted)</td></tr>
<tr><td>increase in deferred tax liability</td><td>added if it is not expected to reverse soon</td></tr></table>
<viz err>`],
      ['fc-def', 'FCFF and FCFE', 'What influences it, and what does not?', T`
<viz use>
<table class="t"><tr><th>Decision</th><th>FCFF</th><th>FCFE</th></tr>
<tr><td>dividend, buyback, issue of shares</td><td>no effect</td><td>no effect</td></tr>
<tr><td>new loan</td><td>no effect</td><td>rises now, falls later</td></tr></table>
<p><b>Dividends versus FCFE.</b> Dividends are smoothed, and managers often keep more cash than needed. The two models give equal value only if the payout equals FCFE. The FCFE model takes the view of a controlling owner, the dividend model that of a minority one.</p>
<div class="box warn"><b>Bad substitutes:</b> net income ignores investment and borrowing. EBITDA in addition ignores tax and lenders’ interests. A company with growing EBITDA can go bankrupt.</div>`],
      ['fc-fore', 'Forecast', 'Forecasting', T`
<ol class="steps">
<li><b>Simple</b><p>Calculate the last free cash flow, and apply a growth rate. Only if the proportions are stable.</p></li>
<li><b>From components</b><p>Sales → margin → EBIT; fixed and working capital investment in proportion to the <i>increase</i> in sales.</p></li>
</ol>
<div class="fcard"><span class="flabel">FCFE with a target debt ratio</span>$$FCFE = NI - (1 - DR)(FCInv - Dep) - (1 - DR)\,WCInv$$<p>Shareholders pay only their part of new investment.</p></div>
<viz fc>`],
      ['fc-val', 'Value and sensitivity', 'From cash flow to value', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">One stage, FCFF</span>$$\footnotesize \text{firm} = \frac{FCFF_1}{WACC - g}$$</div>
<div class="fcard"><span class="flabel">One stage, FCFE</span>$$\footnotesize \text{equity} = \frac{FCFE_1}{r - g}$$</div>
<div class="fcard"><span class="flabel">Real terms (high inflation)</span>$$\footnotesize V_0 = \frac{FCFE_1^{real}}{r^{real} - g^{real}}$$</div>
</div>
<viz val>
<p><b>Terminal value</b> from growth or from a multiple. <b>Three stages:</b> growth, transition, maturity. In the last one investment falls too: do not forget to reduce it when growth slows. <b>Non-operating assets</b> (surplus cash, securities, idle land) must be added separately.</p>
<viz sens>`],
      ['fc-prac', 'In practice', 'How is it done in practice? Bidding for a hotel chain', T`
<ol class="steps">
<li><b>Who asks?</b><span class="who">private equity fund</span><p>Wants 100%. FCFF, because leverage will jump and then fall.</p></li>
<li><b>Base year</b><p>Net income 42, depreciation 38, interest 20, tax 25%, investment 45, working capital −3 (guests pay in advance): 42 + 38 + 15 − 45 + 3 = 53.</p></li>
<li><b>Normalising</b><p>Refurbishment was postponed for two years. Real investment 55. FCFF: 43.</p></li>
<li><b>Forecast</b><p>9% for four years, then 2.5%. WACC 9.5%.</p></li>
<li><b>Value</b><p>From four years 170, from the terminal value 618 today, together 788. Net debt 210, surplus land 25: equity 603.</p></li>
<li><b>Table</b><p>WACC ±0.5 point: equity between 550 and 665.</p></li>
<li><b>Bid</b><p>570. The seller calculated with 53 as the base year, and wants 780.</p></li>
</ol>`],
    ],
    deals: {
      flow: { w: 740, h: 235, aria: 'From FCFF to FCFE', nodes: { A: { x: 105, y: 65, label: 'Operations', sub: 'cash earned', kind: 'me', w: 155 }, B: { x: 340, y: 65, label: 'FCFF', sub: 'free, of everyone', kind: 'mkt', w: 150 }, C: { x: 615, y: 65, label: 'Lenders', sub: 'banks, bonds', kind: 'bank', w: 145 }, D: { x: 340, y: 185, label: 'Shareholders', sub: 'FCFE', kind: 'me', w: 160 }, E: { x: 105, y: 185, label: 'Investment', sub: 'fixed, working', kind: 'mkt', w: 155 } }, edges: [{ from: 'A', to: 'B', color: 'c1' }, { from: 'A', to: 'E', label: 'needed', color: 'c2' }, { from: 'B', to: 'C', label: 'interest after tax', color: 'c4', lane: 1 }, { from: 'C', to: 'B', label: 'new loans', color: 'c3', lane: 1 }, { from: 'B', to: 'D', label: 'the rest', color: 'c3' }], caption: 'Dividends and buybacks come only after FCFE: they are decisions about how to use it.' },
    },
    viz: { four: vizFour, err: vizErr, use: vizUse, fc: vizFc, val: vizVal, sens: vizSens },
    qa: [
      ['Compare FCFF and FCFE. When should each be used?', 'FCFF is cash available to all providers of capital after taxes, operating costs and necessary investment; it is discounted at the WACC, and gives firm value, from which debt is subtracted. FCFE is what remains for shareholders after interest and net borrowing, discounted at the cost of equity. With changing or high leverage or negative FCFE, FCFF is better; with a stable capital structure, FCFE is simpler.', ['all vs equity holders', 'WACC vs cost of equity', 'changing leverage: FCFF']],
      ['How is FCFF calculated from net income, and why each item?', 'Net income plus non-cash charges, since these did not go out in cash, plus interest after tax, since it belongs to providers of capital but had been deducted, minus investment in fixed and working capital, which are needed for operation and growth. From EBIT interest need not be added back; from EBITDA only the tax saving of depreciation.', ['NCC', 'interest(1 − t)', 'investments']],
      ['How do dividends, buybacks, share issues and leverage affect free cash flow?', 'Dividends, buybacks and issues have no effect on either, because they are uses or sources after free cash flow. Leverage does not affect FCFF. For FCFE new debt increases it in the year of borrowing, and later interest and repayment reduce it.', ['no effect', 'uses of FCFE', 'debt: small effect on FCFE']],
      ['Why are net income and EBITDA poor proxies of cash flow?', 'Net income contains non-cash items, and ignores investment in fixed and working capital as well as net borrowing. EBITDA in addition is before tax, and also ignores investment. In fast-growing or capital-intensive companies both can significantly overstate cash that can be taken out.', ['non-cash items', 'investment ignored', 'tax ignored']],
      ['What is sensitivity analysis good for in valuation?', 'It shows how value changes if one input changes, and which input matters most: usually the difference between the discount rate and long-run growth. The terminal value is often more than half of the value, so small changes have large effects. The result should be given as a range.', ['input by input', 'terminal value', 'range']],
    ],
    probs: [
      ['FCFF in four ways', 'EBITDA 340, depreciation 60, interest 30, tax 30%, capital expenditure 95, sale of an old machine at book value 5, increase in working capital 20.', [
        ['Net income', T`$$(340 - 60 - 30)\cdot 0.7 = 175$$`],
        ['From net income', T`$$175 + 60 + 21 - 90 - 20 = 146$$`],
        ['From EBIT', T`$$280\cdot 0.7 + 60 - 90 - 20 = 146$$`],
        ['From EBITDA', T`$$340\cdot 0.7 + 60\cdot 0.3 - 90 - 20 = 146$$`],
        ['From CFO', T`$$(175 + 60 - 20) + 21 - 90 = 146$$`]]],
      ['FCFE', 'Same company, new loans 40, repayment 15. FCFE?', [
        ['From FCFF', T`$$146 - 21 + 25 = 150$$`],
        ['From CFO', T`$$215 - 90 + 25 = 150$$`]]],
      ['Target debt ratio', 'Net income 80, capital expenditure 70, depreciation 45, working capital 10, debt ratio 35%. FCFE? Value with 4% growth and 10% return?', [
        ['FCFE', T`$$80 - 0.65\cdot(70 - 45) - 0.65\cdot 10 = 57.25$$`],
        ['Value', T`$$\frac{57.25\cdot 1.04}{0.10 - 0.04} = 992$$`]]],
      ['Two stages, FCFF', 'Last FCFF 50; 10% growth for 3 years, then 3%. WACC 8%. Debt 300, surplus cash 20, 40 million shares. Value of a share?', [
        ['FCFF', T`$$55;\ 60.5;\ 66.55$$`],
        ['Terminal value', T`$$\frac{66.55\cdot 1.03}{0.05} = 1370.9$$`],
        ['Firm', T`$$\frac{55}{1.08} + \frac{60.5}{1.1664} + \frac{66.55 + 1370.9}{1.2597} = 50.9 + 51.9 + 1141.1 = 1243.9$$`],
        ['A share', T`$$\frac{1243.9 + 20 - 300}{40} = 24.1$$`]]],
      ['Fading growth and investment', 'FCFE per share: sales 20, net margin 10%, net investment 50% of the increase in sales, debt ratio 40%. Growth in year 1 20%, long-run 4%. FCFE in year 1, and with long-run growth?', [
        ['Year 1', T`$$24\cdot 0.1 - 0.6\cdot 0.5\cdot 4 = 2.4 - 1.2 = 1.2$$`],
        ['At 4%', T`$$20.8\cdot 0.1 - 0.6\cdot 0.5\cdot 0.8 = 2.08 - 0.24 = 1.84$$`],
        ['Lesson', 'Slower growth: more cash. In the terminal value a normal, lower investment has to be used.']]],
    ],
    vignette: '<p><b>Case.</b> Aiko Brandt values Corvid Paper for a fund that wants to buy all of it. Last year: net income 120 million, depreciation 70, a non-cash impairment of 15 (no tax effect), interest expense 40, tax rate 25%, capital expenditure 110, increase in working capital 25, new loans 50, repayment 20. Corvid’s debt is 600 million, it has 80 million shares, WACC 9%, cost of equity 12%. Free cash flow will grow by 3% for ever. The fund plans to raise leverage strongly and then reduce it. A colleague’s comment: “If Corvid paid no dividend, FCFE would be higher.”</p>',
    mcq: [
      ['FCFF of last year:', ['85', '100', '110'], 1, '120 + 70 + 15 + 30 − 110 − 25.'],
      ['FCFE of last year:', ['100', '130', '70'], 0, '100 − 30 + 30.'],
      ['CFO of last year:', ['180', '205', '165'], 0, '120 + 85 − 25.'],
      ['Value of the firm:', ['1,717 million', '1,667 million', '1,111 million'], 0, '103/0.06.'],
      ['Value per share from FCFF:', ['13.96', '21.46', '11.40'], 0, '(1717 − 600)/80.'],
      ['Which approach suits the fund’s plan better?', ['FCFF', 'FCFE', 'dividend discount'], 0, 'Changing leverage.'],
      ['The colleague’s comment is:', ['right', 'wrong, since dividends do not affect FCFE', 'right only for FCFF'], 1, 'FCFE is the cash that could be paid to shareholders. Whether it is actually paid out as a dividend is only a decision on its use.'],
      ['If Aiko used EBITDA instead of FCFF, she would ignore:', ['depreciation only', 'tax and investment', 'interest only'], 1, 'EBITDA is measured before tax, investment and changes in working capital, although all of these cost cash.'],
      ['If long-run growth were 4%, firm value would grow by about:', ['21%', '1%', '11%'], 0, '104/0.05 = 2080.'],
      ['A gain of 8 on the sale of land, included in net income, should be:', ['added', 'subtracted', 'left'], 1, 'The proceeds from the sale belong to investing activities. Without the correction, the gain would be counted as recurring operating cash flow.'],
      ['Starting from EBITDA(1 − t), to depreciation should be applied:', ['full addition', 'addition of the tax shield only', 'no adjustment'], 1, 'After multiplying by (1 − t), depreciation has already been left in the profit, only its tax effect is missing. Therefore depreciation · t is added.'],
      ['FCFF discounted at 12% would give a value that is:', ['too low', 'too high', 'correct'], 0, 'Cash flow to all investors belongs with the WACC of 9%. The higher cost of equity reduces the present value too much.'],
    ],
    sum: {
      formulas: [['from NI', T`$NI + NCC + Int(1-t) - FCInv - WCInv$`, 'FCFF'], ['from EBIT', T`$EBIT(1-t) + Dep - FCInv - WCInv$`, 'FCFF'], ['from EBITDA', T`$EBITDA(1-t) + Dep\cdot t - FCInv - WCInv$`, 'FCFF'], ['from CFO', T`$CFO + Int(1-t) - FCInv$`, 'FCFF'], ['FCFE', T`$FCFF - Int(1-t) + \text{net borrowing}$`, T`$CFO - FCInv + \text{net borrowing}$`], ['forecast', T`$NI - (1-DR)(FCInv - Dep) - (1-DR)WCInv$`, 'FCFE'], ['one stage', T`$\dfrac{FCFF_1}{WACC-g}$, $\dfrac{FCFE_1}{r-g}$`, 'firm; equity']],
      mistakes: [['Interest added back in full.', 'After tax.'], ['Debt not subtracted from firm value.', 'Equity = firm − debt.'], ['Working capital with cash.', 'Without cash and short-term debt.'], ['High investment in the terminal value at low growth.', 'Normalise it.']],
      terms: [['NCC', 'non-cash charges'], ['FCInv, WCInv', 'investment in fixed, working capital'], ['net borrowing', 'new loans − repayments'], ['DR', 'target debt ratio'], ['tornado chart', 'sensitivity by inputs in order'], ['non-operating assets', 'surplus cash, idle land']],
      goals: [['FCFF or FCFE, control perspective', '<a href="#fc-theory">Theory</a>, T1'], ['Calculation from NI, EBIT, EBITDA, CFO', '<a href="#fc-calc">Part 1</a>, T2, P1–P2'], ['Effect of financing, comparison with dividends, proxies', '<a href="#fc-def">Part 2</a>, T3–T4'], ['Forecast', '<a href="#fc-fore">Part 3</a>, P3, P5'], ['Models, terminal value, sensitivity', '<a href="#fc-val">Part 4</a>, T5, P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa2eq/ddm">Discounted Dividend Valuation</a>, next: <a href="#/cfa2eq/multiples">Price and EV Multiples</a>.',
    },
    defs: { F: ['Free cash flow to the firm', ''], E: ['Free cash flow to equity', ''], N: ['Net income', ''], C: ['Non-cash charges', ''], I: ['Interest expense', ''], t: ['Tax rate', ''], K: ['Investment in fixed capital', ''], W: ['Investment in working capital', ''], D: ['Depreciation', ''], O: ['Cash flow from operations', ''], w: ['Weighted average cost of capital', ''], r: ['Required return on equity', ''], g: ['Growth', ''], R: ['Target debt ratio', ''], B: ['Earnings before interest and taxes', ''], A: ['Earnings before interest, taxes, depreciation and amortisation', ''] },
    symbols: [['FCFF_1', 'F'], ['FCFF', 'F'], ['FCFE_1', 'E'], ['FCFE', 'E'], ['NI', 'N'], ['NCC', 'C'], ['Int', 'I'], ['FCInv', 'K'], ['WCInv', 'W'], ['Dep', 'D'], ['CFO', 'O'], ['WACC', 'w'], ['DR', 'R'], ['EBITDA', 'A'], ['EBIT', 'B'], ['g', 'g'], ['r', 'r'], ['t', 't']],
    terms: [['capital expenditure', 'Money spent on fixed assets.'], ['Control perspective', 'View of an owner who can decide on the use of cash.'], ['tax shield', 'Tax saved because an expense is deductible.'], ['deferred tax liability', 'Tax that will be paid later.'], ['leverage', 'Use of debt.'], ['Working capital', 'Receivables and inventories minus payables.'], ['multiple', 'Price divided by a financial figure.']],
  });
})();
