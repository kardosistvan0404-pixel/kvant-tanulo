/* FRM Part II · Risk Management and Investment Management · Market-Driven Scenarios
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const SD = [5, 18, 2.5], RH = [[1, 0.35, 0.3], [0.35, 1, 0.25], [0.3, 0.25, 1]];
  const inv3 = m => { const [a, b, c] = m[0], [d, e, f0] = m[1], [g, h, i] = m[2], D = a * (e * i - f0 * h) - b * (d * i - f0 * g) + c * (d * h - e * g); return [[(e * i - f0 * h) / D, (c * h - b * i) / D, (b * f0 - c * e) / D], [(f0 * g - d * i) / D, (a * i - c * g) / D, (c * d - a * f0) / D], [(d * h - e * g) / D, (b * g - a * h) / D, (a * e - b * d) / D]]; };
  const RI = inv3(RH), chi3 = x => 1 - chiCdf(x, 3);

  function vizMd(root) {
    const f = frame(root, 'Two factors: same size, different plausibility', 'Shares and yields in standard deviations. Ellipses: 50, 95 and 99.9% of months.');
    const x = slider(f.ctr, { label: 'Share shock (z)', min: -4, max: 4, step: 0.1, value: -2.4, format: s1 }, upd), y = slider(f.ctr, { label: 'Yield shock (z)', min: -4, max: 4, step: 0.1, value: -1.9, format: s1 }, upd), r = slider(f.ctr, { label: 'Correlation', min: -0.9, max: 0.9, step: 0.05, value: 0.35, format: s2 }, upd);
    function upd() {
      const q = r.value, m = (x.value ** 2 - 2 * q * x.value * y.value + y.value ** 2) / (1 - q * q), V = Math.sqrt((x.value ** 2 + y.value ** 2) / 2), S = Math.sqrt(m / 2), E = p => { const R0 = Math.sqrt(-2 * Math.log(1 - p)); return linspace(0, 2 * Math.PI, 90).map(t => [R0 * Math.cos(t), R0 * (q * Math.cos(t) + Math.sqrt(1 - q * q) * Math.sin(t))]); };
      draw(f.plot, { height: 260, x: { domain: [-5, 5], label: 'Shares (z)', format: n0 }, y: { domain: [-5, 5], label: 'Yields (z)', format: n0 }, series: [{ type: 'line', data: E(0.5), color: C1, width: 2 }, { type: 'line', data: E(0.95), color: C1, width: 2 }, { type: 'line', data: E(0.999), color: C1, width: 2 }, { type: 'points', data: [[x.value, y.value]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Size V <b>${n2(V)}</b></span><span>Plausibility S <b>${n2(S)}</b></span><span>Correlation measure C <b>${V > 0 ? n2(S / V) : '–'}</b></span><span>Probability of being further out ${p2(Math.exp(-m / 2))}</span>`;
      explain(f.calc, [['', T`MD^2 = \frac{z_1^2 - 2\rho z_1z_2 + z_2^2}{1-\rho^2} = \frac{${F(x.value ** 2, 2)} - 2\cdot ${FP(q, 2)}\cdot ${FP(x.value * y.value, 2)} + ${F(y.value ** 2, 2)}}{${F(1 - q * q, 4)}} = ${F(m, 2)}`], ['Change the sign of the yield shock: same size, but far outside the ellipse.', null]]);
    }
    upd();
  }

  function vizThree(root) {
    const f = frame(root, 'Rate a complete scenario', 'Monthly volatilities: shares 5%, yield 18 bp, currency 2.5%; correlations 0.35 / 0.30 / 0.25.');
    const a = slider(f.ctr, { label: 'Shares', min: -20, max: 20, step: 1, value: -12, format: v => s0(v) + '%' }, upd), b = slider(f.ctr, { label: 'Yield (bp)', min: -80, max: 80, step: 5, value: -35, format: s0 }, upd), c = slider(f.ctr, { label: 'Currency', min: -10, max: 10, step: 0.5, value: -6, format: v => s1(v) + '%' }, upd);
    function upd() {
      const z = [a.value / SD[0], b.value / SD[1], c.value / SD[2]], w = RI.map(r => r.reduce((s, q, i) => s + q * z[i], 0)), m = z.reduce((s, q, i) => s + q * w[i], 0), V = Math.sqrt(z.reduce((s, q) => s + q * q, 0) / 3), S = Math.sqrt(Math.max(0, m) / 3), cr = [-0.5, -0.3, -0.25], cs = 15 * cr.reduce((s, q, i) => s + q * w[i], 0), P0 = 0.6 * a.value - 0.4 * 6 * (b.value + cs) / 100;
      f.plot.innerHTML = table(['', 'Shares', 'Yield', 'Currency', 'Credit spread (implied)'], [['Shock', s0(a.value) + '%', s0(b.value) + ' bp', s1(c.value) + '%', `<b>${s0(cs)} bp</b>`], ['In volatilities', s2(z[0]), s2(z[1]), s2(z[2]), s2(cs / 15)]], []);
      f.out.innerHTML = `<span>V ${n2(V)}, S <b>${n2(S)}</b>, C <b>${V > 0 ? n2(S / V) : '–'}</b></span><span>Probability ${p2(chi3(Math.max(0, m)))}</span><span>60/40 portfolio (corporate bonds, duration 6): <b>${s2(P0)}%</b></span>`;
      explain(f.calc, [['Portfolio:', T`0.6\cdot ${FP(a.value, 0)}\% - 0.4\cdot 6\cdot(${F(b.value, 0)} ${cs < 0 ? '-' : '+'} ${F(Math.abs(cs), 0)})\,{\small\text{bp}} = ${F(P0, 2)}\%`], ['Nobody gave an opinion on the spread. It follows from the covariance matrix. Leaving it out would underestimate the loss.', null]]);
    }
    upd();
  }

  function vizFill(root) {
    const f = frame(root, 'Fill in one factor: middle and range', 'Shares (volatility 5%) are shocked; credit spread (volatility 15 bp) is derived.');
    const s = slider(f.ctr, { label: 'Share shock', min: -25, max: 25, step: 1, value: -12, format: v => s0(v) + '%' }, upd), r = slider(f.ctr, { label: 'Correlation', min: -0.95, max: 0.95, step: 0.05, value: -0.5, format: s2 }, upd), k = slider(f.ctr, { label: 'Crisis: spread volatility (multiple)', min: 1, max: 4, step: 0.25, value: 1, format: n2 }, upd);
    function upd() {
      const v = 15 * k.value, b = r.value * v / 5, m = b * s.value, u = v * Math.sqrt(1 - r.value ** 2), g = x => b * x;
      const Y = Math.max(60, Math.abs(g(25)) + 2 * u + 5);
      draw(f.plot, { height: 200, x: { domain: [-25, 25], label: 'Shares (%)', format: n0 }, y: { domain: [-Y, Y], label: 'Spread (bp)', format: n0 }, legend: [{ label: 'expected', color: C1 }, { label: '± 2 standard deviations', color: MUTED }], series: [{ type: 'line', data: [[-25, g(-25)], [25, g(25)]], color: C1, width: 3 }, { type: 'line', data: [[-25, g(-25) + 2 * u], [25, g(25) + 2 * u]], color: MUTED, width: 2 }, { type: 'line', data: [[-25, g(-25) - 2 * u], [25, g(25) - 2 * u]], color: MUTED, width: 2 }, { type: 'points', data: [[s.value, m]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Expected <b>${s0(m)} bp</b></span><span>Range ${s0(m - 2 * u)} to ${s0(m + 2 * u)}</span>`;
      explain(f.calc, [['', T`\rho\,\frac{\sigma_N}{\sigma_P}\,r_P = ${FP(r.value, 2)}\cdot\frac{${F(v, 1)}}{5}\cdot ${FP(s.value, 0)} = ${F(m, 0)}`], ['The number is a mean. For a pessimistic scenario one takes a point inside the range deliberately, with reasons.', null]]);
    }
    upd();
  }

  function vizCov(root) {
    const f = frame(root, 'Which past counts as normal?', 'The same scenario (shares −12%) judged with data from quiet and turbulent times.');
    const s = slider(f.ctr, { label: 'Monthly volatility of shares in the sample', min: 0.02, max: 0.1, step: 0.0025, value: 0.03, format: p2 }, upd), x = slider(f.ctr, { label: 'Shock', min: 0.02, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    function upd() {
      const z = x.value / s.value, p = normCdf(-z), y = 1 / p / 12, R = [0.03, 0.045, 0.06, 0.08];
      f.plot.innerHTML = table(['Sample volatility', 'Shock in standard deviations', 'Once in … years (normal)'], [['Yours: ' + p2(s.value), n1(z), y > 1e6 ? 'over a million' : n1(y)]].concat(R.map(v => { const q = 1 / normCdf(-x.value / v) / 12; return [p1(v), n1(x.value / v), q > 1e6 ? 'over a million' : n1(q)]; })), [0]);
      f.out.innerHTML = `<span>Monthly losses of 12% or more in US shares since 1950: October 1987, August 1998, October 2008, March 2020, so about <b>once in 19 years</b>; around 1930 there were several a year</span>`;
      explain(f.calc, [['', T`P = N\!\left(-\frac{${P(x.value, 0)}}{${P(s.value, 2)}}\right)`], ['With data of quiet years every shock appears absurd, and the derived movements become too small. For crisis scenarios use a period containing a crisis.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/scenarios', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · New reading',
    title: 'Market-Driven Scenarios',
    lead: '“What if shares fall by 12%?” asks the board. An honest risk manager answers with a question: and what do interest rates, spreads and currencies do meanwhile? If one simply invents these numbers, one gets a scenario that could be true in no world. If one asks history, the missing numbers fill themselves in, and one additionally learns how strange one’s own fear is.',
    tex: T`MD = \sqrt{(\htmlClass{c-beta}{r}-\mu)^{\top}\htmlClass{c-prem}{\Sigma}^{-1}(r-\mu)}`,
    legend: [['c-beta', 'scenario: shocks of all factors'], ['c-prem', 'covariance matrix: what usually moves together']],
    story: [
      ['sn-pla', '<ellipse cx="60" cy="32" rx="46" ry="16" fill="none" stroke="currentColor" stroke-width="5" transform="rotate(-24 60 32)"/><circle cx="92" cy="18" r="6" fill="currentColor"/><circle cx="84" cy="54" r="7" fill="var(--hero-accent)"/>', 'Plausibility', 'Same size, not same chance'],
      ['sn-mah', '<path d="M20 52 L92 14" stroke="var(--hero-accent)" stroke-width="7"/><path d="M20 52 V14 H92" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/><circle cx="20" cy="52" r="6" fill="currentColor"/>', 'Mahalanobis distance', 'A ruler that knows correlations'],
      ['sn-con', '<rect x="14" y="36" width="22" height="20" fill="currentColor"/><rect x="42" y="36" width="22" height="20" fill="currentColor"/><rect x="70" y="36" width="22" height="20" fill="none" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="5 4"/><path d="M25 28 C40 8 64 8 80 28" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Construction', 'A few opinions, the rest follows'],
      ['sn-use', '<path d="M14 10 H72 V36 H40 L28 48 V36 H14 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M82 24 H106 V48 H98 V58 L86 48 H60" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Use', 'A conversation, not a forecast'],
    ],
    secs: [
      ['sn-theory', '0. Theory', 'Imagination with discipline', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Scenario</b><p>Set of simultaneous movements of all relevant factors.</p></div>
<div><b>Policy variables</b><p>The few factors on which experts give an opinion.</p></div>
<div><b>Implied shocks</b><p>All others, derived from covariance.</p></div>
<div><b>Covariance matrix</b><p>Table of volatilities and common movements.</p></div>
<div><b>Conditional mean</b><p>Expected value given what is known of others.</p></div>
<div><b>Mahalanobis distance</b><p>Distance in standard deviations that considers correlation.</p></div>
<div><b>Full revaluation</b><p>Recalculate every position, necessary for options.</p></div>
<div><b>Reverse stress test</b><p>Begin at ruin and search for the cause.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Prasanta Chandra Mahalanobis developed his distance in 1936 to compare skull measurements in Bengal: length and width of a head belong together, so one must not simply add deviations. The same is true of shares and bonds. The FRM reading (Golub, Greenberg, Ratcliffe) describes a procedure used at BlackRock. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: size and strangeness are two things</h3>
<p>Stress tests before 2008 came from the same data as VaR and erred with it. Invented scenarios err because components do not fit together. The market-driven scenario combines opinion on few variables with statistics for the rest.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Relationships of the sample continue.</b> Choice of period is the most important decision.</p>
<p><b>2. Approximately normal, linear.</b> Otherwise the ranking remains useful, the probability does not.</p>
<p><b>3. Few policy variables.</b> With many highly correlated ones small opinions lead to absurd implied shocks.</p>
</div>`],
      ['sn-pla', '1. Plausibility', 'Same size, not same chance', T`
<viz vizMd>
<table class="t"><thead><tr><th>Type</th><th>Advantage</th><th>Problem</th></tr></thead><tbody>
<tr><td>Historical</td><td>credible, easily explained</td><td>does not repeat exactly</td></tr>
<tr><td>Hypothetical</td><td>new dangers</td><td>arbitrary, inconsistent</td></tr>
<tr><td>Market-driven</td><td>opinion plus statistical discipline</td><td>sensitive to correlations</td></tr>
<tr><td>Reverse</td><td>starts at one’s own weakness</td><td>many solutions</td></tr>
</tbody></table>`],
      ['sn-mah', '2. Mahalanobis distance', 'A ruler that knows correlations', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Scenario z-value</span>$$S=\frac{MD}{\sqrt n}$$</div>
<div class="fcard"><span class="flabel">Size of the shocks</span>$$V=\sqrt{\frac{z^\top z}{n}}$$</div>
<div class="fcard"><span class="flabel">Common movement</span>$$C=\frac SV$$</div>
</div>
<viz vizThree>
<ul>
<li><b>S</b> small: plausible. With normal distribution MD² follows χ² with n degrees of freedom.</li>
<li><b>V</b> considers only volatilities.</li>
<li><b>C</b> = 1 neutral; below 1 shocks follow the usual pattern, above 1 they contradict it. C does not depend on scale. It cannot become zero: the lower limit is $1/\sqrt{\lambda_{\max}}$ of the correlation matrix.</li>
</ul>
<p>In the example: yields −35 or +35 basis points have the same V = 2.26; S rises from 1.80 to 2.57, probability falls from 2% to 0.02%.</p>`],
      ['sn-con', '3. Construction', 'A few opinions, the rest follows', T`
<ol><li><b>Event:</b> unlikely, but conceivable, with cause and direction.</li><li><b>Policy variables:</b> few, liquid, not too highly correlated.</li><li><b>Size:</b> by analogy with history, or by frequency aimed at.</li><li><b>Implied shocks:</b> from the covariance matrix.</li><li><b>Result:</b> exposures times shocks; options by full revaluation.</li></ol>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Implied shocks of the other factors</span>$$r_N=\mu_N+\Sigma_{NP}\Sigma_{PP}^{-1}(r_P-\mu_P)$$</div></div>
<p>This is a multiple regression; $\Sigma_{NP}\Sigma_{PP}^{-1}$ is the table of betas. With one policy variable it becomes $\rho\,\frac{\sigma_N}{\sigma_P}\,r_P$.</p>
<viz vizFill>
<viz vizCov>
<deal dealSc>`],
      ['sn-use', '4. Use', 'A conversation, not a forecast', T`
<p><b>Example Brexit, 2016.</b> Three scenarios: remain, orderly exit, unfavourable exit. Variables: British shares, ten-year yield, pound. The greatest dispute concerned yields: do investors flee into government bonds, or out of them as well? In 2016 yields fell; in autumn 2022, after an unfinanced budget, yields rose while the pound fell. The second case would have had a C above 1, and that is exactly what made it dangerous.</p>
<h3>Questions to be asked</h3>
<ul><li>Do we accept this loss? If not, what does protection cost today?</li><li>What would we do on the third day?</li><li>Which assumption changes the result most?</li></ul>
<h3>Limits</h3>
<ul><li>experts anchor at the last crisis and at the opinion of the boss;</li><li>S ranks, but gives a probability only with a distribution assumption;</li><li>unusual scenarios (C &gt; 1) are not wrong; they need reasons.</li></ul>
<p>Related: <a href="#/frm1vrm/stress">Stress testing</a>, <a href="#/frm2or/bankstress">Bank stress tests</a>, <a href="#/frm2mr/corrempirical">Correlations in crises</a>.</p>`],
      ['sn-prac', 'In practice', 'A scenario in one week', T`
<ol class="steps">
<li><b>Monday</b><span class="who">committee</span><p>Theme: oil price shock with inflation.</p></li>
<li><b>Monday</b><span class="who">experts</span><p>Four variables: oil, shares, ten-year yield, dollar.</p></li>
<li><b>Tuesday</b><span class="who">experts</span><p>Written individually, then discussed: oil +60%, shares −15%, yield +80 bp.</p></li>
<li><b>Wednesday</b><span class="who">risk</span><p>Covariance: 1973–1981 and 2021–2023 instead of the last three years.</p></li>
<li><b>Wednesday</b><span class="who">risk</span><p>C = 0.9 in the inflation sample, 1.3 in the normal one.</p></li>
<li><b>Thursday</b><span class="who">risk</span><p>240 implied factors; three absurd ones corrected with reasons.</p></li>
<li><b>Friday</b><span class="who">risk</span><p>Loss 11.4%; largest contribution: long bonds, not shares.</p></li>
<li><b>Friday</b><span class="who">committee</span><p>Shorten duration by one year.</p></li>
</ol>`],
    ],
    deals: { dealSc: { w: 740, h: 180, aria: 'Steps from event to result', nodes: { E: { x: 95, y: 80, label: 'Event', sub: 'story, cause', kind: 'mkt', w: 130 }, P: { x: 280, y: 80, label: 'Policy variables', sub: 'experts', kind: 'me', w: 150 }, N: { x: 470, y: 80, label: 'Other factors', sub: 'covariance', kind: 'bank', w: 140 }, L: { x: 650, y: 80, label: 'Portfolio', sub: 'result', kind: 'me', w: 130 } }, edges: [{ from: 'E', to: 'P', label: '', color: 'c1' }, { from: 'P', to: 'N', label: '', color: 'c2' }, { from: 'N', to: 'L', label: '', color: 'c1' }], caption: 'People decide the first two boxes, statistics the third. The dispute is thus about three numbers instead of three hundred.' } },
    viz: { vizMd, vizThree, vizFill, vizCov },
    qa: [
      ['Describe the steps for constructing a market-driven scenario.', 'Define an event with cause and direction; choose a few liquid, not highly correlated policy variables; determine the size of their shocks by historical analogy or target frequency; derive implied shocks of all other factors as conditional expectations from the covariance matrix; calculate the portfolio’s result, options by full revaluation; check plausibility and discuss.', ['five steps']],
      ['What do S, V and C mean?', 'V is the root mean square of standardised shocks and measures size only. S is the Mahalanobis distance divided by √n and measures plausibility taking account of correlation. C = S/V shows whether shocks agree with usual co-movement: below 1 yes, above 1 against it, 1 neutral.', ['size', 'plausibility', 'pattern']],
      ['Why should one use few policy variables?', 'With many highly correlated variables the covariance matrix is almost singular, so that small differences of opinion lead to extreme implied shocks. Experts also cannot give consistent opinions about dozens of variables.', ['singularity', 'consistency']],
      ['Why is covariance from a quiet period a problem?', 'Volatilities and correlations are too low: every scenario appears impossible, and implied movements are too small. Crisis scenarios need samples with crises, in which correlations correspond to the situation examined.', ['plausibility', 'implied shocks']],
      ['Is a scenario with C above 1 unusable?', 'No. It contradicts the usual pattern and therefore needs reasons, such as a change of regime. Particularly dangerous cases, such as shares and bonds falling at the same time, look like this in ordinary data.', ['justify', 'example']],
    ],
    probs: [
      ['Implied shock (3 points)', 'Volatility of shares 5%, spread 15 bp, correlation −0.5, shock −12%. Expected spread? Residual volatility?', [
        ['Expected', T`$$-0.5\cdot 3\cdot(-12) = +18\ \text{bp}$$`],
        ['Residual', T`$$15\sqrt{0.75} = 13\ \text{bp}$$`]]],
      ['Mahalanobis (4 points)', 'z = (−2.4; −1.9), ρ = 0.35. MD², S, V, C, probability? With (−2.4; +1.9)?', [
        ['Same direction', T`$$\frac{5.76 - 3.19 + 3.61}{0.8775} = 7.04;\ S = 1.88,\ V = 2.16,\ C = 0.87,\ P = 3.0\%$$`],
        ['Opposite', T`$$14.32;\ C = 1.24;\ P = 0.08\%$$`]]],
      ['Portfolio (3 points)', '60% shares −12%; 40% corporate bonds, duration 6: yield −35 bp, spread +22 bp. Result? Without spread?', [
        ['With', T`$$-7.2 + 0.4\cdot 6\cdot 0.13 = -6.89\%$$`],
        ['Without', T`$$-7.2 + 0.84 = -6.36\%$$`]]],
      ['Period (3 points)', 'Shock −12%. Number of standard deviations and frequency with volatility 3% and 6%?', [
        ['3%', T`$$4;\ 0.003\%: \text{once in 2,600 years}$$`],
        ['6%', T`$$2;\ 2.3\%: \text{once in 3.7 years}$$`]]],
      ['Limit of C (2 points)', 'Two factors, correlation 0.35. Smallest and largest value of C?', [
        ['Eigenvalues', T`$$1.35;\ 0.65$$`],
        ['C', T`$$1/\sqrt{1.35} = 0.86;\ 1/\sqrt{0.65} = 1.24$$`]]],
    ],
    vignette: '<p><b>Case.</b> The committee of insurer Heron specifies: shares −20%, ten-year yield +120 bp, currency −8%. The covariance matrix comes from the last two calm years. Result: S = 6.1, V = 4.0. The risk manager notes that shares and yields rose and fell together in this period. For 180 further factors nobody has an opinion. The chair says: “Impossible, delete it.”</p>',
    mcq: [
      ['Case: C equals:', ['1.5', '0.66', '2.1', '24.4'], 0, '6.1/4.0: shocks contradict the usual pattern of the sample.'],
      ['Case: the best response to the chair is:', ['explain the reason and examine with a period of inflation and rising yields', 'delete the scenario', 'reduce all shocks by half without comment', 'set all correlations to zero'], 0, 'Low plausibility is due to the calm sample, not necessarily to the event.'],
      ['Case: the 180 further factors are determined by:', ['conditional expectation from the covariance matrix', 'setting them to zero', 'asking 180 experts', 'historical minimum of each factor'], 0, 'Zero would mean that nothing else moves.'],
      ['Case: with the calm matrix the implied shocks will be:', ['too small and possibly with the wrong sign', 'too large', 'exact', 'independent of the sample'], 0, 'Volatilities are low and correlations belong to another regime.'],
      ['The Mahalanobis distance differs from the ordinary distance by:', ['considering volatilities and correlations', 'using only the largest shock', 'ignoring units', 'requiring daily data'], 0, 'Points of equal plausibility lie on ellipsoids.'],
      ['C = 1 means:', ['shocks are neutral with respect to usual correlation', 'the scenario has probability 1', 'perfect correlation', 'no shocks'], 0, 'S and V then agree.'],
      ['Which is a good policy variable?', ['A liquid factor on which experts have an opinion', 'A factor almost identical with another one', 'An illiquid single bond', 'Portfolio return'], 0, 'High correlation among them makes the calculation unstable.'],
      ['With one policy variable the implied shock equals:', ['correlation times the ratio of volatilities times shock', 'shock divided by correlation', 'sum of volatilities', 'always zero'], 0, 'This is the regression line.'],
      ['The implied shock is:', ['a conditional mean surrounded by uncertainty', 'a worst case', 'an exact forecast', 'an upper limit'], 0, 'Residual variance remains.'],
      ['Historical scenarios have the disadvantage that:', ['the next crisis will not repeat them exactly', 'they are not credible', 'they cannot be explained', 'data are inconsistent'], 0, 'Their consistency is their strength.'],
      ['For portfolios with many options the last step requires:', ['full revaluation', 'only deltas', 'no calculation', 'the Mahalanobis distance'], 0, 'Large shocks make linear approximations useless.'],
      ['The most important benefit of scenario analysis is:', ['a prepared decision about risks one does not want to bear', 'exact prediction of the next crisis', 'lower VaR', 'fulfilment of formalities'], 0, 'It leads to discussion and action beforehand.'],
    ],
    sum: {
      formulas: [['distance', T`$MD=\sqrt{(r-\mu)^\top\Sigma^{-1}(r-\mu)}$`, ''], ['S, V, C', T`$\frac{MD}{\sqrt n},\ \sqrt{\frac{z^\top z}{n}},\ \frac SV$`, ''], ['implied', T`$\Sigma_{NP}\Sigma_{PP}^{-1}(r_P-\mu_P)$`, ''], ['one variable', T`$\rho\frac{\sigma_N}{\sigma_P}r_P$`, '']],
      mistakes: [['Other factors stay at zero.', 'They follow.'], ['C near 0 is ideal.', 'Impossible; 1 is neutral.'], ['Calm data are enough.', 'Use a crisis.'], ['Implausible = delete.', 'Give reasons.']],
      terms: [['χ² distribution', 'of the sum of squared normals'], ['ellipsoid', 'ellipse in several dimensions'], ['eigenvalue', 'variance along a main axis'], ['group thinking', 'nobody contradicts'], ['regime', 'phase with own relationships']],
      goals: [['Types, plausibility', '<a href="#sn-pla">Part 1</a>, P2'], ['S, V, C', '<a href="#sn-mah">Part 2</a>, T2, P5'], ['Construction, choice of data', '<a href="#sn-con">Part 3</a>, T1, T3, T4, P1, P3, P4'], ['Use, limits', '<a href="#sn-use">Part 4</a>, T5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2im/madoff">Madoff: A Riot of Red Flags</a>. Next: <a href="#/frm2im/fundliquidity">Liquidity Risk Management of Funds</a>.',
    },
    defs: { D: ['Mahalanobis distance', ''], r: ['Vector of factor changes (P: policy variables, N: others)', ''], m: ['Expected changes', ''], G: ['Covariance matrix', ''], S: ['Scenario z-value', ''], V: ['Size of shocks in standard deviations', ''], C: ['Correlation measure of the scenario', ''], z: ['Shocks divided by volatilities', ''], n: ['Number of factors', ''], c: ['Correlation', ''], s: ['Volatility', ''], l: ['Largest eigenvalue of the correlation matrix', ''] },
    symbols: [['MD', 'D'], ['r_N', 'r'], ['r_P', 'r'], ['\\mu_N', 'm'], ['\\mu_P', 'm'], ['\\mu', 'm'], ['\\Sigma_{NP}', 'G'], ['\\Sigma_{PP}^{-1}', 'G'], ['\\Sigma', 'G'], ['\\sigma_N', 's'], ['\\sigma_P', 's'], ['\\rho', 'c'], ['\\lambda_{\\max}', 'l'], ['S', 'S'], ['V', 'V'], ['C', 'C'], ['n', 'n'], ['r', 'r']],
    terms: [['basis points', 'Hundredths of a per cent.'], ['duration', 'Percentage price change per percentage point of yield.'], ['Implied shocks', 'Derived movements of factors without an own opinion.']],
  });
})();
