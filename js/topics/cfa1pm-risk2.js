/* CFA Level I · Portfolio Management · Reading 84: Portfolio Risk and Return, Part II
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, rng, normal, button, mean } = KT.tools;

  function vizCml(root) {
    const f = frame(root, 'Which line is the best?', 'The efficient frontier of risky assets, and mixtures with the risk-free asset. Choose the risky portfolio.');
    const rf = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.045, step: 0.0025, value: 0.03, format: p2 }, upd);
    const w = slider(f.ctr, { label: 'Risky portfolio on the frontier', min: 0, max: 1, step: 0.01, value: 0.8, format: p0 }, upd);
    const S = x => Math.sqrt((x * 0.22) ** 2 + ((1 - x) * 0.1) ** 2 + 2 * x * (1 - x) * 0.1 * 0.22 * 0.1), M = x => 0.055 + x * 0.055;
    function upd() {
      const X = linspace(0, 1, 201), sh = x => (M(x) - rf.value) / S(x); let b = 0; X.forEach(x => { if (sh(x) > sh(b)) b = x; });
      draw(f.plot, { height: 310, autoFit: false, x: { domain: [0, 0.26], label: 'Volatility', format: p0 }, y: { domain: [0, 0.15], label: 'Expected return', format: p0 }, legend: [{ label: 'risky portfolios', color: C1 }, { label: 'chosen line (CAL)', color: C2 }, { label: 'best line (CML)', color: C3 }], series: [{ type: 'line', data: X.map(x => [S(x), M(x)]), color: C1, width: 3 }, { type: 'line', data: [[0, rf.value], [0.26, rf.value + 0.26 * sh(b)]], color: C3, width: 2.5 }, { type: 'line', data: [[0, rf.value], [0.26, rf.value + 0.26 * sh(w.value)]], color: C2, width: 2.5, dash: '6 4' }, { type: 'points', data: [[S(w.value), M(w.value)]], color: C2, r: 7 }, { type: 'points', data: [[S(b), M(b)]], color: C3, r: 7 }], labels: [{ x: S(b), y: M(b) + 0.008, text: 'tangency', dx: -56 }] });
      f.out.innerHTML = `<span>Slope of your line: <b>${n2(sh(w.value))}</b></span><span>Best slope: <b>${n2(sh(b))}</b></span>`;
      explain(f.calc, [
        ['Slope of the line = extra return per unit of volatility = Sharpe ratio:', T`\frac{E(R_p) - R_f}{\sigma_p} = \frac{${P(M(w.value), 1)} - ${P(rf.value, 2)}}{${P(S(w.value), 1)}} = ${F(sh(w.value))}`],
        ['The steepest line just touches the frontier. Its point of tangency:', T`E(R) = ${P(M(b), 1)},\quad \sigma = ${P(S(b), 1)},\quad \text{slope} = ${F(sh(b))}`],
        [Math.abs(sh(w.value) - sh(b)) < 0.003 ? 'You have found it. If everybody has the same expectations, everybody chooses this one, therefore this is the market portfolio.' : 'At every level of risk the green line gives more. No sensible investor would remain on the pink one.', null],
      ]);
    }
    upd();
  }

  function vizDiv(root) {
    const f = frame(root, 'What remains of the risk?', 'More and more shares with equal weights. Each has the same volatility and the same correlation with the others.');
    const s = slider(f.ctr, { label: 'Volatility of one share', min: 0.15, max: 0.6, step: 0.01, value: 0.35, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Average correlation', min: 0, max: 0.9, step: 0.05, value: 0.3, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Number of shares', min: 1, max: 60, step: 1, value: 15, format: n0 }, upd);
    function upd() {
      const V = k => s.value * Math.sqrt(1 / k + (1 - 1 / k) * c.value), lim = s.value * Math.sqrt(c.value), v = V(n.value), X = linspace(1, 60, 60);
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [1, 60], label: 'Number of shares', format: n0 }, y: { domain: [0, s.value * 1.1], label: 'Volatility of the portfolio', format: p0 }, legend: [{ label: 'total risk', color: C1 }, { label: 'systematic risk', color: C2 }], series: [{ type: 'area', data: X.map(k => [k, V(k)]), base: 0, color: C1 }, { type: 'line', data: X.map(k => [k, V(k)]), color: C1, width: 3 }, { type: 'hline', value: lim, color: C2 }, { type: 'points', data: [[n.value, v]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>Volatility: <b>${p1(v)}</b></span><span>Cannot be diversified away: <b>${p1(lim)}</b></span><span>Part of the avoidable risk eliminated: <b>${s.value - lim > 1e-9 ? p0((s.value - v) / (s.value - lim)) : 'n/a'}</b></span>`;
      explain(f.calc, [
        ['Volatility of an equally weighted portfolio:', T`\sigma\sqrt{\frac{1}{n} + \left(1 - \frac{1}{n}\right)\rho} = ${P(s.value, 0)}\cdot\sqrt{\frac{1}{${n.value}} + ${F(1 - 1 / n.value, 3)}\cdot ${F(c.value)}} = ${P(v, 1)}`],
        ['Even with infinitely many shares this remains:', T`${P(s.value, 0)}\cdot\sqrt{${F(c.value)}} = ${P(lim, 1)}`],
        ['The first ten or twenty shares bring almost the entire benefit. What remains is the common movement: systematic risk.', null],
      ]);
    }
    upd();
  }

  function vizBeta(root) {
    const f = frame(root, 'Beta from a regression', '60 months: excess return of a share against that of the market.');
    const b = slider(f.ctr, { label: 'True beta', min: -0.5, max: 2.5, step: 0.05, value: 1.3, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Firm-specific volatility (monthly)', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    let seed = 6; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), g = () => normal(R), x = [], y = []; for (let i = 0; i < 60; i++) { const m = 0.005 + 0.045 * g(); x.push(m); y.push(b.value * m + e.value * g()); }
      const mx = mean(x), my = mean(y), cov = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / 59, vx = x.reduce((s, v) => s + (v - mx) ** 2, 0) / 59, vy = y.reduce((s, v) => s + (v - my) ** 2, 0) / 59, bb = cov / vx, a = my - bb * mx, r2 = cov * cov / (vx * vy || 1);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-0.15, 0.15], label: 'Excess return of the market', format: p0 }, y: { domain: [-0.4, 0.4], label: 'Excess return of the share', format: p0 }, legend: [{ label: 'fitted line (security characteristic line)', color: C2 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'points', data: x.map((v, i) => [v, y[i]]), color: C1, r: 3.5 }, { type: 'line', data: [-0.15, 0.15].map(v => [v, a + bb * v]), color: C2, width: 3 }] });
      f.out.innerHTML = `<span>Estimated beta: <b>${n2(bb)}</b></span><span>Systematic part of the variance: <b>${p0(r2)}</b></span>`;
      explain(f.calc, [
        ['Slope of the line:', T`\beta = \frac{Cov(R_i, R_m)}{\sigma_m^2} = \frac{${F(cov, 5)}}{${F(vx, 5)}} = ${F(bb)}`],
        ['The same from the correlation:', T`\beta = \rho_{im}\frac{\sigma_i}{\sigma_m} = ${F(Math.sign(cov) * Math.sqrt(r2))}\cdot\frac{${P(Math.sqrt(vy), 1)}}{${P(Math.sqrt(vx), 1)}} = ${F(bb)}`],
        ['How much of the variance of the share is explained by the market?', T`\rho^2 = ${P(r2, 0)}`],
        ['The scatter around the line is the firm-specific risk. It can be diversified away, so the market does not pay for it.', null],
      ]);
    }
    upd();
  }

  function vizSml(root) {
    const f = frame(root, 'Security market line: cheap or expensive?', 'Risk-free rate and market return can be set. Your own forecast for a share is compared with the required return.');
    const rf = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Expected return of the market', min: 0.04, max: 0.14, step: 0.005, value: 0.08, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the share', min: -0.3, max: 2.2, step: 0.05, value: 1.4, format: n2 }, upd);
    const g = slider(f.ctr, { label: 'Your forecast for the share', min: 0, max: 0.2, step: 0.005, value: 0.12, format: p1 }, upd);
    function upd() {
      const L = x => rf.value + x * (m.value - rf.value), req = L(b.value), a = g.value - req;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [-0.4, 2.3], label: 'Beta', format: n1 }, y: { domain: [-0.03, 0.24], label: 'Return', format: p0 }, legend: [{ label: 'security market line', color: C1 }, { label: 'your forecast', color: C2 }], series: [{ type: 'line', data: [-0.4, 2.3].map(x => [x, L(x)]), color: C1, width: 3 }, { type: 'points', data: [[1, m.value]], color: C3, r: 6 }, { type: 'segment', from: [b.value, req], to: [b.value, g.value], color: a >= 0 ? C3 : C2, width: 3 }, { type: 'points', data: [[b.value, g.value]], color: C2, r: 7 }], labels: [{ x: 1, y: m.value - 0.018, text: 'market', dx: 6 }] });
      f.out.innerHTML = `<span>Required return: <b>${p1(req)}</b></span><span>Alpha: <b>${p1(a)}</b></span><span><b>${Math.abs(a) < 0.0005 ? 'Fairly priced' : a > 0 ? 'Undervalued: buy' : 'Overvalued: sell'}</b></span>`;
      explain(f.calc, [
        ['Required return according to the CAPM:', T`R_f + \beta\,[E(R_m) - R_f] = ${P(rf.value, 1)} + ${FP(b.value)}\cdot(${P(m.value, 1)} - ${P(rf.value, 1)}) = ${P(req, 1)}`],
        ['Difference between the forecast and this:', T`${P(g.value, 1)} - ${PP(req, 1)} = ${P(a, 1)}`],
        [a > 0.0005 ? 'The point is above the line: it promises more than its risk requires, so it is cheap.' : a < -0.0005 ? 'The point is below the line: it promises less than its risk requires, so it is expensive.' : 'The point is on the line.', null],
      ]);
    }
    upd();
  }

  function vizPerf(root) {
    const f = frame(root, 'Who was the better manager?', 'Risk-free rate 3%, market 9% with 16% volatility. Set the results of a fund.');
    const r = slider(f.ctr, { label: 'Return of the fund', min: -0.05, max: 0.25, step: 0.005, value: 0.115, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the fund', min: 0.06, max: 0.4, step: 0.01, value: 0.24, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Beta of the fund', min: 0.2, max: 2, step: 0.05, value: 1.1, format: n2 }, upd);
    function upd() {
      const sh = (r.value - 0.03) / s.value, shm = 0.06 / 0.16, m2 = 0.03 + sh * 0.16, tr = (r.value - 0.03) / b.value, a = r.value - (0.03 + b.value * 0.06), K = [['Sharpe ratio', sh, shm, n2], ['M²', m2, 0.09, p1], ['Treynor ratio', tr, 0.06, p1], ["Jensen's alpha", a, 0, p1]];
      f.plot.innerHTML = KT.tools.table(['Measure', 'Fund', 'Market', 'Risk used', 'Who is better?'], K.map(([n, x, y, g], i) => [n, g(x), g(y), i < 2 ? 'total (σ)' : 'systematic (β)', Math.abs(x - y) < 1e-6 ? 'equal' : x > y ? '<b>fund</b>' : '<b>market</b>']));
      f.out.innerHTML = `<span>${(sh > shm) === (a > 0) ? 'All four agree' : '<b>They contradict each other:</b> the fund has much firm-specific risk'}</span>`;
      explain(f.calc, [
        ['Sharpe ratio: extra return per unit of total risk.', T`\frac{${P(r.value, 1)} - 3\%}{${P(s.value, 0)}} = ${F(sh)}\qquad\text{market: }\frac{6\%}{16\%} = ${F(shm)}`],
        ['M²: what would the fund have earned with the volatility of the market?', T`${FP(sh, 3)}\cdot 16\% + 3\% = ${P(m2, 1)}\qquad M^2\text{ alpha: } ${P(m2, 1)} - 9\% = ${P(m2 - 0.09, 1)}`],
        ['Treynor ratio: extra return per unit of beta.', T`\frac{${P(r.value - 0.03, 1)}}{${F(b.value)}} = ${P(tr, 1)}`],
        ["Jensen's alpha: extra return compared with the SML.", T`${P(r.value, 1)} - [3\% + ${F(b.value)}\cdot 6\%] = ${P(a, 1)}`],
        ['If the fund is our only investment, look at the first two. If it is one of many, look at the last two.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1pm/risk2',
    kicker: 'CFA Level I · Portfolio Management · Reading 84',
    title: 'Portfolio Risk and Return, Part II: Beta and the CAPM',
    lead: 'A biotech company with one single drug is terribly risky. But if you own a hundred like it, the good and the bad outcomes balance each other. Why should the market pay you for a risk you could have got rid of for free? This question led to one of the most famous models in finance: only the risk that cannot be avoided is paid for, and its measure is beta.',
    tex: T`E(R_i) = R_f + \beta_i\,[E(R_m) - R_f]`,
    legend: [['c-beta', 'price of waiting'], ['c-prem', 'price of unavoidable risk']],
    story: [
      ['p2-cml', '<path d="M104 14 C60 16 38 28 36 36 C36 44 56 50 80 54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 48 L106 8" stroke="var(--hero-accent)" stroke-width="5"/>', 'Market line', 'CAL and CML'],
      ['p2-sys', '<path d="M12 10 C28 36 50 42 108 43" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 46 H108" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 4"/>', 'Two risks', 'Avoidable and unavoidable'],
      ['p2-capm', '<path d="M14 50 L106 14" stroke="currentColor" stroke-width="3"/><circle cx="44" cy="22" r="6" fill="var(--hero-accent)"/><circle cx="78" cy="42" r="6" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'CAPM', 'Beta and the SML'],
      ['p2-perf', '<path d="M18 54 V34 H36 V54 M50 54 V12 H70 V54 M84 54 V26 H102 V54" fill="none" stroke="currentColor" stroke-width="3"/><path d="M50 12 H70 V54 H50 Z" fill="var(--hero-accent)"/>', 'Performance', 'Sharpe, Treynor, M², alpha'],
    ],
    secs: [
      ['p2-theory', 'Theory', 'Theory: which risk is paid for?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Market portfolio</b><p>All risky assets in proportion to their value.</p></div>
<div><b>Capital market line (CML)</b><p>Mixtures of the market portfolio and the risk-free asset.</p></div>
<div><b>Systematic risk</b><p>Affects everything: cannot be diversified away.</p></div>
<div><b>Unsystematic risk</b><p>Specific to a firm: can be diversified away.</p></div>
<div><b>Beta</b><p>Sensitivity to the market. That of the market is 1.</p></div>
<div><b>CAPM</b><p>Capital asset pricing model: expected return from beta.</p></div>
<div><b>Security market line (SML)</b><p>Graph of the CAPM: beta and return.</p></div>
<div><b>Alpha</b><p>Return above that required for the risk.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1960 <b>William Sharpe</b> was working on his dissertation in Los Angeles, with Markowitz as an unofficial adviser. The problem was practical: for a hundred shares nearly five thousand correlations would have been needed, too many for the computers of the time. Sharpe simplified it: let each share be linked only to the market, by one number. This number became beta. His article on the result was first rejected by the Journal of Finance, because the referee considered the assumptions unrealistic. It appeared in 1964, and brought him the Nobel Prize in 1990. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: no payment for avoidable risk</h3>
<p>Whoever holds one single share bears two kinds of risk. One of them (a fire in the factory, a failed product) disappears if they buy thirty others beside it, practically free of charge. Those who diversify do not ask for a premium for this risk, so they bid up the price, and there is no premium left for those who do not diversify either. Only the risk of the entire market is left. <b>Beta</b> tells how much of this a share contains.</p>
<h3>Assumptions of the CAPM</h3>
<div class="assume">
<p><b>1. Investors are risk averse, and maximize their utility.</b> Otherwise nobody would ask for a premium.</p>
<p><b>2. No taxes or costs, and assets can be divided at will.</b> A frictionless market: so diversification is truly free.</p>
<p><b>3. Everyone plans for the same single period with the same expectations.</b> From this it follows that everyone chooses the same risky portfolio.</p>
<p><b>4. Nobody can influence prices.</b> The market is competitive, investors are price takers.</p>
</div>`],
      ['p2-cml', 'Market line', 'From the CAL to the CML', T`
<p>In the previous chapter we chose a point on a line. Now we choose the <b>line</b>: which risky portfolio should be mixed with the risk-free asset?</p>
<viz cml>
<div class="fgrid"><div class="fcard"><span class="flabel">Capital market line</span>$$E(R_p) = R_f + \frac{E(R_m) - R_f}{\sigma_m}\,\sigma_p$$</div></div>
<table class="t"><tr><th></th><th>CAL</th><th>CML</th></tr>
<tr><td>What is the risky part?</td><td>any risky portfolio</td><td>the market portfolio</td></tr>
<tr><td>How many are there?</td><td>infinitely many, a different one for each investor</td><td>one, if expectations are the same</td></tr></table>
<p>To the left of the market portfolio we <b>lend</b> (hold government paper), to the right of it we <b>borrow</b>, and buy more than 100% of the market.</p>
<div class="compare">
<div><b>Passive investor</b><p>Believes prices are right. Buys an index and government paper.</p></div>
<div><b>Active investor</b><p>Believes to know better. Deviates from the weights of the market: more of what is undervalued, less of what is overvalued.</p></div>
</div>`],
      ['p2-sys', 'Two risks', 'Systematic and unsystematic risk', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Decomposition</span>$$\small \text{total risk} = \text{systematic} + \text{unsystematic}$$</div></div>
<viz div>
<p>According to studies 12–18, at most 30 shares are enough for about 90% of the possible benefit.</p>
<div class="compare">
<div><b>Biotech firm, one drug</b><p>Huge total risk. But whether the drug works does not depend on the state of the economy. So its systematic risk is small, and its <b>expected return may also be low</b>.</p></div>
<div><b>Machine tool factory</b><p>Calmer in itself. But its orders move together with GDP. Large systematic risk, <b>higher expected return</b>.</p></div>
</div>`],
      ['p2-rgm', 'Models', 'Return generating models', T`
<table class="t"><tr><th>Model</th><th>What explains the return?</th></tr>
<tr><td><b>Multifactor</b></td><td>macroeconomic (GDP, inflation), fundamental (size, profit) or statistical factors</td></tr>
<tr><td><b>Fama–French</b></td><td>market + size + book-to-market ratio</td></tr>
<tr><td><b>Carhart</b></td><td>the former + momentum</td></tr>
<tr><td><b>Single-index</b></td><td>only the market</td></tr>
<tr><td><b>Market model</b></td><td>$R_i = \alpha_i + \beta_iR_m + e_i$: for estimating beta and abnormal return</td></tr></table>
<p>Statistical factors must be treated with care: they are often the result of <b>data mining</b>, without any economic meaning.</p>
<div class="box key"><p>Abnormal return: $e_i = R_i - (\alpha_i + \beta_iR_m)$. For example how much did the share rise on the day of the announcement beyond what would have followed from the market?</p></div>
<h3>Beta</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">From covariance</span>$$\beta_i = \frac{Cov(R_i, R_m)}{\sigma_m^2}$$</div>
<div class="fcard"><span class="flabel">From correlation</span>$$\beta_i = \rho_{im}\,\frac{\sigma_i}{\sigma_m}$$</div>
</div>
<viz beta>`],
      ['p2-capm', 'CAPM', 'CAPM and the security market line', T`
<viz sml>
<table class="t"><tr><th></th><th>CML</th><th>SML</th></tr>
<tr><td>Horizontal axis</td><td>total risk (σ)</td><td>systematic risk (β)</td></tr>
<tr><td>What is on it?</td><td>only efficient portfolios</td><td>everything that is fairly priced: single shares too</td></tr>
<tr><td>Slope</td><td>Sharpe ratio of the market</td><td>market risk premium</td></tr>
<tr><td>What is it for?</td><td>choosing a portfolio</td><td>pricing a share</td></tr></table>
<div class="box warn"><p><b>Above is under.</b> If the forecast is <b>above</b> the line, the share is <b>under</b>valued: we expect more from it than necessary, so its price is low. If it is below the line, it is overvalued.</p></div>
<h3>What do we use it for?</h3>
<p>Required return in share valuation, cost of equity in investment decisions of companies, yardstick for the performance of a fund, regulated tariffs of network companies.</p>
<p>Beta of a portfolio: the weighted average of betas, $\beta_p = \sum w_i\beta_i$. Unlike volatility, beta really is averaged.</p>`],
      ['p2-perf', 'Performance', 'Measuring performance', T`
<viz perf>
<div class="fgrid">
<div class="fcard"><span class="flabel">Sharpe ratio</span>$$\frac{R_p - R_f}{\sigma_p}$$</div>
<div class="fcard"><span class="flabel">M²</span>$$(R_p - R_f)\frac{\sigma_m}{\sigma_p} + R_f$$</div>
<div class="fcard"><span class="flabel">Treynor ratio</span>$$\frac{R_p - R_f}{\beta_p}$$</div>
<div class="fcard"><span class="flabel">Jensen’s alpha</span>$$\small R_p - [R_f + \beta_p(R_m - R_f)]$$</div>
</div>
<table class="t"><tr><th></th><th>Slope (ratio)</th><th>Percent</th><th>When?</th></tr>
<tr><td><b>Total risk</b></td><td>Sharpe</td><td>M²</td><td>this is the only fund of the investor</td></tr>
<tr><td><b>Systematic risk</b></td><td>Treynor</td><td>Jensen’s alpha</td><td>one part of a well-diversified portfolio</td></tr></table>
<p>Sharpe and M² always give the <b>same ranking</b>, but M² is easier to understand, because it is in percent. A Sharpe ratio means nothing in itself, only compared with another one. When the excess return is negative, it is misleading: a larger volatility makes it look better.</p>
<h3>Two relatives (more detail at Level II and III)</h3>
<p><b>Sortino ratio:</b> divides by the volatility of falls only, not of rises. <b>Information ratio:</b> active return divided by its volatility: how consistently has the manager beaten the index?</p>`],
      ['p2-prac', 'In practice', 'How is it done in practice? Is the manager worth their fee?', T`
<p>A foundation has had 40 million at “Osprey Capital” for five years. Osprey proudly reports 11% a year, while the index brought 9%.</p>
<ol class="steps">
<li><b>Data</b><span class="who">analyst</span><p>Osprey: 11%, volatility 22%, beta 1.4. Index: 9%, volatility 15%. Risk-free rate: 2%.</p></li>
<li><b>Sharpe ratio</b><p>Osprey: $9/22 = 0.41$. Index: $7/15 = 0.47$. The index is better.</p></li>
<li><b>M²</b><p>$0.409\cdot 15\% + 2\% = 8.1\%$. At the risk of the index Osprey would have brought 0.9 percentage points less.</p></li>
<li><b>Jensen’s alpha</b><p>Required: $2\% + 1.4\cdot 7\% = 11.8\%$. Alpha: $-0.8\%$.</p></li>
<li><b>Conclusion</b><p>The extra 2% came from more risk, not from skill. The same could have been achieved with an index fund and a loan, more cheaply.</p></li>
<li><b>Counterargument</b><span class="who">manager</span><p>“Our beta is estimated from only 60 months.” True: its standard error is 0.15. With a beta of 1.2 alpha would be +0.6%.</p></li>
<li><b>Decision</b><p>One more year, but half of the money moves into an index fund.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { cml: vizCml, div: vizDiv, beta: vizBeta, sml: vizSml, perf: vizPerf },
    qa: [
      ['Compare the capital market line and the security market line.', 'The CML shows expected return against total risk, measured by standard deviation. Only efficient portfolios lie on it: combinations of the market portfolio and the risk-free asset. The SML shows expected return against systematic risk, measured by beta. According to the CAPM all fairly priced securities and portfolios lie on it, whether diversified or not. The slope of the CML is the Sharpe ratio of the market, that of the SML the market risk premium.', ['total vs. systematic risk', 'efficient portfolios only', 'all assets', 'slopes']],
      ['Why should an investor not expect extra return for unsystematic risk?', 'Because it can be eliminated by diversification practically without cost. Diversified investors do not bear this risk, so they do not require compensation for it, and their purchases set the price. In equilibrium expected return therefore depends only on systematic risk, measured by beta. A share with high total risk may have a low expected return if its risk is mostly firm specific.', ['diversifiable at no cost', 'priced by diversified investors', 'only beta matters', 'biotech example']],
      ['What does beta mean, and how is it estimated?', 'Beta shows how sensitive the return of an asset is to the return of the market. It equals the covariance of the two divided by the variance of the market, or the correlation multiplied by the ratio of the standard deviations. In practice it is estimated by regressing the excess returns of the asset on those of the market: beta is the slope of the line, called the security characteristic line. A beta above one means above-average systematic risk.', ['sensitivity', 'covariance / variance', 'regression slope', 'greater than one']],
      ['List the assumptions of the CAPM, and say what they are needed for.', 'Investors are risk averse and maximize utility; markets are frictionless, without taxes and costs; everyone has the same one-period horizon and the same expectations; investments are infinitely divisible; investors are price takers. Together these imply that everybody chooses the same optimal risky portfolio, the market portfolio, and therefore the risk of each asset is measured by its relationship with this portfolio.', ['risk averse', 'frictionless', 'homogeneous expectations', 'price takers, divisible']],
      ['When should the Sharpe ratio, and when the Treynor ratio be used?', 'The Sharpe ratio divides excess return by total risk, so it is suitable if the portfolio is the entire investment of the client, and may contain unsystematic risk. The Treynor ratio divides by beta, so it is suitable for a fund that is only one part of a well-diversified portfolio, since there unsystematic risk disappears. M-squared is the percentage equivalent of the former, Jensen’s alpha that of the latter.', ['total risk', 'systematic risk', 'part of the whole', 'M-squared, alpha']],
      ['How can a mispriced share be identified with the SML?', 'We calculate the required return from the beta of the share with the CAPM, and compare it with our own forecast. If the forecast is higher, the point is above the SML, and the share is undervalued: buy. If it is lower, the share is overvalued: sell. If the two are equal, it is fairly priced. The result is only as good as the forecast and the beta.', ['required return', 'forecast above: undervalued', 'below: overvalued', 'estimation error']],
    ],
    probs: [
      ['Beta in two ways', 'Volatility of a share 28%, of the market 16%, correlation 0.55. How much is beta? How much is the covariance?', [
        ['Beta', T`$$0.55\cdot\frac{28\%}{16\%} = 0.9625$$`],
        ['Covariance', T`$$0.55\cdot 0.28\cdot 0.16 = 0.02464$$`],
        ['Check', T`$$\frac{0.02464}{0.16^2} = 0.9625$$`]]],
      ['Mispriced shares', 'Risk-free rate 3%, market 8.5%. Share K: price 50, expected price in a year 53, dividend 1.5, beta 0.8. Share L: price 20, expected 21.8, no dividend, beta 1.5. Which one would you buy?', [
        ['K: forecast', T`$$\frac{53 + 1.5}{50} - 1 = 9.0\%$$`],
        ['K: required', T`$$3\% + 0.8\cdot 5.5\% = 7.4\%$$ Undervalued: buy.`],
        ['L: forecast', T`$$\frac{21.8}{20} - 1 = 9.0\%$$`],
        ['L: required', T`$$3\% + 1.5\cdot 5.5\% = 11.25\%$$ Overvalued: sell.`],
        ['Lesson', 'The forecasts are the same, but not the risks.']]],
      ['Portfolio beta', '30% in a share with a beta of 1.6, 50% in one of 0.9, 20% in government bills. How much are the beta and the required return? (Risk-free rate 2%, market 7%.)', [
        ['Beta', T`$$0.3\cdot 1.6 + 0.5\cdot 0.9 + 0.2\cdot 0 = 0.93$$`],
        ['Required return', T`$$2\% + 0.93\cdot 5\% = 6.65\%$$`]]],
      ['Four measures', 'Fund: return 14%, volatility 25%, beta 1.2. Market: 10%, 18%. Risk-free rate: 4%. Calculate all four measures.', [
        ['Sharpe', T`$$\frac{14 - 4}{25} = 0.40\qquad\text{market: }\frac{6}{18} = 0.33$$`],
        ['M²', T`$$0.40\cdot 18\% + 4\% = 11.2\%,\qquad M^2\text{ alpha} = 1.2\%$$`],
        ['Treynor', T`$$\frac{10\%}{1.2} = 8.33\%\qquad\text{market: }6\%$$`],
        ['Jensen’s alpha', T`$$14\% - (4\% + 1.2\cdot 6\%) = 2.8\%$$`],
        ['Conclusion', 'The fund beat the market by every measure.']]],
      ['Borrowing on the CML', 'Risk-free rate 3%, market 9% with 15% volatility. You have 100, and borrow another 40 at the risk-free rate, putting everything into the market. How much are the expected return and volatility?', [
        ['Weight of the market', T`$$w = 1.4$$`],
        ['Expected return', T`$$1.4\cdot 9\% - 0.4\cdot 3\% = 11.4\%$$`],
        ['Volatility', T`$$1.4\cdot 15\% = 21\%$$`],
        ['Check with the CML', T`$$3\% + \frac{6}{15}\cdot 21\% = 11.4\%$$`]]],
      ['How much is systematic?', 'Volatility of a share 40%, beta 1.1, volatility of the market 17%. What part of the variance is systematic?', [
        ['Systematic variance', T`$$(1.1\cdot 0.17)^2 = 0.03497$$`],
        ['Total', T`$$0.4^2 = 0.16$$`],
        ['Share', T`$$\frac{0.03497}{0.16} = 21.9\%$$ Almost four fifths of its risk could be diversified away.`]]],
    ],
    mcq: [
      ['The capital market line is the CAL whose risky portfolio is:', ['the global minimum-variance portfolio', 'the market portfolio', 'any share'], 1, 'With homogeneous expectations.'],
      ['Portfolios to the right of the market portfolio on the CML require:', ['lending', 'borrowing', 'short sale of the market'], 1, 'Weight of the market above 100%.'],
      ['The risk that cannot be diversified away:', ['unsystematic', 'systematic', 'firm specific'], 1, 'Also called market risk.'],
      ['Covariance with the market 0.03, volatility of the market 20%. Beta:', ['0.15', '0.75', '1.50'], 1, '0.03 / 0.04.'],
      ['The beta of the market portfolio:', ['0', '1', 'depends on the risk-free rate'], 1, 'Its covariance with itself is its variance.'],
      ['Risk-free rate 2%, market 9%, beta 0.6. Required return:', ['5.4%', '6.2%', '7.4%'], 1, '2% + 0.6 · 7%.'],
      ['A share plotted above the SML is:', ['overvalued', 'undervalued', 'fairly priced'], 1, 'It promises more than required.'],
      ['On the horizontal axis of the SML there is:', ['beta', 'standard deviation', 'correlation'], 0, 'The CML has the standard deviation.'],
      ['Which one is NOT a factor of the Fama–French three-factor model?', ['Size', 'Momentum', 'Market'], 1, 'Momentum was added by Carhart.'],
      ['Which two measures use total risk?', ['Sharpe and M²', 'Treynor and Jensen’s alpha', 'Sharpe and Treynor'], 0, 'The other two use beta.'],
      ['Return 12%, risk-free rate 3%, beta 1.5, market 10%. Jensen’s alpha:', ['−1.5%', '0.5%', '2.0%'], 0, '12% − (3% + 10.5%).'],
      ['A fund is one of twenty in a well-diversified portfolio. The appropriate measure:', ['Sharpe ratio', 'Treynor ratio', 'volatility'], 1, 'Its firm-specific risk disappears in the whole.'],
    ],
    sum: {
      formulas: [
        ['CML', T`$E(R_p) = R_f + \dfrac{E(R_m) - R_f}{\sigma_m}\sigma_p$`, 'efficient portfolios'],
        ['CAPM, SML', T`$E(R_i) = R_f + \beta_i[E(R_m) - R_f]$`, 'everything'],
        ['beta', T`$\dfrac{Cov(R_i, R_m)}{\sigma_m^2} = \rho_{im}\dfrac{\sigma_i}{\sigma_m}$`, ''],
        ['Sharpe', T`$\dfrac{R_p - R_f}{\sigma_p}$`, 'total risk'],
        ['M²', T`$(R_p - R_f)\dfrac{\sigma_m}{\sigma_p} + R_f$`, 'total risk, percent'],
        ['Treynor', T`$\dfrac{R_p - R_f}{\beta_p}$`, 'systematic risk'],
        ["Jensen's alpha", T`$R_p - [R_f + \beta_p(R_m - R_f)]$`, 'systematic risk, percent'],
      ],
      mistakes: [['Multiplying beta by the market return.', 'By the risk premium: market minus risk-free.'], ['Mixing up the CML and the SML.', 'CML: σ, SML: β.'], ['Thinking “above the line” means expensive.', 'Above is undervalued.'], ['Dividing the covariance by the standard deviation of the market.', 'By its variance.'], ['Using the Treynor ratio for a concentrated single portfolio.', 'There total risk counts: Sharpe.']],
      terms: [['CML', 'capital market line'], ['SML', 'security market line'], ['systematic risk', 'market risk, not diversifiable'], ['beta', 'sensitivity to the market'], ['homogeneous expectations', 'everyone expects the same'], ['security characteristic line', 'regression line, slope: beta'], ['abnormal return', 'difference from the expected return'], ['M²', 'return at the volatility of the market']],
      goals: [['Risk-free asset, CAL and CML', '<a href="#p2-cml">Part 1</a>, T1, P5'], ['Systematic and unsystematic risk', '<a href="#p2-sys">Part 2</a>, T2, P6'], ['Return generating models, beta', '<a href="#p2-rgm">Part 3</a>, T3, P1'], ['CAPM, SML and their use', '<a href="#p2-capm">Part 4</a>, T4, T6, P2, P3'], ['Sharpe, Treynor, M², alpha', '<a href="#p2-perf">Part 5</a>, T5, P4']],
      note: '<b>Which year is your exam?</b> The Portfolio Management readings are the same in 2026 and 2027.',
    },
    defs: { Rf: ['Risk-free rate', 'Return available without risk.'], Rm: ['Market return', 'Return of the portfolio of all risky assets.'], Rp: ['Return of the portfolio', ''], Ri: ['Return of the asset', ''], bi: ['Beta of the asset', 'Sensitivity to the market.'], bp: ['Beta of the portfolio', 'Weighted average of betas.'], sm: ['Volatility of the market', ''], sp: ['Volatility of the portfolio', 'Total risk.'], si: ['Volatility of the asset', ''], rho: ['Correlation with the market', ''], ai: ['Alpha', 'Constant of the model.'], ei: ['Abnormal return', 'Part not explained by the market.'], n: ['Number of shares', ''] },
    symbols: [[/(?<![A-Za-z\\])R_f/, 'Rf'], [/(?<![A-Za-z\\])R_m/, 'Rm'], [/(?<![A-Za-z\\])R_p/, 'Rp'], [/(?<![A-Za-z\\])R_i/, 'Ri'], [/\\beta_i/, 'bi'], [/\\beta_p/, 'bp'], [/\\sigma_m\^2/, 'sm'], [/\\sigma_m/, 'sm'], [/\\sigma_p/, 'sp'], [/\\sigma_i/, 'si'], [/\\rho_\{im\}/, 'rho'], [/\\alpha_i/, 'ai'], [/(?<![A-Za-z\\])e_i/, 'ei']],
    terms: [['momentum', 'Recent winners tend to continue rising for a while.'], ['data mining', 'Searching until something seems to be a pattern by chance.'], ['book-to-market ratio', 'Accounting value of equity divided by its market value.'], ['price takers', 'They accept the market price, and cannot influence it.'], ['market risk premium', 'Expected return of the market minus the risk-free rate.'], ['standard error', 'Uncertainty of an estimate.'], ['equilibrium', 'State in which nobody wants to change their portfolio.']],
  });
})();
