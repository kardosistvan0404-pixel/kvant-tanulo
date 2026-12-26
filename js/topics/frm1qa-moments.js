/* FRM Part I · Quantitative Analysis · Sample Moments
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const POP = { u: R => -Math.log(1 - R()) * 10 };
  function vizLln(root) {
    const f = frame(root, 'Law of large numbers', 'Average of the first n losses, drawn from a skewed distribution with mean 10. Five separate histories.');
    const n = slider(f.ctr, { label: 'Observations n', min: 10, max: 1000, step: 10, value: 300, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'New draw', min: 1, max: 20, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const H = [0, 1, 2, 3, 4].map(k => { const R = rng(100 * s.value + k + 7); let t = 0; const o = []; for (let i = 1; i <= n.value; i++) { t += POP.u(R); if (i % Math.max(1, Math.floor(n.value / 100)) === 0) o.push([i, Math.min(20, t / i)]); } return o; }), E = H.map(h => h[h.length - 1][1]), se = 10 / Math.sqrt(n.value), X = linspace(1, n.value, 100);
      draw(f.plot, { height: 220, x: { domain: [0, n.value], label: 'n', format: n0 }, y: { domain: [0, 20], label: 'Average so far', format: n0 }, legend: [{ label: '±2 standard errors', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, Math.min(20, 10 + 20 / Math.sqrt(x))]), color: C2, dash: true, width: 2 }, { type: 'line', data: X.map(x => [x, Math.max(0, 10 - 20 / Math.sqrt(x))]), color: C2, dash: true, width: 2 }].concat(H.map(h => ({ type: 'line', data: h, color: C1, width: 1.6 })), [{ type: 'hline', value: 10, color: C4 }]) });
      f.out.innerHTML = `<span>Final averages: <b>${E.map(n1).join(', ')}</b></span><span>Standard error: <b>${n2(se)}</b></span>`;
      explain(f.calc, [
        ['Standard error of the mean:', T`\frac{\sigma}{\sqrt n} = \frac{10}{\sqrt{${n.value}}} = ${F(se, 2)}`],
        ['Four times as much data halve the error. Consistency means that the funnel closes on the true value.', null],
      ]);
    }
    upd();
  }

  function vizClt(root) {
    const f = frame(root, 'Central limit theorem', 'Distribution of 4,000 averages, each of n losses from the same skewed distribution.');
    const n = slider(f.ctr, { label: 'Observations per average n', min: 1, max: 100, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const R = rng(12), D = Array.from({ length: 4000 }, () => { let t = 0; for (let i = 0; i < n.value; i++) t += POP.u(R); return t / n.value; }), se = 10 / Math.sqrt(n.value), lo = Math.max(0, 10 - 4 * se), hi = 10 + 4.5 * se, K = 36, w = (hi - lo) / K, c = Array(K).fill(0); D.forEach(x => { const i = Math.floor((x - lo) / w); if (i >= 0 && i < K) c[i]++; });
      const H = []; c.forEach((v, i) => { const y = v / 4000 / w; H.push([lo + i * w, y], [lo + (i + 1) * w, y]); });
      const mu = mean(D), sd = Math.sqrt(mean(D.map(x => (x - mu) ** 2))), sk = mean(D.map(x => (x - mu) ** 3)) / sd ** 3;
      draw(f.plot, { height: 220, x: { domain: [lo, hi], label: 'Average', format: n1 }, y: { domain: [0, Math.max(...H.map(h => h[1]), normPdf(0) / se) * 1.05], label: 'Density', format: n2 }, legend: [{ label: 'simulated averages', color: C1 }, { label: 'normal distribution', color: C2 }], series: [{ type: 'area', data: H, color: C1 }, { type: 'line', data: linspace(lo, hi, 90).map(x => [x, normPdf((x - 10) / se) / se]), color: C2, width: 2.6 }] });
      f.out.innerHTML = `<span>Skewness of the averages: <b>${n2(sk)}</b> (single loss: 2)</span><span>Standard deviation: <b>${n2(sd)}</b></span>`;
      explain(f.calc, [
        ['Theory: skewness falls with the root of n:', T`\frac{2}{\sqrt{${n.value}}} = ${F(2 / Math.sqrt(n.value), 2)}`],
        ['Even with a very skewed distribution the average is approximately normally distributed from about 30 to 60 observations. The losses themselves are not normal no matter how many there are.', null],
      ]);
    }
    upd();
  }

  function vizBias(root) {
    const f = frame(root, 'Why divide by n − 1?', '5,000 samples from a distribution with variance 100. Average of the two variance estimators.');
    const n = slider(f.ctr, { label: 'Sample size n', min: 2, max: 40, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const R = rng(5); let a = 0; const N = 5000; for (let k = 0; k < N; k++) { const x = Array.from({ length: n.value }, () => 10 * normal(R)), m = mean(x); a += x.reduce((u, v) => u + (v - m) ** 2, 0) / N; }
      f.plot.innerHTML = bars([{ label: 'True variance', w: 50, color: MUTED, text: '100' }, { label: 'Divided by n (average)', w: a / n.value / 2, color: C2, text: n1(a / n.value) }, { label: 'Divided by n − 1 (average)', w: a / (n.value - 1) / 2, color: C1, text: n1(a / (n.value - 1)) }]);
      f.out.innerHTML = `<span>Bias when dividing by n: theoretically <b>${n1(-100 / n.value)}</b></span>`;
      explain(f.calc, [
        ['Expected value of the simple estimator:', T`E[\hat\sigma^2] = \frac{n-1}{n}\sigma^2 = \frac{${n.value - 1}}{${n.value}}\cdot 100 = ${F(100 * (n.value - 1) / n.value, 1)}`],
        ['Bias:', T`-\frac{\sigma^2}{n} = ${F(-100 / n.value, 1)}`],
        ['The sample mean lies as close as possible to the data, closer than the true mean. Deviations from it are therefore a little too small. With large n it no longer matters: both estimators are consistent.', null],
      ]);
    }
    upd();
  }

  function vizEst(root) {
    const f = frame(root, 'Bias or scatter? Four estimators', 'Estimation of a mean of 10 from n values with σ = 10. 600 estimates each.');
    const n = slider(f.ctr, { label: 'Sample size n', min: 4, max: 100, step: 4, value: 20, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Shrinkage towards 8', min: 0, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const R = rng(41), S = Array.from({ length: 600 }, () => { const x = Array.from({ length: n.value }, () => 10 + 10 * normal(R)), m = mean(x), o = x.slice().sort((a, b) => a - b), k = n.value / 2; return [m, (o[k - 1] + o[k]) / 2, x[0], (1 - h.value) * m + h.value * 8]; }), N = ['Average', 'Median', 'First value only', 'Shrinkage'], D = N.map((_, j) => { const v = S.map(s => s[j]), m = mean(v), b = m - 10, sd = Math.sqrt(mean(v.map(x => (x - m) ** 2))); return [b, sd, Math.sqrt(b * b + sd * sd)]; }), best = D.reduce((u, d, i) => (d[2] < D[u][2] ? i : u), 0);
      f.plot.innerHTML = table(['Estimator', 'Bias', 'Standard deviation', 'Root mean squared error'], N.map((x, i) => [x, s2(D[i][0]), n2(D[i][1]), n2(D[i][2])]), [best]);
      f.out.innerHTML = `<span>Smallest total error: <b>${N[best]}</b></span>`;
      explain(f.calc, [
        ['Total error:', T`\text{MSE} = \text{bias}^2 + \text{variance}`],
        ['For shrinkage:', T`${F(Math.abs(D[3][0]), 2)}^2 + ${F(D[3][1], 2)}^2 = ${F(D[3][2] ** 2, 2)}`],
        ['The average is the best linear unbiased estimator (BLUE) with i.i.d. data. A slightly biased estimator may nevertheless be closer on average. The first value alone is unbiased, but not consistent: it does not improve with n.', null],
      ]);
    }
    upd();
  }

  function vizMoments(root) {
    const f = frame(root, 'One outlier and four moments', '100 daily returns (normal, volatility 1%). One day is replaced.');
    const x = slider(f.ctr, { label: 'Return on day 50', min: -0.1, max: 0.1, step: 0.005, value: -0.06, format: h1 }, upd);
    const R = rng(6), B = Array.from({ length: 100 }, () => 0.01 * normal(R));
    function upd() {
      const M = D => { const m = mean(D), q = k => mean(D.map(v => (v - m) ** k)), s = Math.sqrt(q(2)), o = D.slice().sort((a, b) => a - b); return [m, s, q(3) / s ** 3, q(4) / s ** 4, (o[49] + o[50]) / 2, o[4]]; }, d = B.slice(); d[49] = x.value; const a = M(B), b = M(d);
      draw(f.plot, { height: 170, x: { domain: [0, 101], label: 'Day', format: n0 }, y: { domain: [-0.105, 0.105], label: 'Return', format: p0 }, series: [{ type: 'points', data: d.map((v, i) => [i + 1, v]), color: C1, r: 3 }, { type: 'points', data: [[50, x.value]], color: C2, r: 7 }, { type: 'hline', value: 0, color: MUTED }] });
      f.out.innerHTML = table(['', 'Without', 'With'], [['Mean', p2(a[0]), p2(b[0])], ['Standard deviation', p2(a[1]), p2(b[1])], ['Skewness', n2(a[2]), n2(b[2])], ['Kurtosis', n1(a[3]), n1(b[3])], ['Median', p2(a[4]), p2(b[4])], ['5th smallest value', p2(a[5]), p2(b[5])]], []);
      explain(f.calc, [
        ['Contribution of one day to kurtosis:', T`\frac{1}{100}\left(\frac{${F(100 * (x.value - b[0]), 1)}}{${F(100 * b[1], 2)}}\right)^4 = ${F(((x.value - b[0]) / b[1]) ** 4 / 100, 1)}`],
        ['The higher the moment, the more a single value dominates it. Median and quantiles barely move.', null],
      ]);
    }
    upd();
  }

  function vizCo(root) {
    const f = frame(root, 'Coskewness: do they crash together?', 'Portfolio return M and share X; correlation is 0.5 in calm times. In rare crises X behaves as you choose.');
    const p = slider(f.ctr, { label: 'Crisis frequency', min: 0, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const j = slider(f.ctr, { label: 'X in a crisis (standard deviations)', min: -5, max: 5, step: 0.5, value: -3, format: s1 }, upd);
    function upd() {
      const R = rng(20), D = Array.from({ length: 1500 }, () => { const m = normal(R), e = normal(R), c = R() < p.value; return c ? [m - 3, 0.5 * m + 0.87 * e + j.value] : [m, 0.5 * m + 0.87 * e]; }), mm = mean(D.map(d => d[0])), mx = mean(D.map(d => d[1])), sm = Math.sqrt(mean(D.map(d => (d[0] - mm) ** 2))), sx = Math.sqrt(mean(D.map(d => (d[1] - mx) ** 2))), Q = (a, b) => mean(D.map(d => ((d[0] - mm) / sm) ** a * ((d[1] - mx) / sx) ** b));
      draw(f.plot, { height: 250, x: { domain: [-7, 5], label: 'Portfolio M', format: n0 }, y: { domain: [-9, 9], label: 'Share X', format: n0 }, series: [{ type: 'points', data: D.slice(0, 600), color: C1, r: 2.2 }, { type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }] });
      f.out.innerHTML = `<span>Correlation: <b>${n2(Q(1, 1))}</b></span><span>Coskewness (M, M, X): <b>${n2(Q(2, 1))}</b></span><span>Cokurtosis (M³, X): <b>${n1(Q(3, 1))}</b></span>`;
      explain(f.calc, [
        ['Definition:', T`\frac{E[(M-\mu_M)^2(X-\mu_X)]}{\sigma_M^2\sigma_X} = ${F(Q(2, 1), 2)}`],
        ['Negative: X tends to be low when M fluctuates strongly. A positive value is worth money: such a share acts like insurance.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/moments', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 5',
    title: 'Sample Moments',
    lead: 'We never know the true mean, the true volatility, the true correlation. We only have a sample. This chapter shows how good estimates are, why the average is almost always normally distributed even if the data are not, and why skewness and kurtosis should be read with great caution.',
    tex: T`\hat\mu = \frac1n\sum X_i,\quad \htmlClass{c-prem}{\text{s.e.}} = \frac{\htmlClass{c-beta}{\sigma}}{\sqrt n}`,
    legend: [['c-beta', 'scatter of the data'], ['c-prem', 'uncertainty of the estimate']],
    story: [
      ['sm-est', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="3" fill="var(--hero-accent)"/><circle cx="66" cy="24" r="3" fill="currentColor"/><circle cx="52" cy="38" r="3" fill="currentColor"/><circle cx="70" cy="40" r="3" fill="currentColor"/>', 'Estimators', 'Rules for guessing well'],
      ['sm-bias', '<path d="M60 8 V56" stroke="var(--hero-accent)" stroke-width="4"/><circle cx="78" cy="18" r="4" fill="currentColor"/><circle cx="84" cy="30" r="4" fill="currentColor"/><circle cx="76" cy="40" r="4" fill="currentColor"/><circle cx="88" cy="48" r="4" fill="currentColor"/>', 'Bias and consistency', 'On average right, finally right'],
      ['sm-clt', '<path d="M8 54 C40 54 44 10 60 10 S80 54 112 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><rect x="40" y="36" width="8" height="18" fill="currentColor"/><rect x="51" y="20" width="8" height="34" fill="currentColor"/><rect x="62" y="18" width="8" height="36" fill="currentColor"/><rect x="73" y="38" width="8" height="16" fill="currentColor"/>', 'Central limit theorem', 'Why the bell appears everywhere'],
      ['sm-co', '<circle cx="86" cy="18" r="4" fill="currentColor"/><circle cx="76" cy="26" r="4" fill="currentColor"/><circle cx="68" cy="16" r="4" fill="currentColor"/><circle cx="80" cy="12" r="4" fill="currentColor"/><circle cx="22" cy="52" r="6" fill="var(--hero-accent)"/><path d="M14 58 H108 M14 58 V6" stroke="currentColor" stroke-width="3"/>', 'Co-moments', 'Falling together'],
    ],
    secs: [
      ['sm-theory', '0. Theory', 'From the sample to the truth', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Population</b><p>The complete distribution, unknown.</p></div>
<div><b>Sample</b><p>n observations from it.</p></div>
<div><b>Parameter</b><p>True, fixed, unknown number, for example μ.</p></div>
<div><b>Estimator</b><p>The calculation rule; a random variable, as it depends on the sample.</p></div>
<div><b>Estimate</b><p>Its value for the present data.</p></div>
<div><b>Bias</b><p>Mean of the estimator minus true value.</p></div>
<div><b>Standard error</b><p>Standard deviation of the estimator.</p></div>
<div><b>Outlier</b><p>Observation far from all others.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Jacob Bernoulli proved the law of large numbers after, as he wrote, twenty years of reflection. Pierre-Simon Laplace extended de Moivre’s bell curve to general sums in 1810. Carl Friedrich Gauss used it for the orbit of the asteroid Ceres and showed that averaging is the best way of combining measurements. The n − 1 in the variance bears the name of Friedrich Bessel, also an astronomer. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: an estimate is itself random</h3>
<p>Had we lived in another history, we would have different data and another average. The estimator has a distribution of its own, with a mean and a standard deviation. A number without this standard error is half the information. Basics: <a href="#/cfa1/estimation">Estimation and Inference</a>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. i.i.d. data.</b> With dependence the standard error formula $\sigma/\sqrt n$ is wrong, usually too small.</p>
<p><b>2. Finite variance.</b> Necessary for the central limit theorem. Catastrophe losses may violate it.</p>
<p><b>3. Representative sample.</b> Ten years without a crisis say nothing about crises, however large n is.</p>
<p><b>4. n is large enough.</b> For means 30 is usually enough, for kurtosis 1,000 may be too few.</p>
</div>`],
      ['sm-est', '1. Estimators', 'Rules for guessing well', T`
<table class="t"><thead><tr><th>Quantity</th><th>Estimator</th></tr></thead><tbody>
<tr><td>Mean</td><td>$\hat\mu = \frac1n\sum X_i$</td></tr>
<tr><td>Variance</td><td>$s^2 = \frac{1}{n-1}\sum(X_i - \hat\mu)^2$</td></tr>
<tr><td>Skewness</td><td>$\hat\mu_3/\hat\sigma^3$, with $\hat\mu_3 = \frac1n\sum(X_i-\hat\mu)^3$</td></tr>
<tr><td>Kurtosis</td><td>$\hat\mu_4/\hat\sigma^4$</td></tr>
<tr><td>Quantile</td><td>sorted data; value at position $\alpha n$, interpolated if necessary</td></tr>
<tr><td>Covariance</td><td>$\frac{1}{n-1}\sum(X_i-\hat\mu_X)(Y_i-\hat\mu_Y)$</td></tr>
</tbody></table>
<p>Means grow with the horizon, volatility with its root: daily figures are multiplied by 252 and $\sqrt{252}$ respectively. This is why with daily data the volatility can be estimated well, but the mean hardly at all: for the latter only the length of the history in years counts.</p>
<viz vizMoments>`],
      ['sm-bias', '2. Bias and consistency', 'On average right, finally right', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Bias</span>$$E[\hat\theta] - \theta$$</div><div class="fcard"><span class="flabel">Mean squared error</span>$$\text{bias}^2 + \text{Var}(\hat\theta)$$</div></div>
<viz vizBias>
<viz vizEst>
<table class="t"><thead><tr><th>Property</th><th>Meaning</th></tr></thead><tbody>
<tr><td>Unbiased</td><td>right on average, for every n</td></tr>
<tr><td>Consistent</td><td>converges to the true value as n grows</td></tr>
<tr><td>BLUE</td><td>best (smallest variance) linear unbiased estimator</td></tr>
</tbody></table>`],
      ['sm-clt', '3. Central limit theorem', 'Why the bell appears everywhere', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Law of large numbers</span>$$\hat\mu\ \to\ \mu$$</div><div class="fcard"><span class="flabel">Central limit theorem</span>$$\frac{\hat\mu - \mu}{\sigma/\sqrt n}\ \to\ N(0,1)$$</div></div>
<viz vizLln>
<viz vizClt>
<p>The first law needs a finite mean, the second also a finite variance. The theorem also applies to two averages jointly: they are approximately bivariate normal, and their correlation is that of the data. Even the sample variance and the median are approximately normally distributed in large samples.</p>`],
      ['sm-co', '4. Co-moments', 'Falling together', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Coskewness</span>$$\frac{E[(X-\mu_X)^2(Y-\mu_Y)]}{\sigma_X^2\,\sigma_Y}$$</div><div class="fcard"><span class="flabel">Cokurtosis</span>$$\frac{E[(X-\mu_X)^2(Y-\mu_Y)^2]}{\sigma_X^2\,\sigma_Y^2}$$</div></div>
<viz vizCo>
<p>For two variables there are two coskewnesses, $s(X,X,Y)$ and $s(X,Y,Y)$, and three cokurtoses: (3,1), (2,2) and (1,3). For the bivariate normal distribution all coskewnesses are zero, the symmetrical cokurtosis is $1 + 2\rho^2$. High values of the (2,2) version mean: if one fluctuates strongly, so does the other, no matter in which direction.</p>`],
      ['sm-prac', 'In practice', 'Reporting a performance estimate', T`
<ol class="steps">
<li><b>Fix the period</b><span class="who">analyst</span><p>Decide before looking at the result.</p></li>
<li><b>Clean</b><span class="who">data team</span><p>Correct typing errors, but keep real crash days.</p></li>
<li><b>Mean and volatility</b><span class="who">analyst</span><p>Calculate daily, annualise with 252 and √252.</p></li>
<li><b>Standard errors</b><span class="who">analyst</span><p>7% a year with 16% volatility over 10 years: ±10 percentage points.</p></li>
<li><b>Dependence</b><span class="who">quant</span><p>Is the return autocorrelated? Then correct the standard error.</p></li>
<li><b>Shape</b><span class="who">quant</span><p>Skewness and kurtosis with and without the three largest days.</p></li>
<li><b>Joint behaviour</b><span class="who">risk</span><p>Coskewness with the overall portfolio: does the fund help in bad times?</p></li>
<li><b>Wording</b><span class="who">reporting</span><p>“Between 0% and 14%, most probably 7%” instead of “7.0%”.</p></li>
</ol>`],
    ],
    viz: { vizMoments, vizBias, vizEst, vizLln, vizClt, vizCo },
    qa: [
      ['Distinguish between parameter, estimator and estimate.', 'A parameter is a fixed but unknown property of the population, such as the true mean. An estimator is a rule that turns a sample into a number; because the sample is random, the estimator is a random variable with its own distribution. An estimate is the concrete number obtained from the data at hand. Bias and standard error are properties of the estimator, not of the estimate.', ['true and fixed', 'rule, random', 'concrete number']],
      ['Explain why the sample variance is divided by n − 1.', 'Deviations are measured from the sample mean, which has been fitted to the same data and minimises the sum of squares. On average the sum is therefore too small: its expected value is (n − 1)σ². Dividing by n − 1 removes the bias. One degree of freedom has been used up in estimating the mean. For large samples the difference is irrelevant.', ['own mean fits too well', 'expected value (n − 1)σ²', 'degree of freedom']],
      ['What is the difference between unbiased and consistent? Give an example for each combination.', 'Unbiased means right on average for every sample size; consistent means that the estimator converges to the true value as n grows. The sample mean is both. The first observation alone is unbiased but not consistent. The variance divided by n is biased but consistent. A constant guess is generally neither.', ['average / limit', 'first observation', 'variance with n']],
      ['State the law of large numbers and the central limit theorem and explain their importance for risk management.', 'The law of large numbers: the average of i.i.d. variables with a finite mean converges to the true mean; this justifies estimating from data and Monte Carlo simulation. The central limit theorem: with finite variance the standardised average is approximately standard normal, whatever the distribution of the data; this provides confidence intervals and tests. It applies to averages, not to individual extreme losses.', ['convergence', 'approximately normal', 'not for tails']],
      ['What do coskewness and cokurtosis measure, and why do investors care?', 'They extend skewness and kurtosis to joint behaviour. Coskewness shows whether one variable tends to be low or high when the other makes large movements. Negative coskewness with the portfolio means losses in turbulent times, for which investors demand compensation. Cokurtosis shows whether extreme movements occur simultaneously. Correlation overlooks both.', ['direction in large movements', 'simultaneous extremes', 'beyond correlation']],
    ],
    probs: [
      ['Estimates (4 points)', 'Returns in percent: 4, −2, 6, 0, 2. Mean, unbiased variance, standard error, median?', [
        ['Mean', T`$$10/5 = 2$$`],
        ['Variance', T`$$\frac{4 + 16 + 16 + 4 + 0}{4} = 10$$`],
        ['Standard error', T`$$\sqrt{10/5} = 1.41$$`],
        ['Median', T`$$2$$`]]],
      ['Annualising (2 points)', 'Daily mean 0.03%, daily volatility 1.1%. Per year (252 days)?', [
        ['Mean', T`$$7.56\%$$`],
        ['Volatility', T`$$1.1\sqrt{252} = 17.5\%$$`]]],
      ['How long? (2 points)', 'Volatility 16% a year. How many years are needed for a standard error of the annual mean of 1%?', [
        ['Rearrange', T`$$n = (16/1)^2 = 256\ \text{years}$$`],
        ['Interpretation', 'Expected returns can practically not be estimated from history alone.']]],
      ['Bias (3 points)', 'An estimator shrinks: 0.6·average + 0.4·8. True mean 10, σ = 10, n = 20. Bias, variance, mean squared error; compare with the average.', [
        ['Bias', T`$$6 + 3.2 - 10 = -0.8$$`],
        ['Variance', T`$$0.36\cdot 100/20 = 1.8$$`],
        ['MSE', T`$$0.64 + 1.8 = 2.44 \lt 5$$`]]],
      ['Central limit theorem (2 points)', '400 independent claims, mean 1,000, σ 3,000 euros. Probability that the average exceeds 1,300?', [
        ['Standard error', T`$$3000/20 = 150$$`],
        ['z', T`$$300/150 = 2\ \Rightarrow\ 2.3\%$$`]]],
    ],
    mcq: [
      ['σ = 20, n = 64. The standard error of the mean is:', ['2.5', '0.31', '20', '5'], 0, 'σ/√n = 20/8 = 2.5.'],
      ['To cut the standard error to a third, the sample must be:', ['9 times as large', '3 times as large', '6 times as large', '27 times as large'], 0, 'The error falls with the root of n: √9 = 3.'],
      ['An estimator whose expected value equals the true parameter is:', ['unbiased', 'consistent', 'efficient', 'robust'], 0, 'It is right on average. Consistency means approaching the true value with growing samples, efficiency means having a small variance.'],
      ['Dividing the sum of squared deviations by n gives an estimator that is:', ['biased but consistent', 'unbiased and consistent', 'unbiased but not consistent', 'neither'], 0, 'The factor (n − 1)/n makes it slightly too small. With growing n it approaches 1, and the bias disappears.'],
      ['The central limit theorem requires:', ['finite variance', 'normally distributed data', 'a symmetrical distribution', 'at least 1,000 values'], 0, 'Any shape is allowed as long as the variance exists. With heavy tails and infinite variance it fails.'],
      ['BLUE stands for:', ['best linear unbiased estimator', 'basic linear uniform estimator', 'best likelihood unbiased estimate', 'bounded linear unbiased error'], 0, 'Among all linear estimators without bias it has the smallest variance. For the mean, this is the ordinary average.'],
      ['Which statistic reacts most strongly to one outlier?', ['kurtosis', 'median', 'mean', 'interquartile range'], 0, 'Fourth power.'],
      ['Monthly volatility is 5%. Annualised (i.i.d.):', ['17.3%', '60.0%', '1.4%', '15.8%'], 0, '5·√12.'],
      ['The sum of squared deviations of 11 observations is 90. The unbiased variance is:', ['9.0', '8.2', '3.0', '90.0'], 0, '90/(11 − 1) = 9.0. Dividing by 11 would give the biased value 8.2.'],
      ['For a bivariate normal distribution the coskewness is:', ['0', '1', 'ρ', '3'], 0, 'The normal distribution is symmetrical in both variables together, so all third cross moments vanish, whatever the correlation.'],
      ['How many different cokurtosis measures exist for two variables?', ['three', 'two', 'one', 'four'], 0, '(3,1), (2,2), (1,3).'],
      ['An estimator has bias 3 and variance 16. Its mean squared error is:', ['25', '19', '7', '5'], 0, '9 + 16.'],
    ],
    sum: {
      formulas: [['standard error', T`$\sigma/\sqrt n$`, 'four times the data, half the error'], ['variance', T`$\frac{1}{n-1}\sum(X_i-\hat\mu)^2$`, 'unbiased'], ['bias', T`$E[\hat\theta] - \theta$`, 'with n: −σ²/n'], ['MSE', T`$\text{bias}^2 + \text{Var}$`, ''], ['coskewness', T`$E[(X-\mu_X)^2(Y-\mu_Y)]/\sigma_X^2\sigma_Y$`, 'negative = falls in turbulent times']],
      mistakes: [['Large n makes the data normal.', 'Only the average.'], ['Unbiased = close to the truth.', 'It may scatter widely.'], ['More daily data improve the estimated mean.', 'Only more years do.'], ['Report skewness without a warning.', 'A single day may determine it.']],
      terms: [['estimator / estimate', 'rule / number'], ['consistent', 'converges to the truth'], ['BLUE', 'best linear unbiased estimator'], ['standard error', 'standard deviation of an estimator'], ['co-moments', 'joint skewness and kurtosis']],
      goals: [['Estimators, bias, BLUE', '<a href="#sm-est">Parts 1</a> and 2, T1, T2, P1, P4'], ['LLN and CLT, consistency', '<a href="#sm-clt">Part 3</a>, T3, T4, P5'], ['Skewness, kurtosis, quantiles', 'Part 1'], ['Covariance and co-moments', '<a href="#sm-co">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/multivariate">Multivariate Random Variables</a>. Next: <a href="#/frm1qa/testing">Hypothesis Testing</a>.',
    },
    defs: { mu: ['Estimated mean', ''], m: ['True mean', ''], s: ['Standard deviation', ''], s2: ['Unbiased sample variance', ''], n: ['Sample size', ''], th: ['Estimator', 'of a parameter θ'], X: ['Observation', ''] },
    symbols: [[T`\hat\mu`, 'mu'], [T`\mu`, 'm'], [T`\sigma`, 's'], ['s^2', 's2'], ['n', 'n'], [T`\hat\theta`, 'th'], ['X_i', 'X']],
    terms: [['degree of freedom', 'Independent piece of information; each estimated parameter uses up one.'], ['autocorrelated', 'Correlated with its own past.'], ['robust', 'Hardly affected by outliers.'], ['Shrinkage', 'Pulling an estimate towards a fixed value.']],
  });
})();
