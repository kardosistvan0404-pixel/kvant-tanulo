/* FRM Part I · Valuation and Risk Models · Measures of Financial Risk
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const qn = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (normCdf(m) < p) a = m; else b = m; } return (a + b) / 2; }, phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  function vizFront(root) {
    const f = frame(root, 'Efficient frontier with two assets and a riskless one', 'A: mean 5%, volatility 12%. B: mean 9%, volatility 22%. Riskless: 3%.');
    const r = slider(f.ctr, { label: 'Correlation', min: -0.9, max: 0.95, step: 0.05, value: 0.2, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Share of B', min: 0, max: 1, step: 0.01, value: 0.5, format: p0 }, upd);
    function upd() {
      const m = x => 0.05 * (1 - x) + 0.09 * x, s = x => Math.sqrt((0.12 * (1 - x)) ** 2 + (0.22 * x) ** 2 + 2 * r.value * x * (1 - x) * 0.12 * 0.22), X = linspace(0, 1, 100), sh = x => (m(x) - 0.03) / s(x), T0 = X.reduce((a, b) => sh(b) > sh(a) ? b : a), v = X.reduce((a, b) => s(b) < s(a) ? b : a);
      draw(f.plot, { height: 230, x: { domain: [0, 0.26], label: 'Standard deviation', format: p0 }, y: { domain: [0.02, 0.11], label: 'Expected return', format: p0 }, legend: [{ label: 'risky portfolios', color: C1 }, { label: 'with the riskless asset', color: C4 }], series: [{ type: 'line', data: X.map(x => [s(x), m(x)]), color: C1, width: 3 }, { type: 'line', data: [[0, 0.03], [0.26, Math.min(0.11, 0.03 + 0.26 * sh(T0))]], color: C4, width: 2.4 }, { type: 'points', data: [[s(w.value), m(w.value)]], color: C2, r: 7 }, { type: 'points', data: [[s(T0), m(T0)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Your mix: mean <b>${p2(m(w.value))}</b>, volatility <b>${p2(s(w.value))}</b></span><span>Lowest volatility at <b>${p0(v)}</b> B</span><span>Tangency portfolio: <b>${p0(T0)}</b> B</span>`;
      explain(f.calc, [
        ['Mean:', T`${F(1 - w.value, 2)}\cdot 5\% + ${F(w.value, 2)}\cdot 9\% = ${P(m(w.value), 2)}`],
        ['Volatility:', T`\sqrt{(${F(1 - w.value, 2)}\cdot 0.12)^2 + (${F(w.value, 2)}\cdot 0.22)^2 + 2\cdot ${FP(r.value, 2)}\cdot ${F(1 - w.value, 2)}\cdot ${F(w.value, 2)}\cdot 0.12\cdot 0.22} = ${P(s(w.value), 2)}`],
        ['Below the minimum-variance portfolio nobody chooses: for the same risk there is more return above it.', null],
      ]);
    }
    upd();
  }

  function vizTail(root) {
    const f = frame(root, 'Normal distribution and reality', 'Student distribution with the same standard deviation: fewer medium days, more quiet and more extreme ones.');
    const n = slider(f.ctr, { label: 'Degrees of freedom (small = fat tails)', min: 3, max: 30, step: 1, value: 4, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Loss in standard deviations', min: 1, max: 7, step: 0.25, value: 4, format: n2 }, upd);
    function upd() {
      const c = Math.sqrt(n.value / (n.value - 2)), t = x => tPdf(x * c, n.value) * c, X = linspace(-6, 6, 160), a = normCdf(-k.value), b = tCdf(-k.value * c, n.value), y = p => 1 / (252 * p), yr = v => v > 1000 ? n0(v) + ' years' : v >= 1 ? n1(v) + ' years' : n0(v * 252) + ' trading days';
      draw(f.plot, { height: 210, x: { domain: [-6, 6], label: 'Standard deviations', format: n0 }, y: { domain: [0, Math.max(...X.map(t)) * 1.1], label: 'Density', format: n1 }, legend: [{ label: 'normal', color: MUTED }, { label: 'fat tails', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, phi(x)]), color: MUTED, width: 2.4 }, { type: 'line', data: X.map(x => [x, t(x)]), color: C1, width: 3 }, { type: 'vline', value: -Math.min(6, k.value), color: C2 }] });
      f.out.innerHTML = `<span>Once every <b>${yr(y(a))}</b> (normal)</span><span>Once every <b>${yr(y(b))}</b> (fat tails)</span><span>Factor <b>${n0(b / a)}</b></span>`;
      explain(f.calc, [
        ['Normal:', T`N(-${F(k.value, 2)}) = ${F(a * 1e6, 2)}\cdot 10^{-6}`],
        ['Waiting time with 252 trading days a year:', T`\frac{1}{252\cdot p}`],
        ['Daily returns of share indices behave roughly like a Student distribution with three to five degrees of freedom. For many years’ returns the difference is smaller.', null],
      ]);
    }
    upd();
  }

  function vizEs(root) {
    const f = frame(root, 'VaR asks where the tail begins, ES how it continues', 'Normally distributed profit, loss shown to the right.');
    const m = slider(f.ctr, { label: 'Expected profit (million)', min: -5, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation (million)', min: 1, max: 30, step: 0.5, value: 10, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Confidence', min: 0.9, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Days', min: 1, max: 20, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const z = qn(c.value), M = m.value * t.value, S = s.value * Math.sqrt(t.value), v = z * S - M, e = S * phi(z) / (1 - c.value) - M, X = linspace(-M - 4 * S, -M + 4 * S, 160), g = x => phi((x + M) / S) / S;
      draw(f.plot, { height: 210, x: { domain: [X[0], X[160]], label: 'Loss (million)', format: n0 }, y: { domain: [0, g(-M) * 1.1], label: 'Density', format: n2 }, series: [{ type: 'area', data: X.filter(x => x >= v).map(x => [x, g(x)]), color: C2 }, { type: 'line', data: X.map(x => [x, g(x)]), color: C1, width: 3 }, { type: 'vline', value: v, color: C2 }, { type: 'vline', value: e, color: C4 }] });
      f.out.innerHTML = `<span>VaR: <b>${n2(v)} million</b></span><span>ES: <b>${n2(e)} million</b></span><span>Ratio: <b>${v > 0 ? n2(e / v) : '–'}</b></span>`;
      explain(f.calc, [
        ['VaR:', T`-\mu + \sigma z = -${FP(M, 1)} + ${F(S, 2)}\cdot ${F(z, 3)} = ${F(v, 2)}`],
        ['ES:', T`-\mu + \sigma\,\frac{e^{-z^2/2}}{(1-X)\sqrt{2\pi}} = -${FP(M, 1)} + ${F(S, 2)}\cdot ${F(phi(z) / (1 - c.value), 3)} = ${F(e, 2)}`],
        ['With independent daily results, the mean grows with time and the standard deviation with its square root. With a mean near zero, VaR grows with √T.', null],
      ]);
    }
    upd();
  }

  function vizCoh(root) {
    const f = frame(root, 'Why VaR is not coherent', 'Two independent loans. Each loses 10 million with probability p, otherwise it earns 0.2 million.');
    const p = slider(f.ctr, { label: 'Default probability', min: 0.001, max: 0.03, step: 0.001, value: 0.009, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Confidence', min: 0.95, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    const VE = (D, a) => { let u = 0, v = null, e = 0; const al = 1 - a; for (const [l, q] of D) { if (v === null && u + q > al + 1e-12) v = l; const k = Math.min(q, Math.max(0, al - u)); e += k * l; u += q; } return [v, e / al]; };
    function upd() {
      const q = p.value, A = VE([[10, q], [-0.2, 1 - q]], c.value), B = VE([[20, q * q], [9.8, 2 * q * (1 - q)], [-0.4, (1 - q) ** 2]], c.value);
      f.plot.innerHTML = table(['', 'VaR (million)', 'ES (million)'], [['Loan 1', n2(A[0]), n2(A[1])], ['Loan 2', n2(A[0]), n2(A[1])], ['Sum', n2(2 * A[0]), n2(2 * A[1])], ['Portfolio of both', n2(B[0]), n2(B[1])]], [3]);
      f.out.innerHTML = `<span>VaR: diversification <b>${B[0] > 2 * A[0] + 1e-9 ? 'appears harmful: subadditivity violated' : 'not punished here'}</b></span><span>ES: portfolio <b>${n2(2 * A[1] - B[1])}</b> below the sum</span>`;
      explain(f.calc, [
        ['Portfolio distribution:', T`P(20) = ${F(q, 3)}^2 = ${F(q * q, 6)},\quad P(9.8) = 2\cdot ${F(q, 3)}\cdot ${F(1 - q, 3)} = ${F(2 * q * (1 - q), 5)}`],
        ['ES of a single loan = average loss in the worst', T`${P(1 - c.value, 1)}: \quad ${F(A[1], 2)}`],
        [`With one loan the probability of default ${q < 1 - c.value ? 'is below' : 'is not below'} the tail of ${p1(1 - c.value)}; VaR therefore ${q < 1 - c.value ? 'does not see the loss at all' : 'sees the loss'}.`, null],
      ]);
    }
    upd();
  }

  function vizSpec(root) {
    const f = frame(root, 'Spectral risk measures: weights in the tail', 'Each percentile of the loss gets a weight. Coherent if the weights never fall as losses rise.');
    let k = 'ES'; ['VaR', 'ES', 'Exponential'].forEach(n => button(f, n, () => { k = n; upd(); }));
    const c = slider(f.ctr, { label: 'Confidence (VaR, ES)', min: 0.8, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const g = slider(f.ctr, { label: 'γ of the exponential weighting (small = cautious)', min: 0.02, max: 0.5, step: 0.02, value: 0.1, format: n2 }, upd);
    function upd() {
      const w = u => k === 'VaR' ? (Math.abs(u - c.value) < 0.004 ? 125 : 0) : k === 'ES' ? (u > c.value ? 1 / (1 - c.value) : 0) : Math.exp(-(1 - u) / g.value) / (g.value * (1 - Math.exp(-1 / g.value))), X = linspace(0, 1, 400), M = Math.max(...X.map(w)); let v = 0; for (let i = 0; i < 20000; i++) { const u = (i + 0.5) / 20000; if (k !== 'VaR') v += w(u) * qn1(u) / 20000; } if (k === 'VaR') v = qn(c.value);
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Percentile of the loss', format: p0 }, y: { domain: [0, M * 1.1], label: 'Weight', format: n0 }, series: [{ type: 'line', data: X.map(u => [u, w(u)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Risk with standard normal losses: <b>${n3(v)}</b> standard deviations</span><span><b>${k === 'VaR' ? 'Not coherent: weight falls to zero beyond the VaR' : 'Coherent'}</b></span>`;
      explain(f.calc, [
        ['Risk measure = weighted average of the quantiles', T`\int_0^1 w(u)\,q_u\,du`],
        ['VaR puts everything on a single percentile, ES the same weight on all beyond, the exponential one rising weights up to the worst case.', null],
      ]);
    }
    const tab = linspace(0.0005, 0.9995, 999).map(qn), qn1 = u => tab[Math.max(0, Math.min(999, Math.round((u - 0.0005) / 0.999 * 999)))];
    upd();
  }

  const vizCase = root => caseLab(root, 'Which property is meant?', 'Properties of a coherent risk measure.', [
    ['Doubling all positions doubles the risk.', 0, 'Part 4', ''], ['Adding 5 million in cash reduces the risk by 5 million.', 1, 'Part 4', ''], ['If one portfolio does worse in every state of the world, its risk must be greater.', 2, 'Part 4', ''], ['A merger does not create additional risk.', 3, 'Part 4', ''], ['VaR violates only this one.', 3, 'Part 4', ''],
  ], ['Homogeneity', 'Translation invariance', 'Monotonicity', 'Subadditivity']);

  KT.chapter({
    id: 'frm1vrm/measures', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 1',
    title: 'Measures of Financial Risk',
    lead: 'How much can go wrong? Three generations of answers: Markowitz measured fluctuation, J.P. Morgan the loss that is not exceeded on 99 out of 100 days, and today’s regulator asks for the average of the days on which it is exceeded. This chapter shows what each of the three sees, and what it overlooks.',
    tex: T`\htmlClass{c-beta}{VaR_X} = \text{loss at percentile } X \qquad \htmlClass{c-prem}{ES_X} = E(L \mid L \gt VaR_X)`,
    legend: [['c-beta', 'where the tail begins'], ['c-prem', 'how bad it is on average then']],
    story: [
      ['ms-mv', '<path d="M34 52 C10 36 40 12 108 8" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="25" cy="34" r="6" fill="var(--hero-accent)"/><path d="M12 54 V8 M12 54 H110" stroke="currentColor" stroke-width="3"/>', 'Mean and variance', 'The efficient frontier'],
      ['ms-var', '<path d="M8 54 C36 54 40 10 60 10 C80 10 84 54 112 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M84 6 V56" stroke="var(--hero-accent)" stroke-width="5"/>', 'Value at risk', 'A border, no more'],
      ['ms-es', '<path d="M8 54 C36 54 40 10 60 10 C80 10 84 54 112 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M80 36 C86 48 92 54 112 54 H80 Z" fill="var(--hero-accent)"/>', 'Expected shortfall', 'The average beyond'],
      ['ms-coh', '<circle cx="40" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="66" cy="32" r="18" fill="none" stroke="currentColor" stroke-width="5"/><path d="M92 22 L112 32 L92 42" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Coherence', 'Together never riskier'],
    ],
    secs: [
      ['ms-theory', '0. Theory', 'Three generations of risk measures', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Volatility</b><p>Standard deviation of returns.</p></div>
<div><b>Loss distribution</b><p>All possible losses with their probabilities; gains are negative losses.</p></div>
<div><b>Confidence level X</b><p>Probability that VaR is not exceeded.</p></div>
<div><b>Holding period</b><p>Time over which the loss is measured.</p></div>
<div><b>Quantile</b><p>Value below which a given share of outcomes lies.</p></div>
<div><b>Fat tails</b><p>Extreme values more frequent than under the normal distribution.</p></div>
<div><b>Expected shortfall</b><p>Average loss if VaR is exceeded.</p></div>
<div><b>Coherent</b><p>Fulfils four plausible requirements.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1989 Dennis Weatherstone, head of J.P. Morgan, is said to have demanded a one-page report every day at 4:15 p.m.: how much could the bank lose by tomorrow? The answer was VaR, which the bank published in 1994 as RiskMetrics. In 1999 Artzner, Delbaen, Eber and Heath formulated four axioms and showed that VaR violates one. Since the revision of the Basel trading book rules the regulator uses expected shortfall at 97.5%. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: summarise a distribution in one number</h3>
<p>Every number leaves something out. Volatility does not distinguish between gains and losses, VaR ignores what lies beyond the border, ES ignores how the worst days are distributed. Therefore one uses several.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Normal distribution.</b> In that case mean and variance suffice for everything. With fat tails they do not.</p>
<p><b>2. The portfolio remains unchanged</b> during the holding period. In a crisis one trades, or would like to and cannot.</p>
<p><b>3. The past resembles the future.</b> Parameters come from data.</p>
</div>`],
      ['ms-mv', '1. Mean and variance', 'The efficient frontier', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Mean</span>$$\mu_P = \sum_i w_i\mu_i$$</div><div class="fcard"><span class="flabel">Variance</span>$$\sigma_P^2 = \sum_i\sum_j \rho_{ij}w_iw_j\sigma_i\sigma_j$$</div></div>
<viz vizFront>
<p>With borrowing and lending at the riskless rate every investor holds the same risky portfolio, the one touched by the line. Derivation: <a href="#/frm1fd/mpt">Modern portfolio theory</a>.</p>
<viz vizTail>
<table class="t"><thead><tr><th>Property</th><th>Normal</th><th>Real returns</th></tr></thead><tbody>
<tr><td>Skewness</td><td>0</td><td>mostly negative for share indices: crashes are sharper than rallies</td></tr>
<tr><td>Kurtosis</td><td>3</td><td>considerably more, above all daily</td></tr>
<tr><td>Volatility</td><td>constant</td><td>calm and turbulent periods alternate</td></tr>
</tbody></table>`],
      ['ms-var', '2. Value at risk', 'A border, no more', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Normal distribution</span>$$VaR = -\mu + \sigma\,N^{-1}(X)$$</div><div class="fcard"><span class="flabel">T days, mean about zero</span>$$VaR_T = \sqrt{T}\;VaR_1$$</div></div>
<table class="t"><thead><tr><th>Choice</th><th>Considerations</th></tr></thead><tbody>
<tr><td>Confidence</td><td>99% for the market risk of banks, 99.9% for credit and operational risk; the higher, the fewer data and the less testable</td></tr>
<tr><td>Holding period</td><td>time to close the positions: one day for liquid trading, one year for loans</td></tr>
</tbody></table>
<p>Example of discrete outcomes: a project loses 100 with 2%, 50 with 3%, and earns 10 with 95%. VaR at 97%: 50 (the cumulative probability from the worst downwards passes 3% there). At 99%: 100.</p>
<p><b>Limits:</b> VaR says nothing about losses beyond it; it can be manipulated (selling options far out of the money hardly changes it); and it depends strongly on assumptions.</p>`],
      ['ms-es', '3. Expected shortfall', 'The average beyond', T`
<viz vizEs>
<table class="t"><thead><tr><th></th><th>VaR</th><th>ES</th></tr></thead><tbody>
<tr><td>Question</td><td>What loss is not exceeded with X%?</td><td>If it is exceeded, how much is lost on average?</td></tr>
<tr><td>Sees the tail</td><td>no</td><td>yes</td></tr>
<tr><td>Diversification</td><td>may be punished</td><td>is always rewarded</td></tr>
<tr><td>Backtesting</td><td>easy: count exceedances</td><td>more difficult</td></tr>
<tr><td>Estimation error</td><td>smaller</td><td>larger</td></tr>
</tbody></table>
<p>Example above, 97%: ES = (2% · 100 + 1% · 50) / 3% = 83.3.</p>
<p>Under the normal distribution ES at 97.5% (2.338σ) corresponds almost exactly to VaR at 99% (2.326σ). This is how Basel chose the level.</p>`],
      ['ms-coh', '4. Coherence', 'Together never riskier', T`
<table class="t"><thead><tr><th>Property</th><th>Formula</th><th>Meaning</th></tr></thead><tbody>
<tr><td>Monotonicity</td><td>$L_1 \le L_2 \Rightarrow \rho_1 \le \rho_2$</td><td>whoever always loses less has less risk</td></tr>
<tr><td>Translation invariance</td><td>$\rho(L - K) = \rho(L) - K$</td><td>cash reduces risk one for one</td></tr>
<tr><td>Homogeneity</td><td>$\rho(\lambda L) = \lambda\rho(L)$</td><td>twice the portfolio, twice the risk</td></tr>
<tr><td>Subadditivity</td><td>$\rho(L_1+L_2) \le \rho(L_1)+\rho(L_2)$</td><td>merging does not create risk</td></tr>
</tbody></table>
<viz vizCoh>
<viz vizCase>
<viz vizSpec>`],
      ['ms-prac', 'In practice', 'One page a day', T`
<ol class="steps">
<li><b>Freeze positions</b><span class="who">systems</span><p>At close of business, all trading desks.</p></li>
<li><b>Update market data</b><span class="who">market data</span><p>Several thousand risk factors.</p></li>
<li><b>Calculate</b><span class="who">risk control</span><p>VaR 99% for one day, ES 97.5% for ten days.</p></li>
<li><b>Break down</b><span class="who">risk control</span><p>By desk and type of risk; the parts add up to more than the total.</p></li>
<li><b>Compare with limits</b><span class="who">risk control</span><p>Exceeded: message to the desk the same evening.</p></li>
<li><b>Explain the change</b><span class="who">risk manager</span><p>New positions, or more turbulent markets?</p></li>
<li><b>Backtest</b><span class="who">validation</span><p>Was yesterday’s loss larger than VaR?</p></li>
<li><b>Report</b><span class="who">chief risk officer</span><p>One page, including one stress case.</p></li>
</ol>`],
    ],
    viz: { vizFront, vizTail, vizEs, vizCoh, vizCase, vizSpec },
    qa: [
      ['Describe the mean–variance framework and the role of the riskless asset.', 'Investors judge portfolios only by expected return and standard deviation. Because assets are not perfectly correlated, combining them reduces risk; the best combinations form the efficient frontier. With a riskless asset the choice improves: the efficient portfolios lie on the straight line from the riskless rate that touches the frontier. All investors hold this tangency portfolio and differ only in the share they invest in it.', ['mean and standard deviation', 'efficient frontier', 'tangency portfolio']],
      ['Define VaR and explain its limitations.', 'VaR is the loss that will not be exceeded over a holding period with a given probability. It says nothing about how large losses are beyond this border, so portfolios with the same VaR may have quite different tail risks. It is not subadditive, may be manipulated by selling tail risk, and depends on the choice of distribution, data and holding period.', ['loss at X%', 'blind beyond', 'not subadditive']],
      ['Compare VaR and expected shortfall.', 'ES is the average loss given that VaR is exceeded. It takes account of the shape of the tail, is coherent, and gives no incentive to push losses beyond the border. In return, it needs more data, reacts more strongly to single extreme values and is harder to backtest. Under normality both are multiples of the standard deviation.', ['average beyond VaR', 'coherent', 'harder to test']],
      ['Name and explain the four properties of a coherent risk measure.', 'Monotonicity: whoever loses less in every state has less risk. Translation invariance: adding cash K reduces the risk by K. Homogeneity: scaling all positions scales the risk by the same factor. Subadditivity: the risk of a combined portfolio does not exceed the sum of its parts, so diversification is not punished. VaR satisfies the first three but not always the fourth.', ['monotone, cash', 'scale', 'subadditive']],
      ['How do real financial returns differ from the normal distribution, and why does it matter?', 'They have fatter tails, a higher peak and often negative skewness. Extreme losses occur far more frequently: a five-sigma day should occur once in 14,000 years but has been observed several times within a decade. With normal assumptions, VaR and ES at high confidence levels are therefore clearly underestimated.', ['kurtosis > 3, skewness', 'extreme days', 'underestimation at high X']],
    ],
    probs: [
      ['Normal distribution (3 points)', 'Annual result normal with mean 4 million, standard deviation 12 million. VaR and ES at 99%?', [
        ['VaR', T`$$-4 + 12\cdot 2.326 = 23.92$$`],
        ['ES', T`$$-4 + 12\cdot\frac{e^{-2.326^2/2}}{0.01\sqrt{2\pi}} = -4 + 12\cdot 2.665 = 27.98$$`]]],
      ['Discrete outcomes (4 points)', 'A loan loses 60 with probability 1.5%, 25 with 2.5% and earns 3 with 96%. VaR and ES at 98%? VaR at 95%?', [
        ['VaR 98%', T`$$25\ (\text{worst } 2\%:\ 1.5\%\text{ at }60,\ 0.5\%\text{ at }25)$$`],
        ['ES 98%', T`$$\frac{1.5\cdot 60 + 0.5\cdot 25}{2} = 51.25$$`],
        ['VaR 95%', T`$$-3:\ \text{a gain, since only 4\% are losses}$$`]]],
      ['Subadditivity (4 points)', 'Two independent loans: loss 10 with 0.9%, otherwise gain 0.2. VaR and ES at 99% separately and together?', [
        ['Single VaR', T`$$-0.2$$`],
        ['Single ES', T`$$\frac{0.9\cdot 10 - 0.1\cdot 0.2}{1} = 8.98$$`],
        ['Portfolio: probabilities', T`$$20: 0.0081\%;\quad 9.8: 1.7838\%$$`],
        ['Portfolio VaR', T`$$9.8 \gt -0.4:\ \text{violated}$$`],
        ['Portfolio ES', T`$$\frac{0.0081\cdot 20 + 0.9919\cdot 9.8}{1} = 9.88 \lt 17.96$$`]]],
      ['Time (2 points)', 'One-day VaR 99% is 3 million, mean zero, independent. Ten-day VaR 99%? One-day VaR 95%?', [
        ['Ten days', T`$$3\sqrt{10} = 9.49$$`],
        ['95%', T`$$3\cdot\frac{1.645}{2.326} = 2.12$$`]]],
      ['Tangency portfolio (3 points)', 'Tangency portfolio: mean 8%, volatility 15%; riskless rate 3%. An investor accepts 9% volatility. Allocation and expected return?', [
        ['Share', T`$$9/15 = 60\%$$`],
        ['Return', T`$$3\% + 0.6\cdot 5\% = 6\%$$`]]],
    ],
    mcq: [
      ['Ten-day VaR at 99% of 20 million means:', ['with 99% probability no more than 20 million will be lost in ten days', 'the largest possible loss is 20 million', 'on average 20 million are lost', '20 million are lost with 99% probability'], 0, 'It marks a border that is exceeded in 1% of cases. How far it is exceeded then remains open.'],
      ['Which property may VaR violate?', ['subadditivity', 'monotonicity', 'homogeneity', 'translation invariance'], 0, 'With rare large losses the VaR of the portfolio can exceed the sum. The other three always hold.'],
      ['Loss of 80 with 1% and of 40 with 4%, otherwise 0. ES at 95%:', ['48', '40', '60', '80'], 0, '(1% · 80 + 4% · 40) / 5% = 48. The value 40 is the loss at the border.'],
      ['Under a normal distribution with mean zero, ES compared with VaR at the same confidence is:', ['larger', 'smaller', 'the same', 'negative'], 0, 'It averages all losses beyond the border, and these are by definition larger.'],
      ['Adding 5 million in cash reduces a coherent risk measure by 5 million. This is:', ['translation invariance', 'homogeneity', 'monotonicity', 'subadditivity'], 0, 'Every loss becomes smaller by the same amount, and so does the measure.'],
      ['Compared with the normal distribution, daily share returns show:', ['more very small and more very large changes', 'fewer extreme changes', 'more medium changes', 'positive skewness always'], 0, 'The peak is higher and the tails are fatter, at the expense of medium-sized changes.'],
      ['One-day VaR 95% is 1.645 million (normal, mean 0). One-day VaR 99%:', ['2.33 million', '1.73 million', '3.29 million', '5.2 million'], 0, 'The standard deviation is 1 million, multiplied by 2.326.'],
      ['The efficient frontier consists of portfolios that:', ['offer the highest expected return for their risk', 'have the lowest return', 'contain only one asset', 'have no risk'], 0, 'Below it one could obtain more return for the same volatility.'],
      ['A trader sells options far out of the money. The VaR of the desk:', ['may hardly change although tail risk increases', 'must rise strongly', 'becomes zero', 'equals the premium'], 0, 'The loss occurs with a probability smaller than 1 − X and lies beyond the border. ES would register it.'],
      ['A spectral risk measure is coherent if its weights:', ['do not decrease as losses become worse', 'are all equal to one', 'fall with the loss', 'lie on one percentile only'], 0, 'Worse outcomes must count at least as much. VaR gives weight zero to everything beyond its percentile.'],
      ['Independent daily changes, mean zero. The 16-day VaR is what multiple of the one-day VaR?', ['4', '16', '2', '8'], 0, 'Variances add up, therefore the standard deviation grows with the square root of time.'],
      ['When the riskless asset is available, investors with different risk aversion hold:', ['the same risky portfolio in different proportions', 'different risky portfolios', 'only the riskless asset', 'the minimum-variance portfolio'], 0, 'The cautious lend part of their wealth, the bold borrow. The mix of risky assets is the tangency portfolio in both cases.'],
    ],
    sum: {
      formulas: [['VaR, normal', T`$-\mu+\sigma N^{-1}(X)$`, ''], ['ES, normal', T`$-\mu+\sigma\tfrac{e^{-z^2/2}}{(1-X)\sqrt{2\pi}}$`, 'z = N⁻¹(X)'], ['time', T`$VaR_T=\sqrt T\,VaR_1$`, 'mean zero, independent'], ['subadditivity', T`$\rho(L_1+L_2)\le\rho(L_1)+\rho(L_2)$`, 'may fail for VaR']],
      mistakes: [['VaR = largest loss.', 'A border exceeded in 1 − X of cases.'], ['ES at 99% = VaR at 99.5%.', 'ES averages the entire tail.'], ['Parts of VaR add up.', 'Mostly less, sometimes more.'], ['Five sigma never happens.', 'With fat tails it does.']],
      terms: [['tangency portfolio', 'best risky portfolio'], ['spectral measure', 'weighted average of quantiles'], ['kurtosis', 'measure of the tails'], ['quantile', 'percentile'], ['axiom', 'basic requirement']],
      goals: [['Mean–variance, normal versus actual returns', '<a href="#ms-mv">Part 1</a>, T1, T5, P5'], ['VaR: definition, assumptions, limits', '<a href="#ms-var">Part 2</a>, T2, P1, P4'], ['ES, comparison', '<a href="#ms-es">Part 3</a>, T3, P1, P2'], ['Coherence, spectral measures', '<a href="#ms-coh">Part 4</a>, T4, P3']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1fmp/swaps">Swaps</a>. Next: <a href="#/frm1vrm/var">Calculating and Applying VaR</a>.',
    },
    defs: { VaR: ['Value at risk', ''], ES: ['Expected shortfall', ''], X: ['Confidence level', ''], L: ['Loss', ''], mu: ['Expected profit or return', ''], s: ['Standard deviation', ''], w: ['Portfolio weight', ''], rho: ['Correlation, or risk measure in the axioms', ''], T: ['Holding period in days', ''], K: ['Amount of cash', ''] },
    symbols: [['VaR', 'VaR'], ['ES', 'ES'], [T`\mu_P`, 'mu'], [T`\sigma_P`, 's'], ['w_i', 'w'], [T`\rho_{ij}`, 'rho'], ['T', 'T']],
    terms: [['backtest', 'Comparison of forecasts with what later happened.'], ['trading book', 'Positions held for short-term trading.'], ['exceedances', 'Days with a loss above VaR.']],
  });
})();
