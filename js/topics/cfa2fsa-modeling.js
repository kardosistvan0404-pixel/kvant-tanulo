/* CFA Level II · Financial Statement Analysis · Financial Statement Modeling
   (moved out of the 2026 Level II curriculum; kept as a supplementary chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, caseLab, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace } = KT.tools;

  function vizRev(root) {
    const f = frame(root, 'Three roads to next year’s revenue', 'Revenue this year is 400 million, on a market of 5,000 million (8% market share).');
    const g = slider(f.ctr, { label: 'Nominal GDP growth', min: -0.04, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const k = slider(f.ctr, { label: 'Company growth / GDP growth', min: 0, max: 3, step: 0.1, value: 1.5, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Growth of the market', min: -0.05, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Market share next year', min: 0.05, max: 0.12, step: 0.0025, value: 0.0825, format: p2 }, upd);
    const v = slider(f.ctr, { label: 'Volume growth', min: -0.1, max: 0.15, step: 0.005, value: 0.03, format: p1 }, upd);
    const p = slider(f.ctr, { label: 'Price increase', min: -0.05, max: 0.1, step: 0.005, value: 0.025, format: p1 }, upd);
    function upd() {
      const A = 400 * (1 + g.value * k.value), B = 5000 * (1 + m.value) * s.value, C = 400 * (1 + v.value) * (1 + p.value), z = x => (x - 200) / 500 * 100, avg = (A + B + C) / 3;
      f.plot.innerHTML = bars([{ label: 'Top-down: relative to GDP', w: z(A), color: C1, text: n0(A) }, { label: 'Top-down: market × share', w: z(B), color: C4, text: n0(B) }, { label: 'Bottom-up: volume × price', w: z(C), color: C3, text: n0(C) }]);
      f.out.innerHTML = `<span>Difference of the largest and smallest: <b>${p1((Math.max(A, B, C) - Math.min(A, B, C)) / avg)}</b></span><span>Average: <b>${n0(avg)}</b></span>`;
      explain(f.calc, [
        ['Relative to GDP: how many times faster does the company usually grow than the economy?', T`400\cdot(1 + ${F(k.value, 1)}\cdot ${PP(g.value, 1)}) = ${F(A, 0)}`],
        ['Market and share:', T`5000\cdot ${F(1 + m.value, 3)}\cdot ${P(s.value, 2)} = ${F(B, 0)}`],
        ['From below: how many and for how much?', T`400\cdot ${F(1 + v.value, 3)}\cdot ${F(1 + p.value, 3)} = ${F(C, 0)}`],
        ['If the three differ greatly, that is the most useful result: one of our assumptions is wrong. A forecast that joins several of these is called hybrid.', null],
      ]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'What happens to the margin when we grow?', 'Revenue 400. Part of costs moves with revenue, the other part does not.');
    const c = slider(f.ctr, { label: 'Variable cost, % of revenue', min: 0.3, max: 0.9, step: 0.01, value: 0.6, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Fixed cost, million', min: 0, max: 200, step: 5, value: 110, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth of revenue', min: -0.3, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const op = r => r * (1 - c.value) - x.value, m = r => op(r) / r, R = 400 * (1 + g.value), G = linspace(280, 600, 50), all = G.map(m), lo = Math.min(0, ...all) - 0.01, hi = Math.max(...all) + 0.01, o0 = op(400), o1 = op(R);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [280, 600], label: 'Revenue', format: n0 }, y: { domain: [lo, hi], label: 'Operating margin', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: G.map(r => [r, m(r)]), color: C1, width: 3 }, { type: 'points', data: [[400, m(400)]], color: C4, r: 6 }, { type: 'points', data: [[R, m(R)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Operating profit: <b>${n0(o0)} → ${n0(o1)}</b>${o0 > 0 ? ` (${p0(o1 / o0 - 1)})` : ''}</span><span>Margin: <b>${p1(m(400))} → ${p1(m(R))}</b></span><span>${o0 > 0 && g.value ? `1% of revenue moves profit by <b>${n1((o1 / o0 - 1) / g.value)}%</b>` : ''}</span>`;
      explain(f.calc, [
        ['Now:', T`400\cdot(1 - ${P(c.value, 0)}) - ${x.value} = ${F(o0, 0)}`],
        ['With the new revenue:', T`${F(R, 0)}\cdot(1 - ${P(c.value, 0)}) - ${x.value} = ${F(o1, 0)}`],
        ['If fixed costs are high, the margin grows with revenue: this is a sign of economies of scale. It is worth checking on competitors: do the larger ones have higher margins?', null],
        ['Cost of goods sold is usually forecast as a percentage of revenue, administration rather as a fixed amount growing slowly, selling costs with revenue again.', null],
      ]);
    }
    upd();
  }

  function vizInf(root) {
    const f = frame(root, 'Coffee beans have become dearer', 'A coffee chain sells 100 million cups at 4.00. Beans and milk 1.60 a cup, other costs 150 million. How much of the increase should be passed on?');
    const i = slider(f.ctr, { label: 'Rise in input costs per cup', min: -0.6, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Part passed on in the price', min: 0, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Price elasticity of demand', min: -3, max: 0, step: 0.1, value: -1.2, format: n1 }, upd);
    function upd() {
      const calc = t => { const pr = 4 + t * i.value, q = 100 * (1 + e.value * (pr / 4 - 1)), rev = pr * q, gp = q * (pr - 1.6 - i.value); return { pr, q, rev, gp, op: gp - 150 }; }, z = calc(s.value), X = linspace(0, 1.5, 40), Y = X.map(t => [t, calc(t).op]), all = Y.map(y => y[1]).concat(90), pad = Math.max(5, (Math.max(...all) - Math.min(...all)) * 0.1);
      draw(f.plot, { height: 230, autoFit: false, x: { domain: [0, 1.5], label: 'Part of the cost increase passed on', format: p0 }, y: { domain: [Math.min(...all) - pad, Math.max(...all) + pad], label: 'Operating profit, million', format: n0 }, legend: [{ label: 'new profit', color: C1 }, { label: 'before: 90', color: MUTED }], series: [{ type: 'hline', value: 90, color: MUTED }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[s.value, z.op]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Price: <b>${n2(z.pr)}</b></span><span>Cups: <b>${n1(z.q)} million</b></span><span>Gross margin: <b>${p1(z.gp / z.rev)}</b> (it was 60.0%)</span><span>Operating profit: <b>${n0(z.op)}</b> (it was 90)</span>`;
      explain(f.calc, [
        ['New price:', T`4.00 + ${P(s.value, 0)}\cdot ${FP(i.value, 2)} = ${F(z.pr, 2)}`],
        ['New quantity:', T`100\cdot(1 + ${FP(e.value, 1)}\cdot ${PP(z.pr / 4 - 1, 1)}) = ${F(z.q, 1)}`],
        ['Operating profit:', T`${F(z.q, 1)}\cdot(${F(z.pr, 2)} - ${F(1.6 + i.value, 2)}) - 150 = ${F(z.op, 0)}`],
        ['Even if the whole increase in money is passed on and nobody leaves, the gross margin falls, since the same gross profit is divided by a higher price.', null],
      ]);
    }
    upd();
  }

  function vizCan(root) {
    const f = frame(root, 'The new product eats the old one', 'A computer maker launches a tablet. Some of the buyers would have bought its laptop.');
    const n = slider(f.ctr, { label: 'Tablets sold, thousand', min: 0, max: 1000, step: 20, value: 500, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Price of a tablet', min: 100, max: 1000, step: 20, value: 400, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Cannibalisation: buys it instead of a laptop', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const a = n.value * p.value / 1000, b = n.value * c.value * 0.9, gr = n.value * p.value * 0.35 / 1000, gl = b * 0.25;
      f.plot.innerHTML = bars([{ label: 'Tablet revenue', off: 45, w: Math.min(55, a / 1000 * 55), color: C3, text: n0(a) }, { label: 'Lost laptop revenue', off: 45 - Math.min(45, b / 1000 * 55), w: Math.min(45, b / 1000 * 55), color: C2, text: n0(-b) }, { label: 'Net change', off: a - b < 0 ? 45 - Math.min(45, (b - a) / 1000 * 55) : 45, w: Math.min(55, Math.abs(a - b) / 1000 * 55), color: C1, text: n0(a - b) }]);
      f.out.innerHTML = `<span>Net change in revenue: <b>${n0(a - b)} million</b></span><span>In gross profit: <b>${n0(gr - gl)} million</b></span>`;
      explain(f.calc, [
        ['Revenue from tablets:', T`${n.value}\,000\cdot ${p.value} = ${F(a, 0)}\ \text{million}`],
        ['Lost sales of laptops (price 900):', T`${n.value}\,000\cdot ${P(c.value, 0)}\cdot 900 = ${F(b, 0)}\ \text{million}`],
        ['Gross profit (tablet margin 35%, laptop 25%):', T`35\%\cdot ${F(a, 0)} - 25\%\cdot ${F(b, 0)} = ${F(gr - gl, 0)}\ \text{million}`],
        ['Whoever fears cannibalisation is usually eaten by others. In the forecast, however, it must be included.', null],
      ]);
    }
    upd();
  }

  function vizPF(root) {
    const f = frame(root, 'A five-year model on one page', 'Revenue 400, invested capital 250 now. Which number moves the value the most?');
    const g = slider(f.ctr, { label: 'Yearly growth of revenue', min: -0.05, max: 0.2, step: 0.005, value: 0.07, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Operating margin', min: 0.02, max: 0.3, step: 0.005, value: 0.12, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Effective tax rate', min: 0.1, max: 0.35, step: 0.01, value: 0.25, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Capital needed per unit of extra revenue', min: 0, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Growth after year 5', min: 0, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    function upd() {
      let r = 400, ic = 250, pv = 0; const R = [], w = 0.09;
      for (let y = 1; y <= 5; y++) { const r1 = r * (1 + g.value), inv = (r1 - r) * k.value, np = r1 * m.value * (1 - t.value), fc = np - inv, ro = np / ic; pv += fc / (1 + w) ** y; R.push([y, n0(r1), n1(np), n1(inv), n1(fc), p1(ro)]); r = r1; ic += inv; }
      const np6 = r * (1 + h.value) * m.value * (1 - t.value), f6 = np6 - r * h.value * k.value, tv = f6 / (w - h.value), ptv = tv / (1 + w) ** 5;
      f.plot.innerHTML = table(['Year', 'Revenue', 'NOPLAT', 'Net investment', 'Free cash flow', 'ROIC'], R);
      f.out.innerHTML = `<span>Value of operations: <b>${n0(pv + ptv)}</b></span><span>of this terminal value: <b>${p0(ptv / (pv + ptv))}</b></span><span>${np6 / ic > w ? 'ROIC above the cost of capital (9%): growth creates value' : 'ROIC below 9%: growth destroys value'}</span>`;
      explain(f.calc, [
        ['Operating profit after tax, first year:', T`NOPLAT = 400\cdot ${F(1 + g.value, 3)}\cdot ${P(m.value, 1)}\cdot(1 - ${P(t.value, 0)}) = ${F(400 * (1 + g.value) * m.value * (1 - t.value), 1)}`],
        ['Return on invested capital:', T`ROIC = \frac{NOPLAT}{\text{invested capital}} = \frac{${F(400 * (1 + g.value) * m.value * (1 - t.value), 1)}}{250} = ${P(400 * (1 + g.value) * m.value * (1 - t.value) / 250, 1)}`],
        ['Terminal value at the end of year 5 (cost of capital 9%):', T`TV = \frac{${F(f6, 1)}}{9\% - ${P(h.value, 2)}} = ${F(tv, 0)}`],
        ['Value today:', T`${F(pv, 0)} + \frac{${F(tv, 0)}}{1.09^5} = ${F(pv + ptv, 0)}`],
        ['A half-point change of the last slider often counts more than all the work on the first five years.', null],
      ]);
    }
    upd();
  }

  const O = ['Overconfidence', 'Illusion of control', 'Conservatism', 'Representativeness', 'Confirmation'];
  const vizBias = root => caseLab(root, 'Which bias speaks from the analyst?', '', [
    ['“My model has 340 rows, it can’t be far off.”', 1, '', 'More detail gives a sense of security, not accuracy.'],
    ['“Profit will be between 101 and 103 million.” In the past the error was 15%.', 0, '', 'Too narrow interval. Remedy: compare earlier forecasts with facts.'],
    ['After a profit warning the forecast is reduced by 2%, though orders have fallen by 20%.', 2, '', 'Also called anchoring: sticking to the earlier figure.'],
    ['“This is the new Netflix!” They do not look at how many similar companies failed.', 3, '', 'Neglect of the base rate. Remedy: outside view.'],
    ['Reads only the reports of analysts who also recommend buying.', 4, '', 'Remedy: look for the opposite opinion.'],
    ['Builds in the opinion of eight “experts”, though none of them knows more than the analyst.', 1, '', 'Collecting opinions also gives a false sense of security.'],
  ], O);

  KT.chapter({
    id: 'cfa2fsa/modeling', level: 'II',
    kicker: 'CFA Level II · Financial Statement Analysis · Supplementary',
    title: 'Financial Statement Modeling',
    lead: 'Past reports are free for everyone. Money can only be made with the next ones, which have not been written yet. This chapter builds a forecast line by line: how much they will sell, what it will cost, how much capital it needs, and at which points analysts most often deceive themselves.',
    tex: T`ROIC = \frac{\htmlClass{c-beta}{NOPLAT}}{\htmlClass{c-prem}{\text{invested capital}}}`,
    legend: [['c-beta', 'operating profit after tax'], ['c-prem', 'operating assets minus operating liabilities']],
    story: [
      ['mo-rev', '<path d="M14 50 L40 38 L62 42 L84 22" fill="none" stroke="currentColor" stroke-width="4"/><path d="M84 22 L106 10 M84 22 L106 24" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="4 4"/>', 'Revenue', 'From above and below'],
      ['mo-cost', '<rect x="24" y="14" width="72" height="14" fill="currentColor"/><rect x="24" y="34" width="46" height="14" fill="var(--hero-accent)"/>', 'Costs and financing', 'Fixed, variable, interest, tax'],
      ['mo-comp', '<circle cx="60" cy="32" r="9" fill="var(--hero-accent)"/><path d="M60 8 V18 M60 46 V56 M24 32 H46 M74 32 H96" stroke="currentColor" stroke-width="4"/>', 'Competition, inflation', 'Who can raise prices?'],
      ['mo-model', '<path d="M22 12 H98 V54 H22 Z M22 26 H98 M22 40 H98 M48 12 V54 M74 12 V54" fill="none" stroke="currentColor" stroke-width="3"/>', 'The model', 'Five years and beyond'],
    ],
    secs: [
      ['mo-theory', 'Theory', 'Theory: a forecast is a chain of assumptions', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Pro forma statement</b><p>Income statement, balance sheet and cash flow of a future period.</p></div>
<div><b>Top-down</b><p>From the economy to the industry, then to the company.</p></div>
<div><b>Bottom-up</b><p>From products, shops and customers upwards.</p></div>
<div><b>Economies of scale</b><p>With larger volume the average cost falls.</p></div>
<div><b>NOPLAT</b><p>Net operating profit less adjusted taxes, as if there were no debt.</p></div>
<div><b>ROIC</b><p>Return on invested capital, for owners and lenders together.</p></div>
<div><b>Cannibalisation</b><p>A new product takes customers from the company’s own old one.</p></div>
<div><b>Terminal value</b><p>Value of everything beyond the forecast horizon.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1979 <b>Dan Bricklin</b> and <b>Bob Frankston</b> released VisiCalc, the first spreadsheet for personal computers. Until then a change in one assumption meant that a page had to be recalculated by hand; from then on it took a second. Since that time models have grown from one page to a hundred. Forecasts have not become a hundred times better. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: few important numbers, well thought through</h3>
<p>A company’s value usually depends on three or four quantities: growth, margin, capital requirement, and how long the advantage lasts. The model helps us see their connection. Its accuracy depends not on the number of rows, but on whether these few assumptions make sense together.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Past ratios continue.</b> The easiest starting point, and the most frequent error at turning points.</p>
<p><b>2. Costs can be divided into fixed and variable.</b> In the long run everything is variable.</p>
<p><b>3. Working capital grows with revenue.</b> True if the way of doing business does not change.</p>
<p><b>4. After the horizon there is a normal state.</b> Therefore the last year should not be the top or bottom of a cycle.</p>
</div>`],
      ['mo-rev', 'Revenue', 'Forecasting revenue', T`
<viz rev>
<table class="t"><tr><th>Approach</th><th>Variants</th></tr>
<tr><td><b>Top-down</b></td><td>growth relative to GDP; market growth and market share</td></tr>
<tr><td><b>Bottom-up</b></td><td>time series; return on capital (for banks: loans × interest rate); capacity (shops: number × sales of a shop)</td></tr>
<tr><td><b>Hybrid</b></td><td>combination of the two; reveals contradictions. For example: everyone forecasts a growing market share.</td></tr></table>`],
      ['mo-cost', 'Costs and financing', 'Costs, interest, tax, balance sheet', T`
<viz cost>
<table class="t"><tr><th>Item</th><th>How to forecast it?</th></tr>
<tr><td><b>Cost of goods sold</b></td><td>% of revenue, corrected for input prices; compared with the gross margin of competitors; by product group</td></tr>
<tr><td><b>Selling costs</b></td><td>with revenue</td></tr>
<tr><td><b>Administration, research</b></td><td>mostly fixed or by decision of management; grow gradually</td></tr>
<tr><td><b>Interest</b></td><td>average gross debt × rate; net interest: minus income on cash</td></tr>
<tr><td><b>Tax</b></td><td>effective rate without one-off items; if it is lastingly below the statutory one, find out why</td></tr>
<tr><td><b>Receivables</b></td><td>days outstanding × revenue / 365</td></tr>
<tr><td><b>Inventory</b></td><td>cost of goods sold / turnover</td></tr>
<tr><td><b>Fixed assets</b></td><td>+ investments − depreciation. Maintenance: depreciation increased by inflation; expansion: with revenue</td></tr>
<tr><td><b>Retained earnings</b></td><td>+ net income − dividends</td></tr></table>
<p><b>Three tax rates:</b> statutory (by law), effective (tax expense / pre-tax profit), cash (tax paid / pre-tax profit). The difference between the last two is the change in deferred tax.</p>`],
      ['mo-comp', 'Competition, inflation', 'Competition, inflation, new technology', T`
<table class="t"><tr><th>Five forces (Porter)</th><th>If it is strong</th></tr>
<tr><td>threat of substitutes</td><td>low pricing power (high if switching is expensive)</td></tr>
<tr><td>rivalry</td><td>low pricing power; stronger if there are many companies, growth is slow, leaving is expensive</td></tr>
<tr><td>bargaining power of suppliers</td><td>they take part of the profit</td></tr>
<tr><td>bargaining power of customers</td><td>low prices, especially with a few large customers</td></tr>
<tr><td>threat of new entrants</td><td>high returns do not last</td></tr></table>
<viz inf>
<p><b>Who is protected against rising input prices?</b> Whoever hedged them, signed a long contract, or produces the raw material itself. The others depend on elasticity, and on whether competitors also raise their prices.</p>
<viz can>`],
      ['mo-model', 'The model', 'The model: horizon, terminal value, biases', T`
<ol class="steps">
<li><b>Revenue</b><p>growth, then amount.</p></li>
<li><b>Cost of goods sold</b><p>with gross margin.</p></li>
<li><b>Selling and administration</b><p>fixed and variable.</p></li>
<li><b>Financing</b><p>debt, interest rate.</p></li>
<li><b>Tax</b><p>effective and cash.</p></li>
<li><b>Balance sheet</b><p>working capital, retained earnings.</p></li>
<li><b>Investments</b><p>maintenance and growth.</p></li>
<li><b>Cash flow</b><p>from the other two; if cash comes out negative, financing has to be changed.</p></li>
</ol>
<viz pf>
<table class="t"><tr><th>Horizon</th><th>What determines it?</th></tr>
<tr><td>holding period</td><td>if we usually hold for four years, four</td></tr>
<tr><td>cycle</td><td>should reach the middle of the cycle, normal profit</td></tr>
<tr><td>special events</td><td>until the effect of the merger is visible</td></tr>
<tr><td>employer</td><td>sometimes simply prescribed</td></tr></table>
<p><b>Terminal value</b> by a multiple (is the historical P/E right for the future growth?) or by a perpetuity (very sensitive to growth). Ask: is there an <b>inflection point</b> ahead, after which the past is no guide, such as a new technology or regulation?</p>
<viz bias>`],
      ['mo-prac', 'In practice', 'How is it done in practice? First forecast of a new analyst', T`
<ol class="steps">
<li><b>Task</b><span class="who">junior analyst</span><p>Model of a brewery for five years. Three days, 280 rows.</p></li>
<li><b>First version</b><p>Revenue grows by 8% a year, margin from 15 to 21%.</p></li>
<li><b>Question</b><span class="who">senior</span><p>“What will the market share be in year five?” The answer: 34%, now 26%.</p></li>
<li><b>And the others?</b><p>The models of the three competitors in the same team also show growing shares. In total 118%.</p></li>
<li><b>Second version</b><p>Volume +1%, price +2.5%, share 27%. Margin 16.5%, because barley and glass have become more expensive.</p></li>
<li><b>Check</b><p>ROIC 13% from the present 12%. Believable.</p></li>
<li><b>Presentation</b><p>Three scenarios on one page: price rises pass through or not, and a hot summer.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { rev: vizRev, cost: vizCost, inf: vizInf, can: vizCan, pf: vizPF, bias: vizBias },
    qa: [
      ['Compare the top-down, bottom-up and hybrid approach to revenue forecasting.', 'Top-down starts from the economy or market: growth relative to GDP, or market growth times market share. Bottom-up starts from the company: product lines, capacity, return on capital, time series. Hybrid joins elements of both, therefore it can reveal contradictory assumptions. For example, volumes and prices from below may imply an unrealistic market share.', ['GDP, market share', 'products, capacity', 'consistency check']],
      ['How can economies of scale be recognised, and what do they mean for the forecast?', 'Average cost falls as volume grows, therefore margins and volume move together: over time at the company, and at one moment between large and small competitors. In the income statement this can be seen in a falling ratio of cost of goods sold or of fixed overheads. In the forecast, the margin should be raised with growth, and reduced with a decline.', ['correlation of size and margin', 'fixed cost', 'both directions']],
      ['How should rising input costs be handled in the forecast?', 'First, exposure: is there a hedge, long-term contract or vertical integration? Then, how much can be passed on, depending on elasticity and the behaviour of competitors. Passing on the full amount leaves gross profit per unit unchanged, but reduces the gross margin as a percentage; volume may fall. The analyst calculates scenarios by product and region.', ['hedging', 'elasticity, competitors', 'margin falls even with full pass-through']],
      ['Which behavioural biases endanger forecasts, and what helps?', 'Overconfidence: too narrow intervals; remedy: evaluating past errors and scenarios. Illusion of control: overcomplicated model; remedy: only variables with explanatory power. Conservatism: too small revisions; remedy: periodic review, simple models. Representativeness: neglect of base rates; remedy: outside view. Confirmation: looking only for supporting evidence; remedy: seeking opposite opinions.', ['five biases', 'track errors, outside view', 'opposite opinions']],
      ['What should be considered in choosing the horizon and terminal value?', 'The horizon depends on the holding period, the cycle, special events and the employer; it should reach normalised earnings. The terminal value may be based on a multiple or on discounted cash flow. The historical multiple is only suitable if future growth and return are similar to the past. The perpetuity is very sensitive to the growth rate, so the effect should be shown by sensitivity analysis.', ['normalised, mid-cycle', 'multiple or perpetuity', 'sensitivity']],
    ],
    probs: [
      ['Market and share', 'Market 8,000, growing 3%. Present share 12%, next year 12.5%. Gross margin 42%, selling cost 10% of revenue, administration 180 (+3%). Operating profit now and next year?', [
        ['Revenue', T`$$960,\qquad 8240\cdot 12.5\% = 1030$$`],
        ['Now', T`$$960\cdot 32\% - 180 = 127.2\ (13.3\%)$$`],
        ['Next year', T`$$1030\cdot 32\% - 185.4 = 144.2\ (14.0\%)$$ Revenue +7.3%, profit +13.4%.`]]],
      ['Interest rates', 'Gross debt 600 → 700, cash 100 → 140, interest expense 39, interest income 3. Rates on gross and net debt?', [
        ['Gross', T`$$\frac{39}{650} = 6.0\%$$`],
        ['Net', T`$$\frac{39 - 3}{650 - 120} = 6.8\%$$`]]],
      ['Working capital', 'Revenue 730, cost of goods sold 420, DSO 40 days, inventory turnover 6, payables 35 days of cost of goods sold. Receivables, inventory, payables?', [
        ['Receivables', T`$$40\cdot\frac{730}{365} = 80$$`],
        ['Inventory', T`$$420/6 = 70$$`],
        ['Payables', T`$$35\cdot\frac{420}{365} = 40.3$$`]]],
      ['Passing on costs', 'Price 50, input cost 30, volume 10 million, operating expenses 120 million. Input cost +4, price +4, elasticity −0.8. Gross margin, operating profit?', [
        ['Volume', T`$$10\cdot(1 - 0.8\cdot 8\%) = 9.36$$`],
        ['Gross margin', T`$$\frac{20}{50} = 40\%\ \to\ \frac{20}{54} = 37.0\%$$`],
        ['Operating profit', T`$$200 - 120 = 80\ \to\ 187.2 - 120 = 67.2$$`]]],
      ['Cannibalisation', '300,000 pieces of a new telephone at 500. A quarter of the buyers would have bought the old one at 700. Net change in revenue?', [
        ['New', T`$$300\,000\cdot 500 = 150\ \text{million}$$`],
        ['Lost', T`$$75\,000\cdot 700 = 52.5\ \text{million}$$`],
        ['Net', T`$$97.5\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Sofia Lindgren models Alpina, a maker of ski boots. This year: revenue 500 million, 2.5 million pairs at 200; input cost per pair 110; selling cost 12% of revenue; administration 70 million. She expects for next year an input cost of 116, a price increase of 6, elasticity −1.5, administration +4%. The largest competitor, twice the size, has an operating margin 5 points higher. Alpina’s effective tax rate is 14%, the statutory one 25%, because of a tax holiday that ends in two years.</p>',
    mcq: [
      ['This year’s operating profit:', ['95 million', '165 million', '60 million'], 0, '500 − 275 − 60 − 70.'],
      ['Next year’s volume:', ['2.39 million', '2.43 million', '2.50 million'], 0, '2.5·(1 − 1.5·3%).'],
      ['Next year’s gross margin:', ['43.7%', '45.0%', '42.0%'], 0, '90/206.'],
      ['Next year’s operating profit is about:', ['83 million', '95 million', '90 million'], 0, '2.3875·206 = 491.8; 214.9 − 59.0 − 72.8 = 83.1.'],
      ['The higher margin of the competitor suggests:', ['economies of scale', 'price war', 'cannibalisation'], 0, 'Twice the volume spreads fixed costs over more pairs and allows cheaper purchasing. A price war would lower the margin.'],
      ['In a five-year forecast the tax rate should be:', ['14% throughout', '14%, then approaching 25%', '25% from the beginning'], 1, 'The holiday ends.'],
      ['A forecast from expected GDP growth is:', ['top-down', 'bottom-up', 'hybrid'], 0, 'It starts with the whole economy and descends to the industry and the company.'],
      ['ROIC is useful because:', ['it does not depend on the capital structure', 'it contains interest', 'it is based on cash'], 0, 'Return for all investors.'],
      ['Sofia reduces her forecast too little after a mild winter. This is:', ['conservatism bias', 'representativeness bias', 'illusion of control'], 0, 'Holding on to an existing opinion and adjusting insufficiently to new information is conservatism.'],
      ['Capital expenditure for maintenance is best estimated as:', ['revenue growth', 'depreciation increased by inflation', 'zero'], 1, 'Depreciation is based on old purchase prices. Replacing the same assets today costs more by the amount of inflation.'],
      ['For a cyclical company the horizon should:', ['end at the peak', 'include the middle of the cycle', 'be one year'], 1, 'At the peak or trough, profits are exceptional. A terminal value should be built on normal profits.'],
      ['The threat of new entrants is low. This means:', ['returns can stay high longer', 'low pricing power', 'strong suppliers'], 0, 'High barriers protect profits, since additional suppliers would otherwise push prices down.'],
    ],
    sum: {
      formulas: [['revenue', 'market · share, or volume · price', ''], ['receivables', T`$DSO\cdot\dfrac{\text{revenue}}{365}$`, ''], ['inventory', 'cost of goods sold / turnover', ''], ['interest rate on net debt', T`$\dfrac{\text{net interest}}{\text{average net debt}}$`, ''], ['ROIC', T`$\dfrac{NOPLAT}{\text{invested capital}}$`, 'before financing'], ['terminal value', T`$\dfrac{FCF_{n+1}}{r - g}$`, 'sensitive to g']],
      mistakes: [['A longer model is more accurate.', 'Only gives a feeling of control.'], ['Passing on the full cost keeps the margin.', 'In percentage it falls.'], ['Administration is a % of revenue.', 'Mostly fixed.'], ['The last year is the peak: multiple × peak profit.', 'Use normalised profit.']],
      terms: [['pro forma', 'forecast statement'], ['NOPLAT', 'after-tax operating profit'], ['ROIC', 'return on invested capital'], ['base rate', 'frequency in the whole group'], ['inflection point', 'where the past stops being a guide'], ['cannibalisation', 'own product taking sales']],
      goals: [['Revenue approaches', '<a href="#mo-rev">Part 1</a>, T1, P1'], ['Costs, financing, tax, balance sheet', '<a href="#mo-cost">Part 2</a>, T2, P2–P3'], ['Competition, inflation, technology', '<a href="#mo-comp">Part 3</a>, T3, P4–P5'], ['Horizon, terminal value, biases', '<a href="#mo-model">Part 4</a>, T4–T5']],
      note: '<b>Not in the 2026 and 2027 Level II curricula</b>: a similar module moved to Level I (<a href="#/cfa1eq/forecast">Company Analysis: Forecasting</a>). We kept the Level II version because it goes further: return on invested capital, inflation, cannibalisation, biases.',
    },
    defs: { R: ['Return on invested capital', ''], N: ['Net operating profit less adjusted taxes', ''], TV: ['Terminal value', ''], D: ['Days of sales outstanding', ''], F: ['Free cash flow in the first year after the horizon', ''], r: ['Required return', ''], g: ['Long-term growth', ''] },
    symbols: [['ROIC', 'R'], ['NOPLAT', 'N'], ['TV', 'TV'], ['DSO', 'D'], ['FCF_{n+1}', 'F'], ['r', 'r'], ['g', 'g']],
    terms: [['elasticity', 'By what percentage quantity changes when the price rises by 1%.'], ['vertical integration', 'The company owns its suppliers or sellers.'], ['deferred tax', 'Difference between tax expense and tax paid that is settled later.'], ['P/E', 'Price divided by earnings.'], ['perpetuity', 'Payments without end.'], ['gross margin', 'Revenue minus cost of goods sold, divided by revenue.'], ['working capital', 'Receivables + inventory − payables.']],
  });
})();
