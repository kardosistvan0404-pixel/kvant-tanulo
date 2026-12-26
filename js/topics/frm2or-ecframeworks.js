/* FRM Part II · Operational Risk and Resilience · Range of Practices in Economic Capital Frameworks
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizMea(root) {
    const f = frame(root, 'Four risk measures for one loss distribution', 'Loan pool: mostly small losses, sometimes a very large one.');
    const q = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.998, step: 0.002, value: 0.99, format: p1 }, upd);
    const t0 = slider(f.ctr, { label: 'Probability of the crisis state', min: 0, max: 0.05, step: 0.001, value: 0.008, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Severity of the crisis (loss)', min: 10, max: 100, step: 1, value: 50, format: n0 }, upd);
    const R = rng(7), Z = Array.from({ length: 20000 }, () => [R(), normal(R), R()]);
    function upd() {
      const X = Z.map(z => z[2] < t0.value ? g.value * (0.8 + 0.4 * z[0]) : 4 * Math.exp(0.45 * z[1])).sort((a, b) => a - b), n = X.length, k = Math.floor(n * q.value), m = mean(X), v = X[k], es = mean(X.slice(k)); let sp = 0, sw = 0; X.forEach((x, i) => { const w = Math.exp(-20 * (1 - (i + 0.5) / n)); sp += w * x; sw += w; });
      const D = [['Standard deviation', sdev(X)], ['VaR', v], ['Expected shortfall', es], ['Spectral (exponential weights)', sp / sw]], mx = Math.max(...D.map(d => d[1]));
      f.plot.innerHTML = bars(D.map((d, i) => ({ label: d[0], off: 0, w: 100 * d[1] / mx, color: [MUTED, C1, C2, C4][i], text: n1(d[1]) })));
      f.out.innerHTML = `<span>Expected loss ${n1(m)}</span><span>${t0.value < 1 - q.value ? '<b>VaR does not see the crisis: its probability is below 1 minus the confidence level</b>' : 'VaR lies within the crisis: it jumps'}</span>`;
      explain(f.calc, [['Move the crisis probability slowly past the limit: VaR jumps, expected shortfall changes smoothly.', T`${P(t0.value, 1)} \;${t0.value < 1 - q.value ? '\\lt' : '\\ge'}\; 1 - ${P(q.value, 1)} = ${P(1 - q.value, 1)}`]]);
    }
    upd();
  }

  function vizAgg(root) {
    const f = frame(root, 'Five ways of aggregating', 'Credit 60, market 25, operational 20 (billions).');
    const r = slider(f.ctr, { label: 'Correlation between all types', min: 0, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Fixed diversification percentage', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const V = [60, 25, 20], R = rng(5), Z = Array.from({ length: 12000 }, () => [normal(R), normal(R), normal(R), normal(R), [0, 0, 0, 0].reduce(s => s + normal(R) ** 2, 0)]);
    function upd() {
      const S = 105, vc = Math.sqrt(V.reduce((s, x, i) => s + V.reduce((q, y, j) => q + (i === j ? 1 : r.value) * x * y, 0), 0)), k = 0.999, L = t => Z.map(z => { const w = t ? Math.sqrt(4 / z[4]) : 1; return V.reduce((s, x, i) => s + x * (Math.sqrt(r.value) * z[0] + Math.sqrt(1 - r.value) * z[i + 1]) * w, 0); }).sort((a, b) => a - b), tq = tInv(k, 4), cop = L(true)[Math.floor(k * 12000)] / tq;
      const D = [['Simple sum', S], ['Constant percentage', S * (1 - d.value)], ['Variance-covariance', vc], ['t copula (4 degrees of freedom)', cop]];
      f.plot.innerHTML = bars(D.map((x, i) => ({ label: x[0], off: 0, w: 100 * x[1] / 125, color: [MUTED, C4, C1, C2][i], text: n0(x[1]) })));
      f.out.innerHTML = `<span>Benefit according to variance-covariance: <b>${p0(1 - vc / S)}</b></span>`;
      explain(f.calc, [['', T`\sqrt{60^2 + 25^2 + 20^2 + 2\cdot ${F(r.value, 2)}\,(1500 + 1200 + 500)} = ${F(vc, 0)}`], ['Fifth way: full simulation with common risk factors for all types. Theoretically the best, seldom feasible. The simulated copula value scatters by a few billion because a 99.9% value rests on twelve of 12,000 draws.', null]]);
    }
    upd();
  }

  function vizUnt(root) {
    const f = frame(root, 'Common unit before adding', 'Convert market risk from 10 days at 99% to one year at 99.95%.');
    const v = slider(f.ctr, { label: '10-day VaR at 99% (million)', min: 10, max: 200, step: 5, value: 50, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Degrees of freedom (fat tails; 100 = nearly normal)', min: 3, max: 100, step: 1, value: 100, format: n0 }, upd);
    function upd() {
      const s = Math.sqrt(25), a = tInv(0.9995, n.value) / tInv(0.99, n.value), N = tInv(0.9995, 1000) / tInv(0.99, 1000), r = v.value * s * a, m = v.value * s * tInv(0.9995, 3) / tInv(0.99, 3);
      f.plot.innerHTML = bars([{ label: '10 days, 99%', off: 0, w: 100 * v.value / m, color: MUTED, text: n0(v.value) }, { label: 'One year, 99%', off: 0, w: 100 * v.value * s / m, color: C1, text: n0(v.value * s) }, { label: 'One year, 99.95%', off: 0, w: 100 * r / m, color: C2, text: n0(r) }]);
      f.out.innerHTML = `<span>Factor in total: <b>${n1(s * a)}</b> (with normal distribution ${n1(s * N)})</span>`;
      explain(f.calc, [['Root of time (250 days = 25 periods) and ratio of quantiles:', T`${v.value}\cdot\sqrt{25}\cdot ${F(a, 2)} = ${F(r, 0)}`], ['Both steps are doubtful: the root of time assumes independent days, the ratio assumes a distribution. An error in the tail is multiplied.', null]]);
    }
    upd();
  }

  function vizVal(root) {
    caseLab(root, 'Which validation technique?', 'Qualitative or quantitative?', [
      ['Does the board really decide using the model’s results?', 0, 'Qualitative: use test', 'If the bank does not use it itself, why should others trust it?'],
      ['Two departments calculate the same model portfolio with different systems.', 1, 'Quantitative: benchmarking with hypothetical portfolios', 'Compares models, but does not prove which is right.'],
      ['Are the input data complete and accurate?', 0, 'Qualitative: examination of data quality', 'Precondition for everything else.'],
      ['Comparing forecasts with realised losses', 1, 'Quantitative: back-testing', 'Weak here: a one-year value at 99.95% is exceeded once in 2,000 years.'],
      ['How does the result react to extreme inputs?', 1, 'Quantitative: stress testing', 'Reveals limits of the model.'],
    ], ['Qualitative', 'Quantitative']);
  }

  function vizIrr(root) {
    const f = frame(root, 'Interest rate risk in the banking book: how long do deposits stay?', 'Loans 100 with a duration of 4 years, financed by 90 of deposits that can be withdrawn at any time.');
    const d = slider(f.ctr, { label: 'Assumed duration of the deposits (years)', min: 0, max: 7, step: 0.1, value: 2.5, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Change in interest rates (points)', min: -3, max: 3, step: 0.25, value: 2, format: s2 }, upd);
    const p = slider(f.ctr, { label: 'Prepayments: loans become shorter if rates fall (years per point)', min: 0, max: 1, step: 0.1, value: 0.3, format: n1 }, upd);
    function upd() {
      const D = 4 + (y.value < 0 ? p.value * y.value : 0), g = (dd, yy) => -100 * (4 + (yy < 0 ? p.value * yy : 0)) * yy / 100 + 90 * dd * yy / 100, X = linspace(-3, 3, 60), M = Math.max(...X.map(x => Math.abs(g(d.value, x))), 1) * 1.15, r = g(d.value, y.value);
      draw(f.plot, { height: 180, x: { domain: [-3, 3], label: 'Change in rates (points)', format: s0 }, y: { domain: [-M, M], label: 'Change in economic value', format: s0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, g(d.value, x)]), color: C1, width: 3 }, { type: 'points', data: [[y.value, r]], color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Economic value: <b>${s1(r)}</b> (equity 10)</span>`;
      explain(f.calc, [['', T`-100\cdot ${F(D, 1)}\cdot ${FP(y.value / 100, 4)} + 90\cdot ${F(d.value, 1)}\cdot ${FP(y.value / 100, 4)} = ${F(r, 1)}`], ['The whole result depends on an assumption about customers’ behaviour. With 0 years rising rates endanger the bank, with 5 falling rates do.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2or/ecframeworks', level: 'F2',
    kicker: 'FRM Part II · Operational Risk and Resilience · Chapter 19',
    title: 'Range of Practices in Economic Capital Frameworks',
    lead: 'Just before the crisis of 2007 almost every large bank could state its economic capital to the decimal place. In 2009 the Basel Committee looked at how these numbers were made and found a building with excellent single rooms and doubtful stairs: credit risk and market risk were each measured with refinement, but how one adds them together was often agreed over coffee.',
    tex: T`EC_{\text{total}} = \sqrt{\htmlClass{c-beta}{\mathbf{k}}^{\top}\,\htmlClass{c-prem}{\mathbf{R}}\;\htmlClass{c-beta}{\mathbf{k}}}`,
    legend: [['c-beta', 'capital per type of risk'], ['c-prem', 'correlations, often guessed']],
    story: [
      ['ef-mea', '<path d="M10 52 C30 52 30 12 44 12 C60 12 62 48 112 52" fill="none" stroke="currentColor" stroke-width="5"/><path d="M78 20 V56" stroke="var(--hero-accent)" stroke-width="6"/>', 'Risk measures', 'None is perfect'],
      ['ef-agg', '<path d="M14 14 H48 L60 32 M14 32 H60 M14 50 H48 L60 32 H106" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="32" r="9" fill="var(--hero-accent)"/>', 'Aggregation', 'The weak link'],
      ['ef-val', '<circle cx="50" cy="28" r="20" fill="none" stroke="currentColor" stroke-width="6"/><path d="M66 42 L90 60" stroke="var(--hero-accent)" stroke-width="8"/>', 'Validation', 'Without enough data'],
      ['ef-cir', '<path d="M12 46 L44 20 L72 38 L108 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><rect x="12" y="50" width="96" height="7" fill="currentColor"/>', 'Credit and interest rate risk', 'Dependence and behaviour'],
    ],
    secs: [
      ['ef-theory', '0. Theory', 'One currency for all risks', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Economic capital framework</b><p>Methods by which a bank assesses risks consistently and attributes capital to them.</p></div>
<div><b>ICAAP</b><p>Internal capital adequacy assessment process under Pillar 2.</p></div>
<div><b>Risk aggregation</b><p>Combining single measures into a total.</p></div>
<div><b>Unit of account</b><p>Common metric, confidence level and horizon.</p></div>
<div><b>Coherent</b><p>Risk measure with sensible properties, such as subadditivity.</p></div>
<div><b>Use test</b><p>Is the model used in actual decisions?</p></div>
<div><b>Wrong-way risk</b><p>Exposure rises when the counterparty weakens.</p></div>
<div><b>IRRBB</b><p>Interest rate risk in the banking book.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Economic capital arose in the 1990s as an internal tool for comparing units. Only later did banks compare it with their actual capital and report to supervisors. For relative comparisons systematic errors do not matter much; for absolute adequacy they do. The study was begun before the crisis and published in March 2009. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: from ranking to survival</h3>
<p>The higher the stakes of a number, the better it must be validated. Whoever uses economic capital to justify his bank’s solvency must prove more than someone using it to compare two branches.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. All important risks are quantifiable.</b> Reputation, strategy and funding are not; they need buffers and stress tests.</p>
<p><b>2. Dependencies are stable.</b> They rise in a crisis.</p>
<p><b>3. Management understands the numbers.</b> Otherwise it neither uses nor questions them.</p>
</div>`],
      ['ef-mea', '1. Risk measures', 'None is perfect', T`
<viz vizMea>
<table class="t"><thead><tr><th></th><th>Standard deviation</th><th>VaR</th><th>Expected shortfall</th><th>Spectral measures</th></tr></thead><tbody>
<tr><td>Intuitive</td><td>sufficiently</td><td>yes</td><td>sufficiently</td><td>no (choice of weights)</td></tr>
<tr><td>Stable</td><td colspan="4">depends on the assumed distribution</td></tr>
<tr><td>Easy to compute</td><td>yes</td><td>sufficiently, by simulation</td><td>sufficiently</td><td>weighting needed</td></tr>
<tr><td>Coherent</td><td>no (monotonicity)</td><td>no (subadditivity)</td><td>yes</td><td>yes</td></tr>
<tr><td>Decomposition by unit</td><td>simple, not very meaningful</td><td>difficult, may distort</td><td>relatively simple</td><td>relatively simple</td></tr>
</tbody></table>
<p>VaR is most widely used, expected shortfall is gaining ground. Rating targets such as 99.95% are translated into VaR easily, into the others hardly.</p>`],
      ['ef-agg', '2. Aggregation', 'The weak link', T`
<viz vizUnt>
<viz vizAgg>
<table class="t"><thead><tr><th>Method</th><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td>Simple sum</td><td>easy, usually conservative</td><td>no weighting of diversification</td></tr>
<tr><td>Constant percentage</td><td>easy</td><td>rigid, does not respond to composition</td></tr>
<tr><td>Variance-covariance</td><td>reacts to size and correlations</td><td>correct only for elliptical distributions; correlations hardly measurable</td></tr>
<tr><td>Copulas</td><td>flexible tails</td><td>choice and parameters difficult to validate</td></tr>
<tr><td>Full simulation</td><td>consistent, common factors</td><td>expensive, false sense of accuracy</td></tr>
</tbody></table>
<p>The sum is not always conservative: if a loss in one kind of risk triggers another (falling exchange rate, then defaults of borrowers with foreign currency loans), the total can exceed the sum.</p>`],
      ['ef-val', '3. Validation', 'Without enough data', T`
<viz vizVal>
<table class="t"><thead><tr><th>Qualitative</th><th>Quantitative</th></tr></thead><tbody>
<tr><td>use test; qualitative review; systems implementation; management oversight; data quality; examination of assumptions</td><td>inputs and parameters; replication; benchmarking and hypothetical portfolios; back-testing; profit and loss attribution; stress testing</td></tr>
</tbody></table>
<p>None is sufficient alone. Good at relative statements (is this portfolio riskier than that one?), weak at absolute ones (is 99.95% really 99.95%?).</p>`],
      ['ef-cir', '4. Credit and interest rate risk', 'Dependence and behaviour', T`
<h3>Dependence in credit portfolios</h3>
<p>Three types: structural (asset values), macroeconomic (default rates explained by the economy), actuarial (default intensities with common factors). Differences in result come less from the type than from parameters: correlations estimated from share prices are higher than those from default data. Supervisory one-factor formulas assume infinitely fine granularity and one common factor.</p>
<h3>Counterparty credit risk</h3>
<p>Combines market and credit risk: exposure depends on prices, up to the last maturity. Challenges: wrong-way risk, netting and margin rules, thousands of transactions, different horizons, aggregation with market risk. Methods: full simulation of exposures, simplified add-ons, complementary stress tests. See <a href="#/frm2cr/exposure">Exposure</a>.</p>
<h3>Interest rate risk in the banking book</h3>
<viz vizIrr>
<ul><li>long holding period: over years the root of time is meaningless;</li><li>embedded options: prepayments, withdrawals;</li><li>two views: economic value (all future cash flows) and earnings (next one to three years);</li><li>choice of curve and scenarios. See <a href="#/frm2lq/alm">Asset liability management</a>.</li></ul>
<h3>Uses and governance</h3>
<deal dealUse>
<table class="t"><thead><tr><th>Use</th><th>Benefit and problem</th></tr></thead><tbody>
<tr><td>Credit portfolio management</td><td>concentration becomes visible; marginal contributions, hedging</td></tr>
<tr><td>Risk-based pricing</td><td>price covers funding, expected loss, costs and return on capital; competition often sets the price</td></tr>
<tr><td>Customer profitability</td><td>lists of good and bad customers; attributing risks to customers is laborious</td></tr>
<tr><td>Incentives</td><td>most sensitive: without influence on bonuses nobody takes it seriously, with influence everybody argues about it</td></tr>
</tbody></table>
<h3>Ten recommendations to supervisors (in short)</h3>
<ol><li>examine how the bank uses it in assessing capital adequacy;</li><li>demand commitment of senior management;</li><li>transparency and integration in decisions;</li><li>comprehensive identification of risks;</li><li>understanding the limits of the risk measure;</li><li>robust aggregation with a common unit;</li><li>rigorous validation;</li><li>careful examination of credit dependencies;</li><li>complementary methods for counterparty risk;</li><li>interest rate risk with attention to options.</li></ol>`],
      ['ef-prac', 'In practice', 'Annual capital adequacy report', T`
<ol class="steps">
<li><b>List risks</b><span class="who">risk</span><p>17 types, nine quantified.</p></li>
<li><b>Measure</b><span class="who">model teams</span><p>Credit 60, market 25, operational 20, IRRBB 12.</p></li>
<li><b>Unify</b><span class="who">aggregation</span><p>One year, 99.9%, including expected loss separately.</p></li>
<li><b>Aggregate</b><span class="who">aggregation</span><p>With correlations 88 instead of 117.</p></li>
<li><b>Doubt</b><span class="who">validation</span><p>Correlations plus 0.2: 98.</p></li>
<li><b>Buffer</b><span class="who">board</span><p>Reputation, model risk: 8.</p></li>
<li><b>Compare</b><span class="who">finance</span><p>Available 130; regulatory requirement 110.</p></li>
<li><b>Explain</b><span class="who">CRO</span><p>Supervisor asks why 88 and not 117.</p></li>
</ol>`],
    ],
    deals: { dealUse: { w: 740, h: 270, aria: 'What economic capital is used for', nodes: { E: { x: 110, y: 135, label: 'Economic capital', sub: 'one number', kind: 'me', w: 160 }, P: { x: 390, y: 55, label: 'Price', sub: 'per loan', kind: 'mkt', w: 130 }, B: { x: 390, y: 135, label: 'Bonus', sub: 'per unit', kind: 'mkt', w: 130 }, A: { x: 390, y: 215, label: 'Adequacy', sub: 'per bank', kind: 'bank', w: 130 }, S: { x: 640, y: 215, label: 'Supervisor', sub: 'Pillar 2', kind: 'bank', w: 140 } }, edges: [{ from: 'E', to: 'P', label: '', color: 'c1' }, { from: 'E', to: 'B', label: '', color: 'c1' }, { from: 'E', to: 'A', label: '', color: 'c2' }, { from: 'A', to: 'S', label: '', color: 'c2' }], caption: 'Price and bonus need correct relations, adequacy needs a correct level. The lower path has the higher demands.' } },
    viz: { vizMea, vizAgg, vizUnt, vizVal, vizIrr },
    qa: [
      ['Which risk measures are used for economic capital, and what are their weaknesses?', 'Standard deviation is simple but not coherent and says little about tails. VaR is understandable and widespread but not subadditive, ignores losses beyond the quantile, and may be unstable. Expected shortfall is coherent and sees the tail but is hard to relate to a rating. Spectral measures are coherent but unintuitive. No measure is preferable for all purposes; stability depends on the distribution assumed.', ['std dev', 'VaR', 'ES', 'spectral']],
      ['Explain approaches to and problems of risk aggregation.', 'First a common unit of metric, confidence level and horizon is needed; rescaling by the root of time or quantile ratios introduces errors. Then one adds, deducts a constant percentage, uses a variance-covariance formula, copulas, or full simulation. Sophistication increases data requirements. Dependencies between risk types are hardly observable, so estimates are based on judgement, and validation is difficult.', ['common unit', 'five methods', 'dependency']],
      ['How are economic capital models validated?', 'Qualitative techniques are use test, review of concepts, systems, management oversight, data quality and assumptions; quantitative ones are checks of parameters, replication, benchmarking with hypothetical portfolios, back-testing, profit and loss attribution and stress tests. High confidence levels and long horizons deprive back-testing of power, so evidence concerns relative rather than absolute accuracy.', ['qualitative list', 'quantitative list', 'low power']],
      ['Which challenges exist for counterparty credit risk and interest rate risk in the banking book?', 'Counterparty risk requires simulating exposures of many transactions over long periods with netting and collateral, wrong-way risk, and combination of market and credit risk. Interest rate risk involves long holding periods, optionality such as prepayment, behaviour of deposits without maturity, and the choice between economic value and earnings.', ['future exposure', 'wrong-way', 'optionality', 'deposits']],
      ['What uses does economic capital have, and which governance does it need?', 'It supports credit portfolio management, risk-based pricing, customer profitability analysis, performance measurement and incentives, and capital adequacy. Success requires commitment of the board, clear responsibility, a department with sufficient resources, integration into planning and limits, transparency, regular calculation, documentation and independent validation.', ['four uses', 'commitment', 'ownership, validation']],
    ],
    probs: [
      ['Variance-covariance (3 points)', 'Credit 60, market 25, operational 20; correlations all 0.4. Total and benefit?', [
        ['Squares', T`$$3600 + 625 + 400 = 4625$$`],
        ['Mixed', T`$$2\cdot 0.4\cdot 3200 = 2560$$`],
        ['Total', T`$$\sqrt{7185} = 84.8:\ 19\%\ \text{less than}\ 105$$`]]],
      ['Rescaling (3 points)', '10-day VaR at 99% is 50. One year (250 days) at 99.95%, normal distribution (2.326; 3.291)?', [
        ['Time', T`$$50\cdot 5 = 250$$`],
        ['Level', T`$$250\cdot 1.415 = 354$$`]]],
      ['Risk-based price (3 points)', 'Loan 10 million: funding 4%, costs 0.6%, PD 1.5%, LGD 40%, economic capital 6% with a pre-tax return of 15% (in excess of funding). Minimum rate?', [
        ['Expected loss', T`$$0.6\%$$`],
        ['Capital', T`$$0.9\%$$`],
        ['Rate', T`$$4 + 0.6 + 0.6 + 0.9 = 6.1\%$$`]]],
      ['Interest rate risk (3 points)', 'Loans 100, duration 4; deposits 90, assumed duration 2.5; +2 points. Change in value? With deposit duration 0?', [
        ['2.5 years', T`$$-8 + 4.5 = -3.5$$`],
        ['0 years', T`$$-8:\ 80\%\ \text{of the equity of 10}$$`]]],
      ['Back-testing power (2 points)', 'A one-year measure at 99.95%. Expected exceedances in 20 years? Probability of none although the true level is only 99%?', [
        ['Expected', T`$$0.01$$`],
        ['None', T`$$0.99^{20} = 81.8\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Pelion adds: credit risk (one year, 99.95%) 40 billion, market risk (10 days, 99%) 2 billion, operational risk (one year, 99.9%) 6 billion. From the total of 48 it deducts 25% diversification, “as others do”. The model is not used in lending decisions, but it is presented to the supervisor as proof of adequate capital. Savings deposits are treated as fixed for seven years.</p>',
    mcq: [
      ['Case: before adding, the bank should:', ['bring all risks to the same horizon and confidence level', 'raise the diversification percentage', 'leave out operational risk', 'double credit risk'], 0, 'Otherwise apples are added to pears; market risk is much too small.'],
      ['Case: the deduction of 25% is weak mainly because it:', ['does not depend on the bank’s own composition and has not been validated', 'is a round number', 'is prohibited', 'is too small in every case'], 0, 'An industry average says little about this bank.'],
      ['Case: which validation element is not fulfilled?', ['Use test', 'Replication', 'Profit and loss attribution', 'Benchmarking'], 0, 'The bank itself does not rely on the model for its decisions.'],
      ['Case: seven years for savings deposits leads, if customers leave earlier, to:', ['underestimated risk of rising interest rates', 'overestimated credit risk', 'no effect', 'higher market risk of the trading book'], 0, 'Silicon Valley Bank in 2023 is the example.'],
      ['Which risk measure is coherent?', ['Expected shortfall', 'VaR', 'Standard deviation', 'None'], 0, 'VaR can violate subadditivity, standard deviation monotonicity.'],
      ['A simple sum of risks underestimates the total if:', ['losses of one type trigger losses of another', 'correlations are zero', 'all are normally distributed', 'the horizon is a year'], 0, 'Compounding effects, for example of exchange rates and defaults.'],
      ['Variance-covariance aggregation is exact for:', ['elliptical distributions', 'all distributions', 'only credit losses', 'operational losses'], 0, 'With skewed distributions it may underestimate the tail.'],
      ['Back-testing of economic capital has low power because:', ['confidence level is high and horizon long', 'losses are always positive', 'data are secret', 'models are too simple'], 0, 'In one human lifetime hardly any exceedance is expected.'],
      ['For relative performance measurement compared with capital adequacy, model accuracy requirements are:', ['lower, as systematic errors partly cancel out', 'higher', 'the same', 'non-existent'], 0, 'Adequacy requires a correct absolute level.'],
      ['Which statement on risk-based pricing is correct?', ['Price floors are used, but competition may determine the price', 'It ignores expected loss', 'It is prohibited', 'It needs no capital figure'], 0, 'Then the bank decides whether the whole customer relationship is worth it.'],
      ['Interest rate risk in the banking book is difficult mainly because of:', ['long holding periods and embedded options', 'missing price data for government bonds', 'exchange rates', 'high transaction frequency'], 0, 'Behaviour of customers replaces contract terms.'],
      ['Which is among the recommendations to supervisors?', ['Require evidence that senior management uses and understands the model', 'Prescribe one risk measure', 'Prohibit copulas', 'Accept models without validation'], 0, 'No measure is generally preferred.'],
    ],
    sum: {
      formulas: [['variance-covariance', T`$\sqrt{\mathbf k^\top\mathbf R\,\mathbf k}$`, ''], ['rescaling', T`$VaR\sqrt{T_2/T_1}\,z_2/z_1$`, 'normal, independent'], ['price of a loan', 'funding + costs + EL + capital × return', '']],
      mistakes: [['Add different horizons.', 'Common unit.'], ['Sum always conservative.', 'Compounding.'], ['More complex = more accurate.', 'Parameters.'], ['Back-testing proves it.', 'Hardly any power.']],
      terms: [['Pillar 2', 'supervisory review'], ['granularity', 'fine division of a portfolio'], ['P&L attribution', 'explaining results by risk factors'], ['subadditivity', 'together not riskier than the sum'], ['monotonicity', 'always larger losses, higher risk']],
      goals: [['Risk measures', '<a href="#ef-mea">Part 1</a>, T1'], ['Aggregation', '<a href="#ef-agg">Part 2</a>, T2, P1, P2'], ['Validation', '<a href="#ef-val">Part 3</a>, T3, P5'], ['Dependence, counterparty, IRRBB, uses, BIS', '<a href="#ef-cir">Part 4</a>, T4, T5, P3, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2or/raroc">Risk Capital Attribution and RAROC</a>. Next: <a href="#/frm2or/planning">Capital Planning at Large Bank Holding Companies</a>.',
    },
    defs: { k: ['Capital per type of risk (vector)', ''], R: ['Correlation matrix of risk types', ''], T: ['Horizon', ''], z: ['Quantile of the standard normal distribution', ''], EC: ['Economic capital', ''] },
    symbols: [[T`\mathbf k`, 'k'], [T`\mathbf{k}`, 'k'], [T`\mathbf R`, 'R'], [T`\mathbf{R}`, 'R'], ['T_1', 'T'], ['T_2', 'T'], ['z_1', 'z'], ['z_2', 'z'], [T`EC_{\text{total}}`, 'EC']],
    terms: [['elliptical', 'Distributions such as the normal and t whose level curves are ellipses.'], ['netting', 'Offsetting claims with one counterparty.'], ['duration', 'Sensitivity of a price to interest rates, in years.']],
  });
})();
