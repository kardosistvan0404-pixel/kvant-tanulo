/* FRM Part I · Foundations of Risk Management · Arbitrage Pricing Theory and Multifactor Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizDecomp(root) {
    const f = frame(root, 'What moved the share this month?', 'Expected return 0.8% a month. Two factors with surprises, plus a company event.');
    const b1 = slider(f.ctr, { label: 'Sensitivity to industrial production', min: -1, max: 3, step: 0.1, value: 1.4, format: n1 }, upd), s1x = slider(f.ctr, { label: 'Surprise in production', min: -0.03, max: 0.03, step: 0.0025, value: 0.01, format: h2 }, upd);
    const b2 = slider(f.ctr, { label: 'Sensitivity to inflation', min: -3, max: 1, step: 0.1, value: -0.8, format: n1 }, upd), s2x = slider(f.ctr, { label: 'Surprise in inflation', min: -0.02, max: 0.02, step: 0.0025, value: 0.005, format: h2 }, upd);
    const e = slider(f.ctr, { label: 'Company event', min: -0.1, max: 0.1, step: 0.005, value: -0.02, format: h1 }, upd);
    function upd() {
      const A = [0.008, b1.value * s1x.value, b2.value * s2x.value, e.value], R = A.reduce((u, x) => u + x, 0), m = Math.max(...A.map(Math.abs), Math.abs(R)), N = ['Expected', 'Production', 'Inflation', 'Company'];
      f.plot.innerHTML = bars(A.map((x, i) => ({ label: N[i], w: 100 * Math.abs(x) / m, color: x >= 0 ? C1 : C2, text: h2(x) })).concat([{ label: 'Actual return', w: 100 * Math.abs(R) / m, color: C4, text: h2(R) }]));
      f.out.innerHTML = `<span>Return: <b>${h2(R)}</b></span><span>of which systematic surprise: <b>${h2(A[1] + A[2])}</b></span>`;
      explain(f.calc, [
        ['Sum:', T`0.8\% + ${F(b1.value, 1)}\cdot ${pr2(s1x.value)} + ${pr1(b2.value)}\cdot ${pr2(s2x.value)} + ${pr2(e.value)} = ${P(R, 2)}`],
        ['Only the surprise counts, that is, the deviation from what was expected. If inflation rises exactly as forecast, it is already contained in the price.', null],
      ]);
    }
    upd();
  }
  const pr2 = x => (x < 0 ? `(${P(x, 2)})` : P(x, 2)), pr1 = x => (x < 0 ? `(${F(x, 1)})` : F(x, 1));

  function vizArb(root) {
    const f = frame(root, 'An arbitrage and how it disappears', 'Two well-diversified portfolios with the same factor sensitivity; risk-free rate 3%, factor premium 5%.');
    const b = slider(f.ctr, { label: 'Common sensitivity', min: 0.2, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Expected return of X', min: 0.02, max: 0.16, step: 0.0025, value: 0.1, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Amount bought and sold short (million)', min: 10, max: 500, step: 10, value: 100, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Realised factor', min: -0.3, max: 0.3, step: 0.02, value: -0.14, format: h0 }, upd);
    function upd() {
      const y = 0.03 + 0.05 * b.value, d = a.value - y, sg = Math.sign(d) || 1, rx = a.value + b.value * (g.value - 0.05), ry = y + b.value * (g.value - 0.05);
      f.plot.innerHTML = table(['', 'Amount today', 'Return', 'Result (million)'], [[`X (${sg > 0 ? 'buy' : 'sell short'})`, s0(sg * q.value), h2(rx), s2(sg * q.value * rx)], [`Fair portfolio (${sg > 0 ? 'sell short' : 'buy'})`, s0(-sg * q.value), h2(ry), s2(-sg * q.value * ry)], ['Together', '0', '', s2(sg * q.value * d)]], [2]);
      f.out.innerHTML = `<span>Fair expected return: <b>${p2(y)}</b></span><span>Profit without capital and without factor risk: <b>${s2(Math.abs(d) * q.value)}</b> million</span>`;
      explain(f.calc, [
        ['Fair return:', T`3\% + ${F(b.value, 1)}\cdot 5\% = ${P(y, 2)}`],
        ['Difference in both directions of the market:', T`${q.value}\cdot |${P(a.value, 2)} - ${P(y, 2)}| = ${F(Math.abs(d) * q.value, 2)}`],
        ['Move the realised factor: the individual results change, the sum does not. Such free money is exploited until the price of X has moved so far that X lies on the line again. This requires only a few arbitrageurs, not that all investors think alike.', null],
      ]);
    }
    upd();
  }

  function vizDiv(root) {
    const f = frame(root, 'Why only diversified portfolios?', 'Standard deviation of a portfolio of n equal positions; factor volatility 15%, sensitivity 1.');
    const n = slider(f.ctr, { label: 'Number of securities', min: 1, max: 200, step: 1, value: 25, format: n0 }, upd);
    const e = slider(f.ctr, { label: 'Specific volatility of each', min: 0.05, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Hidden common factor (correlation of the residuals)', min: 0, max: 0.3, step: 0.01, value: 0, format: n2 }, upd);
    function upd() {
      const sp2 = k => e.value ** 2 * (1 / k + (1 - 1 / k) * c.value), S = k => Math.sqrt(0.0225 + sp2(k)), X = [1, 2, 3, 5, 8, 12, 20, 30, 50, 80, 120, 200];
      draw(f.plot, { height: 210, x: { domain: [1, 200], label: 'Number of securities', format: n0 }, y: { domain: [0, S(1) * 1.05], label: 'Volatility', format: p0 }, legend: [{ label: 'portfolio', color: C1 }, { label: 'factor alone', color: MUTED }], series: [{ type: 'hline', value: 0.15, color: MUTED }, { type: 'line', data: X.map(k => [k, S(k)]), color: C1, width: 3 }, { type: 'points', data: [[n.value, S(n.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Volatility: <b>${p1(S(n.value))}</b></span><span>Remaining specific risk: <b>${p1(Math.sqrt(sp2(n.value)))}</b></span>`;
      explain(f.calc, [
        ['Specific part:', c.value ? T`\sqrt{${F(e.value, 2)}^2\left[\tfrac{1}{${n.value}} + (1 - \tfrac{1}{${n.value}})\cdot ${F(c.value, 2)}\right]} = ${P(Math.sqrt(sp2(n.value)), 1)}` : T`\frac{${P(e.value, 0)}}{\sqrt{${n.value}}} = ${P(Math.sqrt(sp2(n.value)), 1)}`],
        ['If the residuals are still correlated, a factor is missing from the model. Its risk does not diversify away, however many securities are held.', null],
      ]);
    }
    upd();
  }

  function vizFF(root) {
    const f = frame(root, 'Is it alpha, or a hidden factor?', 'A fund earned 12% a year; risk-free rate 3%. Premiums: market 6%, size (SMB) 2%, value (HML) 3%.');
    const R = slider(f.ctr, { label: 'Return of the fund', min: 0, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Market sensitivity', min: 0, max: 2, step: 0.05, value: 1.05, format: n2 }, upd);
    const s = slider(f.ctr, { label: 'SMB sensitivity', min: -1, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd);
    const h = slider(f.ctr, { label: 'HML sensitivity', min: -1, max: 1.5, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const a1 = R.value - 0.03 - m.value * 0.06, a3 = a1 - s.value * 0.02 - h.value * 0.03, A = [['Market', m.value * 0.06], ['Size', s.value * 0.02], ['Value', h.value * 0.03], ['Alpha, three factors', a3], ['Alpha, CAPM', a1]], k = Math.max(...A.map(x => Math.abs(x[1])), 1e-4);
      f.plot.innerHTML = bars(A.map((x, i) => ({ label: x[0], w: 100 * Math.abs(x[1]) / k, color: x[1] < 0 ? C2 : i < 3 ? C1 : C4, text: h2(x[1]) })));
      f.out.innerHTML = `<span>CAPM alpha: <b>${h2(a1)}</b></span><span>After size and value: <b>${h2(a3)}</b></span>`;
      explain(f.calc, [
        ['CAPM:', T`${P(R.value, 1)} - 3\% - ${F(m.value, 2)}\cdot 6\% = ${P(a1, 2)}`],
        ['Three factors:', T`${P(a1, 2)} - ${F(s.value, 2)}\cdot 2\% - ${F(h.value, 2)}\cdot 3\% = ${P(a3, 2)}`.replace(/- -/g, '+ ')],
        ['For simplicity the market sensitivity is the same in both models. Whoever holds small, cheap companies receives a premium that an index fund offers at low cost. Only the remainder deserves a high fee.', null],
      ]);
    }
    upd();
  }

  function vizHedge(root) {
    const f = frame(root, 'Hedging factor by factor', 'Portfolio of 200 million. Choose the hedge positions in two factor portfolios (each with sensitivity 1 to its own factor and 0 to the other).');
    const a = slider(f.ctr, { label: 'Portfolio: sensitivity to factor 1', min: -1, max: 2, step: 0.05, value: 1.2, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Portfolio: sensitivity to factor 2', min: -1, max: 2, step: 0.05, value: 0.5, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Position in factor portfolio 1 (million)', min: -400, max: 400, step: 10, value: -240, format: s0 }, upd);
    const y = slider(f.ctr, { label: 'Position in factor portfolio 2 (million)', min: -400, max: 400, step: 10, value: 0, format: s0 }, upd);
    function upd() {
      const A = a.value + x.value / 200, B = b.value + y.value / 200, V = (u, v, e) => Math.sqrt((u * 0.16) ** 2 + (v * 0.1) ** 2 + e * e), v0 = V(a.value, b.value, 0.04), v1 = V(A, B, 0.04);
      f.plot.innerHTML = table(['', 'Factor 1', 'Factor 2', 'Volatility'], [['Unhedged', n2(a.value), n2(b.value), p1(v0)], ['Hedged', n2(A), n2(B), p1(v1)], ['Fully hedged', '0.00', '0.00', p1(0.04)]], [1]);
      f.out.innerHTML = `<span>Full hedge: <b>${s0(-200 * a.value)}</b> and <b>${s0(-200 * b.value)}</b> million</span><span>Specific risk of 4% remains</span>`;
      explain(f.calc, [
        ['Sensitivity to factor 1 after the hedge:', T`${F(a.value, 2)} + \frac{${x.value}}{200} = ${F(A, 2)}`],
        ['Volatility, factors uncorrelated with 16% and 10%:', T`\sqrt{(${F(A, 2)}\cdot 16)^2 + (${F(B, 2)}\cdot 10)^2 + 4^2} = ${F(100 * v1, 1)}\%`],
        ['A hedge can be partial on purpose: anyone who has an opinion on factor 2 leaves it open and hedges only factor 1. Exposure is then chosen, not accidental.', null],
      ]);
    }
    upd();
  }

  function vizCount(root) {
    const f = frame(root, 'Fewer numbers to estimate', 'Risk of a universe of securities, with and without a factor model.');
    const n = slider(f.ctr, { label: 'Number of securities', min: 10, max: 1000, step: 10, value: 500, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Number of factors', min: 1, max: 30, step: 1, value: 9, format: n0 }, upd);
    function upd() {
      const a = n.value * (n.value + 1) / 2, b = n.value * k.value + k.value * (k.value + 1) / 2 + n.value, m = Math.max(a, b);
      f.plot.innerHTML = bars([{ label: 'All variances and covariances', w: 100 * a / m, color: C2, text: n0(a) }, { label: 'Factor model', w: 100 * b / m, color: C1, text: n0(b) }]);
      f.out.innerHTML = `<span>Saving: <b>${p1(1 - b / a)}</b></span>`;
      explain(f.calc, [
        ['Full matrix:', T`\frac{${n.value}\cdot ${n.value + 1}}{2} = ${F(a, 0)}`],
        ['Sensitivities, factor covariances and specific variances:', T`${n.value}\cdot ${k.value} + \frac{${k.value}\cdot ${k.value + 1}}{2} + ${n.value} = ${F(b, 0)}`],
        ['With monthly data for ten years there are only 120 observations per series. A full matrix for 500 shares cannot be estimated from this without severe distortions.', null],
      ]);
    }
    upd();
  }

  function vizPca(root) {
    const f = frame(root, 'Letting the data name the factors', 'Six shares: three banks, three software companies. Principal components of the correlation matrix.');
    const a = slider(f.ctr, { label: 'Correlation within an industry', min: 0, max: 0.95, step: 0.05, value: 0.7, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Correlation between industries', min: 0, max: 0.9, step: 0.05, value: 0.35, format: n2 }, upd);
    function upd() {
      const c = Math.min(b.value, a.value), L = [1 + 2 * a.value + 3 * c, 1 + 2 * a.value - 3 * c, 1 - a.value, 1 - a.value, 1 - a.value, 1 - a.value];
      f.plot.innerHTML = bars(L.map((l, i) => ({ label: `Component ${i + 1}`, w: 100 * l / 6, color: i === 0 ? C1 : i === 1 ? C4 : MUTED, text: p0(l / 6) })));
      f.out.innerHTML = `<span>The first two explain <b>${p0((L[0] + L[1]) / 6)}</b> of the variance</span><span>1st: all shares together; 2nd: banks against software</span>`;
      explain(f.calc, [
        ['Share of the first component:', T`\frac{1 + 2\cdot ${F(a.value, 2)} + 3\cdot ${F(c, 2)}}{6} = ${P(L[0] / 6, 0)}`],
        ['Second:', T`\frac{1 + 2\cdot ${F(a.value, 2)} - 3\cdot ${F(c, 2)}}{6} = ${P(L[1] / 6, 0)}`],
        ['The procedure finds the factors, but not their names. That the first is “the market” and the second “industry” is an interpretation by a human being, and it may change in the next period. (Correlation between industries is capped at that within an industry.)', null],
      ]);
    }
    upd();
  }

  function vizReb(root) {
    const f = frame(root, 'How often should a hedge be adjusted?', 'The true sensitivity wanders. Each adjustment costs money, each delay leaves risk.');
    const d = slider(f.ctr, { label: 'Days between adjustments', min: 1, max: 60, step: 1, value: 15, format: n0 }, upd);
    const v = slider(f.ctr, { label: 'Wandering of the sensitivity a day', min: 0.002, max: 0.04, step: 0.002, value: 0.014, format: n3 }, upd);
    const c = slider(f.ctr, { label: 'Cost of an adjustment (% of the portfolio)', min: 0.0001, max: 0.002, step: 0.0001, value: 0.0005, format: p2 }, upd);
    function upd() {
      const err = x => v.value * Math.sqrt(x / 2) * 0.16, cost = x => 252 / x * c.value, tot = x => cost(x) + 0.5 * err(x), X = linspace(1, 60, 59), best = X.reduce((q, x) => (tot(x) < tot(q) ? x : q), 1), top = Math.min(tot(1), tot(best) * 4);
      draw(f.plot, { height: 210, x: { domain: [1, 60], label: 'Days between adjustments', format: n0 }, y: { domain: [0, top], label: 'Per year', format: p1 }, legend: [{ label: 'trading costs', color: C4 }, { label: 'penalty for remaining risk', color: C2 }, { label: 'sum', color: C1 }], series: [[cost, C4], [x => 0.5 * err(x), C2], [tot, C1]].map(g => ({ type: 'line', data: X.map(x => [x, g[0](x)]).filter(p => p[1] <= top), color: g[1], width: 3 })).concat([{ type: 'vline', value: d.value, color: MUTED }]) });
      f.out.innerHTML = `<span>Costs: <b>${p2(cost(d.value))}</b></span><span>Unwanted volatility: <b>${p2(err(d.value))}</b></span><span>Cheapest: about every <b>${n0(best)}</b> days</span>`;
      explain(f.calc, [
        ['Costs a year:', T`\frac{252}{${d.value}}\cdot ${P(c.value, 2)} = ${P(cost(d.value), 2)}`],
        ['Average deviation of the sensitivity times factor volatility:', T`${F(v.value, 3)}\cdot\sqrt{\tfrac{${d.value}}{2}}\cdot 16\% = ${P(err(d.value), 2)}`],
        ['One point of unwanted volatility is penalised here with half a point of return. The choice of this price is a decision about risk appetite, not a calculation.', null],
      ]);
    }
    upd();
  }

  const vizType = root => caseLab(root, 'Which kind of factor model?', 'Classify each description.', [
    ['Returns explained by surprises in inflation, industrial production and the yield curve.', 0, 'Part 3', 'Chen, Roll and Ross.'],
    ['Return differences between small and large, cheap and expensive companies.', 1, 'Part 3', 'Fama and French.'],
    ['Principal components of 2,000 return series.', 2, 'Part 3', ''],
    ['Factors are statistically optimal but have no names.', 2, 'Part 3', ''],
    ['Difference between firms with robust and weak profitability.', 1, 'Part 3', 'RMW in the five-factor model.'],
    ['Difference in yield between weak and strong corporate bonds as an indicator of risk appetite.', 0, 'Part 3', ''],
  ], ['Macroeconomic', 'Fundamental', 'Statistical']);

  KT.chapter({
    id: 'frm1fd/apt', level: 'F1',
    kicker: 'FRM Part I · Foundations of Risk Management · Chapter 6',
    title: 'Arbitrage Pricing Theory and Multifactor Models',
    lead: 'The CAPM knows a single source of risk, “the market”. An airline, a bank and a gold mine know better. Stephen Ross asked how little one has to assume in order to explain returns with several factors, and found: the absence of free money is enough. For risk managers the result is above all a tool for hedging.',
    tex: T`E(R_i) = r + \sum_k \htmlClass{c-beta}{\beta_{ik}}\,\htmlClass{c-prem}{\lambda_k}`,
    legend: [['c-beta', 'sensitivity to factor k'], ['c-prem', 'premium of factor k']],
    story: [
      ['ap-apt', '<path d="M60 8 V56 M20 20 H100 M20 20 L10 40 H30 Z M100 20 L90 40 H110 Z" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="14" r="6" fill="var(--hero-accent)"/>', 'No arbitrage', 'Same risk, same return'],
      ['ap-cmp', '<circle cx="34" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="80" cy="18" r="9" fill="currentColor"/><circle cx="98" cy="40" r="9" fill="var(--hero-accent)"/><circle cx="72" cy="46" r="9" fill="currentColor" opacity=".6"/>', 'APT and CAPM', 'One factor or several?'],
      ['ap-mod', '<rect x="10" y="12" width="28" height="42" rx="4" fill="currentColor"/><rect x="46" y="12" width="28" height="42" rx="4" fill="var(--hero-accent)"/><rect x="82" y="12" width="28" height="42" rx="4" fill="currentColor" opacity=".6"/>', 'Three kinds of models', 'Macro, fundamental, statistical'],
      ['ap-hed', '<path d="M12 20 C30 4 44 40 62 22 S96 14 108 24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M12 44 C30 60 44 24 62 42 S96 50 108 40" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Hedging', 'Factor by factor'],
    ],
    secs: [
      ['ap-theory', '0. Theory', 'Many sources of risk', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Factor</b><p>Common cause that moves many securities, for example inflation.</p></div>
<div><b>Factor sensitivity (loading)</b><p>How strongly a security reacts to a factor.</p></div>
<div><b>Factor premium</b><p>Extra expected return per unit of sensitivity.</p></div>
<div><b>Surprise</b><p>Actual minus expected value of a factor.</p></div>
<div><b>Arbitrage</b><p>Profit without capital and without risk.</p></div>
<div><b>Factor portfolio</b><p>Portfolio with sensitivity 1 to one factor and 0 to all others.</p></div>
<div><b>Specific (idiosyncratic) risk</b><p>Part explained by no factor.</p></div>
<div><b>Zero-beta portfolio</b><p>No sensitivity to any factor; earns the risk-free rate.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1976 Stephen Ross published the arbitrage pricing theory. A year later Richard Roll demonstrated that the CAPM strictly speaking cannot be tested, because nobody knows the true market portfolio. Together with Nai-Fu Chen the two looked for factors in economic data in 1986. In 1993 Eugene Fama and Kenneth French took the opposite path: they looked at which <b>companies</b> had earned more and turned size and value into factors. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: same sensitivities, same expected return</h3>
<p>If two well-diversified portfolios react identically to all factors, they are the same thing with different labels. If one earned more, one could buy it, sell the other short and earn money without capital and without risk. The mere possibility of this trade forces prices into line. Everything else, including the linear formula, follows.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Returns follow a factor model.</b> Relationships are linear. Options and crises violate this.</p>
<p><b>2. There are enough securities to diversify specific risk away.</b> The formula therefore holds exactly only for broad portfolios, approximately for single securities.</p>
<p><b>3. Well-diversified portfolios offer no arbitrage.</b> Costs and limits on short selling leave room for deviations.</p>
<p><b>4. What is NOT assumed:</b> normal distributions, mean-variance preferences, equal expectations, or a known market portfolio. That is the great advantage compared with the CAPM.</p>
</div>`],
      ['ap-apt', '1. No arbitrage', 'Same risk, same return', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Realised return</span>$$R_i = E(R_i) + \beta_{i1}[I_1 - E(I_1)] + \dots + \beta_{iK}[I_K - E(I_K)] + e_i$$</div></div>
<viz vizDecomp>
<viz vizArb>
<viz vizDiv>`],
      ['ap-cmp', '2. APT and CAPM', 'One factor or several?', T`
<table class="t"><thead><tr><th></th><th>CAPM</th><th>APT</th></tr></thead><tbody>
<tr><td>Basis</td><td>equilibrium: everyone optimises</td><td>absence of arbitrage: a few arbitrageurs suffice</td></tr>
<tr><td>Factors</td><td>one, the market portfolio</td><td>several, not named by the theory</td></tr>
<tr><td>Distribution, preferences</td><td>mean and variance</td><td>no restriction</td></tr>
<tr><td>Holds for</td><td>every security</td><td>diversified portfolios, approximately for others</td></tr>
<tr><td>Main weakness</td><td>market portfolio unobservable, poor empirical fit</td><td>does not say which factors and how many</td></tr>
</tbody></table>
<p>The CAPM can be regarded as a special case with a single factor. The weakness of the APT is simultaneously a temptation: whoever tries hundreds of factors will always find some that “worked” in the past.</p>
<viz vizFF>`],
      ['ap-mod', '3. Three kinds of models', 'Macro, fundamental, statistical', T`
<table class="t"><thead><tr><th>Kind</th><th>Factors</th><th>Advantage</th><th>Disadvantage</th></tr></thead><tbody>
<tr><td><b>Macroeconomic</b></td><td>production, inflation, term spread, credit spread</td><td>understandable, suitable for scenarios</td><td>data rare and late, low explanatory power</td></tr>
<tr><td><b>Fundamental</b></td><td>size, value, profitability, investment, momentum, industry</td><td>high explanatory power, daily data</td><td>economic reason disputed</td></tr>
<tr><td><b>Statistical</b></td><td>principal components</td><td>fits the data best</td><td>nameless, unstable</td></tr>
</tbody></table>
<h3>The Fama–French family</h3>
<table class="t"><thead><tr><th>Factor</th><th>Long</th><th>Short</th></tr></thead><tbody>
<tr><td>Market</td><td>market index</td><td>risk-free rate</td></tr>
<tr><td>SMB</td><td>small companies</td><td>big companies</td></tr>
<tr><td>HML</td><td>high book-to-market ratio (value)</td><td>low (growth)</td></tr>
<tr><td>RMW (2015)</td><td>robust profitability</td><td>weak profitability</td></tr>
<tr><td>CMA (2015)</td><td>conservative investment</td><td>aggressive investment</td></tr>
<tr><td>Momentum (Carhart 1997)</td><td>winners of the past year</td><td>losers</td></tr>
</tbody></table>
<p>In their own tests the value factor became largely superfluous once profitability and investment had been added; at the same time it is correlated with the investment factor.</p>
<viz vizType>
<viz vizPca>
<viz vizCount>
<p>Further reading from the investor’s point of view: <a href="#/cfa2pm/factors">Using Multifactor Models</a>, <a href="#/frm2im/factors">Factors</a>.</p>`],
      ['ap-hed', '4. Hedging', 'Factor by factor', T`
<viz vizHedge>
<h3>What stands in the way?</h3>
<viz vizReb>
<ul>
<li><b>Model error:</b> a factor is missing, or the relationship is not linear.</li>
<li><b>Estimation error:</b> sensitivities come from the past.</li>
<li><b>Instability:</b> in crises factors that were independent move together. In August 2007 many equity funds held the same factor positions; when one was liquidated, all lost at once.</li>
<li><b>Implementation:</b> factor portfolios contain hundreds of long and short positions; borrowing shares costs money.</li>
</ul>`],
      ['ap-prac', 'In practice', 'A risk report by factors', T`
<ol class="steps">
<li><b>Choose factors</b><span class="who">risk</span><p>As few as necessary, each with an economic reason that can be explained in one sentence.</p></li>
<li><b>Estimate</b><span class="who">quant</span><p>Regression per security with one to five years of data; recent data weigh more.</p></li>
<li><b>Examine residuals</b><span class="who">validation</span><p>Are they still correlated? Then a factor is missing.</p></li>
<li><b>Aggregate</b><span class="who">risk</span><p>Sensitivities of the portfolio = weighted averages.</p></li>
<li><b>Compare</b><span class="who">portfolio manager</span><p>Which exposures are intended? The rest is accidental and should be hedged.</p></li>
<li><b>Hedge</b><span class="who">trading</span><p>With index and sector futures or factor funds.</p></li>
<li><b>Stress</b><span class="who">risk</span><p>Factors against us, all at once, by the size of the worst month in history.</p></li>
<li><b>Look back</b><span class="who">risk</span><p>How much of the actual return did the factors explain? If the unexplained share rises, the model ages.</p></li>
</ol>`],
    ],
    viz: { vizDecomp, vizArb, vizDiv, vizFF, vizType, vizPca, vizCount, vizHedge, vizReb },
    qa: [
      ['State the assumptions of the APT and explain what makes it more general than the CAPM.', 'Returns can be described by a linear factor model; there are enough securities to eliminate specific risk; and well-diversified portfolios offer no arbitrage opportunities. Neither normal distributions nor mean-variance preferences nor identical expectations are required, and the unobservable market portfolio is not needed. In addition several sources of risk are allowed. The price is that the theory does not name the factors.', ['three assumptions', 'not needed', 'factors unnamed']],
      ['Show with a short argument why two diversified portfolios with the same sensitivities must have the same expected return.', 'Suppose one had a higher return. One buys it and sells the other short for the same amount: no own money is needed. As the sensitivities cancel, the position has no factor risk, and specific risk is negligible owing to diversification. The difference in return would be a certain profit. Many would exploit it, raising the price of the first portfolio and depressing the second until the difference vanishes.', ['long and short', 'no capital, no risk', 'prices adjust']],
      ['Compare macroeconomic, fundamental and statistical factor models.', 'Macroeconomic models use surprises in economic data; they are easy to interpret and useful for scenarios but explain little. Fundamental models use company characteristics such as size and value; they explain more and use daily data, yet the reason for the premiums is disputed. Statistical models extract principal components; they fit best but their factors have no names and may change from period to period.', ['interpretation', 'explanatory power', 'stability']],
      ['How can a factor model be used for hedging, and which risks remain?', 'The portfolio’s sensitivities are calculated as weighted averages. For each unwanted factor one takes an opposite position in the corresponding factor portfolio. Exposures on which one has an opinion can be left open. What remains is specific risk, errors in the model and in the estimates, changes of the sensitivities over time and the costs of regular adjustment.', ['opposite factor positions', 'selective', 'residual and model risk']],
      ['A fund reports a CAPM alpha of 3%. Why might this say nothing about skill?', 'Size, value or momentum premiums may be hidden in it. If the fund holds mainly small value shares, it earns their premiums, which the CAPM knows nothing about and therefore books as alpha. A regression with further factors shows how much remains. Furthermore the estimate may be statistically insignificant, and costs must be deducted.', ['hidden factors', 'multifactor regression', 'significance']],
    ],
    probs: [
      ['Realised return (3 points)', 'Expected return 0.8%. Sensitivities: production 1.4, inflation −0.8. Production grew by 2% instead of 1%, inflation was 0.5% higher than forecast, company event −2%. Return?', [
        ['Production', T`$$1.4\cdot 1\% = 1.4\%$$`],
        ['Inflation', T`$$-0.8\cdot 0.5\% = -0.4\%$$`],
        ['Total', T`$$0.8 + 1.4 - 0.4 - 2.0 = -0.2\%$$`]]],
      ['Arbitrage (3 points)', 'Risk-free rate 3%, factor premium 5%. Diversified portfolio X has sensitivity 1 and an expected return of 10%. Describe the arbitrage with 100 million.', [
        ['Fair', T`$$3 + 5 = 8\%$$`],
        ['Trade', 'Buy X, sell short a portfolio with sensitivity 1 and a return of 8%.'],
        ['Profit', T`$$100\cdot 2\% = 2\ \text{million, no capital, no factor risk}$$`]]],
      ['Three factors (3 points)', 'Fund: 12%; risk-free rate 3%; sensitivities 1.05 (market premium 6%), 0.6 (SMB 2%), 0.4 (HML 3%). CAPM alpha and three-factor alpha?', [
        ['CAPM', T`$$12 - 3 - 6.3 = 2.7\%$$`],
        ['Three factors', T`$$2.7 - 1.2 - 1.2 = 0.3\%$$`]]],
      ['Hedge (3 points)', 'Portfolio of 200 million with sensitivities 1.2 and 0.5; factor volatilities 16% and 10%, uncorrelated; specific 4%. Volatility before and after hedging factor 1 only? Position?', [
        ['Before', T`$$\sqrt{19.2^2 + 5^2 + 4^2} = 20.2\%$$`],
        ['Position', T`$$-1.2\cdot 200 = -240\ \text{million}$$`],
        ['After', T`$$\sqrt{25 + 16} = 6.4\%$$`]]],
      ['Number of parameters (2 points)', '500 securities, 9 factors. How many parameters with a full covariance matrix and with a factor model?', [
        ['Full', T`$$500\cdot 501/2 = 125{,}250$$`],
        ['Factors', T`$$4{,}500 + 45 + 500 = 5{,}045$$`]]],
    ],
    mcq: [
      ['Which of these is an assumption of the APT?', ['no arbitrage among well-diversified portfolios', 'normally distributed returns', 'identical expectations of all investors', 'a known market portfolio'], 0, 'The APT only needs a factor structure, many securities and no arbitrage. The other three are assumptions of the CAPM.'],
      ['Expected return 1%, sensitivity to interest rates −2. Rates were expected to rise by 0.5% and rise by 0.75%. Without other effects the return is:', ['0.5%', '−0.5%', '1.5%', '1.0%'], 0, '1% − 2 · 0.25%.'],
      ['Risk-free rate 2%; sensitivities 0.8 and 1.5; premiums 4% and 2%. The expected return is:', ['8.2%', '6.2%', '10.6%', '7.4%'], 0, '2 + 3.2 + 3.0.'],
      ['The SMB factor is:', ['return of small minus big companies', 'return of value minus growth companies', 'return of stable minus volatile companies', 'return of short minus long bonds'], 0, 'Small minus big: small companies bought, large ones sold. HML compares value with growth.'],
      ['Which two factors did Fama and French add in 2015?', ['profitability and investment', 'momentum and liquidity', 'inflation and growth', 'quality and carry'], 0, 'RMW (robust minus weak profitability) and CMA (conservative minus aggressive investment). Momentum was added by Carhart in 1997.'],
      ['The main disadvantage of statistical factor models:', ['the factors have no clear economic meaning', 'they explain the least of the variance', 'they need macroeconomic data', 'they cannot use daily data'], 0, 'They are calculated from returns only. They explain the variance best, but nobody can say what the second component stands for.'],
      ['After hedging all factor exposures a portfolio still contains:', ['specific risk', 'market risk only', 'no risk', 'only inflation risk'], 0, 'Factor hedges remove what many securities have in common. The peculiarities of individual companies remain and disappear only through diversification.'],
      ['The residuals of a two-factor model are strongly correlated with one another. This suggests:', ['a factor is missing', 'the portfolio is too large', 'arbitrage is impossible', 'the premiums are zero'], 0, 'Residuals should be independent of each other. If they move together, they still have a common cause.'],
      ['For 1,000 securities and 5 factors a factor model needs about:', ['6,000 parameters', '500,000 parameters', '1,005 parameters', '25 parameters'], 0, '5,000 + 15 + 1,000.'],
      ['Which statement about the relationship of CAPM and APT is correct?', ['The CAPM resembles an APT with the market as the only factor.', 'The APT is a special case of the CAPM.', 'Both name all relevant factors.', 'Both require mean-variance preferences.'], 0, 'Both explain returns by betas and premiums. The CAPM names one factor, the APT leaves number and names open.'],
      ['A manager has a CAPM alpha of 4% and an alpha of zero in a model with size and value. The most likely explanation:', ['the fund earns known factor premiums', 'the manager has exceptional skill', 'the market premium is negative', 'the fund has no market risk'], 0, 'Under the CAPM everything beyond the market counts as skill. With size and value nothing remains of it.'],
      ['Hedging very frequently:', ['lowers tracking of unwanted risk but raises costs', 'removes model risk', 'eliminates specific risk', 'is always optimal'], 0, 'Betas change constantly, so adjustments keep exposures close to zero. Every trade costs money, and model risk remains.'],
    ],
    sum: {
      formulas: [['realised return', T`$E(R_i) + \sum\beta_{ik}[I_k - E(I_k)] + e_i$`, 'only surprises count'], ['expected return', T`$r + \sum\beta_{ik}\lambda_k$`, 'APT'], ['three factors', T`$\beta_M(R_M - r) + \beta_S\,SMB + \beta_H\,HML$`, 'excess return'], ['hedge', T`$-\beta_{Pk}\cdot V$`, 'position in factor portfolio k']],
      mistakes: [['Use the actual value of the factor.', 'Use actual minus expected.'], ['The APT names the factors.', 'It does not.'], ['CAPM alpha = skill.', 'It may be a factor premium.'], ['Hedging factors removes all risk.', 'Specific and model risk remain.']],
      terms: [['factor loading', 'sensitivity'], ['SMB, HML', 'size and value factors'], ['RMW, CMA', 'profitability and investment'], ['principal components', 'uncorrelated statistical factors'], ['factor portfolio', 'sensitivity 1 to one factor only'], ['zero-beta portfolio', 'no factor exposure']],
      goals: [['APT, equation and assumptions', 'Parts 0 and 1, T1, T2, P1'], ['Compare APT and CAPM', '<a href="#ap-cmp">Part 2</a>'], ['Inputs and types of factor models', '<a href="#ap-mod">Part 3</a>, T3, P5'], ['Expected return with several factors', 'P1, P3'], ['Hedging with factors', '<a href="#ap-hed">Part 4</a>, T4, P4'], ['Fama–French models', 'Parts 2 and 3, T5, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fd/mpt">Modern Portfolio Theory and the CAPM</a>. Next: <a href="#/frm1fd/data">Risk Data Aggregation and Reporting</a>.',
    },
    defs: { ERi: ['Expected return', ''], r: ['Risk-free rate', ''], bk: ['Sensitivity to factor k', ''], lk: ['Premium of factor k', ''], I: ['Actual value of the factor', ''], e: ['Specific return', 'explained by no factor'], SMB: ['Small minus big', ''], HML: ['High minus low', 'book-to-market ratio'], V: ['Portfolio value', ''] },
    symbols: [['E(R_i)', 'ERi'], ['r', 'r'], [T`\beta_{ik}`, 'bk'], [T`\lambda_k`, 'lk'], ['I_1', 'I'], ['I_k', 'I'], ['e_i', 'e'], ['SMB', 'SMB'], ['HML', 'HML'], ['V', 'V']],
    terms: [['short selling', 'Selling borrowed securities in order to buy them back later.'], ['term spread', 'Difference between long-term and short-term interest rates.'], ['credit spread', 'Extra yield of risky bonds.'], ['book-to-market ratio', 'Book value of equity divided by its market value.'], ['residuals', 'Part of the return that the model does not explain.']],
  });
})();
