/* CFA Level I 2027 · Quantitative Methods · Module 5: Statistical Characteristics of Asset Returns
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, table, F, P, PP, FP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, mean, sdev } = KT.tools;
  const X = [12, -8, 5, 18, -15, 7, 3, 10, -2, 20], Y = [10, -6, 4, 15, -12, 8, 1, 9, 0, 13];
  const corr = (a, b) => { const ma = mean(a), mb = mean(b); let sxy = 0, sx = 0, sy = 0; a.forEach((v, i) => { sxy += (v - ma) * (b[i] - mb); sx += (v - ma) ** 2; sy += (b[i] - mb) ** 2; }); return { cov: sxy / (a.length - 1), r: sxy / Math.sqrt(sx * sy) }; };

  function vizPct(root) {
    const f = frame(root, 'Where is the 25th percentile among ten numbers?', 'Ten yearly returns in order. The percentile usually falls between two of them, so we have to interpolate.');
    const p = slider(f.ctr, { label: 'Percentile', min: 10, max: 90, step: 1, value: 25, format: n0 }, upd);
    const S = [...X].sort((a, b) => a - b), pos = q => Math.min(10, Math.max(1, 11 * q / 100)), val = L => { const k = Math.min(9, Math.floor(L)); return S[k - 1] + (L - k) * (S[k] - S[k - 1]); };
    function upd() {
      const L = pos(p.value), k = Math.min(9, Math.floor(L)), v = val(L), q1 = val(2.75), q3 = val(8.25);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0.5, 10.5], label: 'Place in the order', format: n0, ticks: S.map((_, i) => i + 1) }, y: { domain: [-20, 25], label: 'Return, %', format: n0 }, legend: [{ label: 'returns in order', color: C1 }, { label: 'chosen percentile', color: C2 }, { label: 'first and third quartile', color: C4 }], series: [{ type: 'hline', value: q1, color: C4 }, { type: 'hline', value: q3, color: C4 }, { type: 'line', data: S.map((s, i) => [i + 1, s]), color: MUTED, width: 1.5 }, { type: 'points', data: S.map((s, i) => [i + 1, s]), color: C1, r: 6 }, { type: 'segment', from: [L, -20], to: [L, v], color: C2, width: 2 }, { type: 'points', data: [[L, v]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Percentile ${p.value}: <b>${n2(v)}%</b></span><span>Interquartile range: <b>${n1(q3 - q1)}</b></span><span>Outliers below <b>${n0(q1 - 1.5 * (q3 - q1))}</b> or above <b>${n0(q3 + 1.5 * (q3 - q1))}</b>: none here</span>`;
      explain(f.calc, [
        ['Its place in the order:', T`L = (n + 1)\frac{p}{100} = 11\cdot ${F(p.value / 100, 2)} = ${F(L, 2)}`],
        [Number.isInteger(+L.toFixed(6)) ? 'A whole number: the value in that place.' : `Between the ${k}. and the ${k + 1}. value we go forward in proportion:`, T`${PP2(S[k - 1])} + ${F(L - k, 2)}\cdot(${S[k]} - ${PP2(S[k - 1])}) = ${F(v, 2)}`],
        ['The interquartile range contains the middle half of the data, so it does not react to a single extreme value.', null],
      ]);
    }
    upd();
  }
  const PP2 = v => v < 0 ? `(${v})` : `${v}`;

  function vizCalm(root) {
    const f = frame(root, 'The fund that looks safe', 'A fund sells crash insurance: it earns 1.2% in an average month, with small swings of 0.5%. In a crash month, however, it loses a lot.');
    const q = slider(f.ctr, { label: 'Chance of a crash in a month', min: 0.002, max: 0.05, step: 0.002, value: 0.01, format: p1 }, upd);
    const L = slider(f.ctr, { label: 'Loss in a crash month', min: 0.05, max: 0.6, step: 0.05, value: 0.35, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Months of history we see', min: 12, max: 240, step: 12, value: 36, format: n0 }, upd);
    function upd() {
      const a = 0.012, s = 0.005, p = q.value, m = (1 - p) * a - p * L.value, da = a - m, dl = -L.value - m, v = s * s + (1 - p) * da ** 2 + p * dl ** 2, sd = Math.sqrt(v), m3 = (1 - p) * (da ** 3 + 3 * da * s * s) + p * (dl ** 3 + 3 * dl * s * s), m4 = (1 - p) * (da ** 4 + 6 * da * da * s * s + 3 * s ** 4) + p * (dl ** 4 + 6 * dl * dl * s * s + 3 * s ** 4), no = (1 - p) ** n.value;
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [0, 240], label: 'Months of history', format: n0 }, y: { domain: [0, 1], label: 'Chance that no crash is in it', format: p0 }, series: [{ type: 'line', data: linspace(0, 240, 120).map(k => [k, (1 - p) ** k]), color: C1, width: 3 }, { type: 'points', data: [[n.value, no]], color: C2, r: 7 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['', 'What we see in a calm history', 'The truth'], [['Average month', p2(a), p2(m)], ['Standard deviation', p2(s), p2(sd)], ['Skewness', '0.0', n1(m3 / sd ** 3)], ['Excess kurtosis', '0.0', n1(m4 / v ** 2 - 3)]]));
      f.out.innerHTML = `<span>Chance that ${n.value} months contain no crash: <b>${p0(no)}</b></span><span>True volatility is <b>${n1(sd / s)} times</b> the observed</span>`;
      explain(f.calc, [
        ['No crash in any of the months:', T`(1 - ${F(p, 3)})^{${n.value}} = ${P(no, 1)}`],
        ['True average:', T`${F(1 - p, 3)}\cdot 1.2\% - ${F(p, 3)}\cdot ${P(L.value, 0)} = ${P(m, 2)}`],
        ['True variance, from the swings of a normal month and from the crash:', T`0.005^2 + ${F(1 - p, 3)}\cdot(${F(da, 4)})^2 + ${F(p, 3)}\cdot(${F(dl, 4)})^2 = ${F(v, 6)}\ \Rightarrow\ \sigma = ${P(sd, 2)}`],
        ['The four numbers of the sample are calculated correctly. The trouble is that the most important event is missing from it.', null],
      ]);
    }
    upd();
  }

  function vizScale(root) {
    const f = frame(root, 'When does the square root of time mislead?', 'Monthly volatility is 2%. How large is it over a longer time, if a month resembles the previous one? This is typical of assets that are rarely valued, such as real estate.');
    const r = slider(f.ctr, { label: 'Correlation of neighbouring months', min: -0.5, max: 0.9, step: 0.05, value: 0.5, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'Horizon, months', min: 2, max: 36, step: 1, value: 12, format: n0 }, upd);
    const sdT = (n, rho) => { let s = n; for (let k = 1; k < n; k++) s += 2 * (n - k) * rho ** k; return 0.02 * Math.sqrt(s); };
    function upd() {
      const N = Array.from({ length: 36 }, (_, i) => i + 1), a = sdT(h.value, r.value), b = 0.02 * Math.sqrt(h.value);
      draw(f.plot, { height: 270, autoFit: false, x: { domain: [1, 36], label: 'Horizon, months', format: n0, ticks: [1, 6, 12, 18, 24, 30, 36] }, y: { domain: [0, Math.max(0.15, sdT(36, r.value) * 1.05)], label: 'Standard deviation', format: p0 }, legend: [{ label: 'square root rule', color: C4 }, { label: 'with autocorrelation', color: C1 }], series: [{ type: 'line', data: N.map(k => [k, 0.02 * Math.sqrt(k)]), color: C4, width: 2.5, dash: '6 4' }, { type: 'line', data: N.map(k => [k, sdT(k, r.value)]), color: C1, width: 3 }, { type: 'points', data: [[h.value, a]], color: C1, r: 6 }, { type: 'points', data: [[h.value, b]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Rule: <b>${p2(b)}</b></span><span>True: <b>${p2(a)}</b></span><span>${Math.abs(a - b) < 1e-4 ? 'The rule is exact.' : a > b ? `The rule shows <b>${p0(1 - b / a)}</b> less risk` : `The rule shows <b>${p0(b / a - 1)}</b> more risk`}</span>`;
      explain(f.calc, [
        ['Square root rule: independent months, variances are added:', T`2\%\cdot\sqrt{${h.value}} = ${P(b, 2)}`],
        ['If the months are related, the covariances also belong to the variance of the sum:', T`\sigma^2\Big[n + 2\sum_{k=1}^{n-1}(n - k)\rho^k\Big] = 0.02^2\cdot ${F((a / 0.02) ** 2, 2)}`],
        ['Square root:', T`${P(a, 2)}`],
      ]);
    }
    upd();
  }

  function vizOut(root) {
    const f = frame(root, 'What can an eleventh year do to the correlation?', 'Ten years of a fund that has practically nothing to do with the oil price. Now move one more year.');
    const x = slider(f.ctr, { label: 'Oil price in year 11', min: -60, max: 60, step: 5, value: 50, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Fund in year 11', min: -40, max: 40, step: 5, value: 30, format: n0 }, upd);
    const A = [-12, 8, 3, -5, 14, -9, 6, 0, -2, 10], B = [6, -4, 9, -3, 5, -1, 2, 8, 4, 0];
    function upd() {
      const a = [...A, x.value], b = [...B, y.value], c0 = corr(A, B), c = corr(a, b), sl = c.r * sdev(b) / sdev(a), ln = t => mean(b) + sl * (t - mean(a));
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-65, 65], label: 'Change of the oil price, %', format: n0 }, y: { domain: [-45, 45], label: 'Return of the fund, %', format: n0 }, legend: [{ label: 'ten ordinary years', color: C1 }, { label: 'year 11', color: C2 }], series: [{ type: 'line', data: [[-65, ln(-65)], [65, ln(65)]], color: MUTED, width: 2 }, { type: 'points', data: A.map((v, i) => [v, B[i]]), color: C1, r: 5 }, { type: 'points', data: [[x.value, y.value]], color: C2, r: 8 }] });
      f.out.innerHTML = `<span>Correlation of the ten years: <b>${n2(c0.r)}</b></span><span>With the eleventh: <b>${n2(c.r)}</b></span>`;
      explain(f.calc, [
        ['Averages of the eleven years:', T`\bar x = ${F(mean(a), 2)},\quad \bar y = ${F(mean(b), 2)}`],
        ['Contribution of year 11 to the covariance:', T`\frac{(${x.value} - ${FP(mean(a), 2)})(${y.value} - ${FP(mean(b), 2)})}{10} = ${F((x.value - mean(a)) * (y.value - mean(b)) / 10, 1)}`],
        ['The whole covariance and the correlation:', T`s_{xy} = ${F(c.cov, 1)},\quad r = \frac{${F(c.cov, 1)}}{${F(sdev(a), 2)}\cdot ${F(sdev(b), 2)}} = ${F(c.r, 2)}`],
        ['One point can create or erase a relationship. This is why one looks at the chart first and at the number afterwards.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/stats',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 5',
    title: 'Statistical Characteristics of Asset Returns',
    lead: 'A fund has risen for thirty-six months, it has hardly ever wavered, its volatility is half a percent. Would you invest? In the next month it loses 35%. Every number about it was correct, only not the ones that should have been asked. In this module we describe returns with four questions: where is the centre, how much do they swing, what is the tail like, and what do they move together with?',
    tex: T`s = \sqrt{\frac{\sum(\htmlClass{c-beta}{x_i - \bar x})^2}{n - 1}},\qquad r = \frac{\htmlClass{c-prem}{s_{xy}}}{s_x s_y}`,
    legend: [['c-beta', 'distance from the mean'], ['c-prem', 'moving together']],
    story: [
      ['sc-loc', '<path d="M8 52 H112" stroke="currentColor" stroke-width="3"/><g fill="currentColor"><circle cx="24" cy="44" r="5"/><circle cx="36" cy="44" r="5"/><circle cx="46" cy="44" r="5"/><circle cx="54" cy="44" r="5"/><circle cx="104" cy="44" r="5"/></g><path d="M46 14 V34 M40 26 L46 35 L52 26" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Location', 'Mean, median, percentile'],
      ['sc-disp', '<path d="M8 32 H112" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><path d="M8 32 L22 14 L36 46 L50 24 L64 56 L78 18 L92 40 L110 22" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 32 L64 56 L70 32 Z" fill="var(--hero-accent)"/>', 'Dispersion', 'And only the bad side'],
      ['sc-shape', '<path d="M8 54 C30 53 44 48 58 26 C68 8 84 8 92 30 C96 44 102 52 112 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 54 C24 53 36 51 46 42 V54 Z" fill="var(--hero-accent)"/>', 'Shape', 'What hides in the tail?'],
      ['sc-co', '<path d="M12 6 V54 H112" stroke="currentColor" stroke-width="3" fill="none"/><g fill="currentColor"><circle cx="28" cy="38" r="4"/><circle cx="38" cy="44" r="4"/><circle cx="46" cy="34" r="4"/><circle cx="34" cy="28" r="4"/><circle cx="50" cy="44" r="4"/></g><circle cx="100" cy="12" r="7" fill="var(--hero-accent)"/>', 'Co-movement', 'And its illusions'],
    ],
    secs: [
      ['sc-theory', 'Theory', 'Theory: a thousand numbers in four', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Population</b><p>Every possible return, also those that have not happened.</p></div>
<div><b>Sample</b><p>What we have observed of it.</p></div>
<div><b>Moment</b><p>A number describing the shape of a distribution: location, dispersion, skewness, kurtosis.</p></div>
<div><b>Outlier</b><p>A value far from the rest. It may be an error, or the most important data.</p></div>
<div><b>Quantile</b><p>A boundary below which a given part of the data lies.</p></div>
<div><b>Downside risk</b><p>Dispersion of the unpleasant side only.</p></div>
<div><b>Skewness</b><p>In which direction the long tail points.</p></div>
<div><b>Autocorrelation</b><p>The relationship of a return with the previous one.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>At the beginning of the 1800s <b>Adolphe Quetelet</b>, a Belgian astronomer, used the methods of measuring stars on people. From the chest sizes of some five thousand Scottish soldiers he calculated the “average man”, and thought deviations from it were nature’s mistakes. Later <b>Francis Galton</b> turned this round: he was interested in the deviations themselves. Finance has walked the same road: first it only spoke of average returns, today mostly of deviations. <span class="small">(Extra background, not exam material.)</span></p>
<h3>Why the return, and not the price?</h3>
<p>The level of prices drifts away: the average of a share price over fifty years says nothing about today. The distribution of returns is much more stable, so its past may say something about its future.</p>
<h3>The key idea: every number answers a single question</h3>
<p>The average says nothing about the swings, the standard deviation nothing about the direction of the tail, correlation nothing about cause. The mistake is rarely in the calculation, mostly in the choice of the number.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The distribution does not change over time.</b> After a crisis or a change of regulation old data describe a different world.</p>
<p><b>2. Observations are independent.</b> Turbulent days come in clusters, so our sample contains less information than its size suggests.</p>
<p><b>3. The square root of time works.</b> Only without autocorrelation. For rarely valued assets it underestimates risk.</p>
<p><b>4. The sample contains what matters.</b> What has not happened yet is not in the data.</p>
</div>`],
      ['sc-loc', 'Location', 'Where is the centre, and where are the others?', T`
<table class="t"><tr><th>Measure</th><th>How?</th><th>Effect of an outlier</th></tr>
<tr><td>Mean</td><td>sum divided by the number</td><td>large</td></tr>
<tr><td>Median</td><td>middle value of the ordered data; for an even number the average of the two middle ones</td><td>almost none</td></tr>
<tr><td>Trimmed mean</td><td>the extremes are left out</td><td>small</td></tr>
<tr><td>Winsorized mean</td><td>the extremes are replaced by the nearest value kept</td><td>small</td></tr></table>
<div class="fgrid"><div class="fcard"><span class="flabel">Place of the percentile</span>$$L = (n + 1)\frac{p}{100}$$</div><div class="fcard"><span class="flabel">Interquartile range</span>$$IQR = Q_3 - Q_1$$</div></div>
<viz pct>
<div class="box warn"><p>Never delete an outlier automatically. A mistyped number should be corrected, but the return of October 1987 is not an error: it is the very essence of risk.</p></div>`],
      ['sc-disp', 'Dispersion', 'How much does it swing, and is that a problem?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Mean absolute deviation</span>$$MAD = \frac{1}{n}\sum|x_i - \bar x|$$</div>
<div class="fcard"><span class="flabel">Sample variance</span>$$s^2 = \frac{\sum(x_i - \bar x)^2}{n - 1}$$</div>
<div class="fcard"><span class="flabel">Target downside deviation</span>$$\footnotesize s_B = \sqrt{\frac{\sum_{x_i\lt B}(x_i - B)^2}{n - 1}}$$</div>
<div class="fcard"><span class="flabel">Coefficient of variation</span>$$CV = \frac{s}{\bar x}$$</div>
</div>
<details class="derive"><summary>Why do we divide by n − 1?</summary><p>The mean was calculated from the same data, so the points are closer to it than to the true expected value. If we divided by $n$, we would underestimate the variance. Deviations always add up to zero: if $n - 1$ of them are known, the last one is given. So only $n - 1$ independent pieces of information remain, and the average is taken over these.</p></details>
<p>In the target downside deviation only values below $B$ count in the numerator, but the denominator still contains <b>all</b> observations. If $B = \bar x$, we get the semi-deviation. The coefficient of variation is without unit: risk per one unit of return. It is meaningless if the mean is close to zero or negative.</p>
<viz scale>`],
      ['sc-shape', 'Shape', 'Shape: what hides in the tail?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Skewness</span>$$\approx\frac{1}{n}\sum\left(\frac{x_i - \bar x}{s}\right)^3$$</div>
<div class="fcard"><span class="flabel">Excess kurtosis</span>$$\approx\frac{1}{n}\sum\left(\frac{x_i - \bar x}{s}\right)^4 - 3$$</div>
</div>
<p>The <b>cube</b> keeps the sign: a few large losses make it negative. The <b>fourth power</b> emphasizes distant points: positive excess kurtosis means a fat tail. The 3 is the value of the normal distribution.</p>
<div class="compare">
<div><b>Negative skewness</b><p>Many small gains, rarely a huge loss. Usually mean &lt; median. Selling insurance, shares, corporate bonds.</p></div>
<div><b>Positive skewness</b><p>Many small losses, rarely a huge gain. Usually mean &gt; median. Lottery, venture capital, purchased options.</p></div>
</div>
<viz calm>
<div class="box key"><p>With the same mean and standard deviation most investors prefer <b>positive skewness</b> and <b>low kurtosis</b>. Share indexes typically have the opposite.</p></div>`],
      ['sc-co', 'Co-movement', 'What does it move together with?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Covariance</span>$$\footnotesize s_{xy} = \frac{\sum(x_i - \bar x)(y_i - \bar y)}{n - 1}$$</div>
<div class="fcard"><span class="flabel">Correlation</span>$$r = \frac{s_{xy}}{s_x s_y}$$</div>
</div>
<p>The sign of covariance tells the direction, but its size depends on the units. Correlation is the same squeezed between −1 and 1.</p>
<viz out>
<table class="t"><tr><th>Correlation does not tell…</th><th>Example</th></tr>
<tr><td>whether there is a non-linear relationship</td><td>$y = x^2$ on a symmetric interval: correlation zero, yet the relationship is perfect</td></tr>
<tr><td>which one is the cause</td><td>ice cream sales and forest fires: both caused by the heat</td></tr>
<tr><td>whether it is a coincidence</td><td>two series with a trend always seem to be related</td></tr>
<tr><td>whether it stays like this in a crisis</td><td>correlations of shares usually rise in a panic</td></tr></table>`],
      ['sc-prac', 'In practice', 'How is it done in practice? A pension fund checks a manager', T`
<ol class="steps">
<li><b>Data</b><span class="who">analyst</span><p>Monthly returns after fees, at least five years, beside them the benchmark. Missing months are asked for, not filled in with zero.</p></li>
<li><b>Chart first</b><p>Histogram, scatter plot against the benchmark. Is there a point that decides everything?</p></li>
<li><b>Four questions</b><p>Mean and median; standard deviation and downside deviation; skewness and kurtosis; correlation with the present portfolio.</p></li>
<li><b>Check of smoothing</b><p>Are neighbouring months related? If yes, yearly risk is larger than the square root rule says.</p></li>
<li><b>What is missing from the sample?</b><p>Did the period include a crisis? If not, a stress test is made: what would the strategy have lost in 2008 or in March 2020?</p></li>
<li><b>Discussion</b><span class="who">investment committee</span><p>The report has a separate line: “What we do not see in these data”.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { pct: vizPct, calm: vizCalm, scale: vizScale, out: vizOut },
    qa: [
      ['Why is standard deviation alone misleading for a fund that sells options?', 'Such a fund has many small gains and rare, huge losses. In a calm sample its standard deviation is low, and its return per unit of risk is excellent. The risk is in the third and fourth moments: strongly negative skewness and a fat left tail. If the sample contained no crisis, not even these show it, so a stress test is also necessary.', ['many small gains, rare huge losses', 'negative skewness, fat tail', 'crisis missing from the sample', 'stress test']],
      ['Why do we divide the sample variance by n − 1?', 'We measure deviations from the sample mean, which was calculated from the same data, so the points are closer to it than to the true mean. Dividing by n would therefore underestimate the variance on average. The deviations add up to zero, so only n − 1 are free. Dividing by n − 1 makes the estimator unbiased.', ['mean from the same sample', 'underestimation', 'n − 1 free deviations', 'unbiased']],
      ['Does zero correlation mean independence?', 'No. Correlation measures only linear relationships. If y = x² and x is symmetric around zero, the correlation is zero, although x determines y perfectly. The other direction is true: independent variables have a correlation of zero. For jointly normal variables, as an exception, zero correlation also means independence.', ['only linear', 'counterexample x²', 'independence implies zero']],
      ['When does the square root of time rule fail?', 'The rule adds variances, which is only correct if returns of the different periods are uncorrelated. If consecutive returns are positively correlated, for example because an asset is valued rarely and with estimates, the covariances are also positive, and yearly risk is higher than the rule says. For reversing returns it is lower.', ['uncorrelated periods', 'smoothed valuations', 'underestimated risk']],
      ['What should be done with an outlier?', 'First its cause must be found. A typing error should be corrected or left out. If it is a true observation, it must be kept, since for risk it is the most informative one. For the centre a robust measure can be used beside the mean, such as the median, the trimmed or the winsorized mean, and the results should be shown with and without it.', ['find the cause', 'error or real', 'robust measures', 'report both ways']],
    ],
    probs: [
      ['Location', 'Ten yearly returns (%): 12, −8, 5, 18, −15, 7, 3, 10, −2, 20. Mean, median, quartiles?', [
        ['Mean', T`$$\frac{50}{10} = 5.0$$`],
        ['In order', '−15, −8, −2, 3, 5, 7, 10, 12, 18, 20'],
        ['Median', T`$$\frac{5 + 7}{2} = 6.0$$`],
        ['Quartiles', T`$$L_1 = 11\cdot 0.25 = 2.75:\ -8 + 0.75\cdot 6 = -3.5$$ $$L_3 = 8.25:\ 12 + 0.25\cdot 6 = 13.5$$`],
        ['Interquartile range', T`$$13.5 - (-3.5) = 17$$`]]],
      ['Dispersion', 'The same data. MAD, standard deviation, semi-deviation, downside deviation with a 3% target, coefficient of variation?', [
        ['MAD', T`$$\frac{7 + 13 + 0 + 13 + 20 + 2 + 2 + 5 + 7 + 15}{10} = 8.4$$`],
        ['Standard deviation', T`$$\sqrt{\frac{1094}{9}} = 11.03$$`],
        ['Semi-deviation', T`$$\sqrt{\frac{2^2 + 7^2 + 13^2 + 20^2}{9}} = \sqrt{\frac{622}{9}} = 8.31$$`],
        ['Target 3', T`$$\sqrt{\frac{5^2 + 11^2 + 18^2}{9}} = \sqrt{\frac{470}{9}} = 7.23$$`],
        ['Coefficient of variation', T`$$\frac{11.03}{5} = 2.21$$`]]],
      ['Co-movement', 'The index in the same years: 10, −6, 4, 15, −12, 8, 1, 9, 0, 13 (mean 4.2, standard deviation 8.56). The covariance is 93.0. What is the correlation, and what does it mean?', [
        ['Correlation', T`$$\frac{93.0}{11.03\cdot 8.56} = 0.985$$`],
        ['Meaning', 'The fund follows the index almost perfectly, only with larger swings: 11.03/8.56 = 1.29 times.'],
        ['Consequence', 'The client should ask whether a cheap index fund would not be enough.']]],
      ['Time scale', 'Daily standard deviation is 1%. How much is it for a year of 252 days, and for a week of 5 days?', [
        ['Year', T`$$1\%\cdot\sqrt{252} = 15.87\%$$`],
        ['Week', T`$$1\%\cdot\sqrt 5 = 2.24\%$$`],
        ['Condition', 'Daily returns must be uncorrelated, with the same variance.']]],
      ['Correlation from covariance', 'Standard deviations 12% and 6%, covariance −36 (in squared percent). Correlation?', [
        ['Calculation', T`$$\frac{-36}{12\cdot 6} = -0.5$$`]]],
    ],
    mcq: [
      ['Negative skewness typically means:', ['symmetry', 'many small losses, rare large gains', 'many small gains, rare large losses'], 2, 'A long left tail.'],
      ['Standard deviation 10%, mean 5%. Coefficient of variation:', ['0.5', '2', '50'], 1, 's divided by the mean.'],
      ['Zero correlation means:', ['no linear relationship', 'independence', 'no relationship at all'], 0, 'A non-linear one may exist.'],
      ['One extreme value is added. Which changes the least?', ['Mean', 'Standard deviation', 'Median'], 2, 'It depends only on the order.'],
      ['Place of the 40th percentile with n = 9:', ['3.6', '4.0', '4.4'], 1, '10 · 0.40.'],
      ['In a winsorized mean the extremes are:', ['deleted', 'replaced by the nearest value kept', 'counted twice'], 1, 'Deleting is trimming.'],
      ['Sum of deviations from the mean:', ['always zero', 'always positive', 'the variance'], 0, 'This is why only n − 1 are free.'],
      ['Denominator of the target downside deviation:', ['number of values below target', 'total number of observations minus 1', 'the target'], 1, 'Only the numerator is filtered.'],
      ['Excess kurtosis is +4. Compared with the normal distribution, extreme values are:', ['more frequent', 'less frequent', 'equally frequent'], 0, 'Fat tail.'],
      ['Monthly standard deviation 3%, independent months. Yearly:', ['36%', '10.4%', '9%'], 1, '3% · √12.'],
      ['Positive autocorrelation makes the square root rule:', ['overestimate risk', 'underestimate risk', 'exact'], 1, 'Positive covariances are missing from it.'],
      ['Covariance is hard to interpret because:', ['it depends on the units', 'it has no sign', 'it is always between −1 and 1'], 0, 'This is why it is divided by the two standard deviations.'],
    ],
    sum: {
      formulas: [['place of a percentile', T`$(n + 1)\dfrac{p}{100}$`, 'then interpolate'], ['swing around the mean', T`$\sqrt{\dfrac{\sum(x_i - \bar x)^2}{n - 1}}$`, 'n for a population'], ['only the bad side', T`$\sqrt{\dfrac{\sum_{x_i\lt B}(x_i - B)^2}{n - 1}}$`, 'the denominator has all data'], ['risk per unit of return', T`$s/\bar x$`, 'positive mean'], ['strength of co-movement', T`$\dfrac{s_{xy}}{s_xs_y}$`, 'between −1 and 1'], ['risk over a longer time', T`$\sigma\sqrt T$`, 'no autocorrelation']],
      mistakes: [['Dividing downside deviation by the number of bad years.', 'All observations count: n − 1.'], ['Forgetting to put the data in order.', 'Median and percentile need ordered data.'], ['Comparing covariances of different pairs.', 'Compare correlations.'], ['Forgetting to subtract 3.', 'Excess kurtosis is relative to the normal distribution.']],
      terms: [['interquartile range', 'spread of the middle half'], ['mean absolute deviation', 'average distance from the mean'], ['downside deviation', 'dispersion below a target'], ['coefficient of variation', 'risk per unit of return'], ['skewness', 'direction of the long tail'], ['excess kurtosis', 'thickness of the tails']],
      goals: [['Location and dispersion', '<a href="#sc-loc">Part 1</a>, <a href="#sc-disp">Part 2</a>, T2, T5, P1–P2'], ['Skewness and kurtosis', '<a href="#sc-shape">Part 3</a>, T1'], ['Covariance and correlation', '<a href="#sc-co">Part 4</a>, T3, P3, P5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. Its 2026 counterpart: <a href="#/cfa1/statistics">Statistical Measures of Asset Returns</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { x: ['Observation', 'One return in the sample.'], xb: ['Sample mean', ''], s: ['Standard deviation', 'Typical distance from the mean.'], n: ['Number of observations', ''], sxy: ['Covariance', ''], r: ['Correlation', 'Between −1 and 1.'], L: ['Place in the order', ''], Q: ['Quartile', 'Q₁: a quarter of the data is below it, Q₃: three quarters.'], B: ['Target return', 'The minimum acceptable return.'], y: ['Observation of the other series', ''] },
    symbols: [[T`\bar x`, 'xb'], ['x_i', 'x'], ['y_i', 'y'], ['s_{xy}', 'sxy'], [/(?<![A-Za-z\\])s_[xyB]/, 's'], ['Q_1', 'Q'], ['Q_3', 'Q'], ['B', 'B'], ['L', 'L'], ['n', 'n']],
    terms: [['autocorrelation', 'The relationship of a series with its own earlier values.'], ['stress test', 'Calculating what the portfolio would lose in an extreme situation.'], ['robust', 'Not sensitive to a few extreme values.'], ['unbiased', 'Correct on average, over many samples.'], ['semi-deviation', 'Dispersion of the values below the mean.'], ['histogram', 'A column chart showing how many data fall into each interval.']],
  });
})();
