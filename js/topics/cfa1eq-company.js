/* CFA Level I · Equity Investments · Reading 43: Company Analysis: Past and Present
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace } = KT.tools;

  function vizBe(root) {
    const f = frame(root, 'Fixed and variable costs: where does profit start?', 'A bicycle factory. Set the price, the variable cost per bicycle and the yearly fixed cost.');
    const p = slider(f.ctr, { label: 'Price', min: 300, max: 800, step: 10, value: 500, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Variable cost per piece', min: 100, max: 450, step: 10, value: 300, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Fixed cost (thousand)', min: 0, max: 3000, step: 50, value: 1200, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Quantity sold (thousand)', min: 0, max: 20, step: 0.5, value: 9, format: n1 }, upd);
    function upd() {
      const m = p.value - v.value, be = m > 0 ? c.value / m : NaN, O = x => x * m - c.value, Q = q.value, X = [0, 20], hi = Math.max(20 * p.value, 20 * v.value + c.value) * 1.04;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 20], label: 'Quantity (thousand)', format: an }, y: { domain: [0, hi], label: 'Thousand euros', format: an }, legend: [{ label: 'Revenue', color: C1 }, { label: 'Total cost', color: C2 }, { label: 'Fixed cost', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x * p.value]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, c.value + x * v.value]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, c.value]), color: MUTED, width: 2, dash: '6 4' }, { type: 'segment', from: [Q, c.value + Q * v.value], to: [Q, Q * p.value], width: 6, color: O(Q) >= 0 ? C3 : C2 }, ...(be <= 20 ? [{ type: 'points', data: [[be, be * p.value]], color: C4, r: 8 }] : [])] });
      f.out.innerHTML = `<span>Contribution margin: <b>${n0(m)}</b> per piece</span><span>Break-even: <b>${m > 0 ? n1(be) + ' thousand' : 'never'}</b></span><span>Operating profit: <b>${n0(O(Q))}</b> thousand</span>`;
      explain(f.calc, [
        ['Contribution margin: what one more bicycle adds to covering fixed costs.', T`${p.value} - ${v.value} = ${m}`],
        [m > 0 ? 'Break-even quantity:' : 'Each piece loses money, so no quantity can help.', m > 0 ? T`\frac{${c.value}}{${m}} = ${F(be, 1)}\ \text{thousand}` : null],
        ['Operating profit:', T`${F(Q, 1)}\cdot ${FP(m, 0)} - ${c.value} = ${F(O(Q), 0)}`],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Operating and financial leverage', 'Sales now: 100 pieces at 10. Total cost of operation is 800, interest 40. For simplicity there is no tax. Set how much of the cost is fixed, and what happens to sales.');
    const x = slider(f.ctr, { label: 'Fixed part of operating costs', min: 0, max: 0.9, step: 0.05, value: 0.5, format: p0 }, upd);
    const i = slider(f.ctr, { label: 'Interest', min: 0, max: 150, step: 5, value: 40, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Change in quantity', min: -0.3, max: 0.3, step: 0.01, value: -0.12, format: p0 }, upd);
    function upd() {
      const X = 800 * x.value, V = 800 - X, O = z => (1000 - V) * (1 + z) - X, o0 = 200, o1 = O(g.value), n0_ = o0 - i.value, n1_ = o1 - i.value, dol = (1000 - V) / 200, dfl = 200 / n0_, k = 90 / Math.max(300, o1, 200);
      const b = (l, a, z, c) => ({ label: l, w: Math.abs(z) * k, color: z < 0 ? C2 : c, text: n0(z) });
      f.plot.innerHTML = bars([b('Operating profit before', 0, o0, MUTED), b('Operating profit after', 0, o1, C1), b('Net profit before', 0, n0_, MUTED), b('Net profit after', 0, n1_, C4)]);
      f.out.innerHTML = `<span>Sales: <b>${p0(g.value)}</b></span><span>Operating profit: <b>${p0(o1 / o0 - 1)}</b></span><span>Net profit: <b>${p0(n1_ / n0_ - 1)}</b></span>`;
      explain(f.calc, [
        ['Contribution margin in total: revenue minus variable cost.', T`1000 - ${F(V, 0)} = ${F(1000 - V, 0)}`],
        ['Degree of operating leverage:', T`DOL = \frac{${F(1000 - V, 0)}}{${F(1000 - V, 0)} - ${F(X, 0)}} = ${F(dol)}`],
        ['Degree of financial leverage:', T`DFL = \frac{200}{200 - ${i.value}} = ${F(dfl)}`],
        ['Change in net profit: the three are multiplied.', T`${P(g.value, 0)}\cdot ${F(dol)}\cdot ${F(dfl)} = ${P(g.value * dol * dfl, 0)}`],
        ['The two kinds of leverage strengthen each other. A company with large fixed costs should be careful with loans.', null],
      ]);
    }
    upd();
  }

  function vizShare(root) {
    const f = frame(root, 'Where does growth come from: market or market share?', 'The market is worth 5,000 million, the company sells for 600.');
    const g = slider(f.ctr, { label: 'Growth of the market', min: -0.2, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'New market share', min: 0.04, max: 0.2, step: 0.0025, value: 0.115, format: p1 }, upd);
    function upd() {
      const M = 5000 * (1 + g.value), R = M * s.value, a = 600 * g.value, b = R - 600 - a, k = 90 / Math.max(R, 600);
      f.plot.innerHTML = bars([{ label: 'Revenue now', w: 600 * k, color: MUTED, text: '600' }, { label: 'Effect of the market', off: Math.min(600, 600 + a) * k, w: Math.abs(a) * k, color: a >= 0 ? C3 : C2, text: (a >= 0 ? '+' : '') + n0(a) }, { label: 'Effect of market share', off: Math.min(600 + a, R) * k, w: Math.abs(b) * k, color: b >= 0 ? C3 : C2, text: (b >= 0 ? '+' : '') + n0(b) }, { label: 'Revenue next year', w: R * k, color: C1, text: n0(R) }]);
      f.out.innerHTML = `<span>Growth of the company: <b>${p1(R / 600 - 1)}</b></span><span>Growth of the market: <b>${p0(g.value)}</b></span>`;
      explain(f.calc, [
        ['Present market share:', T`\frac{600}{5000} = 12\%`],
        ['New market and new revenue:', T`5000\cdot ${F(1 + g.value)} = ${F(M, 0)},\qquad ${F(M, 0)}\cdot ${P(s.value, 2)} = ${F(R, 0)}`],
        ['If its market share had not changed, it would have grown by this much:', T`600\cdot ${P(g.value, 0)} = ${F(a, 0)}`],
        ['The rest comes from the change in market share:', T`${F(R, 0)} - 600 - ${FP(a, 0)} = ${F(b, 0)}`],
        [R > 600 && s.value < 0.12 ? 'Revenue grows, and yet the company is losing ground. Management will talk about the former only.' : 'A change in market share shows what customers think of the company.', null],
      ]);
    }
    upd();
  }

  function vizRoic(root) {
    const f = frame(root, 'Is value being created?', 'Operating profit 120 before tax, tax rate 25%. Set how much capital this needed, and what the capital costs.');
    const c = slider(f.ctr, { label: 'Invested capital', min: 300, max: 2000, step: 50, value: 800, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Cost of capital (WACC)', min: 0.04, max: 0.16, step: 0.005, value: 0.09, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Debt within capital', min: 0, max: 0.7, step: 0.05, value: 0.3, format: p0 }, upd);
    function upd() {
      const N = 90, r = N / c.value, e = N - c.value * w.value, ni = (120 - c.value * d.value * 0.06) * 0.75, roe = ni / (c.value * (1 - d.value)), k = 90 / Math.max(r, w.value, roe);
      f.plot.innerHTML = bars([{ label: 'ROIC', w: r * k, color: C1, text: p1(r) }, { label: 'Cost of capital', w: w.value * k, color: MUTED, text: p1(w.value) }, { label: 'ROE (with 6% interest)', w: roe * k, color: C4, text: p1(roe) }]);
      f.out.innerHTML = `<span>Economic profit: <b>${n1(e)}</b></span><span>${e >= 0 ? 'Value is being created' : 'Value is being destroyed, although there is an accounting profit'}</span>`;
      explain(f.calc, [
        ['Operating profit after tax:', T`120\cdot 0.75 = 90`],
        ['Return on invested capital:', T`\frac{90}{${c.value}} = ${P(r, 1)}`],
        ['Economic profit: what remains above the cost of capital.', T`90 - ${c.value}\cdot ${P(w.value, 1)} = ${F(e, 1)}`],
        ['ROE also contains the effect of leverage:', T`\frac{(120 - ${F(c.value * d.value, 0)}\cdot 6\%)\cdot 0.75}{${F(c.value * (1 - d.value), 0)}} = ${P(roe, 1)}`],
        ['ROIC does not depend on the ratio of debt, so it suits comparison of operations.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq/company',
    kicker: 'CFA Level I · Equity Investments · Reading 43',
    title: 'Company Analysis: Past and Present',
    lead: 'Before anyone tells what a company will be worth, they have to understand what it lives on. Who pays, for what, and why to them? Which costs remain if nobody buys? This chapter is the detective work before forecasting: from the business model to capital structure.',
    tex: T`\text{operating profit} = Q\cdot\htmlClass{c-beta}{(P - VC)} - \htmlClass{c-prem}{FC}`,
    legend: [['c-beta', 'contribution margin per piece'], ['c-prem', 'fixed costs']],
    story: [
      ['co-rep', '<rect x="30" y="6" width="60" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 18 H80 M40 28 H72" stroke="currentColor" stroke-width="3"/><path d="M40 48 L52 40 L62 44 L80 32" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'The report', 'What goes into it?'],
      ['co-bm', '<circle cx="60" cy="32" r="12" fill="var(--hero-accent)"/><circle cx="20" cy="16" r="8" fill="currentColor"/><circle cx="20" cy="48" r="8" fill="currentColor"/><circle cx="100" cy="16" r="8" fill="currentColor"/><circle cx="100" cy="48" r="8" fill="currentColor"/><path d="M28 18 L48 28 M28 46 L48 36 M72 28 L92 18 M72 36 L92 46" stroke="currentColor" stroke-width="3"/>', 'Business model', 'What does it live on?'],
      ['co-cost', '<path d="M12 56 L108 10" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 40 L108 22" stroke="currentColor" stroke-width="3"/><path d="M12 6 V58 H112" fill="none" stroke="currentColor" stroke-width="2"/>', 'Revenue and costs', 'Leverage in operation'],
      ['co-cap', '<rect x="14" y="14" width="34" height="42" fill="none" stroke="currentColor" stroke-width="3"/><rect x="72" y="14" width="34" height="18" fill="var(--hero-accent)"/><rect x="72" y="36" width="34" height="20" fill="currentColor"/><path d="M52 34 H68" stroke="currentColor" stroke-width="3"/>', 'Capital', 'Is it worth what it costs?'],
    ],
    secs: [
      ['co-theory', 'Theory', 'Theory: first understand, then calculate', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Business model</b><p>To whom, what, through which channel, for how much, and with whose help.</p></div>
<div><b>Revenue driver</b><p>What revenue can be broken down into: price, volume, shops, users.</p></div>
<div><b>Pricing power</b><p>Prices can be raised without losing customers.</p></div>
<div><b>Contribution margin</b><p>Price minus variable cost.</p></div>
<div><b>Operating leverage</b><p>Because of fixed costs profit moves more than sales.</p></div>
<div><b>Financial leverage</b><p>Because of interest net profit moves more than operating profit.</p></div>
<div><b>Economies of scale</b><p>A larger quantity reduces cost per unit.</p></div>
<div><b>Economies of scope</b><p>Several products together are cheaper than separately.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1930s Benjamin Graham demanded that a share should be examined as if one wanted to buy the whole company. His pupil <b>Warren Buffett</b> later added a simple question: could a rich and determined competitor take this company’s customers away? If the answer is yes, today’s profit does not tell much about tomorrow’s. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: numbers are consequences</h3>
<p>The income statement tells <i>how much</i> the company earned. The business model tells <i>why</i>. Whoever knows only the former can only prolong a line. Whoever knows the latter also sees when the line will break.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Costs can be divided into fixed and variable.</b> Only for a given period: in the long run rent and staff change as well.</p>
<p><b>2. Price and unit cost do not depend on quantity.</b> The break-even formula assumes this. In reality large quantities can often be sold only at a discount.</p>
<p><b>3. Accounting categories suit us.</b> By accounting rules research is an operating cost, by logic an investment. The analyst may regroup it.</p>
<p><b>4. The past is informative.</b> After a change of strategy, a merger or a crisis, less so.</p>
</div>`],
      ['co-rep', 'The research report', 'What does a company research report contain?', T`
<div class="compare">
<div><b>First report (initiating coverage)</b><p>Recommendation, target price, legal notices · reasons · description of the company · industry and competitive position · financial analysis and model · valuation · ESG factors · risks upwards and downwards.</p></div>
<div><b>Subsequent reports</b><p>Recommendation and why it has changed · analysis of new information: fact against expectation · changes in valuation · changes in risks.</p></div>
</div>
<p>An internal report may be shorter, even oral. One for outside distribution is subject to legal requirements.</p>`],
      ['co-bm', 'Business model', 'Finding the business model', T`
<ol class="steps">
<li><b>What does it sell?</b><p>Product, service, or a mixture of them. What need does it meet?</p></li>
<li><b>To whom?</b><p>One large buyer or a million small ones? The power of customers depends on this.</p></li>
<li><b>Through which channel?</b><p>Own shop, distributor, internet.</p></li>
<li><b>At what price and terms?</b><p>One-off, subscription, licence, razor and blades. Payment in advance or afterwards?</p></li>
<li><b>From whom does it buy, on whom does it depend?</b><p>Can the supplier be replaced?</p></li>
</ol>
<deal bm>
<table class="t"><tr><th>Source of information</th><th>Example</th><th>Watch out</th></tr>
<tr><td><b>The company</b></td><td>annual report, presentations, conference call</td><td>presents itself in a good light</td></tr>
<tr><td><b>Third party, public</b></td><td>statistics, press, social media</td><td>quality varies</td></tr>
<tr><td><b>Third party, paid</b></td><td>databases, research reports</td><td>others read it too</td></tr>
<tr><td><b>Own research</b></td><td>survey, visits to shops, interviews</td><td>expensive, but unique</td></tr></table>`],
      ['co-rev', 'Revenue', 'Revenue drivers and pricing power', T`
<viz share>
<div class="compare">
<div><b>Bottom-up</b><p>Price × volume, by products, segments, regions. For example shops × revenue per shop.</p></div>
<div><b>Top-down</b><p>GDP growth, market size × market share. Usually both are used, one as a check on the other.</p></div>
</div>
<table class="t"><tr><th></th><th>Strong competition</th><th>Weak competition</th></tr>
<tr><td>Product</td><td>uniform, many substitutes</td><td>differentiated, few substitutes</td></tr>
<tr><td>Entry</td><td>easy</td><td>difficult</td></tr>
<tr><td>Customers</td><td>not loyal, switching is free</td><td>loyal, switching is expensive</td></tr>
<tr><td>Price</td><td>price taker</td><td>pricing power: value-based price, price discrimination</td></tr>
<tr><td>Return</td><td>near the cost of capital, except for the lowest-cost producer</td><td>may be permanently above it</td></tr></table>
<div class="box key"><p><b>How do we recognize pricing power in the numbers?</b> If costs rise and the margin does not fall, while volume holds. <b>Commoditization</b> is the opposite: products become alike, companies imitate each other, margins melt.</p></div>
<div class="box warn"><p><b>How large is the market?</b> Matter of definition. For a cinema chain the market may be cinema tickets, or all evening entertainment. By the former it has 30%, by the latter 2%.</p></div>`],
      ['co-cost', 'Costs, working capital', 'Operating profitability and working capital', T`
<viz be>
<p>Costs can be classified in three ways: by <b>relationship with output</b> (fixed, variable), by <b>nature</b> (wages, energy, material), by <b>function</b> (cost of sales, selling, administration).</p>
<viz lev>
<details class="derive"><summary>Where does the formula of DOL come from?</summary>
<p>If quantity grows by the ratio $g$, profit grows by $gQ(P - VC)$, since fixed cost does not change. As a proportion of profit:</p>
$$\frac{gQ(P-VC)}{Q(P-VC) - FC}\quad\Rightarrow\quad DOL = \frac{Q(P-VC)}{Q(P-VC) - FC}$$
<p>Near the break-even point the denominator is almost zero, so DOL is enormous: a small change in sales can multiply profit or wipe it out.</p></details>
<div class="fgrid">
<div class="fcard"><span class="flabel">Gross profit</span><p>revenue − cost of sales</p></div>
<div class="fcard"><span class="flabel">EBITDA</span><p>gross profit − operating expenses (without depreciation)</p></div>
<div class="fcard"><span class="flabel">EBIT</span><p>EBITDA − depreciation and amortization</p></div>
</div>
<p>All three divided by revenue give the margin. Compare them with the industry: competition usually sets profitability for all at once.</p>
<div class="compare">
<div><b>Economies of scale</b><p>Fixed cost is spread over more pieces, and a larger buyer gets a better price from suppliers.</p></div>
<div><b>Economies of scope</b><p>Several divisions share one human resources department, one warehouse, one brand.</p></div>
</div>
<h3>Working capital</h3>
<p>Cash conversion cycle = days of inventory + days of receivables − days of payables. The longer it is, the more money is tied up. The other measure is net working capital / revenue. If it is <b>negative</b>, suppliers and customers paying in advance finance the operation.</p>`],
      ['co-cap', 'Investment, capital', 'Capital investments and capital structure', T`
<viz roic>
<div class="compare">
<div><b>Sources of capital</b><p>Operating cash flow, new debt, new shares, sale of assets.</p></div>
<div><b>Uses of capital</b><p>Liquid reserves, tangible and intangible assets, debt repayment, dividends, share buybacks.</p></div>
</div>
<ul><li><b>Evaluating investments:</b> has the company earned at least the required return on them in the long run? Compare ROIC with the cost of capital, for several years.</li>
<li><b>Evaluating capital structure:</b> leverage ratios, coverage ratios, DFL. Do the opportunities outweigh the risk?</li></ul>
$$DFL = \frac{\%\Delta\,\text{net income}}{\%\Delta\,\text{operating profit}} = \frac{EBIT}{EBIT - \text{interest}}$$
<p>Unlevered measures: ROA, ROIC. Containing leverage: ROE. The two together show whether profit comes from good operation or from loans.</p>`],
      ['co-prac', 'In practice', 'One week with a coffee chain', T`
<ol class="steps">
<li><b>Monday: business model</b><span class="who">annual report, three visits</span><p>420 own cafés, 180 franchised. 60% of guests use the loyalty app and pay into it in advance: an interest-free loan.</p></li>
<li><b>Tuesday: revenue</b><span class="who">bottom-up</span><p>Cafés × guests a day × spending. Growth of 11%: 6 points from new cafés, 4 from prices, 1 from guests.</p></li>
<li><b>Wednesday: pricing power</b><span class="who">five years</span><p>Coffee beans have become 40% dearer, gross margin has fallen by only 1 point. This is pricing power.</p></li>
<li><b>Thursday: costs</b><span class="who">notes</span><p>Rents and basic staff make up 65%: DOL is 3.1. If guests are 5% fewer, operating profit falls by 15%.</p></li>
<li><b>Friday: capital</b><span class="who">model</span><p>One café costs 400 thousand and brings 70 thousand after tax: ROIC of 17.5%, against a cost of capital of 9%. Growth creates value.</p></li>
<li><b>The question she writes at the end</b><span class="who">report</span><p>“Where will the 900th café be, and will it also bring 17.5%?”</p></li>
</ol>`],
    ],
    deals: {
      bm: { w: 720, h: 270, aria: 'Business model of a printer manufacturer', nodes: { M: { x: 360, y: 130, label: 'Printer maker', sub: 'razor and blades', kind: 'me', w: 165 }, S: { x: 100, y: 60, label: 'Chip supplier', sub: 'only two in the world', w: 170 }, A: { x: 100, y: 205, label: 'Assembly plant', sub: 'can be replaced', w: 150 }, R: { x: 610, y: 60, label: 'Retail chain', sub: 'large, bargains', w: 145 }, U: { x: 610, y: 205, label: 'User', sub: 'tied by the cartridge', w: 160 } },
        edges: [{ from: 'S', to: 'M', label: 'chip', color: 'c2' }, { from: 'A', to: 'M', label: 'assembly', color: 'c1' }, { from: 'M', to: 'R', label: 'printers', color: 'c1' }, { from: 'U', to: 'M', label: 'cartridges', color: 'c3' }],
        caption: 'The company earns nothing on printers. The profit comes from cartridges, sold directly for years at a margin of 60%. The question for the analyst is therefore not how many printers are sold, but how long they are used, and how good the imitations are.' },
    },
    viz: { be: vizBe, lev: vizLev, share: vizShare, roic: vizRoic },
    qa: [
      ['What are the main elements of a company’s business model, and where do we find information about them?', 'What it sells, to whom, through which channels, at what prices and terms, and on which suppliers and partners it depends. Together these determine revenues, costs and working capital. Sources are the company’s own publications, publicly available third-party material, paid databases and reports, and our own research such as surveys. The company’s own information is the most detailed but not neutral, so it should be checked against at least one independent source.', ['products, customers, channels, pricing, suppliers', 'four sources', 'verify']],
      ['How can pricing power be judged?', 'Qualitatively from market structure: differentiated products, few substitutes, high switching costs, barriers to entry and loyal customers indicate it. Quantitatively from the behaviour of margins: if costs rise and the company can raise prices without losing volume, margins stay stable. In a price-taking industry returns approach the cost of capital in the long run, except for the producer with the lowest costs. Falling margins and growing imitation signal commoditization.', ['market structure', 'margin stability', 'price takers', 'commoditization']],
      ['What is operating leverage, and what does it depend on?', 'It shows by how many percent operating profit changes if sales change by one percent. It comes from fixed costs: the greater their proportion, the stronger the effect in both directions. Its formula is total contribution margin divided by operating profit. It is not constant: it is very high near the break-even point and approaches one as volume grows. For cyclical companies with high operating leverage profit fluctuates strongly, therefore they can bear less debt.', ['% change', 'fixed costs', 'contribution / profit', 'depends on level', 'both directions']],
      ['Compare economies of scale and economies of scope.', 'Economies of scale mean that the unit cost of one product falls as its quantity grows, because fixed costs are spread over more units and purchasing is on better terms. Economies of scope arise if producing several products together is cheaper than separately, since they share resources such as distribution or administration. The first favours growth of one business line, the second diversification. Both can also turn into their opposite if the organization becomes too complicated.', ['quantity', 'variety', 'shared costs', 'examples']],
      ['How do you evaluate a company’s capital investments and capital structure?', 'For investments the question is whether they earn at least the cost of capital in the long run. For this I compare return on invested capital with the weighted average cost of capital for several years; the difference times capital is economic profit. For capital structure I examine leverage and coverage ratios, the degree of financial leverage and the stability of profit. A high ROE with a low ROIC shows that return comes mainly from debt.', ['ROIC vs WACC', 'several years', 'leverage, coverage, DFL', 'ROE vs ROIC']],
    ],
    probs: [
      ['Break-even and DOL', 'A company sells 40,000 units at 25. Variable cost 15, fixed cost 250,000. Calculate operating profit, the break-even quantity and DOL. What happens if sales fall by 12%?', [
        ['Operating profit', T`$$40\,000\cdot 10 - 250\,000 = 150\,000$$`],
        ['Break-even', T`$$\frac{250\,000}{10} = 25\,000$$`],
        ['DOL', T`$$\frac{400\,000}{150\,000} = 2.67$$`],
        ['−12% in sales', T`$$2.67\cdot(-12\%) = -32\%\ \Rightarrow\ 102\,000$$`]]],
      ['Double leverage', 'The previous company pays 50,000 interest. What is DFL, and by how much does pretax profit fall if sales fall by 12%?', [
        ['DFL', T`$$\frac{150}{150 - 50} = 1.5$$`],
        ['Total leverage', T`$$2.67\cdot 1.5 = 4.0$$`],
        ['Fall in profit', T`$$4.0\cdot(-12\%) = -48\%$$`],
        ['Check', T`$$102 - 50 = 52,\qquad \frac{52}{100} - 1 = -48\%$$`]]],
      ['Market share', 'Industry revenue has grown from 8.0 to 8.8 billion, the company’s from 640 to 672 million. How much did it grow, and is that good?', [
        ['Growth', T`$$\frac{672}{640} - 1 = 5\%,\qquad \frac{8.8}{8.0} - 1 = 10\%$$`],
        ['Market share', T`$$8.0\%\ \to\ 7.64\%$$`],
        ['Revenue lost', T`$$8800\cdot 8\% - 672 = 32\ \text{million}$$`],
        ['Interpretation', 'Growing, but losing ground to competitors.']]],
      ['ROIC and economic profit', 'Two companies: A with EBIT 90, capital 600; B with EBIT 200, capital 2,000. Tax rate 20%, cost of capital 9% for both. Which one creates value?', [
        ['A', T`$$\frac{72}{600} = 12\%,\qquad 72 - 54 = +18$$`],
        ['B', T`$$\frac{160}{2000} = 8\%,\qquad 160 - 180 = -20$$`],
        ['Interpretation', 'B earns more than twice as much, and yet destroys value: the capital could earn 9% elsewhere at the same risk.']]],
    ],
    mcq: [
      ['An element of the first research report but not usually of an update:', ['recommendation', 'detailed description of the company and industry', 'change in valuation'], 1, 'In an update only what is new appears.'],
      ['Revenue broken down into number of shops and revenue per shop is:', ['a bottom-up approach', 'a top-down approach', 'variance analysis'], 0, 'It starts from the company’s own units.'],
      ['Which company is a price taker?', ['Wheat farmer', 'Patented drug maker', 'Luxury watchmaker'], 0, 'Uniform product, many sellers.'],
      ['In an industry of price takers long-run returns above the cost of capital can be earned by:', ['everyone', 'the lowest-cost producer', 'the company with the most debt'], 1, 'If it can keep its cost advantage.'],
      ['Price 80, variable cost 50, fixed cost 600,000. Break-even quantity:', ['7,500', '12,000', '20,000'], 2, T`$600\,000/30$.`],
      ['Contribution margin in total 500, fixed cost 300. DOL:', ['1.67', '2.5', '0.4'], 1, T`$500/(500-300)$.`],
      ['With a DOL of 3 and sales falling by 5% operating profit:', ['falls by 5%', 'falls by 15%', 'rises by 15%'], 1, 'Leverage works downwards too.'],
      ['A company converts all rents into a share of revenue. Its operating leverage:', ['rises', 'falls', 'does not change'], 1, 'Fixed cost has become variable.'],
      ['Two brands share one warehouse and one sales team. This is:', ['economies of scale', 'economies of scope', 'commoditization'], 1, 'Several products, shared costs.'],
      ['Negative net working capital means that:', ['the operation is financed by suppliers and customers', 'the company is bankrupt', 'inventories are too large'], 0, 'Typical of supermarkets.'],
      ['EBIT 300, interest 100. DFL:', ['1.5', '3.0', '0.67'], 0, T`$300/200$.`],
      ['Which ratio is independent of leverage?', ['ROE', 'ROIC', 'EPS'], 1, 'Its numerator is before interest, its denominator is all capital.'],
    ],
    sum: {
      formulas: [
        ['operating profit', T`$Q(P - VC) - FC$`, ''],
        ['break-even quantity', T`$\dfrac{FC}{P - VC}$`, 'if the contribution margin is positive'],
        ['DOL', T`$\dfrac{Q(P-VC)}{Q(P-VC) - FC} = \dfrac{\%\Delta\,\text{operating profit}}{\%\Delta\,\text{sales}}$`, 'depends on present volume'],
        ['DFL', T`$\dfrac{EBIT}{EBIT - \text{interest}} = \dfrac{\%\Delta NI}{\%\Delta EBIT}$`, 'with a constant tax rate'],
        ['market share', T`$\dfrac{\text{company’s revenue}}{\text{market size}}$`, 'the definition of the market matters'],
        ['ROIC', T`$\dfrac{EBIT(1-t)}{\text{invested capital}}$`, 'compare with WACC'],
      ],
      mistakes: [['Calling a company successful because its revenue is growing.', 'Compare with the market.'], ['Treating DOL as constant.', 'It decreases farther from break-even.'], ['Judging operation by ROE.', 'It contains leverage. Use ROIC.'], ['Mixing up economies of scale and scope.', 'Quantity or variety.'], ['“Accounting profit is positive, so value is created.”', 'Only if it exceeds the cost of capital.']],
      terms: [['contribution margin', 'what a unit adds to covering fixed costs'], ['pricing power', 'dearer without losing customers'], ['commoditization', 'products become alike'], ['switching cost', 'cost of changing supplier'], ['economic profit', 'profit above the cost of capital'], ['initiating coverage', 'first report on a company'], ['price discrimination', 'different customers, different prices']],
      goals: [['Elements of a research report', '<a href="#co-rep">Part 1</a>'], ['Business model', '<a href="#co-bm">Part 2</a>, T1'], ['Revenue, drivers, pricing power', '<a href="#co-rev">Part 3</a>, T2, P3'], ['Operating profitability and working capital', '<a href="#co-cost">Part 4</a>, T3, T4, P1'], ['Capital investments and capital structure', '<a href="#co-cap">Part 5</a>, T5, P2, P4']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The Equity topic of 2027 has been rebuilt; its company analysis modules are in separate chapters.',
    },
    defs: { Q: ['Quantity sold', ''], P: ['Price per unit', ''], VC: ['Variable cost per unit', ''], FC: ['Total fixed cost', ''], DOL: ['Degree of operating leverage', ''], DFL: ['Degree of financial leverage', ''], EBIT: ['Operating profit', 'Before interest and tax.'] },
    symbols: [['DOL', 'DOL'], ['DFL', 'DFL'], ['EBIT', 'EBIT'], ['VC', 'VC'], ['FC', 'FC'], ['Q', 'Q'], ['P', 'P']],
    terms: [['razor and blades', 'The device is cheap, what has to be replaced is expensive.'], ['franchised', 'Run by someone else under the company’s name for a fee.'], ['ESG', 'Environmental, social and governance factors.'], ['price taker', 'Sells at the market price, has no influence on it.'], ['segments', 'Business units reported separately.'], ['cost of capital', 'The return expected on average by lenders and owners.'], ['coverage ratios', 'How many times profit covers interest.'], ['variance analysis', 'Comparing plan with fact, item by item.']],
  });
})();
