/* FRM Part II · Market Risk · Financial Correlation Modelling
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, qn = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const M2 = (a, b, r) => { if (r > 0.999) return N(Math.min(a, b)); if (r < -0.999) return Math.max(0, N(a) + N(b) - 1); let s = 0; const n = 300, lo = -8, h = (a - lo) / n, q = Math.sqrt(1 - r * r); for (let i = 0; i < n; i++) { const x = lo + (i + 0.5) * h; s += Math.exp(-x * x / 2) * N((b - r * x) / q); } return s * h / Math.sqrt(2 * Math.PI); };
  function vizMap(root) {
    const f = frame(root, 'Mapping percentile to percentile', 'Cumulative default probabilities of a company (left scale) are mapped to the standard normal distribution.');
    const h = slider(f.ctr, { label: 'Default rate a year', min: 0.01, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const t = slider(f.ctr, { label: 'Year t', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    function upd() {
      const Q = x => 1 - Math.exp(-h.value * x), q = Q(t.value), z = qn(q), X = linspace(0, 10, 50), Z = linspace(-3, 3, 60);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      draw(f.plot.querySelector('.a'), { height: 150, x: { domain: [0, 10], label: 'Year', format: n0 }, y: { domain: [0, 1], label: 'Default probability Q(t)', format: p0 }, series: [{ type: 'line', data: X.map(x => [x, Q(x)]), color: C1, width: 3 }, { type: 'hline', value: q, color: MUTED }, { type: 'points', data: [[t.value, q]], color: C2, r: 7 }] });
      draw(f.plot.querySelector('.b'), { height: 150, x: { domain: [-3, 3], label: 'Standard normal x', format: n0 }, y: { domain: [0, 1], label: 'N(x)', format: p0 }, series: [{ type: 'line', data: Z.map(x => [x, N(x)]), color: C4, width: 3 }, { type: 'hline', value: q, color: MUTED }, { type: 'points', data: [[z, q]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Q(${n0(t.value)}) = <b>${p1(q)}</b></span><span>Mapped value: <b>${n3(z)}</b></span>`;
      explain(f.calc, [
        ['Same height in both pictures:', T`x = N^{-1}[Q(${F(t.value, 0)})] = N^{-1}(${F(q, 4)}) = ${F(z, 3)}`],
        ['The default distribution itself has any shape; after the mapping it is standard normal. Only then is correlation introduced.', null],
      ]);
    }
    upd();
  }

  function vizJd(root) {
    const f = frame(root, 'Joint default with the Gaussian copula', 'Two companies; cumulative default probabilities until the chosen date.');
    const a = slider(f.ctr, { label: 'Default probability A', min: 0.005, max: 0.5, step: 0.005, value: 0.1, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Default probability B', min: 0.005, max: 0.5, step: 0.005, value: 0.2, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Copula correlation', min: -0.9, max: 0.99, step: 0.01, value: 0.4, format: n2 }, upd);
    const R = rng(12), S = Array.from({ length: 900 }, () => [normal(R), normal(R)]);
    function upd() {
      const x = qn(a.value), y = qn(b.value), J = M2(x, y, r.value), q = Math.sqrt(1 - r.value ** 2), P0 = S.map(([u, v]) => [u, r.value * u + q * v]);
      draw(f.plot, { height: 280, x: { domain: [-3.5, 3.5], label: 'A (standard normal)', format: n0 }, y: { domain: [-3.5, 3.5], label: 'B (standard normal)', format: n0 }, series: [{ type: 'points', data: P0.filter(p => !(p[0] < x && p[1] < y)), color: MUTED, r: 2 }, { type: 'points', data: P0.filter(p => p[0] < x && p[1] < y), color: C2, r: 3.5 }, { type: 'vline', value: x, color: C1 }, { type: 'hline', value: y, color: C4 }] });
      f.out.innerHTML = `<span>Joint default probability: <b>${p2(J)}</b></span><span>If independent: <b>${p2(a.value * b.value)}</b></span><span>Maximum: <b>${p1(Math.min(a.value, b.value))}</b></span><span>P(A | B defaults) = <b>${p1(J / b.value)}</b></span>`;
      explain(f.calc, [
        ['Bivariate normal distribution at the mapped values:', T`P(A\cap B) = M_2\!\left[N^{-1}(${F(a.value, 3)}),\ N^{-1}(${F(b.value, 3)});\ ${F(r.value, 2)}\right] = M_2(${F(x, 3)},\ ${F(y, 3)};\ ${F(r.value, 2)}) = ${F(J, 4)}`],
        ['Points in the lower left corner are joint defaults.', null],
      ]);
    }
    upd();
  }

  function vizTime(root) {
    const f = frame(root, 'Simulating default times', 'Five companies with constant default intensities, equally correlated by a Gaussian copula.');
    let sd = 3; button(f, 'New draw', () => { sd++; upd(); });
    const r = slider(f.ctr, { label: 'Copula correlation', min: 0, max: 0.99, step: 0.01, value: 0.5, format: n2 }, upd);
    const H = [0.03, 0.05, 0.08, 0.12, 0.2];
    function upd() {
      const R = rng(sd * 11), m = normal(R), U = H.map(() => normal(R)), X = U.map(u => Math.sqrt(r.value) * m + Math.sqrt(1 - r.value) * u), Tm = X.map((x, i) => -Math.log(Math.max(1e-300, 1 - N(x))) / H[i]);
      f.plot.innerHTML = table(['Company', 'Intensity a year', 'Correlated x', 'N(x)', 'Default time τ (years)'], H.map((h, i) => [String.fromCharCode(65 + i), p0(h), n3(X[i]), p1(N(X[i])), n1(Tm[i]) + (Tm[i] < 10 ? ' (before year 10)' : '')]), H.map((h, i) => i).filter(i => Tm[i] < 10));
      const Q = rng(99); let c = Array(6).fill(0); for (let j = 0; j < 4000; j++) { const g = normal(Q); let k = 0; H.forEach(h => { if (-Math.log(Math.max(1e-300, 1 - N(Math.sqrt(r.value) * g + Math.sqrt(1 - r.value) * normal(Q)))) / h < 5) k++; }); c[k]++; }
      f.out.innerHTML = `<span>4,000 draws, defaults within 5 years: ${c.map((x, i) => `${i}: <b>${p0(x / 4000)}</b>`).join(', ')}</span>`;
      explain(f.calc, [
        ['1. Draw correlated normal numbers x. 2. Set N(x) equal to the cumulative default probability and solve for time:', T`N(x_i) = Q_i(\tau_i) \Rightarrow \tau_i = -\frac{\ln[1 - N(x_i)]}{\lambda_i}`],
        ['Company A:', T`-\frac{\ln(1 - ${F(N(X[0]), 4)})}{0.03} = ${F(Tm[0], 1)}\text{ years}`],
        ['A low x means an early default. High correlation: all early or all late.', null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'Gaussian or t copula: the corner matters', 'Two variables with identical marginal distributions and equal correlation.');
    let k = 'Gaussian', sd = 1; ['Gaussian', 't copula (3 degrees of freedom)'].forEach(n => button(f, n, () => { k = n; upd(); })); button(f, 'New sample', () => { sd++; upd(); });
    const r = slider(f.ctr, { label: 'Correlation', min: 0, max: 0.95, step: 0.05, value: 0.5, format: n2 }, upd);
    const q = slider(f.ctr, { label: 'Worst … of each variable', min: 0.01, max: 0.1, step: 0.01, value: 0.02, format: p0 }, upd);
    function upd() {
      const g = (seed, n, t) => { const R = rng(seed), s = Math.sqrt(1 - r.value ** 2); return Array.from({ length: n }, () => { let a = normal(R), b = r.value * a + s * normal(R); if (t) { const w = Math.sqrt((normal(R) ** 2 + normal(R) ** 2 + normal(R) ** 2) / 3); a = tCdf(a / w, 3); b = tCdf(b / w, 3); } else { a = N(a); b = N(b); } return [a, b]; }); }, P0 = g(sd, 700, k !== 'Gaussian'), cnt = t => { const S = g(500, 12000, t); return S.filter(p => p[0] < q.value && p[1] < q.value).length / 12000; }, A = M2(qn(q.value), qn(q.value), r.value), B = cnt(true);
      draw(f.plot, { height: 270, x: { domain: [0, 1], label: 'Percentile of variable 1', format: p0 }, y: { domain: [0, 1], label: 'Percentile of variable 2', format: p0 }, series: [{ type: 'points', data: P0, color: C1, r: 2.4 }, { type: 'vline', value: q.value, color: C2 }, { type: 'hline', value: q.value, color: C2 }] });
      f.out.innerHTML = `<span>Both in the worst ${p0(q.value)}: Gaussian <b>${p2(A)}</b>, t copula <b>${p2(B)}</b> (simulated), independent <b>${p2(q.value ** 2)}</b></span>`;
      explain(f.calc, [
        ['Given that one is in its worst part, the other is there with probability', T`\text{Gaussian: } ${P(A / q.value, 0)},\quad t: ${P(B / q.value, 0)}`],
        ['In the limit this probability becomes zero for the Gaussian copula (no tail dependence), but not for the t copula. Clayton copulas have dependence only in the lower tail, Gumbel only in the upper.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/copulas', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 9',
    title: 'Financial Correlation Modelling',
    lead: 'How does one connect the default probabilities of 125 companies without knowing their joint distribution? The copula gave an elegant answer: transform each into a normal distribution, connect these with a correlation, done. In 2000 this seemed like a revelation, in 2008 like a mistake that brought down banks. Both are worth understanding.',
    tex: T`P(A\cap B) = M_2\!\left[N^{-1}\!\left(\htmlClass{c-beta}{Q_A(t)}\right),\ N^{-1}\!\left(\htmlClass{c-beta}{Q_B(t)}\right);\ \htmlClass{c-prem}{\rho}\right]`,
    legend: [['c-beta', 'individual default probabilities'], ['c-prem', 'copula correlation']],
    story: [
      ['cp-cop', '<path d="M8 14 H44 M8 32 H44 M8 50 H44" stroke="currentColor" stroke-width="6"/><path d="M50 14 L72 32 L50 50 M50 32 H72" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="92" cy="32" r="16" fill="var(--hero-accent)"/>', 'Copulas', 'Joining distributions'],
      ['cp-gau', '<ellipse cx="60" cy="32" rx="44" ry="16" transform="rotate(-24 60 32)" fill="none" stroke="currentColor" stroke-width="5"/><ellipse cx="60" cy="32" rx="22" ry="8" transform="rotate(-24 60 32)" fill="var(--hero-accent)"/>', 'Gaussian copula', 'One number for dependence'],
      ['cp-jd', '<path d="M34 6 V58 M10 40 H112" stroke="currentColor" stroke-width="4"/><rect x="10" y="42" width="22" height="16" fill="var(--hero-accent)"/><circle cx="60" cy="22" r="4" fill="currentColor"/><circle cx="78" cy="16" r="4" fill="currentColor"/><circle cx="50" cy="30" r="4" fill="currentColor"/><circle cx="92" cy="28" r="4" fill="currentColor"/>', 'Joint default', 'The lower left corner'],
      ['cp-tau', '<circle cx="34" cy="32" r="22" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 18 V32 L44 40" stroke="currentColor" stroke-width="4" fill="none"/><path d="M66 32 H108 M98 22 L109 32 L98 42" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Time to default', 'When, not just whether'],
    ],
    secs: [
      ['cp-theory', '0. Theory', 'Separate the individual from the common', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Marginal distribution</b><p>Distribution of one variable on its own.</p></div>
<div><b>Joint distribution</b><p>Distribution of several variables together.</p></div>
<div><b>Copula</b><p>Function that joins marginals to a joint distribution.</p></div>
<div><b>Q(t)</b><p>Probability of default until time t.</p></div>
<div><b>M₂, Mₙ</b><p>Bivariate, n-variate normal distribution function.</p></div>
<div><b>Copula correlation</b><p>Correlation of the transformed variables, not of the original ones.</p></div>
<div><b>Tail dependence</b><p>Do extremes occur together?</p></div>
<div><b>Default time τ</b><p>Moment at which a company fails.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Abe Sklar proved in 1959 that every joint distribution can be broken down into marginals and a copula (Latin for “link”). David X. Li, an actuary, transferred the idea to loans in 2000; the model was actuarial in spirit: the lives of spouses are connected, too. Rating agencies and banks adopted the formula within a few years. In 2009 the magazine Wired called it “the formula that killed Wall Street”. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: divide and connect</h3>
<p>Each marginal distribution can be estimated on its own, for example from bond spreads. The connection is specified separately. So one can combine any marginals with any dependence, which is impossible with an ordinary formula.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. A single correlation describes all pairs</b> in the simplest version. For 125 companies from different industries this is bold.</p>
<p><b>2. Dependence like in a normal distribution:</b> joint extremes hardly ever occur. This was the most expensive assumption.</p>
<p><b>3. Correlation is constant</b> over the entire life; the model has no time dimension for dependence.</p>
</div>`],
      ['cp-cop', '1. Copulas', 'Joining distributions', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Sklar</span>$$F(x_1,\dots,x_n) = C\left[F_1(x_1),\dots,F_n(x_n)\right]$$</div></div>
<viz vizMap>
<table class="t"><thead><tr><th>Family</th><th>Copula</th><th>Properties</th></tr></thead><tbody>
<tr><td>Elliptical</td><td>Gaussian</td><td>correlation matrix; no tail dependence</td></tr>
<tr><td>Elliptical</td><td>Student t</td><td>additionally degrees of freedom; both tails dependent</td></tr>
<tr><td>Archimedean</td><td>Clayton</td><td>one parameter; dependence in the lower tail</td></tr>
<tr><td>Archimedean</td><td>Gumbel</td><td>one parameter; dependence in the upper tail</td></tr>
<tr><td>Archimedean</td><td>Frank</td><td>one parameter; symmetric, no tail dependence</td></tr>
</tbody></table>`],
      ['cp-gau', '2. Gaussian copula', 'One number for dependence', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Gaussian default time copula</span>$$C\left[Q_1(t),\dots,Q_n(t)\right] = M_n\left[N^{-1}(Q_1(t)),\dots,N^{-1}(Q_n(t));\ \rho_M\right]$$</div></div>
<ol><li>Cumulative default probabilities Q(t) of each company from spreads or ratings.</li><li>Mapping percentile to percentile to a standard normal distribution.</li><li>Joining by the multivariate normal distribution with a correlation matrix.</li></ol>
<viz vizTail>`],
      ['cp-jd', '3. Joint default', 'The lower left corner', T`
<viz vizJd>`],
      ['cp-tau', '4. Time to default', 'When, not just whether', T`
<viz vizTime>
<p>Without a formula for the inverse of Q one searches for τ numerically or in the table of cumulative default probabilities by interpolation. With default times one can value a CDO: which tranche receives which payments until when? See <a href="#/frm2cr/portfolio">Portfolio credit risk</a> and <a href="#/caia1sp/cdo">CDOs</a>.</p>
<h3>What was criticised afterwards</h3>
<ul>
<li>No tail dependence: joint defaults underestimated.</li>
<li>Different implied correlations for different tranches of the same portfolio (“correlation smile”): the model does not fit the market.</li>
<li>Static: no process for how spreads change; hedges failed.</li>
<li>But also: careless input, such as default data from years with rising house prices. The formula did not choose them.</li>
</ul>`],
      ['cp-prac', 'In practice', 'Joint default risk of two suppliers', T`
<ol class="steps">
<li><b>State the question</b><span class="who">treasurer</span><p>How probable is the failure of both suppliers within three years?</p></li>
<li><b>Get marginals</b><span class="who">analyst</span><p>From CDS spreads: 6% and 9%.</p></li>
<li><b>Map</b><span class="who">quant</span><p>−1.555 and −1.341.</p></li>
<li><b>Estimate correlation</b><span class="who">quant</span><p>Share price correlation 0.5 as a substitute for the correlation of asset values.</p></li>
<li><b>Calculate</b><span class="who">quant</span><p>Gaussian: 2.1%; independent: 0.54%.</p></li>
<li><b>Test the choice</b><span class="who">validation</span><p>t copula with 4 degrees of freedom: 2.6%; correlation 0.7: 3.2%.</p></li>
<li><b>Decide</b><span class="who">purchasing</span><p>Third supplier from another region.</p></li>
<li><b>Update</b><span class="who">analyst</span><p>When spreads change by more than half.</p></li>
</ol>`],
    ],
    viz: { vizMap, vizTail, vizJd, vizTime },
    qa: [
      ['What is a copula, and why is it useful in finance?', 'A copula is a function that connects the marginal distributions of several variables to their joint distribution. It permits separate modelling of individual behaviour and dependence: marginals may be of any shape and even differ, and the dependence structure is chosen freely. In finance it serves for portfolio credit risk, CDO valuation, VaR aggregation and multi-asset options.', ['marginals → joint', 'separate modelling', 'credit portfolios, VaR']],
      ['Describe the mapping of a default distribution to a normal distribution.', 'For each time t the cumulative default probability Q(t) is a number between 0 and 1. One looks for the value x for which the standard normal distribution has the same cumulative probability: x = N⁻¹(Q(t)). So the 5th percentile is mapped to the 5th percentile, and so on. The transformed variables can be joined by a multivariate normal distribution.', ['percentile to percentile', 'x = N⁻¹(Q)', 'then correlation']],
      ['How is the joint default probability of two assets determined with a Gaussian copula?', 'One maps both cumulative default probabilities to standard normal values and inserts them together with the correlation coefficient in the bivariate cumulative normal distribution. With positive correlation the result lies above the product of the single probabilities, and it cannot exceed the smaller of them.', ['M₂(x_A, x_B; ρ)', 'above the product', 'limit: minimum']],
      ['Summarise finding the default time of an asset correlated with others.', 'One draws a sample from the multivariate normal distribution with the given correlation matrix; it gives a correlated value x for each asset. The cumulative probability N(x) is equated with the asset’s cumulative default probability Q(τ), and one solves for τ, analytically with constant intensity or by search. Many repetitions give the distribution of default times.', ['correlated draw', 'N(x) = Q(τ)', 'solve for τ, repeat']],
      ['What limitations of the Gaussian copula became apparent in the crisis?', 'It has no tail dependence, therefore it assigns too little probability to many simultaneous defaults. One correlation for all pairs is too coarse, and the market implied different values for different tranches. The model is static and says nothing about the dynamics of spreads, so hedging failed. In addition, input parameters came from a calm period.', ['no tail dependence', 'one correlation', 'static, wrong inputs']],
    ],
    probs: [
      ['Mapping (2 points)', 'Cumulative default probabilities after two years: A 10%, B 25%. Mapped values?', [
        ['A', T`$$N^{-1}(0.10) = -1.282$$`],
        ['B', T`$$N^{-1}(0.25) = -0.674$$`]]],
      ['Joint default (3 points)', 'M₂(−1.282; −0.674; 0.4) = 5.0%. Compare with independence. Probability that A defaults if B has defaulted? Implied default correlation?', [
        ['Independent', T`$$2.5\%:\ \text{half as much}$$`],
        ['Conditional', T`$$5.0/25 = 20\%$$`],
        ['Default correlation', T`$$\frac{0.050 - 0.025}{\sqrt{0.09\cdot 0.1875}} = 0.19$$`]]],
      ['Default time (3 points)', 'Correlated draw x = −0.80; constant intensity 7% a year. Default time? With x = +0.5?', [
        ['N(−0.80)', T`$$0.2119$$`],
        ['τ', T`$$-\frac{\ln(0.7881)}{0.07} = 3.4\ \text{years}$$`],
        ['x = 0.5', T`$$-\frac{\ln(0.3085)}{0.07} = 16.8\ \text{years}$$`]]],
      ['Default time from a table (2 points)', 'Q(3) = 14%, Q(4) = 19%. N(x) = 0.165. τ by linear interpolation?', [
        ['τ', T`$$3 + \frac{16.5 - 14}{19 - 14} = 3.5\ \text{years}$$`]]],
      ['Limits (2 points)', 'Default probabilities 3% and 8%. Joint probability with copula correlation 1 and −1?', [
        ['ρ = 1', T`$$\min = 3\%$$`],
        ['ρ = −1', T`$$\max(0;\ 3 + 8 - 100) = 0$$`]]],
    ],
    vignette: '<p><b>Case.</b> Investor Moreau examines a CDO on 100 loans, each with a five-year default probability of 5%. The arranger used a Gaussian copula with a uniform correlation of 0.15, estimated from default data of 2002–2006. The senior tranche only suffers losses from 25 defaults upwards; the model gives a probability of 0.2%. Moreau’s adviser recommends a t copula and a correlation of 0.35.</p>',
    mcq: [
      ['Case: with a higher correlation the probability that the senior tranche suffers losses:', ['rises', 'falls', 'stays the same', 'becomes 5%'], 0, 'Defaults concentrate in bad scenarios. The expected number of defaults stays at 5.'],
      ['Case: with the same correlation the t copula yields for the senior tranche:', ['a higher risk, since joint extremes are more frequent', 'a lower risk', 'the same risk', 'no result'], 0, 'It has tail dependence. The marginal default probabilities are unchanged.'],
      ['Case: the criticism of the data 2002–2006 is that:', ['they come from a calm phase and understate default correlation', 'they are too old', 'they contain too many defaults', 'they were not normally distributed'], 0, 'No model can correct input that lacks a crisis.'],
      ['Case: the mapped value of the five-year default probability of 5% is:', ['−1.645', '−2.326', '1.645', '0.05'], 0, 'N(−1.645) = 5%. Defaults occur when the variable falls below it.'],
      ['A copula function connects:', ['marginal distributions to a joint distribution', 'means to variances', 'time series to forecasts', 'prices to returns'], 0, 'This is the content of Sklar’s theorem.'],
      ['In the Gaussian copula, correlation refers to:', ['the transformed standard normal variables', 'the default events themselves', 'the share prices only', 'the recovery rates'], 0, 'The correlation of the default events is considerably lower: in the exercise 0.19 instead of 0.4.'],
      ['Draw x = 0 for a company with an intensity of 10%. Default time:', ['6.9 years', '10 years', '5 years', '0 years'], 0, '−ln(0.5) / 0.10 = 6.93.'],
      ['Which copula has dependence only in the lower tail?', ['Clayton', 'Gaussian', 'Gumbel', 'Frank'], 0, 'It is suitable for joint falls. Gumbel has dependence in the upper tail.'],
      ['The joint default probability of two companies can at most be:', ['the smaller of the two single probabilities', 'the larger one', 'their sum', 'their product'], 0, 'Both together cannot default more often than the safer one alone.'],
      ['The “correlation smile” of CDO tranches shows that:', ['the model with a single correlation does not fit market prices', 'correlation is zero', 'all tranches have the same risk', 'the market is inefficient in every case'], 0, 'It is similar to the volatility smile: different values are needed to explain different prices.'],
      ['In the time-to-default method, a very negative x corresponds to:', ['an early default', 'a late default', 'no default', 'a high recovery'], 0, 'N(x) is small, and a small cumulative probability is reached soon.'],
      ['An advantage of copulas over a multivariate normal distribution of the original data is:', ['marginals of any shape can be used', 'no correlation is necessary', 'they always contain tail dependence', 'they describe changes over time'], 0, 'A heavy-tailed variable can be combined with a skewed one. Tail dependence depends on the copula chosen.'],
    ],
    sum: {
      formulas: [['Sklar', T`$F=C[F_1,\dots,F_n]$`, ''], ['joint default', T`$M_2[N^{-1}(Q_A),N^{-1}(Q_B);\rho]$`, ''], ['default time', T`$N(x)=Q(\tau)$`, 'solve for τ'], ['constant intensity', T`$\tau=-\ln[1-N(x)]/\lambda$`, '']],
      mistakes: [['Copula correlation = default correlation.', 'The latter is smaller.'], ['Multiplying probabilities.', 'Only if independent.'], ['Gaussian copula for extremes.', 'No tail dependence.'], ['High x = early default.', 'Low x.']],
      terms: [['intensity', 'instantaneous default rate'], ['degrees of freedom', 'the lower, the heavier the tails'], ['tranche', 'layer of losses of a portfolio'], ['tail dependence', 'joint extremes in the limit'], ['Archimedean', 'family of copulas with one generator function']],
      goals: [['Purpose of copulas, translation equation', '<a href="#cp-cop">Part 1</a>, T1, P1'], ['Gaussian copula', '<a href="#cp-gau">Part 2</a>, T2, T5'], ['Joint default probability', '<a href="#cp-jd">Part 3</a>, T3, P2, P5'], ['Default time', '<a href="#cp-tau">Part 4</a>, T4, P3, P4']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/corrempirical">Empirical Properties of Correlation</a>. Next: <a href="#/frm2mr/reghedge">Empirical Approaches to Risk Metrics and Hedging</a>.',
    },
    defs: { Q: ['Cumulative default probability', 'Until time t.'], N: ['Standard normal distribution function', 'N⁻¹ is its inverse.'], M: ['Multivariate normal distribution function', ''], rho: ['Copula correlation', ''], C: ['Copula', ''], tau: ['Default time', ''], x: ['Correlated standard normal value', ''], la: ['Default intensity', ''], Fi: ['Marginal distribution', ''] },
    symbols: [['Q_A(t)', 'Q'], ['Q_B(t)', 'Q'], ['M_2', 'M'], ['M_n', 'M'], [T`\rho`, 'rho'], [T`\tau_i`, 'tau'], ['x_i', 'x'], [T`\lambda_i`, 'la'], ['F_1', 'Fi'], ['F_n', 'Fi']],
    terms: [['CDS spreads', 'Prices of insurance against default.'], ['CDO', 'Securitised portfolio of loans with tranches.'], ['actuary', 'Insurance mathematician.']],
  });
})();
