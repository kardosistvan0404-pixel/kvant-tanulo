/* FRM Part II · Market Risk · Backtesting VaR
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const bin = (n, p) => { const L = [Math.pow(1 - p, n)]; for (let k = 1; k <= n; k++) L.push(L[k - 1] * (n - k + 1) / k * p / (1 - p)); return L; }, cum = (L, k) => L.slice(0, k + 1).reduce((a, b) => a + b, 0);
  const xl = (a, b) => a === 0 ? 0 : a * Math.log(b), LRuc = (N, n, p) => { const h = N / n; return -2 * (xl(n - N, 1 - p) + xl(N, p)) + 2 * (xl(n - N, 1 - h) + xl(N, h)); };
  function vizEx(root) {
    const f = frame(root, 'Counting exceptions', 'Number of days on which the loss exceeded VaR.');
    const n = slider(f.ctr, { label: 'Days', min: 50, max: 1000, step: 10, value: 250, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level of the VaR', min: 0.9, max: 0.99, step: 0.01, value: 0.99, format: p0 }, upd);
    const N = slider(f.ctr, { label: 'Exceptions observed', min: 0, max: 60, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const p = 1 - c.value, k = Math.min(N.value, n.value), e = p * n.value, s = Math.sqrt(p * (1 - p) * n.value), z = (k - e) / s, L = bin(n.value, p), hi = Math.max(k + 3, Math.ceil(e + 4.5 * s)), lr = LRuc(k, n.value, p), pv = 1 - chiCdf(lr, 1);
      draw(f.plot, { height: 200, x: { domain: [-0.6, hi + 0.6], label: 'Exceptions', format: n0 }, y: { domain: [0, Math.max(...L) * 1.12], label: 'Probability if the model is correct', format: p0 }, series: [...L.slice(0, hi + 1).map((q, i) => ({ type: 'line', data: [[i, 0], [i, q]], color: i === k ? C2 : C1, width: hi > 40 ? 4 : 8 }))] });
      f.out.innerHTML = `<span>Expected: <b>${n1(e)}</b></span><span>z = <b>${n2(z)}</b></span><span>Kupiec LR = <b>${n2(lr)}</b> (p-value ${p1(pv)})</span><span><b>${lr > 3.84 ? (k > e ? 'Rejected: VaR too low' : 'Rejected: VaR too high') : 'Not rejected at 5%'}</b></span>`;
      explain(f.calc, [
        ['Approximation by the normal distribution:', T`z = \frac{x - pT}{\sqrt{p(1-p)T}} = \frac{${F(k, 0)} - ${F(e, 1)}}{${F(s, 3)}} = ${F(z, 2)}`],
        ['Likelihood ratio (Kupiec), compared with 3.84:', T`LR_{uc} = -2\ln\left[(1-p)^{T-N}p^N\right] + 2\ln\left[(1-\tfrac NT)^{T-N}(\tfrac NT)^N\right] = ${F(lr, 2)}`],
        [`Probability of ${n0(k)} or more exceptions with a correct model: ${p1(1 - (k ? cum(L, k - 1) : 0))}.`, null],
      ]);
    }
    upd();
  }

  function vizErr(root) {
    const f = frame(root, 'Type I and Type II errors', 'The model is rejected if there are at least so many exceptions.');
    const k = slider(f.ctr, { label: 'Reject from … exceptions', min: 1, max: 15, step: 1, value: 5, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Days', min: 100, max: 1000, step: 50, value: 250, format: n0 }, upd);
    const w = slider(f.ctr, { label: 'Actual coverage of the wrong model', min: 0.9, max: 0.985, step: 0.005, value: 0.97, format: p1 }, upd);
    function upd() {
      const A = bin(n.value, 0.01), B = bin(n.value, 1 - w.value), a = 1 - cum(A, k.value - 1), b = cum(B, k.value - 1), hi = Math.min(60, Math.ceil(n.value * (1 - w.value) * 1.9 + 4));
      draw(f.plot, { height: 210, x: { domain: [-0.6, hi], label: 'Exceptions', format: n0 }, y: { domain: [0, Math.max(...A, ...B) * 1.1], label: 'Probability', format: p0 }, legend: [{ label: 'model correct (99%)', color: C1 }, { label: 'model wrong', color: C2 }], series: [{ type: 'line', data: A.slice(0, hi + 1).map((q, i) => [i, q]), color: C1, width: 3 }, { type: 'line', data: B.slice(0, hi + 1).map((q, i) => [i, q]), color: C2, width: 3 }, { type: 'vline', value: k.value - 0.5, color: MUTED }] });
      f.out.innerHTML = `<span>Type I (rejecting a correct model): <b>${p1(a)}</b></span><span>Type II (keeping the wrong model): <b>${p1(b)}</b></span><span>Power: <b>${p1(1 - b)}</b></span>`;
      explain(f.calc, [
        ['Type I:', T`1 - \sum_{i=0}^{${F(k.value - 1, 0)}}\binom{${F(n.value, 0)}}{i}0.01^i\,0.99^{${F(n.value, 0)}-i} = ${P(a, 1)}`],
        ['Shifting the limit reduces one error and increases the other. Only more data, or a lower confidence level with more exceptions, reduces both: this is why one often backtests with 95% although capital is calculated with 99%.', null],
      ]);
    }
    upd();
  }

  function vizCc(root) {
    const f = frame(root, 'Conditional coverage: do exceptions cluster?', '250 days. Table of consecutive days: T_ij = number of days with state j after state i (1 = exception).');
    const N = slider(f.ctr, { label: 'Exceptions', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'of these directly after an exception', min: 0, max: 15, step: 1, value: 3, format: n0 }, upd);
    const p0 = slider(f.ctr, { label: 'VaR confidence level', min: 0.95, max: 0.99, step: 0.01, value: 0.99, format: p1 }, upd);
    function upd() {
      const T11 = Math.min(c.value, N.value - 1), T10 = N.value - T11, T01 = N.value - T11, T00 = 250 - T11 - T10 - T01, p01 = T01 / (T00 + T01), p11 = T11 / (T10 + T11), pi = (T01 + T11) / 250, li = -2 * (xl(T00 + T10, 1 - pi) + xl(T01 + T11, pi)) + 2 * (xl(T00, 1 - p01) + xl(T01, p01) + xl(T10, 1 - p11) + xl(T11, p11)), lu = LRuc(N.value, 250, 1 - p0.value), cc = lu + li;
      f.plot.innerHTML = table(['', 'Next day: no exception', 'Next day: exception', 'Probability of an exception'], [['Today: none', n0(T00), n0(T01), p1(p01)], ['Today: exception', n0(T10), n0(T11), p1(p11)]], [3]);
      f.out.innerHTML = `<span>LR<sub>uc</sub> = <b>${n2(lu)}</b> (limit 3.84)</span><span>LR<sub>ind</sub> = <b>${n2(li)}</b> (3.84)</span><span>LR<sub>cc</sub> = <b>${n2(cc)}</b> (5.99): <b>${cc > 5.99 ? 'rejected' : 'not rejected'}</b></span>`;
      explain(f.calc, [
        ['Independence would mean that both probabilities are equal:', T`\pi_{01} = \frac{${F(T01, 0)}}{${F(T00 + T01, 0)}} = ${P(p01, 1)},\quad \pi_{11} = \frac{${F(T11, 0)}}{${F(T10 + T11, 0)}} = ${P(p11, 1)}`],
        ['Together (Christoffersen), with two degrees of freedom:', T`LR_{cc} = LR_{uc} + LR_{ind} = ${F(lu, 2)} + ${F(li, 2)} = ${F(cc, 2)}`],
        ['A model may have the right number of exceptions and still be bad: if they all occur in one week, it reacts too slowly to volatility.', null],
      ]);
    }
    upd();
  }

  function vizBas(root) {
    const f = frame(root, 'The Basel traffic light', '99% VaR, 250 days. Multiplier for market risk capital.');
    const k = slider(f.ctr, { label: 'Exceptions', min: 0, max: 12, step: 1, value: 6, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'VaR component (million)', min: 10, max: 200, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      const M = [0, 0, 0, 0, 0, 0.4, 0.5, 0.65, 0.75, 0.85, 1], M2 = [0, 0, 0, 0, 0, 0.2, 0.26, 0.33, 0.38, 0.42, 0.5], i = Math.min(10, k.value), A = bin(250, 0.01), z = i < 5 ? 'Green' : i < 10 ? 'Yellow' : 'Red';
      f.plot.innerHTML = table(['Zone', 'Exceptions', 'Multiplier (Basel II.5)', 'Multiplier (FRTB)', 'Cumulative probability, correct model'], [['Green', '0–4', '3.00', '1.50', p1(cum(A, 4))], ...[5, 6, 7, 8, 9].map(j => ['Yellow', String(j), n2(3 + M[j]), n2(1.5 + M2[j]), p2(cum(A, j))]), ['Red', '10 or more', '4.00', '2.00', p2(1)]], [0]);
      f.out.innerHTML = `<span>Zone: <b>${z}</b></span><span>Capital: <b>${n0((3 + M[i]) * v.value)} million</b> instead of ${n0(3 * v.value)}</span>`;
      explain(f.calc, [
        ['Capital, Basel II.5:', T`(3 + ${F(M[i], 2)})\cdot ${F(v.value, 0)} = ${F((3 + M[i]) * v.value, 0)}`],
        [{ Green: 'No suspicion.', Yellow: 'The supervisor asks for the reason. Bad luck or volatility: increase possible; model flaws or intraday trading: increase to be expected.', Red: 'Automatic increase and revision of the model.' }[z], null],
        ['Limited power: a VaR that in truth only covers 97% ends in the green zone with probability', T`${P(cum(bin(250, 0.03), 4), 1)}`],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Why the exception?', 'Basel distinguishes causes of exceptions.', [
    ['A position in options was missing in the risk system.', 0, 'Part 4', 'Increase of the multiplier expected.'], ['Volatility estimates were not updated for a year.', 1, 'Part 4', 'Increase expected.'], ['The desk doubled its position at noon and closed it before the evening.', 2, 'Part 1', 'Use hypothetical P/L for the test.'], ['After an election result, markets moved by 5 standard deviations.', 3, 'Part 4', 'Usually no increase.'], ['A bond was assigned to the wrong currency.', 0, 'Part 4', 'Basic integrity of the model.'], ['The model ignores the difference between corporate and government bonds.', 1, 'Part 4', 'Accuracy could be improved.'],
  ], ['Basic integrity', 'Model accuracy', 'Intraday trading', 'Bad luck, markets']);

  KT.chapter({
    id: 'frm2mr/backtesting', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 4',
    title: 'Backtesting VaR',
    lead: 'A weather forecast is judged by whether it rains on 30% of the days with “30% probability of rain”. A VaR is judged in the same way: at 99% confidence the loss should be greater on one day in a hundred. But how many exceptions are bad luck, and from when is the model wrong?',
    tex: T`z = \frac{\htmlClass{c-beta}{x} - pT}{\sqrt{p(1-p)T}}\qquad LR_{cc} = \htmlClass{c-prem}{LR_{uc} + LR_{ind}}`,
    legend: [['c-beta', 'number of exceptions'], ['c-prem', 'right number and no clusters']],
    story: [
      ['bk-ex', '<path d="M8 38 H112" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 26 L22 32 L34 20 L46 56 L58 24 L70 30 L82 18 L94 52 L108 24" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="46" cy="56" r="6" fill="var(--hero-accent)"/><circle cx="94" cy="52" r="6" fill="var(--hero-accent)"/>', 'Exceptions', 'Counting the breaches'],
      ['bk-err', '<path d="M8 54 C30 54 32 12 46 12 C60 12 62 54 84 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 54 C58 54 60 18 76 18 C92 18 94 54 112 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M62 6 V58" stroke="currentColor" stroke-width="3"/>', 'Type I and II errors', 'Two ways to be wrong'],
      ['bk-cc', '<path d="M10 40 H110" stroke="currentColor" stroke-width="4"/><circle cx="68" cy="24" r="6" fill="var(--hero-accent)"/><circle cx="80" cy="20" r="6" fill="var(--hero-accent)"/><circle cx="92" cy="26" r="6" fill="var(--hero-accent)"/><circle cx="24" cy="26" r="6" fill="currentColor"/>', 'Conditional coverage', 'Do they come in groups?'],
      ['bk-bas', '<rect x="44" y="4" width="32" height="56" rx="8" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="15" r="6" fill="currentColor"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/><circle cx="60" cy="49" r="6" fill="currentColor"/>', 'Basel rules', 'Traffic light'],
    ],
    secs: [
      ['bk-theory', '0. Theory', 'Forecasts must be checked', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Backtesting</b><p>Comparison of VaR forecasts with actual results.</p></div>
<div><b>Exception</b><p>Day with a loss greater than VaR.</p></div>
<div><b>Failure rate</b><p>Exceptions divided by days.</p></div>
<div><b>Actual P/L</b><p>As in the books, including fees and intraday trading.</p></div>
<div><b>Hypothetical P/L</b><p>Yesterday’s positions, frozen, with today’s prices.</p></div>
<div><b>Type I error</b><p>Rejecting a correct model.</p></div>
<div><b>Type II error</b><p>Not rejecting a wrong model.</p></div>
<div><b>Conditional coverage</b><p>Right number of exceptions, and independent of each other.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>When the Basel Committee allowed banks to use their own models in 1996, it needed a check that could not be talked away: the traffic light. Paul Kupiec of the Federal Reserve had published his test in 1995, and Peter Christoffersen added independence in 1998. In 2012 JPMorgan’s Chief Investment Office exceeded its VaR more than a hundred times; instead of closing positions a new model was introduced that halved the VaR. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: exceptions are coin tosses</h3>
<p>With a correct model each day is a toss with probability p of an exception. Their number therefore follows the binomial distribution, and we know how much deviation chance permits.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Positions remain constant during the day.</b> In reality trading goes on. Hypothetical P/L solves the problem.</p>
<p><b>2. Independent tosses.</b> Tests of the number alone overlook clusters.</p>
<p><b>3. Enough data.</b> With 250 days and 99% there are 2.5 exceptions on average: hardly enough to judge.</p>
</div>
<p>CFA view: <a href="#/cfa2pm/backtest">Backtesting</a> of investment strategies and <a href="#/cfa2pm/var">VaR</a>.</p>`],
      ['bk-ex', '1. Exceptions', 'Counting the breaches', T`
<viz vizEx>
<table class="t"><thead><tr><th>Non-rejection region at 5% (Kupiec), number of exceptions N</th><th>T = 250</th><th>T = 500</th><th>T = 1000</th></tr></thead><tbody>
<tr><td>VaR 99%</td><td>N &lt; 7</td><td>1 &lt; N &lt; 11</td><td>4 &lt; N &lt; 17</td></tr>
<tr><td>VaR 95%</td><td>6 &lt; N &lt; 20</td><td>16 &lt; N &lt; 36</td><td>37 &lt; N &lt; 65</td></tr>
</tbody></table>
<p>With 99% and 250 days not even zero exceptions leads to rejection: a VaR that is much too high cannot be detected in one year.</p>`],
      ['bk-err', '2. Type I and II errors', 'Two ways to be wrong', T`
<viz vizErr>
<table class="t"><thead><tr><th></th><th>Model correct</th><th>Model wrong</th></tr></thead><tbody>
<tr><td>Not rejected</td><td>right</td><td>Type II error</td></tr>
<tr><td>Rejected</td><td>Type I error</td><td>right (power)</td></tr>
</tbody></table>`],
      ['bk-cc', '3. Conditional coverage', 'Do they come in groups?', T`
<viz vizCc>`],
      ['bk-bas', '4. Basel rules', 'Traffic light', T`
<viz vizBas>
<viz vizCase>
<p>Basel demands few Type II errors but, with one year and 99%, has only weak power; the price are penalties for good banks with bad luck. Final FRTB rules: <a href="#/frm2mr/frtbfinal">FRTB: the final rules</a>.</p>`],
      ['bk-prac', 'In practice', 'The day after an exception', T`
<ol class="steps">
<li><b>8:00 Detect</b><span class="who">risk control</span><p>Loss 14.2 million, VaR 11.0.</p></li>
<li><b>Check the numbers</b><span class="who">product control</span><p>Actual and hypothetical P/L: 14.2 and 13.1. Both exceed it.</p></li>
<li><b>Break down</b><span class="who">risk control</span><p>9 million from Italian government bonds.</p></li>
<li><b>Name the cause</b><span class="who">quant</span><p>Spread rose by 40 bp, eight standard deviations of the calm year.</p></li>
<li><b>Assign to a category</b><span class="who">risk manager</span><p>Market movement, but volatility estimate too sluggish as well.</p></li>
<li><b>Report</b><span class="who">risk manager</span><p>To management and supervisors within the time limit.</p></li>
<li><b>Count</b><span class="who">validation</span><p>Fourth in 250 days: still green, next one costs capital.</p></li>
<li><b>Correct</b><span class="who">model owner</span><p>Shorter half-life for spread volatility.</p></li>
</ol>`],
    ],
    viz: { vizEx, vizErr, vizCc, vizBas, vizCase },
    qa: [
      ['What is backtesting, and why is it important?', 'Backtesting compares predicted VaRs systematically with actual profits and losses. It shows whether the model is correctly calibrated, that is whether exceptions occur as frequently as the confidence level promises. Too many mean underestimated risk and too little capital, too few inefficient use of capital. Supervisors make the approval of internal models conditional on it.', ['forecast versus result', 'too many / too few', 'condition of approval']],
      ['What difficulties arise in backtesting?', 'VaR assumes frozen positions, whereas actual results contain intraday trading, fees and interest income. One therefore uses hypothetical results as well. Furthermore exceptions are rare at high confidence levels, so tests have little power, and exceptions may be due to bad luck, wrong models or unusual markets, which the count alone does not show.', ['intraday trading', 'hypothetical P/L', 'low power']],
      ['How is a model verified with failure rates?', 'The number of exceptions follows a binomial distribution with probability p = 1 − confidence level. For many days one uses z = (x − pT)/√(p(1 − p)T) and rejects for |z| > 1.96, or the likelihood ratio test of Kupiec with one degree of freedom and critical value 3.84.', ['binomial', 'z statistic', 'LR > 3.84']],
      ['Explain Type I and Type II errors and how they can be balanced.', 'Type I: a correct model is rejected due to bad luck. Type II: a wrong model is accepted. A stricter limit increases the first and reduces the second. Both can only be reduced together by more observations or by a lower confidence level for the test, because more exceptions contain more information.', ['reject correct', 'accept wrong', 'more data, lower level']],
      ['Why is conditional coverage needed?', 'The unconditional test only counts. If exceptions cluster, the model does not react to changing volatility, which is dangerous since losses accumulate. Christoffersen’s test compares the probability of an exception after an exception with that after a normal day. The sum of both statistics has two degrees of freedom and critical value 5.99.', ['clusters', 'π₀₁ versus π₁₁', 'LR_cc > 5.99']],
    ],
    probs: [
      ['z test (3 points)', '99% VaR, 500 days, 10 exceptions. z? Rejected at 5%? And with 95% VaR and 34 exceptions?', [
        ['99%', T`$$\frac{10 - 5}{\sqrt{4.95}} = 2.25 \gt 1.96:\ \text{rejected}$$`],
        ['95%', T`$$\frac{34 - 25}{\sqrt{23.75}} = 1.85:\ \text{not rejected}$$`]]],
      ['Kupiec (4 points)', '99% VaR, 250 days, 7 exceptions. LR?', [
        ['Failure rate', T`$$7/250 = 2.8\%$$`],
        ['First part', T`$$-2\left[243\ln 0.99 + 7\ln 0.01\right] = 69.36$$`],
        ['Second part', T`$$2\left[243\ln 0.972 + 7\ln 0.028\right] = -63.86$$`],
        ['Sum', T`$$5.50 \gt 3.84:\ \text{rejected}$$`]]],
      ['Type I error (3 points)', 'Correct 99% model, 250 days. Probabilities: P(0) = 8.1%, P(1) = 20.5%, P(2) = 25.7%, P(3) = 21.5%, P(4) = 13.4%. Probability of leaving the green zone?', [
        ['Green', T`$$89.2\%$$`],
        ['Yellow or red', T`$$10.8\%$$`]]],
      ['Conditional coverage (3 points)', 'LR_uc = 1.96, LR_ind = 11.3. Decision for each test at 5%?', [
        ['Number', T`$$1.96 \lt 3.84:\ \text{in order}$$`],
        ['Independence', T`$$11.3 \gt 3.84:\ \text{clusters}$$`],
        ['Together', T`$$13.26 \gt 5.99:\ \text{rejected}$$`]]],
      ['Basel (2 points)', 'VaR component 60 million, 8 exceptions. Multiplier and capital under Basel II.5? Difference from 4 exceptions?', [
        ['Capital', T`$$3.75\cdot 60 = 225\ \text{million}$$`],
        ['Difference', T`$$45\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Rhein Bank calculates a 99% one-day VaR. In the last 250 trading days there were 8 exceptions; 5 of them occurred within nine days in October. The trading desk argues that three exceptions resulted from intraday trading. Hypothetical P/L shows 6 exceptions. The VaR component of capital is 40 million; multipliers under Basel II.5 apply.</p>',
    mcq: [
      ['Case: with 8 exceptions the bank is in the:', ['yellow zone with a multiplier of 3.75', 'green zone with 3.0', 'red zone with 4.0', 'yellow zone with 3.40'], 0, 'Yellow covers 5 to 9. The multiplier 3.40 applies to 5 exceptions.'],
      ['Case: the z statistic for 8 exceptions is about:', ['3.5', '1.5', '2.2', '5.5'], 0, '(8 − 2.5) / √(250 · 0.01 · 0.99) = 5.5 / 1.573 = 3.50. The model must be rejected.'],
      ['Case: the concentration of exceptions in October suggests that:', ['VaR reacts too slowly to changing volatility', 'the model covers the right number', 'the desk is trading too little', 'the test has high power'], 0, 'A test of independence would detect it; the simple count does not.'],
      ['Case: hypothetical P/L is useful here because it:', ['removes the effect of intraday trading', 'contains fees', 'is always smaller', 'replaces VaR'], 0, 'It assumes frozen positions, just like VaR. Even so there are 6 exceptions, thus the desk’s argument is not sufficient.'],
      ['95% VaR over 200 days: expected number of exceptions:', ['10', '5', '2', '20'], 0, '0.05 · 200.'],
      ['A VaR model has not a single exception in two years at 95%. This means:', ['the VaR is probably much too high', 'the model is perfect', 'the test is not possible', 'the risk is zero'], 0, 'About 25 were to be expected. Too few exceptions mean capital is wasted.'],
      ['A Type II error in backtesting means:', ['a wrong model is not recognised', 'a correct model is rejected', 'exceptions are counted twice', 'VaR is too high'], 0, 'For supervisors this is the more dangerous one. The second statement describes Type I.'],
      ['Which change increases the power of a backtest?', ['testing at 95% instead of 99%', 'shortening the period', 'using fewer exceptions', 'raising the confidence level to 99.9%'], 0, 'More expected exceptions make it easier to distinguish right from wrong models.'],
      ['Christoffersen’s test of conditional coverage examines:', ['number and independence of exceptions', 'only the number', 'the size of losses', 'the distribution of profits'], 0, 'It adds the statistic for independence to that of Kupiec. The size of losses is not considered.'],
      ['LR_uc = 2.9 with a critical value of 3.84. The model is:', ['not rejected', 'rejected', 'proven', 'conditionally rejected'], 0, 'Not rejecting is not the same as proving: with little data many wrong models survive.'],
      ['For which cause does the Basel framework most clearly expect an increase of the multiplier?', ['positions missing in the risk system', 'unusual market movements', 'bad luck', 'intraday trading'], 0, 'Basic integrity of the model is lacking. For market movements the supervisor may refrain from an increase.'],
      ['Capital penalties based on exceptions create an incentive to:', ['report VaR somewhat too high', 'report VaR too low', 'shorten the horizon', 'hold more positions'], 0, 'The cost of a higher VaR is compared with the danger of a higher multiplier. Many banks therefore reported far fewer exceptions than expected.'],
    ],
    sum: {
      formulas: [['z', T`$\tfrac{x-pT}{\sqrt{p(1-p)T}}$`, 'limit 1.96'], ['Kupiec', T`$LR_{uc}\sim\chi^2(1)$`, 'limit 3.84'], ['conditional', T`$LR_{cc}=LR_{uc}+LR_{ind}\sim\chi^2(2)$`, 'limit 5.99'], ['Basel II.5', '0–4: 3; 5–9: 3.4 to 3.85; 10+: 4', '99%, 250 days']],
      mistakes: [['No exceptions = excellent.', 'VaR too high.'], ['Not rejected = correct.', 'Perhaps only little data.'], ['p = 0.99 in the formula.', 'p = probability of an exception.'], ['Counting only.', 'Also check for clusters.']],
      terms: [['power', '1 − probability of a Type II error'], ['calibration', 'agreement of forecast and frequency'], ['clean P/L', 'without fees and new trades'], ['coverage', 'actual proportion of days without exception'], ['multiplier', 'factor on VaR for capital']],
      goals: [['Meaning, difficulties', '<a href="#bk-theory">Theory</a>, T1, T2'], ['Verifying with exceptions', '<a href="#bk-ex">Part 1</a>, T3, P1, P2'], ['Errors', '<a href="#bk-err">Part 2</a>, T4, P3'], ['Conditional coverage', '<a href="#bk-cc">Part 3</a>, T5, P4'], ['Basel rules', '<a href="#bk-bas">Part 4</a>, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/evt">Extreme Value Theory</a>. Next: <a href="#/frm2mr/mapping">VaR Mapping</a>.',
    },
    defs: { x: ['Number of exceptions', ''], p: ['Probability of an exception with a correct model', '1 − confidence level.'], T: ['Number of days', ''], N: ['Number of exceptions', ''], uc: ['Test of the number (unconditional coverage)', 'One degree of freedom.'], ind: ['Test of independence', 'One degree of freedom.'], cc: ['Test of conditional coverage', 'Two degrees of freedom.'], z: ['Standardised deviation', ''] },
    symbols: [['x', 'x'], ['p', 'p'], ['T', 'T'], ['N', 'N'], [T`LR_{uc}`, 'uc'], [T`LR_{ind}`, 'ind'], [T`LR_{cc}`, 'cc'], ['z', 'z']],
    terms: [['likelihood ratio', 'Comparison of how probable the data are under two hypotheses.'], ['binomial distribution', 'Number of successes in independent trials.'], ['half-life', 'Time until a weight has halved.']],
  });
})();
