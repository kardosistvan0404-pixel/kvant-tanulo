/* CFA Level I · Financial Statement Analysis · Reading 37: Financial Analysis Techniques
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, ap, bars, table, linspace } = KT.tools;

  function vizIdx(root) {
    const f = frame(root, 'Horizontal analysis: everything starts from 1', 'Four items of a balance sheet over five years. The first year is the base. Set the yearly growth rates.');
    const S = [['Revenue', 0.08, C1], ['Receivables', 0.18, C4], ['Inventories', 0.1, C5], ['Cash', -0.1, C2]], L = S.map(q => slider(f.ctr, { label: q[0], min: -0.3, max: 0.4, step: 0.01, value: q[1], format: p0 }, upd));
    function upd() {
      const X = [0, 1, 2, 3, 4], V = L.map(l => X.map(t => (1 + l.value) ** t)), hi = Math.max(1.6, ...V.map(v => v[4])) * 1.05;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 4], label: 'Year', format: q => String(q + 1), ticks: X }, y: { domain: [0, hi], label: 'First year = 1', format: an }, legend: S.map(q => ({ label: q[0], color: q[2] })), series: [{ type: 'hline', value: 1, color: MUTED }, ...V.map((v, i) => ({ type: 'line', data: X.map(t => [t, v[t]]), color: S[i][2], width: 3 }))] });
      const r = V[1][4] / V[0][4];
      f.out.innerHTML = `<span>Year 5: ${S.map((q, i) => `${q[0].toLowerCase()} <b>${n2(V[i][4])}</b>`).join(', ')}</span>`;
      explain(f.calc, [
        ['Receivables in the fifth year:', T`${F(1 + L[1].value)}^4 = ${F(V[1][4])}`],
        ['Revenue in the fifth year:', T`${F(1 + L[0].value)}^4 = ${F(V[0][4])}`],
        ['Receivables per euro of revenue compared with the first year:', T`\frac{${F(V[1][4])}}{${F(V[0][4])}} = ${F(r)}`],
        [r > 1.1 ? 'Customers are paying more and more slowly. It is worth asking why.' : r < 0.9 ? 'Collection has become faster.' : 'The two are growing together, nothing striking.', null],
      ]);
    }
    upd();
  }

  function vizDays(root) {
    const f = frame(root, 'Turnovers and days', 'Revenue 1,200, cost of goods sold 720, purchases also 720. Average balances can be set.');
    const r = slider(f.ctr, { label: 'Receivables', min: 0, max: 400, step: 10, value: 150, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Inventories', min: 10, max: 400, step: 10, value: 120, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Trade payables', min: 0, max: 400, step: 10, value: 80, format: n0 }, upd);
    function upd() {
      const a = i.value / 720 * 365, b = r.value / 1200 * 365, c = p.value / 720 * 365, z = a + b - c, k = 100 / Math.max(a + b, c, 100);
      f.plot.innerHTML = bars([{ label: 'Goods in the warehouse', w: a * k, color: C5, text: n0(a) + ' days' }, { label: 'Waiting for the customer', off: a * k, w: b * k, color: C1, text: n0(b) + ' days' }, { label: 'The supplier waits', w: c * k, color: C3, text: n0(c) + ' days' }, { label: 'We finance', off: Math.min(c, a + b) * k, w: Math.abs(z) * k, color: z >= 0 ? C4 : C3, text: n0(z) + ' days' }]);
      f.out.innerHTML = `<span>Cash conversion cycle: <b>${n0(z)} days</b></span>`;
      explain(f.calc, [
        ['Inventory turnover and days:', T`\frac{720}{${i.value}} = ${F(720 / i.value)},\qquad \frac{365}{${F(720 / i.value)}} = ${F(a, 0)}`],
        ['Receivables turnover and days:', r.value ? T`\frac{1200}{${r.value}} = ${F(1200 / r.value)},\qquad \frac{365}{${F(1200 / r.value)}} = ${F(b, 0)}` : T`\text{customers pay at once: } 0`],
        ['Payables turnover and days:', p.value ? T`\frac{720}{${p.value}} = ${F(720 / p.value)},\qquad \frac{365}{${F(720 / p.value)}} = ${F(c, 0)}` : T`\text{we pay at once: } 0`],
        ['Cash conversion cycle:', T`${F(a, 0)} + ${F(b, 0)} - ${F(c, 0)} = ${F(z, 0)}`],
        [z < 0 ? 'Negative: suppliers finance the company. Typical of large supermarkets. Such a company can live well with a current ratio below 1.' : 'For this many days the money is ours that is in the goods.', null],
      ]);
    }
    upd();
  }

  function vizCov(root) {
    const f = frame(root, 'How firm is the ground under the debt?', 'EBIT 180, depreciation 60, interest-bearing debt can be set.');
    const d = slider(f.ctr, { label: 'Debt', min: 0, max: 1500, step: 20, value: 500, format: n0 }, upd);
    const i = slider(f.ctr, { label: 'Interest rate', min: 0.02, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Lease payments', min: 0, max: 200, step: 5, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Fall of EBIT in a bad year', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const I = Math.max(d.value * i.value, 0.01), a = 180 / I, b = (180 + l.value) / (I + l.value), e = 180 * (1 - s.value), c = (e + l.value) / (I + l.value), k = 9, t = x => x > 99 ? 'over 99' : n1(x);
      f.plot.innerHTML = bars([{ label: 'Interest coverage', w: Math.min(100, a * k), color: C1, text: t(a) }, { label: 'Fixed charge coverage', w: Math.min(100, b * k), color: C5, text: t(b) }, { label: 'The latter in a bad year', w: Math.min(100, c * k), color: c < 1.5 ? C2 : C3, text: t(c) }, { label: 'Debt / EBITDA', w: Math.min(100, d.value / 240 * k), color: C4, text: n1(d.value / 240) }]);
      f.out.innerHTML = `<span>In a bad year: <b>${c < 1 ? 'fixed charges are not covered' : c < 1.5 ? 'just enough' : 'covered'}</b></span>`;
      explain(f.calc, [
        ['Interest:', T`${d.value}\cdot ${P(i.value, 1)} = ${F(I, 1)}`],
        ['Interest coverage:', T`\frac{180}{${F(I, 1)}} = ${F(Math.min(a, 999), 1)}`],
        ['Fixed charge coverage: lease payments go both up and down.', T`\frac{180 + ${l.value}}{${F(I, 1)} + ${l.value}} = ${F(Math.min(b, 999), 1)}`],
        ['Debt to EBITDA: roughly how many years it would take to repay.', T`\frac{${d.value}}{180 + 60} = ${F(d.value / 240, 1)}`],
        ['The same ratio is comfortable for a water utility and dangerous for a steelworks. This is shown by the bad year.', null],
      ]);
    }
    upd();
  }

  function vizDup(root) {
    const f = frame(root, 'DuPont: what does the return on equity come from?', 'Tax rate 25%. Leverage shows how many euros of assets stand on one euro of equity. All liabilities bear interest here.');
    const m = slider(f.ctr, { label: 'EBIT margin', min: 0.01, max: 0.3, step: 0.005, value: 0.1, format: p1 }, upd);
    const a = slider(f.ctr, { label: 'Asset turnover', min: 0.2, max: 4, step: 0.05, value: 1.2, format: n2 }, upd);
    const l = slider(f.ctr, { label: 'Leverage (assets/equity)', min: 1, max: 6, step: 0.1, value: 2, format: n1 }, upd);
    const i = slider(f.ctr, { label: 'Interest rate on debt', min: 0, max: 0.15, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const roe = L => (m.value * a.value - i.value * (1 - 1 / L)) * 0.75 * L, L = l.value, ib = 1 - i.value * (1 - 1 / L) / (m.value * a.value), xs = linspace(1, 6, 80), ys = xs.map(roe), lo = Math.min(-0.05, ...ys), hi = Math.max(0.2, ...ys), R = roe(L), op = m.value * a.value;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [1, 6], label: 'Leverage', format: an }, y: { domain: [lo * 1.1, hi * 1.1], label: 'ROE', format: p0 }, series: [{ type: 'hline', value: 0 }, { type: 'line', data: xs.map((x, j) => [x, ys[j]]), color: C4, width: 3 }, { type: 'points', data: [[L, R]], color: C1, r: 8 }] });
      f.out.innerHTML = `<span>ROE: <b>${p1(R)}</b></span><span>Operating return on assets: <b>${p1(op)}</b></span>`;
      explain(f.calc, [
        ['Tax burden (what remains after tax) and interest burden (what remains after interest):', T`0.75,\qquad \frac{EBT}{EBIT} = ${F(ib)}`],
        ['The five factors multiplied:', T`0.75\cdot ${FP(ib)}\cdot ${P(m.value, 1)}\cdot ${F(a.value)}\cdot ${F(L, 1)} = ${P(R, 1)}`],
        ['The three-factor form: net margin, turnover, leverage.', T`${P(0.75 * ib * m.value)}\cdot ${F(a.value)}\cdot ${F(L, 1)} = ${P(R, 1)}`],
        [op > i.value ? 'Assets earn more than the interest rate, so more debt increases ROE. Here the interest rate does not rise with debt, in reality it does.' : 'Assets earn less than the interest rate, so more debt reduces ROE. Leverage works in both directions.', null],
      ]);
    }
    upd();
  }

  function vizSame(root) {
    const f = frame(root, 'Same-store sales: true or bought growth?', 'A chain has 100 shops with a revenue of 1 million each.');
    const g = slider(f.ctr, { label: 'Growth in existing shops', min: -0.15, max: 0.15, step: 0.01, value: -0.03, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'New shops', min: 0, max: 40, step: 1, value: 15, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Revenue of a new shop (million)', min: 0.2, max: 1.5, step: 0.05, value: 0.8, format: n2 }, upd);
    function upd() {
      const a = 100 * (1 + g.value), b = n.value * r.value, t = (a + b) / 100 - 1;
      f.plot.innerHTML = bars([{ label: 'Last year', w: 60, color: MUTED, text: '100' }, { label: 'Existing shops', w: a * 0.6, color: C1, text: n1(a) }, { label: 'New shops', off: a * 0.6, w: b * 0.6, color: C4, text: n1(b) }]);
      f.out.innerHTML = `<span>Total growth: <b>${p1(t)}</b></span><span>Same-store growth: <b>${p1(g.value)}</b></span>`;
      explain(f.calc, [
        ['Existing shops:', T`100\cdot(1 + ${FP(g.value)}) = ${F(a, 1)}`],
        ['New shops:', T`${n.value}\cdot ${F(r.value)} = ${F(b, 1)}`],
        ['Total growth:', T`\frac{${F(a, 1)} + ${F(b, 1)}}{100} - 1 = ${P(t, 1)}`],
        [g.value < 0 && t > 0 ? 'The company grows, but only because it opens new shops. Perhaps they take customers from the old ones.' : 'The existing shops tell whether customers like the chain.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/ratios',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 37',
    title: 'Financial Analysis Techniques',
    lead: 'A doctor does not diagnose from body temperature alone. The same 38 degrees mean different things after running and in bed. Ratios are the temperature, blood pressure and pulse of a company: each of them simple, but only together, compared with earlier values and with others, do they tell what is wrong.',
    tex: T`\text{ROE} = \htmlClass{c-beta}{\frac{NI}{\text{revenue}}}\cdot\frac{\text{revenue}}{\text{assets}}\cdot\htmlClass{c-prem}{\frac{\text{assets}}{\text{equity}}}`,
    legend: [['c-beta', 'margin'], ['c-prem', 'leverage']],
    story: [
      ['ra-tool', '<path d="M12 54 V20 M34 54 V34 M56 54 V26 M78 54 V12 M100 54 V30" stroke="currentColor" stroke-width="9"/><path d="M12 20 L34 34 L56 26 L78 12 L100 30" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Tools', 'Compared with what?'],
      ['ra-act', '<circle cx="60" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="100 38"/><path d="M76 8 L84 22 L68 22 Z" fill="var(--hero-accent)"/><path d="M60 32 V20 M60 32 H70" stroke="currentColor" stroke-width="3"/>', 'Activity, liquidity', 'How fast does money turn?'],
      ['ra-solv', '<path d="M20 54 H100 M28 54 V26 L60 10 L92 26 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M46 54 V36 H74 V54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Solvency, profit', 'Does it stand firm?'],
      ['ra-dup', '<circle cx="24" cy="32" r="12" fill="currentColor"/><circle cx="60" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="96" cy="32" r="12" fill="var(--hero-accent)"/><path d="M38 26 L46 38 M46 26 L38 38 M74 26 L82 38 M82 26 L74 38" stroke="currentColor" stroke-width="2"/>', 'DuPont', 'ROE taken apart'],
    ],
    secs: [
      ['ra-theory', 'Theory', 'Theory: a ratio is a question, not an answer', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Activity (turnover) ratios</b><p>How efficiently does the company use its assets?</p></div>
<div><b>Liquidity ratios</b><p>Can it pay its bills in the coming months?</p></div>
<div><b>Solvency ratios</b><p>Can it carry its debt in the long run?</p></div>
<div><b>Profitability ratios</b><p>How much remains of revenue, and how much return is there on capital?</p></div>
<div><b>Vertical common-size</b><p>Balance sheet in percent of assets, income statement in percent of revenue.</p></div>
<div><b>Horizontal common-size</b><p>Everything compared with the first year.</p></div>
<div><b>Average balance</b><p>(Opening + closing)/2, when we compare it with a figure of a whole year.</p></div>
<div><b>EBIT, EBITDA</b><p>Profit before interest and tax; the latter also before depreciation and amortization.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>At the DuPont chemical company around 1912 an engineer, <b>Donaldson Brown</b>, had to explain to the directors why the return of one factory was lower than that of another. He split it into margin and turnover, and hung the result on the wall as a chart. His method spread with him to General Motors, and is still called by the company’s name. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: compared with what?</h3>
<p>A current ratio of 1.3 in itself tells nothing. It becomes information when compared with (1) the company’s own <b>past</b>, (2) its <b>competitors</b>, (3) its <b>strategy</b>, (4) the <b>phase of the business cycle</b>, and (5) <b>expectations</b>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Accounting is comparable.</b> LIFO against FIFO, IFRS against US GAAP: adjustment comes first, ratios only afterwards.</p>
<p><b>2. The balance sheet shows a typical state.</b> For seasonal companies the average of two year-ends is misleading, quarterly data are needed.</p>
<p><b>3. Everybody calculates in the same way.</b> They do not: “debt” may or may not include leases and payables. We must always look up the definition, and use it consistently.</p>
<p><b>4. The company has one industry.</b> For a conglomerate the industry average cannot be interpreted. Then we calculate by segments.</p>
</div>`],
      ['ra-tool', 'Tools and limits', 'Tools of analysis and their limits', T`
<viz idx>
<div class="fgrid">
<div class="fcard"><span class="flabel">Ratios</span><p>For comparison with others, assessing management, forecasting. They rather raise questions.</p></div>
<div class="fcard"><span class="flabel">Common-size</span><p>Filters out size. Vertical: structure. Horizontal: trend.</p></div>
<div class="fcard"><span class="flabel">Graphs</span><p>Stacked columns: composition. Lines: trend.</p></div>
<div class="fcard"><span class="flabel">Regression</span><p>Relationship among variables, for example revenue and GDP. For forecasting.</p></div>
</div>
<div class="box warn"><p><b>Limits of ratios:</b> meaningless alone; different accounting; several industries within one company; a single ratio is not enough for a conclusion; it is hard to say what the “good” value is, usually it is a range.</p></div>`],
      ['ra-act', 'Activity and liquidity', 'Activity and liquidity ratios', T`
<viz days>
<table class="t"><tr><th>Ratio</th><th>Formula</th><th>What does it show?</th></tr>
<tr><td><b>Receivables turnover</b></td><td>revenue / avg. receivables</td><td>high: fast collection or too strict terms</td></tr>
<tr><td><b>Days of sales outstanding (DSO)</b></td><td>365 / receivables turnover</td><td>how long customers take to pay</td></tr>
<tr><td><b>Inventory turnover</b></td><td>COGS / avg. inventory</td><td>high: efficient or too little stock</td></tr>
<tr><td><b>Days of inventory on hand (DOH)</b></td><td>365 / inventory turnover</td><td>how long goods stay in the warehouse</td></tr>
<tr><td><b>Payables turnover</b></td><td>purchases (or COGS) / avg. payables</td><td>low: good terms or lack of money</td></tr>
<tr><td><b>Days of payables</b></td><td>365 / payables turnover</td><td>how long we take to pay</td></tr>
<tr><td><b>Total asset turnover</b></td><td>revenue / avg. total assets</td><td>low in heavy industry, high in retail</td></tr>
<tr><td><b>Fixed asset turnover</b></td><td>revenue / avg. net fixed assets</td><td>also high if machines are old</td></tr>
<tr><td><b>Working capital turnover</b></td><td>revenue / avg. working capital</td><td>not meaningful if working capital is near zero</td></tr></table>
<p>Purchases = closing inventory − opening inventory + COGS. For quarterly data 90 days instead of 365.</p>
<h3>Liquidity</h3>
<table class="t"><tr><th>Ratio</th><th>Formula</th></tr>
<tr><td><b>Current ratio</b></td><td>current assets / current liabilities</td></tr>
<tr><td><b>Quick ratio</b></td><td>(cash + marketable securities + receivables) / current liabilities</td></tr>
<tr><td><b>Cash ratio</b></td><td>(cash + marketable securities) / current liabilities</td></tr>
<tr><td><b>Defensive interval</b></td><td>(cash + securities + receivables) / average daily expenditure</td></tr>
<tr><td><b>Cash conversion cycle</b></td><td>DSO + DOH − days of payables</td></tr></table>
<p>Daily expenditure contains only cash costs, so depreciation has to be left out.</p>`],
      ['ra-solv', 'Solvency and profitability', 'Solvency and profitability ratios', T`
<viz cov>
<table class="t"><tr><th>Solvency</th><th>Formula</th></tr>
<tr><td><b>Debt-to-equity</b></td><td>total debt / equity</td></tr><tr><td><b>Debt-to-capital</b></td><td>total debt / (total debt + equity)</td></tr><tr><td><b>Debt-to-assets</b></td><td>total debt / total assets</td></tr><tr><td><b>Financial leverage</b></td><td>average total assets / average equity</td></tr><tr><td><b>Interest coverage</b></td><td>EBIT / interest</td></tr><tr><td><b>Fixed charge coverage</b></td><td>(EBIT + lease payments) / (interest + lease payments)</td></tr><tr><td><b>Debt-to-EBITDA</b></td><td>total debt / EBITDA</td></tr></table>
<p>On the exam “total debt” means interest-bearing debt, short and long term together, <b>without leases</b>. In practice leases also have to be counted, otherwise an airline looks almost free of debt.</p>
<table class="t"><tr><th>Profitability</th><th>Formula</th></tr>
<tr><td><b>Gross, operating, pretax, net margin</b></td><td>the given profit / revenue</td></tr>
<tr><td><b>Return on assets (ROA)</b></td><td>net income / avg. assets; or [net income + interest·(1 − t)] / avg. assets</td></tr>
<tr><td><b>Operating ROA</b></td><td>EBIT / avg. assets</td></tr>
<tr><td><b>Return on invested capital (ROIC)</b></td><td>EBIT·(1 − t) / avg. (long-term debt + equity)</td></tr>
<tr><td><b>Return on equity (ROE)</b></td><td>net income / avg. equity</td></tr>
<tr><td><b>Return on common equity</b></td><td>(net income − preferred dividends) / avg. common equity</td></tr></table>
<div class="box key"><p><b>Why do we add interest back in ROA?</b> Assets were financed by lenders and owners together. If the denominator contains the capital of both, the numerator must contain the income of both.</p></div>`],
      ['ra-dup', 'DuPont and connections', 'DuPont analysis and reading ratios together', T`
<viz dup>
$$\text{ROE} = \underbrace{\frac{NI}{EBT}}_{\text{tax burden}}\cdot\underbrace{\frac{EBT}{EBIT}}_{\text{interest burden}}\cdot\underbrace{\frac{EBIT}{\text{revenue}}}_{\text{EBIT margin}}\cdot\underbrace{\frac{\text{revenue}}{\text{assets}}}_{\text{turnover}}\cdot\underbrace{\frac{\text{assets}}{\text{equity}}}_{\text{leverage}}$$
<details class="derive"><summary>Why is this true? Everything cancels out</summary>
<p>Each denominator reappears in the next numerator: $EBT$, $EBIT$, revenue and assets all disappear, and $NI/\text{equity}$ remains. We have not calculated anything new, only broken one question into five. The first three factors together give the net margin, and this is the three-factor form.</p></details>
<p><b>Attention:</b> for the “tax burden” and “interest burden” a <b>higher</b> number means a <b>smaller</b> burden. 0.75 means that 75% remains.</p>
<deal tree>
<h3>Ratios read together</h3>
<table class="t"><tr><th>What do we see?</th><th>Probable explanation</th></tr>
<tr><td>Current ratio ↑, quick ratio ↓, days of inventory ↑</td><td>goods are piling up</td></tr>
<tr><td>In addition DSO ↓</td><td>the company presses its customers in order to replace missing cash</td></tr>
<tr><td>ROE ↑, but margin and turnover ↓</td><td>only leverage has grown: greater risk, not better work</td></tr>
<tr><td>Gross margin stable, operating margin ↓</td><td>overheads have got out of hand</td></tr>
<tr><td>Fixed asset turnover ↑, capital expenditure low</td><td>the machines are getting old</td></tr></table>`],
      ['ra-ind', 'Industries, forecasting', 'Industry-specific ratios, risk and forecasting', T`
<viz same>
<table class="t"><tr><th>Industry</th><th>Important ratios</th></tr>
<tr><td>Retail, restaurants</td><td>same-store sales growth, sales per square metre</td></tr>
<tr><td>Services, consulting</td><td>revenue and net income per employee</td></tr>
<tr><td>Hotels</td><td>average daily rate (room revenue / rooms sold), occupancy rate</td></tr>
<tr><td>Subscription services</td><td>average revenue per user (ARPU)</td></tr>
<tr><td>Banks</td><td>capital adequacy, reserves, liquid assets, <b>net interest margin</b> (interest income as a proportion of interest-earning assets), value at risk</td></tr></table>
<h3>Measuring business risk</h3>
$$\text{coefficient of variation} = \frac{\text{standard deviation}}{\text{expected value}}$$
<p>It can be calculated for revenue, operating income and net income. Because of the division, small and large companies are comparable.</p>
<h3>From ratios to a forecast</h3>
<ol class="steps">
<li><b>Revenue forecast</b><p>from growth of the market or GDP.</p></li>
<li><b>Costs from common-size percentages,</b><p>corrected if we expect a change.</p></li>
<li><b>Range instead of a single number</b><p><b>Sensitivity analysis</b>: one input changes. <b>Scenario analysis</b>: several change together, by a story. <b>Simulation</b>: random draws from distributions, thousands of times.</p></li>
</ol>`],
      ['ra-prac', 'In practice', 'Which of two bakeries is the better one?', T`
<p>Two listed bakery companies, the same ROE of 15%. The fund manager can buy only one of them.</p>
<ol class="steps">
<li><b>DuPont</b><span class="who">analyst</span><p>A: net margin 6%, turnover 1.5, leverage 1.67. B: net margin 3%, turnover 1.25, leverage 4.0.</p></li>
<li><b>What does it mean?</b><span class="who">analyst</span><p>A earns well, B is mainly indebted.</p></li>
<li><b>Coverage</b><span class="who">income statement</span><p>A: 11 times. B: 2.1 times.</p></li>
<li><b>Bad year</b><span class="who">sensitivity</span><p>If flour becomes 10% dearer, the ROE of A falls to 11%, that of B to 1%.</p></li>
<li><b>Trend</b><span class="who">five years</span><p>Five years ago the ROE of B was also 15%, but with a leverage of 2.5. Its operation has deteriorated, and it has covered this up with debt.</p></li>
<li><b>Recommendation</b><span class="who">one sentence</span><p>“The same return, one third of the risk: we buy A.”</p></li>
</ol>`],
    ],
    deals: {
      tree: { w: 720, h: 300, aria: 'The DuPont tree of return on equity', nodes: { R: { x: 360, y: 45, label: 'ROE 13.5%', sub: 'net income / equity', kind: 'me', w: 170 }, M: { x: 120, y: 145, label: 'Net margin 5.6%', sub: 'what remains of revenue', w: 180 }, A: { x: 360, y: 145, label: 'Turnover 1.2', sub: 'revenue / assets', w: 160 }, L: { x: 600, y: 145, label: 'Leverage 2.0', sub: 'assets / equity', w: 160 }, T1: { x: 90, y: 250, label: '0.75 · 0.75 · 10%', sub: 'tax · interest · EBIT margin', kind: 'mkt', w: 185 }, T2: { x: 360, y: 250, label: 'Inventory, receivables, machines', sub: 'each with its own turnover', kind: 'mkt', w: 235 }, T3: { x: 620, y: 250, label: 'Loans, payables', sub: 'whose money is it?', kind: 'mkt', w: 160 } },
        edges: [{ from: 'M', to: 'R', label: '×', color: 'c1' }, { from: 'A', to: 'R', label: '×', color: 'c3' }, { from: 'L', to: 'R', label: '×', color: 'c4' }, { from: 'T1', to: 'M', label: '', color: 'c1' }, { from: 'T2', to: 'A', label: '', color: 'c3' }, { from: 'T3', to: 'L', label: '', color: 'c4' }],
        caption: 'Example with an EBIT margin of 10%, an interest burden of 0.75 and a tax burden of 0.75: 0.75 · 0.75 · 10% = 5.6%, times 1.2, times 2.0 = 13.5%. Whoever wants to improve ROE can start at any leaf, but only the first two are operation.' },
    },
    viz: { idx: vizIdx, days: vizDays, cov: vizCov, dup: vizDup, same: vizSame },
    qa: [
      ['What are the most important limits of ratio analysis?', 'A ratio alone means nothing, only compared with the past, competitors or a target. Comparison is disturbed by different accounting methods and definitions. For companies active in several industries there is no suitable average. One ratio is not enough for a conclusion, several have to be read together. Finally there is no universally good value: a current ratio of 0.8 is a crisis for a machine maker, and normal for a supermarket.', ['needs comparison', 'accounting', 'conglomerates', 'several together', 'no universal target']],
      ['How would you explain that the current ratio rises while the quick ratio falls?', 'The only essential difference between the two is inventory, so it must have grown. This is supported if days of inventory on hand have also risen. Then liquidity has not really improved: more money is tied up in goods which may be hard to sell. If at the same time days of sales outstanding fall, the company may be collecting faster in order to make up for missing cash. I would examine the composition of inventory and its growth compared with sales.', ['inventory growth', 'days of inventory', 'not real improvement', 'collection']],
      ['Explain the five-factor DuPont formula.', T`$ROE$ is the product of tax burden ($NI/EBT$), interest burden ($EBT/EBIT$), EBIT margin, asset turnover and financial leverage. The first two show how much remains after tax and interest: a higher number means a smaller burden. Margin and turnover describe operation, leverage financing. More debt raises leverage but lowers the interest burden ratio, so its effect on ROE may be positive or negative. ROE growing only through leverage means greater risk.`, ['five factors', 'burden ratios', 'operation vs financing', 'leverage not always good']],
      ['Which ratio shows better whether a company leasing most of its assets can bear its obligations?', 'Fixed charge coverage. Interest coverage only contains interest, while for example an airline or a retail chain pays large lease fees which are just as compulsory. Fixed charge coverage adds lease payments to both EBIT and interest. The result is lower and more realistic. In addition the variability of profit has to be examined: with stable cash flow a lower value is acceptable.', ['lease payments', 'both numerator and denominator', 'lower, more realistic', 'stability']],
      ['Give examples of industry-specific ratios and explain their use.', 'In retail same-store sales growth filters out the effect of new shops, and shows whether existing customers are staying. In hotels the average daily rate shows prices and the occupancy rate shows utilization. For subscription services average revenue per user is important, for consultants revenue per employee. For banks capital adequacy, liquid assets and net interest margin matter, because regulators prescribe minimum values. General ratios would hide just these things.', ['same-store sales', 'daily rate and occupancy', 'ARPU', 'banks regulated']],
      ['How can ratios be used for forecasting, and how do we handle uncertainty?', 'I estimate revenue, then multiply it by cost ratios taken from the common-size statement, corrected if I expect a change. Inventories and receivables come from turnover ratios. Then I examine the range: sensitivity analysis changes one input, scenario analysis several consistently, simulation draws them at random from distributions and gives a distribution of results. A single number would suggest false precision.', ['common-size percentages', 'turnover ratios', 'sensitivity', 'scenario', 'simulation']],
    ],
    probs: [
      ['Activity', 'Revenue 900, COGS 540, average receivables 100, opening inventory 85, closing inventory 95, average payables 55. Calculate the cash conversion cycle using purchases.', [
        ['Purchases', T`$$540 + 95 - 85 = 550$$`],
        ['Receivables', T`$$\frac{900}{100} = 9,\qquad \frac{365}{9} = 40.6\ \text{days}$$`],
        ['Inventory', T`$$\frac{540}{90} = 6,\qquad \frac{365}{6} = 60.8\ \text{days}$$`],
        ['Payables', T`$$\frac{550}{55} = 10,\qquad \frac{365}{10} = 36.5\ \text{days}$$`],
        ['Cycle', T`$$40.6 + 60.8 - 36.5 = 64.9\ \text{days}$$`]]],
      ['DuPont on two years', 'Last year: NI 48, EBT 64, EBIT 80, revenue 800, assets 640, equity 320. This year: NI 51, EBT 68, EBIT 100, revenue 1,000, assets 1,000, equity 300. What has changed?', [
        ['Last year', T`$$0.75\cdot 0.80\cdot 10\%\cdot 1.25\cdot 2.0 = 15.0\%$$`],
        ['This year', T`$$0.75\cdot 0.68\cdot 10\%\cdot 1.00\cdot 3.33 = 17.0\%$$`],
        ['Interpretation', 'ROE has risen, but only because of leverage. Turnover has deteriorated, and more is taken by interest. The company has become riskier, not better.']]],
      ['Solvency', 'EBIT 150, interest 25, lease payments 60, depreciation 50, short-term debt 80, long-term debt 320, equity 500. Calculate the ratios.', [
        ['Debt-to-equity', T`$$\frac{400}{500} = 0.80$$`],
        ['Debt-to-capital', T`$$\frac{400}{900} = 44.4\%$$`],
        ['Interest coverage', T`$$\frac{150}{25} = 6.0$$`],
        ['Fixed charge coverage', T`$$\frac{150 + 60}{25 + 60} = 2.5$$`],
        ['Debt-to-EBITDA', T`$$\frac{400}{200} = 2.0$$`]]],
      ['Defensive interval', 'Cash 40, securities 25, receivables 85. COGS 520, administrative costs 160, of which depreciation is 60 in total. How many days could it hold out without revenue?', [
        ['Yearly cash expenditure', T`$$520 + 160 - 60 = 620$$`],
        ['Daily', T`$$\frac{620}{365} = 1.70$$`],
        ['Interval', T`$$\frac{40 + 25 + 85}{1.70} = 88\ \text{days}$$`]]],
      ['Business risk', 'Expected operating profit and standard deviation: brewery 240 and 36; ski resort 18 and 9. Which one is riskier?', [
        ['Brewery', T`$$\frac{36}{240} = 0.15$$`],
        ['Ski resort', T`$$\frac{9}{18} = 0.50$$`],
        ['Interpretation', 'The deviation of the brewery is larger in euros, but in proportion to profit the ski resort is more than three times as risky.']]],
    ],
    mcq: [
      ['For inventory turnover the numerator is:', ['revenue', 'cost of goods sold', 'purchases'], 1, 'Inventory is also recorded at cost.'],
      ['Receivables turnover is 7.3. Days of sales outstanding:', ['50', '63', '73'], 0, T`$365/7.3 = 50$.`],
      ['DSO 40, DOH 55, days of payables 60. The cash conversion cycle:', ['35', '45', '75'], 0, T`$40 + 55 - 60 = 35$.`],
      ['Which is the strictest liquidity ratio?', ['Current ratio', 'Quick ratio', 'Cash ratio'], 2, 'It counts only cash and marketable securities.'],
      ['Leverage 2.5, asset turnover 0.8, net margin 7%. ROE:', ['9.3%', '14.0%', '17.5%'], 1, T`$7\%\cdot 0.8\cdot 2.5 = 14\%$.`],
      ['The interest burden ratio (EBT/EBIT) falls from 0.9 to 0.7. This means:', ['less interest', 'more interest in proportion to EBIT', 'a higher tax rate'], 1, 'Less remains after interest.'],
      ['Which ratio takes lease payments into account?', ['Interest coverage', 'Fixed charge coverage', 'Debt-to-equity'], 1, 'In numerator and denominator alike.'],
      ['High fixed asset turnover may be due to:', ['old, largely depreciated machines', 'newly purchased machines', 'low revenue'], 0, 'The net value in the denominator is small.'],
      ['Which growth figure excludes the effect of newly opened shops?', ['Total sales growth', 'Same-store sales growth', 'Growth of assets'], 1, 'It compares only shops that also existed last year.'],
      ['Changing several inputs together by a consistent story is:', ['sensitivity analysis', 'scenario analysis', 'simulation'], 1, 'Sensitivity analysis changes one, simulation draws at random.'],
      ['The coefficient of variation is good for:', ['comparing the risk of companies of different sizes', 'measuring liquidity', 'calculating leverage'], 0, 'Standard deviation divided by the expected value.'],
      ['The vertical common-size income statement shows items in percent of:', ['net income', 'revenue', 'first-year value'], 1, 'The horizontal one compares with the first year.'],
    ],
    sum: {
      formulas: [
        ['receivables turnover', T`$\dfrac{\text{revenue}}{\overline{\text{receivables}}}$`, 'average in the denominator'],
        ['inventory turnover', T`$\dfrac{\text{COGS}}{\overline{\text{inventory}}}$`, 'not revenue'],
        ['cash conversion cycle', T`$DSO + DOH - \text{days of payables}$`, 'may be negative'],
        ['fixed charge coverage', T`$\dfrac{EBIT + \text{lease}}{\text{interest} + \text{lease}}$`, 'in both places'],
        ['ROIC', T`$\dfrac{EBIT(1-t)}{\text{long-term debt} + \text{equity}}$`, 'averages'],
        ['ROE, three factors', T`$\dfrac{NI}{R}\cdot\dfrac{R}{A}\cdot\dfrac{A}{E}$`, 'margin, turnover, leverage'],
        ['ROE, five factors', T`$\dfrac{NI}{EBT}\cdot\dfrac{EBT}{EBIT}\cdot\dfrac{EBIT}{R}\cdot\dfrac{R}{A}\cdot\dfrac{A}{E}$`, 'high burden ratio: small burden'],
      ],
      mistakes: [['Using revenue for inventory turnover.', 'Cost of goods sold is needed.'], ['Believing that a higher interest burden ratio is worse.', 'On the contrary, more remains.'], ['Praising ROE growth without DuPont.', 'It may come purely from debt.'], ['Comparing ratios across industries.', 'Compare with peers.'], ['Leaving depreciation in daily expenditure.', 'It is not a cash cost.']],
      terms: [['turnover', 'how many times a year it is replaced'], ['defensive interval', 'days survived without income'], ['cash conversion cycle', 'from paying the supplier to money from the customer'], ['interest burden', 'EBT / EBIT'], ['tax burden', 'net income / EBT'], ['same-store sales', 'growth without new shops'], ['net interest margin', 'interest result compared with interest-earning assets'], ['coefficient of variation', 'risk in proportion to the expected value'], ['pro forma', 'forecast statement']],
      goals: [['Tools and techniques, uses and limits', '<a href="#ra-tool">Part 1</a>, T1'], ['Activity, liquidity, solvency, profitability ratios', '<a href="#ra-act">Part 2</a>, <a href="#ra-solv">Part 3</a>, T4, P1, P3, P4'], ['Relationships among ratios', '<a href="#ra-dup">Part 4</a>, T2'], ['DuPont analysis of ROE', '<a href="#ra-dup">Part 4</a>, T3, P2'], ['Industry-specific ratios', '<a href="#ra-ind">Part 5</a>, T5'], ['Ratios in modeling and forecasting earnings', '<a href="#ra-ind">Part 5</a>, T6, P5']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027.',
    },
    defs: { ROE: ['Return on equity', ''], NI: ['Net income', ''], EBT: ['Earnings before tax', ''], EBIT: ['Earnings before interest and tax', ''], DSO: ['Days of sales outstanding', 'How long customers take to pay.'], DOH: ['Days of inventory on hand', ''] },
    symbols: [[T`\text{ROE}`, 'ROE'], ['ROE', 'ROE'], ['EBIT', 'EBIT'], ['EBT', 'EBT'], ['DSO', 'DSO'], ['DOH', 'DOH'], ['NI', 'NI']],
    terms: [['conglomerate', 'A company active in several unrelated industries.'], ['marketable securities', 'Short-term securities that can be sold quickly.'], ['capital adequacy', 'Whether a bank has enough own capital for its risks.'], ['value at risk', 'The loss exceeded only with a small given probability.'], ['occupancy rate', 'Rooms sold divided by rooms available.'], ['strict terms', 'Short payment period, high penalty for delay.'], ['working capital', 'Current assets minus current liabilities.'], ['preferred dividends', 'Dividends on preferred shares, paid before common ones.']],
  });
})();
