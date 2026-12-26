/* CAIA Level II · Models · Other Asset Allocation Approaches
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1);
  const cov = (s, r) => s.map((a, i) => s.map((b, j) => a * b * (i === j ? 1 : r[i][j])));
  const vol = (w, S) => Math.sqrt(Math.max(0, w.reduce((t, a, i) => t + w.reduce((u, b, j) => u + a * b * S[i][j], 0), 0)));
  const rc = (w, S) => { const v = vol(w, S); return w.map((a, i) => a * w.reduce((u, b, j) => u + b * S[i][j], 0) / v); };
  function parity(S) { let w = S.map((r, i) => 1 / Math.sqrt(r[i])); for (let k = 0; k < 400; k++) { const c = rc(w, S), t = c.reduce((a, b) => a + b, 0) / w.length; w = w.map((x, i) => x * Math.sqrt(Math.max(1e-6, t / Math.max(1e-9, c[i])))); const q = w.reduce((a, b) => a + b, 0); w = w.map(x => x / q); } return w; }
  function minvar(S) { const n = S.length; let w = Array(n).fill(1 / n); for (let k = 0; k < 3000; k++) { const g = w.map((_, i) => w.reduce((u, b, j) => u + b * S[i][j], 0)); let y = w.map((x, i) => x - 3 * g[i]); const s = y.slice().sort((a, b) => b - a); let c = 0, th = 0; for (let i = 0; i < n; i++) { c += s[i]; const t = (c - 1) / (i + 1); if (s[i] - t > 0) th = t; } w = y.map(x => Math.max(0, x - th)); } return w; }

  function vizCS(root) {
    const f = frame(root, 'Core and satellites: what does the fee buy?', 'The core follows the index; the satellites are actively managed.');
    const w = slider(f.ctr, { label: 'Share of satellites', min: 0, max: 1, step: 0.05, value: 0.3, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Alpha of satellites before fees', min: -0.02, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Fee of satellites', min: 0, max: 0.03, step: 0.001, value: 0.015, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Tracking error of satellites', min: 0.02, max: 0.2, step: 0.01, value: 0.08, format: p0 }, upd);
    function upd() {
      const fee = (1 - w.value) * 0.001 + w.value * c.value, al = w.value * a.value - fee, te = w.value * t.value, clo = w.value > 0 ? (c.value - 0.001) * w.value : 0;
      f.plot.innerHTML = bars([['Alpha before fees', w.value * a.value, C1], ['Fees of the whole', fee, C2], ['Alpha after fees', al, C3], ['Tracking error', te, MUTED]].map(([l, v, q]) => ({ label: l, off: v < 0 ? Math.max(0, 25 + v * 600) : 25, w: Math.min(v < 0 ? 25 : 75, Math.abs(v) * 600), color: q, text: h2(v) })));
      f.out.innerHTML = `<span>Net alpha: <b>${h2(al)}</b></span><span>Information ratio: <b>${te > 0 ? n2(al / te) : '–'}</b></span>`;
      explain(f.calc, [
        ['Average fee:', T`${F(1 - w.value, 2)}\cdot 0.1\% + ${F(w.value, 2)}\cdot ${P(c.value, 1)} = ${P(fee, 2)}`],
        ['Net alpha:', T`${F(w.value, 2)}\cdot ${a.value < 0 ? '(' + P(a.value, 1) + ')' : P(a.value, 1)} - ${P(fee, 2)} = ${P(al, 2)}`],
        ['Tracking error against the index:', T`${F(w.value, 2)}\cdot ${P(t.value, 0)} = ${P(te, 1)}`],
        ['A “closet indexer” charges the satellite fee on the entire portfolio, though most of it is index. Separating the two parts means paying the high fee only where work is done.', null],
      ]);
    }
    upd();
  }

  const vizBU = root => caseLab(root, 'Bottom-up or top-down?', 'How is the portfolio built?', [
    ['Every fund on the market is ranked, and the best eight are bought.', 0, '', 'Screening: bottom-up.'],
    ['First 40% buyout, 30% venture, 30% growth is fixed; then managers are sought for each.', 1, '', 'Top-down.'],
    ['Result: six of eight funds invest in Californian software.', 0, '', 'Typical danger of bottom-up: concentration.'],
    ['One segment remains unfilled, as no good manager is available.', 1, '', 'Typical difficulty of top-down.'],
    ['Risk of one fund and that of the total are analysed first, starting from the economy.', 1, '', 'Macroeconomic view: top-down.'],
    ['A new programme wants to invest quickly in any excellent fund it can get into.', 0, '', 'At the start opportunity decides; later comes diversification from above.'],
  ], ['Bottom-up', 'Top-down']);

  function vizRC(root) {
    const f = frame(root, 'Whose risk is it? Contribution to volatility', 'Equities, bonds, private equity (unsmoothed 24%).');
    const a = slider(f.ctr, { label: 'Equities', min: 0, max: 100, step: 5, value: 50, format: v => n0(v) + '%' }, upd);
    const b = slider(f.ctr, { label: 'Bonds', min: 5, max: 100, step: 5, value: 35, format: v => n0(v) + '%' }, upd);
    const c = slider(f.ctr, { label: 'Private equity', min: 0, max: 60, step: 5, value: 15, format: v => n0(v) + '%' }, upd);
    const r = slider(f.ctr, { label: 'Correlation equities–bonds', min: -0.6, max: 0.8, step: 0.05, value: 0.1, format: n2 }, upd);
    function upd() {
      const t = a.value + b.value + c.value, w = [a.value, b.value, c.value].map(x => x / t), S = cov([0.16, 0.06, 0.24], [[1, r.value, 0.75], [r.value, 1, 0.05], [0.75, 0.05, 1]]), v = vol(w, S), k = rc(w, S), N = ['Equities', 'Bonds', 'Private equity'], z = 12;
      f.plot.innerHTML = bars(N.flatMap((n, i) => [{ label: n + ': money', off: z, w: 86 * w[i], color: MUTED, text: p0(w[i]) }, { label: n + ': risk', off: k[i] < 0 ? Math.max(0, z + 86 * k[i] / v) : z, w: k[i] < 0 ? Math.min(z, -86 * k[i] / v) : 86 * Math.min(1, k[i] / v), color: [C2, C1, C4][i], text: p0(k[i] / v) }]));
      f.out.innerHTML = `<span>Volatility: <b>${p1(v)}</b> = ${k.map(x => p1(x)).join(' + ')}</span>`;
      const ce = w.reduce((u, q, j) => u + q * S[0][j], 0), rho = ce / 0.16 / v;
      explain(f.calc, [
        ['Correlation of equities with the whole portfolio:', T`\frac{\sigma_{iP}}{\sigma_i\sigma_P} = \frac{${F(ce, 4)}}{0.16\cdot ${F(v, 4)}} = ${F(rho, 2)}`],
        ['Their contribution:', T`w\,\sigma\,\rho = ${F(w[0], 2)}\cdot 16\%\cdot ${F(rho, 2)} = ${P(k[0], 2)}`],
        ['The three contributions add up exactly to the volatility. With a negative correlation bonds may even subtract from risk.', null],
        t !== 100 ? [`Weights entered add up to ${n0(t)}%; the calculation uses their proportions.`, null] : null,
      ].filter(Boolean));
    }
    upd();
  }

  function vizFac(root) {
    const f = frame(root, 'Risk by factor', 'Portfolio with a volatility of 9%. Two factors: growth (16%) and the oil price (30%).');
    const b1 = slider(f.ctr, { label: 'Exposure to growth', min: 0, max: 0.55, step: 0.01, value: 0.45, format: n2 }, upd);
    const b2 = slider(f.ctr, { label: 'Exposure to oil', min: -0.1, max: 0.2, step: 0.01, value: 0.08, format: n2 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of the two factors', min: -0.5, max: 0.8, step: 0.05, value: 0.3, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Residual volatility', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const x = b1.value * 0.16, y = b2.value * 0.3, v = Math.sqrt(x * x + y * y + 2 * r.value * x * y + e.value ** 2) || 1e-9, c1 = (x * x + r.value * x * y) / v, c2 = (y * y + r.value * x * y) / v, c3 = e.value ** 2 / v, ro = c2 / (y || 1), k = 700;
      f.plot.innerHTML = bars([['Growth', c1, C1], ['Oil', c2, C2], ['Residual', c3, MUTED], ['Volatility', v, C3]].map(([l, q, c]) => ({ label: l, off: q < 0 ? Math.max(0, 12 + q * k) : 12, w: Math.min(q < 0 ? 12 : 88, Math.abs(q) * k), color: c, text: p2(q) })));
      f.out.innerHTML = `<span>Volatility: <b>${p1(v)}</b></span><span>Share of oil: <b>${p0(c2 / v)}</b></span>`;
      explain(f.calc, [
        ['Correlation of oil with the portfolio:', T`\frac{0.3\cdot b_2 + ${F(r.value, 2)}\cdot 0.16\cdot b_1}{\sigma_P} = ${F((y + r.value * x) / v, 2)}`],
        ['Contribution of oil:', T`${F((y + r.value * x) / v, 2)}\cdot 30\%\cdot ${F(b2.value, 2)} = ${P(c2, 2)}`],
        ['Someone working in the oil industry already bears this factor in their income: they may prescribe a zero or negative budget for it.', null],
      ]);
    }
    upd();
  }

  function vizRP(root) {
    const f = frame(root, 'Risk parity for shares and bonds', 'Where do the two contributions meet?');
    const a = slider(f.ctr, { label: 'Volatility of equities', min: 0.08, max: 0.35, step: 0.01, value: 0.18, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Volatility of bonds', min: 0.02, max: 0.15, step: 0.01, value: 0.06, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation', min: -0.6, max: 0.9, step: 0.05, value: 0.2, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Excess return of bonds', min: -0.01, max: 0.04, step: 0.0025, value: 0.015, format: p2 }, upd);
    const t = slider(f.ctr, { label: 'Interest on borrowing above riskless', min: 0, max: 0.02, step: 0.0025, value: 0.005, format: p2 }, upd);
    function upd() {
      const S = cov([a.value, b.value], [[1, r.value], [r.value, 1]]), X = linspace(0, 1, 50), g = w => rc([1 - w, w], S), w = a.value / (a.value + b.value), m = (x) => (1 - x) * 0.05 + x * e.value, vp = vol([1 - w, w], S), v6 = vol([0.6, 0.4], S), L = v6 / vp, R = L * m(w) - Math.max(0, L - 1) * t.value, y = X.map(g), all = y.flat();
      draw(f.plot, { height: 210, x: { domain: [0, 1], label: 'Weight of bonds', format: p0 }, y: { domain: [Math.min(0, ...all) * 1.1, Math.max(...all) * 1.08], label: 'Contribution to risk', format: p0 }, legend: [{ label: 'equities', color: C2 }, { label: 'bonds', color: C1 }], series: [{ type: 'line', data: X.map((x, i) => [x, y[i][0]]), color: C2, width: 3 }, { type: 'line', data: X.map((x, i) => [x, y[i][1]]), color: C1, width: 3 }, { type: 'points', data: [[w, g(w)[0]]], color: C3, r: 8 }] });
      f.out.innerHTML = `<span>Risk parity: <b>${p0(1 - w)} equities, ${p0(w)} bonds</b>, volatility ${p1(vp)}</span><span>Leverage to the risk of 60/40: <b>${n2(L)}×</b></span><span>Excess return: <b>${p2(R)}</b>, 60/40: <b>${p2(m(0.4))}</b></span>`;
      explain(f.calc, [
        ['With two assets the correlation cancels out:', T`w_{bonds} = \frac{1/${F(b.value, 2)}}{1/${F(a.value, 2)} + 1/${F(b.value, 2)}} = ${P(w, 0)}`],
        ['Volatility of 60/40 divided by that of the parity portfolio:', T`\frac{${P(v6, 1)}}{${P(vp, 1)}} = ${F(L, 2)}`],
        ['Excess return at equal risk:', T`${F(L, 2)}\cdot ${P(m(w), 2)} - ${F(Math.max(0, L - 1), 2)}\cdot ${P(t.value, 2)} = ${P(R, 2)}`],
        ['Excess return of equities: 5%. Leverage is only worthwhile if bonds offer a good Sharpe ratio and money can be borrowed cheaply, also in a crisis.', null],
      ]);
    }
    upd();
  }

  function vizSim(root) {
    const f = frame(root, 'Five simple rules on the same three assets', 'No expected returns are used by any of them.');
    const s1v = slider(f.ctr, { label: 'Volatility of A', min: 0.04, max: 0.3, step: 0.01, value: 0.18, format: p0 }, upd);
    const s2v = slider(f.ctr, { label: 'Volatility of B', min: 0.04, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const s3v = slider(f.ctr, { label: 'Volatility of C', min: 0.04, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Correlation of A and C', min: -0.3, max: 0.95, step: 0.05, value: 0.7, format: n2 }, upd);
    button(f, 'Equal volatilities', () => { s1v.value = s2v.value = s3v.value = 0.15; upd(); });
    button(f, 'Equal correlations (0.2)', () => { r.value = 0.2; upd(); });
    function upd() {
      const s = [s1v.value, s2v.value, s3v.value], S = cov(s, [[1, 0.2, r.value], [0.2, 1, 0.2], [r.value, 0.2, 1]]), iv = s.map(x => 1 / x), q = iv.reduce((a, b) => a + b, 0), M = [['Market weights (assumed)', [0.5, 0.35, 0.15]], ['Equal weights, 1/N', [1 / 3, 1 / 3, 1 / 3]], ['Inverse volatility', iv.map(x => x / q)], ['Risk parity', parity(S)], ['Minimum volatility', minvar(S)]];
      f.plot.innerHTML = table(['Rule', 'A', 'B', 'C', 'Volatility'], M.map(([n, w]) => [n, p0(w[0]), p0(w[1]), p0(w[2]), p1(vol(w, S))]), [4]);
      f.out.innerHTML = '<span>Which rules agree now?</span>';
      explain(f.calc, [
        ['Inverse volatility for A:', T`\frac{1/${F(s[0], 2)}}{1/${F(s[0], 2)} + 1/${F(s[1], 2)} + 1/${F(s[2], 2)}} = ${P(iv[0] / q, 0)}`],
        ['Equal volatilities and equal correlations: the last four rules coincide.', null],
        ['Equal volatilities, unequal correlations: equal weights = inverse volatility; the other two take correlation into account.', null],
        ['Unequal volatilities, equal correlations: risk parity = inverse volatility.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2mod/approaches', level: 'C2',
    kicker: 'CAIA Level II · Models and Allocation',
    title: 'Other Asset Allocation Approaches',
    lead: 'In a 60/40 portfolio 40% of the money is in bonds, yet more than 90% of the risk is in shares. Whoever sees this begins to distribute risk instead of money. This chapter covers core and satellites, building from above and from below, risk budgets, risk parity, and rules so simple that they need no forecast.',
    tex: T`\sigma_P = \sum_i \htmlClass{c-beta}{w_i}\,\htmlClass{c-prem}{\sigma_i\,\rho_{iP}}`,
    legend: [['c-beta', 'money'], ['c-prem', 'risk per unit of money']],
    story: [
      ['al-cs', '<circle cx="50" cy="32" r="22" fill="currentColor"/><circle cx="94" cy="16" r="8" fill="var(--hero-accent)"/><circle cx="100" cy="46" r="8" fill="var(--hero-accent)"/>', 'Core–satellite', 'Cheap core, active edge'],
      ['al-rb', '<rect x="10" y="12" width="46" height="40" fill="none" stroke="currentColor" stroke-width="4"/><rect x="10" y="30" width="46" height="22" fill="var(--hero-accent)"/><rect x="64" y="12" width="46" height="40" fill="none" stroke="currentColor" stroke-width="4"/><rect x="64" y="42" width="46" height="10" fill="var(--hero-accent)"/>', 'Risk budgeting', 'Spending risk'],
      ['al-rp', '<path d="M60 8 V54 M28 16 H92" stroke="currentColor" stroke-width="5"/><path d="M14 38 L28 16 L42 38 Z" fill="var(--hero-accent)"/><path d="M78 38 L92 16 L106 38 Z" fill="var(--hero-accent)"/>', 'Risk parity', 'Equal contributions'],
      ['al-sr', '<rect x="14" y="20" width="24" height="24" fill="var(--hero-accent)"/><rect x="48" y="20" width="24" height="24" fill="var(--hero-accent)"/><rect x="82" y="20" width="24" height="24" fill="var(--hero-accent)"/>', 'Simple rules', '1/N and others'],
    ],
    secs: [
      ['al-theory', 'Theory', 'Theory: allocation without forecasts', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Core</b><p>Large, cheap, diversified, mostly passive part.</p></div>
<div><b>Satellite</b><p>Smaller, active, concentrated part.</p></div>
<div><b>Risk budget</b><p>Amount of risk that may be used for a purpose.</p></div>
<div><b>Risk bucket</b><p>Sum of one kind of risk over the whole portfolio.</p></div>
<div><b>Marginal contribution</b><p>Change in portfolio risk for a small increase of the weight.</p></div>
<div><b>Risk parity</b><p>Each asset class adds the same amount of risk.</p></div>
<div><b>Leverage</b><p>Investing with borrowed money.</p></div>
<div><b>Portable alpha</b><p>Alpha added to any market exposure.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The Talmud, some 1,500 years old, advises dividing one’s money into three: land, trade, cash at hand. This is the 1/N rule. In 2009 three researchers compared it with fourteen refined optimisation methods on real data and found that none beat it consistently out of sample. Risk parity started from the other end: Ray Dalio looked in the 1990s for a portfolio for his own family trust that would hold in every economic climate, whether he could foresee it or not. In 2022, when shares and bonds fell together, it turned out that this too has a weather of its own. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: errors in expected return are the largest</h3>
<p>Expected returns are hardest to estimate, risk is easier, correlation lies in between. If we do not trust the first, we may build on the others only: that is the common root of these methods. Price of the simplification: we tacitly assume something about returns. Risk parity is optimal in the mean-variance sense only if all assets have equal Sharpe ratios (and equal correlations).</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Volatility measures risk.</b> For private credit or sold options it does not.</p>
<p><b>2. Past correlation holds.</b> In 2022 that of shares and bonds changed from negative to strongly positive.</p>
<p><b>3. Leverage is available and cheap.</b> It disappears precisely in a crisis (funding risk).</p>
<p><b>4. Classification is neutral.</b> With 1/N it matters whether emerging markets are one asset class or five.</p>
</div>`],
      ['al-cs', 'Core–satellite', 'Core–satellite, bottom-up and top-down', T`
<viz cs>
<p><b>Advantages:</b> control of risk, lower average fee, attention concentrated where it earns something. Layers are often drawn as a pyramid: protection below, seeking of gains above. What counts as core depends on the investor: for one, venture capital is a satellite; another holds a core of broadly diversified funds within its venture programme.</p>
<table class="t"><tr><th></th><th>Bottom-up</th><th>Top-down</th></tr>
<tr><td>Starting point</td><td>screening, ranking of funds or securities</td><td>economy, strategy, target weights</td></tr>
<tr><td>Advantage</td><td>simple, robust, money goes to the best</td><td>balanced, controlled risk</td></tr>
<tr><td>Drawback</td><td>concentration; may miss macroeconomic change</td><td>not every slot can be filled with a good manager</td></tr></table>
<viz bu>
<p><b>In practice: mixed.</b> A new programme starts mainly from below, to invest its money soon with the best accessible managers; as it matures, balance from above gains weight.</p>`],
      ['al-rb', 'Risk budgeting', 'Risk budgeting', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Decomposition of volatility</span>$$\sigma_P = \sum_i w_i\,\frac{\partial\sigma_P}{\partial w_i}$$</div><div class="fcard"><span class="flabel">Contribution of one asset</span>$$w_i\,\frac{\sigma_{iP}}{\sigma_P} = w_i\,\sigma_i\,\rho_{iP}$$</div><div class="fcard"><span class="flabel">Contribution of one factor</span>$$\rho_{F}\,\sigma_{F}\,b_F$$</div><div class="fcard"><span class="flabel">Residual</span>$$\rho_\varepsilon\,\sigma_\varepsilon$$</div></div>
<viz rc>
<viz fac>
<p><b>What it is not:</b> a budget does not in itself determine a portfolio: it only sets limits, within which many portfolios fit. An objective (highest return, highest alpha) must select one. The measure may be volatility, value at risk, tracking error, factor beta. <b>Typical use:</b> of a 15% total risk 12% is for the market and the rest for active managers; the better a manager’s expected alpha for its tracking error, the larger the share.</p>`],
      ['al-rp', 'Risk parity', 'Risk parity', T`
<viz rp>
<p><b>Three steps:</b> 1. choose a measure of total risk; 2. calculate marginal contributions; 3. seek weights numerically so that all contributions are equal. (With two assets there is a closed formula, with more there usually is not.)</p>
<table class="t"><tr><th>Argument for</th><th>Counter-argument</th></tr>
<tr><td>It performed well in the past</td><td>decades of falling yields helped bonds; this cannot be repeated from a low level</td></tr>
<tr><td>With leverage a high Sharpe ratio can be scaled up</td><td>funding risk: credit is withdrawn, forced sale at the worst time</td></tr>
<tr><td>It exploits anomalies: low-volatility and low-beta shares, investors reluctant to borrow</td><td>weakening since discovery; no evidence for alternatives</td></tr></table>
<p><b>Why might low-risk assets be underpriced?</b> <i>Leverage aversion:</i> those who want more return but may not borrow buy risky shares instead, so these become expensive and calm ones cheap (“betting against beta”).</p>
<p><b>Trap with alternatives:</b> smoothed volatility and low measured correlation lead to a huge weight. If risk is measured wrongly, parity distributes the error.</p>`],
      ['al-sr', 'Simple rules', 'Simple rules and the new investment model', T`
<viz sim>
<table class="t"><tr><th>Rule</th><th>What must be known?</th><th>When is it justified?</th></tr>
<tr><td>Market weights</td><td>sizes</td><td>efficient markets; for private assets the “market” cannot be measured</td></tr>
<tr><td>Equal weights, 1/N</td><td>nothing</td><td>similar risks, unreliable forecasts, reversion to the mean</td></tr>
<tr><td>Inverse volatility</td><td>volatilities</td><td>similar correlations</td></tr>
<tr><td>Risk parity</td><td>volatilities, correlations</td><td>similar Sharpe ratios</td></tr>
<tr><td>Minimum volatility</td><td>the same</td><td>leftmost point of the efficient frontier; low-volatility anomaly</td></tr></table>
<div class="fcard"><span class="flabel">Inverse volatility</span>$$w_i = \frac{1/\sigma_i}{\sum_j 1/\sigma_j}$$</div>
<p><b>Allocation by factors, four practical issues:</b> it cannot be done by everybody at once; it needs extreme (also short) positions; it is no miracle, costs count and premiums shrink; alternatives are bundles of factors which cannot be taken apart (private equity: size + credit).</p>
<p><b>The new investment model</b> separates beta from alpha: beta is bought cheaply in index products, alpha is sought where markets are less efficient, and is added to the portfolio in portable form. The next step is the <a href="#/caia2mod/tpa">Total Portfolio Approach</a>.</p>`],
      ['al-prac', 'In practice', 'How is it done in practice? From 60/40 to a risk budget', T`
<ol class="steps">
<li><b>Discovery</b><span class="who">university fund</span><p>600 million, “balanced” 60/40: the risk report shows that 92% of its risk is in shares.</p></li>
<li><b>Total budget</b><span class="who">committee</span><p>Volatility of 10% as before; no more than 5% loss in a month with 95% probability.</p></li>
<li><b>Distribution</b><p>Growth 60%, interest rate 15%, inflation 15%, active management 10% of risk.</p></li>
<li><b>Correction of data</b><p>Property 5% → 12%, private credit 3% → 8% volatility after unsmoothing.</p></li>
<li><b>Weights</b><span class="who">solver</span><p>Shares 42, government bonds 30, inflation-linked 18, commodities 8, hedge funds 14: together 112%, so 12% leverage through futures.</p></li>
<li><b>Funding test</b><p>At a 30% fall of shares, 21 million variation margin: cash and government bonds cover it four times over.</p></li>
<li><b>Active part</b><p>Budget to three managers in proportion to alpha/TE²: 45%, 35%, 20%.</p></li>
<li><b>Review</b><p>Monthly risk report; if a bucket exceeds its budget by a fifth: discussion, not automatic sale.</p></li>
</ol>`],
    ],
    viz: { cs: vizCS, bu: vizBU, rc: vizRC, fac: vizFac, rp: vizRP, sim: vizSim },
    qa: [
      ['Compare bottom-up and top-down portfolio construction. Why do most investors mix them?', 'Bottom-up ranks the available funds and buys the best; simple, but may lead to concentration and neglect the economy. Top-down starts from strategy and target weights; balanced, but good managers may be missing for some slots. Mixed: targets from above, with the condition that no poor manager is chosen merely to fill a slot.', ['ranking', 'target weights', 'neither is feasible alone']],
      ['Why is risk budgeting alone not enough to determine a portfolio?', 'It only sets limits on amounts of risk by asset class or factor. Many portfolios meet them. An explicit or implicit objective, such as the highest expected return or alpha within the limits, is needed to choose one of them.', ['constraints', 'many solutions', 'objective']],
      ['Judge the three popular arguments for risk parity.', 'Past performance: benefited from decades of falling yields. High Sharpe ratio with leverage: ignores funding risk, as loans may be withdrawn in a crisis. Exploiting anomalies in alternatives: there is no evidence, and smoothed data underestimate risk. The method remains useful as a view of diversification of risk.', ['falling yields', 'funding risk', 'no evidence for alternatives']],
      ['In what cases do risk parity, inverse volatility, equal weighting and minimum volatility coincide?', 'With equal volatilities and equal correlations all four agree. With equal volatilities but differing correlations only equal weighting and inverse volatility do. With differing volatilities and equal correlations risk parity and inverse volatility do.', ['all equal: four', 'only volatility equal: two', 'only correlation equal: two']],
      ['What is the “leverage aversion” explanation of the low-volatility anomaly?', 'Many investors want high returns but cannot or do not want to borrow. They buy high-beta shares instead of levering a balanced portfolio. This demand makes risky shares expensive and leaves calm ones cheap, so low-volatility shares offer a higher return per unit of risk.', ['borrowing limited', 'demand for high beta', 'calm shares cheap']],
    ],
    probs: [
      ['Risk contribution (4 points)', '60% shares (18%), 40% bonds (6%), correlation 0.2. Calculate the volatility and the share of equities in risk.', [
        ['Variance', T`$$0.108^2 + 0.024^2 + 2\cdot 0.2\cdot 0.108\cdot 0.024 = 0.01328$$`],
        ['Volatility', T`$$11.5\%$$`],
        ['Contribution of shares', T`$$\frac{0.108^2 + 0.2\cdot 0.108\cdot 0.024}{0.1152} = 10.6\%$$`],
        ['Share', T`$$10.57/11.52 = 92\%$$`]]],
      ['Risk parity (4 points)', 'With the same data calculate the risk parity weights and volatility, and the leverage needed to reach 11.5%.', [
        ['Bonds', T`$$\frac{1/0.06}{1/0.18 + 1/0.06} = 75\%$$`],
        ['Volatility', T`$$\sqrt{0.045^2 + 0.045^2 + 2\cdot 0.2\cdot 0.045^2} = 6.97\%$$`],
        ['Leverage', T`$$11.52/6.97 = 1.65$$`]]],
      ['Required return (3 points)', 'A traditional portfolio is expected to earn 7.5% with 15% volatility; the riskless rate is 3%. A risk parity portfolio has 9% volatility. What return makes it equally attractive? What do we earn with it at 15% volatility if it is expected to earn 6.6% and borrowing is possible at the riskless rate?', [
        ['Sharpe ratio', T`$$4.5/15 = 0.30$$`],
        ['Required', T`$$3\% + 0.30\cdot 9\% = 5.7\%$$`],
        ['With leverage 15/9 = 1.667', T`$$3\% + 1.667\cdot 3.6\% = 9.0\%$$`]]],
      ['Contribution of a factor (3 points)', 'A portfolio’s volatility is 10%. Credit spreads account for 25% of it. The factor’s volatility is 20%, the exposure 0.25. Calculate the correlation of the factor with the portfolio.', [
        ['Contribution', T`$$25\%\cdot 10\% = 2.5\%$$`],
        ['Correlation', T`$$\frac{2.5\%}{0.20\cdot 0.25} = 0.50$$`]]],
      ['Inverse volatility (3 points)', 'Volatilities: 20%, 10%, 5%. Calculate the weights. Under what condition is this risk parity?', [
        ['Reciprocals', T`$$5;\ 10;\ 20;\quad \text{total } 35$$`],
        ['Weights', T`$$14.3\%;\ 28.6\%;\ 57.1\%$$`],
        ['Condition', 'All pairwise correlations are equal.']]],
    ],
    vignette: '<p><b>Case.</b> Corvid Family Office holds 70% shares (volatility 20%) and 30% bonds (volatility 5%); correlation 0. The riskless rate is 2%; expected returns: shares 7%, bonds 3.5%.</p><p>Adviser Philippa Strand proposes risk parity, with leverage. Portfolio manager Ruben Achterberg wants to include private credit in the calculation with its reported volatility of 2%. The family’s bank would lend at 2.5%, callable at any time. The eldest member recalls: “My grandfather simply divided everything into equal parts.”</p>',
    mcq: [
      ['Volatility of the present portfolio:', ['14.1%', '15.5%', '12.5%', '20.0%'], 0, '√(14² + 1.5²).'],
      ['Share of equities in risk:', ['about 99%', '70%', 'about 90%', 'about 80%'], 0, '14² / 14.08².'],
      ['Weight of bonds under risk parity:', ['80%', '30%', '50%', '60%'], 0, '20 / (20 + 5).'],
      ['Volatility of the risk parity portfolio:', ['5.7%', '4.0%', '8.0%', '14.1%'], 0, '4% · √2.'],
      ['Its excess return:', ['2.2%', '4.2%', '1.5%', '5.0%'], 0, '0.2 · 5 + 0.8 · 1.5.'],
      ['Including private credit at 2% volatility would lead to:', ['a very large weight of private credit', 'its exclusion', 'an unchanged portfolio', 'more shares'], 0, 'Risk parity weights with 1/volatility. An appraisal-smoothed 2% makes private credit look ten times quieter than shares.'],
      ['The bank’s condition “callable at any time” means:', ['funding risk', 'basis risk', 'lower volatility', 'riskless arbitrage'], 0, 'The leverage depends on the bank’s mood. In a crisis it could demand the money back, and the portfolio would have to be sold at a loss.'],
      ['The grandfather’s rule minimises risk if:', ['volatilities and correlations are all equal', 'expected returns are known', 'one asset is riskless', 'shares are cheap'], 0, 'If all assets are alike in risk and relationship, no reason remains for unequal weights.'],
      ['Risk parity takes into account:', ['volatilities and correlations', 'only expected returns', 'only market size', 'fees'], 0, 'It equalises contributions to risk. Neither expected returns nor market sizes are needed.'],
      ['A cheap index fund with several concentrated active funds beside it is:', ['core–satellite', 'risk parity', 'minimum volatility', 'inverse volatility'], 0, 'The core delivers the market cheaply, the satellites are to earn additional return.'],
      ['The typical danger of the bottom-up approach:', ['unintended concentration', 'empty slots', 'too little freedom for selection', 'too much macroeconomics'], 0, 'Whoever picks only good individual investments may end up with ten that depend on the same thing.'],
      ['For private real estate market weights are hard to use, since:', ['the size of the whole market cannot be measured reliably', 'its volatility is zero', 'the law forbids it', 'it has no return'], 0, 'There is no exchange price for most buildings, and many are never for sale. Market capitalisation can only be guessed.'],
    ],
    sum: {
      formulas: [['contribution', T`$w_i\sigma_i\rho_{iP}$`, 'sum = volatility'], ['inverse volatility', T`$\frac{1/\sigma_i}{\sum 1/\sigma_j}$`, ''], ['equal attractiveness', T`$r+SR\cdot\sigma$`, ''], ['factor', T`$\rho_F\sigma_F b_F$`, '']],
      mistakes: [['60/40 = balanced.', 'In money, not in risk.'], ['Risk parity = inverse volatility.', 'Only with equal correlations or two assets.'], ['Low-risk portfolio = low return.', 'With leverage the Sharpe ratio decides.'], ['Risk budgeting needs no objective.', 'It only sets limits.']],
      terms: [['tracking error', 'volatility of the difference from the benchmark'], ['closet indexer', 'index-like fund with an active fee'], ['naïve diversification', 'equal weights'], ['variation margin', 'daily settlement of futures losses'], ['betting against beta', 'long low-beta, short high-beta shares'], ['Solver', 'numerical search in a spreadsheet']],
      goals: [['Core–satellite', '<a href="#al-cs">Part 1</a>, T1'], ['Risk budgeting', '<a href="#al-rb">Part 2</a>, T2, P1, P4'], ['Risk parity', '<a href="#al-rp">Part 3</a>, T3, T5, P2–P3'], ['Simple rules', '<a href="#al-sr">Part 4</a>, T4, P5']],
      note: 'Previous: <a href="#/caia2mod/mv">Asset Allocation and the Mean-Variance Model</a>. Next: <a href="#/caia2mod/tpa">Total Portfolio Approach</a>.',
    },
    defs: { sP: ['Volatility of the portfolio', ''], wi: ['Weight of asset i', ''], si: ['Volatility of asset i', ''], sj: ['Volatility of asset j', ''], riP: ['Correlation of asset i with the portfolio', ''], siP: ['Covariance of asset i with the portfolio', ''], rF: ['Correlation of the factor with the portfolio', ''], sF: ['Volatility of the factor', ''], bF: ['Exposure to the factor', ''], re: ['Correlation of the residual with the portfolio', ''], se: ['Volatility of the residual', ''], w: ['Weight', ''], s: ['Volatility', ''], r: ['Riskless rate', ''], SR: ['Sharpe ratio', ''] },
    symbols: [[T`\sigma_P`, 'sP'], ['w_i', 'wi'], [T`\sigma_i`, 'si'], [T`\sigma_j`, 'sj'], [T`\rho_{iP}`, 'riP'], [T`\sigma_{iP}`, 'siP'], [T`\rho_{F}`, 'rF'], [T`\sigma_{F}`, 'sF'], ['b_F', 'bF'], [T`\rho_\varepsilon`, 're'], [T`\sigma_\varepsilon`, 'se'], ['w', 'w'], [T`\sigma`, 's'], ['r', 'r'], ['SR', 'SR']],
    terms: [['tracking error', 'Volatility of the difference from the benchmark.'], ['out of sample', 'On data not used in building the model.'], ['Sharpe ratio', 'Excess return per unit of volatility.'], ['funding risk', 'Danger that credit is withdrawn or becomes expensive.'], ['information ratio', 'Alpha per unit of tracking error.'], ['inflation-linked', 'Bonds whose payments follow inflation.']],
  });
})();
