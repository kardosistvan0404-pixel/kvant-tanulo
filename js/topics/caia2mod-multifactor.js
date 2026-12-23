/* CAIA Level II · Models · Multi-Factor Equity Pricing Models
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), bf = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizFF(root) {
    const f = frame(root, 'Where does the return come from?', 'Fund return above the riskless rate: 8% a year. Premiums: market 5%, size 2%, value 3%, momentum 4%.');
    const a = slider(f.ctr, { label: 'Market beta', min: 0, max: 1.6, step: 0.05, value: 1, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Size (small − big)', min: -0.5, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Value (high − low book-to-market)', min: -0.5, max: 1, step: 0.05, value: 0.4, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Momentum (winners − losers)', min: -0.5, max: 1, step: 0.05, value: 0, format: n2 }, upd);
    function upd() {
      const q = [[a.value, 0.05], [b.value, 0.02], [c.value, 0.03], [d.value, 0.04]].map(([x, y]) => x * y), t = q.reduce((x, y) => x + y, 0), al = 0.08 - t, z = 30, k = 560;
      f.plot.innerHTML = bars([['Market', q[0], C1], ['Size', q[1], C3], ['Value', q[2], C4], ['Momentum', q[3], C5], ['Alpha (rest)', al, C2]].map(([l, v, col]) => ({ label: l, off: v < 0 ? Math.max(0, z + v * k) : z, w: Math.min(v < 0 ? z : 70, Math.abs(v) * k), color: col, text: h1(v) })));
      f.out.innerHTML = `<span>Alpha seen by the CAPM: <b>${h1(0.08 - q[0])}</b></span><span>Alpha in the multi-factor model: <b>${h1(al)}</b></span>`;
      explain(f.calc, [
        ['Explained by exposures:', T`\small ${F(a.value, 2)}\cdot 5\% + ${bf(b.value, 2)}\cdot 2\% + ${bf(c.value, 2)}\cdot 3\% + ${bf(d.value, 2)}\cdot 4\% = ${P(t, 1)}`],
        ['Alpha:', T`8\% - ${br(t)} = ${P(al, 1)}`],
        ['What one model calls the manager’s skill, a richer one may call an exposure that an index fund offers cheaply. Alpha is always relative to the model.', null],
      ]);
    }
    upd();
  }

  function vizMine(root) {
    const f = frame(root, 'Factors found by chance', 'We test variables that have nothing to do with returns.');
    const n = slider(f.ctr, { label: 'Variables tested per researcher', min: 1, max: 200, step: 1, value: 40, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Researchers', min: 1, max: 100, step: 1, value: 1, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.8, max: 0.999, step: 0.001, value: 0.95, format: p1 }, upd);
    let seed = 5; button(f, 'New sample', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), N = Math.min(300, n.value * m.value), z = KT.tools.normInv(1 - (1 - a.value) / 2), D = Array.from({ length: N }, (_, i) => [i + 1, normal(R)]), hit = D.filter(d => Math.abs(d[1]) > z), e = n.value * m.value * (1 - a.value), pr = 1 - a.value ** (n.value * m.value), L = Math.max(4, z + 0.5);
      draw(f.plot, { height: 200, x: { domain: [0, N + 1], label: N < n.value * m.value ? 'The first 300 tests' : 'Test', format: n0 }, y: { domain: [-L, L], label: 't-statistic', format: n0 }, series: [{ type: 'hline', value: z, color: C2, dash: true }, { type: 'hline', value: -z, color: C2, dash: true }, { type: 'points', data: D, color: MUTED, r: 3 }, { type: 'points', data: hit, color: C2, r: 6 }] });
      f.out.innerHTML = `<span>Expected false discoveries: <b>${n1(e)}</b></span><span>Chance of at least one: <b>${p0(pr)}</b></span><span>In the figure: <b>${hit.length}</b></span>`;
      explain(f.calc, [
        ['Expected number:', T`${n.value}\cdot ${m.value}\cdot(1 - ${F(a.value, 3)}) = ${F(e, 1)}`],
        ['At least one:', T`1 - ${F(a.value, 3)}^{${n.value * m.value}} = ${P(pr, 0)}`],
        ['A stricter level for a single test does not help if a hundred researchers are searching and only the successful ones publish. Ask: how many were tried, is there an economic reason, does it hold in other markets and later years?', null],
      ]);
    }
    upd();
  }

  function vizCombo(root) {
    const f = frame(root, 'Value and momentum: two volatile factors that help each other', 'Long–short portfolios. Assumed: value 4.5% a year with 13% volatility; momentum 7% with 17%.');
    const w = slider(f.ctr, { label: 'Weight of value', min: 0, max: 1, step: 0.05, value: 0.5, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.8, max: 0.8, step: 0.05, value: -0.2, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Yearly cost of implementation', min: 0, max: 0.04, step: 0.0025, value: 0, format: p2 }, upd);
    const g = x => { const m = x * 0.045 + (1 - x) * 0.07 - c.value, v = Math.sqrt((x * 0.13) ** 2 + ((1 - x) * 0.17) ** 2 + 2 * r.value * x * (1 - x) * 0.13 * 0.17); return [m, v, m / v]; };
    function upd() {
      const [m, v, s] = g(w.value), X = linspace(0, 1, 40), Y = X.map(x => [x, g(x)[2]]), ys = Y.map(d => d[1]);
      draw(f.plot, { height: 190, x: { domain: [0, 1], label: 'Weight of value', format: p0 }, y: { domain: [Math.min(0, ...ys), Math.max(0.6, ...ys) * 1.08], label: 'Return per unit of risk', format: n1 }, series: [{ type: 'line', data: Y, color: C1, width: 3 }, { type: 'points', data: [[w.value, s]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Return: <b>${p1(m)}</b>, volatility: <b>${p1(v)}</b></span><span>Ratio: <b>${n2(s)}</b> (value alone ${n2(g(1)[2])}, momentum alone ${n2(g(0)[2])})</span>`;
      explain(f.calc, [
        ['Return:', T`${F(w.value, 2)}\cdot 4.5\% + ${F(1 - w.value, 2)}\cdot 7\% - ${P(c.value, 2)} = ${P(m, 2)}`],
        ['Volatility:', T`\footnotesize\sqrt{${F(w.value * 13, 2)}^2 + ${F((1 - w.value) * 17, 2)}^2 + 2\cdot ${bf(r.value, 2)}\cdot ${F(w.value * 13, 2)}\cdot ${F((1 - w.value) * 17, 2)}}\,\% = ${P(v, 1)}`],
        ['In a crisis value often suffers for a long time, momentum collapses suddenly at the turn. Because they rarely fail together, the mixture is worth more than either.', null],
      ]);
    }
    upd();
  }

  function vizAMH(root) {
    const f = frame(root, 'The life of an alpha', 'Capital flows in with last year’s results, and each additional billion takes away part of the alpha.');
    const a = slider(f.ctr, { label: 'Alpha when nobody uses it', min: 0.02, max: 0.15, step: 0.01, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Loss of alpha per billion', min: 0.001, max: 0.01, step: 0.001, value: 0.004, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Reaction of capital to results', min: 2, max: 30, step: 1, value: 14, format: n0 }, upd);
    const k = slider(f.ctr, { label: 'Yearly cost of the strategy', min: 0, max: 0.04, step: 0.005, value: 0.02, format: p1 }, upd);
    function upd() {
      let K = 1; const A = [], B = []; let last = a.value - c.value - k.value;
      for (let t = 0; t <= 30; t++) { const x = Math.max(-0.1, a.value - c.value * K); A.push([t, x]); B.push([t, K]); const prev = last; last = x - k.value; K = Math.min(200, Math.max(0.5, K * Math.max(0.3, Math.min(2.5, 1 + g.value * prev)))); }
      const lo = Math.min(-0.02, ...A.map(d => d[1]));
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Year', format: n0 }, y: { domain: [lo * 1.1, a.value * 1.1], label: 'Alpha before costs', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'hline', value: k.value, color: C2, dash: true }, { type: 'line', data: A, color: C1, width: 3 }] });
      const M = Math.max(...B.map(d => d[1]));
      f.out.innerHTML = `<span>Capital at the peak: <b>${n0(M)} billion</b></span><span>Average alpha of the last 10 years: <b>${h1(mean(A.slice(21).map(d => d[1])))}</b></span>`;
      explain(f.calc, [
        ['Capital at which alpha just covers cost:', T`\frac{${P(a.value, 0)} - ${P(k.value, 1)}}{${P(c.value, 1)}} = ${F((a.value - k.value) / c.value, 0)}\ \text{billion}`],
        ['Because capital reacts with a delay, it overshoots: overcrowding, losses, exit, and the opportunity is reborn. Efficiency is not a state but a cycle.', null],
        ['This is a toy model for the idea of adaptive markets, not an estimate.', null],
      ]);
    }
    upd();
  }

  function vizSV(root) {
    const f = frame(root, 'Three descriptions of the same market', 'Daily returns over four years. The random numbers are identical where possible.');
    const x = slider(f.ctr, { label: 'Volatility of volatility', min: 0, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const j = slider(f.ctr, { label: 'Jumps per year', min: 0, max: 6, step: 0.5, value: 2, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Average size of a jump', min: -0.1, max: 0, step: 0.005, value: -0.05, format: p1 }, upd);
    let seed = 8; button(f, 'New path', () => { seed++; upd(); });
    function upd() {
      const R = rng(seed), dt = 1 / 252; let v = 0.0324; const A = [], B = [], C = [];
      for (let i = 0; i < 1008; i++) { const z = normal(R), e = -0.7 * z + Math.sqrt(0.51) * normal(R), u = R(), q = normal(R); A.push(0.18 * Math.sqrt(dt) * z); const h = Math.sqrt(Math.max(v, 0) * dt) * z; B.push(h); C.push(h + (u < j.value * dt ? s.value + 0.02 * q : 0)); v = Math.max(0.0004, v + 4 * (0.0324 - v) * dt + x.value * Math.sqrt(v * dt) * e); }
      const ku = d => { const m = mean(d), t = sdev(d); return d.reduce((a, b) => a + ((b - m) / t) ** 4, 0) / d.length - 3; }, L = Math.max(0.05, ...C.map(Math.abs), ...B.map(Math.abs)) * 1.05;
      draw(f.plot, { height: 200, x: { domain: [0, 4], label: 'Year', format: n0 }, y: { domain: [-L, L], label: 'Daily return', format: p0 }, legend: [{ label: 'jumps too (Bates)', color: C2 }, { label: 'changing volatility (Heston)', color: C1 }], series: [{ type: 'line', data: C.map((d, i) => [i * dt, d]), color: C2, width: 1.2 }, { type: 'line', data: B.map((d, i) => [i * dt, d]), color: C1, width: 1.2 }] });
      f.out.innerHTML = `<span>Excess kurtosis: constant volatility <b>${n1(ku(A))}</b>, Heston <b>${n1(ku(B))}</b>, Bates <b>${n1(ku(C))}</b></span>`;
      explain(f.calc, [
        ['Heston: variance itself moves randomly, pulled back to its average:', T`\small v_{t+1} = v_t + 4\,(0.0324 - v_t)\,\Delta t + ${F(x.value, 2)}\sqrt{v_t\Delta t}\;\varepsilon`],
        ['Bates: the same plus jumps in the price:', T`${F(j.value, 1)}\ \text{a year},\quad \text{average } ${P(s.value, 1)}`],
        ['Shocks to variance are negatively correlated with returns (−0.7): volatility rises when prices fall. Set both sliders to zero: we are back at the bell curve.', null],
      ]);
    }
    upd();
  }

  function vizSDF(root) {
    const f = frame(root, 'Discounting state by state', 'One-year bond: pays 100 in good times (probability 70%), 40 in bad times.');
    const p = slider(f.ctr, { label: 'Probability of good times', min: 0.4, max: 0.95, step: 0.05, value: 0.7, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Discount factor in good times', min: 0.7, max: 1, step: 0.01, value: 0.9, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Discount factor in bad times', min: 0.7, max: 1.6, step: 0.01, value: 1.15, format: n2 }, upd);
    const x = slider(f.ctr, { label: 'Payment in bad times', min: 0, max: 200, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const v = p.value * 100 * a.value + (1 - p.value) * x.value * b.value, e = p.value * 100 + (1 - p.value) * x.value, m = p.value * a.value + (1 - p.value) * b.value, k = e / v - 1, r = 1 / m - 1;
      f.plot.innerHTML = bars([['Expected payment', e, MUTED], ['Value of the good state', p.value * 100 * a.value, C1], ['Value of the bad state', (1 - p.value) * x.value * b.value, C2], ['Price', v, C3]].map(([l, q, c]) => ({ label: l, off: 0, w: Math.min(100, q / 1.6), color: c, text: n1(q) })));
      f.out.innerHTML = `<span>Price: <b>${n1(v)}</b></span><span>Expected return: <b>${p1(k)}</b>, riskless rate: <b>${p1(r)}</b></span><span>Risk premium: <b>${h1(k - r)}</b></span>`;
      explain(f.calc, [
        ['Price:', T`${F(p.value, 2)}\cdot ${F(a.value, 2)}\cdot 100 + ${F(1 - p.value, 2)}\cdot ${F(b.value, 2)}\cdot ${x.value} = ${F(v, 2)}`],
        ['Riskless asset: pays 1 in both states:', T`E[m] = ${F(m, 4)}\ \Rightarrow\ r = ${P(r, 1)}`],
        ['The traditional way, one factor for all:', T`\frac{${F(v, 2)}}{${F(e, 2)}} = ${F(v / e, 3)}`],
        ['Raise the payment in bad times above 100: the asset becomes insurance, and its expected return falls below the riskless rate.', null],
      ]);
    }
    upd();
  }

  const vizCat = root => caseLab(root, 'What kind of factor?', '', [
    ['Unexpected inflation.', 0, '', 'Macroeconomic: moves all asset classes.'],
    ['High versus low book-to-market ratio.', 1, '', 'Fundamental, style factor.'],
    ['The second principal component of 500 share returns.', 2, '', 'Statistical: no name, only a pattern.'],
    ['Economic growth.', 0, '', 'Macroeconomic.'],
    ['Robust minus weak operating profitability.', 1, '', 'Fundamental: one of the two new factors of the five-factor model.'],
    ['Winners of the last twelve months minus losers.', 1, '', 'Style (dynamic) factor: momentum.'],
  ], ['Macroeconomic', 'Fundamental / style', 'Statistical']);

  KT.chapter({
    id: 'caia2mod/multifactor', level: 'C2',
    kicker: 'CAIA Level II · Models and Allocation',
    title: 'Multi-Factor Equity Pricing Models',
    lead: 'The CAPM says one risk earns a premium. Data say several do; but among hundreds of “discoveries” most are luck. We build the Fama–French family, learn to distrust it, ask what it means to invest in factors instead of assets, and arrive at the idea behind all pricing models: money is worth more in bad times.',
    tex: T`E[R_i] - R_f = \sum_j \htmlClass{c-beta}{\beta_{ij}}\,\htmlClass{c-prem}{\left(E[R_j] - R_f\right)}`,
    legend: [['c-beta', 'exposure'], ['c-prem', 'premium of the factor']],
    story: [
      ['mf-ff', '<rect x="10" y="10" width="44" height="12" fill="var(--hero-accent)"/><rect x="54" y="26" width="24" height="12" fill="currentColor"/><rect x="78" y="42" width="30" height="12" fill="currentColor"/>', 'Fama–French', 'Three, four, five factors'],
      ['mf-trap', '<circle cx="24" cy="40" r="4" fill="currentColor"/><circle cx="42" cy="30" r="4" fill="currentColor"/><circle cx="58" cy="44" r="4" fill="currentColor"/><circle cx="78" cy="10" r="7" fill="var(--hero-accent)"/><circle cx="96" cy="36" r="4" fill="currentColor"/><path d="M8 20 H112" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/>', 'Traps', 'Luck, correlation, theory'],
      ['mf-inv', '<path d="M10 50 L34 38 L56 44 L80 22 L110 10" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 20 L34 32 L56 24 L80 40 L110 34" fill="none" stroke="currentColor" stroke-width="4"/>', 'Factor investing', 'Premiums and crashes'],
      ['mf-sdf', '<path d="M12 12 H56 V52 H12 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M64 12 H108 V52 H64 Z" fill="var(--hero-accent)"/><path d="M34 22 V42 M24 32 H44" stroke="currentColor" stroke-width="4"/><path d="M76 32 H96" stroke="currentColor" stroke-width="4"/>', 'Adaptive markets, SDF', 'What is money worth when?'],
    ],
    secs: [
      ['mf-theory', 'Theory', 'Theory: why more than one factor?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Factor</b><p>Common source of return which other factors do not fully explain.</p></div>
<div><b>Exposure (beta)</b><p>Sensitivity of an asset to the factor.</p></div>
<div><b>Factor premium</b><p>Expected excess return for one unit of exposure.</p></div>
<div><b>Ex ante / ex post</b><p>Expected / realised returns.</p></div>
<div><b>Anomaly</b><p>Pattern that risk does not explain.</p></div>
<div><b>Tradable factor</b><p>Can be held as a position: an index or the difference of two.</p></div>
<div><b>Marginal utility</b><p>Benefit of one additional unit of money; higher when we have little.</p></div>
<div><b>Stochastic discount factor</b><p>A discount factor depending on the state of the world.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1992 Eugene Fama and Kenneth French sorted American shares by beta and found almost no relation to returns, once size was taken into account. The press wrote “Beta is dead”, though Fama had been one of the best-known defenders of efficient markets. Their three-factor model became the standard, and then the hunt began: by the middle of the 2010s a survey counted more than 300 published “factors”. The author of the survey, Campbell Harvey, spoke of a “factor zoo” and calculated that the majority of the animals probably do not exist. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: bad times are different for each of us</h3>
<p>A factor paying well in bad times is a kind of insurance: it is desirable, so its premium is low or negative. One paying badly in bad times must offer a premium. In the CAPM bad times are the same for everybody: when the market falls. In reality an oil worker, a pensioner and a university endowment fear different things: inflation, long life, loss of liquidity. <b>Different fears create several factors with prices of their own.</b></p>
<div class="fcard"><span class="flabel">General multi-factor model (ex ante)</span>$$E[R_i] - R_f = \sum_{j=1}^{J}\beta_{ij}\left(E[R_j] - R_f\right)$$</div>
<viz cat>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. All important factors are included.</b> Otherwise the missing premium appears as alpha.</p>
<p><b>2. Factors are tradable.</b> Only then can the intercept be read as risk-adjusted performance.</p>
<p><b>3. Exposures are stable.</b> A hedge fund may change them within days.</p>
<p><b>4. The premium continues.</b> If it was an anomaly, competition destroys it; if it was risk, we must endure it.</p>
</div>`],
      ['mf-ff', 'Fama–French', 'The Fama–French family', T`
<div class="fcard"><span class="flabel">Three factors; with momentum: Fama–French–Carhart</span>$$\footnotesize E[R_i] - R_f = \beta_i(E[R_m] - R_f) + \beta_{1i}E[R_s - R_b] + \beta_{2i}E[R_h - R_l] + \beta_{3i}E[R_w - R_d]$$</div>
<table class="t"><tr><th>Factor</th><th>Long</th><th>Short</th><th>Model</th></tr>
<tr><td>Market</td><td>all shares</td><td>riskless asset</td><td>all (CAPM: only this)</td></tr>
<tr><td>Size</td><td>small companies</td><td>big ones</td><td>3, 4, 5 factors</td></tr>
<tr><td>Value</td><td>high book-to-market</td><td>low (growth)</td><td>3, 4, 5</td></tr>
<tr><td>Momentum</td><td>recent winners</td><td>recent losers</td><td>4 (Carhart)</td></tr>
<tr><td>Profitability</td><td>robust</td><td>weak</td><td>5</td></tr>
<tr><td>Investment</td><td>conservative</td><td>aggressive</td><td>5</td></tr></table>
<viz ff>
<p><b>How is an empirical model estimated?</b> 1. The riskless rate is subtracted from past returns of the asset: dependent variable. 2. The factors’ excess returns (or spreads of two portfolios) are the explanatory variables. 3. A regression over time gives the exposures and the intercept.</p>
<p><b>Alternatives:</b> the factors of shares do not suit them all. For convertible bond arbitrage take bond factors plus volatility; for commodities the roll yield; for private equity liquidity. Fundamentals: <a href="#/cfa2pm/factors">Multifactor Models (CFA)</a>.</p>`],
      ['mf-trap', 'Traps', 'Traps of factor models', T`
<viz mine>
<ol>
<li><b>False discovery.</b> Searching widely without a theory always finds something.</li>
<li><b>Correlation is not causation.</b> If the true cause is size, any variable related to size (say, the number of analysts) will seem to work, until the relation breaks.</li>
<li><b>Why more than the CAPM?</b> A model needs justification. The CAPM relies on mean and variance: this holds if utility is quadratic or returns are normal, and neither is realistic. Further reasons: differing expectations, illiquid holdings (human capital, home), liabilities, horizon, taxes, transaction costs.</li></ol>
<p>For alternatives a single factor is especially doubtful: private real estate or a patent cannot be diversified into the market portfolio in small pieces, so part of their specific risk also demands a premium.</p>`],
      ['mf-inv', 'Factor investing', 'Factor investing', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Three observations (Andrew Ang)</span><p><b>1.</b> Factors matter, not assets. <b>2.</b> Assets are bundles of factors. <b>3.</b> Different investors need different factors.</p></div><div class="fcard"><span class="flabel">Test of a genuine factor</span><p>Does it perform badly in bad times? If not, why would anybody pay for it?</p></div></div>
<table class="t"><tr><th>Premium</th><th>Long</th><th>Short</th></tr>
<tr><td>Liquidity</td><td>illiquid assets</td><td>similar liquid ones</td></tr>
<tr><td>Credit</td><td>weak borrowers</td><td>strong ones</td></tr>
<tr><td>Term</td><td>long bonds</td><td>short ones</td></tr>
<tr><td>Implied volatility</td><td>realised volatility (delta hedging)</td><td>implied volatility (sold options)</td></tr>
<tr><td>Low volatility</td><td>calm shares</td><td>volatile ones</td></tr>
<tr><td>Carry</td><td>high-interest currencies</td><td>low-interest ones</td></tr>
<tr><td>Roll</td><td>commodities in backwardation</td><td>in contango</td></tr></table>
<viz combo>
<h3>Can it be carried out?</h3>
<p><b>Tradable is not the same as implementable.</b> The value effect is strongest among the smallest companies, where the spread is wide and capacity small. <b>There is no passive factor portfolio:</b> long and short sides must be rebalanced constantly, and no benchmark weight exists. Many institutions may not sell short. <b>Not everybody can do it:</b> for each investor overweighting value somebody must underweight it; the strategy is not sustainable on the scale of the whole market, and a flood of capital lowers the premium.</p>
<p><b>Is it better than allocation by asset class?</b> With the same information and no constraints neither is superior. Apparent advantages often come merely from the permission to sell short.</p>`],
      ['mf-sdf', 'Markets and SDF', 'Adaptive markets, changing volatility, stochastic discount factor', T`
<h3>Adaptive markets hypothesis (Andrew Lo)</h3>
<p>Market participants are like species: competition, mutation, reproduction, natural selection. Four consequences: <b>1.</b> risk premiums change over time; <b>2.</b> efficiency is relative, a matter of degree; <b>3.</b> survival requires adaptation; <b>4.</b> alpha inevitably decays into beta.</p>
<viz amh>
<h3>Volatility that changes</h3>
<p>Volatility clusters, is partly predictable, and is <b>negatively related to returns</b>: it rises when prices fall. Whoever buys volatility buys insurance and pays a premium for it. Changing volatility also makes returns non-normal, even if each day’s shock is normal; negative skewness carries a premium of its own, and diversification does not remove it as it removes volatility.</p>
<viz sv>
<h3>Stochastic discount factor</h3>
<div class="fgrid"><div class="fcard"><span class="flabel">Traditional</span>$$PV = \frac{E[x]}{1 + k}$$</div><div class="fcard"><span class="flabel">State by state</span>$$PV = E[m\,x] = \pi_u m_u x_u + \pi_d m_d x_d$$</div></div>
<viz sdf>
<p>Every model of this chapter is a special case: the CAPM says that <i>m</i> depends only on the market; a multi-factor model lets it depend on several things. Continued with replication in <a href="#/caia2me/trees">Binomial Trees</a>.</p>`],
      ['mf-prac', 'In practice', 'How is it done in practice? Checking a “stock-picking” manager', T`
<ol class="steps">
<li><b>Claim</b><span class="who">manager</span><p>11.4% a year over ten years against 8.2% of the index: “3.2% alpha, fee 1.5%”.</p></li>
<li><b>Data</b><span class="who">endowment’s analyst</span><p>120 monthly returns, five factors and momentum from a public database.</p></li>
<li><b>CAPM</b><p>Beta 1.05, alpha 2.9%, t = 2.2: seems significant.</p></li>
<li><b>Several factors</b><p>Size 0.55, value 0.35, profitability 0.25. Alpha 0.6%, t = 0.5.</p></li>
<li><b>Stability</b><p>Rolling 36 months: exposure to value was 0.6, and has been 0.1 for two years: the style has changed.</p></li>
<li><b>Investable version</b><p>Three index funds with the same exposures: fee 0.25%, after costs 0.4% below the academic factors.</p></li>
<li><b>Decision</b><p>No for the 1.5% fee. Counter-offer: 0.4% plus 15% of the performance above the factor benchmark.</p></li>
<li><b>Whole portfolio</b><p>Afterwards the entire fund is analysed by factor: private equity, small caps and high yield turn out to share the same growth and liquidity exposure.</p></li>
</ol>`],
    ],
    viz: { cat: vizCat, ff: vizFF, mine: vizMine, combo: vizCombo, amh: vizAMH, sv: vizSV, sdf: vizSDF },
    qa: [
      ['Why may more than one factor command a risk premium?', 'Investors differ in what bad times mean for them: human capital, home ownership, liabilities, horizon. Assets that do badly in these states must offer a premium, and not only the market does so. In addition, the CAPM’s assumptions (mean and variance suffice, everything can be traded) do not hold, especially for illiquid alternatives.', ['bad times differ', 'illiquid holdings, liabilities', 'CAPM assumptions']],
      ['Name three dangers of empirical factor models.', 'False discoveries when many variables are tested; confusing correlation with causation, so that a factor is only a substitute for the true one; and lack of theoretical justification why the factor should carry a premium beyond the CAPM. All three make forecasts unreliable even if the past fit is good.', ['data mining', 'correlation, causation', 'theory missing']],
      ['Does allocation by factors outperform allocation by asset classes?', 'In an ideal world with the same information and all factors tradable the two are equivalent. In data either may win in a given period. A frequently seen advantage of factors stems from allowing short positions. Practical drawbacks: extreme positions, constant rebalancing, limited capacity, and the fact that not all investors can do it at once.', ['equivalent in theory', 'short selling', 'practical limits']],
      ['State four consequences of the adaptive markets hypothesis for investors.', 'Risk premiums vary over time and can partly be predicted; efficiency is relative and differs by market and period; strategies must be adapted, as opportunities move; alpha is eventually turned into beta by competition and innovation, so permanent alpha is impossible while fleeting alpha exists.', ['varying premiums', 'relative efficiency', 'adaptation', 'decay of alpha']],
      ['How does a stochastic discount factor differ from a traditional one?', 'The traditional factor is one number applied to the expected cash flow. The stochastic one takes a value in each state and is multiplied by the cash flow of that state. It is higher in bad times, because money then has greater marginal utility. So assets paying in bad times are worth more than their expected payment suggests.', ['one number or by state', 'higher in bad times', 'insurance is valuable']],
    ],
    probs: [
      ['Fama–French–Carhart (4 points)', 'Riskless rate 4%. Premiums: market 5.5%, size 2%, value 3%, momentum 5%. Exposures: 0.9; −0.2; 0.5; 0.25. Calculate the expected return.', [
        ['Terms', T`$$4.95\% - 0.40\% + 1.50\% + 1.25\% = 7.30\%$$`],
        ['Return', T`$$4\% + 7.30\% = 11.3\%$$`]]],
      ['False discoveries (3 points)', 'We test 40 unrelated variables at 95% confidence. How many “significant” factors do we expect? What is the probability of at least one? And at 99%?', [
        ['Expected', T`$$40\cdot 5\% = 2$$`],
        ['At least one', T`$$1 - 0.95^{40} = 87\%$$`],
        ['At 99%', T`$$1 - 0.99^{40} = 33\%,\quad 0.4\ \text{expected}$$`]]],
      ['Alpha by two models (4 points)', 'Fund’s excess return 9%. Market beta 1.1 (premium 5%), size 0.6 (2%), value 0.5 (3%). Alpha according to the CAPM and to the three-factor model? Interpret.', [
        ['CAPM', T`$$9\% - 5.5\% = 3.5\%$$`],
        ['Three factors', T`$$3.5\% - 1.2\% - 1.5\% = 0.8\%$$`],
        ['Meaning', 'More than three quarters of the “skill” is a tilt towards small and cheap companies.']]],
      ['Stochastic discount factor (4 points)', 'A bond pays 105 with 80% probability, otherwise 45. Discount factors: 0.92 and 1.20. Calculate the price, the expected return and the riskless rate.', [
        ['Price', T`$$0.8\cdot 0.92\cdot 105 + 0.2\cdot 1.20\cdot 45 = 88.08$$`],
        ['Expected return', T`$$93/88.08 - 1 = 5.6\%$$`],
        ['Riskless rate', T`$$1/(0.736 + 0.24) - 1 = 2.5\%$$`]]],
      ['Judge (3 points)', 'A researcher finds that companies whose name begins with “V” outperformed, t = 2.4. Judge the result.', [
        ['Number of trials', 'A t of 2.4 occurs by chance in 1.6% of tests; with 26 letters the probability of at least one is 1 − 0.984^26 = 34%.'],
        ['Theory', 'No economic reason why it should be a risk or a mistake.'],
        ['Decision', 'Reject unless it holds out of sample.']]],
    ],
    vignette: '<p><b>Case.</b> The foundation of Lindqvist Hospital considers two proposals. Orrin Fund: excess return 7.6% a year; market beta 0.8, value 0.6, momentum 0.3; premiums 5%, 3%, 4%. Quarry Research: a “twelve-factor model” found by testing 240 variables at 95% confidence on American data for 2005–2025.</p><p>The foundation’s hospital gets its income mainly from the state; in recessions support is cut and donations fall. One of the trustees says: “Factors are always better than asset classes. Besides, momentum has never disappointed over ten years, so let us put half of the money there.”</p>',
    mcq: [
      ['Orrin’s alpha according to the CAPM:', ['3.6%', '0.6%', '7.6%', '4.0%'], 0, '7.6 − 4.0.'],
      ['Orrin’s alpha in the three-factor model given:', ['0.6%', '3.6%', '1.8%', '−0.6%'], 0, '7.6 − 4.0 − 1.8 − 1.2.'],
      ['Number of false factors expected among Quarry’s 240 tests:', ['12', '240', '5', '1'], 0, '240 · 5%: exactly as many as “found”.'],
      ['The best check of Quarry’s model:', ['other markets and periods, and an economic reason', 'a higher R² on the same data', 'more variables', 'daily data from the same years'], 0, 'With 240 variables tested, a dozen seem significant by chance alone. Only new data and a comprehensible reason separate chance from substance.'],
      ['For this foundation, a factor losing heavily in recessions is:', ['less suitable, as its income falls at the same time', 'especially suitable', 'neutral', 'riskless'], 0, 'Losses would come exactly when support and donations are missing. The premium then does not compensate this owner.'],
      ['The trustee’s sentence about factors and asset classes is:', ['wrong: with equal information and constraints neither is superior', 'right by the CAPM', 'right by definition', 'proved by all data'], 0, 'Every factor portfolio consists of assets. Its advantage arises from better information or fewer constraints, not from the name.'],
      ['The typical danger of momentum:', ['a sudden crash when the market turns', 'steady small losses', 'zero volatility', 'no short side'], 0, 'If the market turns, the former losers rise fastest, and these have been sold short. In 2009 this cost decades of gains.'],
      ['Which two factors did the five-factor model add to the three?', ['profitability and investment', 'momentum and liquidity', 'credit and term', 'carry and roll'], 0, 'Fama and French added RMW (profitability) and CMA (investment). Momentum comes from Carhart.'],
      ['The intercept may be read as risk-adjusted performance only if:', ['all relevant factors are included and tradable', 'R² is above 90%', 'returns are monthly', 'the market beta is one'], 0, 'If one factor is missing, its premium is hidden in the intercept. If factors cannot be bought, nobody could have earned the alternative.'],
      ['A principal component of share returns is a:', ['statistical factor', 'macroeconomic factor', 'style factor', 'riskless rate'], 0, 'It is calculated from returns alone, without an economic name.'],
      ['The Bates model extends the Heston model by:', ['price jumps', 'mean reversion of prices', 'constant volatility', 'a third factor'], 0, 'Heston lets volatility fluctuate, Bates also permits sudden jumps in price. This explains the skew of short options better.'],
      ['The stochastic discount factor is highest:', ['in bad times', 'in good times', 'when volatility is zero', 'for the longest maturity'], 0, 'An additional unit of money is worth most when one has little. Assets that pay then are therefore expensive.'],
    ],
    sum: {
      formulas: [['multi-factor', T`$R_f+\sum\beta_j\lambda_j$`, 'λ: premium'], ['alpha', 'return − explained part', 'relative to the model'], ['false discoveries', 'tests · (1 − confidence)', ''], ['SDF', T`$PV=E[m\,x]$`, T`$E[m]=1/(1+r)$`]],
      mistakes: [['Subtracting the riskless rate from the size factor too.', 'Spreads are already excess returns.'], ['Significant = true.', 'How many were tested?'], ['Tradable = implementable.', 'Costs, capacity, short selling.'], ['Volatility pays a positive premium to its buyer.', 'The buyer pays: it is insurance.']],
      terms: [['book-to-market', 'book value over market value of equity'], ['momentum crash', 'collapse of former winners against losers'], ['backwardation', 'futures below the spot price'], ['smart beta', 'cheap, rule-based factor fund'], ['residual', 'part the regression does not explain'], ['skewness', 'asymmetry of the distribution']],
      goals: [['Fama–French', '<a href="#mf-ff">Part 1</a>, T1, P1, P3'], ['Traps of factor models', '<a href="#mf-trap">Part 2</a>, T2, P2, P5'], ['Factor investing', '<a href="#mf-inv">Part 3</a>, T3'], ['Adaptive markets and SDF', '<a href="#mf-sdf">Part 4</a>, T4–T5, P4']],
      note: 'Previous: <a href="#/caia2mod/credit">Credit Risk Models</a>. Next: <a href="#/caia2mod/mv">Asset Allocation and the Mean-Variance Model</a>.',
    },
    defs: { Ri: ['Return of asset i', ''], Rf: ['Riskless rate', ''], bij: ['Exposure of asset i to factor j', ''], Rj: ['Return of factor j', ''], Rm: ['Return of the market', ''], Rs: ['Return of small companies', ''], Rb: ['Return of big companies', ''], Rh: ['Return of high book-to-market companies', ''], Rl: ['Return of low book-to-market companies', ''], Rw: ['Return of recent winners', ''], Rd: ['Return of recent losers', ''], bi: ['Market exposure', ''], b1: ['Exposure to size', ''], b2: ['Exposure to value', ''], b3: ['Exposure to momentum', ''], m: ['Stochastic discount factor', ''], x: ['Cash flow', ''], k: ['Required return', ''], pu: ['Probability of the good state', ''], pd: ['Probability of the bad state', ''], mu: ['Discount factor in the good state', ''], md: ['Discount factor in the bad state', ''], xu: ['Payment in the good state', ''], xd: ['Payment in the bad state', ''], r: ['Riskless rate', ''], v: ['Variance now', ''], PV: ['Present value', ''] },
    symbols: [['R_i', 'Ri'], ['R_f', 'Rf'], [T`\beta_{ij}`, 'bij'], ['R_j', 'Rj'], ['R_m', 'Rm'], ['R_s', 'Rs'], ['R_b', 'Rb'], ['R_h', 'Rh'], ['R_l', 'Rl'], ['R_w', 'Rw'], ['R_d', 'Rd'], [T`\beta_i`, 'bi'], [T`\beta_{1i}`, 'b1'], [T`\beta_{2i}`, 'b2'], [T`\beta_{3i}`, 'b3'], ['m', 'm'], ['x', 'x'], ['k', 'k'], [T`\pi_u`, 'pu'], [T`\pi_d`, 'pd'], ['m_u', 'mu'], ['m_d', 'md'], ['x_u', 'xu'], ['x_d', 'xd'], ['r', 'r'], ['v_t', 'v'], ['PV', 'PV']],
    terms: [['marginal utility', 'Benefit of one additional unit of money.'], ['book-to-market', 'Book value of equity divided by its market value.'], ['backwardation', 'Futures price below the spot price.'], ['contango', 'Futures price above the spot price.'], ['delta hedging', 'Neutralising the price sensitivity of an option with the underlying.'], ['skewness', 'Asymmetry of the distribution.'], ['kurtosis', 'Thickness of the tails.'], ['intercept', 'Constant term of the regression.'], ['roll yield', 'Return from replacing an expiring futures contract by a later one.']],
  });
})();
