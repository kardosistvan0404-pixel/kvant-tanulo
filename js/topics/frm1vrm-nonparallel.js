/* FRM Part I · Valuation and Risk Models · Modelling Non-Parallel Term Structure Shifts and Hedging
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const K0 = [2, 5, 10, 30], TX = Array.from({ length: 60 }, (_, i) => (i + 1) / 2);
  const wk = (k, t) => { const i = K0.indexOf(k), a = K0[i - 1], b = K0[i + 1]; if (t <= k) return a === undefined ? 1 : t <= a ? 0 : (t - a) / (k - a); return b === undefined ? 1 : t >= b ? 0 : (b - t) / (b - k); };
  function vizPca(root) {
    const f = frame(root, 'Principal components of the yield curve', 'Yearly movements in basis points (stylised, in the order of magnitude of US data).');
    const M = [1, 2, 3, 5, 7, 10, 20, 30], A = [83, 88, 89, 86, 82, 77, 69, 65], B = [-34, -25, -16, 0, 10, 20, 32, 36], C = [16, 3, -6, -11, -10, -5, 6, 13];
    const a = slider(f.ctr, { label: 'Level (standard deviations)', min: -2, max: 2, step: 0.25, value: 1, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Slope', min: -2, max: 2, step: 0.25, value: 0, format: n2 }, upd);
    const c = slider(f.ctr, { label: 'Curvature', min: -2, max: 2, step: 0.25, value: 0, format: n2 }, upd);
    function upd() {
      const D = M.map((m, i) => a.value * A[i] + b.value * B[i] + c.value * C[i]), V = [A, B, C].map(x => x.reduce((s, y) => s + y * y, 0)), S = V[0] + V[1] + V[2], X = M.map(m => Math.log(m)), hi = Math.max(20, ...D.map(Math.abs));
      draw(f.plot, { height: 210, x: { domain: [0, Math.log(30)], label: 'Maturity (log scale: 1 to 30 years)', format: x => n0(Math.exp(x)) }, y: { domain: [-hi * 1.1, hi * 1.1], label: 'Change (bp)', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map((x, i) => [x, D[i]]), color: C1, width: 3 }, { type: 'points', data: X.map((x, i) => [x, D[i]]), color: C2, r: 5 }] });
      f.out.innerHTML = `<span>Share of variance: level <b>${p1(V[0] / S)}</b>, slope <b>${p1(V[1] / S)}</b>, curvature <b>${p1(V[2] / S)}</b></span>`;
      explain(f.calc, [
        ['Ten-year yield:', T`${FP(a.value, 2)}\cdot 77 + ${FP(b.value, 2)}\cdot 20 + ${FP(c.value, 2)}\cdot(-5) = ${F(D[5], 1)}\text{ bp}`],
        ['Yearly standard deviation of the ten-year yield:', T`\sqrt{77^2 + 20^2 + 5^2} = ${F(Math.sqrt(77 * 77 + 425), 1)}\text{ bp}`],
        ['The components are uncorrelated, so variances may simply be added. Even the first one is not exactly parallel: short and medium maturities move more than long ones.', null],
      ]);
    }
    upd();
  }

  function vizKey(root) {
    const f = frame(root, 'Key rate shifts', 'Key rates 2, 5, 10 and 30 years. Each shift is 1 bp at its key rate and falls linearly to zero at the neighbours.');
    const S = K0.map((k, i) => slider(f.ctr, { label: `Shift ${k} years (bp)`, min: -10, max: 10, step: 1, value: [0, 0, 10, 0][i], format: n0 }, upd));
    function upd() {
      const g = t => S.reduce((s, x, i) => s + x.value * wk(K0[i], t), 0), X = linspace(0.5, 30, 120), Y = X.map(g), h = Math.max(2, ...Y.map(Math.abs));
      draw(f.plot, { height: 200, x: { domain: [0, 30], label: 'Maturity (years)', format: n0 }, y: { domain: [-h * 1.1, h * 1.1], label: 'Change of par yields (bp)', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, ...S.map((s, i) => ({ type: 'line', data: X.map(t => [t, s.value * wk(K0[i], t)]), color: MUTED, width: 1.6, dash: true })), { type: 'line', data: X.map((t, i) => [t, Y[i]]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>At 3 years: <b>${s1(g(3))}</b></span><span>At 7 years: <b>${s1(g(7))}</b></span><span>At 20 years: <b>${s1(g(20))} bp</b></span>`;
      explain(f.calc, [
        ['Seven years lies between 5 and 10:', T`\frac{10-7}{10-5}\cdot ${FP(S[1].value, 0)} + \frac{7-5}{10-5}\cdot ${FP(S[2].value, 0)} = ${F(g(7), 1)}\text{ bp}`],
        ['If all four are equal, the result is a parallel shift. This is why the KR01s add up to (approximately) DV01.', null],
      ]);
    }
    upd();
  }

  const spot = t => 0.03 + 0.02 * (1 - Math.exp(-t / 7)), P1 = (t, bump) => Math.exp(-(spot(t) + (bump || 0)) * t);
  const kr = (cf, k) => cf.reduce((s, [t, c]) => s + c * (P1(t, -0.0001 * wk(k, t)) - P1(t)), 0), bond = (c, n) => Array.from({ length: 2 * n }, (_, i) => [(i + 1) / 2, c / 2 + (i === 2 * n - 1 ? 100 : 0)]);
  function vizKr(root) {
    const f = frame(root, 'KR01s of a portfolio and its hedge', 'Portfolio of a 7-year and a 20-year bond (coupon 4%); hedged with par bonds of the key maturities. Key rates applied to spot rates here.');
    const a = slider(f.ctr, { label: '7-year (million)', min: 0, max: 200, step: 10, value: 100, format: n0 }, upd);
    const b = slider(f.ctr, { label: '20-year (million)', min: 0, max: 200, step: 10, value: 50, format: n0 }, upd);
    const H = K0.map(k => { let A = 0; for (let i = 1; i <= 2 * k; i++) A += P1(i / 2); const c = 200 * (1 - P1(k)) / A; return bond(c, k); }), HK = H.map(h => K0.map(k => kr(h, k))), B7 = bond(4, 7), B20 = bond(4, 20);
    function upd() {
      const R = K0.map(k => 1e4 * (a.value * kr(B7, k) + b.value * kr(B20, k)) / 100 * 100 / 100), N = [0, 0, 0, 0]; for (let j = 3; j >= 0; j--) { let r = R[j]; for (let m = j + 1; m < 4; m++) r -= N[m] * HK[m][j] * 1e4 / 100 * 1; N[j] = r / (HK[j][j] * 1e4 / 100); }
      const T0 = R.reduce((x, y) => x + y, 0), k = 90 / Math.max(...R, 1);
      f.plot.innerHTML = bars(R.map((r, i) => ({ label: `KR01 ${K0[i]} years`, w: Math.max(0, r * k), color: [C1, C2, C4, MUTED][i], text: n0(r) }))) + '<div style="height:10px"></div>' + table(['Hedging bond', 'Sell (million)', 'Its own main KR01 per million'], N.map((n, i) => [`${K0[i]} years`, n1(n), n0(HK[i][i] * 1e4)]));
      f.out.innerHTML = `<span>Sum of the KR01s: <b>${n0(T0)}</b> per bp</span>`;
      explain(f.calc, [
        ['KR01 = gain if the key rate falls by 1 bp with its neighbours shifting proportionally. The 7-year bond is divided between 5 and 10 years, the 20-year bond mostly between 10 and 30.', null],
        ['Hedge: begin with the longest instrument, since it influences the shorter key rates as well, then solve downwards.', T`N_{30} = \frac{${F(R[3], 0)}}{${F(HK[3][3] * 1e4, 1)}} = ${F(N[3], 1)}`],
        ['After this no single key rate shift changes the value any more, though movements between the key rates still can.', null],
      ]);
    }
    upd();
  }

  function vizFb(root) {
    const f = frame(root, 'Forward buckets', 'Swap portfolio: receives fixed on two swaps. Forward rates are shifted bucket by bucket.');
    const a = slider(f.ctr, { label: '5-year swap (million)', min: -200, max: 200, step: 10, value: 100, format: n0 }, upd);
    const b = slider(f.ctr, { label: '10-year swap (million)', min: -200, max: 200, step: 10, value: -40, format: n0 }, upd);
    const Bk = [[0, 2], [2, 5], [5, 10]];
    const val = (n, sh) => { let d = 1, A = 0; for (let i = 0; i < 2 * n; i++) { const t = i / 2, fwd = 2 * (P1(t) / P1(t + 0.5) - 1) + (sh && t >= sh[0] && t < sh[1] ? -0.0001 : 0); d /= 1 + fwd / 2; A += d; } return [A, d]; }, par = n => { const [A, d] = val(n); return 2 * (1 - d) / A; }, s5 = par(5), s10 = par(10), V = (n, s, sh) => { const [A, d] = val(n, sh); return s / 2 * A + d - 1; };
    function upd() {
      const R = Bk.map(k => [1e6 * a.value * (V(5, s5, k) - V(5, s5)), 1e6 * b.value * (V(10, s10, k) - V(10, s10))]), S = R.map(x => x[0] + x[1]);
      f.plot.innerHTML = table(['Bucket (years)', '5-year swap', '10-year swap', 'Together'], R.map((x, i) => [`${Bk[i][0]}–${Bk[i][1]}`, s0(x[0]), s0(x[1]), s0(S[i])]).concat([['Sum (DV01)', s0(R.reduce((q, x) => q + x[0], 0)), s0(R.reduce((q, x) => q + x[1], 0)), s0(S.reduce((q, x) => q + x, 0))]]), [3]);
      f.out.innerHTML = `<span>A portfolio with a DV01 near zero may still bet on the shape of the curve: look at the single buckets.</span>`;
      explain(f.calc, [
        ['Each forward rate in the bucket is lowered by 1 bp; then the swap is revalued:', T`V = \tfrac{s}{2}\sum d_i + d_n - 1`],
        ['A 5-year swap has no exposure in the 5–10 bucket at all. That is the difference from key rates, where a neighbour is always affected. Traders who hedge with swaps and futures prefer buckets.', null],
      ]);
    }
    upd();
  }

  function vizVol(root) {
    const f = frame(root, 'Portfolio volatility from KR01s and correlations', 'Daily standard deviations of the key rates: 6.5, 6.0, 5.5 and 5.0 bp.');
    const q = K0.map((k, i) => slider(f.ctr, { label: `KR01 ${k} years (thousand)`, min: -100, max: 100, step: 5, value: [40, -30, 50, -45][i], format: n0 }, upd));
    const r = slider(f.ctr, { label: 'Correlation of neighbours', min: 0.5, max: 1, step: 0.01, value: 0.92, format: n2 }, upd);
    function upd() {
      const s = [6.5, 6, 5.5, 5], x = q.map((z, i) => z.value * s[i]); let V = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) V += x[i] * x[j] * r.value ** Math.abs(i - j); const sd = Math.sqrt(Math.max(0, V)), dv = q.reduce((a, z) => a + z.value, 0);
      f.plot.innerHTML = bars([{ label: 'With correlations', w: Math.min(100, sd / 12), color: C1, text: n0(sd) }, { label: 'As one parallel shift (5.75 bp)', w: Math.min(100, Math.abs(dv) * 5.75 / 12), color: C2, text: n0(Math.abs(dv) * 5.75) }, { label: 'Sum of the single risks', w: Math.min(100, x.reduce((a, b) => a + Math.abs(b), 0) / 12), color: MUTED, text: n0(x.reduce((a, b) => a + Math.abs(b), 0)) }]);
      f.out.innerHTML = `<span>DV01: <b>${s0(dv)} thousand</b></span><span>Daily volatility: <b>${n0(sd)} thousand</b></span><span>VaR 99%, one day: <b>${n0(2.326 * sd)} thousand</b></span>`;
      explain(f.calc, [
        ['Variance:', T`\sigma_P^2 = \sum_i\sum_j \rho_{ij}\sigma_i\sigma_j\,KR01_i\,KR01_j = ${F(V, 0)}`],
        ['Someone who only looks at DV01 sees almost no risk in a barbell-against-bullet position. Alternatively one calculates the exposure to each principal component; since these are uncorrelated, the squares are simply added.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm1vrm/nonparallel', level: 'F1',
    kicker: 'FRM Part I · Valuation and Risk Models · Chapter 13',
    title: 'Modelling Non-Parallel Term Structure Shifts and Hedging',
    lead: 'Duration assumes that all interest rates move by the same amount. They do not: two-year yields may rise while thirty-year ones fall. Whoever hedges only with DV01 may be protected against the average and still lose in every single maturity. This chapter cuts the curve into pieces.',
    tex: T`\Delta P \approx -\sum_{k}\htmlClass{c-beta}{KR01_k}\cdot\htmlClass{c-prem}{\Delta y_k}`,
    legend: [['c-beta', 'sensitivity to key rate k'], ['c-prem', 'change of that key rate in basis points']],
    story: [
      ['np-pca', '<path d="M12 22 H108" stroke="var(--hero-accent)" stroke-width="6"/><path d="M12 48 L108 32" stroke="currentColor" stroke-width="4.5"/><path d="M12 44 C40 60 80 60 108 44" stroke="currentColor" stroke-width="4" fill="none"/>', 'Principal components', 'Level, slope, curvature'],
      ['np-key', '<path d="M10 54 L34 14 L60 54 M34 54 L60 14 L86 54 M60 54 L86 14 L110 54" stroke="currentColor" stroke-width="4" fill="none"/><path d="M34 54 L60 14 L86 54" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Key rates', 'Overlapping triangles'],
      ['np-buck', '<rect x="12" y="24" width="28" height="30" fill="currentColor"/><rect x="46" y="14" width="28" height="40" fill="var(--hero-accent)"/><rect x="80" y="30" width="28" height="24" fill="currentColor"/>', 'Forward buckets', 'Sections side by side'],
      ['np-hedge', '<path d="M12 20 C30 4 44 36 62 20 C80 4 94 36 110 20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M12 44 C30 60 44 28 62 44 C80 60 94 28 110 44" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Hedging', 'Point by point'],
    ],
    secs: [
      ['np-theory', '0. Theory', 'The curve has more than one screw', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Non-parallel shift</b><p>Maturities change by different amounts.</p></div>
<div><b>Principal component</b><p>Typical movement pattern of the whole curve.</p></div>
<div><b>Factor score</b><p>How strongly the pattern appears on a day.</p></div>
<div><b>Key rate</b><p>Selected maturity whose shift is measured.</p></div>
<div><b>KR01</b><p>Change in value for one basis point in a key rate.</p></div>
<div><b>Key rate duration</b><p>The same in percent.</p></div>
<div><b>Bucket</b><p>Section of the forward curve.</p></div>
<div><b>Forward bucket 01</b><p>Change in value if all forward rates of a bucket move by 1 bp.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Robert Litterman and José Scheinkman of Goldman Sachs examined Treasury yields in 1991 and found that three patterns explained more than 98% of all movements: level, steepness and curvature. Key rate durations were introduced by Thomas Ho in 1992. In 1994 Orange County, California, learnt what a one-sided bet on the curve means: 1.6 billion dollars lost and bankruptcy. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a few numbers instead of one or a hundred</h3>
<p>One could measure sensitivity to every single maturity, but nobody could hedge a hundred numbers. Rates of neighbouring maturities move almost together, so a few well-chosen points or patterns are enough.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Patterns of the past continue.</b> Principal components come from historical data and change slowly, for example when central banks hold short rates at zero.</p>
<p><b>2. Between key rates changes are linear.</b> Arbitrary, but practical.</p>
<p><b>3. Which rates?</b> Key rates usually refer to par yields, buckets to forward rates. The numbers are not comparable directly.</p>
</div>`],
      ['np-pca', '1. Principal components', 'Level, slope, curvature', T`
<viz vizPca>
<table class="t"><thead><tr><th>Component</th><th>Pattern</th><th>Share, typical</th></tr></thead><tbody>
<tr><td>1. Level</td><td>all maturities in the same direction, though not equally strongly</td><td>about 85–90%</td></tr>
<tr><td>2. Slope</td><td>short and long ends in opposite directions</td><td>about 8–10%</td></tr>
<tr><td>3. Curvature</td><td>middle against both ends</td><td>about 1–3%</td></tr>
</tbody></table>
<p>Technically: eigenvectors of the covariance matrix of rate changes. Method in general: <a href="#/frm1qa/mlmethods">Machine learning methods</a>.</p>`],
      ['np-key', '2. Key rates', 'Overlapping triangles', T`
<div class="fgrid"><div class="fcard"><span class="flabel">KR01</span>$$KR01_k = -\frac{\Delta P}{\Delta y_k\ (\text{in bp})}$$</div><div class="fcard"><span class="flabel">Key rate duration</span>$$D_k = \frac{10{,}000\cdot KR01_k}{P}$$</div><div class="fcard"><span class="flabel">Sum</span>$$\sum_k KR01_k \approx DV01$$</div></div>
<viz vizKey>
<p>The key rates are chosen where liquid instruments for hedging exist, with US Treasuries for instance at 2, 5, 10 and 30 years.</p>`],
      ['np-buck', '3. Forward buckets', 'Sections side by side', T`
<viz vizFb>
<table class="t"><thead><tr><th></th><th>Key rates</th><th>Forward buckets</th></tr></thead><tbody>
<tr><td>Shifted</td><td>par (or spot) rates around a point</td><td>forward rates in a section</td></tr>
<tr><td>Overlap</td><td>yes, triangles</td><td>no</td></tr>
<tr><td>Typical use</td><td>bond portfolios hedged with a few benchmark bonds</td><td>swap books</td></tr>
<tr><td>Strength</td><td>hedge can be read off directly</td><td>shows exactly on which section of the curve one is betting</td></tr>
</tbody></table>`],
      ['np-hedge', '4. Hedging', 'Point by point', T`
<viz vizKr>
<viz vizVol>
<p>CFA view: <a href="#/cfa1fi/curverisk">Curve-based risk measures</a> and <a href="#/cfa3pm/curve">Yield curve strategies</a>.</p>`],
      ['np-prac', 'In practice', 'Weekly curve report of an insurer', T`
<ol class="steps">
<li><b>Calculate KR01s</b><span class="who">risk control</span><p>Assets and liabilities separately at eight maturities.</p></li>
<li><b>Form differences</b><span class="who">risk control</span><p>Total DV01 +20,000, but −310,000 at 30 years and +280,000 at 5 years.</p></li>
<li><b>Name the bet</b><span class="who">risk manager</span><p>The company gains if the curve steepens.</p></li>
<li><b>Estimate</b><span class="who">quant</span><p>Slope factor with one standard deviation: ±11 million a year.</p></li>
<li><b>Compare with the limit</b><span class="who">risk manager</span><p>Limit 8 million: exceeded.</p></li>
<li><b>Choose instruments</b><span class="who">portfolio manager</span><p>Receive fixed in 30-year swaps, pay in five-year ones.</p></li>
<li><b>Implement</b><span class="who">trader</span><p>In three steps, because long maturities are less liquid.</p></li>
<li><b>Recalculate</b><span class="who">risk control</span><p>All KR01s below 50,000.</p></li>
</ol>`],
    ],
    viz: { vizPca, vizKey, vizFb, vizKr, vizVol },
    qa: [
      ['Describe principal components analysis of the term structure and its main result.', 'One looks for uncorrelated patterns that together reproduce all historical rate movements, ordered by importance. The first explains the largest part of variance: a similar movement of all maturities. The second changes the slope, the third the curvature. The three together explain nearly all of the variance, so that the risk of a portfolio can be described with its exposure to two or three factors.', ['uncorrelated patterns', 'level, slope, curvature', 'few factors suffice']],
      ['What is a key rate shift, and how is a KR01 calculated?', 'One chooses a few maturities. A key rate shift changes the rate at one of them by one basis point; the effect declines linearly to zero at the neighbouring key rates. The position is revalued with the new curve, and the difference is the KR01. The sum of all shifts is a parallel shift, so the KR01s add up to DV01.', ['selected maturities', 'linear decline', 'sum = DV01']],
      ['How is a portfolio hedged with key rates?', 'For each key rate one needs one hedging instrument, best of all a par bond with that maturity, since its sensitivity lies almost entirely there. One sets the sum of KR01s of portfolio and hedge equal to zero for each key rate and solves the system of equations. The hedge is only approximate, because changes between key rates are not necessarily linear.', ['one instrument per key rate', 'system of equations', 'approximate']],
      ['Compare forward bucket 01s with KR01s.', 'With buckets, all forward rates within a section of the curve are shifted by one basis point, without overlap; with key rates, par yields are shifted in overlapping triangles. A bucket shows on which period one is betting, regardless of instruments, and suits swap portfolios. Key rates are linked to tradable bonds and lead directly to a hedge.', ['forward versus par', 'sections versus triangles', 'use']],
      ['How is the volatility of a portfolio calculated with key rates or principal components?', 'With key rates one multiplies KR01s by the volatilities of the rates and combines them through their correlation matrix. With principal components one calculates the change in value for one standard deviation of each component; because they are uncorrelated, the variance is the sum of squares. Both consider that a small DV01 may conceal a large bet on the shape of the curve.', ['KR01 · σ, correlations', 'sum of squares', 'DV01 alone deceives']],
    ],
    probs: [
      ['Interpolation (2 points)', 'Key rates 2, 5, 10, 30 years. The 5-year rate rises by 6 bp, the 10-year by 10 bp, the others remain. Change at 3, 8 and 15 years?', [
        ['3 years', T`$$\tfrac13\cdot 6 = 2\ \text{bp}$$`],
        ['8 years', T`$$\tfrac25\cdot 6 + \tfrac35\cdot 10 = 8.4\ \text{bp}$$`],
        ['15 years', T`$$\tfrac{15}{20}\cdot 10 = 7.5\ \text{bp}$$`]]],
      ['Effect (2 points)', 'KR01s (thousand): 2 years 12, 5 years −30, 10 years 45, 30 years −20. The curve steepens: −10, −5, +5, +15 bp. Result? DV01?', [
        ['Result', T`$$-[12(-10) + (-30)(-5) + 45\cdot 5 + (-20)\cdot 15] = 45\ \text{thousand}$$`],
        ['DV01', T`$$7\ \text{thousand}$$`]]],
      ['Hedge (4 points)', 'Portfolio KR01s: 5 years 24, 10 years 60 (thousand). Hedging bonds per million: X: 5 years 430, 10 years 0; Y: 5 years 30, 10 years 780. Amounts to be sold?', [
        ['Y', T`$$60{,}000/780 = 76.9\ \text{million}$$`],
        ['X', T`$$\frac{24{,}000 - 76.9\cdot 30}{430} = 50.4\ \text{million}$$`]]],
      ['Principal components (3 points)', 'A portfolio changes by 3.0 million for one standard deviation of level, 4.0 million of slope, 0.5 million of curvature. Volatility? Share of slope in the variance?', [
        ['Volatility', T`$$\sqrt{9 + 16 + 0.25} = 5.02\ \text{million}$$`],
        ['Share', T`$$16/25.25 = 63\%$$`]]],
      ['Two key rates (4 points)', 'KR01: 2 years +50, 10 years −50 (thousand). Volatilities 6 and 5 bp a day, correlation 0.8. Daily volatility? With parallel shift only?', [
        ['Single', T`$$300;\quad -250$$`],
        ['Together', T`$$\sqrt{300^2 + 250^2 - 2\cdot 0.8\cdot 300\cdot 250} = 180.3\ \text{thousand}$$`],
        ['Parallel', T`$$0:\ \text{risk invisible}$$`]]],
    ],
    mcq: [
      ['The first principal component of the yield curve can be interpreted as:', ['a movement of all rates in the same direction', 'a change in slope', 'a change in curvature', 'a change of the credit spread'], 0, 'It explains by far the largest share of variance. Slope and curvature follow as the second and third.'],
      ['Principal components are among themselves:', ['uncorrelated', 'perfectly correlated', 'negatively correlated', 'equally important'], 0, 'This is how they are constructed, and this is why their variances can simply be added.'],
      ['The key rates are 2, 5, 10, 30. A shift of the 10-year key rate by 1 bp changes the 20-year rate by:', ['0.5 bp', '0 bp', '1 bp', '0.33 bp'], 0, 'From 10 to 30 years the effect falls from 1 to 0; 20 lies in the middle.'],
      ['The sum of all KR01s of a portfolio is approximately equal to:', ['its DV01', 'its convexity', 'its price', 'zero'], 0, 'All key rate shifts together make up a parallel shift by one basis point.'],
      ['Hedging instruments for key rates are usually par bonds with the key maturities because:', ['their sensitivity lies almost only at their own key rate', 'they have no DV01', 'they are free of charge', 'they have the largest convexity'], 0, 'A par bond hardly changes when par yields of other maturities move. This makes the system of equations simple.'],
      ['Forward bucket 01 measures the change in value if:', ['all forward rates of a section move by 1 bp', 'a par yield moves by 1 bp', 'volatility moves by 1 point', 'the spread moves by 1 bp'], 0, 'Sections lie side by side without overlapping.'],
      ['A portfolio has a DV01 of zero but KR01s of +100 and −100 at 2 and 30 years. It:', ['bears risk from a change of slope', 'is riskless', 'bears only spread risk', 'has no convexity'], 0, 'Parallel shifts cancel out. If only the 30-year rate falls, it loses.'],
      ['Key rate duration at 10 years is 4.2. Portfolio value 50 million. The 10-year key rate falls by 10 bp:', ['+210,000', '−210,000', '+21,000', '+2.1 million'], 0, '4.2 · 0.001 · 50,000,000. A falling rate raises the value.'],
      ['Which approach suits a book of interest rate swaps best?', ['forward buckets', 'only DV01', 'yield to maturity', 'credit ratings'], 0, 'Swaps consist of forward contracts, so it can be shown exactly which period is exposed.'],
      ['Exposure per standard deviation: factor 1: 6, factor 2: 8 (million). Portfolio volatility:', ['10', '14', '2', '7'], 0, '√(36 + 64). Adding directly would assume perfect correlation.'],
      ['Three factors explain more than 95% of yield curve movements. For risk management this means:', ['a few well-chosen hedges cover most of the risk', 'the curve never changes', 'duration is sufficient', 'every maturity needs its own hedge'], 0, 'Neighbouring rates are strongly related. One factor is not enough, but a hundred are not necessary.'],
      ['A weakness of key rate analysis is that:', ['the shape of shifts between key rates is assumed arbitrarily', 'it does not allow hedging', 'it needs principal components', 'it ignores long maturities'], 0, 'A true movement might look different from a triangle. More key rates reduce the problem but make hedging more expensive.'],
    ],
    sum: {
      formulas: [['interpolation', T`$\tfrac{b-t}{b-a}\Delta_a+\tfrac{t-a}{b-a}\Delta_b$`, 'a < t < b'], ['effect', T`$\Delta P\approx-\sum KR01_k\,\Delta y_k$`, 'in bp'], ['volatility', T`$\sqrt{\sum\sum\rho_{ij}\sigma_i\sigma_jK_iK_j}$`, 'K = KR01'], ['PCA', T`$\sqrt{\sum_j e_j^2}$`, 'exposures per factor σ']],
      mistakes: [['DV01 zero = no interest rate risk.', 'Only for parallel shifts.'], ['Adding factor risks linearly.', 'Squares, since uncorrelated.'], ['KR01 and buckets give equal numbers.', 'Different rates are shifted.'], ['The first component is exactly parallel.', 'Only approximately.']],
      terms: [['factor loading', 'movement of a maturity per unit of the factor'], ['key rate duration', 'KR01 in percent'], ['steepener', 'bet on a steeper curve'], ['eigenvector', 'direction of a principal component'], ['benchmark bond', 'liquid bond serving as reference']],
      goals: [['PCA of the term structure', '<a href="#np-pca">Part 1</a>, T1, P4'], ['Key rate shifts, KR01, duration', '<a href="#np-key">Part 2</a>, T2, P1, P2'], ['Buckets, comparison', '<a href="#np-buck">Part 3</a>, T4'], ['Hedge, portfolio volatility', '<a href="#np-hedge">Part 4</a>, T3, T5, P3, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm1vrm/duration">Applying Duration, Convexity and DV01</a>. Next: <a href="#/frm1vrm/binomial">Binomial Trees</a>.',
    },
    defs: { KR: ['Key rate 01', 'Change in value for a change of one basis point in key rate k.'], y: ['Change of key rate k in basis points', ''], P: ['Value of the position', ''], D: ['Key rate duration', ''], s: ['Volatility of a rate in basis points', ''], rho: ['Correlation', ''], DV: ['Change in value for a parallel shift of 1 bp', ''] },
    symbols: [['KR01_k', 'KR'], [T`\Delta y_k`, 'y'], ['P', 'P'], ['D_k', 'D'], [T`\sigma_i`, 's'], [T`\rho_{ij}`, 'rho'], ['DV01', 'DV']],
    terms: [['par yields', 'Yields of bonds priced at 100.'], ['swap books', 'Portfolios of swaps of a bank.'], ['covariance matrix', 'Table of variances and joint movements.']],
  });
})();
