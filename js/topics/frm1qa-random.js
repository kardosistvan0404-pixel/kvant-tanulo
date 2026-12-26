/* FRM Part I · Quantitative Analysis · Random Variables
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizPmf(root) {
    const f = frame(root, 'From probability function to distribution function', 'Number of late payments of a customer in a year: values 0 to 4. Set the weights; they are scaled to 100%.');
    const W = [5, 3, 1, 0.6, 0.4], S = W.map((w, i) => slider(f.ctr, { label: `Weight of ${i}`, min: 0, max: 5, step: 0.1, value: w, format: n1 }, upd));
    function upd() {
      const t = S.reduce((u, s) => u + s.value, 0) || 1, pr = S.map(s => s.value / t), cdf = pr.map((_, i) => pr.slice(0, i + 1).reduce((a, b) => a + b, 0)), E = pr.reduce((u, x, i) => u + i * x, 0), V = pr.reduce((u, x, i) => u + (i - E) ** 2 * x, 0);
      const st = []; pr.forEach((_, i) => { st.push([i, cdf[i]], [i + 1, cdf[i]]); });
      draw(f.plot, { height: 210, x: { domain: [-0.5, 5], label: 'Value x', format: v => (Number.isInteger(v) && v >= 0 ? String(v) : '') }, y: { domain: [0, 1.04], label: 'Probability', format: p0 }, legend: [{ label: 'f(x) = P(X = x)', color: C2 }, { label: 'F(x) = P(X ≤ x)', color: C1 }], series: [{ type: 'line', data: [[-0.5, 0], [0, 0]].concat(st), color: C1, width: 3 }, { type: 'points', data: pr.map((x, i) => [i, x]), color: C2, r: 7 }] });
      f.out.innerHTML = `<span>E[X] = <b>${n2(E)}</b></span><span>Variance = <b>${n2(V)}</b></span><span>P(X ≤ 1) = <b>${p1(cdf[1])}</b></span>`;
      explain(f.calc, [
        ['Expected value:', T`${pr.map((x, i) => T`${i}\cdot ${F(x, 2)}`).join(' + ')} = ${F(E, 2)}`],
        ['Variance:', T`E[X^2] - E[X]^2 = ${F(V + E * E, 2)} - ${F(E, 2)}^2 = ${F(V, 2)}`],
        ['The distribution function is the running total of the probability function; its jumps are the individual probabilities.', null],
      ]);
    }
    upd();
  }

  function vizJen(root) {
    const f = frame(root, 'The expected value does not pass through a curve', 'A share is worth 100; in a year it will be 100 + d or 100 − d with equal probability. Call option with a given strike.');
    const d = slider(f.ctr, { label: 'Fluctuation d', min: 0, max: 80, step: 5, value: 40, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike', min: 60, max: 140, step: 5, value: 100, format: n0 }, upd);
    function upd() {
      const g = x => Math.max(0, x - K.value), e = (g(100 + d.value) + g(100 - d.value)) / 2, X = linspace(20, 180, 60);
      draw(f.plot, { height: 210, x: { domain: [20, 180], label: 'Share price S', format: n0 }, y: { domain: [0, Math.max(40, g(180)) * 1.02], label: 'Payoff', format: n0 }, legend: [{ label: 'max(S − K, 0)', color: C1 }, { label: 'average of the payoffs', color: C2 }, { label: 'payoff of the average', color: C4 }], series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'line', data: [[100 - d.value, g(100 - d.value)], [100 + d.value, g(100 + d.value)]], color: C2, dash: true, width: 2.4 }, { type: 'points', data: [[100, e]], color: C2, r: 7 }, { type: 'points', data: [[100, g(100)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>E[payoff] = <b>${n1(e)}</b></span><span>Payoff at E[S] = <b>${n1(g(100))}</b></span>`;
      explain(f.calc, [
        ['Average of the payoffs:', T`\tfrac12\max(${100 + d.value} - ${K.value}, 0) + \tfrac12\max(${100 - d.value} - ${K.value}, 0) = ${F(e, 1)}`],
        ['The difference is the reason why options have value and why it rises with volatility: Jensen’s inequality for convex functions.', T`E[g(X)] \ge g(E[X])`],
      ]);
    }
    upd();
  }

  function vizMom(root) {
    const f = frame(root, 'Four moments of a return', 'Three scenarios: crash, normal, boom. Set returns and probabilities.');
    const c = slider(f.ctr, { label: 'Crash return', min: -0.6, max: -0.05, step: 0.01, value: -0.3, format: p0 }, upd), pc = slider(f.ctr, { label: 'Crash probability', min: 0.01, max: 0.45, step: 0.01, value: 0.05, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Boom return', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd), pb = slider(f.ctr, { label: 'Boom probability', min: 0.01, max: 0.45, step: 0.01, value: 0.25, format: p0 }, upd);
    function upd() {
      const X = [c.value, 0.05, b.value], Q = [pc.value, 1 - pc.value - pb.value, pb.value], E = X.reduce((u, x, i) => u + x * Q[i], 0), M = k => X.reduce((u, x, i) => u + (x - E) ** k * Q[i], 0), s = Math.sqrt(M(2)), sk = M(3) / s ** 3, ku = M(4) / s ** 4;
      f.plot.innerHTML = bars(['Crash', 'Normal (+5%)', 'Boom'].map((n, i) => ({ label: `${n} ${h0(X[i])}`, w: 100 * Q[i], color: [C2, MUTED, C1][i], text: p0(Q[i]) })));
      f.out.innerHTML = `<span>Mean: <b>${p2(E)}</b></span><span>Standard deviation: <b>${p1(s)}</b></span><span>Skewness: <b>${n2(sk)}</b></span><span>Kurtosis: <b>${n2(ku)}</b></span>`;
      explain(f.calc, [
        ['Mean:', T`${X.map((x, i) => T`${pr(x)}\cdot ${F(Q[i], 2)}`).join(' + ')} = ${P(E, 2)}`],
        ['Skewness:', T`\frac{E[(X-\mu)^3]}{\sigma^3} = \frac{${F(1e4 * M(3), 2)}\cdot 10^{-4}}{${F(1e4 * s ** 3, 2)}\cdot 10^{-4}} = ${F(sk, 2)}`],
        ['A small probability of a big crash makes skewness negative and kurtosis exceed 3, the value of the normal distribution. Mean and standard deviation alone would not reveal it.', null],
      ]);
    }
    const pr = x => (x < 0 ? `(${F(x, 2)})` : F(x, 2));
    upd();
  }

  function vizLin(root) {
    const f = frame(root, 'Shift and stretch: Y = a + bX', 'X: return of a share with mean 8%, standard deviation 20%, skewness −0.6, kurtosis 5, median 9%, interquartile range 25%.');
    const a = slider(f.ctr, { label: 'a (constant)', min: -0.1, max: 0.1, step: 0.01, value: 0.02, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'b (factor)', min: -2, max: 2, step: 0.1, value: -0.5, format: n1 }, upd);
    function upd() {
      const B = b.value, z = Math.abs(B) < 1e-9;
      f.plot.innerHTML = table(['', 'X', 'Y = a + bX', 'Rule'], [['Mean', '8.0%', p1(a.value + B * 0.08), 'a + b·mean'], ['Standard deviation', '20.0%', p1(Math.abs(B) * 0.2), '|b|·σ'], ['Variance', '0.0400', n4(B * B * 0.04), 'b²·σ²'], ['Skewness', '−0.60', z ? 'none' : n2(-0.6 * Math.sign(B)), 'sign of b'], ['Kurtosis', '5.00', z ? 'none' : '5.00', 'unchanged'], ['Median', '9.0%', p1(a.value + B * 0.09), 'a + b·median'], ['Interquartile range', '25.0%', p1(Math.abs(B) * 0.25), '|b|·range']], []);
      f.out.innerHTML = `<span>${z ? 'b = 0: Y is a constant, no risk' : B < 0 ? 'Negative factor: a short position reverses the skewness' : 'Positive factor: shape unchanged'}</span>`;
      explain(f.calc, [
        ['Mean:', T`${F(a.value, 2)} + (${F(B, 1)})\cdot 0.08 = ${F(a.value + B * 0.08, 3)}`],
        ['Standard deviation:', T`|${F(B, 1)}|\cdot 0.20 = ${F(Math.abs(B) * 0.2, 2)}`],
        ['Shape measures are free of units. Only the sign of b can turn over the skewness: whoever sells short a share with crash risk owns a position with a chance of a windfall.', null],
      ]);
    }
    upd();
  }

  function vizPdf(root) {
    const f = frame(root, 'Density: area is probability', 'Time to repair a system failure, exponentially distributed.');
    const m = slider(f.ctr, { label: 'Average duration (hours)', min: 0.2, max: 6, step: 0.1, value: 2, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'From (hours)', min: 0, max: 9, step: 0.1, value: 1, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Width of the interval', min: 0.1, max: 5, step: 0.1, value: 2, format: n1 }, upd);
    function upd() {
      const g = x => Math.exp(-x / m.value) / m.value, G = x => 1 - Math.exp(-x / m.value), b = a.value + w.value, X = linspace(0, 10, 100), pr = G(b) - G(a.value);
      draw(f.plot, { height: 210, x: { domain: [0, 10], label: 'Hours', format: n0 }, y: { domain: [0, g(0) * 1.05], label: 'Density f(x)', format: n1 }, series: [{ type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'area', data: linspace(a.value, Math.min(10, b), 40).map(x => [x, g(x)]), color: C2 }] });
      f.out.innerHTML = `<span>P(${n1(a.value)} ≤ X ≤ ${n1(b)}) = <b>${p1(pr)}</b></span><span>Height at the left edge: <b>${n2(g(a.value))}</b>${g(a.value) > 1 ? ' (a density may exceed 1)' : ''}</span>`;
      explain(f.calc, [
        ['Difference of the distribution function:', T`F(${F(b, 1)}) - F(${F(a.value, 1)}) = (1 - e^{-${F(b / m.value, 2)}}) - (1 - e^{-${F(a.value / m.value, 2)}}) = ${P(pr, 1)}`],
        ['Approximation height · width:', T`${F(g(a.value), 3)}\cdot ${F(w.value, 1)} = ${F(g(a.value) * w.value, 3)}`],
        ['The probability of an exact value is zero for continuous variables. The density says how much probability lies around it per unit of width.', null],
      ]);
    }
    upd();
  }

  function vizQ(root) {
    const f = frame(root, 'Reading a distribution backwards: quantiles', 'Distribution function of a daily loss (million). Two thousand simulated days, with some jumps.');
    const q = slider(f.ctr, { label: 'Probability α', min: 0.01, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const j = slider(f.ctr, { label: 'Days with a jump', min: 0, max: 0.1, step: 0.01, value: 0.03, format: p0 }, upd);
    function upd() {
      const R = rng(8), D = Array.from({ length: 2000 }, () => 2 * normal(R) + (R() < j.value ? 6 : 0)).sort((a, b) => a - b), Q = p => D[Math.max(0, Math.ceil(p * 2000) - 1)], v = Q(q.value), E = mean(D);
      draw(f.plot, { height: 220, x: { domain: [-7, 13], label: 'Loss', format: n0 }, y: { domain: [0, 1.03], label: 'F(x)', format: p0 }, series: [{ type: 'line', data: D.filter((_, i) => i % 10 === 0).map((x, i) => [x, i * 10 / 2000]), color: C1, width: 3 }, { type: 'line', data: [[-7, q.value], [v, q.value], [v, 0]], color: C2, dash: true, width: 2.4 }, { type: 'points', data: [[v, q.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Quantile: <b>${n2(v)}</b></span><span>Median: <b>${n2(Q(0.5))}</b>, mean: <b>${n2(E)}</b></span><span>Interquartile range: <b>${n2(Q(0.75) - Q(0.25))}</b></span>`;
      explain(f.calc, [
        ['Quantile function, inverse of the distribution function:', T`Q(${F(q.value, 2)}) = F^{-1}(${F(q.value, 2)}) = ${F(v, 2)}`],
        ['VaR at the 95% level is nothing other than the 95% quantile of losses. Median and interquartile range react hardly at all to the jumps, mean and standard deviation do.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/random', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 2',
    title: 'Random Variables',
    lead: 'A random variable turns events into numbers with which we can calculate. Four of them, the moments, summarise almost everything a portfolio manager wants to know, and the fifth, the quantile, is the one that keeps risk managers awake at night.',
    tex: T`E[X] = \sum_x \htmlClass{c-beta}{x}\cdot\htmlClass{c-prem}{f(x)}`,
    legend: [['c-beta', 'possible value'], ['c-prem', 'its probability']],
    story: [
      ['rv-pmf', '<rect x="16" y="34" width="14" height="20" fill="currentColor"/><rect x="38" y="16" width="14" height="38" fill="currentColor"/><rect x="60" y="26" width="14" height="28" fill="currentColor"/><path d="M12 54 H88 M88 10 H110" stroke="var(--hero-accent)" stroke-width="4"/>', 'PMF, PDF and CDF', 'Three views of the same thing'],
      ['rv-exp', '<path d="M12 44 H108" stroke="currentColor" stroke-width="5"/><path d="M60 46 L48 60 H72 Z" fill="var(--hero-accent)"/><circle cx="26" cy="34" r="8" fill="currentColor"/><circle cx="80" cy="34" r="8" fill="currentColor"/><circle cx="98" cy="34" r="8" fill="currentColor"/>', 'Expectations', 'The centre of gravity'],
      ['rv-mom', '<path d="M8 54 C34 54 34 10 48 10 C64 10 66 48 112 52" fill="none" stroke="currentColor" stroke-width="5"/><path d="M48 10 V54" stroke="var(--hero-accent)" stroke-width="4"/>', 'Moments', 'Location, width, skewness, tails'],
      ['rv-qua', '<path d="M10 54 C44 54 50 10 110 10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 18 H78 V54" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="6 4"/>', 'Quantiles', 'Reading backwards'],
    ],
    secs: [
      ['rv-theory', '0. Theory', 'Turning events into numbers', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Random variable X</b><p>Rule that assigns a number to every outcome.</p></div>
<div><b>Realisation x</b><p>The value that actually occurred.</p></div>
<div><b>Discrete</b><p>Countable values: number of defaults.</p></div>
<div><b>Continuous</b><p>Every value in a range: a return.</p></div>
<div><b>Support</b><p>Values the variable can take.</p></div>
<div><b>Expected value</b><p>Average weighted by probability.</p></div>
<div><b>Moment</b><p>Expected value of a power of X.</p></div>
<div><b>Quantile</b><p>Value below which a given share of probability lies.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Christiaan Huygens introduced the expected value in 1657 as the fair price of a game. The word “moment” is borrowed from mechanics: the expected value is the centre of gravity of a rod with weights at the possible values, the variance its resistance to rotation. Karl Pearson added skewness and kurtosis in the 1890s, because the measurements of crabs in the bay of Naples were not normally distributed. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: one object, several descriptions</h3>
<p>A distribution can be described completely by its probability function or density, by its distribution function, or by its quantile function. Whoever knows one knows all. <b>Moments</b> are the summary for those who have no time for the whole, and they lose information in the process: very different distributions may have the same mean and variance.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The moments exist.</b> With very thick tails the variance, or even the mean, is infinite; averages from data then never settle down.</p>
<p><b>2. The expected value is linear.</b> $E[a + bX + cY] = a + bE[X] + cE[Y]$, even with dependence. But this applies to sums, not to curved functions.</p>
<p><b>3. The distribution is known.</b> In this chapter yes; from <a href="#/frm1qa/moments">Sample Moments</a> on it has to be estimated.</p>
<p><b>4. It remains the same.</b> Volatility changes over time; see <a href="#/frm1vrm/volatility">Measuring and Monitoring Volatility</a>.</p>
</div>`],
      ['rv-pmf', '1. PMF, PDF and CDF', 'Three views of the same thing', T`
<table class="t"><thead><tr><th></th><th>Discrete</th><th>Continuous</th></tr></thead><tbody>
<tr><td>Description</td><td>probability mass function $f(x) = P(X = x)$</td><td>density $f(x)$, probability = area</td></tr>
<tr><td>Conditions</td><td>$f(x)\ge 0$, sum 1</td><td>$f(x)\ge 0$, area 1</td></tr>
<tr><td>Distribution function</td><td>$F(x) = \sum_{t\le x} f(t)$, steps</td><td>$F(x) = \int_{-\infty}^x f(t)\,dt$, smooth</td></tr>
<tr><td>Exact value</td><td>may have positive probability</td><td>probability zero</td></tr>
</tbody></table>
<viz vizPmf>
<viz vizPdf>`],
      ['rv-exp', '2. Expectations', 'The centre of gravity', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Discrete</span>$$E[g(X)] = \sum_x g(x)f(x)$$</div><div class="fcard"><span class="flabel">Continuous</span>$$E[g(X)] = \int g(x)f(x)\,dx$$</div></div>
<viz vizJen>`],
      ['rv-mom', '3. Moments', 'Location, width, skewness, tails', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Mean</span>$$\mu = E[X]$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Variance</span>$$\sigma^2 = E[(X-\mu)^2] = E[X^2] - \mu^2$$</div><div class="fcard"><span class="flabel">Skewness</span>$$\frac{E[(X-\mu)^3]}{\sigma^3}$$</div><div class="fcard"><span class="flabel">Kurtosis</span>$$\frac{E[(X-\mu)^4]}{\sigma^4}$$</div></div>
<viz vizMom>
<p>The kurtosis of the normal distribution is 3; what exceeds it is called excess kurtosis. Equity returns typically have negative skewness and kurtosis well above 3.</p>
<viz vizLin>`],
      ['rv-qua', '4. Quantiles', 'Reading backwards', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Quantile function</span>$$Q(\alpha) = \inf\{x:\ F(x)\ge\alpha\}$$</div><div class="fcard"><span class="flabel">Interquartile range</span>$$IQR = Q(0.75) - Q(0.25)$$</div></div>
<viz vizQ>
<p>If the distribution is symmetrical, mean and median coincide. With right skewness the mean usually lies above the median: a few large values pull it. The most frequent value is the <b>mode</b>; there may be several. Applying the quantile function to uniformly distributed random numbers produces random numbers from any distribution, the basis of all <a href="#/frm1qa/simulation">simulation</a>.</p>`],
      ['rv-prac', 'In practice', 'Describing a loss history', T`
<ol class="steps">
<li><b>Look</b><span class="who">analyst</span><p>First a histogram, then numbers.</p></li>
<li><b>Discrete or continuous?</b><span class="who">analyst</span><p>Number of events and size of losses need different distributions.</p></li>
<li><b>Location</b><span class="who">analyst</span><p>Mean and median together. If they differ widely, ask why.</p></li>
<li><b>Width</b><span class="who">analyst</span><p>Standard deviation and interquartile range.</p></li>
<li><b>Shape</b><span class="who">quant</span><p>Skewness and kurtosis; how much do they change if the largest value is removed?</p></li>
<li><b>Tail</b><span class="who">risk</span><p>95% and 99% quantiles, average beyond them.</p></li>
<li><b>Transform</b><span class="who">quant</span><p>Losses are often better understood on a logarithmic scale.</p></li>
<li><b>Report</b><span class="who">risk</span><p>Never the mean alone: “4 million on average, but 60 million in the worst year of twenty”.</p></li>
</ol>`],
    ],
    viz: { vizPmf, vizPdf, vizJen, vizMom, vizLin, vizQ },
    qa: [
      ['Explain the relationship between probability mass function, density and distribution function.', 'The probability mass function gives the probability of each value of a discrete variable. For continuous variables every single value has probability zero; the density gives probability per unit of width, and the area under it is a probability. The distribution function gives P(X ≤ x) in both cases: as a sum of the mass function or as an integral of the density. Conversely the mass function is the jump and the density the slope of the distribution function.', ['mass / area', 'cumulative', 'jump / derivative']],
      ['What do the four common moments describe, and which of them are important for risk?', 'Mean: location. Variance: dispersion around it. Skewness: asymmetry; negative values mean that large losses are more likely than equally large gains. Kurtosis: weight of the tails; values above 3 mean more extreme events than with the normal distribution. For risk, skewness and kurtosis are important because volatility treats gains and losses alike and understates extreme events.', ['location, width', 'asymmetry', 'tails']],
      ['How do moments change under a linear transformation Y = a + bX?', 'The mean becomes a + b times the mean, the variance b² times the variance, the standard deviation |b| times. Skewness keeps its size and changes sign if b is negative; kurtosis does not change. Median and interquartile range follow the same rules as mean and standard deviation: a + b·median, and |b| times the range.', ['mean and median', 'b², |b|', 'skewness: sign, kurtosis: none']],
      ['Why is E[g(X)] generally different from g(E[X])? Give a financial example.', 'Because the expected value can be interchanged only with linear functions. A call option pays nothing if the price ends at its expected value equal to the strike, but pays something in half of the cases if it fluctuates. The average payoff is therefore positive. For convex functions Jensen’s inequality states that E[g(X)] is at least g(E[X]).', ['only for linear functions', 'option', 'Jensen']],
      ['What are the advantages of quantile-based measures over moments?', 'Median and interquartile range always exist, even if the variance is infinite, and hardly react to outliers. Quantiles directly answer questions such as “which loss is not exceeded in 99% of cases?”. Disadvantages: quantiles of sums cannot be calculated from the individual quantiles, and they ignore how large values beyond them are.', ['always exist, robust', 'VaR', 'not additive']],
    ],
    probs: [
      ['Moments of a discrete variable (3 points)', 'X takes the values 0, 1, 2 with probabilities 0.5, 0.3, 0.2. Mean, variance, F(1)?', [
        ['Mean', T`$$0.3 + 0.4 = 0.7$$`],
        ['Variance', T`$$E[X^2] = 0.3 + 0.8 = 1.1;\quad 1.1 - 0.49 = 0.61$$`],
        ['F(1)', T`$$0.8$$`]]],
      ['Option (2 points)', 'S is 20, 50 or 100 with probabilities 0.2, 0.5, 0.3. Expected payoff of a call with strike 40? Payoff at E[S]?', [
        ['Expected', T`$$0.5\cdot 10 + 0.3\cdot 60 = 23$$`],
        ['At the mean', T`$$E[S] = 59\ \Rightarrow\ 19$$`]]],
      ['Linear transformation (3 points)', 'X: mean 8%, σ 20%, skewness −0.6, kurtosis 5. Y = 2% − 0.5X. Moments of Y?', [
        ['Mean and σ', T`$$2 - 4 = -2\%;\quad 0.5\cdot 20 = 10\%$$`],
        ['Shape', 'Skewness +0.6, kurtosis 5.']]],
      ['Density (3 points)', 'f(x) = 2x for 0 ≤ x ≤ 1. Check, F(x), P(X > 0.5), median?', [
        ['Check', T`$$\int_0^1 2x\,dx = 1$$`],
        ['Distribution function', T`$$F(x) = x^2,\quad P(X \gt 0.5) = 0.75$$`],
        ['Median', T`$$x^2 = 0.5\ \Rightarrow\ 0.707$$`]]],
      ['Quantile of losses (2 points)', 'Ten equally likely losses: 0, 0, 0, 1, 1, 2, 3, 5, 8, 20. Mean, median, 90% quantile?', [
        ['Mean', T`$$40/10 = 4$$`],
        ['Median', 'Between the 5th and 6th value: 1.5; by the definition with the infimum, 1.'],
        ['90%', T`$$8$$`]]],
    ],
    mcq: [
      ['For a continuous random variable P(X = 5) is:', ['0', 'f(5)', 'F(5)', '1'], 0, 'Only intervals have a probability, equal to the area under the density. A point has no width.'],
      ['E[X] = 3, E[X²] = 13. The standard deviation is:', ['2', '4', '10', '3.6'], 0, '√(13 − 9).'],
      ['Var(X) = 4. Var(3 − 2X) is:', ['16', '8', '−8', '19'], 0, 'b² = 4.'],
      ['Which statement about a CDF is correct?', ['It never falls.', 'It may exceed 1.', 'It is always continuous.', 'Its maximum is 0.5.'], 0, 'It adds up probabilities, which are never negative. For discrete variables it jumps, and it ends at 1.'],
      ['X has skewness 1.2. The skewness of −3X + 5 is:', ['−1.2', '−3.6', '1.2', '3.8'], 0, 'Skewness is standardised, so size of the factor and shift have no effect. The negative sign mirrors the distribution.'],
      ['A distribution with excess kurtosis of 4 has a kurtosis of:', ['7', '4', '1', '12'], 0, 'Excess kurtosis is measured against the normal distribution, whose kurtosis is 3: 4 + 3 = 7.'],
      ['The expected value of a constant plus a random variable, E[a + X], is:', ['a + E[X]', 'E[X]', 'a · E[X]', 'a² + E[X]'], 0, 'Shifting all values by a shifts the mean by a. The variance does not change.'],
      ['For right-skewed losses typically:', ['mean > median', 'mean < median', 'mean = median', 'the median does not exist'], 0, 'A few very large losses pull the average upwards, while the median hardly notices them.'],
      ['The function f(x) = c for 2 ≤ x ≤ 6 is a density if c equals:', ['0.25', '1', '0.5', '4'], 0, 'The area must be 1: c · (6 − 2) = 1.'],
      ['The 95% quantile of a loss distribution is commonly called:', ['value at risk', 'expected shortfall', 'expected loss', 'volatility'], 0, 'It is the loss that is exceeded in only 5% of cases. Expected shortfall would be the average beyond it.'],
      ['E[1/X] for a positive, non-constant random variable is:', ['greater than 1/E[X]', 'equal to 1/E[X]', 'smaller than 1/E[X]', 'always 1'], 0, '1/x is convex.'],
      ['The probability mass function of a discrete variable with integer values can be obtained from the CDF by:', ['F(x) − F(x − 1)', 'F(x) + F(x − 1)', 'F(x)/x', '1 − F(x)'], 0, 'F(x) is the sum of all probabilities up to x. The difference leaves only that of x itself.'],
    ],
    sum: {
      formulas: [['variance', T`$E[X^2] - E[X]^2$`, ''], ['linear transformation', T`$E: a + b\mu;\ \sigma: |b|\sigma$`, 'skewness: sign of b'], ['probability from a density', T`$F(b) - F(a)$`, 'area'], ['Jensen', T`$E[g(X)] \ge g(E[X])$`, 'g convex'], ['quantile', T`$F^{-1}(\alpha)$`, 'VaR']],
      mistakes: [['A density is a probability.', 'It may exceed 1; only area counts.'], ['E[g(X)] = g(E[X]).', 'Only for linear g.'], ['Same mean and variance = same risk.', 'Skewness and tails differ.'], ['Kurtosis changes with b.', 'It does not.']],
      terms: [['PMF, PDF, CDF', 'mass function, density, distribution function'], ['support', 'possible values'], ['central moment', 'measured from the mean'], ['excess kurtosis', 'kurtosis minus 3'], ['IQR', 'interquartile range'], ['mode', 'most frequent value']],
      goals: [['PMF, PDF, CDF and their relationship', '<a href="#rv-pmf">Part 1</a>, T1, P4'], ['Expectation', '<a href="#rv-exp">Part 2</a>, T4, P2'], ['Four moments', '<a href="#rv-mom">Part 3</a>, T2, P1'], ['Linear transformation', 'Part 3, T3, P3'], ['Quantiles', '<a href="#rv-qua">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/probability">Fundamentals of Probability</a>. Next: <a href="#/frm1qa/distributions">Common Univariate Random Variables</a>.',
    },
    defs: { EX: ['Expected value', ''], fx: ['Probability function or density', ''], Fx: ['Distribution function', 'P(X ≤ x)'], m: ['Mean', ''], s: ['Standard deviation', ''], a: ['Probability level', ''], Q: ['Quantile function', ''] },
    symbols: [['E[X]', 'EX'], ['f(x)', 'fx'], ['F(x)', 'Fx'], [T`\mu`, 'm'], [T`\sigma`, 's'], [T`\alpha`, 'a'], [T`Q(\alpha)`, 'Q']],
    terms: [['outliers', 'Individual values far from the rest.'], ['convex', 'Curved upwards, like a bowl.'], ['histogram', 'Bar chart of the frequency of values in classes.']],
  });
})();
