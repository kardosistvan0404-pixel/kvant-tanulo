/* CFA Level I · Quantitative Methods · Reading 5: Portfolio Mathematics
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars, table, normPdf, normCdf } = KT.tools;

  function vizTwo(root) {
    const f = frame(root, 'What does the correlation do to the risk of a mix?', 'Shares: expected return 7%, standard deviation 16%. Bonds: 3% and 6%. The curve shows every mix between the two.');
    const w = slider(f.ctr, { label: 'Weight of shares', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    const sdf = (a, q) => Math.sqrt(Math.max(0, (a * 16) ** 2 + ((1 - a) * 6) ** 2 + 2 * a * (1 - a) * q * 96));
    function upd() {
      const a = w.value, q = r.value, s = sdf(a, q), mu = 7 * a + 3 * (1 - a), xs = linspace(0, 1, 80);
      draw(f.plot, { height: 340, x: { domain: [0, 1], label: 'Weight of shares', format: ap, ticks: 10 }, y: { domain: [0, 17], label: 'Standard deviation of the portfolio (%)', format: an },
        legend: [{ label: 'Portfolio risk', color: C1 }, { label: 'If the correlation were +1', color: MUTED }],
        series: [{ type: 'line', data: xs.map(x => [x, sdf(x, 1)]), color: MUTED, dash: '6 5', name: 'Correlation +1' }, { type: 'line', data: xs.map(x => [x, sdf(x, q)]), color: C1, width: 3, name: 'Portfolio' }, { type: 'points', data: [[a, s]], color: C2, r: 7, name: 'Chosen mix' }] });
      const t = [(a * 16) ** 2, ((1 - a) * 6) ** 2, 2 * a * (1 - a) * q * 96], av = 16 * a + 6 * (1 - a), wm = Math.min(1, Math.max(0, (36 - q * 96) / (256 + 36 - 2 * q * 96)));
      f.out.innerHTML = `<span>Expected return: <b>${n1(mu)}%</b></span><span>Standard deviation: <b>${n2(s)}%</b></span><span>Risk removed: <b>${n2(av - s)}</b> points</span><span>Least risky mix: <b>${p0(wm)}</b> shares</span>`;
      explain(f.calc, [
        ['Returns are simply averaged:', T`E(R_P) = ${F(a)}\cdot 7 + ${F(1 - a)}\cdot 3 = ${F(mu, 1)}\%`],
        ['For the risk we need three terms: two own variances and the joint one, which contains the correlation:', T`\sigma_P^2 = ${F(a)}^2\cdot 16^2 + ${F(1 - a)}^2\cdot 6^2 + 2\cdot ${F(a)}\cdot ${F(1 - a)}\cdot ${FP(q)}\cdot 16\cdot 6`],
        ['Term by term:', T`${F(t[0], 1)} + ${F(t[1], 1)} + ${FP(t[2], 1)} = ${F(s * s, 1)} \;\Rightarrow\; \sigma_P = ${F(s)}\%`],
        [q > 0.999 ? 'With perfect correlation there is no benefit: the risk is the weighted average of the two risks.' : q < -0.999 ? 'With a correlation of −1 there is a mix without any risk: 27% shares and 73% bonds.' : `The simple average of the two risks would be ${n1(av)}%. The difference is the effect of diversification.`, null],
      ]);
    }
    upd();
  }

  function vizMat(root) {
    const f = frame(root, 'Nine cells make up the variance of three assets', 'Each cell is weight × weight × covariance. The coloured share shows how much of the total comes from that cell.');
    const a = slider(f.ctr, { label: 'Domestic shares', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, () => { if (a.value + b.value > 1) b.value = 1 - a.value; upd(); });
    const b = slider(f.ctr, { label: 'Bonds', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, () => { if (a.value + b.value > 1) a.value = 1 - b.value; upd(); });
    const r = slider(f.ctr, { label: 'Correlation of the two share markets', min: 0, max: 1, step: 0.05, value: 0.7, format: n2 }, () => upd());
    const N = ['Domestic shares', 'Bonds', 'Foreign shares'], sd = [16, 6, 22], mu = [7, 3, 9];
    function upd() {
      const w = [a.value, b.value, Math.max(0, 1 - a.value - b.value)], R = [[1, 0.2, r.value], [0.2, 1, 0.1], [r.value, 0.1, 1]], C = R.map((x, i) => x.map((q, j) => q * sd[i] * sd[j])), M = C.map((x, i) => x.map((c, j) => c * w[i] * w[j])), V = M.flat().reduce((s, x) => s + x, 0);
      const cell = (x, d) => `<td style="text-align:center;background:color-mix(in srgb, ${d ? C1 : C2} ${Math.round(Math.min(60, x / V * 100))}%, transparent)">${n1(x)}<br><span class="small">${p0(x / V)}</span></td>`;
      f.plot.innerHTML = `<div style="overflow-x:auto"><table class="t"><tr><th></th>${N.map((x, i) => `<th>${x} (${p0(w[i])})</th>`).join('')}</tr>${M.map((x, i) => `<tr><th>${N[i]}</th>${x.map((c, j) => cell(c, i === j)).join('')}</tr>`).join('')}</table></div>`;
      f.out.innerHTML = `<span>Variance: <b>${n1(V)}</b></span><span>Standard deviation: <b>${n2(Math.sqrt(V))}%</b></span><span>Expected return: <b>${n2(w.reduce((s, x, i) => s + x * mu[i], 0))}%</b></span>`;
      const own = M[0][0] + M[1][1] + M[2][2];
      explain(f.calc, [
        ['The diagonal contains the own variances:', T`${w.map((x, i) => T`${F(x)}^2\cdot ${sd[i]}^2`).join(' + ')} = ${F(own, 1)}`],
        ['Every pair appears twice, once on each side of the diagonal:', T`2\cdot(${F(M[0][1], 1)} + ${F(M[0][2], 1)} + ${F(M[1][2], 1)}) = ${F(V - own, 1)}`],
        ['Together, and the square root:', T`\sigma_P = \sqrt{${F(own, 1)} + ${F(V - own, 1)}} = ${F(Math.sqrt(V))}\%`],
        ['Compare the row of the bonds with its weight. A small share of the money can carry a much smaller share of the risk, or a much larger one.', null],
      ]);
    }
    upd();
  }

  function vizN(root) {
    const f = frame(root, 'How far can diversification take us?', 'Equal amounts in n assets. Each has the same standard deviation, and each pair the same correlation.');
    const s = slider(f.ctr, { label: 'Standard deviation of one asset', min: 0.1, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of each pair', min: 0, max: 0.9, step: 0.05, value: 0.25, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Number of assets', min: 1, max: 60, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const S = s.value, q = r.value, g = k => S * Math.sqrt(1 / k + (1 - 1 / k) * q), k = n.value, lim = S * Math.sqrt(q);
      draw(f.plot, { height: 320, x: { domain: [1, 60], label: 'Number of assets', format: n0, ticks: 8 }, y: { domain: [0, S * 1.05], label: 'Standard deviation of the portfolio', format: ap },
        legend: [{ label: 'Portfolio risk', color: C1 }, { label: 'Risk that cannot be diversified away', color: C2 }],
        series: [{ type: 'line', data: [[1, lim], [60, lim]], color: C2, dash: '6 5', width: 2.5, name: 'Lower limit' }, { type: 'line', data: linspace(1, 60, 59).map(x => [x, g(x)]), color: C1, width: 3, name: 'Portfolio risk' }, { type: 'points', data: [[k, g(k)]], color: C4, r: 7, name: 'Chosen number' }] });
      f.out.innerHTML = `<span>Portfolio risk: <b>${p1(g(k))}</b></span><span>Lower limit: <b>${p1(lim)}</b></span><span>Variances in the matrix: <b>${k}</b>, different covariances: <b>${k * (k - 1) / 2}</b></span>`;
      explain(f.calc, [
        ['With equal weights the variance is a mix of the average variance and the average covariance:', T`\sigma_P^2 = \frac{1}{${k}}\cdot ${F(S)}^2 + \Big(1 - \frac{1}{${k}}\Big)\cdot ${F(q)}\cdot ${F(S)}^2 = ${F(g(k) ** 2, 4)}`],
        ['Square root:', T`\sigma_P = ${P(g(k), 1)}`],
        ['As the number of assets grows, the first term disappears, but the covariance remains:', T`\sqrt{${F(q)}}\cdot ${P(S, 0)} = ${P(lim, 1)}`],
        [q === 0 ? 'Without correlation the risk could be reduced as close to zero as we like. This is how insurance works.' : 'Most of the benefit comes from the first 15 to 20 assets. After that only a lower correlation would help.', null],
      ]);
    }
    upd();
  }

  function vizJoint(root) {
    const f = frame(root, 'Covariance from three states of the economy', 'Set the probabilities, and the return of bonds in the recession.');
    const pb = slider(f.ctr, { label: 'P(boom)', min: 0, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    const pr = slider(f.ctr, { label: 'P(recession)', min: 0, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    const br = slider(f.ctr, { label: 'Bond return in a recession', min: -10, max: 15, step: 0.5, value: 9, format: v => n1(v) + '%' }, upd);
    function upd() {
      const p = [pb.value, 1 - pb.value - pr.value, pr.value], A = [18, 8, -6], B = [-2, 4, br.value], E = X => p.reduce((s, q, i) => s + q * X[i], 0), a = E(A), b = E(B), t = p.map((q, i) => q * (A[i] - a) * (B[i] - b)), c = t.reduce((x, y) => x + y, 0), va = E(A.map(x => (x - a) ** 2)), vb = E(B.map(x => (x - b) ** 2)), rho = va * vb > 1e-9 ? c / Math.sqrt(va * vb) : null;
      f.plot.innerHTML = table(['State', 'Probability', 'Shares', 'Bonds', 'Deviation, shares', 'Deviation, bonds', 'Weighted product'], ['Boom', 'Normal', 'Recession'].map((s, i) => [s, p0(p[i]), n0(A[i]) + '%', n1(B[i]) + '%', n2(A[i] - a), n2(B[i] - b), n2(t[i])]).concat([['Sum', '100%', `mean ${n2(a)}%`, `mean ${n2(b)}%`, '', '', n2(c)]]), [3]);
      f.out.innerHTML = `<span>Covariance: <b>${n2(c)}</b></span><span>Correlation: <b>${rho === null ? 'not defined' : n2(rho)}</b></span>`;
      explain(f.calc, [
        ['First the two expected returns:', T`E(R_A) = ${F(a)}\%, \qquad E(R_B) = ${F(b)}\%`],
        ['In every state multiply probability and the two deviations, then add:', T`Cov = ${t.map(x => FP(x)).join(' + ')} = ${F(c)}`],
        rho === null ? ['If only one state is possible, nothing varies and the correlation is not defined.', null] : ['Divide by the two standard deviations:', T`\rho = \frac{${F(c)}}{${F(Math.sqrt(va))}\cdot ${F(Math.sqrt(vb))}} = ${F(rho)}`],
        [c < 0 ? 'Bonds gain when shares lose. This negative covariance is why the two are held together.' : 'In this setting bonds fall together with shares, as in 2022, when rising inflation hurt both. The protection is gone.', null],
      ]);
    }
    upd();
  }

  function vizSf(root) {
    const f = frame(root, 'Which portfolio is the least likely to miss the target?', 'Three portfolios with normally distributed returns: A (6%, 8%), B (9%, 13%), C (12%, 24%), as expected return and standard deviation.');
    const L = slider(f.ctr, { label: 'Lowest acceptable return', min: -10, max: 5, step: 0.5, value: 2, format: v => n1(v) + '%' }, upd);
    const S = [['A', 6, 8, C1], ['B', 9, 13, C3], ['C', 12, 24, C4]];
    function upd() {
      const l = L.value, xs = linspace(-60, 80, 280), sf = S.map(([, m, s]) => (m - l) / s), best = sf.indexOf(Math.max(...sf));
      draw(f.plot, { height: 330, autoFit: false, x: { domain: [-45, 65], label: 'Return (%)', format: an, ticks: 8 }, y: { domain: [0, 0.054], label: 'Density', format: () => '' },
        legend: S.map(([n, , , c]) => ({ label: 'Portfolio ' + n, color: c })).concat([{ label: 'Target', color: C2 }]),
        series: [...S.map(([n, m, s, c]) => ({ type: 'area', data: xs.filter(x => x <= l).concat([l]).map(x => [x, normPdf((x - m) / s) / s]), color: c, opacity: 0.18 })), ...S.map(([n, m, s, c], i) => ({ type: 'line', data: xs.map(x => [x, normPdf((x - m) / s) / s]), color: c, width: i === best ? 4 : 2, name: 'Portfolio ' + n })), { type: 'vline', value: l, color: C2, width: 2 }] });
      f.plot.insertAdjacentHTML('beforeend', table(['Portfolio', 'Safety-first ratio', 'Shortfall risk'], S.map(([n], i) => [n, n3(sf[i]), p1(normCdf(-sf[i]))]), [best]));
      f.out.innerHTML = `<span>Best by Roy’s criterion: <b>portfolio ${S[best][0]}</b></span>`;
      explain(f.calc, [
        ['How many standard deviations lie between the expected return and the target?', T`SF_{${S[best][0]}} = \frac{${S[best][1]} - ${FP(l, 1)}}{${S[best][2]}} = ${F(sf[best], 3)}`],
        ['The chance of ending below the target is the area to the left of it:', T`P(R \lt ${F(l, 1)}\%) = N(-${F(sf[best], 3)}) = ${P(normCdf(-sf[best]), 1)}`],
        [`The answer depends on the target. With a very low target the calm portfolio A wins, with a target near ${'5%'} the return begins to matter more than the risk.`, null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1/portfolio',
    kicker: 'CFA Level I · Quantitative Methods · Reading 5',
    title: 'Portfolio Mathematics',
    lead: 'The return of a portfolio is the average of its parts. The risk is not, and this difference is the most useful fact in investing. Here we learn to calculate it: with weights, variances and covariances, from data or from scenarios. At the end we choose between portfolios by asking which is least likely to miss a target.',
    tex: T`\sigma_P^2 = \htmlClass{c-beta}{w_A^2\sigma_A^2 + w_B^2\sigma_B^2} + \htmlClass{c-prem}{2w_Aw_B\,\rho_{AB}\,\sigma_A\sigma_B}`,
    legend: [['c-beta', 'own risk'], ['c-prem', 'risk shared by the two']],
    story: [
      ['pm-two', '<path d="M12 54 C20 20 60 18 108 8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 54 L108 8" stroke="var(--hero-accent)" stroke-width="2.5" stroke-dasharray="6 4"/>', 'Two assets', 'Less risk than the average'],
      ['pm-many', '<rect x="34" y="6" width="16" height="16" fill="var(--hero-accent)"/><rect x="52" y="24" width="16" height="16" fill="var(--hero-accent)"/><rect x="70" y="42" width="16" height="16" fill="var(--hero-accent)"/><rect x="52" y="6" width="16" height="16" fill="currentColor" opacity=".6"/><rect x="70" y="6" width="16" height="16" fill="currentColor" opacity=".6"/><rect x="70" y="24" width="16" height="16" fill="currentColor" opacity=".6"/><rect x="34" y="24" width="16" height="16" fill="currentColor" opacity=".6"/><rect x="34" y="42" width="16" height="16" fill="currentColor" opacity=".6"/><rect x="52" y="42" width="16" height="16" fill="currentColor" opacity=".6"/>', 'Many assets', 'The covariance matrix'],
      ['pm-joint', '<circle cx="30" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="18" fill="none" stroke="var(--hero-accent)" stroke-width="3"/><circle cx="90" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="3"/>', 'Scenarios', 'Boom, normal, recession'],
      ['pm-sf', '<path d="M6 56 C36 56 44 10 62 10 C80 10 88 56 114 56" fill="none" stroke="currentColor" stroke-width="3"/><path d="M6 56 C24 56 32 46 38 34 V56 Z" fill="var(--hero-accent)"/>', 'Safety first', 'Do not miss the target'],
    ],
    secs: [
      ['pm-theory', 'Theory', 'Theory: why is risk not simply added up?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Portfolio</b><p>Everything an investor holds together. We judge an asset not alone but by what it does to the whole.</p></div>
<div><b>Weight</b><i>w</i><p>The market value of one asset divided by the market value of the portfolio. The weights add up to 1. A borrowed (short) position has a negative weight.</p></div>
<div><b>Covariance</b><p>The expected product of two deviations. Positive if the two usually move in the same direction.</p></div>
<div><b>Correlation</b><p>Covariance without units, between −1 and +1.</p></div>
<div><b>Diversification</b><p>Reducing risk by holding assets that do not all fall at the same time.</p></div>
<div><b>Covariance matrix</b><p>A table with the variances on the diagonal and the covariances of each pair elsewhere. It contains everything we need to know about risk.</p></div>
<div><b>Joint probability function</b><p>A table that gives the probability of each <i>pair</i> of returns occurring together.</p></div>
<div><b>Shortfall risk</b><p>The probability that the result will be below a chosen minimum.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>“Do not put all your eggs in one basket” is ancient advice. <b>Harry Markowitz</b> turned it into mathematics in 1952, showing that what matters is not the number of baskets but whether they fall together. In the same year <b>A. D. Roy</b> published a paper with a different starting point: investors first want to avoid disaster. Markowitz received the Nobel Prize in 1990, and later wrote that Roy had an equal claim to be called the father of portfolio theory. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: deviations can cancel, averages cannot</h3>
<p>If shares are 10 points above their mean in a year and bonds 3 points below theirs, part of the deviation disappears inside the portfolio. The <b>expected</b> values have nothing to cancel, so returns are simply averaged. The <b>deviations</b> do cancel, and how often is measured by the covariance.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Weights are fixed during the period.</b> In reality the asset that rises gains weight. Without rebalancing the portfolio slowly turns into a different one.</p>
<p><b>2. The correlation is stable.</b> This is the weakest point. In a crisis investors sell everything at once, and correlations between risky assets rise just when low ones are needed.</p>
<p><b>3. The variance describes risk well.</b> For normally distributed returns the mean and the variance are enough. For options or credit the skewness matters too.</p>
<p><b>4. Roy’s ratio assumes a normal distribution</b> when we translate it into a probability. With fat tails the real shortfall risk is larger than the table says.</p>
</div>`],
      ['pm-two', 'Two assets', 'Two assets: the smallest portfolio', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Expected return</span>$$E(R_P) = w_A E(R_A) + w_B E(R_B)$$</div>
<div class="fcard"><span class="flabel">Variance with covariance</span>$$\sigma_P^2 = w_A^2\sigma_A^2 + w_B^2\sigma_B^2 + 2w_Aw_B\,Cov_{AB}$$</div>
</div>
<p>Because $Cov_{AB} = \rho_{AB}\sigma_A\sigma_B$, the last term can also be written with the correlation. The two forms are equal, use whichever number is given.</p>
<p><b>Example.</b> 60% shares (expected return 7%, standard deviation 16%), 40% bonds (3%, 6%), correlation 0.2:</p>
<ol class="steps">
<li><b>Return</b>$$0.6\cdot 7 + 0.4\cdot 3 = 5.4\%$$</li>
<li><b>Variance</b>$$0.6^2\cdot 16^2 + 0.4^2\cdot 6^2 + 2\cdot 0.6\cdot 0.4\cdot 0.2\cdot 16\cdot 6$$$$= 92.16 + 5.76 + 9.22 = 107.14$$</li>
<li><b>Standard deviation</b>$$\sqrt{107.14} = 10.35\%$$<p>The average of the two risks is $0.6\cdot 16 + 0.4\cdot 6 = 12\%$. So 1.65 percentage points of risk disappeared, and we gave up no return for it.</p></li>
</ol>
<viz two>
<details class="derive"><summary>Derivation: where does the factor 2 come from?</summary>
<p>The deviation of the portfolio is the weighted sum of the two deviations, $d_P = w_A d_A + w_B d_B$. The variance is the expected value of its square:</p>
$$E(d_P^2) = w_A^2E(d_A^2) + w_B^2E(d_B^2) + 2w_Aw_B\,E(d_Ad_B)$$
<p>It is the school formula $(a+b)^2 = a^2 + b^2 + 2ab$. The three expected values are the two variances and the covariance.</p>
<p><b>Special case $\rho = 1$:</b> the right side becomes $(w_A\sigma_A + w_B\sigma_B)^2$, so the standard deviation is the weighted average. For every other correlation it is <b>smaller</b> (with positive weights).</p></details>
<table class="t"><tr><th>Correlation</th><th>Risk of the 60/40 mix</th><th>What happens</th></tr>
<tr><td>+1</td><td>12.0%</td><td>no diversification benefit</td></tr><tr><td>+0.5</td><td>11.0%</td><td>some benefit</td></tr><tr><td>0</td><td>9.9%</td><td>large benefit, although nothing moves in opposite directions</td></tr><tr><td>−0.5</td><td>8.7%</td><td>still larger</td></tr><tr><td>−1</td><td>7.2%</td><td>the greatest possible for this mix</td></tr></table>
<div class="box warn"><p><b>A negative correlation is not required.</b> Any correlation below +1 reduces risk compared with the weighted average.</p></div>`],
      ['pm-many', 'Many assets', 'Many assets: the covariance matrix', T`
<p>With three assets there are three variances and three different covariances. We arrange them in a table. Our example (in percent squared):</p>
<table class="t"><tr><th></th><th>Domestic shares</th><th>Bonds</th><th>Foreign shares</th></tr>
<tr><th>Domestic shares</th><td><b>256</b></td><td>19.2</td><td>246.4</td></tr><tr><th>Bonds</th><td>19.2</td><td><b>36</b></td><td>13.2</td></tr><tr><th>Foreign shares</th><td>246.4</td><td>13.2</td><td><b>484</b></td></tr></table>
<p>The diagonal holds the variances (the covariance of an asset with itself is its variance). The table is symmetric, because it does not matter which asset is named first. The variance of the portfolio is the sum of every cell multiplied by the weights of its row and its column:</p>
<div class="fcard wide"><span class="flabel">General formula</span>$$\sigma_P^2 = \sum_{i=1}^{n}\sum_{j=1}^{n} w_i w_j\,Cov(R_i, R_j)$$</div>
<p>With weights of 50%, 30% and 20%:</p>
$$\sigma_P^2 = 0.5^2\cdot 256 + 0.3^2\cdot 36 + 0.2^2\cdot 484 + 2(0.5\cdot 0.3\cdot 19.2 + 0.5\cdot 0.2\cdot 246.4 + 0.3\cdot 0.2\cdot 13.2) = 143.2$$
<p>The standard deviation is 11.97%, compared with a weighted average of 14.2%.</p>
<viz mat>
<h3>Counting: why covariances take over</h3>
<p>For $n$ assets there are $n$ variances but $\frac{n(n-1)}{2}$ different covariances. With 3 assets 3 and 3, with 100 assets 100 and 4950. In a large portfolio an asset’s own variance hardly matters. What matters is how it moves with the others.</p>
<viz n>
<div class="box key"><p><b>The most important conclusion of the chapter:</b> the risk of a well-diversified portfolio is decided by the average <b>covariance</b>. That is the part which no number of assets can remove, and it leads directly to the capital asset pricing model.</p></div>`],
      ['pm-joint', 'Joint probabilities', 'Covariance from scenarios', T`
<p>When we look forward we have no sample, only states of the world with probabilities. The covariance is then a probability-weighted sum:</p>
$$Cov(R_A, R_B) = \sum_{s} P(s)\,[R_{A,s} - E(R_A)]\,[R_{B,s} - E(R_B)]$$
<table class="t"><tr><th>State</th><th>Probability</th><th>Shares</th><th>Bonds</th></tr><tr><td>Boom</td><td>25%</td><td>18%</td><td>−2%</td></tr><tr><td>Normal</td><td>50%</td><td>8%</td><td>4%</td></tr><tr><td>Recession</td><td>25%</td><td>−6%</td><td>9%</td></tr></table>
<ol class="steps">
<li><b>Expected returns</b>$$E(R_A) = 0.25\cdot 18 + 0.5\cdot 8 + 0.25\cdot(-6) = 7\%$$$$E(R_B) = 0.25\cdot(-2) + 0.5\cdot 4 + 0.25\cdot 9 = 3.75\%$$</li>
<li><b>Weighted products of the deviations</b>$$0.25\cdot 11\cdot(-5.75) = -15.81$$$$0.50\cdot 1\cdot 0.25 = 0.13$$$$0.25\cdot(-13)\cdot 5.25 = -17.06$$</li>
<li><b>Covariance</b>$$-15.81 + 0.13 - 17.06 = -32.75$$</li>
<li><b>Correlation</b><p>The variances, found in the same way, are 73.0 and 15.19.</p>$$\rho = \frac{-32.75}{8.54\cdot 3.90} = -0.98$$</li>
</ol>
<viz joint>
<div class="box"><p><b>In the exam</b> the joint table often has two dimensions, with the returns of one asset in the rows and of the other in the columns. The probability in a cell belongs to the pair. If only the diagonal cells are filled, there are as many states as rows, and the table is the same as ours. If the two returns are <b>independent</b>, every cell is the product of its row and column totals, and the covariance is zero.</p></div>`],
      ['pm-sf', 'Safety first', 'Roy’s safety-first criterion', T`
<p>A foundation with 500 million euros has to pay 10 million next year without touching its capital. For this investor risk does not mean variation around the mean. It means not reaching 510 million. The target return, the <b>threshold</b>, is</p>
$$R_L = \frac{510 - 500}{500} = 2\%$$
<p><b>Shortfall risk</b> is the probability that the return falls below the threshold. If returns are normally distributed, it depends on one number only: how many standard deviations the threshold is below the expected return.</p>
<div class="fcard wide"><span class="flabel">Safety-first ratio</span>$$SF = \frac{E(R_P) - R_L}{\sigma_P}$$<p class="small">Choose the portfolio with the <b>largest</b> ratio. Its shortfall risk is $N(-SF)$.</p></div>
<table class="t"><tr><th></th><th>A</th><th>B</th><th>C</th></tr><tr><td>Expected return</td><td>6%</td><td>9%</td><td>12%</td></tr><tr><td>Standard deviation</td><td>8%</td><td>13%</td><td>24%</td></tr><tr><td>Safety-first ratio</td><td>4/8 = 0.500</td><td><b>7/13 = 0.538</b></td><td>10/24 = 0.417</td></tr><tr><td>Shortfall risk</td><td>30.9%</td><td><b>29.5%</b></td><td>33.8%</td></tr></table>
<p>B wins. A is the calmest but earns little more than the target. C earns the most but swings too widely.</p>
<viz sf>
<div class="box key"><p><b>A relative of the Sharpe ratio.</b> If the threshold is the risk-free rate, the two ratios are the same. Then Roy’s rule says: the portfolio with the highest Sharpe ratio is the least likely to do worse than the risk-free asset.</p></div>
<h3>How is it used in practice?</h3>
<ol class="steps">
<li><b>Define the disaster</b><span class="who">client</span><p>What result must not happen? A pension that cannot be paid, a loan condition that is broken.</p></li>
<li><b>Turn it into a return</b><span class="who">adviser</span><p>Required final value divided by the present value, less one. Subtract planned withdrawals first.</p></li>
<li><b>Estimate means, volatilities and correlations</b><span class="who">analyst</span><p>Past data are the start, not the answer. Expected returns are the most uncertain input.</p></li>
<li><b>Compare the ratios and stress the result</b><span class="who">risk management</span><p>What if all correlations rise to 0.9? If the ranking changes, the choice is fragile.</p></li>
</ol>`],
    ],
    viz: { two: vizTwo, mat: vizMat, n: vizN, joint: vizJoint, sf: vizSf },
    qa: [
      ['Why is the expected return of a portfolio a weighted average, while its standard deviation usually is not?', T`Expected values add up whatever the relationship between the assets: $E(R_P) = \sum w_iE(R_i)$. The standard deviation measures deviations, and these can partly cancel. If one asset is above its mean when the other is below, the portfolio deviates less than either suggests. How often this happens is measured by the correlation. Only when it is +1 do the deviations never cancel, and only then is the portfolio’s standard deviation the weighted average. Example: 60% shares (16%) and 40% bonds (6%) have an average of 12%, but at a correlation of 0.2 the portfolio has 10.35%.`, ['expectation is additive', 'deviations cancel', 'only equal at +1', 'numbers']],
      ['Does diversification require negative correlation?', T`No. Any correlation below +1 makes the risk of the portfolio lower than the weighted average of the risks. With zero correlation the benefit is already large: $n$ equally risky, uncorrelated assets have a portfolio risk of $\sigma/\sqrt n$. A negative correlation is even better, but among assets with a positive expected return it is rare. The real limit is different: correlations between risky assets tend to rise in crises, so the benefit is smallest when it is needed most.`, ['any value below +1', 'zero correlation', 'rare negative values', 'instability in crises']],
      ['What does the covariance matrix contain, and how many different numbers does it have for 50 assets?', T`The variances of the assets are on the diagonal, the covariances of each pair elsewhere. It is symmetric, because $Cov(R_i, R_j) = Cov(R_j, R_i)$. For 50 assets there are 50 variances and $50\cdot 49/2 = 1225$ different covariances, 1275 numbers in total. This shows a practical problem: with a few years of monthly data it is impossible to estimate so many numbers reliably. This is why analysts use factor models, which explain the covariances with a few common factors.`, ['diagonal and pairs', 'symmetry', 'n(n − 1)/2', 'estimation problem']],
      ['Why does an asset’s own variance lose its importance in a large portfolio?', T`Because its weight enters squared. With equal weights the variance of the portfolio is $\frac1n$ times the average variance plus $\big(1 - \frac1n\big)$ times the average covariance. As $n$ grows, the first part goes to zero and the second to the average covariance. An investor with many holdings should therefore ask how a new asset moves with the others, not how much it moves alone. A volatile asset with a low correlation can lower the risk of the whole. This is the idea behind systematic risk and beta.`, ['squared weights', 'limit is the average covariance', 'contribution instead of own risk', 'link to beta']],
      ['What does Roy’s safety-first criterion say, and how does it differ from minimizing the standard deviation?', T`It says: choose the portfolio with the lowest probability of falling below a threshold. With normal returns this is the one with the largest $\frac{E(R_P) - R_L}{\sigma_P}$. Minimizing the standard deviation alone ignores the expected return. A money market fund has almost no variation, but if it yields 1% and the target is 2%, it will almost certainly miss it. The criterion balances the two: a higher expected return moves the whole distribution away from the threshold. Its weaknesses: it does not ask <i>how far</i> below the threshold we may fall, and the normal assumption understates extreme losses.`, ['probability of missing the target', 'ratio', 'expected return matters', 'ignores the size of the shortfall']],
      ['When do the safety-first ratio and the Sharpe ratio give the same ranking?', T`When the threshold return equals the risk-free rate, because then the two formulas are identical. In general they differ. The Sharpe ratio is the same for every investor. The safety-first ratio contains the investor’s own minimum, so two investors can prefer different portfolios. Raising the threshold favours riskier portfolios with higher expected returns, because calm portfolios can no longer reach it.`, ['threshold equal to the risk-free rate', 'personal target', 'effect of a higher threshold']],
    ],
    probs: [
      ['Two assets', 'A portfolio has 70% shares (expected return 11%, standard deviation 20%) and 30% bonds (4%, 7%), with a correlation of 0.1. Find its expected return and standard deviation.', [
        ['Return', T`$$0.7\cdot 11 + 0.3\cdot 4 = 8.9\%$$`],
        ['Three terms of the variance', T`$$(0.7\cdot 20)^2 = 196$$$$(0.3\cdot 7)^2 = 4.41$$$$2\cdot 0.7\cdot 0.3\cdot 0.1\cdot 20\cdot 7 = 5.88$$`],
        ['Standard deviation', T`$$\sqrt{206.29} = 14.36\%$$`],
        ['Interpretation', 'Bonds are 30% of the money but carry less than 4% of the variance (their own term and half of the joint one). Economically this is still a share portfolio.']]],
      ['Least risky mix', T`Use the assets of P1. Which weight of shares gives the lowest risk? (The weight that minimizes the variance is $w_A = \frac{\sigma_B^2 - Cov_{AB}}{\sigma_A^2 + \sigma_B^2 - 2Cov_{AB}}$.)`, [
        ['Covariance', T`$$0.1\cdot 20\cdot 7 = 14$$`],
        ['Weight', T`$$w_A = \frac{49 - 14}{400 + 49 - 28} = 8.3\%$$`],
        ['Risk', T`$$\sigma_P = 6.79\%$$`],
        ['Interpretation', 'Adding 8% of the much riskier shares makes the bond portfolio <b>safer</b> (6.79% instead of 7%) and raises its expected return. This is the free part of diversification. (The formula itself is not required at this point, but the conclusion is.)']]],
      ['Joint probability table', 'In a good, average and bad year (probabilities 0.2, 0.5, 0.3) share X returns 25, 10 and −10%, and share Y returns 12, 6 and −2%. Find the covariance and the correlation.', [
        ['Expected returns', T`$$E(R_X) = 5 + 5 - 3 = 7\%$$$$E(R_Y) = 2.4 + 3 - 0.6 = 4.8\%$$`],
        ['Weighted products', T`$$0.2\cdot 18\cdot 7.2 = 25.92$$$$0.5\cdot 3\cdot 1.2 = 1.80$$$$0.3\cdot(-17)\cdot(-6.8) = 34.68$$`],
        ['Covariance', T`$$25.92 + 1.80 + 34.68 = 62.4$$`],
        ['Correlation', T`$$\sigma_X = \sqrt{156} = 12.49, \quad \sigma_Y = \sqrt{24.96} = 5.00$$$$\rho = \frac{62.4}{12.49\cdot 5.00} = 1.00$$`],
        ['Interpretation', 'Y always moves 0.4 times as much as X, exactly in line. Holding both gives no diversification benefit at all.']]],
      ['Safety first', 'An investor with 500,000 euros needs at least 520,000 in one year. Three portfolios: A (8%, 10%), B (10%, 18%), C (6%, 4%). Which one should be chosen, and what is the probability of missing the target?', [
        ['Threshold', T`$$R_L = \frac{520 - 500}{500} = 4\%$$`],
        ['Ratios', T`$$SF_A = \frac{8 - 4}{10} = 0.40$$$$SF_B = \frac{10 - 4}{18} = 0.33$$$$SF_C = \frac{6 - 4}{4} = 0.50$$`],
        ['Shortfall risk of C', T`$$N(-0.50) = 30.85\%$$`],
        ['Interpretation', 'C is the best choice, yet it misses the target in almost one year out of three. If this is too often, no portfolio on the list is suitable, and the target or the amount invested has to change.']]],
      ['Working backwards', 'Assets A and B have standard deviations of 12% and 18%. A portfolio with half in each has a standard deviation of 12%. What is the correlation?', [
        ['Write the variance', T`$$144 = 0.25\cdot 144 + 0.25\cdot 324 + 2\cdot 0.25\cdot\rho\cdot 12\cdot 18$$`],
        ['Rearrange', T`$$144 = 36 + 81 + 108\rho \;\Rightarrow\; \rho = \frac{27}{108} = 0.25$$`],
        ['Interpretation', 'Half of the money is in the riskier asset, and yet the portfolio is only as risky as the safer one.']]],
    ],
    mcq: [
      ['A portfolio is 40% in A (expected return 5%) and 60% in B (10%). Its expected return:', ['is 8% whatever the correlation', 'is 8% only if the correlation is +1', 'is less than 8% if the correlation is below +1'], 0, 'The correlation affects only the risk.'],
      ['Two assets both have a standard deviation of 20%. A portfolio with half in each has a standard deviation of 20%. Their correlation is:', ['0', '0.5', '1'], 2, 'There is no reduction in risk, which happens only at a correlation of +1.'],
      ['Two uncorrelated assets have standard deviations of 10% each. The risk of an equally weighted portfolio is closest to:', ['5.0%', '7.1%', '10.0%'], 1, T`$\sqrt{0.25\cdot 100 + 0.25\cdot 100} = \sqrt{50} = 7.07\%$.`],
      ['How many different covariances are needed for a portfolio of 20 assets?', ['190', '210', '400'], 0, T`$20\cdot 19/2 = 190$. The 210 also includes the 20 variances.`],
      ['The covariance of an asset with itself is:', ['0', '1', 'its variance'], 2, 'The product of the deviation with itself is the squared deviation. The value 1 is the correlation.'],
      ['The covariance of two assets is 0.0084 and their standard deviations are 14% and 24%. The correlation is:', ['0.06', '0.25', '0.50'], 1, T`$0.0084/(0.14\cdot 0.24) = 0.25$.`],
      ['As the number of equally weighted assets grows, the variance of the portfolio approaches:', ['zero', 'the average variance', 'the average covariance'], 2, 'The share of the variances falls as 1/n.'],
      ['In a joint probability table with independent returns, the covariance is:', ['positive', 'zero', 'negative'], 1, 'Independent variables have no covariance.'],
      ['Shortfall risk is:', ['the probability of falling below a minimum acceptable return', 'the largest possible loss', 'the expected size of the loss below the target'], 0, 'It is a probability and says nothing about how large the shortfall is.'],
      ['The threshold is 3%. Portfolio X: 9% expected return, 12% standard deviation. Portfolio Y: 7% and 7%. By Roy’s criterion the better one is:', ['X, ratio 0.50', 'Y, ratio 0.57', 'X, ratio 0.75'], 1, T`X: $(9 - 3)/12 = 0.50$. Y: $(7 - 3)/7 = 0.57$. The 0.75 forgets the threshold.`],
      ['A portfolio worth 200 million must be worth at least 206 million after paying out 4 million during the year. The threshold return is:', ['2%', '3%', '5%'], 2, T`$(206 + 4 - 200)/200 = 5\%$. The withdrawal has to be earned too.`],
      ['Lowering the correlation between two assets with positive weights:', ['raises the expected return', 'lowers the standard deviation of the portfolio', 'lowers the standard deviation of each asset'], 1, 'Only the joint term of the variance changes.'],
    ],
    sum: {
      formulas: [
        ['expected return of a portfolio', T`$\sum w_iE(R_i)$`, 'market value weights that add up to 1'],
        ['risk of two assets', T`$w_A^2\sigma_A^2 + w_B^2\sigma_B^2 + 2w_Aw_BCov_{AB}$`, 'a covariance or a correlation? Then take the square root'],
        ['three or more assets', T`$\sum\sum w_iw_jCov_{ij}$`, 'every pair counts twice'],
        ['states with probabilities', T`$\sum P(s)\,d_A d_B$`, 'expected values first, then deviations'],
        ['correlation from covariance', T`$Cov_{AB}/(\sigma_A\sigma_B)$`, 'if variances are given, take roots'],
        ['“least likely to fall below”', T`$(E(R_P) - R_L)/\sigma_P$`, 'the largest ratio is the best'],
      ],
      mistakes: [['“Risk is the weighted average of the risks.”', 'Only if the correlation is +1.'], ['“Forgetting the 2 in the joint term.”', 'Each pair appears twice in the matrix.'], ['“Mixing percent and decimals.”', '16 and 0.16 both work, but not together in one formula.'], ['“The safest portfolio has the lowest shortfall risk.”', 'Not if its expected return is near or below the threshold.']],
      terms: [['portfolio weight', 'share of one asset in the total market value'], ['covariance matrix', 'variances on the diagonal, covariances elsewhere'], ['diversification', 'risk reduction through imperfect correlation'], ['joint probability function', 'probabilities of pairs of returns'], ['threshold level', 'the lowest acceptable return'], ['shortfall risk', 'the probability of falling below the threshold'], ['safety-first ratio', 'distance of the expected return from the threshold in standard deviations']],
      goals: [['Calculate and interpret the expected value, variance, standard deviation, covariances and correlations of portfolio returns', '<a href="#pm-two">Part 1</a>, <a href="#pm-many">Part 2</a>, T1 to T4, P1, P2, P5'], ['Calculate covariance and correlation from a joint probability function', '<a href="#pm-joint">Part 3</a>, P3'], ['Define shortfall risk, calculate the safety-first ratio and choose by Roy’s criterion', '<a href="#pm-sf">Part 4</a>, T5, T6, P4']],
      note: '<b>Which year is your exam?</b> This chapter follows the 2026 reading. In 2027 portfolio risk and return appears in the module <i>Portfolio Return and Risk</i>, which has its own chapter. The safety-first ratio is no longer a separate objective there.',
    },
    defs: { ERP: ['Expected portfolio return', 'The weighted average of the expected returns of the assets.'], ERA: ['Expected return of one asset', 'The asset is shown in the subscript.'], sP: ['Portfolio standard deviation (σ_P)', 'The risk of the whole portfolio.'], sP2: ['Portfolio variance', 'The square of the portfolio’s standard deviation.'], sA: ['Standard deviation of one asset', 'The asset is shown in the subscript.'], sA2: ['Variance of one asset', 'The square of its standard deviation.'], w: ['Weight', 'The share of this asset in the portfolio.'], rho: ['Correlation (ρ)', 'Between −1 and +1: how closely the two returns move in line.'], cov: ['Covariance', 'Expected product of the two deviations. Equals ρ times the two standard deviations.'], RL: ['Threshold return (R_L)', 'The lowest return the investor can accept.'], SF: ['Safety-first ratio', 'Distance between expected return and threshold, in standard deviations.'], Ps: ['Probability of the state', 'How likely this state of the economy is.'] },
    symbols: [['E(R_P)', 'ERP'], [/(?<![A-Za-z\\])E\(R_[ABXYij]\)/, 'ERA'], [T`\sigma_P^2`, 'sP2'], [T`\sigma_P`, 'sP'], [/\\sigma_[ABXY]\^2/, 'sA2'], [/\\sigma_[ABXY]/, 'sA'], [/(?<![A-Za-z\\])w_[ABij]/, 'w'], [T`\rho_{AB}`, 'rho'], [T`\rho`, 'rho'], ['Cov_{AB}', 'cov'], ['Cov_{ij}', 'cov'], ['Cov(R_A, R_B)', 'cov'], ['Cov(R_i, R_j)', 'cov'], ['R_L', 'RL'], [/(?<![A-Za-z\\])SF(?:_[ABC])?/, 'SF'], ['P(s)', 'Ps']],
    terms: [['covariance matrix', 'A table of all variances (on the diagonal) and covariances of a group of assets.'], ['covariance', 'The expected product of the deviations of two returns.'], ['diversification', 'Reducing risk by holding assets that do not all move together.'], ['shortfall risk', 'The probability that the result is below the lowest acceptable level.'], ['Sharpe ratio', 'Expected return above the risk-free rate, divided by the standard deviation.'], ['rebalancing', 'Trading back to the planned weights after prices have moved.'], ['standard deviation', 'A typical distance of the return from its mean. The square root of the variance.'], ['threshold', 'The lowest return the investor can accept.'], ['capital asset pricing model', 'Capital asset pricing model (CAPM)', 'A model in which the expected return depends only on the risk that cannot be diversified away.'], ['systematic risk', 'Risk shared by the whole market, which diversification cannot remove.'], ['factor model', 'A model that explains returns by a few common influences, such as the market or interest rates.'], ['money market fund', 'A fund that holds very safe, very short-term debt.']],
  });
})();
