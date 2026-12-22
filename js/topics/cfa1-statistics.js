/* CFA Level I · Quantitative Methods · Reading 3: Statistical Measures of Asset Returns
   Follows the objectives of the 2026 reading. All explanations, data and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table, rng, normal, normPdf, normCdf } = KT.tools;
  const FUND = [2.1, -1.4, 3.0, 0.8, 2.1, -6.2, 1.5, 4.4, -0.6, 2.3];
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const quant = (s, p) => { const L = (s.length + 1) * p, i = Math.min(Math.max(Math.floor(L), 1), s.length); return s[i - 1] + (i < s.length ? (L - i) * (s[i] - s[i - 1]) : 0); };
  const stat = a => { const m = mean(a), n = a.length, ss = a.reduce((s, x) => s + (x - m) ** 2, 0), sd = Math.sqrt(ss / (n - 1)); return { m, ss, sd, mad: a.reduce((s, x) => s + Math.abs(x - m), 0) / n }; };

  function vizCenter(root) {
    const f = frame(root, 'One bad month and five measures of the centre', 'The ten monthly returns of the fund, with the crash month under your control. The dots are the months.');
    const w = slider(f.ctr, { label: 'Return in the crash month', min: -30, max: 2, step: 0.2, value: -6.2, format: v => n1(v) + '%' }, upd);
    function upd() {
      const a = FUND.map(x => x === -6.2 ? w.value : x), s = [...a].sort((x, y) => x - y), m = mean(a), med = quant(s, 0.5), inner = s.slice(1, -1), tr = mean(inner), wi = mean([s[1], ...inner, s[8]]), q1 = quant(s, 0.25), q3 = quant(s, 0.75);
      const lo = Math.min(-8, s[0] - 1);
      draw(f.plot, { height: 260, autoFit: false, x: { domain: [lo, 6], label: 'Monthly return (%)', format: an, ticks: 8 }, y: { domain: [0, 3], label: '', format: () => '' },
        legend: [{ label: 'Months', color: C1, point: true }, { label: 'Box: middle half', color: C3 }, { label: 'Median', color: C4 }, { label: 'Mean', color: C2 }],
        series: [{ type: 'segment', from: [s[0], 2], to: [q1, 2], color: MUTED }, { type: 'segment', from: [q3, 2], to: [s[9], 2], color: MUTED },
          { type: 'line', data: [[q1, 1.6], [q3, 1.6], [q3, 2.4], [q1, 2.4], [q1, 1.6]], color: C3, width: 2.5, hover: false }, { type: 'segment', from: [med, 1.6], to: [med, 2.4], color: C4, width: 3 }, { type: 'segment', from: [m, 0.3], to: [m, 2.7], color: C2, width: 2.5 },
          { type: 'points', data: a.map(x => [x, 0.8]), color: C1, r: 5, opacity: 0.75, name: 'Month' }],
        tooltip: p => `Return: ${n1(p[0])}%` });
      f.out.innerHTML = `<span>Mean: <b>${n2(m)}%</b></span><span>Median: <b>${n2(med)}%</b></span><span>Trimmed: <b>${n2(tr)}%</b></span><span>Winsorized: <b>${n2(wi)}%</b></span>`;
      explain(f.calc, [
        ['The mean uses every number, so the crash month enters with full force:', T`\bar X = \frac{${F(a.reduce((x, y) => x + y, 0), 1)}}{10} = ${F(m)}`],
        ['The median looks only at the middle of the ordered list, here the 5th and 6th values:', T`\frac{${F(s[4], 1)} + ${F(s[5], 1)}}{2} = ${F(med)}`],
        ['The trimmed mean drops the lowest and the highest value and averages the other eight:', T`\frac{${F(inner.reduce((x, y) => x + y, 0), 1)}}{8} = ${F(tr)}`],
        ['The winsorized mean replaces them by their neighbours and still divides by ten:', T`\frac{${F(inner.reduce((x, y) => x + y, 0), 1)} + ${FPs(s[1])} + ${FPs(s[8])}}{10} = ${F(wi)}`],
        ['Move the slider to −30%: only the mean follows. The other three stop caring once the month is the worst one anyway.', null],
      ]);
    }
    upd();
  }
  const FPs = v => v < 0 ? `(${F(v, 1)})` : F(v, 1);

  function vizDisp(root) {
    const f = frame(root, 'Which deviations count as risk?', 'Each bar is one month’s squared distance from the target. Months above the target count as zero.');
    const t = slider(f.ctr, { label: 'Target return per month', min: -2, max: 4, step: 0.1, value: 0, format: v => n1(v) + '%' }, upd);
    function upd() {
      const d = FUND.map(x => Math.min(x - t.value, 0)), sq = d.map(x => x * x), S = sq.reduce((a, b) => a + b, 0), mx = Math.max(...sq, 0.01), st = stat(FUND);
      f.plot.innerHTML = bars(FUND.map((x, i) => ({ label: `Month ${i + 1}: ${n1(x)}%`, w: sq[i] / mx * 100, color: C2, text: n2(sq[i]) })));
      const td = Math.sqrt(S / 9), cnt = d.filter(x => x < 0).length;
      f.out.innerHTML = `<span>Target downside deviation: <b>${n2(td)}%</b></span><span>Standard deviation: <b>${n2(st.sd)}%</b></span><span>Months below target: <b>${cnt}</b></span>`;
      explain(f.calc, [
        [`Only ${cnt} month${cnt === 1 ? '' : 's'} fell below the target. Their squared shortfalls add up to:`, cnt ? T`${d.filter(x => x < 0).map(x => T`(${F(x, 1)})^2`).join(' + ')} = ${F(S)}` : '0'],
        ['We still divide by all ten observations minus one, not by the number of bad months:', T`s_{\text{target}} = \sqrt{\frac{${F(S)}}{10 - 1}} = ${F(td)}\%`],
        ['A higher target makes the same fund look riskier, because more months fail to reach it. That is intended: risk here means missing <i>your</i> target.', null],
      ]);
    }
    upd();
  }

  // density of a standardized gamma variable: mean 0, variance 1, chosen skewness (normal if the skew is 0)
  const lg = x => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; c.forEach(v => { s += v / ++y; }); return -t + Math.log(2.5066282746310005 * s / x); };
  const dens = (z, sk) => { if (Math.abs(sk) < 0.02) return normPdf(z); const s = Math.abs(sk), y = sk < 0 ? -z : z, k = 4 / (s * s), th = s / 2, x = y + k * th; return x <= 0 ? 0 : Math.exp((k - 1) * Math.log(x) - x / th - lg(k) - k * Math.log(th)); };
  function vizSkew(root) {
    const f = frame(root, 'Pull the tail and watch the three centres separate', 'Mean return 6%, standard deviation 15% in every setting. Only the shape changes.');
    const s = slider(f.ctr, { label: 'Skewness', min: -1.5, max: 1.5, step: 0.05, value: -0.9, format: n2 }, upd);
    function upd() {
      const sk = s.value, zs = linspace(-4.5, 4.5, 300), d = zs.map(z => dens(z, sk)), X = z => 0.06 + 0.15 * z; let cum = 0, med = 0; for (let i = 0; i < zs.length; i++) { const p = d[i] * 0.03; if (cum + p >= 0.5) { med = zs[i] + 0.03 * ((0.5 - cum) / p - 0.5); break; } cum += p; }
      const mode = -sk / 2 + 0, md = Math.abs(sk) < 0.02 ? 0 : mode; if (Math.abs(sk) < 0.02) med = 0;
      const pts = zs.map((z, i) => [X(z), d[i]]).filter(p => p[0] > -0.6 && p[0] < 0.72), at = z => [X(z), dens(z, sk)];
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [-0.55, 0.65], label: 'Yearly return', format: ap, ticks: 8 }, y: { domain: [0, Math.max(...d) * 1.15], label: 'Density', format: () => '' },
        legend: [{ label: 'Distribution', color: C1 }, { label: 'Mode', color: C3, point: true }, { label: 'Median', color: C4, point: true }, { label: 'Mean', color: C2, point: true }],
        series: [{ type: 'area', data: pts, color: C1, opacity: 0.15 }, { type: 'line', data: pts, color: C1, width: 3, name: 'Density' }, { type: 'segment', from: [X(0), 0], to: at(0), color: C2, width: 2 }, { type: 'segment', from: [X(med), 0], to: at(med), color: C4, width: 2 }, { type: 'segment', from: [X(md), 0], to: at(md), color: C3, width: 2 },
          { type: 'points', data: [at(md)], color: C3, r: 6, name: 'Mode' }, { type: 'points', data: [at(med)], color: C4, r: 6, name: 'Median' }, { type: 'points', data: [at(0)], color: C2, r: 6, name: 'Mean' }] });
      const loss = zs.reduce((a, z, i) => a + (X(z) < -0.3 ? d[i] * 0.03 : 0), 0);
      f.out.innerHTML = `<span>Mode: <b>${p1(X(md))}</b></span><span>Median: <b>${p1(X(med))}</b></span><span>Mean: <b>6.0%</b></span><span>Chance of losing more than 30%: <b>${p2(loss)}</b></span>`;
      explain(f.calc, [
        [sk < -0.02 ? 'Negative skew: rare large losses pull the mean to the left, away from the typical year.' : sk > 0.02 ? 'Positive skew: rare large gains pull the mean to the right, above the typical year.' : 'No skew: the three measures are the same number.', Math.abs(sk) < 0.02 ? T`\text{mode} = \text{median} = \text{mean}` : T`${sk < 0 ? T`\text{mean } ${P(0.06, 1)} \lt \text{median } ${P(X(med), 1)} \lt \text{mode } ${P(X(md), 1)}` : T`\text{mode } ${P(X(md), 1)} \lt \text{median } ${P(X(med), 1)} \lt \text{mean } ${P(0.06, 1)}`}`],
        ['The mean and the standard deviation never moved. Someone who looks only at these two would call all the settings equally risky, yet the chance of a very bad year changes several times over.', null],
      ]);
    }
    upd();
  }

  function vizKurt(root) {
    const f = frame(root, 'Same volatility, different tails', 'A calm market most days and a stormy one on a few days. Both curves have the same mean and the same standard deviation.');
    const w = slider(f.ctr, { label: 'Share of stormy days', min: 0.01, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Storm volatility / calm volatility', min: 1, max: 5, step: 0.25, value: 3, format: n2 }, upd);
    function upd() {
      const a = 1 / Math.sqrt((1 - w.value) + w.value * k.value ** 2), b = a * k.value, g = z => (1 - w.value) * normPdf(z / a) / a + w.value * normPdf(z / b) / b;
      const K = 3 * ((1 - w.value) * a ** 4 + w.value * b ** 4), xs = linspace(-5, 5, 200), tail = q => 2 * ((1 - w.value) * normCdf(-q / a) + w.value * normCdf(-q / b));
      draw(f.plot, { height: 330, x: { domain: [-5, 5], label: 'Distance from the mean, in standard deviations', format: an, ticks: 10 }, y: { domain: [0, Math.max(g(0), 0.4) * 1.08], label: 'Density', format: () => '' },
        legend: [{ label: 'Two kinds of days', color: C1 }, { label: 'Normal distribution', color: C2 }],
        series: [{ type: 'line', data: xs.map(x => [x, normPdf(x)]), color: C2, dash: '6 5', width: 2.5, name: 'Normal' }, { type: 'line', data: xs.map(x => [x, g(x)]), color: C1, width: 3, name: 'Two kinds of days' }] });
      const t3 = tail(3), n3p = 2 * normCdf(-3), t4 = tail(4), n4p = 2 * normCdf(-4);
      const row = (q, x, y) => [`more than ${q} standard deviations`, `${(x * 100).toFixed(3)}%`, `${(y * 100).toFixed(3)}%`, `${n1(x / y)} times`];
      const box = document.createElement('div'); box.innerHTML = table(['Chance of a move of', 'Two kinds of days', 'Normal', 'Ratio'], [row(1, tail(1), 2 * normCdf(-1)), row(3, t3, n3p), row(4, t4, n4p)]); f.plot.appendChild(box);
      f.out.innerHTML = `<span>Kurtosis: <b>${n2(K)}</b></span><span>Excess kurtosis: <b>${n2(K - 3)}</b></span>`;
      explain(f.calc, [
        ['The calm and stormy volatilities are set so that the total variance is always 1:', T`${F(1 - w.value)}\cdot ${F(a, 3)}^2 + ${F(w.value)}\cdot ${F(b, 3)}^2 = 1`],
        ['The fourth power gives storms much more weight than the square does. The factor 3 is the kurtosis of a normal distribution:', T`3\big(${F(1 - w.value)}\cdot ${F(a, 3)}^4 + ${F(w.value)}\cdot ${F(b, 3)}^4\big) = ${F(K)}`],
        [K < 3.005 ? 'When both kinds of days have the same volatility, the result is the normal distribution.' : `Look at the table: moves beyond one standard deviation are ${tail(1) < 2 * normCdf(-1) ? 'rarer' : 'more frequent'} than under the normal, but moves beyond four are ${n0(t4 / n4p)} times as frequent. This is the typical pattern of real daily returns.`, null],
      ]);
    }
    upd();
  }

  function vizCorr(root) {
    const f = frame(root, 'What a correlation sees, and what it misses', 'Sixty months of two made-up assets. Set the true relationship, then add one extreme month or a curved relationship.');
    const r = slider(f.ctr, { label: 'Linear relationship', min: -1, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    const o = slider(f.ctr, { label: 'Size of one extreme month', min: 0, max: 12, step: 0.5, value: 0, format: n1 }, upd);
    const q = slider(f.ctr, { label: 'Curvature', min: 0, max: 1, step: 0.05, value: 0, format: n2 }, upd);
    const g = rng(11), Z = Array.from({ length: 60 }, () => [normal(g), normal(g)]);
    function upd() {
      const pts = Z.map(([a, b]) => [a, (1 - q.value) * (r.value * a + Math.sqrt(1 - r.value ** 2) * b) + q.value * (a * a - 1) * 1.2]), ex = o.value > 0 ? [[o.value, o.value]] : [], all = pts.concat(ex);
      const mx = mean(all.map(p => p[0])), my = mean(all.map(p => p[1])), n = all.length, cov = all.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / (n - 1), sx = Math.sqrt(all.reduce((s, p) => s + (p[0] - mx) ** 2, 0) / (n - 1)), sy = Math.sqrt(all.reduce((s, p) => s + (p[1] - my) ** 2, 0) / (n - 1)), rho = cov / sx / sy;
      draw(f.plot, { height: 350, x: { domain: [-3.5, 3.5], label: 'Return of asset X (%)', format: an }, y: { domain: [-3.5, 3.5], label: 'Return of asset Y (%)', format: an },
        series: [{ type: 'hline', value: my }, { type: 'vline', value: mx }, { type: 'points', data: pts, color: C1, r: 4.5, opacity: 0.8, name: 'Month' }, ...(ex.length ? [{ type: 'points', data: ex, color: C2, r: 7, name: 'Extreme month' }] : [])] });
      f.out.innerHTML = `<span>Measured correlation: <b>${n2(rho)}</b></span><span>Covariance: <b>${n2(cov)}</b></span>`;
      explain(f.calc, [
        ['The covariance is the average product of the two deviations. Points in the upper right and lower left quarters add to it, the others reduce it:', T`s_{XY} = ${F(cov, 3)}`],
        ['Dividing by the two standard deviations removes the units:', T`r_{XY} = \frac{${F(cov, 3)}}{${F(sx, 3)}\cdot ${F(sy, 3)}} = ${F(rho)}`],
        [o.value > 5 ? 'One month out of sixty-one now shapes the result. Always look at the picture before you trust the number.' : q.value > 0.7 ? 'X clearly tells us something about Y: at both ends Y is high. The correlation is weak, because the relationship is not a straight line.' : 'Set the linear relationship to 0, then raise the extreme month to 12. A “strong” correlation appears out of a single point.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/statistics',
    kicker: 'CFA Level I · Quantitative Methods · Reading 3',
    title: 'Statistical Measures of Asset Returns',
    lead: 'Ten years of monthly returns are 120 numbers, and nobody can think about 120 numbers at once. This chapter compresses them into a few: where the centre is, how widely the values spread, which way the tail points, how fat it is, and whether two assets move together. For each measure we also ask what it hides.',
    tex: T`s = \sqrt{\frac{\sum_{i=1}^{n}(\htmlClass{c-beta}{X_i} - \htmlClass{c-prem}{\bar X})^2}{n - 1}}`,
    legend: [['c-beta', 'each return'], ['c-prem', 'the centre']],
    story: [
      ['st-center', '<circle cx="24" cy="44" r="5" fill="currentColor"/><circle cx="44" cy="44" r="5" fill="currentColor"/><circle cx="58" cy="44" r="5" fill="currentColor"/><circle cx="70" cy="44" r="5" fill="currentColor"/><circle cx="102" cy="44" r="5" fill="currentColor"/><path d="M58 8 V34" stroke="var(--hero-accent)" stroke-width="4"/>', 'Centre', 'What is typical?'],
      ['st-disp', '<path d="M10 32 H110" stroke="currentColor" stroke-width="3"/><path d="M20 22 L10 32 L20 42 M100 22 L110 32 L100 42" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="7" fill="var(--hero-accent)"/>', 'Spread', 'How far from it?'],
      ['st-shape', '<path d="M6 56 C40 54 62 50 78 14 C88 -2 98 52 114 56" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 56 H50" stroke="var(--hero-accent)" stroke-width="5"/>', 'Shape', 'Where is the danger?'],
      ['st-corr', '<circle cx="20" cy="50" r="4" fill="currentColor"/><circle cx="36" cy="38" r="4" fill="currentColor"/><circle cx="50" cy="42" r="4" fill="currentColor"/><circle cx="66" cy="26" r="4" fill="currentColor"/><circle cx="84" cy="24" r="4" fill="currentColor"/><circle cx="100" cy="10" r="4" fill="currentColor"/><path d="M12 54 L110 8" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="6 4"/>', 'Together', 'Do two assets move alike?'],
    ],
    secs: [
      ['st-theory', 'Theory', 'Theory: what does a summary number leave out?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Population and sample</b><p>The population is everything we would like to know about, the sample is the part we have seen. Past returns are a sample. The future returns we care about belong to the population.</p></div>
<div><b>Parameter and statistic</b><p>A parameter describes the population ($\mu$, $\sigma$) and is normally unknown. A statistic is calculated from the sample ($\bar X$, $s$) and estimates it.</p></div>
<div><b>Distribution</b><p>A list of possible values and how often each occurs. Every measure in this chapter describes one feature of it.</p></div>
<div><b>Deviation</b><p>The distance of one observation from the centre, with its sign. The deviations from the mean always add up to zero.</p></div>
<div><b>Outlier</b><p>A value far from the rest. It can be a typing error, or the most important day of the decade.</p></div>
<div><b>Quantile</b><p>A value that a given share of the data does not exceed. The 5% quantile of returns is a bad result that happens one time in twenty.</p></div>
<div><b>Moments</b><p>Averages of the first, second, third and fourth power of the deviations. They lead to the mean, variance, skewness and kurtosis.</p></div>
<div><b>Normal distribution</b><p>The symmetric bell curve, fully described by its mean and standard deviation. It serves as the ruler against which we measure real returns.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p><b>Karl Pearson</b> introduced the terms standard deviation, skewness and kurtosis between 1893 and 1905, and gave the correlation coefficient the form we use today. Pearson was measuring crabs and heredity, not markets. In 1963 <b>Benoit Mandelbrot</b> showed on cotton prices that extreme price changes are much more frequent than the bell curve allows, and <b>Eugene Fama</b> soon found the same for shares. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: each power looks at something else</h3>
<p>Take the deviations from the mean. The <b>first</b> power adds up to zero, so it tells us nothing. The <b>second</b> power makes everything positive and shows how wide the spread is. The <b>third</b> keeps the sign, so it shows which side has the larger deviations. The <b>fourth</b> is positive again and gives enormous weight to the farthest points, so it shows how heavy the tails are.</p>
<div class="callout"><b>Compare:</b> a deviation of 1 and one of 10. Squared they are 1 and 100. To the fourth power they are 1 and 10,000. One extreme day can decide the kurtosis of a whole year.</div>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The past resembles the future.</b> Every statistic here describes what has already happened. It is useful for a decision only if the conditions stay similar.</p>
<p><b>2. All observations come from the same distribution.</b> If the fund changed its strategy halfway, the average of the two halves describes neither.</p>
<p><b>3. Upside and downside count equally in the standard deviation.</b> For a symmetric distribution this does no harm. For options, credit and many hedge fund strategies it misleads.</p>
<p><b>4. Correlation assumes a straight line.</b> It measures how closely the points lie around a line, not whether a relationship exists.</p>
</div>`],
      ['st-center', 'Centre and location', 'Where is the centre?', T`
<p>We will work with ten monthly returns of one fund throughout the chapter (in percent):</p>
<div class="fcard wide"><p>2.1, −1.4, 3.0, 0.8, 2.1, −6.2, 1.5, 4.4, −0.6, 2.3</p></div>
<table class="t"><tr><th>Measure</th><th>How it is found</th><th>Here</th><th>When it is useful</th></tr>
<tr><td><b>Arithmetic mean</b></td><td>sum divided by the number of values</td><td>0.80</td><td>uses all the data, sensitive to outliers</td></tr>
<tr><td><b>Median</b></td><td>middle of the ordered list; with an even number, the average of the two middle values</td><td>1.80</td><td>the typical value when there are outliers</td></tr>
<tr><td><b>Mode</b></td><td>the most frequent value</td><td>2.1</td><td>categories; for returns use the <b>modal interval</b></td></tr>
<tr><td><b>Trimmed mean</b></td><td>drop a percentage at both ends, average the rest</td><td>1.23 (20% trimmed)</td><td>extreme values are probably errors</td></tr>
<tr><td><b>Winsorized mean</b></td><td>replace the extremes by a limit value, average all</td><td>1.14 (80% winsorized)</td><td>keep the sample size, limit the influence</td></tr></table>
<p>The mean is less than half of the median, and one single month is responsible. Neither is wrong. The mean tells us how much money the fund makes on average, and the crash belongs to that. The median tells us what an ordinary month looks like.</p>
<viz center>
<div class="box warn"><p><b>Read the percentage carefully.</b> A 20% <b>trimmed</b> mean drops 10% at each end. An 80% <b>winsorized</b> mean keeps the middle 80% and replaces 10% at each end. The two names count from opposite sides.</p></div>
<h3>Quantiles: location instead of centre</h3>
<p>Quartiles cut the ordered data into four equal parts, quintiles into five, deciles into ten, percentiles into a hundred. The position of the $y$-th percentile in an ordered list of $n$ values is</p>
$$L_y = (n + 1)\frac{y}{100}$$
<p>For the first quartile of our fund $L = 11\cdot 0.25 = 2.75$. The ordered list starts −6.2, −1.4, −0.6. We go three quarters of the way from the 2nd to the 3rd value:</p>
$$Q_1 = -1.4 + 0.75\cdot\big(-0.6 - (-1.4)\big) = -0.80$$
<p>In the same way $Q_3 = 2.475$. The <b>interquartile range</b> $Q_3 - Q_1 = 3.275$ contains the middle half of the months. The <b>box and whisker plot</b> draws exactly this: a box from $Q_1$ to $Q_3$ with a line at the median, and whiskers out to the extremes. A whisker much longer on one side is a first sign of outliers there.</p>
<p><b>Where are quantiles used?</b> Fund rankings (“top quartile”), sorting shares into deciles by size or price ratio, and value at risk, which is simply a low quantile of the profit distribution.</p>`],
      ['st-disp', 'Dispersion', 'How wide is the spread?', T`
<p>Two funds with the same mean are not the same investment if one of them varies five times as much. In finance the centre stands for reward, and dispersion is the first measure of risk.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Range</span>$$X_{\max} - X_{\min}$$<p class="small">Fast, but uses only two values.</p></div>
<div class="fcard"><span class="flabel">Mean absolute deviation</span>$$MAD = \frac{\sum|X_i - \bar X|}{n}$$<p class="small">The average distance from the mean.</p></div>
<div class="fcard"><span class="flabel">Sample variance</span>$$s^2 = \frac{\sum (X_i - \bar X)^2}{n - 1}$$<p class="small">In squared percent, hard to picture.</p></div>
<div class="fcard"><span class="flabel">Sample standard deviation</span>$$s = \sqrt{s^2}$$<p class="small">Back in percent: comparable with the mean.</p></div>
</div>
<ol class="steps">
<li><b>Deviations from the mean of 0.8</b><p>1.3, −2.2, 2.2, 0, 1.3, −7.0, 0.7, 3.6, −1.4, 1.5. They add up to zero, as they must.</p></li>
<li><b>MAD</b><p>Drop the signs, add, divide by 10.</p>$$MAD = \frac{21.2}{10} = 2.12\%$$</li>
<li><b>Variance</b><p>Square, add, divide by 9.</p>$$s^2 = \frac{79.72}{9} = 8.86$$</li>
<li><b>Standard deviation</b>$$s = \sqrt{8.86} = 2.98\%$$<p>It is larger than the MAD, because squaring gives the −7.0 extra weight. The standard deviation is never smaller than the MAD (when both are divided by the same number).</p></li>
</ol>
<details class="derive"><summary>Why divide by n − 1 and not by n?</summary>
<p>We would like to measure distances from the true mean $\mu$, but we do not know it. We use $\bar X$, which was calculated from the same data and therefore lies in the middle of exactly these points. The sum of squares is smallest around $\bar X$:</p>
$$\sum (X_i - \mu)^2 = \sum (X_i - \bar X)^2 + n(\bar X - \mu)^2$$
<p>So the sum around $\bar X$ is always a little too small. On average the missing term is exactly one variance, $n\cdot\frac{\sigma^2}{n} = \sigma^2$, which means</p>
$$E\Big[\sum (X_i - \bar X)^2\Big] = n\sigma^2 - \sigma^2 = (n-1)\sigma^2$$
<p>Dividing by $n - 1$ makes the estimate right on average (<b>unbiased</b>). One way to see it: once the mean is known, only $n-1$ deviations are free, because the last one must bring the sum to zero.</p></details>
<h3>Relative dispersion</h3>
<p>Is a standard deviation of 3% large? For a money market fund it is, for a technology share it is not. The <b>coefficient of variation</b> divides by the mean and shows how much risk comes with one unit of return:</p>
$$CV = \frac{s}{\bar X} = \frac{2.98}{0.80} = 3.72$$
<p>Lower is better. The measure has no units, so it can compare very different assets. It breaks down when the mean is close to zero or negative.</p>
<h3>Downside risk</h3>
<p>No investor complains about a +4.4% month, yet the standard deviation counts it as risk. The <b>target downside deviation</b> (target semideviation) only looks at results below a target $B$:</p>
$$s_{\text{target}} = \sqrt{\sum_{X_i \le B}\frac{(X_i - B)^2}{n - 1}}$$
<p>For our fund with a target of 0% three months count: $1.4^2 + 6.2^2 + 0.6^2 = 40.76$, so $s_{\text{target}} = \sqrt{40.76/9} = 2.13\%$.</p>
<viz disp>
<div class="box warn"><p><b>Common trap:</b> the denominator is the <b>full</b> sample size minus one, not the number of observations below the target. Dividing by 2 instead of 9 would give 4.5% and more than double the risk.</p></div>`],
      ['st-shape', 'Skewness and kurtosis', 'What shape are the tails?', T`
<h3>Skewness: which side has the long tail?</h3>
<p>For large samples skewness is approximately the average cubed deviation, measured in standard deviations:</p>
$$\text{skewness} \approx \frac{1}{n}\cdot\frac{\sum (X_i - \bar X)^3}{s^3}$$
<p>The cube keeps the sign, so the side with the larger deviations wins. Our fund has −1.10: the crash month outweighs all the good months.</p>
<div class="compare">
<div><b>Negative skew (long left tail)</b><p>Many small gains, rare large losses. Mean &lt; median &lt; mode. Examples: writing options, lending to weak borrowers, the carry trade.</p></div>
<div><b>Positive skew (long right tail)</b><p>Many small losses, rare large gains. Mode &lt; median &lt; mean. Examples: buying options, venture capital, a lottery ticket.</p></div>
</div>
<div class="box key"><p><b>Memory aid:</b> the mean runs after the tail. The median always stays between the mean and the mode (for a distribution with one peak). As a rough guide, sample skewness above 0.5 in absolute value is considered large.</p></div>
<viz skew>
<h3>Kurtosis: how often do extremes happen?</h3>
$$\text{kurtosis} \approx \frac{1}{n}\cdot\frac{\sum (X_i - \bar X)^4}{s^4}, \qquad \text{excess kurtosis} = \text{kurtosis} - 3$$
<p>Every normal distribution has a kurtosis of 3, so we usually quote the <b>excess</b> over 3.</p>
<table class="t"><tr><th>Name</th><th>Excess kurtosis</th><th>What it looks like</th></tr>
<tr><td><b>Leptokurtic</b></td><td>positive</td><td>higher peak <b>and</b> fatter tails: many quiet days, more extreme days than the normal</td></tr>
<tr><td><b>Mesokurtic</b></td><td>zero</td><td>like the normal distribution</td></tr>
<tr><td><b>Platykurtic</b></td><td>negative</td><td>flatter, thin tails, extremes are rarer</td></tr></table>
<viz kurt>
<p><b>Why does a risk manager care so much?</b> Daily share returns are strongly leptokurtic. A risk model that assumes a normal distribution predicts a four standard deviation day about once in 60 years (counting both directions). In real markets such days come every few years. The danger is in the part that the mean and the standard deviation do not describe.</p>
<div class="box"><p><b>A useful summary for the exam:</b> investors like a high mean and <b>positive</b> skewness, and dislike a high variance and a high kurtosis. Negative skew together with high excess kurtosis is the most dangerous combination.</p></div>`],
      ['st-corr', 'Correlation', 'Do two assets move together?', T`
<p>We plot every month as one point: the return of X on the horizontal axis and of Y on the vertical. This is a <b>scatter plot</b>, and it is always the first step, because a picture shows things that no single number can.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Sample covariance</span>$$s_{XY} = \frac{\sum (X_i - \bar X)(Y_i - \bar Y)}{n - 1}$$<p class="small">The sign shows the direction. The size depends on the units, so it says little.</p></div>
<div class="fcard"><span class="flabel">Correlation</span>$$r_{XY} = \frac{s_{XY}}{s_X s_Y}$$<p class="small">Without units, always between −1 and +1.</p></div>
</div>
<p>Example: the variances of two shares are 0.0064 and 0.0100, their covariance is 0.0045. The standard deviations are 8% and 10%, so</p>
$$r = \frac{0.0045}{0.08\cdot 0.10} = 0.56$$
<table class="t"><tr><th>Value</th><th>Meaning</th></tr>
<tr><td>+1</td><td>all points lie on one rising line</td></tr><tr><td>between 0 and 1</td><td>when X is above its mean, Y <i>tends to be</i> above its own mean</td></tr>
<tr><td>0</td><td>no <b>linear</b> relationship. There may still be a curved one</td></tr><tr><td>−1</td><td>all points lie on one falling line</td></tr></table>
<viz corr>
<h3>Four warnings about correlation</h3>
<div class="compare">
<div><b>1. Not a slope</b><p>A correlation of 0.9 does not say that Y moves 0.9% for every 1% of X. The slope also depends on the two standard deviations.</p></div>
<div><b>2. Only straight lines</b><p>A straddle gains when the market moves strongly in either direction. Its correlation with the market is near zero, yet it depends on the market completely.</p></div>
<div><b>3. Outliers</b><p>One extreme month can create a correlation or destroy it. Calculate with and without it, then ask whether the month is information or noise.</p></div>
<div><b>4. Not a cause</b><p>Two series can move together by chance, or because both follow a third one, such as inflation or simply time. This is a <b>spurious correlation</b>.</p></div>
</div>
<h3>How does an analyst look at a new return series?</h3>
<ol class="steps">
<li><b>Plot it first</b><span class="who">analyst</span><p>A line chart over time and a histogram. Data errors, missing days and changes of strategy are visible at once.</p></li>
<li><b>Mean and median together</b><span class="who">analyst</span><p>A large gap between them signals skewness or an error.</p></li>
<li><b>Standard deviation and downside deviation</b><span class="who">risk management</span><p>If the two tell different stories, the losses and the gains are not alike.</p></li>
<li><b>Skewness, kurtosis and the worst days</b><span class="who">risk management</span><p>The list of the ten worst days often says more than any formula. What happened on them?</p></li>
<li><b>Correlation with what we already own</b><span class="who">portfolio manager</span><p>A risky asset can still reduce the risk of the portfolio if it moves differently. How this works is the subject of <a href="#/cfa1/portfolio">Reading 5</a>.</p></li>
</ol>`],
    ],
    viz: { center: vizCenter, disp: vizDisp, skew: vizSkew, kurt: vizKurt, corr: vizCorr },
    qa: [
      ['When is the median a better measure of the typical return than the mean?', 'When the data are skewed or contain outliers. The mean uses the size of every value, so one extreme month can move it far from anything that looks typical. The median uses only the order, so it does not matter whether the worst month was −6% or −30%. Example: the mean of our fund is 0.8%, its median 1.8%, because of one crash month. The limitation is that the median hides exactly this month. An investor who wants to know how much money the fund makes needs the mean, because the crash was paid for with real money.', ['order against size', 'outliers and skewness', 'numerical example', 'the median hides extremes']],
      ['What is the difference between trimming and winsorizing?', 'Both limit the influence of extreme values. A <b>trimmed</b> mean removes a given percentage at both ends and averages what remains, so the number of observations falls. A <b>winsorized</b> mean keeps all observations but sets the extreme ones equal to a cut-off percentile. Winsorizing keeps the information that there was a very bad month, but not how bad it was. Trimming removes the month altogether. Both are reasonable if the extremes are probably errors. In risk management they are dangerous, because the extremes are the subject.', ['remove against replace', 'number of observations', 'suspected errors', 'risk management warning']],
      ['Why is the sample variance divided by n − 1?', T`Because the deviations are measured from the sample mean, not from the true mean. The sample mean lies in the middle of exactly these observations, so the squared distances from it are on average too small. The shortfall is exactly one variance, and dividing by $n-1$ corrects for it. The result is an <b>unbiased</b> estimator: it is right on average over many samples. Another view: after the mean has been used, only $n-1$ deviations are free. With 10 observations the correction is 11%, with 1000 only 0.1%, so it matters mostly in small samples.`, ['distance from the sample mean', 'systematic underestimation', 'unbiased', 'matters in small samples']],
      ['What does the coefficient of variation add to the standard deviation, and when does it fail?', T`It relates risk to reward: $CV = s/\bar X$ is the amount of dispersion per unit of mean return. Because the units cancel, it can compare assets with very different average returns. Example: A has a mean of 6% and a standard deviation of 9% (CV 1.5), B has 11% and 14% (CV 1.27). B is riskier in absolute terms, but takes less risk for each percent of return. It fails when the mean is zero or negative: the ratio explodes or changes sign and has no sensible meaning. It also ignores the risk-free rate, which the Sharpe ratio corrects.`, ['risk per unit of return', 'no units', 'numerical comparison', 'fails near a zero mean']],
      ['Two funds have the same mean and standard deviation. One has a skewness of −1.5 and excess kurtosis of 6, the other has zero for both. Which one would you prefer?', 'Most investors would prefer the second. Negative skewness means that the large deviations are mostly losses, and positive excess kurtosis means that large deviations are more frequent than under a normal distribution. Together they describe a fund that earns small steady gains and occasionally loses a lot. The equal standard deviations hide this, because the standard deviation does not distinguish between sides or between many medium and few huge moves. The first fund would have to offer a higher average return as compensation. A caution: skewness and kurtosis estimated from short samples are very uncertain, because a few days decide them.', ['small gains, rare large losses', 'standard deviation is blind to shape', 'compensation needed', 'estimation error']],
      ['Which part of a leptokurtic distribution is higher than the normal distribution, and which is lower?', 'It is higher in two places: around the mean and in both tails. It is lower in between, at medium distances. In terms of returns: more days with almost no change, more days with very large moves, and fewer days with moderate moves. The common mistake is to say only that the distribution is “more peaked”. For risk the tails matter: the probability of a move beyond four standard deviations can be a hundred times larger than under the normal. This is why value at risk based on the normal distribution is too low at high confidence levels.', ['peak and tails', 'fewer medium moves', 'tail probability', 'consequence for value at risk']],
      ['The correlation between two assets is zero. Are they independent?', T`Not necessarily. Correlation measures only the <b>linear</b> relationship. If Y is high whenever X is far from its mean in either direction, the positive and negative products cancel, and the correlation is close to zero although Y depends strongly on X. A real example is an option straddle and the underlying index. The reverse is always true: independent variables have zero correlation. Only when the two variables are jointly normal does zero correlation also imply independence. In practice this means: draw the scatter plot.`, ['only linear dependence', 'counterexample', 'independence implies zero correlation', 'joint normality']],
      ['Over 20 years, a country’s ice cream sales and its share index have a correlation of 0.95. What would you conclude?', 'At first, only that both grew over time. Two series with a trend almost always show a high correlation, although neither influences the other. This is a <b>spurious correlation</b> caused by a common factor, here time, income or inflation. Even a real relationship would not tell us its direction. The next steps: compare yearly <i>changes</i> instead of levels, look for an economic reason, and test the relationship on data that were not used to find it. If the correlation of the changes is near zero, the original number was an illusion.', ['common trend', 'spurious correlation', 'use changes', 'economic reason and new data']],
    ],
    probs: [
      ['Dispersion', 'The yearly returns of a share were 7, 12, −3, 9, 15 and −4 percent. Find the mean, the MAD, the sample standard deviation and the coefficient of variation.', [
        ['Mean', T`$$\bar X = \frac{7 + 12 - 3 + 9 + 15 - 4}{6} = 6\%$$`],
        ['MAD', T`$$\frac{1 + 6 + 9 + 3 + 9 + 10}{6} = 6.33\%$$`],
        ['Sample standard deviation', T`$$s^2 = \frac{1 + 36 + 81 + 9 + 81 + 100}{5} = 61.6$$$$s = 7.85\%$$`],
        ['Coefficient of variation', T`$$CV = \frac{7.85}{6} = 1.31$$<p>There are 1.31 percentage points of variation for each percentage point of average return. In the calculator: <code>2ND</code> <code>DATA</code> for input, <code>2ND</code> <code>STAT</code> for the results, and read <b>Sx</b>, not σx.</p>`]]],
      ['Downside deviation', 'Use the returns of P1 with a target of 5%. Find the target downside deviation.', [
        ['Which years count?', 'Only −3% and −4% are below 5%.'],
        ['Squared shortfalls', T`$$(-3 - 5)^2 + (-4 - 5)^2 = 64 + 81 = 145$$`],
        ['Divide by n − 1 and take the root', T`$$s_{\text{target}} = \sqrt{\frac{145}{5}} = 5.39\%$$`],
        ['Interpretation', 'The denominator is 5, although only two years were bad. The four good years also carry information: they show that the bad result does not happen every year.']]],
      ['Quantiles', 'Eleven funds returned 4, 7, 9, 11, 12, 15, 18, 22, 25, 31 and 40 percent. Find the first quartile, the median, the third quartile, the interquartile range and the 20th percentile.', [
        ['Positions', T`$$L_{25} = 12\cdot 0.25 = 3, \quad L_{50} = 6, \quad L_{75} = 9$$`],
        ['Values', T`$$Q_1 = 9, \quad \text{median} = 15, \quad Q_3 = 25$$`],
        ['Interquartile range', T`$$25 - 9 = 16\ \text{percentage points}$$`],
        ['20th percentile', T`$$L_{20} = 12\cdot 0.2 = 2.4$$$$7 + 0.4\cdot(9 - 7) = 7.8\%$$`],
        ['Interpretation', 'The upper whisker (25 to 40) is three times as long as the lower one (4 to 9), and the mean of 17.6% is above the median. Both point to a positive skew.']]],
      ['Trimmed and winsorized mean', 'Ten daily returns in percent: −12, 1, 2, 2, 3, 3, 4, 5, 6, 30. Find the mean, the 20% trimmed mean and the 80% winsorized mean.', [
        ['Mean', T`$$\frac{44}{10} = 4.4\%$$`],
        ['20% trimmed mean', T`<p>10% at each end is one value on each side: drop −12 and 30.</p>$$\frac{26}{8} = 3.25\%$$`],
        ['80% winsorized mean', T`<p>Replace −12 by 1 and 30 by 6.</p>$$\frac{26 + 1 + 6}{10} = 3.3\%$$`],
        ['Interpretation', 'The two robust averages are close to each other and to the median (3%). The simple mean is pulled up by one day.']]],
      ['Correlation from data', 'Five years of returns (percent). X: 5, 8, 2, −1, 6. Y: 3, 6, 1, −3, 3. Find the covariance and the correlation.', [
        ['Means', T`$$\bar X = 4, \qquad \bar Y = 2$$`],
        ['Products of the deviations', T`$$1\cdot 1 + 4\cdot 4 + (-2)(-1) + (-5)(-5) + 2\cdot 1 = 46$$`],
        ['Covariance', T`$$s_{XY} = \frac{46}{4} = 11.5$$`],
        ['Standard deviations', T`$$s_X = \sqrt{50/4} = 3.54, \qquad s_Y = \sqrt{44/4} = 3.32$$`],
        ['Correlation', T`$$r = \frac{11.5}{3.54\cdot 3.32} = 0.98$$<p>The two assets moved almost in a line. Holding both would have reduced risk very little.</p>`]]],
      ['Working backwards', 'The correlation of two assets is 0.5, their standard deviations are 8% and 9%. What is the covariance? What would it be if returns were written as whole percentages?', [
        ['Rearrange', T`$$s_{XY} = r\,s_X s_Y = 0.5\cdot 0.08\cdot 0.09 = 0.0036$$`],
        ['In whole percentages', T`$$0.5\cdot 8\cdot 9 = 36$$`],
        ['Interpretation', 'The covariance became 10,000 times larger, although nothing changed in the relationship. This is why we compare correlations and not covariances.']]],
    ],
    mcq: [
      ['Returns of five funds: 4%, 9%, 6%, 21%, 5%. The median is:', ['6%', '9%', '7%'], 0, 'Ordered: 4, 5, 6, 9, 21. The middle one is 6. The mean, 9%, is pulled up by the 21%.'],
      ['Which measure keeps the number of observations unchanged while limiting the effect of outliers?', ['trimmed mean', 'winsorized mean', 'geometric mean'], 1, 'Winsorizing replaces the extreme values, trimming removes them.'],
      ['In an ordered sample of 19 observations, the first quartile is at position:', ['4.75', '5', '5.25'], 1, T`$(19 + 1)\cdot 0.25 = 5$, so it is the fifth value.`],
      ['A sample of 5 returns has a sum of squared deviations of 144. The sample standard deviation is closest to:', ['5.4', '6.0', '36.0'], 1, T`$\sqrt{144/4} = 6$. The 5.4 divides by 5, and 36 is the variance.`],
      ['Fund A: mean 5%, standard deviation 10%. Fund B: mean 12%, standard deviation 18%. Which has lower risk per unit of return?', ['A', 'B', 'They are equal'], 1, 'The coefficient of variation is 2.0 for A and 1.5 for B.'],
      ['Target downside deviation is calculated from 24 months, of which 7 are below the target. The denominator is:', ['6', '7', '23'], 2, 'The full sample size minus one, whatever the number of months below the target.'],
      ['For a distribution with one peak, the mean is lower than the median. The distribution most likely has:', ['negative skewness', 'positive skewness', 'positive excess kurtosis'], 0, 'The mean is pulled towards the long tail, here to the left.'],
      ['Compared with a normal distribution, a leptokurtic distribution has:', ['more values near the mean and fewer extremes', 'more values near the mean and more extremes', 'fewer values near the mean and more extremes'], 1, 'High peak and fat tails together. Medium deviations are the ones that are rarer.'],
      ['A distribution has a kurtosis of 2.4. It is best described as:', ['leptokurtic', 'mesokurtic', 'platykurtic'], 2, T`Excess kurtosis is $2.4 - 3 = -0.6$, so the tails are thinner than those of the normal.`],
      ['The covariance of two assets is 0.012, their standard deviations are 10% and 20%. The correlation is:', ['0.24', '0.60', '0.06'], 1, T`$0.012/(0.10\cdot 0.20) = 0.6$.`],
      ['A correlation of 0 between two variables means that:', ['they are independent', 'there is no linear relationship', 'their covariance is undefined'], 1, 'A curved relationship is still possible. The covariance is zero, not undefined.'],
      ['Which statement about correlation is most accurate?', ['A high correlation shows that one variable causes the other.', 'Correlation depends on the units of measurement.', 'A single outlier can change a correlation substantially.'], 2, 'Correlation has no units and says nothing about causes. Outliers have a strong effect because deviations are multiplied.'],
    ],
    sum: {
      formulas: [
        ['typical value with outliers', 'median, trimmed or winsorized mean', 'trimmed: percentage dropped; winsorized: percentage kept'],
        ['percentile, quartile, decile', T`$L_y = (n+1)\frac{y}{100}$`, 'order the data first, then interpolate'],
        ['“average absolute distance”', T`$\frac{\sum|X_i - \bar X|}{n}$`, 'divide by n, not n − 1'],
        ['sample variance, standard deviation', T`$\frac{\sum(X_i - \bar X)^2}{n-1}$`, 'on the calculator Sx, not σx'],
        ['risk per unit of return', T`$s/\bar X$`, 'standard deviation on top; lower is better'],
        ['risk of missing a target', T`$\sqrt{\sum_{X_i\le B}\frac{(X_i - B)^2}{n-1}}$`, 'the full n in the denominator'],
        ['excess kurtosis', 'kurtosis − 3', 'check whether the question already gives the excess'],
        ['strength of a linear relationship', T`$s_{XY}/(s_X s_Y)$`, 'variances given? Take square roots first'],
      ],
      mistakes: [['“Leptokurtic only means a higher peak.”', 'It also means fatter tails, and those are what matter for risk.'], ['“Positive skew: the mean is on the left.”', 'The mean follows the tail, so it is on the right.'], ['“Downside deviation divides by the number of bad months.”', 'By the whole sample size minus one.'], ['“Zero correlation means no relationship.”', 'Only no linear relationship.']],
      terms: [['median', 'the middle value of the ordered data'], ['modal interval', 'the interval that contains the most observations'], ['interquartile range', 'the distance between the first and third quartiles'], ['mean absolute deviation', 'the average distance from the mean without signs'], ['coefficient of variation', 'standard deviation divided by the mean'], ['target downside deviation', 'spread of the results below a chosen target'], ['skewness', 'measure of asymmetry; the sign shows the side of the long tail'], ['excess kurtosis', 'kurtosis minus 3; positive means fat tails'], ['covariance', 'average product of two deviations'], ['correlation', 'covariance without units, between −1 and +1'], ['spurious correlation', 'a correlation due to chance or a common third factor']],
      goals: [['Calculate and interpret measures of central tendency and location', '<a href="#st-center">Part 1</a>, T1, T2, P3, P4'], ['Calculate and interpret measures of dispersion', '<a href="#st-disp">Part 2</a>, T3, T4, P1, P2'], ['Interpret skewness and kurtosis', '<a href="#st-shape">Part 3</a>, T5, T6'], ['Interpret the correlation between two variables', '<a href="#st-corr">Part 4</a>, T7, T8, P5, P6']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. In the 2027 list the closest module is <i>Statistical Characteristics of Asset Returns</i>, which gets its own chapter.',
    },
    defs: {
      Xb: ['Sample mean of X', 'The arithmetic average of the observations.'], Yb: ['Sample mean of Y', 'The arithmetic average of the second variable.'], Xi: ['One observation', 'The value of X with the number shown in the subscript.'], Yi: ['One observation of Y', 'The value of Y that belongs to the same period.'],
      s2: ['Sample variance (s²)', 'Sum of squared deviations divided by n − 1.'], sxy: ['Sample covariance', 'Average product of the deviations of X and Y.'], rxy: ['Sample correlation', 'Covariance divided by the product of the standard deviations.'], sx: ['Standard deviation of X', 'Typical distance of X from its mean.'], sy: ['Standard deviation of Y', 'Typical distance of Y from its mean.'], st: ['Target downside deviation', 'Spread of the results below the target B.'],
      mu: ['Population mean (μ)', 'The true mean, normally unknown.'], sig2: ['Population variance (σ²)', 'The true variance, normally unknown.'], MAD: ['Mean absolute deviation', 'Average distance from the mean, without signs.'], CV: ['Coefficient of variation', 'Standard deviation divided by the mean.'], L: ['Position of a percentile', 'Its place in the ordered list, counted from the smallest value.'], Q1: ['First quartile (Q₁)', 'A quarter of the data is at or below this value.'], Q3: ['Third quartile (Q₃)', 'Three quarters of the data are at or below this value.'],
    },
    symbols: [[T`\bar X`, 'Xb'], [T`\bar Y`, 'Yb'], ['X_i', 'Xi'], ['Y_i', 'Yi'], ['s^2', 's2'], ['s_{XY}', 'sxy'], ['r_{XY}', 'rxy'], ['s_X', 'sx'], ['s_Y', 'sy'], [T`s_{\text{target}}`, 'st'], [T`\sigma^2`, 'sig2'], [T`\mu`, 'mu'], ['MAD', 'MAD'], ['CV', 'CV'], [/(?<![A-Za-z\\])L_(?:y|\{\d+\})/, 'L'], ['Q_1', 'Q1'], ['Q_3', 'Q3']],
    terms: [['outlier', 'An observation far from the others.'], ['standard deviation', 'The square root of the variance: a typical distance from the mean, in the units of the data.'], ['trimmed mean', 'A mean calculated after dropping a percentage of the values at both ends.'], ['winsorized mean', 'A mean in which the extreme values are replaced by a cut-off value.'], ['interquartile range', 'The distance between the first and the third quartile. It contains the middle half of the data.'], ['value at risk', 'Value at risk (VaR)', 'A loss that is exceeded only with a small given probability, such as 5%.'], ['unbiased', 'Unbiased estimator', 'An estimate that is right on average over many samples.'], ['scatter plot', 'A chart in which each pair of observations is one point.'], ['spurious correlation', 'A correlation caused by chance or by a third factor.'], ['carry trade', 'Borrowing in a low-interest currency and investing in a high-interest one.'], ['straddle', 'Buying a call and a put with the same exercise price: a bet on a large move in either direction.'], ['leptokurtic', 'With a higher peak and fatter tails than the normal distribution.'], ['Sharpe ratio', 'Return above the risk-free rate, divided by the standard deviation.'], ['median', 'The middle value of the ordered data.'], ['histogram', 'A bar chart showing how many observations fall into each interval.'], ['skewness', 'A measure of asymmetry. Its sign shows on which side the long tail is.'], ['kurtosis', 'A measure of how heavy the tails are. The normal distribution has 3.']],
  });
})();
