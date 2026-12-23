/* FRM Part II · Market Risk · Beyond Exceedance-Based Backtesting
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const N = normCdf, qn = p => { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (N(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const ad = p => { const q = [...p].sort((a, b) => a - b).map(x => Math.min(1 - 1e-9, Math.max(1e-9, x))), n = q.length; return -n - q.reduce((s, x, i) => s + (2 * i + 1) * (Math.log(x) + Math.log(1 - q[n - 1 - i])), 0) / n; };
  const cvm = p => { const q = [...p].sort((a, b) => a - b), n = q.length; return 1 / 12 / n + q.reduce((s, x, i) => s + (x - (2 * i + 1) / 2 / n) ** 2, 0); };
  const ks = p => { const q = [...p].sort((a, b) => a - b), n = q.length; return Math.max(...q.map((x, i) => Math.max((i + 1) / n - x, x - i / n))); };
  function vizPit(root) {
    const f = frame(root, 'One day, one PIT value', 'Left: forecast distribution of tomorrow’s result. Right: its distribution function.');
    const s = slider(f.ctr, { label: 'Forecast volatility (million)', min: 2, max: 20, step: 0.5, value: 10, format: n1 }, upd);
    const x = slider(f.ctr, { label: 'Actual result (million)', min: -40, max: 40, step: 0.5, value: -13, format: s1 }, upd);
    function upd() {
      const X = linspace(-40, 40, 100), p = N(x.value / s.value);
      f.plot.innerHTML = '<div class="a"></div><div class="b"></div>';
      const xs = X.filter(q => q <= x.value);
      draw(f.plot.querySelector('.a'), { height: 140, x: { domain: [-40, 40], label: 'Result', format: n0 }, y: { domain: [0, 0.4 / s.value * 1.1], label: 'Density', format: n2 }, series: [{ type: 'line', data: X.map(q => [q, Math.exp(-((q / s.value) ** 2) / 2) / s.value / 2.5066]), color: C1, width: 3 }, { type: 'area', data: (xs.length > 1 ? xs : [-40, -39.9]).map(q => [q, Math.exp(-((q / s.value) ** 2) / 2) / s.value / 2.5066]), color: C2 }] });
      draw(f.plot.querySelector('.b'), { height: 140, x: { domain: [-40, 40], label: 'Result', format: n0 }, y: { domain: [0, 1], label: 'F(result)', format: p0 }, series: [{ type: 'line', data: X.map(q => [q, N(q / s.value)]), color: C1, width: 3 }, { type: 'hline', value: p, color: MUTED }, { type: 'points', data: [[x.value, p]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>PIT value: <b>${n4(p)}</b></span><span>${p < 0.01 ? '<b>Exception of the VaR 99%</b>' : 'No exception of the VaR 99%'}</span>`;
      explain(f.calc, [
        ['Insert the result into the forecast distribution:', T`p_{t+1} = F_t(${F(x.value, 1)}) = N\!\left(\frac{${F(x.value, 1)}}{${F(s.value, 1)}}\right) = ${F(p, 4)}`],
        ['With historical simulation: the share of simulated results that are not above the actual one.', null],
      ]);
    }
    upd();
  }

  function vizHist(root) {
    const f = frame(root, 'The shape reveals the error', '500 days. The model assumes a normal distribution with volatility 1 and mean 0; reality is set with the sliders.');
    let sd = 4; button(f, 'New sample', () => { sd++; upd(); });
    const s = slider(f.ctr, { label: 'True volatility', min: 0.5, max: 2, step: 0.05, value: 1.3, format: n2 }, upd);
    const m = slider(f.ctr, { label: 'True mean', min: -0.6, max: 0.6, step: 0.05, value: 0, format: s2 }, upd);
    const nu = slider(f.ctr, { label: 'Tails (degrees of freedom, 30 ≈ normal)', min: 3, max: 30, step: 1, value: 30, format: n0 }, upd);
    function upd() {
      const R = rng(sd * 7), P0 = Array.from({ length: 500 }, () => { let z = normal(R); if (nu.value < 30) { let c = 0; for (let i = 0; i < nu.value; i++) c += normal(R) ** 2; z = z / Math.sqrt(c / nu.value) * Math.sqrt((nu.value - 2) / nu.value); } return N(m.value + s.value * z); }), H = hist(P0, 0, 1, 20), K = ks(P0), W = cvm(P0), A = ad(P0), ck = 1.36 / Math.sqrt(500);
      draw(f.plot, { height: 180, x: { domain: [0, 1], label: 'PIT value', format: n1 }, y: { domain: [0, Math.max(50, H.max * 1.1)], label: 'Days', format: n0 }, series: [{ type: 'area', data: H.pts, color: C1 }, { type: 'line', data: H.pts, color: C1, width: 2 }, { type: 'hline', value: 25, color: C2 }] });
      f.out.innerHTML = `<span>KS: <b>${n3(K)}</b> (limit ${n3(ck)})</span><span>Cramér–von Mises: <b>${n2(W)}</b> (0.46)</span><span>Anderson–Darling: <b>${n2(A)}</b> (2.49)</span><span>Days below 1%: <b>${n0(P0.filter(x => x < 0.01).length)}</b> (expected 5)</span>`;
      explain(f.calc, [
        [s.value > 1.08 && Math.abs(m.value) < 0.15 ? 'U-shape: results often lie at the edges of what the model considers possible. Risk is understated.' : s.value < 0.92 && Math.abs(m.value) < 0.15 ? 'Hump in the middle: the edges remain empty. Risk is overstated.' : Math.abs(m.value) >= 0.15 ? 'Slope: the mean is wrong. ' + (m.value < 0 ? 'More losses than predicted.' : 'More gains than predicted.') : nu.value < 12 ? 'Volatility is right, but both the extreme edges and the middle are too full: heavy tails.' : 'Flat apart from chance: a good model.', null],
        ['Red line: the 25 days per class that would be expected with a good model.', null],
      ]);
    }
    upd();
  }

  function vizAc(root) {
    const f = frame(root, 'Independence: two different tests', 'True volatility fluctuates; the model uses the long-term average. 500 days.');
    let sd = 2; button(f, 'New sample', () => { sd++; upd(); });
    const b = slider(f.ctr, { label: 'Persistence of volatility', min: 0, max: 0.98, step: 0.02, value: 0.94, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Fluctuation of volatility', min: 0, max: 0.6, step: 0.05, value: 0.4, format: n2 }, upd);
    function upd() {
      const R = rng(sd * 13); let h = 0; const P0 = Array.from({ length: 500 }, () => { h = b.value * h + a.value * Math.sqrt(1 - b.value ** 2) * normal(R); return N(Math.exp(h) * normal(R)); }), c = u => { const m = mean(u); let x = 0, y = 0; for (let i = 0; i < u.length; i++) { if (i) x += (u[i] - m) * (u[i - 1] - m); y += (u[i] - m) ** 2; } return x / y; }, r1 = c(P0), r2 = c(P0.map(p => (p - 0.5) ** 2)), t = v => (v * Math.sqrt(500));
      draw(f.plot, { height: 170, x: { domain: [0, 500], label: 'Day', format: n0 }, y: { domain: [0, 1], label: 'PIT value', format: n1 }, series: [{ type: 'points', data: P0.map((p, i) => [i, p]), color: C1, r: 2 }] });
      f.out.innerHTML = `<span>Autocorrelation of p − 0.5: <b>${n3(r1)}</b> (${Math.abs(t(r1)) > 1.96 ? 'significant' : 'not significant'})</span><span>Of the squares: <b>${n3(r2)}</b> (${Math.abs(t(r2)) > 1.96 ? '<b>significant</b>' : 'not significant'})</span>`;
      explain(f.calc, [
        ['Limit for 500 days:', T`\pm\frac{1.96}{\sqrt{500}} = \pm 0.088`],
        ['Deviations themselves are correlated: the forecast of the level is wrong for periods. Squares are correlated: extreme days come in groups, the model lacks volatility dynamics.', null],
      ]);
    }
    upd();
  }

  function vizBer(root) {
    const f = frame(root, 'Berkowitz test', 'PIT values are turned into normal numbers: z = N⁻¹(p). A good model gives mean 0 and standard deviation 1.');
    const m = slider(f.ctr, { label: 'Mean of z', min: -0.5, max: 0.5, step: 0.01, value: 0.12, format: s2 }, upd);
    const s = slider(f.ctr, { label: 'Standard deviation of z', min: 0.6, max: 1.6, step: 0.01, value: 1.25, format: n2 }, upd);
    const n = slider(f.ctr, { label: 'Days', min: 50, max: 1000, step: 50, value: 250, format: n0 }, upd);
    function upd() {
      const L = n.value * (s.value ** 2 + m.value ** 2 - 1 - Math.log(s.value ** 2)), X = linspace(0.6, 1.6, 60), e = N(-2.3263 / s.value - m.value / s.value);
      draw(f.plot, { height: 180, x: { domain: [0.6, 1.6], label: 'Standard deviation of z', format: n1 }, y: { domain: [0, 60], label: 'LR statistic', format: n0 }, series: [{ type: 'line', data: X.map(x => [x, Math.min(60, n.value * (x * x + m.value ** 2 - 1 - Math.log(x * x)))]), color: C1, width: 3 }, { type: 'hline', value: 5.99, color: C2 }, { type: 'points', data: [[s.value, Math.min(60, L)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>LR = <b>${n1(L)}</b> (critical 5.99) ${L > 5.99 ? '<b>rejected</b>' : 'accepted'}</span><span>Probability of a VaR 99% exception: <b>${p1(e)}</b>: ${n1(250 * e)} days a year</span>`;
      explain(f.calc, [
        ['With two degrees of freedom:', T`LR = n(\hat s^2 + \hat m^2 - 1 - \ln\hat s^2) = ${F(n.value, 0)}\,(${F(s.value ** 2, 4)} + ${F(m.value ** 2, 4)} - 1 ${Math.log(s.value ** 2) >= 0 ? '-' : '+'} ${F(Math.abs(Math.log(s.value ** 2)), 4)}) = ${F(L, 1)}`],
        [s.value > 1 ? 'Standard deviation above 1: the model understates risk.' : 'Standard deviation below 1: the model overstates risk.', null],
      ]);
    }
    upd();
  }

  function vizPow(root) {
    const f = frame(root, 'More information: power of the tests', 'True volatility is higher than the model believes. In how many of 100 years is the faulty model detected at the 5% level (250 days each, simulation)?');
    const s = slider(f.ctr, { label: 'True volatility relative to the model', min: 1, max: 1.6, step: 0.05, value: 1.25, format: n2 }, upd);
    const lr = k => { const p = Math.max(k, 1e-9) / 250; return -2 * ((250 - k) * Math.log(0.99) + k * Math.log(0.01) - (250 - k) * Math.log(1 - p) - k * Math.log(p)); };
    function upd() {
      const R = rng(77), c = [0, 0, 0, 0], M = 100; for (let j = 0; j < M; j++) { const z = Array.from({ length: 250 }, () => s.value * normal(R)), P0 = z.map(N), k = P0.filter(p => p < 0.01).length, mm = mean(z), ss = mean(z.map(x => (x - mm) ** 2)); if (lr(k) > 3.84) c[0]++; if (ks(P0) > 1.36 / Math.sqrt(250)) c[1]++; if (ad(P0) > 2.49) c[2]++; if (250 * (ss + mm * mm - 1 - Math.log(ss)) > 5.99) c[3]++; }
      f.plot.innerHTML = bars([['Number of VaR exceptions', 0, MUTED], ['Kolmogorov–Smirnov', 1, C4], ['Anderson–Darling', 2, C1], ['Berkowitz', 3, C2]].map(([l, i, col]) => ({ label: l, off: 0, w: c[i] / M * 100, color: col, text: p0(c[i] / M) })));
      f.out.innerHTML = `<span>At 1.00 the model is right: the bars then show false alarms (should be about 5%)</span>`;
      explain(f.calc, [
        ['The exception test uses only the yes or no of 250 days, on which on average 2.5 times something happens. The PIT tests use the position of every result.', null],
        ['Kolmogorov–Smirnov only regards the largest gap, which mostly occurs in the middle, and is therefore weak in the tails.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2mr/pit', level: 'F2',
    kicker: 'FRM Part II · Market Risk · New reading',
    title: 'Beyond Exceedance-Based Backtesting',
    lead: 'A test based on exceptions throws away 247 of 250 days because “nothing happened”. The probability integral transform asks every day: at what point of the predicted distribution did the actual result fall? In a good model all points are hit equally often. Thus each day has a voice.',
    tex: T`\htmlClass{c-beta}{p_{t+1}} = F_t\!\left(\htmlClass{c-prem}{PL_{t+1}}\right) \sim \text{independent, uniform on } [0,1]`,
    legend: [['c-beta', 'PIT value of the day'], ['c-prem', 'actual result']],
    story: [
      ['pi-pit', '<path d="M12 52 C40 52 50 12 108 12" fill="none" stroke="currentColor" stroke-width="5"/><path d="M46 56 V38 H12" fill="none" stroke="var(--hero-accent)" stroke-width="4" stroke-dasharray="5 3"/><circle cx="46" cy="38" r="6" fill="var(--hero-accent)"/>', 'PIT values', 'Where did it land?'],
      ['pi-uni', '<rect x="12" y="24" width="96" height="30" fill="var(--hero-accent)"/><path d="M12 54 V24 M31 54 V24 M50 54 V24 M69 54 V24 M88 54 V24 M108 54 V24" stroke="currentColor" stroke-width="3"/>', 'Uniformity', 'Flat means good'],
      ['pi-ind', '<circle cx="20" cy="20" r="4" fill="currentColor"/><circle cx="34" cy="44" r="4" fill="currentColor"/><circle cx="48" cy="28" r="4" fill="currentColor"/><circle cx="64" cy="10" r="5" fill="var(--hero-accent)"/><circle cx="72" cy="54" r="5" fill="var(--hero-accent)"/><circle cx="80" cy="12" r="5" fill="var(--hero-accent)"/><circle cx="98" cy="34" r="4" fill="currentColor"/>', 'Independence', 'No groups of extremes'],
      ['pi-tail', '<path d="M10 54 C30 52 40 12 60 12 C80 12 90 52 110 54" fill="none" stroke="currentColor" stroke-width="5"/><path d="M10 56 V48 C20 50 26 46 32 42 V56 Z M110 56 V48 C100 50 94 46 88 42 V56 Z" fill="var(--hero-accent)"/>', 'Tail tests', 'Weight at the edges'],
    ],
    secs: [
      ['pi-theory', '0. Theory', 'Let every day speak', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>PIT</b><p>Probability integral transform: result inserted into the forecast distribution function.</p></div>
<div><b>Uniform distribution</b><p>All values between 0 and 1 equally probable.</p></div>
<div><b>Empirical distribution function</b><p>Share of observations up to x.</p></div>
<div><b>Goodness-of-fit test</b><p>Does a sample come from a given distribution?</p></div>
<div><b>Kolmogorov–Smirnov</b><p>Largest distance between two distribution functions.</p></div>
<div><b>Cramér–von Mises</b><p>Sum of all squared distances.</p></div>
<div><b>Anderson–Darling</b><p>The same with more weight in the tails.</p></div>
<div><b>Power</b><p>Probability of detecting a bad model.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The transform was used by Ronald Fisher and Karl Pearson in the 1930s. Francis Diebold, Todd Gunther and Anthony Tay introduced it in 1998 for judging density forecasts, Jeremy Berkowitz in 2001 for risk models. Since then banks in the US have reported PIT values to regulators in addition to exceptions. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a correct forecast is hit evenly</h3>
<p>If one really knows the distribution, the result falls into the lowest tenth in one of ten cases, into the next tenth in one of ten, and so on. Proof in one line for U = F(X):</p>
<p>$$P(U \le u) = P\left(X \le F^{-1}(u)\right) = F\left(F^{-1}(u)\right) = u$$</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Continuous distribution.</b> With historical simulation of 250 values, only 251 PIT values are possible.</p>
<p><b>2. Independent days.</b> The critical values of the tests need this. Overlapping ten-day results violate it.</p>
<p><b>3. Parameters known.</b> If they were estimated from the same data, critical values are lower.</p>
</div>`],
      ['pi-pit', '1. PIT values', 'Where did it land?', T`
<viz vizPit>
<table class="t"><thead><tr><th>With exceptions</th><th>With PIT</th></tr></thead><tbody>
<tr><td>correct number (unconditional coverage)</td><td>uniform distribution</td></tr>
<tr><td>no clustering (independence)</td><td>PIT values independent</td></tr>
<tr><td>exception of VaR 99%</td><td>PIT value below 0.01</td></tr>
</tbody></table>`],
      ['pi-uni', '2. Uniformity', 'Flat means good', T`
<viz vizHist>
<table class="t"><thead><tr><th>Histogram</th><th>Diagnosis</th></tr></thead><tbody>
<tr><td>flat</td><td>good model</td></tr>
<tr><td>U-shape</td><td>risk understated</td></tr>
<tr><td>hump in the middle</td><td>risk overstated</td></tr>
<tr><td>sloping</td><td>mean or skewness wrong</td></tr>
</tbody></table>`],
      ['pi-ind', '3. Independence', 'No groups of extremes', T`
<viz vizAc>`],
      ['pi-tail', '4. Tail tests', 'Weight at the edges', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Kolmogorov–Smirnov</span>$$D = \sup_x|\hat G(x) - x|$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Cramér–von Mises</span>$$W^2 = \frac{1}{12n} + \sum_{i=1}^{n}\left(p_{(i)} - \frac{2i-1}{2n}\right)^2$$</div><div class="fcard" style="grid-column:1/-1"><span class="flabel">Anderson–Darling</span>$$A^2 = -n - \frac1n\sum_{i=1}^{n}(2i-1)\left[\ln p_{(i)} + \ln(1 - p_{(n+1-i)})\right]$$</div></div>
<p>Asymptotic critical values (5%): D about 1.36/√n, W² about 0.461, A² about 2.49.</p>
<viz vizBer>
<viz vizPow>
<p>Exception-based tests: <a href="#/frm2mr/backtesting">Backtesting VaR</a>. Distances between two samples are also used in the P&L attribution test: <a href="#/frm2mr/frtbfinal">FRTB: final version</a>.</p>`],
      ['pi-prac', 'In practice', 'Quarterly PIT report', T`
<ol class="steps">
<li><b>Save forecast distributions</b><span class="who">system</span><p>Every evening, for each desk.</p></li>
<li><b>Calculate PIT</b><span class="who">system</span><p>With hypothetical results without new trades.</p></li>
<li><b>Draw histograms</b><span class="who">risk analyst</span><p>Desk 7: clear hump.</p></li>
<li><b>Test</b><span class="who">risk analyst</span><p>A² = 9.4: rejected.</p></li>
<li><b>Interpret</b><span class="who">risk analyst</span><p>Standard deviation of z 0.78: VaR about 28% too high.</p></li>
<li><b>Look for the reason</b><span class="who">quant</span><p>Hedges in another system are missing.</p></li>
<li><b>Check independence</b><span class="who">risk analyst</span><p>Squares correlated for desk 3: add volatility scaling.</p></li>
<li><b>Report</b><span class="who">validation</span><p>To the model committee and the regulator.</p></li>
</ol>`],
    ],
    viz: { vizPit, vizHist, vizAc, vizBer, vizPow },
    qa: [
      ['What is a PIT value, and which properties does it have in a correct model?', 'The PIT value is the value of the forecast distribution function at the realised result, so the share of the predicted distribution that lies below it. With a correct model PIT values are uniformly distributed between 0 and 1 and independent of each other. An exception of the 99% VaR corresponds to a PIT value under 0.01.', ['F(result)', 'uniform', 'independent']],
      ['Why does backtesting with PIT have more power than counting exceptions?', 'Counting reduces each day to yes or no, and exceptions are rare, on average 2.5 in 250 days. The PIT uses the exact position of every result in the predicted distribution. So deviations can be detected with fewer data, also for desks with short histories, and the kind of error becomes visible.', ['every day counts', 'rare exceptions', 'kind of error']],
      ['Interpret a U-shaped and a hump-shaped histogram.', 'U-shape means that many results lie at the edges of the predicted distribution; the actual fluctuation is greater than assumed, so risk is understated. A hump in the middle means that extreme results occur less often than predicted; risk is overstated. A slope indicates an error in the mean or in skewness.', ['U = understated', 'hump = overstated', 'slope = mean']],
      ['Compare the three goodness-of-fit tests.', 'Kolmogorov–Smirnov measures the largest vertical distance between the empirical and uniform distribution functions; it is simple but not sensitive in the tails. Cramér–von Mises adds up all squared distances with equal weight. Anderson–Darling weights the tails more heavily and is thus particularly suitable in risk management.', ['largest distance', 'sum of squares', 'weight on the tails']],
      ['How is independence of PIT values tested, and what does the result say?', 'One examines the autocorrelation of the deviations from one half and of their squares. If the deviations are correlated, the model has the wrong level for periods. If the squares are correlated, extreme values on both sides come in groups; the model does not capture changes in volatility. Both tests should be done separately.', ['deviations: level', 'squares: volatility', 'separately']],
    ],
    probs: [
      ['PIT values (3 points)', 'Forecast: normal, mean 0, volatility 10 million. Results −13, +4, −25. PIT values? Exceptions of the VaR 99%?', [
        ['Values', T`$$N(-1.3) = 0.097;\quad N(0.4) = 0.655;\quad N(-2.5) = 0.006$$`],
        ['Exception', 'Only the third, since it is below 0.01.']]],
      ['Kolmogorov–Smirnov (3 points)', 'Sorted PIT values: 0.04; 0.22; 0.41; 0.68; 0.93. D?', [
        ['Upper distances i/n − p', T`$$0.16;\ 0.18;\ 0.19;\ 0.12;\ 0.07$$`],
        ['Lower distances', T`$$0.04;\ 0.02;\ 0.01;\ 0.08;\ 0.13$$`],
        ['D', T`$$0.19$$`]]],
      ['Cramér–von Mises (2 points)', 'The same data.', [
        ['Target values', T`$$0.1;\ 0.3;\ 0.5;\ 0.7;\ 0.9$$`],
        ['W²', T`$$\tfrac{1}{60} + 0.0036 + 0.0064 + 0.0081 + 0.0004 + 0.0009 = 0.036$$`]]],
      ['Berkowitz (3 points)', '250 days, mean of z 0.12, standard deviation 1.25. LR? Decision? Expected number of exceptions a year (mean ignored)?', [
        ['LR', T`$$250(1.5625 + 0.0144 - 1 - 0.4463) = 32.7$$`],
        ['Decision', T`$$32.7 \gt 5.99:\ \text{rejected; risk understated}$$`],
        ['Exceptions', T`$$250\cdot N(-2.326/1.25) = 250\cdot 3.1\% = 7.8$$`]]],
      ['Historical simulation (2 points)', '500 simulated results, of which 23 are not above today’s result. PIT? What does it say?', [
        ['PIT', T`$$23/500 = 0.046$$`],
        ['Meaning', 'A bad day, below VaR 95%, but no exception at 99%.']]],
    ],
    vignette: '<p><b>Case.</b> The rates desk of a bank had 3 exceptions of its VaR 99% in 250 days. The PIT histogram shows too many values between 0.02 and 0.15 and between 0.85 and 0.98, and too few in the middle. Anderson–Darling statistic: 5.8; Kolmogorov–Smirnov: 0.079. Autocorrelation of the squared deviations: 0.21, of the deviations themselves: 0.03.</p>',
    mcq: [
      ['Case: by number of exceptions the model:', ['passes, since 2.5 were expected', 'fails clearly', 'is too cautious', 'cannot be judged'], 0, 'Three are perfectly normal. This shows how little the count reveals.'],
      ['Case: the histogram means that:', ['moderately large movements occur more often than predicted', 'risk is overstated', 'the mean is wrong', 'the model is perfect'], 0, 'It is nearly a U-shape: volatility is understated apart from the extreme tail.'],
      ['Case: the critical value of KS for 250 days is about 0.086. The two tests:', ['disagree: AD rejects, KS does not', 'both reject', 'both accept', 'cannot be compared'], 0, '5.8 is above 2.49, 0.079 below 0.086. AD is more sensitive towards the edges.'],
      ['Case: the autocorrelation of the squares (limit ±0.124) indicates:', ['missing volatility dynamics', 'a wrong mean', 'missing data', 'nothing'], 0, 'Large deviations follow each other. The deviations themselves are uncorrelated.'],
      ['In a correct model, the PIT value is distributed:', ['uniformly', 'normally', 'as chi-square', 'like the P&L'], 0, 'This holds for any continuous forecast distribution.'],
      ['A PIT value of 0.004 is:', ['an exception of the VaR 99%', 'a big gain', 'a perfect prediction', 'impossible'], 0, 'Only 0.4% of the predicted results lie below it.'],
      ['The model’s volatility is too high. The histogram has:', ['a hump in the middle', 'a U-shape', 'a slope to the left', 'a flat shape'], 0, 'Actual results stay near the centre of a distribution that is too wide.'],
      ['Which test gives most weight to the tails?', ['Anderson–Darling', 'Kolmogorov–Smirnov', 'Cramér–von Mises', 'All the same'], 0, 'Squared distances are divided by x(1 − x), which is small near the edges.'],
      ['z = N⁻¹(p) has a standard deviation of 0.8. This means:', ['the model overstates risk', 'the model understates risk', 'the mean is too high', 'days are dependent'], 0, 'Actual results fluctuate less than predicted.'],
      ['Overlapping ten-day results are problematic for PIT tests because:', ['neighbouring values share days and are dependent', 'they are too small', 'they have no distribution', 'they contain no losses'], 0, 'The usual critical values assume independence and would reject far too often.'],
      ['A model passes the VaR 99% test but fails PIT. It is:', ['possibly usable for the 99% limit, but not for ES or other levels', 'useless in every respect', 'perfect', 'too cautious in any case'], 0, 'One point of the distribution is right, the rest is not.'],
      ['With PIT from 500 simulated scenarios, the smallest difference between two values is:', ['0.002', '0.01', '0.05', '0.5'], 0, '1/500. The PIT is thus only approximately continuous.'],
    ],
    sum: {
      formulas: [['PIT', T`$p=F_t(PL)$`, 'uniform'], ['KS limit', T`$1.36/\sqrt n$`, '5%'], ['Berkowitz', T`$n(\hat s^2+\hat m^2-1-\ln\hat s^2)$`, 'χ² with 2'], ['exception', T`$p<0.01$`, 'VaR 99%']],
      mistakes: [['U-shape = too cautious.', 'Risk understated.'], ['Flat histogram is enough.', 'Independence too.'], ['KS for tails.', 'Anderson–Darling.'], ['One rejection at 5% = bad model.', 'One in twenty by chance.']],
      terms: [['density forecast', 'forecast of the entire distribution'], ['sup', 'largest value'], ['order statistic', 'i-th smallest value'], ['false alarm', 'rejecting a good model'], ['desk', 'group of traders']],
      goals: [['PIT and its properties', '<a href="#pi-pit">Part 1</a>, T1, P1, P5'], ['Uniformity, shapes', '<a href="#pi-uni">Part 2</a>, T3'], ['Independence', '<a href="#pi-ind">Part 3</a>, T5'], ['Tests, tails, power', '<a href="#pi-tail">Part 4</a>, T2, T4, P2, P3, P4']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2mr/varvalidation">Validating VaR Models</a>. Next: <a href="#/frm2mr/reghedge4">Regression Hedging and PCA</a>.',
    },
    defs: { p: ['PIT value', 'Share of the forecast distribution below the result.'], F: ['Forecast distribution function', 'Made the day before.'], PL: ['Actual result (profit or loss)', ''], G: ['Empirical distribution function of PIT values', ''], n: ['Number of days', ''], pi: ['i-th smallest PIT value', ''], m: ['Mean of z', ''], s: ['Standard deviation of z', 'Above 1: risk understated.'] },
    symbols: [['p_{t+1}', 'p'], ['F_t', 'F'], ['PL_{t+1}', 'PL'], [T`\hat G(x)`, 'G'], ['n', 'n'], ['p_{(i)}', 'pi'], [T`\hat m`, 'm'], [T`\hat s`, 's']],
    terms: [['autocorrelation', 'Correlation of a series with its own previous values.'], ['hypothetical results', 'P&L with the positions of the previous evening.'], ['critical values', 'Limits above which a hypothesis is rejected.']],
  });
})();
