/* FRM Part I · Quantitative Analysis · Hypothesis Testing
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizTest(root) {
    const f = frame(root, 'A test of the mean', 'Does the fund’s mean excess return differ from zero?');
    const m = slider(f.ctr, { label: 'Estimated mean a month', min: -0.02, max: 0.02, step: 0.001, value: 0.006, format: h1 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation a month', min: 0.005, max: 0.06, step: 0.001, value: 0.025, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Months', min: 12, max: 240, step: 12, value: 60, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Test size α', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const q = p => { let lo = 0, hi = 6; for (let i = 0; i < 50; i++) { const c = (lo + hi) / 2; if (normCdf(c) < 1 - p / 2) lo = c; else hi = c; } return lo; };
    function upd() {
      const se = s.value / Math.sqrt(n.value), t = m.value / se, c = q(a.value), pv = 2 * normCdf(-Math.abs(t)), X = linspace(-5, 5, 120), tt = Math.max(-4.95, Math.min(4.95, t));
      draw(f.plot, { height: 210, x: { domain: [-5, 5], label: 'Test statistic if the null hypothesis is true', format: n0 }, y: { domain: [0, 0.42], label: 'Density', format: n1 }, legend: [{ label: 'rejection region', color: C2 }, { label: 'observed', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, normPdf(x)]), color: C1, width: 3 }, { type: 'area', data: linspace(-5, -c, 40).map(x => [x, normPdf(x)]), color: C2 }, { type: 'area', data: linspace(c, 5, 40).map(x => [x, normPdf(x)]), color: C2 }, { type: 'vline', value: tt, color: C4 }] });
      f.out.innerHTML = `<span>T = <b>${n2(t)}</b>, critical ±${n2(c)}</span><span>p-value: <b>${p1(pv)}</b></span><span>Confidence interval: <b>${h1(m.value - c * se)}</b> to <b>${h1(m.value + c * se)}</b></span><span><b>${Math.abs(t) > c ? 'Reject the null hypothesis' : 'Do not reject'}</b></span>`;
      explain(f.calc, [
        ['Standard error:', T`\frac{${P(s.value, 1)}}{\sqrt{${n.value}}} = ${P(se, 2)}`],
        ['Test statistic:', T`T = \frac{${P(m.value, 1)} - 0}{${P(se, 2)}} = ${F(t, 2)}`],
        ['p-value:', T`2\,\Phi(-|${F(t, 2)}|) = ${P(pv, 1)}`],
        ['Three equivalent decisions: |T| greater than the critical value; p-value less than α; zero outside the confidence interval.', null],
      ]);
    }
    upd();
  }

  function vizPower(root) {
    const f = frame(root, 'Type I, type II and power', 'One-sided test with standard deviation 1 and n observations.');
    const d = slider(f.ctr, { label: 'True effect (standard deviations)', min: 0, max: 1, step: 0.05, value: 0.3, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Observations n', min: 5, max: 200, step: 5, value: 50, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Critical value', min: 0.5, max: 3, step: 0.05, value: 1.65, format: n2 }, upd);
    function upd() {
      const h = d.value * Math.sqrt(n.value), al = normCdf(-c.value), pw = normCdf(h - c.value), hi = Math.max(5, h + 3.5), X = linspace(-4, hi, 160);
      draw(f.plot, { height: 220, x: { domain: [-4, hi], label: 'Test statistic', format: n0 }, y: { domain: [0, 0.42], label: 'Density', format: n1 }, legend: [{ label: 'null hypothesis true', color: C1 }, { label: 'effect exists', color: C4 }], series: [{ type: 'area', data: linspace(c.value, hi, 60).map(x => [x, normPdf(x)]), color: C1 }, { type: 'area', data: linspace(-4, c.value, 60).map(x => [x, normPdf(x - h)]), color: C2 }, { type: 'line', data: X.map(x => [x, normPdf(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, normPdf(x - h)]), color: C4, width: 3 }, { type: 'vline', value: c.value, color: MUTED }] });
      f.out.innerHTML = `<span>Type I (false alarm): <b>${p1(al)}</b></span><span>Type II (overlooked): <b>${p1(1 - pw)}</b></span><span>Power: <b>${p1(pw)}</b></span>`;
      explain(f.calc, [
        ['Shift caused by the effect:', T`\delta\sqrt n = ${F(d.value, 2)}\cdot\sqrt{${n.value}} = ${F(h, 2)}`],
        ['Power:', T`1 - \beta = \Phi(${F(h, 2)} - ${F(c.value, 2)}) = ${P(pw, 1)}`],
        ['A stricter critical value reduces false alarms and increases what is overlooked. Only more data improve both at once.', null],
      ]);
    }
    upd();
  }

  function vizTwo(root) {
    const f = frame(root, 'Comparing two means', 'Two strategies over the same months. The more they resemble each other, the easier a difference can be recognised.');
    const d = slider(f.ctr, { label: 'Difference of the means a month', min: 0, max: 0.02, step: 0.001, value: 0.005, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.5, max: 0.99, step: 0.01, value: 0.8, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Months', min: 12, max: 240, step: 12, value: 60, format: n0 }, upd);
    function upd() {
      const a = 0.045, b = 0.04, V = x => a * a + b * b - 2 * x * a * b, se = Math.sqrt(V(r.value) / n.value), t = d.value / se, X = linspace(-0.5, 0.99, 80), T0 = x => Math.min(8, d.value / Math.sqrt(V(x) / n.value));
      draw(f.plot, { height: 200, x: { domain: [-0.5, 1], label: 'Correlation of the strategies', format: n1 }, y: { domain: [0, 8.2], label: 'Test statistic', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, T0(x)]), color: C1, width: 3 }, { type: 'hline', value: 1.96, color: C2 }, { type: 'points', data: [[r.value, Math.min(8, t)]], color: C2, r: 7 }], labels: [{ x: -0.35, y: 2.5, text: '1.96' }] });
      f.out.innerHTML = `<span>T = <b>${n2(t)}</b></span><span>If independence were wrongly assumed: <b>${n2(d.value / Math.sqrt(V(0) / n.value))}</b></span>`;
      explain(f.calc, [
        ['Variance of the difference (volatilities 4.5% and 4%):', T`\sigma_X^2 + \sigma_Y^2 - 2\sigma_{XY} = ${F(1e4 * V(r.value), 2)}\cdot 10^{-4}`],
        ['Test statistic:', T`T = \frac{${P(d.value, 1)}}{\sqrt{${F(1e4 * V(r.value), 2)}\cdot 10^{-4}/${n.value}}} = ${F(t, 2)}`],
      ]);
    }
    upd();
  }

  function vizMulti(root) {
    const f = frame(root, 'Testing often enough finds something', 'Strategies that have in truth no effect at all, each tested at the size α.');
    const m = slider(f.ctr, { label: 'Number of strategies tested', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Test size α', min: 0.01, max: 0.1, step: 0.01, value: 0.05, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'New draw', min: 1, max: 20, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const R = rng(s.value * 31), Z = Array.from({ length: m.value }, () => { const z = normal(R); return 2 * normCdf(-Math.abs(z)); }).sort((x, y) => x - y), hit = Z.filter(p => p < a.value).length, bf = Z.filter(p => p < a.value / m.value).length; let bh = 0; Z.forEach((p, i) => { if (p <= a.value * (i + 1) / m.value) bh = i + 1; });
      const fw = 1 - (1 - a.value) ** m.value;
      draw(f.plot, { height: 210, x: { domain: [0, m.value + 1], label: 'Strategies sorted by p-value', format: n0 }, y: { domain: [0, 1.02], label: 'p-value', format: n1 }, legend: [{ label: 'α', color: C2 }, { label: 'Benjamini–Hochberg line', color: C4 }], series: [{ type: 'points', data: Z.map((p, i) => [i + 1, p]), color: C1, r: 4 }, { type: 'hline', value: a.value, color: C2 }, { type: 'line', data: [[0, 0], [m.value, a.value]], color: C4, dash: true, width: 2.4 }] });
      f.out.innerHTML = `<span>“Discoveries” without correction: <b>${hit}</b></span><span>With Bonferroni: <b>${bf}</b>, Benjamini–Hochberg: <b>${bh}</b></span><span>P(at least one false alarm): <b>${p0(fw)}</b></span>`;
      explain(f.calc, [
        ['Familywise error with independence:', T`1 - (1 - ${F(a.value, 2)})^{${m.value}} = ${P(fw, 0)}`],
        ['Bonferroni: test each at', T`\frac{${F(a.value, 2)}}{${m.value}} = ${F(a.value / m.value, 4)}`],
        ['Benjamini–Hochberg: largest rank i with', T`p_{(i)} \le \frac{i\,\alpha}{m}`],
        ['Whoever presents only the best of 100 strategies must say that there were 100.', null],
      ]);
    }
    upd();
  }

  function vizCi(root) {
    const f = frame(root, 'What does 95% confidence mean?', 'Forty analysts each draw their own sample. True mean: 5.');
    const c = slider(f.ctr, { label: 'Critical value (1.96 = 95%)', min: 0.5, max: 3, step: 0.02, value: 1.96, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Observations each', min: 10, max: 200, step: 10, value: 50, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'New draw', min: 1, max: 20, step: 1, value: 2, format: n0 }, upd);
    function upd() {
      const R = rng(s.value * 17), se = 10 / Math.sqrt(n.value), I = Array.from({ length: 40 }, () => 5 + se * normal(R)), miss = I.filter(m => Math.abs(m - 5) > c.value * se).length;
      draw(f.plot, { height: 230, x: { domain: [0, 41], label: 'Analyst', format: n0 }, y: { domain: [-9, 19], label: 'Interval', format: n0 }, series: I.map((m, i) => ({ type: 'line', data: [[i + 1, Math.max(-9, m - c.value * se)], [i + 1, Math.min(19, m + c.value * se)]], color: Math.abs(m - 5) > c.value * se ? C2 : C1, width: 3 })).concat([{ type: 'hline', value: 5, color: C4 }]) });
      f.out.innerHTML = `<span>Intervals without the true value: <b>${miss}</b> of 40</span><span>Expected: <b>${n1(80 * normCdf(-c.value))}</b></span>`;
      explain(f.calc, [
        ['Half the width of an interval:', T`${F(c.value, 2)}\cdot\frac{10}{\sqrt{${n.value}}} = ${F(c.value * se, 2)}`],
        ['Coverage:', T`1 - 2\Phi(-${F(c.value, 2)}) = ${P(1 - 2 * normCdf(-c.value), 1)}`],
        ['The interval is random, not the true mean. The procedure is right in 95% of all cases; of the single interval one does not know whether it belongs to them.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which error, which test?', 'Classify each situation.', [
    ['A useless trading strategy is declared significant.', 0, 'Part 2', ''],
    ['A VaR model that is too low passes the backtest.', 1, 'Part 2', 'False null hypothesis not rejected.'],
    ['“Is the average loss greater than 2 million?” Only an increase matters.', 2, 'Part 1', ''],
    ['“Does the average error of the forecast differ from zero?”', 3, 'Part 1', ''],
    ['A sound bank is classified as endangered (null: bank is sound).', 0, 'Part 2', ''],
    ['A skilled manager is dismissed because T was only 1.2.', 1, 'Part 2', ''],
  ], ['Type I error', 'Type II error', 'One-sided test', 'Two-sided test']);

  KT.chapter({
    id: 'frm1qa/testing', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 6',
    title: 'Hypothesis Testing',
    lead: 'A test asks: could this have been pure chance? This is the grammar of model validation, of backtesting and of every claim that a strategy “works”. Whoever understands errors and power also understands why most proclaimed discoveries in finance disappear again.',
    tex: T`T = \frac{\htmlClass{c-beta}{\hat\mu - \mu_0}}{\htmlClass{c-prem}{\hat\sigma/\sqrt n}}`,
    legend: [['c-beta', 'distance from the claim'], ['c-prem', 'what chance normally produces']],
    story: [
      ['ht-stat', '<path d="M8 54 C40 54 44 10 60 10 S80 54 112 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M94 10 V54" stroke="var(--hero-accent)" stroke-width="5"/>', 'Test statistics', 'How far is too far?'],
      ['ht-err', '<path d="M4 54 C28 54 32 14 46 14 S64 54 88 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M34 54 C58 54 62 14 76 14 S94 54 116 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Errors and power', 'False alarm or overlooked'],
      ['ht-ci', '<path d="M20 10 V54 M36 16 V58 M52 6 V48 M68 14 V56 M84 30 V62 M100 8 V50" stroke="currentColor" stroke-width="5"/><path d="M10 28 H112" stroke="var(--hero-accent)" stroke-width="4"/>', 'Confidence intervals', 'The same test, drawn differently'],
      ['ht-mul', '<g fill="currentColor"><circle cx="20" cy="20" r="6"/><circle cx="40" cy="20" r="6"/><circle cx="60" cy="20" r="6"/><circle cx="80" cy="20" r="6"/><circle cx="100" cy="20" r="6"/><circle cx="20" cy="44" r="6"/><circle cx="40" cy="44" r="6"/><circle cx="80" cy="44" r="6"/><circle cx="100" cy="44" r="6"/></g><circle cx="60" cy="44" r="9" fill="var(--hero-accent)"/>', 'Multiple testing', 'Twenty attempts, one hit'],
    ],
    secs: [
      ['ht-theory', '0. Theory', 'Could it have been chance?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Null hypothesis H₀</b><p>Claim that is put to the test, usually “no effect”.</p></div>
<div><b>Alternative H₁</b><p>Everything that is accepted if H₀ falls.</p></div>
<div><b>Test statistic</b><p>Condenses the data to a number whose distribution under H₀ is known.</p></div>
<div><b>Size α</b><p>Accepted probability of rejecting a true H₀.</p></div>
<div><b>Critical value</b><p>Threshold for rejection.</p></div>
<div><b>p-value</b><p>Probability under H₀ of a result at least this extreme.</p></div>
<div><b>Power</b><p>Probability of detecting a false H₀.</p></div>
<div><b>Confidence interval</b><p>All values of the parameter that would not be rejected.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Ronald Fisher described in 1935 a lady who claimed to taste whether milk or tea had been poured into the cup first; he had her test eight cups. The p-value goes back to him. Jerzy Neyman and Egon Pearson added the two types of error and power, and were on bad terms with Fisher for the rest of their lives. Today’s practice is a mixture of both schools. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: indirect proof with uncertainty</h3>
<p>We assume H₀ and ask how surprising the data then are. If they are very surprising, we give up H₀. If not, we have <b>not</b> proved it: the absence of evidence is not evidence of absence. The same logic applies in court. Basics with further tests: <a href="#/cfa1/hypothesis">Hypothesis Testing</a>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The hypothesis was fixed beforehand.</b> Whoever first looks and then formulates always finds something significant.</p>
<p><b>2. i.i.d. data.</b> Otherwise the standard error, and with it T, is wrong.</p>
<p><b>3. Large sample.</b> Then the critical values of the normal distribution apply. For small samples with normally distributed data use the t distribution with n − 1 degrees of freedom.</p>
<p><b>4. Statistical is not economic significance.</b> With enough data an advantage of 0.001% is also significant.</p>
</div>`],
      ['ht-stat', '1. Test statistics', 'How far is too far?', T`
<ol>
<li>State H₀ and H₁. 2. Choose the test statistic. 3. Set the size α. 4. Determine the critical value. 5. Calculate. 6. Decide.</li>
</ol>
<table class="t"><thead><tr><th>Test</th><th>H₁</th><th>Critical at 10%</th><th>5%</th><th>1%</th></tr></thead><tbody>
<tr><td>Two-sided</td><td>$\mu\ne\mu_0$</td><td>±1.645</td><td>±1.96</td><td>±2.576</td></tr>
<tr><td>One-sided</td><td>$\mu\gt\mu_0$</td><td>1.282</td><td>1.645</td><td>2.326</td></tr>
</tbody></table>
<viz vizTest>
<viz vizTwo>`],
      ['ht-err', '2. Errors and power', 'False alarm or overlooked', T`
<table class="t"><thead><tr><th></th><th>H₀ true</th><th>H₀ false</th></tr></thead><tbody>
<tr><td>Not rejected</td><td>right (1 − α)</td><td>type II error (β)</td></tr>
<tr><td>Rejected</td><td>type I error (α)</td><td>right: power (1 − β)</td></tr>
</tbody></table>
<viz vizPower>
<viz vizCase>
<p>In risk management the second error is often the more expensive one: a poor VaR model that passes. With 250 days and a 99% VaR the power is alarmingly small; see <a href="#/frm2mr/backtesting">Backtesting VaR</a>.</p>`],
      ['ht-ci', '3. Confidence intervals', 'The same test, drawn differently', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Two-sided interval</span>$$\hat\mu \pm C_{\alpha/2}\,\frac{\hat\sigma}{\sqrt n}$$</div><div class="fcard"><span class="flabel">Two-sided p-value</span>$$2\,(1 - \Phi(|T|))$$</div></div>
<viz vizCi>
<p>The interval contains exactly those values $\mu_0$ that a test of size α would not reject. For one-sided tests it is open on one side.</p>`],
      ['ht-mul', '4. Multiple testing', 'Twenty attempts, one hit', T`
<viz vizMulti>
<table class="t"><thead><tr><th>Concept</th><th>What is limited</th><th>Method</th></tr></thead><tbody>
<tr><td>Familywise error rate</td><td>probability of at least one false rejection</td><td>Bonferroni (α/m), Holm (stepwise)</td></tr>
<tr><td>False discovery rate</td><td>expected share of false ones among rejections</td><td>Benjamini–Hochberg</td></tr>
</tbody></table>
<p>Holm: sort the p-values and compare the i-th with $\alpha/(m + 1 - i)$, until the first one fails. Like Bonferroni it limits the familywise error but rejects more often.</p>`],
      ['ht-prac', 'In practice', 'Validating a trading signal', T`
<ol class="steps">
<li><b>Write the hypothesis down</b><span class="who">quant</span><p>With date, before the first calculation.</p></li>
<li><b>Set α and required power</b><span class="who">validation</span><p>How many years of data are needed to recognise a realistic effect?</p></li>
<li><b>Split the data</b><span class="who">quant</span><p>One part for searching, one untouched for checking.</p></li>
<li><b>Count the attempts</b><span class="who">quant</span><p>Every variant tried counts, including the rejected ones.</p></li>
<li><b>Correct standard errors</b><span class="who">quant</span><p>Overlapping periods and changing volatility.</p></li>
<li><b>Correct for multiplicity</b><span class="who">validation</span><p>In factor research a t-value of 3 instead of 2 is now demanded.</p></li>
<li><b>Economic check</b><span class="who">portfolio manager</span><p>Does the gain exceed trading costs? Is there a reason?</p></li>
<li><b>Report</b><span class="who">validation</span><p>Effect and interval, not only stars for significance.</p></li>
</ol>`],
    ],
    viz: { vizTest, vizTwo, vizPower, vizCase, vizCi, vizMulti },
    qa: [
      ['Explain type I and type II errors, size and power.', 'Type I: a true null hypothesis is rejected; its probability is the size α, which is chosen. Type II: a false null hypothesis is not rejected, probability β. Power is 1 − β, the probability of detecting an existing effect. With given data, a smaller α raises β. Power grows with the sample size, with the size of the effect and with smaller scatter of the data.', ['false alarm', 'overlooked', 'trade-off, n']],
      ['What is a p-value and what is it not?', 'It is the probability, assuming the null hypothesis is true, of obtaining a test statistic at least as extreme as the one observed; equivalently the smallest size at which H₀ would be rejected. It is not the probability that H₀ is true, and it says nothing about the size or economic importance of the effect.', ['under H₀', 'smallest size', 'not P(H₀)']],
      ['How are confidence intervals and hypothesis tests connected?', 'A 1 − α interval contains all values that a two-sided test of size α would not reject. If the hypothesised value lies outside, the test rejects. The interval offers more, since it shows the range of plausible values and thus the precision of the estimate. The 95% refer to the procedure in repeated samples, not to an individual interval.', ['values not rejected', 'more information', 'procedure']],
      ['How is a difference between two means tested, and what is the role of correlation?', 'Take the difference of the averages and divide by its standard error. The variance of the difference is σ²X + σ²Y − 2σXY, divided by n. Positive correlation reduces it, since common fluctuations cancel out, and thus raises the power. With paired data one can simply form the differences and test whether their mean is zero.', ['difference / standard error', 'minus twice the covariance', 'paired']],
      ['Why is multiple testing a problem, and how is it corrected?', 'With m independent tests of true null hypotheses at 5%, the probability of at least one false rejection is 1 − 0.95^m, or 64% for 20. Bonferroni tests each at α/m, Holm stepwise with somewhat more power; both limit the familywise error rate. Benjamini–Hochberg limits the expected share of false discoveries, and is suitable if many hypotheses are searched through.', ['64%', 'Bonferroni, Holm', 'false discovery rate']],
    ],
    probs: [
      ['Fund (4 points)', 'Mean 0.6% a month, σ 2.5%, 60 months. T, p-value (two-sided), 95% interval, decision?', [
        ['Standard error', T`$$2.5/\sqrt{60} = 0.323\%$$`],
        ['T', T`$$0.6/0.323 = 1.86\ \Rightarrow\ p = 6.3\%$$`],
        ['Interval', T`$$0.6 \pm 1.96\cdot 0.323 = [-0.03\%;\ 1.23\%]$$`],
        ['Decision', 'Not rejected at 5%; one-sided (critical value 1.645) rejected.']]],
      ['Difference (3 points)', 'X: mean 1.2%, σ 4.5%; Y: 0.7%, σ 4.0%; ρ = 0.8; 60 months. T?', [
        ['Variance', T`$$20.25 + 16 - 2\cdot 0.8\cdot 18 = 7.45$$`],
        ['Standard error', T`$$\sqrt{7.45/60} = 0.352$$`],
        ['T', T`$$0.5/0.352 = 1.42:\ \text{not significant}$$`]]],
      ['Power (3 points)', 'One-sided 5% test, σ = 10, true mean 3, n = 50. Power? Required n for 90%?', [
        ['Shift', T`$$3/(10/\sqrt{50}) = 2.12$$`],
        ['Power', T`$$\Phi(2.12 - 1.645) = 68\%$$`],
        ['Required n', T`$$\left(\frac{(1.645 + 1.282)\cdot 10}{3}\right)^2 = 95$$`]]],
      ['Many tests (3 points)', 'Five p-values: 0.004, 0.012, 0.03, 0.04, 0.60. α = 5%. Which are rejected without correction, with Bonferroni, with Benjamini–Hochberg?', [
        ['Without', 'The first four.'],
        ['Bonferroni', T`$$0.05/5 = 0.01:\ \text{only the first}$$`],
        ['Benjamini–Hochberg', T`$$\text{Limits } 0.01,\ 0.02,\ 0.03,\ 0.04,\ 0.05:\ \text{the first four}$$`]]],
      ['False alarms (2 points)', '10 independent tests at 5%, all null hypotheses true. P(at least one rejection)? Expected number?', [
        ['Probability', T`$$1 - 0.95^{10} = 40.1\%$$`],
        ['Expected', T`$$0.5$$`]]],
    ],
    mcq: [
      ['Rejecting a true null hypothesis is a:', ['type I error', 'type II error', 'correct decision', 'power failure'], 0, 'One raises a false alarm. The type II error would be to overlook something true.'],
      ['β = 0.25. The power of the test is:', ['75%', '25%', '95%', '5%'], 0, 'Power = 1 − β, the probability of recognising an actual effect.'],
      ['T = 2.2, two-sided test at 5% with a large sample. The decision:', ['reject', 'do not reject', 'accept H₀', 'cannot be determined'], 0, '2.2 > 1.96.'],
      ['Which change raises power without raising the type I error?', ['a larger sample', 'a larger α', 'a smaller α', 'a stricter critical value'], 0, 'It reduces the standard error, so the same effect becomes more visible. A larger α raises power as well, but at the cost of more false alarms.'],
      ['A p-value of 3% means:', ['if H₀ is true, a result at least this extreme occurs with a probability of 3%', 'H₀ is true with a probability of 3%', 'the effect is 3%', 'the power is 97%'], 0, 'The p-value presupposes that H₀ is true. It is not a probability of H₀ itself.'],
      ['A 95% confidence interval for the mean is [−0.2; 1.4]. A two-sided 5% test of H₀: μ = 0:', ['does not reject', 'rejects', 'has a p-value of 5%', 'is not possible'], 0, 'Zero lies inside.'],
      ['Mean 4, σ 12, n = 36, H₀: μ = 0. The test statistic is:', ['2.0', '0.33', '12.0', '3.0'], 0, '4/(12/√36) = 4/2 = 2.0.'],
      ['The critical value for a one-sided 5% test with a large sample is:', ['1.645', '1.96', '2.326', '1.282'], 0, 'The entire 5% lies on one side. For two-sided tests it is 1.96.'],
      ['For 25 tests, the Bonferroni limit with α = 5% is:', ['0.2%', '5%', '1%', '1.25%'], 0, '5%/25 = 0.2%. Thus the probability of even one false alarm remains below 5%.'],
      ['Benjamini–Hochberg controls:', ['the false discovery rate', 'the power', 'the type II error', 'the variance of the estimator'], 0, 'It limits the share of false discoveries among all discoveries. This is milder than excluding every false alarm.'],
      ['In a test of the difference of two means, a higher positive correlation:', ['raises the absolute test statistic', 'lowers it', 'has no influence', 'changes the difference'], 0, 'Common fluctuations cancel in the difference, so the standard error becomes smaller.'],
      ['Not rejecting H₀ means:', ['the evidence against H₀ is insufficient', 'H₀ is proven', 'H₁ is false', 'the test is invalid'], 0, 'Lack of proof is not proof of the opposite. Perhaps the sample was merely too small.'],
    ],
    sum: {
      formulas: [['test statistic', T`$(\hat\mu-\mu_0)/(\hat\sigma/\sqrt n)$`, '1.96 at 5% two-sided'], ['difference', T`$\frac{\hat\mu_X-\hat\mu_Y}{\sqrt{(\sigma_X^2+\sigma_Y^2-2\sigma_{XY})/n}}$`, ''], ['p-value', T`$2(1-\Phi(|T|))$`, 'two-sided'], ['power', T`$\Phi(\delta\sqrt n - C_\alpha)$`, 'one-sided'], ['many tests', T`$1-(1-\alpha)^m$`, 'Bonferroni: α/m']],
      mistakes: [['p = probability of H₀.', 'Probability of the data under H₀.'], ['Not rejected = proven.', 'Perhaps only too few data.'], ['Significant = important.', 'Look at the size of the effect.'], ['Keep quiet about failed attempts.', 'They determine how many false hits are to be expected.']],
      terms: [['size', 'α'], ['power', '1 − β'], ['familywise error rate', 'at least one false alarm'], ['false discovery rate', 'share of false ones among hits'], ['one-sided', 'only one direction counts']],
      goals: [['Hypotheses, one- and two-sided', '<a href="#ht-stat">Part 1</a>, P1'], ['Type I and II, size, power', '<a href="#ht-err">Part 2</a>, T1, P3'], ['Confidence interval, p-value', '<a href="#ht-ci">Part 3</a>, T2, T3'], ['Difference of two means', 'Part 1, T4, P2'], ['Multiple testing', '<a href="#ht-mul">Part 4</a>, T5, P4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/moments">Sample Moments</a>. Next: <a href="#/frm1qa/regression">Linear Regression</a>.',
    },
    defs: { T: ['Test statistic', ''], mu: ['Estimated mean', ''], m0: ['Value claimed by H₀', ''], s: ['Estimated standard deviation', ''], n: ['Sample size', ''], a: ['Size of the test', 'accepted type I error'], C: ['Critical value', ''], F: ['Standard normal distribution function', ''], m: ['Number of tests', ''] },
    symbols: [['T', 'T'], [T`\hat\mu`, 'mu'], [T`\mu_0`, 'm0'], [T`\hat\sigma`, 's'], ['n', 'n'], [T`\alpha`, 'a'], [T`C_{\alpha/2}`, 'C'], [T`\Phi`, 'F'], ['m', 'm']],
    terms: [['backtest', 'Comparison of a model with what actually happened.'], ['significant', 'Unlikely to be explained by chance alone at the chosen size.'], ['standard error', 'Standard deviation of an estimate.'], ['paired', 'Both values were measured in the same period or on the same object.']],
  });
})();
