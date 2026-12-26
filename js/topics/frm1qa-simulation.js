/* FRM Part I · Quantitative Analysis · Simulation and Bootstrapping
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const BS = (S, K, v, T, r) => { const s = v * Math.sqrt(T), d = (Math.log(S / K) + (r + v * v / 2) * T) / s; return S * normCdf(d) - K * Math.exp(-r * T) * normCdf(d - s); };

  function vizMc(root) {
    const f = frame(root, 'Pricing a call by simulation', 'Share at 100, strike 105, one year, interest rate 3%. The exact price is known, so we see the error.');
    const n = slider(f.ctr, { label: 'Number of simulated paths b', min: 100, max: 5000, step: 100, value: 1000, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Seed of the generator', min: 1, max: 20, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const R = rng(s.value * 71), ex = BS(100, 105, v.value, 1, 0.03); let t = 0, q = 0; const O = [], st = Math.max(1, Math.floor(n.value / 100));
      for (let i = 1; i <= n.value; i++) { const x = Math.exp(-0.03) * Math.max(0, 100 * Math.exp(0.03 - v.value ** 2 / 2 + v.value * normal(R)) - 105); t += x; q += x * x; if (i % st === 0 && i >= 20) O.push([i, t / i]); }
      const m = t / n.value, sd = Math.sqrt(q / n.value - m * m), se = sd / Math.sqrt(n.value), X = linspace(Math.max(20, n.value / 60), n.value, 70), cl = y => Math.max(0, Math.min(2 * ex, y));
      draw(f.plot, { height: 220, x: { domain: [0, n.value], label: 'Paths', format: n0 }, y: { domain: [0, 2 * ex], label: 'Estimated price', format: n0 }, legend: [{ label: 'running average', color: C1 }, { label: 'exact price ±2 standard errors', color: C2 }], series: [band(X, i => cl(ex - 2 * sd / Math.sqrt(i)), i => cl(ex + 2 * sd / Math.sqrt(i)), C2), { type: 'hline', value: ex, color: C2 }, { type: 'line', data: O.map(([i, y]) => [i, cl(y)]), color: C1, width: 2.4 }] });
      f.out.innerHTML = `<span>Estimate: <b>${n2(m)}</b> ± ${n2(1.96 * se)}</span><span>Exact: <b>${n2(ex)}</b></span><span>Standard error: <b>${n3(se)}</b></span>`;
      explain(f.calc, [
        ['One path:', T`S_1 = 100\,e^{0.03 - ${F(v.value ** 2 / 2, 4)} + ${F(v.value, 2)}\,z},\quad x = e^{-0.03}\max(S_1 - 105, 0)`],
        ['Standard error:', T`\frac{\hat\sigma_x}{\sqrt b} = \frac{${F(sd, 2)}}{\sqrt{${n.value}}} = ${F(se, 3)}`],
        ['The accuracy depends on b, not on the number of risk factors: this is the strength of Monte Carlo. Its weakness: ten times the accuracy needs a hundred times the paths.', null],
      ]);
    }
    upd();
  }

  function vizAnti(root) {
    const f = frame(root, 'Antithetic and control variates', 'Same call. Scatter of the price estimate in 200 repetitions of 400 paths each.');
    const K = slider(f.ctr, { label: 'Strike', min: 60, max: 140, step: 5, value: 95, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility', min: 0.1, max: 0.6, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const R = rng(17), dr = 0.03 - v.value ** 2 / 2, pay = z => { const S = 100 * Math.exp(dr + v.value * z); return [Math.exp(-0.03) * Math.max(0, S - K.value), Math.exp(-0.03) * S]; }, E = [[], [], []]; let rho = 0;
      for (let k = 0; k < 200; k++) { const A = [], B = []; for (let i = 0; i < 400; i++) A.push(pay(normal(R))); for (let i = 0; i < 200; i++) { const z = normal(R); B.push((pay(z)[0] + pay(-z)[0]) / 2); } const mx = mean(A.map(a => a[0])), ms = mean(A.map(a => a[1])), c = mean(A.map(a => (a[0] - mx) * (a[1] - ms))), w = mean(A.map(a => (a[1] - ms) ** 2)), u = mean(A.map(a => (a[0] - mx) ** 2)); rho += c / Math.sqrt(w * u + 1e-12) / 200; E[0].push(mx); E[1].push(mean(B)); E[2].push(mx - c / w * (ms - 100)); }
      const ex = BS(100, K.value, v.value, 1, 0.03), S = E.map(sdev), N = ['Ordinary', 'Antithetic variates', 'Control variate (share)'];
      f.plot.innerHTML = bars(N.map((x, i) => ({ label: x, w: 100 * S[i] / S[0], color: [MUTED, C1, C4][i], text: n3(S[i]) })));
      f.out.innerHTML = `<span>Exact price: <b>${n2(ex)}</b></span><span>Equivalent number of ordinary paths: antithetic <b>${n0(400 * (S[0] / S[1]) ** 2)}</b>, control <b>${n0(400 * (S[0] / S[2]) ** 2)}</b></span>`;
      explain(f.calc, [
        ['Antithetic: every z is accompanied by −z. Pairs with negative correlation:', T`\text{s.e.} = \frac{\sigma}{\sqrt b}\sqrt{1+\rho_{pair}}`],
        ['Control: the discounted share has the known mean 100; the deviation observed is used to correct the option:', T`\hat p - \beta\,(\overline{S^*} - 100),\quad \text{s.e.} = \frac{\sigma}{\sqrt b}\sqrt{1 - \rho^2} = \frac{\sigma}{\sqrt b}\sqrt{1 - ${F(rho, 2)}^2}`],
        ['The control is excellent for options deep in the money, which move like the share, and of little help for those far out of the money.', null],
      ]);
    }
    upd();
  }

  function vizBoot(root) {
    const f = frame(root, 'Bootstrap: pulling yourself up by your own data', '250 observed daily returns with clusters of volatility. Distribution of the 10-day loss, resampled 3,000 times.');
    const b = slider(f.ctr, { label: 'Block length (1 = i.i.d. bootstrap)', min: 1, max: 25, step: 1, value: 1, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Confidence level of the VaR', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: p1 }, upd);
    const Q = rng(64), D = []; let s2 = 1e-4; for (let i = 0; i < 250; i++) { const e = Math.sqrt(s2) * normal(Q); D.push(e); s2 = 6e-6 + 0.25 * e * e + 0.69 * s2; }
    function upd() {
      const R = rng(5), L = Array.from({ length: 3000 }, () => { let t = 0, k = 0; while (k < 10) { const a = Math.floor(R() * 250); for (let j = 0; j < b.value && k < 10; j++, k++) t += D[(a + j) % 250]; } return -t; }).sort((x, y) => x - y), V = L[Math.ceil(c.value * 3000) - 1], sd = sdev(D) * Math.sqrt(10), H = hist(L, -0.15, 0.15, 40);
      draw(f.plot, { height: 220, x: { domain: [-0.15, 0.15], label: '10-day loss', format: p0 }, y: { domain: [0, H.max * 1.1], label: 'Frequency', format: p0 }, legend: [{ label: 'VaR', color: C2 }], series: [{ type: 'area', data: H.pts, color: C1 }, { type: 'vline', value: Math.min(0.149, V), color: C2 }] });
      f.out.innerHTML = `<span>Bootstrap VaR: <b>${p2(V)}</b></span><span>Normal with root of time: <b>${p2(normInv(c.value) * sd)}</b></span>`;
      explain(f.calc, [
        ['One resample: ten daily returns drawn with replacement', b.value > 1 ? T`\text{in blocks of } ${b.value} \text{ neighbouring days}` : T`\text{individually, each with probability } 1/250`],
        ['Reading off the quantile:', T`L_{(${Math.ceil(c.value * 3000)})} = ${P(V, 2)}`],
        ['The i.i.d. version destroys the clusters of turbulent days. Blocks of about √T (here 16) preserve them. Block ends that extend beyond the last day continue at the beginning (circular bootstrap).', null],
      ]);
    }
    upd();
  }

  function vizLim(root) {
    const f = frame(root, 'When the bootstrap fails', 'Estimated 99% loss quantile. The crisis is either in the window or not.');
    const w = slider(f.ctr, { label: 'Length of the window (days)', min: 100, max: 1000, step: 50, value: 250, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'End of the window (day)', min: 1000, max: 2000, step: 25, value: 1300, format: n0 }, upd);
    const R = rng(30), D = Array.from({ length: 2000 }, (_, i) => (i > 1400 && i < 1520 ? 0.032 : 0.009) * normal(R));
    function upd() {
      const a = Math.max(0, e.value - w.value), q = D.slice(a, e.value).map(x => -x).sort((x, y) => x - y), V = q[Math.ceil(0.99 * q.length) - 1], nx = D.slice(e.value, e.value + 100), h = nx.filter(x => -x > V).length;
      draw(f.plot, { height: 210, x: { domain: [0, 2000], label: 'Day', format: n0 }, y: { domain: [-0.13, 0.13], label: 'Return', format: p0 }, legend: [{ label: 'window used', color: C4 }, { label: 'minus VaR', color: C2 }], series: [{ type: 'line', data: D.map((x, i) => [i, x]), color: C1, width: 1 }, { type: 'vline', value: a, color: C4 }, { type: 'vline', value: e.value, color: C4 }, { type: 'line', data: [[a, -V], [Math.min(2000, e.value + 100), -V]], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>99% VaR from this window: <b>${p2(V)}</b></span><span>Days beyond it in the next ${nx.length || 0}: <b>${h}</b> (expected ${n0(nx.length / 100)})</span>`;
      explain(f.calc, [
        ['Two situations in which resampling misleads:', null],
        ['1. The window contains only calm days and today is turbulent (or vice versa).', null],
        ['2. The structure has changed: a peg has been abandoned, interest rates have reached zero, the product did not exist. The past then contains no information about the future, however often it is shuffled.', null],
      ]);
    }
    upd();
  }

  function vizRng(root) {
    const f = frame(root, 'Pseudo-random numbers', 'A tiny generator: x → (a·x + c) mod m. Pairs of successive numbers.');
    const a = slider(f.ctr, { label: 'Multiplier a', min: 1, max: 60, step: 1, value: 21, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Modulus m', min: 16, max: 256, step: 8, value: 128, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Seed', min: 0, max: 15, step: 1, value: 7, format: n0 }, upd);
    function upd() {
      let x = s.value % m.value; const S = [x], seen = new Map([[x, 0]]); let per = 0; for (let i = 1; i <= 600; i++) { x = (a.value * x + 11) % m.value; S.push(x); if (!per && seen.has(x)) per = i - seen.get(x); if (!seen.has(x)) seen.set(x, i); }
      draw(f.plot, { height: 240, x: { domain: [0, 1], label: 'Number', format: n1 }, y: { domain: [0, 1], label: 'Next number', format: n1 }, series: [{ type: 'points', data: S.slice(0, -1).map((v, i) => [v / m.value, S[i + 1] / m.value]), color: C1, r: 3.4 }] });
      f.out.innerHTML = `<span>Beginning: <b>${S.slice(0, 7).join(', ')} …</b></span><span>Repeats after <b>${per}</b> numbers</span>`;
      explain(f.calc, [
        ['First step:', T`(${a.value}\cdot ${S[0]} + 11)\bmod ${m.value} = ${S[1]}`],
        ['From uniform to any distribution:', T`z = \Phi^{-1}(u)`],
        ['The sequence is completely determined by the seed: the same seed gives the same results, which makes checks and comparisons possible. Professional generators have periods with thousands of digits and no visible pattern.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1qa/simulation', level: 'F1',
    kicker: 'FRM Part I · Quantitative Analysis · Chapter 13',
    title: 'Simulation and Bootstrapping',
    lead: 'If no formula exists, let the computer play fate ten thousand times. Monte Carlo simulation invents the future from a model, the bootstrap shuffles the past. Both are simple, powerful, and only as good as what you put in.',
    tex: T`\hat E[g(X)] = \frac{1}{\htmlClass{c-prem}{b}}\sum_{i=1}^{b} g(\htmlClass{c-beta}{x_i})`,
    legend: [['c-beta', 'simulated scenario'], ['c-prem', 'number of repetitions']],
    story: [
      ['sim-mc', '<path d="M10 32 L30 26 L50 14 L70 18 L90 8 L110 10 M10 32 L30 36 L50 30 L70 40 L90 34 L110 38 M10 32 L30 40 L50 50 L70 46 L90 56 L110 54" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="10" cy="32" r="6" fill="var(--hero-accent)"/>', 'Monte Carlo', 'Playing fate'],
      ['sim-var', '<path d="M60 8 V56" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><path d="M60 32 L20 14 M60 32 L100 50" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="20" cy="14" r="7" fill="currentColor"/><circle cx="100" cy="50" r="7" fill="currentColor"/>', 'Variance reduction', 'More accuracy for free'],
      ['sim-boot', '<circle cx="40" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><g fill="currentColor"><circle cx="32" cy="26" r="4"/><circle cx="46" cy="24" r="4"/><circle cx="38" cy="40" r="4"/></g><path d="M66 32 H104 M92 22 L106 32 L92 42" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Bootstrap', 'Drawing with replacement'],
      ['sim-lim', '<path d="M8 32 L20 30 L30 34 L42 31 L54 33 L62 8 L70 58 L78 12 L86 52 L96 28 L112 34" fill="none" stroke="currentColor" stroke-width="4"/><rect x="8" y="20" width="46" height="24" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Limits', 'What was never seen'],
    ],
    secs: [
      ['sim-theory', '0. Theory', 'Calculating by chance', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Data generating process</b><p>Model from which scenarios are drawn.</p></div>
<div><b>Replication</b><p>One simulated run.</p></div>
<div><b>Pseudo-random numbers</b><p>Calculated numbers that look random.</p></div>
<div><b>Seed</b><p>Starting value of the generator.</p></div>
<div><b>Simulation error</b><p>Scatter of the result due to finitely many runs.</p></div>
<div><b>Antithetic variates</b><p>Mirrored random numbers.</p></div>
<div><b>Control variate</b><p>Auxiliary quantity with a known mean.</p></div>
<div><b>Resampling</b><p>Drawing new samples from the data at hand.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Stanislaw Ulam was recovering from an illness in 1946, playing solitaire, and wondered how often a game works out; playing a hundred games was easier than calculating. With John von Neumann he used the idea for neutron diffusion at Los Alamos; the code name alluded to an uncle who liked to gamble in Monaco. Bradley Efron invented the bootstrap in 1979. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: law of large numbers as a machine</h3>
<p>An expected value is an average. If averages of random draws converge to the expected value, any expected value can be calculated by drawing often enough: option prices, VaR, probability of ruin. The central limit theorem also provides the margin of error. Fundamentals: <a href="#/cfa1/simulation">Simulation Methods</a>.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The model is right.</b> Ten million paths of a wrong model give a precisely wrong answer.</p>
<p><b>2. Independent replications.</b> The standard error formula depends on it.</p>
<p><b>3. Finite variance of the target.</b> Otherwise there is no convergence with √b.</p>
<p><b>4. For the bootstrap: the sample represents the future.</b> What has not occurred in it cannot be drawn.</p>
</div>`],
      ['sim-mc', '1. Monte Carlo', 'Playing fate', T`
<ol>
<li>Generate data $x_i$ from the assumed model.</li>
<li>Calculate the quantity of interest $g(x_i)$.</li>
<li>Repeat b times.</li>
<li>Form the average (or a quantile) of the results.</li>
<li>Estimate the standard error $\hat\sigma_g/\sqrt b$ and increase b if necessary.</li>
</ol>
<viz vizMc>
<viz vizRng>`],
      ['sim-var', '2. Variance reduction', 'More accuracy for free', T`
<table class="t"><thead><tr><th></th><th>Antithetic variates</th><th>Control variates</th></tr></thead><tbody>
<tr><td>Idea</td><td>use u and 1 − u (or z and −z)</td><td>correct with a similar quantity of known mean</td></tr>
<tr><td>Works if</td><td>pairs lead to negatively correlated results (monotone function)</td><td>strong correlation, positive or negative, with the target, and cheap to calculate</td></tr>
<tr><td>Standard error</td><td>factor $\sqrt{1+\rho}$ with $\rho \lt 0$</td><td>factor $\sqrt{1-\rho^2}$</td></tr>
<tr><td>Fails if</td><td>the function is symmetrical (straddle): $\rho \gt 0$</td><td>correlation is low</td></tr>
</tbody></table>
<viz vizAnti>`],
      ['sim-boot', '3. Bootstrap', 'Drawing with replacement', T`
<table class="t"><thead><tr><th></th><th>i.i.d. bootstrap</th><th>Circular block bootstrap</th></tr></thead><tbody>
<tr><td>Draws</td><td>single observations</td><td>blocks of q neighbouring observations</td></tr>
<tr><td>Suitable for</td><td>independent data</td><td>dependent data, volatility clusters</td></tr>
<tr><td>Block length</td><td>1</td><td>about $\sqrt T$</td></tr>
</tbody></table>
<viz vizBoot>
<p>The difference from Monte Carlo: no distribution has to be assumed; skewness and heavy tails of the data come along automatically. If several risk factors are drawn, the whole day is always taken, so that their dependence is retained.</p>`],
      ['sim-lim', '4. Limits', 'What was never seen', T`
<viz vizLim>
<table class="t"><thead><tr><th>Method</th><th>Main weakness</th></tr></thead><tbody>
<tr><td>Both</td><td>result depends entirely on the assumed or observed distribution; computing time</td></tr>
<tr><td>Monte Carlo</td><td>the model may be misspecified, especially in the tails</td></tr>
<tr><td>Bootstrap</td><td>cannot produce anything that is not in the data; invalid after structural change</td></tr>
</tbody></table>`],
      ['sim-prac', 'In practice', 'Building a simulation', T`
<ol class="steps">
<li><b>State the target quantity</b><span class="who">quant</span><p>Average, quantile or distribution? Quantiles need many more paths.</p></li>
<li><b>Choose the process</b><span class="who">quant</span><p>Which risk factors, which dependence, which tails?</p></li>
<li><b>Fix the seed</b><span class="who">quant</span><p>So that colleagues obtain the same result.</p></li>
<li><b>Test with a known case</b><span class="who">quant</span><p>Does the program price a simple option correctly?</p></li>
<li><b>Reduce the variance</b><span class="who">quant</span><p>Antithetic numbers cost one line of code.</p></li>
<li><b>Report the simulation error</b><span class="who">risk</span><p>“VaR 12.4 million ± 0.3”.</p></li>
<li><b>Compare with bootstrap</b><span class="who">validation</span><p>If the two differ greatly, ask which assumption is to blame.</p></li>
<li><b>Question the assumptions</b><span class="who">validation</span><p>What would happen with a correlation of 0.9 or twice the volatility?</p></li>
</ol>`],
    ],
    viz: { vizMc, vizRng, vizAnti, vizBoot, vizLim },
    qa: [
      ['Describe the steps of a Monte Carlo simulation and how its accuracy is measured.', 'Specify a data generating process, draw random numbers and generate a scenario, calculate the quantity of interest, repeat many times, and average the results. The standard error is the standard deviation of the individual results divided by the root of the number of replications. To cut the error in half, four times as many replications are needed. It measures only the simulation error, not the model error.', ['five steps', 'σ/√b', 'not the model error']],
      ['How do antithetic and control variates work, and when do they help?', 'Antithetic variates pair every random number with its mirror image, so that errors partly cancel; this works if the function is monotone and the pairs are negatively correlated. Control variates use the simulation error of an auxiliary quantity with known mean to correct the target; the reduction factor is the root of one minus the squared correlation. Neither changes the expected value.', ['mirrored numbers', 'known mean', 'correlation decides']],
      ['How does the bootstrap differ from Monte Carlo simulation?', 'Monte Carlo draws from an assumed distribution with estimated parameters, the bootstrap draws with replacement from observed data. The bootstrap thus needs no distributional assumption and automatically preserves the shape and, if whole days are drawn, the dependence between factors. On the other hand it can only recombine what has already occurred.', ['assumed / observed', 'no distribution assumption', 'limited to the past']],
      ['When is the i.i.d. bootstrap unsuitable, and what is the alternative?', 'If the observations are dependent over time, for example because of volatility clusters or autocorrelation. Drawing individually destroys this structure and usually understates the risk of multi-day losses. The circular block bootstrap draws blocks of neighbouring observations; block length about the root of the sample size. At the end it continues at the beginning, so that all observations are equally likely.', ['dependent data', 'blocks', '√T']],
      ['Which two situations make the bootstrap ineffective, and what is a disadvantage of all simulations?', 'First, when the present state differs from the typical state in the sample, say high volatility today after a quiet window. Second, when there has been a structural change so that the past does not represent the future. All simulations inherit the errors of their assumptions, and may need much computing time; the results do not explain why something happens, as a formula would.', ['current state differs', 'structural break', 'assumptions, computing time']],
    ],
    probs: [
      ['Simulation error (2 points)', '1,000 paths, average 8.60, standard deviation 14.2. Standard error, 95% interval? Paths for a standard error of 0.05?', [
        ['Error', T`$$14.2/\sqrt{1000} = 0.449;\quad 8.60 \pm 0.88$$`],
        ['Paths', T`$$(14.2/0.05)^2 = 80{,}656$$`]]],
      ['Antithetic (2 points)', 'Correlation of the pairs −0.6. By what factor does the standard error change? Equivalent number of ordinary paths for 1,000?', [
        ['Factor', T`$$\sqrt{1 - 0.6} = 0.632$$`],
        ['Equivalent', T`$$1000/0.4 = 2{,}500$$`]]],
      ['Control variate (3 points)', 'Option average 10.40; discounted share average 101.2 instead of 100; β = 0.65; correlation 0.92. Corrected price, factor of the standard error?', [
        ['Correction', T`$$10.40 - 0.65\cdot 1.2 = 9.62$$`],
        ['Factor', T`$$\sqrt{1 - 0.8464} = 0.39$$`]]],
      ['One path (3 points)', 'S = 100, interest 3%, σ = 25%, one year, u = 0.80 (z = 0.842), strike 105. Discounted payoff? And of the antithetic path?', [
        ['Path', T`$$100e^{0.03 - 0.03125 + 0.2105} = 123.3;\quad e^{-0.03}\cdot 18.3 = 17.7$$`],
        ['Antithetic', T`$$100e^{-0.00125 - 0.2105} = 80.9:\ 0$$`],
        ['Average', T`$$8.87$$`]]],
      ['Bootstrap (2 points)', 'Observations 1 to 9; circular block length 3; random starting points 4, 8, 2. Which sample? Why not drawn individually?', [
        ['Sample', '4, 5, 6; 8, 9, 1; 2, 3, 4.'],
        ['Reason', 'Neighbouring days remain together, so dependence in time is preserved.']]],
    ],
    mcq: [
      ['Raising the number of replications from 1,000 to 16,000 multiplies the standard error by:', ['0.25', '0.0625', '0.5', '4'], 0, '√16 = 4, so the error falls to a quarter. Four times the accuracy costs sixteen times the effort.'],
      ['Antithetic variates reduce the variance if the paired results are:', ['negatively correlated', 'positively correlated', 'independent', 'identical'], 0, 'If one run is too high, the other is too low, and the mean lies closer to the truth.'],
      ['A good control variate has:', ['a known mean and high correlation with the target', 'an unknown mean', 'no correlation with the target', 'zero variance'], 0, 'One knows how much the control variable has missed its mean, and corrects the target accordingly.'],
      ['For which product do antithetic variates help least?', ['at-the-money straddle', 'long call', 'long put', 'forward'], 0, 'Symmetrical payoff.'],
      ['The bootstrap draws from the data:', ['with replacement', 'without replacement', 'only the largest values', 'in chronological order'], 0, 'Every value may appear several times or not at all. Without replacement one would only obtain the original data again.'],
      ['For 400 dependent observations, a reasonable block length is about:', ['20', '1', '400', '2'], 0, 'The rule of thumb is the root of the sample size: √400 = 20. Shorter blocks would destroy the dependence.'],
      ['Pseudo-random numbers:', ['are fully determined by the seed', 'cannot be reproduced', 'are always normally distributed', 'need no algorithm'], 0, 'The same seed gives the same sequence. This makes results reproducible and comparable.'],
      ['An advantage of the bootstrap over Monte Carlo is that:', ['no distribution must be assumed', 'it can generate events never observed', 'it is immune to structural breaks', 'it needs no data'], 0, 'The data speak for themselves. The price is that nothing can occur that did not occur in the sample.'],
      ['The bootstrap is ineffective if:', ['the market has changed permanently', 'the data are skewed', 'the data have heavy tails', 'there are more than 100 observations'], 0, 'Samples are drawn from a world that no longer exists. Skewness and heavy tails, by contrast, are reproduced well.'],
      ['The standard error of a simulation does not measure:', ['errors of the assumed model', 'the scatter due to finitely many runs', 'the accuracy of the average', 'the influence of b'], 0, 'It only shows how much the result would vary with other random numbers. A wrong model gives precise but wrong answers.'],
      ['A control variate with correlation 0.8 reduces the standard error by:', ['40%', '20%', '64%', '36%'], 0, '√(1 − 0.64) = 0.6.'],
      ['Uniform random numbers u are transformed into draws from a distribution F by:', ['F⁻¹(u)', 'F(u)', '1/F(u)', 'u·F'], 0, 'The inverse CDF turns a probability into the corresponding quantile.'],
    ],
    sum: {
      formulas: [['estimate', T`$\frac1b\sum g(x_i)$`, ''], ['standard error', T`$\hat\sigma_g/\sqrt b$`, 'four times the paths: half'], ['antithetic', T`$\sqrt{1+\rho}$`, 'ρ < 0'], ['control', T`$\sqrt{1-\rho^2}$`, 'known mean'], ['block length', T`$\sqrt T$`, 'circular bootstrap']],
      mistakes: [['More paths make the model right.', 'They only reduce the simulation error.'], ['Bootstrap without replacement.', 'With replacement.'], ['Antithetic numbers always help.', 'Not with symmetrical functions.'], ['Drawing risk factors separately.', 'Always draw whole days together.']],
      terms: [['seed', 'starting value'], ['replication', 'one simulated run'], ['resampling', 'drawing from the data'], ['control variate', 'auxiliary quantity with a known mean'], ['circular', 'the end continues at the beginning']],
      goals: [['Steps, reducing sampling error', '<a href="#sim-mc">Part 1</a>, T1, P1'], ['Antithetic and control variates', '<a href="#sim-var">Part 2</a>, T2, P2, P3, P4'], ['Bootstrap: i.i.d. and block', '<a href="#sim-boot">Part 3</a>, T3, T4, P5'], ['Random numbers, limits', 'Part 1, <a href="#sim-lim">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1qa/returns">Measuring Returns, Volatility and Correlation</a>. Next: <a href="#/frm1qa/mlmethods">Machine-Learning Methods</a>.',
    },
    defs: { b: ['Number of replications', ''], xi: ['Simulated scenario', ''], g: ['Quantity of interest', 'for example the payoff of an option'], r: ['Correlation', 'of the antithetic pairs, or of target and control'], be: ['Regression coefficient on the control', ''], T: ['Number of observations', ''], z: ['Standard normal random number', ''], u: ['Uniform random number between 0 and 1', ''] },
    symbols: [['b', 'b'], ['x_i', 'xi'], ['g(X)', 'g'], [T`\rho`, 'r'], [T`\beta`, 'be'], ['T', 'T'], ['z', 'z'], ['u', 'u']],
    terms: [['with replacement', 'The same observation may be drawn several times.'], ['misspecified', 'The assumed model does not correspond to reality.'], ['peg', 'Fixed exchange rate guaranteed by a central bank.'], ['in the money', 'Exercise would pay something now.']],
  });
})();
