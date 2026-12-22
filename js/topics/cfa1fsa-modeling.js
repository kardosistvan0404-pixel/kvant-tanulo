/* CFA Level I · Financial Statement Analysis · Reading 38: Introduction to Financial Statement Modeling
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, ap, bars, table, linspace } = KT.tools;

  function vizPro(root) {
    const f = frame(root, 'Next year’s statements from one growth rate', 'A maker of garden furniture this year: revenue 1,000; COGS 60%; overheads 220, of which 120 fixed; interest 20; tax 25%; working capital 15% of revenue; depreciation 50.');
    const g = slider(f.ctr, { label: 'Revenue growth', min: -0.2, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'COGS in percent of revenue', min: 0.5, max: 0.7, step: 0.005, value: 0.6, format: p1 }, upd);
    const x = slider(f.ctr, { label: 'Capital expenditure', min: 0, max: 200, step: 5, value: 70, format: n0 }, upd);
    function upd() {
      const row = (R, cg) => { const C = R * cg, O = 120 + 0.1 * R, E = R - C - O, B = E - 20, t = Math.max(0, B * 0.25); return [R, C, O, E, 20, t, B - t]; };
      const A = row(1000, 0.6), N = row(1000 * (1 + g.value), c.value), wc = 0.15 * (N[0] - 1000), cf = N[6] + 50 - wc - x.value, L = ['Revenue', 'Cost of goods sold', 'Overheads', 'Operating profit', 'Interest', 'Tax', 'Net income'];
      f.plot.innerHTML = table(['', 'This year', 'Next year', 'Change'], [...L.map((q, i) => [q, n0(A[i]), n0(N[i]), A[i] ? p1(N[i] / A[i] - 1) : '']), ['Cash after investment', '', n0(cf), '']], [3, 6]);
      f.out.innerHTML = `<span>Operating margin: <b>${p1(N[3] / N[0])}</b> (now 18.0%)</span><span>${cf >= 0 ? 'Freely available' : 'To be borrowed'}: <b>${n0(Math.abs(cf))}</b></span>`;
      explain(f.calc, [
        ['Revenue:', T`1000\cdot ${F(1 + g.value)} = ${F(N[0], 0)}`],
        ['Overheads: a fixed part plus 10% of revenue.', T`120 + 0.1\cdot ${F(N[0], 0)} = ${F(N[2], 0)}`],
        ['Net income:', T`(${F(N[0], 0)} - ${F(N[1], 0)} - ${F(N[2], 0)} - 20)${N[3] - 20 > 0 ? T`\cdot 0.75` : ''} = ${F(N[6], 1)}`],
        ['Growth needs working capital:', T`15\%\cdot(${F(N[0], 0)} - 1000) = ${F(wc, 1)}`],
        ['Cash: net income + depreciation − working capital − capital expenditure.', T`${F(N[6], 1)} + 50 - ${FP(wc, 1)} - ${x.value} = ${F(cf, 1)}`],
        ['Because of the fixed overheads operating profit moves more strongly than revenue.', null],
      ]);
    }
    upd();
  }

  function vizPass(root) {
    const f = frame(root, 'Who pays for the dearer coffee?', 'A café chain sells 1,000 cups (thousand) at 4.00. The ingredients cost 1.60 per cup, other costs are 1,400.');
    const c = slider(f.ctr, { label: 'Increase in ingredient cost per cup', min: -0.6, max: 1.2, step: 0.05, value: 0.4, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'Price increase', min: -0.15, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Price elasticity of demand', min: -3, max: 0, step: 0.1, value: -1.2, format: n1 }, upd);
    function upd() {
      const Q = 1000 * (1 + e.value * p.value), pr = 4 * (1 + p.value), k = 1.6 + c.value, R = Q * pr, G = Q * (pr - k), O = G - 1400, w = x => Math.max(0, x) / 45;
      f.plot.innerHTML = bars([{ label: 'Revenue', w: w(R), color: C1, text: n0(R) }, { label: 'Gross profit', w: w(G), color: C5, text: n0(G) }, { label: 'Operating profit', w: w(Math.abs(O)), color: O >= 0 ? C3 : C2, text: n0(O) }, { label: 'Operating profit before', w: w(1000), color: MUTED, text: '1,000' }]);
      f.out.innerHTML = `<span>Gross margin: <b>${p1(G / R)}</b> (was 60.0%)</span><span>Operating margin: <b>${p1(O / R)}</b> (was 25.0%)</span>`;
      explain(f.calc, [
        ['Quantity sold after the price increase:', T`1000\cdot\big(1 + ${FP(e.value, 1)}\cdot ${FP(p.value)}\big) = ${F(Q, 0)}`],
        ['Revenue:', T`${F(Q, 0)}\cdot ${F(pr)} = ${F(R, 0)}`],
        ['Gross profit:', T`${F(Q, 0)}\cdot(${F(pr)} - ${F(k)}) = ${F(G, 0)}`],
        ['Operating profit:', T`${F(G, 0)} - 1400 = ${F(O, 0)}`],
        ['Try a price increase of 10% with zero elasticity and a cost increase of 0.40: the profit in euros does not change, but both margins fall, because the same profit is divided by greater revenue.', null],
      ]);
    }
    upd();
  }

  function vizForce(root) {
    const f = frame(root, 'Five forces, one pressure', 'Give each force a mark from 1 (weak) to 5 (strong). A strong force takes profit away from the industry.');
    const N = ['Threat of substitutes', 'Rivalry', 'Power of suppliers', 'Power of customers', 'Threat of new entrants'], V = [4, 5, 4, 3, 3], S = N.map((q, i) => slider(f.ctr, { label: q, min: 1, max: 5, step: 1, value: V[i], format: n0 }, upd));
    const W = ['price: customers switch to something else', 'price and costs: price war, advertising', 'costs: inputs become dearer', 'price: large buyers demand discounts', 'price: newcomers push prices down'];
    function upd() {
      const v = S.map(s => s.value), a = v.reduce((x, y) => x + y, 0) / 5, j = v.indexOf(Math.max(...v));
      f.plot.innerHTML = bars(v.map((x, i) => ({ label: N[i], w: x * 20, color: x > 3 ? C2 : x === 3 ? C4 : C3, text: String(x) })));
      f.out.innerHTML = `<span>Average pressure: <b>${n1(a)}</b></span><span>Outlook: <b>${a >= 3.7 ? 'low margins, close to the cost of capital' : a >= 2.5 ? 'average margins' : 'lasting high margins are possible'}</b></span>`;
      explain(f.calc, [
        ['Average (our own simple scale, not an official formula):', T`\frac{${v.join(' + ')}}{5} = ${F(a, 1)}`],
        [`Strongest force: ${N[j].toLowerCase()}. It affects ${W[j]}.`, null],
        ['In the model this becomes a number: for example gross margin does not grow, or falls by half a point a year.', null],
      ]);
    }
    upd();
  }

  function vizCyc(root) {
    const f = frame(root, 'Where in the cycle are we standing?', 'Operating profit of a cement maker follows a seven-year cycle around a slowly growing trend.');
    const s = slider(f.ctr, { label: 'Today (year)', min: 0, max: 7, step: 0.5, value: 2, format: an }, upd);
    const h = slider(f.ctr, { label: 'Forecast horizon (years)', min: 1, max: 8, step: 0.5, value: 2, format: an }, upd);
    function upd() {
      const tr = t => 100 * 1.02 ** t, y = t => tr(t) * (1 + 0.45 * Math.sin(2 * Math.PI * t / 7)), xs = linspace(0, 15, 200), a = s.value, b = a + h.value, m = linspace(a, b, 60).map(y).reduce((x, z) => x + z, 0) / 60, n = linspace(a, b, 60).map(tr).reduce((x, z) => x + z, 0) / 60, e = m / n - 1;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 15], label: 'Year', format: an }, y: { domain: [40, 195], label: 'Operating profit', format: an }, legend: [{ label: 'Actual path', color: C1 }, { label: 'Normalized (mid-cycle)', color: C3 }], series: [{ type: 'area', data: xs.filter(t => t >= a && t <= b).map(t => [t, y(t)]), color: C4, base: 40, opacity: 0.18 }, { type: 'line', data: xs.map(t => [t, tr(t)]), color: C3, width: 2.5, dash: '6 4' }, { type: 'line', data: xs.map(t => [t, y(t)]), color: C1, width: 3 }, { type: 'vline', value: a, color: C4 }, { type: 'vline', value: b, color: C4 }] });
      f.out.innerHTML = `<span>Average over the horizon: <b>${n1(m)}</b></span><span>Mid-cycle: <b>${n1(n)}</b></span><span>Error: <b>${p0(e)}</b></span>`;
      explain(f.calc, [
        ['Average profit in the shaded period:', T`${F(m, 1)}`],
        ['Average of the trend in the same period:', T`${F(n, 1)}`],
        ['By this much would we over- or underestimate the company if we took these years as typical:', T`\frac{${F(m, 1)}}{${F(n, 1)}} - 1 = ${P(e, 0)}`],
        [Math.abs(e) < 0.05 ? 'The horizon covers about a full cycle, so good and bad years cancel each other.' : 'The horizon is too short for this cycle. Either lengthen it, or use normalized earnings.', null],
      ]);
    }
    upd();
  }

  function vizTv(root) {
    const f = frame(root, 'How much of the value lies beyond the horizon?', 'Free cash flow in the first year is 50, and grows by 6% until the end of the horizon. After that comes the constant growth rate.');
    const n = slider(f.ctr, { label: 'Horizon (years)', min: 1, max: 15, step: 1, value: 5, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Growth for ever', min: 0, max: 0.05, step: 0.0025, value: 0.02, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Discount rate', min: 0.06, max: 0.14, step: 0.0025, value: 0.09, format: p2 }, upd);
    function upd() {
      let pv = 0, cf = 50; for (let t = 1; t <= n.value; t++) { cf = 50 * 1.06 ** (t - 1); pv += cf / (1 + r.value) ** t; }
      const tv = G => cf * (1 + G) / (r.value - G), d = (1 + r.value) ** n.value, A = tv(g.value) / d, V = pv + A, up = pv + tv(Math.min(g.value + 0.005, r.value - 0.002)) / d, k = 100 / Math.max(V, up);
      f.plot.innerHTML = bars([{ label: 'Years of the horizon', w: pv * k, color: C1, text: n0(pv) }, { label: 'Terminal value (today)', off: pv * k, w: A * k, color: C4, text: n0(A) }, { label: 'Total if growth is +0.5 point', w: up * k, color: MUTED, text: n0(up) }]);
      f.out.innerHTML = `<span>Value: <b>${n0(V)}</b></span><span>Share of the terminal value: <b>${p0(A / V)}</b></span><span>+0.5 point of growth: <b>+${p1(up / V - 1)}</b></span>`;
      explain(f.calc, [
        ['Cash flow in the last year of the horizon:', T`50\cdot 1.06^{${n.value - 1}} = ${F(cf, 1)}`],
        ['Terminal value at the end of the horizon:', T`\frac{${F(cf, 1)}\cdot(1 + ${F(g.value, 4)})}{${F(r.value, 4)} - ${F(g.value, 4)}} = ${F(tv(g.value), 0)}`],
        ['Its present value:', T`\frac{${F(tv(g.value), 0)}}{${F(1 + r.value, 4)}^{${n.value}}} = ${F(A, 0)}`],
        ['Total:', T`${F(pv, 0)} + ${F(A, 0)} = ${F(V, 0)}`],
        ['The greater part of the value is usually in the terminal value, so the greatest care is needed there. The cash flow in it must be mid-cycle.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fsa/modeling',
    kicker: 'CFA Level I · Financial Statement Analysis · Reading 38',
    title: 'Introduction to Financial Statement Modeling',
    lead: 'The price of a share depends on what will happen, but reports only tell what has happened. A financial model is the bridge between the two: a table in which each assumption about the future becomes a number, and the numbers have to agree with one another. This chapter shows how it is built, and which errors of human thinking distort it.',
    tex: T`\text{forecast} = \htmlClass{c-beta}{\text{past ratios}} + \htmlClass{c-prem}{\text{reasoned changes}}`,
    legend: [['c-beta', 'starting point'], ['c-prem', 'the analyst’s true work']],
    story: [
      ['mo-pro', '<path d="M14 12 H66 M14 24 H66 M14 36 H66 M14 48 H66" stroke="currentColor" stroke-width="4"/><path d="M78 12 H106 M78 24 H106 M78 36 H106 M78 48 H106" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="5 4"/>', 'The model', 'Eight steps'],
      ['mo-bias', '<circle cx="60" cy="26" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 44 V56 H68 V44" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 24 C54 14 60 34 70 22" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Biases', 'Errors of our own head'],
      ['mo-comp', '<circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><path d="M60 6 V18 M60 58 V46 M22 32 H46 M98 32 H74 M30 10 L50 24" stroke="currentColor" stroke-width="4"/>', 'Competition, inflation', 'Can the price be raised?'],
      ['mo-hor', '<path d="M8 40 C24 10 36 10 50 34 S 78 58 92 30 L110 22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M78 8 V58" stroke="var(--hero-accent)" stroke-width="4"/>', 'Horizon', 'How far ahead?'],
    ],
    secs: [
      ['mo-theory', 'Theory', 'Theory: an organized way of being wrong', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Pro forma statement</b><p>Forecast income statement, balance sheet and cash flow.</p></div>
<div><b>Sales-based model</b><p>Everything starts from revenue. Most items are in proportion to it.</p></div>
<div><b>SG&amp;A</b><p>Selling, general and administrative costs: overheads.</p></div>
<div><b>Fixed and variable cost</b><p>The first does not follow revenue, the second does.</p></div>
<div><b>Forecast horizon</b><p>The period that we work out year by year.</p></div>
<div><b>Terminal value</b><p>Value at the end of the horizon of everything that comes afterwards.</p></div>
<div><b>Normalized earnings</b><p>Profit in the middle of the cycle, without one-off effects.</p></div>
<div><b>Pricing power</b><p>The ability to raise prices without losing many customers.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The first popular spreadsheet program, VisiCalc, appeared in 1979. Its inventor, Dan Bricklin, had the idea as a business school student, when an error on the blackboard forced the professor to recalculate a whole table by hand. Since then a model has been a matter of minutes, and the danger has become the opposite: so easy to build that nobody questions its assumptions. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: assumptions made visible</h3>
<p>The purpose of a model is not a precise number. The purpose is that every assumption can be <b>seen</b>, <b>questioned</b> and <b>changed</b>. If the forecast fails, we can find out which assumption was wrong. This cannot be done with “I feel that the share will rise”.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Past proportions remain.</b> A good starting point, but a turning point (new technology, regulation, recession) breaks it.</p>
<p><b>2. Items are related to revenue.</b> Not all of them are. Fixed costs, interest and depreciation follow other laws.</p>
<p><b>3. The three statements agree.</b> If the balance sheet does not balance, there is an error in the logic, not only in the arithmetic.</p>
<p><b>4. The forecaster is neutral.</b> We are not. This is why biases have their own section here.</p>
</div>`],
      ['mo-pro', 'Building the model', 'A sales-based pro forma model in eight steps', T`
<viz pro>
<ol class="steps">
<li><b>Revenue</b><span class="who">market size · market share, trend, or GDP</span><p>The most important assumption: everything else hangs on it.</p></li>
<li><b>Cost of goods sold</b><span class="who">percent of revenue</span><p>Or in more detail, taking account of strategy and competition.</p></li>
<li><b>Overheads (SG&amp;A)</b><span class="who">fixed + variable</span><p>Head office costs hardly move, sales commissions follow revenue.</p></li>
<li><b>Financing costs</b><span class="who">debt · interest rate</span><p>Changes if large investments or a new capital structure come.</p></li>
<li><b>Tax</b><span class="who">effective and cash rate</span><p>By country, taking account of deferred tax.</p></li>
<li><b>Balance sheet</b><span class="who">from turnover days</span><p>Receivables, inventories and payables follow from the income statement.</p></li>
<li><b>Capital expenditure and fixed assets</b><span class="who">maintenance + growth</span><p>Opening value + purchases − depreciation.</p></li>
<li><b>Cash flow statement</b><span class="who">from the previous two</span><p>It shows how much has to be borrowed. This changes interest, so we return to step 4.</p></li>
</ol>`],
      ['mo-bias', 'Analysts’ biases', 'Behavioural biases of analysts and their remedies', T`
<table class="t"><tr><th>Bias</th><th>What happens?</th><th>Remedy</th></tr>
<tr><td><b>Overconfidence</b></td><td>we believe too much in our own work, our confidence interval is too narrow. Especially when we differ from everyone else</td><td>record and evaluate past errors, ask for criticism, scenarios, wider interval</td></tr>
<tr><td><b>Illusion of control</b></td><td>we overestimate what can be influenced: ever more variables, ever more “experts”. An overfitted model works badly on new data</td><td>only variables with proven explanatory power, only relevant experts, a simple model</td></tr>
<tr><td><b>Conservatism (anchoring)</b></td><td>we correct our old forecast too little on fresh news, especially on bad news</td><td>regular review of errors, a flexible, simple model</td></tr>
<tr><td><b>Representativeness</b></td><td>we put the company into a known box on the basis of superficial similarity, and forget the <b>base rate</b></td><td><b>outside view</b>: how did similar companies usually do? Together with the inside view</td></tr>
<tr><td><b>Confirmation</b></td><td>we look for what supports us, and ignore what contradicts</td><td>read those with the opposite opinion, ask uninvolved colleagues, do not accept management’s words at face value</td></tr></table>
<div class="box key"><p><b>Example of the base rate:</b> a start-up plans to double its revenue for ten years. Inside view: “the product is brilliant”. Outside view: of a thousand firms hardly any have ever done this. The truth is usually nearer to the latter.</p></div>`],
      ['mo-comp', 'Competition and prices', 'Five forces, and costs under inflation', T`
<viz force>
<div class="compare">
<div><b>More pricing power, if…</b><p>there is no good substitute, switching is costly, there are few competitors, customers are many and small, entry is difficult.</p></div>
<div><b>Less pricing power, if…</b><p>there are many rivals, high fixed costs and exit barriers, slow growth, uniform products, a few large customers.</p></div>
</div>
<p><b>Power of suppliers</b> acts on costs: if there are few of them, they take the greater part of the value added.</p>
<h3>Rising input prices</h3>
<viz pass>
<ul><li><b>Protection:</b> futures or fixed-price contracts (only delay the effect), own source of raw materials (vertical integration), replacing the input (gas for oil).</li>
<li><b>Temporary</b> increase: other costs can be cut, for example advertising. For a <b>lasting</b> one this is not a solution.</li>
<li><b>Who raises prices first?</b> Whoever is quick loses volume. Whoever is slow loses margin, but may win market share.</li>
<li>With <b>elastic</b> demand a price increase reduces total revenue.</li></ul>
<div class="box warn"><p><b>Frequent question:</b> if the increase in cost is passed on completely in money and volume does not fall, profit in euros is unchanged, but <b>every margin falls</b>.</p></div>`],
      ['mo-hor', 'Forecast horizon', 'How far ahead, and what comes after?', T`
<viz cyc>
<ul><li><b>Holding period:</b> if a portfolio turns over 25% a year, it holds a share for four years on average, so the horizon is four years.</li>
<li><b>Cyclical company:</b> long enough to include the middle of the cycle.</li>
<li><b>Acquisition, restructuring:</b> until its effect becomes visible.</li>
<li>Sometimes the <b>employer</b> prescribes it.</li></ul>
<h3>Beyond the horizon: terminal value</h3>
<viz tv>
<div class="compare">
<div><b>With a multiple</b><p>For example 14 times earnings. A historical average is right only if growth and required return will also be like in the past.</p></div>
<div><b>With discounted cash flow</b><p>Normalized cash flow and constant growth. Small changes in growth cause large changes in value.</p></div>
</div>
<div class="box warn"><p><b>Turning points:</b> economic environment, phase of the cycle, regulation, technology. A model drawing on past trends will not signal them. This is where the analyst has to think.</p></div>`],
      ['mo-prac', 'In practice', 'A model for a chain of gyms in one week', T`
<ol class="steps">
<li><b>Monday: revenue</b><span class="who">analyst</span><p>Not “+8%”, but: 120 gyms + 10 new · members · monthly fee. Every factor can be checked separately.</p></li>
<li><b>Tuesday: costs</b><span class="who">notes</span><p>Rents and wages are mostly fixed. If membership falls by 5%, profit falls by 20%.</p></li>
<li><b>Wednesday: balance sheet and cash</b><span class="who">model</span><p>A new gym costs 2 million. With ten a year a loan of 9 million is needed, and interest rises.</p></li>
<li><b>Thursday: outside view</b><span class="who">data of 12 foreign chains</span><p>On average new gyms reach planned membership in 30 months, not in 18. She lowers the forecast.</p></li>
<li><b>Friday morning: devil’s advocate</b><span class="who">colleague</span><p>“What if home training stays?” A new scenario: −15% members.</p></li>
<li><b>Friday afternoon: result</b><span class="who">one page</span><p>Value per share: 18 in the bad case, 27 in the base case, 34 in the good one. Price: 26. No buy recommendation.</p></li>
<li><b>In a year</b><span class="who">calendar entry</span><p>Compare the forecast with facts, and write down where the error was.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { pro: vizPro, force: vizForce, pass: vizPass, cyc: vizCyc, tv: vizTv },
    qa: [
      ['Describe the steps in building a sales-based pro forma model.', 'First revenue has to be estimated from market growth and share, a trend or GDP. Then cost of goods sold as a percentage of revenue, overheads split into a fixed and a variable part, financing costs from debt and interest rates, and tax with the effective and cash rates. The balance sheet follows: working capital from turnover, fixed assets from capital expenditure and depreciation. Finally the cash flow statement is derived from the two. If it shows a shortage, debt and interest have to be corrected as well.', ['revenue first', 'costs', 'balance sheet', 'cash flow last', 'circular link']],
      ['Which biases distort analysts’ forecasts, and what can be done?', 'Overconfidence: too narrow intervals; remedied by reviewing errors and by scenarios. Illusion of control: too complicated models; remedied by simple models with proven variables. Conservatism: slow reaction to news; remedied by a flexible model and regular review. Representativeness: neglecting the base rate; remedied by the outside view. Confirmation bias: one-sided search for information; remedied by seeking opposing opinions. A common remedy is recording forecasts and comparing them with facts.', ['five biases', 'remedy for each', 'track record']],
      ['How do the five forces affect prices and costs in the model?', 'Strong substitutes, strong rivalry, powerful customers and easy entry limit prices, so margin cannot be expected to grow. Powerful suppliers raise costs. If all five are weak, the company can keep profits above its cost of capital for a long time, so a longer period of high margin may be assumed. There is no formula: the analyst turns the judgement into an assumption, for example half a point lower gross margin a year.', ['price side', 'cost side', 'duration of profits', 'judgement to number']],
      ['How would you model the effect of a lasting rise in raw material prices?', 'I would first examine what share of costs is affected, and whether there is hedging or own supply, since these delay or reduce the effect. Then I estimate how much of the rise can be passed on, depending on the elasticity of demand and the behaviour of competitors. If elasticity is high, volume falls. With complete passing on in money terms profit does not change, but margins do fall. In the case of a lasting increase, cutting advertising is not a solution. I would calculate at least two scenarios.', ['exposure and hedging', 'pass-through', 'elasticity', 'margin effect']],
      ['How do you choose a forecast horizon for a cyclical company?', 'The horizon must include the middle of the cycle, so that present unusually good or bad results do not distort the estimate. The terminal value has to be based on normalized, mid-cycle earnings. The holding period of the investor, expected effects of acquisitions, and the employer’s rule also matter. If the horizon ends at a peak, terminal value multiplies a temporary profit for ever, which is one of the most expensive modelling errors.', ['mid-cycle', 'normalized earnings', 'holding period', 'terminal value risk']],
    ],
    probs: [
      ['Pro forma income statement', 'Revenue 800, expected growth 12%. COGS 58% of revenue. Overheads: 90 fixed + 8% of revenue. Debt 250 at 6%. Tax rate 25%. Calculate net income.', [
        ['Revenue', T`$$800\cdot 1.12 = 896$$`],
        ['COGS and overheads', T`$$519.7,\qquad 90 + 71.7 = 161.7$$`],
        ['Operating profit', T`$$896 - 519.7 - 161.7 = 214.6$$`],
        ['Net income', T`$$(214.6 - 15)\cdot 0.75 = 149.7$$`]]],
      ['Balance sheet from days', 'Next year’s revenue 1,460, COGS 876. DSO 45 days, DOH 60, days of payables 40 (on COGS). Working capital this year 280. How much cash is tied up by growth?', [
        ['Receivables', T`$$1460\cdot\frac{45}{365} = 180$$`],
        ['Inventories', T`$$876\cdot\frac{60}{365} = 144$$`],
        ['Payables', T`$$876\cdot\frac{40}{365} = 96$$`],
        ['Working capital', T`$$180 + 144 - 96 = 228$$`],
        ['Change', T`$$228 - 280 = -52$$ It falls, so 52 is released. We must ask whether these days are realistic.`]]],
      ['Passing on inflation', 'A company sells 500 units at 40. Unit cost 24, overheads 5,000. Unit cost rises by 3. Compare (a) price +3, volume unchanged; (b) price +5%, volume −8%.', [
        ['Now', T`$$500\cdot 16 = 8000,\quad 40\%;\qquad 3000,\quad 15\%$$`],
        ['(a)', T`$$500\cdot(43 - 27) = 8000,\quad \frac{8000}{21\,500} = 37.2\%;\qquad \frac{3000}{21\,500} = 14.0\%$$`],
        ['(b)', T`$$460\cdot(42 - 27) = 6900,\quad \frac{6900}{19\,320} = 35.7\%;\qquad \frac{1900}{19\,320} = 9.8\%$$`],
        ['Interpretation', 'In (a) profit in money is unchanged, yet the margins fall. In (b) profit also falls by more than a third.']]],
      ['Terminal value', 'Cash flow in year 5 is 80. Discount rate 10%, growth afterwards 3%. What is the present value of the terminal value, and how much does it change with 4%?', [
        ['3%', T`$$\frac{80\cdot 1.03}{0.07} = 1177,\qquad \frac{1177}{1.1^5} = 731$$`],
        ['4%', T`$$\frac{80\cdot 1.04}{0.06} = 1387,\qquad \frac{1387}{1.1^5} = 861$$`],
        ['Change', T`$$\frac{861}{731} - 1 = +17.8\%$$ One point of growth assumed “for ever”.`]]],
      ['Normalized earnings', 'Operating profit of a machine maker over a full cycle: 60, 95, 120, 105, 70, 30. Revenue now: 1,100; average of the cycle 1,000. The present year is the third one. What is the normalized margin and profit?', [
        ['Average profit', T`$$\frac{60 + 95 + 120 + 105 + 70 + 30}{6} = 80$$`],
        ['Normalized margin', T`$$\frac{80}{1000} = 8\%$$`],
        ['Normalized profit at present size', T`$$1100\cdot 8\% = 88$$`],
        ['Interpretation', 'This year’s 120 is the peak. Whoever puts it into the terminal value overestimates by 36%.']]],
    ],
    mcq: [
      ['The first step of a sales-based model is estimating:', ['capital expenditure', 'revenue', 'tax'], 1, 'Most other items are tied to it.'],
      ['Which statement is completed last?', ['Income statement', 'Balance sheet', 'Cash flow statement'], 2, 'It is derived from the other two.'],
      ['An analyst gives a very narrow interval for the forecast, although earlier ones were often wrong. This is:', ['overconfidence', 'conservatism', 'confirmation bias'], 0, 'Underestimating one’s own error.'],
      ['Putting more and more variables into the model without better results is a sign of:', ['representativeness', 'illusion of control', 'conservatism'], 1, 'Complexity gives only the feeling of control.'],
      ['Someone hardly changes the forecast after a bad quarterly report. This is:', ['conservatism bias', 'overconfidence', 'representativeness'], 0, 'Anchored to the old number.'],
      ['The remedy for base-rate neglect is:', ['the outside view', 'a more detailed model', 'more talks with management'], 0, 'How did similar companies do?'],
      ['A company has more pricing power if:', ['switching costs are high', 'exit barriers are high', 'a few customers buy most of the output'], 0, 'Customers stay even at a higher price.'],
      ['Unit cost rises by 2, and price also by 2, volume is unchanged. Gross margin:', ['rises', 'falls', 'does not change'], 1, 'The same gross profit is divided by greater revenue.'],
      ['With a price elasticity of −2 a price increase of 5%:', ['raises revenue', 'lowers revenue', 'does not affect revenue'], 1, 'Volume falls by about 10%.'],
      ['A portfolio turns over 20% a year. The suitable horizon by holding period:', ['2 years', '5 years', '20 years'], 1, T`$1/0.2 = 5$ years.`],
      ['The terminal value of a cyclical company should be based on:', ['this year’s earnings', 'peak earnings', 'normalized earnings'], 2, 'Mid-cycle, without temporary effects.'],
      ['Using the historical average P/E for the terminal value assumes that:', ['growth and required return will be like in the past', 'the company does not grow', 'interest rates fall'], 0, 'Otherwise a different multiple would be right.'],
    ],
    sum: {
      formulas: [
        ['forecast cost', T`$\text{fixed} + \text{percent}\cdot \text{revenue}$`, 'not everything is variable'],
        ['receivables from days', T`$\text{revenue}\cdot\dfrac{DSO}{365}$`, 'inventory and payables with COGS'],
        ['volume after a price change', T`$Q(1 + \varepsilon\cdot \Delta p\%)$`, 'elasticity is negative'],
        ['terminal value', T`$\dfrac{CF_n(1+g)}{r - g}$`, 'still has to be discounted'],
        ['holding period', T`$\dfrac{1}{\text{portfolio turnover}}$`, 'one possible horizon'],
      ],
      mistakes: [['Treating overheads as fully proportional to revenue.', 'The fixed part magnifies changes in profit.'], ['Leaving out the working capital need of growth.', 'Profit may grow while cash runs out.'], ['Basing terminal value on the peak year.', 'Normalize.'], ['Seeing safety in complexity.', 'A simple model is easier to check.'], ['“We passed on the cost, so the margin has not changed.”', 'Profit in money has not, the percentage has fallen.']],
      terms: [['pro forma', 'forecast statement'], ['base rate', 'frequency in the whole group'], ['inside / outside view', 'from the company’s own features / from similar companies'], ['overfitting', 'learning the noise of the past'], ['anchoring', 'sticking to the first number'], ['terminal value', 'value at the end of the horizon'], ['normalized earnings', 'mid-cycle profit'], ['inflection point', 'where the future departs from the past'], ['vertical integration', 'the company is its own supplier']],
      goals: [['Development of a sales-based pro forma model', '<a href="#mo-pro">Part 1</a>, T1, P1, P2'], ['Behavioural factors and remedies', '<a href="#mo-bias">Part 2</a>, T2'], ['Competitive position, prices and costs', '<a href="#mo-comp">Part 3</a>, T3'], ['Forecasting under inflation or deflation', '<a href="#mo-comp">Part 3</a>, T4, P3'], ['Forecast horizon and projections beyond it', '<a href="#mo-hor">Part 4</a>, T5, P4, P5']],
      note: '<b>Which year is your exam?</b> The Financial Statement Analysis readings are the same in 2026 and 2027. The five forces are discussed in detail in the chapter on industry analysis.',
    },
    defs: {},
    symbols: [],
    terms: [['confidence interval', 'The range in which the result falls with a given probability.'], ['elasticity', 'By how many percent quantity changes if the price changes by 1%.'], ['switching costs', 'What it costs a customer to change supplier.'], ['exit barriers', 'Reasons why a company cannot leave an industry easily.'], ['vertical integration', 'The company produces its own inputs.'], ['base rate', 'How frequent it is in the whole group.'], ['futures', 'Contracts that fix a price today for later.'], ['devil’s advocate', 'Someone whose task is to argue against us.'], ['value added', 'Value of the output minus purchased inputs.']],
  });
})();
