/* CAIA Level II · Models · Black-Litterman (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, normPdf, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d));
  const SD = [0.16, 0.06, 0.24], CR = [[1, 0.1, 0.75], [0.1, 1, 0.05], [0.75, 0.05, 1]], W0 = [0.55, 0.35, 0.1], N = ['Equities', 'Bonds', 'Private equity'];
  const cov = s => s.map((a, i) => s.map((b, j) => a * b * CR[i][j]));
  const mv = (S, w) => S.map(r => r.reduce((t, x, j) => t + x * w[j], 0));
  function solve(A, b) { const n = b.length, M = A.map((r, i) => r.concat(b[i])); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) if (k !== i) { const q = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= q * M[i][j]; } return M.map((r, i) => r[n] / r[i]); }
  const view = (S, w, d, q, c, Pv, tau = 0.05) => { const Pi = mv(S, w).map(x => d * x), SP = mv(S, Pv), v = tau * SP.reduce((t, x, i) => t + x * Pv[i], 0), d0 = Pi.reduce((t, x, i) => t + x * Pv[i], 0), k = 1 / (1 + c), mu = Pi.map((x, i) => x + tau * SP[i] / (v * (1 + c)) * (q - d0)); return { Pi, v, d0, k, d1: d0 + k * (q - d0), mu, w: solve(S, mu).map(x => x / d) }; };

  function vizImp(root) {
    const f = frame(root, 'Reverse optimisation: what return do the weights imply?', 'Volatilities 16%, 6%, 24% (unsmoothed); correlations 0.1, 0.75, 0.05.');
    const a = slider(f.ctr, { label: 'Equities', min: 0, max: 100, step: 5, value: 55, format: v => n0(v) + '%' }, upd);
    const b = slider(f.ctr, { label: 'Bonds', min: 0, max: 100, step: 5, value: 35, format: v => n0(v) + '%' }, upd);
    const c = slider(f.ctr, { label: 'Private equity', min: 5, max: 60, step: 5, value: 10, format: v => n0(v) + '%' }, upd);
    const d = slider(f.ctr, { label: 'Risk aversion δ', min: 1, max: 6, step: 0.25, value: 3, format: n2 }, upd);
    function upd() {
      const t = a.value + b.value + c.value, w = [a.value, b.value, c.value].map(x => x / t), S = cov(SD), Pi = mv(S, w).map(x => x * d.value);
      f.plot.innerHTML = bars(N.map((n, i) => ({ label: n, off: 0, w: Math.min(100, Pi[i] * 450), color: [C1, C3, C4][i], text: p2(Pi[i]) })));
      f.out.innerHTML = `<span>Implied excess returns: ${N.map((n, i) => n.toLowerCase() + ' <b>' + p1(Pi[i]) + '</b>').join(', ')}</span>`;
      explain(f.calc, [
        ['Covariance of private equity with the portfolio:', T`\small ${F(w[0], 2)}\cdot 0.0288 + ${F(w[1], 2)}\cdot 0.00072 + ${F(w[2], 2)}\cdot 0.0576 = ${F(Pi[2] / d.value, 5)}`],
        ['Implied excess return:', T`${F(d.value, 2)}\cdot ${F(Pi[2] / d.value, 5)} = ${P(Pi[2], 2)}`],
        ['Interpretation: whoever holds these weights acts as if expecting these returns. If you believe private equity earns less, your weights contradict your opinion.', null],
      ]);
    }
    upd();
  }

  function vizView(root) {
    const f = frame(root, 'One view, three assets', 'View: private equity will beat equities by … a year. Starting weights 55/35/10, δ = 3.');
    const q = slider(f.ctr, { label: 'Our view of the difference', min: -0.04, max: 0.08, step: 0.0025, value: 0.04, format: p2 }, upd);
    const c = slider(f.ctr, { label: 'Uncertainty of the view (1 = usual)', min: 0.1, max: 10, step: 0.1, value: 1, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility used for private equity', min: 0.1, max: 0.3, step: 0.01, value: 0.24, format: p0 }, upd);
    function upd() {
      const S = cov([0.16, 0.06, s.value]), r = view(S, W0, 3, q.value, c.value, [-1, 0, 1]), z = 30, k = 66, cash = 1 - r.w.reduce((a, b) => a + b, 0);
      f.plot.innerHTML = bars(N.flatMap((n, i) => [{ label: n + ' before', off: z, w: W0[i] * k, color: MUTED, text: p0(W0[i]) }, { label: n + ' after', off: r.w[i] < 0 ? Math.max(0, z + r.w[i] * k) : z, w: Math.min(r.w[i] < 0 ? z : 70, Math.abs(r.w[i]) * k), color: [C1, C3, C4][i], text: p0(r.w[i]) }]));
      f.out.innerHTML = `<span>Implied difference: <b>${p2(r.d0)}</b> → after the view <b>${p2(r.d1)}</b></span><span>Private equity: <b>${p1(r.mu[2])}</b>, equities: <b>${p1(r.mu[0])}</b></span>`;
      explain(f.calc, [
        ['Weight of confidence:', T`\frac{P\tau\Sigma P^\top}{P\tau\Sigma P^\top + \Omega} = \frac{1}{1 + ${F(c.value, 1)}} = ${F(r.k, 2)}`],
        ['Combined difference:', T`${P(r.d0, 2)} + ${F(r.k, 2)}\cdot(${P(q.value, 2)} - ${br(r.d0, 2)}) = ${P(r.d1, 2)}`],
        ['Only the two assets named in the view change their weight; bonds remain at 35%. Yet the expected returns of all three move, because they are correlated.', null],
        ['Enter the smoothed volatility of 13% for private equity: the same view produces a far larger, unrealistic weight.', null],
      ]);
    }
    upd();
  }

  function vizBayes(root) {
    const f = frame(root, 'Two opinions, weighted by precision', 'Difference between private equity and equities: equilibrium and our view as distributions.');
    const a = slider(f.ctr, { label: 'Equilibrium: mean', min: -0.02, max: 0.05, step: 0.001, value: 0.014, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Its standard deviation', min: 0.005, max: 0.06, step: 0.001, value: 0.036, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'View: mean', min: -0.04, max: 0.1, step: 0.001, value: 0.04, format: p1 }, upd);
    const d = slider(f.ctr, { label: 'Its standard deviation', min: 0.005, max: 0.1, step: 0.001, value: 0.036, format: p1 }, upd);
    function upd() {
      const p = 1 / b.value ** 2, q = 1 / d.value ** 2, m = (p * a.value + q * c.value) / (p + q), s = Math.sqrt(1 / (p + q)), g = (x, u, v) => normPdf((x - u) / v) / v, X = linspace(-0.12, 0.17, 160), hi = g(m, m, s);
      draw(f.plot, { height: 200, x: { domain: [-0.12, 0.17], label: 'Difference in return', format: p0 }, y: { domain: [0, hi * 1.08], label: 'Density', format: n0, ticks: 0 }, legend: [{ label: 'equilibrium', color: MUTED }, { label: 'view', color: C4 }, { label: 'combined', color: C1 }], series: [{ type: 'line', data: X.map(x => [x, g(x, a.value, b.value)]), color: MUTED, width: 2.4 }, { type: 'line', data: X.map(x => [x, g(x, c.value, d.value)]), color: C4, width: 2.4 }, { type: 'line', data: X.map(x => [x, g(x, m, s)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Combined: <b>${p2(m)}</b> ± ${p2(s)}</span><span>Weight of the view: <b>${p0(q / (p + q))}</b></span>`;
      explain(f.calc, [
        ['Precision (reciprocal of variance):', T`\frac{1}{${F(b.value, 3)}^2} = ${F(p, 0)},\qquad \frac{1}{${F(d.value, 3)}^2} = ${F(q, 0)}`],
        ['Weighted average:', T`\frac{${F(p, 0)}\cdot ${br(a.value)} + ${F(q, 0)}\cdot ${br(c.value)}}{${F(p + q, 0)}} = ${P(m, 2)}`],
        ['The combined estimate is always more certain than either source by itself (provided the two are independent).', null],
      ]);
    }
    upd();
  }

  function vizSens(root) {
    const f = frame(root, 'Calm where mean-variance is hysterical', 'We raise the expected return of private equity by a little. How do its weights react?');
    const e = slider(f.ctr, { label: 'Increase in expected return', min: -0.03, max: 0.03, step: 0.001, value: 0.01, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Uncertainty of the view', min: 0.2, max: 8, step: 0.2, value: 1, format: n1 }, upd);
    function upd() {
      const S = cov(SD), Pi = mv(S, W0).map(x => 3 * x), g = x => { const m = solve(S, [Pi[0], Pi[1], Pi[2] + x]).map(y => y / 3), r = view(S, W0, 3, Pi[2] + x, c.value, [0, 0, 1]); return [m, r.w]; }, X = linspace(-0.03, 0.03, 30), Y = X.map(g), al = Y.flatMap(y => [y[0][2], y[1][2]]), [A, B] = g(e.value);
      draw(f.plot, { height: 200, x: { domain: [-0.03, 0.03], label: 'Change of our estimate', format: p0 }, y: { domain: [Math.min(...al) * 1.05 - 0.02, Math.max(...al) * 1.05], label: 'Weight of private equity', format: p0 }, legend: [{ label: 'mean-variance', color: C2 }, { label: 'Black–Litterman', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, Y[i][0][2]]), color: C2, width: 3 }, { type: 'line', data: X.map((x, i) => [x, Y[i][1][2]]), color: C1, width: 3 }, { type: 'points', data: [[e.value, A[2]], [e.value, B[2]]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Mean-variance: equities <b>${p0(A[0])}</b>, private equity <b>${p0(A[2])}</b></span><span>Black–Litterman: equities <b>${p0(B[0])}</b>, private equity <b>${p0(B[2])}</b></span>`;
      explain(f.calc, [
        ['Mean-variance takes the new number for certain and leaves the others unchanged. As equities and private equity are close substitutes, the tiny difference triggers a large swap.', null],
        ['Black–Litterman believes it only partly and also raises the return of equities, which move together with private equity:', T`\Delta\mu_{equities} = ${P(view(S, W0, 3, Pi[2] + e.value, c.value, [0, 0, 1]).mu[0] - Pi[0], 2)}`],
      ]);
    }
    upd();
  }

  function vizUns(root) {
    const f = frame(root, 'Unsmoothing before anything else', 'Measured return = (1 − ρ) · true return + ρ · previous measured return.');
    const s = slider(f.ctr, { label: 'Measured volatility', min: 0.02, max: 0.2, step: 0.005, value: 0.1, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Autocorrelation ρ', min: 0, max: 0.85, step: 0.05, value: 0.6, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Weight in the portfolio', min: 0.02, max: 0.4, step: 0.02, value: 0.1, format: p0 }, upd);
    function upd() {
      const t = s.value * Math.sqrt((1 + r.value) / (1 - r.value)), X = linspace(0, 0.85, 50), Y = X.map(x => [x, s.value * Math.sqrt((1 + x) / (1 - x))]), pi = v => 3 * v * (0.75 * 0.16 * (1 - w.value) * 0.65 + v * w.value);
      draw(f.plot, { height: 190, x: { domain: [0, 0.85], label: 'Autocorrelation', format: n1 }, y: { domain: [0, Y[50][1] * 1.05], label: 'True volatility', format: p0 }, series: [{ type: 'hline', value: s.value, color: MUTED, dash: true }, { type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[r.value, t]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>True volatility: <b>${p1(t)}</b></span><span>Implied excess return: smoothed <b>${p1(pi(s.value))}</b>, unsmoothed <b>${p1(pi(t))}</b></span>`;
      explain(f.calc, [
        ['Correction:', T`${P(s.value, 1)}\cdot\sqrt{\frac{1 + ${F(r.value, 2)}}{1 - ${F(r.value, 2)}}} = ${P(t, 1)}`],
        ['With smoothed data the equilibrium return comes out far too low. Every realistic view then looks like a huge opportunity.', null],
        ['Implied return is calculated here with 65% of the remaining money in equities, a correlation of 0.75 and δ = 3.', null],
      ]);
    }
    upd();
  }

  const vizCase = root => caseLab(root, 'Which ingredient of the model?', '', [
    ['“Infrastructure will earn 7%.”', 0, '', 'Absolute view: P has a single 1.', ['Absolute view (Q)', 'Relative view (Q)', 'Uncertainty (Ω)', 'Equilibrium (Π)']],
    ['“Private credit will beat high-yield bonds by 1.5%.”', 1, '', 'Relative view: +1 and −1 in P.', ['Absolute view (Q)', 'Relative view (Q)', 'Uncertainty (Ω)', 'Equilibrium (Π)']],
    ['“The estimate rests on six years of data supplied by the seller.”', 2, '', 'A reason for a large Ω.', ['Absolute view (Q)', 'Relative view (Q)', 'Uncertainty (Ω)', 'Equilibrium (Π)']],
    ['Calculated from the present weights by δΣw.', 3, '', 'Implied excess returns.', ['Absolute view (Q)', 'Relative view (Q)', 'Uncertainty (Ω)', 'Equilibrium (Π)']],
    ['The premium for illiquidity, which the equilibrium does not contain.', 0, '', 'Must be entered as a view of our own.', ['Absolute view (Q)', 'Relative view (Q)', 'Uncertainty (Ω)', 'Equilibrium (Π)']],
  ], []);

  KT.chapter({
    id: 'caia2mod/bl', level: 'C2',
    kicker: 'CAIA Level II · Models and Allocation · New chapter',
    title: 'Black–Litterman with Private Assets',
    lead: 'Instead of asking what the weights should be, first ask what your present weights believe. Then add your own opinion, as strongly as you trust it. The Black–Litterman model does just that. With private assets the difficulty starts earlier: there is no market weight, and the volatility is wrong.',
    tex: T`\text{new} = \htmlClass{c-beta}{\text{equilibrium}} + \text{confidence}\cdot(\htmlClass{c-prem}{\text{view}} - \text{equilibrium})`,
    legend: [['c-beta', 'what the weights imply'], ['c-prem', 'what we think']],
    story: [
      ['bl-imp', '<rect x="10" y="14" width="30" height="38" fill="currentColor"/><path d="M50 32 H72 M64 24 L74 32 L64 40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M84 52 V24 M96 52 V38 M108 52 V12" stroke="var(--hero-accent)" stroke-width="8"/>', 'Implied returns', 'Optimising backwards'],
      ['bl-view', '<path d="M8 54 Q30 54 38 24 T68 54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M52 54 Q74 54 82 24 T112 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Views', 'With uncertainty'],
      ['bl-priv', '<path d="M8 40 L22 20 L36 46 L50 14 L64 48 L78 22 L92 42 L112 26" fill="none" stroke="currentColor" stroke-width="3" opacity=".6"/><path d="M8 36 Q40 28 60 33 T112 30" fill="none" stroke="var(--hero-accent)" stroke-width="6"/>', 'Private assets', 'Weight, smoothing, liquidity'],
      ['bl-res', '<rect x="12" y="28" width="26" height="28" fill="currentColor"/><rect x="47" y="34" width="26" height="22" fill="currentColor"/><rect x="82" y="16" width="26" height="40" fill="var(--hero-accent)"/>', 'Results', 'And their check'],
    ],
    secs: [
      ['bl-theory', 'Theory', 'Theory: Bayes in the investment committee', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Equilibrium return (Π)</b><p>Expected excess return at which the market portfolio is optimal.</p></div>
<div><b>Reverse optimisation</b><p>Calculating returns from weights instead of the other way round.</p></div>
<div><b>View</b><p>Our own opinion: absolute (“7%”) or relative (“beats it by 3%”).</p></div>
<div><b>Prior, posterior</b><p>Estimate before and after new information.</p></div>
<div><b>Precision</b><p>Reciprocal of variance: how certain we are.</p></div>
<div><b>τ (tau)</b><p>Small number scaling the uncertainty of the equilibrium.</p></div>
<div><b>Ω (omega)</b><p>Uncertainty of the views.</p></div>
<div><b>Smoothing</b><p>Delay in appraisals, lowering measured volatility.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Around 1990 Robert Litterman at Goldman Sachs wanted to optimise the bank’s bond portfolios of many countries by computer. A change of a tenth of a percentage point in one yield threw the weights upside down. He complained to Fischer Black, who had been an outsider in finance all his life, with a doctorate in mathematics and a habit of asking about equilibrium. Black answered with a question: “And what does the optimiser say if you have no opinion?” The answer, that it should then hold the market, became the starting point. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two sources, weighted by precision</h3>
<viz bayes>
<p><b>Why do the weights behave better?</b> Mean-variance multiplies differences in return by Σ⁻¹. For similar assets this is a huge number, so a small error makes a large weight. Black–Litterman moves the returns <b>together</b>: if private equity is better, the estimate for equities, which move with it, rises too.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The market is in equilibrium.</b> In private markets the weakest assumption: there is no price from which the weight could be read.</p>
<p><b>2. Returns are normal.</b> Those of illiquid assets are skewed, so variance says little about them.</p>
<p><b>3. Errors of the views are independent.</b> If all views come from the same consultant, they are not, and they get too much weight.</p>
<p><b>4. The covariance matrix is right.</b> It enters three times: into Π, into the uncertainty, into the weights. With smoothed data all three are wrong.</p>
</div>`],
      ['bl-imp', 'Implied returns', 'Implied returns', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Implied excess returns</span>$$\Pi = \delta\,\Sigma\,w$$</div><div class="fcard"><span class="flabel">With a single risky asset</span>$$\Pi = \delta\,\sigma^2 w$$</div></div>
<viz imp>
<p>It is worth doing this even without a view: showing a board what its present weights assume often starts a more useful debate than any forecast. (Excess returns: the riskless rate still has to be added.)</p>`],
      ['bl-view', 'Views', 'Views and confidence', T`
<div class="fgrid"><div class="fcard"><span class="flabel">One view</span>$$\footnotesize d_{new} = d_0 + \frac{P\tau\Sigma P^\top}{P\tau\Sigma P^\top + \Omega}\,(q - d_0)$$</div><div class="fcard"><span class="flabel">General form</span>$$\scriptsize \mu_{BL} = \left[(\tau\Sigma)^{-1} + P^\top\Omega^{-1}P\right]^{-1}\left[(\tau\Sigma)^{-1}\Pi + P^\top\Omega^{-1}Q\right]$$</div></div>
<p>P: which assets the view speaks about (relative: +1 and −1); Q: what it says; Ω: how uncertain it is. Ω very large: the view does not count. Ω = 0: only the view counts. Usual starting value: Ω = PτΣPᵀ, a confidence weight of one half.</p>
<viz view>
<viz case>
<p><b>How should Ω be set?</b> Start from the usual value; reduce it for long, unsmoothed, net-of-fee data; raise it for short or seller-supplied data. Then look at the weights at several values of Ω. If a small change turns the decision, there is no decision yet.</p>`],
      ['bl-priv', 'Private assets', 'Private assets: four traps', T`
<ol>
<li><b>No market weight.</b> Substitutes: estimated share of net asset value in the world’s wealth, or the present strategic weight.</li>
<li><b>Smoothed returns.</b> Volatility and correlation are too low.</li>
<li><b>Illiquidity.</b> Equilibrium does not contain its premium; it has to be entered as a separate view, and the liquidity limit as a constraint.</li>
<li><b>Dispersion of managers.</b> The median manager is not the market index: the view should be about the funds we can actually get into.</li></ol>
<div class="fcard"><span class="flabel">Unsmoothing (first-order autocorrelation)</span>$$\sigma_{true} = \sigma_{measured}\sqrt{\frac{1 + \rho}{1 - \rho}}$$</div>
<viz uns>
<p class="small">Derivation: from m<sub>t</sub> = (1 − ρ)r<sub>t</sub> + ρm<sub>t−1</sub> it follows that Var(m) = (1 − ρ)²/(1 − ρ²) · Var(r) = (1 − ρ)/(1 + ρ) · Var(r).</p>`],
      ['bl-res', 'Results', 'Results and their check', T`
<table class="t"><tr><th>View: private equity +4% over equities</th><th>Equities</th><th>Bonds</th><th>Private equity</th><th>Its excess return</th></tr>
<tr><td>No view</td><td>55%</td><td>35%</td><td>10%</td><td>6.6%</td></tr>
<tr><td>Weak confidence (Ω four times)</td><td>48%</td><td>35%</td><td>17%</td><td>7.1%</td></tr>
<tr><td>Usual (Ω = PτΣPᵀ)</td><td>38%</td><td>35%</td><td>27%</td><td>8.0%</td></tr></table>
<viz sens>
<p><b>Checks before accepting:</b> does the weight fit the liquidity limit (27% illiquid may not)? Can it be reached, and by when (<a href="#/caia2rm/pacing">Commitment Pacing</a>)? How does it change with Ω, and with the correlation? What does the result imply for the total equity beta (<a href="#/caia2mod/tpa">Total Portfolio Approach</a>)?</p>
<p class="small">τ and Ω matter only through their ratio for the expected returns. If Ω is set in proportion to τ, the choice of τ drops out.</p>`],
      ['bl-prac', 'In practice', 'How is it done in practice? Annual review of a foundation', T`
<ol class="steps">
<li><b>Present weights</b><span class="who">foundation</span><p>50% equities, 25% bonds, 15% private equity, 10% infrastructure.</p></li>
<li><b>Risk data</b><span class="who">analyst</span><p>Unsmoothing: private equity 12% → 23%, infrastructure 6% → 12%.</p></li>
<li><b>Implied returns</b><p>With δ = 2.8: 5.1 / 0.5 / 6.5 / 2.4% above cash. The committee is surprised: “So we assume 6.5% for private equity?”</p></li>
<li><b>Collecting views</b><p>Two only, each on one page with sources: infrastructure 3.5% (± 4%), private equity beats equities by 1% (± 4%).</p></li>
<li><b>Ω</b><p>From the ± values: 0.04² for both.</p></li>
<li><b>Result</b><p>Infrastructure 10% → 19%, private equity 15% → 12%, equities 50% → 53%, together 109%; scaled back to 100%: 17 / 11 / 49, bonds 23.</p></li>
<li><b>Limits</b><p>At most 25% illiquid: infrastructure is cut to 14%.</p></li>
<li><b>Record</b><p>Views are filed with date and author. After three years they compare them: infrastructure views had been too high by 0.8% on average, so Ω is raised.</p></li>
</ol>`],
    ],
    viz: { bayes: vizBayes, imp: vizImp, view: vizView, case: vizCase, uns: vizUns, sens: vizSens },
    qa: [
      ['Why is it not enough to feed the past return and volatility of private equity into an optimiser?', 'The past return has a large estimation error, volatility and correlation are too low because of smoothing. The optimiser magnifies these errors and gives an unrealistically large illiquid weight. Unsmoothing, a starting point in equilibrium, an illiquidity premium entered as a view, and a separate liquidity constraint are needed.', ['estimation error', 'smoothing', 'equilibrium, view, constraint']],
      ['How would you determine the uncertainty of a view (Ω)?', 'As a starting point proportional to the variance of the view’s portfolio (PτΣPᵀ). Then adjusted to the strength of evidence: smaller for long, net-of-fee, unsmoothed data; larger for few or seller-supplied data. Finally I would examine how the weights change at several values.', ['PτΣPᵀ', 'strength of evidence', 'sensitivity']],
      ['What does reverse optimisation reveal to an investment board?', 'It calculates the expected excess returns at which the present weights would be optimal, given risk aversion and covariances. If these differ from what the board believes, then either its belief or its weights must change. It turns a debate about weights into one about assumptions.', ['weights imply returns', 'consistency', 'debate about assumptions']],
      ['Why are Black–Litterman weights less extreme than mean-variance weights?', 'The starting point is a reasonable portfolio, not a blank page; views count only in proportion to confidence; and expected returns of correlated assets are moved together, so small differences between near-substitutes do not trigger large long and short positions.', ['equilibrium start', 'confidence', 'joint movement']],
      ['Name four particular difficulties of applying the model to private assets.', 'There is no market capitalisation, so a substitute weight is required. Reported returns are smoothed. The illiquidity premium is not contained in the equilibrium and must be added as a view, with a constraint for liquidity. The dispersion of managers is large, so an index return is not what an investor will get.', ['weight', 'smoothing', 'illiquidity', 'manager dispersion']],
    ],
    probs: [
      ['Posterior by hand (3 points)', 'The implied difference between private equity and equities is 1.37%; our view is 4%. Calculate the new difference if Ω equals PτΣPᵀ and if it is four times as much.', [
        ['Equal', T`$$1.37 + 0.5\cdot 2.63 = 2.68\%$$`],
        ['Four times', T`$$1.37 + 0.2\cdot 2.63 = 1.89\%$$`]]],
      ['Reverse optimisation (3 points)', 'One risky asset: weight 60%, volatility 16%, δ = 3. Implied excess return? What weight would suit somebody expecting 6%?', [
        ['Implied', T`$$3\cdot 0.0256\cdot 0.6 = 4.6\%$$`],
        ['Weight', T`$$\frac{0.06}{3\cdot 0.0256} = 78\%$$`]]],
      ['Smoothing (3 points)', 'Measured volatility 8%, autocorrelation 0.5. True volatility? By what factor does the mean-variance weight change if the correction is omitted?', [
        ['Volatility', T`$$8\%\cdot\sqrt 3 = 13.9\%$$`],
        ['Variance', T`$$\text{underestimated to a third}$$`],
        ['Weight', 'About three times as large (with a single risky asset exactly).']]],
      ['Two assets (5 points)', 'Equities: weight 70%, volatility 15%; infrastructure: 30%, 10%; correlation 0.4; δ = 3. Calculate the implied excess returns. View: infrastructure 5%, confidence weight one third. Its new expected excess return?', [
        ['Covariance', T`$$0.4\cdot 0.15\cdot 0.10 = 0.006$$`],
        ['Equities', T`$$3(0.7\cdot 0.0225 + 0.3\cdot 0.006) = 5.27\%$$`],
        ['Infrastructure', T`$$3(0.7\cdot 0.006 + 0.3\cdot 0.01) = 2.16\%$$`],
        ['After the view', T`$$2.16 + \tfrac13(5 - 2.16) = 3.11\%$$`]]],
      ['Judge (3 points)', 'A committee enters five views, all from the brochure of the same placement agent, each with low uncertainty. Judge the procedure.', [
        ['Independence', 'The errors of the views have a common source: they must not be counted as five pieces of evidence.'],
        ['Bias', 'The seller’s interest: Ω should be large.'],
        ['Recommendation', 'One view at most, with own sources and a check of the weights at a larger Ω.']]],
    ],
    vignette: '<p><b>Case.</b> Osprey Foundation: 60% equities (volatility 16%), 40% cash; δ = 2.5. It is considering private infrastructure. Reported volatility 6%, autocorrelation 0.6; after correction its correlation with equities is 0.5. Consultant Wilhelmina Drax suggests a relative view: infrastructure’s excess return is 1% below that of equities, while the equilibrium says 2.4% below. She uses the usual uncertainty, Ω = PτΣPᵀ.</p><p>Trustee Hamish Lorne prefers “plain optimisation with the historical figures: 9% return, 6% risk”. The data come from the manager selling the fund, for the period 2016–2025.</p>',
    mcq: [
      ['Implied excess return of equities at the present weight:', ['3.84%', '6.40%', '9.60%', '2.40%'], 0, '2.5 · 0.0256 · 0.6.'],
      ['True volatility of infrastructure:', ['12%', '6%', '9.6%', '15%'], 0, '6% · √(1.6 / 0.4).'],
      ['With the usual uncertainty the confidence weight of the view is:', ['one half', 'zero', 'one', 'one quarter'], 0, 'With Ω = PτΣPᵀ, equilibrium and view are considered equally uncertain. The result is therefore the middle: −1.7%.'],
      ['Difference between infrastructure and equities after the view:', ['−1.7%', '−1.0%', '−2.4%', '−3.4%'], 0, 'Halfway between −2.4% and −1%.'],
      ['Lorne’s proposal would most likely lead to:', ['an unrealistically large weight of infrastructure', 'no infrastructure', 'the same weights as the model', 'a larger cash holding'], 0, '9% return with a smoothed risk of 6% looks unbeatable. The optimiser takes both figures as certain.'],
      ['Given the source of the data, Ω should be:', ['raised', 'set to zero', 'lowered', 'left out of the formula'], 0, 'The seller provides the data, and only ten good years are included. Less trust means greater uncertainty of the view.'],
      ['As a starting weight for infrastructure can be used:', ['an estimated share in total wealth, or the strategic weight', 'zero in any case', 'its past return', 'its fee'], 0, 'Private markets have no market capitalisation. A plausible neutral weight replaces it, for example the share in world wealth.'],
      ['The view “infrastructure 1% below equities” is:', ['relative', 'absolute', 'an equilibrium return', 'a constraint'], 0, 'It compares two assets. An absolute view would state a return for a single one.'],
      ['If Ω is very large, the resulting weights approach:', ['the starting weights', 'the mean-variance weights of the view', 'equal weights', 'zero'], 0, 'Without trust in the views only the equilibrium remains, and its weights are the starting ones.'],
      ['The premium for illiquidity:', ['must be entered as a view of one’s own', 'is contained in Π', 'equals τ', 'cannot be treated'], 0, 'Implied returns come from risk in the market only. Compensation for illiquidity has to be added.'],
      ['A relative view between two assets changes the weight of a third one:', ['not at all in the unconstrained model', 'always to zero', 'in proportion to its size', 'randomly'], 0, 'Weights shift along the view portfolio only, long one and short the other. All others remain at their starting weight.'],
      ['The covariance matrix is used in the model:', ['for the implied returns, their uncertainty and the final weights', 'only for the final weights', 'only for the views', 'nowhere'], 0, 'Π = δΣw uses it, τΣ describes the uncertainty of Π, and the optimisation uses it again.'],
    ],
    sum: {
      formulas: [['implied return', T`$\Pi=\delta\Sigma w$`, 'above the riskless rate'], ['one view', T`$d_0+k(q-d_0)$`, T`$k=\frac{P\tau\Sigma P^\top}{P\tau\Sigma P^\top+\Omega}$`], ['weights', T`$\frac1\delta\Sigma^{-1}\mu_{BL}$`, ''], ['unsmoothing', T`$\sigma\sqrt{\frac{1+\rho}{1-\rho}}$`, '']],
      mistakes: [['Large Ω = strong view.', 'Large uncertainty: weak view.'], ['Π is a forecast.', 'It is what the weights imply.'], ['Forgetting the riskless rate.', 'Everything is in excess returns.'], ['Unsmoothing at the end.', 'First: the matrix enters everywhere.']],
      terms: [['Bayesian', 'updating a prior belief by evidence'], ['confidence weight', 'share of the view in the result'], ['autocorrelation', 'relation to the previous period'], ['placement agent', 'intermediary selling funds'], ['dispersion', 'difference between good and poor managers'], ['net asset value', 'assets minus debts of a fund']],
      goals: [['Implied returns', '<a href="#bl-imp">Part 1</a>, T3, P2, P4'], ['Views', '<a href="#bl-view">Part 2</a>, T2, P1, P5'], ['Private assets', '<a href="#bl-priv">Part 3</a>, T1, T5, P3'], ['Results', '<a href="#bl-res">Part 4</a>, T4']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. Previous: <a href="#/caia2mod/tpa">Total Portfolio Approach</a>. Next: <a href="#/caia2in/ips">Asset Owners and Investment Policies</a>.',
    },
    defs: { Pi: ['Implied excess returns', ''], dl: ['Risk aversion', ''], Sig: ['Covariance matrix', ''], w: ['Weights', ''], s: ['Volatility', ''], d0: ['Implied difference before the view', ''], dn: ['Difference after the view', ''], Pm: ['Matrix of views', 'Which assets a view speaks about.'], tau: ['Scale of the uncertainty of the equilibrium', ''], Om: ['Uncertainty of the views', ''], q: ['Value of the view', ''], Q: ['Values of the views', ''], mu: ['Combined expected returns', ''], rho: ['Autocorrelation', ''], st: ['True volatility', ''], sm: ['Measured volatility', ''], k: ['Confidence weight', ''] },
    symbols: [[T`\Pi`, 'Pi'], [T`\delta`, 'dl'], [T`\Sigma`, 'Sig'], ['w', 'w'], [T`\sigma`, 's'], ['d_0', 'd0'], ['d_{new}', 'dn'], ['P', 'Pm'], [T`\tau`, 'tau'], [T`\Omega`, 'Om'], ['q', 'q'], ['Q', 'Q'], [T`\mu_{BL}`, 'mu'], [T`\rho`, 'rho'], [T`\sigma_{true}`, 'st'], [T`\sigma_{measured}`, 'sm'], ['k', 'k']],
    terms: [['posterior', 'Estimate after taking new information into account.'], ['excess returns', 'Returns above the riskless rate.'], ['autocorrelation', 'Relation of a return to the previous one.'], ['net asset value', 'Value of a fund’s assets minus its debts.'], ['median', 'The middle one in the ranking.'], ['equity beta', 'Sensitivity to the stock market.']],
  });
})();
