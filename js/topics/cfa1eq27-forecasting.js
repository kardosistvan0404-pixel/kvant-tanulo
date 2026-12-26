/* CFA Level I 2027 · Equities · Module 8: Financial Statement Forecasting in Equity Valuation
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, hist, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean } = KT.tools;
  const model = (g1, m, k, w, gL) => { let S = 1000; const R = [], gr = [g1, g1 * 0.75, g1 * 0.5, gL], mg = [m - 0.02, m - 0.01, m, m]; let pv = 0; for (let i = 0; i < 4; i++) { const N = S * (1 + gr[i]), nop = N * mg[i] * 0.75, inv = k * (N - S), f = nop - inv; R.push({ S: N, m: mg[i], nop, inv, f }); if (i < 3) pv += f / (1 + w) ** (i + 1); S = N; } const tv = R[3].f / (w - gL), ptv = tv / (1 + w) ** 3; return { R, pv, tv, ptv, ev: pv + ptv, v: (pv + ptv - 300) / 50 }; };

  function vizTree(root) {
    const f = frame(root, 'The whole model on one screen', 'Revenue is 1,000 now, tax 25%, debt 300, 50 shares. We forecast for three years, and then a constant rate follows. Move the drivers, and watch the last number.');
    const g = slider(f.ctr, { label: 'Growth in year 1', min: 0, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Mature EBIT margin', min: 0.05, max: 0.25, step: 0.01, value: 0.14, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Investment for 1 unit of new revenue', min: 0, max: 2, step: 0.1, value: 0.5, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'WACC', min: 0.07, max: 0.13, step: 0.005, value: 0.09, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Long-term growth', min: 0, max: 0.04, step: 0.005, value: 0.025, format: p1 }, upd);
    function upd() {
      const M = model(g.value, m.value, k.value, w.value, l.value), R = M.R, last = R[3];
      f.plot.innerHTML = table(['Year', 'Revenue', 'EBIT margin', 'After-tax profit', 'Investment', 'Free cash flow'], R.map((x, i) => [i + 1, n1(x.S), p0(x.m), n1(x.nop), n1(x.inv), n1(x.f)]));
      f.out.innerHTML = `<span>Value of the firm: <b>${n0(M.ev)}</b></span><span>Value of a share: <b>${n2(M.v)}</b></span><span>Part of the terminal value: <b>${p0(M.ptv / M.ev)}</b></span>`;
      explain(f.calc, [
        ['Free cash flow of year 1:', T`1000\cdot ${F(1 + g.value, 2)}\cdot ${F(R[0].m, 2)}\cdot 0.75 - ${F(k.value, 1)}\cdot ${F(1000 * g.value, 0)} = ${F(R[0].f, 1)}`],
        ['Present value of the first three years:', T`\frac{${F(R[0].f, 1)}}{${F(1 + w.value, 3)}} + \frac{${F(R[1].f, 1)}}{${F(1 + w.value, 3)}^2} + \frac{${F(R[2].f, 1)}}{${F(1 + w.value, 3)}^3} = ${F(M.pv, 1)}`],
        ['Terminal value from the cash flow of year 4:', T`\frac{${F(last.f, 1)}}{${F(w.value, 3)} - ${F(l.value, 3)}} = ${F(M.tv, 0)},\qquad\text{today: }${F(M.ptv, 0)}`],
        ['Value of a share:', T`\frac{${F(M.ev, 0)} - 300}{50} = ${F(M.v, 2)}`],
        ['Sobriety test: terminal value divided by the profit of year 4. Is it credible for a mature company?', T`\frac{${F(M.tv, 0)}}{${F(last.nop, 1)}} = ${F(M.tv / last.nop, 1)}`],
      ]);
    }
    upd();
  }

  function vizRoic(root) {
    const f = frame(root, 'What does growth cost?', 'After-tax operating profit is 100. The faster it is to grow, the more has to be invested, and the worse the return on new capital, the more expensive growth is.');
    const g = slider(f.ctr, { label: 'Growth', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Return on new capital (ROIC)', min: 0.05, max: 0.3, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const q = g.value / r.value, fc = 100 * (1 - q), G = linspace(0, 0.1, 40);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 0.1], label: 'Growth', format: p0 }, y: { domain: [-100, 110], label: 'Free cash flow', format: n0, ticks: [-100, -50, 0, 50, 100] }, legend: [{ label: `ROIC ${p0(r.value)}`, color: C1 }, { label: 'ROIC 20%', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: G.map(x => [x, 100 * (1 - x / 0.2)]), color: MUTED, width: 2 }, { type: 'line', data: G.map(x => [x, 100 * (1 - x / r.value)]).filter(z => z[1] >= -101), color: C1, width: 3 }, { type: 'points', data: [[g.value, Math.max(-100, fc)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Reinvested: <b>${p0(q)}</b></span><span>Free cash flow: <b>${fc < 0 ? '−' : ''}${n1(Math.abs(fc))}</b></span><span>${q > 1 ? 'It can only grow with outside capital' : 'It finances its growth itself'}</span>`;
      explain(f.calc, [
        ['Reinvestment needed:', T`\frac{g}{ROIC} = \frac{${P(g.value, 1)}}{${P(r.value, 0)}} = ${P(q, 1)}`],
        ['Free cash flow:', T`100\cdot(1 - ${F(q, 3)}) = ${F(fc, 1)}`],
        ['If in a model growth is high, while net investment is zero, that means an infinite return. Spare capacity can justify it for a year or two, never forever.', null],
      ]);
    }
    upd();
  }

  function vizSim(root) {
    const f = frame(root, 'A thousand futures instead of one', 'We put uncertainty on the first-year growth, on the margin and on the long-term growth in the previous model. The price is 25.');
    const s = slider(f.ctr, { label: 'Uncertainty of the margin', min: 0, max: 0.04, step: 0.005, value: 0.015, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Uncertainty of long-term growth', min: 0, max: 0.01, step: 0.001, value: 0.005, format: p1 }, upd);
    let seed = 4; button(f, 'New thousand', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), X = Array.from({ length: 1000 }, () => model(0.08 + 0.02 * normal(R), Math.max(0.02, 0.14 + s.value * normal(R)), 0.5, 0.09, Math.min(0.05, 0.025 + l.value * normal(R))).v), Y = [...X].sort((a, b) => a - b), pr = X.filter(x => x > 25).length / 1000, lo = Y[50], hi = Y[949];
      const w = 2.5, B = Array.from({ length: 24 }, (_, i) => X.filter(x => x >= i * w && x < (i + 1) * w).length / 1000), top = Math.max(...B) * 1.12;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 60], label: 'Value of a share', format: n0 }, y: { domain: [0, top], label: 'Frequency', format: KT.tools.ap }, legend: [{ label: 'price 25', color: C4 }], series: [...B.map((b, i) => ({ type: 'segment', from: [(i + 0.5) * w, 0], to: [(i + 0.5) * w, b], color: C1, width: 16 })), { type: 'vline', value: 25, color: C4 }] });
      f.out.innerHTML = `<span>Average: <b>${n1(mean(X))}</b></span><span>Middle 90%: <b>${n1(lo)}</b> to <b>${n1(hi)}</b></span><span>Chance of being worth more than 25: <b>${p0(pr)}</b></span>`;
      explain(f.calc, [
        ['In every run we draw three numbers, and calculate the whole model with them.', null],
        ['After sorting the results, the 50th and the 950th ones give the middle 90%:', T`${F(lo, 1)}\ \text{and}\ ${F(hi, 1)}`],
        ['Out of a thousand cases it was above the price:', T`\frac{${Math.round(pr * 1000)}}{1000} = ${P(pr, 1)}`],
        ['The average is close to the base case, but does not have to equal it, because the value does not follow growth in a straight line. The width of the band is worth more to the client than the second decimal of the target price.', null],
      ]);
    }
    upd();
  }

  function vizVc(root) {
    const f = frame(root, 'What is a company without earnings worth?', 'Expected revenue in the fifth year: 80 million. The investor puts in 8 million now, and asks for a high return because most start-ups fail.');
    const m = slider(f.ctr, { label: 'EV/revenue at exit', min: 0.5, max: 6, step: 0.1, value: 2.5, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Required return', min: 0.2, max: 0.7, step: 0.05, value: 0.45, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Later dilution', min: 0, max: 0.5, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const e = 80 * m.value, v = e / (1 + r.value) ** 5, need = 8 / v, now = need / (1 - d.value), G = linspace(0.2, 0.7, 60), y = x => e / (1 + x) ** 5;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0.2, 0.7], label: 'Required return', format: p0 }, y: { domain: [0, y(0.2) * 1.08], label: 'Value today, million', format: n0 }, legend: [{ label: 'value after the investment', color: C1 }, { label: 'amount invested', color: C4 }], series: [{ type: 'hline', value: 8, color: C4 }, { type: 'line', data: G.map(x => [x, y(x)]), color: C1, width: 3 }, { type: 'points', data: [[r.value, v]], color: C2, r: 7 }] });
      f.out.innerHTML = now < 1 ? `<span>Post-money value: <b>${n1(v)} million</b></span><span>Pre-money: <b>${n1(v - 8)} million</b></span><span>Share asked for: <b>${p1(now)}</b></span>` : `<span>Post-money value: <b>${n1(v)} million</b></span><span>Not even the whole company would be enough for the investor</span>`;
      explain(f.calc, [
        ['Value in the fifth year:', T`80\cdot ${F(m.value, 1)} = ${F(e, 0)}`],
        ['Today:', T`\frac{${F(e, 0)}}{${F(1 + r.value, 2)}^5} = ${F(v, 1)}`],
        ['Share needed at exit, and today if later issues dilute it:', T`\frac{8}{${F(v, 1)}} = ${P(need, 1)},\qquad\frac{${P(need, 1)}}{1 - ${F(d.value, 2)}} = ${P(now, 1)}`],
        ['A required return of 45% does not mean that they earn this much on average. The chance of total loss is also hidden in it.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/forecasting',
    kicker: 'CFA Level I 2027 · Equities · Module 8',
    title: 'Financial Statement Forecasting in Equity Valuation',
    lead: 'The previous formulas worked with a single growth rate. Real companies are not so tidy: margins expand, a new factory is built, debt matures. In this module we build a model in which revenue, costs, assets and financing depend on each other, and at the end of which a value comes out. The most important lesson: the model is not there to be right, but to show what we have to believe.',
    tex: T`g = \htmlClass{c-beta}{\text{reinvestment rate}}\cdot\htmlClass{c-prem}{ROIC}`,
    legend: [['c-beta', 'what growth costs'], ['c-prem', 'what it brings']],
    story: [
      ['fo-build', '<rect x="8" y="22" width="28" height="20" fill="none" stroke="currentColor" stroke-width="3"/><rect x="46" y="22" width="28" height="20" fill="none" stroke="currentColor" stroke-width="3"/><rect x="84" y="22" width="28" height="20" fill="var(--hero-accent)"/><path d="M36 32 H46 M74 32 H84" stroke="currentColor" stroke-width="3"/>', 'The structure', 'Revenue, costs, assets, financing'],
      ['fo-value', '<path d="M12 54 V44 H30 V36 H48 V28 H66" fill="none" stroke="currentColor" stroke-width="3"/><rect x="74" y="10" width="34" height="44" fill="var(--hero-accent)"/>', 'Value', 'From the table to the share'],
      ['fo-unc', '<path d="M10 32 H40 M40 32 L108 8 M40 32 L108 32 M40 32 L108 56" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="108" cy="32" r="6" fill="var(--hero-accent)"/>', 'Uncertainty', 'One number or a range?'],
      ['fo-life', '<path d="M8 54 C24 52 34 40 46 26 C56 14 76 12 90 20 C100 26 106 38 112 50" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="22" cy="48" r="6" fill="var(--hero-accent)"/>', 'Life cycle', 'Start-up, mature, declining'],
    ],
    secs: [
      ['fo-theory', 'Theory', 'Theory: a model is a series of explicit beliefs', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Financial model</b><p>Linked income statement, balance sheet and cash flow, which gives future numbers from assumptions.</p></div>
<div><b>Driver</b><p>One of the few variables on which the value depends.</p></div>
<div><b>NOPAT</b><p>Operating profit after tax.</p></div>
<div><b>Invested capital</b><p>Money tied up in the operation.</p></div>
<div><b>ROIC</b><p>NOPAT divided by invested capital.</p></div>
<div><b>Plug</b><p>The item that makes the balance sheet balance.</p></div>
<div><b>Scenario</b><p>A coherent story in which several variables move together.</p></div>
<div><b>Post-money value</b><p>Value of the company including the new investment.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1978 two Harvard Business School friends watched a professor who, whenever he found a mistake on the blackboard, had to rub out and recalculate a whole row of numbers. One of them, <b>Dan Bricklin</b>, imagined a blackboard that recalculates itself. From this came <b>VisiCalc</b>, the first spreadsheet program for a personal computer. A few years later every analyst had a model, and the target price with two decimals was born: the precision grew, the accuracy did not. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the value is decided by a few drivers</h3>
<p>A model of three hundred rows is not three hundred times better than one row. Usually three to five drivers decide the value: volume, price, margin, need for capital, and how long the advantage lasts. The rest is only there so that the balance sheet balances.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Fixed costs are fixed only within a band.</b> With large growth a new plant is needed.</p>
<p><b>2. Competition pushes ROIC down towards the cost of capital over time.</b> An eternal return of 30% with growth is unrealistic.</p>
<p><b>3. In the terminal year investment is consistent with g.</b> If investment only equals depreciation, real growth is hardly possible.</p>
<p><b>4. The drivers are not independent.</b> A price increase usually costs volume.</p>
</div>`],
      ['fo-build', 'The structure', 'Building the model in four steps', T`
<h3>1. Revenue</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Volume and price</span>$$1 + g = (1 + g_{vol})(1 + g_{price})$$</div><div class="fcard"><span class="flabel">EBIT margin</span>$$\frac{EBIT}{S} = (1 - v) - \frac{FC}{S}$$</div></div>
<p><b>Top-down:</b> economy → market → market share. <b>Bottom-up:</b> units × price, shops, customers. The two have to be compared. The four approaches of forecasting: continuing a past trend, return to a long-term average, guidance of the management, own analysis. For each it has to be explained why it suits the company.</p>
<h3>2. Costs</h3>
<p>$FC$ is fixed, $v$ is the variable part of revenue $S$. This is why the margin grows with size.</p>
<h3>3. Assets</h3>
<p>Working capital in days: receivables = revenue × days/365. Investment: maintenance (approximately the depreciation) and growth investment.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Price of growth</span>$$g = q\cdot ROIC$$</div><div class="fcard"><span class="flabel">Free cash flow</span>$$FCFF = NOPAT\Big(1 - \frac{g}{ROIC}\Big)$$</div></div>
<p>$q$ is the reinvested part of NOPAT, and ROIC refers to <b>new</b> capital.</p>
<viz roic>
<h3>4. Financing</h3>
<div class="fcard"><span class="flabel">Outside money needed</span>$$\footnotesize\Delta A - \Delta L - (NI - Div)$$</div>
<p>$\Delta A$ is the growth of operating assets, $\Delta L$ that of liabilities without interest, $NI$ net income, $Div$ the dividend. The plug (cash or credit line) closes the balance sheet.</p>
<deal loop>
<p><b>Circularity:</b> the loan depends on the interest, the interest on the loan. If interest is calculated on the opening balance instead of the average, the circle is broken.</p>`],
      ['fo-value', 'Value', 'From the table to the value of a share', T`
<ol class="steps">
<li><b>Free cash flow of each year</b><p>NOPAT minus net investment.</p></li>
<li><b>Terminal value</b><p>With a growth formula, or with a multiple. We check the one with the other.</p></li>
<li><b>Discounting</b><p>With the WACC.</p></li>
<li><b>Net debt is deducted, then we divide by the number of shares</b><p>Counting options and convertibles as well.</p></li>
</ol>
<viz tree>`],
      ['fo-unc', 'Uncertainty', 'How sure are we?', T`
<table class="t"><tr><th>Method</th><th>What moves?</th><th>What does it show?</th></tr>
<tr><td><b>Sensitivity</b></td><td>one variable, or two in a table</td><td>which assumption matters</td></tr>
<tr><td><b>Scenario</b></td><td>several together, with a story</td><td>what the world would look like</td></tr>
<tr><td><b>Simulation</b></td><td>all, from distributions</td><td>chances and ranges</td></tr></table>
<viz sim>
<h3>Biases of the modeller</h3>
<table class="t"><tr><th>Bias</th><th>How does it look?</th><th>Remedy</th></tr>
<tr><td>Overconfidence</td><td>too narrow a range</td><td>looking back at past forecasts</td></tr>
<tr><td>Illusion of control</td><td>too many rows</td><td>a model of five drivers beside it</td></tr>
<tr><td>Conservatism</td><td>slow updating</td><td>written signs that would change the view</td></tr>
<tr><td>Representativeness</td><td>“it will be the next Amazon”</td><td>base rates</td></tr>
<tr><td>Confirmation</td><td>only the fitting data</td><td>a colleague argues for the opposite</td></tr></table>`],
      ['fo-life', 'Life cycle', 'A different company, a different model', T`
<table class="t"><tr><th>Stage</th><th>Method</th></tr>
<tr><td><b>Start-up</b></td><td>future measure × multiple, discounted with a required return of 30 to 60%, because the chance of failure is in it as well</td></tr>
<tr><td><b>Growing</b></td><td>multi-stage DCF with scenarios</td></tr>
<tr><td><b>Mature</b></td><td>DCF, dividend model, multiples</td></tr>
<tr><td><b>Declining</b></td><td>going concern value and liquidation value, weighted by chance</td></tr></table>
<viz vc>`],
      ['fo-prac', 'In practice', 'How is it done in practice? Model of a gym chain', T`
<ol class="steps">
<li><b>What decides?</b><span class="who">analyst</span><p>Members per gym, monthly fee, new openings, rent. Four drivers.</p></li>
<li><b>Bottom-up</b><p>120 gyms, 15 openings a year; a new one reaches maturity in two years.</p></li>
<li><b>Top-down</b><p>At this pace its market share would be 31% in eight years. In a more mature foreign market the leader has 24%. Openings are therefore slowed down from year five.</p></li>
<li><b>Price of growth</b><p>A gym costs 1.8 million, and brings 0.3 million: ROIC 17%.</p></li>
<li><b>Three stories</b><p>Base; “everybody trains at home”; “health insurers pay for it”. Values of 20, 9 and 28.</p></li>
<li><b>Review</b><span class="who">colleague</span><p>Finds that rents do not grow with inflation in the model. Value: from 20 to 18.</p></li>
<li><b>Log</b><p>Every assumption is written down with a date and a source. Next year this will be the most valuable page.</p></li>
</ol>`],
    ],
    deals: {
      loop: { w: 740, h: 320, aria: 'How the three statements depend on each other', nodes: { I: { x: 120, y: 60, label: 'Income statement', sub: 'net income 70', kind: 'me', w: 180 }, C: { x: 600, y: 60, label: 'Cash flow', sub: 'investment, dividend', kind: 'mkt', w: 180 }, B: { x: 600, y: 240, label: 'Balance sheet', sub: 'assets +120', kind: 'bank', w: 180 }, L: { x: 120, y: 240, label: 'Loan (plug)', sub: 'new loan 30', kind: 'bank', w: 180 } }, edges: [{ from: 'I', to: 'C', label: 'profit kept: 50', color: 'c1' }, { from: 'C', to: 'B', label: 'cash', color: 'c1' }, { from: 'B', to: 'L', label: '120 − 40 − 50 = 30 missing', color: 'c4' }, { from: 'L', to: 'I', label: 'interest', color: 'c2', dash: true }], caption: 'The dashed arrow makes the model circular. Suppliers give 40 more, therefore only 30 has to be borrowed.' },
    },
    viz: { tree: vizTree, roic: vizRoic, sim: vizSim, vc: vizVc },
    qa: [
      ['Is it a problem if the terminal value is 87% of the total value?', 'It is not a mistake in itself: a large part of the value of a lasting company really comes from the distant future. But it means that the result is dominated by two numbers, the WACC and long-term growth, which we know the least. So we give a sensitivity table, check the terminal value with a multiple, and extend the forecast until the company really reaches a steady state.', ['not an error in itself', 'sensitivity table', 'multiple as a check']],
      ['Why is a top-down and a bottom-up revenue forecast needed as well?', 'The bottom-up one uses the details of the company, but easily adds up to an impossible market share. The top-down one keeps the size of the market in view, but does not see the company’s own events. If the two differ, we have to find which assumption is wrong, and this is often the most valuable part of the analysis.', ['details vs size of the market', 'market share check', 'explain the gap']],
      ['How do the four approaches to forecasting differ?', 'Continuing the past suits stable companies, and fails at turning points. Return to a long-term average suits cyclical industries and extreme margins. Management guidance contains inside knowledge, but also interests. Own analysis is needed where the future will differ from the past, for example with a new product. The choice has to be justified for every line.', ['trend, mean reversion', 'guidance and its bias', 'own analysis']],
      ['What is the difference between sensitivity and scenario analysis?', 'In sensitivity analysis one assumption changes while the others stay, so it shows what matters most, but may describe an impossible world. In a scenario several assumptions move together according to a coherent story, for example recession: less volume, lower price and more expensive credit. For decisions the scenario is more useful, for finding key drivers sensitivity is.', ['one variable', 'coherent story', 'key drivers vs decision']],
      ['Why does a venture capitalist use a discount rate of 45%?', 'Because the forecast usually describes success, and not the expected value. A high rate stands for the chance of failure, for illiquidity and for the work of the investor. A cleaner solution would be to weight success and failure by probability, and discount with a normal rate, but the two would lead to a similar price.', ['success case only', 'failure, illiquidity', 'probability weighting']],
    ],
    probs: [
      ['Revenue in three ways', 'a) Volume +3%, price +4%. b) Market 500, grows by 5%, market share goes from 20% to 21%. c) 200 shops with revenue of 5, growing by 3%; 15 new shops open on average in the middle of the year.', [
        ['Volume and price', T`$$1.03\cdot 1.04 - 1 = 7.12\%$$`],
        ['Top-down', T`$$500\cdot 1.05\cdot 0.21 = 110.25$$ From 100: +10.25%`],
        ['Bottom-up', T`$$200\cdot 5\cdot 1.03 + 15\cdot 5\cdot 0.5 = 1067.5$$`]]],
      ['Operating leverage', 'Fixed cost 200, variable cost 40% of revenue. EBIT margin at a revenue of 900, 1,000 and 1,100?', [
        ['EBIT', T`$$340,\quad 400,\quad 460$$`],
        ['Margin', T`$$37.8\%,\quad 40.0\%,\quad 41.8\%$$`],
        ['Lesson', '10% more revenue: 15% more EBIT.']]],
      ['Outside money needed', 'Operating assets grow by 120, suppliers by 40, net income 70, dividend 20.', [
        ['Calculation', T`$$120 - 40 - (70 - 20) = 30$$`],
        ['If no dividend was paid', T`$$10$$`]]],
      ['Full valuation', 'Free cash flow 57.2, 79.2, 102.1 in the first three years, 113.3 in the fourth; from then on 2.5% growth. WACC 9%, debt 300, 50 shares.', [
        ['Present values', T`$$52.5 + 66.7 + 78.8 = 198.0$$`],
        ['Terminal value', T`$$\frac{113.3}{0.065} = 1743,\qquad\frac{1743}{1.09^3} = 1346$$`],
        ['A share', T`$$\frac{1544 - 300}{50} = 24.88$$ (With unrounded cash flows: 24.87)`]]],
      ['Start-up', 'Revenue of 80 million in the fifth year, multiple 2.5, required return 45%, investment 8 million. What share is needed? There is a 15% chance that its value today is only 6 million. What is the probability-weighted value?', [
        ['Value today', T`$$\frac{200}{1.45^5} = 31.2$$`],
        ['Share', T`$$\frac{8}{31.2} = 25.6\%,\qquad\text{pre-money: }23.2$$`],
        ['Weighted', T`$$0.85\cdot 31.2 + 0.15\cdot 6 = 27.4$$`]]],
      ['Scenarios', 'Values: 28 (25%), 20 (50%), 9 (25%). The price is 20.', [
        ['Expected value', T`$$7 + 10 + 2.25 = 19.25$$`],
        ['Lesson', 'The base case says “fair”, but the expected value is lower than the price: the bad case is farther away than the good one.']]],
    ],
    mcq: [
      ['Volume +5%, price −2%. Revenue:', ['+2.9%', '+3.0%', '+7.0%'], 0, '1.05 · 0.98.'],
      ['ROIC 10%, growth 4%. Reinvestment:', ['4%', '25%', '40%'], 2, '4/10.'],
      ['Circularity is removed by interest calculated on:', ['the opening loan', 'the average loan', 'the closing loan'], 0, 'It does not depend on the closing one.'],
      ['High growth with zero net investment means:', ['infinite return on new capital', 'zero return', 'high WACC'], 0, 'Growth has a price.'],
      ['Several assumptions change together with a story:', ['sensitivity', 'scenario', 'ratio analysis'], 1, 'A scenario moves a whole set of assumptions in a consistent way, for example a recession in which volume, price and margin all fall. A sensitivity analysis changes one input at a time.'],
      ['Receivable days 45, revenue 730. Receivables:', ['60', '90', '120'], 1, '730 · 45/365.'],
      ['ROIC on new capital 12%, growth 3%. Reinvestment rate:', ['25%', '36%', '9%'], 0, '3/12.'],
      ['Too many rows and a feeling of certainty:', ['conservatism', 'illusion of control', 'representativeness'], 1, 'Detail feels like knowledge, but many rows do not make a forecast more accurate. Believing they do is the illusion of control.'],
      ['Which approach suits the forecast of an extremely high margin best?', ['return to the long-term average', 'continuing the trend', 'constant forever'], 0, 'Competition pushes it down.'],
      ['Invested 5 million, post-money value 20 million. The investor’s share:', ['20%', '25%', '33%'], 1, '5/20.'],
      ['Bottom-up forecasting starts from:', ['GDP', 'units, shops, customers', 'market share'], 1, 'Bottom-up starts from the smallest drivers of the company itself and adds them up. Starting from GDP or the size of the market is top-down.'],
      ['Fixed costs are high, and revenue grows. The EBIT margin:', ['decreases', 'grows', 'does not change'], 1, 'Operating leverage.'],
    ],
    sum: {
      formulas: [['volume and price', T`$(1 + g_{vol})(1 + g_{price}) - 1$`, ''], ['EBIT margin', T`$(1 - v) - FC/S$`, 'within the band of fixed costs'], ['price of growth', T`$q = g/ROIC$`, 'ROIC on new capital'], ['outside money', T`$\Delta A - \Delta L - (NI - Div)$`, 'balance sheet identity'], ['share of a start-up investor', T`$\dfrac{I}{V_n/(1 + r)^n}$`, 'without later dilution']],
      mistakes: [['Adding volume and price growth.', 'They are multiplied.'], ['Growth without investment.', 'Reinvestment = g/ROIC.'], ['Single target price.', 'Range, with scenarios.'], ['Pre-money and post-money mixed up.', 'Post = pre + investment.']],
      terms: [['top-down / bottom-up', 'from the market / from the units'], ['operating leverage', 'fixed costs amplify profit'], ['reinvestment rate', 'part of NOPAT invested again'], ['plug', 'balancing item'], ['scenario analysis', 'several assumptions with one story'], ['confirmation bias', 'seeing only fitting data']],
      goals: [['Role of a model', '<a href="#fo-theory">Theory</a>'], ['Building a forecast', '<a href="#fo-build">Part 1</a>, T2–T3, P1–P3'], ['Deriving the value', '<a href="#fo-value">Part 2</a>, <a href="#fo-life">Part 4</a>, T1, T5, P4–P5'], ['Uncertainty and biases', '<a href="#fo-unc">Part 3</a>, T4, P6']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. Related 2026 chapters: <a href="#/cfa1eq/forecast">Company Analysis: Forecasting</a>, <a href="#/cfa1fsa/modeling">Introduction to Financial Statement Modeling</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { g: ['Growth rate', ''], gv: ['Growth of volume', ''], gp: ['Growth of price', ''], ebit: ['Operating profit', ''], S: ['Revenue', ''], v: ['Variable cost ratio', 'Variable cost divided by revenue.'], FC: ['Fixed cost', ''], q: ['Reinvestment rate', 'Net investment divided by NOPAT.'], roic: ['Return on new invested capital', ''], ff: ['Free cash flow to the firm', ''], nop: ['Operating profit after tax', ''], dA: ['Growth of operating assets', ''], dL: ['Growth of interest-free liabilities', 'For example suppliers.'], NI: ['Net income', ''], Div: ['Dividend paid', ''], I: ['Amount invested', ''], Vn: ['Value at exit', ''], r: ['Required return', ''] },
    symbols: [['g_{vol}', 'gv'], ['g_{price}', 'gp'], [/(?<![A-Za-z\\])EBIT/, 'ebit'], [/(?<![A-Za-z\\])FC(?!F)/, 'FC'], [/(?<![A-Za-z\\])ROIC/, 'roic'], [/(?<![A-Za-z\\])FCFF/, 'ff'], [/(?<![A-Za-z\\])NOPAT/, 'nop'], [/\\Delta A/, 'dA'], [/\\Delta L/, 'dL'], [/(?<![A-Za-z\\])NI/, 'NI'], [/(?<![A-Za-z\\])Div/, 'Div'], ['V_n', 'Vn']],
    terms: [['working capital', 'Receivables and inventory minus payables.'], ['terminal value', 'Value of everything after the forecast period.'], ['WACC', 'Weighted average cost of capital.'], ['market share', 'Part of the whole market sold by the company.'], ['base rate', 'How often something happens in similar cases.'], ['guidance', 'The company’s own published forecast.'], ['dilution', 'Our share of the company falls because of new shares.']],
  });
})();
