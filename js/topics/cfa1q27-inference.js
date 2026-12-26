/* CFA Level I 2027 · Quantitative Methods · Module 7: Estimation and Hypothesis Testing
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, caseLab, button, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED, linspace, rng, normal, normCdf, normInv, tInv, mean, sdev } = KT.tools;

  function vizCI(root) {
    const f = frame(root, 'Forty analysts, forty samples', 'The true average monthly return is 1%, its standard deviation 4%. Each analyst sees a different sample, and gives an interval for the average. Who misses the truth?');
    const n = slider(f.ctr, { label: 'Months in a sample', min: 6, max: 120, step: 6, value: 36, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level', min: 0.8, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    let seed = 7;
    button(f, 'New samples', () => { seed += 1; upd(); });
    function upd() {
      const r = rng(seed), I = [], N = n.value, t = tInv(1 - (1 - c.value) / 2, N - 1);
      for (let i = 0; i < 40; i++) { const x = []; for (let j = 0; j < N; j++) x.push(1 + 4 * normal(r)); const m = mean(x), s = sdev(x), h = t * s / Math.sqrt(N); I.push([m - h, m + h, m, s]); }
      const bad = I.filter(z => z[0] > 1 || z[1] < 1).length, a = I[0], W = Math.min(9, 2.6 * 4 / Math.sqrt(N) + 1.2);
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [1 - W, 1 + W], label: 'Average monthly return, %', format: n0 }, y: { domain: [-1, 40], label: 'Analyst', format: () => '' }, legend: [{ label: 'contains the truth', color: C1 }, { label: 'misses it', color: C2 }], series: [{ type: 'vline', value: 1, color: C4 }, ...I.map((z, i) => ({ type: 'segment', from: [Math.max(1 - W, z[0]), 39 - i], to: [Math.min(1 + W, z[1]), 39 - i], color: z[0] > 1 || z[1] < 1 ? C2 : C1, width: 3 }))] });
      f.out.innerHTML = `<span>Missed the truth: <b>${bad}</b> out of 40</span><span>Expected in the long run: <b>${n1(40 * (1 - c.value))}</b></span><span>Average width: <b>${n2(mean(I.map(z => z[1] - z[0])))}</b> percentage points</span>`;
      explain(f.calc, [
        ['The first analyst (top row) has calculated this from the sample:', T`\bar x = ${F(a[2])}\%,\quad s = ${F(a[3])}\%`],
        ['Standard error:', T`SE = \frac{${F(a[3])}}{\sqrt{${N}}} = ${F(a[3] / Math.sqrt(N), 3)}`],
        [`Critical value with ${N - 1} degrees of freedom, and the interval:`, T`${F(a[2])}\pm ${F(t, 3)}\cdot ${F(a[3] / Math.sqrt(N), 3)}\ \Rightarrow\ [${F(a[0])};\ ${F(a[1])}]`],
        ['The confidence level describes the method, not a single interval: a finished interval either contains the truth or it does not.', null],
      ]);
    }
    upd();
  }

  function vizSkill(root) {
    const f = frame(root, 'How many years does it take to prove skill?', 'The manager is really better than the benchmark. How long must we wait until a 5% one-sided test reveals it with good chance?');
    const a = slider(f.ctr, { label: 'True advantage a year', min: 0.005, max: 0.08, step: 0.005, value: 0.02, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Yearly tracking error', min: 0.02, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const w = slider(f.ctr, { label: 'Required power', min: 0.5, max: 0.95, step: 0.05, value: 0.8, format: p0 }, upd);
    function upd() {
      const z = normInv(0.95), zb = normInv(w.value), IR = a.value / s.value, N = ((z + zb) / IR) ** 2, pw = y => normCdf(IR * Math.sqrt(y) - z), M = Math.min(200, Math.max(20, Math.ceil(N * 1.4 / 10) * 10));
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, M], label: 'Years of data', format: n0 }, y: { domain: [0, 1], label: 'Chance of proving the skill (power)', format: p0 }, series: [{ type: 'hline', value: w.value, color: C4 }, { type: 'line', data: linspace(0, M, 120).map(y => [y, pw(y)]), color: C1, width: 3 }, ...(N <= M ? [{ type: 'points', data: [[N, w.value]], color: C2, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Data needed: <b>${n1(N)} years</b></span><span>After 5 years the power is only <b>${p0(pw(5))}</b></span>`;
      explain(f.calc, [
        ['Advantage per one unit of risk:', T`\frac{${P(a.value, 1)}}{${P(s.value, 1)}} = ${F(IR, 3)}`],
        ['Two distances must fit in: that of the threshold and that of the required power:', T`${F(z, 3)} + ${F(zb, 3).replace('-', '(-') + (zb < 0 ? ')' : '')} = ${F(z + zb, 3)}`],
        ['Sample size:', T`n = \left(\frac{${F(z + zb, 3)}}{${F(IR, 3)}}\right)^2 = ${F(N, 1)}\ \text{years}`],
        ['This is why failing to reject does not prove that the manager is unskilled: the test is often simply too weak.', null],
      ]);
    }
    upd();
  }

  function vizMany(root) {
    const f = frame(root, 'Test a hundred useless strategies', 'None of the strategies is worth anything. Each dot is the p-value of one. Those below the line look “significant”.');
    const m = slider(f.ctr, { label: 'Number of strategies tested', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Significance level', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    let seed = 3;
    button(f, 'New strategies', () => { seed += 1; upd(); });
    function upd() {
      const r = rng(seed), p = Array.from({ length: m.value }, () => r()), hit = p.filter(x => x < a.value).length, bon = p.filter(x => x < a.value / m.value).length, any = 1 - (1 - a.value) ** m.value;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 101], label: 'Strategy', format: n0 }, y: { domain: [0, 1], label: 'p-value', format: n1 }, legend: [{ label: 'not significant', color: C1 }, { label: '“discovery”', color: C2 }], series: [{ type: 'hline', value: a.value, color: C4 }, { type: 'points', data: p.map((x, i) => [i + 1, x]).filter(z => z[1] >= a.value), color: C1, r: 4 }, { type: 'points', data: p.map((x, i) => [i + 1, x]).filter(z => z[1] < a.value), color: C2, r: 6 }] });
      f.out.innerHTML = `<span>“Discoveries” now: <b>${hit}</b></span><span>With the stricter threshold: <b>${bon}</b></span><span>Chance of at least one: <b>${p0(any)}</b></span>`;
      explain(f.calc, [
        ['Expected number of false discoveries:', T`${m.value}\cdot ${F(a.value, 2)} = ${F(m.value * a.value, 2)}`],
        ['Chance that at least one looks good:', T`1 - (1 - ${F(a.value, 2)})^{${m.value}} = ${P(any, 1)}`],
        ['Bonferroni correction: the threshold is divided by the number of tests:', T`\frac{${F(a.value, 2)}}{${m.value}} = ${P(a.value / m.value, 3)}\ \Rightarrow\ 1 - (1 - ${F(a.value / m.value, 5)})^{${m.value}} = ${P(1 - (1 - a.value / m.value) ** m.value, 1)}`],
      ]);
    }
    upd();
  }

  const TS = ['One-sample t', 'Two-sample t', 'Paired t', 'Chi-square', 'F-test', 'Rank correlation'];
  function vizWhich(root) {
    caseLab(root, 'Which test would you choose?', 'Read what is being compared, and whether the data belong together. Then choose.', [
      ['36 monthly returns of a fund. Is the average return different from zero?', 0, 'One average.', 'One sample, one average, the variance is only estimated: t with n − 1 = 35 degrees of freedom.', TS],
      ['Returns of two funds in the same 60 months. Is there a difference between their averages?', 2, 'Belonging pairs.', 'The two returns of a month are affected by the same market, so they are not independent. We take the monthly differences, and test their average.', TS],
      ['Average return of 40 funds from Europe and 40 others from Asia. Do they differ?', 1, 'Two independent samples.', 'Different funds, no pairs. If variances may be assumed equal, they are pooled, degrees of freedom n₁ + n₂ − 2 = 78.', TS],
      ['A fund promises a standard deviation of at most 4%. In 25 months it was 5%. Has it broken its promise?', 3, 'One variance.', 'We compare one variance with a given value: (n − 1)s²/σ₀², with 24 degrees of freedom.', TS],
      ['Was the market more turbulent this year than last year?', 4, 'Two variances.', 'The ratio of two sample variances follows an F-distribution, if the samples are independent and normal.', TS],
      ['The funds are ordered by their fees and by their returns. Is there a relationship between the two orders?', 5, 'Ranks.', 'Only the order counts, so extreme values cannot distort it: this is the Spearman rank correlation.', TS],
      ['A table shows how many value and growth funds beat the index. Does the style matter?', 3, 'Contingency table.', 'We compare observed and expected numbers. Degrees of freedom: (rows − 1)(columns − 1) = 1.', TS],
      ['The same 50 clients filled in a questionnaire before and after a training course. Did their average score improve?', 2, 'Before and after.', 'The same people twice: the pairs belong together, so the differences are examined.', TS],
    ], TS);
  }

  KT.chapter({
    id: 'cfa1q27/inference',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 7',
    title: 'Estimation and Hypothesis Testing',
    lead: 'A fund has beaten the market by 2% a year for five years. Is the manager skilful, or lucky? This is one of the most important questions of finance, and also one of the hardest: with ordinary risk even fifty years are hardly enough to answer it. In this module we learn how to draw a conclusion from a sample, and what the price of our certainty is.',
    tex: T`t = \frac{\htmlClass{c-beta}{\bar x - \mu_0}}{\htmlClass{c-prem}{s/\sqrt n}}`,
    legend: [['c-beta', 'the deviation we see'], ['c-prem', 'the deviation chance alone would cause']],
    story: [
      ['ei-est', '<g stroke="currentColor" stroke-width="4"><path d="M20 14 H78"/><path d="M36 26 H98"/><path d="M28 38 H84"/></g><path d="M72 50 H112" stroke="var(--hero-accent)" stroke-width="4"/><path d="M62 6 V58" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>', 'Interval', 'Honest uncertainty'],
      ['ei-test', '<path d="M6 52 C34 52 40 12 60 12 C80 12 86 52 114 52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M88 42 C94 48 102 52 114 52 H88 Z" fill="var(--hero-accent)" stroke="var(--hero-accent)" stroke-width="3"/>', 'Test', 'Could it be chance?'],
      ['ei-err', '<circle cx="32" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 24 L40 40 M40 24 L24 40" stroke="currentColor" stroke-width="3"/><circle cx="88" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><path d="M88 20 V36 M88 41 V44" stroke="var(--hero-accent)" stroke-width="4"/>', 'Two errors', 'False alarm, missed skill'],
      ['ei-which', '<path d="M60 8 V22 M60 22 L24 38 M60 22 V38 M60 22 L96 38" stroke="currentColor" stroke-width="3" fill="none"/><rect x="12" y="38" width="24" height="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="48" y="38" width="24" height="16" fill="var(--hero-accent)"/><rect x="84" y="38" width="24" height="16" fill="none" stroke="currentColor" stroke-width="3"/>', 'Which test?', 'Match it to the question'],
    ],
    secs: [
      ['ei-theory', 'Theory', 'Theory: conclusions from a part to the whole', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Parameter</b><p>The unknown number of the population, e.g. the true average return.</p></div>
<div><b>Statistic</b><p>Its estimate, calculated from the sample.</p></div>
<div><b>Sampling distribution</b><p>How the estimate would vary if we took new samples again and again.</p></div>
<div><b>Standard error</b><p>The standard deviation of the estimate.</p></div>
<div><b>Null hypothesis</b><p>The statement we try to refute. It always contains the equality.</p></div>
<div><b>p-value</b><p>If the null is true, the chance of a result at least as extreme as ours.</p></div>
<div><b>Significance level</b><p>The false alarm rate we accept.</p></div>
<div><b>Power</b><p>The chance of noticing an effect that really exists.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1920s, at an English research station, a lady claimed that she could taste whether milk or tea had been poured into the cup first. <b>Ronald Fisher</b> had eight cups prepared, four of each kind, in random order. By pure guessing one has a chance of 1 in 70 of getting all of them right. This was the birth of the modern test: assume that there is <i>no</i> ability, and calculate how surprising the result would be. We ask the fund manager the same question. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: signal divided by noise</h3>
<p>Almost every test statistic has the same structure: the numerator shows how much we deviate from the assumption, the denominator how much deviation chance alone would cause. If the ratio is large, chance is a poor explanation.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Observations are independent.</b> Returns calculated from overlapping periods are not, so the standard error will be too small, and too many things will seem significant.</p>
<p><b>2. Normality in a small sample.</b> In a large one the central limit theorem helps the t-test. The chi-square and F-tests on variances stay sensitive to it.</p>
<p><b>3. The hypothesis was fixed before looking at the data.</b> Otherwise the p-value loses its meaning.</p>
<p><b>4. The sample is random.</b> If only surviving funds are in it, the most careful test also gives a wrong answer.</p>
</div>`],
      ['ei-sam', 'Sampling', 'Sampling and the central limit theorem', T`
<table class="t"><tr><th>Method</th><th>How?</th><th>Typical use</th></tr>
<tr><td>Simple random</td><td>everybody with the same chance</td><td>basic case</td></tr>
<tr><td>Stratified</td><td>groups, and a proportional part from each</td><td>tracking a bond index by maturity and rating</td></tr>
<tr><td>Cluster</td><td>whole groups are selected</td><td>cheap, less precise</td></tr>
<tr><td>Convenience, judgmental</td><td>not random</td><td>pilot study; the error cannot be measured</td></tr></table>
<div class="fgrid">
<div class="fcard"><span class="flabel">Central limit theorem</span>$$\bar X\approx N\!\Big(\mu,\ \frac{\sigma^2}{n}\Big)$$</div>
<div class="fcard"><span class="flabel">Standard error</span>$$SE = \frac{s}{\sqrt n}$$</div>
</div>
<p>If the variance is finite and the sample is large (a rule of thumb: $n\ge 30$), the sample mean is approximately normal, <b>whatever the shape of the population</b>.</p>
<details class="derive"><summary>Why the square root of n?</summary><p>The variance of a sum of independent items is $n\sigma^2$. The mean is the sum divided by $n$, so its variance is divided by $n^2$: $n\sigma^2/n^2 = \sigma^2/n$. For twice the precision we need four times as much data.</p></details>`],
      ['ei-est', 'Interval', 'Confidence interval', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Interval for the mean</span>$$\bar x\pm t_{\alpha/2,\,n-1}\,\frac{s}{\sqrt n}$$</div></div>
<viz ci>
<p>The t-distribution is wider than the normal, because the standard deviation is also only estimated. With 10 observations the 95% multiplier is 2.26, with 30 it is 2.05, with very many 1.96.</p>
<div class="box warn"><p>It is <b>wrong</b> to say “the truth is in this interval with a probability of 95%”. It is <b>right</b> to say “95% of the intervals made in this way contain the truth”.</p></div>
<div class="box key"><p>Test and interval are two sides of the same thing: a two-sided 5% test rejects exactly those values which are outside the 95% interval.</p></div>`],
      ['ei-test', 'Test', 'The course of a test, step by step', T`
<ol class="steps">
<li><b>Hypotheses</b><p>$H_0$: the average is zero. $H_a$: it is not zero. What we would like to prove goes into the alternative.</p></li>
<li><b>Test statistic and its distribution</b><p>Signal divided by noise.</p></li>
<li><b>Significance level</b><p>Fixed in advance, usually 5%.</p></li>
<li><b>Decision rule</b><p>Critical value or p-value.</p></li>
<li><b>Calculation and statistical decision</b><p>“We reject” or “we do not reject”. The word “accept” is avoided.</p></li>
<li><b>Economic decision</b><p>Does it remain profitable after costs, taxes and risk?</p></li>
</ol>
<table class="t"><tr><th></th><th>$H_0$ is true</th><th>$H_0$ is false</th></tr>
<tr><td><b>We reject</b></td><td>Type I error, $\alpha$: false alarm</td><td>right decision, power $= 1 - \beta$</td></tr>
<tr><td><b>We do not reject</b></td><td>right decision</td><td>Type II error, $\beta$: missed effect</td></tr></table>
<p>With a given sample a smaller $\alpha$ means a larger $\beta$. Only more data (or less noise) improves both.</p>
<viz skill>`],
      ['ei-err', 'Many tests', 'Many tests, many false discoveries', T`
<p>A researcher tries twenty strategies, and publishes the only one that is “significant at 5%”. Each step of the calculation is right, and yet the result is worthless.</p>
<viz many>
<table class="t"><tr><th>Protection</th><th>What does it mean?</th></tr>
<tr><td>Disclosure</td><td>How many versions did we try? It belongs to the result.</td></tr>
<tr><td>Stricter threshold</td><td>The level divided by the number of tests.</td></tr>
<tr><td>New data</td><td>The strategy has to prove itself on a period not used before.</td></tr>
<tr><td>Economic story</td><td>There must be a reason that would hold even without the data.</td></tr></table>`],
      ['ei-which', 'Which test?', 'Which test should be used?', T`
<table class="t"><tr><th>Question</th><th>Statistic</th><th>Degrees of freedom</th></tr>
<tr><td>One mean</td><td>$t = \dfrac{\bar x - \mu_0}{s/\sqrt n}$</td><td>$n - 1$</td></tr>
<tr><td>Two independent means</td><td>$t = \dfrac{\bar x_1 - \bar x_2}{\sqrt{s_p^2(1/n_1 + 1/n_2)}}$</td><td>$n_1 + n_2 - 2$</td></tr>
<tr><td>Paired differences</td><td>$t = \dfrac{\bar d}{s_d/\sqrt n}$</td><td>$n - 1$</td></tr>
<tr><td>One variance</td><td>$\chi^2 = \dfrac{(n - 1)s^2}{\sigma_0^2}$</td><td>$n - 1$</td></tr>
<tr><td>Two variances</td><td>$F = s_1^2/s_2^2$</td><td>$n_1 - 1;\ n_2 - 1$</td></tr>
<tr><td>Correlation</td><td>$t = \dfrac{r\sqrt{n - 2}}{\sqrt{1 - r^2}}$</td><td>$n - 2$</td></tr>
<tr><td>Rank correlation</td><td>$r_S = 1 - \dfrac{6\sum d^2}{n(n^2 - 1)}$</td><td>large sample: t, $n - 2$</td></tr>
<tr><td>Independence in a table</td><td>$\chi^2 = \sum\dfrac{(O - E)^2}{E}$</td><td>(rows − 1)(columns − 1)</td></tr></table>
<p>$s_p^2$ is the pooled variance of the two samples. $d$ is the difference of a pair or of two ranks. $O$ is the observed, $E$ the expected number: row total times column total divided by $n$.</p>
<viz which>
<div class="compare">
<div><b>Parametric test</b><p>Is about a parameter, with assumptions on the distribution. More powerful if they are true.</p></div>
<div><b>Nonparametric test</b><p>For ranks, for violated assumptions, for outliers, or if the question is not about a parameter. The price is lower power.</p></div>
</div>`],
      ['ei-prac', 'In practice', 'How is it done in practice? Should the fund manager be replaced?', T`
<ol class="steps">
<li><b>Question</b><span class="who">trustees</span><p>“For three years they have been 1% behind the index on average. Shall we dismiss them?”</p></li>
<li><b>Hypothesis</b><span class="who">adviser</span><p>$H_0$: their true advantage is zero. Test on monthly differences from the benchmark, so this is a paired test.</p></li>
<li><b>Result</b><p>Average −0.083% a month, standard deviation 1.4%, 36 months: SE = 0.233%, t = −0.36. It could easily be chance.</p></li>
<li><b>Power</b><p>The adviser also shows this: a manager who is truly 1% weaker would be exposed by such a test only with a chance of about 10%. So the data do not acquit them either.</p></li>
<li><b>Other evidence</b><p>Did the people, the process or the fee change? Such facts say more than three years of returns.</p></li>
<li><b>Decision</b><p>They stay, but on a watch list, with written conditions. Replacement would cost 0.5%.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { ci: vizCI, skill: vizSkill, many: vizMany, which: vizWhich },
    qa: [
      ['One of twenty strategies is significant at 5%. What should we think of it?', 'Even if all of them are worthless, the chance that at least one looks significant is 1 − 0.95²⁰ = 64%. So the result is hardly evidence. The number of trials should be disclosed, a stricter threshold used, such as 0.05/20 = 0.25%, and the strategy tested on new data. There should also be an economic explanation that stands on its own.', ['64% by chance', 'disclosure', 'stricter threshold', 'new data, explanation']],
      ['What does a p-value of 3% mean, and what does it not mean?', 'If the null hypothesis is true, a result at least as extreme as ours would occur in 3% of samples. It does not mean that the null is true with a probability of 3%, nor that the effect is large. At a 5% level we reject the null, at 1% we do not.', ['conditional on the null', 'not the probability of the null', 'not the size of the effect']],
      ['Why is a paired test used for two funds observed in the same months?', 'The returns of the same month are both moved by the market, so the two samples are not independent. In the differences the common movement drops out, the standard deviation will be lower, and the test more powerful. A two-sample test would use a wrong standard error.', ['not independent', 'common movement drops out', 'smaller standard error']],
      ['What is the relationship between Type I error, Type II error and sample size?', 'With a given sample a lower significance level means a higher critical value, so real effects are missed more often: the Type II error grows and power falls. A larger sample reduces the standard error, so both errors can be reduced. The level is chosen by the cost of the two errors.', ['trade-off', 'power = 1 − β', 'larger sample helps both', 'cost of errors']],
      ['Can a statistically significant result be worthless?', 'Yes. With a very large sample the standard error is tiny, so even an advantage of 0.05% may be significant. Trading costs, taxes, risk and the limited capacity of the strategy may exceed this. Therefore the last step of a test is always the economic decision.', ['large sample, tiny effect', 'costs, taxes, risk', 'economic decision']],
    ],
    probs: [
      ['One mean', '36 monthly returns, mean 0.90%, standard deviation 3.0%. Is it different from zero at 5%? What is the 95% interval?', [
        ['Standard error', T`$$\frac{3.0}{\sqrt{36}} = 0.50\%$$`],
        ['Statistic', T`$$t = \frac{0.90}{0.50} = 1.80 \lt 2.03$$ We do not reject. The p-value is 8.0%.`],
        ['Interval', T`$$0.90\pm 2.03\cdot 0.50 = [-0.12\%;\ 1.92\%]$$ It contains zero: the same decision.`]]],
      ['Paired test', 'Monthly differences of two funds: 0.4, 0.1, 0.6, −0.2, 0.5, 0.3, 0.7, 0.0 (%). Do they differ? Critical value: 2.365.', [
        ['Mean and standard deviation', T`$$\bar d = \frac{2.4}{8} = 0.30,\qquad s_d = 0.312$$`],
        ['Statistic', T`$$\frac{0.30}{0.312/\sqrt 8} = \frac{0.30}{0.110} = 2.72$$`],
        ['Decision', '2.72 > 2.365: we reject. Eight months were enough, because the common movement dropped out.']]],
      ['Variances', 'a) Promised standard deviation at most 4%, observed 5% over 25 months, critical value 36.42. b) Two funds: 6% and 4%, 25 months each, critical value 2.27.', [
        ['One variance', T`$$\chi^2 = \frac{24\cdot 25}{16} = 37.5 \gt 36.42$$ Riskier than promised.`],
        ['Two variances', T`$$F = \frac{36}{16} = 2.25 \lt 2.27$$ Just not significant.`]]],
      ['Correlations', 'a) r = 0.4, n = 30, critical value 2.048. b) Fees 0.2, 0.5, 0.9, 1.2, 1.6; returns 8, 8.5, 6, 6.5, 5: rank correlation?', [
        ['Correlation', T`$$t = \frac{0.4\sqrt{28}}{\sqrt{1 - 0.16}} = 2.31 \gt 2.048$$ Significant.`],
        ['Ranks', 'Fees 1, 2, 3, 4, 5; returns 4, 5, 2, 3, 1. Differences: −3, −3, 1, 1, 4.'],
        ['Rank correlation', T`$$1 - \frac{6\cdot 36}{5\cdot 24} = 1 - 1.8 = -0.80$$ With five data this is still not significant (p is about 10%).`]]],
      ['Contingency table', '40 of 100 value funds and 30 of 50 growth funds beat the index. Is it independent of style? Critical value: 3.84.', [
        ['Expected', T`$$\frac{100\cdot 70}{150} = 46.67,\quad\frac{50\cdot 70}{150} = 23.33,\quad 53.33,\quad 26.67$$`],
        ['Statistic', T`$$\frac{6.67^2}{46.67} + \frac{6.67^2}{23.33} + \frac{6.67^2}{53.33} + \frac{6.67^2}{26.67} = 5.36$$`],
        ['Decision', '5.36 > 3.84: style and result are related.']]],
      ['Power', 'The true average is 1.0%, SE = 0.5%, one-sided 5% test of zero. What is the power? How many months are needed to detect an effect of 0.5% with 80% power, if the standard deviation is 3%?', [
        ['Threshold', T`$$1.645\cdot 0.5 = 0.82\%$$`],
        ['Power', T`$$P\!\left(Z \gt \frac{0.82 - 1.0}{0.5}\right) = P(Z \gt -0.355) = 63.9\%$$`],
        ['Sample size', T`$$\left(\frac{(1.645 + 0.842)\cdot 3}{0.5}\right)^2 = 223\ \text{months}$$ More than 18 years.`]]],
    ],
    mcq: [
      ['We reduce α from 5% to 1%, the sample is unchanged. β:', ['decreases', 'does not change', 'increases'], 2, 'Stricter threshold, more missed effects.'],
      ['p = 3%, α = 5%. Decision:', ['we reject H₀', 'we do not reject H₀', 'it cannot be decided'], 0, 'p < α.'],
      ['Comparing two variances:', ['t-test', 'F-test', 'chi-square test'], 1, 'Ratio of variances.'],
      ['The sample becomes four times larger. The standard error:', ['is halved', 'falls to a quarter', 'doubles'], 0, 's/√n.'],
      ['Power is:', ['α', 'β', '1 − β'], 2, 'Chance of detecting a real effect.'],
      ['The equality always belongs to the:', ['null hypothesis', 'alternative hypothesis', 'either'], 0, 'The test calculates under this assumption.'],
      ['Tracking a bond index with proportional samples by rating and maturity:', ['cluster sampling', 'stratified sampling', 'convenience sampling'], 1, 'Every group is represented.'],
      ['The 95% interval is [−0.2; 1.8]. H₀: mean = 0, two-sided 5%:', ['reject', 'do not reject', 'more data needed to decide'], 1, 'Zero is inside.'],
      ['The central limit theorem requires:', ['normal population', 'finite variance and a large sample', 'a known variance'], 1, 'The shape does not matter.'],
      ['10 useless strategies, 5% level. Chance of at least one false discovery:', ['5%', '40%', '50%'], 1, '1 − 0.95¹⁰.'],
      ['Degrees of freedom of a 3 × 4 contingency table:', ['6', '7', '12'], 0, '2 · 3.'],
      ['When is a nonparametric test better?', ['When the data are ranks', 'When everything is normal', 'When power is the most important'], 0, 'Its price is lower power.'],
    ],
    sum: {
      formulas: [['precision of a mean', T`$s/\sqrt n$`, 'independent data'], ['interval for a mean', T`$\bar x\pm t\cdot SE$`, 'n − 1 degrees of freedom'], ['is the mean different?', T`$\dfrac{\bar x - \mu_0}{s/\sqrt n}$`, ''], ['data in pairs', T`$\dfrac{\bar d}{s_d/\sqrt n}$`, 'differences'], ['one variance / two variances', T`$\dfrac{(n-1)s^2}{\sigma_0^2}$; $\dfrac{s_1^2}{s_2^2}$`, 'normal population'], ['counts in a table', T`$\sum\dfrac{(O - E)^2}{E}$`, 'E = row · column / n']],
      mistakes: [['Reading the p-value as the probability of the null.', 'It is calculated assuming the null.'], ['“We accept the null.”', 'We only fail to reject it.'], ['Two-sample test for the same months.', 'Paired test.'], ['Keeping silent about the number of trials.', 'It belongs to the result.']],
      terms: [['standard error', 'standard deviation of an estimate'], ['Type I error', 'rejecting a true null'], ['Type II error', 'not rejecting a false null'], ['power', 'chance of detecting a real effect'], ['data snooping', 'searching until something looks significant'], ['degrees of freedom', 'number of independent pieces of information']],
      goals: [['Sampling, central limit theorem, intervals', '<a href="#ei-sam">Part 1</a>, <a href="#ei-est">Part 2</a>, P1'], ['Hypothesis tests, errors, power', '<a href="#ei-test">Part 3</a>, <a href="#ei-err">Part 4</a>, T1–T2, T4–T5, P6'], ['Parametric and nonparametric tests', '<a href="#ei-which">Part 5</a>, T3, P2–P5']],
      note: '<b>Which year is your exam?</b> In <b>2027</b> this is one module. In 2026 the same material is in three: <a href="#/cfa1/estimation">Estimation and Inference</a>, <a href="#/cfa1/hypothesis">Hypothesis Testing</a> and <a href="#/cfa1/independence">tests of independence</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { xb: ['Sample mean', ''], mu0: ['Assumed value', 'What the null hypothesis states.'], s: ['Sample standard deviation', ''], n: ['Sample size', ''], SE: ['Standard error', 'Standard deviation of the estimate.'], al: ['Significance level', 'Chance of a false alarm.'], be: ['Type II error', 'Chance of missing a real effect.'], H0: ['Null hypothesis', ''], Ha: ['Alternative hypothesis', ''], sp: ['Pooled variance', ''], d: ['Average difference', ''], O: ['Observed number', ''], E: ['Expected number', 'If the two properties were independent.'], rs: ['Rank correlation', ''], t: ['Critical value of the t-distribution', ''], mu: ['True mean', ''], sig: ['True standard deviation', ''] },
    symbols: [[T`\bar x`, 'xb'], [T`\mu_0`, 'mu0'], [T`\sigma_0`, 'mu0'], ['s_p', 'sp'], [T`\bar d`, 'd'], ['r_S', 'rs'], ['H_0', 'H0'], ['H_a', 'Ha'], [/(?<![A-Za-z\\])SE/, 'SE'], [T`\alpha`, 'al'], [T`\beta`, 'be'], [T`\mu`, 'mu'], [T`\sigma`, 'sig'], ['O', 'O']],
    terms: [['tracking error', 'Standard deviation of the difference from the benchmark.'], ['critical value', 'The limit beyond which we reject the null hypothesis.'], ['overlapping periods', 'For example January to December and February to January: eleven months are common.'], ['trustees', 'The people responsible for the assets of a pension fund.'], ['pooled', 'Calculated jointly from two samples, weighted by their degrees of freedom.']],
  });
})();
