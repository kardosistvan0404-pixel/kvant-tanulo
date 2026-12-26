/* FRM Part II · Operational Risk and Resilience · Case Study: Model Risk and Model Validation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizErr(root) {
    caseLab(root, 'Execution error or conceptual error?', 'Did it fail to do what it should, or did it do the wrong thing perfectly?', [
      ['Hidden rows of a spreadsheet reappear in the PDF.', 0, 'Execution error', 'Barclays and Lehman, 2008.'],
      ['Correlation is estimated from a few calm years and used for pricing in a crisis.', 1, 'Conceptual error', 'Gaussian copula for CDOs.'],
      ['One team calculates in pounds-force, the other in newtons.', 0, 'Execution error', 'NASA’s Mars Climate Orbiter, 1999: wrong unit at an interface.'],
      ['A normal distribution is assumed for losses with fat tails.', 1, 'Conceptual error', 'The code may be flawless.'],
      ['A sum is divided by the total instead of the average of two values.', 0, 'Execution error', 'The London Whale’s VaR, 2012: volatility was halved.'],
    ], ['Execution error', 'Conceptual error']);
  }

  function vizCop(root) {
    const f = frame(root, 'Gaussian copula: how correlation moves the price', 'Pool of 100 loans, 5% default probability each, no recovery. Tranche: losses between two limits.');
    const r = slider(f.ctr, { label: 'Correlation assumed when pricing', min: 0, max: 0.8, step: 0.02, value: 0.1, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'Correlation in reality', min: 0, max: 0.8, step: 0.02, value: 0.5, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Senior tranche starts at', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const z0 = -1.6449, G = linspace(-6, 6, 240);
    function upd() {
      const el = (rho, lo, hi) => { let t = 0, w = 0; G.forEach(m => { const f0 = Math.exp(-m * m / 2), p = rho > 0 ? normCdf((z0 - Math.sqrt(rho) * m) / Math.sqrt(1 - rho)) : 0.05; t += f0 * Math.max(0, Math.min(hi, p) - lo); w += f0; }); return t / w / (hi - lo); }, X = linspace(0, 0.8, 40), sen = X.map(x => [x, el(x, a.value, 1)]), m = Math.max(...sen.map(q => q[1]), 1e-6) * 1.1, A = el(r.value, a.value, 1), B = el(s.value, a.value, 1);
      draw(f.plot, { height: 190, x: { domain: [0, 0.8], label: 'Correlation', format: n1 }, y: { domain: [0, m], label: 'Expected loss of the senior tranche', format: p1 }, series: [{ type: 'line', data: sen, color: C1, width: 3 }, { type: 'points', data: [[r.value, A]], color: MUTED, r: 7 }, { type: 'points', data: [[s.value, B]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Priced with: <b>${p2(A)}</b></span><span>Reality: <b>${p2(B)}</b>${A > 1e-5 ? ` (${n0(B / A)} times)` : ''}</span><span>First-loss tranche (0 to 5%): ${p0(el(r.value, 0, 0.05))} against ${p0(el(s.value, 0, 0.05))}</span>`;
      explain(f.calc, [['Default probability of the pool in state m (large homogeneous pool):', T`p(m) = \Phi\!\left(\frac{-1.645 - \sqrt{\rho}\,m}{\sqrt{1-\rho}}\right)`], ['The expected loss of the pool is always 5%. Correlation only shifts it between tranches: from the first-loss tranche to the senior one. The formula was right; the number put in came from credit default swap prices of a few good years.', null]]);
    }
    upd();
  }

  function vizXls(root) {
    const f = frame(root, 'Hidden rows', 'Offer list with trading contracts. 1,000 rows, 179 of them hidden because they were not to be bought.');
    let h = true, c = false; button(f, 'Convert to PDF', () => { h = false; upd(); }); button(f, 'Hide again', () => { h = true; upd(); }); button(f, 'Control total: on / off', () => { c = !c; upd(); });
    const D = [['Contract 101', 12.4, 1], ['Contract 102', 8.1, 0], ['Contract 103', 30.2, 1], ['Contract 104', 19.7, 0], ['Contract 105', 5.6, 1]];
    function upd() {
      const V = D.filter(d => !h || d[2]), S = V.reduce((a, d) => a + d[1], 0);
      f.plot.innerHTML = table(['Row', 'Value (million)', 'Wanted?'], V.map(d => [d[0], n1(d[1]), d[2] ? 'yes' : '<b>no</b>']).concat([['Total', `<b>${n1(S)}</b>`, '']]));
      f.out.innerHTML = `<span>Visible: <b>${V.length}</b> contracts, total <b>${n1(S)}</b></span><span>${c ? (Math.abs(S - 48.2) < 0.05 ? 'Control total 48.2: correct' : '<b>Control total 48.2 violated: stop!</b>') : 'No control total agreed'}</span>`;
      explain(f.calc, [['A control total or number of rows agreed beforehand would have cost a minute. The mistake was noticed only after the court had approved the sale; a motion was necessary to correct it.', T`12.4 + 30.2 + 5.6 = 48.2`]]);
    }
    upd();
  }

  function vizUni(root) {
    const f = frame(root, 'Units: pounds-force or newtons?', 'The ground software supplied thruster impulses in pound-force seconds; the navigation expected newton seconds.');
    const n = slider(f.ctr, { label: 'Number of small manoeuvres', min: 0, max: 100, step: 5, value: 50, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Effect of each on the flight path (km)', min: 0.1, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const err = n.value * e.value * 3.448, alt = 226 - err, m = 230;
      f.plot.innerHTML = bars([{ label: 'Planned altitude', off: 0, w: 100 * 226 / m, color: C1, text: '226 km' }, { label: 'Lowest survivable', off: 0, w: 100 * 80 / m, color: MUTED, text: '80 km' }, { label: 'Actual', off: 0, w: Math.max(0, 100 * alt / m), color: C2, text: `${n0(alt)} km` }]);
      f.out.innerHTML = `<span>${alt < 80 ? '<b>Probe lost</b>' : 'Probe survives'}</span><span>Actual course in 1999: about 57 km</span>`;
      explain(f.calc, [['One pound-force is 4.448 newtons, so each effect was underestimated by a factor of 4.45. The unaccounted part is 3.448 times the reported one:', T`226 - ${n.value}\cdot ${F(e.value, 1)}\cdot 3.448 = ${F(alt, 0)}\ \text{km}`], ['Simplified. Navigators had noticed discrepancies weeks earlier, but not on the proper form. In finance the same error is called: wrong currency, percent instead of basis points, clean instead of dirty price.', null]]);
    }
    upd();
  }

  function vizCon(root) {
    const f = frame(root, 'Point-in-time validation or continuous monitoring?', 'A model loses quality; when is it noticed?');
    const t0 = slider(f.ctr, { label: 'Deterioration starts in month', min: 1, max: 36, step: 1, value: 8, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Months between full validations', min: 6, max: 48, step: 6, value: 36, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Months between monitoring reports', min: 1, max: 12, step: 1, value: 1, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Additional loss per month, growing (thousand)', min: 5, max: 200, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const a = Math.ceil(t0.value / v.value) * v.value - t0.value, b = Math.ceil((t0.value + 2) / m.value) * m.value - t0.value, L = k => d.value * k * (k + 1) / 2, mx = Math.max(L(a), L(b), 1);
      f.plot.innerHTML = bars([{ label: 'Only full validation', off: 0, w: 100 * L(a) / mx, color: C2, text: `${a} months: ${n0(L(a))}` }, { label: 'Continuous monitoring', off: 0, w: 100 * L(b) / mx, color: C1, text: `${b} months: ${n0(L(b))}` }]);
      f.out.innerHTML = `<span>Difference: <b>${n0(L(a) - L(b))} thousand</b></span>`;
      explain(f.calc, [['Loss grows month by month (1, 2, 3 ... times the basic amount); monitoring needs two months to be sure:', T`${d.value}\cdot \frac{${a}\cdot ${a + 1}}{2} = ${F(L(a), 0)}`], ['Continuous monitoring costs little per month and finds changes that happen between two validations.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/modelcase', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 16',
    title: 'Case Study: Model Risk and Model Validation',
    lead: 'A formula that priced a trillion-dollar market. A spreadsheet with hidden rows. A space probe that burned up because someone calculated in pounds. Three failures, and in none of them was the mathematics wrong. Model risk rarely lives in the equations. It lives in what one puts in, how one passes it on, and what one believes afterwards.',
    tex: T`p(m) = \Phi\!\left(\frac{\Phi^{-1}(p) - \sqrt{\htmlClass{c-prem}{\rho}}\,\htmlClass{c-beta}{m}}{\sqrt{1-\htmlClass{c-prem}{\rho}}}\right)`,
    legend: [['c-beta', 'state of the economy'], ['c-prem', 'the number that ruined everything']],
    story: [
      ['mc-cas', '<rect x="10" y="16" width="28" height="34" fill="none" stroke="currentColor" stroke-width="5"/><rect x="46" y="16" width="28" height="34" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><rect x="82" y="16" width="28" height="34" fill="none" stroke="currentColor" stroke-width="5"/>', 'Three cases', 'Formula, spreadsheet, probe'],
      ['mc-cau', '<path d="M12 32 H70 M12 14 L40 32 M12 50 L40 32" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="86" cy="32" r="13" fill="var(--hero-accent)"/>', 'Causes', 'Execution or concept'],
      ['mc-war', '<path d="M60 8 L104 56 H16 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 24 V40" stroke="var(--hero-accent)" stroke-width="7"/><circle cx="60" cy="48" r="4" fill="var(--hero-accent)"/>', 'Warning signs', 'What could have been noticed'],
      ['mc-les', '<path d="M40 38 A20 20 0 1 1 80 38 C76 44 74 46 74 50 H46 C46 46 44 44 40 38 Z" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M48 58 H72" stroke="currentColor" stroke-width="5"/>', 'Lessons', 'Continuous, not selective'],
    ],
    secs: [
      ['mc-theory', '0. Theory', 'Rare, expensive, embarrassing', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Execution risk</b><p>The model does not do what it was designed for: code, data, operation.</p></div>
<div><b>Conceptual error</b><p>Wrong assumption or method.</p></div>
<div><b>CDO</b><p>Collateralised debt obligation: loans pooled and divided into tranches.</p></div>
<div><b>Copula</b><p>Function that joins individual distributions to a joint one.</p></div>
<div><b>MRM</b><p>Model risk management: independent second-line function.</p></div>
<div><b>Tool</b><p>Calculation without uncertain estimates; still needs controls.</p></div>
<div><b>Parallel run</b><p>Old and new system side by side.</p></div>
<div><b>QA and QC</b><p>Quality assurance and control in the first line.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>An early case: in 1987 to 1988 and again in the 1990s several banks lost large sums because traders entered their own volatilities for long-dated options that nobody checked. In 1997 NatWest lost 90 million pounds that way. “Model risk” became a term of its own, first used in a paper by Emanuel Derman in 1996. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: tail risk of thinking</h3>
<p>Most model errors are harmless or discovered in time. This makes careless. Catastrophes happen when several small errors meet an extreme situation. Which of them will be the one, nobody can say beforehand. Therefore boring diligence with everyone.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A model is right in a context.</b> When this changes, it may become entirely wrong.</p>
<p><b>2. Users know its limits.</b> Usually only the developers know them.</p>
<p><b>3. The second line finds errors.</b> It must not become an excuse for the first.</p>
</div>`],
      ['mc-cas', '1. Three cases', 'Formula, spreadsheet, probe', T`
<h3>Gaussian copula and CDOs</h3>
<p>Around 2000 a method was published that derived the joint probability of defaults from prices of credit default swaps instead of historical data. Short, elegant, one parameter. Rating agencies, banks and investors adopted it; the market grew to hundreds of billions a year. But credit default swaps had existed only for a few years, all of them with rising house prices.</p>
<viz vizCop>
<h3>Barclays, Lehman and a spreadsheet</h3>
<p>18 September 2008: three days after Lehman’s failure Barclays wants to buy parts. A few hours before the deadline the law firm receives a file with 1,000 rows and 24,000 cells; 179 contracts that were not to be bought are hidden, not deleted. During conversion to PDF they become visible and part of the offer. Noticed on 1 October, after approval.</p>
<viz vizXls>
<h3>Mars Climate Orbiter</h3>
<p>23 September 1999: a probe costing 125 million dollars disappears behind Mars. A supplier had delivered data in imperial units, NASA calculated metrically.</p>
<viz vizUni>`],
      ['mc-cau', '2. Causes', 'Execution or concept', T`
<viz vizErr>
<table class="t"><thead><tr><th>Case</th><th>Type</th><th>Actual mistake</th></tr></thead><tbody>
<tr><td>Copula</td><td>conceptual, and misuse</td><td>correlation from a short calm period; users did not question a black box that earned money</td></tr>
<tr><td>Barclays</td><td>execution, a tool</td><td>time pressure, hidden instead of deleted, no check at handover</td></tr>
<tr><td>NASA</td><td>execution, interface</td><td>unit not specified, discrepancies not followed up</td></tr>
</tbody></table>
<p>Model risk regarding copulas in detail: <a href="#/frm2mr/copulas">Copulas</a>, products: <a href="#/frm2cr/structured">Structured credit</a>.</p>`],
      ['mc-war', '3. Warning signs', 'What could have been noticed', T`
<ul><li>One number replaces a judgement, and everybody uses the same one.</li><li>Prices react wildly to small changes of a parameter.</li><li>The estimation sample contains no bad year.</li><li>Critics are answered with profits.</li><li>Data pass by hand through several programs.</li><li>Differences are explained away (“it always is a bit off”).</li><li>Time pressure removes the check, not the deadline.</li></ul>
<deal dealWar>`],
      ['mc-les', '4. Lessons', 'Continuous, not selective', T`
<h3>Role of the model risk function</h3>
<ul><li>second line, independent of development, staffed with experts;</li><li>responsible for the whole life cycle: standards for documentation, data, versions;</li><li>replicates, tests, explains the black box and communicates limits in plain language to users;</li><li>classifies models by materiality and complexity.</li></ul>
<table class="t"><thead><tr><th>Tier</th><th>Depth</th></tr></thead><tbody>
<tr><td>High</td><td>full validation every 2 to 3 years with own replication</td></tr>
<tr><td>Medium</td><td>full validation less often, sample tests</td></tr>
<tr><td>Low</td><td>plausibility</td></tr>
<tr><td>All</td><td>annual review whether something has changed; monitoring in line with use</td></tr>
</tbody></table>
<viz vizCon>
<p>Guidance: <a href="#/frm2or/modelguidance">Model risk management</a>.</p>`],
      ['mc-prac', 'In practice', 'Controls for an important spreadsheet', T`
<ol class="steps">
<li><b>Find</b><span class="who">finance</span><p>File for the liquidity report, 14 sheets.</p></li>
<li><b>Register</b><span class="who">model risk</span><p>Tool, not a model; importance high.</p></li>
<li><b>Remove hidden things</b><span class="who">owner</span><p>Two hidden sheets, 31 hidden rows.</p></li>
<li><b>Separate</b><span class="who">owner</span><p>Inputs, calculation, output; each with units.</p></li>
<li><b>Protect</b><span class="who">IT</span><p>Formulas locked, versions kept.</p></li>
<li><b>Control totals</b><span class="who">owner</span><p>Compared automatically with the general ledger.</p></li>
<li><b>Second person</b><span class="who">colleague</span><p>Recalculates three cells by hand each month.</p></li>
<li><b>Replace</b><span class="who">IT</span><p>Proper application by the end of next year.</p></li>
</ol>`],
    ],
    deals: { dealWar: { w: 740, h: 270, aria: 'How a small error becomes a catastrophe', nodes: { E: { x: 110, y: 65, label: 'Small error', sub: 'unit, row, parameter', kind: 'me', w: 160 }, C: { x: 110, y: 210, label: 'Missing check', sub: 'time, money, trust', kind: 'me', w: 160 }, S: { x: 390, y: 135, label: 'Unusual situation', sub: 'crisis, deadline', kind: 'mkt', w: 170 }, L: { x: 645, y: 135, label: 'Catastrophe', sub: 'nobody expected it', kind: 'mkt', w: 140 } }, edges: [{ from: 'E', to: 'S', label: '', color: 'c2' }, { from: 'C', to: 'S', label: '', color: 'c2' }, { from: 'S', to: 'L', label: '', color: 'c2' }], caption: 'Each element alone happens every day without consequences. That is why nobody takes them seriously.' } },
    viz: { vizErr, vizCop, vizXls, vizUni, vizCon },
    qa: [
      ['Define a model and describe two ways in which model risk arises.', 'A model uses data and assumptions to produce uncertain quantitative estimates. Execution risk arises when it does not do what it was designed to do, for example through coding, data or implementation errors; it also affects simple tools. Conceptual errors arise from wrong assumptions or techniques, or from use in a context where assumptions no longer hold.', ['uncertain estimate', 'execution', 'conceptual']],
      ['Which lessons does the Gaussian copula case teach?', 'The formula was implemented correctly, but correlation was derived from a short, benign period and treated as constant. In 2008 it moved dramatically and prices collapsed. Users trusted a black box because it was simple and profitable, and warnings were ignored. Model risk management must make assumptions transparent and ensure that users know when a model should no longer be used.', ['short benign sample', 'blind trust', 'communicate limits']],
      ['What does the Barclays spreadsheet case show?', 'A spreadsheet is no model, since it contained no uncertain estimates, yet an error could have cost millions: hidden rows for 179 contracts reappeared when the file was converted under time pressure. Tools need controls as well: separation of versions, control totals, a second pair of eyes, and clear handover.', ['tool without uncertainty', 'time pressure', 'simple controls']],
      ['Which best practices apply to model risk management?', 'An independent expert function in the second line covering the entire life cycle; inventory and tiering; full validations with replication for high tiers; annual reviews for all; monitoring by model owners at a suitable frequency; clear communication of limits; and quality control in the first line. The trend goes from point-in-time to continuous monitoring.', ['independent, life cycle', 'tiering', 'continuous']],
      ['Why is model risk underestimated, and how can its management be justified?', 'Most errors are caught or harmless; large losses are rare and need a combination of circumstances. So costs are visible every year, benefits hardly ever, and management horizons are short. Justification comes from cases, estimates of possible losses, and the fact that nobody can tell in advance which small error will be the catastrophic one.', ['tail risk', 'costs visible, benefit not', 'unpredictable']],
    ],
    probs: [
      ['Unit error (2 points)', 'One pound-force is 4.448 newtons. The true impulse is 100 N·s in 50 manoeuvres each; the software interprets the number in lbf·s as N·s. Reported and missing total?', [
        ['Reported', T`$$5{,}000/4.448 = 1{,}124$$`],
        ['Missing', T`$$3{,}876 = 78\%$$`]]],
      ['Financial unit error (2 points)', 'A spread of 45 basis points is entered as 0.45 instead of 0.0045. Nominal 20 million. Annual amount calculated and correct?', [
        ['Correct', T`$$90{,}000$$`],
        ['Wrong', T`$$9{,}000{,}000:\ \text{factor}\ 100$$`]]],
      ['Copula in a bad state (3 points)', 'p = 5%, m = −2 (bad state). Conditional default probability with ρ = 0.1 and ρ = 0.5?', [
        ['ρ = 0.1', T`$$\Phi\left(\frac{-1.645 + 0.632}{0.949}\right) = \Phi(-1.067) = 14.3\%$$`],
        ['ρ = 0.5', T`$$\Phi\left(\frac{-1.645 + 1.414}{0.707}\right) = \Phi(-0.326) = 37.2\%$$`]]],
      ['London Whale effect (3 points)', 'Volatility change is to be divided by the average of two rates (6% and 4%) but is divided by their sum. By what factor is the relative change, and thus volatility, too small?', [
        ['Correct', T`$$2/5 = 40\%$$`],
        ['Wrong', T`$$2/10 = 20\%:\ \text{half}$$`]]],
      ['Monitoring (2 points)', 'Deterioration costs 40,000 in the first month, 80,000 in the second, and so on. Discovered after 28 months or after 2?', [
        ['28', T`$$40{,}000\cdot 406 = 16.24\ \text{million}$$`],
        ['2', T`$$120{,}000$$`]]],
    ],
    vignette: '<p><b>Case.</b> Investment bank Tellus values mortgage tranches with a model whose correlation of 8% has been estimated from the years 2013 to 2019. It has earned 300 million in three years. A junior analyst points out that a correlation of 40% would wipe out all profits. Her superior replies: “The market uses the same number.” Results are passed to accounting in a spreadsheet, where last month thousands were read as millions.</p>',
    mcq: [
      ['Case: the correlation estimate is primarily:', ['a conceptual problem: a period without stress', 'an execution error', 'a typing mistake', 'conservative'], 0, 'As with CDOs before 2007.'],
      ['Case: the superior’s answer shows:', ['confusion of consensus with correctness', 'effective challenge', 'benchmarking of good quality', 'conservatism'], 0, 'If all share the same assumption, all err at the same time.'],
      ['Case: thousands read as millions is:', ['an execution error like NASA’s units', 'a conceptual error', 'market risk', 'fraud'], 0, 'Interfaces need units and plausibility limits.'],
      ['Case: model risk management should first:', ['show sensitivity to correlation and limit use', 'pay a bonus', 'wait for the crisis', 'delete the analyst’s remark'], 0, 'Transparency on assumptions is its most important function.'],
      ['With a Gaussian copula and constant default probability, higher correlation:', ['raises the expected loss of senior tranches', 'raises the expected loss of the pool', 'has no effect on any tranche', 'raises the expected loss of the first-loss tranche'], 0, 'The pool’s expected loss is unchanged; loss is moved from the first-loss to the senior tranche.'],
      ['The Barclays spreadsheet was:', ['a tool in which nevertheless an expensive error occurred', 'a model with a wrong assumption', 'a case of external fraud', 'a validated model'], 0, 'Values were known; the error lay in handling.'],
      ['What would have been the simplest effective control in this case?', ['Comparing number of rows and totals before and after conversion', 'A new copula', 'An additional lawyer on the board', 'Insurance'], 0, '821 and 1,000 rows do not match.'],
      ['Execution errors are typically:', ['clearly right or wrong and often trivial', 'a matter of opinion', 'impossible to discover', 'limited to complex models'], 0, 'Conceptual questions, by contrast, can have several justifiable answers.'],
      ['A strong second line carries the danger that:', ['the first line becomes careless', 'models become too simple', 'audit becomes superfluous', 'no models are developed'], 0, 'Developers remain responsible for quality.'],
      ['Tiering of models serves to:', ['align depth of validation with risk', 'rank developers', 'avoid validation', 'determine prices'], 0, 'Criteria are materiality and complexity.'],
      ['The trend in model risk management is towards:', ['continuous monitoring', 'one validation in a lifetime', 'purely manual checks', 'abolition of documentation'], 0, 'Models are recalibrated more often and environments change faster.'],
      ['Which statement on the Gaussian copula crisis is most accurate?', ['The main problem was uncritical use with unsuitable inputs', 'The formula was miscalculated', 'The model was never used', 'Regulators had prohibited it'], 0, 'Responsibility lies with those who relied on it without understanding its limits.'],
    ],
    sum: {
      formulas: [['conditional default', T`$\Phi\!\left(\tfrac{\Phi^{-1}(p)-\sqrt\rho m}{\sqrt{1-\rho}}\right)$`, 'one-factor copula'], ['units', '1 lbf = 4.448 N', '1 bp = 0.0001'], ['control total', 'rows and sums before = after', '']],
      mistakes: [['Everybody uses it = right.', 'Common error.'], ['Spreadsheet = harmless.', 'Barclays.'], ['Validated = safe for ever.', 'Context changes.'], ['Blame the formula.', 'Its use.']],
      terms: [['tranche', 'slice of a pool’s losses'], ['black box', 'system whose workings users do not know'], ['replication', 'independent recalculation'], ['quant', 'mathematical modeller'], ['version control', 'recording each change']],
      goals: [['Model, sources of risk', '<a href="#mc-cau">Part 2</a>, T1, P1, P2'], ['Three cases', '<a href="#mc-cas">Parts 1</a> and <a href="#mc-war">3</a>, T2, T3, P3, P4'], ['Role of MRM, best practices', '<a href="#mc-les">Part 4</a>, T4, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/modelguidance">Supervisory Guidance on Model Risk Management</a>. Next: <a href="#/frm2or/bankstress">Stress Testing Banks</a>.',
    },
    defs: { p: ['Unconditional default probability of a loan', ''], rho: ['Correlation between the loans', ''], m: ['State of the economy, standard normal', ''], Phi: ['Distribution function of the standard normal distribution', ''] },
    symbols: [[T`\rho`, 'rho'], ['m', 'm'], ['p', 'p'], [T`\Phi`, 'Phi']],
    terms: [['credit default swaps', 'Insurance against default of a borrower.'], ['London Whale', 'JPMorgan’s loss of about 6 billion dollars in 2012.'], ['general ledger', 'Main book of accounts.']],
  });
})();
