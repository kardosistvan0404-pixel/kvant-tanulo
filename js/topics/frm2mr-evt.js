/* FRM Part II · Market Risk · Extreme Value Theory
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const gevPdf = (x, m, s, k) => { const y = (x - m) / s; if (Math.abs(k) < 1e-6) { const t = Math.exp(-y); return t * Math.exp(-t) / s; } const b = 1 + k * y; if (b <= 0) return 0; const t = b ** (-1 / k); return t ** (1 + k) * Math.exp(-t) / s; };
  const gevVar = (m, s, k, n, a) => { const y = -n * Math.log(a); return Math.abs(k) < 1e-6 ? m - s * Math.log(y) : m - s / k * (1 - y ** (-k)); };
  function vizGev(root) {
    const f = frame(root, 'Generalised extreme value distribution', 'Distribution of the largest daily loss in a block of n days (%).');
    const k = slider(f.ctr, { label: 'Tail index ξ', min: -0.3, max: 0.6, step: 0.05, value: 0.2, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'Location μ', min: 1, max: 4, step: 0.1, value: 2, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Scale σ', min: 0.2, max: 1.5, step: 0.1, value: 0.6, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level of the VaR', min: 0.99, max: 0.9999, step: 0.0001, value: 0.999, format: p2 }, upd);
    function upd() {
      const X = linspace(0, 10, 160), V = gevVar(m.value, s.value, k.value, 100, a.value), V0 = gevVar(m.value, s.value, 0, 100, a.value), Y = X.map(x => gevPdf(x, m.value, s.value, k.value)), Y0 = X.map(x => gevPdf(x, m.value, s.value, 0));
      draw(f.plot, { height: 210, x: { domain: [0, 10], label: 'Largest loss of the block (%)', format: n0 }, y: { domain: [0, Math.max(...Y, ...Y0) * 1.1], label: 'Density', format: n1 }, legend: [{ label: 'chosen ξ', color: C1 }, { label: 'Gumbel, ξ = 0', color: MUTED }], series: [{ type: 'line', data: X.map((x, i) => [x, Y0[i]]), color: MUTED, width: 2 }, { type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'vline', value: Math.min(10, V), color: C2 }] });
      f.out.innerHTML = `<span>${k.value > 0.001 ? '<b>Fréchet type: heavy tail</b>' : k.value < -0.001 ? '<b>Weibull type: finite upper limit</b>' : '<b>Gumbel type: light tail</b>'}</span><span>VaR (block length 100): <b>${n2(V)}%</b></span><span>With ξ = 0: <b>${n2(V0)}%</b></span>`;
      explain(f.calc, [
        ['The largest of n = 100 losses remains below VaR with probability', T`\alpha^n = ${F(a.value, 4)}^{100} = ${F(a.value ** 100, 4)}`],
        Math.abs(k.value) < 1e-6 ? ['VaR, Gumbel:', T`\mu - \sigma\ln(-n\ln\alpha) = ${F(V, 2)}`] : ['VaR:', T`\mu - \frac{\sigma}{\xi}\left[1 - (-n\ln\alpha)^{-\xi}\right] = ${F(m.value, 1)} - \frac{${F(s.value, 1)}}{${F(k.value, 2)}}\left[1 - ${F(-100 * Math.log(a.value), 4)}^{${F(-k.value, 2)}}\right] = ${F(V, 2)}`],
      ]);
    }
    upd();
  }

  function vizPot(root) {
    const f = frame(root, 'Peaks over threshold: VaR and ES', '1,000 losses; those above the threshold follow a generalised Pareto distribution.');
    const u = slider(f.ctr, { label: 'Threshold u (%)', min: 1, max: 4, step: 0.1, value: 2, format: n1 }, upd);
    const N = slider(f.ctr, { label: 'Losses above the threshold', min: 10, max: 100, step: 5, value: 45, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Scale β', min: 0.3, max: 2, step: 0.05, value: 0.75, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Tail index ξ', min: 0.01, max: 0.8, step: 0.01, value: 0.2, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.95, max: 0.9995, step: 0.0005, value: 0.99, format: p2 }, upd);
    function upd() {
      const g = al => u.value + b.value / k.value * ((1000 / N.value * (1 - al)) ** (-k.value) - 1), V = g(a.value), E = V / (1 - k.value) + (b.value - k.value * u.value) / (1 - k.value), xm = Math.max(10, V * 1.3), X = linspace(u.value, xm, 100), S = X.map(x => N.value / 1000 * (1 + k.value * (x - u.value) / b.value) ** (-1 / k.value)), ok = 1 - a.value <= N.value / 1000;
      draw(f.plot, { height: 210, x: { domain: [0, xm], label: 'Loss (%)', format: n0 }, y: { domain: [0, N.value / 1000 * 1.05], label: 'Probability of a greater loss', format: p1 }, series: [{ type: 'line', data: X.map((x, i) => [x, S[i]]), color: C1, width: 3 }, { type: 'vline', value: u.value, color: MUTED }, ...(ok ? [{ type: 'vline', value: V, color: C2 }, { type: 'vline', value: Math.min(xm, E), color: C4 }] : [])] });
      f.out.innerHTML = ok ? `<span>VaR: <b>${n2(V)}%</b></span><span>ES: <b>${n2(E)}%</b></span><span>ES / VaR: <b>${n2(E / V)}</b></span>` : '<span><b>This confidence level lies below the threshold: use the empirical distribution there.</b></span>';
      if (ok) explain(f.calc, [
        ['VaR:', T`u + \frac{\beta}{\xi}\left\{\left[\frac{n}{N_u}(1-\alpha)\right]^{-\xi} - 1\right\} = ${F(u.value, 1)} + \frac{${F(b.value, 2)}}{${F(k.value, 2)}}\left\{${F(1000 / N.value * (1 - a.value), 4)}^{-${F(k.value, 2)}} - 1\right\} = ${F(V, 2)}`],
        ['ES:', T`\frac{VaR}{1-\xi} + \frac{\beta - \xi u}{1-\xi} = \frac{${F(V, 2)} + ${F(b.value, 2)} - ${F(k.value * u.value, 2)}}{${F(1 - k.value, 2)}} = ${F(E, 2)}`],
        ['The heavier the tail, the further ES lies above VaR. With ξ ≥ 1 it is no longer finite.', null],
      ]); else explain(f.calc, [['Tail share above the threshold:', T`N_u/n = ${P(N.value / 1000, 1)}`]]);
    }
    upd();
  }

  function vizHill(root) {
    const f = frame(root, 'Hill plot: how heavy is the tail?', 'Losses with a known true tail index. The estimate depends on how many extreme values are used.');
    let sd = 3; button(f, 'New sample', () => { sd++; upd(); });
    const x0 = slider(f.ctr, { label: 'True tail index ξ', min: 0.1, max: 0.6, step: 0.05, value: 0.3, format: n2 }, upd);
    const k = slider(f.ctr, { label: 'Number of extreme values k', min: 10, max: 400, step: 5, value: 80, format: n0 }, upd);
    function upd() {
      const R = rng(sd), nu = 1 / x0.value, L = Array.from({ length: 2000 }, () => { const z = normal(R); let c = 0; const w = Math.floor(nu), r = nu - w; for (let i = 0; i < w; i++) c += normal(R) ** 2; if (r > 0.01) c += r * normal(R) ** 2; return Math.abs(z / Math.sqrt(c / nu)); }).sort((a, b) => b - a), lg = L.map(x => Math.log(x)); let s = 0; const H = []; for (let i = 1; i <= 400; i++) { s += lg[i - 1]; if (i >= 8) H.push([i, s / i - lg[i]]); } const h = H.find(z => z[0] === k.value)[1];
      draw(f.plot, { height: 210, x: { domain: [0, 400], label: 'Number of extreme values used', format: n0 }, y: { domain: [0, Math.max(0.9, x0.value * 1.8)], label: 'Estimated ξ', format: n1 }, series: [{ type: 'hline', value: x0.value, color: C2 }, { type: 'line', data: H.filter(z => z[1] < Math.max(0.9, x0.value * 1.8)), color: C1, width: 2.4 }, { type: 'points', data: [[k.value, h]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Hill estimate: <b>${n3(h)}</b></span><span>True: <b>${n2(x0.value)}</b></span><span>Threshold: <b>${n2(L[k.value])}</b></span><span>Standard error about <b>${n3(h / Math.sqrt(k.value))}</b></span>`;
      explain(f.calc, [
        ['Hill estimator: average logarithmic excess over the threshold:', T`\hat\xi = \frac1k\sum_{i=1}^{k}\ln X_{(i)} - \ln X_{(k+1)} = ${F(h, 3)}`],
        ['Few values: great fluctuation (variance). Many values: also observations from the middle, which do not belong to the tail (bias). One looks for a stable range in the plot.', null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'Beyond the data', 'The same 99% VaR of 2.33 standard deviations, extrapolated to rarer events with different tail indices.');
    const k = slider(f.ctr, { label: 'Tail index ξ', min: 0.05, max: 0.6, step: 0.05, value: 0.25, format: n2 }, upd);
    const qn = p => { let a = 0, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (1 - normCdf(m) > p) a = m; else b = m; } return (a + b) / 2; };
    function upd() {
      const Y = [100, 250, 1000, 2500, 10000], N = Y.map(y => qn(1 / y)), G = Y.map(y => 2.326 * (y / 100) ** k.value), mx = Math.max(...G);
      f.plot.innerHTML = table(['Once in … days', 'about years', 'Normal', `Power law, ξ = ${n2(k.value)}`], Y.map((y, i) => [n0(y), n1(y / 250), n2(N[i]), n2(G[i])]), [4]);
      f.out.innerHTML = `<span>Event of 40 years: <b>${n1(mx)}</b> instead of <b>${n1(N[4])}</b> standard deviations</span>`;
      explain(f.calc, [
        ['Rule for heavy tails:', T`VaR_{p_2} = VaR_{p_1}\left(\frac{p_1}{p_2}\right)^{\xi} = 2.326\cdot 100^{${F(k.value, 2)}} = ${F(mx, 2)}`],
        ['Typical values for daily share returns are ξ between 0.2 and 0.4. With the normal distribution an event of 10 standard deviations would not be expected in the lifetime of the universe; here it is merely rare.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/evt', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 3',
    title: 'Extreme Value Theory',
    lead: 'Dams are not built for average floods. For the largest losses there is a mathematics of its own: extreme value theory. It says that the tails of almost all distributions look alike if one goes far enough out, and gives a formula with which one can look carefully beyond the largest loss ever observed.',
    tex: T`VaR = u + \frac{\htmlClass{c-prem}{\beta}}{\htmlClass{c-beta}{\xi}}\left\{\left[\frac{n}{N_u}(1-\alpha)\right]^{-\htmlClass{c-beta}{\xi}} - 1\right\}`,
    legend: [['c-beta', 'tail index: how heavy the tail is'], ['c-prem', 'scale of the excesses']],
    story: [
      ['ev-blk', '<path d="M34 8 V56 M64 8 V56 M94 8 V56" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/><path d="M10 50 L18 40 L26 48 L40 44 L50 22 L58 46 L70 40 L82 34 L100 48 L108 12" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="18" cy="40" r="5" fill="var(--hero-accent)"/><circle cx="50" cy="22" r="5" fill="var(--hero-accent)"/><circle cx="82" cy="34" r="5" fill="var(--hero-accent)"/><circle cx="108" cy="12" r="5" fill="var(--hero-accent)"/>', 'Block maxima', 'The worst of each period'],
      ['ev-pot', '<path d="M8 26 H112" stroke="var(--hero-accent)" stroke-width="4"/><path d="M10 50 L22 14 L32 48 L46 44 L56 20 L66 46 L78 8 L88 44 L100 36 L110 50" fill="none" stroke="currentColor" stroke-width="4"/>', 'Peaks over threshold', 'Everything above the line'],
      ['ev-tail', '<path d="M12 8 C22 44 50 50 110 50" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 8 C20 50 34 56 60 56" fill="none" stroke="currentColor" stroke-width="4"/>', 'Tail index', 'How heavy?'],
      ['ev-mult', '<path d="M14 6 V56 H112" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="36" cy="40" r="4" fill="currentColor"/><circle cx="46" cy="46" r="4" fill="currentColor"/><circle cx="52" cy="36" r="4" fill="currentColor"/><circle cx="94" cy="14" r="5" fill="var(--hero-accent)"/><circle cx="102" cy="22" r="5" fill="var(--hero-accent)"/>', 'Multivariate extremes', 'Do they come together?'],
    ],
    secs: [
      ['ev-theory', '0. Theory', 'A law for the worst', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Extreme value</b><p>Rare event with great effect.</p></div>
<div><b>Block</b><p>Period from which the maximum is taken, e.g. a quarter.</p></div>
<div><b>GEV</b><p>Generalised extreme value distribution, for maxima.</p></div>
<div><b>Threshold u</b><p>Level from which losses count as extreme.</p></div>
<div><b>GPD</b><p>Generalised Pareto distribution, for excesses above u.</p></div>
<div><b>Tail index ξ</b><p>Positive: heavy tail; zero: light; negative: limited.</p></div>
<div><b>Fréchet, Gumbel, Weibull</b><p>The three types of GEV.</p></div>
<div><b>Hill estimator</b><p>Simple estimate of ξ from the largest observations.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Leonard Tippett studied the breaking strength of cotton yarn in the 1920s: a thread breaks at its weakest point. Together with Ronald Fisher he found the possible limit distributions in 1928; Boris Gnedenko proved the theorem in 1943. The Dutch calculate the height of their dikes with it since the flood of 1953, for an event once in 10,000 years. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a central limit theorem for maxima</h3>
<p>Averages of many observations are approximately normally distributed whatever they come from. Similarly, maxima of many observations approximately follow the GEV distribution. One therefore needs no knowledge of the distribution as a whole; for extremes only three parameters count.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Large samples:</b> the theorems apply in the limit. A finite sample gives an approximation.</p>
<p><b>2. Observations are independent.</b> Extremes come in clusters; one must consider this (extremal index) or filter with GARCH first.</p>
<p><b>3. The tail continues as before.</b> This is precisely what cannot be checked.</p>
<p><b>4. Choice of threshold or block length.</b> There is always a judgement in it.</p>
</div>`],
      ['ev-blk', '1. Block maxima', 'The worst of each period', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">GEV distribution of the maximum</span>$$F(x) = \exp\left[-\left(1 + \xi\frac{x-\mu}{\sigma}\right)^{-1/\xi}\right]\ (\xi \ne 0),\qquad \exp\left[-e^{-\frac{x-\mu}{\sigma}}\right]\ (\xi = 0)$$</div></div>
<table class="t"><thead><tr><th>ξ</th><th>Type</th><th>Belongs to</th></tr></thead><tbody>
<tr><td>&gt; 0</td><td>Fréchet</td><td>heavy tails: t, Pareto; most financial data</td></tr>
<tr><td>= 0</td><td>Gumbel</td><td>light tails: normal, lognormal</td></tr>
<tr><td>&lt; 0</td><td>Weibull</td><td>limited losses; rare in finance</td></tr>
</tbody></table>
<viz vizGev>
<p>Which one? Known parent distribution, a statistical test of ξ = 0, or, in cases of doubt, the Fréchet type, since underestimating is worse.</p>`],
      ['ev-pot', '2. Peaks over threshold', 'Everything above the line', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Generalised Pareto distribution of the excess x over u</span>$$G(x) = 1 - \left(1 + \frac{\xi x}{\beta}\right)^{-1/\xi}\ (\xi \ne 0),\qquad 1 - e^{-x/\beta}\ (\xi = 0)$$</div></div>
<viz vizPot>
<table class="t"><thead><tr><th></th><th>Block maxima (GEV)</th><th>Peaks over threshold (GPD)</th></tr></thead><tbody>
<tr><td>Uses</td><td>one value per block</td><td>all losses above u: more data</td></tr>
<tr><td>Parameters</td><td>three</td><td>two (plus the threshold)</td></tr>
<tr><td>Difficult choice</td><td>block length</td><td>threshold: low = bias, high = few data</td></tr>
<tr><td>Suitable for</td><td>questions such as “largest loss in a year”</td><td>VaR and ES</td></tr>
</tbody></table>
<p>Both are linked: with a high threshold the excess distribution of GEV data is a GPD with the same ξ.</p>`],
      ['ev-tail', '3. Tail index', 'How heavy?', T`
<viz vizHill>
<viz vizTail>`],
      ['ev-mult', '4. Multivariate extremes', 'Do they come together?', T`
<p>A portfolio suffers when several positions suffer an extreme loss <b>at once</b>. Correlation from ordinary days says little about this. Multivariate EVT models:</p>
<ul>
<li>the <b>marginal tails</b> of each position with EVT, as before,</li>
<li>the <b>dependence of the extremes</b> with an extreme value copula. If tail dependence is zero, joint extremes hardly ever occur, even with high ordinary correlation, as with the normal distribution.</li>
</ul>
<p>Difficulty: extremes in several dimensions are rarer still. If a 1% event occurs once in 100 days, two independent ones coincide once in 10,000. With more than a few dimensions, data are not sufficient (“curse of dimensionality”). More about copulas: <a href="#/frm2mr/copulas">Financial correlation modelling</a>.</p>
<table class="t"><thead><tr><th>Joint 1% events</th><th>Expected days until one</th></tr></thead><tbody>
<tr><td>independent</td><td>10,000 (40 years)</td></tr>
<tr><td>perfectly dependent</td><td>100</td></tr>
</tbody></table>`],
      ['ev-prac', 'In practice', 'Margins of a clearing house', T`
<ol class="steps">
<li><b>State the question</b><span class="who">risk committee</span><p>99.9% loss of an oil futures position in two days.</p></li>
<li><b>Clean the data</b><span class="who">quant</span><p>Ten years; roll dates removed.</p></li>
<li><b>Filter</b><span class="who">quant</span><p>GARCH, so that shocks are approximately independent.</p></li>
<li><b>Choose the threshold</b><span class="who">quant</span><p>Hill plot and mean excess plot: about 5% of the data.</p></li>
<li><b>Estimate</b><span class="who">quant</span><p>Maximum likelihood: ξ = 0.22 ± 0.07.</p></li>
<li><b>Calculate</b><span class="who">quant</span><p>For ξ = 0.15, 0.22, 0.29: 7.8%, 8.6%, 9.6%.</p></li>
<li><b>Decide</b><span class="who">risk committee</span><p>9.5%: the cautious side.</p></li>
<li><b>Compare with scenarios</b><span class="who">risk manager</span><p>April 2020, when oil prices went below zero, exceeds every estimate.</p></li>
</ol>`],
    ],
    viz: { vizGev, vizPot, vizHill, vizTail },
    qa: [
      ['Why are extreme values difficult for risk managers, and how does EVT help?', 'Extreme losses are rare, so there are few observations, but they decide whether an institution survives. Distributions fitted to all data are determined by the middle and may be quite wrong in the tail. EVT provides limit distributions that apply only to extremes, regardless of the original distribution, and permits careful extrapolation beyond the observed data.', ['few data, great importance', 'fit of the middle misleads', 'limit theorems for the tail']],
      ['Describe the peaks-over-threshold approach.', 'One chooses a high threshold and considers all losses above it. Their excesses approximately follow a generalised Pareto distribution with a scale and a tail index. Together with the proportion of observations above the threshold, formulas for VaR and ES at high confidence levels follow. The threshold must be high enough for the theory and low enough to leave sufficient observations.', ['excesses above u', 'GPD: β, ξ', 'trade-off of the threshold']],
      ['Compare the GEV and POT approaches.', 'GEV describes maxima of blocks and uses only one value per block, which wastes data; it has three parameters and requires the block length. POT uses all exceedances, has two parameters and requires a threshold. Both have the same tail index and lead to similar results with large samples; for VaR and ES, POT is preferred.', ['one per block / all exceedances', 'same ξ', 'POT more efficient']],
      ['What does the tail index mean, and how is it estimated?', 'It describes how slowly the tail probability falls. With ξ > 0 the tail follows a power law, moments of an order above 1/ξ do not exist. It can be estimated by maximum likelihood, by regression or with the Hill estimator, the average logarithmic excess of the largest k observations. The choice of k is a compromise between bias and variance.', ['power law', 'Hill estimator', 'bias versus variance']],
      ['Explain multivariate EVT.', 'It considers the joint occurrence of extremes in several risk factors. The tails of the individual variables are modelled with EVT and their dependence with extreme value copulas. Important is tail dependence, which is zero for the normal distribution even with high correlation. The practical limit is that joint extremes are extremely rare, so parameters cannot be estimated for many dimensions.', ['joint extremes', 'extreme value copulas', 'too few data']],
    ],
    probs: [
      ['POT (4 points)', '1,000 losses, 40 of them above u = 2.5%; β = 0.9, ξ = 0.25. 99% VaR and ES?', [
        ['Bracket', T`$$\left[\tfrac{1000}{40}\cdot 0.01\right]^{-0.25} = 0.25^{-0.25} = 1.4142$$`],
        ['VaR', T`$$2.5 + \tfrac{0.9}{0.25}\cdot 0.4142 = 3.99\%$$`],
        ['ES', T`$$\frac{3.991 + 0.9 - 0.625}{0.75} = 5.69\%$$`]]],
      ['GEV (3 points)', 'Quarterly maxima (n = 63): μ = 2.2%, σ = 0.7%, ξ = 0.2. 99.9% VaR?', [
        ['Argument', T`$$-63\ln 0.999 = 0.06303$$`],
        ['Power', T`$$0.06303^{-0.2} = 1.7382$$`],
        ['VaR', T`$$2.2 - 3.5(1 - 1.7382) = 4.78\%$$`]]],
      ['Hill estimator (3 points)', 'The five largest losses: 9.0, 7.0, 6.0, 5.2, 4.8 and the sixth 4.5. Estimate ξ with k = 5?', [
        ['Logs', T`$$2.197;\ 1.946;\ 1.792;\ 1.649;\ 1.569:\ \text{mean } 1.830$$`],
        ['ξ', T`$$1.830 - 1.504 = 0.326$$`]]],
      ['Extrapolation (2 points)', '99% VaR is 3.0%, ξ = 0.3. 99.9% VaR by the power law? Under the normal distribution (ratio 3.090/2.326)?', [
        ['Power law', T`$$3.0\cdot 10^{0.3} = 5.99\%$$`],
        ['Normal', T`$$3.99\%$$`]]],
      ['Interpretation (3 points)', 'A colleague estimates ξ = 0.55 for operational losses. Does variance exist? Does the mean? Consequence?', [
        ['Limit of moments', T`$$1/\xi = 1.82$$`],
        ['Answer', 'The mean exists (order 1), variance (order 2) does not.'],
        ['Consequence', 'Standard deviation is useless as a risk measure; ES exists but is estimated very imprecisely.']]],
    ],
    vignette: '<p><b>Case.</b> The insurer Meridian Re analyses 2,000 daily losses of a fund. Above the threshold of 2% there are 100 losses. The fitted parameters are β = 0.8% and ξ = 0.3. The head of risk wants the 99.5% VaR and the ES, and asks whether a threshold of 1% with 420 losses would not be better, “because then we have more data”.</p>',
    mcq: [
      ['Case: the 99.5% VaR is about:', ['4.65%', '3.10%', '2.80%', '7.79%'], 0, '2 + 0.8/0.3 · [(20 · 0.005)^(−0.3) − 1] = 2 + 2.667 · 0.995 = 4.65%.'],
      ['Case: the corresponding ES is about:', ['6.9%', '4.7%', '5.5%', '9.3%'], 0, '(4.65 + 0.8 − 0.6) / 0.7 = 6.93%. With a heavy tail ES lies far above VaR.'],
      ['Case: answer to the question about the lower threshold:', ['more data, but possibly bias, since observations from the middle are included', 'always better', 'the threshold has no influence', 'ξ would become negative'], 0, 'The limit theorem only applies to high thresholds. The choice is a compromise between bias and variance.'],
      ['Case: ξ = 0.3 means that the distribution of losses belongs to the type:', ['Fréchet, with a heavy tail', 'Gumbel', 'Weibull', 'normal'], 0, 'A positive tail index means a power law. The normal distribution has ξ = 0.'],
      ['Extreme value theory needs assumptions about:', ['the behaviour of the tail, not of the whole distribution', 'the whole distribution', 'the mean only', 'correlations only'], 0, 'This is its main advantage. Limit theorems apply to maxima from almost any distribution.'],
      ['The normal distribution has maxima that follow in the limit:', ['the Gumbel type', 'the Fréchet type', 'the Weibull type', 'again a normal distribution'], 0, 'Its tail falls faster than any power law, thus ξ = 0.'],
      ['Which approach uses the available extreme data better?', ['peaks over threshold', 'block maxima', 'both equally', 'neither'], 0, 'If a block contains three large losses, block maxima ignores two of them.'],
      ['With a high ξ, the ratio ES / VaR for very high confidence levels approaches:', ['1/(1 − ξ)', '1', 'ξ', '0'], 0, 'With ξ = 0.3 this is 1.43; for the normal distribution it approaches 1.'],
      ['The Hill estimator uses:', ['logarithms of the largest observations', 'the mean of all observations', 'the smallest observations', 'the covariance matrix'], 0, 'It is the average log distance of the k largest from the next one.'],
      ['Daily losses show volatility clusters. Before applying EVT one should:', ['filter with a volatility model or adjust for clustering', 'do nothing', 'remove the extremes', 'use weekly averages'], 0, 'The basic theory assumes independence. Clustered extremes contain less information than independent ones.'],
      ['Two assets are normally distributed with correlation 0.8. Joint extremes far out in the tail:', ['become practically independent', 'always occur together', 'have correlation 1', 'are impossible to calculate'], 0, 'The normal copula has no tail dependence. In crises, reality looks different.'],
      ['The main limit of multivariate EVT is:', ['lack of joint extreme observations', 'computing time', 'negative tail indices', 'the requirement of normality'], 0, 'If one 1% event is rare, two at once are considerably rarer.'],
    ],
    sum: {
      formulas: [['POT VaR', T`$u+\tfrac\beta\xi\{[\tfrac{n}{N_u}(1-\alpha)]^{-\xi}-1\}$`, ''], ['POT ES', T`$\tfrac{VaR+\beta-\xi u}{1-\xi}$`, 'ξ < 1'], ['GEV VaR', T`$\mu-\tfrac\sigma\xi[1-(-n\ln\alpha)^{-\xi}]$`, 'Gumbel: μ − σ ln(−n ln α)'], ['Hill', T`$\tfrac1k\sum\ln X_{(i)}-\ln X_{(k+1)}$`, '']],
      mistakes: [['μ and σ of the GEV = mean and standard deviation.', 'Location and scale of the maxima.'], ['α of the VaR used for the block directly.', 'αⁿ for the maximum of n days.'], ['Threshold as low as possible.', 'Bias.'], ['High correlation = joint extremes.', 'Depends on tail dependence.']],
      terms: [['mean excess', 'average excess over a threshold'], ['return period', 'average time between events'], ['power law', 'tail ~ x^(−1/ξ)'], ['extremal index', 'measure of clustering of extremes'], ['bias', 'systematic error']],
      goals: [['Importance and difficulties, EVT', '<a href="#ev-theory">Theory</a>, T1'], ['GEV, block maxima', '<a href="#ev-blk">Part 1</a>, P2'], ['POT, GPD, comparison', '<a href="#ev-pot">Part 2</a>, T2, T3, P1'], ['Tail index', '<a href="#ev-tail">Part 3</a>, T4, P3, P4, P5'], ['Multivariate EVT', '<a href="#ev-mult">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/nonparametric">Non-Parametric Approaches</a>. Next: <a href="#/frm2mr/backtesting">Backtesting VaR</a>.',
    },
    defs: { u: ['Threshold', ''], be: ['Scale of the generalised Pareto distribution', ''], xi: ['Tail index', 'The larger, the heavier the tail.'], n: ['Number of observations (POT) or block length (GEV)', ''], Nu: ['Number of observations above the threshold', ''], al: ['Confidence level', ''], mu: ['Location parameter', ''], si: ['Scale parameter of the GEV', ''], V: ['Value at risk', ''], X: ['Sorted losses, largest first', ''] },
    symbols: [['u', 'u'], [T`\beta`, 'be'], [T`\xi`, 'xi'], ['N_u', 'Nu'], [T`\alpha`, 'al'], [T`\mu`, 'mu'], [T`\sigma`, 'si'], ['VaR', 'V']],
    terms: [['maximum likelihood', 'Choosing parameters that make the data most probable.'], ['copula', 'Function describing dependence separately from the individual distributions.'], ['central limit theorem', 'Averages of many observations are approximately normal.']],
  });
})();
