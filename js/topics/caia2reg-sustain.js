/* CAIA Level II · Ethics, Regulation, ESG · Sustainability in Practice (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);

  function vizCO2(root) {
    const f = frame(root, 'When the externality becomes a cost', 'Gas-fired power plant, EBITDA of 120 million. The price of carbon and the share passed on to customers decide.');
    const p = slider(f.ctr, { label: 'Carbon price (per tonne)', min: 0, max: 200, step: 5, value: 60, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Emissions (million tonnes)', min: 0.1, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Passed on to customers', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'EBITDA multiple', min: 4, max: 14, step: 0.5, value: 8, format: n1 }, upd);
    function upd() {
      const c = p.value * e.value, X = linspace(0, 200, 40), g = (q, s) => 120 - q * e.value * (1 - s), v = g(p.value, t.value);
      draw(f.plot, { height: 200, x: { domain: [0, 200], label: 'Carbon price', format: n0 }, y: { domain: [Math.min(0, g(200, 0)), 130], label: 'EBITDA (million)', format: n0 }, legend: [{ label: 'chosen pass-through', color: C1 }, { label: 'nothing passed on', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X.map(q => [q, g(q, 0)]), color: C2, dash: true, width: 2 }, { type: 'line', data: X.map(q => [q, g(q, t.value)]), color: C1, width: 3 }, { type: 'points', data: [[p.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>EBITDA: <b>${n1(v)} million</b> (${h0(v / 120 - 1)})</span><span>Value: 960 → <b>${n0(Math.max(0, v * m.value))}</b>${m.value === 8 ? '' : ' (with the new multiple)'}</span>`;
      explain(f.calc, [
        ['Cost of carbon:', T`${p.value}\cdot ${F(e.value, 1)} = ${F(c, 0)}\ \text{million}`],
        ['Borne by the owner:', T`${F(c, 0)}\cdot(1 - ${F(t.value, 2)}) = ${F(c * (1 - t.value), 1)}`],
        ['New EBITDA:', T`120 - ${F(c * (1 - t.value), 1)} = ${F(v, 1)}`],
        ['The share passed on is a more important input than the exact carbon price: it depends on competitors, contracts and regulation.', null],
      ]);
    }
    upd();
  }

  function vizInt(root) {
    const f = frame(root, 'Carbon intensity: what falls, and what does not?', 'Portfolio of two companies: A 50 t, B 400 t per million of revenue. We shift from B to A.');
    const w = slider(f.ctr, { label: 'Weight of company B', min: 0, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Intensity of B after its own investments', min: 100, max: 400, step: 10, value: 400, format: n0 }, upd);
    function upd() {
      const v = (1 - w.value) * 50 + w.value * b.value, base = 190;
      f.plot.innerHTML = bars([['Starting portfolio', base, MUTED], ['Our portfolio now', v, C1], ['Real reduction at B', 400 - b.value, C3]].map(([x, q, c]) => ({ label: x, off: 0, w: Math.min(100, q / 4), color: c, text: n0(q) })));
      f.out.innerHTML = `<span>Portfolio intensity: <b>${n0(v)}</b> (${h0(v / base - 1)})</span><span>Emissions of the world: <b>${b.value < 400 ? 'reduced at B' : 'unchanged'}</b></span>`;
      explain(f.calc, [
        ['Weighted average:', T`${F(1 - w.value, 2)}\cdot 50 + ${F(w.value, 2)}\cdot ${b.value} = ${F(v, 0)}`],
        ['Compared with the start:', T`\frac{${F(v, 0)}}{190} - 1 = ${P(v / base - 1, 0)}`],
        ['If we sell B, somebody else buys it: the figure in our report improves, the atmosphere does not notice. If B invests, both improve.', null],
      ]);
    }
    upd();
  }

  function vizFin(root) {
    const f = frame(root, 'Financed emissions', 'Our share in a company’s emissions according to our share in its financing.');
    const l = slider(f.ctr, { label: 'Our loan (million)', min: 5, max: 150, step: 5, value: 30, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Value of the company with debt (million)', min: 150, max: 600, step: 10, value: 300, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Emissions (thousand tonnes)', min: 50, max: 1000, step: 50, value: 500, format: n0 }, upd);
    function upd() {
      const a = l.value / v.value, x = a * e.value, X = linspace(150, 600, 50);
      draw(f.plot, { height: 190, x: { domain: [150, 600], label: 'Value of the company', format: n0 }, y: { domain: [0, l.value / 150 * e.value * 1.05], label: 'Financed (thousand t)', format: n0 }, series: [{ type: 'line', data: X.map(q => [q, l.value / q * e.value]), color: C1, width: 3 }, { type: 'points', data: [[v.value, x]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Our share: <b>${p1(a)}</b></span><span>Financed emissions: <b>${n1(x)} thousand tonnes</b></span>`;
      explain(f.calc, [
        ['Attribution factor:', T`\frac{${l.value}}{${v.value}} = ${P(a, 1)}`],
        ['Our share of emissions:', T`${P(a, 1)}\cdot ${e.value} = ${F(x, 1)}`],
        ['The measure depends on the price: if the value of the company falls by a third, “our” emissions rise by half without a gram of change. So explain changes: activity, price, holding.', null],
      ]);
    }
    upd();
  }

  function vizGreen(root) {
    const f = frame(root, 'Green premium: one-time gain, lasting discount', 'Investors’ taste raises the price of the green asset over five years. Afterwards its yield is lower.');
    const d = slider(f.ctr, { label: 'Reduction of the required return', min: 0, max: 0.02, step: 0.001, value: 0.008, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Original required return', min: 0.05, max: 0.12, step: 0.005, value: 0.08, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Growth of cash flow', min: 0, max: 0.03, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      const P0 = 1 / (r.value - g.value), P1 = 1 / (r.value - d.value - g.value), up = P1 / P0 - 1, tr = r.value + (1 + up) ** 0.2 - 1, D = Array.from({ length: 15 }, (_, i) => [i + 1, i < 5 ? tr : r.value - d.value]);
      draw(f.plot, { height: 200, x: { domain: [1, 15], label: 'Year', format: n0 }, y: { domain: [0, Math.max(0.15, tr * 1.1)], label: 'Expected yearly return', format: p0 }, legend: [{ label: 'green asset', color: C1 }, { label: 'ordinary asset', color: MUTED }], series: [{ type: 'hline', value: r.value, color: MUTED, dash: true }, { type: 'line', data: D, color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Revaluation: <b>${h0(up)}</b></span><span>Return during it: about <b>${p1(tr)}</b>, afterwards: <b>${p1(r.value - d.value)}</b></span>`;
      explain(f.calc, [
        ['Price of a growing cash flow of 1 before and after:', T`\frac{1}{${F(r.value - g.value, 3)}} = ${F(P0, 2)},\qquad \frac{1}{${F(r.value - d.value - g.value, 3)}} = ${F(P1, 2)}`],
        ['Revaluation spread over five years:', T`${F(1 + up, 3)}^{1/5} - 1 = ${P((1 + up) ** 0.2 - 1, 1)}\ \text{a year}`],
        ['Whoever extrapolates the past five years confuses the price increase with a permanent premium. In equilibrium a popular asset is expensive, so its expected return is lower.', null],
      ]);
    }
    upd();
  }

  function vizExit(root) {
    const f = frame(root, 'Exit or voice?', 'We own a part of a high-emission private company. What effect does each step have in tonnes?');
    const s = slider(f.ctr, { label: 'Our ownership', min: 0.01, max: 1, step: 0.01, value: 0.6, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Others buy our share with a probability of', min: 0, max: 1, step: 0.05, value: 0.9, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Technically possible reduction (thousand t)', min: 10, max: 500, step: 10, value: 200, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Investment needed (million)', min: 1, max: 60, step: 1, value: 14, format: n0 }, upd);
    function upd() {
      const pr = s.value >= 0.5 ? 0.85 : s.value * 1.2, vo = e.value * pr, ex = e.value * 0.15 * (1 - b.value);
      f.plot.innerHTML = bars([['Voice', vo, C1], ['Exit', ex, C2]].map(([x, v, k]) => ({ label: x, off: 0, w: Math.min(100, 100 * v / e.value), color: k, text: n1(v) + ' th t' })));
      f.out.innerHTML = `<span>Cost of reducing a tonne (20 years): <b>${n1(c.value * 1000 / (e.value * 20))}</b></span><span>${s.value >= 0.5 ? 'Majority: we decide' : 'Minority: we can only persuade'}</span>`;
      explain(f.calc, [
        ['Voice: possible reduction × chance of carrying it through (assumed: majority 85%, minority 1.2 × stake):', T`${e.value}\cdot ${P(pr, 0)} = ${F(vo, 0)}`],
        ['Exit works through the cost of capital (assumed 15% of the reduction), and only if nobody replaces us:', T`${e.value}\cdot 15\%\cdot(1 - ${F(b.value, 2)}) = ${F(ex, 1)}`],
        ['Cost per tonne:', T`\frac{${c.value}\ \text{million}}{${e.value}{,}000\cdot 20} = ${F(c.value * 1000 / (e.value * 20), 2)}`],
        ['In private markets the owner has control: voice is typically stronger. Exit is right if values forbid the activity, or there is no credible plan.', null],
      ]);
    }
    upd();
  }

  function vizAdd(root) {
    const f = frame(root, 'Additionality: what would have happened without us?', 'Fund for affordable housing: 500 homes are reported.');
    const n = slider(f.ctr, { label: 'Homes built', min: 50, max: 2000, step: 50, value: 500, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Would have been built anyway', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Our share in the financing', min: 0.05, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Displaced other construction', min: 0, max: 0.5, step: 0.05, value: 0.1, format: p0 }, upd);
    function upd() {
      const a = n.value * (1 - w.value), b = a * (1 - d.value), c = b * s.value;
      f.plot.innerHTML = bars([['Reported', n.value, MUTED], ['Additional', a, C4], ['After displacement', b, C5], ['Attributable to us', c, C1]].map(([x, v, k]) => ({ label: x, off: 0, w: 100 * v / n.value, color: k, text: n0(v) })));
      f.out.innerHTML = `<span>Real impact: <b>${n0(c)} homes</b> = ${p0(c / n.value)} of the reported number</span>`;
      explain(f.calc, [
        ['Additional:', T`${n.value}\cdot(1 - ${F(w.value, 2)}) = ${F(a, 0)}`],
        ['Less displacement:', T`${F(a, 0)}\cdot(1 - ${F(d.value, 2)}) = ${F(b, 0)}`],
        ['Our share:', T`${F(b, 0)}\cdot ${F(s.value, 2)} = ${F(c, 0)}`],
        ['The counterfactual cannot be observed: it needs a comparison group or a reasoned estimate. An honest report states it.', null],
      ]);
    }
    upd();
  }

  const vizScope = root => caseLab(root, 'Which scope of emissions?', 'From the point of view of a dairy.', [
    ['The gas burnt in its own boiler.', 0, '', 'Scope 1: own source.'],
    ['Production of the electricity it buys.', 1, '', 'Scope 2: purchased energy.'],
    ['Methane of the supplying farmers’ cows.', 2, '', 'Scope 3, upstream: usually the largest part.'],
    ['Fuel of its own trucks.', 0, '', 'Scope 1.'],
    ['Cooling at the customer, waste of packaging.', 2, '', 'Scope 3, downstream.'],
    ['Business flights of the managers.', 2, '', 'Scope 3.'],
  ], ['Scope 1', 'Scope 2', 'Scope 3']);

  const vizRisk = root => caseLab(root, 'Physical or transition risk?', '', [
    ['The coal-fired plant must close ten years earlier.', 1, '', 'Policy: transition.'],
    ['Insurance of the coastal hotel becomes three times as expensive.', 0, '', 'Acute physical risk appearing in the premium.'],
    ['Yields of vineyards fall because of gradual warming.', 0, '', 'Chronic physical risk.'],
    ['Customers switch to electric vans; the engine factory loses orders.', 1, '', 'Technology and market: transition.'],
    ['Investors sue the company for misleading climate statements.', 1, '', 'Legal: transition.'],
    ['A flood stops the data centre for four days.', 0, '', 'Acute physical risk.'],
  ], ['Physical', 'Transition']);

  KT.chapter({
    id: 'caia2reg/sustain', level: 'C2',
    kicker: 'CAIA Level II · Ethics, Regulation, ESG · New chapter',
    title: 'Sustainability in Practice',
    lead: 'What does a carbon price of 60 do to a power plant, why can a portfolio become “greener” while the air does not, and how many homes did our fund really build? Four practical skills: calculating climate risk, distrusting data, using ownership, and measuring impact.',
    tex: T`\text{impact} = \text{result} - \htmlClass{c-beta}{\text{what would have happened anyway}}`,
    legend: [['c-beta', 'the counterfactual']],
    story: [
      ['su-clim', '<circle cx="60" cy="24" r="13" fill="var(--hero-accent)"/><path d="M8 50 Q22 40 36 50 T64 50 T92 50 T120 50" fill="none" stroke="currentColor" stroke-width="5"/>', 'Climate risk', 'Physical and transition'],
      ['su-data', '<path d="M14 54 V10 M14 54 H108" stroke="currentColor" stroke-width="4"/><circle cx="34" cy="40" r="5" fill="currentColor"/><circle cx="54" cy="24" r="5" fill="currentColor"/><circle cx="74" cy="34" r="5" fill="var(--hero-accent)"/><circle cx="94" cy="14" r="5" fill="currentColor"/>', 'Data, measurement', 'Scopes, intensity, financed'],
      ['su-eng', '<path d="M12 20 H50 V44 H28 L18 54 V44 H12 Z" fill="currentColor"/><path d="M108 12 H66 V36 H92 L102 46 V36 H108 Z" fill="var(--hero-accent)"/>', 'Engagement', 'Exit or voice?'],
      ['su-imp', '<circle cx="60" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="15" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="32" r="5" fill="var(--hero-accent)"/>', 'Impact', 'Additionality'],
    ],
    secs: [
      ['su-theory', 'Theory', 'Theory: can it earn a return?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Physical risk</b><p>Damage by weather and climate: acute or chronic.</p></div>
<div><b>Transition risk</b><p>Loss caused by policy, technology, tastes, lawsuits.</p></div>
<div><b>Scope 1, 2, 3</b><p>Own emissions; those of purchased energy; those of the rest of the value chain.</p></div>
<div><b>Stranded asset</b><p>Asset that becomes worthless before the end of its life.</p></div>
<div><b>Double materiality</b><p>The world’s effect on the company, and the company’s on the world.</p></div>
<div><b>Greenium</b><p>Yield advantage of green issuers, a disadvantage for buyers.</p></div>
<div><b>Additionality</b><p>Effect that would not have occurred without us.</p></div>
<div><b>Exit and voice</b><p>Sell, or stay and change things.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Albert Hirschman, an economist who had to flee several countries in his youth, wrote in 1970 a slim book about what we can do when something deteriorates: leave (<b>exit</b>) or speak up (<b>voice</b>). His example was the Nigerian railway: it stayed poor because its most demanding customers had simply gone over to trucks, so there was nobody left to complain. Divestment campaigns today repeat his dilemma: if all responsible owners sell, who will ask questions at the shareholders’ meeting? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: three effects on return</h3>
<ol>
<li><b>In equilibrium: lower.</b> If many like the green asset, it is expensive, so its expected return is low. Holders of unpopular assets receive a premium.</li>
<li><b>In transition: higher.</b> While demand grows, prices rise. This is a one-time revaluation.</li>
<li><b>As information: higher.</b> If the data show a risk that the market does not see.</li>
</ol>
<viz green>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Measures are comparable.</b> Raters and methods differ; estimated and measured data get mixed.</p>
<p><b>2. The effect is due to the investment.</b> This requires additionality.</p>
<p><b>3. Externalities will be priced.</b> When, and to what extent, is a political question: work with scenarios.</p>
<p><b>4. Owners can act.</b> True for a majority owner, hardly for a lender or a passive fund.</p>
</div>`],
      ['su-clim', 'Climate risk', 'Climate risk in the valuation', T`
<viz risk>
<viz co2>
<div class="fgrid"><div class="fcard"><span class="flabel">EBITDA with a carbon price</span>$$EBITDA_0 - P_c\,E\,(1 - \tau)$$</div><div class="fcard"><span class="flabel">Expected value over scenarios</span>$$V = \sum_s p_s\,V_s$$</div></div>
<table class="t"><tr><th>Scenario</th><th>Transition risk</th><th>Physical risk</th></tr>
<tr><td>Orderly transition</td><td>moderate, early</td><td>lower</td></tr>
<tr><td>Delayed, disorderly</td><td>high, sudden</td><td>medium</td></tr>
<tr><td>Hot house world</td><td>low</td><td>high, growing</td></tr></table>
<p><b>By asset class:</b> property: flood, insurance, energy standards · infrastructure: long life, regulation · private equity: supply chain, cost of energy · farmland and forest: yield, fire, carbon income · credit: ability to repay until maturity. The longer the holding period, the more both risks count.</p>`],
      ['su-data', 'Data', 'Data and measurement', T`
<viz scope>
<viz int>
<viz fin>
<div class="fgrid"><div class="fcard"><span class="flabel">Portfolio intensity</span>$$\sum_i w_i\,\frac{E_i}{Rev_i}$$</div><div class="fcard"><span class="flabel">Financed emissions</span>$$\sum_i \frac{L_i}{EV_i}\,E_i$$</div></div>
<table class="t"><tr><th>Reporting framework</th><th>Materiality</th><th>State at the end of 2026</th></tr>
<tr><td>ISSB (IFRS S1, S2)</td><td>financial</td><td>adopted by 35 jurisdictions, planned by 13</td></tr>
<tr><td>EU corporate reporting (CSRD)</td><td>double</td><td>after simplification only above 1,000 employees and 450 million euros of revenue</td></tr>
<tr><td>EU disclosure for funds (SFDR)</td><td>–</td><td>Articles 8 and 9 are disclosure categories, not ratings; a new version was provisionally agreed in November 2026</td></tr></table>
<p><b>Private markets:</b> hardly any published data. Practical order: 1. measured (bills, sensors), 2. calculated from activity, 3. estimated from industry averages. Always say which one it is, and write the right to data into the contract.</p>`],
      ['su-eng', 'Engagement', 'Engagement: exit or voice?', T`
<viz exit>
<table class="t"><tr><th>Asset class</th><th>What can the owner do?</th></tr>
<tr><td>Private equity (majority)</td><td>decide on investments, appoint managers, tie pay to targets</td></tr>
<tr><td>Real estate</td><td>measurable energy efficiency, green lease</td></tr>
<tr><td>Private debt</td><td>interest margin tied to targets, covenants, data</td></tr>
<tr><td>Listed shares</td><td>dialogue, voting, coalition of investors</td></tr>
<tr><td>Hedge fund</td><td>activism; the meaning of short positions is disputed</td></tr>
<tr><td>Commodity futures</td><td>practically nothing</td></tr></table>
<p><b>Ladder of engagement:</b> letter → meeting → goals with deadlines → voting against → public campaign or joint action → sale. Without the last rung the first ones carry no weight: exit gives force to voice.</p>`],
      ['su-imp', 'Impact', 'Impact: what did we really achieve?', T`
<viz add>
<table class="t"><tr><th>Level</th><th>Example</th><th>Question</th></tr>
<tr><td>Input</td><td>20 million invested</td><td>how much did we spend?</td></tr>
<tr><td>Output</td><td>500 homes</td><td>what was completed?</td></tr>
<tr><td>Outcome</td><td>tenants pay 15% less of their income</td><td>what changed?</td></tr>
<tr><td>Impact</td><td>part of this due to us</td><td>what would have happened without us?</td></tr></table>
<p><b>Five questions for an impact manager:</b> What is the goal? Who benefits, and how much worse off were they? What is our contribution? What negative side effect may occur? What happens to the effect after our exit? And one more: is any part of the manager’s pay tied to impact?</p>
<p>Basics: <a href="#/caia2reg/esg">ESG Analysis and Application</a>.</p>`],
      ['su-prac', 'In practice', 'How is it done in practice? Climate check of a property portfolio', T`
<ol class="steps">
<li><b>Portfolio</b><span class="who">pension fund</span><p>42 buildings, 1.1 billion, average holding period 12 years.</p></li>
<li><b>Physical risk</b><p>Flood and heat maps for each address: 5 buildings (14% of value) in a zone of high flood risk.</p></li>
<li><b>Into money</b><p>Expected damage and premium: 0.9 million a year; at a capitalisation rate of 5%: 18 million, 1.6% of the portfolio.</p></li>
<li><b>Transition risk</b><p>Energy standard from 2030: 11 buildings do not meet it. Retrofit: 23 million, or rent loss of 4 million a year.</p></li>
<li><b>Data</b><p>Measured consumption for 26 buildings, estimates for 16; the lease renewal includes the right to data.</p></li>
<li><b>Decision</b><p>Seven retrofits, two sales, two conversions. In flood zones: barrier for three, no new purchases.</p></li>
<li><b>Engagement</b><p>Green lease with the ten largest tenants: they pay half the investment out of their savings.</p></li>
<li><b>Report</b><p>Intensity −19%: of this −12 points real reduction, −5 due to sales, −2 due to a change of method. Shown separately.</p></li>
</ol>`],
    ],
    viz: { green: vizGreen, risk: vizRisk, co2: vizCO2, scope: vizScope, int: vizInt, fin: vizFin, exit: vizExit, add: vizAdd },
    qa: [
      ['A fund advertises its Article 8 classification as an “ESG rating”. What is the problem?', 'Under the present SFDR Article 8 is a disclosure category: it prescribes what must be shown, and does not certify that the fund has met a standard. Presenting it as a rating is misleading, contrary to the CAIA principle of transparent communication and to the rules against greenwashing.', ['disclosure, not rating', 'misleading', 'principle 4']],
      ['Exclusion or engagement: which is more effective for a carbon-intensive private company?', 'For a majority owner engagement: it can decide on investments directly and measure the result. Exclusion works only through the cost of capital, and another buyer easily takes the place. Exclusion is right if values forbid the activity or there is no credible transition plan.', ['control', 'cost of capital, replacement', 'when exclusion is right']],
      ['Why can the expected return of green assets be lower, although their past returns were high?', 'In equilibrium demand by investors who like them raises prices and lowers expected returns. During the period in which demand grew, prices rose and realised returns were high. This revaluation occurs once; extrapolating it confuses a price change with a risk premium.', ['taste raises price', 'one-time revaluation', 'extrapolation error']],
      ['What are the weaknesses of the financed emissions measure?', 'It depends on company value: a fall in price raises it without any real change. Scope 3 leads to double counting. Private company data are often estimated. It measures responsibility rather than financial risk. Changes should therefore be broken down into activity, price, holdings and method.', ['price-sensitive', 'double counting', 'estimates']],
      ['Define additionality and explain how it can be examined.', 'The part of an effect that would not have happened without the investment. It requires a counterfactual: a comparison group, statistics from similar areas, evidence that commercial financing had been refused, or terms not available in the market. Displacement of others and the share of co-investors must also be deducted.', ['counterfactual', 'evidence', 'displacement, share']],
    ],
    probs: [
      ['Pass-through (3 points)', 'EBITDA 90 million, emissions 0.8 million tonnes, carbon price 75, pass-through 70%. New EBITDA and change in value at a multiple of 7?', [
        ['Cost', T`$$0.8\cdot 75 = 60;\quad 60\cdot 0.3 = 18$$`],
        ['EBITDA', T`$$90 - 18 = 72\ (-20\%)$$`],
        ['Value', T`$$-18\cdot 7 = -126\ \text{million}$$`]]],
      ['Intensity (3 points)', 'Weights 50%, 30%, 20%; intensities 40, 150, 600. Portfolio intensity? How much if half of the third is moved to the first?', [
        ['Start', T`$$20 + 45 + 120 = 185$$`],
        ['After', T`$$0.6\cdot 40 + 0.3\cdot 150 + 0.1\cdot 600 = 129\ (-30\%)$$`],
        ['Note', 'Real emissions have not changed.']]],
      ['Financed emissions (3 points)', 'Loans: 20 million to a company worth 160 million with 400,000 t; 45 million to one worth 900 million with 1.2 million t. Total?', [
        ['First', T`$$20/160\cdot 400{,}000 = 50{,}000$$`],
        ['Second', T`$$45/900\cdot 1{,}200{,}000 = 60{,}000$$`],
        ['Total', T`$$110{,}000\ \text{tonnes}$$`]]],
      ['Retrofit (4 points)', 'Net income 5.0 million, capitalisation rate 5%. For 6 million, income rises to 5.2 million and the rate falls to 4.8%. Net gain? What if the rate does not change?', [
        ['Value', T`$$5.2/0.048 = 108.3$$`],
        ['Net', T`$$108.3 - 100 - 6 = +2.3$$`],
        ['Unchanged rate', T`$$104 - 106 = -2.0$$`]]],
      ['Scenarios (4 points)', 'Value of a gas pipeline: orderly transition (50%) 300, disorderly (30%) 180, hot house (20%) 340. Expected value? A buyer offers 290. What else counts?', [
        ['Expected', T`$$150 + 54 + 68 = 272$$`],
        ['Decision', 'The offer of 290 is higher: sell, if we agree with the probabilities.'],
        ['Also', 'With what probability of the disorderly case would 290 be fair, tail loss, our influence as an owner, use of the money.']]],
    ],
    vignette: '<p><b>Case.</b> Halden Infrastructure Partners owns 80% of a district heating company in Poland: EBITDA 50 million, emissions 0.6 million tonnes, valuation 9 times EBITDA. The present carbon cost is fully covered by a free allocation, which ends in three years; the price of carbon is then expected to be 70. Half of the cost can be passed on.</p><p>Partner Zofia Lisek proposes heat pumps for 90 million, which would cut emissions by two thirds. Partner Edvin Strand would sell the stake: “Then our portfolio’s intensity falls by 60%, and we have done our part.” The investors’ report draft says: “Our impact fund connected 12,000 homes”; 9,000 of them would have been connected by the city in any case.</p>',
    mcq: [
      ['Yearly carbon cost after the free allocation ends:', ['42 million', '21 million', '70 million', '4.2 million'], 0, '0.6 · 70.'],
      ['New EBITDA without heat pumps:', ['29 million', '8 million', '50 million', '21 million'], 0, '50 − 21.'],
      ['Loss of value at an unchanged multiple:', ['189 million', '21 million', '378 million', '90 million'], 0, '21 · 9.'],
      ['Yearly carbon cost borne by the owner with heat pumps:', ['7 million', '14 million', '21 million', '0'], 0, 'A third remains: 14, half passed on.'],
      ['Gain in value from heat pumps, before their cost:', ['126 million', '14 million', '90 million', '189 million'], 0, '14 · 9, more than the 90 million invested.'],
      ['Strand’s proposal:', ['improves the report, not actual emissions', 'reduces emissions by 60%', 'is the only legal solution', 'raises EBITDA'], 0, 'The boilers continue to burn, only under a different name. For the atmosphere nothing has changed.'],
      ['As an 80% owner, Halden’s strongest instrument is:', ['voice: deciding on the investment', 'exclusion', 'a short position', 'an ESG score'], 0, 'Whoever owns 80% can decide on the conversion. Excluding or selling gives up this influence.'],
      ['Additional homes connected, before attribution:', ['3,000', '12,000', '9,000', '21,000'], 0, '12,000 − 9,000 = 3,000. Impact is only what would not have happened otherwise.'],
      ['The end of the free allocation is a:', ['transition risk', 'chronic physical risk', 'acute physical risk', 'reputational gain'], 0, 'It is caused by a political decision on the way to a low-carbon economy, not by weather.'],
      ['Emissions of the company’s own boilers:', ['Scope 1', 'Scope 2', 'Scope 3', 'not counted'], 0, 'Direct emissions from own plants are Scope 1. Purchased electricity would be Scope 2.'],
      ['High realised returns of green assets in the past:', ['may reflect a one-time revaluation', 'prove a permanent premium', 'prove that risk is zero', 'are impossible'], 0, 'If demand rises, prices rise once. Afterwards the expected return is lower rather than higher.'],
      ['Double materiality includes:', ['the effect of the company on the world as well', 'only the effect on the share price', 'two auditors', 'only emissions'], 0, 'It asks in both directions: what the environment does to the company, and what the company does to the environment.'],
    ],
    sum: {
      formulas: [['carbon cost', T`$P_c E(1-\tau)$`, 'pass-through is decisive'], ['intensity', T`$\sum w_i E_i/Rev_i$`, ''], ['financed emissions', T`$\sum (L_i/EV_i)E_i$`, 'price-sensitive'], ['impact', 'result · (1 − anyway) · (1 − displacement) · share', '']],
      mistakes: [['Lower portfolio intensity = lower emissions.', 'It may only have changed hands.'], ['Article 9 = quality mark.', 'A disclosure category.'], ['Green assets always earn more.', 'In equilibrium less.'], ['Output = impact.', 'The counterfactual is missing.']],
      terms: [['stranded asset', 'worthless before the end of its life'], ['green lease', 'lease sharing energy costs and savings'], ['counterfactual', 'what would have happened otherwise'], ['covenant', 'condition in a loan contract'], ['attribution', 'assigning a share to us'], ['value chain', 'from raw material to waste']],
      goals: [['Climate risk', '<a href="#su-clim">Part 1</a>, P1, P4–P5'], ['Data and measurement', '<a href="#su-data">Part 2</a>, T1, T4, P2–P3'], ['Engagement', '<a href="#su-eng">Part 3</a>, T2'], ['Impact', '<a href="#su-imp">Part 4</a>, T5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources (rules as of December 2026) and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2reg/regulation27">Global Regulation Today</a>. Next: <a href="#/caia2reg/geopolitics">Geopolitics</a>.',
    },
    defs: { Pc: ['Carbon price', ''], E: ['Emissions', ''], tau: ['Share passed on', ''], V: ['Expected value', ''], ps: ['Probability of scenario s', ''], Vs: ['Value in scenario s', ''], wi: ['Weight of company i', ''], Ei: ['Emissions of company i', ''], Ri: ['Revenue of company i', ''], Li: ['Our financing', ''], EV: ['Value of the company with debt', ''], E0: ['Original EBITDA', ''] },
    symbols: [['P_c', 'Pc'], ['E', 'E'], [T`\tau`, 'tau'], ['V', 'V'], ['p_s', 'ps'], ['V_s', 'Vs'], ['w_i', 'wi'], ['E_i', 'Ei'], ['Rev_i', 'Ri'], ['L_i', 'Li'], ['EV_i', 'EV'], ['EBITDA_0', 'E0']],
    terms: [['counterfactual', 'What would have happened without the investment.'], ['covenants', 'Conditions in a loan contract.'], ['pass-through', 'Share of a cost that customers pay.'], ['cost of capital', 'Return required by investors.'], ['value chain', 'All steps from raw material to waste.'], ['greenwashing', 'Exaggerated claim about sustainability.']],
  });
})();
