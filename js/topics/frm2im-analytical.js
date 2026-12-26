/* FRM Part II · Risk Management and Investment Management · Portfolio Risk: Analytical Methods
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const Z = 1.645;

  function vizVar(root) {
    const f = frame(root, 'Two positions: diversified and undiversified', 'VaR at 95%, normal distribution, one year. Amounts in millions.');
    const a = slider(f.ctr, { label: 'Position A', min: -10, max: 10, step: 0.5, value: 4, format: s1 }, upd);
    const b = slider(f.ctr, { label: 'Position B', min: -10, max: 10, step: 0.5, value: 2, format: s1 }, upd);
    const u = slider(f.ctr, { label: 'Volatility A', min: 0.02, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const v = slider(f.ctr, { label: 'Volatility B', min: 0.02, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const A = a.value * u.value, B = b.value * v.value, g = c => Z * Math.sqrt(Math.max(0, A * A + B * B + 2 * c * A * B)), i = Z * Math.abs(A), j = Z * Math.abs(B);
      draw(f.plot, { height: 180, x: { domain: [-1, 1], label: 'Correlation', format: n1 }, y: { domain: [0, (i + j) * 1.1 + 0.01], label: 'Portfolio VaR', format: n1 }, series: [{ type: 'line', data: linspace(-1, 1, 80).map(c => [c, g(c)]), color: C1, width: 3 }, { type: 'hline', value: i + j, color: C2 }, { type: 'points', data: [[r.value, g(r.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Individual: ${n2(i)} and ${n2(j)}</span><span>Undiversified <b>${n2(i + j)}</b></span><span>Diversified <b>${n2(g(r.value))}</b></span>`;
      explain(f.calc, [['', T`1.645\sqrt{${F(A, 2)}^2 + ${F(B, 2)}^2 + 2\cdot ${FP(r.value, 2)}\cdot ${FP(A, 2)}\cdot ${FP(B, 2)}} = ${F(g(r.value), 2)}`.replace(/(-\d[\d.]*)\^2/g, '($1)^2')], ['Short position in one of them: the curve is reversed. Then high correlation reduces risk.', null]]);
    }
    upd();
  }

  function vizCom(root) {
    const f = frame(root, 'Component, marginal and incremental VaR', 'Three positions, 95%. Which one causes the risk?');
    const S = [['Shares', 5, 0.2], ['Bonds', 8, 0.06], ['Gold', 2, 0.17]], x = S.map((s, i) => slider(f.ctr, { label: s[0] + ' (million)', min: -10, max: 20, step: 0.5, value: s[1], format: s1 }, upd)), C = [[1, 0.1, 0.0], [0.1, 1, 0.15], [0, 0.15, 1]];
    function upd() {
      const w = x.map(s => s.value), Q = S.map((s, i) => S.reduce((t, q, j) => t + w[j] * s[2] * q[2] * C[i][j], 0)), va = Math.max(1e-9, w.reduce((t, q, i) => t + q * Q[i], 0)), sg = Math.sqrt(va), V = Z * sg, M = Q.map(q => Z * q / sg), K = M.map((m, i) => m * w[i]), I = w.map((_, k) => { const y = w.map((q, i) => i === k ? 0 : q); let t = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) t += y[i] * y[j] * S[i][2] * S[j][2] * C[i][j]; return V - Z * Math.sqrt(Math.max(0, t)); });
      f.plot.innerHTML = table(['', 'Amount', 'Individual VaR', 'Marginal VaR', 'Component VaR', 'Share', 'Incremental VaR'], S.map((s, i) => [s[0], s1(w[i]), n2(Z * Math.abs(w[i]) * s[2]), n4(M[i]).replace('-', '−'), n2(K[i]).replace('-', '−'), h0(K[i] / V), s2(I[i])]).concat([['Sum', s1(w.reduce((a, b) => a + b, 0)), n2(w.reduce((a, q, i) => a + Z * Math.abs(q) * S[i][2], 0)), '', `<b>${n2(V)}</b>`, '100%', '']]), [3]);
      f.out.innerHTML = `<span>Portfolio VaR <b>${n2(V)}</b> million</span><span>Largest source: <b>${S[K.indexOf(Math.max(...K))][0]}</b></span>`;
      explain(f.calc, [['Shares:', T`CVaR_1 = \Delta VaR_1\cdot w_1 = ${F(M[0], 4)}\cdot ${FP(w[0], 1)} = ${F(K[0], 2)}`], ['Component VaRs add up exactly to portfolio VaR. Incremental VaR is what disappears if the position is closed completely; it is larger or smaller than the component since correlations change.', null]]);
    }
    upd();
  }

  function vizHed(root) {
    const f = frame(root, 'The best hedge', 'Portfolio of 100 million with 12% volatility. How much of asset B (18%) minimises risk?');
    const r = slider(f.ctr, { label: 'Correlation with the portfolio', min: -0.95, max: 0.95, step: 0.05, value: 0.4, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Volatility of B', min: 0.04, max: 0.5, step: 0.01, value: 0.18, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Position in B (million)', min: -150, max: 150, step: 1, value: 0, format: s0 }, upd);
    function upd() {
      const g = a => Z * Math.sqrt(12 ** 2 + (a * v.value) ** 2 + 2 * r.value * 12 * a * v.value), s = -r.value * 12 / v.value, X = linspace(-150, 150, 120).map(a => [a, g(a)]);
      draw(f.plot, { height: 190, x: { domain: [-150, 150], label: 'Position in B', format: n0 }, y: { domain: [0, Math.max(...X.map(q => q[1])) * 1.05], label: 'VaR', format: n0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: [[Math.max(-150, Math.min(150, s)), g(Math.max(-150, Math.min(150, s)))]], color: C2, r: 7 }, { type: 'points', data: [[x.value, g(x.value)]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>VaR now <b>${n1(g(x.value))}</b></span><span>Best position <b>${s0(s)}</b> with VaR ${n1(g(s))}</span><span>Reduction by at most <b>${p0(1 - Math.sqrt(1 - r.value ** 2))}</b></span>`;
      explain(f.calc, [['', T`a^* = -\rho\,\frac{\sigma_P W}{\sigma_B} = -${FP(r.value, 2)}\cdot\frac{12}{${F(v.value, 2)}} = ${F(s, 0)}`], ['Without correlation there is no hedge: only a correlation of 0.87 halves the risk.', null]]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'From minimum risk to the best portfolio', 'Two assets. Expected excess returns 8% and 5%, volatilities 15% and 12%, correlation adjustable.');
    const w = slider(f.ctr, { label: 'Weight of asset 1', min: 0, max: 1, step: 0.01, value: 0.85, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.5, max: 0.9, step: 0.05, value: 0, format: n2 }, upd);
    function upd() {
      const c = r.value * 0.15 * 0.12, V = q => Math.sqrt(q * q * 0.0225 + (1 - q) ** 2 * 0.0144 + 2 * q * (1 - q) * c), E = q => 0.08 * q + 0.05 * (1 - q), X = linspace(0, 1, 80), sh = X.map(q => E(q) / V(q)), kO = X[sh.indexOf(Math.max(...sh))], mv = X.map(V), kM = X[mv.indexOf(Math.min(...mv))], q = w.value, b1 = (q * 0.0225 + (1 - q) * c) / V(q) ** 2, b2 = ((1 - q) * 0.0144 + q * c) / V(q) ** 2;
      draw(f.plot, { height: 200, x: { domain: [0.05, 0.16], label: 'Volatility', format: p0 }, y: { domain: [0.045, 0.085], label: 'Excess return', format: p1 }, series: [{ type: 'line', data: X.map(z => [V(z), E(z)]), color: C1, width: 3 }, { type: 'points', data: [[V(kM), E(kM)]], color: MUTED, r: 7 }, { type: 'points', data: [[V(kO), E(kO)]], color: C4, r: 7 }, { type: 'points', data: [[V(q), E(q)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Return per beta: asset 1 <b>${b1 > 0.01 ? p1(0.08 / b1) : 'very high'}</b>, asset 2 <b>${b2 > 0.01 ? p1(0.05 / b2) : 'very high (hedge)'}</b></span><span>${Math.abs(q - kO) < 0.02 ? '<b>Equal: optimum</b>' : q > kO ? 'Shift from 1 to 2' : 'Shift from 2 to 1'}</span><span>Sharpe ${n2(E(q) / V(q))}, best ${n2(Math.max(...sh))}</span>`;
      explain(f.calc, [['Grey: least risk (weight ' + p0(kM) + '), yellow: best ratio (' + p0(kO) + ').', null], b1 > 0.01 && b2 > 0.01 ? ['', T`\frac{E_1}{\beta_1} = \frac{8\%}{${F(b1, 2)}} = ${P(0.08 / b1, 1)},\qquad \frac{E_2}{\beta_2} = \frac{5\%}{${F(b2, 2)}} = ${P(0.05 / b2, 1)}`] : ['A beta of zero or below: the asset adds no risk at the margin, so more of it is worthwhile.', null], ['Risk minimum: equal marginal VaRs. Best portfolio: equal ratios of return to marginal VaR.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2im/analytical', level: 'F2',
    kicker: 'FRM Part II · Risk Management and Investment Management · Chapter 5',
    title: 'Portfolio Risk: Analytical Methods',
    lead: 'The board asks: “The fund’s VaR is 15 million. Which position do we have to cut?” The sum of individual VaRs does not answer this, since it is 23. The answer needs a decomposition that adds up exactly. It exists, takes one line of matrix calculation and often points to a position no one had suspected.',
    tex: T`VaR_P = \sum_i \htmlClass{c-beta}{w_i}\cdot\htmlClass{c-prem}{\Delta VaR_i}`,
    legend: [['c-beta', 'position in money'], ['c-prem', 'marginal VaR']],
    story: [
      ['an-div', '<rect x="16" y="14" width="40" height="36" fill="none" stroke="currentColor" stroke-width="5"/><rect x="38" y="14" width="40" height="36" fill="none" stroke="currentColor" stroke-width="5"/><rect x="40" y="16" width="14" height="32" fill="var(--hero-accent)"/><path d="M88 32 H108" stroke="currentColor" stroke-width="5"/>', 'Diversified VaR', 'Less than the sum'],
      ['an-mar', '<path d="M12 54 C40 54 70 40 106 8" fill="none" stroke="currentColor" stroke-width="6"/><path d="M52 50 L98 20" stroke="var(--hero-accent)" stroke-width="5"/>', 'Marginal VaR', 'One more euro'],
      ['an-com', '<circle cx="60" cy="32" r="25" fill="none" stroke="currentColor" stroke-width="6"/><path d="M60 32 V7 M60 32 L82 44 M60 32 L38 44" stroke="currentColor" stroke-width="5"/><circle cx="76" cy="22" r="6" fill="var(--hero-accent)"/>', 'Component VaR', 'Adds up exactly'],
      ['an-opt', '<path d="M100 10 C40 14 30 32 48 54" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="48" cy="30" r="7" fill="var(--hero-accent)"/>', 'Optimisation', 'Risk and return together'],
    ],
    secs: [
      ['an-theory', '0. Theory', 'Risk as a sum', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>VaR</b><p>Loss that is exceeded only with probability of 5% (or 1%).</p></div>
<div><b>Individual VaR</b><p>VaR of one position alone.</p></div>
<div><b>Undiversified VaR</b><p>Sum of individual VaRs.</p></div>
<div><b>Diversified VaR</b><p>VaR of the portfolio with correlations.</p></div>
<div><b>Marginal VaR</b><p>Change when a position is increased by one euro.</p></div>
<div><b>Component VaR</b><p>Contribution of a position; adds up to the total.</p></div>
<div><b>Incremental VaR</b><p>Change through a whole new trade.</p></div>
<div><b>Elliptical distribution</b><p>Family including the normal; VaR is proportional to volatility.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>VaR was invented to give one number to the management every day at 4.15 p.m. Only years later did risk managers use its derivatives to say where the number came from. The mathematics is by Euler and 250 years old. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: double everything, double the risk</h3>
<p>If all positions double, volatility doubles. From this property (homogeneity) it follows that position times marginal risk, summed over all, gives total risk exactly.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Normal (elliptical) returns.</b> Then VaR = factor × volatility.</p>
<p><b>2. Linear positions.</b> Options change their delta; decomposition applies only locally.</p>
<p><b>3. Small changes.</b> Marginal VaR is a tangent. For large trades compute anew.</p>
</div>`],
      ['an-div', '1. Diversified VaR', 'Less than the sum', T`
<viz vizVar>
<div class="fgrid">
<div class="fcard"><span class="flabel">Portfolio</span>$$VaR_P = \alpha\sqrt{x'\Sigma x}$$</div>
<div class="fcard"><span class="flabel">Uncorrelated</span>$$VaR_P=\sqrt{VaR_1^2+VaR_2^2}$$</div>
<div class="fcard"><span class="flabel">Perfectly correlated (all long)</span>$$VaR_P = VaR_1+VaR_2$$</div>
<div class="fcard"><span class="flabel">Equal shares, N positions</span>$$\sigma_P=\sigma\sqrt{\tfrac1N+\left(1-\tfrac1N\right)\rho}$$</div>
</div>
<p>(α: number of standard deviations, x: positions in money, Σ: covariance matrix.)</p>
<p>In crises correlations rise and diversified VaR approaches the undiversified: so report both.</p>`],
      ['an-mar', '2. Marginal VaR', 'One more euro', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Marginal VaR</span>$$\Delta VaR_i = \alpha\frac{\operatorname{cov}(R_i,R_P)}{\sigma_P} = \frac{VaR_P}{W}\beta_i$$</div>
<div class="fcard"><span class="flabel">New trade (approximation)</span>$$\text{Incremental VaR} \approx \Delta VaR\cdot a$$</div>
</div>
<p>Marginal VaR ranks which positions to reduce first. Full recalculation with a new trade is exact, but slow with large portfolios; the approximation is sufficient for trades that are small in relation to the portfolio.</p>
<viz vizHed>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Risk-minimising position</span>$$a^* = -W\,\frac{\sigma_{aP}}{\sigma_a^2} = -W\beta\,\frac{\sigma_P^2}{\sigma_a^2}$$</div></div>`],
      ['an-com', '3. Component VaR', 'Adds up exactly', T`
<viz vizCom>
<div class="fgrid">
<div class="fcard"><span class="flabel">Component VaR</span>$$CVaR_i = \Delta VaR_i\,w_i = VaR_P\,\beta_i\,\frac{w_i}{W}$$</div>
<div class="fcard"><span class="flabel">With individual VaR</span>$$CVaR_i = VaR_i\,\rho_i$$</div>
</div>
<p>Negative component: the position is a hedge. The decomposition may be made by position, factor, trader or country.</p>
<deal dealVar>
<table class="t"><thead><tr><th>Question</th><th>Measure</th></tr></thead><tbody>
<tr><td>How risky alone?</td><td>individual VaR</td></tr>
<tr><td>Which position to trim slightly?</td><td>marginal VaR</td></tr>
<tr><td>Who contributes how much?</td><td>component VaR</td></tr>
<tr><td>What if we sell or buy it completely?</td><td>incremental VaR</td></tr>
</tbody></table>`],
      ['an-opt', '4. Optimisation', 'Risk and return together', T`
<viz vizOpt>
<table class="t"><thead><tr><th>Aim</th><th>Condition</th></tr></thead><tbody>
<tr><td>Risk management: minimum VaR</td><td>all marginal VaRs (betas) are equal</td></tr>
<tr><td>Portfolio management: highest Sharpe ratio</td><td>excess return / marginal VaR is equal for all</td></tr>
</tbody></table>
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Optimum</span>$$\frac{E_1}{\Delta VaR_1}=\frac{E_2}{\Delta VaR_2}=\dots=\frac{E_P}{VaR_P}\,W$$</div></div>
<p>Therefore: increase positions with a high ratio, reduce those with a low one. The ratio is Treynor’s, so nothing else than return per beta to one’s own portfolio.</p>
<p>Related: <a href="#/frm2im/budgeting">Risk budgeting</a>, <a href="#/frm2mr/mapping">VaR mapping</a>, <a href="#/frm1vrm/var">VaR basics</a>.</p>`],
      ['an-prac', 'In practice', 'Five million too many', T`
<ol class="steps">
<li><b>Limit</b><span class="who">risk</span><p>VaR limit 10 million, today 15.</p></li>
<li><b>Decompose</b><span class="who">risk</span><p>Component VaR by position: shares 9.4, credit 4.1, gold 1.9, dollar −0.4.</p></li>
<li><b>Surprise</b><span class="who">risk</span><p>Credit bonds are 8% of the money and 27% of risk.</p></li>
<li><b>Marginal</b><span class="who">risk</span><p>Highest: small company shares.</p></li>
<li><b>Return</b><span class="who">manager</span><p>Return / marginal VaR lowest for credit.</p></li>
<li><b>Proposal</b><span class="who">manager</span><p>Halve credit, sell a third of small companies.</p></li>
<li><b>Recalculate</b><span class="who">risk</span><p>Approximation 9.6; exact 9.9.</p></li>
<li><b>Trade</b><span class="who">trader</span><p>Within three days, costs 0.2 million.</p></li>
</ol>`],
    ],
    deals: { dealVar: { w: 740, h: 270, aria: 'Portfolio VaR split into components', nodes: { P: { x: 110, y: 135, label: 'Portfolio VaR', sub: '15.0', kind: 'bank', w: 150 }, A: { x: 400, y: 35, label: 'Shares 9.4', kind: 'mkt', w: 150 }, B: { x: 400, y: 100, label: 'Credit 4.1', kind: 'mkt', w: 150 }, C: { x: 400, y: 165, label: 'Gold 1.9', kind: 'mkt', w: 150 }, D: { x: 400, y: 230, label: 'Dollar −0.4', kind: 'mkt', w: 150 }, S: { x: 640, y: 135, label: 'Sum 15.0', sub: 'no remainder', kind: 'me', w: 140 } }, edges: [{ from: 'P', to: 'A', label: '', color: 'c1' }, { from: 'P', to: 'B', label: '', color: 'c1' }, { from: 'P', to: 'C', label: '', color: 'c1' }, { from: 'P', to: 'D', label: '', color: 'c3' }, { from: 'A', to: 'S', label: '', color: 'muted' }, { from: 'B', to: 'S', label: '', color: 'muted' }, { from: 'C', to: 'S', label: '', color: 'muted' }, { from: 'D', to: 'S', label: '', color: 'muted' }], caption: 'The dollar position reduces risk: a hedge. The sum of individual VaRs would be 23.' } },
    viz: { vizVar, vizCom, vizHed, vizOpt },
    qa: [
      ['Distinguish individual, undiversified, diversified, marginal, component and incremental VaR.', 'Individual VaR is that of a single position; undiversified VaR is their sum; diversified VaR takes correlations into account. Marginal VaR is the change in portfolio VaR per unit of additional exposure; component VaR is marginal VaR times position, and components add to the total; incremental VaR is the change due to a complete new position.', ['six terms', 'additivity']],
      ['How does correlation affect portfolio risk?', 'With long positions portfolio VaR falls as correlation falls: from the sum of VaRs at +1, through the root of the sum of squares at 0, to the absolute difference at −1. With a long and a short position the effect reverses. With many equally weighted positions, risk converges to σ√ρ. In crises correlations rise.', ['three cases', 'short positions', 'limit']],
      ['How is the risk-minimising position determined?', 'By differentiating portfolio variance with respect to the new position: a* = −W·σ_aP/σ_a². The larger the correlation, the larger the possible reduction, 1 − √(1−ρ²) in relative terms. At the minimum, marginal VaR of the position is zero.', ['formula', 'reduction']],
      ['How do risk management and portfolio management differ in using marginal VaR?', 'Risk management minimises risk: positions are shifted until all marginal VaRs are equal. Portfolio management includes expected returns: optimal is where the ratio of excess return to marginal VaR is equal for all positions, giving the highest Sharpe ratio.', ['equal marginal VaR', 'equal ratio']],
      ['Why is component VaR useful, and what are its limits?', 'It splits total risk without remainder by position, factor or unit, identifies hedges by negative values and supports limits and budgets. It holds exactly only for linear positions with elliptical returns, and is a local statement: removing the position changes VaR by the incremental, not the component VaR.', ['additive', 'hedges', 'local']],
    ],
    probs: [
      ['Two positions (3 points)', '4 million (10%) and 2 million (20%), correlation 0.2, 95%. Individual, undiversified and diversified VaR?', [
        ['Individual', T`$$0.658;\ 0.658$$`],
        ['Undiversified', T`$$1.316$$`],
        ['Diversified', T`$$1.645\sqrt{0.16 + 0.16 + 0.064} = 1.019$$`]]],
      ['Marginal and component VaR (4 points)', 'Same portfolio. Beta, marginal and component VaR of A?', [
        ['Covariance', T`$$4\cdot 0.01 + 2\cdot 0.2\cdot 0.1\cdot 0.2 = 0.048$$`],
        ['Marginal', T`$$1.645\cdot\frac{0.048}{0.6197} = 0.1274$$`],
        ['Component', T`$$0.5097\ (50\%)$$`]]],
      ['Best hedge (3 points)', 'Portfolio 100 at 12%, B 18%, correlation 0.4. Position? VaR before and after (95%)?', [
        ['Position', T`$$-0.4\cdot 12/0.18 = -26.7$$`],
        ['Before', T`$$19.7$$`],
        ['After', T`$$19.7\sqrt{1 - 0.16} = 18.1$$`]]],
      ['New trade (2 points)', 'Marginal VaR of B is 0.127. Purchase of 0.5 million. Approximate change? Exact (position B from 2 to 2.5; individual risk 0.5)?', [
        ['Approximation', T`$$0.2549\cdot 0.5 = 0.127$$`],
        ['Note', T`$$\Delta VaR_B = 1.645\cdot\frac{0.096}{0.6197} = 0.2549$$`],
        ['Exact', T`$$1.645\sqrt{0.16 + 0.25 + 0.08} - 1.019 = 0.132$$`]]],
      ['Optimum (3 points)', 'Excess returns 8% and 5%, betas to the portfolio 1.25 and 0.60. Ratio? What should be done?', [
        ['Ratios', T`$$6.4\%;\quad 8.3\%$$`],
        ['Action', 'Shift from asset 1 to asset 2 until the ratios are equal.']]],
    ],
    vignette: '<p><b>Case.</b> Fund of 200 million with volatility of 10% (95%: factor 1.645). Positions: A 120 million, beta to the fund 1.2; B 60 million, beta 0.9; C 20 million, beta 0.1. Expected excess returns: A 6%, B 5%, C 1.5%. The board demands a reduction of VaR by 10%.</p>',
    mcq: [
      ['Case: VaR of the fund is:', ['32.9 million', '20 million', '46.5 million', '16.5 million'], 0, '1.645 × 10% × 200.'],
      ['Case: component VaR of A:', ['23.7 million', '19.7 million', '39.5 million', '9.9 million'], 0, '32.9 × 1.2 × 0.6.'],
      ['Case: marginal VaR of B per million:', ['0.148', '0.164', '8.9', '0.099'], 0, '32.9/200 × 0.9.'],
      ['Case: which position should be reduced from the risk-return viewpoint?', ['A, since 6/1.2 = 5% is the lowest ratio', 'B, since 5/0.9 is the lowest', 'C, because its return is lowest', 'None'], 0, 'B yields 5.6 and C 15 per unit of beta.'],
      ['The sum of component VaRs equals:', ['diversified portfolio VaR', 'undiversified VaR', 'the largest individual VaR', 'zero'], 0, 'Property of homogeneous functions.'],
      ['With zero correlation between two positions, portfolio VaR is:', ['the root of the sum of squared VaRs', 'the sum', 'the difference', 'the average'], 0, 'Correlation of 1 gives the sum.'],
      ['A negative component VaR signals:', ['a position that reduces portfolio risk', 'an error', 'a loss', 'an illiquid position'], 0, 'It is a hedge.'],
      ['When is incremental VaR well approximated by marginal VaR times amount?', ['For small trades in relation to the portfolio', 'For large trades', 'Only for options', 'Never'], 0, 'The approximation is a tangent.'],
      ['At minimum portfolio VaR:', ['all marginal VaRs are equal', 'all component VaRs are equal', 'all weights are equal', 'individual VaRs are zero'], 0, 'Otherwise a shift would lower the risk further.'],
      ['Risk of N equal positions with correlation ρ converges to:', ['σ√ρ', 'zero', 'σ', 'σ/√N'], 0, 'Common risk cannot be diversified away.'],
      ['A long and a short position of equal risk with correlation 1 have a joint VaR of:', ['zero', 'the sum', 'one of the two', 'root two times one'], 0, 'Perfect hedge.'],
      ['Component VaR of a position with individual VaR of 5 and correlation 0.6 to the portfolio:', ['3.0', '5.0', '8.3', '1.8'], 0, 'Individual VaR times correlation.'],
    ],
    sum: {
      formulas: [['portfolio VaR', T`$\alpha\sqrt{x'\Sigma x}$`, ''], ['marginal', T`$\frac{VaR_P}{W}\beta_i$`, ''], ['component', T`$VaR_P\beta_iw_i/W=\rho_iVaR_i$`, 'adds up'], ['best hedge', T`$-W\sigma_{aP}/\sigma_a^2$`, ''], ['optimum', T`$E_i/\beta_i$ equal`, '']],
      mistakes: [['Component = incremental.', 'Only for small positions.'], ['Largest position = largest risk.', 'Beta.'], ['Correlation always bad.', 'Short positions.'], ['Diversified VaR suffices.', 'Crisis: both.']],
      terms: [['homogeneous', 'doubling inputs doubles output'], ['covariance matrix', 'table of variances and covariances'], ['Treynor ratio', 'excess return per beta'], ['CVaR here', 'component VaR, not conditional VaR'], ['elliptical', 'normal, Student and similar']],
      goals: [['VaR measures', '<a href="#an-mar">Parts 2</a> and <a href="#an-com">3</a>, T1, T5, P1, P2, P4'], ['Correlation', '<a href="#an-div">Part 1</a>, T2'], ['Minimum risk, optimum', '<a href="#an-opt">Part 4</a>, T3, T4, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2im/construction">Portfolio Construction</a>. Next: <a href="#/frm2im/budgeting">VaR and Risk Budgeting in Investment Management</a>.',
    },
    defs: { V: ['Portfolio VaR', ''], v: ['Individual VaR', ''], M: ['Marginal VaR', ''], C: ['Component VaR', ''], a: ['Standard deviations for the confidence level', ''], x: ['Vector of positions in money', ''], S: ['Covariance matrix', ''], w: ['Position i in money', ''], W: ['Value of the portfolio', ''], b: ['Beta of position i to the portfolio', ''], r: ['Correlation', ''], s: ['Volatility', ''], h: ['Position to be added', ''], c: ['Covariance of the new asset with the portfolio', ''], E: ['Expected excess return', ''], N: ['Number of positions', ''] },
    symbols: [['\\Delta VaR_i', 'M'], ['\\Delta VaR_1', 'M'], ['\\Delta VaR_2', 'M'], ['\\Delta VaR', 'M'], ['CVaR_i', 'C'], ['VaR_P', 'V'], ['VaR_i', 'v'], ['VaR_1', 'v'], ['VaR_2', 'v'], ['\\sigma_{aP}', 'c'], ['\\sigma_P', 's'], ['\\sigma_a', 's'], ['\\Sigma', 'S'], ['\\rho_i', 'r'], ['\\rho', 'r'], ['\\beta_i', 'b'], ['\\beta', 'b'], ['w_i', 'w'], ['E_1', 'E'], ['E_2', 'E'], ['E_P', 'E'], ['E_i', 'E'], ['a^*', 'h'], ['\\alpha', 'a'], ['\\sigma', 's'], ['W', 'W'], ['N', 'N']],
    terms: [['Sharpe ratio', 'Excess return divided by volatility.'], ['hedge', 'Position that offsets another one.'], ['delta', 'Change in option price per change in the underlying.']],
  });
})();
