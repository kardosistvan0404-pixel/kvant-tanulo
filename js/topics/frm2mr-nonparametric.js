/* FRM Part II · Market Risk · Non-Parametric Approaches
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const gen = (sd, n, hi = 2.2) => { const R = rng(sd), L = [], S = []; let v = 1; for (let i = 0; i < n; i++) { v = i > n * 0.7 && i < n * 0.9 ? v + 0.25 * (hi - v) : v + 0.08 * (0.9 - v); S.push(v); L.push(v * normal(R)); } return { L, S }; };
  const wvar = (L, w, a) => { const Z = L.map((x, i) => [x, w[i]]).sort((p, q) => q[0] - p[0]); let s = 0; for (const z of Z) { s += z[1]; if (s > 1 - a + 1e-12) return z[0]; } return Z[Z.length - 1][0]; };
  function vizBoot(root) {
    const f = frame(root, 'Bootstrap: a distribution for the VaR', 'Original sample of losses; 600 new samples of equal size are drawn from it with replacement.');
    let k = 'VaR', sd = 2; ['VaR', 'ES'].forEach(n => button(f, n, () => { k = n; upd(); })); button(f, 'New original sample', () => { sd++; upd(); });
    const n = slider(f.ctr, { label: 'Observations', min: 50, max: 1000, step: 50, value: 500, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    function upd() {
      const R = rng(sd), L = Array.from({ length: n.value }, () => normal(R)), m = Math.max(1, Math.round((1 - a.value) * n.value)), g = X => { const s = X.slice().sort((x, y) => y - x); return k === 'VaR' ? s[m] : mean(s.slice(0, m)); }, o = g(L), B = Array.from({ length: 600 }, () => g(L.map(() => L[Math.floor(R() * n.value)]))).sort((x, y) => x - y), lo = B[30], hi = B[569], H = hist(B, Math.min(B[0], 0.8), Math.max(B[599], 2.6), 40);
      draw(f.plot, { height: 200, x: { domain: [Math.min(B[0], 0.8), Math.max(B[599], 2.6)], label: k + ' of the resamples', format: n1 }, y: { domain: [0, H.max * 1.12], label: 'Frequency', format: n1 }, series: [{ type: 'area', data: H.pts, color: C1 }, { type: 'vline', value: o, color: C2 }, { type: 'vline', value: lo, color: MUTED }, { type: 'vline', value: hi, color: MUTED }] });
      f.out.innerHTML = `<span>Original: <b>${n3(o)}</b></span><span>Average of the resamples: <b>${n3(mean(B))}</b></span><span>90% interval: <b>${n2(lo)}</b> to <b>${n2(hi)}</b></span>`;
      explain(f.calc, [
        ['Each resample contains some observations several times and others not at all; on average 63% of the originals appear:', T`1 - \left(1 - \tfrac{1}{n}\right)^n \approx 1 - e^{-1}`],
        ['The 5% and 95% points of the 600 results form the interval. The histogram for VaR looks jagged, since only values from the sample can appear; for ES it is smooth.', null],
      ]);
    }
    upd();
  }

  function vizAge(root) {
    const f = frame(root, 'Age weighting', '250 losses; the big losses of the last weeks count more.');
    const l = slider(f.ctr, { label: 'Decay factor λ', min: 0.95, max: 1, step: 0.001, value: 0.98, format: n3 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const D = [[-4, 0], [6.8, 4], [5.9, 21], [5.2, 9], [4.6, 118], [4.3, 40], [4.1, 201], [3.9, 14]], R = rng(9), rest = Array.from({ length: 250 }, (_, i) => i + 1).filter(i => !D.slice(1).some(d => d[1] === i)).map(i => [Math.min(3.8, Math.abs(normal(R)) * 1.4 * (R() < 0.5 ? -1 : 1)), i]), Z = D.slice(1).concat(rest).sort((p, q) => q[0] - p[0]);
    function upd() {
      const w = i => l.value > 0.9999 ? 1 / 250 : l.value ** (i - 1) * (1 - l.value) / (1 - l.value ** 250), row = []; let s = 0, V = null; Z.forEach((z, i) => { s += w(z[1]); if (i < 9) row.push([n1(z[0]), n0(z[1]), p2(w(z[1])), p2(s)]); if (V === null && s > 1 - a.value) V = z[0]; }); const eq = Z[Math.round((1 - a.value) * 250)][0];
      f.plot.innerHTML = table(['Loss', 'Days ago', 'Weight', 'Cumulative'], row);
      f.out.innerHTML = `<span>VaR, age-weighted: <b>${n1(V)}</b></span><span>VaR, equal weights (0.40% each): <b>${n1(eq)}</b></span>`;
      explain(f.calc, [
        ['Weight of an observation i days old:', T`w(i) = \frac{\lambda^{i-1}(1-\lambda)}{1-\lambda^n}`],
        ['For the largest loss, four days ago:', T`w(4) = ${P(w(4), 2)}`],
        [`Go down the list until the cumulative weight exceeds ${p0(1 - a.value)}. With λ = 1 one obtains ordinary historical simulation.`, null],
      ]);
    }
    upd();
  }

  function vizFil(root) {
    const f = frame(root, 'Volatility weighting', 'Losses with a turbulent period near the end. Each loss is rescaled to today’s volatility.');
    let sd = 4; button(f, 'New path', () => { sd++; upd(); });
    const v = slider(f.ctr, { label: 'Volatility today (long-run average 1)', min: 0.5, max: 3, step: 0.1, value: 2, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Confidence level', min: 0.9, max: 0.99, step: 0.01, value: 0.99, format: p0 }, upd);
    function upd() {
      const { L, S } = gen(sd, 500), X = L.map((x, i) => x * v.value / S[i]), k = Math.round((1 - a.value) * 500), q = A => A.slice().sort((x, y) => y - x)[k], h = Math.max(...X.map(Math.abs), 6);
      draw(f.plot, { height: 210, x: { domain: [0, 500], label: 'Day', format: n0 }, y: { domain: [-h, h], label: 'Loss', format: n0 }, legend: [{ label: 'rescaled', color: C2 }, { label: 'original', color: C1 }], series: [{ type: 'line', data: X.map((x, i) => [i, x]), color: C2, width: 1 }, { type: 'line', data: L.map((x, i) => [i, x]), color: C1, width: 1.4 }, { type: 'hline', value: q(X), color: C2 }, { type: 'hline', value: q(L), color: C1 }] });
      f.out.innerHTML = `<span>VaR unweighted: <b>${n2(q(L))}</b></span><span>VaR rescaled: <b>${n2(q(X))}</b></span><span>Largest original loss: <b>${n2(Math.max(...L))}</b></span>`;
      explain(f.calc, [
        ['Rescaling:', T`r^*_{t} = \frac{\sigma_{\text{today}}}{\sigma_t}\,r_t;\quad \text{e.g. day 100: } \frac{${F(v.value, 1)}}{${F(S[100], 2)}}\cdot ${FP(L[100], 2)} = ${F(X[100], 2)}`],
        ['The VaR reacts immediately to today’s volatility and may exceed the largest loss ever observed. With equal weights this is impossible.', null],
      ]);
    }
    upd();
  }

  function vizFhs(root) {
    const f = frame(root, 'Filtered historical simulation', 'GARCH(1,1) gives today’s volatility and its path; shocks are drawn from the standardised past.');
    const v0 = slider(f.ctr, { label: 'Volatility today (daily, %)', min: 0.5, max: 3, step: 0.1, value: 1.8, format: n1 }, upd);
    const h = slider(f.ctr, { label: 'Horizon (days)', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const R0 = rng(77), Zs = Array.from({ length: 500 }, () => { const z = normal(R0); return z * (R0() < 0.08 ? 2.1 : 0.86); }), al = 0.08, be = 0.9, vL = 1.1 ** 2, om = (1 - al - be) * vL;
    function upd() {
      const R = rng(5), P0 = [], out = []; for (let j = 0; j < 2000; j++) { let v = v0.value ** 2, s = 0; const p = [[0, 0]]; for (let t = 1; t <= h.value; t++) { const x = Math.sqrt(v) * Zs[Math.floor(R() * 500)]; s += x; v = om + al * x * x + be * v; if (j < 40) p.push([t, s]); } if (j < 40) P0.push(p); out.push(-s); } out.sort((a, b) => b - a); const V = out[20], N = 2.326 * v0.value * Math.sqrt(h.value), M = Math.max(...P0.flat().map(p => Math.abs(p[1])), V) * 1.1;
      draw(f.plot, { height: 220, x: { domain: [0, h.value], label: 'Day', format: n0 }, y: { domain: [-M, M], label: 'Cumulative return (%)', format: n0 }, series: [...P0.map(p => ({ type: 'line', data: p, color: C1, width: 1 })), { type: 'hline', value: -V, color: C2 }] });
      f.out.innerHTML = `<span>99% VaR after ${n0(h.value)} days: <b>${n1(V)}%</b></span><span>99% ES: <b>${n1(mean(out.slice(0, 20)))}%</b></span><span>Normal with √t: <b>${n1(N)}%</b></span>`;
      explain(f.calc, [
        ['1. Estimate GARCH and divide each past return by its volatility of that day: standardised shocks.', null],
        ['2. Draw a shock z, multiply by today’s volatility, update the variance:', T`\sigma^2_{t+1} = ${F(om, 4)} + 0.08\,r_t^2 + 0.90\,\sigma_t^2`],
        [`3. Repeat for ${n0(h.value)} days and for 2,000 paths; 4. take the 21st largest loss. ${v0.value > 1.1 ? 'Volatility today lies above its average and tends to fall back.' : 'Volatility today lies below average and tends to rise.'}`, null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/nonparametric', level: 'F2',
    kicker: 'FRM Part II · Market Risk · Chapter 2',
    title: 'Non-Parametric Approaches',
    lead: 'Historical simulation is popular because it is easily explained: what happened might happen again. Its weakness is just as simple: it treats a calm Tuesday two years ago like yesterday’s crash. This chapter shows how to repair it without giving up its advantages.',
    tex: T`r^*_{t} = \frac{\htmlClass{c-beta}{\sigma_{today}}}{\sigma_{t}}\,r_t\qquad w(i) = \frac{\htmlClass{c-prem}{\lambda}^{i-1}(1-\htmlClass{c-prem}{\lambda})}{1-\htmlClass{c-prem}{\lambda}^{n}}`,
    legend: [['c-beta', 'volatility today'], ['c-prem', 'decay factor of age weights']],
    story: [
      ['nn-boot', '<circle cx="30" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="28" r="4" fill="currentColor"/><circle cx="36" cy="26" r="4" fill="var(--hero-accent)"/><circle cx="30" cy="40" r="4" fill="currentColor"/><path d="M56 32 H78 M70 24 L79 32 L70 40" stroke="currentColor" stroke-width="4" fill="none"/><circle cx="92" cy="20" r="5" fill="var(--hero-accent)"/><circle cx="104" cy="32" r="5" fill="var(--hero-accent)"/><circle cx="92" cy="44" r="5" fill="currentColor"/>', 'Bootstrap', 'Drawing again and again'],
      ['nn-wei', '<path d="M14 54 V48 M28 54 V44 M42 54 V38 M56 54 V30 M70 54 V20 M84 54 V10" stroke="currentColor" stroke-width="8"/><path d="M102 54 V6" stroke="var(--hero-accent)" stroke-width="9"/>', 'Weighted simulation', 'What is more relevant?'],
      ['nn-fhs', '<path d="M12 32 L24 26 L36 40 L48 20 L60 34 L76 8 M60 34 L76 56 M60 34 L88 30" fill="none" stroke="currentColor" stroke-width="4"/><path d="M76 8 L108 4 M76 56 L108 60 M88 30 L108 32" stroke="var(--hero-accent)" stroke-width="4"/>', 'Filtered simulation', 'GARCH plus history'],
      ['nn-adv', '<path d="M60 10 V54 M30 20 H90" stroke="currentColor" stroke-width="5"/><path d="M18 40 L30 20 L42 40 Z" fill="var(--hero-accent)"/><path d="M78 40 L90 20 L102 40 Z" fill="none" stroke="currentColor" stroke-width="4"/>', 'Advantages', 'And limits'],
    ],
    secs: [
      ['nn-theory', '0. Theory', 'Let the data speak, but not all equally loudly', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Basic HS</b><p>Equal weight 1/n for n days, afterwards zero.</p></div>
<div><b>Resample</b><p>New sample drawn from the old one with replacement.</p></div>
<div><b>Kernel density</b><p>Smooth curve instead of a histogram.</p></div>
<div><b>Order statistics</b><p>Distribution of the k-th largest value.</p></div>
<div><b>Ghost effect</b><p>VaR drops for no reason when an old loss leaves the window.</p></div>
<div><b>Semi-parametric</b><p>Model for volatility, history for shocks.</p></div>
<div><b>Standardised shock</b><p>Return divided by its volatility at the time.</p></div>
<div><b>iid</b><p>Independent and identically distributed.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Bradley Efron of Stanford invented the bootstrap in 1979; the name alludes to Baron Munchausen pulling himself out of the swamp. In 1998 several improvements of historical simulation appeared almost at once: age weights by Boudoukh, Richardson and Whitelaw, volatility weights by Hull and White, and filtered simulation by Barone-Adesi and colleagues. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: rescale history to today</h3>
<p>If markets are twice as nervous today as on average, yesterday’s returns are too small to serve as examples. One divides by the volatility of the time and multiplies by today’s: the form of the distribution comes from history, its width from the present.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The form of the distribution remains the same,</b> only its scale changes.</p>
<p><b>2. Bootstrap: observations are independent.</b> For dependent data one must draw blocks or filter first.</p>
<p><b>3. The sample contains something like the future.</b> A currency peg without a single movement in the data gives a VaR of zero, until it breaks.</p>
</div>`],
      ['nn-boot', '1. Bootstrap', 'Drawing again and again', T`
<viz vizBoot>
<table class="t"><thead><tr><th>Way to more information from the same data</th><th>What it brings</th></tr></thead><tbody>
<tr><td>Bootstrap</td><td>better point estimate and an interval</td></tr>
<tr><td>Order statistics</td><td>interval from the theoretical distribution of the k-th largest loss; similar results</td></tr>
<tr><td>Density estimation (kernel)</td><td>smooth curve: VaR for any confidence level, not only for multiples of 1/n</td></tr>
</tbody></table>
<p>Example: with 100 observations basic HS gives a 95% VaR (6th largest loss) and a 96% VaR, but nothing for 95.5%. If the tops of the histogram bars are connected, any level can be read.</p>`],
      ['nn-wei', '2. Weighted simulation', 'What is more relevant?', T`
<viz vizAge>
<viz vizFil>
<table class="t"><thead><tr><th>Method</th><th>What is adjusted</th><th>Advantage</th></tr></thead><tbody>
<tr><td>Age-weighted</td><td>probability of observations</td><td>reacts to large losses, reduces ghost effects; basic HS as special case</td></tr>
<tr><td>Volatility-weighted</td><td>size of the returns</td><td>considers today’s volatility, estimates may exceed historical losses</td></tr>
<tr><td>Correlation-weighted</td><td>returns of several assets together, via the covariance matrix</td><td>considers present correlations as well; most demanding</td></tr>
</tbody></table>`],
      ['nn-fhs', '3. Filtered simulation', 'GARCH plus history', T`
<viz vizFhs>
<p>Estimating GARCH: <a href="#/frm1vrm/volatility">Measuring and monitoring volatility</a>.</p>`],
      ['nn-adv', '4. Advantages', 'And limits', T`
<table class="t"><thead><tr><th>Advantages</th><th>Disadvantages</th></tr></thead><tbody>
<tr><td>Simple to understand and to communicate</td><td>completely dependent on the historical period</td></tr>
<tr><td>No assumption of normality; heavy tails and skewness included</td><td>calm period: too low; turbulent period: too high</td></tr>
<tr><td>No covariance matrix, suitable for many instruments</td><td>slow to react to lasting changes, e.g. of an exchange rate regime</td></tr>
<tr><td>Data often available</td><td>ghost effects</td></tr>
<tr><td>Easily improved by weighting</td><td>basic HS never goes beyond the largest loss of the sample</td></tr>
</tbody></table>
<p>How long should the period be? Long for precise tail estimates, short for up-to-dateness. New markets often have no long history at all.</p>`],
      ['nn-prac', 'In practice', 'Moving a trading desk to filtered simulation', T`
<ol class="steps">
<li><b>Find the reason</b><span class="who">validation</span><p>Nine exceptions in three weeks: basic HS reacted too slowly.</p></li>
<li><b>Estimate volatility models</b><span class="who">quant</span><p>GARCH or exponential weights for 400 risk factors.</p></li>
<li><b>Check residuals</b><span class="who">quant</span><p>Do standardised shocks still show clusters?</p></li>
<li><b>Keep days together</b><span class="who">quant</span><p>Draw all factors of the same day at once, so that correlation is preserved.</p></li>
<li><b>Revalue</b><span class="who">systems</span><p>Portfolio with 1,000 rescaled scenarios.</p></li>
<li><b>Compare in parallel</b><span class="who">validation</span><p>Six months old and new method side by side.</p></li>
<li><b>Discuss side effects</b><span class="who">risk manager</span><p>VaR fluctuates more: limits must take it into account.</p></li>
<li><b>Introduce</b><span class="who">risk committee</span><p>With stressed VaR as a floor.</p></li>
</ol>`],
    ],
    viz: { vizBoot, vizAge, vizFil, vizFhs },
    qa: [
      ['Explain how the bootstrap is used for historical simulation.', 'From the original sample one draws many new samples of the same size with replacement and estimates VaR or ES in each. The average of these estimates is often more accurate than the single raw one, and their distribution gives a confidence interval directly. The procedure assumes independent observations.', ['with replacement', 'average', 'interval from percentiles']],
      ['What problems does equal weighting in basic historical simulation cause?', 'Every observation within the window has the same weight regardless of age and market condition, and suddenly weight zero afterwards. Therefore the VaR reacts slowly to a rise in risk, falls without reason when an old loss leaves the window, and ignores that volatility changes over time or seasonally.', ['slow reaction', 'ghost effect', 'not iid']],
      ['Compare age-weighted and volatility-weighted simulation.', 'Age weighting changes the probabilities: recent observations count more, with exponentially falling weights. Volatility weighting changes the returns themselves by multiplying them with the ratio of today’s to former volatility. The second approach reacts directly to market conditions, uses the whole sample, and can give losses larger than any observed one.', ['probabilities / sizes', 'λ', 'beyond the historical maximum']],
      ['Describe filtered historical simulation.', 'One fits a volatility model such as GARCH to the returns and divides each return by the volatility of the day. From these standardised shocks one draws at random, scales them with the current volatility, updates it, and so simulates paths over several days. This combines the flexibility of simulation without a distribution assumption with changing volatility, and can also be applied to portfolios while preserving correlation.', ['GARCH', 'standardised shocks', 'paths over several days']],
      ['State advantages and disadvantages of non-parametric methods.', 'They are intuitive, need no assumption on the distribution, include heavy tails, and avoid large covariance matrices. In return they depend completely on the sample: an unusually calm period leads to risk being underestimated, events not contained are ignored, and tail estimates are imprecise with short samples. Weighting mitigates some of these problems.', ['intuitive, no distribution', 'dependence on the sample', 'weighting helps']],
    ],
    probs: [
      ['Age weights (3 points)', 'λ = 0.98, n = 250. Weight of an observation of yesterday (i = 1) and of 100 days ago? Compared with 1/n?', [
        ['Denominator', T`$$1 - 0.98^{250} = 0.9936$$`],
        ['i = 1', T`$$0.02/0.9936 = 2.01\%$$`],
        ['i = 100', T`$$0.98^{99}\cdot 2.01\% = 0.27\%\quad(1/n = 0.40\%)$$`]]],
      ['VaR with weights (3 points)', 'Largest losses with their weights: 6.8 (1.9%), 5.9 (1.3%), 5.2 (1.7%), 4.6 (0.2%), 4.3 (0.9%). 95% VaR? With equal weights of 0.4%, which rank would it be?', [
        ['Cumulative', T`$$1.9;\ 3.2;\ 4.9;\ 5.1;\ 6.0\%$$`],
        ['VaR', '4.6: here the cumulative weight exceeds 5% for the first time.'],
        ['Equal', '13th largest of 250.']]],
      ['Volatility weighting (2 points)', 'A year ago a loss of 2.4% occurred with volatility of 1.2%. Today volatility is 1.9%. Rescaled loss?', [
        ['Rescaled', T`$$2.4\%\cdot\tfrac{1.9}{1.2} = 3.8\%$$`]]],
      ['Filtered simulation (4 points)', 'GARCH: ω = 0.02, α = 0.08, β = 0.90 (variance in %²). Volatility today 1.5%. Shocks drawn: −2.0 and +0.5. Return after two days?', [
        ['Day 1', T`$$1.5\cdot(-2.0) = -3.0\%$$`],
        ['Variance', T`$$0.02 + 0.08\cdot 9 + 0.9\cdot 2.25 = 2.765;\quad 1.663\%$$`],
        ['Day 2', T`$$1.663\cdot 0.5 = 0.83\%$$`],
        ['Total', T`$$-2.17\%$$`]]],
      ['Bootstrap interval (2 points)', '1,000 resampled VaRs, sorted: 50th 7.8; 51st 7.8; 500th 9.0; 950th 10.6. 90% interval and statement?', [
        ['Interval', T`$$7.8\ \text{to}\ 10.6$$`],
        ['Statement', 'Median 9.0; the interval is asymmetric, the danger of underestimation greater.']]],
    ],
    vignette: '<p><b>Case.</b> Nord Asset Management calculates a 99% VaR by basic historical simulation with 500 days. In recent weeks volatility has risen from 0.9% to 1.8% a day. The VaR has hardly changed (2.3%), but there were four exceptions in 20 days. A single loss of 6% from March two years ago will leave the window tomorrow. The team discusses age weighting with λ = 0.99 and volatility weighting.</p>',
    mcq: [
      ['Case: when the old loss leaves the window tomorrow, the VaR will probably:', ['fall slightly without any change in risk', 'rise', 'double', 'become zero'], 0, 'This is the ghost effect. The sixth-largest loss becomes the next lower one although nothing has happened in the market.'],
      ['Case: volatility weighting would change a loss of 1.5% that occurred at a volatility of 0.9% to:', ['3.0%', '0.75%', '1.5%', '2.4%'], 0, '1.5% · 1.8/0.9. The ratio is today’s volatility over that of the time.'],
      ['Case: the four exceptions in 20 days with a 99% VaR show:', ['that the method reacts too slowly', 'normal behaviour', 'that VaR is too high', 'that the period is too short'], 0, 'One expects 0.2 exceptions. Equal weights drown the turbulent weeks in 480 calm days.'],
      ['Case: with λ = 0.99 and n = 500, yesterday’s observation has a weight of about:', ['1.0%', '0.2%', '99%', '5.0%'], 0, '(1 − 0.99) / (1 − 0.99^500) = 1.007%. With equal weights it would be 0.2%.'],
      ['In bootstrapping, new samples are drawn:', ['with replacement from the original sample', 'without replacement', 'from a normal distribution', 'only from the tail'], 0, 'Without replacement, each sample of the same size would be identical to the original.'],
      ['Which method can produce a VaR above the largest historical loss?', ['volatility-weighted simulation', 'basic historical simulation', 'age-weighted simulation', 'none'], 0, 'It increases the size of returns. Age weighting changes only the probabilities of observed losses.'],
      ['Basic historical simulation is the special case of age weighting with:', ['λ close to 1', 'λ = 0', 'λ = 0.5', 'λ = 0.94'], 0, 'Then all weights approach 1/n.'],
      ['Filtered historical simulation is called semi-parametric because:', ['volatility follows a model and shocks come from history', 'it assumes normality', 'it only uses half of the data', 'it requires no estimation'], 0, 'The distribution of the shocks is not specified, but the dynamics of volatility are.'],
      ['Advantage of non-parametric density estimation over a histogram:', ['VaR can be read for any confidence level', 'no data are needed', 'the tail becomes thinner', 'correlation is considered'], 0, 'With basic HS only levels that are multiples of 1/n are available.'],
      ['A currency was pegged for the entire sample period. Its historical VaR is:', ['close to zero and misleading', 'very high', 'correct', 'equal to its ES in a crisis'], 0, 'What has not occurred in the sample does not exist for the method.'],
      ['Correlation-weighted simulation adjusts:', ['returns so that they reflect current volatilities and correlations', 'only the weights of old data', 'the confidence level', 'the horizon'], 0, 'It uses the whole covariance matrix and is thus a generalisation of volatility weighting.'],
      ['For independent data, the bootstrap mainly delivers in addition to the VaR:', ['an interval for its precision', 'the true VaR', 'the correlation matrix', 'a forecast of volatility'], 0, 'The distribution of the resampled estimates shows how far the estimate can be off. It cannot create information that is not in the sample.'],
    ],
    sum: {
      formulas: [['age weight', T`$\tfrac{\lambda^{i-1}(1-\lambda)}{1-\lambda^n}$`, 'i days old'], ['rescaling', T`$r_t\,\tfrac{\sigma_{today}}{\sigma_t}$`, ''], ['FHS', T`$r=\sigma_t z,\ z$ from history`, 'GARCH for σ'], ['bootstrap', 'percentiles of the resampled estimates', '']],
      mistakes: [['Bootstrap for clustered data.', 'Filter first.'], ['VaR falls = risk falls.', 'Perhaps only a ghost effect.'], ['More history is always better.', 'Precise but outdated.'], ['Drawing each factor separately.', 'Whole days, for correlation.']],
      terms: [['kernel', 'function used for smoothing'], ['window', 'period of observations used'], ['ghost effect', 'jump when an old loss drops out'], ['decay factor', 'speed at which weights fall'], ['surrogate density', 'curve through histogram bars']],
      goals: [['Bootstrap, density estimation', '<a href="#nn-boot">Part 1</a>, T1, P5'], ['Age, volatility, correlation weighting', '<a href="#nn-wei">Part 2</a>, T2, T3, P1, P2, P3'], ['Filtered simulation', '<a href="#nn-fhs">Part 3</a>, T4, P4'], ['Advantages, disadvantages', '<a href="#nn-adv">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2mr/estimating">Estimating Market Risk Measures</a>. Next: <a href="#/frm2mr/evt">Extreme Value Theory</a>.',
    },
    defs: { r: ['Return on day t', ''], rs: ['Rescaled return', ''], st: ['Volatility', 'Of day t, or today.'], lam: ['Decay factor', 'Between 0 and 1.'], w: ['Weight of an observation', ''], n: ['Number of observations', ''], i: ['Age in days', ''] },
    symbols: [['r_t', 'r'], [T`\lambda`, 'lam'], ['w(i)', 'w'], [T`\sigma_t`, 'st']],
    terms: [['GARCH', 'Model in which variance depends on the last return and the last variance.'], ['covariance matrix', 'Table of variances and joint movements.'], ['exceptions', 'Days on which the loss exceeds VaR.']],
  });
})();
