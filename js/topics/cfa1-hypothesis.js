/* CFA Level I · Quantitative Methods · Reading 8: Hypothesis Testing
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table, normPdf, normCdf, normInv, tPdf, tCdf, tInv, chiPdf, chiCdf, chiInv, fPdf, fCdf, fInv, band } = KT.tools;
  const zero = () => 0;

  function vizDec(root) {
    const f = frame(root, 'Rejection region and p-value', 'The curve shows how the test statistic behaves if the null hypothesis is true. The pink tails are the rejection region.');
    const k = slider(f.ctr, { label: 'Alternative', min: 0, max: 2, step: 1, value: 0, format: v => ['different (two-tailed)', 'greater (right tail)', 'less (left tail)'][v] }, upd);
    const a = slider(f.ctr, { label: 'Significance level α', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const z = slider(f.ctr, { label: 'Test statistic', min: -4, max: 4, step: 0.1, value: 1.8, format: n1 }, upd);
    function upd() {
      const K = k.value, A = a.value, Z = z.value, cr = K ? normInv(1 - A) : normInv(1 - A / 2), pv = K === 0 ? 2 * (1 - normCdf(Math.abs(Z))) : K === 1 ? 1 - normCdf(Z) : normCdf(Z), rej = K === 0 ? Math.abs(Z) > cr : K === 1 ? Z > cr : Z < -cr, s = [{ type: 'line', data: linspace(-4.2, 4.2, 200).map(x => [x, normPdf(x)]), color: C1, width: 3, name: 'If H₀ is true' }];
      if (K !== 2) s.push(band(linspace(cr, 4.2, 60), zero, normPdf, C2, 0.5), { type: 'vline', value: cr, color: C2 });
      if (K !== 1) s.push(band(linspace(-4.2, -cr, 60), zero, normPdf, C2, 0.5), { type: 'vline', value: -cr, color: C2 });
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [-4.2, 4.2], label: 'Test statistic', format: an, ticks: 9 }, y: { domain: [0, 0.44], label: 'Density', format: an }, legend: [{ label: 'Distribution if H₀ is true', color: C1 }, { label: 'Rejection region', color: C2 }, { label: 'Our result', color: C4 }], series: [...s, { type: 'segment', from: [Z, 0], to: [Z, 0.41], color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Critical value: <b>${K === 0 ? '±' : K === 2 ? '−' : ''}${n3(cr)}</b></span><span>p-value: <b>${p2(pv)}</b></span><span>Decision: <b>${rej ? 'reject H₀' : 'do not reject H₀'}</b></span>`;
      explain(f.calc, [
        [K === 0 ? 'In a two-tailed test the significance level is split between the two tails:' : 'In a one-tailed test the whole significance level lies in one tail:', K === 0 ? T`z_{${F(A / 2, 3)}} = \pm ${F(cr, 3)}` : T`z_{${F(A)}} = ${F(K === 1 ? cr : -cr, 3)}`],
        ['The p-value is the probability of a result at least as extreme as ours, if the null hypothesis is true:', K === 0 ? T`2\cdot\big(1 - N(${F(Math.abs(Z), 1)})\big) = ${P(pv)}` : K === 1 ? T`1 - N(${F(Z, 1)}) = ${P(pv)}` : T`N(${F(Z, 1)}) = ${P(pv)}`],
        ['The two rules always give the same decision. Is the p-value below the significance level?', T`${P(pv)} ${pv < A ? '<' : T`\ge`} ${P(A, 0)} \;\Rightarrow\; \text{${rej ? 'reject' : 'do not reject'}}`],
      ]);
    }
    upd();
  }

  function vizPow(root) {
    const f = frame(root, 'The two errors and the power of the test', 'H₀: the mean monthly return is 0. The standard deviation is 4%. Two-tailed test. What if the truth is different?');
    const m = slider(f.ctr, { label: 'True mean', min: 0.1, max: 2, step: 0.1, value: 1, format: v => n1(v) + '%' }, upd);
    const n = slider(f.ctr, { label: 'Sample size n', min: 16, max: 400, step: 4, value: 64, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Significance level α', min: 0.01, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    function upd() {
      const M = m.value, se = 4 / Math.sqrt(n.value), A = a.value, c = normInv(1 - A / 2) * se, beta = normCdf((c - M) / se) - normCdf((-c - M) / se), g0 = x => normPdf(x / se) / se, g1 = x => normPdf((x - M) / se) / se, lo = -3.6 * se, hi = Math.max(M, 0) + 3.6 * se, xs = linspace(lo, hi, 240), top = normPdf(0) / se * 1.12;
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [lo, hi], label: 'Sample mean (%)', format: an, ticks: 8 }, y: { domain: [0, top], label: 'Density', format: () => '' },
        legend: [{ label: 'If H₀ is true', color: C1 }, { label: 'What is really true', color: C3 }, { label: 'Type I error', color: C2 }, { label: 'Type II error', color: C4 }],
        series: [band(linspace(Math.max(lo, -c), c, 100), zero, g1, C4, 0.35), band(linspace(c, hi, 60), zero, g0, C2, 0.6), band(linspace(lo, -c, 60), zero, g0, C2, 0.6), { type: 'line', data: xs.map(x => [x, g0(x)]), color: C1, width: 2.5, name: 'H₀' }, { type: 'line', data: xs.map(x => [x, g1(x)]), color: C3, width: 2.5, name: 'Truth' }, { type: 'vline', value: c }, { type: 'vline', value: -c }] });
      f.out.innerHTML = `<span>Type I error (α): <b>${p0(A)}</b></span><span>Type II error (β): <b>${p1(beta)}</b></span><span>Power: <b>${p1(1 - beta)}</b></span>`;
      explain(f.calc, [
        ['The standard error of the mean:', T`\frac{4\%}{\sqrt{${n.value}}} = ${F(se, 3)}\%`],
        ['We reject the null hypothesis if the sample mean is outside this range:', T`\pm ${F(normInv(1 - A / 2), 3)}\cdot ${F(se, 3)}\% = \pm ${F(c, 3)}\%`],
        ['The Type II error is the probability that the sample mean stays inside, although the truth is different:', T`N\Big(\tfrac{${F(c, 3)} - ${F(M, 1)}}{${F(se, 3)}}\Big) - N\Big(\tfrac{-${F(c, 3)} - ${F(M, 1)}}{${F(se, 3)}}\Big) = ${P(beta, 1)}`],
        ['The power is the rest:', T`1 - ${P(beta, 1)} = ${P(1 - beta, 1)}`],
        ['A stricter α moves the borders outwards, so the Type II error grows. Only a larger sample makes the curves narrower and reduces both problems.', null],
      ]);
    }
    upd();
  }

  function vizT(root) {
    const f = frame(root, 'Is the average return really different from zero?', 'A t-test for one mean, two-tailed, at the 5% level.');
    const m = slider(f.ctr, { label: 'Sample mean', min: -2, max: 2, step: 0.1, value: 0.8, format: v => n1(v) + '%' }, upd);
    const s = slider(f.ctr, { label: 'Sample standard deviation', min: 1, max: 10, step: 0.5, value: 4, format: v => n1(v) + '%' }, upd);
    const n = slider(f.ctr, { label: 'Number of months', min: 5, max: 240, step: 1, value: 64, format: n0 }, upd);
    function upd() {
      const N = n.value, se = s.value / Math.sqrt(N), t = m.value / se, c = tInv(0.975, N - 1), pv = 2 * (1 - tCdf(Math.abs(t), N - 1)), g = x => tPdf(x, N - 1), R = Math.min(9, Math.max(4.2, Math.abs(t) + 0.7)), tt = Math.max(-R, Math.min(R, t));
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-R, R], label: 't-statistic', format: an, ticks: 9 }, y: { domain: [0, 0.44], label: 'Density', format: an }, legend: [{ label: `t-distribution, ${N - 1} degrees of freedom`, color: C1 }, { label: 'Rejection region', color: C2 }, { label: 'Our result', color: C4 }],
        series: [band(linspace(c, R, 50), zero, g, C2, 0.5), band(linspace(-R, -c, 50), zero, g, C2, 0.5), { type: 'line', data: linspace(-R, R, 200).map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'segment', from: [tt, 0], to: [tt, 0.41], color: C4, width: 3 }] });
      f.out.innerHTML = `<span>t-statistic: <b>${n2(t)}</b></span><span>Critical value: <b>±${n3(c)}</b></span><span>p-value: <b>${p1(pv)}</b></span><span><b>${Math.abs(t) > c ? 'Reject H₀' : 'Do not reject H₀'}</b></span>`;
      explain(f.calc, [
        ['Standard error of the mean:', T`\frac{${F(s.value, 1)}\%}{\sqrt{${N}}} = ${F(se, 3)}\%`],
        ['How many standard errors is the sample mean away from the hypothesized 0?', T`t = \frac{${F(m.value, 1)} - 0}{${F(se, 3)}} = ${F(t)}`],
        ['The critical value for the given degrees of freedom:', T`${N} - 1 = ${N - 1}, \qquad \pm ${F(c, 3)}`],
        ['Decision:', T`|${F(t)}| ${Math.abs(t) > c ? '>' : T`\le`} ${F(c, 3)} \;\Rightarrow\; \text{${Math.abs(t) > c ? 'reject the null hypothesis' : 'do not reject the null hypothesis'}}`],
      ]);
    }
    upd();
  }

  function vizPair(root) {
    const f = frame(root, 'Same data, two tests: why pairing matters', 'Two steel companies, 60 months. Mean returns 1.4% and 0.6%, standard deviations 6% and 5%. Only the correlation changes.');
    const r = slider(f.ctr, { label: 'Correlation of the two returns', min: 0, max: 0.95, step: 0.05, value: 0.8, format: n2 }, upd);
    function upd() {
      const N = 60, d = 0.8, sp = (59 * 36 + 59 * 25) / 118, si = Math.sqrt(sp * 2 / N), ti = d / si, vd = q => Math.sqrt(36 + 25 - 2 * q * 30), tp = q => d / (vd(q) / Math.sqrt(N)), R = r.value, sd = vd(R), c = tInv(0.975, 59);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 1], label: 'Correlation', format: an, ticks: 6 }, y: { domain: [0, 4.4], label: 't-statistic', format: an }, legend: [{ label: 'Paired comparisons test', color: C1 }, { label: 'Test for independent samples', color: C3 }, { label: 'Critical value', color: C2 }],
        series: [{ type: 'line', data: linspace(0, 0.95, 100).map(q => [q, tp(q)]), color: C1, width: 3, name: 'Paired' }, { type: 'hline', value: ti, color: C3, width: 2.5, dash: '8 4' }, { type: 'hline', value: c, color: C2, width: 1.5 }, { type: 'points', data: [[R, tp(R)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Paired t: <b>${n2(tp(R))}</b></span><span>Independent t: <b>${n2(ti)}</b></span><span>Critical: <b>±${n2(c)}</b> and <b>±1.98</b></span>`;
      explain(f.calc, [
        ['Paired test. We calculate the monthly differences. Their standard deviation contains the correlation:', T`s_d = \sqrt{6^2 + 5^2 - 2\cdot ${F(R)}\cdot 6\cdot 5} = ${F(sd)}\%`],
        ['The test is an ordinary t-test on the differences, with 59 degrees of freedom:', T`t = \frac{0.8}{${F(sd)}/\sqrt{60}} = ${F(tp(R))}`],
        ['The independent test ignores the correlation. With the pooled variance:', T`t = \frac{0.8}{\sqrt{\frac{30.5}{60} + \frac{30.5}{60}}} = ${F(ti)}`],
        ['When both firms move with the same market, their difference is much calmer than either of them. The paired test uses this, the other test wrongly treats common movement as noise.', null],
      ]);
    }
    upd();
  }

  function vizVar(root) {
    const f = frame(root, 'Has the risk changed? The chi-square test', 'The fund claims a monthly standard deviation of 4%. Two-tailed test at the 5% level.');
    const s = slider(f.ctr, { label: 'Measured standard deviation', min: 1.5, max: 7, step: 0.1, value: 5.1, format: v => n1(v) + '%' }, upd);
    const n = slider(f.ctr, { label: 'Number of months', min: 6, max: 60, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const v = n.value - 1, x = v * s.value ** 2 / 16, a = chiInv(0.025, v), b = chiInv(0.975, v), hi = Math.max(b * 1.45, Math.min(x * 1.1, b * 2.6)), g = u => chiPdf(u, v), xs = linspace(0.01, hi, 220), top = Math.max(...xs.map(g)) * 1.15, xx = Math.min(x, hi * 0.995), rej = x < a || x > b;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, hi], label: 'Chi-square statistic', format: an, ticks: 8 }, y: { domain: [0, top], label: 'Density', format: () => '' }, legend: [{ label: `Chi-square distribution, ${v} degrees of freedom`, color: C1 }, { label: 'Rejection region', color: C2 }, { label: 'Our result', color: C4 }],
        series: [band(linspace(0.01, a, 50), zero, g, C2, 0.5), band(linspace(b, hi, 60), zero, g, C2, 0.5), { type: 'line', data: xs.map(u => [u, g(u)]), color: C1, width: 3 }, { type: 'segment', from: [xx, 0], to: [xx, top * 0.93], color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Test statistic: <b>${n2(x)}</b></span><span>Critical values: <b>${n2(a)}</b> and <b>${n2(b)}</b></span><span><b>${rej ? 'Reject H₀' : 'Do not reject H₀'}</b></span>`;
      explain(f.calc, [
        ['The statistic compares the measured variance with the claimed one:', T`\chi^2 = \frac{(${n.value} - 1)\cdot ${F(s.value, 1)}^2}{4^2} = \frac{${v}\cdot ${F(s.value ** 2)}}{16} = ${F(x)}`],
        ['The distribution is not symmetric, so there are two different critical values:', T`${F(a)} \quad\text{and}\quad ${F(b)}`],
        [rej ? 'The statistic is in one of the tails, so the claimed 4% is rejected.' : 'The statistic lies between them, so the claimed 4% is not contradicted.', null],
      ]);
    }
    upd();
  }

  function vizF(root) {
    const f = frame(root, 'Are two funds equally risky? The F-test', 'The larger variance goes on top. Two-tailed test at the 5% level.');
    const a = slider(f.ctr, { label: 'Std deviation, fund 1', min: 3, max: 9, step: 0.1, value: 6, format: v => n1(v) + '%' }, upd);
    const b = slider(f.ctr, { label: 'Std deviation, fund 2', min: 3, max: 9, step: 0.1, value: 4, format: v => n1(v) + '%' }, upd);
    const n = slider(f.ctr, { label: 'Months, fund 1', min: 6, max: 100, step: 1, value: 31, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Months, fund 2', min: 6, max: 100, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const sw = b.value > a.value, s1 = sw ? b.value : a.value, s2 = sw ? a.value : b.value, d1 = (sw ? m : n).value - 1, d2 = (sw ? n : m).value - 1, x = (s1 / s2) ** 2, c = fInv(0.975, d1, d2), hi = Math.min(9.5, Math.max(4, c * 1.4, x * 1.1)), g = u => fPdf(u, d1, d2), xs = linspace(0.01, hi, 240), top = Math.max(...xs.map(g)) * 1.15, xx = Math.min(x, hi * 0.995);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, hi], label: 'F-statistic', format: an, ticks: 8 }, y: { domain: [0, top], label: 'Density', format: () => '' }, legend: [{ label: `F-distribution, ${d1} and ${d2} degrees of freedom`, color: C1 }, { label: 'Upper 2.5%', color: C2 }, { label: 'Our result', color: C4 }],
        series: [...(c < hi ? [band(linspace(c, hi, 60), zero, g, C2, 0.5)] : []), { type: 'line', data: xs.map(u => [u, g(u)]), color: C1, width: 3 }, { type: 'segment', from: [xx, 0], to: [xx, top * 0.93], color: C4, width: 3 }] });
      f.out.innerHTML = `<span>F-statistic: <b>${n2(x)}</b></span><span>Critical value: <b>${n2(c)}</b></span><span><b>${x > c ? 'Reject equal variances' : 'Do not reject equal variances'}</b></span>`;
      explain(f.calc, [
        ['The statistic is the ratio of the two sample variances, the larger one on top:', T`F = \frac{${F(s1, 1)}^2}{${F(s2, 1)}^2} = \frac{${F(s1 * s1)}}{${F(s2 * s2)}} = ${F(x)}`],
        ['The degrees of freedom belong to the numerator and to the denominator, in this order:', T`df_1 = ${d1}, \qquad df_2 = ${d2}`],
        ['Because the larger variance is on top, only the upper critical value is needed:', T`${F(x)} ${x > c ? '>' : T`\le`} ${F(c)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/hypothesis',
    kicker: 'CFA Level I · Quantitative Methods · Reading 8',
    title: 'Hypothesis Testing',
    lead: 'A fund earned 0.8% per month on average. Skill, or luck? Two strategies had different results. Is the difference real? Hypothesis testing gives a disciplined answer. We assume for a moment that there is nothing to see, calculate how surprising our data would then be, and drop the assumption only if the surprise is large enough.',
    tex: T`\text{test statistic} = \frac{\htmlClass{c-beta}{\text{sample statistic} - \text{hypothesized value}}}{\htmlClass{c-prem}{\text{standard error of the sample statistic}}}`,
    legend: [['c-beta', 'how far from the claim?'], ['c-prem', 'compared with ordinary noise']],
    story: [
      ['hy-steps', '<path d="M8 52 C40 52 44 12 60 12 C76 12 80 52 112 52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M92 50 V22" stroke="var(--hero-accent)" stroke-width="4"/>', 'The logic', 'Hypotheses and decision'],
      ['hy-err', '<path d="M4 54 C30 54 32 14 46 14 C60 14 62 54 88 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M34 54 C58 54 60 14 74 14 C88 14 90 54 116 54" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Two errors', 'False alarm, missed signal'],
      ['hy-mean', '<rect x="18" y="26" width="22" height="30" fill="currentColor"/><rect x="58" y="12" width="22" height="44" fill="var(--hero-accent)"/><path d="M100 56 V12 M94 18 L100 10 L106 18" stroke="currentColor" stroke-width="3" fill="none"/>', 'Tests of means', 'One, two, or paired'],
      ['hy-var', '<path d="M8 32 L20 20 L32 44 L44 24 L56 38 M64 32 L76 6 L88 56 L100 10 L112 44" fill="none" stroke="currentColor" stroke-width="3"/>', 'Tests of variances', 'Chi-square and F'],
    ],
    secs: [
      ['hy-theory', 'Theory', 'Theory: innocent until proven guilty', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Hypothesis</b><p>A statement about a <i>population parameter</i>, such as “the true mean return is zero”. Never about the sample, which we know anyway.</p></div>
<div><b>Null hypothesis</b><i>H₀</i><p>The statement that is tested. It always contains equality. Usually it is what the researcher hopes to reject.</p></div>
<div><b>Alternative hypothesis</b><i>Hₐ</i><p>What we conclude if the null hypothesis is rejected. Together the two cover every possibility, and never overlap.</p></div>
<div><b>Test statistic</b><p>One number calculated from the sample. It shows how far the data are from the null hypothesis, measured in standard errors.</p></div>
<div><b>Significance level</b><i>α</i><p>The probability of rejecting a true null hypothesis that we are willing to accept. Usually 5%.</p></div>
<div><b>Critical value</b><p>The border of the rejection region. Beyond it the result is too surprising to be blamed on chance.</p></div>
<div><b>p-value</b><p>The probability of a result at least as extreme as ours if the null hypothesis is true. The smallest significance level at which we could reject.</p></div>
<div><b>Degrees of freedom</b><i>df</i><p>The number of independent pieces of information left after estimating parameters. For one mean, $n-1$.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Ronald Fisher</b> described the famous case of a lady who claimed that she could taste whether the milk or the tea had been poured first. He gave her eight cups in random order. If she were only guessing, she would get all of them right in just 1 case out of 70. This is a p-value of 1.4%. <b>Jerzy Neyman</b> and <b>Egon Pearson</b> added the alternative hypothesis, the two types of error and the power. The t-test comes from <b>William Gosset</b>, who worked for a brewery and published under the name “Student”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a court of law</h3>
<p>The accused is presumed innocent. The prosecution has to bring evidence that would be very unlikely if they were innocent. If the evidence is weak, the verdict is “not guilty”, which does not mean that innocence has been proved. In the same way we never “accept” the null hypothesis. We either <b>reject</b> it or <b>fail to reject</b> it.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The sample is random and its observations are independent.</b> Otherwise the standard error is wrong, and with it the whole test statistic.</p>
<p><b>2. The population is normal or the sample is large.</b> For tests of means a large sample is enough because of the central limit theorem. Tests of <i>variances</i> are much more sensitive: with fat tails the chi-square and F-tests reject far too often, even in large samples.</p>
<p><b>3. The hypothesis was fixed before we looked at the data.</b> Whoever tries twenty strategies will on average find one that is “significant” at the 5% level, even if all of them are worthless.</p>
<p><b>4. Statistical significance is not economic significance.</b> With enough data a difference of 0.01% can be significant, and still be eaten up by transaction costs.</p>
</div>`],
      ['hy-steps', 'The steps', 'The steps of a hypothesis test', T`
<ol class="steps">
<li><b>State the hypotheses</b><p>$H_0:\ \mu = 0$ against $H_a:\ \mu \ne 0$.</p></li>
<li><b>Choose the test statistic</b><p>Is it about a mean, a difference or a variance? This decides the distribution: z, t, chi-square or F.</p></li>
<li><b>Set the significance level</b><p>For example 5%. The lower it is, the stronger the evidence we demand.</p></li>
<li><b>Write down the decision rule</b><p>“Reject if the statistic is below −1.96 or above 1.96.” Before seeing the data.</p></li>
<li><b>Collect the sample and calculate the statistic</b><p>Estimate minus hypothesized value, divided by the standard error.</p></li>
<li><b>Make the statistical decision</b><p>Reject or fail to reject.</p></li>
<li><b>Make the investment decision</b><p>Is the effect large enough after costs, taxes and risk?</p></li>
</ol>
<h3>One tail or two?</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Two-tailed</span>$$H_0: \mu = \mu_0$$$$H_a: \mu \ne \mu_0$$<p>We care about a difference in either direction. The significance level is split between the two tails.</p></div>
<div class="fcard"><span class="flabel">Right tail</span>$$H_0: \mu \le \mu_0$$$$H_a: \mu \gt \mu_0$$<p>We want to show that it is <i>greater</i>. What we hope to prove goes into the alternative.</p></div>
<div class="fcard"><span class="flabel">Left tail</span>$$H_0: \mu \ge \mu_0$$$$H_a: \mu \lt \mu_0$$<p>We want to show that it is <i>less</i>.</p></div>
</div>
<table class="t"><tr><th>Significance level</th><th>10%</th><th>5%</th><th>1%</th></tr>
<tr><td>Two-tailed critical z</td><td>±1.645</td><td>±1.96</td><td>±2.576</td></tr><tr><td>One-tailed critical z</td><td>1.28</td><td>1.645</td><td>2.326</td></tr></table>
<viz dec>
<div class="box warn"><p><b>What the p-value is not.</b> It is not the probability that the null hypothesis is true. It assumes that the null hypothesis is true and tells how strange the data would then be. To turn it round we would need a prior probability and Bayes’ formula from <a href="#/cfa1/trees">Reading 4</a>.</p></div>`],
      ['hy-err', 'Errors and power', 'Type I error, Type II error and power', T`
<table class="t"><tr><th>Decision</th><th>H₀ is really true</th><th>H₀ is really false</th></tr>
<tr><td><b>Reject H₀</b></td><td><b>Type I error</b> (false alarm), probability $\alpha$</td><td>right decision, probability = <b>power</b> $= 1-\beta$</td></tr>
<tr><td><b>Do not reject H₀</b></td><td>right decision, probability $1-\alpha$</td><td><b>Type II error</b> (missed signal), probability $\beta$</td></tr></table>
<p>In investment terms: a Type I error is hiring a manager who has no skill. A Type II error is sending away one who has.</p>
<viz pow>
<div class="tiles"><div class="tile"><b>Lower α</b><p>Fewer false alarms, but more missed signals. Power falls.</p></div><div class="tile"><b>Higher α</b><p>More power, bought with more false alarms.</p></div><div class="tile"><b>Larger n</b><p>With the same α fewer missed signals. The only free gain in power.</p></div></div>
<p>The significance level is chosen by us. The Type II error is not: it depends on how large the real effect is, and we do not know that. If several tests are possible for the same question, we prefer the one with the greatest power.</p>`],
      ['hy-mean', 'Tests of means', 'Tests of means: one, two, or pairs', T`
<h3>1. The mean of one population</h3>
$$t = \frac{\bar X - \mu_0}{s/\sqrt n}, \qquad df = n - 1$$
<p>If the population variance is unknown, we use the t-distribution. It has fatter tails than the normal, because the standard deviation is only an estimate. For large samples the two are nearly the same, so then the z-test is fine as well.</p>
<p><b>Example.</b> 64 months, average return 0.8%, standard deviation 4%. The standard error is 0.5%, so $t = 0.8/0.5 = 1.6$. The critical value is 1.998. We cannot reject that the true mean is zero, even after more than five years of positive results.</p>
<viz tt>
<h3>2. The difference between two means, independent samples</h3>
$$t = \frac{\bar X_1 - \bar X_2}{\sqrt{\frac{s_p^2}{n_1} + \frac{s_p^2}{n_2}}}, \qquad s_p^2 = \frac{(n_1-1)s_1^2 + (n_2-1)s_2^2}{n_1 + n_2 - 2}$$
<p>$s_p^2$ is the <b>pooled variance</b>, a weighted average of the two sample variances. Conditions: independent samples, normal populations, and equal (though unknown) variances. The degrees of freedom are $n_1 + n_2 - 2$.</p>
<h3>3. Paired comparisons, dependent samples</h3>
$$t = \frac{\bar d - \mu_{d0}}{s_d/\sqrt n}, \qquad df = n - 1$$
<p>If both samples depend on the same thing, for example two companies in the same months or the same firms before and after a new law, the samples are not independent. We calculate the difference $d$ for each pair and do an ordinary one-sample test on these differences.</p>
<viz pair>
<div class="box key"><p><b>For the exam</b> it is more important to choose the right test and to find the critical value than to know the long formulas by heart. Independent samples: difference in means. Same months or same firms: paired comparisons.</p></div>`],
      ['hy-var', 'Tests of variances', 'Tests of variances: chi-square and F', T`
<h3>One variance against a claimed value</h3>
$$\chi^2 = \frac{(n-1)s^2}{\sigma_0^2}, \qquad df = n - 1$$
<p>If the claimed variance $\sigma_0^2$ is right, the ratio $s^2/\sigma_0^2$ is around 1 and the statistic is around $n - 1$. The distribution starts at zero and is skewed to the right, so the two critical values are not mirror images.</p>
<viz var>
<h3>Two variances against each other</h3>
$$F = \frac{s_1^2}{s_2^2}, \qquad df_1 = n_1 - 1, \quad df_2 = n_2 - 1$$
<p>If the variances are equal, the ratio is around 1. By convention we put the larger variance in the numerator, and then only the upper critical value is needed. The two samples must be independent, and both populations normal.</p>
<viz ff>
<details class="derive"><summary>Why is only the upper critical value enough?</summary>
<p>If we exchange the two samples, $F$ becomes $1/F$ and the degrees of freedom change places. The lower critical value is therefore the reciprocal of an upper one. If the larger variance is always on top, a ratio far below 1 cannot occur. In a two-tailed 5% test we still have to look up the 2.5% value, because we chose the order after looking at the data.</p></details>`],
      ['hy-choose', 'Which test?', 'Which test should we use? Parametric and nonparametric', T`
<table class="t"><tr><th>Question</th><th>Statistic</th><th>Degrees of freedom</th></tr>
<tr><td>Is the mean equal to a given value?</td><td>t (z for large samples)</td><td>$n-1$</td></tr>
<tr><td>Are two means equal? Independent samples</td><td>t with pooled variance</td><td>$n_1+n_2-2$</td></tr>
<tr><td>Are two means equal? Dependent samples</td><td>t on the differences</td><td>$n-1$ (pairs)</td></tr>
<tr><td>Is the variance equal to a given value?</td><td>chi-square</td><td>$n-1$</td></tr>
<tr><td>Are two variances equal?</td><td>F</td><td>$n_1-1,\ n_2-1$</td></tr></table>
<p>All of these are <b>parametric</b> tests: they are about a parameter and make assumptions about the distribution of the population. A <b>nonparametric</b> test is not about a parameter, or it assumes very little about the population. We use it in three cases:</p>
<ol class="steps">
<li><b>The assumptions do not hold</b><p>For example a small sample from a clearly non-normal distribution. Then neither the t-test nor the z-test is reliable.</p></li>
<li><b>The data are ranks</b><p>Fund managers in order from 1 to 40. The size of the distances between them is unknown.</p></li>
<li><b>The question is not about a parameter</b><p>Is a series random? The <i>runs test</i> counts how often the sign changes in a series such as + + − − + −. Too few or too many changes speak against randomness.</p></li>
</ol>
<p>The price of the smaller assumptions is lower power. If the assumptions of the parametric test hold, the parametric test finds a real effect more easily.</p>
<h3>How is it done in practice?</h3>
<ol class="steps">
<li><b>The idea is written down first</b><span class="who">researcher</span><p>“Shares with rising margins earn more.” With the economic reason, before looking at any returns.</p></li>
<li><b>The number of trials is recorded</b><span class="who">research team</span><p>If 40 versions were tried, about 2 will look significant at 5% by pure luck. The bar has to be raised.</p></li>
<li><b>Test on data not used for the search</b><span class="who">researcher</span><p>Another period or another market.</p></li>
<li><b>Costs are deducted</b><span class="who">trader</span><p>Is the effect larger than the trading costs?</p></li>
<li><b>The decision</b><span class="who">investment committee</span><p>Statistical evidence, economic size and a sensible reason, all three together.</p></li>
</ol>`],
    ],
    viz: { dec: vizDec, pow: vizPow, tt: vizT, pair: vizPair, var: vizVar, ff: vizF },
    qa: [
      ['Explain the logic of hypothesis testing. Why do we never “accept” the null hypothesis?', 'We assume that the null hypothesis is true and work out how the test statistic would then behave. If the value from our sample would be very unlikely, we reject the assumption. If it would not be unlikely, the data are <i>compatible</i> with the null hypothesis, but they are compatible with many other statements as well. A mean return of 0.8% with a standard error of 0.5% is compatible with a true mean of 0, and also of 1%. So the correct wording is “we fail to reject”. Lack of evidence is not evidence of the opposite.', ['assume H₀', 'unlikely data lead to rejection', 'compatible with many values', '“fail to reject”']],
      ['What are Type I and Type II errors, and how are they related?', T`A Type I error means rejecting a true null hypothesis. Its probability is the significance level $\alpha$, which we choose. A Type II error means not rejecting a false one. Its probability is $\beta$, and the power of the test is $1-\beta$. With a given sample size they work against each other: with a stricter $\alpha$ we reject less often, so we miss more real effects. Both can be improved only with a larger sample. Which error is worse depends on the situation: approving a dangerous risk model and rejecting a good investment idea do not cost the same.`, [T`$\alpha$ and $\beta$`, T`power $= 1-\beta$`, 'trade-off', 'larger sample']],
      ['What is the p-value, and how is it used?', 'The p-value is the probability, calculated under the null hypothesis, of a test statistic at least as extreme as the one observed. It is also the smallest significance level at which the null hypothesis can be rejected. If it is below the chosen level, we reject. Its advantage over “significant or not” is that it shows the strength of the evidence, and every reader can compare it with their own level. A p-value of 3% leads to rejection at 5% but not at 1%. It is not the probability that the null hypothesis is true.', ['at least as extreme', 'assumes H₀', 'smallest level for rejection', 'not the probability of H₀']],
      ['When do you use the difference in means test, and when the paired comparisons test?', 'The deciding question is whether the two samples are independent. If they contain different, unrelated items, for example the returns of growth funds and of value funds chosen separately, the difference in means test with a pooled variance is used. If the observations belong together in pairs, such as two shares in the same months or the same firms before and after an event, the samples are dependent. Then we take the difference of each pair and test whether its mean is zero. The common influence drops out of the difference, so the paired test is usually much more powerful. Both assume normal populations.', ['independence decides', 'pooled variance', 'mean of the differences', 'common factor drops out']],
      ['Which distributions are used for tests of variances, and what are their properties?', T`For one variance the <b>chi-square</b> statistic $(n-1)s^2/\sigma_0^2$ with $n-1$ degrees of freedom. For two variances the <b>F</b> statistic, the ratio of the sample variances, with $n_1-1$ and $n_2-1$ degrees of freedom. Both are bounded below by zero, since variances cannot be negative, and both are skewed to the right. The chi-square approaches a normal shape as the degrees of freedom increase. For the F-test the larger variance goes in the numerator, so that only the upper critical value is needed. Both tests rely strongly on normal populations.`, ['chi-square for one', 'F for two', 'non-negative and skewed', 'sensitive to non-normality']],
      ['When is a nonparametric test the better choice?', 'When the assumptions of the parametric test are not met, for example with a small sample from a skewed distribution. When the data are ranks and not measured values, because then a mean has no real meaning. And when the question is not about a parameter, such as whether a series is random or whether data follow a normal distribution. The disadvantage is lower power: if the parametric assumptions hold, the nonparametric test throws information away and misses real effects more often.', ['assumptions not met', 'ranks', 'not about a parameter', 'less power']],
      ['An analyst tested 100 trading rules and found six significant at the 5% level. Are these six good strategies?', T`Not necessarily. If none of the 100 rules worked, we would still expect about $100\cdot 5\% = 5$ rejections by chance. Six is hardly more than that. This is the multiple testing problem, or data mining. The remedies: a stricter significance level that takes the number of trials into account, a test on data that were not used in the search, and the demand for an economic explanation. The number of rules tried must be reported along with the result, because without it the p-value cannot be interpreted.`, ['5 false alarms expected', 'multiple testing', 'stricter level', 'out-of-sample test']],
    ],
    probs: [
      ['Test of one mean', 'Over 144 months the average excess return of a strategy was 0.8%, with a standard deviation of 4%. Is it different from zero at the 5% and at the 1% level?', [
        ['Hypotheses', T`$$H_0: \mu = 0,\qquad H_a: \mu \ne 0$$`],
        ['Standard error', T`$$\frac{4\%}{\sqrt{144}} = 0.333\%$$`],
        ['Test statistic', T`$$\frac{0.8 - 0}{0.333} = 2.40$$`],
        ['Decision', T`<p>The sample is large, so we use z-values. $2.40 \gt 1.96$, so we reject at 5%. $2.40 \lt 2.576$, so we do not reject at 1%. The p-value lies between 1% and 5%, at about 1.6%.</p>`]]],
      ['Difference in means, independent samples', '36 value funds earned 1.1% on average (standard deviation 3%), and 36 other growth funds 0.2% (4%). Is there a difference at the 5% level? The critical value for 70 degrees of freedom is 1.994.', [
        ['Pooled variance', T`$$s_p^2 = \frac{35\cdot 9 + 35\cdot 16}{70} = 12.5$$`],
        ['Standard error of the difference', T`$$\sqrt{\frac{12.5}{36} + \frac{12.5}{36}} = 0.833\%$$`],
        ['Test statistic', T`$$t = \frac{1.1 - 0.2}{0.833} = 1.08$$`],
        ['Decision', 'It is below 1.994, so we do not reject equality. A difference of 0.9 percentage points looks large, but it is hardly more than the usual noise.']]],
      ['Paired comparisons', 'The costs of 16 funds were measured before and after a change in regulation. The average change is −0.6 percentage points, with a standard deviation of 1.0. Test for a change at the 5% level (critical value 2.131).', [
        ['Which test?', 'The same funds are measured twice, so the samples are dependent: paired comparisons.'],
        ['Standard error', T`$$\frac{1.0}{\sqrt{16}} = 0.25$$`],
        ['Test statistic', T`$$t = \frac{-0.6}{0.25} = -2.40$$`],
        ['Decision', T`<p>$-2.40 \lt -2.131$, with $16-1 = 15$ degrees of freedom. We reject the null hypothesis: the costs changed, and the sign shows that they fell.</p>`]]],
      ['Test of a variance, one tail or two', 'A fund promises a standard deviation of 4%. Over 25 months it was 5.1%. Test whether it differs from 4%, and whether it is greater than 4%. Critical values with 24 degrees of freedom: 12.401 and 39.364 (2.5% in each tail), 36.415 (upper 5%).', [
        ['Test statistic', T`$$\chi^2 = \frac{24\cdot 5.1^2}{4^2} = \frac{24\cdot 26.01}{16} = 39.02$$`],
        ['Two-tailed test', T`$$12.401 \lt 39.02 \lt 39.364$$<p>We do not reject, by a hair.</p>`],
        ['Right-tailed test', T`$$39.02 \gt 36.415$$<p>We reject. The risk is greater than promised.</p>`],
        ['Interpretation', 'The same data give different answers to different questions. This is why the direction must be decided before looking at the result, and not afterwards.']]],
      ['Test of two variances', 'Fund A: 31 months, standard deviation 6%. Fund B: 25 months, 4%. Are the variances equal at the 5% level? The upper 2.5% critical value for (30, 24) degrees of freedom is 2.21.', [
        ['Test statistic', T`$$F = \frac{6^2}{4^2} = \frac{36}{16} = 2.25$$`],
        ['Degrees of freedom', T`$$31 - 1 = 30,\qquad 25 - 1 = 24$$`],
        ['Decision', T`<p>$2.25 \gt 2.21$, so we reject equal variances, just barely. As a consequence, the pooled-variance test of the means should not be used for these two funds.</p>`]]],
      ['Power of a test', T`The standard deviation of monthly returns is 4%, and we have 64 months. We test $H_0: \mu = 0$ at the 5% level, two-tailed. What is the power if the true mean is 1%? ($N(0.04) = 0.516$)`, [
        ['Border of the rejection region', T`$$\frac{4\%}{\sqrt{64}} = 0.5\%$$$$1.96\cdot 0.5\% = 0.98\%$$`],
        ['Probability of exceeding it if the true mean is 1%', T`$$z = \frac{0.98 - 1}{0.5} = -0.04$$$$1 - N(-0.04) = N(0.04) = 51.6\%$$`],
        ['Interpretation', 'Even for a manager who really earns 12% a year above zero, five years of data give only an even chance of proving it. The other tail adds practically nothing to the power.']]],
    ],
    mcq: [
      ['Which of the following can be a null hypothesis?', [T`$\mu \gt 0$`, T`$\mu \le 0$`, T`$\bar X = 0$`], 1, 'It must contain equality and refer to the population, not to the sample.'],
      ['The significance level of a test is the probability of:', ['rejecting a true null hypothesis', 'rejecting a false null hypothesis', 'failing to reject a false null hypothesis'], 0, 'This is the Type I error.'],
      ['The probability of a Type II error is 30%, the significance level 5%. The power is:', ['65%', '70%', '95%'], 1, T`$1 - 0.30 = 0.70$.`],
      ['With an unchanged sample size the significance level is lowered from 5% to 1%. The power of the test:', ['decreases', 'increases', 'does not change'], 0, 'We reject less often, whether the null hypothesis is true or false.'],
      ['The p-value of a two-tailed test is 3.2%. The null hypothesis:', ['is rejected at 5% but not at 1%', 'is rejected at 1% and at 5%', 'has a 3.2% probability of being true'], 0, 'We reject if the p-value is below the significance level.'],
      ['The mean is 1.5%, the standard deviation 6% and n = 100. The test statistic for a mean of zero is:', ['0.25', '2.5', '25'], 1, T`$1.5/(6/\sqrt{100}) = 1.5/0.6 = 2.5$.`],
      ['The average returns of the same 40 firms are compared before and after a merger. The right test is:', ['the difference in means test with pooled variance', 'the paired comparisons test', 'the F-test'], 1, 'The same firms appear twice, so the samples are dependent.'],
      ['Which test statistic is used for the hypothesis that a variance equals 25?', ['t', 'chi-square', 'F'], 1, 'One variance against a given value.'],
      ['The F-statistic for the equality of two variances is:', ['the difference of the sample variances', 'the ratio of the sample variances', 'the ratio of the sample standard deviations'], 1, 'With the larger one in the numerator.'],
      ['In a difference in means test for independent samples of 20 and 25 observations, the degrees of freedom are:', ['43', '44', '45'], 0, T`$20 + 25 - 2 = 43$.`],
      ['A nonparametric test is most appropriate if:', ['the sample is large and the population normal', 'the data are ranks', 'the population variance is known'], 1, 'Ranks have no meaningful mean or standard deviation in the usual sense.'],
      ['A strategy has a statistically significant return of 0.02% per month before costs. The best conclusion is that:', ['it should be introduced at once', 'the result may be economically meaningless', 'the test was wrong'], 1, 'After trading costs hardly anything would be left.'],
    ],
    sum: {
      formulas: [
        ['general test statistic', T`$\dfrac{\text{estimate} - \text{hypothesized value}}{\text{standard error}}$`, 'measured in standard errors'],
        ['one mean', T`$t = \dfrac{\bar X - \mu_0}{s/\sqrt n}$`, T`$df = n-1$`],
        ['two means, independent', T`$t = \dfrac{\bar X_1 - \bar X_2}{\sqrt{s_p^2/n_1 + s_p^2/n_2}}$`, T`$df = n_1 + n_2 - 2$`],
        ['paired comparisons', T`$t = \dfrac{\bar d}{s_d/\sqrt n}$`, 'n is the number of pairs'],
        ['one variance', T`$\chi^2 = \dfrac{(n-1)s^2}{\sigma_0^2}$`, 'two different critical values'],
        ['two variances', T`$F = \dfrac{s_1^2}{s_2^2}$`, 'larger variance on top'],
        ['power', T`$1 - \beta$`, 'the probability of finding a real effect'],
      ],
      mistakes: [['“We accept the null hypothesis.”', 'We fail to reject it.'], ['Putting what we want to prove into H₀.', 'It belongs in the alternative.'], ['Using 1.645 for a two-tailed 5% test.', 'The right value is 1.96.'], ['Independent-samples test for the same months.', 'Common influences make the samples dependent, so use pairs.'], ['“A small p-value means a big effect.”', 'It can also mean a large sample.']],
      terms: [['null hypothesis', 'the tested statement, always containing equality'], ['alternative hypothesis', 'what we conclude after rejection'], ['test statistic', 'distance from H₀ in standard errors'], ['critical value', 'the border of the rejection region'], ['p-value', 'probability of a result at least this extreme under H₀'], ['Type I error', 'rejecting a true H₀'], ['Type II error', 'not rejecting a false H₀'], ['power', 'probability of rejecting a false H₀'], ['parametric test', 'about a parameter, with assumptions on the distribution'], ['nonparametric test', 'few assumptions, or not about a parameter']],
      goals: [['Explain hypothesis testing, significance, the two types of error and power', '<a href="#hy-steps">Parts 1 and 2</a>, T1, T2, T3, T7, P1, P6'], ['Construct tests for means and variances and decide on their significance', '<a href="#hy-mean">Parts 3 and 4</a>, T4, T5, P1 to P5'], ['Compare parametric and nonparametric tests', '<a href="#hy-choose">Part 5</a>, T6']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. In 2027 hypothesis tests return in the new modules on statistical inference, which get their own chapters.',
    },
    defs: { H0: ['Null hypothesis', 'The statement that is tested. Always contains equality.'], Ha: ['Alternative hypothesis', 'What we conclude if the null hypothesis is rejected.'], mu0: ['Hypothesized mean (μ₀)', 'The value stated in the null hypothesis.'], mu: ['Population mean (μ)', 'The true, unknown average.'], Xb: ['Sample mean', 'The average of the observations. The subscript shows the sample.'], al: ['Significance level (α)', 'The probability of a Type I error.'], be: ['Probability of a Type II error (β)', 'One minus the power.'], sp: ['Pooled variance', 'Weighted average of the two sample variances.'], db: ['Mean difference (d̄)', 'The average of the differences within the pairs.'], sd: ['Standard deviation of the differences', 'Calculated from the paired differences.'], chi: ['Chi-square statistic (χ²)', 'Compares a sample variance with a claimed value.'], s02: ['Hypothesized variance (σ₀²)', 'The value stated in the null hypothesis.'], df: ['Degrees of freedom', 'Independent pieces of information left after estimation.'] },
    symbols: [['H_0', 'H0'], ['H_a', 'Ha'], [T`\mu_0`, 'mu0'], [T`\mu`, 'mu'], [T`\bar X_1`, 'Xb'], [T`\bar X_2`, 'Xb'], [T`\bar X`, 'Xb'], ['s_p^2', 'sp'], [T`\bar d`, 'db'], ['s_d', 'sd'], [T`\chi^2`, 'chi'], [T`\sigma_0^2`, 's02'], [T`\alpha`, 'al'], [T`\beta`, 'be'], ['df', 'df']],
    terms: [['standard error', 'The standard deviation of a statistic over all possible samples.'], ['central limit theorem', 'The mean of a large sample is approximately normal, whatever the population looks like.'], ['degrees of freedom', 'The number of independent pieces of information left after estimating parameters.'], ['significance level', 'The probability of rejecting a true null hypothesis that we accept in advance.'], ['p-value', 'The probability of a result at least as extreme as ours if the null hypothesis is true.'], ['pooled variance', 'Weighted average of two sample variances, used when the true variances are assumed equal.'], ['power', 'The probability of rejecting a false null hypothesis.'], ['fat tails', 'Extreme values occur more often than in the normal distribution.'], ['transaction costs', 'Commissions, bid–ask spread and price impact.'], ['excess return', 'Return above the risk-free rate or a benchmark.'], ['runs test', 'A nonparametric test of whether a series is random.'], ['data mining', 'Searching data until something looks significant.']],
  });
})();
