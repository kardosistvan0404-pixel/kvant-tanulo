/* CFA Level I 2027 · Equities · Module 10: Company Analysis: Past, Present, and Future
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const neg = (x, f) => (x < 0 ? '−' : '') + f(Math.abs(x));

  function vizChurn(root) {
    const f = frame(root, 'The leaking bucket', 'A subscription service gains 1,000 new customers a month, but some of its old ones leave. A customer pays 10 a month (70% of it is margin), and costs 90 to acquire.');
    const c = slider(f.ctr, { label: 'Leaving in a month (churn)', min: 0.01, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Cost of acquiring a customer', min: 20, max: 300, step: 10, value: 90, format: n0 }, upd);
    function upd() {
      let x = 0; const D = [[0, 0]]; for (let t = 1; t <= 60; t++) { x = x * (1 - c.value) + 1000; D.push([t, x]); }
      const lim = 1000 / c.value, L = 7 / c.value, top = Math.max(D[60][1], Math.min(lim, 40000)) * 1.1;
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 60], label: 'Months', format: n0, ticks: [0, 12, 24, 36, 48, 60] }, y: { domain: [0, top], label: 'Customers', format: n0 }, legend: [{ label: 'customers', color: C1 }, { label: 'ceiling', color: C4 }], series: [...(lim < top ? [{ type: 'hline', value: lim, color: C4 }] : []), { type: 'line', data: D, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>It can never have more than: <b>${n0(lim)}</b> customers</span><span>Lifetime value of a customer: <b>${n0(L)}</b></span><span>Compared with its cost: <b>${n1(L / a.value)} times</b></span>`;
      explain(f.calc, [
        ['Growth stops when as many leave as arrive:', T`\frac{1000}{${F(c.value, 3)}} = ${F(lim, 0)}`],
        ['A customer stays this many months on average, and brings this much margin:', T`\frac{1}{${F(c.value, 3)}} = ${F(1 / c.value, 1)},\qquad ${F(1 / c.value, 1)}\cdot 7 = ${F(L, 0)}`],
        ['Compared with the cost of acquisition; above 3 is usually called healthy:', T`\frac{${F(L, 0)}}{${a.value}} = ${F(L / a.value, 1)}`],
        ['Halving the churn doubles both numbers. Therefore the most important data of a subscription company is not the number of new customers.', null],
      ]);
    }
    upd();
  }

  function vizPrice(root) {
    const f = frame(root, 'How many customers may we lose?', 'We sell 100 units at 20, variable cost is 12 and fixed cost 500. If we raise the price, some customers leave.');
    const p = slider(f.ctr, { label: 'Price increase', min: 0.01, max: 0.25, step: 0.01, value: 0.05, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Lost volume', min: 0, max: 0.5, step: 0.01, value: 0.02, format: p0 }, upd);
    function upd() {
      const m = 20 * (1 + p.value) - 12, E = x => m * 100 * (1 - x) - 500, be = 1 - 8 / m, e = E(l.value), G = linspace(0, 0.5, 40), lo = Math.min(-100, E(0.5)), hi = Math.max(400, E(0));
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 0.5], label: 'Lost volume', format: p0 }, y: { domain: [Math.floor(lo / 100) * 100, Math.ceil(hi / 100) * 100], label: 'Operating profit', format: n0 }, legend: [{ label: 'profit after the price increase', color: C1 }, { label: 'before: 300', color: C4 }], series: [{ type: 'hline', value: 300, color: C4 }, { type: 'line', data: G.map(x => [x, E(x)]), color: C1, width: 3 }, { type: 'points', data: [[be, 300]], color: C3, r: 6 }, { type: 'points', data: [[l.value, e]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Operating profit: <b>${neg(e, n0)}</b></span><span>Change: <b>${p1(e / 300 - 1)}</b></span><span>Break-even loss of volume: <b>${p1(be)}</b></span>`;
      explain(f.calc, [
        ['New margin on a unit:', T`20\cdot ${F(1 + p.value, 2)} - 12 = ${F(m, 2)}`],
        ['Profit:', T`${F(m, 2)}\cdot ${F(100 * (1 - l.value), 0)} - 500 = ${F(e, 0)}`],
        ['This much volume may be lost before profit falls below the earlier level:', T`1 - \frac{8}{${F(m, 2)}} = ${P(be, 1)}`],
        ['The smaller the margin of a company, the more a small price increase is worth. This is why pricing power is so valuable.', null],
      ]);
    }
    upd();
  }

  function vizDol(root) {
    const f = frame(root, 'The closer to the edge, the wilder', 'The same company (price 20, variable cost 12, fixed cost 500) at different volumes. By how many percent does profit change if volume changes by 1%?');
    const q = slider(f.ctr, { label: 'Volume', min: 66, max: 200, step: 1, value: 100, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Change of volume', min: -0.2, max: 0.2, step: 0.01, value: 0.1, format: p0 }, upd);
    function upd() {
      const D = x => 8 * x / (8 * x - 500), k = D(q.value), e = 8 * q.value - 500, z = 8 * q.value * (1 + d.value) - 500, G = linspace(65, 200, 200);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [55, 200], label: 'Volume', format: n0, ticks: [60, 80, 100, 120, 140, 160, 180, 200] }, y: { domain: [0, 26], label: 'Degree of operating leverage', format: n0 }, legend: [{ label: 'operating leverage', color: C1 }, { label: 'break-even point: 62.5', color: C4 }], series: [{ type: 'vline', value: 62.5, color: C4 }, { type: 'line', data: G.map(x => [x, D(x)]).filter(y => y[1] <= 26), color: C1, width: 3 }, { type: 'points', data: [[q.value, k]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Operating leverage: <b>${n2(k)}</b></span><span>Profit now: <b>${n0(e)}</b></span><span>After the change: <b>${neg(z, n0)}</b> (${p0(z / e - 1)})</span>`;
      explain(f.calc, [
        ['Contribution and profit:', T`${q.value}\cdot(20 - 12) = ${8 * q.value},\qquad ${8 * q.value} - 500 = ${e}`],
        ['Degree of operating leverage:', T`\frac{${8 * q.value}}{${e}} = ${F(k, 2)}`],
        ['Change of profit:', T`${F(k, 2)}\cdot ${PP(d.value, 0)} = ${P(k * d.value, 0)}`],
        ['Operating leverage is not a property of the company, but of the company and its present volume together.', null],
      ]);
    }
    upd();
  }

  function vizDupont(root) {
    const f = frame(root, 'Three roads to the same return', 'On the curve return on equity is the same everywhere. A luxury brand, a discount store and a bank arrive at 20% on different roads.');
    const m = slider(f.ctr, { label: 'Net margin', min: 0.01, max: 0.25, step: 0.005, value: 0.1, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Asset turnover', min: 0.1, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'Assets / equity', min: 1, max: 6, step: 0.1, value: 2, format: n1 }, upd);
    function upd() {
      const R = m.value * t.value * l.value, k = 0.2 / l.value, G = linspace(0.005, 0.25, 160);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 0.25], label: 'Net margin', format: p0, ticks: [0, 0.05, 0.1, 0.15, 0.2, 0.25] }, y: { domain: [0, 5.2], label: 'Asset turnover', format: n0 }, legend: [{ label: 'ROE = 20% at this leverage', color: C4 }, { label: 'ROE = 20% without debt', color: MUTED }, { label: 'our company', color: C2 }], series: [{ type: 'line', data: G.map(x => [x, 0.2 / x]).filter(z => z[1] <= 5.2), color: MUTED, width: 2 }, { type: 'line', data: G.map(x => [x, k / x]).filter(z => z[1] <= 5.2), color: C4, width: 3 }, { type: 'points', data: [[m.value, t.value]], color: C2, r: 8 }] });
      const R1 = Math.max(0, m.value - 0.01) * t.value * l.value;
      f.out.innerHTML = `<span>ROE: <b>${p1(R)}</b></span><span>Without debt it would be: <b>${p1(m.value * t.value)}</b></span><span>If the margin falls by 1 point: <b>${p1(R1)}</b></span>`;
      explain(f.calc, [
        ['Return on assets:', T`${P(m.value, 1)}\cdot ${F(t.value, 1)} = ${P(m.value * t.value, 1)}`],
        ['Return on equity:', T`${P(m.value * t.value, 1)}\cdot ${F(l.value, 1)} = ${P(R, 1)}`],
        ['One point of margin is worth turnover times leverage:', T`1\%\cdot ${F(t.value, 1)}\cdot ${F(l.value, 1)} = ${P(0.01 * t.value * l.value, 1)}`],
        ['High leverage moves the curve down: the same ROE can be reached with a weaker business. This is the part of the return that also brings risk.', null],
      ]);
    }
    upd();
  }

  function vizCcc(root) {
    const f = frame(root, 'When growth brings money', 'Two shops start with revenue of 730. The first pays its suppliers later than it receives money from customers, the second one earlier. How much money is tied up or freed in five years?');
    const g = slider(f.ctr, { label: 'Growth a year', min: -0.2, max: 0.4, step: 0.05, value: 0.2, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cash cycle of the first shop, days', min: -60, max: 0, step: 5, value: -20, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Cash cycle of the second shop, days', min: 0, max: 120, step: 5, value: 55, format: n0 }, upd);
    function upd() {
      const y = (k, t) => -(730 * (1 + g.value) ** t - 730) * k / 365, X = [0, 1, 2, 3, 4, 5], a = X.map(t => [t, y(c.value, t)]), b = X.map(t => [t, y(d.value, t)]), all = [0, ...a, ...b].map(z => z[1] ?? 0), lo = Math.min(-10, ...all) * 1.1, hi = Math.max(10, ...all) * 1.1;
      draw(f.plot, { height: 250, autoFit: false, x: { domain: [0, 5], label: 'Years', format: n0, ticks: X }, y: { domain: [lo, hi], label: 'Money freed since the start', format: n0 }, legend: [{ label: `first shop, ${neg(c.value, n0)} days`, color: C3 }, { label: `second shop, ${d.value} days`, color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: a, color: C3, width: 3 }, { type: 'line', data: b, color: C2, width: 3 }] });
      f.out.innerHTML = `<span>First shop: <b>${neg(a[5][1], n0)}</b></span><span>Second shop: <b>${neg(b[5][1], n0)}</b></span><span>Revenue in year 5: <b>${n0(730 * (1 + g.value) ** 5)}</b></span>`;
      explain(f.calc, [
        ['Growth of revenue in five years, a day:', T`\frac{730\cdot ${F(1 + g.value, 2)}^5 - 730}{365} = ${F(2 * (1 + g.value) ** 5 - 2, 2)}`],
        ['First shop:', T`${F(2 * (1 + g.value) ** 5 - 2, 2)}\cdot ${-c.value} = ${F(a[5][1], 0)}`],
        ['Second shop:', T`-${PP2(2 * (1 + g.value) ** 5 - 2)}\cdot ${d.value} = ${F(b[5][1], 0)}`],
        ['A negative cycle is a free loan from suppliers, but it must be paid back if revenue shrinks. Whoever looks at cash flow only in growth, sees a much better company than it is.', null],
      ]);
    }
    const PP2 = x => (x < 0 ? '(' + F(x, 2) + ')' : F(x, 2));
    upd();
  }

  function vizMarg(root) {
    const f = frame(root, 'The average hides the bad decision', 'The company earns 90 on capital of 750 (12%). From now on it invests 100 every year at the chosen return. WACC is 9%.');
    const r = slider(f.ctr, { label: 'Return on new investment', min: 0, max: 0.2, step: 0.005, value: 0.07, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 15, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const R = t => (90 + 100 * r.value * t) / (750 + 100 * t), E = t => 90 + 100 * r.value * t - 0.09 * (750 + 100 * t), G = Array.from({ length: 16 }, (_, t) => t);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [0, 15], label: 'Years', format: n0, ticks: [0, 3, 6, 9, 12, 15] }, y: { domain: [0, 0.21], label: 'Return on capital', format: p0, ticks: [0, 0.05, 0.1, 0.15, 0.2] }, legend: [{ label: 'average return', color: C1 }, { label: 'return on new capital', color: C2 }, { label: 'WACC', color: C4 }], series: [{ type: 'hline', value: 0.09, color: C4 }, { type: 'line', data: [[0, r.value], [15, r.value]], color: C2, width: 2.5 }, { type: 'line', data: G.map(t => [t, R(t)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, R(n.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Profit: <b>${n0(90 + 100 * r.value * n.value)}</b> (was 90)</span><span>Average ROIC: <b>${p1(R(n.value))}</b></span><span>Economic profit: <b>${neg(E(n.value), n1)}</b> (was 22.5)</span>`;
      explain(f.calc, [
        ['Profit and capital:', T`90 + ${n.value}\cdot ${F(100 * r.value, 1)} = ${F(90 + 100 * r.value * n.value, 1)},\qquad 750 + ${n.value}\cdot 100 = ${750 + 100 * n.value}`],
        ['Average return:', T`\frac{${F(90 + 100 * r.value * n.value, 1)}}{${750 + 100 * n.value}} = ${P(R(n.value), 1)}`],
        ['Economic profit:', T`${F(90 + 100 * r.value * n.value, 1)} - 0.09\cdot ${750 + 100 * n.value} = ${F(E(n.value), 1)}`],
        [r.value < 0.0899 ? 'Profit grows every year, the average is above the WACC for long, yet every new investment destroys value.' : r.value > 0.0901 ? 'New investment brings more than its cost, so economic profit grows.' : 'New investment earns exactly its cost: the company grows, but its value does not.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq27/company',
    kicker: 'CFA Level I 2027 · Equities · Module 10',
    title: 'Company Analysis: Past, Present and Future',
    lead: 'In the previous module we looked at the field, now we look at a player. How does this company make money, how much of it remains, and what does it do with it? Every question has a number, but the numbers only tell a story if we ask them in the right order. The end of the story is the forecast.',
    tex: T`EP = (\htmlClass{c-beta}{ROIC} - \htmlClass{c-prem}{WACC})\cdot IC`,
    legend: [['c-beta', 'what the capital earns'], ['c-prem', 'what the capital costs']],
    story: [
      ['co-model', '<rect x="10" y="14" width="30" height="36" fill="none" stroke="currentColor" stroke-width="3"/><path d="M46 24 H74 M68 18 L76 24 L68 30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M74 42 H46 M52 36 L44 42 L52 48" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="96" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="3"/>', 'Business model', 'Who pays for what?'],
      ['co-prof', '<path d="M12 54 H110" stroke="currentColor" stroke-width="3"/><path d="M12 50 L104 10" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 38 L104 24" stroke="currentColor" stroke-width="3"/>', 'Profitability', 'Leverage, DuPont, pricing power'],
      ['co-cash', '<path d="M60 8 A24 24 0 1 1 38 22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M30 24 L39 20 L42 30" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="9" fill="var(--hero-accent)"/>', 'Cash and capital', 'Cycle, ROIC, debt'],
      ['co-future', '<path d="M8 50 L44 36" stroke="currentColor" stroke-width="4"/><path d="M44 36 L108 10 M44 36 L108 34 M44 36 L108 56" stroke="var(--hero-accent)" stroke-width="3" stroke-dasharray="6 5"/><circle cx="44" cy="36" r="6" fill="currentColor"/>', 'Past to future', 'What remains valid?'],
    ],
    secs: [
      ['co-theory', 'Theory', 'Theory: numbers are the traces of decisions', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Business model</b><p>To whom, what, through which channel, for how much and at what cost the company sells.</p></div>
<div><b>Pricing power</b><p>Raising the price without losing a significant number of customers.</p></div>
<div><b>Organic growth</b><p>Growth without acquisitions and currency effects.</p></div>
<div><b>Contribution</b><p>Price minus variable cost: this pays the fixed costs.</p></div>
<div><b>Break-even point</b><p>The volume at which profit is zero.</p></div>
<div><b>ROIC</b><p>After-tax operating profit over invested capital.</p></div>
<div><b>Economic profit</b><p>What remains after deducting the cost of all capital.</p></div>
<div><b>Cash conversion cycle</b><p>For how many days the company finances its sales.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1912 an engineer selling explosives, <b>F. Donaldson Brown</b>, had to explain to the management of DuPont why one plant was better than another. He split return into two factors: margin and turnover. When DuPont bought into the ailing General Motors, he took the formula along, and dozens of divisions were run with it. The idea of economic profit is even older: Alfred Marshall wrote in 1890 that the owner has only earned a profit if interest on their own capital has been covered as well. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: past, present, future</h3>
<p><b>Past:</b> what drove the result? <b>Present:</b> is this still valid? <b>Future:</b> what will change, and in which row of the model will it appear? Without the third question analysis is only history.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Fixed and variable costs can be separated.</b> In practice many costs are half fixed, so operating leverage is an estimate.</p>
<p><b>2. Book invested capital measures the money spent well.</b> For research-intensive companies it does not, there ROIC looks too high.</p>
<p><b>3. Past ratios remain valid.</b> An acquisition or a new competitor upsets them.</p>
<p><b>4. The year-end balance sheet is typical.</b> For a seasonal company the end of December may show a completely different working capital than June.</p>
</div>`],
      ['co-model', 'Business model', 'Business model and revenue', T`
<ol class="steps">
<li><b>Who is the customer, and who pays?</b><p>With a search engine these are two different people.</p></li>
<li><b>What does it solve for them?</b><p>What would they do if the product did not exist?</p></li>
<li><b>How does it reach them?</b><p>Own shop, partner, internet.</p></li>
<li><b>How does it collect money?</b><p>One-off sale, subscription, commission, free basic version with a paid extra.</p></li>
<li><b>What does it need for this?</b><p>Resources, partners, licences.</p></li>
</ol>
<viz churn>
<h3>How large can it become?</h3>
<deal tam>
<p>Questions of quality about revenue: does it come from volume or price, is it recurring, does it depend on one customer?</p>
<div class="fcard"><span class="flabel">Organic growth (approximation)</span>$$g_{org} \approx g_{total} - g_{acq} - g_{fx}$$</div>`],
      ['co-prof', 'Profitability', 'Profitability: leverage, DuPont, pricing power', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Operating leverage</span>$$\small DOL = \frac{Q(P - V)}{Q(P - V) - FC}$$</div>
<div class="fcard"><span class="flabel">Financial leverage</span>$$\small DFL = \frac{EBIT}{EBIT - Int}$$</div>
<div class="fcard"><span class="flabel">Break-even point</span>$$Q_{BE} = \frac{FC}{P - V}$$</div>
</div>
<details class="derive"><summary>Where does DOL come from?</summary><p>The change of profit is $\Delta Q(P - V)$. Divided by profit, and then by $\Delta Q/Q$, we get $Q(P - V)/EBIT$. The total leverage is DOL · DFL.</p></details>
<viz dol>
<h3>Pricing power in numbers</h3>
<viz price>
<h3>DuPont: where does ROE come from?</h3>
<div class="fcard"><span class="flabel">Three factors</span>$$ROE = \underbrace{\frac{NI}{S}}_{\text{margin}}\cdot\underbrace{\frac{S}{A}}_{\text{turnover}}\cdot\underbrace{\frac{A}{Eq}}_{\text{leverage}}$$</div>
<viz dupont>`],
      ['co-cash', 'Cash and capital', 'Working capital, investment, capital structure', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Cash conversion cycle</span>$$\footnotesize CCC = DOH + DSO - DPO$$</div>
<div class="fcard"><span class="flabel">Return on capital</span>$$ROIC = \frac{EBIT(1 - t)}{IC}$$</div>
<div class="fcard"><span class="flabel">Economic profit</span>$$\footnotesize EP = (ROIC - WACC)\cdot IC$$</div>
</div>
<p>$DOH$ is days of inventory, $DSO$ days of receivables, $DPO$ days of payables.</p>
<viz ccc>
<h3>What does it do with the money?</h3>
<p>Five possibilities: investment, acquisition, debt repayment, dividend, buyback. The measure is always the same: does it bring more than it costs? The return on <b>new</b> capital matters more than the average.</p>
<viz marg>
<h3>How much debt can it bear?</h3>
<table class="t"><tr><th>Question</th><th>Measure</th></tr>
<tr><td>How many years of profit is the debt?</td><td>net debt / EBITDA</td></tr>
<tr><td>Can it pay the interest?</td><td>EBIT / interest</td></tr>
<tr><td>When does it expire?</td><td>maturity table: how much is due within two years?</td></tr>
<tr><td>What happens if rates rise?</td><td>part with a floating rate</td></tr></table>
<p>A cyclical company can bear less debt, because operating leverage already brings risk.</p>`],
      ['co-future', 'Past to future', 'From the past to the future', T`
<table class="t"><tr><th>Area</th><th>Past</th><th>Present</th><th>Future: where does it appear?</th></tr>
<tr><td>Revenue</td><td>8% growth, half of it acquisition</td><td>no more companies to buy</td><td>organic 4%, slowing down</td></tr>
<tr><td>Margin</td><td>rose from 9% to 14%</td><td>raw materials have become expensive</td><td>back to 12%</td></tr>
<tr><td>Working capital</td><td>cycle shortened from 70 to 55 days</td><td>suppliers ask for faster payment</td><td>60 days: money is tied up</td></tr>
<tr><td>Investment</td><td>5% of revenue</td><td>factory is full</td><td>8% for two years</td></tr></table>
<div class="box key"><p>Every line of the forecast should have a sentence of explanation from the past or the present. Where there is none, there is only hope. The method of forecasting: <a href="#/cfa1eq27/forecasting">Financial Statement Forecasting</a>.</p></div>`],
      ['co-prac', 'In practice', 'How is it done in practice? A coffee machine maker', T`
<ol class="steps">
<li><b>The product</b><span class="who">analyst</span><p>Sells the machine hardly above cost, and earns on the capsules. The customer pays every month.</p></li>
<li><b>The key number</b><p>Not the machines sold, but capsules per active machine. It is not in the report; the analyst asks for it.</p></li>
<li><b>Profitability</b><p>Price of capsules up by 5%, volume down by 2%: pricing power exists.</p></li>
<li><b>Patent</b><p>Expired two years ago. Supermarkets’ own capsules: from 6% to 13%.</p></li>
<li><b>Capital</b><p>ROIC is 22%, but only 8% on the new factory. The average still looks nice.</p></li>
<li><b>Question to the management</b><span class="who">conference call</span><p>“What is the return on the last 200 million?” They answer with revenue growth.</p></li>
<li><b>Into the model</b><p>Margin falls from 18% to 14% in four years. The value is 15% below the consensus.</p></li>
</ol>`],
    ],
    deals: {
      tam: { w: 740, h: 170, aria: 'Narrowing the size of the market', nodes: { A: { x: 105, y: 65, label: 'Total market', sub: '5 billion', kind: 'mkt', w: 150 }, B: { x: 370, y: 65, label: 'What we can serve', sub: '1.2 billion', kind: 'bank', w: 160 }, C: { x: 640, y: 65, label: 'What we may win', sub: '120 million', kind: 'me', w: 150 } }, edges: [{ from: 'A', to: 'B', label: 'our countries', color: 'c4' }, { from: 'B', to: 'C', label: '10% share', color: 'c1' }], caption: 'TAM → SAM → SOM. A presentation shows the first number, a forecast should start from the third.' },
    },
    viz: { churn: vizChurn, dol: vizDol, price: vizPrice, dupont: vizDupont, ccc: vizCcc, marg: vizMarg },
    qa: [
      ['Profit grows, ROIC falls. How would you judge this?', 'The company is growing, but earns less on new capital. If the marginal return is still above the WACC, it creates value, only at a slowing pace. If it is below, every new investment destroys value, although the income statement looks better. The reason must be examined: a start-up investment that pays back later, stronger competition, or an expensive acquisition.', ['marginal vs average', 'compare with WACC', 'find the reason']],
      ['Two companies have an ROE of 20%. Why can they be of different quality?', 'ROE is the product of margin, turnover and leverage. If one reaches it with a high margin and little debt, and the other with a thin margin and high leverage, then a small fall in the margin takes away half of the ROE of the second one, and debt makes a loss more dangerous. DuPont analysis shows on which road the return arrives, and how vulnerable it is.', ['margin, turnover, leverage', 'vulnerability', 'debt adds risk']],
      ['Why is a negative cash conversion cycle an advantage, and when does it turn round?', 'The company receives the money of customers before paying suppliers, so growth brings money instead of tying it up. But this is financing by suppliers. If revenue shrinks or suppliers shorten the deadline, the money flows out, exactly when the company is weak anyway.', ['suppliers finance', 'growth brings cash', 'reverses when shrinking']],
      ['How would you recognise pricing power?', 'The company raises prices above cost inflation, while volume hardly falls and market share is stable. The gross margin remains steady even when raw materials become more expensive. The sources: brand, switching cost, network, or a small part of the customer’s expenses. A price increase that is followed by falling volume or longer discounts is not pricing power.', ['volume and share stable', 'steady gross margin', 'source of the power']],
      ['Why does high operating leverage require caution with debt?', 'High fixed costs make operating profit very sensitive to volume. Debt adds a second fixed payment, the interest. The two leverages multiply: with 2.67 and 1.5 a 10% fall in volume takes away 40% of pre-tax profit. Therefore companies with cyclical demand and high fixed costs usually keep less debt.', ['fixed cost + interest', 'multiply', 'less debt for cyclical companies']],
    ],
    probs: [
      ['Leverage', 'Price 20, variable cost 12, fixed cost 500, volume 100, interest 100. DOL, DFL, break-even point? What if volume is only 70?', [
        ['Profit', T`$$100\cdot 8 - 500 = 300$$`],
        ['Leverage', T`$$DOL = \frac{800}{300} = 2.67,\qquad DFL = \frac{300}{200} = 1.5,\qquad\text{total: }4.0$$`],
        ['Break-even', T`$$\frac{500}{8} = 62.5$$`],
        ['At 70 units', T`$$\frac{560}{60} = 9.3$$ A 10% fall in volume would take away 93% of operating profit.`]]],
      ['Cash cycle', 'Inventory 60 days, receivables 45, payables 50. Cost and revenue of approximately 2 million a day. What is one day worth?', [
        ['Cycle', T`$$60 + 45 - 50 = 55\text{ days}$$`],
        ['One day less', 'It frees approximately 2 million once.']]],
      ['Economic profit', 'EBIT 120, tax 25%, invested capital 750, WACC 9%. Then 200 is invested in a new business, NOPAT grows by 14.', [
        ['Now', T`$$ROIC = \frac{90}{750} = 12\%,\qquad EP = 3\%\cdot 750 = 22.5$$`],
        ['The new business', T`$$\frac{14}{200} = 7\% \lt 9\%$$`],
        ['Afterwards', T`$$ROIC = \frac{104}{950} = 10.9\%,\qquad EP = 104 - 85.5 = 18.5$$ The average still looks good, but value has been destroyed.`]]],
      ['DuPont', 'A: margin 10%, turnover 1.0, leverage 2. B: margin 2%, turnover 4.0, leverage 2.5. ROE, and what happens if the margin falls by one point?', [
        ['ROE', T`$$A: 20\%,\qquad B: 20\%$$`],
        ['One point less', T`$$A: 9\%\cdot 2 = 18\%,\qquad B: 1\%\cdot 10 = 10\%$$ B loses half of it.`]]],
      ['Pricing power', 'Price 20, variable cost 12, fixed cost 500, 100 units. Price +5%, volume −2%. How do revenue and profit change?', [
        ['Revenue', T`$$1.05\cdot 0.98 = 1.029\ \Rightarrow\ +2.9\%$$`],
        ['Profit', T`$$(21 - 12)\cdot 98 - 500 = 382\ \Rightarrow\ +27\%$$`],
        ['How much volume may be lost?', T`$$1 - \frac89 = 11.1\%$$`]]],
      ['Subscribers', '1,000 new ones a month, churn 5%, monthly margin 7, acquisition cost 90.', [
        ['Ceiling', T`$$\frac{1000}{0.05} = 20\,000$$`],
        ['Lifetime value', T`$$\frac{7}{0.05} = 140,\qquad\frac{140}{90} = 1.6$$ Weak: with a churn of 2.5% it would be 3.1.`]]],
    ],
    mcq: [
      ['DOL = 3, volume −5%. EBIT:', ['−5%', '−8%', '−15%'], 2, '3 · 5.'],
      ['Inventory 30, receivables 20, payables 70 days. Cycle:', ['−20', '20', '120'], 0, '30 + 20 − 70.'],
      ['ROIC 8%, WACC 10%. Growth:', ['destroys value', 'is neutral', 'creates value'], 0, 'Negative economic profit.'],
      ['Fixed cost 300, unit contribution 5. Break-even point:', ['50', '60', '1,500'], 1, '300/5.'],
      ['The same company at 100 units: DOL:', ['1.67', '2.5', '5'], 1, '500/200.'],
      ['Total growth 12%, acquisition 5%, currency −1%. Organic:', ['6%', '7%', '8%'], 2, '12 − 5 + 1.'],
      ['Which of these factors of ROE also adds risk the most?', ['turnover', 'leverage', 'margin'], 1, 'Debt.'],
      ['A retailer with a negative cycle starts to shrink. Its cash:', ['falls', 'grows', 'does not change'], 0, 'Supplier financing goes back.'],
      ['EBIT 160, interest 25. Interest coverage:', ['0.16', '6.4', '135'], 1, '160/25.'],
      ['Monthly churn 4%. A customer stays on average:', ['4 months', '12 months', '25 months'], 2, '1/0.04.'],
      ['ROIC looks too high for a research-intensive company because:', ['research is expensed, not capitalised', 'it pays no tax', 'it has no revenue'], 0, 'Invested capital is understated.'],
      ['Which market size should a forecast start from?', ['TAM', 'SAM', 'SOM'], 2, 'What can realistically be won.'],
    ],
    sum: {
      formulas: [['sensitivity of EBIT to volume', T`$DOL = \dfrac{Q(P - V)}{Q(P - V) - FC}$`, 'fixed cost, price unchanged'], ['sensitivity of pre-tax profit', T`$DFL = \dfrac{EBIT}{EBIT - Int}$`, ''], ['return on equity', T`$\dfrac{NI}{S}\cdot\dfrac{S}{A}\cdot\dfrac{A}{Eq}$`, ''], ['cash cycle', T`$DOH + DSO - DPO$`, 'days'], ['value creation', T`$(ROIC - WACC)\cdot IC$`, ''], ['break-even loss of volume', T`$1 - \dfrac{P - V}{P' - V}$`, 'P′: new price']],
      mistakes: [['Looking at average ROIC only.', 'The return on new capital decides.'], ['DOL as a constant.', 'It depends on the volume.'], ['High ROE = good company.', 'On which road?'], ['TAM in the forecast.', 'SOM is needed.']],
      terms: [['degree of operating leverage', 'percentage change of EBIT for 1% of volume'], ['break-even point', 'volume of zero profit'], ['cash conversion cycle', 'days financed by the company'], ['economic profit', 'profit after the cost of all capital'], ['churn', 'part of customers leaving in a period'], ['organic growth', 'growth without acquisitions and currency']],
      goals: [['Business model, competitive position', '<a href="#co-model">Part 1</a>, <a href="#/cfa1eq27/industry">Module 9</a>, P6'], ['Revenue, profitability, pricing power', '<a href="#co-prof">Part 2</a>, T2, T4–T5, P1, P4–P5'], ['Working capital, investment, capital structure', '<a href="#co-cash">Part 3</a>, T1, T3, P2–P3'], ['Preparing the forecast', '<a href="#co-future">Part 4</a>']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. Its 2026 counterpart: <a href="#/cfa1eq/company">Company Analysis: Past and Present</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { dol: ['Degree of operating leverage', 'Percentage change of EBIT if volume changes by 1%.'], dfl: ['Degree of financial leverage', 'Percentage change of pre-tax profit if EBIT changes by 1%.'], Q: ['Volume', 'Units sold.'], P: ['Price of a unit', ''], V: ['Variable cost of a unit', ''], FC: ['Fixed cost', ''], ebit: ['Operating profit', ''], int: ['Interest', ''], Qbe: ['Break-even volume', ''], roe: ['Return on equity', ''], NI: ['Net income', ''], S: ['Revenue', ''], A: ['Total assets', ''], Eq: ['Equity', ''], ccc: ['Cash conversion cycle', ''], doh: ['Days of inventory on hand', ''], dso: ['Days of receivables', 'Days sales outstanding.'], dpo: ['Days of payables', ''], roic: ['Return on invested capital', ''], wacc: ['Weighted average cost of capital', ''], IC: ['Invested capital', ''], ep: ['Economic profit', ''], t: ['Tax rate', ''], go: ['Organic growth', ''], gt: ['Total growth', ''], ga: ['Growth from acquisitions', ''], gf: ['Growth from currency changes', ''] },
    symbols: [[/(?<![A-Za-z\\])DOL/, 'dol'], [/(?<![A-Za-z\\])DFL/, 'dfl'], [/(?<![A-Za-z\\])FC/, 'FC'], [/(?<![A-Za-z\\])EBIT/, 'ebit'], [/(?<![A-Za-z\\])Int/, 'int'], ['Q_{BE}', 'Qbe'], [/(?<![A-Za-z\\])ROE/, 'roe'], [/(?<![A-Za-z\\])NI/, 'NI'], [/(?<![A-Za-z\\])Eq/, 'Eq'], [/(?<![A-Za-z\\])CCC/, 'ccc'], [/(?<![A-Za-z\\])DOH/, 'doh'], [/(?<![A-Za-z\\])DSO/, 'dso'], [/(?<![A-Za-z\\])DPO/, 'dpo'], [/(?<![A-Za-z\\])ROIC/, 'roic'], [/(?<![A-Za-z\\])WACC/, 'wacc'], [/(?<![A-Za-z\\])IC(?![A-Za-z])/, 'IC'], [/(?<![A-Za-z\\])EP/, 'ep'], ['g_{org}', 'go'], ['g_{total}', 'gt'], ['g_{acq}', 'ga'], ['g_{fx}', 'gf']],
    terms: [['EBITDA', 'Operating profit before depreciation and amortization.'], ['consensus', 'Average or median of analysts’ forecasts.'], ['acquisition', 'Buying another company.'], ['gross margin', 'Revenue minus direct cost of the product, divided by revenue.'], ['NOPAT', 'Operating profit after tax.'], ['net debt', 'Debt minus cash.'], ['floating rate', 'Interest that follows the market.']],
  });
})();
