/* FRM Part II · Market Risk · VaR Mapping
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const ZV = [0, 0.5, 1.0, 1.5, 2.0, 2.45, 2.9, 3.35, 3.8, 4.25, 4.7], RH = (i, j) => Math.exp(-0.02 * Math.abs(i - j)), SP = [0, 0.03, 0.034, 0.037, 0.039, 0.04];
  function vizGen(root) {
    const f = frame(root, 'General and specific risk', 'Equal-weighted share portfolio, all betas equal; index volatility 16% a year; portfolio 100 million.');
    const n = slider(f.ctr, { label: 'Number of shares', min: 1, max: 100, step: 1, value: 10, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Beta', min: 0.3, max: 2, step: 0.05, value: 1.1, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Specific volatility of a share', min: 0.05, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    function upd() {
      const g = b.value * 0.16, s = e.value / Math.sqrt(n.value), t = Math.hypot(g, s), X = linspace(1, 100, 99);
      draw(f.plot, { height: 190, x: { domain: [0, 100], label: 'Number of shares', format: n0 }, y: { domain: [0, Math.hypot(g, e.value) * 1.1], label: 'Volatility', format: p0 }, series: [{ type: 'hline', value: g, color: C2 }, { type: 'line', data: X.map(x => [x, Math.hypot(g, e.value / Math.sqrt(x))]), color: C1, width: 3 }, { type: 'points', data: [[n.value, t]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>General: <b>${p1(g)}</b></span><span>Specific: <b>${p1(s)}</b></span><span>Total: <b>${p1(t)}</b></span><span>95% VaR a year: mapped <b>${n1(164.5 * g)}</b>, true <b>${n1(164.5 * t)} million</b></span>`;
      explain(f.calc, [
        ['Exposure to the index:', T`x = W\beta_P = 100\cdot ${F(b.value, 2)} = ${F(100 * b.value, 0)}\text{ million}`],
        ['Variance:', T`\beta_P^2\sigma_m^2 + \sum w_i^2\sigma_{\varepsilon i}^2 = ${F(g, 4)}^2 + \frac{${F(e.value, 2)}^2}{${F(n.value, 0)}} = ${F(t * t, 4)}`],
        ['Mapping on the index alone overlooks the second part. With few shares this is a serious error; more risk factors (industries) reduce it.', null],
      ]);
    }
    upd();
  }

  function vizFi(root) {
    const f = frame(root, 'Three ways to map a bond portfolio', 'Two bonds (coupons annual, at par); monthly 95% VaR of zero-coupon bonds: 0.5% per year of maturity, approximately.');
    const A = slider(f.ctr, { label: '5-year bond, coupon 4% (million)', min: 0, max: 200, step: 10, value: 100, format: n0 }, upd);
    const B = slider(f.ctr, { label: '1-year bond, coupon 3% (million)', min: 0, max: 200, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      const cf = [1, 2, 3, 4, 5].map(t => A.value * (0.04 + (t === 5 ? 1 : 0)) + (t === 1 ? B.value * 1.03 : 0)), pv = cf.map((c, i) => c / (1 + SP[i + 1]) ** (i + 1)), W = pv.reduce((a, b) => a + b, 0) || 1, mat = (5 * A.value + B.value) / ((A.value + B.value) || 1), du = pv.reduce((a, x, i) => a + x * (i + 1), 0) / W, ip = t => { const i = Math.floor(t); return i >= 10 ? ZV[10] : ZV[i] + (t - i) * (ZV[i + 1] - ZV[i]); }, v1 = W * ip(mat) / 100, v2 = W * ip(du) / 100, x = pv.map((p, i) => p * ZV[i + 1] / 100), un = x.reduce((a, b) => a + b, 0); let V = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) V += x[i] * x[j] * RH(i, j); const v3 = Math.sqrt(V), k = 90 / Math.max(v1, 0.01);
      f.plot.innerHTML = table(['Year', 'Payment', 'Present value', 'VaR of the zero (%)', 'VaR'], cf.map((c, i) => [i + 1, n1(c), n1(pv[i]), n2(ZV[i + 1]), n3(x[i])])) + '<div style="height:10px"></div>' + bars([{ label: 'Principal mapping', w: v1 * k, color: MUTED, text: n2(v1) }, { label: 'Duration mapping', w: v2 * k, color: C2, text: n2(v2) }, { label: 'Cash flow, undiversified', w: un * k, color: C4, text: n2(un) }, { label: 'Cash flow, with correlations', w: v3 * k, color: C1, text: n2(v3) }]);
      f.out.innerHTML = `<span>Value: <b>${n1(W)}</b></span><span>Average maturity: <b>${n2(mat)}</b></span><span>Macaulay duration: <b>${n2(du)}</b></span>`;
      explain(f.calc, [
        ['Principal: whole value like a zero with the average maturity:', T`${F(W, 1)}\cdot ${F(ip(mat), 3)}\% = ${F(v1, 3)}`],
        ['Duration: like a zero with the duration:', T`${F(W, 1)}\cdot ${F(ip(du), 3)}\% = ${F(v2, 3)}`],
        ['Cash flow: every payment separately, then with the correlation matrix R:', T`\sqrt{x^{\top}Rx} = ${F(v3, 3)}\quad(\text{sum without diversification } ${F(un, 3)})`],
        ['Principal mapping ignores coupons and therefore overstates risk. Duration mapping is nearly equal to the undiversified sum, and cash flow mapping is the most precise.', null],
      ]);
    }
    upd();
  }

  function vizFwd(root) {
    const f = frame(root, 'Taking a currency forward apart', 'Bank buys foreign currency forward in one year. Three risk factors: spot rate, foreign bill, domestic bill. 95% monthly VaRs of the factors: 4.5%, 0.25%, 0.3%.');
    const N = slider(f.ctr, { label: 'Amount (million foreign currency)', min: 10, max: 200, step: 10, value: 100, format: n0 }, upd);
    const S = slider(f.ctr, { label: 'Spot rate', min: 0.8, max: 1.6, step: 0.01, value: 1.25, format: n2 }, upd);
    const y = slider(f.ctr, { label: 'Foreign rate', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Domestic rate', min: 0, max: 0.08, step: 0.0025, value: 0.045, format: p2 }, upd);
    function upd() {
      const X = N.value * S.value / (1 + y.value), F0 = S.value * (1 + r.value) / (1 + y.value), v = [X * 0.045, X * 0.0025, X * 0.003], C = [[1, 0.1, 0], [0.1, 1, 0.5], [0, 0.5, 1]], g = [1, 1, -1]; let V = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) V += g[i] * g[j] * v[i] * v[j] * C[i][j];
      f.plot.innerHTML = table(['Risk factor', 'Position (million)', 'VaR (%)', 'VaR alone'], [['Spot rate', s1(X), '4.50', n3(v[0])], ['Foreign bill, 1 year', s1(X), '0.25', n3(v[1])], ['Domestic bill, 1 year', s1(-X), '0.30', n3(v[2])]]);
      f.out.innerHTML = `<span>Forward rate: <b>${n4(F0)}</b></span><span>VaR of the forward: <b>${n2(Math.sqrt(V))} million</b></span>`;
      explain(f.calc, [
        ['Value of the forward:', T`f = S\,e^{-r^* \tau}\text{ (foreign bill)} - K\,e^{-r\tau}\text{ (domestic bill)}`],
        ['Both legs have the same value at the beginning:', T`\frac{${F(N.value, 0)}\cdot ${F(S.value, 2)}}{1 + ${F(y.value, 4)}} = ${F(X, 2)}`],
        [`Spot risk is by far the greatest: ${p1(v[0] / Math.sqrt(V))} of total VaR.`, null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Mapping an option with delta', 'Call, K = 100, three months, volatility 25%, interest 4%; contract on 1 million shares.');
    const S = slider(f.ctr, { label: 'Share price', min: 70, max: 130, step: 1, value: 100, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Movement of the share price', min: -0.25, max: 0.25, step: 0.01, value: -0.1, format: p0 }, upd);
    const bs = x => { const v = 0.125, a = (Math.log(x / 100) + (0.04 + 0.03125) * 0.25) / v; return [x * normCdf(a) - 100 * Math.exp(-0.01) * normCdf(a - v), normCdf(a), a]; };
    function upd() {
      const [c, d] = bs(S.value), X = linspace(-0.25, 0.25, 50), g = Math.exp(-(bs(S.value)[2] ** 2) / 2) / Math.sqrt(2 * Math.PI) / (S.value * 0.125), dS = S.value * m.value, tr = bs(S.value + dS)[0] - c, Y = X.map(x => bs(S.value * (1 + x))[0] - c), L = X.map(x => d * S.value * x);
      draw(f.plot, { height: 200, x: { domain: [-0.25, 0.25], label: 'Movement of the share price', format: p0 }, y: { domain: [Math.min(...Y, ...L) - 1, Math.max(...Y, ...L) + 1], label: 'Change in value per share', format: n0 }, legend: [{ label: 'option', color: C1 }, { label: 'mapping with delta', color: C2 }], series: [{ type: 'line', data: X.map((x, i) => [x, Y[i]]), color: C1, width: 3 }, { type: 'line', data: X.map((x, i) => [x, L[i]]), color: C2, width: 2, dash: true }, { type: 'vline', value: m.value, color: MUTED }] });
      f.out.innerHTML = `<span>Position in the share: <b>${n1(d * S.value)} million</b></span><span>Bill: <b>${s1(c - d * S.value)} million</b></span><span>True change <b>${s2(tr)}</b>, delta <b>${s2(d * dS)}</b>, with gamma <b>${s2(d * dS + g * dS * dS / 2)}</b></span>`;
      explain(f.calc, [
        ['Call = delta shares minus a loan:', T`c = \Delta S - (\Delta S - c) = ${F(d, 3)}\cdot ${F(S.value, 0)} - ${F(d * S.value - c, 2)}`],
        ['Only valid for small movements and short horizons; for larger ones add gamma and vega or revalue fully.', null],
      ]);
    }
    upd();
  }

  function vizBen(root) {
    const f = frame(root, 'VaR relative to a benchmark', 'Benchmark: 100 million in 1, 3 and 5-year zeros in equal parts. Portfolio: same value, chosen weights.');
    const a = slider(f.ctr, { label: '1 year (million)', min: 0, max: 100, step: 5, value: 50, format: n0 }, upd);
    const b = slider(f.ctr, { label: '3 years (million)', min: 0, max: 100, step: 5, value: 0, format: n0 }, upd);
    function upd() {
      const A = a.value, B = Math.min(b.value, 100 - A), W = [A, B, 100 - A - B], M = [1, 3, 5], q = w => { let v = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) v += w[i] * w[j] * ZV[M[i]] * ZV[M[j]] * RH(M[i], M[j]) / 1e4; return Math.sqrt(Math.max(0, v)); }, D = W.map(w => w - 100 / 3), du = W.reduce((s, w, i) => s + w * M[i], 0) / 100;
      f.plot.innerHTML = table(['', '1 year', '3 years', '5 years', 'Duration', 'VaR (million)'], [['Portfolio', ...W.map(n1), n2(du), n3(q(W))], ['Benchmark', '33.3', '33.3', '33.3', '3.00', n3(q([100 / 3, 100 / 3, 100 / 3]))], ['Difference', ...D.map(s1), s2(du - 3), n3(q(D))]], [2]);
      const te = q(D) / q([100 / 3, 100 / 3, 100 / 3]); f.out.innerHTML = `<span>Tracking error VaR: <b>${n3(q(D))} million</b></span><span>= <b>${p1(te)}</b> of the benchmark VaR; variance explained <b>${p1(1 - te * te)}</b></span>`;
      explain(f.calc, [
        ['Tracking error VaR uses the differences of positions:', T`\alpha\sqrt{(x - x_0)^{\top}\Sigma(x - x_0)} = ${F(q(D), 3)}`],
        ['Even with the same duration as the benchmark a barbell has relative risk: changes in the shape of the curve.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/mapping', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 5',
    title: 'VaR Mapping',
    lead: 'A big bank has millions of positions but cannot model millions of random variables. It replaces each position by a few building blocks: the euro, the ten-year rate, the share index. Mapping is the art of this translation, and at the same time an X-ray that shows what derivatives really consist of.',
    tex: T`V(R_P) = \htmlClass{c-beta}{\beta_P^2V(R_m)} + \htmlClass{c-prem}{\sum_i w_i^2\sigma_{\varepsilon,i}^2}`,
    legend: [['c-beta', 'general risk, captured by the factor'], ['c-prem', 'specific risk, left out by mapping']],
    story: [
      ['mp-rf', '<circle cx="16" cy="12" r="5" fill="currentColor"/><circle cx="16" cy="26" r="5" fill="currentColor"/><circle cx="16" cy="40" r="5" fill="currentColor"/><circle cx="16" cy="54" r="5" fill="currentColor"/><path d="M22 12 L82 20 M22 26 L82 20 M22 40 L82 46 M22 54 L82 46" stroke="currentColor" stroke-width="3"/><circle cx="94" cy="20" r="11" fill="var(--hero-accent)"/><circle cx="94" cy="46" r="11" fill="var(--hero-accent)"/>', 'Risk factors', 'Many become few'],
      ['mp-fi', '<path d="M12 54 H110" stroke="currentColor" stroke-width="4"/><path d="M22 54 V44 M42 54 V44 M62 54 V44 M82 54 V44" stroke="currentColor" stroke-width="7"/><path d="M102 54 V8" stroke="var(--hero-accent)" stroke-width="8"/>', 'Fixed income', 'Principal, duration, cash flow'],
      ['mp-der', '<rect x="10" y="18" width="40" height="28" fill="currentColor"/><path d="M54 32 H68 M62 26 L69 32 L62 38" stroke="currentColor" stroke-width="4" fill="none"/><rect x="74" y="8" width="36" height="14" fill="var(--hero-accent)"/><rect x="74" y="26" width="36" height="14" fill="currentColor"/><rect x="74" y="44" width="36" height="14" fill="var(--hero-accent)"/>', 'Derivatives', 'Taken apart'],
      ['mp-ben', '<path d="M12 48 C34 40 46 22 66 26 C84 30 94 16 110 12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 54 C34 44 46 34 66 32 C84 30 94 26 110 24" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Benchmarks', 'Relative risk'],
    ],
    secs: [
      ['mp-theory', '0. Theory', 'From positions to building blocks', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Mapping</b><p>Replacing positions by exposures to risk factors.</p></div>
<div><b>Primitive risk factor</b><p>Basic variable with a good price history.</p></div>
<div><b>General risk</b><p>Explained by the factors.</p></div>
<div><b>Specific risk</b><p>What remains, issue by issue.</p></div>
<div><b>Stale price</b><p>Outdated price; makes correlations look too low.</p></div>
<div><b>Undiversified VaR</b><p>Sum of the single VaRs, as with correlation of one.</p></div>
<div><b>Tracking error VaR</b><p>VaR of the difference from the benchmark.</p></div>
<div><b>Delta equivalent</b><p>Share position corresponding to an option.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>J.P. Morgan’s chairman Dennis Weatherstone wanted one page about the bank’s risk every day at 4:15 pm. In order to deliver it, positions were mapped on a few hundred standard factors, whose volatilities and correlations the bank published from 1994 as RiskMetrics. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: divide until it is simple</h3>
<p>Thousands of currency forwards with different dates and prices depend on one spot rate and two yield curves. If one maps them, only a handful of numbers remain, and opposite positions cancel out on their own.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The factors chosen explain nearly everything.</b> The more factors, the smaller the specific risk forgotten, but the more data needed.</p>
<p><b>2. The relation between position and factor is stable</b> and linear over the horizon. For options only briefly true.</p>
<p><b>3. Mapping is also done if there is no history:</b> a newly issued share is treated like its industry. That is a guess, not a measurement.</p>
</div>`],
      ['mp-rf', '1. Risk factors', 'Many become few', T`
<table class="t"><thead><tr><th>When mapping is necessary</th><th>Example</th></tr></thead><tbody>
<tr><td>Too many positions</td><td>thousands of forwards with one currency</td></tr>
<tr><td>Characteristics change over time</td><td>a ten-year bond is a nine-year one after a year; options</td></tr>
<tr><td>No or short history</td><td>initial public offerings</td></tr>
<tr><td>Prices recorded at different times</td><td>Tokyo closes 14 hours before New York</td></tr>
</tbody></table>
<ol><li>Mark all positions to market in one currency.</li><li>Distribute values to the risk factors (exactly by derivatives of the price formula, or estimated by regression).</li><li>Add up per factor; what is not assigned is cash without risk.</li><li>Enter the vector of exposures in the risk system.</li></ol>
<viz vizGen>`],
      ['mp-fi', '2. Fixed income', 'Principal, duration, cash flow', T`
<viz vizFi>
<table class="t"><thead><tr><th>Method</th><th>Principle</th><th>Quality</th></tr></thead><tbody>
<tr><td>Principal</td><td>one zero with the average maturity</td><td>simplest; coupons ignored, risk too high</td></tr>
<tr><td>Duration</td><td>one zero with the portfolio’s duration</td><td>good approximation; assumes parallel movements</td></tr>
<tr><td>Cash flow</td><td>each payment to its maturity</td><td>most precise; needs correlations</td></tr>
</tbody></table>
<p><b>Stress test through mapping:</b> if all zeros fall by their VaR at the same time (perfect correlation), the loss is the undiversified VaR. One can enter this scenario directly in the prices and revalue the portfolio.</p>`],
      ['mp-der', '3. Derivatives', 'Taken apart', T`
<deal dealFwd>
<table class="t"><thead><tr><th>Instrument</th><th>Mapped as</th></tr></thead><tbody>
<tr><td>Currency forward, long</td><td>+ spot, + foreign bill, − domestic bill</td></tr>
<tr><td>FRA 6×12, rate received at the end (lending)</td><td>+ 12-month bill, − 6-month bill</td></tr>
<tr><td>Interest rate swap, receive fixed</td><td>+ coupon bond, − floating rate note (≈ cash until the next fixing), or a series of forwards</td></tr>
<tr><td>Call</td><td>+ delta shares, − loan</td></tr>
<tr><td>Corporate bond</td><td>+ zeros by maturity, + spread exposure (DVBP)</td></tr>
</tbody></table>
<viz vizFwd>
<viz vizOpt>`],
      ['mp-ben', '4. Benchmarks', 'Relative risk', T`
<viz vizBen>
<p>CFA view of VaR and tracking error: <a href="#/cfa2pm/var">Measuring market risk</a>; key rates as building blocks: <a href="#/frm1vrm/nonparallel">Non-parallel shifts</a>.</p>`],
      ['mp-prac', 'In practice', 'Adding a new product to the risk system', T`
<ol class="steps">
<li><b>Read the contract</b><span class="who">risk manager</span><p>Note on Norwegian salmon prices, principal protected.</p></li>
<li><b>Take apart</b><span class="who">quant</span><p>Zero-coupon bond + call on salmon futures + issuer spread.</p></li>
<li><b>Look for factors</b><span class="who">quant</span><p>Bond and spread exist; salmon futures have only four years of history.</p></li>
<li><b>Choose a substitute</b><span class="who">quant</span><p>Own history plus surcharge, not “other commodities”: correlation only 0.1.</p></li>
<li><b>Name what is left out</b><span class="who">validation</span><p>Volatility smile, liquidity: list of risks not in VaR.</p></li>
<li><b>Set a reserve</b><span class="who">risk committee</span><p>Capital surcharge for it.</p></li>
<li><b>Test</b><span class="who">validation</span><p>Compare mapped and actual changes in value for 60 days.</p></li>
<li><b>Release</b><span class="who">risk committee</span><p>With a limit of 20 million and review in a year.</p></li>
</ol>`],
    ],
    deals: { dealFwd: { w: 740, h: 270, aria: 'Decomposition of a long currency forward', nodes: { F: { x: 105, y: 135, label: 'Long forward', sub: 'foreign currency', kind: 'me', w: 150 }, S: { x: 390, y: 55, label: 'Spot currency', sub: '+ position', kind: 'mkt', w: 150 }, B: { x: 390, y: 135, label: 'Foreign bill', sub: '+ position', kind: 'mkt', w: 150 }, D: { x: 390, y: 215, label: 'Domestic bill', sub: '− position (debt)', kind: 'bank', w: 150 }, V: { x: 650, y: 135, label: 'VaR engine', sub: '3 numbers, 1 matrix', kind: 'bank', w: 140 } }, edges: [{ from: 'F', to: 'S', label: '', color: 'c1' }, { from: 'F', to: 'B', label: '', color: 'c1' }, { from: 'F', to: 'D', label: '', color: 'c2' }, { from: 'S', to: 'V', label: '', color: 'muted' }, { from: 'B', to: 'V', label: '', color: 'muted' }, { from: 'D', to: 'V', label: '', color: 'muted' }], caption: 'A single contract becomes three positions in standard factors. Thousands of forwards become the same three rows.' } },
    viz: { vizGen, vizFi, vizFwd, vizOpt, vizBen },
    qa: [
      ['Explain the principles and process of VaR mapping.', 'Every position is valued and replaced by equivalent exposures to a limited number of risk factors, whose volatilities and correlations are known. Exposures are added per factor and entered in the risk model. It is needed because of the number of positions, instruments that change with time, missing histories and prices recorded at different times.', ['value', 'distribute', 'add up per factor']],
      ['How are general and specific risk captured?', 'With a regression on the factors the variance of the portfolio splits into a part explained by the factors and the sum of the weighted residual variances. Mapping captures the first part. The more factors are chosen and the more diversified the portfolio, the smaller the specific remainder. If it is significant, it must be measured or charged separately.', ['β²σ²', 'residuals', 'number of factors']],
      ['Distinguish the three methods for fixed income portfolios.', 'Principal mapping assigns the entire value to a zero with the average maturity of repayments and overstates risk because coupons are ignored. Duration mapping uses a zero with the duration of the portfolio and assumes parallel shifts. Cash flow mapping assigns each payment to its maturity and combines the VaRs with correlations; it is the most precise and gives the lowest VaR.', ['maturity', 'duration', 'every payment']],
      ['How are forwards, FRAs, swaps and options mapped?', 'A currency forward corresponds to a long position in the spot currency and the foreign bill and a short one in the domestic bill. An FRA is the difference between two bills of different maturity. A swap is a fixed bond against a floating rate note or a series of forwards. An option is mapped with delta shares and a loan, which is only valid for small movements.', ['spot + two bills', 'two bills', 'bond − floater', 'delta']],
      ['How is VaR used relative to a benchmark?', 'One calculates the difference between the positions of the portfolio and the benchmark per risk factor and applies the VaR formula to these differences. The result, tracking error VaR, shows how much the portfolio can lag behind. Even with equal duration it is positive, if cash flows are distributed differently. A minimum absolute VaR is not automatically a small relative one.', ['x − x₀', 'tracking error', 'same duration is not enough']],
    ],
    probs: [
      ['General and specific risk (3 points)', '20 shares, equal weights, beta 0.9, index volatility 18%, specific volatility 32%. Volatility? Share of the variance overlooked?', [
        ['General', T`$$16.2\%$$`],
        ['Specific', T`$$32\%/\sqrt{20} = 7.16\%$$`],
        ['Total', T`$$17.7\%;\quad \text{overlooked } 16.3\%\text{ of the variance}$$`]]],
      ['Bond mapping (4 points)', '100 million in a 5-year and 100 million in a 1-year bond, both at par; duration of the portfolio 2.81. VaR of zeros: 1 year 0.5%, 2 years 1.0%, 3 years 1.5%. VaR with principal and duration mapping?', [
        ['Average maturity', T`$$3.0:\ 200\cdot 1.5\% = 3.00\ \text{million}$$`],
        ['Duration', T`$$200\cdot 1.405\% = 2.81\ \text{million}$$`],
        ['Reason', 'Coupons are paid earlier than the principal.']]],
      ['Currency forward (3 points)', '100 million foreign currency in a year, spot 1.25, foreign rate 3%, domestic 4.5%. Positions in the three factors? Forward rate?', [
        ['Present value', T`$$125/1.03 = 121.36$$`],
        ['Positions', 'Spot +121.36; foreign bill +121.36; domestic bill −121.36.'],
        ['Forward', T`$$1.25\cdot\tfrac{1.045}{1.03} = 1.2682$$`]]],
      ['Option (2 points)', 'Call on 1 million shares at 100, delta 0.557, price 5.47. Mapping? VaR (2.326; daily volatility 1.6%)?', [
        ['Positions', '55.7 million shares, 50.2 million debt.'],
        ['VaR', T`$$55.7\cdot 0.016\cdot 2.326 = 2.07\ \text{million}$$`]]],
      ['Benchmark (3 points)', 'Difference of positions: +20 million in A, −20 million in B. Volatilities 10% and 12%, correlation 0.9. Tracking error VaR 95% for a year?', [
        ['Variance', T`$$4 + 5.76 - 2\cdot 0.9\cdot 2\cdot 2.4 = 1.12$$`],
        ['VaR', T`$$1.645\cdot 1.058 = 1.74\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Delta Bank enters a five-year receive-fixed swap on 200 million, owns 50 million of shares in three small technology companies (average beta 1.5), and has sold puts on an index with a delta of −0.45 per unit from the holder’s view (nominal 80 million). The risk department maps the swap by duration, the shares on the broad share index, and the puts with delta.</p>',
    mcq: [
      ['Case: the exposure of the shares to the index is:', ['75 million', '50 million', '33 million', '150 million'], 0, '50 million times beta 1.5. The specific risk of only three companies is missing.'],
      ['Case: the main weakness of mapping the three technology shares on the index is that:', ['considerable specific risk is ignored', 'beta is above one', 'the index has no history', 'the shares are too liquid'], 0, 'With three shares, specific risk is not diversified. An industry factor and a surcharge would help.'],
      ['Case: the sold puts are mapped as an index position of:', ['+36 million', '−36 million', '+80 million', '−80 million'], 0, 'The holder has −0.45, the seller +0.45 · 80 million. The seller loses if the index falls, like a shareholder.'],
      ['Case: for the VaR over ten days in a crisis, delta mapping of the sold puts:', ['underestimates the loss', 'overestimates the loss', 'is exact', 'has no effect'], 0, 'The seller has negative gamma: with a falling index delta rises and losses accelerate.'],
      ['Which mapping of a bond portfolio usually leads to the highest VaR?', ['principal mapping', 'duration mapping', 'cash flow mapping with correlations', 'all are equal'], 0, 'It ignores coupons, so payments appear to be made later than they are.'],
      ['The undiversified VaR of cash flow mapping corresponds to:', ['perfect correlation between maturities', 'zero correlation', 'negative correlation', 'the specific risk'], 0, 'The individual VaRs are simply added. It is close to duration mapping.'],
      ['A long currency forward is mapped as:', ['long spot, long foreign bill, short domestic bill', 'long spot only', 'short spot, long domestic bill', 'two foreign bills'], 0, 'One will receive foreign currency and pay domestic currency.'],
      ['A receive-fixed swap corresponds to:', ['long a fixed-rate bond, short a floating rate note', 'short a fixed-rate bond', 'long two floating rate notes', 'a long call'], 0, 'If rates fall, it gains like a bond.'],
      ['Prices in Tokyo and New York recorded at closing time lead to:', ['underestimated correlations', 'overestimated correlations', 'overestimated volatility', 'no problem'], 0, 'News from New York reaches Tokyo only the next day. Weekly returns are a remedy.'],
      ['More risk factors in mapping mean:', ['less residual specific risk, but more effort', 'more specific risk', 'lower precision', 'no need for correlations'], 0, 'This is the basic compromise when choosing the factors.'],
      ['A portfolio has the same duration as its benchmark but consists of a barbell. Its tracking error VaR is:', ['positive', 'zero', 'negative', 'equal to absolute VaR'], 0, 'Changes in the shape of the yield curve affect both differently.'],
      ['Tracking error VaR is calculated from:', ['differences of positions and the covariance matrix', 'absolute positions of the portfolio', 'the benchmark return', 'the duration of the benchmark only'], 0, 'If portfolio and benchmark were the same, all differences would be zero.'],
    ],
    sum: {
      formulas: [['exposure', T`$x=\sum W_i\beta_i$`, 'per factor'], ['VaR', T`$\alpha\sqrt{x^{\top}\Sigma x}$`, ''], ['forward', T`$PV=\tfrac{N\,S}{1+r^*}$`, 'three positions'], ['tracking error', T`$\alpha\sqrt{(x-x_0)^{\top}\Sigma(x-x_0)}$`, '']],
      mistakes: [['Treating forwards as spot only.', 'Two bills as well.'], ['Delta for long horizons.', 'Gamma, vega, full revaluation.'], ['Few shares mapped on an index.', 'Specific risk is missing.'], ['Same duration = no relative risk.', 'Curve shape.']],
      terms: [['DVBP', 'dollar value of a basis point'], ['stale', 'outdated'], ['residual', 'part not explained by the factors'], ['Macaulay duration', 'weighted average time of payments'], ['full revaluation', 'pricing anew in each scenario']],
      goals: [['Principles, general and specific risk', '<a href="#mp-rf">Part 1</a>, T1, T2, P1'], ['Fixed income, stress test', '<a href="#mp-fi">Part 2</a>, T3, P2'], ['Forwards, FRAs, swaps, options', '<a href="#mp-der">Part 3</a>, T4, P3, P4'], ['Benchmark', '<a href="#mp-ben">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/backtesting">Backtesting VaR</a>. Next: <a href="#/frm2mr/messages">Messages From the Academic Literature</a>.',
    },
    defs: { b: ['Beta of the portfolio to the factor', ''], Rm: ['Return of the market factor', ''], w: ['Portfolio weight', ''], s: ['Specific volatility', 'Standard deviation of the residual.'], x: ['Vector of exposures', ''], x0: ['Exposures of the benchmark', ''], S: ['Covariance matrix of the factors', ''], a: ['Factor for the confidence level', '1.645 for 95%.'], Rp: ['Return of the portfolio', ''] },
    symbols: [[T`\beta_P`, 'b'], ['R_m', 'Rm'], ['R_P', 'Rp'], ['w_i', 'w'], ['x', 'x'], ['x_0', 'x0'], [T`\Sigma`, 'S']],
    terms: [['FRA', 'Forward rate agreement: interest rate fixed today for a future period.'], ['floating rate note', 'Bond with variable interest.'], ['barbell', 'Short and long maturities without the middle.']],
  });
})();
