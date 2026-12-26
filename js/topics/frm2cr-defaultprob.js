/* FRM Part II · Credit Risk · Estimating Default Probabilities
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf;
  function vizZ(root) {
    const f = frame(root, 'Altman’s Z-score', 'Listed manufacturing company, amounts in million.');
    const D = [['Total assets', 100, 3000, 10, 900], ['Working capital', -300, 1000, 10, 120], ['Retained earnings', -500, 1500, 10, 210], ['EBIT', -200, 500, 5, 95], ['Market value of equity', 10, 5000, 10, 600], ['Liabilities', 20, 2500, 10, 520], ['Sales', 50, 5000, 10, 1100]];
    const S = D.map(([l, a, b, s, v]) => slider(f.ctr, { label: l, min: a, max: b, step: s, value: v, format: n0 }, upd));
    function upd() {
      const [A, W, R, E, M, L, U] = S.map(s => s.value), x = [W / A, R / A, E / A, M / L, U / A], c = [1.2, 1.4, 3.3, 0.6, 0.999], q = x.map((v, i) => v * c[i]), Z = q.reduce((a, v) => a + v, 0), m = Math.max(...q.map(Math.abs), 0.1);
      f.plot.innerHTML = bars(['Liquidity', 'Accumulated profit', 'Earning power', 'Market cushion', 'Turnover'].map((l, i) => ({ label: l, off: q[i] < 0 ? 50 + 50 * q[i] / m : 50, w: 50 * Math.abs(q[i]) / m, color: q[i] < 0 ? C2 : C1, text: s2(q[i]) })));
      f.out.innerHTML = `<span>Z = <b>${s2(Z).replace('+', '')}</b></span><span>${Z > 3 ? 'Default unlikely' : Z > 2.7 ? 'Be on alert' : Z > 1.8 ? 'A good chance of default' : '<b>Default very likely</b>'}</span>`;
      explain(f.calc, [
        ['Weighted sum of five ratios:', T`Z = 1.2\cdot ${FP(x[0], 3)} + 1.4\cdot ${FP(x[1], 3)} + 3.3\cdot ${FP(x[2], 3)} + 0.6\cdot ${FP(x[3], 3)} + 0.999\cdot ${FP(x[4], 3)} = ${F(Z, 2)}`],
        ['For a lender it is more expensive to classify a future failure as good (type I error) than the reverse.', null],
      ]);
    }
    upd();
  }

  function vizHis(root) {
    const f = frame(root, 'Does the danger grow or fade?', 'Average hazard rate per section of life, from cumulative default rates (S&P, 1981 to 2020).');
    const D = { A: [0.05, 0.13, 0.22, 0.46, 1.2], BBB: [0.16, 0.43, 0.75, 1.54, 3.24], BB: [0.63, 1.93, 3.46, 6.43, 11.64], B: [3.34, 7.8, 11.75, 17.35, 24.62], 'CCC/C': [28.3, 38.33, 43.42, 48.58, 52.76] }, Y = [1, 2, 3, 5, 10]; let k = 'BBB'; Object.keys(D).forEach(n => button(f, n, () => { k = n; upd(); }));
    function upd() {
      let p = 0, t0 = 0; const R = D[k].map((c, i) => { const h = Math.log((100 - p) / (100 - c)) / (Y[i] - t0), r = [t0, Y[i], c, c - p, h]; p = c; t0 = Y[i]; return r; }), m = Math.max(...R.map(r => r[4]));
      f.plot.innerHTML = bars(R.map(r => ({ label: `Year ${r[0]} to ${r[1]}`, off: 0, w: 100 * r[4] / m, color: C1, text: p2(r[4]) })));
      f.out.innerHTML = `<span>Within ten years: <b>${n2(D[k][4])}%</b></span><span>Hazard rate ${R[4][4] > R[0][4] ? '<b>rises</b>: good companies need time to deteriorate' : '<b>falls</b>: those who survive have probably recovered'}</span>`;
      explain(f.calc, [
        ['Third year, seen from today (unconditional):', T`${F(D[k][2], 2)}\% - ${F(D[k][1], 2)}\% = ${F(D[k][2] - D[k][1], 2)}\%`],
        ['Third year, given survival until then (conditional):', T`\frac{${F(D[k][2] - D[k][1], 2)}}{100 - ${F(D[k][1], 2)}} = ${P((D[k][2] - D[k][1]) / (100 - D[k][1]), 3)}`],
        ['Average hazard rate over five years:', T`-\frac{\ln(1 - ${F(D[k][3] / 100, 4)})}{5} = ${P(-Math.log(1 - D[k][3] / 100) / 5, 3)}`],
      ]);
    }
    upd();
  }

  function vizCds(root) {
    const f = frame(root, 'Hazard rates from CDS spreads', 'Three maturities; between them the hazard rate is constant.');
    const S = [[3, 90], [5, 126], [10, 180]].map(([t, v]) => slider(f.ctr, { label: `${t}-year spread (bp)`, min: 5, max: 1000, step: 1, value: v, format: n0 }, upd));
    const R = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const T1 = [3, 5, 10], a = S.map(s => s.value / 1e4 / (1 - R.value)), h = [a[0], (5 * a[1] - 3 * a[0]) / 2, (10 * a[2] - 5 * a[1]) / 5], H = t => t <= 3 ? h[0] * t : t <= 5 ? h[0] * 3 + h[1] * (t - 3) : h[0] * 3 + h[1] * 2 + h[2] * (t - 5), X = linspace(0, 10, 50), mx = Math.max(...X.map(t => 1 - Math.exp(-H(t))), 0.02), bad = h.some(x => x < 0);
      draw(f.plot, { height: 190, x: { domain: [0, 10], label: 'Years', format: n0 }, y: { domain: [0, mx * 1.1], label: 'Cumulative default probability', format: p0 }, series: [{ type: 'line', data: X.map(t => [t, Math.max(0, 1 - Math.exp(-H(t)))]), color: C1, width: 3 }, { type: 'points', data: T1.map(t => [t, Math.max(0, 1 - Math.exp(-H(t)))]), color: C2, r: 5 }] });
      f.out.innerHTML = `<span>Hazard rates: <b>${p2(h[0])}</b> (0 to 3), <b>${p2(h[1])}</b> (3 to 5), <b>${p2(h[2])}</b> (5 to 10)</span>${bad ? '<span><b>Negative hazard rate: these spreads are not consistent</b></span>' : ''}`;
      explain(f.calc, [
        ['Average hazard rate up to maturity:', T`\bar\lambda = \frac{s}{1-R} = ${a.map(x => P(x, 2)).join(T`,\ `)}`],
        ['Between years 3 and 5:', T`\frac{5\cdot ${F(100 * a[1], 2)} - 3\cdot ${F(100 * a[0], 2)}}{2} = ${F(100 * h[1], 2)}\%`],
        ['Why s/(1−R)? In a year the seller of protection receives s and pays λ(1−R) on average. In the risk-neutral world both are equal.', null],
      ]);
    }
    upd();
  }

  function vizBon(root) {
    const f = frame(root, 'Default probability from two bond prices', 'Zero-coupon bonds of the state and of the company with the same maturity.');
    const n = slider(f.ctr, { label: 'Maturity (years)', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free yield (continuous)', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const y = slider(f.ctr, { label: 'Yield of the company (continuous)', min: 0, max: 0.2, step: 0.0025, value: 0.045, format: p2 }, upd);
    const R = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const a = Math.exp(-r.value * n.value), b = Math.exp(-y.value * n.value), d = Math.max(0, a - b), Q = d / a / (1 - R.value), q = 1 - Math.exp(-Math.max(0, y.value - r.value) / (1 - R.value) * n.value);
      f.plot.innerHTML = bars([{ label: 'Risk-free bond', off: 0, w: 100 * a, color: MUTED, text: n4(a) }, { label: 'Company bond', off: 0, w: 100 * b, color: C1, text: n4(b) }, { label: 'Expected loss today', off: 100 * b, w: 100 * d, color: C2, text: n4(d) }]);
      f.out.innerHTML = `<span>Default probability: <b>${Q > 1 ? 'over 100%: recovery too high for this price' : p2(Q)}</b></span><span>Quick formula: ${p2(q)}</span>`;
      explain(f.calc, [
        ['Price difference = present value of the expected loss:', T`Q\cdot ${F(1 - R.value, 2)}\cdot ${F(a, 4)} = ${F(d, 4)}`],
        ['Solved:', T`Q = ${P(Q, 2)}`],
        ['The quick formula assumes that loss occurs at the time of default. For bonds far from par one should compute with cash flows.', null],
      ]);
    }
    upd();
  }

  function vizRn(root) {
    const f = frame(root, 'History against market', 'Average hazard rate over seven years.');
    const h = slider(f.ctr, { label: 'Historical defaults within 7 years', min: 0.001, max: 0.4, step: 0.001, value: 0.023, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Spread of such bonds', min: 0.001, max: 0.15, step: 0.001, value: 0.013, format: p1 }, upd);
    const R = slider(f.ctr, { label: 'Recovery', min: 0, max: 0.8, step: 0.05, value: 0.4, format: p0 }, upd);
    function upd() {
      const a = -Math.log(1 - h.value) / 7, b = s.value / (1 - R.value), m = Math.max(a, b), ex = s.value - a * (1 - R.value);
      f.plot.innerHTML = bars([{ label: 'Historical', off: 0, w: 100 * a / m, color: C1, text: p2(a) }, { label: 'From the spread', off: 0, w: 100 * b / m, color: C2, text: p2(b) }]);
      f.out.innerHTML = `<span>Ratio: <b>${n1(b / a)} times</b></span><span>Difference: <b>${h2(b - a)}</b></span><span>Expected excess return of the bond: <b>${h2(ex)}</b></span>`;
      explain(f.calc, [
        ['Historical:', T`-\frac{\ln(1 - ${F(h.value, 3)})}{7} = ${P(a, 3)}`],
        ['Excess return: spread minus average loss:', T`${P(s.value, 1)} - ${P(a, 2)}\cdot ${F(1 - R.value, 2)} = ${P(ex, 2)}`],
        ['For good ratings the ratio is large and the difference small, for weak ones the reverse. The main reason is that defaults come together: this risk cannot be diversified away and has a price.', null],
      ]);
    }
    upd();
  }

  function vizMer(root) {
    const f = frame(root, 'Merton: from the share to the company', 'Only equity and its volatility are visible. Assets are inferred.');
    const E = slider(f.ctr, { label: 'Market value of equity', min: 1, max: 30, step: 0.5, value: 4, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of the share', min: 0.15, max: 1.2, step: 0.05, value: 0.6, format: p0 }, upd);
    const D = slider(f.ctr, { label: 'Debt due in one year', min: 1, max: 40, step: 0.5, value: 12, format: n1 }, upd);
    const r = slider(f.ctr, { label: 'Risk-free rate', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Expected return on assets', min: -0.05, max: 0.2, step: 0.01, value: 0.09, format: h0 }, upd);
    function upd() {
      const B = D.value * Math.exp(-r.value), call = (V, k) => { const d1 = (Math.log(V / D.value) + r.value + k * k / 2) / k; return [V * N(d1) - B * N(d1 - k), d1]; }, inv = k => { let a = E.value, b = E.value + B + 1e-6; for (let i = 0; i < 45; i++) { const c = (a + b) / 2; if (call(c, k)[0] < E.value) a = c; else b = c; } return (a + b) / 2; }; let a = 0.002, b = s.value; for (let i = 0; i < 40; i++) { const k = (a + b) / 2, V = inv(k); if (N(call(V, k)[1]) * k * V / E.value < s.value) a = k; else b = k; } const k = (a + b) / 2, V = inv(k), d2 = call(V, k)[1] - k, dd = d2 + (m.value - r.value) / k, W = V - E.value, sp = -Math.log(W / D.value) - r.value, w = Math.max(V, D.value);
      f.plot.innerHTML = bars([{ label: 'Assets', off: 0, w: 100 * V / w, color: C1, text: n2(V) }, { label: 'Debt, value today', off: 0, w: 100 * W / w, color: C2, text: n2(W) }, { label: 'Equity', off: 100 * W / w, w: 100 * E.value / w, color: C4, text: n1(E.value) }]);
      f.out.innerHTML = `<span>Asset volatility: <b>${p1(k)}</b></span><span>Default: risk-neutral <b>${p2(N(-d2))}</b>, actual <b>${p2(N(-dd))}</b></span><span>Spread: <b>${n0(sp * 1e4)} bp</b></span>`;
      explain(f.calc, [
        ['Two equations, two unknowns (solved numerically):', T`E = V N(d_1) - De^{-r}N(d_2),\quad \sigma_E E = N(d_1)\,\sigma_V V`],
        ['Solution:', T`V = ${F(V, 3)},\quad \sigma_V = ${P(k, 2)},\quad d_2 = ${F(d2, 3)}`],
        ['The ranking of companies is good, the level often is not: KMV and others therefore translate the distance into probabilities using experience.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2cr/defaultprob', level: 'F2',
    kicker: 'FRM Part II · Credit Risk · New reading',
    title: 'Estimating Default Probabilities',
    lead: 'There are four witnesses to the question of how likely a company is to fail: its accounts, the history of similar companies, the price of its bonds and CDS, and its share price. They give different answers, and one of the differences is no error at all, but a price. Whoever mixes up the witnesses gets every calculation wrong.',
    tex: T`Q(t) = 1 - e^{-\htmlClass{c-beta}{\bar\lambda}\,t},\qquad \htmlClass{c-beta}{\bar\lambda}\approx\frac{\htmlClass{c-prem}{s(t)}}{1-R}`,
    legend: [['c-beta', 'average hazard rate'], ['c-prem', 'spread of bond or CDS']],
    story: [
      ['dp-his', '<path d="M14 54 V46 M34 54 V38 M54 54 V28 M74 54 V20 M94 54 V10" stroke="currentColor" stroke-width="11"/><path d="M8 56 H108" stroke="var(--hero-accent)" stroke-width="4"/>', 'Historical data', 'What happened to others?'],
      ['dp-haz', '<path d="M12 10 C40 14 60 40 108 50" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 6 V56 H110" stroke="currentColor" stroke-width="4" fill="none"/>', 'Hazard rates', 'Danger per instant'],
      ['dp-cds', '<rect x="10" y="20" width="32" height="24" fill="currentColor"/><rect x="78" y="20" width="32" height="24" fill="currentColor"/><path d="M42 27 H76 M78 38 H44" stroke="var(--hero-accent)" stroke-width="5"/>', 'CDS and bond spreads', 'What the market believes'],
      ['dp-mer', '<path d="M10 44 L56 44 L106 10" fill="none" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 54 H108 M56 8 V54" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/>', 'Merton', 'What the share says'],
    ],
    secs: [
      ['dp-theory', '0. Theory', 'Four witnesses', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Unconditional default probability</b><p>For a certain year, seen from today.</p></div>
<div><b>Conditional</b><p>For a certain year, given survival until its beginning.</p></div>
<div><b>Hazard rate λ</b><p>Conditional default probability per unit of time.</p></div>
<div><b>Recovery R</b><p>Price of the bond about one month after default, in percent of face value.</p></div>
<div><b>CDS</b><p>Insurance against default of a reference company.</p></div>
<div><b>CDS-bond basis</b><p>CDS spread minus bond spread.</p></div>
<div><b>Risk-neutral probability</b><p>Derived from prices.</p></div>
<div><b>Actual (physical) probability</b><p>Estimated from history.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Edward Altman was 26 when he published his Z-score in 1968, based on 66 companies and computed on one of the first university computers. The word “hazard” comes from an old dice game; actuaries used it for mortality long before credit risk existed. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: default is like discounting</h3>
<p>Survival follows <em>V(t + Δt) = V(t)(1 − λΔt)</em>, just like the value of money with an interest rate λ. With zero recovery a risky bond is therefore worth <em>e<sup>−(r+λ)T</sup></em>: the hazard rate behaves like an additional interest rate.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Recovery is known and constant.</b> In bad years there are more defaults and lower recoveries: it hits twice.</p>
<p><b>2. The spread reflects only default.</b> It also contains liquidity and a premium for common risk.</p>
<p><b>3. The past applies.</b> Average default rates conceal the difference between 2006 and 2009.</p>
</div>`],
      ['dp-his', '1. Historical data', 'What happened to others?', T`
<viz vizZ>
<table class="t"><thead><tr><th>Cumulative defaults, %</th><th>1 year</th><th>2</th><th>3</th><th>5</th><th>10</th></tr></thead><tbody>
<tr><td>A</td><td>0.05</td><td>0.13</td><td>0.22</td><td>0.46</td><td>1.20</td></tr>
<tr><td>BBB</td><td>0.16</td><td>0.43</td><td>0.75</td><td>1.54</td><td>3.24</td></tr>
<tr><td>BB</td><td>0.63</td><td>1.93</td><td>3.46</td><td>6.43</td><td>11.64</td></tr>
<tr><td>B</td><td>3.34</td><td>7.80</td><td>11.75</td><td>17.35</td><td>24.62</td></tr>
<tr><td>CCC/C</td><td>28.30</td><td>38.33</td><td>43.42</td><td>48.58</td><td>52.76</td></tr>
</tbody></table>
<p class="small">Source of the figures: S&amp;P, 1981 to 2020.</p>
<viz vizHis>
<p>Average recovery (Moody’s, 1983 to 2021): first lien bonds about 55%, senior unsecured 38%, subordinated 32%.</p>`],
      ['dp-haz', '2. Hazard rates', 'Danger per instant', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Survival</span>$$V(t) = e^{-\bar\lambda t}$$</div><div class="fcard"><span class="flabel">Unconditional, year t</span>$$V(t-1) - V(t)$$</div><div class="fcard"><span class="flabel">From cumulative PD</span>$$\bar\lambda = -\frac{\ln(1 - Q(t))}{t}$$</div></div>
<viz vizCds>`],
      ['dp-cds', '3. CDS and bond spreads', 'What the market believes', T`
<deal dealCds>
<p>The buyer of protection pays the spread and receives, in the event of default, face value minus the price of the cheapest deliverable bond. Bond plus CDS is nearly risk-free, so the CDS spread should be close to the bond spread.</p>
<table class="t"><thead><tr><th>Basis falls because of</th><th>Basis rises because of</th></tr></thead><tbody>
<tr><td>bond price above par</td><td>bond price below par</td></tr>
<tr><td>counterparty risk of the CDS</td><td>option to deliver the cheapest bond</td></tr>
<tr><td>accrued interest not paid by the CDS</td><td>restructuring clause</td></tr>
</tbody></table>
<p>Before 2007 it was mostly positive, in the crisis strongly negative (nobody had money to buy bonds), since then small and mostly negative.</p>
<viz vizBon>
<viz vizRn>
<table class="t"><thead><tr><th>Purpose</th><th>Which probability?</th></tr></thead><tbody>
<tr><td>Valuing derivatives, CVA</td><td>risk-neutral</td></tr>
<tr><td>Scenarios, credit VaR, capital</td><td>actual</td></tr>
</tbody></table>`],
      ['dp-mer', '4. Merton', 'What the share says', T`
<viz vizMer>
<p>Equity is a call option on assets; its holders may walk away. Foundations: <a href="#/frm2cr/spread">Spread risk and intensity models</a>, <a href="#/frm2cr/modelling">Credit risk modelling</a>.</p>`],
      ['dp-prac', 'In practice', 'Estimating the default probability of a customer', T`
<ol class="steps">
<li><b>Clarify the purpose</b><span class="who">risk analyst</span><p>CVA or credit limit? CVA: risk-neutral.</p></li>
<li><b>Look for a CDS</b><span class="who">risk analyst</span><p>None: only 600 or so names are liquid.</p></li>
<li><b>Compare bonds</b><span class="who">risk analyst</span><p>Five-year bond, spread 165 bp.</p></li>
<li><b>Choose recovery</b><span class="who">risk analyst</span><p>40%, market convention.</p></li>
<li><b>Calculate</b><span class="who">system</span><p>λ = 2.75%; five years 12.8%.</p></li>
<li><b>Cross-check with history</b><span class="who">risk analyst</span><p>BBB: 1.5%. Ratio 8: plausible for this grade.</p></li>
<li><b>Look at the share</b><span class="who">risk analyst</span><p>Distance to default 3.1, falling.</p></li>
<li><b>Document</b><span class="who">risk analyst</span><p>Source, date, recovery, type of probability.</p></li>
</ol>`],
    ],
    deals: { dealCds: { w: 740, h: 270, aria: 'Bond hedged with a CDS', nodes: { I: { x: 370, y: 70, label: 'Investor', sub: 'bond plus CDS', kind: 'me', w: 160 }, C: { x: 95, y: 70, label: 'Company', sub: 'reference', kind: 'mkt', w: 140 }, S: { x: 645, y: 70, label: 'Seller of protection', sub: '', kind: 'bank', w: 160 } , R: { x: 370, y: 215, label: 'Result', sub: 'close to risk-free', kind: 'mkt', w: 160 } }, edges: [{ from: 'C', to: 'I', label: 'coupon', color: 'c1' }, { from: 'I', to: 'S', label: 'spread', color: 'c4', lane: 1 }, { from: 'S', to: 'I', label: 'loss', color: 'c2', dash: true, lane: 1 }, { from: 'I', to: 'R', label: '', color: 'muted' }], caption: 'Company yield minus CDS spread should equal the risk-free rate. If not, there is a basis.' } },
    viz: { vizZ, vizHis, vizCds, vizBon, vizRn, vizMer },
    qa: [
      ['Explain why the annual default probability of A-rated companies rises with time while that of CCC-rated ones falls.', 'An A-rated company is healthy today; it takes years until it can deteriorate so far that it fails, so the risk grows with time. A CCC company is in acute danger; if it survives the first two years, it has probably recovered, and its conditional default probability falls.', ['time to deteriorate', 'survivors have recovered']],
      ['What is a hazard rate and how does it relate to survival?', 'The hazard rate λ(t) is the default probability per unit of time given that no default has happened before. Survival satisfies dV/dt = −λV, so V(t) = exp(−average λ · t) and the cumulative default probability is 1 − V(t). Mathematically it acts like an interest rate, which is why it can be added to the risk-free rate with zero recovery.', ['conditional', 'exponential', 'like an interest rate']],
      ['Why are default probabilities from spreads higher than historical ones?', 'Spreads contain a premium: defaults do not occur independently but come together in recessions, and this systematic risk cannot be diversified away. There are also compensation for low liquidity of corporate bonds and for the negatively skewed payoff that is hard to diversify. The result is a risk-neutral probability; the difference is not an error.', ['systematic risk', 'liquidity', 'skewness']],
      ['When does one use risk-neutral and when actual default probabilities?', 'Risk-neutral ones for valuation, for example of credit derivatives or CVA, because they are consistent with market prices and discounting at the risk-free rate. Actual ones for scenario analysis, credit VaR, capital and provisions, because these are about real events. Mixing the two is a typical mistake.', ['price: risk-neutral', 'risk: actual']],
      ['What is the CDS-bond basis and what influences it?', 'It is the CDS spread minus the bond spread. It would be zero if the hedged bond were exactly risk-free. The bond trading above or below par, counterparty risk, the cheapest-to-deliver option, accrued interest and definitions of restructuring, and differences in funding cause deviations. In 2008 it became strongly negative since investors lacked funding for bonds.', ['CDS − bond', 'par', 'funding']],
    ],
    probs: [
      ['Table (3 points)', 'BBB cumulative: 2 years 0.43%, 3 years 0.75%, 5 years 1.54%. Third year unconditional and conditional? Average hazard rate over five years?', [
        ['Unconditional', T`$$0.32\%$$`],
        ['Conditional', T`$$\frac{0.32}{99.57} = 0.321\%$$`],
        ['Hazard rate', T`$$-\frac{\ln 0.9846}{5} = 0.310\%$$`]]],
      ['Hazard rates from CDS (3 points)', 'Spreads 90, 126, 180 bp for 3, 5, 10 years, R = 40%. Hazard rates between the maturities?', [
        ['Averages', T`$$1.5\%,\ 2.1\%,\ 3.0\%$$`],
        ['3 to 5', T`$$\frac{10.5 - 4.5}{2} = 3.0\%$$`],
        ['5 to 10', T`$$\frac{30 - 10.5}{5} = 3.9\%$$`]]],
      ['Bond (4 points)', 'Four years, 5% coupon semi-annual, yield 6%, risk-free 4% (continuous), R = 40%. Prices 96.18 and 103.51; present value of losses with a default probability of Q each year: 237.84 · Q. Q?', [
        ['Expected loss', T`$$103.51 - 96.18 = 7.33$$`],
        ['Q', T`$$7.33/237.84 = 3.08\%\ \text{per year}$$`]]],
      ['Zero-coupon bonds (2 points)', 'Three years, risk-free 3%, company 4.5% (continuous), R = 40%. Q over three years?', [
        ['Prices', T`$$0.9139;\ 0.8737$$`],
        ['Q', T`$$\frac{0.0402}{0.6\cdot 0.9139} = 7.33\%$$`]]],
      ['Merton (3 points)', 'E = 4, σE = 60%, D = 12, r = 4%, one year. Solution V = 15.504, σV = 15.89%, d2 = 1.784. Default probability, value of debt, spread?', [
        ['PD', T`$$N(-1.784) = 3.72\%$$`],
        ['Debt', T`$$15.504 - 4 = 11.504$$`],
        ['Spread', T`$$\ln(12/11.504) - 0.04 = 0.22\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Analyst Weber examines company Halden (BB). S&amp;P’s cumulative default rates: 3.46% for three years, 6.43% for five years. The five-year CDS is at 240 bp, the bond spread of the same maturity 275 bp; recovery 40%. The company’s Z-score is 2.2. Weber wants a default probability for the CVA of a swap and one for the credit VaR.</p>',
    mcq: [
      ['Case: the risk-neutral five-year default probability from the CDS is about:', ['18.1%', '6.4%', '12.0%', '11.3%'], 0, 'λ = 2.4%/0.6 = 4%; 1 − e^−0.2.'],
      ['Case: for credit VaR he should use:', ['a probability based on historical default rates', 'the CDS spread', 'the bond spread', 'the Z-score directly'], 0, 'Risk measurement concerns real events, not prices.'],
      ['Case: the CDS-bond basis is:', ['−35 bp', '+35 bp', '−515 bp', '0'], 0, '240 − 275: negative, for example owing to counterparty risk or scarce funding.'],
      ['Case: conditional default probability for years 4 and 5 together (historical):', ['3.08%', '2.97%', '6.43%', '3.46%'], 0, '(6.43 − 3.46)/(100 − 3.46).'],
      ['A hazard rate of 2% constant gives survival over ten years of:', ['81.9%', '80.0%', '98.0%', '20.0%'], 0, 'e^−0.2.'],
      ['With the same spread, a higher assumed recovery leads to:', ['a higher implied default probability', 'a lower one', 'an unchanged one', 'zero'], 0, 'A smaller loss per default must occur more often to explain the spread.'],
      ['In the Z-score the largest coefficient is assigned to:', ['EBIT / assets', 'sales / assets', 'working capital / assets', 'market value / liabilities'], 0, 'Earning power has a weight of 3.3.'],
      ['Which observation supports the existence of a risk premium in spreads?', ['Spread minus average default loss is positive in the long run', 'CDS and bond spreads are similar', 'CCC companies fail more often', 'Recovery is 40% on average'], 0, 'Holders of corporate bonds earn more on average than they lose through defaults.'],
      ['The cheapest-to-deliver option in a CDS belongs to:', ['the buyer of protection, and raises the spread', 'the seller, and lowers it', 'the reference company', 'nobody'], 0, 'The buyer will choose the cheapest deliverable bond.'],
      ['In years with many defaults recovery is:', ['lower on average', 'higher', 'unchanged', 'always 40%'], 0, 'Many forced sellers and few buyers. Assuming independence underestimates the tail.'],
      ['Merton’s model is considered good at:', ['ranking companies by default risk', 'the exact level of probabilities', 'short-term spreads', 'recovery rates'], 0, 'KMV and Kamakura thus map its result to observed default frequencies.'],
      ['Unconditional probability of default in the second year with λ = 5% constant:', ['4.64%', '5.00%', '4.88%', '9.52%'], 0, 'e^−0.05 − e^−0.10.'],
    ],
    sum: {
      formulas: [['survival', T`$e^{-\bar\lambda t}$`, ''], ['from spread', T`$\bar\lambda = s/(1-R)$`, 'approximation'], ['forward hazard', T`$\tfrac{t_2\bar\lambda_2 - t_1\bar\lambda_1}{t_2-t_1}$`, ''], ['basis', 'CDS spread − bond spread', '']],
      mistakes: [['Historical PD in CVA.', 'Risk-neutral.'], ['Spread = default probability.', 'Divide by 1 − R.'], ['Unconditional = conditional.', 'Divide by survival.'], ['Hazard rate always rises.', 'Falls for weak ratings.']],
      terms: [['type I error', 'a failing company classified as good'], ['first lien', 'claim with first rank on collateral'], ['cheapest to deliver', 'cheapest bond allowed for settlement'], ['restructuring', 'change in conditions to the creditors’ disadvantage'], ['EDF', 'expected default frequency']],
      goals: [['Z-score, historical rates', '<a href="#dp-his">Part 1</a>, T1, P1'], ['Hazard rates', '<a href="#dp-haz">Part 2</a>, T2, P2'], ['Spreads, basis, two probabilities', '<a href="#dp-cds">Part 3</a>, T3, T4, T5, P3, P4'], ['Merton', '<a href="#dp-mer">Part 4</a>, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2cr/countryrisk">Country Risk</a>. Next: <a href="#/frm2cr/creditvar">Credit Value at Risk</a>.',
    },
    defs: { Q: ['Cumulative default probability', ''], lam: ['Average hazard rate', ''], s: ['Spread', ''], R: ['Recovery rate', ''], V: ['Survival probability; in Merton: value of assets', ''], E: ['Value of equity', ''], D: ['Debt', ''], N: ['Standard normal distribution function', ''], sv: ['Volatility of assets', ''], se: ['Volatility of the share', ''] },
    symbols: [['Q(t)', 'Q'], ['Q', 'Q'], [T`\bar\lambda`, 'lam'], ['s(t)', 's'], ['R', 'R'], ['V(t)', 'V'], [T`\sigma_V`, 'sv'], [T`\sigma_E`, 'se']],
    terms: [['working capital', 'Current assets minus current liabilities.'], ['par', 'Face value.'], ['EBIT', 'Earnings before interest and taxes.']],
  });
})();
