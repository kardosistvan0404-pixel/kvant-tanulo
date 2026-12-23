/* FRM Part II · Credit Risk · Credit Scoring and Rating
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function vizPit(root) {
    const f = frame(root, 'Point in time or through the cycle?', 'PD of a company over twenty years.');
    const a = slider(f.ctr, { label: 'Amplitude of the business cycle', min: 0, max: 1.2, step: 0.05, value: 0.7, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Average PD', min: 0.002, max: 0.08, step: 0.002, value: 0.02, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Share of point in time in a mixed system', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const X = linspace(0, 20, 100), c = t => Math.exp(a.value * Math.sin(2 * Math.PI * t / 8) - a.value ** 2 / 4) * m.value, mix = t => m.value * (c(t) / m.value) ** h.value, mx = Math.max(...X.map(c));
      draw(f.plot, { height: 200, x: { domain: [0, 20], label: 'Years', format: n0 }, y: { domain: [0, mx * 1.1], label: 'PD', format: p1 }, legend: [{ label: 'point in time', color: C2 }, { label: 'through the cycle', color: C1 }, { label: 'mixed (agencies in reality)', color: C4 }], series: [{ type: 'line', data: X.map(t => [t, c(t)]), color: C2, width: 3 }, { type: 'line', data: X.map(t => [t, mix(t)]), color: C4, width: 2 }, { type: 'hline', value: m.value, color: C1 }] });
      f.out.innerHTML = `<span>Point in time between <b>${p1(Math.min(...X.map(c)))}</b> and <b>${p1(mx)}</b></span><span>Through the cycle: <b>${p1(m.value)}</b></span>`;
      explain(f.calc, [['Point in time is right for pricing, short loans and IFRS 9. Through the cycle is right for capital and long commitments, so that requirements do not jump with the economy.', null], ['Procyclicality: if capital follows point-in-time PDs, banks have to cut lending just when the economy needs it.', null]]);
    }
    upd();
  }

  function vizLogit(root) {
    const f = frame(root, 'From ratios to PD', 'Logistic model for companies (own coefficients).');
    const S = [['Debt / assets', 0, 1.2, 0.01, 0.65, p0], ['Return on assets', -0.3, 0.3, 0.01, 0.08, h0], ['Current ratio (liquidity)', 0.2, 5, 0.1, 1.8, n1]].map(([l, a, b, s, v, fm]) => slider(f.ctr, { label: l, min: a, max: b, step: s, value: v, format: fm }, upd));
    function upd() {
      const B = [3.1, -4, -0.25], x = S.map(s => s.value), c = x.map((v, i) => v * B[i]), z = -2.2 + c[0] + c[1] + c[2], p = 1 / (1 + Math.exp(-z)), m = Math.max(2.2, ...c.map(Math.abs));
      f.plot.innerHTML = bars([['Constant', -2.2], ['Debt / assets', c[0]], ['Return on assets', c[1]], ['Current ratio', c[2]]].map(r => ({ label: r[0], off: r[1] < 0 ? 50 + 50 * r[1] / m : 50, w: 50 * Math.abs(r[1]) / m, color: r[1] > 0 ? C2 : C1, text: s2(r[1]) })));
      f.out.innerHTML = `<span>z = <b>${s2(z)}</b></span><span>PD: <b>${p1(p)}</b></span>`;
      explain(f.calc, [
        ['Score:', T`z = -2.2 + 3.1\cdot ${F(x[0], 2)} - 4\cdot ${FP(x[1], 2)} - 0.25\cdot ${F(x[2], 1)} = ${F(z, 3)}`],
        ['PD:', T`\frac{1}{1 + e^{-(${F(z, 3)})}} = ${P(p, 1)}`],
        ['Meaning of a coefficient: ten points more debt multiply the odds by', T`e^{0.31} = 1.36`],
        ['Why not a straight line? It would also give “probabilities” below 0 and above 1.', null],
      ]);
    }
    upd();
  }

  function vizAuc(root) {
    const f = frame(root, 'ROC curve and AUC by hand', '50 bad and 950 good borrowers in five bands, worst first.');
    const B0 = [30, 10, 6, 3, 1], G0 = [70, 140, 230, 260, 250];
    const S = B0.map((v, i) => slider(f.ctr, { label: `Bad ones in band ${i + 1}`, min: 0, max: 50, step: 1, value: v, format: n0 }, upd));
    function upd() {
      const b = S.map(s => s.value), Tb = Math.max(1, b.reduce((a, x) => a + x, 0)), Tg = 950; let cb = 0, cg = 0, A = 0; const P0 = [[0, 0]], R = b.map((x, i) => { const nb = cb + x / Tb, ng = cg + G0[i] / Tg; A += (ng - cg) * (cb + nb) / 2; cb = nb; cg = ng; P0.push([ng, nb]); return [String(i + 1), String(x), String(G0[i]), p1(x / (x + G0[i])), p0(cb), p1(cg)]; }), dr = b.map((x, i) => x / (x + G0[i])), mono = dr.every((v, i) => i === 0 || v <= dr[i - 1]);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 200, x: { domain: [0, 1], label: 'Share of good ones rejected', format: p0 }, y: { domain: [0, 1.02], label: 'Share of bad ones caught', format: p0 }, series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, width: 2 }, { type: 'line', data: P0, color: C1, width: 3 }, { type: 'points', data: P0.slice(1), color: C2, r: 5 }] });
      f.plot.querySelector('.b').innerHTML = table(['Band', 'Bad', 'Good', 'Default rate', 'Bad cumulative', 'Good cumulative'], R);
      f.out.innerHTML = `<span>AUC: <b>${n3(A)}</b></span><span>Gini: <b>${(2 * A - 1 < 0 ? '−' : '') + n3(Math.abs(2 * A - 1))}</b></span><span>Default rate falls from band to band: <b>${mono ? 'yes' : 'no'}</b></span>`;
      explain(f.calc, [
        ['Sum of trapezoids:', T`AUC = \sum (G_i - G_{i-1})\cdot\frac{B_i + B_{i-1}}{2} = ${F(A, 3)}`],
        ['Interpretation: probability that a randomly chosen bad borrower has a worse score than a good one. 0.5 = chance.', null],
        ['Gini or accuracy ratio:', T`2\cdot ${F(A, 3)} - 1 = ${F(2 * A - 1, 3)}`],
      ]);
    }
    upd();
  }

  function vizCal(root) {
    const f = frame(root, 'Calibration test for one grade', 'Estimated PD against observed defaults (binomial test).');
    const p = slider(f.ctr, { label: 'Estimated PD of the grade', min: 0.002, max: 0.1, step: 0.001, value: 0.02, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Borrowers in the grade', min: 20, max: 1000, step: 10, value: 400, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Defaults observed', min: 0, max: 60, step: 1, value: 14, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of defaults (asset values)', min: 0, max: 0.3, step: 0.01, value: 0, format: n2 }, upd);
    function upd() {
      const bin = q => { const o = []; let x = Math.exp(n.value * Math.log(1 - q)); for (let k = 0; k <= 80; k++) { o.push(x); x *= (n.value - k) / (k + 1) * q / (1 - q); if (n.value - k <= 0) x = 0; } return o; }; let D; if (r.value < 0.005) D = bin(p.value); else { let k0 = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (k0 + b) / 2; if (N(m) < p.value) k0 = m; else b = m; } D = Array(81).fill(0); for (let i = 0; i < 80; i++) { const m = -4 + 8 * (i + 0.5) / 80, q = Math.min(0.999, N((k0 - Math.sqrt(r.value) * m) / Math.sqrt(1 - r.value))), w = phi(m) * 0.1; bin(q).forEach((v, k) => { D[k] += w * v; }); } } const pv = Math.max(0, 1 - D.slice(0, d.value).reduce((a, x) => a + x, 0)), K = Math.min(80, Math.max(d.value + 4, Math.ceil(n.value * p.value * 2.5) + 5));
      draw(f.plot, { height: 190, x: { domain: [-0.5, K + 0.5], label: 'Number of defaults', format: n0 }, y: { domain: [0, Math.max(...D) * 1.1], label: 'Probability', format: p0 }, series: D.slice(0, K + 1).map((v, i) => ({ type: 'area', data: [[i - 0.4, v], [i + 0.4, v]], color: i >= d.value ? C2 : C1 })) });
      f.out.innerHTML = `<span>Expected: <b>${n1(n.value * p.value)}</b>, observed <b>${d.value}</b></span><span>Probability of at least that many: <b>${p1(pv)}</b></span><span>${pv < 0.05 ? '<b>PD estimated too low</b> (5% level)' : 'No objection'}</span>`;
      explain(f.calc, [['With independent defaults the test is strict. In a recession defaults come together: with correlation the distribution becomes wide and many defaults are no proof of a poor model. This is why calibration tests are hard to interpret.', null]]);
    }
    upd();
  }

  function vizRec(root) {
    const f = frame(root, 'Adjusting a model to the real default rate', 'The sample contained more bad cases than reality.');
    const p = slider(f.ctr, { label: 'PD according to the model', min: 0.005, max: 0.6, step: 0.005, value: 0.12, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Default rate in the sample', min: 0.01, max: 0.5, step: 0.01, value: 0.05, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Real default rate', min: 0.005, max: 0.2, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const o = x => x / (1 - x), g = x => { const q = o(x) * o(w.value) / o(s.value); return q / (1 + q); }, X = linspace(0.001, 0.6, 60), q = g(p.value);
      draw(f.plot, { height: 180, x: { domain: [0, 0.6], label: 'PD according to the model', format: p0 }, y: { domain: [0, Math.max(0.6, g(0.6)) * 1.05], label: 'Adjusted PD', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, width: 2 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'points', data: [[p.value, q]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Adjusted PD: <b>${p1(q)}</b></span>`;
      explain(f.calc, [
        ['Odds are corrected, not the probability itself:', T`${F(o(p.value), 4)}\cdot\frac{${F(o(w.value), 4)}}{${F(o(s.value), 4)}} = ${F(o(q), 4)}`],
        ['Back to a probability:', T`\frac{${F(o(q), 4)}}{1 + ${F(o(q), 4)}} = ${P(q, 1)}`],
        ['The ranking remains the same: AUC does not change.', null],
      ]);
    }
    upd();
  }

  function vizWoe(root) {
    const f = frame(root, 'Weight of evidence and information value', 'Characteristic “years as customer” in three classes.');
    const S = [['under 2 years: good', 200], ['under 2 years: bad', 45], ['2 to 10 years: good', 450], ['2 to 10 years: bad', 40], ['over 10 years: good', 350], ['over 10 years: bad', 15]].map(([l, v]) => slider(f.ctr, { label: l, min: 5, max: 600, step: 5, value: v, format: n0 }, upd));
    function upd() {
      const g = [0, 2, 4].map(i => S[i].value), b = [1, 3, 5].map(i => S[i].value), G = g.reduce((a, x) => a + x, 0), B = b.reduce((a, x) => a + x, 0); let IV = 0; const R = g.map((x, i) => { const pg = x / G, pb = b[i] / B, w = Math.log(pg / pb), c = (pg - pb) * w; IV += c; return [['under 2', '2 to 10', 'over 10'][i], p1(pg), p1(pb), s2(w), n3(c)]; });
      f.plot.innerHTML = table(['Years', 'Share of good', 'Share of bad', 'WoE', 'Contribution'], R);
      f.out.innerHTML = `<span>Information value: <b>${n3(IV)}</b></span><span>${IV < 0.02 ? 'useless' : IV < 0.1 ? 'weak' : IV < 0.3 ? 'medium' : IV < 0.5 ? 'strong' : 'suspiciously strong'}</span>`;
      explain(f.calc, [['Weight of evidence:', T`WoE_i = \ln\frac{\text{share of good}_i}{\text{share of bad}_i}`], ['Information value:', T`IV = \sum(\text{good}_i - \text{bad}_i)\cdot WoE_i = ${F(IV, 3)}`], ['Above 0.5 one should be suspicious: perhaps the characteristic already measures default itself, for example “account blocked”.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/scoringrating', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Credit Scoring and Rating',
    lead: 'How does a balance sheet become a single number, and how do we know that the number is good? There are two separate virtues: the right order and the right level. A model may have one without the other, and only a test on new data shows which of them it really has.',
    tex: T`PD = \frac{1}{1 + e^{-z}},\qquad z = \beta_0 + \sum_k \htmlClass{c-beta}{\beta_k}x_k,\qquad \text{Gini} = 2\,\htmlClass{c-prem}{AUC} - 1`,
    legend: [['c-beta', 'effect on the odds'], ['c-prem', 'quality of ranking']],
    story: [
      ['sg-pit', '<path d="M8 32 C20 4 32 4 44 32 C56 60 68 60 80 32 C92 4 100 6 112 24" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="44" cy="32" r="7" fill="var(--hero-accent)"/>', 'Point in time', 'A snapshot'],
      ['sg-ttc', '<path d="M8 32 C20 4 32 4 44 32 C56 60 68 60 80 32 C92 4 100 6 112 24" fill="none" stroke="currentColor" stroke-width="3" opacity=".5"/><path d="M8 32 H112" stroke="var(--hero-accent)" stroke-width="7"/>', 'Through the cycle', 'The average'],
      ['sg-mod', '<path d="M12 52 C40 52 46 12 108 12" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 56 H108 M12 8 V56" stroke="currentColor" stroke-width="4"/>', 'Expert and statistical', 'Judgement and regression'],
      ['sg-per', '<path d="M14 54 L104 10" stroke="currentColor" stroke-width="3" stroke-dasharray="6 4"/><path d="M14 54 C18 24 44 12 104 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M14 54 V8 M14 54 H106" stroke="currentColor" stroke-width="4"/>', 'Performance', 'Ranking and level'],
    ],
    secs: [
      ['sg-theory', '0. Theory', 'Order and level', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Score</b><p>Continuous number for each borrower, for internal use.</p></div>
<div><b>Rating</b><p>Ordered class with a common empirical PD, often with expert judgement.</p></div>
<div><b>Point in time (PIT)</b><p>PD at the present state of the economy.</p></div>
<div><b>Through the cycle (TTC)</b><p>PD averaged over the cycle.</p></div>
<div><b>Discrimination</b><p>Ability to rank correctly.</p></div>
<div><b>Calibration</b><p>Agreement of the level with reality.</p></div>
<div><b>Out of sample, out of time</b><p>Test on other borrowers; on a later period.</p></div>
<div><b>AUC</b><p>Area under the ROC curve.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The ROC curve comes from the Second World War: radar operators had to decide whether a point on the screen was an aircraft or a flock of birds. Raising the alarm more often means more aircraft found, but also more false alarms. Doctors use the same curve for tests. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two different questions</h3>
<p>Doubling all PDs changes nothing in the ranking, so AUC remains. But capital, prices and provisions would all be wrong. Conversely, a model that assigns the average PD to everybody is perfectly calibrated and quite useless.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Definition of default is constant</b> during development and use (usually 90 days).</p>
<p><b>2. Defaults are independent</b> in calibration tests. In crises they are not.</p>
<p><b>3. Relationships stay stable.</b> Only a test out of time shows whether the model survives a change of the cycle.</p>
</div>`],
      ['sg-pit', '1. Point in time', 'A snapshot', T`
<viz vizPit>
<table class="t"><thead><tr><th></th><th>Point in time</th><th>Through the cycle</th></tr></thead><tbody>
<tr><td>Horizon</td><td>one year</td><td>a full cycle</td></tr>
<tr><td>Grades in a recession</td><td>many downgrades, PD per grade constant</td><td>few downgrades, default rate per grade rises</td></tr>
<tr><td>Use</td><td>pricing, IFRS 9, short loans, trading</td><td>capital, limits, long relationships</td></tr>
<tr><td>Data</td><td>market prices, current ratios</td><td>stress on the borrower, long averages</td></tr>
</tbody></table>`],
      ['sg-ttc', '2. Through the cycle', 'The average', T`
<h3>Rating agencies</h3>
<p>They aim for through-the-cycle ratings, but in reality these also move with the economy. Investment grade starts at Baa3 or BBB−. Average annual default rates of Moody’s (1920 to 2016): Baa 0.17%, Ba 0.91%: the greatest relative jump lies exactly at this border.</p>
<ul><li><b>Criticism:</b> issuers pay (conflict of interest), slow reaction, procyclical effects, companies adapt their capital structure to the desired rating.</li><li><b>Issuer versus issue rating:</b> the debtor in general; one particular debt with rank and collateral.</li></ul>
<p>Within a bank: application score once; behaviour score continually; profit score over the whole relationship. See <a href="#/frm2cr/scoring">Credit scoring and retail risk</a>.</p>`],
      ['sg-mod', '3. Expert and statistical', 'Judgement and regression', T`
<h3>Building a model in six steps</h3>
<ol><li>Collect data: performing and defaulted cases.</li><li>Prepare: outliers, choice of variables, economic plausibility.</li><li>Fit: minimise the loss function.</li><li>Validate: out of sample and out of time (walk-forward: always forecast the next year).</li><li>Form classes: PD rises from class to class, no class is overcrowded.</li><li>Introduce, monitor, recalibrate. A new model only if performance has declined permanently.</li></ol>
<viz vizLogit>
<viz vizWoe>
<p>Typical ratios: profitability (return on assets), solvency (debt/assets, interest coverage), liquidity (current and quick ratio), efficiency (turnover). Market data help in the short term, accounting data in the medium and long term.</p>`],
      ['sg-per', '4. Performance', 'Ranking and level', T`
<viz vizAuc>
<viz vizCal>
<viz vizRec>`],
      ['sg-prac', 'In practice', 'Annual validation of a rating model', T`
<ol class="steps">
<li><b>Fix the sample</b><span class="who">validation unit</span><p>All 6,200 borrowers on 1 January, defaults until 31 December.</p></li>
<li><b>Check data</b><span class="who">validation unit</span><p>3% without current accounts.</p></li>
<li><b>Ranking</b><span class="who">validation unit</span><p>AUC 0.81; at development 0.85.</p></li>
<li><b>Order of classes</b><span class="who">validation unit</span><p>Class 5 worse than class 6: too few cases.</p></li>
<li><b>Calibration</b><span class="who">validation unit</span><p>2.4% observed, 2.0% estimated.</p></li>
<li><b>Stability</b><span class="who">validation unit</span><p>Share of service companies up from 20 to 35%.</p></li>
<li><b>Overrides</b><span class="who">validation unit</span><p>11% of cases, 80% upwards: suspicious.</p></li>
<li><b>Decide</b><span class="who">model committee</span><p>Recalibrate; no new model.</p></li>
</ol>`],
    ],
    viz: { vizPit, vizLogit, vizWoe, vizAuc, vizCal, vizRec },
    qa: [
      ['Distinguish between point-in-time and through-the-cycle ratings.', 'Point-in-time ratings use all current information, so grades move with the economy and default rates per grade remain constant. Through-the-cycle ratings look at the borrower’s situation over a whole cycle; grades are stable, but default rates per grade fluctuate. The first are suited to pricing and provisions, the second to capital and long-term relations because they are less procyclical.', ['grades versus default rates move', 'pricing versus capital']],
      ['What is the difference between discrimination and calibration?', 'Discrimination is the ability to rank borrowers correctly, measured with AUC or Gini. Calibration is the agreement of estimated with observed default rates, tested for example with a binomial test. Multiplying all PDs by two leaves AUC unchanged but destroys calibration. Recalibration corrects the level via the odds without altering the ranking.', ['order', 'level', 'independent of each other']],
      ['Why does one need both out-of-sample and out-of-time tests?', 'Out of sample means other borrowers from the same period: it discovers overfitting. But these experienced the same economic situation. Out of time means a later period: only this shows whether the relationships survive a change in economic conditions. Walk-forward tests repeat this year by year.', ['overfitting', 'change of regime', 'walk-forward']],
      ['Explain the ROC curve and AUC.', 'Borrowers are sorted from worst to best score. For each possible cut-off the curve shows the share of bad ones caught against the share of good ones wrongly rejected. The area beneath is the probability that a random bad borrower scores worse than a random good one: 0.5 means chance, 1 perfect. Gini equals 2 AUC − 1.', ['hits against false alarms', 'probability', 'Gini']],
      ['Why is the binomial test for calibration too strict in a crisis?', 'It assumes independent defaults. In reality these depend on the economy: in bad years there are many at the same time. The distribution of the number of defaults is thus much wider, and exceeding the expected number is no proof of a wrong PD. One uses tests with correlation or compares over several years.', ['independence violated', 'wider distribution', 'several years']],
    ],
    probs: [
      ['Logit (3 points)', 'z = −2.2 + 3.1·(debt/assets) − 4·ROA − 0.25·(current ratio). Company: 65%, 8%, 1.8. PD?', [
        ['z', T`$$-2.2 + 2.015 - 0.32 - 0.45 = -0.955$$`],
        ['PD', T`$$\frac{1}{1 + e^{0.955}} = 27.8\%$$`]]],
      ['AUC (4 points)', 'Bands from the worst: bad 30/10/6/3/1, good 70/140/230/260/250. AUC and Gini?', [
        ['Shares bad', T`$$60,\ 80,\ 92,\ 98,\ 100\%$$`],
        ['Shares good', T`$$7.4,\ 22.1,\ 46.3,\ 73.7,\ 100\%$$`],
        ['AUC', T`$$0.022 + 0.103 + 0.208 + 0.260 + 0.261 = 0.854$$`],
        ['Gini', T`$$0.708$$`]]],
      ['Calibration (3 points)', 'Estimated PD 2%, 400 borrowers, 14 defaults. Expected number? Approximate test with the normal distribution?', [
        ['Expected', T`$$8,\quad \sigma = \sqrt{400\cdot 0.02\cdot 0.98} = 2.8$$`],
        ['Test', T`$$z = (13.5 - 8)/2.8 = 1.96:\ \text{2.5\% (exactly 3.3\%): rejected at 5\%}$$`]]],
      ['Recalibration (3 points)', 'Model PD 12%, sample default rate 5%, real 3%. Adjusted PD?', [
        ['Odds', T`$$0.13636\cdot\frac{0.03093}{0.05263} = 0.0801$$`],
        ['PD', T`$$0.0801/1.0801 = 7.4\%$$`]]],
      ['Weight of evidence (2 points)', 'Class: 20% of all good ones and 45% of all bad ones. WoE and contribution to the information value?', [
        ['WoE', T`$$\ln(0.20/0.45) = -0.81$$`],
        ['Contribution', T`$$(0.20 - 0.45)(-0.81) = 0.203$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Isar has a rating model with AUC 0.86 in development, 0.85 out of sample and 0.70 out of time. In the sample 10% defaulted, in reality 2%; PDs were not adjusted. In the recession year 2020 the grade with an estimated PD of 1.5% had 24 defaults among 800 borrowers. The board wants PDs that react immediately to the economy to determine capital.</p>',
    mcq: [
      ['Case: the drop out of time indicates:', ['that relationships have changed in the new period', 'overfitting to individual borrowers only', 'a perfect model', 'faulty calculation of the AUC'], 0, 'Out of sample the model was still good, so overfitting is not the main problem.'],
      ['Case: without adjustment the PDs are:', ['too high', 'too low', 'correct', 'negative'], 0, 'The model reflects the sample, in which there were five times as many defaults.'],
      ['Case: 24 defaults instead of 12 expected in a recession are:', ['not necessarily proof of a poor model, since defaults are correlated', 'proof of a poor model', 'impossible', 'a sign of good calibration'], 0, 'With independence they would be highly improbable; with a common factor bad years like this occur.'],
      ['Case: the board’s wish would lead to:', ['procyclical capital requirements', 'stable capital', 'lower PDs in recessions', 'a higher AUC'], 0, 'Point-in-time PDs rise in a recession and tie up capital when it is scarce.'],
      ['If all PDs are doubled, AUC:', ['does not change', 'doubles', 'halves', 'becomes 1'], 0, 'It depends only on the order.'],
      ['An AUC of 0.5 means:', ['no better than chance', 'half of defaults found without error', 'perfect', 'a Gini of 0.5'], 0, 'The Gini coefficient would then be 0.'],
      ['Under a through-the-cycle system, in a recession:', ['default rates per grade rise, while grades hardly change', 'all borrowers are downgraded', 'default rates per grade are constant', 'ratings are suspended'], 0, 'In a point-in-time system it is the opposite.'],
      ['In a logistic regression a coefficient of 0.7 for a yes/no variable means:', ['odds of default about double if “yes”', 'PD rises by 70 percentage points', 'PD falls', 'odds rise by 0.7'], 0, 'e^0.7 = 2.01.'],
      ['An information value of 0.8 for a characteristic should make one:', ['suspicious: it may already contain information about the default', 'pleased, use it without checking', 'remove it as being too weak', 'double it'], 0, 'Such “leakage” characteristics are not available when the decision has to be made.'],
      ['The largest relative jump in default rates between neighbouring letter grades is at the border:', ['Baa to Ba (investment grade)', 'Aaa to Aa', 'B to Caa', 'none'], 0, 'From 0.17 to 0.91% a year.'],
      ['Which data are most useful for forecasting default in the next months?', ['Market data such as share prices', 'Annual accounts', 'Year of foundation', 'Industry statistics of the last decade'], 0, 'Accounting data are better in the medium and long term.'],
      ['Which would be a good reason to develop a new model instead of recalibrating?', ['A lasting decline in discriminatory power', 'A single year with more defaults', 'A new version of the software', 'A higher average PD'], 0, 'Recalibration adjusts the level but cannot improve the ranking.'],
    ],
    sum: {
      formulas: [['logit', T`$PD=\tfrac{1}{1+e^{-z}}$`, ''], ['Gini', T`$2AUC-1$`, ''], ['recalibration', T`$\text{odds}\cdot\tfrac{\pi/(1-\pi)}{\bar p/(1-\bar p)}$`, ''], ['IV', T`$\sum(g_i-b_i)\ln(g_i/b_i)$`, '']],
      mistakes: [['Good AUC = right PDs.', 'Calibration separately.'], ['Out of sample = out of time.', 'Different tests.'], ['PIT is better than TTC.', 'Depends on the purpose.'], ['Scaling PD instead of odds.', 'Correct the odds.']],
      terms: [['override', 'manual change of a rating'], ['overfitting', 'learning the noise of the sample'], ['leakage', 'information from the future in the data'], ['quick ratio', 'liquid assets without inventories / short-term debt'], ['walk-forward', 'testing year by year']],
      goals: [['PIT and TTC', '<a href="#sg-pit">Parts 1</a> and <a href="#sg-ttc">2</a>, T1'], ['Model development', '<a href="#sg-mod">Part 3</a>, T3, P1, P5'], ['Ranking', '<a href="#sg-per">Part 4</a>, T2, T4, P2'], ['Calibration', '<a href="#sg-per">Part 4</a>, T5, P3, P4']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/modelling">Introduction to Credit Risk Modelling</a>. Next: <a href="#/frm2cr/countryrisk">Country Risk</a>.',
    },
    defs: { PD: ['Probability of default', ''], z: ['Linear score', ''], b0: ['Constant', ''], bk: ['Coefficient', ''], x: ['Characteristic', ''], AUC: ['Area under the ROC curve', ''], pi: ['Real default rate', ''], W: ['Weight of evidence', ''], IV: ['Information value', ''] },
    symbols: [['PD', 'PD'], ['z', 'z'], [T`\beta_0`, 'b0'], [T`\beta_k`, 'bk'], ['x_k', 'x'], ['AUC', 'AUC'], ['WoE_i', 'W'], ['IV', 'IV']],
    terms: [['cut-off', 'Limit from which applications are accepted.'], ['procyclical', 'Reinforcing the economic cycle.'], ['loss function', 'Measure of error that is minimised.']],
  });
})();
