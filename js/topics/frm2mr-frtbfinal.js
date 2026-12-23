/* FRM Part II · Market Risk · FRTB: The Final Rules
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizSa(root) {
    const f = frame(root, 'Three correlation scenarios', 'Two weighted sensitivities in one bucket; prescribed correlation ρ.');
    const a = slider(f.ctr, { label: 'Weighted sensitivity 1', min: -50, max: 50, step: 1, value: 30, format: s0 }, upd);
    const b = slider(f.ctr, { label: 'Weighted sensitivity 2', min: -50, max: 50, step: 1, value: -20, format: s0 }, upd);
    const r = slider(f.ctr, { label: 'Prescribed correlation', min: 0, max: 0.99, step: 0.01, value: 0.6, format: n2 }, upd);
    function upd() {
      const R = [Math.max(2 * r.value - 1, 0.75 * r.value), r.value, Math.min(1, 1.25 * r.value)], K = R.map(x => Math.sqrt(Math.max(0, a.value ** 2 + b.value ** 2 + 2 * x * a.value * b.value))), m = K.indexOf(Math.max(...K));
      f.plot.innerHTML = table(['Scenario', 'Correlation', 'Capital'], [['Low', n3(R[0]), n1(K[0])], ['Medium', n3(R[1]), n1(K[1])], ['High', n3(R[2]), n1(K[2])]], [m]);
      f.out.innerHTML = `<span>Charge: <b>${n1(K[m])}</b> (${['low', 'medium', 'high'][m]} correlation)</span>`;
      explain(f.calc, [
        ['Decisive scenario:', T`K = \sqrt{${FP(a.value, 0)}^2 + ${FP(b.value, 0)}^2 + 2\cdot ${F(R[m], 3)}\cdot ${FP(a.value, 0)}\cdot ${FP(b.value, 0)}} = ${F(K[m], 1)}`],
        [a.value * b.value < 0 ? 'Hedged position: with low correlation the hedge works worse. That is the bad case.' : 'Positions in the same direction: with high correlation they fall together. That is the bad case.', null],
        ['Low scenario in the final version:', T`\max(2\rho - 1;\ 0.75\rho) = ${F(R[0], 3)}`],
      ]);
    }
    upd();
  }

  function vizSes(root) {
    const f = frame(root, 'Capital for non-modellable factors', 'Each factor that fails the eligibility test receives its own stress scenario.');
    const c = slider(f.ctr, { label: 'Issuer-specific credit spreads: two scenarios of', min: 0, max: 20, step: 0.5, value: 3.5, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Issuer-specific equity: two scenarios of', min: 0, max: 20, step: 0.5, value: 7, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'Other factors: scenario of each', min: 0, max: 30, step: 1, value: 17, format: n0 }, upd);
    const n = slider(f.ctr, { label: 'Number of other factors', min: 1, max: 30, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const A = Math.sqrt(2) * c.value, B = Math.sqrt(2) * e.value, S = n.value * k.value, C = Math.sqrt((0.6 * S) ** 2 + 0.64 * n.value * k.value ** 2), tot = 2 * c.value + 2 * e.value + S;
      f.plot.innerHTML = bars([['Added without diversification', tot, MUTED], ['Issuer-specific credit', A, C4], ['Issuer-specific equity', B, C4], ['Other', C, C1], ['Total SES', A + B + C, C2]].map(([l, x, col]) => ({ label: l, off: 0, w: tot ? 100 * x / tot : 0, color: col, text: n1(x) })));
      f.out.innerHTML = `<span>SES: <b>${n1(A + B + C)}</b> instead of ${n1(tot)}</span>`;
      explain(f.calc, [
        ['Other factors with ρ = 0.6:', T`\sqrt{(0.6\cdot ${F(S, 0)})^2 + (1 - 0.36)\cdot ${F(n.value * k.value ** 2, 0)}} = ${F(C, 1)}`],
        ['The same as if all pairs had a correlation of 0.36. Issuer-specific risks are treated as independent.', null],
      ]);
    }
    upd();
  }

  function vizRfet(root) {
    const f = frame(root, 'Is the risk factor modellable?', 'Observed real prices over a year (365 days).');
    const n = slider(f.ctr, { label: 'Observations a year', min: 4, max: 120, step: 1, value: 28, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Longest gap (days, summer break)', min: 5, max: 200, step: 5, value: 40, format: n0 }, upd);
    function upd() {
      const gap = Math.min(g.value, 330), rest = 365 - gap, X = []; const m = n.value; for (let i = 0; i < m; i++) X.push(rest * (i + 0.5) / m); const D = X.map(x => x < rest / 2 ? x : x + gap); let mn = 99; for (let s = 0; s <= 275; s++) mn = Math.min(mn, D.filter(d => d >= s && d < s + 90).length); const mg = Math.max(...D.slice(1).map((d, i) => d - D[i])), o = m >= 24 && mg <= 31, w = (m >= 24 && mn >= 4) || m >= 100;
      draw(f.plot, { height: 150, x: { domain: [0, 365], label: 'Day of the year', format: n0 }, y: { domain: [0, m * 1.05], label: 'Prices so far', format: n0 }, series: [{ type: 'line', data: D.map((d, i) => [d, i + 1]), color: MUTED, width: 1.5 }, { type: 'points', data: D.map((d, i) => [d, i + 1]), color: C1, r: 4 }] });
      f.out.innerHTML = `<span>Fewest prices in any 90 days: <b>${n0(mn)}</b></span><span>2016 rule (24 a year, gap at most a month): <b>${o ? 'modellable' : 'not modellable'}</b></span><span>Final rule: <b>${w ? 'modellable' : 'not modellable'}</b></span>`;
      explain(f.calc, [
        ['Final rule: either 24 real prices a year and at least 4 in every period of 90 days, or 100 real prices a year.', null],
        ['Real price: own transaction, verifiable transaction of third parties, or a binding quotation. Mere valuation does not count.', null],
      ]);
    }
    upd();
  }

  const rk = a => { const o = a.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = Array(a.length); o.forEach((p, i) => { r[p[1]] = i + 1; }); return r; }, cor = (a, b) => { const m = mean(a), n = mean(b); let x = 0, y = 0, z = 0; a.forEach((v, i) => { x += (v - m) * (b[i] - n); y += (v - m) ** 2; z += (b[i] - n) ** 2; }); return x / Math.sqrt(y * z); }, ksd = (a, b) => { const A = [...a].sort((p, q) => p - q), B = [...b].sort((p, q) => p - q); let i = 0, j = 0, d = 0; while (i < A.length && j < B.length) { if (A[i] <= B[j]) i++; else j++; d = Math.max(d, Math.abs(i / A.length - j / B.length)); } return d; };
  function vizPla(root) {
    const f = frame(root, 'P&L attribution: old and new test', '250 days. HPL: revaluation by the front office. RTPL: the same day in the risk model.');
    let sd = 4; button(f, 'New year', () => { sd++; upd(); });
    [['Directional desk', 9, 1, 1], ['Well-hedged desk', 1.4, 1, 1], ['Model exaggerates', 5, 0.3, 0.6]].forEach(([n, a, b, c]) => button(f, n, () => { v.value = a; e.value = b; k.value = c; upd(); }));
    const v = slider(f.ctr, { label: 'Fluctuation of the desk (million)', min: 0.5, max: 12, step: 0.1, value: 1.4, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Error of the risk model (million)', min: 0, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    const k = slider(f.ctr, { label: 'HPL as a multiple of the risk model result', min: 0.4, max: 1.6, step: 0.05, value: 1, format: n2 }, upd);
    function upd() {
      const R = rng(sd * 3), T0 = Array.from({ length: 250 }, () => v.value * normal(R)), H = T0.map(x => k.value * x + e.value * normal(R)), U = H.map((h, i) => h - T0[i]), vr = sdev(U) ** 2 / sdev(H) ** 2, mr = mean(U) / sdev(H), sp = cor(rk(H), rk(T0)), K = ksd(H, T0), z = sp < 0.7 || K > 0.12 ? 'red' : sp > 0.8 && K < 0.09 ? 'green' : 'amber', m = Math.max(...T0.concat(H).map(Math.abs)) * 1.05;
      draw(f.plot, { height: 220, x: { domain: [-m, m], label: 'RTPL (risk model)', format: n0 }, y: { domain: [-m, m], label: 'HPL (front office)', format: n0 }, series: [{ type: 'line', data: [[-m, -m], [m, m]], color: MUTED, width: 2 }, { type: 'points', data: T0.map((x, i) => [x, H[i]]), color: C1, r: 2.6 }] });
      f.out.innerHTML = `<span>2016: variance ratio <b>${p0(vr)}</b> (limit 20%), mean ratio ${h1(mr)}: <b>${vr <= 0.2 && Math.abs(mr) <= 0.1 ? 'passed' : 'failed'}</b></span><span>2019: Spearman <b>${n3(sp)}</b>, KS <b>${n3(K)}</b>: <b>${z} zone</b></span>`;
      explain(f.calc, [
        ['Green: Spearman above 0.80 and KS below 0.09. Red: Spearman below 0.70 or KS above 0.12. Otherwise amber: the model stays, with a surcharge.', null],
        ['The old ratio divided by the desk’s own variance: good hedging makes it small, and even a small model error led to failure. The rank correlation does not notice wrong scaling, therefore the KS distance is necessary too.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'The total charge', 'Internal model for green and amber desks, standardised approach for the rest (million).');
    const im = slider(f.ctr, { label: 'IMCC, 60-day average', min: 50, max: 600, step: 10, value: 260, format: n0 }, upd);
    const se = slider(f.ctr, { label: 'SES, 60-day average', min: 0, max: 200, step: 1, value: 38, format: n0 }, upd);
    const ex = slider(f.ctr, { label: 'Exceptions in 250 days', min: 0, max: 12, step: 1, value: 4, format: n0 }, upd);
    const dr = slider(f.ctr, { label: 'Default risk charge', min: 0, max: 300, step: 5, value: 90, format: n0 }, upd);
    const sg = slider(f.ctr, { label: 'Standardised capital: green desks', min: 0, max: 1500, step: 10, value: 500, format: n0 }, upd);
    const sa = slider(f.ctr, { label: 'amber desks', min: 0, max: 1500, step: 10, value: 300, format: n0 }, upd);
    const cu = slider(f.ctr, { label: 'red and excluded desks', min: 0, max: 1000, step: 10, value: 200, format: n0 }, upd);
    function upd() {
      const mc = [1.5, 1.5, 1.5, 1.5, 1.5, 1.7, 1.76, 1.83, 1.88, 1.92][ex.value] || 2, CA = mc * im.value + se.value, I = CA + dr.value, S = sg.value + sa.value, k = S ? 0.5 * sa.value / S : 0, sur = k * Math.max(0, S - I), all = 0.95 * (S + cu.value), A = Math.min(I + sur + cu.value, all) + Math.max(0, I - S);
      f.plot.innerHTML = bars([['Modellable factors × multiplier', 0, mc * im.value, C1], ['Non-modellable factors', mc * im.value, se.value, C4], ['Default risk', CA, dr.value, C2], ['Surcharge amber', I, sur, C5()], ['Red desks', I + sur, cu.value, MUTED]].map(([l, o, w, c]) => { const M = I + sur + cu.value || 1; return { label: l, off: 100 * o / M, w: 100 * w / M, color: c, text: n1(w) }; }));
      f.out.innerHTML = `<span>Multiplier <b>${n2(mc)}</b></span><span>Total: <b>${n1(A)} million</b></span><span>Risk-weighted assets: <b>${n0(12.5 * A)} million</b></span>`;
      explain(f.calc, [
        ['Models:', T`C_A = ${F(mc, 2)}\cdot ${F(im.value, 0)} + ${F(se.value, 0)} = ${F(CA, 1)},\quad IMA = ${F(CA, 1)} + ${F(dr.value, 0)} = ${F(I, 1)}`],
        ['Surcharge:', T`k = 0.5\cdot\frac{${F(sa.value, 0)}}{${F(S, 0)}} = ${F(k, 4)},\quad ${F(k, 4)}\cdot ${F(Math.max(0, S - I), 1)} = ${F(sur, 1)}`],
        ['The total is limited by the standardised capital of the entire bank, here assumed to be 95% of the sum of the parts. The one-day values are assumed to be below the averages.', null],
      ]);
    }
    const C5 = () => MUTED;
    upd();
  }

  function vizDrc(root) {
    const f = frame(root, 'Default risk in the standardised approach', 'Gross jump-to-default × risk weight.');
    const RW = [['AAA', 0.005], ['AA', 0.02], ['A', 0.03], ['BBB', 0.06], ['BB', 0.15], ['B', 0.3], ['CCC', 0.5], ['unrated', 0.15], ['defaulted', 1]];
    const n = slider(f.ctr, { label: 'Position (million)', min: 1, max: 200, step: 1, value: 50, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Rating', min: 0, max: 8, step: 1, value: 4, format: x => RW[x][0] }, upd);
    let L = 0.75; [['Senior debt', 0.75], ['Subordinated or equity', 1], ['Covered bond', 0.25]].forEach(([t, v]) => button(f, t, () => { L = v; upd(); }));
    function upd() {
      f.plot.innerHTML = table(['Rating', 'Risk weight', 'Charge for this position'], RW.map(([a, w]) => [a, p1(w), n3(n.value * L * w)]), [r.value]);
      f.out.innerHTML = `<span>Charge: <b>${n3(n.value * L * RW[r.value][1])} million</b></span>`;
      explain(f.calc, [
        ['Loss given default times risk weight:', T`${F(n.value, 0)}\cdot ${F(L, 2)}\cdot ${F(RW[r.value][1], 3)} = ${F(n.value * L * RW[r.value][1], 3)}`],
        ['In the internal model: VaR 99.9% over one year with at least two types of systematic factors and a default probability of at least 0.03%.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/frtbfinal', level: 'F2',
    kicker: 'FRM Part II · Market Risk · New reading',
    title: 'FRTB: The Final Rules',
    lead: 'The textbook chapter describes the standard of January 2016. Three years later it was revised, because it punished precisely those desks that hedge well, and made seasonally traded risk factors impossible to model. This chapter shows what applies in the final version of January 2019, and where the numbers to know for the exam differ from it.',
    tex: T`ACR = \min\left(\htmlClass{c-beta}{IMA + \text{surcharge}} + C_U;\ \htmlClass{c-prem}{SA_{all}}\right) + \max\left(IMA - SA_{G,A};\ 0\right)`,
    legend: [['c-beta', 'desks with approved models'], ['c-prem', 'standardised approach for the whole bank']],
    story: [
      ['ff-sa', '<rect x="12" y="34" width="26" height="20" fill="var(--hero-accent)"/><rect x="47" y="22" width="26" height="32" fill="currentColor"/><rect x="82" y="10" width="26" height="44" fill="currentColor"/>', 'Standardised approach', 'Sensitivities, three scenarios'],
      ['ff-ima', '<circle cx="34" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M34 32 L34 16 M34 32 L46 38" stroke="currentColor" stroke-width="4"/><circle cx="86" cy="24" r="6" fill="var(--hero-accent)"/><circle cx="100" cy="40" r="6" fill="var(--hero-accent)"/><circle cx="76" cy="46" r="6" fill="var(--hero-accent)"/>', 'Internal models', 'What can be modelled?'],
      ['ff-pla', '<path d="M14 54 L106 10" stroke="currentColor" stroke-width="4"/><circle cx="32" cy="42" r="4" fill="var(--hero-accent)"/><circle cx="48" cy="42" r="4" fill="var(--hero-accent)"/><circle cx="60" cy="28" r="4" fill="var(--hero-accent)"/><circle cx="78" cy="28" r="4" fill="var(--hero-accent)"/><circle cx="88" cy="14" r="4" fill="var(--hero-accent)"/>', 'P&L attribution', 'Green, amber, red'],
      ['ff-drc', '<path d="M10 14 H54 V50 H110" fill="none" stroke="currentColor" stroke-width="5"/><path d="M54 14 V50" stroke="var(--hero-accent)" stroke-width="6"/>', 'Default risk', 'The sudden jump'],
    ],
    secs: [
      ['ff-theory', '0. Theory', '2016 against 2019', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>MAR</b><p>Chapters of the Basel framework on market risk.</p></div>
<div><b>SA, IMA</b><p>Standardised approach, internal models approach.</p></div>
<div><b>IMCC</b><p>Capital for modellable factors.</p></div>
<div><b>NMRF, SES</b><p>Non-modellable risk factors and their stressed expected shortfall.</p></div>
<div><b>RFET</b><p>Risk factor eligibility test: enough real prices?</p></div>
<div><b>HPL, RTPL</b><p>Hypothetical result of the front office, theoretical result of the risk model.</p></div>
<div><b>DRC</b><p>Default risk charge.</p></div>
<div><b>Output floor</b><p>Models may lower total capital requirements at most to 72.5% of the standardised approach.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Consultations in 2012, 2013 and 2014, first standard in January 2016, revision in January 2019, start planned for 2022 and postponed to January 2023 because of the pandemic. Compared with Basel 2.5, the 2016 version would have raised capital for market risk by about 40% on a weighted average, the final one by about 22%. <span class="small">(Extra background, not exam material.)</span></p>
<table class="t"><thead><tr><th></th><th>2016 (textbook)</th><th>2019 (final)</th></tr></thead><tbody>
<tr><td>P&L attribution</td><td>mean and variance ratio</td><td>Spearman and Kolmogorov–Smirnov, three zones</td></tr>
<tr><td>Modellability</td><td>24 prices a year, gaps at most one month</td><td>24 prices with 4 in every 90 days, or 100 prices</td></tr>
<tr><td>Non-modellable factors</td><td>stress scenarios, added</td><td>formula with partial diversification</td></tr>
<tr><td>Low correlation scenario</td><td>0.75ρ</td><td>max(2ρ − 1; 0.75ρ)</td></tr>
<tr><td>Small banks</td><td>proposal for a reduced approach</td><td>old standardised approach with multipliers</td></tr>
</tbody></table>
<h3>The key idea: a model must earn its place</h3>
<p>Three hurdles for each desk: do factors have real prices, does the risk model explain daily results, are exceptions within limits? Whoever fails calculates with the standardised approach. That always runs alongside anyway.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The regulator’s weights and correlations fit on average.</b> For special portfolios they may be far off.</p>
<p><b>2. 250 days are enough to judge.</b> Random fluctuation moves desks between zones.</p>
<p><b>3. Uniform implementation worldwide.</b> In fact countries differ in dates and details.</p>
</div>
<p>Basis with ES, horizons and books: <a href="#/frm2mr/frtb">Fundamental review of the trading book</a>.</p>`],
      ['ff-sa', '1. Standardised approach', 'Sensitivities, three scenarios', T`
<div class="fgrid"><div class="fcard" style="grid-column:1/-1"><span class="flabel">Within a bucket</span>$$K_b = \sqrt{\max\left(0;\ \sum_i\sum_j\rho_{ij}WS_iWS_j\right)},\qquad WS_i = W_i\,\delta_i$$</div></div>
<viz vizSa>
<table class="t"><thead><tr><th>Component</th><th>Content</th></tr></thead><tbody>
<tr><td>Sensitivities-based method</td><td>delta, vega, curvature</td></tr>
<tr><td>Default risk charge</td><td>see part 4</td></tr>
<tr><td>Residual risk add-on</td><td>1% of the gross notional for exotic underlyings (weather, longevity, realised volatility), 0.1% for other residual risks (e.g. barrier, Asian, digital, basket options)</td></tr>
</tbody></table>
<h3>Simplified alternative for small banks</h3>
<p>$$1.30\,K_{rates} + 3.50\,K_{equity} + 1.90\,K_{commodity} + 1.20\,K_{fx}$$</p>
<p>K are the charges of the old Basel II standardised method.</p>`],
      ['ff-ima', '2. Internal models', 'What can be modelled?', T`
<viz vizRfet>
<viz vizSes>
<table class="t"><thead><tr><th>Exceptions (99%, 250 days)</th><th>0–4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th><th>10 or more</th></tr></thead><tbody>
<tr><td>Multiplier</td><td>1.50</td><td>1.70</td><td>1.76</td><td>1.83</td><td>1.88</td><td>1.92</td><td>2.00</td></tr>
</tbody></table>
<viz vizCap>`],
      ['ff-pla', '3. P&L attribution', 'Green, amber, red', T`
<viz vizPla>
<p>A desk in the red zone may return only with a green result and backtesting within limits over the last 12 months. At least 10% of the bank’s capital for market risk must come from desks that have passed the tests.</p>`],
      ['ff-drc', '4. Default risk', 'The sudden jump', T`
<viz vizDrc>
<h3>Status of implementation (December 2026)</h3>
<table class="t"><thead><tr><th>Jurisdiction</th><th>Status</th></tr></thead><tbody>
<tr><td>EU</td><td>capital requirement from 1 January 2027, transitional relief until the end of 2029, among other things for P&L attribution and modellability</td></tr>
<tr><td>United Kingdom</td><td>standardised approach from 1 January 2027, new internal models from 1 January 2028</td></tr>
<tr><td>USA</td><td>proposal of March 2026, no final rule known as of October 2026</td></tr>
<tr><td>Switzerland</td><td>in force since 1 January 2025</td></tr>
</tbody></table>
<p class="small">Dates change; check them with the regulator before using them. For the exam, the numbers of the assigned reading apply (2016 version).</p>`],
      ['ff-prac', 'In practice', 'Should a bank apply for internal models?', T`
<ol class="steps">
<li><b>Calculate the standardised approach</b><span class="who">risk</span><p>For all desks: 1,000 million.</p></li>
<li><b>Define desks</b><span class="who">trading</span><p>14 desks with strategies and limits.</p></li>
<li><b>Count real prices</b><span class="who">data team</span><p>18% of the factors not modellable.</p></li>
<li><b>Run PLA for a year</b><span class="who">risk</span><p>8 green, 3 amber, 3 red.</p></li>
<li><b>Compare capital</b><span class="who">finance</span><p>Models save 230 million, SES eats up 40.</p></li>
<li><b>Estimate costs</b><span class="who">IT</span><p>45 million for data and computing.</p></li>
<li><b>Choose</b><span class="who">board</span><p>Apply only for rates and currencies.</p></li>
<li><b>Watch the output floor</b><span class="who">finance</span><p>72.5% limits the advantage overall.</p></li>
</ol>`],
    ],
    viz: { vizSa, vizRfet, vizSes, vizCap, vizPla, vizDrc },
    qa: [
      ['Why was the P&L attribution test replaced?', 'The 2016 test divided the variance of the unexplained result by the variance of the desk’s own result. Well-hedged desks have a small variance, so even small model errors led to failure: good hedging was punished. The final test uses the Spearman rank correlation and the Kolmogorov–Smirnov distance, and has an amber zone with a surcharge instead of immediate exclusion.', ['variance ratio', 'hedged desks punished', 'Spearman, KS, three zones']],
      ['Explain the risk factor eligibility test.', 'A factor may enter the ES model only if it has enough real prices: at least 24 a year with at least 4 in every period of 90 days, or at least 100 a year. Real prices are own transactions, verifiable transactions of others or binding quotations. Failed factors receive a separate stress charge with only partial diversification.', ['24 with 4 in 90, or 100', 'real prices', 'otherwise SES']],
      ['Why does the standardised approach calculate three correlation scenarios?', 'Because it is not known in advance which direction is unfavourable. For hedged portfolios low correlations are bad, since the hedge then works less well; for portfolios in one direction high correlations are. The entire calculation is made three times, and the highest result is the charge.', ['hedged: low', 'one direction: high', 'maximum']],
      ['How does the total charge combine models and the standardised approach?', 'For green and amber desks one adds the capital for modellable factors times the multiplier, the stress charge for non-modellable factors and the default charge. For amber desks there is a surcharge of up to half the difference from the standardised approach. Red desks enter with the standardised approach. The total is capped at the standardised capital of the whole bank.', ['IMCC·m + SES + DRC', 'amber surcharge', 'red: standardised']],
      ['How is default risk treated in the standardised approach and in the model?', 'In the standardised approach one multiplies the position by the loss given default, 75% for senior debt and 100% for equity, and by a risk weight depending on rating. The internal model calculates a VaR of 99.9% over one year with at least two types of systematic factors and a floor for default probabilities of 0.03%.', ['position × LGD × weight', '99.9%, one year', 'floor 0.03%']],
    ],
    probs: [
      ['Scenarios (3 points)', 'Weighted sensitivities 30 and −20, ρ = 0.6. Charge? And with 30 and +20?', [
        ['Correlations', T`$$\max(0.2;\ 0.45) = 0.45;\quad 0.6;\quad 0.75$$`],
        ['Hedged', T`$$\sqrt{900 + 400 - 1200\cdot 0.45} = 27.6$$`],
        ['One direction', T`$$\sqrt{900 + 400 + 1200\cdot 0.75} = 46.9$$`]]],
      ['SES (3 points)', 'Issuer-specific credit 3 and 4, equity 6 and 8, other 10, 20, 20. SES?', [
        ['Credit, equity', T`$$5;\quad 10$$`],
        ['Other', T`$$\sqrt{(0.6\cdot 50)^2 + 0.64\cdot 900} = 38.4$$`],
        ['SES', T`$$53.4\ \text{instead of } 71$$`]]],
      ['Total charge (4 points)', 'IMCC average 260 and SES 38, 4 exceptions, DRC 90. Standardised: green 500, amber 300, red 200. Total?', [
        ['Models', T`$$1.5\cdot 260 + 38 + 90 = 518$$`],
        ['Surcharge', T`$$0.5\cdot\tfrac{300}{800}(800 - 518) = 52.9$$`],
        ['Total', T`$$518 + 52.9 + 200 = 770.9$$`],
        ['Assets', T`$$12.5\cdot 770.9 = 9{,}636$$`]]],
      ['Zones (2 points)', 'Desk A: Spearman 0.85, KS 0.10. Desk B: 0.95 and 0.13. Desk C: 0.82 and 0.06. Zones?', [
        ['A', 'Amber: KS is not below 0.09, but no red condition is met.'],
        ['B', 'Red: KS above 0.12.'],
        ['C', 'Green.']]],
      ['Default charge (2 points)', '40 million senior bonds rated B; 10 million shares of a BBB company. Charge without netting?', [
        ['Bonds', T`$$40\cdot 0.75\cdot 0.30 = 9.0$$`],
        ['Shares', T`$$10\cdot 1.00\cdot 0.06 = 0.6$$`],
        ['Sum', T`$$9.6\ \text{million}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Bank Iveta has three desks. Rates: Spearman 0.91, KS 0.05. Credit: 0.76, KS 0.08. Exotic equity options: 0.88, KS 0.14. In the last year the whole bank had 6 exceptions. A credit spread had 30 real prices, all of them in the first four months. The bank uses barrier options on shares with a notional of 500 million.</p>',
    mcq: [
      ['Case: the credit desk is in the zone:', ['amber', 'green', 'red', 'none'], 0, 'Spearman lies between 0.70 and 0.80: not green, but not red either.'],
      ['Case: the desk for exotic options must:', ['use the standardised approach', 'only pay a surcharge', 'change nothing', 'be closed'], 0, 'KS 0.14 exceeds 0.12; a single red condition is enough despite a high Spearman value.'],
      ['Case: the multiplier for the bank is:', ['1.76', '1.50', '2.00', '1.70'], 0, 'Six exceptions lie in the amber zone.'],
      ['Case: the credit spread is:', ['not modellable, since later 90-day periods contain fewer than 4 prices', 'modellable, since 30 is above 24', 'modellable, since prices are real', 'not modellable, since 100 prices are necessary'], 0, 'Both parts of the first criterion must be met; 100 prices would only be the alternative.'],
      ['Case: the residual risk add-on for the barrier options in the final version is:', ['0.5 million', '5 million', '50 million', '0'], 0, '0.1% of 500 million. The 1% applies to exotic underlyings such as weather.'],
      ['According to the 2016 version, a desk failed the attribution test if the variance ratio exceeded:', ['20%', '10%', '50%', '80%'], 0, 'The mean ratio had to lie between −10% and +10%.'],
      ['Which position is most burdened by the low correlation scenario?', ['A hedged one', 'One in a single direction', 'Only government bonds', 'All equally'], 0, 'If the two sides move together less, the hedge protects less.'],
      ['ρ = 0.9 in the low scenario of the final version becomes:', ['0.80', '0.675', '0.90', '1.00'], 0, 'max(2 · 0.9 − 1; 0.75 · 0.9) = max(0.80; 0.675).'],
      ['The rank correlation alone would not notice that:', ['the risk model exaggerates all results by the same factor', 'the order of days is wrong', 'factors are missing', 'results are random'], 0, 'Ranks remain the same under proportional scaling. KS compares the distributions.'],
      ['The internal model’s total capital is limited upwards by:', ['the standardised capital of the entire bank', '8% of assets', 'the VaR of the previous day', 'nothing'], 0, 'Models should not lead to a higher requirement than the standardised approach for everything, apart from the additional term.'],
      ['How many exceptions with multiplier 1.5 are still permitted?', ['4', '5', '10', '12'], 0, 'From five on the multiplier rises. 12 is the limit for a single desk at 99%.'],
      ['The final version compared with that of 2016 raises capital:', ['less', 'more', 'equally', 'not at all compared with Basel 2.5'], 0, 'On average about 22% instead of about 40% above Basel 2.5.'],
    ],
    sum: {
      formulas: [['low scenario', T`$\max(2\rho-1;0.75\rho)$`, 'high: min(1.25ρ; 1)'], ['models', T`$m_c\,\overline{IMCC}+\overline{SES}+DRC$`, 'or yesterday’s values, if higher'], ['surcharge', T`$0.5\tfrac{SA_A}{SA_{G,A}}(SA_{G,A}-IMA)$`, 'amber'], ['green', 'Spearman > 0.80 and KS < 0.09', '']],
      mistakes: [['2016 thresholds for the current rules.', '10% and 20% apply only to the textbook version.'], ['24 prices are enough.', 'Also 4 in every 90 days.'], ['1% add-on for all exotic options.', '0.1% for usual underlyings.'], ['Amber = excluded.', 'Model with surcharge.']],
      terms: [['curvature', 'loss beyond delta with large shocks'], ['bucket', 'group of similar risk factors'], ['risk-weighted assets', '12.5 times the capital charge'], ['front office', 'trading'], ['covered bond', 'bond secured by a pool of assets']],
      goals: [['Standardised approach', '<a href="#ff-sa">Part 1</a>, T3, P1'], ['Modellability, SES, total', '<a href="#ff-ima">Part 2</a>, T2, T4, P2, P3'], ['P&L attribution', '<a href="#ff-pla">Part 3</a>, T1, P4'], ['Default risk, status', '<a href="#ff-drc">Part 4</a>, T5, P5']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2mr/gaussplus">The Vasicek and Gauss+ Models</a>. Next: <a href="#/frm2cr/decision">The Credit Decision</a>.',
    },
    defs: { A: ['Total capital requirement for market risk', ''], I: ['Capital of desks with approved models', ''], CU: ['Standardised capital of red and excluded desks', ''], S: ['Standardised capital of the whole bank', ''], SG: ['Standardised capital of green and amber desks', ''], K: ['Charge of a bucket', ''], W: ['Weighted sensitivity', 'Sensitivity times risk weight.'], r: ['Prescribed correlation', ''], CA: ['Capital for modellable and non-modellable factors', ''], k: ['Surcharge factor', 'At most 0.5.'] },
    symbols: [['ACR', 'A'], ['IMA', 'I'], ['C_U', 'CU'], ['SA_{all}', 'S'], ['SA_{G,A}', 'SG'], ['K_b', 'K'], ['WS_i', 'W'], ['WS_j', 'W'], [T`\rho_{ij}`, 'r'], ['C_A', 'CA'], ['k', 'k']],
    terms: [['Basel 2.5', 'Interim package of 2009.'], ['expected shortfall', 'Average of the losses beyond VaR.'], ['notional', 'Principal on which a derivative is based.']],
  });
})();
