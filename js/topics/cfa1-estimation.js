/* CFA Level I · Quantitative Methods · Reading 7: Estimation and Inference
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, n0, n1, n2, big, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, table, normPdf, rng, normal } = KT.tools;
  const button = (f, text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = text; b.style.cssText = 'font:inherit;font-size:14px;padding:6px 14px;border-radius:8px;border:1px solid var(--accent);background:var(--surface-2);color:var(--text-primary);cursor:pointer'; b.addEventListener('click', fn); f.ctr.appendChild(b); };
  const hist = (vals, lo, hi, k) => { const w = (hi - lo) / k, c = Array(k).fill(0); vals.forEach(v => { const i = Math.floor((v - lo) / w); if (i >= 0 && i < k) c[i]++; }); const pts = [[lo, 0]]; c.forEach((x, i) => pts.push([lo + i * w, x / vals.length], [lo + (i + 1) * w, x / vals.length])); pts.push([hi, 0]); return { pts, max: Math.max(...c) / vals.length, w }; };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length, sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };

  // 200 firms: rows = size class (2 large, 3 medium, 5 small), columns in pairs = 10 regions
  const g0 = rng(5), REG = [1.6, -2.2, 0.4, 2.4, -1.1, 0.2, -2.6, 1.9, -0.4, -0.2], POP = [];
  for (let x = 0; x < 20; x++) for (let y = 0; y < 10; y++) { const k = y >= 8 ? 0 : y >= 5 ? 1 : 2; POP.push({ x, y, k, r: Math.floor(x / 2), v: [14, 10, 5][k] + REG[Math.floor(x / 2)] + 2 * normal(g0) }); }
  const MU = mean(POP.map(p => p.v));
  const pick = (a, n, g) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b.slice(0, n); };
  const METHODS = [
    ['Simple random', g => pick(POP, 40, g), 'Any 40 of the 200 firms, each with the same chance. The number of large firms is left to luck.'],
    ['Stratified random', g => [0, 1, 2].flatMap(k => pick(POP.filter(p => p.k === k), [8, 12, 20][k], g)), 'From each size class exactly 20% of the firms: 8 large, 12 medium and 20 small. Within a class the draw is random.'],
    ['One-stage cluster', g => { const r = pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 2, g); return POP.filter(p => r.includes(p.r)); }, 'Two of the ten regions are drawn, and every firm in them is taken. Cheap, because we travel to only two places.'],
    ['Two-stage cluster', g => pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4, g).flatMap(r => pick(POP.filter(p => p.r === r), 10, g)), 'Four regions are drawn, then ten random firms in each of them.'],
    ['Convenience', () => POP.filter(p => p.x < 4), 'The two nearest regions. The sample is always the same, so repeating it does not help.'],
    ['Judgmental', () => POP.filter(p => p.y >= 8), 'The analyst picks the 40 largest, best-known firms. They are more profitable than the rest, so the estimate is far too high.'],
  ];
  function vizSample(root) {
    const f = frame(root, 'Six ways to choose 40 firms out of 200', 'Each dot is a firm. Rows: size class (large on top). Pairs of columns: ten regions. We want to estimate the average profit margin.');
    const m = slider(f.ctr, { label: 'Method', min: 0, max: 5, step: 1, value: 0, format: v => METHODS[v][0] }, upd);
    let seed = 4; button(f, 'New sample', () => { seed += 31; upd(); });
    function upd() {
      const M = METHODS[m.value], s = M[1](rng(seed)), set = new Set(s), g = rng(99), est = mean(s.map(p => p.v)), rep = Array.from({ length: 500 }, () => mean(M[1](g).map(p => p.v)) - MU), rmse = Math.sqrt(mean(rep.map(e => e * e))), j = v => v + 0.5;
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [0, 20], label: 'Region (two columns each)', format: v => String((v + 1) / 2), ticks: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19] }, y: { domain: [0, 10.3], label: '', format: v => ({ 9: 'Large', 6.5: 'Medium', 2.5: 'Small' })[v], ticks: [2.5, 6.5, 9] },
        legend: [{ label: 'Chosen', color: C1 }, { label: 'Not chosen', color: MUTED }], series: [{ type: 'hline', value: 8 }, { type: 'hline', value: 5 }, { type: 'points', data: POP.filter(p => !set.has(p)).map(p => [j(p.x), j(p.y)]), color: MUTED, r: 3 }, { type: 'points', data: s.map(p => [j(p.x), j(p.y)]), color: C1, r: 6 }] });
      f.out.innerHTML = `<span>Estimate: <b>${n1(est)}%</b></span><span>True average: <b>${n1(MU)}%</b></span><span>Typical error, 500 repeats: <b>${n2(rmse)}</b></span>`;
      explain(f.calc, [
        [M[2], null],
        ['The sampling error of this sample is the estimate minus the true average:', T`${F(est)}\% - ${F(MU)}\% = ${F(est - MU)}\%`],
        ['We repeat the method 500 times and take the square root of the average squared error:', T`\text{typical error} = ${F(rmse)}\%`],
        ['Go through all six methods and compare this last number. Here size matters a lot for the margin, so stratifying by size helps. Regions differ from each other, so clusters are less precise.', null],
      ]);
    }
    upd();
  }

  const POPS = [['Uniform (a die-like market)', g => g() * 2, 1, Math.sqrt(1 / 3)], ['Skewed (most small, few large)', g => -Math.log(1 - g()), 1, 1], ['Lottery (90% get 0, 10% get 10)', g => g() < 0.1 ? 10 : 0, 1, 3]];
  function vizClt(root) {
    const f = frame(root, 'Averages turn into a bell curve', 'We draw 4,000 samples and plot the histogram of their averages. The pink curve is the normal distribution that the theorem predicts.');
    const k = slider(f.ctr, { label: 'Population', min: 0, max: 2, step: 1, value: 1, format: v => POPS[v][0] }, upd);
    const n = slider(f.ctr, { label: 'Sample size n', min: 1, max: 100, step: 1, value: 5, format: n0 }, upd);
    function upd() {
      const [, dr, mu, sg] = POPS[k.value], N = n.value, g = rng(11), ms = Array.from({ length: 4000 }, () => { let s = 0; for (let i = 0; i < N; i++) s += dr(g); return s / N; }), se = sg / Math.sqrt(N), lo = k.value === 2 && N < 4 ? -1 : Math.max(-0.2, mu - 4 * se), hi = k.value === 2 && N < 4 ? 11 : mu + 4.5 * se;
      const bins = k.value === 2 ? Math.max(12, Math.min(40, Math.round((hi - lo) / (10 / N)))) : 40, h = hist(ms, lo, hi, bins), xs = linspace(lo, hi, 160).map(x => [x, normPdf((x - mu) / se) / se * h.w]), top = Math.max(h.max, normPdf(0) / se * h.w) * 1.12;
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [lo, hi], label: 'Sample mean', format: an, ticks: 7 }, y: { domain: [0, top], label: 'Share of the samples', format: ap }, legend: [{ label: 'Averages of 4,000 samples', color: C1 }, { label: 'Normal distribution', color: C2 }],
        series: [{ type: 'area', data: h.pts, color: C1, opacity: 0.35, base: 0 }, { type: 'line', data: h.pts, color: C1, width: 1.5, hover: false }, { type: 'line', data: xs, color: C2, width: 2.5, name: 'Normal' }] });
      f.out.innerHTML = `<span>Mean of the averages: <b>${n2(mean(ms))}</b></span><span>Their standard deviation: <b>${n2(sdev(ms))}</b></span><span>Predicted by theory: <b>${n2(se)}</b></span>`;
      explain(f.calc, [
        ['This population has the following mean and standard deviation:', T`\mu = ${F(mu, 0)}, \qquad \sigma = ${F(sg)}`],
        ['The average of the sample means is close to the population mean, for any n:', T`${F(mean(ms))} \approx ${F(mu, 0)}`],
        ['The standard error predicted by the theorem:', T`\frac{\sigma}{\sqrt n} = \frac{${F(sg)}}{\sqrt{${N}}} = ${F(se, 3)}`],
        [N < 30 ? 'With this small n the histogram may still differ from the bell curve. Move the slider to 30 and beyond.' : 'The histogram and the bell curve are close. Only the very asymmetric lottery still shows some skewness.', null],
      ]);
    }
    upd();
  }

  function vizSe(root) {
    const f = frame(root, 'More data, less uncertainty, but ever more slowly', 'The band contains the sample mean in about 95% of the samples.');
    const s = slider(f.ctr, { label: 'Standard deviation', min: 2, max: 40, step: 1, value: 18, format: v => v + '%' }, upd);
    const n = slider(f.ctr, { label: 'Sample size n', min: 4, max: 400, step: 4, value: 36, format: n0 }, upd);
    function upd() {
      const S = s.value, N = n.value, se = S / Math.sqrt(N), xs = linspace(4, 400, 200), top = S;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 400], label: 'Sample size n', format: an, ticks: 8 }, y: { domain: [-top * 1.05, top * 1.05], label: 'Distance from the true mean (%)', format: an },
        legend: [{ label: 'About 95% of the sample means', color: C1 }, { label: 'Chosen n', color: C4 }],
        series: [{ type: 'area', data: [...xs.map(x => [x, 1.96 * S / Math.sqrt(x)]), ...[...xs].reverse().map(x => [x, -1.96 * S / Math.sqrt(x)])], base: -0.98 * S, color: C1, opacity: 0.2 }, { type: 'line', data: xs.map(x => [x, 1.96 * S / Math.sqrt(x)]), color: C1, width: 2, name: 'Upper' }, { type: 'line', data: xs.map(x => [x, -1.96 * S / Math.sqrt(x)]), color: C1, width: 2, name: 'Lower' }, { type: 'hline', value: 0 }, { type: 'segment', from: [N, -1.96 * se], to: [N, 1.96 * se], color: C4, width: 4 }] });
      f.out.innerHTML = `<span>Standard error: <b>${n2(se)}%</b></span><span>95% range: <b>±${n2(1.96 * se)}%</b></span><span>With four times the data: <b>${n2(se / 2)}%</b></span>`;
      explain(f.calc, [
        ['The standard error is the sample standard deviation divided by the square root of the sample size:', T`\frac{${S}\%}{\sqrt{${N}}} = \frac{${S}\%}{${F(Math.sqrt(N))}} = ${F(se)}\%`],
        ['About 95% of all sample means lie within 1.96 standard errors:', T`\pm 1.96\cdot ${F(se)}\% = \pm ${F(1.96 * se)}\%`],
        ['To halve the standard error we need this many observations:', T`4\cdot ${N} = ${4 * N}`],
      ]);
    }
    upd();
  }

  const D = [4, 7, 1, 8, 5];
  function vizJack(root) {
    const f = frame(root, 'Jackknife: leave one out', 'Five yearly returns. In turn we remove one of them and average the remaining four.');
    const o = slider(f.ctr, { label: 'Change the third return', min: -15, max: 15, step: 1, value: 1, format: v => v + '%' }, upd);
    function upd() {
      const d = [...D]; d[2] = o.value; const m = mean(d), lo = d.map(v => (5 * m - v) / 4), ss = lo.reduce((s, v) => s + (v - m) ** 2, 0), se = Math.sqrt(4 / 5 * ss), pts = [...d, ...lo], mn = Math.min(...pts, 0) - 1, mx = Math.max(...pts) + 1.5;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [mn, mx], label: 'Return (%)', format: an, ticks: 8 }, y: { domain: [0, 3], label: '', format: v => v === 2 ? 'Data' : 'Means', ticks: [1, 2] }, legend: [{ label: 'The five observations', color: C1 }, { label: 'Averages with one left out', color: C3 }, { label: 'Average of all five', color: C2 }],
        series: [{ type: 'vline', value: m, color: C2, width: 2 }, ...d.map((v, i) => ({ type: 'segment', from: [v, 1.9], to: [lo[i], 1.1], color: MUTED, width: 1, dash: '3 4' })), { type: 'points', data: d.map(v => [v, 2]), color: C1, r: 7, name: 'Observation' }, { type: 'points', data: lo.map(v => [v, 1]), color: C3, r: 6, name: 'Leave-one-out mean' }] });
      f.out.innerHTML = `<span>Mean: <b>${n2(m)}%</b></span><span>Jackknife standard error: <b>${n2(se)}%</b></span><span>Formula s/√n: <b>${n2(sdev(d) / Math.sqrt(5))}%</b></span>`;
      explain(f.calc, [
        ['The five leave-one-out averages:', T`${lo.map(v => F(v)).join(',\\quad ')}`],
        ['The sum of their squared distances from the full average:', T`${F(ss, 3)}`],
        ['The five averages share most of their data, so they lie very close together. This is why the sum is multiplied by (n − 1)/n and not divided by n − 1:', T`\sqrt{\frac{4}{5}\cdot ${F(ss, 3)}} = ${F(se)}\%`],
        ['For the mean this always equals \\(s/\\sqrt n\\) exactly. The method becomes useful for statistics that have no such formula.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/estimation',
    kicker: 'CFA Level I · Quantitative Methods · Reading 7',
    title: 'Estimation and Inference',
    lead: 'We almost never see the whole population. We have five years of a fund’s returns, not its “true” average, and data on 200 firms, not on all of them. This chapter is about two questions. How should we choose the sample, so that it does not deceive us? And how far can the result of the sample be from the truth?',
    tex: T`\htmlClass{c-beta}{\bar X} \;\approx\; \text{normal}\Big(\mu,\; \frac{\sigma^2}{n}\Big), \qquad \htmlClass{c-prem}{s_{\bar X}} = \frac{s}{\sqrt n}`,
    legend: [['c-beta', 'the average of our sample'], ['c-prem', 'its uncertainty']],
    story: [
      ['es-samp', '<g fill="currentColor"><circle cx="20" cy="14" r="5"/><circle cx="60" cy="14" r="5"/><circle cx="100" cy="14" r="5"/><circle cx="40" cy="32" r="5"/><circle cx="80" cy="32" r="5"/><circle cx="20" cy="50" r="5"/><circle cx="100" cy="50" r="5"/></g><g fill="none" stroke="var(--hero-accent)" stroke-width="3"><circle cx="40" cy="32" r="10"/><circle cx="100" cy="14" r="10"/><circle cx="60" cy="50" r="10"/></g>', 'Sampling', 'Whom do we ask?'],
      ['es-clt', '<path d="M8 54 C40 54 42 10 60 10 C78 10 80 54 112 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 10 V54" stroke="var(--hero-accent)" stroke-width="3"/>', 'Central limit theorem', 'Why averages are normal'],
      ['es-se', '<path d="M8 8 C30 28 60 28 112 28 M8 56 C30 36 60 36 112 36" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="90" cy="32" r="5" fill="var(--hero-accent)"/>', 'Standard error', 'How precise are we?'],
      ['es-res', '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="10" y="22" width="14" height="22"/><rect x="32" y="22" width="14" height="22"/><rect x="76" y="22" width="14" height="22"/><rect x="98" y="22" width="14" height="22"/></g><rect x="54" y="6" width="14" height="22" fill="var(--hero-accent)"/>', 'Resampling', 'Jackknife and bootstrap'],
    ],
    secs: [
      ['es-theory', 'Theory', 'Theory: what can a part tell about the whole?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Population</b><p>All the items we want to know about: every bond in a market, every month of a fund’s returns, past and future.</p></div>
<div><b>Sample</b><p>The part we actually observe.</p></div>
<div><b>Parameter</b><p>A number that describes the population, such as its mean $\mu$. Fixed, but unknown.</p></div>
<div><b>Sample statistic</b><p>A number calculated from the sample, such as its mean $\bar X$. Known, but different in every sample.</p></div>
<div><b>Sampling error</b><p>The difference between the statistic and the parameter it estimates. For the mean: $\bar X - \mu$.</p></div>
<div><b>Sampling distribution</b><p>The distribution of a statistic over all possible samples of the same size.</p></div>
<div><b>Standard error</b><p>The standard deviation of the sampling distribution. The typical size of the sampling error.</p></div>
<div><b>Bias</b><p>An error that points in the same direction in every sample. A larger sample does not cure it.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1936 an American magazine received more than two million postal answers and predicted the wrong winner of the presidential election by a wide margin. <b>George Gallup</b> asked a far smaller but carefully chosen group and was right. The magazine had written to people from telephone books and car registers, who were richer than the average voter. The theory of random and stratified sampling had been laid down two years earlier by <b>Jerzy Neyman</b>. The central limit theorem goes back to <b>Abraham de Moivre</b> (1733) and <b>Pierre-Simon Laplace</b>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: we see one sample, but imagine all the others</h3>
<p>We have a single average. To judge it, we ask what would happen if we took the sample again and again. If the results would jump about, our one number deserves little trust. If they would all be close to each other, it deserves more. The great surprise is that this imaginary experiment need not be carried out: the central limit theorem tells us its result in advance.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The sample is random.</b> Every formula in this chapter relies on this. For a sample chosen by convenience the standard error can be calculated, but it means nothing, because it does not contain the bias.</p>
<p><b>2. The population does not change while we collect the data.</b> A sample of bank profits from 2003 to 2015 mixes the world before and after the financial crisis and its new regulation. Its average describes neither period.</p>
<p><b>3. The observations are independent.</b> Otherwise 100 observations contain less information than their number suggests, and the standard error is too small.</p>
<p><b>4. The population has a finite variance.</b> Without it the central limit theorem does not hold. For very fat-tailed data the average settles down slowly.</p>
</div>`],
      ['es-samp', 'Sampling methods', 'How should we choose the sample?', T`
<p>There are two families. In <b>probability sampling</b> chance decides, and we know each item’s probability of being chosen. In <b>non-probability sampling</b> a person decides, or simply what is easy to reach.</p>
<h3>Probability sampling</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Simple random</span><p>Every item has the same chance. Number the 500 firms and let the computer draw 50 numbers. A close relative is <b>systematic sampling</b>: every tenth firm on the list.</p></div>
<div class="fcard"><span class="flabel">Stratified random</span><p>First we divide the population into groups (strata) by an important feature. Then we draw a random sample from <b>every</b> group, in proportion to its size, and combine them.</p></div>
<div class="fcard"><span class="flabel">Cluster</span><p>The population consists of many small groups (clusters), each a miniature of the whole. We draw only <b>some</b> of the clusters. One-stage: every item in them. Two-stage: a random sample from each.</p></div>
</div>
<h3>Non-probability sampling</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Convenience</span><p>What is at hand: the firms whose data are free to download. Fast and cheap, useful for a first look, but usually with a larger sampling error.</p></div>
<div class="fcard"><span class="flabel">Judgmental</span><p>An expert picks the items by experience. An auditor examines the accounts in which errors usually hide. It can work well, but it also carries the expert’s bias.</p></div>
</div>
<viz sample>
<div class="box warn"><p><b>Stratum or cluster?</b> Both are groups, and this is where most mistakes happen. Strata should be <i>different from each other and uniform inside</i>, and we sample from all of them. Clusters should be <i>similar to each other and mixed inside</i>, and we sample only some of them. Stratifying is done for precision, clustering for lower cost.</p></div>
<h3>Example: copying a bond index</h3>
<p>An index holds 2,000 bonds. A fund wants to follow it with 100. Buying all is impossible, because many hardly trade.</p>
<ol class="steps">
<li><b>Choose the features that drive the returns</b><p>Maturity (3 classes), coupon (2 classes) and issuer (government or corporate). This gives $3\cdot 2\cdot 2 = 12$ cells.</p></li>
<li><b>Count the bonds in each cell</b><p>Say 240 bonds are in the cell “3 to 7 years, low coupon, corporate”.</p></li>
<li><b>Set the size of each sample in proportion</b><p>$\frac{240}{2000}\cdot 100 = 12$ bonds from this cell.</p></li>
<li><b>Draw at random within the cell and combine</b><p>The portfolio has the same maturity and issuer structure as the index. A simple random draw would hit this only by luck.</p></li>
</ol>`],
      ['es-clt', 'Central limit theorem', 'The central limit theorem', T`
<div class="box key"><p><b>The theorem.</b> Take simple random samples of size $n$ from <i>any</i> population with mean $\mu$ and finite variance $\sigma^2$. If $n$ is large, the distribution of the sample mean is approximately normal, with mean $\mu$ and variance $\sigma^2/n$.</p></div>
<p>There are three separate statements in it:</p>
<ol class="steps">
<li><b>The centre is right</b><p>The average of all possible sample means is the population mean. We are not wrong systematically.</p></li>
<li><b>The spread shrinks</b><p>The variance is divided by $n$. High and low values within a sample cancel each other out.</p></li>
<li><b>The shape becomes a bell</b><p>Whatever the population looks like. This is the surprising part, and the useful one: the probabilities can be calculated without knowing the population’s distribution.</p></li>
</ol>
<p>The usual rule of thumb is $n \ge 30$. For a symmetric population a much smaller sample is enough, while for a very asymmetric one even 100 may be too few.</p>
<viz clt>
<details class="derive"><summary>Why is the variance divided by n?</summary>
<p>The mean is the sum divided by $n$. For independent observations the variances add up:</p>
$$\mathrm{Var}(X_1 + \cdots + X_n) = n\sigma^2$$
<p>Dividing a variable by $n$ divides its variance by $n^2$:</p>
$$\mathrm{Var}(\bar X) = \frac{n\sigma^2}{n^2} = \frac{\sigma^2}{n}$$
<p>This uses only independence, not normality. It is the same mathematics as diversification in a portfolio of independent assets.</p></details>
<div class="box warn"><p><b>A common misunderstanding.</b> The theorem does not say that the <i>data</i> become normal in a large sample. A thousand skewed returns are still skewed. Only their <i>average</i> follows a normal distribution.</p></div>`],
      ['es-se', 'Standard error', 'The standard error of the mean', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Population σ known</span>$$\sigma_{\bar X} = \frac{\sigma}{\sqrt n}$$<p>Rare in practice.</p></div>
<div class="fcard"><span class="flabel">Population σ unknown</span>$$s_{\bar X} = \frac{s}{\sqrt n}$$<p>We use the standard deviation of the sample. This is the usual case.</p></div>
</div>
<p><b>Example.</b> Over 36 months a fund returned 1.2% per month on average, with a standard deviation of 6%.</p>
$$s_{\bar X} = \frac{6\%}{\sqrt{36}} = 1.0\%$$
<p>If we could observe many other 36-month periods from the same distribution, their averages would typically differ by about 1% from the true mean. Our 1.2% is therefore only about one standard error away from zero. Three years of data are not enough to prove that the fund earns anything at all.</p>
<viz se>
<table class="t"><tr><th></th><th>Standard deviation</th><th>Standard error</th></tr>
<tr><td>What does it measure?</td><td>how much single observations differ</td><td>how much the averages of samples differ</td></tr>
<tr><td>As $n$ grows</td><td>settles near $\sigma$</td><td>goes to zero</td></tr>
<tr><td>Typical question</td><td>How bad can next month be?</td><td>How well do we know the average month?</td></tr></table>`],
      ['es-res', 'Resampling', 'Jackknife and bootstrap', T`
<p>The formula $s/\sqrt n$ works for the mean. But what is the standard error of a median, a Sharpe ratio or a maximum loss? The two resampling methods create many samples out of one and look at how the statistic varies.</p>
<div class="compare">
<div><b>Jackknife</b><p>Leave out one observation, calculate the statistic from the remaining $n-1$, put it back, leave out the next one. This gives exactly $n$ results. Simple, needs little computing, works for small samples and can also reduce the bias of an estimate. The result is the same every time.</p></div>
<div><b>Bootstrap</b><p>Draw $n$ observations <i>with replacement</i>, calculate the statistic, and repeat thousands of times. The standard deviation of the results is the standard error. Needs more computing, but works for complicated statistics and also gives confidence intervals. The result differs a little in each run.</p></div>
</div>
<p><b>Example.</b> Five yearly returns: 4, 7, 1, 8 and 5%. Their average is 5%. If we leave out one at a time, the averages are 5.25, 4.5, 6, 4.25 and 5%.</p>
<viz jack>
<p>The bootstrap can be tried out on an interactive chart in <a href="#/cfa1/simulation">Reading 6</a>.</p>`],
      ['es-prac', 'In practice', 'How is it done in practice?', T`
<p>An analyst has to estimate the average debt level of 1,800 medium-sized European firms, by hand from annual reports. There is time for 90.</p>
<ol class="steps">
<li><b>Define the population</b><span class="who">analyst</span><p>Which countries, which size, which year? Firms that went bankrupt during the year must be on the list too. Otherwise the result shows less debt than there really was.</p></li>
<li><b>Choose the strata</b><span class="who">analyst, industry expert</span><p>Debt depends mostly on the industry, so the firms are divided into six industries.</p></li>
<li><b>Draw the firms</b><span class="who">computer</span><p>5% of each industry, at random. The list and the starting number of the random generator are saved, so that the draw can be repeated.</p></li>
<li><b>Collect the data</b><span class="who">assistants</span><p>If a report is missing, the firm may not simply be replaced by an easier one. That would turn the sample into a convenience sample.</p></li>
<li><b>Estimate and report</b><span class="who">analyst</span><p>Mean 2.4 times earnings, standard deviation 1.5. The simple standard error is $1.5/\sqrt{90} = 0.16$, and with stratification it is somewhat lower.</p></li>
</ol>
<div class="tiles"><div class="tile"><b>Random</b><p>Did chance decide, or somebody?</p></div><div class="tile"><b>Complete</b><p>Are the failures on the list?</p></div><div class="tile"><b>Stable</b><p>Was it the same world throughout?</p></div></div>`],
    ],
    viz: { sample: vizSample, clt: vizClt, se: vizSe, jack: vizJack },
    qa: [
      ['Compare stratified random sampling and cluster sampling.', 'Both start by dividing the population into groups. In <b>stratified</b> sampling the groups differ from each other in an important feature, and we take a random sample from every one, in proportion to its size. This guarantees that each group is represented correctly, so the sampling error is usually smaller than with simple random sampling. In <b>cluster</b> sampling each group is supposed to be a small copy of the population, and we draw only some of them, either completely (one stage) or partly (two stages). Its advantage is cost and time. If the clusters are not really alike, the sampling error is larger than with a simple random sample.', ['all groups against some groups', 'proportional sizes', 'precision against cost', 'one and two stages']],
      ['State the central limit theorem and explain why it is so important.', T`For simple random samples of size $n$ from a population with mean $\mu$ and finite variance $\sigma^2$, the distribution of the sample mean approaches a normal distribution with mean $\mu$ and variance $\sigma^2/n$ as $n$ grows. It is important because we usually do not know the distribution of the population. The theorem says that for large samples (as a rule $n \ge 30$) we do not need to: the probabilities of the sample mean can be calculated from the normal distribution. Confidence intervals and hypothesis tests rest on this. It is about the sample mean, not about single observations.`, ['any population with finite variance', T`mean $\mu$, variance $\sigma^2/n$`, 'large sample, n ≥ 30', 'basis of tests and intervals']],
      ['What is the difference between the standard deviation and the standard error?', T`The standard deviation shows how much the single observations differ from each other. The standard error shows how much a statistic, for example the mean, would differ from sample to sample. For the mean, the second is the first divided by $\sqrt n$. With more data the standard deviation does not fall, since the world does not become calmer. The standard error does fall, because we know the average better. A fund with a monthly standard deviation of 6% and 144 months of data has a standard error of only 0.5%, but next month can still easily be −8%.`, ['observations against averages', T`division by $\sqrt n$`, 'more data help only the second']],
      ['What are the jackknife and the bootstrap, and when would you use each?', 'Both estimate the sampling distribution of a statistic from the single sample we have. The <b>jackknife</b> leaves out one observation at a time, so it gives n results. It is simple, reproducible, suits small samples and can remove bias. The <b>bootstrap</b> draws many samples of size n with replacement, and the standard deviation of the results is the standard error. It needs more computing but works for complicated statistics, such as the median, and gives confidence intervals. Neither of them repairs a bad sample. If the original is biased, all the copies are biased.', ['leave one out', 'drawing with replacement', 'no formula needed', 'cannot remove a sampling bias of the data']],
      ['An analyst estimates the average return of hedge funds from a database in which funds report voluntarily. What is the problem?', 'This is a convenience sample. Funds with poor results are less likely to report, and those that closed have disappeared, so the average is probably too high. The error is systematic: more funds or longer data do not make it smaller. The calculated standard error looks reassuringly small, but it only contains the random part of the error. The right procedure is to define the population including closed funds and to draw a random or stratified sample, or at least to state the direction of the bias.', ['self-selection', 'survivorship', 'bias does not shrink with n', 'standard error is misleading']],
      ['Why is it dangerous to use a very long data series?', 'More observations reduce the standard error, but only if they come from the same distribution. Over decades the regulation, the structure of the economy, or the strategy of a fund may change. The average of the whole period is then a mixture that is not valid for any part of it, and certainly not for the future. So there is a trade-off between precision and relevance. A sensible analyst checks whether the statistics of the sub-periods are similar before pooling the data.', ['constant distribution', 'structural change', 'precision against relevance']],
    ],
    probs: [
      ['Stratified sample', 'An index contains 1,500 bonds: 600 government, 675 corporate and 225 mortgage bonds. A portfolio of 80 bonds should follow it with stratified sampling. How many bonds come from each group?', [
        ['Sampling ratio', T`$$\frac{80}{1500} = 5.33\%$$`],
        ['Government', T`$$600\cdot\frac{80}{1500} = 32$$`],
        ['Corporate', T`$$675\cdot\frac{80}{1500} = 36$$`],
        ['Mortgage', T`$$225\cdot\frac{80}{1500} = 12$$`],
        ['Interpretation', 'The total is 80, and the weights of 40, 45 and 15% are the same as in the index. A simple random sample could easily contain 6 or 18 mortgage bonds.']]],
      ['Standard error of the mean', 'The average monthly return of a share over 64 months is 0.9%, with a standard deviation of 8%. Find the standard error. What would it be with 256 months?', [
        ['With 64 months', T`$$\frac{8\%}{\sqrt{64}} = 1.0\%$$`],
        ['With 256 months', T`$$\frac{8\%}{\sqrt{256}} = 0.5\%$$`],
        ['Interpretation', 'Four times as much data halves the uncertainty. Even after more than 21 years the average of 0.9% is known only with an error of about ±1%, at the 95% level.']]],
      ['Central limit theorem', T`The daily number of trades of a client is strongly skewed, with a mean of 20 and a standard deviation of 15. What is the probability that the average of 100 days is above 23? ($N(2) = 0.9772$)`, [
        ['Is the normal distribution allowed?', T`<p>Yes. The population is skewed, but $n = 100$ is large, so the <i>average</i> is approximately normal.</p>`],
        ['Standard error', T`$$\frac{15}{\sqrt{100}} = 1.5$$`],
        ['Standardize', T`$$z = \frac{23 - 20}{1.5} = 2$$`],
        ['Probability', T`$$1 - 0.9772 = 2.28\%$$`],
        ['Interpretation', 'A single day with more than 23 trades is nothing special. A 100-day average of that size is rare.']]],
      ['Required sample size', 'The standard deviation of a ratio is about 1.8. How many firms are needed for a standard error of at most 0.1?', [
        ['Rearranged formula', T`$$\frac{1.8}{\sqrt n} \le 0.1$$$$\sqrt n \ge 18$$`],
        ['Result', T`$$n \ge 324$$`],
        ['Interpretation', 'If a standard error of 0.2 were acceptable, 81 firms would be enough. Precision is expensive.']]],
      ['Jackknife by hand', 'Four returns: 2, 6, 10 and 2%. Calculate the jackknife standard error of the mean and compare it with the formula.', [
        ['Mean', T`$$\frac{2 + 6 + 10 + 2}{4} = 5$$`],
        ['Leave-one-out means', T`$$\frac{18}{3} = 6,\quad \frac{14}{3} = 4.667,\quad \frac{10}{3} = 3.333,\quad \frac{18}{3} = 6$$`],
        ['Squared deviations from 5', T`$$1 + 0.111 + 2.778 + 1 = 4.889$$`],
        ['Jackknife standard error', T`$$\sqrt{\frac{3}{4}\cdot 4.889} = 1.915$$`],
        ['With the formula', T`$$s = \sqrt{\frac{9 + 1 + 25 + 9}{3}} = 3.830$$$$\frac{3.830}{\sqrt 4} = 1.915$$`]]],
    ],
    mcq: [
      ['A population is divided into regions. Three regions are drawn at random and all firms in them are examined. This is:', ['stratified random sampling', 'one-stage cluster sampling', 'two-stage cluster sampling'], 1, 'Only some groups are drawn, and all their members are included.'],
      ['Which method is most often used to build a portfolio that follows a large bond index?', ['Stratified random sampling', 'Convenience sampling', 'Cluster sampling'], 0, 'Cells by maturity, coupon and issuer keep the risk structure of the index.'],
      ['Which method probably has the largest sampling error?', ['Simple random sampling', 'Stratified random sampling', 'Convenience sampling'], 2, 'It is not random, so nothing guarantees that the sample represents the population.'],
      ['An index has 4,000 bonds, 500 of them in one cell. A stratified sample of 120 bonds should take from this cell:', ['12', '15', '30'], 1, T`$\frac{500}{4000}\cdot 120 = 15$.`],
      ['The central limit theorem requires that the population:', ['is normally distributed', 'has a finite variance', 'is symmetric'], 1, 'The shape of the distribution does not matter for large samples.'],
      ['According to the central limit theorem, the variance of the sample mean is:', [T`$\sigma^2$`, T`$\sigma^2/n$`, T`$\sigma^2/\sqrt n$`], 1, T`The standard error is its square root, $\sigma/\sqrt n$.`],
      ['A sample of 49 returns has a standard deviation of 14%. The standard error of the mean is:', ['0.29%', '2%', '14%'], 1, T`$14\%/\sqrt{49} = 2\%$.`],
      ['If the sample size is multiplied by nine, the standard error of the mean is:', ['divided by three', 'divided by nine', 'unchanged'], 0, 'It falls with the square root of the sample size.'],
      ['A sample has 25 observations. The jackknife calculates the mean of:', ['25 samples of 24 observations', '24 samples of 25 observations', '1,000 samples of 25 observations'], 0, 'Each observation is left out exactly once.'],
      ['Compared with the jackknife, the bootstrap:', ['needs less computing', 'gives exactly the same result in every run', 'can estimate the distribution of more complex statistics'], 2, 'It is computationally more demanding, and its results depend on the random draws.'],
      ['As the sample size increases, the sample standard deviation:', ['approaches the population standard deviation', 'approaches zero', 'grows with the square root of n'], 0, 'It is the standard error that approaches zero.'],
      ['Data from before and after a major change in regulation are combined into one sample. The main problem is that:', ['the sample is too large', 'the distribution is not constant over the period', 'the central limit theorem requires n below 30'], 1, 'The pooled mean estimates neither the old nor the new mean.'],
    ],
    sum: {
      formulas: [
        ['sampling error of the mean', T`$\bar X - \mu$`, 'never known exactly'],
        ['standard error, σ known', T`$\sigma/\sqrt n$`, 'rare in practice'],
        ['standard error, σ unknown', T`$s/\sqrt n$`, 'the usual case'],
        ['distribution of the sample mean', T`normal, mean $\mu$, variance $\sigma^2/n$`, 'for large n, any population with finite variance'],
        ['size of a stratum sample', T`$\frac{N_{\text{stratum}}}{N}\cdot n$`, 'proportional to the group'],
      ],
      mistakes: [['Mixing up strata and clusters.', 'From strata we take some of everything, from clusters everything (or a part) of some.'], ['“With a large n the data are normal.”', 'The sample mean is, the data are not.'], ['“A large sample is a good sample.”', 'Size does not remove bias.'], ['Dividing by n instead of its square root.', 'The variance is divided by n, the standard deviation by √n.']],
      terms: [['parameter', 'a number describing the population'], ['statistic', 'a number calculated from the sample'], ['sampling error', 'statistic minus parameter'], ['stratum', 'a uniform subgroup of the population'], ['cluster', 'a subgroup that should be a small copy of the population'], ['sampling distribution', 'the distribution of a statistic over all possible samples'], ['jackknife', 'resampling by leaving out one observation at a time'], ['bootstrap', 'resampling with replacement, many times']],
      goals: [['Compare sampling methods and their effect on the sampling error', '<a href="#es-samp">Part 1</a>, T1, T5, T6, P1'], ['Explain the central limit theorem and its importance', '<a href="#es-clt">Parts 2 and 3</a>, T2, T3, P2, P3, P4'], ['Describe the use of the jackknife and the bootstrap', '<a href="#es-res">Part 4</a>, T4, P5']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. In 2027 sampling and estimation return in <i>Sampling, Estimation, and Statistical Inference for Asset Prices and Returns</i>, which gets its own chapter.',
    },
    defs: { Xb: ['Sample mean (X̄)', 'The average of the observations in our sample.'], mu: ['Population mean (μ)', 'The unknown true average.'], s2: ['Population variance (σ²)', 'The average squared distance from the population mean.'], sg: ['Population standard deviation (σ)', 'Usually unknown.'], sx: ['Standard error of the mean', 'The typical distance between a sample mean and the true mean.'], n: ['Sample size (n)', 'The number of observations.'] },
    symbols: [[T`\sigma_{\bar X}`, 'sx'], [T`s_{\bar X}`, 'sx'], [T`\bar X`, 'Xb'], [T`\mu`, 'mu'], [T`\sigma^2`, 's2'], [T`\sigma`, 'sg']],
    terms: [['standard error', 'The standard deviation of a statistic over all possible samples.'], ['sampling error', 'The difference between a sample statistic and the population parameter.'], ['confidence interval', 'A range that contains the true value with a given level of confidence.'], ['with replacement', 'Sampling with replacement', 'A drawn item is put back and can be drawn again.'], ['strata', 'Groups that differ from each other but are uniform inside. Singular: stratum.'], ['coupon', 'The regular interest payment of a bond.'], ['Sharpe ratio', 'Excess return over the risk-free rate, divided by the standard deviation.'], ['bias', 'A systematic error that points in the same direction in every sample.'], ['median', 'The middle value of the ordered data.'], ['diversification', 'Reducing risk by spreading money over many assets.']],
  });
})();
