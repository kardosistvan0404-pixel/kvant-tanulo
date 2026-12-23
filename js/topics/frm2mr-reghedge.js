/* FRM Part II · Market Risk · Empirical Approaches to Risk Metrics and Hedging
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const ols = (X, Y) => { const a = mean(X), b = mean(Y), B = X.reduce((s, x, i) => s + (x - a) * (Y[i] - b), 0) / X.reduce((s, x) => s + (x - a) ** 2, 0), A = b - B * a, e = Y.map((y, i) => y - A - B * X[i]), s = Math.sqrt(e.reduce((q, x) => q + x * x, 0) / (X.length - 2)), R2 = 1 - e.reduce((q, x) => q + x * x, 0) / Y.reduce((q, y) => q + (y - b) ** 2, 0); return { A, B, s, R2, se: s / Math.sqrt(X.reduce((q, x) => q + (x - a) ** 2, 0)) }; };
  function vizReg(root) {
    const f = frame(root, 'Regression hedge', 'Trader sells 100 million of a nominal government bond (DV01 0.078 per 100) and buys an inflation-linked bond (DV01 0.092). Daily yield changes in basis points.');
    let sd = 6; button(f, 'Another period', () => { sd++; upd(); });
    const b = slider(f.ctr, { label: 'True beta', min: 0.4, max: 1.6, step: 0.05, value: 1.15, format: n2 }, upd);
    const e = slider(f.ctr, { label: 'Fluctuation of inflation expectations (bp)', min: 0.5, max: 8, step: 0.5, value: 3.5, format: n1 }, upd);
    const n = slider(f.ctr, { label: 'Days', min: 30, max: 500, step: 10, value: 220, format: n0 }, upd);
    function upd() {
      const R = rng(sd), X = Array.from({ length: n.value }, () => 5 * normal(R)), Y = X.map(x => b.value * x + e.value * normal(R)), r = ols(X, Y), dv = 100 * 0.078 / 0.092, F1 = dv * r.B, res = FR => mean(X.map((x, i) => (0.078 * 1e4 * Y[i] - FR / 100 * 0.092 * 1e4 * x) ** 2)) ** 0.5;
      draw(f.plot, { height: 240, x: { domain: [-16, 16], label: 'Change of the real yield (bp)', format: n0 }, y: { domain: [-26, 26], label: 'Change of the nominal yield (bp)', format: n0 }, series: [{ type: 'points', data: X.map((x, i) => [x, Y[i]]).filter(p => Math.abs(p[0]) < 16 && Math.abs(p[1]) < 26), color: C1, r: 2.8 }, { type: 'line', data: [[-16, r.A - 16 * r.B], [16, r.A + 16 * r.B]], color: C2, width: 3 }] });
      f.out.innerHTML = `<span>β̂ = <b>${n3(r.B)}</b> (standard error ${n3(r.se)})</span><span>R² = <b>${p0(r.R2)}</b></span><span>DV01-neutral: <b>${n1(dv)} million</b>; regression: <b>${n1(F1)} million</b></span><span>Daily fluctuation: <b>${n0(100 * res(dv))}</b> or <b>${n0(100 * res(F1))}</b></span>`;
      explain(f.calc, [
        ['DV01-neutral:', T`F^R = 100\cdot\frac{0.078}{0.092} = ${F(dv, 1)}`],
        ['Regression hedge: multiplied by beta:', T`F^R = F^N\cdot\frac{DV01^N}{DV01^R}\cdot\hat\beta = ${F(dv, 1)}\cdot ${F(r.B, 3)} = ${F(F1, 1)}`],
        ['Remaining risk of a day: the standard error of the regression times DV01:', T`100{,}000{,}000\cdot\frac{0.078}{100}\cdot ${F(r.s, 2)} = ${F(78000 * r.s, 0)}`],
        ['This hedge has the smallest possible variance for the sample. It cannot remove the fluctuation around the line.', null],
      ]);
    }
    upd();
  }

  function vizTwo(root) {
    const f = frame(root, 'Hedging with two instruments', 'A market maker received fixed in a 20-year swap (100 million, DV01 0.130) and pays fixed in 10 and 30-year swaps (DV01 0.082 and 0.168).');
    const a = slider(f.ctr, { label: 'Beta 10 years', min: -0.2, max: 1, step: 0.01, value: 0.28, format: n2 }, upd);
    const b = slider(f.ctr, { label: 'Beta 30 years', min: -0.2, max: 1.2, step: 0.01, value: 0.71, format: n2 }, upd);
    const x = slider(f.ctr, { label: '10-year rate changes (bp)', min: -20, max: 20, step: 1, value: 6, format: n0 }, upd);
    const y = slider(f.ctr, { label: '30-year rate changes (bp)', min: -20, max: 20, step: 1, value: -2, format: n0 }, upd);
    const e = slider(f.ctr, { label: '20-year: deviation from the prediction (bp)', min: -3, max: 3, step: 0.25, value: 0.5, format: n2 }, upd);
    function upd() {
      const D = 1e6 * 0.130 / 100, N1 = 100 * a.value * 0.130 / 0.082, N2 = 100 * b.value * 0.130 / 0.168, d20 = a.value * x.value + b.value * y.value + e.value, p20 = -100 * D * d20, p10 = N1 * 1e6 * 0.082 / 100 * x.value, p30 = N2 * 1e6 * 0.168 / 100 * y.value, ln = v => (v > 0 ? 'pays' : 'receives') + ' fixed';
      f.plot.innerHTML = table(['Swap', 'Amount (million)', 'Direction', 'Change of the rate', 'Result'], [['20 years', '100.0', 'receives fixed', n2(d20) + ' bp', s0(p20)], ['10 years', n1(Math.abs(N1)), ln(N1), n0(x.value) + ' bp', s0(p10)], ['30 years', n1(Math.abs(N2)), ln(N2), n0(y.value) + ' bp', s0(p30)], ['Together', '', '', '', s0(p20 + p10 + p30)]], [3]);
      f.out.innerHTML = `<span>DV01 shares: 10 years <b>${p0(a.value)}</b>, 30 years <b>${p0(b.value)}</b>, together <b>${p0(a.value + b.value)}</b></span>`;
      explain(f.calc, [
        ['Regression:', T`\Delta y_{20} = \alpha + ${F(a.value, 2)}\,\Delta y_{10} + ${F(b.value, 2)}\,\Delta y_{30} + \varepsilon`],
        ['Amounts:', T`F_{10} = 100\cdot ${F(a.value, 2)}\cdot\frac{0.130}{0.082} = ${F(N1, 1)},\quad F_{30} = 100\cdot ${F(b.value, 2)}\cdot\frac{0.130}{0.168} = ${F(N2, 1)}`],
        ['What remains is the deviation from the prediction alone:', T`-130{,}000\cdot ${FP(e.value, 2)} = ${F(-130000 * e.value, 0)}`],
      ]);
    }
    upd();
  }

  function vizLev(root) {
    const f = frame(root, 'Levels or changes?', 'Two yields, simulated over 250 days with a common trend; errors may be persistent.');
    let sd = 8; button(f, 'New path', () => { sd++; upd(); });
    const r = slider(f.ctr, { label: 'Persistence of the error ρ', min: 0, max: 1, step: 0.05, value: 0.9, format: n2 }, upd);
    function upd() {
      const R = rng(sd), X = [4], E = [0]; for (let i = 0; i < 250; i++) { X.push(X[i] + 0.05 * normal(R)); E.push(r.value * E[i] + 0.03 * normal(R)); } const Y = X.map((x, i) => 0.5 + 1.1 * x + E[i]), L = ols(X, Y), dX = X.slice(1).map((x, i) => x - X[i]), dY = Y.slice(1).map((y, i) => y - Y[i]), D = ols(dX, dY), res = X.map((x, i) => Y[i] - L.A - L.B * x), ac = (() => { let a = 0, b = 0; for (let i = 1; i < res.length; i++) { a += res[i] * res[i - 1]; b += res[i - 1] ** 2; } return a / b; })(), m = Math.max(...res.map(Math.abs)) * 1.1;
      draw(f.plot, { height: 190, x: { domain: [0, 250], label: 'Day', format: n0 }, y: { domain: [-m * 100, m * 100], label: 'Error of the level regression (bp)', format: n0 }, series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: res.map((x, i) => [i, 100 * x]), color: C1, width: 2 }] });
      f.out.innerHTML = `<span>Beta from levels: <b>${n3(L.B)}</b> (reported error ${n3(L.se)})</span><span>Beta from changes: <b>${n3(D.B)}</b> (${n3(D.se)})</span><span>Autocorrelation of level errors: <b>${n2(ac)}</b></span>`;
      explain(f.calc, [
        ['Levels: errors are related from one day to the next; estimates remain unbiased, but are inefficient, and the reported standard error is much too small.', null],
        ['Changes: a deviation of today is treated as permanent, though it may disappear again.', null],
        ['Compromise: error with persistence between both:', T`y_t = \alpha + \beta x_t + \varepsilon_t,\quad \varepsilon_t = \rho\varepsilon_{t-1} + \nu_t`],
        ['ρ = 0: levels are right. ρ = 1: changes are right.', null],
      ]);
    }
    upd();
  }

  function vizPca(root) {
    const f = frame(root, 'Hedging with principal components', 'Position: 100 million 10-year bond, DV01 0.082. Hedge with 5 and 30-year bonds (DV01 0.045 and 0.165) against level and slope.');
    const L = [6.0, 5.8, 5.0], S0 = [-2.0, 0.4, 2.4];
    const a = slider(f.ctr, { label: 'Level: movement of 10 years (bp)', min: 3, max: 9, step: 0.1, value: 5.8, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Slope: movement of 10 years (bp)', min: -2, max: 2.5, step: 0.1, value: 0.4, format: n1 }, upd);
    function upd() {
      const D = [0.045, 0.082, 0.165], l = [L[0], a.value, L[2]], s = [S0[0], b.value, S0[2]], det = l[0] * s[2] - l[2] * s[0], w1 = (l[1] * s[2] - l[2] * s[1]) / det, w2 = (l[0] * s[1] - l[1] * s[0]) / det, F1 = 100 * D[1] / D[0] * w1, F2 = 100 * D[1] / D[2] * w2;
      f.plot.innerHTML = table(['', '5 years', '10 years', '30 years'], [['Component 1 (level), bp', ...l.map(n1)], ['Component 2 (slope), bp', ...s.map(n1)], ['Position (million)', s1(-F1), '+100.0', s1(-F2)], ['Position DV01 (thousand)', s1(-F1 * D[0] * 10), s1(82), s1(-F2 * D[2] * 10)]], [2]);
      f.out.innerHTML = `<span>DV01 distribution: 5 years <b>${p0(w1)}</b>, 30 years <b>${p0(w2)}</b>, together <b>${p0(w1 + w2)}</b></span>`;
      explain(f.calc, [
        ['Neither component may change the value. With h as shares of the DV01 of the position:', T`\begin{aligned} ${F(l[0], 1)}\,h_5 + ${F(l[2], 1)}\,h_{30} &= ${F(l[1], 1)}\\ ${FP(s[0], 1)}\,h_5 + ${F(s[2], 1)}\,h_{30} &= ${F(s[1], 1)}\end{aligned}`],
        ['Solution:', T`h_5 = ${F(w1, 3)},\quad h_{30} = ${F(w2, 3)}`],
        ['Amounts:', T`F_5 = 100\cdot\frac{0.082}{0.045}\cdot ${F(w1, 3)} = ${F(F1, 1)},\quad F_{30} = 100\cdot\frac{0.082}{0.165}\cdot ${F(w2, 3)} = ${F(F2, 1)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/reghedge', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 10',
    title: 'Empirical Approaches to Risk Metrics and Hedging',
    lead: 'A DV01 hedge makes a silent assumption: both yields always change by the same amount. Reality is easily checked by drawing a cloud of points and a line through it. The slope of this line is the correction every hedge needs, and the scatter around it is the risk that no hedge removes.',
    tex: T`F^R = F^N\,\frac{DV01^N}{DV01^R}\,\htmlClass{c-beta}{\hat\beta}\qquad \text{residual risk} = F^N\,DV01^N\,\htmlClass{c-prem}{\hat\sigma_\varepsilon}`,
    legend: [['c-beta', 'regression slope: the hedge adjustment factor'], ['c-prem', 'scatter around the line']],
    story: [
      ['rh-dv', '<path d="M12 48 L100 12" stroke="currentColor" stroke-width="5"/><path d="M12 54 L100 34" stroke="var(--hero-accent)" stroke-width="5"/><path d="M100 14 V32" stroke="currentColor" stroke-width="3" stroke-dasharray="4 3"/>', 'DV01-neutral hedges', 'The silent assumption'],
      ['rh-reg', '<path d="M10 52 L108 12" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="26" cy="38" r="4" fill="currentColor"/><circle cx="38" cy="48" r="4" fill="currentColor"/><circle cx="52" cy="28" r="4" fill="currentColor"/><circle cx="66" cy="36" r="4" fill="currentColor"/><circle cx="80" cy="16" r="4" fill="currentColor"/><circle cx="94" cy="26" r="4" fill="currentColor"/>', 'Regression hedge', 'The slope corrects'],
      ['rh-two', '<rect x="14" y="26" width="22" height="28" fill="var(--hero-accent)"/><rect x="50" y="10" width="22" height="44" fill="currentColor"/><rect x="86" y="18" width="22" height="36" fill="var(--hero-accent)"/>', 'Two variables', 'From both sides'],
      ['rh-pca', '<path d="M10 20 H110" stroke="var(--hero-accent)" stroke-width="6"/><path d="M10 50 L110 34" stroke="currentColor" stroke-width="5"/>', 'PCA', 'One analysis for all bonds'],
    ],
    secs: [
      ['rh-theory', '0. Theory', 'Hedges from data', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>DV01-neutral</b><p>Equal value change per basis point on both sides.</p></div>
<div><b>Nominal yield</b><p>Real yield plus compensation for inflation.</p></div>
<div><b>TIPS</b><p>US government bonds with inflation-linked principal.</p></div>
<div><b>Regression beta</b><p>Average change of one yield per basis point of the other.</p></div>
<div><b>Standard error of the regression</b><p>Typical distance from the line, in basis points.</p></div>
<div><b>R²</b><p>Explained share of variance.</p></div>
<div><b>Relative value trade</b><p>Bet on the difference between two yields.</p></div>
<div><b>In sample, out of sample</b><p>Period of the estimate, and afterwards.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Louis Ederington showed in 1979 that the best hedge with futures is the slope of a regression. Bruce Tuckman, who has worked on trading desks for decades, made regression and principal components the standard tools for interest rate hedges in his textbook. The US Treasury has issued inflation-linked bonds since 1997. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: minimise the variance</h3>
<p>The regression line is the one with the smallest squared errors. A hedge in the ratio of its slope therefore has the smallest variance of all possible hedges with this instrument, at least for the period examined.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The relation remains stable.</b> Beta changes with the economic situation; hedges must be re-estimated.</p>
<p><b>2. Errors are independent and uncorrelated with the explanatory variable.</b></p>
<p><b>3. Small changes in rates,</b> so that DV01 is sufficient without convexity.</p>
</div>`],
      ['rh-dv', '1. DV01-neutral hedges', 'The silent assumption', T`
<p>A DV01-neutral position in two bonds earns nothing if both yields change <b>by the same number of basis points</b>. It loses when</p>
<ul><li>one yield generally reacts more strongly (beta different from one),</li><li>the yields develop independently of each other for a while (scatter).</li></ul>
<p>Example: nominal yields contain inflation expectations, real yields do not. If inflation fears rise, only the nominal yield rises.</p>
<viz vizReg>`],
      ['rh-reg', '2. Regression hedge', 'The slope corrects', T`
<table class="t"><thead><tr><th>Figure from the regression</th><th>Meaning for the hedge</th></tr></thead><tbody>
<tr><td>β̂</td><td>adjustment factor on the DV01 hedge</td></tr>
<tr><td>Standard error of β̂</td><td>uncertainty of the hedge ratio</td></tr>
<tr><td>Standard error of the regression σ̂</td><td>remaining daily risk in bp, times DV01 in money</td></tr>
<tr><td>R²</td><td>share of the fluctuation removed; for a single explanatory variable the squared correlation</td></tr>
<tr><td>α̂</td><td>should be close to zero: no trend without a reason</td></tr>
</tbody></table>
<viz vizLev>`],
      ['rh-two', '3. Two variables', 'From both sides', T`
<deal dealSw>
<viz vizTwo>
<p>The betas say how the DV01 is distributed over the two instruments. Their sum is mostly close to one; if it is below, less total DV01 is needed.</p>`],
      ['rh-pca', '4. PCA', 'One analysis for all bonds', T`
<table class="t"><thead><tr><th></th><th>Regression</th><th>Principal components</th></tr></thead><tbody>
<tr><td>Question</td><td>What hedges precisely this bond best?</td><td>How do all rates move together?</td></tr>
<tr><td>Effort</td><td>new regression for each position</td><td>once for the whole curve</td></tr>
<tr><td>Result</td><td>hedge with minimum variance</td><td>protection against the two or three main movements</td></tr>
</tbody></table>
<viz vizPca>
<p>Method and typical components: <a href="#/frm1vrm/nonparallel">Non-parallel shifts</a>. The newer version of this topic with reverse regression and stability: <a href="#/frm2mr/reghedge4">Regression hedging and PCA (new edition)</a>.</p>`],
      ['rh-prac', 'In practice', 'A break-even inflation trade', T`
<ol class="steps">
<li><b>Opinion</b><span class="who">trader</span><p>Inflation expectations of 1.9% are too low.</p></li>
<li><b>Structure</b><span class="who">trader</span><p>Buy inflation-linked bond, sell nominal bond.</p></li>
<li><b>Look at the cloud</b><span class="who">quant</span><p>220 days: β = 1.15 ± 0.05.</p></li>
<li><b>Check stability</b><span class="who">quant</span><p>Rolling 60-day beta between 0.7 and 1.4.</p></li>
<li><b>Set amounts</b><span class="who">trader</span><p>97.5 instead of 84.8 million inflation-linked.</p></li>
<li><b>State the risk</b><span class="who">risk manager</span><p>3.5 bp · 78,000 = 273,000 a day: this is the real bet.</p></li>
<li><b>Watch both legs</b><span class="who">trader</span><p>Liquidity and financing of the linked bond.</p></li>
<li><b>Estimate again</b><span class="who">quant</span><p>Monthly, and after each surprise from the central bank.</p></li>
</ol>`],
    ],
    deals: { dealSw: { w: 740, h: 270, aria: 'Hedging a 20-year swap with 10 and 30-year swaps', nodes: { C: { x: 95, y: 135, label: 'Customer', sub: 'pays fixed, 20 years', kind: 'mkt', w: 150 }, M: { x: 380, y: 135, label: 'Market maker', sub: 'wants no rate risk', kind: 'me', w: 150 }, A: { x: 645, y: 60, label: '10-year swap', sub: 'pays fixed', kind: 'bank', w: 140 }, B: { x: 645, y: 210, label: '30-year swap', sub: 'pays fixed', kind: 'bank', w: 140 } }, edges: [{ from: 'C', to: 'M', label: 'fixed', color: 'c1' }, { from: 'M', to: 'A', label: '', color: 'c2' }, { from: 'M', to: 'B', label: '', color: 'c2' }], caption: '20-year swaps are less liquid than 10 and 30-year ones. The market maker hedges with the neighbours in proportions given by a regression with two variables.' } },
    viz: { vizReg, vizLev, vizTwo, vizPca },
    qa: [
      ['What are the drawbacks of a DV01-neutral hedge?', 'It protects only if both yields change by the same number of basis points. Empirically one yield may react more or less strongly to the other, and there is scatter around the average relation. For example nominal yields change with inflation expectations while real ones do not. The DV01 hedge leaves a systematic risk that a regression would have removed.', ['parallel movement assumed', 'beta ≠ 1', 'scatter']],
      ['Describe a regression hedge and its advantages.', 'One regresses the changes in the yield of the bond to be hedged on those of the hedging instrument. The slope beta is multiplied by the DV01-neutral amount. The hedge minimises the variance of profit and loss in the sample, and the regression in addition provides an estimate of the remaining risk: standard error of the regression times DV01.', ['β as factor', 'minimum variance', 'residual risk quantified']],
      ['How is a two-variable regression hedge calculated?', 'One regresses the yield changes of the position on those of two instruments, for example 20-year swaps on 10 and 30-year ones. Each coefficient gives the share of the position’s DV01 to be hedged with this instrument; the face amount is this share times the ratio of DV01s. The hedge also protects against changes in slope and curvature between the maturities.', ['two betas', 'shares of DV01', 'curve risk too']],
      ['Compare level and change regressions.', 'With levels, errors are usually strongly autocorrelated, so the estimate is unbiased but inefficient, and standard errors are too small. With changes, errors are closer to independent, but one treats each deviation as permanent and ignores the tendency to return. A middle way models the error with a persistence parameter between zero and one.', ['levels: autocorrelation', 'changes: no return', 'ρ between']],
      ['How is PCA used for hedging portfolios?', 'PCA finds a few uncorrelated movement patterns of the yield curve that explain nearly all fluctuation. One chooses hedge amounts so that the total value does not change with the first two or three components. For each component one needs one instrument. Unlike regressions, one analysis serves for all positions.', ['level, slope, curvature', 'one equation per component', 'for all positions']],
    ],
    probs: [
      ['Regression hedge (3 points)', 'Sold: 100 million nominal bond, DV01 0.078. Bought: linked bond, DV01 0.092. β = 1.15. Amounts for DV01 and regression hedge?', [
        ['DV01', T`$$100\cdot\tfrac{0.078}{0.092} = 84.8\ \text{million}$$`],
        ['Regression', T`$$84.8\cdot 1.15 = 97.5\ \text{million}$$`]]],
      ['Residual risk (2 points)', 'Standard error of the regression 3.5 bp a day. Daily standard deviation of the hedged position? For ten days?', [
        ['Day', T`$$100\text{m}\cdot\tfrac{0.078}{100}\cdot 3.5 = 273{,}000$$`],
        ['Ten days', T`$$863{,}000$$`]]],
      ['Two instruments (4 points)', 'Received fixed: 100 million 20 years (DV01 0.130). Betas 0.28 (10 years, DV01 0.082) and 0.71 (30 years, 0.168). Amounts? Compare total DV01.', [
        ['10 years', T`$$100\cdot 0.28\cdot\tfrac{0.130}{0.082} = 44.4\ \text{million}$$`],
        ['30 years', T`$$100\cdot 0.71\cdot\tfrac{0.130}{0.168} = 54.9\ \text{million}$$`],
        ['DV01', T`$$36{,}400 + 92{,}300 = 128{,}700\ \text{against } 130{,}000$$`]]],
      ['R² (2 points)', 'Daily volatility of the unhedged nominal yield is 6.7 bp, standard error of the regression 3.5 bp. R² and correlation?', [
        ['R²', T`$$1 - \tfrac{12.25}{44.89} = 72.7\%$$`],
        ['Correlation', T`$$0.853$$`]]],
      ['PCA hedge (4 points)', 'Movement per component in bp: level 6.0 / 5.8 / 5.0; slope −2.0 / 0.4 / 2.4 (5, 10, 30 years). Shares h₅ and h₃₀ to hedge the 10-year bond?', [
        ['Equations', T`$$6h_5 + 5h_{30} = 5.8;\quad -2h_5 + 2.4h_{30} = 0.4$$`],
        ['Solution', T`$$h_5 = \tfrac{11.92}{24.4} = 0.489;\quad h_{30} = \tfrac{14}{24.4} = 0.574$$`]]],
    ],
    vignette: '<p><b>Case.</b> Trader Benedetti has bought 50 million of an Italian ten-year bond (DV01 0.085 per 100) and wants to hedge by selling German ten-year bonds (DV01 0.090). A regression of daily yield changes (Italy on Germany) for the last year yields β = 0.62, R² = 0.21, standard error of the regression 5.8 bp, standard error of beta 0.09. In the two previous years beta was 1.05 and 0.98.</p>',
    mcq: [
      ['Case: the regression hedge requires selling German bonds of about:', ['29.3 million', '47.2 million', '50.0 million', '76.2 million'], 0, '50 · 0.085/0.090 · 0.62. Without beta one would obtain 47.2, the DV01 hedge.'],
      ['Case: the daily standard deviation of the hedged position is about:', ['246,500', '26,100', '493,000', '42,500'], 0, '50 million · 0.085/100 = 42,500 per basis point, times 5.8.'],
      ['Case: R² of 0.21 means that:', ['the hedge removes only a small part of the fluctuation', 'the hedge is excellent', 'beta is insignificant', 'the yields have a correlation of 0.21'], 0, 'Four fifths of the variance is Italian spread risk. The correlation is √0.21 = 0.46.'],
      ['Case: the most important reservation about the hedge ratio is:', ['the instability of beta over time', 'that beta is not zero', 'the low DV01', 'the number of days'], 0, 'With 1.05 earlier and 0.62 now, the relation evidently depends on whether there is stress on Italian bonds.'],
      ['A DV01-neutral hedge is optimal if:', ['beta equals one', 'R² is zero', 'beta equals zero', 'both have the same coupon'], 0, 'Then both yields on average change by the same number of basis points.'],
      ['The regression hedge minimises:', ['the variance of the hedged position in the sample', 'the costs', 'the DV01', 'beta'], 0, 'Least squares minimises exactly the squares of what remains.'],
      ['In a two-variable hedge the betas are 0.30 and 0.65. The hedge has a total DV01 of:', ['95% of that of the position', '100%', '35%', '195%'], 0, 'They are the shares of DV01 for each instrument.'],
      ['Errors of a regression of yield levels are strongly autocorrelated. The consequence is:', ['reported standard errors are too small', 'the estimate is biased', 'R² is zero', 'beta is one'], 0, 'The effective number of independent observations is much smaller than the number of days.'],
      ['Compared with regressions, PCA has the advantage that:', ['one analysis serves for hedging all positions on the curve', 'the variance of a single bond is minimised', 'no data are needed', 'it is stable for all times'], 0, 'For a single specific bond the regression is by definition better in the sample.'],
      ['To hedge against level and slope one needs at least:', ['two instruments', 'one', 'three', 'none'], 0, 'One equation per component, one unknown amount per equation.'],
      ['The trader sells a nominal bond and buys an inflation-linked one. They gain if:', ['expected inflation rises', 'expected inflation falls', 'both yields rise equally', 'nothing happens'], 0, 'Then the nominal yield rises relative to the real one, and the bond sold loses value.'],
      ['Standard error of the regression is 2 bp, DV01 of the position 150,000. This means:', ['the hedged position fluctuates by about 300,000 a day', 'the loss is at most 300,000', 'the hedge costs 300,000', 'beta fluctuates by 2'], 0, 'It is one standard deviation, not an upper limit.'],
    ],
    sum: {
      formulas: [['DV01 hedge', T`$F^N\tfrac{DV01^N}{DV01^R}$`, 'β = 1'], ['regression hedge', T`$F^N\tfrac{DV01^N}{DV01^R}\hat\beta$`, ''], ['residual risk', T`$F^N\,DV01^N\,\hat\sigma$`, 'σ̂ in bp'], ['R²', T`$1-\hat\sigma_\varepsilon^2/\sigma_y^2$`, 'one variable: ρ²']],
      mistakes: [['Dividing by beta.', 'Multiply, if the hedged yield is the dependent variable.'], ['High R² in the past = good hedge tomorrow.', 'Relations change.'], ['Residual risk = zero.', 'Scatter remains.'], ['Level regression with small standard errors believed.', 'Autocorrelated errors.']],
      terms: [['break-even inflation', 'nominal minus real yield'], ['least squares', 'method of the smallest squared errors'], ['face amount', 'principal of the bond'], ['real rate', 'interest after inflation'], ['minimum variance', 'smallest possible fluctuation']],
      goals: [['Drawbacks of the DV01 hedge', '<a href="#rh-dv">Part 1</a>, T1'], ['Regression hedge, beta, amount', '<a href="#rh-reg">Part 2</a>, T2, T4, P1, P2, P4'], ['Two-variable hedge', '<a href="#rh-two">Part 3</a>, T3, P3'], ['PCA', '<a href="#rh-pca">Part 4</a>, T5, P5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/copulas">Financial Correlation Modelling</a>. Next: <a href="#/frm2mr/termscience">The Science of Term Structure Models</a>.',
    },
    defs: { FN: ['Face amount of the position to be hedged', ''], FR: ['Face amount of the hedging bond', ''], DN: ['DV01 of the position per 100', ''], DR: ['DV01 of the hedging bond per 100', ''], b: ['Estimated slope', 'Hedge adjustment factor.'], s: ['Standard error of the regression', 'In basis points.'], y: ['Change in yield', ''], e: ['Error', ''], r: ['Persistence of the error', ''] },
    symbols: [['F^R', 'FR'], ['F^N', 'FN'], ['DV01^N', 'DN'], ['DV01^R', 'DR'], [T`\hat\beta`, 'b'], [T`\hat\sigma_\varepsilon`, 's'], [T`\varepsilon`, 'e']],
    terms: [['market maker', 'Trader who constantly quotes prices.'], ['basis points', 'Hundredths of a percentage point.'], ['autocorrelated', 'Related to its own previous values.']],
  });
})();
