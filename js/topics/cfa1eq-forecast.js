/* CFA Level I · Equity Investments · Reading 45: Company Analysis: Forecasting
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace } = KT.tools;

  function vizBase(root) {
    const f = frame(root, 'Convergence to the base rate', 'A company now grows by the rate set. The industry has grown by 4% a year on average for decades. Every year part of the difference disappears.');
    const g = slider(f.ctr, { label: 'Growth now', min: -0.1, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Disappears per year', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Horizon (years)', min: 1, max: 10, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const G = t => 0.04 + (g.value - 0.04) * (1 - k.value) ** t, X = [], R = [100], S = [100]; for (let t = 1; t <= 10; t++) { R.push(R[t - 1] * (1 + G(t))); S.push(S[t - 1] * (1 + g.value)); } for (let t = 0; t <= 10; t++) X.push([t, G(t)]);
      const N = n.value;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 10], label: 'Year', format: an }, y: { domain: [Math.min(-0.12, g.value - 0.02), 0.55], label: 'Growth', format: p0 }, legend: [{ label: 'Converging', color: C1 }, { label: 'Constant (historical)', color: C2 }, { label: 'Base rate', color: MUTED }], series: [{ type: 'hline', value: 0.04, color: MUTED }, { type: 'line', data: [[0, g.value], [10, g.value]], color: C2, width: 2.5, dash: '6 4' }, { type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[N, G(N)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Growth in year ${N}: <b>${p1(G(N))}</b></span><span>Revenue then: <b>${n0(R[N])}</b> (now 100)</span><span>With constant growth: <b>${n0(S[N])}</b></span>`;
      explain(f.calc, [
        ['Growth in the chosen year: base rate + what is left of the difference.', T`4\% + ${FP(g.value - 0.04)}\cdot ${F(1 - k.value)}^{${N}} = ${P(G(N), 1)}`],
        ['If growth remained like now:', T`100\cdot ${F(1 + g.value)}^{${N}} = ${F(S[N], 0)}`],
        ['Error of the simple prolongation:', T`\frac{${F(S[N], 0)}}{${F(R[N], 0)}} - 1 = ${P(S[N] / R[N] - 1, 0)}`],
        ['Convergence is a good approach for an established industry with many companies. For a cyclical or completely new industry it is not.', null],
      ]);
    }
    upd();
  }

  function vizRev(root) {
    const f = frame(root, 'Top-down and bottom-up: do they meet?', 'A pharmacy chain: 200 shops with 1.5 million revenue each, in a market of 2,500 million.');
    const g = slider(f.ctr, { label: 'Growth of the market', min: -0.05, max: 0.15, step: 0.005, value: 0.04, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Market share next year', min: 0.08, max: 0.18, step: 0.0025, value: 0.125, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Growth of existing shops', min: -0.1, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'New shops', min: 0, max: 60, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const A = 2500 * (1 + g.value) * s.value, B = 300 * (1 + l.value) + n.value * 0.75, d = B / A - 1, k = 90 / Math.max(A, B, 300);
      f.plot.innerHTML = bars([{ label: 'Now', w: 300 * k, color: MUTED, text: '300' }, { label: 'Top-down', w: A * k, color: C1, text: n0(A) }, { label: 'Bottom-up: old shops', w: 300 * (1 + l.value) * k, color: C4, text: n0(300 * (1 + l.value)) }, { label: 'Bottom-up: new shops', off: 300 * (1 + l.value) * k, w: n.value * 0.75 * k, color: C5, text: n1(n.value * 0.75) }]);
      f.out.innerHTML = `<span>Top-down: <b>${n0(A)}</b></span><span>Bottom-up: <b>${n0(B)}</b></span><span>Difference: <b>${p1(d)}</b></span>`;
      explain(f.calc, [
        ['Top-down: market × market share.', T`2500\cdot ${F(1 + g.value, 3)}\cdot ${P(s.value, 2)} = ${F(A, 1)}`],
        ['Bottom-up: existing shops + new ones, which are open for half a year on average.', T`200\cdot 1.5\cdot ${F(1 + l.value, 3)} + ${n.value}\cdot 0.75 = ${F(B, 1)}`],
        ['The plan of shops corresponds to this market share:', T`\frac{${F(B, 1)}}{${F(2500 * (1 + g.value), 0)}} = ${P(B / (2500 * (1 + g.value)), 1)}`],
        [Math.abs(d) < 0.03 ? 'The two agree well, so the assumptions are consistent.' : 'The two contradict each other. One of the assumptions has to be revised: from whom would the company take customers, or why would shops not fill up?', null],
      ]);
    }
    upd();
  }

  function vizWc(root) {
    const f = frame(root, 'From days to a balance sheet', 'Next year’s revenue 730, cost of sales 438. Set how many days we wait, and are waited for.');
    const a = slider(f.ctr, { label: 'Days of receivables (DSO)', min: 0, max: 120, step: 1, value: 50, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Days of inventory (DOH)', min: 0, max: 150, step: 1, value: 70, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Days of payables (DPO)', min: 0, max: 120, step: 1, value: 45, format: n0 }, upd);
    function upd() {
      const R = 2 * a.value, I = 1.2 * b.value, Y = 1.2 * c.value, W = R + I - Y, k = 90 / Math.max(R + I, Y, 100);
      f.plot.innerHTML = bars([{ label: 'Receivables', w: R * k, color: C1, text: n0(R) }, { label: 'Inventories', off: R * k, w: I * k, color: C5, text: n0(I) }, { label: 'Payables', w: Y * k, color: C3, text: n0(Y) }, { label: 'To be financed', off: W >= 0 ? Y * k : (R + I) * k, w: Math.abs(W) * k, color: W >= 0 ? C4 : C3, text: n0(W) }]);
      f.out.innerHTML = `<span>Working capital: <b>${n0(W)}</b></span><span>Compared with this year’s 120: <b>${W - 120 >= 0 ? '+' : '−'}${n0(Math.abs(W - 120))}</b></span>`;
      explain(f.calc, [
        ['Receivables:', T`${a.value}\cdot\frac{730}{365} = ${F(R, 0)}`],
        ['Inventories, from cost of sales:', T`${b.value}\cdot\frac{438}{365} = ${F(I, 0)}`],
        ['Payables, also from cost of sales:', T`${c.value}\cdot\frac{438}{365} = ${F(Y, 0)}`],
        ['Working capital:', T`${F(R, 0)} + ${F(I, 0)} - ${F(Y, 0)} = ${F(W, 0)}`],
        ['The change compared with this year reduces (or increases) cash flow.', null],
      ]);
    }
    upd();
  }

  function vizScen(root) {
    const f = frame(root, 'Three futures instead of one', 'Earnings per share in three scenarios. Set the probabilities; the base case gets the rest.');
    const a = slider(f.ctr, { label: 'Bad case: EPS', min: -4, max: 3, step: 0.1, value: 0.8, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Its probability', min: 0, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Good case: EPS', min: 3, max: 9, step: 0.1, value: 5, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Its probability', min: 0, max: 0.5, step: 0.05, value: 0.15, format: p0 }, upd);
    function upd() {
      const r = 1 - p.value - q.value, E = p.value * a.value + r * 3 + q.value * b.value, V = p.value * (a.value - E) ** 2 + r * (3 - E) ** 2 + q.value * (b.value - E) ** 2, s = Math.sqrt(V), w = x => Math.abs(x) * 10, c = (x, k) => x < 0 ? C2 : k;
      f.plot.innerHTML = bars([{ label: `Bad (${p0(p.value)})`, w: w(a.value), color: c(a.value, C4), text: n1(a.value) }, { label: `Base (${p0(r)})`, w: 30, color: C1, text: '3.0' }, { label: `Good (${p0(q.value)})`, w: w(b.value), color: C3, text: n1(b.value) }, { label: 'Expected value', w: w(E), color: c(E, MUTED), text: n2(E) }]);
      f.out.innerHTML = `<span>Expected EPS: <b>${n2(E)}</b></span><span>Standard deviation: <b>${n2(s)}</b></span><span>${E < 2.98 ? 'Risks are rather on the downside' : E > 3.02 ? 'Risks are rather on the upside' : 'Symmetric'}</span>`;
      explain(f.calc, [
        ['Probability of the base case:', T`1 - ${F(p.value)} - ${F(q.value)} = ${F(r)}`],
        ['Expected value:', T`${F(p.value)}\cdot ${FP(a.value, 1)} + ${F(r)}\cdot 3 + ${F(q.value)}\cdot ${F(b.value, 1)} = ${F(E)}`],
        ['Standard deviation:', T`\sqrt{${F(V)}} = ${F(s)}`],
        ['The expected value differs from the base case if the scenarios are not symmetric. Whoever publishes only the base case hides this.', null],
      ]);
    }
    upd();
  }

  function vizPpe(root) {
    const f = frame(root, 'Fixed assets rolled forward', 'Net fixed assets now: 500. Remaining useful life 10 years on average. Maintenance equals depreciation increased by inflation.');
    const i = slider(f.ctr, { label: 'Inflation of machine prices', min: 0, max: 0.12, step: 0.01, value: 0.04, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'Growth investment per year', min: 0, max: 100, step: 5, value: 30, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Part of maintenance carried out', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      let A = 500; const V = [[0, 500]], rows = []; for (let t = 1; t <= 5; t++) { const d = A / 10, x = d * (1 + i.value) * m.value; const o = A; A = A + x + g.value - d; V.push([t, A]); rows.push([o, d, x, A]); }
      const q = rows[0];
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 5], label: 'Year', format: an, ticks: [0, 1, 2, 3, 4, 5] }, y: { domain: [0, Math.max(700, A * 1.08)], label: 'Net fixed assets', format: an }, series: [{ type: 'hline', value: 500, color: MUTED }, { type: 'line', data: V, color: C1, width: 3 }, { type: 'points', data: V, color: C4, r: 6 }] });
      f.out.innerHTML = `<span>After five years: <b>${n0(A)}</b></span><span>Capital expenditure in year 1: <b>${n0(q[2] + g.value)}</b></span>`;
      explain(f.calc, [
        ['Depreciation in the first year:', T`\frac{500}{10} = 50`],
        ['Maintenance:', T`50\cdot ${F(1 + i.value)}\cdot ${F(m.value)} = ${F(q[2], 1)}`],
        ['Closing value: opening + maintenance + growth − depreciation.', T`500 + ${F(q[2], 1)} + ${g.value} - 50 = ${F(q[3], 1)}`],
        [m.value < 0.7 ? 'Cash flow looks excellent now, but the company is eating up its machines.' : 'Maintenance costs more than depreciation if prices rise, because depreciation is based on old prices.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1eq/forecast',
    kicker: 'CFA Level I · Equity Investments · Reading 45',
    title: 'Company Analysis: Forecasting',
    lead: 'A weather forecaster who said “20 degrees” every day would be right surprisingly often in a mild climate. The skill lies in knowing when to say something else. Company forecasts are similar: sometimes the past is enough, sometimes the industry average, sometimes management’s word, and sometimes none of them.',
    tex: T`\text{revenue} = \htmlClass{c-beta}{\text{market}\cdot\text{share}} = \htmlClass{c-prem}{\text{units}\cdot\text{revenue per unit}}`,
    legend: [['c-beta', 'top-down'], ['c-prem', 'bottom-up']],
    story: [
      ['fo-obj', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="13" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="5" fill="var(--hero-accent)"/>', 'What and how?', 'Objects and approaches'],
      ['fo-rev', '<path d="M60 6 V26 M52 18 L60 26 L68 18" stroke="currentColor" stroke-width="4" fill="none"/><path d="M60 58 V38 M52 46 L60 38 L68 46" stroke="var(--hero-accent)" stroke-width="4" fill="none"/><path d="M20 32 H100" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Revenue', 'From two directions'],
      ['fo-cost', '<rect x="14" y="14" width="24" height="42" fill="currentColor"/><rect x="48" y="26" width="24" height="30" fill="currentColor"/><rect x="82" y="38" width="24" height="18" fill="var(--hero-accent)"/>', 'Costs, balance sheet', 'What follows from what?'],
      ['fo-scen', '<path d="M12 32 H44 L106 10 M44 32 H106 M44 32 L106 54" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="44" cy="32" r="6" fill="var(--hero-accent)"/>', 'Scenarios', 'Not one future'],
    ],
    secs: [
      ['fo-theory', 'Theory', 'Theory: which past should we believe?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Forecast object</b><p>What we estimate: an item, a driver, a summary figure.</p></div>
<div><b>Driver</b><p>What moves an item, for example the number of shops.</p></div>
<div><b>Base rate</b><p>Long-term average of a group of similar companies.</p></div>
<div><b>Guidance</b><p>Management’s own published forecast, usually a range.</p></div>
<div><b>Discretionary forecast</b><p>The analyst’s own model or judgement.</p></div>
<div><b>Non-recurring item</b><p>One-off, to be treated separately.</p></div>
<div><b>Maintenance and growth investment</b><p>The former keeps up what exists, the latter adds to it.</p></div>
<div><b>Scenario</b><p>A consistent story with its numbers.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1880s <b>Francis Galton</b> noticed that tall parents’ children are on average less tall than their parents. He called this regression to the mean. The same happens to companies: today’s best are, ten years later, much nearer to the average. It is not that they get worse: part of their outstanding result was luck, and competition also does its work. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: choose the method to fit the company</h3>
<p>For a stable food manufacturer the past is good. For a fast-growing company among established ones the base rate is good. For costs under management’s control guidance is good. For a cyclical company or one being transformed only your own model remains. The error is usually not in the calculation, but in the choice of method.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. What we forecast is regularly published.</b> Otherwise we can never check whether we were right.</p>
<p><b>2. The driver itself is easier to forecast than the item.</b> If not, breaking it down only multiplies the errors.</p>
<p><b>3. The base rate is calculated from a relevant group and a long period.</b> Including at least one recession.</p>
<p><b>4. Management does not deceive.</b> Often it is deliberately cautious, so that it can later “beat” its own guidance.</p>
</div>`],
      ['fo-obj', 'Objects, approaches', 'What do we forecast, and in which way?', T`
<table class="t"><tr><th>Forecast object</th><th>Example</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>Items with clear drivers</b></td><td>shops × revenue per shop</td><td>explains, more accurate</td><td>a lot of drivers, a lot of work</td></tr>
<tr><td><b>Items without clear drivers</b></td><td>other income</td><td>quick: last year, or guidance</td><td>explains little</td></tr>
<tr><td><b>Summary measures</b></td><td>EPS, free cash flow</td><td>fastest</td><td>not transparent; good only if stable</td></tr>
<tr><td><b>Ad hoc items</b></td><td>expected fine, outcome of a lawsuit</td><td>counts what is not yet in the reports</td><td>very uncertain</td></tr></table>
<viz base>
<table class="t"><tr><th>Approach</th><th>Good for</th><th>Not good for</th></tr>
<tr><td><b>Historical results</b></td><td>mature, non-cyclical industry; immaterial items</td><td>cyclical company; change of strategy</td></tr>
<tr><td><b>Convergence to base rate</b></td><td>established industry with many companies; young firms becoming like the large ones</td><td>new or cyclical industry; dominant company (it is the average itself)</td></tr>
<tr><td><b>Management guidance</b></td><td>good record; items under control: costs, investments</td><td>cyclical revenue: management does not see the future either</td></tr>
<tr><td><b>Discretionary</b></td><td>when none of the above fits: survey, model, probabilities</td><td>needs the most work and discipline</td></tr></table>
<div class="box warn"><p><b>Do not take the middle of the guidance range automatically.</b> Management often gives low revenue and high cost ranges, so as to surprise positively. Look at how reality compared with them in earlier years.</p></div>
<p><b>Horizon:</b> the investor’s time horizon; for a cyclical company at least to the middle of the cycle; in the case of a transformation until its effects can be seen.</p>`],
      ['fo-rev', 'Revenue', 'Forecasting revenue', T`
<viz rev>
<div class="compare">
<div><b>Top-down</b><p>(1) Compared with GDP growth. (2) Market growth × market share.</p></div>
<div><b>Bottom-up</b><p>(1) Price × volume. (2) By products and segments. (3) By capacity: existing and new locations. (4) From balance sheet and yield: loans × interest, for a bank.</p></div>
</div>
<div class="box key"><p><b>Trap in wording:</b> “20% faster than GDP” with GDP growth of 5% means $5\%\cdot 1.2 = 6\%$, not 25%.</p></div>
<h3>Non-recurring items</h3>
<p>If management reports it separately (large one-off order, exchange gain), take it out, but check: whoever reports “one-off” items every year has recurring ones. If management does not report it, you have to decide. During the 2020–21 pandemic many believed that the leap in online shopping was permanent. Then a part of the customers returned to the shops, and those who had treated the leap as one-off were right.</p>
<p><b>Risk factors to be built in:</b> competition, cycle, inflation or deflation, technology. Not every one is important for each company.</p>`],
      ['fo-cost', 'Costs, working capital', 'Operating expenses and working capital', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Cost of sales</span>$$\small\text{revenue}\cdot(1 - \text{gross margin})$$<p>Examine prices of inputs, hedges, and competitors’ margins.</p></div>
<div class="fcard"><span class="flabel">Overheads (SG&amp;A)</span><p>Head office, research: fixed, grows with inflation. Selling and distribution: follows revenue.</p></div>
<div class="fcard"><span class="flabel">Working capital</span>$$\small\text{days}\cdot\frac{\text{revenue or COGS}}{365}$$</div>
</div>
<ul><li>Losing market share usually means a falling gross margin; a new product without competitors a rising one.</li>
<li>If the rise in costs is passed on in full, gross profit is the same in money, but the <b>margin falls</b>.</li>
<li>A <b>hedge</b> works in both directions: it protects against dearer inputs, but we do not gain from cheaper ones.</li>
<li>Reports usually give only operating margin by segment, not cost of sales.</li></ul>
<viz wc>`],
      ['fo-cap', 'Investment, capital', 'Capital investments and capital structure', T`
<viz ppe>
<ol class="steps">
<li><b>Maintenance</b><p>Starting point: historical depreciation, <b>increased by inflation</b>, since a new machine is dearer than the old one was.</p></li>
<li><b>Growth</b><p>From management’s plans: factories, shops, countries. It has to agree with the revenue forecast.</p></li>
<li><b>Depreciation</b><p>Net fixed assets / remaining useful life.</p></li>
<li><b>Capital structure</b><p>Target leverage ratios, borrowing needs from planned investment, conditions in loan contracts.</p></li>
</ol>`],
      ['fo-scen', 'Scenarios', 'Scenario analysis', T`
<viz scen>
<div class="compare">
<div><b>Sensitivity analysis</b><p>One input changes: what if the margin is one point lower?</p></div>
<div><b>Scenario analysis</b><p>A story: recession, <i>therefore</i> lower volume, <i>therefore</i> discounts, <i>therefore</i> worse margin.</p></div>
</div>
<p>Its advantage: it shows not only what is most likely, but also <b>how large the error may be</b>. It is most useful for companies in a cyclical, rapidly changing or strongly regulated environment. The scenarios can be weighted by probability, and the value calculated for each.</p>`],
      ['fo-prac', 'In practice', 'Forecast for a maker of heat pumps', T`
<ol class="steps">
<li><b>Which method?</b><span class="who">analyst</span><p>The past: growth of 40, 55 and −20%. No. Base rate: the industry is too new. Guidance: last year it was wrong by 30 points. Only her own model remains.</p></li>
<li><b>Drivers</b><span class="who">revenue</span><p>Number of houses renovated × share of heat pumps × market share × price.</p></li>
<li><b>Check from above</b><span class="who">top-down</span><p>By the model the company would have 45% market share in five years. Unrealistic with four large rivals. She reduces it to 22%.</p></li>
<li><b>Costs</b><span class="who">notes</span><p>Half the cost is copper and compressors; hedged only until June.</p></li>
<li><b>Investment</b><span class="who">management</span><p>New factory: 120 million, financed by a loan. Debt/EBITDA rises to 2.8; the covenant is 3.5.</p></li>
<li><b>Scenarios</b><span class="who">model</span><p>If state support ends: revenue −35%, EBITDA halved, debt/EBITDA 5.6. Covenant breached.</p></li>
<li><b>Conclusion</b><span class="who">report</span><p>“The base case is attractive, but in the bad one shareholders may lose almost everything. Position size accordingly: small.”</p></li>
</ol>`],
    ],
    deals: {},
    viz: { base: vizBase, rev: vizRev, wc: vizWc, scen: vizScen, ppe: vizPpe },
    qa: [
      ['What kinds of forecast objects are there, and when would you choose each?', 'Items with clear drivers, such as revenue from shops and sales per shop: this is the most accurate and explains the most. Items without clear drivers, which I estimate directly from the past or from guidance. Summary measures such as EPS, if they are stable and speed matters, although the result is less transparent. Finally ad hoc items not yet in the statements, such as an expected fine. What is worth breaking down depends on materiality and on the data available regularly.', ['drivers', 'direct', 'summary', 'ad hoc', 'materiality']],
      ['Compare the four approaches to forecasting.', 'Prolonging historical results is simple, and suits mature, non-cyclical companies. Convergence to the base rate assumes that the company approaches the industry average; it suits established industries with many participants. Management guidance contains inside knowledge, and is good mainly for items under its control, if its record is good. A discretionary forecast relies on the analyst’s own model, and is needed if the others fail: cyclical industry, transformation, no peers.', ['historical', 'base rate', 'guidance', 'discretionary', 'when each fails']],
      ['Why is it worth preparing both top-down and bottom-up revenue forecasts?', 'Because their errors are different. The bottom-up one knows the company’s details, but tends to add up optimistic plans without asking whether the market is large enough. The top-down one places the company in the economy, but does not see the new product. If the two differ considerably, an assumption is wrong: for example the shop plan implies a market share which could be gained only from strong competitors. Consistency makes both more credible.', ['different information', 'check consistency', 'implied market share']],
      ['How do you forecast operating costs and working capital?', 'I estimate cost of sales as a percentage of revenue, adjusted for expected input prices, hedging and competition. I split overheads: the fixed part grows with inflation, the variable part, such as sales commission, with revenue. I derive working capital from turnover days: receivables from revenue, inventories and payables from cost of sales. I compare results with the past and with competitors’ margins, and look for reasons for differences.', ['percentage of revenue', 'fixed vs variable', 'turnover days', 'peer check']],
      ['What is the use of scenario analysis compared with a single forecast?', 'A single number suggests certainty that does not exist. Scenarios give a range and show what depends on what: several inputs change together consistently with a story. It turns out for instance whether the company would breach a loan covenant in a recession, which cannot be seen from the average. By assigning probabilities we also get an expected value, which may differ from the base case if risks are asymmetric.', ['range', 'consistent story', 'tail risk', 'expected value vs base case']],
    ],
    probs: [
      ['Relative to GDP', 'Nominal GDP is expected to grow by 4.5%. The analyst thinks the company will grow 30% faster. Revenue now 260 million. What is the forecast?', [
        ['Growth rate', T`$$4.5\%\cdot 1.3 = 5.85\%$$`],
        ['Revenue', T`$$260\cdot 1.0585 = 275.2\ \text{million}$$`]]],
      ['Market share', 'Industry sales 900 million, company 108 million. The industry grows by 6%, market share rises by 1.5 points. How much does revenue grow?', [
        ['Present share', T`$$\frac{108}{900} = 12\%$$`],
        ['Next year', T`$$900\cdot 1.06\cdot 13.5\% = 128.8$$`],
        ['Growth', T`$$\frac{128.8}{108} - 1 = 19.3\%$$`]]],
      ['Passing on costs', 'Cost of sales is 40% of revenue, material makes up half of this. Material becomes 30% dearer, and the company passes the increase on in full with unchanged volume. What is the new gross margin?', [
        ['Increase per 100 of revenue', T`$$100\cdot 40\%\cdot 50\%\cdot 30\% = 6$$`],
        ['New revenue and cost', T`$$106,\qquad 46$$`],
        ['Gross margin', T`$$\frac{60}{106} = 56.6\%$$ instead of 60%`],
        ['Gross profit', '60, as before. Percentages fall, money does not.']]],
      ['Working capital', 'Forecast revenue 1,095, cost of sales 657. DSO 40, DOH 65, DPO 50. Working capital this year 135. What is the effect on cash flow?', [
        ['Receivables', T`$$40\cdot\frac{1095}{365} = 120$$`],
        ['Inventories', T`$$65\cdot\frac{657}{365} = 117$$`],
        ['Payables', T`$$50\cdot\frac{657}{365} = 90$$`],
        ['Effect', T`$$120 + 117 - 90 = 147,\qquad 147 - 135 = +12$$ Cash flow is lower by 12.`]]],
      ['Scenario value', 'Three scenarios: recession (30%) EPS 1.20 and P/E 9; base (50%) EPS 2.40 and P/E 13; boom (20%) EPS 3.00 and P/E 15. The price is 30. What is the expected value?', [
        ['Values', T`$$10.8,\qquad 31.2,\qquad 45.0$$`],
        ['Expected value', T`$$0.3\cdot 10.8 + 0.5\cdot 31.2 + 0.2\cdot 45 = 27.84$$`],
        ['Interpretation', 'By the base case the share is cheap (31.2 against 30), by the expected value it is expensive. In recession earnings and the multiple fall together.']]],
    ],
    mcq: [
      ['Forecasting EPS directly is an example of a:', ['driver-based item', 'summary measure', 'ad hoc item'], 1, 'It condenses several items.'],
      ['The outcome of a lawsuit not yet in the statements is a(n):', ['ad hoc item', 'base rate', 'summary measure'], 0, 'It has to be added separately.'],
      ['Prolonging historical results suits best:', ['a steelworks', 'a maker of toothpaste', 'a company changing its strategy'], 1, 'Mature and non-cyclical.'],
      ['For a company dominating its industry the base rate method:', ['is the best', 'is practically the same as prolonging the past', 'gives zero growth'], 1, 'The company itself makes up the average.'],
      ['Management guidance is the most reliable for:', ['the turning point of the cycle', 'next year’s capital expenditure', 'the actions of competitors'], 1, 'It is under its own control.'],
      ['GDP grows by 3%, the company “50% faster”. Its growth:', ['4.5%', '53%', '1.5%'], 0, T`$3\%\cdot 1.5$.`],
      ['Loans outstanding × average interest rate is a revenue forecast that is:', ['top-down', 'capacity based', 'yield based'], 2, 'Typical of banks.'],
      ['Which cost is mostly fixed?', ['Sales commission', 'Head office salaries', 'Raw material'], 1, 'The other two follow volume.'],
      ['Input prices fall and the company has fully hedged. Its gross margin:', ['rises', 'does not benefit from the fall', 'becomes zero'], 1, 'A hedge works in both directions.'],
      ['Forecast inventories are calculated from:', ['DOH and cost of sales', 'DSO and revenue', 'DPO and purchases'], 0, 'Inventories are recorded at cost.'],
      ['Maintenance investment under inflation compared with depreciation is usually:', ['lower', 'higher', 'equal'], 1, 'Replacement is dearer than the original was.'],
      ['Changing only the gross margin in the model is:', ['scenario analysis', 'sensitivity analysis', 'convergence'], 1, 'One input at a time.'],
    ],
    sum: {
      formulas: [
        ['top-down revenue', T`$\text{market}\cdot(1+g)\cdot\text{market share}$`, ''],
        ['compared with GDP', T`$g = g_{GDP}\cdot(1 + x)$`, '“x% faster” is a multiplier'],
        ['cost of sales', T`$\text{revenue}\cdot(1 - \text{gross margin})$`, ''],
        ['receivables', T`$DSO\cdot\dfrac{\text{revenue}}{365}$`, ''],
        ['inventories, payables', T`$\text{days}\cdot\dfrac{COGS}{365}$`, 'not revenue'],
        ['fixed assets', T`$\text{opening} + \text{purchases} - \text{depreciation}$`, 'net value'],
      ],
      mistakes: [['Prolonging the growth of a cyclical company from its peak year.', 'Use the full cycle.'], ['Taking the middle of the guidance range without checking.', 'Look at past accuracy and bias.'], ['Building an ever more detailed model.', 'Break down only what is material.'], ['Treating maintenance as equal to depreciation under inflation.', 'It is more.'], ['Forecasting growth without investment and working capital.', 'Growth costs money.']],
      terms: [['driver', 'what moves an item'], ['base rate', 'long-term average of similar ones'], ['guidance', 'management’s forecast'], ['discretionary', 'at the analyst’s discretion'], ['non-recurring', 'one-off'], ['variance analysis', 'plan against fact'], ['DPO', 'days of payables outstanding']],
      goals: [['Principles and approaches', '<a href="#fo-obj">Part 1</a>, T1, T2'], ['Forecasting revenues', '<a href="#fo-rev">Part 2</a>, T3, P1, P2'], ['Operating expenses and working capital', '<a href="#fo-cost">Part 3</a>, T4, P3, P4'], ['Capital investments and capital structure', '<a href="#fo-cap">Part 4</a>'], ['Scenario analysis', '<a href="#fo-scen">Part 5</a>, T5, P5']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. The Equity topic of 2027 has been rebuilt; its forecasting module is in a separate chapter. The basics of building a model are in <a href="#/cfa1fsa/modeling">Introduction to Financial Statement Modeling</a>.',
    },
    defs: { DSO: ['Days of sales outstanding', 'How long customers take to pay.'], DOH: ['Days of inventory on hand', ''], DPO: ['Days of payables outstanding', 'How long we take to pay.'], COGS: ['Cost of goods sold', ''] },
    symbols: [['DSO', 'DSO'], ['DOH', 'DOH'], ['DPO', 'DPO'], ['COGS', 'COGS']],
    terms: [['regression to the mean', 'Extreme values are usually followed by more average ones.'], ['covenant', 'Condition in a loan contract.'], ['hedge', 'Fixing a price in advance.'], ['nominal GDP', 'Value of production at current prices, together with inflation.'], ['EBITDA', 'Profit before interest, tax, depreciation and amortization.'], ['peers', 'Similar companies.'], ['segment', 'Business unit reported separately.']],
  });
})();
