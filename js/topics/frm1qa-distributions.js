/* FRM Part I · Quantitative Analysis · Common Univariate Random Variables
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const lgam = x => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const v of c) s += v / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
  const chn = (n, k) => Math.exp(lgam(n + 1) - lgam(k + 1) - lgam(n - k + 1));
  const tp = (x, v) => Math.exp(lgam((v + 1) / 2) - lgam(v / 2)) / Math.sqrt(v * Math.PI) * (1 + x * x / v) ** (-(v + 1) / 2);

  function vizBin(root) {
    const f = frame(root, 'Binomial and Poisson: how many defaults?', 'Independent loans with the same default probability.');
    const n = slider(f.ctr, { label: 'Number of loans n', min: 5, max: 200, step: 5, value: 50, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Default probability p', min: 0.01, max: 0.5, step: 0.01, value: 0.04, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'At most k defaults', min: 0, max: 30, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const L = n.value * p.value, sd = Math.sqrt(L * (1 - p.value)), top = Math.min(n.value, Math.max(8, Math.ceil(L + 4.5 * sd))), B = x => chn(n.value, x) * p.value ** x * (1 - p.value) ** (n.value - x), Q = x => Math.exp(-L + x * Math.log(L) - lgam(x + 1)), X = Array.from({ length: top + 1 }, (_, i) => i), c = X.filter(x => x <= k.value).reduce((u, x) => u + B(x), 0), cp = Array.from({ length: k.value + 1 }, (_, x) => Q(x)).reduce((u, x) => u + x, 0);
      draw(f.plot, { height: 210, x: { domain: [-0.5, top + 0.5], label: 'Number of defaults', format: v => (Number.isInteger(v) ? String(v) : '') }, y: { domain: [0, Math.max(...X.map(B), ...X.map(Q)) * 1.1], label: 'Probability', format: p0 }, legend: [{ label: 'binomial', color: C1 }, { label: 'Poisson with λ = np', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, Q(x)]), color: C2, dash: true, width: 2.4 }, { type: 'points', data: X.map(x => [x, B(x)]), color: C1, r: 5 }, { type: 'vline', value: k.value + 0.5, color: C4 }] });
      f.out.innerHTML = `<span>Mean: <b>${n2(L)}</b>, standard deviation: <b>${n2(sd)}</b></span><span>P(X ≤ ${k.value}): binomial <b>${p1(Math.min(1, c))}</b>, Poisson <b>${p1(cp)}</b></span>`;
      explain(f.calc, [
        ['Mean and variance:', T`np = ${F(L, 2)},\quad np(1-p) = ${F(sd * sd, 2)}`],
        ['Probability of exactly one default:', T`${n.value}\cdot ${F(p.value, 2)}\cdot ${F(1 - p.value, 2)}^{${n.value - 1}} = ${P(B(1), 1)}`],
        ['With many loans and a small probability the Poisson distribution is almost the same and needs only one parameter. With a large p its variance is too large, since it lacks the factor 1 − p.', null],
      ]);
    }
    upd();
  }

  function vizNorm(root) {
    const f = frame(root, 'Normal distribution: standardise and read off', 'Annual return of a portfolio.');
    const m = slider(f.ctr, { label: 'Mean μ', min: -0.05, max: 0.15, step: 0.01, value: 0.07, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation σ', min: 0.05, max: 0.4, step: 0.01, value: 0.16, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Threshold', min: -0.6, max: 0.6, step: 0.01, value: -0.2, format: p0 }, upd);
    function upd() {
      const z = (x.value - m.value) / s.value, g = v => normPdf((v - m.value) / s.value) / s.value, X = linspace(-0.8, 0.9, 120);
      draw(f.plot, { height: 210, x: { domain: [-0.8, 0.9], label: 'Return', format: p0 }, y: { domain: [0, g(m.value) * 1.05], label: 'Density', format: n1 }, series: [{ type: 'line', data: X.map(v => [v, g(v)]), color: C1, width: 3 }, { type: 'area', data: X.filter(v => v <= x.value).map(v => [v, g(v)]).concat([[x.value, g(x.value)]]), color: C2 }] });
      f.out.innerHTML = `<span>z = <b>${n2(z)}</b></span><span>P(R ≤ ${p0(x.value)}) = <b>${p2(normCdf(z))}</b></span><span>5% quantile: <b>${p1(m.value - 1.645 * s.value)}</b></span>`;
      explain(f.calc, [
        ['Standardise:', T`z = \frac{${F(x.value, 2)} - ${m.value < 0 ? `(${F(m.value, 2)})` : F(m.value, 2)}}{${F(s.value, 2)}} = ${F(z, 2)}`],
        ['Look up:', T`\Phi(${F(z, 2)}) = ${P(normCdf(z), 2)}`],
        ['Worth memorising: 68% within one, 95% within 1.96, 99% within 2.58 standard deviations; one-sided 5% at 1.645 and 1% at 2.326.', null],
      ]);
    }
    upd();
  }

  function vizLog(root) {
    const f = frame(root, 'Lognormal: prices cannot be negative', 'Price in T years, if log returns are normally distributed. Price today 100.');
    const m = slider(f.ctr, { label: 'Expected log return a year', min: -0.1, max: 0.2, step: 0.01, value: 0.05, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility a year', min: 0.05, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Years', min: 0.5, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const M = Math.log(100) + m.value * t.value, S = s.value * Math.sqrt(t.value), g = x => normPdf((Math.log(x) - M) / S) / (x * S), med = Math.exp(M), mn = Math.exp(M + S * S / 2), mo = Math.exp(M - S * S), top = Math.min(1000, Math.exp(M + 1.9 * S)), X = linspace(1, top, 140);
      draw(f.plot, { height: 210, x: { domain: [0, top], label: 'Price', format: n0 }, y: { domain: [0, g(mo) * 1.06], label: 'Density', format: n3 }, legend: [{ label: 'median', color: C4 }, { label: 'mean', color: C2 }], series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'vline', value: med, color: C4 }].concat(mn < top ? [{ type: 'vline', value: mn, color: C2 }] : []) });
      f.out.innerHTML = `<span>Median: <b>${n0(med)}</b></span><span>Mean: <b>${n0(mn)}</b></span><span>P(price below 100): <b>${p0(normCdf(-m.value * t.value / S))}</b></span>`;
      explain(f.calc, [
        ['Median:', T`100\cdot e^{${F(m.value * t.value, 2)}} = ${F(med, 1)}`],
        ['Mean:', T`100\cdot e^{${F(m.value * t.value, 2)} + ${F(S * S, 2)}/2} = ${F(mn, 1)}`],
        ['A few very high prices pull the mean above the median. Most investors end below the “average”: with volatility of 80% almost all.', null],
      ]);
    }
    upd();
  }

  function vizT(root) {
    const f = frame(root, 'Student’s t: thicker tails', 'Both distributions scaled to the same standard deviation of 1.');
    const v = slider(f.ctr, { label: 'Degrees of freedom', min: 3, max: 40, step: 1, value: 4, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Loss in standard deviations', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const c = Math.sqrt(v.value / (v.value - 2)), g = y => tp(y * c, v.value) * c, X = linspace(-5, 5, 120); let s = 0; const N = 2000, lo = Math.atan(x.value * c / Math.sqrt(v.value)), dl = (Math.PI / 2 - lo) / N; for (let i = 0; i < N; i++) { const a = lo + (i + 0.5) * dl, u = Math.sqrt(v.value) * Math.tan(a); s += tp(u, v.value) * Math.sqrt(v.value) / Math.cos(a) ** 2 * dl; } const q = normCdf(-x.value);
      draw(f.plot, { height: 210, x: { domain: [-5, 5], label: 'Standard deviations', format: n0 }, y: { domain: [0, Math.max(g(0), 0.4) * 1.05], label: 'Density', format: n1 }, legend: [{ label: 't distribution', color: C1 }, { label: 'normal', color: MUTED }], series: [{ type: 'line', data: X.map(y => [y, normPdf(y)]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(y => [y, g(y)]), color: C1, width: 3 }] });
      const e = y => (y > 1e-4 ? p2(y) : `once in ${n0(1 / y).length > 12 ? 'trillions' : n0(1 / y)}`);
      f.out.innerHTML = `<span>P(loss beyond ${n1(x.value)}σ): normal <b>${e(q)}</b>, t <b>${e(s)}</b></span><span>Kurtosis: <b>${v.value > 4 ? n1(3 * (v.value - 2) / (v.value - 4)) : 'infinite'}</b></span>`;
      explain(f.calc, [
        ['Variance of the t distribution:', T`\frac{\nu}{\nu - 2} = ${F(v.value / (v.value - 2), 2)}`],
        ['How many times more frequent is such a loss?', s / q < 1e6 ? T`\frac{P_t}{P_{normal}} = ${F(s / q, s / q < 10 ? 1 : 0)}` : T`\text{more than a million times}`],
        ['With growing degrees of freedom the curves coincide. Daily equity returns correspond roughly to 3 to 5 degrees of freedom.', null],
      ]);
    }
    upd();
  }

  function vizMix(root) {
    const f = frame(root, 'Mixture: calm days and stormy days', 'With a certain probability volatility is high, otherwise low. Both parts are normally distributed.');
    const p = slider(f.ctr, { label: 'Share of stormy days', min: 0, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Volatility on calm days', min: 0.004, max: 0.015, step: 0.001, value: 0.008, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Volatility on stormy days', min: 0.015, max: 0.06, step: 0.001, value: 0.03, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Mean on stormy days', min: -0.02, max: 0.02, step: 0.001, value: -0.004, format: h1 }, upd);
    function upd() {
      const q = 1 - p.value, mu = p.value * m.value, V = q * (a.value ** 2 + mu * mu) + p.value * (b.value ** 2 + (m.value - mu) ** 2), s = Math.sqrt(V), M3 = q * ((-mu) ** 3 + 3 * -mu * a.value ** 2) + p.value * ((m.value - mu) ** 3 + 3 * (m.value - mu) * b.value ** 2), M4 = q * (mu ** 4 + 6 * mu * mu * a.value ** 2 + 3 * a.value ** 4) + p.value * ((m.value - mu) ** 4 + 6 * (m.value - mu) ** 2 * b.value ** 2 + 3 * b.value ** 4), g = x => q * normPdf(x / a.value) / a.value + p.value * normPdf((x - m.value) / b.value) / b.value, X = linspace(-0.07, 0.07, 140);
      draw(f.plot, { height: 210, x: { domain: [-0.07, 0.07], label: 'Daily return', format: p0 }, y: { domain: [0, Math.max(g(0), normPdf(0) / s) * 1.05], label: 'Density', format: n0 }, legend: [{ label: 'mixture', color: C1 }, { label: 'normal with the same variance', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, normPdf((x - mu) / s) / s]), color: MUTED, dash: true, width: 2.4 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Volatility: <b>${p2(s)}</b></span><span>Skewness: <b>${n2(M3 / s ** 3)}</b></span><span>Kurtosis: <b>${n1(M4 / s ** 4)}</b></span>`;
      explain(f.calc, [
        ['Variance (with mean μ of the mixture):', T`${F(q, 2)}\cdot ${P(a.value, 1)}^2 + ${F(p.value, 2)}\cdot ${P(b.value, 1)}^2 + \text{spread of the means} = ${P(s, 2)}^2`],
        ['Two harmless normal distributions together produce thick tails, and skewness if their means differ. This is the simplest explanation of why markets are “not normal”.', null],
      ]);
    }
    upd();
  }

  function vizChi(root) {
    const f = frame(root, 'Chi-squared, exponential, beta', 'Three distributions for positive quantities. Choose one.');
    let mode = 0; const N = ['Chi-squared', 'Exponential', 'Beta'];
    N.forEach((n, i) => button(f, n, () => { mode = i; upd(); }));
    const a = slider(f.ctr, { label: 'First parameter (ν, mean β, α)', min: 1, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Second parameter (only beta: β)', min: 1, max: 12, step: 0.5, value: 6, format: n1 }, upd);
    function upd() {
      const A = a.value, B = b.value, g = [x => Math.exp((A / 2 - 1) * Math.log(x) - x / 2 - A / 2 * Math.log(2) - lgam(A / 2)), x => Math.exp(-x / A) / A, x => Math.exp((A - 1) * Math.log(x) + (B - 1) * Math.log(1 - x) + lgam(A + B) - lgam(A) - lgam(B))][mode], top = mode === 2 ? 1 : mode === 1 ? 4 * A : A + 5 * Math.sqrt(2 * A), X = linspace(top / 200, top * (mode === 2 ? 0.995 : 1), 120), Y = X.map(g), mu = [A, A, A / (A + B)][mode], v = [2 * A, A * A, A * B / ((A + B) ** 2 * (A + B + 1))][mode];
      draw(f.plot, { height: 200, x: { domain: [0, top], label: N[mode], format: mode === 2 ? n1 : n0 }, y: { domain: [0, Math.min(Math.max(...Y), 8 * mean(Y)) * 1.06], label: 'Density', format: n2 }, series: [{ type: 'line', data: X.map((x, i) => [x, Math.min(Y[i], 8 * mean(Y))]), color: C1, width: 3 }, { type: 'vline', value: mu, color: C4 }] });
      f.out.innerHTML = `<span><b>${N[mode]}</b>: mean <b>${n2(mu)}</b>, variance <b>${mode === 2 ? n3(v) : n2(v)}</b></span>`;
      explain(f.calc, [
        ['Mean and variance:', [T`\nu = ${F(A, 1)},\quad 2\nu = ${F(v, 1)}`, T`\beta = ${F(A, 1)},\quad \beta^2 = ${F(v, 1)}`, T`\frac{\alpha}{\alpha+\beta} = ${F(mu, 2)},\quad \frac{\alpha\beta}{(\alpha+\beta)^2(\alpha+\beta+1)} = ${F(v, 3)}`][mode]],
        [['Sum of ν squared standard normal variables; needed for tests about variances.', 'Waiting time until the next event if events arrive at a constant rate; without memory: whoever has already waited for ten minutes waits just as long again on average.', 'Values between 0 and 1: suitable for recovery rates.'][mode], null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which distribution fits?', 'Choose the most natural model.', [
    ['Will this one loan default, yes or no?', 0, 'Part 1', ''],
    ['Number of system failures per month.', 1, 'Part 1', 'Counts per unit of time.'],
    ['Number of exceptions of a 99% VaR in 250 independent days.', 0, 'Part 1', 'Binomial: sum of 250 yes/no variables.'],
    ['Price of a share in one year.', 2, 'Part 2', 'Positive and right-skewed.'],
    ['Recovery rate on defaulted bonds.', 3, 'Part 3', 'Between 0 and 1: beta.'],
    ['Time until the next default if the rate is constant.', 3, 'Part 3', 'Exponential.'],
    ['Average daily loss of a very large portfolio of independent small risks.', 2, 'Part 2', 'Central limit theorem: normal.'],
  ], ['Bernoulli, binomial', 'Poisson', 'Normal, lognormal', 'Exponential, beta']);

  KT.chapter({
    id: 'frm1qa/distributions', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 3',
    title: 'Common Univariate Random Variables',
    lead: 'There are more than two hundred named distributions; for the FRM exam a dozen will do. Whoever knows the question each answers does not have to memorise much. And whoever knows how two harmless normal distributions together create dangerous tails has understood the most important thing about financial markets.',
    tex: T`\htmlClass{c-beta}{X}\sim N(\mu,\sigma^2)\ \Rightarrow\ \htmlClass{c-prem}{Z} = \frac{X - \mu}{\sigma}\sim N(0,1)`,
    legend: [['c-beta', 'any normal variable'], ['c-prem', 'standardised: one table is enough']],
    story: [
      ['ds-dis', '<rect x="14" y="44" width="10" height="10" fill="currentColor"/><rect x="28" y="28" width="10" height="26" fill="currentColor"/><rect x="42" y="12" width="10" height="42" fill="var(--hero-accent)"/><rect x="56" y="20" width="10" height="34" fill="currentColor"/><rect x="70" y="34" width="10" height="20" fill="currentColor"/><rect x="84" y="46" width="10" height="8" fill="currentColor"/>', 'Discrete distributions', 'Counting defaults'],
      ['ds-nor', '<path d="M8 54 C40 54 44 10 60 10 S80 54 112 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 44 V54 M86 44 V54" stroke="var(--hero-accent)" stroke-width="5"/>', 'Normal and lognormal', 'Returns and prices'],
      ['ds-chi', '<path d="M10 54 C18 10 30 10 44 32 S80 52 110 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 14 C34 40 60 50 110 52" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Chi-squared, t and F', 'Relatives of the normal'],
      ['ds-mix', '<path d="M8 54 C46 54 50 6 60 6 S74 54 112 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M4 54 C30 50 42 34 60 34 S92 50 116 54" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Mixtures', 'Calm days, stormy days'],
    ],
    secs: [
      ['ds-theory', '0. Theory', 'Which question does each distribution answer?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Parameter</b><p>Number that determines a distribution, for example p or λ.</p></div>
<div><b>Bernoulli variable</b><p>1 with probability p, otherwise 0.</p></div>
<div><b>Rate λ</b><p>Average number of events per unit of time.</p></div>
<div><b>Degrees of freedom</b><p>Number of independent pieces of information in a sum of squares.</p></div>
<div><b>Standardising</b><p>Subtract the mean, divide by the standard deviation.</p></div>
<div><b>Tail</b><p>Range of extreme values.</p></div>
<div><b>Heavy-tailed</b><p>Extreme values more frequent than with the normal distribution.</p></div>
<div><b>Mixture</b><p>First draw at random which distribution applies, then draw from it.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Jacob Bernoulli counted successes (1713), Abraham de Moivre discovered the bell curve in 1733 as an approximation to this counting. Siméon Poisson described rare events in 1837; it became famous through Ladislaus Bortkiewicz, who used it in 1898 to describe deaths of Prussian cavalrymen from horse kicks. William Gosset worked for the Guinness brewery, was not allowed to publish under his name, and therefore called himself “Student” in 1908. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a family tree</h3>
<deal dt>
<p>Yes/no questions add up to the binomial distribution; rare ones to the Poisson; many of any kind to the normal. Its squares give chi-squared, and ratios of these give t and F. The exponential function of a normal variable is lognormal.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Trials are independent.</b> Binomial and Poisson presuppose it. Defaults in a recession are not, so real distributions are wider.</p>
<p><b>2. p or λ is constant.</b> If it fluctuates, a mixture with thicker tails arises.</p>
<p><b>3. Normality comes from adding.</b> Many small independent influences. A single large one destroys it.</p>
<p><b>4. Compounding leads to lognormality.</b> Multiplying many random factors means adding logarithms.</p>
</div>`],
      ['ds-dis', '1. Discrete distributions', 'Counting defaults', T`
<table class="t"><thead><tr><th>Distribution</th><th>Probability function</th><th>Mean</th><th>Variance</th></tr></thead><tbody>
<tr><td>Bernoulli(p)</td><td>$p^y(1-p)^{1-y}$</td><td>$p$</td><td>$p(1-p)$</td></tr>
<tr><td>Binomial(n, p)</td><td>$\binom ny p^y(1-p)^{n-y}$</td><td>$np$</td><td>$np(1-p)$</td></tr>
<tr><td>Poisson(λ)</td><td>$\lambda^y e^{-\lambda}/y!$</td><td>$\lambda$</td><td>$\lambda$</td></tr>
</tbody></table>
<viz vizBin>
<p>Sums of independent Poisson variables are again Poisson-distributed: rates are added. For double the period, double λ.</p>
<viz vizCase>`],
      ['ds-nor', '2. Normal and lognormal', 'Returns and prices', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Normal density</span>$$f(x) = \frac{1}{\sigma\sqrt{2\pi}}\,e^{-\frac{(x-\mu)^2}{2\sigma^2}}$$</div><div class="fcard"><span class="flabel">Lognormal</span>$$\ln Y\sim N(\mu,\sigma^2),\ E[Y] = e^{\mu+\sigma^2/2}$$</div></div>
<viz vizNorm>
<viz vizLog>
<p>Why is the normal distribution so popular? Sums of independent normal variables are again normal; it is determined by two parameters; and the central limit theorem leads to it. The binomial distribution, for example, resembles it once $np$ and $n(1-p)$ both exceed about 10.</p>`],
      ['ds-chi', '3. Chi-squared, t and F', 'Relatives of the normal', T`
<table class="t"><thead><tr><th>Distribution</th><th>Arises from</th><th>Mean</th><th>Use</th></tr></thead><tbody>
<tr><td>Chi-squared(ν)</td><td>$\sum_{i=1}^{\nu} Z_i^2$</td><td>ν</td><td>tests of a variance, Jarque–Bera</td></tr>
<tr><td>Student’s t(ν)</td><td>$Z/\sqrt{W/\nu}$</td><td>0</td><td>tests with estimated variance, heavy tails</td></tr>
<tr><td>F(ν₁, ν₂)</td><td>$\dfrac{W_1/\nu_1}{W_2/\nu_2}$</td><td>$\nu_2/(\nu_2-2)$</td><td>joint tests in regressions</td></tr>
<tr><td>Exponential(β)</td><td>waiting time with rate $1/\beta$</td><td>β</td><td>time to default</td></tr>
<tr><td>Beta(α, β)</td><td>values between 0 and 1</td><td>$\alpha/(\alpha+\beta)$</td><td>recovery rates</td></tr>
<tr><td>Uniform(a, b)</td><td>all values equally likely</td><td>$(a+b)/2$</td><td>random numbers; variance $(b-a)^2/12$</td></tr>
</tbody></table>
<viz vizT>
<viz vizChi>`],
      ['ds-mix', '4. Mixtures', 'Calm days, stormy days', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Density of the mixture</span>$$f(x) = \sum_i w_i f_i(x)$$</div><div class="fcard"><span class="flabel">Moments</span>$$E[X^k] = \sum_i w_i E[X_i^k]$$</div></div>
<viz vizMix>
<p>A mixture is not a sum of random variables: it is not that 90% of the calm return is added to 10% of the stormy one, but on each day exactly one of the two worlds applies. Mixtures help to model skewness, heavy tails and distributions with two peaks. Example: before a referendum an exchange rate may have two humps, one for “yes” and one for “no”.</p>`],
      ['ds-prac', 'In practice', 'Choosing a distribution for operational losses', T`
<ol class="steps">
<li><b>Separate</b><span class="who">operational risk</span><p>Number of events a year and amount per event are modelled separately.</p></li>
<li><b>Frequency</b><span class="who">quant</span><p>Start with Poisson. If the variance is clearly greater than the mean, the rate fluctuates.</p></li>
<li><b>Severity</b><span class="who">quant</span><p>Lognormal is a first attempt; examine the tail separately.</p></li>
<li><b>Estimate parameters</b><span class="who">quant</span><p>From own data and those of other banks.</p></li>
<li><b>Compare</b><span class="who">validation</span><p>Observed against theoretical quantiles in a chart.</p></li>
<li><b>Simulate</b><span class="who">quant</span><p>Draw the number, then the amounts, add up, 100,000 times.</p></li>
<li><b>Test sensitivity</b><span class="who">risk</span><p>How much does the 99.9% quantile change with a different distribution that fits the data equally well?</p></li>
<li><b>Decide</b><span class="who">risk committee</span><p>Show the range, not only the preferred model.</p></li>
</ol>`],
    ],
    deals: {
      dt: { w: 740, h: 270, aria: 'Family tree of distributions', nodes: { B: { x: 90, y: 65, label: 'Bernoulli', sub: 'yes or no', kind: 'me', w: 120 }, I: { x: 285, y: 65, label: 'Binomial', sub: 'n of them', kind: 'bank', w: 120 }, N: { x: 480, y: 65, label: 'Normal', sub: 'very many', kind: 'me', w: 120 }, L: { x: 660, y: 65, label: 'Lognormal', sub: 'exp of it', kind: 'bank', w: 115 }, P: { x: 285, y: 205, label: 'Poisson', sub: 'rare events', kind: 'bank', w: 120 }, C: { x: 480, y: 205, label: 'Chi-squared', sub: 'sum of squares', kind: 'bank', w: 125 }, T: { x: 660, y: 205, label: 't and F', sub: 'ratios', kind: 'mkt', w: 115 } }, edges: [{ from: 'B', to: 'I', label: '', color: 'c1' }, { from: 'I', to: 'N', label: '', color: 'c1' }, { from: 'N', to: 'L', label: '', color: 'c1' }, { from: 'I', to: 'P', label: '', color: 'c2' }, { from: 'N', to: 'C', label: '', color: 'c4' }, { from: 'C', to: 'T', label: '', color: 'c4' }], caption: 'Few basic building blocks, many descendants.' },
    },
    viz: { vizBin, vizCase, vizNorm, vizLog, vizT, vizChi, vizMix },
    qa: [
      ['When is the Poisson distribution suitable, and how is it related to the binomial?', 'It describes the number of events in a fixed period if they occur independently at a constant rate; mean and variance both equal the rate. It is the limit of the binomial distribution for many trials with a small probability, where np stays constant. If observed variance is clearly larger than the mean, the rate probably fluctuates or events cluster.', ['counts per period', 'limit of the binomial', 'variance = mean']],
      ['Why are returns often modelled as normal and prices as lognormal?', 'Log returns over long periods are sums of many short-term returns, so that the central limit theorem suggests normality. The price is the initial price times the exponential function of this sum and is therefore lognormal. This also ensures that prices cannot become negative. The mean of the price exceeds the median because the distribution is skewed to the right.', ['sums', 'exponential function', 'positive, right-skewed']],
      ['How are chi-squared, t and F distributions connected with the normal distribution?', 'The sum of ν squared independent standard normal variables follows a chi-squared distribution. A standard normal variable divided by the root of an independent chi-squared variable over its degrees of freedom follows a t distribution. The ratio of two independent chi-squared variables, each divided by its degrees of freedom, follows an F distribution. They arise in tests because variances have to be estimated.', ['sum of squares', 't', 'F']],
      ['What is a mixture distribution, and which properties can it create?', 'A distribution in which chance first selects one of several components and then a value is drawn from it. The density is the weighted average of the densities. Mixing normal distributions with different variances produces heavy tails; different means produce skewness or several peaks. This explains, for example, why returns are heavy-tailed if volatility changes.', ['two-stage', 'heavy tails', 'skewness, several peaks']],
      ['What does the t distribution offer for modelling returns, and what is its limit?', 'It has an additional parameter for tail thickness; with few degrees of freedom extreme losses are far more frequent than under normality. With growing degrees of freedom it approaches the normal distribution. For modelling it is scaled to the desired variance, which exists only above two degrees of freedom. It is symmetrical and thus cannot represent skewness.', ['tail parameter', 'scaling', 'symmetrical']],
    ],
    probs: [
      ['VaR exceptions (3 points)', 'A 99% VaR is exceeded independently with 1% on each of 250 days. Mean and standard deviation of the number? P(no exception) with binomial and Poisson?', [
        ['Moments', T`$$2.5;\quad \sqrt{2.475} = 1.57$$`],
        ['Binomial', T`$$0.99^{250} = 8.1\%$$`],
        ['Poisson', T`$$e^{-2.5} = 8.2\%$$`]]],
      ['Poisson (2 points)', 'On average 5 bonds default a month. P(exactly 2)? P(none in one week, a quarter of a month)?', [
        ['Two', T`$$\frac{25e^{-5}}{2} = 8.4\%$$`],
        ['Week', T`$$e^{-1.25} = 28.7\%$$`]]],
      ['Normal (3 points)', 'Return N(7%, 16%²). P(R &lt; −20%)? 1% quantile?', [
        ['z', T`$$(-20 - 7)/16 = -1.69\ \Rightarrow\ 4.6\%$$`],
        ['Quantile', T`$$7 - 2.326\cdot 16 = -30.2\%$$`]]],
      ['Lognormal (3 points)', 'Log return over 3 years N(15%, 0.27); price today 100. Median, mean and P(price &lt; 100)?', [
        ['Median', T`$$100e^{0.15} = 116.2$$`],
        ['Mean', T`$$100e^{0.15 + 0.135} = 133.0$$`],
        ['Probability', T`$$\Phi(-0.15/0.5196) = \Phi(-0.29) = 38.6\%$$`]]],
      ['Mixture (3 points)', '90% of days: volatility 0.8%; 10%: 3%; both means zero. Volatility and kurtosis?', [
        ['Variance', T`$$0.9\cdot 0.64 + 0.1\cdot 9 = 1.476\ \Rightarrow\ 1.21\%$$`],
        ['Fourth moment', T`$$3(0.9\cdot 0.4096 + 0.1\cdot 81) = 25.4$$`],
        ['Kurtosis', T`$$25.4/1.476^2 = 11.7$$`]]],
    ],
    mcq: [
      ['Variance of a binomial distribution with n = 100 and p = 0.2:', ['16', '20', '4', '80'], 0, 'n · p · (1 − p) = 100 · 0.2 · 0.8 = 16. The mean would be 20.'],
      ['A Poisson variable has mean 4. Its variance is:', ['4', '16', '2', '0.25'], 0, 'With the Poisson distribution mean and variance are the same parameter λ.'],
      ['X ~ N(10, 4). P(X > 13) is about:', ['6.7%', '22.7%', '15.9%', '2.3%'], 0, 'σ = 2, z = 1.5.'],
      ['The sum of 5 squared independent standard normal variables follows:', ['chi-squared with 5 degrees of freedom', 't with 5 degrees of freedom', 'a normal distribution', 'an F distribution (1, 5)'], 0, 'This is precisely its definition. The number of squares gives the degrees of freedom.'],
      ['ln Y ~ N(0, 0.5). E[Y] is about:', ['1.28', '1.00', '1.65', '0.78'], 0, 'e^{0.25}.'],
      ['A distribution suitable for recovery rates between 0 and 1:', ['beta', 'Poisson', 'normal', 'chi-squared'], 0, 'It is defined exactly between 0 and 1 and can take on almost any shape there. The normal distribution would also permit values below 0.'],
      ['Mixing two normal distributions with zero means and different variances gives:', ['a symmetrical distribution with heavy tails', 'a normal distribution', 'a skewed distribution with thin tails', 'a uniform distribution'], 0, 'The calm component heaps values in the centre, the wild one supplies the extremes. Skewness would require different means.'],
      ['Exponential distribution with a mean of 5 years. P(no default within 5 years):', ['36.8%', '50.0%', '63.2%', '20.0%'], 0, 'e^{−1}.'],
      ['As the degrees of freedom rise, the t distribution approaches:', ['the standard normal distribution', 'the lognormal distribution', 'the uniform distribution', 'the chi-squared distribution'], 0, 'With more observations the estimated variance becomes reliable, and this extra uncertainty disappears.'],
      ['Variance of a uniform distribution on [0, 12]:', ['12', '6', '144', '3'], 0, '144/12.'],
      ['X ~ Poisson(2), Y ~ Poisson(3), independent. X + Y follows:', ['Poisson(5)', 'Poisson(6)', 'binomial(5, 0.5)', 'normal(5, 5) exactly'], 0, 'Sums of independent Poisson variables are again Poisson, and their parameters add: 2 + 3.'],
      ['About what share of a normal distribution lies within ±1.96 standard deviations?', ['95%', '90%', '99%', '68%'], 0, '2.5% lies beyond on each side. For 90% the limits would be ±1.645, for 99% ±2.576.'],
    ],
    sum: {
      formulas: [['binomial', T`$\binom ny p^y(1-p)^{n-y}$`, 'mean np, variance np(1−p)'], ['Poisson', T`$\lambda^y e^{-\lambda}/y!$`, 'mean = variance = λ'], ['standardise', T`$z = (x-\mu)/\sigma$`, '1.645; 1.96; 2.326; 2.576'], ['lognormal', T`$E[Y] = e^{\mu + \sigma^2/2}$`, 'median e^μ'], ['mixture', T`$\sum w_i f_i(x)$`, 'heavy tails']],
      mistakes: [['N(10, 4) has σ = 4.', 'The second number is the variance: σ = 2.'], ['Mean of the lognormal = e^μ.', 'That is the median.'], ['Mixture = weighted sum of variables.', 'Weighted average of densities.'], ['t has variance 1.', 'ν/(ν − 2).']],
      terms: [['Bernoulli', 'yes/no'], ['rate λ', 'events per period'], ['degrees of freedom', 'ν'], ['heavy tails', 'kurtosis above 3'], ['memoryless', 'property of the exponential distribution'], ['mixture', 'two-stage random draw']],
      goals: [['Discrete distributions', '<a href="#ds-dis">Part 1</a>, T1, P1, P2'], ['Normal, lognormal', '<a href="#ds-nor">Part 2</a>, T2, P3, P4'], ['Uniform, chi-squared, t, F, exponential, beta', '<a href="#ds-chi">Part 3</a>, T3, T5'], ['Mixture distributions', '<a href="#ds-mix">Part 4</a>, T4, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/random">Random Variables</a>. Next: <a href="#/frm1qa/multivariate">Multivariate Random Variables</a>.',
    },
    defs: { n: ['Number of trials', ''], p: ['Probability of success', ''], l: ['Rate', 'average number of events'], m: ['Mean', 'for the lognormal: of the logarithm'], s: ['Standard deviation', ''], nu: ['Degrees of freedom', ''], Z: ['Standard normal variable', ''], w: ['Weight of the component', ''], X: ['Random variable', ''] },
    symbols: [['n', 'n'], ['p', 'p'], [T`\lambda`, 'l'], [T`\mu`, 'm'], [T`\sigma`, 's'], [T`\nu`, 'nu'], ['Z', 'Z'], ['w_i', 'w'], ['X', 'X']],
    terms: [['central limit theorem', 'Averages of many independent values are approximately normally distributed.'], ['log return', 'Natural logarithm of the price ratio.'], ['recovery rate', 'Share of the claim recovered after a default.'], ['clusters', 'Accumulations in time.']],
  });
})();
