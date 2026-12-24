/* FRM Part II · Operational Risk and Resilience · Capital Planning at Large Bank Holding Companies
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizPri(root) {
    caseLab(root, 'Which principle is violated?', 'Seven principles of a capital adequacy process.', [
      ['The stress test leaves out the credit card subsidiary bought last year.', 0, '1. Foundational risk management', 'All material risks must be identified.'],
      ['Losses on commercial property are the average of the past ten years.', 1, '2. Loss estimation', 'Losses must depend on the scenario.'],
      ['Income in the crisis is assumed to be as in the base case.', 2, '3. Resource estimation', 'Capital resources, including revenue, under the same scenario.'],
      ['Post-stress capital is calculated without an increase in risk-weighted assets.', 3, '4. Impact on capital adequacy', 'Losses, resources and balance sheet must be combined.'],
      ['Nobody has checked how the spreadsheets are linked.', 4, '6. Internal controls', 'Validation, documentation, audit.'],
    ], ['1. Risk management', '2. Losses', '3. Resources', '4. Capital impact', '6. Controls']);
  }

  function vizSeg(root) {
    const f = frame(root, 'One model for everything or one per segment?', 'Two property portfolios react differently to unemployment.');
    const w = slider(f.ctr, { label: 'Share of construction loans today', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Share in the estimation period', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Rise in unemployment (points)', min: 0, max: 8, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const a = x => 0.5 + 2.4 * x, b = x => 0.3 + 0.6 * x, m = (s, x) => s * a(x) + (1 - s) * b(x), X = [[0, 0], [8, 0]].map(p => p[0]), t = a(8) * 1.05;
      draw(f.plot, { height: 190, x: { domain: [0, 8], label: 'Rise in unemployment (points)', format: n0 }, y: { domain: [0, t], label: 'Loss rate (%)', format: n0 }, legend: [{ label: 'construction', color: C2 }, { label: 'rented property', color: C1 }, { label: 'one joint model', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, a(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, b(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, m(h.value, x)]), color: MUTED, width: 3, dash: '6 4' }, { type: 'points', data: [[u.value, m(w.value, u.value)], [u.value, m(h.value, u.value)]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Joint model: <b>${n1(m(h.value, u.value))}%</b></span><span>By segment: <b>${n1(m(w.value, u.value))}%</b></span>`;
      explain(f.calc, [['By segment:', T`${F(w.value, 2)}\cdot ${F(a(u.value), 1)} + ${F(1 - w.value, 2)}\cdot ${F(b(u.value), 1)} = ${F(m(w.value, u.value), 1)}\%`], ['A joint model has more data but remembers the old composition. Segments too small, on the other hand, have too few defaults for a model.', null]]);
    }
    upd();
  }

  function vizTra(root) {
    const f = frame(root, 'Rating transitions under stress', 'Portfolio by rating: 50 A, 35 BBB, 15 BB. Three years of transition; the deterioration can be increased.');
    const g = slider(f.ctr, { label: 'Stress: downgrades and defaults multiplied by', min: 1, max: 4, step: 0.1, value: 2.5, format: n1 }, upd);
    const l = slider(f.ctr, { label: 'LGD', min: 0.2, max: 0.8, step: 0.05, value: 0.45, format: p0 }, upd);
    function run(k) {
      const D = [[0, 0.06, 0.005, 0.0005], [0.03, 0, 0.06, 0.002], [0.003, 0.06, 0, 0.012]], T0 = D.map((r, i) => { const q = r.map((x, j) => j > i ? x * k : x / k); q[i] = 1 - q.reduce((a, b) => a + b, 0); return q; }); let v = [50, 35, 15, 0]; for (let y = 0; y < 3; y++) { const n = [0, 0, 0, v[3]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) n[j] += v[i] * T0[i][j]; v = n; } return v;
    }
    function upd() {
      const a = run(1), b = run(g.value), W = [0.5, 0.75, 1], r = v => v.slice(0, 3).reduce((s, x, i) => s + x * W[i], 0);
      f.plot.innerHTML = table(['After three years', 'A', 'BBB', 'BB', 'Default', 'Loss', 'Risk-weighted assets'], [['Start', '50.0', '35.0', '15.0', '0', '0', n1(r([50, 35, 15]))], ['Normal'].concat(a.map(n1), [n2(a[3] * l.value), n1(r(a))]), ['Stress'].concat(b.map(n1), [n2(b[3] * l.value), n1(r(b))])], [2]);
      f.out.innerHTML = `<span>Loss <b>${n1(b[3] / a[3])} times</b> as high</span><span>Risk-weighted assets <b>${s1(100 * (r(b) / r([50, 35, 15]) - 1))}%</b></span>`;
      explain(f.calc, [['Loss = defaults × LGD:', T`${F(b[3], 2)}\cdot ${F(l.value, 2)} = ${F(b[3] * l.value, 2)}`], ['Advantage over a mere loss rate: the same calculation also provides risk weights for the denominator (here 50, 75 and 100%). Own transition matrix.', null]]);
    }
    upd();
  }

  function vizVin(root) {
    const f = frame(root, 'Vintage analysis', 'Consumer loans default mostly in the second year. Losses depend on age, year of origination and the economy.');
    const g = slider(f.ctr, { label: 'Growth of new lending per year', min: -0.2, max: 0.6, step: 0.05, value: 0.3, format: s0 }, upd);
    const c = slider(f.ctr, { label: 'Economy: loss multiplier from year 5', min: 1, max: 4, step: 0.1, value: 2, format: n1 }, upd);
    const S = [0.006, 0.02, 0.016, 0.01, 0.005];
    function upd() {
      const o = i => 100 * (1 + g.value) ** Math.min(i, 4) * (i > 4 ? 0.5 : 1), A = [], B = []; for (let y = 0; y < 9; y++) { let s = 0, b = 0; for (let v = 0; v <= y; v++) { const a = y - v; if (a < 5) { s += o(v) * S[a] * (y >= 5 ? c.value : 1); b += o(v) * (1 - a / 5); } } A.push([y + 1, s / b]); B.push([y + 1, s]); }
      draw(f.plot, { height: 180, x: { domain: [1, 9], label: 'Year', format: n0 }, y: { domain: [0, Math.max(...A.map(x => x[1])) * 1.1], label: 'Loss rate of the portfolio', format: p1 }, series: [{ type: 'line', data: A, color: C1, width: 3 }, { type: 'points', data: A, color: C1, r: 4 }, { type: 'vline', value: 5.5, color: C2 }] });
      f.out.innerHTML = `<span>Before: <b>${p1(A[4][1])}</b></span><span>Year 7: <b>${p1(A[6][1])}</b> = ${n1(A[6][1] / A[4][1])} times</span>`;
      explain(f.calc, [['While the portfolio grows, young loans with few losses hide the bad ones. When growth stops, the rate rises even without a recession; with one, both effects are multiplied. An average historical rate sees neither.', T`\text{rate}_t = \frac{\sum_v O_v\, s_{t-v}\, m_t}{\sum_v B_{v,t}}`]]);
    }
    upd();
  }

  function vizPol(root) {
    const f = frame(root, 'From target to dividend', 'How much may be distributed so that capital stays above the internal limit even after stress?');
    const c = slider(f.ctr, { label: 'CET1 ratio today', min: 0.08, max: 0.18, step: 0.0025, value: 0.125, format: p2 }, upd);
    const s = slider(f.ctr, { label: 'Decline in the stress scenario', min: 0, max: 0.08, step: 0.0025, value: 0.035, format: p2 }, upd);
    const m = slider(f.ctr, { label: 'Internal limit after stress', min: 0.045, max: 0.1, step: 0.0025, value: 0.065, format: p2 }, upd);
    const u = slider(f.ctr, { label: 'Allowance for uncertainty of the model', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    function upd() {
      const goal = m.value + s.value + u.value, d = c.value - goal;
      f.plot.innerHTML = bars([{ label: 'Limit after stress', off: 0, w: 100 * m.value / 0.2, color: MUTED, text: p2(m.value) }, { label: '+ stress', off: 100 * m.value / 0.2, w: 100 * s.value / 0.2, color: C2, text: p2(s.value) }, { label: '+ uncertainty', off: 100 * (m.value + s.value) / 0.2, w: 100 * u.value / 0.2, color: C4, text: p2(u.value) }, { label: 'Today', off: 0, w: 100 * c.value / 0.2, color: C1, text: p2(c.value) }]);
      f.out.innerHTML = `<span>Target: <b>${p2(goal)}</b></span><span>${d >= 0 ? `Can be distributed: <b>${n1(d * 500)} billion</b>` : `<b>Missing ${n1(-d * 500)} billion: contingency plan</b>`}</span>`;
      explain(f.calc, [['Risk-weighted assets 500 billion:', T`${P(c.value, 2)} - (${P(m.value, 2)} + ${P(s.value, 2)} + ${P(u.value, 2)}) = ${P(d, 2)}`], ['Targets derived this way have reasons. Weak policies merely adopt the minimum of the supervisor or the average of competitors.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/planning', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 20',
    title: 'Capital Planning at Large Bank Holding Companies',
    lead: 'In 2007 and 2008 several American banks still paid dividends and bought back shares while the losses that would ruin them were already in their books. Since 2011 large holding companies have had to present a capital plan before they may distribute anything. In 2013 the Federal Reserve described what distinguishes good plans from bad ones. The number at the end interested it less than how it was reached.',
    tex: T`\htmlClass{c-beta}{\text{target}} = \text{limit} + \htmlClass{c-prem}{\Delta_{\text{stress}}} + \text{uncertainty}`,
    legend: [['c-beta', 'capital ratio in normal times'], ['c-prem', 'decline in the scenario']],
    story: [
      ['cp-sev', '<path d="M12 56 H108 M20 56 V26 M34 56 V26 M48 56 V26 M62 56 V26 M76 56 V26 M90 56 V26 M104 56 V26" stroke="currentColor" stroke-width="5"/><path d="M10 22 L60 6 L112 22 Z" fill="var(--hero-accent)"/>', 'Seven principles', 'What supports a plan'],
      ['cp-est', '<path d="M12 54 L36 44 L60 48 L84 20 L108 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 10 V56 H110" fill="none" stroke="currentColor" stroke-width="5"/>', 'Loss estimates', 'By segment, by scenario'],
      ['cp-pol', '<rect x="14" y="38" width="92" height="16" fill="currentColor"/><path d="M14 24 H106" stroke="var(--hero-accent)" stroke-width="6" stroke-dasharray="9 5"/><path d="M60 8 V34" stroke="currentColor" stroke-width="5"/>', 'Capital policy', 'Targets, dividends, emergencies'],
      ['cp-con', '<circle cx="42" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="82" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Controls', 'Audit, models, board'],
    ],
    secs: [
      ['cp-theory', '0. Theory', 'First survive, then distribute', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>BHC</b><p>Bank holding company: parent of banks and other companies.</p></div>
<div><b>Capital Plan Rule</b><p>US rule of 2011: large holding companies must submit a capital plan annually.</p></div>
<div><b>CAP</b><p>Capital adequacy process: everything a bank does to determine and secure its capital needs.</p></div>
<div><b>CCAR</b><p>Annual supervisory assessment of these plans.</p></div>
<div><b>Vintage</b><p>Loans granted in the same year.</p></div>
<div><b>Roll rate</b><p>Share of loans passing from one stage of arrears to the next.</p></div>
<div><b>Overlay</b><p>Adjustment of a model result by management.</p></div>
<div><b>Contingency plan</b><p>Measures if capital falls below target.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the year before the crisis the largest American banks distributed more than 100 billion dollars to shareholders; in the following two the state gave them more than that. The rule makes the order explicit. In 2020 the qualitative objection was replaced for most banks by the stress capital buffer: whoever loses more in the stress test must hold more. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: own risks, own numbers</h3>
<p>A capital plan that copies the supervisor’s scenario tests what the supervisor fears. A good one asks: what could ruin precisely us?</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Estimates are uncertain.</b> Good plans show ranges; weak ones show one number without comment.</p>
<p><b>2. In a crisis others want to sell as well.</b> Contingency plans relying on issuing shares or selling units often fail.</p>
<p><b>3. No bank profits from the crisis.</b> Assuming gains in market share or growing deposits contradicts the purpose.</p>
</div>`],
      ['cp-sev', '1. Seven principles', 'What supports a plan', T`
<table class="t"><thead><tr><th>Principle</th><th>In one sentence</th></tr></thead><tbody>
<tr><td>1. Sound foundational risk management</td><td>identify, measure, monitor and control all material risks</td></tr>
<tr><td>2. Effective loss estimation</td><td>translate risks into losses over a range of stress scenarios</td></tr>
<tr><td>3. Solid resource estimation</td><td>clear definition of capital; revenue under the same scenarios</td></tr>
<tr><td>4. Sufficient assessment of impact on capital</td><td>combine losses and resources into capital ratios</td></tr>
<tr><td>5. Comprehensive capital policy and planning</td><td>goals, levels, distribution, contingency plan</td></tr>
<tr><td>6. Robust internal controls</td><td>models, documentation, changes, audit</td></tr>
<tr><td>7. Effective governance</td><td>board and management review and decide</td></tr>
</tbody></table>
<viz vizPri>
<h3>Identifying risks</h3>
<p>Strong practice: inventory of all exposures with regular updating, links from each risk to a scenario or a buffer. Risks hard to quantify (reputation, strategy, compliance) are treated by a separate cushion with stated reasons, not simply by “our target is high anyway”.</p>`],
      ['cp-est', '2. Loss estimates', 'By segment, by scenario', T`
<viz vizSeg>
<table class="t"><thead><tr><th>Area</th><th>Approaches</th><th>Weak practice</th></tr></thead><tbody>
<tr><td>Loans (retail)</td><td>PD × LGD × EAD, vintage, roll rates with macro variables</td><td>long-run average rates</td></tr>
<tr><td>Loans (wholesale)</td><td>rating transitions, by industry</td><td>net charge-off models that ignore the change in portfolio</td></tr>
<tr><td>Securities</td><td>impairment of all positions, fair value</td><td>exemption of “safe” ones</td></tr>
<tr><td>Trading and counterparties</td><td>full revaluation with specified shocks, or tail of a simulated distribution with supplementary scenario</td><td>not linking the result with a comprehensible event</td></tr>
<tr><td>Operational</td><td>regression with macro variables, loss distribution, scenario analysis; legal costs separately</td><td>history alone</td></tr>
<tr><td>Revenue (PPNR)</td><td>by business, consistent with balance sheet and rates</td><td>relations with the economy not proved, optimistic manual adjustments</td></tr>
</tbody></table>
<viz vizTra>
<viz vizVin>
<h3>Quantitative or judgement?</h3>
<p>Both. Overlays need reasons, documentation, independent review, and should not mainly make results more favourable. External data help if one’s own history contains no crisis; it must match one’s own business.</p>`],
      ['cp-pol', '3. Capital policy', 'Targets, dividends, emergencies', T`
<viz vizPol>
<deal dealPol>
<p>A capital policy answers: Which levels do we want, and why? Who decides on dividends and buy-backs? Under what circumstances are they reduced? Which early warnings trigger what?</p>
<h3>Contingency plan</h3>
<p>Measures arranged by feasibility and effect: reduce buy-backs, cut dividends, sell assets, limit new business, issue shares. With thresholds and with consideration of reactions of markets and customers. Weak: one single measure that would be impossible in a crisis.</p>
<h3>Scenarios</h3>
<ul><li>tailored to own business model (commodities, custody, cards);</li><li>severe recession plus company-specific event;</li><li>variables beyond those of the supervisor, over at least nine quarters;</li><li>consistent narrative; no hidden favourable assumptions.</li></ul>
<h3>Balance sheet and RWA</h3>
<p>Projections must fit the scenario and be mutually consistent: falling lending needs reasons, not just the wish for lower risk-weighted assets.</p>`],
      ['cp-con', '4. Controls', 'Audit, models, board', T`
<table class="t"><thead><tr><th>Control</th><th>Expectation</th></tr></thead><tbody>
<tr><td>Internal audit</td><td>examines the whole process, not just components; reports to the board</td></tr>
<tr><td>Model validation</td><td>independent, before use, for precisely this use: a model for normal times is not automatically suitable for stress. Unvalidated models: exception, with justification and buffer</td></tr>
<tr><td>Data and systems</td><td>reconciliation, documented manual steps</td></tr>
<tr><td>Documentation</td><td>assumptions, overlays, dissenting opinions</td></tr>
<tr><td>Board</td><td>receives uncertainty, sensitivities and weaknesses, asks questions, keeps minutes with reasons, approves the plan annually</td></tr>
<tr><td>Management</td><td>decides together across finance, risk and business; remedies weaknesses</td></tr>
</tbody></table>
<p>More: <a href="#/frm2or/bankstress">Stress testing banks</a>, <a href="#/frm2or/modelguidance">Model risk guidance</a>, <a href="#/frm2or/raroc">Risk capital</a>.</p>`],
      ['cp-prac', 'In practice', 'A planning season', T`
<ol class="steps">
<li><b>October: risks</b><span class="who">risk</span><p>Inventory: 43 material risks, two new (cloud, private credit).</p></li>
<li><b>November: scenarios</b><span class="who">economists</span><p>Recession plus failure of the largest cloud provider.</p></li>
<li><b>December: models</b><span class="who">validation</span><p>61 models, three not approved: allowance of 0.3 points.</p></li>
<li><b>February: estimates</b><span class="who">business and risk</span><p>Losses 31, PPNR 17.</p></li>
<li><b>Challenge</b><span class="who">committee</span><p>Fees reduced by 2; overlay documented.</p></li>
<li><b>March: ratios</b><span class="who">finance</span><p>12.5% falls to 9.0%.</p></li>
<li><b>Board</b><span class="who">board</span><p>Three hours of questions; dividends unchanged, buy-backs −40%.</p></li>
<li><b>Submission</b><span class="who">CFO</span><p>In April, 9,000 pages; results in June.</p></li>
</ol>`],
    ],
    deals: { dealPol: { w: 740, h: 270, aria: 'From risks to distribution', nodes: { R: { x: 100, y: 65, label: 'Risks', sub: 'inventory', kind: 'me', w: 130 }, S: { x: 100, y: 210, label: 'Scenario', sub: 'nine quarters', kind: 'mkt', w: 130 }, C: { x: 370, y: 135, label: 'Capital path', sub: 'losses, income, RWA', kind: 'me', w: 170 }, B: { x: 640, y: 65, label: 'Board', sub: 'plan, limits', kind: 'bank', w: 130 }, D: { x: 640, y: 210, label: 'Shareholders', sub: 'dividend', kind: 'mkt', w: 140 } }, edges: [{ from: 'R', to: 'C', label: '', color: 'c1' }, { from: 'S', to: 'C', label: '', color: 'c1' }, { from: 'C', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'D', label: 'last', color: 'c2' }], caption: 'Shareholders come at the end of the chain. Before 2008 the order was often the reverse.' } },
    viz: { vizPri, vizSeg, vizTra, vizVin, vizPol },
    qa: [
      ['State the seven principles of an effective capital adequacy process.', 'Sound foundational risk management; effective loss-estimation methodologies; solid resource-estimation methodologies; sufficient capital adequacy impact assessment; comprehensive capital policy and capital planning; robust internal controls; effective governance. Together they lead from identified risks through scenario-based estimates to decisions on capital levels and distributions.', ['risk management', 'losses, resources, impact', 'policy, controls, governance']],
      ['Which practices distinguish strong from weak loss estimation?', 'Strong practice segments portfolios by risk characteristics, links losses to scenario variables, uses relevant internal and external data, complements models with benchmarks and sensitivity analysis, documents judgemental overlays and discloses uncertainty. Weak practice uses long-run averages, aggregated models that ignore changes in composition, generic assumptions, or unexplained favourable adjustments.', ['segments', 'scenario link', 'documented overlay']],
      ['What should a capital policy contain?', 'Goals for level and composition of capital in normal and stressed conditions with reasons, roles and processes for distributions, metrics that govern size and timing of dividends and repurchases, triggers and frequency of review, and a contingency plan with actions ranked by feasibility and impact in stress.', ['reasoned targets', 'distribution', 'contingency']],
      ['How should BHC scenarios be designed?', 'They should reflect the company’s own vulnerabilities, combine a severe recession with idiosyncratic events, cover all material risks and at least nine quarters, use additional variables if needed, be internally consistent and avoid favourable assumptions such as gaining market share in a crisis. Expert groups and models complement each other.', ['idiosyncratic', 'severe, consistent', 'no favourable assumptions']],
      ['Which controls and governance are expected?', 'Internal audit reviews the entire process; models are inventoried and independently validated for use under stress; data and manual steps are controlled; policies and decisions are documented. The board receives information on assumptions, uncertainty and weaknesses, challenges it, and approves the plan at least annually; management remedies weaknesses.', ['audit', 'validation for stress', 'board challenge']],
    ],
    probs: [
      ['Target (3 points)', 'Limit after stress 6.5%, decline 3.5 points, allowance 1.0. CET1 ratio 12.5%, RWA 500 billion. Distributable?', [
        ['Target', T`$$11.0\%$$`],
        ['Amount', T`$$1.5\%\cdot 500 = 7.5\ \text{billion}$$`]]],
      ['Segments (3 points)', 'Loss rate: construction 0.5 + 2.4u, rented 0.3 + 0.6u (%). u = 5. Shares today 60:40, in the estimation period 20:80. Error of the joint model?', [
        ['Rates', T`$$12.5\%;\quad 3.3\%$$`],
        ['Today', T`$$7.5 + 1.32 = 8.82\%$$`],
        ['Joint model', T`$$2.5 + 2.64 = 5.14\%:\ 3.7\ \text{points too low}$$`]]],
      ['Roll rates (3 points)', '1,000 million current; 3% move to 30 days in arrears, of these 40% to 60 days, of these 60% to 90, of these 80% to charge-off. Loss? In stress all rates × 1.2?', [
        ['Normal', T`$$1000\cdot 0.03\cdot 0.4\cdot 0.6\cdot 0.8 = 5.76$$`],
        ['Stress', T`$$5.76\cdot 1.2^4 = 11.94$$`]]],
      ['Transitions (2 points)', 'BBB loans of 200 million: 10% fall to BB under stress (risk weight 75% to 100%), 0.8% default. Change in RWA of the surviving loans? Loss at LGD 45%?', [
        ['RWA', T`$$20\cdot 0.25 = +5.0,\ \text{less}\ 1.6\cdot 0.75 = 1.2:\ +3.8$$`],
        ['Loss', T`$$1.6\cdot 0.45 = 0.72$$`]]],
      ['Range instead of number (2 points)', 'Loss estimate 28 billion with a standard error of 5. RWA 500. CET1 ratio after 28: 9.0%. After two standard errors more?', [
        ['Additional', T`$$10/500 = 2.0\ \text{points}$$`],
        ['Ratio', T`$$7.0\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Holding Alder submits its plan. Scenario: that of the supervisor, unchanged, although 40% of its income comes from custody services. Assumption: deposits grow in the crisis because customers seek safety; market share in loans rises. Losses on credit cards are the average of eight good years. The capital target is “10%, like our competitors”. The board minutes state: “The plan was discussed and approved.” Contingency plan: issue of new shares.</p>',
    mcq: [
      ['Case: the scenario is inadequate mainly because:', ['it ignores risks specific to the custody business', 'it comes from the supervisor', 'it is too severe', 'it contains nine quarters'], 0, 'Own scenarios should hit own weaknesses.'],
      ['Case: the assumption of increasing market share is:', ['contrary to the purpose of a stress test', 'conservative', 'required', 'irrelevant to capital'], 0, 'Favourable assumptions reduce the stress artificially.'],
      ['Case: the capital target is weakly founded because:', ['it is not derived from own risks and stress results', 'it is a round number', 'it is too high', 'targets are not permitted'], 0, 'Comparison with competitors may supplement, not replace.'],
      ['Case: the board minutes show:', ['insufficient documentation of information, questions and reasons', 'effective governance', 'a violation of accounting rules', 'an audit result'], 0, 'Brief, opaque minutes were described as weak practice.'],
      ['Case: the contingency plan is weak because:', ['new shares may be impossible to place in a crisis', 'it is too long', 'shares are not capital', 'it includes several options'], 0, 'Several feasible measures, ranked by effect, are needed.'],
      ['Which is not one of the seven principles?', ['Guaranteed minimum dividend', 'Robust internal controls', 'Effective loss estimation', 'Effective governance'], 0, 'Distributions result from the process.'],
      ['Loss models based on net charge-offs for the whole portfolio are weak because they:', ['ignore changes in composition and quality', 'use macro variables', 'are too detailed', 'overstate losses always'], 0, 'If the mix changes, the past rate no longer applies.'],
      ['An advantage of rating transition models is that they:', ['provide both losses and risk weights', 'need no data', 'exclude defaults', 'replace scenarios'], 0, 'Downgrades raise RWA and thus burden the denominator.'],
      ['A model built for normal conditions may be used in capital planning:', ['only after validation for stressed conditions', 'without examination', 'never', 'if it gives low losses'], 0, 'Relations can change at the edges.'],
      ['Management overlays should be:', ['justified, documented and independently reviewed', 'prohibited', 'kept secret from the board', 'used mainly to improve results'], 0, 'They complement models where data are lacking.'],
      ['When a loan portfolio grows fast, its current loss rate:', ['underestimates future losses, as young loans have hardly defaulted yet', 'overestimates them', 'is exact', 'is independent of age'], 0, 'Vintage analysis reveals this.'],
      ['Internal audit in capital planning should:', ['review the process as a whole', 'estimate losses', 'decide on dividends', 'only check individual spreadsheets'], 0, 'Also the interaction of components and controls.'],
    ],
    sum: {
      formulas: [['target', 'limit + decline + allowance', ''], ['expected loss approach', T`$PD\cdot LGD\cdot EAD$`, 'each depending on the scenario'], ['roll rates', 'product of the transition rates', 'by stage of arrears']],
      mistakes: [['Supervisor’s scenario is enough.', 'Own risks.'], ['Average loss in stress.', 'Scenario link.'], ['Only the numerator.', 'RWA rise.'], ['Issue shares in a crisis.', 'Feasibility.']],
      terms: [['charge-off', 'writing off a loan'], ['PPNR', 'income before loan losses'], ['custody', 'safekeeping of securities'], ['trigger', 'threshold that causes an action'], ['EAD', 'exposure at default']],
      goals: [['Capital Plan Rule, principles', '<a href="#cp-sev">Part 1</a>, T1'], ['Losses, revenues, expenses', '<a href="#cp-est">Part 2</a>, T2, P2–P4'], ['Policy, scenarios, impact', '<a href="#cp-pol">Part 3</a>, T3, T4, P1, P5'], ['Controls, governance', '<a href="#cp-con">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/ecframeworks">Range of Practices in Economic Capital Frameworks</a>. Next: <a href="#/frm2or/basel">Capital Regulation Before the Global Financial Crisis</a>.',
    },
    defs: { d: ['Decline of the capital ratio in the stress scenario', ''], O: ['Loans granted in year v', ''], s: ['Loss rate at a given age', ''], m: ['Multiplier for the state of the economy', ''], B: ['Outstanding amount', ''], PD: ['Probability of default', ''], LGD: ['Loss given default', ''], EAD: ['Exposure at default', ''] },
    symbols: [[T`\Delta_{\text{stress}}`, 'd'], ['O_v', 'O'], ['s_{t-v}', 's'], ['m_t', 'm'], ['B_{v,t}', 'B'], ['PD', 'PD'], ['LGD', 'LGD'], ['EAD', 'EAD']],
    terms: [['holding company', 'Company that owns shares in others.'], ['buy-backs', 'Purchase of own shares.'], ['arrears', 'Payments overdue.']],
  });
})();
