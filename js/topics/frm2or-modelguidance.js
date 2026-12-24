/* FRM Part II · Operational Risk and Resilience · Supervisory Guidance on Model Risk Management
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizMod(root) {
    caseLab(root, 'Is it a model?', 'Definition of the 2011 guidance: quantitative method that turns inputs into quantitative estimates using theories and assumptions.', [
      ['Logistic regression estimating probabilities of default', 0, 'Model', 'Input, processing, reporting: all three components are present.'],
      ['Spreadsheet adding up all branch expenses', 1, 'Not a model', 'No uncertainty and no assumptions; still needs controls, as an error can be expensive.'],
      ['Experts’ ratings converted into a score and a loss estimate', 0, 'Model', 'Inputs may be qualitative as long as the output is quantitative.'],
      ['Rule: payments over 10,000 need a second signature', 1, 'Not a model', 'A deterministic rule. The 2026 guidance excludes such rules explicitly.'],
      ['Purchased software calculating the value of options', 0, 'Model', 'Vendor models are included.'],
    ], ['Model', 'Not a model']);
  }

  function vizSrc(root) {
    const f = frame(root, 'Two sources of model risk', 'A straight line is fitted between x = 0 and x = 4; reality is slightly curved.');
    const c = slider(f.ctr, { label: 'Curvature of reality', min: 0, max: 0.5, step: 0.02, value: 0.14, format: n2 }, upd);
    const u = slider(f.ctr, { label: 'The model is used at x =', min: 0, max: 10, step: 0.5, value: 8, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Programming error: slope multiplied by', min: 0.5, max: 1.5, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const g = x => 2 + x + c.value * x * x, xs = linspace(0, 4, 40), m = mols(xs.map(x => [1, x]), xs.map(g)), b = m.b || m.beta || m, a0 = b[0], b0 = b[1] * e.value, h = x => a0 + b0 * x, X = linspace(0, 10, 60), top = Math.max(g(10), h(10)) * 1.05;
      draw(f.plot, { height: 200, x: { domain: [0, 10], label: 'Input x', format: n0 }, y: { domain: [0, top], label: 'Result', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C2, width: 3 }, { type: 'line', data: X.map(x => [x, h(x)]), color: C1, width: 3, dash: '6 4' }, { type: 'vline', value: 4, color: MUTED }, { type: 'points', data: [[u.value, h(u.value)], [u.value, g(u.value)]], color: C4, r: 5 }] });
      f.out.innerHTML = `<span>Model <b>${n1(h(u.value))}</b>, reality <b>${n1(g(u.value))}</b>: error <b>${p0(Math.abs(h(u.value) - g(u.value)) / g(u.value))}</b></span><span>${u.value > 4 ? '<b>Outside the range of development</b>' : 'Within the range of development'}</span>`;
      explain(f.calc, [['Source 1: fundamental error in theory, data or code (change the last slider). Source 2: a correct model is used where it does not apply (to the right of the grey line). Within the range the line is excellent; no validation there reveals the problem.', T`${F(a0, 2)} + ${F(b0, 2)}\cdot ${F(u.value, 1)} = ${F(h(u.value), 1)}`]]);
    }
    upd();
  }

  function vizSen(root) {
    const f = frame(root, 'Sensitivity analysis', 'Expected loss from PD, LGD and exposure. Which input deserves attention?');
    const d = slider(f.ctr, { label: 'Shock to each input (relative)', min: 0.05, max: 0.5, step: 0.05, value: 0.2, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation used for the 99.9% loss', min: 0.02, max: 0.4, step: 0.01, value: 0.15, format: n2 }, upd);
    const p = slider(f.ctr, { label: 'PD', min: 0.002, max: 0.1, step: 0.002, value: 0.02, format: p1 }, upd);
    const qn = q => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (normCdf(c) < q) a = c; else b = c; } return a; };
    function upd() {
      const g = (pd, l, rho) => l * normCdf((qn(pd) + Math.sqrt(rho) * qn(0.999)) / Math.sqrt(1 - rho)), B = g(p.value, 0.45, r.value), D = [['PD', g(p.value * (1 - d.value), 0.45, r.value), g(p.value * (1 + d.value), 0.45, r.value)], ['LGD', g(p.value, 0.45 * (1 - d.value), r.value), g(p.value, 0.45 * (1 + d.value), r.value)], ['Correlation', g(p.value, 0.45, r.value * (1 - d.value)), g(p.value, 0.45, r.value * (1 + d.value))], ['All together', g(p.value * (1 - d.value), 0.45 * (1 - d.value), r.value * (1 - d.value)), g(p.value * (1 + d.value), 0.45 * (1 + d.value), r.value * (1 + d.value))]], m = Math.max(...D.map(x => x[2]));
      f.plot.innerHTML = bars(D.map((x, i) => ({ label: x[0], off: 100 * x[1] / m, w: 100 * (x[2] - x[1]) / m, color: i === 3 ? C2 : C1, text: `${p1(x[1])} to ${p1(x[2])}` })));
      f.out.innerHTML = `<span>Base value: <b>${p1(B)}</b> of exposure</span><span>All inputs together: <b>${p1(D[3][2] - B)}</b> above it</span>`;
      explain(f.calc, [['Changing several inputs at the same time reveals interactions: the total effect upwards is greater than the sum of the single ones.', T`${F(100 * (D[0][2] + D[1][2] + D[2][2] - 3 * B), 1)} \;\text{vs}\; ${F(100 * (D[3][2] - B), 1)}\ \text{percentage points}`]]);
    }
    upd();
  }

  function vizBac(root) {
    const f = frame(root, 'Outcomes analysis: are predicted defaults reached?', 'Predicted PD against observed defaults, 95% band.');
    const n = slider(f.ctr, { label: 'Loans', min: 100, max: 20000, step: 100, value: 2000, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Predicted PD', min: 0.005, max: 0.1, step: 0.005, value: 0.02, format: p1 }, upd);
    const o = slider(f.ctr, { label: 'Observed default rate', min: 0, max: 0.15, step: 0.001, value: 0.029, format: p1 }, upd);
    function upd() {
      const s = Math.sqrt(p.value * (1 - p.value) / n.value), z = (o.value - p.value) / s, X = linspace(Math.max(0, p.value - 5 * s), p.value + 5 * s, 80), g = x => Math.exp(-((x - p.value) ** 2) / 2 / s / s), hi = Math.max(p.value + 5 * s, o.value * 1.05);
      draw(f.plot, { height: 170, x: { domain: [Math.max(0, p.value - 5 * s), hi], label: 'Default rate', format: p1 }, y: { domain: [0, 1.08], label: 'Distribution if the model is right', format: () => '' }, series: [{ type: 'area', data: X.map(x => [x, g(x)]), color: C1 }, { type: 'vline', value: p.value + 1.96 * s, color: MUTED }, { type: 'vline', value: o.value, color: C2 }] });
      f.out.innerHTML = `<span>z = <b>${s2(z)}</b></span><span>${Math.abs(z) > 1.96 ? '<b>Outside the band: investigate</b>' : 'Compatible with the model'}</span>`;
      explain(f.calc, [['Standardised deviation:', T`\frac{${F(o.value, 3)} - ${F(p.value, 3)}}{\sqrt{${F(p.value, 3)}\cdot ${F(1 - p.value, 3)}/${n.value}}} = ${F(z, 2)}`], ['Defaults are correlated in reality, so the true band is wider: an excess may be the economy and not the model. An outlier is the start of an investigation, not its result.', null]]);
    }
    upd();
  }

  function vizTir(root) {
    const f = frame(root, 'How strictly should this model be treated?', 'Classification by materiality and complexity.');
    const m = slider(f.ctr, { label: 'Exposure decided on (million)', min: 1, max: 5000, step: 1, value: 800, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Complexity', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    const u = slider(f.ctr, { label: 'Uncertainty of data and assumptions', min: 1, max: 5, step: 1, value: 3, format: n0 }, upd);
    let r = false; button(f, 'Regulatory purpose: yes / no', () => { r = !r; upd(); });
    function upd() {
      const s = Math.min(5, 1 + Math.log10(m.value) * 1.1), t = 0.5 * s + 0.25 * c.value + 0.25 * u.value, k = r || t >= 3.5 ? 1 : t >= 2.3 ? 2 : 3;
      f.plot.innerHTML = table(['Tier', 'Validation', 'Monitoring', 'Annual review'], [['1', 'full scope, every 2 to 3 years, replication', 'monthly or quarterly', 'yes'], ['2', 'full scope every 3 to 4 years', 'quarterly or half-yearly', 'yes'], ['3', 'documentation and plausibility', 'annually', 'short']], [k - 1]);
      f.out.innerHTML = `<span>Score ${n1(t)}: <b>tier ${k}</b>${r ? ' (regulatory purpose)' : ''}</span>`;
      explain(f.calc, [['Own example weighting, half for materiality:', T`0.5\cdot ${F(s, 1)} + 0.25\cdot ${c.value} + 0.25\cdot ${u.value} = ${F(t, 1)}`], ['Aggregate risk matters too: ten small models with the same wrong house price data are one big model.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/modelguidance', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 15',
    title: 'Supervisory Guidance on Model Risk Management',
    lead: 'A model is a simplification with a decimal point. The simplification is the purpose, the decimal point the danger: it looks like knowledge. American regulators wrote a short text about this in 2011 that shaped a whole profession, and replaced it in 2026. Its core has survived: somebody competent, independent and influential must be allowed to say “I do not believe this”.',
    tex: T`\text{model risk} = \htmlClass{c-beta}{\text{wrong model}}\ \text{or}\ \htmlClass{c-prem}{\text{right model, wrong use}}`,
    legend: [['c-beta', 'error in theory, data, code'], ['c-prem', 'outside its scope']],
    story: [
      ['mg-src', '<path d="M12 52 L108 12" stroke="currentColor" stroke-width="5" stroke-dasharray="8 5"/><path d="M12 54 C50 48 80 40 106 6" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Sources', 'Wrong, or wrongly used'],
      ['mg-dev', '<path d="M36 52 L60 10 L84 52 M44 38 H76" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="10" r="7" fill="var(--hero-accent)"/>', 'Development', 'Purpose, data, tests'],
      ['mg-val', '<rect x="22" y="8" width="76" height="48" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 32 L52 46 L84 18" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Validation', 'Concept, monitoring, outcomes'],
      ['mg-gov', '<rect x="16" y="10" width="88" height="10" fill="var(--hero-accent)"/><path d="M26 22 V56 M60 22 V56 M94 22 V56" stroke="currentColor" stroke-width="8"/>', 'Governance', 'Inventory, policy, audit'],
    ],
    secs: [
      ['mg-theory', '0. Theory', 'All models are wrong, some are used', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Model</b><p>Quantitative method that uses theories and assumptions to process inputs into quantitative estimates.</p></div>
<div><b>Three components</b><p>Input, processing, reporting.</p></div>
<div><b>Model risk</b><p>Potential for adverse consequences of decisions based on incorrect or misused model outputs.</p></div>
<div><b>Effective challenge</b><p>Critical analysis by objective, informed parties who can produce changes.</p></div>
<div><b>Validation</b><p>Verifying that a model works as intended and for its purpose.</p></div>
<div><b>Benchmarking</b><p>Comparison with an alternative model or data.</p></div>
<div><b>Back-testing</b><p>Forecasts against actual outcomes outside the development sample.</p></div>
<div><b>Override</b><p>Model result replaced by judgement.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>“All models are wrong, but some are useful” is a sentence by the statistician George Box from the 1970s. The regulators’ version is less elegant: models are never perfect, and what quality is needed depends on use. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: effective challenge</h3>
<p>It needs incentives (independence, suitable remuneration), competence and influence. If one is missing, validation is a formality: a dependent expert is silent, an ignorant one cannot object, a powerless one is ignored.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Model risk cannot be eliminated,</b> only managed: limits, monitoring, conservatism, other information.</p>
<p><b>2. Conservatism is no excuse</b> for not improving a model. What is conservative for one purpose may be reckless for another.</p>
<p><b>3. Risk grows with complexity, uncertainty, breadth of use and impact.</b></p>
</div>`],
      ['mg-src', '1. Sources', 'Wrong, or wrongly used', T`
<viz vizMod>
<viz vizSrc>
<h3>Which guidance?</h3>
<table class="t"><thead><tr><th></th><th>2011 (SR 11-7, OCC 2011-12; adopted by the FDIC in 2017)</th><th>April 2026 (SR 26-2, OCC 2026-13)</th></tr></thead><tbody>
<tr><td>Status</td><td>text of the learning objectives of this chapter</td><td>replaces the older one; no enforceable standard</td></tr>
<tr><td>Model</td><td>every quantitative method</td><td>complex ones; simple arithmetic and rules excluded; generative and agentic AI not covered</td></tr>
<tr><td>Scope</td><td>all, proportional</td><td>mainly banks above 30 billion dollars in assets</td></tr>
<tr><td>Validation</td><td>at least annual review of whether it is sufficient</td><td>no fixed cycles, according to materiality</td></tr>
<tr><td>Challenge</td><td>incentives, competence, influence</td><td>expertise, independence, standing</td></tr>
</tbody></table>
<p class="small">For the exam learn the text of 2011; for work the current one.</p>`],
      ['mg-dev', '2. Development', 'Purpose, data, tests', T`
<ol><li>Clear statement of <b>purpose</b>.</li><li>Design, theory and logic <b>documented</b>, supported by research and practice; comparison with alternatives.</li><li><b>Data</b> relevant, checked; proxies and adjustments justified.</li><li><b>Tests:</b> accuracy, robustness, stability, behaviour over a range of inputs including extremes, effect on other models.</li><li>Judgemental parts also documented.</li><li><b>Implementation</b> in proper systems with controls.</li></ol>
<viz vizSen>
<h3>Use</h3>
<p>Users give valuable feedback but challenge selectively: they complain about results that disadvantage them, seldom about those that flatter them. Reports should show ranges instead of a single figure and name limits.</p>`],
      ['mg-val', '3. Validation', 'Concept, monitoring, outcomes', T`
<deal dealThr>
<viz vizBac>
<table class="t"><thead><tr><th>Element</th><th>Content</th></tr></thead><tbody>
<tr><td>Conceptual soundness</td><td>documentation, evidence, assumptions, sensitivity, judgement</td></tr>
<tr><td>Ongoing monitoring</td><td>process verification, benchmarking, analysis of overrides, changes in market and products</td></tr>
<tr><td>Outcomes analysis</td><td>back-testing, early warning measures for long horizons</td></tr>
</tbody></table>
<h3>Challenges</h3>
<ul><li>independence: ideally other people than developers and users;</li><li>few data for long horizons or rare events;</li><li>test results ambiguous, several tests necessary;</li><li><b>vendor models:</b> code hidden; require documentation, more sensitivity tests and benchmarks, justify adaptations, plan for the loss of the supplier.</li></ul>`],
      ['mg-gov', '4. Governance', 'Inventory, policy, audit', T`
<viz vizTir>
<table class="t"><thead><tr><th>Role</th><th>Task</th></tr></thead><tbody>
<tr><td>Board and management</td><td>framework, reports on significant models and aggregate risk</td></tr>
<tr><td>Owner (business)</td><td>development, use, performance</td></tr>
<tr><td>Control (validation, risk)</td><td>measurement, limits, authority to restrict use</td></tr>
<tr><td>Internal audit</td><td>examines whether the framework works; does not duplicate validation</td></tr>
</tbody></table>
<p><b>Inventory:</b> all models in use, under development or recently retired, with purpose, restrictions, owner, dates of validation. <b>Documentation</b> so that someone not familiar with the model could understand and continue it.</p>
<p>Applied to VaR: <a href="#/frm2mr/varvalidation">Validating VaR models</a>. Cases: <a href="#/frm2or/modelcase">next chapter</a>.</p>`],
      ['mg-prac', 'In practice', 'Validating a new scoring model', T`
<ol class="steps">
<li><b>Register</b><span class="who">model owner</span><p>Purpose: approve consumer loans up to 30,000.</p></li>
<li><b>Classify</b><span class="who">model risk management</span><p>800 million a year: tier 1.</p></li>
<li><b>Replicate</b><span class="who">validator</span><p>Own code, difference 0.0002.</p></li>
<li><b>Question data</b><span class="who">validator</span><p>Only customers accepted earlier: selection bias.</p></li>
<li><b>Test limits</b><span class="who">validator</span><p>For self-employed people AUC of only 0.58.</p></li>
<li><b>Findings</b><span class="who">validator</span><p>One high, three medium.</p></li>
<li><b>Restrict</b><span class="who">model committee</span><p>Not for the self-employed; 10% surcharge on PD until corrected.</p></li>
<li><b>Monitor</b><span class="who">model owner</span><p>Monthly stability index; alarm above 0.25.</p></li>
</ol>`],
    ],
    deals: { dealThr: { w: 740, h: 180, aria: 'Three core elements of validation', nodes: { A: { x: 105, y: 80, label: 'Concept', sub: 'is the idea sound?', kind: 'bank', w: 150 }, B: { x: 370, y: 80, label: 'Monitoring', sub: 'does it still run properly?', kind: 'me', w: 180 }, C: { x: 635, y: 80, label: 'Outcomes', sub: 'was it right?', kind: 'mkt', w: 150 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'C', label: '', color: 'c1' }], caption: 'Before, during and after use. Results of outcomes analysis lead back to the concept.' } },
    viz: { vizMod, vizSrc, vizSen, vizBac, vizTir },
    qa: [
      ['What is model risk and how does it arise?', 'It is the potential for adverse consequences from decisions based on incorrect or misused model outputs, such as losses, poor decisions or reputational damage. It arises first from fundamental errors in theory, data, calculation or implementation, and second from incorrect or inappropriate use, for example outside the range for which the model was built. It increases with complexity, uncertainty, breadth of use and impact.', ['wrong outputs', 'misuse', 'drivers']],
      ['Which elements does effective model risk management comprise?', 'Robust development, implementation and use; sound validation; and governance with policies, roles, inventory, documentation and audit. Effective challenge runs through all three. Additional means are limits on use, monitoring, conservative adjustments and complementary information. The extent depends on materiality, and risks are assessed individually and in aggregate.', ['development', 'validation', 'governance', 'challenge']],
      ['Describe best practices for developing and implementing models.', 'State the purpose, document theory and choices, compare alternatives, assess data quality and relevance, justify proxies, test accuracy, robustness and stability including extremes, analyse effects on dependent models, document judgement, and implement in controlled systems. Users’ feedback is sought but not taken as an independent challenge.', ['purpose', 'data', 'testing', 'documentation']],
      ['Explain the three core elements of validation.', 'Evaluation of conceptual soundness reviews design, evidence and assumptions, including sensitivity analysis. Ongoing monitoring verifies that the model is implemented correctly and still performs, through process verification, benchmarking and analysis of overrides. Outcomes analysis compares outputs with actual results, especially by back-testing outside the development sample.', ['concept', 'monitoring, benchmarking', 'back-testing']],
      ['Which challenges arise in validating vendor models?', 'Expertise and code lie outside the bank, and data used may not represent its business. The bank requires evidence of development, limits and test results, validates its own use, relies more on sensitivity analysis and benchmarking, documents adaptations, monitors outcomes with its own data, and prepares contingency plans in case the vendor ends support.', ['hidden code', 'own use', 'benchmark, contingency']],
    ],
    probs: [
      ['Back-test of PD (3 points)', '2,000 loans, predicted PD 2%, observed 58 defaults. z-value? Conclusion?', [
        ['Standard error', T`$$\sqrt{0.02\cdot 0.98/2000} = 0.313\%$$`],
        ['z', T`$$(2.9 - 2.0)/0.313 = 2.88$$`],
        ['Conclusion', 'Outside the 95% band; check whether economy or model.']]],
      ['Extrapolation (3 points)', 'A line fitted between 0 and 4 to y = 2 + x + 0.14x² gives approximately y = 1.63 + 1.56x. Error at x = 8?', [
        ['Reality', T`$$2 + 8 + 8.96 = 18.96$$`],
        ['Model', T`$$1.63 + 12.48 = 14.11:\ -26\%$$`]]],
      ['Aggregate risk (2 points)', 'Five models each underestimate losses by 10 million, because all use the same house price data. A sixth independently overestimates by 10. Aggregate error?', [
        ['Total', T`$$-50 + 10 = -40\ \text{million}$$`],
        ['Reading', 'Common data make errors add up instead of cancelling out.']]],
      ['Overrides (2 points)', '1,200 decisions, 180 overridden by humans; of these 150 in favour of approval, with 9% defaults against 3% for the others. Override rate? Reading?', [
        ['Rate', T`$$15\%$$`],
        ['Reading', 'High and one-sided, with worse results: restrict overrides, or the model lacks information that users wrongly believe they have.']]],
      ['Value of validation (3 points)', 'A pricing error of 0.05% on 4 billion of business a year. Probability 10%; validation costs 0.12 million and finds the error with 80%. Benefit?', [
        ['Expected loss', T`$$0.1\cdot 2 = 0.2\ \text{million}$$`],
        ['Net', T`$$0.16 - 0.12 = +0.04\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Orlin buys a model for predicting prepayments of mortgages. The vendor refuses to disclose the code. It was estimated with American data from 2010 to 2020, when interest rates were low. The bank uses it in Europe, where borrowers must pay a penalty for prepaying. The validator reports to the head of the mortgage department and receives a bonus depending on its volume.</p>',
    mcq: [
      ['Case: the main source of model risk is:', ['use outside the conditions for which the model was built', 'a programming error', 'too much data', 'missing insurance'], 0, 'Different country, different contracts, different interest rates.'],
      ['Case: the validator lacks above all:', ['suitable incentives (independence)', 'competence', 'influence on the vendor', 'data'], 0, 'Bonus and reporting line depend on the business being challenged.'],
      ['Case: since the code is secret, the bank should:', ['rely more on sensitivity tests, benchmarking and outcomes on its own data', 'dispense with validation', 'trust the vendor’s certificate', 'program the code itself without documentation'], 0, 'Vendor products are subject to the same principles.'],
      ['Case: which adaptation would need documentation and justification?', ['A correction for European prepayment penalties', 'None', 'The purchase price', 'The vendor’s name'], 0, 'Customisation is part of validation.'],
      ['Effective challenge depends on:', ['incentives, competence and influence', 'number of validators', 'length of reports', 'age of the model'], 0, 'If one is missing, criticism has no effect.'],
      ['Which belongs to ongoing monitoring?', ['Benchmarking against an alternative model', 'Choice of theory', 'Purchase negotiations', 'Payment of bonuses'], 0, 'Together with process verification and analysis of overrides.'],
      ['Back-testing requires:', ['data not used in development', 'the development sample', 'the vendor’s consent', 'a normal distribution'], 0, 'Otherwise one only tests how well the model remembers.'],
      ['A model inventory should contain:', ['models in use, in development and recently retired', 'only regulatory models', 'only models developed in-house', 'only models with errors'], 0, 'With purpose, owner, restrictions and validation status.'],
      ['Internal audit’s role in model risk management is to:', ['assess the effectiveness of the framework', 'repeat all validations', 'develop models', 'approve overrides'], 0, 'It verifies that others do their work.'],
      ['Conservative adjustments to a model:', ['can be useful but do not replace improvement', 'always make a model safe', 'are prohibited', 'eliminate the need for validation'], 0, 'What is conservative depends on use: a high loss forecast lowers a collateral value but may raise a price.'],
      ['The US guidance of April 2026:', ['replaced SR 11-7 and excludes simple calculations from the definition of a model', 'made SR 11-7 a law', 'requires annual full validation of all models', 'covers generative AI in detail'], 0, 'It is based more strongly on materiality; generative AI is explicitly outside its scope.'],
      ['If model and benchmark agree well, this is:', ['evidence in favour, but not proof', 'proof of correctness', 'a sign of an error', 'irrelevant'], 0, 'Both may share the same wrong assumption or data.'],
    ],
    sum: {
      formulas: [['back-test of a rate', T`$z=\tfrac{\hat p-p}{\sqrt{p(1-p)/n}}$`, 'independent defaults'], ['challenge', 'incentives · competence · influence', 'zero if one is missing'], ['override rate', 'overridden / decisions', '']],
      mistakes: [['Good fit = valid.', 'Range of use.'], ['Vendor validates.', 'Own use.'], ['Conservative = right.', 'Depends on purpose.'], ['Spreadsheet needs no control.', 'It does.']],
      terms: [['SR 11-7', 'US guidance on model risk, 2011 to 2026'], ['process verification', 'inputs, code, reports checked'], ['proxy', 'substitute for missing data'], ['tier', 'class by risk'], ['conceptual soundness', 'quality of design']],
      goals: [['Model risk', '<a href="#mg-src">Part 1</a>, T1, P2'], ['Elements of management', '<a href="#mg-gov">Part 4</a>, T2, P3'], ['Development', '<a href="#mg-dev">Part 2</a>, T3, P4'], ['Validation', '<a href="#mg-val">Part 3</a>, T4, T5, P1, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/investor">Case Study: Investor Protection and Compliance</a>. Next: <a href="#/frm2or/modelcase">Case Study: Model Risk and Model Validation</a>.',
    },
    defs: { ph: ['Observed default rate', ''], p: ['Predicted probability of default', ''], n: ['Number of loans', ''], z: ['Standardised deviation', ''] },
    symbols: [[T`\hat p`, 'ph'], ['p', 'p'], ['n', 'n'], ['z', 'z']],
    terms: [['LGD', 'Loss given default.'], ['AUC', 'Measure of ranking quality: 0.5 is chance, 1 perfect.'], ['stability index', 'Measures how far today’s customers differ from the development sample.']],
  });
})();
