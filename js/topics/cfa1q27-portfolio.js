/* CFA Level I 2027 · Quantitative Methods · Module 8: The Return and Risk of a Financial Portfolio
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, table, F, P, PP, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;
  const RA = 0.09, RB = 0.04, SA = 0.18, SB = 0.08, RF = 0.025;
  const vr = (w, r, a = SA, b = SB) => w * w * a * a + (1 - w) ** 2 * b * b + 2 * w * (1 - w) * r * a * b;
  const mvp = (r, a = SA, b = SB) => (b * b - r * a * b) / (a * a + b * b - 2 * r * a * b);
  const tan = (ea, eb, r, a = SA, b = SB) => { const c = r * a * b; return (ea * b * b - eb * c) / (ea * b * b + eb * a * a - (ea + eb) * c); };

  function vizTerms(root) {
    const f = frame(root, 'Three terms of the variance', 'Share: volatility 18%, bond: volatility 8%. We move the weight of the share, and look at what the variance consists of.');
    const w = slider(f.ctr, { label: 'Weight of the share', min: 0, max: 1, step: 0.01, value: 0.4, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const G = linspace(0, 1, 100), t = x => [1e4 * x * x * SA * SA, 1e4 * (1 - x) ** 2 * SB * SB, 1e4 * 2 * x * (1 - x) * r.value * SA * SB], a = t(w.value), v = a[0] + a[1] + a[2], m = Math.min(1, Math.max(0, mvp(r.value)));
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [0, 1], label: 'Weight of the share', format: p0 }, y: { domain: [-80, 330], label: 'Variance, squared percent', format: n0 }, legend: [{ label: 'share alone', color: C1 }, { label: 'bond alone', color: C3 }, { label: 'co-movement', color: C5 }, { label: 'total', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: G.map(x => [x, t(x)[0]]), color: C1, width: 2, dash: '5 4' }, { type: 'line', data: G.map(x => [x, t(x)[1]]), color: C3, width: 2, dash: '5 4' }, { type: 'line', data: G.map(x => [x, t(x)[2]]), color: C5, width: 2, dash: '5 4' }, { type: 'line', data: G.map(x => [x, t(x)[0] + t(x)[1] + t(x)[2]]), color: C2, width: 3.5 }, { type: 'points', data: [[w.value, v]], color: C2, r: 7 }, { type: 'vline', value: m, color: C4 }] });
      f.out.innerHTML = `<span>Volatility of the mix: <b>${p2(Math.sqrt(Math.max(0, v)) / 100)}</b></span><span>Least risky mix: <b>${p1(m)}</b> share, volatility <b>${p2(Math.sqrt(Math.max(0, vr(m, r.value))))}</b></span>`;
      explain(f.calc, [
        ['The three terms:', T`${F(w.value, 2)}^2\cdot 18^2 + ${F(1 - w.value, 2)}^2\cdot 8^2 + 2\cdot ${F(w.value, 2)}\cdot ${F(1 - w.value, 2)}\cdot ${r.value < 0 ? `(${F(r.value, 2)})` : F(r.value, 2)}\cdot 18\cdot 8`],
        ['Together, and square root:', T`${F(a[0], 1)} + ${F(a[1], 1)} ${a[2] < 0 ? '-' : '+'} ${F(Math.abs(a[2]), 1)} = ${F(v, 1)}\ \Rightarrow\ \sigma_P = ${F(Math.sqrt(Math.max(0, v)), 2)}\%`],
        ['Lowest point of the total (dashed line):', T`w^{MVP} = \frac{8^2 - ${F(r.value * 144, 1)}}{18^2 + 8^2 - 2\cdot ${r.value < 0 ? `(${F(r.value * 144, 1)})` : F(r.value * 144, 1)}} = ${P(mvp(r.value), 1)}${mvp(r.value) < 0 ? T`\ \to\ 0\%\text{ (no short selling)}` : ''}`],
      ]);
    }
    upd();
  }

  function vizLine(root) {
    const f = frame(root, 'Find the steepest line', 'Share: 9%, 18%. Bond: 4%, 8%. Risk-free: 2.5%. Correlation: 0.2. Which mix should be combined with the risk-free asset?');
    const w = slider(f.ctr, { label: 'Weight of the share in the mix', min: 0, max: 1, step: 0.005, value: 0.25, format: p1 }, upd);
    const rf = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.035, step: 0.0025, value: RF, format: p2 }, upd);
    function upd() {
      const r = 0.2, E = x => x * RA + (1 - x) * RB, S = x => Math.sqrt(vr(x, r)), sh = x => (E(x) - rf.value) / S(x), tw = Math.min(1, tan(RA - rf.value, RB - rf.value, r)), k = sh(w.value), G = linspace(0, 1, 100);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 0.22], label: 'Volatility', format: p0 }, y: { domain: [0, 0.115], label: 'Expected return', format: p0 }, legend: [{ label: 'mixes of share and bond', color: C1 }, { label: 'our line', color: C2 }, { label: 'steepest line', color: C3 }], series: [{ type: 'line', data: [[0, rf.value], [0.22, rf.value + sh(tw) * 0.22]], color: C3, width: 2, dash: '6 4' }, { type: 'line', data: G.map(x => [S(x), E(x)]), color: C1, width: 3 }, { type: 'line', data: [[0, rf.value], [0.22, rf.value + k * 0.22]], color: C2, width: 2.5 }, { type: 'points', data: [[S(w.value), E(w.value)]], color: C2, r: 7 }, { type: 'points', data: [[S(tw), E(tw)]], color: C3, r: 6 }, { type: 'points', data: [[0, rf.value]], color: C4, r: 6 }] });
      f.out.innerHTML = `<span>Slope of our line (Sharpe ratio): <b>${n3(k)}</b></span><span>Highest possible: <b>${n3(sh(tw))}</b>, at <b>${p1(tw)}</b> share</span>`;
      const ea = RA - rf.value, eb = RB - rf.value, c = r * SA * SB, nu = ea * SB * SB - eb * c, de = ea * SB * SB + eb * SA * SA - (ea + eb) * c;
      explain(f.calc, [
        ['Return and volatility of our mix:', T`E = ${P(E(w.value), 2)},\qquad \sigma = ${P(S(w.value), 2)}`],
        ['Its Sharpe ratio:', T`\frac{${P(E(w.value), 2)} - ${P(rf.value, 2)}}{${P(S(w.value), 2)}} = ${F(k, 3)}`],
        ['Tangency weight from the formula:', T`\frac{${F(ea, 4)}\cdot 0.0064 - ${F(eb, 4)}\cdot 0.00288}{${F(ea, 4)}\cdot 0.0064 + ${F(eb, 4)}\cdot 0.0324 - ${F(ea + eb, 4)}\cdot 0.00288} = \frac{${F(nu, 7)}}{${F(de, 7)}} = ${P(nu / de, 1)}`],
      ]);
    }
    upd();
  }

  function vizError(root) {
    const f = frame(root, 'How far can we trust the optimizer?', 'The program calculates the “optimal” share weight from an estimated return. What if the estimate is wrong by a single percentage point?');
    const e = slider(f.ctr, { label: 'Estimated return of the share', min: 0.05, max: 0.13, step: 0.0025, value: 0.09, format: p2 }, upd);
    const d = slider(f.ctr, { label: 'Uncertainty of the estimate, ±', min: 0, max: 0.03, step: 0.0025, value: 0.01, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of share and bond', min: -0.3, max: 0.35, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const W = x => tan(x - RF, RB - RF, r.value), lo = Math.max(0.03, e.value - d.value), hi = e.value + d.value;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0.03, 0.16], label: 'Expected return of the share', format: p0 }, y: { domain: [0, 1], label: 'Weight of the share in the tangency portfolio', format: p0 }, series: [{ type: 'area', data: linspace(lo, hi, 30).map(x => [x, 0, W(x)]), color: C2, opacity: 0.18 }, { type: 'line', data: linspace(0.03, 0.16, 120).map(x => [x, W(x)]), color: C1, width: 3 }, { type: 'points', data: [[e.value, W(e.value)]], color: C1, r: 7 }, { type: 'points', data: [[lo, W(lo)], [hi, W(hi)]], color: C2, r: 5 }] });
      f.out.innerHTML = `<span>“Optimal” weight: <b>${p0(W(e.value))}</b></span><span>If we are wrong: anything between <b>${p0(W(lo))}</b> and <b>${p0(W(hi))}</b></span>`;
      explain(f.calc, [
        ['Excess returns:', T`e_A = ${P(e.value, 2)} - 2.5\% = ${P(e.value - RF, 2)},\qquad e_B = 1.5\%`],
        ['Weight with the estimate, and with the two limits:', T`${P(W(e.value), 1)}\quad (${P(lo, 2)}\to ${P(W(lo), 1)},\ ${P(hi, 2)}\to ${P(W(hi), 1)})`],
        ['The standard error of an average return, with 20 years of data and 18% volatility:', T`\frac{18\%}{\sqrt{20}} = ${P(0.18 / Math.sqrt(20), 1)}`],
        ['So in reality the estimate is much more uncertain than one percentage point. Therefore limits are set on the weights in practice, and the estimates are pulled towards a common value.', null],
      ]);
    }
    upd();
  }

  function vizUtil(root) {
    const f = frame(root, 'How much risk should I take?', 'The best risky mix has a return of 6.78% and a volatility of 11.26%. The question is only how much of it to buy.');
    const A = slider(f.ctr, { label: 'Risk aversion, A', min: 1, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    const y = slider(f.ctr, { label: 'Our choice: risky part, y', min: 0, max: 2.5, step: 0.05, value: 0.4, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Interest rate on borrowing', min: 0.025, max: 0.065, step: 0.005, value: 0.045, format: p1 }, upd);
    function upd() {
      const Q = 0.0678, s = 0.1126, U = x => (x <= 1 ? RF + x * (Q - RF) : Q + (x - 1) * (Q - b.value)) - A.value * x * x * s * s / 2;
      const l = (Q - RF) / (A.value * s * s), h = (Q - b.value) / (A.value * s * s), o = l <= 1 ? l : h >= 1 ? h : 1, u = U(y.value), uo = U(o);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 2.5], label: 'Part invested in the risky mix', format: p0 }, y: { domain: [-0.08, 0.09], label: 'Certainty equivalent return', format: p0 }, series: [{ type: 'vline', value: 1, color: MUTED }, { type: 'hline', value: RF, color: C4 }, { type: 'line', data: linspace(0, 2.5, 160).map(x => [x, U(x)]).filter(p => p[1] > -0.08), color: C1, width: 3 }, ...(u > -0.08 ? [{ type: 'points', data: [[y.value, u]], color: C2, r: 7 }] : []), ...(o <= 2.5 ? [{ type: 'points', data: [[o, uo]], color: C3, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Our choice is worth a certain <b>${p2(u)}</b></span><span>Best choice: y = <b>${p1(o)}</b>, worth <b>${p2(uo)}</b></span><span>${o > 1.0001 ? 'with borrowing' : o > 0.9999 ? 'neither lending nor borrowing' : 'the rest risk-free'}</span>`;
      explain(f.calc, [
        ['Return and volatility of our choice:', y.value <= 1 ? T`2.5\% + ${F(y.value, 2)}\cdot 4.28\% = ${P(RF + y.value * (Q - RF), 2)},\qquad ${F(y.value, 2)}\cdot 11.26\% = ${P(y.value * s, 2)}` : T`6.78\% + ${F(y.value - 1, 2)}\cdot(6.78\% - ${P(b.value, 1)}) = ${P(Q + (y.value - 1) * (Q - b.value), 2)},\qquad ${F(y.value, 2)}\cdot 11.26\% = ${P(y.value * s, 2)}`],
        ['Deduction for risk:', T`\tfrac{1}{2}\cdot ${F(A.value, 1)}\cdot ${F(y.value * s, 4)}^2 = ${P(A.value * (y.value * s) ** 2 / 2, 2)}`],
        [o > 1.0001 ? 'Best choice with borrowing, so the higher interest rate counts:' : o > 0.9999 ? 'With the deposit rate the optimum would be above 1, with the loan rate below 1, so it stays exactly at 1:' : 'Best choice:', T`${o > 1.0001 ? T`\frac{6.78\% - ${P(b.value, 1)}}{${F(A.value, 1)}\cdot 0.1126^2} = ${P(h, 1)}` : o > 0.9999 ? T`${P(l, 1)}\ \text{and}\ ${P(h, 1)}` : T`\frac{4.28\%}{${F(A.value, 1)}\cdot 0.1126^2} = ${P(l, 1)}`}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/portfolio',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 8',
    title: 'The Return and Risk of a Financial Portfolio',
    lead: 'A very cautious client keeps all their money in bonds, because shares are risky. Yet there is a mix that contains shares, earns more, and swings less. How can that be? In this module we follow the mathematics of portfolios to its end: from the variance of two assets to the question of how much risk is right for whom.',
    tex: T`E[r_P] = r_f + \htmlClass{c-beta}{\frac{E[r_Q] - r_f}{\sigma_Q}}\ \htmlClass{c-prem}{\sigma_P}`,
    legend: [['c-beta', 'price of risk: the market decides'], ['c-prem', 'amount of risk: we decide']],
    story: [
      ['pf-two', '<path d="M10 20 C30 4 40 4 60 20 S90 36 110 20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 34 C30 50 40 50 60 34 S90 18 110 34" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 56 H110" stroke="var(--hero-accent)" stroke-width="4"/>', 'Two assets', 'Swings against each other'],
      ['pf-min', '<path d="M104 8 C40 14 24 28 28 38 C32 50 60 54 92 56" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="27" cy="34" r="7" fill="var(--hero-accent)"/>', 'Minimum', 'The least risky mix'],
      ['pf-tan', '<path d="M104 14 C52 18 40 30 42 40 C44 50 66 54 96 56" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 48 L108 4" stroke="var(--hero-accent)" stroke-width="4"/>', 'Tangency', 'The best risky mix'],
      ['pf-opt', '<circle cx="24" cy="18" r="9" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 54 C10 36 38 36 38 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M52 40 H112" stroke="currentColor" stroke-width="4"/><circle cx="78" cy="40" r="9" fill="var(--hero-accent)"/>', 'Choice', 'How much is right for me?'],
    ],
    secs: [
      ['pf-theory', 'Theory', 'Theory: the only free lunch', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Portfolio</b><p>Assets held together; the sum of the weights is 1.</p></div>
<div><b>Diversification</b><p>Reducing risk by assets that do not move together perfectly.</p></div>
<div><b>Minimum-variance portfolio</b><p>The mix with the lowest possible risk.</p></div>
<div><b>Efficient portfolio</b><p>No other has a higher expected return with the same risk.</p></div>
<div><b>Risk-free asset</b><p>Its return is certain: volatility and covariance are zero.</p></div>
<div><b>Capital allocation line</b><p>All mixes of the risk-free asset and a risky portfolio.</p></div>
<div><b>Tangency portfolio</b><p>The risky portfolio with the highest Sharpe ratio.</p></div>
<div><b>Risk aversion</b><p>How much extra return somebody asks for uncertainty.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Around 1950 <b>Harry Markowitz</b> was reading a book on share valuation in the library of the University of Chicago. According to it a share is worth the present value of its expected dividends. “But then everyone should buy only the single best share”, he thought. In reality nobody does so, because risk also counts. That same afternoon he wrote down the variance of a portfolio, the cross terms included. In 1958 <b>James Tobin</b> added the risk-free asset, and it turned out that everybody should hold the <i>same</i> risky mix. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: two separate questions</h3>
<p><b>What</b> should we hold as a risky investment? This has the same answer for everyone. <b>How much</b> of it? This depends on the person. This is the two-fund separation theorem.</p>
<deal sep>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Investors only care about mean and variance.</b> For skewed payoffs, such as options, this is not enough.</p>
<p><b>2. The inputs are known.</b> In reality the estimate of expected returns is very inaccurate, and the optimizer enlarges exactly these errors.</p>
<p><b>3. Correlations are constant.</b> In a crisis they rise, when diversification is needed the most.</p>
<p><b>4. We can lend and borrow at the same rate.</b> If a loan is more expensive, the line has a break at the tangency portfolio.</p>
</div>`],
      ['pf-two', 'Two assets', 'Mean and variance of a portfolio', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Expected return</span>$$\footnotesize E[r_P] = w_A E[r_A] + w_B E[r_B]$$</div>
<div class="fcard"><span class="flabel">Variance</span>$$\footnotesize\sigma_P^2 = w_A^2\sigma_A^2 + w_B^2\sigma_B^2 + 2w_Aw_B\rho\sigma_A\sigma_B$$</div>
</div>
<p><b>Where does the third term come from?</b> From the square of a sum: $(a + b)^2 = a^2 + b^2 + 2ab$. If the two deviations have the same direction, the cross term increases risk, if they have opposite directions, it reduces it. If $\rho = 1$, volatility is the weighted average of the two, so there is no benefit. For every $\rho\lt 1$ it is lower.</p>
<table class="t"><tr><th>50–50%, volatilities 20% and 10%</th><th>ρ = 1</th><th>0.5</th><th>0</th><th>−0.5</th><th>−1</th></tr>
<tr><td>Volatility of the portfolio</td><td>15.0%</td><td>13.2%</td><td>11.2%</td><td>8.7%</td><td>5.0%</td></tr></table>
<h3>Many assets</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Same volatility and correlation, equal weights</span>$$\sigma_P^2 = \frac{\sigma^2}{N} + \frac{N - 1}{N}\rho\sigma^2$$</div></div>
<p>With $N$ assets there are $N$ variances, but $N(N - 1)$ covariances. The first term disappears as $N$ grows, the second tends to $\rho\sigma^2$: this is systematic risk. With $\sigma = 30\%$ and $\rho = 0.25$ one asset has 30.0%, ten have 17.1%, thirty have 15.7%, and the limit is 15.0%.</p>`],
      ['pf-min', 'Minimum', 'The minimum-variance portfolio and the efficient frontier', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Weight of A with the lowest variance</span>$$w_A^{MVP} = \frac{\sigma_B^2 - \sigma_{AB}}{\sigma_A^2 + \sigma_B^2 - 2\sigma_{AB}}$$</div></div>
<viz terms>
<details class="derive"><summary>Derivation</summary><p>Put $w_B = 1 - w_A$ into the variance, take the derivative by $w_A$, and set it to zero: $2w_A\sigma_A^2 - 2(1 - w_A)\sigma_B^2 + 2(1 - 2w_A)\sigma_{AB} = 0$. Expressing $w_A$ gives the formula. The second derivative is positive if $\rho\lt 1$, so this is indeed a minimum.</p></details>
<p>If we plot every mix in the risk–return plane, we get a curve. Its part <b>above</b> the minimum is the <b>efficient frontier</b>. The part below is not chosen by anybody, because with the same risk a higher return is available.</p>
<div class="box key"><p>A bond-only portfolio with 8% volatility is <b>not</b> efficient: a mix containing 10.7% shares has 7.76%, and even earns more.</p></div>`],
      ['pf-tan', 'Tangency', 'With a risk-free asset: the tangency portfolio', T`
<p>The volatility of the risk-free asset is zero, so its mixes with a risky portfolio Q lie on a straight line. The slope of this line is the Sharpe ratio of Q. We look for the steepest one.</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Capital allocation line</span>$$\footnotesize E[r_P] = r_f + \frac{E[r_Q] - r_f}{\sigma_Q}\,\sigma_P$$</div>
<div class="fcard"><span class="flabel">Tangency weight</span>$$\footnotesize w_A^T = \frac{e_A\sigma_B^2 - e_B\sigma_{AB}}{e_A\sigma_B^2 + e_B\sigma_A^2 - (e_A + e_B)\sigma_{AB}}$$</div>
</div>
<p>$e$ is the excess return over the risk-free rate.</p>
<viz line>
<p>If everybody sees the market in the same way, everybody holds the same risky portfolio. This can only be the <b>market portfolio</b>, since every share must belong to somebody. In this case the line is called the capital market line (CML).</p>
<viz error>`],
      ['pf-opt', 'Choice', 'The personal choice: how much risk?', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Utility = certainty equivalent</span>$$U = E[r] - \tfrac{1}{2}A\sigma^2$$</div>
<div class="fcard"><span class="flabel">Optimal risky part</span>$$y^* = \frac{E[r_Q] - r_f}{A\,\sigma_Q^2}$$</div>
</div>
<p>$A$ is risk aversion. $U$ is the risk-free return that would be worth the same to the investor as the risky portfolio. Returns and volatility are written as decimals.</p>
<viz util>
<details class="derive"><summary>Derivation of the optimal part</summary><p>$U(y) = r_f + y\,e_Q - \frac{1}{2}Ay^2\sigma_Q^2$. The derivative: $e_Q - Ay\sigma_Q^2 = 0$, hence $y^*$. The first euro invested in the risky mix brings return with practically no risk, the last one much risk. We stop where the two balance.</p></details>
<div class="compare">
<div><b>$y^*\lt 1$</b><p>Part of the money remains risk-free: a <b>lending</b> portfolio.</p></div>
<div><b>$y^*\gt 1$</b><p>More is invested than we have: a <b>borrowing</b>, leveraged portfolio.</p></div>
</div>`],
      ['pf-prac', 'In practice', 'How is it done in practice? Advice for a teacher couple', T`
<ol class="steps">
<li><b>Questions</b><span class="who">adviser</span><p>What is the money for, and when? How would they feel about a 15% loss? The questionnaire suggests a risk aversion of about 4.</p></li>
<li><b>Assumptions</b><p>Shares 9%, 18%; bonds 4%, 8%; correlation 0.2; money market 2.5%. These are not forecasts, but long-term averages.</p></li>
<li><b>Risky mix</b><p>The tangency portfolio: 55.5% shares, 44.5% bonds. Rounded: 55–45, because the exactness is only apparent.</p></li>
<li><b>Amount of risk</b><p>$y^* = 84\%$. So of the whole wealth 47% shares, 37% bonds, 16% money market.</p></li>
<li><b>Test of feelings</b><p>“In a very bad year you might have 85,000 instead of 100,000.” The couple fall silent. They reduce the risky part to 65%.</p></li>
<li><b>Written down</b><p>The weights and the limits of rebalancing go into the investment policy.</p></li>
</ol>`],
    ],
    deals: {
      sep: { w: 720, h: 250, aria: 'Two-fund separation', nodes: { M: { x: 110, y: 125, label: 'Investor', sub: 'decides how much risk', kind: 'me', w: 170 }, R: { x: 380, y: 45, label: 'Risk-free asset', sub: 'money market', kind: 'bank', w: 160 }, Q: { x: 380, y: 205, label: 'Tangency portfolio', sub: 'the same for everybody', kind: 'bank', w: 180 }, A: { x: 635, y: 120, label: 'Shares', kind: 'mkt', w: 110 }, B: { x: 635, y: 205, label: 'Bonds', kind: 'mkt', w: 110 } }, edges: [{ from: 'M', to: 'R', label: '16%', color: 'c4' }, { from: 'M', to: 'Q', label: '84%', color: 'c1' }, { from: 'Q', to: 'A', label: '55.5%', color: 'c3' }, { from: 'Q', to: 'B', label: '44.5%', color: 'c3' }], caption: 'A more cautious investor only changes the two arrows on the left. The arrows on the right are the same for all.' },
    },
    viz: { terms: vizTerms, line: vizLine, error: vizError, util: vizUtil },
    qa: [
      ['Why should a very risk-averse client not hold only bonds?', 'Because in our example bonds alone have a volatility of 8%, while the least risky mix contains 10.7% shares, has a volatility of 7.76%, and a higher expected return. A bond-only portfolio is therefore not efficient. A cautious client should also hold the tangency portfolio, only less of it, and keep the rest risk-free.', ['not efficient', 'minimum-variance mix', 'tangency plus risk-free']],
      ['What does the two-fund separation theorem state?', 'The investment decision and the financing decision can be separated. The composition of the optimal risky portfolio depends only on market data, so it is the same for everyone who has the same expectations. Risk aversion decides only the proportion between this portfolio and the risk-free asset.', ['same risky portfolio', 'risk aversion decides the proportion', 'homogeneous expectations']],
      ['Why does covariance dominate the risk of a large portfolio?', 'With N assets there are N variances, but N(N − 1) covariances. With equal weights the variances together have a weight of 1/N, which tends to zero, while the weight of the average covariance tends to one. So individual risk can be diversified, but co-movement cannot: this is systematic risk.', ['number of terms', '1/N → 0', 'average covariance remains']],
      ['What does the optimal risky part depend on?', 'It equals the excess return of the risky portfolio divided by the product of risk aversion and variance. A higher risk premium increases it, higher volatility and higher risk aversion reduce it. If it is above one, the investor borrows. If the loan rate is higher than the deposit rate, a whole range of investors will hold exactly one.', ['excess return / (A·variance)', 'above one: leverage', 'different loan rate: kink']],
      ['Why are the results of optimizers treated with caution?', 'The expected return is estimated with a large error: with 20 years of data and 18% volatility the standard error is 4 percentage points. The optimizer gives the largest weight to the assets whose return happens to be overestimated, so it amplifies errors, and gives extreme, unstable weights. Limits, shrinkage of the estimates or equal weights are therefore often used.', ['large estimation error', 'error maximization', 'extreme weights', 'limits, shrinkage']],
    ],
    probs: [
      ['The whole task, step by step', 'Share 9%, volatility 18%; bond 4%, 8%; ρ = 0.2; risk-free rate 2.5%. Minimum-variance portfolio, tangency portfolio, and the choice of an investor with A = 4?', [
        ['Covariance', T`$$0.2\cdot 0.18\cdot 0.08 = 0.00288$$`],
        ['Minimum variance', T`$$\frac{0.0064 - 0.00288}{0.0324 + 0.0064 - 0.00576} = 10.7\%$$ Return 4.53%, volatility 7.76%.`],
        ['Tangency portfolio', T`$$\frac{0.065\cdot 0.0064 - 0.015\cdot 0.00288}{0.0006716} = \frac{0.0003728}{0.0006716} = 55.5\%$$ The denominator is $0.065\cdot 0.0064 + 0.015\cdot 0.0324 - 0.08\cdot 0.00288$.`],
        ['Its data', T`$$E = 6.78\%,\quad\sigma = 11.26\%,\quad\text{Sharpe } = 0.38$$`],
        ['Choice', T`$$y^* = \frac{0.0428}{4\cdot 0.01268} = 84.3\%$$`],
        ['Weights', '46.8% shares, 37.5% bonds, 15.7% risk-free.']]],
      ['Three investors, two portfolios', 'Portfolio 1: 7% return, 12% volatility. Portfolio 2: 5%, 6%. Which one is chosen with A = 1, 4 and 8? At which A are they equally good?', [
        ['A = 1', T`$$7 - 0.72 = 6.28,\qquad 5 - 0.18 = 4.82:\ \text{first}$$`],
        ['A = 4', T`$$4.12\ \text{and}\ 4.28:\ \text{second}$$`],
        ['A = 8', T`$$1.24\ \text{and}\ 3.56:\ \text{second}$$`],
        ['Indifference', T`$$0.02 = \tfrac{1}{2}A(0.0144 - 0.0036)\ \Rightarrow\ A = 3.70$$`]]],
      ['Diversification', 'Volatility 30%, correlation 0.25, equal weights. Volatility with 2, 10 and 100 shares? What is the limit?', [
        ['2', T`$$\sqrt{0.045 + 0.5\cdot 0.0225} = 23.7\%$$`],
        ['10', T`$$\sqrt{0.009 + 0.9\cdot 0.0225} = 17.1\%$$`],
        ['100', T`$$\sqrt{0.0009 + 0.99\cdot 0.0225} = 15.2\%$$`],
        ['Limit', T`$$\sqrt{0.25}\cdot 30\% = 15\%$$`]]],
      ['Along the line', 'Tangency portfolio: 8%, 16%; risk-free rate 3%. What return belongs to 10% volatility? What is the optimal part with A = 2?', [
        ['Return', T`$$3 + \frac{5}{16}\cdot 10 = 6.125\%$$`],
        ['Optimal part', T`$$\frac{0.05}{2\cdot 0.0256} = 97.7\%$$`]]],
      ['Perfect opposites', 'ρ = −1, volatilities 20% and 10%. Which mix has no risk?', [
        ['Condition', T`$$w_A\cdot 20 = (1 - w_A)\cdot 10$$`],
        ['Result', T`$$w_A = \frac{10}{30} = 33.3\%$$`],
        ['Consequence', 'This mix must earn the risk-free rate, otherwise there would be arbitrage.']]],
    ],
    mcq: [
      ['When is there no diversification benefit?', ['ρ = −1', 'ρ = 0', 'ρ = 1'], 2, 'Volatility is then the weighted average.'],
      ['The slope of the capital allocation line is the:', ['Sharpe ratio', 'beta', 'risk aversion'], 0, 'Excess return per unit of volatility.'],
      ['With higher risk aversion the composition of the tangency portfolio is:', ['more cautious', 'riskier', 'unchanged'], 2, 'Only its share of the wealth changes.'],
      ['Number of different covariances among 10 assets:', ['45', '90', '100'], 0, '10 · 9/2; each occurs twice in the variance.'],
      ['E = 8%, σ = 20%, A = 3. Utility:', ['2%', '5%', '7.4%'], 0, '0.08 − 0.5 · 3 · 0.04.'],
      ['An efficient portfolio is:', ['the one with the lowest risk', 'the one with the highest return at a given risk', 'any mix'], 1, 'Only one of them is the minimum-variance portfolio.'],
      ['y* = 1.3 means that the investor:', ['borrows', 'lends', 'sells the market short'], 0, 'Invests more than their own money.'],
      ['Volatility 30%, ρ = 0.25, very many shares. The limit of portfolio volatility:', ['0%', '7.5%', '15%'], 2, '√0.25 · 30%.'],
      ['The covariance of the risk-free asset with a share:', ['0', '1', 'equals the share’s variance'], 0, 'It does not vary.'],
      ['For a risk-neutral investor A is:', ['negative', 'zero', 'one'], 1, 'Risk does not matter.'],
      ['Expected volatility doubles, everything else is unchanged. The optimal risky part:', ['is halved', 'falls to a quarter', 'doubles'], 1, 'Variance is in the denominator.'],
      ['The loan rate is higher than the deposit rate. The capital allocation line is:', ['steeper with borrowing', 'flatter with borrowing', 'unchanged'], 1, 'A break at the risky portfolio.'],
    ],
    sum: {
      formulas: [['risk of a mix of two', T`$w_A^2\sigma_A^2 + w_B^2\sigma_B^2 + 2w_Aw_B\sigma_{AB}$`, 'square root at the end'], ['least risky mix', T`$\dfrac{\sigma_B^2 - \sigma_{AB}}{\sigma_A^2 + \sigma_B^2 - 2\sigma_{AB}}$`, 'weight of A'], ['many similar assets', T`$\dfrac{\sigma^2}{N} + \dfrac{N-1}{N}\rho\sigma^2$`, 'equal weights'], ['mix with the risk-free asset', T`$r_f + \text{Sharpe}\cdot\sigma_P$`, ''], ['value of a portfolio for me', T`$E[r] - \tfrac12A\sigma^2$`, 'decimals'], ['how much risk', T`$\dfrac{E[r_Q] - r_f}{A\sigma_Q^2}$`, 'above 1: loan']],
      mistakes: [['Taking the average of volatilities.', 'Only right if ρ = 1.'], ['Calculating utility with percentages.', 'Decimals are needed.'], ['Putting the variance of A into the numerator of its own minimum-variance weight.', 'The weight of A depends on the risk of B.'], ['Thinking that a cautious investor holds a different risky mix.', 'They hold less of the same.']],
      terms: [['efficient frontier', 'best returns for each risk level'], ['tangency portfolio', 'highest Sharpe ratio'], ['capital market line', 'line through the market portfolio'], ['certainty equivalent', 'certain return of the same value'], ['separation theorem', 'what and how much are separate decisions'], ['leverage', 'investing borrowed money']],
      goals: [['Moments of a portfolio', '<a href="#pf-two">Part 1</a>, T3, P3, P5'], ['Minimum-variance and efficient portfolios', '<a href="#pf-min">Part 2</a>, <a href="#pf-tan">Part 3</a>, T1–T2, T5, P1'], ['Optimal choice', '<a href="#pf-opt">Part 4</a>, T4, P1–P2, P4']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>: portfolio mathematics has moved to Quantitative Methods. In 2026 the material is in <a href="#/cfa1/portfolio">Portfolio Mathematics</a> and <a href="#/cfa1pm/risk1">Portfolio Risk and Return: Part I</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { E: ['Expected return', ''], rf: ['Risk-free rate', ''], sQ: ['Volatility of the risky portfolio', ''], sP: ['Volatility of the portfolio', ''], w: ['Weight', ''], s: ['Volatility of an asset', ''], rho: ['Correlation', ''], sAB: ['Covariance', T`Correlation times the two volatilities.`], e: ['Excess return', 'Above the risk-free rate.'], A: ['Risk aversion', 'Higher for more cautious investors.'], y: ['Risky part', 'Share of the wealth in the risky portfolio.'], U: ['Utility', 'Risk-free return of the same value.'], N: ['Number of assets', ''] },
    symbols: [[T`\sigma_{AB}`, 'sAB'], [T`\sigma_Q`, 'sQ'], [T`\sigma_P`, 'sP'], [T`\sigma_A`, 's'], [T`\sigma_B`, 's'], [T`\rho`, 'rho'], ['r_f', 'rf'], [/(?<![A-Za-z\\])w_[AB]/, 'w'], [/(?<![A-Za-z\\])e_[ABQ]/, 'e'], [/E\[r_[PQAB]\]/, 'E'], ['U', 'U'], ['N', 'N'], [/(?<![A-Za-z\\_])y/, 'y']],
    terms: [['Sharpe ratio', 'Excess return over the risk-free rate, per unit of volatility.'], ['systematic risk', 'Risk common to the whole market, which cannot be diversified away.'], ['short selling', 'Selling a borrowed asset.'], ['market portfolio', 'All risky assets, weighted by their market value.'], ['optimizer', 'A program that searches for the best weights.'], ['shrinkage', 'Pulling estimates towards a common value to reduce errors.']],
  });
})();
