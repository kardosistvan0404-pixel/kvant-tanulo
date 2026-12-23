/* CFA Level I · Portfolio Management · Reading 83: Portfolio Risk and Return, Part I
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, button, mean, sdev, table } = KT.tools;

  function vizTwo(root) {
    const f = frame(root, 'Two assets, one curve', 'Bonds: 4% expected return, 6% volatility. Shares: 9% and 18%. What happens when we mix them?');
    const r = slider(f.ctr, { label: 'Correlation', min: -1, max: 1, step: 0.05, value: 0.1, format: n2 }, upd);
    const w = slider(f.ctr, { label: 'Weight of shares', min: 0, max: 1, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const M = x => x * 0.09 + (1 - x) * 0.04, S = (x, c = r.value) => Math.sqrt(Math.max(0, (x * 0.18) ** 2 + ((1 - x) * 0.06) ** 2 + 2 * x * (1 - x) * c * 0.18 * 0.06)), X = linspace(0, 1, 201), den = 0.18 ** 2 + 0.06 ** 2 - 2 * r.value * 0.18 * 0.06, wm = Math.min(1, Math.max(0, (0.06 ** 2 - r.value * 0.18 * 0.06) / den)), x = w.value, avg = x * 0.18 + (1 - x) * 0.06;
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 0.2], label: 'Volatility', format: p0 }, y: { domain: [0.03, 0.1], label: 'Expected return', format: p0 }, legend: [{ label: 'mixtures', color: C1 }, { label: 'correlation +1 and −1', color: MUTED }, { label: 'minimum variance', color: C3 }], series: [{ type: 'line', data: X.map(t => [S(t, 1), M(t)]), color: MUTED, width: 1.5, dash: '5 4' }, { type: 'line', data: X.map(t => [S(t, -1), M(t)]), color: MUTED, width: 1.5, dash: '5 4' }, { type: 'line', data: X.map(t => [S(t), M(t)]), color: C1, width: 3 }, { type: 'points', data: [[0.06, 0.04], [0.18, 0.09]], color: C4, r: 6 }, { type: 'points', data: [[S(wm), M(wm)]], color: C3, r: 7 }, { type: 'points', data: [[S(x), M(x)]], color: C2, r: 7 }], labels: [{ x: 0.06, y: 0.0365, text: 'bonds', dx: 6 }, { x: 0.18, y: 0.093, text: 'shares', dx: -34 }] });
      f.out.innerHTML = `<span>Return: <b>${p1(M(x))}</b></span><span>Volatility: <b>${p1(S(x))}</b></span><span>Benefit of diversification: <b>${p1(avg - S(x))}</b></span><span>Least risk at <b>${p0(wm)}</b> shares</span>`;
      explain(f.calc, [
        ['The expected return is a weighted average:', T`${F(x)}\cdot 9\% + ${F(1 - x)}\cdot 4\% = ${P(M(x), 1)}`],
        ['The variance is not. The third term depends on the correlation:', T`(${F(x)}\cdot 0.18)^2 + (${F(1 - x)}\cdot 0.06)^2 + 2\cdot ${F(x)}\cdot ${F(1 - x)}\cdot ${FP(r.value)}\cdot 0.18\cdot 0.06 = ${F(S(x) ** 2, 5)}`],
        ['Volatility is its square root, while the average of the two volatilities would be:', T`\sqrt{${F(S(x) ** 2, 5)}} = ${P(S(x), 1)}\ \lt\ ${P(avg, 1)}`.replace(r.value > 0.999 || x === 0 || x === 1 ? '\\lt' : '§', r.value > 0.999 || x === 0 || x === 1 ? '=' : '§')],
        [x < wm - 0.005 ? 'This mixture is below the minimum-variance point: with more shares both the return is higher and the risk is lower. Nobody should stay here.' : 'This mixture is on the efficient part of the curve.', null],
      ]);
    }
    upd();
  }

  function vizFront(root) {
    const f = frame(root, 'Efficient frontier', 'Three assets, 1500 random mixtures (no short sales). The best ones are on the upper left edge.');
    const c = slider(f.ctr, { label: 'Correlation between the assets', min: -0.3, max: 0.95, step: 0.05, value: 0.2, format: n2 }, upd);
    const t = slider(f.ctr, { label: 'Target return', min: 0.045, max: 0.115, step: 0.0025, value: 0.08, format: p1 }, upd);
    const m = [0.04, 0.08, 0.12], s = [0.07, 0.15, 0.26];
    function upd() {
      const R = rng(4), risk = w => { let v = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) v += w[i] * w[j] * s[i] * s[j] * (i === j ? 1 : c.value); return Math.sqrt(Math.max(0, v)); }, ret = w => w.reduce((a, x, i) => a + x * m[i], 0), pts = Array.from({ length: 1500 }, () => { const a = R(), b = R(), lo = Math.min(a, b), hi = Math.max(a, b), w = [lo, hi - lo, 1 - hi]; return [risk(w), ret(w)]; });
      const best = mu => { let b = null; for (let k = 0; k <= 400; k++) { const w3 = k / 400, w2 = (mu - 0.04 - 0.08 * w3) / 0.04, w1 = 1 - w2 - w3; if (w2 < -1e-9 || w1 < -1e-9) continue; const w = [w1, w2, w3], q = risk(w); if (!b || q < b.q) b = { q, w }; } return b; };
      const E = linspace(0.04, 0.12, 81).map(mu => [best(mu), mu]).filter(e => e[0]), g = E.reduce((a, e) => e[0].q < a[0].q ? e : a), B = best(t.value);
      draw(f.plot, { height: 320, autoFit: false, x: { domain: [0, 0.28], label: 'Volatility', format: p0 }, y: { domain: [0.03, 0.13], label: 'Expected return', format: p0 }, legend: [{ label: 'random mixtures', color: MUTED }, { label: 'efficient frontier', color: C3 }, { label: 'dominated part', color: C2 }], series: [{ type: 'points', data: pts, color: MUTED, r: 1.3 }, { type: 'line', data: E.filter(e => e[1] <= g[1] + 1e-9).map(e => [e[0].q, e[1]]), color: C2, width: 2.5, dash: '5 4' }, { type: 'line', data: E.filter(e => e[1] >= g[1] - 1e-9).map(e => [e[0].q, e[1]]), color: C3, width: 3.5 }, { type: 'points', data: [[g[0].q, g[1]]], color: C4, r: 7 }, { type: 'points', data: [[B.q, t.value]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Least risk for this return: <b>${p1(B.q)}</b></span><span>Weights: <b>${B.w.map(x => p0(Math.abs(x))).join(' / ')}</b></span><span>Global minimum: <b>${p1(g[0].q)}</b></span>`;
      explain(f.calc, [
        ['The return of the best mixture for the chosen target:', T`${F(B.w[0])}\cdot 4\% + ${F(Math.abs(B.w[1]))}\cdot 8\% + ${F(B.w[2])}\cdot 12\% = ${P(t.value, 1)}`],
        ['Of all mixtures with this return, this one has the lowest volatility:', T`\sigma = ${P(B.q, 1)}`],
        ['The point with the least risk of all: the global minimum-variance portfolio.', T`\sigma = ${P(g[0].q, 1)},\qquad E(R) = ${P(g[1], 1)}`],
        [t.value < g[1] - 1e-9 ? 'The target chosen is below this point, on the dominated part: with the same risk a higher return is also available.' : 'The target is on the efficient part.', null],
      ]);
    }
    upd();
  }

  function vizCal(root) {
    const f = frame(root, 'How much risk suits you?', 'Risk-free rate 3%, risky portfolio 9% with 16% volatility. The indifference curve touches the line at the best point.');
    const A = slider(f.ctr, { label: 'Risk aversion (A)', min: 1, max: 12, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      const w = 0.06 / (A.value * 0.0256), s = w * 0.16, m = 0.03 + w * 0.06, U = m - 0.5 * A.value * s * s, X = linspace(0, 0.4, 161), I = u => X.map(x => [x, u + 0.5 * A.value * x * x]).filter(q => q[1] <= 0.19);
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 0.4], label: 'Volatility', format: p0 }, y: { domain: [0, 0.19], label: 'Expected return', format: p0 }, legend: [{ label: 'capital allocation line', color: C1 }, { label: 'indifference curves', color: C4 }], series: [{ type: 'line', data: [[0, 0.03], [0.4, 0.03 + 0.4 * 0.375]], color: C1, width: 3 }, { type: 'line', data: I(U), color: C4, width: 3 }, { type: 'line', data: I(U + 0.015), color: C4, width: 1.5, dash: '4 4' }, { type: 'line', data: I(U - 0.015), color: C4, width: 1.5, dash: '4 4' }, { type: 'points', data: [[0.16, 0.09]], color: C3, r: 6 }, ...(s <= 0.4 ? [{ type: 'points', data: [[s, m]], color: C2, r: 8 }] : [])], labels: [{ x: 0.16, y: 0.078, text: 'risky portfolio', dx: 6 }] });
      f.out.innerHTML = `<span>In the risky portfolio: <b>${p0(w)}</b></span><span>Return: <b>${p1(m)}</b></span><span>Volatility: <b>${p1(s)}</b></span>${w > 1 ? '<span><b>With borrowing</b></span>' : ''}`;
      explain(f.calc, [
        ['Utility: return minus a penalty for risk.', T`U = E(R) - \tfrac{1}{2}A\sigma^2`],
        ['Best weight of the risky portfolio:', T`w^* = \frac{E(R_p) - R_f}{A\,\sigma_p^2} = \frac{9\% - 3\%}{${F(A.value, 1)}\cdot 0.16^2} = ${F(w)}`],
        ['Return and volatility:', T`3\% + ${F(w)}\cdot 6\% = ${P(m, 1)},\qquad ${F(w)}\cdot 16\% = ${P(s, 1)}`],
        [w > 1 ? 'More than 100%: the investor borrows at the risk-free rate, and buys more of the risky portfolio from this.' : `The rest, ${p0(1 - w)}, goes into the risk-free asset.`, null],
        ['The more risk averse somebody is, the steeper the curve, and the further left it touches the line.', null],
      ]);
    }
    upd();
  }

  function vizCorr(root) {
    const f = frame(root, 'What does the correlation look like?', '60 months, two shares. Each point is one month.');
    const c = slider(f.ctr, { label: 'True correlation', min: -1, max: 1, step: 0.05, value: 0.6, format: n2 }, upd);
    let seed = 2; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), g = () => normal(R), a = [], b = []; for (let i = 0; i < 60; i++) { const z = g(), u = g(); a.push(0.01 + 0.05 * z); b.push(0.008 + 0.07 * (c.value * z + Math.sqrt(1 - c.value ** 2) * u)); }
      const ma = mean(a), mb = mean(b), cov = a.reduce((s, x, i) => s + (x - ma) * (b[i] - mb), 0) / 59, r = cov / (sdev(a) * sdev(b));
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [-0.18, 0.2], label: 'Return of share A', format: p0 }, y: { domain: [-0.25, 0.27], label: 'Return of share B', format: p0 }, series: [{ type: 'vline', value: ma, color: MUTED }, { type: 'hline', value: mb, color: MUTED }, { type: 'points', data: a.map((x, i) => [x, b[i]]), color: C1, r: 4 }] });
      f.out.innerHTML = `<span>Sample correlation: <b>${n2(r)}</b></span><span>Covariance: <b>${KT.tools.n4(cov)}</b></span>`;
      explain(f.calc, [
        ['Sample covariance: average of the products of the deviations from the means, with a denominator of 59.', T`Cov = ${F(cov, 5)}`],
        ['Standard deviations:', T`s_A = ${P(sdev(a), 1)},\qquad s_B = ${P(sdev(b), 1)}`],
        ['Correlation: covariance without a unit, between −1 and 1.', T`\frac{${F(cov, 5)}}{${F(sdev(a), 4)}\cdot ${F(sdev(b), 4)}} = ${F(r)}`],
        ['The value from the sample is not exactly the true one. Try a new sample: this is the estimation error.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1pm/risk1',
    kicker: 'CFA Level I · Portfolio Management · Reading 83',
    title: 'Portfolio Risk and Return, Part I',
    lead: 'An ice cream seller is ruined by a rainy summer, an umbrella maker by a sunny one. Whoever owns half of both sleeps well in either case. This is the whole secret of diversification: it is not the number of things we hold that matters, but that they do not go wrong at the same time. This chapter turns the idea into numbers, and finds the best mixtures.',
    tex: T`\sigma_p^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\,\rho_{12}\,\sigma_1\sigma_2`,
    legend: [['c-beta', 'own risk of the two assets'], ['c-prem', 'effect of moving together']],
    story: [
      ['p1-ass', '<circle cx="24" cy="50" r="6" fill="currentColor"/><circle cx="52" cy="38" r="7" fill="currentColor"/><circle cx="78" cy="28" r="8" fill="var(--hero-accent)"/><circle cx="102" cy="14" r="9" fill="var(--hero-accent)"/>', 'Asset classes', 'More risk, more return'],
      ['p1-stat', '<circle cx="30" cy="46" r="4" fill="currentColor"/><circle cx="44" cy="36" r="4" fill="currentColor"/><circle cx="58" cy="40" r="4" fill="currentColor"/><circle cx="72" cy="24" r="4" fill="currentColor"/><circle cx="90" cy="18" r="4" fill="currentColor"/><path d="M20 52 L104 12" stroke="var(--hero-accent)" stroke-width="4"/>', 'Measurement', 'Variance, correlation'],
      ['p1-front', '<path d="M104 10 C56 14 30 24 28 34 C28 44 50 50 76 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M104 10 C56 14 30 24 28 34" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Frontier', 'The best mixtures'],
      ['p1-cal', '<path d="M12 48 L106 14" stroke="currentColor" stroke-width="3"/><path d="M16 34 C40 36 62 30 84 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Choice', 'Risk aversion and the CAL'],
    ],
    secs: [
      ['p1-theory', 'Theory', 'Theory: do not go wrong at the same time', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Expected return</b><p>Average of the possible returns weighted by probability.</p></div>
<div><b>Variance, volatility</b><p>How much returns scatter around the mean. Volatility is the square root of variance.</p></div>
<div><b>Covariance</b><p>Do two returns move together? With a unit, difficult to interpret.</p></div>
<div><b>Correlation</b><p>The same on a scale from −1 to 1.</p></div>
<div><b>Risk aversion</b><p>Of two equal expected returns we choose the safer one.</p></div>
<div><b>Utility</b><p>How valuable is a portfolio to us, risk included?</p></div>
<div><b>Indifference curve</b><p>Combinations of risk and return equally good for us.</p></div>
<div><b>Capital allocation line (CAL)</b><p>Mixtures of the risk-free asset and a risky portfolio.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1952 <b>Harry Markowitz</b> was reading in the library of the University of Chicago a book according to which one should buy the share with the highest expected dividends. He was struck by the idea: if only the return counted, everyone would buy a single share. But nobody does. So people also look at the risk, and at the risk of the <i>whole</i>. He wrote his dissertation on this. At his defence Milton Friedman remarked, half joking, that this was not economics. In 1990 he received the Nobel Prize for it. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: return is averaged, risk is not</h3>
<p>The expected return of a portfolio is the average of its parts. Its risk is <b>less</b> than the average, unless everything moves together perfectly. This difference is a gift: we do not have to give up any return for it. It is often called the only free lunch in finance.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Investors are risk averse.</b> They demand a higher expected return for more risk. All models are built on this.</p>
<p><b>2. Only mean and variance count.</b> In reality returns are negatively skewed and have fat tails: large falls are more common than the bell curve says.</p>
<p><b>3. Correlations are stable.</b> They are not. In a crisis they jump, and part of the diversification disappears.</p>
<p><b>4. We know the inputs.</b> We only estimate them, from past data. Small errors in expected return may cause large differences in the best weights.</p>
</div>`],
      ['p1-ass', 'Asset classes', 'Features of the main asset classes', T`
<p>In the long run the order is the same almost everywhere in the world: whatever fluctuated more brought more on average.</p>
<table class="t"><tr><th>Asset class</th><th>Average return</th><th>Fluctuation</th></tr>
<tr><td>Small company shares</td><td>highest</td><td>highest</td></tr>
<tr><td>Large company shares</td><td>high</td><td>high</td></tr>
<tr><td>Corporate bonds</td><td>medium</td><td>medium</td></tr>
<tr><td>Long government bonds</td><td>medium</td><td>medium</td></tr>
<tr><td>Treasury bills</td><td>lowest</td><td>lowest</td></tr>
<tr><td>Inflation</td><td>a little below bills</td><td></td></tr></table>
<p>In <b>real terms</b> (after inflation) treasury bills hardly brought anything, large shares in the American market about 7% a year on average since 1926. Within this, single years ranged from −40% to +50%.</p>
<div class="compare">
<div><b>Negative skewness</b><p>Large falls are more common than equally large rises.</p></div>
<div><b>Fat tails (kurtosis above 3)</b><p>Extreme days are much more common than under the normal distribution.</p></div>
<div><b>Liquidity</b><p>Whatever is difficult to sell is cheaper, and has a higher expected return. Important in emerging markets and with weak bonds.</p></div>
</div>`],
      ['p1-stat', 'Measurement', 'Variance, covariance and correlation', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Sample variance</span>$$s^2 = \frac{\sum_t (R_t - \bar R)^2}{T - 1}$$</div>
<div class="fcard"><span class="flabel">Sample covariance</span>$$\footnotesize Cov_{12} = \frac{\sum_t (R_{1t} - \bar R_1)(R_{2t} - \bar R_2)}{T - 1}$$</div>
<div class="fcard"><span class="flabel">Correlation</span>$$\rho_{12} = \frac{Cov_{12}}{\sigma_1\sigma_2}$$</div>
</div>
<viz corr>
<table class="t"><tr><th>Correlation</th><th>Meaning</th></tr>
<tr><td>+1</td><td>deviations from the mean are always proportional, in the same direction</td></tr>
<tr><td>0</td><td>no linear relationship</td></tr>
<tr><td>−1</td><td>proportional in the opposite direction</td></tr></table>
<p>For the entire population the denominator is $T$, for a sample $T - 1$. With historical data we practically always have a sample.</p>`],
      ['p1-two', 'Mixing', 'Risk of a portfolio of two assets', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Expected return</span>$$E(R_p) = w_1E(R_1) + w_2E(R_2)$$</div>
<div class="fcard"><span class="flabel">Variance</span>$$\small \sigma_p^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho_{12}\sigma_1\sigma_2$$</div>
</div>
<viz two>
<table class="t"><tr><th>Correlation</th><th>Volatility of the portfolio</th><th>Diversification</th></tr>
<tr><td>+1</td><td>$w_1\sigma_1 + w_2\sigma_2$, the plain average</td><td>none</td></tr>
<tr><td>less than 1</td><td>less than the average</td><td>there is some</td></tr>
<tr><td>0</td><td>$\sqrt{w_1^2\sigma_1^2 + w_2^2\sigma_2^2}$</td><td>significant</td></tr>
<tr><td>−1</td><td>$|w_1\sigma_1 - w_2\sigma_2|$, may be zero</td><td>complete, with the right weights</td></tr></table>
<details class="derive"><summary>Why is it the plain average if the correlation is 1?</summary><p>Write 1 in place of ρ:</p>$$w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\sigma_1\sigma_2 = (w_1\sigma_1 + w_2\sigma_2)^2$$<p>This is a complete square, whose root is the average. If ρ is smaller than 1, the third term is smaller, so the root is smaller too.</p></details>`],
      ['p1-front', 'Frontier', 'Minimum-variance and efficient frontier', T`
<viz front>
<table class="t"><tr><th>Concept</th><th>What is it?</th></tr>
<tr><td><b>Minimum-variance frontier</b></td><td>for each expected return the mixture of the lowest risk</td></tr>
<tr><td><b>Global minimum-variance portfolio</b></td><td>its leftmost point: the least risk of all</td></tr>
<tr><td><b>Efficient frontier</b></td><td>the part above this point: for each risk the highest expected return</td></tr></table>
<div class="box key"><p>A risk-averse investor chooses only from the efficient frontier. Everything else is dominated: at the same risk there is something with a higher return.</p></div>`],
      ['p1-cal', 'Choice', 'Risk aversion and the choice of a portfolio', T`
<p>We toss a coin. Heads: 100, tails: nothing. Or you can get 50 for certain. Which one do you choose?</p>
<div class="compare">
<div><b>Risk averse</b><p>The certain 50. They would perhaps even accept 40.</p></div>
<div><b>Risk neutral</b><p>It is all the same: both are worth 50 on average.</p></div>
<div><b>Risk seeking</b><p>The game.</p></div>
</div>
<h3>The risk-free asset</h3>
<p>The volatility of the risk-free asset is zero, and it is not correlated with anything. So in a mixture everything becomes simple:</p>
<div class="fgrid">
<div class="fcard"><span class="flabel">Return</span>$$\small E(R) = w\,E(R_p) + (1 - w)R_f$$</div>
<div class="fcard"><span class="flabel">Volatility</span>$$\sigma = w\,\sigma_p$$</div>
</div>
<p>In the risk-return diagram this is a <b>straight line</b>: the <b>capital allocation line</b>. According to the <b>two-fund separation theorem</b> every investor holds the same two things, the best risky portfolio and the risk-free asset, only in different proportions.</p>
<viz cal>`],
      ['p1-prac', 'In practice', 'How is it done in practice? Mixing a first portfolio', T`
<p>Nora has saved 60 thousand euros, and does not need it for ten years. An adviser helps.</p>
<ol class="steps">
<li><b>Data</b><span class="who">adviser</span><p>Bond fund: 3.5% expected, 5% volatility. Share fund: 7.5% and 16%. Correlation of the last ten years: 0.15.</p></li>
<li><b>First idea: only bonds</b><p>“I do not like risk.”</p></li>
<li><b>Surprise</b><p>With 7% shares the volatility is 4.9%, <i>less</i> than with none, and the return is higher. A pure bond portfolio is not efficient.</p></li>
<li><b>How much more?</b><p>They look at the bad years. With 40% shares the volatility is 7.4%; a bad year, two standard deviations down, is about −10%, that is 6 thousand euros.</p></li>
<li><b>Decision</b><span class="who">Nora</span><p>“I can bear this.” 24 thousand in shares, 36 thousand in bonds. Expected return: 5.1%.</p></li>
<li><b>Warning</b><p>In 2022 shares and bonds fell together. Correlation is not a law of nature.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { corr: vizCorr, two: vizTwo, front: vizFront, cal: vizCal },
    qa: [
      ['Why does diversification reduce risk?', 'Because the returns of assets are not perfectly correlated, so a part of their deviations cancel each other out. The expected return of a portfolio is the weighted average of those of its assets, but its standard deviation is less than the weighted average whenever the correlation is below one. The lower the correlation, the larger the reduction. With perfect negative correlation risk could be eliminated entirely with suitable weights.', ['imperfect correlation', 'return averaged', 'risk below average', 'lower correlation, more benefit']],
      ['Explain the minimum-variance frontier, the efficient frontier and the global minimum-variance portfolio.', 'The minimum-variance frontier contains, for each expected return, the portfolio with the least risk. Its leftmost point is the global minimum-variance portfolio, with the lowest risk of all. The part above it is the efficient frontier, which gives the highest expected return for each level of risk. A risk-averse investor chooses only efficient portfolios, since the others are dominated.', ['least risk for each return', 'leftmost point', 'upper part', 'dominated portfolios']],
      ['What is the difference between covariance and correlation?', 'Both measure how two returns move together. Covariance depends on the size of the volatilities, its unit is the square of the unit of return, so its value is difficult to interpret. Correlation is the covariance divided by the product of the two standard deviations, so it has no unit, and is always between −1 and 1.', ['co-movement', 'units', 'standardized', 'range']],
      ['How does an investor choose their optimal portfolio?', 'Combining the best risky portfolio with the risk-free asset gives the capital allocation line. The preferences of the investor are shown by indifference curves, which slope upward and are steeper for those who are more risk averse. The optimum is where the highest reachable indifference curve touches the line. A more risk-averse investor holds more of the risk-free asset, a less risk-averse one more of the risky portfolio, possibly with borrowing.', ['CAL', 'indifference curves', 'tangency', 'steeper if more risk averse']],
      ['Why is it not enough to describe returns by the mean and the variance?', 'Because the distribution of returns is not normal. It is negatively skewed, so large losses are more common than equally large gains, and it has excess kurtosis, so extreme events on both sides are more frequent. Moreover, liquidity also affects price and expected return. An investor who looks only at the standard deviation underestimates the danger of large losses.', ['negative skewness', 'fat tails', 'liquidity', 'underestimated losses']],
    ],
    probs: [
      ['Mean, variance, covariance', 'Yearly returns of two funds. A: 12%, −4%, 7%. B: 8%, 1%, 9%. How much are the means, the sample standard deviations and the correlation?', [
        ['Means', T`$$\bar R_A = \frac{12 - 4 + 7}{3} = 5\%,\qquad \bar R_B = \frac{8 + 1 + 9}{3} = 6\%$$`],
        ['Deviations', T`A: $7, -9, 2$. B: $2, -5, 3$.`],
        ['Standard deviations', T`$$s_A = \sqrt{\frac{49 + 81 + 4}{2}} = 8.19\%,\qquad s_B = \sqrt{\frac{4 + 25 + 9}{2}} = 4.36\%$$`],
        ['Covariance (in percent squared)', T`$$\frac{7\cdot 2 + 9\cdot 5 + 2\cdot 3}{2} = 32.5$$`],
        ['Correlation', T`$$\frac{32.5}{8.19\cdot 4.36} = 0.911$$`]]],
      ['Volatility of a portfolio', '40% shares (volatility 22%), 60% bonds (volatility 8%), correlation 0.25. How much is the volatility? How much would it be with a correlation of 1?', [
        ['Own terms', T`$$(0.4\cdot 0.22)^2 = 0.007744,\qquad (0.6\cdot 0.08)^2 = 0.002304$$`],
        ['Cross term', T`$$2\cdot 0.4\cdot 0.6\cdot 0.25\cdot 0.22\cdot 0.08 = 0.002112$$`],
        ['Volatility', T`$$\sqrt{0.012160} = 11.0\%$$`],
        ['With a correlation of 1', T`$$0.4\cdot 22\% + 0.6\cdot 8\% = 13.6\%$$`]]],
      ['Perfect hedge', 'Two assets, correlation −1. Volatilities: 20% and 30%. With what weights will risk be zero?', [
        ['Condition', T`$$w_1\cdot 20\% = (1 - w_1)\cdot 30\%$$`],
        ['Solution', T`$$w_1 = \frac{30}{20 + 30} = 60\%,\qquad w_2 = 40\%$$`],
        ['Logic', 'More of the calmer one is needed to balance the wilder one.']]],
      ['Minimum-variance weight', 'Volatilities 15% and 25%, correlation 0.1. How much of the first asset is in the global minimum-variance portfolio? (Extra: the formula is not required in the exam.)', [
        ['Formula', T`$$w_1 = \frac{\sigma_2^2 - \rho\sigma_1\sigma_2}{\sigma_1^2 + \sigma_2^2 - 2\rho\sigma_1\sigma_2}$$`],
        ['Substitution', T`$$\frac{0.0625 - 0.00375}{0.0225 + 0.0625 - 0.0075} = \frac{0.05875}{0.0775} = 75.8\%$$`],
        ['Volatility', T`$$\sqrt{0.758^2\cdot 0.0225 + 0.242^2\cdot 0.0625 + 2\cdot 0.758\cdot 0.242\cdot 0.00375} = 13.4\%$$ Less than the 15% of the calmer asset.`]]],
      ['On the capital allocation line', 'Risk-free rate 2%, risky portfolio 8% with 15% volatility. An investor would accept 9% volatility. What proportions should they choose, and what return can they expect?', [
        ['Weight', T`$$w = \frac{9\%}{15\%} = 60\%$$`],
        ['Expected return', T`$$0.6\cdot 8\% + 0.4\cdot 2\% = 5.6\%$$`]]],
    ],
    mcq: [
      ['In the long run the lowest average return and risk belonged to:', ['treasury bills', 'corporate bonds', 'small company shares'], 0, 'In real terms they hardly brought anything.'],
      ['The distribution of share returns typically has:', ['positive skewness and thin tails', 'negative skewness and fat tails', 'the shape of a normal distribution'], 1, 'Large falls are more common than expected.'],
      ['A risk-averse investor faces two portfolios with the same expected return. They choose:', ['the one with lower risk', 'the one with higher risk', 'either of them'], 0, 'This is the definition.'],
      ['Covariance 0.012, standard deviations 0.2 and 0.15. Correlation:', ['0.36', '0.40', '0.60'], 1, '0.012 / 0.03.'],
      ['The volatility of a two-asset portfolio equals the weighted average of volatilities if the correlation is:', ['0', '+1', '−1'], 1, 'Then there is no diversification.'],
      ['50% each of two uncorrelated assets, both with 20% volatility. Portfolio volatility:', ['10.0%', '14.1%', '20.0%'], 1, '20% / √2.'],
      ['The efficient frontier is:', ['the entire minimum-variance frontier', 'its part above the global minimum-variance portfolio', 'its part below it'], 1, 'For each risk the highest return.'],
      ['The indifference curves of a more risk-averse investor are:', ['steeper', 'flatter', 'downward sloping'], 0, 'They ask for more extra return for the same extra risk.'],
      ['The capital allocation line is straight because:', ['the risk-free asset has zero volatility', 'investors are alike', 'returns are normal'], 0, 'So the volatility of the mixture is proportional to the weight.'],
      ['70% in a risky portfolio with 20% volatility, 30% risk-free. Volatility of the whole:', ['14%', '17%', '20%'], 0, '0.7 · 20%.'],
      ['According to the two-fund separation theorem investors differ in:', ['which risky assets they choose', 'how they divide money between the risky portfolio and the risk-free asset', 'nothing'], 1, 'The risky portfolio is the same.'],
      ['If the correlation between two assets falls, the volatility of a long-only portfolio of the two:', ['falls', 'rises', 'does not change'], 0, 'The third term decreases.'],
    ],
    sum: {
      formulas: [
        ['expected return', T`$w_1E(R_1) + w_2E(R_2)$`, ''],
        ['variance of two assets', T`$w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho_{12}\sigma_1\sigma_2$`, ''],
        ['correlation', T`$\dfrac{Cov_{12}}{\sigma_1\sigma_2}$`, 'between −1 and 1'],
        ['with a risk-free asset', T`$\sigma = w\sigma_p$`, ''],
        ['utility', T`$E(R) - \tfrac12 A\sigma^2$`, T`$A$: risk aversion`],
      ],
      mistakes: [['Averaging volatilities.', 'This is right only with a correlation of 1.'], ['Forgetting the 2 in the cross term.', 'Two pairs: 1-2 and 2-1.'], ['Dividing by T instead of T − 1.', 'For a sample it is T − 1.'], ['Calling the whole left edge efficient.', 'Only the part above the minimum-variance point.'], ['Mixing up variance and volatility in the solution.', 'Take the square root at the end.']],
      terms: [['risk aversion', 'less risk at the same return'], ['diversification', 'reducing risk by combining'], ['global minimum-variance portfolio', 'least risk of all'], ['efficient frontier', 'best return for each risk'], ['CAL', 'capital allocation line'], ['two-fund separation', 'everyone holds the same risky portfolio'], ['utility', 'usefulness adjusted for risk']],
      goals: [['Major asset classes', '<a href="#p1-ass">Part 1</a>, T5'], ['Mean, variance, covariance, correlation', '<a href="#p1-stat">Part 2</a>, T3, P1'], ['Portfolio standard deviation, imperfect correlation', '<a href="#p1-two">Part 3</a>, T1, P2, P3'], ['Minimum-variance and efficient frontier', '<a href="#p1-front">Part 4</a>, T2, P4'], ['Risk aversion and optimal portfolio', '<a href="#p1-cal">Part 5</a>, T4, P5']],
      note: '<b>Which year is your exam?</b> The Portfolio Management readings are the same in 2026 and 2027.',
    },
    defs: { w1: ['Weight of asset 1', 'Share in the value of the portfolio.'], w2: ['Weight of asset 2', T`$w_2 = 1 - w_1$.`], s1: ['Volatility of asset 1', ''], s2: ['Volatility of asset 2', ''], sp: ['Volatility of the portfolio', ''], rho: ['Correlation of the two returns', 'Between −1 and 1.'], cov: ['Covariance', 'Average product of deviations from the means.'], Rf: ['Risk-free rate', ''], A: ['Risk aversion', 'The larger it is, the less risk is accepted.'], w: ['Weight of the risky portfolio', ''], T: ['Number of periods', ''], U: ['Utility', 'Return corrected with a penalty for risk.'] },
    symbols: [[/(?<![A-Za-z\\])w_1/, 'w1'], [/(?<![A-Za-z\\])w_2/, 'w2'], [/\\sigma_1/, 's1'], [/\\sigma_2/, 's2'], [/\\sigma_p/, 'sp'], [/\\rho_\{12\}/, 'rho'], [/\\rho/, 'rho'], [/Cov_\{12\}/, 'cov'], [/(?<![A-Za-z\\])R_f/, 'Rf'], [/(?<![A-Za-z\\{])A(?![A-Za-z])/, 'A'], [/(?<![A-Za-z\\_])U(?![A-Za-z])/, 'U']],
    terms: [['dominated', 'There is another choice that is better in every respect.'], ['skewness', 'Asymmetry of a distribution.'], ['kurtosis', 'Thickness of the tails of a distribution.'], ['emerging markets', 'Markets of developing countries.'], ['estimation error', 'Difference between the sample value and the true one.'], ['liquidity', 'How quickly and cheaply it can be sold.']],
  });
})();
